# next/art — 그림 모듈

계약 원본: `production/CONTRACTS.md` "그림". 스타일 규칙: `production/art/STYLE.md`. 모아 보기: `production/art/sheet.html` (정적 서버로 저장소 루트를 열고 `/production/art/sheet.html`).

## 엔진이 쓰는 것 (`index.js`)

```js
import { pic, host, scene, ids } from './art/index.js';
pic('dog')            // SVG 문자열, viewBox 0 0 200 200. 없는 id → null
host('ko', 'happy')   // 주인공, viewBox 0 0 200 200. worldId: ko|en|num, mood: idle|talk|happy|think (그 밖 → idle)
scene('bus-stop')     // 배경, viewBox 0 0 1600 1000. 없는 id → null
ids                   // pic id 목록 (정렬)
```

추가로 `sceneIds`(배경 id 목록), `MOODS`를 내보낸다. 결과는 id별로 메모해 두니 여러 번 불러도 된다.

- 모든 SVG는 `<defs>`를 자기 안에 갖고, 그라데이션 id 앞에 그림 이름(`kdog-`, `kbus-` 등)을 붙여 한 화면에 여러 그림이 있어도 섞이지 않는다. 같은 그림이 여러 번 나와도 정의가 같아 안전하다.
- SVG class: pic = `art`, host = `art host host-<world> mood-<mood>`, scene = `art scene scene-<id>`.
- 애니메이션용 그룹: `.eyes`(눈 전체), `.pupil`(눈동자), `.mouth`, `.brows`(돌돌이), `.wheel`(빵빵이·자동차·트럭 바퀴), `.ant`(삐삐 안테나), `.face`.
  - 바퀴 회전은 SVG 좌표 기준이 기울어진 평면 안이라 `transform-box: fill-box; transform-origin: center`로 돌린다.
- 필터를 쓰지 않는다 (아이폰 성능). 크기는 CSS로 자유롭게.

## 지금 있는 그림 (M0 라운드 1)

- pic (25): apple, ball, banana, bear, boat, bus, car, cat, chick, crab, dog, dolphin, duck, elephant, fish, moon, octopus, rabbit, robot, rocket, star, sun, truck, turtle, whale
  - `bus` = 빵빵이 평소 얼굴, `dolphin` = 돌돌이, `robot` = 삐삐 (낱말 그림으로도 씀)
- host: ko 빵빵이(노란 꼬마 버스), en 돌돌이(돌고래), num 삐삐(로봇) × idle·talk·happy·think
- scene (6): bus-stop, town-road, beach, under-sea, launch-pad, space

아직 없음 (`next/content/NEEDS.md` 기준): train, airplane, firetruck, lion, strawberry, cookie, balloon, 지역 2~4 배경(farm, market, park, reef, island, deep-sea, moon-town, star-field, ring-planet).

## 파일

| 파일 | 내용 |
|---|---|
| `kit.js` | 팔레트(`C`, `WORLD`), 색 계산, 재질 그라데이션(`kit(name)`), 눈·입·눈썹, 다리, 3/4 상자 투영(`box3`, `roundBox`), 그림자 |
| `pics.js` | 낱말 그림 |
| `hosts.js` | 주인공 3명 |
| `scenes.js` | 배경 |
| `index.js` | 계약 함수 |

새 그림을 더할 때: `pics.js`에 함수 하나 + `PICS`에 등록 → sheet.html 캡처로 확인 → STYLE.md 7절 고유색에 색 추가.
