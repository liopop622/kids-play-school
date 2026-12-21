// 부모 입구: 말해 주는(그리고 글로 보여 주는) 숫자 3개를 순서대로 누르기. 틀리면 홈으로.
import { h, btn, frame, anim } from '../ui.js';
import * as audio from '../audio.js';
import { lines } from '../content.js';
import { live } from '../live.js';

const WORD = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

export default {
  id: 'gate',
  exempt: true, // 부모 화면은 누를 곳 개수 규칙에서 빠져요
  async mount(view, p, nav) {
    frame({ home: 'tap', onHome: () => nav.go('start') });
    const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const code = [];
    while (code.length < 3) { const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; code.push(k); }
    live.gate = code.slice(); // QA 봇용(화면엔 영향 없음)
    let pos = 0;
    const hint = h('div', { class: 'gate-code' }, code.map((k) => WORD[k]).join(' · '));
    const pad = h('div', { class: 'pad' });
    for (let k = 1; k <= 9; k++) {
      pad.append(btn('pad:' + k, 'pad-btn', `<span>${k}</span>`, () => {
        if (k === code[pos]) {
          pos++;
          if (pos === 3) nav.go('parent');
        } else {
          anim(pad, 'shake', 600);
          pos = 0;
          setTimeout(() => nav.go('start'), 500);
        }
      }));
    }
    view.append(h('div', { class: 'gate' }, h('h1', { class: 'title' }, '어른 확인'), hint, pad));
    const L = lines('ko');
    await nav.say(null, L.gate);
    await nav.say(null, code.map((k) => WORD[k]).join(', '));
  },
};
