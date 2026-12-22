// next/art/pics9.js — 아트 v3, M2-R6: 금색 옛날 열쇠 (en-3). 규칙: production/art/STYLE.md
import { kit3, P, el, rc, ln, shadow } from './kit3.js';

// 둥근 고리 머리 + 곧은 몸 + 네모 이 두 개. 아래 진한 층(두께)을 깔아 모래 위에서도 또렷하게
function key() {
  const K = kit3('p9key');
  const body = (fill, ring) => ln('M58 76 m-30 0 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0', ring, 22) +
    rc(84, 65, 108, 23, 11, fill) + rc(136, 78, 21, 38, 6, fill) + rc(168, 78, 21, 30, 6, fill) + rc(86, 58, 15, 37, 7, fill);
  let s = shadow(K, 104, 176, 62);
  const top = K.down('yellow');
  s += `<g transform="translate(0 30) rotate(-28 108 90)">` +
    `<g transform="translate(3 8)">` + body(P.orange[2], P.orange[2]) + `</g>` +
    body(top, K.down('yellow')) +
    ln('M37 66 Q44 51 61 50', '#FFFFFF', 7, 'opacity=".9"') + el(36, 79, 3.4, 3.4, '#FFFFFF', 'opacity=".9"') +
    ln('M106 71 L164 71', '#FFFFFF', 6, 'opacity=".8"') +
    `</g>`;
  return K.svg(s);
}

export const PICS9 = { key };
