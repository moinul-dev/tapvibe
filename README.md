# TapVibe — Smart Digital Business Card SaaS

**Your Card, One Tap Away.**

Live demo: **https://tapvibe.pages.dev** · Public card example: **https://tapvibe.pages.dev/c/moinul**

TapVibe is a free, installable digital business card web app (PWA). Share your card by QR code, NFC tap or link — the person you meet needs no app; your card opens in any browser.

![TapVibe](og-image.png)

## Features

- **Home dashboard** — greeting, contact search, live card preview, Copy Link / Open Public Card / Show QR / Edit Card, action grid, recent contacts and follow-up banner. Mobile bottom navigation with a floating QR button; desktop sidebar.
- **Offline QR code** — generated on-device with a bundled MIT-licensed QR library (`qr-lib.js`), so the full-screen QR works with no signal. Web Share API with copy-link fallback.
- **NFC sharing** — Web NFC write support on compatible Android Chrome; honest unsupported message elsewhere.
- **Public card at `/c/username`** — opens in any browser, no install needed. Call, Email, WhatsApp, Website and Map buttons, social links, real `.vcf` vCard download, and an Exchange Contact form with a consent checkbox that saves the lead to your contacts.
- **12 original templates** — Classic, Executive, Luxe, Aurora, Bold, Glass, Bento, Minimal, Midnight, Slate, Studio, Ember. Switch anytime; link and QR never change.
- **Paper-card scanner** — camera capture or image upload with on-device OCR (Tesseract.js, lazy-loaded from CDN on first scan). Extracted name/email/phone/company are shown in an editable form before saving; if OCR fails you get honest manual entry, never fake data.
- **Contacts CRM** — counter, search, source filters (exchanged / card swaps / scanned), add/edit/delete, real CSV export, Event Mode toggle, follow-up notes and reminder tags.
- **Analytics** — card views, link clicks, QR opens, vCard saves and exchanges with SVG charts. Counters are stored on-device, seeded with demo history so charts aren't empty on day one, and incremented by real actions.
- **Team console** — workspace header, invite link/code generation, members, offices, events, devices, seats/plan overview, lead-sharing toggle and company settings.
- **My Cards** — create, duplicate, switch and delete multiple cards; the active card drives your QR and link.
- **Installable PWA** — `manifest.json` + `sw.js` offline app shell, maskable icons, splash screen, SEO/OG meta.

## Tech stack ($0 free tier)

Vanilla HTML/CSS/JavaScript, no build step, no paid APIs. Data persists in `localStorage` on the device (IndexedDB is not used). Hosted free on Cloudflare Pages.

## Run locally

```bash
npx serve .        # or: python3 -m http.server 8000
```

Open `http://localhost:8000`. Note: `/c/username` routing uses the `_redirects` file on Cloudflare Pages; locally, `#/c/username` also works.

## Deploy free on Cloudflare Pages

1. Fork/clone this repo.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the repo (no build command, output directory `/`), **or** drag-and-drop the folder as a direct upload.
3. Your site goes live at `https://<project>.pages.dev`.

## Optional cloud sync (Cloudflare Worker + KV, free tier)

The app works fully without a backend. For cross-device public cards, `worker/` contains a ready-to-deploy Worker:

```bash
cd worker
npx wrangler kv namespace create TAPVIBE_KV   # paste the id into wrangler.toml
npx wrangler deploy
```

Endpoints: `GET /api/cards/:username` and `PUT /api/cards/:username` (validated JSON).

## Wrap as an Android app (free)

- **PWABuilder (easiest):** go to [pwabuilder.com](https://www.pwabuilder.com), enter `https://tapvibe.pages.dev`, and download the signed Android package (TWA) for Play Store upload.
- **Capacitor:** `capacitor.config.json` is included. Run `npm i @capacitor/core @capacitor/cli @capacitor/android`, then `npx cap add android` and open the project in Android Studio.

Play Store publishing itself needs a one-time Google Play developer account ($25) — everything else here is $0.

## Originality

All branding, logo, copy, design and code are original. Demo contacts are fictional; demo analytics history is seeded and labelled in the app. Third-party licenses: see [LICENSES.md](LICENSES.md).

Built by [Moinul Islam](https://moinul-studio.pages.dev) · Moinul Studio.
