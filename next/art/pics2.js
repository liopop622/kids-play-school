// next/art/pics2.js — 라운드 2 낱말 그림·가림 그림 (viewBox 0 0 200 200, 바닥선 y=176, 왼쪽 앞을 보는 3/4)
// 같은 kit 재질·빛(왼쪽 위)·눈 규칙을 쓴다. 스타일: production/art/STYLE.md
import { C, kit, ell, path, rect, rot, specDot, groundShadow, eyes, mouth, roundBox, box3, vShadow, light, shade, leg, scaleAt } from './kit.js';
import { bus } from './hosts.js';
import { house as houseScene, kelp } from './scenes.js';

const GROUND = 176;
const A3 = [0.95, -0.17], B3 = [-0.74, -0.2];

function wheel(K, cx, cy, r, cap) {
  const R = r + 3;
  return `<g class="wheel">` + `<path d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#2A1F2E" opacity=".4"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${K.tyre}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="${K.ball(C.hub, { tag: 'hb' })}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.26}" fill="${K.ball(cap, { tag: 'cap' })}"/>` + `</g>`;
}
// 평면 v = const (길이축 A, 높이) 변환: 지역 x=u, y=0(위 h=H)..H(아래 h=0)
const planeAt = (o, v, H) => `matrix(${A3[0]} ${A3[1]} 0 1 ${(o[0] + v * B3[0]).toFixed(1)} ${(o[1] + v * B3[1] - H).toFixed(1)})`;

// ---------------- 가림·장면 소품 ----------------
// 덤불: 소품을 뒤에 숨기는 용도(hideBehind). 가로 170, 높이 ~112. 잎 공 9개, 뒤 공은 진하게
function bush() {
  const K = kit('bush');
  const g = '#5BBE5A', gd = shade(g, 0.16);
  let s = groundShadow(K, 100, GROUND, 84);
  const back = K.ball(gd, { tag: 'bk' }), mid = K.ball(g, { tag: 'md' }), fr = K.ball(light(g, 0.06), { tag: 'fr' });
  s += ell(58, 120, 34, 32, back) + ell(100, 98, 40, 38, back) + ell(146, 118, 34, 32, back);
  s += ell(36, 146, 30, 28, mid) + ell(76, 124, 38, 36, mid) + ell(124, 122, 38, 36, mid) + ell(166, 148, 28, 26, mid);
  s += ell(64, 156, 36, 24, fr) + ell(112, 154, 42, 26, fr) + ell(150, 160, 28, 18, fr);
  s += ell(100, 166, 76, 12, K.ball(shade(g, 0.12), { tag: 'bt' }));
  s += specDot(K, 66, 104, 16, 7, -25, 0.45) + specDot(K, 112, 82, 14, 6, -25, 0.4) + specDot(K, 40, 132, 10, 5, -25, 0.35);
  // 작은 꽃 3송이 (덤불이 밋밋하지 않게)
  const fl = (x, y, c) => [0, 72, 144, 216, 288].map(a => ell(x + Math.cos(a * Math.PI / 180) * 4.6, y + Math.sin(a * Math.PI / 180) * 4.6, 4.4, 4.4, K.ball(c, { tag: 'fl' + c.slice(1) }))).join('') + ell(x, y, 2.8, 2.8, '#FFB43D');
  s += fl(92, 118, '#FF8FA3') + fl(140, 136, '#FFFFFF') + fl(52, 142, '#FFD43F');
  return K.svg(s);
}

// 바위: 둥근 덩어리 2개, 연보라 회색
function rock() {
  const K = kit('rock');
  const r = '#A9A3C2';
  let s = groundShadow(K, 104, GROUND, 80);
  s += path('M120 170 C112 140 128 112 152 112 C176 112 190 140 182 168 C178 178 126 180 120 170 Z', K.ball(shade(r, 0.08), { tag: 'b' }));
  s += path('M20 166 C14 128 40 86 88 84 C130 82 152 120 146 166 C142 180 26 182 20 166 Z', K.ball(r, { cx: 0.36, cy: 0.3 }));
  s += path('M40 120 C52 100 72 94 90 96', 'none', `stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".35"`);
  s += ell(70, 150, 10, 5, shade(r, 0.2), 'opacity=".35"') + ell(118, 128, 7, 4, shade(r, 0.2), 'opacity=".3"');
  s += path('M24 172 C40 162 58 166 70 172 Z', '#6CC04A', 'opacity=".9"') + path('M150 174 C160 166 172 168 180 174 Z', '#6CC04A', 'opacity=".9"');
  s += specDot(K, 62, 104, 18, 8, -25, 0.45);
  return K.svg(s);
}

// 큰 구름 (가림용·하늘): 거의 꽉 차는 크기, 그림자 없음
function cloudBig() {
  const K = kit('cloudbig');
  const f = K.rad([[0, '#FFFFFF'], [0.45, '#FFFFFF'], [0.8, '#DDE7F6'], [1, '#B4C6E6']], { cx: 0.42, cy: 0.28, r: 0.68 }, 'cl');
  let s = ell(100, 152, 88, 12, '#9FB2D6', 'opacity=".4"');
  const puffs = [[40, 120, 32, 28], [76, 96, 40, 38], [124, 86, 46, 44], [162, 116, 30, 28], [100, 128, 80, 26]];
  s += puffs.map(([x, y, rx, ry]) => ell(x, y, rx, ry, f)).join('');
  s += specDot(K, 110, 62, 20, 8, -20, 0.5) + specDot(K, 64, 80, 12, 5, -20, 0.45);
  return K.svg(s);
}

// ---------------- 탈것 ----------------
// 기차: 초록 기관차 + 빨간 운전실. 얼굴은 운전실 앞유리(탈것 눈 규칙), 보일러 앞판은 등만 (기존 캐릭터 닮지 않게)
function train() {
  const K = kit('train');
  const g = '#3EC27A', r = '#FF5A4E', fr = '#5A6A9E';
  const O = [44, 164];
  const ch = { O, A: A3, B: B3, L: 136, W: 56, H: 16 };
  const p = box3(ch).p;
  let s = vShadow(K, ch, 14);
  s += roundBox(K, ch, fr, { front: rect(3, 4, 50, 8, 4, K.chrome) }, { r: 6, round: 10 });
  // 운전실 (뒤)
  const cab = { O: p(84, 2, 16), A: A3, B: B3, L: 50, W: 52, H: 72 };
  const cb = box3(cab);
  const gl = K.glassU(6, 6, 40, 26);
  s += roundBox(K, cab, r, {
    side: rect(9, 8, 30, 24, 8, K.glass) + `<path d="M13 11 L21 11 L14 26 Z" fill="#fff" opacity=".3"/>`,
    front: rect(6, 6, 40, 26, 9, gl),
  }, { r: 12, round: 16 });
  // 운전실 지붕 (조금 넓게 덮음)
  const roof = { O: cb.p(-4, -4, 72), A: A3, B: B3, L: 58, W: 60, H: 9 };
  s += roundBox(K, roof, shade(r, 0.15), {}, { r: 5, round: 8 });
  // 얼굴은 운전실 앞유리 하나에만 (보일러 앞판에 입을 두면 얼굴이 둘로 갈라져 보임)
  s += `<g transform="${cb.front}">` + eyes(K, [{ x: 16, y: 15, r: 7.4 }, { x: 36, y: 15, r: 7.4 }], [0.25, 0.05], 'idle', gl) + `<g class="face">` + mouth(K, 26, 25, 10, 'idle', { mouth: '#FFD6E2', tongue: '#FF7FA6' }) + `</g></g>`;
  // 보일러 (원기둥): 축 평면에 몸통, 앞판은 앞면 평면의 원 → 타원
  const bo = p(0, 4, 16), R = 22, BL = 86;
  s += `<g transform="${planeAt(bo, 24, 2 * R)}">` + rect(0, 0, BL, 2 * R, R * 0.9, K.lin([[0, light(g, 0.45)], [0.3, light(g, 0.12)], [0.62, g], [0.9, shade(g, 0.26)], [1, shade(g, 0.3)]], 0, 1, 'boil')) +
    rect(20, 0, 5, 2 * R, 2, shade(g, 0.25), 'opacity=".35"') + rect(52, 0, 5, 2 * R, 2, shade(g, 0.25), 'opacity=".35"') +
    rect(R * 0.6, 6, BL - R * 1.4, 4, 2, '#FFFFFF', 'opacity=".45"') + `</g>`;
  const fb = box3({ O: bo, A: A3, B: B3, L: BL, W: 48, H: 2 * R });
  s += `<g transform="${fb.front}">` + `<circle cx="24" cy="${R}" r="${R}" fill="${K.ball(shade(g, 0.08), { tag: 'fp' })}"/>` +
    `<circle cx="24" cy="${R}" r="${R * 0.7}" fill="${K.ball(light(g, 0.12), { tag: 'fp2' })}"/>` +
    `<circle cx="24" cy="${R - 2}" r="7.5" fill="${K.ball('#FFF4C2', { tag: 'hl' })}"/>` + `</g>`;
  // 굴뚝 + 돔 + 김
  const cp = p(18, 28, 16 + 2 * R - 2);
  s += ell(cp[0], cp[1] + 1, 10, 4, K.ao) + rect(cp[0] - 7, cp[1] - 22, 14, 22, 5, K.cyl('#4A4560')) + ell(cp[0], cp[1] - 22, 11, 4.6, K.ball('#5A5570', { tag: 'chm' }));
  const dp = p(46, 28, 16 + 2 * R - 1);
  s += ell(dp[0], dp[1] - 3, 9, 7, K.ball('#FFC93C', { tag: 'dome' }));
  const sm = K.ball('#FFFFFF', { tag: 'sm' });
  s += ell(cp[0] + 2, cp[1] - 32, 8, 7, sm) + ell(cp[0] + 14, cp[1] - 42, 11, 9, sm) + ell(cp[0] + 32, cp[1] - 48, 13, 11, sm);
  // 바퀴 3개
  s += `<g transform="${box3(ch).side}">` + wheel(K, 22, 15, 14, '#FFC93C') + wheel(K, 56, 15, 14, '#FFC93C') + wheel(K, 110, 14, 16, '#FFC93C') + `</g>`;
  return K.svg(scaleAt(s, 0.98));
}

// 비행기: 하늘색 몸통, 노란 날개, 빨간 프로펠러. 왼쪽 앞을 보며 나는 자세, 조종석 유리에 눈
function airplane() {
  const K = kit('airplane');
  const b = '#5CB8FF', wg = '#FFC93C', rd = '#FF5A4E';
  let s = groundShadow(K, 104, GROUND, 66, 0.5);
  // 먼 날개 (몸 뒤, 위로)
  s += path('M104 92 C116 72 140 58 160 54 C166 54 168 58 164 62 L126 100 Z', K.ball(shade(wg, 0.12), { tag: 'w2' }));
  // 꼬리 날개
  s += path('M150 96 C156 74 164 58 172 52 C180 50 182 56 180 62 L172 102 Z', K.ball(rd, { tag: 'tail' }));
  s += path('M150 104 C164 100 180 100 188 104 C188 110 176 114 160 114 Z', K.ball(shade(wg, 0.06), { tag: 'st' }));
  // 몸통
  const bd = 'M36 112 C36 92 54 84 82 84 C116 84 150 88 176 98 C182 102 180 110 174 112 C148 122 116 130 82 130 C54 130 36 126 36 112 Z';
  s += path(bd, K.ball(b, { cx: 0.36, cy: 0.26, r: 0.8 }));
  const cpb = K.clip(`<path d="${bd}"/>`, 'bd');
  s += `<g clip-path="${cpb}">` + path('M30 116 C70 124 130 120 186 104 L186 140 L30 140 Z', '#FFFFFF', 'opacity=".5"') + rect(30, 110, 160, 5, 0, '#FFFFFF', 'opacity=".8"') + `</g>`;
  s += path('M60 90 C90 84 130 86 156 92', 'none', 'stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".5"');
  // 조종석 유리 + 눈
  const gl = K.glassU(62, 66, 48, 30);
  s += path('M62 92 C62 74 76 66 92 66 C104 66 112 76 112 90 Z', gl);
  s += path('M68 86 C70 76 78 71 86 70', 'none', 'stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity=".45"');
  s += eyes(K, [{ x: 78, y: 81, r: 6.6 }, { x: 96, y: 80, r: 6 }], [-0.3, 0.05], 'idle', gl);
  s += mouth(K, 54, 112, 13, 'idle') + ell(70, 106, 6, 3.6, K.blush);
  // 가까운 날개 (앞, 아래로 크게)
  s += path('M78 112 L132 112 C130 130 116 152 96 162 C88 166 80 162 82 154 Z', K.ball(wg, { cx: 0.4, cy: 0.2 }));
  s += path('M90 120 L120 118', 'none', `stroke="${light(wg, 0.5)}" stroke-width="4" stroke-linecap="round" opacity=".7"`);
  // 프로펠러
  s += ell(34, 112, 8, 10, K.ball(rd, { tag: 'hub' }));
  s += ell(30, 86, 5, 22, K.ball('#8E89A6', { tag: 'pb' }), 'opacity=".75"') + ell(30, 138, 5, 22, K.ball('#8E89A6', { tag: 'pb' }), 'opacity=".75"');
  s += ell(27, 112, 5, 5, K.ball(light(rd, 0.3), { tag: 'tip' }));
  return K.svg(s);
}

// 소방차: 빨강 + 흰 띠 + 지붕 사다리 + 경광등
function firetruck() {
  const K = kit('firetruck');
  const c = '#E8443E', fr = '#5A6A9E';
  const O = [56, 164];
  const ch = { O, A: A3, B: B3, L: 140, W: 58, H: 16 };
  const p = box3(ch).p;
  let s = vShadow(K, ch, 14);
  s += roundBox(K, ch, fr, { front: rect(3, 4, 52, 8, 4, K.chrome) }, { r: 6, round: 10 });
  // 뒤 장비 칸
  const bx = { O: p(50, 0, 16), A: A3, B: B3, L: 90, W: 58, H: 46 };
  const bb = box3(bx);
  s += roundBox(K, bx, c, {
    side: rect(8, 8, 32, 26, 6, K.plane('#E9EDF5', 0.2, 0.2)) + rect(46, 8, 32, 26, 6, K.plane('#E9EDF5', 0.2, 0.2)) +
      [12, 17, 22, 27].map(y => rect(10, y, 28, 1.6, 0.8, '#A9B1C6') + rect(48, y, 28, 1.6, 0.8, '#A9B1C6')).join('') +
      rect(4, 37, 82, 5, 2.5, '#FFFFFF', 'opacity=".9"'),
  }, { r: 10, round: 14 });
  // 사다리 (지붕 위, 길이 방향): 노란 큰 사다리 + 받침대. v1 M1: 109px 카드에서도 보이게 굵게
  const LH = 60, lt = (u, v, h = LH + (u + 30) * 0.2) => bb.p(u, v, h).map(q => q.toFixed(1)).join(' ');
  const rail = (v) => `<path d="M${lt(-30, v)} L${lt(88, v)}" stroke="#B8801C" stroke-width="10" stroke-linecap="round"/><path d="M${lt(-30, v, LH + 1.5)} L${lt(88, v, LH + 25.6)}" stroke="${K.cyl('#FFC93C')}" stroke-width="7.5" stroke-linecap="round"/>`;
  s += [8, 36].map(v => [-8, 60].map(u => `<path d="M${lt(u, v, 44)} L${lt(u, v)}" stroke="#C9CFDD" stroke-width="5" stroke-linecap="round"/>`).join('')).join('');
  s += rail(40) + Array.from({ length: 8 }, (_, i) => { const u = -22 + i * 14; return `<path d="M${lt(u, 40)} L${lt(u, 14)}" stroke="#E69A1E" stroke-width="5" stroke-linecap="round"/>`; }).join('') + rail(14);
  // 운전석
  const cab = { O: p(2, 1, 16), A: A3, B: B3, L: 48, W: 56, H: 56 };
  const cb = box3(cab);
  const gl = K.glassU(6, 6, 44, 24);
  s += roundBox(K, cab, c, {
    side: rect(9, 7, 30, 22, 7, K.glass) + `<path d="M13 10 L21 10 L14 24 Z" fill="#fff" opacity=".3"/>` + rect(4, 38, 40, 5, 2.5, '#FFFFFF', 'opacity=".9"'),
    front: rect(6, 6, 44, 24, 9, gl) + rect(6, 38, 10, 8, 4, K.ball('#FFF4C2', { tag: 'hl' })) + rect(40, 38, 10, 8, 4, K.ball('#FFF4C2', { tag: 'hl' })) + `<g class="face">` + mouth(K, 28, 39, 14, 'idle') + `</g>`,
  }, { r: 12, round: 16 });
  s += `<g transform="${cb.front}">` + eyes(K, [{ x: 17, y: 18, r: 7.8 }, { x: 39, y: 18, r: 7.8 }], [0.25, 0.05], 'idle', gl) + `</g>`;
  // 경광등 2개
  const l1 = cb.p(18, 14, 56), l2 = cb.p(18, 42, 56);
  s += ell(l2[0], l2[1] - 4, 7, 6, K.ball('#4FA3FF', { tag: 'sb' })) + ell(l1[0], l1[1] - 4, 7, 6, K.ball('#FF5A4E', { tag: 'sr' }));
  s += ell(l1[0], l1[1] - 4, 14, 12, K.rad([[0, '#FF8A7A', 0.45], [1, '#FF8A7A', 0]], {}, 'glw'));
  s += `<g transform="${box3(ch).side}">` + wheel(K, 26, 16, 16, '#FFC93C') + wheel(K, 114, 16, 16, '#FFC93C') + `</g>`;
  return K.svg(s);
}

// ---------------- 동물 ----------------
// 사자: 앉은 자세(강아지와 같은 뼈대), 둥근 갈기 공 고리
function lion() {
  const K = kit('lion');
  const b = '#F2B24A', mn = '#D9742E', cr = '#FBE3B0';
  let s = groundShadow(K, 108, GROUND, 66);
  s += path('M146 162 C166 160 178 146 176 126 C175 120 168 120 168 126 C168 140 158 148 142 152 Z', K.cyl(b, -30));
  s += ell(172, 122, 9, 10, K.ball(mn, { tag: 'tt' }));
  s += ell(124, 144, 40, 32, K.ball(b));
  s += ell(98, 128, 30, 40, K.ball(b, { tag: 't' }));
  s += ell(90, 138, 16, 24, K.ball(cr));
  s += leg(K, 110, 132, 170, 13, shade(b, 0.12));
  s += ell(138, 172, 18, 7, K.ball(cr, { tag: 'f' }));
  s += leg(K, 87, 126, 170, 16, b);
  s += ell(87, 172, 12, 6.5, K.ball(cr, { tag: 'f' }));
  // 갈기: 머리 둘레 공 12개 + 뒤 큰 원
  const hx = 86, hy = 76;
  s += ell(hx + 4, hy, 50, 48, K.ball(shade(mn, 0.08), { tag: 'mb' }));
  for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180, x = hx + 4 + Math.cos(a) * 42, y = hy + Math.sin(a) * 40; s += ell(x, y, 15, 15, K.ball(mn, { tag: 'mn' })); }
  s += specDot(K, 62, 44, 14, 6, -30, 0.4);
  s += ell(hx, hy + 2, 31, 29, K.ball(b, { tag: 'h' }));
  s += ell(66, 52, 8, 8, K.ball(b, { tag: 'e' })) + ell(108, 50, 8, 8, K.ball(b, { tag: 'e' }));
  s += specDot(K, 76, 60, 11, 5, -20, 0.5);
  s += ell(72, 94, 18, 13, K.ball(cr, { tag: 'm' }));
  s += path('M60 86 L72 86 L66 93 Z', K.ball('#7A4A3A', { tag: 'n' }));
  s += `<path d="M66 93 L66 98 M58 99 Q66 106 74 99" fill="none" stroke="${C.mouth}" stroke-width="2.4" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 77, y: 72, r: 7.8 }, { x: 99, y: 71, r: 6.8 }], [-0.3, 0.05]);
  s += ell(100, 90, 7, 4.5, K.blush);
  return K.svg(s);
}

// ---------------- 음식·물건 ----------------
function strawberry() {
  const K = kit('strawberry');
  const r = '#F23B4F', g = '#6CC04A';
  const d = 'M100 60 C138 58 158 78 156 106 C154 138 128 172 100 176 C72 172 46 138 44 106 C42 78 62 58 100 60 Z';
  let s = groundShadow(K, 102, GROUND, 52);
  s += path(d, K.ball(r, { cx: 0.38, cy: 0.32 }));
  const cp = K.clip(`<path d="${d}"/>`, 'sb');
  let seeds = '';
  for (let row = 0; row < 6; row++) for (let i = 0; i < 6; i++) {
    const y = 78 + row * 16, x = 52 + i * 19 + (row % 2) * 9;
    seeds += ell(x, y + 1.4, 3.2, 4.4, shade(r, 0.3), 'opacity=".45"') + ell(x, y, 2.2, 3.4, '#FFE27A');
  }
  s += `<g clip-path="${cp}">${seeds}</g>`;
  // 잎 (별 모양 꽃받침) + 꼭지
  [-70, -35, 0, 35, 70].forEach((a, i) => { const x = 100 + a * 0.5, y = 64 + Math.abs(a) * 0.08; s += path(`M100 60 C${x - 10} ${y - 6} ${x - 12} ${y + 10} ${x} ${y + 16} C${x + 12} ${y + 10} ${x + 10} ${y - 6} 100 60 Z`, K.ball(i % 2 ? shade(g, 0.1) : g, { tag: 'l' + (i % 2) })); });
  s += path('M98 58 C98 48 100 40 106 34 L111 37 C106 44 104 50 104 58 Z', K.cyl('#5A9A3A'));
  s += specDot(K, 68, 82, 16, 8, -35, 0.6) + specDot(K, 62, 98, 4, 3, 0, 0.7);
  return K.svg(s);
}

function cookie() {
  const K = kit('cookie');
  const c = '#E0A15A', ch = '#5A3A2A';
  let s = groundShadow(K, 100, GROUND, 74);
  // 3/4 원반: 옆 두께 + 윗면 타원
  s += path('M30 112 L30 134 C30 158 170 158 170 134 L170 112 Z', K.lin([[0, light(c, 0.1)], [0.5, shade(c, 0.12)], [1, shade(c, 0.3)]], 1, 0, 'side'));
  s += ell(100, 134, 70, 22, 'none');
  s += ell(100, 112, 70, 40, K.ball(c, { cx: 0.38, cy: 0.32 }));
  s += ell(100, 112, 62, 34, K.rad([[0.7, light(c, 0.2), 0], [1, light(c, 0.25), 0.5]], {}, 'rim'));
  // 초코칩
  [[70, 100, 8], [104, 92, 7], [134, 106, 8], [88, 124, 7], [122, 130, 6], [56, 120, 5], [146, 122, 5], [100, 110, 5]].forEach(([x, y, r]) => {
    s += ell(x + 1, y + 2, r * 1.1, r * 0.7, shade(c, 0.3), 'opacity=".5"') + ell(x, y, r, r * 0.68, K.ball(ch, { tag: 'cc' }));
  });
  s += specDot(K, 66, 90, 18, 6, -12, 0.5);
  return K.svg(s);
}


// 생일 케이크: 3/4 원통 + 윗면 크림 + 딸기 자리 3곳(full=true면 딸기가 올라감)
function cakeBase(full) {
  const K = kit(full ? 'cakefull' : 'cake');
  const c = '#FFD9A0', cr = '#FFF3F6', pk = '#FF8FB0';
  let s = groundShadow(K, 100, GROUND, 76);
  s += path('M28 104 L28 142 C28 168 172 168 172 142 L172 104 Z', K.lin([[0, light(c, 0.1)], [0.5, shade(c, 0.1)], [1, shade(c, 0.3)]], 1, 0, 'side'));
  // 분홍 크림 띠
  s += path('M28 104 L28 122 C28 146 172 146 172 122 L172 104 Z', K.lin([[0, light(pk, 0.1)], [0.5, pk], [1, shade(pk, 0.25)]], 1, 0, 'band'));
  for (let i = 0; i < 6; i++) { const x = 44 + i * 22; s += ell(x, 134 + (i % 2) * 3, 5, 5, K.ball(cr, { tag: 'dr' })); }
  s += ell(100, 104, 72, 38, K.ball(cr, { cx: 0.38, cy: 0.3 }));
  s += ell(100, 104, 62, 31, K.rad([[0.7, '#FFFFFF', 0], [1, shade(pk, 0.1), 0.35]], {}, 'rim'));
  const spots = [[100, 120], [66, 99], [134, 99]];
  spots.forEach(([x, y]) => {
    if (!full) s += ell(x, y + 1.5, 15, 8, shade(pk, 0.1), 'opacity=".5"') + ell(x, y, 14, 7.4, K.ball('#FFC2D6', { tag: 'sp' })) + ell(x, y, 8, 3.8, '#FFFFFF', 'opacity=".5"');
  });
  if (full) spots.forEach(([x, y]) => {
    const r = '#F23B4F';
    s += ell(x, y + 6, 15, 5, shade(pk, 0.3), 'opacity=".45"');
    s += path(`M${x} ${y - 16} C${x + 15} ${y - 17} ${x + 20} ${y - 8} ${x + 18} ${y} C${x + 15} ${y + 10} ${x + 6} ${y + 15} ${x} ${y + 15} C${x - 6} ${y + 15} ${x - 15} ${y + 10} ${x - 18} ${y} C${x - 20} ${y - 8} ${x - 15} ${y - 17} ${x} ${y - 16} Z`, K.ball(r, { cx: 0.38, cy: 0.32, tag: 'sb' }));
    [[-8, -4], [0, 2], [8, -4], [-4, 8], [5, 7]].forEach(([dx, dy]) => { s += ell(x + dx, y + dy, 1.5, 2.2, '#FFE27A'); });
    s += path(`M${x} ${y - 15} C${x - 8} ${y - 19} ${x - 11} ${y - 13} ${x - 6} ${y - 11} C${x - 3} ${y - 9} ${x} ${y - 12} ${x} ${y - 15} Z`, '#6CC04A') + path(`M${x} ${y - 15} C${x + 8} ${y - 19} ${x + 11} ${y - 13} ${x + 6} ${y - 11} C${x + 3} ${y - 9} ${x} ${y - 12} ${x} ${y - 15} Z`, '#58A83A');
    s += specDot(K, x - 7, y - 7, 5, 2.6, -35, 0.7);
  });
  s += specDot(K, 62, 86, 16, 5, -12, 0.55);
  return K.svg(s);
}
function cake() { return cakeBase(false); }
function cakeFull() { return cakeBase(true); }

function balloon() {
  const K = kit('balloon');
  const r = '#FF5A7A';
  let s = groundShadow(K, 104, GROUND, 34, 0.45);
  s += `<path d="M100 132 C92 146 112 156 102 172" fill="none" stroke="#B9A48A" stroke-width="2.6" stroke-linecap="round"/>`;
  s += path('M100 20 C134 20 154 46 154 76 C154 108 128 130 100 132 C72 130 46 108 46 76 C46 46 66 20 100 20 Z', K.ball(r, { cx: 0.38, cy: 0.3 }));
  s += path('M94 132 L106 132 L104 140 L96 140 Z', K.ball(shade(r, 0.1), { tag: 'k' }));
  s += specDot(K, 74, 50, 14, 22, 20, 0.7) + specDot(K, 70, 84, 4, 6, 10, 0.6);
  return K.svg(scaleAt(s, 1.12, 100, 176));
}


// ---------------- 라운드 2 작가 요청 (NEEDS.md 새 요청) ----------------
// 나무 (가림용): 줄기 + 큰 공 잎 덩어리. 가로 ~160
function treePic() {
  const K = kit('treep');
  const gc = '#5BBE5A';
  const leaf = K.ball(gc, { tag: 'lf' }), back = K.ball(shade(gc, 0.14), { tag: 'lb' });
  let s = groundShadow(K, 100, GROUND, 60);
  s += path('M90 176 L93 104 L107 104 L110 176 Q100 180 90 176 Z', K.cyl('#9A6A44'));
  s += path('M100 130 Q118 118 126 104', 'none', `stroke="${K.cyl('#9A6A44')}" stroke-width="8" stroke-linecap="round"`);
  s += ell(58, 96, 34, 30, back) + ell(144, 92, 34, 30, back);
  s += ell(58, 104, 36, 32, leaf) + ell(142, 100, 36, 32, leaf) + ell(100, 64, 48, 44, leaf) + ell(100, 106, 40, 30, leaf);
  s += specDot(K, 82, 40, 20, 8, -20, 0.5) + specDot(K, 44, 88, 10, 4, -20, 0.35);
  s += ell(126, 70, 6, 6, K.ball('#E8443E', { tag: 'ap' })) + ell(70, 116, 6, 6, K.ball('#E8443E', { tag: 'ap' })) + ell(150, 110, 5.5, 5.5, K.ball('#E8443E', { tag: 'ap' }));
  return K.svg(s);
}

// 뚜껑 열린 종이 상자
function box() {
  const K = kit('box');
  const c = '#D39A62';
  const b = { O: [64, 170], A: A3, B: B3, L: 92, W: 60, H: 66 };
  const bx = box3(b), p = bx.p;
  let s = vShadow(K, b, 2);
  // 뒤 날개 2개 (윗면 뒤 가장자리에서 위로)
  const flap = (a, b2, up, c2) => `<polygon points="${[a, b2, [b2[0] + up[0], b2[1] + up[1]], [a[0] + up[0], a[1] + up[1]]].map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${K.plane(c2, 0.25, 0.15)}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>`;
  s += flap(p(0, b.W, b.H), p(b.L, b.W, b.H), [-4, -30], shade(c, 0.08));
  s += flap(p(b.L, 0, b.H), p(b.L, b.W, b.H), [22, -22], shade(c, 0.12));
  s += roundBox(K, b, c, {
    top: rect(5, 5, b.L - 10, b.W - 10, 6, K.plane(shade(c, 0.4), 0.05, 0.1, -90)),
    side: rect(b.L / 2 - 8, 0, 16, 26, 2, light(c, 0.3), 'opacity=".55"') + `<path d="M20 40 L34 40 M27 34 L27 46" stroke="${shade(c, 0.35)}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`,
  }, { r: 6, round: 8 });
  // 앞 날개 2개 (밖으로 젖혀짐)
  s += flap(p(0, 0, b.H), p(b.L, 0, b.H), [8, 26], light(c, 0.08));
  s += flap(p(0, 0, b.H), p(0, b.W, b.H), [-16, 8], light(c, 0.14));
  return K.svg(s);
}

function housePic() {
  const K = kit('housep');
  let s = groundShadow(K, 100, GROUND, 86);
  s += houseScene(K, 78, 174, '#FFE08A', '#E8574C', 0.52);
  return K.svg(s);
}

// 물결 덩어리 (가림용): 파도 3겹 + 흰 거품 말림
function wave() {
  const K = kit('wave');
  let s = '';
  const top = (y, h) => `M14 ${y} C30 ${y - h} 56 ${y - h} 66 ${y - h * 0.3} C78 ${y - h * 1.2} 110 ${y - h * 1.2} 120 ${y - h * 0.3} C132 ${y - h * 1.1} 166 ${y - h} 186 ${y}`;
  const layer = (y, h, c, tag) => path(`${top(y, h)} C192 ${y + 20} 190 168 176 174 C140 180 60 180 24 174 C10 168 8 ${y + 20} 14 ${y} Z`, K.ball(c, { tag, cy: 0.2, r: 0.8 }));
  const crest = (y, h, op) => `<path d="${top(y, h)}" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linecap="round" opacity="${op}" transform="translate(0 4)"/>`;
  s += ell(100, 176, 90, 10, K.ground);
  s += layer(100, 40, '#2A92CC', 'w1') + crest(100, 40, 0.55) + layer(124, 36, '#34B4CC', 'w2') + crest(124, 36, 0.7) + layer(150, 30, '#5AC8D8', 'w3') + crest(150, 30, 0.85);
  const foam = K.ball('#FFFFFF', { tag: 'fm' });
  [[66, 92, 7], [120, 92, 7], [66, 118, 6], [120, 116, 6], [66, 144, 6], [120, 142, 6], [30, 88, 5], [170, 92, 5]].forEach(([x, y, r]) => s += ell(x, y, r, r, foam));
  return K.svg(s);
}

function seaweed() {
  const K = kit('seaweed');
  let s = groundShadow(K, 100, GROUND, 52);
  s += `<g transform="translate(100 176) scale(.36) translate(-100 -0)">` + kelp(K, 40, 0, 400, '#3FAE6A', 6) + kelp(K, 110, 0, 440, '#4FBE74', -6) + kelp(K, 170, 0, 330, '#3FAE6A', 8) + `</g>`;
  s += ell(100, 172, 50, 9, K.ball('#EFC688', { tag: 'sd' }));
  return K.svg(s);
}

function palm() {
  const K = kit('palm');
  let s = groundShadow(K, 100, GROUND, 66);
  s += ell(100, 170, 62, 14, K.ball('#F4CF8E', { tag: 'sd' }));
  s += `<path d="M96 170 C96 130 104 90 124 52" fill="none" stroke="${K.cyl('#B98A5A')}" stroke-width="16" stroke-linecap="round"/>`;
  const leaf = (a, l, c) => `<g ${rot(a, 124, 50)}>` + path(`M124 50 C${124 + l * 0.3} 30 ${124 + l * 0.7} 30 ${124 + l} 58 C${124 + l * 0.7} 44 ${124 + l * 0.3} 46 124 50 Z`, K.ball(c, { tag: 'pl' + c.slice(1), cy: 0.2 })) + `</g>`;
  s += leaf(190, 70, '#4FAE5C') + leaf(150, 64, '#5BBE5A') + leaf(-20, 66, '#4FAE5C') + leaf(20, 58, '#6CC04A') + leaf(230, 56, '#6CC04A') + leaf(-60, 50, '#5BBE5A');
  s += ell(118, 58, 9, 9, K.ball('#8A5A34', { tag: 'cn' })) + ell(132, 60, 8, 8, K.ball('#8A5A34', { tag: 'cn' }));
  return K.svg(s);
}

// 작은 새: 하늘색 몸, 날개 펼침, 왼쪽을 보며 남
function bird() {
  const K = kit('bird');
  const b = '#5CB8FF', bl = '#EAF6FF', o = '#FF8A3D';
  let s = groundShadow(K, 104, GROUND, 40, 0.45);
  s += path('M112 92 C124 60 150 46 172 48 C164 64 152 84 132 104 Z', K.ball(shade(b, 0.12), { tag: 'w2' }));
  s += path('M140 118 C156 116 170 120 180 128 C168 132 152 132 138 128 Z', K.ball(shade(b, 0.06), { tag: 'tl' }));
  s += ell(108, 116, 44, 34, K.ball(b));
  const cp = K.clip('<ellipse cx="108" cy="116" rx="44" ry="34"/>', 'bd');
  s += `<g clip-path="${cp}">` + ell(96, 140, 40, 22, K.ball(bl, { tag: 'bl' })) + `</g>`;
  s += ell(76, 92, 30, 28, K.ball(b, { tag: 'h' }));
  s += path('M42 92 C44 86 52 84 54 88 L50 98 C46 98 42 96 42 92 Z', K.ball(o, { tag: 'bk' }));
  s += specDot(K, 66, 74, 11, 5, -20, 0.6);
  s += eyes(K, [{ x: 66, y: 88, r: 6.6 }, { x: 84, y: 86, r: 5.8 }], [-0.3, 0.05]);
  s += ell(86, 102, 6, 3.6, K.blush);
  s += path('M96 108 C104 78 128 62 150 62 C144 82 128 104 110 122 Z', K.ball(light(b, 0.08), { tag: 'w1' }));
  s += path('M108 100 C118 86 130 78 140 74', 'none', `stroke="${light(b, 0.45)}" stroke-width="3" stroke-linecap="round" opacity=".7"`);
  return K.svg(scaleAt(s, 1.18, 100, 150));
}

// 분홍 조개 (부채꼴, 골 무늬)
function shell() {
  const K = kit('shell');
  const c = '#FFB3C7';
  let s = groundShadow(K, 100, GROUND, 66);
  const d = 'M100 168 C60 168 30 140 30 104 C30 72 60 48 100 48 C140 48 170 72 170 104 C170 140 140 168 100 168 Z';
  s += path(d, K.ball(c, { cx: 0.4, cy: 0.3 }));
  const cp = K.clip(`<path d="${d}"/>`, 'sh');
  let ribs = '';
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.06 + i * 0.11); ribs += `<path d="M100 172 L${(100 - Math.cos(a) * 90).toFixed(1)} ${(172 - Math.sin(a) * 130).toFixed(1)}" stroke="${shade(c, 0.22)}" stroke-width="5" stroke-linecap="round" opacity=".45"/><path d="M98 172 L${(98 - Math.cos(a) * 90).toFixed(1)} ${(170 - Math.sin(a) * 130).toFixed(1)}" stroke="${light(c, 0.45)}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`; }
  s += `<g clip-path="${cp}">${ribs}</g>`;
  s += path('M78 168 L122 168 L114 178 L86 178 Z', K.ball(shade(c, 0.1), { tag: 'hg' }));
  s += specDot(K, 70, 76, 18, 8, -25, 0.6);
  return K.svg(s);
}

// 소풍 바구니: 엮은 무늬 + 손잡이 + 빨강 체크 천
function basket() {
  const K = kit('basket');
  const c = '#D9A05B';
  let s = groundShadow(K, 100, GROUND, 70);
  s += `<path d="M44 102 C44 40 156 40 156 102" fill="none" stroke="${shade(c, 0.2)}" stroke-width="12" stroke-linecap="round"/>` +
    `<path d="M44 100 C46 46 154 46 156 100" fill="none" stroke="${light(c, 0.3)}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  // 체크 천
  const cl = 'M40 104 C60 84 140 84 160 104 L150 118 L50 118 Z';
  s += path(cl, '#FFFFFF');
  const cpc = K.clip(`<path d="${cl}"/>`, 'cl');
  let chk = ''; for (let x = 36; x < 166; x += 16) chk += rect(x, 80, 8, 40, 0, '#E8443E', 'opacity=".85"'); for (let y = 84; y < 120; y += 12) chk += rect(36, y, 130, 6, 0, '#E8443E', 'opacity=".55"');
  s += `<g clip-path="${cpc}">${chk}</g>`;
  const bd = 'M34 108 L166 108 L152 170 C150 176 50 176 48 170 Z';
  s += path(bd, K.ball(c, { cx: 0.36, cy: 0.3, r: 0.8 }));
  const cp = K.clip(`<path d="${bd}"/>`, 'bd');
  let wv = ''; for (let y = 116; y < 176; y += 12) wv += rect(30, y, 140, 4, 2, shade(c, 0.25), 'opacity=".4"'); for (let x = 44; x < 166; x += 14) wv += rect(x, 108, 4, 70, 2, light(c, 0.25), 'opacity=".35"');
  s += `<g clip-path="${cp}">${wv}</g>`;
  s += rect(30, 104, 140, 12, 6, K.plane(light(c, 0.15), 0.3, 0.2));
  s += specDot(K, 62, 124, 14, 6, -15, 0.45);
  return K.svg(s);
}

export const PICS2 = {
  'bus-full': () => bus('happy', ['dog', 'rabbit', 'cat']),
  bush, rock, 'cloud-big': cloudBig, cloud: cloudBig, tree: treePic, box, house: housePic, wave, seaweed, palm, bird, shell, basket,
  train, airplane, firetruck, lion, strawberry, cookie, balloon, cake, 'cake-full': cakeFull,
};
