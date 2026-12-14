import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import { createSharedEnvironment, Deferred } from "./helpers/client-harness.mjs";

const t = (key, params = {}) => key + Object.values(params).join(" ");

async function mountPanel(testContext, env, initial, options = {}) {
  const tab = env.createTab({ react: React, modernSettings: true, debugFocusMs: 60000, ...options });
  await env.flush();
  const slot = env.slotRegistrations.find((entry) => entry.id === "pomodoro.panel");
  const render = (id, legacy = false, translate = t) => slot.render({
    t: translate,
    useSessions: (select) => select({
      byId: { [id]: { id, title: "Task " + id, retainedBy: legacy ? {} : { mainView: 1 } } },
      current: legacy ? id : undefined,
    }),
    useWorkspaces: (select) => select({ items: [{ title: "Project " + id, sessionIds: [id] }] }),
  });
  let view;
  await act(async () => { view = create(render(initial)); });
  await act(async () => { tab.api.engine.toggleOpen(); });
  testContext.after(() => { act(() => view.unmount()); tab.dispose(); });
  return { tab, view, render };
}

test("表盘按本端完成次数显示轮次，跳过不进位，重置仅在计时开始后可用", async (tc) => {
  const env = createSharedEnvironment();
  const { tab, view } = await mountPanel(tc, env, "A", { settingsRead: { longBreakEvery: 2 } });
  const round = () => view.root.findByProps({ className: "pomo-round" }).children.join("");
  const reset = () => view.root.findAllByType("button").find((button) => button.children.includes("action.reset"));
  assert.match(round(), /1\/2/);
  assert.equal(reset().props.disabled, true);
  await act(async () => { await tab.api.engine.skip(); await tab.api.engine.skip(); });
  assert.match(round(), /1\/2/);
  await act(async () => { await tab.api.engine.toggleRun(); });
  assert.equal(reset().props.disabled, false);
  env.advance(60000);
  await act(async () => { await tab.api.reconcile(); await tab.api.engine.skip(); });
  assert.match(round(), /2\/2/);
  assert.equal(reset().props.disabled, true);
});

test("首次查询返回前显示加载状态，有记录时不闪现首次使用提示", async (tc) => {
  const env = createSharedEnvironment();
  const query = new Deferred();
  const { view } = await mountPanel(tc, env, "A", { fetch: () => query.promise });
  await act(async () => { view.root.findByProps({ className: "pomo-summary" }).props.onClick(); });
  assert.equal(view.root.findByProps({ role: "status" }).children[0], "stats.loading");
  assert.equal(view.root.findAllByProps({ className: "pomo-first" }).length, 0);
  await act(async () => {
    query.resolve({ status: 200, json: async () => ({ value: { count: 1, ms: 0, rows: [] } }) });
  });
  assert.equal(view.root.findAllByProps({ className: "pomo-metrics" }).length, 1);
  assert.equal(view.root.findAllByProps({ className: "pomo-first" }).length, 0);
});

test("默认项目和同名的自定义项目在切换语言后仍保持两组", async (tc) => {
  const env = createSharedEnvironment(new Date(2026, 11, 14, 8).getTime());
  const rows = ["default-workspace", "默认工作区"].map((project, i) => ({
    day: "2026-12-14", count: 1, ms: 60000, task: { id: String(i), title: "Test", project },
  }));
  const { view, render } = await mountPanel(tc, env, "A", {
    fetch: async () => ({ status: 200, json: async () => ({ value: { count: 2, ms: 120000, rows } }) }),
  });
  await act(async () => { view.root.findByProps({ className: "pomo-summary" }).props.onClick(); });
  for (const name of ["默认工作区", "Default workspace"]) {
    const translate = (key) => key === "stats.defaultProject" ? name : key;
    await act(async () => { view.update(render("A", false, translate)); });
    const groups = view.root.findAllByProps({ className: "pomo-group" });
    assert.equal(groups.length, 2);
    const labels = groups.map((group) => group.findByType("summary").findAllByType("span")[0].children[0]);
    assert.deepEqual(labels, [name === "默认工作区" ? "default-workspace" : name, "默认工作区"]);
    assert.deepEqual(groups.map((group) => group.findAllByType("li").length), [1, 1]);
  }
});

test("无记录时显示首次使用提示，返回计时器不启动计时", async (tc) => {
  const env = createSharedEnvironment();
  const { tab, view } = await mountPanel(tc, env, "A", {
    fetch: async () => ({ status: 200, json: async () => ({ value: { count: 0, ms: 0, rows: [] } }) }),
  });
  await act(async () => { view.root.findByProps({ className: "pomo-summary" }).props.onClick(); });
  assert.equal(view.root.findAllByProps({ className: "pomo-metrics" }).length, 0);
  const back = view.root.findByProps({ className: "pomo-first" }).findByType("button");
  act(() => back.props.onClick());
  assert.equal(view.root.findAllByType("dialog").length, 0);
  assert.equal(tab.api.engine.get().open, true);
  assert.equal(tab.api.engine.get().running, false);
});

test("专注绑定开始时的主会话，切换项目后暂停和继续沿用原归属", async (tc) => {
  const env = createSharedEnvironment(new Date(2026, 11, 14, 9).getTime());
  const { tab, view, render } = await mountPanel(tc, env, "A");
  const engine = tab.api.engine;
  await act(async () => { await engine.toggleRun(); });
  env.advance(5000);
  await act(async () => { view.update(render("B", true)); });
  await act(async () => { await engine.toggleRun(); await engine.toggleRun(); });
  assert.equal(view.root.findByProps({ className: "pomo-context" }).children[0], "Project A · Task A");
  env.advance(55000);
  await act(async () => { await tab.api.reconcile(); });
  assert.deepEqual(env.read().pendingStats[0].rows[0].task, { id: "A", title: "Task A", project: "Project A" });
  await act(async () => { await engine.skip(); await engine.toggleRun(); });
  assert.equal(env.read().task.id, "B");
});

test("热力图覆盖近 365 个本地日期，按日汇总多个会话并排除过期数据", async (tc) => {
  const now = new Date(2024, 2, 1, 8).getTime();
  const env = createSharedEnvironment(now);
  const rows = [
    { day: "2023-03-02", count: 1, ms: 60000, task: null },
    { day: "2024-02-29", count: 1, ms: 60000, task: null },
    { day: "2024-03-01", count: 1, ms: 60000, task: null },
    { day: "2024-03-01", count: 1, ms: 60000, task: { id: "x", title: "Task", project: "Demo" } },
  ];
  const { view } = await mountPanel(tc, env, "A", {
    fetch: async () => ({ status: 200, json: async () => ({ value: { count: 4, ms: 240000, rows } }) }),
  });
  await act(async () => { view.root.findByProps({ className: "pomo-summary" }).props.onClick(); });
  const cells = view.root.findAll((node) => node.props?.["data-day"] !== undefined);
  assert.equal(cells.length, 365);
  assert.equal(cells[0].props["data-day"], "2023-03-03");
  assert.equal(cells.at(-2).props["data-day"], "2024-02-29");
  assert.equal(cells.at(-1).props["aria-current"], "date");
  assert.equal(cells.at(-1).props["data-level"], 2);
  assert.equal(view.root.findAllByProps({ className: "pomo-group" }).length, 2);
});
