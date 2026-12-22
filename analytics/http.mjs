import { createServer } from "node:http";
export function counterServer(store, origin) {
  let windowStart = Date.now(),
    requests = 0;
  return createServer(
    { maxHeaderSize: 4096, requestTimeout: 5000, headersTimeout: 5000 },
    (req, res) => {
      const end = (code) => {
        res.writeHead(code);
        res.end();
      };
      res.setHeader("Cache-Control", "no-store");
      if (req.url !== "/count" || req.headers.origin !== origin)
        return end(403);
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "POST");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
      res.setHeader("Access-Control-Max-Age", "600");
      if (req.method === "OPTIONS") return end(204);
      if (
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json"
      )
        return end(400);
      if (Date.now() - windowStart > 60000) {
        windowStart = Date.now();
        requests = 0;
      }
      if (++requests > 3000) return end(429);
      if (!(Number(req.headers["content-length"]) <= 128)) return end(413);
      let body = "";
      req.setEncoding("utf8");
      req.on("error", () => res.destroy());
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        let msg;
        try {
          msg = JSON.parse(body);
        } catch {
          return end(400);
        }
        try {
          end(store.add(msg) ? 204 : 400);
        } catch {
          end(503);
        }
      });
    },
  );
}
