# Kid-tester report, round 1 (first discovery pass)

Date: 2026-11-26. Build: local `http://localhost:8080` (live `https://maths.yasam.in` loaded and looked the same on the first screens; not used further). Phone size 360 x 640, touch on, Chromium (Playwright). Also a quick look at 320 px.

**Honest limits.** This is a simulation. I am a program pretending to be Aarav (8, Class 3) and Meera (12, Class 7). I clicked and dragged with a script; I do not read slowly, get bored, or get scared. Everything below is what a script that follows a child's likely path could see. Real children must still be tested (see "Not tested").

Screenshots: `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/kid/` (called `K/` below). Files are named `aarav_NN_label.png` or `meera_NN_label.png`.

## Summary of ratings

| Lesson | Who | Finished? | Again tomorrow? |
|---|---|---|---|
| 1 What is a fraction? (Class 4) | Aarav-8 | Yes, with 4 stumbles (F1, F2, F3, F6) | Aarav: yes for the pictures, no for the 12 "Next step" taps. |
| 2 Same amount, different pieces (Class 5) | Meera-12 | Yes | Probably yes. The slider that shows 3/4 = 9/12 is the best moment in the app. |
| 3 Adding unlike fractions (Class 6) | Meera-12 | Yes | Yes, the "cut both ribbons into 6" moment is a real "aha". Red crosses at the start hurt (F8). |
| 4 A fraction of a fraction (Class 7) | Meera-12 (Aarav tried the first two steps) | Yes | Maybe. The drawing is fun, but the controls do not fit on one screen (F5). |

Each lesson took me about 35 to 45 taps. At about 8 seconds a tap for a child, that is 5 to 6 minutes, right at Meera's limit and past it for Aarav. The "3 ways" step alone is 10 to 12 taps of "Next step".

## Findings

### P1 (a child would quit or get stuck)

**F1. The main button is hidden under the footer, again and again.**
Child's voice: "It says tap the big button but I do not see a big button. Next is grey. Is it broken?"
Plain terms: a fixed footer bar (Back, Next) sits on top of the page content. In many lesson steps the real action button ("Check", "Next task", "Next step", "Next way") starts at y ~ 570 to 720 and is half or fully covered by the footer. The footer's own "Next" is grey (disabled), so the child sees only a dead button. Nothing says "scroll down".
Seen at: lesson 1 step 3 after a right answer ("Yes! 3/5" shows, "Next task" is hidden; `K/aarav_01_l1_s3_right.png`), lesson 1 step 5 ("Tap the big button" but the big button is behind the footer; `K/aarav_01_l1_s5.png`), lesson 2 step 3 ("Check" covered; `K/meera_01_l2_s3.png`), lesson 3 step 3 (Check is 3 screens down), lesson 4 step 3 (Check at y 853).
Fix: give the content bottom padding equal to the footer height, scroll the new action button into view when it appears (after "Yes!" or a hint), and when the footer Next is disabled show one line above it saying why ("Colour the bar first"). Or merge the in-page button and the footer button into one.

**F2. The footer "Next" is silently locked.**
Child's voice: "I tapped Next and nothing happened."
Plain terms: in the "Touch it" steps Next stays grey until a hidden rule is met (at least 4 different actions, and "Cut unevenly" must be used in lesson 1; at least some sliders in lesson 2). The child is never told the rule. Lesson 1 step 2 is the worst: after colouring and sliding, Next is still grey because the child did not press "Cut unevenly", which was only mentioned as "Try 'Cut unevenly' too!" (`K/aarav_02_l1_s2_unlocked.png`, `K/aarav_01_l1_s2_tap_disabled.png`). It unlocks without any sound, sparkle or message, so the child also does not notice when it opens.
Fix: a progress line ("2 of 4 tries"), say the missing action by name, light the button with a small pulse when it unlocks, or never lock "Touch it" steps (play is the point).

**F3. A Class 3 child is sent into a dead end by the diagnosis.**
Child's voice (Aarav): "It says 'Found the loose link!' and 'Start here', but there is nothing to start."
Plain terms: with "I'm not sure" on every question the loose link is "Sharing equally (Class 3)" with a "Start here" tag, but the only other tag is a grey "Lesson in the full app", which is not a button (`K/aarav_08_diag_result.png`). Of the 13 ideas only 4 have lessons; the two bottom Class 3 ideas (Sharing equally, Tables) and Division have none. Meera's gap landed on "Division as sharing", also with no lesson (`K/meera_04_diag_flow_3.png`). So the app's main promise ("find the gap") ends with "go and read the PDF". The tag "Lesson in the full app" also sounds as if there is a different app.
Fix: until a lesson exists, say plainly "Lesson coming soon" and give the child one real next thing (the nearest lesson that exists, or a 2-minute "try it yourself" activity), and make "Start here" appear only on a card that can start. Reword the tag.

**F4. A star the child earned disappears after the diagnosis.**
Child's voice: "I lit a star. Then I did 'Why am I stuck' and my star is gone."
Plain terms: after Aarav finished lesson 1 the home screen said "1 of 13 stars lit". After he did the diagnosis answering "I'm not sure" the same idea (`fraction_meaning`) is back to level 1 and home says "0 of 13 stars lit"; the home then offers "Continue: What a fraction means" and restarts lesson 1 (`K/aarav_01_en_home_after_diag.png`, local storage showed `fraction_meaning` level 1 with the diagnosis timestamp). The spec says "A wrong answer is information" and "Kind". A lost star is a punishment.
Fix: a diagnosis should never lower a star the child has lit by a lesson; keep the higher level and note "needs another look" separately. (Maths-scholar and frontend should decide the rule.)

**F5. Lesson 4 "Touch it" and "Draw it" do not fit on a 360 x 640 screen.**
Child's voice: "I coloured it but now I cannot see the button, and the text, and the slider. I keep scrolling up and down."
Plain terms: the mode buttons ("Colour across", "Colour down") are at y 284, the grid at y 336 to 631, the sliders at y 666 to 760, the result text (the whole point) at y ~ 800, the Check button at y 853. To switch from "across" to "down" the child must scroll up, then scroll down again to the grid (`K/meera_02_l4_down.png`). The "double coloured" result line sits below the fold. Also, if the child drags slightly off the grid, the page text gets selected and turns blue (`K/meera_03_l4_s2_down.png`).
Fix: smaller grid (about 200 px), put the two mode buttons and the sliders in one compact row, the result line directly under the grid, Check pinned; `user-select: none` on the lesson area.

**F6. For a child who cannot yet read well, the question is below the picture and the page does not look scrollable.**
Child's voice (Aarav): "There is a picture and a big blue Next. I tap Next."
Plain terms: lesson step 1 opens with a big picture and the story text; the actual question ("Is that a fair share?") and the answer buttons are below the fold, and the footer "Next" is not disabled here, so the child can skip every question by tapping Next five times (it works; the hook never needs an answer) (`K/aarav_01_l1_s1.png`). A child who skips misses the "guess first" idea, and the closing "Remember your guess?" card then has nothing to show.
Fix: show the answers with the picture (smaller picture), or disable Next until a guess is made, with the one-line reason.

### P2 (confusing, wordy, or unkind in small ways)

**F7. "Nice guess!" for every answer.** Meera picks "Ravi" and Aarav picks "Fair": both get "Nice guess! We will test it in a minute." (`K/aarav_01_l1_s1_wrong.png`). It is kind and it is clear that it is a guess, but both buttons look identical after the tap (one turns lilac) and a 12-year-old may read it as patronising. Consider "Thanks, let us test it" and keep the guess visible.

**F8. Red crosses before the child has done anything.** Lesson 3 step 2 and step 3 start with two red lines "1/2 can't be cut evenly into 1 pieces" (also "1 pieces", wrong grammar) (`K/meera_03_l3_s2.png`). Meera hates feeling stupid; a red cross on a screen she has not touched feels like failure. Start with neutral text and show a cross or tick only after she moves the slider. Also: lesson 3 "Check" with nothing done gives a hint that tells the answer ("Look for a number with a tick on both ribbons") which is good, but "Write it" step 1 of lesson 1 with an empty Check says "Top = coloured pieces (3). Bottom = all the equal pieces (8)", giving the answer on the first wrong tap. Fine for Aarav, but a first hint should nudge, not give.

**F9. Two "Next" buttons on one screen.** In "Draw it" and "Write it" there is an in-page "Next task ›" / "Next step ›" and a footer "Next ›". The child does not know which to press (see F1). Use one naming scheme, or one button.

**F10. Settings is a sun icon.** The top right icon looks like a sun (brightness or dark mode) but opens Settings (`K/meera_01_settings.png`). A child will not look for Settings there. Use a gear, and put "dark mode" inside it if it exists.

**F11. The class chips are cut off.** The "Which class are you in?" row shows 1 to 6; 7 to 10 are off screen. The half-cut "6" hints at scrolling and a touch swipe works (`K/meera_01_chips_after_touch_swipe.png`), but Meera at 12 may think the app stops at Class 6. Wrap into two rows (1 to 5, 6 to 10).

**F12. "Start" is grey with no reason.** A new child sees a grey Start button before choosing a class (the name is optional, the class is not). Say "Pick your class" under the grey button. Hindi and English both.

**F13. Class 3 child sees Class 6 to 8 words everywhere.** "Why am I stuck?" lists only Class 6 and 7 topics for a Class 3 child: "Simplest form of a fraction", "Multiplying fractions" (`K/aarav_01_stuck1.png`). The first question of the diagnosis for Aarav is "smallest number that is a multiple of both 4 and 6" (Class 5 to 6). The star map has "Mixed numbers", "Simplify", "Equations with fractions". Aarav cannot know what to pick. Show the menu for his class and the two classes above it, with pictures, and begin the walk-back with the simplest question.

**F14. Words a child does not know.** "Simplify" (lesson 4, "Now simplify 6/12"), "Walking back from", "bridge", "loose link" (good, keep), "Factors & multiples", "Number line" (OK), "NCERT", "Ganita Prakash", "Ch 8". The "Where it is in NCERT" panel (older books, "draft refs", "verified") and the textbook footer "Mapping check: text scan: multiply 33, divide 46, reciprocal 13." are for adults. Hide behind a "For parents and teachers" fold.

**F15. Results page is very long.** The diagnosis result is about 2100 px tall (8 cards) for Aarav. A child sees the first card then must scroll through "Class 2 Joyful Mathematics Ch 8" text. Show only "Start here" and the next card; fold the rest under "See the whole bridge". All "Open PDF" links are 15 px high (below the 44 px target) (`K/aarav_08_diag_result.png`).

**F16. Result stars look like achievements.** On the bridge every idea has an orange filled star, including ones the child has never touched (`K/aarav_02_diag_res_scroll1.png`). A filled star usually means "done". Use an outlined star for "not yet".

**F17. Home hint "Prototype: demo data for Aarav is stored only on this phone" appears for Meera.** Also in Hindi: "प्रोटोटाइप: आरव का डेमो डेटा" while the name on screen is Meera. Children will wonder who Aarav is. Show it only on the demo profile.

**F18. A "soon" topic still starts a quiz.** Class 7 Meera taps "Ratio" (marked "soon") and gets "Which fraction is equal to 2/3?" (`K/meera_01_ratio_soon.png`). The menu says "Preview: only the fractions part is checked", but the question itself gives no hint why. Add one line at the top: "Ratio needs fractions, so we check fractions first".

**F19. After the star, the "Remember your guess?" card can look garbled.** Lesson 3: "You guessed: 2/5 m / 5/6 m. 2/5 can't be right: it is smaller than 1/2 alone ..." (`K/meera_17_l3_done.png`). Two answer options run into one sentence and it looks as if she picked both. Show "You guessed 2/5 m. The answer is 5/6 m." on separate lines.

**F20. Leaving a lesson with the X loses the place with no warning.** X goes straight to Home; coming back starts step 1 again. Aarav might press it by accident (it is next to the progress bar). A "Save my place" or at least "Leave? Your star is not lit yet" is kinder.

**F21. 320 px wide phones: the header overflows.** At 320 px the page scrolls sideways by 32 px and the Settings button is cut off the right edge (`K/l320_02_home.png`). 360 px is fine.

**F22. Chapter names are English in Hindi mode.** Hindi Textbook tab shows "What's in a Name?", "Toy Joy" and book titles like "Joyful Mathematics, Class 2" in English. Translate or romanise from the Hindi NCERT books (backlog item 9). Also a Hindi grammar slip in the result: "अलग-अलग हर वाली भिन्नों का जोड़ के लिए" should read "... के जोड़ के लिए" (localization-editor to check).

**F23. Textbook tab is nearly empty for Class 3.** 13 of 14 chapters say "We have not linked this chapter to our ideas yet." For Aarav the tab looks broken (`K/aarav_01_tb_ch2.png`). Hide unlinked chapters behind "Other chapters" or give each at least an "Open PDF" and a plain "No lesson yet" label. Class 7 has only 2 linked chapters.

### P3 (ideas)

- A sound or small vibration when Next unlocks (a vibration is already in the code for correct answers).
- A one-tap "read this to me" button on every screen for Classes 1 to 3 (spec item 4).
- After "Light my star" offer one tap: "Try the next one" (the star page offers "See my stars" and "Home" but its buttons are partly covered by the tab bar at y 567; scroll was needed, `K/aarav_01_l1_done.png`).
- "Roti circle" label "3/4" overlaps the circle edge (`K/aarav_03_l1_s5_m1_2.png`); small.
- 12 taps of "Next step" in the "3 ways" step: allow "Show me all" and still let the child replay.

## Per-screen notes (child's voice, then plain terms)

**1. Welcome ("Who is using MathBridge?").** "Three big pictures. I tap the school bag, that is me." Worked at once; big targets; calm colours. "Log in", "Create an account" and "Explore with sample data" are below the fold and a child would ignore them, which is right. Plain: header shows "MathBridge" twice on this screen (logo and heading); harmless. (`K/a01_first.png`)

**2. Set-up card ("Let us set you up").** "I type Aarav. Where is my class? I see 1 to 6 ... I tap 3. Start is blue now." Stumble: F11, F12. The Namaste card under the form is read first and is a wall of text for an 8-year-old.

**3. Home.** "Namaste, Aarav!" and a big red "Why am I stuck?" card: clear, one next step, exactly as the spec says. A list of four lessons follows with stars. After the diagnosis a "Your bridge" row of chips appears: tapping a chip does nothing (looks tappable). After lesson 1 the home did not suggest lesson 2 (no "Continue" until a diagnosis exists).

**4. Why am I stuck?** "It asks me what is hard. I do not know what 'simplest form' is." Questions use rupees, chikki, sweets, Kamla's field: lovely. "No marks and no timer" is reassuring. After a wrong answer there is no message, and the next question changes topic with only a small tag, which can feel like an unexplained trick. Positive tags ("tick Equivalent fractions") are good. See F3, F13, F15, F16.

**5. Lesson 1 (Aarav).** Chikki picture good. Step 2 slider/bars: the "Cut unevenly" idea is excellent; message "A fraction needs EQUAL parts" is perfect. Step 3 hint for an empty Check: "Cut the ribbon into 5 pieces" is kind and specific. Step 4: "Top" and "Bottom" are child words (no "numerator"), good. Step 5 (roti, number line, laddoos) is the best-looking part. Step 6 pick and the star ceremony: "You lit a star!" with a big gold star and the card "Remember your guess?" is lovely.

**6. Lesson 2 (Meera).** Hook (Asha vs Ravi) is a real argument children have: good. Slider showing 3/4 = 9/12 with a dashed line: very clear. "Multiply top and bottom by the same number" with the 3/3 = 1 explanation: she would get it. Next unlocks silently (F2). 

**7. Lesson 3 (Meera).** Ribbon-for-the-diya story: good. Red crosses at the start: F8. The "6 pieces" moment with ticks, then the sum 3/6 + 2/6 = 5/6 appearing on its own: the best explanation in the app. "Check" three screens down: F1.

**8. Lesson 4 (Meera).** The hatched double-colouring (across vs down) is colour-blind safe and clever. F5 is the main problem. "2/3 of 3/4" order matches the picture only once the child has read the prompt.

**9. Stars tab.** Dark sky, dotted outline vs glowing stars: a child would love it. Labels at 360 px are tiny (about 9 px) and overlap lines. The sheet for a star has an NCERT block with two big pill buttons ("Older NCERT books (before 2024, draft refs)") that take half the screen (`K/aarav_01_star_tap_unlit.png`).

**10. Textbook tab.** Class chips like the set-up (F11). Chapter list is real NCERT names. F14, F22, F23. The sheet for a chapter with a lesson ("Open") is clear (`K/meera_02_tb7_ch.png`).

**11. Hindi.** Home, Stuck? menu, diagnosis question text and result are all translated; fonts fine; "ढीली कड़ी मिल गई!" is warm. Issues: F17, F22. Not every tap target was verified in Hindi (only home, stuck menu, diagnosis, lesson 1 step 1, textbook, stars).

**12. Settings.** Language, edition, name, role, "Reset to demo" / "Start fresh". Each destructive button shows a confirm dialog, good. A child can switch "Using as" to Parent or Teacher with one tap (not harmful, but no PIN).

## What children will love (do not break)

1. The "Why am I stuck?" card and the language of loose links, "No marks, no timer, I'm not sure is a perfectly good answer".
2. The chikki, roti, laddoo and field pictures; the dark-sky star map with glowing and dotted stars.
3. "Cut unevenly": "A fraction needs EQUAL parts."
4. Meera's slider: 3/4 becomes 9/12 and the amount does not change.
5. Cutting both ribbons into 6 and watching 3/6 + 2/6 = 5/6 appear.
6. Hatched double colouring for a fraction of a fraction.
7. The star ceremony and the "Remember your guess?" card.
8. Three ways to see the same idea and "pick your favourite" with "Not sure yet" allowed.
9. Warm tone in English and Hindi, nothing that looks like marks or a timer.
10. Hint messages that name the next small thing to do ("Cut the ribbon into 5 pieces").

## Not tested

- Real children, or any child. No reading speed, patience or attention was measured; "20 seconds" and "5 minutes" are guesses from tap counts.
- Parent and teacher roles; log in and account creation; "Explore with sample data".
- Voice, sound, or vibration (headless browser).
- Offline mode, install to home screen, the service worker, slow network.
- Dark mode and large system font sizes; 390 and 768 px widths; landscape.
- Real touch typing on a phone keyboard; the on-screen keyboard covering the Start button.
- "Open PDF" links (they leave the app to NCERT; not followed).
- The Hindi version of lessons 2 to 4 and of the three ways steps; I only looked at Hindi home, menu, diagnosis, lesson 1 step 1, textbook and stars.
- Class 1 to 2 and Class 8 to 10 profiles.
- Screen reader and keyboard use.
- The live site beyond the first three screens (it matched local).


---

# Walk-through 2 (after Cycle 1 fixes)

Date: 2026-11-27. Build: local `http://localhost:8080`. Phone 360 x 640, touch on, Chromium (Playwright). Screenshots are in `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/kid2/` (called `K2/` below). No console errors in any run.

**Honest limits.** This is still a simulation. A script played Aarav-8 (Class 3) and Meera-12 (Class 7). It taps exactly where it aims, never reads slowly, never gets bored, and scrolls perfectly when told to. "Would quit" below is my judgement from tap counts and layout, not an observation of a child. Tap-time guesses (about 8 seconds a tap for Aarav, about 4 for Meera) are guesses. Real children must still be tested (backlog B-056).

How I played: Aarav (Class 3) from the welcome screen: name, class 3, Start, "Why am I stuck?", Division as sharing, "I'm not sure" to everything, then the Division lesson to the star, then a second diagnosis to see if the star survived, Textbook, Stars, X out of lesson 1, tapped a locked Next five times fast. Meera (Class 7): diagnosis from Multiplying fractions with wrong answers and one "I'm not sure", then the Factors and multiples, Simplest form, Adding unlike and Multiplying fractions lessons. Also Hindi (welcome, set-up, home, Division hook and steps 2 and 3, Simplest form hook and touch, Stuck? menu), Parent, Teacher (reached by Settings, no PIN) and Settings.

## What is fixed (checked, with evidence)

| Old finding | Now | Evidence |
|---|---|---|
| F2 locked Next with no reason | Fixed. Every locked Next has one line under it: "Pick an answer first, then Next opens", "Play with it a little more: 2 of 4 tries", "See all three ways first: 1 of 3 done", "Do the task, then tap Check. Next opens when it is right". Counter goes up when it should. | `K2/b_div_02.png`, `K2/b1_bar.png`, `K2/s2_touch.png` |
| F6 hook skippable | Fixed in all 7 lessons I opened (division, factors, simplify, what is a fraction, adding unlike, multiplying fractions): Next is disabled until an answer is tapped. The question and answers now sit above the story, so Aarav sees them without scrolling. | `K2/b00_div_open.png`, `K2/s1_hook.png`, `K2/a7_l1s1.png` |
| F3 dead end after the diagnosis | Mostly fixed. The result now always shows a real button ("Try this lesson meanwhile: ..."), a "Try this at home (2 minutes)" activity and "lesson coming soon" in plain words. Aarav is no longer stuck. See N1 for the remaining wording clash. | `K2/a06_result.png`, `K2/m04_res.png` |
| F4 lit star disappears | Fixed. Aarav lit the Division star, then ran the diagnosis again with "I'm not sure" everywhere: home still says "1 of 13 stars lit" and offers "Continue: Division as sharing". The result marks the idea "Needs another look" instead of erasing the star. | `K2/c1_home_star.png` (home after lesson), text check after the second diagnosis |
| F5 lesson 4 does not fit | Mostly fixed. Grid shrank to 218 px; the "2/3 of 3/4 = 6/12" line now sits right under the grid; mode buttons, grid and both sliders fit in one scrolled view (about 180 px of scroll). | `K2/l4_2.png`, `K2/l4_2b.png`, `K2/l4c_play.png` |
| F13 Class 3 sees Class 6 to 8 topics | Fixed on Home and Stuck?: Aarav sees Class 4 and 5 topics only plus "Show topics for higher classes". First diagnosis question for him is "7 x 6 = ?", then a picture question about equal halves of a chikki. | `K2/a04_stuck.png`, `K2/a05_q1.png` |
| F11 / F12 set-up | Fixed. Classes 1 to 10 wrap in two rows; grey Start says "Pick your class to start." | `K2/a02_setup.png` |
| F1 / F9 two Next buttons | Fixed where it fits (division lesson): one footer button that turns into "Next task" or "Next step", and the page scrolls to the green "Yes!". | `K2/b2_t1.png`, `K2/s4_t1c.png` |
| F8 red crosses before touching, "1 pieces" | Fixed: neutral "Move the slider to cut both ribbons"; crosses only after moving. | `K2/f1_s2.png` |
| F7 "Nice guess!" | Now "Thanks! We will test it in a minute." | step text in all hooks |
| F19 garbled "Remember your guess?" | Mostly fixed. Division shows "You guessed: 8" and the answer on separate lines. With fraction options it still reads a bit oddly ("1/2! 3/6, 2/4 and 1/2 are all the same amount", `K2/s8_star.png`). | `K2/b8_star.png`, `K2/s8_star.png` |
| F17 "demo data for Aarav" to Meera | Fixed: "Your progress is saved only on this phone." | `K2/a03_home_bottom.png` |
| F10 sun icon for Settings | Fixed: cog. | every screenshot |
| F16 filled star for untouched ideas | Fixed: outline stars. Map labels readable. | `K2/st1.png` |
| F15 long result page | Better: start card first, "lesson coming soon" with an action. Still long (about 1400 px for a three-idea bridge). | `K2/m04_res_full.png` |
| Parent wording | "Share sends the full message, with Aarav's first name" now uses the child's name. | `K2/p03_parent.png` |

## Still bad or not fixed

**K1 (P1). The factors lesson needs about 60 taps on a "+" button in the Write it step.** The number stepper starts at "?" , goes to 1 on the first tap and moves one at a time, with no hold-to-repeat, no big-step and no keypad. The five answers in "Factors and multiples" are 12, 18, 12, 12 and 6: 60 taps of "+" for Step 1 to 5, before the Check and Next taps. Meera would hit the five-minute limit here; Aarav (division lesson, "6 x ? = 48" is 8 taps, "12 / 4" is 3) copes better but the pattern is the same. Evidence: widget code is `MB.stepper` in `js/widgets.js` (+1 only); `K2/f6_4write.png`.
Fix: hold to repeat, plus a "+5 / +10" pair or tap-to-type with the phone number pad; or start the stepper near a sensible number. For Class 3 keep +1 and the pictures.

**K2 (P1, lowered from P1 in round 1 to P1 only for Aarav). Main action buttons are still partly or fully under the footer in the ribbon lessons.** The division lesson fits; the ribbon scenes (Adding unlike fractions and Factors and multiples) do not. In "Draw it" the Check button is at y 585 and the footer is at y 540 (`K2/f3_s3.png`): the child sees "Do the task, then tap Check" with no Check on the screen. The slider "+" and "-" sit half under the footer (y 495 to 545). In Simplest form "Touch it" the slider and "+/-" are at y 604, fully hidden, and the only visible hint is "0 of 4 tries" (`K2/s2_touch.png`); in "Draw it" Check shows as a sliver at y 519 (`K2/s3_draw.png`). The page does scroll up by itself after the first slider tap, so Meera finds it; Aarav, who "gives up after 20 seconds of nothing", may not scroll before tapping Next.
Fix: shrink the ribbon scene (one ribbon height each, drop the "Total" box until it is needed), or make the page scroll the slider into view on arrival at the step, or put the slider above the bars.

**K3 (P2). The X button still throws the child out without a word.** Aarav pressed X in lesson 1 step 2 and landed on Home; coming back starts at step 1 (`K2/a7_x.png`). Backlog B-043 is still open. Suggest a one-line "Leave? Your star is not lit yet. Stay / Leave".

**K4 (P2). Textbook tab for Class 3 still looks empty.** 13 of 14 chapters open a sheet that says "We have not linked this chapter to our ideas yet. It is still in your book" and one big "Open PDF NCERT" button that leaves the app (`K2/t2_ch1.png`). It is better than before (no repeated line on every row) but a child still taps chapter after chapter to find nothing. Chapter 8 "Fair Share" shows "Sharing equally: Lesson coming soon" although a related lesson now exists (Division). Open B-038.

**K5 (P2). Three-ways step is still 11 to 12 taps of "Show more".** Same for division, simplify and factors (`K2/b7_w4.png`). The third way in division ("Use the table") is text only, so Aarav loses the pictures exactly where he is already tired. Offer "Show all" and let the child replay (B-062).

**K6 (P2). Class 7 child is shown Class 4 topics first.** Meera's "Why am I stuck?" menu begins with "Division as sharing, Class 4", "What a fraction means, Class 4" (`K2/m02_stuck.png`). A 12-year-old who hates feeling stupid will read that as "this app thinks I am small". Put the child's own class and the class below first; fold older ones under "Earlier classes".

**K7 (P2). Stars map shows a Class 8 ghost map to Aarav.** "Equations with fractions", "Percentage", "Ratio" as dotted stars. Fine for Meera, loud for an 8-year-old; the sub-title "Lower stars hold up the higher ones" is abstract (`K2/st1.png`).

## New confusions (found this round)

**N1 (P2). The result headline and the first card name different ideas.** Aarav: "The loose link is Multiplication tables (Class 3)" but the first card is "Sharing equally: lesson coming soon" (Class 2). Meera: "The loose link is Mixed and improper fractions" but the first card is "Adding fractions with the same bottom: lesson coming soon" (`K2/a06_result.png`, `K2/m04_res.png`). A child reads headline, then a card about something else, and has no idea which one to do. Both are called "Loose link" further down. Suggest: headline names the step to do first ("Start with Sharing equally"), and the card repeats the same name.

**N2 (P2). "Try this lesson meanwhile" can be the lesson the child has just finished, or the lesson they are stuck on.** After Aarav lit the Division star the second diagnosis still offered "Try this lesson meanwhile: Sharing equally: division" and "Sharing equally: lesson coming soon" (the idea name and the lesson name are different words for nearly the same thing). Meera, stuck on "A fraction of a fraction", is offered "A fraction of a fraction" as the meanwhile lesson, the very thing she is stuck on.

**N3 (P2). "Factors and multiples" begins with fraction ribbons and asks Meera to add 1/2 + 1/6.** The Touch it and Draw it steps are the same widget as "Adding unlike fractions" (`K2/f1_s2.png`, `K2/f5_check.png`). A Class 5 child who came for "Groups and jumps" meets fractions, red "can't be cut evenly" lines for 10 of 13 slider values, and an addition. The Write it steps are good (counting in 4s, 6s). Suggest a plain number-line or tile picture for "multiples" instead.

**N4 (P2). "Touch it" prompts are walls of bold text.** Simplest form step 2 is 5 lines of bold: "Pick a fraction. The top bar shows... To simplify, go back: divide the top number and the bottom number by the same number." (`K2/s2_touch.png`). And it uses the word "simplify". Aarav will not read it. One sentence and a picture, and keep the rule for the Write it step.

**N5 (P2). Division, step 2 "Touch it" never says what the child found.** The prompt asks "What happens to each share when more children share?" but the screen only shows "3 / 5 equal pieces coloured" (`K2/b1_bar.png`). There is no sentence "More children means smaller shares". Also "colour ONE child's share" while a drag colours many pieces. Division Draw it task 2: "4 children share the ribbon. Colour 3 of the shares." is confusing for an 8-year-old (3 of the 4 shares?).

**N6 (P2). The Division lesson's "Use the table" tab shows "2/3" as its icon.** It looks like a fraction in a lesson with no fractions, or a progress count (`K2/b7_w9.png`).

**N7 (P2). Division hook asks the question before the story.** "How many plants will be in each row?" appears above three answers; the story (5 rows of 8, now 4 rows) is under them and the footer. Aarav taps 8 because "8" is in the story. Put the story, then the picture, then the question.

**N8 (P3). Praise that is not true.** "Your first tries were strong" appears after Aarav guessed wrongly, used hints and tapped "I'm not sure" (`K2/b8_star.png`, `K2/s8_star.png`). Children notice empty praise. Suggest "You lit a star. You kept going."

**N9 (P3). Stars, Home and "Open my star map" appear to the parent as "my" and "Open my star map".** Parent "My child" tab says "Open my star map" (`K2/p04_mychild.png`). Small slip.

**N10 (P3). Hindi.** "थोड़ा और खेलकर देखो: 4 में से 1 कोशिशें" (plural with 1). Hindi lesson titles equal the idea names twice in a row in the Home list ("अलग-अलग हर वाली भिन्नों का जोड़" twice). Texts fit; no overflow seen. Hindi tested only where listed above.

**N11 (P3). Children can open Parent and Teacher with no PIN** (Settings, "Using as"). Aarav can see a made-up class ("5 of 6 students need a light", letters A to F) labelled "Sample class: made-up data". Harmless today but the Parent report offers "Share on WhatsApp" with his first name in one tap. Known (spec section 3, B-018).

**N12 (P3). The diagnosis "Stop" button** goes back to the Stuck? menu with no word. Fine. Tag chips in questions ("Simplify", "Mixed numbers") look like a result and mean "this is the idea being checked": a plain "Checking: Mixed numbers" would be clearer.

**N13 (P3). Second chikki picture in the diagnosis sits flush to the right edge** (`K2/a05_q1.png`, right border at x 360). Tiny.

## Lesson ratings, walk-through 2

| Lesson | Who | Finished? | Taps (about) | Again tomorrow? |
|---|---|---|---|---|
| Division as sharing (new, Class 4) | Aarav-8 | Yes | about 57 (12 in the three-ways step, 17 "+" taps in Write it) | Yes for the plates, laddoos and ribbon pictures and "12 / 4 = ?" with a hint that nudges ("Put one laddoo on each plate again and again"). Maybe not for the 12 taps of Show more. About 7 minutes at 8 seconds a tap: too long for Aarav. |
| Factors and multiples (new, Class 5) | Meera-12 | Yes (with a script) | about 110, 60 of them "+" taps | No. K1 and N3: the stepper work and the fraction ribbons. She would quit around the third Write it step. |
| Simplest form of a fraction (new, Class 6) | Meera-12 | Yes | about 60 | Yes. "Say it the short way", the dotted pink line in Draw it, and "7/10 can not be made smaller" are good. The step 2 prompt and the hidden slider (K2, N4) are the bumps. |
| Adding unlike fractions (Class 6) | Meera-12 | Opened to step 3 only | n/a | Same as before; "Check" under the footer (K2). |
| A fraction of a fraction (Class 7) | Meera-12 | Opened to the end of step 2 | n/a | Better: result line visible, hatched colouring still lovely. |
| What is a fraction? (Class 4) | Aarav-8 | Opened to step 2; X test | n/a | Hook now needs an answer. |

## What children will love (do not break)

1. "No marks and no timer. 'I'm not sure' is a perfectly good answer", and "This is very common. It does not mean you are bad at maths."
2. The plates and laddoos in Division, the bracelet and field stories, and the picture question "Which chikki is cut into two EQUAL halves?" with no reading needed.
3. The hint that asks instead of tells ("Put one laddoo on each plate, again and again. How many rounds until the 12 are gone?").
4. The pink dotted line in Simplest form Draw it, and the green "Yes! 6/8 = 3/4" that appears and scrolls into view.
5. Cutting both ribbons into 6 and watching "3/6 + 1/6 = 4/6" appear on its own; the check marks showing which numbers fit both ribbons.
6. "Cut unevenly: A fraction needs EQUAL parts" (lesson 1) and the slider that turns 3/4 into 9/12.
7. The hatched double colouring and the "2/3 of 3/4 = 6/12" line right under the grid (lesson 4).
8. The star ceremony, "Remember your guess?" and "Your favourite way: Take away groups", and Not sure yet in the favourite-way pick.
9. The locked Next now says why ("1 of 4 tries"), and the page scrolls to the "Yes!" by itself.
10. The star staying lit after a diagnosis.
11. The star map in the dark sky and the language of "loose link". Hindi tone is warm.

## Not tested this round

- Any real child. Reading speed, patience, fear, delight were not measured; "would quit" is my judgement.
- Widths other than 360 px; landscape; dark mode; large text size; Class 1 to 2 and 8 to 10 profiles.
- Lessons 1, 2 and 3 and the whole of lesson 4 to the star; Hindi versions of factors, adding unlike, lesson 4 and the three-ways steps; Hindi result page; Hindi Textbook; Hindi Parent and Teacher.
- Offline, install, service worker, sound, vibration, real touch keyboard, screen reader, the live site, "Log in" and "Create a profile", "Explore with sample data".
- "Open PDF" links (they leave the app).
- In the lessons I used coordinates and Playwright clicks. A real finger can miss small controls (the "-" and "+" are 44 px; the grid cells are narrower) and Playwright's auto-scroll hides some "hidden button" cases that a child would hit (K2 therefore may be worse than I measured).
