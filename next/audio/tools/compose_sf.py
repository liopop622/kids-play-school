# 배경음악 4곡 + 효과음 7개를 "실제 악기 샘플"(FluidR3_GM SoundFont, MIT)로 렌더링해요.
# 곡(멜로디·화성·반주 패턴)은 이 파일에서 새로 쓴 원곡이에요. 기존 곡·캐릭터 주제가 흉내 없음.
#
# 준비(우분투): apt-get install fluidsynth fluid-soundfont-gm   + pip install numpy scipy pyloudnorm + ffmpeg
#   SoundFont: /usr/share/sounds/sf2/FluidR3_GM.sf2 (--sf2 로 바꿀 수 있음)
# 사용: python3 next/audio/tools/compose_sf.py [--only home,ko,en,num,sfx] [--wav-dir /tmp/x]
#
# 이음새 없는 반복: 곡을 3번 이어 붙인 MIDI를 잔향 없이 렌더 → 가운데(2번째) 한 바퀴만 잘라요.
#   2번째 바퀴 앞에는 1번째 바퀴의 꼬리가, 끝에는 3번째로 넘어가는 꼬리가 들어 있어서
#   마지막 샘플 다음이 첫 샘플로 그대로 이어져요. 잔향·필터는 그 뒤에 원형(circular)으로 걸어요.
# 나레이션과 겹침: 말소리 또렷함 대역(2.8kHz)을 살짝 파고, 7.5kHz 위는 부드럽게 잘라요.
import argparse, os, struct, subprocess, tempfile, wave
import numpy as np
from scipy.signal import butter, sosfilt
import pyloudnorm as pyln

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..')
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
NAMES = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}

# GM 악기 번호(0부터)
MUSIC_BOX, PIANO, CELESTA, MARIMBA, VIBES = 10, 0, 8, 12, 11
NYLON, AC_BASS, PIZZ, HARP, STRINGS, SLOW_STR = 24, 32, 45, 46, 48, 49
WARM_PAD, NEWAGE_PAD, CHOIR, KALIMBA, FLUTE = 89, 88, 52, 108, 73
# GM 타악기(채널 10)
SHAKER, WOOD_HI, WOOD_LO, TRIANGLE, CLAVES, MARACAS = 82, 76, 77, 81, 75, 70


def midi(name):
    n = NAMES[name[0]]; i = 1
    while i < len(name) and name[i] in '#b':
        n += 1 if name[i] == '#' else -1; i += 1
    return n + 12 * (int(name[i:]) + 1)


QUAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'maj7': [0, 4, 7, 11], 'm7': [0, 3, 7, 10],
        'sus': [0, 5, 7], 'sus2': [0, 2, 7], '6': [0, 4, 7, 9], 'add9': [0, 4, 7, 14]}


def chord(sym):
    """'F', 'Am', 'Gm7', 'D/C' → (근음 pc, [음정], 베이스 pc)"""
    bass = None
    if '/' in sym:
        sym, b = sym.split('/'); bass = NAMES[b[0]] + (1 if b[1:] == '#' else -1 if b[1:] == 'b' else 0)
    r = NAMES[sym[0]]; q = sym[1:]
    if q[:1] in ('#', 'b'):
        r += 1 if q[0] == '#' else -1; q = q[1:]
    r %= 12
    return r, QUAL[q], (r if bass is None else bass % 12)


def tones_near(sym, lo):
    """코드 구성음을 midi lo 이상에서 위로 쌓기"""
    r, iv, _ = chord(sym)
    base = lo + ((r - lo) % 12)
    return [base + i for i in iv]


def seq(s):
    out = []
    for tok in s.split():
        nm, d = tok.split(':')
        out.append((None if nm == 'r' else midi(nm), float(d)))
    return out


class Song:
    """음표 목록 (채널, 시작 박, 길이 박, 음높이, 세기). 박 = 4분음표."""

    def __init__(self, beat_ms, beats):
        # 박 길이를 정수 ms로: PPQ = beat_ms 라 1틱 = 정확히 1ms → fluidsynth 재생 시각이 바퀴마다 똑같아요.
        # 한 바퀴 길이는 0.64초(=28224샘플, 64샘플 블록·1ms 둘 다 나눠떨어짐)의 배수가 되게 골라요.
        self.beat_ms, self.beats = beat_ms, beats
        self.bpm = 60000 / beat_ms
        self.notes, self.programs, self.ch_vol, self.ch_pan = [], {}, {}, {}

    def inst(self, ch, program, vol=100, pan=64):
        self.programs[ch] = program; self.ch_vol[ch] = vol; self.ch_pan[ch] = pan

    def note(self, ch, at, dur, pitch, vel):
        self.notes.append((ch, at, dur, pitch, vel))

    def melody(self, ch, at, s, vel, shift=0, legato=0.95, accent=None):
        t = at
        for i, (p, d) in enumerate(seq(s)):
            if p is not None:
                v = vel + (accent(t) if accent else 0)
                self.note(ch, t, d * legato, p + shift, v)
            t += d
        return t


# ---------- MIDI 파일 쓰기 (형식 0) ----------
def vlq(n):
    b = [n & 0x7F]; n >>= 7
    while n:
        b.append((n & 0x7F) | 0x80); n >>= 7
    return bytes(reversed(b))


def write_midi(song, path, repeats=3, tail_beats=16, seed=1, humanize=True):
    rng = np.random.default_rng(seed)
    ev = []  # (tick, order, bytes)
    PPQ = song.beat_ms
    us = song.beat_ms * 1000
    ev.append((0, 0, b'\xff\x51\x03' + us.to_bytes(3, 'big')))
    for ch, pg in song.programs.items():
        if ch != 9:
            ev.append((0, 1, bytes([0xC0 | ch, pg])))
        ev.append((0, 1, bytes([0xB0 | ch, 7, song.ch_vol[ch]])))
        ev.append((0, 1, bytes([0xB0 | ch, 10, song.ch_pan[ch]])))
        ev.append((0, 1, bytes([0xB0 | ch, 91, 0])))
        ev.append((0, 1, bytes([0xB0 | ch, 93, 0])))
    # 사람 손 느낌: 음표마다 정해진 작은 흔들림 (바퀴마다 똑같아서 반복은 그대로 이어짐)
    jit = [(rng.normal(0, 0.012) if humanize else 0, int(rng.integers(-5, 6)) if humanize else 0) for _ in song.notes]
    for r in range(repeats):
        off = r * song.beats
        for (ch, at, dur, p, v), (dj, dv) in zip(song.notes, jit):
            s = max(0.0, off + at + (dj if at > 0 else 0))
            t0 = int(round(s * PPQ)); t1 = int(round((s + max(dur, 0.05)) * PPQ))
            vel = int(np.clip(v + dv, 1, 127))
            ev.append((t0, 3, bytes([0x90 | ch, p, vel])))
            ev.append((t1, 2, bytes([0x80 | ch, p, 0])))
    end = int((repeats * song.beats + tail_beats) * PPQ)
    ev.append((end, 9, b'\xff\x2f\x00'))
    ev.sort(key=lambda e: (e[0], e[1]))
    data = bytearray(); last = 0
    for t, _, b in ev:
        data += vlq(t - last) + b; last = t
    with open(path, 'wb') as f:
        f.write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, song.beat_ms))
        f.write(b'MTrk' + struct.pack('>I', len(data)) + bytes(data))


def fluid(mid, sf2, gain=0.5):
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'o.wav')
        subprocess.run(['fluidsynth', '-ni', '-q', '-g', str(gain), '-R', '0', '-C', '0', '-r', str(SR),
                        '-o', 'synth.reverb.active=0', '-o', 'synth.chorus.active=0',
                        '-o', 'synth.polyphony=512', '-T', 'wav', '-O', 'float', '-F', w, sf2, mid],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        import soundfile as sf
        x, sr = sf.read(w, dtype='float64', always_2d=True)
        assert sr == SR
        return x.T


# ---------- 원형 처리 ----------
def circ_filter(x, sos):
    n = x.shape[-1]
    y = sosfilt(sos, np.concatenate([x, x, x], axis=-1), axis=-1)
    return y[..., n:2 * n]


def peaking(f0, gain_db, q):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return np.array([[b[0] / a[0], b[1] / a[0], b[2] / a[0], 1, a[1] / a[0], a[2] / a[0]]])


def reverb_ir(t60, seed, damp=4500, predelay=0.018):
    n = int(t60 * SR); t = np.arange(n) / SR; irs = []
    for c in range(2):
        rng = np.random.default_rng(seed + c)
        ir = rng.standard_normal(n) * np.exp(-6.9 * t / t60)
        ir = sosfilt(butter(1, damp, 'low', fs=SR, output='sos'), ir)
        ir[: int(predelay * SR)] = 0
        irs.append(ir / np.sqrt(np.sum(ir ** 2)))
    return irs


def circ_reverb(x, t60, wet, seed=7):
    n = x.shape[-1]; out = np.empty_like(x)
    for c, ir in enumerate(reverb_ir(t60, seed)):
        h = np.zeros(n); k = min(len(ir), n); h[:k] += ir[:k]
        out[c] = np.real(np.fft.ifft(np.fft.fft(x[c]) * np.fft.fft(h)))
    return x * (1 - wet * 0.4) + out * wet


def master(x, loop=True):
    f = circ_filter if loop else (lambda s, sos: sosfilt(sos, s, axis=-1))
    x = f(x, peaking(2800, -4.0, 0.8))
    x = f(x, butter(2, 7500, 'low', fs=SR, output='sos'))
    x = f(x, butter(2, 40, 'high', fs=SR, output='sos'))
    return x


def normalize(x, lufs, peak_db):
    meter = pyln.Meter(SR)
    if x.shape[-1] / SR >= 0.5:
        g = 10 ** ((lufs - meter.integrated_loudness(x.T)) / 20)
    else:
        g = 10 ** ((lufs + 3 - 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)) / 20)
    lim = 10 ** (peak_db / 20); pk = np.max(np.abs(x)) * g
    if pk > lim:
        g *= lim / pk
    return x * g


def write_mp3(x, path, kbps):
    x = np.clip(x, -1, 1); pcm = (x.T * 32767).astype('<i2')
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'x.wav')
        with wave.open(w, 'wb') as f:
            f.setnchannels(pcm.shape[1]); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', f'{kbps}k',
                        '-ar', str(SR), path], check=True)


def render_loop(song, sf2, t60, wet, gain=0.5):
    with tempfile.TemporaryDirectory() as td:
        m = os.path.join(td, 's.mid'); write_midi(song, m, repeats=3)
        x = fluid(m, sf2, gain)
    L = song.beats * song.beat_ms * SR // 1000
    assert (song.beats * song.beat_ms) % 640 == 0, '한 바퀴는 0.64초의 배수'
    a, b = x[:, L:2 * L], x[:, 2 * L:3 * L]
    drift = np.max(np.abs(a - b)) / (np.max(np.abs(a)) + 1e-12)
    print(f'  바퀴 2·3 차이(최대, 상대) {drift:.2e}')
    y = circ_reverb(a, t60, wet)
    return master(y), drift


# ---------- 반주 도우미 ----------
def bars(prog_str):
    """'F | Am | Gm7 C7 | F' → 마디별 [(코드, 박 비율)]"""
    return [b.split() for b in prog_str.split('|')]


def per_beat(song_bars, bar_beats):
    """(마디 시작 박, 코드, 시작, 길이) 펼치기"""
    out = []
    for i, cs in enumerate(song_bars):
        d = bar_beats / len(cs)
        for j, c in enumerate(cs):
            out.append((i * bar_beats + j * d, c, d))
    return out


def diatonic_third_below(p, scale_pcs):
    for k in range(3, 5):
        if (p - k) % 12 in scale_pcs:
            return p - k
    return p - 3


# ---------- 곡 ----------
def song_home():
    """홈·놀이터: F장조 88bpm 32마디(87.0초). 뮤직박스 + 피아노. A A' B A''"""
    s = Song(680, 128)
    s.inst(0, MUSIC_BOX, 92, 72); s.inst(1, PIANO, 100, 58); s.inst(2, PIANO, 90, 64)
    A = bars('F | Am | Bb | C | F | Dm | Gm7 C7 | F')
    B = bars('Bb | C | Am | Dm | Gm7 | C | F | C7')
    m1 = ('A4:1 C5:1 F5:1.5 E5:0.5  E5:1 C5:1 A4:2  D5:1 F5:1 D5:1 Bb4:1  C5:1.5 D5:0.5 C5:1 G4:1 '
          'A4:1 C5:1 F5:1 A5:1  G5:1.5 F5:0.5 D5:2  Bb4:1 D5:1 E5:1 G5:1  F5:3 r:1')
    m2 = ('F5:1 D5:1 Bb4:1 D5:1  E5:1.5 D5:0.5 C5:2  C5:1 E5:1 A5:1 G5:1  F5:2 D5:2 '
          'D5:1 Bb4:1 G4:1 Bb4:1  C5:1 E5:1 G5:2  A5:1.5 G5:0.5 F5:1 C5:1  E5:1 G4:1 Bb4:1 C5:1')
    plan = [(A, m1, 'box'), (A, m1, 'piano'), (B, m2, 'box'), (A, m1, 'both')]
    for k, (prog, mel, who) in enumerate(plan):
        at = k * 32
        # 피아노 왼손: 마디 첫 박 베이스 + 부드러운 8분 분산화음
        for t, c, d in per_beat(prog, 4):
            r, _, bp = chord(c)
            bass = 41 + ((bp - 41) % 12)  # F2 근처
            s.note(2, at + t, d, bass, 56)
            ts = tones_near(c, 53)  # F3 위
            pat = [0, 1, 2, 1] if len(ts) == 3 else [0, 1, 2, 3]
            for i in range(int(d * 2)):
                if i == 0:
                    continue
                s.note(2, at + t + i * 0.5, 0.9, ts[pat[i % 4]], 40 + (4 if i % 2 == 0 else 0))
        if who in ('box', 'both'):
            s.melody(0, at, mel, 70, shift=0, legato=1.6)
        if who == 'piano':
            s.melody(1, at, mel, 62, shift=-12, legato=1.0)
            # 뮤직박스는 화음 꼭대기음만 반 마디마다 살짝
            for t, c, d in per_beat(prog, 4):
                ts = tones_near(c, 72)
                s.note(0, at + t, 1.5, ts[1], 38)
                s.note(0, at + t + 2, 1.5, ts[0], 32)
        if who == 'both':
            s.melody(1, at, mel, 40, shift=-12, legato=1.0)
    return s


def song_ko():
    """빵빵 마을: C장조 100bpm 32마디(76.8초). 마림바 + 우쿨렐레(나일론 기타) + 셰이커·우드블록 + 콘트라베이스."""
    s = Song(600, 128)
    s.inst(0, MARIMBA, 88, 70); s.inst(1, NYLON, 108, 52); s.inst(2, AC_BASS, 100, 64); s.inst(9, 0, 112, 64)
    s.inst(3, MARIMBA, 85, 80)
    A = bars('C | G | Am | F | C | F | G | C')
    B = bars('F | G | Em | Am | Dm | G | C | G7')
    mA = ('E5:0.5 G5:0.5 E5:0.5 C5:0.5 D5:1 E5:1  D5:0.5 B4:0.5 G4:1 B4:1 D5:1  C5:0.5 E5:0.5 A5:1 G5:1 E5:1 '
          'F5:1.5 E5:0.5 D5:1 C5:1  E5:0.5 G5:0.5 A5:0.5 G5:0.5 E5:1 C5:1  F5:0.5 A5:0.5 F5:0.5 C5:0.5 A4:1 C5:1 '
          'D5:1 G5:1 F5:0.5 E5:0.5 D5:1  C5:2 r:1 G4:1')
    mB = ('A4:1 C5:1 F5:1 E5:0.5 D5:0.5  D5:1 B4:1 G4:2  G4:0.5 B4:0.5 E5:1 D5:1 B4:1  C5:1 A4:1 E5:2 '
          'F5:1 E5:0.5 D5:0.5 A4:1 D5:1  B4:1 D5:1 G5:2  E5:0.5 D5:0.5 C5:0.5 E5:0.5 G5:1 E5:1  F5:1 D5:1 B4:1 G4:1')
    cmaj = {0, 2, 4, 5, 7, 9, 11}
    plan = [(A, mA, 1), (A, mA, 2), (B, mB, 2), (A, mA, 3)]
    for k, (prog, mel, lvl) in enumerate(plan):
        at = k * 32
        accent = lambda t: 8 if abs(t - round(t)) < 1e-6 and int(round(t)) % 2 == 0 else 0
        s.melody(0, at, mel, 78 if lvl < 3 else 84, legato=0.9, accent=accent)
        if lvl == 2 and prog is A:  # 3도 아래 화음
            t = at
            for p, d in seq(mel):
                if p is not None:
                    s.note(3, t, d * 0.9, diatonic_third_below(p, cmaj), 52)
                t += d
        for t, c, d in per_beat(prog, 4):
            r, _, bp = chord(c)
            # 콘트라베이스 쿵-짝: 근음, 5도
            root = 36 + ((bp - 36) % 12)
            s.note(2, at + t, 0.8, root, 72)
            s.note(2, at + t + 2, 0.8, root + 7 if root + 7 < 52 else root - 5, 62)
            # 우쿨렐레 스트럼: D - D U - U D U (8분 격자), 아래→위 / 위→아래로 살짝 퍼지게
            ts = tones_near(c, 60)[:3] + [tones_near(c, 60)[0] + 12]
            for pos, down, v in ((0, 1, 56), (1, 1, 48), (1.5, 0, 40), (2.5, 0, 42), (3, 1, 50), (3.5, 0, 38)):
                order = ts if down else ts[::-1]
                for i, p in enumerate(order):
                    s.note(1, at + t + pos + i * 0.025, 0.42, p, v - i * 2 + (6 if lvl == 3 else 0))
        # 타악기
        for b in range(32 * 2):
            t = at + b * 0.5
            s.note(9, t, 0.1, SHAKER, 46 if b % 2 else 32)
            if lvl >= 2 and b % 4 == 2:
                s.note(9, t, 0.1, WOOD_LO, 56)
            if lvl == 3 and b % 8 == 7:
                s.note(9, t, 0.1, WOOD_HI, 42)
        s.note(9, at, 0.5, TRIANGLE, 50)
    return s


def song_en():
    """영어 바다: D장조 6/8 (점4분=62.5) 32마디(61.4초). 하프 아르페지오 + 첼레스타 + 느린 현."""
    s = Song(640, 96)
    s.inst(0, CELESTA, 100, 76); s.inst(1, HARP, 105, 56); s.inst(2, SLOW_STR, 78, 64); s.inst(3, HARP, 95, 70)
    A = bars('D | Bm | G | A | D | G | Em A | D')
    B = bars('G | A | F#m | Bm | G | A | G | A')
    mA = ('F#5:1 E5:0.5 D5:1.5  B4:0.5 C#5:0.5 D5:0.5 F#5:1.5  G5:1 F#5:0.5 E5:1 D5:0.5  E5:3 '
          'A5:1 F#5:0.5 D5:1.5  G5:1 B4:0.5 D5:1.5  E5:1.5 C#5:1.5  D5:3')
    mB = ('B4:1 D5:0.5 G5:1.5  E5:1 C#5:0.5 A4:1.5  F#5:1 E5:0.5 C#5:1.5  D5:1.5 B4:1.5 '
          'D5:1 E5:0.5 G5:1.5  F#5:1 E5:0.5 C#5:1.5  B4:1.5 D5:1.5  E5:1.5 r:1.5')
    plan = [(A, mA, 'cel', False), (A, mA, 'harp', True), (B, mB, 'cel', True), (A, mA, 'cel', True)]
    for k, (prog, mel, who, strings) in enumerate(plan):
        at = k * 24
        for t, c, d in per_beat(prog, 3):
            r, iv, bp = chord(c)
            root = 38 + ((bp - 38) % 12)  # D2 근처
            ts = tones_near(c, root + 12)
            if who == 'harp' or prog is B:
                pat = [root, root + 7, ts[1] + 12] if d >= 3 else [root, ts[1] + 12]
                step = d / len(pat)
            else:
                pat = [root, root + 7, root + 12, ts[1] + 12, root + 12, root + 7][: int(d * 2)]
                step = 0.5
            for i, p in enumerate(pat):
                s.note(1, at + t + i * step, 1.6, p, 52 - (6 if i else 0))
            if strings:
                for p in tones_near(c, 55):
                    s.note(2, at + t, d, p, 38)
                s.note(2, at + t, d, root + 12, 34)
        if who == 'cel':
            s.melody(0, at, mel, 66, legato=1.2)
        else:
            s.melody(3, at, mel, 72, shift=-12, legato=1.3)
            # 첼레스타는 마디 끝 대답 한 음
            for b in range(8):
                c = prog[b][-1]
                ts = tones_near(c, 74)
                s.note(0, at + b * 3 + 2, 0.9, ts[0], 40)
                s.note(0, at + b * 3 + 2.5, 0.9, ts[1], 36)
    return s


def song_num():
    """숫자 우주: C 리디안 75bpm 24마디(76.8초). 따뜻한 패드 + 뮤직박스 + 첼레스타 반짝이."""
    s = Song(800, 96)
    s.inst(0, MUSIC_BOX, 88, 70); s.inst(1, WARM_PAD, 90, 64); s.inst(2, CELESTA, 92, 54); s.inst(3, WARM_PAD, 80, 64)
    A = bars('Cmaj7 | D/C | Cmaj7 | D/C | Am7 | Fmaj7 | Dm7 | Gsus')
    B = bars('Fmaj7 | Em7 | Dm7 | Cmaj7 | Fmaj7 | Em7 | Dm7 | Gsus')
    mA = ('G5:2 E5:2  F#5:2 A5:1 F#5:1  E5:2 B4:2  D5:1 F#5:1 A5:2  E5:2 C5:2  A4:1 C5:1 E5:2  F5:2 D5:1 A4:1  D5:3 r:1')
    mB = ('A5:1 G5:1 E5:2  G5:1 E5:1 B4:2  A4:1 C5:1 F5:2  E5:4  C5:1 E5:1 A5:2  G5:2 B4:2  D5:1 F5:1 A5:1 C6:1  D5:4')
    plan = [(A, mA, 'box'), (B, mB, 'cel'), (A, mA, 'both')]
    rng = np.random.default_rng(5)
    for k, (prog, mel, who) in enumerate(plan):
        at = k * 32
        for t, c, d in per_beat(prog, 4):
            r, iv, bp = chord(c)
            if c == 'D/C':
                tones = [62, 66, 69, 72]  # D F# A (+C)
            else:
                tones = tones_near(c, 55)
            for p in tones:
                s.note(1, at + t, d + 0.02, p, 44)
            s.note(3, at + t, d + 0.02, 36 + ((bp - 36) % 12), 46)
            if who != 'box':  # 반짝이: 화음음 8분 위아래, 아주 작게
                pool = [p + 12 for p in tones if 72 <= p + 12 <= 84]
                for i in range(8):
                    if rng.random() < 0.55 and pool:
                        s.note(2, at + t + i * 0.5, 0.6, int(rng.choice(pool)), 22 + int(rng.integers(0, 8)))
        if who in ('box', 'both'):
            s.melody(0, at, mel, 78, legato=1.8)
        if who == 'cel':
            s.melody(2, at, mel, 62, legato=1.4)
            s.melody(0, at, mel, 30, shift=-12, legato=1.8)
    return s


# 곡: (함수, 잔향 길이 t60, 잔향 양, 추가 말소리 대역 파임 dB — 뮤직박스는 배음이 2~4kHz에 많아 더 파요)
SONGS = {'home': (song_home, 1.6, 0.20, -3.0), 'ko': (song_ko, 1.1, 0.16, -2.0), 'en': (song_en, 2.4, 0.30, 0), 'num': (song_num, 2.8, 0.32, -2.0)}


# ---------- 효과음 ----------
def sfx_song(parts, beats=8):
    s = Song(500, beats)  # 1박 = 0.5초
    used = {}
    for ch, prog, at, dur, p, v in parts:
        if ch not in used:
            s.inst(ch, prog, 110, 64); used[ch] = 1
        s.note(ch, at, dur, p, v)
    return s


def render_once(song, sf2, length, gain=0.6):
    with tempfile.TemporaryDirectory() as td:
        m = os.path.join(td, 's.mid'); write_midi(song, m, repeats=1, tail_beats=4, humanize=False)
        x = fluid(m, sf2, gain)
    return x[:, : int(length * SR)]


def short_reverb(x, t60=0.6, wet=0.22):
    out = np.empty_like(x)
    for c, ir in enumerate(reverb_ir(t60, 99)):
        out[c] = np.convolve(x[c], ir)[: x.shape[1]]
    return x * (1 - wet * 0.4) + out * wet


def sfx_all(sf2):
    m = midi; e = 0.5  # 120bpm: 1박 = 0.5초 → 박 단위 = 초*2
    S = {}
    # 누르기: 마림바 한 음, 짧고 작게
    S['tap'] = (sfx_song([(0, MARIMBA, 0, 0.2, m('G5'), 70)]), 0.22)
    # 정답: 마림바 두 음 위로 + 첼레스타 반짝
    S['correct'] = (sfx_song([(0, MARIMBA, 0, 0.3, m('E5'), 92), (0, MARIMBA, 0.24, 0.8, m('C6'), 100),
                              (1, CELESTA, 0.24, 0.8, m('C6'), 70), (1, CELESTA, 0.24, 0.8, m('G5'), 56)]), 0.95)
    # 오답: 꾸짖지 않는 "음~?" — 낮은 마림바 두 음 부드럽게(세기 작게, 높은 배음 적음)
    S['wrong'] = (sfx_song([(0, MARIMBA, 0, 0.4, m('E4'), 58), (0, MARIMBA, 0.32, 0.8, m('D4'), 52),
                            (0, MARIMBA, 0.32, 0.8, m('B3'), 40)]), 0.85)
    # 별: 첼레스타 셋 위로
    S['star'] = (sfx_song([(0, CELESTA, i * 0.16, 1.2, p, 80 - i * 6) for i, p in enumerate([m('G5'), m('C6'), m('E6')])]), 1.1)
    # 잠금 해제: 하프 글리산도 위로 + 마림바·첼레스타 화음
    gl = [m(n) for n in ('C4', 'E4', 'G4', 'C5', 'E5', 'G5', 'C6')]
    S['unlock'] = (sfx_song([(0, HARP, i * 0.09, 1.5, p, 62 + i * 3) for i, p in enumerate(gl)]
                            + [(1, CELESTA, 0.75, 1.6, p, 64) for p in (m('E5'), m('G5'), m('C6'))]
                            + [(2, MARIMBA, 0.75, 1.0, p, 72) for p in (m('C4'), m('G4'))]), 1.9)
    # 페이지 넘김: 하프 짧게 아래로 쓸기 + 작은 마림바
    pg = [m(n) for n in ('G5', 'E5', 'C5', 'A4', 'F4')]
    S['page'] = (sfx_song([(0, HARP, i * 0.05, 0.8, p, 48 - i * 3) for i, p in enumerate(pg)]
                          + [(1, MARIMBA, 0.32, 0.4, m('C5'), 40)]), 0.6)
    # 판 완료 징글: 마림바 동-미-솔 + 우쿨렐레 스트럼 + 첼레스타 + 베이스
    parts = [(0, MARIMBA, i * 0.45, 0.6, p, 88) for i, p in enumerate([m('C5'), m('E5'), m('G5')])]
    parts += [(1, NYLON, 0.45 * i, 0.4, p, 50) for i, p in enumerate([m('E4'), m('G4'), m('C5')])]
    parts += [(0, MARIMBA, 1.6, 4.0, p, 96) for p in (m('C5'), m('E5'), m('G5'), m('C6'))]
    parts += [(1, NYLON, 1.6 + i * 0.05, 4.0, p, 72) for i, p in enumerate([m('C4'), m('G4'), m('C5'), m('E5')])]
    parts += [(2, CELESTA, 1.6, 4.0, p, 60) for p in (m('G5'), m('C6'))]
    parts += [(2, CELESTA, 2.4, 3.0, m('E6'), 44)]
    parts += [(3, AC_BASS, 1.6, 3.0, m('C2'), 90)]
    S['complete'] = (sfx_song(parts), 3.2)
    res = {}
    for k, (song, length) in S.items():
        x = render_once(song, sf2, length + 0.6)
        x = short_reverb(x, 0.6, 0.20)[:, : int(length * SR)]
        x = master(x, loop=False)
        x = normalize(x, -18 if k != 'tap' else -20, -1.5)
        loud = np.nonzero(np.max(np.abs(x), axis=0) > 10 ** (-60 / 20))[0]
        st = max(0, loud[0] - int(0.002 * SR))
        end = min(x.shape[1], loud[-1] + int(0.02 * SR))
        x = x[:, st:end]; f = min(x.shape[1] // 4, int(0.04 * SR)); x[:, -f:] *= np.linspace(1, 0, f) ** 2
        res[k] = x
    return res


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='home,ko,en,num,sfx')
    ap.add_argument('--sf2', default=SF2)
    ap.add_argument('--out', default=OUT)
    a = ap.parse_args()
    only = a.only.split(',')
    os.makedirs(os.path.join(a.out, 'bgm'), exist_ok=True)
    os.makedirs(os.path.join(a.out, 'sfx'), exist_ok=True)
    for k, (fn, t60, wet, dip) in SONGS.items():
        if k in only:
            print('bgm', k)
            x, _ = render_loop(fn(), a.sf2, t60, wet)
            if dip:
                x = circ_filter(x, peaking(3000, dip, 0.6))
            x = normalize(x, -18, -1.5)
            write_mp3(x, os.path.join(a.out, 'bgm', k + '.mp3'), 112)
            print('  ', round(x.shape[1] / SR, 2), 's')
    if 'sfx' in only:
        for k, x in sfx_all(a.sf2).items():
            write_mp3(x, os.path.join(a.out, 'sfx', k + '.mp3'), 96)
            print('sfx', k, round(x.shape[1] / SR, 2), 's')
