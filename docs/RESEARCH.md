# MathBridge research notes (26 Nov 2026)

How to read this: **Verified** means I checked it at the source this session. **Reported** means a secondary source said it and I could not confirm it. **My knowledge** means I am drawing on what I know about the product, not on anything I looked up now. Nothing here is legal advice.

## 1. NCERT: what students actually study (verified)

Source: the Contents pages and cover pages of the official PDFs on [ncert.nic.in](https://ncert.nic.in/textbook.php), 2026-27 reprints, downloaded and read on 26 Nov 2026. All 134 chapter PDF links answer 200 on ncert.nic.in (checked by QA; the site sends an incomplete certificate chain, so curl and Python reject it unless certificate checking is turned off, while browsers cope). The result is in `data/ncert.json`. **Correction (maths-scholar review):** of the 133 chapter files I downloaded, 45 are damaged, truncated downloads with no end-of-file marker and no page tree, and `eemm114` was never in the folder. I earlier wrote that all 134 opened; that was wrong. The Contents pages and the NCERT "About the Book" text could still be read, so titles and numbering are verified (13 of 13 books), but the chapter text of the damaged files is not. Re-download is BACKLOG B-048.

| Class | Book | Chapters |
|---|---|---|
| 1 | Joyful Mathematics | 13 |
| 2 | Joyful Mathematics (title inferred from the file code; the cover page has no text, possibly because that file is damaged too, not checked) | 11 |
| 3 | Textbook of Mathematics | 14 |
| 4 | Maths Mela | 14 |
| 5 | Maths Mela | 15 |
| 6 | Ganita Prakash (one book, no Part II) | 10 |
| 7 | Ganita Prakash, Parts I and II | 8 + 7 |
| 8 | Ganita Prakash, Parts I and II | 7 + 7 |
| 9 | Ganita Manjari, Parts I and II (Part II numbers chapters 9 to 14) | 8 + 6 |
| 10 | Mathematics (rationalised; has Appendix A1 Proofs and A2 Modelling) | 14 |

Things worth knowing:
- Classes 6 to 9 are the new NEP-era books. Class 10 is still the older rationalised book. One secondary source says a new Class 10 book is expected in 2027-28 (reported, unconfirmed). Our concept graph should not assume Class 10 chapter numbers are permanent.
- The graph's older "2023 edition" references were from memory and are still unverified. The "current books" edition now reads straight from `ncert.json`.
- **Coverage is the weak point.** Only 13 of 134 chapters are linked to our concepts so far, because we only have 17 concepts and 4 lessons. That is the real size of the work ahead.
- **How I linked chapters to concepts.** I scanned the text of each chapter PDF for key terms. For example Class 6 "Fractions" has 312 mentions of fraction, 35 of equivalent and 46 of adding, and Class 7 "Working with Fractions" is about multiplying and dividing. I earlier reported about 36 chapter files as scanned images with no text layer; that was wrong. They are the damaged files above (45 by the later count), and for them I could only use the title or the book's front matter. Three of the 13 links this produced were wrong or partly wrong (BACKLOG B-047). Each link carries an `evidence` note. **A maths teacher should review every link.**
- Hindi chapter titles are not added yet (the Hindi books use different file codes).

## 2. What the best learning apps do (and what we take from each)

The web search returned mostly affiliate listicles, so verified facts here are few and come from the companies' own pages.

**Verified (company's own pages):**
- **Khan Academy**: every skill moves through four levels: Attempted, Familiar, Proficient, Mastered. Course mastery counts only Proficient and above, and a level can drop if you slip. Its own help pages disagree on the exact score cutoffs, so I do not copy them. ([levels](https://support.khanacademy.org/hc/en-us/articles/5548760867853--How-do-Khan-Academy-s-Mastery-levels-work), [course mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery)). *Our star levels (not started, needs a light, glowing, shining) follow the same idea.*
- **Math Academy**: topics form a prerequisite graph; a diagnostic uses the graph to ask as few questions as possible and builds a course that includes missing earlier topics; practice continues until mastery; spaced review is spread across a mix of earlier topics. ([how it works](https://mathacademy.com/how-it-works), [how the AI works](https://mathacademy.com/how-our-ai-works)). *This is the closest to our "Why am I stuck?" design. Their claims are their own; independent evaluation is limited.*
- **Duolingo**: a streak (consecutive days the daily goal was met) lifted day-7 retention by 14%, in Duolingo's own blog; they run thousands of A/B tests ([blog](https://blog.duolingo.com/how-streaks-keep-duolingo-learners-committed-to-their-language-goals/)). Academic work warns that streak-style rewards can produce shallow engagement ([arXiv](https://arxiv.org/pdf/2203.16175)). *We use a gentle "days practised" count with no loss penalty.*
- **Prodigy**: free for teachers, optional parent membership from about $6.25 a month; reviewers say its parent dashboard shows topics and struggles ([Prodigy](https://www.prodigygame.com/main-en/blog/best-math-apps-for-kids/)). Many roundups say Khan Academy Kids is free and ad-free.
- **ClassDojo, Toddle, Seesaw (class-code and parent-first sign-up)**: ClassDojo requires a parent account first for children under 13; Toddle gives each student a teacher-issued code and the student then sets their own password; Seesaw uses QR or text codes so children never handle passwords ([ClassDojo](https://help.classdojo.com/hc/en-us/articles/115004762046-For-parents-What-consent-must-parents-give-for-their-child-to-use-ClassDojo), [Toddle](https://www.toddleapp.com/coppa), [Seesaw](https://seesaw.com/coppa-direct-notice-to-schools)). *Our child profiles and class codes follow this.*

**My knowledge (not re-checked now):** Byju's (video lessons plus a personalised path, then heavy sales and parent-pressure criticism; a cautionary tale for tone), Cuemath (live tutors and a worksheet habit), IXL (a running skill score), Brilliant (interactive puzzles first, explanation after), Photomath (a step-by-step answer that can short-circuit learning), DragonBox (algebra taught through play), Vedantu and Toppr (exam prep and doubt-solving). Treat these as hypotheses to test, not facts.

**Patterns that cross all of them, and what we do with them:**
1. One clear "what next" button on the home screen. (We have "Continue" on the child home.)
2. Mastery shown as levels, not marks. (Star map.)
3. Short sessions, 5 to 10 minutes.
4. Parents get a summary, not a dashboard to manage. (WhatsApp-style weekly message.)
5. Teachers get a class view that names the one thing to teach next. (Sample class screen.)
6. Children sign in without email. (Profile plus PIN, or class code.)
7. Rewards that never punish a missed day.

**Where we are different (and should stay different):** we diagnose gaps from earlier classes, we show three methods for every idea, we work offline on cheap phones, and we are bilingual and free.

## 3. The law that shapes accounts (reported, read the gazette before launch)

India's DPDP Rules were notified in November 2025 (reports say 13 or 14 November). Law-firm and think-tank commentary agrees on these points:
- Anyone under **18** is a child. A service must obtain **verifiable parental consent** before processing a child's data. The parent must be shown to be an adult using reliable identity details or a virtual token ([MeitY note](https://www.meity.gov.in/static/uploads/2024/02/177897517eb68c21f247bc3247a2f506.pdf), [analysis](https://ksandk.com/data-protection-and-data-privacy/childrens-data-protection-under-indias-dpdp-rules/)).
- **Tracking, behavioural monitoring and targeted advertising aimed at children are prohibited**, with narrow exemptions ([LiveLaw](https://www.livelaw.in/articles/dpdp-child-data-rules-demand-edtech-platforms-555317)).
- There is an exemption for educational institutions, but commentators say it is unclear whether edtech platforms count as one. Stakeholders asked for a narrower definition ([MeitY feedback](https://www.meity.gov.in/static/uploads/2026/01/a49c50414777afc2af0b8d59dafacd60.pdf)).
- Most duties reportedly take effect about 18 months after notification (around mid-2027). I did not verify the date.

**What this means for design:** keep guest mode as the default (nothing leaves the phone, so there is nothing to consent to), make accounts optional, never profile or track a child, and take legal advice on the exact consent mechanism before any real account launches. A Google or email sign-in alone does **not** prove the person is an adult.

## 4. Sign-up and login options

| Option | Good | Bad |
|---|---|---|
| **Google sign-in** | One tap; most parents and teachers already have it; no password to store | Does not prove adulthood; children under 13 or 18 should not use it; the usual Google script loads third-party code on our page |
| **Email one-time code** | Works for everyone with email; no password | Needs a mail sender; codes can land in spam |
| **Phone OTP by SMS** | Most Indians have a phone number | Costs money per message; India requires sender registration; not free |
| **Profile plus 4-digit PIN (child)** | No email or password for children | A weak lock between family members only, not real security |
| **Class code or QR (student joins a teacher)** | Fast for a whole class; teacher is the responsible adult | Needs a teacher account and parent consent flow first |

**Recommendation:** parents and teachers sign in with **Google or an email code**; children never have their own credentials, only a **profile under a parent** (avatar plus PIN) or a **class code** from a teacher. Do the Google step as a **server-side redirect**, not Google's page script, so we load no third-party code. Host the accounts on **PocketBase** (one small open-source program that supports Google OAuth2 and email one-time codes out of the box; [docs](https://pocketbase.io/docs/authentication/)). I could not find measured memory use for it, so test it on the 1 GB server before committing. Keycloak was reported to need about 2 GB, which will not fit.

## 5. Testing as a kid, a parent and a teacher (what I found in this build)

Fixed during this session: the settings button fell off the right edge of the student header on a phone; the parent screen listed chapters the child had not started; a brand-new child could see the demo child's name and stars (new visitors now start fresh, and sample data is an explicit choice).

Still open, in order of importance:
1. **Dead ends.** 4 lessons exist and the graph has 17 concepts, so most chapters say "Lesson coming soon". A child who taps a chapter and finds nothing will leave. Prioritise lessons for the chapters the diagnosis lands on most often.
2. **Reading load.** The 6 to 10 year olds in Classes 1 to 5 need voice and pictures first; our current screens assume reading. Not built.
3. **Hindi is a first draft** and the NCERT chapter titles are English only.
4. **No real class data.** The teacher screen uses made-up students.
5. **The PIN is not security.** Say so plainly when real accounts arrive.
6. **I have not tested with a real child.** Everything above is a review, not user research.
