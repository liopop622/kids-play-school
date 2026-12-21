// next/art/hero.js — 시작 화면 큰 일러스트 (T-022). viewBox 0 0 1000 700. 글자 없음.
// 세 주인공(빵빵이·돌돌이·삐삐)이 한 마을 풍경에 함께: 왼쪽 길 위 빵빵이, 가운데 바다에서 뛰는 돌돌이, 오른쪽 보랏빛 언덕 위 삐삐 + 별.
import { kit, ell, path, rect, specDot, light, shade } from './kit.js';
import { host } from './index.js';
import { tree, shrub, flower, cloud, sun, hill, haze, stars, planet, pine } from './scenes.js';

// 주인공 SVG(viewBox 200)를 큰 그림 안에 중첩. 엔진 애니메이션 클래스(host·mood)는 떼고 내부 .eyes 등은 둔다
const nest = (svg, x, y, size, flip = false) => svg.replace(/^<svg [^>]*?class="[^"]*"/, m => m.replace(/class="[^"]*"/, 'class="hero-host"')).replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `)
  .replace('class="hero-host"', flip ? 'class="hero-host" style="transform-box:fill-box"' : 'class="hero-host"');

export function hero() {
  const K = kit('hero');
  let s = rect(0, 0, 1000, 700, 0, K.lin([[0, '#7EC8FF'], [0.45, '#BDE5FF'], [0.72, '#FFF1D8']], 0, 1, 'sky'));
  s += sun(K, 150, 110, 52);
  s += cloud(K, 470, 90, 1.0) + cloud(K, 830, 70, 0.8, 0.95) + cloud(K, 250, 250, 0.6, 0.9);
  // 먼 산 + 안개
  s += hill(K, 'M0 400 C120 330 260 320 400 380 C560 310 760 300 900 370 C960 340 1000 350 1000 360 L1000 520 L0 520 Z', '#AFCFE6', 'fh');
  s += haze(K, 330, 500, '#FFF6E6', 0.55, 'fhz');
  // 풀밭 전체 (바닥 띠)
  s += rect(0, 520, 1000, 180, 0, K.lin([[0, '#9BDD78'], [1, '#6CC04A']], 0, 1, 'gr'));
  s += ell(500, 520, 700, 30, '#BFE8A0', 'opacity=".5"');
  // 왼쪽: 길 (빵빵이)
  const rd = 'M60 700 C120 640 220 610 330 600';
  s += `<path d="${rd}" fill="none" stroke="#C9A06A" stroke-width="96" stroke-linecap="round"/><path d="${rd}" fill="none" stroke="#F4DDB0" stroke-width="82" stroke-linecap="round"/><path d="${rd}" transform="translate(-3 -4)" fill="none" stroke="#FFF3D6" stroke-width="50" stroke-linecap="round" opacity=".55"/><path d="${rd}" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 26" opacity=".8"/>`;
  // 가운데: 연못 (돌돌이)
  s += ell(520, 650, 215, 52, '#FFFFFF', 'opacity=".7"') + ell(520, 646, 200, 46, K.lin([[0, '#6FE0DC'], [1, '#2E9BE0']], 0, 1, 'pond'));
  s += path('M380 640 C400 630 420 630 436 640 M600 660 C620 650 640 652 654 662', 'none', 'stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".7"');
  // 오른쪽: 보랏빛 달 언덕 (삐삐) + 별
  s += ell(845, 672, 170, 46, '#5B49C0') + ell(845, 660, 170, 46, K.lin([[0, '#B6A4F5'], [1, '#8E7BD8']], 0, 1, 'mh')) + ell(790, 650, 60, 10, '#FFFFFF', 'opacity=".25"');
  s += ell(930, 668, 26, 7, '#6F5CC8', 'opacity=".6"');
  s += tree(K, 40, 560, 0.8) + pine(K, 985, 560, 0.6) + shrub(K, 330, 700, 0.7) + shrub(K, 690, 700, 0.65);
  s += flower(K, 60, 680, '#FF8FA3', 1.3) + flower(K, 92, 690, '#FFD43F', 1.1) + flower(K, 430, 690, '#FFFFFF', 1.2) + flower(K, 600, 692, '#FFD43F', 1.1);
  // 주인공 3명 (그림 아래쪽이 바닥선 88%)
  s += nest(host('ko', 'happy'), 30, 345, 330);
  s += nest(host('en', 'happy'), 350, 330, 340);
  s += nest(host('num', 'happy'), 690, 360, 310);
  const st = (x, y, R, c, tag) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.5 : R; p.push((x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1)); } const f = K.ball(c, { tag }); return `<path d="M${p.join(' L')}Z" fill="${f}" stroke="${f}" stroke-width="${R * 0.25}" stroke-linejoin="round"/>`; };
  s += st(960, 420, 20, '#FFC93C', 'h1') + st(660, 330, 14, '#FFE27A', 'h2') + st(900, 300, 11, '#FFF1B0', 'h3');
  return K.svg(s, '0 0 1000 700', 'art hero');
}
