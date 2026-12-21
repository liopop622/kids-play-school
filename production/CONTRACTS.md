# 역할 사이 약속 (계약)

역할들이 동시에 일해도 맞물리게, 파일 모양을 여기서 정해요. 바꾸려면 지휘자에게 요청하고, 지휘자가 이 파일과 관련 역할을 함께 고쳐요.
모든 코드는 빌드 없는 ES 모듈, 경로는 상대 경로.

## 콘텐츠 (작가 → 엔진·아트·사운드)

- `next/content/worlds.js`: `export const WORLDS = [{ id: 'ko'|'en'|'num', name, host, lang: 'ko'|'en', colors: [c1, c2], bgm, regions: [{ id, name, bg, levels: [levelId, ...] }] }]`
- `next/content/levels/<levelId>.js`: `export default { id, world, region, order, title, intro, outro, tags: { subject, stage, items: [] }, scenes: [ ...6개 ] }`
- 지역에 `stage`(1~3, 선택). 판에 `sticker`(그림 id, 선택).
- 장면: `{ bg, props: [{ pic, x, y, s, flip?, ground? }], say, type, onCorrect?, ... }` — x·y는 장면 너비·높이의 %, s는 크기 배율, `ground:true`면 엔진이 바닥선에 세움, `pic:'host'`는 그 월드 주인공. `anim`: bounce·jump·wiggle·shake·spin·go, `fx`: go·launch·splash·grow·fill
- `onCorrect`(라운드 2에서 엔진·작가가 확정): 정답 뒤 장면 연출, 예 `{ pic:'dog', to:'bus', anim:'board' }`, `{ fx:'fill', target:'rocket' }`
  - `type: 'story'` 이야기만 (누를 수 있는 props에 `tap: { say, anim }`)
  - `type: 'pick'` 듣고 고르기: `ask, answer, choices: [pic×3], hint, praise`
  - `type: 'say'` 따라 말하기: `word, times, fx, praise`
  - `type: 'count'` 세기: `pic, n, ask, praise, hint?` (+ `choices: [숫자×3]` 있으면 개수 고르기)
  - `type: 'spell' | 'sort' | 'find'` 는 M2에서 정해요
- 학습 단어·숫자 은행: `next/content/bank.js`: `export const BANK = { ko: { 1: [{ word, pic, cat }] , 2: [...], 3: [...] }, en: {...}, num: {...} }`, `cat`은 vehicle·animal·food·body·color·shape·thing
- 화면에서 읽는 모든 문장(say, ask, hint, praise, intro, outro, title, tap.say, word)은 그 월드의 언어로만.

## 그림 (아트 → 엔진)

- `next/art/index.js`: `export function pic(id)`, `export function host(worldId, mood?)`, `export function scene(bgId)`, `export const ids` (있는 그림 id 목록)
  - 모두 SVG 문자열을 돌려줘요. viewBox는 pic·host `0 0 200 200`, scene `0 0 1600 1000`(가운데를 기준으로 잘려도 되게).
  - id는 영어 소문자(`bus`, `dog`, `apple`). 없는 id는 `pic()`이 `null` → 엔진이 회색 자리표시를 보여 주고 검사에서 "그림 빠짐"으로 잡아요.
  - `host(worldId, mood)`의 mood: `idle | talk | happy | think`.

## 소리 (사운드 → 엔진)

- `next/audio/index.json`: `{ "bgm": { "home": "bgm/home.mp3", "ko": ..., "en": ..., "num": ... }, "sfx": { "correct", "wrong", "star", "unlock", "tap", "page", "complete" } }`
- `next/voice/index.json`: `{ "<key>": "<file>.mp3" }`, key = `vkey(world, text)` = `world + '_' + FNV-1a 32비트(text, UTF-8) 8자리 16진수`. 같은 함수를 `next/src/vkey.js`(엔진)와 `next/tools/voice/`(사운드)가 같이 써요. 원본은 `next/src/vkey.js`.
- 음성 파일이 없으면 엔진이 기기 TTS로 대신 읽고, 검사에서 "소리 빠짐"으로 잡아요.

## QA 훅 (엔진 → 테스트)

`window.__QA` — `.claude/agents/engineer.md`의 목록 그대로.
