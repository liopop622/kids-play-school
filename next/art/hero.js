// next/art/hero.js — 시작 화면 큰 일러스트 (T-022). viewBox 0 0 1000 700. 글자 없음.
// 세 주인공(빵빵이·돌돌이·삐삐)이 한 마을 풍경에 함께: 왼쪽 길 위 스쿨버스, 가운데 바다에서 뛰는 돌돌이, 오른쪽 보랏빛 언덕 위 삐삐 + 별.
import { kit3, P, el, rc, pa, ln, gloss } from './kit3.js';
import { host } from './index.js';
import { grad, sky, cloud, sun, tree, pine, bush, flower, star5, house } from './scenes3.js';

// 주인공 SVG(viewBox 200)를 큰 그림 안에 중첩. 엔진 애니메이션 클래스(host·mood)는 떼고 내부 .eyes 등은 둔다
const nest = (svg, x, y, size, flip = false) => svg.replace(/^<svg [^>]*?class="[^"]*"/, m => m.replace(/class="[^"]*"/, 'class="hero-host"')).replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `)
  .replace('class="hero-host"', flip ? 'class="hero-host" style="transform-box:fill-box"' : 'class="hero-host"');

export function hero() {
  const K = kit3('hero');
  let s = sky(K, [[0, '#9ED8FF'], [0.45, '#CDEBFF'], [0.72, '#F6FCFF']], 1000, 700);
  s += sun(K, 140, 105, 50) + cloud(470, 95, 0.95) + cloud(830, 80, 0.75) + cloud(250, 250, 0.45) + cloud(700, 230, 0.35);
  // 먼 언덕 2겹
  s += pa('M0 410 C110 320 260 310 400 380 C540 300 740 290 890 370 C940 340 980 345 1000 355 L1000 700 L0 700Z', grad(K, 'far', '#D9F6E0', '#BDEBCB'));
  s += pa('M0 480 C130 420 290 430 420 480 C560 420 730 420 860 470 C930 440 970 450 1000 460 L1000 700 L0 700Z', grad(K, 'mid', '#C6EFA2', '#A9E18A'));
  s += house(K, 385, 500, 0.36, '#FFF0D8', 'red') + house(K, 650, 496, 0.32, '#E2F1FF', 'blue') + tree(K, 300, 510, 0.45) + tree(K, 590, 504, 0.4);
  // 풀밭
  s += pa('M0 540 C200 515 380 530 500 528 C700 515 860 535 1000 522 L1000 700 L0 700Z', grad(K, 'gr', '#C2EE96', '#86D45F'));
  // 왼쪽: 길 (빵빵이)
  const rd = 'M50 720 C120 640 220 620 340 606';
  s += ln(rd, '#FFFFFF', 108) + ln(rd, '#FFE3AE', 88) + ln(rd, '#FFFFFF', 9, 'stroke-dasharray="2 30"');
  // 가운데: 연못 (돌돌이)
  s += el(520, 648, 218, 54, '#FFF0C4') + el(520, 644, 200, 45, grad(K, 'pond', '#9BEAE6', '#4FBCEC'));
  s += ln('M370 646 q18 -10 36 0 t36 0 M604 662 q18 -10 36 0 t36 0', '#FFFFFF', 6, 'opacity=".8"');
  // 오른쪽: 보랏빛 달 언덕 (삐삐) + 별
  s += el(845, 670, 172, 50, P.violet[1]) + el(845, 656, 170, 46, grad(K, 'mh', '#F4F0FF', '#C7B6F8')) + el(766, 666, 30, 9, P.moon[2], 'opacity=".7"') + el(934, 658, 24, 7, P.moon[2], 'opacity=".7"');
  s += tree(K, 40, 565, 0.75) + pine(K, 975, 562, 0.7) + bush(K, 320, 706, 0.8) + bush(K, 700, 706, 0.75);
  s += flower(K, 55, 672, '#FFAFC0', 1.4) + flower(K, 92, 686, '#FFDD55', 1.2) + flower(K, 420, 690, '#FFFFFF', 1.25) + flower(K, 606, 692, '#FFDD55', 1.15);
  // 주인공 3명 (그림 아래쪽이 바닥선 88%)
  s += nest(host('ko'), 30, 345, 330);
  s += nest(host('en'), 350, 330, 340);
  s += nest(host('num'), 690, 360, 310);
  s += star5(K, 960, 420, 19) + star5(K, 662, 330, 13, 'orange') + star5(K, 900, 300, 11);
  return K.svg(s, '0 0 1000 700', 'art hero');
}
