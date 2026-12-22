// 문제 유형 trace(길 따라 긋기). play.js 의 TYPES 가 판 상태(env)를 넘겨 불러요. 8초 규칙은 findsort.js 의 common 그대로.
//
// { say, mover: 소품 k, to: 소품 k, path:'hill'|'wave'|'zigzag'|'loop'|'line', look:'road'|'water'|'stars', ask, hint, praise, onCorrect }
// 손가락을 대고 있는 동안 mover 가 "손가락에서 가장 가까운 길 위 점"을 따라가요. 앞으로만, 한 번에 건너뛰지 않고 길을 따라.
// 끝 90% 에 닿으면 성공. 오답은 없어요. 3번 권해도 조용하면 주인공이 혼자 데려가요(별 없음).
import { h, tap, anim } from '../ui.js';
import * as audio from '../audio.js';
import { bodyRect, bodyOf } from '../bbox.js';
import { T, wait } from '../timing.js';
import { ev } from '../qalog.js';
import { common } from './findsort.js';

export const GOAL = 0.9;      // 이만큼 가면 성공
const MAX_TILT = 20;
const STEP = 4;               // 길 위 점 간격(px)
const NS = 'http://www.w3.org/2000/svg';
const HAND = '<svg viewBox="0 0 100 100"><path d="M38 6c6 0 9 4 9 10v28l4-1c2-6 14-6 15 1 4-4 13-2 13 5 6-3 13 1 13 8v14c0 17-11 27-27 27H53c-10 0-16-4-22-12L13 62c-4-6 4-13 10-8l8 8V16c0-6 2-10 7-10z" fill="#FFE0C2" stroke="#7A4A2B" stroke-width="4" stroke-linejoin="round"/></svg>';

// 길 모양: u(0~1, 출발→도착) → [앞으로 간 비율, 옆으로 벗어난 양(-1~1)]
function shape(kind, u, tall) {
  if (kind === 'hill') return [u, -Math.sin(Math.PI * u)];
  if (kind === 'wave') return [u, Math.sin(2 * Math.PI * u * (tall ? 1.25 : 1.5))];
  if (kind === 'zigzag') { const p = (u * 1.5) % 1; return [u, p < 0.25 ? p * 4 : p < 0.75 ? 2 - p * 4 : p * 4 - 4]; }
  // line: 가로 화면은 곧게, 세로 화면은 세로 공간을 살린 완만한 S 길
  return [u, tall ? Math.sin(2 * Math.PI * u) * 0.8 : Math.sin(2 * Math.PI * u) * 0.12];
}

// 점들을 부드럽게(지그재그 꺾임·가장자리 보정 뒤) 다듬고 같은 간격으로 다시 찍어요
function resample(pts) {
  for (let it = 0; it < 3; it++) pts = pts.map((p, i) => (i < 3 || i > pts.length - 4 ? p : [(pts[i - 3][0] + p[0] * 2 + pts[i + 3][0]) / 4, (pts[i - 3][1] + p[1] * 2 + pts[i + 3][1]) / 4]));
  const out = [pts[0]];
  let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
    let at = STEP - carry;
    while (at <= d) { out.push([ax + ((bx - ax) * at) / d, ay + ((by - ay) * at) / d]); at += STEP; }
    carry = (carry + d) % STEP;
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export async function traceType(env, sc) {
  const { stage, propsEl, overlay, hostEl, signal, st, w, mood, setLive, sparkle } = env;
  const byK = (k) => [...propsEl.querySelectorAll('.prop')].find((x) => x.dataset.k === String(k)) || null;
  const mover = byK(sc.mover), goal = byK(sc.to);
  if (!mover || !goal) return; // 데이터 검사가 잡아요
  const look = ['road', 'water', 'stars'].includes(sc.look) ? sc.look : 'road';
  const facing = mover.querySelector('.inner');
  const baseFlip = facing.classList.contains('flip');
  for (const el of [mover, goal]) { el.classList.add('trace-spot'); el.classList.remove('ground'); el.querySelector(':scope > .hit')?.remove(); }
  mover.classList.add('trace-mover');
  propsEl.append(goal, mover);

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'trace-road ' + look);
  svg.setAttribute('aria-hidden', 'true');
  propsEl.prepend(svg);

  let pts = [], total = 1, rw = 96, box = 120, p = 0, done = false, flipX = false, fill = null, demoing = null, spoken = 0;
  const idxAt = (len) => Math.max(0, Math.min(pts.length - 1, Math.round(len / STEP)));
  const at = (len) => pts[idxAt(len)];

  // ---- 배치 ----
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const frac = p / total;
    const tall = H > W * 1.05;
    const big = innerWidth >= 700 && innerHeight >= 700;
    rw = Math.max(88, Math.min(Math.min(W, H) * (tall ? 0.25 : 0.27), big ? 150 : 112));
    if (sc.path === 'loop') rw = Math.max(88, rw * 0.82); // 고리 구멍이 보이게
    box = Math.max(96, Math.min(rw * 1.3, H * 0.34));
    const corner = !hostEl.hidden;
    const hw = corner ? hostEl.offsetWidth : 0;
    if (corner) { hostEl.style.left = '2px'; hostEl.style.top = (H - hw - 2) + 'px'; }
    const half = rw / 2 + 4;
    let raw;
    const corner2 = (x, y) => (corner && y > H - hw - half ? Math.max(x, Math.min(W - half, hw + half)) : x); // 구석 주인공은 비켜 가요
    const many = (fn) => Array.from({ length: 241 }, (_, i) => fn(i / 240));
    // 한 바퀴(loop): 앞으로 가며 옆으로 원을 그려요. 앞·뒤는 곧은 길. → [앞으로 px, 옆으로 px]
    const loopAt = (u, len, r) => {
      const drift = r * 1.2, lead = (len - drift) / 2;
      if (u < 0.2) return [(lead * u) / 0.2, 0];
      if (u > 0.8) return [lead + drift + (lead * (u - 0.8)) / 0.2, 0];
      const t = (u - 0.2) / 0.6, a = 2 * Math.PI * t;
      return [lead + drift * t + r * 1.1 * Math.sin(a), r * (1 - Math.cos(a))];
    };
    if (tall) {
      const bottom = H - half - 4, top = Math.max(box * 1.05, H * 0.2);
      const amp = (W - half * 2) / 2;
      raw = many((u) => {
        const [a, s] = shape(sc.path, u, true);
        let x, y = bottom - a * (bottom - top);
        if (sc.path === 'loop') {
          const [f, side] = loopAt(u, bottom - top, Math.min(amp * 0.94, (bottom - top) * 0.24));
          x = W - half - side; // 오른쪽에서 출발(왼쪽 아래는 주인공 자리)
          y = bottom - f;
        } else if (sc.path === 'hill') x = W * 0.3 + (W * 0.4) * u - s * amp * 0.45;
        else x = W / 2 + s * amp * (sc.path === 'line' ? 0.85 : 0.9);
        return [corner2(Math.max(half, Math.min(W - half, x)), y), y];
      });
    } else {
      const left = Math.max(half, box * 0.55, corner ? hw + box * 0.45 : 0), right = W - Math.max(half, box * 0.95);
      const top = Math.max(half, box * 0.75), bottom = H - half - 4;
      const amp = Math.max(0, Math.min((bottom - top) / 2, (right - left) * 0.14)), mid = Math.max(top + amp, (top + bottom) / 2 + (bottom - top) * 0.08);
      raw = many((u) => {
        if (sc.path === 'loop') {
          const [f, side] = loopAt(u, right - left, Math.min((H - half * 2 - 8) / 2, (right - left) * 0.2));
          return [left + f, bottom - side];
        }
        let [a, s] = shape(sc.path, u, false);
        if (sc.path === 'hill') s = s * 2 + 1;
        return [left + (right - left) * a, mid + s * amp];
      });
    }
    pts = resample(raw);
    total = (pts.length - 1) * STEP;
    p = done ? total : frac * total;
    draw(W, H);
    // 도착지: 길 끝 위(가로는 오른쪽 옆). 출발지의 mover 는 길 위에.
    const end = pts[pts.length - 1];
    const gs = box * 1.15;
    const gx = Math.max(gs / 2, Math.min(W - gs / 2, tall ? end[0] : end[0] + rw * 0.45));
    const gtop = Math.max(2, Math.min(H - gs, end[1] - gs * 0.88 + rw * (tall ? -0.05 : 0.12)));
    Object.assign(goal.style, { left: (gx - gs / 2).toFixed(1) + 'px', top: gtop.toFixed(1) + 'px', height: gs.toFixed(1) + 'px' });
    mover.style.height = box.toFixed(1) + 'px';
    place();
    aside(W, H);
    fitHit();
    setLive({ trace: live() });
  }

  // 나머지 소품(장식·서 있는 주인공)은 길을 덮지 않는 가까운 자리로
  function aside(W, H) {
    const others = [...propsEl.querySelectorAll('.prop:not(.trace-spot):not(.gone)')];
    if (!others.length) return;
    const sr = stage.getBoundingClientRect(), f = sr.width / W || 1;
    const rel = (el) => { const b = bodyRect(el, w.id); return { l: (b.x - sr.left) / f, t: (b.y - sr.top) / f, w: b.w / f, h: b.h / f }; };
    const taken = [goal, ...(hostEl.hidden ? [] : [hostEl])].map((el) => (el === hostEl ? { l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight } : rel(el)));
    const first = pts[0];
    taken.push({ l: first[0] - box / 2, t: first[1] - box * 0.6, w: box, h: box * 0.8 });
    for (const el of others) {
      el.style.translate = '';
      const b = rel(el);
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

  const d = (list) => 'M' + list.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
  function offset(k) {
    return pts.map((q, i) => {
      const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [q[0] - ((b[1] - a[1]) / len) * k, q[1] + ((b[0] - a[0]) / len) * k];
    });
  }
  function draw(W, H) {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const line = d(pts);
    const path = (cls, width, extra = '', dd = line) => `<path class="${cls}" d="${dd}" stroke-width="${width.toFixed(1)}" ${extra}/>`;
    let html = path('t-edge', rw + 12) + path('t-bed', rw) + path('t-fill', rw - 8);
    if (look === 'road') html += path('t-mark', Math.max(6, rw * 0.07), `stroke-dasharray="${(rw * 0.24).toFixed(0)} ${(rw * 0.24).toFixed(0)}"`);
    else if (look === 'water') {
      for (const k of [-0.24, 0.2]) {
        const wavy = offset(rw * k).map((q, i) => [q[0], q[1] + Math.sin(i * 0.55) * rw * 0.05]);
        html += path('t-mark', 5, `stroke-dasharray="34 30" stroke-dashoffset="${k > 0 ? 30 : 0}"`, d(wavy));
      }
    } else {
      const gap = Math.round((rw * 0.75) / STEP), r = rw * 0.17;
      for (let i = gap; i < pts.length - 4; i += gap) {
        const [x, y] = pts[i];
        const star = Array.from({ length: 10 }, (_, n) => { const a = -Math.PI / 2 + (n * Math.PI) / 5, rr = n % 2 ? r * 0.48 : r; return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`; }).join(' ');
        html += `<polygon class="t-star" data-len="${i * STEP}" points="${star}"/>`;
      }
    }
    svg.innerHTML = html;
    fill = svg.querySelector('.t-fill');
    paint();
  }
  function paint() {
    if (!fill) return;
    const len = fill.getTotalLength?.() || total;
    fill.style.strokeDasharray = `${((p / total) * len).toFixed(1)} ${(len + rw * 2).toFixed(1)}`;
    fill.style.opacity = p > 1 ? '1' : '0';
    svg.querySelectorAll('.t-star').forEach((x) => x.classList.toggle('lit', Number(x.dataset.len) <= p));
  }
  // mover 를 p 자리에: 진행 방향을 보고(왼쪽이면 뒤집기), 기울기는 20도 안
  function place() {
    const q = at(p), a = at(p - 24), b = at(p + 24);
    const dx = b[0] - a[0], dy = b[1] - a[1];
    if (sc.path !== 'loop' && Math.abs(dx) > 9) flipX = dx < 0;
    facing.classList.toggle('flip', flipX !== baseFlip);
    let tilt = (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI;
    tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt)) * (flipX ? -1 : 1);
    mover.style.left = (q[0] - box / 2).toFixed(1) + 'px';
    mover.style.top = (q[1] + rw * 0.2 - box * 0.88).toFixed(1) + 'px';
    if (!done) mover.querySelector(':scope > .peek').style.transform = `rotate(${tilt.toFixed(1)}deg)`;
  }
  // mover 의 누를 곳(64px 이상). 누르면 까딱만 해요.
  let grip = null;
  function fitHit() {
    if (!grip) return;
    const b = bodyOf(facing.querySelector(':scope > svg'), mover.dataset.pic + (mover.dataset.pic === 'host' ? ':' + w.id : ''));
    const size = Math.max(64, box * 0.8);
    Object.assign(grip.style, { left: '50%', top: (b ? b.cy : 52) + '%', width: size + 'px', height: size + 'px' });
  }
  const live = () => {
    const sr = stage.getBoundingClientRect(), f = sr.width / (stage.clientWidth || 1) || 1;
    return { progress: +(p / total).toFixed(3), width: Math.round(rw), look, path: sc.path,
      pts: pts.filter((_, i) => i % 6 === 0 || i === pts.length - 1).map(([x, y]) => [Math.round(sr.left + x * f), Math.round(sr.top + y * f)]) };
  };

  let sparkAt = 0, liveAt = 0;
  function advance(to) {
    if (to <= p) return;
    p = Math.min(total, to);
    place();
    paint();
    const now = performance.now();
    if (now - liveAt > 30 || p >= total * GOAL) { liveAt = now; setLive({ trace: { ...live() } }); }
    if (p - sparkAt > total * 0.14) { sparkAt = p; sparkle(mover, 5); audio.sfx('tap'); ui.rest(); }
  }

  // ---- 손가락 ----
  let finger = null, pointer = null, raf = 0, last = 0;
  // 손가락에서 가장 가까운 길 위 점(앞쪽만). 바로 앞 구간(길 폭 2배) 안을 먼저 봐요(고리에서 길을 건너뛰지 않게).
  function aim() {
    const nearest = (from, to) => {
      let best = from, bd = Infinity;
      for (let i = from; i <= to; i++) { const dd = Math.hypot(pts[i][0] - finger.x, pts[i][1] - finger.y); if (dd < bd) { bd = dd; best = i; } }
      return { len: best * STEP, d: bd };
    };
    const i = idxAt(p);
    const near = nearest(i, idxAt(p + rw * 2)), far = nearest(i, pts.length - 1);
    return far.d < near.d - rw * 0.6 ? { len: far.len, far: true } : { len: near.len, far: false };
  }
  function tick(now) {
    raf = 0;
    if (!finger || done || signal.aborted) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const t = aim();
    // 가까우면 바로 붙어 오고, 멀리 누르면 길을 따라 천천히(길 전체를 약 3초)
    const speed = t.far ? total / 3 : Math.max(total * 1.2, 700);
    advance(Math.min(t.len, p + speed * dt));
    if (p >= total * GOAL) return arrive();
    raf = requestAnimationFrame(tick);
  }
  const point = (e) => { const r = stage.getBoundingClientRect(), f = r.width / (stage.clientWidth || 1) || 1; return { x: (e.clientX - r.left) / f, y: (e.clientY - r.top) / f }; };
  function down(e) {
    if (pointer != null || done || ui.over || !ready || e.button > 0 || e.target.closest('.stage-host')) return; // 두 번째 손가락은 무시
    e.preventDefault();
    pointer = e.pointerId;
    finger = point(e);
    try { stage.setPointerCapture(e.pointerId); } catch { /* */ }
    stopDemo();
    ui.pause();
    ev('tap', { id: 'trace', drag: true });
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(tick);
  }
  const move = (e) => { if (e.pointerId === pointer) finger = point(e); };
  function up(e) {
    if (e.pointerId !== pointer) return;
    if (e.type === 'pointerup' && finger) finger = point(e);
    pointer = null;
    finger = null;
    cancelAnimationFrame(raf);
    raf = 0;
    if (!done) { setLive({ trace: live() }); ui.arm(); }
  }
  stage.addEventListener('pointerdown', down);
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  const block = (e) => e.preventDefault(); // 긋는 동안 화면이 밀리지 않게(iOS)
  stage.addEventListener('touchmove', block, { passive: false });
  const off = () => {
    cancelAnimationFrame(raf);
    stopDemo();
    stage.removeEventListener('pointerdown', down);
    stage.removeEventListener('pointermove', move);
    stage.removeEventListener('pointerup', up);
    stage.removeEventListener('pointercancel', up);
    stage.removeEventListener('touchmove', block);
    stage.classList.remove('tracing');
  };
  signal.addEventListener('abort', off, { once: true });

  // ---- 시범: 손가락 그림이 길을 한 번 지나가요 ----
  function stopDemo() { demoing?.cancel(); overlay.querySelector('.trace-hand')?.remove(); demoing = null; }
  function demo() {
    if (done || finger) return;
    stopDemo();
    const hand = h('div', { class: 'trace-hand', html: HAND });
    overlay.append(hand);
    const from = idxAt(p), n = 30;
    const frames = Array.from({ length: n + 1 }, (_, k) => { const q = pts[Math.round(from + ((pts.length - 1 - from) * k) / n)]; return { translate: `${(q[0] - 27).toFixed(1)}px ${(q[1] - 5).toFixed(1)}px` }; });
    demoing = hand.animate(frames, { duration: T(2400), easing: 'ease-in-out', fill: 'forwards' });
    const mine = demoing;
    mine.finished.then(() => { if (demoing === mine) stopDemo(); }, () => {});
  }

  // 주인공이 혼자 데려가요
  async function drive() {
    const steps = 30, from = p;
    for (let k = 1; k <= steps; k++) { advance(from + ((total - from) * k) / steps); await wait(70, signal); }
  }
  async function settle() {
    done = true;
    stopDemo();
    const from = p;
    for (let k = 1; k <= 8; k++) { p = from + ((total - from) * k) / 8; place(); paint(); await wait(45, signal); }
    mover.querySelector(':scope > .peek').style.transform = '';
    mover.querySelector(':scope > .hit')?.remove();
    grip = null;
    setLive({ trace: live() });
    ev('traced', { k: String(sc.mover) });
    sparkle(goal, 10);
    anim(goal.querySelector('.inner'), 'a-bounce', 800);
    off();
  }
  async function arrive() {
    if (done || ui.over) return;
    done = true;
    finger = null;
    ui.pause();
    mood('happy');
    await settle();
    await ui.finish(mover, { kind: 'trace', el: mover, id: String(sc.mover) });
  }

  const ui = common(env, {
    sc,
    again: sc.ask || sc.say,
    idleLine: sc.hint || sc.ask || sc.say,
    onIdle: demo,
    glowFor: () => [],
    showAnswer: async () => {
      ui.pause();
      await drive();
      await settle();
      await ui.finish(mover, { kind: 'trace', el: mover, id: String(sc.mover) }, { stars: false });
    },
  });

  let ready = false;
  st.relayout = layout;
  stage.classList.add('tracing');
  layout();
  grip = h('div', { class: 'hit' });
  mover.append(grip);
  tap(grip, 'trace:mover', () => anim(facing, 'a-wiggle', 500), { label: String(sc.mover) });
  fitHit();
  setLive({ answer: String(sc.to) });
  // 말하는 동안에도 바로 그을 수 있어요
  ready = true;
  const run = ui.start();
  run.catch(() => {});
  demo();
  await run;
}
