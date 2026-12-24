# 대사별 음성 장부(CSV, 엑셀에서 열림). 원본은 lines.json·manifest.json·status.json 이고 CSV 는 주고받는 모양이에요.
#   python3 next/tools/voice/ledger.py export <나올.csv> [--visible]   (--visible: 지금 공개된 판만)
#   python3 next/tools/voice/ledger.py import <고친.csv>               (status·review_note 칸만 읽어 status.json 에 저장)
# status: pending(녹음 없음) / generated / reviewed / approved(잠금: 목소리가 그대로면 make.py 가 안 건드림) / regenerate(다음 make.py 때 다시 녹음)
import argparse, csv, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'voice'))
COLS = ['dialogue_id', 'story_id', 'place', 'language', 'character_id', 'text', 'chars', 'engine', 'voice_id', 'version', 'status', 'audio_path', 'review_note', 'asr', 'cer']
ST = ('pending', 'generated', 'reviewed', 'approved', 'regenerate')


def load(name, default):
    p = os.path.join(OUT, name)
    return json.load(open(p)) if os.path.exists(p) else default


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['export', 'import'])
    ap.add_argument('csv')
    ap.add_argument('--visible', action='store_true')
    a = ap.parse_args()
    man, status = load('manifest.json', {}), load('status.json', {})
    cast = json.load(open(os.path.join(HERE, 'voices.json')))
    if a.cmd == 'import':
        n, stale, rows = 0, [], list(csv.DictReader(open(a.csv, encoding='utf-8-sig')))
        bad = [r['dialogue_id'] for r in rows if r['status'] not in ST]
        if bad:
            raise SystemExit(f'모르는 status: {bad[:10]}')
        for r in rows:
            k = r['dialogue_id']
            m, old = man.get(k), status.get(k, {})
            if not m or r['status'] == 'pending' or (r['status'] == 'generated' and not r['review_note'] and not old):
                continue
            if (r['status'], r['review_note']) == (old.get('status'), old.get('note', '')):
                continue
            if r['version'] != version(m):  # CSV 를 뽑은 뒤 다시 녹음됨 → 들어 보지 않은 소리를 승인하지 않아요
                stale.append(k)
                continue
            # 지금 녹음을 만든 목소리를 함께 적어요. 승인은 그 녹음에만 해당해요.
            status[k] = {'status': r['status'], 'note': r['review_note'], 'sha1': m['sha1'], 'voice': voice_of(m['cfg'])}
            n += 1
        json.dump(status, open(os.path.join(OUT, 'status.json'), 'w'), ensure_ascii=False, indent=1, sort_keys=True)
        print(f'바뀐 상태 {n}개 저장')
        if stale:
            print(f'건너뜀 {len(stale)}개: CSV 를 뽑은 뒤 다시 녹음됐어요. 새로 export 해서 들어 보세요. {stale[:10]}')
        return
    lines = json.loads(subprocess.run(['node', os.path.join(HERE, 'lines.mjs')], capture_output=True, text=True, check=True).stdout)
    if a.visible:
        js = "import('" + os.path.join(HERE, 'review-list.mjs') + "').then(async m=>console.log(JSON.stringify((await m.reviewList()).flatMap(s=>s.groups.flatMap(g=>g.rows.map(r=>r.key))))))"
        vis = set(json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout))
        lines = [l for l in lines if l['key'] in vis]
    with open(a.csv, 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.DictWriter(f, COLS)
        w.writeheader()
        for l in sorted(lines, key=lambda l: (l['world'], l['from'][0])):
            k, m, s = l['key'], man.get(l['key']), status.get(l['key'], {})
            eng, voice, _ = voice_of(m['cfg']) if m else (cast[l['world']]['engine'], cast[l['world']]['voice'], 0)
            st = 'pending' if not m else s.get('status', 'generated')
            if st in ('approved', 'reviewed', 'regenerate') and s.get('sha1') != m['sha1']:
                st = 'generated'  # 표시한 뒤 다시 녹음됨 → 새로 들어 봐야 해요
            where = l['from'][0]
            w.writerow({'dialogue_id': k, 'story_id': where.split('.')[0].split(':')[0], 'place': ' / '.join(l['from']), 'language': l['lang'],
                        'character_id': cast[l['world']]['character'], 'text': l['text'], 'chars': len(l['text']), 'engine': eng, 'voice_id': voice,
                        'version': version(m), 'status': st, 'audio_path': f'next/voice/{k}.mp3' if m else '',
                        'review_note': s.get('note', ''), 'asr': (m or {}).get('asr', ''), 'cer': (m or {}).get('cer', '')})
    print(f'{len(lines)}줄 → {a.csv}')


def version(m):
    return f"v{(m or {}).get('ver', 1):02d}"


def voice_of(cfg):
    """manifest 의 설정 지문 → [엔진, 목소리, 빠르기]"""
    p = cfg.split('|')
    eng = 'supertonic2' if p[0].isdigit() else p.pop(0)
    return [eng, p[1], float(p[2])]


if __name__ == '__main__':
    main()
