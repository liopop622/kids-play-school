// "소리를 냈는가" 판정(순수 함수, mic.js 가 50ms 마다 불러요. 검사: tools/qa/check-mic.mjs).
// 처음 0.3초 표본의 중간값(상한 0.04)이 주변 소음 기준이에요. 아이가 바로 말하거나 처음에 쿵 소리가 나도 기준이 치솟지 않고,
// 그 뒤 조용해지면 기준이 빨리 내려가고 시끄러워질 때는 천천히만 올라가요.
export const WARMUP_MS = 300, FLOOR_MAX = 0.04, THRESHOLD_MIN = 0.02, RATIO = 2.5, NEED = 3;

export function createDetector() {
  const first = [];
  let floor = null, loud = 0;
  // push(rms, 듣기 시작 뒤 ms) → 말소리를 들었으면 true
  return (rms, ms) => {
    if (ms < WARMUP_MS) { first.push(rms); return false; }
    if (floor == null) {
      const s = first.slice().sort((a, b) => a - b), n = s.length;
      floor = Math.min(FLOOR_MAX, n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0.01);
    }
    if (rms > Math.max(THRESHOLD_MIN, floor * RATIO)) loud++; else loud = Math.max(0, loud - 1);
    floor = Math.min(FLOOR_MAX, floor + (rms - floor) * (rms < floor ? 0.4 : 0.01));
    return loud >= NEED;
  };
}
