// next/art/scenes3.js — 아트 v3 배경 14개 (viewBox 0 0 1600 1000). 손맛은 scene-busstop3.js 와 같음:
// 밝은 파스텔, 둥근 덩어리, 왼쪽 위 흰 광택, 테두리·필터 없음, 연보라 바닥 그림자. 배경에는 얼굴이 없다.
// 배치 규칙은 scenes.js 그대로: 바닥선 GROUND3 (= scenes.js GROUND), 바닥선 ±70 의 가운데 x 520~1080 에는 큰 물체 없음,
// 주제 표지는 그 뒤(위). decor=false 면 셀 수 있어 보이는 큰 장식(해·구름·행성·달·큰 별·별꽃·불가사리)을 뺀다.
import { kit3, P, el, rc, pa, ln, gloss, shadow, turn } from './kit3.js';

// 배경 전용 색 [밝은 면, 고유색, 그늘] (STYLE.md 7절)
Object.assign(P, {
  mint: ['#D9F6E0', '#BDEBCB', '#9AD9B4'],
  lilac: ['#E9E1FF', '#C7B6F8', '#A18CE6'],
  moon: ['#F4F0FF', '#D8CEFB', '#B0A0EC'],
  sand: ['#FFF4D4', '#FFE5AE', '#F2C77E'],
  aqua: ['#B9F3EC', '#6FDCD6', '#3BB8CC'],
  rose: ['#FFE1EE', '#FFB9D6', '#EE8CBB'],
  violet: ['#CBB2FF', '#A785F5', '#7E5CD6'],
  stone: ['#D5DAF6', '#ADB4E4', '#8A8FCB'],
});

export const GROUND3 = {
  'town-road': 0.86, beach: 0.85, 'beach-wide': 0.78, 'under-sea': 0.86, 'launch-pad': 0.84, space: 0.86,
  farm: 0.86, 'farm-rain': 0.86, 'farm-cloudy': 0.86, market: 0.86, park: 0.87, 'park-pond': 0.87, reef: 0.86, island: 0.86, 'deep-sea': 0.86, 'island-open': 0.86, 'moon-town': 0.82, 'star-field': 0.86, 'ring-planet': 0.86,
};

const r = v => Math.round(v * 10) / 10;
const G = (x, y, k, body) => `<g transform="translate(${r(x)} ${r(y)}) scale(${k})">${body}</g>`;
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ================= 공통 조각 (maps.js · hero.js 도 씀) =================
export const grad = (K, tag, a, b, x2 = 0, y2 = 1) => K.lin(tag, [[0, a], [1, b]], x2, y2);
export const sky = (K, list, w = 1600, h = 1000) => rc(0, 0, w, h, 0, K.lin('sky', list));
const full = (K, d, tag, a, b) => pa(d, grad(K, tag, a, b));

export const cloud = (x, y, k) => G(x, y, k,
  [[-72, 12, 46], [-22, -14, 62], [44, -2, 52], [92, 18, 36]].map(([a, b, q]) => el(a, b + 5, q, q * 0.82, '#DCE4FA')).join('') + rc(-112, 8, 236, 50, 25, '#DCE4FA') +
  [[-72, 10, 46], [-22, -16, 62], [44, -4, 52], [92, 16, 36]].map(([a, b, q]) => el(a, b, q, q * 0.8, '#FFFFFF')).join('') + rc(-108, 6, 228, 44, 22, '#FFFFFF'));

export const sun = (K, x, y, q = 66) => el(x, y, q * 2.3, q * 2.3, K.rad('glow', [[0.3, '#FFF3B0', 0.9], [1, '#FFF3B0', 0]])) + el(x, y, q, q, K.ball('yellow')) + gloss(x - q * 0.33, y - q * 0.4, q * 0.27, q * 0.14);

export const tree = (K, x, y, k, c = 'green') => G(x, y, k, shadow(K, 0, 0, 96, 12) + rc(-15, -90, 30, 92, 15, K.down('brown')) +
  el(-48, -118, 54, 52, K.ball(c)) + el(48, -122, 52, 50, K.ball(c)) + el(0, -172, 78, 74, K.ball(c)) + gloss(-30, -206, 22, 11));

export const pine = (K, x, y, k) => G(x, y, k, shadow(K, 0, 0, 60, 9) + rc(-9, -40, 18, 42, 9, K.down('brown')) +
  [[-176, 46], [-132, 58], [-84, 70]].map(([t, w]) => pa(`M${-w} ${t + 70} Q${-w - 4} ${t + 58} ${-w + 10} ${t + 48} L-14 ${t + 6} Q0 ${t - 6} 14 ${t + 6} L${w - 10} ${t + 48} Q${w + 4} ${t + 58} ${w} ${t + 70} Q0 ${t + 90} ${-w} ${t + 70}Z`, K.down('green'))).join('') +
  ln('M-26 -130 L-6 -156', '#FFFFFF', 9, 'opacity=".7"'));

export const bush = (K, x, y, k, c = 'green') => G(x, y, k, el(-44, -20, 44, 34, K.ball(c)) + el(46, -18, 42, 32, K.ball(c)) + el(0, -36, 52, 44, K.ball(c)) + gloss(-18, -58, 14, 7));

export const flower = (K, x, y, c = '#FFAFC0', k = 1) => G(x, y, k, rc(-3, -2, 6, 24, 3, P.green[2]) +
  [0, 72, 144, 216, 288].map(a => el(0, -12, 9, 12, c, turn(a, 0, 0))).join('') + el(0, 0, 8, 8, K.ball('yellow')));

export const house = (K, x, y, k, wall, roof, door = 'orange') => G(x, y, k, shadow(K, 0, 0, 150, 15) +
  rc(-100, -170, 200, 172, 34, wall) + rc(-100, -34, 200, 36, 18, '#7A6FA8', 'opacity=".12"') +
  pa('M-128 -150 Q-140 -162 -122 -178 L-34 -258 Q0 -284 34 -258 L122 -178 Q140 -162 128 -150 Q120 -142 104 -144 L-104 -144 Q-120 -142 -128 -150 Z', K.down(roof)) +
  ln('M-96 -186 L-34 -240', '#FFFFFF', 11, 'opacity=".6"') +
  rc(-26, -84, 52, 86, 24, K.down(door)) + el(12, -40, 6, 6, '#FFF1DC') +
  rc(-82, -118, 42, 46, 17, K.down('glass'), 'stroke="#FFFFFF" stroke-width="8"') + rc(40, -118, 42, 46, 17, K.down('glass'), 'stroke="#FFFFFF" stroke-width="8"'));

export const fence = (K, x0, x1, y, h = 56) => {
  let s = rc(x0, y - h * 0.72, x1 - x0, 11, 5.5, K.down('white')) + rc(x0, y - h * 0.36, x1 - x0, 11, 5.5, K.down('white'));
  for (let x = x0 + 8; x < x1 - 10; x += 40) s += rc(x, y - h, 20, h, 10, K.down('cream'));
  return s;
};

export const lamp = (K, x, y, h = 290) => shadow(K, x, y, 36, 7) + rc(x - 14, y - 22, 28, 24, 11, K.down('dark')) + rc(x - 7, y - h, 14, h - 10, 7, K.down('blue')) +
  el(x, y - h - 12, 46, 46, K.rad('lg', [[0.3, '#FFF3B0', 0.8], [1, '#FFF3B0', 0]])) + el(x, y - h - 12, 24, 24, K.ball('yellow')) + gloss(x - 7, y - h - 22, 7, 4);

export const star5 = (K, x, y, R, c = 'yellow', squash = 1) => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * 0.52 : R; p.push(r(x + Math.cos(a) * q) + ' ' + r(y + Math.sin(a) * q * squash)); }
  const f = K.ball(c);
  return pa(`M${p.join(' L')}Z`, f, `stroke="${f}" stroke-width="${r(R * 0.34)}" stroke-linejoin="round"`) + gloss(x - R * 0.24, y - R * 0.3 * squash, R * 0.2, R * 0.1);
};

// 작은 흰 반짝이 점 (별 모양 아님)
export const twinkles = (K, n, x1, y1, s0 = 7) => {
  seed = s0;
  const f = K.rad('tw', [[0, '#FFFFFF', 1], [0.4, '#FFFFFF', 0.7], [1, '#FFFFFF', 0]]);
  let s = '';
  for (let i = 0; i < n; i++) { const q = 4 + rnd() * 8; s += el(rnd() * x1, rnd() * y1, q, q, f); }
  return s;
};

export const planet = (K, x, y, q, c, ring = null, tilt = -14) => {
  const arc = front => `<g ${turn(tilt, x, y)}>` + ln(`M${x - q * 1.7} ${y} A${q * 1.7} ${q * 0.36} 0 0 ${front ? 0 : 1} ${x + q * 1.7} ${y}`, front ? P[ring][1] : P[ring][2], q * 0.16) +
    (front ? ln(`M${x - q * 1.3} ${y + q * 0.2} Q${x - q * 0.8} ${y + q * 0.33} ${x - q * 0.2} ${y + q * 0.35}`, '#FFFFFF', q * 0.06, 'opacity=".75"') : '') + `</g>`;
  return (ring ? arc(false) : '') + el(x, y, q, q, K.ball(c)) +
    el(x + q * 0.3, y + q * 0.28, q * 0.2, q * 0.17, P[c][2], 'opacity=".45"') + el(x - q * 0.35, y + q * 0.42, q * 0.12, q * 0.1, P[c][2], 'opacity=".45"') + el(x + q * 0.42, y - q * 0.3, q * 0.13, q * 0.11, P[c][2], 'opacity=".4"') +
    gloss(x - q * 0.38, y - q * 0.45, q * 0.28, q * 0.13) + (ring ? arc(true) : '');
};

export const earth = (K, x, y, q) => el(x, y, q, q, K.ball('blue')) +
  G(x, y, q / 100, pa('M-62 -36 C-30 -74 14 -58 4 -30 C-4 -8 -18 -22 -28 0 C-44 26 -78 0 -62 -36Z', K.down('green')) + pa('M20 12 C44 -8 80 4 68 32 C54 66 26 62 28 42 C30 30 8 24 20 12Z', K.down('green'))) +
  gloss(x - q * 0.4, y - q * 0.45, q * 0.26, q * 0.12);

export const crater = (x, y, w, c) => el(x, y, w, w * 0.3, P[c][2], 'opacity=".75"') + el(x + w * 0.05, y + w * 0.07, w * 0.8, w * 0.2, P[c][1]) + ln(`M${x - w * 0.9} ${y + w * 0.12} Q${x} ${y + w * 0.42} ${x + w * 0.9} ${y + w * 0.12}`, P[c][0], w * 0.07);

export const rock = (K, x, y, k, c = 'stone') => G(x, y, k, shadow(K, 8, 0, 110, 14) +
  pa('M-86 -6 C-96 -56 -50 -96 0 -94 C52 -92 88 -52 84 -8 Q82 2 66 2 L-70 2 Q-84 2 -86 -6Z', K.ball(c)) + el(74, -20, 36, 28, K.ball(c)) + gloss(-34, -66, 22, 11));

export const coral = (K, x, y, k, c) => {
  const col = P[c][1], br = (d, w) => ln(d, col, w) + ln(d, P[c][0], w * 0.3, 'opacity=".7" transform="translate(-4 -2)"');
  return G(x, y, k, br('M0 0 C0 -40 -10 -70 -40 -106', 28) + br('M0 0 C4 -50 22 -90 50 -124', 28) + br('M-6 -48 C-34 -58 -62 -58 -80 -80', 22) + br('M14 -68 C42 -68 70 -78 82 -98', 22) + br('M0 -10 C0 -80 4 -114 0 -152', 26) +
    [[-40, -108, 18], [50, -126, 18], [-80, -82, 15], [82, -100, 15], [0, -154, 17]].map(([a, b, q]) => el(a, b, q, q, K.ball(c)) + el(a - q * 0.3, b - q * 0.35, q * 0.25, q * 0.18, '#FFFFFF', 'opacity=".8"')).join(''));
};

export const brain = (K, x, y, q, c) => el(x, y, q, q * 0.8, K.ball(c)) + [0.34, 0.62].map(f => ln(`M${r(x - q * f)} ${r(y + q * 0.2 * f)} Q${x} ${r(y - q * f - 6)} ${r(x + q * f)} ${r(y + q * 0.2 * f)}`, P[c][2], 7, 'opacity=".45"')).join('') + gloss(x - q * 0.45, y - q * 0.4, q * 0.24, q * 0.11);

export const kelp = (K, x, y, h, ph = 0) => {
  let d = `M${x} ${y}`;
  for (let i = 1; i <= 4; i++) d += ` Q${x + (i % 2 ? 28 : -28) + ph} ${r(y - h * (i - 0.5) / 4)} ${x + ph * 0.5} ${r(y - h * i / 4)}`;
  let s = ln(d, P.green[2], 24) + ln(d, P.green[1], 12, 'transform="translate(-3 0)"');
  for (let i = 1; i < 5; i++) { const yy = y - h * i / 5, xx = x + (i % 2 ? 34 : -34); s += el(xx, yy, 26, 12, K.ball('green'), turn(i % 2 ? -30 : 30, xx, yy)); }
  return s;
};

export const fish = (x, y, k, c = '#FFFFFF', op = 0.6) => `<g transform="translate(${x} ${y}) scale(${k})" opacity="${op}">` + el(-6, 0, 28, 17, c) + pa('M16 0 L36 -14 Q40 0 36 14 Z', c, `stroke="${c}" stroke-width="6" stroke-linejoin="round"`) + `</g>`;

export const bubble = (K, x, y, q) => el(x, y, q, q, K.rad('bub', [[0, '#FFFFFF', 0.08], [0.7, '#FFFFFF', 0.25], [0.93, '#FFFFFF', 0.85], [1, '#FFFFFF', 0]])) + el(x - q * 0.35, y - q * 0.35, q * 0.24, q * 0.19, '#FFFFFF');

export const palm = (K, x, y, k, flip = false) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})">` +
  ln('M0 0 C0 -120 20 -240 70 -340', P.brown[1], 34) + ln('M-6 -10 C-6 -120 14 -240 62 -334', P.brown[0], 9, 'opacity=".8"') +
  [[160, 190], [202, 170], [118, 165], [8, 190], [-34, 165], [64, 150]].map(([a, l]) => `<g ${turn(a, 70, -340)}>` + pa(`M70 -340 C${70 + l * 0.25} -396 ${70 + l * 0.75} -392 ${70 + l} -326 C${70 + l * 0.7} -332 ${70 + l * 0.3} -316 70 -340 Z`, K.ball('green')) + `</g>`).join('') +
  el(52, -322, 22, 21, K.ball('brown')) + el(90, -320, 22, 21, K.ball('brown')) + gloss(46, -350, 14, 7) + `</g>`;

export const dome = (K, x, y, q, c, door = 'yellow') => shadow(K, x + q * 0.08, y + 2, q * 1.25, q * 0.16) +
  pa(`M${x - q} ${y - 6} C${x - q} ${y - q * 1.34} ${x + q} ${y - q * 1.34} ${x + q} ${y - 6} Q${x + q} ${y} ${x + q - 10} ${y} L${x - q + 10} ${y} Q${x - q} ${y} ${x - q} ${y - 6}Z`, K.ball(c)) +
  rc(x - q * 1.04, y - q * 0.14, q * 2.08, q * 0.16, q * 0.08, K.down('white')) +
  rc(x - q * 0.7, y - q * 0.58, q * 0.44, q * 0.3, q * 0.13, K.down('glass'), `stroke="#FFFFFF" stroke-width="${r(q * 0.06)}"`) +
  rc(x + q * 0.14, y - q * 0.52, q * 0.42, q * 0.52, q * 0.2, K.down(door)) +
  rc(x - q * 0.025, y - q * 1.34, q * 0.05, q * 0.36, q * 0.025, '#FFFFFF') + el(x, y - q * 1.36, q * 0.09, q * 0.09, K.ball('red')) + gloss(x - q * 0.45, y - q * 0.72, q * 0.24, q * 0.11);

const rays = (K, list) => list.map(([x, o]) => pa(`M${x} 0 L${x + 120} 0 L${x + 450} 1000 L${x + 230} 1000 Z`, K.lin('ray' + x, [[0, '#FFFFFF', o], [1, '#FFFFFF', 0]]))).join('');

// ---------------- 낮 공통 ----------------
// sunOn=false: 이야기에서 해가 따로 나오는 배경(해가 둘이 되지 않게)
function daySky(K, decor, sunOn = true) {
  let s = sky(K, [[0, '#9ED8FF'], [0.45, '#CDEBFF'], [0.68, '#F6FCFF']]);
  if (decor) s += (sunOn ? sun(K, 300, 170) : '') + cloud(640, 150, 1.05) + cloud(1220, 115, 0.85) + cloud(1480, 270, 0.6) + cloud(100, 340, 0.55);
  return s;
}
const farHills = K =>
  full(K, 'M0 560 C150 450 340 450 500 540 C660 440 920 440 1080 530 C1220 450 1440 450 1600 520 L1600 1000 L0 1000 Z', 'far', '#D9F6E0', '#BDEBCB') +
  full(K, 'M0 640 C200 550 430 570 620 630 C800 560 1060 570 1220 630 C1370 570 1500 580 1600 610 L1600 1000 L0 1000 Z', 'mid', '#C6EFA2', '#A9E18A');
const meadow = (K, y) => full(K, `M0 ${y} C300 ${y - 18} 600 ${y - 8} 800 ${y} C1100 ${y + 10} 1300 ${y - 14} 1600 ${y} L1600 1000 L0 1000 Z`, 'meadow', '#C2EE96', '#86D45F');
const corners = K => bush(K, 40, 1012, 1.7) + bush(K, 1565, 1012, 1.6);
const flowers = (K, list, y = 950) => list.map(([x, c], i) => flower(K, x, y + (i % 2) * 14, c)).join('');
const PINK = '#FFAFC0', WHITE = '#FFFFFF', SUNNY = '#FFDD55';

// 흐린 빛 덮개: 맨 아래 120 에서 0 으로 (무대 아래를 바닥색으로 이을 때 색이 어긋나지 않게)
const shade = (K, tag, o) => rc(0, 0, 1600, 1000, 0, K.lin(tag, [[0, '#5E6A9E', o], [0.88, '#5E6A9E', o], [1, '#5E6A9E', 0]]), 'data-shade="1"');

// ================= 장면 =================
// 열린 보물 상자 (island 의 닫힌 상자와 같은 자리·폭, 바닥 y 672): 뒤로 젖힌 뚜껑, 빛, 넘치는 별·동전
function openChest(K) {
  const coin = (x, y, q) => el(x, y + 4, q, q * 0.82, P.yellow[2]) + el(x, y, q, q * 0.82, K.ball('yellow')) + el(x - q * 0.34, y - q * 0.3, q * 0.26, q * 0.16, '#FFFFFF', 'opacity=".85"');
  let s = el(800, 560, 250, 180, K.rad('goldglow', [[0.15, '#FFF3B0', 1], [0.6, '#FFF3B0', 0.6], [1, '#FFF3B0', 0]]));
  [[-52, 17], [-26, 20], [0, 22], [26, 20], [52, 17]].forEach(([a, w]) => { s += pa(`M800 580 L${800 + a * 4.6 - w} ${424 + Math.abs(a)} L${800 + a * 4.6 + w} ${424 + Math.abs(a)} Z`, '#FFF3B0', 'opacity=".55"'); });
  // 뚜껑 (뒤로 젖혀 안쪽이 보임)
  s += pa('M700 592 L686 510 C686 452 914 452 914 510 L900 592 Z', K.ball('brown'));
  s += pa('M716 588 L706 516 C710 480 890 480 894 516 L884 588 Z', P.brown[2]);
  s += rc(728, 470, 24, 122, 11, K.down('yellow'), turn(-3, 740, 540)) + rc(848, 470, 24, 122, 11, K.down('yellow'), turn(3, 860, 540));
  // 넘치는 보물
  s += el(800, 590, 100, 34, K.down('yellow'));
  [[722, 586, 19], [752, 570, 21], [848, 568, 21], [880, 586, 19], [784, 562, 20], [820, 558, 20]].forEach(a => { s += coin(...a); });
  s += star5(K, 800, 530, 40) + star5(K, 744, 548, 24, 'orange') + star5(K, 858, 542, 26);
  [[780, 590, 18], [830, 588, 18]].forEach(a => { s += coin(...a); });
  // 몸통
  s += rc(696, 596, 208, 76, 24, K.down('brown'));
  s += rc(694, 590, 212, 22, 11, K.down('yellow')) + rc(726, 596, 24, 76, 11, K.down('yellow')) + rc(850, 596, 24, 76, 11, K.down('yellow'));
  s += rc(774, 592, 52, 46, 17, K.ball('yellow')) + el(800, 608, 8, 8, P.brown[2]) + rc(796, 610, 8, 17, 4, P.brown[2]);
  // 흘러내린 동전·별, 반짝임
  s += coin(668, 668, 17) + coin(700, 678, 16) + coin(924, 670, 17) + star5(K, 640, 656, 20) + star5(K, 954, 650, 22, 'orange');
  [[648, 500, 17], [960, 522, 14], [716, 440, 11], [900, 432, 13]].forEach(([x, y, q]) => { s += pa(`M${x} ${y - q} Q${x} ${y} ${x + q} ${y} Q${x} ${y} ${x} ${y + q} Q${x} ${y} ${x - q} ${y} Q${x} ${y} ${x} ${y - q}Z`, '#FFFFFF'); });
  return s;
}

// 잔잔한 연못: 모래빛 둔덕 + 물 + 잔물결 + 연잎·조약돌·풀 (가운데 (760, 872), 물 y 804~940)
function pondArt(K) {
  const shape = 'M424 874 C424 826 560 802 750 804 C960 800 1096 830 1096 872 C1096 918 952 942 752 940 C552 944 424 918 424 874Z';
  let s = pa(shape, K.down('sand'), `stroke="${P.sand[1]}" stroke-width="34" stroke-linejoin="round"`);
  s += pa(shape, K.lin('pond', [[0, '#B5DAF7'], [0.35, '#8CCBFF'], [1, '#57A5F8']]));
  s += ln('M462 850 C530 816 640 814 750 816', '#FFFFFF', 7, 'opacity=".7"');
  [[520, 884], [690, 838], [886, 900], [960, 852], [700, 912]].forEach(([x, y]) => s += ln(`M${x} ${y} q22 -9 44 0 t44 0`, '#FFFFFF', 5, 'opacity=".65"'));
  const pad = (x, y, k) => G(x, y, k, pa('M0 0 L40 -8 C34 -22 -34 -24 -42 -4 C-46 16 30 20 42 4Z', K.down('green')) + el(-18, -7, 11, 3.6, '#FFFFFF', 'opacity=".55"'));
  const bloom = (x, y) => [-24, 0, 24].map(a => el(x + a * 0.5, y - (a ? 6 : 11), 8, 14, K.ball('pink'), turn(a * 1.4, x + a * 0.5, y - 6))).join('') + el(x, y, 8, 5, K.ball('yellow'));
  s += pad(504, 910, 0.9) + pad(1020, 892, 1) + bloom(1012, 886) + pad(948, 918, 0.6);
  const reed = (x, y, q) => [-14, 0, 14].map((a, i) => ln(`M${x + a * 0.5} ${y} q${a * 0.3} ${-30 * q} ${a} ${-(i === 1 ? 62 : 44) * q}`, P.green[2], 8)).join('');
  s += reed(424, 850, 1) + reed(1100, 850, 0.9);
  [[446, 924, 24], [600, 950, 18], [890, 952, 22], [1078, 924, 26]].forEach(([x, y, w]) => s += el(x, y, w, w * 0.6, K.ball('stone')) + gloss(x - w * 0.35, y - w * 0.25, w * 0.3, w * 0.14));
  return s;
}

const DRAW = {
  'town-road'(K, D) {
    let s = daySky(K, D) + farHills(K);
    // 큰 언덕 + 꼭대기로 오르는 길
    s += full(K, 'M0 720 C260 700 520 650 760 570 C960 500 1100 370 1300 340 C1440 320 1540 350 1600 370 L1600 860 L0 860 Z', 'big', '#C6EFA2', '#8FD669');
    const road = 'M900 800 C1000 760 1180 740 1220 680 C1260 620 1080 600 1100 540 C1120 480 1270 440 1336 376 L1372 380 C1326 444 1190 492 1178 544 C1166 600 1352 622 1322 690 C1292 760 1120 790 1090 800 Z';
    s += pa(road, grad(K, 'hroad', '#C9C9E6', '#B4B4D4'), 'stroke="#FFFFFF" stroke-width="8" stroke-linejoin="round"');
    s += ln('M995 790 C1100 760 1250 730 1270 684 C1290 630 1116 610 1140 542 C1158 494 1280 450 1350 384', '#FFFFFF', 6, 'stroke-dasharray="24 26"');
    s += house(K, 1365, 356, 0.42, '#FFF4C9', 'red') + house(K, 1490, 374, 0.38, '#E2F1FF', 'orange') + tree(K, 1270, 356, 0.44) + tree(K, 1570, 392, 0.48);
    s += house(K, 930, 572, 0.5, '#FFE3EA', 'blue') + tree(K, 1060, 532, 0.55) + pine(K, 862, 612, 0.55) + tree(K, 1420, 560, 0.55) + bush(K, 760, 600, 0.55);
    s += house(K, 290, 720, 0.82, '#FFF0D8', 'red') + tree(K, 530, 716, 0.85) + tree(K, 100, 724, 0.95) + bush(K, 660, 724, 0.6);
    s += flowers(K, [[860, PINK], [1440, SUNNY]], 660) + fence(K, 0, 430, 778, 46) + fence(K, 1330, 1600, 778, 46);
    // 언덕 표지판
    s += shadow(K, 1010, 790, 40, 8) + rc(998, 640, 24, 150, 12, K.down('dark'));
    s += rc(964, 572, 92, 92, 24, K.down('yellow'), turn(45, 1010, 618)) + pa('M970 638 Q986 604 1010 602 Q1034 604 1050 638 Q1010 648 970 638Z', K.down('green')) + gloss(988, 590, 15, 7);
    // 앞 도로
    s += rc(0, 776, 1600, 28, 0, grad(K, 'walk1', '#FFF8EA', '#F6E6CC')) + rc(0, 802, 1600, 126, 0, grad(K, 'road', '#B4B4D4', '#C6C6E2'));
    for (let x = 40; x < 1600; x += 200) s += rc(x, 856, 100, 14, 7, '#FFFFFF', 'opacity=".95"');
    s += rc(0, 924, 1600, 20, 10, grad(K, 'curb', '#FFFFFF', '#E6DDF0'));
    s += full(K, 'M0 946 C220 930 420 944 800 938 C1180 932 1400 926 1600 942 L1600 1000 L0 1000 Z', 'lawn', '#B5EA88', '#83D05E');
    s += flowers(K, [[260, PINK], [420, WHITE], [1180, WHITE], [1320, PINK]], 968) + corners(K) + lamp(K, 420, 800);
    return s;
  },

  beach(K, D, wide = false) {
    let s = daySky(K, D, false);
    s += full(K, 'M1220 552 C1260 500 1350 494 1420 552 Z', 'isl', '#D9F6E0', '#BDEBCB') + full(K, 'M180 552 C220 520 290 518 340 552 Z', 'isl2', '#D9F6E0', '#BDEBCB');
    // 바다
    s += rc(0, 548, 1600, wide ? 452 : 260, 0, K.lin('sea', [[0, '#9BEAE6'], [0.4, '#6FD8E4'], [1, '#4FBCEC']])) + rc(0, 546, 1600, 8, 4, '#FFFFFF', 'opacity=".7"');
    // 먼 등대 (x 1040) + 돛단배
    s += pa('M1006 554 Q1040 518 1096 554 Z', K.down('sand'));
    s += rc(1022, 418, 44, 126, 20, K.down('white'), 'stroke="#D9D3F0" stroke-width="1.4"') + rc(1022, 448, 44, 22, 4, K.down('red')) + rc(1022, 494, 44, 22, 4, K.down('red')) +
      rc(1016, 394, 56, 34, 14, K.down('yellow')) + pa('M1010 398 Q1044 354 1078 398 Z', K.down('red')) + gloss(1030, 383, 9, 5);
    // 돛단배는 먼 오른쪽에 작게 (가운데·왼쪽의 주인공 뒤에 겹치지 않게)
    s += `<g transform="translate(1290 552) scale(.6) translate(-516 -562)">` + (pa('M460 532 L572 532 Q564 562 540 562 L488 562 Q468 562 460 532Z', K.down('red')) + pa('M516 524 L516 450 Q566 490 564 524 Z', K.down('white')) + pa('M506 524 L506 470 Q472 500 470 524 Z', K.down('yellow'))) + '</g>';
    const wave = (x, y, w) => ln(`M${x} ${y} q${w / 4} -14 ${w / 2} 0 t${w / 2} 0`, '#FFFFFF', 8, 'opacity=".75"');
    s += wave(620, 600, 90) + wave(1340, 596, 90) + wave(840, 670, 120) + wave(120, 690, 120) + wave(1180, 716, 120) + wave(600, 740, 130);
    if (wide) {
      // 넓은 바다: 물이 아래 끝까지(가운데), 모래는 아래 두 귀퉁이. 맨 아래 전폭 면이 바다라 무대의 남는 아래도 물색
      s += wave(470, 850, 120) + wave(960, 880, 130) + wave(690, 950, 120);
      const L = 'M0 800 C140 806 250 850 320 904 C372 946 300 968 190 966 C110 964 50 958 0 964', R = 'M1600 796 C1460 804 1350 848 1280 904 C1228 946 1300 968 1410 966 C1490 964 1550 958 1600 964';
      s += pa(L + ' Z', K.lin('sand', [[0, '#FFF0C4'], [1, '#FFD995']])) + pa(R + ' Z', K.lin('sand', [[0, '#FFF0C4'], [1, '#FFD995']]));
      s += ln(L, '#FFFFFF', 16) + ln(R, '#FFFFFF', 16);
    } else {
    // 물가
      s += pa('M0 778 C260 756 520 770 800 782 C1080 796 1340 768 1600 776 L1600 1000 L0 1000 Z', '#F4D398');
      s += ln('M0 778 C260 756 520 770 800 782 C1080 796 1340 768 1600 776', '#FFFFFF', 18);
      s += full(K, 'M0 810 C300 794 600 800 800 808 C1000 818 1300 798 1600 806 L1600 1000 L0 1000 Z', 'sand', '#FFF0C4', '#FFD995');
      seed = 3; for (let i = 0; i < 40; i++) s += el(rnd() * 1600, 830 + rnd() * 160, 4, 2.6, '#F2C77E', 'opacity=".7"');
    }
    // 파라솔 + 돗자리 + 비치볼 (왼쪽 끝에 작게: 주인공 뒤를 비워 둠)
    s += `<g transform="translate(${wide ? '6 946' : '40 910'}) scale(${wide ? 0.48 : 0.66}) translate(-100 -910)">`;
    s += shadow(K, 270, 912, 170, 20) + pa('M130 880 L380 872 Q408 910 392 914 L130 922 Q108 918 130 880Z', K.down('blue')) + ln('M180 884 L164 914 M260 880 L250 912 M340 878 L338 908', '#FFFFFF', 14);
    s += rc(252, 690, 18, 205, 9, K.down('white'), 'stroke="#D9D3F0" stroke-width="1.4"');
    const um = [['red', 'M100 720 C110 650 170 600 250 590 C200 620 176 660 172 718 Q136 694 100 720Z'], ['white', 'M172 718 C176 660 200 620 250 590 C244 620 240 660 244 718 Q208 694 172 718Z'],
      ['red', 'M244 718 C240 660 244 620 250 590 C282 620 312 662 316 718 Q280 694 244 718Z'], ['white', 'M316 718 C312 662 282 620 250 590 C340 602 400 654 408 720 Q362 694 316 718Z']];
    s += um.map(([c, d]) => pa(d, K.down(c))).join('') + el(252, 588, 15, 13, K.ball('yellow')) + gloss(166, 646, 30, 13, -38);
    // 비치볼
    s += shadow(K, 462, 902, 46, 8) + el(462, 866, 38, 38, K.ball('white')) + pa('M462 828 Q438 866 462 904 Q408 896 426 848 Q440 830 462 828Z', K.down('red')) + pa('M462 828 Q486 866 462 904 Q514 896 498 848 Q484 830 462 828Z', K.down('blue')) + el(462, 832, 9, 7, K.ball('yellow')) + gloss(448, 846, 12, 6);
    s += `</g>`;
    // 모래성 + 양동이 (오른쪽)
    if (wide) s += `<g transform="translate(1590 942) scale(.64) translate(-1540 -900)">`;
    s += shadow(K, 1310, 894, 170, 20);
    s += rc(1200, 790, 220, 102, 30, K.down('sand'));
    for (let x = 1216; x < 1410; x += 46) s += rc(x, 768, 30, 40, 13, K.down('sand'));
    s += rc(1232, 704, 156, 98, 26, K.down('sand')) + rc(1262, 624, 96, 96, 28, K.down('sand')) + rc(1288, 738, 44, 66, 22, P.sand[2]);
    s += rc(1305, 558, 10, 76, 5, K.down('brown')) + pa('M1315 560 L1356 574 Q1362 578 1356 582 L1315 594 Z', K.down('red')) + gloss(1288, 648, 18, 9);
    s += rc(1462, 838, 66, 62, 20, K.down('green')) + el(1495, 840, 34, 10, P.green[2]) + ln('M1468 838 Q1495 790 1522 838', P.yellow[1], 8);
    if (wide) s += `</g>`;
    if (D && !wide) s += star5(K, 320, 960, 32, 'orange', 0.72) + star5(K, 1440, 946, 28, 'rose', 0.72);
    const shell = (x, y, c) => pa(`M${x - 24} ${y} C${x - 30} ${y - 34} ${x + 30} ${y - 34} ${x + 24} ${y} Q${x} ${y + 10} ${x - 24} ${y}Z`, K.ball(c)) + ln(`M${x} ${y} L${x} ${y - 22} M${x - 10} ${y} L${x - 16} ${y - 16} M${x + 10} ${y} L${x + 16} ${y - 16}`, '#FFFFFF', 4, 'opacity=".7"');
    if (wide) s += shell(232, 946, 'rose') + shell(1340, 942, 'cream');
    else s += shell(430, 972, 'pink') + shell(1180, 970, 'cream') + shell(160, 954, 'rose');
    // 모서리 야자수
    s += palm(K, 1610, 920, 1.15, true);
    return s;
  },

  // 넓은 바다: beach 와 같은 수평선(548), 모래는 아래 귀퉁이만 (세로 화면 파도 찾기용)
  'beach-wide'(K, D) { return DRAW.beach(K, D, true); },

  'under-sea'(K, D) {
    let s = sky(K, [[0, '#D9FBF8'], [0.35, '#9FEAEA'], [0.75, '#6FD0E6'], [1, '#55B4E6']]);
    s += el(330, -40, 560, 220, K.rad('surf', [[0, '#FFFFFF', 0.85], [1, '#FFFFFF', 0]])) + rays(K, [[150, 0.4], [420, 0.28], [900, 0.2], [1200, 0.14]]);
    s += full(K, 'M0 690 C100 590 240 580 330 650 C400 600 500 610 560 690 L600 800 L0 800 Z', 'hl', '#8FD9E4', '#72C6DE') + full(K, 'M1000 690 C1100 590 1260 570 1340 640 C1420 590 1540 600 1600 640 L1600 800 L960 800 Z', 'hr', '#8FD9E4', '#72C6DE');
    for (let i = 0; i < 6; i++) s += fish(1110 + (i % 3) * 66 + (i > 2 ? 30 : 0), 290 + (i > 2 ? 52 : 0), 0.9, '#FFFFFF', 0.75);
    for (let i = 0; i < 4; i++) s += fish(250 + i * 58, 420 + (i % 2) * 34, 0.7, '#FFFFFF', 0.6);
    s += full(K, 'M0 792 C300 762 600 756 800 772 C1000 788 1300 762 1600 778 L1600 1000 L0 1000 Z', 'sand', '#FFF0C4', '#FFD995');
    seed = 5; for (let i = 0; i < 30; i++) s += el(rnd() * 1600, 810 + rnd() * 180, 4, 2.6, '#F2C77E', 'opacity=".7"');
    [[200, 900], [700, 945], [1300, 914]].forEach(([x, y]) => s += ln(`M${x - 90} ${y} q45 -14 90 0 t90 0`, '#F2C77E', 7, 'opacity=".55"'));
    // 주제 표지: 산호 아치 + 큰 조개
    const arch = 'M650 782 C630 640 700 556 800 556 C900 556 970 640 950 782';
    s += ln(arch, P.rose[2], 62) + ln(arch, P.rose[1], 46, 'transform="translate(-3 -3)"') + ln('M668 648 C692 588 742 564 792 562', '#FFFFFF', 12, 'opacity=".75"');
    [[652, 706], [690, 612], [860, 572], [938, 640], [952, 738]].forEach(([x, y]) => s += el(x, y, 20, 18, K.ball('rose')) + el(x - 6, y - 6, 6, 4, '#FFFFFF', 'opacity=".85"'));
    s += shadow(K, 800, 788, 140, 16) + pa('M694 776 C690 724 740 690 800 690 C860 690 910 724 906 776 Q906 790 888 790 L712 790 Q694 790 694 776Z', K.ball('cream'));
    for (let i = 1; i < 6; i++) { const a = Math.PI * (1 - i / 6); s += ln(`M800 778 L${r(800 + Math.cos(a) * 92)} ${r(778 - Math.sin(a) * 74)}`, P.pink[1], 8, 'opacity=".65"'); }
    s += el(800, 764, 26, 24, K.ball('white')) + gloss(791, 753, 8, 5);
    s += kelp(K, 110, 850, 470, 6) + kelp(K, 205, 840, 340, -8) + kelp(K, 1480, 850, 490, -6) + kelp(K, 1550, 840, 330, 8);
    s += coral(K, 330, 830, 1.15, 'orange') + coral(K, 1260, 826, 1.1, 'yellow') + brain(K, 456, 812, 56, 'violet') + brain(K, 1144, 814, 56, 'aqua');
    s += rock(K, 230, 842, 0.6) + rock(K, 1380, 838, 0.55);
    s += coral(K, 40, 1012, 1.7, 'pink') + coral(K, 1560, 1012, 1.6, 'red');
    if (D) s += star5(K, 340, 946, 34, 'yellow', 0.75) + star5(K, 1270, 958, 30, 'orange', 0.75);
    [[520, 300, 24], [556, 236, 15], [534, 182, 10], [1074, 470, 20], [1104, 404, 13], [1350, 190, 18], [830, 470, 14], [850, 420, 9], [250, 560, 13]].forEach(a => s += bubble(K, ...a));
    return s;
  },

  'launch-pad'(K, D) {
    let s = sky(K, [[0, '#6F74DC'], [0.42, '#A595F0'], [0.68, '#E3C3F6'], [0.82, '#FFDCC4']]) + twinkles(K, 46, 1600, 420, 7);
    if (D) s += planet(K, 1440, 180, 88, 'rose', 'cream') + planet(K, 330, 210, 66, 'aqua') + planet(K, 760, 120, 30, 'yellow');
    s += full(K, 'M0 680 C240 580 460 600 640 660 C820 580 1100 580 1300 650 C1420 610 1520 630 1600 650 L1600 900 L0 900 Z', 'ph', '#C9B8FA', '#A993EA');
    s += dome(K, 230, 668, 72, 'white', 'blue') + dome(K, 360, 678, 46, 'rose', 'white') + dome(K, 1430, 652, 62, 'white', 'orange');
    s += rc(1518, 560, 14, 96, 7, K.down('white')) + pa('M1480 566 Q1486 524 1566 532 Q1552 574 1480 566Z', K.ball('white')) + el(1522, 546, 9, 9, K.ball('red'));
    s += full(K, 'M0 790 C300 750 600 742 800 752 C1000 762 1300 744 1600 766 L1600 1000 L0 1000 Z', 'moon', '#E8E0FF', '#B4A3EE');
    s += crater(170, 900, 84, 'moon') + crater(1420, 930, 104, 'moon') + crater(360, 978, 52, 'moon');
    // 발사 탑 (x 970~1110)
    s += shadow(K, 1040, 842, 110, 12) + rc(980, 236, 28, 604, 14, K.down('white')) + rc(1072, 236, 28, 604, 14, K.down('white'));
    for (let y = 270; y < 800; y += 66) s += ln(`M1006 ${y} L1074 ${y + 56} M1074 ${y} L1006 ${y + 56}`, '#DCD5FB', 10) + rc(994, y - 7, 92, 14, 7, K.down('white'));
    for (let y = 300; y < 800; y += 132) s += rc(980, y, 28, 30, 9, K.down('red')) + rc(1072, y, 28, 30, 9, K.down('red'));
    s += rc(966, 206, 148, 40, 20, K.down('red')) + el(1040, 196, 46, 40, K.rad('tl', [[0.2, '#FFF3B0', 0.8], [1, '#FFF3B0', 0]])) + el(1040, 196, 18, 16, K.ball('yellow')) + gloss(990, 218, 18, 7);
    s += rc(866, 430, 128, 26, 13, K.down('yellow')) + rc(894, 610, 102, 26, 13, K.down('yellow'));
    // 발사대 (윗판 y 840)
    s += shadow(K, 800, 908, 390, 40);
    s += pa('M480 840 L480 882 C480 924 1120 924 1120 882 L1120 840 Z', K.down('lilac'));
    for (let i = 0; i < 9; i++) { const x = 516 + i * 71; s += rc(x - 14, 884 + Math.sin(Math.PI * (i + 0.5) / 9) * 14 - 14, 28, 26, 11, K.down('yellow')); }
    s += el(800, 840, 320, 48, grad(K, 'padtop', '#FFFFFF', '#DCD5FB')) + el(800, 840, 232, 32, 'none', `stroke="${P.yellow[1]}" stroke-width="10"`) + el(800, 840, 130, 18, K.rad('pg', [[0, '#FFF3B0', 0.9], [1, '#FFF3B0', 0]]));
    [[520, 848], [640, 876], [800, 884], [960, 876], [1080, 848]].forEach(([x, y]) => s += el(x, y, 11, 8, K.ball('aqua')));
    s += rock(K, 60, 1012, 1.3, 'lilac') + rock(K, 1560, 1014, 1.2, 'lilac');
    return s;
  },

  space(K, D) {
    let s = sky(K, [[0, '#5258C4'], [0.45, '#7B70DE'], [0.8, '#B7A0F2']]);
    s += el(1100, 300, 560, 200, K.rad('neb', [[0, '#F0C8FF', 0.5], [1, '#F0C8FF', 0]]), turn(-18, 1100, 300)) + el(380, 480, 440, 160, K.rad('neb2', [[0, '#9CEBFF', 0.4], [1, '#9CEBFF', 0]]), turn(10, 380, 480));
    s += twinkles(K, 90, 1600, 740, 11);
    s += ln('M384 122 L556 198', K.lin('shoot', [[0, '#FFFFFF', 0], [1, '#FFFFFF', 0.95]], 1, 0), 9) + el(560, 200, 11, 11, '#FFFBEA');
    if (D) s += planet(K, 900, 300, 130, 'rose', 'cream') + earth(K, 290, 240, 74) + planet(K, 1390, 510, 46, 'yellow') + planet(K, 1320, 150, 30, 'aqua');
    s += full(K, 'M0 750 C200 690 380 690 520 732 C700 680 900 680 1060 722 C1240 680 1440 690 1600 722 L1600 900 L0 900 Z', 'mh', '#A897EE', '#8E7FDC');
    s += full(K, 'M0 800 C300 760 600 752 800 762 C1000 772 1300 752 1600 776 L1600 1000 L0 1000 Z', 'moon', '#E8E0FF', '#B4A3EE');
    s += crater(220, 900, 94, 'moon') + crater(1380, 920, 112, 'moon') + crater(1200, 822, 48, 'moon') + crater(420, 822, 42, 'moon') + crater(760, 980, 62, 'moon') + crater(1000, 958, 42, 'moon');
    // 깃발
    s += shadow(K, 1040, 822, 40, 8) + rc(1033, 650, 14, 170, 7, K.down('white')) + el(1040, 650, 12, 12, K.ball('yellow'));
    s += pa('M1047 664 C1080 650 1106 684 1142 670 Q1148 668 1148 676 L1148 722 C1110 740 1082 706 1047 722 Z', K.down('orange')) + el(1094, 695, 15, 15, K.ball('white'));
    s += rock(K, 420, 800, 0.36, 'lilac') + rock(K, 1300, 792, 0.42, 'lilac') + rock(K, 150, 806, 0.55, 'lilac');
    s += rock(K, 70, 1012, 1.3, 'lilac') + rock(K, 1550, 1014, 1.2, 'lilac') + rock(K, 300, 996, 0.5, 'lilac');
    return s;
  },

  farm(K, D) {
    let s = daySky(K, D, false) + farHills(K);
    s += full(K, 'M0 700 C300 660 700 650 1000 668 C1300 688 1500 668 1600 680 L1600 800 L0 800 Z', 'field', '#FFEA9A', '#F4D46C');
    for (let i = 0; i < 8; i++) s += ln(`M${i * 220 + 20} 698 Q${i * 220 + 70} 724 ${i * 220 + 130} 750`, '#EDC456', 10, 'opacity=".55"');
    // 풍차
    s += shadow(K, 270, 716, 56, 10) + pa('M240 712 L250 526 Q270 510 290 526 L300 712 Q270 724 240 712Z', K.down('cream')) + pa('M240 532 Q270 468 300 532 Z', K.down('red'));
    s += [20, 110, 200, 290].map(a => `<g ${turn(a, 270, 520)}>` + rc(266, 418, 8, 104, 4, K.down('brown')) + rc(272, 420, 34, 78, 13, K.down('white'), 'stroke="#D9D3F0" stroke-width="1.4"') + `</g>`).join('') + el(270, 520, 15, 15, K.ball('red'));
    s += meadow(K, 752);
    // 헛간 + 사일로
    s += shadow(K, 990, 786, 190, 20);
    s += rc(866, 620, 248, 164, 30, K.down('red'));
    s += pa('M838 636 Q830 622 846 612 L892 534 Q900 522 914 518 L990 496 L1066 518 Q1080 522 1088 534 L1134 612 Q1150 622 1142 636 Q1134 646 1118 642 L862 642 Q846 646 838 636Z', K.down('violet'));
    s += ln('M862 606 L900 544 L984 512', '#FFFFFF', 12, 'opacity=".6"');
    s += el(990, 576, 32, 32, K.down('glass'), 'stroke="#FFFFFF" stroke-width="10"');
    s += rc(936, 678, 108, 108, 26, K.down('white')) + rc(948, 690, 84, 96, 18, K.down('orange')) + ln('M958 700 L1022 776 M1022 700 L958 776', '#FFFFFF', 9);
    s += rc(1176, 530, 94, 254, 30, K.down('blue')) + pa('M1176 552 C1176 484 1270 484 1270 552 Z', K.ball('red')) + [596, 650, 704].map(y => rc(1176, y, 94, 9, 4, '#FFFFFF', 'opacity=".55"')).join('') + gloss(1200, 522, 15, 8);
    s += tree(K, 600, 770, 0.9) + tree(K, 1400, 776, 0.85) + pine(K, 1510, 774, 0.85);
    s += fence(K, 0, 520, 822) + fence(K, 1300, 1600, 822);
    const hay = (x, y, k) => G(x, y, k, shadow(K, 0, 2, 84, 11) + rc(-64, -74, 128, 76, 34, K.down('yellow')) + [-30, 0, 30].map(a => rc(a - 3, -66, 6, 62, 3, P.yellow[2], 'opacity=".45"')).join('') + gloss(-34, -56, 16, 8));
    s += hay(360, 866, 0.9) + hay(1300, 876, 1);
    s += flowers(K, [[220, PINK], [480, WHITE], [1120, WHITE], [1440, PINK]]) + corners(K);
    return s;
  },

  // 흐린 농장: farm 과 같은 배치·바닥선. 흐린 하늘(해 없음) + 회색 구름. 비는 'farm-rain' 만
  'farm-cloudy'(K, D) {
    // 하늘 그라데이션 'sky' 를 흐린 색으로 먼저 정의해 두면 farm 의 하늘이 이 색을 씀 (K.lin 은 첫 정의 우선)
    sky(K, [[0, '#A9BEE3'], [0.45, '#CBD9EF'], [0.68, '#EDF1F8']]);
    let s = DRAW.farm(K, false);
    const grey = (x, y, k) => G(x, y, k, pa('M-130 40 C-168 40 -176 -14 -130 -22 C-134 -68 -70 -88 -42 -56 C-24 -112 74 -108 84 -46 C130 -62 170 -16 140 16 C160 30 140 40 118 40 Z', K.lin('gc', [[0, '#E6E9F6'], [0.6, '#C2C7E0'], [1, '#A3A9CC']])) + gloss(-40, -62, 24, 9, -22, 0.6));
    const sk = D ? grey(230, 150, 1.25) + grey(640, 110, 1.05) + grey(1060, 180, 1.15) + grey(1440, 120, 1.2) + grey(860, 300, 0.6) + grey(90, 320, 0.7) : '';
    // 구름은 하늘 바로 뒤에 (언덕보다 뒤)
    const skyRect = sky(K, [[0, '#8E9CC4'], [1, '#DCE3F0']]);
    s = s.replace(skyRect, skyRect + sk);
    // 전체에 아주 옅은 흐린 빛 (비 배경보다 밝게: 아직 비 오기 전)
    return s + shade(K, 'dim', 0.07);
  },

  // 비 오는 농장: 흐린 농장 + 짙은 빛 + 빗줄기 + 웅덩이
  'farm-rain'(K, D) {
    // 하늘 'sky' 를 더 짙게 먼저 정의 (K.lin 은 첫 정의 우선)
    sky(K, [[0, '#8E9CC4'], [0.45, '#B4C0DC'], [0.68, '#DCE3F0']]);
    let s = DRAW['farm-cloudy'](K, D).replace(/<rect [^>]*data-shade[^>]*\/>$/, '');
    // 전체에 옅은 흐린 빛 + 빗줄기 (시드 고정)
    s += shade(K, 'dimr', 0.12);
    let drops = '';
    seed = 11; for (let i = 0; i < 130; i++) { const x = rnd() * 1660, y = rnd() * 950, l = 26 + rnd() * 26; drops += `M${r(x)} ${r(y)}l${r(-l * 0.22)} ${r(l)}`; }
    s += ln(drops, '#FFFFFF', 4.5, 'opacity=".55"');
    // 물웅덩이
    s += [[640, 950, 92], [960, 935, 76], [800, 988, 60]].map(([x, y, w]) => el(x, y, w, w * 0.16, '#CFE4FA', 'opacity=".85"') + el(x, y, w * 0.45, w * 0.07, 'none', 'stroke="#FFFFFF" stroke-width="3" opacity=".8"')).join('');
    return s;
  },

  market(K, D) {
    let s = daySky(K, D) + farHills(K);
    s += house(K, 70, 712, 0.72, '#FFF4C9', 'blue') + house(K, 540, 712, 0.55, '#E2F1FF', 'orange') + house(K, 1080, 712, 0.55, '#FFF0D8', 'blue') + house(K, 1540, 712, 0.72, '#FFE3EA', 'red');
    s += full(K, 'M0 708 L1600 708 L1600 1000 L0 1000 Z', 'plaza', '#FFF3DD', '#FBDDB0');
    seed = 9; for (let i = 0; i < 60; i++) s += el(rnd() * 1600, 730 + rnd() * 260, 26, 10, '#F4CF9C', 'opacity=".4"');
    // 깃발 줄
    const cols = ['red', 'yellow', 'green', 'blue', 'pink'];
    for (const [x0, x1] of [[0, 800], [800, 1600]]) {
      s += ln(`M${x0} 300 Q${(x0 + x1) / 2} 420 ${x1} 300`, P.dark[0], 5);
      for (let i = 1; i < 12; i++) { const t = i / 12, x = x0 + (x1 - x0) * t, y = 300 + 240 * t * (1 - t); s += pa(`M${r(x - 17)} ${r(y)} L${r(x + 17)} ${r(y)} L${r(x + 3)} ${r(y + 32)} Q${r(x)} ${r(y + 38)} ${r(x - 3)} ${r(y + 32)}Z`, K.down(cols[i % 5])); }
    }
    const stall = (x, c, fruit) => {
      let t = shadow(K, x + 150, 788, 190, 18);
      t += rc(x + 14, 470, 20, 314, 10, K.down('brown')) + rc(x + 266, 470, 20, 314, 10, K.down('brown')) + rc(x + 26, 560, 248, 130, 24, K.down('cream'));
      for (let i = 0; i < 6; i++) { const a = x - 18 + i * 56, col = i % 2 ? 'white' : c; t += pa(`M${a} 468 L${a + 56} 468 L${a + 56} 540 Q${a + 56} 574 ${a + 28} 574 Q${a} 574 ${a} 540Z`, K.down(col)); }
      t += rc(x - 24, 448, 348, 34, 17, K.down(c)) + ln(`M${x - 4} 460 L${x + 130} 460`, '#FFFFFF', 8, 'opacity=".65"');
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const fx = x + 42 + i * 54, fy = 682 - j * 28 + (i % 2) * 5; t += el(fx, fy, 23, 22, K.ball(fruit[(i + j) % fruit.length])) + el(fx - 7, fy - 8, 7, 4, '#FFFFFF', 'opacity=".75"'); }
      t += rc(x, 694, 300, 94, 26, K.down('orange')) + rc(x + 18, 710, 264, 12, 6, '#FFFFFF', 'opacity=".4"');
      return t;
    };
    s += stall(130, 'blue', ['yellow', 'green']) + stall(650, 'red', ['red', 'orange', 'yellow']) + stall(1170, 'green', ['pink', 'violet']);
    const crate = (x, c) => shadow(K, x + 62, 932, 86, 10) + [0, 1, 2, 3].map(i => el(x + 19 + i * 29, 864, 18, 17, K.ball(c)) + el(x + 13 + i * 29, 858, 5, 3, '#FFFFFF', 'opacity=".8"')).join('') + rc(x, 870, 124, 62, 20, K.down('brown')) + rc(x + 14, 894, 96, 9, 4, '#FFFFFF', 'opacity=".3"');
    s += crate(80, 'red') + crate(1400, 'orange');
    return s;
  },

  // pond=true → 'park-pond': 같은 구도, 길·돗자리 자리에 잔잔한 연못 (물 y 800~944, sceneWater)
  park(K, D, pond) {
    let s = daySky(K, D) + farHills(K);
    s += tree(K, 100, 730, 0.8) + pine(K, 230, 732, 0.7) + tree(K, 1480, 726, 0.8) + tree(K, 1010, 724, 0.6) + pine(K, 920, 724, 0.45);
    s += meadow(K, 740);
    if (!pond) s += full(K, 'M560 740 C620 780 520 820 640 860 C760 900 1000 890 1150 928 C1230 950 1210 978 1130 974 C960 962 760 940 620 900 C460 860 540 790 500 740 Z', 'path', '#FFF6E2', '#FBE0B4');
    // 그네 (왼쪽, x ≤ 510. 연못 판은 왼쪽으로 비킴)
    const swingAt = s.length;
    s += shadow(K, 300, 862, 230, 18) + ln('M120 856 L180 582 L240 856 M370 856 L430 582 L490 856', P.blue[1], 24) + ln('M128 830 L176 604 M378 830 L426 604', '#FFFFFF', 6, 'opacity=".6"');
    s += rc(152, 560, 306, 34, 17, K.down('blue')) + ln('M266 592 L266 764 M344 592 L344 764', P.dark[0], 7) + rc(244, 756, 122, 26, 13, K.down('yellow'));
    if (pond) s = s.slice(0, swingAt) + `<g transform="translate(-70 0)">${s.slice(swingAt)}</g>`;
    // 미끄럼틀 (오른쪽)
    s += shadow(K, 1360, 866, 220, 18) + rc(1194, 556, 26, 306, 13, K.down('orange')) + rc(1290, 556, 26, 306, 13, K.down('orange'));
    for (let y = 608; y < 850; y += 52) s += rc(1210, y, 90, 15, 7, K.down('yellow'));
    s += pa('M1312 548 C1404 566 1440 690 1484 826 Q1494 850 1530 844 Q1538 866 1512 868 L1482 868 C1456 862 1440 720 1388 640 C1362 600 1340 596 1312 592 Z', K.down('yellow'));
    s += ln('M1330 566 C1404 588 1440 700 1484 838', '#FFFFFF', 9, 'opacity=".7"') + rc(1178, 532, 156, 38, 19, K.down('red')) + pa('M1186 500 Q1256 420 1326 500 Q1328 510 1314 510 L1198 510 Q1184 510 1186 500Z', K.down('green')) + rc(1196, 500, 14, 36, 7, K.down('white')) + rc(1302, 500, 14, 36, 7, K.down('white'));
    s += tree(K, 690, 788, 1.55);
    if (pond) s += pondArt(K);
    else {
      // 소풍 돗자리 (납작)
      s += pa('M620 898 Q800 882 982 880 Q1000 882 1040 958 Q1042 968 1024 969 L590 986 Q574 984 582 972 Z', K.down('white'));
      s += ln('M700 894 L676 980 M800 889 L790 976 M900 886 L908 972 M612 926 L1014 910 M596 955 L1030 939', P.red[0], 15, 'opacity=".75"');
    }
    s += flowers(K, pond ? [[200, PINK], [330, WHITE], [1200, WHITE], [1300, PINK], [1420, SUNNY]] : [[200, PINK], [420, WHITE], [1100, WHITE], [1300, PINK], [1420, SUNNY]], 938) + corners(K);
    return s;
  },

  'park-pond'(K, D) { return DRAW.park(K, D, true); },

  reef(K) {
    let s = sky(K, [[0, '#DEFCF6'], [0.4, '#A4ECE4'], [0.8, '#6FD0E0'], [1, '#58B8E2']]);
    s += el(400, -50, 560, 210, K.rad('surf', [[0, '#FFFFFF', 0.85], [1, '#FFFFFF', 0]])) + rays(K, [[200, 0.36], [540, 0.24], [1100, 0.18]]);
    for (let i = 0; i < 7; i++) s += fish(1040 + (i % 4) * 64 + (i > 3 ? 32 : 0), 250 + (i > 3 ? 52 : 0), 0.9, i % 2 ? '#FFE48A' : '#FFFFFF', 0.85);
    for (let i = 0; i < 4; i++) s += fish(290 + i * 62, 340 + (i % 2) * 36, 0.75, '#FFC0D0', 0.8);
    s += full(K, 'M0 720 C80 590 180 610 240 660 C300 540 420 570 470 650 C540 590 620 610 660 690 L940 690 C980 610 1060 590 1120 650 C1180 570 1300 560 1360 660 C1420 600 1540 590 1600 660 L1600 820 L0 820 Z', 'wall', '#98DEE2', '#78C4DC');
    // 부채 산호
    s += shadow(K, 800, 786, 110, 12);
    const tips = [[680, 640], [694, 566], [744, 512], [800, 492], [856, 512], [906, 566], [920, 640]];
    tips.forEach(([x, y]) => { s += ln(`M800 772 Q${r((x + 800) / 2 + (x - 800) * 0.25)} ${r((y + 772) / 2 + 30)} ${x} ${y}`, P.violet[1], 30); });
    s += ln('M714 628 Q800 540 886 628 M748 700 Q800 650 852 700', P.violet[1], 18);
    tips.forEach(([x, y]) => { s += el(x, y, 27, 27, K.ball('violet')) + el(x - 8, y - 9, 8, 6, '#FFFFFF', 'opacity=".8"'); });
    s += rc(776, 724, 48, 62, 22, K.down('violet'));
    s += full(K, 'M0 800 C300 770 600 764 800 778 C1000 792 1300 770 1600 784 L1600 1000 L0 1000 Z', 'sand', '#FFF0C4', '#FFD995');
    seed = 13; for (let i = 0; i < 30; i++) s += el(rnd() * 1600, 815 + rnd() * 175, 4, 2.6, '#F2C77E', 'opacity=".7"');
    s += kelp(K, 70, 850, 430, 6) + kelp(K, 1530, 850, 450, -6) + kelp(K, 1440, 840, 300, 8);
    s += coral(K, 290, 830, 1.25, 'orange') + coral(K, 1300, 826, 1.2, 'pink') + brain(K, 450, 824, 66, 'yellow') + brain(K, 1148, 824, 62, 'aqua') + brain(K, 160, 838, 52, 'violet') + coral(K, 1420, 846, 0.7, 'yellow');
    s += coral(K, 40, 1012, 1.7, 'yellow') + coral(K, 1560, 1012, 1.6, 'rose');
    [[540, 340, 16], [570, 286, 10], [1010, 420, 13], [1500, 240, 17], [130, 300, 12]].forEach(a => s += bubble(K, ...a));
    return s;
  },

  'island-open'(K, D) { return DRAW.island(K, D, true); },

  island(K, D, open) {
    let s = daySky(K, D, false);
    s += rc(0, 548, 1600, 452, 0, K.lin('sea', [[0, '#9BEAE6'], [0.4, '#6FD8E4'], [1, '#4FBCEC']])) + rc(0, 546, 1600, 8, 4, '#FFFFFF', 'opacity=".7"');
    s += full(K, 'M180 552 C220 516 310 514 360 552 Z', 'isl', '#D9F6E0', '#BDEBCB') + full(K, 'M1280 552 C1330 508 1430 508 1480 552 Z', 'isl2', '#D9F6E0', '#BDEBCB');
    [[120, 640], [420, 600], [1050, 596], [1380, 650]].forEach(([x, y]) => s += ln(`M${x} ${y} q28 -14 56 0 t56 0`, '#FFFFFF', 8, 'opacity=".75"'));
    s += full(K, 'M0 1000 L0 790 C200 700 500 640 800 640 C1100 640 1400 700 1600 790 L1600 1000 Z', 'sand', '#FFF0C4', '#FFD995');
    s += ln('M0 790 C200 700 500 640 800 640 C1100 640 1400 700 1600 790', '#FFFFFF', 18);
    s += pa('M540 672 Q600 636 800 636 Q1000 636 1060 672 Q960 696 800 692 Q640 696 540 672Z', K.down('green'));
    seed = 17; for (let i = 0; i < 30; i++) s += el(rnd() * 1600, 800 + rnd() * 190, 4, 2.6, '#F2C77E', 'opacity=".7"');
    s += shadow(K, 470, 702, 80, 12) + palm(K, 470, 700, 1) + shadow(K, 1180, 712, 80, 12) + palm(K, 1180, 710, 0.9, true);
    s += bush(K, 448, 712, 0.6) + bush(K, 1206, 722, 0.6);
    // 보물 상자
    s += shadow(K, 800, 674, 150, 18);
    if (open) s += openChest(K);
    else {
      s += rc(696, 576, 208, 96, 28, K.down('brown')) + pa('M696 596 C696 500 904 500 904 596 Q904 604 892 604 L708 604 Q696 604 696 596Z', K.ball('brown'));
      s += rc(694, 588, 212, 22, 11, K.down('yellow')) + rc(726, 524, 24, 148, 11, K.down('yellow')) + rc(850, 524, 24, 148, 11, K.down('yellow'));
      s += rc(774, 586, 52, 50, 17, K.ball('yellow')) + el(800, 604, 8, 8, P.brown[2]) + rc(796, 606, 8, 18, 4, P.brown[2]) + gloss(772, 540, 20, 9);
    }
    s += rock(K, 70, 1012, 1.2) + rock(K, 1550, 1012, 1.1);
    s += el(320, 905, 26, 18, K.ball('pink')) + gloss(310, 897, 9, 4) + el(1300, 912, 24, 17, K.ball('cream')) + gloss(1290, 904, 8, 4) + bush(K, 180, 1010, 0.8) + bush(K, 1420, 1016, 0.8);
    return s;
  },

  'deep-sea'(K) {
    let s = sky(K, [[0, '#A9E4F8'], [0.35, '#7CBEF0'], [0.75, '#7C92E4'], [1, '#8478D6']]);
    s += el(400, -60, 540, 220, K.rad('surf', [[0, '#FFFFFF', 0.75], [1, '#FFFFFF', 0]])) + rays(K, [[260, 0.24], [900, 0.14]]) + twinkles(K, 36, 1600, 740, 21);
    const jelly = (x, y, k, c) => G(x, y, k, el(0, 0, 110, 100, K.rad('jg' + c, [[0, P[c][0], 0.6], [1, P[c][0], 0]])) +
      [-32, -11, 11, 32].map((a, i) => ln(`M${a} 0 q${i % 2 ? 12 : -12} 30 0 58 t0 48`, P[c][0], 10)).join('') +
      pa('M-58 4 C-60 -74 60 -74 58 4 Q44 18 29 6 Q15 20 0 8 Q-15 20 -29 6 Q-44 18 -58 4Z', K.ball(c)) + gloss(-24, -34, 17, 9));
    s += jelly(300, 300, 1, 'rose') + jelly(1300, 260, 0.85, 'lilac') + jelly(1060, 470, 0.6, 'aqua');
    for (let i = 0; i < 5; i++) s += fish(640 + i * 66, 250 + (i % 2) * 36, 0.7, '#FFFFFF', 0.55);
    const arch = 'M560 786 C540 620 640 500 800 500 C960 500 1060 620 1040 786 L946 786 Q934 790 936 770 C950 680 900 598 800 598 C700 598 650 680 664 770 Q666 790 654 786 Z';
    s += pa(arch, K.ball('violet')) + ln('M598 646 C630 564 704 524 786 522', '#FFFFFF', 14, 'opacity=".55"') + el(600, 724, 16, 13, K.ball('rose')) + el(1000, 670, 19, 15, K.ball('aqua'));
    s += full(K, 'M0 800 C300 770 600 764 800 778 C1000 792 1300 770 1600 784 L1600 1000 L0 1000 Z', 'sand', '#E8E0FF', '#BBA9F0');
    s += kelp(K, 110, 850, 450, 6) + kelp(K, 1500, 850, 470, -6);
    s += coral(K, 250, 830, 1.05, 'violet') + coral(K, 1350, 828, 1.05, 'rose') + brain(K, 410, 826, 60, 'pink') + brain(K, 1190, 826, 58, 'aqua');
    [[480, 905], [1120, 930], [800, 965]].forEach(([x, y]) => s += el(x, y, 34, 26, K.rad('pg', [[0.1, '#FFF3B0', 0.95], [1, '#FFF3B0', 0]])) + el(x, y, 11, 11, K.ball('cream')));
    s += rock(K, 70, 1012, 1.2) + rock(K, 1550, 1012, 1.1);
    [[700, 390, 15], [724, 340, 9], [1180, 640, 12], [430, 560, 14]].forEach(a => s += bubble(K, ...a));
    return s;
  },

  'moon-town'(K, D) {
    let s = sky(K, [[0, '#5258C4'], [0.45, '#7E72E0'], [0.75, '#C0A8F4']]) + twinkles(K, 60, 1600, 560, 13);
    if (D) s += earth(K, 1240, 200, 100);
    s += full(K, 'M0 730 C200 670 380 680 520 712 C700 660 900 660 1060 702 C1240 660 1440 672 1600 702 L1600 900 L0 900 Z', 'mh', '#A897EE', '#8E7FDC');
    s += full(K, 'M0 784 C300 746 600 738 800 748 C1000 758 1300 740 1600 762 L1600 1000 L0 1000 Z', 'moon', '#E8E0FF', '#B4A3EE');
    s += dome(K, 250, 778, 122, 'white', 'blue') + dome(K, 446, 784, 70, 'rose', 'white') + dome(K, 1350, 764, 146, 'lilac', 'orange') + dome(K, 1196, 780, 66, 'aqua', 'yellow') + dome(K, 1516, 788, 82, 'yellow', 'red');
    s += crater(200, 920, 84, 'moon') + crater(1400, 930, 104, 'moon') + crater(760, 980, 52, 'moon') + crater(540, 940, 34, 'moon');
    s += lamp(K, 350, 802, 160) + lamp(K, 1124, 800, 150) + rock(K, 390, 850, 0.34, 'lilac') + rock(K, 1262, 850, 0.4, 'lilac');
    s += rock(K, 60, 1012, 1.2, 'lilac') + rock(K, 1560, 1014, 1.1, 'lilac');
    return s;
  },

  'star-field'(K, D) {
    let s = sky(K, [[0, '#6268D0'], [0.42, '#9C86EA'], [0.68, '#E0BEF2'], [0.82, '#FFDCC4']]) + twinkles(K, 60, 1600, 500, 17);
    const glow = (x, y, q) => el(x, y, q, q, K.rad('bsg', [[0.2, '#FFF3B0', 0.75], [1, '#FFF3B0', 0]]));
    if (D) [[800, 220, 72], [400, 300, 38], [1250, 260, 46]].forEach(([x, y, q]) => s += glow(x, y, q * 2.2) + star5(K, x, y, q));
    s += full(K, 'M0 700 C240 600 460 620 640 680 C820 600 1100 600 1300 670 C1420 630 1520 650 1600 670 L1600 900 L0 900 Z', 'ph', '#BCA8F6', '#9C86E4');
    s += full(K, 'M0 790 C300 750 600 742 800 752 C1000 762 1300 744 1600 766 L1600 1000 L0 1000 Z', 'field', '#D5C8FC', '#A28FE6');
    // 수정 바위
    const cry = (x, y, h, c) => pa(`M${x - h * 0.2} ${y - 8} L${x - h * 0.25} ${y - h * 0.7} Q${x - h * 0.24} ${y - h * 0.76} ${x - h * 0.06} ${y - h * 0.96} Q${x} ${y - h * 1.02} ${x + h * 0.06} ${y - h * 0.96} Q${x + h * 0.24} ${y - h * 0.76} ${x + h * 0.25} ${y - h * 0.7} L${x + h * 0.2} ${y - 8} Q${x} ${y + 6} ${x - h * 0.2} ${y - 8}Z`, K.down(c)) + ln(`M${x - h * 0.13} ${y - h * 0.66} L${x - h * 0.11} ${y - h * 0.3}`, '#FFFFFF', h * 0.06, 'opacity=".75"');
    s += shadow(K, 770, 768, 150, 16) + cry(766, 768, 184, 'aqua') + cry(846, 772, 132, 'violet') + cry(694, 774, 112, 'rose');
    s += bush(K, 130, 800, 0.7, 'mint') + bush(K, 1500, 800, 0.8, 'mint') + rock(K, 320, 800, 0.4, 'lilac') + rock(K, 1280, 796, 0.45, 'lilac');
    const sflower = (x, y, k, c) => G(x, y, k, rc(-4, -62, 8, 64, 4, K.down('green')) + el(-14, -24, 16, 8, K.ball('green'), turn(-30, -14, -24)) + glow(0, -74, 46) + star5(K, 0, -72, 24, c));
    if (D) [[120, 850, 1, 'yellow'], [260, 886, 0.8, 'pink'], [430, 840, 0.7, 'aqua'], [1180, 846, 0.7, 'yellow'], [1330, 884, 0.9, 'pink'], [1480, 852, 1, 'aqua'], [200, 946, 1.2, 'yellow'], [1420, 950, 1.2, 'yellow']].forEach(a => s += sflower(...a));
    else s += bush(K, 40, 1020, 1.3, 'mint') + bush(K, 1565, 1020, 1.2, 'mint');
    return s;
  },

  'ring-planet'(K, D) {
    let s = sky(K, [[0, '#5A5CC8'], [0.45, '#8874DE'], [0.75, '#D8ACEA']]) + twinkles(K, 70, 1600, 620, 23);
    s += ln('M-100 500 C300 280 1300 200 1700 360', P.cream[1], 54) + ln('M-100 548 C300 328 1300 248 1700 408', P.orange[0], 20) + ln('M-100 488 C300 268 1300 188 1700 348', '#FFFFFF', 8, 'opacity=".8"');
    s += planet(K, 820, 596, 150, 'violet', 'cream', -8);
    if (D) s += planet(K, 360, 170, 54, 'aqua') + planet(K, 1300, 140, 38, 'yellow');
    s += full(K, 'M0 720 C240 640 460 660 640 700 C820 630 1100 630 1300 690 C1420 650 1520 660 1600 690 L1600 900 L0 900 Z', 'rh', '#F4B8E0', '#DC96CC');
    s += full(K, 'M0 790 C300 750 600 742 800 752 C1000 762 1300 744 1600 766 L1600 1000 L0 1000 Z', 'ground', '#FFE1EE', '#F2A2CA');
    s += crater(220, 900, 94, 'rose') + crater(1380, 920, 112, 'rose') + crater(800, 980, 62, 'rose');
    s += rock(K, 800, 776, 0.9, 'rose') + rock(K, 1100, 786, 0.6, 'lilac') + rock(K, 520, 786, 0.5, 'lilac');
    s += rock(K, 60, 1012, 1.2, 'rose') + rock(K, 1560, 1014, 1.1, 'rose');
    return s;
  },
};

// 배경 SVG 문자열. 없는 id → null. decor=false: 셀 수 있어 보이는 큰 장식을 뺀다.
export function scene3(bgId, decor = true) {
  const draw = DRAW[bgId];
  if (!draw) return null;
  const K = kit3('sc-' + bgId);
  return K.svg(draw(K, decor !== false), '0 0 1600 1000', 'art scene scene-' + bgId);
}
