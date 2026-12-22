import { counterServer } from "./http.mjs";
import { setInterval } from "node:timers";
import { openStore } from "./store.mjs";
const test = process.argv.includes("--test-only");
const origin = test
  ? "http://127.0.0.1:4398"
  : "https://linavarbanova.github.io";
process.umask(0o077);
const store = openStore(test);
setInterval(store.prune, 3600000).unref();
const server = counterServer(store, origin);
server.listen(4399, "127.0.0.1", () =>
  console.log(
    test
      ? "Test collector ready (memory only)"
      : "Local write-only collector ready",
  ),
);
