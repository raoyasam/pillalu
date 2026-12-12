#!/usr/bin/env python3
"""Record expressive neural MP3 voices for Pillalu English (Storybooks + Reading Comprehension)
and Life Skills & Calm Corner using en-IN-NeerjaExpressiveNeural (EN) + hi-IN-SwaraNeural (HI),
then update data/voice/f-en.json and data/voice/f-hi.json."""
import asyncio, json, os, re, struct
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT, 'audio')
VOICE_INDEX_DIR = os.path.join(ROOT, 'data', 'voice')
VOICES = {
    'en': ('f-en', 'en-IN-NeerjaExpressiveNeural', '+4%'),
    'hi': ('f-hi', 'hi-IN-SwaraNeural', '+6%'),
}
EMOJI = re.compile(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]')

def fnv(s):
    b = s.encode('utf-16-le')
    x = 2166136261
    for u in struct.unpack('<%dH' % (len(b) // 2), b):
        x ^= u
        x = (x * 16777619) & 0xffffffff
    return '%08x' % x

def speakable(s):
    s = re.sub(r'<[^>]+>', '', s)
    s = EMOJI.sub('', s)
    s = s.replace('➜', ', ').replace('→', ', ').replace('…', '... ')
    return re.sub(r'\s+', ' ', s).strip()

def collect_from_english(eng):
    out = {'en': {}, 'hi': {}}
    for st in eng.get('stories', []):
        for pg in st.get('pages', []):
            for l in ('en', 'hi'):
                if isinstance(pg.get(l), str):
                    out[l][fnv(pg[l])] = pg[l]
        m = st.get('moral', {})
        for l in ('en', 'hi'):
            if isinstance(m.get(l), str):
                out[l][fnv(m[l])] = m[l]
    for cp in eng.get('comprehensions', []):
        if isinstance(cp.get('text'), str):
            out['en'][fnv(cp['text'])] = cp['text']
    return out

def collect_from_lifeskills(ls):
    out = {'en': {}, 'hi': {}}
    for tp in ls.get('topics', []):
        for field in ('short', 'breathe', 'script', 'reminder'):
            obj = tp.get(field)
            if isinstance(obj, dict):
                for l in ('en', 'hi'):
                    if isinstance(obj.get(l), str):
                        out[l][fnv(obj[l])] = obj[l]
                        # Also hash with quote/prefix if rendered with quotes/emoji
                        if field == 'script':
                            q = '“' + obj[l] + '”'
                            out[l][fnv(q)] = q
                        if field == 'reminder':
                            r = '🌟 ' + obj[l]
                            out[l][fnv(r)] = r
        for step in tp.get('steps', []):
            if isinstance(step, dict):
                for l in ('en', 'hi'):
                    if isinstance(step.get(l), str):
                        out[l][fnv(step[l])] = step[l]
    return out

async def record_one(sem, voice_id, rate, out_path, text):
    async with sem:
        sp = speakable(text)
        if not sp or len(sp) < 2:
            return False
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(sp, voice_id, rate=rate)
                await comm.save(out_path)
                if os.path.exists(out_path) and os.path.getsize(out_path) > 400:
                    return True
            except Exception:
                if attempt == 2:
                    return False
                await asyncio.sleep(1.5 * (attempt + 1))
        return False

async def main():
    eng = json.load(open(os.path.join(ROOT, 'data', 'english.json'), encoding='utf-8'))
    ls = json.load(open(os.path.join(ROOT, 'data', 'lifeskills.json'), encoding='utf-8'))
    e_map = collect_from_english(eng)
    l_map = collect_from_lifeskills(ls)

    sem = asyncio.Semaphore(8)
    for lang, (vkey, edge_voice, rate) in VOICES.items():
        merged = {}
        merged.update(e_map[lang])
        merged.update(l_map[lang])
        vdir = os.path.join(AUDIO_DIR, vkey)
        os.makedirs(vdir, exist_ok=True)
        todo = [(h, txt, os.path.join(vdir, f"{h}.mp3")) for h, txt in merged.items() if not os.path.exists(os.path.join(vdir, f"{h}.mp3"))]
        print(f"[{vkey}] {edge_voice}: {len(merged)} sentences, {len(todo)} new clips to record...", flush=True)
        if todo:
            res = await asyncio.gather(*(record_one(sem, edge_voice, rate, path, txt) for _, txt, path in todo))
            print(f"[{vkey}] recorded {sum(1 for r in res if r)}/{len(todo)} clips", flush=True)
        have = sorted(
            f[:-4] for f in os.listdir(vdir)
            if f.endswith('.mp3') and os.path.getsize(os.path.join(vdir, f)) > 400
        )
        with open(os.path.join(VOICE_INDEX_DIR, f"{vkey}.json"), 'w', encoding='utf-8') as f:
            json.dump({'v': vkey, 'k': ' '.join(have)}, f)
        print(f"[{vkey}] updated index: {len(have)} total clips", flush=True)

if __name__ == '__main__':
    asyncio.run(main())
