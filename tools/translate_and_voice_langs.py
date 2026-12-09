#!/usr/bin/env python3
"""Translate Pillalu's 16 Science Labs into Telugu (te), Tamil (ta), Kannada (kn),
Malayalam (ml), and Marathi (mr), and record studio neural MP3 voices with edge-tts.

Creates:
  - Enriched data/science.json (adds te, ta, kn, ml, mr to all 16 topics)
  - audio/f-{te,ta,kn,ml,mr}/<fnv1a>.mp3
  - data/voice/f-{te,ta,kn,ml,mr}.json
"""
import asyncio, json, os, re, struct, sys, time, urllib.request, urllib.parse, urllib.error
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCI_PATH = os.path.join(ROOT, 'data', 'science.json')
I18N_PATH = os.path.join(ROOT, 'js', 'i18n.js')
AUDIO_DIR = os.path.join(ROOT, 'audio')
VOICE_INDEX_DIR = os.path.join(ROOT, 'data', 'voice')

LANGS = {
    'te': ('Telugu', 'te-IN-ShrutiNeural'),
    'ta': ('Tamil', 'ta-IN-PallaviNeural'),
    'kn': ('Kannada', 'kn-IN-SapnaNeural'),
    'ml': ('Malayalam', 'ml-IN-SobhanaNeural'),
    'mr': ('Marathi', 'mr-IN-AarohiNeural'),
}
RATE = '+6%'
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

def collect_nodes(o, acc):
    if isinstance(o, dict):
        if isinstance(o.get('en'), str):
            acc.append(o)
        else:
            for v in o.values():
                collect_nodes(v, acc)
    elif isinstance(o, list):
        for v in o:
            collect_nodes(v, acc)

def gtx_translate_one(code, text):
    q = urllib.parse.quote(text)
    u = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl={code}&dt=t&q={q}"
    for attempt in range(4):
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode('utf-8'))
            return ''.join(x[0] for x in data[0] if x and x[0]).strip()
        except Exception:
            if attempt == 3:
                return text
            time.sleep(1.0 * (attempt + 1))

async def translate_lang_async(code, lname, missing):
    sem = asyncio.Semaphore(8)
    loop = asyncio.get_event_loop()
    done = 0
    async def do_one(node):
        nonlocal done
        async with sem:
            tr = await loop.run_in_executor(None, gtx_translate_one, code, node['en'])
            if tr:
                node[code] = tr
            done += 1
            if done % 80 == 0 or done == len(missing):
                print(f"  [{code}] {done}/{len(missing)}", flush=True)
    await asyncio.gather(*(do_one(n) for n in missing))

async def translate_science():
    sci = json.load(open(SCI_PATH, encoding='utf-8'))
    nodes = []
    collect_nodes(sci['topics'], nodes)
    print(f"Science topics: {len(sci['topics'])}, translatable nodes: {len(nodes)}", flush=True)

    for code, (lname, _) in LANGS.items():
        missing = [n for n in nodes if not n.get(code)]
        if not missing:
            print(f"[{code}] already translated ({len(nodes)} nodes)", flush=True)
            continue
        print(f"[{code}] translating {len(missing)} strings into {lname}...", flush=True)
        await translate_lang_async(code, lname, missing)
        with open(SCI_PATH, 'w', encoding='utf-8') as f:
            json.dump(sci, f, ensure_ascii=False, indent=2)
    return sci

def extract_portal_phrases(code):
    src = open(I18N_PATH, encoding='utf-8').read()
    # Grab the PHRASES.<code > block values
    m = re.search(rf'\b{code}\s*:\s*\{{(.*?)\n    \}}', src, re.S)
    if not m:
        return []
    vals = re.findall(r":\s*'([^']{12,})'", m.group(1))
    return vals

async def record_one(sem, voice_id, out_path, text):
    async with sem:
        sp = speakable(text)
        if not sp or len(sp) < 2:
            return False
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(sp, voice_id, rate=RATE)
                await comm.save(out_path)
                if os.path.exists(out_path) and os.path.getsize(out_path) > 400:
                    return True
            except Exception:
                if attempt == 2:
                    return False
                await asyncio.sleep(1.5 * (attempt + 1))
        return False

async def record_all_voices(sci):
    os.makedirs(VOICE_INDEX_DIR, exist_ok=True)
    sem = asyncio.Semaphore(10)

    for code, (lname, edge_voice) in LANGS.items():
        vkey = f"f-{code}"
        vdir = os.path.join(AUDIO_DIR, vkey)
        os.makedirs(vdir, exist_ok=True)

        # Collect unique sentences to record (Science topics + Portal/UI sentences)
        sentences = {}
        nodes = []
        collect_nodes(sci['topics'], nodes)
        for n in nodes:
            txt = n.get(code)
            if isinstance(txt, str) and len(txt.strip()) > 1:
                sentences[fnv(txt)] = txt
        for txt in extract_portal_phrases(code):
            sentences[fnv(txt)] = txt

        todo = [(h, txt, os.path.join(vdir, f"{h}.mp3")) for h, txt in sentences.items() if not os.path.exists(os.path.join(vdir, f"{h}.mp3"))]
        print(f"[{vkey}] {edge_voice}: {len(sentences)} total clips, {len(todo)} to record...", flush=True)

        if todo:
            tasks = [record_one(sem, edge_voice, path, txt) for _, txt, path in todo]
            res = await asyncio.gather(*tasks)
            ok = sum(1 for r in res if r)
            print(f"[{vkey}] recorded {ok}/{len(todo)} clips", flush=True)

        # Write data/voice/f-{code}.json index of all existing valid mp3 hashes
        have = sorted(
            f[:-4] for f in os.listdir(vdir)
            if f.endswith('.mp3') and os.path.getsize(os.path.join(vdir, f)) > 400
        )
        with open(os.path.join(VOICE_INDEX_DIR, f"{vkey}.json"), 'w', encoding='utf-8') as f:
            json.dump({'v': vkey, 'k': ' '.join(have)}, f)
        print(f"[{vkey}] index written: {len(have)} clips ready", flush=True)

async def run():
    sci = await translate_science()
    await record_all_voices(sci)
    print("ALL 5 LANGUAGES TRANSLATED & RECORDED!", flush=True)

def main():
    asyncio.run(run())

if __name__ == '__main__':
    main()
