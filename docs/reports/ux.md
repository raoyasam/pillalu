# UX discovery review, pass 1 (26 Nov 2026)

Review only. No css or js was changed. Author: ux-designer.

## How this was done

- Playwright (Chromium, mobile emulation under 500 px) against `http://localhost:8080`, at 320, 360, 390 and 768 px wide, English and Hindi.
- Roles and screens covered: welcome, sample-data sheet, sign-up (parent and teacher), log-in; student first-run, home, Stuck? list, a diagnosis question, diagnosis result, Textbook (Class 7 and Class 2), Stars map, star sheet, chapter sheet, Settings, lesson stages 1 to 6; parent This week (with data and empty), My child (with data and empty), How to help, Account; teacher Class, Syllabus, Teach, Account, teaching-notes sheet.
- About 270 screenshots in `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/ux/shots/` (name pattern `<width>-<lang>_<role-letter>-<screen>.png`, for example `320-en_s-home.png`). Side-by-side sheets (320 en, 360 en, 320 hi, 360 hi) are in `.../scratchpad/ux/mont/`. Automated checks (overflow, tap size, font size, contrast of solid backgrounds, unnamed controls) are in `.../scratchpad/ux/audit.json`; the script is `.../scratchpad/ux/audit.py`.
- Contrast ratios below were computed by hand from the hex values in `css/app.css`.
- No console errors or page errors appeared on any screen.
- Severity follows TEAM.md (P0 blocked, P1 child or role stuck or confused, P2 polish, P3 idea).

What is good and worth keeping: the role gate is clear and kind; the lesson illustrations (chikki, roti) are real picture-first teaching; copy never mentions marks; the empty parent report is gentle ("No practice this week, and that is okay"); the Stuck? flow offers "I'm not sure" as a normal answer; reduced motion is honoured; no console errors anywhere; Hindi did not clip or overflow any text container (the overflow below is the header, not Hindi text).

## Findings

### UX-01 (P1) At 320 px the header is wider than the screen: Settings is cut off, the page scrolls sideways, tabs and sheets shift
- **Where:** every screen once a role is chosen (student, parent, teacher), at 320 px. `#hdr` in `index.html`, `.logo`, `.rolechip`, `.langbtn`, `.iconbtn` in `css/app.css`; `renderChrome()` in `js/app.js`.
- **Why it hurts:** logo (139) + role chip (87) + language (44) + gear (44) + gaps and padding come to 352 px, so the gear sits at x 308 to 352 on a 320 px screen. Hindi is also too wide (339 px, parent 355 px). A child on a 320 px phone cannot reach Settings without panning sideways. With the layout viewport widened, the fixed tab bar measured `top: 638` in a 640 px tall window (just off screen), the lesson Next button reached x 338 (past 320), and the Settings and star sheets are 32 px too wide so their close X is clipped. Several phones in the target group are 320 to 360 px wide.
- **Fix:** drop the role chip from the header (Account tab already shows the role; it is also only 36 px high, under 44). Let `.logo` shrink (`min-width: 0`, hide the "prototype" tag, already done below 460). Add `html, body { overflow-x: hidden }` only as a safety net, not the fix. Acceptance: document `scrollWidth` equals viewport at 320 in both languages on all 30 role screens.
- **Evidence:** `audit.json` (`docW` 352 en, 339 hi student/teacher, 343/355 parent at 320); `shots/320-en_s-home-fold.png`, `shots/hdr-320.png`, `shots/chk-320-en-mob.png`; sheet clipping `shots/320-en_s-settings.png`, `shots/320-en_s-map-sheet.png`.
- **Caveat:** the bottom-bar position was measured in desktop Chromium with mobile emulation; confirm on a real 320 px Android phone.

### UX-02 (P1) Classes 1 to 5 are not picture-first, and a Class 2 child is shown Class 4 to 7 fraction lessons
- **Where:** student home `VIEWS.home` (`js/app.js`), Textbook, Stuck? list, parent and result copy. Backlog B-002.
- **Why it hurts:** a 7 year old who picks Class 2 gets "Lessons you can try: What is a fraction? Class 4, Same amount different pieces Class 5, Adding unlike fractions Class 6, A fraction of a fraction Class 7", a paragraph-long hero ("Maths is a chain. If one link is loose, everything above it wobbles") and a Stuck? list of Class 6 and 7 topics. All of it needs fluent reading. The Textbook for Class 2 is a plain list of English chapter titles. There is no voice. Only the lesson stage "Real life" uses a picture.
- **Fix:** see the picture-first plan below. First, cheap step: filter "Lessons you can try" and the Stuck? entries by the child's class band, and say "nothing for your class yet, here is what is coming" rather than show Class 7 content.
- **Evidence:** `mont/s2-home.png`, `mont/s2-book.png`, `shots/320-en_s2-stuck.png`.

### UX-03 (P1) Student home has two competing primary actions and the real "what next" is below the fold on a small phone
- **Where:** `VIEWS.home`, `.card.hero`, `.big-cta`, "Your bridge" card.
- **Why it hurts:** spec says one "Continue" plus "Why am I stuck?". The screen shows a purple greeting, then a bigger pink "Why am I stuck?", and only then the white "Continue: Equivalent fractions" button, so at 320 x 640 the child's next step is partly under the fold; the pink block shouts louder than the real next step. First-run adds the setup card above all of this.
- **Fix:** if there is a next step, show one big "Continue: <short name>" as the primary and make "Why am I stuck?" a secondary card below it. Shrink the greeting to one line (name plus one short sentence). If there is no diagnosis yet, "Why am I stuck?" is the primary.
- **Evidence:** `shots/320-en_s-home-fold.png`, `mont/s-home-fold.png`.

### UX-04 (P1) Teacher "Who knows what" shows letters A to F, never names, and levels by colour only
- **Where:** `V.tclass` in `js/roles.js`, `.dot.lv0..lv3`.
- **Why it hurts:** Mr Rao needs to know which student is which. The dots show only the first letter of the name and the name is in a hover `title` that does not exist on a phone. Sample names (Asha, Bilal, Chitra, Dev, Esha, Farhan) never appear as text, so A to F means nothing. With 40 real students it will be worse (collisions on the same initial). Levels are told apart by orange versus pale yellow versus very pale yellow, which fails for colour-blind users and in sunlight, and WCAG 1.4.1 (colour as the only signal).
- **Fix:** teacher's primary view should be per idea: "Needs a light: Bilal, Chitra, Farhan" as text, with a short count. Keep the dot grid only as a secondary view and add a name key and a number or shape (0, 1, 2, 3 or the existing star shapes) inside each dot.
- **Evidence:** `mont/t-class.png`, `shots/320-en_t-class.png`.

### UX-05 (P1) Teacher Class tab buries the one answer
- **Where:** `V.tclass`.
- **Why it hurts:** the spec says the Class tab names the most common gap. The order is: sample-data note, class code card, then "Most common gap". At 320 x 640 the gap card starts at y 350 and its 10-minute starter is below the fold, before 2 minutes of "before class" time is spent.
- **Fix:** put "Most common gap" with the 10-minute starter first; the sample-data note becomes a one-line strip; the class code moves below the grid or into a "Share class code" button. Hindi starter text is long: cap at about 3 lines with a "more" link.
- **Evidence:** `mont/t-class.png` (all four columns).

### UX-06 (P1) Parent "This week" is a long chat message; the one useful sentence and the Share button are far down
- **Where:** `VIEWS.parent`, `buildReport()` in `js/app.js`, `.bubble`.
- **Why it hurts:** Sunita has 1 minute a week. The screen is a title, a sentence of explanation, a language toggle, then a seven-paragraph message (about 15 lines at 360 px, 20 or more in Hindi) before "Share on WhatsApp". The key content (where the child is stuck, what to do tonight) is in paragraphs 3 to 5. Share is below the fold even at 390 px.
- **Fix:** add a one-sentence summary card at the top, for example "Aarav is working on Equivalent fractions. Tonight: fold a paper in half, 2 minutes." Put Share next to it. Keep the full message as a collapsed "See the full message" preview. Cap the message at four short paragraphs. Remove the separate English/Hindi toggle when it duplicates the header language switch (it starts in the app language), or label it "Send in: English / हिन्दी".
- **Evidence:** `mont/p-parent.png`, `shots/360-en_p-parent-fold.png`.

### UX-07 (P2) Home footer note says "demo data for Aarav" for every child
- **Where:** `home.protoNote` in `data/ui.json` (text is hard-coded "Aarav" and "demo"); shown at the bottom of `VIEWS.home`.
- **Why it hurts:** a new child called Meera sees "Prototype: demo data for Aarav is stored only on this phone." It names a stranger, is untrue for her data, and is noise for a child. This is a copy and data-binding bug rather than layout.
- **Fix:** show only when `state.demo` is true, use `{name}`; otherwise say "Your progress stays on this phone." in one line, or remove it from the child's home and keep it in Settings. (Hand to `frontend-developer` and `localization-editor`.)
- **Evidence:** `mont/s2-home.png` (Meera, Class 2, bottom of both columns).

### UX-08 (P2) Diagnosis result: text says "bottom to top" but the ladder runs top to bottom; reading load is high
- **Where:** `stuckResult()`, `pathLadder()`, `res.pathSub` and `res.explain` in `data/ui.json`.
- **Why it hurts:** "Go from the bottom to the top, one step at a time" sits above a list whose first card ("Start here") is at the top. A child will scroll down looking for the start. The hero paragraph is four sentences and 70 words; each card also carries a book citation ("Class 5 · Maths Mela, Grade 5 · Ch 2 · Fractions Open PDF") that a child does not need.
- **Fix:** either render the ladder bottom-up or change the sentence to "Start at the top." Hero: one sentence ("The loose link is Equivalent fractions, from Class 5."). Move NCERT citations and the PDF link into the card's detail sheet. Keep "This is very common. It does not mean you are bad at maths" as a small second line; it is a good line.
- **Evidence:** `mont/s-stuck-result.png`.

### UX-09 (P2) First-run setup: class picker scrolls off screen, Start is disabled without a reason, setup sits above the full home screen
- **Where:** `V.home` setup card in `js/roles.js`; `clsChips()`, `.clsrow` (also used in sign-up and Textbook).
- **Why it hurts:** classes 6 to 10 are hidden to the right at 320 to 390 px with no scroll cue; a Class 7 child may think only 1 to 5 exist. The pale Start button gives no hint that a class must be picked. Below the card is the whole home screen with a second CTA competing with Start.
- **Fix:** show classes 1 to 10 as a wrapping 5 x 2 grid of 56 px buttons (no horizontal scroll), name optional (say so), Start enabled once a class is picked and, if disabled, a line "Pick your class". Show only the setup card until it is done.
- **Evidence:** `mont/s-onboard.png`, `shots/360-en_s-onboard.png`.

### UX-10 (P2) Contrast failures (WCAG 2.2 AA 1.4.3 and 1.4.11)
- **Where and values (computed from `css/app.css`):**
  - `.big-cta` white on gradient `#E4577F` to `#F58A4B`: 3.5:1 at the pink end, 2.4:1 at the orange end. Fails for 1.4rem heading (needs 3) at the right end, and fails for the body line (needs 4.5).
  - `.btn.ok` white on `#1E9B63`: 3.5:1 (needs 4.5 at 16 px bold).
  - `.card.hero .muted` `#D9D4FF` on `#7A5CF2`: 3.2:1.
  - `.dot.lv0` letters `#8C88A0` on white: 3.4:1; `.badge.soon` 4.3:1; bubble time 4.0:1.
  - Non-text 1.4.11: input borders and chip borders `--line` `#EADFC6` on white are 1.3:1 (a text box is hard to see); star outlines `#B7B2A0` 2.1:1; lit star fills 1.1 to 2.0:1 against white (the dark outline on level 3 and the legend rescue it but level 1 and 2 on white depend on a thin dark stroke).
  - Map dashed path lines `#5B64B0` on night: 3.2:1 (passes only barely).
- **Fix:** see tokens: darken the CTA gradient (for example `#C93F6B` to `#D9632B` with dark text, or white on solid `#B8395F`), `--green` to `#14794C` for white text, hero muted to white at 90 percent, input border to a 3:1 colour such as `#9C8F6B`, level-0 letters to `--muted`.
- **Evidence:** ratios from hex values; `audit.json` (`lowc` lists the solid-background cases); `shots/320-en_s-home-fold.png`.

### UX-11 (P2) Text too small
- **Where:** tab labels (`#tabs a` .72 rem = 11.5 px), `.badge` (11.5 px), `.dot` letters 11.5 px, bubble time 10.9 px, `.logo small` 9.9 px, map labels (SVG 11 px scaled by about 0.8 on a 320 px screen, so about 9 px). Hindi tab labels such as "इस हफ़्ते" and "कैसे मदद करें" at 11.5 px are hard to read.
- **Fix:** 12 px absolute minimum, 13 to 14 px for tab labels and badges, map labels 13 viewBox units and bold, with a "list view" of the same stars (see UX-13).
- **Evidence:** `audit.json` (`tiny`: 180 tab-label hits, 88 class badges), `mont/s-map.png`.

### UX-12 (P2) Tap targets under 44 px
- **Where:** `.rolechip` 36 px high; checkbox in sign-up 24 px; inline "Open PDF" links 15 to 17 px high (in the result ladder, star sheet, chapter sheet, teacher notes); FAQ `summary` 32 px high; on 768 px some PDF links are 38 px.
- **Fix:** make PDF links real `.btn.sm` buttons ("Open PDF"); `summary { min-height: 44px; display:flex; align-items:center }`; checkbox label as a 44 px row; role chip removed (UX-01).
- **Evidence:** `audit.json` (`small`).

### UX-13 (P2) Keyboard, screen reader and focus
- **Where:** `.mnode:focus { outline: none }`; all sheets (`sheetWith()`, `openSheet()`, `openSettings()`); map.
- **Why it hurts:** a keyboard or switch user cannot see which star is focused (computed outline is `none` on map nodes). Opening a sheet does not move focus into it (checked: focus stays on the page), Escape does not close it, background is not hidden from screen readers (no `aria-modal`). Default focus ring on buttons is Chrome's 1 px auto ring, weak on indigo buttons. The star map is an image-like SVG with no list alternative, so a screen reader user gets 17 unordered buttons.
- **Fix:** add a `:focus-visible` rule (3 px `--pri` ring with 2 px offset, white inner ring on dark cards); give map nodes a visible focus ring; on sheet open, focus the heading, trap Tab, close on Escape and return focus; add `aria-modal="true"`. Add a "See as a list" toggle under the map. (Frontend work; the css part is mine.)
- **Evidence:** Playwright check: map node `outlineStyle: none`; sheet Escape test returned the sheet still open.

### UX-14 (P2) Child-facing sheets lead with teacher and developer settings
- **Where:** `openSettings()` (first section after language is "NCERT book edition to show: Older NCERT books (before 2024, draft refs) / Current NCERT books (2026-27, verified)"); star sheet `drawRefs()` shows the same edition toggle; chip text wraps to 3 to 4 lines at 320 px.
- **Why it hurts:** a child opening Settings to change language meets a publisher-edition choice. It is the biggest block on the sheet and it is not a child decision.
- **Fix:** keep Settings to Language, Name, Role, Data; move edition into a teacher-only "Advanced" fold (or default to current and hide). In the star sheet drop the edition toggle and show current-edition references only.
- **Evidence:** `mont/s-settings.png`, `mont/s-map-sheet.png`.

### UX-15 (P2) Icons are reused for different things
- **Where:** `ICONS` and `TABS` in `js/app.js`. The header Settings button and the Parent and Teacher "Account" tab both use the gear. The teacher "Teach" tab and the parent "How to help" tab use the same circle-i icon. The student "Stuck?" tab also uses a circle with a mark.
- **Why it hurts:** two gears on one screen mean two different places (Settings sheet versus Account screen). Children who do not read rely on icons.
- **Fix:** Account gets a person icon (the `user` icon is already used for "My child", so give My child a face or a smile icon and Account a key or a person with a circle); Teach gets a lightbulb or chalkboard. Keep the gear for Settings only.
- **Evidence:** `mont/p-parent.png`, `mont/t-class.png` (tab bars).

### UX-16 (P2) Dead ends and empty-feeling lists
- **Where:** Stuck? list (2 of 6 entries are marked "soon", shown among live ones); Textbook (`renderBooks`): most chapters have no status and show a plain chevron-less row that opens a sheet saying "no idea mapped"; "0 of 1 linked ideas lit" / "13 में से 0" is not meaningful to a child.
- **Why it hurts:** B-001 shows the cause (4 lessons for 134 chapters). A child taps and finds "Lesson coming soon". Rows that look the same behave differently.
- **Fix:** in Stuck? list live topics first and group "Coming soon" under a collapsed heading; in Textbook give each chapter one of three clear states (has a lesson: coloured star and "Learn"; mapped idea but no lesson: grey "soon"; not mapped: no star, row opens the PDF link only); replace "0 of 1 linked ideas lit" with "1 chapter has a lesson".
- **Evidence:** `mont/s-stuck.png`, `mont/s-book-7.png`.

### UX-17 (P2) Hindi length and mixed script
- **Where:** Hindi everywhere; `data/ui.json`, graph names.
- **What I saw (no clipping found):** primary buttons wrap to two lines ("आगे बढ़ो: समतुल्य भिन्न (बराबर भिन्न)", "WhatsApp पर भेजो"); concept names carry a long parenthetical synonym ("समतुल्य भिन्न (बराबर भिन्न)", "अलग-अलग हर वाली भिन्नों का जोड़"); child's name stays Latin inside Devanagari ("Aarav की प्रगति"); NCERT chapter titles are English in a Hindi UI (B-003); Hindi tab labels are 11.5 px.
- **Fix:** design every button for two lines in Hindi (min-height, not fixed height); shorter names for headings and chips (use `short`); let the name field accept Devanagari; keep tab labels to one short word where possible ("तारे", "पुस्तक" are good; "कैसे मदद करें" should be "मदद"). localization-editor to review.
- **Evidence:** `mont/s-home-fold.png`, `mont/p-parent.png`, `mont/s-book-7.png` (right-hand columns).

### UX-18 (P3) Lesson shell details
- **Where:** `renderLesson()`, `.lfoot`, `.lhead`.
- **Observed:** Next is greyed with no word on why (stage 2 to 6; the child must finish the task first); the Back button is a bare "‹"; leaving with the X discards progress with no confirmation; the full header (logo, role chip, language, gear) stays on screen during a lesson and takes 60 px of a 640 px screen; "3 ways" tab labels are 11.8 px.
- **Fix:** under a disabled Next show a one-line hint ("Do the task to go on"); label Back with an icon plus word; ask "Leave this lesson?" only when stage 2 or later; hide role chip and gear in a lesson (keep language).
- **Evidence:** `mont/lessons-390-en.png`, `mont/lessons-320-hi.png`.

### UX-19 (P3) 768 px: the 480 px column floats in empty space
- **Where:** `#app`, `#hdr` `max-width: 480px`.
- **Observed:** works and is readable, but at 768 half the screen is blank. For the teacher Class screen a two-column layout (gap card left, grid right) would help on a tablet or a shared classroom device.
- **Evidence:** `mont/w768.png`.

### UX-20 (P3) Parent week bars have no day labels and no text alternative
- **Where:** `.bar-mini` in `VIEWS.parent`.
- **Observed:** seven bars with a `title` only and a caption "oldest on the left". Colour (orange) versus beige is the only signal of a practised day.
- **Fix:** add day initials under the bars and a text line ("Practised Tue, Thu, Fri"); `role="img"` with an `aria-label`.
- **Evidence:** `mont/p-parent.png`.

## Proposed design tokens (to add to `:root`, nothing changed yet)

Colour (names keep the current ones where they exist):
- `--ink` `#1F2340`, `--muted` `#5A5E7C` (5.8:1 on bg, safer on tints), `--bg`, `--card` as now.
- `--line` stays decorative; add `--field-border` `#9C8F6B` (3:1) for inputs, chips and outline buttons that carry meaning.
- `--pri` `#4B3FD8` as now; `--focus` `#1F2340` ring plus `#fff` inner ring.
- `--green-d` `#14794C` for white-text buttons; `--cta-from` `#C93F6B`, `--cta-to` `#D9632B` (white text at 4.5:1 or more; check final values with the audit script).
- Levels: `--lv0` outline `#8C88A0`, `--lv1` `#FF9F43`, `--lv2` `#FFD66B`, `--lv3` `#FFF3B0` plus `--lv-ring` `#E08A00`; each always paired with a shape or number.
- Tints in tokens: `--tint-pri` `#E8E5FF`, `--tint-teal` `#E8F7FA`, `--tint-warn` `#FFF0CC`, `--tint-ok` `#DDF5E8`.

Type: `--fs-xs` 12 px (floor), `--fs-s` 14 px, `--fs-m` 16 px, `--fs-l` 18 px, `--fs-xl` 22 px, `--fs-xxl` 28 px; `--fs-early` 20 px body for Classes 1 to 5. Weights 600 (text) and 800 (labels only). Line-height 1.45 body, 1.2 headings, 1.6 for Hindi body.

Space and shape: `--sp-1` 4, `--sp-2` 8, `--sp-3` 12, `--sp-4` 16, `--sp-5` 24, `--sp-6` 32; `--r-s` 12, `--r-m` 16, `--r-l` 24, `--r-pill` 999; `--tap` 44 px minimum, `--tap-early` 64 px; `--col` 480 px; `--bp-s` 360 px; `--z-hdr` 20, `--z-bar` 30, `--z-sheet` 50.

## Proposed components (new or changed)

1. **Header (slim)**: logo, language button, settings. No role chip; role lives in Account. Must fit 320 px.
2. **PrimaryAction card** for home: one big button plus one line. Replaces the hero plus big-cta pair.
3. **SummaryLine**: a single sentence card with an optional button, used first on Parent This week, Teacher Class, Student result.
4. **PictureChoice**: 2 x 2 grid of at least 96 px image buttons with a caption under each, for Classes 1 to 5 answers and diagnosis options.
5. **SpeakButton**: 56 px round speaker button that plays a prerecorded clip for the line above it (see plan).
6. **BandMode** (`data-band="early"` on `<body>` when class is 1 to 5): bigger type, 64 px targets, 4-word labels, one question per screen, icon tabs.
7. **Sheet (a11y)**: focus move, trap, Escape, `aria-modal`, always visible close button inside the viewport.
8. **ClassPicker**: wrapping grid of 10 numbered 56 px buttons (no horizontal scroll). Reuse in first-run, sign-up and Textbook.
9. **LevelDot with shape**: a dot or star carrying 0 to 3 as a glyph, used on the teacher grid with a name key.
10. **ChapterRow states**: has lesson, soon, not mapped, as defined in UX-16.
11. **FocusRing** global rule.

## Plan: making Classes 1 to 5 picture-first

Backlog B-002 and spec P0 item 4. Nothing here is built; it needs a maths-scholar content review and a frontend-developer implementation, and the order matters.

1. **Decide the early band and what exists (this week).** Band = Classes 1 to 5. List what a Class 1 to 5 child can do today (very little: concepts `equal_share`, `mult_tables`, `division`, `fraction_meaning`, `number_line_frac`, `equiv_frac`, `add_like` are Class 3 to 5 and have probes but only some have lessons). Filter all lists by class band (UX-02) and show "coming soon" honestly.
2. **Early home (design first, then build).** One screen: a big picture button "Play" that starts the next activity, one small "Ask a grown-up" link, and a row of three icon tabs. No hero paragraph, no list of lessons. Greeting is the child's name and a star icon, no sentence.
3. **Picture-only question template.** One picture, one sentence of at most 8 words, 2 to 4 PictureChoice answers, "Not sure" as a picture (shrug face). Reuse `scenes.js` and `MB.pic` and `MB.optPic`; probes already support `pic` options. Numbers stay numerals (they are universal).
4. **Voice.** Prefer short recorded clips (Hindi and English, under 3 seconds each, in Opus or small MP3) cached by `sw.js` for offline. Browser `speechSynthesis` is not reliable offline on cheap Android (Hindi voice often missing), so treat it as a fallback only and test on a real low-end phone. A SpeakButton sits next to every sentence; the sentence also auto-plays once if a "read to me" switch is on (default on for Classes 1 to 3). Recording needs a voice artist and review by localization-editor; owner decision on budget.
5. **Navigation for non-readers.** Three or four tabs with icon plus one word, icons not reused (UX-15). Hide Settings behind a parent gate (long-press or a simple sum) so a 6 year old does not change language or erase data.
6. **Answer feedback without reading.** Correct: star pop plus a short sound; wrong: gentle shake and "Try again" picture, the correct answer is shown, never red X. Respect `prefers-reduced-motion` and a sound-off switch.
7. **Parent bridge.** For the early band the parent report becomes the main reader: one sentence plus tonight's 2-minute home activity. The child's screens carry no text the parent must explain.
8. **Test with 5 children aged 6 to 10 and their parents** (a person, not Playwright) before more lessons are built. Success: a Class 2 child starts an activity alone in under 20 seconds with no reading help.

## What I could not check

- No real phone: all work is Chromium on a Mac with mobile emulation. The 320 px tab-bar position, touch accuracy, scrolling feel, low-end performance and real Devanagari font rendering on cheap Android are unverified.
- No screen reader (TalkBack, VoiceOver) was run. Accessibility notes come from the DOM, Playwright focus checks and hand-computed contrast.
- Contrast of text on gradients and images (hero, big CTA, night map, scenes) was computed by hand for the endpoints only; text over lesson illustrations was not measured.
- Offline behaviour, the service worker, and install (PWA) were not tested in this pass.
- Lesson widgets were only checked at the first state of each stage on one lesson (`fraction_meaning`) at 320 and 390 px; drag and draw interactions, the other three lessons, quiz feedback states and the celebration screen were not driven. Diagnosis was only started, not completed.
- Landscape orientation, text-size scaling to 200 percent, high-contrast and forced-colours modes, and the live site (maths.yasam.in) were not checked.
- No real child, parent or teacher was observed; severity is my judgement from the screens.

---

# UX audit + fix pass — v34 ceramic / desktop studio (2 Dec 2026)

Author: ux-designer. Local only (`http://localhost:8080`). No commit, no deploy. Screenshots: `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/ux-v34/`.

## v34 status

Ceramic slab shadows, pointer-fine chromatic hover, and `init3DTilt` are live on stage/list cards and About subject chips. Animated 3D hamsa is in `icons/*`; SW cache `mathbridge-v34`. Dark About reads well. Desktop sidebar appears at ≥1024 px when `cls` is set (`html.is-desktop`).

## Findings

### UX-v34-01 (P1) Desktop sidebar nav + chapter rows under 44 px — **fixed**
- **Where:** `.dl-link` (~42 px), `.dl-ch` (~35 px), `.dl-foot a` in `css/desktop.css`.
- **Why it hurts:** DESIGN / WCAG target size; parents on a trackpad still miss short rows, and Hindi chapter titles sit in a cramped hit area.
- **Fix:** `min-height: 44px` on `.dl-link`, `.dl-ch`, `.dl-foot a`; scrollable `.dl-nav` (`max-height: 52%`) + `.dl-chapters { min-height: 0 }` so chapters are not trapped under the foot.
- **Evidence:** before `audit2.json` tap failures; after re-check `linkH/chH/footH` all 44, `bad: []`, `1366-home-after.png`.

### UX-v34-02 (P1) `desktop.css` v34 block leaked outside `@media (min-width: 1024px)` — **fixed**
- **Where:** premature `}` after `.desk-focus-btn.on`; `.dl-foot` and v34 hover rules were global.
- **Why it hurts:** studio hover transforms could apply to stray markup below 1024 px; brace mismatch made future edits unsafe.
- **Fix:** moved `.dl-foot` + v34 desktop hovers + reduced-motion overrides inside the 1024 px media query.
- **Evidence:** brace delta 0; 800 px probe keeps `#desk-left` static/not studio-fixed.

### UX-v34-03 (P2) v34 hover tilt not fully reduced-motion safe in CSS — **fixed**
- **Where:** `@media (hover: hover)` perspective lifts in `css/app.css`; JS tilt already bailed on RM.
- **Why it hurts:** vestibular users still got instant spring transforms (transitions already off).
- **Fix:** RM block zeroes tilt/`::before` sheen and hover transforms; desktop studio lifts likewise.
- **Evidence:** `reduced-motion-tilt` (JS off); after fix `hasRmRule: true`.

### UX-v34-04 (P2) `overflow: hidden` on ceramic interactive cards — **fixed**
- **Where:** `.item`, `.subj-chip`, `.jopt`, `.optbtn` v34 rules.
- **Why it hurts:** clips icon scale / slab lift beside neighbouring path nodes.
- **Fix:** `overflow: visible` + `isolation` on `.tilt3d`.

### UX-v34-05 (note, not a bug) `#/home` shows stage picker when `cls` empty
- **Where:** `V.home` gate in `js/roles.js`.
- **Why:** intentional first-run onboarding; tabs/sidebar stay hidden via `desk-onb` / no tabs until class is chosen.
- **Evidence:** `390-incomplete-home.png`, `1366-fresh.png`.

### UX-v34-06 (P2, open) Five learner tabs vs DESIGN “at most four”
- **Where:** `TABS.learner` in `js/app.js` (owner 30 Nov 2026).
- **Why it hurts:** labels compress at 320 px; reading load for Class 1–5.
- **Fix:** documented in `docs/DESIGN.md` as as-built; product trim is a PM call, not this pass.

### UX-v34-07 (P2, open) Desktop left nav lists 10 destinations
- **Where:** `renderLeft` in `js/desktop.js`.
- **Why it hurts:** competes with “one obvious action”; short laptop heights need scrolling (now works).
- **Fix:** hand to frontend/PM to prioritise ≤6 primary links; not changed here.

## Fixes applied (files)

- `css/desktop.css` — media-query brace, 44 px targets, scroll regions, RM studio hovers
- `css/app.css` — overflow/tilt sheen, RM hover/tilt kill switch
- `docs/DESIGN.md` — learner tabs, desktop gate, v34 notes
- `docs/reports/ux.md` — this section

## Remaining risks

- Five-tab mobile dock and 10-link desktop nav still exceed “one glance” priority (P2).
- Sheet focus trap / Escape still open (B-023).
- Not re-run: full `e2e.py`, real Android phone, TalkBack, 200% text, offline SW behaviour after cache bump.
- Class 1–5 home copy still wordy vs picture-first rule (handoff, not layout).
