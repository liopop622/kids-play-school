# 라운드 2 아트 자기 점검 (T-012, T-011, T-008 아트, T-022)

캡처 (Playwright, deviceScaleFactor 2, `node production/art/capture.mjs`):
- 전체 모아 보기: `production/art/round-2-sheet.png` (`production/art/sheet.html`) — 주인공 12, 그림 46, 아이콘 12, 배경 15
- 실제 비율 합성: `production/art/round-2-scenes.png` (`production/art/compose.html`) — bus-stop·town-road·beach·launch-pad 위에 주인공·소품을 엔진 규칙(`--u`, `ground` = `translate(-50%,-88%)`, slice)대로, 세로 374×560 + 가로 860×440
- 아이콘: `production/art/round-2-icons.png` (`production/art/icons.html`, 120px + 40px 칸)
- 크게 보기: `production/art/round-2-closeup.png` (bus-full, firetruck, train, lion, airplane, truck)
- PWA 아이콘: `next/art/icons/512.png` (원본 `production/art/appicon.html`)

## 이번 라운드에 한 것

| 일 | 결과 |
|---|---|
| T-012 배경 | 6개 전부 다시 그림: 원경(먼 산·마을·섬 + 안개) / 중경(집·나무·주제 표지) / 근경(바닥 띠 + 모서리 덤불·바위·산호). 정류장(지붕 폭 500, 높이 ~380, 표지판 지름 150)·발사 탑(높이 620) + 둥근 발사대(윗면 = 바닥선)를 주인공급으로. town-road는 S자로 언덕 꼭대기 집까지 올라가는 길 + 언덕 표지판. `sceneGround(bgId)` + 가로 화면용 `sceneGroundAt(bgId, w, h)` |
| T-011 아이콘 | `icon(name)` 12개(계약 11 + `star-empty`). 같은 ball 재질 + 아래 두께. 별·트로피는 광택·두께·안쪽 밝은 면까지 |
| 상자형 | `roundBox` v2(굵은 둥근 실루엣 + 위밝음/아래그늘 그라데이션 + 면 부풀림 + 모서리 광택선). 빵빵이·삐삐·자동차·트럭·배·기차·소방차·집에 한꺼번에 적용 |
| 크기·해·달·트럭 | 병아리 1.24배, 문어 0.86배, 풍선 1.12배, 새 1.18배. 해: 얼굴 없음, 빛살 12개 + 후광 2겹. 달: 진한 금빛 초승달(웃는 감은 눈 — NEEDS "웃는 달"), 후광 제거로 어두운 하늘에서 유령 원 없음. 트럭: 운전석 키움(눈 r 8.6), 차대 남색, 열린 짐칸 + 짐 상자 |
| 새 그림 21개 | bus-full, bush, rock, cloud-big(+cloud), train, airplane, firetruck, lion, strawberry, cookie, balloon + NEEDS 라운드 2 새 id: tree, box, house, wave, seaweed, palm, bird, shell, basket |
| T-022 | 지역 2~4 배경 9개(farm market park reef island deep-sea moon-town star-field ring-planet), PWA 아이콘 192·512·180 |

판 데이터 전체(`next/content/levels/*.js`, `bank.js`)의 pic·hideBehind·sticker·choices·bg id를 모두 대조: **빠진 그림 0개**.

## 점수 (5점 만점, 엄격하게)

| 항목 | 점수 | 근거 |
|---|---|---|
| 아트 일관성 | **3.5** | 좋아진 점: 틀 아이콘이 그림과 같은 재질이 됨(round-2-icons — 라운드 1 품질 심사 감점 ①이 사라짐). 상자형 탈것 7종이 같은 둥근 모서리 규칙을 써서 한 장난감 세트로 보임(round-2-closeup). 배경이 그림과 같은 재질·빛(집·정류장·나무·바위가 roundBox·ball)이라 소품을 올려도 따로 놀지 않음(round-2-scenes). 남은 감점: (1) 배경 주제 표지 중 정류장 뒤판·의자·발사대 둥근 받침은 정면/측면 투영이라 3/4로 그린 집·탈것과 각도가 섞임. (2) 라운드 1 동물(강아지·곰·고양이)의 앞다리는 여전히 원통이고 라운드 2 사자도 같은 뼈대라 형태 개성이 같음. (3) 지역 2~4 배경 중 star-field·ring-planet·deep-sea는 지역 1 배경보다 소품이 적어 한 단계 가벼움. (4) 기차 얼굴이 운전실 창에 있어 버스·소방차보다 작음(round-2-closeup). |
| 완성도 | **3.0** | 배경이 3층 깊이 + 근경 틀 + 소품 밀도로 라운드 1 "클립아트" 단계에서는 벗어남(round-2-scenes 세로 화면: 정류장 지붕·표지판·가로등·꽃·덤불이 다 보임). 아이콘 별·트로피는 보상 화면에 그대로 써도 되는 수준. 하지만 시판 앱(Pok Pok·Sago Mini) 대비: (1) 배경에 빛의 변화(그림자 방향의 땅 그림자, 나무 밑 AO)가 단순하고 도로·모래가 넓은 단색 띠라 면이 비어 보임. (2) 가로 화면은 slice로 위아래가 잘려 하늘이 줄고 소품 자리가 화면 아래 끝(바닥선 0.92~0.95)에 붙음 — 엔진이 `sceneGroundAt`을 써야 맞고, 써도 근경 꽃이 잘림. (3) 실제 엔진 화면 캡처가 아니라 흉내 페이지(compose.html) 캡처임. 엔진이 `.prop` 높이·hideBehind를 어떻게 그리는지 실제로 확인 못 함. (4) 아이폰 성능(SVG 합계 약 740KB, 배경 하나 14~64KB) 미측정. |

M0 통과 기준(둘 다 4점 이상)에는 아직 못 미친다고 본다. 4점까지 남은 큰 일은 아래 "다음 라운드" 1~3.

## 이번 라운드에 찾아서 고친 것 (가이드에 규칙으로 올림)

| 지적 | 반복된 그림 | 조치 |
|---|---|---|
| 창 2개 + 문 1개가 얼굴처럼 보임 | 달 마을 돔 5채, 집 아이콘 | STYLE 9절·10절 점검 10에 "얼굴처럼 보이는 배치 금지" 추가. 돔은 긴 창 1 + 작은 둥근 창 + 한쪽 문, 집 아이콘은 창 1 + 문 |
| 상자형이 판을 붙인 상자처럼 보임 | 빵빵이·삐삐·자동차·트럭·배 (라운드 1 약점 3) | STYLE 3절을 숫자 규칙으로 바꾸고 `roundBox` v2로 한 번에 고침 |
| 그림 크기 들쭉날쭉 | 병아리·문어·풍선·새 | STYLE 10절 점검 9 + `kit.scaleAt` 추가 |
| 가로 화면에서 ground 소품이 뜸 (배경 위아래가 잘려 바닥선 %가 어긋남) | 모든 배경 | `sceneGroundAt(bg, w, h)` 추가, README·STYLE 9절에 쓰는 법. **엔진에 알려야 함** |
| 세로 무대에서 주제 표지가 잘림 (정류장 표지판, 발사 탑) | bus-stop, launch-pad | 실제 보이는 폭 x ≈ 466~1134로 STYLE 9절 고침, 두 표지를 150 왼쪽으로 |
| 해 얼굴 = 이모지 느낌 | sun, 배경 해 | 얼굴 없는 빛 표현 (STYLE 9절) |
| 달 후광이 어두운 하늘에서 유령 원으로 보임 | moon (launch-pad 위) | 후광 제거 |
| 기차 얼굴이 운전실(눈)과 보일러(입)로 갈라짐 | train | 얼굴을 운전실 창 하나에 모음 |
| 딸기가 하트로 읽힘 | strawberry | 어깨를 좁히고 아래를 둥글게, 꽃받침을 아래로 늘어진 잎 5장으로 |

## 남은 약점 (다음 라운드 후보, 중요한 순서)

1. 엔진 실제 화면으로 다시 캡처해 보기: `sceneGroundAt` 연결, hideBehind(덤불·나무·바위 뒤 30%) 모양, 소품 크기(`--u`)와 배경 표지의 비율.
2. 동물 형태 개성: 강아지·곰·사자·고양이가 같은 앉은 뼈대(원통 앞다리). 앞발 끝 모양·몸 기울기를 동물마다 다르게.
3. 배경 바닥 면(도로·모래·달 표면)이 넓은 단색 띠 — 바닥 질감(타일·물결·작은 돌)과 소품 아래 AO를 더 넣기. 지역 2~4 중 star-field·ring-planet·deep-sea 소품 밀도 올리기.
4. 배경 주제 표지의 각도(정류장 뒤판·의자 정면) — 3/4 상자로 다시 그릴지 결정.
5. 아이폰 실기기에서 SVG 성능 측정(가장 큰 배경 town-road 64KB). 필요하면 배경을 PNG로 굽기.
6. 월드 지도 그림(T-019), 시작 화면 큰 일러스트(T-022 후반)는 아직 안 함.

## 지휘자에게 알릴 것

- 엔진: 가로 화면에서 ground 소품 위치는 `sceneGroundAt(bg, 무대폭, 무대높이)`를 써야 맞음 (`sceneGround`는 배경 그림 기준).
- 엔진: PWA 아이콘은 `next/art/icons/{192,512,180}.png`(지휘자 경로)와 엔진 요청 이름 `next/art/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` 둘 다 있음.
- 엔진: `icon()`에 계약 밖 `star-empty`를 추가함(빈 별).
- 가이드 변경(반복 지적 → 규칙): STYLE 3절 상자 모서리 v2, 9절 배경 v2(세로 보이는 폭 466~1134, 얼굴 배치 금지), 10절 점검 9·10, 11절 UI 아이콘.
