// next/art/home3.js — 시작·홈 "살아 있는 한 장면" 조각 (아트 v3).
// homeArt(part) → SVG 문자열. 두 종류:
//  · 땅(land-*, sky-*): preserveAspectRatio="none" — 어떤 화면 비율이든 칸에 늘여 깔아요(언덕·물결·길만).
//  · 물건(obj-*): 비율 유지(xMidYMax meet) — 집·섬·로켓처럼 늘어나면 안 되는 것.
// 주인공은 여기 넣지 않아요(엔진이 host() 로 따로 올려 움직여요).
import { kit3, P, el, rc, pa, ln, gloss, shadow } from './kit3.js';
import { grad, sky, cloud, sun, tree, pine, bush, flower, star5, house, planet, dome, palm, crater } from './scenes3.js';

const stretch = (K, body, vb = '0 0 1000 600') => K.svg(body, vb, 'art home-art').replace('<svg ', '<svg preserveAspectRatio="none" ');
const object = (K, body, vb) => K.svg(body, vb, 'art home-art').replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ');
const full = (K, d, tag, a, b) => pa(d, grad(K, tag, a, b));
const dot = (x, y, q, op = 0.9) => el(x, y, q, q, '#FFFFFF', `opacity="${op}"`);
const DOTS = [[60, 60, 5], [170, 180, 3], [290, 90, 4], [420, 210, 3], [530, 50, 5], [640, 160, 3], [760, 70, 4], [880, 190, 5], [950, 60, 3], [110, 300, 4], [360, 330, 3], [700, 300, 4], [900, 340, 3]];
const stars = () => DOTS.map(([x, y, q]) => dot(x, y, q)).join('');

// 파도 한 줄: y 높이에서 너비 1000, 마루 높이 a
const wave = (y, a, ph = 0) => {
  let d = `M${-200 + ph} ${y}`;
  for (let x = -200 + ph; x < 1100; x += 200) d += ` q50 ${-a} 100 0 t100 0`;
  return d;
};
const seaBody = (K, top) => {
  let s = full(K, `${wave(top, 26)} L1200 600 L-200 600Z`, 'sea', '#8FE3EE', '#2F9BE6');
  s += ln(wave(top + 4, 26), '#FFFFFF', 12, 'opacity=".9"');
  const h = 600 - top;
  s += full(K, `${wave(top + h * 0.4, 22, 70)} L1200 600 L-200 600Z`, 'sea2', '#62CBEF', '#2A84D8');
  s += ln(wave(top + h * 0.72, 16, 140), '#FFFFFF', 7, 'opacity=".45" stroke-dasharray="70 90"');
  return s;
};
const hills = (K, a, b) =>
  full(K, `M0 ${a} C150 ${a - 110} 340 ${a - 90} 500 ${a - 10} C660 ${a - 110} 880 ${a - 100} 1000 ${a - 30} L1000 600 L0 600Z`, 'h1', '#D9F6E0', '#BDEBCB') +
  full(K, `M0 ${b} C200 ${b - 80} 430 ${b - 40} 620 ${b - 6} C780 ${b - 70} 920 ${b - 50} 1000 ${b - 30} L1000 600 L0 600Z`, 'h2', '#C6EFA2', '#86D45F');
const road = (y) => {
  const d = `M-40 ${y} C250 ${y - 34} 600 ${y + 30} 1040 ${y - 14}`;
  return ln(d, '#FFFFFF', 112) + ln(d, '#FFE3AE', 92) + ln(d, '#FFFFFF', 9, 'stroke-dasharray="4 36"');
};
const moonLand = (K, y) =>
  full(K, `M0 ${y} C180 ${y - 70} 380 ${y - 60} 520 ${y - 20} C700 ${y - 80} 880 ${y - 50} 1000 ${y - 30} L1000 600 L0 600Z`, 'moon', '#E9E2FF', '#B7A4F2') +
  [[140, y + 50, 46], [820, y + 30, 36], [640, y + 130, 54]].map(([x, yy, w]) => crater(x, yy, w, 'violet')).join('');

// 가로 화면에서만 보이는 / 숨기는 묶음 (세로 화면의 그림은 그대로)
const ORIENT = '<style>.hm-wide{display:none}@media (orientation:landscape){.hm-wide{display:inline}.hm-tall{display:none}}</style>';
const onlyWide = (s) => `<g class="hm-wide">${s}</g>`;
const onlyTall = (s) => `<g class="hm-tall">${s}</g>`;
// 마을·바다·우주가 같이 쓰는 낮 하늘 (가장자리 색이 같아야 세로 띠가 안 생겨요)
const daySkyHome = (K) => sky(K, [[0, '#9ED8FF'], [0.6, '#E4F6FF']], 1000, 600);
// 가로 하늘: 낮 하늘 위에 옆으로 번지는 저녁·밤. 바다 오른쪽 끝(x≈710)과 우주 왼쪽 끝(x≈290)은 같은 옅은 보라
const across = (K, tag, c, stops) => rc(0, 0, 1000, 600, 0, K.lin(tag, stops.map(([x, o]) => [x / 1000, c, o]), 1, 0));
const duskSky = (K) => daySkyHome(K) + across(K, 'dusk', '#8E7BE6', [[0, 0.42], [290, 0.42], [540, 0.8], [1000, 0.92]]) + across(K, 'night', '#4A3FA8', [[0, 0], [340, 0], [720, 0.75], [1000, 0.95]]) +
  rc(0, 250, 1000, 350, 0, K.lin('glowlow', [[0, '#E0CCFA', 0], [0.65, '#E0CCFA', 0.5], [1, '#E0CCFA', 0.65]]));

const PARTS = {
  // ---- 홈 세 장소의 땅 ----
  'land-ko'(K) {
    return stretch(K, ORIENT + daySkyHome(K) + onlyWide(cloud(440, 150, 0.55) + cloud(600, 60, 0.4)) + hills(K, 340, 430) + road(530));
  },
  'land-en'(K) { // 세로 화면: 모래밭 가장자리 → 바다
    return stretch(K, rc(0, 0, 1000, 600, 0, '#86D45F') + full(K, `${wave(62, 30, 40)} L1200 600 L-200 600Z`, 'sand', '#FFF0C4', '#FFE3AE') + seaBody(K, 120));
  },
  'land-en-wide'(K) { // 가로 화면: 하늘 + 수평선 + 바다 (하늘은 마을과 같은 색)
    return stretch(K, daySkyHome(K) + across(K, 'eve', '#8E7BE6', [[0, 0], [430, 0], [710, 0.42], [1000, 0.5]]) + cloud(540, 190, 0.42) + cloud(390, 90, 0.34) + seaBody(K, 330));
  },
  'land-num'(K) { // 세로: 맨 위라 밤하늘 그대로. 가로: 바다 옆이라 낮 → 밤으로 이어지는 하늘
    const night = sky(K, [[0, '#3E358F'], [0.55, '#6A55C4'], [1, '#A58DF0']], 1000, 600) + stars();
    const dusk = duskSky(K) + [[520, 70, 4], [590, 180, 3], [640, 50, 5], [700, 250, 3], [760, 110, 4], [560, 300, 3], [820, 200, 5], [900, 80, 4]].map(([x, y, q]) => dot(x, y, q)).join('');
    return stretch(K, ORIENT + onlyTall(night) + onlyWide(dusk) + moonLand(K, 500));
  },
  // ---- 홈 세 장소의 물건 (주인공 자리 = 가운데 아래) ----
  'obj-ko'(K) {
    const s = tree(K, 70, 640, 1.05) + house(K, 225, 640, 0.95, '#FFF0D8', 'red') + house(K, 790, 636, 0.88, '#E2F1FF', 'blue') + pine(K, 935, 648, 1.1) +
      // 버스 정류장 표지
      rc(668, 450, 16, 200, 8, K.down('blue')) + el(676, 440, 48, 48, K.ball('yellow')) + rc(650, 424, 52, 34, 12, '#FFFFFF') + el(664, 462, 7, 7, P.tyre[1]) + el(690, 462, 7, 7, P.tyre[1]) + gloss(658, 414, 14, 7) +
      bush(K, 345, 662, 0.8) + flower(K, 40, 672, '#FFAFC0', 1.6) + flower(K, 640, 674, '#FFDD55', 1.5) + flower(K, 975, 672, '#FFFFFF', 1.6);
    return object(K, s, '0 0 1000 700');
  },
  'obj-en'(K) {
    const isle = (x, y, w) => el(x, y + 14, w * 1.12, w * 0.22, '#FFFFFF', 'opacity=".75"') + el(x, y, w, w * 0.22, grad(K, 'isle', '#FFF3CF', '#FFD98F'));
    const s = isle(185, 640, 150) + palm(K, 165, 640, 1.15) + isle(840, 644, 130) +
      // 등대
      pa('M800 640 L820 420 Q850 406 880 420 L900 640 Z', K.down('white')) + pa('M812 530 L888 530 L894 590 L806 590Z', K.down('red')) + rc(808, 388, 84, 40, 14, K.down('glass'), 'stroke="#FFFFFF" stroke-width="8"') +
      pa('M802 392 Q850 326 898 392 Z', K.down('red')) + gloss(830, 372, 14, 7) +
      star5(K, 270, 656, 30, 'orange') +
      ln('M330 676 q24 -20 48 0 t48 0 M580 672 q24 -20 48 0 t48 0', '#FFFFFF', 11) +
      [[330, 600, 16], [690, 590, 20], [722, 540, 11], [296, 552, 10]].map(([x, y, q]) => el(x, y, q * 0.8, q, K.ball('glass'), 'stroke="#FFFFFF" stroke-width="4"')).join('');
    return object(K, s, '0 0 1000 700');
  },
  'obj-num'(K) {
    const rocket = shadow(K, 170, 650, 130, 16) + pa('M112 560 L70 640 Q68 652 84 648 L130 628Z', K.down('red')) + pa('M228 560 L270 640 Q272 652 256 648 L210 628Z', K.down('red')) +
      pa('M170 300 C250 370 252 520 222 628 Q170 648 118 628 C88 520 90 370 170 300Z', K.down('white')) + pa('M170 300 C206 330 224 362 232 398 Q170 422 108 398 C116 362 134 330 170 300Z', K.down('red')) +
      el(170, 478, 40, 40, '#FFFFFF') + el(170, 478, 29, 29, K.ball('blue')) + gloss(160, 466, 12, 7) + gloss(130, 540, 9, 40, 4, 0.8);
    const s = rocket + planet(K, 850, 250, 82, 'orange', 'yellow') + dome(K, 835, 650, 108, 'blue') +
      star5(K, 110, 170, 34) + star5(K, 320, 90, 22, 'orange') + star5(K, 700, 110, 26) + star5(K, 935, 440, 18);
    return object(K, s, '0 0 1000 700');
  },
  // ---- 시작 화면 ----
  'st-night'(K) { // 오른쪽 위에서 번지는 우주
    const s = el(1000, 0, 900, 600, K.rad('night', [[0, '#3E358F', 1], [0.45, '#6A55C4', 0.96], [0.72, '#A58DF0', 0.6], [1, '#A58DF0', 0]])) +
      [[640, 60, 5], [720, 170, 3], [800, 50, 4], [860, 230, 4], [930, 110, 5], [970, 290, 3], [580, 140, 3], [760, 300, 3], [500, 50, 4]].map(([x, y, q]) => dot(x, y, q)).join('');
    return stretch(K, s);
  },
  'st-hills'(K) { return stretch(K, hills(K, 160, 250) + road(400)); },
  'st-sea'(K) {
    return stretch(K, full(K, `${wave(46, 30, 40)} L1200 600 L-200 600Z`, 'sand', '#FFF0C4', '#FFE3AE') + seaBody(K, 100));
  },
  'st-lake'(K) { // 가로 화면: 가운데 모래밭에 둘러싸인 바다
    const s = el(500, 420, 500, 400, grad(K, 'rim', '#FFF3CF', '#FFE3AE')) + el(500, 430, 455, 368, grad(K, 'lake', '#8FE3EE', '#2A84D8')) +
      ln('M250 150 q50 -22 100 0 t100 0 t100 0 t100 0 t100 0', '#FFFFFF', 10, 'opacity=".8"') +
      ln('M130 330 q50 -22 100 0 t100 0 M620 290 q50 -22 100 0 t100 0', '#FFFFFF', 9, 'opacity=".55"');
    return stretch(K, s);
  },
  'st-town'(K) {
    return object(K, tree(K, 60, 300, 0.85) + house(K, 190, 300, 0.7, '#FFF0D8', 'red') + house(K, 350, 300, 0.56, '#E2F1FF', 'blue') + tree(K, 450, 300, 0.6) + bush(K, 280, 310, 0.55), '-40 0 560 320');
  },
  'st-moon'(K) {
    return object(K, el(200, 250, 180, 58, P.violet[1]) + el(200, 232, 180, 54, grad(K, 'mh', '#F4F0FF', '#C7B6F8')) + crater(100, 236, 30, 'violet') + crater(300, 250, 24, 'violet') + star5(K, 40, 120, 24) + star5(K, 370, 90, 17, 'orange'), '0 0 400 320');
  },
  'st-planet'(K) { return object(K, planet(K, 120, 80, 52, 'orange', 'yellow'), '0 0 240 160'); },
  cloud(K) { return object(K, cloud(150, 80, 1), '0 0 300 140'); },
  sun(K) { return object(K, sun(K, 100, 100, 44), '0 0 200 200'); },
  flowers(K) { return object(K, bush(K, 90, 120, 0.9) + flower(K, 30, 110, '#FFAFC0', 1.5) + flower(K, 170, 112, '#FFDD55', 1.4), '0 0 220 130'); },
};

const cache = new Map();
export function homeArt(part) {
  if (!PARTS[part]) return null;
  if (!cache.has(part)) cache.set(part, PARTS[part](kit3('home' + part.replace(/\W/g, ''))));
  return cache.get(part);
}
