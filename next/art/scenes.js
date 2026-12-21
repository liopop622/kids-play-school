// next/art/scenes.js — 배경 (viewBox 0 0 1600 1000) v2, M0 라운드 2.
// 규칙 (STYLE.md 9절): 3층 깊이 — 원경(하늘·먼 산, 옅고 푸르게 + 안개) / 중경(집·나무·주제 표지) / 근경(바닥 띠·앞 소품, 진하게).
// 세로 화면 안전 폭 x 570~1030 안에 주제 표지의 일부가 반드시 들어온다. 바닥선 GROUND[id] (0~1) 높이에 소품이 선다.
// 바닥선 위아래 ±70 (소품 발 자리) 가운데 x 520~1080 에는 큰 물체를 두지 않는다 (소품과 겹치지 않게).
// 빛은 언제나 왼쪽 위. 해에는 얼굴이 없다.
import { C, kit, ell, path, rect, rot, specDot, roundBox, box3, light, shade, mix, r1 } from './kit.js';

const VB = '0 0 1600 1000';
const A3 = [0.95, -0.17], B3 = [-0.74, -0.2];
const pt = a => a.map(v => r1(v)).join(',');
const g = (tr, body) => `<g transform="${tr}">${body}</g>`;
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// ---------------- 공통 조각 ----------------
function sun(K, x, y, r, c = '#FFE27A') {
  return ell(x, y, r * 3.6, r * 3.6, K.rad([[0, '#FFF6D0', 0.8], [0.35, '#FFF1C0', 0.3], [1, '#FFF1C0', 0]], {}, 'sunglow')) +
    ell(x, y, r * 1.35, r * 1.35, K.rad([[0.7, '#FFF6D0', 0.6], [1, '#FFF6D0', 0]], {}, 'sunring')) +
    ell(x, y, r, r, K.rad([[0, '#FFFDF0'], [0.55, c], [1, shade(c, 0.1)]], { cx: 0.42, cy: 0.4, r: 0.6 }, 'sun'));
}

function cloud(K, x, y, s = 1, op = 1) {
  const f = K.rad([[0, '#FFFFFF'], [0.6, '#FFFFFF'], [1, '#DDE7F6']], { cx: 0.42, cy: 0.3, r: 0.7 }, 'cl');
  const puffs = [[-70, 10, 46, 34], [-20, -14, 56, 46], [40, -4, 50, 40], [86, 14, 38, 28], [10, 20, 92, 26]];
  return `<g opacity="${op}" transform="translate(${x} ${y}) scale(${s})">` + ell(4, 38, 118, 9, '#9FB2D6', 'opacity=".22"') +
    puffs.map(([a, b, rx, ry]) => ell(a, b, rx, ry, f)).join('') + specDot(K, -24, -40, 26, 9, -12, 0.55) + `</g>`;
}

const hill = (K, d, c, tag, x2 = 0) => path(d, K.lin([[0, light(c, 0.22)], [0.55, c], [1, shade(c, 0.1)]], x2, 1, tag));
const haze = (K, y0, y1, c = '#FFF6E6', op = 0.5, tag = 'hz') => rect(0, y0, 1600, y1 - y0, 0, K.lin([[0, c, 0], [1, c, op]], 0, 1, tag));

function tree(K, x, y, s = 1, gc = '#5BBE5A', fade = 0) {
  const leaf = K.ball(gc, { tag: 'tr' + gc.slice(1) }), back = K.ball(shade(gc, 0.14), { tag: 'tb' + gc.slice(1) });
  return `<g transform="translate(${x} ${y}) scale(${s})"${fade ? ` opacity="${1 - fade}"` : ''}>` + ell(6, 0, 66, 11, '#2A3A2A', 'opacity=".16"') +
    path('M-11 2 L-8 -78 L8 -78 L11 2 Q0 6 -11 2 Z', K.cyl('#9A6A44')) +
    ell(-40, -104, 40, 36, back) + ell(40, -108, 40, 36, back) +
    ell(-34, -96, 42, 38, leaf) + ell(32, -100, 42, 38, leaf) + ell(0, -140, 52, 48, leaf) + ell(-4, -96, 40, 30, leaf) +
    specDot(K, -20, -166, 22, 9, -20, 0.45) + specDot(K, -50, -110, 12, 5, -20, 0.3) + `</g>`;
}

function pine(K, x, y, s = 1, gc = '#3FAE6A') {
  const a = K.ball(gc, { tag: 'pn' + gc.slice(1), cx: 0.35, cy: 0.3 });
  return `<g transform="translate(${x} ${y}) scale(${s})">` + ell(4, 0, 46, 8, '#2A3A2A', 'opacity=".15"') + rect(-7, -40, 14, 42, 6, K.cyl('#9A6A44')) +
    [[-150, 44], [-108, 56], [-62, 66]].map(([yy, w]) => `<path d="M0 ${yy - 50} L${w} ${yy + 18} L${-w} ${yy + 18} Z" fill="${a}" stroke="${a}" stroke-width="18" stroke-linejoin="round"/>`).join('') + `</g>`;
}

function shrub(K, x, y, s = 1, gc = '#5BBE5A') {
  const m = K.ball(gc, { tag: 'sh' + gc.slice(1) }), b = K.ball(shade(gc, 0.14), { tag: 'shb' + gc.slice(1) });
  return `<g transform="translate(${x} ${y}) scale(${s})">` + ell(0, 2, 80, 10, '#2A3A2A', 'opacity=".15"') +
    ell(-20, -44, 38, 34, b) + ell(30, -40, 36, 32, b) + ell(-46, -24, 34, 28, m) + ell(0, -30, 44, 36, m) + ell(48, -22, 32, 26, m) +
    specDot(K, -14, -58, 16, 6, -20, 0.4) + `</g>`;
}

function flower(K, x, y, c, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` + path('M-1.5 0 L-1.5 22 L1.5 22 L1.5 0 Z', '#4FA34A') +
    [0, 72, 144, 216, 288].map(a => ell(Math.cos(a * Math.PI / 180) * 9, Math.sin(a * Math.PI / 180) * 9, 8, 8, K.ball(c, { tag: 'fl' + c.slice(1) }))).join('') +
    ell(0, 0, 5.5, 5.5, K.ball('#FFB43D', { tag: 'flc' })) + `</g>`;
}

function tuft(x, y, s, c) {
  return `<path d="M${x - 14 * s} ${y} Q${x - 12 * s} ${y - 22 * s} ${x - 20 * s} ${y - 34 * s} Q${x - 4 * s} ${y - 20 * s} ${x - 2 * s} ${y - 6 * s} Q${x} ${y - 30 * s} ${x + 4 * s} ${y - 44 * s} Q${x + 10 * s} ${y - 24 * s} ${x + 6 * s} ${y - 4 * s} Q${x + 14 * s} ${y - 22 * s} ${x + 24 * s} ${y - 30 * s} Q${x + 18 * s} ${y - 12 * s} ${x + 16 * s} ${y} Z" fill="${c}"/>`;
}

// 집: 3/4 상자 + 박공 지붕(처마 내밀기) + 굴뚝 + 창틀·꽃상자 + 문 차양. (x,y) = 앞-가까운-아래 모서리
function house(K, x, y, wall, roof, s = 1, o = {}) {
  const L = o.L || 180, W = o.W || 120, H = o.H || 130, RH = o.RH || 78;
  const b = { O: [0, 0], A: A3, B: B3, L, W, H };
  const bx = box3(b), p = bx.p;
  const win = (wx, wy, w, h) => rect(wx - 4, wy - 4, w + 8, h + 8, 9, '#FFFFFF', 'opacity=".9"') + rect(wx, wy, w, h, 7, K.glass) +
    rect(wx + w / 2 - 1.5, wy, 3, h, 1.5, '#FFFFFF', 'opacity=".8"') + `<path d="M${wx + 4} ${wy + 4} L${wx + 14} ${wy + 4} L${wx + 4} ${wy + 22} Z" fill="#fff" opacity=".3"/>`;
  const box = (wx, wy, w) => rect(wx - 6, wy, w + 12, 12, 5, K.plane('#B97A4A', 0.2, 0.2)) +
    [0.2, 0.5, 0.8].map((f, i) => ell(wx + w * f, wy - 2, 8, 7, K.ball(['#FF8FA3', '#FFD43F', '#FF6B6B'][i], { tag: 'wb' + i }))).join('');
  let s0 = ell(L * 0.3, 8, L * 0.85, 16, '#3A2A4A', 'opacity=".13"');
  s0 += roundBox(K, b, wall, {
    side: win(18, 30, 42, 40) + box(18, 74, 42) + win(L - 62, 30, 42, 40) + box(L - 62, 74, 42) +
      rect(L / 2 - 17, 56, 34, H - 56 - 2, 12, K.plane(o.door || roof, 0.25, 0.2)) + ell(L / 2 + 9, H - 34, 3, 3, '#FFF4C2') +
      rect(L / 2 - 26, 44, 52, 9, 4.5, K.plane(shade(roof, 0.05), 0.3, 0.2)),
    front: win(W / 2 - 24, 40, 48, 44),
  }, { r: 12, round: 12 });
  const ov = 12;
  const t0 = p(-ov, -ov * 0.6, H), t1 = p(L + ov, -ov * 0.6, H), t2 = p(L + ov, W + ov * 0.6, H), t3 = p(-ov, W + ov * 0.6, H);
  const r0 = p(-ov, W / 2, H + RH), r1x = p(L + ov, W / 2, H + RH);
  const g0 = p(0, 0, H), g3 = p(0, W, H), gr = p(0, W / 2, H + RH - 8);
  // 박공 앞면 (벽색)
  s0 += `<polygon points="${pt(g0)} ${pt(g3)} ${pt(gr)}" fill="${K.plane(light(wall, 0.12), 0.2, 0.1)}" stroke="${light(wall, 0.12)}" stroke-width="8" stroke-linejoin="round"/>`;
  s0 += `<circle cx="${r1((g0[0] + g3[0] + gr[0]) / 3)}" cy="${r1((g0[1] + g3[1] + gr[1]) / 3 + 6)}" r="13" fill="${K.glass}"/>`;
  // 굴뚝
  const ck = p(L * 0.7, W * 0.25, H + RH * 0.55);
  s0 += rect(ck[0] - 13, ck[1] - 56, 26, 60, 8, K.cyl(shade(roof, 0.2))) + rect(ck[0] - 16, ck[1] - 62, 32, 12, 6, K.plane(shade(roof, 0.3), 0.2, 0.2));
  // 뒤 지붕면 · 앞 지붕면 (둥근 처마: 굵은 round stroke)
  s0 += `<polygon points="${pt(t3)} ${pt(r0)} ${pt(r1x)} ${pt(t2)}" fill="${shade(roof, 0.22)}" stroke="${shade(roof, 0.22)}" stroke-width="16" stroke-linejoin="round"/>`;
  const fr = K.lin([[0, light(roof, 0.3)], [0.5, roof], [1, shade(roof, 0.14)]], 0, 1, 'rf' + roof.slice(1));
  s0 += `<polygon points="${pt(t0)} ${pt(r0)} ${pt(r1x)} ${pt(t1)}" fill="${fr}" stroke="${fr}" stroke-width="16" stroke-linejoin="round"/>`;
  // 기와 줄
  for (let k = 1; k < 4; k++) { const f = k / 4; const a = [t0[0] + (r0[0] - t0[0]) * f, t0[1] + (r0[1] - t0[1]) * f], bb = [t1[0] + (r1x[0] - t1[0]) * f, t1[1] + (r1x[1] - t1[1]) * f]; s0 += `<path d="M${pt(a)} L${pt(bb)}" stroke="${light(roof, 0.35)}" stroke-width="3" stroke-linecap="round" opacity=".45"/>`; }
  s0 += `<path d="M${pt(r0)} L${pt(r1x)}" stroke="${light(roof, 0.5)}" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"${o.op ? ` opacity="${o.op}"` : ''}>${s0}</g>`;
}

function fence(K, x0, x1, y, h = 60, c = '#FFF6E6') {
  let s = rect(x0, y - h * 0.72, x1 - x0, 9, 4.5, K.plane(shade(c, 0.06), 0.2, 0.25)) + rect(x0, y - h * 0.36, x1 - x0, 9, 4.5, K.plane(shade(c, 0.06), 0.2, 0.25));
  for (let x = x0 + 10; x < x1; x += 36) s += path(`M${x - 9} ${y} L${x - 9} ${y - h + 10} Q${x} ${y - h - 4} ${x + 9} ${y - h + 10} L${x + 9} ${y} Z`, K.cyl(c));
  return s;
}

function lamp(K, x, y, h = 300) {
  return ell(x, y, 34, 6, '#2A1532', 'opacity=".15"') + rect(x - 14, y - 22, 28, 24, 10, K.cyl('#6E7AA8')) + rect(x - 6, y - h, 12, h - 10, 6, K.cyl('#7D89B6')) +
    path(`M${x} ${y - h + 4} Q${x} ${y - h - 34} ${x + 40} ${y - h - 34}`, 'none', `stroke="${K.cyl('#7D89B6')}" stroke-width="10" stroke-linecap="round"`) +
    ell(x + 44, y - h - 24, 36, 36, K.rad([[0, '#FFF3B0', 0.5], [1, '#FFF3B0', 0]], {}, 'lglow')) +
    path(`M${x + 24} ${y - h - 30} L${x + 64} ${y - h - 30} Q${x + 60} ${y - h - 14} ${x + 44} ${y - h - 12} Q${x + 28} ${y - h - 14} ${x + 24} ${y - h - 30} Z`, K.ball('#FFE680', { tag: 'lmp' }));
}

// decor=false(세기 장면): 셀 수 있어 보이는 큰 장식(해·구름·행성·달·큰 별·별꽃·불가사리)을 뺀다. scene(id,{decor:false})
let DECOR = true;
const D = (s) => (DECOR ? s : '');
export function buildScene(id, decor = true) { const f = SCENES[id]; if (!f) return null; DECOR = decor !== false; try { return f(); } finally { DECOR = true; } }

function stars(K, n, y1, s0 = 7, big = 0.12) {
  seed = s0;
  const st = K.rad([[0, '#FFFFFF', 1], [0.35, '#F2F6FF', 0.75], [1, '#F2F6FF', 0]], {}, 'st');
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = rnd() * 1600, y = rnd() * y1, r = 2 + rnd() * 4.5;
    if (rnd() < big) { const R = Math.min(r * 1.9, 9); s += ell(x, y, R * 2.2, R * 2.2, st) + `<path d="M${x} ${y - R * 1.6} Q${x + R * 0.25} ${y - R * 0.25} ${x + R * 1.6} ${y} Q${x + R * 0.25} ${y + R * 0.25} ${x} ${y + R * 1.6} Q${x - R * 0.25} ${y + R * 0.25} ${x - R * 1.6} ${y} Q${x - R * 0.25} ${y - R * 0.25} ${x} ${y - R * 1.6} Z" fill="#FFFFFF"/>`; }
    else s += ell(x, y, r * 2.2, r * 2.2, st);
  }
  return s;
}

function planet(K, x, y, r, c, ring, tag, tilt = -14) {
  let s = '';
  const rg = (front) => `<g ${rot(tilt, x, y)}><path d="M${x - r * 1.75} ${y} A${r * 1.75} ${r * 0.34} 0 0 ${front ? 0 : 1} ${x + r * 1.75} ${y}" fill="none" stroke="${front ? ring : shade(ring, 0.18)}" stroke-width="${r * 0.13}" stroke-linecap="round"/>` +
    (front ? `<path d="M${x - r * 1.5} ${y + r * 0.06} A${r * 1.5} ${r * 0.27} 0 0 0 ${x + r * 1.5} ${y + r * 0.06}" fill="none" stroke="${light(ring, 0.4)}" stroke-width="${r * 0.04}" stroke-linecap="round" opacity=".7"/>` : '') + `</g>`;
  if (ring) s += rg(false);
  s += ell(x, y, r, r, K.ball(c, { tag }));
  const cp = K.clip(`<circle cx="${x}" cy="${y}" r="${r}"/>`, 'pc' + tag);
  s += `<g clip-path="${cp}">` + ell(x + r * 0.1, y - r * 0.3, r * 1.2, r * 0.12, light(c, 0.3), 'opacity=".45"') + ell(x - r * 0.1, y + r * 0.2, r * 1.2, r * 0.1, shade(c, 0.12), 'opacity=".4"') + `</g>`;
  s += specDot(K, x - r * 0.38, y - r * 0.42, r * 0.3, r * 0.14, -30, 0.55);
  if (ring) s += rg(true);
  return s;
}

function crater(K, x, y, w, c) {
  return ell(x, y, w, w * 0.3, K.lin([[0, shade(c, 0.22)], [1, light(c, 0.2)]], 0, 1, 'cr' + c.slice(1))) +
    ell(x + w * 0.05, y + w * 0.05, w * 0.78, w * 0.18, shade(c, 0.12), 'opacity=".55"') +
    path(`M${x - w} ${y} A${w} ${w * 0.3} 0 0 0 ${x + w} ${y}`, 'none', `stroke="${light(c, 0.35)}" stroke-width="${w * 0.07}" opacity=".7"`);
}

function boulder(K, x, y, s, c) {
  return `<g transform="translate(${x} ${y}) scale(${s})">` + ell(10, 0, 92, 12, '#2A1532', 'opacity=".16"') +
    path('M-80 0 C-90 -50 -50 -92 0 -90 C50 -88 86 -50 80 0 Z', K.ball(c, { tag: 'bo' + c.slice(1), cx: 0.36, cy: 0.3 })) +
    path('M40 0 C40 -30 60 -46 84 -44 C104 -40 112 -18 104 0 Z', K.ball(shade(c, 0.08), { tag: 'bo2' + c.slice(1) })) +
    specDot(K, -34, -62, 22, 9, -25, 0.4) + `</g>`;
}

// ---------------- 빵빵 마을: 버스 정류장 ----------------
// 바닥선 0.84 (y 840) = 가까운 인도 연석. 정류장은 가운데(x 570~1020), 표지판 x 1075.
function townBase(K, opt = {}) {
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#7EC8FF'], [0.42, '#BDE5FF'], [0.66, '#FFF1D8']], 0, 1, 'sky'));
  s += D(sun(K, 300, 170, 64) + cloud(K, 640, 140, 1.1) + cloud(K, 1200, 100, 0.9, 0.95) + cloud(K, 1470, 240, 0.7, 0.9) + cloud(K, 110, 320, 0.6, 0.85));
  // 원경: 먼 산 + 먼 마을 실루엣
  s += hill(K, 'M0 560 C140 470 300 450 460 520 C600 430 820 420 980 500 C1120 430 1340 430 1600 520 L1600 700 L0 700 Z', '#AFCFE6', 'far');
  s += hill(K, 'M0 610 C200 540 420 540 600 590 C780 520 1020 520 1200 580 C1360 530 1500 540 1600 570 L1600 700 L0 700 Z', '#B8E0C8', 'h1');
  [[620, 588, '#E6D9F2'], [690, 580, '#F2E2D0'], [760, 586, '#DCE8F6'], [880, 576, '#F2DCDC'], [950, 582, '#E6E0F6']].forEach(([x, y, c], i) => {
    s += rect(x, y - 34, 46, 40, 6, c, 'opacity=".85"') + path(`M${x - 4} ${y - 32} L${x + 23} ${y - 54} L${x + 50} ${y - 32} Z`, shade(c, 0.15), 'opacity=".85"');
  });
  s += pine(K, 560, 600, 0.5, '#8CC7A0') + pine(K, 1040, 596, 0.55, '#8CC7A0') + pine(K, 1080, 600, 0.42, '#8CC7A0');
  s += haze(K, 480, 700, '#FFF6E6', 0.5, 'haze');
  return s;
}

function busStop() {
  const K = kit('sc-busstop');
  let s = townBase(K);
  // 중경: 잔디 + 집 + 나무 + 울타리
  s += rect(0, 640, 1600, 70, 0, K.lin([[0, '#9BDA7A'], [1, '#7CC764']], 0, 1, 'grass0'));
  s += house(K, 120, 708, '#FFB4A2', '#E8574C', 0.82) + house(K, 1250, 704, '#D8C8FF', '#4F8BE0', 0.8, { door: '#FF8A3D' });
  s += house(K, 1500, 712, '#FFE08A', '#E8574C', 0.7);
  s += tree(K, 420, 712, 0.95, '#5BBE5A') + tree(K, 1130, 706, 0.8, '#66C45E') + pine(K, 40, 712, 0.9, '#4FAE5C');
  s += fence(K, 300, 560, 708, 46) + fence(K, 1040, 1180, 708, 46);
  s += shrub(K, 600, 712, 0.7, '#6CC04A') + shrub(K, 1010, 710, 0.6, '#5BBE5A');
  // 먼 인도 → 도로 → 연석 → 가까운 인도
  s += rect(0, 706, 1600, 36, 0, K.lin([[0, '#FFF1DA'], [1, '#EAD6B8']], 0, 1, 'walk1'));
  s += rect(0, 740, 1600, 92, 0, K.lin([[0, '#7F7A99'], [0.5, '#8D88A6'], [1, '#77728F']], 0, 1, 'road'));
  for (let x = 30; x < 1600; x += 190) s += rect(x, 780, 104, 10, 5, '#FFF4D6', 'opacity=".9"');
  s += rect(0, 830, 1600, 18, 0, K.lin([[0, '#FFFDF6'], [1, '#DCCDB4']], 0, 1, 'curb'));
  s += rect(0, 848, 1600, 90, 0, K.lin([[0, '#F6E3C4'], [1, '#EBD2AA']], 0, 1, 'walk2'));
  for (let x = 60; x < 1600; x += 150) s += rect(x, 852, 3, 84, 1.5, '#C9B08A', 'opacity=".35"');
  s += rect(0, 892, 1600, 2.5, 1, '#C9B08A', 'opacity=".3"');
  // 근경: 가까운 잔디 + 꽃 + 모서리 덤불
  s += path('M0 936 C200 926 400 932 800 930 C1200 928 1400 924 1600 934 L1600 1000 L0 1000 Z', K.lin([[0, '#8ED36F'], [1, '#5DB24F']], 0, 1, 'grass2'));
  [[230, '#FF8FA3'], [330, '#FFD43F'], [520, '#FFFFFF'], [1080, '#FF8FA3'], [1260, '#FFD43F'], [1340, '#FFFFFF']].forEach(([x, c], i) => s += flower(K, x, 948 + (i % 2) * 10, c, 1));
  for (let x = 140; x < 1500; x += 170) s += tuft(x, 1000, 1.1, '#4FA34A');
  s += shrub(K, 40, 1010, 1.9, '#4FB45A') + shrub(K, 1570, 1010, 1.8, '#4FB45A');
  // 세로 무대(보이는 x 약 466~1134)에서 표지판까지 보이게 정류장 전체를 x 550~1100 으로
  s += '<g transform="translate(-150 0)">';
  // 주제 표지: 큰 버스 정류장 (가운데). 플랫폼 → 뒤 유리판 → 기둥 → 의자 → 지붕
  s += ell(950, 852, 260, 16, '#3A2A4A', 'opacity=".14"');
  s += rect(720, 826, 460, 26, 13, K.plane('#E9EDF5', 0.3, 0.25));
  s += rect(770, 560, 360, 236, 22, '#C9D2E6');
  s += rect(778, 568, 344, 220, 18, K.lin([[0, '#E6F6FF', 0.95], [1, '#BFE3FF', 0.85]], 0.3, 1, 'pane'));
  s += path('M800 580 L860 580 L800 680 Z', '#FFFFFF', 'opacity=".45"') + path('M880 580 L905 580 L820 760 L800 760 Z', '#FFFFFF', 'opacity=".3"');
  // 노선도 (뒤 판 안, 단순 점·선)
  s += rect(990, 600, 110, 130, 12, '#FFFFFF', 'opacity=".9"') + `<path d="M1010 700 C1030 660 1060 690 1080 630" fill="none" stroke="#FF8A3D" stroke-width="6" stroke-linecap="round"/>` +
    [[1010, 700], [1046, 672], [1080, 630]].map(([x, y]) => ell(x, y, 8, 8, K.ball('#FFC93C', { tag: 'rt' }))).join('');
  const post = (x) => rect(x - 13, 520, 26, 320, 12, K.cyl('#B9C2D8'));
  s += post(758) + post(1142);
  // 의자 (다리 + 앉는 판 + 등받이)
  s += rect(818, 770, 14, 60, 6, K.cyl('#8E89A6')) + rect(1068, 770, 14, 60, 6, K.cyl('#8E89A6'));
  s += rect(800, 718, 300, 26, 13, K.plane('#FF8A3D', 0.3, 0.2)) + rect(800, 752, 300, 28, 14, K.plane(shade('#FF8A3D', 0.05), 0.35, 0.25));
  s += rect(806, 754, 288, 6, 3, '#FFFFFF', 'opacity=".35"');
  // 지붕 (두꺼운 둥근 판, 앞으로 내민 처마)
  s += ell(950, 548, 250, 14, '#2A1532', 'opacity=".18"');
  s += `<path d="M716 486 L760 446 L1236 446 L1186 486 Z" fill="${light('#FFC93C', 0.35)}" stroke="${light('#FFC93C', 0.35)}" stroke-width="24" stroke-linejoin="round"/>`;
  s += rect(700, 476, 500, 70, 34, shade('#FF8A3D', 0.1)) + rect(700, 470, 500, 62, 31, K.plane('#FFC93C', 0.35, 0.15));
  s += rect(730, 478, 440, 10, 5, '#FFFFFF', 'opacity=".55"') + rect(720, 512, 460, 12, 6, '#FF8A3D', 'opacity=".85"');
  // 정류장 표지판 (기둥 + 둥근 판 + 버스 그림)
  s += ell(1226, 852, 40, 7, '#2A1532', 'opacity=".16"') + rect(1212, 430, 26, 418, 12, K.cyl('#B9C2D8'));
  s += ell(1225, 412, 76, 76, shade('#FF8A3D', 0.25)) + ell(1225, 404, 76, 76, K.ball('#FF8A3D', { tag: 'sign' })) + ell(1225, 404, 60, 60, K.ball('#FFF6E6', { tag: 'sign2' }));
  s += rect(1183, 378, 84, 46, 14, K.plane('#FFC93C', 0.3, 0.15)) + rect(1192, 386, 18, 15, 4, '#3D4F9A') + rect(1215, 386, 18, 15, 4, '#3D4F9A') + rect(1238, 386, 18, 15, 4, '#3D4F9A') +
    rect(1183, 410, 84, 10, 5, '#FF8A3D') + ell(1200, 428, 9, 9, '#2E2A3A') + ell(1250, 428, 9, 9, '#2E2A3A') + ell(1200, 428, 4, 4, '#F4F5F9') + ell(1250, 428, 4, 4, '#F4F5F9');
  s += specDot(K, 1192, 352, 20, 8, -30, 0.5);
  s += '</g>';
  // 가로등 (가까운 인도, 양 끝)
  s += lamp(K, 470, 900, 330) + lamp(K, 1430, 900, 330);
  return K.svg(s, VB, 'art scene scene-bus-stop');
}

// ---------------- 빵빵 마을: 언덕길 ----------------
// 바닥선 0.86 (y 860) = 앞 평지 도로의 가운데 차선 아래. 오른쪽으로 길이 S자로 언덕 꼭대기 집까지 올라간다.
function townRoad() {
  const K = kit('sc-townroad');
  let s = townBase(K);
  // 큰 언덕 (중경, 왼쪽 낮고 오른쪽 높음)
  s += hill(K, 'M0 700 C260 690 520 640 760 560 C960 490 1100 360 1300 330 C1440 310 1540 340 1600 360 L1600 860 L0 860 Z', '#8ED36F', 'bighill');
  s += path('M760 560 C960 490 1100 360 1300 330 C1440 310 1540 340 1600 360 L1600 400 C1500 380 1400 370 1300 384 C1120 410 980 530 800 600 Z', '#FFFFFF', 'opacity=".18"');
  // 언덕길: 앞 도로 오른쪽 위에서 S자로 꼭대기까지 (멀수록 좁게)
  const roadD = 'M900 800 C1000 760 1180 740 1220 680 C1260 620 1080 600 1100 540 C1120 480 1260 440 1330 380 L1370 384 C1320 444 1190 492 1176 544 C1162 600 1350 620 1320 690 C1290 760 1120 790 1080 800 Z';
  s += path(roadD, K.lin([[0, '#A5A1BA'], [1, '#7F7A99']], 0, 1, 'hillroad'));
  s += path('M990 790 C1100 760 1250 730 1270 684 C1290 630 1110 610 1138 542 C1156 494 1280 450 1350 382', 'none', 'stroke="#FFF4D6" stroke-width="5" stroke-dasharray="30 26" stroke-linecap="round" opacity=".85"');
  // 길가 난간 기둥
  [[1240, 700, 1], [1270, 650, 0.9], [1210, 600, 0.8], [1150, 560, 0.75], [1200, 500, 0.65], [1290, 440, 0.55]].forEach(([x, y, k]) => s += rect(x - 6 * k, y - 36 * k, 12 * k, 38 * k, 6 * k, K.cyl('#FFF6E6')) + rect(x - 6 * k, y - 30 * k, 12 * k, 7 * k, 2, '#E8574C', 'opacity=".8"'));
  // 꼭대기 집 + 언덕 위 나무·집
  s += house(K, 1360, 344, '#FFE08A', '#E8574C', 0.5) + house(K, 1460, 360, '#BFE3FF', '#FF8A3D', 0.46);
  s += tree(K, 1290, 340, 0.5, '#5BBE5A') + tree(K, 1560, 372, 0.55, '#66C45E');
  s += house(K, 940, 560, '#FFB4A2', '#4F8BE0', 0.6) + tree(K, 1060, 520, 0.6, '#4FB45A') + pine(K, 880, 600, 0.6, '#4FAE5C');
  s += shrub(K, 760, 590, 0.5, '#6CC04A') + shrub(K, 1420, 420, 0.4, '#6CC04A') + tree(K, 1180, 470, 0.45, '#66C45E') + flower(K, 860, 660, '#FF8FA3', 1.2) + flower(K, 1380, 560, '#FFD43F', 1.1) + flower(K, 1480, 620, '#FFFFFF', 1.1);
  s += fence(K, 0, 300, 772, 44) + fence(K, 1300, 1600, 772, 44);
  s += house(K, 330, 690, '#D8C8FF', '#E8574C', 0.72) + tree(K, 600, 690, 0.85, '#5BBE5A') + tree(K, 140, 700, 0.9, '#66C45E');
  // 언덕 표지판 (노란 마름모 + 언덕 그림): 안전 폭 안 x 1010 — 바닥 띠 위쪽
  s += rect(1004, 640, 12, 150, 6, K.cyl('#B9C2D8'));
  s += `<g ${rot(45, 1010, 620)}>` + rect(970, 580, 80, 80, 14, shade('#FFC93C', 0.25)) + rect(970, 576, 80, 80, 14, K.plane('#FFC93C', 0.35, 0.15)) + `</g>`;
  s += path('M984 638 L1010 606 L1036 638 Z', '#5B3A1F', 'opacity=".75"') + path('M992 638 C1000 626 1010 618 1030 612', 'none', 'stroke="#FFF6E6" stroke-width="3" stroke-linecap="round"');
  // 앞 평지 도로 (근경)
  s += rect(0, 770, 1600, 30, 0, K.lin([[0, '#FFF1DA'], [1, '#EAD6B8']], 0, 1, 'walk1'));
  s += rect(0, 798, 1600, 130, 0, K.lin([[0, '#7F7A99'], [0.5, '#8D88A6'], [1, '#6E6988']], 0, 1, 'road'));
  for (let x = 30; x < 1600; x += 190) s += rect(x, 856, 110, 11, 5.5, '#FFF4D6', 'opacity=".9"');
  s += rect(0, 926, 1600, 14, 0, K.lin([[0, '#FFFDF6'], [1, '#DCCDB4']], 0, 1, 'curb'));
  s += path('M0 940 C300 934 600 942 800 938 C1100 934 1300 936 1600 940 L1600 1000 L0 1000 Z', K.lin([[0, '#8ED36F'], [1, '#5DB24F']], 0, 1, 'grass2'));
  [[260, '#FF8FA3'], [420, '#FFFFFF'], [1180, '#FFD43F'], [1320, '#FF8FA3']].forEach(([x, c], i) => s += flower(K, x, 952 + (i % 2) * 8, c));
  for (let x = 120; x < 1500; x += 180) s += tuft(x, 1000, 1.1, '#4FA34A');
  s += shrub(K, 40, 1012, 1.9, '#4FB45A') + shrub(K, 1570, 1012, 1.8, '#4FB45A');
  s += lamp(K, 420, 790, 300);
  return K.svg(s, VB, 'art scene scene-town-road');
}

// ---------------- 영어 바다: 바닷가 ----------------
// 바닥선 0.85 (y 850) = 마른 모래. 주제 표지: 파라솔(x 260, 왼쪽) + 모래성(x 1090) + 먼 등대(x 1180)
function beach() {
  const K = kit('sc-beach');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#6FCBF0'], [0.38, '#B8E8FA'], [0.54, '#F2FBFF']], 0, 1, 'sky'));
  s += D(sun(K, 300, 170, 64) + cloud(K, 720, 140, 1.0) + cloud(K, 1260, 110, 0.85) + cloud(K, 1490, 250, 0.6, 0.9) + cloud(K, 90, 330, 0.55, 0.8));
  // 원경: 먼 섬 + 등대 + 돛단배
  s += hill(K, 'M1040 548 C1100 490 1230 476 1330 548 Z', '#9FD3B6', 'isl') + hill(K, 'M1290 548 C1330 520 1400 516 1450 548 Z', '#B3DCC6', 'isl2');
  s += rect(1166, 418, 30, 120, 10, K.cyl('#FFFFFF')) + rect(1166, 440, 30, 16, 0, '#E8574C') + rect(1166, 476, 30, 16, 0, '#E8574C') + rect(1166, 512, 30, 14, 0, '#E8574C');
  s += rect(1160, 400, 42, 22, 8, K.plane('#E8574C', 0.3, 0.2)) + ell(1181, 412, 9, 8, '#FFF3B0') + ell(1181, 412, 30, 24, K.rad([[0, '#FFF3B0', 0.6], [1, '#FFF3B0', 0]], {}, 'lh'));
  s += `<path d="M1270 520 Q1264 480 1276 456" stroke="#9A7A5A" stroke-width="6" fill="none" stroke-linecap="round"/>` + ell(1260, 456, 26, 8, '#6CBF7A', rot(-20, 1260, 456)) + ell(1290, 454, 26, 8, '#6CBF7A', rot(20, 1290, 454));
  s += path('M470 540 L560 540 L548 556 L482 556 Z', K.plane('#E8443E', 0.2, 0.2)) + path('M514 538 L514 470 L558 532 Z', '#FFFFFF') + path('M508 538 L508 482 L474 532 Z', '#FFE08A');
  // 바다 (3띠: 먼 진한 청록 → 가운데 → 얕은 밝은 물)
  s += rect(0, 548, 1600, 260, 0, K.lin([[0, '#5AC8D8'], [0.35, '#34B4CC'], [1, '#2A92CC']], 0, 1, 'water'));
  s += rect(0, 548, 1600, 10, 0, '#FFFFFF', 'opacity=".4"');
  for (let i = 0; i < 9; i++) s += rect(270 + (i % 3) * 16 - 30, 572 + i * 22, 80 - i * 5, 5, 2.5, '#FFFFFF', `opacity="${(0.6 - i * 0.05).toFixed(2)}"`);
  const wave = (y, x0, w, op) => `<path d="M${x0} ${y} q${w / 4} -12 ${w / 2} 0 t${w / 2} 0" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="${op}"/>`;
  [[600, 520, 80, 0.5], [610, 1360, 80, 0.5], [650, 860, 110, 0.55], [680, 160, 110, 0.5], [700, 1180, 120, 0.5], [740, 620, 130, 0.45]].forEach(a => s += wave(...a));
  // 바위 + 물보라 (양옆 중경)
  s += boulder(K, 120, 760, 0.9, '#9C98B8') + boulder(K, 1500, 770, 0.8, '#A9A3C2');
  const foam = K.ball('#FFFFFF', { tag: 'foam' });
  s += ell(60, 760, 30, 12, foam) + ell(200, 764, 36, 12, foam) + ell(1440, 772, 30, 11, foam) + ell(1570, 770, 30, 11, foam);
  // 물가: 얕은 물 → 젖은 모래 → 마른 모래 (근경)
  s += path('M0 780 C260 760 520 770 800 782 C1080 794 1340 770 1600 778 L1600 1000 L0 1000 Z', K.lin([[0, '#E9C891'], [1, '#E2BE84']], 0, 1, 'wet'));
  s += path('M0 780 C260 760 520 770 800 782 C1080 794 1340 770 1600 778', 'none', 'stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" opacity=".8"');
  s += path('M0 810 C300 796 600 800 800 808 C1000 816 1300 800 1600 806 L1600 1000 L0 1000 Z', K.lin([[0, '#FFEBC0'], [1, '#F4CF8E']], 0, 1, 'sand'));
  seed = 3; for (let i = 0; i < 40; i++) s += ell(rnd() * 1600, 830 + rnd() * 160, 2.5, 1.6, '#D9B377', 'opacity=".6"');
  // 파라솔 + 돗자리: 가운데 소품 자리를 비우려고 왼쪽(x 260)·0.8배로 (M1 R3, 주인공 머리를 덮던 것)
  s += '<g transform="translate(-268 180) scale(.8)">' + path('M500 872 L780 860 L800 900 L480 914 Z', K.plane('#3D8BEB', 0.25, 0.2)) + path('M540 870 L580 868 L560 910 L520 912 Z', '#FFFFFF', 'opacity=".8"') + path('M640 866 L680 864 L680 904 L640 906 Z', '#FFFFFF', 'opacity=".8"');
  s += ell(660, 884, 160, 18, '#3A2A4A', 'opacity=".12"') + rect(652, 560, 14, 330, 7, K.cyl('#FFFFFF'));
  const um = 'M450 610 C520 480 800 480 870 610 Q830 590 795 612 Q755 590 715 612 Q675 590 640 612 Q600 590 565 612 Q525 590 490 612 Q470 600 450 610 Z';
  s += path(um, K.ball('#FF6B6B', { tag: 'um', cy: 0.2 }));
  s += `<g clip-path="${K.clip(`<path d="${um}"/>`, 'um')}">` + path('M580 470 L630 470 L610 640 L560 640 Z', '#FFFFFF', 'opacity=".92"') + path('M700 470 L750 470 L770 640 L720 640 Z', '#FFFFFF', 'opacity=".92"') +
    path('M450 600 C520 470 800 470 870 600 L870 640 L450 640 Z', '#2A1532', 'opacity=".0"') + `</g>`;
  s += specDot(K, 560, 530, 40, 12, -12, 0.45) + ell(660, 496, 12, 10, K.ball('#FFC93C', { tag: 'umt' }));
  s += '</g>';
  // 모래성 (x 1310, 바닥선 오른쪽) + 양동이 — 소품 자리(가운데)를 비우려고 오른쪽으로
  s += '<g transform="translate(220 0)">';
  const sc = K.ball('#F2C77E', { tag: 'sc' }), sc2 = K.ball(shade('#F2C77E', 0.06), { tag: 'sc2' });
  s += ell(1090, 892, 150, 18, '#3A2A4A', 'opacity=".14"') + rect(980, 790, 220, 100, 22, sc);
  for (let x = 996; x < 1190; x += 40) s += rect(x, 772, 26, 26, 8, sc2);
  s += rect(1010, 700, 160, 100, 18, sc) + rect(1040, 620, 100, 90, 16, sc);
  [1022, 1058, 1094, 1130].forEach(x => s += rect(x, 686, 22, 22, 7, sc2));
  s += rect(1070, 690, 40, 40, 20, '#B48A50', 'opacity=".7"') + path('M1090 620 L1090 560', 'none', 'stroke="#B9A48A" stroke-width="5"') + path('M1090 560 L1130 574 L1090 588 Z', K.ball('#FF6B6B', { tag: 'flg' }));
  s += specDot(K, 1040, 650, 20, 8, -20, 0.45);
  s += rect(1250, 840, 64, 60, 14, K.plane('#3EC27A', 0.3, 0.2)) + ell(1282, 840, 32, 9, shade('#3EC27A', 0.3)) + `<path d="M1254 842 Q1282 790 1310 842" fill="none" stroke="#FFC93C" stroke-width="5"/>`;
  s += '</g>';
  // 비치볼 + 돗자리 옆 작은 양동이
  s += ell(450, 900, 40, 8, '#3A2A4A', 'opacity=".14"') + `<g clip-path="${K.clip('<circle cx="450" cy="866" r="36"/>', 'bball')}">` + rect(410, 826, 80, 80, 0, '#FFFFFF') + path('M450 866 L410 826 L450 826 Z', '#FF5A4E') + path('M450 866 L490 840 L490 880 Z', '#3D8BEB') + path('M450 866 L430 906 L470 906 Z', '#FFC93C') + `<circle cx="450" cy="866" r="36" fill="${K.over}"/></g>` + specDot(K, 436, 850, 10, 5, -30, 0.7);
  // 조개·불가사리 (근경)
  const star5 = (x, y, r, c) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(r1(x + Math.cos(a) * rr) + ' ' + r1(y + Math.sin(a) * rr * 0.7)); } return `<path d="M${p.join(' L')}Z" fill="${K.ball(c, { tag: 'sf' + c.slice(1) })}" stroke="${K.ball(c, { tag: 'sf' + c.slice(1) })}" stroke-width="8" stroke-linejoin="round"/>`; };
  s += D(star5(300, 950, 34, '#FF8A5B') + star5(1430, 930, 28, '#FFB45A'));
  s += ell(420, 966, 22, 15, K.ball('#FFB3A7', { tag: 'sh' })) + ell(1340, 972, 20, 14, K.ball('#FFD6A0', { tag: 'sh2' })) + ell(170, 900, 14, 10, K.ball('#FFFFFF', { tag: 'sh3' }));
  // 모서리 야자수 잎 (근경 틀)
  const leaf = (x, y, a, l, c) => `<g ${rot(a, x, y)}>` + path(`M${x} ${y} C${x + l * 0.3} ${y - 40} ${x + l * 0.7} ${y - 40} ${x + l} ${y + 10} C${x + l * 0.7} ${y - 10} ${x + l * 0.3} ${y - 6} ${x} ${y} Z`, K.ball(c, { tag: 'pl' + c.slice(1), cy: 0.2 })) + `</g>`;
  s += `<path d="M1600 1000 C1560 820 1560 520 1520 360" fill="none" stroke="${K.cyl('#B98A5A')}" stroke-width="40" stroke-linecap="round"/>`;
  s += leaf(1520, 360, 160, 260, '#5BBE5A') + leaf(1520, 360, 200, 240, '#4FAE5C') + leaf(1520, 360, 120, 220, '#6CC04A') + leaf(1520, 360, 240, 200, '#5BBE5A') + leaf(1520, 360, 20, 160, '#4FAE5C');
  s += ell(1520, 368, 30, 26, K.ball('#8A5A34', { tag: 'cn' })) + ell(1550, 380, 24, 22, K.ball('#8A5A34', { tag: 'cn' }));
  return K.svg(s, VB, 'art scene scene-beach');
}

// ---------------- 영어 바다: 얕은 바닷속 ----------------
// 바닥선 0.86 (y 860). 주제 표지: 가운데 뒤 분홍 산호 아치 + 큰 조개(x 800, y 700대)
function coralBranch(K, x, y, s, c) {
  const a = K.cyl(c);
  const br = (d, w) => `<path d="${d}" fill="none" stroke="${a}" stroke-width="${w}" stroke-linecap="round"/>`;
  const tip = (tx, ty, r) => ell(tx, ty, r, r, K.ball(light(c, 0.1), { tag: 'ct' + c.slice(1) }));
  return `<g transform="translate(${x} ${y}) scale(${s})">` + br('M0 0 C0 -40 -10 -70 -40 -110', 22) + br('M0 0 C4 -50 20 -90 50 -130', 22) + br('M-4 -50 C-30 -60 -60 -60 -80 -80', 16) + br('M14 -70 C40 -70 70 -80 84 -100', 16) + br('M0 -10 C0 -80 2 -120 0 -160', 20) +
    tip(-40, -110, 15) + tip(50, -130, 15) + tip(-80, -80, 12) + tip(84, -100, 12) + tip(0, -160, 14) + `</g>`;
}
function brainCoral(K, x, y, r, c) {
  return ell(x, y, r, r * 0.8, K.ball(c, { tag: 'bc' + c.slice(1) })) + [0.3, 0.55, 0.8].map(f => `<path d="M${x - r * f} ${y - r * 0.1} Q${x} ${y - r * 0.9 * f - 10} ${x + r * f} ${y - r * 0.1}" fill="none" stroke="${shade(c, 0.2)}" stroke-width="5" stroke-linecap="round" opacity=".45"/>`).join('');
}
function kelp(K, x, y, h, c, ph = 0) {
  const sw = 26;
  let d = `M${x} ${y}`; for (let i = 1; i <= 4; i++) d += ` Q${x + (i % 2 ? sw : -sw) + ph} ${y - h * (i - 0.5) / 4} ${x + ph * 0.5} ${y - h * i / 4}`;
  let s = `<path d="${d}" fill="none" stroke="${K.cyl(c)}" stroke-width="20" stroke-linecap="round"/>`;
  for (let i = 1; i < 5; i++) { const yy = y - h * i / 5, xx = x + (i % 2 ? 14 : -14); s += ell(xx + (i % 2 ? 18 : -18), yy, 22, 9, K.ball(light(c, 0.08), { tag: 'kl' + c.slice(1) }), rot(i % 2 ? -30 : 30, xx, yy)); }
  return s;
}
function fishSil(x, y, s, c, op) {
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="M-30 0 C-20 -16 10 -16 22 0 C10 16 -20 16 -30 0 Z M20 0 L38 -14 L36 14 Z" fill="${c}"/></g>`;
}
function underSea() {
  const K = kit('sc-under');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#9BEAF2'], [0.3, '#4CC6DC'], [0.75, '#2C8FCC'], [1, '#2470BF']], 0, 1, 'w'));
  s += ell(330, -40, 520, 200, K.rad([[0, '#FFFFFF', 0.5], [1, '#FFFFFF', 0]], {}, 'surf'));
  [[150, 0.24], [380, 0.16], [640, 0.13], [900, 0.1], [1180, 0.07]].forEach(([x, o], i) => s += path(`M${x} 0 L${x + 110} 0 L${x + 440} 1000 L${x + 230} 1000 Z`, K.lin([[0, '#FFFFFF', o], [1, '#FFFFFF', 0]], 0, 1, 'ray' + i)));
  // 원경: 먼 산호 언덕 (옅게) + 물고기 떼
  s += path('M0 700 C100 600 240 590 330 660 C400 610 500 620 560 690 L560 760 L0 760 Z', '#6FB4D4', 'opacity=".6"');
  s += path('M1040 690 C1120 600 1260 580 1340 650 C1420 600 1540 610 1600 650 L1600 760 L1040 760 Z', '#6FB4D4', 'opacity=".6"');
  for (let i = 0; i < 7; i++) s += fishSil(1080 + (i % 4) * 46 + (i > 3 ? 22 : 0), 300 + (i > 3 ? 34 : 0), 0.8, '#E8FAFF', 0.45);
  for (let i = 0; i < 5; i++) s += fishSil(260 + i * 40, 420 + (i % 2) * 24, 0.6, '#E8FAFF', 0.35);
  // 모래 바닥
  s += path('M0 790 C300 760 600 754 800 770 C1000 786 1300 760 1600 776 L1600 1000 L0 1000 Z', K.lin([[0, '#FFE6B8'], [1, '#EFC688']], 0, 1, 'sand'));
  s += path('M0 790 C300 760 600 754 800 770 C1000 786 1300 760 1600 776', 'none', 'stroke="#FFF6E0" stroke-width="8" opacity=".6"');
  seed = 5; for (let i = 0; i < 30; i++) s += ell(rnd() * 1600, 800 + rnd() * 190, 3, 2, '#D9B377', 'opacity=".6"');
  // 모래 물결 무늬
  [[200, 900], [700, 940], [1300, 910]].forEach(([x, y]) => s += `<path d="M${x - 90} ${y} q45 -12 90 0 t90 0" fill="none" stroke="#E2B878" stroke-width="5" stroke-linecap="round" opacity=".6"/>`);
  // 주제 표지: 가운데 뒤 산호 아치 + 큰 조개 (안전 폭 안)
  const ar = K.cyl('#FF8FB8');
  s += `<path d="M640 790 C620 640 700 560 800 560 C900 560 980 640 960 790" fill="none" stroke="${shade('#FF8FB8', 0.2)}" stroke-width="58" stroke-linecap="round" transform="translate(0 6)"/>`;
  s += `<path d="M640 790 C620 640 700 560 800 560 C900 560 980 640 960 790" fill="none" stroke="${ar}" stroke-width="52" stroke-linecap="round"/>`;
  [[650, 700], [690, 610], [770, 566], [860, 574], [930, 640], [958, 730]].forEach(([x, y], i) => s += ell(x, y, 16, 14, K.ball(i % 2 ? '#FFB3D0' : '#FFD0E2', { tag: 'pk' + (i % 2) })));
  s += path('M660 600 C700 560 760 548 800 552', 'none', 'stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".35"');
  // 큰 조개 (아치 아래, 바닥선 뒤 = 소품 뒤에 숨기 좋은 자리)
  s += ell(800, 790, 110, 14, '#2A1532', 'opacity=".15"');
  s += path('M700 788 C700 720 750 690 800 690 C850 690 900 720 900 788 Z', K.ball('#FFE2EC', { tag: 'shl', cy: 0.25 }));
  for (let i = 1; i < 6; i++) { const a = Math.PI * (1 - i / 6); s += `<path d="M800 786 L${r1(800 + Math.cos(a) * 96)} ${r1(786 - Math.sin(a) * 92)}" stroke="#F2B8CC" stroke-width="5" stroke-linecap="round" opacity=".7"/>`; }
  s += ell(800, 774, 22, 18, K.ball('#FFFFFF', { tag: 'pearl' })) + specDot(K, 792, 766, 8, 4, -20, 0.9);
  // 중경 양옆: 해초·산호·바위
  s += kelp(K, 120, 840, 460, '#3FAE6A', 6) + kelp(K, 200, 830, 340, '#4FBE74', -8) + kelp(K, 1470, 840, 480, '#3FAE6A', -6) + kelp(K, 1530, 830, 330, '#4FBE74', 8);
  s += coralBranch(K, 380, 810, 1.1, '#FF8A5B') + coralBranch(K, 1240, 806, 1.05, '#FFC15A');
  s += brainCoral(K, 500, 810, 62, '#B98BFF') + brainCoral(K, 1120, 812, 56, '#7FD6C8');
  s += boulder(K, 290, 830, 0.75, '#7E9CC8') + boulder(K, 1360, 826, 0.7, '#7E9CC8');
  // 말미잘
  const anem = (x, y, c) => Array.from({ length: 7 }, (_, i) => { const a = (-150 + i * 20) * Math.PI / 180; return `<path d="M${x} ${y} Q${x + Math.cos(a) * 30} ${y + Math.sin(a) * 50} ${r1(x + Math.cos(a) * 46)} ${r1(y + Math.sin(a) * 60)}" fill="none" stroke="${K.cyl(c)}" stroke-width="11" stroke-linecap="round"/>`; }).join('') + ell(x, y, 36, 14, K.ball(shade(c, 0.1), { tag: 'an' + c.slice(1) }));
  s += anem(1030, 820, '#FF8FB8') + anem(590, 826, '#FFB45A');
  // 근경: 모서리 산호 + 불가사리 + 거품
  s += coralBranch(K, 40, 1010, 1.7, '#FF6B8A') + coralBranch(K, 1560, 1010, 1.6, '#FF8A5B');
  const sf = (x, y, r, c) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; p.push(r1(x + Math.cos(a) * rr) + ' ' + r1(y + Math.sin(a) * rr * 0.7)); } return `<path d="M${p.join(' L')}Z" fill="${K.ball(c, { tag: 'sf' + c.slice(1) })}" stroke="${K.ball(c, { tag: 'sf' + c.slice(1) })}" stroke-width="8" stroke-linejoin="round"/>`; };
  s += sf(330, 950, 32, '#FFC93C') + sf(1280, 960, 28, '#FF8A5B');
  const bb = K.rad([[0, '#FFFFFF', 0], [0.7, '#FFFFFF', 0.15], [0.92, '#FFFFFF', 0.75], [1, '#FFFFFF', 0]], { cx: 0.5, cy: 0.5, r: 0.5 }, 'bub');
  [[520, 300, 18], [548, 240, 12], [530, 190, 8], [1080, 470, 16], [1104, 410, 10], [1350, 200, 14], [820, 480, 12], [836, 430, 8], [240, 560, 10]].forEach(([x, y, r]) => s += ell(x, y, r, r, bb) + ell(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.2, '#FFFFFF', 'opacity=".8"'));
  return K.svg(s, VB, 'art scene scene-under-sea');
}

// ---------------- 숫자 우주: 발사대 ----------------
// 바닥선 0.84 (y 840) = 발사대 윗판. 발사대는 가운데(x 520~1080, 윗판 타원), 발사 탑은 x 970~1110 (로켓 옆).
function spaceSky(K, dusk) {
  let s = rect(0, 0, 1600, 1000, 0, dusk ? K.lin([[0, '#2A2470'], [0.42, '#5B45B8'], [0.7, '#B48AE0'], [0.86, '#FFC4A0']], 0, 1, 'sky')
    : K.lin([[0, '#1A1650'], [0.5, '#35298A'], [0.85, '#6A4FC8']], 0, 1, 'sky'));
  s += ell(1100, 300, 560, 190, K.rad([[0, '#C59BFF', 0.38], [1, '#C59BFF', 0]], {}, 'neb'), rot(-18, 1100, 300));
  s += ell(380, 480, 440, 150, K.rad([[0, '#6FD6FF', 0.24], [1, '#6FD6FF', 0]], {}, 'neb2'), rot(10, 380, 480));
  s += ell(760, 160, 300, 90, K.rad([[0, '#FF9AC8', 0.18], [1, '#FF9AC8', 0]], {}, 'neb3'), rot(6, 760, 160));
  return s;
}
function launchPad() {
  const K = kit('sc-pad');
  let s = spaceSky(K, true);
  s += stars(K, 46, 460, 7, 0.15);
  s += D(planet(K, 1440, 180, 92, '#FF9AC8', '#FFE2B8', 'p1') + planet(K, 330, 210, 66, '#7FD6FF', null, 'p2') + ell(760, 110, 26, 26, K.ball('#FFD43F', { tag: 'p3' })));
  // 원경: 먼 보랏빛 언덕 + 기지 돔·레이더
  s += hill(K, 'M0 680 C240 590 460 600 640 660 C820 590 1100 590 1300 650 C1420 620 1520 630 1600 650 L1600 820 L0 820 Z', '#9C86D8', 'ph');
  const dome = (x, y, r, c) => path(`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y} Z`, K.ball(c, { tag: 'dm' + c.slice(1), cy: 0.3 })) + rect(x - r * 0.3, y - r * 0.42, r * 0.6, r * 0.24, r * 0.1, '#FFE680', 'opacity=".85"');
  s += dome(240, 666, 70, '#D9D2FF') + dome(340, 676, 44, '#C9C0F6') + dome(1420, 650, 60, '#D9D2FF');
  s += rect(1500, 560, 12, 90, 6, K.cyl('#C9C3E6')) + path('M1470 560 A44 30 -20 0 1 1550 534 Z', K.ball('#ECEBF7', { tag: 'rad' })) + ell(1506, 548, 6, 6, '#FF5A4E');
  s += haze(K, 600, 820, '#FFD0B0', 0.38, 'phz');
  // 달 표면 (근경 바닥)
  s += path('M0 790 C300 750 600 742 800 752 C1000 762 1300 744 1600 766 L1600 1000 L0 1000 Z', K.lin([[0, '#DCD5FF'], [0.4, '#B8ACF0'], [1, '#8E7FD8']], 0, 1, 'moon'));
  s += crater(K, 170, 900, 80, '#B8ACF0') + crater(K, 1420, 930, 100, '#B8ACF0') + crater(K, 360, 978, 50, '#A99CE8');
  // 세로 무대에서 보이게 탑을 x 970~1110 으로
  s += '<g transform="translate(-150 0)">';
  // 발사 탑 (x 1120~1260, 위로 길게) — 격자 + 팔 2개
  const tc = K.cyl('#E9E6F6');
  s += ell(1190, 846, 110, 12, '#2A1F4A', 'opacity=".2"');
  s += rect(1130, 230, 26, 610, 12, tc) + rect(1222, 230, 26, 610, 12, tc);
  for (let y = 270; y < 830; y += 64) s += `<path d="M1150 ${y} L1228 ${y + 56} M1228 ${y} L1150 ${y + 56}" stroke="#C9C3E6" stroke-width="8" stroke-linecap="round"/>` + rect(1140, y - 4, 100, 10, 5, K.cyl('#D9D4F0'));
  for (let y = 300; y < 820; y += 128) s += rect(1130, y, 26, 22, 4, '#FF5A4E', 'opacity=".85"') + rect(1222, y, 26, 22, 4, '#FF5A4E', 'opacity=".85"');
  s += rect(1120, 206, 138, 34, 17, K.plane('#FF5A4E', 0.3, 0.2)) + ell(1190, 196, 14, 12, K.ball('#FFD43F', { tag: 'tl' })) + ell(1190, 196, 40, 34, K.rad([[0, '#FFE680', 0.6], [1, '#FFE680', 0]], {}, 'tlg'));
  s += rect(1000, 430, 140, 22, 11, K.plane('#FFC93C', 0.3, 0.2)) + rect(1030, 610, 110, 22, 11, K.plane('#FFC93C', 0.3, 0.2));
  s += '</g>';
  // 발사대 (가운데 둥근 받침): 옆 두께 + 줄무늬 + 윗판
  s += ell(800, 900, 340, 34, '#2A1F4A', 'opacity=".22"');
  s += path('M480 840 L480 880 C480 920 1120 920 1120 880 L1120 840 Z', K.lin([[0, light('#8E89C6', 0.2)], [0.5, '#8E89C6'], [1, shade('#8E89C6', 0.3)]], 1, 0, 'padside'));
  const cp = K.clip('<path d="M480 840 L480 880 C480 920 1120 920 1120 880 L1120 840 Z"/>', 'pad');
  s += `<g clip-path="${cp}">` + Array.from({ length: 16 }, (_, i) => path(`M${480 + i * 44} 860 L${508 + i * 44} 860 L${490 + i * 44} 920 L${462 + i * 44} 920 Z`, '#FFC93C', 'opacity=".9"')).join('') + `</g>`;
  s += ell(800, 840, 320, 48, K.lin([[0, '#F4F2FA'], [1, '#C9C3E6']], 0, 1, 'padtop'));
  s += ell(800, 840, 230, 32, 'none', `stroke="#FFC93C" stroke-width="8" opacity=".9"`) + ell(800, 840, 120, 16, K.rad([[0, '#FFE680', 0.5], [1, '#FFE680', 0]], {}, 'padglow'));
  [[520, 846], [640, 878], [800, 888], [960, 878], [1080, 846]].forEach(([x, y]) => s += ell(x, y, 9, 6, K.ball('#7FE0FF', { tag: 'pl' })));
  // 근경: 모서리 바위
  s += boulder(K, 60, 1010, 1.3, '#9C86D8') + boulder(K, 1560, 1012, 1.2, '#8E7FD8');
  return K.svg(s, VB, 'art scene scene-launch-pad');
}

// ---------------- 숫자 우주: 별 가득한 우주 ----------------
// 바닥선 0.86 (y 860) = 달 표면. 주제 표지: 가운데 위 큰 고리 행성 + 지구 같은 작은 행성, 깃발
function space() {
  const K = kit('sc-space');
  let s = spaceSky(K, false);
  s += stars(K, 110, 760, 11, 0.12);
  // 별똥별
  s += `<path d="M380 120 L560 200" stroke="${K.lin([[0, '#FFFFFF', 0], [1, '#FFFFFF', 0.9]], 1, 0, 'shoot')}" stroke-width="6" stroke-linecap="round"/>` + ell(560, 200, 9, 9, '#FFFBEA');
  s += D(planet(K, 900, 300, 130, '#FF9AC8', '#FFE2B8', 'p1') + planet(K, 300, 240, 70, '#5CB8FF', null, 'p2'));
  if (DECOR) s += path('M262 214 C280 200 300 210 296 230 C290 250 262 246 262 214 Z', '#6CC04A', 'opacity=".8"') + path('M316 262 C330 250 350 258 344 276 Z', '#6CC04A', 'opacity=".8"');
  s += D(planet(K, 1380, 520, 40, '#FFD43F', null, 'p3') + planet(K, 1320, 150, 26, '#7FE0C8', null, 'p4'));
  // 먼 달 언덕
  s += hill(K, 'M0 760 C200 700 380 700 520 740 C700 690 900 690 1060 730 C1240 690 1440 700 1600 730 L1600 820 L0 820 Z', '#7F6FD0', 'mh');
  // 달 표면
  s += path('M0 800 C300 760 600 752 800 762 C1000 772 1300 752 1600 776 L1600 1000 L0 1000 Z', K.lin([[0, '#DCD5FF'], [0.4, '#B8ACF0'], [1, '#8E7FD8']], 0, 1, 'moon'));
  s += crater(K, 220, 900, 90, '#B8ACF0') + crater(K, 1380, 920, 110, '#B8ACF0') + crater(K, 1200, 820, 46, '#C4B9F4') + crater(K, 420, 820, 40, '#C4B9F4');
  // 깃발 (안전 폭 가장자리 x 1040, 바닥선 뒤)
  s += rect(1036, 660, 8, 160, 4, K.cyl('#E9E6F6')) + path('M1044 664 C1080 654 1100 680 1140 670 L1140 726 C1100 736 1080 710 1044 720 Z', K.ball('#FFC93C', { tag: 'flag' }));
  s += path('M1080 682 L1088 696 L1102 698 L1092 708 L1094 722 L1080 714 L1066 722 L1068 708 L1058 698 L1072 696 Z', '#FFFFFF', 'opacity=".9"');
  s += ell(1040, 822, 30, 6, '#2A1F4A', 'opacity=".2"');
  // 근경 바위
  s += boulder(K, 520, 800, 0.36, '#A99CE8') + boulder(K, 1290, 790, 0.42, '#A99CE8') + boulder(K, 160, 800, 0.5, '#9C8FE0');
  s += crater(K, 760, 980, 60, '#A99CE8') + crater(K, 1000, 960, 40, '#A99CE8');
  s += boulder(K, 70, 1010, 1.3, '#9C86D8') + boulder(K, 1550, 1012, 1.2, '#8E7FD8') + boulder(K, 300, 990, 0.5, '#A99CE8');
  return K.svg(s, VB, 'art scene scene-space');
}


// ======================= 지역 2~4 배경 (지도·판) =======================
function grassField(K, y0, tag = 'gf') {
  return path(`M0 ${y0} C300 ${y0 - 16} 600 ${y0 - 8} 800 ${y0} C1100 ${y0 + 10} 1300 ${y0 - 12} 1600 ${y0} L1600 1000 L0 1000 Z`, K.lin([[0, '#9BDA7A'], [0.5, '#7CC764'], [1, '#5DB24F']], 0, 1, tag));
}
function frontGrass(K) {
  let s = '';
  for (let x = 120; x < 1500; x += 170) s += tuft(x, 1000, 1.1, '#4FA34A');
  return s + shrub(K, 40, 1012, 1.9, '#4FB45A') + shrub(K, 1570, 1012, 1.8, '#4FB45A');
}
function daySky(K) {
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#7EC8FF'], [0.42, '#BDE5FF'], [0.66, '#FFF1D8']], 0, 1, 'sky'));
  return s + D(sun(K, 300, 170, 64) + cloud(K, 660, 140, 1.05) + cloud(K, 1220, 100, 0.9, 0.95) + cloud(K, 1470, 250, 0.65, 0.9) + cloud(K, 110, 320, 0.55, 0.85));
}
function farHills(K, c1 = '#AFCFE6', c2 = '#B8E0C8') {
  return hill(K, 'M0 580 C160 490 320 480 480 540 C640 460 840 450 1000 520 C1160 450 1360 460 1600 540 L1600 720 L0 720 Z', c1, 'far') +
    hill(K, 'M0 640 C200 570 420 570 600 620 C780 560 1020 560 1200 610 C1360 570 1500 580 1600 600 L1600 740 L0 740 Z', c2, 'h1') + haze(K, 500, 740, '#FFF6E6', 0.5, 'haze');
}

// 동물 농장 (ko 지역 2): 빨간 헛간(x 860~1120, 안전 폭 걸침) + 사일로 + 풍차 + 건초 + 울타리
function farm() {
  const K = kit('sc-farm');
  let s = daySky(K) + farHills(K);
  // 먼 밭 줄무늬
  s += path('M0 700 C300 660 700 650 1000 670 C1300 690 1500 670 1600 680 L1600 760 L0 760 Z', K.lin([[0, '#E8D27A'], [1, '#C9B85E']], 0, 1, 'field'));
  for (let i = 0; i < 8; i++) s += path(`M${i * 220} 700 L${i * 220 + 120} 760`, 'none', 'stroke="#B9A54E" stroke-width="5" opacity=".5"');
  // 풍차 (왼쪽 먼 곳)
  s += rect(250, 520, 40, 190, 14, K.cyl('#FFF1DA')) + path('M244 524 L270 486 L296 524 Z', '#E8574C');
  s += [0, 90, 180, 270].map(a => `<g ${rot(a + 20, 270, 520)}>${rect(266, 420, 8, 100, 4, K.cyl('#FFFFFF'))}${rect(274, 430, 30, 80, 6, '#FFFFFF', 'opacity=".85"')}</g>`).join('') + ell(270, 520, 12, 12, K.ball('#E8574C', { tag: 'hub' }));
  s += grassField(K, 760);
  // 헛간 (3/4 상자 + 박공)
  s += house(K, 880, 810, '#E8443E', '#7A5A9E', 1.15, { L: 200, W: 150, H: 150, RH: 100, door: '#FFF1DA' });
  // 사일로
  s += rect(1180, 520, 90, 260, 20, K.cyl('#BFD6FF')) + path('M1180 530 A45 45 0 0 1 1270 530 Z', K.ball('#E8574C', { tag: 'sil' }));
  for (let y = 570; y < 770; y += 40) s += rect(1180, y, 90, 5, 2, shade('#BFD6FF', 0.2), 'opacity=".5"');
  s += tree(K, 600, 770, 0.9, '#5BBE5A') + tree(K, 1400, 776, 0.85, '#66C45E') + pine(K, 1500, 770, 0.8, '#4FAE5C');
  // 울타리 + 건초
  s += fence(K, 0, 520, 820, 60) + fence(K, 1300, 1600, 820, 60);
  const hay = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` + ell(0, 4, 70, 10, '#3A2A4A', 'opacity=".14"') + rect(-60, -70, 120, 74, 30, K.ball('#F2C75A', { tag: 'hay' })) + [-30, 0, 30].map(xx => rect(xx - 2, -66, 4, 66, 2, '#C99A3A', 'opacity=".5"')).join('') + `</g>`;
  s += hay(360, 860, 0.9) + hay(1300, 870, 1);
  [[220, '#FF8FA3'], [480, '#FFD43F'], [1120, '#FFFFFF'], [1440, '#FF8FA3']].forEach(([x, c], i) => s += flower(K, x, 940 + (i % 2) * 10, c));
  s += frontGrass(K);
  return K.svg(s, VB, 'art scene scene-farm');
}

// 알록달록 시장 (ko 지역 3): 줄무늬 차양 가게 3채 + 과일 상자 + 깃발 줄
function market() {
  const K = kit('sc-market');
  let s = daySky(K) + farHills(K);
  s += house(K, 80, 700, '#FFE08A', '#4F8BE0', 0.7, { op: 0.9 }) + house(K, 1400, 700, '#BFE3FF', '#E8574C', 0.7, { op: 0.9 });
  s += rect(0, 700, 1600, 300, 0, K.lin([[0, '#F6E3C4'], [1, '#E2C9A0']], 0, 1, 'plaza'));
  seed = 9; for (let i = 0; i < 70; i++) { const x = rnd() * 1600, y = 720 + rnd() * 270; s += ell(x, y, 22, 9, '#D9BE94', 'opacity=".45"'); }
  // 깃발 줄
  const bunting = (x0, x1, y, sag) => { let b = `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag} ${x1} ${y}" fill="none" stroke="#8B7355" stroke-width="3"/>`; const cols = ['#FF5A4E', '#FFC93C', '#3EC27A', '#3D8BEB', '#FF8FB8']; for (let i = 1; i < 12; i++) { const t = i / 12, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t) * 0.5 * 2; b += path(`M${r1(x - 14)} ${r1(yy)} L${r1(x + 14)} ${r1(yy)} L${r1(x)} ${r1(yy + 30)} Z`, cols[i % 5]); } return b; };
  s += bunting(0, 800, 300, 120) + bunting(800, 1600, 300, 120);
  // 가게 (뒤 판 + 차양 + 진열대)
  const stall = (x, w, c1, fruit) => {
    let t = ell(x + w / 2, 806, w * 0.6, 14, '#3A2A4A', 'opacity=".14"');
    t += rect(x + 10, 470, 16, 340, 8, K.cyl('#B98A5A')) + rect(x + w - 26, 470, 16, 340, 8, K.cyl('#B98A5A'));
    t += rect(x + 20, 560, w - 40, 140, 16, K.plane('#FFF1DA', 0.2, 0.2));
    // 차양 줄무늬 + 둥근 아래 끝
    const aw = `M${x - 20} 470 L${x + w + 20} 470 L${x + w + 20} 540 ` + Array.from({ length: 6 }, (_, i) => { const xx = x + w + 20 - (i + 1) * (w + 40) / 6; return `Q${r1(xx + (w + 40) / 12)} 580 ${r1(xx)} 540`; }).join(' ') + ' Z';
    t += path(aw, K.ball(c1, { tag: 'aw' + c1.slice(1), cy: 0.2 }));
    t += `<g clip-path="${K.clip(`<path d="${aw}"/>`, 'aw' + x)}">` + Array.from({ length: 6 }, (_, i) => rect(x - 20 + i * (w + 40) / 6, 460, (w + 40) / 12, 130, 0, '#FFFFFF', 'opacity=".85"')).join('') + `</g>`;
    t += rect(x - 20, 452, w + 40, 26, 13, K.plane(shade(c1, 0.1), 0.3, 0.2));
    // 진열대 + 과일
    t += rect(x, 700, w, 100, 18, K.plane('#C98E5A', 0.25, 0.25)) + rect(x + 10, 714, w - 20, 10, 5, '#FFFFFF', 'opacity=".3"');
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) t += ell(x + 30 + i * (w - 60) / 4, 694 - j * 22 + (i % 2) * 4, 18, 17, K.ball(fruit[(i + j) % fruit.length], { tag: 'fr' + fruit[(i + j) % fruit.length].slice(1) }));
    return t;
  };
  s += stall(130, 300, '#3D8BEB', ['#FFD84A', '#6CC04A']) + stall(650, 300, '#FF5A4E', ['#E8443E', '#FF8A3D', '#FFD84A']) + stall(1170, 300, '#3EC27A', ['#F23B4F', '#9A7BF2']);
  // 앞 과일 상자
  const crate = (x, y, c) => rect(x, y - 60, 120, 64, 12, K.plane('#C98E5A', 0.25, 0.25)) + rect(x + 6, y - 42, 108, 5, 2, shade('#C98E5A', 0.3), 'opacity=".5"') + [0, 1, 2, 3].map(i => ell(x + 18 + i * 28, y - 66, 16, 15, K.ball(c, { tag: 'cr' + c.slice(1) }))).join('');
  s += crate(80, 960, '#E8443E') + crate(1400, 960, '#FF8A3D');
  return K.svg(s, VB, 'art scene scene-market');
}

// 공원 (ko 지역 4·ko-1-3): 큰 나무(x 640) + 미끄럼틀(오른쪽) + 그네(왼쪽) + 가운데 소풍 돗자리(바닥선 앞, 납작)
function park() {
  const K = kit('sc-park');
  let s = daySky(K) + farHills(K);
  s += tree(K, 120, 730, 0.8, '#66C45E') + pine(K, 230, 730, 0.7, '#4FAE5C') + tree(K, 1480, 726, 0.8, '#5BBE5A') + tree(K, 1000, 720, 0.6, '#66C45E');
  s += grassField(K, 740);
  // 산책길
  s += path('M560 740 C620 780 520 820 640 860 C760 900 1000 890 1160 940 L1300 1000 L1100 1000 C980 940 760 940 620 900 C460 860 540 790 500 740 Z', K.lin([[0, '#FFF1DA'], [1, '#EAD6B8']], 0, 1, 'path'));
  // 그네 (왼쪽)
  const fr = K.cyl('#3D8BEB');
  s += `<path d="M180 860 L260 560 L340 860 M460 860 L540 560 L620 860" fill="none" stroke="${fr}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>` + rect(240, 546, 320, 24, 12, K.plane('#3D8BEB', 0.3, 0.2));
  s += `<path d="M340 570 L340 760 M420 570 L420 760" stroke="#8E89A6" stroke-width="5"/>` + rect(320, 756, 120, 20, 10, K.plane('#FFC93C', 0.3, 0.2));
  // 미끄럼틀 (오른쪽)
  s += rect(1200, 560, 20, 300, 10, K.cyl('#FF8A3D')) + rect(1290, 560, 20, 300, 10, K.cyl('#FF8A3D'));
  for (let y = 600; y < 860; y += 50) s += rect(1210, y, 90, 10, 5, K.cyl('#FFC93C'));
  s += rect(1180, 540, 150, 30, 15, K.plane('#FF5A4E', 0.3, 0.2));
  s += path('M1320 560 C1400 580 1440 700 1480 840 L1520 840 C1480 680 1430 560 1330 540 Z', K.lin([[0, '#FFE680'], [1, '#FFC93C']], 1, 0, 'slide'));
  s += path('M1336 552 C1420 572 1462 690 1500 836', 'none', 'stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity=".6"');
  // 큰 나무 (안전 폭 왼쪽 끝 x 640)
  s += tree(K, 690, 790, 1.6, '#5BBE5A');
  // 소풍 돗자리 (가운데, 납작해서 소품과 겹쳐도 됨)
  const bl = 'M620 900 L980 880 L1040 960 L580 984 Z';
  s += path(bl, '#FFFFFF') + `<g clip-path="${K.clip(`<path d="${bl}"/>`, 'blk')}">` + Array.from({ length: 12 }, (_, i) => rect(560 + i * 40, 860, 20, 140, 0, '#E8443E', 'opacity=".8"')).join('') + Array.from({ length: 6 }, (_, i) => rect(560, 870 + i * 22, 500, 11, 0, '#E8443E', 'opacity=".45"')).join('') + `</g>`;
  [[200, '#FF8FA3'], [420, '#FFD43F'], [1100, '#FFFFFF'], [1300, '#FF8FA3'], [1420, '#FFD43F']].forEach(([x, c], i) => s += flower(K, x, 930 + (i % 2) * 14, c));
  s += frontGrass(K);
  return K.svg(s, VB, 'art scene scene-park');
}

// 산호초 (en 지역 2): 바닷속보다 산호가 빽빽한 벽 + 가운데 뒤 큰 부채 산호
function reef() {
  const K = kit('sc-reef');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#8BE6F0'], [0.35, '#3CC3D8'], [1, '#2A86C8']], 0, 1, 'w'));
  [[200, 0.22], [520, 0.14], [860, 0.1]].forEach(([x, o], i) => s += path(`M${x} 0 L${x + 110} 0 L${x + 440} 1000 L${x + 230} 1000 Z`, K.lin([[0, '#FFFFFF', o], [1, '#FFFFFF', 0]], 0, 1, 'ray' + i)));
  for (let i = 0; i < 8; i++) s += fishSil(980 + (i % 4) * 46 + (i > 3 ? 22 : 0), 260 + (i > 3 ? 34 : 0), 0.8, '#E8FAFF', 0.45);
  // 먼 산호 벽
  s += path('M0 720 C80 600 180 620 240 660 C300 560 420 580 470 650 C540 600 620 620 660 690 L940 690 C980 620 1060 600 1120 650 C1180 580 1300 570 1360 660 C1420 610 1540 600 1600 660 L1600 780 L0 780 Z', '#6FB4D4', 'opacity=".65"');
  // 부채 산호 (가운데 뒤)
  const fan = 'M800 780 C700 760 640 640 680 540 C720 450 880 450 920 540 C960 640 900 760 800 780 Z';
  s += path(fan, K.ball('#B98BFF', { tag: 'fan', cy: 0.3 }));
  s += `<g clip-path="${K.clip(`<path d="${fan}"/>`, 'fan')}">` + Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.15 + i * 0.0875); return `<path d="M800 790 L${r1(800 - Math.cos(a) * 340)} ${r1(790 - Math.sin(a) * 340)}" stroke="#D9C2FF" stroke-width="7" opacity=".7"/>`; }).join('') + `</g>`;
  s += path('M800 790 C800 750 800 720 800 700', 'none', `stroke="${K.cyl('#9A6ADE')}" stroke-width="20" stroke-linecap="round"`);
  s += path('M0 800 C300 770 600 764 800 778 C1000 792 1300 770 1600 784 L1600 1000 L0 1000 Z', K.lin([[0, '#FFE6B8'], [1, '#EFC688']], 0, 1, 'sand'));
  s += coralBranch(K, 300, 820, 1.2, '#FF8A5B') + coralBranch(K, 1290, 816, 1.15, '#FF6B8A') + brainCoral(K, 470, 820, 66, '#FFC15A') + brainCoral(K, 1110, 820, 60, '#7FD6C8') + brainCoral(K, 160, 830, 50, '#B98BFF');
  s += kelp(K, 80, 840, 420, '#3FAE6A', 6) + kelp(K, 1520, 840, 440, '#3FAE6A', -6) + kelp(K, 1440, 830, 300, '#4FBE74', 8);
  s += coralBranch(K, 40, 1010, 1.7, '#FFC15A') + coralBranch(K, 1560, 1010, 1.6, '#FF8FB8');
  return K.svg(s, VB, 'art scene scene-reef');
}

// 보물섬 (en 지역 3): 바다 위 섬 + 야자수 + 보물 상자(가운데 뒤, x 800 섬 언덕 위)
function island() {
  const K = kit('sc-island');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#6FCBF0'], [0.38, '#B8E8FA'], [0.54, '#F2FBFF']], 0, 1, 'sky'));
  s += D(sun(K, 300, 170, 64) + cloud(K, 700, 140, 1.0) + cloud(K, 1260, 110, 0.85) + cloud(K, 120, 320, 0.55, 0.8));
  s += rect(0, 548, 1600, 452, 0, K.lin([[0, '#5AC8D8'], [0.4, '#34B4CC'], [1, '#2A92CC']], 0, 1, 'water'));
  s += hill(K, 'M200 548 C240 520 300 520 340 548 Z', '#9FD3B6', 'isl') + hill(K, 'M1300 548 C1340 516 1420 516 1460 548 Z', '#B3DCC6', 'isl2');
  // 섬: 모래 언덕 + 풀
  s += path('M0 1000 L0 790 C200 700 500 640 800 640 C1100 640 1400 700 1600 790 L1600 1000 Z', K.lin([[0, '#FFEBC0'], [1, '#F0C888']], 0, 1, 'sand'));
  s += path('M0 790 C200 700 500 640 800 640 C1100 640 1400 700 1600 790', 'none', 'stroke="#FFFFFF" stroke-width="12" opacity=".7"');
  s += path('M560 670 C640 640 960 640 1040 670 C960 680 640 680 560 670 Z', '#8ED36F');
  // 야자수 2그루
  const palmT = (x, y, k, flip) => { const f = flip ? -1 : 1; let t = `<g transform="translate(${x} ${y}) scale(${k * f} ${k})"><path d="M0 0 C0 -120 20 -240 70 -340" fill="none" stroke="${K.cyl('#B98A5A')}" stroke-width="34" stroke-linecap="round"/>`; const lf = (a, l, c) => `<g ${rot(a, 70, -340)}>` + path(`M70 -340 C${70 + l * 0.3} -380 ${70 + l * 0.7} -380 ${70 + l} -330 C${70 + l * 0.7} -350 ${70 + l * 0.3} -346 70 -340 Z`, K.ball(c, { tag: 'pl' + c.slice(1), cy: 0.2 })) + `</g>`; t += lf(160, 200, '#5BBE5A') + lf(200, 180, '#4FAE5C') + lf(120, 170, '#6CC04A') + lf(10, 190, '#4FAE5C') + lf(-30, 160, '#5BBE5A') + lf(60, 150, '#6CC04A'); return t + ell(70, -336, 22, 20, K.ball('#8A5A34', { tag: 'cn' })) + `</g>`; };
  s += palmT(470, 700, 1, false) + palmT(1180, 710, 0.9, true);
  // 보물 상자 (가운데 뒤 언덕 위)
  s += ell(800, 668, 110, 12, '#3A2A4A', 'opacity=".16"');
  s += rect(700, 570, 200, 100, 18, K.plane('#B97A4A', 0.25, 0.25)) + path('M700 590 C700 520 900 520 900 590 Z', K.ball('#C98E5A', { tag: 'lid', cy: 0.3 }));
  s += rect(700, 584, 200, 14, 7, K.plane('#FFC93C', 0.3, 0.2)) + rect(780, 520, 40, 150, 10, K.plane('#FFC93C', 0.3, 0.2)) + rect(788, 600, 24, 30, 8, '#5B3A1F');
  [[730, 540], [760, 530], [850, 534]].forEach(([x, y]) => s += ell(x, y, 14, 12, K.ball('#FFE27A', { tag: 'gold' })));
  s += specDot(K, 740, 548, 20, 7, -10, 0.5);
  // 근경: 조개·불가사리·바위
  s += boulder(K, 60, 1010, 1.2, '#A9A3C2') + boulder(K, 1560, 1010, 1.1, '#9C98B8');
  s += ell(320, 950, 22, 15, K.ball('#FFB3A7', { tag: 'sh' })) + ell(1300, 960, 20, 14, K.ball('#FFD6A0', { tag: 'sh2' }));
  return K.svg(s, VB, 'art scene scene-island');
}

// 깊은 바다 (en 지역 4): 어둡지 않은 남색, 빛나는 해파리, 바위 아치
function deepSea() {
  const K = kit('sc-deep');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#3FA6D8'], [0.4, '#2C78C4'], [1, '#2A4FA8']], 0, 1, 'w'));
  s += ell(400, -60, 500, 200, K.rad([[0, '#FFFFFF', 0.35], [1, '#FFFFFF', 0]], {}, 'surf'));
  seed = 21; for (let i = 0; i < 40; i++) { const x = rnd() * 1600, y = rnd() * 760, r = 2 + rnd() * 3; s += ell(x, y, r * 2, r * 2, K.rad([[0, '#BFF6FF', 0.9], [1, '#BFF6FF', 0]], {}, 'glo')); }
  const jelly = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">` + ell(0, 0, 90, 80, K.rad([[0, c, 0.35], [1, c, 0]], {}, 'jg' + c.slice(1))) + path('M-50 0 C-50 -50 50 -50 50 0 C34 8 18 -4 0 6 C-18 -4 -34 8 -50 0 Z', K.ball(c, { tag: 'jl' + c.slice(1), cy: 0.3 })) +
    [-30, -10, 10, 30].map((xx, i) => `<path d="M${xx} 4 q${i % 2 ? 10 : -10} 30 0 60 t0 50" fill="none" stroke="${light(c, 0.3)}" stroke-width="6" stroke-linecap="round" opacity=".8"/>`).join('') + specDot(K, -18, -28, 14, 6, -20, 0.6) + `</g>`;
  s += jelly(300, 300, 1, '#FF9AC8') + jelly(1300, 260, 0.8, '#B98BFF') + jelly(1100, 480, 0.6, '#7FE0FF');
  // 바위 아치 (가운데 뒤)
  s += `<path d="M560 790 C540 620 640 500 800 500 C960 500 1060 620 1040 790 L940 790 C950 680 900 600 800 600 C700 600 650 680 660 790 Z" fill="${K.ball('#5A6FB8', { tag: 'arch', cy: 0.3 })}"/>`;
  s += path('M600 640 C640 560 720 520 800 516', 'none', 'stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".25"');
  s += path('M0 800 C300 770 600 764 800 778 C1000 792 1300 770 1600 784 L1600 1000 L0 1000 Z', K.lin([[0, '#C9C0F6'], [1, '#9C8FE0']], 0, 1, 'sand'));
  s += kelp(K, 120, 840, 440, '#3FAE8A', 6) + kelp(K, 1490, 840, 460, '#3FAE8A', -6);
  s += brainCoral(K, 380, 820, 60, '#FF8FB8') + brainCoral(K, 1220, 820, 56, '#7FE0C8') + coralBranch(K, 260, 820, 1, '#B98BFF') + coralBranch(K, 1340, 820, 1, '#FF9AC8');
  [[480, 900], [1120, 930], [800, 960]].forEach(([x, y]) => s += ell(x, y, 10, 10, K.rad([[0, '#FFF3B0', 0.9], [1, '#FFF3B0', 0]], {}, 'pg')) + ell(x, y, 5, 5, '#FFF8D0'));
  s += boulder(K, 60, 1010, 1.2, '#6F7FC8') + boulder(K, 1560, 1010, 1.1, '#5A6FB8');
  return K.svg(s, VB, 'art scene scene-deep-sea');
}

// 달 마을 (num 지역 2): 둥근 돔 집들(큰 돔은 오른쪽 바깥, 가운데 x600~1000은 비움) + 위에 지구 + 별
function moonTown() {
  const K = kit('sc-moontown');
  let s = spaceSky(K, false) + stars(K, 70, 600, 13, 0.14);
  if (DECOR) {
  s += planet(K, 1240, 200, 100, '#5CB8FF', null, 'earth');
  s += path('M1190 160 C1220 130 1260 150 1250 190 C1240 220 1196 214 1190 160 Z', '#6CC04A', 'opacity=".85"') + path('M1270 230 C1290 210 1320 220 1310 250 Z', '#6CC04A', 'opacity=".85"');
  }
  s += hill(K, 'M0 740 C200 680 380 690 520 720 C700 670 900 670 1060 710 C1240 670 1440 680 1600 710 L1600 820 L0 820 Z', '#7F6FD0', 'mh');
  s += path('M0 790 C300 750 600 742 800 752 C1000 762 1300 744 1600 766 L1600 1000 L0 1000 Z', K.lin([[0, '#DCD5FF'], [0.4, '#B8ACF0'], [1, '#8E7FD8']], 0, 1, 'moon'));
  const dome = (x, y, r, c, door) => {
    let t = ell(x + r * 0.1, y + 4, r * 1.1, r * 0.14, '#2A1F4A', 'opacity=".2"');
    t += path(`M${x - r} ${y} A${r} ${r} 0 0 1 ${x + r} ${y} Z`, K.ball(c, { tag: 'dm' + c.slice(1), cy: 0.3 }));
    t += rect(x - r, y - r * 0.12, r * 2, r * 0.14, r * 0.07, shade(c, 0.15));
    t += rect(x - r * 0.75, y - r * 0.42, r * 0.42, r * 0.2, r * 0.1, K.glass) + ell(x - r * 0.2, y - r * 0.7, r * 0.11, r * 0.11, K.glass);
    if (door) t += path(`M${x + r * 0.2} ${y} L${x + r * 0.2} ${y - r * 0.34} A${r * 0.16} ${r * 0.16} 0 0 1 ${x + r * 0.52} ${y - r * 0.34} L${x + r * 0.52} ${y} Z`, K.plane('#FFC93C', 0.3, 0.2)) + rect(x - r * 0.62, y - r * 0.78, r * 1.24, r * 0.06, r * 0.03, '#FFFFFF', 'opacity=".35"');
    t += `<path d="M${x} ${y - r} L${x} ${y - r - r * 0.35}" stroke="#C9C3E6" stroke-width="${r * 0.05}" stroke-linecap="round"/>` + ell(x, y - r - r * 0.38, r * 0.07, r * 0.07, K.ball('#FF5A4E', { tag: 'at' }));
    return t + specDot(K, x - r * 0.45, y - r * 0.7, r * 0.26, r * 0.1, -30, 0.5);
  };
  s += dome(260, 780, 120, '#ECEBF7', true) + dome(450, 790, 70, '#FFD0E2', true) + dome(1340, 760, 150, '#D9D2FF', true) + dome(1210, 784, 70, '#C9F0E6', true) + dome(1500, 790, 80, '#FFE8B0', true);
  s += crater(K, 200, 920, 80, '#B8ACF0') + crater(K, 1400, 930, 100, '#B8ACF0') + crater(K, 760, 980, 50, '#A99CE8');
  s += lamp(K, 560, 800, 160) + lamp(K, 1040, 800, 150) + boulder(K, 380, 840, 0.35, '#A99CE8') + boulder(K, 1250, 846, 0.4, '#A99CE8');
  s += boulder(K, 60, 1010, 1.2, '#9C86D8') + boulder(K, 1560, 1012, 1.1, '#8E7FD8');
  return K.svg(s, VB, 'art scene scene-moon-town');
}

// 별빛 들판 (num 지역 3): 보랏빛 언덕 들판에 빛나는 별꽃, 하늘에 큰 별
function starField() {
  const K = kit('sc-starfield');
  let s = spaceSky(K, true) + stars(K, 60, 520, 17, 0.25);
  const bigStar = (x, y, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; p.push(r1(x + Math.cos(a) * rr) + ' ' + r1(y + Math.sin(a) * rr)); } return ell(x, y, r * 2.2, r * 2.2, K.rad([[0, '#FFF3B0', 0.5], [1, '#FFF3B0', 0]], {}, 'bsg')) + `<path d="M${p.join(' L')}Z" fill="${K.ball('#FFD43F', { tag: 'bs' })}" stroke="${K.ball('#FFD43F', { tag: 'bs' })}" stroke-width="${r * 0.3}" stroke-linejoin="round"/>`; };
  s += D(bigStar(800, 220, 70) + bigStar(400, 300, 36) + bigStar(1250, 260, 44));
  s += hill(K, 'M0 700 C240 610 460 620 640 680 C820 610 1100 610 1300 670 C1420 640 1520 650 1600 670 L1600 820 L0 820 Z', '#8E76D0', 'ph') + haze(K, 600, 820, '#FFD0B0', 0.3, 'phz');
  s += path('M0 790 C300 750 600 742 800 752 C1000 762 1300 744 1600 766 L1600 1000 L0 1000 Z', K.lin([[0, '#B9A8F0'], [1, '#7F6FD0']], 0, 1, 'field'));
  const sflower = (x, y, k, c) => { let t = `<g transform="translate(${x} ${y}) scale(${k})">` + path('M-2 0 L-2 -60 L2 -60 L2 0 Z', '#5FC08A') + ell(-10, -26, 12, 5, '#5FC08A', rot(-30, -10, -26)); const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 9 : 20; p.push(r1(Math.cos(a) * rr) + ' ' + r1(-70 + Math.sin(a) * rr)); } return t + ell(0, -70, 34, 34, K.rad([[0, c, 0.5], [1, c, 0]], {}, 'sfg' + c.slice(1))) + `<path d="M${p.join(' L')}Z" fill="${K.ball(c, { tag: 'sfl' + c.slice(1) })}" stroke="${K.ball(c, { tag: 'sfl' + c.slice(1) })}" stroke-width="6" stroke-linejoin="round"/></g>`; };
  (DECOR ? [[120, 840, 1, '#FFD43F'], [260, 870, 0.8, '#FF9AC8'], [420, 830, 0.7, '#7FE0FF'], [1180, 836, 0.7, '#FFD43F'], [1330, 870, 0.9, '#FF9AC8'], [1480, 840, 1, '#7FE0FF'], [200, 980, 1.3, '#FFD43F'], [1420, 990, 1.3, '#FFD43F']] : []).forEach(a => s += sflower(...a));
  // 수정 바위 (가운데 뒤)
  const cry = (x, y, h, c) => path(`M${x - h * 0.2} ${y} L${x - h * 0.24} ${y - h * 0.7} L${x} ${y - h} L${x + h * 0.24} ${y - h * 0.7} L${x + h * 0.2} ${y} Z`, K.lin([[0, light(c, 0.4)], [0.5, c], [1, shade(c, 0.2)]], 1, 0, 'cy' + c.slice(1)));
  s += cry(760, 760, 180, '#9AE0FF') + cry(840, 764, 130, '#C59BFF') + cry(700, 766, 110, '#FFB3D0');
  return K.svg(s, VB, 'art scene scene-star-field');
}

// 고리 행성 (num 지역 4): 분홍 행성 표면, 하늘을 가로지르는 큰 고리, 작은 달 2개
function ringPlanet() {
  const K = kit('sc-ring');
  let s = spaceSky(K, false) + stars(K, 80, 640, 23, 0.12);
  s += `<path d="M-100 520 C300 300 1300 220 1700 380" fill="none" stroke="${shade('#FFE2B8', 0.15)}" stroke-width="60" stroke-linecap="round" opacity=".9"/>` +
    `<path d="M-100 500 C300 280 1300 200 1700 360" fill="none" stroke="#FFE2B8" stroke-width="26" stroke-linecap="round" opacity=".9"/>` +
    `<path d="M-100 548 C300 330 1300 250 1700 410" fill="none" stroke="#FFC4A0" stroke-width="14" stroke-linecap="round" opacity=".7"/>`;
  s += planet(K, 820, 600, 150, '#9A7BF2', '#FFE2B8', 'rp', -8);
  s += D(planet(K, 360, 170, 50, '#7FE0C8', null, 'm1') + planet(K, 1300, 140, 34, '#FFD43F', null, 'm2'));
  s += hill(K, 'M0 720 C240 650 460 660 640 700 C820 640 1100 640 1300 690 C1420 660 1520 670 1600 690 L1600 820 L0 820 Z', '#D98BC0', 'rh');
  s += path('M0 790 C300 750 600 742 800 752 C1000 762 1300 744 1600 766 L1600 1000 L0 1000 Z', K.lin([[0, '#FFD0E2'], [0.4, '#F2A6C8'], [1, '#C97AB0']], 0, 1, 'ground'));
  s += crater(K, 220, 900, 90, '#F2A6C8') + crater(K, 1380, 920, 110, '#F2A6C8') + crater(K, 800, 980, 60, '#E898BE');
  // 가운데 뒤 둥근 바위 탑
  s += boulder(K, 800, 770, 1.1, '#E0A0D0') + boulder(K, 1100, 780, 0.6, '#D898C8') + boulder(K, 520, 780, 0.5, '#D898C8');
  s += boulder(K, 60, 1010, 1.2, '#C97AB0') + boulder(K, 1560, 1012, 1.1, '#B86AA0');
  return K.svg(s, VB, 'art scene scene-ring-planet');
}

export const GROUND = { 'bus-stop': 0.84, 'town-road': 0.86, beach: 0.85, 'under-sea': 0.86, 'launch-pad': 0.84, space: 0.86,
  farm: 0.86, market: 0.86, park: 0.87, reef: 0.86, island: 0.86, 'deep-sea': 0.86, 'moon-town': 0.82, 'star-field': 0.86, 'ring-planet': 0.86 };
export const SCENES = { 'bus-stop': busStop, 'town-road': townRoad, beach, 'under-sea': underSea, 'launch-pad': launchPad, space,
  farm, market, park, reef, island, 'deep-sea': deepSea, 'moon-town': moonTown, 'star-field': starField, 'ring-planet': ringPlanet };
export { house, tree, pine, shrub, flower, tuft, fence, cloud, sun, hill, haze, stars, planet, crater, boulder, coralBranch, brainCoral, kelp, fishSil, spaceSky };
