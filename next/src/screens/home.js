// 홈: 과목 월드 카드(최대 4개 — 지금은 월드 3개, 놀이터는 M3).
import { h, tap, frame } from '../ui.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { host, scene as sceneArt } from '../artlib.js';
import { ICON } from '../icons.js';
import { live } from '../live.js';
import { C, lines, level as loadLevel, world as getWorld } from '../content.js';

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
    live.homeReady = false;
    frame({ home: 'none' });
    audio.music('home');
    const show = store.settings().worlds;
    const worlds = C.worlds.filter((w) => !show || show.includes(w.id));
    const list = h('div', { class: 'col' });
    // 이어하기: 판을 하다 나갔으면(장면 2 이상) 맨 위에 그 판 카드. 누를 곳 4개 안에서만(월드 3개 + 이어하기 1개).
    const rs = store.getResume();
    if (rs && rs.scene >= 1 && worlds.length <= 3) {
      const lv = await loadLevel(rs.level);
      const rw = lv && getWorld(lv.world);
      if (nav.signal.aborted) return;
      if (lv && rw && (!show || show.includes(rw.id)) && rs.scene < lv.scenes.length) {
        const [c1, c2] = rw.colors || ['#FFC23C', '#FF7A3D'];
        const card = h('div', { class: 'card resume-card pop', style: { background: `linear-gradient(135deg, ${c1}, ${c2})` } },
          h('div', { class: 'resume-bg', html: sceneArt(lv.scenes[Math.min(rs.scene, lv.scenes.length - 1)].bg) }),
          h('div', { class: 'chip', html: host(rw.id, 'happy') }),
          h('div', { class: 'card-title' }, lv.title),
          h('div', { class: 'resume-play', html: ICON.play }),
        );
        tap(card, 'resume', () => nav.go('play', { level: lv.id, scene: rs.scene }), { label: lv.title });
        list.append(card);
      }
    }
    worlds.slice(0, 4).forEach((w, i) => {
      const c = worldCard(w, 'world:' + w.id, () => nav.go('map', { world: w.id }));
      c.style.animationDelay = i * 70 + 'ms';
      list.append(c);
    });
    view.append(list);
    const settle = setTimeout(() => { live.homeReady = true; }, 700); // 카드 나타나는 애니메이션이 끝난 뒤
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
