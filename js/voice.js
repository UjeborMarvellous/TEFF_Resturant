/* ============================================================
   Ristorante Teff - Voice + shared reservation flow
   Browser-native Web Speech API. Pure logic + speech primitives;
   DOM orchestration lives in main.js. No backend: a prototype
   that collects a reservation client-side only.
   ============================================================ */
(function () {
  "use strict";

  var TTS = "speechSynthesis" in window;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var STT = !!SR;

  function locale() { return (window.TeffI18N && window.TeffI18N.locale) || "it-IT"; }
  function lang2() { return locale().slice(0, 2); }
  function T(k) { return window.TeffI18N ? window.TeffI18N.t(k) : k; }

  var LOC = { it: "it-IT", en: "en-US", fr: "fr-FR", de: "de-DE" };
  function localeFor(l) { return LOC[l] || "it-IT"; }

  /* ---------- Text to speech ---------- */
  function speak(text, onend, langCode) {
    if (!TTS || !text) { if (onend) onend(); return null; }
    try { window.speechSynthesis.cancel(); } catch (e) {}
    var lc = langCode || locale();
    var l2 = lc.slice(0, 2).toLowerCase();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lc;
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      var match = vs.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(l2) === 0; })[0];
      if (match) u.voice = match;
    } catch (e) {}
    u.rate = 1; u.pitch = 1;
    var done = false;
    function finish() { if (done) return; done = true; if (onend) onend(); }
    u.onend = finish; u.onerror = finish;
    try { window.speechSynthesis.speak(u); } catch (e) { finish(); }
    return u;
  }
  function cancelSpeak() { if (TTS) { try { window.speechSynthesis.cancel(); } catch (e) {} } }

  /* ---------- Continuous recognizer (for conversation mode) ---------- */
  function createRecognizer(langCode, onFinal, onErr, onEnd) {
    if (!STT) { if (onErr) onErr("unsupported"); return null; }
    var rec = new SR();
    rec.lang = langCode || locale();
    rec.continuous = true;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = function (e) {
      for (var i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) {
          var t = "";
          try { t = e.results[i][0].transcript; } catch (err) {}
          t = (t || "").trim();
          if (t && onFinal) onFinal(t);
        }
      }
    };
    rec.onerror = function (ev) { if (onErr) onErr(ev && ev.error); };
    rec.onend = function () { if (onEnd) onEnd(); };
    try { rec.start(); } catch (e) {}
    return rec;
  }

  /* ---------- Speech to text (single utterance) ---------- */
  function listenOnce(onText, onErr) {
    if (!STT) { if (onErr) onErr("unsupported"); return null; }
    var rec = new SR();
    rec.lang = locale();
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.continuous = false;
    rec.onresult = function (e) {
      var txt = "";
      try { txt = e.results[0][0].transcript; } catch (err) {}
      onText((txt || "").trim());
    };
    rec.onerror = function (e) { if (onErr) onErr(e.error || "error"); };
    try { rec.start(); } catch (e) { if (onErr) onErr("start-failed"); }
    return rec;
  }

  /* ---------- Parsing helpers ---------- */
  var NUMWORDS = {
    "uno": 1, "una": 1, "un": 1, "one": 1, "un ": 1, "une": 1, "ein": 1, "eine": 1, "einen": 1,
    "due": 2, "two": 2, "deux": 2, "zwei": 2,
    "tre": 3, "three": 3, "trois": 3, "drei": 3,
    "quattro": 4, "four": 4, "quatre": 4, "vier": 4,
    "cinque": 5, "five": 5, "cinq": 5, "funf": 5, "fuenf": 5,
    "sei": 6, "six": 6, "sechs": 6,
    "sette": 7, "seven": 7, "sept": 7, "sieben": 7,
    "otto": 8, "eight": 8, "huit": 8, "acht": 8,
    "nove": 9, "nine": 9, "neuf": 9, "neun": 9,
    "dieci": 10, "ten": 10, "dix": 10, "zehn": 10
  };
  var YES = ["si", "yes", "oui", "ja", "ok", "okay", "esatto", "corretto", "certo", "perfetto", "va bene", "confermo", "confirm", "right", "correct", "genau", "richtig", "d'accord", "giusto"];
  var NO = ["no", "non", "nein", "sbagliato", "cambia", "wrong", "change", "falsch", "annulla", "cancel"];

  function strip(t) { return (t || "").toLowerCase().replace(/[.,!?;:]/g, " ").replace(/\s+/g, " ").trim(); }
  function hasAny(t, arr) { var s = " " + strip(t) + " "; for (var i = 0; i < arr.length; i++) { if (s.indexOf(" " + arr[i] + " ") > -1) return true; } return false; }
  function isYes(t) { return hasAny(t, YES); }
  function isNo(t) { return hasAny(t, NO); }
  function detectBookingIntent(t) {
    return hasAny(t, ["prenota", "prenotare", "prenotazione", "book", "booking", "reserve", "reservation", "reserver", "reservation", "reservieren", "tavolo", "table", "tisch"]);
  }

  function parseGuests(t) {
    var m = strip(t).match(/\d+/);
    if (m) { var n = parseInt(m[0], 10); if (n >= 1 && n <= 40) return n; }
    var words = strip(t).split(" ");
    for (var i = 0; i < words.length; i++) { if (NUMWORDS[words[i]] != null) return NUMWORDS[words[i]]; }
    return null;
  }
  function parsePhone(t) {
    var digits = (t || "").replace(/\D/g, "");
    if (digits.length >= 5) return digits;
    return strip(t).length >= 3 ? t.trim() : null;
  }
  function cap(t) {
    return (t || "").trim().replace(/\s+/g, " ").split(" ").map(function (w) {
      return w ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    }).join(" ");
  }
  function fill(tmpl, data) {
    return (tmpl || "").replace(/\{(\w+)\}/g, function (_, k) { return data[k] != null ? data[k] : ""; });
  }

  /* ---------- Shared reservation flow (state machine) ----------
     Drives chat (typed) and voice identically.
     flow.start() -> first prompt string
     flow.input(text) -> { reply, done, data, restarted }
  */
  function createFlow() {
    var order = ["guests", "date", "time", "name", "phone", "confirm"];
    var idx = 0;
    var data = {};

    function promptFor(step) {
      if (step === "confirm") return fill(T("resv.confirm"), data);
      return T("resv.ask_" + step);
    }
    function firstPrompt() { return T("resv.greet") + " " + promptFor("guests"); }

    function start() { idx = 0; data = {}; return firstPrompt(); }

    function input(text) {
      var step = order[idx];

      if (step === "confirm") {
        if (isYes(text)) {
          return { reply: fill(T("resv.done"), data), done: true, data: data };
        }
        if (isNo(text)) {
          idx = 0; data = {};
          return { reply: firstPrompt(), restarted: true };
        }
        return { reply: promptFor("confirm") };
      }

      var val = null;
      if (step === "guests") val = parseGuests(text);
      else if (step === "phone") val = parsePhone(text);
      else if (step === "name") val = text.trim() ? cap(text) : null;
      else val = text.trim() || null; // date, time: keep natural language

      if (val == null) {
        return { reply: T("resv.notunderstood") + " " + promptFor(step) };
      }
      data[step] = val;
      idx++;
      return { reply: promptFor(order[idx]), data: data };
    }

    return { start: start, input: input, get data() { return data; } };
  }

  window.TeffVoice = {
    ttsSupported: TTS,
    sttSupported: STT,
    speak: speak,
    cancelSpeak: cancelSpeak,
    listenOnce: listenOnce,
    createRecognizer: createRecognizer,
    createFlow: createFlow,
    detectBookingIntent: detectBookingIntent,
    locale: locale,
    localeFor: localeFor
  };
})();
