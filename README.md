# Pillalu

Free, offline-first NCERT learning for Indian children (Classes 1–10): Maths, Science, English, and life skills. Plain HTML, JavaScript, and inline SVG. No ads, no accounts required. Live at [pillalu.in](https://pillalu.in/).

Source is MIT licensed. Progress stays on the device. Audio clips are downloaded on demand and are not in this repository.

```sh
sh serve.sh            # then open the printed address (phones on the same Wi-Fi work too)
node tools/check.js    # validates the data and simulates the diagnosis
```

It must be served over http, not opened by double-click, because it loads JSON. After one visit it works offline.

## Where things live
- `data/graph.json`   concepts, prerequisites (`requires`), class, star-map position, per-edition NCERT refs, home tip
- `data/probes.json`  one diagnostic question per concept
- `data/lessons.json` lessons, all in the fixed pattern hook > touch > draw > symbols > 3 methods > like
- `data/ncert.json`   official NCERT maths books, Classes 1-10 (2026-27): every chapter, its PDF code, and our own links from chapters to concepts (`concepts` + `evidence`)
- `data/ui.json`      interface strings; every text is `{en, hi}`, add a language by adding a key
- `js/graph.js`       graph + "Why am I stuck?" walk-down logic (pure, tested in node)
- `js/roles.js`       welcome gate (student / parent / teacher), local demo accounts, textbook map, parent and teacher areas
- `js/widgets.js`     drag/stretch widgets (bars, cutbars, grid, fill, methods) - reused by lessons via JSON

## Adding a concept
1. Add it to `graph.json` with `requires`. It appears on the star map and in diagnosis automatically.
2. Add a probe in `probes.json` (otherwise diagnosis treats it as an assumed gap).
3. Add a lesson in `lessons.json` using existing widgets: no JS needed. A new kind of interaction needs a new widget.

## Known gaps
- Chapter names for the current books are verified from NCERT's own PDFs; the links from chapters to concepts are our curation and need a teacher's review. The older-edition refs in `graph.json` are still drafts (`"v": false`).
- Accounts are local-only (PIN on this phone). Real login (Google or email code, child profiles, class codes) is designed in `docs/PRODUCT_SPEC.md` but not built.
- Hindi is first-draft and needs a native/maths-teacher review.
- Progress is stored in this browser only (localStorage). The sample parent report is built from it.


## Docs
- `docs/PRODUCT_SPEC.md`  roles, navigation, features in priority order, accounts design, roadmap
- `docs/RESEARCH.md`  NCERT findings, competitor patterns, the child-privacy law, login options (with sources and confidence)
- `docs/PLAN.md`  hosting and infrastructure
- `deploy/`  server setup, Caddyfile, `deploy.sh`
