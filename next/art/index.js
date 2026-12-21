// next/art/index.js — 그림 계약 (production/CONTRACTS.md "그림")
// pic(id) / host(worldId, mood) / scene(bgId) 는 SVG 문자열을 돌려준다. 없는 id는 null.
// viewBox: pic·host 0 0 200 200, scene 0 0 1600 1000. 스타일 규칙: production/art/STYLE.md
import { PICS } from './pics.js';
import { bus, dolphin, robot } from './hosts.js';
import { SCENES } from './scenes.js';

const HOSTS = { ko: bus, en: dolphin, num: robot };
export const MOODS = ['idle', 'talk', 'happy', 'think'];

// 주인공도 낱말 그림으로 쓸 수 있게 (bus=빵빵이, dolphin=돌돌이, robot=삐삐 평소 얼굴)
const ALL = { ...PICS, bus: () => bus('idle'), dolphin: () => dolphin('idle'), robot: () => robot('idle') };

const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

export function pic(id) {
  const f = ALL[id];
  return f ? memo('p:' + id, f) : null;
}

export function host(worldId, mood = 'idle') {
  const f = HOSTS[worldId];
  if (!f) return null;
  const m = MOODS.includes(mood) ? mood : 'idle';
  return memo('h:' + worldId + ':' + m, () => f(m));
}

export function scene(bgId) {
  const f = SCENES[bgId];
  return f ? memo('s:' + bgId, f) : null;
}

export const ids = Object.keys(ALL).sort();
export const sceneIds = Object.keys(SCENES);
