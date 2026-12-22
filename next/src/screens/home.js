// 홈: 한 장의 살아 있는 세계. 장소(주인공 포함)를 누르면 그 월드 지도, 이어하기는 주인공 위 말풍선. 누를 곳은 최대 4개.
import { h, tap, btn, frame } from '../ui.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { host, homeArt, levelArt, pic } from '../artlib.js';
import { ICON } from '../icons.js';
import { fitViewBox } from '../bbox.js';
import { live } from '../live.js';
import { C, lines, level as loadLevel, world as getWorld, stickerOf } from '../content.js';

// 세로 화면에서 위→아래: 우주(하늘) → 마을(땅) → 바다. 한 그림으로 이어지게.
const ORDER = ['num', 'ko', 'en'];
// 월드 이름표: 무엇을 배우는 곳인지 한눈에 (월드 이름이 아니라 메뉴 이름)
export const MENU = { ko: '한글 마을', en: '영어 바다', num: '숫자 우주' };
const rank = (id) => (ORDER.indexOf(id) + 1) || 9;

const worldStars = (w) => (w.regions || []).flatMap((r) => r.levels || []).reduce((n, id) => n + (store.levelResult(id)?.stars || 0), 0);

// 책 위로 빼꼼 내밀 새 스티커(스티커북에서 아직 안 본 것 중 마지막)
async function newestUnseen() {
  const done = store.progress().levels;
  const ids = C.worlds.flatMap((w) => (w.regions || []).flatMap((r) => r.levels || [])).filter((id) => done[id]?.done && !done[id].seen);
  return ids.length ? stickerOf(await loadLevel(ids[ids.length - 1])) : null;
}

// 땅 그림은 비율을 지켜 칸을 채워요(art 의 none 대신 slice). 세로 바다(land-en)는 위쪽 물결이 경계라 위 기준, 나머지는 바닥 기준.
const land$ = (part) => homeArt(part).replace('preserveAspectRatio="none"', `preserveAspectRatio="${part === 'land-en' ? 'xMidYMin' : 'xMidYMax'} slice"`);

function zone(w, onTap) {
  const land = w.id === 'en'
    ? [h('div', { class: 'zone-land tall', html: land$('land-en') }), h('div', { class: 'zone-land wide', html: land$('land-en-wide') })]
    : [h('div', { class: 'zone-land', html: land$('land-' + w.id) })];
  const hit = h('div', { class: 'place' },
    h('div', { class: 'place-sign' },
      h('span', { class: 'card-title sign-name' }, MENU[w.id] || w.name),
      h('div', { class: 'stat place-stars' }, h('span', { class: 'ico', html: ICON.star }), h('b', {}, String(worldStars(w))))));
  tap(hit, 'world:' + w.id, onTap, { label: MENU[w.id] || w.name });
  return h('div', { class: `zone zone-${w.id}` },
    h('div', { class: 'bg-soft', 'aria-hidden': 'true' }, land),
    h('div', { class: 'zone-art', 'aria-hidden': 'true' },
      h('div', { class: 'zone-obj', html: homeArt('obj-' + w.id) }),
      h('div', { class: 'zone-host' }, h('div', { class: 'zone-move', html: host(w.id, 'idle') })),
    ),
    hit,
  );
}

export default {
  id: 'home',
  async mount(view, p, nav) {
    live.homeReady = false;
    frame({ home: 'none', onTrophy: () => nav.go('stickers') });
    audio.music('home');
    const show = store.settings().worlds;
    const worlds = C.worlds.filter((w) => !show || show.includes(w.id)).slice(0, 4).sort((a, b) => rank(a.id) - rank(b.id));
    // 이어하기: 판을 하다 나갔으면(장면 2 이상) 그 월드 주인공 위에 말풍선. 누를 곳 4개 안에서만(장소 3개 + 말풍선 1개).
    const rs = store.getResume();
    let resume = null;
    if (rs && rs.scene >= 1 && worlds.length <= 3) {
      const lv = await loadLevel(rs.level);
      const rw = lv && getWorld(lv.world);
      if (nav.signal.aborted) return;
      if (lv && rw && (!show || show.includes(rw.id)) && rs.scene < lv.scenes.length) resume = { lv, rw };
    }
    const map = h('div', { class: 'world-map' });
    for (const w of worlds) {
      const z = zone(w, () => nav.go('map', { world: w.id }));
      if (resume && resume.rw.id === w.id) {
        const { lv } = resume;
        const bubble = h('div', { class: 'resume-bubble' },
          h('div', { class: 'bubble-float' },
            h('div', { class: 'bubble-pic', html: levelArt(lv, w.id) }),
            h('div', { class: 'bubble-play', html: ICON.play })));
        tap(bubble, 'resume', () => nav.go('play', { level: lv.id, scene: rs.scene }), { label: lv.title });
        z.classList.add('has-resume');
        z.append(bubble);
      }
      map.append(z);
    }
    // 설정(부모용): 화면 틀로 세요(누를 곳 4개 규칙 밖). 시작 화면의 부모 버튼과 같은 곳으로.
    const gear = btn('parent', 'home-gear', ICON.gear, () => nav.go('gate'), { label: '설정' });
    gear.dataset.frame = '1';
    // 스티커북: 하늘에 둥실 뜬 책. 트로피 칩과 같은 일이라 화면 틀로 세요(누를 곳 4개 규칙 밖).
    // 아직 안 본 스티커가 있으면 그 그림이 책 위로 빼꼼.
    const book = btn('stickers', 'home-book', ICON.book, () => nav.go('stickers'), { label: '스티커북' });
    book.dataset.frame = '1';
    const fresh = await newestUnseen();
    if (nav.signal.aborted) return;
    if (fresh) book.append(h('span', { class: 'book-peek', html: pic(fresh) }));
    view.append(map, gear, book);
    fitViewBox(book.querySelector('.book-peek'));
    fitViewBox(map.querySelector('.bubble-pic'));
    const settle = setTimeout(() => { live.homeReady = true; }, 700); // 장면이 나타난 뒤
    nav.signal.addEventListener('abort', () => clearTimeout(settle), { once: true });
    // 다음 날 첫 방문이면 "또 왔구나", 아니면 세션 첫 홈에서만 처음 인사
    if (store.takeWelcomeBack()) {
      nav.app.session.greeted = true;
      await nav.say(null, lines('ko').welcomeBack);
    } else if (!nav.app.session.greeted) {
      nav.app.session.greeted = true;
      await nav.say(null, lines('ko').hello);
    }
  },
};
