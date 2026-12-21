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
// 배경은 가운데를 기준으로 잘라서 칸을 꽉 채워요(계약: 잘려도 되게 그림).
function slice(svg) {
  return svg.replace(/<svg\b([^>]*)>/, (m, a) => (/preserveAspectRatio=/.test(a) ? m : `<svg${a} preserveAspectRatio="xMidYMid slice">`));
}
export function scene(bg) {
  const s = call('scene', bg);
  if (s) return slice(s);
  qalog.missingArt.add('scene:' + bg);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" data-missing="1">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8E4DC"/><stop offset="1" stop-color="#CFC8BC"/></linearGradient></defs>
<rect width="1600" height="1000" fill="url(#g)"/><rect y="720" width="1600" height="280" fill="#BDB6AB"/></svg>`;
}
// 그림이 있는지(검사용, 기록 남기지 않음)
export function has(kind, ...a) { return !!call(kind, ...a); }
