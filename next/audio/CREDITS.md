# 소리 출처와 라이선스

## 배경음악·효과음 (`next/audio/bgm/`, `next/audio/sfx/`)

- 모두 이 저장소의 `next/audio/tools/compose.py`가 코드로 새로 작곡·합성한 원곡이에요. 외부 샘플, 기존 곡, 캐릭터 주제가는 쓰지 않았어요.
- 멜로디·화성 진행은 이 파일 안에 직접 적었고, 악기(마림바·벨·하프·플루트·패드·베이스·우드블록·물방울)는 사인파 배음 합성이에요.
- 라이선스: **CC0 1.0** (퍼블릭 도메인 기증). 출처 표기 없이 써도 돼요.
- 다시 만들기: `python3 next/audio/tools/compose.py [--only home,ko,en,num,sfx]` (numpy, scipy, pyloudnorm, ffmpeg)

| 파일 | 쓰는 곳 | 내용 |
|---|---|---|
| bgm/home.mp3 | 홈·놀이터 | F장조 92bpm 16마디(41.7초), 뮤직박스 벨 멜로디 + 부드러운 패드 |
| bgm/ko.mp3 | 빵빵 마을 | C장조 104bpm 16마디(36.9초), 통통 튀는 마림바 + 쿵짝 베이스 + 우드블록 |
| bgm/en.mp3 | 영어 바다 | D장조 12/8 (점4분 60) 12마디(48초), 물결 하프 아르페지오 + 플루트 + 파도·물방울 |
| bgm/num.mp3 | 숫자 우주 | C 리디안 72bpm 12마디(40초), 신스 패드 + 벨 멜로디 + 반짝이 |
| sfx/*.mp3 | 공통 | tap·correct·wrong·star·unlock·page·complete, 마림바·벨 같은 음색 가족 |

## 나레이터 음성 (`next/voice/`)

- 음성 합성: **Supertonic 2** (Supertone Inc.) — https://huggingface.co/Supertone/supertonic-2
  - 모델 라이선스: **OpenRAIL-M** (사용 제한 조항 있음: 사람을 속이거나 해치는 용도 금지 등. 아이 교육용 나레이션은 허용 범위).
  - 실행 코드(helper.py): https://github.com/supertone-inc/supertonic — MIT. 저장소에는 넣지 않고 `/tmp` 등 밖에 받아서 써요.
  - 목소리 스타일: ko=F2, en=F4, num=M1 (모델에 들어 있는 기본 스타일).
- 품질 점검용 받아쓰기(생성 때만, 결과물에 안 들어감): faster-whisper (MIT) + Systran/faster-whisper-small (MIT, OpenAI Whisper 가중치).
- 만들기: `next/tools/voice/README.md`
