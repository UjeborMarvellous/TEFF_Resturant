# Design - Ristorante Teff

## Theme

Scene: Saturday lunch in the centre of Ancona, Piazza Stamira. Sun comes across a
linen table, a single large injera platter in the middle, stews in little mounds of
red and gold and green, fresh coffee somewhere behind you, friends reaching in with
their hands. The site should feel like that table at midday: warm daylight, generous,
unmistakably Ethiopian, run by people who want you to eat well.

This is deliberately NOT the dark spice-den that "Ethiopian restaurant" reflexively
suggests. Light and warm, not moody and black.

## Color strategy

Full palette on a warm linen ground. OKLCH. No pure black or white; every neutral is
tinted toward warm. The spices are the palette: berbere red leads (CTAs, the signature
dish), turmeric gold and Ethiopian green are deliberate second voices, coffee brown
gives depth. The same hues drive appetizing gradient placeholders so a missing photo
still looks intentional, never a broken box.

## Palette (OKLCH)

- `--paper`   oklch(97.5% 0.012 75)  warm linen, page ground
- `--cream`   oklch(95% 0.022 70)    raised surfaces
- `--cream-2` oklch(91% 0.03 66)     hover / sunk surfaces
- `--ink`     oklch(28% 0.035 50)    primary text, warm coffee-brown near-black
- `--ink-soft` oklch(46% 0.03 50)    secondary text
- `--ink-faint` oklch(60% 0.025 55)  tertiary text
- `--hair`    ink / 0.12             hairlines
- `--berbere` oklch(56% 0.19 28)     spice red, primary accent / CTA
- `--berbere-deep` oklch(48% 0.17 27) hover / depth
- `--gold`    oklch(78% 0.13 75)     turmeric / mesob amber, highlights, prices
- `--green`   oklch(56% 0.10 150)    Ethiopian green, sparse deliberate marks
- `--coffee`  oklch(38% 0.06 50)     buna brown, dark band ground

Gradient presets (.ph fallback): doro/berbere warm red, injera straw, coffee brown,
veg green, gold turmeric, spice orange.

## Typography

Drops the Fraunces reflex. Voice words: warm, handmade, communal.

- Display: "Young Serif" - chunky, hand-formed, earthy terminals; reads like bread and
  a shared table, not a luxury hotel. Hero up to ~7.5rem.
- Body / UI: "Figtree" - humanist, quiet, excellent at small sizes.
- Labels: Figtree, uppercase, tracked +0.2em, small, with a short leading rule.
- Modular scale, fluid clamp, ratio ~1.28. Body measure capped 65ch.

## Motion

No WebGL, no particle field. The page carries itself on light, type, and photography.

- Soft warm radial paper background, fixed, very subtle.
- GSAP + ScrollTrigger: staggered line and fade reveals, clip-path image curtains,
  one pinned moment (La Storia). Hero food shapes float on a slow idle loop and drift
  gently with the pointer.
- Lenis smooth scroll on desktop only.
- Easing: expo / quart out. No bounce. prefers-reduced-motion: instant, static.

## Components

- Buttons: pill. Primary berbere fill with a soft colored shadow; ghost with hairline;
  dark (coffee) and light (paper) variants. Generous padding.
- Cards used sparingly and only where they earn it (services, gallery, locale). No
  nested cards, no icon-title-text grid clones.
- Menu tabs: text tabs with a sliding berbere ink-bar; keyboard accessible. Dish rows:
  name + description + dotted leader + gold price.
- Photo wrapper `.ph[data-grad]`: warm gradient base, image on top, `img-fail` fallback.
- Hero voice: a refined round play button beside the food ("Ascolta la nostra storia"),
  a small waveform while speaking, a soft ring while listening. Never a dominant orb.
- Reservation hub: three tabs (Voce / Chat / Modulo) sharing one confirmation card.
- Chatbot: floating launcher, panel with a Chat / Voce toggle, quiet, no emojis.

## Layout

- Asymmetric editorial sections, alternating anchoring, left-aligned. No centered-stack
  monotony. Generous `clamp()` section rhythm, tight inside groups.
- Imagery is mandatory and appetizing; daylight food, injera, coffee ceremony, the room.

## Voice & i18n

- Web Speech API: `speechSynthesis` speaks, `SpeechRecognition` listens. Locale follows
  language (it-IT default, en-GB, fr-FR, de-DE). Graceful text fallback.
- Default Italian. Switcher IT / EN / FR / DE, persisted (`teff-lang`).
- Dish names stay in Amharic transliteration; descriptors and surrounding copy translate.

## Copy rules

- No emojis anywhere. No em dashes; use commas, colons, periods, or the middot (·).
