// next/art/maps.js — 월드 지도 그림 3장 (T-019), 아트 v3 (scenes3.js 조각 재사용). viewBox 0 0 1000 1600 (세로 기준, 가로 화면은 엔진이 가운데 기준으로 맞춤).
// 그림은 viewBox 밖으로도 이어진다(overflow="visible"): 가로 폭 150%, 세로 높이 100% 까지 땅·하늘·바다·우주 (M2 R5). viewBox·spots 는 그대로.
// 지역 4곳이 아래(지역 1)에서 위(지역 4)로 굽은 길로 이어진다. 표지는 worlds.js 지역과 같다:
//  ko  버스 정류장 · 동물 농장 · 알록달록 시장 · 놀이 공원(대관람차)
//  en  Sunny Beach(파라솔) · Coral Reef(산호) · Treasure Island(보물 상자) · Deep Sea(커다란 조개 + 해파리)
//  num 로켓 발사대 · 달 마을 · 별빛 들판 · 고리 행성
// mapSpots(worldId): 지역 4곳의 표지 발치 {x, y} (0~1 비율). 엔진은 이 점에 자물쇠·별·주인공(지금 지역)을 올린다.
import { kit3, P, el, rc, pa, ln, gloss, shadow, turn } from './kit3.js';
import { grad, cloud, sun, tree, pine, bush, flower, house, fence, star5, planet, earth, coral, brain, kelp, fish, bubble, palm, dome, rock } from './scenes3.js';

const VB = '0 0 1000 1600';
const r1 = v => Math.round(v * 10) / 10;
const SPOTS = {
  ko: [{ x: 0.34, y: 0.85 }, { x: 0.68, y: 0.635 }, { x: 0.32, y: 0.43 }, { x: 0.66, y: 0.215 }],
  en: [{ x: 0.62, y: 0.85 }, { x: 0.3, y: 0.635 }, { x: 0.66, y: 0.43 }, { x: 0.34, y: 0.215 }],
  num: [{ x: 0.36, y: 0.85 }, { x: 0.68, y: 0.635 }, { x: 0.32, y: 0.43 }, { x: 0.64, y: 0.215 }],
};
// 가로판(land, viewBox 0 0 1600 1000): 왼쪽→오른쪽 지그재그. 표지가 위로 솟으니 점 y는 .41~.73 (가로로 넓은 화면에서 위아래가 잘려도 표지가 남도록 아래 여백 .27 확보, M1 R3).
const SPOTS_L = {
  ko: [{ x: 0.125, y: 0.74 }, { x: 0.375, y: 0.54 }, { x: 0.625, y: 0.74 }, { x: 0.875, y: 0.56 }],
  en: [{ x: 0.125, y: 0.46 }, { x: 0.375, y: 0.72 }, { x: 0.625, y: 0.46 }, { x: 0.875, y: 0.72 }],
  num: [{ x: 0.125, y: 0.75 }, { x: 0.375, y: 0.55 }, { x: 0.625, y: 0.75 }, { x: 0.875, y: 0.55 }],
};
const isLand = (o) => o === 'land' || o === 'landscape';
// 가로 지도의 폭: 폰 가로처럼 아주 넓은 화면(비율 1.9 이상)은 2100 으로 그려 지역 4곳이 가운데에 몰리지 않게 (spots 는 비율이라 그대로)
const isWide = () => typeof innerWidth === 'number' && innerWidth / innerHeight >= 1.9;
const landW = () => (isWide() ? 2100 : 1600);
export function mapSpots(worldId, orient) { const S = isLand(orient) ? SPOTS_L : SPOTS; return S[worldId] ? S[worldId].map(p => ({ ...p })) : null; }

// ---------- 길: 지역 사이를 굽이쳐 잇는 부드러운 곡선 (Catmull-Rom → 베지어) ----------
function route(worldId, L) {
  const sp = (L ? SPOTS_L : SPOTS)[worldId].map(p => L ? [p.x * landW(), p.y * 1000] : [p.x * 1000, p.y * 1600]);
  const pts = L ? [[-80, sp[0][1] + 40], ...sp, [landW() + 80, sp[3][1] - 20]] : [[sp[0][0] + (worldId === 'en' ? 60 : -60), 1700], ...sp];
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
  // 화면 끝까지: viewBox 밖에서 들어오는(가로판은 나가기도 하는) 길 꼬리. 안쪽 길 모양은 그대로
  const nums = d.match(/-?[\d.]+/g).map(Number), tail = [];
  const bez = (a, b, c, e) => { for (let t = 0; t <= 1; t += 0.02) { const m = 1 - t; tail.push([0, 1].map(j => m * m * m * a[j] + 3 * m * m * t * b[j] + 3 * m * t * t * c[j] + t * t * t * e[j])); } };
  const s0 = pts[0], h1 = [nums[2], nums[3]], c2 = [s0[0] - (h1[0] - s0[0]) * 1.6, s0[1] - (h1[1] - s0[1]) * 1.6];
  const a = L ? [-2600, s0[1] + 120] : [s0[0] + (worldId === 'en' ? -90 : 90), 3400];
  const c1 = L ? [-1500, s0[1] - 160] : [a[0] - 260, 2500];
  bez(a, c1, c2, s0);
  d = `M${a.map(r1).join(' ')} C${[...c1, ...c2, ...s0].map(r1).join(' ')} ` + d.slice(d.indexOf('C'));
  if (L) {
    const e = pts[pts.length - 1], n = nums.length, q = [2 * e[0] - nums[n - 4], 2 * e[1] - nums[n - 3]], q2 = [3100, e[1] + 220], z = [4200, e[1] - 60];
    bez(e, q, q2, z); d += ` C${[...q, ...q2, ...z].map(r1).join(' ')}`;
  }
  return { d, samples, sp, tail };
}
// 길 그리기: 흰 테두리 띠 → 몸통 → 점선
function road(d, o) {
  return ln(d, '#7A6FA8', o.w + 18, 'opacity=".16" transform="translate(0 8)"') + ln(d, o.edge, o.w + 16) + ln(d, o.body, o.w) +
    ln(d, o.dash, 10, `stroke-dasharray="${o.dashArr || '2 30'}"`);
}
let seed = 11;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let FAR = 250;
const far = (x, y, R) => R.samples.every(q => Math.hypot(q[0] - x, q[1] - y) > (FAR < 250 ? 90 : 120)) && R.sp.every(q => Math.hypot(q[0] - x, (q[1] - y) * 0.8) > FAR);
const g = (x, y, s, body) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})">${body}</g>`;
// 지역 표지 묶음: 엔진이 이 상자에 맞춰 누를 곳·잠금 표시를 올려요 (i = 지역 0~3)
const spot = (i, body) => `<g data-spot="${i}">${body}</g>`;
const post = (K, x, y, w, h, c) => rc(x, y, w, h, w / 2, K.down(c));
const win = (K, x, y, w, h, rx = 14) => rc(x, y, w, h, rx, K.down('glass'), 'stroke="#FFFFFF" stroke-width="7"');

// ================= 빵빵 마을 =================
function busStopMark(K) {
  let s = shadow(K, 0, 6, 170, 22);
  s += rc(-106, -118, 176, 112, 30, K.down('blue')) + win(K, -90, -102, 144, 74, 20) + ln('M-74 -52 L-42 -88', '#FFFFFF', 10, 'opacity=".85"');
  s += post(K, -114, -130, 22, 132, 'blue') + post(K, 56, -130, 22, 132, 'blue');
  s += rc(-90, -42, 144, 24, 12, K.down('orange')) + post(K, -74, -22, 12, 24, 'dark') + post(K, 26, -22, 12, 24, 'dark');
  s += pa('M-140 -128 C-136 -160 -108 -172 -80 -172 L46 -172 C76 -172 100 -160 104 -128 Q104 -114 90 -114 L-126 -114 Q-142 -114 -140 -128Z', K.down('yellow')) + ln('M-116 -144 Q-104 -160 -70 -161', '#FFFFFF', 10, 'opacity=".75"');
  s += post(K, 116, -170, 16, 174, 'dark') + el(124, -186, 40, 40, K.ball('blue')) + el(124, -186, 30, 30, K.ball('white'));
  s += rc(103, -200, 42, 26, 9, K.down('yellow')) + rc(108, -195, 9, 9, 3, P.glass[2]) + rc(120, -195, 9, 9, 3, P.glass[2]) + rc(132, -195, 9, 9, 3, P.glass[2]) + el(112, -173, 5, 5, P.tyre[1]) + el(136, -173, 5, 5, P.tyre[1]) + gloss(108, -209, 9, 4);
  return s;
}
function farmMark(K) {
  let s = shadow(K, 0, 6, 180, 22);
  s += rc(74, -168, 72, 170, 28, K.down('blue')) + pa('M74 -146 C74 -208 146 -208 146 -146 Z', K.ball('red')) + [-112, -74, -36].map(y => rc(74, y, 72, 8, 4, '#FFFFFF', 'opacity=".55"')).join('');
  s += rc(-116, -112, 188, 114, 28, K.down('red'));
  s += pa('M-136 -98 Q-144 -110 -130 -120 L-100 -174 Q-92 -186 -78 -188 L-22 -204 L34 -188 Q48 -186 56 -174 L86 -120 Q100 -110 92 -98 Q86 -90 72 -94 L-116 -94 Q-130 -90 -136 -98Z', K.down('violet')) + ln('M-112 -124 L-86 -170 L-28 -188', '#FFFFFF', 9, 'opacity=".65"');
  s += el(-22, -142, 22, 22, K.down('glass'), 'stroke="#FFFFFF" stroke-width="8"');
  s += rc(-62, -76, 80, 78, 20, K.down('white')) + rc(-52, -66, 60, 68, 13, K.down('orange')) + ln('M-45 -56 L1 -8 M1 -56 L-45 -8', '#FFFFFF', 7);
  s += rc(-164, -48, 70, 50, 22, K.down('yellow')) + rc(-140, -44, 6, 42, 3, P.yellow[2], 'opacity=".5"') + gloss(-148, -36, 10, 5);
  return s;
}
function marketMark(K) {
  let s = shadow(K, 0, 6, 170, 22);
  s += post(K, -112, -170, 18, 172, 'brown') + post(K, 94, -170, 18, 172, 'brown') + rc(-100, -130, 200, 80, 20, K.down('cream'));
  for (let i = 0; i < 6; i++) { const a = -126 + i * 42; s += pa(`M${a} -178 L${a + 42} -178 L${a + 42} -124 Q${a + 42} -98 ${a + 21} -98 Q${a} -98 ${a} -124Z`, K.down(i % 2 ? 'white' : 'red')); }
  s += rc(-134, -198, 268, 34, 17, K.down('red')) + ln('M-116 -186 L10 -186', '#FFFFFF', 8, 'opacity=".65"');
  ['red', 'yellow', 'orange', 'green', 'violet'].forEach((c, i) => { const x = -76 + i * 38, y = -70 - (i % 2) * 5; s += el(x, y, 21, 20, K.ball(c)) + el(x - 6, y - 7, 6, 4, '#FFFFFF', 'opacity=".8"'); });
  s += rc(-118, -62, 236, 64, 22, K.down('orange')) + rc(-100, -48, 200, 10, 5, '#FFFFFF', 'opacity=".45"');
  return s;
}
function parkMark(K) {
  let s = shadow(K, 0, 6, 150, 20);
  const cy = -184, R = 126;
  s += ln(`M-70 -4 L0 ${cy + 6} L70 -4`, P.blue[1], 22) + rc(-92, -16, 184, 20, 10, K.down('blue'));
  s += el(0, cy, R, R, 'none', `stroke="${P.rose[1]}" stroke-width="16"`) + el(0, cy, R * 0.6, R * 0.6, 'none', `stroke="${P.rose[0]}" stroke-width="9"`);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s += ln(`M0 ${cy} L${r1(Math.cos(a) * R)} ${r1(cy + Math.sin(a) * R)}`, P.rose[0], 9); }
  ['red', 'yellow', 'blue', 'green', 'violet', 'orange', 'pink', 'aqua'].forEach((c, i) => { const a = (i * 45 - 90) * Math.PI / 180, x = Math.cos(a) * R, y = cy + Math.sin(a) * R; s += rc(x - 22, y - 8, 44, 40, 17, K.down(c)) + rc(x - 13, y, 26, 14, 7, K.down('glass')); });
  s += el(0, cy, 22, 22, K.ball('yellow')) + gloss(-7, cy - 8, 7, 4);
  return s;
}
const parkDeco = (K) => tree(K, 170, 4, 0.6); // 관람차 옆 나무: 누를 곳 상자에 넣지 않아요

const sizeOf = (L) => (L ? [landW(), 1000] : [1000, 1600]);

// ---------- 화면 끝까지 (viewBox 밖): 가로 폭의 150%, 세로 높이의 100% 까지 ----------
const bleedBox = (W, H) => ({ x0: -1.5 * W, x1: 2.5 * W, y0: -H, y1: 2 * H });
const wide = (B, y0, y1, fill, e = '') => rc(B.x0, y0, B.x1 - B.x0, y1 - y0, 0, fill, e);
// 밖에 드문드문: 격자 + 흔들기. 안쪽(x 30~W-30, y yTop~yBot)은 건너뜀. 난수는 안쪽과 따로라 안쪽 배치는 그대로
function scatter(W, H, o, make) {
  let q = o.seed;
  const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const B = bleedBox(W, H), out = [];
  for (let gy = o.top; gy < (o.bottom ?? B.y1); gy += o.step) for (let gx = B.x0; gx < B.x1; gx += o.step) {
    const x = gx + rr() * o.step * 0.8, y = gy + rr() * o.step * 0.8, t = rr(), k = rr();
    if (rr() > o.p) continue;
    if (x > 40 && x < W - 40 && y < H - 30 && y > (o.inTop ?? -1e9)) continue;
    if (o.road && o.road.some(p => Math.hypot(p[0] - x, p[1] - y) < 130)) continue;
    out.push({ x, y, t, k });
  }
  return out.sort((a, b) => a.y - b.y).map(make).join('');
}
// 언덕 능선: 안쪽 곡선(inner: M 뒤 ~ x=W 까지)을 두고 양옆을 같은 높이의 봉우리로 이어 붙인 한 장의 면 (이음새 없음)
function ridge(B, W, yL, yR, inner, up, bottom, step) {
  let d = `M${B.x0} ${yL}`;
  const n = Math.ceil(-B.x0 / step), w = -B.x0 / n;
  for (let i = 0; i < n; i++) { const a = B.x0 + i * w; d += ` C${r1(a + w * 0.3)} ${yL - up * (i % 2 ? 0.7 : 1)} ${r1(a + w * 0.7)} ${yL - up * (i % 2 ? 0.7 : 1)} ${r1(a + w)} ${yL}`; }
  d += ' ' + inner;
  const m = Math.ceil((B.x1 - W) / step), v = (B.x1 - W) / m;
  for (let i = 0; i < m; i++) { const a = W + i * v; d += ` C${r1(a + v * 0.3)} ${yR - up * (i % 2 ? 1 : 0.7)} ${r1(a + v * 0.7)} ${yR - up * (i % 2 ? 1 : 0.7)} ${r1(a + v)} ${yR}`; }
  return d + ` L${B.x1} ${bottom} L${B.x0} ${bottom} Z`;
}
// 지도 SVG: viewBox 밖 그림이 보이게 (엔진은 화면 쪽에서 잘라요)
const mapSvg = (K, s, L, id) => K.svg(s, L ? `0 0 ${landW()} 1000` : VB, `art map map-${id}` + (L ? ' map-land' : '')).replace('<svg ', '<svg overflow="visible" data-bleed="true" ');

function mapKo(L) {
  const K = kit3(L ? 'mapkol' : 'mapko'); const R = route('ko', L); seed = 11; FAR = L ? 240 : 250;
  const [W, H] = sizeOf(L), top = L ? 250 : 180;
  const B = bleedBox(W, H);
  let s = wide(B, B.y0, H, K.linU('sky', [[0, '#9ED8FF'], [(top - 60) / H, '#CDEBFF'], [(top + 20) / H, '#F6FCFF']], 0, H));
  // 위쪽·양옆 하늘의 구름
  const cl = K.sym('cloud', () => cloud(0, 0, 1));
  s += scatter(W, H, { seed: 5, step: 330, p: 0.45, top: B.y0, bottom: (L ? 140 : 80), inTop: -60 }, o => cl(o.x, o.y, 0.45 + o.k * 0.45));
  s += L ? sun(K, 220, 100, 50) + cloud(700, 90, 0.9) + cloud(1240, 150, 0.65) + cloud(480, 170, 0.5) + cloud(1500, 70, 0.55)
    : sun(K, 180, 70, 40) + cloud(560, 70, 0.75) + cloud(860, 130, 0.55) + cloud(380, 140, 0.45);
  s += pa(L ? ridge(B, W, 270, 240, 'L0 270 C200 190 420 180 620 250 C820 170 1100 170 1300 250 C1440 200 1540 210 1600 240', 70, 400, 460)
    : ridge(B, W, 190, 170, 'L0 190 C120 120 260 110 380 170 C520 100 700 100 840 170 C920 130 960 140 1000 170', 60, 300, 340), K.linU('far', [[0, '#D9F6E0'], [1, '#BDEBCB']], L ? 190 : 110, L ? 400 : 300));
  s += pa(ridge(B, W, top + 20, top, `L0 ${top + 20} C${W * 0.2} ${top - 30} ${W * 0.4} ${top + 30} ${W * 0.55} ${top + 10} C${W * 0.7} ${top - 20} ${W * 0.85} ${top + 20} ${W} ${top}`, 34, B.y1, 520), K.linU('grass', [[0, '#D0F4A8'], [0.4, '#B0E886'], [1, '#8FD968']], top - 20, H));
  s += scatter(W, H, { seed: 9, step: 420, p: 0.8, top: top + 130, inTop: top + 60 }, o => el(o.x, o.y, 140 + o.k * 140, 24 + o.t * 16, o.t < 0.5 ? '#D9F8B4' : '#8FD968', 'opacity=".35"'));
  for (let i = 0; i < 16; i++) s += el(rnd() * W, (L ? 380 : 300) + rnd() * (H - (L ? 400 : 330)), 140 + rnd() * 140, 24 + rnd() * 16, i % 2 ? '#D9F8B4' : '#8FD968', 'opacity=".35"');
  const pond = L ? [W - 330, 880] : [130, 1180];
  s += el(pond[0], pond[1], 126, 46, '#FFF0C4') + el(pond[0], pond[1] - 4, 110, 36, grad(K, 'pond', '#9BEAE6', '#4FBCEC')) + gloss(pond[0] - 55, pond[1] - 16, 24, 7, -10) + el(pond[0] + 40, pond[1] + 6, 22, 8, P.green[1]);
  s += road(R.d, { w: L ? 64 : 74, edge: '#FFFFFF', body: '#FFE3AE', dash: '#FFFFFF' });
  const items = [];
  for (let n = 0; n < 260 && items.length < (L ? 44 : 46); n++) {
    const x = 30 + rnd() * (W - 60), y = L ? 330 + rnd() * 640 : 260 + rnd() * 1300;
    if (!far(x, y, R) || Math.hypot(x - pond[0], (y - pond[1]) * 2) < 190) continue;
    items.push({ x, y, t: rnd() });
  }
  items.sort((a, b) => a.y - b.y).forEach(({ x, y, t }, i) => {
    const sc = (0.3 + (y / H) * 0.36) * (L ? 0.9 : 1);
    if (t < 0.24) s += tree(K, x, y, sc * 0.95);
    else if (t < 0.34) s += pine(K, x, y, sc * 0.85);
    else if (t < 0.52) s += bush(K, x, y, sc);
    else s += flower(K, x, y, ['#FFAFC0', '#FFDD55', '#FFFFFF', '#FF8A78'][i % 4], 1.15) + flower(K, x + 30, y + 10, ['#FFFFFF', '#FFAFC0'][i % 2], 0.9);
  });
  // 밖의 나무·덤불·꽃
  const FL = ['#FFAFC0', '#FFDD55', '#FFFFFF', '#FF8A78'];
  const tr = K.sym('tree', () => tree(K, 0, 0, 1)), pn = K.sym('pine', () => pine(K, 0, 0, 1)), bs = K.sym('bush', () => bush(K, 0, 0, 1));
  const fl = FL.map((c, i) => K.sym('flower' + i, () => flower(K, 0, 0, c, 1.15) + flower(K, 30, 10, FL[(i + 2) % 4], 0.9)));
  s += scatter(W, H, { seed: 31, step: 215, p: 0.68, top: top + 90, inTop: top + 60, road: R.tail }, o => {
    const sc = (0.3 + Math.min(1, o.y / H) * 0.36) * (L ? 0.9 : 1);
    return o.t < 0.24 ? tr(o.x, o.y, sc * 0.95) : o.t < 0.34 ? pn(o.x, o.y, sc * 0.85) : o.t < 0.52 ? bs(o.x, o.y, sc) : fl[Math.floor(o.k * 4)](o.x, o.y, 1);
  });
  [[busStopMark, 1.3], [farmMark, 1.2], [marketMark, 1.15], [parkMark, 1.0, parkDeco]].forEach(([f, k, deco], i) => {
    const at = (body) => g(R.sp[i][0], R.sp[i][1], L ? [1.2, 1.2, 1.3, 1.22][i] : k, body);
    s += spot(i, at(f(K))) + (deco ? at(deco(K)) : '');
  });
  return mapSvg(K, s, L, 'ko');
}

// ================= 영어 바다 =================
function sandIsle(K, rx) {
  return el(0, 12, rx + 30, (rx + 30) * 0.3, '#FFFFFF', 'opacity=".55"') + el(0, 8, rx + 12, (rx + 12) * 0.29, '#D9FBF8') +
    el(0, 2, rx, rx * 0.28, P.sand[2]) + el(0, -4, rx * 0.97, rx * 0.25, grad(K, 'isle', '#FFF4D4', '#FFDF9A')) + gloss(-rx * 0.5, -rx * 0.08, rx * 0.16, rx * 0.04, -8);
}
function parasolMark(K) {
  let s = sandIsle(K, 154);
  s += rc(-9, -170, 18, 172, 9, K.down('white'), 'stroke="#D9D3F0" stroke-width="1.4"');
  const cy = -150;
  [['red', `M-116 ${cy + 26} C-108 ${cy - 34} -60 ${cy - 68} 0 ${cy - 76} C-40 ${cy - 50} -58 ${cy - 16} -58 ${cy + 24} Q-86 ${cy + 4} -116 ${cy + 26}Z`],
    ['white', `M-58 ${cy + 24} C-56 ${cy - 18} -36 ${cy - 56} 0 ${cy - 76} C-6 ${cy - 46} -6 ${cy - 16} 0 ${cy + 26} Q-29 ${cy + 2} -58 ${cy + 24}Z`],
    ['red', `M0 ${cy + 26} C6 ${cy - 16} 6 ${cy - 46} 0 ${cy - 76} C36 ${cy - 56} 56 ${cy - 18} 58 ${cy + 24} Q29 ${cy + 2} 0 ${cy + 26}Z`],
    ['white', `M58 ${cy + 24} C58 ${cy - 16} 40 ${cy - 50} 0 ${cy - 76} C60 ${cy - 68} 108 ${cy - 34} 116 ${cy + 26} Q86 ${cy + 4} 58 ${cy + 24}Z`]].forEach(([c, d]) => s += pa(d, K.down(c)));
  s += el(0, cy - 78, 11, 10, K.ball('yellow')) + gloss(-62, cy - 34, 24, 10, -38);
  s += rc(26, -22, 96, 26, 13, K.down('blue')) + rc(52, -20, 10, 22, 5, '#FFFFFF') + rc(82, -20, 10, 22, 5, '#FFFFFF');
  s += el(-86, -20, 28, 27, K.ball('rose')) + ln('M-110 -28 Q-86 -40 -62 -28', '#FFFFFF', 7) + gloss(-96, -34, 8, 4);
  s += palm(K, 134, -4, 0.55, true);
  return s;
}
function reefMark(K) {
  let s = sandIsle(K, 154);
  s += coral(K, -84, -6, 1.0, 'pink') + coral(K, 70, -4, 1.2, 'orange') + coral(K, -6, 8, 0.75, 'violet');
  s += brain(K, 112, -24, 42, 'yellow') + brain(K, -126, -18, 32, 'aqua') + el(-30, -8, 17, 12, K.ball('rose'));
  [[-60, -190, 11], [-42, -226, 7], [92, -214, 9]].forEach(a => s += bubble(K, ...a));
  return s;
}
function treasureMark(K) {
  let s = sandIsle(K, 164);
  s += palm(K, -96, -4, 0.62);
  s += rc(-12, -74, 136, 76, 22, K.down('brown')) + pa('M-12 -60 C-12 -132 124 -132 124 -60 Q124 -52 114 -52 L-2 -52 Q-12 -52 -12 -60Z', K.ball('brown'));
  s += rc(-14, -68, 140, 18, 9, K.down('yellow')) + rc(10, -112, 18, 112, 9, K.down('yellow')) + rc(84, -112, 18, 112, 9, K.down('yellow'));
  s += rc(38, -66, 36, 36, 12, K.ball('yellow')) + el(56, -53, 6, 6, P.brown[2]) + rc(53, -52, 6, 13, 3, P.brown[2]) + gloss(30, -100, 16, 7);
  s += el(-44, -10, 16, 13, K.ball('yellow')) + el(-24, -2, 16, 12, K.ball('yellow')) + el(142, -6, 15, 12, K.ball('yellow'));
  return s;
}
function deepMark(K) {
  let s = sandIsle(K, 154);
  s += pa('M-6 -18 C-122 -24 -136 -116 -74 -142 C-36 -158 4 -146 0 -116 Z', K.ball('rose')) + pa('M6 -18 C122 -24 136 -116 74 -142 C36 -158 -4 -146 0 -116 Z', K.ball('rose'));
  s += ln('M-20 -34 L-76 -112 M-12 -44 L-40 -128 M20 -34 L76 -112 M12 -44 L40 -128', '#FFFFFF', 8, 'opacity=".6"');
  s += el(0, -18, 92, 20, K.ball('pink')) + el(0, -44, 46, 46, K.rad('pg', [[0.3, '#FFFFFF', 0.9], [1, '#FFFFFF', 0]])) + el(0, -44, 29, 28, K.ball('white')) + gloss(-10, -55, 9, 5);
  const jx = 128, jy = -196;
  s += [-22, -7, 7, 22].map((a, i) => ln(`M${jx + a} ${jy + 6} q${i % 2 ? 9 : -9} 24 0 46`, P.lilac[1], 9)).join('') +
    pa(`M${jx - 44} ${jy + 8} C${jx - 46} ${jy - 52} ${jx + 46} ${jy - 52} ${jx + 44} ${jy + 8} Q${jx + 33} ${jy + 18} ${jx + 22} ${jy + 9} Q${jx + 11} ${jy + 19} ${jx} ${jy + 10} Q${jx - 11} ${jy + 19} ${jx - 22} ${jy + 9} Q${jx - 33} ${jy + 18} ${jx - 44} ${jy + 8}Z`, K.ball('lilac')) + gloss(jx - 18, jy - 20, 13, 7);
  [[-110, -156, 12], [-90, -200, 8], [-126, -232, 6]].forEach(a => s += bubble(K, ...a));
  return s;
}
function mapEn(L) {
  const K = kit3(L ? 'mapenl' : 'mapen'); const R = route('en', L); seed = 23; FAR = L ? 240 : 250;
  const [W, H] = sizeOf(L);
  const B = bleedBox(W, H);
  let s = wide(B, B.y0, B.y1, K.linU('sea', [[0, '#5FB8EE'], [0.35, '#66CFEA'], [0.7, '#7FE0E0'], [1, '#C4F6EE']], 0, H));
  // 햇살: 위아래 모두 옅어지며 끝남 (가장자리에 선이 생기지 않게)
  const rays = [[-1100, 0.1], [-520, 0.16], [120, 0.22], [430, 0.14], [760, 0.1], [1350, 0.14], [1980, 0.1]];
  rays.forEach(([x, o], i) => { const k = 250 / H, top = -0.6 * H; s += pa(`M${r1(x + k * top)} ${top} L${r1(x + 130 + k * top)} ${top} L${x + 500} ${H * 1.2} L${x + 250} ${H * 1.2} Z`,
    K.linU('ray' + i, [[0, '#FFFFFF', 0], [0.6 / 1.6, '#FFFFFF', o], [1, '#FFFFFF', 0]], top, H)); });
  s += el(130, 30, 260, 110, K.rad('glow', [[0, '#FFFFFF', 0.75], [1, '#FFFFFF', 0]]));
  for (let i = 0; i < (L ? 46 : 40); i++) { const x = rnd() * W, y = L ? 60 + rnd() * 880 : 120 + rnd() * 1450, w = 28 + rnd() * 26; if (!far(x, y, R)) continue; s += ln(`M${r1(x - w)} ${r1(y)} q${r1(w / 2)} -13 ${r1(w)} 0 t${r1(w)} 0`, '#FFFFFF', 7, 'opacity=".7"'); }
  for (let i = 0; i < 12; i++) { const x = rnd() * W, y = L ? 100 + rnd() * 700 : 150 + rnd() * 1300; if (far(x, y, R)) s += fish(r1(x), r1(y), r1(0.8 + rnd() * 0.5), ['#FFE48A', '#FFC0D0', '#FFFFFF'][i % 3], 0.9); }
  for (let i = 0; i < 20; i++) { const x = rnd() * W, y = (L ? 60 : 100) + rnd() * (L ? 800 : 1300), q = 6 + rnd() * 10; if (far(x, y, R)) s += bubble(K, r1(x), r1(y), r1(q)); }
  // 밖의 물결·물고기·공기 방울
  const wv = K.sym('wave', () => ln('M-40 0 q20 -13 40 0 t40 0', '#FFFFFF', 7, 'opacity=".7"'));
  const fs = ['#FFE48A', '#FFC0D0', '#FFFFFF'].map((c, i) => K.sym('fish' + i, () => fish(0, 0, 1, c, 0.9)));
  const bb = K.sym('bubble', () => bubble(K, 0, 0, 10));
  s += scatter(W, H, { seed: 41, step: 240, p: 0.75, top: B.y0, road: R.tail }, o => o.t < 0.6 ? wv(o.x, o.y, 0.8 + o.k * 0.5) : o.t < 0.76 ? fs[Math.floor(o.k * 3)](o.x, o.y, 0.8 + o.k * 0.5) : bb(o.x, o.y, 0.7 + o.k));
  s += road(R.d, { w: L ? 62 : 70, edge: '#FFFFFF', body: '#FFE3AE', dash: '#F9A54E' });
  // 밖의 작은 섬 (야자수 · 산호 · 바위)
  const isle = [() => sandIsle(K, 120) + palm(K, -30, -4, 0.55), () => sandIsle(K, 110) + coral(K, -40, -4, 0.8, 'pink') + coral(K, 40, 0, 0.65, 'orange') + brain(K, 0, -8, 26, 'yellow'),
    () => sandIsle(K, 100) + rock(K, -10, 0, 0.6) + palm(K, 50, -2, 0.42, true)].map((f, i) => K.sym('isle' + i, f));
  s += scatter(W, H, { seed: 57, step: 620, p: 0.6, top: B.y0 + 300, road: R.tail }, o => (o.x > -160 && o.x < W + 160 && o.y < H + 120) ? '' : isle[Math.floor(o.t * 3)](o.x, o.y, 0.7 + o.k * 0.45));
  [parasolMark, reefMark, treasureMark, deepMark].forEach((f, i) => { s += spot(i, g(R.sp[i][0], R.sp[i][1], L ? 1.08 : 1.15, f(K))); });
  return mapSvg(K, s, L, 'en');
}

// ================= 숫자 우주 =================
function planetoid(K, rx) {
  return el(0, 18, rx, rx * 0.3, P.violet[2]) + el(0, 8, rx, rx * 0.3, P.violet[1]) + el(0, 0, rx, rx * 0.28, grad(K, 'plat', '#F4F0FF', '#C7B6F8')) +
    el(rx * 0.55, rx * 0.04, 26, 8, P.moon[2], 'opacity=".7"') + el(-rx * 0.6, -rx * 0.03, 18, 6, P.moon[2], 'opacity=".7"') + gloss(-rx * 0.45, -rx * 0.1, rx * 0.16, rx * 0.04, -8);
}
function rocketMark(K) {
  let s = planetoid(K, 156);
  s += rc(62, -290, 28, 292, 13, K.down('white')) + [-240, -180, -120, -60].map(y => rc(60, y, 70, 14, 7, K.down('yellow'))).join('') + el(76, -298, 14, 13, K.ball('red'));
  s += pa('M-34 -116 C-78 -96 -82 -46 -74 -18 Q-68 -6 -56 -16 L-24 -46 Z M34 -116 C78 -96 82 -46 74 -18 Q68 -6 56 -16 L24 -46 Z', K.down('red'));
  s += rc(-22, -54, 44, 30, 12, K.down('dark'));
  s += pa('M0 -306 C36 -286 50 -230 48 -170 C47 -110 40 -70 34 -54 Q30 -44 18 -44 L-18 -44 Q-30 -44 -34 -54 C-40 -70 -47 -110 -48 -170 C-50 -230 -36 -286 0 -306Z', K.ball('white'), 'stroke="#D9D3F0" stroke-width="1.4"');
  s += pa('M0 -306 C18 -296 30 -278 38 -252 Q0 -236 -38 -252 C-30 -278 -18 -296 0 -306Z', K.ball('red'));
  s += el(0, -184, 29, 29, K.ball('blue')) + el(0, -184, 19, 19, K.down('glass')) + gloss(-6, -191, 7, 4) + rc(-44, -108, 88, 20, 10, K.down('blue')) + gloss(-24, -228, 7, 18, 14);
  return s;
}
function moonTownMark(K) {
  let s = planetoid(K, 168);
  s += dome(K, -66, -4, 68, 'white', 'blue') + dome(K, 74, 0, 52, 'rose', 'white');
  s += rc(8, -178, 8, 80, 4, K.down('white')) + pa('M16 -176 L52 -166 Q58 -162 52 -158 L16 -146Z', K.down('yellow'));
  s += earth(K, 8, -244, 34);
  return s;
}
function starMark(K) {
  let s = planetoid(K, 156);
  s += el(0, -170, 160, 160, K.rad('sgl', [[0.2, '#FFF3B0', 0.75], [1, '#FFF3B0', 0]]));
  s += star5(K, 0, -168, 82) + star5(K, -108, -84, 28, 'orange') + star5(K, 116, -106, 24) + star5(K, -74, -272, 18, 'pink') + star5(K, 96, -252, 17, 'aqua');
  return s;
}
function ringMark(K) {
  return planetoid(K, 134) + planet(K, 0, -168, 94, 'rose', 'yellow', -16) + el(100, -272, 17, 17, K.ball('aqua')) + el(-126, -96, 13, 13, K.ball('yellow')) + gloss(94, -278, 5, 3);
}
function mapNum(L) {
  const K = kit3(L ? 'mapnuml' : 'mapnum'); const R = route('num', L); seed = 37; FAR = L ? 240 : 250;
  const [W, H] = sizeOf(L);
  const B = bleedBox(W, H);
  let s = wide(B, B.y0, B.y1, K.linU('sky', [[0, '#5258C4'], [0.5, '#7B70DE'], [1, '#B9A0F2']], 0, H));
  const neb = (id, c, x, y, rx, ry, a) => el(x, y, rx, ry, K.rad(id, [[0, c, 0.45], [1, c, 0]]), turn(a, x, y));
  s += neb('n1', '#F0C8FF', L ? 1100 : 720, L ? 260 : 420, 540, 200, -30) + neb('n2', '#9CEBFF', L ? 420 : 280, L ? 620 : 1020, 500, 180, 24) + neb('n3', '#FFC0DC', L ? 900 : 560, L ? 900 : 1400, 440, 150, -10);
  [[-600, 0.2, 'n1'], [-1300, 0.7, 'n2'], [W + 600, 0.35, 'n3'], [W + 1300, 0.8, 'n1'], [W * 0.3, -0.45, 'n2'], [W * 0.7, 1.45, 'n1'], [-500, 1.3, 'n3'], [W + 500, 1.3, 'n2']].forEach(([x, y, id], i) => {
    s += neb(id, { n1: '#F0C8FF', n2: '#9CEBFF', n3: '#FFC0DC' }[id], x, y * H, 500, 180, (i % 2 ? 24 : -26));
  });
  const tw = K.rad('tw', [[0, '#FFFFFF', 1], [0.4, '#FFFFFF', 0.7], [1, '#FFFFFF', 0]]);
  for (let i = 0; i < (L ? 130 : 120); i++) { const x = rnd() * W, y = rnd() * H, q = 4 + rnd() * 8; if (!far(x, y, R) && rnd() < 0.5) continue; s += el(r1(x), r1(y), r1(q), r1(q), tw); }
  s += L ? planet(K, 70, 330, 46, 'aqua') + planet(K, W - 70, 520, 34, 'orange', 'cream', -20) + planet(K, W / 2, 940, 26, 'rose')
    : planet(K, 90, 560, 46, 'aqua') + planet(K, 890, 1150, 38, 'orange', 'cream', -20) + planet(K, 880, 1500, 28, 'rose');
  // 밖의 반짝이·행성
  const tk = K.sym('tw', () => el(0, 0, 8, 8, tw));
  s += scatter(W, H, { seed: 71, step: 165, p: 0.6, top: B.y0, road: R.tail }, o => tk(o.x, o.y, 0.55 + o.k * 0.9));
  const pl = [['aqua', 'cream'], ['orange', 'cream'], ['rose', 'yellow'], ['yellow', null]].map(([c, ring], i) => K.sym('planet' + i, () => planet(K, 0, 0, 40, c, i % 2 ? null : ring, -16)));
  s += scatter(W, H, { seed: 83, step: 520, p: 0.55, top: B.y0, road: R.tail }, o => (o.x > -90 && o.x < W + 90 && o.y > -90 && o.y < H + 90) ? '' : pl[Math.floor(o.t * 4)](o.x, o.y, 0.55 + o.k * 0.65));
  s += road(R.d, { w: L ? 56 : 64, edge: '#FFFFFF', body: '#C7B6F8', dash: '#FFDD55', dashArr: '1 30' });
  // 밖의 작은 별·소행성
  const ast = [() => planetoid(K, 90) + dome(K, -16, -4, 36, 'white', 'blue'), () => planetoid(K, 80) + star5(K, 0, -46, 26), () => planetoid(K, 70) + star5(K, -18, -30, 14, 'orange') + star5(K, 24, -44, 11, 'aqua')].map((f, i) => K.sym('ast' + i, f));
  s += scatter(W, H, { seed: 97, step: 640, p: 0.55, top: B.y0 + 300, road: R.tail }, o => (o.x > -130 && o.x < W + 130 && o.y < H + 100) ? '' : ast[Math.floor(o.t * 3)](o.x, o.y, 0.7 + o.k * 0.5));
  [[rocketMark, 1.1], [moonTownMark, 1.3], [starMark, 1.1], [ringMark, 1.0]].forEach(([f, k], i) => { s += spot(i, g(R.sp[i][0], R.sp[i][1], L ? 1.15 : k, f(K))); });
  return mapSvg(K, s, L, 'num');
}

const MAPS = { ko: mapKo, en: mapEn, num: mapNum };
const cache = new Map();
// worldMap(id) = 세로 1000x1600, worldMap(id, 'land') = 가로 1600x1000 (같은 표지·재질, 지역 4곳이 왼쪽→오른쪽 지그재그)
export function worldMap(worldId, orient) {
  const f = MAPS[worldId];
  if (!f) return null;
  const L = isLand(orient), k = worldId + (L ? ':land' + landW() : '');
  if (!cache.has(k)) cache.set(k, f(L));
  return cache.get(k);
}
