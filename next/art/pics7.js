// next/art/pics7.js — 아트 v3, 지역 2: cow·pig, 숫자 1~10, 모양 3. 규칙: production/art/STYLE.md
// (bus-red, fish-*, basket-star 는 같은 몸을 쓰는 pics5·pics6 에 있음)
import { kit3, P, el, rc, pa, ln, turn, gloss, shadow, eyesG, blush, smile } from './kit3.js';
import { BUSBLUE_WINDOWS } from './pics6.js';

export const BUSRED_WINDOWS = BUSBLUE_WINDOWS; // 같은 몸

const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;

// ---------------- 농장 친구 (원점 = 머리 가운데, 머리 반지름 약 50) ----------------
function sit(K, k, paw, belly) {
  const edge = k === 'snow' ? `stroke="${P.snow[2]}" stroke-width="1.8"` : '';
  let s = pa('M68 126 C58 140 52 172 74 174 L130 174 C152 172 146 140 136 126 Z', K.ball(k), edge);
  if (belly) s += el(101, 149, 22, 23, K.ball(belly));
  s += el(65, 167, 17, 10, K.ball(k), edge) + el(139, 167, 17, 10, K.ball(k), edge);
  s += rc(79, 140, 19, 36, 9.5, K.ball(k), edge) + rc(105, 140, 19, 36, 9.5, K.ball(k), edge);
  s += el(88.5, 170, 11.5, 7.5, K.ball(paw)) + el(114.5, 170, 11.5, 7.5, K.ball(paw));
  return s;
}

function cow() {
  const K = kit3('cow');
  const edge = `stroke="${P.snow[2]}" stroke-width="1.8"`;
  let s = shadow(K, 102, 176, 62);
  s += ln('M136 160 C158 164 172 150 170 130', P.snow[2], 9) + el(170, 126, 8, 12, K.ball('tyre'), turn(10, 170, 126));
  s += sit(K, 'snow', 'tyre', null);
  s += pa('M128 134 C142 140 148 156 142 166 C132 164 122 150 128 134 Z', K.ball('tyre'));
  s += el(100, 129, 30, 7, P.snow[2], 'opacity=".6"');
  // 머리: 뿔·옆으로 뻗은 귀
  let h = '';
  for (const q of [-1, 1]) {
    h += pa(`M${q * 14} -36 C${q * 16} -54 ${q * 24} -66 ${q * 36} -68 C${q * 42} -56 ${q * 40} -42 ${q * 32} -32 Z`, K.ball('yellow'));
    h += pa(`M${q * 36} -24 C${q * 54} -46 ${q * 78} -42 ${q * 76} -30 C${q * 74} -14 ${q * 56} -6 ${q * 40} -8 Z`, K.ball(q < 0 ? 'tyre' : 'snow'), q < 0 ? '' : edge);
    h += pa(`M${q * 46} -22 C${q * 56} -34 ${q * 68} -34 ${q * 68} -28 C${q * 66} -18 ${q * 56} -15 ${q * 46} -15 Z`, K.ball('pink'));
  }
  h += el(0, -2, 50, 46, K.ball('snow'), edge);
  h += pa('M14 -45 C34 -40 48 -24 49 -6 C40 8 22 8 14 -6 C8 -20 8 -34 14 -45 Z', K.ball('tyre'));
  h += pa('M-12 -44 C-10 -58 2 -54 4 -48 C12 -56 20 -48 12 -42 C4 -36 -8 -36 -12 -44 Z', K.ball('tyre'));
  h += gloss(-25, -27, 12, 6, -32, 0.95);
  // 눈: 검은 얼룩 위에서도 보이게 흰 테
  h += el(20, -10, 12.5, 14.5, '#FFFFFF') + eyesG([[-20, -10, 9.4], [20, -10, 9.2]]);
  // 큰 분홍 주둥이
  h += el(0, 24, 40, 25, K.ball('pink'));
  h += el(-14, 16, 4.6, 6, P.pink[2], turn(18, -14, 16)) + el(14, 16, 4.6, 6, P.pink[2], turn(-18, 14, 16));
  h += smile(0, 29, 22, 13);
  h += gloss(-20, 11, 8, 3.6, -24, 0.8);
  h += blush(K, -38, 6, 9) + blush(K, 38, 7, 9);
  s += at(100, 83, 1.02, h);
  return K.svg(s);
}

function pig() {
  const K = kit3('pig');
  let s = shadow(K, 102, 176, 62);
  s += ln('M134 158 C148 162 160 156 162 144 C163 132 150 132 152 142 C155 152 172 150 176 136', P.pink[2], 8);
  s += sit(K, 'pink', 'brown', null);
  s += el(100, 129, 30, 7, P.pink[2], 'opacity=".6"');
  let h = '';
  for (const q of [-1, 1]) {
    h += pa(`M${q * 16} -38 C${q * 24} -56 ${q * 42} -68 ${q * 56} -62 C${q * 60} -46 ${q * 54} -28 ${q * 44} -16 Z`, K.ball('pink'), `stroke="${P.pink[2]}" stroke-width="5" stroke-linejoin="round"`);
    h += pa(`M${q * 28} -38 C${q * 34} -48 ${q * 43} -55 ${q * 50} -53 C${q * 52} -43 ${q * 47} -33 ${q * 42} -26 Z`, P.pink[2]);
  }
  h += el(0, 0, 56, 48, K.ball('pink'));
  h += gloss(-27, -27, 13, 6.5, -32, 0.9);
  h += eyesG([[-27, -9, 9.6], [27, -9, 9.4]]);
  h += el(0, 9, 24, 17, K.ball('pink'), `stroke="${P.pink[2]}" stroke-width="3.5"`);
  h += el(-8, 9, 4.4, 6.6, '#C9566F') + el(8, 9, 4.4, 6.6, '#C9566F');
  h += el(-9, -2, 8, 3, '#FFFFFF', 'opacity=".8"');
  h += smile(0, 30, 22, 13);
  h += blush(K, -40, 14, 11) + blush(K, 40, 14, 11);
  s += at(100, 82, 1.04, h);
  return K.svg(s);
}

// ---------------- 숫자 1~10: 굵고 둥근 획 (글꼴 없이 path). 획 순서대로 M 으로 시작 ----------------
export const NUMS = {
  1: ['red', 'M74 68 L104 42 L104 156', 'M99 58 L99 112'],
  2: ['blue', 'M65 74 C62 30 138 28 138 72 C138 102 96 126 65 156 L141 156', 'M70 59 C76 40 98 37 112 41'],
  3: ['green', 'M66 54 C86 28 136 34 136 66 C136 86 118 98 92 97 C120 96 142 108 142 128 C142 166 82 172 60 144', 'M74 46 C86 37 103 36 114 41'],
  4: ['orange', 'M86 42 L58 122 L148 122 M118 66 L118 156', 'M79 52 L65 92'],
  5: ['violet', 'M72 42 L68 96 C92 80 142 82 142 122 C142 164 86 170 60 146 M72 42 L134 42', 'M80 37 L112 37'],
  6: ['pink6', 'M124 42 C88 52 60 84 60 122 C60 144 78 158 101 158 C124 158 142 143 142 121 C142 100 124 88 102 88 C84 88 68 98 61 112', 'M106 47 C88 57 75 70 68 87'],
  7: ['blue', 'M62 72 L62 42 L140 42 L90 156', 'M76 37 L112 37'],
  8: ['red', 'M100 95 C58 95 58 40 100 40 C142 40 142 95 100 95 C52 95 52 158 100 158 C148 158 148 95 100 95', 'M75 57 C78 45 87 38 96 37'],
  9: ['green', 'M138 74 C138 95 120 110 99 110 C76 110 60 95 60 75 C60 54 78 40 100 40 C124 40 138 56 138 78 C138 118 120 144 82 157', 'M68 63 C73 50 83 40 95 38'],
  10: ['orange', 'M26 68 L52 43 L52 156 M132 42 C110 42 96 68 96 99 C96 130 110 156 132 156 C154 156 168 130 168 99 C168 68 154 42 132 42', 'M47 60 L47 108 M105 72 C109 58 117 48 127 46'],
};
const NUMC = { pink6: ['#FF9CC8', '#F4609F', '#D23C80'] };
function num(n) {
  const [k, d, hi] = NUMS[n];
  const [l, c, dk] = NUMC[k] || P[k];
  const K = kit3('num' + n);
  const w = n === 10 ? 25 : 31;
  // 선에는 userSpaceOnUse (세로 직선은 bbox 폭이 0 이라 그라데이션이 안 그려짐)
  const id = `v3num${n}-g`;
  const grad = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="60" y1="30" x2="110" y2="175"><stop offset="0" stop-color="${l}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  let s = shadow(K, 100, 176, n === 10 ? 82 : 56, 8);
  s += `<defs>${grad}</defs><g transform="translate(0 -3)">`;
  s += `<g transform="translate(0 6)">${ln(d, dk, w)}</g>` + ln(d, `url(#${id})`, w);
  s += ln(hi, '#FFFFFF', w * 0.2, 'opacity=".75" transform="translate(-2 -1)"');
  return K.svg(s + '</g>');
}

// ---------------- 모양 (얼굴 없음) ----------------
const SHAPES = {
  circle: ['red', 'M100 30 C139 30 170 61 170 100 C170 139 139 170 100 170 C61 170 30 139 30 100 C30 61 61 30 100 30 Z', 0],
  triangle: ['yellow', 'M100 36 L170 162 L30 162 Z', 16],
  square: ['blue', 'M40 42 L160 42 L160 162 L40 162 Z', 16],
};
function shape(kind, color) {
  const [own, d, round] = SHAPES[kind];
  const k = color || own;
  const [l, c, dk] = P[k];
  const K = kit3('shape' + kind + (color || ''));
  const g = K.lin('g', [[0, l], [0.5, c], [1, c]], 0.35, 1);
  const body = (fill, edge) => pa(d, fill, round ? `stroke="${edge}" stroke-width="${round}" stroke-linejoin="round"` : '');
  let s = shadow(K, 100, 175, 74, 8);
  s += `<g transform="translate(0 -3)"><g transform="translate(0 7)">${body(dk, dk)}</g>`;
  if (kind === 'circle') s += body(K.ball(k)) + gloss(70, 62, 20, 11, -40, 0.85);
  else {
    s += body(c, c) + pa(d, g);
    s += kind === 'triangle' ? ln('M94 58 L60 119', '#FFFFFF', 9, 'opacity=".7"') + el(52, 136, 5, 5, '#FFFFFF', 'opacity=".7"')
      : ln('M54 96 L54 60 Q54 55 59 55 L94 55', '#FFFFFF', 9, 'opacity=".7"') + el(54, 115, 5, 5, '#FFFFFF', 'opacity=".7"');
  }
  return K.svg(s + '</g>');
}

export const PICS7 = {
  cow, pig,
  ...Object.fromEntries(Object.keys(NUMS).map(n => ['num-' + n, () => num(+n)])),
  'shape-circle': () => shape('circle'), 'shape-triangle': () => shape('triangle'), 'shape-square': () => shape('square'),
  // 색만 다른 모양: 아이가 색이 아니라 모양을 보고 풀게 (num-2-2)
  ...Object.fromEntries([['circle', 'blue'], ['circle', 'yellow'], ['triangle', 'red'], ['triangle', 'blue'], ['square', 'red'], ['square', 'yellow']]
    .map(([kind, color]) => [`shape-${kind}-${color}`, () => shape(kind, color)])),
};
