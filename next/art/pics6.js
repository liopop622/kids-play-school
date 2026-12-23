// next/art/pics6.js — 아트 v3: 탈것·물건·자연 (같은 id의 이전 그림을 덮어씀). 규칙: production/art/STYLE.md
// 탈것만 얼굴(왼쪽 옆면, 오른쪽 앞유리 얼굴). 물건·자연은 얼굴 없이 윤기·볼륨만.
// 가림 그림(bush rock wave box tree)은 윗선이 y 60~80 (상자 위에서 30~40%).
import { kit3, P, el, rc, pa, ln, turn, gloss, shadow, eyesG, blush, smile } from './kit3.js';

const W = '#FFFFFF';
const EDGE = 'stroke="#D9D3F0" stroke-width="1.4"'; // 흰 물체만
const f1 = v => Math.round(v * 10) / 10;

// ---------------- 탈것 공통 ----------------
const wheel = (K, x, y, r) => `<g class="wheel">` + el(x, y, r, r, K.ball('tyre')) + el(x + 1, y, r * 0.52, r * 0.52, K.ball('yellow')) +
  el(x - r * 0.1, y - r * 0.18, r * 0.15, r * 0.11, W, 'opacity=".8"') + `</g>`;
const lamp = (K, x, y, r = 10) => el(x, y, r, r, K.ball('yellow')) + el(x, y, r * 0.7, r * 0.7, K.ball('white')) + el(x - r * 0.22, y - r * 0.28, r * 0.25, r * 0.18, W);
const bumper = (K, x, y, w, h = 15) => rc(x, y, w, h, h / 2, K.down('dark')) + rc(x + 9, y + 3, w - 30, 3.4, 1.7, W, 'opacity=".35"');
const pane = (K, x, y, w, h, rx = 9) => rc(x, y, w, h, rx, K.down('glass')) + ln(`M${x + w * 0.2} ${y + h * 0.55} Q${x + w * 0.22} ${y + h * 0.2} ${x + w * 0.55} ${y + h * 0.16}`, W, 3.4, 'opacity=".9"');
// 앞유리 얼굴: 유리판 + 눈썹·눈·볼·열린 입. (cx, cy)=유리 가운데, w×h=유리 크기
function face(K, cx, cy, w, h, rim = '#DA3440', rx = 16) {
  const x = cx - w / 2, y = cy - h / 2;
  const er = Math.min(w * 0.13, h * 0.16), ex = w * 0.25, ey = cy - h * 0.1;
  let s = rc(x, y, w, h, rx, K.down('glass'), `stroke="${rim}" stroke-width="3" stroke-opacity=".45"`);
  s += gloss(x + w * 0.17, y + h * 0.13, w * 0.1, h * 0.055, -36, 0.95);
  const br = (sx) => ln(`M${f1(cx + sx * ex - er * 0.8)} ${f1(ey - er * 1.55)} Q${f1(cx + sx * ex)} ${f1(ey - er * 2.05)} ${f1(cx + sx * ex + er * 0.8)} ${f1(ey - er * 1.55)}`, '#4B6FB8', 2.6);
  s += br(-1) + br(1);
  s += eyesG([[cx - ex, ey, er], [cx + ex, ey, er * 0.96]]);
  s += blush(K, x + w * 0.16, cy + h * 0.18, er * 1.05) + blush(K, x + w * 0.84, cy + h * 0.18, er * 0.98);
  s += smile(cx, cy + h * 0.11, w * 0.34, h * 0.24);
  return s;
}

// ---------------- 탈것 ----------------
// 파란 버스: 시트 버스 옆모습 (긴 옆면 + 오른쪽 앞유리 얼굴). 탄 친구 칸(버스 뒤 지붕 위)은 BUSBLUE_WINDOWS
const BB_WIN = [[21, 72, 27, 34], [53, 72, 27, 34], [85, 72, 27, 34]];
function busOf(name, c, tail) {
  const K = kit3(name);
  let s = shadow(K, 100, 175, 94, 9);
  s += el(182, 160, 10, 15, K.ball('tyre'));
  // 지붕 돌출
  s += rc(48, 40, 62, 18, 8, K.down(c)) + rc(58, 43, 40, 4, 2, W, 'opacity=".55"');
  s += pa('M10 80 C10 62 22 52 42 52 L150 52 C176 52 190 68 191 92 L192 142 C192 156 184 162 172 162 L24 162 C14 162 10 154 10 142 Z', K.down(c));
  s += rc(10, 114, 112, 9, 3, W, 'opacity=".95"') + rc(10, 128, 112, 4, 2, P.dark[2], 'opacity=".75"');
  for (const [x, y, w, h] of BB_WIN) s += rc(x - 2, y - 2, w + 4, h + 4, 10, P[c][2], 'opacity=".45"') + pane(K, x, y, w, h, 8);
  s += ln('M118 64 L118 150', P[c][2], 3, 'opacity=".6"');
  s += face(K, 154, 92, 62, 56, P[c][2]);
  s += gloss(36, 61, 16, 4.5, -6, 0.8);
  s += rc(11, 138, 8, 13, 4, K.ball(tail));
  s += rc(4, 82, 9, 22, 4.5, K.down('dark')) + rc(190, 84, 9, 24, 4.5, K.down('dark'));
  s += lamp(K, 133, 138) + lamp(K, 178, 138);
  s += bumper(K, 118, 150, 78) ;
  s += wheel(K, 45, 156, 20) + wheel(K, 102, 156, 20);
  return K.svg(s);
}
const busBlue = () => busOf('p6busblue', 'blue', 'red');
const busRed = () => busOf('p6busred', 'red', 'yellow');

// 탄 친구: 버스 뒤에서 지붕 위로 고개를 내밀어요. 지붕선(몸 y52, 돌출부 y40)보다 칸 위쪽 60%가 위로.
export const BUSBLUE_WINDOWS = [[8, 18], [50, 4], [106, 16]].map(([x, y]) => ({ x: x / 200, y: y / 200, w: 0.3, h: 0.3 }));

function firetruck() {
  const K = kit3('p6fire');
  let s = shadow(K, 100, 175, 94, 9);
  s += rc(10, 92, 112, 64, 16, K.down('red'));
  for (const x of [20, 68]) s += rc(x, 102, 42, 32, 8, K.down('white')) + [111, 119, 127].map(y => rc(x + 7, y, 28, 3, 1.5, P.white[2])).join('');
  s += rc(10, 140, 112, 6, 3, K.down('yellow'));
  // 사다리 (굵은 노랑, 비스듬히)
  let lad = rc(12, 66, 118, 8, 4, K.down('yellow')) + rc(12, 86, 118, 8, 4, K.down('yellow'));
  for (let i = 0; i < 6; i++) lad += rc(24 + i * 18, 71, 7, 18, 3, K.down('yellow'));
  s += rc(26, 80, 8, 18, 4, K.down('dark')) + rc(96, 76, 8, 22, 4, K.down('dark'));
  s += `<g ${turn(-7, 70, 80)}>${lad}</g>`;
  s += el(150, 50, 12, 11, K.ball('blue')) + el(146, 46, 3.5, 2.6, W);
  s += pa('M114 76 C114 62 122 54 136 54 L164 54 C182 54 191 68 192 90 L193 144 C193 154 186 160 176 160 L124 160 C118 160 114 154 114 146 Z', K.down('red'));
  s += face(K, 154, 93, 62, 54);
  s += gloss(130, 61, 9, 3.6, -20, 0.8);
  s += lamp(K, 130, 137) + lamp(K, 180, 137);
  s += bumper(K, 114, 148, 82);
  s += wheel(K, 40, 156, 20) + wheel(K, 90, 156, 20);
  return K.svg(s);
}

// cargo: 짐칸에 실을 것 (pics10 truck-fruit). 없으면 상자 두 개
function truck(cargo) {
  const K = kit3(cargo ? 'p6truckc' : 'p6truck');
  let s = shadow(K, 100, 175, 94, 9);
  const crate = (x, y, w, h, k) => rc(x, y, w, h, 9, K.down(k)) + rc(x + w / 2 - 5, y, 10, h, 2, W, 'opacity=".45"') + gloss(x + 10, y + 9, 6, 3, -32, 0.85);
  s += cargo || crate(18, 68, 44, 50, 'red') + crate(64, 82, 40, 36, 'green');
  s += rc(10, 104, 108, 50, 14, K.down('yellow')) + rc(10, 104, 108, 11, 5.5, K.ball('yellow'));
  s += [36, 62, 88].map(x => rc(x, 122, 6, 24, 3, P.yellow[2], 'opacity=".55"')).join('');
  s += rc(11, 130, 7, 13, 3.5, K.ball('red'));
  s += pa('M112 78 C112 62 122 54 138 54 L162 54 C182 54 190 70 191 92 L193 144 C193 154 186 160 176 160 L122 160 C116 160 112 154 112 146 Z', K.down('blue'));
  s += face(K, 152, 93, 64, 54, P.blue[2]);
  s += rc(140, 45, 24, 13, 6, K.ball('orange')) + el(146, 49, 4, 2.4, W);
  s += gloss(127, 61, 8, 3.5, -22, 0.85);
  s += lamp(K, 128, 137) + lamp(K, 179, 137);
  s += bumper(K, 112, 148, 84);
  s += wheel(K, 40, 156, 20) + wheel(K, 90, 156, 20);
  return K.svg(s);
}

// 기차: 얼굴은 앞으로 나온 운전실 앞유리 (보일러 앞판 얼굴은 기존 캐릭터를 닮아서 안 씀)
function train() {
  const K = kit3('p6train');
  let s = shadow(K, 100, 175, 94, 9);
  s += rc(10, 142, 170, 18, 8, K.down('dark'));
  // 굴뚝·김
  s += rc(32, 62, 22, 34, 7, K.down('dark')) + rc(27, 56, 32, 13, 6.5, K.ball('yellow'));
  s += el(36, 40, 12, 11, K.ball('white'), EDGE) + el(56, 28, 16, 14, K.ball('white'), EDGE) + el(81, 19, 18, 15, K.ball('white'), EDGE);
  s += el(85, 90, 16, 13, K.ball('yellow'));
  // 보일러
  s += rc(10, 90, 112, 60, 28, K.down('green'));
  s += rc(46, 90, 8, 60, 3, K.down('yellow')) + rc(86, 90, 8, 60, 3, K.down('yellow'));
  s += gloss(28, 103, 11, 5, -20, 0.85);
  // 운전실
  s += pa('M112 66 L188 66 L188 150 C188 156 182 160 176 160 L124 160 C116 160 112 156 112 148 Z', K.down('red'));
  s += rc(104, 52, 92, 20, 10, K.down('yellow')) + gloss(122, 59, 11, 3.6, -8, 0.85);
  s += face(K, 150, 104, 62, 54);
  s += lamp(K, 176, 143, 9);
  s += wheel(K, 34, 160, 16) + wheel(K, 74, 160, 16) + wheel(K, 140, 156, 20);
  return K.svg(s);
}

function airplane() {
  const K = kit3('p6plane');
  let s = shadow(K, 106, 175, 66, 7);
  // 먼 날개, 꼬리
  s += pa('M82 84 C74 60 62 40 74 34 C90 34 112 62 122 82 Z', K.down('yellow'));
  s += pa('M22 100 C10 76 8 50 20 46 C34 44 50 74 62 90 Z', K.down('red'));
  // 몸통
  s += pa('M14 100 C16 90 30 86 52 82 C76 72 104 66 134 66 C174 66 194 86 194 108 C194 132 170 146 132 146 C92 146 44 132 22 116 C16 112 14 106 14 100 Z', K.ball('blue'));
  s += pa('M24 117 C52 126 90 126 120 130 C140 134 160 140 172 137 C160 144 146 146 132 146 C94 146 48 134 24 117 Z', W, 'opacity=".9"');
  s += pa('M20 108 C8 108 6 120 14 122 C26 124 40 120 46 114 Z', K.down('red'));
  s += [58, 84].map(x => el(x, 100, 11, 11, W) + el(x, 100, 8, 8, K.down('glass')) + el(x - 2.5, 97, 2.6, 2, W)).join('');
  s += face(K, 147, 100, 64, 52, P.blue[2], 24);
  s += gloss(112, 73, 16, 4, -12, 0.8);
  // 가까운 날개
  s += pa('M66 114 C80 108 108 112 112 122 C106 140 80 166 62 168 C50 168 48 160 54 148 Z', K.down('yellow'));
  s += gloss(72, 133, 10, 3.6, -52, 0.85);
  return K.svg(s);
}

function rocket() {
  const K = kit3('p6rocket');
  let s = shadow(K, 100, 175, 54, 7);
  s += pa('M80 150 C80 162 90 164 100 178 C110 164 120 162 120 150 Z', K.down('orange')) + pa('M90 154 C90 162 96 164 100 171 C104 164 110 162 110 154 Z', P.yellow[0]);
  s += pa('M68 100 C44 110 34 140 40 168 C52 156 66 150 78 148 Z', K.down('red'));
  s += pa('M132 100 C156 110 166 140 160 168 C148 156 134 150 122 148 Z', K.down('red'));
  s += rc(78, 142, 44, 15, 7, K.down('dark'));
  const body = 'M100 8 C136 32 148 72 144 112 C142 134 134 146 126 150 L74 150 C66 146 58 134 56 112 C52 72 64 32 100 8 Z';
  s += pa(body, K.ball('white'), EDGE);
  s += pa('M100 8 C118 20 130 36 137 52 C114 44 86 44 63 52 C70 36 82 20 100 8 Z', K.ball('red'));
  s += rc(72, 137, 56, 10, 5, K.down('blue'));
  s += el(100, 95, 40, 40, K.ball('yellow')) + face(K, 100, 95, 66, 66, P.blue[2], 33);
  s += gloss(82, 28, 10, 4.5, -52, 0.85);
  return K.svg(s);
}

// rider: 갑판에 탄 친구 (선체 뒤에 그려져 몸 아래가 가려짐, pics10 boat-duck)
function boat(rider = '') {
  const K = kit3('p6boat');
  let s = shadow(K, 100, 175, 90, 8);
  // 돛대 + 돛
  s += rc(58, 22, 8, 104, 4, K.down('brown'));
  s += pa('M66 30 C90 44 100 76 98 110 L66 112 Z', K.down('yellow')) + pa('M58 36 C40 54 26 82 20 112 L58 112 Z', K.down('white'), EDGE);
  s += pa('M66 22 L90 27 L66 38 Z', K.down('red'));
  s += gloss(76, 52, 5, 9, -26, 0.8);
  // 선실 = 얼굴
  s += rc(104, 58, 72, 72, 24, K.down('blue')) + face(K, 141, 93, 58, 52, P.blue[2]) + gloss(118, 64, 8, 3, -18, 0.85);
  s += rider;
  // 선체
  s += pa('M12 120 C12 114 18 112 26 114 L178 120 C190 120 194 126 190 134 C180 154 166 166 150 168 L56 168 C36 166 18 146 12 120 Z', K.down('red'));
  s += pa('M16 128 C60 134 130 136 192 130 L188 140 C130 148 62 146 22 139 Z', W, 'opacity=".95"');
  s += gloss(38, 122, 12, 3, 6, 0.85);
  s += [66, 96, 126].map(x => el(x, 155, 6.5, 6.5, K.ball('yellow')) + el(x - 1.5, 153, 2, 1.6, W)).join('');
  s += pa('M10 166 C22 154 38 156 46 166 C58 154 78 154 88 166 C100 154 120 154 130 166 C142 154 160 154 170 166 C178 158 188 158 192 166 C190 178 176 178 160 178 L40 178 C22 178 10 176 10 166 Z', K.down('blue'));
  s += ln('M24 164 Q32 159 38 163 M66 163 Q74 159 80 164 M108 163 Q116 159 122 164 M150 163 Q158 159 164 164', W, 3.4, 'opacity=".85"');
  return K.svg(s);
}

// ---------------- 먹을 것·물건 ----------------
function apple() {
  const K = kit3('p6apple');
  let s = shadow(K, 100, 175, 58);
  s += pa('M100 58 C122 38 172 48 172 100 C172 144 144 176 120 176 C110 176 106 171 100 171 C94 171 90 176 80 176 C56 176 28 144 28 100 C28 48 78 38 100 58 Z', K.ball('red'));
  s += el(100, 58, 15, 5.5, P.red[2], 'opacity=".55"');
  s += ln('M99 58 C98 46 101 36 108 28', K.down('brown'), 9);
  s += pa('M105 42 C114 20 140 18 156 28 C146 48 122 54 105 42 Z', K.ball('green')) + ln('M110 41 Q128 34 146 30', P.green[2], 2.4);
  s += gloss(60, 80, 18, 10, -40, 0.75);
  return K.svg(s);
}

function banana() {
  const K = kit3('p6banana');
  let s = shadow(K, 104, 175, 74);
  s += pa('M46 58 C60 56 68 62 68 72 C74 112 108 138 166 128 C182 126 188 136 180 146 C160 172 118 180 84 166 C48 150 32 114 38 76 C40 66 42 60 46 58 Z', K.ball('yellow'));
  s += ln('M62 88 C70 126 108 152 164 138', P.yellow[2], 4, 'opacity=".5"');
  s += pa('M43 62 C38 52 38 40 44 36 C52 34 60 36 60 42 C58 48 60 56 66 64 C58 58 50 58 43 62 Z', K.down('green'));
  s += el(177, 137, 7, 9, K.ball('brown'), turn(35, 177, 137));
  s += gloss(52, 102, 6, 17, -20, 0.85);
  return K.svg(s);
}

// 딸기 (원점 = 몸 가운데, 반지름 약 56). strawberry와 cake-full이 같은 것을 씀
export function berry(K) {
  let s = pa('M0 -40 C38 -46 60 -26 56 2 C52 32 24 58 0 58 C-24 58 -52 32 -56 2 C-60 -26 -38 -46 0 -40 Z', K.ball('red'));
  [[-32, -12], [-10, -6], [14, -8], [36, -14], [-40, 10], [-20, 16], [4, 14], [28, 12], [-24, 34], [0, 36], [22, 32], [2, 50]].forEach(([x, y]) => { s += el(x, y, 3, 4.4, P.yellow[0]); });
  s += pa('M0 -46 C10 -54 30 -50 40 -40 C30 -36 22 -36 16 -34 C20 -28 20 -22 18 -18 C10 -22 4 -28 0 -32 C-4 -28 -10 -22 -18 -18 C-20 -22 -20 -28 -16 -34 C-22 -36 -30 -36 -40 -40 C-30 -50 -10 -54 0 -46 Z', K.ball('green'));
  s += ln('M0 -44 C0 -54 3 -60 9 -64', P.green[2], 8);
  s += gloss(-32, -20, 12, 7, -40, 0.75);
  return s;
}
function strawberry() {
  const K = kit3('p6straw');
  return K.svg(shadow(K, 100, 175, 48) + `<g transform="translate(100 110) scale(1.12)">${berry(K)}</g>`);
}

// 딸기 없는 케이크 몸 (pics8 cake-ten 도 씀)
export function cakeBody(K) {
  let s = shadow(K, 100, 175, 94, 10);
  s += el(100, 162, 92, 16, K.down('blue'));
  s += pa('M18 112 L18 148 C18 178 182 178 182 148 L182 112 Z', K.down('cream'));
  s += pa('M18 112 L18 132 C18 144 30 144 33 136 C36 130 46 132 46 142 C48 156 64 156 66 144 C68 136 80 138 82 148 C84 160 100 162 102 148 C104 140 118 140 120 150 C124 162 138 158 138 146 C140 136 154 136 156 144 C160 152 170 148 170 138 C172 130 182 134 182 128 L182 112 Z', K.down('pink'));
  s += el(100, 112, 82, 32, K.ball('cream'));
  s += gloss(36, 106, 13, 4.5, -18, 0.95);
  return s;
}
function cakeBase(full) {
  const K = kit3(full ? 'p6cakefull' : 'p6cake');
  let s = cakeBody(K);
  // 딸기 자리 4곳
  const spots = [[43, 110], [80, 124], [120, 124], [157, 110]];
  for (const [x, y] of spots) {
    if (full) s += el(x, y + 4, 16, 5, P.pink[2], 'opacity=".5"') + `<g transform="translate(${x} ${y - 17}) scale(.3)">${berry(K)}</g>`;
    else s += el(x, y, 14, 7, K.ball('pink')) + el(x, y - 1, 7, 3, W, 'opacity=".7"');
  }
  // 초 하나
  s += rc(95, 62, 10, 38, 5, K.down('blue')) + ln('M97 72 L103 68 M97 84 L103 80', W, 3) +
    pa('M100 36 C112 50 110 62 100 62 C90 62 88 50 100 36 Z', K.ball('yellow')) + el(100, 55, 3.5, 5, P.orange[1]);
  return K.svg(s);
}
const cake = () => cakeBase(false);
const cakeFull = () => cakeBase(true);

function cookie() {
  const K = kit3('p6cookie');
  let s = shadow(K, 100, 175, 70, 8);
  s += el(100, 112, 72, 63, K.down('brown'));
  s += el(100, 103, 72, 63, K.ball('orange'));
  [[68, 80, 11], [112, 68, 10], [138, 100, 11], [100, 106, 9], [62, 120, 9], [116, 140, 11], [82, 144, 7], [152, 128, 6]].forEach(([x, y, r]) => {
    s += el(x + 1, y + 2.5, r * 1.1, r, P.orange[2]) + el(x, y, r, r * 0.9, K.ball('brown')) + el(x - r * 0.3, y - r * 0.35, r * 0.25, r * 0.18, W, 'opacity=".6"');
  });
  s += gloss(56, 70, 14, 7, -38, 0.75);
  return K.svg(s);
}

function ball() {
  const K = kit3('p6ball');
  let s = shadow(K, 100, 175, 60);
  s += el(100, 108, 68, 68, K.ball('white'), EDGE);
  s += pa('M100 108 C84 84 82 58 94 41 C62 44 37 68 33 96 C54 86 82 90 100 108 Z', K.ball('red'));
  s += pa('M100 108 C116 84 142 74 163 82 C152 56 128 40 100 40 C116 58 116 86 100 108 Z', K.ball('yellow'));
  s += pa('M100 108 C128 108 150 124 156 148 C172 128 172 102 165 87 C150 108 124 116 100 108 Z', K.ball('blue'));
  s += pa('M100 108 C106 132 96 158 76 170 C104 182 136 172 153 152 C126 152 106 134 100 108 Z', K.ball('green'));
  s += pa('M100 108 C80 126 54 132 33 120 C36 142 52 162 71 169 C68 144 80 120 100 108 Z', K.ball('orange'));
  s += el(100, 108, 14, 14, K.ball('white'), EDGE);
  s += gloss(66, 70, 18, 10, -40, 0.85);
  return K.svg(s);
}

function balloon() {
  const K = kit3('p6balloon');
  let s = shadow(K, 104, 175, 34);
  s += ln('M100 138 C86 150 118 158 102 174', P.dark[0], 3);
  s += pa('M100 10 C140 10 164 38 164 72 C164 108 130 132 100 134 C70 132 36 108 36 72 C36 38 60 10 100 10 Z', K.ball('red'));
  s += pa('M100 130 C106 134 112 144 108 146 L92 146 C88 144 94 134 100 130 Z', K.down('red'));
  s += gloss(68, 42, 12, 22, 30, 0.8);
  return K.svg(s);
}

// 우산: 빨강·노랑 칸 우산, 파란 갈고리 손잡이
function umbrella() {
  const K = kit3('p6umbrella');
  let s = shadow(K, 104, 178, 40);
  s += ln('M100 24 L100 156 C100 178 130 178 130 156', K.down('blue'), 10) + rc(96, 8, 8, 20, 4, K.down('blue'));
  s += pa('M12 100 C14 48 54 20 100 20 C146 20 186 48 188 100 C176 88 158 88 146 100 C134 88 114 88 100 100 C86 88 66 88 54 100 C42 88 24 88 12 100 Z', K.down('red'));
  s += pa('M54 100 C58 58 76 30 100 20 C124 30 142 58 146 100 C134 88 114 88 100 100 C86 88 66 88 54 100 Z', K.down('yellow'));
  s += gloss(44, 58, 15, 7, -44, 0.85) + gloss(88, 46, 6, 12, 18, 0.7);
  return K.svg(s);
}

function basket() {
  const K = kit3('p6basket');
  let s = shadow(K, 100, 175, 82);
  s += ln('M40 106 C40 30 160 30 160 106', K.down('brown'), 15) + ln('M46 92 C52 54 78 46 96 45', P.brown[0], 4);
  s += el(78, 100, 22, 22, K.ball('red')) + gloss(68, 90, 6, 3.4, -35) + el(122, 98, 24, 22, K.ball('yellow')) + el(100, 106, 22, 18, K.ball('green'));
  s += pa('M24 106 L176 106 L162 162 C160 172 152 176 142 176 L58 176 C48 176 40 172 38 162 Z', K.down('orange'));
  s += [128, 144, 160].map((y, i) => ln(`M${34 + i * 3} ${y} L${166 - i * 3} ${y}`, P.orange[2], 4, 'opacity=".6"')).join('');
  s += [60, 80, 100, 120, 140].map(x => ln(`M${x} 118 L${100 + (x - 100) * 0.88} 172`, P.orange[0], 5, 'opacity=".75"')).join('');
  s += rc(18, 102, 164, 18, 9, K.down('orange')) + rc(30, 106, 80, 4, 2, W, 'opacity=".55"');
  return K.svg(s);
}

// 빈 바구니: basket 과 같은 자리·크기. 위가 열려 속이 보임
export function basketEmpty(inside = null, name = 'p6basket0') {
  const K = kit3(name);
  let s = shadow(K, 100, 175, 82);
  s += ln('M40 106 C40 30 160 30 160 106', K.down('brown'), 15) + ln('M46 92 C52 54 78 46 96 45', P.brown[0], 4);
  // 속: 어두운 안쪽 + 안쪽 벽 결
  s += el(100, 108, 82, 21, K.down('orange'));
  s += el(100, 109, 70, 14, K.lin('in', [[0, P.brown[2]], [1, P.brown[1]]]));
  s += [58, 79, 100, 121, 142].map(x => ln(`M${x} ${f1(99 + Math.abs(x - 100) * 0.05)} L${x} 112`, P.brown[0], 3.4, 'opacity=".55"')).join('');
  s += pa('M18 108 C36 138 164 138 182 108 L162 162 C160 172 152 176 142 176 L58 176 C48 176 40 172 38 162 Z', K.down('orange'));
  s += [144, 160].map((y, i) => ln(`M${38 + i * 3} ${y} L${162 - i * 3} ${y}`, P.orange[2], 4, 'opacity=".6"')).join('');
  s += [60, 80, 100, 120, 140].map(x => ln(`M${x} 138 L${100 + (x - 100) * 0.9} 172`, P.orange[0], 5, 'opacity=".75"')).join('');
  if (inside) s += inside(K);
  // 앞 테두리
  s += ln('M24 109 C40 136 160 136 176 109', P.orange[2], 17) + ln('M24 108 C40 134 160 134 176 108', P.orange[1], 13) + ln('M36 115 C52 126 74 128 92 128', W, 4, 'opacity=".55"');
  return K.svg(s);
}

// 별 바구니: basket-empty 와 같은 몸·자리, 안에 별 3개 (앞 테두리 뒤)
const starIn = (K, cx, cy, r, a) => {
  const pts = []; for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5 + a * Math.PI / 180, rr = i % 2 ? r * 0.55 : r; pts.push(f1(cx + Math.cos(t) * rr) + ' ' + f1(cy + Math.sin(t) * rr)); }
  const d = 'M' + pts.join(' L') + 'Z';
  return pa(d, P.yellow[2], `stroke="${P.yellow[2]}" stroke-width="10" stroke-linejoin="round"`) +
    pa(d, K.ball('yellow'), `stroke="${P.yellow[1]}" stroke-width="4" stroke-linejoin="round"`) + gloss(cx - r * 0.2, cy - r * 0.25, r * 0.2, r * 0.1, -45, 0.9);
};
const basketStar = () => basketEmpty(K => starIn(K, 55, 94, 27, -12) + starIn(K, 145, 94, 27, 12) + starIn(K, 100, 85, 31, 0), 'p6basketstar');

// cargo: 안에 담긴 것 (뒤 날개와 앞판 사이, pics10 box-cookie)
function box(cargo = '') {
  const K = kit3('p6box');
  let s = shadow(K, 100, 175, 90, 9);
  // 뒤 날개, 안쪽
  s += pa('M36 98 L48 68 C50 64 52 63 56 63 L144 63 C148 63 150 64 152 68 L164 98 Z', K.down('brown'));
  s += cargo;
  // 앞판
  s += rc(30, 92, 140, 84, 12, K.down('orange'));
  s += rc(88, 92, 24, 36, 4, P.cream[2], 'opacity=".85"');
  // 옆으로 젖힌 날개
  s += pa('M32 92 L84 92 C88 92 90 96 87 99 L72 116 C70 119 68 120 64 120 L18 120 C12 120 11 116 14 112 Z', K.down('orange'), `stroke="${P.orange[2]}" stroke-width="2"`);
  s += pa('M168 92 L116 92 C112 92 110 96 113 99 L128 116 C130 119 132 120 136 120 L182 120 C188 120 189 116 186 112 Z', K.down('orange'), `stroke="${P.orange[2]}" stroke-width="2"`);
  s += gloss(46, 134, 7, 12, 18, 0.55);
  s += ln('M132 160 L132 142 M124 150 L132 142 L140 150 M150 160 L150 142 M142 150 L150 142 L158 150', P.orange[2], 4.4);
  return K.svg(s);
}

function house() {
  const K = kit3('p6house');
  let s = shadow(K, 100, 175, 92, 9);
  s += rc(134, 40, 22, 46, 6, K.down('brown')) + rc(130, 36, 30, 12, 6, K.down('yellow'));
  s += rc(34, 88, 132, 88, 14, K.down('cream'));
  s += pa('M100 26 C106 26 110 29 115 33 L180 92 C188 100 184 108 174 108 L26 108 C16 108 12 100 20 92 L85 33 C90 29 94 26 100 26 Z', K.down('red'));
  s += gloss(64, 66, 22, 5, -42, 0.75);
  s += rc(48, 118, 40, 36, 10, K.down('yellow')) + rc(53, 123, 30, 26, 7, K.down('glass')) + ln('M68 123 L68 149 M53 136 L83 136', K.down('yellow'), 4);
  s += pa('M108 176 L108 138 C108 110 152 110 152 138 L152 176 Z', K.down('blue')) + el(141, 148, 4.5, 4.5, K.ball('yellow'));
  s += gloss(117, 131, 3.5, 8, 20, 0.7);
  return K.svg(s);
}

function star() {
  const K = kit3('p6star');
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 40 : 76; pts.push([100 + Math.cos(a) * rr, 100 + Math.sin(a) * rr]); }
  const d = 'M' + pts.map(p => p.map(f1).join(' ')).join(' L') + 'Z';
  // 둥근 꼭짓점: 같은 색 굵은 둥근 선 (userSpaceOnUse로 몸과 색이 이어짐)
  const g = K.lin('g', [[0, P.yellow[0]], [0.5, P.yellow[1]], [1, P.yellow[2]]], 0.3, 1);
  const body = (fill) => `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="18" stroke-linejoin="round"/>`;
  let s = shadow(K, 100, 175, 52);
  s += `<g transform="translate(2 5)">${body(P.yellow[2])}</g>` + body(P.yellow[1]);
  s += `<path d="${d}" fill="${g}" stroke="${P.yellow[1]}" stroke-width="8" stroke-linejoin="round"/>`;
  s += el(100, 100, 40, 38, K.rad('c', [[0, P.yellow[0], 1], [1, P.yellow[0], 0]]));
  s += gloss(82, 74, 16, 7, -52, 0.85);
  return K.svg(s);
}

// ---------------- 자연 ----------------
const leafBall = (K, x, y, rx, ry, k = 'green') => el(x, y, rx, ry, K.ball(k));
const flower = (K, x, y, k) => [0, 72, 144, 216, 288].map(a => el(x + Math.cos(a * Math.PI / 180) * 6, y + Math.sin(a * Math.PI / 180) * 6, 5.6, 5.6, K.ball(k), k === 'white' ? EDGE : '')).join('') + el(x, y, 3.6, 3.6, K.ball('yellow'));

function bush() {
  const K = kit3('p6bush');
  let s = shadow(K, 100, 175, 96, 9);
  s += leafBall(K, 52, 122, 36, 34) + leafBall(K, 100, 106, 44, 42) + leafBall(K, 150, 120, 36, 34);
  s += leafBall(K, 36, 146, 30, 28) + leafBall(K, 74, 134, 38, 34) + leafBall(K, 126, 132, 40, 35) + leafBall(K, 165, 148, 29, 27);
  s += rc(18, 140, 164, 36, 18, K.down('green'));
  s += leafBall(K, 62, 154, 30, 21) + leafBall(K, 138, 155, 32, 20);
  s += gloss(82, 82, 17, 8, -28) + gloss(34, 110, 10, 5, -32, 0.6) + gloss(136, 102, 10, 5, -28, 0.6);
  s += flower(K, 100, 138, 'pink') + flower(K, 156, 132, 'white') + flower(K, 46, 150, 'yellow');
  return K.svg(s);
}

function rock() {
  const K = kit3('p6rock');
  let s = shadow(K, 100, 175, 94, 9);
  s += pa('M112 172 C106 140 128 100 156 102 C184 106 196 142 188 166 C184 178 120 178 112 172 Z', K.ball('grey'));
  s += pa('M16 166 C8 128 40 66 92 66 C140 66 162 118 154 166 C150 180 20 180 16 166 Z', K.ball('grey'));
  s += gloss(56, 92, 20, 9, -36, 0.7) + gloss(150, 118, 9, 4.5, -30, 0.55);
  s += el(70, 144, 10, 6, P.grey[2], 'opacity=".45"') + el(118, 118, 7, 4.5, P.grey[2], 'opacity=".4"');
  s += pa('M10 176 C14 160 24 158 28 170 C32 154 44 156 46 172 C54 164 62 168 64 176 Z', K.down('green')) + pa('M140 176 C142 164 152 160 156 170 C160 156 174 158 174 172 C180 164 188 168 190 176 Z', K.down('green'));
  return K.svg(s);
}

// 가림 파도: 말려 넘어가는 둥근 물마루 3개(윗선 y≈68) + 흰 거품. 아래와 양옆은 투명하게 옅어져 배경 물과 이어짐
function wave() {
  const K = kit3('p6wave');
  const fade = (tag, top, mid) => K.lin(tag, [[0, top], [0.42, mid], [0.62, mid, 0.96], [1, mid, 0]]);
  const foam = (d, dots, w = 10) => ln(d, W, w) + dots.map(([x, y, r]) => el(x, y, r, r, W)).join('');
  // 뒤 큰 물마루 (오른쪽으로 말림)
  let s = pa('M26 190 C28 150 52 74 104 68 C140 64 164 84 162 106 C161 118 146 122 138 114 C146 108 146 96 132 94 C118 93 112 108 118 124 C126 146 170 150 180 190 Z', fade('back', P.blue[0], P.blue[1]));
  s += foam('M62 100 C74 80 90 73 106 72 C134 70 156 84 157 102', [[157, 106, 8], [149, 113, 6.5], [139, 113, 5]], 9);
  // 양옆 작은 물마루
  s += pa('M0 178 C14 164 16 112 52 102 C76 96 96 110 93 126 C91 136 80 138 74 132 C80 126 77 118 68 118 C58 119 56 132 66 144 C82 162 108 160 118 190 L0 190 Z', fade('left', P.blue[0], P.blue[1]));
  s += foam('M25 126 C33 108 46 104 58 104 C74 104 88 112 88 124', [[88, 127, 7], [82, 133, 5.5], [74, 133, 4]], 8);
  s += pa('M86 190 C90 164 100 116 140 106 C168 100 190 116 187 132 C185 142 174 144 168 138 C174 132 170 124 162 124 C152 125 150 138 158 148 C170 162 190 162 200 184 L200 190 Z', fade('right', P.blue[0], P.blue[1]));
  s += foam('M112 130 C120 112 134 108 148 108 C168 108 182 118 182 130', [[182, 133, 7], [176, 139, 5.5], [168, 139, 4]], 8);
  // 앞 잔물결: 옆으로 퍼지며 옅어짐
  s += pa('M2 166 C22 148 44 150 62 162 C80 146 112 146 132 160 C150 148 178 148 198 166 L194 186 L6 186 Z', K.lin('front', [[0, P.blue[0]], [0.45, P.blue[1], 0.8], [1, P.blue[1], 0]]));
  s += ln('M16 160 C30 152 42 154 52 160 M84 156 C96 150 108 152 118 158 M150 158 C162 152 174 154 186 161', W, 4.5, 'opacity=".9"');
  s += ln('M36 176 C48 171 60 172 70 176 M128 174 C140 169 154 170 164 175', W, 3.4, 'opacity=".55"');
  s += [[48, 82, 4.5], [38, 92, 2.8], [172, 82, 4], [182, 94, 2.6], [100, 54, 3]].map(([x, y, r]) => el(x, y, r, r, W, `stroke="${P.blue[0]}" stroke-width="1.6"`)).join('');
  return K.svg(s);
}

function tree() {
  const K = kit3('p6tree');
  let s = shadow(K, 100, 175, 76, 9);
  s += pa('M82 176 C88 164 88 140 86 112 L114 112 C112 140 112 164 118 176 Q100 180 82 176 Z', K.down('brown'));
  s += leafBall(K, 50, 112, 36, 32) + leafBall(K, 150, 112, 36, 32) + leafBall(K, 100, 102, 48, 42) + leafBall(K, 68, 123, 36, 27) + leafBall(K, 132, 123, 36, 27);
  s += gloss(80, 76, 18, 8, -28) + gloss(34, 98, 9, 5, -32, 0.6);
  for (const [x, y] of [[124, 90], [62, 118], [140, 122]]) s += el(x, y, 9, 9, K.ball('red')) + el(x - 3, y - 3.5, 2.6, 1.8, W);
  return K.svg(s);
}

function cloudShape(name) {
  const K = kit3(name);
  const d = 'M42 156 C18 156 6 140 8 122 C10 104 26 92 44 96 C46 70 68 56 92 62 C102 40 148 38 160 80 C180 78 194 96 193 118 C194 140 180 156 158 156 Z';
  let s = el(100, 166, 82, 8, K.rad('s', [[0, SHADE, 0.22], [1, SHADE, 0]]));
  s += pa(d, K.lin('c', [[0, W], [0.62, P.white[1]], [1, P.glass[2]]]), EDGE);
  s += gloss(62, 84, 15, 7, -32, 0.95) + gloss(122, 60, 15, 6, -20, 0.95);
  s += ln('M46 100 Q56 98 62 104 M94 66 Q92 76 96 82', P.white[2], 3.4, 'opacity=".75"');
  return K.svg(s);
}
const SHADE = '#7A6FA8';
const cloud = () => cloudShape('p6cloud');

function sun() {
  const K = kit3('p6sun');
  let s = el(100, 100, 99, 99, K.rad('glow', [[0, P.yellow[0], 0.7], [0.6, P.yellow[0], 0.3], [1, P.yellow[0], 0]]));
  for (let i = 0; i < 10; i++) s += `<g transform="rotate(${i * 36} 100 100)">` + rc(91, 8, 18, 34, 9, K.down(i % 2 ? 'yellow' : 'orange')) + `</g>`;
  s += el(100, 100, 56, 56, K.ball('yellow'));
  s += gloss(76, 76, 18, 10, -40, 0.85);
  return K.svg(s);
}

// 달님 = 인물 (웃고·울고·자고) → 얼굴 있음. 세기에 섞이지 않게 작은 별은 넣지 않음. 세 표정 모두 같은 몸·자리
function moonBody(K) {
  const d = 'M124 22 C72 20 24 58 24 108 C24 152 64 182 112 180 C142 178 166 166 178 146 C142 156 112 134 108 98 C105 68 110 42 124 22 Z';
  let s = pa(d, K.ball('yellow'), `stroke="${P.yellow[1]}" stroke-width="7" stroke-linejoin="round"`);
  s += [[50, 78, 6], [66, 162, 6.5], [112, 166, 5]].map(([x, y, r]) => el(x, y, r, r * 0.9, P.yellow[2], 'opacity=".45"') + el(x + 1, y + 1.5, r * 0.7, r * 0.6, P.yellow[0], 'opacity=".55"')).join('');
  return s + gloss(58, 58, 16, 7.5, -44, 0.85);
}
function moon() {
  const K = kit3('p6moon');
  let s = moonBody(K);
  s += eyesG([[52, 108, 8], [86, 108, 8]]);
  s += blush(K, 41, 130, 10) + blush(K, 97, 130, 10);
  s += smile(69, 126, 26, 17);
  return K.svg(s);
}
function moonSad() {
  const K = kit3('p6moonsad');
  let s = moonBody(K);
  s += ln('M40 95 Q48 93 60 85 M78 85 Q90 93 98 95', '#B86E10', 4);
  s += eyesG([[52, 110, 9], [86, 110, 9]]);
  s += blush(K, 40, 132, 10) + blush(K, 99, 132, 10);
  s += `<g class="mouth">` + ln('M58 143 Q69 130 80 143', '#8F2E22', 5) + `</g>`;
  const tear = (x, y, k) => pa(`M${x} ${y} C${x + 3 * k} ${y + 7 * k} ${x + 9 * k} ${y + 13 * k} ${x + 9 * k} ${y + 19 * k} C${x + 9 * k} ${y + 31 * k} ${x - 9 * k} ${y + 31 * k} ${x - 9 * k} ${y + 19 * k} C${x - 9 * k} ${y + 13 * k} ${x - 3 * k} ${y + 7 * k} ${x} ${y}Z`, K.down('blue'), 'stroke="#FFFFFF" stroke-width="2"') + el(x - 3 * k, y + 19 * k, 2.6 * k, 3.6 * k, W);
  s += tear(42, 118, 0.95) + tear(97, 118, 0.95) + tear(34, 150, 0.6);
  return K.svg(s);
}
function moonSleep() {
  const K = kit3('p6moonsleep');
  let s = moonBody(K);
  s += `<g class="eyes">` + ln('M42 108 Q52 119 62 108 M76 108 Q86 119 96 108', '#3A2A2A', 4.6) + `</g>`;
  s += blush(K, 41, 128, 11) + blush(K, 97, 128, 11);
  s += `<g class="mouth">` + el(69, 137, 6.5, 7.5, '#8F2E22') + el(69, 141, 4, 3, '#FC8F7A') + `</g>`;
  // 콧방울
  s += el(91, 143, 12, 12, K.ball('glass'), 'opacity=".9" stroke="#8CCBFF" stroke-width="1.6"') + el(87, 138, 3.4, 2.6, W);
  return K.svg(s);
}

function palm() {
  const K = kit3('p6palm');
  let s = shadow(K, 100, 175, 74, 8);
  s += el(100, 168, 66, 11, K.down('cream'), `stroke="${P.cream[2]}" stroke-width="2"`);
  s += pa('M84 168 C90 130 96 90 112 56 L130 62 C114 96 108 130 108 168 Z', K.down('brown'));
  s += ln('M92 144 Q100 148 108 146 M94 122 Q102 126 111 123 M99 100 Q107 105 116 101 M105 80 Q113 85 123 81', P.brown[0], 3.6);
  const leaf = (d) => pa(d, K.ball('green'), `stroke="${P.green[2]}" stroke-width="1.4"`);
  s += leaf('M120 54 C96 22 62 22 40 46 C38 52 44 52 50 50 C74 44 96 50 120 60 Z');
  s += leaf('M122 54 C140 20 174 20 192 48 C192 54 186 54 180 50 C160 40 142 48 124 62 Z');
  s += leaf('M120 56 C92 48 58 64 52 96 C54 102 58 98 62 94 C76 76 98 66 122 66 Z');
  s += leaf('M122 56 C150 50 178 68 178 100 C176 106 172 100 168 94 C158 76 142 68 120 66 Z');
  s += leaf('M122 56 C106 32 106 14 122 4 C140 16 140 36 126 58 Z');
  s += el(112, 66, 11, 11, K.ball('brown')) + el(132, 68, 10, 10, K.ball('brown')) + el(109, 62, 3, 2.2, W, 'opacity=".7"');
  s += gloss(72, 36, 14, 4.5, -18, 0.75);
  return K.svg(s);
}

function seaweed() {
  const K = kit3('p6weed');
  let s = shadow(K, 100, 175, 66, 7);
  const blade = (d, w, k) => ln(d, P[k][2], w + 3) + ln(d, P[k][1], w) + ln(d, P[k][0], w * 0.28, 'opacity=".85" transform="translate(-4 -1)"');
  s += blade('M66 164 C40 138 72 118 52 92 C40 76 48 62 52 54', 22, 'violet');
  s += blade('M136 164 C160 140 128 122 150 96 C160 82 154 70 150 66', 22, 'violet');
  s += blade('M100 164 C122 132 80 112 102 78 C114 58 96 42 102 26', 28, 'violet');
  s += el(100, 166, 62, 12, K.down('cream'), `stroke="${P.cream[2]}" stroke-width="2"`);
  s += el(44, 164, 11, 8, K.ball('grey')) + el(156, 165, 9, 7, K.ball('yellow'));
  s += el(146, 36, 7, 7, K.ball('glass'), `stroke="${P.glass[2]}" stroke-width="1.4"`) + el(160, 20, 5, 5, K.ball('glass'), `stroke="${P.glass[2]}" stroke-width="1.4"`);
  return K.svg(s);
}

function shell() {
  const K = kit3('p6shell');
  let s = shadow(K, 100, 175, 74);
  // 부채꼴 + 둥근 물결 테두리
  const d = 'M76 160 C50 146 20 122 18 100 C14 82 26 70 40 72 C40 52 60 42 74 50 C80 32 120 32 126 50 C140 42 160 52 160 72 C174 70 186 82 182 100 C180 122 150 146 124 160 Z';
  s += pa('M66 150 L58 170 C62 176 90 174 100 174 C110 174 138 176 142 170 L134 150 Z', K.down('pink'));
  s += pa(d, K.ball('pink'));
  s += [[40, 80], [72, 56], [100, 46], [128, 56], [160, 80]].map(([x, y]) => ln(`M100 156 Q${(100 + x) / 2} ${(156 + y) / 2 - 6} ${x} ${y}`, P.pink[2], 5, 'opacity=".65"') + ln(`M96 154 Q${(96 + x) / 2 - 4} ${(154 + y) / 2 - 4} ${x - 6} ${y + 3}`, P.pink[0], 3, 'opacity=".9"')).join('');
  s += gloss(48, 90, 13, 7, -44, 0.8);
  return K.svg(s);
}

export const PICS6 = {
  airplane, boat, firetruck, rocket, train, truck, 'bus-blue': busBlue, 'bus-red': busRed,
  apple, banana, cake, 'cake-full': cakeFull, cookie, strawberry, ball, balloon, umbrella, basket, 'basket-empty': () => basketEmpty(), 'basket-star': basketStar, box, house, star,
  bush, cloud, 'cloud-big': cloud, moon, 'moon-sad': moonSad, 'moon-sleep': moonSleep, palm, rock, seaweed, shell, sun, tree, wave,
};
