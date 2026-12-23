// 문제 유형 write(글자 모양 따라 그리기). play.js 의 TYPES 가 판 상태(env)를 넘겨 불러요. 8초 규칙은 findsort.js 의 common 그대로.
//
// { say, letter, name, word, pic, mover: 소품 k, look:'road'|'water'|'stars', ask, hint, praise, onCorrect }
// 길 긋기(trace)와 같은 손맛인데 길이 글자 모양이에요(획은 strokes.js). 획을 순서대로 하나씩:
// - 지금 획 위에서 "손가락에서 가장 가까운 점"을 따라 앞으로만. 바로 앞 구간만 봐서, ㅇ·o 처럼 처음과 끝이 같아도 대자마자 끝나지 않아요.
// - 획이 끝나면 mover 가 다음 획 출발점으로 폴짝. 손을 안 뗐으면 손가락이 출발점에 오거나 더 움직일 때부터 이어서 따라가요.
// - 오답 없음. 3번 권해도 조용하면 주인공이 그려요(별 없음).
import { h, tap, anim } from '../ui.js';
import * as audio from '../audio.js';
import { pic } from '../artlib.js';
import { bodyRect, bodyOf } from '../bbox.js';
import { wait, T } from '../timing.js';
import { ev } from '../qalog.js';
import { STROKES, UNIT } from '../strokes.js';
import { common } from './findsort.js';
import { handDemo, oneFinger } from './follow.js';

export const GOAL = 0.9;      // 획을 이만큼 가면 그 획은 끝
const STEP = 4;               // 길 위 점 간격(px)
const NS = 'http://www.w3.org/2000/svg';

// 획 경로를 상자 좌표의 촘촘한 점들로(글자마다 한 번)
function sample(dd) {
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', dd);
  const len = path.getTotalLength(), n = Math.max(2, Math.ceil(len * 2));
  return Array.from({ length: n + 1 }, (_, i) => { const q = path.getPointAtLength((len * i) / n); return [q.x / UNIT, q.y / UNIT]; });
}
// 같은 간격(STEP px)으로 다시 찍기
function respace(pts) {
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
const line = (list) => 'M' + list.map((q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');

export async function writeType(env, sc) {
  const { stage, propsEl, overlay, hostEl, signal, st, w, mood, setLive, sparkle } = env;
  const mover = [...propsEl.querySelectorAll('.prop')].find((x) => x.dataset.k === String(sc.mover)) || null;
  const data = STROKES[sc.letter];
  if (!mover || !data) return; // 데이터 검사가 잡아요
  const look = ['road', 'water', 'stars'].includes(sc.look) ? sc.look : 'road';
  const unit = data.map(sample);
  const digit = /^[0-9]$/.test(sc.letter);
  const n = unit.length;
  const xs = unit.flat().map((q) => q[0]), ys = unit.flat().map((q) => q[1]);
  const bx = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };

  const facing = mover.querySelector('.inner');
  const baseFlip = facing.classList.contains('flip');
  mover.classList.add('trace-spot', 'trace-mover');
  mover.classList.remove('ground');
  mover.querySelector(':scope > .hit')?.remove();
  propsEl.append(mover);

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'trace-road write-road ' + look);
  svg.setAttribute('aria-hidden', 'true');
  propsEl.prepend(svg);
  const start = h('div', { class: 'write-start', 'data-qa': 'write-start' });
  const sign = h('div', { class: 'write-sign pop', 'data-qa': 'write-sign' }, h('span', { class: 'sign-pic', html: pic(sc.pic) }));
  overlay.append(start, sign);

  let strokes = [], rw = 60, box = 72, cur = 0, p = 0, done = false, busy = false, flipX = false;
  const total = () => strokes[cur].total;
  const idxAt = (len) => Math.max(0, Math.min(strokes[cur].pts.length - 1, Math.round(len / STEP)));
  const at = (len) => strokes[cur].pts[idxAt(len)];
  const overall = () => {
    const all = strokes.reduce((a, s) => a + s.total, 0) || 1;
    return (strokes.slice(0, cur).reduce((a, s) => a + s.total, 0) + (cur < n ? p : 0)) / all;
  };

  // ---- 배치: 글자를 가장 크게, 팻말·주인공·소품은 글자 밖(세로는 아래 띠, 가로는 양옆) ----
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const frac = strokes.length && cur < n ? p / total() : 0;
    const tall = H > W * 1.05;
    const big = innerWidth >= 700 && innerHeight >= 700;
    const s = Math.round(Math.max(56, Math.min(Math.min(W, H) * 0.19, big ? 140 : 96))); // 팻말 그림
    const sw = s + 24, sh = s + 24 + s * 0.3;
    const band = tall ? Math.max(sh + 6, Math.min(H * 0.21, 220)) : 0;
    const side = tall ? 0 : Math.max(sw + 14, Math.min(W * 0.17, 240));
    const area = { l: side + 4, r: W - side - 4, t: 4, b: H - band - 4 };
    rw = Math.round(Math.max(52, Math.min(Math.min(area.r - area.l, area.b - area.t) * 0.15, big ? 112 : 70)));
    box = Math.max(72, rw * 1.3);
    const pad = rw / 2 + 8, head = Math.max(0, box * 0.75 - pad); // head: 맨 위 획에 선 mover 의 머리 자리
    const bw = bx.x1 - bx.x0, bh = bx.y1 - bx.y0;
    const scale = Math.min(bw > 0.01 ? (area.r - area.l - pad * 2) / bw : Infinity, bh > 0.01 ? (area.b - area.t - pad * 2 - head) / bh : Infinity);
    const ox = (area.l + area.r) / 2 - ((bx.x0 + bx.x1) / 2) * scale;
    const oy = (area.t + head + area.b) / 2 - ((bx.y0 + bx.y1) / 2) * scale;
    strokes = unit.map((list) => {
      const pts = respace(list.map(([x, y]) => [ox + x * scale, oy + y * scale]));
      return { pts, total: (pts.length - 1) * STEP };
    });
    p = cur < n ? frac * total() : 0;
    draw(W, H);

    // 구석 주인공: 왼쪽 아래 / 팻말: 오른쪽 아래(가로는 오른쪽 위)
    if (!hostEl.hidden) {
      const hw = Math.max(72, Math.min(tall ? Math.min(band, W * 0.36) : side - 6, 240));
      Object.assign(hostEl.style, { width: hw + 'px', left: '2px', top: (H - hw - 2) + 'px' });
    }
    sign.style.setProperty('--sw', s + 'px');
    sign.style.left = (W - sw - 6) + 'px';
    sign.style.top = (tall ? H - sh - 4 : 8) + 'px';

    mover.style.height = box.toFixed(1) + 'px';
    place();

    const taken = [{ l: W - sw - 6, t: tall ? H - sh - 4 : 8, w: sw, h: sh }];
    if (!hostEl.hidden) taken.push({ l: hostEl.offsetLeft, t: hostEl.offsetTop, w: hostEl.offsetWidth, h: hostEl.offsetHeight });
    tuck(W, H, taken, tall ? band * 0.95 : side - 8);
    fitHit();
    setLive({ write: live() });
  }

  // 나머지 소품(장식·서 있는 주인공)은 글자·팻말·구석 주인공과 안 겹치는 자리로. 자리가 없으면 줄여서 넣어요.
  function tuck(W, H, taken, cap) {
    const over = (l, t, b, o) => Math.max(0, Math.min(l + b.w, o.l + o.w) - Math.max(l, o.l)) * Math.max(0, Math.min(t + b.h, o.t + o.h) - Math.max(t, o.t));
    const pts = strokes.flatMap((x) => x.pts).filter((_, i) => i % 3 === 0), r = rw / 2 + 10;
    const sr = stage.getBoundingClientRect(), f = sr.width / W || 1;
    // 글자 안쪽 빈 곳에 놓여도 글자의 일부처럼 보이니, 글자를 감싼 네모도 되도록 비워요
    const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const frame = { l: Math.min(...xs) - r, t: Math.min(...ys) - r, w: Math.max(...xs) - Math.min(...xs) + r * 2, h: Math.max(...ys) - Math.min(...ys) + r * 2 };
    for (const el of propsEl.querySelectorAll('.prop:not(.trace-spot):not(.gone), .prop.write-aside:not(.gone)')) {
      el.classList.add('write-aside'); // play.js clampProps 는 건드리지 않아요
      Object.assign(el.style, { translate: '', height: '', marginLeft: '', marginTop: '' });
      const want = Math.min(el.offsetHeight, Math.max(48, cap));
      let best = null;
      for (const size of [want, want * 0.75, want * 0.55, 48]) {
        const hh = Math.max(48, size);
        el.style.height = hh.toFixed(1) + 'px';
        el.style.translate = '';
        const q = bodyRect(el, w.id);
        const b = { l: (q.x - sr.left) / f, t: (q.y - sr.top) / f, w: q.w / f, h: q.h / f };
        const cost = (l, t) => pts.reduce((c, [x, y]) => c + (Math.hypot(Math.max(l - x, 0, x - l - b.w), Math.max(t - y, 0, y - t - b.h)) < r ? 1000 : 0), 0)
          + taken.reduce((c, o) => c + over(l, t, b, o), 0) + over(l, t, b, frame) * 0.25;
        for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) {
          const l = 4 + ((W - b.w - 8) * i) / 16, t = 4 + ((H - b.h - 8) * j) / 16;
          const c = cost(l, t), d = Math.hypot(l - b.l, t - b.t);
          if (!best || c < best.c || (c === best.c && hh === best.hh && d < best.d)) best = { l, t, c, d, hh, dx: l - b.l, dy: t - b.t, w: b.w, h: b.h };
        }
        if (best.c === 0) break;
      }
      el.style.height = best.hh.toFixed(1) + 'px';
      el.style.translate = `${best.dx.toFixed(1)}px ${best.dy.toFixed(1)}px`;
      taken.push({ l: best.l, t: best.t, w: best.w, h: best.h });
    }
  }

  // 그리는 순서: 모든 획의 흰 테두리 → 옅은 바탕(글자 전체 모양) → 마친 획의 색 → 지금 획(밝은 바탕 + 지나온 색)
  function draw(W, H) {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const path = (cls, width, dd, extra = '') => `<path class="${cls}" d="${dd}" stroke-width="${width.toFixed(1)}" ${extra}/>`;
    const lines = strokes.map((s) => line(s.pts));
    let html = lines.map((d) => path('t-edge', rw + 14, d)).join('');
    html += lines.map((d) => path('t-ghost', rw, d)).join('');
    html += lines.slice(0, done ? n : cur).map((d) => path('t-done', rw - 6, d)).join('');
    if (!done && cur < n) {
      const d = lines[cur], { pts } = strokes[cur];
      html += path('t-bed', rw, d) + path('t-fill', rw - 8, d);
      if (look === 'road') html += path('t-mark', Math.max(5, rw * 0.08), d, `stroke-dasharray="${(rw * 0.18).toFixed(0)} ${(rw * 0.34).toFixed(0)}"`);
      else if (look === 'water') html += path('t-mark', 5, d, 'stroke-dasharray="22 30"');
      else {
        const gap = Math.max(1, Math.round((rw * 0.9) / STEP)), r = rw * 0.17;
        const placed = [];
        for (let i = gap; i < pts.length - 3; i += gap) {
          const [x, y] = pts[i];
          // 숫자의 길이 겹치는 곳(3·6·8·9)에는 별을 하나만
          if (digit) { if (placed.some(([a, b]) => Math.hypot(x - a, y - b) < r * 1.8)) continue; placed.push([x, y]); }
          const star = Array.from({ length: 10 }, (_, k) => { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.48 : r; return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`; }).join(' ');
          html += `<polygon class="t-star" data-len="${i * STEP}" points="${star}"/>`;
        }
      }
    }
    svg.innerHTML = html;
    const b = strokes.flatMap((s) => s.pts);
    svg.style.transformOrigin = `${((Math.min(...b.map((q) => q[0])) + Math.max(...b.map((q) => q[0]))) / 2).toFixed(0)}px ${((Math.min(...b.map((q) => q[1])) + Math.max(...b.map((q) => q[1]))) / 2).toFixed(0)}px`;
    paint();
  }
  function paint() {
    const fill = svg.querySelector('.t-fill');
    start.hidden = done || cur >= n;
    if (!start.hidden) {
      const q = strokes[cur].pts[0], d = rw * 1.25;
      Object.assign(start.style, { left: (q[0] - d / 2).toFixed(1) + 'px', top: (q[1] - d / 2).toFixed(1) + 'px', width: d.toFixed(1) + 'px', height: d.toFixed(1) + 'px' });
    }
    if (!fill) return;
    const len = fill.getTotalLength?.() || total();
    fill.style.strokeDasharray = `${((p / total()) * len).toFixed(1)} ${(len + rw * 2).toFixed(1)}`;
    fill.style.opacity = p > 1 ? '1' : '0';
    svg.querySelectorAll('.t-star').forEach((x) => x.classList.toggle('lit', Number(x.dataset.len) <= p));
  }
  // mover 를 지금 자리에(다 그린 뒤에는 마지막 획 끝). 좌우로 가면 그쪽을 봐요.
  function place() {
    const s = strokes[Math.min(cur, n - 1)];
    const i = cur < n ? idxAt(p) : s.pts.length - 1;
    const q = s.pts[i], a = s.pts[Math.max(0, i - 6)], b = s.pts[Math.min(s.pts.length - 1, i + 6)];
    if (Math.abs(b[0] - a[0]) > 24) flipX = b[0] < a[0];
    facing.classList.toggle('flip', flipX !== baseFlip);
    mover.style.left = (q[0] - box / 2).toFixed(1) + 'px';
    mover.style.top = (q[1] - box * 0.72).toFixed(1) + 'px';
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
    const screen = ([x, y]) => [Math.round(sr.left + x * f), Math.round(sr.top + y * f)];
    return { letter: sc.letter, stroke: cur, strokes: n, at: cur < n && strokes[cur] ? +(p / total()).toFixed(3) : 1,
      progress: done ? 1 : +overall().toFixed(3), busy, done, width: rw, look,
      lines: strokes.map((s) => s.pts.filter((_, i) => i % 6 === 0 || i === s.pts.length - 1).map(screen)) };
  };

  // ---- 따라가기 ----
  let finger = null, held = null, raf = 0, last = 0, sparkAt = 0, liveAt = 0;
  function advance(to) {
    if (to <= p) return;
    p = Math.min(total(), to);
    place();
    paint();
    const now = performance.now();
    if (now - liveAt > 30 || p >= total() * GOAL) { liveAt = now; setLive({ write: live() }); }
    if (p - sparkAt > Math.max(total() * 0.25, 90)) { sparkAt = p; sparkle(mover, 4); audio.sfx('tap'); ui.rest(); }
  }
  // 바로 앞 구간(길 폭 2배) 안에서 손가락에 가장 가까운 점. 멀리 있으면 천천히.
  function aim() {
    const { pts } = strokes[cur];
    let best = idxAt(p), bd = Infinity;
    for (let i = best, to = idxAt(p + Math.max(rw * 2, 100)); i <= to; i++) {
      const d = Math.hypot(pts[i][0] - finger.x, pts[i][1] - finger.y);
      if (d < bd) { bd = d; best = i; }
      // 숫자는 길이 제 자신과 만나요(6·8·9·3). 가까운 점을 이미 찾았는데 길이 손가락에서 멀어지면 거기서 멈춰, 건너편 가지로 넘어가지 않게.
      else if (digit && bd < rw * 0.6 && d > bd + rw * 0.35) break;
    }
    return { len: best * STEP, d: bd };
  }
  function tick(now) {
    raf = 0;
    if (!finger || done || busy || signal.aborted) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    // 손을 안 떼고 다음 획에 온 경우: 출발점에 닿거나 더 움직일 때부터(가만히 있는데 저절로 그어지지 않게)
    if (held) {
      const a = strokes[cur].pts[0];
      if (Math.hypot(finger.x - a[0], finger.y - a[1]) < rw * 1.4 || Math.hypot(finger.x - held.x, finger.y - held.y) > rw * 1.5) held = null;
    }
    if (!held) {
      const t = aim();
      const speed = t.d > rw ? Math.max(total() / 3, 90) : Math.max(total() * 1.2, 700);
      advance(Math.min(t.len, p + speed * dt));
      if (p >= total() * GOAL) return void next().catch(() => {});
    }
    raf = requestAnimationFrame(tick);
  }
  const run = () => { last = performance.now(); if (!raf && !busy && !done) raf = requestAnimationFrame(tick); };

  // 지금 획을 끝까지 채우고 다음 획 출발점으로 폴짝. 마지막 획이면 다 그린 것.
  async function finishStroke() {
    const from = p;
    for (let k = 1; k <= 4; k++) { p = from + ((total() - from) * k) / 4; place(); paint(); await wait(35, signal); }
    ev('stroke', { i: cur, letter: sc.letter });
    sparkle(mover, 6);
    audio.sfx('tap');
    ui.rest();
    const a = strokes[cur].pts[strokes[cur].pts.length - 1];
    cur++;
    p = 0;
    sparkAt = 0;
    if (cur >= n) return;
    const b = strokes[cur].pts[0];
    draw(stage.clientWidth, stage.clientHeight);
    place();
    const dx = a[0] - b[0], dy = a[1] - b[1];
    if (Math.hypot(dx, dy) > rw * 0.6) {
      mover.animate([{ translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px` }, { translate: `${(dx / 2).toFixed(1)}px ${(dy / 2 - rw).toFixed(1)}px` }, { translate: '0px 0px' }], { duration: T(450), easing: 'ease-in-out' });
      await wait(450, signal);
    }
  }
  async function next() {
    if (busy || done || ui.over) return;
    busy = true;
    setLive({ write: live() });
    await finishStroke();
    busy = false;
    setLive({ write: live() });
    if (cur < n) {
      if (finger) { held = { ...finger }; run(); }
      return;
    }
    done = true;
    finger = null;
    ui.pause();
    mood('happy');
    await celebrate();
    await ui.finish(mover, { kind: 'write', el: mover, id: String(sc.mover) });
  }

  // 다 그렸어요: 글자가 통째로 반짝 튀고 → 이름 → 낱말 (praise·onCorrect 는 ui.finish 가)
  async function celebrate() {
    done = true;
    stopDemo();
    off();
    mover.querySelector(':scope > .hit')?.remove();
    grip = null;
    draw(stage.clientWidth, stage.clientHeight);
    svg.classList.add('done');
    setLive({ write: live() });
    ev('written', { letter: sc.letter });
    audio.sfx('star');
    for (const s of strokes) for (const k of [0, 0.5, 1]) {
      const q = s.pts[Math.round((s.pts.length - 1) * k)];
      const dot = h('i', { class: 'write-dot', style: { left: q[0] + 'px', top: q[1] + 'px' } });
      overlay.append(dot);
      sparkle(dot, 4);
      setTimeout(() => dot.remove(), T(1200));
    }
    sign.classList.add('got');
    anim(sign, 'a-bounce', 700);
    await wait(500, signal);
    await ui.speak(sc.name, 'talk');
    await ui.speak(sc.word, 'happy');
  }

  // ---- 손가락 ----
  const release = oneFinger(stage, {
    down: {
      can: (e) => !done && !ui.over && ready && !(e.button > 0) && !e.target.closest('.stage-host'),
      run(q) {
        finger = q;
        held = null;
        stopDemo();
        ui.pause();
        ev('tap', { id: 'write', drag: true });
        run();
      },
    },
    move: (q) => { finger = q; },
    up() {
      finger = null;
      held = null;
      cancelAnimationFrame(raf);
      raf = 0;
      if (!done) { setLive({ write: live() }); ui.arm(); }
    },
  });
  const off = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    stopDemo();
    release();
    stage.classList.remove('tracing');
  };
  signal.addEventListener('abort', off, { once: true });

  // ---- 시범: 지금 획의 남은 길을 손가락 그림이 한 번 ----
  const hand = handDemo(overlay);
  function stopDemo() { hand.stop(); }
  function demo() {
    if (done || finger || busy || cur >= n) return;
    const { pts } = strokes[cur], from = idxAt(p), k = 30;
    hand.play(Array.from({ length: k + 1 }, (_, i) => pts[Math.round(from + ((pts.length - 1 - from) * i) / k)]));
  }

  // 주인공이 그려 줘요
  async function drive() {
    busy = true;
    stopDemo();
    while (cur < n) {
      const from = p, len = total();
      for (let k = 1; k <= 20; k++) { advance(from + ((len - from) * k) / 20); await wait(60, signal); }
      await finishStroke();
    }
    busy = false;
  }

  const ui = common(env, {
    sc,
    again: sc.ask || sc.say,
    idleLine: sc.hint || sc.ask || sc.say,
    onIdle: demo,
    glowFor: () => [],
    showAnswer: async () => {
      ui.pause();
      off();
      await drive();
      await celebrate();
      await ui.finish(mover, { kind: 'write', el: mover, id: String(sc.mover) }, { stars: false });
    },
  });

  let ready = false;
  st.relayout = layout;
  stage.classList.add('tracing');
  layout();
  grip = h('div', { class: 'hit' });
  mover.append(grip);
  tap(grip, 'write:mover', () => anim(facing, 'a-wiggle', 500), { label: String(sc.mover) });
  fitHit();
  setLive({ answer: String(sc.letter) });
  // 말하는 동안에도 바로 그을 수 있어요
  ready = true;
  const started = ui.start();
  started.catch(() => {});
  demo();
  await started;
}
