// next/art/maps.js — 월드 지도 그림 3장 (T-019). viewBox 0 0 1000 1600 (세로 기준, 가로 화면은 엔진이 가운데 기준으로 맞춤).
// 지역 4곳이 아래(지역 1)에서 위(지역 4)로 굽은 길로 이어진다. 표지는 worlds.js 지역과 같다:
//  ko  버스 정류장 · 동물 농장 · 알록달록 시장 · 놀이 공원(대관람차)
//  en  Sunny Beach(파라솔) · Coral Reef(산호) · Treasure Island(보물 상자) · Deep Sea(커다란 조개 + 해파리)
//  num 로켓 발사대 · 달 마을 · 별빛 들판 · 고리 행성
// mapSpots(worldId): 지역 4곳의 표지 발치 {x, y} (0~1 비율). 엔진은 이 점에 자물쇠·별·주인공(지금 지역)을 올린다.
import { C, WORLD, kit, ell, path, rect, rot, specDot, roundBox, box3, light, shade, mix, r1 } from './kit.js';
import { house, tree, pine, shrub, flower, tuft, cloud, sun, hill, haze, planet, coralBranch, brainCoral, fishSil } from './scenes.js';

const VB = '0 0 1000 1600', VBL = '0 0 1600 1000';
const A3 = [0.95, -0.17], B3 = [-0.74, -0.2];
const SPOTS = {
  ko: [{ x: 0.34, y: 0.85 }, { x: 0.68, y: 0.635 }, { x: 0.32, y: 0.43 }, { x: 0.66, y: 0.215 }],
  en: [{ x: 0.62, y: 0.85 }, { x: 0.3, y: 0.635 }, { x: 0.66, y: 0.43 }, { x: 0.34, y: 0.215 }],
  num: [{ x: 0.36, y: 0.85 }, { x: 0.68, y: 0.635 }, { x: 0.32, y: 0.43 }, { x: 0.64, y: 0.215 }],
};
// 가로판(land, viewBox 0 0 1600 1000): 왼쪽→오른쪽 지그재그. 표지가 위로 솟으니 점 y는 .41~.73 (가로로 넓은 화면에서 위아래가 잘려도 표지가 남도록 아래 여백 .27 확보, M1 R3).
const SPOTS_L = {
  ko: [{ x: 0.13, y: 0.73 }, { x: 0.37, y: 0.53 }, { x: 0.62, y: 0.73 }, { x: 0.87, y: 0.53 }],
  en: [{ x: 0.13, y: 0.41 }, { x: 0.37, y: 0.67 }, { x: 0.62, y: 0.41 }, { x: 0.87, y: 0.67 }],
  num: [{ x: 0.13, y: 0.73 }, { x: 0.37, y: 0.53 }, { x: 0.62, y: 0.73 }, { x: 0.87, y: 0.53 }],
};
const isLand = (o) => o === 'land' || o === 'landscape';
export function mapSpots(worldId, orient) { const S = isLand(orient) ? SPOTS_L : SPOTS; return S[worldId] ? S[worldId].map(p => ({ ...p })) : null; }

// ---------- 길: 지역 사이를 굽이쳐 잇는 부드러운 곡선 (Catmull-Rom → 베지어) ----------
function route(worldId, L) {
  const sp = (L ? SPOTS_L : SPOTS)[worldId].map(p => L ? [p.x * 1600, p.y * 1000] : [p.x * 1000, p.y * 1600]);
  const pts = L ? [[-80, sp[0][1] + 40], ...sp, [1680, sp[3][1] - 20]] : [[sp[0][0] + (worldId === 'en' ? 60 : -60), 1700], ...sp];
  let d = `M${pts[0].map(r1).join(' ')}`; const samples = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    // 지역 사이에 길이 크게 S자로 굽도록 가운데에 옆으로 밀린 조절점
    const side = (i % 2 ? 1 : -1) * 150;
    const c1 = L ? [p1[0] + (p2[0] - p0[0]) / 6 + 40, p1[1] + (p2[1] - p0[1]) / 6 + side * 0.4] : [p1[0] + (p2[0] - p0[0]) / 6 + side * 0.5, p1[1] + (p2[1] - p0[1]) / 6 - 40];
    const c2 = L ? [p2[0] - (p3[0] - p1[0]) / 6 - 40, p2[1] - (p3[1] - p1[1]) / 6 - side * 0.4] : [p2[0] - (p3[0] - p1[0]) / 6 + side * 0.5, p2[1] - (p3[1] - p1[1]) / 6 + 40];
    d += ` C${c1.map(r1).join(' ')} ${c2.map(r1).join(' ')} ${p2.map(r1).join(' ')}`;
    for (let t = 0; t <= 1; t += 0.05) { const m = 1 - t; samples.push([m * m * m * p1[0] + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * p2[0], m * m * m * p1[1] + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * p2[1]]); }
  }
  return { d, samples, sp };
}
// 길 그리기: 가장자리 → 몸통 → 위쪽 빛 → 가운데 점선 (3D 장난감 도로)
function road(d, o) {
  let s = `<path d="${d}" fill="none" stroke="${o.edge}" stroke-width="${o.w + 16}" stroke-linecap="round" stroke-linejoin="round"${o.edgeOp ? ` opacity="${o.edgeOp}"` : ''}/>`;
  s += `<path d="${d}" fill="none" stroke="${o.body}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="${d}" transform="translate(-3 -4)" fill="none" stroke="${o.hi}" stroke-width="${o.w * 0.62}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
  s += `<path d="${d}" fill="none" stroke="${o.dash}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${o.dashArr || '2 26'}" opacity="${o.dashOp ?? 0.8}"/>`;
  return s;
}
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let FAR = 250;
const far = (x, y, R) => R.samples.every(q => Math.hypot(q[0] - x, q[1] - y) > (FAR < 250 ? 90 : 120)) && R.sp.every(q => Math.hypot(q[0] - x, (q[1] - y) * 0.8) > FAR);
const g = (x, y, s, body) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})">${body}</g>`;
const shadow = (rx, op = 0.2) => ell(0, 6, rx, rx * 0.14, '#2A1532', `opacity="${op}"`);

// ================= 빵빵 마을 =================
function busStopMark(K) {
  const b = { O: [-60, 0], A: A3, B: B3, L: 130, W: 64, H: 96 };
  const bx = box3(b), p = bx.p;
  let s = shadow(130, 0.22);
  s += roundBox(K, b, '#FFF6E6', {
    side: rect(12, 12, 106, 58, 8, K.glass) + `<path d="M20 16 L40 16 L22 56 Z" fill="#fff" opacity=".25"/>` + rect(12, 76, 106, 6, 3, '#FFC93C'),
    front: rect(8, 12, 48, 58, 8, K.glassU(8, 12, 48, 58)),
  }, { r: 12, round: 12 });
  // 벤치
  const bn = p(36, 4, 22);
  s += rect(bn[0] - 2, bn[1] - 4, 60, 9, 4, K.plane('#B97A4A', 0.2, 0.2)) + rect(bn[0] + 2, bn[1] + 4, 6, 14, 3, '#8C5432') + rect(bn[0] + 48, bn[1] + 4, 6, 14, 3, '#8C5432');
  // 지붕
  const rf = { O: p(-14, -10, 96), A: A3, B: B3, L: 158, W: 88, H: 16 };
  s += roundBox(K, rf, '#E8574C', {}, { r: 8, round: 10 });
  // 표지판
  s += rect(120, -170, 10, 172, 5, K.cyl('#8F9BC4')) + ell(125, -178, 34, 34, K.ball('#3D8BEB', { tag: 'sg' })) + specDot(K, 113, -192, 12, 5, -25, 0.6);
  s += rect(110, -190, 30, 16, 6, K.ball('#FFD84A', { tag: 'sgb' })) + ell(117, -170, 4.5, 4.5, '#2E2A3A') + ell(133, -170, 4.5, 4.5, '#2E2A3A');
  return s;
}
function farmMark(K) {
  let s = shadow(150, 0.22);
  s += ell(86, -4, 40, 8, '#2A1532', 'opacity=".14"');
  // 사일로
  s += rect(100, -150, 54, 152, 14, K.cyl('#E4DFF2')) + `<path d="M98 -148 A29 29 0 0 1 156 -148 Z" fill="${K.ball('#E8574C', { tag: 'dome' })}" stroke="${K.ball('#E8574C', { tag: 'dome' })}" stroke-width="4" stroke-linejoin="round"/>`;
  s += [-110, -76, -42].map(y => rect(100, y, 54, 5, 2.5, '#B8B2D0', 'opacity=".6"')).join('');
  s += house(K, -110, 0, '#E8443E', '#A86A3E', 0.9, { L: 150, W: 100, H: 110, RH: 64, door: '#FFF6E6' });
  // 건초 더미
  s += ell(-124, -18, 26, 22, K.ball('#F2C94C', { tag: 'hay' })) + path('M-148 -18 Q-124 -26 -100 -18', 'none', 'stroke="#C99A2E" stroke-width="3" opacity=".6" stroke-linecap="round"');
  return s;
}
function marketMark(K) {
  let s = shadow(150, 0.22);
  const stripes = (x0, x1, y, h) => { let o = ''; const n = 6, w = (x1 - x0) / n; for (let i = 0; i < n; i++) o += `<path d="M${r1(x0 + i * w)} ${y} L${r1(x0 + (i + 1) * w)} ${y} L${r1(x0 + (i + 1) * w)} ${y + h} Q${r1(x0 + (i + 0.5) * w)} ${y + h + 16} ${r1(x0 + i * w)} ${y + h} Z" fill="${i % 2 ? K.ball('#FFFFFF', { tag: 'aw' }) : K.ball('#FF5A5A', { tag: 'ar' })}"/>`; return o; };
  s += rect(-102, -150, 11, 150, 5, K.cyl('#B97A4A')) + rect(92, -150, 11, 150, 5, K.cyl('#B97A4A'));
  s += `<path d="M-120 -130 L-86 -190 L86 -190 L120 -130 Z" fill="${K.plane('#FF5A5A', 0.2, 0.2)}" stroke="${K.plane('#FF5A5A', 0.2, 0.2)}" stroke-width="14" stroke-linejoin="round"/>`;
  s += stripes(-120, 120, -130, 28);
  // 판매대
  const cb = { O: [-86, 0], A: A3, B: B3, L: 166, W: 54, H: 56 };
  s += roundBox(K, cb, '#D39A62', { side: rect(10, 10, 146, 8, 4, light('#D39A62', 0.3), 'opacity=".7"') }, { r: 8, round: 10 });
  const fr = [['#E8443E', 'ap'], ['#FFD84A', 'ba'], ['#FF9A3D', 'or'], ['#F23B4F', 'st'], ['#E8443E', 'ap']];
  fr.forEach(([c, t], i) => { s += ell(-60 + i * 34, -62 + (i % 2) * -4, 17, 16, K.ball(c, { tag: 'fr' + t })); });
  s += ell(-60 + 34 * 2 - 6, -78, 6, 3, '#fff', 'opacity=".6"');
  return s;
}
function parkMark(K) {
  let s = shadow(130, 0.2);
  const cy = -190, R = 130;
  s += `<path d="M-62 0 L0 ${cy + 4} L62 0" fill="none" stroke="${K.cyl('#8F9BC4')}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += ell(0, cy, R, R, 'none', `stroke="#FF8FA3" stroke-width="12"`).replace('fill="none"', 'fill="none"');
  s += ell(0, cy, R * 0.6, R * 0.6, 'none', 'stroke="#FFD0DA" stroke-width="6" opacity=".7"');
  for (let i = 0; i < 8; i++) { const a = i * 45 * Math.PI / 180; s += `<path d="M0 ${cy} L${r1(Math.cos(a) * R)} ${r1(cy + Math.sin(a) * R)}" stroke="#FFD0DA" stroke-width="6" stroke-linecap="round"/>`; }
  const cols = ['#FF5A5A', '#FFC93C', '#4FA3FF', '#4CC38A', '#9A7BF2', '#FF8A3D', '#FF5A7A', '#2EC9C3'];
  for (let i = 0; i < 8; i++) { const a = (i * 45 - 90) * Math.PI / 180, x = Math.cos(a) * R, y = cy + Math.sin(a) * R; s += rect(x - 17, y - 2, 34, 30, 11, K.ball(cols[i], { tag: 'gd' + i })); s += rect(x - 12, y + 4, 24, 12, 5, K.glass); }
  s += ell(0, cy, 17, 17, K.ball('#FFC93C', { tag: 'hub' })) + specDot(K, -5, cy - 6, 6, 3, -25, 0.8);
  s += tree(K, 168, 4, 0.62);
  return s;
}

function mapKo(L) {
  const K = kit(L ? 'mapkol' : 'mapko'); const R = route('ko', L); seed = 11; FAR = L ? 200 : 250;
  const W = L ? 1600 : 1000, H = L ? 1000 : 1600;
  let s = rect(0, 0, W, H, 0, L ? K.lin([[0, '#7EC8FF'], [0.2, '#BDE5FF'], [0.29, '#FFF1D8']], 0, 1, 'sky') : K.lin([[0, '#7EC8FF'], [0.07, '#BDE5FF'], [0.115, '#FFF1D8']], 0, 1, 'sky'));
  if (L) {
    s += sun(K, 220, 100, 52) + cloud(K, 700, 90, 0.9) + cloud(K, 1240, 150, 0.7, 0.95) + cloud(K, 480, 190, 0.55, 0.9) + cloud(K, 1500, 70, 0.55, 0.9);
    s += hill(K, 'M0 270 C200 200 420 190 620 250 C820 180 1100 180 1300 250 C1440 210 1540 220 1600 240 L1600 360 L0 360 Z', '#AFCFE6', 'fh');
    s += haze(K, 200, 340, '#FFF6E6', 0.5, 'fhaze');
    s += rect(0, 250, W, 750, 0, K.lin([[0, '#BFE8A0'], [0.25, '#8FD66E'], [1, '#6CC04A']], 0, 1, 'grass'));
    for (let i = 0; i < 16; i++) s += ell(rnd() * W, 380 + rnd() * 600, 150 + rnd() * 150, 22 + rnd() * 16, i % 2 ? '#A5E083' : '#5CB43E', 'opacity=".22"');
    s += ell(1330, 440, 130, 42, '#5AA8E0', 'opacity=".9"') + ell(1322, 430, 106, 28, '#9CD3F5', 'opacity=".7"');
  } else {
  s += sun(K, 190, 70, 40) + cloud(K, 560, 70, 0.8) + cloud(K, 860, 130, 0.6, 0.95) + cloud(K, 380, 150, 0.5, 0.9);
  s += hill(K, 'M0 190 C120 130 260 120 380 170 C520 110 700 110 840 170 C920 140 960 150 1000 170 L1000 260 L0 260 Z', '#AFCFE6', 'fh');
  s += haze(K, 130, 250, '#FFF6E6', 0.5, 'fhaze');
  s += rect(0, 170, 1000, 1430, 0, K.lin([[0, '#BFE8A0'], [0.3, '#8FD66E'], [1, '#6CC04A']], 0, 1, 'grass'));
  // 잔디 얼룩 (큰 타원 결)
  for (let i = 0; i < 16; i++) s += ell(rnd() * 1000, 300 + rnd() * 1250, 120 + rnd() * 130, 22 + rnd() * 16, i % 2 ? '#A5E083' : '#5CB43E', 'opacity=".22"');
  // 연못
  s += ell(130, 1180, 110, 40, '#5AA8E0', 'opacity=".9"') + ell(122, 1170, 90, 26, '#9CD3F5', 'opacity=".7"');
  }
  s += road(R.d, { w: L ? 64 : 74, edge: '#C9A06A', body: '#F4DDB0', hi: '#FFF3D6', dash: '#FFFFFF', dashArr: '1 26' });
  // 장식: 길·표지에서 먼 곳에만
  const items = [];
  for (let n = 0; n < 260 && items.length < (L ? 44 : 46); n++) {
    const x = 30 + rnd() * (W - 60), y = L ? 330 + rnd() * 640 : 260 + rnd() * 1300;
    if (!far(x, y, R)) continue;
    if (L ? (x > 1180 && x < 1480 && y > 380 && y < 500) : (x > 40 && x < 230 && y > 1110 && y < 1260)) continue;
    const t = rnd(); items.push({ x, y, t });
  }
  items.sort((a, b) => a.y - b.y).forEach(({ x, y, t }, i) => {
    const sc = (0.32 + (y / H) * 0.4) * (L ? 0.9 : 1);
    if (t < 0.22) s += tree(K, x, y, sc * 0.95, i % 3 ? '#5BBE5A' : '#7CCB50');
    else if (t < 0.34) s += pine(K, x, y, sc * 0.8, '#3FAE6A');
    else if (t < 0.5) s += shrub(K, x, y, sc * 0.8, '#5BBE5A');
    else if (t < 0.85) s += flower(K, x, y, ['#FF8FA3', '#FFD43F', '#FFFFFF', '#FF6B6B'][i % 4], 1.1) + flower(K, x + 26, y + 8, ['#FFD43F', '#FF8FA3'][i % 2], 0.9);
    else s += tuft(x, y, 1.1, '#4FA34A');
  });
  [[busStopMark, 1.35], [farmMark, 1.25], [marketMark, 1.2], [parkMark, 1.0]].forEach(([f, k], i) => { s += g(R.sp[i][0], R.sp[i][1], k * (L ? 0.8 : 1), f(K)); });
  return K.svg(s, L ? VBL : VB, 'art map map-ko' + (L ? ' map-land' : ''));
}

// ================= 영어 바다 =================
function sandIsle(K, rx, tag) {
  return ell(0, 10, rx + 22, (rx + 22) * 0.3, '#FFFFFF', 'opacity=".6"') + ell(0, 6, rx + 8, (rx + 8) * 0.28, '#BFF2EE', 'opacity=".8"') +
    ell(0, 0, rx, rx * 0.28, K.lin([[0, '#FFF3C8'], [1, '#EFCB86']], 0, 1, 'sd' + tag)) + ell(-rx * 0.2, -rx * 0.04, rx * 0.5, rx * 0.1, '#FFFBE8', 'opacity=".5"');
}
function palmTree(K, s0 = 1, lean = 1) {
  const f = K.ball('#6CC04A', { tag: 'pf' }), tr = K.cyl('#A8774A');
  let s = `<path d="M0 0 C${14 * lean} -50 ${10 * lean} -100 ${30 * lean} -150" fill="none" stroke="${tr}" stroke-width="16" stroke-linecap="round"/>`;
  const tx = 30 * lean, ty = -150;
  [[-70, -22], [-40, -42], [0, -50], [40, -42], [70, -22], [-52, 6], [52, 6]].forEach(([dx, dy], i) => s += ell(tx + dx * 0.6 * lean, ty + dy * 0.7, 40, 11, f, rot(Math.atan2(dy, dx) * 57 * (lean), tx + dx * 0.6, ty + dy * 0.7)));
  s += ell(tx - 6, ty + 6, 9, 9, K.ball('#8C5432', { tag: 'co' })) + ell(tx + 8, ty + 8, 9, 9, K.ball('#8C5432', { tag: 'co' }));
  return `<g transform="scale(${s0})">${s}</g>`;
}
function parasolMark(K) {
  let s = sandIsle(K, 150, 'p');
  s += rect(-4, -150, 8, 150, 4, K.cyl('#FFF6E6'));
  const cy = -150;
  const seg = (i, c) => `<path d="M${-96 + i * 32} ${cy + 22 - Math.abs(i - 2.5) * 0} L${-96 + (i + 1) * 32} ${cy + 22} Q${-96 + (i + 1) * 32 - 8} ${cy - 40} 0 ${cy - 64} Q${-96 + i * 32 + 8} ${cy - 40} ${-96 + i * 32} ${cy + 22} Z" fill="${K.ball(c, { tag: 'ps' + i })}"/>`;
  s += [0, 1, 2, 3, 4, 5].map(i => seg(i, i % 2 ? '#FFFFFF' : '#FF5A5A')).join('');
  s += `<path d="M-96 ${cy + 22} Q-64 ${cy + 40} -32 ${cy + 22} Q0 ${cy + 40} 32 ${cy + 22} Q64 ${cy + 40} 96 ${cy + 22}" fill="none" stroke="#FF5A5A" stroke-width="6" stroke-linecap="round"/>`;
  s += ell(0, cy - 66, 6, 6, K.ball('#FFC93C', { tag: 'pt' }));
  s += specDot(K, -40, cy - 36, 24, 9, -25, 0.5);
  s += rect(30, -10, 84, 22, 9, K.plane('#4FA3FF', 0.25, 0.2)) + rect(36, -6, 72, 4, 2, '#FFFFFF', 'opacity=".7"');
  s += ell(-84, -14, 22, 21, K.ball('#FF5A7A', { tag: 'bb' })) + path('M-104 -20 Q-84 -30 -64 -20', 'none', 'stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".85"');
  s += g(130, -4, 0.55, palmTree(K, 1, -1));
  return s;
}
function reefMark(K) {
  let s = sandIsle(K, 150, 'r');
  s += coralBranch(K, -90, -6, 0.9, '#FF8FB8') + coralBranch(K, 70, -4, 1.1, '#FF8A5B') + coralBranch(K, -10, 8, 0.7, '#B58CFF');
  s += brainCoral(K, 108, -22, 40, '#FFC93C') + brainCoral(K, -128, -16, 30, '#FF6B8A');
  s += ell(-30, -6, 14, 10, K.ball('#FFB3C7', { tag: 'sh' }));
  [[-60, -190, 8], [-46, -224, 5], [88, -210, 7]].forEach(([x, y, r]) => s += ell(x, y, r, r, 'rgba(255,255,255,.55)') + ell(x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, '#fff'));
  return s;
}
function treasureMark(K) {
  let s = sandIsle(K, 160, 't');
  s += g(-96, -4, 1, palmTree(K, 1, 1));
  const cb = { O: [20, 0], A: A3, B: B3, L: 96, W: 56, H: 50 };
  s += roundBox(K, cb, '#B97A4A', { side: rect(6, 8, 84, 6, 3, '#FFC93C') + rect(40, 10, 16, 20, 4, K.ball('#FFC93C', { tag: 'lk' })), top: rect(6, 6, 84, 44, 6, K.plane('#C98A56', 0.25, 0.1)) }, { r: 9, round: 10 });
  [[44, -66, 11], [66, -70, 10], [86, -62, 11]].forEach(([x, y, r], i) => s += ell(x, y, r, r * 0.85, K.ball('#FFC93C', { tag: 'gc' + i })));
  s += rect(-30, -60, 5, 60, 2.5, K.cyl('#8C5432')) + `<path d="M-25 -60 L12 -52 L-25 -40 Z" fill="${K.ball('#E8443E', { tag: 'fg' })}"/>`;
  return s;
}
function deepMark(K) {
  let s = sandIsle(K, 150, 'd');
  const sh = (flip, c, tag) => `<path d="M0 0 C${-110 * flip} -10 ${-130 * flip} -90 ${-60 * flip} -120 C${-30 * flip} -132 ${10 * flip} -120 0 -100 Z" fill="${K.ball(c, { tag })}"/>`;
  s += ell(0, -4, 80, 14, K.ball('#B8689A', { tag: 'cl' }));
  s += `<g transform="translate(0 -6) scale(1.1 1)">` + sh(-1, '#FF9CC4', 'cl1') + sh(1, '#FFB3D4', 'cl2') + `</g>`;
  s += [-70, -35, 0, 35, 70].map(x => `<path d="M${x} -10 L${x * 1.1} -86" stroke="#FFFFFF" stroke-width="4" opacity=".4" stroke-linecap="round"/>`).join('');
  s += ell(0, -24, 30, 30, K.rad([[0, '#FFFFFF', 0.7], [1, '#CFE6FF', 0]], {}, 'pg')) + ell(0, -26, 17, 17, K.ball('#FFFFFF', { tag: 'prl' })) + specDot(K, -5, -32, 6, 3, -25, 0.9);
  // 해파리
  const jx = 130, jy = -190;
  s += `<g opacity=".95">` + [-18, -6, 6, 18].map(dx => `<path d="M${jx + dx} ${jy + 4} Q${jx + dx + 10} ${jy + 30} ${jx + dx - 4} ${jy + 56}" fill="none" stroke="#FFC4E8" stroke-width="5" stroke-linecap="round"/>`).join('') +
    `<path d="M${jx - 36} ${jy + 6} A36 38 0 0 1 ${jx + 36} ${jy + 6} Z" fill="${K.ball('#E6A8FF', { tag: 'jf' })}"/>` + specDot(K, jx - 14, jy - 16, 12, 5, -25, 0.6) + `</g>`;
  [[-110, -150, 9], [-90, -196, 6], [-128, -230, 5]].forEach(([x, y, r]) => s += ell(x, y, r, r, 'rgba(255,255,255,.5)') + ell(x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, '#fff'));
  return s;
}
function mapEn(L) {
  const K = kit(L ? 'mapenl' : 'mapen'); const R = route('en', L); seed = 23; FAR = L ? 200 : 250;
  const W = L ? 1600 : 1000, H = L ? 1000 : 1600;
  let s = rect(0, 0, W, H, 0, K.lin([[0, '#2A6FD0'], [0.3, '#2E9BE0'], [0.65, '#2EC9C3'], [1, '#8DEBDF']], 0, 1, 'sea'));
  // 왼쪽 위에서 오는 빛살
  [[120, 160, 60], [260, 220, 40], [400, 180, 30]].forEach(([x, w, h], i) => s += `<path d="M${x} 0 L${x + w * 2.2} 0 L${x + 420 + i * 40} 900 L${x + 150} 900 Z" fill="#FFFFFF" opacity="${0.07 - i * 0.015}"/>`);
  s += ell(130, 40, 220, 90, K.rad([[0, '#FFFFFF', 0.4], [1, '#FFFFFF', 0]], {}, 'glow'));
  // 물결 호
  for (let i = 0; i < (L ? 46 : 40); i++) { const x = rnd() * W, y = L ? 60 + rnd() * 880 : 120 + rnd() * 1450, w = 26 + rnd() * 28; if (!far(x, y, R)) continue; s += `<path d="M${r1(x - w)} ${r1(y)} Q${r1(x - w / 2)} ${r1(y - 12)} ${r1(x)} ${r1(y)} Q${r1(x + w / 2)} ${r1(y + 12)} ${r1(x + w)} ${r1(y)}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="${(0.15 + 0.35 * (y / H)).toFixed(2)}"/>`; }
  // 물고기 그림자·거품
  for (let i = 0; i < 9; i++) { const x = rnd() * W, y = L ? 100 + rnd() * 600 : 150 + rnd() * 900; if (far(x, y, R)) s += fishSil(x, y, 0.7 + rnd() * 0.5, '#134E9C', 0.16); }
  for (let i = 0; i < 18; i++) { const x = rnd() * W, y = (L ? 60 : 100) + rnd() * (L ? 700 : 1100), r = 4 + rnd() * 8; if (far(x, y, R)) s += ell(x, y, r, r, 'rgba(255,255,255,.35)') + ell(x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3, '#fff', 'opacity=".8"'); }
  s += road(R.d, { w: L ? 62 : 70, edge: '#FFFFFF', edgeOp: 0.7, body: '#F6DFA8', hi: '#FFF6DA', dash: '#E4BE72', dashArr: '2 30', dashOp: 0.9 });
  [parasolMark, reefMark, treasureMark, deepMark].forEach((f, i) => { s += g(R.sp[i][0], R.sp[i][1], L ? 0.95 : 1.15, f(K)); });
  return K.svg(s, L ? VBL : VB, 'art map map-en' + (L ? ' map-land' : ''));
}

// ================= 숫자 우주 =================
function planetoid(K, rx, tag) {
  const c = '#8E7BD8';
  return ell(0, 14, rx, rx * 0.3, shade(c, 0.32)) + ell(0, 6, rx, rx * 0.3, K.lin([[0, light(c, 0.25)], [1, shade(c, 0.1)]], 0, 1, 'pt' + tag)) +
    ell(-rx * 0.3, -rx * 0.04, rx * 0.3, rx * 0.07, '#FFFFFF', 'opacity=".25"') + ell(rx * 0.5, rx * 0.03, 22, 6, shade(c, 0.2), 'opacity=".6"');
}
function rocketMark(K) {
  let s = planetoid(K, 150, 'r');
  // 발사 탑
  s += rect(60, -300, 22, 300, 6, K.cyl('#B9B3D6')) + [-250, -190, -130, -70].map(y => rect(60, y, 60, 10, 5, K.plane('#B9B3D6', 0.2, 0.2))).join('');
  s += ell(118, -304, 8, 8, K.ball('#FF5A4E', { tag: 'tl' }));
  // 로켓
  const body = 'M0 -300 C34 -260 40 -190 34 -60 L-34 -60 C-40 -190 -34 -260 0 -300 Z';
  s += path('M-34 -90 C-70 -70 -72 -30 -66 -8 L-30 -50 Z M34 -90 C70 -70 72 -30 66 -8 L30 -50 Z', K.ball('#FF5A4E', { tag: 'fn' }));
  s += path(body, K.ball('#F4F2FA', { tag: 'rb' }));
  s += path('M0 -300 C14 -284 22 -262 26 -240 L-26 -240 C-22 -262 -14 -284 0 -300 Z', K.ball('#FF5A4E', { tag: 'nc' }));
  s += ell(0, -190, 20, 20, K.ball('#FFFFFF', { tag: 'ring' })) + ell(0, -190, 14, 14, K.glass) + specDot(K, -5, -196, 5, 2.4, -25, 0.8);
  s += rect(-30, -90, 60, 10, 5, '#FF5A4E', 'opacity=".8"') + specDot(K, -16, -250, 9, 22, -10, 0.45);
  return s;
}
function moonTownMark(K) {
  let s = planetoid(K, 160, 'm');
  const dome = (x, w, tag) => {
    let o = `<path d="M${x - w} 0 A${w} ${w} 0 0 1 ${x + w} 0 Z" fill="${K.ball('#ECEBF7', { tag: 'dm' + tag, cy: 0.5 })}"/>`;
    o += rect(x - w * 0.7, -w * 0.5, w * 1.4, w * 0.3, w * 0.15, K.glass) + `<path d="M${x - w * 0.55} ${-w * 0.48} L${x - w * 0.3} ${-w * 0.48} L${x - w * 0.5} ${-w * 0.25} Z" fill="#fff" opacity=".3"/>`;
    return o + rect(x + w * 0.4, -w * 0.28, w * 0.28, w * 0.28, w * 0.1, '#9A7BF2') + specDot(K, x - w * 0.4, -w * 0.82, w * 0.3, w * 0.12, -30, 0.55);
  };
  s += dome(-70, 62, 'a') + dome(70, 46, 'b');
  s += rect(-6, -190, 5, 60, 2.5, '#B9B3D6') + `<path d="M-1 -190 L34 -178 L-1 -166 Z" fill="${K.ball('#FFC93C', { tag: 'mf' })}"/>`;
  s += g(0, -280, 0.55, planet(K, 90, 0, 40, '#4F8FE6', null, 'earth'));
  return s;
}
function starMark(K) {
  let s = planetoid(K, 150, 's');
  const star = (cx, cy, R, c, tag) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.5 : R; p.push(r1(cx + Math.cos(a) * rr) + ' ' + r1(cy + Math.sin(a) * rr)); } const pa = `M${p.join(' L')}Z`; return `<path d="${pa}" fill="${K.ball(c, { tag })}" stroke="${K.ball(c, { tag })}" stroke-width="${R * 0.26}" stroke-linejoin="round"/>`; };
  s += ell(0, -170, 150, 150, K.rad([[0, '#FFE27A', 0.55], [1, '#FFE27A', 0]], {}, 'sgl'));
  s += star(0, -170, 80, '#FFC93C', 'bs') + specDot(K, -26, -200, 22, 9, -35, 0.7);
  s += star(-110, -90, 28, '#FFE27A', 's1') + star(116, -110, 24, '#FFD96A', 's2') + star(-70, -270, 18, '#FFF1B0', 's3') + star(96, -250, 16, '#FFF1B0', 's4');
  return s;
}
function ringMark(K) {
  let s = planetoid(K, 130, 'g');
  s += planet(K, 0, -170, 96, '#FF8FB8', '#FFE27A', 'rp', -16);
  s += ell(100, -270, 14, 14, K.ball('#4FD2E0', { tag: 'mn1' })) + ell(-130, -100, 10, 10, K.ball('#FFC93C', { tag: 'mn2' }));
  return s;
}
function mapNum(L) {
  const K = kit(L ? 'mapnuml' : 'mapnum'); const R = route('num', L); seed = 37; FAR = L ? 200 : 250;
  const W = L ? 1600 : 1000, H = L ? 1000 : 1600;
  let s = rect(0, 0, W, H, 0, K.lin([[0, '#1A1650'], [0.5, '#35298A'], [1, '#6A4FC8']], 0, 1, 'sky'));
  s += ell(L ? 1100 : 720, L ? 260 : 420, 520, 190, K.rad([[0, '#C59BFF', 0.38], [1, '#C59BFF', 0]], {}, 'neb'), rot(-30, L ? 1100 : 720, L ? 260 : 420));
  s += ell(L ? 420 : 280, L ? 620 : 1020, 480, 170, K.rad([[0, '#6FD6FF', 0.24], [1, '#6FD6FF', 0]], {}, 'neb2'), rot(24, L ? 420 : 280, L ? 620 : 1020));
  s += ell(L ? 900 : 560, L ? 900 : 1400, 420, 140, K.rad([[0, '#FF9AC8', 0.2], [1, '#FF9AC8', 0]], {}, 'neb3'), rot(-10, L ? 900 : 560, L ? 900 : 1400));
  const st = K.rad([[0, '#FFFFFF', 1], [0.35, '#FFF6D0', 0.75], [1, '#FFF6D0', 0]], {}, 'st');
  for (let i = 0; i < (L ? 150 : 130); i++) {
    const x = rnd() * W, y = rnd() * H, r = 2 + rnd() * 4;
    if (!far(x, y, R) && rnd() < 0.5) continue;
    if (rnd() < 0.1) { const Q = Math.min(r * 1.9, 9) / 1.6 * 1; s += ell(x, y, Q * 2.2, Q * 2.2, st) + `<path d="M${x} ${y - Q * 1.6} Q${x + Q * 0.25} ${y - Q * 0.25} ${x + Q * 1.6} ${y} Q${x + Q * 0.25} ${y + Q * 0.25} ${x} ${y + Q * 1.6} Q${x - Q * 0.25} ${y + Q * 0.25} ${x - Q * 1.6} ${y} Q${x - Q * 0.25} ${y - Q * 0.25} ${x} ${y - Q * 1.6} Z" fill="#FFFBEA"/>`; }
    else s += ell(x, y, r * 2.2, r * 2.2, st);
  }
  s += L ? planet(K, 70, 330, 46, '#4FD2E0', null, 'pa') + planet(K, 1530, 520, 34, '#FFB36B', '#FFE0A8', 'pb', -20) + planet(K, 800, 940, 26, '#FF8FB8', null, 'pc') : planet(K, 90, 560, 46, '#4FD2E0', null, 'pa') + planet(K, 900, 1150, 38, '#FFB36B', '#FFE0A8', 'pb', -20) + planet(K, 880, 1500, 28, '#FF8FB8', null, 'pc');
  s += road(R.d, { w: L ? 56 : 64, edge: '#C59BFF', edgeOp: 0.35, body: '#5B49C0', hi: '#9A86F0', dash: '#FFE27A', dashArr: '1 24', dashOp: 0.95 });
  [[rocketMark, 1.1], [moonTownMark, 1.35], [starMark, 1.1], [ringMark, 1.0]].forEach(([f, k], i) => { s += g(R.sp[i][0], R.sp[i][1], k * (L ? 0.78 : 1), f(K)); });
  return K.svg(s, L ? VBL : VB, 'art map map-num' + (L ? ' map-land' : ''));
}

const MAPS = { ko: mapKo, en: mapEn, num: mapNum };
const cache = new Map();
// worldMap(id) = 세로 1000x1600, worldMap(id, 'land') = 가로 1600x1000 (같은 표지·재질, 지역 4곳이 왼쪽→오른쪽 지그재그)
export function worldMap(worldId, orient) {
  const f = MAPS[worldId];
  if (!f) return null;
  const L = isLand(orient), k = worldId + (L ? ':land' : '');
  if (!cache.has(k)) cache.set(k, f(L));
  return cache.get(k);
}
