# MathBridge team and workflow

Nine specialist agents build and guard the app. They live in `.claude/agents/`. The human owner makes the final calls listed at the bottom.

## Who does what

| Agent | Owns | Writes | May change product code? |
|---|---|---|---|
| `product-manager` | what we build and in what order | `docs/BACKLOG.md`, `docs/PRODUCT_SPEC.md` | no |
| `ux-designer` | layout, navigation, reading load, accessibility | `docs/DESIGN.md`, `css/app.css`, layout parts of `js/roles.js` | yes (layout only) |
| `frontend-developer` | features and bug fixes | `js/*`, `index.html`, `sw.js`, data wiring | yes |
| `qa-tester` | finding bugs, proving fixes, the regression suite | `tools/e2e.py`, `docs/reports/qa.md` | **no**: files bugs, never fixes them |
| `kid-tester` | what a real child would find confusing or boring | `docs/reports/kid.md` | no |
| `maths-scholar` | correctness of maths, NCERT mapping, pedagogy | `data/lessons.json`, `probes.json`, `graph.json`, `ncert.json` links | content only |
| `localization-editor` | Hindi, plain wording, reading level | Hindi values in `data/ui.json` and data files | text only |
| `privacy-security` | child privacy, data handling, security headers | `docs/PRIVACY.md`, `docs/reports/privacy.md` | no |
| `release-manager` | deploys and live checks | `deploy/`, `docs/reports/release.md` | deploy only |

Separation matters: the agent that finds a bug is not the agent that fixes it, and neither closes it alone. QA closes.

## The bug loop

1. **Report.** Any agent writes findings to its own file in `docs/reports/` (never to `BACKLOG.md`, to avoid edit clashes). Each finding: title, severity, steps to repeat, expected, actual, evidence (screenshot path or console text).
2. **Triage.** `product-manager` merges reports into `docs/BACKLOG.md` with a number, severity and acceptance criteria.
   - **P0**: data loss, crash, blank screen, a role cannot use the app, privacy leak.
   - **P1**: a core flow is broken or a child would be stuck or confused.
   - **P2**: polish, wording, small layout problems.
   - **P3**: ideas.
3. **Fix.** `frontend-developer` (or `ux-designer`, `maths-scholar`, `localization-editor` for their files) fixes, runs `node tools/check.js`, sets the status to `fixed, needs verify` with a one-line note.
4. **Verify.** `qa-tester` repeats the exact steps and runs the whole regression suite. Passing closes the issue. Failing reopens it with new evidence.
5. **Repeat** until no P0 or P1 is open. **Maximum three rounds per issue**; then it goes to the owner with two or three options.
6. **Release.** `release-manager` deploys only when `python3 tools/e2e.py` passes, `node tools/check.js` passes and no P0 or P1 is open. It then checks the live site.
7. **Learn.** Every closed bug gets a test in `tools/e2e.py` so it cannot come back.

## Rules every agent follows

- Project folder: `/Users/suhaan/Desktop/MathBridge`. Read `docs/PRODUCT_SPEC.md` and `docs/RESEARCH.md` first.
- **Never** put credentials in a file, a report or a request. Never print or copy `~/.ssh` keys.
- **Never** touch the old server `150.136.87.27`. The only server is `150.136.85.255` (maths.yasam.in), and only `release-manager` deploys.
- No third-party scripts, fonts, analytics or trackers. No tracking of children. Keep it plain HTML, JS and inline SVG that works offline on a cheap phone.
- Every visible string exists in English and Hindi (`data/ui.json`). Any new string must pass `node tools/check.js`.
- Tests use the local server at `http://localhost:8080` (start with `python3 -m http.server 8080` in the project folder if it is not running). Use the live site `https://maths.yasam.in` read-only.
- Playwright for Python is installed (`python3 -c "import playwright"`). Test at 320, 360, 390 and 768 px wide. Save screenshots under `/private/tmp/claude-501/-Users-suhaan-Desktop-MathBridge/234b41cf-9890-44c0-9436-c1dba067f114/scratchpad/` and cite them.
- Be honest: say what you did not test. A passing test you did not run is a lie.

## Definition of done

Works for student, parent and teacher; works offline; en and hi complete; no console errors; keyboard and screen-reader reachable; tap targets at least 44 px; `node tools/check.js` and `python3 tools/e2e.py` pass; the live site is verified after deploy.

## Escalate to the owner

Anything involving money, accounts on other services (Google Cloud, email), legal questions (child consent), deleting data, the old server, changing the product's principles, or a bug that survives three rounds.
