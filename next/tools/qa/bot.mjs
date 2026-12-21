// 테스트 플레이 봇: 실제 좌표를 눌러(가려진 버튼은 못 누름) 판을 끝까지 진행해요.
// 길: correct(정답) · wrong(오답 2번 → 정답 반짝 확인 → 정답, 말하기는 조용히) · idle(무반응 → 다시 말하기 3번 확인, 마이크 거부 → 누르기)
import { measureRules, judgeRules, sleep } from './lib.mjs';

export const FAST = 0.02;
const IDLE = 8000 * FAST;
const MIC = { correct: 'voice', wrong: 'silence', idle: 'denied' };

export class BotError extends Error {}

export class Bot {
  constructor(page, { path, label, rules }) {
    this.page = page; this.path = path; this.label = label; this.rules = rules; // rules: Set 에 위반 문구를 모음
    this.notes = [];
  }
  async q(fn, arg) { return this.page.evaluate(fn, arg); }
  screen() { return this.q(() => window.__QA.screen()); }
  scene() { return this.q(() => window.__QA.scene()); }

  async waitFor(desc, pred, arg, timeout = 15000) {
    try { await this.page.waitForFunction(pred, arg, { timeout, polling: 30 }); }
    catch { throw new BotError(`${this.label}: 기다렸는데 안 됨 — ${desc} (화면 ${await this.screen()}, 장면 ${JSON.stringify(await this.scene())})`); }
  }
  async waitScreen(id, timeout) {
    await this.waitFor(`화면 '${id}'`, (id) => window.__QA.screen() === id, id, timeout);
    if (id !== 'play') this.cur = '';
    await this.checkRules();
  }

  async checkRules(where = '') {
    if (!this.rules) return;
    await sleep(80); // pop 애니메이션 끝까지 조금
    const m = await measureRules(this.page);
    for (const v of judgeRules(m, `${this.cur || ''}${where}`.trim())) this.rules.add(v); // Set 이라 같은 위반은 한 번만
  }

  // 실제 좌표 누르기. 그 자리에 다른 것이 덮고 있으면 실패.
  async tap(id) {
    const t = await this.q((id) => {
      const x = window.__QA.targets().find((t) => t.id === id && !t.off);
      if (!x) return { err: 'none', all: window.__QA.targets().map((t) => t.id) };
      const el = document.elementFromPoint(x.cx, x.cy);
      const hit = el && el.closest('[data-tap]');
      return { ...x, hit: hit ? hit.dataset.tap : null };
    }, id);
    if (t.err) throw new BotError(`${this.label}: 누를 곳 '${id}' 가 없어요 (있는 것: ${t.all.join(', ')})`);
    if (t.hit !== id) throw new BotError(`${this.label}: '${id}' 를 누르려는데 그 자리에 '${t.hit}' 가 덮고 있어요 (${t.cx},${t.cy})`);
    await this.page.mouse.click(t.cx, t.cy);
  }

  async start() {
    await this.q((r) => window.__QA.fakeMic(r), MIC[this.path]);
    await this.waitScreen('start');
    await this.tap('start');
    await this.waitScreen('home');
  }

  // 홈/지도/완료 어디서든 판까지 UI 로 들어가기
  async enterLevel(world, region, level) {
    let s = await this.screen();
    if (s === 'complete') { await this.tap('map'); await this.waitScreen('map'); s = 'map'; }
    if (s === 'map' && (await this.q(() => document.querySelector('[data-tap^="region:"]')?.dataset.tap)) && !(await this.q((r) => !!document.querySelector(`[data-tap="region:${r}"]`), region))) {
      await this.tap('home'); await this.waitScreen('home'); s = 'home';
    }
    if (s !== 'map') {
      if (s !== 'home') { await this.tap('home'); await this.waitScreen('home'); }
      await this.tap('world:' + world); await this.waitScreen('map');
    }
    const locked = await this.q((r) => document.querySelector(`[data-tap="region:${r}"]`)?.classList.contains('locked'), region);
    if (locked) throw new BotError(`${this.label}: 지역 ${region} 이 잠겨 있어 들어갈 수 없어요 (앞 지역 판을 다 끝냈는데도)`);
    await this.tap('region:' + region); await this.waitScreen('levels');
    await this.waitFor(`판 카드 ${level}`, (l) => !!document.querySelector(`[data-tap="level:${l}"]`), level);
    this.cur = level;
    await this.tap('level:' + level); await this.waitScreen('play');
  }

  async phase(idx, phases, extra = '') {
    await this.waitFor(`장면${idx + 1} 상태 ${phases.join('|')}${extra}`,
      ({ idx, phases }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || (s && s.index === idx && phases.includes(s.phase)); }, { idx, phases });
    return this.scene();
  }
  async waitLeave(idx) {
    await this.waitFor(`장면${idx + 1} 다음으로 넘어감`, (idx) => window.__QA.screen() !== 'play' || window.__QA.scene()?.index !== idx, idx);
  }
  async idleCheck(idx) {
    // 다시 말하기가 3번 오고, 그 뒤로는 더 오지 않아야 해요.
    await this.waitFor(`장면${idx + 1} 무반응 다시 말하기 3번`, () => window.__QA.scene()?.reprompts >= 3, null, 8000);
    await sleep(IDLE * 4 + 200);
    const s = await this.scene();
    if (s.reprompts !== 3) throw new BotError(`${this.label}: 장면${idx + 1} 다시 말하기가 ${s.reprompts}번 (최대 3번)`);
  }

  async choose(idx, answerId, wrongIds) {
    if (this.path === 'idle') await this.idleCheck(idx);
    if (this.path === 'wrong') {
      for (let k = 0; k < 2; k++) {
        await this.tap(wrongIds[k]);
        await this.waitFor(`장면${idx + 1} 오답 ${k + 1}번 반응`, ({ k }) => { const s = window.__QA.scene(); return s.wrong === k + 1 && s.phase === 'ask'; }, { k });
      }
      const glow = await this.q((id) => window.__QA.targets().find((t) => t.id === id)?.glow, answerId);
      if (!glow) throw new BotError(`${this.label}: 장면${idx + 1} 2번 틀렸는데 정답(${answerId})이 반짝이지 않아요`);
    }
    await this.tap(answerId);
  }

  // 판 하나를 끝까지. 돌려줌: { problems, starsExpected }
  async playLevel(lv) {
    let starsExpected = 1; // 판 끝 별
    let chooseScenes = 0;
    for (let i = 0; i < lv.scenes.length; i++) {
      const sc = lv.scenes[i];
      const type = sc.type || 'story';
      await this.waitFor(`장면${i + 1} 시작`, (i) => window.__QA.scene()?.index === i, i);
      if (type === 'story') {
        await this.phase(i, ['next']);
        await this.checkRules(` 장면${i + 1}`);
        if (this.path === 'idle') await sleep(IDLE * 2 + 100);
        if (this.path === 'correct') { const p = (sc.props || []).find((p) => p.tap); if (p) await this.tap('prop:' + p.pic); }
        await this.tap('next');
      } else if (type === 'pick') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        const wrong = sc.choices.filter((c) => c !== sc.answer).map((c) => 'choice:' + c);
        await this.choose(i, 'choice:' + sc.answer, wrong);
        starsExpected++; chooseScenes++;
      } else if (type === 'count' && Array.isArray(sc.choices) && sc.choices.length) {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        if (this.path === 'correct') for (let k = 0; k < sc.n; k++) { await this.tap('count:' + k); }
        const wrong = sc.choices.filter((c) => c !== sc.n).map((c) => 'num:' + c);
        await this.choose(i, 'num:' + sc.n, wrong);
        starsExpected++; chooseScenes++;
      } else if (type === 'count') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        if (this.path === 'idle') await this.idleCheck(i);
        for (let k = 0; k < sc.n; k++) {
          await this.tap('count:' + k);
          await this.waitFor(`장면${i + 1} ${k + 1}개 셈`, (k) => window.__QA.scene()?.counted >= k + 1, k);
          if (this.path === 'wrong' && k === 0) { // 센 것을 또 누르면 세지 않아야 해요
            await this.tap('count:0'); await sleep(60);
            const c = (await this.scene()).counted;
            if (c !== 1) throw new BotError(`${this.label}: 장면${i + 1} 이미 센 것을 또 눌렀는데 ${c}개로 셌어요`);
          }
        }
        starsExpected++;
      } else if (type === 'say') {
        const times = sc.times || 1;
        if (this.path === 'correct') { starsExpected++; }
        if (this.path === 'wrong') {
          // 조용함 → 한 번 더 권함 → 또 조용 → 넘어감(별 없음)
          const listens = () => this.q(() => window.__QA.log().events.filter((e) => e.ev === 'listen-start').length);
          const n0 = await listens();
          await this.waitFor(`장면${i + 1} 두 번 들어 보고 넘어감`, (i) => window.__QA.screen() !== 'play' || window.__QA.scene()?.index !== i || window.__QA.scene()?.phase === 'skip', i, 20000);
          const n = (await listens()) - n0;
          if (n < 1 || n > 2) throw new BotError(`${this.label}: 장면${i + 1} 소리가 없을 때 ${n}번 들었어요 (한 번 더 권하고 넘어가야 해서 최대 2번)`);
        }
        if (this.path === 'idle') {
          for (let k = 0; k < times; k++) {
            await this.phase(i, ['tapsay'], ' (마이크 거부 → 누르기)');
            await this.checkRules(` 장면${i + 1}`);
            if (k === 0) await this.idleCheck(i);
            await this.waitFor('누르기 버튼', () => window.__QA.targets().some((t) => t.id === 'say:tap'));
            await this.tap('say:tap');
            await this.waitFor(`장면${i + 1} ${k + 1}번 말함`, ({ k, i }) => window.__QA.screen() !== 'play' || window.__QA.scene()?.index !== i || (window.__QA.scene()?.heard || 0) >= k + 1, { k, i });
          }
          starsExpected++;
        }
      } else {
        throw new BotError(`${this.label}: 장면${i + 1} 모르는 유형 '${type}'`);
      }
      await this.waitLeave(i);
    }
    await this.waitScreen('complete');
    return { starsExpected, chooseScenes };
  }
}
