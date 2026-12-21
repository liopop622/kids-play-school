// 월드 지도: 지역(최대 4개)을 길로 이은 지도. 잠긴 지역은 흐리게+자물쇠, 끝낸 판 별 표시.
// art 가 worldMap/mapSpots 를 내보내면 그림 지도(길·지역 표지·주인공 위치), 아니면 카드 지도.
// 부모 "모두 열기"를 켜도 판이 하나도 없는 지역은 숨겨요.
import { h, tap, frame, anim } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { scene, worldMap, host } from '../artlib.js';
import { world as getWorld, lines, regionLevels } from '../content.js';
import { regionOpen } from '../progress.js';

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
    let regs = w.regions.slice(0, 4).map((r, i) => ({ r, i }));
    if (store.settings().unlockAll) {
      const have = await Promise.all(regs.map(async ({ r }) => (await regionLevels(r)).some((x) => x.data)));
      if (nav.signal.aborted) return;
      regs = regs.filter((_, k) => have[k]);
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
    const title = h('h1', { class: 'title' }, w.nameLocal || w.name);
    const starsChip = (x) => x.open
      ? h('div', { class: 'region-stars' }, h('span', { class: 'ico', html: ICON.star }), `${x.got}/${x.max}`)
      : h('div', { class: 'lock', html: ICON.lock });

    const shape = () => (innerWidth > innerHeight ? 'landscape' : 'portrait');
    let pm = worldMap(w.id, shape());
    // 세로로만 그려진 그림 지도는 가로 화면(낮고 넓음)에서 너무 작아져서 카드 지도(2x2)로 대신해요
    if (pm && shape() === 'landscape' && pm.aspect < 1.1) pm = null;
    if (pm) {
      // ---- 그림 지도: 길·표지는 그림이, 누를 곳·별·자물쇠·주인공 위치는 엔진이 올려요 ----
      const wrap = h('div', { class: 'wmap' });
      const fit = h('div', { class: 'wmap-fit' });
      wrap.append(fit);
      fit.append(h('div', { class: 'wmap-bg', html: pm.svg }));
      const cur = info.find((x) => x.open && !x.done) || [...info].reverse().find((x) => x.open) || info[0];
      info.forEach((x, k) => {
        const sp = pm.spots[Math.min(k, pm.spots.length - 1)];
        const hit = h('div', { class: 'spot-hit pop' + (x === cur ? ' current' : ''), style: { animationDelay: k * 80 + 'ms' } },
          x.open ? null : h('div', { class: 'spot-fog' }));
        tap(hit, 'region:' + x.r.id, () => go(x, hit), { label: x.r.name });
        const foot = h('div', { class: 'spot-foot' }, starsChip(x));
        fit.append(h('div', { class: 'spot' + (x.open ? '' : ' locked'), style: { left: sp.x + '%', top: sp.y + '%' } }, hit, foot));
        if (x === cur) {
          const side = sp.x > 55 ? 'l' : 'r';
          fit.append(h('div', { class: 'map-host bob ' + side, style: { left: sp.x + '%', top: sp.y + '%' }, html: host(w.id, 'happy') }));
        }
      });
      view.classList.add('has-wmap');
      view.append(title, wrap);
      const resize = () => {
        const W = wrap.clientWidth, H = wrap.clientHeight;
        if (!W || !H) return;
        const fw = Math.min(W, H * pm.aspect), fh = fw / pm.aspect;
        fit.style.width = fw.toFixed(1) + 'px'; fit.style.height = fh.toFixed(1) + 'px';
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
