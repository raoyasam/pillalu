# Release report: v35 shipped (2 Dec 2026)

**Status: Shipped** to https://pillalu.in (https://maths.yasam.in → 301 → pillalu.in). Server `150.136.85.255`. Cache `mathbridge-v35`. Commit `66f00a7`.

## Gate results

| Gate | Result |
|---|---|
| Open P0 in `docs/BACKLOG.md` | Pass (0) |
| Ship-specific QA-dec2-01..06 | **Pass** (6/6) after gym salt + title-wrap fix |
| Cycle 2 backlog P1s (B-001, B-002, B-068, B-069, B-070) | Still open (owner-accepted carry-over; same as prior Cycle 1 ship pattern) |
| `node tools/check.js` | Pass |
| Commit | `66f00a71736b785f665dc8bcfc7c4cc9024d05cb` |
| Deploy | `sh deploy/deploy.sh 150.136.85.255` succeeded |
| Live verify | `sw.js` shows `mathbridge-v35`; logo SVG live; About loads; no pageerrors on cold open |

## What shipped

- Ceramic 3D hover/tilt + animated hamsa logo (icons, CSS, desktop tilt)
- Desktop/nav polish (sidebar clip, settings sheet, route aliases, legal back, 44px targets)
- Probe/generator de-dupe + session-safe gym/mplay/junior prompts (RNG-salted gym)
- Khan-inspired Familiar / Proficient / Mastered finish cues; depth-first retry CTA
- SW cache `mathbridge-v35`

## Live check notes (2 Dec 2026)

- `https://pillalu.in/` → 200
- `https://maths.yasam.in/` → 301/redirect to pillalu.in → 200
- Fresh visitor still sees onboarding stage picker (expected with empty profile)
- Hard-refresh / reinstall PWA if an old SW still serves `mathbridge-v34`
