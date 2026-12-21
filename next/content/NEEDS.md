# 그림 요청 (작가 → 아트)

판 `ko-1-1`, `en-1-1`, `num-1-1`과 은행 1단계, 지역 지도에 필요한 그림 id예요. 모두 영어 소문자. 스타일은 DECISIONS 2번(부드러운 3D CG 장난감).

## pic (200×200, 판에 나옴 = 먼저)

| id | 소재 | 쓰는 곳 |
|---|---|---|
| bus | vehicle | ko-1-1 (빵빵이와 다른 일반 버스, 또는 빵빵이 몸과 같은 디자인이면 표정 없는 판) |
| boat | vehicle | en-1-1 |
| rocket | vehicle | num-1-1 |
| dog | animal | ko-1-1 |
| cat | animal | ko-1-1 |
| rabbit | animal | ko-1-1, num-1-1 |
| duck | animal | ko-1-1 보기, num-1-1 |
| bear | animal | ko-1-1 보기 |
| fish | animal | en-1-1 |
| crab | animal | en-1-1 |
| turtle | animal | en-1-1 |
| octopus | animal | en-1-1 보기 |
| whale | animal | en-1-1 보기 |
| chick | animal | num-1-1 |
| star | thing | num-1-1 (셀 물건, 5개 나란히 놓여도 구분되게) |
| sun | thing | en-1-1 |
| moon | thing | num-1-1 (웃는 달) |

## pic (은행 1단계에만 있음 = 다음 판들에서 씀)

| id | 소재 |
|---|---|
| car | vehicle |
| train | vehicle |
| airplane | vehicle |
| truck | vehicle |
| firetruck | vehicle |
| lion | animal |
| elephant | animal |
| apple | food |
| banana | food |
| strawberry | food |
| cookie | food |
| ball | thing |
| balloon | thing |

## host (주인공 3명 × 표정 4개)

`host('ko'|'en'|'num', mood)` — mood: `idle` · `talk` · `happy` · `think`. 셋 다 판마다 나와요.

| 월드 | 주인공 |
|---|---|
| ko | 꼬마 버스 빵빵이 |
| en | 돌고래 돌돌이 (Doldol) |
| num | 로봇 삐삐 |

## scene 배경 (1600×1000)

| id | 쓰는 곳 | 그림 |
|---|---|---|
| bus-stop | ko 지역 1 지도·ko-1-1 | 마을 버스 정류장, 낮 |
| town-road | ko-1-1 | 마을 언덕길 |
| beach | en 지역 1 지도·en-1-1 | 해가 뜬 모래 해변과 얕은 바다 |
| under-sea | en-1-1 | 밝은 얕은 바닷속, 모래 바닥 |
| launch-pad | num 지역 1 지도·num-1-1 | 로켓 발사대, 보랏빛 저녁 하늘 |
| space | num-1-1 | 별 가득한 우주, 달이 보임 |
| farm | ko 지역 2 지도 | 동물 농장 |
| market | ko 지역 3 지도 | 알록달록 시장 |
| park | ko 지역 4 지도 | 놀이 공원 |
| reef | en 지역 2 지도 | 산호초 |
| island | en 지역 3 지도 | 보물섬 |
| deep-sea | en 지역 4 지도 | 깊은 바다(어둡지 않게) |
| moon-town | num 지역 2 지도 | 달 마을 |
| star-field | num 지역 3 지도 | 별빛 들판 |
| ring-planet | num 지역 4 지도 | 고리 행성 |
