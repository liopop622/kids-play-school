// 이야기 플레이: 장면 6개, 위쪽 진행 점, 다시 듣기, 집 버튼은 길게 눌러야 나감.
// 문제 유형: story · pick · say · count (spell·sort·find 는 M2)
// 공통 반응: 정답 = 칭찬 + 장면 움직임(onCorrect) + 별 1개 / 오답 = 흔들림 + "다시 해 볼까?"(감점 없음)
//           2번 틀리면 정답 반짝 / 8초 무반응이면 문제 다시 말하기(최대 3번)
// 무대: 세로는 화면 높이 약 62%, 보기 칸은 남은 공간 가운데. 소품 크기는 무대에 비례(style.css --u).
import { h, tap, btn, frame, setDots, setReplay, replay, refreshStars, flyStar, anim } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as mic from '../mic.js';
import * as store from '../store.js';
import { pic, host, scene as sceneArt, ground as groundOf } from '../artlib.js';
import { level as loadLevel, world as getWorld, lines } from '../content.js';
import { checkUnlocks, rating } from '../progress.js';
import { T, wait, guard, Aborted } from '../timing.js';
import { live } from '../live.js';
import { ev } from '../qalog.js';
import { bodyOf, bodyRect } from '../bbox.js';

export const IDLE_MS = 8000;
export const MAX_REPROMPT = 3;
export const LISTEN_MS = 5000;
export const ANIMS = ['bounce', 'jump', 'wiggle', 'shake', 'spin', 'go'];
export const SHOW_ANIMS = ['board', 'pop', 'jump'];
export const FX = ['go', 'launch', 'splash', 'grow', 'fill'];
// 주인공이 이미 타고 있는 그림(동물 탄 버스 등): 이 그림이 무대에 있으면 구석 안내 캐릭터는 숨겨요. 장면에 hostHidden:true 를 적어도 숨겨요.
export const HOST_ABOARD = ['bus-full'];
const FX_MS = { go: 1300, launch: 1400, splash: 900, grow: 700, fill: 1000 };

function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// 판에서 읽을 모든 문장(미리 불러오기용)
export function levelTexts(lv, L) {
  const t = [lv.title, lv.intro, lv.outro, L.retry, L.sayCue, L.sayAgain, L.tapCue, L.together, L.nextCue, L.tapMore, ...L.numbers];
  for (const s of lv.scenes) {
    t.push(s.say, s.ask, s.hint, s.praise, s.word, s.onCorrect?.say);
    for (const p of s.props || []) if (p.tap) t.push(...[].concat(p.tap.say), p.tap.more);
  }
  return t.filter(Boolean);
}

// 점 묶음 카드(1단계 개수 고르기): 주사위처럼 놓은 점 n개. viewBox 0 0 100 100.
const DOTS = {
  1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[26, 26], [50, 50], [74, 74]],
  4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]],
};
export function dotsSVG(n, color = '#FF7A3D') {
  let pts = DOTS[n];
  if (!pts) { // 6~10: 위 5개 + 아래 나머지
    pts = [];
    for (let k = 0; k < n; k++) { const row = k < 5 ? 0 : 1, m = row ? n - 5 : Math.min(5, n), j = row ? k - 5 : k; pts.push([50 + (j - (m - 1) / 2) * 18, row ? 66 : 34]); }
  }
  const r = n > 5 ? 7.5 : n > 3 ? 10 : 12;
  const id = 'dg' + n;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".95"/></radialGradient></defs>${pts.map(([x, y]) => `<ellipse cx="${x}" cy="${y + r * 0.55}" rx="${r}" ry="${r * 0.35}" fill="#2B2440" opacity=".12"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`).join('')}</svg>`;
}

export default {
  id: 'play',
  async mount(view, p, nav) {
    const signal = nav.signal;
    const lv = await loadLevel(p.level);
    if (signal.aborted) return;
    if (!lv) return nav.go('home');
    const w = getWorld(lv.world) || { id: lv.world, lang: 'ko', colors: [] };
    const L = lines(w.lang);
    if (w.lang === 'en') view.classList.add('lang-en');
    const say = (text) => guard(nav.say(w.id, text), signal);
    const st = { tapped: new Set(), mistakes: 0, helped: 0, gained: 0, narrating: false, queued: null, mood: 'idle', sc: null, index: 0 };
    const temp = new Set(); // 무대 밖(body)에 잠깐 붙인 날아가는 그림들
    const clearTemp = () => { temp.forEach((x) => x.remove()); temp.clear(); };
    signal.addEventListener('abort', clearTemp, { once: true });

    frame({ home: 'hold', onHome: () => { store.setResume(lv.id, live.scene?.index || 0); nav.go('home'); }, dots: { n: lv.scenes.length, i: 0 } });
    audio.music(w.bgm || w.id);

    // ---- 화면 ----
    const bgEl = h('div', { class: 'stage-bg' });
    const propsEl = h('div', { class: 'props' });
    const overlay = h('div', { class: 'stage-over' });
    const hostEl = h('div', { class: 'stage-host bob' });
    // 안내 캐릭터를 누르면 다시 듣기 (위쪽 띠의 다시 듣기와 같은 일 → 누를 곳 개수에서 빠짐)
    tap(hostEl, 'host', () => { if (!replay()) anim(hostEl.firstElementChild, 'a-wiggle', 500); }, { label: '다시 듣기' });
    hostEl.dataset.frame = '1';
    const stage = h('div', { class: 'stage' }, bgEl, propsEl, overlay, hostEl);
    const tray = h('div', { class: 'tray' });
    view.append(h('div', { class: 'play-wrap' }, stage, tray));
    // 말할 때 talk, 정답 happy, 오답 think. 안내 캐릭터와 무대 위 주인공(pic:'host') 모두 바뀌어요.
    const mood = (m) => {
      st.mood = m;
      hostEl.innerHTML = host(w.id, m);
      propsEl.querySelectorAll('.prop.is-host .inner').forEach((el) => { el.innerHTML = host(w.id, m); });
    };
    mood('idle');

    const setLive = (o) => { live.scene = { ...(live.scene || {}), ...o }; };

    // ---- 바닥선: 배경은 가운데 기준으로 잘리니(slice) 실제 무대 크기로 바닥 높이를 계산해요 ----
    function layout() {
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H || !st.sc) return;
      const gy = groundOf(st.sc.bg);
      const k = Math.max(W / 1600, H / 1000);
      const off = (1000 * k - H) / 2;
      const pct = Math.max(55, Math.min(97, ((gy * k - off) / H) * 100));
      stage.style.setProperty('--ground', pct.toFixed(2) + '%');
      live.ground = { pct: +pct.toFixed(2), units: gy };
      layoutCount();
    }
    // 세기 물건: 주인공·다른 소품(그림 몸통)과 겹치지 않는 가장 넓은 빈 바닥 구간에만 놓아요.
    // 자리가 모자라면 줄 수를 늘리고 작게(최소 64px). 장면 크기가 바뀌면 다시 계산.
    let countCfg = null; // { n, items, box, sizes }
    function countSizes(n, rows) {
      if (rows === 1) return [n];
      if (rows === 2 && n > 5) return [5, n - 5]; // 6개부터 뒷줄 5개
      const sizes = Array(rows).fill(Math.floor(n / rows));
      for (let i = 0; i < n % rows; i++) sizes[i]++; // 남는 것은 뒷줄부터
      return sizes;
    }
    function layoutCount() {
      if (!countCfg) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      const { n, items, box } = countCfg;
      const sr = stage.getBoundingClientRect();
      const gy = (H * (live.ground?.pct ?? 84)) / 100;
      const obs = [];
      const add = (b) => obs.push({ l: b.x - sr.left, r: b.x + b.w - sr.left, t: b.y - sr.top, b: b.y + b.h - sr.top });
      for (const el of propsEl.querySelectorAll('.prop')) if (!el.classList.contains('gone') && !el.classList.contains('landing')) add(bodyRect(el, w.id));
      if (!hostEl.hidden) { const r = hostEl.getBoundingClientRect(); add({ x: r.left, y: r.top, w: r.width, h: r.height }); }
      const gap = 6, M = 5, lo = W * 0.02, hi = W * 0.98;
      const u = Math.max(64, Math.min(H * 0.3, W * 0.36)); // style.css --u 와 같은 식
      const csMax = Math.max(64, u * 0.85);
      const baseRows = n > 5 ? 2 : 1;
      let best = null;
      for (let rows = baseRows; rows <= Math.min(3, n); rows++) {
        const sizes = countSizes(n, rows), per = Math.max(...sizes);
        let cs = csMax, span = [lo, hi];
        for (let it = 0; it < 4; it++) {
          const top = gy - cs * (1 + 0.7 * (rows - 1));
          const blocked = obs.filter((o) => o.b > top + 2 && o.t < gy - 2).map((o) => [o.l - M, o.r + M]).sort((a, b) => a[0] - b[0]);
          let cur = lo, widest = [lo, lo];
          for (const [l, r] of blocked) { if (l > cur && l - cur > widest[1] - widest[0]) widest = [cur, l]; cur = Math.max(cur, r); }
          if (hi > cur && hi - cur > widest[1] - widest[0]) widest = [cur, hi];
          span = widest;
          const fit = (span[1] - span[0] - gap * (per - 1)) / per;
          if (fit >= cs - 0.5) break;
          cs = Math.max(0, fit);
        }
        const score = Math.min(csMax, cs) * (1 - 0.15 * (rows - baseRows));
        if (!best || score > best.score) best = { rows, sizes, cs: Math.max(64, Math.min(csMax, cs)), span, score };
      }
      overlay.style.setProperty('--cs', best.cs.toFixed(1) + 'px');
      const pw = Math.min(W, Math.max(best.span[1] - best.span[0], best.cs));
      Object.assign(box.style, { left: (best.span[0] + (best.span[1] - best.span[0] - pw) / 2).toFixed(1) + 'px', width: pw.toFixed(1) + 'px', right: 'auto' });
      if (countCfg.sizes?.join() !== best.sizes.join()) {
        countCfg.sizes = best.sizes;
        box.innerHTML = '';
        let i = 0;
        best.sizes.forEach((m, r) => {
          const row = h('div', { class: 'count-row' + (r < best.sizes.length - 1 ? ' back' : '') });
          for (let q = 0; q < m; q++) row.append(items[i++]);
          box.append(row);
        });
      }
      live.count = { rows: best.rows, cs: Math.round(best.cs), span: best.span.map(Math.round) };
    }
    // 보기 카드 크기: 보기 칸(남은 공간)에 비례. 세로는 3장이 한 줄, 가로(낮은 화면)는 3장이 한 열.
    function layoutTray() {
      const W = tray.clientWidth, H = tray.clientHeight;
      if (!W || !H) return;
      const col = getComputedStyle(tray).flexDirection === 'column';
      const cw = col ? Math.min(W * 0.86, (H - 24) / 3.15, 150) : Math.min(W * 0.29, H * 0.86, 260);
      tray.style.setProperty('--cw', Math.max(64, cw).toFixed(1) + 'px');
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { layout(); layoutTray(); }) : null;
    ro?.observe(stage); ro?.observe(tray);
    signal.addEventListener('abort', () => ro?.disconnect(), { once: true });

    // ---- 미리 불러오기 (최대 1.5초) ----
    await guard(audio.preload(w.id, levelTexts(lv, L), 1500), signal);

    // ---- 정답 연출 (onCorrect) ----
    const findK = (k) => (k == null ? null : [...propsEl.querySelectorAll('.prop')].find((x) => x.dataset.k === String(k)) || null);
    const findPic = (id) => (id == null ? null : [...propsEl.querySelectorAll('.prop')].find((x) => x.dataset.pic === String(id)) || null);
    const biggest = () => [...propsEl.querySelectorAll('.prop')].sort((a, b) => b.offsetHeight - a.offsetHeight)[0] || null;
    const rectOf = (el) => el.getBoundingClientRect();

    // el 의 그림을 dst 로 날려 보내요. 끝나면 사라짐.
    function fly(fromEl, html, dst, { scale = 0.35, ms = 700, delay = 0 } = {}) {
      return new Promise((resolve) => {
        const a = rectOf(fromEl), b = rectOf(dst);
        const size = Math.max(48, Math.min(a.width, a.height));
        const f = h('div', { class: 'fly-pic', html });
        Object.assign(f.style, { left: a.left + a.width / 2 - size / 2 + 'px', top: a.top + a.height / 2 - size / 2 + 'px', width: size + 'px', height: size + 'px', transitionDuration: T(ms) + 'ms', transitionDelay: T(delay) + 'ms' });
        document.body.append(f); temp.add(f);
        const k = Math.max(0.2, Math.min(1.2, (Math.min(b.width, b.height) * scale) / size));
        requestAnimationFrame(() => requestAnimationFrame(() => {
          f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height * 0.45 - (a.top + a.height / 2)}px) scale(${k}) rotate(-8deg)`;
          f.style.opacity = scale < 0.6 ? '0.15' : '1';
        }));
        setTimeout(() => { f.remove(); temp.delete(f); resolve(); }, T(ms + delay) + 30);
      });
    }
    function sparkle(target, n = 8) {
      if (!target) return;
      const sr = rectOf(stage), r = rectOf(target);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, d = 0.45 + Math.random() * 0.25;
        const s = h('div', { class: 'spark', html: ICON.star, style: {
          left: r.left - sr.left + r.width / 2 + 'px', top: r.top - sr.top + r.height / 2 + 'px',
          '--dx': Math.cos(a) * r.width * d + 'px', '--dy': Math.sin(a) * r.height * d + 'px', animationDelay: i * 30 + 'ms' } });
        overlay.append(s);
        setTimeout(() => s.remove(), T(1100));
      }
    }
    function drops(target, n = 9) {
      if (!target) return;
      const sr = rectOf(stage), r = rectOf(target);
      for (let i = 0; i < n; i++) {
        const a = Math.PI + (i / (n - 1)) * Math.PI, d = 0.4 + Math.random() * 0.3;
        const s = h('i', { class: 'drop', style: {
          left: r.left - sr.left + r.width / 2 + 'px', top: r.top - sr.top + r.height * 0.75 + 'px',
          '--dx': Math.cos(a) * r.width * d + 'px', '--dy': Math.sin(a) * r.height * d + 'px' } });
        overlay.append(s);
        setTimeout(() => s.remove(), T(1000));
      }
    }
    function puffs(target) {
      if (!target) return;
      const sr = rectOf(stage), r = rectOf(target);
      for (let i = 0; i < 6; i++) {
        const s = h('i', { class: 'puff', style: { left: r.left - sr.left + r.width * (0.3 + i * 0.08) + 'px', top: r.top - sr.top + r.height * 0.85 + 'px', animationDelay: i * 60 + 'ms' } });
        overlay.append(s);
        setTimeout(() => s.remove(), T(1300));
      }
    }
    async function runFx(target, fx) {
      if (!target || !FX.includes(fx)) return;
      if (fx === 'launch') { anim(target.querySelector('.inner'), 'a-shake', 500); puffs(target); await wait(350, signal); }
      if (fx === 'go') { anim(target.querySelector('.inner'), 'a-rev', 400); await wait(250, signal); }
      if (fx === 'splash') { drops(target); anim(target.querySelector('.inner'), 'a-wiggle', 900); }
      if (fx === 'fill') sparkle(target, 10);
      target.classList.add('fx-' + fx);
      await wait(FX_MS[fx], signal);
    }

    // 정답 뒤 장면이 움직여요. ctx: { kind: 'pick'|'count'|'say', el?, id?, items? }
    // onCorrect: board = 고른 그림이 to 로 날아가 들어감 / pop = 숨은 소품(target)이 튀어나옴(to 가 있으면 이어서 to 로 들어감)
    //            jump = target 이 폴짝(to 가 있으면 이어서 to 로 들어감) / fx = 받은 쪽(to, 없으면 target)에 go·launch·splash·grow·fill
    // onCorrect 가 없으면 엔진 기본: 정답 소품이 무대에 있으면 jump(숨어 있으면 pop), 없으면 고른 카드가 무대 가운데로 날아감
    async function show(sc, ctx) {
      const oc = sc.onCorrect && typeof sc.onCorrect === 'object' ? sc.onCorrect : null;
      const answerProp = ctx.id != null ? (findK(ctx.id) || findPic(ctx.id)) : null;
      let a = oc && SHOW_ANIMS.includes(oc.anim) ? oc.anim : null;
      let actor = null, dest = null;
      const fx = FX.includes(oc?.fx) ? oc.fx : (ctx.kind === 'say' && FX.includes(sc.fx) ? sc.fx : null);
      if (oc) {
        if (a === 'board') dest = findK(oc.to) || findK(oc.target);
        if (a === 'pop') actor = findK(oc.target) || answerProp || propsEl.querySelector('.prop.hid');
        if (a === 'jump') actor = findK(oc.target) || answerProp || findK(oc.to);
        if (a === 'pop' || a === 'jump') { const t = findK(oc.to); dest = t && t !== actor ? t : null; }
      } else if (answerProp) { a = answerProp.classList.contains('hid') ? 'pop' : 'jump'; actor = answerProp; }
      else if (ctx.kind === 'pick') a = 'land';
      else if (ctx.kind === 'count') a = 'cheer';
      if (a === 'board' && !dest) a = ctx.kind === 'pick' ? 'land' : 'cheer';
      if ((a === 'pop' || a === 'jump') && !actor) a = ctx.kind === 'pick' ? 'land' : 'cheer';
      let fxTarget = null;
      if (fx) fxTarget = dest || findK(oc?.target) || findK(oc?.to) || actor || propsEl.querySelector('.prop.is-host') || biggest();
      const info = { anim: a, actor: actor?.dataset.k || null, to: dest?.dataset.k || null, fx: fx || null, fxTarget: fxTarget?.dataset.k || null, say: !!oc?.say };
      setLive({ show: info });
      ev('show', { scene: st.index, ...info });

      // 무대 소품 actor 가 dest 로 들어가요(탐)
      const ride = async (el) => {
        const svg = el.querySelector('.inner svg');
        const art = svg ? svg.outerHTML : '';
        el.classList.add('gone');
        await fly(el.querySelector('.inner'), art, dest, { ms: 650 });
        anim(dest.querySelector('.inner'), 'a-bounce', 800);
        sparkle(dest, 6);
        await wait(400, signal);
      };

      if (a === 'board') {
        const srcs = ctx.items && ctx.items.length ? ctx.items : ctx.el ? [ctx.el] : [];
        const html = ctx.kind === 'pick' ? pic(String(ctx.id)) : null;
        await Promise.all(srcs.map((s, i) => {
          const svg = s.querySelector('svg');
          const art = html || svg?.outerHTML || '';
          if (svg) svg.style.visibility = 'hidden';
          return fly(s, art, dest, { delay: i * 110 });
        }));
        anim(dest.querySelector('.inner'), 'a-bounce', 800);
        sparkle(dest, 6);
        await wait(450, signal);
      } else if (a === 'pop') {
        actor.classList.remove('hid'); actor.classList.add('popped');
        anim(actor.querySelector('.inner'), 'a-jump', 700);
        await wait(800, signal);
        if (dest) await ride(actor);
      } else if (a === 'jump') {
        anim(actor.querySelector('.inner'), 'a-jump', 700);
        await wait(600, signal);
        if (dest) await ride(actor);
      } else if (a === 'land' && ctx.el) {
        const id = String(ctx.id);
        const el = makeProp({ pic: id, x: 50, y: 70, s: 1, ground: true, k: id }, st.sc);
        el.classList.add('landing');
        propsEl.append(el);
        const svg = ctx.el.querySelector('svg'); if (svg) svg.style.visibility = 'hidden';
        await fly(ctx.el, pic(id), el, { scale: 1, ms: 650 });
        el.classList.remove('landing');
        anim(el.querySelector('.inner'), 'a-jump', 700);
        await wait(500, signal);
      } else if (a === 'cheer') {
        propsEl.querySelectorAll('.prop .inner').forEach((el, i) => setTimeout(() => anim(el, 'a-jump', 800), T(i * 90)));
        await wait(600, signal);
      }
      if (fx) await runFx(fxTarget, fx);
    }

    // stars:false = 주인공이 대신 보여 준 정답(별 없음, 기록 없음)
    async function correct(el, praise, ctx, { stars = true } = {}) {
      setLive({ phase: 'praise' });
      mood('happy');
      audio.sfx('correct');
      if (stars) {
        st.gained++;
        store.addStars(1);
        store.logEvent('correct');
        store.logEvent('star');
        ev('star', { reason: 'correct' });
        flyStar(el);
        setTimeout(() => { refreshStars(true); audio.sfx('star'); }, T(500));
      } else ev('shown', { scene: st.index });
      const sc = st.sc;
      const showing = show(sc, ctx);
      showing.catch(() => {});
      await say(praise);
      if (sc.onCorrect?.say) { mood('talk'); await say(sc.onCorrect.say); mood('happy'); }
      await guard(showing, signal);
      mood('idle');
    }

    // 8초 무반응 → 다시 말하기(최대 3번). giveUp 이 있으면 3번 뒤에도 8초 조용할 때 한 번 불러요
    // (주인공이 부드럽게 정답을 보여 주고 넘어가요, 별 없음).
    function idler(repeat, giveUp) {
      let timer = null, n = 0, stopped = false;
      const arm = () => {
        clearTimeout(timer);
        if (stopped) return;
        if (n >= MAX_REPROMPT) {
          if (!giveUp) return;
          timer = setTimeout(async () => {
            if (stopped || live.noGiveUp) return; // noGiveUp: 테스트가 한 장면에 머물 때(__QA.giveUp(false))
            stopped = true;
            setLive({ gaveUp: true });
            ev('giveup', { scene: st.index });
            try { await giveUp(); } catch (e) { if (!(e instanceof Aborted)) throw e; }
          }, T(IDLE_MS));
          return;
        }
        timer = setTimeout(async () => {
          if (stopped) return;
          n++;
          setLive({ reprompts: n });
          ev('reprompt', { n });
          try { await repeat(n); } catch (e) { if (!(e instanceof Aborted)) throw e; return; }
          arm();
        }, T(IDLE_MS));
      };
      const stop = () => { stopped = true; clearTimeout(timer); };
      signal.addEventListener('abort', stop, { once: true });
      return { arm, pause: () => clearTimeout(timer), stop };
    }

    // 보기 카드들 중 정답을 고를 때까지. cards: [{ el, id }]
    // start()는 질문을 다 읽은 뒤 불러요(그때부터 8초를 셈). voice(c): 누르면 먼저 말해 줄 낱말(점 카드의 숫자).
    function chooseLoop({ cards, answer, ask, hint, praise, item, kind, items, voice }) {
      let startFn;
      const done = new Promise((resolve, reject) => {
        let wrong = 0, busy = false, helped = false;
        const giveUp = async () => {
          busy = true;
          const a = cards.find((x) => x.id === answer);
          cards.forEach((x) => { x.el.classList.remove('glow'); if (x !== a) x.el.classList.add('off', 'dim'); });
          if (!helped) { helped = true; st.helped++; setLive({ helped: st.helped }); }
          a.el.classList.add('glow');
          mood('talk');
          try {
            await say(L.together);
            a.el.classList.remove('glow');
            anim(a.el, 'a-win', 900);
            await correct(a.el, praise, { kind, el: a.el, id: a.id, items: items?.() }, { stars: false });
            resolve();
          } catch (e) { reject(e); }
        };
        const idle = idler(() => say(ask), giveUp);
        signal.addEventListener('abort', () => reject(new Aborted()), { once: true });
        for (const c of cards) {
          tap(c.el, c.tapId, async () => {
            if (busy) return;
            idle.pause();
            if (voice) {
              busy = true;
              anim(c.el, 'a-win', 500);
              try { await say(voice(c)); } catch (e) { busy = false; if (e instanceof Aborted) return reject(e); throw e; }
              busy = false;
            }
            if (c.id === answer) {
              busy = true; idle.stop();
              cards.forEach((x) => { x.el.classList.remove('glow'); if (x !== c) x.el.classList.add('off', 'dim'); });
              anim(c.el, 'a-win', 900);
              try { await correct(c.el, praise, { kind, el: c.el, id: c.id, items: items?.() }); resolve(); } catch (e) { reject(e); }
              return;
            }
            busy = true;
            wrong++; st.mistakes++;
            setLive({ wrong, phase: 'feedback' });
            ev('wrong', { id: c.id });
            store.logEvent('wrong', { item });
            anim(c.el, 'shake', 600);
            audio.sfx('wrong');
            mood('think');
            propsEl.querySelectorAll('.prop.hid .cover').forEach((x) => anim(x, 'a-wiggle', 600)); // 숨은 친구 단서
            try {
              await say(L.retry);
              if (wrong >= 2) {
                const a = cards.find((x) => x.id === answer);
                a.el.classList.add('glow');
                if (!helped) { helped = true; st.helped++; setLive({ helped: st.helped }); }
                ev('glow', { id: answer });
                await say(hint || ask);
              }
            } catch (e) { if (e instanceof Aborted) return reject(e); throw e; }
            busy = false;
            mood('idle');
            setLive({ phase: 'ask' });
            idle.arm();
          }, { label: String(c.id) });
        }
        startFn = () => { setLive({ phase: 'ask' }); idle.arm(); };
      });
      done.catch(() => {}); // 질문을 읽는 동안 화면을 나가도 처리 안 된 거부가 되지 않게(기다리는 쪽은 따로 받아요)
      setLive({ wrong: 0, reprompts: 0 });
      return { done, start: () => startFn() };
    }

    // ---- 유형 ----
    const TYPES = {
      async story(sc) {
        setLive({ phase: 'narrate' });
        setReplay(() => say(sc.say));
        // 나레이션 중 소품을 누르면 움직임·효과음만, 소품 말은 나레이션이 끝난 뒤에(나레이션을 끊지 않음)
        st.narrating = true; st.queued = null;
        mood('talk');
        try { await say(sc.say); } finally { st.narrating = false; }
        mood('idle');
        if (st.queued) { const q = st.queued; st.queued = null; mood('talk'); await say(q); mood('idle'); }
        // 아직 안 누른 소품이 있으면 다음 버튼 전에 한 번 권해요
        const left = (sc.props || []).filter((x) => x.tap && !st.tapped.has(String(x.k || x.pic)));
        if (left.length) { ev('tap-more', { k: String(left[0].k || left[0].pic) }); mood('talk'); await say(left[0].tap.more || L.tapMore); mood('idle'); }
        const next = btn('next', 'next-btn pop', ICON.next, () => {}, { label: '다음' });
        tray.append(next);
        setLive({ phase: 'next' });
        await new Promise((resolve, reject) => {
          let n = 0;
          let t = setTimeout(function nudge() {
            anim(next, 'a-bounce', 900);
            // 글 모르는 아이에게 화살표는 처음엔 뜻이 없어서 소리로도 권해요(최대 3번)
            if (n < MAX_REPROMPT) { n++; ev('next-cue', { n }); setLive({ reprompts: n }); say(L.nextCue).catch(() => {}); }
            t = setTimeout(nudge, T(IDLE_MS));
          }, T(IDLE_MS));
          next.addEventListener('click', () => { clearTimeout(t); audio.sfx('page'); resolve(); }, { once: true });
          signal.addEventListener('abort', () => { clearTimeout(t); reject(new Aborted()); }, { once: true });
        });
      },

      async pick(sc) {
        const choices = shuffle(sc.choices || []);
        setLive({ phase: 'narrate', answer: sc.answer, choices });
        setReplay(() => say(sc.ask));
        mood('talk'); await say(sc.say);
        const cards = choices.map((id, i) => {
          const el = h('div', { class: 'choice pop', style: { animationDelay: i * 90 + 'ms' }, html: pic(id) });
          return { el, id, tapId: 'choice:' + id };
        });
        tray.append(h('div', { class: 'choices' }, cards.map((c) => c.el)));
        const loop = chooseLoop({ cards, answer: sc.answer, ask: sc.ask, hint: sc.hint, praise: sc.praise, item: sc.answer, kind: 'pick' });
        setLive({ phase: 'asking' });
        mood('talk'); await say(sc.ask); mood('idle');
        loop.start();
        await loop.done;
      },

      async count(sc) {
        const n = Math.max(1, Math.min(10, sc.n | 0));
        const hasChoices = Array.isArray(sc.choices) && sc.choices.length;
        // 1단계 개수 고르기는 숫자 글자 대신 점 묶음 카드 (dots:false 로 끌 수 있음)
        const dots = hasChoices && (sc.dots === true || (sc.dots !== false && (lv.tags?.stage || 1) === 1));
        setLive({ phase: 'narrate', answer: n, mode: hasChoices ? 'choose' : 'tap', counted: 0, dots: !!dots });
        setReplay(() => say(sc.ask));
        mood('talk'); await say(sc.say);
        // 물건은 타일 없이 무대 바닥 위, 주인공·소품을 피한 빈 구간에(layoutCount). 5개 이하는 한 줄, 자리 없으면 두 줄·작게.
        const box = h('div', { class: 'count-rows' });
        overlay.append(box);
        let counted = 0, gave = false;
        let doneCounting;
        const counting = new Promise((r) => { doneCounting = r; });
        const items = [];
        const countIt = async (it) => {
          if (it.classList.contains('counted')) { anim(it.firstElementChild, 'a-wiggle', 500); return; }
          idle?.pause();
          counted++;
          it.classList.add('counted');
          it.append(h('b', { class: 'badge' }, String(counted)));
          anim(it.firstElementChild, 'a-jump', 600);
          audio.sfx('tap');
          setLive({ counted });
          ev('count', { k: counted });
          const mine = counted;
          try { await say(L.numbers[mine - 1] || String(mine)); } catch { return; }
          if (mine === n) doneCounting(it);
          else if (counted < n) idle?.arm();
        };
        const idle = hasChoices ? null : idler(() => say(sc.ask), async () => {
          // 3번 권해도 조용: 주인공이 같이 세어 줘요(별 없음)
          gave = true; st.helped++; setLive({ helped: st.helped });
          mood('talk'); await say(L.together);
          for (const it of items) if (!it.classList.contains('counted')) await countIt(it);
        });
        for (let k = 0; k < n; k++) {
          const it = h('div', { class: 'count-item pop', style: { animationDelay: k * 80 + 'ms' } }, h('div', { class: 'inner', html: pic(sc.pic) }));
          tap(it, 'count:' + k, () => { if (gave) return; countIt(it); }, { group: 'count', label: String(k + 1) });
          items.push(it);
        }
        countCfg = { n, items, box, sizes: null };
        layoutCount();
        if (!hasChoices) {
          setLive({ phase: 'ask', wrong: 0, reprompts: 0 });
          mood('talk'); await say(sc.ask); mood('idle');
          idle.arm();
          const last = await guard(counting, signal);
          idle.stop();
          items.forEach((x) => x.classList.add('off'));
          await wait(300, signal);
          await correct(last, sc.praise, { kind: 'count', el: last, id: sc.pic, items }, { stars: !gave });
          return;
        }
        const nums = shuffle(sc.choices.slice(0, 3));
        const color = (w.colors && w.colors[1]) || '#FF7A3D';
        const cards = nums.map((v, i) => ({
          el: dots
            ? h('div', { class: 'choice dots pop', style: { animationDelay: i * 90 + 'ms' }, html: dotsSVG(Number(v), color) })
            : h('div', { class: 'choice num pop', style: { animationDelay: i * 90 + 'ms' } }, h('span', {}, String(v))),
          id: Number(v), tapId: 'num:' + v,
        }));
        tray.append(h('div', { class: 'choices' }, cards.map((c) => c.el)));
        setLive({ choices: nums });
        const loop = chooseLoop({ cards, answer: n, ask: sc.ask, hint: sc.hint, praise: sc.praise, item: n, kind: 'count', items: () => items,
          voice: dots ? (c) => L.numbers[c.id - 1] || String(c.id) : null });
        setLive({ phase: 'asking' });
        mood('talk'); await say(sc.ask); mood('idle');
        loop.start();
        await loop.done;
      },

      async say(sc) {
        const times = Math.max(1, Math.min(3, sc.times | 0 || 1));
        setLive({ phase: 'narrate', answer: sc.word, times, heard: 0 });
        setReplay(() => say(sc.word));
        mood('talk'); await say(sc.say); mood('idle');
        const steps = h('div', { class: 'say-steps' }, Array.from({ length: times }, () => h('i')));
        tray.append(steps);
        let useMic = store.settings().mic && mic.supported();
        let heard = 0;
        const fx = FX.includes(sc.fx) ? sc.fx : 'grow';
        const fxStep = (k) => {
          steps.children[k]?.classList.add('done');
          propsEl.style.setProperty('--fx', String((k + 1) / times));
          propsEl.classList.add('fx-' + fx);
          propsEl.querySelectorAll('.prop .inner').forEach((el) => anim(el, 'a-fx', 700));
          audio.sfx('tap');
        };
        // 마이크 대신 누르기
        const tapOnce = (first) => new Promise((resolve, reject) => {
          const b = btn('say:tap', 'say-tap pop', ICON.mouth, () => { idle.stop(); b.remove(); resolve('tap'); }, { label: sc.word });
          tray.append(b);
          setLive({ phase: 'tapsay', mode: 'tap' });
          const idle = idler(() => say(sc.word), () => { b.remove(); resolve('giveup'); });
          signal.addEventListener('abort', () => reject(new Aborted()), { once: true });
          (first ? say(L.tapCue).then(() => say(sc.word)) : say(sc.word)).then(() => idle.arm(), () => {});
        });

        for (let k = 0; k < times; k++) {
          if (!useMic) {
            if ((await tapOnce(k === 0 && heard === 0)) === 'giveup') break; // 조용하면 캐릭터가 대신 말해요
            heard++; setLive({ heard }); fxStep(k);
            continue;
          }
          mood('talk');
          if (k === 0) await say(L.sayCue);
          await say(sc.word);
          mood('idle');
          let res = await listenOnce();
          if (res === 'silence') { // 한 번 더 권해요
            mood('talk'); await say(L.sayAgain); await say(sc.word); mood('idle');
            res = await listenOnce();
          }
          if (res === 'denied') { useMic = false; k--; continue; }
          if (res === 'voice') { heard++; setLive({ heard }); fxStep(k); await wait(250, signal); continue; }
          break; // 두 번 권해도 조용하면 캐릭터가 대신 말해요
        }
        if (heard > 0) {
          for (let k = heard; k < times; k++) fxStep(k);
          await correct(stage, sc.praise, { kind: 'say' });
        } else {
          // 지휘자 결정: 조용하면 캐릭터가 대신 말하고 장면 연출은 끝까지, 별만 안 줘요
          setLive({ phase: 'skip' }); ev('say-skip');
          mood('talk');
          await say(L.together);
          await say(sc.word);
          for (let k = 0; k < times; k++) fxStep(k);
          mood('happy');
          const showing = show(sc, { kind: 'say' });
          showing.catch(() => {});
          if (sc.onCorrect?.say) { mood('talk'); await say(sc.onCorrect.say); mood('happy'); }
          await guard(showing, signal);
          mood('idle');
        }

        async function listenOnce() {
          setReplay(null); // 들을 땐 소리를 내지 않아요
          const music = audio.pauseAll();
          const ear = h('div', { class: 'ear', html: ICON.ear });
          tray.append(ear);
          mood('think');
          setLive({ phase: 'listen', mode: 'mic' });
          let r;
          try { r = await guard(mic.listen({ ms: LISTEN_MS, signal }), signal); }
          finally { ear.remove(); }
          ev('heard', { r });
          audio.wake();
          if (music) audio.music(music);
          setReplay(() => say(sc.word));
          mood('idle');
          return r;
        }
      },
    };

    // ---- 소품 ----
    // pr: { pic, x, y, s, flip?, ground?, k?, hideBehind?, tap? } — pic:'host' 는 이 월드 주인공
    function makeProp(pr, sc) {
      const isHost = pr.pic === 'host';
      const s = Number(pr.s) || 1;
      const k = String(pr.k || pr.pic);
      const inner = h('div', { class: 'inner' + (pr.flip ? ' flip' : ''), html: isHost ? host(w.id, st.mood) : pic(pr.pic) });
      const el = h('div', {
        class: 'prop' + (pr.ground ? ' ground' : '') + (isHost ? ' is-host' : '') + (pr.hideBehind ? ' hid' : ''),
        'data-k': k, 'data-pic': pr.pic,
        style: { left: pr.x + '%', top: pr.ground ? null : pr.y + '%', '--s': s,
          '--peek-y': Number(pr.peek) > 0 ? -Math.min(0.4, Number(pr.peek)) * 100 + '%' : null, // 숨은 소품이 가림 그림 위로 보이는 비율
          '--cover-s': Number(pr.coverS) > 0 ? Math.min(2, Number(pr.coverS)) : null }, // 가림 그림만 키움
      }, h('div', { class: 'peek' }, inner));
      if (pr.hideBehind) el.append(h('div', { class: 'cover', html: pic(pr.hideBehind) }));
      // 누르는 자리는 그림 몸통(상자의 약 76%, 최소 64px) — 상자 여백끼리 겹쳐 엉뚱한 그림이 눌리지 않게
      const hit = () => { const x = h('div', { class: 'hit' }); el.append(x); return x; };
      if (sc.type === 'story' && pr.tap) {
        el.classList.add('tappable');
        const says = [].concat(pr.tap.say); // 배열이면 누를 때마다 돌아가며
        let taps = 0;
        tap(hit(), 'prop:' + k, () => {
          const a = ANIMS.includes(pr.tap.anim) ? pr.tap.anim : 'bounce';
          anim(inner, 'a-' + a, 900);
          audio.sfx('tap');
          st.tapped.add(k);
          const line = says[taps++ % says.length];
          if (st.narrating) { st.queued = line; ev('prop-queued', { k }); return; }
          say(line).catch(() => {});
        }, { label: k });
      } else if (isHost) {
        // 무대 위 주인공을 누르면 다시 듣기 (안내 캐릭터와 같은 일)
        el.classList.add('tappable');
        const x = hit();
        x.dataset.frame = '1';
        tap(x, 'host', () => { if (!replay()) anim(inner, 'a-wiggle', 500); }, { label: '다시 듣기' });
      }
      return el;
    }

    // 누르는 자리를 그림이 실제로 그려진 곳(SVG getBBox)에 맞춰요. 최소 64px.
    function fitHits() {
      for (const el of propsEl.querySelectorAll('.prop')) {
        const hit = el.querySelector(':scope > .hit');
        const svg = el.querySelector('.inner svg');
        if (!hit || !svg) continue;
        const b = bodyOf(svg, el.dataset.pic + (el.dataset.pic === 'host' ? ':' + w.id : ''));
        if (!b) continue;
        const flip = el.querySelector('.inner.flip');
        Object.assign(hit.style, { left: (flip ? 100 - b.cx : b.cx) + '%', top: b.cy + '%', width: `max(64px, ${Math.min(100, b.w * 0.92).toFixed(1)}%)`, height: `max(64px, ${Math.min(100, b.h * 0.92).toFixed(1)}%)` });
      }
    }

    // ---- 장면 그리기 ----
    function render(sc, i) {
      clearTemp();
      tray.innerHTML = '';
      overlay.innerHTML = '';
      overlay.style.removeProperty('--cs');
      countCfg = null; live.count = null;
      propsEl.className = 'props';
      propsEl.style.removeProperty('--fx');
      st.sc = sc; st.index = i; st.queued = null; st.tapped = new Set();
      bgEl.innerHTML = sceneArt(sc.bg);
      propsEl.innerHTML = '';
      for (const pr of sc.props || []) propsEl.append(makeProp(pr, sc));
      // 주인공이 무대에 소품으로 나오면 구석 안내 캐릭터는 숨겨요(한 화면에 두 번 나오지 않게)
      hostEl.hidden = !!(sc.hostHidden || (sc.props || []).some((x) => x.pic === 'host' || HOST_ABOARD.includes(x.pic)));
      layout();
      fitHits();
      setDots({ n: lv.scenes.length, i });
      setReplay(null);
      live.scene = { level: lv.id, world: w.id, index: i, n: i + 1, total: lv.scenes.length, type: sc.type || 'story',
        answer: null, choices: null, phase: 'render', wrong: 0, reprompts: 0, helped: st.helped, show: null };
      stage.classList.remove('enter'); void stage.offsetWidth; stage.classList.add('enter');
    }

    // ---- 진행 ----
    const startAt = Math.max(0, Math.min(lv.scenes.length - 1, p.scene | 0));
    render(lv.scenes[startAt], startAt);
    if (startAt === 0) {
      setLive({ phase: 'intro' });
      mood('talk');
      await say(lv.title);
      await say(lv.intro);
      mood('idle');
    }
    for (let i = startAt; i < lv.scenes.length; i++) {
      const sc = lv.scenes[i];
      if (i !== startAt) render(sc, i);
      store.setResume(lv.id, i);
      const run = TYPES[sc.type] || TYPES.story;
      await run(sc);
      await wait(350, signal);
    }

    // ---- 판 끝 ----
    live.scene = { ...live.scene, phase: 'done' };
    st.gained++;
    store.addStars(1);
    store.logEvent('star');
    store.logEvent('complete', { level: lv.id });
    ev('star', { reason: 'finish' });
    const r = rating(st.helped);
    const res = store.saveLevelResult(lv.id, r);
    const unlocked = checkUnlocks().map((x) => x.id);
    const sticker = (typeof lv.sticker === 'string' && lv.sticker) || (lv.scenes.find((s) => s.type === 'pick')?.answer) || lv.tags?.items?.find((x) => typeof x === 'string') || null;
    const newSticker = store.addSticker(sticker);
    store.clearResume();
    ev('complete', { level: lv.id, rating: r, helped: st.helped });
    nav.go('complete', { level: lv.id, rating: r, best: res.stars, gained: st.gained, unlocked, sticker: newSticker ? sticker : null });
  },
};
