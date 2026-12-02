# MathBridge design system (as built, updated 2 Dec 2026, v35 ceramic + Khan-inspired mastery cues)

This describes what `css/app.css`, `js/app.js` and `js/roles.js` really do today, so new work stays consistent. It is a record, not a wish list. Proposed changes live in [reports/ux.md](reports/ux.md). Where the code breaks a rule below, the rule says so under "Known gaps".

Principles that shape every choice: phone first (320 to 480 px), one obvious action per screen, no marks or ranks, kind wording, works offline, no third-party fonts or scripts. Everything is plain CSS plus inline SVG.

## 1. Layout

- One column. `#hdr` and `#app` are `max-width: 480px`, centred. At 768 px the column stays 480 px wide with empty margins either side. `#tabs` is full width with an inner 480 px column.
- Page padding: 14 px left and right (12 px below 360 px). `#app` bottom padding is `64px + 28px + safe-area` so content clears the tab bar.
- **Lesson shell (B-009).** In a lesson (`body.in-lesson`) the tab bar is hidden, the header scrolls away (`position: static`) and `#app` is a flex column at least one screen tall. `.lfoot` is no longer `fixed`: it is the last child of `#app`, `position: sticky; bottom: 0`, pushed to the bottom with `margin-top: auto`. It takes up its own space, so it can never cover the lesson's real button, whatever its height (a `.why` line inside it just makes it taller). `html { scroll-padding-bottom: 150px }` (at least the tallest footer, 128 px with a two-line Hindi reason) makes `scrollIntoView` stop above the footer or the tab bar. The whole lesson area is `user-select: none` so dragging on a grid does not select text.
- **Header (B-007).** `#hdr` is a flex row that must never be wider than the screen: `.logo` is `flex: 1 1 0; min-width: 0; overflow: hidden` and its text size is capped in px (`min(1.15rem, 18px)`) so 200% text cannot widen it; `.langbtn` and `.iconbtn` are `flex: none` (44 px); `.rolechip` is `flex: 0 1 auto`, `max-width: 120px`, label clipped, and hidden below 360 px. The tab bar labels are 13 px (px, not rem) and wrap to two lines. Checked at 320, 360, 390 and 768 px, English and Hindi, student, parent and teacher, also with the root font at 200%.
- Media queries: `max-width: 359px` (12 px gutters, chip hidden), `max-width: 460px` (hides the "prototype" tag), `min-width: 520px` (top padding), `max-height: 700px` (tighter lesson widgets, and since B-010 round 2 also a slimmer footer: 8 px padding, 48 px Back and Next, 13.8 px reason line, about 92 px high instead of 109, and 48 px answer buttons), `max-height: 480px` (phone held sideways: the footer is `position: static`, so it sits at the end of the page and hides nothing). Stacked-fraction answers (all options contain `.fr`, no "not sure" or picture option) sit three in a row via `.optgrid:has(.optbtn .fr)` inside `@supports selector(:has(*))`; a browser without `:has` keeps them stacked, which still fits because of the slimmer footer. Short screens also get a smaller grid: `.grid-svg { max-width: max(200px, min(340px, 100%, 34vh)) }`.
- Stacking: header 20, tab bar and lesson footer 30, sheet backdrop 50.
- Safe-area insets are used for header top, tab bar bottom, sheet bottom.

## 2. Colour tokens (`:root`)

| Token | Value | Used for |
|---|---|---|
| `--bg` | `#FFF8EC` | page background (warm cream) |
| `--card` | `#FFFFFF` | cards, list items, inputs |
| `--ink` | `#1F2340` | body text, thick borders on stars |
| `--muted` | `#5A5E7C` | secondary text (6.0:1 on bg, 6.3:1 on white; was `#6A6E8C`) |
| `--line` | `#EADFC6` | dividers and card borders (1.3:1, decorative only) |
| `--field` | `#857852` | border of anything you tap or type in: inputs, chips, default buttons, option buttons, round +/- buttons, header buttons, PDF links, checkbox (4.1:1 on white, 3.9:1 on cream; needs 3:1) |
| `--focus` | `#4B3FD8` | focus ring colour (3 px, 2 px offset); white ring on dark surfaces |
| `--cta-from` / `--cta-to` / `--cta-shadow` | `#C2335E` / `#C4421C` / `#8F2447` | big "Why am I stuck?" button; white text is 5.3:1 and 5.1:1 (was 3.5:1 and 2.4:1) |
| `--pri` / `--pri-d` | `#4B3FD8` / `#3629B3` | primary buttons, links, selected chips, active tab |
| `--sun` / `--sun-d` | `#FFB020` / `#E08A00` | "stars", secondary action on dark cards, slider thumb |
| `--teal` | `#19B6C8` | "draw" layer chip |
| `--pink` | `#E4577F` | declared, now unused (the CTA uses `--cta-*`) |
| `--green` / `--green-bg` | `#14794C` / `#DDF5E8` | done, correct, "ok" button (white on it 5.4:1; was `#1E9B63` at 3.5:1) |
| `--red` / `--red-bg` | `#B33030` / `#FDE6E6` | errors, "not fit" |
| `--night` | `#12163B` | star map, dark cards |

Hard-coded colours that are not tokens yet (a real part of the look): hero gradient `#4B3FD8 to #6A50E8` (muted text on it `#F3F0FF`, 4.8:1); chip/badge tints `#E8E5FF`, `#EFEAFB`, `#E8F7FA`, `#FFF0CC`, `#F1EEE6`; track `#E8DEC4`; pressed `#FBF3E0`; note tint `#E8F7FA`; WhatsApp bubble `#DCF8C6` on `#E5DDD5`.

**Mastery levels** (stars and teacher dots). Level 0 outline only (star outline `#7A7466`, dot letters `--muted`, both 3:1 or better; the star colour is overridden in CSS because the SVG attribute is in JS), 1 orange `#FF9F43` ("needs a light"), 2 yellow `#FFD66B` ("glowing"), 3 pale yellow `#FFE88A` or `#FFF3B0` with an orange ring `#E08A00` ("shining"), planned = dashed circle ("coming soon"). Stars carry shape and a word in the legend; teacher dots (`.dot.lv0..lv3`) are colour plus a letter only.

Light theme is the default. Dark mode is available via Settings Appearance and the desktop `D` key (`html[data-theme="dark"]` token overrides in `css/app.css`).

## 3. Typography

- Stack: `system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Noto Sans Devanagari", sans-serif`. No web fonts. Hindi relies on the phone's Devanagari font.
- Body 16 px / 1.45. Headings: h1 1.55 rem, h2 1.25 rem, h3 1.05 rem, line-height 1.2. Bold (700 or 800) is used heavily: buttons, list titles, chips, labels are all 800.
- Small steps in use: `.small` .85 rem; list sub-text .85 rem; badges, tab labels, legend, chain pills, task heads 13 px; teacher dots, bubble time and the "prototype" tag 12 px (the floor); section labels .8 rem uppercase with letter spacing. Star-map labels are 15 viewBox units set by `drawMap` (12.3 px on a 320 px screen); never set `font-size` on `.mapsvg text` in CSS, it beats the SVG attribute (that caused B-036 round 2). Hindi gets `line-height: 1.6` for body and 1.35 for buttons, chips, headings and tabs.
- Long text: `overflow-wrap: break-word` on `#app`, `anywhere` on headings, list titles, bubbles, buttons and messages, `min-width: 0` on cards and list items, so a 20-letter name wraps inside its card.
- Special sizes: `.expr` and `.bigfr` 1.5 rem; stepper values 1.6 rem; quiz options 1.15 rem; story text 1.08 rem; class code 1.6 rem monospace.
- Fractions are inline-flex stacks (`.fr`), made from `{a/b}` markup in lesson data.

## 4. Space, shape, depth

- No spacing scale. In use: 4, 6, 8, 10, 12, 14, 18 px; cards have 14 px padding and 12 px bottom margin; lists use a 10 px gap.
- Radius: `--r` 18 px for cards; 16 px for buttons, list items, SVG panels; 14 px for header buttons and message boxes; 12 px for inputs; 20 to 24 px for role cards, big CTA, sheet top; 999 px for chips.
- Borders are 2 px `--line` everywhere. Cards have no shadow. Pressable things have a hard "slab" shadow (`0 4px 0 darker`) that collapses 3 px on `:active`: primary button, big CTA, role card.
- Motion: sheet rise .22 s, star burst .8 s, "pop" .35 s, pulsing and twinkling stars, dashed path animation. All are switched off by `prefers-reduced-motion`.

## 5. Components (class names to reuse)

| Component | Classes | Notes |
|---|---|---|
| Header | `#hdr`, `.logo`, `.rolechip`, `.langbtn`, `.iconbtn` | Logo (shrinks), role chip (44 px, goes away in B-007), language button (shows the other language: `EN` or `हिं`), settings gear. 44 px buttons. Must fit 320 px. |
| Bottom tabs | `#tabs a` | 4 tabs, icon 26 px plus label 13 px (wraps to two lines), active = `--pri`. Icons are one-path SVGs from the `ICONS` map in `app.js`. |
| Card | `.card`, `.hero` (purple gradient), `.night` (dark), `.note` (teal tint, 14 px radius), `.onb` (purple border) | |
| Buttons | `.btn` (+ `.pri`, `.ok`, `.sun`, `.ghost`, `.sm`, `.block`, `.danger`), `.big-cta`, `.linkbtn`, `.back` | Min height 52 px, `.sm` 44 px. `.row > .btn` share a row, basis 130 px, and wrap to their own line instead of being squeezed (`.btn` uses `overflow-wrap: break-word`, so Hindi words are never cut letter by letter; the long link beside it, `.row > .linkbtn`, takes the free space). |
| Chip and segment | `.chip`, `.chip.on`, `.chips`, `.seg`, `.clsrow` | Chips are 44 px high. `.clsrow` is a horizontal scroller; **`.clsrow.wrap`** is the class picker as two rows of five (48 px round chips, no sideways scroll) for classes 1 to 10. |
| Badge | `.badge` (+ `.cls`, `.soon`, `.draft`) | 13 px pills: class, "soon", "draft". |
| List item | `.item` (+ `.grow`, `.t`, `.sub`, `.static`, `.chap`) | 64 px row: star or number, title, sub, badge. Whole row is a button. |
| Star | `starIcon(level, planned)` -> `.star` 30 px SVG | Single source of mastery icons. |
| Role card | `.rolecard.r-student/parent/teacher` | 92 px, emoji tile, title, one line, chevron. |
| Form field | `.field`, `.lbl`, `.check`, `.err` | Inputs 48 px high, 2 px border, focus = 3 px `#C7C0FF` outline. Error text uses `role="alert"`. |
| Bottom sheet | `.sheetbg`, `.sheet`, `.x` | Opens from `A.sheetWith()` or `openSheet()`; closes on backdrop tap or the X. 86 vh max. |
| Lesson shell | `.lhead`, `.dots`, `.stagetitle`, `.lfoot` | Six stages: Real life, Touch it, Draw it, Write it, 3 ways, Your pick. Fixed footer with Back (64 px) and Next. |
| Lesson widgets | `.optbtn`, `.optgrid(.two)`, `.slider`, `.stepper`, `.expr`, `.blank`, `.bar-svg`, `.grid-svg`, `.tabs3`, `.symsteps`, `.scene` | Drag, draw and quiz widgets live in `widgets.js`; scenes are inline SVG from `scenes.js`. |
| Path ladder | `.chain` (pills), `.ladder`, `.rung`, `.rail` | Diagnosis result: dashed rail with cards. |
| Star map | `.mapwrap`, `.mapsvg`, `.mnode`, `.legend` | Dark SVG, 360 by 650 viewBox, nodes tappable (r 27 hit area). |
| Parent message | `.phone`, `.bubble`, `.bar-mini` | WhatsApp-style preview, 7-bar week strip. |
| Teacher grid | `.dots`, `.dot.lv0-3`, `.code` | One 28 px circle per student with the first letter. |
| FAQ | `details.faq` | Native details element; the summary row is 44 px. |
| **Summary card** (new) | `.summary` | One sentence at the top of a screen (parent week: "Aarav is working on Equivalent fractions. Tonight: fold a paper, 2 minutes."; teacher class: the common gap; student result). White card, 2 px indigo border, 1.08 rem bold text, `flex-wrap` so an optional `.btn` (Share, Start) drops to its own full-width line on a 320 px phone. Put a `<p>` (or `.t`) inside; `.small` or `.sub` inside gives a grey second line. `.summary.hero` is the indigo version. Max one per screen, always the first thing under the title. |
| **Reason line** (new) | `.why` | One line of 14.7 px bold grey text under a disabled button ("Colour the bar first"). Centred, wraps, hides itself when empty. In a lesson put it inside `.lfoot .in` (it spans the full row below Back and Next) or directly after the button. |
| **PDF link** (new) | `a.pdf` (also the old `a.pdflink`) | "Open PDF" as a pill button: 44 px high, 2 px `--field` border, indigo bold text. Inline links in a sentence are not allowed; use this. |
| Checkbox | `.check input` | Custom 44 px touch box with a 28 px drawn box (indigo with a white tick when checked). |

## 6. Navigation pattern

- Role gate first (`welcome`), role remembered in `localStorage`, changeable in Settings or Account.
- **First visit:** any route to `#/home` (and the learner shell) with `state.cls` empty shows the stage → class onboarding (`js/roles.js`). That is intentional gating, not a router bug. Aliases: `#/why` → `#/stuck`, `#/report` → `#/family`, `#/lessons` → `#/home`. `#/settings` opens the Settings sheet over Home.
- **Learner bottom tabs (as built, Classes 1–12):** five tabs — Learn Home, Practice, Bridges, Textbook, Me (`TABS.learner` in `js/app.js`; owner kept Textbook, 30 Nov 2026). Older four-tab maps (student / junior / middle / parent / teacher) remain in code for legacy roles.
- **Desktop Studio (≥ 1024 px):** `js/desktop.js` toggles `html.is-desktop`, hides `#tabs`, and mounts `#desk-left` / `#desk-right` (right dock from 1280 px). Sidebar `.dl-link` rows only render when `cls` is set; without a class, `desk-onb` keeps the onboarding column full-width. Brand, theme (D) and focus (F) live in the floating header.
- Header has the language switch and Settings on every screen (in lessons it scrolls away).
- Detail goes in bottom sheets (star, chapter, teaching notes, settings). Lessons take over the screen and hide the tabs.

### v34 spatial / ceramic notes (as built)

- Ceramic slab shadows and pointer-fine hover lifts live at the end of `css/app.css`; desktop extras in `css/desktop.css` inside `@media (min-width: 1024px)`.
- Cursor tilt (`init3DTilt` in `js/desktop.js`) runs only when `(hover: hover) and (pointer: fine)` and not `prefers-reduced-motion`. CSS hover perspective transforms are also zeroed under reduced motion.
- Tilt targets (`.item`, `.subj-chip`, `.jopt`, `.optbtn`) use `overflow: visible` so lifts are not clipped; sheen is a `::before` with `border-radius: inherit`.
- Animated hamsa mark: `icons/icon.svg` (and PNG exports); SVG animations honour `prefers-reduced-motion`. Cache bump: `mathbridge-v34` in `sw.js`.
- Dark mode tokens under `html[data-theme="dark"]` are live (Settings Appearance + desktop D key).

## 7. Accessibility as built

- Good: 44 px minimum on header buttons, tabs (64 px), chips, buttons; `aria-label` on icon buttons; `aria-hidden` on decorative SVG; `role="alert"` on form errors; `prefers-reduced-motion` honoured; `lang` attribute updates with the language; star nodes are keyboard-focusable buttons with labels.
- **Focus (B-024).** One rule: `:focus-visible` gives a 3 px `--focus` ring with 2 px offset on every control. On dark or purple surfaces (hero, night cards, the star map) the ring is white with an indigo halo. Star-map nodes get a 3 px white ring with 4 px offset. Range thumbs get the ring too. Mouse taps show no ring.
- Contrast and size (B-035, B-036): see the token table; nothing under 12 px except SVG text that scales (star labels, 12.4 px on a 320 px screen). Verified with an automated check of text colours on solid backgrounds at all four widths (0 failures); text on the CTA and hero gradients was calculated at both gradient ends.
- Known gaps: sheets do not move focus, trap it, or close on Escape (B-023, developer); mastery dots are colour only (B-053); star outline colours in the map are SVG attributes in `app.js` (`#9AA3E0`, `#8C93C9` on night, about 4.5:1, fine) and the star-list outline is overridden in CSS. Header and tab text are set in px on purpose so a root font of 200% cannot widen them; headings and body copy that use rem still scale.

## 8. Rules for new work

1. One primary action per screen, and it must be visible without scrolling at 320 x 640.
2. Nothing may be wider than the viewport at 320 px. Test 320, 360, 390, 768, English and Hindi (Hindi is about 15 to 30 percent longer).
3. Every tappable thing is at least 44 x 44 px, including inline links.
4. Body text at least 14 px; nothing under 12 px except legal-style notes.
5. Text contrast 4.5:1 (3:1 for 24 px or 19 px bold); borders of inputs and icons 3:1.
6. Colour is never the only signal: pair with a shape, number or word.
7. Short sentences. A Class 1 to 5 screen has one picture, one instruction of at most 8 words, and big answer buttons.
8. Use the existing tokens and classes before adding a new colour or size. Add new tokens to `:root` and to this file.
9. No marks, ranks, timers, hearts, streak loss. Wrong answers are information.
10. No third-party fonts or scripts; everything must work offline.

## 9. Handoff: requests to the developer (Cycle 1, Round A)

The CSS for all of this is done. These need a small JS change (frontend-developer), in this order of value.

1. **B-011, lesson 4 grid (`W.grid` in `js/widgets.js`).** Today the order is: two mode chips, grid, two full sliders (each a label plus a 48 px row), caption, message, Check. On 360 x 640 that is about 1.6 screens. Change to: (a) mode chips, (b) grid, (c) the `cap` and `msg` lines directly under the grid, (d) ONE compact controls row: two steppers side by side, "Across  [-] 4 [+]" and "Down  [-] 3 [+]", each about 150 px wide, using the existing `.stepper`, `.st-btn` (48 px), `.st-val` and a shared `.steppers` row (it already wraps and centres), (e) Check. Keep the sliders as an alternative only if you want them; steppers need no precise dragging, which a 7 to 12 year old on a cheap phone finds hard anyway. Why: the child changes a cut, looks at the grid and the result line, so those must be together. CSS already shrinks the grid to about 200 px on short screens and removes text selection while dragging.
2. **B-009, reason line.** When Next is disabled add `h('p', { class: 'why' }, t('l.why...'))` as the last child of `.lfoot .in` (it spans the full row under Back and Next, and the footer grows with it, never covering content). Text is one short line that names what is left ("Colour the bar first"). Remove it (or set it empty, it hides itself) when Next unlocks. Do not add a second in-page Next; the footer Next is the only one.
3. **B-009, new button appears.** After "Yes!", a hint, or a new task shows a button (Check, Next task, Next step), call `btn.scrollIntoView({ block: 'nearest' })`. `html { scroll-padding-bottom: 110px }` already keeps it above the footer. Use `behavior: 'auto'` when `prefers-reduced-motion` is set.
4. **B-007, remove the role chip.** When `renderChrome` stops creating `.rolechip` I will delete its CSS. Until then it is hidden below 360 px and clipped to 120 px above.
5. **B-021 / B-028, markup names.** Use `class: 'clsrow wrap'` for the class picker in first run, Textbook and sign-up (it is a grid of 5 columns; the buttons stay `.chip`). Use `class: 'pdf'` in `pdfLink()` (`js/app.js`) and the `refrow` in `js/roles.js`, and drop the leading space in `' ' + t('openpdf')`. The old `a.pdflink` keeps the same look, so nothing breaks in between.
6. **B-016, B-015, B-017 markup for `.summary`.** `h('div', { class: 'summary' }, h('p', null, sentence), button)`; for a grey second line put `h('span', { class: 'small' }, ...)` inside the `p`. It is the first element under the page title. Parent: the one sentence plus Share. Teacher: "5 of 6 students need a light on Equivalent fractions." with the starter below. Student home: the big Continue goes first and "Why am I stuck?" (`.big-cta`) second.
7. **B-036, star-map labels.** In `renderMap` (`js/app.js`, around the `lines.forEach` that draws labels) change the line step from `28 + k * 12` to `28 + k * 15` and the `font-size` attribute from 11 to 14. Done: the JS now uses step 15 and size 14, and the two `.mnode text:nth-of-type` CSS nudges are deleted.
8. **B-035, star outlines (optional).** The level-0 star list outline is already darkened in CSS. In the map, the not-started outline `#9AA3E0` and the "soon" ring `#8C93C9` on the night background are about 4.5:1, which passes, so no change is needed.
9. **Do not** add `overflow-x: hidden` to hide a width problem. If a screen is wider than the phone, report it.


## 10. Requests to the developer (Cycle 1, fix round 2)

B-010 round 2 is fixed in CSS only. Measured at 320x640, 360x640, 390x844 and 768x1024, English and Hindi, all seven lessons: on the hook stage and on the "which do you like" stage every answer is above the footer without scrolling. No JS change is needed. One optional JS hardening, for the maintainer who writes the next lesson:

1. **`buildHook` (`js/app.js`) measures once, with `setTimeout(0)`.** The check that moves the story text below the answers runs before fonts and the picture settle on a slow phone. Repeat it after `document.fonts.ready` (if present) and on `window.resize`, and compare the last answer's `bottom` with `document.querySelector('.lfoot').getBoundingClientRect().top` each time. It already uses the real footer height, which is what we want; just run it again later.
2. **Rule for new answer sets.** A hook or "like" question with more than 3 answers, or answers longer than about 20 characters, will not fit above the footer on a 640 px phone. Keep to 3 answers, or tell the designer first.
3. Not a bug but known: on the touch, draw, symbols and methods stages the lower controls (Check, Show more) start below the footer at scroll 0 on a 640 px phone. That is by design (the widget is taller than one screen); the footer is part of the page flow, so after a scroll nothing is covered, and every new button is scrolled into view above the footer.
