#!/usr/bin/env python3
"""Pillalu anonymous counts: what children did, never who (see docs/PRIVACY.md, "Anonymous counts").

  python3 tools/stats.py            # last 7 days
  python3 tools/stats.py 30         # last 30 days

Reads /var/log/caddy/count.log* on the server over SSH (key ~/.ssh/mathbridge_oracle) and prints totals.
Each line is one event with no address, browser, cookie or id, so "visitors" cannot be counted, only events."""
import collections, datetime, json, os, subprocess, sys
from urllib.parse import urlsplit, parse_qs

HOST = os.environ.get('PILLALU_HOST', 'ubuntu@150.136.85.255')
KEY = os.path.expanduser('~/.ssh/mathbridge_oracle')
days = int(sys.argv[1]) if len(sys.argv) > 1 else 7
since = datetime.datetime.now().timestamp() - days * 86400

raw = subprocess.run(['ssh', '-i', KEY, '-o', 'BatchMode=yes', HOST, 'sudo sh -c "zcat -f /var/log/caddy/count.log* 2>/dev/null"'],
                     capture_output=True, text=True, timeout=120).stdout
ev = []
for line in raw.splitlines():
    try:
        o = json.loads(line)
        if o.get('ts', 0) < since: continue
        u = urlsplit(o['request']['uri'])
        if u.path != '/c': continue   # only the app's anonymous pings (older log lines also held page-file requests)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        q['day'] = datetime.datetime.fromtimestamp(o['ts']).strftime('%a %d %b')
        ev.append(q)
    except Exception:
        pass

def table(title, rows, n=15):
    print('\n' + title)
    if not rows: print('  (none)'); return
    w = max(len(str(k)) for k, _ in rows[:n])
    for k, v in rows[:n]: print('  %-*s %6s' % (w, k, v))

C = collections.Counter
print('Pillalu, last %d days: %d events (anonymous; no visitor counts by design)' % (days, len(ev)))
table('Events per day', sorted(C(e['day'] for e in ev).items(), key=lambda x: datetime.datetime.strptime(x[0] + ' 2026', '%a %d %b %Y')), 40)
table('First visits by class', sorted(C(e.get('c', '?') for e in ev if e.get('e') == 'start').items(), key=lambda x: int(x[0]) if x[0].isdigit() else 99), 12)
table('First-visit goal', C(e.get('g', '?') for e in ev if e.get('e') == 'start').most_common())
table('Screens opened', C(e.get('p', '?') for e in ev if e.get('e') == 'v').most_common())
table('Language of screens', C(e.get('l', '?') for e in ev if e.get('e') == 'v').most_common())
table('Screens by class', sorted(C(e.get('c', '?') for e in ev if e.get('e') == 'v').items(), key=lambda x: int(x[0]) if x[0].isdigit() else 99), 13)
done = [e for e in ev if e.get('e') == 'done']
stars = collections.defaultdict(list)
for e in done: stars[e.get('t', '?')].append(int(e.get('s', 0)) if e.get('s', '').isdigit() else 0)
table('Games and quizzes finished (times, average stars)', [(t, '%d  %.1f★' % (len(s), sum(s) / len(s))) for t, s in sorted(stars.items(), key=lambda x: -len(x[1]))], 20)
hard = [(t, '%.1f★ of %d' % (sum(s) / len(s), len(s))) for t, s in stars.items() if len(s) >= 5]
table('Hardest (lowest average stars, 5+ plays)', sorted(hard, key=lambda x: float(x[1].split('★')[0])), 10)
table('NCERT PDFs opened by class', C(e.get('c', '?') for e in ev if e.get('e') == 'pdf').most_common())
table('Exam Prep Karo opens by class', C(e.get('c', '?') for e in ev if e.get('e') == 'examprep').most_common())
