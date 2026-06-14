/* ============================================================
   Ristorante Teff - chat endpoint (Vercel serverless function)
   POST /api/chat  { messages:[{role,text}], lang }  ->  { reply }
   The Gemini key stays here on the server, never in the browser.
   ============================================================ */

import { getReply } from "../lib/gemini.mjs";

function readBody(req) {
  return new Promise(function (resolve) {
    if (req.body) { resolve(req.body); return; }
    var raw = "";
    req.on("data", function (c) { raw += c; });
    req.on("end", function () { try { resolve(JSON.parse(raw || "{}")); } catch (e) { resolve({}); } });
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }
  try {
    var body = await readBody(req);
    if (typeof body === "string") body = JSON.parse(body);
    var result = await getReply({ messages: body.messages || [], lang: body.lang || "it" });
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(result));
  } catch (e) {
    res.statusCode = e && e.code === "NO_KEY" ? 501 : 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: String((e && e.message) || e) }));
  }
}
