// 문제 유형 둘: find(찾기) · sort(비교·분류). play.js 의 TYPES 가 판 상태(env)를 넘겨 불러요.
//
// find: { say, targets:[k…], hint, praise?, onCorrect } — targets 는 props 의 k. 숨은 소품(hideBehind)은 가림 그림이나
//   살짝 보이는 부분을 누르면 튀어나와 소품의 found 대사를 말해요. 다른 소품·빈 곳은 흔들림(감점 없음).
// sort: { say, items:[{pic,s?,to?,say?}], bins:[{k,pic,label?}], hint, onCorrect, praise? } — 끌어 놓기 또는
//   "물건 누르고 통 누르기". 통이 하나일 때 to 가 없는 물건은 넣으면 안 되는 것.
import { h, tap, anim } from '../ui.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { pic } from '../artlib.js';
import { Aborted, T } from '../timing.js';
import { ev } from '../qalog.js';
import { live } from '../live.js';

const DRAG_PX = 10;       // 이보다 많이 움직이면 누르기가 아니라 끌기
const MIN_SIZE = 64;

// 두 유형이 같이 쓰는 것: 말 줄 세우기, 오답 반응, 8초 다시 말하기 → 대신 보여 주기
function common(env, { sc, glowFor, showAnswer, item }) {
  const { say, mood, setLive, st, L, idler, signal, setReplay } = env;
  let chain = Promise.resolve();
  let wrong = 0, wrongBusy = false, helped = false, over = false, idle = null;
  // 말은 서로 끊지 않게 차례로. 화면을 나가면 조용히 버려요(기다리는 쪽은 done 이 알려 줘요).
  const speak = (text, face) => {
    chain = chain.then(async () => {
      if (!text || signal.aborted) return;
      if (face) mood(face);
      await say(text);
      if (face && !over) mood('idle');
    }).catch((e) => { if (!(e instanceof Aborted)) throw e; });
    return chain;
  };
  const help = () => { if (!helped) { helped = true; st.helped++; setLive({ helped: st.helped }); } };
  let settle;
  const done = new Promise((resolve, reject) => {
    settle = { resolve, reject };
    signal.addEventListener('abort', () => reject(new Aborted()), { once: true });
  });
  done.catch(() => {});

  async function miss(id, key) {
    if (over) return;
    audio.sfx('wrong');
    if (wrongBusy) return; // 반응하는 동안 연달아 누른 것은 흔들기만
    wrongBusy = true;
    idle.pause();
    wrong++; st.mistakes++;
    setLive({ wrong, phase: 'feedback' });
    ev('wrong', { id });
    store.logEvent('wrong', { item: item ? item(key) : id });
    await speak(L.retry, 'think');
    if (wrong >= 2 && !over) {
      const els = glowFor(key);
      els.forEach((x) => x.classList.add('glow'));
      help();
      ev('glow', { id: els[0]?.dataset.tap || null });
      await speak(sc.hint || sc.say, 'talk');
    }
    wrongBusy = false;
    if (over) return;
    setLive({ phase: 'ask' });
    idle.arm();
  }

  return {
    speak, miss, done, help,
    get over() { return over; },
    pause: () => idle.pause(),
    arm: () => { if (!over) idle.arm(); },
    // 다 맞혔어요(또는 주인공이 다 보여 줬어요). 대사가 끝난 뒤 정답 연출.
    async finish(el, ctx, opts) {
      if (over) return;
      over = true;
      idle.stop();
      try {
        await chain;
        await env.correct(el, sc.praise, ctx, opts);
        settle.resolve();
      } catch (e) { settle.reject(e); }
    },
    async start() {
      idle = idler(() => speak(sc.say, 'talk'), async () => {
        help();
        setLive({ phase: 'show' });
        await speak(L.together, 'talk');
        await showAnswer();
      });
      setReplay(() => speak(sc.say, 'talk'));
      setLive({ phase: 'asking', wrong: 0, reprompts: 0 });
      await speak(sc.say, 'talk');
      if (!over) { setLive({ phase: 'ask' }); idle.arm(); }
      return done;
    },
  };
}

export async function findType(env, sc) {
  const { stage, propsEl, setLive, mood, signal, fitHits, sparkle } = env;
  const targets = (sc.targets || []).map(String);
  const byK = (k) => [...propsEl.querySelectorAll('.prop')].find((x) => x.dataset.k === k) || null;
  const found = new Set();
  const lineOf = (k) => (sc.props || []).find((p) => String(p.k || p.pic) === k)?.found;
  const ui = common(env, {
    sc,
    item: (k) => k,
    // 남은 것 하나만 반짝
    glowFor: () => {
      const el = byK(targets.find((k) => !found.has(k)));
      if (!el) return [];
      el.classList.add('glow');
      return [el.querySelector(':scope > .hit'), el];
    },
    showAnswer: async () => {
      let last = null;
      for (const k of targets) if (!found.has(k)) { last = reveal(k); await ui.speak(lineOf(k), 'talk'); }
      await ui.finish(last || stage, { kind: 'find', el: last }, { stars: false });
    },
  });

  function reveal(k) {
    const el = byK(k);
    found.add(k);
    setLive({ found: found.size });
    ev('found', { k });
    propsEl.querySelectorAll('.glow').forEach((x) => x.classList.remove('glow'));
    if (!el) return null;
    if (el.classList.contains('hid')) { el.classList.remove('hid'); el.classList.add('popped'); }
    el.classList.add('found');
    anim(el.querySelector('.inner'), 'a-jump', 700);
    sparkle(el, 7);
    audio.sfx('tap');
    return el;
  }

  function pressTarget(k) {
    if (ui.over) return;
    const el = byK(k);
    if (found.has(k)) { anim(el?.querySelector('.inner'), 'a-wiggle', 500); return; }
    ui.pause();
    reveal(k);
    mood('happy');
    const said = ui.speak(lineOf(k), 'happy');
    if (found.size === targets.length) ui.finish(el, { kind: 'find', el });
    else said.then(() => { if (!signal.aborted) ui.arm(); });
  }

  // 누를 곳: 찾을 것과 다른 소품 모두 'find' 한 묶음(장면 그림 속에서 찾는 일 하나)
  for (const el of propsEl.querySelectorAll('.prop')) {
    const k = el.dataset.k;
    const isTarget = targets.includes(k);
    if (!isTarget && el.querySelector(':scope > .hit')) continue; // 주인공 소품(다시 듣기)
    el.querySelector(':scope > .hit')?.remove();
    const hit = h('div', { class: 'hit' });
    el.append(hit);
    if (isTarget) tap(hit, 'find:' + k, () => pressTarget(k), { group: 'find', label: k });
    else tap(hit, 'prop:' + k, () => {
      anim(el.querySelector('.inner'), 'a-nudge', 500);
      propsEl.querySelectorAll('.prop.hid .cover').forEach((x) => anim(x, 'a-nudge', 500));
      ui.miss('prop:' + k, k);
    }, { group: 'find', label: k });
  }
  fitHits();

  // 빈 곳: 무대가 살짝 흔들려요
  const onEmpty = (e) => {
    if (ui.over || e.target.closest('[data-tap]')) return;
    ev('tap', { id: 'empty' });
    anim(stage, 'a-nudge', 500);
    ui.miss('empty', 'empty');
  };
  stage.addEventListener('click', onEmpty);
  const off = () => stage.removeEventListener('click', onEmpty);
  signal.addEventListener('abort', off, { once: true });

  setLive({ answer: targets, found: 0 });
  try { await ui.start(); } finally { off(); }
}

export async function sortType(env, sc) {
  const { stage, overlay, hostEl, setLive, signal, sparkle, mood } = env;
  const bins = (sc.bins || []).slice(0, 2);
  const items = sc.items || [];
  const need = items.map((it, i) => ({ it, i })).filter((x) => x.it.to != null).map((x) => x.i);
  const placed = new Set();
  let selected = null;

  const layer = h('div', { class: 'sort-layer' });
  overlay.append(layer);
  const binEls = bins.map((b) => h('div', { class: 'sort-bin', 'data-bin': b.k }, h('div', { class: 'inner', html: pic(b.pic) })));
  const itemEls = items.map((it, i) => h('div', { class: 'sort-item', 'data-item': i, 'data-pic': it.pic }, h('div', { class: 'inner pop', style: { animationDelay: i * 80 + 'ms' }, html: pic(it.pic) })));
  layer.append(...binEls, ...itemEls);
  const binOf = (k) => binEls.find((x) => x.dataset.bin === String(k)) || null;

  const ui = common(env, {
    sc,
    item: (i) => items[i]?.pic,
    // 맞는 통이 반짝. 넣으면 안 되는 것을 골랐으면 아직 넣을 것이 있는 통.
    glowFor: (i) => {
      const it = items[i]?.to != null && !placed.has(i) ? items[i] : items[need.find((j) => !placed.has(j))];
      const bin = it && binOf(it.to);
      return bin ? [bin] : [];
    },
    showAnswer: async () => {
      select(null);
      let last = null;
      for (const i of need) if (!placed.has(i)) { last = binOf(items[i].to); put(i, last); await ui.speak(items[i].say, 'talk'); }
      await ui.finish(last || stage, { kind: 'sort', el: last }, { stars: false });
    },
  });

  function select(i) {
    selected = i;
    itemEls.forEach((el, j) => el.classList.toggle('sel', j === i));
    setLive({ selected: i });
  }

  // 통에 쏙: 통 입구로 날아가며 작아지고 사라져요
  function put(i, bin) {
    placed.add(i);
    setLive({ placed: placed.size });
    ev('placed', { i, bin: bin.dataset.bin });
    binEls.forEach((x) => x.classList.remove('glow'));
    const el = itemEls[i];
    el.classList.add('off', 'placed');
    el.classList.remove('sel', 'dragging');
    aim(el, bin);
    audio.sfx('tap');
    setTimeout(() => {
      if (signal.aborted) return;
      el.classList.add('in');
      anim(bin.querySelector('.inner'), 'a-bounce', 700);
      sparkle(bin, 6);
    }, T(380));
  }
  function aim(el, bin) {
    const x = bin.offsetLeft + bin.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
    const y = bin.offsetTop + bin.offsetHeight * 0.45 - (el.offsetTop + el.offsetHeight / 2);
    el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }

  function reject(i) {
    const el = itemEls[i];
    el.style.translate = '';
    el.classList.remove('dragging');
    anim(el.querySelector('.inner'), 'a-nudge', 500);
    if (selected === i) select(null);
    ui.miss('item:' + i, i);
  }

  function drop(i, bin) {
    if (ui.over || placed.has(i)) return;
    if (items[i].to == null || String(items[i].to) !== bin.dataset.bin) { anim(bin.querySelector('.inner'), 'a-nudge', 500); reject(i); return; }
    ui.pause();
    select(null);
    put(i, bin);
    mood('happy');
    const said = ui.speak(items[i].say, 'happy');
    if (need.every((j) => placed.has(j))) ui.finish(bin, { kind: 'sort', el: bin });
    else said.then(() => { if (!signal.aborted) ui.arm(); });
  }

  // 끌기: 손가락을 따라오다가 통 위(넉넉히 20% 바깥까지)에서 놓으면 넣기, 아니면 제자리로
  function binAt(el, px, py) {
    const r = el.getBoundingClientRect();
    const pts = [[px, py], [r.left + r.width / 2, r.top + r.height / 2]];
    for (const [x, y] of pts) {
      for (const bin of binEls) {
        const b = bin.getBoundingClientRect();
        if (x > b.left - b.width * 0.2 && x < b.right + b.width * 0.2 && y > b.top - b.height * 0.2 && y < b.bottom + b.height * 0.2) return bin;
      }
    }
    return null;
  }
  itemEls.forEach((el, i) => {
    let start = null, dragging = false, draggedAt = 0;
    el.addEventListener('pointerdown', (e) => {
      if (ui.over || placed.has(i) || start || e.button > 0) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      dragging = false;
      try { el.setPointerCapture(e.pointerId); } catch { /* */ }
    });
    el.addEventListener('pointermove', (e) => {
      if (!start || e.pointerId !== start.id || placed.has(i)) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!dragging) {
        if (Math.hypot(dx, dy) <= DRAG_PX) return;
        dragging = true;
        ui.pause();
        select(null);
        el.classList.add('dragging');
      }
      el.style.translate = `${dx}px ${dy}px`;
    });
    const end = (e, cancel) => {
      if (!start || e.pointerId !== start.id) return;
      start = null;
      if (!dragging) return;
      dragging = false;
      draggedAt = performance.now();
      if (placed.has(i) || ui.over) return;
      el.classList.remove('dragging');
      const bin = cancel ? null : binAt(el, e.clientX, e.clientY);
      ev('tap', { id: 'item:' + i, drag: true });
      if (bin) drop(i, bin);
      else { el.style.translate = ''; ui.arm(); }
    };
    el.addEventListener('pointerup', (e) => end(e, false));
    el.addEventListener('pointercancel', (e) => end(e, true));
    tap(el, 'item:' + i, () => {
      if (ui.over || placed.has(i) || performance.now() - draggedAt < 400) return;
      audio.sfx('tap');
      if (bins.length === 1 && items[i].to == null) { reject(i); return; } // 넣으면 안 되는 것
      select(selected === i ? null : i);
      if (selected != null) anim(el.querySelector('.inner'), 'a-jump', 600);
      ui.arm();
    }, { group: 'sort', label: items[i].pic });
  });
  bins.forEach((b, n) => {
    const bin = binEls[n];
    tap(bin, 'bin:' + b.k, () => {
      if (ui.over) return;
      if (selected != null) { drop(selected, bin); return; }
      audio.sfx('tap');
      anim(bin.querySelector('.inner'), 'a-wiggle', 500);
      if (b.label) ui.speak(b.label, 'talk');
      ui.arm();
    }, { label: String(b.label || b.k) });
  });

  // ---- 배치: 통은 바닥선에 서고, 물건은 그 위 선반에(겹치지 않게, 64px 이상) ----
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const gy = (H * (live.ground?.pct ?? 84)) / 100;
    const B = Math.max(96, Math.min(H * 0.34, W * (bins.length > 1 ? 0.4 : 0.5), 300));
    const binTop = Math.min(gy - B * 0.88, H - B - 4);
    const centers = bins.length > 1 ? [0.26, 0.74] : [0.5];
    binEls.forEach((el, n) => Object.assign(el.style, { width: B + 'px', height: B + 'px', left: W * centers[n] - B / 2 + 'px', top: binTop + 'px' }));

    const gap = Math.max(10, W * 0.025), shelf = 14, pad = 8;
    const scales = items.map((it) => Math.max(0.6, Math.min(1.6, Number(it.s) || 1)));
    const maxS = Math.max(...scales), minS = Math.min(...scales);
    const hostW = hostEl.hidden ? 0 : hostEl.offsetLeft + hostEl.offsetWidth;
    const hostH = hostEl.hidden ? 0 : hostEl.offsetTop + hostEl.offsetHeight;
    const plan = (rowCount, topLimit) => {
      const per = Math.ceil(items.length / rowCount);
      const rows = [];
      for (let a = 0; a < items.length; a += per) rows.push(scales.map((s, i) => i).slice(a, a + per));
      // 가장 작은 것은 64px 아래로 안 줄이므로, 그 몫까지 넣고 폭에 들어가는 단위를 찾아요
      const fits = (u) => rows.every((r) => r.reduce((n, i) => n + Math.max(MIN_SIZE, u * scales[i]), 0) + gap * (r.length - 1) <= W * 0.96);
      let lo = 0, hi = 190;
      for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (fits(m)) lo = m; else hi = m; }
      const byW = lo;
      const byH = (binTop - pad - topLimit - rows.length * (shelf + 4)) / (rows.length * maxS);
      const unit = Math.max(0, Math.min(byW, byH, H * 0.22));
      const size = (i) => Math.max(MIN_SIZE, unit * scales[i]);
      const heights = rows.map((r) => Math.max(...r.map(size)));
      const widths = rows.map((r) => r.reduce((n, i) => n + size(i), 0) + gap * (r.length - 1));
      return { rows, unit, size, heights, widths, over: !fits(unit), total: heights.reduce((n, x) => n + x + shelf + 4, 0) };
    };
    const choose = (topLimit) => {
      const one = plan(1, topLimit);
      if (items.length < 3 || (!one.over && one.unit * minS >= MIN_SIZE + 8)) return one;
      const two = plan(2, topLimit);
      return one.over || two.unit > one.unit ? two : one;
    };
    // 안내 캐릭터(왼쪽 위)와 겹치면 그 아래부터
    let topLimit = 4, p = choose(topLimit);
    const room = () => binTop - pad - topLimit - p.total;
    let y = topLimit + Math.max(0, room()) * 0.7;
    if (hostW && y < hostH + 4 && (W - Math.max(...p.widths)) / 2 < hostW + 4) {
      topLimit = hostH + 4; p = choose(topLimit);
      y = topLimit + Math.max(0, room()) * 0.7;
    }
    layer.querySelectorAll('.sort-shelf').forEach((x) => x.remove());
    p.rows.forEach((r, n) => {
      const hh = p.heights[n];
      let x = (W - p.widths[n]) / 2;
      const sw = Math.min(W - 8, p.widths[n] + 24);
      layer.prepend(h('div', { class: 'sort-shelf', style: { left: (W - sw) / 2 + 'px', width: sw + 'px', top: y + hh * 0.88 + 'px' } }));
      for (const i of r) {
        const z = p.size(i);
        // 크기가 달라도 발(88%)은 같은 선반 위
        Object.assign(itemEls[i].style, { width: z + 'px', height: z + 'px', left: x + 'px', top: y + (hh - z) * 0.88 + 'px' });
        x += z + gap;
      }
      y += hh + shelf + 4;
    });
    placed.forEach((i) => aim(itemEls[i], binOf(items[i].to)));
    live.sort = { unit: Math.round(p.unit), rows: p.rows.length, bin: Math.round(B) };
  }
  env.st.relayout = layout;
  layout();

  setLive({ answer: Object.fromEntries(need.map((i) => [i, String(items[i].to)])), placed: 0, selected: null });
  await ui.start();
}
