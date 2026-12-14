// 番茄钟面板（常驻版）客户端 bundle。
// 手写构建产物，遵循官方客户端模块系统格式：
// window.__ModuleLoader__.load({ id, factory }) —— factory 只在物化时运行一次，
// 依赖经同步 require 解析（react 由外壳静态注册表提供）。
window.__ModuleLoader__.load({
  id: "dsh-pomodoro",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
    var react = require("react");
    var uiPrimitives = require("@deepseek-ai/dsh-client-ui-primitives");
    const { Button, Input, Switch, Tooltip, Toast, SegmentedControl } = uiPrimitives;
    const h = react.createElement;
    const icon = (Component, fallback = null) => Component ? h(Component, { size: 16 }) : fallback;

    // 双重身份常量：既是 locale 词典命名空间，也是 rc.7 keyed slot 的设置卡片 key。
    // 后者必须与 lib/index.js 的 SETTINGS_NAMESPACE 保持同值——DSH rc.7 按
    // entryKey=设置命名空间渲染设置卡片，不一致时卡片会静默消失（不报错）。
    const POMODORO_LOCALE_NS = "dsh-pomodoro";
    const POMODORO_MESSAGES = {
      zh: {
        "stats.title": "专注统计",
        "stats.loading": "正在加载专注统计…",
        "stats.unsavedShort": "统计尚未保存",
        "stats.unsaved": "浏览器无法保存统计，待同步记录暂存于当前页面。请恢复本地存储后重新打开面板，期间不要关闭或刷新页面。",
        "stats.open": "统计",
        "stats.defaultProject": "默认工作区",
        "stats.unassigned": "未关联项目",
        "stats.untitled": "新会话",
        "stats.noSession": "未关联会话",
        "stats.minutes": "{minutes} 分钟",
        "stats.hours": "{hours} 小时",
        "stats.duration": "{hours} 小时 {minutes} 分",
        "stats.summary": "{count} 次 · {time}",
        "stats.single": "1 次 · {time}",
        "stats.count": "完成 {count} 次",
        "stats.shortCount": "{count} 次",
        "stats.first": "还没有完成的专注",
        "stats.guide": "完成第一轮专注后，这里会显示专注时长、热力图和项目记录。",
        "stats.back": "返回计时器",
        "stats.calendar": "全年专注热力图",
        "stats.active": "近 365 天活跃 {count} 天",
        "stats.months": "1月 2月 3月 4月 5月 6月 7月 8月 9月 10月 11月 12月",
        "stats.yearTotal": "近一年 · {total}",
        "stats.weekdays": "一 三 五",
        "stats.scroll": "左右滑动查看",
        "stats.less": "0 次",
        "stats.more": "4+ 次",
        "stats.projects": "项目与会话",
        "stats.period1": "今日",
        "stats.period7": "近 7 天",
        "stats.period365": "近一年",
        "stats.all": "累计",
        "stats.empty": "这段时间没有专注记录。",
        "stats.offline": "暂时无法同步宿主统计。未同步的记录会在重新打开面板时重试。",
        "app.name": "番茄钟",
        "phase.focusPaused": "专注已暂停",
        "phase.breakPaused": "休息已暂停",
        "action.resume": "继续",
        "settings.nextPhase": "已开始的计时保持原时长，新时长从下一轮生效。",
        "phase.focus": "专注",
        "phase.focusing": "专注中",
        "phase.break": "休息",
        "phase.breaking": "休息中",
        "action.start": "开始",
        "action.pause": "暂停",
        "action.reset": "重置",
        "action.skip": "跳过",
        "panel.skipFocus": "切换到短休息，本轮专注不计入统计",
        "panel.skipBreak": "结束休息，等待开始下一轮专注",
        "panel.settings": "番茄钟设置",
        "panel.round": "第 {round} 轮，共 {total} 轮",
        "panel.focusPaused": "专注已暂停",
        "action.expand": "展开",
        "action.mini": "迷你",
        "action.close": "关闭",
        "action.preview": "试听",
        "action.testNotification": "测试通知",
        "action.startFocus": "开始专注",
        "action.startBreak": "开始休息",
        "action.startLongBreak": "开始长休息",
        "settings.timerGroup": "计时",
        "settings.cycleGroup": "循环",
        "settings.reminderGroup": "提醒",
        "notification.test.title": "番茄钟 · 测试通知",
        "notification.test.body": "通知可以正常显示。点击打开番茄钟。",
        "notice.notification.sent": "已请求发送测试通知，请查看系统通知。",
        "notice.notification.failed": "测试通知发送失败，DSH 内提醒仍会显示。",
        "action.save": "保存",
        "action.saving": "保存中…",
        "action.clear": "还原默认设置",
        "action.reload": "重新加载",
        "panel.switchToMini": "切换到迷你模式",
        "panel.expandAria": "展开番茄钟面板",
        "panel.closeAria": "关闭番茄钟面板",
        "timer.remaining": "{phase}，剩余 {time}",
        "duration.second.one": "{count} 秒",
        "duration.second.other": "{count} 秒",
        "duration.minute.one": "{count} 分钟",
        "duration.minute.other": "{count} 分钟",
        "completion.focus.auto": "专注完成 · {duration}休息已开始",
        "completion.focus.manual": "专注完成 · 短休息 {duration}",
        "completion.break.auto": "休息结束 · 下一轮专注已开始",
        "completion.break.manual": "休息结束",
        "notification.focus.title": "番茄钟：专注完成",
        "notification.focus.auto": "{duration}休息已开始",
        "notification.focus.manual": "返回 DSH 后点击开始休息",
        "notification.break.title": "番茄钟：休息结束",
        "notification.break.auto": "下一轮专注已开始",
        "notification.break.manual": "返回 DSH 后开始下一轮专注",
        "settings.remoteUnavailable": "设置不可用：远程浏览器不提供持久化设置（仅 loopback 可用）。",
        "settings.unavailable": "当前连接暂未提供番茄钟设置，请检查插件是否已启用。",
        "settings.loading": "加载设置中…",
        "settings.readOnly": "当前设置为只读；番茄钟仍使用宿主解析配置，但不能在这里持久化修改。",
        "settings.externalUpdate": "设置已在其他位置更新，草稿已保留。",
        "settings.notification.unsupportedHelp": "当前环境不支持系统通知，DSH 内提醒仍可用。",
        "settings.notification.insecureHelp": "当前地址不是安全上下文；请使用 localhost、127.0.0.1 或 HTTPS。",
        "settings.notification.deniedHelp": "浏览器已阻止通知；请在地址栏的网站设置中改为允许。",
        "settings.notification.grantedEnabledHelp": "已授权；仅在 DSH 页面处于后台时发送。",
        "settings.notification.grantedDisabledHelp": "已获通知权限，开启并保存后在后台发送。",
        "settings.notification.promptHelp": "首次开启会请求通知权限，DSH 内提醒始终保留。",
        "settings.notification.desktopDenied": "通知已被阻止，请在系统设置中允许 DSH 发送通知。",
        "settings.sound.unavailableHelp": "当前浏览器不支持音频提示；DSH 内提醒仍可用。",
        "settings.focusMinutes": "专注时长（分钟）",
        "settings.breakMinutes": "短休息时长（分钟）",
        "settings.longBreakMinutes": "长休息时长（分钟）",
        "settings.longBreakEvery": "每几次专注后长休息（1–12）",
        "notice.validation.interval": "长休息间隔须为 1 到 12 之间的整数。",
        "phase.longBreak": "长休息",
        "phase.longBreakPaused": "长休息已暂停",
        "phase.longBreaking": "长休息中",
        "completion.long.auto": "专注完成 · {duration}长休息已开始",
        "completion.long.manual": "专注完成 · 长休息 {duration}",
        "notification.long.auto": "{duration}长休息已开始",
        "notification.long.manual": "返回 DSH 后点击开始长休息",
        "settings.autoStartBreaks": "自动开始休息",
        "settings.autoStartFocus": "自动开始下一轮专注",
        "settings.completionSound": "阶段结束时播放提示音",
        "settings.systemNotifications": "后台时发送系统通知",
        "settings.permissionWaiting": "等待通知授权…",
        "settings.card.expandAria": "展开{name}设置",
        "settings.card.collapseAria": "收起{name}设置",
        "settings.card.description": "配置专注与休息循环。",
        "settings.conflict.save.noDraft": "设置已在其他位置更新，保存未执行。",
        "settings.conflict.save.withDraft": "设置已在其他位置更新，保存未执行，草稿已保留。",
        "settings.conflict.clear.noDraft": "设置已在其他位置更新，未还原默认设置。",
        "settings.conflict.clear.withDraft": "设置已在其他位置更新，未还原默认设置。草稿已保留。",
        "notice.sound.unsupported": "当前浏览器不支持音频提示；DSH 内提醒仍会显示。",
        "notice.sound.blocked": "浏览器暂未允许播放提示音；可点击“试听”后重试。",
        "notice.sound.previewStarted": "试听已开始",
        "notice.sound.previewFailed": "提示音试听失败：{message}",
        "notice.notification.unsupported": "当前环境不支持系统通知，DSH 内提醒仍会显示。",
        "notice.notification.insecure": "当前地址不允许系统通知；DSH 内提醒仍会显示。",
        "notice.notification.denied": "浏览器已阻止通知，请先在网站设置中重新允许。",
        "notice.notification.requestFailed": "通知授权请求失败；DSH 内提醒仍会显示。",
        "notice.notification.granted": "已获通知权限，保存设置后启用系统通知。",
        "notice.notification.notGranted": "浏览器未允许通知；DSH 内提醒仍会显示。",
        "notice.reload.success": "已重新加载最新设置",
        "notice.validation.duration": "请输入 {min}–{max} 的整数分钟数",
        "notice.save.success": "已保存",
        "notice.save.failed": "保存失败：{message}",
        "notice.clear.success": "已还原默认设置",
        "notice.clear.failed": "还原默认设置失败：{message}",
        "rpc.settingsUnavailable": "当前组合没有可用的 settings 域。",
        "rpc.conflict": "设置已在其他位置更新。",
        "audio.unsupported": "当前浏览器不支持音频提示。",
        "audio.blocked": "浏览器尚未允许播放提示音。",
      },
      en: {
        "stats.title": "Focus statistics",
        "stats.loading": "Loading focus statistics…",
        "stats.unsavedShort": "Unsaved statistics",
        "stats.unsaved": "This browser couldn't save your statistics. Keep this page open without refreshing it. Restore local storage and reopen the panel to sync.",
        "stats.open": "Stats",
        "stats.defaultProject": "Default workspace",
        "stats.unassigned": "No project",
        "stats.untitled": "New session",
        "stats.noSession": "No session",
        "stats.minutes": "{minutes} min",
        "stats.hours": "{hours} h",
        "stats.duration": "{hours} h {minutes} min",
        "stats.summary": "{count} sessions · {time}",
        "stats.single": "1 session · {time}",
        "stats.count": "Completed: {count}",
        "stats.shortCount": "× {count}",
        "stats.first": "No completed focus sessions yet",
        "stats.guide": "Finish a focus session to see your time, activity calendar and project breakdown.",
        "stats.back": "Back to timer",
        "stats.calendar": "Focus calendar",
        "stats.active": "Active days in the last year: {count}",
        "stats.months": "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec",
        "stats.yearTotal": "Past year · {total}",
        "stats.weekdays": "Mon Wed Fri",
        "stats.scroll": "Scroll for more",
        "stats.less": "0",
        "stats.more": "4+",
        "stats.projects": "Projects and sessions",
        "stats.period1": "Today",
        "stats.period7": "7 days",
        "stats.period365": "Year",
        "stats.all": "All time",
        "stats.empty": "No focus sessions in this period.",
        "stats.offline": "Host statistics unavailable. Reopen the panel to retry syncing pending sessions.",
        "app.name": "Pomodoro",
        "phase.focusPaused": "Focus paused",
        "phase.breakPaused": "Break paused",
        "action.resume": "Resume",
        "settings.nextPhase": "Running or paused timers keep their duration. Changes apply the next time that phase starts.",
        "phase.focus": "Focus",
        "phase.focusing": "Focusing",
        "phase.break": "Break",
        "phase.breaking": "On break",
        "action.start": "Start",
        "action.pause": "Pause",
        "action.reset": "Reset",
        "action.skip": "Skip",
        "panel.skipFocus": "Switch to a short break without counting this session",
        "panel.skipBreak": "End this break and wait to start the next focus session",
        "panel.settings": "Pomodoro settings",
        "panel.round": "Round {round} of {total}",
        "panel.focusPaused": "Paused",
        "action.expand": "Expand",
        "action.mini": "Mini",
        "action.close": "Close",
        "action.preview": "Preview",
        "action.testNotification": "Test notification",
        "action.startFocus": "Start focus",
        "action.startBreak": "Start break",
        "action.startLongBreak": "Start long break",
        "settings.timerGroup": "Timer",
        "settings.cycleGroup": "Cycle",
        "settings.reminderGroup": "Reminders",
        "notification.test.title": "Pomodoro · Test notification",
        "notification.test.body": "Notifications are working. Click to open Pomodoro.",
        "notice.notification.sent": "Test notification requested. Check your system notifications.",
        "notice.notification.failed": "The test notification failed. In-app reminders remain available.",
        "action.save": "Save",
        "action.saving": "Saving…",
        "action.clear": "Restore defaults",
        "action.reload": "Reload",
        "panel.switchToMini": "Switch to mini mode",
        "panel.expandAria": "Expand the Pomodoro panel",
        "panel.closeAria": "Close the Pomodoro panel",
        "timer.remaining": "{phase}, {time} remaining",
        "duration.second.one": "{count} second",
        "duration.second.other": "{count} seconds",
        "duration.minute.one": "{count} minute",
        "duration.minute.other": "{count} minutes",
        "completion.focus.auto": "Focus complete · Your break has started ({duration})",
        "completion.focus.manual": "Focus complete · Short break ({duration})",
        "completion.break.auto": "Break complete · The next focus session has started",
        "completion.break.manual": "Break complete",
        "notification.focus.title": "Pomodoro: Focus complete",
        "notification.focus.auto": "Your break has started ({duration})",
        "notification.focus.manual": "Return to DSH and click Start to begin your break",
        "notification.break.title": "Pomodoro: Break complete",
        "notification.break.auto": "The next focus session has started",
        "notification.break.manual": "Return to DSH to start the next focus session",
        "settings.remoteUnavailable": "Settings are unavailable: persistent settings are only available over a loopback connection.",
        "settings.unavailable": "Pomodoro settings are unavailable on this connection. Check that the plugin is enabled.",
        "settings.loading": "Loading settings…",
        "settings.readOnly": "These settings are read-only. Pomodoro will continue using the host-resolved configuration, but changes cannot be saved here.",
        "settings.externalUpdate": "Settings changed elsewhere. Your draft has been preserved.",
        "settings.notification.unsupportedHelp": "System notifications are unavailable. In-app reminders remain available.",
        "settings.notification.insecureHelp": "This page is not in a secure context. Use localhost, 127.0.0.1, or HTTPS.",
        "settings.notification.deniedHelp": "Notifications are blocked. Allow them in your browser's site settings.",
        "settings.notification.grantedEnabledHelp": "Permission granted. Notifications are sent only while DSH is in the background.",
        "settings.notification.grantedDisabledHelp": "Permission granted. Enable and save this setting to send notifications in the background.",
        "settings.notification.promptHelp": "You’ll be asked for permission the first time you enable notifications. In-app reminders remain available.",
        "settings.notification.desktopDenied": "Notifications are blocked. Allow DSH to send notifications in system settings.",
        "settings.sound.unavailableHelp": "This browser does not support audio alerts. In-app reminders remain available.",
        "settings.focusMinutes": "Focus duration (minutes)",
        "settings.breakMinutes": "Short break (minutes)",
        "settings.longBreakMinutes": "Long break (minutes)",
        "settings.longBreakEvery": "Focus sessions per long break (1–12)",
        "notice.validation.interval": "Enter a whole number from 1 to 12 for the long break interval.",
        "phase.longBreak": "Long break",
        "phase.longBreakPaused": "Long break paused",
        "phase.longBreaking": "Long break",
        "completion.long.auto": "Focus complete · Long break started ({duration})",
        "completion.long.manual": "Focus complete · Long break ({duration})",
        "notification.long.auto": "Long break started ({duration})",
        "notification.long.manual": "Return to DSH to start a long break",
        "settings.autoStartBreaks": "Start breaks automatically",
        "settings.autoStartFocus": "Start the next focus session automatically",
        "settings.completionSound": "Play a sound when a phase ends",
        "settings.systemNotifications": "Send system notifications in the background",
        "settings.permissionWaiting": "Waiting for notification permission…",
        "settings.card.expandAria": "Expand {name} settings",
        "settings.card.collapseAria": "Collapse {name} settings",
        "settings.card.description": "Configure focus and break cycles.",
        "settings.conflict.save.noDraft": "Settings changed elsewhere, so the save was not applied.",
        "settings.conflict.save.withDraft": "Settings changed elsewhere, so the save was not applied. Your draft has been preserved.",
        "settings.conflict.clear.noDraft": "Settings changed elsewhere, so defaults were not restored.",
        "settings.conflict.clear.withDraft": "Settings changed elsewhere, so defaults were not restored. Your draft has been preserved.",
        "notice.sound.unsupported": "This browser does not support audio alerts. In-app reminders will still appear.",
        "notice.sound.blocked": "Audio playback is not allowed yet. Click Preview, then try again.",
        "notice.sound.previewStarted": "Sound preview started",
        "notice.sound.previewFailed": "Sound preview failed: {message}",
        "notice.notification.unsupported": "System notifications are unavailable. In-app reminders will still appear.",
        "notice.notification.insecure": "This page cannot send system notifications. In-app reminders will still appear.",
        "notice.notification.denied": "Notifications are blocked. Allow them in your browser's site settings, then try again.",
        "notice.notification.requestFailed": "The notification permission request failed. In-app reminders will still appear.",
        "notice.notification.granted": "Permission granted. Save your settings to enable system notifications.",
        "notice.notification.notGranted": "Notification permission was not granted. In-app reminders will still appear.",
        "notice.reload.success": "Latest settings reloaded",
        "notice.validation.duration": "Enter a whole number of minutes from {min} to {max}",
        "notice.save.success": "Saved",
        "notice.save.failed": "Failed to save: {message}",
        "notice.clear.success": "Defaults restored",
        "notice.clear.failed": "Failed to restore defaults: {message}",
        "rpc.settingsUnavailable": "Settings are unavailable in the current host configuration.",
        "rpc.conflict": "Settings changed elsewhere.",
        "audio.unsupported": "This browser does not support audio alerts.",
        "audio.blocked": "The browser has not allowed audio playback.",
      },
    };

    function assertLocaleMessages(messages) {
      const sourceKeys = Object.keys(messages.zh).sort();
      const sourceSet = new Set(sourceKeys);
      for (const localeId of ["zh", "en"]) {
        const dict = messages[localeId];
        const keys = Object.keys(dict).sort();
        const missing = sourceKeys.filter((key) => !(key in dict));
        const extra = keys.filter((key) => !sourceSet.has(key));
        const invalid = keys.filter((key) => typeof dict[key] !== "string" || dict[key].length === 0);
        if (missing.length > 0 || extra.length > 0 || invalid.length > 0) {
          throw new Error(`dsh-pomodoro: locale ${localeId} mismatch (missing: ${missing.join(", ") || "none"}; extra: ${extra.join(", ") || "none"}; invalid: ${invalid.join(", ") || "none"})`);
        }
      }
    }

    assertLocaleMessages(POMODORO_MESSAGES);

    // 包私有样式：主题色走 --dsw-alias-* 令牌，自动适配明暗主题。
    const SMALL_WINDOW = "(max-width: 1023px), (max-height: 520px)";
    const pomoCss = `
.pomo-panel {
  position: fixed; left: 12px; bottom: 102px; width: min(256px, calc(100vw - 24px));
  max-height: calc(100dvh - 114px); overflow: auto; box-sizing: border-box;
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 16px;
  box-shadow: var(--dsw-shadow-lv3); font-family: var(--dsw-font-family); user-select: none;
}
.pomo-panel-compact { width: min(216px, calc(100vw - 24px)); border-radius: 13px; }
@media ${SMALL_WINDOW} {
  .pomo-panel { top: 52px; bottom: auto; max-height: calc(100dvh - 64px); }
  .pomo-panel-compact { left: 64px; }
}
@media (max-width: 767px) {
  .pomo-panel-compact { left: 12px; }
}
@media (max-height: 340px) {
  .pomo-panel-compact { top: 8px; left: clamp(12px, 100vw - 228px, 64px); max-height: calc(100dvh - 16px); }
}
.pomo-panel-moved { bottom: auto; max-height: 100dvh; }
.pomo-header, .pomo-header-actions, .pomo-mini-body, .pomo-actions, .pomo-toggle, .pomo-setrow, .pomo-setactions { display: flex; align-items: center; }
.pomo-header { padding: 10px 10px 0 15px; cursor: grab; touch-action: none; gap: 4px; }
.pomo-header:active { cursor: grabbing; }
.pomo-title { flex: 1; font: var(--dsw-font-xs-strong-13); }
.pomo-header-actions .pomo-close { color: var(--dsw-alias-label-secondary); padding: 0 7px; }
.pomo-header-actions .pomo-close:last-child, .pomo-header-actions .pomo-settings-link { width: 28px; padding: 0; }
.pomo-panel-compact .pomo-header { padding: 4px 5px 0 12px; }
.pomo-mini-body { justify-content: space-between; padding: 0 12px 8px; gap: 6px; }
.pomo-mini-time { font: 650 25px/32px var(--dsw-font-family); font-variant-numeric: tabular-nums; }
.pomo-body { display: flex; flex-direction: column; align-items: center; padding: 8px 14px 10px; gap: 10px; }
.pomo-ring-wrap { position: relative; width: 148px; height: 148px; }
.pomo-ring { transform: rotate(-90deg); display: block; }
.pomo-ring-bg, .pomo-ring-fg { fill: none; stroke-width: 6; }
.pomo-ring-bg { stroke: var(--dsw-alias-border-l2); }
.pomo-ring-fg { stroke: var(--dsw-alias-state-business-primary); stroke-linecap: round; transition: stroke-dashoffset 250ms linear; }
.pomo-ring-break { stroke: var(--dsw-alias-state-success-primary); }
.pomo-dial { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; }
.pomo-time { font: 650 34px/40px var(--dsw-font-family); font-variant-numeric: tabular-nums; letter-spacing: -0.035em; }
.pomo-phase { font: var(--dsw-font-xs-strong-13); color: var(--dsw-alias-label-secondary); text-align: center; max-width: 116px; }
.pomo-round { white-space: nowrap; font-variant-numeric: tabular-nums; }
.pomo-actions { justify-content: center; gap: 5px; width: 100%; }
.pomo-actions .pomo-btn-main { min-width: 92px; }
.pomo-context { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font: var(--dsw-font-xxs-12); }
.pomo-body .pomo-summary { justify-content: space-between; gap: 3px; width: 100%; padding: 3px 3px 0; border-top: 1px solid var(--dsw-alias-border-l1); border-radius: 0; font: var(--dsw-font-xxs-12); letter-spacing: -.01em; color: var(--dsw-alias-label-secondary); white-space: normal; text-wrap: balance; height: auto; min-height: 30px; }
.pomo-summary-label { flex-shrink: 0; display: inline-flex; gap: 2px; align-items: center; color: var(--dsw-alias-state-business-primary); }
.pomo-stats[role="dialog"] { width: min(816px, 100%); max-height: 100%; overflow: auto; color: var(--dsw-alias-label-primary); }
.pomo-stats .pomo-stats-content { min-height: 0; overflow: auto; }
.pomo-dashboard { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; font: var(--dsw-font-xs-13); font-variant-numeric: tabular-nums; container-type: inline-size; }
.pomo-first { display: grid; justify-items: center; gap: 12px; text-align: center; padding: 18px 0; }
.pomo-first p { margin: 0 0 4px; }
.pomo-stats.pomo-stats-empty[role="dialog"] { width: min(448px, 100%); }
.pomo-metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 16px 0; border-radius: 12px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l2); }
.pomo-metric { padding: 0 18px; display: flex; flex-direction: column; gap: 4px; }
.pomo-metric + .pomo-metric { border-left: 1px solid var(--dsw-alias-border-l2); }
.pomo-metric strong { font: 600 23px/30px var(--dsw-font-family); letter-spacing: -.02em; }
.pomo-metric:first-child strong { color: var(--dsw-alias-state-business-primary); }
.pomo-short-count, .pomo-scroll-hint { display: none; }
.pomo-dashboard small, .pomo-muted { color: var(--dsw-alias-label-secondary); font: var(--dsw-font-xxs-12); }
.pomo-section-title, .pomo-legend, .pomo-group, .pomo-periods { display: flex; align-items: center; gap: 8px; }
.pomo-section-title { justify-content: space-between; flex-wrap: wrap; margin-bottom: 12px; }
.pomo-section-title h3 { margin: 0; font: var(--dsw-font-xs-strong-13); }
.pomo-calendar-row { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 6px; }
.pomo-weekdays { display: grid; padding: 2px 0; gap: 3px; grid-template-rows: 18px repeat(7, minmax(0, 1fr)); align-items: center; }
.pomo-weekdays small { font-size: 10px; line-height: 1; }
.pomo-calendar { overflow-x: auto; padding: 2px; }
.pomo-weeks { display: grid; gap: 3px; grid-template-columns: repeat(53, minmax(0, 1fr)); min-width: 580px; }
.pomo-week { display: grid; grid-template-columns: minmax(0, 1fr); gap: 3px; grid-template-rows: 18px repeat(7, 1fr); }
.pomo-week .pomo-cell { width: 100%; }
.pomo-week small { white-space: nowrap; font-size: 11px; }
.pomo-week:nth-last-child(2) small { justify-self: end; grid-column: 1; transform: translateX(10px); }
.pomo-cell { display: block; aspect-ratio: 1; border-radius: 3px; background: var(--dsw-alias-border-l2); }
.pomo-cell[data-level="1"] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 26%, var(--dsw-alias-bg-layer-2)); }
.pomo-cell[data-level="2"] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 48%, var(--dsw-alias-bg-layer-2)); }
.pomo-cell[data-level="3"] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 74%, var(--dsw-alias-bg-layer-2)); }
.pomo-cell[data-level="4"] { background: var(--dsw-alias-state-business-primary); }
.pomo-cell[aria-current="date"], .pomo-week .pomo-cell:hover { outline: 1px solid var(--dsw-alias-label-primary); outline-offset: 1px; }
.pomo-legend { justify-content: flex-end; margin-top: 9px; gap: 4px; }
.pomo-scale { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
.pomo-legend .pomo-cell { width: 11px; }
.pomo-legend .pomo-day { margin-right: auto; }
.pomo-periods { gap: 3px; }
.pomo-group { padding: 11px 0; border-top: 1px solid var(--dsw-alias-border-l2); }
.pomo-group details { flex: 1; min-width: 0; }
.pomo-group summary { display: flex; align-items: baseline; gap: 8px; cursor: pointer; overflow-wrap: anywhere; }
.pomo-group summary::-webkit-details-marker { display: none; }
.pomo-group summary::before { content: ""; flex: none; width: 6px; height: 6px; border: solid currentColor; border-width: 1.5px 1.5px 0 0; transform: rotate(45deg); }
.pomo-group details[open] summary::before { transform: translateY(-2px) rotate(135deg); }
.pomo-group summary .pomo-number { margin-left: auto; }
.pomo-group summary:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); }
.pomo-group ul { padding: 0 0 0 16px; margin: 6px 0 0; list-style: none; }
.pomo-group li { display: flex; justify-content: space-between; gap: 8px; padding-top: 4px; }
.pomo-group li span:first-child { overflow-wrap: anywhere; }
.pomo-number { white-space: nowrap; align-self: flex-start; }
.pomo-empty { margin: 0; padding: 18px; text-align: center; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 10px; }
@container (max-width: 620px) {
  .pomo-metrics { display: block; padding: 3px 12px; }
  .pomo-metric { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 7px 0; }
  .pomo-metric + .pomo-metric { border-left: none; border-top: 1px solid var(--dsw-alias-border-l1); }
  .pomo-metric strong { font-size: 15px; line-height: 25px; white-space: nowrap; }
  .pomo-short-count { display: block; text-align: right; white-space: nowrap; }
  .pomo-full-count { display: none; }
  .pomo-scroll-hint { display: block; margin-right: auto; }
  .pomo-legend { flex-wrap: wrap; }
  .pomo-legend .pomo-day { width: 100%; }
  .pomo-group li { flex-direction: column; gap: 1px; padding: 5px 0; }
  .pomo-group li span:first-child { color: var(--dsw-alias-label-primary); }
  .pomo-filter { width: 100%; }
  .pomo-filter [role="tab"] { padding-inline: 4px; }
}
.pomo-toggle { min-height: 34px; gap: 8px; border: 0; background: transparent; color: var(--dsw-alias-label-primary); cursor: pointer; font: var(--dsw-font-xs-13); padding: 4px 9px; border-radius: var(--dsw-radius-md); }
.pomo-toggle-wide { flex: 1; min-width: 0; }
.pomo-toggle:hover, .pomo-toggle[aria-expanded=true] { background: var(--dsw-alias-interactive-bg-hover); }
.pomo-toggle-emoji { font-size: 15px; }
.pomo-toggle-time { margin-left: auto; font: var(--dsw-font-xs-strong-13); font-variant-numeric: tabular-nums; }
.pomo-settings-card { list-style: none; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary); transition: border-color 0.16s, background 0.16s; }
.pomo-settings-card:hover { border-color: var(--dsw-alias-label-dimmed); }
.pomo-settings-card-open { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-label-dimmed); }
.pomo-card-header { width: 100%; display: flex; align-items: center; gap: 12px; appearance: none; border: none; background: transparent; color: inherit; text-align: left; cursor: pointer; padding: 14px 16px; border-radius: 12px; font-family: var(--dsw-font-family); }
.pomo-card-headtext { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.pomo-card-name { font-size: 15px; font-weight: 600; line-height: 1.4; color: var(--dsw-alias-label-primary); }
.pomo-card-description { font: var(--dsw-font-xs-13); color: var(--dsw-alias-label-tertiary); }
.pomo-card-chevron { flex: none; width: 8px; height: 8px; margin: 0 3px 4px 0; border-right: 1.5px solid currentColor; border-bottom: 1.5px solid currentColor; color: var(--dsw-alias-label-tertiary); transform: rotate(45deg); transition: transform 0.16s; }
.pomo-settings-card-open .pomo-card-chevron { margin-bottom: -4px; transform: rotate(225deg); }
.pomo-card-body { border-top: 1px solid var(--dsw-alias-border-l2); margin: 0 16px; }
.pomo-settings { container-type: inline-size; display: flex; flex-direction: column; gap: 12px; padding: 8px 0; color: var(--dsw-alias-label-primary); }
.pomo-preferences { background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l2); border-radius: 14px; padding: 12px 18px 6px; }
.pomo-group-title { display: flex; align-items: center; gap: 7px; font: var(--dsw-font-xs-strong-13); margin: 0 0 4px; }
.pomo-group-title svg { color: var(--dsw-alias-label-secondary); }
.pomo-preferences .pomo-preview { flex: none; min-width: 92px; }
.pomo-reminders { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; }
.pomo-reminders .pomo-group-title { grid-column: 1 / -1; }
.pomo-reminders .pomo-setrow { display: grid; grid-template-columns: subgrid; grid-column: 1 / -1; }
@container (min-width: 620px) {
  .pomo-durations { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 22px; }
  .pomo-durations .pomo-setrow + .pomo-setrow { border: 0; }
}
@container (max-width: 400px) {
  .pomo-preferences { padding-inline: 12px; }
  .pomo-preferences .pomo-setrow { gap: 8px; }
  .pomo-preferences .pomo-preview { min-width: 0; }
}
.pomo-setrow { gap: 12px; min-height: 44px; padding: 5px 0; box-sizing: border-box; }
.pomo-setrow + .pomo-setrow { border-top: 1px solid var(--dsw-alias-border-l1); }
.pomo-setlabel { flex: 1; min-width: 0; font: var(--dsw-font-xs-13); }
.pomo-setinput { width: 76px; }
.pomo-setinput input { text-align: center; font-variant-numeric: tabular-nums; }
.pomo-duration { display: grid; grid-template-columns: minmax(0, 1fr) auto; row-gap: 3px; }
.pomo-durations { align-items: start; }
.pomo-settings .pomo-duration .pomo-invalid { border-color: var(--dsw-alias-state-error-primary); }
.pomo-settings .pomo-invalid:focus-within { outline: 2px solid var(--dsw-alias-state-error-primary); outline-offset: -1px; }
.pomo-settings .pomo-invalid input:focus-visible { outline: none; }
.pomo-field-error { grid-column: 1 / -1; text-align: right; font: var(--dsw-font-xxs-12); color: var(--dsw-alias-state-error-primary); }
.pomo-setcheck { width: 16px; height: 16px; margin: 0; accent-color: var(--dsw-alias-state-business-primary); cursor: pointer; }
.pomo-sethelp { display: block; margin-top: 3px; font: var(--dsw-font-xxs-12); line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.pomo-setactions { flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.pomo-setnotice { font: var(--dsw-font-xs-13); color: var(--dsw-alias-label-secondary); }
.pomo-setnotice-error { color: var(--dsw-alias-state-error-primary); }
.pomo-setconflict { display: flex; align-items: center; gap: 8px; font: var(--dsw-font-xxs-12); color: var(--dsw-alias-state-error-primary); }
.pomo-setconflict-text { flex: 1; }
.pomo-setmsg { font: var(--dsw-font-xs-13); color: var(--dsw-alias-label-secondary); padding: 4px 0; }
.pomo-panel button:focus-visible, .pomo-toggle:focus-visible, .pomo-settings :is(button, input):focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: 2px; }
.pomo-card-header:focus-visible { outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -2px; }
@media (prefers-reduced-motion: reduce) { .pomo-ring-fg, .pomo-settings-card, .pomo-card-chevron { transition: none; } }
`;

    const tagId = "dsh-pomodoro/pomodoro.css";
    if (typeof document !== "undefined") {
      // DSH 热更新会重载模块并保留页面，复用样式节点时也要同步新规则。
      const tag = document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]")
        ?? document.createElement("style");
      tag.dataset.plugin = "dsh-pomodoro";
      tag.dataset.pluginCss = tagId;
      tag.textContent = pomoCss;
      if (!tag.isConnected) document.head.appendChild(tag);
    }

    // 启动兜底：宿主解析值到达前先显示 25 分钟专注 / 5 分钟休息。
    // 下方 25/5/15/4/true/false/false/false 必须与 lib/index.js 的 Config schema 默认值保持同步。
    // 分钟范围也必须与服务端 schema 保持同步；服务端仍是最终校验边界。
    // 调试接缝：仅当页面显式设置 window.__POMO_DEBUG_FOCUS_MS / __POMO_DEBUG_BREAK_MS
    // 时生效（调试台用它缩短阶段时长），生产环境不设置，行为与默认值完全一致。
    const MIN_DURATION_MINUTES = 1;
    const MAX_DURATION_MINUTES = 240;
    const DEBUG_FOCUS_MS = typeof window !== "undefined" ? window.__POMO_DEBUG_FOCUS_MS : undefined;
    const DEBUG_BREAK_MS = typeof window !== "undefined" ? window.__POMO_DEBUG_BREAK_MS : undefined;
    const DEFAULT_FOCUS_MS = typeof DEBUG_FOCUS_MS === "number" ? DEBUG_FOCUS_MS : 25 * 60 * 1000;
    const DEFAULT_BREAK_MS = typeof DEBUG_BREAK_MS === "number" ? DEBUG_BREAK_MS : 5 * 60 * 1000;
    // CC0 低沉提示音直接嵌入 bundle：DSH 客户端模块路由不承诺暴露包内任意静态文件。
    const COMPLETION_SOUND_BASE64 = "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IBknCABCoA6BJUAHgARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7EMTcgcEICSkAvAAwEYEk1BSABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//sQxNoBwMwJJKCgACAFgOSAEQAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+xDE1gPAAAH+AAAAIAAAP8AAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7EMTWA8AAAf4AAAAgAAA/wAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//sQxNYDwAAB/gAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU=";
    const COMPLETION_SOUND_CLIP_SECONDS = 1;
    const COMPLETION_SOUND_INTERVAL_SECONDS = 2;
    const COMPLETION_SOUND_REPEATS = 3;
    const RUNTIME_SNAPSHOT_VERSION = 2;
    const RUNTIME_STORAGE_KEY = "dsh-pomodoro.runtime.v2";
    // 面板位置是 UI 偏好，不参与 runtime snapshot 的 revision/claim 语义，
    // 单独落 key；损坏数据按默认位置（右下角）处理。
    const PANEL_POSITION_STORAGE_KEY = "dsh-pomodoro.panel-position.v1";
    const COMPACT_KEY = "dsh-pomodoro.compact";
    const PANEL_POSITION_FLUSH_DEBOUNCE_MS = 250;
    const RUNTIME_LOCK_NAME = "dsh-pomodoro.runtime";
    const MAX_RUNTIME_MS = MAX_DURATION_MINUTES * 60 * 1000;
    const MAX_RUNTIME_CLOCK_SKEW_MS = 5 * 60 * 1000;

    // 插件主体：提供计时引擎与 UI，注册进侧栏与全屏浮层。
    // 日历按本地日期前进，跨夏令时仍一日一格。算法改编自 @yongfanbeta/dsh-pomodoro。
    function dayKey(time) {
      const d = new Date(time);
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${d.getFullYear()}-${month}-${day}`;
    }

    function offsetDay(date, days) {
      const d = new Date(date);
      d.setDate(d.getDate() + days);
      return d;
    }

    function recordFocus(snapshot, id) {
      const { task, totalMs: ms, deadlineAt } = snapshot;
      const row = { day: dayKey(deadlineAt), task, count: 1, ms };
      return [...snapshot.pendingStats, { id, count: 1, ms, rows: [row] }];
    }

    function summary(rows) {
      return rows.reduce((acc, row) => {
        acc.count += row.count;
        acc.ms += row.ms;
        return acc;
      }, { count: 0, ms: 0 });
    }

    function visibleStats(stats, pending) {
      if (!pending.length) return stats;
      return {
        ...summary(stats ? [stats, ...pending] : pending),
        rows: (stats?.rows ?? []).concat(pending.flatMap((batch) => batch.rows)),
      };
    }

    function applyWithSettings(ctx, settingsScope, modernSettings) {
      const slots = ctx.get("slots");
      const locale = ctx.get("locale");
      ctx.effect(
        () => locale.register(POMODORO_LOCALE_NS, POMODORO_MESSAGES),
        "dsh-pomodoro: locale dictionaries",
      );
      const translate = locale.bind(POMODORO_LOCALE_NS);

      const codedError = (code, message) => {
        const error = new Error(message);
        error.code = code;
        return error;
      };

      // 运行期配置：以启动兜底显示，宿主设置就绪后热更新。
      const cfg = {
        focusMs: DEFAULT_FOCUS_MS,
        breakMs: DEFAULT_BREAK_MS,
        longBreakMs: 15 * 60000,
        longBreakEvery: 4,
        autoStartBreaks: true,
        autoStartFocus: false,
        completionSound: false,
        systemNotifications: false,
      };
      const completionSoundPlayer = (() => {
        const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
        let audioContext = null;
        let soundBufferPromise = null;
        let playbackVersion = 0;
        const activeSources = new Set();

        const getContext = () => {
          if (typeof AudioContextCtor !== "function") {
            throw codedError("AUDIO_UNSUPPORTED", "Web Audio API is unavailable");
          }
          if (audioContext === null || audioContext.state === "closed") {
            audioContext = new AudioContextCtor();
            soundBufferPromise = null;
          }
          return audioContext;
        };
        const decodeSound = () => {
          if (soundBufferPromise !== null) return soundBufferPromise;
          const context = getContext();
          const binary = window.atob(COMPLETION_SOUND_BASE64);
          const bytes = new Uint8Array(binary.length);
          for (let index = 0; index < binary.length; index += 1) {
            bytes[index] = binary.charCodeAt(index);
          }
          soundBufferPromise = Promise.resolve(context.decodeAudioData(bytes.buffer)).catch((error) => {
            soundBufferPromise = null;
            throw error;
          });
          return soundBufferPromise;
        };
        const releaseSource = (entry) => {
          if (!activeSources.delete(entry)) return;
          entry.source.onended = null;
          try { entry.source.disconnect(); } catch {}
          try { entry.gain.disconnect(); } catch {}
        };
        const stop = () => {
          playbackVersion += 1;
          for (const entry of Array.from(activeSources)) {
            try { entry.source.stop(); } catch {}
            releaseSource(entry);
          }
        };
        const prepare = async () => {
          const context = getContext();
          if (context.state !== "running") await context.resume();
          const buffer = await decodeSound();
          if (context.state !== "running") throw codedError("AUDIO_BLOCKED", "Audio playback is not allowed");
          return { context, buffer };
        };
        const play = async () => {
          stop();
          const version = playbackVersion;
          const { context, buffer } = await prepare();
          if (version !== playbackVersion) return false;
          const startAt = context.currentTime + 0.03;
          const clipSeconds = Math.min(COMPLETION_SOUND_CLIP_SECONDS, buffer.duration);
          for (let index = 0; index < COMPLETION_SOUND_REPEATS; index += 1) {
            const source = context.createBufferSource();
            const gain = context.createGain();
            source.buffer = buffer;
            gain.gain.value = 0.55;
            source.connect(gain);
            gain.connect(context.destination);
            const entry = { source, gain };
            activeSources.add(entry);
            source.onended = () => releaseSource(entry);
            source.start(startAt + index * COMPLETION_SOUND_INTERVAL_SECONDS, 0, clipSeconds);
          }
          return true;
        };
        const close = () => {
          stop();
          const context = audioContext;
          audioContext = null;
          soundBufferPromise = null;
          if (context !== null && context.state !== "closed") {
            Promise.resolve(context.close()).catch(() => {});
          }
        };

        return {
          supported: typeof AudioContextCtor === "function",
          unlock: prepare,
          play,
          stop,
          close,
        };
      })();
      let completionSoundWarningShown = false;
      const reportCompletionSoundError = (error) => {
        if (completionSoundWarningShown) return;
        completionSoundWarningShown = true;
        console.warn("dsh-pomodoro: 提示音播放失败，已保留 DSH 内提醒", error);
      };
      ctx.effect(() => () => completionSoundPlayer.close(), "dsh-pomodoro: completion sound cleanup");
      const totalFor = (phase) => Math.max(1, Math.round(
        phase === "focus" ? cfg.focusMs : phase === "longBreak" ? cfg.longBreakMs : cfg.breakMs,
      ));
      const newId = () => typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const runtimeInstanceId = newId();
      let runtimeStorage = null;
      let unsavedRuntime = null;
      let runtimeStorageWarningShown = false;
      let runtimeLockWarningShown = false;
      const reportRuntimeStorageError = (error) => {
        if (runtimeStorageWarningShown) return;
        runtimeStorageWarningShown = true;
        console.warn("dsh-pomodoro: 运行态持久化失败，已降级为仅内存计时", error);
      };
      const reportRuntimeLockFallback = (error) => {
        if (runtimeLockWarningShown) return;
        runtimeLockWarningShown = true;
        console.warn("dsh-pomodoro: Web Locks 不可用，多标签页将尽力同步运行态", error);
      };
      const isSafeCount = (value) => Number.isSafeInteger(value) && value >= 0;
      const readTask = (task) => typeof task?.id === "string" && typeof task.project === "string"
        && typeof task.title === "string" ? { id: task.id, project: task.project, title: task.title } : null;
      const isRuntimeDuration = (value) => Number.isInteger(value) && value > 0 && value <= MAX_RUNTIME_MS;
      const isRuntimeTimestamp = (value) => Number.isSafeInteger(value) && value >= 0;

      function pendingFocus(batches) {
        if (!Array.isArray(batches)) return [];
        const readRows = (rows) => Array.isArray(rows) ? rows.filter((row) =>
          typeof row?.day === "string" && isSafeCount(row.count) && isSafeCount(row.ms)
          && (row.task === null || readTask(row.task)))
          .map(({ day, task, count, ms }) => ({ day, task: readTask(task), count, ms })) : [];
        return batches.filter((batch) => typeof batch?.id === "string"
          && isSafeCount(batch.count) && isSafeCount(batch.ms))
          .map(({ id, count, ms, rows }) => ({ id, count, ms, rows: readRows(rows) }));
      }

      function validateRuntimeSnapshot(value) {
        if (value === null || typeof value !== "object" || Array.isArray(value)) return null;
        if (value.version !== RUNTIME_SNAPSHOT_VERSION) return null;
        if (!isSafeCount(value.revision) || !isSafeCount(value.transitionSeq)) return null;
        if (value.phase !== "focus" && value.phase !== "break" && value.phase !== "longBreak") return null;
        if (typeof value.running !== "boolean" || !isRuntimeDuration(value.totalMs)) return null;
        if (!isSafeCount(value.pomos) || !isRuntimeTimestamp(value.updatedAt)) return null;
        if (value.updatedAt > Date.now() + MAX_RUNTIME_CLOCK_SKEW_MS) return null;
        const hasCompletionId = typeof value.lastCompletionId === "string" && value.lastCompletionId.length > 0;
        const hasCompletionClaim = typeof value.completionClaimedBy === "string" && value.completionClaimedBy.length > 0;
        if ((value.lastCompletionId !== null && !hasCompletionId)
          || (value.completionClaimedBy !== null && !hasCompletionClaim)
          || hasCompletionId !== hasCompletionClaim) return null;
        if (value.running) {
          if (!isRuntimeTimestamp(value.deadlineAt) || value.deadlineAt === 0 || value.remainingMs !== null) return null;
          if (value.deadlineAt > value.updatedAt + value.totalMs + 1000) return null;
          if (value.deadlineAt > Date.now() + value.totalMs + MAX_RUNTIME_CLOCK_SKEW_MS) return null;
        } else {
          if (value.deadlineAt !== null || !Number.isInteger(value.remainingMs)) return null;
          if (value.remainingMs <= 0 || value.remainingMs > value.totalMs) return null;
        }
        return {
          version: RUNTIME_SNAPSHOT_VERSION,
          revision: value.revision,
          transitionSeq: value.transitionSeq,
          phase: value.phase,
          running: value.running,
          totalMs: value.totalMs,
          deadlineAt: value.deadlineAt,
          remainingMs: value.remainingMs,
          pomos: value.pomos,
          task: readTask(value.task),
          focusId: typeof value.focusId === "string" ? value.focusId : null,
          pendingStats: pendingFocus(value.pendingStats),
          updatedAt: value.updatedAt,
          lastCompletionId: value.lastCompletionId,
          completionClaimedBy: value.completionClaimedBy,
        };
      }

      function readPanelPosition() {
        if (runtimeStorage === null) return null;
        try {
          const raw = runtimeStorage.getItem(PANEL_POSITION_STORAGE_KEY);
          if (raw === null) return null;
          const value = JSON.parse(raw);
          if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
          if (!Number.isFinite(value.left) || !Number.isFinite(value.top)) return null;
          if (value.left < 0 || value.top < 0) return null;
          return { left: Math.floor(value.left), top: Math.floor(value.top) };
        } catch {
          return null;
        }
      }

      function readRuntimeSnapshot() {
        try {
          if (!runtimeStorage) {
            runtimeStorage = window.localStorage;
            try {
              // 0.6.0 从零开始统计。只清除旧计时，不改设置或布局偏好。
              runtimeStorage.removeItem("dsh-pomodoro.runtime.v1");
            } catch {
              // 存储不可写时也不读取旧计时。
            }
          }
          const raw = runtimeStorage.getItem(RUNTIME_STORAGE_KEY);
          if (raw === null) return null;
          try {
            return validateRuntimeSnapshot(JSON.parse(raw));
          } catch {
            return null;
          }
        } catch (error) {
          reportRuntimeStorageError(error);
          runtimeStorage = null;
          return null;
        }
      }

      function writeRuntimeSnapshot(snapshot) {
        if (runtimeStorage === null) return false;
        try {
          runtimeStorage.setItem(RUNTIME_STORAGE_KEY, JSON.stringify(snapshot));
          return true;
        } catch (error) {
          reportRuntimeStorageError(error);
          return false;
        }
      }

      const restoredRuntime = readRuntimeSnapshot();
      const smallWindow = window.matchMedia?.(SMALL_WINDOW);
      let compactPreference = null;
      try {
        const saved = runtimeStorage?.getItem(COMPACT_KEY);
        if (saved === "true" || saved === "false") compactPreference = saved === "true";
      } catch {
        // 未读取到布局偏好时按窗口大小选择。
      }

      const restoredPanelPosition = readPanelPosition();
      const initialRuntime = restoredRuntime ?? {
        version: RUNTIME_SNAPSHOT_VERSION,
        revision: 0,
        transitionSeq: 0,
        phase: "focus",
        running: false,
        totalMs: totalFor("focus"),
        deadlineAt: null,
        remainingMs: totalFor("focus"),
        pomos: 0,
        task: null,
        focusId: null,
        pendingStats: [],
        updatedAt: Date.now(),
        lastCompletionId: null,
        completionClaimedBy: null,
      };
      let runtimeRevision = initialRuntime.revision;
      let runtimeTransitionSeq = initialRuntime.transitionSeq;
      let runtimeUpdatedAt = initialRuntime.updatedAt;
      let runtimeLastCompletionId = initialRuntime.lastCompletionId;
      let runtimeCompletionClaimedBy = initialRuntime.completionClaimedBy;
      let runtimeReady = false;
      let runtimeDisposed = false;
      let resolveRuntimeReady;
      let runtimeReadyBarrierSettled = false;
      const runtimeReadyPromise = new Promise((resolve) => {
        resolveRuntimeReady = resolve;
      });
      let runtimeChannel = null;
      let runtimeTail = Promise.resolve();
      let deadlineReconcilePending = null;
      let s = {
        open: false,
        phase: initialRuntime.phase,
        remainingMs: initialRuntime.running
          ? Math.max(0, Math.min(initialRuntime.totalMs, initialRuntime.deadlineAt - Date.now()))
          : initialRuntime.remainingMs,
        totalMs: initialRuntime.totalMs,
        running: initialRuntime.running,
        pomos: initialRuntime.pomos,
        task: initialRuntime.task,
        focusId: initialRuntime.focusId,
        pendingStats: initialRuntime.pendingStats,
        stats: null,
        statsError: null,
        selection: null,
        today: dayKey(Date.now()),
        left: restoredPanelPosition === null ? null : restoredPanelPosition.left,
        top: restoredPanelPosition === null ? null : restoredPanelPosition.top,
        compact: compactPreference ?? smallWindow?.matches ?? false,
      };
      let endAt = initialRuntime.running ? initialRuntime.deadlineAt : 0;
      let endTimer = 0;
      const listeners = new Set();
      const emit = () => { listeners.forEach((fn) => fn(s)); };
      const set = (patch) => { s = Object.assign({}, s, patch); emit(); };
      let panelPositionFlushTimer = 0;
      const clearPanelPositionFlush = () => {
        if (panelPositionFlushTimer === 0) return;
        window.clearTimeout(panelPositionFlushTimer);
        panelPositionFlushTimer = 0;
      };
      // 拖动会在每帧调用 move，位置写入按防抖合并：拖动结束后落一次盘。
      const schedulePanelPositionFlush = () => {
        clearPanelPositionFlush();
        panelPositionFlushTimer = window.setTimeout(() => {
          panelPositionFlushTimer = 0;
          if (runtimeStorage === null) return;
          try {
            runtimeStorage.setItem(PANEL_POSITION_STORAGE_KEY, JSON.stringify({ left: s.left, top: s.top }));
          } catch {
            // 位置写失败（配额/隐私模式）只放弃持久化，不影响计时与交互。
          }
        }, PANEL_POSITION_FLUSH_DEBOUNCE_MS);
      };
      const completionListeners = new Set();
      let completionSeq = 0;
      let pendingCompletion = null;
      const publishCompletion = (event) => {
        const completion = Object.assign({ seq: ++completionSeq }, event);
        if (completionListeners.size === 0) {
          pendingCompletion = completion;
          return;
        }
        completionListeners.forEach((listener) => listener(completion));
      };
      const completionEvents = {
        subscribe: (listener) => {
          completionListeners.add(listener);
          if (pendingCompletion !== null) {
            const completion = pendingCompletion;
            pendingCompletion = null;
            listener(completion);
          }
          return () => { completionListeners.delete(listener); };
        },
      };

      function clearEndTimer() {
        if (endTimer === 0) return;
        window.clearTimeout(endTimer);
        endTimer = 0;
      }

      function scheduleEnd() {
        clearEndTimer();
        if (runtimeDisposed || !runtimeReady || !s.running) return;
        endTimer = window.setTimeout(() => {
          endTimer = 0;
          requestDeadlineReconcile().catch((error) => {
            console.error("dsh-pomodoro: 到期结算失败", error);
          });
        }, Math.min(Math.max(0, endAt - Date.now()), 2147000000));
      }

      function currentRuntimeSnapshot(now = Date.now()) {
        return {
          version: RUNTIME_SNAPSHOT_VERSION,
          revision: runtimeRevision,
          transitionSeq: runtimeTransitionSeq,
          phase: s.phase,
          running: s.running,
          totalMs: s.totalMs,
          deadlineAt: s.running ? endAt : null,
          remainingMs: s.running ? null : Math.max(0, Math.min(s.totalMs, Math.round(s.remainingMs))),
          pomos: s.pomos,
          task: s.task,
          focusId: s.focusId,
          pendingStats: s.pendingStats,
          updatedAt: runtimeUpdatedAt || now,
          lastCompletionId: runtimeLastCompletionId,
          completionClaimedBy: runtimeCompletionClaimedBy,
        };
      }

      function sameRuntimeSnapshot(left, right) {
        return left.version === right.version
          && left.revision === right.revision
          && left.transitionSeq === right.transitionSeq
          && left.phase === right.phase
          && left.running === right.running
          && left.totalMs === right.totalMs
          && left.deadlineAt === right.deadlineAt
          && left.remainingMs === right.remainingMs
          && left.pomos === right.pomos
          && left.focusId === right.focusId
          && left.pendingStats.length === right.pendingStats.length
          && left.pendingStats.every((batch, index) => batch.id === right.pendingStats[index].id)
          && left.updatedAt === right.updatedAt
          && left.lastCompletionId === right.lastCompletionId
          && left.completionClaimedBy === right.completionClaimedBy;
      }

      function adoptRuntimeSnapshot(snapshot) {
        if (runtimeDisposed) return false;
        if (snapshot.revision < runtimeRevision) return false;
        if (sameRuntimeSnapshot(snapshot, currentRuntimeSnapshot())) return false;
        runtimeRevision = snapshot.revision;
        runtimeTransitionSeq = snapshot.transitionSeq;
        runtimeUpdatedAt = snapshot.updatedAt;
        runtimeLastCompletionId = snapshot.lastCompletionId;
        runtimeCompletionClaimedBy = snapshot.completionClaimedBy;
        endAt = snapshot.running ? snapshot.deadlineAt : 0;
        set({
          phase: snapshot.phase,
          remainingMs: snapshot.running
            ? Math.max(0, Math.min(snapshot.totalMs, snapshot.deadlineAt - Date.now()))
            : snapshot.remainingMs,
          totalMs: snapshot.totalMs,
          running: snapshot.running,
          pomos: snapshot.pomos,
          task: snapshot.task,
          focusId: snapshot.focusId,
          pendingStats: snapshot.pendingStats,
          today: dayKey(Date.now()),
        });
        scheduleEnd();
        return true;
      }

      async function withRuntimeLock(operation) {
        const lockManager = window.navigator?.locks;
        if (typeof lockManager?.request !== "function") {
          reportRuntimeLockFallback(new Error("navigator.locks is unavailable"));
          return operation();
        }
        let entered = false;
        try {
          return await lockManager.request(RUNTIME_LOCK_NAME, { mode: "exclusive" }, () => {
            entered = true;
            return operation();
          });
        } catch (error) {
          if (entered) throw error;
          reportRuntimeLockFallback(error);
          return operation();
        }
      }

      function notifyRuntimeChanged(snapshot) {
        if (runtimeDisposed) return;
        try {
          runtimeChannel?.postMessage({ type: "runtime-changed", revision: snapshot.revision });
        } catch (error) {
          console.warn("dsh-pomodoro: 跨标签页运行态广播失败", error);
        }
      }

      // 另一页推进了计时，沿用它的进度，但保留仅在本页内存里的专注记录。
      function reconcileRuntime(persisted) {
        if (!unsavedRuntime) return persisted;
        if (!persisted || persisted.revision < unsavedRuntime.revision) return unsavedRuntime;
        const saved = new Set(persisted.pendingStats.map((batch) => batch.id));
        const missing = unsavedRuntime.pendingStats.filter((batch) => !saved.has(batch.id));
        unsavedRuntime = missing.length ? {
          ...persisted,
          revision: persisted.revision + 1,
          pomos: Math.max(persisted.pomos, unsavedRuntime.pomos),
          pendingStats: persisted.pendingStats.concat(missing),
        } : null;
        return unsavedRuntime ?? persisted;
      }

      function commitRuntime(mutator) {
        if (runtimeDisposed) return Promise.resolve(currentRuntimeSnapshot());
        const operation = () => withRuntimeLock(() => {
          if (runtimeDisposed) {
            return {
              snapshot: currentRuntimeSnapshot(),
              completion: null,
              wrote: false,
              memoryOnly: runtimeStorage === null,
              aborted: true,
            };
          }
          const now = Date.now();
          const current = reconcileRuntime(readRuntimeSnapshot()) ?? currentRuntimeSnapshot(now);
          const memoryOnly = runtimeStorage === null;
          const result = mutator(current, now);
          if (!result.changed && !unsavedRuntime) {
            return { snapshot: current, completion: null, wrote: false, memoryOnly, aborted: false };
          }
          const next = Object.assign({}, result.next, {
            // 在开始专注时确定批次号，两个标签页分别结算同一轮也能去重。
            focusId: result.next.phase === "focus" && result.next.running
              ? result.next.focusId ?? newId() : null,
            // 未写入的重试沿用同一版本号，避免覆盖另一标签页已保存的进度。
            revision: unsavedRuntime?.revision ?? current.revision + 1,
            updatedAt: now,
          });
          const wrote = writeRuntimeSnapshot(next);
          unsavedRuntime = wrote ? null : next;
          return { snapshot: next, completion: result.completion ?? null, wrote, memoryOnly, aborted: false };
        });
        const running = runtimeTail.then(operation, operation);
        runtimeTail = running.catch(() => {});
        return running.then(({ snapshot, completion, wrote, memoryOnly, aborted }) => {
          if (aborted || runtimeDisposed) return snapshot;
          const persisted = readRuntimeSnapshot();
          const authoritative = persisted !== null && persisted.revision >= snapshot.revision
            ? reconcileRuntime(persisted)
            : snapshot;
          adoptRuntimeSnapshot(authoritative);
          if (wrote) notifyRuntimeChanged(snapshot);
          if (completion?.completedPhase === "focus") void refreshStats();
          if (completion !== null) {
            const claimed = persisted ?? readRuntimeSnapshot();
            if (memoryOnly || (wrote
              && claimed !== null
              && claimed.lastCompletionId === completion.id
              && claimed.completionClaimedBy === runtimeInstanceId)) {
              publishCompletion(completion);
            }
          }
          return authoritative;
        });
      }

      function unchangedRuntime(snapshot) {
        return { changed: false, next: snapshot, completion: null };
      }

      function transitionExpired(snapshot, now, pauseNext = false) {
        if (!snapshot.running || snapshot.deadlineAt > now) return unchangedRuntime(snapshot);
        const completedPhase = snapshot.phase;
        const pomos = snapshot.pomos + (completedPhase === "focus" ? 1 : 0);
        const nextPhase = completedPhase !== "focus" ? "focus"
          : pomos % cfg.longBreakEvery === 0 ? "longBreak" : "break";
        const autoStart = completedPhase === "focus" ? cfg.autoStartBreaks : cfg.autoStartFocus;
        const nextRunning = !pauseNext && autoStart;
        const total = totalFor(nextPhase);
        const completionId = `${snapshot.transitionSeq + 1}:${completedPhase}:${snapshot.deadlineAt}`;
        return {
          changed: true,
          next: Object.assign({}, snapshot, {
            transitionSeq: snapshot.transitionSeq + 1,
            phase: nextPhase,
            running: nextRunning,
            totalMs: total,
            deadlineAt: nextRunning ? now + total : null,
            remainingMs: nextRunning ? null : total,
            pomos,
            pendingStats: completedPhase === "focus"
              ? recordFocus(snapshot, snapshot.focusId ?? newId()) : snapshot.pendingStats,
            task: nextPhase === "focus" && nextRunning ? s.selection : null,
            lastCompletionId: completionId,
            completionClaimedBy: runtimeInstanceId,
          }),
          completion: {
            id: completionId,
            completedPhase,
            nextPhase,
            nextRunning,
            nextDurationMs: total,
            occurredAt: now,
          },
        };
      }

      function transitionRunning(snapshot, now, desiredRunning) {
        if (snapshot.running === desiredRunning) return unchangedRuntime(snapshot);
        if (!desiredRunning) {
          if (snapshot.deadlineAt <= now) return transitionExpired(snapshot, now, true);
          return {
            changed: true,
            next: Object.assign({}, snapshot, {
              running: false,
              deadlineAt: null,
              remainingMs: Math.max(0, snapshot.deadlineAt - now),
            }),
          };
        }
        return {
          changed: true,
          next: Object.assign({}, snapshot, {
            running: true,
            // 首次开始时锁定归属，暂停、切会话、跨标签恢复都不改变它。
            task: snapshot.phase === "focus" && snapshot.remainingMs === snapshot.totalMs
              ? s.selection : snapshot.task,
            deadlineAt: now + snapshot.remainingMs,
            remainingMs: null,
          }),
        };
      }

      function requestDeadlineReconcile(pauseNext = false) {
        if (runtimeDisposed || !runtimeReady) return Promise.resolve(currentRuntimeSnapshot());
        if (!pauseNext && deadlineReconcilePending !== null) return deadlineReconcilePending;
        const request = commitRuntime((snapshot, now) => transitionExpired(snapshot, now, pauseNext));
        if (pauseNext) return request;
        deadlineReconcilePending = request.finally(() => {
          deadlineReconcilePending = null;
        });
        return deadlineReconcilePending;
      }

      function markRuntimeReady() {
        if (runtimeDisposed || runtimeReady) return;
        runtimeReady = true;
        if (!runtimeReadyBarrierSettled) {
          runtimeReadyBarrierSettled = true;
          resolveRuntimeReady();
        }
        requestDeadlineReconcile().then(() => {
          if (s.pendingStats.length || s.open) void refreshStats();
        }).catch((error) => {
          console.error("dsh-pomodoro: 恢复计时状态失败", error);
        });
        scheduleEnd();
      }

      function afterRuntimeReady(operation) {
        if (runtimeReady) return operation();
        return runtimeReadyPromise.then(() => (
          runtimeDisposed ? currentRuntimeSnapshot() : operation()
        ));
      }

      function tick() {
        if (runtimeDisposed || !s.running) return;
        const now = Date.now();
        const remainingMs = Math.max(0, endAt - now);
        set({ remainingMs });
        if (remainingMs === 0) {
          requestDeadlineReconcile().catch((error) => {
            console.error("dsh-pomodoro: 到期结算失败", error);
          });
        }
      }

      const engine = {
        get: () => s,
        subscribe: (fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
        toggleOpen: () => {
          set({ open: !s.open, today: dayKey(Date.now()) });
          if (s.open) void refreshStats();
        },
        toggleRun: () => {
          const desiredRunning = !s.running;
          return afterRuntimeReady(() => (
            commitRuntime((snapshot, now) => transitionRunning(snapshot, now, desiredRunning))
          ));
        },
        reset: () => {
          const observedPhase = s.phase;
          return afterRuntimeReady(() => commitRuntime((snapshot) => {
            if (snapshot.phase !== observedPhase) return unchangedRuntime(snapshot);
            const total = totalFor(snapshot.phase);
            if (!snapshot.running && snapshot.remainingMs === total && snapshot.totalMs === total) {
              return unchangedRuntime(snapshot);
            }
            return {
              changed: true,
              next: Object.assign({}, snapshot, {
                running: false,
                task: null,
                totalMs: total,
                deadlineAt: null,
                remainingMs: total,
              }),
            };
          }));
        },
        skip: () => {
          const targetPhase = s.phase === "focus" ? "break" : "focus";
          return afterRuntimeReady(() => commitRuntime((snapshot) => {
            if (snapshot.phase === targetPhase && !snapshot.running) return unchangedRuntime(snapshot);
            const total = totalFor(targetPhase);
            return {
              changed: true,
              next: Object.assign({}, snapshot, {
                phase: targetPhase,
                task: null,
                running: false,
                totalMs: total,
                deadlineAt: null,
                remainingMs: total,
              }),
            };
          }));
        },
        move: (left, top) => {
          set({ left, top });
          schedulePanelPositionFlush();
        },
        toggleCompact: () => {
          compactPreference = !s.compact;
          set({ compact: compactPreference });
          try {
            runtimeStorage?.setItem(COMPACT_KEY, String(compactPreference));
          } catch {
            // 无法保存布局偏好时仍可在当前页面切换。
          }
        },
      };
      const toggleRun = () => {
        if (!s.running && cfg.completionSound) {
          completionSoundPlayer.unlock().catch(reportCompletionSoundError);
        }
        return engine.toggleRun().catch((error) => {
          console.error("dsh-pomodoro: 切换计时状态失败", error);
        });
      };

      ctx.interval(() => tick(), 250);
      ctx.interval(() => {
        const today = dayKey(Date.now());
        if (today !== s.today) set({ today });
      }, 10000);
      ctx.effect(() => {
        const syncRuntime = () => {
          const snapshot = reconcileRuntime(readRuntimeSnapshot());
          const previous = s;
          if (snapshot && adoptRuntimeSnapshot(snapshot) && (s.open || statsRequest)
            && (previous.pomos !== s.pomos || previous.pendingStats.length !== s.pendingStats.length)) {
            void refreshStats({ changedElsewhere: true });
          }
        };
        const onStorage = (event) => {
          if (event.key === RUNTIME_STORAGE_KEY) syncRuntime();
        };
        if (typeof window.BroadcastChannel === "function") {
          try {
            runtimeChannel = new window.BroadcastChannel(RUNTIME_STORAGE_KEY);
            runtimeChannel.onmessage = (event) => {
              if (event.data?.type === "runtime-changed") syncRuntime();
            };
          } catch (error) {
            console.warn("dsh-pomodoro: 无法建立跨标签页运行态通道，改用 storage 事件", error);
          }
        }
        const reconcileTimer = () => {
          if (!document.hidden && (s.open || s.pendingStats.length)) void refreshStats();
          if (!s.running) return;
          const now = Date.now();
          set({ remainingMs: Math.max(0, endAt - now) });
          requestDeadlineReconcile().catch((error) => {
            console.error("dsh-pomodoro: 页面恢复时结算失败", error);
          });
          scheduleEnd();
        };
        const onSizeChange = () => {
          if (compactPreference === null) set({ compact: smallWindow.matches });
        };
        smallWindow?.addEventListener("change", onSizeChange);
        window.addEventListener("storage", onStorage);
        document.addEventListener("visibilitychange", reconcileTimer);
        window.addEventListener("focus", reconcileTimer);
        return () => {
          runtimeDisposed = true;
          runtimeReady = false;
          if (!runtimeReadyBarrierSettled) {
            runtimeReadyBarrierSettled = true;
            resolveRuntimeReady();
          }
          smallWindow?.removeEventListener("change", onSizeChange);
          window.removeEventListener("storage", onStorage);
          document.removeEventListener("visibilitychange", reconcileTimer);
          window.removeEventListener("focus", reconcileTimer);
          if (runtimeChannel !== null) runtimeChannel.close();
          runtimeChannel = null;
          clearEndTimer();
          clearPanelPositionFlush();
        };
      }, "dsh-pomodoro: persistent runtime synchronization");

      // 宿主配置热更新：接收 settings 域的分层解析值并在校验后写入 cfg。
      // 调试台设置的毫秒值只用于缩短测试周期，不进入生产 RPC 契约。
      // 当前阶段尚未开始且未被改动（剩余 == 总长）时立即生效；否则下一阶段生效。
      function applyRemoteConfig(remote) {
        if (remote === null || typeof remote !== "object") return;
        const focusMs = typeof DEBUG_FOCUS_MS === "number"
          ? DEBUG_FOCUS_MS
          : typeof remote.focusMinutes === "number" && Number.isFinite(remote.focusMinutes)
            ? remote.focusMinutes * 60 * 1000
            : NaN;
        const breakMs = typeof DEBUG_BREAK_MS === "number"
          ? DEBUG_BREAK_MS
          : typeof remote.breakMinutes === "number" && Number.isFinite(remote.breakMinutes)
            ? remote.breakMinutes * 60 * 1000
            : NaN;
        if (!Number.isFinite(focusMs) || !Number.isFinite(breakMs) || focusMs <= 0 || breakMs <= 0) return;
        cfg.focusMs = Math.round(focusMs);
        cfg.breakMs = Math.round(breakMs);
        cfg.longBreakMs = (remote.longBreakMinutes ?? 15) * 60000;
        const interval = remote.longBreakEvery ?? 4;
        if (interval !== cfg.longBreakEvery) {
          cfg.longBreakEvery = interval;
          set({}); // 仅轮数变化时，暂停中的表盘也需要刷新。
        }
        cfg.autoStartBreaks = typeof remote.autoStartBreaks === "boolean" ? remote.autoStartBreaks : true;
        cfg.autoStartFocus = typeof remote.autoStartFocus === "boolean" ? remote.autoStartFocus : false;
        cfg.completionSound = remote.completionSound === true;
        cfg.systemNotifications = remote.systemNotifications === true;
        commitRuntime((runtime) => {
          if (runtime.running || runtime.remainingMs !== runtime.totalMs) return unchangedRuntime(runtime);
          const total = totalFor(runtime.phase);
          if (runtime.totalMs === total) return unchangedRuntime(runtime);
          return {
            changed: true,
            next: Object.assign({}, runtime, { remainingMs: total, totalMs: total }),
          };
        }).catch((error) => {
          console.error("dsh-pomodoro: 应用计时配置失败", error);
        });
      }

      // 设置表单走 DSH 官方 settingsScope，共享 settings.describe 镜像、revision 围栏与失效订阅。
      // 降级通道只读当前有效配置：settings provider 缺席时仍把宿主解析配置交给计时引擎。
      // 0.1.2+ 走 GET /api/pomodoro/config，≤0.1.1 走 /pomodoro RPC（见 callRuntimeConfig）。
      const connection = ctx.get("connection");
      const SETTINGS_FIELDS = [
        "focusMinutes",
        "breakMinutes",
        "longBreakMinutes",
        "longBreakEvery",
        "autoStartBreaks",
        "autoStartFocus",
        "completionSound",
        "systemNotifications",
      ];
      const errorMessageKeys = {
        "settings-unavailable": "rpc.settingsUnavailable",
        SETTINGS_CONFLICT: "rpc.conflict",
        AUDIO_UNSUPPORTED: "audio.unsupported",
        AUDIO_BLOCKED: "audio.blocked",
      };
      const rawErrorMessage = (error) => error?.message ?? String(error);
      const errorNotice = (error, fallbackKey, kind = "error") => {
        const messageKey = errorMessageKeys[error?.code];
        return messageKey === undefined
          ? { kind, key: fallbackKey, params: { message: rawErrorMessage(error) } }
          : { kind, key: messageKey };
      };
      async function callStats(batches) {
        if (typeof fetch === "function") {
          const response = await fetch("/api/pomodoro/stats", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(batches),
          });
          if (response.status === 200) return (await response.json()).value;
          if (response.status !== 404) throw new Error("stats.sync HTTP " + response.status);
        }
        if (!connection.isLoopback) throw new Error("stats.sync unavailable");
        return (await connection.rpc.call("/pomodoro", "stats.sync", { batches })).value;
      }

      // 批次号必须先保存到浏览器。否则重开后会生成新号，同一轮会在宿主重复入账。
      async function syncStats() {
        if (s.pendingStats.length && (unsavedRuntime || !runtimeStorage)) await commitRuntime(unchangedRuntime);
        if (runtimeDisposed) return;
        const batches = s.pendingStats;
        if (batches.length && (unsavedRuntime || !runtimeStorage)) {
          set({ statsError: "stats.unsaved" });
          return;
        }
        const stats = await callStats(batches);
        if (runtimeDisposed) return;
        if (!isSafeCount(stats?.count) || !isSafeCount(stats.ms) || !Array.isArray(stats.rows)) {
          throw new Error("Invalid focus statistics");
        }
        // 网络请求不占用计时锁，仅移除宿主确认的批次。
        if (batches.length) {
          const sent = new Set(batches.map((batch) => batch.id));
          await commitRuntime((snapshot) => {
            const pendingStats = snapshot.pendingStats.filter((batch) => !sent.has(batch.id));
            return pendingStats.length === snapshot.pendingStats.length ? unchangedRuntime(snapshot)
              : { changed: true, next: { ...snapshot, pendingStats } };
          });
        }
        if (!runtimeDisposed && !statsChangedElsewhere) set({ stats, statsError: null });
      }

      // 另一页可能已完成结算并清空队列。合并这段时间的变更，旧请求结束后补读一次。
      let statsRequest = null;
      let statsChangedElsewhere = false;
      function refreshStats({ changedElsewhere = false } = {}) {
        if (runtimeDisposed || !runtimeReady) return;
        if (statsRequest) {
          if (changedElsewhere) statsChangedElsewhere = true;
          return statsRequest;
        }
        statsChangedElsewhere = false;
        statsRequest = syncStats().catch(() => {
          if (!runtimeDisposed) set({ statsError: "stats.offline" });
        }).finally(() => {
          statsRequest = null;
          if (statsChangedElsewhere || (s.pendingStats.length && !s.statsError)) void refreshStats();
        });
        return statsRequest;
      }

      const callRuntimeConfig = async () => {
        // 0.1.2+ 宿主的降级通道是只读 GET 路由（Node 半边经 connection.fetch 注册，
        // 宿主统一围栏）；404 说明是 ≤0.1.1 老宿主，回退旧 RPC 通道。测试沙箱无
        // fetch 时直接走旧通道，保持既有行为。
        if (typeof fetch === "function") {
          const response = await fetch("/api/pomodoro/config");
          if (response.status === 200) {
            const payload = await response.json();
            if (payload?.ok) return payload.value;
          } else if (response.status !== 404) {
            const error = new Error(`config.read HTTP ${response.status}`);
            error.code = "POMODORO_RPC_FAILED";
            throw error;
          }
        }
        const result = await connection.rpc.call("/pomodoro", "config.read", {});
        if (!result?.ok) {
          const detail = result?.error;
          const error = new Error(detail?.message ?? "config.read");
          error.code = typeof detail?.code === "string" ? detail.code : "POMODORO_RPC_FAILED";
          throw error;
        }
        return result.value;
      };
      const settingsSnapshot = () => {
        const current = settingsScope.getSnapshot();
        return {
          status: current.status,
          value: current.value,
          user: current.user ?? null,
          revision: current.revision,
          writable: current.writable,
        };
      };
      const settingsError = (code, message, details = {}) => Object.assign(codedError(code, message), details);
      const editableSettings = (expectedRevision) => {
        const current = settingsScope.getSnapshot();
        if (current.status !== "ready" || current.value === undefined) {
          throw settingsError("settings-unavailable", "当前组合没有可用的 settings 域");
        }
        if (!current.writable) throw settingsError("settings-read-only", "当前 settings 文档只读");
        if (current.revision !== expectedRevision) {
          throw settingsError("SETTINGS_CONFLICT", "设置已在其他位置更新", {
            expected: expectedRevision,
            actual: current.revision,
          });
        }
        return current;
      };
      const userSection = (current) => current.user !== null
        && typeof current.user === "object"
        && !Array.isArray(current.user)
        ? current.user
        : {};
      const rejectedWrite = (field) => settingsError(
        "SETTINGS_WRITE_REJECTED",
        `设置字段 ${field} 未被宿主接受`,
      );
      const mutateSettings = async (ops, expectedRevision) => {
        const accepted = await settingsScope.mutate(ops, expectedRevision);
        if (accepted === false) {
          const current = settingsScope.getSnapshot();
          if (current.revision !== expectedRevision) {
            throw settingsError("SETTINGS_CONFLICT", "设置已在其他位置更新", {
              expected: expectedRevision, actual: current.revision,
            });
          }
          throw rejectedWrite(ops.map((op) => op.path[0]).join(", "));
        }
      };
      const pomoSettingsScope = {
        getSnapshot: settingsSnapshot,
        subscribe: (listener) => settingsScope.subscribe(listener),
        save: async (value, expectedRevision) => {
          editableSettings(expectedRevision);
          if (modernSettings) {
            await mutateSettings(SETTINGS_FIELDS.map((field) => ({ op: "set", path: [field], value: value[field] })), expectedRevision);
            return settingsSnapshot();
          }
          for (const field of SETTINGS_FIELDS) {
            await settingsScope.set(field, value[field]);
            const current = settingsScope.getSnapshot();
            const user = userSection(current);
            if (!Object.prototype.hasOwnProperty.call(user, field) || !Object.is(user[field], value[field])) {
              throw rejectedWrite(field);
            }
          }
          return settingsSnapshot();
        },
        reset: async (expectedRevision) => {
          const initial = editableSettings(expectedRevision);
          const fields = SETTINGS_FIELDS.filter((field) => Object.prototype.hasOwnProperty.call(userSection(initial), field));
          if (modernSettings) {
            if (fields.length) await mutateSettings(fields.map((field) => ({ op: "unset", path: [field] })), expectedRevision);
            return settingsSnapshot();
          }
          for (const field of fields) {
            await settingsScope.unset(field);
            if (Object.prototype.hasOwnProperty.call(userSection(settingsScope.getSnapshot()), field)) {
              throw rejectedWrite(field);
            }
          }
          return settingsSnapshot();
        },
      };
      // 只在宿主确认设置不可用时读取降级配置。镜像更新、重连或卸载后，
      // 在途旧响应不能改写已同步到所有标签页的计时时长。
      ctx.effect(() => {
        let generation = 0;
        const sync = () => {
          const request = ++generation;
          const current = settingsScope.getSnapshot();
          if (current.status === "loading") return;
          if (current.status === "ready" && current.value !== undefined) {
            applyRemoteConfig(current.value);
            markRuntimeReady();
          } else if (!connection.isLoopback) {
            markRuntimeReady();
          } else {
            callRuntimeConfig().then((value) => {
              if (request === generation) applyRemoteConfig(value);
            }).catch((error) => {
              if (request === generation) console.error("dsh-pomodoro: 读取宿主配置失败，沿用当前计时配置", error);
            }).finally(() => {
              if (request === generation) markRuntimeReady();
            });
          }
        };
        const unsubscribe = settingsScope.subscribe(sync);
        const disposeReset = ctx.on("connection/reset", () => {
          if (settingsScope.getSnapshot().status === "unavailable") sync();
          if (s.open || s.pendingStats.length) void refreshStats();
        });
        sync();
        return () => {
          generation += 1;
          unsubscribe();
          disposeReset();
        };
      }, "dsh-pomodoro: official settings scope");

      function useEngine() {
        const [snap, setSnap] = react.useState(engine.get());
        react.useEffect(() => engine.subscribe(() => setSnap(engine.get())), []);
        return snap;
      }

      function fmt(ms) {
        const secs = Math.ceil(ms / 1000);
        const m = Math.floor(secs / 60);
        const sec = secs % 60;
        return m + ":" + (sec < 10 ? "0" + sec : sec);
      }

      const dragState = { active: false, startX: 0, startY: 0, baseLeft: 0, baseTop: 0, width: 0, height: 0 };

      function timerLabel(st, t) {
        const paused = !st.running && st.remainingMs < st.totalMs;
        const phase = st.phase === "focus"
          ? t(paused ? "phase.focusPaused" : st.running ? "phase.focusing" : "phase.focus")
          : st.phase === "longBreak"
            ? t(paused ? "phase.longBreakPaused" : st.running ? "phase.longBreaking" : "phase.longBreak")
            : t(paused ? "phase.breakPaused" : st.running ? "phase.breaking" : "phase.break");
        const time = fmt(st.remainingMs);
        return {
          paused, phase, time,
          symbol: st.phase === "focus" ? "🍅" : "☕",
          remaining: t("timer.remaining", { phase, time }),
        };
      }

      let opener = null;
      function closePanel() {
        engine.toggleOpen();
        opener?.focus({ preventScroll: true });
      }

      // 使用官方侧栏同一份主视图选择及工作区列表，不读取对话消息或存储完整目录。
      function SessionBinding({ useSessions, useWorkspaces }) {
        const session = useSessions((list) => Object.values(list.byId).find((row) => row.retainedBy?.mainView > 0)
          ?? list.byId[list.current]);
        const workspace = useWorkspaces((state) => state.items.find((item) => item.sessionIds.includes(session?.id))
          ?? state.items.find((item) => item.path === session?.cwd));
        const project = workspace?.title || session?.cwd?.split(/[\\/]/).filter(Boolean).pop() || "";
        const title = session?.title || "";
        const id = session?.id;
        react.useLayoutEffect(() => {
          set({ selection: id ? { id, project, title } : null });
          return () => set({ selection: null });
        }, [id, project, title]);
        return null;
      }

      function projectName(project, t) {
        if (project === "default-workspace") return t("stats.defaultProject");
        return project || t("stats.unassigned");
      }

      function focusTime(ms, t) {
        const minutes = Math.round(ms / 60000);
        if (minutes < 60) return t("stats.minutes", { minutes });
        const hours = Math.floor(minutes / 60);
        return minutes % 60 ? t("stats.duration", { hours, minutes: minutes % 60 }) : t("stats.hours", { hours });
      }

      function focusTotal(row, t) {
        return t(row.count === 1 ? "stats.single" : "stats.summary", { count: row.count, time: focusTime(row.ms, t) });
      }

      // 周一为首列的第一天，首尾不足整周的位置留空，始终恰好显示近 365 个本地日期。
      function FocusCalendar({ rows, today, t }) {
        const scroll = react.useRef(null);
        react.useLayoutEffect(() => {
          const showToday = () => { scroll.current.scrollLeft = scroll.current.scrollWidth; };
          if (!scroll.current) return;
          showToday();
          window.addEventListener("resize", showToday);
          return () => window.removeEventListener("resize", showToday);
        }, [today]);
        const days = new Map();
        for (const row of rows) {
          const day = days.get(row.day) ?? { count: 0, ms: 0 };
          day.count += row.count;
          day.ms += row.ms;
          days.set(row.day, day);
        }
        const firstDay = offsetDay(today + "T12:00:00", -364);
        const offset = (firstDay.getDay() + 6) % 7;
        const monday = offsetDay(firstDay, -offset);
        const weeks = [];
        let lastMonth = -1;
        for (let week = 0; week < 53; week++) {
          const date = offsetDay(monday, week * 7);
          const month = date.getMonth();
          // 月份标签至少留出两列，避免窄屏下首尾文字被裁掉。
          const label = month !== lastMonth && week < 52 && (week !== 0 || date.getDate() <= 17)
            ? t("stats.months").split(" ")[month] : "";
          lastMonth = month;
          const cells = [];
          for (let i = 0; i < 7; i++) {
            const dateKey = dayKey(offsetDay(date, i));
            const index = week * 7 + i - offset;
            if (index < 0 || index >= 365) {
              cells.push(h("span", { key: dateKey }));
              continue;
            }
            const day = days.get(dateKey) ?? { count: 0, ms: 0 };
            const info = dateKey + " · " + focusTotal(day, t);
            cells.push(h(Tooltip, { key: dateKey, label: info, side: "top", portal: true, openOnClick: true },
              h("span", {
                className: "pomo-cell", "data-day": dateKey, "data-level": Math.min(4, day.count),
                "aria-current": dateKey === today ? "date" : undefined, role: "img", "aria-label": info,
              })));
          }
          weeks.push(h("div", { key: week, className: "pomo-week" }, h("small", null, label), cells));
        }
        return h("section", null,
          h("div", { className: "pomo-section-title" },
            h("h3", null, t("stats.calendar")), h("small", null, t("stats.active", { count: days.size }))),
          h("div", { className: "pomo-calendar-row" },
            h("div", { className: "pomo-weekdays", "aria-hidden": true },
              t("stats.weekdays").split(" ").map((label, index) =>
                h("small", { key: label, style: { gridRow: index * 2 + 2 } }, label))),
            h("div", { ref: scroll, className: "pomo-calendar" },
              h("div", { className: "pomo-weeks" }, weeks))),
          h("div", { className: "pomo-legend" },
            h("small", { className: "pomo-day" }, t("stats.yearTotal", { total: focusTotal(summary(rows), t) })),
            h("small", { className: "pomo-scroll-hint" }, t("stats.scroll")),
            h("span", { className: "pomo-scale" },
              h("small", null, t("stats.less")),
              [0, 1, 2, 3, 4].map((level) => h("span", { key: level, className: "pomo-cell", "data-level": level })),
              h("small", null, t("stats.more")))),
        );
      }

      function ProjectList({ rows, today, t }) {
        const [period, setPeriod] = react.useState(7);
        const first = dayKey(offsetDay(today + "T12:00:00", 1 - period));
        const groups = new Map();
        for (const row of rows) {
          if (row.day < first) continue;
          const project = row.task?.project ?? "";
          const group = groups.get(project) ?? { project, count: 0, ms: 0, sessions: new Map() };
          group.count += row.count;
          group.ms += row.ms;
          const id = row.task?.id ?? "";
          const entry = group.sessions.get(id) ?? { count: 0, ms: 0 };
          entry.count += row.count;
          entry.ms += row.ms;
          entry.title = row.task?.title || t(row.task ? "stats.untitled" : "stats.noSession");
          group.sessions.set(id, entry);
          groups.set(project, group);
        }
        const id = "dsh-pomodoro-period";
        const periods = [1, 7, 365];
        const groupLabel = (project) => {
          const name = projectName(project, t);
          // 用户可能已经把另一个项目命名为“默认工作区”。
          return project && name !== project && groups.has(name) ? project : name;
        };
        const list = h(react.Fragment, null,
          groups.size === 0 && h("p", { className: "pomo-empty pomo-muted" }, t("stats.empty")),
          [...groups.values()].sort((a, b) => b.ms - a.ms).map((group) =>
            h("div", { className: "pomo-group", key: group.project },
              h("details", null,
                h("summary", null, h("span", null, groupLabel(group.project)), h("span", { className: "pomo-number" }, focusTotal(group, t))),
                h("ul", { className: "pomo-muted" }, [...group.sessions].map(([id, entry]) =>
                  h("li", { key: id }, h("span", null, entry.title), h("span", { className: "pomo-number" }, focusTotal(entry, t)))))))),
        );
        return h("section", null,
          h("div", { className: "pomo-section-title" },
            h("h3", null, t("stats.projects")),
            SegmentedControl ? h(SegmentedControl, {
              id, className: "pomo-filter", label: t("stats.projects"), value: String(period),
              options: periods.map((days) => ({ value: String(days), label: t("stats.period" + days) })),
              onChange: (days) => setPeriod(Number(days)),
            }) : h("div", { className: "pomo-periods" }, periods.map((days) =>
              h(Button, { key: days, size: "sm", variant: period === days ? "outline" : "ghost",
                type: "button", "aria-pressed": period === days, onClick: () => setPeriod(days) }, t("stats.period" + days))))),
          SegmentedControl ? periods.map((days) => h("div", {
            key: days, role: "tabpanel", id: id + "-" + days + "-panel",
            "aria-labelledby": id + "-" + days, hidden: days !== period,
          }, days === period && list)) : list,
        );
      }

      function Statistics({ stats, today, error, t, onClose }) {
        const modal = {
          open: true, onClose, title: t("stats.title"), closeLabel: t("action.close"),
          className: "pomo-stats pomo-stats-empty", contentClassName: "pomo-stats-content",
        };
        if (!stats) return h(uiPrimitives.Modal, modal,
          h("p", { role: "status", className: "pomo-muted" }, t(error ?? "stats.loading")));
        if (!stats.count && !error) return h(uiPrimitives.Modal, modal,
          h("div", { className: "pomo-first" },
            h("strong", null, t("stats.first")),
            h("p", { className: "pomo-muted" }, t("stats.guide")),
            h(Button, { type: "button", variant: "outline", onClick: onClose }, t("stats.back"))));
        const first = dayKey(offsetDay(today + "T12:00:00", -364));
        const rows = stats.rows.filter((row) => row.day >= first && row.day <= today);
        const week = dayKey(offsetDay(today + "T12:00:00", -6));
        const metrics = [
          ["stats.period1", summary(rows.filter((row) => row.day === today))],
          ["stats.period7", summary(rows.filter((row) => row.day >= week))],
          ["stats.all", stats],
        ];
        return h(uiPrimitives.Modal, { ...modal, className: "pomo-stats" }, h("div", { className: "pomo-dashboard" },
          h("div", { className: "pomo-metrics" }, metrics.map(([label, value]) =>
            h("div", { key: label, className: "pomo-metric" },
              h("small", null, t(label)), h("strong", null, focusTime(value.ms, t)),
              h("small", { className: "pomo-full-count" }, t("stats.count", { count: value.count })),
              h("small", { className: "pomo-short-count" }, t("stats.shortCount", { count: value.count }))))),
          h(FocusCalendar, { rows, today, t }),
          h(ProjectList, { rows, today, t }),
          error && h("small", { role: "status" }, t(error)),
        ));
      }

      function PomodoroPanel(props) {
        const [showStats, setShowStats] = react.useState(false);
        const t = props.t;
        const st = useEngine();
        // 计时每 250ms 更新，统计只在结算、换日或语言切换时刷新。
        const stats = react.useMemo(() => visibleStats(st.stats, st.pendingStats), [st.stats, st.pendingStats]);
        const statsPanel = react.useMemo(() => showStats && h(Statistics, {
          stats, today: st.today, error: st.statsError, t, onClose: () => setShowStats(false),
        }), [showStats, stats, st.today, st.statsError, t, t("stats.title")]);
        const panelRef = react.useRef(null);
        const today = react.useMemo(() => stats && summary(stats.rows.filter((row) => row.day === st.today)),
          [stats, st.today]);
        const task = st.phase === "focus" && (st.running || st.remainingMs < st.totalMs) ? st.task : st.selection;
        const context = [projectName(task?.project, t), task?.title].filter(Boolean).join(" · ");
        react.useLayoutEffect(() => {
          if (!st.open) setShowStats(false);
          if (st.open) panelRef.current?.querySelector(".pomo-btn-main")?.focus({ preventScroll: true });
        }, [st.open]);
        const hasPosition = st.left !== null && st.top !== null;
        react.useEffect(() => {
          if (!st.open || !hasPosition) return undefined;
          const clamp = () => {
            const panel = panelRef.current;
            const current = engine.get();
            if (panel === null || current.left === null || current.top === null) return;
            const rect = panel.getBoundingClientRect();
            const maxLeft = Math.max(0, Math.floor(window.innerWidth - rect.width));
            const maxTop = Math.max(0, Math.floor(window.innerHeight - rect.height));
            const nextLeft = Math.min(Math.max(0, current.left), maxLeft);
            const nextTop = Math.min(Math.max(0, current.top), maxTop);
            if (nextLeft !== current.left || nextTop !== current.top) engine.move(nextLeft, nextTop);
          };
          const frame = window.requestAnimationFrame(clamp);
          window.addEventListener("resize", clamp);
          return () => {
            window.cancelAnimationFrame(frame);
            window.removeEventListener("resize", clamp);
          };
        }, [st.open, st.compact, hasPosition]);
        if (!st.open) return null;
        const { phase, time, remaining, paused, symbol } = timerLabel(st, t);
        const navigation = ctx.get("pluginNavigation");
        const round = st.pomos % cfg.longBreakEvery + 1;
        const skipHint = t(st.phase === "focus" ? "panel.skipFocus" : "panel.skipBreak");
        const ringLen = 2 * Math.PI * 68;
        const timer = h("div", {
          className: st.compact ? "pomo-mini-time" : "pomo-time",
          role: "timer", "aria-label": remaining,
        }, time);
        const primary = h(Button, {
          className: "pomo-btn-main", variant: "primary", size: st.compact ? "sm" : "md",
          type: "button", onClick: toggleRun,
          icon: icon(st.running ? uiPrimitives.IconPauseOutlineRegular : uiPrimitives.IconPlayOutlineRegular),
        }, t(st.running ? "action.pause" : paused ? "action.resume" : "action.start"));
        return h("div", {
          ref: panelRef,
          id: "dsh-pomodoro-panel",
          className: "pomo-panel" + (st.compact ? " pomo-panel-compact" : "") + (hasPosition ? " pomo-panel-moved" : ""),
          style: hasPosition ? { left: st.left, top: st.top } : undefined,
          role: "region", "aria-label": t("app.name"),
          onKeyDown: (event) => {
            if (event.key === "Escape" && !showStats) {
              event.stopPropagation();
              closePanel();
            }
          },
        },
          h("div", {
            className: "pomo-header",
            onPointerDown: (e) => {
              if (e.button !== 0) return;
              const panel = e.currentTarget.parentElement;
              if (panel === null) return;
              const rect = panel.getBoundingClientRect();
              dragState.active = true;
              dragState.startX = e.clientX;
              dragState.startY = e.clientY;
              dragState.baseLeft = rect.left;
              dragState.baseTop = rect.top;
              dragState.width = rect.width;
              dragState.height = rect.height;
              e.currentTarget.setPointerCapture(e.pointerId);
            },
            onPointerMove: (e) => {
              if (!dragState.active) return;
              const panel = e.currentTarget.parentElement;
              if (panel === null) return;
              const nextLeft = dragState.baseLeft + e.clientX - dragState.startX;
              const nextTop = dragState.baseTop + e.clientY - dragState.startY;
              const maxLeft = Math.max(0, window.innerWidth - dragState.width);
              const maxTop = Math.max(0, window.innerHeight - dragState.height);
              engine.move(
                Math.min(Math.max(0, nextLeft), maxLeft),
                Math.min(Math.max(0, nextTop), maxTop),
              );
            },
            onPointerUp: () => { dragState.active = false; },
            onPointerCancel: () => { dragState.active = false; },
          },
            h("span", { className: "pomo-title" },
              h("span", { "aria-hidden": true }, symbol + " "), st.compact ? phase : t("app.name")),
            h("div", { className: "pomo-header-actions", onPointerDown: (event) => event.stopPropagation() },
              !st.compact && navigation?.openBundle && h(Tooltip, { label: t("panel.settings"), portal: true },
                h(Button, {
                  className: "pomo-close pomo-settings-link", type: "button", size: "sm",
                  "aria-label": t("panel.settings"),
                  onClick: () => {
                    closePanel();
                    navigation.openBundle(POMODORO_LOCALE_NS);
                  },
                }, icon(uiPrimitives.IconSettingsOutlineRegular, "⚙"))),
              h(Button, {
                className: "pomo-close", type: "button", size: "sm",
                "aria-label": t(st.compact ? "panel.expandAria" : "panel.switchToMini"),
                onClick: engine.toggleCompact,
              }, t(st.compact ? "action.expand" : "action.mini")),
              h(Button, {
                className: "pomo-close", type: "button", size: "sm",
                "aria-label": t("panel.closeAria"), title: t("action.close"), onClick: closePanel,
              }, icon(uiPrimitives.IconCloseOutlineRegular, "✕")),
            ),
          ),
          st.compact
            ? h("div", { className: "pomo-mini-body" }, timer, primary)
            : h("div", { className: "pomo-body" },
              h("div", { className: "pomo-ring-wrap" },
                h("svg", { className: "pomo-ring", width: 148, height: 148, viewBox: "0 0 148 148", "aria-hidden": true },
                  h("circle", { className: "pomo-ring-bg", cx: 74, cy: 74, r: 68 }),
                  h("circle", {
                    className: "pomo-ring-fg" + (st.phase !== "focus" ? " pomo-ring-break" : ""),
                    cx: 74, cy: 74, r: 68, strokeDasharray: ringLen,
                    strokeDashoffset: ringLen * (1 - st.remainingMs / st.totalMs),
                  }),
                ),
                h("div", { className: "pomo-dial" }, timer,
                  h("div", { className: "pomo-phase" }, st.phase === "focus" && paused ? t("panel.focusPaused") : phase,
                    st.phase === "focus" && h("span", {
                      className: "pomo-round", title: t("panel.round", { round, total: cfg.longBreakEvery }),
                    }, " · " + round + "/" + cfg.longBreakEvery))),
              ),
              h("div", { className: "pomo-context", title: context }, context),
              h("div", { className: "pomo-actions" },
                h(Button, { type: "button", size: "sm", disabled: !st.running && !paused,
                  onClick: () => engine.reset() }, t("action.reset")),
                primary,
                h(Tooltip, { label: skipHint, side: "top", portal: true, delayMs: 250 },
                  h(Button, { type: "button", size: "sm", "aria-description": skipHint,
                    onClick: () => engine.skip() }, t("action.skip"))),
              ),
              h(Button, {
                type: "button", size: "sm", variant: "ghost", className: "pomo-summary",
                "aria-haspopup": "dialog", title: t("stats.title"), onClick: () => { setShowStats(true); void refreshStats(); },
              }, h("span", null, st.statsError === "stats.unsaved" ? t("stats.unsavedShort")
                : today ? t("stats.period1") + " " + focusTotal(today, t)
                : t(st.statsError ? "stats.title" : "stats.loading")),
              h("span", { className: "pomo-summary-label" }, t("stats.open"), icon(uiPrimitives.IconChevronRightOutlineRegular, "›"))),
            ),
          statsPanel,
        );
      }

      function completionDuration(ms, t) {
        const seconds = Math.max(1, Math.round(ms / 1000));
        const unit = seconds < 60 ? "second" : "minute";
        const count = seconds < 60 ? seconds : Math.max(1, Math.round(seconds / 60));
        return t(`duration.${unit}.${count === 1 ? "one" : "other"}`, { count });
      }

      function completionText(event, t) {
        if (event.completedPhase === "focus") {
          const kind = event.nextPhase === "longBreak" ? "long" : "focus";
          return t(`completion.${kind}.${event.nextRunning ? "auto" : "manual"}`, {
            duration: completionDuration(event.nextDurationMs, t),
          });
        }
        return t(event.nextRunning ? "completion.break.auto" : "completion.break.manual");
      }

      function notificationCapability() {
        if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
        if (window.isSecureContext === false) return "insecure";
        return window.Notification.permission;
      }

      function systemNotificationCopy(event) {
        const t = translate;
        if (event.completedPhase === "focus") {
          return {
            title: t("notification.focus.title"),
            body: t(`notification.${event.nextPhase === "longBreak" ? "long" : "focus"}.${event.nextRunning ? "auto" : "manual"}`, {
              duration: completionDuration(event.nextDurationMs, t),
            }),
          };
        }
        return {
          title: t("notification.break.title"),
          body: t(event.nextRunning ? "notification.break.auto" : "notification.break.manual"),
        };
      }

      function sendSystemNotification(copy, tag, silent, onError) {
        const failed = (error) => {
          console.warn("dsh-pomodoro: 系统通知发送失败，已保留 DSH 内提醒", error);
          onError?.();
        };
        try {
          const notification = new window.Notification(copy.title, { body: copy.body, tag, silent });
          notification.onerror = failed;
          notification.onclick = () => {
            window.focus();
            if (!s.open) engine.toggleOpen();
            notification.close();
          };
        } catch (error) {
          failed(error);
        }
      }

      function showSystemNotification(event) {
        if (!cfg.systemNotifications || notificationCapability() !== "granted") return;
        if (document.visibilityState === "visible" && (typeof document.hasFocus !== "function" || document.hasFocus())) return;
        sendSystemNotification(systemNotificationCopy(event), "dsh-pomodoro-completion", cfg.completionSound);
      }

      function CompletionFeedback(props) {
        const [completion, setCompletion] = react.useState(null);
        react.useEffect(() => completionEvents.subscribe((event) => {
          setCompletion(event);
          if (cfg.completionSound) completionSoundPlayer.play().catch(reportCompletionSoundError);
          showSystemNotification(event);
        }), []);
        // 侧栏或其他标签已操作计时器时，收起过期的启动入口。
        react.useEffect(() => {
          if (!completion || completion.nextRunning) return;
          return engine.subscribe(() => {
            if (s.running || s.phase !== completion.nextPhase) setCompletion(null);
          });
        }, [completion]);
        if (completion === null) return null;
        const action = completion.nextPhase === "focus" ? "action.startFocus"
          : completion.nextPhase === "longBreak" ? "action.startLongBreak" : "action.startBreak";
        return h(Toast, {
          key: completion.seq,
          text: completionText(completion, props.t),
          tone: "success",
          holdMs: completion.nextRunning ? undefined : 8000,
          actions: completion.nextRunning ? undefined : [{
            prefix: " ",
            label: props.t(action),
            onClick: () => {
              setCompletion(null);
              if (!s.running && s.phase === completion.nextPhase && runtimeLastCompletionId === completion.id) {
                toggleRun();
              }
            },
          }],
          onDone: () => setCompletion((current) => current?.seq === completion.seq ? null : current),
        });
      }

      function ToggleButton({ t, wide }) {
        const st = useEngine();
        const { paused, phase, time, remaining, symbol } = timerLabel(st, t);
        const active = st.running || paused || st.phase !== "focus";
        const label = t("app.name") + " · " + remaining;
        return h(Tooltip, { label, side: "right", portal: true, delayMs: 350, disabled: st.open },
          h("button", {
            className: "pomo-toggle" + (wide ? " pomo-toggle-wide" : ""),
            type: "button", "aria-label": label,
            "aria-controls": "dsh-pomodoro-panel", "aria-expanded": st.open,
            onClick: (event) => {
              const button = event.currentTarget;
              const drawer = button.closest('[role="dialog"][aria-modal="true"]');
              opener = drawer ? document.querySelector("[data-sidebar-opener]") : button;
              if (drawer && !st.open) ctx.get("layout")?.toggleSidebar();
              engine.toggleOpen();
            },
          },
            h("span", { className: "pomo-toggle-emoji", "aria-hidden": true }, symbol),
            wide && h("span", null, active ? phase : t("app.name")),
            wide && active && h("span", { className: "pomo-toggle-time" }, time),
          ),
        );
      }

      // —— 用户设置：运行期修改，由宿主持久化 ——
      function PomodoroSettings(props) {
        const t = props.t;
        const [snap, setSnap] = react.useState(pomoSettingsScope.getSnapshot());
        const [drafts, setDrafts] = react.useState(null);
        const [busy, setBusy] = react.useState(false);
        const [permissionBusy, setPermissionBusy] = react.useState(false);
        const [notificationState, setNotificationState] = react.useState(notificationCapability());
        const [notice, setNotice] = react.useState(null);
        react.useEffect(() => pomoSettingsScope.subscribe(() => {
          setSnap(pomoSettingsScope.getSnapshot());
        }), []);
        react.useEffect(() => {
          const refresh = () => setNotificationState(notificationCapability());
          document.addEventListener("visibilitychange", refresh);
          window.addEventListener("focus", refresh);
          return () => {
            document.removeEventListener("visibilitychange", refresh);
            window.removeEventListener("focus", refresh);
          };
        }, []);

        if (snap.status === "unavailable") {
          return react.createElement("div", { className: "pomo-setmsg", role: "status" }, t(modernSettings ? "settings.unavailable" : "settings.remoteUnavailable"));
        }
        if (snap.status === "loading" || snap.value === undefined) {
          return react.createElement("div", { className: "pomo-setmsg", role: "status" }, t("settings.loading"));
        }
        if (snap.writable === false) {
          return react.createElement("div", { className: "pomo-setmsg", role: "status" }, t("settings.readOnly"));
        }
        const value = snap.value;
        const createDraft = (source, revision) => ({
          focus: String(source.focusMinutes),
          break: String(source.breakMinutes),
          longBreak: String(source.longBreakMinutes ?? 15),
          longBreakEvery: String(source.longBreakEvery ?? 4),
          autoStartBreaks: source.autoStartBreaks !== false,
          autoStartFocus: source.autoStartFocus === true,
          completionSound: source.completionSound === true,
          systemNotifications: source.systemNotifications === true,
          baseRevision: revision,
        });
        const draft = drafts ?? createDraft(value, snap.revision);
        const hasExternalUpdate = drafts !== null && drafts.baseRevision !== snap.revision;
        const hasConflict = hasExternalUpdate || notice?.kind === "conflict";
        const conflictText = notice?.kind === "conflict"
          ? t(notice.key, notice.params)
          : t("settings.externalUpdate");
        const updateDraft = (patch) => {
          setDrafts((current) => Object.assign(
            {},
            current ?? createDraft(snap.value, snap.revision),
            patch,
          ));
          setNotice((current) => current?.kind === "conflict" ? current : null);
        };
        const readNum = (field) => {
          const n = Number(draft[field]);
          return Number.isSafeInteger(n) && n >= MIN_DURATION_MINUTES && n <= MAX_DURATION_MINUTES ? n : null;
        };
        const desktop = window.location?.protocol === "dsh-app:";
        const notificationHelp = (() => {
          if (notificationState === "unsupported") return t("settings.notification.unsupportedHelp");
          if (notificationState === "insecure") return t("settings.notification.insecureHelp");
          if (notificationState === "denied") return t(desktop ? "settings.notification.desktopDenied" : "settings.notification.deniedHelp");
          if (notificationState === "granted") {
            return draft.systemNotifications
              ? t("settings.notification.grantedEnabledHelp")
              : t("settings.notification.grantedDisabledHelp");
          }
          return t("settings.notification.promptHelp");
        })();
        const completionSoundUnavailable = completionSoundPlayer.supported
          ? null
          : t("settings.sound.unavailableHelp");
        const changeCompletionSound = (checked) => {
          if (!checked) {
            completionSoundPlayer.stop();
            updateDraft({ completionSound: false });
            return;
          }
          if (!completionSoundPlayer.supported) {
            setNotice({ kind: "error", key: "notice.sound.unsupported" });
            return;
          }
          updateDraft({ completionSound: true });
          completionSoundPlayer.unlock().catch((error) => {
            reportCompletionSoundError(error);
            setNotice(errorNotice(error, "notice.sound.blocked"));
          });
        };
        const previewCompletionSound = () => {
          setNotice(null);
          completionSoundPlayer.play().then((played) => {
            if (played) setNotice({ kind: "success", key: "notice.sound.previewStarted" });
          }, (error) => {
            reportCompletionSoundError(error);
            setNotice(errorNotice(error, "notice.sound.previewFailed"));
          });
        };
        const withNotificationPermission = async (onGranted) => {
          const capability = notificationCapability();
          setNotificationState(capability);
          if (capability === "granted") {
            onGranted(false);
            return;
          }
          if (capability === "unsupported") {
            setNotice({ kind: "error", key: "notice.notification.unsupported" });
            return;
          }
          if (capability === "insecure") {
            setNotice({ kind: "error", key: "notice.notification.insecure" });
            return;
          }
          if (capability === "denied") {
            setNotice({ kind: "error", key: desktop ? "settings.notification.desktopDenied" : "notice.notification.denied" });
            return;
          }
          setPermissionBusy(true);
          let permission;
          try {
            permission = await window.Notification.requestPermission();
          } catch {
            setNotice({ kind: "error", key: "notice.notification.requestFailed" });
            return;
          } finally {
            setPermissionBusy(false);
            setNotificationState(notificationCapability());
          }
          if (permission === "granted") onGranted(true);
          else setNotice({ kind: "error", key: "notice.notification.notGranted" });
        };
        const changeSystemNotifications = (checked) => {
          if (!checked) return updateDraft({ systemNotifications: false });
          return withNotificationPermission((requested) => {
            updateDraft({ systemNotifications: true });
            if (requested) setNotice({ kind: "success", key: "notice.notification.granted" });
          });
        };
        const testNotification = () => withNotificationPermission(() => {
          setNotice({ kind: "success", key: "notice.notification.sent" });
          sendSystemNotification({
            title: t("notification.test.title"),
            body: t("notification.test.body"),
          }, "dsh-pomodoro-test", true, () => setNotice({ kind: "error", key: "notice.notification.failed" }));
        });
        const conflictNotice = (operation) => ({
          kind: "conflict",
          key: `settings.conflict.${operation}.${drafts === null ? "noDraft" : "withDraft"}`,
        });
        const reloadLatest = () => {
          setDrafts(null);
          setNotice({ kind: "success", key: "notice.reload.success" });
        };
        const inputId = (field) => "dsh-pomodoro-" + field + (field === "longBreakEvery" ? "" : "-minutes");
        const invalid = ["focus", "break", "longBreak", "longBreakEvery"].find((field) =>
          readNum(field) === null || (field === "longBreakEvery" && Number(draft[field]) > 12));
        const save = () => {
          if (invalid) {
            setNotice({ kind: "validation", field: invalid });
            document.getElementById(inputId(invalid))?.focus();
            return;
          }
          setBusy(true);
          setNotice(null);
          pomoSettingsScope.save({
            focusMinutes: readNum("focus"),
            breakMinutes: readNum("break"),
            longBreakMinutes: readNum("longBreak"),
            longBreakEvery: readNum("longBreakEvery"),
            autoStartBreaks: draft.autoStartBreaks,
            autoStartFocus: draft.autoStartFocus,
            completionSound: draft.completionSound,
            systemNotifications: draft.systemNotifications,
          }, draft.baseRevision).then(() => {
            setBusy(false);
            setDrafts(null);
            setNotice({ kind: "success", key: "notice.save.success" });
          }, (error) => {
            setBusy(false);
            setNotice(error?.code === "SETTINGS_CONFLICT"
              ? conflictNotice("save")
              : errorNotice(error, "notice.save.failed"));
          });
        };
        const clearOverrides = () => {
          setBusy(true);
          setNotice(null);
          pomoSettingsScope.reset(draft.baseRevision).then(() => {
            setBusy(false);
            setDrafts(null);
            setNotice({ kind: "success", key: "notice.clear.success" });
          }, (error) => {
            setBusy(false);
            setNotice(error?.code === "SETTINGS_CONFLICT"
              ? conflictNotice("clear")
              : errorNotice(error, "notice.clear.failed"));
          });
        };
        const durationChanged = Number(draft.focus) !== value.focusMinutes || Number(draft.break) !== value.breakMinutes
          || Number(draft.longBreak) !== (value.longBreakMinutes ?? 15)
          || Number(draft.longBreakEvery) !== (value.longBreakEvery ?? 4);
        const unchanged = !durationChanged
          && SETTINGS_FIELDS.slice(4).every((field) => draft[field] === value[field]);
        const durationRow = (field) => {
          const interval = field === "longBreakEvery";
          const id = inputId(field);
          const error = notice?.kind === "validation" && notice.field === field;
          return h("div", { className: "pomo-setrow pomo-duration" },
            h("label", { className: "pomo-setlabel", htmlFor: id }, t("settings." + field + (interval ? "" : "Minutes"))),
            h(Input, {
              id, className: error ? "pomo-setinput pomo-invalid" : "pomo-setinput", type: "number",
              "aria-invalid": error || undefined, "aria-describedby": error ? id + "-error" : undefined,
              min: MIN_DURATION_MINUTES, max: interval ? 12 : MAX_DURATION_MINUTES, step: 1,
              value: draft[field], disabled: busy,
              onChange: (event) => updateDraft({ [field]: event.target.value }),
            }),
            error && h("span", { id: id + "-error", role: "alert", className: "pomo-field-error" },
              interval ? t("notice.validation.interval") : t("notice.validation.duration", {
                min: MIN_DURATION_MINUTES, max: MAX_DURATION_MINUTES,
              })),
          );
        };
        const toggleRow = (field, { help, extra, disabled, onChange } = {}) => {
          const label = t("settings." + field);
          const describedBy = help ? "dsh-pomodoro-" + field + "-help" : undefined;
          const change = onChange ?? ((checked) => updateDraft({ [field]: checked }));
          const control = { checked: draft[field], disabled: busy || !!disabled };
          return h("div", { className: "pomo-setrow" },
            h("div", { className: "pomo-setlabel" }, label,
              help && h("span", { id: describedBy, className: "pomo-sethelp", "aria-live": "polite" }, help)),
            extra,
            Switch
              ? h(Switch, { ...control, label, describedBy, onChange: change })
              : h("input", {
                ...control, type: "checkbox", className: "pomo-setcheck",
                "aria-label": label, "aria-describedby": describedBy,
                onChange: (event) => change(event.target.checked),
              }),
          );
        };
        const group = (key, glyph, ...rows) => h("section", {
          className: "pomo-preferences" + (key === "settings.reminderGroup" ? " pomo-reminders" : ""),
          "aria-label": t(key),
        }, h("h3", { className: "pomo-group-title" }, icon(glyph), t(key)), ...rows);
        const locked = busy || permissionBusy || hasConflict;
        return h("div", { className: "pomo-settings" },
          group("settings.timerGroup", uiPrimitives.IconClockOutlineRegular,
            h("div", { className: "pomo-durations" },
              durationRow("focus"),
              durationRow("break"),
              durationRow("longBreak"),
            ),
            durationChanged && !invalid && h("div", { className: "pomo-sethelp" }, t("settings.nextPhase")),
          ),
          group("settings.cycleGroup", uiPrimitives.IconRefreshOutlineRegular,
            durationRow("longBreakEvery"),
            toggleRow("autoStartBreaks"),
            toggleRow("autoStartFocus"),
          ),
          group("settings.reminderGroup", uiPrimitives.IconAlarmClockOutlineRegular,
            toggleRow("completionSound", {
              help: completionSoundUnavailable, disabled: !completionSoundPlayer.supported,
              onChange: changeCompletionSound,
              extra: h(Button, {
                type: "button", size: "sm", variant: "outline", className: "pomo-preview",
                icon: icon(uiPrimitives.IconSpeakerOutlineRegular),
                disabled: busy || !completionSoundPlayer.supported, onClick: previewCompletionSound,
              }, t("action.preview")),
            }),
            toggleRow("systemNotifications", {
              help: permissionBusy ? t("settings.permissionWaiting") : notificationHelp,
              disabled: permissionBusy, onChange: changeSystemNotifications,
              extra: h(Button, {
                type: "button", size: "sm", variant: "outline", className: "pomo-preview",
                icon: icon(uiPrimitives.IconSendOutlineRegular),
                disabled: busy || permissionBusy, onClick: testNotification,
              }, t("action.testNotification")),
            }),
          ),
          h("div", { className: "pomo-setactions" },
            h(Button, {
              type: "button", variant: "ghost", disabled: locked || !SETTINGS_FIELDS.some((key) => Object.hasOwn(userSection(snap), key)),
              onClick: clearOverrides,
            }, t("action.clear")),
            h(Button, { type: "button", variant: "primary", disabled: locked || unchanged, onClick: save },
              t(busy ? "action.saving" : "action.save")),
          ),
          hasConflict && h("div", { className: "pomo-setconflict", role: "alert" },
            h("span", { className: "pomo-setconflict-text" }, conflictText),
            h(Button, { type: "button", size: "sm", disabled: busy, onClick: reloadLatest }, t("action.reload")),
          ),
          notice !== null && notice.kind !== "conflict" && notice.kind !== "validation" && h("div", {
            className: "pomo-setnotice" + (notice.kind === "error" ? " pomo-setnotice-error" : ""),
            role: notice.kind === "error" ? "alert" : "status",
            "aria-live": "polite",
          }, t(notice.key, notice.params)),
        );
      }

      function PomodoroSettingsCard(props) {
        const t = props.t;
        const [open, setOpen] = react.useState(false);
        return react.createElement(
          "li",
          { className: "pomo-settings-card" + (open ? " pomo-settings-card-open" : "") },
          react.createElement(
            "button",
            {
              className: "pomo-card-header",
              type: "button",
              "aria-label": t(open ? "settings.card.collapseAria" : "settings.card.expandAria", {
                name: t("app.name"),
              }),
              "aria-expanded": open,
              "aria-controls": "dsh-pomodoro-settings-body",
              onClick: () => setOpen((value) => !value),
            },
            react.createElement(
              "span",
              { className: "pomo-card-headtext" },
              react.createElement("span", { className: "pomo-card-name" }, t("app.name")),
              react.createElement("span", { className: "pomo-card-description" }, t("settings.card.description"))
            ),
            react.createElement("span", { className: "pomo-card-chevron", "aria-hidden": true })
          ),
          react.createElement(
            "div",
            {
              id: "dsh-pomodoro-settings-body",
              className: "pomo-card-body",
              hidden: !open,
            },
            react.createElement(PomodoroSettings, { t })
          )
        );
      }

      // 旧版设置页按 namespace 派发；新版插件详情页按包名派发。
      const settingsSlot = modernSettings ? "plugins.bundle.config" : "settings.plugin.item";
      slots.inject(settingsSlot, () => slots.register(
        { name: settingsSlot, key: POMODORO_LOCALE_NS, locale: POMODORO_LOCALE_NS },
        (props) => h(modernSettings ? PomodoroSettings : PomodoroSettingsCard, { t: props.t })
      ));

      slots.inject("sidebar.footer.action", () => slots.register(
        { name: "sidebar.footer.action", id: "pomodoro.toggle", order: 10, label: () => translate("app.name"), locale: POMODORO_LOCALE_NS },
        (props) => react.createElement(ToggleButton, { t: props.t, wide: props.wide })
      ));

      slots.inject("shell.overlay", () => slots.register(
        { name: "shell.overlay", id: "pomodoro.panel", order: 10, locale: POMODORO_LOCALE_NS },
        (props) => h(react.Fragment, null,
          props.useSessions && props.useWorkspaces && h(SessionBinding, props),
          h(PomodoroPanel, { t: props.t }),
        )
      ));

      slots.inject("shell.overlay", () => slots.register(
        { name: "shell.overlay", id: "pomodoro.completion", order: 20, locale: POMODORO_LOCALE_NS },
        (props) => react.createElement(CompletionFeedback, { t: props.t })
      ));

      if (typeof window.__POMO_TEST_HOOK__ === "function") {
        window.__POMO_TEST_HOOK__({
          engine,
          completionEvents,
          getRuntimeSnapshot: () => currentRuntimeSnapshot(),
          reconcile: () => requestDeadlineReconcile(),
          isRuntimeReady: () => runtimeReady,
          whenIdle: () => runtimeTail,
          settings: {
            getSnapshot: () => pomoSettingsScope.getSnapshot(),
            save: (value, expectedRevision) => pomoSettingsScope.save(value, expectedRevision),
            reset: (expectedRevision) => pomoSettingsScope.reset(expectedRevision),
          },
        });
      }
    }

    exports.apply = (ctx) => {
      // 两代设置服务互斥按需激活，服务消失时子纤维会清理计时器与 slot。
      ctx.inject(["configForms"], (child) => {
        applyWithSettings(child, child.get("configForms").get("ui-pomodoro"), true);
      });
      ctx.inject(["settingsScope"], (child) => {
        applyWithSettings(child, child.get("settingsScope").bind({ namespace: POMODORO_LOCALE_NS }), false);
      });
    };
    exports.inject = ["timer", "slots", "locale", "connection"];
    return module.exports;
  },
});
