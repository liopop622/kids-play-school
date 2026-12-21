// 시작(부모용): 큰 버튼 하나로 소리·마이크를 깨워요. 매번 보여요(결정 8).
import { h, btn, frame } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as mic from '../mic.js';
import * as store from '../store.js';
import { host } from '../artlib.js';
import { C } from '../content.js';

export default {
  id: 'start',
  async mount(view, p, nav) {
    frame({ show: false });
    const name = store.getName();
    const hosts = h('div', { class: 'start-hosts' }, C.worlds.map((w) => h('div', { class: 'start-host', html: host(w.id, 'happy') })));
    const go = btn('start', 'start-btn pop', ICON.play + '<span>시작</span>', async () => {
      audio.unlock(); // 터치 안에서 바로
      go.classList.add('off');
      if (store.settings().mic) await mic.prime();
      nav.app.session.started = true;
      nav.go('home');
    }, { label: '시작' });
    const parentBtn = btn('parent', 'start-parent', ICON.gear, () => { audio.unlock(); nav.go('gate'); }, { label: '부모 설정' });
    view.append(
      h('div', { class: 'start-wrap' },
        h('h1', { class: 'title' }, name ? `${name}의 놀이 학교` : '놀이 학교'),
        hosts,
        go,
        parentBtn,
      ),
    );
  },
};
