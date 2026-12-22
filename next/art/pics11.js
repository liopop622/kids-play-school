// next/art/pics11.js — 아트 v3, M2-R8: 자는 사자·강아지(Y9), 장난감 상자(Y10). 규칙: production/art/STYLE.md
import { kit3, P, el, rc, pa, ln, gloss, shadow } from './kit3.js';
import { dogHead, catHead, PICS4 } from './pics4.js';
import { lionHead } from './pics5.js';
import { PICS6 } from './pics6.js';

const at = (x, y, k, a, body) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${body}</g>`;

// 엎드려 자는 사자: 낮고 긴 몸, 앞발 위에 머리를 얹음. 색·머리 크기는 lion 과 같음
function lionSleep() {
  const K = kit3('lionz');
  let s = shadow(K, 102, 176, 90, 9);
  s += ln('M170 150 C192 142 196 120 182 112', P.yellow[2], 10);
  s += pa('M184 119 C170 112 170 96 182 86 C184 95 193 98 193 107 C193 115 189 119 184 119 Z', K.ball('brown'));
  s += el(128, 143, 54, 33, K.ball('yellow')) + gloss(150, 122, 13, 6);
  s += el(152, 153, 27, 22, K.ball('yellow')) + el(166, 170, 17, 8, K.ball('cream'));
  s += at(79, 113, 0.86, -9, `<g transform="translate(-100 -78)">${lionHead(K, true)}</g>`);
  s += el(52, 168, 19, 10, K.ball('cream')) + el(108, 169, 19, 10, K.ball('cream'));
  return K.svg(s);
}

// 엎드려 자는 강아지: dog 와 같은 머리·색
function dogSleep() {
  const K = kit3('dogz');
  let s = shadow(K, 102, 176, 86, 9);
  s += pa('M166 144 C184 140 196 150 194 162 C192 172 182 170 182 164 C182 158 176 156 166 160 Z', K.ball('orange'));
  s += el(124, 144, 54, 32, K.ball('orange')) + gloss(146, 123, 13, 6);
  s += el(150, 153, 26, 22, K.ball('orange')) + el(164, 170, 17, 8, K.ball('cream'));
  s += el(80, 154, 42, 9, P.orange[2], 'opacity=".5"');
  s += at(77, 120, 1.02, -8, dogHead(K, true));
  s += el(46, 168, 18, 9.5, K.ball('cream')) + el(108, 169, 18, 9.5, K.ball('cream'));
  return K.svg(s);
}

// 다른 그림을 작게 넣기 (바깥 <svg> 와 바닥 그림자만 벗김)
const put = (svg, x, y, k, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k}) translate(-100 -105)">${svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/<ellipse [^>]*-sh\)"\/>/g, '')}</g>`;

// 장난감 상자: box 와 같은 몸. 비행기·공·자동차가 담기고 앞판에 고양이 이름표(글자 없음)
function boxToys() {
  const cargo = put(PICS6.airplane(), 100, 50, 0.6, -10) + put(PICS6.ball(), 54, 80, 0.36) + put(PICS4.car(), 144, 80, 0.4, 8);
  const K = kit3('p11tag');
  const tag = rc(74, 122, 52, 46, 14, K.down('white'), `stroke="${P.white[2]}" stroke-width="1.6"`) + at(100, 148, 0.34, 0, catHead(K));
  // 이름표 정의(<defs>)는 상자 SVG 안으로 옮겨요
  const t = K.svg(tag).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return PICS6.box(cargo).replace(/<\/svg>$/, t + '</svg>');
}

export const PICS11 = { 'lion-sleep': lionSleep, 'dog-sleep': dogSleep, 'box-toys': boxToys };
