// 기기 저장소. 저장 키는 이 파일에서만 다뤄요 (SPEC "저장 데이터").
// 키: name, stars.total, stars.today, lastPlayed, progress, resume, stickers, log, settings
const PREFIX = 'kps1.';
export const KEYS = ['name', 'stars.total', 'stars.today', 'lastPlayed', 'progress', 'resume', 'stickers', 'log', 'settings'];

export const DEFAULT_SETTINGS = {
  volVoice: 100,    // 목소리 크기 0~100
  volBgm: 50,       // 배경음악 크기 0~100 (0 = 끔)
  volSfx: 80,       // 효과음 크기 0~100 (0 = 끔)
  mic: true,        // 말하기 문제 (끄면 누르기로 대신)
  unlockAll: false, // 모두 열기
  timeLimit: 0,     // 하루 이용 시간(분), 0 = 끔 (결정 7: 기본 꺼짐, 켜면 15분)
  worlds: null,     // 보이는 월드 id 목록, null = 모두
};

// ---- 시계 (QA: __QA.clock) ----
let clockOffset = 0;
export function now() { return new Date(Date.now() + clockOffset); }
export function setClock(iso) {
  clockOffset = iso ? Date.parse(iso) - Date.now() : 0;
  return rollDay();
}
export function dayOf(d = now()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ---- 낮은 수준 ----
const mem = new Map(); // localStorage가 막힌 경우(사파리 개인 정보 보호 모드 등) 대체
function read(k, def) {
  try {
    const v = localStorage.getItem(PREFIX + k);
    return v == null ? def : JSON.parse(v);
  } catch {
    return mem.has(k) ? mem.get(k) : def;
  }
}
function write(k, v) {
  mem.set(k, v);
  try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* 메모리에만 */ }
}

// ---- 이름 ----
export const getName = () => read('name', '');
export const setName = (n) => write('name', String(n || '').trim().slice(0, 20));

// ---- 날짜·별 ----
// 날이 바뀌었으면 오늘 별을 0으로. 돌려주는 값: { newDay, prev }
let welcomeBack = false; // 다음 날 첫 방문: 홈이 "또 왔구나" 인사를 한 번 하게
export function rollDay() {
  const t = dayOf();
  const prev = read('lastPlayed', null);
  if (prev !== t) {
    write('stars.today', 0);
    write('lastPlayed', t);
    if (prev !== null) welcomeBack = true;
    return { newDay: prev !== null, prev };
  }
  return { newDay: false, prev };
}
// 홈 인사용: 새 날이 되었으면 한 번만 true
export function takeWelcomeBack() { const v = welcomeBack; welcomeBack = false; return v; }
export function stars() {
  rollDay();
  return { today: read('stars.today', 0), total: read('stars.total', 0) };
}
export function addStars(n = 1) {
  rollDay();
  write('stars.today', read('stars.today', 0) + n);
  write('stars.total', read('stars.total', 0) + n);
  return stars();
}

// ---- 진행: { levels: { [id]: { done, stars, plays } }, regions: { [regionId]: true } } ----
export function progress() {
  const p = read('progress', null) || {};
  return { levels: p.levels || {}, regions: p.regions || {} };
}
export function levelResult(id) { return progress().levels[id] || null; }
export function saveLevelResult(id, rating) {
  const p = progress();
  const old = p.levels[id] || { done: false, stars: 0, plays: 0 };
  p.levels[id] = { ...old, done: true, stars: Math.max(old.stars, rating), plays: old.plays + 1 };
  write('progress', p);
  return p.levels[id];
}
export function openRegion(regionId) {
  const p = progress();
  if (p.regions[regionId]) return false;
  p.regions[regionId] = true;
  write('progress', p);
  return true;
}

// ---- 이어하기 ----
export const getResume = () => read('resume', null);
export const setResume = (levelId, scene) => write('resume', { level: levelId, scene, at: now().toISOString() });
export const clearResume = () => write('resume', null);

// ---- 스티커 ----
export const stickers = () => read('stickers', []);
export function addSticker(pic) {
  const s = stickers();
  if (!pic || s.includes(pic)) return false;
  s.push(pic);
  write('stickers', s);
  return true;
}

// 스티커북에서 이미 본 판의 스티커(새 스티커는 처음 볼 때 한 번 반짝). 진행 기록 안에 seen 으로 남겨요.
export function markStickersSeen(levelIds) {
  const p = progress();
  let changed = false;
  for (const id of levelIds) if (p.levels[id] && !p.levels[id].seen) { p.levels[id].seen = true; changed = true; }
  if (changed) write('progress', p);
}

// ---- 기록 (부모 화면용): { 'YYYY-MM-DD': { plays, stars, correct, wrong, levels: [], missed: { item: n } } } ----
export const log = () => read('log', {});
export function logEvent(kind, data = {}) {
  const all = log();
  const d = dayOf();
  const e = all[d] || { plays: 0, stars: 0, correct: 0, wrong: 0, levels: [], missed: {} };
  if (kind === 'correct') e.correct++;
  if (kind === 'wrong') { e.wrong++; if (data.item != null) e.missed[data.item] = (e.missed[data.item] || 0) + 1; }
  if (kind === 'star') e.stars += data.n || 1;
  if (kind === 'complete') { e.plays++; e.levels.push(data.level); }
  all[d] = e;
  const days = Object.keys(all).sort();
  while (days.length > 90) delete all[days.shift()]; // 90일만 보관
  write('log', all);
}

// ---- 설정 ----
export function settings() {
  const { bgm, sfx, ...s } = read('settings', null) || {};
  // 예전 켜짐/꺼짐 설정: 꺼 두었던 소리는 크기 0 으로 이어받아요
  if (bgm === false) s.volBgm ??= 0;
  if (sfx === false) s.volSfx ??= 0;
  return { ...DEFAULT_SETTINGS, ...s };
}
export function patchSettings(patch) {
  const s = { ...settings(), ...patch };
  write('settings', s);
  return s;
}

// ---- 지우기 ----
// 부모 화면 "기록 지우기": 진행·별·이름·이어하기·스티커·기록만. 설정(소리·모두 열기 등)은 그대로.
export function resetProgress() {
  for (const k of KEYS) {
    if (k === 'settings') continue;
    mem.delete(k);
    try { localStorage.removeItem(PREFIX + k); } catch { /* 무시 */ }
  }
  welcomeBack = false;
}
// 전부 지움(테스트용 __QA.reset)
export function resetAll() {
  welcomeBack = false;
  for (const k of KEYS) {
    mem.delete(k);
    try { localStorage.removeItem(PREFIX + k); } catch { /* 무시 */ }
  }
}
export function snapshot() {
  const o = {};
  for (const k of KEYS) o[k] = read(k, null);
  return o;
}
