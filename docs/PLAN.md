# MathBridge website: plan and design (v0.1)

Target: https://maths.yasam.in, hosted on an Oracle Cloud Always Free VM. Everything open source, no logins, no backend yet.

## 1. What the site is

One site, two jobs:

1. **The app**: the existing offline PWA (diagnosis, lessons, star map, parent report). It stays plain HTML/JS with inline SVG.
2. **The front door**: a small set of fast, static pages that explain MathBridge to the three people who arrive: a stuck child, a worried parent, a teacher.

The front door must not slow the app down or make it heavier. It is plain pages sharing the same CSS tokens.

## 2. Pages (information architecture)

| Path | Who it is for | Purpose |
|---|---|---|
| `/` | everyone | One-sentence promise, a "Why am I stuck?" button that opens the diagnosis directly, 3 proof points, install prompt. |
| `/app/` | child | The PWA (today's `index.html`). |
| `/parents/` | parent | What the weekly message looks like, with the sample report. Plain-language, no jargon, Hindi toggle. |
| `/teachers/` | teacher | The concept graph as a readable page, which NCERT chapters map to which idea, how to use it in class. |
| `/map/` | all | Public, read-only view of the concept graph (generated from `graph.json`). Good for search engines. |
| `/about/` | all | Why it is free, who makes it, how to give feedback. |
| `/privacy/` | all | "Progress stays on your phone." Updated before any backend exists. |

Generated pages come from the same JSON as the app, so a new concept appears everywhere with no extra work.

## 3. Design system

Keep what the app already uses so the two feel like one product.

- **Colour tokens** (from the app): ink `#1F2340`, purple `#4B3FD8`, pink `#E4577F`, teal `#19B6C8`, green `#23A66B`, cream `#FFF1D6`. Colour is never the only signal: patterns plus colour, as in the lessons.
- **Type**: Noto Sans and Noto Sans Devanagari (SIL OFL), self-hosted as subsetted WOFF2. No Google Fonts calls, so it works offline and does not track anyone.
- **Layout**: mobile first, 360 px wide as the baseline, 16 px gutters, 44 px minimum tap targets, one column up to 720 px.
- **Weight budget**: under 100 KB for the home page including fonts, no JS framework, system fallback fonts while WOFF2 loads.
- **Language**: English and Hindi from day one, same `{en, hi}` data shape as the app. More languages are a JSON file each.
- **Accessibility**: WCAG 2.2 AA, keyboard reachable, `prefers-reduced-motion` respected, dark mode via the same tokens.
- **Tone**: warm and plain. "Stuck? That's not you, there is just a gap earlier on."

## 4. Technology (all open source)

| Need | Choice | Licence | Why |
|---|---|---|---|
| Web server and HTTPS | **Caddy** | Apache-2.0 | Automatic Let's Encrypt certificates, one small config file, HTTP/2 and HTTP/3. |
| Static page generation | A ~100-line Node script in `tools/` (no framework) | MIT (ours) | Generates `/map/`, `/teachers/` from `graph.json`. Avoids a build dependency. Move to **Eleventy** (MIT) only if it grows. |
| Offline | Our existing service worker; **Workbox** (MIT) only if caching rules get complex | MIT | Keeps the app working on cheap phones. |
| Maths text | **KaTeX** (MIT) if we need formulas beyond `{a/b}` | MIT | Fast, offline, no server. Not needed yet. |
| Fonts | **Noto Sans / Noto Sans Devanagari** | SIL OFL 1.1 | Covers English and Hindi. |
| Icons / art | Hand-built inline SVG (current approach); **Lucide** (ISC) for UI icons | ISC | Tiny, no icon font. |
| Privacy-friendly analytics (later, optional) | **GoatCounter** or **Umami** | EUPL-1.2 / MIT | No cookies, no personal data, self-hosted. Decide after the privacy page is agreed. |
| Backend (later, when logins arrive) | **PocketBase** or plain **SQLite** behind Caddy | MIT / public domain | One binary, runs fine on the free VM. Not built yet, as agreed. |
| Testing | **Playwright** (screenshots, offline checks) | Apache-2.0 | Already used for QA. |
| Performance and accessibility checks | **Lighthouse CI**, **axe-core** | Apache-2.0 / MPL-2.0 | Run before each deploy. |
| Server hardening | **UFW**, **Fail2ban**, unattended-upgrades | GPL / GPL / GPL | Standard and free. |
| Deploy | `rsync` over SSH from a script in `deploy/` | BSD-style | No CI server needed. |

Deliberately left out: GeoGebra (not fully open source), Google Analytics, Google Fonts, any CDN script.

Licences above are from memory and should be re-checked before we depend on each one.

## 5. Hosting and infrastructure

- **Server**: Oracle Cloud Always Free, Ubuntu 22.04, region us-ashburn-1. The free ARM shape has no capacity right now, so the site starts on the free AMD micro (1 GB RAM), which is plenty for static files. If ARM capacity opens up later, moving is one rsync plus a DNS change.
- **Isolation**: separate VM from the existing `yasam-web` server, so nothing on that machine is touched.
- **DNS**: A record `maths` pointing at the VM's public IP, set at GoDaddy. Nothing else in the zone is changed.
- **HTTPS**: Caddy gets and renews the certificate itself once DNS resolves.
- **Firewall**: Oracle subnet rules (already open for 80/443 in this VCN) plus UFW on the VM. SSH key only, password login off.
- **Caching**: long-lived cache for hashed assets, `no-cache` for `index.html`, `sw.js` and JSON so updates reach phones.
- **Secrets**: none in the repo. The only credential is the SSH private key, which stays on the owner's Mac.

Files for this are in `deploy/`: `setup-server.sh` (one-time), `Caddyfile`, `deploy.sh` (every release).

## 6. Phases

1. **Now**: VM up, domain pointing, HTTPS working, the current prototype live at the root of `maths.yasam.in`. The landing page and `/app/` split come in phase 2.
2. **Front door**: `/parents/`, `/teachers/`, `/map/` generated from the graph. Hindi review by a native speaker or teacher.
3. **Verify content**: replace every draft NCERT reference (`"v": false`) with a checked one, edition by edition.
4. **Real-child testing**: a few children, watch where the diagnosis lands, then pick the next lessons from that evidence.
5. **Later, only when asked**: spaced review, accounts and consent, backend, career paths.

## 7. Decisions needed from the owner

- Which landing-page promise to lead with (the "stuck in Class 9, gap in Class 4" story is the current favourite).
- Whether to add cookie-free analytics at all, and if so GoatCounter or Umami.
- Who reviews the Hindi text.
- Whether `maths.yasam.in` should keep the app at `/app/` or serve the app at the root and move the landing page elsewhere.
