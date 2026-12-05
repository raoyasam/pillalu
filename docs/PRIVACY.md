# MathBridge privacy note

Updated December 2026. This describes what the app does **today** at https://pillalu.in. It is not a legal document and not legal advice. It will change when real accounts exist, and we will ask for a parent's clear permission before that happens.

## The short version

- Learning progress stays **on your own phone or computer**, in your browser. We do not receive names, answers or star maps.
- There are no ads, no Google/Meta analytics, no tracking cookies, and nothing is sold.
- We run **two first-party measurements** on our own server (see below): anonymous product counts (`/c`) and id-free daily visitor pings. Neither loads a script from another company or carries an id.
- The app loads nothing from other companies for analytics: no outside fonts, ads or GA4/GTM.
- Extra data leaves your device only when **you** choose to share or open an outside link (NCERT PDF, Exam Prep Karo, WhatsApp).
- A PIN in this prototype is **not** a lock. Anyone who can use the phone can see what is saved.
- **Cookie consent banner:** we do **not** show one, because we do not set analytics cookies. See "Cookie consent" below.

## What is saved on your device

Only in your browser's local storage for this website:

| What | Why |
|---|---|
| The child's first name (you type it) | To say hello and to write the parent report |
| The child's class (1 to 10) | To show the right textbook chapters |
| Which ideas the child has practised and how well (not marks, a level from "not started" to "shining"), with dates | To show the star map and what to do next |
| The result of the last "Why am I stuck?" check | To show the learning path |
| Minutes practised each day | For the weekly parent report |
| The favourite way of learning an idea | To show that way first |
| Language, textbook edition and the role (student, parent or teacher) | To remember your choices |
| If you make a profile: the adult's name, the child's name (parents), the 4-digit PIN stored as a scrambled value (we no longer ask for a school or keep a creation date) | To switch between profiles on this phone |

The app also keeps a copy of its own pages on your device (a cache, kept by a small "service worker" program) so it works with no signal. That copy contains the app and the maths lessons only, nothing about you.

We do not set analytics or advertising cookies. Progress uses browser localStorage on this device only. We do not ask for an email address, phone number, address, photo, location or microphone.

## What we receive

Opening the website is an ordinary web request to our server, so the server necessarily sees your device's internet address for that moment. On top of that, on the live site:

### 1. Anonymous product counts (`/c`)

The app may ping `https://pillalu.in/c` with **what** happened, never **who** (event name, screen, class, language, chapter id, stars). No cookie, no visitor id, no name. Caddy deletes IP and headers before writing the line. Totals: `python3 tools/stats.py`. See "Anonymous counts" below.

### 2. Visitor totals without an id (December 2026, replaced Umami)

Umami was removed in v45 because it could tell repeat phones apart (a hashed address and browser), which is close to the "tracking" of children that India's DPDP Act forbids. Instead, the phone keeps the date of its last visit in localStorage (`mathbridge.seen.v1`, never sent) and, once a day, sends one `day` ping with: first visit or how long since the last one (`1d`, `2-7d`, `8-30d`, `31d+`), whether it is the first visit this week and this month, class and language. Adding these up gives visitors per day, week and month and new vs returning, while no line can be linked to another. A tagged share link (`?from=whatsapp`) sends one `in` ping with that tag and the tag is then removed from the address bar.

Clearing site data or "Delete everything" makes the phone count as new next time. The owner reads totals on a password-protected page (`/admin`), built every 10 minutes from the count log; it contains totals only.

## When information does leave your device

Only when you do one of these:

1. **Share on WhatsApp** (parent screen). This sends the text of the weekly report, which includes the child's first name, the idea they found hard and the minutes practised, to WhatsApp (Meta) or to whatever app your phone offers. There is also "Share without the child's name". Read the text before you send. "Copy text" puts the same text on your clipboard.
2. **Open an NCERT PDF link.** That opens ncert.nic.in, a government website. They see your internet address as any website would. We add no tracking to the link and the app asks your browser not to send them where you came from.
3. **Open Exam Prep Karo** (Classes 9–12 home). That opens examprepkaro.education.gov.in, the Ministry of Education’s free exam-prep site, in a new tab. Login, scores and any account you make there stay on their site. We do not embed or frame their pages. We add no tracking to the link and ask your browser not to send them where you came from.

## The PIN and "log in"

This prototype has profiles for a parent or teacher, with a 4-digit PIN. They are called "profiles" on purpose, not accounts. Please be clear about what that means:

- It only stops a child from tapping into a grown-up's profile by accident.
- It does **not** protect or encrypt anything. The progress is stored in plain form on the device. Anyone who can use the phone or its browser tools can read it, and the PIN can be worked out easily.
- Choosing "Parent" or "Teacher" on the first screen, or switching role in Settings, does not ask for a PIN. The list of profiles (with the child's name) is shown before any PIN is asked.
- There is no PIN reset. If you forget it, delete everything on the phone (below) and start again.
- Profiles are saved only on this device. They are not "accounts" on a server. Google and email sign-in are not available yet.
- Ticking "I am an adult" is a simple statement. It does not prove who you are and is not a legal consent.

## Shared phones

If several people use one phone and one browser, they share the same saved data. A different browser, a private window or another phone will start empty.

## How to delete it

- In the app: open **Settings** (the gear at the top) or the **Profile** page (the small role label at the top, or the Profile tab for a parent or teacher) and press **Delete saved progress and profiles**. This erases all saved progress and all profiles on this device. If the app is open in a second tab, that tab notices and also forgets the data, so it cannot save it back (checked).
- What stays: the offline copy of the app pages and the small service worker program (no personal information in them). Clearing the site's data in your browser settings removes those too.
- Without the app: in your browser settings, clear the site data for maths.yasam.in. Removing the app from the home screen does not always clear this data, so use the browser settings as well.
- Text you have already shared or copied is outside the app and has to be deleted where you sent it.
- Because we hold none of this data on a server, we cannot see it or delete it for you.

## Children

MathBridge is made for children, and the law in India treats everyone under 18 as a child. Because everything stays on the device today, the app does not collect a child's personal data on our servers. We do not track children, build profiles for advertising, or send notifications to them. The parent report is built on the device from the child's own activity, and it is shown to whoever opens that parent screen on that device.

When real accounts arrive (saved across phones, teacher class lists), we plan to: ask a parent for verifiable permission first, collect as little as possible, let a parent see and delete the data, and write this note in English and Hindi. The method of getting parental permission needs legal advice before we build it.

## Questions or complaints

[The owner will add a contact address here before this page is shown to the public.]

## Stories and videos (Classes 1 to 5, added 28 Nov 2026)

- Stories are part of the app (`data/learn.json`) and work offline. Which stories a child has opened is saved only in this browser.
- No YouTube videos are linked yet. When one is added, nothing is loaded from YouTube until the child taps "Watch the video". The player then comes from the privacy-enhanced youtube-nocookie.com domain, which is the only outside site the page may frame (CSP `frame-src`). That tap is the only time the app contacts a third party. The live server's Caddyfile must be updated (and Caddy reloaded) before the first video goes in; `deploy.sh` does not copy it.

## Sounds (Classes 1 to 5 games, updated 27 Nov 2026)

- Sound effects (sparkle, soft "bonk", ticks, whoosh) are generated on the phone with Web Audio.
- Recorded voice (updated Dec 2026): stories, lessons and praise can be read aloud from audio clips on our own server (`audio/`). Female voices only (NeerjaExpressive English, Swara Hindi), made once on the owner's computer with Microsoft Edge TTS from our own lesson text. By default only Classes 1–2 hear story panels by themselves; everyone else taps 🔊. Class 3–5 stories are not recorded yet (saves data). Male voice packs were removed. Nothing a child types or does is sent to a speech service, and the phone's speech engine is not used. Read-aloud can be switched off in Settings.
- Sounds can be turned off on the Play screen. Game stars are saved only in this browser, and "Delete my saved progress" removes them.
- Parent and teacher areas and the local profiles are switched off for now: the app is open, with no sign-up.

## Anonymous counts (`/c`, December 2026)
- What is sent: a request to `https://pillalu.in/c` with an event name and a few values. Events: `day` (once a day per phone, no id: new or days since last visit, first this week/month, class, language), `in` (arrived from a tagged link: the tag), `v` (a screen opened: its name, class, language), `start` (first visit finished: class, goal, start choice, language), `done` (a game or chapter quiz finished: chapter id, stars, class), `pdf` (an NCERT PDF opened: class), `examprep` (Exam Prep Karo opened: class), `bite` (an Olympiad bite opened: class).
- What is never sent: name, nickname, avatar, typed text, answers, an id, a cookie, or anything that links two events to the same child or phone.
- What the server keeps: Caddy writes only these requests, after deleting the IP address, port, headers (browser, cookies), TLS details and sizes (deploy/Caddyfile, `format filter`). Every other page request is not logged. Files roll at 20 MB, at most 5 are kept, and lines older than 90 days are deleted.
- When nothing is sent: on any site other than pillalu.in (tests, local copies), and when the browser has Do Not Track or Global Privacy Control on.
- Who reads it: the owner, on the password-protected `/admin` page or with `python3 tools/stats.py` (totals only). Because there is no id, it cannot follow a child or a phone from one day to the next.

## Cookie consent (December 2026)
- We do **not** show a cookie consent popup.
- Reason: learning progress uses browser **localStorage** (needed for the app to work offline on that device), and there are **no analytics cookies**. There is no advertising cookie.
- EU/UK ePrivacy “cookie law” is mainly about storing/accessing info on the device; a cookieless first-party beacon is treated differently from ad cookies, but GDPR/DPDP still care about personal data. Parents who want zero measurement can enable Do Not Track / Global Privacy Control in the browser; then `/c` stays silent.
- If a future feature sets non-essential cookies, we will add a clear consent step before that ships.

