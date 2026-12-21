// next/art/scenes.js — 배경 (viewBox 0 0 1600 1000). 가운데 x 570~1030(세로 화면에서 보이는 폭)에 중요한 것을 둔다.
// 해(빛)는 언제나 왼쪽 위. 먼 것은 옅고 푸르게(대기 원근), 가까운 것은 진하게. 바닥 띠(y 760~920)는 소품이 서는 자리라 비워 둔다.
import { C, kit, ell, path, rect, rot, specDot, roundBox, box3, light, shade, mix } from './kit.js';

const VB = '0 0 1600 1000';

function sun(K, x, y, r, c = '#FFE27A') {
  return ell(x, y, r * 3.2, r * 3.2, K.rad([[0, '#FFF6D0', 0.75], [0.4, '#FFF1C0', 0.25], [1, '#FFF1C0', 0]], {}, 'sunglow')) +
    ell(x, y, r, r, K.rad([[0, '#FFFBE6'], [0.6, c], [1, shade(c, 0.12)]], { cx: 0.42, cy: 0.4, r: 0.6 }, 'sun'));
}

function cloud(K, x, y, s = 1, op = 1) {
  const f = K.rad([[0, '#FFFFFF'], [0.6, '#FFFFFF'], [1, '#E2EAF7']], { cx: 0.42, cy: 0.32, r: 0.68 }, 'cl');
  const puffs = [[-70, 10, 46, 34], [-20, -14, 56, 46], [40, -4, 50, 40], [86, 14, 38, 28], [10, 20, 90, 26]];
  return `<g opacity="${op}" transform="translate(${x} ${y}) scale(${s})">` + ell(0, 34, 120, 10, '#B7C6E0', 'opacity=".25"') +
    puffs.map(([a, b, rx, ry]) => ell(a, b, rx, ry, f)).join('') + `</g>`;
}

function tree(K, x, y, s = 1, g = '#5BBE5A') {
  const leaf = K.ball(g, { tag: 'tr' + g.slice(1) });
  return `<g transform="translate(${x} ${y}) scale(${s})">` + ell(0, 0, 60, 10, '#2A3A2A', 'opacity=".18"') +
    rect(-10, -70, 20, 72, 8, K.cyl('#9A6A44')) +
    ell(-34, -96, 44, 40, leaf) + ell(30, -100, 42, 38, leaf) + ell(0, -136, 50, 46, leaf) + specDot(K, -18, -160, 20, 9, -20, 0.4) + `</g>`;
}

function hill(K, d, c, tag) {
  return path(d, K.lin([[0, light(c, 0.25)], [0.5, c], [1, shade(c, 0.12)]], 0, 1, tag));
}

// ---------------- 빵빵 마을: 거리 ----------------
function town(stop = true) {
  const K = kit(stop ? 'sc-busstop' : 'sc-townroad');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#8FD0FF'], [0.45, '#BFE6FF'], [0.68, '#FFF1D8']], 0, 1, 'sky'));
  s += sun(K, 300, 170, 62);
  s += cloud(K, 620, 150, 1.1) + cloud(K, 1180, 110, 0.9, 0.95) + cloud(K, 1450, 230, 0.7, 0.9) + cloud(K, 120, 300, 0.6, 0.85);
  // 먼 언덕 (옅고 푸르게)
  s += hill(K, 'M0 600 C200 470 420 480 600 560 C780 450 1020 450 1200 540 C1340 470 1500 480 1600 540 L1600 700 L0 700 Z', '#B8E0C8', 'h1');
  s += rect(0, 540, 1600, 160, 0, K.lin([[0, '#FFF6E6', 0], [1, '#FFF6E6', 0.45]], 0, 1, 'haze'));
  // 집들 (3/4 상자 + 지붕)
  const houses = [[150, 690, '#FFB4A2', '#E8574C'], [470, 680, '#FFE08A', '#4F8BE0'], [1140, 680, '#BFE3FF', '#FF8A3D'], [1420, 690, '#D8C8FF', '#E8574C']];
  houses.forEach(([x, y, wall, roof], i) => {
    const L = 180, W = 120, H = 130;
    const b = { O: [x, y], A: [0.95, -0.17], B: [-0.74, -0.2], L, W, H };
    const bx = box3(b);
    s += ell(x + 40, y + 6, 160, 16, '#3A2A4A', 'opacity=".12"');
    s += roundBox(K, b, wall, {
      side: rect(20, 30, 40, 40, 8, K.glass) + rect(110, 30, 40, 40, 8, K.glass) + rect(70, 60, 30, 70, 10, K.plane(roof, 0.2, 0.2)),
      front: rect(36, 34, 46, 40, 8, K.glass),
    }, { r: 10, round: 10 });
    // 박공 지붕: 앞쪽 삼각 + 옆 지붕면
    const p = bx.p;
    const t0 = p(0, 0, H), t1 = p(L, 0, H), t2 = p(L, W, H), t3 = p(0, W, H);
    const r0 = p(0, W / 2, H + 70), r1x = p(L, W / 2, H + 70);
    const pt = a => a.map(v => v.toFixed(1)).join(',');
    s += `<polygon points="${pt(t3)} ${pt(r0)} ${pt(r1x)} ${pt(t2)}" fill="${shade(roof, 0.2)}" stroke="${shade(roof, 0.2)}" stroke-width="14" stroke-linejoin="round"/>`;
    s += `<polygon points="${pt(t0)} ${pt(t3)} ${pt(r0)}" fill="${K.plane(light(wall, 0.15), 0.2, 0.1)}" stroke="${light(wall, 0.15)}" stroke-width="6" stroke-linejoin="round"/>`;
    s += `<polygon points="${pt(t0)} ${pt(r0)} ${pt(r1x)} ${pt(t1)}" fill="${K.plane(roof, 0.3, 0.15, 0)}" stroke="${light(roof, 0.2)}" stroke-width="14" stroke-linejoin="round"/>`;
  });
  // 나무
  s += tree(K, 360, 720, 1.1, '#5BBE5A') + tree(K, 1000, 712, 1.2, '#4FB45A') + tree(K, 1300, 726, 0.9, '#66C45E');
  // 가까운 잔디·인도·도로
  s += rect(0, 700, 1600, 80, 0, K.lin([[0, '#8ED36F'], [1, '#6CBF57']], 0, 1, 'grass'));
  s += rect(0, 760, 1600, 40, 0, K.lin([[0, '#FFF1DA'], [1, '#EBD7B8']], 0, 1, 'walk'));
  s += rect(0, 800, 1600, 140, 0, K.lin([[0, '#8D88A6'], [0.5, '#7A7594'], [1, '#68637F']], 0, 1, 'road'));
  for (let x = 40; x < 1600; x += 200) s += rect(x, 862, 110, 14, 7, '#FFF4D6', 'opacity=".9"');
  s += rect(0, 940, 1600, 60, 0, K.lin([[0, '#7CCB62'], [1, '#5DB24F']], 0, 1, 'grass2'));
  if (stop) {
    // 버스 정류장: 지붕 있는 의자 + 둥근 표지판 (화면 가운데 오른쪽, 소품 자리 위쪽 인도에)
    const sh = { O: [880, 790], A: [0.95, -0.17], B: [-0.74, -0.2], L: 210, W: 60, H: 16 };
    s += ell(990, 792, 150, 14, '#3A2A4A', 'opacity=".14"');
    const post = (x, y) => rect(x - 6, y - 130, 12, 130, 6, K.cyl('#B9C2D8'));
    s += post(870, 790) + post(1060, 756);
    const bench = { O: [900, 780], A: [0.95, -0.17], B: [-0.74, -0.2], L: 150, W: 30, H: 12 };
    s += roundBox(K, bench, '#FF8A3D', {}, { r: 5, round: 5 });
    const roof = { O: [856, 664], A: [0.95, -0.17], B: [-0.74, -0.2], L: 240, W: 70, H: 18 };
    s += roundBox(K, roof, '#FFC93C', {}, { r: 8, round: 8 });
    // 표지판
    s += rect(1144, 640, 12, 160, 6, K.cyl('#B9C2D8'));
    s += ell(1150, 640, 46, 46, K.ball('#FF8A3D', { tag: 'sign' })) + ell(1150, 640, 36, 36, K.ball('#FFF6E6', { tag: 'sign2' }));
    s += rect(1124, 622, 52, 30, 9, '#FFC93C') + rect(1130, 628, 14, 10, 3, '#3D4F9A') + rect(1150, 628, 14, 10, 3, '#3D4F9A') + ell(1134, 654, 6, 6, '#2E2A3A') + ell(1166, 654, 6, 6, '#2E2A3A');
  }
  // 꽃 몇 송이
  [[120, 970, '#FF8FA3'], [520, 960, '#FFD43F'], [880, 972, '#FFFFFF'], [1260, 962, '#FF8FA3'], [1520, 970, '#FFD43F']].forEach(([x, y, c]) => {
    s += [0, 72, 144, 216, 288].map(a => ell(x + Math.cos(a * Math.PI / 180) * 10, y + Math.sin(a * Math.PI / 180) * 10, 9, 9, K.ball(c, { tag: 'fl' }))).join('') + ell(x, y, 6, 6, '#FFB43D');
  });
  return K.svg(s, VB, 'art scene scene-' + (stop ? 'bus-stop' : 'town-road'));
}

// ---------------- 영어 바다: 바닷가 ----------------
function beach() {
  const K = kit('sc-beach');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#7FD3F2'], [0.4, '#BDEBFA'], [0.56, '#F2FBFF']], 0, 1, 'sky'));
  s += sun(K, 300, 170, 62);
  s += cloud(K, 700, 150, 1.0) + cloud(K, 1250, 120, 0.85) + cloud(K, 1480, 260, 0.6, 0.9);
  // 먼 섬
  s += hill(K, 'M1080 560 C1140 500 1260 490 1330 560 Z', '#9FD3B6', 'isl');
  s += `<path d="M1220 520 Q1214 470 1226 440" stroke="#9A7A5A" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    ell(1210, 440, 30, 9, '#6CBF7A', rot(-20, 1210, 440)) + ell(1244, 438, 30, 9, '#6CBF7A', rot(20, 1244, 438)) + ell(1226, 432, 9, 26, '#7ACB84');
  // 바다
  s += rect(0, 556, 1600, 444, 0, K.lin([[0, '#7EDBE2'], [0.25, '#3FC1C9'], [0.7, '#2A8FD0'], [1, '#2470BF']], 0, 1, 'water'));
  s += rect(0, 556, 1600, 12, 0, '#FFFFFF', 'opacity=".35"');
  // 해 반짝임 기둥
  for (let i = 0; i < 9; i++) s += rect(260 + (i % 3) * 18 - 30, 590 + i * 34, 80 - i * 4, 6, 3, '#FFFFFF', `opacity="${(0.6 - i * 0.05).toFixed(2)}"`);
  // 물결선
  const wave = (y, x0, w, op) => `<path d="M${x0} ${y} q${w / 4} -14 ${w / 2} 0 t${w / 2} 0" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity="${op}"/>`;
  [[640, 500, 90, 0.5], [660, 1300, 90, 0.5], [720, 820, 120, 0.55], [760, 180, 120, 0.5], [800, 1180, 130, 0.5], [860, 620, 140, 0.45]].forEach(a => s += wave(...a));
  // 모래사장 (앞쪽, 소품이 서는 자리)
  s += path('M0 790 C300 750 600 744 800 760 C1000 776 1300 754 1600 772 L1600 1000 L0 1000 Z', K.lin([[0, '#FFEBC0'], [1, '#F4CF8E']], 0, 1, 'sand'));
  s += path('M0 790 C300 750 600 744 800 760 C1000 776 1300 754 1600 772', 'none', 'stroke="#FFFFFF" stroke-width="10" opacity=".7"');
  // 조개·불가사리
  s += ell(240, 940, 22, 16, K.ball('#FFB3A7', { tag: 'sh' })) + ell(1380, 950, 20, 14, K.ball('#FFD6A0', { tag: 'sh2' }));
  // 파라솔 (왼쪽) · 모래성 (오른쪽)
  s += ell(470, 892, 120, 16, '#3A2A4A', 'opacity=".14"') + rect(464, 700, 12, 190, 6, K.cyl('#FFFFFF'));
  const um = 'M330 730 Q470 600 610 730 Q575 712 540 730 Q505 712 470 730 Q435 712 400 730 Q365 712 330 730 Z';
  s += path(um, K.ball('#FF6B6B', { tag: 'um', cy: 0.2 }));
  s += `<g clip-path="${K.clip(`<path d="${um}"/>`, 'um')}">` + path('M440 600 L470 600 L455 740 L420 740 Z', '#FFFFFF', 'opacity=".9"') + path('M520 600 L550 640 L560 740 L520 740 Z', '#FFFFFF', 'opacity=".9"') + `</g>`;
  const sc = K.ball('#F2C77E', { tag: 'sc' });
  s += ell(1180, 902, 110, 14, '#3A2A4A', 'opacity=".14"') + rect(1090, 830, 180, 70, 14, sc) + rect(1120, 770, 120, 70, 12, sc) + rect(1160, 720, 40, 60, 10, sc) +
    path('M1180 720 L1180 680', 'none', 'stroke="#B9A48A" stroke-width="4"') + path('M1180 680 L1210 690 L1180 700 Z', '#FF6B6B');
  return K.svg(s, VB, 'art scene scene-beach');
}

// ---------------- 숫자 우주: 달 위 ----------------
function space(pad = false) {
  const K = kit(pad ? 'sc-pad' : 'sc-space');
  let s = rect(0, 0, 1600, 1000, 0, pad ? K.lin([[0, '#2A2470'], [0.45, '#5B45B8'], [0.75, '#C48BE0'], [0.9, '#FFC4A0']], 0, 1, 'sky')
    : K.lin([[0, '#1E1A55'], [0.5, '#3B2F8C'], [0.85, '#6A4FC8']], 0, 1, 'sky'));
  // 은하 안개
  s += ell(1100, 300, 520, 180, K.rad([[0, '#B98BFF', 0.35], [1, '#B98BFF', 0]], {}, 'neb'), rot(-18, 1100, 300));
  s += ell(400, 520, 420, 140, K.rad([[0, '#6FD6FF', 0.2], [1, '#6FD6FF', 0]], {}, 'neb2'), rot(10, 400, 520));
  // 별 (고정 배치)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const st = K.rad([[0, '#FFFFFF', 1], [0.4, '#FFF6D0', 0.7], [1, '#FFF6D0', 0]], {}, 'st');
  for (let i = 0; i < (pad ? 40 : 90); i++) { const x = rnd() * 1600, y = rnd() * (pad ? 420 : 760), r = 2 + rnd() * 5; s += ell(x, y, r * 2.2, r * 2.2, st); }
  // 행성 (빛은 왼쪽 위)
  const ring = (front) => `<g ${rot(-14, 1270, 250)}><path d="M1060 250 A210 40 0 0 ${front ? 0 : 1} 1480 250" fill="none" stroke="${front ? '#FFE2B8' : '#E8B98E'}" stroke-width="16" stroke-linecap="round"/></g>`;
  s += ring(false) + ell(1270, 250, 120, 120, K.ball('#FF9AC8', { tag: 'p1' })) + ring(true);
  s += ell(330, 230, 70, 70, K.ball('#7FD6FF', { tag: 'p2' }));
  s += ell(800, 120, 30, 30, K.ball('#FFD43F', { tag: 'p3' }));
  if (pad) {
    // 먼 보랏빛 언덕 + 발사대 (가운데 오른쪽)
    s += hill(K, 'M0 700 C240 600 460 610 640 680 C820 600 1100 600 1300 670 C1420 630 1520 640 1600 670 L1600 820 L0 820 Z', '#9C86D8', 'ph');
    s += rect(0, 640, 1600, 180, 0, K.lin([[0, '#FFD0B0', 0], [1, '#FFD0B0', 0.35]], 0, 1, 'phz'));
  }
  // 달 표면 (소품이 서는 자리)
  s += path('M0 790 C300 740 600 730 800 744 C1000 756 1300 736 1600 760 L1600 1000 L0 1000 Z', K.lin([[0, '#D9D2FF'], [0.4, '#B8ACF0'], [1, '#8E7FD8']], 0, 1, 'moon'));
  const crater = (x, y, w) => ell(x, y, w, w * 0.28, K.lin([[0, '#8E7FD8'], [1, '#D6CEFF']], 0, 1, 'cr')) + ell(x + w * 0.06, y + w * 0.04, w * 0.8, w * 0.18, '#A396E4', 'opacity=".6"');
  s += crater(220, 880, 90) + crater(1380, 900, 110) + crater(760, 960, 70) + (pad ? '' : crater(1080, 830, 50));
  if (pad) {
    s += rect(1040, 500, 24, 300, 8, K.cyl('#C9C3E6'));
    for (let y = 530; y < 790; y += 50) s += rect(1060, y, 60, 10, 5, K.cyl('#B3ABDA'));
    s += rect(1110, 500, 14, 300, 7, K.cyl('#C9C3E6'));
    s += rect(1150, 470, 16, 30, 8, K.ball('#FFD43F', { tag: 'lamp' })) + ell(1158, 470, 40, 40, K.rad([[0, '#FFE680', 0.6], [1, '#FFE680', 0]], {}, 'lg'));
    const deck = { O: [900, 850], A: [0.95, -0.17], B: [-0.74, -0.2], L: 330, W: 120, H: 26 };
    s += ell(1080, 850, 260, 24, '#2A1F4A', 'opacity=".2"') + roundBox(K, deck, '#8E89A6', { side: rect(10, 8, 310, 6, 3, '#FFC93C', 'opacity=".9"') }, { r: 8, round: 8 });
  }
  return K.svg(s, VB, 'art scene scene-' + (pad ? 'launch-pad' : 'space'));
}

// ---------------- 영어 바다: 얕은 바닷속 ----------------
function underSea() {
  const K = kit('sc-under');
  let s = rect(0, 0, 1600, 1000, 0, K.lin([[0, '#8BE6F0'], [0.35, '#3FC1D9'], [1, '#2470BF']], 0, 1, 'w'));
  // 왼쪽 위에서 내려오는 빛줄기
  [[180, 0.22], [420, 0.16], [700, 0.12], [980, 0.1]].forEach(([x, o], i) => {
    s += path(`M${x} 0 L${x + 120} 0 L${x + 420} 1000 L${x + 220} 1000 Z`, K.lin([[0, '#FFFFFF', o], [1, '#FFFFFF', 0]], 0, 1, 'ray' + i));
  });
  // 먼 바위 (옅게)
  s += path('M0 760 C120 640 300 640 380 720 C460 660 560 680 600 760 Z', '#5FA6C8', 'opacity=".6"');
  s += path('M1100 760 C1180 650 1340 630 1420 700 C1500 660 1580 680 1600 700 L1600 760 Z', '#5FA6C8', 'opacity=".6"');
  // 모래 바닥 (소품 자리)
  s += path('M0 800 C300 760 600 750 800 770 C1000 790 1300 760 1600 780 L1600 1000 L0 1000 Z', K.lin([[0, '#FFE6B8'], [1, '#EFC688']], 0, 1, 'sand'));
  // 해초·산호
  const weed = (x, h, c) => `<path d="M${x} 820 C${x - 30} ${820 - h * 0.3} ${x + 30} ${820 - h * 0.6} ${x} ${820 - h}" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round"/>` +
    `<path d="M${x - 4} 816 C${x - 32} ${816 - h * 0.3} ${x + 26} ${816 - h * 0.6} ${x - 4} ${820 - h}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".25"/>`;
  s += weed(130, 260, '#3FAE6A') + weed(180, 200, '#4FBE74') + weed(1460, 280, '#3FAE6A') + weed(1510, 210, '#4FBE74');
  const co = K.ball('#FF8FB8', { tag: 'co' });
  s += ell(360, 830, 46, 40, co) + ell(320, 800, 26, 26, co) + ell(400, 796, 24, 24, co) + ell(1240, 830, 50, 42, K.ball('#FFB45A', { tag: 'co2' })) + ell(1290, 800, 26, 26, K.ball('#FFB45A', { tag: 'co2' }));
  // 거품
  const bb = K.rad([[0, '#FFFFFF', 0], [0.7, '#FFFFFF', 0.15], [0.92, '#FFFFFF', 0.7], [1, '#FFFFFF', 0]], { cx: 0.5, cy: 0.5, r: 0.5 }, 'bub');
  [[520, 300, 18], [548, 240, 12], [530, 190, 8], [1080, 420, 16], [1104, 360, 10], [1350, 200, 14]].forEach(([x, y, r]) => s += ell(x, y, r, r, bb) + ell(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.2, '#FFFFFF', 'opacity=".8"'));
  return K.svg(s, VB, 'art scene scene-under-sea');
}

export const SCENES = { 'bus-stop': () => town(true), 'town-road': () => town(false), beach, 'under-sea': underSea, 'launch-pad': () => space(true), space: () => space(false) };
