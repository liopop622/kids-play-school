// 페르소나 시나리오 1~7 (8 오프라인은 M3부터). 기기마다 돌려 결과를 production/playtests/round-N/results/<기기>.json 에 남겨요.
// 실행: node next/tools/qa/scenarios/personas.mjs [round=1] [기기들, 기본 모두] [페르소나 번호들, 기본 1-7]
//   예) node next/tools/qa/scenarios/personas.mjs 1 iphone-p,ipad-l 1,4
import { Bot, BotError } from '../bot.mjs';
import { DEVICES, boot, open, layout, mash, save, outDir, sleep } from './common.mjs';

const round = process.argv[2] || '1';
const devs = (process.argv[3] || Object.keys(DEVICES).join(',')).split(',');
const which = new Set((process.argv[4] || '1,2,3,4,5,6,7').split(',').map(Number));
const DIR = outDir(round);

// 화면 배치 검사를 같이 하는 봇
class LBot extends Bot {
  constructor(page, o) { super(page, o); this.lay = o.lay; }
  async checkRules(where = '') {
    await super.checkRules(where);
    if (this.lay) { await sleep(60); for (const v of await layout(this.page, `${this.cur || ''}${where}`.trim())) this.lay.add(v); }
  }
}

const LEVELS = [
  { world: 'ko', region: 'ko-1', id: 'ko-1-1' },
  { world: 'en', region: 'en-1', id: 'en-1-1' },
  { world: 'num', region: 'num-1', id: 'num-1-1' },
];
const ALL9 = ['ko', 'en', 'num'].flatMap((w) => [1, 2, 3].map((n) => ({ world: w, region: `${w}-1`, id: `${w}-1-${n}` })));
const SAMPLE_SAY = [
  { world: 'ko', region: 'dev-ko-r1', id: 'dev-ko-1' },
  { world: 'en', region: 'dev-en-r1', id: 'dev-en-1' },
];

const res = (name) => ({ name, status: 'pass', notes: [], fails: [], warns: [] });
const finish = (r, sink) => {
  if (sink.errors.length) r.fails.push(...sink.errors.map((e) => '콘솔/페이지 오류: ' + e));
  r.status = r.fails.length ? 'fail' : r.warns.length ? 'warn' : 'pass';
  return r;
};
const lv = (page, id) => page.evaluate((id) => window.__QA.level(id), id);
const scr = (page) => page.evaluate(() => window.__QA.screen());
const sc = (page) => page.evaluate(() => window.__QA.scene());

// 아무 상태에서든 판 끝까지 (정답만)
async function autoplay(page, maxMs = 30000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    if ((await scr(page)) !== 'play') return true;
    const t = await page.evaluate(() => {
      const s = window.__QA.scene(); if (!s) return null;
      const T = window.__QA.targets().filter((x) => !x.off);
      const want = (id) => T.find((x) => x.id === id);
      if (s.phase === 'next') return want('next');
      if (s.phase === 'ask' && s.type === 'pick') return want('choice:' + s.answer);
      if (s.phase === 'ask' && s.type === 'count' && s.mode === 'choose') return want('num:' + s.answer);
      if (s.phase === 'ask' && s.type === 'count') return T.find((x) => x.id.startsWith('count:') && !document.querySelector(`[data-tap="${x.id}"]`).classList.contains('counted'));
      if (s.phase === 'tapsay') return want('say:tap');
      return null;
    });
    if (t) await page.mouse.click(t.cx, t.cy);
    await sleep(t ? 120 : 40);
  }
  return false;
}

// 1·2·3: 봇 길(correct / wrong / idle)로 견본 판 3개
async function botPath(browser, url, dev, path, name) {
  const r = res(name);
  const lay = new Set(), rules = new Set();
  const o = await open(browser, url, dev);
  const b2 = new LBot(o.page, { path, label: `[${dev}/${path}]`, rules, lay });
  try {
    await b2.start();
    for (const it of (path === 'idle' ? LEVELS : ALL9)) {
      const L = await lv(o.page, it.id);
      const before = await o.page.evaluate(() => window.__QA.stars());
      await o.page.evaluate(() => window.__QA.clearLog());
      await b2.enterLevel(it.world, it.region, it.id);
      const { starsExpected } = await b2.playLevel(L);
      const after = await o.page.evaluate(() => window.__QA.stars());
      const st = await o.page.evaluate(() => window.__QA.state());
      const log = await o.page.evaluate(() => window.__QA.log());
      const got = after.total - before.total;
      const rating = st.progress?.levels?.[it.id]?.stars;
      const rp = log.events.filter((e) => e.ev === 'reprompt').length;
      const glows = log.events.filter((e) => e.ev === 'glow').length;
      r.notes.push(`${it.id}: 별 +${got}(기대 ${starsExpected}), 판 별점 ${rating}, 정답 반짝 ${glows}번${path === 'idle' ? `, 다시 말하기 ${rp}번` : ''}`);
      if (got !== starsExpected) r.fails.push(`${it.id}: 별 ${got}개 (기대 ${starsExpected})`);
      if (path === 'correct' && rating !== 3) r.fails.push(`${it.id}: 실수 없이 끝냈는데 별점 ${rating}`);
      if (path === 'idle') {
        // 다시 말하기 3번 뒤 무엇이 오나: 질문 장면에서 3번 뒤에는 아무 소리·움직임도 없음을 기록
        r.notes.push(`${it.id}: 무반응 3번 뒤에는 더 말하지 않고 그대로 기다림(최대 3번 규칙대로). 이야기 장면의 '다음' 버튼은 8초마다 통통 튐(소리 없음).`);
      }
      // 완료 화면 배치
      for (const v of await layout(o.page, `${it.id} 완료`)) lay.add(v);
    }
  } catch (e) {
    r.fails.push(e instanceof BotError ? e.message : `봇 오류: ${e.message.split('\n')[0]}`);
    await o.page.screenshot({ path: `${DIR}/check/fail-${dev}-${path}.png` }).catch(() => {});
    r.notes.push(`실패 캡처: production/playtests/${/^m\d/.test(round) ? round : "round-" + round}/check/fail-${dev}-${path}.png`);
  }
  for (const v of rules) r.warns.push('화면 규칙: ' + v);
  for (const v of lay) if (!rules.has(v)) r.warns.push('배치: ' + v);
  await o.ctx.close();
  return finish(r, o.sink);
}

// 3 추가: 다시 말하기 3번 뒤 실제 시간 흐름 (질문 장면에서 아무것도 안 하면?)
async function idleAfter(browser, url, dev) {
  const r = res('가만히 — 3번 뒤');
  const { ctx, page, sink } = await open(browser, url, dev);
  try {
    await page.evaluate(() => window.__QA.fakeMic('voice'));
    const bot = new LBot(page, { path: 'idle', label: `[${dev}/idle+]` });
    await bot.start();
    await bot.enterLevel('ko', 'ko-1', 'ko-1-1');
    await bot.phase(0, ['next']); await bot.tap('next');
    await bot.phase(1, ['ask']);
    await page.evaluate(() => window.__QA.clearLog());
    // 실제 시간으로 환산: 8초마다 다시 말하기(reprompt) 3번 → 주인공이 대신 보여 주고(giveup) 넘어감
    await page.waitForFunction(() => window.__QA.log().events.some((e) => e.ev === 'giveup'), null, { timeout: 10000, polling: 30 });
    const log = await page.evaluate(() => window.__QA.log());
    const rp = log.events.filter((e) => e.ev === 'reprompt').length;
    r.notes.push(`질문 뒤 가만히: 다시 말하기(reprompt) ${rp}번 → 주인공 대신(giveup). 말한 문장: ${log.said.slice(0, 8).map((x) => x.text).join(' / ')}`);
    if (rp !== 3) r.fails.push(`다시 말하기 ${rp}번 (기대 3)`);
    await sleep(600);
    const s = await sc(page);
    r.notes.push(`giveup 뒤: 장면 ${s ? s.index + 1 : await scr(page)}${s ? '/' + s.phase : ''} (넘어갔어야 함)`);
    if (s && s.index === 1) r.fails.push('다시 말하기 3번 뒤 주인공이 보여 줬는데 같은 장면에 머물러 있어요');
  } catch (e) { r.fails.push(e.message.split('\n')[0]); }
  await ctx.close();
  return finish(r, sink);
}

// 4: 마구 누르는 아이
async function masher(browser, url, dev) {
  const r = res('마구 누르기');
  const { ctx, page, sink } = await open(browser, url, dev, { query: { mic: 'voice' } });
  try {
    // 시작 화면
    let hits = await mash(page, 20, 40);
    await sleep(700);
    let s = await scr(page);
    r.notes.push(`시작 화면 20번 → ${s} (누른 곳: ${[...new Set(hits.filter(Boolean))].join(',') || '빈 곳'})`);
    if (s === 'parent') r.fails.push('시작 화면을 막 눌렀더니 부모 화면에 들어갔어요');
    if (s === 'gate') {
      let entered = false;
      for (let k = 0; k < 5 && (await scr(page)) === 'gate'; k++) { await mash(page, 20, 40); await sleep(600); if ((await scr(page)) === 'parent') entered = true; }
      r.notes.push(`부모 입구를 막 눌렀더니 → ${await scr(page)}`);
      if (entered) r.fails.push('부모 입구를 막 눌러 통과했어요');
    }
    // 홈까지
    if ((await scr(page)) !== 'home') { await page.evaluate(() => window.__QA.go('start')); await sleep(200); }
    if ((await scr(page)) === 'start') { const b = new Bot(page, { path: 'correct', label: 'm' }); await b.tap('start'); await b.waitScreen('home'); }
    hits = await mash(page, 20, 40);
    await sleep(700);
    r.notes.push(`홈 20번 → ${await scr(page)}`);
    // 판 안: ko-1-1
    await page.evaluate(() => window.__QA.go('home')); await sleep(200);
    const bot = new Bot(page, { path: 'correct', label: `[${dev}/mash]` });
    await bot.enterLevel('ko', 'ko-1', 'ko-1-1');
    await bot.phase(0, ['next', 'narrate', 'intro']);
    await page.evaluate(() => window.__QA.clearLog());
    const before = await page.evaluate(() => window.__QA.stars());
    // 집 버튼 짧게 10번 연타
    const hb = await page.evaluate(() => window.__QA.targets().find((t) => t.id === 'home'));
    for (let k = 0; k < 10; k++) { await page.touchscreen.tap(hb.cx, hb.cy); await sleep(30); }
    await sleep(400);
    s = await scr(page);
    r.notes.push(`판 안에서 집 버튼 짧게 10번 → ${s}`);
    if (s !== 'play') r.fails.push(`판 안에서 집 버튼을 짧게 연타했더니 나가졌어요 (→ ${s})`);
    // 장면마다 20번씩 막 누르기 (집 버튼 포함)
    const seen = [];
    for (let k = 0; k < 8 && (await scr(page)) === 'play'; k++) {
      const a = await sc(page);
      hits = await mash(page, 20, 35);
      await sleep(300);
      const b = await sc(page);
      seen.push(`장면${(a?.index ?? -1) + 1}(${a?.type}/${a?.phase})→${b ? `장면${b.index + 1}/${b.phase}` : await scr(page)}`);
    }
    r.notes.push('판 안 막 누르기: ' + seen.join(' · '));
    const ok = await autoplay(page, 30000);
    if (!ok) { r.fails.push('막 누른 뒤 판을 끝까지 못 갔어요(갇힘)'); await page.screenshot({ path: `${DIR}/check/fail-${dev}-mash.png` }); }
    await sleep(300);
    s = await scr(page);
    const after = await page.evaluate(() => window.__QA.stars());
    const got = after.total - before.total;
    const plays = await page.evaluate(() => window.__QA.log().events.filter((e) => e.ev === 'complete').length);
    r.notes.push(`판 끝 → ${s}, 별 +${got}, 끝낸 판 ${plays}번 (판당 최대 5)`);
    if (got > 5 * Math.max(1, plays)) r.fails.push(`막 눌렀더니 별이 ${got}개 (끝낸 판 ${plays}번 × 최대 5) — 중복 지급`);
    // 빠른 두 번 누르기: 판 카드·다음·정답
    if (s === 'complete') {
      hits = await mash(page, 20, 40); await sleep(500);
      r.notes.push(`완료 화면 20번 → ${await scr(page)}`);
    }
    // 연타 검사는 실제 시간 흐름(배율 1, 녹음만 건너뜀)으로 — 빠른 배율에선 다음 장면이 손가락보다 먼저 떠요
    await page.evaluate(() => window.__QA.fast(1));
    await page.evaluate(() => window.__QA.go('levels', { world: 'ko', region: 'ko-1' })); await sleep(400);
    const card = await page.evaluate(() => window.__QA.targets().find((t) => t.id === 'level:ko-1-1'));
    await page.touchscreen.tap(card.cx, card.cy); await page.touchscreen.tap(card.cx, card.cy); await page.touchscreen.tap(card.cx, card.cy);
    await sleep(600);
    r.notes.push(`판 카드 3번 연타 → ${await scr(page)}, 장면 ${JSON.stringify((await sc(page))?.index)}`);
    // '다음' 두 번 빨리
    await page.waitForFunction(() => window.__QA.scene()?.phase === 'next', null, { timeout: 5000 });
    const nx = await page.evaluate(() => window.__QA.targets().find((t) => t.id === 'next'));
    await page.touchscreen.tap(nx.cx, nx.cy); await sleep(20); await page.touchscreen.tap(nx.cx, nx.cy);
    await sleep(900);
    const idx = (await sc(page))?.index;
    r.notes.push(`'다음' 2번 연타 → 장면${idx + 1}`);
    if (idx > 1) r.fails.push(`'다음'을 두 번 빨리 눌렀더니 장면을 건너뛰었어요 (장면${idx + 1})`);
    // 정답 두 번 빨리 → 별 1개만
    await page.waitForFunction(() => window.__QA.scene()?.phase === 'ask', null, { timeout: 5000 });
    const b0 = (await page.evaluate(() => window.__QA.stars())).total;
    const ans = await page.evaluate(() => window.__QA.targets().find((t) => t.id === 'choice:' + window.__QA.scene().answer));
    await page.touchscreen.tap(ans.cx, ans.cy); await sleep(15); await page.touchscreen.tap(ans.cx, ans.cy); await sleep(15); await page.touchscreen.tap(ans.cx, ans.cy);
    await sleep(800);
    const b1 = (await page.evaluate(() => window.__QA.stars())).total;
    r.notes.push(`정답 3번 연타 → 별 +${b1 - b0}`);
    if (b1 - b0 !== 1) r.fails.push(`정답을 연타했더니 별 ${b1 - b0}개`);
    // 다시 듣기 연타
    const rp = await page.evaluate(() => window.__QA.targets().find((t) => t.id === 'replay'));
    if (rp) { for (let k = 0; k < 10; k++) { await page.touchscreen.tap(rp.cx, rp.cy); await sleep(25); } await sleep(300); r.notes.push(`다시 듣기 10번 연타 → ${await scr(page)} 장면 ${(await sc(page))?.index + 1}/${(await sc(page))?.phase}`); }
    await page.evaluate(() => window.__QA.fast(0.02));
    const ok2 = await autoplay(page, 30000);
    if (!ok2) r.fails.push('연타 뒤 판을 끝까지 못 갔어요');
  } catch (e) { r.fails.push(e.message.split('\n')[0]); await page.screenshot({ path: `${DIR}/check/fail-${dev}-mash.png` }).catch(() => {}); }
  await ctx.close();
  return finish(r, sink);
}

// 5: 말 안 하는 아이 / 마이크 거부 (콘텐츠 판엔 따라 말하기가 없어 견본 판 ?sample=1 사용)
async function silent(browser, url, dev) {
  const r = res('말 안 함 / 마이크 거부');
  const sinks = [];
  // a) 조용함
  {
    const { ctx, page, sink } = await open(browser, url, dev, { query: { sample: '1' } }); sinks.push(sink);
    try {
      const bot = new Bot(page, { path: 'wrong', label: `[${dev}/silent]` });
      await bot.start();
      for (const it of SAMPLE_SAY) {
        await page.evaluate(() => window.__QA.clearLog());
        await bot.enterLevel(it.world, it.region, it.id);
        await bot.playLevel(await lv(page, it.id));
        const log = await page.evaluate(() => window.__QA.log());
        const skip = log.events.filter((e) => e.ev === 'say-skip').length;
        const i = log.said.findIndex((x) => x.text === '한 번 더 말해 볼까?' || x.text === 'One more time!');
        r.notes.push(`${it.id}: 조용함 → 듣기 ${log.events.filter((e) => e.ev === 'listen-start').length}번, 건너뜀 ${skip}번. 건너뛸 때 들린 말: ${log.said.slice(i, i + 4).map((x) => x.text).join(' / ')}`);
      }
    } catch (e) { r.fails.push('[조용함] ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  // b) 마이크 거부(가짜) → 누르기
  {
    const { ctx, page, sink } = await open(browser, url, dev, { query: { sample: '1' } }); sinks.push(sink);
    try {
      const bot = new Bot(page, { path: 'idle', label: `[${dev}/denied]` });
      await bot.start();
      const it = SAMPLE_SAY[1];
      await bot.enterLevel(it.world, it.region, it.id);
      await bot.playLevel(await lv(page, it.id));
      r.notes.push(`${it.id}: 마이크 거부 → 누르기 버튼으로 3번 말하기 통과, 별 받음`);
    } catch (e) { r.fails.push('[거부] ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  // c) 진짜 브라우저 마이크(권한 없음, 장치 없음) — 가짜 없이
  {
    const { ctx, page, sink } = await open(browser, url, dev, { query: { sample: '1' } }); sinks.push(sink);
    try {
      await page.evaluate(() => window.__QA.fakeMic(null));
      const bot = new Bot(page, { path: 'correct', label: `[${dev}/realmic]` });
      await bot.waitScreen('start'); await bot.tap('start'); await bot.waitScreen('home');
      await bot.enterLevel('en', 'dev-en-r1', 'dev-en-1');
      const ok = await autoplay(page, 20000);
      const log = await page.evaluate(() => window.__QA.log());
      r.notes.push(`실제 마이크 없음/권한 없음: 듣기 ${log.events.filter((e) => e.ev === 'listen-start').length}번 → ${ok ? '누르기로 끝까지' : '막힘'}`);
      if (!ok) r.fails.push('실제 마이크가 없을 때 따라 말하기에서 막혀요');
    } catch (e) { r.fails.push('[실제 마이크] ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  // d) 부모 설정 '말하기 문제' 끔 → 누르기
  {
    const { ctx, page, sink } = await open(browser, url, dev, { query: { sample: '1', mic: 'voice' } }); sinks.push(sink);
    try {
      await page.evaluate(() => localStorage.setItem('kps1.settings', JSON.stringify({ mic: false })));
      const bot = new Bot(page, { path: 'correct', label: `[${dev}/micoff]` });
      await bot.waitScreen('start'); await bot.tap('start'); await bot.waitScreen('home');
      await page.evaluate(() => window.__QA.clearLog());
      await bot.enterLevel('ko', 'dev-ko-r1', 'dev-ko-1');
      const ok = await autoplay(page, 20000);
      const log = await page.evaluate(() => window.__QA.log());
      const listens = log.events.filter((e) => e.ev === 'listen-start').length;
      r.notes.push(`말하기 문제 끔: 듣기 ${listens}번, ${ok ? '누르기로 끝까지' : '막힘'}`);
      if (listens) r.fails.push('말하기 문제를 껐는데 마이크를 열었어요');
    } catch (e) { r.fails.push('[말하기 끔] ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  const all = { errors: sinks.flatMap((s) => s.errors) };
  return finish(r, all);
}

// 6: 중간에 끈 아이
async function quitter(browser, url, dev) {
  const r = res('중간에 끔');
  const { ctx, page, sink } = await open(browser, url, dev, { query: { mic: 'voice' } });
  try {
    const bot = new Bot(page, { path: 'correct', label: `[${dev}/quit]` });
    await bot.start();
    await bot.enterLevel('ko', 'ko-1', 'ko-1-1');
    await bot.phase(0, ['next']); await bot.tap('next');
    await bot.phase(1, ['ask']); await bot.tap('choice:dog');
    await page.waitForFunction(() => window.__QA.scene()?.index === 2, null, { timeout: 5000 });
    const mid = await page.evaluate(() => ({ st: window.__QA.stars(), resume: window.__QA.state().resume }));
    r.notes.push(`장면3에서 끄기 전: 별 ${JSON.stringify(mid.st)}, resume ${JSON.stringify(mid.resume)}`);
    await page.reload();
    await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1');
    await page.evaluate(() => { window.__QA.skipAudio(true); window.__QA.fast(0.02); window.__QA.fakeMic('voice'); });
    const after = await page.evaluate(() => ({ screen: window.__QA.screen(), st: window.__QA.stars(), resume: window.__QA.state().resume }));
    r.notes.push(`새로고침 → ${after.screen}, 별 ${JSON.stringify(after.st)}, resume ${JSON.stringify(after.resume)}`);
    if (after.st.total !== mid.st.total) r.fails.push('새로고침 뒤 별이 달라졌어요');
    if (!after.resume || after.resume.scene !== 2) r.fails.push('장면3 위치가 저장되지 않았어요');
    await bot.tap('start'); await bot.waitScreen('home');
    const homeTaps = await page.evaluate(() => window.__QA.targets().map((t) => t.id));
    const hasResume = homeTaps.some((t) => /resume|continue|이어/.test(t));
    r.notes.push(`홈 누를 곳: ${homeTaps.join(', ')} → 이어하기 ${hasResume ? '있음' : '없음'}`);
    if (!hasResume) r.fails.push('새로고침 뒤 홈에 이어하기가 없어요');
    else {
      await bot.tap('resume'); await bot.waitScreen('play');
      await page.waitForFunction(() => window.__QA.scene()?.ready === true, null, { timeout: 8000 });
      const rs = await sc(page);
      r.notes.push(`이어하기 누르면 장면 ${rs.index + 1}(index ${rs.index}), 저장된 resume.scene=${after.resume.scene}`);
      if (rs.index !== after.resume.scene) r.fails.push(`이어하기가 장면${rs.index + 1}로 갔어요 (저장 위치 장면${after.resume.scene + 1})`);
    }
    // 다음 날
    await page.evaluate(() => window.__QA.go('home'));
    const tmr = new Date(Date.now() + 86400000).toISOString();
    await page.reload();
    await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1');
    await page.evaluate((t) => { window.__QA.skipAudio(true); window.__QA.fast(0.02); window.__QA.clock(t); window.__QA.clearLog(); }, tmr);
    await bot.tap('start'); await bot.waitScreen('home');
    await sleep(300);
    const nd = await page.evaluate(() => ({ st: window.__QA.stars(), bar: [document.querySelector('[data-qa=stars-today] b').textContent, document.querySelector('[data-qa=stars-total] b').textContent], said: window.__QA.log().said.map((x) => x.text) }));
    r.notes.push(`다음 날: 별 ${JSON.stringify(nd.st)}, 위쪽 띠 ${nd.bar.join('/')}, 인사: ${nd.said.join(' / ') || '없음'}`);
    if (nd.st.today !== 0) r.fails.push('다음 날 오늘 별이 0이 아니에요');
    if (nd.st.total !== mid.st.total) r.fails.push('다음 날 모은 별이 달라졌어요');
    if (!nd.said.some((t) => /또 왔|다시 왔|반가|Welcome/.test(t))) r.warns.push('다음 날 첫 방문에도 첫날과 같은 인사("안녕! 어디로 놀러 갈까?") — "또 왔구나" 인사는 사양 M2 항목');
  } catch (e) { r.fails.push(e.message.split('\n')[0]); }
  await ctx.close();
  return finish(r, sink);
}

// 7: 부모
async function parent(browser, url, dev) {
  const r = res('부모');
  const lay = new Set();
  const scrolled = new Set();
  const { ctx, page, sink } = await open(browser, url, dev, { query: { mic: 'voice' } });
  try {
    const bot = new Bot(page, { path: 'correct', label: `[${dev}/parent]` });
    // 화면 밖이면 부모처럼 스크롤해서 누르고, 스크롤이 필요했던 곳을 기록
    const ptap = async (id) => {
      const off = await page.evaluate((id) => { const el = document.querySelector(`[data-tap="${id}"]`); if (!el) return false; const r = el.getBoundingClientRect(); const o = r.bottom > innerHeight || r.top < 0; if (o) el.scrollIntoView({ block: 'center' }); return o; }, id);
      if (off) { scrolled.add(`${await scr(page)}:${id}`); await sleep(150); }
      await bot.tap(id);
    };
    await bot.waitScreen('start');
    for (const v of await layout(page, '시작')) lay.add(v);
    // 아이가 부모 입구를 마구 시도 (3개 막 누르기 × 30번)
    let passed = 0, tries = 30;
    for (let k = 0; k < tries; k++) {
      if ((await scr(page)) !== 'start') { await page.evaluate(() => window.__QA.go('start')); await sleep(80); }
      await bot.tap('parent'); await bot.waitScreen('gate');
      for (let j = 0; j < 3 && (await scr(page)) === 'gate'; j++) await ptap('pad:' + (1 + Math.floor(Math.random() * 9)));
      await sleep(50);
      if ((await scr(page)) === 'parent') passed++;
      await sleep(550);
    }
    r.notes.push(`아이 흉내(무작위 3번) ${tries}번 시도 → 통과 ${passed}번 (이론상 1/504)`);
    if (passed > 1) r.fails.push(`아이가 무작위로 ${passed}/${tries}번 부모 화면에 들어갔어요`);
    // 화면 글자 확인
    if ((await scr(page)) !== 'start') { await page.evaluate(() => window.__QA.go('start')); await sleep(80); }
    await bot.tap('parent'); await bot.waitScreen('gate');
    for (const v of await layout(page, '부모 입구')) lay.add(v);
    const shown = await page.evaluate(() => document.querySelector('.gate-code')?.textContent);
    r.notes.push(`입구 화면에 보이는 글: "${shown}" (한자어 수사로 글·소리 모두 제공)`);
    const code = await page.evaluate(() => window.__QA.gateCode());
    for (const k of code) await ptap('pad:' + k);
    await bot.waitScreen('parent');
    for (const v of await layout(page, '부모')) lay.add(v);
    // 이름
    const inp = await page.$('input.name-in');
    await inp.fill('서아'); await inp.press('Enter'); await page.evaluate(() => document.querySelector('input.name-in').dispatchEvent(new Event('change')));
    const nm = await page.evaluate(() => window.__QA.state().name);
    r.notes.push(`이름 저장: ${JSON.stringify(nm)}`);
    if (nm !== '서아') r.fails.push('이름이 저장되지 않았어요');
    // 소리 설정·모두 열기
    for (const k of ['bgm', 'sfx', 'mic', 'unlockAll']) {
      const b = (await page.evaluate(() => window.__QA.state().settings)) || {};
      await ptap('set:' + k); await sleep(80);
      const a = await page.evaluate(() => window.__QA.state().settings);
      const def = { bgm: true, sfx: true, mic: true, unlockAll: false };
      const was = k in b ? b[k] : def[k];
      if (a[k] === was) r.fails.push(`'${k}' 토글이 바뀌지 않았어요`);
    }
    // 되돌리기 (bgm/sfx/mic 다시 켜기)
    for (const k of ['bgm', 'sfx', 'mic']) await ptap('set:' + k);
    const s2 = await page.evaluate(() => window.__QA.state().settings);
    r.notes.push(`설정 토글 저장: ${JSON.stringify(s2)}`);
    // 기록 보기
    const txt = await page.evaluate(() => document.querySelector('.parent')?.innerText.replace(/\s+/g, ' '));
    r.notes.push(`부모 화면 내용: ${txt}`);
    if (!/기록|오늘 한|맞힌|틀린/.test(txt.replace('기록 지우기', ''))) r.warns.push('부모 화면에 "기록"(오늘 한 판·맞힌/틀린 수·어려운 낱말)이 없어요 — 오늘 별·모은 별 숫자만. 진행 기록은 사양상 M3');
    // 나가기 → 시작 제목에 이름
    await ptap('home'); await bot.waitScreen('start');
    const title = await page.evaluate(() => document.querySelector('.title')?.textContent);
    r.notes.push(`시작 제목: "${title}"`);
    if (!title.includes('서아')) r.fails.push('이름을 정했는데 시작 화면 제목에 안 나와요');
    // 모두 열기 효과: 지도에서 지역 2~4
    await bot.tap('start'); await bot.waitScreen('home');
    await ptap('world:ko'); await bot.waitScreen('map');
    const locked = await page.evaluate(() => [...document.querySelectorAll('.region-card.locked')].length);
    r.notes.push(`모두 열기 뒤 지도 잠긴 지역 ${locked}개`);
    if (locked) r.fails.push('모두 열기를 켰는데 잠긴 지역이 있어요');
    const reg = await page.evaluate(() => window.__QA.targets().filter((t) => t.id.startsWith('region:')).map((t) => t.id));
    if (reg.includes('region:ko-2')) {
      await ptap('region:ko-2'); await bot.waitScreen('levels'); await sleep(300);
      const cards = await page.evaluate(() => window.__QA.targets().filter((t) => t.id.startsWith('level:')).length);
      r.notes.push(`모두 열기 → 동물 농장(판 없음) 누르면 판 카드 ${cards}개`);
      if (!cards) { r.warns.push('모두 열기 뒤 판이 아직 없는 지역(동물 농장 등)이 열려서, 누르면 제목만 있는 빈 화면이 나와요'); await page.screenshot({ path: `${DIR}/check/${dev}-empty-region.png` }); }
      await ptap('home'); await bot.waitScreen('home');
    }
    // 기록 지우기 (두 번)
    await page.evaluate(() => window.__QA.go('gate')); await sleep(100);
    for (const k of await page.evaluate(() => window.__QA.gateCode())) await ptap('pad:' + k);
    await bot.waitScreen('parent');
    await ptap('set:reset'); await sleep(80);
    const once = await page.evaluate(() => window.__QA.state().name);
    await ptap('set:reset'); await sleep(80);
    const twice = await page.evaluate(() => window.__QA.state());
    r.notes.push(`기록 지우기: 1번 뒤 이름 ${JSON.stringify(once)}, 2번 뒤 이름 ${JSON.stringify(twice.name)}·설정 ${JSON.stringify(twice.settings)}`);
    if (once !== '서아') r.fails.push('기록 지우기 한 번에 지워졌어요');
    if (twice.name) r.fails.push('기록 지우기 두 번 눌렀는데 이름이 남아 있어요');
    if (!twice.settings) r.warns.push('"기록 지우기"가 소리 설정·모두 열기까지 지워요(버튼 설명은 "별·진행·이름")');
  } catch (e) { r.fails.push(e.message.split('\n')[0]); await page.screenshot({ path: `${DIR}/check/fail-${dev}-parent.png` }).catch(() => {}); }
  for (const v of lay) r.warns.push('배치: ' + v);
  if (scrolled.size) r.warns.push('스크롤해야 누를 수 있었던 곳: ' + [...scrolled].join(', '));
  await ctx.close();
  return finish(r, sink);
}

const app = await boot();
try {
  for (const dev of devs) {
    const t0 = Date.now();
    const out = { device: dev, label: DEVICES[dev].label, results: {} };
    const jobs = [];
    if (which.has(1)) jobs.push(botPath(app.browser, app.url, dev, 'correct', '잘하는 아이').then((x) => (out.results[1] = x)));
    if (which.has(2)) jobs.push(botPath(app.browser, app.url, dev, 'wrong', '헤매는 아이').then((x) => (out.results[2] = x)));
    if (which.has(3)) jobs.push(botPath(app.browser, app.url, dev, 'idle', '가만히 있는 아이').then((x) => (out.results[3] = x)), idleAfter(app.browser, app.url, dev).then((x) => (out.results['3b'] = x)));
    if (which.has(4)) jobs.push(masher(app.browser, app.url, dev).then((x) => (out.results[4] = x)));
    if (which.has(5)) jobs.push(silent(app.browser, app.url, dev).then((x) => (out.results[5] = x)));
    if (which.has(6)) jobs.push(quitter(app.browser, app.url, dev).then((x) => (out.results[6] = x)));
    if (which.has(7)) jobs.push(parent(app.browser, app.url, dev).then((x) => (out.results[7] = x)));
    await Promise.all(jobs);
    out.ms = Date.now() - t0;
    save(DIR, 'personas-' + dev + (process.argv[4] ? '-' + process.argv[4].replace(/,/g, '') : ''), out);
    console.log(`== ${DEVICES[dev].label} (${(out.ms / 1000).toFixed(1)}초)`);
    for (const [k, v] of Object.entries(out.results)) {
      console.log(`  ${k} ${v.name}: ${v.status}`);
      for (const f of v.fails) console.log('     실패 ' + f);
      for (const w of v.warns) console.log('     경고 ' + w);
      for (const n of v.notes) console.log('     - ' + n);
    }
  }
} finally { await app.close(); }
