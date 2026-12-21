// 홈: 과목 월드 카드(최대 4개 — 지금은 월드 3개, 놀이터는 M3).
import { h, tap, frame } from '../ui.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { host } from '../artlib.js';
import { C, lines } from '../content.js';

export function worldCard(w, id, onTap) {
  const [c1, c2] = w.colors || ['#FFC23C', '#FF7A3D'];
  const card = h('div', { class: 'card world-card pop', style: { background: `linear-gradient(135deg, ${c1}, ${c2})` } },
    h('div', { class: 'chip', html: host(w.id, 'idle') }),
    h('div', { class: 'card-title' }, w.name),
  );
  return tap(card, id, onTap, { label: w.name });
}

export default {
  id: 'home',
  async mount(view, p, nav) {
    frame({ home: 'none' });
    audio.music('home');
    const show = store.settings().worlds;
    const worlds = C.worlds.filter((w) => !show || show.includes(w.id));
    const list = h('div', { class: 'col' });
    worlds.slice(0, 4).forEach((w, i) => {
      const c = worldCard(w, 'world:' + w.id, () => nav.go('map', { world: w.id }));
      c.style.animationDelay = i * 70 + 'ms';
      list.append(c);
    });
    view.append(list);
    if (!nav.app.session.greeted) {
      nav.app.session.greeted = true;
      await nav.say(null, lines('ko').hello);
    }
  },
};
