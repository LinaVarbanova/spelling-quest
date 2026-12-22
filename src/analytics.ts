import type { Quest } from "./game";

// No endpoint by default. Local test collectors are only allowed during development.
function endpoint(value?: string) {
  if (!value) return "";
  try {
    const u = new URL(value);
    if (
      u.username ||
      u.password ||
      u.search ||
      u.hash ||
      u.pathname !== "/count"
    )
      return "";
    if (
      u.protocol === "https:" ||
      (import.meta.env.DEV &&
        u.protocol === "http:" &&
        u.hostname === "127.0.0.1")
    )
      return u.href;
  } catch {
    /* Fail closed. */
  }
  return "";
}
export const collector = endpoint(import.meta.env.VITE_COUNTER_URL);
const dayKey = "spelling-quest:counter-day";
export function counters(url: string) {
  let enabled = false;
  function send(payload: unknown) {
    if (!enabled || !url) return;
    try {
      void fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        cache: "no-store",
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* Counting never blocks play. */
    }
  }
  return {
    enable(on: boolean) {
      enabled = on && !!url;
      if (!on)
        try {
          localStorage.removeItem(dayKey);
        } catch {
          /* No local storage. */
        }
    },
    answer(mode: "typed" | "spoken", correct: boolean, token: boolean) {
      if (!enabled) return;
      let activity = "none";
      try {
        const day = new Date().toISOString().slice(0, 10);
        const previous = localStorage.getItem(dayKey);
        if (previous !== day) {
          localStorage.setItem(dayKey, day);
          activity = previous && previous < day ? "return" : "first";
        }
      } catch {
        /* Skip the daily count when deduplication is unavailable. */
      }
      send(["answer", mode, correct, token, activity]);
    },
    start(q: Quest) {
      send(["start", q.id.includes("-") ? q.world : "practice"]);
    },
    finish(q: Quest, won: boolean, token: boolean) {
      send(["finish", q.id.includes("-") ? q.world : "practice", won, token]);
    },
    purchase(id: string) {
      send(["buy", id]);
    },
  };
}
export const counts = counters(collector);
