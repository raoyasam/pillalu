# Maths scholar report, pass 1 (review only)

Date: 26 Nov 2026. Author: `maths-scholar`. No data file was edited in this pass; every fix below is a recommendation.

Scope: `data/graph.json` (17 concepts), `data/probes.json` (13 probes), `data/lessons.json` (4 lessons), chapter links in `data/ncert.json` (13 linked chapters). Source of truth: the official NCERT 2026-27 PDFs in `.../scratchpad/ncert/` (chapter files in `ch/`, front matter in `*ps.pdf`), read with PyMuPDF. I did every sum in every lesson and probe by hand.

Evidence conventions: "verified" means I read the NCERT text (page or section quoted). "Unverified" means I could not. Scripts I used are in `.../scratchpad/scripts/` (`extract.py`, `kw.py`, `sim.js`); extracted text is in `.../scratchpad/txt/` and `.../scratchpad/ps/`.

## 0. Headline

- **No wrong maths is shown to a child.** All 4 lessons (every number, caption, hint, picture parameter, answer) and all 13 probes check out. No P1 maths error. Details in section 6.
- **The weak points are coverage, links and the graph**, not arithmetic: 9 of 13 live concepts have a probe but no lesson; 2 of the 13 chapter links are wrong (percentage, Algebra Play) and 1 more is only partly right; three concepts carry the Class level of the old books (6/7/8) where the 2026-27 books teach them in Class 8/8/7.
- **Source problem:** 45 of the 133 downloaded chapter PDFs are damaged (truncated, no end-of-file marker; PyMuPDF opens them with 0 pages or fails) and `eemm114` is not in the folder at all. `docs/RESEARCH.md` says "all 134 opened" and "about 36 are scanned images". Neither is true (M-15). This limits what I could verify.

## 1. Findings, most serious first

Severity as in `docs/TEAM.md`. IDs are `M-nn` for the product manager to merge into the backlog.

### P1

**M-01. Dead ends: most diagnosed gaps lead to "Lesson coming soon"** (confirms B-001 with numbers)
- `data/lessons.json` has lessons for 4 concepts (`fraction_meaning`, `equiv_frac`, `add_unlike`, `mult_frac`). The other 9 live concepts have a probe but no lesson: `equal_share`, `mult_tables`, `division`, `number_line_frac`, `add_like`, `factors_multiples`, `compare_frac`, `simplify_frac`, `mixed_improper`.
- 4 of the 6 entry points in `data/graph.json` `entries` have no lesson even for the target itself: `simplify_frac`, `div_frac`, `ratio_intro`, `lin_eq_frac`. A child who taps "I am stuck on ratio" cannot be helped at all.
- Model (assumptions, not data): I simulated 20,000 children with random gaps (prerequisite-respecting; chance of knowing a concept falling with class level) and ran the app's own `Diagnosis` on every entry point. In 4 different parameter sets, the lessons most often missing on a child's path were `factors_multiples` (35 to 67% of diagnoses), `simplify_frac` (33 to 49%), `division` (16 to 50%), `add_like` (9 to 23%). See section 7.
- Fix: build the five lessons in section 7.

### P2

**M-02. Wrong link: `percentage` is attached to the wrong Class 8 chapter**
- File: `data/ncert.json`, book `c8p2`, chapter `n:3` "Proportional Reasoning-2" (pdf `hegp203`), `concepts: ["ratio_intro","percentage"]`, `evidence: "text scan: ratio 52, percent 4"`.
- Evidence: sections of `hegp203` are 3.1 Proportionality recap, 3.2 Ratios in Maps, 3.3 Ratios with More than 2 Terms, 3.4 Dividing a Whole in a Given Ratio, 3.5 A Slice of the Pie, 3.6 Inverse Proportions. The 4 "percent" hits are one pie-chart exercise ("Entertainment 50%, Sports 25%..."). The chapter does not teach percentage.
- The NCERT "About the Book" in `hegp2ps.pdf` says: "Chapter 1: 'Fractions in Disguise' introduces percentages and several applications." So the right chapter is `c8p2` `n:1` (pdf `hegp201`).
- Correct value: `hegp203` -> `["ratio_intro"]`; `hegp201` -> `["percentage"]`, evidence "NCERT About the Book (hegp2ps.pdf): Chapter 1 introduces percentages; chapter PDF is damaged, so title and About the Book only".

**M-03. Wrong link: `Algebra Play` is not about equations with fractions**
- File: `data/ncert.json`, `c8p2` `n:6` (pdf `hegp206`), `concepts: ["lin_eq_frac"]`, `evidence: "title only (algebra)"`.
- Evidence (text readable): sections 6.1 Algebra Play, 6.2 Thinking about 'Think of a Number' Tricks, 6.3 Number Pyramids, 6.4 Fun with Grids, 6.5 The Largest Product, 6.6 Decoding Divisibility Tricks. "Equation" appears twice, "fraction" once. NCERT: "explores how algebra can be used to model and understand different scenarios".
- Correct value: remove the link (no concept in our graph covers it).

**M-04. Partly wrong link: `Finding the Unknown` teaches basic equations, not equations with fractions**
- File: `data/ncert.json`, `c7p2` `n:7` (pdf `gegp207`), `concepts: ["lin_eq_frac"]`, evidence "title only (chapter file has no text layer)". The file does have text (35 pages).
- Evidence: sections 7.1 Find the Unknowns, 7.2 Solving Equations Systematically, 7.3 Mind the Mistake, Mend the Mistake, 7.4 A Pinch of History. NCERT: "about algebra and simple equations". Fractions enter once (`28(x+4)+300 = 1000`, divide by 4, "using the rules of fraction addition"). The chapter is the first treatment of equations, a prerequisite of `lin_eq_frac`, not the topic.
- Correct value: mark unsure now; when a `linear_eq_basic` concept exists (M-19) link the chapter to that, and keep `lin_eq_frac` linked to the chapter only as "uses".

**M-05. Class levels follow the old books, not the 2026-27 books the app defaults to**
- `data/graph.json`: `ratio_intro.cls = 6` (line 588), `percentage.cls = 7` (line 667), `lin_eq_frac.cls = 8` (line 703).
- Evidence: whole-word "ratio" occurs in no Class 6 or Class 7 chapter I could read. It first appears in Class 8 Part I ch 7 "Proportional Reasoning-1" (`hegp107`: 7.1 Observing Similarity in Change, 7.2 Ratios, 7.3 Ratios in their Simplest Form, 7.4 Problem Solving, 7.5 Sharing, but Not Equally!, 7.6 Unit Conversions). Percentages: Class 8 Part II ch 1 (M-02). Basic equations: Class 7 Part II ch 7 (M-04). The Textbook tab (from `ncert.json`) will list ratio under Class 8 while the map and "root cause from Class N" text say Class 6.
- Correct values for the 2026-27 books: `ratio_intro` 8, `percentage` 8, `lin_eq_frac` 7 or 8 (fractions in equations are touched in Class 7). Because `cls` is a single number, either set these to the current-book values and note the old-book value in the `ncert_2023` refs, or add `cls_by_edition`. Decision for the product manager. Note `Diagnosis.next()` and `Graph.topo()` sort by `cls`, so changing it can reorder questions; rerun `node tools/check.js`.

**M-06. `factors_multiples` probe tests only the LCM, but its dependants need factors too**
- File: `data/probes.json` `factors_multiples` (lines 44 to 48). The probe is "smallest number that is a multiple of both 4 and 6" = 12 (correct, `a:1`).
- `simplify_frac` and `add_unlike` both require `factors_multiples` (`data/graph.json` lines 412 to 415, 500 to 504). `simplify_frac` needs common factors (NCERT Class 6 7.6: "dividing both by 3, the biggest common factor of 3 and 6"), which the probe never tests. A correct answer marks the concept and its ancestors `inferred ok` for the child.
- Fix: split into `multiples` (common multiples) and `factors` (common factors), or add a second item such as "the biggest number that divides both 12 and 18" (answer 6; distractors 36 = LCM, 3 = a common but not the biggest, 2).

**M-07. `compare_frac` probe does not show the two fractions in the question**
- File: `data/probes.json` `compare_frac` lines 49 to 53: `q = "Which is bigger?"`, `opts = ["{3/5}", "{2/3}", "They are equal"]`, `a:1`.
- The child must guess that the first two options are the pair being compared. Maths is right (3/5 = 0.6, 2/3 = 0.667, cross products 9 < 10). Readability fix: `q.en = "Which is bigger: {3/5} or {2/3}?"` and `q.hi = "कौन-सी भिन्न बड़ी है: {3/5} या {2/3}?"` (Hindi flagged for `localization-editor`).
- Design note (P3): the wrong answer {3/5} has both the bigger top and the bigger bottom, so it cannot tell "bigger top wins" from "bigger bottom wins". One pair cannot separate the two errors when both numbers move together; two short probes would be needed.

**M-08. `add_unlike` symbols item 1 marks a correct answer wrong**
- File: `data/lessons.json` `add_unlike.symbols.cfg.items[0]` (lines 254 to 259): `say: "{1/3} + {1/4}. First find a common piece size. Multiples of 3: 3, 6, 9, 12 ... Multiples of 4: 4, 8, 12 ..."`, `expr: "Common bottom = ?"`, `ans: [12]`.
- Any common multiple works: NCERT Class 6 7.8 (Brahmagupta's method) says "a common multiple of the denominators (e.g. the product of the denominators, or the smallest common multiple)". 24 is a correct common bottom and is rejected with the hint "the first number in both lists is 12".
- Correct wording: `"Find the SMALLEST common bottom = ?"` (hi: "सबसे छोटा उभयनिष्ठ हर = ?"), keep `ans: [12]`.

**M-09. `mult_frac` method 3 teaches "cancel" as an unexplained trick**
- File: `data/lessons.json` `mult_frac.methods.items[2].viz.lines[3]` (line 419) and `lines_hi[3]` (line 424): "Shortcut: the 3 on top and the 3 on the bottom cancel".
- Maths is right ({2×3/3×4} -> {2×1/1×4} = {2/4} = {1/2}) but nothing says why. Rule 5 of my role file: no tricks without reasons. Reword with the idea the child already met in `equiv_frac`: "3 ÷ 3 = 1, so we can divide the top and the bottom by 3. The amount does not change."

**M-10. Chapter-link coverage is thin and several verified chapters are missing links**
Section 3 lists them. Highest value: `eemm102` (Class 5 Fractions) -> add `mixed_improper`; `fegp105`/`gegp203`/`demm109` -> `factors_multiples`; `bejm108` -> `division`.

**M-15. Source PDFs are damaged: this limits verification and contradicts RESEARCH.md**
- 45 of the 133 files in `scratchpad/ncert/ch/` have no `%%EOF`, no `startxref`, no page tree. PyMuPDF opens them with 0 pages (or raises `invalid key in dict`); pypdf says "EOF marker not found". Example: `cemm108.pdf` (1,212,846 bytes) contains 68 stream objects (images, object streams) but no page objects. They are truncated downloads, not "scanned images". The list: `aejm103 104 105 106 107 110 113`, `bejm101 106 108 109 111`, `cemm103 104 105 106 107 108 112 114`, `demm106 111`, `eemm104 109 112 115`, `fegp109 110`, `gegp103 104 105 205`, `hegp103 105 201 202 204 205 207`, `iemh102 105 204 206`, `jemh104 108`. Some of these still give partial text (for example `cemm106`, `eemm109` pages 11 onward); most give none. `eemm114` ("Maps and Locations") is not in the folder.
- I tried to re-download one file to a new folder: `curl` stopped at "SSL certificate problem: unable to get local issuer certificate" (ncert.nic.in does not send its full certificate chain). I did not turn certificate checking off. The owner or `release-manager` should re-download with a method they accept and re-run my link check.
- Effect on this review: I could not read the chapter text for `cemm108` (Class 3 Fair Share, the only chapter linked to `equal_share` for Class 3), `hegp201` (Class 8 Fractions in Disguise, where percentage lives), or `cemm107` (Raksha Bandhan, probably multiplication). I used the NCERT "About the Book" in the front matter where it exists (Classes 7, 8, 9).
- Also: the evidence strings in `ncert.json` that say "title only (chapter file has no text layer)" (`c3` ch 8, `c7p2` ch 7) are untrue for `gegp207`, which is readable.

### P3

**M-11. Class levels that differ from the 2026-27 order (smaller effect)**
All from text I read.
- `factors_multiples.cls = 6` (line 316). Common multiples appear in Class 4 ch 9 (`demm109`: "A few common multiples of 3 and 4 are ...") and Class 5 ch 13 (`eemm113`: "12 is the first common multiple of 3 and 4"; common factors of 24 and 36). Prime Time (Class 6) goes on to primes and factorisation, HCF/LCM are named in Class 7 ch 3. Suggest 5, because the probe is a Class 5 question.
- `mixed_improper.cls = 6` (line 454). `eemm102` page 8 "Fractions Greater Than 1": 5 pieces of 1/2 = 5/2 = 2 1/2; 9 pieces of 1/4 = 9/4 = 2 1/4. Class 6 ch 7.5 revisits it. Suggest 5.
- `compare_frac.cls = 6` (line 367). Class 5 compares with the same denominator, same numerator, and against 1 and 1/2 (`eemm102`); Class 6 7.7 generalises. 6 is acceptable for the probe (3/5 vs 2/3 needs equivalence); keep, and note the Class 5 part.
- `equal_share.cls = 3` (line 35) and `mult_tables.cls = 3` (line 68). In 2026-27 books, `bejm108` (Class 2 "Grouping and Sharing") builds tables of 2, 3, 5, 10 and then 4, 6, 7, 8 from them, and shares gulab jamuns equally. Suggest 2 for both, or keep 3 and add the Class 2 link. Low impact.
- `add_like.cls = 5` (line 273) is fine: `eemm102` adds repeated unit fractions informally (1/4 + 1/4 + ... = 9/4) and `demm105` (Class 4) does 1/5 + 1/5 = 2/5; the formal rule is Class 6 7.8.

**M-12. Missing chapter links** (details in section 3). Evidence-backed additions only.

**M-13. Misleading `evidence` notes in `ncert.json`**
- `c6` ch 7: "unlike denominators appear only once". False: 7.8 has a sub-heading "Adding fractions with different fractional units or denominators" and 13 practice sums (`2/3 + 2/7`, `3/5 + 5/8`, `9/2 + 5/4`, ...). The book says "fractional unit" in many places where our scan looked for "denominator".
- `c4` ch 5: "division 22" counts "divided/divide" meaning "cut into equal parts", not division of numbers.
- `c8p1` ch 7 "ratio 180": genuine (whole-word count 180).

**M-14. `c3` ch 8 "Fair Share" -> `equal_share`: unverified**
Title only; the PDF is damaged. The title fits. Mark `unsure: true` (or note it in `evidence`) until the file is re-downloaded. Classes 2 (`bejm108`) and 4 (`demm105`) are verified for `equal_share`.

**M-16. Housekeeping in `data/graph.json`**
- `editions.ganita_2024.label` says "verified" but every ref has `v:false`, and `_readme` says "ALL chapter refs are DRAFT". The `ganita_2024` arrays are not used by the app (`js/app.js` `refs()` reads `ncert.json` for that edition) and are incomplete (empty for `equal_share`, `mult_tables`, `division`, `fraction_meaning`, `ratio_intro`, `percentage`, `lin_eq_frac`). Suggest deleting them or generating them from `ncert.json`; the check in `tools/check.js` line 22 would need to allow an empty/missing array.
- `chain.name` is "Number sense -> Fractions -> Ratio" but there is no number-sense concept.
- The `ncert_2023` refs (old Math-Magic and old Class 6 to 8 books) match my memory of those books (for example Math-Magic 5 ch 6 "Be My Multiple, I'll be Your Factor", Class 6 ch 7 "Fractions", Class 7 ch 8 "Comparing Quantities", Class 8 ch 2 "Linear Equations in One Variable"). I could not check them against official old PDFs (not downloaded). Leave as draft.

**M-17. Hook: a ribbon "to tie a Diwali diya"**
`data/lessons.json` `add_unlike.hook.text` (line 215) and scene labels (line 213, `scenes.js` `SC.ribbon` draws a clay lamp). Nobody ties ribbon on a diya. Suggest "ribbon to tie a rakhi box and wrap a gift" or "ribbon to decorate a thali and a gift". The numbers (1/2 m + 1/3 m = 5/6 m) and the picture (pink 150 of 300 = 1/2, blue 100 of 300 = 1/3) are right. Hindi text needs the same change.

**M-18. Probe design notes (maths correct)**
- `equal_share`: the third option (cuts at 0.2 and 0.7) makes three pieces, so it fails the question for a different reason ("two halves") than the first; it tests "number of pieces" more than "equal". Consider cuts `[0.5]` vs `[0.3]` vs a picture with two unequal-shaped but equal-area halves (a diagonal cut) to test the stronger idea "equal does not mean same shape".
- Rote answers: `add_unlike` (1/2 + 1/3) and `mult_frac` (1/2 × 3/4) can be answered with a memorised rule, yet a correct answer marks 7 and 7 ancestors as known (`Diagnosis.answer` infers all ancestors). Consider one conceptual item per high-depth concept (for example "Is 1/2 + 1/3 more or less than 1?" or "Is 1/2 of 3/4 more or less than 3/4?"), which the lessons already use in their hooks.
- `division`: wrong options 6, 7, 9 mix a divisor echo and two neighbours. Add 42 (48 - 6, subtracting) instead of 7 to catch "subtract instead of divide".

**M-19. Missing concepts in the graph** (children commonly lack these; all are in the 2026-27 books)
1. Place value and number sense (Classes 1 to 4; `aejm108`, `bejm103`, `demm104`). The chain title promises it. P3 for this fractions chain, P2 if the app is to serve Classes 1 to 5.
2. Fraction of a quantity ("3/4 of 12 laddoos"). The `fraction_meaning` lesson covers it in one method (set model); the app has no probe for it, yet `mult_frac` and `percentage` depend on it. NCERT Class 4 `demm105` p.13-14 (1/4 of 16 barfis) and Class 7 `gegp108` 8.1.
3. Decimals (Class 7 Part I ch 3 and Part II ch 4: "A Peek Beyond the Point", "Another Peek Beyond the Point"; both readable-or-confirmed in the front matter). Percentage, fractions and decimals are one idea in Indian classrooms; this is the biggest hole between `equiv_frac` and `percentage`. P2.
4. Basic linear equations / letter-numbers (Class 7: `gegp104` "Expressions using Letter-Numbers", `gegp207`). Needed before `lin_eq_frac`. P2.
5. Subtraction of fractions (Class 6 7.8; same and different fractional units). P3.
6. Integers (Class 6 ch 10, Class 7 Part II ch 2) and order of operations (Class 7 Part I ch 2). P3 for later.
7. Common factors/HCF as a separate idea (M-06).

**M-20. Edges worth adding (each backed by NCERT text I read)**
- `mult_frac` requires `add_like`: `gegp108` 8.1 starts with repeated addition ("3 × 1/4 = 1/4 + 1/4 + 1/4 = 3/4").
- `add_unlike` and `mult_frac` soft-require `mixed_improper`: `fegp107` 7.8 exercises include `9/2 + 5/4`, `8/3 + 2/7` and results such as 10/7 = 1 3/7; `gegp108` examples use mixed numbers. Today `mixed_improper`, `compare_frac`, `number_line_frac` and `percentage` have no dependants and are not entry points, so a gap there can never be found as the root of anything else.
- `ratio_intro` requires `simplify_frac`: `hegp107` 7.3 "Ratios in their Simplest Form".
- `percentage` requires `decimals` once added (M-19).

**M-21. Pedagogy notes (not errors)**
- `fraction_meaning`: strong (equal parts, three genuinely different models: area, line, set; Indian hook). Missing the Class 4 big idea "more people sharing means a smaller piece" (`demm105` Sumedha's dhokla: 1/2, 1/3, 1/4, 1/5 ...). One extra `symbols` item would do it.
- `equiv_frac`: strong. All three symbol items only multiply; dividing down is left to `simplify_frac`, which is fine once that lesson exists.
- `add_unlike`: methods 1 and 2 are both length models (bar and number line). Acceptable; a set or area model would add variety. The "list multiples" method is exactly NCERT's method.
- `mult_frac`: no whole-number × fraction step (NCERT's route in 8.1); the "of means ×" link is only in the hook. See M-09.
- Hooks are recognisable (chikki, laddoo, field, Diwali). For ratio and percentage use chai, rice and water, money, discounts.

**M-22. Hindi maths terms to check (not my file; for `localization-editor`)**
From memory, unverified because the Hindi NCERT books are not downloaded: `graph.json` uses "अपूर्ण भिन्न" (improper fraction, `mixed_improper.name.hi`, line 448) where NCERT Hindi textbooks use "अनुचित भिन्न"; "समतुल्य भिन्न" (line 216) where they use "तुल्य भिन्न"; the compare tip (line 398) mixes "तिहाई" with "पंचमांश". Please check against the Hindi books.

## 2. The prerequisite graph (what I checked)

Edges I agree with, with the NCERT reason:

| Edge | Verdict | Evidence |
|---|---|---|
| `division` <- `equal_share`, `mult_tables` | OK | Class 2 `bejm108` and Class 4 `demm109` build division from sharing and tables |
| `fraction_meaning` <- `equal_share` | OK | `demm105` opens with "is the paper divided equally?" |
| `number_line_frac` <- `fraction_meaning` | OK | `eemm102`, `fegp107` 7.4 |
| `equiv_frac` <- `fraction_meaning`, `mult_tables` | OK | `eemm102`; the rule is multiplying top and bottom |
| `add_like` <- `fraction_meaning` | OK | `fegp107` 7.8 "same fractional unit" |
| `factors_multiples` <- `mult_tables`, `division` | OK | `demm109`, `eemm113` |
| `compare_frac` <- `equiv_frac` | OK | `fegp107` 7.7 (but Class 5 compares without it, M-11) |
| `simplify_frac` <- `equiv_frac`, `factors_multiples` | OK | `fegp107` p.21-22 (common factor); probe gap M-06 |
| `mixed_improper` <- `fraction_meaning`, `division` | OK | `fegp107` 7.5 (quotient and remainder) |
| `add_unlike` <- `add_like`, `equiv_frac`, `factors_multiples` | OK | `fegp107` 7.8 |
| `mult_frac` <- `fraction_meaning`, `mult_tables`, `simplify_frac` | Incomplete | needs `add_like` (M-20) |
| `div_frac` <- `mult_frac` | OK | `gegp108` 8.2 uses reciprocal; `division` is an ancestor already |
| `ratio_intro` <- `equiv_frac`, `division` | Incomplete | add `simplify_frac` (M-20) |
| `percentage` <- `ratio_intro`, `equiv_frac` | OK in 2026-27 order (Ratio is Part I, percent Part II) | add decimals (M-19) |
| `lin_eq_frac` <- `add_unlike`, `mult_frac` | Incomplete | needs `linear_eq_basic` (M-19) |

Graph is acyclic (`node tools/check.js` passes). Chain structure is sensible.

Other graph facts: `pos` values give no overlap that I could see in the numbers (layout is for `ux-designer`). `Diagnosis` infers every ancestor `ok` from one correct answer, so edges directly set how much a probe is trusted; see M-06 and M-18.

## 3. NCERT links: verdict on all 13 linked chapters

Re-scanned from the PDFs. "Verified" = I read the sections.

| Book / chapter | pdf | Current concepts | Verdict | Corrected concepts and evidence |
|---|---|---|---|---|
| c2 ch 8 Grouping and Sharing | `bejm108` | equal_share, mult_tables | Right. Add `division` | Tables of 2, 3, 5, 10, then 4, 6, 7, 8 from them; "Let us Share" 12 gulab jamuns equally; "How Many Groups?" 20 beads, 5 per bracelet; items "Share 24 bananas equally among 3 monkeys" |
| c3 ch 8 Fair Share | `cemm108` | equal_share | Unverified (file damaged), title fits | Mark unsure (M-14) |
| c4 ch 5 Sharing and Measuring | `demm105` | equal_share, fraction_meaning | Right. Could add `equiv_frac` (paper folding 1/3 = 2/6 = ...), `add_like` (rose in 1/5 + 1/5 + 1/5 = 3/5), `compare_frac` (unit fractions) as informal | Pages 1 to 18: halves/quarters, dhokla shared by 2..9 people, fraction kit, fractions of a collection (1/4 of 8 diyas, 1/4 of 16 barfis) |
| c4 ch 9 Equal Groups | `demm109` | mult_tables, division | Right. Add `factors_multiples` | "Common Multiples" (frog 3, squirrel 4); multiplication chart; division by partial quotients (58 wheels, 3 per tempo = 19 tempos, 1 left) |
| c5 ch 2 Fractions | `eemm102` | fraction_meaning, number_line_frac, equiv_frac, compare_frac | Right. **Add `mixed_improper`** | Equivalent fractions (fraction kit, 1/3 = 2/6 = 3/9 = 4/12); compare same denominator, same numerator, with 1 and with 1/2; number line 5/2, 9/4; "Fractions Greater Than 1" 5/2 = 2 1/2 |
| c5 ch 13 Animal Jumps | `eemm113` | mult_tables, factors_multiples | Right | Multiples, "12 is the first common multiple of 3 and 4", common factors of 24 and 36 |
| c6 ch 5 Prime Time | `fegp105` | factors_multiples | Right (primes and factorisation go beyond our concept) | 5.1 Common Multiples and Common Factors; 5.2 Prime Numbers; 5.3 Co-prime; 5.4 Prime Factorisation; 5.5 Divisibility Tests |
| c6 ch 7 Fractions | `fegp107` | 8 concepts | Right | 7.1 Fractional Units and Equal Shares; 7.2 Parts of a Whole; 7.3 Measuring; 7.4 Number Line; 7.5 Mixed Fractions; 7.6 Equivalent Fractions (lowest terms p.21-22); 7.7 Comparing; 7.8 Addition and Subtraction (same and different fractional units, Brahmagupta's method). Evidence note is wrong (M-13) |
| c7p1 ch 8 Working with Fractions | `gegp108` | mult_frac, div_frac | Right | 8.1 Multiplication of Fractions; 8.2 Division of Fractions; 8.3 Some Problems Involving Fractions; NCERT About the Book confirms |
| c7p2 ch 7 Finding the Unknown | `gegp207` | lin_eq_frac | **Partly wrong** (M-04) | Basic equations; mark unsure |
| c8p1 ch 7 Proportional Reasoning-1 | `hegp107` | ratio_intro | Right | 7.2 Ratios; 7.3 Ratios in their Simplest Form; also 7.5 sharing in a ratio |
| c8p2 ch 3 Proportional Reasoning-2 | `hegp203` | ratio_intro, percentage | ratio_intro right; **percentage wrong** (M-02) | 3.2 to 3.4 ratios; 3.5 pie charts |
| c8p2 ch 6 Algebra Play | `hegp206` | lin_eq_frac | **Wrong** (M-03) | Remove |

Missing links I can support with text (add as secondary unless stated):
- `c5` ch 2 `eemm102` -> `mixed_improper` (page 8, quoted above).
- `c4` ch 9 `demm109` -> `factors_multiples`.
- `c6` ch 5 `fegp105` is already linked; add `c7p2` ch 3 `gegp203` "Finding Common Ground" (3.1 The Greatest of All, 3.2 Least, but not Last!; NCERT: "common factors, common multiples, prime factorisation, HCF and LCM") -> `factors_multiples` (and `simplify_frac`, since lowest terms uses the HCF).
- `c2` ch 8 `bejm108` -> `division`.
- `c5` ch 9 `eemm109` "Coconut Farm" -> `division` (long division and place-value division on pages 11 onward; pages 1 to 10 unreadable; partial evidence).
- `c5` ch 6 `eemm106` "The Dairy Farm" -> `mult_tables` (multiplication strategies: arrays, doubling and halving, nearest multiple). Secondary.
- `c8p2` ch 1 `hegp201` -> `percentage` (M-02; About the Book only).

Chapters I cannot judge because the file is damaged: `cemm107` Raksha Bandhan, `cemm112` Give and Take, `fegp109/110`, `gegp103/104/105/205`, `hegp103/105/201/202/204/205/207`. Titles suggest none of the first group belongs to our 17 concepts except possibly `cemm107` (multiplication tables) and `gegp104` (letter-numbers), `hegp201` (percentage).

All 134 chapter titles and their numbering match the Contents pages in the `*ps.pdf` files (automated check: every title in `ncert.json` occurs in its book's front matter text; 13 of 13 books).

## 4. Probes: distractor check

All 13 correct answers are right and unique. Distractors:

| Concept | Answer | Distractors reveal | Rating |
|---|---|---|---|
| `equal_share` | cut at 0.5 | 0.3 = "any two parts are halves"; (0.2, 0.7) = three unequal pieces | Fair (M-18) |
| `mult_tables` 7 × 6 | 42 | 36 (6×6), 48 (6×8), 49 (7×7): table slips | OK |
| `division` 48 ÷ 6 | 8 | 6 (echo), 7, 9 (neighbours) | Weak (M-18) |
| `fraction_meaning` bar 3 of 8 | 3/8 | 3/5 (shaded : unshaded), 5/8 (unshaded part), 8/3 (upside down) | Excellent |
| `number_line_frac` 3/4 | 3/4 | 3/5 (counts tick marks, 5 marks on a line cut in 4), 1/4 (reads the gap), 4/3 | Excellent |
| `equiv_frac` 2/3 | 4/6 | 3/4 (add 1 to top and bottom), 2/6 (change only the bottom), 4/9 (×2 top, ×3 bottom) | Excellent |
| `add_like` 2/7 + 3/7 | 5/7 | 5/14 (add tops and bottoms), 6/7, 1/7 (subtract) | Good |
| `factors_multiples` LCM of 4, 6 | 12 | 24 (product), 10 (sum), 2 (common factor instead of multiple) | Good (M-06) |
| `compare_frac` 3/5 vs 2/3 | 2/3 | 3/5 (bigger numbers), equal | Fair; stem unreadable on its own (M-07) |
| `simplify_frac` 12/18 | 2/3 | 6/9 and 4/6 (stopped early), 3/2 (inverted) | Good |
| `mixed_improper` 7/3 | 2 1/3 | 3 1/2 (swapped), 2 2/3 (wrong remainder, equals 8/3), 1 4/3 (not fully converted) | Good |
| `add_unlike` 1/2 + 1/3 | 5/6 | 2/5 (across), 2/6 (add tops, multiply bottoms), 1/5 | Excellent |
| `mult_frac` 1/2 × 3/4 | 3/8 | 4/6 (add across), 5/4 (does the addition instead), 3/4 (tops multiplied, bottom of the second kept) | Excellent |

Class levels and reading level: all questions are one short sentence plus numbers; none needs more than Class 4 reading. `compare_frac` is the only one that does not stand alone.

## 5. Pedagogy of the four lessons

All follow the pattern hook, touch, draw, symbols, three methods. Hooks are concrete and familiar. Concrete before abstract holds in every lesson. Method independence: `fraction_meaning` (area, line, set) and `equiv_frac` (bar, line, symbols) are genuinely different; `add_unlike` (ribbons, line, symbols) and `mult_frac` (grid, part-of-a-part bar, symbols) are acceptable. Notes in M-08, M-09, M-17, M-21.

## 6. Maths verified line by line (no errors found)

`fraction_meaning`: hook (1 slab, Meena + 3 friends = 4 pieces; scene shows 4 children and an uncut slab); symbols 3/8 and 5/6 against the pictures `bar 8,3` and `bar 6,5`; draw tasks 3/5, 2/3; pie 3 of 4; number line hops 1/4, 2/4, 3/4; set method 12 laddoos, 4 groups of 3, 3 groups = 9 and 3/4 of 12 = 9.
`equiv_frac`: hook 1/2 = 3/6 (scene slabs 2 parts, 1 eaten; 6 parts, 3 eaten, same width); symbols 2/3 = 6/9, 3/4 = 6/8 (missing top 6), 1/2 = 5/10; draw tasks 2/3 in 9 parts (6) and 3/4 in 8 parts (6); bar method 1/2 = 3/6; number line; 3/3 = 1.
`add_unlike`: hook 1/2 + 1/3 = 5/6 and "2/5 is less than 1/2" (0.4 < 0.5); ribbon picture 150/300 and 100/300; draw tasks 1/4 + 2/3 = 3/12 + 8/12 = 11/12 (a common bottom exists within the widget's max of 12), 1/6 + 1/2 = 4/6; symbols common bottom 12, 1/3 = 4/12, 1/4 = 3/12, 4/12 + 3/12 = 7/12; multiples of 3 and 4 lists; barseq 3/6 + 2/6 = 5/6; number line steps 3 then 2 to 5/6; multiples of 2 and 3, common bottom 6.
`mult_frac`: hook 1/2 of 3/4 = 3/8 (and "smaller than 3/4"); field picture (150 of 200 wide = 3/4; 6 of 8 plant columns); draw tasks 2/3 of 3/4 and 3/5 of 1/2 = 3/10; symbols 2 × 3 = 6, 3 × 4 = 12, 6/12 = 1/2; grid 3 of 4 columns, 2 of 3 rows, 6 of 12 boxes; bar method 3/4 = 9/12 and 2/3 of 9 = 6, 6/12 = 1/2; shortcut cancels 3.
Parent tips on all 17 concepts (`graph.json` `tip`) also checked: all answers come out right (for example `lin_eq_frac`: x/2 + 3 = 10 gives 14; `percentage`: Rs 10 off on Rs 100 gives Rs 5 off on Rs 50; `mixed_improper`: 7 quarters = 1 full and 3 quarters left).
Hindi maths content mirrors the English numbers in every place I compared.

## 7. The five lessons to build next, in order

Method: for each concept I counted how many entry points depend on it, and ran the simulation described in M-01. Assumptions: a child knows a concept only if she knows its prerequisites, and chance of knowing falls with class level (four parameter sets from 0.93/0.85/0.75/0.62/0.5 to a flat 0.9 to a steep 0.85/0.7/0.55/0.4/0.3). It is a model, not user data; the ranking of the top three held in all four.

| # | Concept | Why (graph and model) | NCERT anchor (verified) | Notes for the lesson |
|---|---|---|---|---|
| 1 | `factors_multiples` | Prerequisite of `add_unlike` and `simplify_frac` (and `mult_frac` through it); 5 of 6 entry points pass through it; the most common lesson missing on a path (35 to 67%); root of 8 to 25% of diagnoses | `eemm113` Animal Jumps; `fegp105` 5.1 Common Multiples and Common Factors ("idli-vada" game) | Hook: two buses or temple bells that start together. Methods: jumps on two number lines, lists of multiples, tiling a rectangle with squares for factors. Split the probe (M-06). |
| 2 | `simplify_frac` | An entry point with no lesson; 4 of 6 entry points depend on it; missing on 33 to 49% of paths; the last step of every `mult_frac` and `add_unlike` answer | `fegp107` p.21-22 (lowest terms, "biggest common factor"); `demm105` folding | Hook: 8 red of 12 pebbles (already the parent tip). Misconception to target: stopping at 6/9. Methods: regroup the pebbles, divide top and bottom by a common factor, repeated halving. |
| 3 | `division` | Root of 10 to 22% of diagnoses; 9 concepts and all 6 entries depend on it; blocks `mixed_improper`, `factors_multiples`, `ratio_intro` | `demm109` (equal shares, partial quotients); `bejm108` (sharing, "How Many Groups?") | Hook: 48 sweets among 6 children (the probe). Methods: share one by one, repeated subtraction (58 wheels, 3 per tempo), inverse of the table. Ends with the remainder (opens `mixed_improper`). |
| 4 | `add_like` | The commonest fraction error (2/7 + 3/7 = 5/14) is already a probe distractor; missing on 9 to 23% of paths; prerequisite of `add_unlike` and (M-20) `mult_frac`; JSON-only with existing widgets | `fegp107` 7.8 "same fractional unit"; `eemm102` repeated unit fractions | Hook: 2 then 3 slices of a pizza in 8 (the parent tip). Methods: strips, number line, "count the fractional units". Include a sum above 1 (4/7 + 6/7 = 1 3/7) to link to `mixed_improper`. |
| 5 | `ratio_intro` | An entry point with no lesson and no probe; assumed-gap root in 3 to 13% of diagnoses; the start of the ratio, percentage, proportion chain the spec lists as P0 | `hegp107` 7.2 and 7.3 (Class 8 in the 2026-27 books, M-05) | Needs a probe, `status: live`, level and edge changes first (M-05, M-20). Hook: chai (2 water : 1 milk) or rice and water. Methods: ratio table, bars, equivalent ratios as equivalent fractions. |

Next after these: `mult_tables` and `equal_share` (roots of 4 to 15% of diagnoses, but they need young-child formats, B-002), then `compare_frac`, `mixed_improper`, `div_frac`, `percentage` (after decimals), `lin_eq_frac` (after basic equations).

Every new lesson will need Hindi, flagged to `localization-editor`.

## 8. What I could not verify

- The text of 45 damaged chapter PDFs and the missing `eemm114` (M-15). Consequences: `c3` ch 8 Fair Share unverified; `hegp201` (percentage) verified only through NCERT's own "About the Book"; Class 1 and Class 2 number chapters unread (not linked to our concepts).
- Old-edition (`ncert_2023`) chapter references: from memory only (M-16).
- Hindi NCERT terms (Hindi books not downloaded): M-22 is from memory.
- Class 9 and Class 10 books: no concept links exist; I only counted terms.
- On-screen behaviour of the widgets (what the fill widget accepts, whether `cutbars` can reach 12 on a phone). I read the JSON and the SVG scenes, not the running app. `qa-tester` should check M-08 on screen.
- The simulation (section 7) is a model with invented knowledge rates, not data from children.
- No real child was involved; nothing here is user research.

---

# Maths scholar report: duplicate / near-duplicate question audit

Date: 2 Dec 2026. Author: `maths-scholar`. Scope: `data/probes.json`, `data/lessons.json`, `data/learn.json`, `data/middle.json`, `data/secondary.json`, plus generators in `js/tabs.js` (gym, playground), `js/junior.js`, `js/middle.js` (practice + Spot the Mistake), `js/secondary.js`.

Playground (`#/playground`) is a fraction-wall sandbox with **no scored prompts** — no duplicates there.

## 1. Exact duplicates (same math item kids answer)

No two **different probe IDs** shared an identical stem. The real exact duplicates were **cross-surface**: diagnosis reused the same expression/answer as a lesson fill-in, middle practice generator, Spot-the-Mistake item, or gym item.

| Severity | Item | Where it appeared | Fix applied |
|---|---|---|---|
| P1 | `{2/7}+{3/7}` | `probes.json#add_like` **and** `lessons.json#add_like.symbols[0]` | Probe → `{5/11}+{3/11}` (en+hi) |
| P1 | Write `{12/18}` simplest | `probes.json#simplify_frac` **and** whole `simplify_frac` lesson methods/symbols | Probe → `{16/24}` |
| P1 | `{1/2}+{1/3}` | `probes.json#add_unlike`, lesson hook/methods, `middle.json` tip, `MGEN.m6_ch7` pair, Spot-the-Mistake | Probe → `{2/5}+{1/4}`; removed `[1,2,1,3,5,6]` from `MGEN.m6_ch7`; Spot-the-Mistake → `{2/5}+{1/3}` |
| P1 | `{1/2}×{3/4}` | `probes.json#mult_frac` **and** `middle.json#m7_ch` tip example | Probe → `{2/5}×{1/3}` |
| P1 | chai 2:1 with **6** water → 3 milk | `probes.json#ratio_intro` **and** `lessons.json#ratio_intro.symbols[0]` (`2:1=6:?`) | Probe → **8** cups water → 4 milk |
| P1 | LCM/GCD of **4 and 6** | `probes.json#factors_multiples` **and** `factors_multiples` lesson (jumps on 4 and 6) | Probe → 6 and 9 → 18 and 3 |
| P2 | Number-line **3/4** (`d:4,dot:3`) | probe `number_line_frac` **and** `fraction_meaning` lesson viz hop to 3/4 | Probe → `d:5,dot:2` → `{2/5}` |
| P2 | `tan 45° = ?` / `sin 30°` / `cos 60°` alone | gym (`js/tabs.js#gymQ`) **and** secondary trig practice (`js/secondary.js`) | Gym pool → cos30, sin45, cos45, tan30, tan60, cos90 |
| P2 | `7 × 6 = ?` | `probes.json#mult_tables`; gym Class 3–5 could emit the same | Gym skips exact 7×6 / 6×7 |

## 2. Near-duplicates that can still confuse kids (not auto-rewritten)

| Severity | Pair | Why it confuses | Recommended edit |
|---|---|---|---|
| P2 | `equal_share` probe (“Which chikki… EQUAL halves?”) vs junior `GEN` halves (“Which one is cut into 2 equal parts (halves)?”) in `js/junior.js` | Same idea and similar English/Hindi; different pictures | Reword junior to “Which picture shows two matching halves?” (keep probe) |
| P2 | `division` probe (48 sweets ÷ 6) vs `division` lesson methods text “6 × 8 = 48, then 48 ÷ 6 = 8” | After diagnosis, lesson walks the same numbers | Change lesson worked example to 36 ÷ 4 or 56 ÷ 7 |
| P2 | `ratio_intro` probe (chai 2:1) vs lesson hook (same chai story, 4 cups) | Same story frame; numbers now differ (8 vs 4) — acceptable | Optional: lesson hook → lemonade 3:2 to separate stories |
| P2 | `middle.json` tip still teaches `{1/2}+{1/3}` (same as add_unlike lesson) | Tip, not a scored question; reinforces lesson | Keep (classic NCERT warning) |
| P3 | Gym / junior / middle random generators can still collide on short stems (`a + b = ?`, `Write {n/d}…`) | Chance collision, not fixed text | Acceptable; already blocked the worst fixed collisions |
| P3 | `learn.json` `try` fields are en+hi pairs, not two English questions | Earlier naive scans look like duplicates | No change |

## 3. Fixes made this pass (files)

- `data/probes.json` — diversified `number_line_frac`, `add_like`, `factors_multiples`, `simplify_frac`, `add_unlike`, `mult_frac`, `ratio_intro` (en+hi kept in sync). Answers re-checked by hand.
- `js/middle.js` — `MGEN.m6_ch7` pairs; Spot-the-Mistake Class 6 fraction item.
- `js/tabs.js` — gym trig pool + skip `7×6`.
- `node tools/check.js` — **all checks passed** after edits.

## 4. Mathematical correctness noted while scanning

- **No new wrong answers** introduced; each changed probe answer verified (`5/11+3/11=8/11`, `16/24=2/3`, `2/5+1/4=13/20`, `2/5×1/3=2/15`, ratio 8→4, LCM/GCD(6,9)=18/3, number-line 2/5, Spot-the-Mistake correct path `{11/15}`).
- Prior open items still stand from pass 1 where not yet fixed in product: M-08 (any common multiple marked wrong in add_unlike symbols), M-09 (cancel-without-reason in mult_frac), M-06 historical note (factors probe now tests both LCM and GCD wording — good — but still one item).
- Spot-the-Mistake Class 10 face-card item correctly treats aces as non-face (why text is right).
- `MGEN.m6_ch7` simplify branch can still emit lesson-like fractions (e.g. multiples of 2/3) but **not** the new probe `{16/24}` (`k` only goes to 5).

## 5. Five concepts that still unblock the most children

Unchanged ranking intent from pass 1 / graph: `factors_multiples`, `simplify_frac`, `division`, `add_like`, `ratio_intro` — each now has a probe whose numbers no longer leak into its own lesson practice fill-in.
