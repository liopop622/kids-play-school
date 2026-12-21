// 월드 지도: 지역(최대 4개)을 길로 이은 세로 지도. 잠긴 지역은 자물쇠, 끝낸 판 별 표시.
import { h, tap, frame, anim } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { scene } from '../artlib.js';
import { world as getWorld, lines } from '../content.js';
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
    const path = h('div', { class: 'map-path', style: { '--c1': c1, '--c2': c2 } });
    w.regions.slice(0, 4).forEach((r, i) => {
      const open = regionOpen(w, i);
      const got = (r.levels || []).reduce((a, id) => a + (prog[id]?.stars || 0), 0);
      const max = (r.levels || []).length * 3;
      const card = h('div', { class: 'card region-card pop' + (open ? '' : ' locked'), style: { animationDelay: i * 80 + 'ms' } },
        h('div', { class: 'region-bg', html: scene(r.bg) }),
        h('div', { class: 'region-name' }, r.name),
        open ? h('div', { class: 'region-stars' }, h('span', { class: 'ico', html: ICON.star }), `${got}/${max}`)
             : h('div', { class: 'lock', html: ICON.lock }),
      );
      tap(card, 'region:' + r.id, async () => {
        if (!open) { anim(card, 'shake'); audio.sfx('wrong'); await nav.say(w.id, lines(w.lang).locked); return; }
        nav.go('levels', { world: w.id, region: r.id });
      }, { label: r.name });
      path.append(card);
    });
    view.append(h('h1', { class: 'title' }, w.nameLocal || w.name), path);
  },
};
