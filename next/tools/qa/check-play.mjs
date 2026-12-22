// (4) 끝까지 플레이 + (5) 화면 규칙 + 저장·집 버튼·부모 입구 작은 검사들. 아이폰 390×844.
import { Report, newApp, IPHONE, IPHONE_LAND, sleep, STRICT } from './lib.mjs';
import { collect } from './collect.mjs';
import { Bot, BotError, FAST } from './bot.mjs';

function playable(data) {
  const out = [];
  for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) if (data.levels[id]) out.push({ world: w.id, region: r.id, id, lv: data.levels[id] });
  return out;
}

async function runPath(browser, url, { set, path, list, rules, sink, viewport = IPHONE, query = {} }) {
  const label = `[${set}/${path}${viewport === IPHONE_LAND ? '/가로' : ''}]`;
  const { ctx, page } = await newApp(browser, url, { viewport, query, sink });
  const bot = new Bot(page, { path, label, rules });
  const res = { label, ok: 0, errors: [], timings: [] };
  try {
    await bot.start();
    for (const it of list) {
      const before = await page.evaluate(() => window.__QA.stars());
      await bot.enterLevel(it.world, it.region, it.id);
      const t0 = Date.now();
      const { starsExpected, chooseScenes, gaveScenes } = await bot.playLevel(it.lv);
      const after = await page.evaluate(() => window.__QA.stars());
      const st = await page.evaluate(() => window.__QA.state());
      const got = after.total - before.total;
      const prob = [];
      if (got !== starsExpected) prob.push(`별 ${got}개 받음 (기대 ${starsExpected}개)`);
      if (after.today - before.today !== got) prob.push('오늘 별과 모은 별이 같이 늘지 않았어요');
      if (!st.progress?.levels?.[it.id]?.done) prob.push('progress 에 끝남이 저장되지 않았어요');
      if (st.resume) prob.push('판을 끝냈는데 resume 이 남아 있어요');
      const rating = st.progress?.levels?.[it.id]?.stars;
      if (path !== 'wrong' && path !== 'idle' && rating !== 3) prob.push(`판 별점 ${rating} (실수 없이 끝냈으니 3)`);
      if (path === 'idle') { const want = gaveScenes > 0 ? 2 : 3; if (rating !== want) prob.push(`3번 뒤 주인공이 대신 보여 준 문제 ${gaveScenes}개 → 판 별점 ${want} (받은 값 ${rating})`); }
      // 판 별점(DECISIONS): 반짝임 도움 받은 문제 0개 = 3, 1개 이상 = 2 (최소 2)
      if (path === 'wrong' && chooseScenes > 0 && rating !== 2) prob.push(`문제마다 2번씩 틀려 반짝임 도움을 받았으니 판 별점 2 (받은 값 ${rating})`);
      if (path === 'wrong' && chooseScenes === 0 && rating !== 3) prob.push(`반짝임 도움을 받은 문제가 없으니 판 별점 3 (받은 값 ${rating})`);
      if (prob.length) res.errors.push(`${label} ${it.id}: ${prob.join(' / ')}`);
      else res.ok++;
      res.ms = (res.ms || 0) + (Date.now() - t0);
    }
  } catch (e) {
    res.errors.push(e instanceof BotError ? e.message : `${label} 봇 오류: ${e.message.split('\n')[0]}`);
    try { await page.screenshot({ path: `/tmp/qa-fail-${set}-${path}.png` }); res.errors.push(`${label} 화면 캡처: /tmp/qa-fail-${set}-${path}.png`); } catch { /* */ }
  }
  res.timings = bot.timings;
  res.engine = await page.evaluate(() => window.__QA.log().violations).catch(() => []);
  await ctx.close();
  return res;
}

// 집 버튼: 이야기 중엔 짧게 누르면 안 나가고, 길게 누르면 나감 + 이어하기 저장
async function homeHold(browser, url, it, sink) {
  const errs = [];
  const { ctx, page } = await newApp(browser, url, { sink });
  const bot = new Bot(page, { path: 'correct', label: '[집 버튼]' });
  try {
    await bot.start();
    await bot.enterLevel(it.world, it.region, it.id);
    await bot.phase(0, ['next', 'ask', 'tapsay', 'listen']);
    const b = await page.evaluate(() => window.__QA.targets().find((t) => t.id === 'home'));
    await page.mouse.click(b.cx, b.cy);
    await sleep(400);
    if ((await bot.screen()) !== 'play') errs.push('이야기 중 집 버튼을 짧게 눌렀는데 나가졌어요');
    await page.mouse.move(b.cx, b.cy); await page.mouse.down(); await sleep(1500); await page.mouse.up();
    await sleep(200);
    if ((await bot.screen()) !== 'home') errs.push('집 버튼을 1.5초 눌렀는데 나가지지 않았어요');
    const r = await page.evaluate(() => window.__QA.state().resume);
    if (!r || r.level !== it.id) errs.push('이야기 중 나갔는데 이어하기(resume)가 저장되지 않았어요');
  } catch (e) { errs.push(e.message); }
  await ctx.close();
  return errs;
}

// 부모 입구: 숫자 3개 순서대로 → 부모 화면, 틀리면 못 들어감. 모두 열기·기록 지우기.
async function parentGate(browser, url, sink, rules, viewport = IPHONE) {
  const errs = [];
  const { ctx, page } = await newApp(browser, url, { sink, viewport });
  const bot = new Bot(page, { path: 'correct', label: viewport === IPHONE ? '[부모]' : '[부모/가로]', rules });
  try {
    await bot.waitScreen('start');
    await bot.tap('parent'); await bot.waitScreen('gate');
    // 숫자 1~9 모두 화면 안에 있고 다른 것에 가려지지 않아야 해요 (T-016 아이폰 가로)
    const pad = await page.evaluate(() => [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => {
      const t = window.__QA.targets().find((x) => x.id === 'pad:' + k);
      if (!t) return `${k}: 없음`;
      if (t.y < 0 || t.y + t.h > innerHeight + 1 || t.x < 0 || t.x + t.w > innerWidth + 1) return `${k}: 화면 밖 (${t.x},${t.y} ${t.w}x${t.h})`;
      const hit = document.elementFromPoint(t.cx, t.cy)?.closest('[data-tap]')?.dataset.tap;
      return hit === 'pad:' + k ? null : `${k}: '${hit}' 에 가려짐`;
    }).filter(Boolean));
    if (pad.length) errs.push('숫자 버튼 문제: ' + pad.join(', '));
    let code = await page.evaluate(() => window.__QA.gateCode());
    const wrongKey = [1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => k !== code[0]);
    await bot.tap('pad:' + wrongKey); await sleep(700);
    if ((await bot.screen()) === 'parent') errs.push('틀린 숫자를 눌렀는데 부모 화면에 들어갔어요');
    if ((await bot.screen()) !== 'gate') { await bot.waitScreen('start'); await bot.tap('parent'); await bot.waitScreen('gate'); }
    code = await page.evaluate(() => window.__QA.gateCode());
    for (const k of code) await bot.tap('pad:' + k);
    await bot.waitScreen('parent');
    await bot.tap('set:unlockAll'); await sleep(100);
    if (!(await page.evaluate(() => window.__QA.state().settings?.unlockAll))) errs.push('모두 열기를 눌렀는데 설정에 저장되지 않았어요');
    // 소리 크기 막대 3개: 화면 안에 있고, 옮기면 저장되고, 실제 소리 세기가 바뀌고, 0 이면 완전히 꺼져요
    for (const [key, gain] of [['volVoice', 'voice'], ['volBgm', 'bgm'], ['volSfx', 'sfx']]) {
      const el = page.locator(`[data-vol="${key}"]`);
      await el.scrollIntoViewIfNeeded();
      const box = await el.boundingBox();
      if (!box || box.width < 80 || box.height < 44) { errs.push(`소리 크기 막대 ${key} 가 없거나 작아요 ${JSON.stringify(box)}`); continue; }
      const seen = [];
      for (const at of [0, 0.5, 1]) {
        await page.mouse.click(box.x + 1 + (box.width - 2) * at, box.y + box.height / 2);
        await sleep(350);
        seen.push(await page.evaluate(async ([k, g]) => ({ set: window.__QA.state().settings?.[k], gain: (await import('./src/audio.js')).levels()?.[g] }), [key, gain]));
      }
      const [lo, mid, hi] = seen;
      if (lo.set !== 0 || hi.set !== 100 || !(mid.set > 30 && mid.set < 70)) errs.push(`${key} 막대를 옮겼는데 저장값이 달라요 ${JSON.stringify(seen)}`);
      if (!(lo.gain < 0.01 && mid.gain > lo.gain && hi.gain > mid.gain)) errs.push(`${key} 막대를 옮겼는데 소리 세기가 안 바뀌어요 ${JSON.stringify(seen)}`);
    }
    await bot.tap('set:reset'); await sleep(50);
    if (!(await page.evaluate(() => window.__QA.state().settings?.unlockAll))) errs.push('기록 지우기를 한 번만 눌렀는데 지워졌어요 (확인 한 번 더 필요)');
    await bot.tap('set:reset'); await sleep(50);
    // T-029: 기록 지우기는 진행·별·이름만. 설정(소리·모두 열기)은 그대로.
    const after = await page.evaluate(() => window.__QA.state());
    if (!after.settings?.unlockAll) errs.push('기록 지우기가 설정(모두 열기)까지 지웠어요 (진행·별·이름만 지워야 해요)');
    if (after.progress || after['stars.total'] || after.name) errs.push(`기록 지우기를 두 번 눌렀는데 진행·별·이름이 남았어요 ${JSON.stringify({ progress: after.progress, stars: after['stars.total'], name: after.name })}`);
  } catch (e) { errs.push(e.message); }
  await ctx.close();
  return errs;
}

// 저장: 새로고침·다음 날 뒤 별·진행 유지, 오늘 별만 0
async function storage(browser, url, it, sink) {
  const errs = [];
  const { ctx, page } = await newApp(browser, url, { sink, query: { mic: 'voice' } });
  const bot = new Bot(page, { path: 'correct', label: '[저장]' });
  try {
    await bot.start();
    await bot.enterLevel(it.world, it.region, it.id);
    await bot.playLevel(it.lv);
    const a = await page.evaluate(() => ({ s: window.__QA.stars(), p: window.__QA.state().progress }));
    await page.reload();
    await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1');
    const b = await page.evaluate(() => ({ s: window.__QA.stars(), p: window.__QA.state().progress }));
    if (JSON.stringify(a) !== JSON.stringify(b)) errs.push(`새로고침 뒤 별·진행이 달라졌어요 ${JSON.stringify(a.s)} → ${JSON.stringify(b.s)}`);
    const tomorrow = new Date(Date.now() + 86400000).toISOString();
    await page.evaluate((t) => window.__QA.clock(t), tomorrow);
    const c = await page.evaluate(() => window.__QA.stars());
    if (c.today !== 0 || c.total !== a.s.total) errs.push(`다음 날: 오늘 별 ${c.today}(기대 0), 모은 별 ${c.total}(기대 ${a.s.total})`);
    const shown = await page.evaluate(() => [document.querySelector('[data-qa=stars-today] b')?.textContent, document.querySelector('[data-qa=stars-total] b')?.textContent]);
    if (shown[0] !== '0' || shown[1] !== String(a.s.total)) errs.push(`다음 날 위쪽 띠 표시가 ${shown.join('/')} (기대 0/${a.s.total})`);
  } catch (e) { errs.push(e.message); }
  await ctx.close();
  return errs;
}

export default async function run({ browser, url, sink }) {
  const rep = new Report('끝까지 플레이');
  const rulesRep = new Report('화면 규칙');
  const rules = new Set();
  const content = await collect(browser, url, { sink }); await content.ctx.close();
  const sample = await collect(browser, url, { sample: true, sink }); await sample.ctx.close();
  const sets = [];
  if (content.data.source === 'content') sets.push(['content', playable(content.data)]);
  else rep.fail('next/content 가 없어 실제 판을 돌리지 못했어요');
  sets.push(['sample', playable(sample.data)]);

  const jobs = [];
  for (const [set, list] of sets) {
    if (!list.length) { rep.fail(`${set}: 돌릴 판이 없어요`); continue; }
    const query = set === 'sample' ? { sample: '1' } : {};
    for (const path of set === 'content' ? ['correct', 'explore', 'wrong', 'idle'] : ['correct', 'wrong', 'idle']) jobs.push(runPath(browser, url, { set, path, list, rules, sink, query: path === 'idle' ? { ...query, giveup: '1' } : query }));
  }
  const first = (sets[0] || [])[1]?.[0];
  if (first) jobs.push(runPath(browser, url, { set: sets[0][0], path: 'correct', list: [first], rules, sink, viewport: IPHONE_LAND }));
  const results = await Promise.all(jobs);
  for (const r of results) {
    for (const e of r.errors) rep.fail(e);
    rep.info(`${r.label} 판 ${r.ok}개 끝까지${r.ms ? ` (${(r.ms / 1000).toFixed(1)}초, 시간 배율 ${FAST})` : ''}`);
  }
  // 판 길이(DECISIONS): 필수 경로(문제만) 2분↑, 모두 눌러 보는 아이 3분↑. 대사 녹음 길이 + 누르는 시간 + 연출로 추정.
  {
    const by = (p) => results.find((r) => r.label === `[content/${p}]`)?.timings || [];
    const req = by('correct'), exp = by('explore');
    const lines = [];
    for (const r of req) {
      const e = exp.find((x) => x.level === r.level);
      const bad = [];
      if (r.estSec < 120) bad.push(`필수 경로 ${r.estSec}초 (2분 이상이어야 해요)`);
      if (e && e.estSec < 180) bad.push(`모두 눌러 보면 ${e.estSec}초 (3분 이상이어야 해요)`);
      if (bad.length) { const m = `판 길이 ${r.level}: ${bad.join(', ')}`; STRICT.lengthFails ? rep.fail(m) : rep.warn(m); }
      lines.push(`${r.level} ${r.estSec}초/${e ? e.estSec : '?'}초`);
    }
    if (lines.length) rep.info(`판 길이 추정(필수 경로/탐험, 아이 속도·녹음 길이 기준): ${lines.join(' · ')}${STRICT.lengthFails ? '' : ' — M1 은 경고만, M2 부터 실패'}`);
  }
  const sm = sets.find(([s]) => s === 'sample')?.[1] || [];
  const target = first || sm[0];
  if (target) {
    const [h, g, s, gl] = await Promise.all([homeHold(browser, url, target, sink), parentGate(browser, url, sink, rules), storage(browser, url, target, sink), parentGate(browser, url, sink, rules, IPHONE_LAND)]);
    gl.forEach((e) => rep.fail('[부모/가로] ' + e)); if (!gl.length) rep.info('[부모/가로] 아이폰 가로에서도 숫자 1~9 모두 눌림');
    h.forEach((e) => rep.fail('[집 버튼] ' + e)); if (!h.length) rep.info('[집 버튼] 짧게 누르면 그대로, 길게 누르면 나감 + 이어하기 저장');
    g.forEach((e) => rep.fail('[부모] ' + e)); if (!g.length) rep.info('[부모] 숫자 입구·모두 열기·기록 지우기(두 번 확인)');
    s.forEach((e) => rep.fail('[저장] ' + e)); if (!s.length) rep.info('[저장] 새로고침·다음 날 뒤 별·진행 유지, 오늘 별 0');
  }
  // 엔진도 화면마다 스스로 재서 기록해요. 봇이 못 본 순간의 위반이 있으면 그것도 실패로.
  const eng = new Set(results.flatMap((r) => r.engine || []).map((v) => `[엔진 기록] [${v.screen}] ${v.rule === 'size' ? '누를 곳이 작아요' : '누를 곳이 많아요'}: ${v.detail}`));
  if (!rules.size) for (const v of eng) rules.add(v);
  else if (eng.size) rulesRep.info(`엔진 자체 기록 ${eng.size}건 (위 실패와 겹침)`);
  for (const v of rules) rulesRep.fail(v);
  if (!rules.size) rulesRep.info('지나간 모든 화면에서 누를 곳 ≥64px, 가운데 영역 ≤4개(부모 화면 제외), 제목 말고 글자 없음');
  return [rep, rulesRep];
}
