# M1 라운드 2 아트 자기 점검 (T-032, T-036, T-035 아트)

캡처(deviceScaleFactor 2): 가로 지도 3장 + 지역 점 `production/art/m1-r2-maps.png`(`m1-r2-maps.html?dots=1`), 장식 켬/끔 비교 `production/art/m1-r2-decor.png`(`m1-r2-decor.html`, 왼쪽 켬 오른쪽 끔 8장면).

## 한 것
| 일 | 결과 |
|---|---|
| T-032 | 하늘 별을 작은 흰 점·작은 4갈래 반짝이로(크기 상한), 따뜻한 크림색 제거. `scene(id,{decor:false})`: 해·구름·행성·달·큰 금별·별꽃·불가사리 제거(launch-pad·space·moon-town·star-field·ring-planet·bus-stop·town-road·beach·island·farm 등). 메모는 옵션별 |
| T-036 | `worldMap(id,'land')`(1600x1000) + `mapSpots(id,'land')`. 같은 표지·재질을 가로 배경에 지그재그로. 길 폭은 세로보다 약간 얇게 |
| T-035 아트 | 엄마 거북은 크기만으로 충분(새 그림 안 만듦, README에 s 안내). 파티 소품은 NEEDS에 요청 없음 |

## 점수 (엄격)
| 항목 | 점수 | 근거 |
|---|---|---|
| 아트 일관성 | 3.8 | 가로 지도가 세로 지도와 같은 표지·재질·왼쪽 위 빛(m1-r2-maps). 감점: 가로 지도 길 원근 없음, 표지 투영 혼합 그대로 |
| 완성도 | 3.6 | 장식 끔 장면도 빈 느낌 없이 자연스러움(m1-r2-decor). 감점: en 가로 지도 위쪽 1/3이 빈 바다(점 y를 .5~.76으로 올려 완화), 엔진 실제 화면(주인공·자물쇠 얹힘) 확인 못 함, 점수 올리려면 hero 연결 필요 |

## 지휘자·엔진에게
- 엔진: 세기(count) 장면 배경은 `scene(bg, {decor:false})`로 부르세요. `src/artlib.js`의 `scene(bg)`가 옵션을 넘기고 slice 처리만 하면 돼요. 가로 지도는 `worldMap(w,'land')`·`mapSpots(w,'land')`.
- 같은 지적 반복 없음(가이드 수정 없음).
- 못 한 것: P3 아트 중 O(물속 돌돌이 물보라 없는 포즈), M(bus 창 단계별)은 이번에 안 함.
