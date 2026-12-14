import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const natural = (n) => Number.isSafeInteger(n) && n >= 0;
const validDay = (day) => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day)
  && Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day);
const validTask = (task) => task === null || (typeof task?.id === "string" && task.id.length > 0
  && typeof task.title === "string" && typeof task.project === "string");

function validate(batch) {
  if (typeof batch?.id !== "string" || !batch.id || !natural(batch.count) || !natural(batch.ms)
    || !Array.isArray(batch.rows)) throw new TypeError("Invalid focus batch");
  let count = 0;
  let ms = 0;
  for (const row of batch.rows) {
    if (!validDay(row?.day) || !validTask(row.task) || !natural(row.count) || !natural(row.ms)) {
      throw new TypeError("Invalid focus row");
    }
    count += row.count;
    ms += row.ms;
  }
  // 旧版本可能只保留总次数，或累计时长包含已过期的明细。
  if (count > batch.count || ms > batch.ms) throw new TypeError("Invalid focus totals");
}

// 老宿主没有 profileContext，沿用 DSH 启动器的用户目录约定。
export function legacyHome() {
  return process.env.DSH_HOME || join(homedir(), ".dsh");
}

// desktop 和 web 是独立宿主进程。用同一事务提交批次和按日汇总，响应丢失时可原样重试。
export function syncFocusStats(home, batches, now = new Date()) {
  if (!Array.isArray(batches)) throw new TypeError("Expected focus batches");
  batches.forEach(validate);
  const dir = join(home, "storages", "pomodoro");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(join(dir, "stats.sqlite"), { timeout: 1000 });
  try {
    db.exec(`
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS batches (id TEXT PRIMARY KEY, count INTEGER, ms INTEGER);
      CREATE TABLE IF NOT EXISTS daily (
        day TEXT, session TEXT, title TEXT, project TEXT, count INTEGER, ms INTEGER,
        PRIMARY KEY(day, session)
      );
    `);
    const claim = db.prepare("INSERT INTO batches VALUES (?, ?, ?) ON CONFLICT(id) DO NOTHING");
    const add = db.prepare(`
      INSERT INTO daily VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(day, session) DO UPDATE SET
        count = count + excluded.count, ms = ms + excluded.ms,
        title = excluded.title, project = excluded.project
    `);
    for (const batch of batches) {
      if (!claim.run(batch.id, batch.count, batch.ms).changes) continue;
      for (const { day, task, count, ms } of batch.rows) {
        add.run(day, task?.id ?? "", task?.title ?? "", task?.project ?? "", count, ms);
      }
    }
    const first = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 364);
    const day = [first.getFullYear(), first.getMonth() + 1, first.getDate()]
      .map((n) => String(n).padStart(2, "0")).join("-");
    db.prepare("DELETE FROM daily WHERE day < ?").run(day);
    const totals = db.prepare("SELECT coalesce(sum(count),0) AS count, coalesce(sum(ms),0) AS ms FROM batches").get();
    const rows = db.prepare("SELECT * FROM daily ORDER BY day").all()
      .map(({ day, session, title, project, count, ms }) => ({
        day, task: session ? { id: session, title, project } : null, count, ms,
      }));
    db.exec("COMMIT");
    return { ...totals, rows };
  } finally {
    // 关闭连接也会回滚尚未提交的事务。
    db.close();
  }
}
