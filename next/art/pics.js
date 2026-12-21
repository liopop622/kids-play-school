// next/art/pics.js — 낱말 그림 (viewBox 0 0 200 200, 바닥선 y=176, 모두 왼쪽 앞을 보는 3/4)
import { C, kit, ell, path, rect, rot, specDot, groundShadow, aoDot, eyes, mouth, roundBox, box3, vShadow, light, shade, mix, leg, scaleAt } from './kit.js';

const GROUND = 176;

// ---------------- 동물 ----------------
function dog() {
  const K = kit('dog');
  const b = '#D98E4A', cr = '#F7E6C8', er = '#8C5432';
  let s = groundShadow(K, 108, GROUND, 66);
  // 꼬리
  s += path('M146 160 C164 156 176 140 174 120 C173 113 165 113 165 120 C165 136 156 146 140 150 Z', K.cyl(b, -30));
  // 먼 귀
  s += ell(118, 80, 11, 21, K.ball(er, { tag: 'e2' }), rot(-14, 118, 80));
  // 엉덩이·몸
  s += ell(124, 144, 40, 32, K.ball(b));
  s += ell(98, 128, 30, 40, K.ball(b, { tag: 't' }));
  s += ell(90, 136, 16, 26, K.ball(cr));
  // 먼 앞다리
  s += leg(K, 110, 132, 170, 13, shade(b, 0.12));
  // 뒷발
  s += ell(138, 172, 18, 7, K.ball(cr, { tag: 'f' }));
  // 가까운 앞다리
  s += leg(K, 87, 126, 170, 16, b);
  s += ell(87, 172, 12, 6.5, K.ball(cr, { tag: 'f' }));
  s += ell(97, 106, 26, 8, K.ao, 'opacity=".7"');
  // 머리 (귀 둘 다 머리 뒤에서 늘어짐)
  s += ell(58, 84, 10.5, 22, K.ball(er, { tag: 'e1' }), rot(22, 58, 84));
  s += ell(88, 76, 35, 31, K.ball(b, { tag: 'h' }));
  s += specDot(K, 76, 56, 13, 6, -20, 0.55);
  // 주둥이
  s += ell(70, 94, 21, 15, K.ball(cr, { tag: 'm' }));
  s += ell(57, 87, 7.5, 5.8, K.ball('#3A2F45'));
  s += specDot(K, 55, 85, 3, 1.6, -20, 0.8);
  s += `<path d="M60 101 Q68 108 78 102" fill="none" stroke="${C.mouth}" stroke-width="2.6" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 79, y: 70, r: 8.6 }, { x: 103, y: 68, r: 7.4 }], [-0.3, 0.05]);
  s += ell(104, 90, 8, 5, K.blush);
  // 가까운 귀 (머리 앞)
  return K.svg(s);
}

function cat() {
  const K = kit('cat');
  const b = '#9AA4C8', cr = '#F4F0F6', pk = '#F6A6B6';
  let s = groundShadow(K, 108, GROUND, 62);
  s += path('M138 166 C160 168 176 156 176 136 C176 122 168 110 162 104 C158 100 152 104 156 110 C164 120 166 134 160 146 C154 156 144 158 134 156 Z', K.cyl(b, -20));
  s += ell(122, 148, 34, 28, K.ball(b));
  s += ell(100, 128, 26, 40, K.ball(b, { tag: 't' }));
  s += ell(93, 136, 13, 26, K.ball(cr));
  s += leg(K, 110, 130, 170, 12, shade(b, 0.12));
  s += ell(136, 172, 17, 6.5, K.ball(cr, { tag: 'f' }));
  s += leg(K, 89, 126, 170, 14, b);
  s += ell(89, 172, 11, 6, K.ball(cr, { tag: 'f' }));
  // 귀 (먼 → 머리 → 가까운)
  s += path('M98 52 L116 22 Q120 18 121 24 L124 62 Z', K.ball(b, { tag: 'e' }));
  s += path('M104 50 L115 30 L118 56 Z', pk, 'opacity=".85"');
  s += ell(96, 108, 22, 7, K.ao, 'opacity=".7"');
  s += ell(92, 76, 34, 29, K.ball(b, { tag: 'h' }));
  s += specDot(K, 80, 57, 12, 5.5, -18, 0.5);
  s += path('M60 66 L64 28 Q65 22 70 26 L92 52 Z', K.ball(b, { tag: 'e' }));
  s += path('M66 56 L68 34 L84 52 Z', pk, 'opacity=".85"');
  // 줄무늬 (이마)
  s += `<g fill="none" stroke="${shade(b, 0.28)}" stroke-width="2.6" stroke-linecap="round" opacity=".55"><path d="M90 50 L92 58"/><path d="M98 49 L99 57"/><path d="M106 50 L105 58"/></g>`;
  s += ell(80, 90, 16, 11.5, K.ball(cr, { tag: 'm' }));
  s += path('M71 82 L79 82 L75 87 Z', pk);
  s += `<path d="M68 93 Q72 97 75 92 Q78 97 82 93" fill="none" stroke="${C.mouth}" stroke-width="2.2" stroke-linecap="round"/>`;
  s += `<g stroke="${C.ink}" stroke-width="1.3" stroke-linecap="round" opacity=".45"><path d="M64 88 L42 84"/><path d="M64 92 L43 94"/><path d="M96 88 L114 85"/></g>`;
  s += eyes(K, [{ x: 78, y: 70, r: 8.2 }, { x: 102, y: 69, r: 7 }], [-0.3, 0.05]);
  s += ell(103, 88, 7, 4.5, K.blush);
  return K.svg(s);
}

function rabbit() {
  const K = kit('rabbit');
  const b = '#F2EEF4', pk = '#F7B0C0';
  let s = groundShadow(K, 110, GROUND, 64);
  s += ell(160, 140, 13, 12, K.ball('#FFFFFF', { tag: 't' }));
  s += ell(118, 142, 44, 33, K.ball(b));
  s += ell(140, 171, 25, 7.5, K.ball(b, { tag: 'f' }));
  s += leg(K, 97, 136, 170, 12, shade(b, 0.06));
  s += ell(97, 172, 10, 5.5, K.ball(b, { tag: 'f' }));
  // 귀
  s += ell(103, 46, 10, 30, K.ball(b, { tag: 'e' }), rot(14, 103, 46));
  s += ell(103, 48, 5, 22, pk, `opacity=".75" ${rot(14, 103, 48)}`);
  s += ell(92, 118, 24, 7, K.ao, 'opacity=".55"');
  s += ell(86, 96, 31, 28, K.ball(b, { tag: 'h' }));
  s += specDot(K, 74, 78, 11, 5, -18, 0.6);
  s += ell(80, 44, 10, 31, K.ball(b, { tag: 'e' }), rot(-6, 80, 44));
  s += ell(80, 46, 5, 23, pk, `opacity=".75" ${rot(-6, 80, 46)}`);
  s += ell(70, 110, 14, 10, K.ball('#FFFFFF', { tag: 'm' }));
  s += ell(64, 103, 4.5, 3.5, pk);
  s += `<path d="M64 107 L64 111 M58 113 Q64 117 70 112" fill="none" stroke="${C.mouth}" stroke-width="2.2" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 75, y: 90, r: 7.8 }, { x: 98, y: 89, r: 6.6 }], [-0.3, 0.05]);
  s += ell(100, 106, 7, 4.5, K.blush);
  // 가까운 앞다리
  s += leg(K, 81, 126, 170, 14, b);
  s += ell(81, 172, 11, 6, K.ball(b, { tag: 'f' }));
  return K.svg(s);
}

function duck() {
  const K = kit('duck');
  const b = '#FFD43F', o = '#FF8A3D';
  let s = groundShadow(K, 108, GROUND, 58);
  // 다리
  s += leg(K, 103, 146, 170, 6.5, o) + leg(K, 125, 146, 168, 6.5, shade(o, 0.12));
  s += path('M90 174 Q92 166 104 167 Q112 168 110 174 Z', K.ball(o, { tag: 'f' })) + path('M114 172 Q118 165 128 166 Q134 168 132 173 Z', K.ball(shade(o, 0.1), { tag: 'f2' }));
  // 몸 (꼬리가 오른쪽 위로)
  s += path('M60 128 C60 104 84 96 110 98 C132 100 150 96 164 80 C170 92 168 112 160 126 C150 148 126 158 100 156 C76 154 60 146 60 128 Z', K.ball(b, { cx: 0.42, cy: 0.34 }));
  // 날개
  s += path('M96 116 C112 106 140 106 152 118 C146 136 124 144 104 138 C96 134 92 124 96 116 Z', K.ball(shade(b, 0.04), { tag: 'w' }));
  s += `<g fill="none" stroke="${shade(b, 0.3)}" stroke-width="2" stroke-linecap="round" opacity=".45"><path d="M112 128 Q126 130 140 122"/><path d="M108 120 Q122 118 136 114"/></g>`;
  s += ell(84, 104, 20, 6, K.ao, 'opacity=".6"');
  // 머리
  s += ell(82, 74, 28, 27, K.ball(b, { tag: 'h' }));
  s += specDot(K, 72, 57, 11, 5, -18, 0.6);
  // 부리
  s += path('M40 84 C40 76 52 74 62 76 C66 78 66 88 62 90 C52 92 40 90 40 84 Z', K.ball(o, { tag: 'k' }));
  s += `<path d="M42 84 Q52 86 63 83" fill="none" stroke="${shade(o, 0.4)}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`;
  s += eyes(K, [{ x: 70, y: 66, r: 7.6 }, { x: 92, y: 65, r: 6.4 }], [-0.3, 0.05]);
  s += ell(94, 84, 7, 4.5, K.blush);
  return K.svg(s);
}

function elephant() {
  const K = kit('elephant');
  const b = '#A9B5DA', pk = '#F5B3C4';
  let s = groundShadow(K, 108, GROUND, 70);
  s += `<path d="M160 112 Q172 124 168 140" fill="none" stroke="${shade(b, 0.15)}" stroke-width="4" stroke-linecap="round"/>`;
  // 먼 다리
  s += leg(K, 137, 122, 168, 19, shade(b, 0.14), 0.95) + leg(K, 90, 124, 168, 18, shade(b, 0.14), 0.95);
  s += ell(116, 116, 50, 38, K.ball(b));
  // 가까운 다리
  s += leg(K, 76, 124, 171, 21, b, 0.95) + leg(K, 122, 126, 171, 21, b, 0.95);
  s += ell(76, 171, 10, 3.6, light(b, 0.5)) + ell(122, 171, 10, 3.6, light(b, 0.5));
  // 머리
  s += ell(70, 86, 32, 31, K.ball(b, { tag: 'h' }));
  // 코 (아래로 말림)
  s += path('M46 92 C34 104 30 124 36 140 C39 148 50 148 52 140 C48 128 52 114 64 104 Z', K.cyl(b, -10));
  s += ell(44, 143, 7, 4.5, shade(b, 0.3));
  s += `<g fill="none" stroke="${shade(b, 0.25)}" stroke-width="1.6" stroke-linecap="round" opacity=".5"><path d="M38 120 Q44 122 50 118"/><path d="M37 128 Q43 130 49 126"/></g>`;
  s += specDot(K, 60, 68, 12, 5.5, -18, 0.55);
  s += eyes(K, [{ x: 58, y: 80, r: 7.6 }, { x: 80, y: 78, r: 6.6 }], [-0.3, 0.05]);
  s += `<path d="M60 104 Q68 110 76 104" fill="none" stroke="${C.mouth}" stroke-width="2.4" stroke-linecap="round"/>`;
  s += ell(82, 96, 7, 4.5, K.blush);
  // 큰 귀 (머리 옆)
  s += path('M92 64 C116 56 128 78 124 100 C120 118 104 122 94 112 C100 98 100 80 92 64 Z', K.ball(b, { tag: 'e', cx: 0.6 }));
  s += path('M98 72 C114 68 120 84 118 98 C116 110 106 112 100 106 C104 94 104 82 98 72 Z', pk, 'opacity=".7"');
  return K.svg(s);
}

function fish() {
  const K = kit('fish');
  const b = '#FF8A5B', f = '#FFC15A';
  let s = groundShadow(K, 100, GROUND, 52, 0.55);
  // 꼬리지느러미
  s += path('M146 100 C158 82 170 70 182 66 C178 86 178 114 182 134 C170 130 158 118 146 100 Z', K.ball(f, { tag: 't', cx: 0.6 }));
  s += path('M92 70 C102 50 122 46 136 56 C124 60 112 66 104 76 Z', K.ball(f, { tag: 'd' }));
  // 몸
  s += path('M30 102 C30 76 62 62 94 64 C126 66 150 84 152 100 C150 118 126 136 94 138 C62 140 30 128 30 102 Z', K.ball(b));
  // 줄무늬
  s += path('M104 68 C112 82 112 120 104 134 C98 134 94 134 92 134 C100 118 100 84 92 66 C96 66 100 66 104 68 Z', '#FFF6EA', 'opacity=".9"');
  s += path('M100 128 C108 136 112 148 106 154 C98 150 92 142 92 132 Z', K.ball(f, { tag: 'p' }));
  s += specDot(K, 64, 76, 18, 6, -14, 0.6);
  s += eyes(K, [{ x: 58, y: 94, r: 10 }], [-0.3, 0.05]);
  s += mouth(K, 40, 112, 12, 'idle');
  s += ell(74, 114, 8, 5, K.blush);
  return K.svg(s);
}

// ---------------- 음식·물건 ----------------
function apple() {
  const K = kit('apple');
  const r = '#E8443E', g = '#6CC04A';
  let s = groundShadow(K, 100, GROUND, 58);
  s += path('M100 62 C124 46 166 56 166 104 C166 146 136 172 116 170 C108 169 104 166 100 166 C96 166 92 169 84 170 C64 172 34 146 34 104 C34 56 76 46 100 62 Z', K.ball(r));
  s += ell(100, 64, 14, 6, K.ao, 'opacity=".8"');
  s += path('M98 64 C98 52 100 42 106 34 L111 36 C106 44 104 54 104 64 Z', K.cyl('#8A5A34'));
  s += path('M106 46 C114 30 136 28 146 34 C138 48 118 54 106 46 Z', K.ball(g, { tag: 'l' }));
  s += `<path d="M110 45 Q126 38 140 36" fill="none" stroke="${shade(g, 0.3)}" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>`;
  s += specDot(K, 66, 84, 16, 9, -35, 0.7);
  s += specDot(K, 60, 100, 4, 3, 0, 0.8);
  return K.svg(s);
}

function banana() {
  const K = kit('banana');
  const y = '#FFD84A';
  let s = groundShadow(K, 102, GROUND - 2, 64);
  s += path('M40 92 C52 140 112 168 162 132 C168 128 172 120 168 116 C122 140 76 128 54 86 C50 80 38 82 40 92 Z', K.ball(y, { cx: 0.5, cy: 0.7, fx: 0.42, fy: 0.62, r: 0.62 }));
  s += path('M48 90 C62 126 108 146 156 124 C120 134 80 124 58 92 Z', '#FFF3B5', 'opacity=".55"');
  s += path('M164 118 C168 114 176 114 178 118 C178 122 172 126 168 124 Z', K.ball('#7A5A32', { tag: 's' }));
  s += path('M42 84 C38 76 40 66 44 62 C48 62 50 64 50 68 C48 74 50 80 52 86 Z', K.cyl('#9C7A3C'));
  s += ell(44, 92, 5, 4, '#6E5030');
  s += specDot(K, 78, 128, 16, 5, 30, 0.55);
  return K.svg(s);
}

function ball() {
  const K = kit('ball');
  const cp = K.clip('<circle cx="100" cy="106" r="62"/>', 'b');
  let s = groundShadow(K, 104, GROUND, 58);
  s += `<g clip-path="${cp}">` + `<rect x="30" y="40" width="140" height="140" fill="#FFFFFF"/>` +
    path('M100 106 L40 30 L100 20 Z', '#FF5A4E') + path('M100 106 L170 40 L176 96 Z', '#3D8BEB') +
    path('M100 106 L170 150 L120 190 Z', '#FFC93C') + path('M100 106 L60 190 L20 150 Z', '#3EC27A') +
    path('M100 106 L22 104 L30 52 Z', '#FFC93C') +
    `<circle cx="100" cy="106" r="62" fill="${K.over}"/></g>`;
  s += `<circle cx="100" cy="106" r="11" fill="${K.ball('#FFFFFF', { tag: 'c' })}"/>`;
  s += specDot(K, 74, 76, 18, 9, -35, 0.75);
  return K.svg(s);
}

function star() {
  const K = kit('star');
  const y = '#FFC93C';
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 30 : 66; pts.push([100 + Math.cos(a) * rr, 104 + Math.sin(a) * rr]); }
  // 둥근 별: 꼭짓점 둥글게 (stroke-linejoin round)
  const d = 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L') + 'Z';
  let s = groundShadow(K, 100, GROUND, 50, 0.7);
  s += `<path d="${d}" fill="${shade(y, 0.18)}" stroke="${shade(y, 0.18)}" stroke-width="16" stroke-linejoin="round" transform="translate(3 4)"/>`;
  s += `<path d="${d}" fill="${K.ball(y)}" stroke="${light(y, 0.25)}" stroke-width="14" stroke-linejoin="round"/>`;
  s += `<path d="${d}" fill="${K.ball(y, { tag: 'i' })}"/>`;
  s += specDot(K, 82, 78, 14, 6, -30, 0.7);
  return K.svg(s);
}

// ---------------- 탈것 ----------------
const A3 = [0.95, -0.17], B3 = [-0.74, -0.2]; // 탈것 공통 투영 축 (STYLE "3/4 각도")

function wheel(K, cx, cy, r, cap) {
  // 옆면 지역좌표 안에서 그린다 (옆면 변환이 살짝 기울여 준다)
  const R = r + 3;
  return `<g class="wheel">` + `<path d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#2A1F2E" opacity=".4"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${K.tyre}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="${K.ball(C.hub, { tag: 'hb' })}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.26}" fill="${K.ball(cap, { tag: 'cap' })}"/>` + `</g>`;
}

export function car(mood = 'idle') {
  const K = kit('car');
  const c = '#E8443E';
  const L = 128, W = 60, H = 34;
  const O = [68, 164];
  const body = { O, A: A3, B: B3, L, W, H };
  let s = vShadow(K, body, 15);
  const side = rect(4, 14, L - 8, 6, 3, light(c, 0.35), 'opacity=".5"') +
    wheel(K, 26, H, 15, '#FFD43F') + wheel(K, 100, H, 15, '#FFD43F') +
    rect(L - 10, 8, 6, 8, 3, '#FF6B5E');
  const front = rect(6, 6, 12, 8, 4, '#FFF6C8') + rect(W - 18, 6, 12, 8, 4, '#FFF6C8') +
    rect(2, H - 10, W - 4, 8, 4, K.chrome) + mouth(K, W / 2, 16, 18, mood);
  s += roundBox(K, body, c, { side, front }, { r: 10, round: 14 });
  // 캐빈 (몸 위, 조금 뒤로)
  const cab = { O: [O[0] + 24 * A3[0] + 5 * B3[0], O[1] + 24 * A3[1] + 5 * B3[1] - H + 4], A: A3, B: B3, L: 62, W: 50, H: 30 };
  const cside = rect(6, 5, 22, 18, 5, K.glass) + rect(32, 5, 22, 18, 5, K.glass) +
    `<path d="M9 8 L16 8 L10 18 Z" fill="#fff" opacity=".35"/>`;
  const cfront = rect(4, 4, 42, 22, 6, K.glassU(4, 4, 42, 22)) + `<path d="M8 6 L18 6 L10 22 Z" fill="#fff" opacity=".22"/>`;
  s += roundBox(K, cab, c, { side: cside, front: cfront }, { r: 9, round: 14 });
  // 눈은 앞유리 위: 앞면 변환 안에서 그리면 평면에 붙어 보인다
  const bx = box3(cab);
  s += `<g transform="${bx.front}">` + eyes(K, [{ x: 14, y: 15, r: 7.4 }, { x: 34, y: 15, r: 7.4 }], [0.25, 0.05], mood, K.glassU(4, 4, 42, 22)) + `</g>`;
  s += specDot(K, 60, 92, 10, 3, -12, 0.55);
  return K.svg(s);
}

function truck() {
  // v2: 운전석을 키워 얼굴을 크게, 차대는 칙칙한 회색 대신 밝은 남색, 짐칸은 열린 상자(안쪽이 보임) + 짐 상자 2개
  const K = kit('truck');
  const c = '#3D8BEB', bed = '#FFC93C', fr = '#5A6A9E';
  const O = [62, 164];
  const chassis = { O, A: A3, B: B3, L: 138, W: 58, H: 16 };
  let s = vShadow(K, chassis, 14);
  s += roundBox(K, chassis, fr, { front: rect(3, 4, 52, 8, 4, K.chrome) }, { r: 6, round: 10 });
  // 짐칸: 차대 위 뒤쪽. 윗면은 안쪽 바닥(진하게) → 열린 상자
  const bedBox = { O: [O[0] + 54 * A3[0], O[1] + 54 * A3[1] - 14], A: A3, B: B3, L: 84, W: 58, H: 30 };
  const bb = box3(bedBox);
  s += roundBox(K, bedBox, bed, {
    side: rect(10, 12, 64, 4, 2, light(bed, 0.5), 'opacity=".6"'),
    top: rect(6, 6, 72, 46, 8, K.plane(shade(bed, 0.3), 0.05, 0.1, -90)),
  }, { r: 9, round: 12 });
  // 짐 상자 2개 (빨강·초록), 짐칸 바닥 위
  const crate = (u, v, col, h) => { const q = { O: bb.p(u, v, bedBox.H - 10), A: A3, B: B3, L: 24, W: 22, H: h }; return roundBox(K, q, col, {}, { r: 5, round: 7 }); };
  s += crate(44, 22, '#3EC27A', 30) + crate(14, 18, '#FF5A4E', 24);
  // 운전석: 크게, 둥글게
  const cab = { O: [O[0] + 2 * A3[0], O[1] + 2 * A3[1] - 12], A: A3, B: B3, L: 50, W: 58, H: 66 };
  const cx = box3(cab);
  const gl = K.glassU(6, 6, 46, 28);
  s += roundBox(K, cab, c, {
    side: rect(9, 8, 32, 26, 8, K.glass) + `<path d="M13 11 L22 11 L14 28 Z" fill="#fff" opacity=".3"/>`,
    front: rect(6, 6, 46, 28, 9, gl) + `<path d="M11 9 L22 9 L12 26 Z" fill="#fff" opacity=".2"/>` +
      rect(6, 44, 10, 9, 4.5, K.ball('#FFF4C2', { tag: 'hl' })) + rect(42, 44, 10, 9, 4.5, K.ball('#FFF4C2', { tag: 'hl' })) +
      `<g class="face">` + mouth(K, 29, 44, 16, 'idle') + `</g>`,
  }, { r: 12, round: 18 });
  s += `<g transform="${cx.front}">` + eyes(K, [{ x: 17, y: 20, r: 8.6 }, { x: 41, y: 20, r: 8.6 }], [0.25, 0.05], 'idle', gl) + `</g>`;
  // 지붕 등
  const lamp = cx.p(20, 29, 66);
  s += ell(lamp[0], lamp[1] + 1, 9, 3.5, K.ao) + ell(lamp[0], lamp[1] - 3, 7, 5.5, K.ball('#FF8A3D', { tag: 'lamp' })) + specDot(K, lamp[0] - 2, lamp[1] - 5, 2.6, 1.4, -20, 0.9);
  // 바퀴는 맨 위에 (차대 옆면 평면)
  s += `<g transform="${box3(chassis).side}">` + wheel(K, 26, 16, 16, '#FFC93C') + wheel(K, 112, 16, 16, '#FFC93C') + `</g>`;
  return K.svg(s);
}

// ---------------- 2차: 작가 요청(NEEDS.md) ----------------
function bear() {
  const K = kit('bear');
  const b = '#A86A3E', cr = '#EBCBA2';
  let s = groundShadow(K, 108, GROUND, 66);
  s += ell(124, 146, 40, 31, K.ball(b));
  s += ell(98, 126, 32, 40, K.ball(b, { tag: 't' }));
  s += ell(93, 136, 18, 26, K.ball(cr));
  s += leg(K, 112, 132, 170, 15, shade(b, 0.12));
  s += ell(140, 171, 19, 8, K.ball(shade(b, 0.05), { tag: 'f' })) + ell(134, 171, 8, 5, cr, 'opacity=".9"');
  s += leg(K, 86, 124, 170, 18, b);
  s += ell(87, 172, 13, 7, K.ball(shade(b, 0.05), { tag: 'f' }));
  s += ell(95, 106, 26, 8, K.ao, 'opacity=".7"');
  // 귀
  s += ell(64, 52, 12, 12, K.ball(b, { tag: 'e' })) + ell(64, 53, 6.5, 6.5, K.ball(cr, { tag: 'ei' }));
  s += ell(112, 48, 12, 12, K.ball(b, { tag: 'e' })) + ell(112, 49, 6.5, 6.5, K.ball(cr, { tag: 'ei' }));
  s += ell(88, 78, 35, 31, K.ball(b, { tag: 'h' }));
  s += specDot(K, 76, 58, 13, 6, -20, 0.5);
  s += ell(73, 94, 18, 13.5, K.ball(cr, { tag: 'm' }));
  s += ell(64, 87, 7.5, 5.5, K.ball('#3A2F45')) + specDot(K, 62, 85, 3, 1.6, -20, 0.8);
  s += `<path d="M64 99 Q72 105 80 99" fill="none" stroke="${C.mouth}" stroke-width="2.6" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 80, y: 72, r: 8.2 }, { x: 103, y: 70, r: 7 }], [-0.3, 0.05]);
  s += ell(104, 90, 8, 5, K.blush);
  return K.svg(s);
}

function chick() {
  // v2: 1.24배 (STYLE 1절 크기 기준에 맞춤)
  const K = kit('chick');
  const y = '#FFD84A', o = '#FF8A3D';
  let s = groundShadow(K, 102, GROUND, 46);
  s += leg(K, 92, 150, 170, 5.5, o) + leg(K, 112, 150, 168, 5.5, shade(o, 0.12));
  s += ell(88, 172, 9, 4, K.ball(o, { tag: 'f' })) + ell(112, 170, 8, 3.6, K.ball(shade(o, 0.1), { tag: 'f2' }));
  s += ell(102, 116, 46, 44, K.ball(y));
  s += ell(98, 72, 6, 9, K.ball(y, { tag: 'tf' }), rot(-20, 98, 72)) + ell(108, 72, 5, 8, K.ball(y, { tag: 'tf' }), rot(20, 108, 72));
  s += ell(128, 124, 13, 21, K.ball(shade(y, 0.06), { tag: 'w' }), rot(-18, 128, 124));
  s += specDot(K, 84, 92, 15, 7, -25, 0.6);
  s += ell(66, 112, 11, 6, K.ball(o, { tag: 'k' })) + ell(68, 117, 7, 3.5, shade(o, 0.15));
  s += eyes(K, [{ x: 80, y: 98, r: 7.6 }, { x: 102, y: 96, r: 6.6 }], [-0.3, 0.05]);
  s += ell(104, 114, 7, 4.5, K.blush);
  return K.svg(scaleAt(s, 1.24));
}

function crab() {
  const K = kit('crab');
  const c = '#FF6B4A', d = shade(c, 0.14);
  let s = groundShadow(K, 100, GROUND, 66);
  const lg = (dd) => `<path d="${dd}" fill="none" stroke="${d}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += lg('M70 140 Q48 142 40 166') + lg('M76 148 Q58 154 56 172') + lg('M130 140 Q152 142 160 166') + lg('M124 148 Q142 154 146 172');
  // 집게 팔
  s += lg('M64 128 Q48 122 42 108') + lg('M136 128 Q152 122 158 108');
  s += ell(36, 96, 15, 10, K.ball(c, { tag: 'cl' }), rot(-40, 36, 96)) + ell(44, 106, 11, 7, K.ball(c, { tag: 'cl' }), rot(10, 44, 106));
  s += ell(164, 96, 15, 10, K.ball(c, { tag: 'cl' }), rot(40, 164, 96)) + ell(156, 106, 11, 7, K.ball(c, { tag: 'cl' }), rot(-10, 156, 106));
  s += leg(K, 86, 90, 122, 6, c) + leg(K, 112, 88, 122, 6, d);
  s += ell(100, 134, 52, 32, K.ball(c));
  s += specDot(K, 80, 118, 16, 6, -12, 0.55);
  s += eyes(K, [{ x: 86, y: 86, r: 9.4 }, { x: 112, y: 84, r: 8.6 }], [-0.2, 0.05]);
  s += mouth(K, 98, 140, 18, 'idle');
  s += ell(74, 138, 7, 4.5, K.blush) + ell(124, 138, 7, 4.5, K.blush);
  return K.svg(s);
}

function turtle() {
  const K = kit('turtle');
  const sh = '#4FAE5C', sk = '#A9D96C';
  let s = groundShadow(K, 106, GROUND, 74);
  s += ell(154, 160, 14, 9, K.ball(shade(sk, 0.12), { tag: 'lb' }));
  s += path('M164 138 Q176 140 178 148 Q170 148 162 146 Z', K.ball(sk, { tag: 'tl' }));
  s += ell(62, 126, 16, 12, K.ball(sk, { tag: 'n' }));
  s += path('M46 140 C50 96 84 76 112 78 C146 80 170 108 172 140 Z', K.ball(sh, { cy: 0.32, r: 0.8 }));
  const pl = light(sh, 0.28);
  s += ell(108, 98, 18, 11, pl, 'opacity=".55"') + ell(78, 118, 13, 11, pl, 'opacity=".5"') + ell(140, 116, 13, 11, pl, 'opacity=".45"') + ell(108, 124, 15, 9, pl, 'opacity=".45"');
  s += path('M42 140 Q108 150 176 140 Q178 152 108 158 Q40 152 42 140 Z', K.ball('#E9D68C', { tag: 'rim', cy: 0.2 }));
  s += specDot(K, 92, 90, 16, 6, -18, 0.55);
  s += ell(72, 164, 16, 10, K.ball(sk, { tag: 'lf' })) + ell(128, 166, 16, 10, K.ball(sk, { tag: 'lf' }));
  s += ell(44, 112, 22, 20, K.ball(sk, { tag: 'h' }));
  s += eyes(K, [{ x: 38, y: 106, r: 7 }, { x: 56, y: 104, r: 6 }], [-0.3, 0.05]);
  s += `<path d="M30 118 Q38 124 46 119" fill="none" stroke="${C.mouth}" stroke-width="2.4" stroke-linecap="round"/>`;
  s += ell(56, 118, 6, 3.6, K.blush);
  return K.svg(s);
}

function octopus() {
  const K = kit('octopus');
  const p = '#FF8FB8';
  let s = groundShadow(K, 102, GROUND, 62);
  const tc = (d) => `<path d="${d}" fill="none" stroke="${shade(p, 0.12)}" stroke-width="15" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="${light(p, 0.3)}" stroke-width="4" stroke-linecap="round" opacity=".7" transform="translate(-3 -2)"/>`;
  s += tc('M70 128 C56 148 40 158 46 170 Q52 176 58 168') + tc('M140 126 C156 138 170 148 164 162 Q158 170 152 162');
  s += tc('M88 134 C84 152 78 164 86 172') + tc('M124 134 C132 152 138 162 130 172') + tc('M106 138 C106 156 108 164 104 174');
  s += ell(104, 88, 52, 50, K.ball(p));
  s += specDot(K, 82, 60, 18, 8, -25, 0.6);
  s += eyes(K, [{ x: 88, y: 96, r: 10 }, { x: 116, y: 94, r: 9 }], [-0.25, 0.05]);
  s += mouth(K, 102, 116, 14, 'idle');
  s += ell(76, 112, 8, 5, K.blush) + ell(128, 110, 8, 5, K.blush);
  return K.svg(scaleAt(s, 0.86));
}

function whale() {
  const K = kit('whale');
  const w = '#4F8FE6', bl = '#E6F1FF';
  let s = groundShadow(K, 98, GROUND, 70, 0.8);
  s += path('M150 118 C160 104 164 92 160 80 C170 80 182 74 190 66 C190 80 182 90 172 94 C180 96 186 104 188 112 C176 112 166 108 160 104 C160 112 158 120 154 126 Z', K.ball(shade(w, 0.06), { tag: 'tl', cx: 0.5 }));
  const bodyD = 'M28 118 C28 82 60 64 98 66 C134 68 160 92 160 122 C160 150 130 164 94 164 C58 164 28 150 28 118 Z';
  s += path(bodyD, K.ball(w, { cx: 0.36, cy: 0.3 }));
  const bc = K.clip(`<path d="${bodyD}"/>`, 'b');
  s += `<g clip-path="${bc}">` + path('M20 122 C46 140 84 146 116 144 C138 142 154 136 166 126 L166 180 L20 180 Z', K.ball(bl, { tag: 'bl', cy: 0.1 })) +
    `<g fill="none" stroke="${shade(bl, 0.25)}" stroke-width="2" opacity=".5" stroke-linecap="round"><path d="M50 146 Q80 154 112 152"/><path d="M60 154 Q88 160 116 158"/></g></g>`;
  s += specDot(K, 74, 80, 20, 7, -18, 0.55);
  // 물 뿜기
  const wt = K.ball('#BFE9FF', { tag: 'wt' });
  s += `<path d="M98 66 C98 56 99 48 100 40" fill="none" stroke="#BFE9FF" stroke-width="6" stroke-linecap="round"/>` +
    ell(88, 38, 7, 8, wt) + ell(100, 30, 8, 9, wt) + ell(113, 38, 7, 8, wt) + ell(80, 50, 4, 5, wt) + ell(121, 50, 4, 5, wt);
  s += path('M84 150 C82 160 88 170 100 172 C100 164 98 156 94 150 Z', K.ball(shade(w, 0.06), { tag: 'pf' }));
  s += eyes(K, [{ x: 58, y: 104, r: 9 }, { x: 82, y: 100, r: 8 }], [-0.25, 0.05]);
  s += `<path d="M34 124 Q56 136 80 128" fill="none" stroke="${C.mouth}" stroke-width="2.8" stroke-linecap="round"/>`;
  s += ell(86, 120, 8, 5, K.blush);
  return K.svg(s);
}

function waveBase(K, cy = 166) {
  return path(`M22 ${cy} C36 ${cy - 14} 54 ${cy - 14} 64 ${cy - 6} C78 ${cy - 18} 96 ${cy - 18} 106 ${cy - 10} C120 ${cy - 22} 142 ${cy - 20} 150 ${cy - 10} C162 ${cy - 18} 176 ${cy - 14} 182 ${cy} C182 ${cy + 12} 22 ${cy + 12} 22 ${cy} Z`, K.ball('#3FC7D8', { tag: 'wv', cy: 0.2 })) +
    path(`M40 ${cy - 6} C50 ${cy - 12} 58 ${cy - 10} 64 ${cy - 4} M86 ${cy - 12} C96 ${cy - 16} 104 ${cy - 14} 110 ${cy - 8} M128 ${cy - 14} C138 ${cy - 18} 146 ${cy - 16} 152 ${cy - 10}`, 'none', 'stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".85"');
}

function boat() {
  const K = kit('boat');
  const h = '#E8443E';
  let s = groundShadow(K, 104, 178, 74, 0.7);
  // 선실 (뒤쪽 위)
  const cab = { O: [92, 118], A: A3, B: B3, L: 52, W: 40, H: 40 };
  const bx = box3(cab);
  s += roundBox(K, cab, '#F6F4FA', {
    front: rect(5, 6, 30, 20, 7, K.glassU(5, 6, 30, 20)),
    side: rect(8, 7, 16, 16, 6, K.glass) + rect(28, 7, 16, 16, 6, K.glass),
  }, { r: 8, topFill: K.plane('#3D8BEB', 0.3, 0.1) });
  s += `<g transform="${bx.front}">` + eyes(K, [{ x: 12, y: 16, r: 5.6 }, { x: 27, y: 16, r: 5.6 }], [0.25, 0.05], 'idle', K.glassU(5, 6, 30, 20)) + `</g>`;
  // 깃발
  const fp = bx.p(40, 20, 40);
  s += `<path d="M${fp[0]} ${fp[1]} L${fp[0]} ${fp[1] - 34}" stroke="#B9A48A" stroke-width="3" stroke-linecap="round"/>` +
    path(`M${fp[0]} ${fp[1] - 34} L${fp[0] + 22} ${fp[1] - 27} L${fp[0]} ${fp[1] - 20} Z`, K.ball('#FFC93C', { tag: 'fl' }));
  // 선체
  s += path('M22 116 L178 104 C176 128 164 146 146 152 L58 158 C40 152 28 136 22 116 Z', K.plane(h, 0.25, 0.25));
  s += path('M22 116 L178 104 C172 98 158 96 140 97 L50 104 C36 106 26 110 22 116 Z', K.plane('#FFF6EA', 0.1, 0.12));
  s += path('M28 128 L174 116 C173 120 172 123 170 126 L32 138 Z', '#FFFFFF', 'opacity=".85"');
  s += mouth(K, 52, 140, 16, 'idle');
  s += specDot(K, 70, 120, 20, 3.5, -5, 0.5);
  s += waveBase(K, 166);
  return K.svg(s);
}

function rocket() {
  const K = kit('rocket');
  const w = '#F4F2FA', r = '#FF5A4E';
  let s = groundShadow(K, 100, GROUND, 50);
  s += path('M74 118 C56 128 48 150 50 172 L80 160 Z', K.ball(r, { tag: 'f1' }));
  s += path('M126 118 C144 128 152 150 150 172 L120 160 Z', K.ball(shade(r, 0.15), { tag: 'f2' }));
  s += rect(80, 152, 40, 14, 6, K.cyl('#8E89A6'));
  const bodyD = 'M72 156 C66 112 72 68 100 26 C128 68 134 112 128 156 Z';
  s += path(bodyD, K.cyl(w));
  const bc = K.clip(`<path d="${bodyD}"/>`, 'b');
  s += `<g clip-path="${bc}">` + rect(60, 20, 80, 42, 0, K.cyl(r)) + rect(60, 60, 80, 5, 0, '#2A1532', 'opacity=".12"') + rect(60, 136, 80, 8, 0, K.cyl(r)) + `</g>`;
  s += ell(100, 160, 6, 18, K.ball(r, { tag: 'f3' }));
  s += `<circle cx="100" cy="96" r="20" fill="${K.chrome}"/>` + `<circle cx="100" cy="96" r="15" fill="${K.glassU(85, 81, 30, 30)}"/>`;
  s += eyes(K, [{ x: 93, y: 95, r: 5.4 }, { x: 107, y: 95, r: 5.4 }], [-0.25, 0.05], 'idle', K.glassU(85, 81, 30, 30));
  s += mouth(K, 100, 124, 12, 'idle');
  s += specDot(K, 84, 70, 5, 16, 10, 0.6);
  return K.svg(s);
}

function sun() {
  // v2: 얼굴 없음 (이모지 느낌 제거). 빛 표현: 따뜻한 후광 2겹 + 둥근 빛살 12개(길고 짧게 번갈아) + 공 재질 + 안쪽 밝은 고리
  const K = kit('sun');
  const y = '#FFC93C', ry = '#FFB43D';
  let s = ell(100, 100, 98, 98, K.rad([[0, '#FFE58A', 0.6], [0.55, '#FFE58A', 0.22], [1, '#FFE58A', 0]], {}, 'glow'));
  // 빛살: 몸 가까이 붙은 둥근 끝 삼각형 (꽃잎처럼 보이지 않게 가늘고 밝게)
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 - 90) * Math.PI / 180, long = i % 2 === 0, r0 = 60, r1v = long ? 92 : 82, w = long ? 0.16 : 0.12;
    const P = (r, da) => (100 + Math.cos(a + da) * r).toFixed(1) + ' ' + (100 + Math.sin(a + da) * r).toFixed(1);
    s += `<path d="M${P(r0, -w)} L${P(r1v, 0)} L${P(r0, w)} Z" fill="${K.ball(long ? '#FFC93C' : '#FFD96A', { tag: long ? 'ry' : 'ry2', r: 0.9 })}" stroke="${long ? '#FFCF52' : '#FFDD7A'}" stroke-width="9" stroke-linejoin="round"/>`;
  }
  s += ell(100, 100, 56, 56, K.ball(y, { r: 0.7 }));
  s += ell(100, 100, 44, 44, K.rad([[0, '#FFFBE6', 0.55], [0.7, '#FFF4C2', 0.12], [1, '#FFF4C2', 0]], { cx: 0.42, cy: 0.4 }, 'core'));
  s += specDot(K, 78, 74, 20, 9, -32, 0.7) + specDot(K, 70, 92, 5, 3.5, 0, 0.6);
  return K.svg(s);
}

function moon() {
  // v2: 초승달 (NEEDS "웃는 달": 감은 웃는 눈 + 작은 입만, 볼). 대비를 올려 크림 카드 위에서도 또렷하게:
  // 진한 금빛 #FFC93C 고유색, 안쪽 굽은 면은 어둡게, 작은 별 2개
  const K = kit('moon');
  const m = '#FFC93C';
  const d = 'M118 26 C70 26 36 62 36 106 C36 150 72 182 116 182 C140 182 160 172 172 158 C120 166 84 134 84 96 C84 64 100 40 118 26 Z';
  let s = '';
  s += path(d, K.ball(m, { cx: 0.3, cy: 0.3, fx: 0.24, fy: 0.22, r: 0.85 }));
  const cp = K.clip(`<path d="${d}"/>`, 'mn');
  // 안쪽 굽은 가장자리: 둥글게 말려 들어가는 그늘 (안쪽 곡선을 따라 굵은 선, 몸 안에서만)
  s += `<g clip-path="${cp}"><path d="M172 158 C120 166 84 134 84 96 C84 64 100 40 118 26" fill="none" stroke="${shade(m, 0.3)}" stroke-width="26" opacity=".22"/>` +
    `<path d="M172 158 C120 166 84 134 84 96 C84 64 100 40 118 26" fill="none" stroke="${shade(m, 0.3)}" stroke-width="12" opacity=".22"/>` +
    `<path d="M172 158 C120 166 84 134 84 96 C84 64 100 40 118 26" fill="none" stroke="${C.rim}" stroke-width="3" opacity=".35"/></g>`;
  s += specDot(K, 62, 62, 16, 7, -50, 0.7);
  // 감은 웃는 눈 (반달 선) + 입 + 볼 — 바깥쪽(왼쪽)을 본다
  const lid = (x, y) => `<path d="M${x - 7} ${y} Q${x} ${y - 7} ${x + 7} ${y}" fill="none" stroke="${C.mouth}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<g class="face">` + lid(62, 104) + `<path d="M58 124 Q66 132 74 124" fill="none" stroke="${C.mouth}" stroke-width="2.8" stroke-linecap="round"/>` + ell(78, 116, 7, 4.5, K.blush) + `</g>`;
  // 작은 별 2개
  const st = (x, y, r) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; p.push((x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1)); } return `<path d="M${p.join(' L')}Z" fill="${K.ball('#FFE27A', { tag: 'st' })}" stroke="#FFE27A" stroke-width="3" stroke-linejoin="round"/>`; };
  s += st(150, 60, 13) + st(168, 104, 8);
  return K.svg(s);
}

export const PICS = { dog, cat, rabbit, duck, elephant, fish, apple, banana, ball, star, car: () => car('idle'), truck,
  bear, chick, crab, turtle, octopus, whale, boat, rocket, sun, moon };
