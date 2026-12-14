import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

test("客户端声明同时覆盖 rc.2 runtime 与 alpha.2 renderer", () => {
  const inject = manifest.dsh?.client?.inject;
  assert.ok(Array.isArray(inject));
  assert.ok(inject.includes("@deepseek-ai/dsh-client-runtime"));
  assert.ok(inject.includes("@deepseek-ai/dsh-client-ui-renderer"));
});

test("peer 只保留直接使用的 Host 公共契约，并覆盖历次适配的 settings 版本", () => {
  assert.deepEqual(manifest.peerDependencies, {
    "@deepseek-ai/cordis": "^4.0.1",
    "@deepseek-ai/dsh-settings": "^0.1.0-rc.7 || ^0.1.1-rc.1 || ^0.1.2-alpha.2 || ^0.1.5-0 || ^0.2.0-rc.2 || ^0.2.1-rc.2 || ^0.2.2-rc.1 || ^0.3.0-rc.1",
  });
  assert.equal(manifest.dependencies["@deepseek-ai/schemastery"], "^3.18.1");
});

const lock = JSON.parse(await readFile(new URL("../package-lock.json", import.meta.url), "utf8"));

test("插件包和锁文件的版本一致", () => {
  assert.equal(manifest.version, lock.version);
  assert.equal(lock.packages[""].version, manifest.version);
});

test("插件管理器可读取中英文名称、说明、详情及图标", async () => {
  assert.ok(manifest.files.includes(manifest.icon.slice(2)));
  assert.equal(manifest.exports["./locale/*.json"], "./locale/*.json");
  for (const language of ["en", "zh"]) {
    const file = "locale/" + language + ".json";
    const { meta } = JSON.parse(await readFile(new URL("../" + file, import.meta.url), "utf8"));
    assert.ok(meta.title && meta.description);
    assert.ok(manifest.files.includes(file) && manifest.files.includes(meta.detail));
    assert.ok((await readFile(new URL("../" + meta.detail, import.meta.url), "utf8")).trim());
  }
});
