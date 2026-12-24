# 나레이터 음성 도구

결정 3번: 무료 오픈소스 TTS **Supertonic 2**로 미리 만들어 `next/voice/`에 둬요. 엔진은 `next/voice/index.json`에 있는 문장은 mp3로, 없는 문장은 기기 TTS로 읽어요.

| 파일 | 하는 일 |
|---|---|
| `lines.mjs` | `next/content/`(worlds·levels·bank·lines)와 엔진 공통 대사에서 읽을 문장을 모두 뽑아 `next/voice/lines.json` 생성. 키는 엔진의 `next/src/vkey.js`를 그대로 import (따로 복사 안 함 → 항상 같음). `--check`: 말할 문장인지 모르는 새 글자 필드·언어 섞임이 있으면 실패 |
| `make.py` | 문장마다 Supertonic 2로 후보를 만들고 가장 좋은 것을 골라 → 표본율 24kHz → 앞뒤 무음 다듬기(앞 40ms·뒤 120ms) → 긴 쉼 줄이기(최대 0.38초) → 봉우리 제한 + 음량 -16 LUFS → mp3 48kbps 모노. `index.json`·`manifest.json` 갱신 |
| `voices.json` | 주인공별 엔진·목소리·빠르기. 바꾸고 `make.py`를 돌리면 그 월드만 다시 만들어요 |
| `engines.py` | 엔진 어댑터: `supertonic2`, `supertonic3`(`--model3`), `chirp3hd`(`GOOGLE_TTS_API_KEY`) |
| `ledger.py` | 대사 장부 CSV 내보내기·상태 들여오기 (pending / generated / reviewed / approved / regenerate) |
| `verify.py` | 빠짐·깨짐·무음·길이 이상·형식·중복 검사 |
| `audition/` | 엔진 비교 오디션 ([설명](audition/README.md)) |
| `asr_check.py` | 만든 음성을 받아쓰기(Whisper)해서 원문과 글자 오류율(CER) 비교. make.py가 후보 고를 때도 씀 |
| `measure.py` | 길이·LUFS·피크·트루피크·잘림·앞뒤 무음·글자당 길이 이상치, 배경음악 이음새·말소리 대역 비중 측정 (라운드 리뷰 표) |

## 처음 한 번 준비 (모델은 저장소 밖에)

```sh
pip install onnxruntime soundfile numpy scipy pyloudnorm huggingface_hub faster-whisper
mkdir -p /tmp/supertonic
git clone --depth 1 https://github.com/supertone-inc/supertonic /tmp/supertonic/src
HF_HUB_DISABLE_XET=1 python3 -c "from huggingface_hub import snapshot_download as s; \
  s('Supertone/supertonic-2', local_dir='/tmp/supertonic/model', allow_patterns=['onnx/*','voice_styles/*']); \
  s('Systran/faster-whisper-small', local_dir='/tmp/supertonic/whisper-small')"
```
`HF_HUB_DISABLE_XET=1`: 이 환경에선 xet 저장소 주소가 막혀 있어서 일반 다운로드로 받아요.
helper.py는 최신(main)도 Supertonic 2 가중치와 맞아요(바뀐 건 언어 목록뿐).

## 만들기

```sh
python3 next/tools/voice/make.py --model /tmp/supertonic/model --helper /tmp/supertonic/src/py \
  --whisper /tmp/supertonic/whisper-small --prune
python3 next/tools/voice/measure.py > /tmp/measure.md
```
- 문장이 바뀌면 키(vkey)가 바뀌어 그 문장만 새로 만들어요. `--prune`은 안 쓰는 옛 파일을 지워요.
- `voices.json`(엔진·목소리·속도)이나 `make.py`의 후처리 값을 바꾸면 `manifest.json`의 설정 지문이 달라져 해당 월드만 다시 만들어요. `--only en`, `--force`도 있어요.
- 유료 엔진은 만들 글자 수를 먼저 보여 주고 멈춰요. 사용자가 승인한 글자 수를 `--paid-chars`로 줘야 만들어요. 한 문장마다 저장해서 끊겨도 이어져요.
- `approved`로 표시한 녹음은 목소리가 그대로인 한 `--force`로도 바뀌지 않아요. `regenerate`는 다음 실행 때 한 번 다시 녹음돼요.
- 파일 이름의 키가 문장 버전 역할을 해요. 같은 문장을 다시 녹음한 횟수는 장부의 `version`에 있어요.
- 발음이 어색한 낱말은 `SPOKEN`에 "읽을 때만 바꿀 말"로 넣어요(키와 화면 글자는 그대로).
- 씨앗은 키에서 정해져 같은 문장은 같은 소리가 나와요. 후보 점수 = 말소리 구간 부족 + 긴 공백 + 받아쓰기 CER(1~3글자 낱말은 가중치 낮춤).
- CPU 4개 기준 문장당 약 2~12초(받아쓰기 포함).

## 엔진과 맞춘 것
- 키: `world + '_' + FNV-1a 32비트(UTF-8)` = `next/src/vkey.js` 그대로 import.
- 홈·부모 잠금은 월드 없이 말해서 `'ko'` 키로 만들어요 (`main.js sayFor`).
- 부모 잠금 숫자(`일, 오, 구` 같은 3개 조합)는 조합이 많아 통째로는 안 만들고, 낱자 9개만 만들어 둬요.
  엔진(`next/src/screens/gate.js`)이 안내 한 줄 뒤에 숫자를 한 자씩 `'일'`~`'구'`로 따로 말해요 → 이 9개 파일로 전부 덮여요.
- 엔진 공통 대사(`next/src/lines.js`, 작가판 `next/content/lines.js`)는 글자 키를 모두 뽑아요(hello·gate는 홈·부모 잠금에서 'ko'로만). 엔진이 새 키(`together`, `nextCue` 등)를 더해도 빠지지 않아요.
- 판 파일의 새 글자 필드는 `--check`가 잡아요. 그림·소품 id(`sticker`, `hideBehind`, `target`, `to`, `k`)는 읽지 않는 필드로 등록돼 있어요.
