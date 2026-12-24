# 음성 엔진 3개를 같은 모양으로 부르는 어댑터: say(text, lang, voice, speed, seed) → (float 모노 파형, 표본율)
# 엔진을 더하려면 say 가 있는 클래스를 만들고 load() 에 한 줄 더해요. 키는 코드에 적지 않고 환경변수로만 받아요.
import base64, io, json, os, sys, time, urllib.error, urllib.request
import numpy as np

STEPS = 16  # Supertonic 품질 단계 (높을수록 좋고 느림)
PAID = {'chirp3hd'}
GOOGLE_URL = 'https://texttospeech.googleapis.com/v1/text:synthesize'
GOOGLE_LOCALE = {'ko': 'ko-KR', 'en': 'en-US'}


class Supertonic:
    """로컬 실행, 무료. 2와 3은 실행 코드(helper.py)가 같고 모델 폴더만 달라요."""
    def __init__(self, model, helper):
        sys.path.insert(0, helper)
        from helper import load_text_to_speech, load_voice_style
        self.model, self._style, self.styles = model, load_voice_style, {}
        self.tts = load_text_to_speech(os.path.join(model, 'onnx'))

    def say(self, text, lang, voice, speed, seed=0):
        if voice not in self.styles:
            self.styles[voice] = self._style([os.path.join(self.model, 'voice_styles', voice + '.json')])
        np.random.seed(seed & 0x7fffffff)
        wav, dur = self.tts(text, lang, self.styles[voice], STEPS, speed)
        sr = self.tts.sample_rate
        return wav[0, :int(sr * float(dur[0]))].astype(np.float64), sr


class ChirpHD:
    """Google Cloud Chirp 3 HD. 유료(월 무료분 있음)라서 max_chars 를 넘기 전에 멈춰요."""
    def __init__(self, max_chars):
        self.key = os.environ.get('GOOGLE_TTS_API_KEY')
        if not self.key:
            raise SystemExit('환경변수 GOOGLE_TTS_API_KEY 가 없어요.')
        self.max_chars, self.sent = max_chars, 0

    def say(self, text, lang, voice, speed, seed=0):
        import soundfile as sf
        loc = GOOGLE_LOCALE[lang]
        body = json.dumps({'input': {'text': text},
                           'voice': {'languageCode': loc, 'name': f'{loc}-Chirp3-HD-{voice}'},
                           'audioConfig': {'audioEncoding': 'LINEAR16', 'speakingRate': speed}}).encode()
        for n in range(4):
            if self.sent + len(text) > self.max_chars:
                raise SystemExit(f'글자 상한 {self.max_chars}자에 닿아서 멈췄어요 (보낸 글자 {self.sent}자).')
            self.sent += len(text)  # 다시 시도한 것도 세요. 청구량보다 적게 잡지 않으려고요.
            req = urllib.request.Request(GOOGLE_URL, body, {'content-type': 'application/json', 'x-goog-api-key': self.key})
            try:
                with urllib.request.urlopen(req, timeout=60) as r:
                    w, sr = sf.read(io.BytesIO(base64.b64decode(json.load(r)['audioContent'])))
                    return w.astype(np.float64), sr
            except urllib.error.HTTPError as e:
                if e.code in (401, 403):
                    raise SystemExit(f'Google TTS 권한 오류 {e.code}: {e.read().decode()[:300]}')
                if e.code != 429 and e.code < 500 or n == 3:
                    raise RuntimeError(f'Google TTS {e.code}: {e.read().decode()[:300]}')
            except (urllib.error.URLError, TimeoutError):
                if n == 3:
                    raise
            time.sleep(2 ** (n + 1))


def load(engine, helper='', model2='', model3='', max_chars=0):
    if engine == 'chirp3hd':
        return ChirpHD(max_chars)
    model = {'supertonic2': model2, 'supertonic3': model3}[engine]
    if not model or not helper:
        raise SystemExit(f'{engine}: 모델 폴더와 --helper 가 필요해요.')
    return Supertonic(model, helper)
