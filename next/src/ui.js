// 공통 화면 틀과 누를 곳 규칙.
// - 위쪽 띠: 왼쪽 집 버튼, 가운데 진행 점(1/6), 오른쪽 다시 듣기 + 오늘 별 + 모은 별
// - 누를 곳은 data-tap 을 달고 tap()으로만 만들어요 → 크기(≥64px)·개수(가운데 영역 ≤4개)를 엔진이 검사해요.
import { ICON } from './icons.js';
import * as store from './store.js';
import { qalog, ev } from './qalog.js';

export const MIN_TAP = 64;
export const MAX_TAPS = 4;
export const HOLD_MS = 1200;

export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sv == null) continue;
        if (sk.startsWith('--')) el.style.setProperty(sk, String(sv)); else el.style[sk] = sv;
      }
    }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

// 누를 수 있는 요소로 만들기. opts.group: 같은 group은 한 곳으로 셈(세기 물건 등).
export function tap(el, id, fn, opts = {}) {
  el.dataset.tap = id;
  if (opts.group) el.dataset.group = opts.group;
  if (opts.label) el.setAttribute('aria-label', opts.label);
  if (el.tagName !== 'BUTTON') { el.setAttribute('role', 'button'); el.tabIndex = 0; }
  el.addEventListener('click', (e) => {
    if (el.classList.contains('off')) return;
    e.preventDefault();
    ev('tap', { id });
    fn(e);
  });
  return el;
}

// 한 손가락(또는 손바닥)을 화면에 댄 채 다른 손가락으로 누르면 브라우저가 click 을 만들지 않아요(만 3세에게 흔함).
// 그 "두 번째 손가락"만 pointer 이벤트로 받아 click() 해 줘요. 첫 손가락·마우스·키보드는 브라우저 click 그대로.
// 12px 넘게 움직였으면 누르기가 아니에요(끌기). 브라우저가 click 을 따로 만들어도 한 번만 눌려요.
export function secondFingerTaps(doc = document) {
  const down = new Map();
  let last = null;
  doc.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || e.isPrimary) return;
    const el = e.target.closest?.('[data-tap]');
    if (el) down.set(e.pointerId, { el, x: e.clientX, y: e.clientY });
  }, true);
  doc.addEventListener('pointercancel', (e) => down.delete(e.pointerId), true);
  doc.addEventListener('pointerup', (e) => {
    const d = down.get(e.pointerId);
    down.delete(e.pointerId);
    if (!d || !d.el.isConnected || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return;
    if (!d.el.contains(doc.elementFromPoint(e.clientX, e.clientY))) return;
    d.el.click();
    last = { el: d.el, t: performance.now() };
  }, true);
  doc.addEventListener('click', (e) => {
    if (e.isTrusted && last && performance.now() - last.t < 500 && last.el.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
}

export function btn(id, cls, inner, fn, opts) {
  const b = h('button', { class: 'btn ' + (cls || ''), type: 'button', html: inner });
  return tap(b, id, fn, opts);
}

// ---- 위쪽 띠 ----
let bar, barHome, barMid, barReplay, starToday, starTotal;
let homeMode = 'tap', homeFn = null, replayFn = null, trophyFn = null;

export function mountFrame(root) {
  barHome = h('button', { class: 'btn bar-home', type: 'button', 'aria-label': '집', html: ICON.home + '<i class="hold-ring"></i>' });
  barHome.dataset.tap = 'home';
  setupHome(barHome);
  barMid = h('div', { class: 'bar-mid' });
  barReplay = btn('replay', 'bar-replay', ICON.replay, () => replayFn && replayFn(), { label: '다시 듣기' });
  starToday = h('div', { class: 'stat stat-today', 'data-qa': 'stars-today' }, h('span', { class: 'ico', html: ICON.star }), h('b', {}, '0'));
  starTotal = h('div', { class: 'stat stat-total', 'data-qa': 'stars-total' }, h('span', { class: 'ico', html: ICON.trophy }), h('b', {}, '0'));
  // 홈에서만 트로피 칩이 스티커북으로 가는 누를 곳이 돼요(frame 의 onTrophy)
  starTotal.addEventListener('click', () => { if (trophyFn) { ev('tap', { id: 'trophy' }); trophyFn(); } });
  bar = h('header', { class: 'bar' }, barHome, barMid, h('div', { class: 'bar-right' }, barReplay, starToday, starTotal));
  root.prepend(bar);
  refreshStars();
}

function setupHome(b) {
  let timer = null;
  const cancel = () => { clearTimeout(timer); timer = null; b.classList.remove('holding'); };
  b.addEventListener('pointerdown', (e) => {
    if (homeMode !== 'hold') return;
    e.preventDefault();
    hideHoldTip();
    b.classList.add('holding');
    timer = setTimeout(() => { cancel(); ev('home-hold'); homeFn && homeFn(); }, HOLD_MS);
  });
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(t, () => {
    if (homeMode === 'hold' && timer) { cancel(); b.classList.remove('wiggle'); void b.offsetWidth; b.classList.add('wiggle'); ev('home-short'); showHoldTip(); }
  });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('click', (e) => {
    e.preventDefault();
    if (homeMode === 'tap') { ev('tap', { id: 'home' }); homeFn && homeFn(); }
  });
}

// 짧게 눌렀을 때: "꾹 눌러요" 말풍선과 고리 예시를 1.8초 (어른용 안내라 영어 월드도 한국어)
export const TIP_MS = 1800;
let tipT = null;
function hideHoldTip() {
  clearTimeout(tipT);
  bar.querySelector('.hold-tip')?.remove();
  barHome.classList.remove('demo');
}
function showHoldTip() {
  hideHoldTip();
  bar.append(h('div', { class: 'hold-tip', 'data-qa': 'hold-tip', lang: 'ko' }, '꾹 눌러요'));
  void barHome.offsetWidth;
  barHome.classList.add('demo');
  tipT = setTimeout(hideHoldTip, TIP_MS);
}

// opts: { show, home: 'tap'|'hold'|'none', onHome, dots: {n, i}, replay: fn|null, onTrophy: fn|null }
export function frame(opts = {}) {
  bar.hidden = opts.show === false;
  hideHoldTip();
  homeMode = opts.home || 'tap';
  homeFn = opts.onHome || null;
  barHome.hidden = homeMode === 'none';
  barHome.classList.toggle('hold', homeMode === 'hold');
  setReplay(opts.replay || null);
  trophyFn = opts.onTrophy || null;
  if (trophyFn) { starTotal.dataset.tap = 'trophy'; starTotal.setAttribute('role', 'button'); starTotal.setAttribute('aria-label', '스티커북'); }
  else { delete starTotal.dataset.tap; starTotal.removeAttribute('role'); starTotal.removeAttribute('aria-label'); }
  setDots(opts.dots || null);
  refreshStars();
}
export function setReplay(fn) { replayFn = fn; barReplay.hidden = !fn; }
// 다시 듣기 (위쪽 띠 버튼과 같은 일). 안내 캐릭터·무대 주인공을 눌러도 이걸 불러요.
export function replay() { if (!replayFn) return false; ev('replay'); replayFn(); return true; }
export function setDots(d) {
  barMid.innerHTML = '';
  if (!d) return;
  const box = h('div', { class: 'dots', 'data-qa': 'dots', 'aria-label': `${d.i + 1}/${d.n}` });
  // 끝낸 장면은 별 모양, 지금 장면은 크게(18~22px)
  for (let k = 0; k < d.n; k++) box.append(h('i', { class: k < d.i ? 'done' : k === d.i ? 'now' : '' }));
  barMid.append(box);
}
export function refreshStars(popIt) {
  if (!starToday) return;
  const s = store.stars();
  starToday.querySelector('b').textContent = s.today;
  starTotal.querySelector('b').textContent = s.total;
  if (popIt) for (const el of [starToday, starTotal]) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}

// ---- 애니메이션 도우미 ----
export function anim(el, cls, ms = 700) {
  if (!el) return;
  el.classList.remove('pop'); // 나타나기 애니메이션이 다시 돌지 않게
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

// 날아가는 별 (정답 → 위쪽 띠)
export function flyStar(fromEl) {
  try {
    const a = fromEl?.getBoundingClientRect?.() || { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const b = starToday.getBoundingClientRect();
    const s = h('div', { class: 'fly-star', html: ICON.star });
    s.style.left = a.left + a.width / 2 - 24 + 'px';
    s.style.top = a.top + a.height / 2 - 24 + 'px';
    document.body.append(s);
    requestAnimationFrame(() => {
      s.style.transform = `translate(${b.left - a.left - a.width / 2 + 24}px, ${b.top - a.top - a.height / 2 + 12}px) scale(.5)`;
      s.style.opacity = '0.2';
    });
    setTimeout(() => s.remove(), 750);
  } catch { /* 장식이라 무시 */ }
}

// ---- 누를 곳 목록과 규칙 검사 ----
function visible(el) {
  if (el.closest('[hidden]')) return false;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return false;
  const cs = getComputedStyle(el);
  return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.pointerEvents !== 'none';
}
export function targets() {
  return [...document.querySelectorAll('[data-tap]')].filter(visible).map((el) => {
    // 크기는 레이아웃 크기(나타날 때 pop 처럼 잠깐 줄어든 transform 은 빼고), 위치는 화면 좌표(가운데 기준: pop 은 가운데에서 커져요)
    const r = el.getBoundingClientRect();
    const w = el.offsetWidth || r.width, hh = el.offsetHeight || r.height;
    return {
      // frame: 화면 틀(위쪽 띠)과 같은 일을 하는 곳(안내 캐릭터 = 다시 듣기)은 4개 계산에서 빠져요(DECISIONS 지휘자 결정)
      id: el.dataset.tap, group: el.dataset.group || null, frame: !!el.closest('.bar') || el.dataset.frame === '1',
      x: Math.round(r.left + (r.width - w) / 2), y: Math.round(r.top + (r.height - hh) / 2), w: Math.round(w), h: Math.round(hh),
      cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2),
      off: el.classList.contains('off'), glow: el.classList.contains('glow'),
    };
  });
}

// 위반을 qalog.violations 에 남겨요(같은 위반은 한 번만).
const seen = new Set();
export function audit(screen, exempt) {
  const t = targets();
  const out = [];
  for (const x of t) {
    if (x.w < MIN_TAP - 0.5 || x.h < MIN_TAP - 0.5) out.push({ screen, rule: 'size', detail: `${x.id} ${x.w}x${x.h}` });
  }
  if (!exempt) {
    const main = new Set(t.filter((x) => !x.frame).map((x) => x.group || x.id));
    if (main.size > MAX_TAPS) out.push({ screen, rule: 'count', detail: `${main.size}개: ${[...main].join(', ')}` });
  }
  for (const v of out) {
    const k = v.screen + '|' + v.rule + '|' + v.detail;
    if (!seen.has(k)) { seen.add(k); qalog.violations.push(v); }
  }
  return out;
}

