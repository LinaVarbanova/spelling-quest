import test from "node:test";
import assert from "node:assert/strict";
import { openStore, metrics } from "./store.mjs";
test("no arbitrary strings, identifiers, answers or invalid amounts", () => {
  for (const bad of [
    ["answer", "typed", true, true, "first", "secret"],
    ["answer", "typed", false, true, "none"],
    ["answer", "spoken", true, false, "identifier"],
    ["buy", "__proto__"],
    ["buy", "pet-fox", 8],
    ["start", 6],
    ["finish", "0", true, false],
    { event: "answer" },
    null,
  ])
    assert.equal(metrics(bad), undefined);
});
test("only counter totals are retained", () => {
  const db = openStore(true);
  try {
    for (const msg of [
      ["answer", "typed", true, false, "first"],
      ["answer", "typed", true, true, "none"],
      ["answer", "spoken", false, false, "return"],
      ["start", 1],
      ["finish", 1, true, true],
      ["buy", "pet-fox"],
    ])
      assert.ok(db.add(msg));
    assert.equal(db.add(["answer", "typed", "private"]), false);
    const rows = db.read();
    for (const r of rows)
      assert.deepEqual(Object.keys(r), ["day", "metric", "n"]);
    assert.deepEqual(Object.fromEntries(rows.map((r) => [r.metric, r.n])), {
      active: 2,
      returning: 1,
      correct: 2,
      typed: 2,
      spoken: 1,
      earned: 2,
      "start.1": 1,
      "won.1": 1,
      "buy.pet-fox": 1,
      spent: 8,
    });
  } finally {
    db.close();
  }
});
