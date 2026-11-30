#!/usr/bin/env python3
"""Record MathBridge's voice clips (run on the owner's computer, never on the server).

  python3 tools/voice_build.py            # record anything missing, then rewrite data/voice/<voice>.json
  python3 tools/voice_build.py --list     # only count what would be recorded

Needs: pip install edge-tts playwright, and the app served at http://localhost:8080 (to read the game phrases).
Voices (owner's choice, 28 Nov 2026): female Neerja (English, India) and Swara (Hindi); male Prabhat and Madhur.
Classes 1-5 (stories and game phrases) are recorded in the female voice only; Class 6+ lessons in both.
A clip's file name is the FNV-1a hash of the exact on-screen sentence (MB.hash in js/core.js), so editing a
sentence simply makes a new clip; old clips that no longer match are deleted.
Only our own lesson text is sent to the speech service: no child data, no names."""
import argparse, asyncio, json, os, re, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio')
VOICES = {'f-en': ('en-IN-NeerjaExpressiveNeural', '-6%'), 'f-hi': ('hi-IN-SwaraNeural', '-6%'),
          'm-en': ('en-IN-PrabhatNeural', '-4%'), 'm-hi': ('hi-IN-MadhurNeural', '-4%')}


def fnv(s):
    b = s.encode('utf-16-le'); x = 2166136261
    for u in struct.unpack('<%dH' % (len(b) // 2), b):
        x ^= u; x = (x * 16777619) & 0xffffffff
    return '%08x' % x


EN_D = {2: ('half', 'halves'), 3: ('third', 'thirds'), 4: ('quarter', 'quarters'), 5: ('fifth', 'fifths'), 6: ('sixth', 'sixths'),
        7: ('seventh', 'sevenths'), 8: ('eighth', 'eighths'), 9: ('ninth', 'ninths'), 10: ('tenth', 'tenths'), 12: ('twelfth', 'twelfths')}
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-➿⬀-⯿️‍⃣]')


def frac(m, lang):
    a, b = m.group(1).strip(), m.group(2).strip()
    if not (re.fullmatch(r'[0-9]+', a) and re.fullmatch(r'[0-9]+', b)):
        return '%s %s %s' % (a, 'बटा' if lang == 'hi' else 'over', b)
    a, b = int(a), int(b)
    if lang == 'hi':
        if (a, b) == (1, 2): return 'आधा'
        if b == 4 and a in (1, 3): return {1: 'एक चौथाई', 3: 'तीन चौथाई'}[a]
        return '%d बटा %d' % (a, b)
    if b in EN_D and a <= 12:
        if (a, b) == (1, 2): return 'one half'
        return '%s %s' % (NUM[a], EN_D[b][0] if a == 1 else EN_D[b][1])
    return '%d over %d' % (a, b)


def speakable(s, lang):
    hi0 = lang == 'hi'
    s = s.replace('²', ' का वर्ग' if hi0 else ' squared').replace('³', ' का घन' if hi0 else ' cubed')
    s = s.replace('√', ' वर्गमूल ' if hi0 else ' square root of ').replace('π', ' पाई ' if hi0 else ' pi ').replace('°', ' डिग्री' if hi0 else ' degrees')
    s = re.sub(r'\{([^{}/]+)/([^{}]+)\}', lambda m: frac(m, lang), s)
    s = re.sub(r'<[^>]+>', '', s)
    s = EMOJI.sub('', s)
    hi = lang == 'hi'
    s = s.replace('½', ' आधा ' if hi else ' half ')
    s = re.sub(r'\s*×\s*', ' गुणा ' if hi else ' times ', s)
    s = re.sub(r'\s*÷\s*', ' भाग ' if hi else ' divided by ', s)
    s = re.sub(r'(?<=\d)\s*[−-]\s*(?=\d)', ' घटा ' if hi else ' minus ', s)
    s = re.sub(r'\s*−\s*', ' घटा ' if hi else ' minus ', s)
    s = re.sub(r'(?<=\d)\s*>\s*(?=[\d₹])', ' से बड़ा है ' if hi else ' is more than ', s)
    s = re.sub(r'(?<=\d)\s*<\s*(?=[\d₹])', ' से छोटा है ' if hi else ' is less than ', s)
    s = re.sub(r'\s+=\s+', ' बराबर ' if hi else ' equals ', s)
    s = re.sub(r'\s+\+\s+', ' जमा ' if hi else ' plus ', s)
    s = s.replace('➜', ', ').replace('→', ', ').replace('…', '... ')
    return re.sub(r'\s+', ' ', s).strip()


def leaves(o, acc):
    """every {en, hi} sentence in lessons.json (task sentences with [n] tokens are filled in later, so skipped)"""
    if isinstance(o, dict):
        if isinstance(o.get('en'), str):
            for l in ('en', 'hi'):
                v = o.get(l)
                if isinstance(v, str) and len(v) > 1 and '[' not in v: acc.append((l, v))
        else:
            for v in o.values(): leaves(v, acc)
    elif isinstance(o, list):
        for v in o: leaves(v, acc)


def collect(base):
    jobs = {k: {} for k in VOICES}   # voice -> {hash: (lang, text)}
    def add(g, lang, text):
        k = '%s-%s' % (g, lang); jobs[k][fnv(text)] = text
    learn = json.load(open(os.path.join(ROOT, 'data', 'learn.json'), encoding='utf-8'))
    for tid, st in learn.items():
        if tid.startswith('_'): continue
        for p in st['p']: add('f', 'en', p[1]); add('f', 'hi', p[2])
        for k in ('big', 'life', 'try'): add('f', 'en', st[k][0]); add('f', 'hi', st[k][1])
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(); pg.goto(base + '/'); pg.wait_for_function('window.MB && MB.junior && MB.junior.words')
        words = pg.evaluate("""() => { const W = MB.junior.words, out = [];
            for (const k of ['praise', 'tryAgain', 'pickFirst', 'end3', 'end2', 'end1']) [].concat(W[k]).forEach(o => out.push(o)); return out; }""")
        b.close()
    for o in words: add('f', 'en', o['en']); add('f', 'hi', o['hi'])
    acc = []
    lessons = json.load(open(os.path.join(ROOT, 'data', 'lessons.json'), encoding='utf-8'))
    leaves({k: v for k, v in lessons.items() if not k.startswith('_')}, acc)
    for lang, text in acc:
        for g in ('f', 'm'): add(g, lang, text)
    for fname in ('middle.json', 'secondary.json'):
        mid_path = os.path.join(ROOT, 'data', fname)
        if os.path.exists(mid_path):
            mid = json.load(open(mid_path, encoding='utf-8'))
            for cid, st in mid.items():
                if cid.startswith('_'): continue
                for p in st.get('steps', []):
                    for g in ('f', 'm'): add(g, 'en', p[1]); add(g, 'hi', p[2])
                for k in ('big', 'life', 'tip'):
                    if k in st:
                        for g in ('f', 'm'): add(g, 'en', st[k][0]); add(g, 'hi', st[k][1])
                w = st.get('why')
                if w and len(w) >= 3:
                    for g in ('f', 'm'): add(g, 'en', w[1]); add(g, 'hi', w[2])
                ex = st.get('ex')
                if ex and ex.get('q'):
                    for g in ('f', 'm'): add(g, 'en', ex['q'][0]); add(g, 'hi', ex['q'][1])
    return jobs


async def record(jobs, conc):
    import edge_tts
    sem = asyncio.Semaphore(conc); done = [0]; fails = []
    async def one(k, key, text):
        path = os.path.join(OUT, k, key + '.mp3')
        if os.path.exists(path) and os.path.getsize(path) > 1000: return
        voice, rate = VOICES[k]; say = speakable(text, k[-2:])
        if not say: return
        async with sem:
            for attempt in range(4):
                try:
                    await edge_tts.Communicate(say, voice, rate=rate).save(path + '.part')
                    os.replace(path + '.part', path); done[0] += 1
                    if done[0] % 50 == 0: print('  recorded', done[0], flush=True)
                    return
                except Exception as e:
                    await asyncio.sleep(2 + attempt * 3); err = e
            fails.append((k, key, str(err)[:80]))
    tasks = []
    for k, items in jobs.items():
        os.makedirs(os.path.join(OUT, k), exist_ok=True)
        for key, text in items.items(): tasks.append(one(k, key, text))
    await asyncio.gather(*tasks)
    return done[0], fails


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--list', action='store_true'); ap.add_argument('--base', default='http://localhost:8080')
    ap.add_argument('--jobs', type=int, default=5); a = ap.parse_args()
    jobs = collect(a.base)
    for k, v in jobs.items(): print(k, len(v), 'sentences')
    if a.list: return
    n, fails = asyncio.run(record(jobs, a.jobs))
    print('new clips:', n, 'failed:', len(fails)); [print('  FAIL', *f) for f in fails[:10]]
    manifest = {}
    for k, items in jobs.items():
        d = os.path.join(OUT, k); keep = set()
        for key in items:
            if os.path.exists(os.path.join(d, key + '.mp3')): keep.add(key)
        for f in os.listdir(d):   # clips for sentences that were edited or removed
            if f.endswith('.mp3') and f[:-4] not in items: os.remove(os.path.join(d, f))
        manifest[k] = ' '.join(sorted(keep))
    vd = os.path.join(ROOT, 'data', 'voice'); os.makedirs(vd, exist_ok=True)
    for k, keys in manifest.items():   # one small list per voice, so a phone fetches only the voice it uses
        with open(os.path.join(vd, k + '.json'), 'w', encoding='utf-8') as f:
            json.dump({'k': keys}, f, separators=(',', ':'))
    old = os.path.join(ROOT, 'data', 'voice.json')
    if os.path.exists(old): os.remove(old)
    print('data/voice/<voice>.json written')
    if fails: sys.exit(1)


if __name__ == '__main__':
    main()
