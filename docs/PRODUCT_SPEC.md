# MathBridge product spec v0.4

Evidence and sources are in [RESEARCH.md](RESEARCH.md). This file says what we build, for whom, and in what order. The live bug and work board is [BACKLOG.md](BACKLOG.md). v0.4 (27 Nov 2026) matches what is live at https://maths.yasam.in after Cycle 1 (service worker cache `mathbridge-v5`) and records what Cycle 2 will change. v0.3 had corrected statements that the first discovery round showed to be wrong or overclaimed. Everything below marked *Built* was checked by QA in Chromium with phone emulation, not on a real phone and not with a real child.

## 1. Principles

1. **Find the gap, not the grade.** The first job is "why am I stuck?", from any class back to any earlier class.
2. **Free, light, offline.** Plain HTML, JS and SVG. Works on a cheap phone with no signal after the first visit.
3. **Private by default.** Guest mode keeps everything on the device. Accounts are optional. No tracking, no ads, nothing sold, no profiling of children. Data leaves the phone only when a parent chooses to share the weekly message or opens an NCERT link, and the app must say so plainly.
4. **Kind.** Marks and ranks never appear. Missed days are never punished. A wrong answer is information.
5. **Bilingual from day one.** English and Hindi, same data shape, more languages are a file each.
6. **One next step.** Every screen has one obvious primary action.

## 2. Who it is for

| | Student (Meera, 12, Class 7) | Parent (Sunita) | Teacher (Mr Rao, 40 students) |
|---|---|---|---|
| Wants | To stop feeling stupid at fractions | To help without knowing the maths; no surprises | To know what to teach tomorrow |
| Fears | Being laughed at; long lessons | Screen time; being sold to; her child's data | Extra work; a tool that adds forms |
| Success looks like | "I get it" in 5 minutes | One clear sentence a week | One screen that names the gap |
| Time available | 5 to 10 min | 1 min a week | 2 min before class |

## 3. Entry and navigation

First screen: **"Who is using MathBridge?"** with three big cards (Student, Parent, Teacher), then "Switch profile", "Create a profile", and "Explore with sample data". The choice is remembered and can be changed in Settings (the gear). No account is needed to start. *Reality today (live): profiles live only on this phone; there is no log in. Choosing Parent or Teacher never asks for the PIN, so nothing is locked, and the PIN note says so (it only stops an accidental tap, protects no data, has no reset). The header holds only the logo, the language button and the gear, so it fits at 320 px.*

Rules: at most four bottom tabs; tabs are ordered by priority (the most-needed first); targets are at least 44 px; the language switch is always in the header; every sheet closes with one tap.

| Role | Tab 1 (primary) | Tab 2 | Tab 3 | Tab 4 |
|---|---|---|---|---|
| Student | **Home**: one "Continue" (when there is a next step) plus a plain "Why am I stuck?" | **Stuck?**: diagnosis | **Textbook**: my class's NCERT chapters | **Stars**: constellation map |
| Parent | **This week**: plain-language report | **My child**: gap, tonight's 5 minutes, chapters started | **How to help**: five tips, FAQ | **Profile** |
| Teacher | **Class**: most common gap, who knows what | **Syllabus**: NCERT chapters to ideas | **Teach**: three methods, starter, prerequisites | **Profile** |

## 4. What each role gets

**Student.** Built (live, v0.4): first-run class (name optional) in two rows of five; Home with one big "Continue" and a plain "Why am I stuck?"; diagnosis with 12 entry points (five of them for Classes 2 to 5; a child sees topics from their class up to two classes higher, with a button for more), always ends in a "Start here" lesson or "Lesson coming soon" with the nearest lesson, a 2-minute home activity and the NCERT link, and never lowers a lit star (it marks "needs another look"); **seven lessons** with three methods each (what a fraction means, equivalent fractions, adding unlike fractions, multiplying fractions, factors and multiples, simplest form, division as sharing), with a hook that needs a guess, one footer Next that says why it is grey, and a back arrow that keeps a solved stage; a star map with readable labels; a **Textbook** tab listing the official chapters for the class (16 of 134 chapters are linked to ideas) with a sheet and the NCERT PDF link; delete saved progress in Settings; a loading line and a safe recovery screen. *Known gaps (BACKLOG):* 7 lessons for 13 live ideas (add_like and ratio_intro next, B-001); the factors lesson needs about 60 taps on a plus button (B-068); in the ribbon lessons the Check button and slider can sit under the footer (B-069, P1 until QA proves it); the result headline and first card can name different ideas (B-070); Class 3 Textbook is mostly unlinked (B-038); screens are not picture-first and there is no voice for Classes 1 to 5 (B-002); nothing has been tested with a real child (B-056).

**Parent.** Built (live): a one-sentence summary and Share first, the full message (at most four paragraphs) in a fold, in English or Hindi; sharing sends the child's first name, the gap and the minutes to WhatsApp, the screen says so, and "Share without the child's name" is offered; child progress and the single loose link in plain words; one suggested 5-minute lesson tonight; textbook chapters started; five "how to help" tips and a short FAQ.

**Teacher.** Built (live; order is the answer first, then the grid, class code last; sample data only: six made-up students and one hard-coded class code, `MB-4K7Q`, the same for every teacher): class code, the most common gap with a ready 10-minute starter, a who-knows-what view per idea, the syllabus map, and teaching notes (real-life hook, three methods, prerequisites, NCERT chapters).

## 5. Feature backlog, in priority order

**P0: make the loop work for a real child**
1. More lessons, chosen by evidence from where diagnoses land. The maths review's simulation (a model, not child data) ranks the first five: factors and multiples, simplifying fractions and division (**built, live**), then adding like fractions and ratio (Cycle 2; ratio first needs a probe and status live; Class 8 placement and edges are done). Then percentage (after decimals) and linear equations (after basic equations). New lessons must not need long stepper work (B-068) or open on a different topic's picture (B-072).
2. A short "how am I doing" check at the end of each lesson (mastery with a decay, not a score).
3. Daily five-minute review of what was learnt (spaced review across earlier ideas, as Math Academy does).
4. Picture-first screens for Classes 1 to 5 (step 1 in Cycle 2: early home, picture-only questions; **voice waits for an owner decision and a test with five children**). Done already: a Class 2 or 3 child no longer sees Class 6 to 8 content.
5. Teacher review of the chapter-to-idea links and the Hindi text. (The 3 wrong or partly wrong links were fixed in Cycle 1; 16 chapters are now linked, two marked unsure. A human teacher still has to sign off, B-006, and read the Hindi, B-079. The Hindi was written by an AI editor and is not yet reviewed by a native speaker.)

**P1: make it stick**
6. Gentle "days practised" count and a weekly goal that never punishes a miss.
7. Real accounts (section 6), saved progress across phones, the parent message sent automatically.
8. Class codes with real class data for teachers.
9. Hindi (and one more language) chapter titles from the Hindi NCERT books.
10. Printable one-page worksheets for classrooms with no devices.

**P2: grow**
11. Doubt box answered by a teacher volunteer.
12. Career paths ("where this maths leads") from the brief.
13. Lesson authoring tool so teachers can add concepts as JSON.

**Deliberately not building:** leaderboards, hearts or lives, streak loss, ads, third-party trackers, selling data, push notifications to children.

## 6. Accounts and login (design; the prototype is local-only)

- **Guest** (default): our server receives nothing from inside the app. Data leaves the phone only if the parent shares the weekly message (for example on WhatsApp) or opens an NCERT PDF. No consent is needed because we hold no data.
- **Parent or teacher**: Google or an email one-time code. Google runs as a server-side redirect so our pages load no third-party script.
- **Child**: never gets credentials. A **profile under a parent** (avatar and 4-digit PIN) or a **class code** from a teacher.
- **Consent**: a parent confirms they are an adult and agrees once per child, with a way to see and delete the data. Legal review is needed to choose the verification method for the DPDP Rules before launch.
- **Stack**: PocketBase (open source, one binary) on the VM, behind Caddy. Collections: `users` (parent or teacher), `children` (name, class, parent), `progress` (child, concept, level, date), `classes` (teacher, code), `memberships` (child, class, consent).
- **Needed from the owner to start:** a Google Cloud OAuth client (ID and secret) for `https://maths.yasam.in`, and a mail sender for one-time codes. I have not asked for either yet.
- **Prototype today (live):** the sign-up and switch-profile screens make profiles saved only in this browser, with Google and email shown as "soon". The PIN is **not** a lock: Parent and Teacher open without it, switching profile only changes which profile is current, and the PIN note says so in plain words. The "I am an adult" box is a statement, not consent. "Delete saved progress and profiles" is in Settings and on the Profile page and works across open tabs; it leaves the public app files in the offline cache, and says so. The data that can leave the phone is described in `docs/PRIVACY.md`. Not live yet: HSTS (waiting for the owner, B-033); a contact address on the privacy page (B-055).

## 7. Success measures (no per-child tracking without consent)

- **Gaps closed per week**: ideas moving from "needs a light" to "glowing", measured on-device and shared only as anonymous totals if a parent opts in.
- **Week-4 return** of children who finished a first lesson.
- **Parent message opened or shared.**
- **Teacher: gaps named per class per month.**
- Qualitative first: sit with five real children and watch where they stop.

## 8. Roadmap

1. **Done:** role gate, textbook map, parent and teacher areas, local profiles, 134 NCERT chapter titles checked against the Contents pages.
2. **Cycle 1 (shipped 27 Nov 2026):** header fits at 320 px; lesson footer, locked Next and guess-first hook; diagnosis double-tap guard, no lost stars, no dead end; honest privacy wording and working delete; class-band filter and five entry points for Classes 2 to 5; three new lessons (factors and multiples, simplest form, division); corrected NCERT links and class levels; Hindi polish (AI, not native-reviewed); contrast, tap-size and focus fixes. 40 of 67 rows closed. Two P1s were accepted open by the owner for the release: B-001 (two lessons missing) and B-002 (not picture-first).
3. **Cycle 2 (planned, see BACKLOG "Cycle 2 plan"):** first the child-facing P1s found by the second walk-through (60-tap stepper B-068, Check under the footer B-069, result headline mismatch B-070); then the lessons add_like and ratio_intro (B-001); then step 1 of picture-first for Classes 1 to 5, no voice (B-002); then the P2 list (wording, "meanwhile" lesson, Class 7 child sees Class 4 first, praise that is true, Class 3 Textbook). Release only with no open P1 except as the owner decides.
4. **Cycle 3 (needs the owner):** a test with five real children and one low-end Android (B-056); voice clips for Classes 1 to 5 if chosen; the mastery check at the end of a lesson; decimals and basic equations before the percentage and equations lessons (B-057).
5. **After legal advice:** PocketBase accounts with email codes (Google later), saved progress across phones, real class data and class codes (B-004, B-005), spaced daily review.
6. **Later:** printable worksheets, a second language, Hindi chapter titles from the Hindi books (B-054).

## 9. Open questions for the owner

1. Which year should the demo child be, and do we keep "Aarav, Class 7" as sample data? (Recommended: keep, but show it only on the demo profile.)
2. Who reviews the Hindi, and who reviews the chapter-to-idea links (a maths teacher)?
3. Are we comfortable launching accounts only after legal advice on the DPDP consent step? (Current plan: yes, guest-only until then.)
4. Google Cloud OAuth client and a mail sender: who owns them (needs your Google and email accounts)?
5. Should the landing page lead with the diagnosis, or with the free and offline promise?
6. The full decision list with options and recommendations is in [BACKLOG.md](BACKLOG.md), "Needs the owner": the release rule for B-002, voice for Classes 1 to 5, legal advice on consent, a Hindi and maths reviewer, a privacy contact address, the sample class code, HSTS, real children and phones, damaged NCERT files, and Google and email accounts. Settled: what to show a child with no lesson (shipped) and lessons before accounts.
