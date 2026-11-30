---
description: Run one MathBridge improvement cycle with the agent team (discover, triage, fix, verify, release). Optional argument = a focus area, e.g. "textbook tab" or "Hindi".
---
Run one full improvement cycle for MathBridge using the team in `.claude/agents/` and the rules in `docs/TEAM.md`. Focus (optional): $ARGUMENTS

1. **Discover** (in parallel, in the background): `qa-tester`, `kid-tester`, `maths-scholar`, `ux-designer`, `privacy-security`. Each writes only to `docs/reports/`.
2. **Triage**: run `product-manager` to merge all reports into `docs/BACKLOG.md` with severity, owner and acceptance criteria, and to name the next five items.
3. **Fix**: run `frontend-developer` (code), `ux-designer` (layout), `maths-scholar` (content), `localization-editor` (Hindi) on their items, highest severity first. Each marks items `fixed, needs verify`.
4. **Verify**: run `qa-tester` to repeat every fixed item's steps and the whole suite. It closes or reopens. If anything is reopened go to step 3. Stop after three rounds per issue and escalate to the owner.
5. **Release**: when no P0 or P1 is open and both test suites pass, run `release-manager`.
6. **Report** to the owner: what was found, fixed, shipped, what is still open, and anything that needs their decision. Keep it short.

When a named subagent type is not available in this session, start a general-purpose agent and tell it to read its role file in `.claude/agents/` first.
