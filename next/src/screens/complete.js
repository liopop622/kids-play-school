// 판 완료: 가운데 축하 카드 하나(별 3칸 → 주인공 → 받은 스티커가 날아와 붙음), 아래에 버튼 두 개.
// 주 버튼 = 다음 판(지역의 마지막 판이거나 다음 판을 못 열면 지도), 보조 버튼 = 한 번 더.
// 끝 대사 뒤 주 버튼에 반짝 고리, 8초 조용하면 주인공이 한 번 권해요.
import { h, btn, frame, anim, refreshStars } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import { host, pic, scene as sceneArt } from '../artlib.js';
import { fitViewBox } from '../bbox.js';
import { level as loadLevel, world as getWorld, region as getRegion, lines } from '../content.js';
import { regionOpen } from '../progress.js';
import { T, wait, guard } from '../timing.js';

const IDLE_MS = 8000;
const ARM_MS = 700; // 판의 마지막 화살표를 두 번 눌러도 축하를 건너뛰지 않게

// 같은 지역의 다음 판. 없거나(마지막 판) 지역이 잠겨 있으면 null.
async function nextLevel(lv) {
  const rr = getRegion(lv.region);
  if (!rr) return null;
  const ids = rr.region.levels || [];
  const i = ids.indexOf(lv.id);
  if (i < 0 || !ids[i + 1] || !(await loadLevel(ids[i + 1]))) return null;
  return regionOpen(rr.world, rr.world.regions.indexOf(rr.region)) ? ids[i + 1] : null;
}

export default {
  id: 'complete',
  async mount(view, p, nav) {
    const lv = await loadLevel(p.level);
    if (!lv) return nav.go('home');
    const after = await nextLevel(lv);
    if (nav.signal.aborted) return;
    const w = getWorld(lv.world);
    const L = lines(w?.lang);
    if (w?.lang === 'en') view.classList.add('lang-en');
    frame({ home: 'tap', onHome: () => nav.go('home') });
    refreshStars(true);

    let armed = false, touched = false, idle = null;
    const press = (fn) => () => { if (!armed) return; touched = true; clearTimeout(idle); fn(); };
    setTimeout(() => { armed = true; }, T(ARM_MS));
    nav.signal.addEventListener('abort', () => clearTimeout(idle), { once: true });

    const slots = [0, 1, 2].map(() => h('span', { class: 'slot', html: ICON.starEmpty }));
    const buddy = h('div', { class: 'done-host', html: host(lv.world, 'happy') });
    const hero = h('div', { class: 'done-hero' }, buddy);
    const card = h('div', { class: 'done-card pop' }, h('div', { class: 'slots' }, slots), hero);
    const main = after
      ? btn('next', 'done-next', `<span class="hop">${ICON.next}</span>`, press(() => nav.go('play', { level: after })), { label: '다음 이야기' })
      : btn('map', 'done-next to-map', `<span class="hop">${ICON.map}</span>`, press(() => nav.go('map', { world: lv.world })), { label: '지도로' });
    const again = btn('again', 'done-again', ICON.againPlain, press(() => nav.go('play', { level: lv.id })), { label: '한 번 더' });
    // 방금 한 판의 마지막 배경을 화면 전체에 살짝 흐리게
    const lastScene = lv.scenes[lv.scenes.length - 1];
    const bg = p.bg || lastScene?.onCorrect?.bg || lastScene?.bg;
    if (bg) view.append(h('div', { class: 'stage-bg done-bg' }, h('div', { class: 'bg-pic', 'data-bg': bg, html: sceneArt(bg) })));
    view.append(h('div', { class: 'done-wrap' },
      h('h1', { class: 'title' }, lv.title),
      card,
      h('div', { class: 'done-btns' }, again, main),
    ));

    audio.sfx('complete');
    for (let k = 0; k < (p.rating || 0); k++) {
      await wait(350, nav.signal);
      slots[k].innerHTML = ICON.star;
      anim(slots[k], 'pop', 500);
      audio.sfx('star');
    }
    if (p.sticker) {
      await wait(250, nav.signal);
      const sparks = [0, 1, 2, 3, 4, 5].map((k) => h('i', { class: 'spark', html: ICON.star, style: {
        '--dx': Math.round(Math.cos(k * Math.PI / 3) * 70) + 'px', '--dy': Math.round(Math.sin(k * Math.PI / 3) * 70) + 'px' } }));
      hero.append(h('div', { class: 'done-sticker' }, h('div', { class: 'done-book', html: ICON.book, 'aria-hidden': 'true' }), h('div', { class: 'sticker', html: pic(p.sticker) }), sparks));
      fitViewBox(hero.querySelector('.sticker'));
      audio.sfx('star');
    }
    await guard(nav.say(lv.world, lv.outro), nav.signal);
    if (p.unlocked && p.unlocked.length) {
      audio.sfx('unlock');
      await guard(nav.say(lv.world, L.unlock), nav.signal);
    }
    if (touched) return;
    main.classList.add('beckon');
    idle = setTimeout(() => {
      anim(buddy, 'a-jump', 600);
      nav.say(lv.world, L.doneCue).catch(() => {});
    }, T(IDLE_MS));
  },
};
