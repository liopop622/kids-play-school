# 무료 오픈소스 음성 Supertonic 2(Supertone, 한국어·영어)로 voice/ 음성 파일을 만들어요.
#
# 준비 (한 번만):
#   pip install onnxruntime soundfile
#   모델: https://huggingface.co/Supertone/supertonic-2 (onnx/, voice_styles/)
#   실행 코드: https://github.com/supertone-inc/supertonic 의 py/helper.py
#   ffmpeg (mp3로 바꿀 때)
# 사용:
#   python3 tools/voice/make-supertonic.py --model 모델폴더 --helper helper.py가있는폴더 [--force] [--only ko,en,num]
# 이미 있는 파일은 건너뛰어요. 문장 목록은 phrases.js가 만들어요.
# 나레이터 목소리는 아래 VOICE에서 바꿔요 (바꾼 뒤엔 --force --only 그세계).
import argparse, json, os, subprocess, sys, tempfile

VOICE = {  # 세계별 나레이터: (목소리, 말 빠르기)
    'ko':  ('F2', 0.95),  # 빵빵 마을: 빵빵이 (밝고 높은 목소리)
    'en':  ('F4', 0.9),   # 영어 바다: 돌돌이 (밝은 영어 목소리, 천천히)
    'num': ('M1', 1.0),   # 숫자 우주: 로봇 삐삐 (가벼운 남자 목소리)
}
STEPS = 16  # 높을수록 음질이 좋고 느려요

ap = argparse.ArgumentParser()
ap.add_argument('--model', required=True)
ap.add_argument('--helper', required=True)
ap.add_argument('--force', action='store_true')
ap.add_argument('--only', default='')
a = ap.parse_args()
sys.path.insert(0, a.helper)
from helper import load_text_to_speech, load_voice_style  # noqa: E402
import soundfile as sf  # noqa: E402

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, '..', '..')
out = os.path.join(root, 'voice')
os.makedirs(out, exist_ok=True)
only = [x for x in a.only.split(',') if x]
phrases = json.loads(subprocess.run(['node', os.path.join(here, 'phrases.js')], capture_output=True, text=True, check=True).stdout)

tts = load_text_to_speech(os.path.join(a.model, 'onnx'))
styles = {}
made = 0
with tempfile.TemporaryDirectory() as tmp:
    for p in phrases:
        if only and p['nar'] not in only:
            continue
        mp3 = os.path.join(out, p['key'] + '.mp3')
        if os.path.exists(mp3) and not a.force:
            continue
        v, speed = VOICE[p['nar']]
        if v not in styles:
            styles[v] = load_voice_style([os.path.join(a.model, 'voice_styles', v + '.json')])
        wav, dur = tts(p['text'], p['lang'], styles[v], STEPS, speed)
        w = wav[0, :int(tts.sample_rate * dur[0].item())]
        tmpwav = os.path.join(tmp, 'x.wav')
        sf.write(tmpwav, w, tts.sample_rate)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmpwav, '-af', 'loudnorm=I=-16:TP=-1.5',
                        '-ac', '1', '-ar', '24000', '-b:a', '48k', mp3], check=True)
        made += 1
        print('.', end='', flush=True)

keys = sorted(n[:-4] for n in os.listdir(out) if n.endswith('.mp3'))
with open(os.path.join(out, 'index.json'), 'w') as f:
    json.dump({'ext': 'mp3', 'keys': keys}, f)
    f.write('\n')
print(f'\n새로 {made}개, 모두 {len(keys)}개')
