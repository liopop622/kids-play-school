// 문제 유형 spell(글자 맞추기). play.js 의 TYPES 가 판 상태(env)를 넘겨 불러요. 끌기·오답·8초 규칙은 findsort.js 와 같이 써요.
//
// { say, word, pic, tiles:[글자 2~4], blanks:[빈칸 칸 번호 1~2], on?, ask, hint, praise, onCorrect }
// word 를 한 글자씩 나눈 글자판이 소품 on 위(없으면 무대 가운데 위)에 뜨고, 조각은 아래 보기 칸에 있어요.
// 빈칸에는 정답 글자가 흐린 본(점선 칸)으로 보여요: 만 3세는 글자를 못 읽으니 같은 모양 맞추기예요.
// 조각을 누르거나 글자판에 끌어 놓으면 그 글자가 필요한 빈칸으로 가요(순서는 상관없음). 어느 빈칸에도 없는 글자만 오답.
// 조각마다 그 글자 소리를 읽어요.
import { h, tap, anim } from '../ui.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { bodyRect } from '../bbox.js';
import { T } from '../timing.js';
import { ev } from '../qalog.js';
import { common, draggable } from './findsort.js';

const MIN = 64;          // 조각·글자칸 최소
const FLY_MS = 380;

export async function spellType(env, sc) {
  const { stage, propsEl, overlay, hostEl, tray, setLive, signal, sparkle, mood, st, w, fitHits, clampProps } = env;
  const letters = [...String(sc.word || '')];
  const tiles = (sc.tiles || []).map(String);
  const blanks = [...new Set(sc.blanks || [])].filter((b) => b >= 0 && b < letters.length).sort((a, b) => a - b);
  const filled = new Set(), used = new Set();
  const nextBlank = () => blanks.find((b) => !filled.has(b));
  // 그 칸에 맞는 안 쓴 조각
  const tileFor = (b) => tiles.findIndex((t, i) => t === letters[b] && !used.has(i));

  const cells = letters.map((ch, i) => h('div', { class: 'spell-cell' + (blanks.includes(i) ? ' blank' : ''), 'data-cell': i }, blanks.includes(i) ? h('span', { class: 'spell-ghost' }, ch) : ch));
  const board = h('div', { class: 'spell-board pop' }, cells);
  const place = h('div', { class: 'spell-place' }, board);
  overlay.append(place);

  // 조각 순서는 섞되, 정답 순서 그대로 놓이지는 않게
  const order = tiles.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  if (order.map((i) => tiles[i]).join('').startsWith(blanks.map((b) => letters[b]).join(''))) order.push(order.shift());
  const tileEls = tiles.map((ch, i) => h('div', { class: 'spell-tile c' + (order.indexOf(i) % 4) }, h('span', {}, ch)));
  const box = h('div', { class: 'spell-tiles' }, order.map((i) => tileEls[i]));
  tray.append(box);

  let heard = 0;
  // 조각 이름: 연달아 누르면 밀린 소리는 건너뛰어요
  function nameOf(i) {
    const mine = ++heard;
    return ui.speak(tiles[i], 'talk', () => mine === heard || used.has(i));
  }

  const ui = common(env, {
    sc,
    again: sc.ask || sc.say,
    idleLine: sc.hint || sc.ask || sc.say,
    item: () => sc.word,
    // 다음 빈칸과 그 정답 조각이 반짝
    glowFor: () => {
      const b = nextBlank();
      const i = b == null ? -1 : tileFor(b);
      if (i < 0) return [];
      cells[b].classList.add('glow');
      return [tileEls[i]];
    },
    showAnswer: async () => {
      for (const b of blanks) if (!filled.has(b)) { const i = tileFor(b); put(i, b); await ui.speak(tiles[i], 'talk'); }
      readWord();
      await ui.finish(board, { kind: 'spell', el: board }, { stars: false });
    },
  });

  // 조각이 빈칸으로 날아가 글자가 돼요
  function put(i, b) {
    used.add(i);
    filled.add(b);
    setLive({ filled: filled.size });
    ev('placed', { i, cell: b });
    tileEls.forEach((x) => x.classList.remove('glow'));
    cells.forEach((x) => x.classList.remove('glow'));
    const el = tileEls[i];
    el.classList.add('off', 'used');
    el.classList.remove('dragging');
    const c = cells[b].getBoundingClientRect(), r = el.getBoundingClientRect();
    const at = getComputedStyle(el).translate.split(' ').map((v) => parseFloat(v) || 0);
    el.style.scale = String(c.width / el.offsetWidth);
    el.style.translate = `${(at[0] + c.left + c.width / 2 - (r.left + r.width / 2)).toFixed(1)}px ${((at[1] || 0) + c.top + c.height / 2 - (r.top + r.height / 2)).toFixed(1)}px`;
    audio.sfx('tap');
    setTimeout(() => {
      if (signal.aborted) return;
      cells[b].textContent = letters[b];
      cells[b].classList.remove('blank');
      el.classList.add('gone');
      anim(cells[b], 'a-bounce', 600);
      sparkle(cells[b], 6);
    }, T(FLY_MS));
  }

  // 다 맞추면: 글자판이 차례로 통통 튀며 낱말을 읽어요
  function readWord() {
    ui.speak(sc.word, 'happy', () => {
      ev('spelled', { word: sc.word });
      cells.forEach((c, i) => setTimeout(() => { if (!signal.aborted) anim(c, 'a-jump', 700); }, T(i * 180)));
      return true;
    });
  }

  // 조각이 갈 빈칸: 놓은 칸(at)의 글자가 맞으면 그 칸, 아니면 그 글자가 필요한 왼쪽 빈칸. 없으면 null
  const goal = (i, at) => (at != null && !filled.has(at) && letters[at] === tiles[i] ? at : blanks.find((b) => !filled.has(b) && letters[b] === tiles[i]) ?? null);

  function choose(i, at) {
    if (ui.over || used.has(i)) return;
    const el = tileEls[i];
    const b = goal(i, at);
    if (b == null) {
      el.style.translate = '';
      anim(el, 'shake', 600);
      nameOf(i);
      ui.miss('tile:' + i, i);
      return;
    }
    ui.pause();
    put(i, b);
    mood('happy');
    const said = nameOf(i);
    if (nextBlank() == null) { readWord(); ui.finish(board, { kind: 'spell', el: board }); }
    else said.then(() => { if (!signal.aborted) ui.arm(); });
  }

  // 놓은 자리: 빈칸 위(넉넉히)면 그 칸, 글자판의 다른 곳이면 -1(맞는 칸으로), 밖이면 null
  function cellAt(el, px, py) {
    const r = el.getBoundingClientRect();
    const pts = [[px, py], [r.left + r.width / 2, r.top + r.height / 2]];
    const inside = (node, x, y, m) => { const a = node.getBoundingClientRect(); return x > a.left - a.width * m && x < a.right + a.width * m && y > a.top - a.height * m && y < a.bottom + a.height * m; };
    for (const [x, y] of pts) {
      const near = blanks.filter((b) => !filled.has(b) && inside(cells[b], x, y, 0.3))
        .map((b) => { const a = cells[b].getBoundingClientRect(); return { b, d: Math.hypot(x - a.left - a.width / 2, y - a.top - a.height / 2) }; })
        .sort((p, q) => p.d - q.d)[0];
      if (near) return near.b;
    }
    return pts.some(([x, y]) => inside(board, x, y, 0.15)) ? -1 : null;
  }

  tileEls.forEach((el, i) => {
    const drag = draggable(env, el, {
      id: 'tile:' + i,
      can: () => !ui.over && !used.has(i),
      onStart: () => { ui.pause(); nameOf(i); },
      onDrop: (e, cancel) => {
        const b = cancel ? null : cellAt(el, e.clientX, e.clientY);
        if (b != null) choose(i, b);
        if (!used.has(i)) el.style.translate = '';
        if (b == null) ui.arm();
      },
    });
    tap(el, 'tile:' + i, () => { if (!drag.justDragged()) choose(i); }, { label: tiles[i] });
  });

  // ---- 배치 ----
  // 조각: 보기 칸에 한 줄(폰 가로의 오른쪽 칸은 두 줄). 글자판: on 바로 위, 소품·주인공과 안 겹치는 자리.
  function layoutTiles() {
    const W = tray.clientWidth, H = tray.clientHeight;
    if (!W || !H) return;
    const col = getComputedStyle(tray).flexDirection === 'column';
    const big = innerWidth >= 700 && innerHeight >= 700;
    const cols = col ? (tiles.length > 2 ? 2 : 1) : tiles.length;
    const rows = Math.ceil(tiles.length / cols);
    const gap = big ? 24 : 10;
    const tw = Math.max(MIN, Math.min((W - gap * (cols - 1) - 8) / cols, (H - gap * (rows - 1) - 14) / rows, big ? 140 : 96));
    box.style.setProperty('--tw', tw.toFixed(1) + 'px');
    box.style.gap = gap + 'px';
    box.style.gridTemplateColumns = `repeat(${cols}, var(--tw))`;
  }

  function layout() {
    layoutTiles();
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const big = innerWidth >= 700 && innerHeight >= 700;
    const n = letters.length, pad = big ? 14 : 8, gap = big ? 10 : 6;
    const cell = Math.max(MIN, Math.min((W - 8 - pad * 2 - gap * (n - 1)) / n, H * 0.22, big ? 130 : 84));
    board.style.setProperty('--cell', cell.toFixed(1) + 'px');
    board.style.padding = pad + 'px';
    board.style.gap = gap + 'px';
    const bw = board.offsetWidth, bh = board.offsetHeight;

    let u = parseFloat(stage.style.getPropertyValue('--u')) || 0;
    const u0 = u;
    let best = null;
    for (let tries = 0; ; tries++) {
      best = spot(W, H, bw, bh);
      if (best.over < 60 || tries >= 6 || u <= MIN) break;
      // 자리가 없으면 소품을 조금 줄여요
      u = Math.max(MIN, u * 0.88);
      stage.style.setProperty('--u', u.toFixed(1) + 'px');
      fitHits();
      clampProps();
    }
    // 줄여도 가려지면(자리가 원래 없는 장면) 작게 만들 까닭이 없어요
    if (best.over >= 60 && u < u0) { u = u0; stage.style.setProperty('--u', u.toFixed(1) + 'px'); fitHits(); clampProps(); best = spot(W, H, bw, bh); }
    place.style.left = best.x.toFixed(1) + 'px';
    place.style.top = best.y.toFixed(1) + 'px';
    setLive({ spell: { u: +u.toFixed(1), over: Math.round(best.over), cell: Math.round(cell) } });
  }

  // 글자판 자리 후보 중 소품 몸통·주인공을 가장 덜 가리는 곳(같으면 앞 후보: on 바로 위)
  function spot(W, H, bw, bh) {
    const sr = stage.getBoundingClientRect(), f = sr.width / W || 1;
    const rel = (r) => ({ l: (r.x - sr.left) / f, t: (r.y - sr.top) / f, r: (r.x - sr.left + r.w) / f, b: (r.y - sr.top + r.h) / f });
    const props = [...propsEl.querySelectorAll('.prop:not(.gone)')];
    const obs = props.map((el) => ({ el, ...rel(bodyRect(el, w.id)) }));
    if (!hostEl.hidden) obs.push({ el: hostEl, l: hostEl.offsetLeft, t: hostEl.offsetTop, r: hostEl.offsetLeft + hostEl.offsetWidth, b: hostEl.offsetTop + hostEl.offsetHeight });
    const on = sc.on != null ? obs.find((o) => o.el.dataset.k === String(sc.on)) : null;
    const clampX = (x) => Math.max(4, Math.min(W - bw - 4, x));
    const clampY = (y) => Math.max(4, Math.min(H - bh - 4, y));
    const xs = [on ? (on.l + on.r) / 2 - bw / 2 : (W - bw) / 2, (W - bw) / 2, 4, W - bw - 4].map(clampX);
    const above = on ? on.t - bh - 8 : H * 0.14;
    // on 이 있으면 on 보다 위, 없으면 무대 위쪽 절반 안에서 소품 사이도 찾아요
    const low = on ? above : H * 0.5 - bh / 2;
    const ys = [above, ...obs.flatMap((o) => [o.t - bh - 8, o.b + 6]).filter((y) => y <= low).sort((a, b) => Math.abs(a - above) - Math.abs(b - above)), 4].map(clampY);
    let best = null;
    for (const y of ys) for (const x of xs) {
      const over = obs.reduce((a, o) => a + Math.max(0, Math.min(x + bw, o.r) - Math.max(x, o.l)) * Math.max(0, Math.min(y + bh, o.b) - Math.max(y, o.t)), 0);
      if (!best || over < best.over - 1) best = { x, y, over };
    }
    return best;
  }

  st.spellStage = {
    layout,
    // 정답 연출: 남은 조각은 사라져요
    clear: () => box.classList.add('done'),
  };
  setLive({ answer: sc.word, filled: 0, choices: tiles });
  layout();

  await ui.start();
}
