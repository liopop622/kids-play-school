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
