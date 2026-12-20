# kids-play-school

만 3세 딸용 한글·영어·수학 그림책 놀이 사이트. GitHub Pages가 `main` 루트를 그대로 공개해요(https://liopop622.github.io/kids-play-school/).

## 지금 진행 중: 사양서 기준 1.0 재제작
- 기준 사양서: `production/SPEC.md` (원본 Claude Doc 스냅샷). 사양서에 없는 것은 만들지 않아요.
- 제작 구조·역할·라운드: `production/README.md`, 끝의 기준: `production/DEFINITION-OF-1.0.md`
- 이어서 하려면 `/ship-1-0` (지휘자가 `production/STATE.md`부터 읽고 이어 감)
- 역할 에이전트: `.claude/agents/` (director, engineer, content-writer, art-director, sound-director, gameplay-quality, playtester)

## 지금 공개 중인 버전 (1.0 M1 전까지 유지)
루트의 `index.html`, `app.js`, `stories.js`, `art.js`, `voice/`. 1.0 작업은 이 파일들을 참고하지 않고 `next/` 폴더(src/ content/ art/ audio/ voice/)에 새로 만들어요. `next/`는 main에 합쳐도 공개 사이트를 건드리지 않고 미리보기 주소(https://liopop622.github.io/kids-play-school/next/)로만 보여요. M1을 공개할 때(사용자 확인 후) 루트를 `next/` 내용으로 교체해요.

## 꼭 지킬 것
- 아이폰 Safari가 주 기기. 마이크가 열린 채 소리가 나면 iOS가 마이크를 끊어요 → 듣기마다 새로 열고 닫기.
- 영어 월드는 영어 목소리로만. 화면 글자는 최소, 안내는 소리로.
- PR은 사전 합의가 필요한 큰 변경(공개 사이트 교체 등)이 아니면 자동으로 합쳐요.
