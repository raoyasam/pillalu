#!/usr/bin/env python3
"""Record MathBridge's voice clips (run on the owner's computer, never on the server).

  python3 tools/voice_build.py            # record anything missing, then rewrite data/voice/<voice>.json
  python3 tools/voice_build.py --list     # only count what would be recorded
  python3 tools/voice_build.py --sample   # short lines at a few rates -> audio/_sample/ (listen, then set --rate)
  python3 tools/voice_build.py --force --rate +8%   # rebuild every kept clip after a rate/voice change

Needs: pip install edge-tts playwright, and the app served at http://localhost:8080 (to read the game phrases).

Voices (Dec 2026): female only — NeerjaExpressive (English, India) and Swara (Hindi), default rate +8%
for a brighter kid-facing delivery. Male voices removed (Classes 1-5 already forced female; saves ~80 MB).

Stories recorded: Class 1-2 learn.json only. Class 3-5 stories are skipped for now (data cost).
Class 6+ chapter text (middle/secondary) and Stuck? lessons still get female clips for optional speaker button.

A clip's file name is the FNV-1a hash of the exact on-screen sentence (MB.hash in js/core.js), so editing a
sentence simply makes a new clip; old clips that no longer match are deleted.
Only our own lesson text is sent to the speech service: no child data, no names."""
import argparse, asyncio, json, os, re, struct, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio')
DEFAULT_RATE = '+8%'
VOICE_IDS = {
    'f-en': 'en-IN-NeerjaExpressiveNeural',
    'f-hi': 'hi-IN-SwaraNeural',
}
STORY_MAX_CLS = 2  # do not record Class 3-5 story panels for now


def fnv(s):
    b = s.encode('utf-16-le'); x = 2166136261
    for u in struct.unpack('<%dH' % (len(b) // 2), b):
        x ^= u; x = (x * 16777619) & 0xffffffff
    return '%08x' % x


EN_D = {2: ('half', 'halves'), 3: ('third', 'thirds'), 4: ('quarter', 'quarters'), 5: ('fifth', 'fifths'), 6: ('sixth', 'sixths'),
        7: ('seventh', 'sevenths'), 8: ('eighth', 'eighths'), 9: ('ninth', 'ninths'), 10: ('tenth', 'tenths'), 12: ('twelfth', 'twelfths')}
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
# Strip emoji / dingbats so TTS does not spell them out
EMOJI = re.compile(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]')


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


def story_cls(tid):
    """c1_count -> 1, c2_groups -> 2, else 0 (unknown / skip stories)."""
    m = re.match(r'^c(\d+)_', tid or '')
    return int(m.group(1)) if m else 0


def collect(base):
    jobs = {k: {} for k in VOICE_IDS}  # voice -> {hash: text}
    def add(lang, text):
        k = 'f-%s' % lang
        jobs[k][fnv(text)] = text
    learn = json.load(open(os.path.join(ROOT, 'data', 'learn.json'), encoding='utf-8'))
    skipped = 0
    for tid, st in learn.items():
        if tid.startswith('_'): continue
        cls = story_cls(tid)
        if cls == 0 or cls > STORY_MAX_CLS:
            skipped += 1
            continue
        for p in st['p']: add('en', p[1]); add('hi', p[2])
        for k in ('big', 'life', 'try'): add('en', st[k][0]); add('hi', st[k][1])
    print('learn stories skipped (Class 3+ or unknown):', skipped)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page()
        # Seed Class 2 so js/junior.js loads (praise phrases live there; Class 3+ stories are skipped above).
        pg.add_init_script("""localStorage.setItem('mathbridge.proto.v1', JSON.stringify({
          v:1, lang:'en', edition:'ganita_2024', name:'Voice', demo:false, role:'student', cls:2,
          mastery:{}, likes:{}, minutes:{}, diag:null, junior:{story:false}}));""")
        pg.goto(base + '/#/home')
        pg.wait_for_function('window.MB && MB.junior && MB.junior.words', timeout=30000)
        words = pg.evaluate("""() => { const W = MB.junior.words, out = [];
            for (const k of ['praise', 'tryAgain', 'pickFirst', 'end3', 'end2', 'end1']) [].concat(W[k]).forEach(o => out.push(o)); return out; }""")
        b.close()
    for o in words: add('en', o['en']); add('hi', o['hi'])
    acc = []
    lessons = json.load(open(os.path.join(ROOT, 'data', 'lessons.json'), encoding='utf-8'))
    leaves({k: v for k, v in lessons.items() if not k.startswith('_')}, acc)
    for lang, text in acc:
        add(lang, text)
    for fname in ('middle.json', 'secondary.json'):
        mid_path = os.path.join(ROOT, 'data', fname)
        if os.path.exists(mid_path):
            mid = json.load(open(mid_path, encoding='utf-8'))
            for cid, st in mid.items():
                if cid.startswith('_'): continue
                for p in st.get('steps', []):
                    add('en', p[1]); add('hi', p[2])
                for k in ('big', 'life', 'tip'):
                    if k in st:
                        add('en', st[k][0]); add('hi', st[k][1])
                w = st.get('why')
                if w and len(w) >= 3:
                    add('en', w[1]); add('hi', w[2])
                ex = st.get('ex')
                if ex and ex.get('q'):
                    add('en', ex['q'][0]); add('hi', ex['q'][1])
    return jobs


async def record(jobs, conc, rate, force):
    import edge_tts
    sem = asyncio.Semaphore(conc); done = [0]; fails = []
    async def one(k, key, text):
        path = os.path.join(OUT, k, key + '.mp3')
        if not force and os.path.exists(path) and os.path.getsize(path) > 1000: return
        voice = VOICE_IDS[k]; say = speakable(text, k[-2:])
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


SAMPLE_LINES = [
    ('en', 'Wow! You counted every mango. Ready for the next one?'),
    ('en', 'Five and five make ten. You did it!'),
    ('hi', 'शाबाश! तुमने सब आम गिन लिए। अगला आज़माओ!'),
    ('hi', 'पाँच और पाँच मिलकर दस। तुमने कर दिखाया!'),
]
SAMPLE_RATES = ('-6%', '+0%', '+5%', '+8%', '+12%')


async def sample():
    import edge_tts
    dest = os.path.join(OUT, '_sample')
    os.makedirs(dest, exist_ok=True)
    n = 0
    for rate in SAMPLE_RATES:
        for i, (lang, text) in enumerate(SAMPLE_LINES):
            voice = VOICE_IDS['f-' + lang]
            name = 'swara' if lang == 'hi' else 'neerja'
            tag = rate.replace('%', 'pct').replace('+', 'p').replace('-', 'm')
            path = os.path.join(dest, '%s_%s_%s_%d.mp3' % (name, tag, lang, i))
            say = speakable(text, lang)
            await edge_tts.Communicate(say, voice, rate=rate).save(path)
            n += 1
            print(' ', path)
    print('wrote', n, 'samples under audio/_sample/ — listen and pass --rate to a full build')


def write_manifest(jobs):
    manifest = {}
    for k, items in jobs.items():
        d = os.path.join(OUT, k); keep = set(); os.makedirs(d, exist_ok=True)
        for key in items:
            if os.path.exists(os.path.join(d, key + '.mp3')): keep.add(key)
        for f in os.listdir(d):
            if f.endswith('.mp3') and f[:-4] not in items: os.remove(os.path.join(d, f))
        manifest[k] = ' '.join(sorted(keep))
    # drop retired male voice folders + indexes
    for dead in ('m-en', 'm-hi'):
        d = os.path.join(OUT, dead)
        if os.path.isdir(d):
            for f in os.listdir(d):
                p = os.path.join(d, f)
                if os.path.isfile(p): os.remove(p)
            try: os.rmdir(d)
            except OSError: pass
        p = os.path.join(ROOT, 'data', 'voice', dead + '.json')
        if os.path.exists(p): os.remove(p)
    vd = os.path.join(ROOT, 'data', 'voice'); os.makedirs(vd, exist_ok=True)
    for k, keys in manifest.items():
        with open(os.path.join(vd, k + '.json'), 'w', encoding='utf-8') as f:
            json.dump({'k': keys}, f, separators=(',', ':'))
    old = os.path.join(ROOT, 'data', 'voice.json')
    if os.path.exists(old): os.remove(old)
    print('data/voice/<voice>.json written (female only)')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--list', action='store_true')
    ap.add_argument('--sample', action='store_true', help='write rate comparison clips to audio/_sample/')
    ap.add_argument('--force', action='store_true', help='rebuild clips even if they already exist')
    ap.add_argument('--rate', default=DEFAULT_RATE, help='Edge TTS rate, e.g. +8%% or +5%% (default %s)' % DEFAULT_RATE)
    ap.add_argument('--base', default='http://localhost:8080')
    ap.add_argument('--jobs', type=int, default=5)
    a = ap.parse_args()
    if a.sample:
        asyncio.run(sample()); return
    # apply rate to this run (VOICES used only via VOICE_IDS + rate arg)
    jobs = collect(a.base)
    for k, v in jobs.items(): print(k, len(v), 'sentences @', a.rate)
    if a.list: return
    n, fails = asyncio.run(record(jobs, a.jobs, a.rate, a.force))
    print('new clips:', n, 'failed:', len(fails)); [print('  FAIL', *f) for f in fails[:10]]
    write_manifest(jobs)
    if fails: sys.exit(1)


if __name__ == '__main__':
    main()
