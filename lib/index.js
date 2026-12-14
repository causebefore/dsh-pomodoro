import { legacyHome, syncFocusStats } from "./focus-stats.js";
import z from "@deepseek-ai/schemastery";
import * as settingsApi from "@deepseek-ai/dsh-settings";
import { migrateLegacySettings, MIGRATION_FIELD, SETTINGS_FIELDS } from "./migrate-settings.js";

/** 稳定插件名（DSH 组合行按 id 引用，name 供运行时标识）。 */
export const name = "dsh-pomodoro";

/**
 * 硬依赖 connection：降级配置通道与官方设置接入都经它使用宿主服务。
 * rpc.handle 在 0.1.5 起因宿主 inject 强制从插件纤维不可用，统一改走
 * connection.fetch 路由（无需 webServer 注入，宿主载体统一施加信任围栏）。
 */
export const inject = ["connection"];

/** 设置域名空间：与 npm 包名一致，对应 $DSH_HOME/settings.yaml 中的分节名。 */
export const SETTINGS_NAMESPACE = typeof settingsApi.settingsNamespace === "function"
  ? settingsApi.settingsNamespace("dsh-pomodoro")
  : "dsh-pomodoro";

const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 240;
const usesConfigForms = typeof settingsApi.SettingsForms === "function";
const liveField = (field) => usesConfigForms ? field.volatile() : field;

/**
 * 番茄钟配置 schema，也是唯一的生产默认值来源。宿主 Loader 用它校验配置并套默认值；
 * 同一 schema 也用于 settings 域名空间的分层解析与用户分节校验。
 */
export const Config = z.object({
  /** 专注时长（分钟，1–240 的整数，默认 25）。 */
  focusMinutes: liveField(z.natural().min(MIN_DURATION_MINUTES).max(MAX_DURATION_MINUTES).default(25)),
  /** 休息时长（分钟，1–240 的整数，默认 5）。 */
  breakMinutes: liveField(z.natural().min(MIN_DURATION_MINUTES).max(MAX_DURATION_MINUTES).default(5)),
  /** 每完成指定轮数后进入长休息。 */
  longBreakMinutes: liveField(z.natural().min(MIN_DURATION_MINUTES).max(MAX_DURATION_MINUTES).default(15)),
  longBreakEvery: liveField(z.natural().min(1).max(12).default(4)),
  /** 专注结束后自动开始休息（默认开启）。 */
  autoStartBreaks: liveField(z.boolean().default(true)),
  /** 休息结束后自动开始下一轮专注（默认关闭）。 */
  autoStartFocus: liveField(z.boolean().default(false)),
  /** 阶段结束时播放内置低沉提示音（默认关闭）。 */
  completionSound: liveField(z.boolean().default(false)),
  /** 页面在后台时发送浏览器系统通知（默认关闭，仍需当前浏览器授权）。 */
  systemNotifications: liveField(z.boolean().default(false)),
  // 非 volatile 隐藏字段：八项设置的清除操作不会清除此一次性标记。
  ...(usesConfigForms ? { [MIGRATION_FIELD]: z.natural().default(0).hidden() } : {}),
});

/**
 * 接入宿主设置服务。rc.2 暴露顶层 helper；alpha.2 将同一能力收口到
 * SettingsProvider 实例。按能力检测分流，避免把插件行为绑定到预发布版本号。
 */
function installSettings(ctx, entry, hooks) {
  if (typeof settingsApi.installSettingsSection === "function") {
    settingsApi.installSettingsSection(ctx, SETTINGS_NAMESPACE, Config, entry, hooks);
    return;
  }

  ctx.inject(["settings"], (settingsCtx) => {
    settingsCtx.settings.installSection(ctx, SETTINGS_NAMESPACE, Config, entry, hooks);
  });
}

/**
 * 番茄钟 Node 半边：
 * 1. 兼容新旧 settings API，接入官方三层解析（schema 默认值 → 组合配置 → 用户分节）；
 * 2. settings 服务缺席或卸载时自动退回组合配置，番茄钟主体不进入 PENDING；
 * 3. 包私有只读降级通道只暴露当前有效配置，供浏览器在 settingsScope 不可用时兜底
 *    （0.1.2+ 为 GET /api/pomodoro/config，老宿主为 loopback RPC）。
 * @param {import('@deepseek-ai/cordis').Context} ctx - 插件上下文。
 * @param {object} config - 行配置（已由 Config schema 套默认值）。
 */
export function apply(ctx, config) {
  // 正常由 Cordis 先按 Config 校验；再次解析让直接调用也共享同一份默认值来源。
  const entry = usesConfigForms ? config : Config(config);
  let source = usesConfigForms
    ? () => Object.fromEntries(SETTINGS_FIELDS.map((field) => [field, entry[field].get()]))
    : () => entry;
  if (usesConfigForms) {
    ctx.inject(["settings"], (child) => {
      child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
    });
    ctx.inject(["configEditor", "profileContext", "loader"], (child) => {
      let active = true;
      child.effect(() => () => { active = false; });
      // 等配置树激活后再编辑；不能在 apply 内等待 Loader，否则形成启动死锁。
      void child.loader.await().then(async () => {
        if (!active) return;
        // Loader 1.1 保留可等待的 Fiber 包装；ctx.fiber 才是对应的运行实例。
        const row = child.configEditor.entries().find((candidate) => candidate.fiber?.ctx.fiber === ctx.fiber);
        if (!row) throw new Error("找不到番茄钟配置行");
        await migrateLegacySettings({
          home: child.profileContext.home,
          editor: child.configEditor,
          entry: row,
          warn: (message) => child.logger.warn(message),
          active: () => active,
        });
      }).catch((error) => {
        child.logger.warn("dsh-pomodoro: 旧设置迁移未完成；原文件保留，请检查文件权限与格式后重启，或在插件页重新设置。%s", error.code ?? error.message);
      });
    });
  } else installSettings(ctx, entry, {
    setSource(current) {
      source = current;
    },
    // Host 半边没有派生资源；浏览器 settingsScope 会观察共享镜像并热更新计时配置。
    onChange() {},
  });

  let home;
  ctx.inject(["profileContext"], (child) => {
    home = child.profileContext.home;
  });
  const syncStats = (batches) => syncFocusStats(home ?? legacyHome(), batches);

  // 只读降级通道：settingsScope 不可用时浏览器经此读取当前有效配置。
  // 0.1.2+ 宿主走 connection.fetch 的精确 GET 路由（0.1.5 起 rpc.handle 因
  // 宿主 inject 强制不可用；fetch 路由由宿主载体统一施加受信来源 + 会话认证
  // 围栏）；≤0.1.1 老宿主保留 /pomodoro RPC 通道并钉死 loopback。
  if (typeof ctx.connection.fetch?.register === "function") {
    ctx.effect(() => ctx.connection.fetch.register({
      path: "/api/pomodoro/config",
      methods: ["GET"],
      requestBody: "buffered",
      fetch: async () => new Response(JSON.stringify({ ok: true, value: { ...source() } }), {
        status: 200,
        headers: {
          "cache-control": "private, no-store",
          "content-type": "application/json",
        },
      }),
    }), "dsh-pomodoro: /api/pomodoro/config");
    ctx.effect(() => ctx.connection.fetch.register({
      path: "/api/pomodoro/stats",
      methods: ["POST"],
      requestBody: "buffered",
      fetch: async (request) => {
        const headers = { "cache-control": "private, no-store" };
        try {
          const value = syncStats(await request.json());
          return Response.json({ ok: true, value }, { headers });
        } catch (error) {
          const invalid = error instanceof SyntaxError || error instanceof TypeError;
          return Response.json({ ok: false }, { headers, status: invalid ? 400 : 500 });
        }
      },
    }), "dsh-pomodoro: /api/pomodoro/stats");
    return;
  }
  ctx.connection.rpc.handle("/pomodoro", async (endpoint, payload) => {
    if (endpoint === "stats.sync") {
      return { ok: true, value: syncStats(payload.batches) };
    }
    if (endpoint === "config.read") {
      return { ok: true, value: { ...source() } };
    }
    throw new Error(`dsh-pomodoro: 未知端点 ${JSON.stringify(endpoint)}`);
  }, { authority: "loopback" });
}
