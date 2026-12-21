// 이야기 플레이: 장면 6개, 위쪽 진행 점, 다시 듣기, 집 버튼은 길게 눌러야 나감.
// 문제 유형: story · pick · say · count (spell·sort·find 는 M2)
// 공통 반응: 정답 = 칭찬 + 장면 움직임 + 별 1개 / 오답 = 흔들림 + "다시 해 볼까?"(감점 없음)
//           2번 틀리면 정답 반짝 / 8초 무반응이면 문제 다시 말하기(최대 3번)
import { h, tap, btn, frame, setDots, setReplay, refreshStars, flyStar, anim } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as mic from '../mic.js';
import * as store from '../store.js';
import { pic, host, scene as sceneArt } from '../artlib.js';
import { level as loadLevel, world as getWorld, lines } from '../content.js';
import { checkUnlocks, rating } from '../progress.js';
import { T, wait, guard, Aborted } from '../timing.js';
import { live } from '../live.js';
import { ev } from '../qalog.js';

export const IDLE_MS = 8000;
export const MAX_REPROMPT = 3;
export const LISTEN_MS = 5000;
const ANIMS = ['bounce', 'jump', 'wiggle', 'shake', 'spin', 'go'];

function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// 판에서 읽을 모든 문장(미리 불러오기용)
export function levelTexts(lv, L) {
  const t = [lv.title, lv.intro, lv.outro, L.retry, L.sayCue, L.sayAgain, L.tapCue, ...L.numbers];
  for (const s of lv.scenes) {
    t.push(s.say, s.ask, s.hint, s.praise, s.word);
    for (const p of s.props || []) if (p.tap) t.push(p.tap.say);
  }
  return t.filter(Boolean);
}

export default {
  id: 'play',
  async mount(view, p, nav) {
    const signal = nav.signal;
    const lv = await loadLevel(p.level);
    if (signal.aborted) return;
    if (!lv) return nav.go('home');
    const w = getWorld(lv.world) || { id: lv.world, lang: 'ko', colors: [] };
    const L = lines(w.lang);
    const say = (text) => guard(nav.say(w.id, text), signal);
    const st = { mistakes: 0, gained: 0 };

    frame({ home: 'hold', onHome: () => { store.setResume(lv.id, live.scene?.index || 0); nav.go('home'); }, dots: { n: lv.scenes.length, i: 0 } });
    audio.music(w.bgm || w.id);

    // ---- 화면 ----
    const bgEl = h('div', { class: 'stage-bg' });
    const propsEl = h('div', { class: 'props' });
    const overlay = h('div', { class: 'stage-over' });
    const hostEl = h('div', { class: 'stage-host bob' });
    const stage = h('div', { class: 'stage' }, bgEl, propsEl, overlay, hostEl);
    const tray = h('div', { class: 'tray' });
    view.append(h('div', { class: 'play-wrap' }, stage, tray));
    const mood = (m) => { hostEl.innerHTML = host(w.id, m); };
    mood('idle');

    const setLive = (o) => { live.scene = { ...(live.scene || {}), ...o }; };

    // ---- 미리 불러오기 (최대 1.5초) ----
    await guard(audio.preload(w.id, levelTexts(lv, L), 1500), signal);

    // ---- 공통 반응 ----
    const cheerProps = () => propsEl.querySelectorAll('.prop .inner').forEach((el, i) => setTimeout(() => anim(el, 'a-jump', 800), i * 90));

    async function correct(el, praise) {
      setLive({ phase: 'praise' });
      mood('happy');
      audio.sfx('correct');
      st.gained++;
      store.addStars(1);
      store.logEvent('correct');
      store.logEvent('star');
      ev('star', { reason: 'correct' });
      flyStar(el);
      setTimeout(() => { refreshStars(true); audio.sfx('star'); }, T(500));
      cheerProps();
      await say(praise);
      mood('idle');
    }

    // 8초 무반응 → 다시 말하기(최대 3번)
    function idler(repeat) {
      let timer = null, n = 0, stopped = false;
      const arm = () => {
        clearTimeout(timer);
        if (stopped || n >= MAX_REPROMPT) return;
        timer = setTimeout(async () => {
          if (stopped) return;
          n++;
          setLive({ reprompts: n });
          ev('reprompt', { n });
          try { await repeat(); } catch (e) { if (!(e instanceof Aborted)) throw e; return; }
          arm();
        }, T(IDLE_MS));
      };
      const stop = () => { stopped = true; clearTimeout(timer); };
      signal.addEventListener('abort', stop, { once: true });
      return { arm, pause: () => clearTimeout(timer), stop };
    }

    // 보기 카드들 중 정답을 고를 때까지. cards: [{ el, id }]
    // start()는 질문을 다 읽은 뒤 불러요(그때부터 8초를 셈).
    function chooseLoop({ cards, answer, ask, hint, praise, item }) {
      let startFn;
      const done = new Promise((resolve, reject) => {
        let wrong = 0, busy = false;
        const idle = idler(() => say(ask));
        signal.addEventListener('abort', () => reject(new Aborted()), { once: true });
        for (const c of cards) {
          tap(c.el, c.tapId, async () => {
            if (busy) return;
            idle.pause();
            if (c.id === answer) {
              busy = true; idle.stop();
              cards.forEach((x) => { x.el.classList.remove('glow'); if (x !== c) x.el.classList.add('off', 'dim'); });
              anim(c.el, 'a-win', 900);
              try { await correct(c.el, praise); resolve(); } catch (e) { reject(e); }
              return;
            }
            wrong++; st.mistakes++;
            setLive({ wrong, phase: 'feedback' });
            ev('wrong', { id: c.id });
            store.logEvent('wrong', { item });
            anim(c.el, 'shake', 600);
            audio.sfx('wrong');
            mood('think');
            try {
              await say(L.retry);
              if (wrong >= 2) {
                const a = cards.find((x) => x.id === answer);
                a.el.classList.add('glow');
                ev('glow', { id: answer });
                await say(hint || ask);
              }
            } catch (e) { if (e instanceof Aborted) return reject(e); throw e; }
            mood('idle');
            setLive({ phase: 'ask' });
            idle.arm();
          }, { label: String(c.id) });
        }
        startFn = () => { setLive({ phase: 'ask' }); idle.arm(); };
      });
      setLive({ wrong: 0, reprompts: 0 });
      return { done, start: () => startFn() };
    }

    // ---- 유형 ----
    const TYPES = {
      async story(sc) {
        setLive({ phase: 'narrate' });
        setReplay(() => say(sc.say));
        mood('talk'); await say(sc.say); mood('idle');
        const next = btn('next', 'next-btn pop', ICON.next, () => {}, { label: '다음' });
        tray.append(next);
        setLive({ phase: 'next' });
        await new Promise((resolve, reject) => {
          let t = setTimeout(function nudge() { anim(next, 'a-bounce', 900); t = setTimeout(nudge, T(IDLE_MS)); }, T(IDLE_MS));
          next.addEventListener('click', () => { clearTimeout(t); audio.sfx('page'); resolve(); }, { once: true });
          signal.addEventListener('abort', () => { clearTimeout(t); reject(new Aborted()); }, { once: true });
        });
      },

      async pick(sc) {
        const choices = shuffle(sc.choices || []);
        setLive({ phase: 'narrate', answer: sc.answer, choices });
        setReplay(() => say(sc.ask));
        mood('talk'); await say(sc.say);
        const cards = choices.map((id, i) => {
          const el = h('div', { class: 'choice pop', style: { animationDelay: i * 90 + 'ms' }, html: pic(id) });
          return { el, id, tapId: 'choice:' + id };
        });
        tray.append(h('div', { class: 'choices' }, cards.map((c) => c.el)));
        const loop = chooseLoop({ cards, answer: sc.answer, ask: sc.ask, hint: sc.hint, praise: sc.praise, item: sc.answer });
        setLive({ phase: 'asking' });
        await say(sc.ask); mood('idle');
        loop.start();
        await loop.done;
      },

      async count(sc) {
        const n = Math.max(1, Math.min(10, sc.n | 0));
        const hasChoices = Array.isArray(sc.choices) && sc.choices.length;
        setLive({ phase: 'narrate', answer: n, mode: hasChoices ? 'choose' : 'tap', counted: 0 });
        setReplay(() => say(sc.ask));
        mood('talk'); await say(sc.say);
        const row = h('div', { class: 'count-row' + (n > 5 ? ' many' : '') });
        overlay.append(row);
        let counted = 0;
        let doneCounting;
        const counting = new Promise((r) => { doneCounting = r; });
        const idle = hasChoices ? null : idler(() => say(sc.ask));
        for (let k = 0; k < n; k++) {
          const it = h('div', { class: 'count-item pop', style: { animationDelay: k * 80 + 'ms' }, html: pic(sc.pic) });
          tap(it, 'count:' + k, async () => {
            if (it.classList.contains('counted')) { anim(it, 'a-wiggle', 500); return; }
            idle?.pause();
            counted++;
            it.classList.add('counted');
            it.append(h('b', { class: 'badge' }, String(counted)));
            anim(it.firstElementChild, 'a-jump', 600);
            audio.sfx('tap');
            setLive({ counted });
            ev('count', { k: counted });
            const mine = counted;
            try { await say(L.numbers[mine - 1] || String(mine)); } catch { return; }
            if (mine === n) doneCounting(it);
            else if (counted < n) idle?.arm();
          }, { group: 'count', label: String(k + 1) });
          row.append(it);
        }
        if (!hasChoices) {
          setLive({ phase: 'ask', wrong: 0, reprompts: 0 });
          await say(sc.ask); mood('idle');
          idle.arm();
          const last = await guard(counting, signal);
          idle.stop();
          row.querySelectorAll('.count-item').forEach((x) => x.classList.add('off'));
          await wait(300, signal);
          await correct(last, sc.praise);
          return;
        }
        const nums = shuffle(sc.choices.slice(0, 3));
        const cards = nums.map((v, i) => ({ el: h('div', { class: 'choice num pop', style: { animationDelay: i * 90 + 'ms' } }, h('span', {}, String(v))), id: Number(v), tapId: 'num:' + v }));
        tray.append(h('div', { class: 'choices' }, cards.map((c) => c.el)));
        setLive({ choices: nums });
        const loop = chooseLoop({ cards, answer: n, ask: sc.ask, hint: sc.hint, praise: sc.praise, item: n });
        setLive({ phase: 'asking' });
        await say(sc.ask); mood('idle');
        loop.start();
        await loop.done;
      },

      async say(sc) {
        const times = Math.max(1, Math.min(3, sc.times | 0 || 1));
        setLive({ phase: 'narrate', answer: sc.word, times, heard: 0 });
        setReplay(() => say(sc.word));
        mood('talk'); await say(sc.say);
        const steps = h('div', { class: 'say-steps' }, Array.from({ length: times }, () => h('i')));
        tray.append(steps);
        let useMic = store.settings().mic && mic.supported();
        let heard = 0;
        const fxStep = (k) => {
          steps.children[k]?.classList.add('done');
          propsEl.style.setProperty('--fx', String((k + 1) / times));
          propsEl.classList.add('fx-' + (sc.fx || 'grow'));
          propsEl.querySelectorAll('.prop .inner').forEach((el) => anim(el, 'a-fx', 700));
          audio.sfx('tap');
        };
        // 마이크 대신 누르기
        const tapOnce = (first) => new Promise((resolve, reject) => {
          const b = btn('say:tap', 'say-tap pop', ICON.mouth, () => { idle.stop(); b.remove(); resolve(); }, { label: sc.word });
          tray.append(b);
          setLive({ phase: 'tapsay', mode: 'tap' });
          const idle = idler(() => say(sc.word));
          signal.addEventListener('abort', () => reject(new Aborted()), { once: true });
          (first ? say(L.tapCue).then(() => say(sc.word)) : say(sc.word)).then(() => idle.arm(), () => {});
        });

        for (let k = 0; k < times; k++) {
          if (!useMic) {
            await tapOnce(k === 0 && heard === 0);
            heard++; setLive({ heard }); fxStep(k);
            continue;
          }
          if (k === 0) await say(L.sayCue);
          await say(sc.word);
          let res = await listenOnce();
          if (res === 'silence') {
            await say(L.sayAgain); await say(sc.word);
            res = await listenOnce();
          }
          if (res === 'denied') { useMic = false; k--; continue; }
          if (res === 'voice') { heard++; setLive({ heard }); fxStep(k); await wait(250, signal); continue; }
          break; // 두 번 권해도 조용하면 넘어가요
        }
        if (heard > 0) await correct(stage, sc.praise);
        else { setLive({ phase: 'skip' }); ev('say-skip'); }
        propsEl.classList.remove('fx-' + (sc.fx || 'grow'));

        async function listenOnce() {
          setReplay(null); // 들을 땐 소리를 내지 않아요
          const music = audio.pauseAll();
          const ear = h('div', { class: 'ear', html: ICON.ear });
          tray.append(ear);
          mood('think');
          setLive({ phase: 'listen', mode: 'mic' });
          let r;
          try { r = await guard(mic.listen({ ms: LISTEN_MS, signal }), signal); }
          finally { ear.remove(); }
          ev('heard', { r });
          audio.wake();
          if (music) audio.music(music);
          setReplay(() => say(sc.word));
          mood('idle');
          return r;
        }
      },
    };

    // ---- 장면 그리기 ----
    function render(sc, i) {
      tray.innerHTML = '';
      overlay.innerHTML = '';
      propsEl.className = 'props';
      propsEl.style.removeProperty('--fx');
      bgEl.innerHTML = sceneArt(sc.bg);
      propsEl.innerHTML = '';
      for (const pr of sc.props || []) {
        const s = Number(pr.s) || 1;
        const el = h('div', { class: 'prop', style: { left: pr.x + '%', top: pr.y + '%', '--s': s } },
          h('div', { class: 'inner' + (pr.flip ? ' flip' : ''), html: pic(pr.pic) }));
        if (sc.type === 'story' && pr.tap) {
          el.classList.add('tappable');
          tap(el, 'prop:' + pr.pic, () => {
            const a = ANIMS.includes(pr.tap.anim) ? pr.tap.anim : 'bounce';
            anim(el.firstElementChild, 'a-' + a, 900);
            audio.sfx('tap');
            say(pr.tap.say).catch(() => {});
          }, { label: pr.pic });
        }
        propsEl.append(el);
      }
      setDots({ n: lv.scenes.length, i });
      setReplay(null);
      live.scene = { level: lv.id, world: w.id, index: i, n: i + 1, total: lv.scenes.length, type: sc.type || 'story',
        answer: null, choices: null, phase: 'render', wrong: 0, reprompts: 0 };
      stage.classList.remove('enter'); void stage.offsetWidth; stage.classList.add('enter');
    }

    // ---- 진행 ----
    const startAt = Math.max(0, Math.min(lv.scenes.length - 1, p.scene | 0));
    render(lv.scenes[startAt], startAt);
    if (startAt === 0) {
      setLive({ phase: 'intro' });
      mood('talk');
      await say(lv.title);
      await say(lv.intro);
      mood('idle');
    }
    for (let i = startAt; i < lv.scenes.length; i++) {
      const sc = lv.scenes[i];
      if (i !== startAt) render(sc, i);
      store.setResume(lv.id, i);
      const run = TYPES[sc.type] || TYPES.story;
      await run(sc);
      await wait(350, signal);
    }

    // ---- 판 끝 ----
    live.scene = { ...live.scene, phase: 'done' };
    st.gained++;
    store.addStars(1);
    store.logEvent('star');
    store.logEvent('complete', { level: lv.id });
    ev('star', { reason: 'finish' });
    const r = rating(st.mistakes);
    const res = store.saveLevelResult(lv.id, r);
    const unlocked = checkUnlocks().map((x) => x.id);
    const sticker = (lv.scenes.find((s) => s.type === 'pick')?.answer) || lv.tags?.items?.find((x) => typeof x === 'string') || null;
    const newSticker = store.addSticker(sticker);
    store.clearResume();
    ev('complete', { level: lv.id, rating: r });
    nav.go('complete', { level: lv.id, rating: r, best: res.stars, gained: st.gained, unlocked, sticker: newSticker ? sticker : null });
  },
};
