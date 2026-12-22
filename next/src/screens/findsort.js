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
import { Aborted, T, wait } from '../timing.js';
import { ev } from '../qalog.js';
import { live } from '../live.js';

const DRAG_PX = 10;       // 이보다 많이 움직이면 누르기가 아니라 끌기
const MIN_SIZE = 64;

// 두 유형이 같이 쓰는 것: 말 줄 세우기, 오답 반응, 8초 다시 말하기 → 대신 보여 주기
// again: 다시 듣기·첫 질문, idleLine: 8초 조용할 때 (글자 맞추기는 ask·hint, 찾기·분류는 둘 다 say)
export function common(env, { sc, glowFor, showAnswer, item, again = sc.say, idleLine = again, onIdle }) {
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
    pause: () => idle?.pause(),
    arm: () => { if (!over) idle?.arm(); },
    // 아이가 스스로 나아갔어요(길 긋기): 다시 말하기 횟수를 처음부터
    rest: () => idle?.reset(),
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
      idle = idler(() => { onIdle?.(); return speak(idleLine, 'talk'); }, async () => {
        help();
        setLive({ phase: 'show' });
        await speak(L.together, 'talk');
        await showAnswer();
      });
      setReplay(() => speak(again, 'talk'));
      setLive({ phase: 'asking', wrong: 0, reprompts: 0 });
      await speak(sc.say, 'talk');
      if (again !== sc.say && !over) await speak(again, 'talk');
      if (!over) { setLive({ phase: 'ask' }); idle.arm(); }
      return done;
    },
  };
}

// 끌기(분류의 물건, 글자 맞추기의 조각): 손가락을 따라오다가 놓으면 onDrop(e, 취소됨).
// DRAG_PX 안에서 떼면 끌기가 아니라 누르기(tap 이 받아요). justDragged(): 끌기 직후의 click 은 무시.
export function draggable(env, el, { id, can, onStart, onDrop }) {
  let start = null, dragging = false, draggedAt = -1e9;
  el.addEventListener('pointerdown', (e) => {
    if (!can() || start || e.button > 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragging = false;
    try { el.setPointerCapture(e.pointerId); } catch { /* */ }
  });
  el.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id || !can()) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!dragging) {
      if (Math.hypot(dx, dy) <= DRAG_PX) return;
      dragging = true;
      el.classList.add('dragging');
      onStart();
    }
    el.style.translate = `${dx}px ${dy}px`;
  });
  const end = (e, cancel) => {
    if (!start || e.pointerId !== start.id) return;
    start = null;
    if (!dragging) return;
    dragging = false;
    draggedAt = performance.now();
    env.st.dragAt = draggedAt;
    if (!can()) return;
    el.classList.remove('dragging');
    ev('tap', { id, drag: true });
    onDrop(e, cancel);
  };
  el.addEventListener('pointerup', (e) => end(e, false));
  el.addEventListener('pointercancel', (e) => end(e, true));
  return { justDragged: () => performance.now() - draggedAt < 400 };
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
      el.querySelectorAll(':scope > .peek > .inner, :scope > .cover').forEach((x) => anim(x, 'a-no', 900)); // 틀린 친구·빈 수풀은 도리도리
      propsEl.querySelectorAll('.prop.hid .cover').forEach((x) => { if (!el.contains(x)) anim(x, 'a-nudge', 500); }); // 숨은 친구 단서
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
    // 물 위의 것: 물 영역 안에 고르게. 세로는 두 줄(줄끼리 세로로 안 겹침), 가로는 한 줄. 좁으면 모두 같은 비율로 줄여요.
    const wet = items.filter((x) => x.zone);
    if (wet.length) {
      // 세로에서 깊은 물 배경은 뒷줄이 수평선 위로 조금 솟아도 돼요(빈 하늘 절반 이하)
      const deep = wb.bottom >= H * 0.9;
      const bandT = portrait && deep ? Math.min(wb.top, H * 0.43) : Math.max(4, wb.top - H * 0.12);
      const bandB = Math.min(H - 6, wb.bottom);
      const cols = portrait ? Math.min(2, wet.length) : wet.length;
      const rows = Math.ceil(wet.length / cols);
      for (const x of wet) {
        x.under = x.cover ? (x.cbot - 0.88) * 1.06 * x.cs2 + 0.02 : x.bot - 0.88;
        x.visTop = x.cover ? Math.min(x.top - x.peek, 0.88 + (x.ctop - 0.88) * 1.06 * x.cs2) : x.top;
        x.vh = (0.88 - x.visTop + x.under) * x.box;
        x.vw = x.cover ? 1.06 * x.cs2 * x.cbw * x.box : x.box * 0.8;
      }
      const rowH = (bandB - bandT) / rows;
      // 가로: 오른쪽은 모래·모래성이라 그림의 "오른쪽 끝"이 72% 를 넘지 않게(V6)
      const fk = Math.min(1, (rowH - 8) / Math.max(...wet.map((x) => x.vh)), (W * (portrait ? 0.96 : 0.72)) / cols / Math.max(...wet.map((x) => x.vw)));
      // 가림 그림 폭은 누를 만큼(최소값) 지켜요
      const floorK = Math.max(0, ...items.filter((x) => x.cover).map((x) => minCover / (1.06 * x.cs2 * x.cbw * x.box)));
      const k = Math.min(1, Math.max(fk, floorK));
      // 크기 비율(s)은 그대로: 뭍의 친구·가림도 같이 줄여요
      for (const x of items) if (!x.zone && !x.host) x.box *= k;
      wet.forEach((x, j) => {
        const row = rows > 1 ? j % rows : 0;
        const inRow = wet.filter((_, q) => (rows > 1 ? q % rows : 0) === row);
        const q = inRow.indexOf(x);
        x.box *= k;
        const shift = rows > 1 ? (row ? 0.04 : -0.03) : 0;
        x.slot = [((q + 0.5) / inRow.length + shift) * (portrait ? 1 : 0.72), rows > 1 ? row : j % 2];
        x.half = (x.vw * k) / 2;
        const free = Math.max(0, rowH - x.vh * k);
        const t = bandT + row * rowH + free * (rows > 1 ? 0.5 : j % 2 ? 0.8 : 0.2);
        x.foot = t + (0.88 - x.visTop) * x.box;
      });
    }
    for (const { el, slot: [fx, row], box, zone, foot, half } of items) {
      el.classList.add('find-spot');
      el.classList.toggle('front', !!row);
      const y = zone ? foot : row ? front : gy;
      // 물 위의 친구는 x 12~72% 안(가장자리의 모래·모래성 위에 얹히지 않게)
      const wet = !zone ? W * fx : portrait ? W * Math.max(0.12, Math.min(0.72, fx)) : Math.max(half + 4, Math.min(W * 0.72 - half, W * fx));
      const x = Math.max(box * 0.5, Math.min(W - box * 0.5, wet));
      Object.assign(el.style, { left: (x - box / 2).toFixed(1) + 'px', top: (y - box * 0.88).toFixed(1) + 'px', height: box.toFixed(1) + 'px', zIndex: '' });
      el.classList.toggle('cover-left', fx > 0.6); // 나온 뒤 가림 그림은 무대 안쪽으로 비켜요
    }
    live.find = { cover: Math.round(coverW), front: Math.round(front), back: Math.round(gy), k: Math.round(K) };
    fitHits();
  }
  env.st.relayout = layout;
  layout();

  // 배경(빈 곳)을 누르는 것은 오답이 아니에요: 살펴보는 아이에게 아무 벌도 없어요.

  setLive({ answer: targets, found: 0 });
  await ui.start();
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

  // 담기는 자리는 통 그림마다 달라요(값은 통 상자에 대한 비율). 그 밖의 통(고래·게·도형)은 머리 위에 작게.
  //  - 버스: 동물도 물건도 창 자리(riders). swap 통(빈 바구니 → 사과 바구니): 그림이 바뀌며 물건은 사라져요.
  //  - 집: 문으로 들어가 사라져요(선물만 문 앞에 섬). 트럭: 짐칸 안. 상자·바구니: 안쪽(clip 아래는 앞판에 가려짐).
  const KEEP = 0.5;
  const binOfItem = (it) => bins.find((b) => String(b.k) === String(it.to));
  function slotOf(binPic, itemPic) {
    if (/^truck/.test(binPic)) return { x: 0.3, foot: 0.6, w: 0.42 };
    if (/^box/.test(binPic)) return { x: 0.5, foot: 0.49, w: 0.66, clip: 0.47 };
    if (/^basket/.test(binPic)) return { x: 0.5, foot: 0.66, w: 0.58, clip: 0.55 };
    if (/^house/.test(binPic)) {
      const x = binPic === 'house' ? 0.65 : 0.5; // 문 자리
      return /^gift/.test(itemPic) ? { x, foot: 0.92, w: 0.6 } : { x, foot: 0.86, w: 0.24, into: true };
    }
    return null;
  }
  // 숫자 월드에서는 통 그림을 바꾸지 않아요: 바뀐 그림의 개수(별 셋)가 넣은 수와 달라요. 넣은 것이 그대로 쌓여요.
  const swapOf = (b) => (env.w.id === 'num' ? null : b.swap);
  // 버스 지붕의 짐(창에 타는 동물이 아닌 것)은 지붕에 남아요
  const onRoof = (b, itemPic) => env.willRide(b.pic) && !env.isFriend(itemPic);
  const stays = (i) => {
    const b = binOfItem(items[i]);
    return !!b && !swapOf(b) && (!env.willRide(b.pic) || onRoof(b, items[i].pic)) && !slotOf(b.pic, items[i].pic)?.into;
  };
  let spots = []; // 통마다 { x, y, z } (배치 목표값: 움직이는 중에도 같은 자리를 겨눠요)
  let cleared = null; // { repair, enter }
  let was = null; // 통이 커지기 전 크기
  const gone = new Set();

  // 통에 쏙: 통 입구로 날아가며 작아져요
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
      if (!stays(i)) el.classList.add('in');
      else el.classList.add('kept');
      anim(bin.querySelector('.inner'), 'a-bounce', 700);
      sparkle(bin, 6);
      // bins[].swap: 처음 담기면 통 그림이 바뀌어요. 버스 통이면 동물 친구가 창에 타요.
      const b = bins[binEls.indexOf(bin)];
      if (swapOf(b) && bin.dataset.pic !== b.swap) {
        bin.dataset.pic = b.swap;
        const box = bin.querySelector('.inner');
        box.querySelector(':scope > svg')?.remove();
        box.insertAdjacentHTML('beforeend', pic(b.swap));
        env.paintRiders();
      }
      env.rideIn(bin, items[i].pic);
    }, T(380));
  }
  // 남는 물건은 통마다 정한 자리에(크기 차이는 그대로), 사라지는 것은 통 입구로
  function aim(el, bin) {
    const n = binEls.indexOf(bin), sp = spots[n];
    if (!sp) return;
    const i = Number(el.dataset.item);
    const slot = slotOf(bin.dataset.pic, items[i].pic);
    let tx = sp.x + sp.z / 2, ty = sp.y + sp.z * 0.45, scale = '', clip = '';
    if (slot?.into) { tx = sp.x + sp.z * slot.x; ty = sp.y + sp.z * (slot.foot - 0.12); }
    if (stays(i)) {
      const mates = items.map((it, j) => j).filter((j) => String(items[j].to) === bin.dataset.bin && stays(j));
      const sum = mates.reduce((a, j) => a + itemEls[j].offsetWidth * 0.85, 0);
      const grow = was?.[n] ? Math.max(1, sp.z / was[n]) : 1;
      // 커지기 전 통에서의 배율을 구해 통이 커진 만큼 곱해요(안 그러면 별이 바구니 속에 묻혀요)
      const k = (slot ? Math.min(KEEP, (sp.z / grow * slot.w) / (sum || 1)) : KEEP) * grow;
      const w = mates.map((j) => itemEls[j].offsetWidth * k * (slot ? 0.85 : 0.95));
      const q = mates.indexOf(i), total = w.reduce((a, x) => a + x, 0);
      const stage_w = stage.clientWidth;
      const mid = slot ? sp.x + sp.z * slot.x : tx;
      const start = Math.max(4, Math.min(stage_w - 4 - total, mid - total / 2));
      tx = start + w.slice(0, q).reduce((a, x) => a + x, 0) + w[q] / 2;
      const size = el.offsetWidth * k;
      if (slot) {
        ty = sp.y + sp.z * slot.foot - size * 0.38; // 그림 발은 상자 88%
        if (slot.clip) {
          const cut = size - (sp.y + sp.z * slot.clip - (ty - size / 2));
          if (cut > 0) clip = `inset(-30% -30% ${(cut / k).toFixed(1)}px -30%)`;
        }
      } else {
        const body = bodyOf(bin.querySelector('.inner > svg'), bin.dataset.pic);
        const head = sp.y + sp.z * (body ? (body.cy - body.h / 2) / 100 : 0.15);
        ty = Math.max(size * 0.5 + 2, head - size * (env.willRide(bin.dataset.pic) ? 0.36 : 0.3)); // 버스 지붕에는 발이 닿게
      }
      scale = String(k);
    }
    el.style.scale = scale;
    el.style.clipPath = clip;
    const x = tx - (el.offsetLeft + el.offsetWidth / 2);
    const y = ty - (el.offsetTop + el.offsetHeight / 2);
    el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }

  env.st.sortStage = {
    // 정답 연출 시작: 빈 선반(과 안 넣는 물건)을 치우고 통을 키워요
    async clear(how) {
      await wait(450, signal); // 마지막 물건이 들어간 뒤
      cleared = how;
      // 커지기 전 통 크기를 적어 둬요: 담긴 그림의 자리·크기도 같은 비율로 커져요
      was = spots.map((sp) => sp.z);
      layer.classList.add('cleared');
      layer.classList.toggle('repair', how.repair);
      layout();
      await wait(550, signal);
    },
    // onCorrect.go: 통이 친구·물건을 싣고 가까운 쪽으로 떠나요
    async depart(keys) {
      const W = stage.clientWidth;
      for (const k of keys) {
        const n = bins.findIndex((b) => String(b.k) === String(k));
        const sp = spots[n];
        if (!sp) continue;
        const bin = binEls[n];
        const left = bins.length > 1 && sp.x + sp.z / 2 < W / 2;
        const inner = bin.querySelector('.inner');
        if (left && !inner.querySelector(':scope > svg text')) { inner.classList.add('flip'); env.paintRiders(); }
        const dx = left ? -(sp.x + sp.z * 1.2) : W - sp.x + sp.z * 0.2;
        const out = [bin, ...itemEls.filter((el, i) => placed.has(i) && String(items[i].to) === String(k) && stays(i))];
        for (const el of out) el.animate([{ marginLeft: '0px' }, { marginLeft: dx.toFixed(1) + 'px' }], { duration: T(1800), easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' });
        gone.add(n);
      }
      audio.sfx('tap');
      ev('bins-go', { bins: keys.map(String) });
      await wait(1800, signal);
    },
  };

  // named: 이번에 집을 때 이름을 이미 불렀어요
  function reject(i, named) {
    const el = itemEls[i];
    el.style.translate = '';
    el.classList.remove('dragging');
    anim(el.querySelector('.inner'), 'a-no', 900);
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
    const drag = draggable(env, el, {
      id: 'item:' + i,
      can: () => !ui.over && !placed.has(i),
      onStart: () => { ui.pause(); select(null); nameOf(i); },
      onDrop: (e, cancel) => {
        const bin = cancel ? null : binAt(el, e.clientX, e.clientY);
        if (bin) drop(i, bin, true);
        else { el.style.translate = ''; ui.arm(); }
      },
    });
    tap(el, 'item:' + i, () => {
      if (ui.over || placed.has(i) || drag.justDragged()) return;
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

  // ---- 배치: 통은 바닥선에 서고, 물건은 그 위 선반에(겹치지 않게, 64px 이상). 주인공은 통·물건과 겹치지 않는 왼쪽 아래 ----
  const bodyOfEl = (el) => bodyOf(el.querySelector('.inner > svg'), el.dataset.pic) || { cx: 50, cy: 50, w: 85, h: 85 };
  function placeBin(n, z, left, top) {
    spots[n] = { x: left, y: top, z };
    Object.assign(binEls[n].style, { width: z + 'px', height: z + 'px', left: left + 'px', top: top + 'px' });
  }
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const portrait = H > W;
    const u = Math.max(64, Math.min(H * 0.3, W * 0.36));
    // 주인공 크기와 자리: 세로는 통 아래 땅, 가로는 통 왼쪽
    // 큰 가로 화면은 구석 주인공도 크게(1.6배)
    const big = !portrait && innerWidth >= 701 && innerHeight >= 701;
    const hs = hostEl.hidden ? 0 : Math.max(72, u * (portrait ? 0.7 : 0.65) * (big ? 1.6 : 1));
    const hostTop = H - hs - 6, hostRight = hs ? W * 0.015 + hs : 0;
    if (hs) Object.assign(hostEl.style, { width: hs + 'px', left: W * 0.015 + 'px', top: hostTop + 'px' });
    const bottomLimit = portrait && hs ? hostTop - 2 : H - 4; // 통 그림 아래끝이 넘지 않는 선
    // bins[].s: 통 크기 비율(가장 큰 통 = B). 작은 통이 너무 작아지지 않게 큰 통을 키워요
    const bs = bins.map((b) => Math.max(0.5, Math.min(1.5, Number(b.s) || 1)));
    const rel = bs.map((x) => x / Math.max(...bs));
    const bodies = binEls.map(bodyOfEl);
    const feet = (b) => (b.cy + b.h / 2) / 100;
    if (cleared) {
      if (!cleared.repair && !cleared.enter) {
        // 선반이 사라진 뒤: 통을 가운데에 크게(가장 큰 통 그림 폭 = 무대 폭의 34%)
        const main = rel.indexOf(1);
        const room = W - (portrait ? 0 : hostRight + 8);
        // 처음보다 작아지지는 않아요
        let B = Math.max(spots[main]?.z || 0, Math.min((W * 0.34) / (bodies[main].w / 100), H * (portrait ? 0.55 : 0.82)));
        const widths = () => bodies.map((b, n) => B * rel[n] * (b.w / 100));
        const gap = W * 0.06;
        const need = widths().reduce((a, x) => a + x, 0) + gap * (bins.length - 1);
        if (need > room * 0.96) B *= (room * 0.96) / need;
        const w = widths(), total = w.reduce((a, x) => a + x, 0) + gap * (bins.length - 1);
        const floor = Math.min(bottomLimit, H * (portrait ? 0.72 : 0.94));
        let cx = Math.max(portrait ? 4 : hostRight + 8, (W - total) / 2);
        bins.forEach((b, n) => {
          const z = B * rel[n];
          placeBin(n, z, cx + w[n] / 2 - z * (bodies[n].cx / 100), floor - z * feet(bodies[n]));
          cx += w[n] + gap;
        });
      }
      placed.forEach((i) => aim(itemEls[i], binOf(items[i].to)));
      return;
    }
    // 세로는 통을 바닥선보다 조금 앞(아래)에 놓아 위 하늘을 줄여요
    const gy = (H * (live.ground?.pct ?? 84)) / 100 + (portrait ? H * 0.08 : 0);
    const spread = Math.max(...bs) / Math.min(...bs);
    const B = Math.max(96, Math.min(H * 0.34, W * (bins.length > 1 ? 0.4 : 0.5), 420), Math.min(96 * spread, H * 0.5, W * 0.42));
    const binTopMax = Math.min(H - B - 4, bottomLimit - B * 0.92), binTopWant = Math.min(gy - B * 0.88, binTopMax);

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
    // 물건 그림은 언제나 가장 큰 통 그림보다 작게(폭·긴 쪽 85%)
    const ib = itemEls.map(bodyOfEl);
    const binW = Math.max(...bodies.map((b, n) => (B * rel[n] * b.w) / 100));
    const binSide = Math.max(...bodies.map((b, n) => (B * rel[n] * Math.max(b.w, b.h)) / 100));
    const capOk = (u) => items.every((it, i) => (sizeAt(u, i) * ib[i].w) / 100 <= binW * 0.85 && (sizeAt(u, i) * Math.max(ib[i].w, ib[i].h)) / 100 <= binSide * 0.85);
    const plan = (rowCount, topLimit) => {
      const per = Math.ceil(items.length / rowCount);
      const rows = [];
      for (let a = 0; a < items.length; a += per) rows.push(scales.map((s, i) => i).slice(a, a + per));
      const size0 = (u, i) => sizeAt(u, i);
      const keepH = (u) => Math.max(0, ...items.map((it, i) => (stays(i) ? size0(u, i) * KEEP * 0.7 : 0)));
      const room = (u) => (ratio >= 1.6 ? binTopMax : binTopWant) - pad - topLimit - keepH(u);
      const widthOk = (u) => rows.every((r) => r.reduce((n, i) => n + sizeAt(u, i), 0) + gap * (r.length - 1) <= W * 0.96);
      const heightOk = (u) => rows.reduce((n, r) => n + Math.max(...r.map((i) => sizeAt(u, i))) + shelf + 4, 0) <= room(u);
      const ok = (u) => widthOk(u) && heightOk(u) && capOk(u);
      let lo = 0, hi = Math.min(250, H * 0.22);
      for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
      const unit = lo;
      const size = (i) => sizeAt(unit, i);
      const heights = rows.map((r) => Math.max(...r.map(size)));
      const widths = rows.map((r) => r.reduce((n, i) => n + size(i), 0) + gap * (r.length - 1));
      return { rows, unit, size, heights, widths, keep: keepH(unit), over: !widthOk(unit) || !heightOk(unit), total: heights.reduce((n, x) => n + x + shelf + 4, 0) };
    };
    const choose = (topLimit) => {
      const one = plan(1, topLimit);
      if (items.length < 3 || (!one.over && one.unit * minS >= MIN_SIZE + 8)) return one;
      const two = plan(2, topLimit);
      if (one.over && two.over) return one.total <= two.total ? one : two;
      return one.over || (!two.over && two.unit > one.unit) ? two : one;
    };
    // 선반은 통 바로 위에(멀면 어디에 넣는지 안 이어져요). 사이에는 담긴 물건이 남을 자리.
    const topLimit = 4, p = choose(topLimit);
    const binTop = Math.min(binTopMax, Math.max(binTopWant, topLimit + p.total + p.keep + pad));
    // bins[].s: 통 크기 비율(가장 큰 통 = B), 발은 같은 바닥. 가로에서는 주인공 오른쪽으로
    const centers = bins.length > 1 ? [0.26, 0.74] : [0.5];
    let minLeft = portrait ? 0 : hostRight + 6;
    binEls.forEach((el, n) => {
      const z = Math.max(80, B * rel[n]);
      const bl = z * (bodies[n].cx - bodies[n].w / 2) / 100;
      const left = Math.max(W * centers[n] - z / 2, minLeft - bl);
      placeBin(n, z, left, binTop + (B - z) * 0.9);
      if (!portrait) minLeft = left + z + 4;
    });
    let y = Math.max(topLimit, binTop - pad - p.total - p.keep - Math.min(24, H * 0.04));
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
