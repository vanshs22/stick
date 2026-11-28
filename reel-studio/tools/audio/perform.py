#!/usr/bin/env python3
"""Performed narration with Kokoro: a script plus its voice direction (tools/voice_direction.mjs) -> a human-paced voiceover.
  python3 tools/audio/perform.py <project>            reads script/script.json (or script.json) and voice-direction.json next to it
Writes data/narration.wav, data/lines.json, data/words.json (same shapes as voice.py / estimate.py), data/mouth.json (mouth openness per frame at 30 fps for lip-sync).
What it does that a plain TTS pass does not: every sentence is a separate take with its own speed (questions and punchlines slower, hooks quicker), edge silence is trimmed and the pauses are the ones the direction asks for
(longer BEFORE a punchline, short beats after 1-3 word sentences), a short room tone sits under the gaps so cuts do not sound digital, and the loudness is levelled once at the end."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
HOME = Path.home() / '.reel-studio/kokoro'
SR = 24000
VOICE = {'default': 'am_michael', 'warm': 'af_heart', 'dry': 'bm_george'}
def trim(a, thr=0.004):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - int(0.01 * SR)): idx[-1] + int(0.03 * SR)] if len(idx) else a
def fade(a, ms=8):
    n = int(ms / 1000 * SR); a = a.copy(); a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); return a
def main(P):
    P = Path(P); sj = P / 'script/script.json'; sj = sj if sj.exists() else P / 'script.json'
    S = json.loads(sj.read_text()); vd_path = P / 'voice-direction.json'
    VD = {l['id']: l for l in json.loads(vd_path.read_text())['lines']} if vd_path.exists() else {}
    from kokoro_onnx import Kokoro
    K = Kokoro(str(HOME / 'kokoro-v1.0.onnx'), str(HOME / 'voices-v1.0.bin')); voice = S.get('voice') or VOICE['default']
    rng = np.random.default_rng(7); tone = lambda d: (rng.standard_normal(int(d * SR)) * 0.0009).astype(np.float32)
    out, lines, words, t = [], [], [], 0.0
    def put(a):
        nonlocal t; out.append(a); t += len(a) / SR
    put(tone(0.3))
    for i, ln in enumerate(S['lines']):
        d = (VD.get(ln['id']) or {}).get('delivery', ln.get('delivery', {})); sp0 = float(d.get('speed', 1.0)); pb = float(d.get('pause_before', 0.1)); pa = float(d.get('pause_after', 0.3))
        sents = [s for s in re.split(r'(?<=[.!?])\s+', ln['text'].strip()) if s]
        put(tone(pb)); start = t
        for j, s in enumerate(sents):
            n = len(s.split()); q = s.rstrip().endswith('?'); last = j == len(sents) - 1
            sp = sp0 * (0.93 if q else 1.0) * (0.95 if last and n > 6 else 1.0) * (1.04 if n <= 3 and not q else 1.0)
            a, _ = K.create(s, voice=voice, speed=float(np.clip(sp, 0.8, 1.2)), lang='en-us'); a = fade(trim(a.astype(np.float32)))
            s0 = t; put(a); toks = s.split(); wts = np.array([max(2, len(re.sub(r'[^A-Za-z0-9]', '', w))) + 1.5 for w in toks], float); cum = np.concatenate([[0], np.cumsum(wts / wts.sum())]) * (len(a) / SR)
            for k, w in enumerate(toks): words.append({'w': w, 'line': i, 's': round(s0 + cum[k], 3), 'e': round(s0 + cum[k + 1] * 0.97, 3)})
            if not last: put(tone(0.38 if n <= 3 else 0.26))
        lines.append({'i': i, 'id': ln['id'], 'text': ln['text'], 'start': round(start, 3), 'end': round(t, 3)})
        put(tone(pa))
    put(tone(0.6)); y = np.concatenate(out); pk = np.abs(y).max() + 1e-9; y = y / pk * 0.89
    (P / 'data').mkdir(exist_ok=True); wavfile.write(P / 'data/narration.wav', SR, (y * 32767).astype(np.int16))
    dur = len(y) / SR; (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'voice': voice, 'speed': 'per sentence', 'lines': lines}, indent=1)); (P / 'data/words.json').write_text(json.dumps(words, indent=1))
    hop = SR // 30; env = np.array([np.sqrt(np.mean(y[k:k + hop] ** 2)) for k in range(0, len(y) - hop, hop)]); env = np.clip(env / (np.percentile(env, 95) + 1e-9), 0, 1)
    (P / 'data/mouth.json').write_text(json.dumps({'fps': 30, 'open': [round(float(v), 2) for v in env]}))
    print(f'data/narration.wav {dur:.2f} s, {voice}, {len(lines)} lines, {len(words)} words, mouth.json {len(env)} frames')
if __name__ == '__main__':
    main(sys.argv[1])
