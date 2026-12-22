// next/art/scene-book.js — 아트 v3, M2-R8(Y14): 스티커북 배경 3장. 펼친 책: 월드 색 표지 + 크림 종이 두 쪽.
// 가운데 면은 밝고 조용하게(회색 자리·스티커가 또렷), 월드 장식은 바깥 가장자리(x<170, x>1430)와 아래 귀퉁이에만.
// 16:9 는 y 50~950 만 보이고, 폰 세로는 x 570~1030 만 보여요(종이 면 + 위아래 표지 띠 + 책갈피).
import { kit3, P, el, rc, pa, ln, gloss, shadow } from './kit3.js';
import { tree, bush, flower, star5, planet, sun, cloud } from './scenes3.js';

const COVER = { ko: ['#FFC93C', '#FF8A3D'], en: ['#2EC9C3', '#3478E0'], num: ['#9A7BF2', '#4A3FA8'] };
const TINT = { ko: '#FFF0CC', en: '#D9F3F6', num: '#E9E2FF' };

// 펼친 책: 표지, 겹친 낱장, 종이 두 쪽, 가운데 접힌 자리, 바느질 점선
function book(K, w) {
  const [c1, c2] = COVER[w];
  let s = rc(0, 0, 1600, 1000, 0, K.lin('cover', [[0, c1], [1, c2]], 1, 1));
  s += rc(46, 72, 1508, 884, 40, '#7A6FA8', 'opacity=".22"');
  s += rc(40, 62, 1520, 880, 38, '#EBDDBE') + rc(46, 60, 1508, 872, 34, '#FFF4DA');
  const page = K.lin('page', [[0, '#FFFDF4'], [1, '#FFF6E0']]);
  s += rc(56, 64, 1488, 858, 30, page);
  s += rc(728, 64, 144, 858, 0, K.lin('fold', [[0, '#B89B6A', 0], [0.5, '#B89B6A', 0.14], [1, '#B89B6A', 0]], 1, 0));
  s += rc(74, 82, 1452, 822, 20, 'none', `stroke="${c1}" stroke-width="4" stroke-dasharray="2 18" stroke-linecap="round" opacity=".8"`);
  // 책갈피 (가운데 아래)
  s += pa('M776 920 L824 920 L824 990 L800 970 L776 990 Z', c2);
  return s;
}
// 바깥 쪽 옅은 색 물결 (장식이 앉는 자리)
const corner = (w, d) => pa(d, TINT[w]);
const corners = w => corner(w, 'M56 700 C150 720 190 840 330 868 C400 884 430 902 450 922 L86 922 Q56 922 56 892 Z') +
  corner(w, 'M1544 700 C1450 720 1410 840 1270 868 C1200 884 1170 902 1150 922 L1514 922 Q1544 922 1544 892 Z') +
  corner(w, 'M56 94 Q56 64 86 64 L330 64 C300 130 200 112 150 160 C112 196 130 250 56 280 Z') +
  corner(w, 'M1544 94 Q1544 64 1514 64 L1270 64 C1300 130 1400 112 1450 160 C1488 196 1470 250 1544 280 Z');

const DRAW = {
  ko(K) {
    let s = book(K, 'ko') + corners('ko');
    s += sun(K, 108, 126, 40) + cloud(1466, 140, 0.52);
    s += tree(K, 82, 900, 0.68) + bush(K, 160, 912, 0.54) + tree(K, 1520, 900, 0.64) + bush(K, 1446, 912, 0.5);
    s += flower(K, 282, 892, '#FFAFC0', 1.2) + flower(K, 340, 902, '#FFC21A', 0.9) + flower(K, 1314, 894, '#FFAFC0', 1.1) + flower(K, 1262, 904, '#8CCBFF', 0.9);
    s += flower(K, 100, 420, '#FFAFC0', 1) + flower(K, 1502, 520, '#FFC21A', 1);
    return s;
  },
  en(K) {
    let s = book(K, 'en') + corners('en');
    const weed = (x, y, k) => [-30, 0, 30].map((d, i) => ln(`M${x + d * k} ${y} q${-20 * k} ${-36 * k} 0 ${-70 * k} q${20 * k} ${-34 * k} 0 ${-(i === 1 ? 110 : 60) * k}`, i === 1 ? P.green[2] : P.green[1], 18 * k)).join('');
    const bubble = (x, y, q) => el(x, y, q, q, '#E4F8FF', 'stroke="#8CCBFF" stroke-width="4"') + el(x - q * 0.3, y - q * 0.35, q * 0.25, q * 0.25, '#FFFFFF');
    const fish = (x, y, k, c, dir) => `<g transform="translate(${x} ${y}) scale(${dir * k} ${k})">` + pa('M22 0 L52 -24 Q58 0 52 24 Z', K.ball(c)) + el(0, 0, 36, 27, K.ball(c)) + el(-14, -5, 5, 6, '#1B1A28') + el(-13, -8, 2, 2, '#fff') + gloss(-6, -16, 9, 4) + `</g>`;
    const shell = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">` + pa('M0 20 L-44 -8 C-40 -48 40 -48 44 -8 Z', K.ball('pink')) + [-24, 0, 24].map(d => ln(`M0 16 L${d} -26`, P.pink[2], 4)).join('') + rc(-16, 14, 32, 12, 6, K.ball('pink')) + `</g>`;
    s += weed(96, 916, 1) + weed(1504, 916, 0.95);
    s += shell(226, 892, 1) + shell(1372, 894, 0.85) + star5(K, 318, 896, 26, 'orange', 0.8) + star5(K, 1286, 900, 24, 'red', 0.8);
    s += fish(112, 140, 1, 'orange', -1) + fish(1486, 190, 0.85, 'yellow', 1);
    s += bubble(104, 330, 20) + bubble(124, 284, 11) + bubble(1496, 420, 18) + bubble(1476, 374, 10) + bubble(178, 112, 10);
    return s;
  },
  num(K) {
    let s = book(K, 'num') + corners('num');
    s += planet(K, 120, 148, 46, 'orange', 'yellow') + planet(K, 1486, 150, 36, 'aqua');
    s += planet(K, 92, 882, 46, 'violet') + planet(K, 1508, 884, 44, 'rose', 'lilac');
    for (const [x, y, q] of [[236, 888, 26], [322, 902, 18], [1368, 892, 24], [1280, 904, 17], [100, 420, 20], [1502, 520, 22], [200, 106, 15], [1406, 100, 16]]) s += star5(K, x, y, q);
    return s;
  },
};

export const BOOK_IDS = ['book-ko', 'book-en', 'book-num'];
export function sceneBook(bgId) {
  const w = bgId.slice(5);
  if (!BOOK_IDS.includes(bgId)) return null;
  const K = kit3('sc-' + bgId);
  return K.svg(DRAW[w](K), '0 0 1600 1000', 'art scene scene-' + bgId);
}
