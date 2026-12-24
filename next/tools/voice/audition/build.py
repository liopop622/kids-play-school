# 만든 오디션 음성 폴더를 청취 페이지로 묶어요: index.html, data.json 을 넣고 엔진별 숫자를 보여 줘요.
#   python3 next/tools/voice/audition/build.py <generate.py 의 --out 폴더>
import base64, glob, json, os, shutil, statistics, sys

HERE = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]
plan = json.load(open(os.path.join(HERE, 'plan.json')))
samples = json.load(open(os.path.join(HERE, 'samples.json')))
rows = {}
for p in glob.glob(os.path.join(out, 'log-*.jsonl')):
    for l in open(p):
        r = json.loads(l)
        if os.path.exists(os.path.join(out, r['file'])):
            rows[r['file']] = r
lines, voices = {}, {}
for r in rows.values():
    if r['file'].startswith('lines/'):
        lines.setdefault(r['engine'], {})[r['key']] = r['file']
    else:
        voices.setdefault(r['world'], {}).setdefault(r['engine'], {}).setdefault(r['voice'], []).append(r['file'])
for w in voices.values():
    for e, v in w.items():
        w[e] = {k: sorted(v[k], key=lambda f: next(i for i, s in enumerate(samples) if s['key'] in f)) for k in plan['voices'][e] if k in v}
data = {'cast': plan['cast'], 'samples': [{k: s[k] for k in ('key', 'world', 'type', 'text')} for s in samples], 'lines': lines, 'voices': voices}
json.dump(data, open(os.path.join(out, 'data.json'), 'w'), ensure_ascii=False, indent=0)
# 음성 수백 개를 따로 올리지 않도록 묶음 두 개로 (페이지는 묶음을 풀어 재생)
for name, files in (('lines', [f for f in rows if f.startswith('lines/')]), ('voices', [f for f in rows if f.startswith('voices/')])):
    pack = {f: base64.b64encode(open(os.path.join(out, f), 'rb').read()).decode() for f in sorted(files)}
    json.dump(pack, open(os.path.join(out, f'pack-{name}.json'), 'w'), indent=0)
shutil.copy(os.path.join(HERE, 'index.html'), out)
print('엔진 | 문장 | 만든 음성 | 받아쓰기 오류율 평균 | 0.15 이상 | 1초 소리에 걸린 초')
for e in sorted(lines):
    r = [x for x in rows.values() if x['engine'] == e and x['file'].startswith('lines/')]
    t = [y for x in r for y in x['tries']]
    c = [y['cer'] for y in t if y['cer'] is not None]
    print(e, '|', len(r), '|', len(t), '|', f'{statistics.mean(c):.3f}' if c else '-', '|', sum(x >= .15 for x in c), '|', f"{sum(y['sec'] for y in t) / sum(y['dur'] for y in t):.2f}")
    for w in plan['cast']:
        c = [y['cer'] for x in r if x['world'] == w for y in x['tries'] if y['cer'] is not None]
        if c:
            print('   ', w, f'{statistics.mean(c):.3f}', f'{sum(x >= .15 for x in c)}/{len(c)}')
