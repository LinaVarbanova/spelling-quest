import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import items from "./items.json" with { type: "json" };
const realms = [0, 1, 2, 3, 4, 5, "practice"];
// Convert the complete, closed message vocabulary into independent totals.
// Raw requests and combinations of dimensions are never stored.
export function metrics(msg) {
  if (!Array.isArray(msg)) return;
  const [event, a, b, c, d] = msg;
  if (
    event === "answer" &&
    msg.length === 5 &&
    ["typed", "spoken"].includes(a) &&
    typeof b === "boolean" &&
    typeof c === "boolean" &&
    (b || !c) &&
    ["none", "first", "return"].includes(d)
  )
    return {
      [a]: 1,
      ...(b ? { correct: 1 } : {}),
      ...(c ? { earned: 1 } : {}),
      ...(d !== "none" ? { active: 1 } : {}),
      ...(d === "return" ? { returning: 1 } : {}),
    };
  if (event === "start" && msg.length === 2 && realms.includes(a))
    return { ["start." + a]: 1 };
  if (
    event === "finish" &&
    msg.length === 4 &&
    realms.includes(a) &&
    typeof b === "boolean" &&
    typeof c === "boolean" &&
    (b || !c)
  )
    return { [(b ? "won." : "lost.") + a]: 1, ...(c ? { earned: 1 } : {}) };
  if (
    event === "buy" &&
    msg.length === 2 &&
    typeof a === "string" &&
    Object.hasOwn(items, a)
  )
    return { ["buy." + a]: 1, spent: items[a].price };
}
export function openStore(memory = false, home = homedir()) {
  let path = ":memory:";
  if (!memory) {
    const dir = join(home, ".spelling-quest-counters");
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    path = join(dir, "daily.sqlite");
  }
  const db = new DatabaseSync(path);
  db.exec(
    "PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS totals(day TEXT, metric TEXT, n INTEGER NOT NULL, PRIMARY KEY(day,metric)) WITHOUT ROWID",
  );
  const prune = () =>
    db.exec("DELETE FROM totals WHERE day < date('now','-89 days')");
  prune();
  const upsert = db.prepare(
    "INSERT INTO totals VALUES(date('now'),?,?) ON CONFLICT(day,metric) DO UPDATE SET n=n+excluded.n",
  );
  return {
    prune,
    close: () => db.close(),
    read: () =>
      db.prepare("SELECT day,metric,n FROM totals ORDER BY day").all(),
    add(msg) {
      const increments = metrics(msg);
      if (!increments) return false;
      db.exec("BEGIN IMMEDIATE");
      try {
        for (const [key, n] of Object.entries(increments)) upsert.run(key, n);
        db.exec("COMMIT");
        return true;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
