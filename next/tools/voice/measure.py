# 소리 파일 측정 (들어 보는 대신 숫자로 점검): 길이, 음량(LUFS), 피크, 잘림, 앞뒤 무음,
# 배경음악은 반복 이음새와 말소리 대역(1~4kHz) 비중, 음성은 글자 수 대비 길이 이상치.
# 사용: python3 next/tools/voice/measure.py [--md]   (next/audio/, next/voice/ 를 모두 잼)
import argparse, json, os, subprocess, sys
import numpy as np
import pyloudnorm as pyln
from scipy.signal import resample_poly

HERE = os.path.dirname(os.path.abspath(__file__))
NEXT = os.path.normpath(os.path.join(HERE, '..', '..'))
SIL_DB = -45.0


def decode(path):
    info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', path],
                                     capture_output=True, text=True, check=True).stdout)['streams'][0]
    sr, ch = int(info['sample_rate']), int(info['channels'])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, '<f4').reshape(-1, ch)
    return x, sr


def measure(path, loop=False):
    x, sr = decode(path)
    mono = x.mean(axis=1)
    dur = len(x) / sr
    r = {'file': os.path.relpath(path, NEXT), 'dur': dur, 'sr': sr}
    meter = pyln.Meter(sr)
    try:
        r['lufs'] = meter.integrated_loudness(x if dur >= 0.4 else np.tile(x, (int(0.5 / dur) + 1, 1)))
    except Exception:
        r['lufs'] = float('nan')
    pk = np.max(np.abs(x))
    r['peak'] = 20 * np.log10(pk + 1e-12)
    r['tpeak'] = 20 * np.log10(np.max(np.abs(resample_poly(x, 4, 1, axis=0))) + 1e-12)
    r['clip'] = int(np.sum(np.abs(x) >= 0.999))
    thr = 10 ** (SIL_DB / 20)
    loud = np.nonzero(np.abs(mono) > thr)[0]
    r['lead'] = (loud[0] / sr * 1000) if len(loud) else dur * 1000
    r['tail'] = ((len(mono) - 1 - loud[-1]) / sr * 1000) if len(loud) else dur * 1000
    if loop:
        d = np.abs(np.diff(mono))
        j = abs(mono[0] - mono[-1])
        r['seam'] = float(np.mean(d < j) * 100)  # 이음새 한 칸 차이가 곡 안 샘플 차이 중 몇 %ile 인지 (99 미만이면 튐 없음)
        r['seam_rms'] = 20 * np.log10(np.sqrt(np.mean(mono[:2205] ** 2)) / (np.sqrt(np.mean(mono[-2205:] ** 2)) + 1e-12))
        f = np.abs(np.fft.rfft(mono)) ** 2; fr = np.fft.rfftfreq(len(mono), 1 / sr)
        r['band_1_4k'] = float(f[(fr >= 1000) & (fr < 4000)].sum() / f.sum() * 100)
        r['above_4k'] = float(f[fr >= 4000].sum() / f.sum() * 100)
    return r


def voice_rows():
    idx_path = os.path.join(NEXT, 'voice', 'index.json')
    if not os.path.exists(idx_path):
        return []
    idx = json.load(open(idx_path))
    lines = {}
    lp = os.path.join(NEXT, 'voice', 'lines.json')
    if os.path.exists(lp):
        for l in json.load(open(lp)):
            lines[l['key']] = l
    rows = []
    for key, f in sorted(idx.items()):
        r = measure(os.path.join(NEXT, 'voice', f))
        l = lines.get(key, {})
        r['key'] = key; r['text'] = l.get('text', ''); r['world'] = key.split('_')[0]
        n = len(''.join(ch for ch in r['text'] if ch.isalnum()))
        r['chars'] = n
        r['ms_per_char'] = (r['dur'] * 1000 / n) if n else float('nan')
        rows.append(r)
    # 이상치: 월드(언어)별 글자당 길이 중앙값에서 0.55배 미만 / 1.8배 초과
    for w in set(r['world'] for r in rows):
        v = [r['ms_per_char'] for r in rows if r['world'] == w and r['chars'] >= 3]
        med = float(np.median(v)) if v else float('nan')
        for r in rows:
            if r['world'] == w:
                ratio = r['ms_per_char'] / med if med == med else float('nan')
                r['ratio'] = ratio
                r['outlier'] = r['chars'] >= 3 and (ratio < 0.55 or ratio > 1.8)
    return rows


def fmt(v, d=1):
    return '-' if v is None or v != v else f'{v:.{d}f}'


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--md', action='store_true'); ap.add_argument('--json', default='')
    a = ap.parse_args()
    audio = []
    for sub, loop in (('bgm', True), ('sfx', False)):
        d = os.path.join(NEXT, 'audio', sub)
        if os.path.isdir(d):
            audio += [measure(os.path.join(d, f), loop) for f in sorted(os.listdir(d)) if f.endswith('.mp3')]
    voice = voice_rows()
    if a.json:
        json.dump({'audio': audio, 'voice': voice}, open(a.json, 'w'), ensure_ascii=False, indent=1, default=float)
    print('| 파일 | 길이(s) | LUFS | 피크(dBFS) | 트루피크 | 잘림 | 앞무음(ms) | 뒤무음(ms) | 이음새 %ile | 1~4kHz% |')
    print('|---|---|---|---|---|---|---|---|---|---|')
    for r in audio:
        print(f"| {r['file']} | {fmt(r['dur'],2)} | {fmt(r['lufs'])} | {fmt(r['peak'])} | {fmt(r['tpeak'])} | {r['clip']} | "
              f"{fmt(r['lead'],0)} | {fmt(r['tail'],0)} | {fmt(r.get('seam'),2)} | {fmt(r.get('band_1_4k'))} |")
    if voice:
        print()
        print('| 키 | 문장 | 길이(s) | LUFS | 피크 | 잘림 | 앞(ms) | 뒤(ms) | ms/글자 | 비율 |')
        print('|---|---|---|---|---|---|---|---|---|---|')
        for r in voice:
            flag = ' **이상**' if r.get('outlier') else ''
            print(f"| {r['key']} | {r['text']} | {fmt(r['dur'],2)} | {fmt(r['lufs'])} | {fmt(r['peak'])} | {r['clip']} | "
                  f"{fmt(r['lead'],0)} | {fmt(r['tail'],0)} | {fmt(r['ms_per_char'],0)} | {fmt(r.get('ratio'),2)}{flag} |")
        for w in sorted(set(r['world'] for r in voice)):
            rs = [r for r in voice if r['world'] == w]
            L = np.array([r['lufs'] for r in rs if r['lufs'] == r['lufs']])
            print(f"\n{w}: {len(rs)}개, 총 {sum(r['dur'] for r in rs):.1f}s, LUFS {L.min():.1f}~{L.max():.1f} (중앙 {np.median(L):.1f}), "
                  f"최대 피크 {max(r['peak'] for r in rs):.1f}, 잘림 {sum(r['clip'] for r in rs)}, 이상치 {sum(1 for r in rs if r.get('outlier'))}")
