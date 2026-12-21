// next/art/kit.js — 그림 공통 도구 (스타일 가이드 production/art/STYLE.md 의 숫자를 코드로 옮긴 것)
// 모든 그림은 이 도구의 재질(그라데이션)만 써서 같은 빛을 받는다. 필터(blur) 없음: 아이폰에서 애니메이션이 느려지지 않게.

// ---------- 공통 팔레트 ----------
export const C = {
  ink: '#2B2440',      // 글자·입선·눈동자 계열
  pupil: '#1F1A33',
  mouth: '#5B1F35',
  tongue: '#FF7B95',
  blush: '#FF8FA3',
  eyeWhite: '#FFFFFF',
  cream1: '#FFF8EC', cream2: '#FFEFD6',
  shadow: '#3A2A4A',   // 바닥 그림자 색
  rim: '#BFD6FF',      // 먼 가장자리 차가운 반사광
  glassTop: '#8FB4FF', glassMid: '#3D4F9A', glassBot: '#252A5E',
  chrome: '#DDE3EE', tyre: '#2E2A3A', hub: '#F4F5F9',
};

// 월드 색 1쌍 (UI 카드 그라데이션과 주인공 주색)
export const WORLD = {
  ko:  { c1: '#FFC93C', c2: '#FF8A3D' },
  en:  { c1: '#2EC9C3', c2: '#3478E0' },
  num: { c1: '#9A7BF2', c2: '#4A3FA8' },
};

// ---------- 색 계산 ----------
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
// 밝게: 따뜻한 흰빛(#FFFAF2) 쪽으로 t만큼
export const light = (c, t) => mix(c, '#FFFAF2', t);
// 어둡게: 회색으로 탁해지지 않게 R은 덜, G는 더 빼서 따뜻하고 진한 그림자색 (STYLE.md "그림자색")
export const shade = (c, t) => { const A = hex(c); return toHex([A[0] * (1 - t * 0.7), A[1] * (1 - t * 1.0), A[2] * (1 - t * 0.82)]); };

export const r1 = v => Math.round(v * 10) / 10;

// ---------- 그림 1장 단위 도구: <defs>를 모으고 재질 url을 돌려준다 ----------
export function kit(name) {
  const P = 'k' + name + '-';
  const defs = []; const seen = {};
  let n = 0;
  const add = (id, s) => { if (!seen[id]) { seen[id] = 1; defs.push(s); } return `url(#${id})`; };
  const K = {
    P,
    // 둥근 덩어리(머리·몸·과일): 왼쪽 위 하이라이트 → 고유색 → 오른쪽 아래 진한 그림자 → 가장자리 차가운 반사
    ball(c, o = {}) {
      const cx = o.cx ?? 0.4, cy = o.cy ?? 0.36, fx = o.fx ?? 0.32, fy = o.fy ?? 0.24, r = o.r ?? 0.72;
      const id = P + 'b' + c.slice(1) + (o.tag || '');
      return add(id, `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">` +
        `<stop offset="0" stop-color="${light(c, 0.5)}"/><stop offset=".22" stop-color="${light(c, 0.2)}"/>` +
        `<stop offset=".5" stop-color="${c}"/><stop offset=".8" stop-color="${shade(c, 0.2)}"/>` +
        `<stop offset=".94" stop-color="${shade(c, 0.32)}"/><stop offset="1" stop-color="${mix(shade(c, 0.22), C.rim, 0.4)}"/></radialGradient>`);
    },
    // 원기둥(다리·꼬리·팔): 왼쪽 밝음 → 오른쪽 어두움 → 끝에 차가운 반사. ang = 기둥이 기울어진 각도
    cyl(c, ang = 0) {
      const id = P + 'c' + c.slice(1) + (ang ? 'r' + ang : '');
      return add(id, `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"${ang ? ` gradientTransform="rotate(${ang} .5 .5)"` : ''}>` +
        `<stop offset="0" stop-color="${shade(c, 0.06)}"/><stop offset=".24" stop-color="${light(c, 0.28)}"/><stop offset=".52" stop-color="${c}"/>` +
        `<stop offset=".86" stop-color="${shade(c, 0.28)}"/><stop offset="1" stop-color="${mix(shade(c, 0.22), C.rim, 0.35)}"/></linearGradient>`);
    },
    // 평면(탈것 판): 위 밝음(top) → 아래 어두움(bot). 위·아래 개념은 그 평면의 지역 좌표 기준
    plane(c, top = 0.25, bot = 0.18, ang = 0) {
      const id = P + 'p' + c.slice(1) + Math.round(top * 100) + '_' + Math.round(bot * 100) + '_' + ang;
      return add(id, `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"${ang ? ` gradientTransform="rotate(${ang} .5 .5)"` : ''}>` +
        `<stop offset="0" stop-color="${light(c, top)}"/><stop offset=".45" stop-color="${c}"/>` +
        `<stop offset=".9" stop-color="${shade(c, bot)}"/><stop offset="1" stop-color="${shade(c, bot * 1.3)}"/></linearGradient>`);
    },
    get glass() {
      return add(P + 'gl', `<linearGradient id="${P}gl" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${C.glassTop}"/>` +
        `<stop offset=".42" stop-color="${C.glassMid}"/><stop offset="1" stop-color="${C.glassBot}"/></linearGradient>`);
    },
    get chrome() {
      return add(P + 'ch', `<linearGradient id="${P}ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/>` +
        `<stop offset=".45" stop-color="${C.chrome}"/><stop offset=".6" stop-color="#A9B1C6"/><stop offset="1" stop-color="#E9EDF5"/></linearGradient>`);
    },
    get tyre() {
      return add(P + 'ty', `<radialGradient id="${P}ty" cx=".42" cy=".4" r=".62"><stop offset=".55" stop-color="#4A4560"/>` +
        `<stop offset=".85" stop-color="${C.tyre}"/><stop offset="1" stop-color="#1A1726"/></radialGradient>`);
    },
    // 유리 (사용자 좌표): 앞유리와 웃는 눈의 아래 눈꺼풀이 같은 색으로 이어지게
    glassU(x, y, w, h) {
      const id = P + 'gu' + [x, y, w, h].map(Math.round).join('_');
      return add(id, `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${r1(x + w * 0.25)}" y2="${y + h}"><stop offset="0" stop-color="${C.glassTop}"/>` +
        `<stop offset=".42" stop-color="${C.glassMid}"/><stop offset="1" stop-color="${C.glassBot}"/></linearGradient>`);
    },
    // 흰 하이라이트(광택): 중심 85% → 0
    get spec() {
      return add(P + 'sp', `<radialGradient id="${P}sp"><stop offset="0" stop-color="#fff" stop-opacity=".85"/>` +
        `<stop offset=".45" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`);
    },
    // 바닥 접지 그림자
    get ground() {
      return add(P + 'gd', `<radialGradient id="${P}gd"><stop offset="0" stop-color="${C.shadow}" stop-opacity=".34"/>` +
        `<stop offset=".55" stop-color="${C.shadow}" stop-opacity=".14"/><stop offset="1" stop-color="${C.shadow}" stop-opacity="0"/></radialGradient>`);
    },
    // 부품이 맞닿는 곳의 어두움(AO)
    get ao() {
      return add(P + 'ao', `<radialGradient id="${P}ao"><stop offset="0" stop-color="#2A1532" stop-opacity=".38"/>` +
        `<stop offset=".5" stop-color="#2A1532" stop-opacity=".14"/><stop offset="1" stop-color="#2A1532" stop-opacity="0"/></radialGradient>`);
    },
    get blush() {
      return add(P + 'bl', `<radialGradient id="${P}bl"><stop offset="0" stop-color="${C.blush}" stop-opacity=".55"/>` +
        `<stop offset="1" stop-color="${C.blush}" stop-opacity="0"/></radialGradient>`);
    },
    // 흰자: 구처럼 오른쪽 아래가 살짝 회보라
    get eyeW() {
      return add(P + 'ew', `<radialGradient id="${P}ew" cx=".42" cy=".42" r=".62"><stop offset="0" stop-color="#FFFFFF"/>` +
        `<stop offset=".72" stop-color="#FBFAFD"/><stop offset="1" stop-color="#D6D2E4"/></radialGradient>`);
    },
    get lid() {
      return add(P + 'ld', `<linearGradient id="${P}ld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2F5A" stop-opacity=".22"/>` +
        `<stop offset=".3" stop-color="#3A2F5A" stop-opacity="0"/></linearGradient>`);
    },
    // 여러 색으로 된 물건(공)에 덮는 공통 입체 음영
    // 면이 살짝 부풀어 보이게 덮는 음영 (roundBox 면마다, 면 안에서만)
    get puff() {
      return add(P + 'pf', `<radialGradient id="${P}pf" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".26"/>` +
        `<stop offset=".45" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".8" stop-color="#2A1532" stop-opacity=".04"/><stop offset="1" stop-color="#2A1532" stop-opacity=".16"/></radialGradient>`);
    },
    get over() {
      return add(P + 'ov', `<radialGradient id="${P}ov" cx=".38" cy=".34" r=".72" fx=".3" fy=".24"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".55"/>` +
        `<stop offset=".35" stop-color="#FFFFFF" stop-opacity=".08"/><stop offset=".6" stop-color="#2A1532" stop-opacity="0"/>` +
        `<stop offset=".92" stop-color="#2A1532" stop-opacity=".28"/><stop offset="1" stop-color="${C.rim}" stop-opacity=".35"/></radialGradient>`);
    },
    // 바닥에서 올라오는 따뜻한 반사광 (몸 아래쪽 30%)
    get bounce() {
      return add(P + 'bn', `<linearGradient id="${P}bn" x1="0" y1="0" x2="0" y2="1"><stop offset=".66" stop-color="#FFE4B5" stop-opacity="0"/>` +
        `<stop offset="1" stop-color="#FFE4B5" stop-opacity=".3"/></linearGradient>`);
    },
    // 임의 그라데이션 (배경용)
    lin(stops, x2 = 0, y2 = 1, tag = '') {
      const id = P + 'l' + (tag || ++n);
      return add(id, `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">` +
        stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('') + `</linearGradient>`);
    },
    rad(stops, o = {}, tag = '') {
      const id = P + 'r' + (tag || ++n);
      return add(id, `<radialGradient id="${id}" cx="${o.cx ?? 0.5}" cy="${o.cy ?? 0.5}" r="${o.r ?? 0.5}"${o.fx != null ? ` fx="${o.fx}" fy="${o.fy}"` : ''}${o.user ? ' gradientUnits="userSpaceOnUse"' : ''}>` +
        stops.map(([of, c, a]) => `<stop offset="${of}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('') + `</radialGradient>`);
    },
    clip(shape, tag) {
      const id = P + 'cp' + (tag || ++n);
      return add(id, `<clipPath id="${id}">${shape}</clipPath>`);
    },
    svg(body, vb = '0 0 200 200', cls = 'art') {
      return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${vb}"><defs>${defs.join('')}</defs>${body}</svg>`;
    },
  };
  return K;
}

// ---------- 그리기 조각 ----------
export const ell = (cx, cy, rx, ry, fill, x = '') => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${fill}"${x ? ' ' + x : ''}/>`;
export const path = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`;
export const rect = (x, y, w, h, rx, fill, e = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(rx)}" fill="${fill}"${e ? ' ' + e : ''}/>`;
export const rot = (a, x, y) => `transform="rotate(${a} ${x} ${y})"`;

// 광택점: 흰 타원 (rot도 받음)
export const specDot = (K, cx, cy, rx, ry, a = -25, op = 0.75) => ell(cx, cy, rx, ry, K.spec, `opacity="${op}" ${rot(a, cx, cy)}`);
// 바닥 그림자 (STYLE: 폭 = 발자국 폭 x 1.15, 높이 = 폭 x 0.13)
export const groundShadow = (K, cx, cy, rx, op = 1) => ell(cx, cy, rx, rx * 0.13, K.ground, op !== 1 ? `opacity="${op}"` : '') + ell(cx, cy, rx * 0.55, rx * 0.07, K.ground, `opacity="${op}"`);
// 탈것 바닥 그림자: 바퀴 아래 땅(drop = 몸 아래에서 땅까지)의 발자국 가운데에, 길이축 기울기(-10도)로
export function vShadow(K, b, drop) {
  const c = box3(b).p(b.L / 2, b.W / 2, -drop);
  return `<g transform="rotate(-10 ${r1(c[0])} ${r1(c[1])})">` + ell(c[0], c[1], b.L * 0.66, b.W * 0.34, K.ground) + ell(c[0], c[1], b.L * 0.42, b.W * 0.16, K.ground) + `</g>`;
}
export const aoDot = (K, cx, cy, rx, ry) => ell(cx, cy, rx, ry, K.ao);

// 다리·팔: 위가 둥근 원기둥(캡슐), 아래로 살짝 가늘어짐(taper). 평평한 윗면 금지 (STYLE "비율")
export function leg(K, x, y0, y1, w, c, taper = 0.86) {
  const a = w / 2, b = w * taper / 2;
  return `<path d="M${r1(x - a)} ${r1(y0 + a)} A${r1(a)} ${r1(a)} 0 0 1 ${r1(x + a)} ${r1(y0 + a)} L${r1(x + b)} ${r1(y1)} Q${r1(x)} ${r1(y1 + b * 0.5)} ${r1(x - b)} ${r1(y1)} Z" fill="${K.cyl(c)}"/>`;
}

// ---------- 눈 (STYLE "눈·얼굴") ----------
// e: {x, y, r, skin?} r = 흰자 가로 반지름. 세로 = r*1.16. 눈동자 = r*0.56 x r*0.66, look=[dx,dy] (-1..1) 방향으로 r*0.34 이동
// mood: idle | talk | happy | think | blink
export function eyes(K, list, look = [-0.25, 0.05], mood = 'idle', skin = '#FFFFFF') {
  let s = '<g class="eyes">';
  list.forEach((e, i) => {
    const rx = e.r, ry = e.r * 1.16;
    const lk = mood === 'think' ? [0.45, -0.7] : look;
    const px = e.x + lk[0] * rx * 0.34, py = e.y + lk[1] * ry * 0.34;
    const shape = `<ellipse cx="${r1(e.x)}" cy="${r1(e.y)}" rx="${r1(rx)}" ry="${r1(ry)}"/>`;
    const cp = K.clip(shape, `e${i}_${Math.round(e.x)}_${Math.round(e.y)}`);
    s += `<g clip-path="${cp}">` + ell(e.x, e.y, rx, ry, K.eyeW) +
      `<g class="pupil">` + ell(px, py, rx * 0.56, ry * 0.57, C.pupil) + `</g>` +
      ell(e.x, e.y, rx, ry, K.lid);
    // 행복: 아래 눈꺼풀이 올라와 반달 눈. 눈 색이 아니라 피부색 덮개
    if (mood === 'happy') s += ell(e.x, e.y + ry * 1.32, rx * 1.5, ry * 0.78, e.skin || skin);
    s += `</g>`;
  });
  return s + '</g>';
}

// 눈썹: 둥근 짧은 선. mood로 기울기
export function brows(list, mood = 'idle', col = C.ink) {
  let s = '<g class="brows">';
  list.forEach((b, i) => {
    let lift = mood === 'happy' ? -3 : mood === 'think' && i === 1 ? -4 : 0;
    let tilt = mood === 'think' ? (i === 1 ? -8 : 6) : (i === 0 ? 6 : -6);
    if (mood === 'idle' || mood === 'talk') tilt = i === 0 ? 4 : -4;
    const y = b.y + lift, w = b.w;
    s += `<path d="M${r1(b.x - w / 2)} ${r1(y + 1.5)} Q${r1(b.x)} ${r1(y - 2.6)} ${r1(b.x + w / 2)} ${r1(y + 1.5)}" fill="none" stroke="${col}" stroke-width="${r1(b.t || 3.4)}" stroke-linecap="round" ${rot(tilt, b.x, y)}/>`;
  });
  return s + '</g>';
}

// 입: cx, cy 중심, w 폭. idle=웃는 작은 입(열림), talk=동그란 열린 입, happy=크게 웃음, think=작은 비뚤 선
export function mouth(K, cx, cy, w, mood = 'idle', col = {}) {
  const h = w * 0.5;
  const M = col.mouth || C.mouth, T = col.tongue || C.tongue;
  let d;
  if (mood === 'talk') {
    return `<g class="mouth">` + ell(cx, cy + h * 0.15, w * 0.32, h * 0.62, M) +
      ell(cx, cy + h * 0.5, w * 0.2, h * 0.24, T) + `</g>`;
  }
  if (mood === 'think') {
    return `<g class="mouth"><path d="M${r1(cx - w * 0.3)} ${r1(cy + 1)} Q${r1(cx)} ${r1(cy - 2)} ${r1(cx + w * 0.28)} ${r1(cy - 3)}" fill="none" stroke="${M}" stroke-width="${r1(Math.max(2.4, w * 0.1))}" stroke-linecap="round"/></g>`;
  }
  const ww = mood === 'happy' ? w * 1.15 : w, hh = mood === 'happy' ? h * 1.25 : h * 0.8;
  d = `M${r1(cx - ww / 2)} ${r1(cy)} Q${r1(cx)} ${r1(cy - hh * 0.12)} ${r1(cx + ww / 2)} ${r1(cy)} Q${r1(cx + ww * 0.36)} ${r1(cy + hh)} ${r1(cx)} ${r1(cy + hh)} Q${r1(cx - ww * 0.36)} ${r1(cy + hh)} ${r1(cx - ww / 2)} ${r1(cy)}Z`;
  const cp = K.clip(`<path d="${d}"/>`, `m${Math.round(cx)}_${Math.round(cy)}_${mood}`);
  return `<g class="mouth"><path d="${d}" fill="${M}"/><g clip-path="${cp}">` +
    ell(cx, cy + hh * 1.0, ww * 0.3, hh * 0.5, T) + `</g></g>`;
}

// ---------- 3/4 상자 투영 (탈것·로봇·집) ----------
// O = 앞-가까운-아래 모서리 화면 좌표, A = 길이축(화면 오른쪽 위로), B = 폭축(화면 왼쪽 위로), 높이는 화면 위
// 평면마다 SVG matrix를 돌려준다. 지역 좌표는 x→, y↓(위 모서리가 0).
export function box3(o) {
  const { O, A, B, L, W, H } = o;
  const p = (u, v, h) => [O[0] + u * A[0] + v * B[0], O[1] + u * A[1] + v * B[1] - h];
  return {
    p,
    // 옆면(v=0): x=u(0..L), y=0(위)..H(아래)
    side: `matrix(${A[0]} ${A[1]} 0 1 ${r1(O[0])} ${r1(O[1] - H)})`,
    // 앞면(u=0): x=v(0..W) 오른쪽(가까운 모서리)에서 왼쪽으로, y=0..H
    front: `matrix(${B[0]} ${B[1]} 0 1 ${r1(O[0])} ${r1(O[1] - H)})`,
    // 윗면: x=u, y=v
    top: `matrix(${A[0]} ${A[1]} ${B[0]} ${B[1]} ${r1(O[0])} ${r1(O[1] - H)})`,
    hull() {
      const pts = [p(0, 0, 0), p(L, 0, 0), p(L, 0, H), p(L, W, H), p(0, W, H), p(0, W, 0)];
      return pts.map(q => q.map(r1).join(',')).join(' ');
    },
  };
}

// 둥근 상자 한 덩어리 (STYLE 3절 "둥근 장난감 모서리", v2):
//  1) 외곽 실루엣을 굵은 round stroke로 칠해 모서리를 둥글린다. 실루엣 색은 위 밝게 → 아래 진하게(세로 그라데이션)라
//     위 모서리는 빛을 받고 아래 모서리는 그늘져 "둥글게 말린 모서리"로 읽힌다.
//  2) 면 3개는 inset 안쪽에 rx 큰 둥근 사각으로.
//  3) 빛 받는 위 모서리 2개(앞-위, 옆-위)에 흰 광택선, 아래 모서리에 진한 접힘선.
// paint: {side, front, top} 각 면 채움. extra: {side, front, top} 지역좌표 안의 그림 문자열
export function roundBox(K, o, c, extra = {}, opt = {}) {
  const b = box3(o);
  const { L, W, H } = o; const rw = opt.round ?? 10; const i = opt.inset ?? Math.max(2.5, rw * 0.32); const rr = opt.r ?? 8;
  const eg = K.lin([[0, light(c, 0.42)], [0.5, light(c, 0.12)], [1, shade(c, 0.28)]], 0, 1, 'eg' + c.slice(1));
  let s = `<polygon points="${b.hull()}" fill="${eg}" stroke="${eg}" stroke-width="${rw}" stroke-linejoin="round"/>`;
  const pf = (w, h) => opt.puff === false ? '' : rect(i, i, w - 2 * i, h - 2 * i, rr, K.puff);
  s += `<g transform="${b.top}">${rect(i, i, L - 2 * i, W - 2 * i, rr, opt.topFill || K.plane(light(c, 0.3), 0.25, 0.05, -90))}${pf(L, W)}${extra.top || ''}</g>`;
  s += `<g transform="${b.front}">${rect(i, i, W - 2 * i, H - 2 * i, rr, opt.frontFill || K.plane(light(c, 0.1), 0.2, 0.14))}${pf(W, H)}${extra.front || ''}</g>`;
  s += `<g transform="${b.side}">${rect(i, i, L - 2 * i, H - 2 * i, rr, opt.sideFill || K.plane(c, 0.18, 0.22))}${pf(L, H)}${extra.side || ''}</g>`;
  if (opt.bevel !== false) {
    const P = (u, v, h) => b.p(u, v, h).map(r1).join(',');
    const k = Math.min(rr, L * 0.2, W * 0.2, H * 0.2);
    // 앞-위 모서리, 옆-위 모서리 (빛 쪽) 광택선: 끝은 둥근 모서리 안쪽에서 멈춘다
    s += `<polyline points="${P(0, W - k, H)} ${P(0, 0, H)} ${P(L - k, 0, H)}" fill="none" stroke="#FFFFFF" stroke-width="${r1(Math.max(1.6, rw * 0.26))}" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
    // 앞-옆 세로 모서리: 가까운 모서리라 가장 밝게
    s += `<polyline points="${P(0, 0, H - k)} ${P(0, 0, k)}" fill="none" stroke="#FFFFFF" stroke-width="${r1(Math.max(1.4, rw * 0.2))}" stroke-linecap="round" opacity=".35"/>`;
  }
  return s;
}

// 그림 전체를 바닥 기준점(cx, cy) 둘레로 키우거나 줄인다 (STYLE 1절 "차지하는 크기" 맞춤용)
export const scaleAt = (body, k, cx = 100, cy = 176) => `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${body}</g>`;
