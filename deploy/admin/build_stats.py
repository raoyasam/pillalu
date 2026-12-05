#!/usr/bin/env python3
"""Pillalu owner dashboard data: adds up the anonymous count log into totals (docs/PRIVACY.md, "Anonymous counts").

Runs on the server every 10 minutes (/etc/cron.d/pillalu-stats) and writes /var/www/pillalu-admin/stats.json,
which only the password-protected /admin page can read. Output holds totals only: no log lines, no ids, no times
finer than a day. Visitors come from the id-free 'day' ping (one per phone per day, js/core.js MB.visitPing).

  python3 build_stats.py [log-glob] [out-file]
"""
import collections, datetime, glob, gzip, json, os, sys
from urllib.parse import urlsplit, parse_qs

LOGS = sys.argv[1] if len(sys.argv) > 1 else '/var/log/caddy/count.log*'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/var/www/pillalu-admin/stats.json'
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))
now = datetime.datetime.now(IST)
today = now.date()
C = collections.Counter


def lines():
    for f in sorted(glob.glob(LOGS)):
        op = gzip.open if f.endswith('.gz') else open
        try:
            with op(f, 'rt', errors='replace') as fh:
                yield from fh
        except OSError:
            pass


ev = []
for line in lines():
    try:
        o = json.loads(line)
        u = urlsplit(o['request']['uri'])
        if u.path != '/c':
            continue
        q = {k: v[0][:40] for k, v in parse_qs(u.query).items()}
        if not q.get('e'):
            continue
        q['_d'] = datetime.datetime.fromtimestamp(o['ts'], IST).date()
        ev.append(q)
    except Exception:
        pass


def since(n):
    lo = today - datetime.timedelta(days=n - 1)
    return [e for e in ev if e['_d'] >= lo]


def monday(d):
    return d - datetime.timedelta(days=d.weekday())


def num(x):
    return int(x) if str(x).isdigit() else 99


day = [e for e in ev if e['e'] == 'day']

# Per-day series, last 60 days (visitors = 'day' pings that day)
days = []
by_day = collections.defaultdict(C)
for e in ev:
    k = e['_d']
    if e['e'] == 'day':
        by_day[k]['visitors'] += 1
        by_day[k]['new' if e.get('r') == 'new' else 'returning'] += 1
    elif e['e'] == 'v':
        by_day[k]['screens'] += 1
    elif e['e'] == 'done':
        by_day[k]['done'] += 1
for i in range(59, -1, -1):
    d = today - datetime.timedelta(days=i)
    c = by_day.get(d, C())
    days.append({'d': d.isoformat(), 'visitors': c['visitors'], 'new': c['new'], 'returning': c['returning'],
                 'screens': c['screens'], 'done': c['done']})

# Weekly and monthly visitors: phones whose first visit of that week / month fell on that day (w=1 / m=1)
weeks = C(monday(e['_d']).isoformat() for e in day if e.get('w') == '1')
months = C(e['_d'].strftime('%Y-%m') for e in day if e.get('m') == '1')
wk_keys = [(monday(today) - datetime.timedelta(weeks=i)).isoformat() for i in range(11, -1, -1)]

m30 = since(30)
d30 = [e for e in m30 if e['e'] == 'day']
done30 = [e for e in m30 if e['e'] == 'done']
stars = collections.defaultdict(list)
for e in done30:
    stars[e.get('t', '?')].append(num(e.get('s', 0)) if str(e.get('s', '')).isdigit() else 0)
chapters = sorted(([t, len(s), round(sum(s) / len(s), 1)] for t, s in stars.items()), key=lambda x: -x[1])

out = {
    'built': now.strftime('%d %b %Y, %H:%M IST'),
    'first': min((e['_d'] for e in day), default=today).isoformat(),
    'kpi': {
        'today': by_day.get(today, C())['visitors'],
        'newToday': by_day.get(today, C())['new'],
        'week': weeks.get(monday(today).isoformat(), 0),
        'month': months.get(today.strftime('%Y-%m'), 0),
        'new30': sum(1 for e in d30 if e.get('r') == 'new'),
        'done30': len(done30),
    },
    'days': days,
    'weeks': [[k, weeks.get(k, 0)] for k in wk_keys],
    'ret30': [[k, C(e.get('r') for e in d30).get(k, 0)] for k in ('new', '1d', '2-7d', '8-30d', '31d+')],
    'class30': sorted(C(e.get('c') or '?' for e in d30).items(), key=lambda x: num(x[0])),
    'lang30': C(e.get('l') or '?' for e in d30).most_common(),
    'src30': C(e.get('s') or '?' for e in m30 if e['e'] == 'in').most_common(20),
    'screens30': C(e.get('p') or '?' for e in m30 if e['e'] == 'v').most_common(20),
    'chapters30': chapters[:25],
    'hardest30': sorted([c for c in chapters if c[1] >= 5], key=lambda x: x[2])[:10],
    'goals30': C(e.get('g') or '?' for e in m30 if e['e'] == 'start').most_common(),
    'pdf30': sorted(C(e.get('c') or '?' for e in m30 if e['e'] == 'pdf').items(), key=lambda x: num(x[0])),
    'exam30': sum(1 for e in m30 if e['e'] == 'examprep'),
    'bites30': sum(1 for e in m30 if e['e'] == 'bite'),
}

os.makedirs(os.path.dirname(OUT), exist_ok=True)
tmp = OUT + '.tmp'
with open(tmp, 'w') as f:
    json.dump(out, f, separators=(',', ':'))
os.chmod(tmp, 0o644)
os.replace(tmp, OUT)
