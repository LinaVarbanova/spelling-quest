import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createServer } from "vite";
import { chromium, expect } from "@playwright/test";
import { counterServer } from "./http.mjs";
import { openStore } from "./store.mjs";

test(
  "opt-in play reaches private daily totals and the offline report",
  { timeout: 90000 },
  async (t) => {
    const home = mkdtempSync(join(tmpdir(), "quest-qa-"));
    const db = openStore(false, home);
    const origin = "http://127.0.0.1:4398";
    const api = counterServer(db, origin);
    let app, browser;
    t.after(async () => {
      await browser?.close();
      await app?.close();
      api.close();
      api.closeAllConnections();
      db.close();
      rmSync(home, { recursive: true, force: true });
    });
    api.listen(0, "127.0.0.1");
    await once(api, "listening");
    const endpoint = "http://127.0.0.1:" + api.address().port + "/count";
    for (const [method, source, body, status] of [
      ["GET", origin, undefined, 400],
      ["POST", "https://example.invalid", "[]", 403],
      ["POST", origin, "x".repeat(129), 413],
      [
        "POST",
        origin,
        '["answer","typed",true,false,"first","unexpected"]',
        400,
      ],
    ]) {
      const res = await globalThis.fetch(endpoint, {
        method,
        headers: { Origin: source, "Content-Type": "application/json" },
        body,
      });
      assert.equal(res.status, status);
    }
    assert.equal(db.read().length, 0);
    process.env.VITE_COUNTER_URL = endpoint;
    app = await createServer({
      base: "/spelling-quest/",
      server: { host: "127.0.0.1", port: 4398, strictPort: true },
    });
    await app.listen();
    browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
    });
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const click = (name) =>
      page.getByRole("button", { name }).first().click({ timeout: 10000 });
    const sent = [];
    page.on("request", (r) => {
      if (r.url() === endpoint && r.method() === "POST") sent.push(r);
    });
    await page.goto(origin + "/spelling-quest/");
    async function play() {
      await click("Word Vault");
      await click("Practise");
      await page.locator("#spelling").fill("body");
      await click("Cast spell");
      await click("See your journey");
      await page.locator(".haul").waitFor();
    }
    await play();
    assert.equal(sent.length, 0);
    await click("Audio settings");
    const opt = page.getByLabel(/Share play statistics/);
    await opt.check();
    await play();
    await play();
    await click("Audio settings");
    await opt.uncheck();
    await play();
    assert.equal(sent.length, 6);
    for (const r of sent) {
      const headers = await r.allHeaders();
      assert.ok(!headers.referer && !headers.cookie);
      assert.equal((await r.response()).status(), 204);
    }
    assert.deepEqual(
      Object.fromEntries(db.read().map((r) => [r.metric, r.n])),
      {
        active: 1,
        correct: 2,
        typed: 2,
        "start.practice": 2,
        "won.practice": 2,
      },
    );
    execFileSync(process.execPath, ["analytics/report.mjs"], {
      env: { ...process.env, HOME: home, USERPROFILE: home },
    });
    await page.goto(
      pathToFileURL(join(home, ".spelling-quest-counters", "report.html")).href,
    );
    await expect(page.locator("#attempts")).toHaveText("2 correct · 0 missed");
    for (const n of [7, 90, 30]) {
      await click(n + " days");
      assert.equal(await page.locator(".bar").count(), n);
      await expect(page.locator("#readout")).toContainText("1 active");
    }
  },
);
