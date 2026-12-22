// next/art/index.js — 그림 계약 (production/CONTRACTS.md "그림")
// pic(id) / host(worldId, mood) / scene(bgId) 는 SVG 문자열을 돌려준다. 없는 id는 null.
// viewBox: pic·host 0 0 200 200, scene 0 0 1600 1000. 스타일 규칙: production/art/STYLE.md
import { PICS } from './pics.js';
import { PICS2 } from './pics2.js';
import { PICS3 } from './pics3.js';
import { PICS4 } from './pics4.js';
import { PICS5 } from './pics5.js';
import { PICS6, BUSBLUE_WINDOWS } from './pics6.js';
import { PICS7, BUSRED_WINDOWS } from './pics7.js';
import { PICS8 } from './pics8.js';
import { PICS9 } from './pics9.js';
import { PICS10 } from './pics10.js';
import { PICS11 } from './pics11.js';
import { sceneBook, BOOK_IDS } from './scene-book.js';
import { scene3, GROUND3 } from './scenes3.js';
import { busPlain, busWindows as busWin } from './hosts.js';
import { hostSvg, busFull, BUS_WINDOWS } from './hosts3.js';
import { SCENES, GROUND, buildScene } from './scenes.js';
import { busStop3 } from './scene-busstop3.js';
export { icon, iconNames } from './icons.js';
export { worldMap, mapSpots } from './maps.js';
export { hero } from './hero.js';
export { homeArt } from './home3.js';

const HOSTS = ['ko', 'en', 'num'];
export const MOODS = ['idle', 'talk', 'happy', 'think'];

// 주인공도 낱말 그림으로 쓸 수 있게 (bus=빵빵이, dolphin=돌돌이, robot=삐삐 평소 모습). PICS4 = 아트 v3 견본
const ALL = { ...PICS, ...PICS2, ...PICS3, ...PICS4, ...PICS5, ...PICS6, ...PICS7, ...PICS8, ...PICS9, ...PICS10, ...PICS11, 'bus-full': busFull, bus: () => hostSvg('ko'), dolphin: () => hostSvg('en'), robot: () => hostSvg('num') };

const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

export function pic(id) {
  const f = ALL[id];
  return f ? memo('p:' + id, f) : null;
}

export function host(worldId, mood = 'idle') {
  if (!HOSTS.includes(worldId)) return null;
  const m = MOODS.includes(mood) ? mood : 'idle';
  return memo('h:' + worldId + ':' + m, () => hostSvg(worldId, m));
}

// scene(bgId, {decor:false}) — 세기 장면용: 셀 수 있어 보이는 큰 장식(해·구름·행성·달·큰 별·별꽃·불가사리)을 뺀 배경.
// 하늘의 작은 흰 반짝이 점은 남는다(별 모양이 아님). 같은 bgId·옵션은 같은 문자열(메모).
export function scene(bgId, opts) {
  if (BOOK_IDS.includes(bgId)) return memo('s:' + bgId, () => sceneBook(bgId));
  if (!SCENES[bgId] && GROUND3[bgId] === undefined) return null;
  const decor = !(opts && opts.decor === false);
  return memo('s:' + bgId + (decor ? '' : ':nd'), () => (bgId === 'bus-stop' ? busStop3(decor) : GROUND3[bgId] !== undefined ? scene3(bgId, decor) : buildScene(bgId, decor)));
}

export const ids = Object.keys(ALL).sort();
export const sceneIds = [...new Set([...Object.keys(SCENES), ...Object.keys(GROUND3), ...BOOK_IDS])];

// 배경의 물 영역 [위 y, 아래 y] (배경 viewBox 높이 비율 0~1). 물가가 없는 배경(온통 물속 포함) → null
const WATER = { beach: [0.548, 0.778], 'beach-wide': [0.548, 0.96], 'park-pond': [0.805, 0.938] };
export function sceneWater(bgId) { return WATER[bgId] ? [...WATER[bgId]] : null; }

// 장면의 바닥선 (0~1, 화면 높이 비율): ground:true 소품의 발·바퀴가 닿는 높이. 없는 id → 0.85
export function sceneGround(bgId) {
  return GROUND3[bgId] ?? GROUND[bgId] ?? 0.85;
}

// 무대 칸 (w × h 픽셀)에 xMidYMid slice로 깐 배경에서 바닥선이 칸 위에서 몇 %인지 (0~1).
// 칸이 1.6:1보다 넓으면 배경 위아래가 잘리므로 sceneGround 값을 그대로 쓰면 안 된다 (가로 화면에서 소품이 뜸).
export function sceneGroundAt(bgId, w, h) {
  const g = sceneGround(bgId);
  if (!(w > 0 && h > 0)) return g;
  const k = Math.max(w / 1600, h / 1000);      // slice 배율
  const visH = h / k;                          // 보이는 배경 높이 (viewBox 단위)
  const top = (1000 - visH) / 2;               // 위에서 잘린 양
  return Math.min(0.95, Math.max(0.02, (g * 1000 - top) / visH));
}

// 버스 창 칸 (T-039): id = 'bus' | 'bus-full' | 'bus-blue' | 'bus-red' | 'ko'(= bus). 그림 상자 기준 0~1 [{x,y,w,h}] 왼쪽→오른쪽. 없는 id → []
export function busWindows(id) { return id === 'bus' || id === 'ko' ? BUS_WINDOWS : id === 'bus-full' ? [BUS_WINDOWS[0], BUS_WINDOWS[1], BUS_WINDOWS[2]] : id === 'bus-blue' ? BUSBLUE_WINDOWS : id === 'bus-red' ? BUSRED_WINDOWS : busWin(id); }
