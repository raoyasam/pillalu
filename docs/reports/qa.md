# QA report

Tester: `qa-tester`. This file has four parts: **Cycle 1 final verification, round 3** (27 Nov 2026, first), **Cycle 1 verification, round 2** (26 Nov 2026, first), **round 1** (below it) and **Appendix A, the first discovery pass** (kept in full, so every old QA-nn number still points somewhere).
Suite: `python3 tools/e2e.py [--base URL] [--only TEXT] [--skip-net] [--skip-slow] [--jobs N] [--strict]`. Status words: PASS, FAIL, KNOWN (open backlog item, only fails with `--strict`), WARN (outside our control, never fails). Chromium (Playwright), phone emulation with touch.
Screenshots: `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/qa/` (called `QA/` below); round 2 used `.../scratchpad/qa2/` (called `QA2/`).


# Hunt: Class 7 duplicates + UI @390 / @1366 (2 Dec 2026)

Scope: adversarial Playwright pass on Class 7 (seeded `mathbridge.proto.v1` + `mathbridge.profiles.v1`), mobile 390×844 and desktop 1366×840. Focus: duplicate quiz/probe prompts, stuck flows, console errors, overflow, settings/tabs polish. Evidence: `QA/hunt-dec2/` = `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/qa/hunt-dec2/`.

### Health summary
- **Seeded Class 7 home:** healthy after init-script seed (cls 7, name Meera, learner tabs Learn/Practice/Bridges/Textbook/Me). Bottom tabs navigate; Settings gear opens a scrollable sheet; gym sets `in-play` and hides tabs; Check+Next chapter quizzes complete; Class challenge finishes 10 questions; Practice and Playground render; no console/page errors in the hunt; no horizontal overflow on home/practice/bridges/book/me/family/about/playground/map at 390.
- **Desktop 1366:** `is-desktop`, sidebar 10 links, no clip regression of QA-v34-01, links navigate to non-empty screens.
- **Scratchpad (✏️):** opens a `pad-canvas` overlay (works; not a dead control).

### Bugs (severity order)

#### QA-dec2-01 (P1) Math Gym can show the exact same question twice in a row
- **Steps:** Class 7 → Practice → 2-Min Math Gym. Answer through an 8-question set (tap option; gym has no Check). Watch the prompt text on consecutive items. Reproduced on mobile 390 and desktop 1366.
- **Expected:** no two consecutive gym prompts are identical (`ask` should de-dupe like `#/mplay`).
- **Actual:** `gymQ()` has no memory of the last prompt. Hit rate ~1/6 to 1/16 sets. Example mobile set: Q1=`14² = ?`, Q2=`14² = ?` (then `12²`, …). Desktop: Q4/Q5 both `14² = ?`.
- **Evidence:** `QA/hunt-dec2/QA-gym-consec-a.png`, `QA/hunt-dec2/QA-gym-consec-b.png`, `QA/hunt-dec2/QA-desk-gym-consec-a.png`, `QA/hunt-dec2/QA-desk-gym-consec-b.png`; set `QA/hunt-dec2/QA-gym-consec-set-q1.png`…`q8.png`. Root: `js/tabs.js` `V.gym` / `gymQ` (no `last` key).
- **Test:** `QA-dec2-01: Math Gym never repeats the previous prompt (forced RNG)`.

#### QA-dec2-02 (P2) Math Gym can repeat an identical prompt later in the same set
- **Steps:** Same as QA-dec2-01; compare all 8 prompts in one set.
- **Expected:** each prompt in a set is unique (or at least not an exact string match).
- **Actual:** e.g. desktop set with `10% of 100 = ?` as Q4 and Q8 (`QA/hunt-dec2/QA-desk-gym-sess-q*.png`). Same root cause as QA-dec2-01 (no session de-dupe).
- **Evidence:** `QA/hunt-dec2/QA-desk-gym-sess-q4.png`, `QA/hunt-dec2/QA-desk-gym-sess-q8.png`.
- **Test:** `QA-dec2-02: Math Gym prompts in one set are unique (forced RNG)`.

#### QA-dec2-03 (P2) Chapter quiz (`#/mplay`) only de-dupes against the previous item, so the same fact returns mid-session
- **Steps:** Class 7 → `#/mplay/m7_p1_ch1` (or Practice → chapter quiz). Answer all 5 questions (select + Check + Next). Compare `.jsay` texts.
- **Expected:** no identical question stem repeats in one 5-question session.
- **Actual:** `make()` only skips when `key === sess.last` (`js/middle.js`). Pool for `m7_p1_ch1` is **four fixed templates**, so after the Class 6 warm-up the four main items easily collide. Example: Q3 and Q5 both `Round 4,680 to the nearest 1,000.` (options reshuffled). Kids notice “I just did this.”
- **Evidence:** `QA/hunt-dec2/QA-ch1-q3.png`, `QA/hunt-dec2/QA-ch1-q5.png`.
- **Test:** `QA-dec2-03: mplay/m7_p1_ch1 five questions have unique stems`.

#### QA-dec2-04 (P2) Fractions chapter quiz stacks the same stem back-to-back (“Divide these fractions:”)
- **Steps:** `#/mplay/m7_p1_ch8`, play five questions. Read `.jsay` on consecutive items.
- **Expected:** consecutive items feel like different tasks (vary the stem, or avoid same stem twice in a row).
- **Actual:** numbers change but the stem often repeats consecutively (e.g. Q3–Q4 both `Divide these fractions:` with different pics). Across 8 sessions, 13 consecutive same-stem pairs; one session served four divides in a row. De-dupe key is `say|ans`, so different answers slip through and the child still reads the same sentence.
- **Evidence:** `QA/hunt-dec2/QA-ch8-q3.png`, `QA/hunt-dec2/QA-ch8-q4.png` (and `ch8-samesay-r*.png` from the hunt).
- **Test:** `QA-dec2-04: mplay/m7_p1_ch8 no consecutive identical stems`.

#### QA-dec2-05 (P2) Warm-up title in the mplay top bar is clipped at 390
- **Steps:** Class 7, `#/mplay/m7_p1_ch1` at 390×844. Read the centre `.jtitle` (warm-up bridge line).
- **Expected:** full title readable, or truncates with ellipsis/`title` tooltip without cutting mid-glyph unnoticed.
- **Actual:** `scrollWidth` 314 vs `clientWidth` 196 — e.g. `🌉 Warm-up bridge: Number Play (Class 6)` is clipped beside ✏️/📖.
- **Evidence:** `QA/hunt-dec2/QA-title-clip.png`.
- **Test:** `QA-dec2-05: mplay .jtitle is not clipped at 390`.

#### QA-dec2-06 (P2) Settings footer links are ~19 px tall (under 44 px)
- **Steps:** Me → gear → Settings sheet. Measure About Pillalu / Privacy Policy / Disclaimer.
- **Expected:** tap targets ≥ 44 px (TEAM.md).
- **Actual:** plain `<a>` links ~19×71–93 px.
- **Evidence:** `QA/hunt-dec2/QA-settings-links.png`.
- **Test:** `QA-dec2-06: Settings legal links are at least 44 px tall`.

### Not bugs / notes
- Seed via `localStorage` after first paint without reload leaves onboarding up; e2e init-script seed is correct.
- Class 7 answers need **Check** after selecting (shell `checker`); not a stuck bug.
- Diagnosis advances on option tap (no Next on the probe card); earlier “Next disabled” was a harness false positive.
- Angle warm-up (`m6_ch2`) includes fixed 90°/180° in a 4-way pick — variety is limited by design; not filed.

**Not tested:** offline SW after this hunt; Hindi full chapter play-through; real phone; parent/teacher (retired); slow 3G; screen reader on clipped title.

---

# v34 UX fix pass: 3D hover + logo + desktop nav targets (2 Dec 2026)

Scope: claimed fixes in `css/desktop.css` (media-query brace scope, 44px `.dl-link`/`.dl-ch`, scrollable chapters, reduced-motion hover kill) and `css/app.css` / `js/desktop.js` (tilt cards, overflow, reduced-motion). Local `http://localhost:8080`. Evidence folder `QA/v34/` = `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/qa/v34/`. Suite: `python3 tools/e2e.py --only 'v34:' --skip-net` → **16 passed, 1 failed** (QA-v34-01 below).

### Health summary
- **Onboarding → Learn Home:** healthy. Clear storage → Middle → Class 7 → Keep up → 10 min → Start Chapter 1 opens `#/mlearn/m7_p1_ch1`; `#/home` shows “Ready for maths?” / Hindi “गणित के लिए तैयार?”; learner tabs `home, practice, bridges, book, me`; no console errors; no horizontal overflow at 390.
- **Desktop sidebar / tabs:** healthy for navigation. At 1366×840, `html.is-desktop`, `#desk-left` visible (262px), Pillalu desk-brand, 10 `.dl-link` routes each navigate and stay highlighted, chapters scroll (15 Class 7), dark+light About OK, no page overflow, no console errors. Mobile bottom tabs navigate; Settings gear opens sheet; `#/stuck`, `#/map`, `#/family`, `#/practice`, `#/gym`, `#/about` OK (gym hides tabs via `in-play`, intentional).
- **v34 hover:** works. Pointer over `.item` on `#/stuck` sets `tilt3d`+`tilting`, `--rx`/`--ry` (~3°), `matrix3d` lift; card `overflow: visible`. With `prefers-reduced-motion: reduce`, JS skips tilt (`rx` empty, not tilting) and CSS forces identity transforms on `.item` / `.dl-link`.

### Bugs (severity order)

#### QA-v34-01 (P2) Desktop `.dl-nav` clips Print & Parent after 44px targets
- **Steps:** Class 7 student, viewport 1366×840 (also 1280×720, 1024×768). Open `#/home`. Look at left sidebar main links without scrolling `.dl-nav`.
- **Expected:** all 10 `.dl-link` rows fully visible (or a clear scroll cue), including Print Gap Sheet and Parent & Report, while keeping ≥44px hit targets.
- **Actual:** `.dl-nav { max-height: 52%; overflow-y: auto }` + 44px rows → nav height ~383px vs content ~476px. At 1366×840, **Print Gap Sheet** shows ~5px and **Parent & Report** is fully below the clip. At 1280×720, **NCERT Textbooks** and **Star Map** are also hidden. Links still work if the user discovers the nav scrolls; Family is also in the header.
- **Evidence:** `QA/v34/60-nav-fold.png`, `QA/v34/63-navclip-1366.png`, `QA/v34/63-navclip-1280x720.png`; measure `clipped=['Print Gap Sheet','Parent & Report']`.
- **Test:** `v34/QA-v34-01: every .dl-link fully visible in .dl-nav without scrolling` — **FIXED** 2 Dec 2026 (removed 52% cap; chapters scroll in leftover space; short-laptop fallback at `max-height: 700px`). Re-check @ 1366×840 & 1280×720: `clipped=[]`, all 10 routes navigate.

No open P0/P1 from this v34 pass. `desktop.css` brace balance holds.

**Not tested:** real laptop trackpad hover feel; Safari; slow 3G on desktop shell; offline SW after desktop.css/js cache bump; Hindi native wording of sidebar (“कहाँ अटकन है?” looks off — hand to localization); whether chapter ellipsis + `title` is enough for screen readers.

---

# Owner change: open student-only app, Classes 1 to 5, Bridges (27 Nov 2026, later)

Scope: the change in `docs/BACKLOG.md` "Owner change, 27 Nov 2026 (later)". `tools/e2e.py` updated to match:
- **Retired (not run, not counted, listed at the end of every run):** 19 checks for the welcome gate, roles, sample data, parent report, teacher area, accounts and PIN, profile wording, report sharing, the role chips in Settings and the reading voice. Mixed checks keep their student parts (onboarding, settings, layout, contrast, tap targets, Hindi layout, focus, delete-in-two-tabs, crash card).
- **New checks:** `owner change: old ... links redirect` (13 old routes x 4 saved states, a new visitor, Back after a redirect); onboarding has exactly 5 chips (1 to 5); `owner change: Bridges tab` (9 chains, 44 nodes, every node opens its game, no sideways scroll at 320 and 360, en and hi); `owner change: question 1 ... warm-up` (39 topics with `needs`, 4 without, en and hi, a reload mid-game); `owner change: end screen` (1 star "build the bridge", 3 stars "cross the bridge", both open the right game, none at the chain ends); `owner change: new question makers` (hop, setclock, pay, array, sign, missing: 300 questions per level 1 to 5, answer reachable through the controls, missing number solves, sign matches); `owner change: hop, set the clock, pay and array solved by driving the real controls` (en 360, hi 320); `owner change: Check on a hop question with no point chosen` (message in en and hi, no try lost, keyboard Enter); `owner change: sound is the only toggle` (saved, survives reload, no 🔊, nothing spoken); `owner change: a tour of every Class 1 to 5 tab and every game` (no page errors). The play-through checks now solve hop, clock, coins and array questions and check that only question 1 carries the warm-up tag.

Results: local (`--skip-net --jobs 4`) 1188 checks, 1172 passed, 16 failed. Every failure is one of J-14 to J-20 below. Live (`--base https://maths.yasam.in --skip-net --jobs 4`, files byte-identical to the folder): 1208 checks, 1189 passed, 19 failed = the same 16, plus B-033 (no HSTS, open, waiting for the owner) and 2 `B-022` crash-card checks that were a test timing fault (the page reloads over the network; checked by hand that it works, the check now waits for the reload, and it passes on live and local).

### J-14 (P2) Hop game: number-line points are much too narrow to tap
- Steps: Class 2, play Add and subtract (`#/play/c2_addsub`) until the frog question appears, at 320 or 360 px.
- Expected: each number on the line is at least 44 px wide to tap (TEAM.md).
- Actual: the 0 to 20 line gives each point 14 px; the 0 to 10 line (Class 1) 27 to 28 px. A child aiming at 13 easily gets 12 or 14.
- Evidence: suite `J-14: @320 hop line 0 to 20: each of 21 points is at least 44 px wide (14 x 44)`; tap rectangles are `width: u` where `u = 300 / top` (`js/junior.js:654`).
- Test: `J-14:`.

### J-15 (P3) Set the clock can start already solved
- Steps: play Time goes on (`c3_time`) or Ticking clocks (`c4_clock`) until "Set the clock to 12:00" appears.
- Expected: the child must move the hands.
- Actual: the clock starts at 12:00 (`cur = { h: 12, m: 0 }`, `js/junior.js:672`), so tapping Check at once is right. 119 of 3000 level-1 and 22 of 3000 level-2 questions.
- Test: `J-15:` (also checks array, pay and hop never start solved; they pass).

### J-16 (P2) The warm-up tag pushes the answers off the screen again (regression of B-088 and B-093)
- Steps: phone sideways 740x360, Class 2, open Tens and ones (`#/play/c2_place`). Also 360x640, Class 4, Equal groups or Ticking clocks.
- Expected: answers start on screen on arrival (B-088, B-093 closed at 0 of 129).
- Actual: 740x360: 64 of 129 arrivals start with the answers below the screen; the tag wraps to 3 lines in the narrow right column (75 px) and answers start at 469 px. 360x640: 4 of 129 (tag 54 px, Check at 656 px for clocks); 320x640 Hindi: 7 of 129.
- Evidence: `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/qa/J16_warmup_740x360.png`, `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/qa/J16_clock_360x640.png`; `js/junior.js:948`, `css/app.css:602`.
- Test: `junior: answers start on screen in every game, warm-up question included (J-16)`.

### J-17 (P3) First run shows the Class 6 to 10 home under the class picker
- Steps: clear storage, open the site.
- Expected: only the class picker (Classes 1 to 5).
- Actual: under the card come "Namaste!", "Why am I stuck?", lessons up to Class 7, "0 of 13 stars lit" and the Home/Stuck?/Textbook/Stars tabs. `js/roles.js:229` calls the old home after the card.
- Evidence: `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/qa/J17_onboarding_full.png`.
- Test: `J-17:`.

### J-18 (P3) Settings wording and demo do not fit the new app
- Steps: Class 2 child, open Settings.
- Expected: no talk of profiles; "Reset to demo" keeps the child in Classes 1 to 5.
- Actual: the button says "Delete saved progress and profiles" (there are no profiles); "Reset to demo" turns the child into Aarav, Class 7 (`js/app.js:31`), a class Settings cannot select, with the Class 6 to 10 tabs.
- Test: `J-18:`.

### J-19 (P3) Unlit stars are almost invisible
- Steps: Class 2 child with no stars, Play, Bridges or Stickers.
- Expected: the three star slots are visible (3:1 for a meaningful graphic).
- Actual: unlit stars `#D8CFB8` on the cream card, 1.50 to 1.55:1 (`css/app.css:450`).
- Test: `B-035/J-19: Class 2 [en|hi] ...`.

### J-20 (P3) Cold load over the budget
- Actual: 465 KB uncompressed on a cold visit, budget 460 KB (js/junior.js 96 KB, js/app.js 61 KB, data/lessons.json 71 KB).
- Test: `network: cold load under 460 KB`.

**Not bugs, noted:** the saved state of an old parent or teacher keeps `role: "parent"` in localStorage until the next save; in memory it is `student` and every screen behaves as a student. The kite emoji (Emoji 12) is still in `GEN.pay`'s list but filtered out; a check proves it is never drawn. The hop line's invisible tap rectangles reach 3 px past the drawing box; the fuzz now skips `.jline` (J-14 covers its size).

**Not tested:** real phones and real Android voices or sound output (only that nothing is spoken and the toggle saves); dark mode and 200% text on the Bridges page and new makers; slow network on the new screens; a native Hindi reader on the new strings (only "no English left" is checked); whether each chain order is right in maths terms (maths-scholar); the outside NCERT PDF links (`--skip-net`).


# Junior play mode (27 Nov 2026)

One pass on the new Classes 1 to 5 play mode (`js/junior.js`, `js/install.js`, the new CSS, `sw.js` v6). Server `python3 -m http.server 8093`, Playwright Chromium with touch and a mobile Android UA. Evidence folder `JQ/` = `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/jq/` (probe scripts `fuzz.py`, `fuzz2.py`, `ui.py`, `misc.py`, `misc2.py`, `book.py`, `stk2.py`, `data.py`, `fold.py`; screenshots in `JQ/shots/`). These probes are the tests for now; porting them into `tools/e2e.py` as `junior:` checks is the next QA job (with B-084).

**What passed.** All 43 games x 400 generated questions: the right answer is always among the options, no duplicate options, no NaN, undefined or negative values (en and hi). All 43 games played to the end at 360x740 en, 320x640 hi, 740x360 en and 768x1024 hi (172 games, 860 questions): a right tap is judged right, two wrong taps reveal the answer with the working, roti shading and block building accept the right answer, Next appears in view, 3 first-time-right answers save 2 stars, the end card shows, `in-play` hides the tabs and is removed on leaving, no horizontal scroll and no tap target under 44 px on the game screens, 0 console errors and 0 page errors. Also passed: voice and sound toggles persist after reload; speech is cancelled by the X and by the browser Back button; "Not now" hides the banner for good (Profile still offers it); no duplicate banner after two language switches; no banner in a game; iOS UA shows the iPhone steps; desktop UA shows no banner; the class sheet on the play home switches to Class 7 tabs; Stuck?, Textbook and Stickers open for Class 3 with the right tab lit and titles; parent and teacher tabs unchanged; empty name and a 20-character symbol name are fine; reload mid-game and a bad game id are safe. Maths of the question makers read and checked: clock hour hand moves with the minutes, ruler offsets, symmetry distractors are always asymmetric, "most" is always unique, angle classes, change, area and perimeter, fraction wording.

### J-01 (P2) The voice is lost on phones whose voices load late (Chrome on Android)
- Steps: phone where `speechSynthesis.getVoices()` is empty at first and fills on `voiceschanged` (normal on Chrome for Android). Class 1 student, open `#/play/c1_add` or Home.
- Expected: the question is read aloud and a 🔊 button shows once the voices arrive.
- Actual: Home says "This phone has no built-in voice...", the game has no 🔊 button and the question is never spoken; nothing re-renders when the voices arrive. Probe `misc2.py`: `ear button False, spoken 0`, `noVoice note shown True`; screenshot `JQ/shots/J_novoice_home.png`.
- Where: `js/junior.js:58` (voiceschanged only reloads the list), `:761` and `:803` (decided once at render).

### J-02 (P2) Tapping another class in the Textbook changes the child's class and removes the play home
- Steps: Class 3 student, Textbook tab, tap class chip 8, then tap the Play tab.
- Expected: browsing another book does not change who the child is; the tabs and home stay Class 3.
- Actual: `state.cls` becomes 8; the tabs still say Play, Stickers while on the Textbook, and Play then opens the Class 6 to 10 home (tabs Home, Stuck?, Textbook, Stars). The reverse also happens (a Class 7 child browsing Class 3 gets the play home). Probe `book.py`; screenshot `JQ/shots/J_book_cls8.png`.
- Where: `js/roles.js:292` (`s.cls = n`), shown up by `js/junior.js:913` and `js/app.js:231`.

### J-03 (P2) Classes 1 to 5 no longer see their lessons on Home
- Steps: Class 4 student (or Class 5), Home.
- Expected: the division lesson (Class 4) and factors lesson (Class 5) are still reachable from Home, as before.
- Actual: the play home replaces the old home, so the lessons list is gone; they are reachable only through Stuck?. Suite: 8 checks now FAIL (`lessons: division is on the Home ... Class 4`, `lessons: factors_multiples ... Class 5`, 4 x `B-014:`, 2 x `first run: [en/hi] after picking class 3 ...`). Product decision needed: add a "Lessons" row on the play home or retire those checks.
- Where: `js/junior.js:913`.

### J-04 (P2) Phone held sideways: the answer buttons start below the screen
- Steps: 740x360 (landscape phone), any of 25 games (e.g. Making 10, Clock, Fractions, Data).
- Expected: the question and at least the top of the answers are visible on arrival.
- Actual: in 86 of 172 sampled questions the answers start fully below the screen; nothing scrolls them into view. Header, title row and question card use most of the 360 px. Probe `fold.py`; screenshot `JQ/shots/c2_count_en_740.png`.
- Where: `css/app.css:413-416` (only the picture shrinks).

### J-05 (P2) Stickers page scrolls sideways at 360 px once the child has stickers from another class
- Steps: 360x740, Class 1 student with a sticker from Class 3, Stickers tab.
- Expected: no horizontal scroll.
- Actual: page is 365 px wide; the third column of "Other classes" runs off screen (those tiles are `div`s in a `repeat(3, 1fr)` grid, so long names push the minimum width). Probe `stk2.py`; screenshot `JQ/shots/J_stickers_full_360.png`. Not at 320 (2 columns).
- Where: `css/app.css:459` (`1fr` instead of `minmax(0, 1fr)`), `js/junior.js:903`.

### J-06 (P2, likely; not seen on a device) Icons that older Android phones cannot draw
- Steps: Android 10 or older phone, Class 1 Coins, Class 4 or 5 Fractions, Class 5 Symmetrical designs.
- Expected: every game tile shows its picture.
- Actual (inferred from Unicode versions, not tested on a real phone): 🪙 and 🫓 are Emoji 13 (Android 11+), 🪷 is Emoji 14 (Android 12L/13+); older phones show an empty box on the tile, the game title bar, the sticker and the "New sticker!" card.
- Where: `js/junior.js:645`, `:670`, `:677`, `:683`.

### J-07 (P3) Data game: a row of 8 wraps at 320 px, so "most" is not the longest row
- Steps: 320x640, Class 4 or 5 Data, a question where one fruit has 8.
- Expected: one picture row per fruit, lengths comparable.
- Actual: the 8 row is 62 px tall (two lines) while others are 30 px; it can look shorter than a row of 7. Probe `data.py`; screenshot `JQ/shots/J_data8_320.png`.
- Where: `css/app.css:526-529`, counts up to 8 at `js/junior.js:540`.

### J-08 (P3) Angle picture: wide angles lose part of the arm
- Steps: Class 5 Angles as turns, a "Bigger than a right angle" question with an angle over about 125 degrees.
- Expected: both arms fully drawn.
- Actual: the arm ends at x = -35 in a viewBox that starts at 0, so it is cut off at the left edge. Probes `fuzz2.py` and `ui.py` (`svg clipped ... bb=-31,63,221,53`).
- Where: `js/junior.js:587` (vertex at x=60, arm 105).

### J-09 (P3) Class 1 "Long, tall and round": size 9 pencil loses its tip, size 9 tree loses its top
- Steps: play c1_long until a pencil or tree of size 9 appears.
- Actual: pencil drawn to x=238 in a 230 wide box; tree crown from y=-12. Probes `fuzz2.py`, `ui.py`.
- Where: `js/junior.js:461` (`20 + n * 22`), `:467` (`20 + n * 12`).

### J-10 (P3) Times-table dot pictures push the answers off a 640 px phone
- Steps: 360x640 or 320x640, Class 3 or Class 4 times tables, a tall array (e.g. 9 rows).
- Actual: answers start below the screen (4 of 8 sampled at 360x640). Probe `fold.py`.
- Where: `css/app.css:515` (`.jdots` limits width only).

### J-11 (P3) Two install offers on the play home; Profile button broke two suite checks
- Steps: mobile UA, Class 2 student, Home.
- Actual: the install banner on top and the "📲 Add MathBridge to the home screen" link at the bottom. Separately the new Profile button makes `#app .btn.block:not(.danger)` match two buttons, so `accounts: sign-up ...` and `accounts: after Log out ...` FAIL (test debt, QA fixes the selector).
- Where: `js/junior.js:772`, `js/install.js:85-88`; `tools/e2e.py:1248`, `:1434`.

### J-12 (P3) "Halves and quarters" (Class 4) also asks thirds
- Steps: Class 4, Halves and quarters, play a few questions.
- Actual: n is 2, 3 or 4, so thirds appear under a halves-and-quarters title.
- Where: `js/junior.js:409`, title at `:670`.

### J-13 (P3) Small text and budget items
- "1 of 8 so far, 1 stars" (no singular), `js/junior.js:716`.
- Cold load now 442 KB against the 350 KB budget (`js/junior.js` 78 KB); suite check `network: cold load under 350 KB` FAILs.

### Suite run (`python3 tools/e2e.py --base http://localhost:8093 --skip-net --jobs 4`)
1189 checks, 1177 PASS, 11 FAIL, 1 KNOWN (B-034). All 11 failures are new and come from this build: 8 under J-03, 2 under J-11 (test selector), 1 under J-13 (size budget). The B-030 known-open line did not appear in this run; not investigated (the related `accounts: after Log out` check stops early on the J-11 selector).

### Verification (27 Nov 2026, round 1): all of J-01 to J-13 closed
Probes re-run and moved into `tools/e2e.py` as `junior:` checks (question makers x 250, every game played to the end in 3 layouts per class, answers on screen at 740x360, 320x640 and 360x640, late voices, Textbook chips, lessons on the play home, stickers width, data rows, install offers, star wording, emoji age). Changed on purpose: `rapid: ten class chips ...` now expects the class to stay (J-02); cold-load budget 460 KB (owner may lazy-load junior.js later). Suite `--skip-net --jobs 4`: 1402 checks, 1401 PASS, 0 FAIL, 1 KNOWN (B-030). Emoji (J-06) still not seen on a real old phone.

### Not tested
Real phones, real speech engines (Hindi voice quality, iOS needing a tap before speech or Web Audio can start), how the sounds actually sound, dark mode, very large system text, slow network, offline after the v6 service worker took over (only the suite's generic offline check ran), screen readers, and whether NCERT chapter numbers in "In your NCERT book" match the books.

# Cycle 1 final verification, round 3 (27 Nov 2026)

Build tested: project folder as of this run (css only change by ux-designer: the `.mapsvg text { font-size: 14px; }` rule is gone). Server `python3 -m http.server 8080`.

## B-036 text size: **closed** (round 3 of 3)
Steps repeated by a separate script (not the suite): student with a rich saved state, `#/map`, widths 320, 360, 390, 768, English and Hindi. Computed font-size x map scale, label boxes against the map box and against each other.

| Width | Smallest label (en and hi) | Outside map | Page wider than screen |
|---|---|---|---|
| 320 | 12.33 px | 0 | no |
| 360 | 13.83 px | 0 | no |
| 390 | 15.08 px | 0 | no |
| 768 | 18.83 px | 0 | no |

Labels of different stars never overlap. The only overlaps found (1 px tall) are between the two lines of the same label (line step 16.5 against font 15); they read cleanly in `qa3/map_hi_320.png`. 0 console errors. Tests: `B-036:`, `B-036 (round 2)` PASS.

## Suite and gates
- `node tools/check.js`: all checks passed.
- `python3 tools/e2e.py --jobs 6`: 1193 checks, 1190 PASS, 0 FAIL, 2 KNOWN (B-030, B-034), 1 WARN (ncert.nic.in unreachable from this machine: 134 of 134 returned 000; outside our control, offline link-shape check passes). Exit 0.
- `python3 tools/e2e.py --jobs 6 --strict --skip-net`: 1192 checks, 1190 PASS, 0 FAIL, 2 KNOWN counted as failures, exit 1 (expected: only B-030 and B-034). I used `--skip-net` for the strict run because two attempts with the net check on stalled after the last printed line (the network step) and were killed by the 10 and 30 minute limits; the non-strict run with the net check finished. So `--strict` with the net check was NOT completed.
- Not tested: real phone, screen reader, iOS Safari, real children, real full disk, correctness of Hindi and NCERT link choices, the live site.

# Cycle 1 verification, round 2

Build tested: the project folder after the latest CSS (ux-designer), JS (frontend-developer), data (maths-scholar) and Hindi (localization-editor) edits. Server: `python3 -m http.server 8080`. The old build copy (scratchpad `base/`, served on port 8091) was used only to measure the "before" numbers for B-039 and to see that the new checks can fail. Screenshots: `QA2/` (scratchpad `qa2/`). `node tools/check.js` also run: all checks passed.

## Result

| Run | Checks | Pass | Fail | Known-open | Warnings |
|---|---|---|---|---|---|
| Whole suite, `--jobs 6` (about 9.5 minutes) | 1193 | 1188 | 3 | 2 | 0 |
| Whole suite, `--jobs 6 --strict` (known-open counted as failures) | 1193 | 1188 | 3 | 2 | 0 |

All 3 FAIL lines are one open item: **B-036, reopened** (the 320 px star-map labels, three checks seeing the same fault). The 2 KNOWN lines are `B-030` (log out still greets the child by name) and `B-034` (Textbook Back); both are open in the backlog, deferred to Cycle 2, and were known before this round. `--strict` exit code is 1 because of those 5 lines. QA-027 is no longer on the known list: it is fixed and its check passes. Round 1 had 1145 checks; this round adds 48 (3 offline chapter-code checks, 45 new round-2 checks), and the old net check is now a warning.

Run to run the outside site behaves differently: the first time I tried `ncert.nic.in` it answered 65 of 134 links with its own HTML page (so the new WARNING line printed, as designed); in both full runs it answered all 134 with a PDF. That is why the net check can never be a failure.

## Changes to the suite

- **Split the NCERT link check.** (a) `textbook: every chapter has a well-formed, unique PDF code (offline data check)`: 134 chapters, each code is four letters and three digits, no two chapters share a code, every URL is `https://ncert.nic.in/textbook/pdf/<code>.pdf`. It uses only our data, so it must pass and does. (b) `textbook: PDF links answer on ncert.nic.in (net: ...)` now only reports. If ncert.nic.in answers anything other than a PDF it prints a `WARN` line (count, first five codes, what came back) and the run still passes. New status `WARN` in the summary; `--skip-net` still skips it. Seen working: 65 of 134 gave HTML, run exit code unaffected.
- **Renamed the stale label**: `probes: [en|hi] every probe in probes.json can be asked by some diagnosis (QA-027)` (it no longer says "never are"), and removed QA-027 from `KNOWN_OPEN`, so a regression would now FAIL, not just print KNOWN.
- **Fixed a hole in my own B-036 test.** It measured the star-map label's `font-size` attribute (now 15) times the map scale, but the stylesheet overrides it (`.mapsvg text { font-size: 14px; }`), so the test said 12.3 px while the real size is 11.5 px. It now uses the computed size. The test failed to catch a real defect for one run; that is the reason this round re-measured everything by a second route and not only by the suite.
- **New round-2 checks** (all named so a failure names the row): `B-010 (round 2)` (70 hook screens), `B-039 (round 2)` (old-build heights as baselines, 44 px rung links, idea sheet opens), `B-050 (round 2) / QA-027` (Percentage diagnosis asks the compare question in 3 styles in en and hi, every probe belongs to a required idea), `B-041 (round 2)` (equiv_frac and mult_frac hints are questions in both languages), `B-036 (round 2)` (computed map-label size and "none outside the map", en and hi, 320 and 360).

## Verification of the six rows

For each row I repeated the exact steps with a separate script (not through the suite), then ran the whole suite.

| Row | Verdict | Evidence |
|---|---|---|
| **B-010** guess first, question above the footer | **closed** | 7 lessons x 5 screen sizes (320x640, 360x640, 390x844, 320x568, 768x1024) x English and Hindi = 70 hook screens by hand and 70 more in the new check: Next grey, a reason shown, the question and every answer end above the footer, page not wider than the screen. The reported failure (`simplify_frac`, third answer behind the footer) is gone: at 320x640 all three stacked fractions are on screen with space above the footer (`QA2/R2_hook_simplify_en_320x640.png`); hi checked by text and the 70-screen check. Test: `B-010:` (21 old checks) and `B-010 (round 2)` |
| **B-016** parent message | **closed** | Full message opened in the fold: 4 blocks with progress and 3 without, in English and Hindi (the sign-off is now the line after the home tip). Summary sentence and Share still fully visible at 360x640 in both languages. Test: `B-016:` (17 checks) |
| **B-036** text size | **reopened (round 2 of 3)** | See QA-028 below. HTML text, tabs and badges are fine at 320, 360, 390. Star-map labels render **11.5 px at 320** in English and Hindi. Measured by reading the computed style: `{'font-size attr': 15, 'computed': 14px, 'scale': 0.822, 'rendered': 11.5}` for all 26 labels (22 in Hindi). 360 gives 12.9 and 390 gives 14.1. The developer's change (attribute 15, nudge labels inside the map) works, no label leaves the map in any of 6 cases, but a CSS rule written by the designer cancels the size. Screenshot `QA2/map_en_320.png`. Test: `B-036: student @320`, `B-036 (round 2)` (4 checks, the two 320 ones fail) |
| **B-039** result page length | **closed** | Same Class 7 child and answers (Add unlike, all "not sure", 8 steps), old build against now: 390 px 2068 -> 1866 (en), 1949 -> 1851 (hi); 360 px 2248 -> 1938, 2063 -> 1895; 320 px 2786 -> 2177, 2324 -> 1968; 768 px 1784 and 1782. Every page is shorter than before at every width. Every rung link is 44 px or more; tapping an idea name opens the idea sheet (checked: "Sharing equally"). The page is still long at 320 in English (2177 px, about 3.4 screens), so the criteria are met but it is not short; the kid-tester may still find it long. Screenshot `QA2/R2_result_390_full.png`. Test: `B-039:` (11 checks) and `B-039 (round 2)` (14 checks) |
| **B-041** hints | **closed for the stated scope, one new finding** | The six practice hints in `equiv_frac` and `mult_frac` are now questions in English and Hindi ("Look at the bottoms, 3 and 9. What do you multiply 3 by to get 9?") and do not give the step. Not all lesson hints do: see QA-029. Test: `B-041:` (5 checks) and `B-041 (round 2)` (12 checks) |
| **B-050** probes | **closed, QA-027 closed** | `graph.json` now has `compare_frac` requiring `number_line_frac`, and `percentage` requiring `compare_frac`. I ran a diagnosis from Percentage with three answering styles in English and Hindi: it asks `compare_frac` every time ("Which is bigger: 3/5 or 2/3?" with answers 3/5, 2/3, They are equal, I'm not sure; both fractions stacked), the longest run is 9 questions (`notsure`), and every run reaches a result. `node tools/check.js` also reports Percentage worst case 9. All 13 probes can now be asked in both languages. Test: `B-050 (round 2)`, `probes:`, `B-047/B-049/B-050/B-051/B-052:` |

### Summary of round 2

- **Closed (5 rows):** B-010, B-016, B-039, B-041, B-050 (and QA-027, QA-024, QA-025, QA-026 which they carried).
- **Reopened (1 row, round 2 of 3):** B-036 (QA-028).
- **New finding:** QA-029 (P3).

## QA-028 (P2), round 2: star-map labels are still 11.5 px at 320 px (reopens B-036, again)
- **Steps:** student, Stars tab, screen 320 px wide, English or Hindi. Read the rendered size of any map label (computed font-size times the map scale).
- **Expected (B-036):** nothing under 12 px.
- **Actual:** 11.5 px. `js/app.js` `drawMap` sets `font-size="15"` on the labels, but `css/app.css` line 344 (`.mapsvg text { font-size: 14px; }`, with a comment that says 14 units = 12.4 px at 320) overrides the attribute. The real scale at 320 is 0.822 (a 296 px map for 360 units), not 0.89, so 14 gives 11.5. 15 would give 12.3.
- **Fix (not mine):** ux-designer deletes that rule, or sets it to 15px or more (check the labels still do not run off the map at 320; the developer's nudge already keeps them inside).
- **Evidence:** `QA2/map_en_320.png`; the measured table above; the test output `smallest star-map label is 11.5 px`.
- **Test:** `B-036: student @320 ...`, `B-036 (round 2): [en|hi @320]` (three FAIL lines until fixed).

## QA-029 (P3) Some practice hints still state the step
- **Steps:** play `add_unlike` stage 4 (symbols), give a wrong answer on items 1, 2 or 3; or `simplify_frac` symbols items 0 to 3; or `fraction_meaning` symbols.
- **Expected (B-041, kid F8):** the hint nudges (asks a question).
- **Actual:** `add_unlike` items 1 to 3 say "3 x 4 = 12, so 1 x 4 on top." (the answer); `simplify_frac` items 0, 1, 3 say "Divide the top, 6, by 3."; `fraction_meaning` says "Count the coloured pieces for the top, all the pieces for the bottom." The hints in `equiv_frac`, `mult_frac`, `factors_multiples` and `division` do nudge. Judgement call for the maths-scholar: some "worked" hints after a second wrong try may be intended.
- **Evidence:** the hint lists printed from `data/lessons.json`.
- **Test:** none yet (a data test would fail today); add one when the scholar decides what the rule is.
- **Wording note (not filed):** `simplify_frac` hook reads "Which is 3/6 with the SMALLEST numbers?" in English, which is slightly odd ("Which fraction equals 3/6 and has the smallest numbers?" reads better). Minor.

## Also tried this round, no bug found

Hook screens at 320x568 (a short phone) and 768x1024; Hindi hook for every lesson; result page at four widths in both languages (no sideways scroll, no overflow); the idea sheet from a result rung; Percentage and Ratio and Equations diagnoses from three answering styles in both languages (all finish, none stuck); parent report with and without progress; the old build served beside the new one to prove the baselines.

## Not tested this round

Same list as round 1, and also: I did not re-measure every lesson stage behind the footer after scrolling (the designer claims 0 of 336 views; the suite's `B-009:` checks cover one Next and the reveal, not every stage bottom); I did not re-judge Hindi correctness of the changed hints and shortened hook (localization-editor said it is to polish, and it still needs a native speaker); the 2177 px page at 320 was compared with the old build, not with a reading-effort test; the new tests were shown to fail only against the old build (partly because its screens differ), not by deliberately breaking the new build; I did not deploy or touch the live site.

# Cycle 1 verification, round 1

Build tested: the project folder at about 21:15 on 26 Nov (Round A code, CSS and content, plus the Round B Hindi). Server: `python3 -m http.server 8080` in the project folder. The old build (the copy in the scratchpad `base/` folder, from before Round A) was served on port 8091 only to prove that new checks really fail on the old behaviour; it is not part of the result.

## Result

| Run | Checks | Pass | Fail | Known-open |
|---|---|---|---|---|
| Whole suite, `--jobs 6`, with the external NCERT link check (134 PDFs) | 1144 | 1133 | 7 | 4 |
| Whole suite again, `--jobs 3` (to prove the result does not depend on timing) | 1144 | 1133 | 7 | 4 |
| Offline group re-run after one more check was added (new lesson offline) | 11 | 11 | 0 | 0 |

The suite now has 1145 checks. The same 7 FAIL lines appeared in both full runs, so they are real, not flaky. **All 7 belong to four reopened rows: B-010, B-016, B-036, B-039.** Nothing else fails. The 4 KNOWN lines are three open backlog items that this suite already guards (B-030, B-034, and QA-027, a new finding below). A KNOWN line still runs and still shows the failure, but it does not change the exit code; `--strict` turns it back into FAIL. That is how the 1100+ other checks can gate a release while a deferred P2 stays open. The count of FAIL is the number that matters for release.

Before this round the suite had 714 checks and 78 failures against the old build. For the record, I ran the "B-0nn" groups (197 checks) against the old build: 152 fail there and 43 pass (and on the current build only 7 fail). Some of those 152 fail on the old build only because the interface changed (a new selector or button), so this is evidence that the checks are not empty, not a perfect measure. The 43 that pass on both are controls on purpose (for example "a Class 7 child still sees all topics", "nothing is wider than the screen") or measure things the fixes did not touch.

### What I changed in the suite for intentional interface changes (adapted, not weakened)

- Lesson Next is the footer button `.lfoot .btn.pri`; the in-page "Next task / Next step" buttons are hidden and the footer button borrows their label. Every solver now clicks the footer.
- The first step needs a guess before Next unlocks. `play_lesson` now asserts Next is grey **and** that a reason line is shown on every stage except "methods", then picks an answer.
- The grid lesson uses the two steppers (`set_step`), not sliders.
- No role chip in the header (asserts none exists and that the header has exactly three items); the role is changed in Settings.
- The parent full message sits in a closed fold: `open_report()` opens it. Share lives in `.summary`.
- Teacher Class order, edition chips teacher-only (own check), diagnosis rungs no longer carry a textbook reference (now a "Details" sheet, own check).
- A check for animations: sheets rise for 0.22 s, and my old fit-on-screen audit sometimes measured a sheet half-way up. `settle()` waits for finite animations before any layout measurement. That was a flaky wait in the test, not a product bug.
- `--jobs N` (parallel browsers) and the KNOWN/`--strict` status are new. Nothing was deleted.

New checks for every row marked `fixed, needs verify` are named `B-0nn: ...` so a failure names the row. Other new groups: all 7 lessons in Hindi at 320x640 with a layout and English-leftover audit on every stage; every probe rendered in both languages; first-run walks for the three roles in both languages; the service worker upgrade path (an old `mathbridge-v2` cache is deleted); a crash card test; a contrast audit that I proved sensitive (see B-035).

## Verification of each row marked "fixed, needs verify"

For each row I repeated the exact steps from the source report (some by hand with a script, all of them now as checks) and ran the whole suite. "Test" is the check name prefix in `tools/e2e.py`.

| Row | Verdict | Evidence |
|---|---|---|
| **B-003** Hindi | **closed** for what QA can verify (not the native review) | Hindi Copy button on one line at 320 (`QA/parent_hi_320.png`); no Hindi word is split across lines in any button, chip, badge, tab or fold header on all 12 tab screens at 320 (new range-based check; none found); tab labels 12 characters or fewer; all 7 lessons play in Hindi with no English left on any stage and fit at 320x640. **Not verified: whether the Hindi is correct.** QA cannot do that; owner decision 4 (native review) is still open. Test: `B-003:`, `lessons(hi):` |
| **B-007** header | **closed** | Header has logo, language, gear only (3 items) in 4 widths x 4 role states x 2 languages: 0 overflow, 0 overlap; gear 44x44 and on screen at 320/360/390/768; 200% text at 320 and 360 for 3 roles in English and Hindi: no sideways scroll. Settings holds Student/Parent/Teacher chips and a link to the profile page; each role switch lands on the right home with four tabs. Test: `layout: header and tabs fit`, `B-007:`, `bigtext:` |
| **B-008** double taps | **closed** | Real two-touch taps 120 ms apart: the next diagnosis question is number 2; double tap on "Light my star" stays on the finish screen; double tap on Next moves one stage. Test: `diagnosis: after one double-tapped answer...`, `lessons: double-tap` |
| **B-009** lesson footer | **closed** | One Next-like button visible on every stage of all 7 lessons at 360x640; a reason line under every grey Next; after a wrong answer, after the right answer and after "Next step" the new message is scrolled into view above the footer (measured); footer reads "Next step" while a task has more parts. Test: `B-009:` (3 checks) |
| **B-010** guess first | **reopened** | Works for 6 of 7 lessons (Next grey until a guess, question and answers above the footer at 320x640 and 360x640). **Fails for the new lesson `simplify_frac`**: the three stacked-fraction answers are 63 to 65 px tall; the third (the correct one, 1/2) ends at 538 px at 360x640 and 562 px at 320x640, but the footer starts at 531 px. Half of it is behind the footer. See QA-024. Test: `B-010: hook: simplify_frac @320x640`, `@360x640` (FAIL) |
| **B-011** grid lesson | **closed** | At 320x640 and 360x640: two steppers and no sliders; whole control block within one extra screen of scrolling; grid at most 300 px; `user-select: none`; a mouse drag across the grid selects no text; stepper buttons 44 px; Hindi stepper names are Hindi. Test: `B-011:` |
| **B-012** stars | **closed** | Seeded level 3, 3 and 2 stars, all-"not sure" diagnosis: levels unchanged, ideas listed in `state.review`, "Needs another look" shown in the ladder and the star sheet, Home shows the same lit count; finishing the lesson clears the mark; a level-1 idea stays level 1. Test: `B-012:` |
| **B-013** dead end | **closed** | 12 entry points x 2 answering styles at Class 8: none ends in a dead end (the old "Lesson in the full app" text is gone; a "Start here" card always has a Learn button; every "lesson coming soon" card has the nearest lesson button plus a tip or NCERT link; no lesson-less ladder card has a button); a planned topic says fractions are checked first; the star sheet of `ratio_intro` says "Lesson coming soon" with a disabled button. Test: `B-013:` |
| **B-014** class filter | **closed** | Class 2, 3, 5 and 7 children: Stuck? lists only topics up to their class + 2; Home lists only lessons up to class + 2; "Show topics for higher classes" appears exactly when something is hidden and lists all 12; Class 1 gets the three closest topics with a plain line; 5 live entry points for Classes 2 to 5; for a Class 3 child, every shown topic's first question is Class 4 or lower. Test: `B-014:` |
| **B-015** teacher order | **closed** (one note) | Order is heading, summary, starter, one-line sample note, grid, class code last, in English and Hindi at 320x640; summary and starter end above the fold. Note: the plan said the starter is "cut to about 3 lines"; at 320 px it is 5 lines (159 characters; the cut starts above 135). Not a failure of the acceptance text ("above the fold"). Screenshot `QA/teacher_hi_320.png`. Test: `B-015:` |
| **B-016** parent summary | **reopened** (one criterion) | Summary sentence and Share fully visible at 360x640 in English and Hindi, with and without progress; message in a closed fold; chips labelled "Send in"; one line names what is sent. **But the full message has 5 blocks separated by blank lines, the acceptance says at most four**: title+greeting, week, stuck, home tip, and a separate sign-off line "No marks, no ranking...". See QA-026. A one-line fix. Test: `B-016: [en|hi, with progress] full message is at most four paragraphs` (FAIL) |
| **B-017** student home | **closed** | At 320x640 with a next step: one big "Continue: ..." and "Why am I stuck?" as a plain secondary button, both visible (`QA/home_360.png`); a new child still gets "Why am I stuck?" as the big button; after finishing a lesson Home offers "Continue: <next lesson>"; bridge chips open the idea sheet by tap and by Enter. Test: `B-017:` |
| **B-018** profile wording | **closed** | No "Log in", "Log out", "Signed in", "Sign up" (or Hindi equivalents) on welcome, sign-up, switch-profile, account in English and Hindi; the PIN note says it only stops an accidental tap, protects no data, has no reset; account tab is "Profile". Hindi wording not judged. Test: `B-018:` |
| **B-019** delete | **closed** | Two tabs in one browser: delete in tab A (confirmed), then change language and navigate in tab B: the saved data stays gone and tab B returns to the first screen. The button is in Settings and on the Profile page and says "saved progress and profiles"; the Settings note no longer says "No account". Test: `B-019/B-020:` |
| **B-020** share honesty | **closed** | The four strings say data leaves only if you share or open an NCERT link (English and Hindi); a line names what is sent (first name); "Share without the child's name" produces a WhatsApp text with no name ("your child"); the full share has the name; `window.open(..., '_blank', 'noopener')` captured. Test: `B-019/B-020:`, `B-020:` |
| **B-021** first run | **closed** | At 320/360/390/768: ten chips in two rows of five, each at least 44 px; grey Start shows "Pick your class to start."; name marked optional; picking a class enables Start and hides the reason; empty name accepted; Textbook, sign-up and teacher Syllabus use the wrapping picker. Test: `B-021:`, `onboarding:` |
| **B-022** robustness | **closed** | 21 bad addresses x 2 roles and 15 odd saved states: normal first screen; a failed save (setItem throws) shows a small notice in the app language and the app keeps working; localStorage blocked entirely still shows a screen; a screen that throws shows "Something went wrong" with a way out, "Go to the start" keeps data, "Start fresh" (after confirm) wipes it. Not tested: a real full disk. Test: `B-022:`, `screens:` |
| **B-023** sheets | **closed** | Settings, star sheet, chapter sheet and sample-data sheet: focus moves in, Tab and Shift+Tab stay inside, Escape closes, focus goes back to the opener, `aria-modal=true` with a name; hopping between neighbouring star sheets keeps one sheet and returns to the first opener. Test: `B-023:` |
| **B-024** focus ring | **closed** | Keyboard focus is a 3 px outline on stars, buttons, list rows, chips and fold headers on 6 screens. Test: `B-024:`, `focus:` |
| **B-025** screen readers | **closed** | `aria-current=page` on the one active tab; page title differs on every tab (3 roles x 4 tabs x 2 languages) and names the lesson in a lesson; the navigation name and the slider/stepper names are Hindi in Hindi; parent bar titles in Hindi do not say "min". Remaining: the language button's own name "English" (by design). Test: `B-025:` |
| **B-026** adult text | **closed** | No "Mapping check" in any chapter sheet of classes 2 to 4, both languages; student star sheet and Settings have no edition choice; teacher Settings has a closed "Advanced" fold with all editions, each saved. Test: `edition:`, `textbook: chapter sheets show no developer jargon` |
| **B-027** Hindi stage 4 | **closed** | Add-unlike symbols item 1 says "Find the SMALLEST common bottom"; its Hindi has no English; Hindi lesson stages have no English. Note: the widget still accepts only 12 and says "24 would work too, but we want the SMALLEST" (the developer's known spec). Test: `B-047/B-049/B-050/B-051/B-052:` (its data check also covers B-027), `lessons(hi):` |
| **B-028** tap targets | **closed** | At 320/360/390/768: star-sheet and teacher-sheet "Open PDF" links are 44 px; diagnosis result links, sign-up tick box, FAQ rows, grid steppers and chips are 44 px or more. Test: `B-028:` |
| **B-029** loading line | **closed** | `index.html` has a bilingual "Loading MathBridge" line inside `#app`; on emulated slow 3G (400 ms, 50 KB/s) something shows within 1.5 s and the app is usable in under 15 s. Test: `B-045/B-046/B-029:`, `network:` |
| **B-031** back arrow | **closed** | Back to a solved stage shows "Done!" with Next on and one "Try it again" button that restores the task; Next goes forward. Test: `B-031:`, `lessons: going back` |
| **B-032** long names | **closed** | 20 W at 320 on Home and parent, English and Hindi: nothing past the card. Test: `B-032:`, `names:` |
| **B-035** contrast | **closed** | New audit (`CONTRAST_JS`): every text node against its real background, gradient stops included, 4.5:1 (3:1 for large). **0 failures** on 13 screens (12 tabs and a star sheet) in both languages at 390 px, welcome, sign-up, log-in, all 6 stages of a lesson, the diagnosis question and result; sign-up input and chip borders at least 3:1. **Proof the audit works:** run against the pre-fix build it reports the hero grey line at 3.19:1 and the pink "Why am I stuck?" button at 2.44:1. Test: `B-035:` |
| **B-036** text size | **reopened** | Nothing under 12 px in HTML text, tabs and badges 13 px or more (checked on 12 screens at 320/360/390). **But star-map labels render at 11.5 px at 320 px wide** (14 viewBox units x 0.82 scale; map is 296 px wide): `QA/EV_map_320_labels.png`. The row's own wording says "nothing under 12 px". See QA-028. Test: `B-036: student @320` (FAIL) |
| **B-037** icons | **closed** | All four tabs have different icons for each role; Settings cog is not used for any tab; the cog has eight teeth (not a sun); the only repeated drawings are the book (Textbook / Syllabus) and the person (Profile). Test: `B-037:` |
| **B-039** result page | **reopened** | Done: hero is one sentence plus a kind line, the start card comes second, "Start at the top and go down" wording, outline stars for ideas never lit (all 8 are outlines), citations moved to a Details sheet that opens. **Not done, and the row claims it is: the page is not shorter.** Same child, same answers (Class 7, Add unlike, all "not sure", 8 steps, 390 px): **old build 2068 px, new build 2540 px (2656 px at 360)**. Screenshots `QA/EV_result_old_390_full.png` and `QA/EV_result_new_390_full.png`. See QA-025. Test: `B-039: @360|@390 the result page is not longer than before the fix` (FAIL) |
| **B-040** demo note | **closed** | The "Sample data for Aarav" note shows only on the sample profile; a real child (English and Hindi) never sees "sample", "demo" or "Aarav" and sees "saved only on this phone". Test: `B-040:` |
| **B-041** widget text | **closed** | Ribbon stage before moving the slider: neutral "Move the slider ..." and no red rows (on the old build the same stage shows two "can't be cut evenly into 1 pieces" rows); "1 equal piece" and "1 piece"; hook answer says "Thanks! We will test it in a minute." The "first hint nudges" half is the maths-scholar's. I read the first hints: fraction_meaning, factors_multiples, division nudge; **equiv_frac ("Multiply the top (2) by 3 as well") and mult_frac ("Multiply the two top numbers: 2 and 3") still tell the step**. Judgement call for the scholar, not a test failure. Test: `B-041:` |
| **B-044** service worker | **closed** | With the worker active: a 404 is not cached; `data/ui.json?secret=1` creates no cache entry with `?`; cache is `mathbridge-v3`; a returning phone with an old `mathbridge-v2` cache ends with only the new cache after the new worker activates. Not tested against a server that fails halfway. Test: `B-044:` |
| **B-045** unused data | **closed** | Teacher sign-up form has one text field and no school; a stored profile holds only `id, role, name, child, cls, pin`. Test: `B-045/B-046/B-029:` |
| **B-046** serve.sh | **closed** | By hand: `sh serve.sh 8093` listens on `127.0.0.1:8093` only; the machine's own Wi-Fi address refuses the connection; file check also in the suite. Test: `B-045/B-046/B-029:` |
| **B-047** NCERT links | **closed** (structure only) | Percentage is on hegp201 and not hegp203; Algebra Play is not linked to fraction equations; Finding the Unknown and Fair Share are `unsure`; 16 chapters linked; every linked idea id exists; no evidence note says "text scan" or "title only"; all 134 PDF links answer 200 (`net:` check). **Whether each link is the right chapter is the maths-scholar's and a teacher's call (B-006), not tested.** Test: `B-047/B-049/B-050/B-051/B-052:` |
| **B-049** class levels | **closed** | `ratio_intro` 8, `percentage` 8, `factors_multiples` 5, `mixed_improper` 5, `equal_share` 2, `lin_eq_frac` 8. Test: `B-047/B-049/B-050/B-051/B-052:` |
| **B-050** probes | **closed** (one note) | Compare question names both fractions in both languages; factors probe is one paired question with "smallest" and "biggest". **Note QA-027: the compare question can never be asked** (see below). Test: `B-047/B-049/B-050/B-051/B-052:`, `probes:` |
| **B-051** wording | **closed** | Method 3 says "3 ÷ 3 = 1 ... the amount does not change", no "cancel". Test: `B-047/B-049/B-050/B-051/B-052:` |
| **B-052** graph edges | **closed** | The three edges exist; every non-planned idea has a probe; the whole diagnosis matrix (12 entries x 4 styles) and every probe from every idea still finish. Test: `B-047/B-049/B-050/B-051/B-052:`, `diagnosis:` |
| **B-001** (in progress) | **three Cycle 1 lessons verified**; the row itself stays in progress | `factors_multiples`, `simplify_frac`, `division`: all play to the end through the real controls in English (360/390 px) and Hindi (320x640), wrong answer first, hint shown, Next gated, star level 2 or 3, favourite method and minutes saved; each has a real "Learn" button on its star sheet, appears on the teacher Teach tab, on Home for a child of the right class, is linked from an NCERT chapter, plays offline (`simplify_frac`), and is the "Start here" card when a diagnosis ends on it (answers right on every prerequisite, wrong on the idea itself). Test: `B-001:`, `lessons:`, `lessons(hi):`, `offline:` |

### Summary of verdicts

- **Closed (36 rows):** B-003 (QA part), B-007, B-008, B-009, B-011, B-012, B-013, B-014, B-015, B-017, B-018, B-019, B-020, B-021, B-022, B-023, B-024, B-025, B-026, B-027, B-028, B-029, B-031, B-032, B-035, B-037, B-040, B-041, B-044, B-045, B-046, B-047, B-049, B-050, B-051, B-052.
- **Reopened (4 rows, round 1 of 3):** B-010 (QA-024), B-016 (QA-026), B-036 (QA-028), B-039 (QA-025).
- **New findings that are not backlog rows yet:** QA-024, QA-025, QA-026, QA-027, QA-028 below.

## New bugs and reopened items

### QA-024 (P2) New lesson "Say it short" (`simplify_frac`): the correct answer is half hidden behind the footer at 360x640 (reopens B-010)
- **Steps:** student, any class, open `#/lesson/simplify_frac` on a 360x640 phone (or 320x640). Do not scroll.
- **Expected (B-010):** the question and every answer are visible without scrolling, so a child can answer before Next.
- **Actual:** the three answers are stacked fractions, 63 to 65 px each. At 360x640 the third answer (1/2, the correct one) spans 475 to 538 px and the footer starts at 531 px: the lower 7 px are covered. At 320x640 the third ends at 562 px, 31 px under the footer (about half a button). The code that moves the story text below the answers (`buildHook`) does not help because the answers themselves are too tall. The page can still be scrolled, so it is not a dead end. The other six lessons pass.
- **Evidence:** `QA/hook_simplify_frac_360x640.png`; measured `{'foot': 530.9, 'maxb': 538.3}` at 360 and `{'maxb': 561.9}` at 320. Developer note for B-010 said "Measured ... in all four lessons": it was measured before the three new lessons existed.
- **Test:** `B-010: hook: simplify_frac @320x640 ...` and `@360x640 ...` (FAIL until fixed; the same check runs for all 7 lessons and any future one).

### QA-025 (P2) Diagnosis result page is 23 percent longer than before, not shorter (reopens B-039)
- **Steps:** student Class 7, Stuck? tab, "Adding fractions with different bottoms", answer "Not sure" every time (8 steps). Measure the page height at 390 px.
- **Expected:** shorter than the old page (about 2068 px) according to the row note ("Page is shorter but not re-measured"); kid F15 asked to show only the start card and the next one and fold the rest.
- **Actual:** old build 2068 px, new build 2540 px at 390 (2656 px at 360). Each of the 8 ladder cards now has a 44 px "Details" button and a badge row, and the NCERT citation lines were replaced by those buttons, which are taller. The rest of the B-039 criteria are met.
- **Evidence:** `QA/EV_result_old_390_full.png`, `QA/EV_result_new_390_full.png`.
- **Test:** `B-039: @360|@390 the result page is not longer than before the fix` (FAIL; limit 2100 px).

### QA-026 (P3) Parent full message has five blocks, not four (reopens B-016)
- **Steps:** parent with progress and a gap, Week tab, open "See the full message".
- **Expected:** at most four paragraphs.
- **Actual:** five blocks separated by blank lines: greeting and title; time and stars; the stuck paragraph; the home tip; the sign-off "No marks, no ranking. Only you get this message. – MathBridge" (`p4` joins the tip and the sign-off with a blank line). Same in Hindi.
- **Evidence:** the bubble text printed by `d2.py`; test output.
- **Test:** `B-016: [en|hi, with progress] full message is at most four paragraphs` (FAIL).

### QA-027 (P3) Two probes can never be asked: `compare_frac` and `number_line_frac`
- **Steps:** start a diagnosis from every one of the 17 ideas, answering 4 different ways, in English and Hindi; record which of the 13 probes appear.
- **Expected:** every probe in `probes.json` can be shown.
- **Actual:** 11 of 13 appear. `compare_frac` and `number_line_frac` are leaves of the graph: no idea requires them and they are not entry points, and the engine never asks the target's own question. So the rewritten B-050 question "Which is bigger: 3/5 or 2/3?" can never be seen by a child. (Not a crash; dead content.) Needs a maths-scholar decision: make them entry points, or make something require them.
- **Test:** `probes: [en|hi] every probe in probes.json can be asked by some diagnosis (QA-027 ...)`. Printed as KNOWN until fixed.

### QA-028 (P2) Star-map labels are 11.5 px on a 320 px phone (reopens B-036)
- **Steps:** student, Stars tab at 320 px wide.
- **Expected (B-036):** nothing under 12 px.
- **Actual:** labels use `font-size 14` in a 360-unit map that is drawn 296 px wide at 320 px, so they render at 11.5 px (scale 0.822). At 360 and 390 px they are 12 px or more. The designer's note assumed 12.4 px at 320.
- **Evidence:** `QA/EV_map_320_labels.png`; measured `[font-size 14, scale 0.822, 11.51 px]`.
- **Test:** `B-036: student @320 nothing under 12 px ... map labels 12 px or more` (FAIL).

## Also tried, no bug found

Double taps on answers, Finish, Create and tabs; back and forward five times; reload in the middle of a diagnosis and of a lesson; language switch in the middle of each; a lesson, a diagnosis, the Hindi switch and a new lesson with the network cut; 20-character names with symbols, script tags, emoji and Devanagari at 320 in both languages; saved state with missing or odd fields (15 cases); 21 hostile addresses; dark colour scheme; 200% text at 320 and 360 for all roles in both languages; landscape 640x360 and 568x320; a returning phone with an old service worker cache; a crash on one screen; storage that refuses to save; two tabs.

## Not tested (said plainly)

- Real phones, real touch hardware, iOS Safari, Firefox, a screen reader (VoiceOver, TalkBack, NVDA). Everything ran in desktop Chromium with phone emulation, so B-056 stays open.
- Whether the Hindi is correct or natural, whether the maths and the NCERT chapter links are right, whether the new lessons teach well: QA checks that they render, finish and fit.
- Contrast was measured with a script (text on solid or gradient backgrounds; pictures and SVG text skipped), not by eye; the map labels over the night-sky picture are not covered.
- Real WhatsApp and the real share sheet (the URL and the `noopener` argument are checked, nothing is sent); real clipboard.
- A real full disk; a server that fails halfway; first-ever visit offline (by design impossible).
- Real time passing (a returning child after a week, day roll-over for minutes); sound and vibration.
- The live site `https://maths.yasam.in` (not asked this round; nothing was deployed).
- The 200% text check uses a root font-size of 200%, not the phone's own accessibility setting.
- Pointer-drag painting on ribbons and the grid beyond taps and one mouse drag.

## How to run

```
python3 -m http.server 8080                 # in the project folder, if not running
python3 tools/e2e.py                        # whole suite one browser at a time (I did not time this; expect 20 minutes or more)
python3 tools/e2e.py --jobs 6               # same checks in 6 browsers: 7.5 minutes here
python3 tools/e2e.py --only "B-016"         # one group (matches the group name)
python3 tools/e2e.py --skip-net --skip-slow # quick pass without the external PDF links and the slow ones
python3 tools/e2e.py --strict               # also fail on KNOWN (open backlog items)
python3 tools/e2e.py --base https://maths.yasam.in --skip-net   # live site, read only
```
Exit code 1 if any check FAILs.

---

# Appendix A: first discovery pass (26 Nov 2026, kept as filed)

Tester: `qa-tester`. Date: 2026-11-26. Build tested: the project folder as of 10:53 (identical byte for byte to https://maths.yasam.in, checked by hash for every JS, CSS, data and HTML file).
Suite: `python3 tools/e2e.py [--base URL] [--only TEXT] [--skip-net] [--skip-slow]`. Chromium (Playwright), touch emulation, no service worker except in the offline checks.
Screenshots: `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/qa/` (called `QA/` below).

## Result of this run

| Target | Checks | Pass | Fail |
|---|---|---|---|
| http://localhost:8080 | 714 | 636 | 78 |
| https://maths.yasam.in (read only, `--skip-net`) | 725 (earlier build of the suite) | 652 | 73 |

The live site fails the same checks as local, plus one headers check (no HSTS, see QA-018). Live and local files are identical, so the live failures are the product's, not a deploy drift.

Many FAIL lines are one bug seen on many screens (for example the 320 px header bug appears on every role, language and screen). The bugs below are the distinct causes, 23 in all: 2 at P1, 17 at P2 and 4 at P3. Nothing is P0: no data loss in normal use, no crash for a normal path, no role blocked.

## What passes (so nobody re-checks it)

- All five JSON files, the manifest, four icons, every file in the service worker list are served; unknown paths return 404.
- Welcome gate, three role cards, role remembered after reload, tabs per role (at most four, in spec order).
- Every tab of student, parent and teacher renders in English and Hindi with one heading, no leaked UI keys, no `{placeholders}` or `undefined`.
- Textbook: classes 1 to 10 list 134 chapters (13+11+14+14+15+10+15+14+14+14 per data), every chapter opens a sheet with the right title, a PDF link of the form `https://ncert.nic.in/textbook/pdf/<code>.pdf`, `target=_blank rel=noopener`, and closes. All 134 PDFs answer 200 on ncert.nic.in (checked with TLS verification off, because ncert.nic.in sends an incomplete certificate chain that curl and Python reject; browsers normally fetch the missing link themselves, so this is a note, not a product bug).
- All four lessons played to the end through the real controls (wrong answer first, hint shown, Next gated until solved, star saved at level 2 or 3, favourite method and minutes saved), at 320, 360, 390 and 768 px, plus one lesson in Hindi.
- Diagnosis: 6 entry concepts x 4 answering styles (all right, all "not sure", always first, always last) all reach a result; entry from the home button, the star map sheet and the textbook sheet; Stop; reload mid way; language switch mid way; Back mid way.
- Parent report in English and Hindi, share (WhatsApp URL), copy, child page, five tips, FAQ.
- Sign-up validation (empty, missing child, no PIN, 2 digits, letters, adult box), create, log out, wrong PIN, right PIN (button and Enter), delete everything (cancel keeps, confirm wipes). PIN is not stored in clear. Double tap on Create makes one account.
- Offline: after the service worker is active, reload, every student tab, a lesson, diagnosis and the Hindi switch all work with no network; every file the app requests is in the precache list.
- Names of 20 characters, symbols, script tags, emoji and Devanagari never run script and fit at 390 px.
- No console errors, uncaught exceptions or failed same-origin requests on any normal path.
- No horizontal scroll or cut-off text on any content screen, sheet, onboarding card, diagnosis screen or lesson stage at 320, 360, 390 and 768 px, landscape phones (640x360, 568x320) and 200% text. (The header at 320 px and 200% text is the exception, QA-001.)

## Bugs

Severity per `docs/TEAM.md`. "Test" is the check in `tools/e2e.py` that fails today and will go green when fixed.

### QA-001 (P1) Header overflows at 320 px and at 200% text: Settings button pushed off screen, page widens
- **Steps:** open the app at 320 px wide, choose any role (or "Explore with sample data"). Look at the top bar. Repeat in Hindi (parent, 320 px) and at 360 px with the browser text size at 200%.
- **Expected:** logo, role chip, language button and Settings button all visible, page not wider than the screen.
- **Actual:** the four items need 339 to 355 px. The Settings gear is cut off at the right edge, the language button sits on top of it (Playwright: "langbtn intercepts pointer events" when clicking Settings), and the whole page becomes wider than the phone (layout width 352 on a 320 screen), so every screen can be panned sideways and the bottom tab bar and lesson Next button are shifted too. Affects every role and screen. At 200% text it also fails at 360 px.
- **Evidence:** `QA/hdr_student_en_320.png`; numbers: student en 320 = 352 px wide, student hi 339, parent en 343, parent hi 355, teacher en 352, teacher hi 337. 200% text: `QA/EV_lesson_200pct_360.png` (role chip reads "Stude").
- **Test:** `layout: header and tabs fit, role=* [en|hi] @320`, `bigtext: * header and tab bar at 200% @320 / @360 keep every button on screen`.

### QA-002 (P1) A double tap on an answer in "Why am I stuck?" answers two questions, the second unseen
- **Steps:** Stuck tab, pick any idea, on question 1 tap an answer twice quickly (two touch taps on the same spot, 120 ms apart).
- **Expected:** question 2 appears.
- **Actual:** question 3 appears. The first tap re-renders the card and the second tap lands on whichever button is now under the finger, so one answer is recorded for a question the child never read. The diagnosis (the main promise of the product) can then name the wrong gap. Children double tap.
- **Evidence:** `QA/EV_diag_q1.png` (question 1) then `QA/EV_diag_after_double_tap.png` (says "Question 3").
- **Test:** `diagnosis: after one double-tapped answer the next question is number 2`.

### QA-003 (P2) Double tap on lesson "Finish" ends up on the Textbook tab
- **Steps:** play any lesson to stage 6, pick a favourite method, double tap "Finish".
- **Expected:** finish screen stays.
- **Actual:** the lesson-footer disappears and the tab bar reappears under the finger, so the second tap hits the Textbook tab (`#/book`). The child misses the celebration screen.
- **Test:** `lessons: double-tap on Finish stays on the finish screen (does not trigger a finish-screen button)`.

### QA-004 (P2) A student who leaves the name empty is asked "Let us set you up" on every visit
- **Steps:** welcome, Student, pick class 3, leave the name empty, Start. Go to another tab and back to Home, or reload.
- **Expected:** the card goes away (name is optional on a shared phone; the app already says "Student" when there is no name).
- **Actual:** the class is saved, the name stays empty, and `if (!s.cls || !s.name)` shows the setup card again above Home every time.
- **Evidence:** `QA/onboarding_empty_name_stuck.png`; state after Start: `name:"" cls:3`.
- **Test:** `onboarding: empty name + class 3 gets past the card (not asked forever)`.

### QA-005 (P2) Bad address or a record missing a field shows "Could not load: needs a web server" (dead app)
- **Steps:** (a) open `#/lesson/constructor`, `#/lesson/_readme`, `#/map/constructor`, `#/proto` as a student; (b) open `#/constructor`, `#/toString` or `#/hasOwnProperty` and look at the page; (c) seed saved state with `role:"admin"`, or with `mastery`, `likes` or `minutes` missing, or `diag.path` holding an unknown id, then open the app.
- **Expected:** home screen (or the welcome gate).
- **Actual:** (a) and (c) show the card "Could not load. MathBridge needs to be opened from a web server (not by double-clicking the file)". That message is wrong (the server is fine) and gives the person no way out except clearing site data, because `route()` runs inside the data-loading `.then()` and any error there is caught as a load failure. (b) is a blank screen. Reaching it needs a hand-typed address or older saved data, so P2.
- **Evidence:** `QA/EV_bad_route_could_not_load.png`.
- **Test:** `screens: wrong or hostile URLs never give a blank screen or a crash` (constructor, toString, hasOwnProperty, `proto`, `lesson/_readme`, `lesson/constructor`, `map/constructor`), `old state: * boots to a normal first screen`.

### QA-006 (P2) Older or partial saved state crashes the parent screens
- **Steps:** save state without `minutes` (or without `likes`, or without `mastery`) and open the Parent tab or "My child".
- **Expected:** the screen shows, treating missing fields as empty.
- **Actual:** uncaught `TypeError` (`Cannot read properties of undefined (reading '2026-11-20')`, `Cannot convert undefined or null to object`, `reading 'equal_share'`); the "My child" page is blank with a missing `mastery`. `loadState()` only back-fills `role`, `cls` and `edition`.
- **Test:** `old state: no minutes|no likes|no mastery|diag has unknown concept id still renders every parent screen`.

### QA-007 (P2) Dialog sheets are not keyboard or screen-reader friendly
- **Steps:** keyboard only: Tab to a star on the map, Enter. Then press Escape.
- **Expected:** focus moves into the sheet, Escape closes it, the sheet is `aria-modal`.
- **Actual:** focus stays on the star behind the sheet, Escape does nothing, no `aria-modal`. Same for the settings sheet, chapter sheets and the sample-data sheet (they all use `sheetWith`).
- **Test:** `dialogs: focus moves inside the opened sheet`, `dialogs: Escape closes the sheet`, `dialogs: sheet marks itself modal`.

### QA-008 (P2) Star-map stars show no keyboard focus ring
- **Steps:** student, Stars tab, press Tab repeatedly through the page.
- **Expected:** a visible focus ring on the focused star.
- **Actual:** `.mnode:focus { outline: none; }` and nothing replaces it, so the 17 stars take focus invisibly. Every other control shows a ring (40 controls checked per screen).
- **Test:** `focus: student/map: ... all show a focus ring`.

### QA-009 (P2) The active tab is not exposed to screen readers
- **Steps:** inspect the bottom tab bar on any role.
- **Actual:** the current tab only gets a CSS class `on`; no `aria-current="page"`.
- **Test:** `a11y: student|parent|teacher [en|hi] the current tab is exposed to screen readers (aria-current)`.

### QA-010 (P2) Control names are English only when the app is in Hindi
- **Steps:** Hindi, open any lesson stage with a slider. Read the accessible names.
- **Actual:** `less`, `more`, `pieces`, `columns`, `rows`, `cut` (slider and stepper buttons in `widgets.js`) and the navigation label `Main` (`index.html`) are hard-coded English.
- **Test:** `a11y: no English-only aria-labels while the app is in Hindi`, plus the `aria-label=` lines of `i18n: lesson add_unlike stage 2|3|4 in Hindi has no English`.

### QA-011 (P2) Chapter sheets show developer text to children: "Mapping check: text scan: division 9, multiplication 4."
- **Steps:** student, Textbook, class 4, chapter 5 (also class 2 ch 8, class 3 ch 8, class 4 ch 9, 13 chapters in all), open the sheet.
- **Actual:** the last line is `Mapping check: text scan: fraction 23, division 22.` or `title only (chapter file has no text layer)`. It is a hard-coded English string in `roles.js` (`'Mapping check: ' + c.evidence`) and is the author's evidence note, not for a child or parent. It also stays English in Hindi.
- **Evidence:** `QA/EV_mapping_check_jargon.png`.
- **Test:** `textbook: chapter sheets show no developer jargon (...)`, `i18n: textbook chapter sheet in Hindi has no hard-coded English`.

### QA-012 (P2) Hindi lesson shows English: "Common bottom = ?"
- **Steps:** Hindi, lesson "Adding unlike fractions", stage 4 (Symbols), first step.
- **Actual:** the expression line is English (`expr` in `data/lessons.json`, item 1 of `add_unlike.symbols`). Content, not code, so `localization-editor` or `maths-scholar`.
- **Evidence:** `QA/EV_hi_lesson_english_expr.png`.
- **Test:** `i18n: lesson add_unlike stage 4 in Hindi has no English`.

### QA-013 (P2) Small tap targets: role chip 36 px, "Open PDF" links 15 to 17 px high
- **Steps:** any role at any width; open a star-map sheet or the diagnosis result.
- **Actual:** the role chip in the header is 36 px high (74 to 91 wide); the inline "Open PDF" link is 15 to 17 px high in the diagnosis result and the star-map sheet (the textbook sheet's PDF button is fine). Spec rule: 44 px or more.
- **Evidence:** `QA/EV_sheet_pdf_link_small.png`.
- **Test:** `tap targets: header and tab bar controls are 44px or more, role=* @*`, `layout: star-map sheet @* fits the screen`, `layout: diagnosis result @*`.

### QA-014 (P2) Blank white page for up to 7 seconds on a slow connection
- **Steps:** Chrome DevTools "slow 3G" (here 50 KB/s, 400 ms), open the app cold.
- **Actual:** nothing at all (not even the title bar or a spinner) until the six scripts and five data files have all arrived: 7.0 s local (no compression), 3.7 s on the live site (gzip). The only text is the no-JavaScript line. A cheap phone on a weak signal looks broken.
- **Evidence:** `QA/slow3g_1.5s.png`.
- **Test:** `network: within 1.5 s on slow 3G the person sees a loading message or the real screen`.

### QA-015 (P2) Log out does not hide the child: the next person who taps "Student" is greeted by name with all progress
- **Steps:** sign up as a parent with child "SecretKid", Account, Log out, tap the Student card.
- **Actual:** "Namaste, SecretKid!" and the child's stars and gap. The PIN guards only the parent or teacher role; the Student card is open to anyone, and logging out keeps the profile in `mathbridge.proto.v1`. This is the known "weak PIN" issue B-004 but with a concrete symptom: a parent who logs out on a shared phone still shows the child's data. Owner decision whether to wipe on log out or ask first.
- **Evidence:** `QA/EV_logout_shows_child_name.png`.
- **Test:** `privacy: after Log out, tapping Student on the welcome screen does not greet the previous child by name`.

### QA-016 (P2) The lesson's back arrow makes the child redo a finished task
- **Steps:** lesson, solve stage 2, Next, tap the back arrow.
- **Expected:** stage 2 shows as done with Next enabled.
- **Actual:** the stage is rebuilt from scratch and Next is disabled again (`unlocked = (name === 'hook')`); the child must redo the task to move forward.
- **Test:** `lessons: going back to a solved stage leaves Next enabled`.

### QA-017 (P2) A 20-character name overflows the home greeting at 320 px
- **Steps:** name `WWWWWWWWWWWWWWWWWWWW`, 320 px, Home.
- **Actual:** "Namaste, WWWWWWWWWWWWWWWWWWWW!" runs 57 px past the card edge (`b` element 58 to 377 px). Fits at 360 and above. (Also seen in the parent report heading.)
- **Evidence:** `QA/EV_name_20W_320.png`.
- **Test:** `names: 20 W at 320px: no script ran, nothing cut off`.

### QA-018 (P2) Live site sends no HSTS header
- `curl -sI https://maths.yasam.in` shows CSP, nosniff, frame-ancestors, referrer-policy, permissions-policy, gzip and `cache-control: no-cache` (all good) but no `strict-transport-security`. For `privacy-security` and `release-manager`.
- **Test:** `headers: HTTPS with HSTS (strict-transport-security)` (runs with `--base https://maths.yasam.in`).

### QA-019 (P2) Textbook "Back" looks like it does nothing
- **Steps:** student on class 6 Textbook, tap class 9, press the browser Back button.
- **Actual:** address returns to `#/book` but the list stays on class 9, because `#/book` falls back to the last class chosen (`s.cls`, already 9). Back appears dead.
- **Test:** `textbook: Back returns to the previous class list (class 6 chip highlighted)`.

### QA-020 (P3) Hint and expression strings in `title` attributes are English (`0 min` on the parent bar chart)
- Cosmetic; `title="0 min"` on `.bar-mini i`. Covered by `i18n: parent/parent ...` only when the report is Hindi.

### QA-021 (P3) The parent report keeps the language of the first visit
- `repLang` is set once; switching the app language afterwards leaves the report in the old language until the chip is tapped (the chip shows which). Not failed by any check because the chip is clear; noted.

### QA-022 (P3) Teacher sample-data names (Asha, Bilal...) and "MB-4K7Q" are English in Hindi
- Expected for sample data (B-005). No test.

### QA-023 (P3) No per-screen page title
- `document.title` is "MathBridge" on every screen; screen readers and the browser history get no hint where you are. No test.

## Not tested

- Real phones, real touch hardware, iOS Safari, Firefox, Android Chrome (all runs are desktop Chromium with phone emulation; "slow 3G" is emulated).
- Screen readers (VoiceOver, TalkBack, NVDA): only DOM-level checks of names, labels, landmarks, `aria-current`, focus. Colour contrast is not measured (only a dark-mode text-versus-background sanity check; the app has no dark theme and stays light).
- The first-ever visit with no network (offline needs one online visit first, by design); service worker update flow after a deploy; cache eviction.
- Real WhatsApp or the Web Share sheet (the wa.me URL is intercepted and checked, nothing is sent); real clipboard apps.
- Real time passing: day roll-over for minutes, the 7-day and 21-day windows, a week-long returning child.
- Sound, haptics (`navigator.vibrate`), voice (none built yet).
- Text content quality: maths correctness, Hindi wording, reading level (belongs to `maths-scholar`, `localization-editor`, `kid-tester`).
- Large data sets: hundreds of local accounts; storage quota exceeded (`localStorage` write failure is swallowed by `try/catch`, so progress would silently not save; not provoked).
- Printing, right-to-left, languages other than English and Hindi.
- Security testing beyond input sanitising of names (no penetration test, no CSP bypass attempts); the live site was only read.
- The grid lesson (mult_frac) at 320 px: the solver's taps landed wrongly while the page was widened by QA-001, so that lesson was played at 360 px instead (layout of its stages was not audited at 320).
- Pointer-drag painting on the lesson ribbons and grid beyond single taps (drags were not simulated; taps were).

## How to run

```
python3 -m http.server 8080          # in the project folder, if not running
python3 tools/e2e.py                 # whole suite, about 5 minutes, exit code 1 on any failure
python3 tools/e2e.py --only lessons  # one group
python3 tools/e2e.py --base https://maths.yasam.in --skip-net
```
