// 월드 지도: 지역(최대 4개)을 길로 이은 지도. 잠긴 지역은 흐리게+자물쇠, 끝낸 판 별 표시.
// art 가 worldMap/mapSpots 를 내보내면 그림 지도(길·지역 표지·주인공 위치), 아니면 카드 지도.
// 부모 "모두 열기"를 켜도 판이 하나도 없는 지역은 숨겨요.
import { h, tap, frame, anim } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { scene, worldMap, host } from '../artlib.js';
import { C, world as getWorld, lines, regionLevels } from '../content.js';
import { regionOpen } from '../progress.js';
import { MENU } from './home.js';

// 잠긴 표지는 SVG 필터로 회색·살짝 흐리게 (Safari 는 SVG 요소에 CSS filter 함수를 적용하지 않아요)
let lockSeq = 0;
function lockFilter(svg) {
  const id = 'wmap-lock-' + ++lockSeq;
  svg.insertAdjacentHTML('beforeend', `<defs><filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".95"/><feFuncG type="linear" slope=".95"/><feFuncB type="linear" slope=".95"/></feComponentTransfer><feGaussianBlur stdDeviation="2"/></filter></defs>`);
  return `url(#${id})`;
}

export default {
  id: 'map',
  async mount(view, p, nav) {
    const w = getWorld(p.world);
    if (!w) return nav.go('home');
    if (w.lang === 'en') view.classList.add('lang-en');
    frame({ home: 'tap', onHome: () => nav.go('home') });
    audio.music(w.bgm || w.id);
    const prog = store.progress().levels;
    const [c1, c2] = w.colors || [];

    // 보일 지역: (원래 순서 번호 i 를 잠금 계산에 써요)
    // 판이 아직 없는 지역은 지도에서 빼요(눌러도 안 열리는 자물쇠를 아이에게 보여 주지 않게).
    let regs = w.regions.slice(0, 4).map((r, i) => ({ r, i })).filter(({ r }) => (r.levels || []).length);
    if (store.settings().unlockAll) {
      // 판 파일을 기다리지 않고 바로 그려요(빈 지도가 잠깐 보이지 않게). 읽어 보고 빈 지역이 있으면 그때 다시 그려요.
      const empty = ({ r }) => (r.levels || []).every((id) => C.levelCache.has(id) && !C.levelCache.get(id));
      const unread = regs.filter(({ r }) => (r.levels || []).some((id) => !C.levelCache.has(id)));
      regs = regs.filter((x) => !empty(x));
      if (unread.length) Promise.all(unread.map(({ r }) => regionLevels(r))).then(() => { if (!nav.signal.aborted && unread.some(empty)) nav.go('map', p); });
    }
    const info = regs.map(({ r, i }) => {
      const open = regionOpen(w, i);
      const got = (r.levels || []).reduce((a, id) => a + (prog[id]?.stars || 0), 0);
      const max = (r.levels || []).length * 3;
      const done = (r.levels || []).length > 0 && r.levels.every((id) => prog[id]?.done);
      return { r, i, open, got, max, done };
    });
    const go = async (x, el) => {
      if (!x.open) { anim(el, 'shake'); audio.sfx('wrong'); await nav.say(w.id, lines(w.lang).locked); return; }
      nav.go('levels', { world: w.id, region: x.r.id });
    };
    const title = h('h1', { class: 'title' }, MENU[w.id] || w.nameLocal || w.name);
    const starsChip = (x) => x.open
      ? h('div', { class: 'region-stars' }, h('span', { class: 'ico', html: ICON.star }), `${x.got}/${x.max}`)
      : h('div', { class: 'lock', html: ICON.lock });

    const shape = () => (innerWidth > innerHeight ? 'landscape' : 'portrait');
    let pm = worldMap(w.id, shape());
    // 가로 화면에서 art 가 가로판을 안 주면(세로 그림만 있으면) 세로 그림 지도를 가운데 맞춤(contain)으로 보여요. 글자 카드 지도로는 바꾸지 않아요.
    if (pm) {
      // ---- 그림 지도: 길·표지는 그림이, 누를 곳·별·자물쇠·주인공 위치는 엔진이 올려요 ----
      const wrap = h('div', { class: 'wmap' });
      const fit = h('div', { class: 'wmap-fit' });
      wrap.append(fit);
      fit.append(h('div', { class: 'wmap-bg', html: pm.svg }));
      const cur = info.find((x) => x.open && !x.done) || [...info].reverse().find((x) => x.open) || info[0];
      const svg = fit.querySelector('svg');
      for (const m of fit.querySelectorAll('[data-spot]')) if (!regs.some(({ i }) => i === Number(m.dataset.spot))) m.style.display = 'none';
      let lock = null;
      const spots = info.map((x, k) => {
        // 그림에 data-spot 이 있으면 그 지역의 표지, 없으면 발치 점 위의 기본 크기
        const mark = fit.querySelector(`[data-spot="${x.i}"]`);
        const sp = pm.spots[Math.min(mark ? x.i : k, pm.spots.length - 1)];
        const hit = h('div', { class: 'spot-hit pop' + (x === cur ? ' current' : ''), style: { animationDelay: k * 80 + 'ms' } });
        tap(hit, 'region:' + x.r.id, () => go(x, mark || hit), { label: x.r.name });
        const foot = h('div', { class: 'spot-foot' }, starsChip(x));
        fit.append(h('div', { class: 'spot' + (x.open ? '' : ' locked'), style: { left: sp.x + '%', top: sp.y + '%' } }, hit, foot));
        if (mark && !x.open) {
          mark.classList.add('map-locked');
          mark.setAttribute('filter', lock ||= lockFilter(svg));
        }
        let buddy = null;
        if (x === cur) {
          buddy = h('div', { class: 'map-host bob', html: host(w.id, 'happy') });
          fit.append(buddy);
        }
        return { x, sp, mark, hit, foot, buddy };
      });
      // 누를 곳·자물쇠·주인공을 표지의 화면 상자에 맞춰요 (크기가 바뀔 때마다)
      const MIN = 96, PAD = 8;
      // 금색 고리(빛 9px)까지 지도 판 안에: 판 가장자리에서 고리 바깥까지 8px 이상
      const EDGE = 17;
      const place = () => {
        const W = fit.clientWidth, H = fit.clientHeight, fr = fit.getBoundingClientRect();
        if (!W || !fr.width) return;
        const z = W / fr.width; // 화면 전환 애니메이션의 확대·이동은 빼고 재요
        const boxes = spots.map(({ sp, mark }) => {
          const px = (sp.x / 100) * W, py = (sp.y / 100) * H;
          const r = mark?.getBoundingClientRect();
          let l = px - MIN / 2, t = py - 116, rw = MIN, rh = MIN;
          if (r?.width) {
            rw = Math.max(MIN, r.width * z + PAD * 2); rh = Math.max(MIN, r.height * z + PAD * 2);
            l = (r.left + r.width / 2 - fr.left) * z - rw / 2; t = (r.top + r.height / 2 - fr.top) * z - rh / 2;
          }
          // 가장자리에 걸리면 줄이지 않고 안으로 밀어요
          rw = Math.min(rw, W - EDGE * 2); rh = Math.min(rh, H - EDGE * 2);
          const L = Math.min(Math.max(EDGE, l), W - EDGE - rw), T = Math.min(Math.max(EDGE, t), H - EDGE - rh);
          return { px, py, l: L, t: T, r: L + rw, b: T + rh };
        });
        // 이웃 누를 곳이 겹치면(나타날 때 살짝 커지는 만큼의 틈 포함) 덜 겹친 방향에서 반씩 물러나요
        const GAP = 10;
        boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
          const ox = Math.min(a.r, b.r) - Math.max(a.l, b.l) + GAP, oy = Math.min(a.b, b.b) - Math.max(a.t, b.t) + GAP;
          if (ox <= 0 || oy <= 0) return;
          if (oy <= ox) { const [u, d] = a.t < b.t ? [a, b] : [b, a]; u.b -= oy / 2; d.t += oy / 2; }
          else { const [u, d] = a.l < b.l ? [a, b] : [b, a]; u.r -= ox / 2; d.l += ox / 2; }
        }));
        spots.forEach(({ sp, hit, foot, buddy }, k) => {
          const q = boxes[k];
          Object.assign(hit.style, { left: (q.l - q.px).toFixed(1) + 'px', top: (q.t - q.py).toFixed(1) + 'px', width: (q.r - q.l).toFixed(1) + 'px', height: (q.b - q.t).toFixed(1) + 'px' });
          foot.style.left = ((q.l + q.r) / 2 - q.px).toFixed(1) + 'px';
          // 자물쇠는 표지 한가운데에
          const lockEl = foot.querySelector('.lock');
          if (lockEl) foot.style.top = ((q.t + q.b) / 2 - q.py - lockEl.offsetHeight / 2).toFixed(1) + 'px';
          if (buddy) {
            const bw = buddy.offsetWidth || 72, bx = sp.x > 55 ? q.l - bw + 20 : q.r - 20;
            Object.assign(buddy.style, { left: Math.min(W - bw, Math.max(0, bx)).toFixed(1) + 'px', top: (q.py - bw + 12).toFixed(1) + 'px' });
          }
        });
      };
      view.classList.add('has-wmap');
      view.append(title, wrap);
      const resize = () => {
        const W = wrap.clientWidth, H = wrap.clientHeight;
        if (!W || !H) return;
        let fw = Math.min(W, H * pm.aspect), lift = 0;
        // 낮은 가로 화면(폰): 지역들이 가운데에 작게 몰려요. 누를 곳이 화면 안에 남는 만큼(최대 1.4배) 지도를 키우고,
        // 지역들이 세로 가운데에 오게 올리거나 내려요(지도 그림은 판 밖까지 이어져요).
        if (W > H && innerHeight <= 500) {
          const ys = pm.spots.slice(0, info.length).map((s) => s.y / 100);
          const lo = Math.min(...ys), hi = Math.max(...ys);
          const k = Math.min(1.4, (W - 8) / fw, (H - 150) / Math.max(1, (hi - lo) * (fw / pm.aspect)));
          if (k > 1) { fw *= k; lift = fw / pm.aspect * (0.5 - (lo + hi) / 2) + 35; }
        }
        const fh = fw / pm.aspect;
        fit.style.top = lift.toFixed(1) + 'px';
        fit.style.width = fw.toFixed(1) + 'px'; fit.style.height = fh.toFixed(1) + 'px';
        place();
      };
      const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
      ro?.observe(wrap);
      nav.signal.addEventListener('abort', () => ro?.disconnect(), { once: true });
      // 가로↔세로를 돌리면 그 모양에 맞게 다시 그려요
      const orient = () => { if (shape() !== startShape) nav.go('map', p); };
      const startShape = shape();
      addEventListener('resize', orient);
      nav.signal.addEventListener('abort', () => removeEventListener('resize', orient), { once: true });
      resize();
      return;
    }

    // ---- 카드 지도 ----
    const path = h('div', { class: 'map-path', style: { '--c1': c1, '--c2': c2 } });
    info.forEach((x, k) => {
      const card = h('div', { class: 'card region-card pop' + (x.open ? '' : ' locked'), style: { animationDelay: k * 80 + 'ms' } },
        h('div', { class: 'region-bg', html: scene(x.r.bg) }),
        h('div', { class: 'region-name' }, x.r.name),
        starsChip(x),
      );
      tap(card, 'region:' + x.r.id, () => go(x, card), { label: x.r.name });
      path.append(card);
    });
    view.append(title, path);
  },
};
