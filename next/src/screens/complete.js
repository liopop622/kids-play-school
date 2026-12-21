// 판 완료: 트로피·별 3칸, 칭찬(끝 대사), 새 지역이 열리면 알림, "한 번 더"·"지도로".
import { h, btn, frame, anim, refreshStars } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import { host, pic } from '../artlib.js';
import { level as loadLevel, world as getWorld, lines } from '../content.js';
import { wait, guard } from '../timing.js';

export default {
  id: 'complete',
  async mount(view, p, nav) {
    const lv = await loadLevel(p.level);
    if (!lv) return nav.go('home');
    const w = getWorld(lv.world);
    const L = lines(w?.lang);
    if (w?.lang === 'en') view.classList.add('lang-en');
    frame({ home: 'tap', onHome: () => nav.go('home') });
    refreshStars(true);
    const slots = [0, 1, 2].map(() => h('span', { class: 'slot', html: ICON.starEmpty }));
    const again = btn('again', 'round-btn', ICON.again, () => nav.go('play', { level: lv.id }), { label: '한 번 더' });
    const toMap = btn('map', 'round-btn', ICON.map, () => nav.go('map', { world: lv.world }), { label: '지도로' });
    const sticker = p.sticker ? h('div', { class: 'sticker pop', html: pic(p.sticker) }) : null;
    view.append(h('div', { class: 'done-wrap' },
      h('h1', { class: 'title' }, lv.title),
      h('div', { class: 'done-win' },
        h('div', { class: 'trophy pop', html: ICON.trophy }),
        h('div', { class: 'slots' }, slots)),
      h('div', { class: 'done-mid' },
        h('div', { class: 'done-host bob', html: host(lv.world, 'happy') }),
        sticker),
      h('div', { class: 'row' }, again, toMap),
    ));
    audio.sfx('complete');
    for (let k = 0; k < (p.rating || 0); k++) {
      await wait(350, nav.signal);
      slots[k].innerHTML = ICON.star;
      anim(slots[k], 'pop', 500);
      audio.sfx('star');
    }
    await guard(nav.say(lv.world, lv.outro), nav.signal);
    if (p.unlocked && p.unlocked.length) {
      audio.sfx('unlock');
      await guard(nav.say(lv.world, L.unlock), nav.signal);
    }
  },
};
