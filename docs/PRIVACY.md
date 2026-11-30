# MathBridge privacy note

Updated 27 November 2026. This describes what the app does **today** (the prototype at https://maths.yasam.in; it matches the latest version once that version is put online). It is not a legal document and not legal advice. It will change when real accounts exist, and we will ask for a parent's clear permission before that happens.

## The short version

- MathBridge keeps what you do in the app **on your own phone or computer**, in your browser. We do not receive it.
- There are no ads, no trackers, no analytics, no cookies, and nothing is sold.
- The app loads nothing from other companies: no outside fonts, scripts or counters.
- It leaves your device only when **you** choose to share it or open an outside link (see below).
- A PIN in this prototype is **not** a lock. Anyone who can use the phone can see what is saved.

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

We do not use cookies. We do not ask for an email address, phone number, address, photo, location or microphone.

## What we receive

Nothing from inside the app. Opening the website is an ordinary web request to our server (like any website), so the server necessarily sees your device's internet address for that moment. The site is hosted on a rented cloud server. We have not turned on any visitor logging or analytics in the web server settings. We have not yet checked what the hosting provider or the server software keep by default, so we cannot promise there is no technical log at all.

## When information does leave your device

Only when you do one of these:

1. **Share on WhatsApp** (parent screen). This sends the text of the weekly report, which includes the child's first name, the idea they found hard and the minutes practised, to WhatsApp (Meta) or to whatever app your phone offers. There is also "Share without the child's name". Read the text before you send. "Copy text" puts the same text on your clipboard.
2. **Open an NCERT PDF link.** That opens ncert.nic.in, a government website. They see your internet address as any website would. We add no tracking to the link and the app asks your browser not to send them where you came from.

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
- Recorded voice (28 Nov 2026): stories, lessons and praise can be read aloud from audio clips on our own server (audio/). By default only Classes 1-2 hear story panels by themselves; everyone else taps 🔊. The clips were made once on the owner's computer from our own lesson text. Nothing a child types or does is sent to a speech service, and the phone's speech engine is not used. Read-aloud can be switched off in Settings.
- Sounds can be turned off on the Play screen. Game stars are saved only in this browser, and "Delete my saved progress" removes them.
- Parent and teacher areas and the local profiles are switched off for now: the app is open, with no sign-up.
