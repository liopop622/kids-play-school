# 청취 페이지에서 복사한 결과(평가자마다 파일 하나)를 합쳐 목소리 설정을 제안해요.
#   python3 next/tools/voice/audition/apply.py 결과1.txt [결과2.txt ...] [--write]
# 기본은 보여 주기만 하고, --write 를 붙이면 next/tools/voice/voices.json 에 적어요(녹음은 make.py 를 돌릴 때 바뀜).
# 점수: 발음 30 · 억양 25 · 친근함 20 · 캐릭터 15 는 평가자 별점 평균, 비용·편의 10 은 OPS. 별점이 빠진 엔진은 고르지 않아요.
# 1등과 2등 차이가 5점(100점 중) 미만이면 지시서 3-5에 따라 Supertonic 3 를 먼저 골라요.
import argparse, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
OPS = {'supertonic2': 5, 'supertonic3': 5, 'chirp3hd': 4}  # 무료·오프라인 5, 무료 한도 안이지만 키·결제 계정이 필요 4
CLOSE = 5
ap = argparse.ArgumentParser()
ap.add_argument('results', nargs='+')
ap.add_argument('--write', action='store_true')
a = ap.parse_args()
plan = json.load(open(os.path.join(HERE, 'plan.json')))
W = plan['weights']
res = []
for p in a.results:
    m = re.search(r'\{.*\}', open(p, encoding='utf-8').read(), re.S)
    if not m:
        raise SystemExit(f'{p}: 결과 묶음({{...}})이 없어요.')
    res.append(json.loads(m.group()))
vp = os.path.join(HERE, '..', 'voices.json')
voices = json.load(open(vp))
for world, c in plan['cast'].items():
    tot = {}
    for eng in OPS:
        got = {k: [r['score'][world][eng][k] for r in res if r.get('score', {}).get(world, {}).get(eng, {}).get(k)] for k in W if k != 'ops'}
        if all(got.values()):
            tot[eng] = sum(W[k] * sum(v) / len(v) for k, v in got.items()) / 5 + W['ops'] * OPS[eng] / 5
    print(f"\n{c['character']} ({world})  " + ('  '.join(f'{e} {t:.1f}점' for e, t in sorted(tot.items(), key=lambda x: -x[1])) or '별점 없음'))
    if len(tot) < 2:
        print('  비교할 엔진이 모자라서 그대로 둬요.')
        continue
    eng = max(tot, key=tot.get)
    if 'supertonic3' in tot and tot[eng] - tot['supertonic3'] < CLOSE:
        eng = 'supertonic3'
    likes = [v for r in res for v in r.get('voices', {}).get(world, {}).get(eng, [])]
    voice = max(sorted(set(likes)), key=likes.count) if likes else c[eng]
    print(f'  → {eng} / {voice}' + ('' if likes else ' (고른 목소리가 없어 대표 목소리)'))
    voices[world].update(engine=eng, voice=voice)
used = [(v['engine'], v['voice'], v['lang']) for v in voices.values()]
if len(set(used)) < len(used):
    print('\n주의: 두 주인공이 같은 목소리예요. 하나를 바꾸세요.')
if a.write:
    with open(vp, 'w') as f:
        f.write('{\n' + ',\n'.join(f'  "{k}": ' + json.dumps(v, ensure_ascii=False) for k, v in voices.items()) + '\n}\n')
    print('\nvoices.json 에 적었어요.')
