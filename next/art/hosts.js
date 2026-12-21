// next/art/hosts.js — 월드 주인공 3명 (viewBox 0 0 200 200, mood: idle | talk | happy | think)
import { C, WORLD, kit, ell, path, rect, rot, specDot, groundShadow, eyes, brows, mouth, roundBox, box3, vShadow, light, shade } from './kit.js';

const A3 = [0.95, -0.17], B3 = [-0.74, -0.2];

function wheel(K, cx, cy, r, cap) {
  const R = r + 3.5;
  return `<g class="wheel">` + `<path d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} Z" fill="#3A2416" opacity=".38"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${K.tyre}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="${K.ball(C.hub, { tag: 'hb' })}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.26}" fill="${K.ball(cap, { tag: 'cap' })}"/>` + `</g>`;
}

// 빵빵이: 노란 꼬마 버스. 짧고 통통한 장난감 비율(길이:높이 = 1.55:1), 주황 치마, 둥근 앞유리에 눈, 범퍼 위 입.
// 타요와 다르게: 파랑 아님, 행선지 표시판·번호 없음, 지붕에 주황 둥근 등 1개.
// 창문 속 동물 얼굴 (bus-full). 옆면 지역좌표, 창문 (x, y, w, h) 안에 잘라 넣는다
function rider(K, kind, x, y, w, h) {
  const cx = x + w / 2, cy = y + h * 0.66, r = w * 0.4;
  const cp = K.clip(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`, 'win' + kind);
  let s = '';
  if (kind === 'dog') {
    const b = '#D98E4A', er = '#8C5432', cr = '#F7E6C8';
    s += ell(cx - r * 0.95, cy - r * 0.1, r * 0.36, r * 0.72, K.ball(er, { tag: 'rde' }), rot(18, cx - r * 0.95, cy)) + ell(cx + r * 0.95, cy - r * 0.1, r * 0.36, r * 0.72, K.ball(er, { tag: 'rde' }), rot(-18, cx + r * 0.95, cy));
    s += ell(cx, cy, r, r * 0.94, K.ball(b, { tag: 'rdh' })) + ell(cx - r * 0.12, cy + r * 0.42, r * 0.5, r * 0.36, K.ball(cr, { tag: 'rdm' })) + ell(cx - r * 0.2, cy + r * 0.26, r * 0.2, r * 0.15, '#3A2F45');
  } else if (kind === 'rabbit') {
    const b = '#F2EEF4', pk = '#F7B0C0';
    s += ell(cx - r * 0.42, cy - r * 1.35, r * 0.3, r * 0.9, K.ball(b, { tag: 'rre' }), rot(-8, cx - r * 0.42, cy - r * 1.35)) + ell(cx + r * 0.42, cy - r * 1.35, r * 0.3, r * 0.9, K.ball(b, { tag: 'rre' }), rot(10, cx + r * 0.42, cy - r * 1.35));
    s += ell(cx - r * 0.42, cy - r * 1.3, r * 0.14, r * 0.62, pk, `opacity=".75" ${rot(-8, cx - r * 0.42, cy - r * 1.3)}`);
    s += ell(cx, cy, r, r * 0.92, K.ball(b, { tag: 'rrh' })) + ell(cx - r * 0.14, cy + r * 0.32, r * 0.14, r * 0.1, pk);
  } else {
    const b = '#9AA4C8', pk = '#F6A6B6', cr = '#F4F0F6';
    s += path(`M${cx - r * 0.95} ${cy - r * 0.2} L${cx - r * 0.7} ${cy - r * 1.25} L${cx - r * 0.1} ${cy - r * 0.78} Z`, K.ball(b, { tag: 'rce' })) + path(`M${cx + r * 0.95} ${cy - r * 0.2} L${cx + r * 0.7} ${cy - r * 1.25} L${cx + r * 0.1} ${cy - r * 0.78} Z`, K.ball(b, { tag: 'rce' }));
    s += path(`M${cx - r * 0.78} ${cy - r * 0.5} L${cx - r * 0.66} ${cy - r * 1.0} L${cx - r * 0.34} ${cy - r * 0.74} Z`, pk, 'opacity=".8"');
    s += ell(cx, cy, r, r * 0.88, K.ball(b, { tag: 'rch' })) + ell(cx - r * 0.12, cy + r * 0.38, r * 0.44, r * 0.3, K.ball(cr, { tag: 'rcm' })) + path(`M${cx - r * 0.24} ${cy + r * 0.2} L${cx} ${cy + r * 0.2} L${cx - r * 0.12} ${cy + r * 0.34} Z`, pk);
  }
  s += eyes(K, [{ x: cx - r * 0.42, y: cy - r * 0.12, r: r * 0.24 }, { x: cx + r * 0.3, y: cy - r * 0.14, r: r * 0.22 }], [-0.3, 0.05]);
  s += ell(cx + r * 0.52, cy + r * 0.3, r * 0.22, r * 0.14, K.blush);
  // 유리 반사: 얼굴 위를 살짝 덮는 비스듬한 빛 (창 안에서만)
  s += `<path d="M${x + 3} ${y} L${x + 12} ${y} L${x + 3} ${y + h * 0.6} Z" fill="#fff" opacity=".22"/>`;
  // M1: 창 속이 밝은 하늘색이라 동물이 또렷하게 (어두운 유리 위 동물은 안 보였음). 흰 창틀로 창을 분명히.
  const sky = K.lin([[0, '#EAF4FF'], [1, '#A9CCFF']], 0, 1, 'rsky');
  return rect(x - 2.5, y - 2.5, w + 5, h + 5, 8, '#FFF6D8') + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${sky}"/>` + `<g clip-path="${cp}">${s}</g>`;
}

export function bus(mood = 'idle', riders = null) {
  const K = kit(riders ? 'busfull' : 'bus');
  const y = WORLD.ko.c1, o = WORLD.ko.c2;
  const L = 112, W = 62, H = 82;
  const O = [72, 163];
  const b = { O, A: A3, B: B3, L, W, H };
  let s = vShadow(K, b, 15);
  const side =
    // 주황 치마
    rect(3, H - 24, L - 6, 21, 7, K.plane(o, 0.2, 0.2)) +
    rect(3, H - 26, L - 6, 3.5, 2, light(o, 0.45), 'opacity=".8"') +
    // 창문
    (riders ? riders.map((k, i) => rider(K, k, 8 + i * 34, 5, 30, 32)).join('') :
    [10, 36, 62, 86].map(x => rect(x, 9, 20, 26, 6, K.glass) + `<path d="M${x + 3} ${12} L${x + 10} 12 L${x + 4} 26 Z" fill="#fff" opacity=".28"/>`).join('')) +
    // 문 (앞쪽)
    '' +
    // 띠
    rect(8, 41, L - 16, 4, 2, light(y, 0.55), 'opacity=".75"') +
    // 바퀴
    wheel(K, 24, H - 2, 15, y) + wheel(K, 88, H - 2, 15, y) +
    rect(L - 9, H - 38, 5, 9, 2.5, '#FF6B5E');
  const front =
    rect(4, 7, W - 8, 34, 10, K.glassU(4, 7, W - 8, 34)) + `<path d="M9 10 L22 10 L11 30 Z" fill="#fff" opacity=".2"/>` +
    rect(3, H - 24, W - 6, 21, 7, K.plane(o, 0.25, 0.2)) +
    rect(6, 50, 9, 9, 4.5, K.ball('#FFF4C2', { tag: 'hl' })) + rect(W - 15, 50, 9, 9, 4.5, K.ball('#FFF4C2', { tag: 'hl' })) +
    rect(1, H - 11, W - 2, 9, 4.5, K.chrome) +
    `<g class="face">` + mouth(K, W / 2, 50, 20, mood) + `</g>`;
  const top = rect(16, 12, 40, 34, 8, light(y, 0.5), 'opacity=".7"') + rect(64, 12, 32, 34, 8, light(y, 0.5), 'opacity=".7"');
  s += roundBox(K, b, y, { side, front, top }, { r: 16, round: 22 });
  // 지붕 등
  const bx = box3(b); const lamp = bx.p(12, W / 2, H);
  s += ell(lamp[0], lamp[1] + 2, 10, 4, K.ao);
  s += ell(lamp[0], lamp[1] - 3, 8, 6.5, K.ball(o, { tag: 'lamp' }));
  s += specDot(K, lamp[0] - 3, lamp[1] - 6, 3, 1.6, -20, 0.9);
  // 눈 (앞유리 위, 앞면 평면에 붙임) + 눈썹
  const sk = K.glassU(4, 7, W - 8, 34);
  s += `<g transform="${bx.front}">` + eyes(K, [{ x: 17, y: 23, r: 10 }, { x: 44, y: 23, r: 10 }], [0.25, 0.08], mood, sk) + `</g>`;
  return K.svg(s, '0 0 200 200', riders ? 'art' : 'art host host-ko mood-' + mood);
}

// 돌돌이: 청록 돌고래. 몸 전체 3/4, 물결 위로 뛰어오른 자세. 배는 밝은 크림, 등 긴 광택 줄.
export function dolphin(mood = 'idle', base = true) {
  const K = kit('dolphin');
  const t = '#35B8D6', bl = WORLD.en.c2, belly = '#EAF8F6';
  let s = '';
  if (base) {
    s += groundShadow(K, 104, 178, 70, 0.8);
    // 물결 받침
    s += path('M24 166 C38 150 56 150 66 158 C80 146 98 146 108 154 C122 142 144 144 152 154 C164 146 178 150 184 164 C184 178 24 178 24 166 Z', K.ball('#3FC7D8', { tag: 'wv', cy: 0.2 }));
    s += path('M44 158 C54 152 62 154 68 160 M84 152 C94 148 102 150 108 156 M124 152 C134 148 142 150 148 156', 'none', 'stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".85"');
  }
  // 몸이 물에서 솟아오르는 아치 자세: 꼬리는 물속으로 (지느러미가 상어처럼 보이지 않게 작은 굽은 등지느러미 + 뚜렷한 이마·짧은 부리)
  s += path('M120 60 C124 50 132 42 142 38 Q148 36 146 42 C142 50 142 60 148 72 Z', K.ball(shade(t, 0.04), { tag: 'df' }));
  const bodyD = 'M30 94 C34 89 42 87 52 86 C52 64 72 50 94 50 C122 50 144 68 154 94 C160 110 162 128 160 150 L126 152 C126 134 120 120 106 112 C92 104 72 106 56 105 C44 104 34 101 30 98 Z';
  s += path(bodyD, K.ball(t, { cx: 0.36, cy: 0.28, r: 0.78 }));
  // 배 (부리 아래부터 가슴까지 밝은 크림)
  const bc = K.clip(`<path d="${bodyD}"/>`, 'body');
  s += `<g clip-path="${bc}">` + path('M24 96 C40 100 52 98 66 96 C86 94 108 100 120 116 C130 128 132 140 132 160 L100 170 L20 120 Z', K.ball(belly, { tag: 'bl', cy: 0.1, r: 0.9 })) +
    // 먼 가장자리 차가운 반사광
    path('M150 80 C160 100 164 124 162 152 L156 152 C158 128 154 104 146 86 Z', C.rim, 'opacity=".35"') + `</g>`;
  // 등 광택 줄
  s += path('M58 70 C72 56 96 52 118 58 C98 58 80 64 64 78 Z', '#FFFFFF', 'opacity=".45"');
  // 가슴지느러미
  s += path('M98 110 C92 122 94 136 106 142 C108 132 110 122 114 114 Z', K.ball(shade(t, 0.06), { tag: 'pf' }));
  // 입 (부리 아래)
  const mo = mood === 'talk' ? 'talk' : mood;
  s += `<g class="face">`;
  if (mo === 'talk') s += path('M32 97 Q46 104 60 98 Q48 114 33 100 Z', C.mouth) + ell(45, 103, 6, 2.6, C.tongue);
  else if (mo === 'happy') s += path('M31 96 Q48 104 64 95 Q52 114 32 99 Z', C.mouth) + ell(47, 103, 7, 2.8, C.tongue);
  else if (mo === 'think') s += `<path d="M36 98 Q46 99 56 95" fill="none" stroke="${C.mouth}" stroke-width="2.6" stroke-linecap="round"/>`;
  else s += `<path d="M32 97 Q46 103 60 96 Q63 94 63 91" fill="none" stroke="${C.mouth}" stroke-width="2.8" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 64, y: 74, r: 9.2 }, { x: 87, y: 69, r: 8 }], [-0.25, 0.05], mood, t);
  s += brows([{ x: 64, y: 58, w: 10 }, { x: 88, y: 54, w: 9 }], mood, shade(t, 0.45));
  s += ell(88, 90, 8, 5, K.blush) + `</g>`;
  if (base) {
    // 물보라: 몸이 물에 들어가는 곳을 덮는다
    const fm = K.ball('#FFFFFF', { tag: 'fm' });
    s += ell(116, 154, 10, 8, fm) + ell(130, 148, 12, 11, fm) + ell(146, 147, 13, 12, fm) + ell(162, 153, 11, 9, fm) + ell(140, 157, 26, 7, fm);
    s += ell(106, 140, 4, 4, fm) + ell(170, 138, 3.5, 3.5, fm) + ell(160, 130, 2.5, 2.5, fm);
  }
  return K.svg(s, '0 0 200 200', 'art host host-en mood-' + mood);
}

// 삐삐: 진주빛 흰 장난감 로봇. 보라 귀 장치·안테나 불빛, 어두운 유리 얼굴 화면에 흰 눈. 머리:몸 = 1:0.8
export function robot(mood = 'idle') {
  const K = kit('robot');
  const w = '#ECEBF7', v = WORLD.num.c1, nv = WORLD.num.c2;
  const AR = [0.6, -0.2], BR = [-0.86, -0.18]; // 로봇은 얼굴 면이 넓게 보이도록 축을 바꿈
  let s = groundShadow(K, 102, 178, 56);
  // 다리
  s += path('M78 150 L90 150 L90 170 L78 170 Z', K.cyl(nv)) + path('M104 146 L116 146 L116 168 L104 168 Z', K.cyl(shade(nv, 0.1)));
  s += ell(84, 172, 14, 6.5, K.ball(v, { tag: 'ft' })) + ell(112, 169, 13, 6, K.ball(shade(v, 0.08), { tag: 'ft2' }));
  // 몸
  const body = { O: [104, 156], A: AR, B: BR, L: 36, W: 46, H: 44 };
  s += roundBox(K, body, w, {
    front: `<circle cx="23" cy="20" r="8" fill="${K.ball(v, { tag: 'btn' })}"/>` + rect(12, 32, 22, 4, 2, nv, 'opacity=".35"'),
  }, { r: 13, round: 18 });
  // 팔 (가까운 쪽)
  s += path('M60 118 C54 128 54 140 58 148 C62 152 68 150 68 144 C66 136 68 128 72 122 Z', K.cyl(w, -10));
  s += ell(60, 148, 7, 6, K.ball(v, { tag: 'hand' }));
  // 머리
  const head = { O: [112, 112], A: AR, B: BR, L: 44, W: 66, H: 58 };
  const hx = box3(head);
  s += ell(98, 112, 32, 7, K.ao);
  s += roundBox(K, head, w, {
    front: rect(6, 7, 54, 40, 13, K.glassU(6, 7, 54, 40)),
    side: `<circle cx="22" cy="28" r="12" fill="${K.ball(v, { tag: 'ear' })}"/>`,
  }, { r: 18, round: 24 });
  // 안테나
  const at = hx.p(18, 33, 58);
  s += `<path d="M${at[0]} ${at[1]} L${at[0] + 2} ${at[1] - 20}" stroke="${shade(w, 0.25)}" stroke-width="3.4" stroke-linecap="round"/>`;
  s += `<g class="ant">` + ell(at[0] + 2, at[1] - 24, 11, 11, K.rad([[0, '#FFF3B0', 0.9], [1, '#FFE066', 0]], {}, 'glow')) +
    ell(at[0] + 2, at[1] - 24, 6.5, 6.5, K.ball('#FFD43F', { tag: 'bulb' })) + `</g>`;
  // 얼굴 (유리 화면 안)
  s += `<g transform="${hx.front}">` + `<path d="M12 10 L24 10 L13 26 Z" fill="#fff" opacity=".18"/>` +
    eyes(K, [{ x: 20, y: 22, r: 9.6 }, { x: 46, y: 22, r: 9.6 }], [0.25, 0.05], mood, K.glassU(6, 7, 54, 40)) +
    mouth(K, 33, 37, 13, mood, { mouth: '#FFD6E2', tongue: '#FF7FA6' }) + `</g>`;
  return K.svg(s, '0 0 200 200', 'art host host-num mood-' + mood);
}

// 일반 버스(얼굴 없음): 영어 월드용 pic 'bus-blue'. 빵빵이와 몸틀은 같은 장난감 비율이되 색(하늘색 + 흰 띠)·얼굴·지붕 등이 다르고,
// 앞유리는 그냥 유리, 앞에 행선지 판(글자 없음), 옆에 승강문. (STYLE 7절 새 고유색 `#4FA3FF`)
export function busPlain() {
  const K = kit('busblue');
  const y = '#4FA3FF', o = '#FFFFFF';
  const L = 112, W = 62, H = 82;
  const b = { O: [72, 163], A: A3, B: B3, L, W, H };
  let s = vShadow(K, b, 15);
  const side =
    rect(3, H - 24, L - 6, 21, 7, K.plane('#E8F0FB', 0.2, 0.16)) +
    [8, 34, 60].map(x => rect(x, 9, 20, 26, 6, K.glass) + `<path d="M${x + 3} 12 L${x + 10} 12 L${x + 4} 26 Z" fill="#fff" opacity=".28"/>`).join('') +
    rect(86, 9, 20, 60, 6, K.glass) + `<path d="M${89} 12 L${96} 12 L${90} 30 Z" fill="#fff" opacity=".25"/>` + rect(95.5, 9, 2, 60, 1, '#FFFFFF', 'opacity=".75"') +
    rect(6, 40, L - 12, 4, 2, '#FFFFFF', 'opacity=".8"') +
    wheel(K, 24, H - 2, 15, '#FFC93C') + wheel(K, 78, H - 2, 15, '#FFC93C') +
    rect(L - 9, H - 38, 5, 9, 2.5, '#FF6B5E');
  const front =
    rect(4, 7, W - 8, 34, 10, K.glassU(4, 7, W - 8, 34)) + `<path d="M9 10 L22 10 L11 30 Z" fill="#fff" opacity=".2"/>` +
    rect(14, 12, 34, 9, 4.5, '#FFE27A', 'opacity=".9"') +
    rect(3, H - 24, W - 6, 21, 7, K.plane('#E8F0FB', 0.25, 0.16)) +
    rect(6, 50, 10, 10, 5, K.ball('#FFF4C2', { tag: 'hl' })) + rect(W - 16, 50, 10, 10, 5, K.ball('#FFF4C2', { tag: 'hl' })) +
    rect(14, 52, W - 28, 7, 3.5, K.chrome) + rect(1, H - 11, W - 2, 9, 4.5, K.chrome);
  const top = rect(16, 12, 40, 34, 8, light(y, 0.5), 'opacity=".7"') + rect(64, 12, 32, 34, 8, light(y, 0.5), 'opacity=".7"');
  s += roundBox(K, b, y, { side, front, top }, { r: 16, round: 22 });
  return K.svg(s);
}

// 버스 창 위치 (T-039): 그림 상자(viewBox 0 0 200 200) 기준 0~1 비율. 왼쪽(뒤)→오른쪽(앞) 순서.
// 옆면 창(사각형)을 옆면 투영(x' = 72 + 0.95u, y' = 81 - 0.17u + y)으로 옮긴 뒤 칸 중심·크기를 잡는다. (엔진이 이 칸 안에 동물 얼굴을 올려요)
const SIDE_O = [72, 81], SIDE_A = [0.95, -0.17];
const BUS_WIN = {
  bus: [10, 36, 62, 86].map(x => [x, 9, 20, 26]),
  'bus-blue': [8, 34, 60].map(x => [x, 9, 20, 26]),
  'bus-full': [0, 1, 2].map(i => [8 + i * 34, 5, 30, 32]),
};
export function busWindows(id) {
  const wins = BUS_WIN[id === 'ko' ? 'bus' : id];
  if (!wins) return [];
  return wins.map(([x, y, w, h]) => {
    const cx = x + w / 2;
    const px = SIDE_O[0] + SIDE_A[0] * cx, py = SIDE_O[1] + SIDE_A[1] * cx + y + h / 2;
    const ww = SIDE_A[0] * w;
    const r = v => Math.round(v / 200 * 1000) / 1000;
    return { x: r(px - ww / 2), y: r(py - h / 2), w: r(ww), h: r(h) };
  });
}
