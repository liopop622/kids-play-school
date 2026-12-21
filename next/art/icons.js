// next/art/icons.js — UI 아이콘 (viewBox 0 0 100 100), 아트 v3 (캐릭터 시트 기준).
// 윤기 있는 둥근 덩어리, 왼쪽 위 흰 광택, 테두리·필터 없음. 아래쪽에 같은 모양의 진한 면을 살짝 깔아 도톰하게.
import { kit3, P, el, rc, pa, ln, gloss, turn, MOUTH, TONGUE } from './kit3.js';

Object.assign(P, {
  empty: ['#F4F2FB', '#E2DEF3', '#C3BCE4'],
  sand2: ['#FFF4D4', '#FFE5AE', '#F2C77E'],
  skin: ['#FFE3CC', '#FFC9A3', '#F2A276'],
  lilac: ['#E9E1FF', '#C7B6F8', '#A18CE6'],
});

const svg = (K, name, body) => K.svg(body, '0 0 100 100', 'art icon icon-' + name);

function starPath(cx, cy, R, r) {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; p.push((cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1)); }
  return 'M' + p.join(' L') + 'Z';
}
const solid = (d, fill, w, x = '') => pa(d, fill, `stroke="${fill}" stroke-width="${w}" stroke-linejoin="round"${x ? ' ' + x : ''}`);
const thick = (d, c, w = 0) => (w ? solid(d, P[c][2], w, 'transform="translate(0 4)"') : pa(d, P[c][2], 'transform="translate(0 4)"'));
const star = (K, c) => {
  const d = starPath(50, 52, 39, 21);
  return thick(d, c, 11) + solid(d, K.ball(c), 11) + gloss(37, 41, 9, 5);
};
// 둥근 버튼 (다음·재생)
const knob = (K, c) => el(50, 53, 44, 44, P[c][2]) + el(50, 48, 44, 44, K.ball(c)) + gloss(31, 27, 12, 7);

const ICONS = {
  star(K) { return star(K, 'yellow'); },
  'star-empty'(K) { return star(K, 'empty'); },
  trophy(K) {
    let s = '';
    for (const k of [-1, 1]) s += ln(`M${50 + k * 22} 24 C${50 + k * 45} 20 ${50 + k * 42} 50 ${50 + k * 17} 53`, P.yellow[2], 9);
    s += rc(23, 80, 54, 17, 8, P.blue[2]) + rc(23, 76, 54, 17, 8, K.down('blue')) + rc(33, 82, 34, 5, 2.5, P.yellow[0]);
    s += rc(42, 56, 16, 22, 7, K.down('yellow')) + rc(33, 71, 34, 10, 5, K.down('yellow'));
    const cup = 'M21 16 Q21 11 27 11 L73 11 Q79 11 79 16 C79 46 68 63 50 63 C32 63 21 46 21 16Z';
    s += pa(cup, K.ball('yellow')) + rc(25, 13, 50, 7, 3.5, P.yellow[2], 'opacity=".75"');
    s += solid(starPath(50, 39, 11, 5.8), '#FFFFFF', 3.5) + gloss(32, 28, 4, 9, 15);
    return s;
  },
  home(K) {
    let s = rc(65, 15, 11, 26, 5, K.down('red'));
    s += rc(19, 39, 62, 56, 18, P.cream[2]) + rc(19, 36, 62, 56, 18, K.down('cream'));
    s += rc(52, 56, 20, 36, 10, K.down('orange')) + el(66, 74, 2.4, 2.4, '#FFFFFF');
    s += rc(27, 55, 18, 18, 7, K.down('glass'), 'stroke="#FFFFFF" stroke-width="3.5"');
    const rf = 'M50 13 L87 42 L13 42Z';
    s += thick(rf, 'red', 12) + solid(rf, K.ball('red'), 12) + ln('M24 36 L46 19', '#FFFFFF', 5, 'opacity=".75"');
    return s;
  },
  next(K) { return knob(K, 'green') + ln('M42 30 L62 49 L42 68', '#FFFFFF', 13); },
  play(K) { return knob(K, 'orange') + solid('M40 30 L68 48 L40 66Z', '#FFFFFF', 11); },
  replay(K) {
    const sp = 'M13 39 Q13 33 19 33 L29 33 L46 18 Q55 12 55 23 L55 75 Q55 86 46 80 L29 65 L19 65 Q13 65 13 59Z';
    let s = thick(sp, 'orange') + pa(sp, K.ball('orange')) + gloss(25, 40, 6, 3.5);
    for (const d of ['M66 37 Q75 49 66 61', 'M77 26 Q94 49 77 72']) s += ln(d, P.orange[2], 9, 'transform="translate(0 3)"') + ln(d, P.orange[1], 9);
    return s;
  },
  map(K) {
    const panels = [['M11 25 L36 16 L36 80 L11 89Z', 'cream'], ['M36 16 L64 26 L64 90 L36 80Z', 'sand2'], ['M64 26 L89 17 L89 81 L64 90Z', 'cream']];
    let s = panels.map(([d, c]) => thick(d, c, 6)).join('') + panels.map(([d, c]) => solid(d, K.down(c), 6)).join('');
    s += solid('M16 40 Q26 30 33 46 L32 65 Q20 70 16 58Z', P.green[1], 3) + solid('M67 52 Q78 44 84 54 L84 72 Q74 78 67 66Z', P.green[1], 3);
    s += ln('M20 76 C34 64 44 74 54 62 C62 52 72 60 79 42', P.red[1], 4.5, 'stroke-dasharray="1 8"');
    s += pa('M79 43 C68 30 66 25 66 19 C66 11 72 6 79 6 C86 6 92 11 92 19 C92 25 90 30 79 43Z', K.ball('red')) + el(79, 19, 5, 5, '#FFFFFF') + gloss(72, 12, 4, 2.4);
    return s;
  },
  lock(K) {
    let s = ln('M30 46 L30 33 C30 6 70 6 70 33 L70 46', P.lilac[2], 12) + ln('M31 40 L31 32 C32 18 40 14 48 14', '#FFFFFF', 4, 'opacity=".75"');
    s += rc(17, 45, 66, 49, 18, P.yellow[2]) + rc(17, 41, 66, 49, 18, K.ball('yellow'));
    s += el(50, 60, 8, 8, P.brown[2]) + rc(46, 61, 8, 17, 4, P.brown[2]) + gloss(31, 51, 8, 4.5);
    return s;
  },
  ear(K) {
    const e = 'M30 42 C30 22 44 10 59 10 C76 10 87 23 86 40 C85 56 73 60 68 70 C63 84 56 92 45 92 C35 92 29 84 30 76 C32 66 43 67 42 75 C43 80 49 81 52 75 C56 66 57 60 66 53 C72 48 74 44 74 39 C74 29 67 22 58 22 C49 22 43 30 43 42 C43 50 30 50 30 42Z';
    let s = thick(e, 'skin') + pa(e, K.ball('skin'));
    s += ln('M52 43 C51 33 65 30 66 40 C66 49 55 47 55 57', P.skin[2], 6) + gloss(48, 21, 7, 4);
    s += ln('M20 38 Q11 50 20 62', P.blue[1], 7) + ln('M10 29 Q-4 50 10 71', P.blue[0], 7);
    return s;
  },
  mouth(K) {
    const outer = 'M8 40 Q10 30 24 32 Q38 32 50 37 Q62 32 76 32 Q90 30 92 40 C90 68 72 86 50 86 C28 86 10 68 8 40Z';
    let s = thick(outer, 'pink') + pa(outer, K.ball('pink'));
    s += pa('M19 44 Q34 42 50 46 Q66 42 81 44 C78 65 66 75 50 75 C34 75 22 65 19 44Z', MOUTH);
    s += pa('M25 44.6 Q36 43.6 50 47 Q64 43.6 75 44.6 Q74 53 66 53 L34 53 Q26 53 25 44.6Z', '#FFFFFF');
    s += pa('M32 70 C38 58 62 58 68 70 Q60 75 50 75 Q40 75 32 70Z', TONGUE) + gloss(24, 37, 8, 3, -12);
    return s;
  },
  gear(K) {
    const body = (fill, dy) => `<g transform="translate(0 ${dy})" fill="${fill}">` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="41" y="5" width="18" height="24" rx="8" ${turn(a, 50, 50)}/>`).join('') + `<circle cx="50" cy="50" r="33"/></g>`;
    return body(P.lilac[2], 3) + body(K.ball('lilac'), 0) + el(50, 50, 14, 14, P.lilac[2]) + el(50, 51.5, 11, 11, '#FFFFFF') + gloss(36, 33, 8, 4);
  },
};

export const iconNames = Object.keys(ICONS);
const memo = new Map();
export function icon(name) {
  const f = ICONS[name];
  if (!f) return null;
  if (!memo.has(name)) { const K = kit3('ic-' + name), body = f(K); memo.set(name, svg(K, name, body)); }
  return memo.get(name);
}
