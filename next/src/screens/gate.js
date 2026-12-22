// 부모 입구: 말해 주는(그리고 글로 보여 주는) 숫자 3개를 순서대로 누르기. 틀리면 처음 화면으로.
// 숫자는 한 자씩 따로 말해요(낱자 음성 파일 '일'~'구' 재사용).
import { h, btn, frame, anim } from '../ui.js';
import { lines } from '../content.js';
import { live } from '../live.js';
import { wait } from '../timing.js';

export const WORD = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

export default {
  id: 'gate',
  exempt: true, // 부모 화면은 누를 곳 개수 규칙에서 빠져요
  async mount(view, p, nav) {
    frame({ home: 'tap', onHome: () => nav.go(nav.app.session.started ? 'home' : 'start') });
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
          setTimeout(() => nav.go(nav.app.session.started ? 'home' : 'start'), 500);
        }
      }));
    }
    view.append(h('div', { class: 'gate' }, h('div', { class: 'gate-head' }, h('h1', { class: 'title' }, '어른 확인'), hint), pad));
    const L = lines('ko');
    await nav.say(null, L.gate);
    for (const k of code) {
      if (nav.signal.aborted) return;
      await nav.say(null, WORD[k]);
      await wait(250, nav.signal);
    }
  },
};
