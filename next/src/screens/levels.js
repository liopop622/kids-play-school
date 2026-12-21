// 판 고르기: 지역 안 판(최대 3개), 판마다 별 0~3.
import { h, tap, frame } from '../ui.js';
import { ICON } from '../icons.js';
import * as store from '../store.js';
import { scene, pic } from '../artlib.js';
import { world as getWorld, region as getRegion, regionLevels } from '../content.js';

export default {
  id: 'levels',
  async mount(view, p, nav) {
    const w = getWorld(p.world);
    const rr = getRegion(p.region);
    if (!w || !rr) return nav.go('home');
    const r = rr.region;
    frame({ home: 'tap', onHome: () => nav.go('home') });
    view.append(h('h1', { class: 'title' }, r.name));
    const list = h('div', { class: 'col' });
    view.append(list);
    nav.say(w.id, r.name);
    const lvls = await regionLevels(r);
    if (nav.signal.aborted) return;
    lvls.slice(0, 4).forEach(({ id, data }, i) => {
      const res = store.levelResult(id);
      const starsRow = h('div', { class: 'stars3' }, [0, 1, 2].map((k) => h('span', { class: 'ico', html: k < (res?.stars || 0) ? ICON.star : ICON.starEmpty })));
      const first = data?.scenes?.find((s) => s.props && s.props.length)?.props?.[0]?.pic;
      const card = h('div', { class: 'card level-card pop' + (data ? '' : ' off'), style: { animationDelay: i * 80 + 'ms' } },
        h('div', { class: 'level-bg', html: data ? scene(data.scenes[0].bg) : '' }),
        first ? h('div', { class: 'level-pic', html: pic(first) }) : null,
        h('div', { class: 'card-title' }, data ? data.title : '…'),
        starsRow,
      );
      if (data) tap(card, 'level:' + id, () => nav.go('play', { level: id }), { label: data.title });
      list.append(card);
    });
  },
};
