// next/art/kit3.js — 아트 v3 (캐릭터 시트 기준) 재질·얼굴 조각. 규칙: production/art/STYLE.md
// 윤기 있는 밝은 2.5D: 테두리 없음, 왼쪽 위 흰 광택, 큰 검은 눈 + 흰 반사점 2개, 분홍 볼, 혀 보이는 입.

// 고유색 3단: [밝은 면, 고유색, 그늘]. 그늘은 회색이 아니라 같은 계열의 진한 색 (흰색만 연보라)
export const P = {
  yellow: ['#FFDD55', '#FFC21A', '#F59A0C'],
  red: ['#FF8A78', '#F95A4C', '#DA3440'],
  blue: ['#8CCBFF', '#57A5F8', '#2F6FD6'],
  orange: ['#FFC98A', '#F9A54E', '#E27C2C'],
  brown: ['#C98560', '#A9633F', '#86462C'],
  grey: ['#C6CCF2', '#A3ABE0', '#7F84C4'],
  white: ['#FFFFFF', '#FBF8FC', '#D9D3F0'],
  cream: ['#FFFDF6', '#FFF1DC', '#F0D3B6'],
  pink: ['#FFD3DC', '#FFAFC0', '#F0859E'],
  lemon: ['#FFFBB0', '#FFEA3D', '#EFC400'], // 노란 물고기 (주황과 확실히 다른 레몬색)
  snow: ['#FFFFFF', '#F4F0FB', '#BDB4E2'], // 흰 토끼: 밝은 땅에 묻히지 않게 그늘이 조금 더 진함
  green: ['#B9EC8C', '#86D45F', '#55B047'],
  violet: ['#D3A8FF', '#A86CEB', '#7A43C4'],
  dark: ['#8A8696', '#66626F', '#45414F'],
  tyre: ['#6E6A7A', '#4B4756', '#2F2C39'],
  glass: ['#F2FAFF', '#DBEFFD', '#B5DAF7'],
};
export const INK = '#1B1A28', BLUSH = '#FF9FAE', MOUTH = '#8F2E22', TONGUE = '#FC8F7A', SHADOW = '#7A6FA8';

const r = v => Math.round(v * 10) / 10;
export function kit3(name) {
  const pre = 'v3' + name + '-';
  const defs = new Map();
  const def = (id, s) => { if (!defs.has(id)) defs.set(id, s); return `url(#${id})`; };
  const stops = a => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op === undefined ? '' : ` stop-opacity="${op}"`}/>`).join('');
  const K = {
    // 둥근 덩어리
    ball(k) {
      const [l, c, d] = P[k], id = pre + 'b-' + k;
      return def(id, `<radialGradient id="${id}" cx=".4" cy=".32" r=".74">${stops([[0, l], [0.55, c], [1, d]])}</radialGradient>`);
    },
    // 위에서 아래로 (판·몸통)
    down(k) {
      const [l, c, d] = P[k], id = pre + 'd-' + k;
      return def(id, `<linearGradient id="${id}" x1="0" y1="0" x2=".15" y2="1">${stops([[0, l], [0.45, c], [1, d]])}</linearGradient>`);
    },
    lin(tag, list, x2 = 0, y2 = 1) {
      const id = pre + tag;
      return def(id, `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`);
    },
    // 그림 좌표로 정한 그라데이션 (끝 색이 밖으로 이어짐: 화면 끝까지 그리는 지도용)
    linU(tag, list, y1, y2) {
      const id = pre + tag;
      return def(id, `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">${stops(list)}</linearGradient>`);
    },
    // 되풀이 장식: 한 번만 정의하고 <use> 로 (tag 마다 처음 정의를 씀)
    sym(tag, make) {
      const id = pre + 's-' + tag;
      if (!defs.has(id)) { const body = make(); defs.set(id, `<g id="${id}">${body}</g>`); }
      return (x, y, k = 1) => `<use href="#${id}" transform="translate(${r(x)} ${r(y)}) scale(${Math.round(k * 100) / 100})"/>`;
    },
    rad(tag, list) {
      const id = pre + tag;
      return def(id, `<radialGradient id="${id}">${stops(list)}</radialGradient>`);
    },
    svg: (body, vb = '0 0 200 200', cls = 'art') =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="${cls}"><defs>${[...defs.values()].join('')}</defs>${body}</svg>`,
  };
  return K;
}

export const el = (cx, cy, rx, ry, fill, x = '') => `<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(rx)}" ry="${r(ry)}" fill="${fill}"${x ? ' ' + x : ''}/>`;
export const rc = (x, y, w, h, rx, fill, e = '') => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${r(rx)}" fill="${fill}"${e ? ' ' + e : ''}/>`;
export const pa = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x ? ' ' + x : ''}/>`;
export const ln = (d, color, w, x = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x ? ' ' + x : ''}/>`;
export const turn = (a, x, y) => `transform="rotate(${a} ${r(x)} ${r(y)})"`;

// 광택: 길쭉한 흰 알약 + 옆에 작은 점 (왼쪽 위)
export const gloss = (cx, cy, rx, ry, a = -32, op = 0.7) =>
  el(cx, cy, rx, ry, '#FFFFFF', `opacity="${op}" ${turn(a, cx, cy)}`) + el(cx - rx * 0.95, cy + ry * 2.4, ry * 0.55, ry * 0.55, '#FFFFFF', `opacity="${op}"`);

// 바닥 그림자: 연보라, 부드럽게
export const shadow = (K, cx, cy, rx, ry = rx * 0.13) => el(cx, cy, rx, ry, K.rad('sh', [[0, SHADOW, 0.34], [0.6, SHADOW, 0.18], [1, SHADOW, 0]]));

// 큰 눈: 검은 타원 + 흰 반사점 2개 (큰 것 위, 작은 것 아래)
export const eye = (x, y, rx, ry = rx * 1.18) =>
  el(x, y, rx, ry, INK) + el(x + rx * 0.02, y - ry * 0.45, rx * 0.36, rx * 0.36, '#FFFFFF') + el(x + rx * 0.34, y + ry * 0.42, rx * 0.16, rx * 0.16, '#FFFFFF', 'opacity=".85"');
export const eyesG = list => `<g class="eyes">${list.map(e => eye(...e)).join('')}</g>`;

export const blush = (K, x, y, rx) => el(x, y, rx, rx * 0.66, K.rad('bl', [[0, BLUSH, 0.95], [0.65, BLUSH, 0.6], [1, BLUSH, 0]]));

// 웃으며 벌린 입: 위는 납작, 아래는 둥글게, 안에 혀
export function smile(x, y, w, h) {
  const d = `M${r(x - w / 2)} ${r(y)} Q${r(x)} ${r(y + h * 0.22)} ${r(x + w / 2)} ${r(y)} C${r(x + w * 0.44)} ${r(y + h * 1.25)} ${r(x - w * 0.44)} ${r(y + h * 1.25)} ${r(x - w / 2)} ${r(y)} Z`;
  return `<g class="mouth">` + pa(d, MOUTH, `stroke="${MOUTH}" stroke-width="1.6" stroke-linejoin="round"`) +
    pa(`M${r(x - w * 0.28)} ${r(y + h * 0.72)} C${r(x - w * 0.14)} ${r(y + h * 0.38)} ${r(x + w * 0.16)} ${r(y + h * 0.42)} ${r(x + w * 0.28)} ${r(y + h * 0.72)} C${r(x + w * 0.1)} ${r(y + h * 0.98)} ${r(x - w * 0.1)} ${r(y + h * 0.98)} ${r(x - w * 0.28)} ${r(y + h * 0.72)} Z`, TONGUE) + `</g>`;
}
