# GreenShield — Pest Control & Fumigation Website Template

A clean, adaptable single-page website template built for pest control and fumigation businesses. Swap in your brand name, colours, phone number, service areas, pricing and job photos to launch quickly.

## Run locally

```bash
npm start
```

Or serve the static files from any host (Netlify, Cloudflare Pages, Vercel, GitHub Pages, cPanel). All asset paths are relative.

## Files

```
index.html              Single-page template: hero, service ticker, services, standard & commercial, our work gallery + lightbox, process, quote estimator, reviews, FAQ, CTA, footer
styles.css              Design tokens, layout, responsive rules and reduced-motion behaviour
script.js               Mobile menu, pauseable ticker, gallery filter + lightbox modal, live quote estimator, WhatsApp handoff and form validation
assets/
  favicon.svg
  technician-field.jpg
  technician-portrait.jpg
  fonts/                Self-hosted Bricolage Grotesque, Instrument Sans, Space Mono + OFL licences
src/assets/images/      Field photography used in the Our Standard and Our Work sections
```

## Customising for your business

1. **Brand & contact details**
   - Update `BUSINESS` at the top of `script.js` (`name`, `whatsappNumber`, `phone`).
   - Replace `GreenShield`, `GS`, `0800 000 0000`, `+2348000000000`, `2348000000000` and `hello@greenshieldpest.com` in `index.html`.
2. **Colours**
   - Edit the CSS variables inside `:root` in `styles.css` (`--forest`, `--yellow`, `--red`, `--ink`, `--form`, `--paper`).
3. **Services, areas & pricing**
   - Update `PESTS` in `script.js` (`low`, `high`, `label`, `treatment`).
   - Update the matching "From ₦…" prices on the service cards and location `<optgroup>` entries in `index.html`.
4. **Job photos**
   - Swap your own residential and commercial on-site photographs into the `#our-work` gallery cards (`4:3` aspect ratio recommended).
