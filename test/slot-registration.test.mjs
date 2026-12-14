import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { act, create } from "react-test-renderer";

import { createSharedEnvironment } from "./helpers/client-harness.mjs";

test("从侧栏抽屉打开面板时收起抽屉，普通侧栏保持原状", async (t) => {
  const env = createSharedEnvironment();
  let toggles = 0;
  const tab = env.createTab({ react: React, layout: { toggleSidebar() { toggles++; } } });
  await env.flush();
  const slot = env.slotRegistrations.find((entry) => entry.id === "pomodoro.toggle");
  let view;
  act(() => { view = create(slot.render({ wide: true, t: (key) => key })); });
  t.after(() => { act(() => view.unmount()); tab.dispose(); });
  const click = (drawer) => act(() => {
    view.root.findByType("button").props.onClick({ currentTarget: { closest: () => drawer } });
  });
  click({});
  assert.equal(tab.api.engine.get().open, true);
  assert.equal(toggles, 1);
  click(null);
  click(null);
  assert.equal(tab.api.engine.get().open, true);
  assert.equal(toggles, 1);
});

// 支持基线 rc.7 起 settings.plugin.item 是 keyed slot，key 必须等于 Host 注册的
// settings namespace。id/order 属于旧 list slot，不再混入新版卡片契约。
test("settings.plugin.item 只按 settings namespace 注册 keyed entry", async () => {
  const environment = createSharedEnvironment(100000);
  const tab = environment.createTab({ debugFocusMs: 25000, debugBreakMs: 5000 });
  for (let index = 0; index < 20 && !tab.api.isRuntimeReady(); index += 1) {
    await environment.flush();
  }

  const registration = environment.slotRegistrations
    .find((options) => options.name === "settings.plugin.item");
  assert.ok(registration, "settings.plugin.item 未注册");
  assert.equal(registration.key, "dsh-pomodoro", "key 必须等于设置命名空间");
  assert.equal(registration.locale, "dsh-pomodoro");
  assert.equal(typeof registration.id, "undefined");
  assert.equal(typeof registration.order, "undefined");
  assert.equal(typeof registration.label, "undefined");

  const sidebar = environment.slotRegistrations
    .find((options) => options.name === "sidebar.footer.action");
  assert.ok(sidebar, "sidebar.footer.action 未注册");
  assert.equal(sidebar.id, "pomodoro.toggle");

  const overlays = environment.slotRegistrations
    .filter((options) => options.name === "shell.overlay");
  assert.deepEqual(overlays.map((options) => options.id).sort(), ["pomodoro.completion", "pomodoro.panel"]);

  tab.dispose();
});
