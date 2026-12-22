// 부모 화면(M0): 아이 이름, 소리 설정(배경음악·효과음·말하기 문제), 모두 열기, 기록 지우기.
import { h, btn, frame, refreshStars } from '../ui.js';
import * as store from '../store.js';
import * as audio from '../audio.js';

export default {
  id: 'parent',
  exempt: true,
  async mount(view, p, nav) {
    frame({ home: 'tap', onHome: () => nav.go(nav.app.session.started ? 'home' : 'start') });
    audio.stopMusic();
    const wrap = h('div', { class: 'parent' });
    const render = () => {
      const s = store.settings();
      const st = store.stars();
      wrap.innerHTML = '';
      const nameIn = h('input', { class: 'name-in', type: 'text', value: store.getName(), placeholder: '아이 이름', maxlength: '20', 'aria-label': '아이 이름' });
      nameIn.addEventListener('change', () => store.setName(nameIn.value));
      const toggle = (key, label) => btn('set:' + key, 'toggle' + (s[key] ? ' on' : ''), `<span>${label}</span><b>${s[key] ? '켜짐' : '꺼짐'}</b>`, () => {
        store.patchSettings({ [key]: !store.settings()[key] });
        render();
      });
      let confirmReset = false;
      const reset = btn('set:reset', 'toggle danger', '<span>기록 지우기</span><b>별·진행·이름</b>', () => {
        if (!confirmReset) { confirmReset = true; reset.querySelector('b').textContent = '한 번 더 누르면 지워요'; return; }
        store.resetProgress(); refreshStars(); render(); // 진행·별·이름만, 설정은 그대로
      });
      wrap.append(
        h('h1', { class: 'title' }, '부모 설정'),
        h('label', { class: 'field' }, h('span', {}, '아이 이름'), nameIn),
        toggle('bgm', '배경음악'),
        toggle('sfx', '효과음'),
        toggle('mic', '말하기 문제 (끄면 누르기)'),
        toggle('unlockAll', '모두 열기'),
        reset,
        h('p', { class: 'small' }, `오늘 별 ${st.today} · 모은 별 ${st.total}`),
      );
    };
    render();
    view.append(wrap);
  },
};
