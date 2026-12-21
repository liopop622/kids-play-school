# 소리 출처와 라이선스

## 배경음악·효과음 (`next/audio/bgm/`, `next/audio/sfx/`) — 지금 쓰는 판 (라운드 2, 실제 악기 샘플)

- **곡(멜로디·화성·반주 패턴)**: 이 저장소의 `next/audio/tools/compose_sf.py`에 직접 쓴 원곡이에요. 기존 곡·캐릭터 주제가를 흉내 내지 않았어요. 곡 자체는 **CC0 1.0**.
- **악기 소리**: **FluidR3_GM.sf2** (General MIDI SoundFont)
  - 만든 사람: Frank Wen (Copyright © 2000-2002, 2008 Frank Wen; © 2008 Toby Smithe). 공개 도메인 샘플을 다듬은 것과 본인 녹음으로 만듦.
  - 라이선스: **MIT** — 원 README: "I hereby release Fluid under the MIT license". 상업 사용·수정·배포 자유, 조건은 저작권·허가 문구 유지(아래).
  - 받은 곳: Ubuntu 24.04 패키지 `fluid-soundfont-gm` (3.1-5.3, `/usr/share/sounds/sf2/FluidR3_GM.sf2`, 저작권 파일 `/usr/share/doc/fluid-soundfont-gm/copyright`). 원 배포처 musescore.org `fluid-soundfont.tar.gz`. SoundFont 파일은 저장소에 넣지 않고, 렌더링한 mp3만 넣어요.
  - 렌더러: **FluidSynth 2.3.4** (LGPL-2.1, 도구로만 씀 — 결과물에 코드가 들어가지 않음).
  - 쓴 악기(GM 번호): 뮤직박스 10, 피아노 0, 첼레스타 8, 마림바 12, 나일론 기타 24(우쿨렐레 대신), 어쿠스틱 베이스 32, 하프 46, 느린 현 49, 따뜻한 패드 89, 타악기(셰이커·우드블록·트라이앵글).
- 잔향·이퀄라이저·음량 맞춤은 `compose_sf.py` 안 코드(원형 잔향으로 이음새 없이).
- 다시 만들기: `apt-get install fluidsynth fluid-soundfont-gm` 후 `python3 next/audio/tools/compose_sf.py [--only home,ko,en,num,sfx]` (numpy, scipy, soundfile, pyloudnorm, ffmpeg)

| 파일 | 쓰는 곳 | 내용 |
|---|---|---|
| bgm/home.mp3 | 홈·놀이터 | F장조 88bpm 32마디(87.0초) A-A'-B-A''. 뮤직박스 멜로디 + 피아노 분산화음, A'는 피아노가 멜로디·뮤직박스가 대답 |
| bgm/ko.mp3 | 빵빵 마을 | C장조 100bpm 32마디(76.8초) A-A'-B-A''. 마림바 멜로디 + 우쿨렐레풍 스트럼 + 콘트라베이스 쿵짝 + 셰이커·우드블록, A'는 마림바 3도 화음 |
| bgm/en.mp3 | 영어 바다 | D장조 6/8 32마디(61.4초) A-A'-B-A''. 첼레스타 멜로디 + 하프 물결 아르페지오 + 느린 현, A'는 하프가 멜로디 |
| bgm/num.mp3 | 숫자 우주 | C 리디안 75bpm 24마디(76.8초) A-B-A'. 따뜻한 패드 + 뮤직박스 멜로디 + 첼레스타 반짝이 |
| sfx/tap | 누르기 | 마림바 한 음(0.22초) |
| sfx/correct | 정답 | 마림바 미→도 위로 + 첼레스타 |
| sfx/wrong | 오답 | 낮은 마림바 두 음 작게 내려감(꾸짖지 않는 "음?") |
| sfx/star | 별 | 첼레스타 솔-도-미 |
| sfx/unlock | 잠금 해제 징글 | 하프 글리산도 위로 + 첼레스타·마림바 화음(1.9초) |
| sfx/page | 페이지 넘김 | 하프 짧게 아래로 쓸기 + 작은 마림바 |
| sfx/complete | 판 완료 징글 | 마림바 도-미-솔 + 우쿨렐레 + 첼레스타 + 베이스(3.0초) |

### FluidR3_GM 허가 문구 (MIT)

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
>
> Copyright © 2000-2002, 2008 Frank Wen · Copyright © 2008 Toby Smithe

## 비교용: 라운드 1 사인파 합성판 (`next/audio/bgm-synth/`, 엔진은 안 씀)

- `next/audio/tools/compose_synth.py`가 사인파 배음으로 합성한 원곡(외부 샘플 없음), **CC0 1.0**. 들어 보고 비교하는 용도로만 남겨 둠.
- 다시 만들기: `python3 next/audio/tools/compose_synth.py`

## 나레이터 음성 (`next/voice/`)

- 음성 합성: **Supertonic 2** (Supertone Inc.) — https://huggingface.co/Supertone/supertonic-2
  - 모델 라이선스: **OpenRAIL-M** (사용 제한 조항 있음: 사람을 속이거나 해치는 용도 금지 등. 아이 교육용 나레이션은 허용 범위).
  - 실행 코드(helper.py): https://github.com/supertone-inc/supertonic — MIT. 저장소에는 넣지 않고 `/tmp` 등 밖에 받아서 써요.
  - 목소리 스타일: ko=F2, en=F4, num=M1 (모델에 들어 있는 기본 스타일).
- 품질 점검용 받아쓰기(생성 때만, 결과물에 안 들어감): faster-whisper (MIT) + Systran/faster-whisper-small (MIT, OpenAI Whisper 가중치).
- 만들기: `next/tools/voice/README.md`
