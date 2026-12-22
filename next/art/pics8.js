// next/art/pics8.js — 아트 v3, M2-R2: 비구름·엄마 닭·산호 덤불·고장 난 로켓·사과 바구니·딸기 열 개 케이크·숫자 집·숫자 선물.
// 규칙: production/art/STYLE.md
import { kit3, P, INK, el, rc, pa, ln, turn, gloss, shadow, eyesG, blush, smile } from './kit3.js';
import { basketEmpty, cakeBody, berry } from './pics6.js';
import { NUMS } from './pics7.js';

const W = '#FFFFFF';
const EDGE = 'stroke="#D9D3F0" stroke-width="1.4"';
const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const drop = (K, x, y, k, a = 0) => pa(`M${x} ${y - 11 * k} C${x + 4 * k} ${y - 4 * k} ${x + 7 * k} ${y} ${x + 7 * k} ${y + 4 * k} C${x + 7 * k} ${y + 13 * k} ${x - 7 * k} ${y + 13 * k} ${x - 7 * k} ${y + 4 * k} C${x - 7 * k} ${y} ${x - 4 * k} ${y - 4 * k} ${x} ${y - 11 * k} Z`, K.down('blue'), turn(a, x, y)) + el(x - 2.4 * k, y + 3 * k, 1.8 * k, 2.8 * k, W);
// 걱정 눈썹 (안쪽이 올라감)
const worry = (lx, rx, y, color, w = 4) => ln(`M${lx - 9} ${y + 4} Q${lx} ${y + 2} ${lx + 8} ${y - 5}`, color, w) + ln(`M${rx - 8} ${y - 5} Q${rx} ${y + 2} ${rx + 9} ${y + 4}`, color, w);

// ---------------- 비구름: cloud 와 같은 윤곽, 회색, 걱정 얼굴 + 빗방울 ----------------
function cloudRain() {
  const K = kit3('p8cloudrain');
  const d = 'M42 156 C18 156 6 140 8 122 C10 104 26 92 44 96 C46 70 68 56 92 62 C102 40 148 38 160 80 C180 78 194 96 193 118 C194 140 180 156 158 156 Z';
  let c = pa(d, K.lin('c', [[0, '#E4E6F5'], [0.55, '#B9BEDB'], [1, '#8F95BC']]), 'stroke="#8F95BC" stroke-width="1.6"');
  c += gloss(62, 84, 15, 7, -32, 0.85) + gloss(122, 60, 15, 6, -20, 0.85);
  c += worry(76, 126, 93, '#565C86');
  c += eyesG([[76, 111, 10], [126, 111, 10]]);
  c += blush(K, 56, 130, 11) + blush(K, 146, 130, 11);
  c += `<g class="mouth">` + pa('M88 141 C90 126 112 126 114 141 Q101 135 88 141 Z', '#8F2E22', 'stroke="#8F2E22" stroke-width="2.4" stroke-linejoin="round"') + `</g>`;
  let s = `<g transform="translate(0 -16)">${c}</g>`;
  s += drop(K, 44, 158, 1, 10) + drop(K, 80, 166, 1.05, 10) + drop(K, 120, 158, 0.9, 10) + drop(K, 156, 165, 1, 10);
  return K.svg(s);
}

// ---------------- 엄마 닭 ----------------
function hen() {
  const K = kit3('p8hen');
  const edge = `stroke="${P.snow[2]}" stroke-width="2"`;
  let s = shadow(K, 100, 176, 72);
  s += ln('M82 160 L80 171 M80 171 L68 174 M80 171 L90 175 M122 160 L124 171 M124 171 L114 175 M124 171 L136 174', P.orange[1], 8);
  // 꼬리 깃
  s += pa('M52 108 C38 84 22 76 10 80 C14 90 20 94 26 96 C14 98 8 106 8 114 C18 114 24 116 28 120 C18 124 14 132 16 140 C32 144 48 138 62 130 Z', K.ball('snow'), edge);
  // 몸 + 머리 (한 덩어리: 통통한 가슴)
  s += pa('M112 26 C146 26 166 50 164 82 C163 94 168 100 174 112 C186 140 162 168 112 168 L90 168 C56 168 32 148 36 122 C40 100 62 100 68 94 C68 54 82 26 112 26 Z', K.ball('snow'), edge);
  // 볏 (빨강 3봉)
  s += pa('M90 36 C78 26 80 12 92 12 C98 12 101 16 102 19 C102 4 126 2 128 18 C134 10 148 14 146 26 C145 32 141 35 137 37 C126 28 104 28 90 36 Z', K.ball('red'));
  s += gloss(110, 12, 5, 3, -30, 0.85);
  s += gloss(92, 48, 12, 6, -36, 0.95);
  // 날개 (물결 끝)
  s += pa('M50 118 C62 104 98 106 108 122 C110 130 104 134 98 133 C100 142 92 147 85 144 C84 152 72 155 66 149 C52 146 44 132 50 118 Z', K.ball('snow'), edge);
  s += ln('M60 126 C72 122 88 124 96 132', P.snow[2], 3, 'opacity=".8"');
  // 얼굴: 속눈썹 있는 큰 눈 (엄마)
  s += eyesG([[99, 66, 9.4], [141, 66, 9.2]]);
  s += ln('M90 58 L84 53 M94 54 L91 48 M150 58 L156 53 M146 54 L149 48', INK, 3);
  s += blush(K, 85, 86, 11) + blush(K, 155, 86, 11);
  // 육수 + 부리
  s += pa('M114 96 C104 108 106 122 114 122 C119 122 120 116 120 112 C121 118 124 122 129 120 C137 116 134 104 126 96 Z', K.ball('red'));
  s += `<g class="mouth">` + pa('M106 88 C110 104 130 104 134 88 Z', K.ball('orange')) + pa('M111 89 C114 98 126 98 129 89 Z', '#8F2E22') + el(120, 94, 4.6, 2.4, '#FC8F7A') +
    pa('M102 87 C106 72 134 72 138 87 C130 93 110 93 102 87 Z', K.ball('yellow')) + el(112, 80, 4, 2.2, W, 'opacity=".85"') + `</g>`;
  return K.svg(s);
}

// ---------------- 바닷속 가림: 불투명 산호 덤불 (윗선 y≈62~80, 뒤가 비치지 않음) ----------------
function bushSea() {
  const K = kit3('p8bushsea');
  let s = shadow(K, 100, 175, 98, 9);
  const b = (x, y, rx, ry, k) => el(x, y, rx, ry, K.ball(k)) + gloss(x - rx * 0.4, y - ry * 0.5, rx * 0.2, ry * 0.1, -30, 0.6);
  // 속을 완전히 채우는 바탕 덩어리
  s += pa('M14 172 C6 140 12 100 40 96 C50 70 80 68 100 82 C124 64 156 72 164 98 C190 100 196 140 186 172 C180 180 20 180 14 172 Z', K.down('violet'));
  // 윗줄: 둥근 산호 혹 (뒤 = 진한 보라, 앞 = 분홍)
  s += b(46, 100, 27, 28, 'violet') + b(100, 92, 31, 30, 'violet') + b(153, 101, 28, 28, 'violet');
  s += b(72, 108, 22, 24, 'pink') + b(130, 106, 23, 25, 'pink');
  s += b(34, 136, 30, 30, 'violet') + b(168, 137, 28, 29, 'violet') + b(98, 132, 38, 32, 'violet');
  s += b(58, 156, 30, 22, 'pink') + b(144, 156, 32, 22, 'pink') + b(101, 162, 28, 17, 'violet');
  // 산호 숨구멍 (불투명 점)
  [[92, 88], [108, 96], [42, 100], [156, 96], [98, 128], [112, 138], [30, 134], [168, 132], [86, 140]].forEach(([x, y]) => s += el(x, y, 4.2, 3.6, P.violet[2]) + el(x, y + 1, 2.4, 1.8, P.violet[0]));
  [[72, 104], [130, 102], [58, 154], [146, 153]].forEach(([x, y]) => s += [0, 72, 144, 216, 288].map(a => el(x + Math.cos(a * Math.PI / 180) * 6.5, y + Math.sin(a * Math.PI / 180) * 6.5, 4.6, 4.6, W)).join('') + el(x, y, 4, 4, K.ball('yellow')));
  s += el(20, 172, 13, 8, K.ball('grey')) + el(182, 172, 12, 8, K.ball('cream'));
  return K.svg(s);
}

// ---------------- 고장 난 로켓: rocket 과 같은 몸·자리. 창문 빔(테두리만), 왼쪽 날개 떨어짐, 슬픈 얼굴 ----------------
function rocketBroken() {
  const K = kit3('p8rocketbroken');
  let s = shadow(K, 100, 175, 54, 7) + shadow(K, 40, 176, 34, 5);
  // 붙어 있는 오른쪽 날개, 분사구 (불꽃 없음)
  s += pa('M132 100 C156 110 166 140 160 168 C148 156 134 150 122 148 Z', K.down('red'));
  s += rc(78, 142, 44, 15, 7, K.down('dark'));
  const body = 'M100 8 C136 32 148 72 144 112 C142 134 134 146 126 150 L74 150 C66 146 58 134 56 112 C52 72 64 32 100 8 Z';
  s += pa(body, K.ball('white'), EDGE);
  s += pa('M100 8 C118 20 130 36 137 52 C114 44 86 44 63 52 C70 36 82 20 100 8 Z', K.ball('red'));
  s += rc(72, 137, 56, 10, 5, K.down('blue'));
  // 슬픈 얼굴: 창문 위
  s += worry(80, 120, 58, '#565C86', 3.4);
  s += eyesG([[80, 70, 8], [120, 70, 8]]);
  s += blush(K, 68, 81, 8) + blush(K, 132, 81, 8);
  s += `<g class="mouth">` + ln('M91 84 Q100 75 109 84', '#8F2E22', 4.4) + `</g>`;
  s += drop(K, 73, 85, 0.6);
  // 빈 창문: 노란 테 + 어두운 빈 속
  s += el(100, 115, 27, 27, K.ball('yellow')) + el(100, 115, 19.5, 19.5, K.lin('hole', [[0, '#4A4570'], [1, '#77709E']]));
  [[100, 91.5], [123.5, 115], [100, 138.5], [76.5, 115]].forEach(([x, y]) => s += el(x, y, 2.6, 2.6, P.yellow[2]));
  // 날개가 빠진 자리
  s += ln('M62 119 L68 124 L63 130 L70 136', '#8F89B8', 3) + el(64, 142, 3, 3, P.dark[1]);
  // 바닥에 떨어진 날개
  s += `<g transform="translate(34 152) rotate(-80) translate(-58 -134)">` + pa('M68 100 C44 110 34 140 40 168 C52 156 66 150 78 148 Z', K.down('red'), `stroke="${P.red[2]}" stroke-width="1.6"`) + gloss(58, 122, 8, 3.6, -62, 0.8) + `</g>`;
  s += gloss(82, 28, 10, 4.5, -52, 0.85);
  return K.svg(s);
}

// ---------------- 사과 바구니 (basket-empty 와 같은 몸·자리) ----------------
const appleIn = (K, x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(.42) translate(-100 -108)">` +
  pa('M100 58 C122 38 172 48 172 100 C172 144 144 176 120 176 C110 176 106 171 100 171 C94 171 90 176 80 176 C56 176 28 144 28 100 C28 48 78 38 100 58 Z', K.ball('red'), `stroke="${P.red[2]}" stroke-width="5"`) +
  ln('M99 58 C98 46 101 36 108 28', K.down('brown'), 11) + pa('M105 42 C114 20 140 18 156 28 C146 48 122 54 105 42 Z', K.ball('green')) + gloss(60, 82, 20, 11, -40, 0.85) + `</g>`;
const basketApple = () => basketEmpty(K => appleIn(K, 54, 92, -12) + appleIn(K, 146, 92, 12) + appleIn(K, 100, 87, 0), 'p8basketapple');

// ---------------- 딸기 열 개 케이크: 뒤 5 + 앞 5, 서로 겹치지 않게 (셀 수 있게) ----------------
function cakeTen() {
  const K = kit3('p8caketen');
  let s = cakeBody(K);
  // 초 하나 (딸기 뒤, 위로 길게)
  s += rc(95.5, 46, 9, 56, 4.5, K.down('blue')) + ln('M97 56 L103 52 M97 68 L103 64', W, 3) +
    pa('M100 22 C111 35 109 46 100 46 C91 46 89 35 100 22 Z', K.ball('yellow')) + el(100, 40, 3.2, 4.6, P.orange[1]);
  const b = berry(K);
  for (const y of [94, 128]) for (let i = 0; i < 5; i++) {
    const x = 34 + i * 33;
    s += el(x, y + 13, 14, 4.5, P.pink[2], 'opacity=".55"') + `<g transform="translate(${x} ${y}) scale(.255)">${b}</g>`;
  }
  return K.svg(s);
}

// ---------------- 숫자 (pics7 획 그대로, 가운데 (cx, cy), 높이 약 114·k) ----------------
function digit(n, cx, cy, k) {
  const d = NUMS[n][1];
  return `<g transform="translate(${cx} ${cy}) scale(${k}) translate(-101 -99)">` + ln(d, '#2A2F6E', 31) + `</g>`;
}
const plate = (K, cx, cy, r, n) => el(cx, cy + 3, r + 3, r + 3, P.dark[2], 'opacity=".18"') + el(cx, cy, r + 3, r + 3, K.ball('yellow')) + el(cx, cy, r - 2.5, r - 2.5, W) + digit(n, cx, cy, r / 80);

// 숫자 집: house 와 같은 몸. 문은 가운데 아래, 창은 양옆, 문 위에 큰 숫자판. 3·5 는 숫자만 다름
function numHouse(n) {
  const K = kit3('p8house' + n);
  let s = shadow(K, 100, 175, 92, 9);
  s += rc(134, 40, 22, 46, 6, K.down('brown')) + rc(130, 36, 30, 12, 6, K.down('yellow'));
  s += rc(34, 88, 132, 88, 14, K.down('cream'));
  s += pa('M100 26 C106 26 110 29 115 33 L180 92 C188 100 184 108 174 108 L26 108 C16 108 12 100 20 92 L85 33 C90 29 94 26 100 26 Z', K.down('red'));
  s += gloss(52, 76, 17, 4.5, -42, 0.75);
  for (const x of [42, 132]) s += rc(x, 128, 26, 26, 8, K.down('yellow')) + rc(x + 4, 132, 18, 18, 5, K.down('glass'));
  s += pa('M80 176 L80 152 C80 130 120 130 120 152 L120 176 Z', K.down('blue')) + el(111, 160, 3.6, 3.6, K.ball('yellow'));
  s += plate(K, 100, 92, 40, n);
  return K.svg(s);
}

// 숫자 선물: 리본 상자 + 앞면 숫자판. 상자 색만 바꾼 -b 가 있음
function gift(n, k, name) {
  const K = kit3('p8gift' + name);
  let s = shadow(K, 100, 175, 82, 9);
  s += rc(36, 88, 128, 88, 14, K.down(k));
  s += rc(52, 92, 14, 84, 3, K.down('yellow')) + rc(134, 92, 14, 84, 3, K.down('yellow'));
  s += rc(28, 70, 144, 30, 11, K.down(k)) + rc(52, 70, 14, 30, 3, K.ball('yellow')) + rc(134, 70, 14, 30, 3, K.ball('yellow'));
  s += gloss(40, 78, 8, 3.6, -20, 0.85);
  // 나비 리본
  for (const q of [-1, 1]) {
    s += pa(`M100 66 C${100 + q * 8} 44 ${100 + q * 46} 26 ${100 + q * 52} 44 C${100 + q * 58} 62 ${100 + q * 30} 74 100 70 Z`, K.ball('yellow'));
    s += pa(`M${100 + q * 14} 62 C${100 + q * 22} 50 ${100 + q * 38} 42 ${100 + q * 41} 50 C${100 + q * 42} 60 ${100 + q * 28} 64 ${100 + q * 14} 62 Z`, P.yellow[2], 'opacity=".55"');
  }
  s += rc(89, 56, 22, 20, 9, K.ball('yellow'));
  s += plate(K, 100, 132, 38, n);
  return K.svg(s);
}

export const PICS8 = {
  'cloud-rain': cloudRain, hen, 'bush-sea': bushSea, 'rocket-broken': rocketBroken, 'basket-apple': basketApple, 'cake-ten': cakeTen,
  'house-3': () => numHouse(3), 'house-5': () => numHouse(5),
  'gift-3': () => gift(3, 'red', '3'), 'gift-5': () => gift(5, 'blue', '5'),
  'gift-3-b': () => gift(3, 'blue', '3b'), 'gift-5-b': () => gift(5, 'red', '5b'),
};
