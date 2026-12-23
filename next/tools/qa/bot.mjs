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
    if (s === 'levels') { await this.tap('home'); await this.waitScreen('map'); s = 'map'; } // 판 고르기의 집 = 지도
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
    const n = await this.q(({ i }) => { const ev = window.__QA.log().events; const gi = ev.findLastIndex((e) => e.ev === 'giveup' && e.scene === i); let from = 0; for (let k = gi - 1; k >= 0; k--) if (ev[k].ev === 'giveup') { from = k + 1; break; } return ev.slice(from, gi).filter((e) => e.ev === 'reprompt').length; }, { i: idx });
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
    if (!['pick', 'count', 'say', 'find', 'sort', 'spell', 'letter', 'trace', 'write'].includes(sc.type)) return;
    const shows = await this.q(({ i, t0 }) => window.__QA.log().events.filter((e) => e.ev === 'show' && e.scene === i), { i, t0 });
    const at = `${this.label}: 장면${i + 1}(${sc.type})`;
    if (!shows.length) throw new BotError(`${at} 정답 뒤 장면 연출(show)이 없었어요`);
    const s = shows[shows.length - 1];
    const oc = sc.onCorrect;
    // say 만 적혀 있어도 무언가는 움직여야 해요
    if (!s.anim && !s.fx && !s.enter && !s.swap && !(s.also || []).length) throw new BotError(`${at} 정답 뒤 아무 연출도 없었어요 (대사만 나옴)`);
    if (sc.type === 'pick' && !s.anim) throw new BotError(`${at} 고른 것이 움직이는 연출(anim)이 없었어요`);
    // 연출이 끝난 화면: 나온 친구는 가림에 20% 넘게 덮이지 않고, 들어온 그림은 무대 안에 80% 이상 보여야 해요
    const done = (await this.q(({ i, t0 }) => window.__QA.log().events.filter((e) => e.ev === 'after-show' && e.scene === i), { i, t0 })).pop();
    if (!done) throw new BotError(`${at} 정답 연출이 끝나지 않고 장면이 넘어갔어요`);
    for (const p of done.popped) if (p.covered > 0.2) throw new BotError(`${at} 나온 '${p.k}' 가 가림 그림에 ${Math.round(p.covered * 100)}% 덮였어요 (20% 까지)`);
    if (done.enter && done.enter.shown < 0.8) throw new BotError(`${at} 들어온 '${done.enter.k}' 가 무대에 ${Math.round(done.enter.shown * 100)}% 만 보여요`);
    if (!oc) return;
    const prob = [];
    if (oc.enter && s.enter !== String(oc.enter.k || oc.enter.pic)) prob.push(`enter ${s.enter} (적힌 값 ${oc.enter.k || oc.enter.pic})`);
    if (oc.anim && s.anim !== oc.anim && !(oc.anim === 'board' && ['say', 'spell', 'letter', 'trace', 'write'].includes(sc.type))) prob.push(`anim ${s.anim} (적힌 값 ${oc.anim})`);
    if (oc.anim === 'board' && s.to !== String(oc.to ?? oc.target)) prob.push(`board 목표 ${s.to} (적힌 값 ${oc.to ?? oc.target})`);
    if (oc.anim === 'pop' && oc.target && s.actor !== String(oc.target)) prob.push(`pop 소품 ${s.actor} (적힌 값 ${oc.target})`);
    if ((oc.anim === 'pop' || oc.anim === 'jump') && typeof oc.to === 'string' && oc.to !== oc.target && s.to !== String(oc.to)) prob.push(`탈 곳 ${s.to} (적힌 값 ${oc.to})`);
    // to: 숫자 + fx:'go' 는 "그 자리까지 달려가 서기"라서 화면 밖으로 떠나는 go 는 하지 않아요
    const drives = typeof oc.to === 'number' && oc.fx === 'go';
    if (drives && !s.drive) prob.push(`to ${oc.to} 로 달려간 소품이 없어요`);
    if (oc.fx && !drives && s.fx !== oc.fx) prob.push(`fx ${s.fx} (적힌 값 ${oc.fx})`);
    for (const x of Array.isArray(oc.also) ? oc.also : []) { // also: 다른 소품도 움직여야 해요
      const got = (s.also || []).find((y) => y.k === String(x.k));
      if (!got) prob.push(`also '${x.k}' 이 움직이지 않았어요`);
      else if (!got.found) prob.push(`also '${x.k}'${x.to != null ? ' → ' + x.to : ''} 를 무대에서 못 찾았어요`);
      else if (x.to != null && got.to !== String(x.to)) prob.push(`also '${x.k}' 가 ${got.to} 로 갔어요 (적힌 값 ${x.to})`);
      if (x.anim === 'ride' && !(done.rode || []).includes(String(x.k))) prob.push(`also '${x.k}' 가 ${x.to} 에 타지 않았어요(ride)`);
    }
    if (oc.fx && !drives && !s.fxTarget) prob.push('fx 를 받을 소품이 없었어요');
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

  // 무대 안에서 아무 누를 곳도 없는 한 점(찾기의 '빈 곳')
  async tapEmpty() {
    const pt = await this.q(() => {
      const r = document.querySelector('.stage').getBoundingClientRect();
      for (let fy = 0.3; fy < 0.95; fy += 0.07) for (let fx = 0.05; fx < 0.96; fx += 0.09) {
        const x = r.left + r.width * fx, y = r.top + r.height * fy, el = document.elementFromPoint(x, y);
        if (el?.closest('.stage') && !el.closest('[data-tap]')) return { x, y };
      }
      return null;
    });
    if (!pt) throw new BotError(`${this.label}: 무대에 빈 곳이 없어요`);
    await this.page.mouse.click(pt.x, pt.y);
  }
  async waitWrong(idx, k) {
    await this.waitFor(`장면${idx + 1} 오답 ${k}번 반응`, (k) => { const s = window.__QA.scene(); return s.wrong === k && s.phase === 'ask'; }, k);
  }
  async glowing(ids) { return this.q((ids) => window.__QA.targets().some((t) => ids.includes(t.id) && t.glow), ids); }

  async find(i, sc, t0) {
    if (this.path === 'idle') { await this.idleGiveUp(i, t0); return; }
    const targets = sc.targets.map((k) => 'find:' + k);
    if (this.path === 'wrong') {
      const other = (sc.props || []).map((p) => String(p.k || p.pic)).find((k) => !sc.targets.includes(k) && k !== 'host');
      // 배경(빈 곳)은 오답이 아니에요
      await this.tapEmpty(); await sleep(60);
      if (await this.q(() => window.__QA.scene()?.wrong)) throw new BotError(`${this.label}: 장면${i + 1} 빈 곳을 눌렀는데 오답으로 셌어요`);
      if (other) {
        for (let k = 1; k <= 2; k++) { await this.tap('prop:' + other); await this.waitWrong(i, k); }
        if (!(await this.glowing(targets))) throw new BotError(`${this.label}: 장면${i + 1} 2번 틀렸는데 남은 것이 반짝이지 않아요`);
      }
    }
    for (let k = 0; k < targets.length; k++) {
      await this.tap(targets[k]);
      await this.waitFor(`장면${i + 1} ${k + 1}개 찾음`, ({ k, i }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || s.index !== i || s.found >= k + 1; }, { k, i });
    }
  }

  // 끌어 놓기: 실제 마우스 누르고 옮기고 놓기
  async drag(from, to) {
    const get = async (id) => {
      const t = await this.q((id) => window.__QA.targets().find((x) => x.id === id && !x.off), id);
      if (!t) throw new BotError(`${this.label}: 끌기 대상 '${id}' 가 없어요`);
      return t;
    };
    await this.page.waitForTimeout(120); // 물건이 나타나는 움직임
    const a = await get(from), b = await get(to);
    await this.page.mouse.move(a.cx, a.cy); await this.page.mouse.down();
    await this.page.mouse.move(b.cx, b.cy, { steps: 5 }); await this.page.mouse.up();
  }
  async sort(i, sc, t0) {
    if (this.path === 'idle') { await this.idleGiveUp(i, t0); return; }
    const need = sc.items.map((it, j) => ({ ...it, j })).filter((it) => it.to != null);
    const said0 = await this.q(() => window.__QA.log().said.length);
    const placedIs = (n) => this.waitFor(`장면${i + 1} ${n}개 넣음`, ({ n, i }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || s.index !== i || s.placed >= n; }, { n, i });
    if (this.path === 'wrong') {
      const bad = sc.items.findIndex((it) => it.to == null);
      for (let k = 1; k <= 2; k++) {
        if (bad >= 0) await this.tap('item:' + bad);
        else if (sc.bins.length > 1) { await this.tap('item:' + need[0].j); await this.tap('bin:' + sc.bins.find((b) => b.k !== need[0].to).k); }
        else return this.sortRight(need, placedIs); // 틀릴 방법이 없는 장면
        await this.waitWrong(i, k);
      }
      if (!(await this.glowing(sc.bins.map((b) => 'bin:' + b.k)))) throw new BotError(`${this.label}: 장면${i + 1} 2번 틀렸는데 맞는 통이 반짝이지 않아요`);
    }
    await this.sortRight(need, placedIs);
    // T6: 넣은 물건(틀린 길이면 안 맞는 물건도)의 item.say 를 말했어야 해요
    const want = [...need.map((it) => it.say), this.path === 'wrong' ? sc.items.find((it) => it.to == null)?.say : null].filter(Boolean);
    if (want.length) await this.waitFor(`장면${i + 1} 집은 물건 이름(item.say) 말하기: ${want.join(' / ')}`, ({ want, from }) => { const said = window.__QA.log().said.slice(from).map((x) => x.text); return want.every((t) => said.includes(t)); }, { want, from: said0 }, 5000);
  }
  // 첫 물건은 누르고 누르기, 나머지는 끌어 놓기(두 방법 다 확인)
  async sortRight(need, placedIs) {
    for (let k = 0; k < need.length; k++) {
      const it = need[k];
      if (k === 0) { await this.tap('item:' + it.j); await this.tap('bin:' + it.to); }
      else await this.drag('item:' + it.j, 'bin:' + it.to);
      await placedIs(k + 1);
    }
  }

  // 글자 맞추기: wrong = 틀린 조각 2번 → 정답 조각 반짝. 첫 빈칸은 누르기, 다음 빈칸은 그 칸에 끌어 놓기(두 방법 다 확인)
  async spell(i, sc, t0) {
    if (this.path === 'idle') { await this.idleGiveUp(i, t0); return; }
    const letters = [...sc.word], blanks = [...sc.blanks].sort((a, b) => a - b);
    const used = new Set();
    const tileFor = (ch) => sc.tiles.findIndex((t, j) => t === ch && !used.has(j));
    if (this.path === 'wrong') {
      const bad = sc.tiles.findIndex((t) => !blanks.some((b) => letters[b] === t));
      for (let k = 1; k <= 2; k++) { await this.tap('tile:' + bad); await this.waitWrong(i, k); }
      if (!(await this.glowing(['tile:' + tileFor(letters[blanks[0]])]))) throw new BotError(`${this.label}: 장면${i + 1} 2번 틀렸는데 정답 조각이 반짝이지 않아요`);
    }
    // 첫 조각은 마지막 빈칸 것을 눌러요(왼쪽부터가 아니어도 제 칸으로, 오답 아님). 다음은 다른 칸에 끌어 놓아도 제 칸으로.
    const order = [...blanks].reverse();
    for (let k = 0; k < order.length; k++) {
      const b = order[k];
      const j = tileFor(letters[b]);
      used.add(j);
      if (k === 0) await this.tap('tile:' + j);
      else {
        await this.page.waitForTimeout(120);
        const p = await this.q(({ j, at }) => {
          const mid = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
          return { a: mid(document.querySelector(`[data-tap="tile:${j}"]`)), b: mid(document.querySelector(`[data-cell="${at}"]`)) };
        }, { j, at: order[0] });
        await this.page.mouse.move(p.a.x, p.a.y); await this.page.mouse.down();
        await this.page.mouse.move(p.b.x, p.b.y, { steps: 5 }); await this.page.mouse.up();
      }
      await this.waitFor(`장면${i + 1} 빈칸 ${k + 1}개 채움`, ({ k, i }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || s.index !== i || s.filled >= k + 1; }, { k, i });
      await this.waitFor(`장면${i + 1} 조각이 ${b}번 칸으로`, ({ b, ch, i }) => { const s = window.__QA.scene(); const el = document.querySelector(`[data-cell="${b}"]`); return window.__QA.screen() !== 'play' || s.index !== i || (el && el.textContent === ch && !el.classList.contains('blank')); }, { b, ch: letters[b], i }, 4000);
    }
  }

  // 길 긋기. correct: 길을 따라 바르게. wrong: 끝을 바로 누르기(순간이동 안 함) → 삐뚤빼뚤 → 중간에 떼기(그 자리) → 거꾸로 긋기(안 돌아감) → 끝까지.
  // idle: 가만히 → 3번 권하고 주인공이 혼자(별 없음)
  async trace(i, sc, t0) {
    if (this.path === 'idle') { await this.idleGiveUp(i, t0); return; }
    const info = () => this.q(() => window.__QA.scene()?.trace);
    const at = `${this.label}: 장면${i + 1}(trace)`;
    const first = await info();
    const P = first.pts, n = P.length, half = first.width / 2;
    const prog = async () => (await info())?.progress ?? 1;
    const m = this.page.mouse;
    const stroke = async (to, jitter = 0) => {
      for (let k = 0; k <= to; k++) {
        const j = jitter && k > 0 && k < n - 1 ? (k % 2 ? jitter : -jitter) : 0;
        await m.move(P[k][0] + j * 0.7, P[k][1] + j * 0.7, { steps: 2 });
        await sleep(16);
      }
    };
    if (this.path === 'wrong') {
      await m.move(...P[n - 1]); await m.down(); await sleep(120); await m.up();
      const jumped = await prog();
      if (jumped > 0.6) throw new BotError(`${at} 길 끝을 바로 눌렀는데 ${Math.round(jumped * 100)}% 까지 순간이동했어요`);
      const mid = Math.floor(n * 0.7);
      await m.move(...P[0]); await m.down(); await stroke(mid, half * 0.8); await sleep(250); await m.up();
      const held = await prog();
      if (held < 0.4 || held >= 0.9) throw new BotError(`${at} 삐뚤빼뚤 70% 까지 그었는데 진행 ${Math.round(held * 100)}%`);
      await sleep(150);
      if (Math.abs((await prog()) - held) > 0.02) throw new BotError(`${at} 손을 뗐는데 진행이 달라졌어요`);
      await m.move(...P[mid]); await m.down(); for (let k = mid; k >= 2; k -= 3) await m.move(...P[k]); await sleep(120); await m.up();
      if ((await prog()) < held - 0.001) throw new BotError(`${at} 거꾸로 그었더니 되돌아갔어요`);
    }
    await m.move(...P[0]); await m.down(); await stroke(n - 1); await sleep(300); await m.up();
    await this.waitFor(`장면${i + 1} 길 끝까지 감`, (i) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || s.index !== i || s.trace?.progress >= 0.9 || s.phase === 'praise'; }, i, 6000);
  }

  // 글자 따라 그리기. correct: 획마다 긋고 떼기. wrong: 마지막 점부터 누르기(대자마자 안 끝남) → 손 안 떼고 삐뚤빼뚤 계속.
  // idle: 가만히 → 3번 권하고 주인공이 그림(별 없음)
  async write(i, sc, t0) {
    if (this.path === 'idle') { await this.idleGiveUp(i, t0); return; }
    const info = () => this.q(() => window.__QA.scene()?.write);
    const at = `${this.label}: 장면${i + 1}(write ${sc.letter})`;
    const first = await info();
    const L = first.lines, half = first.width / 2, m = this.page.mouse;
    const jitter = this.path === 'wrong' ? half * 0.6 : 0;
    if (this.path === 'wrong') {
      await m.move(...L[0][L[0].length - 1]); await m.down(); await sleep(120); await m.up();
      const c = await info();
      if (c.stroke > 0 || c.at > 0.6) throw new BotError(`${at} 획 끝을 바로 눌렀는데 ${c.stroke + 1}번째 획 ${Math.round(c.at * 100)}% 까지 갔어요`);
    }
    let down = false;
    for (let s = 0; s < L.length; s++) {
      await this.waitFor(`장면${i + 1} ${s + 1}번째 획 차례`, ({ s, i }) => { const c = window.__QA.scene(); return c.index === i && c.write?.stroke === s && !c.write.busy; }, { s, i }, 6000);
      const P = L[s];
      await m.move(...P[0]);
      if (!down) { await m.down(); down = true; }
      for (let k = 0; k < P.length; k++) {
        const j = jitter && k > 0 && k < P.length - 1 ? (k % 2 ? jitter : -jitter) : 0;
        await m.move(P[k][0] + j * 0.7, P[k][1] + j * 0.7, { steps: 2 });
        await sleep(16);
      }
      await this.waitFor(`장면${i + 1} ${s + 1}번째 획 끝`, ({ s, i }) => { const c = window.__QA.scene(); return window.__QA.screen() !== 'play' || c.index !== i || c.write?.done || c.write?.stroke > s; }, { s, i }, 6000);
      if (this.path !== 'wrong') { await m.up(); down = false; }
    }
    if (down) await m.up();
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
      } else if (type === 'letter') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        await this.choose(i, 'letter:' + sc.letter, sc.tiles.filter((c) => c !== sc.letter).map((c) => 'letter:' + c), t0);
        if (this.path === 'idle') gaveScenes++; else starsExpected++;
        chooseScenes++;
      } else if (type === 'trace') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        await this.trace(i, sc, t0);
        if (this.path === 'idle') gaveScenes++; else starsExpected++;
      } else if (type === 'write') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        await this.write(i, sc, t0);
        if (this.path === 'idle') gaveScenes++; else starsExpected++;
      } else if (type === 'find' || type === 'sort' || type === 'spell') {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        if (type === 'find' && this.path !== 'idle') await this.checkHidden(i, sc);
        await this[type](i, sc, t0);
        if (this.path === 'idle') gaveScenes++; else starsExpected++;
        chooseScenes++;
      } else if (type === 'count' && Array.isArray(sc.choices) && sc.choices.length) {
        await this.phase(i, ['ask']);
        await this.checkRules(` 장면${i + 1}`);
        if (sc.from != null) { // 하나 더/빼기: 묻기 전에 그림이 바뀌어 있어야 해요
          const got = await this.q(() => ({ all: document.querySelectorAll('.count-item').length, shown: document.querySelectorAll('.count-item:not(.left):not(.coming)').length, left: document.querySelectorAll('.count-item.left .left-mark').length }));
          if (got.all !== Math.max(sc.n, sc.from) || got.shown !== sc.n || got.left !== Math.max(0, sc.from - sc.n)) throw new BotError(`${this.label}: 장면${i + 1} from ${sc.from} → n ${sc.n}: 남은 그림 ${got.shown}개, 떠난 자리 ${got.left}개`);
        }
        if (this.happy) for (let k = 0; k < sc.n; k++) { await this.tap('count:' + k); }
        const wrong = (sc.n <= 5 ? [1, 2, 3, 4, 5] : sc.choices).filter((c) => c !== sc.n).map((c) => 'num:' + c); // n 5 이하는 숫자 카드 1~5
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
          // 마지막 say-skip 에서 앞 장면의 기록이 나올 때까지 거슬러 셈: 빠른 배율에선 봇이 보기 전에 듣기가 끝나 있기도 해서 시각으로는 못 세요
          const listens = () => this.q(() => {
            const evs = window.__QA.log().events;
            let k = evs.findLastIndex((e) => e.ev === 'say-skip'), n = 0;
            if (k < 0) k = evs.length;
            const before = ['shown', 'after-show', 'written', 'traced', 'star', 'giveup', 'complete', 'say-skip'];
            while (--k >= 0 && !before.includes(evs[k].ev)) if (evs[k].ev === 'listen-start') n++;
            return n;
          });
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
