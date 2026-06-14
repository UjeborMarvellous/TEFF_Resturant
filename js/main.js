/* ============================================================
   Ristorante Teff - motion, scrollytelling, voice & chat
   Light system: no WebGL. GSAP + Lenis carry the page.
   ============================================================ */

(function () {
  "use strict";

  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none)").matches;
  var isSmall = window.matchMedia("(max-width: 820px)").matches;
  var hasGSAP = typeof window.gsap !== "undefined";
  var hasST = hasGSAP && typeof window.ScrollTrigger !== "undefined";
  var V = window.TeffVoice;

  if (hasST) gsap.registerPlugin(ScrollTrigger);
  var T = function (k) { return window.TeffI18N ? window.TeffI18N.t(k) : k; };

  /* ---------- Smooth scroll ---------- */
  var lenis = null;
  if (!prefersReduced && !isTouch && typeof window.Lenis !== "undefined" && hasST) {
    document.documentElement.style.scrollBehavior = "auto";
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1.0 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Scroll choreography ---------- */
  if (hasGSAP && !prefersReduced) {
    var heroLines = document.querySelectorAll(".hero-title .line > span");
    gsap.set(heroLines, { yPercent: 110 });
    gsap.set(".hero .reveal", { autoAlpha: 0, y: 26 });
    gsap.set(".site-header", { autoAlpha: 0, y: -16 });
    gsap.set(".hero-stage", { autoAlpha: 0, scale: 0.92 });
    gsap.set(".scroll-cue", { autoAlpha: 0 });

    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(heroLines, { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.2)
      .to(".hero .reveal", { autoAlpha: 1, y: 0, duration: 1.0, stagger: 0.1 }, 0.6)
      .to(".hero-stage", { autoAlpha: 1, scale: 1, duration: 1.3 }, 0.5)
      .to(".site-header", { autoAlpha: 1, y: 0, duration: 0.9 }, 0.9)
      .to(".scroll-cue", { autoAlpha: 1, duration: 0.9 }, 1.2);

    if (hasST) {
      gsap.fromTo(".hero-copy", { yPercent: 0, autoAlpha: 1 },
        { yPercent: -12, autoAlpha: 0.2, ease: "none", immediateRender: false,
          scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 } });

      document.querySelectorAll("main .line > span").forEach(function (span) {
        if (span.closest(".hero")) return;
        gsap.fromTo(span, { yPercent: 110 }, {
          yPercent: 0, duration: 1.3, ease: "expo.out",
          scrollTrigger: { trigger: span.closest(".line"), start: "top 88%" }
        });
      });

      document.querySelectorAll("main .reveal").forEach(function (el) {
        if (el.closest(".hero")) return;
        gsap.fromTo(el, { autoAlpha: 0, y: 28 }, {
          autoAlpha: 1, y: 0, duration: 1.0, ease: "quart.out",
          scrollTrigger: { trigger: el, start: "top 88%" }
        });
      });

      document.querySelectorAll(".reveal-img").forEach(function (fig) {
        gsap.fromTo(fig, { clipPath: "inset(0 0 100% 0)" }, {
          clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "expo.out",
          scrollTrigger: { trigger: fig, start: "top 86%" }
        });
      });

      setupStoria();

      document.querySelectorAll(".menu-panel").forEach(function (panel) {
        gsap.fromTo(panel.querySelectorAll(".dish"), { autoAlpha: 0, y: 18 }, {
          autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06, ease: "quart.out",
          scrollTrigger: { trigger: "#menu .menu-panels", start: "top 82%" }
        });
      });

      var parallaxImg = document.querySelector("[data-parallax]");
      if (parallaxImg) {
        gsap.fromTo(parallaxImg, { yPercent: -6 }, {
          yPercent: 6, ease: "none",
          scrollTrigger: { trigger: ".firma-band", start: "top bottom", end: "bottom top", scrub: true }
        });
      }
    }

    setupHeroFloat();
  } else {
    document.querySelectorAll(".reveal, .reveal-img, .hero-stage").forEach(function (el) { el.style.opacity = "1"; });
    var st = document.querySelector(".storia");
    if (st) st.classList.add("no-pin");
    document.querySelectorAll(".pillar").forEach(function (f) { f.classList.add("is-active"); });
  }

  /* ---------- Hero food float + pointer parallax ---------- */
  function setupHeroFloat() {
    var plate = document.querySelector(".dish-plate");
    var items = Array.prototype.slice.call(document.querySelectorAll(".orbit-item"));
    var sticker = document.querySelector(".hero-sticker");
    if (plate) gsap.to(plate, { y: -10, duration: 3.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    items.forEach(function (it, i) {
      gsap.to(it, { y: (i % 2 ? 12 : -14), duration: 2.8 + i * 0.5, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.2 });
    });
    if (sticker) gsap.to(sticker, { rotation: -2, y: -6, duration: 3.6, ease: "sine.inOut", yoyo: true, repeat: -1 });

    if (!isTouch) {
      var stage = document.querySelector(".hero-stage");
      if (!stage) return;
      stage.addEventListener("mousemove", function (e) {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        if (plate) gsap.to(plate, { x: dx * 14, rotationY: dx * 6, duration: 0.6, overwrite: "auto" });
        items.forEach(function (it, i) { gsap.to(it, { x: dx * (24 + i * 8), duration: 0.6, overwrite: "auto" }); });
      });
      stage.addEventListener("mouseleave", function () {
        if (plate) gsap.to(plate, { x: 0, rotationY: 0, duration: 0.8 });
        items.forEach(function (it) { gsap.to(it, { x: 0, duration: 0.8 }); });
      });
    }
  }

  /* ---------- La Storia pinned (three pillars) ---------- */
  function setupStoria() {
    var storia = document.querySelector(".storia");
    if (!storia) return;
    var stage = storia.querySelector(".storia-stage");
    var imgA = stage.querySelector(".s-img-a");
    var imgB = stage.querySelector(".s-img-b");
    var pLayers = Array.prototype.slice.call(stage.querySelectorAll(".s-pillar"));
    var pRows = Array.prototype.slice.call(storia.querySelectorAll(".pillar"));

    if (isSmall) {
      storia.classList.add("no-pin");
      pRows.forEach(function (r) { r.classList.add("is-active"); });
      return;
    }

    function setPhase(p) {
      var inPillars = p >= 0.4;
      imgA.classList.toggle("is-active", !inPillars);
      imgB.classList.toggle("is-active", p >= 0.2 && !inPillars);
      var pi = -1;
      if (inPillars) pi = Math.min(2, Math.floor((p - 0.4) / ((1 - 0.4) / 3)));
      pLayers.forEach(function (l, i) { l.classList.toggle("is-active", i === pi); });
      pRows.forEach(function (r, i) { r.classList.toggle("is-active", i === pi); });
    }
    setPhase(0);

    ScrollTrigger.create({
      trigger: storia, start: "top top", end: "+=" + Math.round(window.innerHeight * 3),
      pin: ".storia-pin", pinSpacing: true, scrub: 0.4,
      onUpdate: function (self) { setPhase(self.progress); },
      onRefreshInit: function () { setPhase(0); }
    });
  }

  /* ---------- Header state ---------- */
  var header = document.querySelector(".site-header");
  function onScrollHeader() { header.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");
  mobileNav.removeAttribute("hidden");
  function navOpen() { return mobileNav.classList.contains("open"); }
  function closeNav() { toggle.setAttribute("aria-expanded", "false"); mobileNav.classList.remove("open"); document.body.style.overflow = ""; }
  function openNav() {
    toggle.setAttribute("aria-expanded", "true"); mobileNav.classList.add("open"); document.body.style.overflow = "hidden";
    if (hasGSAP && !prefersReduced) gsap.fromTo(mobileNav.querySelectorAll("a, .btn, .lang-row"), { autoAlpha: 0, x: 30 }, { autoAlpha: 1, x: 0, duration: 0.55, stagger: 0.06, delay: 0.14, ease: "expo.out" });
  }
  toggle.addEventListener("click", function () { navOpen() ? closeNav() : openNav(); });
  mobileNav.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeNav); });
  mobileNav.addEventListener("click", function (e) { if (e.target === mobileNav) closeNav(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && navOpen()) closeNav(); });

  /* ---------- Generic tablist with sliding ink ---------- */
  function setupTabs(listSel, opts) {
    var tablist = document.querySelector(listSel);
    if (!tablist) return null;
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll("[role='tab']"));
    var ink = tablist.querySelector(opts.inkSel);
    function positionInk(tab) { if (!ink || !tab) return; ink.style.left = tab.offsetLeft + "px"; ink.style.width = tab.offsetWidth + "px"; }
    function currentTab() { return tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0]; }
    function selectTab(tab) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) {
          if (selected) {
            panel.hidden = false;
            if (hasGSAP && !prefersReduced) gsap.fromTo(panel, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "quart.out" });
          } else { panel.hidden = true; }
        }
      });
      positionInk(tab);
      if (opts.onSelect) opts.onSelect(tab);
    }
    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () { selectTab(tab); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(idx + 1) % tabs.length];
        if (e.key === "ArrowLeft") next = tabs[(idx - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); next.focus(); selectTab(next); }
      });
    });
    positionInk(tabs[0]);
    window.addEventListener("resize", function () { positionInk(currentTab()); });
    return { selectById: function (id) { var t = tabs.filter(function (x) { return x.id === id; })[0]; if (t) selectTab(t); }, reposition: function () { positionInk(currentTab()); } };
  }

  var menuTabs = setupTabs(".menu-tabs", { inkSel: ".tab-ink" });
  var resvTabs = setupTabs(".resv-tabs", { inkSel: ".rtab-ink" });

  /* ---------- Reservation hub ---------- */
  var resvTabsEl = document.querySelector(".resv-tabs");
  var resvPanels = Array.prototype.slice.call(document.querySelectorAll(".resv-panel"));
  var bookingForm = document.querySelector(".booking-form");
  var bookingSuccess = document.querySelector(".booking-success");
  var bookingSummary = document.querySelector(".booking-summary");

  function openReservation(which) {
    resetReservationView();
    if (resvTabs) resvTabs.selectById("rtab-" + (which || "form"));
    var target = document.getElementById("prenota");
    if (lenis && target) lenis.scrollTo(target, { offset: -90, duration: 1.2 });
    else if (target) target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
    setTimeout(function () { if (resvTabs) resvTabs.reposition(); if (hasST) ScrollTrigger.refresh(); }, 600);
  }
  function resetReservationView() {
    if (bookingSuccess) bookingSuccess.hidden = true;
    if (bookingSummary) { bookingSummary.hidden = true; bookingSummary.textContent = ""; }
    if (resvTabsEl) resvTabsEl.style.display = "";
    resvPanels.forEach(function (p) {
      var tab = document.getElementById(p.getAttribute("aria-labelledby"));
      p.hidden = !(tab && tab.getAttribute("aria-selected") === "true");
    });
  }
  function showReservationSuccess(data) {
    if (!bookingSuccess) return;
    resvPanels.forEach(function (p) { p.hidden = true; });
    if (resvTabsEl) resvTabsEl.style.display = "none";
    if (bookingSummary && data) {
      var parts = [];
      if (data.guests) parts.push(data.guests + "p");
      if (data.date) parts.push(data.date);
      if (data.time) parts.push(data.time);
      if (data.name) parts.push(data.name);
      if (data.phone) parts.push(data.phone);
      bookingSummary.textContent = parts.join("  ·  ");
      bookingSummary.hidden = parts.length === 0;
    }
    bookingSuccess.hidden = false;
    if (hasGSAP && !prefersReduced) gsap.fromTo(bookingSuccess, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "quart.out" });
  }

  document.querySelectorAll("[data-open-reservation]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); openReservation("form"); if (navOpen()) closeNav(); });
  });
  if (bookingForm) {
    bookingForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!bookingForm.checkValidity()) { bookingForm.reportValidity(); return; }
      var fd = new FormData(bookingForm);
      showReservationSuccess({ guests: fd.get("guests"), date: fd.get("date"), time: fd.get("time"), name: fd.get("name"), phone: fd.get("phone") });
    });
  }
  var resetBtn = document.querySelector(".booking-reset");
  if (resetBtn) resetBtn.addEventListener("click", function () {
    if (bookingForm) bookingForm.reset();
    resetReservationView();
    if (resvTabs) resvTabs.selectById("rtab-form");
  });

  /* ---------- Voice: hero play button + voice reservation ---------- */
  var voiceBtn = document.querySelector(".voice-play");
  var voiceStatus = document.querySelector("[data-voice-status]");
  var voiceLog = document.querySelector(".resv-voice-log");
  var voiceStartBtn = document.querySelector("[data-voice-reserve]");
  var voiceSession = { active: false, rec: null };

  function setVoiceState(state) {
    if (voiceBtn) {
      voiceBtn.classList.toggle("is-speaking", state === "speaking");
      voiceBtn.classList.toggle("is-listening", state === "listening");
    }
    if (voiceStatus) {
      voiceStatus.textContent = state === "speaking" ? T("voice.speaking")
        : state === "listening" ? T("voice.listening") : T("voice.tap");
    }
  }
  function vlog(role, text) {
    if (!voiceLog) return;
    var el = document.createElement("div");
    el.className = "vlog " + role;
    el.textContent = text;
    voiceLog.appendChild(el);
    voiceLog.scrollTop = voiceLog.scrollHeight;
  }
  function stopVoice() {
    voiceSession.active = false;
    if (voiceSession.rec) { try { voiceSession.rec.abort(); } catch (e) {} voiceSession.rec = null; }
    if (V) V.cancelSpeak();
    setVoiceState("idle");
  }

  function runVoiceReservation(sink) {
    if (!V || !V.sttSupported) {
      sink.log("bot", T("voice.unsupported"));
      if (V && V.ttsSupported) V.speak(T("voice.unsupported"));
      return;
    }
    voiceSession.active = true;
    var flow = V.createFlow();
    var first = flow.start();
    sink.log("bot", first);
    sink.state("speaking");
    V.speak(first, function () { if (voiceSession.active) ask(); });

    function ask() {
      sink.state("listening");
      voiceSession.rec = V.listenOnce(function (text) {
        if (!voiceSession.active) return;
        sink.log("user", text);
        var r = flow.input(text);
        sink.log("bot", r.reply);
        sink.state("speaking");
        V.speak(r.reply, function () {
          if (!voiceSession.active) return;
          if (r.done) { voiceSession.active = false; sink.state("idle"); if (r.data) showReservationSuccess(r.data); }
          else { ask(); }
        });
      }, function () {
        if (!voiceSession.active) return;
        voiceSession.active = false; sink.state("idle");
        sink.log("bot", T("resv.notunderstood"));
      });
    }
  }

  var orbSink = { log: vlog, state: setVoiceState };

  function speakPitchThenMaybeBook() {
    if (!V || !V.ttsSupported) { if (voiceStatus) voiceStatus.textContent = T("voice.unsupported"); return; }
    voiceSession.active = true;
    setVoiceState("speaking");
    V.speak(T("voice.pitch"), function () {
      if (!voiceSession.active) return;
      if (!V.sttSupported) { stopVoice(); return; }
      setVoiceState("listening");
      voiceSession.rec = V.listenOnce(function (text) {
        if (!voiceSession.active) return;
        if (V.detectBookingIntent(text)) { openReservation("voice"); runVoiceReservation(orbSink); }
        else { stopVoice(); }
      }, function () { stopVoice(); });
    });
  }

  if (voiceBtn) voiceBtn.addEventListener("click", function () { voiceSession.active ? stopVoice() : speakPitchThenMaybeBook(); });
  if (voiceStartBtn) voiceStartBtn.addEventListener("click", function () {
    if (voiceSession.active) { stopVoice(); return; }
    if (voiceLog) voiceLog.innerHTML = "";
    runVoiceReservation(orbSink);
  });

  /* ---------- Chatbot (chat + voice modes) ---------- */
  (function chatbot() {
    var root = document.getElementById("chat");
    if (!root) return;
    var launch = root.querySelector(".chat-launch");
    var panel = document.getElementById("chat-panel");
    var log = root.querySelector(".chat-log");
    var form = root.querySelector(".chat-input");
    var input = form.querySelector("input");
    var modeTabs = Array.prototype.slice.call(root.querySelectorAll(".chat-mode"));
    var greeted = false, mode = "chat", reserving = null, chatRec = null;
    var aiEnabled = true, history = [];
    root.setAttribute("data-mode", "chat");

    var INTENTS = [
      { key: "chat.a_hours", words: ["orari", "ora", "apert", "open", "hour", "horaire", "ouvert", "offnung", "zeit", "geoffnet"] },
      { key: "chat.a_menu", words: ["menu", "menù", "carta", "piatt", "dish", "plat", "gericht", "karte", "mangia", "eat", "food", "essen", "manger", "doro", "tibs", "kitfo", "injera"] },
      { key: "chat.a_coffee", words: ["caffe", "caffè", "coffee", "buna", "cafe", "kaffee", "espresso"] },
      { key: "chat.a_vegan", words: ["vegan", "vegano", "vegetar", "vegetal", "beyaynetu", "shiro", "misir", "senza carne", "plant"] },
      { key: "chat.a_where", words: ["dove", "where", "indiriz", "address", "adresse", "wo ", "via ", "piazza", "stamira", "map", "arriv", "find", "trouv", "weg", "komme"] }
    ];

    function addMsg(text, who) { var el = document.createElement("div"); el.className = "chat-msg " + who; el.textContent = text; log.appendChild(el); log.scrollTop = log.scrollHeight; return el; }
    function typing() { var el = document.createElement("div"); el.className = "chat-typing"; el.innerHTML = "<span></span><span></span><span></span>"; log.appendChild(el); log.scrollTop = log.scrollHeight; return el; }
    function speakIfVoice(text) { if (mode === "voice" && V && V.ttsSupported) V.speak(text); }
    function botSay(text, after) { var dots = typing(); setTimeout(function () { dots.remove(); addMsg(text, "bot"); speakIfVoice(text); if (after) after(); }, 460 + Math.random() * 340); }
    function answerFor(text) {
      var low = " " + text.toLowerCase() + " ";
      for (var i = 0; i < INTENTS.length; i++) for (var j = 0; j < INTENTS[i].words.length; j++) if (low.indexOf(INTENTS[i].words[j]) > -1) return T(INTENTS[i].key);
      return T("chat.a_default");
    }
    function startChatReservation() { reserving = V ? V.createFlow() : null; if (!reserving) { botSay(T("chat.a_book")); return; } botSay(reserving.start()); }

    // Calls the Gemini-backed endpoint; resolves null on any failure so we fall back to scripted answers.
    // Resolves { reply, action } where action may be a completed reservation the model booked via its tool.
    function aiReply(text, lang) {
      if (!aiEnabled) return Promise.resolve(null);
      history.push({ role: "user", text: text });
      return fetch("api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12), lang: lang || (window.TeffI18N ? window.TeffI18N.current : "it") })
      }).then(function (res) {
        if (res.status === 404 || res.status === 501) { aiEnabled = false; throw 0; }
        if (!res.ok) throw 0;
        return res.json();
      }).then(function (d) {
        if (d && d.reply) history.push({ role: "model", text: d.reply });
        return d || null;
      }).catch(function () { return null; });
    }
    function askBot(text) {
      var dots = typing();
      aiReply(text).then(function (d) {
        dots.remove();
        if (d && d.reply) {
          addMsg(d.reply, "bot"); speakIfVoice(d.reply);
          if (d.action && d.action.type === "reservation" && d.action.data) showReservationSuccess(d.action.data);
          return;
        }
        // AI unavailable: deterministic fallback (scripted answer, or the guided booking flow)
        if (V && V.detectBookingIntent(text)) { startChatReservation(); return; }
        var a = answerFor(text); addMsg(a, "bot"); speakIfVoice(a);
      });
    }

    function handleUser(text) {
      if (!text.trim()) return;
      addMsg(text, "user");
      if (reserving) { var r = reserving.input(text); botSay(r.reply, function () { if (r.done) { if (r.data) showReservationSuccess(r.data); reserving = null; } }); return; }
      askBot(text);
    }
    function open() {
      root.classList.add("open"); panel.hidden = false; launch.setAttribute("aria-expanded", "true");
      if (!greeted) { greeted = true; botSay(T("chat.greeting")); }
      setTimeout(function () { if (mode === "chat") input.focus(); }, 200);
    }
    function close() {
      root.classList.remove("open"); panel.hidden = true; launch.setAttribute("aria-expanded", "false");
      if (chatRec) { try { chatRec.abort(); } catch (e) {} chatRec = null; }
      vStop();
    }
    launch.addEventListener("click", function () { root.classList.contains("open") ? close() : open(); });

    modeTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        mode = tab.getAttribute("data-mode");
        root.setAttribute("data-mode", mode);
        modeTabs.forEach(function (t) { t.setAttribute("aria-selected", t === tab ? "true" : "false"); });
        if (mode === "chat") { vStop(); setTimeout(function () { input.focus(); }, 60); }
        else { voiceLang = (window.TeffI18N && window.TeffI18N.current) || voiceLang; setCV("idle"); }
      });
    });

    form.addEventListener("submit", function (e) { e.preventDefault(); handleUser(input.value); input.value = ""; });

    root.querySelectorAll(".chat-quick button").forEach(function (b) {
      var intent = b.getAttribute("data-intent");
      var map = { hours: "chat.a_hours", menu: "chat.a_menu", where: "chat.a_where", coffee: "chat.a_coffee", vegan: "chat.a_vegan" };
      b.addEventListener("click", function () { addMsg(b.textContent, "user"); if (intent === "book") askBot(T("chat.book_seed")); else botSay(T(map[intent])); });
    });

    // header close button
    var chatClose = root.querySelector(".chat-close");
    if (chatClose) chatClose.addEventListener("click", close);

    // full-panel voice mode: continuous conversation, barge-in, two-way language switching
    var cvMic = root.querySelector(".chat-voice-mic");
    var cvStatus = root.querySelector("[data-chatvoice-status]");
    var voiceLang = (window.TeffI18N && window.TeffI18N.current) || "it";
    var vsession = { active: false, rec: null, speaking: false, lastSpoken: "", recLang: null };

    function TT(k, l) { return window.TeffI18N ? window.TeffI18N.t(k, l) : k; }
    function setCV(state) {
      if (cvMic) { cvMic.classList.toggle("is-listening", state === "listening"); cvMic.classList.toggle("is-speaking", state === "speaking" || state === "thinking"); }
      if (!cvStatus) return;
      cvStatus.textContent = state === "speaking" ? TT("voice.speaking", voiceLang)
        : state === "thinking" ? TT("chat.voice_thinking", voiceLang)
        : state === "listening" ? TT("chat.voice_listening", voiceLang)
        : TT("chat.voice_tap", voiceLang);
    }

    function vWords(s) { return (s || "").toLowerCase().replace(/[^a-zÀ-ɏ ]/gi, " ").split(/\s+/).filter(Boolean); }
    function isEcho(a, b) {
      if (!b) return false;
      var wa = vWords(a); if (!wa.length) return false;
      var wb = {}; vWords(b).forEach(function (w) { wb[w] = 1; });
      var hit = 0; wa.forEach(function (w) { if (wb[w]) hit++; });
      return hit / wa.length > 0.6;
    }
    function isEndPhrase(t) { return /\b(basta|fermati|ferma|stop|termina|chiudi|goodbye|bye bye|au revoir|tsch[uü]ss|beenden|that'?s all|that is all)\b/i.test(t); }
    function detectLang(text) {
      var s = " " + text.toLowerCase() + " ";
      if (/\b(in inglese|in english|speak english|parla inglese|english please)\b/.test(s)) return "en";
      if (/\b(in italiano|in italian|parla italiano|italiano per favore)\b/.test(s)) return "it";
      if (/\b(en fran[cç]ais|in francese|parle fran[cç]ais|french please)\b/.test(s)) return "fr";
      if (/\b(auf deutsch|in tedesco|sprich deutsch|german please)\b/.test(s)) return "de";
      var sets = {
        it: ["il", "la", "che", "sono", "vorrei", "grazie", "ciao", "tavolo", "per", "una", "posso", "piatto", "sera", "prenotare", "etiope", "vegano", "quanto"],
        en: ["the", "is", "can", "you", "what", "please", "thanks", "hello", "want", "table", "book", "tonight", "vegan", "menu", "how", "your"],
        fr: ["je", "vous", "bonjour", "merci", "une", "reserver", "table", "menu", "soir", "veux", "plat", "pour"],
        de: ["ich", "sie", "danke", "hallo", "einen", "tisch", "mochte", "heute", "abend", "essen", "was", "fur"]
      };
      var best = null, bestN = 0, k, i, n;
      for (k in sets) { n = 0; for (i = 0; i < sets[k].length; i++) if (s.indexOf(" " + sets[k][i] + " ") > -1) n++; if (n > bestN) { bestN = n; best = k; } }
      return bestN >= 2 ? best : null;
    }

    function vStart() {
      if (!V || !V.sttSupported) { addMsg(T("voice.unsupported"), "bot"); return; }
      vsession.active = true;
      setCV("listening");
      vStartRec();
    }
    function vStartRec() {
      if (!vsession.active) return;
      vsession.recLang = voiceLang;
      vsession.rec = V.createRecognizer(V.localeFor(voiceLang), vOnFinal, vOnErr, vOnEnd);
    }
    function vOnEnd() { if (vsession.active) { try { vStartRec(); } catch (e) {} } }
    function vOnErr(err) {
      if (err === "not-allowed" || err === "service-not-allowed") { vStop(); addMsg(T("voice.unsupported"), "bot"); }
    }
    function vOnFinal(text) {
      if (!vsession.active || !text) return;
      if (vsession.speaking && isEcho(text, vsession.lastSpoken)) return;     // ignore our own TTS echo
      if (vsession.speaking) { V.cancelSpeak(); vsession.speaking = false; }  // barge-in: interrupt while talking
      var nl = detectLang(text);
      if (nl && nl !== voiceLang) voiceLang = nl;                             // two-way language switch
      if (isEndPhrase(text)) { addMsg(text, "user"); var bye = TT("chat.voice_bye", voiceLang); addMsg(bye, "bot"); vSpeak(bye, function () { vStop(); }); return; }
      addMsg(text, "user");
      setCV("thinking");
      askVoice(text);
    }
    function askVoice(text) {
      var dots = typing();
      aiReply(text, voiceLang).then(function (d) {
        dots.remove();
        if (d && d.action && d.action.type === "reservation" && d.action.data) showReservationSuccess(d.action.data);
        var reply = (d && d.reply) ? d.reply : answerFor(text);
        addMsg(reply, "bot");
        vSpeak(reply);
      });
    }
    function vSpeak(text, after) {
      if (!vsession.active) { if (after) after(); return; }
      vsession.speaking = true; vsession.lastSpoken = text; setCV("speaking");
      if (vsession.recLang !== voiceLang && vsession.rec) { try { vsession.rec.stop(); } catch (e) {} } // recognizer picks up new language on next listen
      V.speak(text, function () {
        vsession.speaking = false;
        if (after) after();
        if (vsession.active) setCV("listening");
      }, V.localeFor(voiceLang));
    }
    function vStop() {
      if (!vsession) return;
      vsession.active = false; vsession.speaking = false;
      if (vsession.rec) { try { vsession.rec.stop(); } catch (e) {} vsession.rec = null; }
      if (V) V.cancelSpeak();
      setCV("idle");
    }

    if (cvMic) cvMic.addEventListener("click", function () { vsession.active ? vStop() : vStart(); });

    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("open")) close(); });

    document.querySelectorAll("[data-chat-reserve]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (mode !== "chat") { mode = "chat"; root.setAttribute("data-mode", "chat"); modeTabs.forEach(function (t) { t.setAttribute("aria-selected", t.getAttribute("data-mode") === "chat" ? "true" : "false"); }); }
        open(); setTimeout(function () { handleUser(T("chat.book_seed")); }, 500);
      });
    });
  })();

  /* ---------- Gallery lightbox ---------- */
  (function gallery() {
    var box = document.getElementById("lightbox");
    if (!box) return;
    var stageImg = box.querySelector(".lightbox-stage img");
    var items = Array.prototype.slice.call(document.querySelectorAll(".gallery-item img"));
    var idx = 0;
    function show(i) {
      idx = (i + items.length) % items.length;
      var src = items[idx].getAttribute("src").replace(/w=\d+/, "w=1600");
      stageImg.setAttribute("src", src);
      stageImg.setAttribute("alt", items[idx].getAttribute("alt") || "");
    }
    function openBox(i) { show(i); box.hidden = false; document.body.style.overflow = "hidden"; }
    function closeBox() { box.hidden = true; document.body.style.overflow = ""; }
    items.forEach(function (img, i) { img.parentElement.addEventListener("click", function () { openBox(i); }); });
    box.querySelector(".lightbox-x").addEventListener("click", closeBox);
    box.querySelector(".lightbox-prev").addEventListener("click", function () { show(idx - 1); });
    box.querySelector(".lightbox-next").addEventListener("click", function () { show(idx + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) closeBox(); });
    document.addEventListener("keydown", function (e) {
      if (box.hidden) return;
      if (e.key === "Escape") closeBox();
      if (e.key === "ArrowLeft") show(idx - 1);
      if (e.key === "ArrowRight") show(idx + 1);
    });
  })();

  /* ---------- Menu hover dish preview ---------- */
  (function dishPreview() {
    if (!window.matchMedia("(hover: hover)").matches) return;
    var dishes = document.querySelectorAll(".dish");
    if (!dishes.length) return;
    // name (matched by prefix) -> [unsplash photo id, gradient preset]
    var MAP = {
      "Sambusa": ["1596040033229-a9821ebd058d", "spice"], "Timatim Salata": ["1467003909585-2f8a72700288", "veg"],
      "Ful": ["1596040033229-a9821ebd058d", "gold"], "Azifa": ["1467003909585-2f8a72700288", "veg"],
      "Doro Wat": ["1574484284002-952d92456975", "doro"], "Key Wat": ["1574484284002-952d92456975", "berbere"],
      "Tibs": ["1544025162-d76694265947", "spice"], "Zilzil Tibs": ["1544025162-d76694265947", "spice"],
      "Kitfo": ["1544025162-d76694265947", "berbere"], "Yebeg Wat": ["1574484284002-952d92456975", "doro"],
      "Beyaynetu": ["1556910103-1c02745aae4d", "injera"], "Misir Wat": ["1574484284002-952d92456975", "berbere"],
      "Shiro": ["1556910103-1c02745aae4d", "gold"], "Gomen": ["1467003909585-2f8a72700288", "veg"],
      "Atkilt": ["1467003909585-2f8a72700288", "veg"], "Kik Alicha": ["1467003909585-2f8a72700288", "gold"],
      "Buna": ["1447933601403-0c6688de566e", "coffee"], "Tej": ["1574484284002-952d92456975", "gold"],
      "Birra St. George": ["1544025162-d76694265947", "gold"], "Halva Etiope": ["1596040033229-a9821ebd058d", "gold"]
    };
    var keys = Object.keys(MAP);
    var boxEl = document.createElement("div");
    boxEl.className = "dish-preview"; boxEl.setAttribute("aria-hidden", "true");
    var img = document.createElement("img"); img.alt = "";
    img.onerror = function () { this.classList.add("img-fail"); };
    boxEl.appendChild(img); document.body.appendChild(boxEl);

    function lookup(name) { for (var i = 0; i < keys.length; i++) { if (name.indexOf(keys[i]) === 0) return MAP[keys[i]]; } return null; }
    function place(e) {
      var w = boxEl.offsetWidth || 220, h = boxEl.offsetHeight || 160, pad = 14;
      var x = e.clientX + 22, y = e.clientY - h - 14;
      if (x + w + pad > window.innerWidth) x = e.clientX - w - 22;
      if (y < pad) y = e.clientY + 22;
      boxEl.style.left = x + "px"; boxEl.style.top = y + "px";
    }
    Array.prototype.forEach.call(dishes, function (d) {
      var nameEl = d.querySelector(".dish-name"); if (!nameEl) return;
      var info = lookup((nameEl.textContent || "").trim()); if (!info) return;
      d.addEventListener("mouseenter", function (e) {
        boxEl.setAttribute("data-grad", info[1]);
        img.classList.remove("img-fail");
        img.src = "https://images.unsplash.com/photo-" + info[0] + "?auto=format&fit=crop&w=500&q=70";
        place(e); boxEl.classList.add("is-visible");
      });
      d.addEventListener("mousemove", place);
      d.addEventListener("mouseleave", function () { boxEl.classList.remove("is-visible"); });
    });
  })();

  /* ---------- Reviews ticker (Google, demo data) ---------- */
  (function reviewsTicker() {
    var track = document.querySelector("[data-reviews-track]");
    if (!track) return;
    var DATA = [
      { s: 5, q: "Injera con il Doro Wat spettacolare.", n: "Marco R." },
      { s: 5, q: "Che scoperta, tanti piatti vegani.", n: "Giulia F." },
      { s: 5, q: "Il caffe con la cerimonia vale la visita.", n: "Ahmed B." },
      { s: 4, q: "Si mangia con le mani, bellissimo.", n: "Sara M." },
      { s: 5, q: "Sapori veri, personale gentilissimo.", n: "Luca D." },
      { s: 5, q: "Il primo etiope ad Ancona, promosso.", n: "Chiara V." }
    ];
    function stars(n) {
      var o = "";
      for (var i = 0; i < 5; i++) o += '<svg viewBox="0 0 24 24" class="star' + (i < n ? "" : " off") + '"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17.8 5.9 20.4l1.5-6.8L2.2 9l6.9-.7z"/></svg>';
      return o;
    }
    function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    function chip(r) {
      return '<span class="review-chip"><span class="stars" aria-hidden="true">' + stars(r.s) + '</span><q>' + esc(r.q) + '</q><cite>' + esc(r.n) + '</cite><span class="g-mark" aria-hidden="true">G</span></span>';
    }
    var html = DATA.map(chip).join("");
    track.innerHTML = html + html; // duplicated for a seamless loop
  })();

  /* ---------- Language switcher ---------- */
  var langWrap = document.querySelector("[data-lang-switch]");
  var langBtn = langWrap ? langWrap.querySelector(".lang-btn") : null;
  var langCur = langWrap ? langWrap.querySelector(".lang-cur") : null;
  function setLang(lang) {
    if (window.TeffI18N) window.TeffI18N.apply(lang);
    if (langWrap) langWrap.classList.remove("open");
    if (langBtn) langBtn.setAttribute("aria-expanded", "false");
    setVoiceState("idle");
    setTimeout(function () { if (menuTabs) menuTabs.reposition(); if (resvTabs) resvTabs.reposition(); if (hasST) ScrollTrigger.refresh(); }, 60);
  }
  if (langBtn) {
    langBtn.addEventListener("click", function (e) { e.stopPropagation(); var open = langWrap.classList.toggle("open"); langBtn.setAttribute("aria-expanded", open ? "true" : "false"); });
    document.addEventListener("click", function () { langWrap.classList.remove("open"); langBtn.setAttribute("aria-expanded", "false"); });
  }
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); setLang(b.getAttribute("data-lang")); if (navOpen()) closeNav(); });
  });
  document.addEventListener("teff:langchange", function (e) { if (langCur) langCur.textContent = e.detail.lang.toUpperCase(); });
  if (langCur && window.TeffI18N) langCur.textContent = window.TeffI18N.current.toUpperCase();

  /* ---------- Anchor scrolling ---------- */
  if (lenis) {
    document.querySelectorAll("a[href^='#']").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (id.length > 1 && document.querySelector(id)) { e.preventDefault(); lenis.scrollTo(id, { offset: -70, duration: 1.4 }); }
      });
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  window.__teff = { lenis: lenis, openReservation: openReservation };
})();
