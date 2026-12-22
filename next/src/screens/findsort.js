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
import { bodyOf } from '../bbox.js';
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
  // wanted(): 차례가 왔을 때 false 면 건너뛰어요(이미 다른 것을 집었을 때 밀린 이름)
  const speak = (text, face, wanted) => {
    chain = chain.then(async () => {
      if (!text || signal.aborted || (wanted && !wanted())) return;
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

  // line: 다시 해 보라는 말 대신 할 말(분류의 안 맞는 물건 이름). '' 이면 말 없이.
  async function miss(id, key, line = L.retry) {
    if (over) return;
    audio.sfx('wrong');
    if (wrongBusy) return; // 반응하는 동안 연달아 누른 것은 흔들기만
    wrongBusy = true;
    idle.pause();
    wrong++; st.mistakes++;
    setLive({ wrong, phase: 'feedback' });
    ev('wrong', { id });
    store.logEvent('wrong', { item: item ? item(key) : id });
    await speak(line, 'think');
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

  // ---- 배치: 데이터의 x·y 는 좌우 순서로만, s·coverS 는 서로의 크기 비율로만 써요 ----
  // 세로는 뒷줄(바닥선)·앞줄(그 아래)로 엇갈려 크게, 가로도 같은 방식으로 한 칸씩 번갈아.
  const SLOTS = { 1: [[0.5, 0]], 2: [[0.28, 0], [0.72, 1]], 3: [[0.23, 0], [0.5, 1], [0.77, 0]],
    4: [[0.22, 1], [0.33, 0], [0.70, 1], [0.79, 0]], 5: [[0.17, 0], [0.33, 1], [0.5, 0], [0.67, 1], [0.83, 0]] };
  // s 는 화면에 보이는 크기(몸통의 긴 쪽)의 비율: 상자 = K * s / 몸통 비율. 가림 그림은 최소 폭을 지키며 따라 커지고 작아져요.
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const gy = (H * (live.ground?.pct ?? 84)) / 100;
    const portrait = H > W;
    const u = Math.max(64, Math.min(H * 0.3, W * 0.36));
    const coverW = portrait ? Math.max(112, Math.min(W * 0.38, H * 0.24)) : Math.max(100, Math.min(H * 0.36, W * 0.2));
    const data = (k) => (sc.props || []).find((p) => String(p.k || p.pic) === k) || {};
    const els = [...propsEl.querySelectorAll('.prop')].sort((a, b) => (Number(data(a.dataset.k).x) || 0) - (Number(data(b.dataset.k).x) || 0));
    const n = els.length;
    if (!n) return;
    const wb = env.waterBand();
    live.water = wb ? { top: Math.round(wb.top), bottom: Math.round(wb.bottom) } : null;
    const minCover = portrait ? 108 : 96, maxCover = portrait ? Math.max(120, W * 0.46) : Math.max(110, W * 0.2);
    const items = els.map((el, i) => {
      const p = data(el.dataset.k), s = Number(p.s) || 1;
      const slot = SLOTS[n]?.[i] || [(i + 0.5) / n, i % 2];
      const zone = p.zone || (p.hideBehind === 'wave' || p.pic === 'boat' ? 'water' : null);
      const me = bodyOf(el.querySelector('.inner > svg'), p.pic + (p.pic === 'host' ? ':' + env.w.id : ''));
      const ext = me ? Math.min(1, Math.max(me.w, me.h) / 100) : 0.85;
      const cover = el.querySelector(':scope > .cover > svg');
      const cb = cover && bodyOf(cover, 'cover:' + el.dataset.cover);
      const top = me ? (me.cy - me.h / 2) / 100 : 0.1, bot = me ? (me.cy + me.h / 2) / 100 : 0.88;
      return { el, p, slot, top, bot, zone: wb && zone === 'water' ? 'water' : null, host: p.pic === 'host', rel: s / ext,
        cover: !!cover, cbw: (cb?.w || 85) / 100, ctop: cb ? (cb.cy - cb.h / 2) / 100 : 0.2, cbot: cb ? (cb.cy + cb.h / 2) / 100 : 0.9,
        cs: Math.min(2, Number(p.coverS) || 1), s };
    });
    const kids = items.filter((x) => !x.host), hid = kids.filter((x) => x.cover);
    const mean = hid.length ? hid.reduce((a, x) => a + 1.06 * x.cs * x.cbw * x.rel, 0) / hid.length : 1;
    // K: 숨은 곳 그림 평균 폭 ≈ coverW*1.1, 가장 큰 친구가 상자 u*1.45·무대 폭 절반(가로 1/4)을 넘지 않게
    const K = Math.min((coverW * 1.1) / mean,
      (u * 1.45) / Math.max(...kids.map((x) => x.rel), 0.1),
      (W * (portrait ? 0.5 : 0.24)) / Math.max(...kids.map((x) => x.s), 0.1));
    for (const x of items) {
      x.box = x.host ? u * Math.max(0.95, Math.min(1.1, x.s)) : K * x.rel; // 주인공은 다른 장면과 같은 크기
      x.lift = 0;
      if (!x.cover) continue;
      const natural = x.box * 1.06 * x.cs * x.cbw;
      const width = Math.max(minCover, Math.min(maxCover, natural));
      const cs = Math.max(0.95, width / (x.box * 1.06 * x.cbw));
      // 가림이 커지거나 작아진 만큼 숨은 친구도 올리고 내려 보이는 단서(px)를 그대로
      const peek = Math.max(0.06, (Number(x.p.peek) > 0 ? Math.min(0.4, Number(x.p.peek)) : 0.2) + Math.max(0, 0.88 - x.ctop) * 1.06 * (cs - x.cs));
      x.cs2 = cs;
      x.peek = peek;
      x.el.style.setProperty('--cover-s', cs.toFixed(3));
      x.el.style.setProperty('--peek-y', (-peek * 100).toFixed(1) + '%');
    }
    const big = Math.max(...items.map((x) => x.box));
    const front = Math.max(gy, Math.min(H - Math.max(18, big * 0.16), gy + big * 1.05));
    // 물 위의 것은 좁은 띠 안이라 좌우로 고르게 벌리고 뒤·앞을 번갈아
    const wet = items.filter((x) => x.zone);
    wet.forEach((x, j) => { x.slot = [(j + 0.5) / wet.length, j % 2]; });
    for (const { el, slot: [fx, row], box, zone, cover, cbot, ctop, cs2, peek, top, bot } of items) {
      el.classList.add('find-spot');
      el.classList.toggle('front', !!row);
      let y = row ? front : gy;
      if (zone) { // 물 위: 보이는 아래끝(가림 그림 발)이 물 영역 안. 위로는 무대 밖으로 안 나가게
        const base = row ? wb.bottom - 2 : wb.top + (wb.bottom - wb.top) * 0.25;
        const under = cover ? (cbot - 0.88) * 1.06 * cs2 + 0.02 : bot - 0.88;
        const visTop = cover ? Math.min(top - peek, 0.88 + (ctop - 0.88) * 1.06 * cs2) : top;
        y = Math.max((0.88 - visTop) * box + 6, base - under * box);
      }
      const x = Math.max(box * 0.5, Math.min(W - box * 0.5, W * fx));
      Object.assign(el.style, { left: (x - box / 2).toFixed(1) + 'px', top: (y - box * 0.88).toFixed(1) + 'px', height: box.toFixed(1) + 'px', zIndex: '' });
      el.classList.toggle('cover-left', fx > 0.6); // 나온 뒤 가림 그림은 무대 안쪽으로 비켜요
    }
    live.find = { cover: Math.round(coverW), front: Math.round(front), back: Math.round(gy), k: Math.round(K) };
    fitHits();
  }
  env.st.relayout = layout;
  layout();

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
  const { stage, overlay, hostEl, setLive, signal, sparkle, mood, L } = env;
  const bins = (sc.bins || []).slice(0, 2);
  const items = sc.items || [];
  const need = items.map((it, i) => ({ it, i })).filter((x) => x.it.to != null).map((x) => x.i);
  const placed = new Set();
  let selected = null;

  const layer = h('div', { class: 'sort-layer' });
  overlay.append(layer);
  const binEls = bins.map((b) => h('div', { class: 'sort-bin', 'data-bin': b.k, 'data-pic': b.pic }, h('div', { class: 'inner', html: pic(b.pic) })));
  const itemEls = items.map((it, i) => h('div', { class: 'sort-item', 'data-item': i, 'data-pic': it.pic }, h('div', { class: 'inner pop', style: { animationDelay: i * 80 + 'ms' }, html: pic(it.pic) })));
  layer.append(...binEls, ...itemEls);
  env.paintRiders(); // 앞 장면에서 탄 친구
  // 집은 물건의 이름(item.say). heard[i] = { p: 끝나면 풀리는 약속, pending }
  let pick = 0;
  const heard = [];
  function nameOf(i) {
    const mine = ++pick;
    const x = (heard[i] = { pending: true });
    x.p = ui.speak(items[i].say, 'talk', () => mine === pick || placed.has(i));
    x.p.then(() => { x.pending = false; });
    return x.p;
  }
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
      // bins[].swap: 처음 담기면 통 그림이 바뀌어요. 버스 통이면 동물 친구가 창에 타요.
      const b = bins[binEls.indexOf(bin)];
      if (b.swap && bin.dataset.pic !== b.swap) {
        bin.dataset.pic = b.swap;
        const box = bin.querySelector('.inner');
        box.querySelector(':scope > svg')?.remove();
        box.insertAdjacentHTML('beforeend', pic(b.swap));
        env.paintRiders();
      }
      env.rideIn(bin, items[i].pic);
    }, T(380));
  }
  function aim(el, bin) {
    const x = bin.offsetLeft + bin.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
    const y = bin.offsetTop + bin.offsetHeight * 0.45 - (el.offsetTop + el.offsetHeight / 2);
    el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }

  // named: 이번에 집을 때 이름을 이미 불렀어요
  function reject(i, named) {
    const el = itemEls[i];
    el.style.translate = '';
    el.classList.remove('dragging');
    anim(el.querySelector('.inner'), 'a-nudge', 500);
    if (selected === i) select(null);
    // 넣으면 안 되는 것은 자기 말("나는 ~야")과 함께 제자리로(아직 말하는 중이면 겹쳐 말하지 않음)
    let line = L.retry;
    if (items[i].to == null && items[i].say) line = named && heard[i]?.pending ? '' : items[i].say;
    ui.miss('item:' + i, i, line);
  }

  function drop(i, bin, named) {
    if (ui.over || placed.has(i)) return;
    if (items[i].to == null || String(items[i].to) !== bin.dataset.bin) { anim(bin.querySelector('.inner'), 'a-nudge', 500); reject(i, named); return; }
    ui.pause();
    select(null);
    put(i, bin);
    mood('happy');
    const said = named && heard[i] ? heard[i].p : nameOf(i);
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
        nameOf(i);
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
      if (bin) drop(i, bin, true);
      else { el.style.translate = ''; ui.arm(); }
    };
    el.addEventListener('pointerup', (e) => end(e, false));
    el.addEventListener('pointercancel', (e) => end(e, true));
    tap(el, 'item:' + i, () => {
      if (ui.over || placed.has(i) || performance.now() - draggedAt < 400) return;
      audio.sfx('tap');
      if (bins.length === 1 && items[i].to == null) { reject(i, false); return; } // 넣으면 안 되는 것
      select(selected === i ? null : i);
      if (selected != null) { anim(el.querySelector('.inner'), 'a-jump', 600); nameOf(i); }
      ui.arm();
    }, { group: 'sort', label: items[i].pic });
  });
  bins.forEach((b, n) => {
    const bin = binEls[n];
    tap(bin, 'bin:' + b.k, () => {
      if (ui.over) return;
      if (selected != null) { drop(selected, bin, true); return; }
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
    // 세로는 통을 바닥선보다 조금 앞(아래)에 놓아 위 하늘을 줄여요
    const gy = (H * (live.ground?.pct ?? 84)) / 100 + (H > W ? H * 0.08 : 0);
    // bins[].s: 통 크기 비율(가장 큰 통 = B). 작은 통이 너무 작아지지 않게 큰 통을 키워요
    const bs = bins.map((b) => Math.max(0.5, Math.min(1.5, Number(b.s) || 1)));
    const spread = Math.max(...bs) / Math.min(...bs);
    const B = Math.max(96, Math.min(H * 0.34, W * (bins.length > 1 ? 0.4 : 0.5), 300), Math.min(96 * spread, H * 0.5, W * 0.42));
    const binTopWant = Math.min(gy - B * 0.88, H - B - 4), binTopMax = H - B - 4;

    const gap = Math.max(10, W * 0.025), shelf = 14, pad = 8;
    const scales = items.map((it) => Math.max(0.6, Math.min(1.6, Number(it.s) || 1)));
    const maxS = Math.max(...scales), minS = Math.min(...scales);
    // 크기 차이(1.6배 이상)는 화면에서도 1.6배 이상: 작은 것이 64px 에 걸려도 큰 것은 그만큼 크게
    const ratio = maxS / minS;
    const sizeAt = (u, i) => {
      const small = Math.max(MIN_SIZE, u * minS);
      if (ratio < 1.01) return small;
      const big = Math.max(u * maxS, small * Math.min(ratio, 1.65));
      return small * (big / small) ** (Math.log(scales[i] / minS) / Math.log(ratio));
    };
    const plan = (rowCount, topLimit) => {
      const per = Math.ceil(items.length / rowCount);
      const rows = [];
      for (let a = 0; a < items.length; a += per) rows.push(scales.map((s, i) => i).slice(a, a + per));
      const room = (ratio >= 1.6 ? binTopMax : binTopWant) - pad - topLimit;
      const widthOk = (u) => rows.every((r) => r.reduce((n, i) => n + sizeAt(u, i), 0) + gap * (r.length - 1) <= W * 0.96);
      const heightOk = (u) => rows.reduce((n, r) => n + Math.max(...r.map((i) => sizeAt(u, i))) + shelf + 4, 0) <= room;
      let lo = 0, hi = Math.min(190, H * 0.22);
      for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (widthOk(m) && heightOk(m)) lo = m; else hi = m; }
      const unit = lo;
      const size = (i) => sizeAt(unit, i);
      const heights = rows.map((r) => Math.max(...r.map(size)));
      const widths = rows.map((r) => r.reduce((n, i) => n + size(i), 0) + gap * (r.length - 1));
      return { rows, unit, size, heights, widths, over: !widthOk(unit) || !heightOk(unit), total: heights.reduce((n, x) => n + x + shelf + 4, 0) };
    };
    const choose = (topLimit) => {
      const one = plan(1, topLimit);
      if (items.length < 3 || (!one.over && one.unit * minS >= MIN_SIZE + 8)) return one;
      const two = plan(2, topLimit);
      if (one.over && two.over) return one.total <= two.total ? one : two;
      return one.over || (!two.over && two.unit > one.unit) ? two : one;
    };
    // 선반은 통 바로 위에(멀면 어디에 넣는지 안 이어져요)
    const topLimit = 4, p = choose(topLimit);
    const binTop = Math.min(binTopMax, Math.max(binTopWant, topLimit + p.total + pad));
    // 주인공은 왼쪽 아래 땅에 크게(다른 장면 크기의 60% 이상)
    const u = Math.max(64, Math.min(H * 0.3, W * 0.36));
    if (!hostEl.hidden) {
      const hs = Math.max(u * 0.65, Math.min(u * 0.9, H - (binTop + B) - 6));
      Object.assign(hostEl.style, { width: hs + 'px', left: W * 0.015 + 'px', top: H - hs - 6 + 'px' });
    }
    const centers = bins.length > 1 ? [0.26, 0.74] : [0.5];
    // bins[].s: 통 크기 비율(가장 큰 통 = B), 발은 같은 바닥
    binEls.forEach((el, n) => {
      const z = Math.max(80, (B * bs[n]) / Math.max(...bs));
      Object.assign(el.style, { width: z + 'px', height: z + 'px', left: W * centers[n] - z / 2 + 'px', top: binTop + (B - z) * 0.9 + 'px' });
    });
    let y = Math.max(topLimit, binTop - pad - p.total - Math.min(24, H * 0.04));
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
