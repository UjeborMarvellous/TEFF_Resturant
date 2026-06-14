# Ristorante Teff - Website (Prototype)

Premium, single-page, fully responsive site for **Ristorante Teff**, the first Ethiopian
restaurant in the Marche region (Piazza Stamira 9, 60121 Ancona). Italian by default with
an IT / EN / FR / DE language switcher, a WebGL particle field, GSAP scroll-storytelling,
a dual-mode (chat + voice) assistant, and three working reservation paths.

## Run

No build step. It is static HTML/CSS/JS.

- Quickest: open `index.html` in a browser.
- Recommended (so the Web Speech API and module loading behave): serve it.
  ```
  cd TEFF_Resturant
  python -m http.server 8080
  ```
  Then open http://localhost:8080 in **Chrome or Edge** (best Web Speech support).

External libraries are loaded from CDNs (Three.js, GSAP + ScrollTrigger, Lenis), so an
internet connection is needed on first load.

## AI assistant (Google Gemini)

The chatbot can be powered by Google Gemini. The model is given the restaurant's
facts (menu, hours, address, vegan info, coffee ceremony) directly in its system
prompt, so there is no RAG/vector database to manage. The reservation flow stays
deterministic; the AI handles free-form questions.

What you need:
1. A free Gemini API key from Google AI Studio: https://aistudio.google.com/apikey
   (no billing or GCP project required for the free tier).
2. To share it online: a free Vercel account.

The key is used **server-side only** (a serverless function), never in the browser,
so it is safe to deploy. If no key is set, the chatbot automatically falls back to
its built-in scripted answers, so the demo always works.

### Run locally with AI
```
cd TEFF_Resturant
# PowerShell:
$env:GEMINI_API_KEY="your_key"; node server.mjs
# bash:
GEMINI_API_KEY=your_key node server.mjs
```
Open http://localhost:8080. Without the variable, it runs in scripted fallback mode.

### Deploy to share (Vercel)
1. Push this folder to a Git repo (or drag-and-drop in the Vercel dashboard).
2. Import it in Vercel. No build command needed (static site + `api/` function).
3. Add an Environment Variable: `GEMINI_API_KEY` = your key. Redeploy.
4. The endpoint `POST /api/chat` is served automatically by `api/chat.js`.

Files: `api/chat.js` (serverless function), `lib/gemini.mjs` (the Gemini call and
system prompt), `server.mjs` (local dev server that does the same thing).

## Structure

```
index.html        all sections, JSON-LD, fonts, CDN scripts
css/style.css     Berbere & Coffee theme + every component (responsive)
js/i18n.js        IT/EN/FR/DE dictionaries + apply/switch engine (window.TeffI18N)
js/voice.js       Web Speech wrapper + shared reservation flow (window.TeffVoice)
js/main.js        WebGL field, GSAP, tabs, gallery, reservation, chatbot, language
DESIGN.md         theme spec (palette, type, motion)
```

## Reservations (three paths, one confirmation)

All three collect a booking client-side only (this is a prototype, nothing is sent) and end
on the same confirmation card. Reservation hub lives in the "Il Ristorante" section.

- **Modulo (form):** standard fields, validated, then the confirmation card.
- **Chat:** the assistant guides a typed step-by-step booking (guests, date, time, name, phone).
- **Voce:** the assistant speaks each question and listens for your answer.

The hero **voice orb** ("Parla con noi") speaks a brand pitch in the active language, then
listens. Say "prenota" (or "book") and it starts the voice reservation.

The shared flow lives in `js/voice.js` (`createFlow`), so chat and voice behave identically.

## Voice support

Uses the browser-native Web Speech API:
- Speaking (`speechSynthesis`) works in most modern browsers.
- Listening (`SpeechRecognition`) is best in **Chrome / Edge**. Where it is unavailable
  (Firefox, some iOS contexts) the UI degrades gracefully and points to chat or the form.

## Images

Photography is wired via Unsplash for the working prototype. Every image carries a
`data-swap="..."` attribute marking it as a placeholder. To use licensed iStock assets,
replace each `src` (the `data-swap` value names the slot, e.g. `doro-wat`, `interno-sala`,
`g1`...`g8`, `inside-1`, `inside-2`).

## Content / business data

Real data from the client is wired in: address Piazza Stamira 9 Ancona, phone
+39 071 874 2904, info@ristoranteteff.it, real opening hours, Instagram @teff_ristorante,
P.IVA 03007920428, and Schema.org `Restaurant` JSON-LD. The menu (Doro Wat, Tibs, Kitfo,
Beyaynetu, Shiro, etc.) and euro prices are representative and easy to edit in `index.html`
and `js/i18n.js`.

## Next steps to go live

- Swap Unsplash placeholders for licensed iStock / professional photography.
- Wire the reservation submit to a real backend, email, or WhatsApp Business API.
- Self-host the CDN libraries and add cache headers.
- Confirm exact menu, prices and any additional languages with the client.
