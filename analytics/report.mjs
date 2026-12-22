import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { openStore } from "./store.mjs";
import items from "./items.json" with { type: "json" };
const demo = process.argv.includes("--demo");
process.umask(0o077);
const rows = {};
const now = new Date();
for (let offset = 89; offset >= 0; offset--) {
  const day = new Date(now.getTime() - offset * 86400000)
    .toISOString()
    .slice(0, 10);
  const row = (rows[day] = {});
  if (!demo) continue;
  // Fixed artificial inputs, never written to the collector.
  const active =
    12 + Math.floor((90 - offset) * 0.3) + [4, 6, 0, 9, 1, 14, 10][offset % 7];
  Object.assign(row, {
    active,
    returning: Math.floor(active * 0.53),
    typed: active * 9,
    spoken: active * 3,
    correct: active * 10,
    earned: active * 3,
  });
  for (const [i, r] of [0, 1, 2, 3, 4, 5, "practice"].entries()) {
    const n = Math.floor(
      active * [0.45, 0.32, 0.26, 0.16, 0.12, 0.08, 0.28][i],
    );
    row["start." + r] = n;
    row["won." + r] = Math.round(
      n * [0.91, 0.85, 0.77, 0.69, 0.65, 0.58, 0.94][i],
    );
    row["lost." + r] = Math.floor((n - row["won." + r]) * 0.6);
  }
  row.spent = 0;
  Object.entries(items).forEach(([id, item], i) => {
    const purchases = Math.floor((active + (offset % 5)) / (20 + i * 5));
    row["buy." + id] = purchases;
    row.spent += purchases * item.price;
  });
}
if (!demo) {
  const store = openStore();
  for (const { day, metric, n } of store.read())
    if (rows[day]) rows[day][metric] = n;
  store.close();
}
const data = JSON.stringify({
  rows,
  demo,
  items,
  generated: now.toISOString(),
}).replaceAll("<", "\\u003c");
const html = readFileSync(
  new URL("./template.html", import.meta.url),
  "utf8",
).replace("/*DATA*/", () => data);
const out = demo
  ? "../Analytics-demo.html"
  : join(homedir(), ".spelling-quest-counters", "report.html");
writeFileSync(out, html, { mode: 0o600 });
console.log(
  demo
    ? "Sample dashboard created"
    : "Private report created in ~/.spelling-quest-counters/report.html",
);
