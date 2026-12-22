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

// 관람차: 바퀴 가운데 = 그림 가운데(100,100). 'spin' 이 걸리면 받침대(.p10fw-stand)는 같은 속도로 거꾸로 돌아 제자리
function ferrisWheel() {
  const K = kit3('p10fw');
  const R = 60, at = i => { const a = (-90 + i * 60) * Math.PI / 180; return [100 + Math.cos(a) * R, 100 + Math.sin(a) * R]; };
  const css = '<style>.a-spin .p10fw-stand{transform-box:view-box;transform-origin:100px 100px;animation:p10fw-back .8s}' +
    '@keyframes p10fw-back{from{transform:rotate(0deg)}to{transform:rotate(-360deg)}}</style>';
  let s = css + `<g class="p10fw-stand">` + shadow(K, 100, 177, 58, 6) +
    ln('M100 100 L68 172 M100 100 L132 172', P.blue[2], 13) + ln('M98 108 L70 170', P.blue[0], 4) +
    rc(52, 166, 32, 12, 6, K.down('yellow')) + rc(116, 166, 32, 12, 6, K.down('yellow')) + `</g>`;
  // 바퀴: 테 + 살
  s += el(100, 100, R, R, 'none', `stroke="${P.blue[1]}" stroke-width="10"`) + el(100, 100, R - 1.5, R - 1.5, 'none', `stroke="${P.blue[0]}" stroke-width="3"`);
  for (let i = 0; i < 6; i++) { const [x, y] = at(i); s += ln(`M100 100 L${x.toFixed(1)} ${y.toFixed(1)}`, '#A18CE6', 6); }
  s += el(100, 100, 16, 16, K.ball('yellow')) + el(100, 100, 6, 6, K.ball('orange')) + gloss(94, 93, 4.5, 2.4);
  // 칸 6개: 둥근 칸 + 빈 창
  ['red', 'yellow', 'green', 'blue', 'pink', 'violet'].forEach((c, i) => {
    const [x, y] = at(i);
    s += el(x, y, 19, 18, K.ball(c)) + rc(x - 11, y - 8, 22, 13, 6, K.down('glass')) + ln(`M${(x - 6).toFixed(1)} ${(y - 3).toFixed(1)} q3 -3 8 -3`, W, 2.4) +
      el(x - 8, y - 12, 6, 2.6, W, `opacity=".85" ${turn(-28, x - 8, y - 12)}`);
  });
  return K.svg(s);
}

// ---------------- 담긴 상태 ----------------
// 다른 그림을 그대로 작게 넣기 (바깥 <svg> 만 벗김. 정의 id 는 그림마다 달라 섞이지 않음)
const put = (svg, x, y, k, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k}) translate(-100 -105)">${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<ellipse [^>]*-sh\)"\/>/, '')}</g>`;

const boxCookie = () => PICS6.box(put(PICS6.cake(), 100, 56, 0.52) + put(PICS6.cookie(), 61, 76, 0.42, -12) + put(PICS6.cookie(), 140, 77, 0.42, 14));
const truckFruit = () => PICS6.truck(put(PICS6.banana(), 72, 56, 0.56, -40) + put(PICS6.apple(), 37, 87, 0.42, -8) + put(PICS6.strawberry(), 91, 88, 0.44, 8) + put(PICS6.apple(), 64, 94, 0.34));
const boatDuck = () => PICS6.boat(put(PICS5.duck(), 62, 93, 0.5));

export const PICS10 = { butterfly, 'ferris-wheel': ferrisWheel, 'box-cookie': boxCookie, 'truck-fruit': truckFruit, 'boat-duck': boatDuck };
