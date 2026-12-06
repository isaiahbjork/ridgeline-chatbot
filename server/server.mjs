// Ridgeline chat server: serves the widget, the page and the /api/chat endpoint.
// The Anthropic key is read ONLY from the ANTHROPIC_API_KEY environment variable and
// never leaves the server. Without it, a local mock of the Messages API is started.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, "..");
const PORT = Number(process.env.PORT || 8790);
const ORIGINS = (process.env.ALLOWED_ORIGINS || "*").split(",").map((s) => s.trim());

let mode = "live";
if (!process.env.ANTHROPIC_API_KEY) {
  const { startMock } = await import("./mock-anthropic.mjs");
  await startMock(8788);
  process.env.ANTHROPIC_BASE_URL = "http://127.0.0.1:8788";
  process.env.ANTHROPIC_API_KEY = "mock-local-no-key"; // placeholder for the local mock only
  mode = "mock";
}
const { chat } = await import("./agent.mjs");

const STATIC = {
  "/": [path.join(ROOT, "site", "index.html"), "text/html; charset=utf-8"],
  "/widget.js": [path.join(ROOT, "widget", "widget.js"), "text/javascript; charset=utf-8"],
  "/scripted.js": [path.join(ROOT, "widget", "scripted.js"), "text/javascript; charset=utf-8"],   // the page's test bench
  "/tests/scripted.json": [path.join(ROOT, "tests", "scripted.json"), "application/json; charset=utf-8"],
};
const hits = new Map(); // ip -> [timestamps], simple rate limit: 20 messages / 10 min
function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 600000);
  list.push(now); hits.set(ip, list);
  return list.length > 20;
}

http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  const allow = ORIGINS.includes("*") ? "*" : ORIGINS.includes(origin) ? origin : "";
  if (allow) res.setHeader("access-control-allow-origin", allow);
  res.setHeader("access-control-allow-headers", "content-type");
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }

  const url = new URL(req.url, "http://x");
  if (req.method === "GET" && STATIC[url.pathname]) {
    const [file, type] = STATIC[url.pathname];
    res.writeHead(200, { "content-type": type, "cache-control": "no-cache" });
    return fs.createReadStream(file).pipe(res);
  }
  if (req.method === "GET" && url.pathname.startsWith("/assets/")) {
    const file = path.join(ROOT, "site", path.normalize(url.pathname).replace(/^(\.\.[/\\])+/, ""));
    if (file.startsWith(path.join(ROOT, "site")) && fs.existsSync(file)) {
      const ext = path.extname(file).slice(1);
      res.writeHead(200, { "content-type": { jpg: "image/jpeg", png: "image/png", svg: "image/svg+xml", webp: "image/webp", avif: "image/avif", woff2: "font/woff2", css: "text/css" }[ext] || "application/octet-stream" });
      return fs.createReadStream(file).pipe(res);
    }
  }
  if (req.method === "GET" && url.pathname === "/api/health") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ ok: true, mode }));
  }
  if (req.method === "POST" && url.pathname === "/api/chat") {
    if (limited(req.socket.remoteAddress)) { res.writeHead(429); return res.end(); }
    let raw = "";
    req.on("data", (c) => { raw += c; if (raw.length > 50000) req.destroy(); });
    req.on("end", async () => {
      try {
        const { messages } = JSON.parse(raw);
        if (!Array.isArray(messages) || !messages.length || messages.at(-1).role !== "user") throw new Error("bad request");
        const out = await chat(messages);
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify(out));
      } catch (e) {
        console.error("chat error:", e.message);
        res.writeHead(500, { "content-type": "application/json" });
        res.end(JSON.stringify({ reply: "Sorry, I hit a snag. You can reach us any time at (614) 555-0142.", error: true }));
      }
    });
    return;
  }
  res.writeHead(404); res.end();
}).listen(PORT, () => console.log(`ridgeline chat on http://localhost:${PORT} (${mode} mode)`));
