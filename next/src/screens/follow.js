// 손가락으로 긋는 유형(trace.js 길 긋기, write.js 글자 따라 그리기)이 같이 쓰는 것.
import { h } from '../ui.js';
import { bodyRect } from '../bbox.js';
import { T } from '../timing.js';

const HAND = '<svg viewBox="0 0 100 100"><path d="M38 6c6 0 9 4 9 10v28l4-1c2-6 14-6 15 1 4-4 13-2 13 5 6-3 13 1 13 8v14c0 17-11 27-27 27H53c-10 0-16-4-22-12L13 62c-4-6 4-13 10-8l8 8V16c0-6 2-10 7-10z" fill="#FFE0C2" stroke="#7A4A2B" stroke-width="4" stroke-linejoin="round"/></svg>';

// 화면 좌표 → 무대 px
export const stagePoint = (stage, e) => { const r = stage.getBoundingClientRect(), f = r.width / (stage.clientWidth || 1) || 1; return { x: (e.clientX - r.left) / f, y: (e.clientY - r.top) / f }; };

// 손가락 하나만: down(e) 가 true 를 돌려주면 그 손가락을 붙잡고, 뗄 때까지 다른 손가락은 무시해요.
// iOS 에서 긋는 동안 화면이 밀리지 않게 touchmove 를 막아요. 돌려주는 off() 로 모두 떼요.
export function oneFinger(stage, { down, move, up }) {
  let pointer = null;
  const onDown = (e) => {
    if (pointer != null || !down.can(e)) return;
    e.preventDefault();
    pointer = e.pointerId;
    try { stage.setPointerCapture(e.pointerId); } catch { /* */ }
    down.run(stagePoint(stage, e));
  };
  const onMove = (e) => { if (e.pointerId === pointer) move(stagePoint(stage, e)); };
  const onUp = (e) => {
    if (e.pointerId !== pointer) return;
    if (e.type === 'pointerup') move(stagePoint(stage, e));
    pointer = null;
    up();
  };
  const block = (e) => e.preventDefault();
  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointermove', onMove);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('touchmove', block, { passive: false });
  return () => {
    stage.removeEventListener('pointerdown', onDown);
    stage.removeEventListener('pointermove', onMove);
    stage.removeEventListener('pointerup', onUp);
    stage.removeEventListener('pointercancel', onUp);
    stage.removeEventListener('touchmove', block);
  };
}

// 시범 손가락: at(0~1) → [x,y] 를 따라 한 번 지나가요
export function handDemo(overlay) {
  let playing = null;
  const stop = () => { playing?.cancel(); overlay.querySelector('.trace-hand')?.remove(); playing = null; };
  const play = (points) => {
    stop();
    const hand = h('div', { class: 'trace-hand', html: HAND });
    overlay.append(hand);
    const frames = points.map((q) => ({ translate: `${(q[0] - 27).toFixed(1)}px ${(q[1] - 5).toFixed(1)}px` }));
    playing = hand.animate(frames, { duration: T(2400), easing: 'ease-in-out', fill: 'forwards' });
    const mine = playing;
    mine.finished.then(() => { if (playing === mine) stop(); }, () => {});
  };
  return { play, stop };
}

// 나머지 소품(장식·서 있는 주인공)은 길(pts, 폭 rw)과 taken 자리를 덮지 않는 가까운 곳으로 옮겨요.
export function aside({ stage, others, w, pts, rw, taken, W, H }) {
  if (!others.length) return;
  const sr = stage.getBoundingClientRect(), f = sr.width / W || 1;
  for (const el of others) {
    el.style.translate = '';
    const r = bodyRect(el, w.id);
    const b = { l: (r.x - sr.left) / f, t: (r.y - sr.top) / f, w: r.w / f, h: r.h / f };
    const cost = (l, t) => {
      let c = 0;
      for (let i = 0; i < pts.length; i += 3) { const [x, y] = pts[i]; const dx = Math.max(l - x, 0, x - l - b.w), dy = Math.max(t - y, 0, y - t - b.h); if (Math.hypot(dx, dy) < rw / 2) c += 100; }
      for (const o of taken) c += Math.max(0, Math.min(l + b.w, o.l + o.w) - Math.max(l, o.l)) * Math.max(0, Math.min(t + b.h, o.t + o.h) - Math.max(t, o.t)) / 20;
      return c;
    };
    let best = { l: b.l, t: b.t, c: cost(b.l, b.t), d: 0 };
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
      const l = 4 + ((W - b.w - 8) * i) / 8, t = 4 + ((H - b.h - 8) * j) / 8;
      const c = cost(l, t), d = Math.hypot(l - b.l, t - b.t);
      if (c < best.c - 1 || (c <= best.c + 1 && d < best.d)) best = { l, t, c, d };
    }
    el.style.translate = `${(best.l - b.l).toFixed(1)}px ${(best.t - b.t).toFixed(1)}px`;
    taken.push({ l: best.l, t: best.t, w: b.w, h: b.h });
  }
}
