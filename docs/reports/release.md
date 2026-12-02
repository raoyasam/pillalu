# Release report: v35 blocked (2 Dec 2026)

**Status: NOT shipped.** Release-manager stopped before deploy.

Target would have been https://pillalu.in (https://maths.yasam.in → 301 redirect). Server `150.136.85.255` only. Cache name in working tree: `mathbridge-v35`.

## Gate results

| Gate | Result |
|---|---|
| Open P0 in `docs/BACKLOG.md` | Pass (0) |
| Ship-specific P1 (QA-dec2-01 gym consecutive dups) | **Fail** — still open in e2e |
| Cycle 2 backlog P1s (B-001, B-002, B-068, B-069, B-070) | Still open (owner-accepted carry-over pattern; not the stop reason alone) |
| `node tools/check.js` | Pass |
| `python3 tools/e2e.py --jobs 6 --skip-net` | **Fail** — ~1409 PASS, **98 FAIL**, suite hung on shard 1/6 (killed) |
| Commit | Not made (gates failed) |
| Deploy | Not run |
| Live verify | Not run |

## Ship-specific blockers (must fix before retry)

1. **QA-dec2-01 / QA-dec2-02 (P1)** — Math Gym still repeats prompts under forced RNG.
   - Evidence: `consec=[(2…7, '(-7) + 8 = ?')]`; set was `['8² = ?', '(-7) + 8 = ?' ×7]`.
   - Code has `nextGymQ` / `seen` in `js/tabs.js`, but after 24 retries with a locked `Math.random` it still accepts a duplicate. De-dupe must guarantee a different prompt (or fail closed) when the pool is exhausted under adversarial RNG.
2. **QA-dec2-05** — `#/mplay` `.jtitle` still clipped at 390.

## Other e2e noise (not fully triaged; full suite did not finish cleanly)

Clusters among the 98 FAILs: diagnosis (~21), i18n Hindi English leftovers (~15), lessons / lessons(hi) (~19), layout (~5), network cold-load over 500 KB (Class 2/7/9), B-035 / B-036 / B-012 / B-009 and others. Shard 1 hung on a Playwright click waiting for a disabled control. Treat as **suite not green**; re-run after the gym P1 fix.

## What was ready in the working tree (not deployed)

Uncommitted v34–v35 work: ceramic hover/tilt + animated hamsa logo, desktop nav / settings / route / legal / 44px fixes, probe + generator de-dupe, Khan-style mastery cues, SW `mathbridge-v35`, reports, e2e additions.

## Next step

1. `frontend-developer`: make gym session de-dupe pass `QA-dec2-01` / `QA-dec2-02` under the forced-RNG test; fix title clip for `QA-dec2-05`.
2. `qa-tester`: verify those three, then full local suite green.
3. Re-invoke release-manager for commit + deploy to `150.136.85.255` / pillalu.in.
