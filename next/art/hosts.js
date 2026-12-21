// next/art/hosts.js — v3 이전 코드 버스(지도 소품·bus-blue 가 씀). 주인공 3명은 hosts3.js (시트 컷).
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
