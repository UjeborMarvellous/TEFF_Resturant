/* ============================================================
   Ristorante Teff - local dev server
   Serves the static site AND proxies POST /api/chat to Gemini,
   so you can test the AI assistant locally.

   Run:   GEMINI_API_KEY=your_key node server.mjs
   Then:  http://localhost:8080
   Without a key, /api/chat returns 501 and the chatbot falls
   back to its built-in scripted answers.
   ============================================================ */

import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { getReply } from "./lib/gemini.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env with no dependency, so `node server.mjs` just works.
(function loadEnv() {
  try {
    var txt = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
    txt.split(/\r?\n/).forEach(function (line) {
      if (/^\s*#/.test(line) || !line.trim()) return;
      var m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m) return;
      var k = m[1], v = m[2].trim();
      if ((v[0] === '"' && v.slice(-1) === '"') || (v[0] === "'" && v.slice(-1) === "'")) v = v.slice(1, -1);
      if (!process.env[k]) process.env[k] = v;
    });
  } catch (e) {}
})();

const PORT = process.env.PORT || 8080;
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".svg": "image/svg+xml", ".txt": "text/plain", ".md": "text/markdown", ".json": "application/json", ".ico": "image/x-icon" };

function sendJson(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}

const server = http.createServer(async function (req, res) {
  // chat API
  if (req.url.split("?")[0] === "/api/chat") {
    if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
    let raw = "";
    req.on("data", function (c) { raw += c; });
    req.on("end", async function () {
      try {
        var body = JSON.parse(raw || "{}");
        var result = await getReply({ messages: body.messages || [], lang: body.lang || "it" });
        sendJson(res, 200, result);
      } catch (e) {
        sendJson(res, e && e.code === "NO_KEY" ? 501 : 500, { error: String((e && e.message) || e) });
      }
    });
    return;
  }

  // static files
  var f = decodeURIComponent(req.url.split("?")[0]);
  if (f === "/") f = "/index.html";
  var fp = path.join(__dirname, f);
  if (!fp.startsWith(__dirname)) { res.writeHead(403); res.end("Forbidden"); return; }
  fs.readFile(fp, function (err, data) {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(fp)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, function () {
  console.log("Teff site on http://localhost:" + PORT + (process.env.GEMINI_API_KEY ? "  (AI: on)" : "  (AI: off, scripted fallback)"));
});
