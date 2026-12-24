# 오디션 음성 만들기: samples.json 의 같은 문장을 엔진마다 같은 원문·같은 후처리로 만들어요.
#   python3 next/tools/voice/audition/generate.py --engine supertonic3 --out <폴더> \
#     --helper <supertonic/py> --model <모델 폴더> --whisper <whisper 폴더> [--voices]
#   GOOGLE_TTS_API_KEY=... python3 .../generate.py --engine chirp3hd --out <폴더> --paid-chars 1500
# 기본은 plan.json 의 "대표 목소리"로 40문장, --voices 는 후보 목소리마다 주인공별 짧은 문장이에요.
# 문장마다 씨앗 3개를 만들어 첫 시도 받아쓰기 오류율을 재고, 들려줄 파일은 make.py 처럼 가장 잘 받아써진 것을 골라요.
# 유료 엔진은 한 번만 만들고, 글자 수가 --paid-chars 를 넘으면 시작하지 않아요. 이미 있는 파일은 건너뛰어요.
import argparse, json, os, subprocess, sys, time
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import engines
from make import KBPS, SR_OUT, norm_chars, trim_and_level

ap = argparse.ArgumentParser()
ap.add_argument('--engine', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--helper', default='')
ap.add_argument('--model', default='')
ap.add_argument('--whisper', default='')
ap.add_argument('--threads', type=int, default=4)
ap.add_argument('--voices', action='store_true')
ap.add_argument('--shard', default='0/1')
ap.add_argument('--paid-chars', type=int, default=0)
a = ap.parse_args()

plan = json.load(open(os.path.join(HERE, 'plan.json')))
samples = json.load(open(os.path.join(HERE, 'samples.json')))
by_key = {s['key']: s for s in samples}
cast = plan['cast']
jobs = []
if a.voices:
    for world, c in cast.items():
        names = plan['voices'][a.engine]
        for v in names:
            jobs += [(by_key[k], v, f'voices/{a.engine}/{v}/{k}.mp3') for k in c['try']]
else:
    jobs = [(s, cast[s['world']][a.engine], f'lines/{a.engine}/{s["key"]}.mp3') for s in samples]
i, n = map(int, a.shard.split('/'))
jobs = [j for j in jobs[i::n] if not os.path.exists(os.path.join(a.out, j[2]))]
chars = sum(len(s['text']) for s, _, _ in jobs)
print(f'{a.engine}: 만들 음성 {len(jobs)}개, {chars}자', flush=True)
paid = a.engine in engines.PAID
if paid and chars > a.paid_chars:
    raise SystemExit('유료 엔진이에요. 승인받은 글자 수를 --paid-chars 로 주세요.')
if not jobs:
    raise SystemExit

from math import gcd
import soundfile as sf
from scipy.signal import resample_poly
from asr_check import Checker
eng = engines.load(a.engine, a.helper, a.model, a.model, a.paid_chars)
ck = Checker(a.whisper, a.threads) if a.whisper else None
os.makedirs(a.out, exist_ok=True)
log = open(os.path.join(a.out, f'log-{a.engine}{"-voices" if a.voices else ""}-{i}.jsonl'), 'a')
for s, voice, path in jobs:
    base, best, tries = int(s['key'].split('_')[1], 16), None, []
    for t in range(1 if paid or a.voices else 3):
        t0 = time.time()
        w, sr = eng.say(s['text'], s['lang'], voice, cast[s['world']]['speed'], base + t * 7919)
        took = time.time() - t0
        g = gcd(SR_OUT, sr)
        w = trim_and_level(resample_poly(w, SR_OUT // g, sr // g), SR_OUT)
        cer, hyp = ck.score(resample_poly(w, 2, 3).astype(np.float32), s['text'], s['lang']) if ck else (None, '')
        tries.append({'sec': round(took, 2), 'dur': round(len(w) / SR_OUT, 2), 'cer': cer, 'asr': hyp})
        if best is None or (cer or 0) < best[0]:
            best = (cer or 0, w, t)
    f = os.path.join(a.out, path)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    sf.write(f + '.wav', best[1].astype(np.float32), SR_OUT, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f + '.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', f'{KBPS}k', f], check=True)
    os.remove(f + '.wav')
    log.write(json.dumps({'key': s['key'], 'world': s['world'], 'engine': a.engine, 'voice': voice, 'file': path, 'chars': len(s['text']),
                          'letters': len(norm_chars(s['text'])), 'pick': best[2], 'tries': tries}, ensure_ascii=False) + '\n')
    log.flush()
