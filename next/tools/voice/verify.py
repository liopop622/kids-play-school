# 녹음 파일 검사: 빠짐, 안 쓰는 파일, 0바이트·깨짐, 무음, 너무 짧거나 긴 것, 형식(24kHz 모노), 다른 문장인데 같은 파일.
#   python3 next/tools/voice/verify.py [--json out.json]   문제가 있으면 종료 코드 1
import argparse, collections, hashlib, json, os, statistics, subprocess
from concurrent.futures import ThreadPoolExecutor
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'voice'))
SR = 24000


def probe(l):
    p = os.path.join(OUT, l['key'] + '.mp3')
    if not os.path.exists(p):
        return l, 'missing', 0, ''
    data = open(p, 'rb').read()
    info = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=sample_rate,channels', '-of', 'csv=p=0', p], capture_output=True, text=True)
    dec = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True)
    x = np.frombuffer(dec.stdout, '<f4')
    if not data or info.returncode or dec.returncode or dec.stderr or not len(x):
        return l, 'broken', 0, ''
    bad = 'silent' if np.abs(x).max() < 0.03 else 'format' if info.stdout.strip() != f'{SR},1' else ''
    return l, bad, len(x) / SR, hashlib.sha1(data).hexdigest()


ap = argparse.ArgumentParser()
ap.add_argument('--json', default='')
a = ap.parse_args()
lines = json.loads(subprocess.run(['node', os.path.join(HERE, 'lines.mjs')], capture_output=True, text=True, check=True).stdout)
with ThreadPoolExecutor(os.cpu_count()) as ex:
    rows = list(ex.map(probe, lines))
out = [{'kind': bad, 'key': l['key'], 'text': l['text']} for l, bad, _, _ in rows if bad]
letters = lambda t: sum(ch.isalnum() for ch in t)
for w in {l['world'] for l in lines}:
    # 앞뒤 무음 0.16초를 뺀 글자당 시간. 1~3글자 낱말은 원래 들쭉날쭉해서 빼요.
    r = [(l, (d - 0.16) / letters(l['text']), d) for l, bad, d, _ in rows if l['world'] == w and not bad and letters(l['text']) > 3]
    med = statistics.median(x[1] for x in r)
    out += [{'kind': 'short' if s < med else 'long', 'key': l['key'], 'text': l['text'], 'sec': round(d, 2)} for l, s, d in r if not med * 0.55 <= s <= med * 1.9]
same = collections.defaultdict(list)
for l, bad, _, h in rows:
    if h:
        same[h].append(l)
out += [{'kind': 'duplicate', 'key': g[0]['key'], 'text': ' = '.join(l['text'] for l in g)} for g in same.values() if len({l['text'] for l in g}) > 1]
used = {l['key'] + '.mp3' for l in lines}
out += [{'kind': 'unused', 'key': f, 'text': ''} for f in sorted(os.listdir(OUT)) if f.endswith('.mp3') and f not in used]
for o in out:
    print(f"{o['kind']:10}{o['key']}  {o['text']}" + (f"  ({o['sec']}초)" if 'sec' in o else ''))
print(f'문장 {len(lines)}개 검사, 문제 {len(out)}개 {dict(collections.Counter(o["kind"] for o in out))}')
if a.json:
    json.dump(out, open(a.json, 'w'), ensure_ascii=False, indent=1)
raise SystemExit(1 if out else 0)
