// next/art/pics3.js — M1 라운드 1: 앉은 동물 4마리 몸 형태 차별화 (pics.js·pics2.js의 같은 id를 덮어쓴다)
// 강아지 = 네 발로 선 날씬한 몸 + 위로 말린 꼬리, 고양이 = 가늘고 키 큰 앉은 몸 + 긴 꼬리, 곰 = 통통한 배 + 짧은 팔 + 발바닥, 사자 = 엎드린 스핑크스 자세.
import { C, kit, ell, path, rot, specDot, groundShadow, eyes, light, shade, leg } from './kit.js';

const GROUND = 176;

function dog() {
  const K = kit('dog');
  const b = '#D98E4A', cr = '#F7E6C8', er = '#8C5432';
  let s = groundShadow(K, 112, GROUND, 70);
  // 먼 다리 둘 + 꼬리(위로 말림)
  s += leg(K, 76, 136, 172, 12, shade(b, 0.14)) + leg(K, 146, 136, 172, 12, shade(b, 0.14));
  s += ell(76, 173, 10, 5, K.ball(cr, { tag: 'f' })) + ell(146, 173, 10, 5, K.ball(cr, { tag: 'f' }));
  s += path('M156 124 C176 120 184 100 176 78 C174 72 167 74 168 80 C172 96 166 108 150 112 Z', K.cyl(b, -30));
  // 몸통(가로로 긴 몸) + 배 크림
  s += ell(118, 130, 50, 28, K.ball(b, { cx: 0.4, cy: 0.3 }));
  s += ell(108, 146, 30, 10, K.ball(cr, { tag: 'bl' }), 'opacity=".9"');
  // 가까운 다리 둘
  s += leg(K, 90, 134, 172, 15, b) + leg(K, 154, 134, 172, 15, b);
  s += ell(90, 174, 12, 6, K.ball(cr, { tag: 'f' })) + ell(154, 174, 12, 6, K.ball(cr, { tag: 'f' }));
  // 목·가슴
  s += ell(80, 108, 22, 28, K.ball(b, { tag: 'n' }));
  s += ell(90, 94, 24, 7, K.ao, 'opacity=".6"');
  // 머리: 긴 주둥이, 처진 귀 둘
  s += ell(100, 74, 11, 22, K.ball(er, { tag: 'e2' }), rot(-12, 100, 74));
  s += ell(94, 90, 10.5, 21, K.ball(er, { tag: 'e1' }), rot(-6, 94, 90));
  s += ell(70, 80, 30, 27, K.ball(b, { tag: 'h' }));
  s += specDot(K, 60, 62, 12, 5.5, -20, 0.55);
  s += ell(46, 92, 22, 14, K.ball(cr, { tag: 'm' }));
  s += ell(30, 88, 7.5, 6, K.ball('#3A2F45')) + specDot(K, 28, 86, 3, 1.6, -20, 0.8);
  s += `<path d="M34 98 Q44 106 56 99" fill="none" stroke="${C.mouth}" stroke-width="2.6" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 61, y: 72, r: 8.2 }, { x: 83, y: 70, r: 7 }], [-0.3, 0.05]);
  s += ell(86, 90, 7, 4.5, K.blush);
  return K.svg(s);
}

function cat() {
  const K = kit('cat');
  const b = '#9AA4C8', cr = '#F4F0F6', pk = '#F6A6B6';
  let s = groundShadow(K, 108, GROUND, 56);
  // 긴 꼬리: 몸을 감아 위로 S자
  s += path('M130 168 C160 172 184 160 182 136 C181 120 170 106 164 100 C158 96 152 102 158 108 C166 118 170 130 164 142 C158 152 146 156 130 154 Z', K.cyl(b, -20));
  // 가늘고 키 큰 몸 + 작은 엉덩이
  s += ell(120, 152, 26, 24, K.ball(b));
  s += ell(100, 130, 21, 42, K.ball(b, { tag: 't' }));
  s += ell(94, 138, 11, 26, K.ball(cr));
  s += leg(K, 112, 132, 170, 11, shade(b, 0.12));
  s += ell(130, 173, 15, 6, K.ball(cr, { tag: 'f' }));
  s += leg(K, 91, 128, 170, 12, b);
  s += ell(91, 172, 10, 5.5, K.ball(cr, { tag: 'f' }));
  // 귀 (먼 → 머리 → 가까운), 머리는 몸보다 작고 둥글넓적
  s += path('M98 56 L116 26 Q120 22 121 28 L124 64 Z', K.ball(b, { tag: 'e' }));
  s += path('M104 54 L115 34 L118 58 Z', pk, 'opacity=".85"');
  s += ell(96, 108, 20, 6, K.ao, 'opacity=".7"');
  s += ell(92, 80, 33, 28, K.ball(b, { tag: 'h' }));
  s += specDot(K, 80, 62, 12, 5.5, -18, 0.5);
  s += path('M60 70 L64 30 Q65 24 70 28 L92 56 Z', K.ball(b, { tag: 'e' }));
  s += path('M66 60 L68 36 L84 56 Z', pk, 'opacity=".85"');
  s += `<g fill="none" stroke="${shade(b, 0.28)}" stroke-width="2.6" stroke-linecap="round" opacity=".55"><path d="M90 54 L92 62"/><path d="M98 53 L99 61"/><path d="M106 54 L105 62"/></g>`;
  s += ell(80, 93, 16, 11, K.ball(cr, { tag: 'm' }));
  s += path('M71 85 L79 85 L75 90 Z', pk);
  s += `<path d="M68 96 Q72 100 75 95 Q78 100 82 96" fill="none" stroke="${C.mouth}" stroke-width="2.2" stroke-linecap="round"/>`;
  s += `<g stroke="${C.ink}" stroke-width="1.3" stroke-linecap="round" opacity=".45"><path d="M64 91 L42 87"/><path d="M64 95 L43 97"/><path d="M96 91 L114 88"/></g>`;
  s += eyes(K, [{ x: 78, y: 73, r: 8.2 }, { x: 102, y: 72, r: 7 }], [-0.3, 0.05]);
  s += ell(103, 91, 7, 4.5, K.blush);
  return K.svg(s);
}

function bear() {
  const K = kit('bear');
  const b = '#A86A3E', cr = '#EBCBA2';
  let s = groundShadow(K, 110, GROUND, 70);
  s += ell(170, 160, 8, 8, K.ball(shade(b, 0.05), { tag: 'tl' }));
  // 통통한 큰 몸통(앉은 배)
  s += ell(118, 140, 52, 40, K.ball(b, { cx: 0.4, cy: 0.3 }));
  s += ell(100, 142, 30, 30, K.ball(cr, { tag: 'bl' }));
  // 먼 발 / 가까운 발 : 앞으로 내민 둥근 발바닥
  s += ell(138, 171, 22, 9, K.ball(shade(b, 0.1), { tag: 'f' })) + ell(60, 170, 0.1, 0.1, b);
  s += ell(80, 168, 22, 12, K.ball(b, { tag: 'f' })) + ell(72, 169, 10, 6.5, K.ball(cr, { tag: 'sole' }));
  // 짧고 통통한 팔이 배 위로
  s += ell(130, 130, 13, 22, K.ball(shade(b, 0.1), { tag: 'a2' }), rot(-18, 130, 130));
  s += ell(76, 132, 14, 22, K.ball(b, { tag: 'a1' }), rot(22, 76, 132));
  s += ell(86, 108, 28, 8, K.ao, 'opacity=".7"');
  // 큰 둥근 머리 + 넓은 귀
  s += ell(60, 50, 13, 13, K.ball(b, { tag: 'e' })) + ell(60, 51, 7, 7, K.ball(cr, { tag: 'ei' }));
  s += ell(116, 46, 13, 13, K.ball(b, { tag: 'e' })) + ell(116, 47, 7, 7, K.ball(cr, { tag: 'ei' }));
  s += ell(88, 78, 38, 33, K.ball(b, { tag: 'h' }));
  s += specDot(K, 75, 56, 14, 6, -20, 0.5);
  s += ell(72, 94, 19, 14, K.ball(cr, { tag: 'm' }));
  s += ell(63, 87, 7.5, 5.5, K.ball('#3A2F45')) + specDot(K, 61, 85, 3, 1.6, -20, 0.8);
  s += `<path d="M63 99 Q71 106 80 99" fill="none" stroke="${C.mouth}" stroke-width="2.6" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 80, y: 72, r: 8.4 }, { x: 104, y: 70, r: 7.2 }], [-0.3, 0.05]);
  s += ell(105, 91, 8, 5, K.blush);
  return K.svg(s);
}

// 사자: 엎드린 스핑크스 자세 — 낮고 긴 몸, 앞다리를 앞으로 쭉, 큰 갈기 머리
function lion() {
  const K = kit('lion');
  const b = '#F2B24A', mn = '#D9742E', cr = '#FBE3B0';
  let s = groundShadow(K, 112, GROUND, 74);
  s += path('M160 166 C180 168 190 150 184 132 C182 126 175 128 177 134 C180 146 172 156 156 156 Z', K.cyl(b, -30));
  s += ell(182, 128, 9, 10, K.ball(mn, { tag: 'tt' }));
  // 낮고 긴 몸 + 엉덩이
  s += ell(124, 148, 52, 27, K.ball(b, { cx: 0.4, cy: 0.3 }));
  s += ell(150, 152, 26, 22, K.ball(shade(b, 0.05), { tag: 'hp' }));
  s += ell(168, 172, 15, 6, K.ball(cr, { tag: 'f' }));
  // 앞다리 둘 (앞으로 뻗음)
  s += ell(76, 170, 34, 9, K.ball(shade(b, 0.12), { tag: 'l2' }));
  s += ell(66, 173, 34, 10.5, K.ball(b, { tag: 'l1' })) + ell(40, 173, 12, 8.5, K.ball(cr, { tag: 'f' }));
  // 갈기 + 머리 (위로 들어올림)
  const hx = 84, hy = 82;
  s += ell(hx + 4, hy, 50, 48, K.ball(shade(mn, 0.08), { tag: 'mb' }));
  for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; s += ell(hx + 4 + Math.cos(a) * 42, hy + Math.sin(a) * 40, 15, 15, K.ball(mn, { tag: 'mn' })); }
  s += specDot(K, 60, 50, 14, 6, -30, 0.4);
  s += ell(hx, hy + 2, 31, 29, K.ball(b, { tag: 'h' }));
  s += ell(64, 58, 8, 8, K.ball(b, { tag: 'e' })) + ell(106, 56, 8, 8, K.ball(b, { tag: 'e' }));
  s += specDot(K, 74, 66, 11, 5, -20, 0.5);
  s += ell(70, 100, 18, 13, K.ball(cr, { tag: 'm' }));
  s += path('M58 92 L70 92 L64 99 Z', K.ball('#7A4A3A', { tag: 'n' }));
  s += `<path d="M64 99 L64 104 M56 105 Q64 112 72 105" fill="none" stroke="${C.mouth}" stroke-width="2.4" stroke-linecap="round"/>`;
  s += eyes(K, [{ x: 75, y: 78, r: 7.8 }, { x: 97, y: 77, r: 6.8 }], [-0.3, 0.05]);
  s += ell(98, 96, 7, 4.5, K.blush);
  return K.svg(s);
}

export const PICS3 = { dog, cat, bear, lion };
