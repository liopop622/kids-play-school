# 배경음악 4곡 + 효과음 7개를 코드로 작곡·합성해서 next/audio/ 에 mp3로 렌더링해요.
# 모두 이 파일에서 새로 쓴 원곡이에요(외부 샘플·기존 곡 없음). 라이선스: CC0 (next/audio/CREDITS.md).
#
# 준비: pip install numpy scipy pyloudnorm   + ffmpeg(libmp3lame)
# 사용: python3 next/audio/tools/compose_synth.py [--only home,ko,en,num,sfx]
#
# 이음새 없는 반복: 곡 길이 N 샘플 버퍼에 음을 "둥글게"(끝을 넘는 꼬리는 맨 앞에 더해) 쌓고,
# 잔향·필터도 원형으로 걸어서 마지막 샘플 다음이 정확히 첫 샘플로 이어져요.
# 나레이션과 겹침: 멜로디는 부드러운 사인 계열, 2~4kHz(말소리 또렷함 대역)를 살짝 깎고 7kHz 위는 잘라요.
import argparse, os, subprocess, tempfile, wave
import numpy as np
from scipy.signal import butter, sosfilt
import pyloudnorm as pyln

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'bgm-synth')  # 라운드 1 사인파 합성판(비교용). 지금 쓰는 판은 compose_sf.py
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    n = NAMES[name[0]]
    i = 1
    while i < len(name) and name[i] in '#b':
        n += 1 if name[i] == '#' else -1
        i += 1
    return n + 12 * (int(name[i:]) + 1)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_ar(n, a, r_tau, sr=SR):
    t = np.arange(n) / sr
    e = np.exp(-t / r_tau)
    na = max(1, int(a * sr))
    e[:na] *= np.linspace(0, 1, na) ** 1.5
    return e


def fade_tail(x, sec=0.03):
    n = min(len(x), int(sec * SR))
    x[-n:] *= np.linspace(1, 0, n)
    return x


# ---------- 악기 (모두 사인 배음 계열, 같은 음색 가족) ----------
def marimba(f, vel=1.0, length=1.4, bright=1.0):
    n = int(length * SR); t = np.arange(n) / SR
    decay = 0.55 * (440 / f) ** 0.35
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / decay)
    x += 0.22 * bright * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / (decay * 0.18))
    x += 0.04 * bright * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t / 0.02)
    x *= env_ar(n, 0.003, 1e9)
    return fade_tail(x * vel)


def bell(f, vel=1.0, length=2.2):
    n = int(length * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.9)
    x += 0.25 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 0.35)
    x += 0.08 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.15)
    x *= env_ar(n, 0.004, 1e9)
    return fade_tail(x * vel)


def harp(f, vel=1.0, length=2.2):
    n = int(length * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 1.1)
    x += 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.35)
    x += 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.15)
    x *= env_ar(n, 0.006, 1e9)
    return fade_tail(x * vel)


def bass(f, dur, vel=1.0, round_=0.3):
    n = int((dur + 0.25) * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + round_ * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.25)
    e = env_ar(n, 0.012, 0.9)
    rel = int(dur * SR)
    if rel < n:
        e[rel:] *= np.exp(-np.arange(n - rel) / SR / 0.06)
    return fade_tail(x * e * vel)


def flute(f, dur, vel=1.0):
    n = int((dur + 0.4) * SR); t = np.arange(n) / SR
    vib = 1 + 0.003 * np.sin(2 * np.pi * 5 * t) * np.clip(t / 0.4, 0, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    x = np.sin(ph) + 0.15 * np.sin(2 * ph)
    e = np.minimum(1, t / 0.07) * np.exp(-t / 4)
    rel = int(dur * SR)
    e[rel:] *= np.exp(-np.arange(n - rel) / SR / 0.12)
    return fade_tail(x * e * vel)


def pad(freqs, dur, vel=1.0, attack=0.8, release=1.2, harmonics=7):
    n = int((dur + release * 2.5) * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for f in freqs:
        for det in (-0.004, 0.004):
            ff = f * (1 + det)
            for h in range(1, harmonics + 1):
                x += np.sin(2 * np.pi * ff * h * t + h * 1.3) / h ** 1.6
    e = np.minimum(1, t / attack)
    rel = int(dur * SR)
    e[rel:] *= np.exp(-np.arange(n - rel) / SR / release)
    x = x * e / (len(freqs) * 2.5)
    sos = butter(2, 1400, 'low', fs=SR, output='sos')
    return fade_tail(sosfilt(sos, x) * vel)


def woodblock(vel=1.0):
    n = int(0.08 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.012) + 0.3 * np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.006)
    return fade_tail(x * env_ar(n, 0.001, 1e9) * vel)


def bubble(vel=1.0, f0=380, f1=820, length=0.12):
    n = int(length * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / length)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / length) ** 2
    return x * vel


def noise_band(n, lo, hi, seed):
    rng = np.random.default_rng(seed)
    sos = butter(2, [lo, hi], 'band', fs=SR, output='sos')
    return sosfilt(sos, rng.standard_normal(n))


# ---------- 원형 버퍼 ----------
class Loop:
    def __init__(self, seconds):
        self.n = int(round(seconds * SR))
        self.buf = np.zeros((2, self.n))

    def add(self, sig, at_sec, pan=0.0, gain=1.0):
        s = int(round(at_sec * SR)) % self.n
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        idx = (s + np.arange(len(sig))) % self.n
        np.add.at(self.buf[0], idx, sig * gain * l * 1.414)
        np.add.at(self.buf[1], idx, sig * gain * r * 1.414)


def circ_filter(x, sos):
    """원형 신호에 필터 (3번 이어 붙여 가운데만 씀 → 이음새 없음)."""
    n = x.shape[-1]
    y = sosfilt(sos, np.concatenate([x, x, x], axis=-1), axis=-1)
    return y[..., n:2 * n]


def peaking(f0, gain_db, q):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return np.array([[b[0] / a[0], b[1] / a[0], b[2] / a[0], 1, a[1] / a[0], a[2] / a[0]]])


def reverb_ir(t60, seed, n_ch=2, damp=5000):
    n = int(t60 * SR)
    t = np.arange(n) / SR
    irs = []
    for c in range(n_ch):
        rng = np.random.default_rng(seed + c)
        ir = rng.standard_normal(n) * np.exp(-6.9 * t / t60)
        ir = sosfilt(butter(1, damp, 'low', fs=SR, output='sos'), ir)
        ir[: int(0.012 * SR)] = 0  # 앞 반사 지연
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    return irs


def circ_reverb(x, t60, wet, seed=7):
    n = x.shape[-1]
    out = np.empty_like(x)
    for c, ir in enumerate(reverb_ir(t60, seed)):
        h = np.zeros(n)
        k = min(len(ir), n)
        h[:k] += ir[:k]
        out[c] = np.real(np.fft.ifft(np.fft.fft(x[c]) * np.fft.fft(h)))
    return x * (1 - wet * 0.5) + out * wet


def master(x, loop=True):
    """말소리 대역 살짝 비우기 + 높은 음 부드럽게."""
    f = circ_filter if loop else (lambda s, sos: sosfilt(sos, s, axis=-1))
    x = f(x, peaking(2800, -4.0, 0.8))
    x = f(x, butter(2, 7000, 'low', fs=SR, output='sos'))
    x = f(x, butter(2, 40, 'high', fs=SR, output='sos'))
    return x


def normalize(x, lufs, peak_db):
    meter = pyln.Meter(SR)
    if x.shape[-1] / SR >= 0.5:
        cur = meter.integrated_loudness(x.T)
        g = 10 ** ((lufs - cur) / 20)
    else:
        g = 10 ** ((lufs + 3 - 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)) / 20)
    pk = np.max(np.abs(x)) * g
    lim = 10 ** (peak_db / 20)
    if pk > lim:
        g *= lim / pk
    return x * g


def write_mp3(x, path, kbps):
    x = np.clip(x, -1, 1)
    pcm = (x.T * 32767).astype('<i2')
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'x.wav')
        with wave.open(w, 'wb') as f:
            f.setnchannels(pcm.shape[1]); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', f'{kbps}k',
                        '-ar', str(SR), path], check=True)


def seq(s):
    """'C5:1 E5:0.5 r:1' → [(midi|None, 박자)]"""
    out = []
    for tok in s.split():
        nm, d = tok.split(':')
        out.append((None if nm == 'r' else midi(nm), float(d)))
    return out


def chord(names, octave):
    """'C E G' 를 octave 근처 위로 쌓기"""
    ms, last = [], None
    for nm in names.split():
        m = midi(nm + str(octave))
        while last is not None and m <= last:
            m += 12
        ms.append(m); last = m
    return ms


# ---------- 곡 ----------
def song_home():
    bpm = 92; beat = 60 / bpm; bars = 16
    L = Loop(bars * 4 * beat)
    chords = ['F A C', 'D F A', 'Bb D F', 'C E G', 'F A C', 'D F A', 'Bb D F', 'C E G',
              'Bb D F', 'C E G', 'A C E', 'D F A', 'Bb D F', 'C E G', 'F A C', 'F A C']
    mel = seq('A4:1 C5:1 F5:1.5 E5:0.5 D5:1 C5:1 A4:2 Bb4:1 D5:1 F5:1 D5:1 C5:1.5 G4:0.5 C5:2 '
              'A4:1 C5:1 F5:1 A5:1 G5:1 F5:0.5 E5:0.5 D5:2 D5:1 F5:1 Bb4:1 D5:1 C5:3 r:1 '
              'D5:0.5 C5:0.5 Bb4:1 D5:2 E5:0.5 D5:0.5 C5:1 E5:2 C5:1 E5:1 A5:1.5 G5:0.5 F5:1 E5:1 D5:2 '
              'D5:1 F5:1 G5:1 F5:1 E5:1 G5:1 C5:2 A4:1 C5:0.5 D5:0.5 F5:2 F5:2 r:1 C5:1')
    t = 0
    for m, d in mel:
        if m:
            L.add(bell(hz(m), 0.55, 2.0), t, 0.15)
            L.add(marimba(hz(m), 0.35), t, 0.15)
        t += d * beat
    for b, c in enumerate(chords):
        ms = chord(c, 3); t0 = b * 4 * beat
        L.add(pad([hz(m) for m in ms], 4 * beat, 0.22, 0.5, 0.8), t0, 0)
        L.add(bass(hz(ms[0] - 12), beat * 1.6, 0.7), t0, 0)
        L.add(bass(hz(ms[2] - 24), beat * 1.6, 0.55), t0 + 2 * beat, 0)
        for k in (1, 3):
            for j, m in enumerate(ms):
                L.add(marimba(hz(m + 12), 0.12, 0.6, 0.5), t0 + k * beat + j * 0.012, -0.35)
    x = circ_reverb(L.buf, 1.4, 0.35, 11)
    return master(x)


def song_ko():
    bpm = 104; beat = 60 / bpm; bars = 16
    L = Loop(bars * 4 * beat)
    chords = ['C E G', 'F A C', 'G B D', 'C E G', 'A C E', 'F A C', 'G B D', 'C E G',
              'F A C', 'G B D', 'E G B', 'A C E', 'F A C', 'G B D', 'C E G', 'G B D']
    mel = seq('C5:0.5 E5:0.5 G5:1 E5:0.5 C5:0.5 G4:1 A4:0.5 C5:0.5 F5:1 E5:0.5 D5:0.5 C5:1 '
              'B4:0.5 D5:0.5 G5:1 F5:0.5 D5:0.5 B4:1 C5:1 E5:0.5 E5:0.5 C5:1 r:1 '
              'A4:0.5 C5:0.5 E5:1 A5:0.5 G5:0.5 E5:1 F5:0.5 E5:0.5 D5:0.5 C5:0.5 A4:1 C5:1 '
              'D5:0.5 D5:0.5 B4:0.5 D5:0.5 G5:1 F5:1 E5:1 C5:1 C5:1 r:1 '
              'A5:0.5 G5:0.5 F5:1 C5:0.5 F5:0.5 A5:1 G5:0.5 F5:0.5 D5:1 B4:0.5 D5:0.5 G5:1 '
              'E5:0.5 G5:0.5 B5:1 G5:0.5 E5:0.5 B4:1 C5:0.5 E5:0.5 A5:1.5 r:1.5 '
              'F5:1 A5:0.5 F5:0.5 C5:1 F5:1 D5:0.5 E5:0.5 F5:0.5 G5:0.5 D5:1 B4:1 '
              'C5:0.5 E5:0.5 G5:0.5 E5:0.5 C5:1 r:1 G4:0.5 G4:0.5 r:0.5 B4:0.5 D5:1 r:1')
    t = 0
    for i, (m, d) in enumerate(mel):
        if m:
            sw = 0.03 * beat if (round(t / beat * 2) % 2) else 0  # 살짝 통통 튀는 스윙
            L.add(marimba(hz(m), 0.8), t + sw, 0.1)
            L.add(marimba(hz(m - 12), 0.18, 1.0, 0.4), t + sw + 0.008, -0.1)
        t += d * beat
    for b, c in enumerate(chords):
        ms = chord(c, 3); t0 = b * 4 * beat
        L.add(bass(hz(ms[0] - 12), beat * 0.7, 0.85, 0.6), t0, 0)
        L.add(bass(hz(ms[2] - 24), beat * 0.7, 0.7, 0.6), t0 + 2 * beat, 0)
        for k in (1, 3):
            for j, m in enumerate(ms):
                L.add(marimba(hz(m + 12), 0.22, 0.5, 0.6), t0 + k * beat + j * 0.01, -0.4)
            L.add(woodblock(0.10), t0 + k * beat + beat * 0.5, 0.45)
        L.add(pad([hz(m) for m in ms], 4 * beat, 0.08, 0.3, 0.5, 4), t0, 0)
    x = circ_reverb(L.buf, 0.9, 0.25, 21)
    return master(x)


def song_en():
    eighth = 60 / 180; bar = 12 * eighth; bars = 12
    L = Loop(bars * bar)
    chords = ['D F# A C#', 'G B D F#', 'B D F# A', 'A C# E G', 'D F# A C#', 'G B D F#', 'E G B D', 'A C# E G',
              'G B D F#', 'A C# E G', 'B D F# A', 'A D E A']
    mel = seq('F#5:3 A5:3 E5:6 D5:3 B4:3 D5:6 F#5:3 D5:3 A5:6 G5:3 F#5:3 E5:6 '
              'F#5:3 A5:3 B5:3 A5:3 G5:6 F#5:3 D5:3 E5:3 G5:3 B4:6 C#5:3 E5:3 A5:6 '
              'B5:3 A5:3 F#5:6 E5:3 F#5:3 A5:6 F#5:3 D5:3 B4:6 C#5:6 r:6')
    t = 0
    for m, d in mel:
        if m:
            L.add(flute(hz(m), d * eighth * 0.92, 0.32), t, 0.2)
        t += d * eighth
    pat = [0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]
    for b, c in enumerate(chords):
        ms = chord(c, 3); t0 = b * bar
        tones = ms + [m + 12 for m in ms]
        for i, p in enumerate(pat):
            v = 0.32 + 0.22 * np.sin(np.pi * i / 12)  # 물결처럼 커졌다 작아짐
            pan = -0.5 + i / 11
            L.add(harp(hz(tones[p]), v, 1.8), t0 + i * eighth, pan)
        L.add(bass(hz(ms[0] - 12), bar * 0.48, 0.55, 0.1), t0, 0)
        L.add(bass(hz(ms[0] - 12), bar * 0.48, 0.4, 0.1), t0 + bar / 2, 0)
        L.add(pad([hz(m) for m in ms[:3]], bar, 0.16, 1.4, 1.5), t0, 0)
    rng = np.random.default_rng(5)
    for b in range(bars):
        for _ in range(2):
            L.add(bubble(0.07, rng.uniform(300, 450), rng.uniform(700, 950)), b * bar + rng.uniform(0, bar), rng.uniform(-0.8, 0.8))
    # 파도 소리: 낮게 깎은 잡음을 한 마디(4초)마다 밀려왔다 빠지게
    n = L.n; t = np.arange(n) / SR
    wash = noise_band(n, 150, 900, 9) * (0.5 - 0.5 * np.cos(2 * np.pi * t / (bar)))  # 주기가 곡 길이를 나눔
    L.buf += 0.02 * np.vstack([wash, np.roll(wash, SR // 3)])
    x = circ_reverb(L.buf, 2.4, 0.45, 31)
    return master(x)


def song_num():
    bpm = 72; beat = 60 / bpm; bars = 12
    L = Loop(bars * 4 * beat)
    chords = ['C E G B', 'D F# A C', 'A C E G', 'F A C E', 'C E G B', 'D F# A C', 'E G B D', 'F A C E',
              'A C E G', 'F A C E', 'D F A C', 'G C D F']
    mel = seq('E5:2 G5:2 F#5:2 A5:1 F#5:1 E5:3 C5:1 A5:2 G5:2 E5:1 G5:1 C6:2 B5:2 A5:1 F#5:1 '
              'G5:2 E5:1 D5:1 E5:2 C5:2 C5:1 E5:1 A5:2 G5:1 A5:1 C6:2 A5:2 F5:1 D5:1 D5:2 r:2')
    t = 0
    for m, d in mel:
        if m:
            L.add(bell(hz(m), 0.42, 3.0), t, 0.25)
        t += d * beat
    for b, c in enumerate(chords):
        ms = chord(c, 3); t0 = b * 4 * beat
        L.add(pad([hz(m) for m in ms], 4 * beat, 0.42, 1.6, 2.0, 9), t0, 0)
        L.add(bass(hz(ms[0] - 12), 4 * beat * 0.95, 0.45, 0.05), t0, 0)
        for i in range(8):  # 삐삐 걸음 같은 부드러운 8분음표 반짝임
            m = ms[[0, 2, 1, 3, 2, 1, 3, 2][i]] + 12
            L.add(marimba(hz(m), 0.10, 0.6, 0.2), t0 + i * beat / 2, -0.4 + 0.8 * (i % 2))
    rng = np.random.default_rng(3)
    penta = [midi(x) for x in ('C6', 'D6', 'E6', 'G6', 'A6')]
    for b in range(bars):
        for _ in range(3):
            L.add(bell(hz(rng.choice(penta)), 0.05, 1.6), b * 4 * beat + rng.uniform(0, 4 * beat), rng.uniform(-0.9, 0.9))
    x = circ_reverb(L.buf, 3.2, 0.55, 41)
    return master(x)


# ---------- 효과음 ----------
def one_shot(parts, length):
    n = int(length * SR); x = np.zeros((2, n))
    for sig, at, pan in parts:
        s = int(at * SR); e = min(n, s + len(sig)); k = e - s
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        x[0, s:e] += sig[:k] * l * 1.414; x[1, s:e] += sig[:k] * r * 1.414
    return x


def short_reverb(x, t60=0.6, wet=0.25):
    out = np.empty_like(x)
    for c, ir in enumerate(reverb_ir(t60, 99)):
        out[c] = np.convolve(x[c], ir)[: x.shape[1]]
    return x * (1 - wet * 0.5) + out * wet


def sfx_all():
    m = lambda n: hz(midi(n))
    s = {}
    s['tap'] = one_shot([(marimba(m('G5'), 1, 0.15, 0.4), 0, 0)], 0.16)
    s['correct'] = one_shot([(marimba(m('E5'), 0.8, 0.5), 0, -0.1), (marimba(m('C6'), 0.9, 0.8), 0.11, 0.1),
                             (bell(m('C6'), 0.35, 0.8), 0.11, 0.1)], 0.85)
    # 오답: 꾸짖지 않는 "음?" — 낮고 부드러운 두 음(장2도 아래), 밝은 배음 없이
    s['wrong'] = one_shot([(marimba(m('E4'), 0.7, 0.45, 0.15), 0, 0), (marimba(m('D4'), 0.6, 0.6, 0.15), 0.16, 0)], 0.75)
    s['star'] = one_shot([(bell(m(n), 0.5 - 0.06 * i, 0.9), i * 0.07, -0.3 + 0.3 * i)
                          for i, n in enumerate(['G5', 'C6', 'E6'])], 1.0)
    s['unlock'] = one_shot([(marimba(m(n), 0.75, 1.0), i * 0.09, -0.4 + 0.25 * i) for i, n in enumerate(['C5', 'E5', 'G5', 'C6'])]
                           + [(bell(m(n), 0.25, 1.4), 0.38, 0) for n in ('E5', 'G5', 'C6')]
                           + [(bass(m('C3'), 0.6, 0.5), 0.36, 0)], 1.7)
    s['complete'] = one_shot([(marimba(m(n), 0.8, 0.8), i * 0.13, -0.3 + 0.2 * i) for i, n in enumerate(['C5', 'E5', 'G5'])]
                             + [(marimba(m(n), 0.7, 1.6), 0.45, 0) for n in ('C5', 'E5', 'G5', 'C6')]
                             + [(bell(m(n), 0.3, 1.8), 0.45, 0) for n in ('G5', 'C6')]
                             + [(bass(m('C3'), 1.0, 0.6), 0.45, 0)], 2.4)
    n = int(0.36 * SR); t = np.arange(n) / SR
    nz = np.random.default_rng(1).standard_normal(n)
    # 페이지 넘김: 위로 쓸어 올라가는 부드러운 바람 소리
    out = np.zeros(n); fc = 350 * (4 ** (t / t[-1]))
    for i in range(0, n, 512):
        sos = butter(2, [fc[i], fc[i] * 2.2], 'band', fs=SR, output='sos')
        out[i:i + 512] = sosfilt(sos, nz[max(0, i - 2048):i + 512])[-len(out[i:i + 512]):]
    out *= np.sin(np.pi * t / t[-1]) ** 2
    s['page'] = one_shot([(out, 0, -0.3), (marimba(m('C5'), 0.15, 0.3, 0.2), 0.22, 0.3)], 0.5)
    res = {}
    for k, x in s.items():
        x = short_reverb(x, 0.5, 0.2)
        x = master(x, loop=False)
        n = x.shape[1]; f = min(n // 4, int(0.02 * SR)); x[:, -f:] *= np.linspace(1, 0, f)
        x = normalize(x, -18 if k != 'tap' else -20, -3.0)
        loud = np.nonzero(np.max(np.abs(x), axis=0) > 10 ** (-60 / 20))[0]  # 꼬리 무음 다듬기
        end = min(x.shape[1], loud[-1] + int(0.02 * SR))
        x = x[:, :end]; f = int(0.015 * SR); x[:, -f:] *= np.linspace(1, 0, f)
        res[k] = x
    return res


SONGS = {'home': song_home, 'ko': song_ko, 'en': song_en, 'num': song_num}

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='home,ko,en,num,sfx')
    a = ap.parse_args()
    only = a.only.split(',')
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(os.path.join(OUT, 'sfx'), exist_ok=True)
    for k, fn in SONGS.items():
        if k in only:
            x = normalize(fn(), -18, -1.5)
            write_mp3(x, os.path.join(OUT, k + '.mp3'), 112)
            print('bgm', k, round(x.shape[1] / SR, 2), 's')
    if 'sfx' in only:
        for k, x in sfx_all().items():
            write_mp3(x, os.path.join(OUT, 'sfx', k + '.mp3'), 96)
            print('sfx', k, round(x.shape[1] / SR, 2), 's')
