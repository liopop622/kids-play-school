// 시작(부모용): 화면 전체가 한 장면. 어디를 눌러도 시작하며 소리·마이크를 깨워요. 매번 보여요(결정 8).
import { h, btn, frame } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as mic from '../mic.js';
import * as store from '../store.js';
import { host, homeArt } from '../artlib.js';

const layer = (cls, part) => h('div', { class: cls, html: homeArt(part) });
// 주인공: 자리(.st-actor) > 움직임(.st-move) > 그림
const actor = (world, mood) => h('div', { class: `st-actor st-${world}` }, h('div', { class: 'st-move', html: host(world, mood) }));

export default {
  id: 'start',
  async mount(view, p, nav) {
    frame({ show: false });
    const name = store.getName();
    let started = false;
    const begin = async () => {
      if (started) return;
      started = true;
      audio.unlock(); // 터치 안에서 바로
      go.classList.add('off');
      if (store.settings().mic) await mic.prime();
      nav.app.session.started = true;
      nav.go('home');
    };
    const go = btn('start', 'start-btn', '<span class="start-hop">' + ICON.play + '<span>시작</span></span>', begin, { label: '시작' });
    const parentBtn = btn('parent', 'start-parent', ICON.gear, () => { audio.unlock(); nav.go('gate'); }, { label: '부모 설정' });
    const scene = h('div', { class: 'st-scene', 'aria-hidden': 'true' },
      h('div', { class: 'bg-soft' },
        layer('st-night', 'st-night'), layer('st-sun', 'sun'), layer('st-cloud c1', 'cloud'), layer('st-cloud c2', 'cloud'),
        layer('st-planet', 'st-planet'),
        layer('st-hills', 'st-hills'), layer('st-town', 'st-town'), layer('st-sea', 'st-sea'), layer('st-lake', 'st-lake'), layer('st-moon', 'st-moon'), layer('st-flowers', 'flowers'),
      ),
      actor('num', 'idle'), actor('ko', 'idle'), actor('en', 'idle'),
    );
    const wrap = h('div', { class: 'start-wrap' }, scene,
      h('h1', { class: 'title' }, name ? `${name}의 놀이 학교` : '놀이 학교'), go, parentBtn);
    // 화면 어디를 눌러도 시작 (부모 톱니만 빼고)
    wrap.addEventListener('click', (e) => { if (!parentBtn.contains(e.target)) begin(); });
    view.append(wrap);
  },
};
