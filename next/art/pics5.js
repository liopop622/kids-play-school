// next/art/pics5.js — 아트 v3 동물·생물 11종. 견본 pics4.js와 같은 조각(kit3.js). 규칙: production/art/STYLE.md
// 모두 밝게 웃는 얼굴(대사가 있는 친구들), 바닥선 y176, viewBox 200.
import { kit3, P, INK, el, rc, pa, ln, turn, gloss, shadow, eyesG, blush, smile } from './kit3.js';
import { closedEyes, snore } from './pics4.js';

const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const EDGE = 'stroke="#D9D3F0" stroke-width="1.4"';

// 벌린 부리: 안쪽(입)·혀·아랫부리·윗부리 (원점 = 윗부리 가운데)
function beak(K, x, y, w, h) {
  const f = v => Math.round(v * 10) / 10, hw = w / 2;
  return `<g class="mouth">` +
    pa(`M${f(x - hw * 0.82)} ${f(y)} C${f(x - hw * 0.7)} ${f(y + h * 2.1)} ${f(x + hw * 0.7)} ${f(y + h * 2.1)} ${f(x + hw * 0.82)} ${f(y)} Z`, K.ball('orange')) +
    pa(`M${f(x - hw * 0.62)} ${f(y)} C${f(x - hw * 0.45)} ${f(y + h * 1.5)} ${f(x + hw * 0.45)} ${f(y + h * 1.5)} ${f(x + hw * 0.62)} ${f(y)} Z`, '#8F2E22') +
    el(x, y + h * 0.82, hw * 0.3, h * 0.25, '#FC8F7A') +
    pa(`M${f(x - hw)} ${f(y)} C${f(x - hw * 0.8)} ${f(y - h * 0.95)} ${f(x + hw * 0.8)} ${f(y - h * 0.95)} ${f(x + hw)} ${f(y)} C${f(x + hw * 0.5)} ${f(y + h * 0.42)} ${f(x - hw * 0.5)} ${f(y + h * 0.42)} ${f(x - hw)} ${f(y)} Z`, K.ball('yellow')) +
    el(x - hw * 0.38, y - h * 0.34, hw * 0.2, h * 0.14, '#FFFFFF', 'opacity=".85"') + `</g>`;
}

function bear() {
  const K = kit3('bear');
  let s = shadow(K, 100, 176, 62);
  // 몸 + 앞으로 뻗은 통통한 발
  s += pa('M64 124 C48 142 50 174 76 174 L124 174 C150 174 152 142 136 124 Z', K.ball('brown'));
  s += el(100, 148, 24, 23, K.ball('cream'));
  s += el(62, 162, 19, 14, K.ball('brown')) + el(61, 164, 10, 8, K.ball('cream'));
  s += el(138, 162, 19, 14, K.ball('brown')) + el(139, 164, 10, 8, K.ball('cream'));
  // 팔: 한 손은 인사
  s += el(137, 134, 12, 21, K.ball('brown'), turn(-28, 137, 134));
  s += el(56, 122, 12.5, 23, K.ball('brown'), turn(-42, 56, 122));
  s += el(43, 106, 14, 13, K.ball('brown')) + el(43, 107, 7.5, 6.8, K.ball('cream'));
  s += el(100, 125, 32, 7, P.brown[2], 'opacity=".55"');
  // 머리
  let h = el(-40, -36, 18, 18, K.ball('brown')) + el(40, -36, 18, 18, K.ball('brown'));
  h += el(-40, -35, 9.5, 9.5, K.ball('orange')) + el(40, -35, 9.5, 9.5, K.ball('orange'));
  h += el(0, 0, 54, 47, K.ball('brown'));
  h += el(0, 19, 29, 22, K.ball('cream'));
  h += gloss(-24, -27, 13, 6.5);
  h += eyesG([[-22, -6, 9.4], [22, -6, 9.4]]);
  h += el(0, 8, 10, 7, INK) + el(-3, 5.6, 3, 1.9, '#FFFFFF');
  h += smile(0, 20, 23, 15);
  h += blush(K, -37, 13, 11) + blush(K, 37, 13, 11);
  s += at(102, 76, 1.05, h);
  return K.svg(s);
}

function bird() {
  const K = kit3('bird');
  let s = shadow(K, 102, 176, 40);
  s += ln('M88 150 L86 170 M86 170 L76 173 M86 170 L92 174 M116 150 L118 170 M118 170 L110 174 M118 170 L128 173', P.orange[1], 6);
  // 꼬리 깃
  s += pa('M138 116 C158 108 176 108 184 98 C188 114 180 124 170 126 C180 128 182 136 178 142 C164 142 148 138 134 132 Z', K.down('blue'));
  // 뒤 날개
  s += pa('M134 90 C142 62 164 52 182 56 C184 76 170 98 144 110 Z', K.ball('blue'));
  s += el(100, 108, 52, 50, K.ball('blue'));
  s += el(92, 135, 32, 21, K.ball('white'));
  // 머리 깃
  s += pa('M92 62 C84 48 88 36 98 34 C98 42 100 46 104 50 C106 40 114 36 122 40 C114 46 112 54 112 62 Z', K.ball('blue'));
  s += gloss(72, 78, 13, 6.5);
  s += eyesG([[72, 96, 9.6], [111, 95, 9.3]]);
  s += blush(K, 61, 116, 10) + blush(K, 123, 114, 10);
  s += beak(K, 91, 110, 25, 13);
  // 앞 날개 (활짝)
  s += pa('M132 112 C146 92 168 86 184 90 C182 98 176 102 172 103 C178 108 176 114 170 116 C172 122 166 128 156 128 C146 130 136 126 132 112 Z', K.ball('blue'));
  s += ln('M146 108 C154 100 164 96 172 95', '#FFFFFF', 3.4, 'opacity=".65"');
  s += pa('M52 112 C34 108 22 96 20 82 C32 80 48 88 58 100 Z', K.ball('blue'));
  return K.svg(s);
}

function chick() {
  const K = kit3('chick');
  let s = shadow(K, 100, 176, 50);
  s += ln('M84 158 L83 170 M83 170 L72 173 M83 170 L90 174 M116 158 L117 170 M117 170 L110 174 M117 170 L128 173', P.orange[1], 7);
  // 날개 (파닥)
  s += el(42, 114, 13, 24, K.ball('yellow'), turn(48, 42, 114)) + el(158, 114, 13, 24, K.ball('yellow'), turn(-48, 158, 114));
  // 솜털 머리깃
  s += pa('M96 56 C84 46 84 34 92 28 C94 38 98 40 101 42 C102 30 110 24 118 28 C110 34 108 42 108 56 Z', K.ball('yellow'));
  s += el(100, 108, 57, 55, K.ball('yellow'));
  s += el(100, 141, 30, 16, K.rad('belly', [[0, '#FFF1DC', 0.85], [1, '#FFF1DC', 0]]));
  s += gloss(72, 75, 14, 7);
  s += eyesG([[77, 96, 10], [123, 96, 10]]);
  s += blush(K, 62, 118, 11.5) + blush(K, 138, 118, 11.5);
  s += beak(K, 100, 112, 27, 14);
  return K.svg(s);
}

function duck() {
  const K = kit3('duck');
  let s = shadow(K, 106, 176, 62);
  // 물갈퀴 발
  const foot = x => pa(`M${x - 4} 160 C${x - 8} 166 ${x - 20} 170 ${x - 18} 174 C${x - 12} 178 ${x + 10} 178 ${x + 11} 173 C${x + 11} 168 ${x + 7} 164 ${x + 6} 160 Z`, K.ball('orange'));
  s += foot(90) + foot(128);
  // 몸 + 치켜든 꼬리
  s += pa('M56 130 C56 108 80 108 112 112 C140 114 156 108 172 92 C184 114 176 150 150 162 C126 172 88 170 72 160 C62 152 56 142 56 130 Z', K.ball('white'), EDGE);
  // 날개
  s += pa('M108 126 C126 118 154 118 164 124 C160 144 140 154 120 150 C108 146 102 134 108 126 Z', K.ball('white'), EDGE);
  s += ln('M124 140 C136 142 148 138 154 132', P.white[2], 3);
  s += el(88, 118, 28, 6.5, P.white[2], 'opacity=".8"');
  // 머리
  s += pa('M84 32 C76 22 80 14 88 13 C88 20 90 23 94 25 C97 16 105 14 110 18 C103 22 101 27 101 33 Z', K.ball('white'), EDGE);
  s += el(88, 73, 50, 46, K.ball('white'), EDGE);
  s += gloss(64, 48, 11, 5.5, -32, 0.95);
  s += eyesG([[67, 66, 9.4], [108, 66, 9.2]]);
  s += blush(K, 53, 87, 10.5) + blush(K, 123, 86, 10.5);
  s += beak(K, 87, 85, 46, 16);
  return K.svg(s);
}

function elephant() {
  const K = kit3('elephant');
  let s = shadow(K, 100, 176, 68);
  // 꼬리
  s += ln('M142 140 C158 142 164 152 162 162', P.grey[1], 6) + el(162, 164, 5, 6, K.ball('grey'));
  // 몸 + 다리
  s += pa('M58 130 C48 150 52 174 66 174 L140 174 C154 174 154 146 142 130 Z', K.ball('grey'));
  s += rc(60, 144, 30, 32, 14, K.ball('grey')) + rc(112, 144, 30, 32, 14, K.ball('grey'));
  for (const x of [66, 75, 84, 118, 127, 136]) s += el(x, 172, 3.6, 3, '#FFF1DC');
  s += el(100, 132, 34, 8, P.grey[2], 'opacity=".55"');
  // 큰 귀
  s += pa('M66 46 C30 24 8 46 12 80 C16 114 44 128 68 108 Z', K.ball('grey')) + pa('M134 46 C170 24 192 46 188 80 C184 114 156 128 132 108 Z', K.ball('grey'));
  s += pa('M54 54 C34 42 22 56 24 78 C26 100 42 110 56 100 Z', K.ball('pink')) + pa('M146 54 C166 42 178 56 176 78 C174 100 158 110 144 100 Z', K.ball('pink'));
  // 머리
  s += el(100, 76, 50, 49, K.ball('grey'));
  s += gloss(77, 46, 13, 6.5);
  s += eyesG([[79, 72, 9.4], [121, 72, 9.4]]);
  s += blush(K, 66, 93, 11) + blush(K, 134, 93, 11);
  // 코: 왼쪽으로 내려와 위로 말아 올림 (입은 오른쪽 아래에 다 보이게)
  const trunk = 'M94 82 C93 98 86 112 70 112 C57 112 49 103 50 91';
  s += ln(trunk, P.grey[2], 21) + ln(trunk, P.grey[1], 18) + ln('M90 86 C88 100 81 106 71 106', P.grey[0], 6);
  s += el(50.2, 90, 7.5, 5, P.pink[1], turn(-6, 50.2, 90));
  s += smile(107, 101, 27, 18);
  return K.svg(s);
}

// 같은 몸, 색만 다름: fish(주황 몸 + 노란 지느러미), fish-red/blue/yellow(몸·지느러미 같은 계열)
function fishOf(name, body, fin) {
  const K = kit3(name);
  let s = shadow(K, 100, 176, 50);
  // 꼬리·등·배 지느러미
  s += pa('M142 108 C158 86 170 70 186 68 C194 84 186 100 176 108 C188 118 194 134 184 150 C168 148 156 132 142 116 Z', K.ball(fin));
  s += pa('M74 60 C84 34 112 28 134 40 C130 50 130 58 132 68 Z', K.ball(fin));
  s += el(90, 108, 69, 57, K.ball(body));
  // 흰 줄무늬
  s += pa('M126 62 C142 86 142 130 126 154 C120 157 116 158 111 160 C128 132 128 84 112 57 C118 58 122 60 126 62 Z', K.down('white'));
  s += pa('M98 156 C104 170 118 174 130 170 C128 160 122 152 112 150 Z', K.ball(fin));
  s += gloss(58, 72, 15, 7.5);
  s += eyesG([[50, 98, 10.5], [91, 98, 10.5]]);
  s += blush(K, 37, 122, 10) + blush(K, 105, 121, 11);
  s += smile(70, 116, 28, 18);
  // 옆 지느러미
  s += pa('M126 108 C142 104 156 114 154 126 C144 134 130 128 124 118 Z', K.ball(fin));
  // 거품
  const bub = (x, y, r) => el(x, y, r, r, K.ball('glass'), 'stroke="#B5DAF7" stroke-width="1.6"') + el(x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.28, '#FFFFFF');
  s += bub(24, 62, 9) + bub(38, 38, 6);
  return K.svg(s);
}

const fish = () => fishOf('fish', 'orange', 'yellow');
const fishRed = () => fishOf('fishred', 'red', 'red');
const fishBlue = () => fishOf('fishblue', 'blue', 'blue');
const fishYellow = () => fishOf('fishyellow', 'lemon', 'lemon');

// 사자 머리 (가운데 = (100, 78), 갈기 포함 반지름 약 70). sleep=true: 감은 눈 (lion-sleep, pics11)
export function lionHead(K, sleep = false) {
  // 갈기: 둥근 뭉치 고리
  const hx = 100, hy = 78;
  let m = '', s = '';
  for (let i = 0; i < 12; i++) { const a = (i * 30 - 90) * Math.PI / 180; m += el(hx + Math.cos(a) * 52, hy + Math.sin(a) * 50, 19, 19, K.ball('orange')); }
  s += m + el(hx, hy, 60, 58, P.orange[1]);
  // 귀 + 얼굴
  s += el(62, 38, 15, 15, K.ball('yellow')) + el(138, 38, 15, 15, K.ball('yellow'));
  s += el(63, 39, 7.5, 7.5, K.ball('pink')) + el(137, 39, 7.5, 7.5, K.ball('pink'));
  s += el(hx, hy + 3, 49, 45, K.ball('yellow'));
  s += el(hx, hy + 22, 27, 20, K.ball('cream'));
  s += gloss(78, 52, 12, 6);
  s += sleep ? closedEyes([[79, 73, 9.4], [121, 73, 9.4]]) : eyesG([[79, 72, 9.4], [121, 72, 9.4]]);
  s += pa('M91 85 Q100 81 109 85 Q105 95 100 95 Q95 95 91 85 Z', P.brown[2]) + el(96.5, 85.8, 3, 1.6, '#FFFFFF', 'opacity=".7"');
  s += (sleep ? snore(100, 103) : smile(100, 101, 23, 15));
  s += blush(K, 65, 94, 11) + blush(K, 135, 94, 11);
  return s;
}

function lion() {
  const K = kit3('lion');
  let s = shadow(K, 102, 176, 66);
  // 꼬리 (끝 솜뭉치)
  s += ln('M130 164 C162 172 180 156 175 134', P.yellow[2], 10);
  s += pa('M174 140 C160 132 162 116 176 104 C178 114 188 116 188 128 C188 136 182 142 174 140 Z', K.ball('brown'));
  s += pa('M70 130 C60 144 56 172 76 174 L128 174 C146 172 142 144 134 130 Z', K.ball('yellow'));
  s += el(101, 152, 20, 21, K.ball('cream'));
  s += el(66, 167, 18, 10, K.ball('yellow')) + el(136, 167, 18, 10, K.ball('yellow'));
  s += rc(79, 140, 19, 36, 9.5, K.ball('yellow')) + rc(105, 140, 19, 36, 9.5, K.ball('yellow'));
  s += el(88.5, 170, 12, 7.5, K.ball('cream')) + el(114.5, 170, 12, 7.5, K.ball('cream'));
  s += lionHead(K);
  return K.svg(s);
}

function crab() {
  const K = kit3('crab');
  let s = shadow(K, 100, 176, 76);
  // 다리 3쌍
  const leg = d => ln(d, P.red[2], 11) + ln(d, P.red[1], 7);
  s += leg('M58 134 Q34 132 24 154') + leg('M64 148 Q46 152 42 171') + leg('M80 156 Q70 164 71 172');
  s += leg('M142 134 Q166 132 176 154') + leg('M136 148 Q154 152 158 171') + leg('M120 156 Q130 164 129 172');
  // 집게 팔 + 집게
  s += ln('M58 122 Q38 112 36 88', P.red[2], 14) + ln('M142 122 Q162 112 164 88', P.red[2], 14);
  const claw = pa('M-6 26 C-28 22 -34 -8 -16 -26 C-12 -16 -8 -8 -2 -4 C0 -16 6 -26 14 -30 C30 -14 28 18 8 26 C4 28 -1 28 -6 26 Z', K.ball('red')) + gloss(10, -10, 7, 3.5, -55);
  s += at(36, 68, 1, claw) + `<g transform="translate(164 68) scale(-1 1)">${claw}</g>`;
  // 눈자루 혹 + 몸
  s += el(77, 92, 20, 23, K.ball('red')) + el(123, 92, 20, 23, K.ball('red'));
  s += el(100, 128, 60, 40, K.ball('red'));
  s += gloss(66, 112, 12, 6, -28);
  s += el(77, 90, 15, 16.5, K.ball('white')) + el(123, 90, 15, 16.5, K.ball('white'));
  s += eyesG([[78, 92, 9.6], [122, 92, 9.6]]);
  s += blush(K, 62, 134, 11) + blush(K, 138, 134, 11);
  s += smile(100, 128, 34, 21);
  return K.svg(s);
}

function turtle() {
  const K = kit3('turtle');
  const skin = K.rad('skin', [[0, '#B9EC8C'], [0.75, '#B9EC8C'], [1, '#86D45F']]);
  const shell = K.lin('shell', [[0, '#86D45F'], [0.45, '#55B047'], [1, '#3F9440']]);
  let s = shadow(K, 104, 176, 78);
  s += pa('M168 146 C180 146 188 152 190 158 C180 162 172 160 164 156 Z', skin);
  s += el(152, 163, 17, 13, skin) + el(100, 164, 16, 12, skin);
  // 등딱지
  s += pa('M62 146 C62 98 90 68 126 68 C162 68 186 104 184 146 Z', shell);
  s += pa('M106 88 L134 84 L148 104 L134 124 L108 124 L96 106 Z', K.ball('green'), 'stroke="#B9EC8C" stroke-width="2.5" stroke-linejoin="round"');
  s += el(167, 122, 10, 15, K.ball('green'), turn(-22, 167, 122)) + el(152, 138, 13, 8, K.ball('green')) + el(116, 140, 16, 8, K.ball('green'));
  s += gloss(98, 86, 13, 6, -42);
  s += rc(58, 140, 130, 18, 9, K.down('yellow')) + rc(72, 143.5, 92, 3.5, 1.8, '#FFFFFF', 'opacity=".55"');
  // 앞발
  s += el(126, 166, 17, 11, skin) + el(76, 165, 17, 11.5, skin);
  // 머리
  s += el(60, 112, 45, 42, skin);
  s += gloss(40, 87, 11, 5.5);
  s += eyesG([[41, 106, 9.2], [77, 106, 9]]);
  s += blush(K, 29, 126, 9.5) + blush(K, 90, 125, 10);
  s += smile(59, 123, 26, 16);
  return K.svg(s);
}

function octopus() {
  const K = kit3('octopus');
  const skin = K.rad('skin', [[0, '#FFAFC0'], [0.6, '#FF93AC'], [1, '#F0758F']]);
  let s = shadow(K, 100, 176, 74);
  const arm = d => ln(d, '#F0859E', 21) + ln(d, '#FF97AE', 17);
  // 뒤 다리 4, 앞 다리 4
  s += arm('M70 118 C46 126 26 124 22 106') + arm('M130 118 C154 126 174 124 178 106');
  s += arm('M84 130 C80 150 70 160 52 164') + arm('M116 130 C120 150 130 160 148 164');
  s += arm('M72 126 C56 146 40 156 28 148') + arm('M128 126 C144 146 160 156 172 148');
  s += arm('M94 134 C96 152 94 164 80 165') + arm('M108 134 C106 152 110 164 124 165');
  for (const [x, y] of [[52, 164], [148, 164], [80, 165], [124, 165], [28, 147], [172, 147]]) s += el(x, y, 4, 3.4, '#FFD3DC');
  s += el(100, 82, 62, 58, skin);
  s += gloss(70, 48, 15, 7.5);
  s += el(128, 40, 7, 5, '#FFD3DC', turn(30, 128, 40)) + el(142, 55, 4, 3.4, '#FFD3DC');
  s += eyesG([[77, 86, 11], [123, 86, 11]]);
  s += blush(K, 60, 108, 12) + blush(K, 140, 108, 12);
  s += smile(100, 103, 30, 21);
  return K.svg(s);
}

function whale() {
  const K = kit3('whale');
  let s = shadow(K, 98, 176, 76);
  // 물 뿜기
  const drop = (x, y, a, k = 1) => pa(`M${x} ${y - 11 * k} C${x + 4 * k} ${y - 4 * k} ${x + 7 * k} ${y} ${x + 7 * k} ${y + 4 * k} C${x + 7 * k} ${y + 13 * k} ${x - 7 * k} ${y + 13 * k} ${x - 7 * k} ${y + 4 * k} C${x - 7 * k} ${y} ${x - 4 * k} ${y - 4 * k} ${x} ${y - 11 * k} Z`, K.ball('blue'), turn(a, x, y));
  s += ln('M92 66 L92 42', P.blue[0], 8) + drop(92, 24, 0, 1.15) + drop(68, 36, -48) + drop(116, 36, 48);
  // 꼬리
  s += pa('M146 118 C160 110 168 96 166 84 C154 82 146 72 148 60 C160 60 170 66 173 74 C176 64 184 58 196 58 C198 72 190 84 180 86 C184 112 174 136 154 148 Z', K.ball('blue'));
  const body = 'M18 118 C18 82 50 60 94 60 C138 60 166 86 166 118 C166 152 134 174 92 174 C48 174 18 154 18 118 Z';
  s += pa(body, K.ball('blue'));
  // 흰 배
  s += pa('M22 134 C42 142 62 146 92 146 C124 146 148 140 163 132 C154 158 126 174 92 174 C56 174 30 160 22 134 Z', K.down('white'));
  s += ln('M58 158 C74 163 108 163 126 157 M70 167 C82 170 102 170 114 167', P.white[2], 3);
  s += gloss(44, 84, 16, 8);
  s += eyesG([[50, 108, 10.5], [101, 108, 10.5]]);
  s += blush(K, 35, 130, 11) + blush(K, 118, 129, 11.5);
  s += smile(75, 122, 32, 21);
  // 지느러미
  s += pa('M128 128 C146 128 158 142 156 156 C142 158 128 148 122 136 Z', K.ball('blue'));
  return K.svg(s);
}

export const PICS5 = { bear, bird, chick, crab, duck, elephant, fish, 'fish-red': fishRed, 'fish-blue': fishBlue, 'fish-yellow': fishYellow, lion, octopus, turtle, whale };
