# 받아쓰기 점검: 만든 음성을 Whisper(faster-whisper, MIT)로 받아써서 원래 문장과 비교해요.
# 사람이 들어 보는 대신 "말이 빠지거나 뭉개진 문장"을 숫자(글자 오류율 CER)로 찾아요.
# 준비: pip install faster-whisper ; 모델(저장소 밖): HF_HUB_DISABLE_XET=1 python3 -c \
#   "from huggingface_hub import snapshot_download as s; s('Systran/faster-whisper-small', local_dir='/tmp/supertonic/whisper-small')"
# 단독 사용: python3 next/tools/voice/asr_check.py --whisper /tmp/supertonic/whisper-small [--json out.json]
import argparse, json, os, re, unicodedata

NAT = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열']
SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십']
EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']


def norm(s, lang):
    s = unicodedata.normalize('NFC', s).lower()
    s = re.sub(r"[^\w]|_", '', s)
    return s


def variants(hyp, lang):
    """받아쓰기가 숫자를 아라비아 숫자로 쓰는 경우를 말로 바꿔 본 후보들"""
    out = {hyp}
    if re.search(r'\d', hyp):
        tables = [EN] if lang == 'en' else [NAT, SINO]
        for tb in tables:
            out.add(re.sub(r'10|\d', lambda m: tb[int(m.group())] if int(m.group()) < len(tb) else m.group(), hyp))
    return out


def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def cer(ref, hyp, lang):
    r = norm(ref, lang)
    if not r:
        return 0.0
    return min(lev(r, norm(h, lang)) / len(r) for h in variants(hyp, lang))


class Checker:
    def __init__(self, model_dir, threads=4):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(model_dir, device='cpu', compute_type='int8', cpu_threads=threads)

    def transcribe(self, path_or_array, lang, hint=None):
        if isinstance(path_or_array, str):  # ffmpeg 로 16kHz 모노 float 로 풀어서 넘김
            import subprocess, numpy as np
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path_or_array, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'],
                                 capture_output=True, check=True).stdout
            path_or_array = np.frombuffer(raw, '<f4').copy()
        segs, _ = self.m.transcribe(path_or_array, language=lang, beam_size=3, vad_filter=False,
                                    condition_on_previous_text=False, without_timestamps=True)
        return ''.join(s.text for s in segs).strip()

    def score(self, audio, text, lang):
        hyp = self.transcribe(audio, lang)
        return cer(text, hyp, lang), hyp


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--whisper', required=True)
    ap.add_argument('--json', default='')
    a = ap.parse_args()
    here = os.path.dirname(os.path.abspath(__file__))
    vdir = os.path.normpath(os.path.join(here, '..', '..', 'voice'))
    lines = json.load(open(os.path.join(vdir, 'lines.json')))
    idx = json.load(open(os.path.join(vdir, 'index.json')))
    ck = Checker(a.whisper)
    rows = []
    for l in lines:
        f = idx.get(l['key'])
        if not f:
            continue
        c, hyp = ck.score(os.path.join(vdir, f), l['text'], l['lang'])
        rows.append({'key': l['key'], 'text': l['text'], 'hyp': hyp, 'cer': round(c, 3)})
        print(f"{c:5.2f}  {l['key']}  {l['text']}  →  {hyp}", flush=True)
    if a.json:
        json.dump(rows, open(a.json, 'w'), ensure_ascii=False, indent=1)
    bad = [r for r in rows if r['cer'] > 0.34]
    print(f'{len(rows)}개 중 CER>0.34: {len(bad)}개, 평균 CER {sum(r["cer"] for r in rows) / max(1, len(rows)):.3f}')
