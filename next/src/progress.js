// 잠금 해제: 지역 1은 열림, 앞 지역의 판을 모두 끝내면 다음 지역이 열림. 부모 "모두 열기"면 전부 열림.
import * as store from './store.js';
import { C } from './content.js';

function regionDone(r) {
  const lv = store.progress().levels;
  return (r.levels || []).length > 0 && r.levels.every((id) => lv[id]?.done);
}

export function regionOpen(w, idx) {
  if (store.settings().unlockAll || idx === 0) return true;
  const r = w.regions[idx];
  if (!(r.levels || []).length) return false; // 아직 판이 없는 지역은 열리지 않아요
  if (store.progress().regions[r.id]) return true;
  return regionDone(w.regions[idx - 1]);
}

// 판을 끝낸 뒤 새로 열린 지역 목록
export function checkUnlocks() {
  const opened = [];
  const saved = store.progress().regions;
  for (const w of C.worlds) {
    w.regions.forEach((r, i) => {
      if (i === 0 || saved[r.id] || !(r.levels || []).length) return;
      if (regionDone(w.regions[i - 1])) { if (store.openRegion(r.id)) opened.push(r); }
    });
  }
  return opened;
}

// 판 별점 (DECISIONS 지휘자 결정): 끝까지 하면 최소 2.
// 정답 반짝임 도움(같은 문제 2번 틀림)을 받은 문제 수로 정해요: 0개 = 3, 1개 이상 = 2. 탐색으로 누른 오답은 벌점이 아니에요.
export function rating(helped) {
  return (helped | 0) <= 0 ? 3 : 2;
}
