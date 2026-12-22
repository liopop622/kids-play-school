// 그림: next/art/index.js 의 pic/host/scene 을 써요. 모듈이 없거나 null 이면 회색 자리표시.
import { qalog } from './qalog.js';

let art = null;
export async function loadArt() {
  try { art = await import('../art/index.js'); } catch { art = null; }
  return !!art;
}
export function artLoaded() { return !!art; }
export function artIds() { try { return Array.isArray(art?.ids) ? art.ids.slice() : []; } catch { return []; } }

function call(fn, ...a) {
  try { const s = art && typeof art[fn] === 'function' ? art[fn](...a) : null; return typeof s === 'string' && s.trim() ? s : null; }
  catch { return null; }
}

function holder(w, h, round) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" data-missing="1">
<rect x="${w * 0.04}" y="${h * 0.04}" width="${w * 0.92}" height="${h * 0.92}" rx="${round ? w * 0.2 : 24}" fill="#D9D4CC" stroke="#BDB6AB" stroke-width="${w * 0.02}" stroke-dasharray="${w * 0.05} ${w * 0.04}"/>
<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) * 0.12}" fill="#BDB6AB"/></svg>`;
}

export function pic(id) {
  const s = call('pic', id);
  if (s) return s;
  qalog.missingArt.add('pic:' + id);
  return holder(200, 200, true);
}
export function host(world, mood = 'idle') {
  const s = call('host', world, mood) || (mood !== 'idle' ? call('host', world, 'idle') : null);
  if (s) return s;
  qalog.missingArt.add(`host:${world}:${mood}`);
  return holder(200, 200, true);
}
// 판 대표 그림: 판 데이터의 cover(그림 id), 없으면 첫 소품 장면의 가장 큰 소품. 'host' 는 그 월드 주인공.
export function levelArt(data, worldId) {
  const props = data.scenes?.find((s) => s.props && s.props.length)?.props || [];
  const main = data.cover || props.slice().sort((a, b) => (b.s || 1) - (a.s || 1))[0]?.pic;
  return !main || main === 'host' ? host(worldId, 'happy') : pic(main);
}
// 배경은 가운데를 기준으로 잘라서 칸을 꽉 채워요(계약: 잘려도 되게 그림).
function slice(svg) {
  return svg.replace(/<svg\b([^>]*)>/, (m, a) => (/preserveAspectRatio=/.test(a) ? m : `<svg${a} preserveAspectRatio="xMidYMid slice">`));
}
// 세기 장면은 셀 수 있어 보이는 큰 장식(별·구름·해·달 등)을 뺀 배경을 써요: art 계약 scene(bgId, { decor:false }) 또는 sceneDecor(bgId, false).
export function decorOffSupported() {
  try { return !!art && (typeof art.sceneDecor === 'function' || (typeof art.scene === 'function' && art.scene.length >= 2)); } catch { return false; }
}
export function scene(bg, opts) {
  let s = null;
  if (opts && opts.decor === false && decorOffSupported()) s = typeof art.sceneDecor === 'function' ? call('sceneDecor', bg, false) : call('scene', bg, { decor: false });
  s = s || call('scene', bg);
  if (s) return slice(s);
  qalog.missingArt.add('scene:' + bg);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" data-missing="1">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8E4DC"/><stop offset="1" stop-color="#CFC8BC"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#g)"/><rect y="720" width="1600" height="280" fill="#BDB6AB"/></svg>`;
}
// 시작·홈의 한 장면 조각(art 의 homeArt(part)). 없으면 빈 문자열 → 바탕색만.
export function homeArt(part) { return call('homeArt', part) || ''; }
// UI 아이콘 (계약: icon(name), viewBox 0 0 100 100). 없으면 null → 엔진 자체 아이콘.
// 버스 창 칸 [{x,y,w,h}] 0~1 (없으면 [])
export function busWindows(id) { try { const r = art && typeof art.busWindows === 'function' ? art.busWindows(id) : []; return Array.isArray(r) ? r : []; } catch { return []; } }
export function icon(name) { return call('icon', name); }
// 배경의 물 영역 [위, 아래] (scene viewBox 0~1000). art 가 sceneWater(bgId) 를 내보내면 그것, 없으면 아래 표. 물이 없거나 온통 물속이면 null.
const WATER = { beach: [548, 778] };
export function water(bg) {
  let a = null;
  try { a = art && typeof art.sceneWater === 'function' ? art.sceneWater(bg) : null; } catch { a = null; }
  if (!Array.isArray(a) || a.length < 2) return WATER[bg] || null;
  return a.map((v) => (Number(v) <= 1 ? Number(v) * 1000 : Number(v)));
}
// 좌우가 있는 물(연못)의 가로 범위 [왼, 오른] (scene viewBox 0~1600). 바다는 null(전체 폭).
const WATER_X = { 'park-pond': [424, 1096] };
export function waterSpan(bg) { return WATER_X[bg] || null; }
// 배경의 바닥선 높이(scene viewBox 0~1000 단위, 또는 0~1 비율). art 가 sceneGround(bgId) 를 내보내면 그것, 없으면 840(84%).
export const GROUND_DEFAULT = 840;
export function ground(bg) {
  let g = null;
  try { g = art && typeof art.sceneGround === 'function' ? Number(art.sceneGround(bg)) : null; } catch { g = null; }
  if (!Number.isFinite(g) || g <= 0) return GROUND_DEFAULT;
  if (g <= 1) return g * 1000;
  if (g <= 100) return g * 10;
  return Math.min(1000, g);
}
// 그림이 있는지(검사용, 기록 남기지 않음)
export function has(kind, ...a) { return !!call(kind, ...a); }

// 그림 지도(T-019): art 가 worldMap(worldId, shape) 와 mapSpots(worldId, shape) 를 내보내면 지도 화면이 그림 지도가 돼요. 없으면 null → 카드 지도.
//  worldMap: 길까지 그린 배경 SVG (viewBox 자유, 엔진이 비율대로 맞춰 넣음). shape = 'portrait' | 'landscape'(무시해도 됨)
//  mapSpots: 지역 표지의 발치 [{ x, y }] — 그림 너비·높이의 비율(0~1) 또는 %, 배열 순서 = 지역 순서(최대 4개). 엔진은 이 점 위쪽을 누를 곳으로, 점 아래에 별·자물쇠를 올려요.
export function worldMap(worldId, shape = 'portrait') {
  const svg = call('worldMap', worldId, shape);
  const spots = mapSpots(worldId, shape);
  if (!svg || !spots) return null;
  const m = /viewBox="\s*([\d.+-]+)[\s,]+([\d.+-]+)[\s,]+([\d.+-]+)[\s,]+([\d.+-]+)\s*"/.exec(svg);
  const vw = m ? Number(m[3]) : 1000, vh = m ? Number(m[4]) : 1000;
  return { svg: svg.replace(/<svg\b([^>]*)>/, (x, a) => (/preserveAspectRatio=/.test(a) ? x : `<svg${a} preserveAspectRatio="xMidYMid meet">`)), spots, aspect: vw > 0 && vh > 0 ? vw / vh : 1 };
}
export function mapSpots(worldId, shape = 'portrait') {
  try {
    const a = art && typeof art.mapSpots === 'function' ? art.mapSpots(worldId, shape) : null;
    if (!Array.isArray(a) || !a.length) return null;
    // 0~1 비율이든 0~100 % 든 받아요(모두 1 이하면 비율)
    const raw = a.slice(0, 4).map((p) => ({ x: Number(p?.x), y: Number(p?.y) }));
    if (!raw.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))) return null;
    const ratio = raw.every((p) => p.x <= 1 && p.y <= 1);
    return raw.map((p) => (ratio ? { x: p.x * 100, y: p.y * 100 } : p));
  } catch { return null; }
}
