// next/art/pics4.js — 아트 v3 견본: dog·cat·rabbit·car (같은 id의 이전 그림을 덮어씀). 머리 큰 짧은 비율, 왼쪽 위 광택.
import { kit3, P, INK, MOUTH, TONGUE, el, rc, pa, ln, turn, gloss, shadow, eyesG, blush, smile } from './kit3.js';

// 감은 눈 (아래로 볼록한 호) · 자는 입 (작은 동그라미)
export const closedEyes = list => `<g class="eyes">${list.map(([x, y, q]) => ln(`M${x - q} ${y} Q${x} ${y + q * 1.1} ${x + q} ${y}`, INK, q * 0.45)).join('')}</g>`;
export const snore = (x, y) => `<g class="mouth">` + el(x, y, 5.5, 5, MOUTH) + el(x, y + 2.2, 3.2, 1.8, TONGUE) + `</g>`;

// 머리만 (원점 = 머리 가운데, 머리 반지름 약 50). bus-full 창 친구에도 같은 머리를 써요.
// sleep=true: 감은 눈 + 작게 벌린 숨 쉬는 입 (dog-sleep)
export function dogHead(K, sleep = false) {
  const ear = (s) => pa(`M${s * 30} -34 C${s * 56} -44 ${s * 72} -14 ${s * 64} 18 C${s * 60} 34 ${s * 44} 32 ${s * 40} 14 Z`, K.ball('brown'));
  let h = el(0, 0, 54, 47, K.ball('orange'));
  h += ear(-1) + ear(1);
  h += el(-4, 20, 30, 22, K.ball('cream'));
  h += gloss(-20, -31, 13, 6.5);
  h += ln('M-32 -22 Q-25 -29 -17 -25', P.brown[1], 4) + ln('M13 -26 Q21 -30 27 -23', P.brown[1], 4);
  h += sleep ? closedEyes([[-23, -3, 9.5], [19, -4, 9.2]]) : eyesG([[-23, -4, 9.5], [19, -5, 9.2]]);
  h += el(-4, 10, 9, 6.6, INK) + el(-6.5, 8, 2.8, 1.8, '#FFFFFF');
  h += sleep ? snore(-4, 25) : smile(-4, 22, 24, 15);
  h += blush(K, -38, 15, 11) + blush(K, 33, 13, 11);
  return h;
}
export function catHead(K) {
  let h = pa('M-50 -10 C-54 -40 -48 -58 -40 -58 C-30 -56 -18 -44 -12 -36 Z', K.ball('grey')) + pa('M50 -10 C54 -40 48 -58 40 -58 C30 -56 18 -44 12 -36 Z', K.ball('grey'));
  h += pa('M-42 -30 C-44 -42 -41 -50 -38 -50 C-33 -48 -27 -42 -23 -37 Z', K.ball('pink')) + pa('M42 -30 C44 -42 41 -50 38 -50 C33 -48 27 -42 23 -37 Z', K.ball('pink'));
  h += el(0, 0, 55, 45, K.ball('grey'));
  h += ln('M-10 -43 L-8 -32', P.grey[2], 5) + ln('M2 -45 L2 -31', P.grey[2], 5) + ln('M14 -43 L12 -32', P.grey[2], 5);
  h += el(-3, 19, 27, 18, K.ball('white'));
  h += gloss(-26, -27, 12, 6);
  h += eyesG([[-25, -2, 10], [19, -3, 9.7]]);
  h += pa('M-9 9 Q-3 6 3 9 Q0 16 -3 16 Q-6 16 -9 9 Z', P.pink[2]);
  h += smile(-3, 20, 19, 12);
  h += ln('M-44 14 L-60 11 M-43 22 L-58 24 M39 13 L55 10 M38 21 L53 23', '#7F84C4', 2, 'opacity=".7"');
  h += blush(K, -39, 14, 11) + blush(K, 33, 12, 11);
  return h;
}
export function rabbitHead(K) {
  const edge = 'stroke="#BDB4E2" stroke-width="1.8"';
  const ear = (x, a) => el(x, -58, 13, 36, K.ball('snow'), `${edge} ${turn(a, x, -58)}`) + el(x, -56, 6.5, 26, K.ball('pink'), turn(a, x, -58));
  let h = ear(-20, -9) + ear(22, 13);
  h += el(0, 0, 50, 43, K.ball('snow'), edge);
  h += gloss(-24, -25, 11, 5.5, -32, 0.95);
  h += eyesG([[-21, -3, 9.3], [17, -4, 9]]);
  h += pa('M-8 9 Q-2 6 4 9 Q1 15 -2 15 Q-5 15 -8 9 Z', P.pink[2]);
  h += smile(-2, 19, 18, 12);
  h += blush(K, -33, 13, 11) + blush(K, 29, 11, 11);
  return h;
}
const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
// 앉은 몸: 작은 몸통 + 뒷발 2 + 앞발 2
function sit(K, k, paw, belly) {
  let s = pa('M68 126 C60 140 56 172 76 174 L128 174 C148 172 144 140 136 126 Z', K.ball(k));
  if (belly) s += el(101, 148, 21, 24, K.ball(belly));
  s += el(67, 167, 17, 10, K.ball(paw)) + el(137, 167, 17, 10, K.ball(paw));
  s += rc(79, 140, 19, 36, 9.5, K.ball(k)) + rc(105, 140, 19, 36, 9.5, K.ball(k));
  s += el(88.5, 170, 11.5, 7.5, K.ball(paw)) + el(114.5, 170, 11.5, 7.5, K.ball(paw));
  return s;
}

function dog() {
  const K = kit3('dog');
  let s = shadow(K, 102, 176, 60);
  s += pa('M138 160 C160 160 176 142 172 124 C170 115 160 116 160 124 C160 138 150 146 134 146 Z', K.ball('orange'));
  s += sit(K, 'orange', 'cream', 'cream');
  s += el(100, 128, 30, 7, P.orange[2], 'opacity=".55"');
  s += at(100, 82, 1.06, dogHead(K));
  return K.svg(s);
}
function cat() {
  const K = kit3('cat');
  let s = shadow(K, 102, 176, 60);
  s += ln('M134 164 C166 172 182 150 170 130 C162 118 168 108 176 112', K.ball('grey'), 15);
  s += sit(K, 'grey', 'white', 'white');
  s += el(100, 128, 30, 7, P.grey[2], 'opacity=".55"');
  s += at(100, 85, 1.05, catHead(K));
  return K.svg(s);
}
function rabbit() {
  const K = kit3('rabbit');
  let s = shadow(K, 104, 176, 56);
  s += el(140, 152, 13, 13, K.ball('snow'), 'stroke="#BDB4E2" stroke-width="1.8"');
  s += sit(K, 'snow', 'snow', null);
  s += el(100, 130, 28, 6.5, P.snow[2], 'opacity=".7"');
  s += at(100, 101, 0.96, rabbitHead(K));
  return K.svg(s);
}

// 자동차: 시트의 버스처럼 왼쪽이 옆면, 오른쪽 앞면. 앞유리가 얼굴, 범퍼와 둥근 전조등.
function car() {
  const K = kit3('car');
  let s = shadow(K, 101, 175, 86, 9);
  const wheel = (x, y, rx, ry) => `<g class="wheel">` + el(x, y, rx, ry, K.ball('tyre')) + el(x + 1, y, rx * 0.52, ry * 0.52, K.ball('yellow')) + el(x - rx * 0.1, y - ry * 0.18, rx * 0.14, ry * 0.1, '#FFFFFF', 'opacity=".8"') + `</g>`;
  s += el(160, 160, 12, 15, K.ball('tyre')); // 먼 앞바퀴
  // 몸(지붕 + 아래)
  s += pa('M14 136 C14 118 22 108 36 104 C44 72 62 54 100 52 L134 52 C164 54 176 74 180 104 C190 110 192 122 192 138 C192 156 184 162 170 162 L32 162 C18 162 14 152 14 136 Z', K.down('red'));
  // 옆 창
  s += pa('M41 103 C46 82 56 68 76 65 L76 103 Z', K.down('glass')) + pa('M46 96 C49 84 55 74 66 70', 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"');
  // 앞유리 = 얼굴
  s += pa('M84 76 C86 66 94 62 108 62 L140 62 C158 63 166 76 169 100 C171 113 164 118 154 118 L96 118 C84 118 81 110 81 102 Z', K.down('glass'), 'stroke="#DA3440" stroke-width="3" stroke-opacity=".45"');
  s += gloss(92, 72, 7, 3.5, -38, 0.95);
  s += ln('M98 72 Q105 68 112 71', '#4B6FB8', 3) + ln('M137 71 Q144 68 150 73', '#4B6FB8', 3);
  s += eyesG([[106, 88, 8.6], [145, 88, 8.2]]);
  s += blush(K, 93, 105, 9) + blush(K, 159, 105, 8);
  s += smile(126, 98, 22, 14);
  // 지붕 광택, 문선
  s += gloss(74, 62, 14, 5, -30, 0.75);
  s += ln('M76 108 L76 150', '#B82634', 2.4, 'opacity=".55"') + rc(56, 116, 13, 5, 2.5, '#B82634', 'opacity=".55"');
  // 사이드미러
  s += rc(176, 90, 12, 24, 6, K.down('dark'));
  // 전조등
  const lamp = (x) => el(x, 135, 12, 12, K.ball('yellow')) + el(x, 135, 8.4, 8.4, K.ball('white')) + el(x - 2.6, 131.6, 3, 2.2, '#FFFFFF');
  s += lamp(96) + lamp(172);
  // 범퍼
  s += rc(80, 150, 114, 17, 8.5, K.down('dark')) + rc(90, 153, 70, 3.5, 1.8, '#FFFFFF', 'opacity=".35"');
  // 바퀴
  s += wheel(48, 158, 19, 19);
  s += ln('M22 118 C26 110 32 108 38 107', '#FFFFFF', 4, 'opacity=".75"');
  return K.svg(s);
}

export const PICS4 = { dog, cat, rabbit, car };
