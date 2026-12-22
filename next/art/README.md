# next/art — 그림 모듈

계약 원본: `production/CONTRACTS.md` "그림". 스타일 규칙: `production/art/STYLE.md`. 모아 보기: `production/art/sheet.html` (정적 서버로 저장소 루트를 열고 `/production/art/sheet.html`).
캡처: `node production/art/capture.mjs <페이지?쿼리> <출력.png> [폭] [높이]` (Playwright, deviceScaleFactor 2).

## 아트 v3 (캐릭터 시트 기준, 견본 단계)

- 기준 `ref/character-sheet.png`, 규칙 `production/art/STYLE.md` v3.
- `kit3.js`(팔레트·얼굴 조각), `pics4.js`(dog·cat·rabbit·car), `hosts3.js`(주인공 = `hosts/*.webp` 를 `<image>` 로 담은 SVG, bus-full, 버스 창 칸), `scene-busstop3.js`(bus-stop).
- 주인공 그림 다시 오리기: `python3 production/art/cut-hosts.py` (Pillow·numpy·scipy). 주소는 `import.meta.url` 기준이라 어느 페이지에서 불러도 맞아요.
- 주인공에는 `.eyes`·`.wheel` 그룹이 없어요(그림 한 장).
- 비교 페이지 `production/art/v3-compare.html`. 아래 설명 중 주인공 모습·재질 설명은 v3 이전 것이에요.

## R7 (M1-R6 Q1·Q2·Q6·Q8)
- 주인공 네 mood는 모두 큰 포즈 전신. happy·think 는 `production/art/faces-hosts.py` 가 idle 에서 얼굴만 바꿔 만든 webp(크기·바닥선 같음). 상반신 표정 컷은 쓰지 않아요.
- `busWindows(id)`(bus·ko·bus-full·bus-blue): 지붕 뒤 탄 자리 3칸, 0~1 그림 상자 기준, 음수 y 있음. 칸 그림은 바탕 없이 버스 **뒤** 층에, 칸 밖을 자르지 않고 그려요. 아래 "창 안에 밝은 판" 설명은 폐기.
- 새 id: `basket-empty`, `moon-sad`, `moon-sleep`. `wave` 는 말린 물마루, `seaweed` 는 보라.
- 확인 페이지 `production/art/r7.html?p=host|new`.

## 엔진이 쓰는 것 (`index.js`)

```js
import { pic, host, scene, icon, worldMap, mapSpots, hero, sceneGround, sceneGroundAt, ids, sceneIds, iconNames } from './art/index.js';
pic('dog')            // SVG 문자열, viewBox 0 0 200 200. 없는 id → null
host('ko', 'happy')   // 주인공, viewBox 0 0 200 200. worldId: ko|en|num, mood: idle|talk|happy|think (그 밖 → idle)
scene('bus-stop')     // 배경, viewBox 0 0 1600 1000. 없는 id → null
worldMap('ko')       // 월드 지도, viewBox 0 0 1000 1600 (ko|en|num). 없는 id → null
mapSpots('ko')       // [{x,y} ×4] 0~1 비율, 지역 1~4의 표지 발치. 엔진이 자물쇠·별·현재 주인공을 이 점에 올림
hero()               // 시작 화면 큰 일러스트, viewBox 0 0 1000 700 (글자 없음)
icon('trophy')        // UI 아이콘, viewBox 0 0 100 100. 없는 name → null (엔진 자체 아이콘으로)
homeArt('land-ko')   // 시작·홈 장면 조각(home3.js): 땅(land-*·st-*)은 늘여 깔고 물건(obj-* 등)은 비율 유지. 없는 part → null
sceneGround('beach')  // 0.85 — 바닥선 높이 (배경 viewBox 높이 비율). 없는 id → 0.85
sceneGroundAt('beach', w, h) // 무대 칸 w×h(px)에 xMidYMid slice로 깔았을 때 칸 위에서의 비율 (0~1)
```

### 바닥선 쓰는 법 (중요)
- `sceneGround`는 **배경 그림 기준** 값이에요. 무대가 1.6:1보다 넓으면(가로 화면) slice가 배경 위아래를 잘라서 그 값을 칸의 %로 그대로 쓰면 소품이 떠요.
- 엔진은 `ground:true` 소품의 `top`을 `sceneGroundAt(bg, 칸폭, 칸높이) × 100%`로 두세요. 세로 화면(칸이 1.6:1보다 좁음)에서는 `sceneGround`와 같아요.
- 그림의 바닥(발·바퀴)은 pic viewBox의 y 176 = 높이의 88%. 엔진의 `translate(-50%, -88%)`와 맞아요.
- 배경마다 바닥선 근처 가운데(x 520~1080, 바닥선 ±70)에는 큰 물체가 없어요. 주제 표지(정류장·발사대 탑·조개 아치 등)는 그 뒤나 옆에 있어요.

### UI 아이콘 (`icon(name)`)
name: `home star star-empty trophy next play replay map lock ear mouth gear` (`iconNames`).
- `star-empty`는 계약 밖 추가(빈 별). `replay` = 다시 듣기(스피커), `next`·`play` = 둥근 버튼 자체(초록·주황 공 + 흰 기호)라 바깥 버튼 배경 없이 써도 돼요.
- 정면 그림, 선 테두리 없음, 아래 두께(진한 밀어낸 면)로 입체. 40px에서도 읽혀요 (`production/art/round-2-icons.png`).
- 완료 화면의 큰 별·트로피는 `icon('star')`, `icon('trophy')`를 160px 이상으로 써도 돼요(벡터).

### PWA 아이콘
`icons/192.png`, `icons/512.png`, `icons/180.png`(apple-touch). 엔진 요청 이름과 같은 복사본도 있어요: `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`. 원본 페이지 `production/art/appicon.html`.

## 규칙

- 모든 SVG는 `<defs>`를 자기 안에 갖고, 그라데이션 id 앞에 그림 이름(`kdog-`, `kbus-`, `kic-star-` 등)을 붙여 한 화면에 여러 그림이 있어도 섞이지 않아요. 같은 그림이 여러 번 나와도 정의가 같아 안전해요.
- SVG class: pic = `art`, host = `art host host-<world> mood-<mood>`, scene = `art scene scene-<id>`, icon = `art icon icon-<name>`.
- 애니메이션용 그룹: `.eyes`(눈 전체), `.pupil`(눈동자), `.mouth`, `.brows`(돌돌이), `.wheel`(빵빵이·자동차·트럭·기차·소방차 바퀴), `.ant`(삐삐 안테나), `.face`.
  - 바퀴 회전은 기울어진 평면 안이라 `transform-box: fill-box; transform-origin: center`로 돌려요.
- 필터를 쓰지 않아요 (아이폰 성능). 크기는 CSS로 자유롭게. 전체 SVG 문자열 합계 약 740KB(메모해서 한 번만 만듦).

## M1 라운드 1 추가
- pic `bus-blue`: 얼굴 없는 하늘색 일반 버스(영어 월드용, `bus` = 빵빵이는 그대로). bus-full 창 동물 밝은 창 위로, firetruck 노란 비스듬한 사다리, 앞다리 원통 앉은 동물 → 4마리 다른 실루엣(pics3.js).
- `worldMap`·`mapSpots`·`hero` (STYLE 13·14절). 소리 없는 순수 SVG, `.eyes`·`.wheel` 클래스 유지.

## 지금 있는 그림 (M0 라운드 2 + bus-blue)

- pic (46): airplane apple ball balloon banana basket bear bird boat box bus bus-full bush car cat chick cloud cloud-big cookie crab dog dolphin duck elephant firetruck fish house lion moon octopus palm rabbit robot rock rocket seaweed shell star strawberry sun train tree truck turtle wave whale
  - `bus` = 빵빵이 평소 얼굴, `dolphin` = 돌돌이, `robot` = 삐삐 (낱말 그림으로도 씀). `bus-full` = 빵빵이 몸 + 창문에 강아지·토끼·고양이 (happy)
  - 가림 그림(hideBehind): bush tree box house wave rock cloud(= cloud-big) seaweed palm — 아래가 땅에 붙고 가로 150~180이라 동물 하나를 덮어요
- host: ko 빵빵이(노란 꼬마 버스), en 돌돌이(돌고래), num 삐삐(로봇) × idle·talk·happy·think
- scene (15): bus-stop town-road beach under-sea launch-pad space farm market park reef island deep-sea moon-town star-field ring-planet
- icon (12): 위 목록

## 파일

| 파일 | 내용 |
|---|---|
| `kit.js` | 팔레트(`C`, `WORLD`), 색 계산, 재질 그라데이션(`kit(name)`), 눈·입·눈썹, 다리, 3/4 상자 투영(`box3`, `roundBox` v2), 그림자, `scaleAt` |
| `pics.js` | 낱말 그림 (라운드 1 + 고친 것) |
| `pics2.js` | 라운드 2 새 그림·가림 그림 |
| `hosts.js` | 주인공 3명 (+ `bus(mood, riders)` 창문 탑승) |
| `scenes.js` | 배경 15개 + `GROUND`(바닥선) + 배경 조각(집·나무·덤불·구름·행성…) |
| `pics3.js` | M1 R1: dog·cat·bear·lion 새 몸 형태 (같은 id로 pics.js·pics2.js를 덮어씀) |
| `maps.js` | 월드 지도 3장 + `mapSpots` |
| `hero.js` | 시작 화면 일러스트 |
| `icons.js` | UI 아이콘 |
| `index.js` | 계약 함수 |
| `icons/` | PWA 아이콘 PNG |

새 그림을 더할 때: `pics2.js`에 함수 하나 + `PICS2`에 등록 → sheet.html 캡처로 확인 → STYLE.md 7절 고유색에 색 추가.

## M1 라운드 2 추가 (T-032, T-036)
```js
scene('launch-pad', { decor: false })   // 세기 장면용: 해·구름·행성·달·큰 별·별꽃·불가사리를 뺀 배경. 옵션 없으면 전과 같음
worldMap('ko', 'land')  // 가로 지도, viewBox 0 0 1600 1000 ('landscape'도 같음). 없는 모양은 세로 1000x1600
mapSpots('ko', 'land')  // 가로 지도의 표지 발치 4곳 (0~1 비율), 왼쪽→오른쪽 지그재그 (x .13 .37 .62 .87)
```
- 배경 하늘의 별은 작은 흰 점·4갈래 반짝이뿐(크기 최대 약 18px). 금색 5각 별은 `decor` 장식에만 있고 `decor:false`에서 사라져요. `decor:false`에도 지면·건물·탑·발사대 같은 고정 배경은 그대로.
- 가로 지도의 표지(정류장·농장·…)는 세로와 같은 그림이고 크기만 0.8배 안팎. 표지 위로 약 200~260(1000 기준)이 솟으니 누를 원은 점 위 약 68px에 두면 돼요.
- 엄마 거북 `turtle-big`은 안 만들었어요: 같은 거북 그림을 s 1.3~1.4로 키우면 충분(아기 0.7). 작가가 s로 쓰세요.

## M1 라운드 3 추가 (T-039, T-042 아트, X·S·Z)
```js
import { busWindows } from './art/index.js';
busWindows('bus-full')   // [{x,y,w,h}, ...] 0~1, pic 그림 상자(정사각) 기준, 왼쪽(뒤)→오른쪽(앞)
```
- id: `bus`(= 빵빵이 `host('ko')`, 창 4개) · `bus-full`(큰 창 3개, 이미 동물 얼굴이 그려져 있음) · `bus-blue`(창 3개 + 뒤쪽 승강문) · `ko`(= bus). 그 밖 → `[]`.
- 창 유리는 짙은 남색이라 얼굴을 그냥 올리면 안 보여요. 창 칸 안에 엔진이 밝은 판을 먼저 깔아 주세요: 둥근 사각(rx 약 20%) 채움 세로 그라데이션 `#EAF4FF`→`#A9CCFF`, 바깥 테두리 2~3% 크림 `#FFF6D8`(bus-full 창과 같은 표현), 그 위에 얼굴(창 높이의 약 80%, 칸 밖은 잘라냄), 얼굴 위 왼쪽에 흰 반사 `opacity .22`. 칸의 너비가 높이보다 작아 보이니 얼굴 지름은 칸 너비 기준.
- 버스는 약간 기울어진 옆면이라 칸은 사각형으로 근사한 값(오차 ±1%).
- X: `moon-town` 바닥선을 0.86 → 0.82로 올림. 돔 집은 바닥선 뒤(y 750~790)에 있고 세기 물건은 그 앞 빈 모래에 서요. `sceneGroundAt` 상한을 0.95로(가로 화면에서 발이 칸 끝에 닿지 않게).
- S: 가로 지도 표지 위치(`mapSpots(w,'land')`)를 위로: y .41~.73. 아래 27%는 잘려도 되는 여백(풀·바다·우주)이에요. 2.2:1 칸에 slice로 깔아도 네 표지가 다 보여요.
- Z: 해변 파라솔을 왼쪽(x 260)·0.8배로. 가운데 주인공 자리를 덮지 않아요(세로 화면에서는 가운데 crop 밖).

## M2 라운드 3
- 배경 `farm-cloudy`(farm-rain 과 같은 배치, 비·웅덩이 없음), `beach-wide`(beach 와 같은 수평선, 모래는 아래 두 귀퉁이만).
- `sceneWater(bgId)` → `[위, 아래]` (배경 viewBox 높이 비율 0~1): beach `[0.548, 0.778]`, beach-wide `[0.548, 0.96]`, 그 밖은 `null`.

## M2 라운드 5 (화면 전체)
- `worldMap` 은 전과 같이 SVG 문자열(viewBox·spots 그대로). 루트에 `overflow="visible" data-bleed="true"`: 그림이 viewBox 밖 가로 ±150%, 세로 ±100% 까지 이어져요. 담는 칸에서 `overflow: hidden`·`border-radius` 를 풀고 화면에서 자르면 끝까지 차요.
- 확인: `production/art/maps-bleed.html?w=ko&o=land`(&box=1 → viewBox 테두리), `production/art/bg-edges.html`(배경 아래 바닥색).

## M2 라운드 6
- 새 id: pic `key`(`pics9.js`), 배경 `island-open`(island 와 배치 같음, 상자만 열림, 바닥선 0.86).
- 가로 지도는 화면 비율 1.9 이상이면 viewBox 2100×1000 (`mapSpots` 비율은 같음).

## M2 라운드 7
- `pics10.js`: `butterfly`, `ferris-wheel`(spin 때 받침대는 안 돎), `box-cookie`, `truck-fruit`, `boat-duck`.
- 배경 `park-pond` (바닥선 0.87, `sceneWater` = [0.805, 0.938]).

## M2 라운드 8
- `lion-sleep`, `dog-sleep`(`pics11.js`): 눈 감고 엎드려 자는 그림. 색·머리 크기는 `lion`·`dog` 와 같아요. 정답 때 `swap` 으로 깨어난 그림으로 바꿔 쓰세요. `lionHead(K, sleep)`(pics5), `dogHead(K, sleep)`(pics4).
- `box-toys`(`pics11.js`): `box` 와 같은 몸에 비행기·공·자동차가 담기고 앞판에 고양이 얼굴 이름표(글자 없음).
- `ferris-wheel`: 두 층 `.stand`(받침, 뒤) / `.wheel`(바퀴와 칸, 앞). 회전 중심 (100, 88)은 `.wheel` 의 `transform-origin` 으로 그림에 적혀 있어요. 그림 안에 애니메이션은 없어요. `a-spin` 은 `.prop` 이 아니라 `.inner` 에 붙으므로 엔진 CSS 는 `.prop[data-pic=ferris-wheel] .inner.a-spin { animation: none }` + `.prop[data-pic=ferris-wheel] .inner.a-spin .wheel { animation: spin .8s }`.
- 배경 `book-ko` `book-en` `book-num`(`scene-book.js`): 스티커북의 펼친 책 종이. 세 장 모두 가운데가 밝은 크림이라 num 도 빈 자리는 ko·en 과 같은 회색 실루엣(흰 실루엣·어두운 덮개는 빼야 해요).
