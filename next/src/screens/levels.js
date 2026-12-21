// 판 고르기: 지역 안 판(최대 3개), 판마다 별 0~3. 아직 없는 판은 보이지 않아요.
import { h, tap, frame } from '../ui.js';
import { ICON } from '../icons.js';
import * as store from '../store.js';
import { scene, pic, host } from '../artlib.js';
import { world as getWorld, region as getRegion, regionLevels } from '../content.js';

export default {
  id: 'levels',
  async mount(view, p, nav) {
    const w = getWorld(p.world);
    const rr = getRegion(p.region);
    if (!w || !rr) return nav.go('home');
    if (w.lang === 'en') view.classList.add('lang-en');
    const r = rr.region;
    frame({ home: 'tap', onHome: () => nav.go('home') });
    view.append(h('h1', { class: 'title' }, r.name));
    const list = h('div', { class: 'col' });
    view.append(list);
    nav.say(w.id, r.name);
    const lvls = (await regionLevels(r)).filter((x) => x.data);
    if (nav.signal.aborted) return;
    lvls.slice(0, 3).forEach(({ id, data }, i) => {
      const res = store.levelResult(id);
      const starsRow = h('div', { class: 'stars3' }, [0, 1, 2].map((k) => h('span', { class: 'ico', html: k < (res?.stars || 0) ? ICON.star : ICON.starEmpty })));
      const props = data.scenes?.find((s) => s.props && s.props.length)?.props || [];
      const main = props.slice().sort((a, b) => (b.s || 1) - (a.s || 1))[0]?.pic;
      const art = main === 'host' ? host(w.id, 'happy') : main ? pic(main) : null;
      const card = h('div', { class: 'card level-card pop', style: { animationDelay: i * 80 + 'ms' } },
        h('div', { class: 'level-art' },
          h('div', { class: 'level-bg', html: scene(data.scenes[0].bg) }),
          art ? h('div', { class: 'level-pic', html: art }) : null, starsRow),
        h('div', { class: 'level-band' }, h('div', { class: 'card-title' }, data.title)),
      );
      tap(card, 'level:' + id, () => nav.go('play', { level: id }), { label: data.title });
      list.append(card);
    });
  },
};
