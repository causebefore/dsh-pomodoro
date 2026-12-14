import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { syncFocusStats } from "../lib/focus-stats.js";

import {
  createSharedEnvironment,
  Deferred,
  runtimeSnapshot,
} from "./helpers/client-harness.mjs";

function statsHost(tc, env) {
  const home = mkdtempSync(join(tmpdir(), "dsh-pomodoro-stats-"));
  tc.after(() => rmSync(home, { recursive: true, force: true }));
  return async (url, options) => {
    assert.equal(url, "/api/pomodoro/stats");
    assert.equal(options.method, "POST");
    const value = syncFocusStats(home, JSON.parse(options.body), new Date(env.now));
    return { status: 200, json: async () => ({ ok: true, value }) };
  };
}

async function waitUntilReady(environment, tab) {
  for (let index = 0; index < 20 && !tab.api.isRuntimeReady(); index += 1) {
    await environment.flush();
  }
  assert.equal(tab.api.isRuntimeReady(), true);
  await tab.api.whenIdle();
  await environment.flush();
}

test("远程 configForms：过期恢复等待宿主配置，不以默认值自动开始休息", async () => {
  const environment = createSharedEnvironment(2000);
  environment.seed(runtimeSnapshot({ running: true, deadlineAt: 1500, updatedAt: 1000 }));
  const settings = new Deferred();
  const tab = environment.createTab({ modernSettings: true, isLoopback: false, settingsRead: settings.promise });
  await environment.flush();
  assert.equal(tab.api.isRuntimeReady(), false);
  assert.equal(environment.read().pomos, 0);
  settings.resolve({ breakMinutes: 10, autoStartBreaks: false });
  await waitUntilReady(environment, tab);
  assert.equal(environment.read().phase, "break");
  assert.equal(environment.read().running, false);
  assert.equal(environment.read().totalMs, 10 * 60 * 1000);
  assert.equal(environment.read().pomos, 1);
  assert.equal(tab.completions.length, 1);
  assert.equal(tab.rpcCalls.length, 0);
  assert.equal(tab.fetchCalls.length, 0);
  tab.dispose();
});

test("远程 configForms：首次设置到达前的开始操作采用宿主时长", async () => {
  const environment = createSharedEnvironment();
  const settings = new Deferred();
  const tab = environment.createTab({ modernSettings: true, isLoopback: false, settingsRead: settings.promise });
  const start = tab.api.engine.toggleRun();
  await environment.flush();
  assert.equal(environment.read(), null);
  settings.resolve({ focusMinutes: 35 });
  await start;
  await waitUntilReady(environment, tab);
  assert.equal(environment.read().running, true);
  assert.equal(environment.read().totalMs, 35 * 60 * 1000);
  tab.dispose();
});

test("远程 configForms 不可用时仍能按默认时长开始计时", async () => {
  const environment = createSharedEnvironment();
  const tab = environment.createTab({ modernSettings: true, isLoopback: false, settingsUnavailable: true });
  await waitUntilReady(environment, tab);
  await tab.api.engine.toggleRun();
  assert.equal(environment.read().running, true);
  assert.equal(environment.read().totalMs, 25 * 60 * 1000);
  assert.equal(tab.rpcCalls.length, 0);
  tab.dispose();
});

test("刷新后沿用原绝对截止时间，不在 tick 中重复写入", async () => {
  const environment = createSharedEnvironment(100000);
  environment.seed(runtimeSnapshot({
    running: true,
    totalMs: 25000,
    deadlineAt: 110000,
    updatedAt: 100000,
  }));

  const firstTab = environment.createTab({ debugFocusMs: 25000, debugBreakMs: 5000 });
  await waitUntilReady(environment, firstTab);
  assert.equal(firstTab.api.engine.get().remainingMs, 10000);
  firstTab.dispose();

  environment.advance(3000);
  const secondTab = environment.createTab({ debugFocusMs: 25000, debugBreakMs: 5000 });
  await waitUntilReady(environment, secondTab);
  assert.equal(secondTab.api.engine.get().running, true);
  assert.equal(secondTab.api.engine.get().remainingMs, 7000);
  assert.equal(secondTab.api.getRuntimeSnapshot().deadlineAt, 110000);
  assert.equal(secondTab.completions.length, 0);

  const writesBeforeTick = environment.writeCount;
  environment.advance(250);
  secondTab.runIntervals();
  await environment.flush();
  assert.equal(secondTab.api.engine.get().remainingMs, 6750);
  assert.equal(environment.writeCount, writesBeforeTick);
  secondTab.dispose();
});

test("暂停状态跨关闭恢复时不会扣除离开期间的时间", async () => {
  const environment = createSharedEnvironment(100000);
  environment.seed(runtimeSnapshot({
    running: false,
    totalMs: 25000,
    deadlineAt: null,
    remainingMs: 7000,
    updatedAt: 100000,
  }));

  environment.advance(500000);
  const tab = environment.createTab({ debugFocusMs: 25000, debugBreakMs: 5000 });
  await waitUntilReady(environment, tab);
  assert.equal(tab.api.engine.get().running, false);
  assert.equal(tab.api.engine.get().remainingMs, 7000);
  assert.equal(tab.completions.length, 0);
  tab.dispose();
});

test("关闭期间到期后只结算一个阶段，再次打开不会重复", async () => {
  const environment = createSharedEnvironment(100000);
  environment.seed(runtimeSnapshot({
    running: true,
    totalMs: 10000,
    deadlineAt: 101000,
    updatedAt: 100000,
  }));

  const firstTab = environment.createTab({ debugFocusMs: 10000, debugBreakMs: 5000 });
  await waitUntilReady(environment, firstTab);
  firstTab.dispose();
  environment.advance(500000);

  const secondTab = environment.createTab({ debugFocusMs: 10000, debugBreakMs: 5000 });
  await waitUntilReady(environment, secondTab);
  const settled = environment.read();
  assert.equal(settled.phase, "break");
  assert.equal(settled.running, true);
  assert.equal(settled.deadlineAt, environment.now + 5000);
  assert.equal(settled.pomos, 1);
  assert.equal(settled.transitionSeq, 1);
  assert.equal(secondTab.completions.length, 1);
  secondTab.dispose();

  const thirdTab = environment.createTab({ debugFocusMs: 10000, debugBreakMs: 5000 });
  await waitUntilReady(environment, thirdTab);
  assert.equal(environment.read().pomos, 1);
  assert.equal(environment.read().transitionSeq, 1);
  assert.equal(thirdTab.completions.length, 0);
  thirdTab.dispose();
});

test("两个标签页同时到期时全局只结算并发布一次", async () => {
  const environment = createSharedEnvironment(100000);
  environment.seed(runtimeSnapshot({
    running: true,
    totalMs: 10000,
    deadlineAt: 101000,
    updatedAt: 100000,
  }));
  const options = {
    debugFocusMs: 10000,
    debugBreakMs: 5000,
    settingsRead: { autoStartBreaks: false },
  };
  const firstTab = environment.createTab(options);
  const secondTab = environment.createTab(options);
  await Promise.all([
    waitUntilReady(environment, firstTab),
    waitUntilReady(environment, secondTab),
  ]);

  environment.advance(2000);
  firstTab.runIntervals();
  secondTab.runIntervals();
  await environment.flush(30);

  const settled = environment.read();
  assert.equal(settled.phase, "break");
  assert.equal(settled.running, false);
  assert.equal(settled.pendingStats.length, 1);
  assert.equal(settled.pendingStats[0].rows.length, 1);
  assert.equal(settled.pendingStats[0].rows[0].count, 1);
  assert.equal(settled.pendingStats[0].ms, settled.pendingStats[0].rows[0].ms);
  assert.equal(settled.pomos, 1);
  assert.equal(settled.transitionSeq, 1);
  assert.equal(firstTab.completions.length + secondTab.completions.length, 1);
  assert.equal(firstTab.api.engine.get().phase, "break");
  assert.equal(secondTab.api.engine.get().phase, "break");
  assert.ok(environment.lockRequests.length >= 2);
  assert.ok(environment.lockRequests.every((request) => (
    request.name === "dsh-pomodoro.runtime" && request.mode === "exclusive"
  )));
  assert.equal(environment.writesOutsideLock, 0);
  firstTab.dispose();
  secondTab.dispose();
});

test("持久化写入失败的标签不会抢先发布，健康标签恢复后只发布一次", async () => {
  const environment = createSharedEnvironment(102000);
  environment.seed(runtimeSnapshot({
    running: true,
    totalMs: 10000,
    deadlineAt: 101000,
    updatedAt: 100000,
  }));
  const brokenTab = environment.createTab({
    debugFocusMs: 10000,
    debugBreakMs: 5000,
    storageSetError: true,
  });
  await waitUntilReady(environment, brokenTab);
  assert.equal(brokenTab.completions.length, 0);
  assert.equal(environment.read().phase, "focus");
  brokenTab.dispose();

  const healthyTab = environment.createTab({ debugFocusMs: 10000, debugBreakMs: 5000 });
  await waitUntilReady(environment, healthyTab);
  assert.equal(environment.read().phase, "break");
  assert.equal(environment.read().pomos, 1);
  assert.equal(healthyTab.completions.length, 1);
  healthyTab.dispose();
});

test("同 revision 的存储最终值不同也会同步到本地", async () => {
  const environment = createSharedEnvironment(100000);
  environment.seed(runtimeSnapshot({ totalMs: 10000, remainingMs: 10000 }));
  const tab = environment.createTab({ debugFocusMs: 10000, debugBreakMs: 5000 });
  await waitUntilReady(environment, tab);

  environment.seed(runtimeSnapshot({
    revision: 1,
    phase: "break",
    totalMs: 5000,
    remainingMs: 5000,
  }));
  tab.emitWindow("storage", { key: "dsh-pomodoro.runtime.v2" });
  await environment.flush();
  assert.equal(tab.api.engine.get().phase, "break");
  assert.equal(tab.api.engine.get().remainingMs, 5000);
  tab.dispose();
});

test("过期恢复会等待首次设置读取，并采用最新自动开始与时长", async () => {
  const environment = createSharedEnvironment(2000);
  environment.seed(runtimeSnapshot({
    running: true,
    totalMs: 25 * 60 * 1000,
    deadlineAt: 1500,
    updatedAt: 1000,
  }));
  const settings = new Deferred();
  const tab = environment.createTab({ settingsRead: settings.promise });
  await environment.flush();

  assert.equal(tab.api.isRuntimeReady(), false);
  assert.equal(environment.read().phase, "focus");
  assert.equal(environment.read().pomos, 0);

  settings.resolve({
    focusMinutes: 30,
    breakMinutes: 10,
    autoStartBreaks: false,
  });
  await waitUntilReady(environment, tab);

  const settled = environment.read();
  assert.equal(settled.phase, "break");
  assert.equal(settled.running, false);
  assert.equal(settled.totalMs, 10 * 60 * 1000);
  assert.equal(settled.remainingMs, 10 * 60 * 1000);
  assert.equal(settled.pomos, 1);
  assert.equal(tab.completions.length, 1);
  tab.dispose();
});

test("首次设置返回前的用户操作会排队并采用真实配置", async () => {
  const environment = createSharedEnvironment(100000);
  const settings = new Deferred();
  const tab = environment.createTab({ settingsRead: settings.promise });
  const skip = tab.api.engine.skip();
  const start = tab.api.engine.toggleRun();
  await environment.flush();
  assert.equal(tab.api.isRuntimeReady(), false);
  assert.equal(environment.read(), null);

  settings.resolve({
    focusMinutes: 30,
    breakMinutes: 10,
    autoStartBreaks: false,
  });
  await Promise.all([skip, start]);
  await waitUntilReady(environment, tab);

  const persisted = environment.read();
  assert.equal(persisted.phase, "break");
  assert.equal(persisted.running, true);
  assert.equal(persisted.totalMs, 10 * 60 * 1000);
  assert.equal(persisted.deadlineAt, environment.now + 10 * 60 * 1000);
  tab.dispose();
});

test("恢复完成事件会交给首个迟到订阅者且只交付一次", async () => {
  const environment = createSharedEnvironment(102000);
  environment.seed(runtimeSnapshot({
    running: true,
    totalMs: 10000,
    deadlineAt: 101000,
    updatedAt: 100000,
  }));
  const tab = environment.createTab({
    debugFocusMs: 10000,
    debugBreakMs: 5000,
    captureCompletions: false,
  });
  await waitUntilReady(environment, tab);

  const first = [];
  const dispose = tab.api.completionEvents.subscribe((event) => first.push(event));
  dispose();
  const second = [];
  tab.api.completionEvents.subscribe((event) => second.push(event));
  assert.equal(first.length, 1);
  assert.equal(second.length, 0);
  tab.dispose();
});

test("损坏或不兼容快照会安全回退，后续操作仍可重新持久化", async () => {
  const now = 100000;
  const invalidRecords = [
    "{broken-json",
    JSON.stringify(runtimeSnapshot({ version: 3 })),
    JSON.stringify(runtimeSnapshot({ phase: "invalid" })),
    JSON.stringify(runtimeSnapshot({ running: true, deadlineAt: null, remainingMs: null })),
    JSON.stringify(runtimeSnapshot({ remainingMs: null })),
    JSON.stringify(runtimeSnapshot({ totalMs: 240 * 60 * 1000 + 1, remainingMs: 10000 })),
    JSON.stringify(runtimeSnapshot({ updatedAt: now + 6 * 60 * 1000 })),
    JSON.stringify(runtimeSnapshot({
      running: true,
      totalMs: 10000,
      deadlineAt: now + 12000,
      remainingMs: null,
      updatedAt: now,
    })),
    JSON.stringify(runtimeSnapshot({ remainingMs: 0 })),
    JSON.stringify(runtimeSnapshot({ lastCompletionId: "completion-1" })),
  ];

  for (const raw of invalidRecords) {
    const environment = createSharedEnvironment(now);
    environment.seedRaw(raw);
    const tab = environment.createTab({ debugFocusMs: 10000, debugBreakMs: 5000 });
    await waitUntilReady(environment, tab);

    assert.equal(tab.api.engine.get().phase, "focus");
    assert.equal(tab.api.engine.get().running, false);
    assert.equal(tab.api.engine.get().remainingMs, 10000);
    await tab.api.engine.toggleRun();
    await environment.flush();

    const persisted = environment.read();
    assert.equal(persisted.version, 2);
    assert.equal(persisted.running, true);
    assert.equal(persisted.deadlineAt, environment.now + 10000);
    tab.dispose();
  }
});

test("每四次自然完成进入长休息，跳过不推进轮数，刷新保留长休息", async () => {
  const env = createSharedEnvironment();
  const tab = env.createTab({ debugFocusMs: 1000, debugBreakMs: 2000 });
  await waitUntilReady(env, tab);
  const engine = tab.api.engine;
  await engine.skip();
  await engine.skip();
  for (let i = 1; i <= 4; i++) {
    await engine.toggleRun();
    env.advance(1000);
    await tab.api.reconcile();
    assert.equal(env.read().pomos, i);
    assert.equal(env.read().phase, i === 4 ? "longBreak" : "break");
    assert.equal(env.read().totalMs, i === 4 ? 900000 : 2000);
    if (i < 4) await engine.skip();
  }
  tab.dispose();
  env.advance(45000);
  const restored = env.createTab();
  await waitUntilReady(env, restored);
  assert.equal(restored.api.engine.get().remainingMs, 855000);
  env.advance(855000);
  await restored.api.reconcile();
  assert.equal(env.read().phase, "focus");
  assert.equal(env.read().pomos, 4);
  restored.dispose();
});

test("跨日离线完成按截止日期入账，已完成的轮次不重复上报", async () => {
  const deadline = new Date(2026, 11, 13, 23, 59).getTime();
  const env = createSharedEnvironment(deadline + 300000);
  env.seed(runtimeSnapshot({
    running: true, pomos: 5, totalMs: 1800000, updatedAt: deadline - 1800000, deadlineAt: deadline,
  }));
  const tab = env.createTab();
  await waitUntilReady(env, tab);
  assert.equal(env.read().pomos, 6);
  assert.equal(tab.api.engine.get().today, "2026-12-14");
  assert.deepEqual(env.read().pendingStats.map(({ id, ...batch }) => batch), [
    { count: 1, ms: 1800000, rows: [{ day: "2026-12-13", task: null, count: 1, ms: 1800000 }] },
  ]);
  tab.dispose();
});

test("重置、跳过、休息不入账，重复专注按日合计，暂停时间不计入", async (tc) => {
  const env = createSharedEnvironment(new Date(2026, 11, 14, 10).getTime());
  const tab = env.createTab({ debugFocusMs: 60000, debugBreakMs: 2000, fetch: statsHost(tc, env) });
  await waitUntilReady(env, tab);
  const { engine } = tab.api;
  await engine.toggleRun();
  env.advance(9000);
  await engine.reset();
  await engine.skip();
  await engine.skip();
  for (let i = 0; i < 2; i++) {
    await engine.toggleRun();
    env.advance(10000);
    await engine.toggleRun();
    env.advance(35000);
    await engine.toggleRun();
    env.advance(50000);
    await tab.api.reconcile();
    env.advance(2000);
    await tab.api.reconcile();
  }
  await env.flush(50);
  assert.deepEqual(env.read().pendingStats, []);
  assert.deepEqual(engine.get().stats, {
    count: 2, ms: 120000, rows: [{ day: "2026-12-14", task: null, count: 2, ms: 120000 }],
  });
  env.advance(86400000);
  tab.runIntervals();
  assert.equal(engine.get().today, "2026-12-15");
  tab.dispose();
});

test("两个标签页同步同一批专注记录，宿主写入后响应丢失，重开不重复记账", async (tc) => {
  const env = createSharedEnvironment(new Date(2026, 11, 14, 10).getTime());
  const host = statsHost(tc, env);
  const task = { id: "a", project: "demo", title: "first" };
  const rows = [{ day: "2026-12-14", task, count: 1, ms: 60000 }];
  env.seed(runtimeSnapshot({ pomos: 1, updatedAt: env.now, pendingStats: [{ id: "saved", count: 1, ms: 60000, rows }] }));
  const lost = async (...args) => {
    await host(...args);
    throw new Error("lost response");
  };
  const tabs = [env.createTab({ fetch: lost }), env.createTab({ fetch: lost })];
  await Promise.all(tabs.map((tab) => waitUntilReady(env, tab)));
  await env.flush(40);
  assert.equal(env.read().pendingStats.length, 1);
  assert.equal(tabs[0].api.engine.get().statsError, "stats.offline");
  for (const tab of tabs) tab.dispose();
  const restored = env.createTab({ fetch: host });
  await waitUntilReady(env, restored);
  await env.flush(40);
  assert.deepEqual(restored.api.engine.get().stats, { count: 1, ms: 60000, rows });
  assert.deepEqual(env.read().pendingStats, []);
  assert.equal("stats" in env.read(), false);
  assert.equal(env.writesOutsideLock, 0);
  restored.dispose();
});

test("升级时清除旧计时和统计，保留用户设置，不再导入旧标签页的写入", async (tc) => {
  const env = createSharedEnvironment();
  const key = "dsh-pomodoro.runtime.v1";
  const old = JSON.stringify(runtimeSnapshot({
    version: 1, running: true, pomos: 5, pendingStats: [{ id: "old", count: 5, ms: 60000, rows: [] }],
  }));
  const settingsRead = { focusMinutes: 35, breakMinutes: 8, completionSound: true, systemNotifications: true };
  const fetch = statsHost(tc, env);
  for (let i = 0; i < 2; i++) {
    env.seedKey(key, old);
    const tab = env.createTab({ fetch, settingsRead });
    await waitUntilReady(env, tab);
    tab.api.engine.toggleOpen();
    await env.flush(40);
    const state = tab.api.engine.get();
    assert.equal(env.readKey(key), null);
    assert.equal(state.running, false);
    assert.equal(state.totalMs, 35 * 60000);
    assert.equal(state.pomos, 0);
    assert.equal(state.stats.count, 0);
    for (const [field, value] of Object.entries(settingsRead)) {
      assert.equal(tab.api.settings.getSnapshot().value[field], value);
    }
    tab.dispose();
  }
});

test("写入失败不发送到期批次，重开后从已保存的计时只结算一次", async (tc) => {
  const env = createSharedEnvironment(102000);
  const fetch = statsHost(tc, env);
  env.seed(runtimeSnapshot({ running: true, totalMs: 10000, deadlineAt: 101000 }));
  const broken = env.createTab({ fetch, storageSetError: true });
  await waitUntilReady(env, broken);
  broken.api.engine.toggleOpen();
  await env.flush(60);
  assert.equal(broken.api.engine.get().statsError, "stats.unsaved");
  assert.equal(broken.api.engine.get().pendingStats.length, 1);
  assert.equal(broken.fetchCalls.length, 0);
  assert.equal(env.read().running, true);
  broken.dispose();

  const restored = env.createTab({ fetch });
  await waitUntilReady(env, restored);
  await env.flush(60);
  assert.equal(restored.api.engine.get().stats.count, 1);
  assert.equal(restored.api.engine.get().stats.ms, 10000);
  assert.deepEqual(env.read().pendingStats, []);
  restored.dispose();
});

test("同一页面恢复写入后，重开浮窗会先保存待同步记录再发送", async (tc) => {
  const env = createSharedEnvironment();
  const host = statsHost(tc, env);
  const options = { debugFocusMs: 60000, fetch: async (url, request) => {
    assert.deepEqual(JSON.parse(request.body), env.read().pendingStats);
    return host(url, request);
  } };
  const tab = env.createTab(options);
  await waitUntilReady(env, tab);
  await tab.api.engine.toggleRun();
  options.storageSetError = true;
  env.advance(60000);
  await tab.api.reconcile();
  await env.flush(60);
  assert.equal(tab.api.engine.get().statsError, "stats.unsaved");
  assert.equal(tab.fetchCalls.length, 0);
  options.storageSetError = false;
  tab.api.engine.toggleOpen();
  await env.flush(60);
  assert.equal(tab.api.engine.get().stats.count, 1);
  assert.equal(tab.api.engine.get().statsError, null);
  assert.deepEqual(env.read().pendingStats, []);
  tab.dispose();
});

for (const failure of ["storageAccessError", "storageGetError"]) {
  test(failure + " 恢复后重开浮窗即可保存并同步，无需刷新页面", async (tc) => {
    const env = createSharedEnvironment();
    const options = { fetch: statsHost(tc, env), debugFocusMs: 60000, [failure]: true };
    const tab = env.createTab(options);
    await waitUntilReady(env, tab);
    await tab.api.engine.toggleRun();
    env.advance(60000);
    await tab.api.reconcile();
    await env.flush(60);
    assert.equal(tab.api.engine.get().statsError, "stats.unsaved");
    assert.equal(tab.fetchCalls.length, 0);
    options[failure] = false;
    tab.api.engine.toggleOpen();
    await env.flush(60);
    assert.equal(tab.api.engine.get().statsError, null);
    assert.equal(tab.api.engine.get().stats.count, 1);
    assert.deepEqual(env.read().pendingStats, []);
    tab.dispose();
  });
}

test("新标签页先开始计时，旧页补存失败期间的专注，不覆盖新计时", async (tc) => {
  const env = createSharedEnvironment();
  const fetch = statsHost(tc, env);
  const options = { fetch, debugFocusMs: 60000, storageSetError: true };
  const a = env.createTab(options);
  await waitUntilReady(env, a);
  await a.api.engine.toggleRun();
  env.advance(60000);
  await a.api.reconcile();
  await env.flush(60);
  assert.equal(a.api.engine.get().statsError, "stats.unsaved");
  const batch = a.api.engine.get().pendingStats[0];
  options.storageSetError = false;
  const b = env.createTab({ fetch });
  await waitUntilReady(env, b);
  await b.api.engine.toggleRun();
  const deadline = env.read().deadlineAt;
  await env.flush(60);
  a.api.engine.toggleOpen();
  await env.flush(100);
  assert.equal(a.api.engine.get().stats.count, 1);
  assert.equal(a.api.engine.get().stats.ms, 60000);
  assert.equal(a.api.engine.get().statsError, null);
  assert.ok(a.fetchCalls.some(([, request]) => JSON.parse(request.body).some(({ id }) => id === batch.id)));
  assert.deepEqual(env.read().pendingStats, []);
  assert.equal(env.read().deadlineAt, deadline);
  assert.equal(env.read().running, true);
  assert.equal(env.writesOutsideLock, 0);
  a.dispose();
  b.dispose();
});

test("同一轮在两页结算，其中一页写入失败后重试仍然只计一次", async (tc) => {
  const env = createSharedEnvironment();
  const fetch = statsHost(tc, env);
  const options = { fetch, debugFocusMs: 60000 };
  const a = env.createTab(options);
  await waitUntilReady(env, a);
  await a.api.engine.toggleRun();
  const b = env.createTab({ fetch });
  await waitUntilReady(env, b);
  options.storageSetError = true;
  env.advance(60000);
  await a.api.reconcile();
  await env.flush(60);
  await b.api.reconcile();
  await env.flush(80);
  options.storageSetError = false;
  a.api.engine.toggleOpen();
  await env.flush(100);
  assert.equal(a.api.engine.get().stats.count, 1);
  assert.equal(b.api.engine.get().stats.count, 1);
  assert.deepEqual(env.read().pendingStats, []);
  a.dispose();
  b.dispose();
});

for (const reopen of [false, true]) {
  test("跨页结算时补读统计，" + (reopen ? "查询期间关闭再打开浮窗" : "浮窗保持打开"), async (tc) => {
    const env = createSharedEnvironment();
    const host = statsHost(tc, env);
    const first = new Deferred();
    let requests = 0;
    const a = env.createTab({ fetch: async (...args) => {
      const response = await host(...args);
      if (++requests === 1) await first.promise;
      return response;
    } });
    const b = env.createTab({ fetch: host });
    await Promise.all([waitUntilReady(env, a), waitUntilReady(env, b)]);
    await b.api.engine.toggleRun();
    env.advance(b.api.engine.get().remainingMs - 100);
    a.api.engine.toggleOpen();
    await env.flush();
    if (reopen) a.api.engine.toggleOpen();
    env.advance(100);
    await b.api.reconcile();
    await env.flush(60);
    assert.deepEqual(env.read().pendingStats, []);
    if (reopen) a.api.engine.toggleOpen();
    first.resolve();
    await env.flush(60);
    assert.equal(requests, 2);
    assert.equal(a.api.engine.get().stats.count, 1);
    assert.equal(b.api.engine.get().stats.count, 1);
    a.dispose();
    b.dispose();
  });
}

test("统计请求进行中仍能结算下一轮，旧响应仅确认已发送的记录", async (tc) => {
  const env = createSharedEnvironment(new Date(2026, 11, 14, 10).getTime());
  const host = statsHost(tc, env);
  const first = new Deferred();
  let sent = 0;
  const tab = env.createTab({
    debugFocusMs: 60000,
    fetch: async (...args) => {
      const response = await host(...args);
      if (++sent === 1) await first.promise;
      return response;
    },
  });
  await waitUntilReady(env, tab);
  for (let i = 0; i < 2; i++) {
    await tab.api.engine.toggleRun();
    env.advance(60000);
    await tab.api.reconcile();
    await tab.api.engine.skip();
  }
  assert.equal(env.read().pendingStats.length, 2);
  first.resolve();
  await env.flush(80);
  assert.equal(tab.api.engine.get().stats.count, 2);
  assert.equal(tab.api.engine.get().stats.ms, 120000);
  assert.equal(sent, 2);
  assert.deepEqual(env.read().pendingStats, []);
  tab.dispose();
});

test("宿主只保留近 365 天的项目明细，过期专注仍计入累计值", (tc) => {
  const home = mkdtempSync(join(tmpdir(), "dsh-pomodoro-retention-"));
  tc.after(() => rmSync(home, { recursive: true, force: true }));
  const rows = ["2023-03-02", "2023-03-03", "2024-02-29"].map((day) =>
    ({ day, task: null, count: 1, ms: 60000 }));
  const batch = { id: "saved", count: 3, ms: 180000, rows };
  const stats = syncFocusStats(home, [batch], new Date(2024, 2, 1));
  assert.deepEqual(stats, { count: 3, ms: 180000, rows: rows.slice(1) });
  assert.deepEqual(syncFocusStats(home, [batch], new Date(2025, 2, 1)), { count: 3, ms: 180000, rows: [] });
});
