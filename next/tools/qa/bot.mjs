// 테스트 플레이 봇: 실제 좌표를 눌러(가려진 버튼은 못 누름) 판을 끝까지 진행해요.
// 길: correct(정답) · wrong(오답 2번 → 정답 반짝 확인 → 정답, 말하기는 조용히) · idle(무반응 → 다시 말하기 3번 확인, 마이크 거부 → 누르기)
//     explore(탐험하는 아이: correct 와 같되 이야기 장면의 모든 소품을 tap.say 개수만큼 눌러 봄) — 판 길이 재기용
import { measureRules, judgeRules, sleep } from './lib.mjs';

export const FAST = 0.02;
const IDLE = 8000 * FAST;
const MIC = { correct: 'voice', explore: 'voice', wrong: 'silence', idle: 'denied' };
// 판 길이 추정(아이 속도): 말한 대사의 녹음 길이 합 + 누를 때마다 반응 시간 + 장면마다 연출 시간. 봇은 빠른 배율로 돌아도 대사 길이는 녹음 그대로 재요.
export const KID = { tapSec: 1.2, sceneSec: 1.5 };

export class BotError extends Error {}

export class Bot {
  constructor(page, { path, label, rules }) {
    this.page = page; this.path = path; this.label = label; this.rules = rules; // rules: Set 에 위반 문구를 모음
    this.notes = [];
    this.happy = path === 'correct' || path === 'explore';
    this.timings = []; // playLevel 마다 { level, path, speechSec, taps, scenes, estSec }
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
      let x = window.__QA.targets().find((t) => t.id === id && !t.off);
      if (x && (x.cy < 0 || x.cy > innerHeight || x.cx < 0 || x.cx > innerWidth)) { // 화면 밖이면 사람처럼 스크롤해서 보이게
        document.querySelector(`[data-tap="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'center', inline: 'center' });
        x = window.__QA.targets().find((t) => t.id === id && !t.off);
      }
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
    if (s === 'complete') { // 완료 화면: 지도 버튼이 있으면 지도로, 다음 판 버튼이면 집으로
      await this.page.waitForTimeout(100); // 버튼은 잠깐 뒤부터 눌려요
      if (await this.q(() => window.__QA.targets().some((t) => t.id === 'map'))) { await this.tap('map'); await this.waitScreen('map'); s = 'map'; }
      else { await this.tap('home'); await this.waitScreen('home'); s = 'home'; }
    }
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

  // 장면 idx 가 무대까지 다 그려질 때까지(scene().ready). 빠른 배율에서 무대 그림이 바뀌기 전에 소품을 보려던 경쟁을 막아요(T-037).
  async ready(idx) {
    await this.waitFor(`장면${idx + 1} 무대 준비(ready)`, (i) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || (s && (s.index > i || (s.index === i && s.ready === true))); }, idx);
  }
  async phase(idx, phases, extra = '') {
    await this.waitFor(`장면${idx + 1} 상태 ${phases.join('|')}${extra}`,
      ({ idx, phases }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || (s && (s.index > idx || (s.index === idx && s.ready === true && phases.includes(s.phase)))); }, { idx, phases });
    return this.scene();
  }
  async waitLeave(idx) {
    await this.waitFor(`장면${idx + 1} 다음으로 넘어감`, (idx) => window.__QA.screen() !== 'play' || window.__QA.scene()?.index !== idx, idx);
  }
  // T-029: 다시 말하기가 3번 오고, 그 뒤에도 조용하면 주인공이 부드럽게 정답을 보여 주고 넘어가요(별 없음)
  async idleGiveUp(idx, t0) {
    await this.waitFor(`장면${idx + 1} 3번 다시 말한 뒤 주인공이 대신 보여 주기(giveup)`, ({ i, t0 }) => window.__QA.log().events.some((e) => e.ev === 'giveup' && e.scene === i), { i: idx, t0 }, 10000);
    // 앞 giveup 과 이번 giveup 사이의 reprompt 만 셈(빠른 배율·부하에서 t0 가 흔들려도 맞게)
    const n = await this.q(({ i }) => { const ev = window.__QA.log().events; const gi = ev.findIndex((e) => e.ev === 'giveup' && e.scene === i); let from = 0; for (let k = gi - 1; k >= 0; k--) if (ev[k].ev === 'giveup') { from = k + 1; break; } return ev.slice(from, gi).filter((e) => e.ev === 'reprompt').length; }, { i: idx });
    if (n !== 3) throw new BotError(`${this.label}: 장면${idx + 1} 다시 말하기가 ${n}번 (정확히 3번 뒤 넘어가야 해요)`);
  }

  async choose(idx, answerId, wrongIds, t0) {
    if (this.path === 'idle') { await this.idleGiveUp(idx, t0); return; }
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

  // 정답 연출 확인: 문제 장면마다 'show' 기록이 있어야 하고, onCorrect 를 적었으면 그대로 해야 해요.
  async checkShow(i, sc, t0) {
    if (!['pick', 'count', 'say'].includes(sc.type)) return;
    const shows = await this.q(({ i, t0 }) => window.__QA.log().events.filter((e) => e.ev === 'show' && e.scene === i), { i, t0 });
    const at = `${this.label}: 장면${i + 1}(${sc.type})`;
    if (!shows.length) throw new BotError(`${at} 정답 뒤 장면 연출(show)이 없었어요`);
    const s = shows[shows.length - 1];
    const oc = sc.onCorrect;
    if (!oc) {
      if (sc.type === 'pick' && !s.anim) throw new BotError(`${at} onCorrect 가 없으면 엔진 기본 연출(jump/pop/land)이 있어야 하는데 없어요`);
      return;
    }
    const prob = [];
    if (oc.anim && s.anim !== oc.anim && !(oc.anim === 'board' && sc.type === 'say')) prob.push(`anim ${s.anim} (적힌 값 ${oc.anim})`);
    if (oc.anim === 'board' && s.to !== String(oc.to ?? oc.target)) prob.push(`board 목표 ${s.to} (적힌 값 ${oc.to ?? oc.target})`);
    if (oc.anim === 'pop' && oc.target && s.actor !== String(oc.target)) prob.push(`pop 소품 ${s.actor} (적힌 값 ${oc.target})`);
    if ((oc.anim === 'pop' || oc.anim === 'jump') && oc.to && oc.to !== oc.target && s.to !== String(oc.to)) prob.push(`탈 곳 ${s.to} (적힌 값 ${oc.to})`);
    if (oc.fx && s.fx !== oc.fx) prob.push(`fx ${s.fx} (적힌 값 ${oc.fx})`);
    for (const x of Array.isArray(oc.also) ? oc.also : []) { // also: 다른 소품도 움직여야 해요
      const got = (s.also || []).find((y) => y.k === String(x.k));
      if (!got) prob.push(`also '${x.k}' 이 움직이지 않았어요`);
      else if (!got.found) prob.push(`also '${x.k}'${x.to != null ? ' → ' + x.to : ''} 를 무대에서 못 찾았어요`);
      else if (x.to != null && got.to !== String(x.to)) prob.push(`also '${x.k}' 가 ${got.to} 로 갔어요 (적힌 값 ${x.to})`);
    }
    if (oc.fx && !s.fxTarget) prob.push('fx 를 받을 소품이 없었어요');
    if (prob.length) throw new BotError(`${at} 정답 연출이 판 데이터와 달라요: ${prob.join(' / ')}`);
  }

  // 숨은 소품(hideBehind)은 문제를 내는 동안 가림 그림 뒤에 숨어 있어야 해요
  async checkHidden(i, sc) {
    const hidden = (sc.props || []).filter((p) => p.hideBehind).map((p) => String(p.k || p.pic));
    if (!hidden.length) return;
    const st = await this.q(() => window.__QA.stage());
    for (const k of hidden) {
      const p = st?.props.find((x) => x.k === k);
      if (!p) throw new BotError(`${this.label}: 장면${i + 1} 숨은 소품 '${k}' 이 무대에 없어요`);
      if (!p.hid || !p.cover) throw new BotError(`${this.label}: 장면${i + 1} '${k}' 이 가림 그림 뒤에 숨어 있지 않아요 (hid=${p.hid}, cover=${p.cover})`);
    }
  }

  // 판 하나를 끝까지. 돌려줌: { problems, starsExpected }
  async playLevel(lv) {
    let starsExpected = 1; // 판 끝 별
    let chooseScenes = 0, gaveScenes = 0; // gaveScenes: 3번 뒤 주인공이 대신 보여 준 장면(별 없음)
    let tPrev = await this.q(() => Date.now() - 50);
    const said0 = await this.q(() => window.__QA.log().said.length);
    const tLevel = tPrev;
    let moreExpected = 0, cueExpected = 0; // 이야기 장면마다 next-cue 가 적어도 한 번 더 쌓여야 해요
    for (let i = 0; i < lv.scenes.length; i++) {
      const sc = lv.scenes[i];
      const type = sc.type || 'story';
      const t0 = tPrev; // 앞 장면이 끝난 때부터 (빠른 장면은 봇이 보기 전에 연출까지 끝나기도 해서)
      await this.ready(i);
      if (type === 'story') {
        await this.phase(i, ['next']);
        await this.checkRules(` 장면${i + 1}`);
        if (this.path === 'idle') {
          // 안 누른 소품이 있으면 먼저 tap-more("다른 것도 눌러 볼까?") 한 번, 그다음 8초 뒤 next-cue(다음 권하기)
          // (빠른 배율에선 장면 시작이 봇이 보기 전에 지나가서 시간 대신 '이 판에서 지금까지 몇 번'으로 셈)
          if ((sc.props || []).some((p) => p.tap)) {
            moreExpected++;
            const n = await this.q(() => window.__QA.log().events.filter((e) => e.ev === 'tap-more').length); // 판마다 clearLog 한 뒤부터
            if (n < moreExpected) throw new BotError(`${this.label}: 장면${i + 1} 안 누른 소품이 있는데 다음 버튼 전에 '다른 것도 눌러 볼까?'(tap-more)를 말하지 않았어요`);
          }
          await this.waitFor(`장면${i + 1} 8초 가만히 → 다음 권하기(next-cue)`, (n) => window.__QA.log().events.filter((e) => e.ev === 'next-cue').length >= n, ++cueExpected, 5000)
            .catch(() => { throw new BotError(`${this.label}: 장면${i + 1} 이야기 장면에서 8초 동안 가만히 있었는데 '다음' 버튼을 소리로 권하지 않았어요`); });
        }
        if (this.path === 'correct') { const p = (sc.props || []).find((p) => p.tap); if (p) await this.tap('prop:' + (p.k || p.pic)); }
        if (this.path === 'explore') { // 모든 소품을 말 개수만큼
          for (const p of (sc.props || []).filter((p) => p.tap)) {
            const n = [].concat(p.tap.say).length;
            for (let k = 0; k < n; k++) { await this.tap('prop:' + (p.k || p.pic)); await sleep(60); }
          }
        }
        await this.tap('next');
      } else if (type === 'pick') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        if (this.path !== 'idle') await this.checkHidden(i, sc); // 가만히 있는 길은 3번 뒤 주인공이 보여 주기까지 빨라서(0.02배) 숨은 소품 검사는 1·2번 길에서만
        const wrong = sc.choices.filter((c) => c !== sc.answer).map((c) => 'choice:' + c);
        await this.choose(i, 'choice:' + sc.answer, wrong, t0);
        if (this.path === 'idle') gaveScenes++; else starsExpected++;
        chooseScenes++;
      } else if (type === 'count' && Array.isArray(sc.choices) && sc.choices.length) {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        if (this.happy) for (let k = 0; k < sc.n; k++) { await this.tap('count:' + k); }
        const wrong = sc.choices.filter((c) => c !== sc.n).map((c) => 'num:' + c);
        await this.choose(i, 'num:' + sc.n, wrong, t0);
        if (this.path === 'idle') gaveScenes++; else starsExpected++;
        chooseScenes++;
      } else if (type === 'count') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        if (this.path === 'idle') { await this.idleGiveUp(i, t0); gaveScenes++; await this.waitLeave(i); await this.checkShow(i, sc, t0); tPrev = await this.q(() => Date.now() - 5); continue; }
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
        if (this.happy) { starsExpected++; }
        if (this.path === 'wrong') {
          // 조용함 → 한 번 더 권함 → 또 조용 → 넘어감(별 없음)
          // 장면이 시작된 때(t0)부터 셈: 빠른 배율에선 봇이 보기 전에 듣기가 끝나 있기도 해요
          const listens = () => this.q((t0) => window.__QA.log().events.filter((e) => e.ev === 'listen-start' && e.t >= t0).length, t0);
          await this.waitFor(`장면${i + 1} 두 번 들어 보고 넘어감`, (i) => window.__QA.screen() !== 'play' || window.__QA.scene()?.index !== i || window.__QA.scene()?.phase === 'skip', i, 20000);
          const n = await listens();
          if (n < 1 || n > 2) throw new BotError(`${this.label}: 장면${i + 1} 소리가 없을 때 ${n}번 들었어요 (한 번 더 권하고 넘어가야 해서 최대 2번)`);
        }
        if (this.path === 'idle') {
          for (let k = 0; k < times; k++) {
            await this.phase(i, ['tapsay'], ' (마이크 거부 → 누르기)');
            await this.checkRules(` 장면${i + 1}`);
            if (k === 0) { await this.idleGiveUp(i, t0); break; } // 3번 뒤에도 조용하면 주인공이 대신 말해요(별 없음, 도움 표시는 없음)
          }
        }
      } else {
        throw new BotError(`${this.label}: 장면${i + 1} 모르는 유형 '${type}'`);
      }
      await this.waitLeave(i);
      await this.checkShow(i, sc, t0);
      tPrev = await this.q(() => Date.now() - 5);
    }
    await this.waitScreen('complete');
    // 판 길이 추정: 이 판에서 말한 대사(붙어 있는 같은 대사는 한 번) 녹음 길이 + 눌러 본 횟수 × 반응 시간 + 장면 연출
    const sp = await this.q(({ said0 }) => window.__QA.speechMs(said0, true), { said0 });
    const taps = await this.q((t) => window.__QA.log().events.filter((e) => e.ev === 'tap' && e.t >= t).length, tLevel);
    const speechSec = sp.ms / 1000, estSec = speechSec + taps * KID.tapSec + lv.scenes.length * KID.sceneSec;
    this.timings.push({ level: lv.id, path: this.path, speechSec: +speechSec.toFixed(1), taps, scenes: lv.scenes.length, estSec: Math.round(estSec), estimated: sp.estimated });
    return { starsExpected, chooseScenes, gaveScenes };
  }
}
