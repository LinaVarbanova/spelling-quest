import { afterEach, expect, it, vi } from "vitest";
import { counters } from "../src/analytics";
import { shopItems } from "../src/shop";
import items from "../analytics/items.json";
import { quests } from "../src/game";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
it("counts nothing by default or without a collector", () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  for (const url of ["", "https://example.invalid/count"]) {
    const c = counters(url);
    if (!url) c.enable(true);
    c.start(quests[0]);
    c.answer("typed", true, false);
    c.finish(quests[0], true, true);
    c.purchase("pet-fox");
  }
  expect(fetch).not.toHaveBeenCalled();
});
it("counts once per UTC day and drops the marker on withdrawal", () => {
  const store = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k),
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-03-01T12:00Z"));
  const fetch = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", fetch);
  const c = counters("https://example.invalid/count");
  c.enable(true);
  c.answer("typed", true, false);
  c.answer("spoken", true, true);
  vi.advanceTimersByTime(86400000);
  c.answer("typed", false, false);
  c.enable(false);
  c.answer("typed", true, false);
  expect(store.size).toBe(0);
  expect(
    fetch.mock.calls.map(([, init]) => JSON.parse(init.body).at(-1)),
  ).toEqual(["first", "none", "return"]);
  expect(fetch.mock.calls[0][1]).toMatchObject({
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
  });
});
it("keeps price and item counters in sync with the game", () => {
  expect(items).toEqual(
    Object.fromEntries(
      shopItems
        .filter((i) => i.price > 0)
        .map(({ id, name, price }) => [id, { name, price }]),
    ),
  );
});
