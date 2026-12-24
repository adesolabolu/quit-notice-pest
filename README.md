# Quit Notice — Pest & Fumigation

A concept website for a Nigerian pest control and fumigation business. The idea: instead of another green-and-white pest control template, the brand serves pests their **quit notice** — a Lagos tenancy letter crossed with a street poster.

## Run it

No build step is needed. From this folder:

```bash
python -m http.server 4173
```

Then open `http://127.0.0.1:4173`. Any static host (Netlify, Cloudflare Pages, Vercel, GitHub Pages, cPanel) works because all asset paths are relative.

## Files

```
index.html              Single-page site: hero, ticker, services, standards, process, eviction desk, reviews, FAQ, CTA, footer
styles.css              Design system, layout, responsive rules, reduced-motion behaviour
script.js               Menu, ticker pause, live notice builder, WhatsApp handoff, copy fallback, form validation
assets/
  favicon.svg
  technician-portrait.jpg
  technician-field.jpg
  fonts/                Self-hosted Bricolage Grotesque, Instrument Sans, Space Mono + OFL licences
```

## What works

- **Mobile menu**: a native modal `<dialog>` with focus trapping, Escape to close, and focus returning to the menu button.
- **Pest ticker**: scrolls under normal motion; can be paused/played with a visible button. Under `prefers-reduced-motion`, it becomes a static wrapped strip.
- **Eviction desk**: pick a pest, property, area and first name. A draft notice preview, stamp and indicative price range update live. “Put this on my notice” buttons on the service cards pre-select that service and scroll to the desk.
- **Send on WhatsApp**: validates the form, then opens `wa.me` with the full notice already typed out. No backend, no database, nothing is sent until the customer presses send in WhatsApp.
- **Copy notice**: copies the same notice text for email or any chat app, with a fallback for older browsers.
- **Validation**: inline errors with a non-colour “!” indicator, `aria-invalid` and `aria-describedby` kept in sync, and focus moved to the first invalid field.
- **Accessibility**: skip link, semantic landmarks and headings, visible two-tone focus rings, 48px tap targets, labelled controls, reduced-motion support. Tested with axe-core across desktop, mobile, validation and menu-open states with zero violations.

## Before launch: replace the placeholders

Everything below is sample content for the concept. Do not publish it as real business information without checking it.

### 1. Contact details

- `script.js` → `BUSINESS.whatsappNumber` (international format, digits only) and `BUSINESS.phone`.
- `index.html` → search for `2348000000000`, `+2348000000000`, `0800&nbsp;000&nbsp;0000`, and `hello@quitnotice.ng`. Replace the `tel:` links and visible phone numbers too. Phone numbers in HTML are not generated from the JS config.
- The footer says “Lekki, Lagos · Wuse, Abuja”. Change this if the real service hubs are different.

### 2. Prices

All prices are illustrative placeholders in naira.

- `script.js` → `PESTS`: `low`, `high`, `label`, and `treatment` for each service.
- `index.html` → property multipliers and preview phrases on the `#property` options (`data-mult`, `data-phrase`).
- `index.html` → the “From ₦…” labels on the service cards.
- The default flat multiplier is `1`. If you change prices, keep the “From …” labels and the JS `low` values aligned.

### 3. Claims, reviews and copy

- Reviews on the “Notice board” (Adaeze O., Emeka N., Fatima B.) are **sample testimonials**, not real customers. Replace them with approved real reviews or remove the section.
- The 14-day follow-up/retreat promise, “same-day visits”, product approvals, fumigation certificates, service logs, payment methods and opening hours are sample claims. Confirm each one with the business.
- “Approved, low-odour products” deliberately avoids naming a regulator. If the business is registered or uses NAFDAC-approved products, add the exact, verifiable wording.

### 4. Imagery

- Both photos were generated for this concept. Replace them with real photos of the team and jobs when available. Keep the same aspect ratios where possible: passport photo about `3:4`, field photo `4:3`.
- Update the `alt` text if the photo subject changes.

## Customising the concept

- Core palette lives in `:root` in `styles.css`: `--forest`, `--yellow`, `--red`, `--ink`, `--form`, `--paper`.
- Display headings use Bricolage Grotesque with a condensed `font-stretch`; body copy uses Instrument Sans; form and notice details use Space Mono.
- The circular stamp is one SVG symbol (`#stamp-ring`) in `index.html`, reused in the hero, photo badge, preview and closing CTA. Change the wording in that symbol once to update all stamps.
- The hero intro animation runs only when the visitor has not asked for reduced motion. The page is fully visible with scripts or animations disabled.

## Not included

- A booking backend, payments, email delivery or analytics.
- Real availability or live pricing. WhatsApp confirms the final price and visit time.
- Cookie banner or tracking. The page makes no third-party requests unless a visitor taps WhatsApp, phone or email.

## Font credits

Self-hosted under the SIL Open Font License 1.1; licence texts are in `assets/fonts/`.

- **Bricolage Grotesque** — The Bricolage Grotesque Project Authors
- **Instrument Sans** — The Instrument Sans Project Authors
- **Space Mono** — The Space Mono Project Authors
