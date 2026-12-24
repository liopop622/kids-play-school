# TTS 엔진 비교 오디션

Supertonic 2(지금 쓰는 것) · Supertonic 3 · Google Chirp 3 HD를 같은 대사 40개로 비교해요. 전체 대사는 고른 뒤에만 만들어요.

| 파일 | 하는 일 |
|---|---|
| `samples.json` | 오디션 대사 40개와 고른 유형 (한글 마을 17, 숫자 우주 11, 영어 바다 12). 원문 997자 |
| `plan.json` | 주인공별 엔진마다 대표 목소리, 후보 목소리 목록, 평가 가중치 |
| `generate.py` | 엔진 하나로 40문장(또는 `--voices`로 후보 목소리) 만들기 |
| `build.py` | 만든 음성을 이름 가린 청취 페이지(`index.html`)로 묶고 엔진별 숫자 출력 |
| `apply.py` | 청취 페이지에서 복사한 결과를 합쳐 `../voices.json`(주인공 → 엔진·목소리·빠르기) 제안 |

## 실행 예
```sh
G=next/tools/voice/audition/generate.py; OUT=/tmp/audition; S=/tmp/supertonic
python3 $G --engine supertonic2 --out $OUT --helper $S/src/py --model $S/model  --whisper $S/whisper-small
python3 $G --engine supertonic3 --out $OUT --helper $S/src/py --model $S/model3 --whisper $S/whisper-small
GOOGLE_TTS_API_KEY=... python3 $G --engine chirp3hd --out $OUT --whisper $S/whisper-small --paid-chars 1100
GOOGLE_TTS_API_KEY=... python3 $G --engine chirp3hd --out $OUT --voices --paid-chars 7100   # 목소리 30개
python3 next/tools/voice/audition/build.py $OUT
```
모델 3은 `Supertone/supertonic-3`를 2와 같은 방법으로 받아요(실행 코드 helper.py는 같음). 키는 환경변수로만 줘요. 클라우드 세션에서 네트워크 비밀값(헤더 `x-goog-api-key`)으로 저장했다면 변수에는 아무 값이나 넣으면 프록시가 바꿔 넣어요.

## 엔진 비교 (2026-12-24 확인)
| | Supertonic 2 | Supertonic 3 | Google Chirp 3 HD |
|---|---|---|---|
| 한국어·영어 | 됨 | 됨 (31개 언어) | 됨 (`ko-KR`, `en-US`) |
| 목소리 | F1~F5, M1~M5 | F1~F5, M1~M5 | 이름 30개, `ko-KR-Chirp3-HD-Kore` 꼴 |
| 속도 | 됨 | 됨 | 0.25~4.0배 |
| 음높이 | 없음 | 없음 | 전용 값 없음, SSML `<prosody>` |
| SSML·쉼 | 없음 | 표현 태그 `<laugh>` `<breath>` `<sigh>` | SSML 일부, `markup` 칸의 `[pause]` |
| 발음 지정 | 철자를 바꿔 적기 | 철자를 바꿔 적기 | IPA·X-SAMPA |
| 출력 | WAV 44.1kHz | WAV 44.1kHz | WAV, MP3, OGG 등 |
| 만드는 시간 (CPU 4개, 1초 소리당) | 0.12초 | 0.34초 | 키가 없어 못 잼 |
| 비용 | 무료, 로컬 | 무료, 로컬 | 매월 100만 자 무료, 그 뒤 100만 자당 30달러. 공백·줄바꿈·SSML 태그도 셈 |
| 사용 조건 | OpenRAIL-M (만든 음성에 권리 주장 없음, 금지 용도 있음) | 같음 | Google Cloud 약관, 결제 계정 |

출처: [Chirp 3 HD 문서](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd), [Google 가격표](https://cloud.google.com/text-to-speech/pricing)(2026-10-27에 저장된 사본으로 봄, 결제 전에 다시 확인), [Supertonic 3](https://huggingface.co/Supertone/supertonic-3). 한국어 Studio 음성이 있는지는 문서에서 확인하지 못해 후보에서 뺐어요.

## 받아쓰기로 잰 값 (40문장 × 씨앗 3개, 고르기 전)
Whisper small이 받아쓴 글과 원문의 글자 오류율이에요. 음색·억양 점수가 아니고, 의성어와 자음 이름은 녹음이 맞아도 틀리게 받아쓰는 일이 많아요.

| | Supertonic 2 | Supertonic 3 |
|---|---|---|
| 한글 마을 | 0.125 | 0.112 |
| 숫자 우주 | 0.091 | 0.080 |
| 영어 바다 | 0.258 (36개 중 21개가 0.15 이상, 낱말 빠짐) | 0.004 (0개) |

지금 사이트의 녹음은 후보 여러 개 중 가장 나은 것을 고른 것이라 표의 Supertonic 2보다 나아요(같은 영어 12문장 평균 0.119).
