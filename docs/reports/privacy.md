# Privacy and security review, pass 1 (26 Nov 2026)

Reviewer: `privacy-security`. Scope: review only, no product code changed. I am not a lawyer; legal points are flagged for the owner, not decided.

Tested: local app `http://localhost:8080` (full Playwright runs) and live `https://maths.yasam.in` (read-only: page loads, `curl -I`, and a local-browser run; nothing was sent to our server except normal GETs). The live files are byte-identical to the project folder (SHA-256 compared for all 15 deployed files).

Evidence folder: `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/priv/` (scripts `audit1.py` to `audit4.py`, run outputs `live1.json`, `live2.json`, screenshots `local-settings.png`, `local-account.png`, `live-settings.png`, `live-account.png`). Re-run with `python3 audit1.py <base-url>`.

## Summary

| # | Severity | Finding |
|---|---|---|
| F1 | P1 | "Log in / Log out / Signed in" and the PIN claim more protection than they give: nothing is locked |
| F2 | P1 | "Delete everything" is undone by a second open tab; and it is only on the Account page |
| F3 | P1 | "Nothing leaves this phone" is untrue once the parent taps Share (child's name and gap go to WhatsApp) |
| F4 | P2 | No HSTS on the live site |
| F5 | P2 | Corrupt saved data gives a permanent, misleading "Could not load" screen with no way out; crafted links blank the app |
| F6 | P2 | Service worker caches error responses and any query string |
| F7 | P2 | Data minimisation: `school` is collected and never used; the class code is one hard-coded value |
| F8 | P2 | `serve.sh` / dev server shares the whole project (docs, `.claude`, deploy scripts) on every network interface, with directory listing |
| F9 | P3 | Smaller items (opener, PIN fallback hash, extra headers, adult tick box wording) |
| F10 | Legal | Planned accounts design versus the DPDP points: questions for the owner |

No P0 found: no third-party request, no analytics, no secret in the project, and no XSS in any text field (details below).

## What passed (with evidence)

1. **Network.** Every request from the app, on both local and live, went to our own origin only. 39 requests: `index.html`, 6 JS files, `css/app.css`, 5 JSON data files, icons, `sw.js`, manifest. All GET, none with a body (`nonget = []`). No fonts, scripts, analytics or images from elsewhere. Run through all three roles, a lesson, the diagnosis, the star map and the sample data. No console errors and no CSP violations in normal use on live (`audit3.py`).
2. **CSP works and does not break the app.** Live CSP: `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'`. On live, an injected inline `<script>` and an inline `onerror` handler were both blocked (console: "violates the following Content Security Policy directive 'script-src 'self''"), and `fetch('https://example.com')` failed ("Failed to fetch"). On localhost the same probes ran, because the Python server sends no headers (expected, dev only).
3. **Other live headers** (`curl -I`, all paths checked): `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy: geolocation=(), camera=(), microphone=()`. `Cache-Control: no-cache` for HTML, JS, CSS, JSON, `sw.js` and manifest; `max-age=604800` for icons. HTTP redirects to HTTPS (308). TLS 1.3, Let's Encrypt certificate valid to 24 Feb 2027. Dev files return 404 on live: `/docs/`, `/tools/`, `/deploy/Caddyfile`, `/BRIEF.md`, `/README.md`, `/serve.sh`, `/.git/config`, `/.env`, `/.claude/...`.
3b. `deploy.sh` rsyncs an allow-list only (index, manifest, sw, css, js, data, icons), so docs and agent files never reach the server.
4. **Injection: no XSS found.**
   - Static: the only HTML sinks are `MB.html`, `MB.hx`, the `html:` attribute and a few `innerHTML = ''` clears. `MB.hx` is fed authored JSON (lessons, probes, `ui.json`) and numbers. The one `html:` use fed by user data is the parent report bubble, which runs the text through `esc()` first (`msgHTML`, `js/app.js` line 614). All user-typed text (child name, parent name, teacher name, school, PIN) is placed with `h()` which uses text nodes or `textContent`.
   - Dynamic: payloads `<img src=x onerror=...>`, `"><svg onload=...>`, `<script>...</script>`, `'-alert(1)-'`, `&lt;b&gt;` typed into onboarding name, Settings name, parent name, child name, teacher school (`audit1.py`). The form code strips `<>&"` (`clean()`) and `maxlength` truncates, so typed payloads end up as harmless text. As a harder test I wrote the full payload straight into localStorage (state name, account name, child, school, timestamp), bypassing `clean()`, and walked every view for parent, student and teacher (`audit2.py`): 0 injected nodes, `window.__x` never set, no dialogs; the name shows as literal text.
   - Hash routes: `#/signup/<img ...>`, `#/lesson/<img ...>`, `#/book/<img>` render nothing injected.
   - Note for developers: this is safe today because of how each call is written, not because of a rule. `MB.fx` does not escape. If anyone ever passes `state.name` or another typed value through `t()` into `MB.hx`, it becomes XSS. Rule to adopt: typed text goes through `h()` only.
5. **Secrets scan.** No API key, token, password, private key, email address or phone number in any project file. The only credential reference is the path `~/.ssh/mathbridge_oracle` in `deploy/deploy.sh` (no key in the folder). The production server IP `150.136.85.255` and the old IP appear in `docs/TEAM.md` and `.claude/agents/release-manager.md` (infrastructure address, not a secret; these files are not deployed, see F8). `data/ncert.json` contains only public NCERT titles. Keys were never printed.
6. **Cookies, sessionStorage, IndexedDB:** none used (all empty after full use).

## What is stored (localStorage, this origin only)

| Key | Contents |
|---|---|
| `mathbridge.proto.v1` | `v`, `lang`, `edition`, `name` (child's first name, up to 20 chars), `demo`, `role`, `cls` (class 1 to 10), `mastery` (per idea: level 0-3 and ISO timestamp), `likes` (preferred method per idea), `minutes` (minutes practised per calendar day), `diag` (last "Why am I stuck" result: timestamp, target idea, path, roots, answers) |
| `mathbridge.accounts.v1` | `list` of profiles: `id`, `role`, `name` (adult's name, up to 30), `child` (child's name, parents only), `cls`, `school` (teachers, up to 40), `pin` (SHA-256 hex of `mb1|<id>|<pin>`), `at` (creation timestamp); `current` |

Plus the service worker cache `mathbridge-v2` (app files only, no personal data, checked: 19 same-origin app files). Everything is plain text in the browser; anyone using the browser (DevTools or another person on the phone) can read it.

## Findings

### F1 (P1) Login and PIN wording claims more than the product delivers
Steps (all verified on local and live):
1. Create a parent account with PIN 1234 (Welcome, Create an account).
2. Close the browser tab, reopen. On Welcome tap "I am a parent" (no Log in). Result: the parent report opens with the child's name and progress, no PIN asked (`parent_view_without_pin = "Weekly parent report"`).
3. Settings, "Using as", switch between student, parent and teacher: no PIN needed.
4. "Log out" (Account) only clears `current` and the role. All child data stays and is one tap away.
5. The stored PIN hash can be reversed in 1 ms: the salt is the profile id stored next to it, and there are only 10,000 PINs. I recovered my test PIN offline from the stored hash (Python, 0.001 s). Anyone with DevTools can also just read `mathbridge.proto.v1`, which is not protected at all.

Expected: wording that does not suggest a lock. Actual: strings "Log in", "Log out", "Signed in as {name}", "Account", "Enter your PIN", "That PIN does not match", "Choose a 4-digit PIN / Opens this profile on this phone" read like real security. The honest sentence exists only as small text at the bottom of the sign-up and log-in screens ("Prototype: accounts are saved on this phone only"). RESEARCH.md section 5 item 5 says "Say so plainly"; today it is not said where the PIN is chosen.
Suggested wording (for `frontend-developer` / `localization-editor`, English and Hindi): call these "profiles", not "accounts"; "Switch profile" not "Log in/out"; next to the PIN field: "This PIN only stops a child tapping into a grown-up's profile by accident. It does not protect the data; anyone who can use this phone can read it." Also say there is no PIN reset: "If you forget it, delete everything on this phone (Account page) and start again." Decide whether the Parent and Teacher views should honour the PIN at all, otherwise remove the PIN or state that role switching is open.

### F2 (P1) "Delete everything on this phone" is not complete and is hard to find
- Verified OK: after the button, `localStorage` is empty (`ls_after_erase = {}`), the app reloads to Welcome. `audit1.py`.
- Gap 1 (reproduced, `audit4.py`): open the app in two tabs. Delete everything in tab A (`localStorage` keys empty). In tab B (still open) change language or do any action: `save()` writes tab B's in-memory state back, and the deleted child's data returns (`ls_after_tabB_action = "Aarav"`). Expected: deletion sticks. Fix idea: listen for the `storage` event, or write a "deleted" marker and have every tab reload and discard memory when `mathbridge.*` keys vanish.
- Gap 2: the service worker registration and cache `mathbridge-v2` remain. They contain only public app files, so no personal data, but the label says "everything". Either also unregister and delete caches (then the app is no longer offline until the next visit; probably worse for the user) or say "your progress and profiles" instead of "everything". I recommend the second, and I keep the SW as is.
- Gap 3: it exists only on the Account page. A student has no Account tab (it is reached only via the small role chip in the header). Settings has a section titled "Demo data" with "Reset to demo" and "Start fresh"; "Start fresh" keeps name and class and does not touch the profiles list, and the note there says "No account, no server" while accounts exist. A parent who wants to delete a child's data will look in Settings. Add "Delete everything" there too and fix the note.
- Not covered by any button: text already shared to WhatsApp or copied to the clipboard.

### F3 (P1) "Nothing leaves this phone" is not true after Share
Strings: `account.priv` "Nothing leaves this phone. No tracking, no ads, nothing is sold.", `welcome.noAcct` "Everything stays on this phone.", `set.dataNote` "Everything is saved only on this phone. No account, no server.", `phelp.a3` "...everything stays on the phone."
Reality: Parent, "Share on WhatsApp" calls `navigator.share`, or falls back to `window.open('https://wa.me/?text=...')`. The browser went to `https://api.whatsapp.com/send/?text=...` with the full report: the child's name, the gap found ("stuck on ... earliest idea ...") and minutes practised, in the URL (`share_popup_url_prefix`, `audit2.py`). That is user-initiated and the button says WhatsApp, so it is not a leak by us, but the "nothing leaves" claim is wrong and the parent is not told that the child's name and learning struggles go to a third party. "Copy text" puts the same text in the clipboard. Opening an NCERT PDF goes to `ncert.nic.in` (their server sees the visitor's IP); not mentioned either.
Suggested: change the sentence to "Your progress is saved only on this phone. It leaves the phone only if you share it (for example on WhatsApp) or open an NCERT link." Add a one-line note under the Share button: "This sends the text below, with {name}'s name, to WhatsApp." Consider an option to share without the child's name.
Test note: during testing I let this popup load once from the local run (test text only, no real data).

### F4 (P2) No HSTS on the live site
`curl -I https://maths.yasam.in/` has no `Strict-Transport-Security`. HTTP does redirect to HTTPS (308), but a first visit over `http://` on a hostile Wi-Fi could be intercepted. Suggest `Strict-Transport-Security "max-age=31536000"` in the Caddyfile (add `includeSubDomains` only if the owner confirms no other subdomain needs plain HTTP; do not add `preload` without the owner's say). Owner/`release-manager` to apply.

### F5 (P2) Corrupt saved data and crafted links break the app with no recovery
- Corrupt storage (`audit2.py`): `mathbridge.proto.v1 = {"v":1,"mastery":null,...}` or a bad `diag` makes boot fail. The screen says "Could not load. MathBridge needs to be opened from a web server (not by double-clicking the file)...", which is wrong and has no button to reset. A child or parent cannot recover except by clearing browser site data. Invalid JSON and a bare `{"v":1}` recover fine. Source: another tab or older version writing a different shape, a full disk, or a sibling poking at it. Per TEAM.md a blank screen is P0; I rate it P2 because it needs corrupt data, but QA should decide. Fix: validate and repair the loaded state field by field (`mastery`, `likes`, `minutes` must be objects, `diag.path` an array), and on boot failure show a plain "Your saved data looks damaged. Start fresh" button.
- Crafted hash (`audit1.py`, `tamper`): `#/__proto__`, `#/lesson/__proto__`, `#/map/__proto__`, `#/map/constructor` throw TypeErrors and leave a blank or half-drawn page ("VIEWS[name] is not a function", "Cannot read properties of undefined (reading 'scene')"). A shared link can blank the page for that user (changing the hash recovers it). Cause: lookups such as `VIEWS[p[0]]`, `D.lessons[id]`, `G.c[id]` hit inherited Object properties. Fix: use `hasOwnProperty` or `Object.create(null)` maps. No script execution is possible this way (verified `window.__x` unset).
- Also: `save()` and `loadState()` swallow all errors silently. If storage is full or blocked (private mode on some phones) the child sees normal screens while nothing is saved. A small "progress is not being saved" notice would be honest.

### F6 (P2) Service worker stores every response it sees (read from `sw.js`; not reproduced against a failing server)
The `fetch` handler is network-first and does `caches.open(CACHE).then(c => c.put(req, copy))` for every same-origin GET, including 404 and 5xx responses and any URL with a query string. A transient 502 on `js/app.js` would be cached and served the next time the phone is offline, so the app could break offline until the next good fetch; unbounded junk entries can accumulate. No cross-origin caching (it returns early for other origins, good). Fix: cache only `res.ok` and `res.type === 'basic'`, and ignore the query string (`ignoreSearch`). The SW itself is served with `no-cache`, scope is the root, install uses `skipWaiting` + `clients.claim` (fine). Offline behaviour verified: after one visit, offline reload shows the app (`offline_text`), both local and live.

### F7 (P2) Data minimisation and the sample class code
- `school` (teacher sign-up, up to 40 characters) is stored but never displayed or used anywhere. Remove the field, or use it. The adult's own name is used only for "Signed in as". `at` (account creation timestamp) is unused. Collect only what a screen uses.
- The teacher's "Class code `MB-4K7Q`" is hard-coded for every teacher, with the note "Students will join with this code... Not live yet". If a teacher believes it, every teacher shares one code. Real codes will be a security feature (see F10).
- `clean()` deletes `<>&"` from names, so "Tom & Jerry" becomes "Tom  Jerry". Harmless for safety, since output is already escaped by construction; consider keeping characters and relying on safe rendering.

### F8 (P2, dev only) `serve.sh` and the local server expose the whole project
`python3 -m http.server 8080` listens on all interfaces (`TCP *:8080`) and `serve.sh` prints the LAN address "On your phone (same Wi-Fi)". It serves `docs/`, `.claude/agents/`, `deploy/` (with the server IP and key path), `BRIEF.md` and a directory listing (`/docs/PRODUCT_SPEC.md`, `/.claude/agents/qa-tester.md`, `/deploy/deploy.sh` returned 200 locally). Fine on a home network, a problem on a shared one. No secret is there, but internal plans are. Suggest serving a copy of only the site files, or `--bind 127.0.0.1` unless testing on a phone. Live is not affected (checked above).

### F9 (P3)
- `window.open('https://wa.me/...', '_blank')` has no `noopener`; the opened WhatsApp page gets `window.opener`. Use `window.open(url, '_blank', 'noopener')`. The NCERT `<a>` links already have `rel="noopener"` (and the live `no-referrer` policy covers the referrer).
- PIN hash falls back to a 32-bit non-cryptographic hash when `crypto.subtle` is missing, which is the case on a plain `http://` address (for example the LAN address printed by `serve.sh`). Harmless on `https://maths.yasam.in`. Profiles created in that mode have a trivially weak hash. Moot until the PIN means something (F1).
- Headers worth adding: `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Permissions-Policy` with `interest-cohort=(), payment=(), usb=()`. Low value, no risk to the app. Keep `style-src 'unsafe-inline'` only as long as inline `style=` attributes exist; the app uses many.
- "I am an adult and I will manage my child's profile" is a self-declaration tick box. It must not be described as consent in any wording or in the notice (see F10).
- The login screen lists every profile on the phone with the child's name to anyone, before any PIN. Acceptable for a shared family phone; just do not call it private.

### F10 (Legal, for the owner) Planned accounts design versus RESEARCH.md section 3
I have not read the DPDP Rules text; RESEARCH.md marks its sources as reported. Questions for the owner or a lawyer before anything leaves the phone:
1. **Verifiable parental consent.** The tick box and Google or email sign-in do not prove an adult (RESEARCH.md says so). The method must be chosen with advice. Consent must come before the child's data is stored, so a flow where a child joins a class by code first and "parents agree once" afterwards (as the teacher screen note says) is the wrong order. Today nothing is processed on a server, so no consent is needed; do not call the tick box "consent".
2. **No tracking or behavioural monitoring of children.** The planned `progress` collection (child, concept, level, date), the weekly parent report and the teacher "who knows what" grid are exactly a record of a child's learning behaviour. Whether this is allowed as an educational function, and whether the school exemption covers it, is a legal question.
3. **Minimisation.** The `children` collection should hold a nickname or first name and class, not full names, birth dates or school. Avoid storing the child's name at all where an avatar will do.
4. **Deletion and access.** A parent must be able to see and delete a child's data from the parent screen, and deletion must also remove backups on a stated schedule.
5. **Notice.** A privacy notice in English and Hindi at the point of sign-up; contact for complaints; breach reporting. `docs/PRIVACY.md` covers today only.
6. **Technical, when PocketBase arrives:** hash and rate-limit PINs on the server, block the PocketBase admin UI (`/_/`) from the public, set API rules so a child's record is readable only by its parent and the linked teacher, make class codes long, random and revocable, extend the CSP only for our own origin (`connect-src 'self'` is already enough if the API sits behind the same Caddy), keep Google as a server-side redirect, keep the 1 GB server's backups encrypted, and decide the server region.

## What I could not verify

- **Server-side logging and retention.** The Caddyfile has no `log` directive and Caddy does not write access logs by default, but I did not log in to the server (not permitted) and cannot confirm what the Oracle VM or Caddy actually keep. `docs/PRIVACY.md` says this honestly.
- The real Safari / iOS and low-end Android Chrome behaviour: only desktop Chromium via Playwright at 390 px was used. Storage eviction (Safari clears site data after about 7 days of no use in some modes) means "progress saved on this phone" may disappear; not tested.
- The installed-PWA (home screen) behaviour of Delete everything and the service worker.
- Other browsers' handling of the CSP, and any CSP effect on lessons I did not open (I opened two lessons, the diagnosis, map, all role screens; no violations).
- The DPDP Rules themselves, and whether the "educational institution" exemption applies. Not read; not legal advice.
- The Hindi strings for privacy wording (not reviewed for accuracy; `localization-editor` should check any new wording).
- Fresh-install timing of the service worker update path and `skipWaiting` interactions with an open lesson.
- A drag-and-draw lesson with typed input: lessons have no free-text fields, so there was nothing to inject into; I did not exhaustively test every widget.

## Suggested handoff

`frontend-developer`: F1 wording and PIN note, F2 (storage event, Settings delete button), F3 notice and wording, F5 validation and own-property lookups, F6 cache only OK basic responses, F7 remove `school`, F9 noopener. `release-manager`: F4 HSTS (after owner agrees). `qa-tester`: add tests in `tools/e2e.py` for: payload name through every view (no `img` created), erase then second-tab save, `#/__proto__` routes, corrupt state recovery, no request to any other origin. `localization-editor`: Hindi for new privacy wording. Owner: F10.


---

# Re-check (pass 2, 27 Nov 2026)

Tested against the local app `http://localhost:8080` (Playwright, 390 px). Scripts in the scratchpad `priv/` folder: `audit5.py` (audit1 adapted to the new forms), `audit2.py`, `audit3.py`, `audit4.py`. Live `https://maths.yasam.in` was only read (`curl -I`, `sw.js`, `roles.js`). **Live still serves the old build** (`CACHE = 'mathbridge-v2'`, no `res.ok` check, school field present), so every "closed" below applies to the project folder and is not live until deployed. I am not a lawyer.

| # | Pass 1 | Now | Evidence |
|---|---|---|---|
| F1 PIN/login wording | P1 | **Closed** (local) | "Profile", "Switch profile", "Create a profile". `signup.pinNote` says the PIN only stops accidental taps, protects no data, no reset. `signup.adult` is a plain statement, `par.priv` says consent will be asked before real accounts. Parent/teacher role is still open without a PIN (stated in PRIVACY.md and `set.roleNote`). Hindi wording not reviewed by me. |
| F2 delete everything | P1 | **Closed** for data; wording honest | Delete button now in Settings and on Profile page, labelled "Delete saved progress and profiles". `audit5`: `localStorage` empty after delete. `audit4` two-tab case: tab B action after erase in tab A leaves storage `""` (was "Aarav"); `storage` listener and `erasedElsewhere()` in `js/app.js`. Service worker and its cache (`mathbridge-v4`, public app files only) remain by design and are no longer claimed as deleted. |
| F3 "nothing leaves" | P1 | **Closed** (local) | Strings now say it leaves only if shared or an NCERT link is opened. `par.shareNote` names WhatsApp and the child's first name; `par.shareAnon` "Share without the child's name" exists (`buildReport(lang, true)`). `par.priv`, `phelp.a3`, `welcome.noAcct`, `set.dataNote`, `account.priv` all consistent. I did not read the Hindi. |
| F4 HSTS | P2 | **Open** | Live `curl -I` still has no `Strict-Transport-Security`. Owner decision. |
| F5 corrupt state / crafted links | P2 | **Closed** | `audit2`: empty object, `mastery:null`, garbage, bad `diag`, bad account role all load without errors (`repairState`). `audit5`: `#/__proto__`, `#/lesson/__proto__`, `#/map/__proto__`, `#/map/constructor`, `#/book/<img>` etc. gave 0 page errors and rendered content. `save.fail` notice exists for blocked storage (not triggered in my run). |
| F6 service worker | P2 | **Closed** (local; not live) | `sw.js` caches only `res.ok && res.type==='basic'` and keys by pathname (no query string). Cache `mathbridge-v4` held exactly 19 app files. Offline reload showed the app. Live still has v2 (old behaviour). |
| F7 minimisation | P2 | **Mostly closed** | `school` field is gone from the form; `at` timestamp no longer stored (localStorage dump: accounts have id, role, name, child, cls, pin hash only). Still open, minor: the teacher class code `MB-4K7Q` is one hard-coded value, labelled "Sample class ... Not live yet". `clean()` still strips `<>&"` (harmless). Unused string `signup.school` remains in `ui.json`. |
| F8 dev server | P2 | **Closed** | `serve.sh` binds 127.0.0.1 by default; `--lan` is opt-in with a warning. |
| F9 smaller | P3 | Partly closed | `window.open(..., 'noopener')` added (closed). Open: weak fallback hash when `crypto.subtle` is missing (still `x-<number>`, plain http only); extra headers (COOP/CORP) not added; profile list is shown before any PIN (stated in PRIVACY.md). |
| F10 legal | Legal | **Open** | See owner list below. |

## Re-run of injection and network checks

- Fields tried (`audit5.py`): onboarding name, Settings name, parent sign-up name and child name, teacher sign-up name (the teacher form now has one text field), login PIN (digits only, password type). Payloads: `<img src=x onerror=...>`, `"><svg onload=...>`, `<script>`, `'-alert(1)-'`, `&lt;b&gt;`. Result: `window.__x` never set, 0 dialogs, 0 injected `img`/`onerror` nodes, 0 page errors. Typed text is stripped of `<>&"` and shown as text. There are no new free-text fields.
- Hard test (`audit2`, payload written straight into localStorage, every view for all three roles): 0 injected nodes, no flag set. The WhatsApp text containing a payload name goes URL-encoded, nothing runs.
- HTML sinks (grep): `el.innerHTML = v` for `html:` (`core.js:14`), `MB.html`, empty-string clears, `msgHTML` bubble (escaped with `esc()`), error screen (`esc(err.message)`). Unchanged and safe. The developer rule stands: typed text only through `h()`.
- Network: 39 requests, all to `localhost:8080`, all GET, `nonget = []`; `audit3` 0 CSP or console errors. Cookies, sessionStorage, IndexedDB empty. Local server sends no CSP (dev only); the live CSP is unchanged and unaffected by the new code.
- Secrets: re-scan of the project (excluding docs and agent files); only the words "token", "secret" in comments and test strings. No keys, emails or phone numbers.

## Still needs the owner

1. **Contact address** for questions and complaints (placeholder in `docs/PRIVACY.md`; do not publish the page without it).
2. **Legal advice** on verifiable parental consent, whether the weekly report and teacher grid count as tracking or behavioural monitoring of children, the school exemption, the privacy notice and breach duties, before any server-side data (F10).
3. **HSTS** on the live Caddy: `max-age=31536000`; add `includeSubDomains` or `preload` only if confirmed (F4).
4. **Deploy** the current build (live is still v2 with the old wording and school field), then I re-verify live. Until then `docs/PRIVACY.md` describes the project folder and is slightly ahead of the live site.
5. **Hindi review** of the privacy wording by `localization-editor`.
6. Decision whether the fixed sample class code should be removed or clearly marked, to avoid teachers believing it is theirs.
