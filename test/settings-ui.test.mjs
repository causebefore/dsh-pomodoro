import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import { createSharedEnvironment } from "./helpers/client-harness.mjs";

async function mountSettings(t, options = {}) {
  const environment = createSharedEnvironment();
  const tab = environment.createTab({ modernSettings: true, react: React, ...options });
  await environment.flush();
  const slot = environment.slotRegistrations.find((entry) => entry.name === "plugins.bundle.config");
  let view;
  await act(async () => { view = create(slot.render({ t: (key) => key })); });
  t.after(() => { act(() => view.unmount()); tab.dispose(); });
  const button = (key) => view.root.findAllByType("button").find((node) => node.children.includes(key));
  const focus = () => view.root.findByProps({ id: "dsh-pomodoro-focus-minutes" });
  const notification = () => view.root.findAllByType("input").filter((node) => node.props.type === "checkbox")[3];
  return { environment, tab, view, button, focus, notification };
}

test("设置未变时禁用保存，只在调整时长时提示生效时间", async (t) => {
  const ui = await mountSettings(t);
  const edit = (value) => act(() => ui.focus().props.onChange({ target: { value } }));
  assert.equal(ui.button("action.save").props.disabled, true);
  assert.equal(ui.button("action.clear").props.disabled, true);
  edit("32");
  assert.equal(ui.button("action.save").props.disabled, false);
  assert.match(JSON.stringify(ui.view.toJSON()), /settings\.nextPhase/);
  edit("25");
  assert.equal(ui.button("action.save").props.disabled, true);
  assert.doesNotMatch(JSON.stringify(ui.view.toJSON()), /settings\.nextPhase/);
});

test("无效时长在对应输入框下提示，修正后解除关联并显示生效说明", async (t) => {
  const ui = await mountSettings(t);
  const input = () => ui.view.root.findByProps({ id: "dsh-pomodoro-break-minutes" });
  const edit = (value) => act(() => input().props.onChange({ target: { value } }));
  edit("0");
  act(() => ui.button("action.save").props.onClick());
  const error = ui.view.root.findByProps({ role: "alert" });
  assert.equal(input().props["aria-invalid"], true);
  assert.equal(input().props["aria-describedby"], error.props.id);
  assert.equal(ui.focus().props["aria-invalid"], undefined);
  assert.equal(ui.tab.mutations.length, 0);
  edit("8");
  assert.equal(ui.view.root.findAllByProps({ role: "alert" }).length, 0);
  assert.equal(input().props["aria-describedby"], undefined);
  assert.match(JSON.stringify(ui.view.toJSON()), /settings\.nextPhase/);
});

test("新版设置不可用时不再声称远程浏览器不支持持久化", async (t) => {
  const ui = await mountSettings(t, { isLoopback: false, settingsUnavailable: true });
  const rendered = JSON.stringify(ui.view.toJSON());
  assert.match(rendered, /settings\.unavailable/);
  assert.doesNotMatch(rendered, /settings\.remoteUnavailable/);
});

for (const [scenario, options, message] of [
  ["并发冲突", { concurrentSettingsWrite: true }, "settings.conflict.save.withDraft"],
  ["写入失败", { settingsWriteRejected: true }, "notice.save.failed"],
]) {
  test(`新版设置 UI：${scenario}后草稿保留并显示错误`, async (t) => {
    const ui = await mountSettings(t, options);
    act(() => ui.focus().props.onChange({ target: { value: "45" } }));
    await act(async () => { ui.button("action.save").props.onClick(); await ui.environment.flush(); });
    assert.equal(ui.focus().props.value, "45");
    assert.equal(ui.tab.api.settings.getSnapshot().value.focusMinutes, 25);
    assert.match(JSON.stringify(ui.view.toJSON()), new RegExp(message.replaceAll(".", "\\.")));
    assert.equal(ui.button("action.save").props.disabled, options.concurrentSettingsWrite === true);
    if (options.concurrentSettingsWrite) {
      act(() => ui.button("action.reload").props.onClick());
      assert.equal(ui.focus().props.value, "25");
      assert.equal(ui.button("action.save").props.disabled, true);
    }
  });
}

for (const permission of ["granted", "denied"]) {
  test(`通知授权 ${permission}：只在授权且保存后启用`, async (t) => {
    class Notification {
      static permission = "default";
      static requests = 0;
      static async requestPermission() { this.requests += 1; this.permission = permission; return permission; }
    }
    const ui = await mountSettings(t, { Notification });
    await act(async () => { ui.notification().props.onChange({ target: { checked: true } }); await ui.environment.flush(); });
    assert.equal(Notification.requests, 1);
    assert.equal(ui.notification().props.checked, permission === "granted");
    assert.equal(ui.tab.api.settings.getSnapshot().value.systemNotifications, false);
    await act(async () => { ui.button("action.save").props.onClick(); await ui.environment.flush(); });
    assert.equal(ui.tab.api.settings.getSnapshot().value.systemNotifications, permission === "granted");
    if (permission === "denied") {
      await act(async () => { ui.notification().props.onChange({ target: { checked: true } }); });
      assert.equal(Notification.requests, 1, "拒绝后不重复弹出授权");
    }
  });
}

test("通知请求失败：恢复按钮并保持关闭", async (t) => {
  class Notification {
    static permission = "default";
    static async requestPermission() { throw new Error("permission unavailable"); }
  }
  const ui = await mountSettings(t, { Notification });
  await act(async () => { ui.notification().props.onChange({ target: { checked: true } }); await ui.environment.flush(); });
  assert.equal(ui.notification().props.checked, false);
  assert.equal(ui.button("action.save").props.disabled, true);
  assert.match(JSON.stringify(ui.view.toJSON()), /notice.notification.requestFailed/);
});

test("长休息间隔限制在 1 到 12，保存后可清除并恢复默认值", async (t) => {
  const ui = await mountSettings(t);
  const number = (id) => ui.view.root.findByProps({ id: "dsh-pomodoro-" + id });
  const edit = (id, value) => act(() => number(id).props.onChange({ target: { value } }));
  const click = (key) => act(async () => { ui.button(key).props.onClick(); await ui.environment.flush(); });
  edit("longBreakEvery", "13");
  await click("action.save");
  assert.equal(ui.tab.mutations.length, 0);
  assert.match(JSON.stringify(ui.view.toJSON()), /notice\.validation\.interval/);
  edit("longBreakEvery", "2");
  edit("longBreak-minutes", "20");
  await click("action.save");
  assert.equal(ui.tab.api.settings.getSnapshot().value.longBreakMinutes, 20);
  assert.equal(ui.tab.api.settings.getSnapshot().value.longBreakEvery, 2);
  await click("action.clear");
  assert.equal(number("longBreak-minutes").props.value, "15");
  assert.equal(number("longBreakEvery").props.value, "4");
});

test("测试通知在前台直接发送，点击只展开面板，不改草稿或持久化开关", async (t) => {
  const sent = [];
  class Notification {
    static permission = "default";
    static async requestPermission() { return this.permission = "granted"; }
    constructor(title, options) { Object.assign(this, { title, options }); sent.push(this); }
    close() { this.closed = true; }
  }
  const ui = await mountSettings(t, { Notification });
  await act(async () => { await ui.button("action.testNotification").props.onClick(); });
  assert.equal(sent.length, 1);
  assert.equal(sent[0].title, "notification.test.title");
  assert.equal(sent[0].options.silent, true);
  assert.equal(ui.notification().props.checked, false);
  assert.equal(ui.button("action.save").props.disabled, true);
  assert.equal(ui.tab.mutations.length, 0);
  sent[0].onclick();
  assert.equal(ui.tab.api.engine.get().open, true);
  assert.equal(sent[0].closed, true);
  assert.equal(ui.tab.api.engine.get().running, false);
});

test("系统拒绝显示测试通知时反馈失败，原有设置保持不变", async (t) => {
  class Notification {
    static permission = "granted";
    constructor() { throw new Error("not available"); }
  }
  const ui = await mountSettings(t, { Notification });
  await act(async () => { await ui.button("action.testNotification").props.onClick(); });
  assert.match(JSON.stringify(ui.view.toJSON()), /notice\.notification\.failed/);
  assert.equal(ui.button("action.save").props.disabled, true);
});
