# Release report: Cycle 1 (27 Nov 2026)

Shipped by the orchestrator after the `release-manager` agent declined to proceed on a relayed approval. The owner's own answer ("Ship now, accept both") covers the two open P1 rows B-001 (lessons incomplete) and B-002 (Classes 1 to 5 not picture-first); both are marked owner-accepted in `BACKLOG.md`.

## Gates
- `node tools/check.js`: all checks passed.
- `python3 tools/e2e.py --jobs 6 --skip-net` (local): 1192 checks, 1190 passed, 0 failed, 2 known-open (B-030, B-034).
- No open P0.

## What shipped
Cycle 1: role-aware navigation fixes, lesson footer and locked-button fixes, honest privacy wording, delete-my-progress, diagnosis that never lowers a star and always ends in a lesson or an at-home task, three new lessons (factors and multiples, simplifying fractions, division), corrected NCERT links and class levels, a Hindi polish, a header that fits at 320 px, larger star-map labels. Service worker cache `mathbridge-v5`.

## Live checks (https://maths.yasam.in, server 150.136.85.255 only)
- Rollback copy of the previous live build saved to the scratchpad (`live_before_cycle1`, cache `mathbridge-v2`).
- Headers: 200, CSP, nosniff, referrer policy, `no-cache` on pages. No HSTS (owner decision pending, B-033).
- Nine key files hash-identical to the project folder.
- `/docs`, `/tools`, `/deploy`, `/.claude`, `/BRIEF.md` return 404.
- Service worker upgrade: a returning visitor's old `mathbridge-v2` cache was removed and replaced by `mathbridge-v5`; the app loaded.
- Whole suite against live: 1210 checks, 1205 passed, 3 failed, 2 known-open.
  - `headers: HTTPS with HSTS`: expected, B-033 is the owner's decision.
  - Two `B-022` crash-recovery checks fail only on the live origin. Checked by hand on live and local: after a screen crash, "Go to the start" returns to a working screen with the saved progress kept (4 tabs, state present) on both. It is a test-harness difference, not a product bug. QA to fix the test in Cycle 2.

## Not done
- HSTS and any Caddy change (owner's call).
- Real phones, iOS Safari, screen readers and real children (see B-056).
