// next/art/pics10.js — 아트 v3, M2-R7: 나비·관람차(지역 4) + 담긴 상태 그림(X6). 규칙: production/art/STYLE.md
import { kit3, P, el, rc, pa, ln, gloss, shadow, turn, eyesG, blush, smile } from './kit3.js';
import { PICS5 } from './pics5.js';
import { PICS6 } from './pics6.js';

const W = '#FFFFFF';
const mirror = body => body + `<g transform="translate(200 0) scale(-1 1)">${body}</g>`;

// 정면 나비: 노랑 큰 윗날개 + 주황 아랫날개, 작은 몸, 큰 머리, 동그란 끝 더듬이. 날아다니므로 바닥 그림자 없음
function butterfly() {
  const K = kit3('p10fly');
  const upper = 'M92 106 C74 60 40 26 20 38 C2 50 8 96 28 112 C46 126 78 122 92 112Z';
  const lower = 'M92 118 C64 114 34 126 32 148 C30 170 54 180 70 170 C84 161 92 142 96 126Z';
  let s = mirror(pa(lower, K.ball('orange')) + pa(upper, K.ball('yellow')) +
    el(34, 66, 12, 14, K.ball('orange')) + el(37, 98, 7.5, 7.5, W, 'opacity=".95"') + el(55, 148, 11, 11, K.ball('yellow')));
  s += gloss(40, 46, 12, 6, -32, 0.9) + gloss(130, 62, 9, 4.5, -32, 0.8);
  // 몸
  s += rc(86, 110, 28, 58, 14, K.down('violet')) + [132, 148].map(y => rc(87, y, 26, 6, 3, W, 'opacity=".45"')).join('');
  // 더듬이
  s += mirror(ln('M90 58 C86 40 76 30 66 28', P.violet[2], 5) + el(64, 28, 9, 9, K.ball('violet')) + el(61, 25, 3, 2.4, W));
  // 머리
  s += el(100, 88, 37, 35, K.ball('cream'), `stroke="${P.orange[0]}" stroke-width="1.6"`);
  s += gloss(82, 66, 9, 4.5, -32, 0.95);
  s += eyesG([[85, 84, 7.6], [115, 84, 7.6]]);
  s += blush(K, 74, 99, 8.5) + blush(K, 126, 99, 8.5);
  s += smile(100, 98, 20, 14);
  return K.svg(s);
}

// 관람차: 받침(.stand) 뒤, 바퀴(.wheel) 앞의 두 층. 바퀴 가운데 = (100, 88) = .wheel 의 transform-origin.
// 빙글(spin)은 엔진 CSS 가 .wheel 만 돌려요(그림 안에는 애니메이션 없음). 바퀴 아래끝(y 161)이 발판(y 165) 위라 돌아도 받침을 안 가려요.
function ferrisWheel() {
  const K = kit3('p10fw');
  const CY = 88, R = 56, at = i => { const a = (-90 + i * 60) * Math.PI / 180; return [100 + Math.cos(a) * R, CY + Math.sin(a) * R]; };
  // 받침: 넓게 벌린 두 다리 + 땅에 붙은 긴 발판 (발판 바닥 y 177 = 바닥선)
  let s = `<g class="stand">` + shadow(K, 100, 177, 88, 8) +
    ln(`M100 ${CY} L54 168 M100 ${CY} L146 168`, P.blue[2], 14) + ln('M96 101 L58 166', P.blue[0], 4) +
    ln('M72 138 L128 138', P.blue[2], 8) +
    rc(30, 164, 140, 13, 6.5, K.down('yellow')) + rc(40, 166.5, 120, 3, 1.5, '#FFFFFF', 'opacity=".55"') + `</g>`;
  // 바퀴: 테 + 살 + 칸
  s += `<g class="wheel" style="transform-box:view-box;transform-origin:100px ${CY}px">`;
  s += el(100, CY, R, R, 'none', `stroke="${P.blue[1]}" stroke-width="10"`) + el(100, CY, R - 1.5, R - 1.5, 'none', `stroke="${P.blue[0]}" stroke-width="3"`);
  for (let i = 0; i < 6; i++) { const [x, y] = at(i); s += ln(`M100 ${CY} L${x.toFixed(1)} ${y.toFixed(1)}`, '#A18CE6', 6); }
  s += el(100, CY, 16, 16, K.ball('yellow')) + el(100, CY, 6, 6, K.ball('orange')) + gloss(94, CY - 7, 4.5, 2.4);
  // 칸 6개: 둥근 칸 + 빈 창
  ['red', 'yellow', 'green', 'blue', 'pink', 'violet'].forEach((c, i) => {
    const [x, y] = at(i);
    s += el(x, y, 18, 17, K.ball(c)) + rc(x - 10.5, y - 7.5, 21, 12.5, 6, K.down('glass')) + ln(`M${(x - 6).toFixed(1)} ${(y - 3).toFixed(1)} q3 -3 8 -3`, W, 2.4) +
      el(x - 8, y - 11.5, 6, 2.5, W, `opacity=".85" ${turn(-28, x - 8, y - 11.5)}`);
  });
  s += `</g>`;
  return K.svg(s);
}

// ---------------- 담긴 상태 ----------------
// 다른 그림을 그대로 작게 넣기 (바깥 <svg> 만 벗김. 정의 id 는 그림마다 달라 섞이지 않음)
const put = (svg, x, y, k, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k}) translate(-100 -105)">${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<ellipse [^>]*-sh\)"\/>/, '')}</g>`;

const boxCookie = () => PICS6.box(put(PICS6.cake(), 100, 56, 0.52) + put(PICS6.cookie(), 61, 76, 0.42, -12) + put(PICS6.cookie(), 140, 77, 0.42, 14));
const truckFruit = () => PICS6.truck(put(PICS6.banana(), 72, 56, 0.56, -40) + put(PICS6.apple(), 37, 87, 0.42, -8) + put(PICS6.strawberry(), 91, 88, 0.44, 8) + put(PICS6.apple(), 64, 94, 0.34));
const boatDuck = () => PICS6.boat(put(PICS5.duck(), 62, 93, 0.5));

export const PICS10 = { butterfly, 'ferris-wheel': ferrisWheel, 'box-cookie': boxCookie, 'truck-fruit': truckFruit, 'boat-duck': boatDuck };
