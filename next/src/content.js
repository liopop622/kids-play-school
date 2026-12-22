// 콘텐츠 불러오기. next/content/ 가 있으면 그것을, 없거나 ?sample=1 이면 견본(dev/sample-level.js)을 써요.
import * as sample from './dev/sample-level.js';
import { DEFAULT_LINES } from './lines.js';

export const C = {
  source: 'none',     // 'content' | 'sample'
  worlds: [],
  bank: {},
  lines: DEFAULT_LINES,
  levelCache: new Map(), // id → level | null(파일 없음)
};

export async function loadContent({ forceSample = false } = {}) {
  let worlds = null;
  if (!forceSample) {
    try { worlds = (await import('../content/worlds.js')).WORLDS; } catch { worlds = null; }
  }
  if (Array.isArray(worlds) && worlds.length) {
    C.source = 'content';
    C.worlds = worlds;
    try { C.bank = (await import('../content/bank.js')).BANK || {}; } catch { C.bank = {}; }
  } else {
    C.source = 'sample';
    C.worlds = sample.WORLDS;
    C.bank = sample.BANK;
  }
  return C;
}

export function world(id) { return C.worlds.find((w) => w.id === id) || null; }
export function region(id) {
  for (const w of C.worlds) for (const r of w.regions || []) if (r.id === id) return { world: w, region: r };
  return null;
}
export function lines(lang) { return C.lines[lang === 'en' ? 'en' : 'ko']; }

export async function level(id) {
  if (C.levelCache.has(id)) return C.levelCache.get(id);
  let lv = null;
  if (C.source === 'sample') lv = sample.LEVELS[id] || null;
  else {
    try { lv = (await import(`../content/levels/${id}.js`)).default || null; } catch { lv = null; }
  }
  C.levelCache.set(id, lv);
  return lv;
}

// 판의 스티커 그림 id: sticker, 없으면 듣고 고르기의 정답, 그것도 없으면 첫 낱말.
export function stickerOf(lv) {
  return (typeof lv?.sticker === 'string' && lv.sticker) || lv?.scenes?.find((s) => s.type === 'pick')?.answer || lv?.tags?.items?.find((x) => typeof x === 'string') || null;
}

// 지도에서 "있는 판"만 쓰기 위해 지역의 판 파일을 미리 확인해요.
export async function regionLevels(r) {
  const out = [];
  for (const id of r.levels || []) out.push({ id, data: await level(id) });
  return out;
}
