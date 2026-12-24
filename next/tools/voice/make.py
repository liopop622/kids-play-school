# 나레이터 음성 생성: 무료 오픈소스 Supertonic 2 (Supertone, 한국어·영어) → next/voice/<key>.mp3 + index.json
#
# 준비 (한 번만, 저장소 밖에):
#   pip install onnxruntime soundfile numpy scipy pyloudnorm huggingface_hub   + ffmpeg, node 18+
#   모델: HF_HUB_DISABLE_XET=1 python3 -c "from huggingface_hub import snapshot_download as s; \
#         s('Supertone/supertonic-2', local_dir='/tmp/supertonic/model', allow_patterns=['onnx/*','voice_styles/*'])"
#   실행 코드: git clone --depth 1 https://github.com/supertone-inc/supertonic /tmp/supertonic/src  (py/helper.py)
# 사용:
#   python3 next/tools/voice/make.py --model /tmp/supertonic/model --helper /tmp/supertonic/src/py [--only ko,en] [--force] [--prune] [--limit N]
#
# 문장 목록은 lines.mjs 가 next/content/ 에서 뽑아요. 파일 이름 = 키(vkey) 라서 문장이 바뀌면 그 문장만 새로 만들어요.
# 목소리·속도·후처리를 바꾸면 manifest.json 의 설정 지문이 달라져 그 월드 문장만 다시 만들어요.
# --prune: 지금 문장 목록에 없는 옛 mp3 를 지워요.
import argparse, glob, hashlib, json, os, subprocess, sys, tempfile, time
import numpy as np

import engines

# 월드별 나레이터(엔진·목소리·빠르기)는 voices.json 에서 바꿔요. 바꾸면 그 월드 문장만 다시 만들어져요.
VOICE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voices.json')))
STEPS = engines.STEPS
LUFS = -16.0        # 음량 표준화 목표 (모바일 음성 표준 근처)
PEAK_DB = -2.0      # 샘플 피크 상한
LEAD_MS, TAIL_MS = 40, 120   # 다듬은 뒤 앞뒤에 남길 무음
SIL_DB = -42.0      # 이보다 작으면 무음으로 봄
SR_OUT, KBPS = 24000, 48
# 소리 내어 읽을 때만 바꿀 말 (키·화면 글자는 그대로). 발음이 어색한 낱말이 생기면 여기에.
SPOKEN = {
    # 'Doldol': 'Dole-dole',
    'Snip, snip! Party!': 'Snip, snip, snip! It is a party!',  # 맨 끝 낱말 빼먹음 (M1 R1)
    # 자음 이름은 소리 나는 대로 적어야 또렷해요 (M2 R11)
    '디귿이에요': '디그시에요', '티읕이에요': '티으시에요', '키읔이에요': '키으기에요',
    'Let us say it together!': "Let's say it together!",  # 'it'을 자주 빼먹음 (라운드 2)
}
CFG_VER = 3
HERE = os.path.dirname(os.path.abspath(__file__))
NEXT = os.path.normpath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(NEXT, 'voice')


def cfg_sig(world):
    c = VOICE[world]
    v, s = c['voice'], c['speed']
    pre = '' if c['engine'] == 'supertonic2' else c['engine'] + '|'  # 2는 예전 지문과 같아야 다시 만들지 않아요
    return pre + f'{CFG_VER}|{v}|{s}|{STEPS}|{LUFS}|{PEAK_DB}|{LEAD_MS}|{TAIL_MS}|{SR_OUT}|{KBPS}'


def is_locked(st, world, m):
    """승인된 바로 그 녹음은 목소리(엔진·음성·빠르기)가 그대로인 한 --force 로도 다시 만들지 않아요."""
    c = VOICE[world]
    return bool(st and m) and st.get('status') == 'approved' and st.get('sha1') == m.get('sha1') and st.get('voice') == [c['engine'], c['voice'], c['speed']]


def spoken(text):
    for a, b in SPOKEN.items():
        text = text.replace(a, b)
    return text


def variants(text, lang, engine='supertonic2'):
    """읽을 문장 후보. Supertonic 2는 영어 문장 맨 앞의 짧은 감탄("Splash!", "Yes!", "Beep, beep!")이나
    반복 낱말을 빼먹는 일이 잦아요. 그래서 원문과 함께 '!'/'?' 뒤를 쉼표로 이은 판도 후보로 번갈아 만들어요
    (화면 글자·키는 그대로, 소리만 조금 덜 끊어 읽음). 받아쓰기 점수로 더 나은 쪽을 골라요."""
    import re
    if engine != 'supertonic2':
        return [text]  # SPOKEN 과 쉼표 판은 Supertonic 2 의 버릇에 맞춘 것
    t = spoken(text)
    out = [t]
    if lang == 'en' and re.search(r'[!?]\s+\S', t):
        alt = re.sub(r'([A-Za-z]+)!\s+(?=\S)', r'\1, ', t, count=2)
        if alt != t:
            out.append(alt)
    return out


def norm_chars(t):
    return ''.join(ch for ch in t if ch.isalnum())


def frame_db(w, sr):
    hop = int(sr * 0.01); win = int(sr * 0.02)
    fr = np.array([np.sqrt(np.mean(w[i:i + win] ** 2) + 1e-12) for i in range(0, max(1, len(w) - win), hop)])
    return 20 * np.log10(fr / (np.max(fr) + 1e-12)), hop


def activity(w, sr):
    """(말소리 구간 비율: 첫 소리~끝 소리 중 소리 난 10ms 칸 비율, 안쪽 가장 긴 공백 초)"""
    db, hop = frame_db(w, sr)
    on = db > -35
    idx = np.nonzero(on)[0]
    if not len(idx):
        return 0.0, 9.0
    seg = on[idx[0]:idx[-1] + 1]
    # 앞쪽 빠짐 잡기: 예측 길이 대비 소리 난 범위
    span = (idx[-1] - idx[0] + 1) / len(on)
    gaps, run = [], 0
    for x in seg:
        run = 0 if x else run + 1
        gaps.append(run)
    return float(min(span, seg.mean() + 0.25)), max(gaps) * hop / sr


def squeeze_pauses(w, sr, max_gap=0.38):
    """문장 사이 너무 긴 쉼(물음표 뒤 1초 등)을 max_gap 으로 줄임"""
    db, hop = frame_db(w, sr)
    quiet = db < -40
    out, i, n = [], 0, len(quiet)
    keep = np.ones(len(w), bool)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if 0 < i and j < n and (j - i) * hop / sr > max_gap:
                cut0 = i * hop + int(max_gap * sr / 2); cut1 = j * hop - int(max_gap * sr / 2)
                if cut1 > cut0:
                    keep[cut0:cut1] = False
            i = j
        else:
            i += 1
    return w[keep]


def soft_limit(w, sr, ceil):
    """봉우리 제한: 2ms 미리 보기, 80ms 풀림. 말소리 봉우리만 살짝 눌러 음량을 고르게."""
    from scipy.ndimage import maximum_filter1d
    from scipy.signal import lfilter
    look = int(sr * 0.002)
    need = np.minimum(1.0, ceil / (maximum_filter1d(np.abs(w), 2 * look + 1) + 1e-12))
    a = np.exp(-1 / (sr * 0.08))
    # 내려갈 땐 바로, 돌아올 땐 천천히 (최소값 따라가기)
    g = np.empty_like(need); prev = 1.0
    for i in range(len(need)):
        prev = need[i] if need[i] < prev else a * prev + (1 - a) * need[i]
        g[i] = prev
    g = lfilter([1 / (look + 1)] * (look + 1), [1], g)  # 매끄럽게
    return w * g


def trim_and_level(w, sr):
    import pyloudnorm as pyln
    w = w.astype(np.float64)
    w -= np.mean(w)
    # 20ms 창 RMS 로 말 시작·끝 찾기 (숨소리 같은 작은 잡음은 무음 취급)
    hop = int(sr * 0.01); win = int(sr * 0.02)
    frames = np.array([np.sqrt(np.mean(w[i:i + win] ** 2) + 1e-12) for i in range(0, max(1, len(w) - win), hop)])
    db = 20 * np.log10(frames / (np.max(frames) + 1e-12))
    on = np.nonzero(db > SIL_DB + 10)[0]  # 가장 큰 곳 기준 상대 dB
    if len(on):
        s = max(0, on[0] * hop - int(sr * 0.015)); e = min(len(w), on[-1] * hop + win + int(sr * 0.04))
        w = w[s:e]
    w = squeeze_pauses(w, sr)
    f = min(len(w) // 4, int(sr * 0.008))  # 끊김 방지 짧은 페이드
    if f > 0:
        w[:f] *= np.linspace(0, 1, f); w[-f:] *= np.linspace(1, 0, f)
    # 앞뒤 무음을 먼저 붙이고 음량을 재야 측정(파일 전체)과 맞아요
    w = np.concatenate([np.zeros(int(sr * LEAD_MS / 1000)), w, np.zeros(int(sr * TAIL_MS / 1000))])
    meter = pyln.Meter(sr)
    probe = w if len(w) / sr >= 0.4 else np.tile(w, int(0.45 * sr / max(1, len(w))) + 1)
    try:
        cur = meter.integrated_loudness(probe)
        if not np.isfinite(cur):
            raise ValueError
    except Exception:
        cur = 20 * np.log10(np.sqrt(np.mean(w ** 2)) + 1e-12) - 3
    lim = 10 ** (PEAK_DB / 20)
    for _ in range(3):  # 목표 음량으로 올리고, 튀는 봉우리만 부드럽게 누르기를 몇 번
        w = w * 10 ** ((LUFS - cur) / 20)
        w = soft_limit(w, sr, lim * 0.95)
        try:
            cur = meter.integrated_loudness(w if len(w) / sr >= 0.4 else np.tile(w, int(0.45 * sr / max(1, len(w))) + 1))
        except Exception:
            break
        if abs(cur - LUFS) < 0.3:
            break
    pk = np.max(np.abs(w))
    if pk > lim:
        w *= lim / pk
    return w


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--model', default='', help='Supertonic 2 모델 폴더')
    ap.add_argument('--model3', default='', help='Supertonic 3 모델 폴더')
    ap.add_argument('--helper', default='', help='supertonic 저장소의 py 폴더')
    ap.add_argument('--paid-chars', type=int, default=0, help='유료 엔진에 보낼 글자 상한. 사용자가 승인한 만큼만 적어요')
    ap.add_argument('--only', default='')
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--prune', action='store_true')
    ap.add_argument('--shard', help='i/n: 문장을 n묶음으로 나눠 i번째(0부터)만 만들어요. 여러 개를 함께 돌린 뒤 --shard 없이 한 번 더 돌리면 합쳐져요')
    ap.add_argument('--limit', type=int, default=0, help='월드마다 최대 N개만 (파이프라인 시험용)')
    ap.add_argument('--lines', default='', help='lines.json 을 직접 줄 때')
    ap.add_argument('--whisper', default='', help='faster-whisper 모델 폴더 (있으면 받아쓰기로 후보 고르기)')
    ap.add_argument('--tries', type=int, default=5, help='문장마다 최대 후보 수')
    ap.add_argument('--redo-cer', type=float, default=None,
                    help='받아쓰기 CER 이 이 값보다 큰 문장만 다시 시도 (지금보다 나을 때만 바꿈)')
    a = ap.parse_args()

    os.makedirs(OUT, exist_ok=True)
    lines_path = os.path.join(OUT, 'lines.json')
    if a.lines:
        lines = json.load(open(a.lines))
    else:
        subprocess.run(['node', os.path.join(HERE, 'lines.mjs'), '--out', lines_path], check=True)
        lines = json.load(open(lines_path))
    only = [x for x in a.only.split(',') if x]
    if a.limit:
        seen = {}
        keep = []
        for l in lines:
            seen[l['world']] = seen.get(l['world'], 0) + 1
            if seen[l['world']] <= a.limit:
                keep.append(l)
        lines = keep

    man_path = os.path.join(OUT, 'manifest.json')
    manifest = json.load(open(man_path)) if os.path.exists(man_path) else {}
    # 나눠 만든 묶음(manifest.part-*.json) 합치기. 묶음 파일은 한 문장마다 저장해서 중간에 멈춰도 이어 만들 수 있어요.
    parts = sorted(glob.glob(os.path.join(OUT, 'manifest.part-*.json')))
    for p in parts:
        manifest.update(json.load(open(p)))
    shard = tuple(int(x) for x in a.shard.split('/')) if a.shard else None
    part_path = os.path.join(OUT, f'manifest.part-{shard[0] if shard else "main"}.json')
    part = json.load(open(part_path)) if os.path.exists(part_path) else {}
    if shard:
        lines = [l for l in lines if int(l['key'].split('_')[1], 16) % shard[1] == shard[0]]

    st_path = os.path.join(OUT, 'status.json')
    status = json.load(open(st_path)) if os.path.exists(st_path) else {}

    def todo(l):
        key, sig = l['key'], cfg_sig(l['world'])
        if only and l['world'] not in only or is_locked(status.get(key), l['world'], manifest.get(key)):
            return None
        m = manifest.get(key)
        fresh = os.path.exists(os.path.join(OUT, key + '.mp3')) and m and m.get('cfg') == sig and m.get('text') == l['text']
        if fresh and status.get(key, {}).get('status') == 'regenerate' and status[key].get('sha1') == m.get('sha1'):
            fresh = False
        redo = a.redo_cer is not None and fresh and (m.get('cer') or 0) > a.redo_cer
        return 'redo' if redo else None if fresh and not a.force else 'new'

    paid = [l for l in lines if VOICE[l['world']]['engine'] in engines.PAID and todo(l)]
    chars = sum(len(l['text']) for l in paid)
    if chars > a.paid_chars:
        raise SystemExit(f'유료 엔진으로 만들 문장 {len(paid)}개, {chars}자예요. 사용자 승인을 받은 뒤 --paid-chars {int(chars * 1.1) + 1} (재시도 여유 10%) 를 붙여 다시 실행하세요.')

    import soundfile as sf
    from math import gcd
    from scipy.signal import resample_poly
    checker = None
    if a.whisper:
        sys.path.insert(0, HERE)
        from asr_check import Checker
        checker = Checker(a.whisper)
    loaded = {}
    failed = []
    made = 0
    t0 = time.time()
    with tempfile.TemporaryDirectory() as tmp:
        for l in lines:
            key, world, text, lang = l['key'], l['world'], l['text'], l['lang']
            if world == 'en' and lang != 'en':
                raise SystemExit(f'영어 월드에 한국어 목소리 요청: {text}')
            mp3 = os.path.join(OUT, key + '.mp3')
            sig = cfg_sig(world)
            m = manifest.get(key)
            job = todo(l)
            if not job:
                continue
            redo = job == 'redo'
            eng, v, speed = (VOICE[world][k] for k in ('engine', 'voice', 'speed'))
            if eng not in loaded:
                loaded[eng] = engines.load(eng, a.helper, a.model, a.model3, a.paid_chars)
            rerec = status.get(key, {}).get('status') == 'regenerate' and m
            # 후보 여러 개 중 가장 좋은 것 고르기. 씨앗은 키에서 정해져서 같은 문장 → 같은 결과.
            # Supertonic 은 씨앗에 따라 문장 앞부분을 거의 무음으로 빼먹는 일이 있어서,
            # (1) 말소리 구간 비율·긴 공백, (2) --whisper 가 있으면 받아쓰기 글자 오류율(CER)로 점수를 매겨요.
            base = int(key.split('_')[1], 16) & 0x7fffffff
            best = None
            short = len(norm_chars(text)) <= 3   # 1~3글자 낱말은 받아쓰기가 못 믿을 만해서 기준을 느슨하게
            first = (m.get('seed_try', 0) + 1) if redo or rerec else 0
            for tries in range(first, first + (1 if eng in engines.PAID else a.tries)):  # 유료는 한 번만
                vs = variants(text, lang, eng)
                say_text = vs[tries % len(vs)]
                try:
                    w, sr = loaded[eng].say(say_text, lang, v, speed, base + tries * 7919)
                except RuntimeError as e:
                    print(f'  !! {key} {e}', flush=True)
                    continue
                if not (np.max(np.abs(w)) > 0.03):
                    continue
                gg = gcd(SR_OUT, sr)
                w = resample_poly(w, SR_OUT // gg, sr // gg)
                act, gap = activity(w, SR_OUT)
                w = trim_and_level(w, SR_OUT)
                sc = max(0.0, 0.55 - act) * 2 + max(0.0, gap - 0.7)
                c, hyp = None, ''
                if checker is not None:
                    c, hyp = checker.score(resample_poly(w, 2, 3).astype(np.float32), text, lang)
                    sc += min(c, 1.5) * (0.4 if short else 1.0)
                cand = (sc, tries, w, c, hyp, act, gap, say_text)
                if best is None or sc < best[0]:
                    best = cand
                good = (c is None or c <= (0.5 if short else 0.08)) and act >= 0.5 and gap <= 0.7
                if good:
                    break
            if best is None:
                print(f'  !! 실패: {key} {text}', flush=True)
                failed.append(l)
                continue
            sc, tries, w, c, hyp, act, gap, say_text = best
            if redo and sc >= m.get('score', 9):
                print(f'  (그대로) {key} {text}  지금 {m.get("score")} ≤ 새 {sc:.2f}', flush=True)
                continue
            tw = os.path.join(tmp, 'x.wav')
            sf.write(tw, w.astype(np.float32), SR_OUT, subtype='FLOAT')
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tw, '-ac', '1',
                            '-c:a', 'libmp3lame', '-b:a', f'{KBPS}k', mp3], check=True)
            manifest[key] = {'ver': (m or {}).get('ver', 1) + 1 if m else 1, 'text': text, 'world': world, 'cfg': sig, 'seed_try': tries, 'score': round(sc, 3),
                             'cer': None if c is None else round(c, 3), 'asr': hyp, 'active': round(act, 2), 'gap': round(gap, 2),
                             'sha1': hashlib.sha1(open(mp3, 'rb').read()).hexdigest()[:12]}
            if say_text != text:
                manifest[key]['spoken'] = say_text
            made += 1
            part[key] = manifest[key]
            with open(part_path + '.tmp', 'w') as f:
                json.dump(part, f, ensure_ascii=False)
            os.replace(part_path + '.tmp', part_path)
            print(f'  {key}  {text}  [시도 {tries + 1}, 점수 {sc:.2f}' + ('' if c is None else f', CER {c:.2f} → {hyp}') + ']', flush=True)

    if failed:  # 다시 돌리면 이 문장들만 다시 시도해요
        with open(os.path.join(OUT, 'failed.json'), 'w') as f:
            json.dump(failed, f, ensure_ascii=False, indent=1)
        print(f'실패 {len(failed)}개 → next/voice/failed.json')
    if shard:
        print(f'묶음 {a.shard} 끝: 새로 {made}개 ({time.time() - t0:.0f}s)')
        return
    wanted = {l['key'] for l in lines}
    if a.prune:
        for f in os.listdir(OUT):
            if f.endswith('.mp3') and f[:-4] not in wanted:
                os.remove(os.path.join(OUT, f)); manifest.pop(f[:-4], None)
                print('  지움', f)
    # 계약: { "<key>": "<file>.mp3" } — 실제로 있는 파일만
    index = {k: k + '.mp3' for k in sorted(manifest) if os.path.exists(os.path.join(OUT, k + '.mp3'))}
    with open(os.path.join(OUT, 'index.json'), 'w') as f:
        json.dump(index, f, indent=0, sort_keys=True); f.write('\n')
    with open(man_path, 'w') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=0, sort_keys=True); f.write('\n')
    for p in {*parts, part_path}:
        if os.path.exists(p):
            os.remove(p)
    missing = sorted(wanted - set(index))
    print(f'새로 {made}개 ({time.time() - t0:.0f}s), 모두 {len(index)}개, 빠진 문장 {len(missing)}개')
    for k in missing[:20]:
        print('  빠짐', k)


if __name__ == '__main__':
    main()
