// next/art/icons.js — UI 아이콘 (viewBox 0 0 100 100). 그림과 같은 3D 장난감 재질(kit), 선 테두리 없음, 빛은 왼쪽 위.
// 아이콘은 방향 없는 UI라 정면. 바닥 그림자 대신 아래쪽 두께(밀어낸 면)로 입체를 낸다. STYLE.md 11절.
import { C, kit, ell, path, rect, rot, specDot, light, shade } from './kit.js';

const VB = '0 0 100 100';
const svg = (K, name, body) => K.svg(body, VB, 'art icon icon-' + name);

function starPath(cx, cy, R, r) {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; p.push((cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1)); }
  return 'M' + p.join(' L') + 'Z';
}
// 통통한 별: 아래 두께(진한 색, 4 아래) + 둥근 모서리(stroke round) + 공 재질 + 안쪽 밝은 면 + 광택
function puffyStar(K, cx, cy, R, c, tag = '') {
  const d = starPath(cx, cy, R, R * 0.5);
  const sw = R * 0.26;
  return `<path d="${d}" fill="${shade(c, 0.3)}" stroke="${shade(c, 0.3)}" stroke-width="${sw}" stroke-linejoin="round" transform="translate(0 ${R * 0.09})"/>` +
    `<path d="${d}" fill="${K.ball(c, { tag: 's' + tag })}" stroke="${K.ball(c, { tag: 's' + tag })}" stroke-width="${sw}" stroke-linejoin="round"/>` +
    `<path d="${starPath(cx, cy - R * 0.02, R * 0.62, R * 0.3)}" fill="${light(c, 0.22)}" stroke="${light(c, 0.22)}" stroke-width="${sw * 0.5}" stroke-linejoin="round" opacity=".55"/>` +
    specDot(K, cx - R * 0.3, cy - R * 0.32, R * 0.22, R * 0.11, -35, 0.85);
}
// 둥근 버튼 공: 아래 두께 + 공 재질
function knob(K, cx, cy, r, c, tag = '') {
  return ell(cx, cy + r * 0.08, r, r, shade(c, 0.3)) + ell(cx, cy, r, r, K.ball(c, { tag: 'k' + tag })) +
    ell(cx, cy, r * 0.86, r * 0.86, K.rad([[0, '#FFFFFF', 0.18], [0.6, '#FFFFFF', 0], [1, '#FFFFFF', 0]], { cx: 0.4, cy: 0.3 }, 'kin' + tag)) +
    specDot(K, cx - r * 0.38, cy - r * 0.48, r * 0.3, r * 0.14, -30, 0.7);
}
// 흰 기호(화살표·삼각형)를 버튼 위에 올릴 때의 살짝 눌린 그림자
const glyphShadow = (d, c, w) => `<path d="${d}" fill="none" stroke="${shade(c, 0.32)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".45" transform="translate(0 2.4)"/>`;

const ICONS = {
  star() {
    const K = kit('ic-star');
    return svg(K, 'star', puffyStar(K, 50, 52, 40, '#FFC93C'));
  },
  'star-empty'() {
    const K = kit('ic-stare');
    return svg(K, 'star-empty', puffyStar(K, 50, 52, 40, '#E6DCCB', 'e'));
  },
  trophy() {
    const K = kit('ic-trophy');
    const g = '#FFC93C', b = '#4A3FA8';
    let s = '';
    // 손잡이 (컵 뒤)
    const hd = (sx) => `<path d="M${50 + sx * 24} 26 C${50 + sx * 42} 24 ${50 + sx * 42} 50 ${50 + sx * 20} 52" fill="none" stroke="${shade(g, 0.18)}" stroke-width="7.5" stroke-linecap="round"/>` +
      `<path d="M${50 + sx * 25} 25 C${50 + sx * 40} 24 ${50 + sx * 40} 46 ${50 + sx * 21} 49" fill="none" stroke="${light(g, 0.4)}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`;
    s += hd(-1) + hd(1);
    // 받침
    s += rect(24, 82, 52, 12, 6, shade(b, 0.3)) + rect(24, 79, 52, 12, 6, K.plane(b, 0.3, 0.2)) + rect(32, 82, 36, 5, 2.5, light(g, 0.1), 'opacity=".9"');
    s += rect(34, 72, 32, 10, 5, K.plane(shade(g, 0.05), 0.3, 0.2));
    // 기둥
    s += path('M44 58 L56 58 L58 74 L42 74 Z', K.cyl(g));
    // 컵
    const cup = 'M22 16 L78 16 C78 46 68 62 50 62 C32 62 22 46 22 16 Z';
    s += path(cup, K.ball(g, { cx: 0.36, cy: 0.3, r: 0.8 }));
    s += ell(50, 16, 28, 5.5, K.lin([[0, shade(g, 0.35)], [1, shade(g, 0.15)]], 0, 1, 'rim')) + ell(50, 15.4, 28, 5.5, 'none', `stroke="${light(g, 0.45)}" stroke-width="2.4"`);
    // 앞 별 무늬
    s += `<path d="${starPath(50, 38, 11, 5.4)}" fill="${light(g, 0.55)}" stroke="${light(g, 0.55)}" stroke-width="3" stroke-linejoin="round" opacity=".85"/>`;
    s += specDot(K, 34, 30, 6, 12, 10, 0.75);
    return svg(K, 'trophy', s);
  },
  home() {
    const K = kit('ic-home');
    const wall = '#FFE7C2', roof = '#E8574C';
    let s = '';
    s += rect(64, 16, 10, 22, 4, K.cyl(shade(roof, 0.1)));
    s += rect(20, 40, 60, 52, 12, shade(wall, 0.28)) + rect(20, 37, 60, 52, 12, K.plane(wall, 0.3, 0.18));
    // 창 1개(왼쪽) + 문(오른쪽): 창 2개 + 문이 얼굴처럼 보이지 않게
    s += rect(52, 58, 18, 31, 9, K.plane('#FF8A3D', 0.25, 0.2)) + ell(65, 75, 2, 2, '#FFF4C2');
    s += rect(27, 56, 17, 15, 4.5, '#FFFFFF') + rect(29, 58, 13, 11, 3.5, K.glass);
    const rf = 'M50 14 L84 40 L16 40 Z';
    s += `<path d="${rf}" fill="${shade(roof, 0.3)}" stroke="${shade(roof, 0.3)}" stroke-width="12" stroke-linejoin="round" transform="translate(0 3)"/>`;
    s += `<path d="${rf}" fill="${K.ball(roof, { cx: 0.4, cy: 0.3 })}" stroke="${K.ball(roof, { cx: 0.4, cy: 0.3 })}" stroke-width="12" stroke-linejoin="round"/>`;
    s += `<path d="M24 36 L48 18" stroke="#FFFFFF" stroke-width="3.4" stroke-linecap="round" opacity=".5"/>`;
    return svg(K, 'home', s);
  },
  next() {
    const K = kit('ic-next');
    const g = '#4CC38A';
    const d = 'M42 30 L62 50 L42 70';
    return svg(K, 'next', knob(K, 50, 48, 44, g) + glyphShadow(d, g, 13) + `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`);
  },
  play() {
    const K = kit('ic-play');
    const o = '#FF8A3D';
    const d = 'M40 30 L68 48 L40 66 Z';
    return svg(K, 'play', knob(K, 50, 48, 44, o) + `<path d="${d}" fill="${shade(o, 0.32)}" stroke="${shade(o, 0.32)}" stroke-width="9" stroke-linejoin="round" opacity=".45" transform="translate(0 2.4)"/>` +
      `<path d="${d}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="9" stroke-linejoin="round"/>`);
  },
  replay() {
    // 다시 듣기: 둥근 스피커 + 소리 물결 2줄
    const K = kit('ic-replay');
    const c = '#FF8A5B';
    let s = '';
    const sp = 'M14 38 C14 35 16 34 18 34 L30 34 L48 18 C51 16 54 17 54 21 L54 79 C54 83 51 84 48 82 L30 66 L18 66 C16 66 14 65 14 62 Z';
    s += path(sp, shade(c, 0.3), 'transform="translate(0 3)"') + path(sp, K.ball(c, { cx: 0.4, cy: 0.3 }));
    s += specDot(K, 26, 42, 7, 3.5, -30, 0.7);
    const w1 = 'M64 38 C70 44 70 56 64 62', w2 = 'M74 28 C86 40 86 60 74 72';
    for (const w of [w1, w2]) s += `<path d="${w}" fill="none" stroke="${shade(c, 0.3)}" stroke-width="7" stroke-linecap="round" transform="translate(0 3)"/><path d="${w}" fill="none" stroke="${K.cyl(c)}" stroke-width="7" stroke-linecap="round"/>`;
    return svg(K, 'replay', s);
  },
  map() {
    const K = kit('ic-map');
    const p1 = '#FFF1DA', p2 = '#F2DDB8';
    let s = '';
    const panels = [['M12 24 L36 16 L36 80 L12 88 Z', p1], ['M36 16 L64 26 L64 90 L36 80 Z', p2], ['M64 26 L88 18 L88 82 L64 90 Z', p1]];
    for (const [d, c] of panels) s += path(d, shade(c, 0.3), 'transform="translate(0 3)"');
    for (const [d, c] of panels) s += path(d, K.plane(c, 0.3, 0.12));
    // 땅·길
    s += path('M16 40 C24 34 30 40 34 46 L34 66 C26 70 18 66 16 60 Z', '#9ED67E', 'opacity=".9"') + path('M66 50 C74 44 84 46 86 54 L86 70 C78 74 70 72 66 66 Z', '#9ED67E', 'opacity=".9"');
    s += `<path d="M20 74 C34 64 44 74 54 62 C62 52 72 60 80 40" fill="none" stroke="#E8574C" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/>`;
    // 핀
    s += ell(80, 42, 8, 3, '#2A1532', 'opacity=".2"');
    s += path('M80 40 C70 28 70 22 70 20 C70 14 74.5 10 80 10 C85.5 10 90 14 90 20 C90 22 90 28 80 40 Z', K.ball('#E8443E', { cx: 0.4, cy: 0.3 }));
    s += ell(80, 20, 3.6, 3.6, '#FFFFFF');
    return svg(K, 'map', s);
  },
  lock() {
    const K = kit('ic-lock');
    const c = '#A9A3C2';
    let s = '';
    s += `<path d="M30 46 L30 32 C30 20 39 12 50 12 C61 12 70 20 70 32 L70 46" fill="none" stroke="${shade(c, 0.2)}" stroke-width="11" stroke-linecap="round"/>`;
    s += `<path d="M31 42 L31 32 C31 21 39.5 14 50 14" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".5"/>`;
    s += rect(18, 44, 64, 46, 14, shade('#FFC93C', 0.3)) + rect(18, 41, 64, 46, 14, K.ball('#FFC93C', { cx: 0.38, cy: 0.3, r: 0.85 }));
    s += ell(50, 60, 7, 7, '#5B3A1F') + path('M46 62 L54 62 L56 76 L44 76 Z', '#5B3A1F');
    s += specDot(K, 32, 52, 8, 4, -25, 0.75);
    return svg(K, 'lock', s);
  },
  ear() {
    // 귀 + 소리 들어오는 물결
    const K = kit('ic-ear');
    const sk = '#FFC9A8';
    let s = '';
    const e = 'M30 44 C30 24 44 12 58 12 C74 12 84 24 84 40 C84 56 72 60 68 70 C64 82 56 90 46 90 C36 90 30 82 32 74 C34 68 40 68 40 74 C40 80 46 82 50 78 C56 72 56 62 64 56 C72 50 74 44 74 38 C74 28 66 22 58 22 C48 22 40 30 40 44 Z';
    s += path(e, shade(sk, 0.3), 'transform="translate(0 3)"') + path(e, K.ball(sk, { cx: 0.42, cy: 0.3 }));
    s += `<path d="M50 44 C50 36 56 32 60 32 C66 32 68 38 66 44 C64 50 56 50 56 58" fill="none" stroke="${shade(sk, 0.28)}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`;
    s += specDot(K, 50, 22, 8, 4, -20, 0.6);
    for (const [d, o] of [['M20 38 C14 44 14 56 20 62', 1], ['M10 30 C0 42 0 58 10 70', 0.7]]) s += `<path d="${d}" fill="none" stroke="${K.cyl('#3D8BEB')}" stroke-width="6" stroke-linecap="round" opacity="${o}"/>`;
    return svg(K, 'ear', s);
  },
  mouth() {
    // 따라 말하기: 크게 웃으며 벌린 입 (입술 공 재질)
    const K = kit('ic-mouth');
    const lip = '#FF7B95';
    let s = '';
    const outer = 'M10 40 C24 32 38 34 50 38 C62 34 76 32 90 40 C88 66 70 84 50 84 C30 84 12 66 10 40 Z';
    s += path(outer, shade(lip, 0.3), 'transform="translate(0 3)"') + path(outer, K.ball(lip, { cx: 0.4, cy: 0.3 }));
    const inner = 'M20 44 C34 42 42 44 50 46 C58 44 66 42 80 44 C76 62 64 74 50 74 C36 74 24 62 20 44 Z';
    const cp = K.clip(`<path d="${inner}"/>`, 'in');
    s += path(inner, C.mouth);
    s += `<g clip-path="${cp}">` + rect(18, 40, 64, 10, 4, '#FFFFFF') + ell(50, 74, 20, 12, C.tongue) + ell(46, 70, 7, 3, light(C.tongue, 0.4), 'opacity=".6"') + `</g>`;
    s += specDot(K, 28, 40, 8, 3, -10, 0.7) + specDot(K, 66, 38, 6, 2.4, 10, 0.5);
    return svg(K, 'mouth', s);
  },
  gear() {
    const K = kit('ic-gear');
    const c = '#B9B3D6';
    let teeth = '';
    for (let i = 0; i < 8; i++) teeth += rect(42, 6, 16, 22, 6, 'X', `transform="rotate(${i * 45} 50 50)"`);
    const body = (fill, dy = 0) => `<g transform="translate(0 ${dy})">` + teeth.replaceAll('"X"', `"${fill}"`) + `<circle cx="50" cy="50" r="32" fill="${fill}"/></g>`;
    let s = body(shade(c, 0.3), 3) + body(K.ball(c, { cx: 0.4, cy: 0.32, r: 0.75 }));
    s += `<circle cx="50" cy="50" r="12" fill="${shade(c, 0.35)}"/>` + `<circle cx="50" cy="51.5" r="10" fill="${K.ball('#FFF8EC', { tag: 'h' })}"/>`;
    s += specDot(K, 36, 32, 9, 4, -35, 0.6);
    return svg(K, 'gear', s);
  },
};

export const iconNames = Object.keys(ICONS);
const memo = new Map();
export function icon(name) {
  const f = ICONS[name];
  if (!f) return null;
  if (!memo.has(name)) memo.set(name, f());
  return memo.get(name);
}
