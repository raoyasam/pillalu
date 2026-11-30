# Language report: Cycle 1, Round B

Author: `localization-editor` (an AI editor). Date: 2026-11-26.

**Read this first: I am an AI, not a native Hindi speaker or a teacher.** I know standard NCERT Hindi maths words from memory, but I could not open the Hindi NCERT books. Nothing here is a native review. **A native Hindi-speaking maths teacher must read all of it before real children use it.** The list for that person is in section 5.

## 1. What I did

Read: `docs/TEAM.md`, `docs/BACKLOG.md`, `ux.md`, `kid.md`, `maths.md` (M-22), `data/ui.json`, and every `{en, hi}` pair in `lessons.json`, `probes.json`, `graph.json`.

Edited values only (no keys, code or CSS). A backup of the files before my edits is in the scratchpad (`.../scratchpad/lang/data_backup/`).

| File | Hindi values | Hindi changed | English changed |
|---|---|---|---|
| `data/ui.json` | 362 | 66 | 1 (`stuck.intro`, simpler) |
| `data/lessons.json` | 260 | 45 | 2 (division item 3 now asks its question; simplify_frac touch prompt shortened) |
| `data/probes.json` | 18 | 3 | 1 (factors probe, shorter sentences) |
| `data/graph.json` | 54 | 21 | 0 |

Checks run after each batch: `node tools/check.js` passes. I also ran my own script that compares the `{...}` placeholders, `[p]`-style tokens and `<b>`, `&nbsp;` tags of `en` and `hi` for every pair in the four files: 0 differences. The only Latin letters left in Hindi values are names and acronyms: NCERT, WhatsApp, Google, MathBridge, PDF, PIN.

## 2. Terms settled (and how sure I am)

| English | Hindi now | Was | Confidence |
|---|---|---|---|
| common (multiple / factor / bottom) | **उभयनिष्ठ** | साझा (new lessons), उभयनिष्ठ (add_unlike) | medium. I believe NCERT Hindi uses उभयनिष्ठ (class 8 factorisation uses उभयनिष्ठ गुणनखंड); class 6 books may say सार्व. The lesson note now explains it in plain words ("दोनों में आने वाला") |
| smallest common multiple / biggest common factor | सबसे छोटा उभयनिष्ठ गुणज / सबसे बड़ा उभयनिष्ठ गुणनखंड | साझा | medium. I did NOT use लघुत्तम समापवर्त्य / महत्तम समापवर्तक (ल.स./म.स.): too heavy for this age; a teacher may want them added in brackets |
| multiple, factor | गुणज, गुणनखंड | same | high |
| counters | गोटियाँ | same | medium (spoken and class 1-2 usage; I am not sure the Hindi NCERT book uses it) |
| division | भाग (noun), भाग देना (verb), "पूरा-पूरा भाग देना" for "divides with nothing left" | same | high for भाग; medium for the "पूरा-पूरा" phrase (child speech, not textbook) |
| equivalent fractions | **बराबर (समतुल्य) भिन्न**; chip "बराबर भिन्न" | समतुल्य भिन्न (बराबर भिन्न) | low-medium. The scholar remembers तुल्य भिन्न in the books; I kept समतुल्य because the project lists it, and put the child word first. A teacher must pick |
| improper fraction | **अनुचित भिन्न** | अपूर्ण भिन्न | medium-high (maths scholar and I agree from memory; the books are not checked) |
| mixed fraction | मिश्रित भिन्न | same | high |
| simplest form / simplify | सरलतम रूप / सरल करना | new | high |
| multiplication table | पहाड़ा (पहाड़े) | same | high for children; the book may say सारणी |
| one-third, one-fifth | एक-तिहाई भाग, पाँचवाँ भाग | तिहाई, पंचमांश (mixed) | medium |
| numerator / denominator | अंश / हर; children's words ऊपर की संख्या / नीचे की संख्या | same | high |
| step | कदम (also क़दम removed) | mixed | high |
| ribbon | रिबन everywhere | फीता in one help text | high |

Spelling made consistent: कदम, तरीका, गलत, गलती, कानून (no dot under the letter), and "इस्तेमाल" instead of "उपयोग".

## 3. Main fixes

**Wrong or clumsy Hindi**
- `home.sub`: "गणित एक कड़ी है" said maths is a link. Now "गणित एक ज़ंजीर है। उसकी एक कड़ी ढीली हो तो ..." (chain, one link).
- **The grammar slip kid F22** ("... का जोड़ के लिए"). Cause: a concept name that ends "का जोड़" is put in front of a word like के लिए, से, पर, में, which is grammatical only if the noun changes. I cannot change names in code, so I rewrote every sentence that put a name in front of such a word: the name now sits after a colon, in quotes, or at the end (`diag.walking`, `res.explain`, `res.same`, `res.short`, `diag.soonWhy`, `pchild.gapText`, `rep.stuck`, `rep.working`, `rep.stuckSame`, `par.sum.gap`, `par.sum.same`, `tclass.commonText`). Also removed verbs that must agree with the name's gender (for example "चमक रहा है" after a feminine name): `fin.shining`, `fin.glowing` now say '"{name}" का तारा ...'.
- "Total" was left in English in two Hindi texts (`w.colourTotal`, and the hint in `factors_multiples`/`add_unlike`); now "कुल वाली पट्टी".
- "शॉर्टकट" in mult_frac method 3 is now "छोटा रास्ता"; that method is named "लिखो और सरल करो" (was "संख्याएँ और सरल करना", which read as "numbers", not "symbols"). Medium confidence.
- "12 ÷ 4 = हर थाली में 3 लड्डू" is now "12 ÷ 4 = 3, यानी हर थाली में 3 लड्डू".
- `w.cutEach` printed "1 भागों" in the simplify lesson: now "{k} भाग में" (correct for 1, colloquial for 2 and more).
- Gender: parent texts that said "अटका है", "कर रहा है" about a child of unknown sex now use neutral forms ("{name} को जहाँ मुश्किल आई", "अगला विचार है", "ज़िम्मेदारी मेरी है" instead of "सँभालूँगा/सँभालूँगी").
- Parent screens used child register ("भेजो", "कॉपी करो"); now "भेजें", "कॉपी करें". The graph tips (all addressed to a parent) were mixed ("आप ... बोलो"); now all polite.
- "अभिभावक ... सहमति" and "अनुमति" mixed; now अनुमति everywhere.
- `signup.adult`, `signup.demoNote`: removed "साइन-इन", "लॉन्च" jargon where possible; consent line is now gender-neutral.
- `res.explain`: the "wobbly" idea now follows the chain picture ("ढीला").
- `add_unlike.hook.reveal`: "{2/5} सही नहीं हो सकता" disagreed with the feminine "भिन्न"; now "उत्तर {2/5} नहीं हो सकता".
- Tab label "कैसे मदद करें" is now "मदद" (UX-17).
- NCERT, PIN, WhatsApp stay Latin (names). "ड्राफ़्ट" and "प्रोटोटाइप" stay as loan words.

**Reading level**: split long sentences in the factors hook, simplify hook and the probe for factors; one idea per sentence. `tclass`, `tteach` "starter" is now "शुरुआती गतिविधि".

**New lessons**: whole Hindi of factors_multiples, simplify_frac, division read and polished (hook, prompts, hints, fill items, notes, three methods and captions, symbol steps). One gap found: division fill item 3 ("14 laddoos, 4 per box, 3 boxes full") never asked a question. I added "कितने लड्डू बच गए?" and the English "How many laddoos are left over?". Please tell the maths-scholar.

**Tone**: no marks or ranks anywhere; "शाबाश!" in `res.allDone` is the only praise word and is about effort, not score. I softened "और कोई बात नहीं" in `rep.noTime`.

## 4. Fit at 320 px (Playwright, Chromium, Hindi, 320 x 640 and 320 x 740)

Checked: welcome, sign-up (two states), login, student home, Settings sheet, Stuck, diagnosis result, textbook, star map, parent (this week, child, help, profile), teacher (class, syllabus, teach, profile), and every stage of lessons factors_multiples, simplify_frac, division, add_unlike, mult_frac, fraction_meaning, equiv_frac (the symbol-fill stage item by item, so the longest labels were seen). Script: `.../scratchpad/lang/fit.py` and `fit2.py`; screenshots in `.../scratchpad/lang/shots/` (sheets `sheetA.png` to `sheetF.png`).

- No page overflow, no off-screen or clipped button, chip or label. Method chips ("ऊपर-नीचे को भाग दो", "टुकड़ों के समूह बनाओ") wrap to two lines inside the chip. The longest fill label ("सबसे बड़ा उभयनिष्ठ गुणनखंड") fits on one line.
- **One real fit bug, not fixable with words:** parent screen at 320 px, the Copy button ("कॉपी करें") shares a row with the "बच्चे के नाम के बिना शेयर करें" link and is squeezed to about 29 px of text width, so it wraps by letter ("कॉ / पी / करें"). The old text "टेक्स्ट कॉपी करो" would do the same. Needs CSS (for example `flex: none` and a minimum width on that button, or let the link wrap under it). For the `ux-designer`; under B-003 support. I made the label as short as is still clear.
- A few buttons (home "continue" card, role cards on the welcome screen, the home idea list) grow to 110 to 126 px high in Hindi because the long concept name wraps. They are readable and not clipped.

Not tested: 360, 390 and 768 px in this round (only the 360 run of the generic screens before my last edits), 200 % text, real Android Devanagari rendering, any screen I did not open (for example the Stuck question screens in full, quiz feedback states).

## 5. For the native Hindi-speaking teacher to review

Please check, in this order:

1. **Gender of "मैं क्यों अटका हूँ?"** (`home.stuckTitle`, `stuck.title`, `sheet.why`, `book.stuck`, `tab.stuck` "अटके?", and the quotes of it in `par.sum.nodiag`, `pchild.gapNone`, `stuck.orMap`). It is the masculine form, so a girl reads herself as a boy. I did not change it because it is quoted in many places and I cannot judge a neutral wording ("मुझे क्यों नहीं आ रहा?" is my guess). Highest-value question for the teacher.
2. **Maths terms**, table in section 2: उभयनिष्ठ versus सार्व; समतुल्य versus तुल्य; अनुचित versus another name for improper fractions; गोटियाँ; "पूरा-पूरा भाग देना"; एक-तिहाई, पाँचवाँ भाग; "अंश / हर" next to "ऊपर / नीचे की संख्या".
3. The word **विचार** for "idea / concept" (used about 25 times: "इस अध्याय के विचार", "सीखा हुआ विचार"). It may sound odd for a child; "बात" or "टॉपिक" or "अवधारणा" are the alternatives.
4. **Register**: tum for the child, aap for adults. Is "तुम" right for the target families? Do the "कूदो", "बोलो", "ढूँढो" forms sound kind?
5. The chain picture: "ज़ंजीर", "कड़ी", "ढीली कड़ी", "डगमगाने" (home), and the star words "रोशनी चाहिए", "जगमगा रहा", "चमक रहा". Do they sound natural, and is "रोशनी चाहिए" understood by a teacher reading the class grid?
6. **Privacy and PIN texts** (B-018 to B-020): `signup.pinNote`, `signup.adult`, `welcome.noAcct`, `account.priv`, `phelp.a3`, `par.priv`, `par.shareNote`, `set.dataNote`. They must be plain and honest, never scary. Please read each one aloud as a parent would.
7. Names of ideas: "बराबर (समतुल्य) भिन्न", "भाग (बराबर बाँटना)", "अलग-अलग हर वाली भिन्नों का जोड़", "भिन्न की भिन्न" (title of the multiply lesson), "लिखो और सरल करो".
8. New lessons: hook stories (can "सहेली" be "दोस्त"?), "कतार" for rows (NCERT may say पंक्ति), "कंगन", "छलाँग / कूदो", "उतरते हो" for "land on", "तुम 4, 8, 12 ... पर उतरते हो".
9. Mixed words I left: "प्रोटोटाइप", "ड्राफ़्ट", "टैप", "स्लाइडर", "टाइमर", "रैंक", "ऐप", "डेटा", "PIN". Keep or change?
10. Spellings: हिंदी (ui) and हिन्दी (the language button); nuqta use (ज़्यादा, फ़ोन, मुफ़्त, ख़त्म versus खत्म).

## 6. Confidence by area

| Area | Confidence | Why |
|---|---|---|
| Completeness (en and hi present, placeholders, no stray English) | **high** | scripted check on all four files; `tools/check.js` passes |
| Grammar of the sentences with names, placeholders | high | I removed the structural cause; I could not test every name in every sentence on screen |
| Maths terms | **medium** | from memory, books not opened |
| Natural spoken Hindi, register, tone | **medium** | I write careful Hindi, but I cannot hear it as a child |
| Reading level (Class 3) | medium | sentences are short; no reading test with children |
| New three lessons | medium | wording checked against the English and the maths; not read by a teacher |
| Fit at 320 px | medium-high | tested in Chromium, not on a real phone; one CSS issue found |
| Privacy and PIN wording | medium | plain and honest, but it needs a native ear and a legal reading (owner decision) |

## 7. Handoffs and open items

- **ux-designer / frontend-developer:** the 320 px Copy button on the parent screen (section 4). Also `w.cutEach` has no singular variant like `w.cutInto1`; I made the Hindi safe for k = 1, so no new key is needed.
- **release-manager:** the data files changed after the service-worker cache name was bumped, so the cache name must be bumped again before deploy (I did not touch `sw.js`).
- **maths-scholar:** division fill item 3 now asks "How many laddoos are left over?"; `add_unlike` hook still says Diwali diya (B-065, not mine) and its Hindi follows the English.
- **qa-tester:** the existing `tools/e2e.py` lesson checks currently fail for me on both the live project and an untouched copy (the opening step now needs a guess before Next, and `solve_cutbars` taps no longer land). It is not caused by wording: the same failures occur with the data from before my edits (one earlier run of that untouched copy did pass, so the suite may also be flaky). They need QA's updated tests.
- **B-054** (NCERT chapter and book titles in Hindi) stays open: needs the Hindi books. Hindi mode still shows "Ganita Prakash, Grade 7, Part I" and similar English titles.
- Backlog: B-003 set to `fixed, needs verify` (only the Status text); B-001, B-018, B-020, B-027, B-050, B-051 got a one-line note that the Hindi was polished. Nothing was deployed.

## Round 2 (26 Nov, small pass, Hindi values only)

Again an AI editor: a native Hindi-speaking teacher must still review all of this before real use.

**Changed (`data/lessons.json`)**
- `equiv_frac` symbol hints 1 to 3 and `mult_frac` symbol hints 1 to 3 (now nudge questions): "ऊपर वाली संख्या के साथ क्या होना चाहिए?" became "तो ऊपर की संख्या का क्या करना होगा?" (and the same for नीचे); "दोहरे रंगे खाने" became "दोनों रंगों वाले खाने"; the product hint says "गुणा करने से वह मिलता है"; the common-factor hint now says "दोनों को पूरा-पूरा भाग देती है" (same phrase as in the division lesson). Terms kept: भाग, गुणा, पंक्तियाँ. The two draw hints (आड़ा/खड़ा) were not changed.
- `simplify_frac` hook: "बराबर!" alone was unclear, so the story now says "आशा ने 2 में से 1 टुकड़ा खाया। दोनों ने बराबर खाया!". The question "...कौन-सी भिन्न कहती है?" read as if a fraction speaks; now "{3/6} के बराबर, सबसे छोटी संख्याओं वाली भिन्न कौन-सी है?". Reveal: "सब" became "तीनों". Placeholders `{3/6}`, `{2/4}`, `{1/2}` intact; no English left.

**`data/ui.json`** (round 2 parent-report merge and ladder keys: `par.sum.*`, `par.full`, `par.sendIn`, `par.shareAnon`, `rep.*`, `res.short`, `res.looseLink`, `res.review`, `res.details`, `res.soon*`, `res.pathSub`): read, all fine. One change: `par.sum.nodiag` said "इस हफ़्ते"; now "इस सप्ताह" like the rest of the parent text. Medium confidence that the ladder wording "ऊपर से शुरू करो और नीचे की ओर" matches the "पुल" picture; teacher to judge.

**Checks:** `node tools/check.js` passes. Playwright, Hindi, 320 x 640 and 320 x 740: simplify_frac hook shows story, question and all three fraction answers above the footer; no overflow or clipped element (screenshot `.../scratchpad/lang/shots/r2_simplify_hook_320x640.png`). Not tested: the six new hints on screen at 320 px (they are plain wrapping text), 360 px and wider, real device.

**Confidence:** wording medium; completeness and placeholders high. Backups before this round: `.../scratchpad/lessons.r2lang.bak`, `ui.r2lang.bak`. Nothing deployed; `sw.js` cache name needs a bump by the release-manager because data changed.
