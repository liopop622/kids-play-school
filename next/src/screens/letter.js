// 문제 유형 letter(글자 찾기). play.js 의 TYPES 가 판 상태(env)를 넘겨 불러요. 고르기 규칙(오답·반짝·8초)은 chooseLoop 그대로.
//
// { say, letter, names:{글자:읽는 말}, tiles:[글자 3], word, pic, carrier:'balloon'|'bubble'|'star', ask, hint, praise, onCorrect }
// 글자가 든 풍선·물방울·별 셋이 장면 안에서 둥실거려요. 찾을 글자는 주인공 옆 나무 팻말에 pic 그림과 함께 계속 보여요(모양 맞추기).
import { h, anim } from '../ui.js';
import * as audio from '../audio.js';
import { pic } from '../artlib.js';
import { bodyRect } from '../bbox.js';
import { T, wait } from '../timing.js';
import { ev } from '../qalog.js';

const MIN = 96;       // 떠다니는 것의 누를 곳
const FLY_MS = 620;

// 탈것 그림(장면 속 물건)은 화면 틀에 가까운 장식이라 그림 모듈이 아니라 여기서 단순한 모양으로 그려요(아이콘과 같은 급)
const SHAPE = {
  balloon: (c, d) => `<svg viewBox="0 0 100 124"><path d="M50 98 C44 108 58 112 50 122" fill="none" stroke="#6B5B7B" stroke-width="2.5"/>
    <ellipse cx="50" cy="48" rx="46" ry="47" fill="${c}" stroke="#fff" stroke-width="5"/><path d="M50 93 l-8 10 h16 z" fill="${d}"/>
    <ellipse cx="29" cy="27" rx="10" ry="15" transform="rotate(35 29 27)" fill="#fff" opacity=".55"/></svg>`,
  bubble: (c, d) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${c}" fill-opacity=".92" stroke="#fff" stroke-width="5"/>
    <circle cx="50" cy="50" r="40" fill="none" stroke="${d}" stroke-opacity=".5" stroke-width="3"/>
    <ellipse cx="30" cy="28" rx="12" ry="8" transform="rotate(-40 30 28)" fill="#fff" opacity=".85"/><circle cx="72" cy="74" r="6" fill="#fff" opacity=".7"/></svg>`,
  star: (c, d) => `<svg viewBox="0 0 100 100"><path d="M50 4 L64 32 L95 37 L73 60 L78 92 L50 78 L22 92 L27 60 L5 37 L36 32 Z" fill="${c}" stroke="#fff" stroke-width="7" stroke-linejoin="round"/>
    <path d="M50 4 L64 32 L95 37 L73 60 L78 92 L50 78 L22 92 L27 60 L5 37 L36 32 Z" fill="none" stroke="${d}" stroke-width="2" stroke-linejoin="round"/></svg>`,
};
const COLORS = { balloon: [['#FF6B5E', '#C9372C'], ['#3D9BF0', '#1C6FBE'], ['#35B56A', '#1F8247']],
  bubble: [['#8FE3FF', '#1C86B8'], ['#B9F2D8', '#1F8A63'], ['#D6CCFF', '#6248C0']],
  star: [['#FFD23C', '#C98A00'], ['#FFB25C', '#C66A10'], ['#FFE98A', '#B89300']] };

// 낱자(ㅂ)·소문자(b)는 글꼴에서 작게 나와서 조금 키워요
const sizeClass = (l) => (/[\u3131-\u318E]/.test(l) ? ' jamo' : /^[a-z]$/.test(l) ? ' lower' : '');

export async function letterType(env, sc) {
  const { stage, propsEl, overlay, hostEl, signal, st, w, say, mood, setLive, setReplay, chooseLoop, sparkle, temp } = env;
  const target = String(sc.letter);
  const tiles = (sc.tiles || []).map(String);
  const carrier = SHAPE[sc.carrier] ? sc.carrier : 'balloon';
  const nameOf = (l) => sc.names?.[l] || l;

  const order = tiles.slice();
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }

  const cards = order.map((l, i) => {
    const [c, d] = COLORS[carrier][i % 3];
    const art = h('div', { class: 'letter-art', style: { animationDelay: -i * 1.1 + 's' }, html: SHAPE[carrier](c, d) }, h('span', { class: 'letter-char' + sizeClass(l) }, l));
    const el = h('div', { class: 'letter-float pop ' + carrier, style: { animationDelay: i * 120 + 'ms' } }, art);
    return { el, id: l, tapId: 'letter:' + l };
  });
  const signChar = h('b', { class: 'letter-char' + sizeClass(target) }, target);
  const sign = h('div', { class: 'letter-sign pop', 'data-qa': 'letter-sign' }, h('div', { class: 'board' }, signChar, h('span', { class: 'sign-pic', html: pic(sc.pic) })), h('i', { class: 'post' }));
  overlay.append(sign, ...cards.map((c) => c.el));

  // ---- 배치: 팻말은 주인공 옆 바닥, 떠다니는 것은 그 위 하늘에 세 칸 ----
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight;
    if (!W || !H) return;
    const sr = stage.getBoundingClientRect(), f = sr.width / W || 1;
    const rel = (r) => ({ l: (r.x - sr.left) / f, t: (r.y - sr.top) / f, r: (r.x - sr.left + r.w) / f, b: (r.y - sr.top + r.h) / f });
    const big = innerWidth >= 700 && innerHeight >= 700;
    const s = Math.max(58, Math.min(W * 0.17, H * 0.16, big ? 120 : 92));
    sign.style.setProperty('--sw', s.toFixed(1) + 'px');
    const sw = sign.offsetWidth, sh = sign.offsetHeight;
    const gy = Math.min(H - 6, (H * (parseFloat(stage.style.getPropertyValue('--ground')) || 84)) / 100);
    const things = [...propsEl.querySelectorAll('.prop:not(.gone)')].map((el) => ({ host: el.classList.contains('is-host'), ...rel(bodyRect(el, w.id)) }));
    let host = things.find((o) => o.host);
    if (!hostEl.hidden) {
      // 구석 주인공은 팻말 곁 바닥에 세워요
      const hw = Math.max(96, Math.min(W * 0.3, H * 0.34, big ? 260 : 150));
      hostEl.style.width = hw + 'px';
      hostEl.style.left = '4px';
      hostEl.style.top = Math.max(0, gy - hw * 0.9) + 'px';
      host = { host: true, l: 4, t: Math.max(0, gy - hw * 0.9), r: 4 + hw, b: Math.max(0, gy - hw * 0.9) + hw };
      things.push(host);
    }
    const overlap = (x, y, bw, bh) => things.reduce((a, o) => a + Math.max(0, Math.min(x + bw, o.r) - Math.max(x, o.l)) * Math.max(0, Math.min(y + bh, o.b) - Math.max(y, o.t)), 0);
    const clampX = (x) => Math.max(4, Math.min(W - sw - 4, x));
    const y0 = Math.min(H - sh - 2, gy - sh + 6);
    const spots = [];
    if (host) spots.push([host.r + 4, y0], [host.l - sw - 4, y0]);
    spots.push([4, y0], [W - sw - 4, y0], [(W - sw) / 2, y0], [W * 0.25 - sw / 2, y0], [W * 0.75 - sw / 2, y0]);
    // 옆자리가 소품으로 막히면 그 앞(조금 아래)에 세워요
    const y1 = Math.min(H - sh - 2, y0 + sh * 0.75);
    spots.push(...spots.map(([x]) => [x, y1]));
    let best = null;
    for (const [x, y] of spots.map(([x, y]) => [clampX(x), y])) {
      const over = overlap(x, y, sw, sh);
      if (!best || over < best.over - 1) best = { x, y, over };
    }
    sign.style.left = best.x.toFixed(1) + 'px';
    sign.style.top = best.y.toFixed(1) + 'px';
    things.push({ l: best.x, t: best.y, r: best.x + sw, b: best.y + sh });

    const ratio = carrier === 'balloon' ? 1.24 : 1;
    const d = Math.max(MIN, Math.min(W * 0.31, (H * 0.36) / ratio, big ? 200 : 126));
    const colW = W / 3;
    const xs = [0, 1, 2].map((i) => colW * (i + 0.5) - d / 2).map((x) => Math.max(6, Math.min(W - d - 6, x)));
    // 지그재그 높이: 하늘 가운데쯤. 아래에 소품·팻말이 있으면 그 위로
    const stagger = H > W ? [0.62, 0.3, 0.5] : [0.3, 0.02, 0.2];
    cards.forEach((c, i) => {
      const bh = d * ratio;
      const room = Math.max(0, gy - bh);
      let y = Math.max(8, room * stagger[i]);
      const floor = things.filter((o) => Math.min(xs[i] + d, o.r) - Math.max(xs[i], o.l) > 4).reduce((a, o) => Math.min(a, o.t), H);
      if (y + bh > floor - 10) y = Math.max(8, floor - 10 - bh);
      Object.assign(c.el.style, { left: xs[i].toFixed(1) + 'px', top: y.toFixed(1) + 'px', width: d.toFixed(1) + 'px', height: bh.toFixed(1) + 'px' });
      c.el.style.setProperty('--d', d.toFixed(1) + 'px');
    });
  }
  st.relayout = layout;
  layout();

  // 맞으면: 펑 → 글자가 팻말로 날아가 붙고 낱말을 읽어요
  async function won(c) {
    const from = c.el.querySelector('.letter-char');
    const a = from.getBoundingClientRect(), b = signChar.getBoundingClientRect();
    const fly = h('div', { class: 'letter-fly letter-char' }, target);
    Object.assign(fly.style, { left: a.left + a.width / 2 + 'px', top: a.top + a.height / 2 + 'px', fontSize: getComputedStyle(from).fontSize, transitionDuration: T(FLY_MS) + 'ms' });
    document.body.append(fly);
    temp.add(fly);
    from.style.visibility = 'hidden';
    sparkle(c.el, 10);
    audio.sfx('tap');
    c.el.classList.add('popped-balloon');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      fly.style.translate = `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`;
      fly.style.fontSize = getComputedStyle(signChar).fontSize;
    }));
    await wait(FLY_MS + 40, signal);
    fly.remove();
    temp.delete(fly);
    sign.classList.add('got');
    anim(sign, 'a-bounce', 700);
    sparkle(sign, 8);
    ev('letter', { letter: target });
    mood('happy');
    await say(sc.word);
  }

  setLive({ phase: 'narrate', answer: target, choices: order });
  setReplay(() => say(sc.ask));
  mood('talk'); await say(sc.say);
  const loop = chooseLoop({ cards, answer: target, ask: sc.ask, hint: sc.hint, praise: sc.praise, item: target, kind: 'letter', voice: (c) => nameOf(c.id), won });
  setLive({ phase: 'asking' });
  mood('talk'); await say(sc.ask); mood('idle');
  loop.start();
  await loop.done;
}
