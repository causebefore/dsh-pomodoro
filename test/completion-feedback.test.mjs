import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";
import { createSharedEnvironment } from "./helpers/client-harness.mjs";

async function mountFeedback(t, settingsRead, background = false) {
  const sent = [];
  class Notification {
    static permission = "granted";
    constructor(title, options) { sent.push({ title, options }); }
  }
  const env = createSharedEnvironment();
  const tab = env.createTab({ react: React, modernSettings: true, settingsRead, background, Notification });
  await env.flush();
  const slot = env.slotRegistrations.find((entry) => entry.id === "pomodoro.completion");
  let view;
  await act(async () => { view = create(slot.render({ t: (key) => key })); });
  t.after(() => { act(() => view.unmount()); tab.dispose(); });
  const toast = () => view.root.findAll((node) => node.props.onDone !== undefined)[0]?.props;
  const engine = tab.api.engine;
  const finish = async () => {
    await act(async () => {
      if (!engine.get().running) await engine.toggleRun();
      env.advance(engine.get().remainingMs);
      await tab.api.reconcile();
    });
  };
  return { tab, engine, toast, finish, sent };
}

test("手动开始长休息和下一轮专注，已操作过的快捷按钮不能暂停计时", async (t) => {
  const { engine, toast, finish, tab, sent } = await mountFeedback(t, {
    longBreakEvery: 1, autoStartBreaks: false, systemNotifications: true,
  });
  await finish();
  const start = toast().actions[0];
  assert.equal(start.label, "action.startLongBreak");
  await act(async () => { start.onClick(); await tab.api.whenIdle(); });
  assert.equal(engine.get().phase, "longBreak");
  assert.equal(engine.get().running, true);
  assert.equal(toast(), undefined);
  await act(async () => { start.onClick(); await tab.api.whenIdle(); });
  assert.equal(engine.get().running, true);
  await finish();
  const next = toast().actions[0];
  assert.equal(next.label, "action.startFocus");
  await act(async () => { next.onClick(); await tab.api.whenIdle(); });
  assert.equal(engine.get().running, true);
  assert.equal(engine.get().pomos, 1);
  assert.equal(sent.length, 0);
});

test("跳过短休息会移除旧 Toast，点击过期操作不会启动专注", async (t) => {
  const { engine, toast, finish, tab } = await mountFeedback(t, { autoStartBreaks: false });
  await finish();
  const action = toast().actions[0];
  assert.equal(action.label, "action.startBreak");
  await act(async () => { await engine.skip(); });
  assert.equal(toast(), undefined);
  await act(async () => { action.onClick(); await tab.api.whenIdle(); });
  assert.equal(engine.get().running, false);
});

test("后台自动切换只发一次系统通知，应用提示音开启时通知静音", async (t) => {
  const { toast, finish, sent } = await mountFeedback(t, { systemNotifications: true, completionSound: true }, true);
  await finish();
  assert.equal(toast().actions, undefined);
  assert.equal(sent.length, 1);
  assert.equal(sent[0].options.silent, true);
});
