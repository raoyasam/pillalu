#!/usr/bin/env python3
"""Generate Pillalu voice clips using Google Gemini 2.5 Flash TTS (local only, never on server).

Usage:
  python3 tools/gemini_voice_build.py --key-file /path/to/key --scope science
  python3 tools/gemini_voice_build.py --key-file /path/to/key --scope maths
  python3 tools/gemini_voice_build.py --key-file /path/to/key --scope all

Features:
- Uses gemini-2.5-flash-preview-tts (prebuiltVoiceConfig: Kore) -> 24kHz PCM -> 48kbps MP3 via ffmpeg.
- Resumable: tracks completed Gemini hashes in tools/.gemini_done.json so re-runs pick up right where quota paused.
- Updates data/voice/f-en.json and data/voice/f-hi.json after every batch so generated clips work immediately.
"""
import argparse, base64, json, os, re, struct, subprocess, sys, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio")
MANIFEST_DIR = os.path.join(ROOT, "data", "voice")
DONE_FILE = os.path.join(ROOT, "tools", ".gemini_done.json")
MODEL = "gemini-2.5-flash-preview-tts"
VOICE_NAME = "Kore"
EMOJI = re.compile(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\uFE0F\u200D]')

def fnv(s):
    b = s.encode("utf-16-le")
    x = 2166136261
    for u in struct.unpack("<%dH" % (len(b) // 2), b):
        x ^= u
        x = (x * 16777619) & 0xffffffff
    return "%08x" % x

def clean_tts(s, lang):
    s = EMOJI.sub("", s)
    s = s.replace("²", " squared" if lang == "en" else " का वर्ग")
    s = s.replace("³", " cubed" if lang == "en" else " का घन")
    s = s.replace("°", " degrees" if lang == "en" else " डिग्री")
    s = s.replace("CO₂", "carbon dioxide").replace("H₂O", "water").replace("O₂", "oxygen")
    s = s.replace("→", " becomes " if lang == "en" else " बनता है ")
    s = re.sub(r"\s+", " ", s).strip()
    return s

def collect_science():
    sci = json.load(open(os.path.join(ROOT, "data", "science.json"), encoding="utf-8"))
    out = {"en": {}, "hi": {}}
    # Priority order: 1) sub (first sentence on every lab page -> gets 🔊 in Auto mode!), 2) india, 3) myth
    for field in ("sub", "india", "myth"):
        for tp in sci.get("topics", []):
            obj = tp.get(field)
            if isinstance(obj, dict):
                for lang in ("en", "hi"):
                    txt = (obj.get(lang) or "").strip()
                    if len(txt) >= 2:
                        out[lang][fnv(txt)] = txt
    return out

def collect_maths():
    # Collects the key Maths sentences from learn.json, middle.json, secondary.json, lessons.json
    out = {"en": {}, "hi": {}}
    def add(txt, lang):
        txt = (txt or "").strip()
        if len(txt) >= 2:
            out[lang][fnv(txt)] = txt

    for fname in ("learn.json", "lessons.json", "probes.json"):
        fp = os.path.join(ROOT, "data", fname)
        if not os.path.exists(fp):
            continue
        d = json.load(open(fp, encoding="utf-8"))
        def walk(o):
            if isinstance(o, dict):
                if "en" in o and "hi" in o and isinstance(o["en"], str) and isinstance(o["hi"], str):
                    add(o["en"], "en")
                    add(o["hi"], "hi")
                else:
                    for v in o.values():
                        walk(v)
            elif isinstance(o, list):
                for x in o:
                    walk(x)
        walk(d)
    return out

def load_done():
    if os.path.exists(DONE_FILE):
        try:
            return json.load(open(DONE_FILE, encoding="utf-8"))
        except Exception:
            pass
    return {"f-en": [], "f-hi": []}

def save_done(done):
    with open(DONE_FILE, "w", encoding="utf-8") as f:
        json.dump(done, f)

def update_manifests():
    os.makedirs(MANIFEST_DIR, exist_ok=True)
    for vid in ("f-en", "f-hi"):
        adir = os.path.join(OUT, vid)
        keys = sorted(fn[:-4] for fn in os.listdir(adir) if fn.endswith(".mp3")) if os.path.isdir(adir) else []
        with open(os.path.join(MANIFEST_DIR, vid + ".json"), "w", encoding="utf-8") as f:
            json.dump({"v": vid, "k": " ".join(keys)}, f)

def synth_mp3(api_key, text, lang, dest_mp3):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={api_key}"
    spoken = clean_tts(text, lang)
    payload = {
        "contents": [{"parts": [{"text": spoken}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE_NAME}}}
        }
    }
    req = urllib.request.Request(url, data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=45) as r:
        data = json.loads(r.read().decode())
    cand = data.get("candidates", [{}])[0]
    if "content" not in cand:
        raise RuntimeError("No audio content returned: " + str(cand.get("finishReason")))
    raw_pcm = base64.b64decode(cand["content"]["parts"][0]["inlineData"]["data"])
    os.makedirs(os.path.dirname(dest_mp3), exist_ok=True)
    tmp_mp3 = dest_mp3 + ".tmp.mp3"
    proc = subprocess.run(
        ["ffmpeg", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "48k", tmp_mp3],
        input=raw_pcm, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    if proc.returncode != 0 or not os.path.exists(tmp_mp3):
        raise RuntimeError("ffmpeg encode failed")
    os.replace(tmp_mp3, dest_mp3)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--key-file", required=True)
    ap.add_argument("--scope", choices=["science", "maths", "all"], default="science")
    ap.add_argument("--delay", type=float, default=6.5, help="Seconds between requests (free tier safe)")
    ap.add_argument("--max", type=int, default=0, help="Optional cap on clips generated this run")
    args = ap.parse_args()

    api_key = open(args.key_file, encoding="utf-8").read().strip()
    done = load_done()
    done_sets = {"f-en": set(done.get("f-en", [])), "f-hi": set(done.get("f-hi", []))}

    jobs = []
    if args.scope in ("science", "all"):
        sc = collect_science()
        for lang in ("en", "hi"):
            vid = "f-" + lang
            for k, txt in sc[lang].items():
                if k not in done_sets[vid]:
                    jobs.append((vid, lang, k, txt))
    if args.scope in ("maths", "all"):
        mt = collect_maths()
        for lang in ("en", "hi"):
            vid = "f-" + lang
            for k, txt in mt[lang].items():
                if k not in done_sets[vid]:
                    jobs.append((vid, lang, k, txt))

    print(f"Scope={args.scope} | Pending Gemini TTS clips: {len(jobs)}", flush=True)
    made = 0
    for idx, (vid, lang, k, txt) in enumerate(jobs):
        if args.max and made >= args.max:
            break
        dest = os.path.join(OUT, vid, k + ".mp3")
        retries = 0
        while True:
            try:
                synth_mp3(api_key, txt, lang, dest)
                done_sets[vid].add(k)
                made += 1
                if made % 5 == 0:
                    save_done({v: sorted(s) for v, s in done_sets.items()})
                    update_manifests()
                    print(f"Progress: {made}/{len(jobs)} generated ({vid}/{k}.mp3)", flush=True)
                time.sleep(args.delay)
                break
            except urllib.error.HTTPError as e:
                body = e.read().decode("utf-8", "ignore")
                if e.code == 429:
                    if "PerDay" in body or "quota" in body.lower() and retries >= 2:
                        print(f"QUOTA_PAUSED after {made} clips (HTTP 429): {body[:220]}", flush=True)
                        save_done({v: sorted(s) for v, s in done_sets.items()})
                        update_manifests()
                        return
                    wait = 22 * (retries + 1)
                    retries += 1
                    print(f"Rate limit 429, waiting {wait}s (retry {retries})...", flush=True)
                    time.sleep(wait)
                    continue
                print(f"HTTP {e.code} on {vid}/{k}: {body[:200]}", flush=True)
                break
            except Exception as ex:
                print(f"ERR on {vid}/{k}: {ex}", flush=True)
                break

    save_done({v: sorted(s) for v, s in done_sets.items()})
    update_manifests()
    print(f"DONE! Generated {made} Gemini TTS clips in this run.", flush=True)

if __name__ == "__main__":
    main()
