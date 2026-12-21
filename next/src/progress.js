// 잠금 해제: 지역 1은 열림, 앞 지역의 판을 모두 끝내면 다음 지역이 열림. 부모 "모두 열기"면 전부 열림.
import * as store from './store.js';
import { C } from './content.js';

function regionDone(r) {
  const lv = store.progress().levels;
  return (r.levels || []).length > 0 && r.levels.every((id) => lv[id]?.done);
}

export function regionOpen(w, idx) {
  if (idx === 0 || store.settings().unlockAll) return true;
  const r = w.regions[idx];
  if (store.progress().regions[r.id]) return true;
  return regionDone(w.regions[idx - 1]);
}

// 판을 끝낸 뒤 새로 열린 지역 목록
export function checkUnlocks() {
  const opened = [];
  const saved = store.progress().regions;
  for (const w of C.worlds) {
    w.regions.forEach((r, i) => {
      if (i === 0 || saved[r.id]) return;
      if (regionDone(w.regions[i - 1])) { if (store.openRegion(r.id)) opened.push(r); }
    });
  }
  return opened;
}

// 판 별점 0~3: 끝내면 1, 틀린 횟수가 적을수록 더 (0번 3, 1~2번 2, 그 이상 1)
export function rating(mistakes) {
  if (mistakes <= 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}
