// next/art/scene-busstop3.js — 아트 v3 견본 배경: 버스 정류장. 밝은 파스텔, 둥글고 윤기 있게, 테두리 없음.
// 바닥선 0.84 (y 840) = 가까운 인도 (scenes.js GROUND 와 같음). 정류장은 뒤(y 830 위), 표지 x 550~1100.
import { kit3, el, rc, pa, ln, gloss, shadow, turn } from './kit3.js';

export function busStop3(decor = true) {
  const K = kit3('busstop');
  const grad = (tag, a, b) => K.lin(tag, [[0, a], [1, b]]);
  let s = rc(0, 0, 1600, 1000, 0, K.lin('sky', [[0, '#9ED8FF'], [0.45, '#CDEBFF'], [0.68, '#F6FCFF']]));
  if (decor) {
    const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` +
      [[-72, 12, 46], [-22, -14, 62], [44, -2, 52], [92, 18, 36]].map(([a, b, r]) => el(a, b + 5, r, r * 0.82, '#DCE4FA')).join('') +
      rc(-112, 8, 236, 50, 25, '#DCE4FA') +
      [[-72, 10, 46], [-22, -16, 62], [44, -4, 52], [92, 16, 36]].map(([a, b, r]) => el(a, b, r, r * 0.8, '#FFFFFF')).join('') +
      rc(-108, 6, 228, 44, 22, '#FFFFFF') + `</g>`;
    s += el(300, 170, 150, 150, K.rad('glow', [[0.3, '#FFF3B0', 0.9], [1, '#FFF3B0', 0]])) + el(300, 170, 66, 66, K.ball('yellow')) + gloss(278, 144, 18, 9);
    s += cloud(640, 150, 1.05) + cloud(1220, 115, 0.85) + cloud(1480, 270, 0.6) + cloud(100, 340, 0.55);
  }
  // 먼 언덕: 연하게
  s += pa('M0 560 C150 450 340 450 500 540 C660 440 920 440 1080 530 C1220 450 1440 450 1600 520 L1600 720 L0 720 Z', grad('far', '#D3F2DC', '#BFE9D0'));
  s += pa('M0 630 C200 540 430 560 620 620 C800 550 1060 560 1220 620 C1370 560 1500 570 1600 600 L1600 720 L0 720 Z', grad('mid', '#C2EE9E', '#A5DF86'));
  // 집: 둥근 벽 + 둥근 지붕 + 둥근 창
  const house = (x, k, wall, roof) => {
    const id = wall.slice(1);
    return `<g transform="translate(${x} 712) scale(${k})">` + shadow(K, 0, 0, 150, 15) +
      rc(-100, -170, 200, 172, 34, grad('w' + id, wall, wall)) + rc(-100, -34, 200, 36, 18, '#7A6FA8', 'opacity=".12"') +
      pa('M-128 -150 Q-140 -162 -122 -178 L-34 -258 Q0 -284 34 -258 L122 -178 Q140 -162 128 -150 Q120 -142 104 -144 L-104 -144 Q-120 -142 -128 -150 Z', K.down(roof)) +
      ln('M-96 -186 L-34 -240', '#FFFFFF', 11, 'opacity=".6"') +
      rc(-26, -84, 52, 86, 24, K.down('orange')) + el(12, -40, 6, 6, '#FFF1DC') +
      rc(-82, -118, 42, 46, 17, K.down('glass'), 'stroke="#FFFFFF" stroke-width="8"') + rc(40, -118, 42, 46, 17, K.down('glass'), 'stroke="#FFFFFF" stroke-width="8"') + `</g>`;
  };
  s += house(150, 0.95, '#FFF0D8', 'red') + house(1300, 0.9, '#FFE3EA', 'blue') + house(1545, 0.72, '#FFF4C9', 'orange');
  // 나무: 윤기 있는 둥근 덩어리
  const tree = (x, k) => `<g transform="translate(${x} 714) scale(${k})">` + shadow(K, 0, 0, 96, 12) + rc(-15, -90, 30, 92, 15, K.down('brown')) +
    el(-48, -118, 54, 52, K.ball('green')) + el(48, -122, 52, 50, K.ball('green')) + el(0, -172, 78, 74, K.ball('green')) + gloss(-30, -206, 22, 11) + `</g>`;
  s += tree(385, 1.05) + tree(1150, 0.85) + tree(25, 0.8);
  const bush = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` + el(-44, -20, 44, 34, K.ball('green')) + el(46, -18, 42, 32, K.ball('green')) + el(0, -36, 52, 44, K.ball('green')) + gloss(-18, -58, 14, 7) + `</g>`;
  s += bush(540, 718, 0.8) + bush(1055, 718, 0.7);
  // 먼 인도 → 도로 → 연석 → 가까운 인도 → 잔디
  s += rc(0, 706, 1600, 40, 0, grad('walk1', '#FFF8EA', '#F6E6CC'));
  s += rc(0, 744, 1600, 88, 0, grad('road', '#B4B4D4', '#C6C6E2'));
  for (let x = 40; x < 1600; x += 200) s += rc(x, 780, 100, 14, 7, '#FFFFFF', 'opacity=".95"');
  s += rc(0, 828, 1600, 20, 10, grad('curb', '#FFFFFF', '#E6DDF0'));
  s += rc(0, 848, 1600, 92, 0, grad('walk2', '#FFF3DD', '#FBE3BF'));
  s += pa('M0 932 C220 916 420 930 800 924 C1180 918 1400 912 1600 928 L1600 1000 L0 1000 Z', grad('lawn', '#B5EA88', '#83D05E'));
  // 버스 정류장 (뒤 인도 위)
  s += '<g transform="translate(-150 -8)">';
  s += shadow(K, 950, 852, 290, 20);
  s += rc(772, 540, 356, 260, 40, K.down('blue')) + rc(792, 560, 316, 214, 28, K.down('glass'));
  s += ln('M820 640 L864 590', '#FFFFFF', 16, 'opacity=".85"') + ln('M822 690 L842 668', '#FFFFFF', 12, 'opacity=".8"');
  const post = (x) => rc(x - 17, 510, 34, 340, 17, K.down('blue')) + rc(x - 9, 540, 8, 270, 4, '#FFFFFF', 'opacity=".55"');
  s += post(752) + post(1148);
  s += rc(826, 770, 18, 70, 9, K.down('dark')) + rc(1056, 770, 18, 70, 9, K.down('dark'));
  s += rc(796, 690, 308, 34, 17, K.down('orange')) + rc(790, 748, 320, 36, 18, K.down('orange')) + rc(814, 754, 250, 8, 4, '#FFFFFF', 'opacity=".55"');
  s += el(950, 540, 250, 14, '#7A6FA8', 'opacity=".2"');
  s += pa('M704 524 C708 470 760 436 820 434 L1080 434 C1140 436 1192 470 1196 524 C1198 548 1186 556 1168 556 L732 556 C714 556 702 548 704 524 Z', K.down('yellow'));
  s += ln('M752 488 C768 466 792 458 830 456', '#FFFFFF', 16, 'opacity=".75"') + el(866, 456, 8, 8, '#FFFFFF', 'opacity=".75"');
  // 표지판: 둥근 판 + 버스 그림
  s += shadow(K, 1232, 850, 50, 9) + rc(1218, 430, 28, 418, 14, K.down('dark'));
  s += el(1232, 404, 86, 86, K.ball('blue')) + el(1232, 404, 66, 66, K.ball('white'));
  s += rc(1188, 376, 88, 56, 18, K.down('yellow')) + rc(1198, 386, 20, 19, 6, K.down('glass')) + rc(1222, 386, 20, 19, 6, K.down('glass')) + rc(1246, 386, 20, 19, 6, K.down('glass'));
  s += el(1208, 434, 11, 11, K.ball('tyre')) + el(1256, 434, 11, 11, K.ball('tyre')) + gloss(1196, 358, 20, 9);
  s += '</g>';
  // 근경 꽃
  const flower = (x, y, c) => [0, 72, 144, 216, 288].map((a) => el(x, y - 12, 9, 12, c, turn(a, x, y))).join('') + el(x, y, 8, 8, K.ball('yellow'));
  [[200, '#FFAFC0'], [330, '#FFFFFF'], [540, '#FFFFFF'], [1070, '#FFAFC0'], [1260, '#FFFFFF'], [1390, '#FFAFC0']].forEach(([x, c], i) => { s += flower(x, 962 + (i % 2) * 14, c); });
  s += bush(40, 1012, 1.7) + bush(1565, 1012, 1.6);
  return K.svg(s, '0 0 1600 1000', 'art scene scene-bus-stop');
}
