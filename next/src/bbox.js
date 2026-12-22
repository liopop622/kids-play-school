// 소품 상자 안에서 그림이 실제로 그려진 몸통 자리(SVG getBBox). 누르는 자리·세기 물건 자리 피하기·겹침 검사가 같이 써요.
// 돌려주는 값: 상자 대비 비율 { cx, cy, w, h } (0~100, 상자 왼쪽 위 기준). 못 재면 null.
const cache = new Map();
export function bodyOf(svg, key) {
  if (key && cache.has(key)) return cache.get(key);
  if (!svg || typeof svg.getBBox !== 'function') return null;
  let b = null;
  try {
    const vb = svg.viewBox?.baseVal; const r = svg.getBBox();
    const W = vb && vb.width ? vb.width : 200, H = vb && vb.height ? vb.height : 200;
    if (r.width && r.height) b = { cx: ((r.x + r.width / 2) / W) * 100, cy: ((r.y + r.height / 2) / H) * 100, w: (r.width / W) * 100, h: (r.height / H) * 100 };
  } catch { b = null; }
  if (b && key) cache.set(key, b);
  return b;
}
// 소품 요소(.prop) 의 몸통을 화면 좌표 사각형으로. 못 재면 상자 전체.
export function bodyRect(el, worldId) {
  const r = el.getBoundingClientRect();
  const svg = el.querySelector('.inner > svg');
  const key = el.dataset.pic + (el.dataset.pic === 'host' ? ':' + worldId : '');
  const b = bodyOf(svg, key);
  if (!b) return { x: r.left, y: r.top, w: r.width, h: r.height };
  const flip = !!el.querySelector('.inner.flip');
  const bw = (Math.min(100, b.w) / 100) * r.width, bh = (Math.min(100, b.h) / 100) * r.height;
  const cx = r.left + ((flip ? 100 - b.cx : b.cx) / 100) * r.width, cy = r.top + (b.cy / 100) * r.height;
  return { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh };
}
// 눈에 보이는 자리(화면 좌표): 숨은 소품은 가림 그림(.cover)의 몸통, 아니면 그림 몸통. 무대 밖 잘림 검사·보정이 써요.
export function visRect(el, worldId) {
  const cover = el.querySelector(':scope > .cover');
  if (cover) {
    const r = cover.getBoundingClientRect();
    const b = bodyOf(cover.querySelector('svg'), 'cover:' + (el.dataset.cover || ''));
    if (!b) return { x: r.left, y: r.top, w: r.width, h: r.height };
    const bw = (Math.min(100, b.w) / 100) * r.width, bh = (Math.min(100, b.h) / 100) * r.height;
    const cx = r.left + (b.cx / 100) * r.width, cy = r.top + (b.cy / 100) * r.height;
    return { x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh };
  }
  return bodyRect(el, worldId);
}

const area = (r) => Math.max(0, r.w) * Math.max(0, r.h);
const inter = (a, b) => ({ x: Math.max(a.x, b.x), y: Math.max(a.y, b.y), w: Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h: Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) });
const coverRect = (cover, id) => {
  const r = cover.getBoundingClientRect();
  const b = bodyOf(cover.querySelector('svg'), 'cover:' + (id || ''));
  if (!b) return { x: r.left, y: r.top, w: r.width, h: r.height };
  const bw = (Math.min(100, b.w) / 100) * r.width, bh = (Math.min(100, b.h) / 100) * r.height;
  return { x: r.left + (b.cx / 100) * r.width - bw / 2, y: r.top + (b.cy / 100) * r.height - bh / 2, w: bw, h: bh };
};
// 그려지는 층 [소품 층, 소품 안 층]. 소품이 자기 쌓임 맥락(transform·z-index)이면 그 안에서만, 아니면(찾기 배치) 자식 z-index 가 무대 층이에요.
function layerOf(node) {
  const z = (x) => Number(getComputedStyle(x).zIndex) || 0;
  const prop = node.closest('.prop'), cs = getComputedStyle(prop);
  return cs.transform !== 'none' || cs.translate !== 'none' || cs.zIndex !== 'auto' ? [z(prop), z(node)] : [z(node), 0];
}
function paintsOver(a, b) {
  const x = layerOf(a), y = layerOf(b);
  if (x[0] !== y[0]) return x[0] > y[0];
  if (x[1] !== y[1]) return x[1] > y[1];
  return !!(b.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING);
}
// 소품 몸통이 "자기보다 앞에 그려진" 가림 그림(자기 것·옆 소품 것 모두)에 덮인 비율(0~1, 모두 합쳐 격자로 셈)
export function coveredRatio(el, worldId) {
  const me = bodyRect(el, worldId);
  if (!area(me)) return 0;
  const peek = el.querySelector(':scope > .peek');
  const over = [];
  for (const other of el.parentElement.querySelectorAll('.prop')) {
    const cover = other.querySelector(':scope > .cover');
    if (!cover || other.classList.contains('gone')) continue;
    if (paintsOver(cover, peek)) over.push(coverRect(cover, other.dataset.cover));
  }
  if (!over.length) return 0;
  const N = 20;
  let hit = 0;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = me.x + (me.w * (i + 0.5)) / N, y = me.y + (me.h * (j + 0.5)) / N;
    if (over.some((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)) hit++;
  }
  return hit / (N * N);
}
// 소품 몸통이 box(무대) 안에 들어온 비율
export function shownRatio(el, box, worldId) {
  const me = bodyRect(el, worldId), r = box.getBoundingClientRect();
  return area(me) ? area(inter(me, { x: r.left, y: r.top, w: r.width, h: r.height })) / area(me) : 0;
}
// 그림이 viewBox 밖(머리 위 친구 등)으로 나가면 viewBox 를 넓혀 통째로 상자 안에 들어오게. 판 카드·스티커·말풍선이 써요.
export function fitViewBox(box, pad = 8) {
  const svg = box?.querySelector('svg');
  if (!svg?.getBBox) return;
  const vb = svg.viewBox?.baseVal;
  const W = vb?.width || 200, H = vb?.height || 200;
  let b; try { b = svg.getBBox(); } catch { return; }
  if (!b.width || (b.x >= pad && b.y >= pad && b.x + b.width <= W - pad && b.y + b.height <= H - pad)) return;
  const l = Math.min(0, b.x - pad), t = Math.min(0, b.y - pad), r = Math.max(W, b.x + b.width + pad), btm = Math.max(H, b.y + b.height + pad);
  const side = Math.max(r - l, btm - t);
  svg.setAttribute('viewBox', [(l + r - side) / 2, btm - side, side, side].map((n) => +n.toFixed(1)).join(' '));
  svg.style.overflow = 'visible';
}
