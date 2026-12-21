// (6) 무대 배치·글꼴·나레이션: 기기 4가지(아이폰 세로·가로, 아이패드 세로·가로)에서
//  - 세로 무대 = 화면 높이 58~68%, 보기 칸은 무대 아래 남은 공간 가운데, 화면 밖으로 잘림 없음
//  - 소품 크기 = s × 단위(무대 높이 30%, 무대 너비 36% 넘지 않게, 최소 64px), 가로에서도 소품 최소 48px
//  - ground:true 소품은 배경 바닥선에 서 있음(그림 발 = 상자 88%)
//  - 주인공이 소품으로 나오면 구석 안내 캐릭터는 숨김, 안내 캐릭터를 누르면 다시 듣기
//  - 세기 물건은 5개 이하 한 줄·타일 없이 바닥 위, 1단계 개수 고르기는 점 묶음 카드
//  - 글꼴 Jua·Baloo 2 가 next/fonts 에서 실제로 불러와짐
//  - 이야기 장면에서 나레이션 중 소품을 눌러도 나레이션이 끊기지 않음(소품 말은 뒤에)
import { Report, newApp, IPHONE, IPHONE_LAND, sleep } from './lib.mjs';
import { collect } from './collect.mjs';

const DEV = {
  '아이폰 세로': IPHONE, '아이폰 가로': IPHONE_LAND,
  '아이패드 세로': { width: 1024, height: 1366 }, '아이패드 가로': { width: 1366, height: 1024 },
};

function firstWith(data, pred) {
  for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) {
    const lv = data.levels[id];
    if (!lv) continue;
    const i = (lv.scenes || []).findIndex((s) => pred(s, lv));
    if (i >= 0) return { id, i, sc: lv.scenes[i], world: w.id };
  }
  return null;
}

async function enter(page, level, scene, phases) {
  await page.evaluate(() => window.__QA.fakeMic('voice'));
  await page.click('[data-tap=start]');
  await page.waitForFunction(() => window.__QA.screen() === 'home');
  await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level, scene });
  await page.waitForFunction(({ scene, phases }) => { const s = window.__QA.scene(); return s && s.index === scene && phases.includes(s.phase); }, { scene, phases }, { timeout: 15000 });
  await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {});
  await sleep(120);
}

function judgeLayout(dev, vp, st, sc, rep) {
  const at = `[${dev}]`;
  const portrait = vp.height > vp.width;
  const S = st.stage;
  const frac = S.h / vp.height;
  if (portrait && (frac < 0.58 || frac > 0.68)) rep.fail(`${at} 무대 높이가 화면의 ${(frac * 100).toFixed(0)}% (세로 기준 58~68%)`);
  if (S.y + S.h > vp.height + 1 || S.x < -1 || S.x + S.w > vp.width + 1) rep.fail(`${at} 무대가 화면 밖으로 잘려요 (${S.x},${S.y} ${S.w}x${S.h})`);
  const u = Math.max(64, Math.min(S.h * 0.3, S.w * 0.36));
  for (const p of st.props) {
    const s = (sc.props || []).find((x) => String(x.k || x.pic) === p.k)?.s || 1;
    const want = Math.max(48, s * u);
    if (Math.abs(p.h - want) > 3) rep.fail(`${at} 소품 '${p.k}' 크기 ${p.h}px (s=${s} → ${want.toFixed(0)}px 이어야 해요)`);
    if (!portrait && p.h < 48) rep.fail(`${at} 가로 화면 소품 '${p.k}' 이 ${p.h}px (최소 48px)`);
    if (p.ground && st.ground) {
      const feet = p.y + p.h * 0.88, line = S.y + (S.h * st.ground.pct) / 100;
      if (Math.abs(feet - line) > 3) rep.fail(`${at} ground 소품 '${p.k}' 발이 바닥선에서 ${Math.round(feet - line)}px 떨어져 있어요`);
    }
  }
  if (st.tray && st.choices.length) {
    const T = st.tray, top = Math.min(...st.choices.map((c) => c.y)), bot = Math.max(...st.choices.map((c) => c.y + c.h));
    const left = Math.min(...st.choices.map((c) => c.x)), right = Math.max(...st.choices.map((c) => c.x + c.w));
    if (bot > vp.height + 1 || right > vp.width + 1) rep.fail(`${at} 보기 카드가 화면 밖으로 잘려요`);
    const cy = (top + bot) / 2 - (T.y + T.h / 2), cx = (left + right) / 2 - (T.x + T.w / 2);
    if (Math.abs(cy) > T.h * 0.12 || Math.abs(cx) > T.w * 0.12) rep.fail(`${at} 보기 카드가 남은 공간 가운데에 있지 않아요 (가로 ${Math.round(cx)}px, 세로 ${Math.round(cy)}px 치우침)`);
    const cw = Math.min(...st.choices.map((c) => c.w));
    if (cw < 64) rep.fail(`${at} 보기 카드가 ${cw}px (최소 64)`);
    return { u: Math.round(u), card: cw };
  }
  return { u: Math.round(u) };
}

export default async function run({ browser, url, sink }) {
  const rep = new Report('무대 배치');
  const { data, ctx: c0 } = await collect(browser, url, { sink });
  await c0.close();
  if (data.source !== 'content') { rep.fail('next/content 가 없어 무대 배치를 볼 수 없어요'); return rep; }
  const pick = firstWith(data, (s) => s.type === 'pick');
  const ground = firstWith(data, (s) => (s.props || []).some((p) => p.ground));
  const hostProp = firstWith(data, (s) => (s.props || []).some((p) => p.pic === 'host'));
  const noHost = firstWith(data, (s) => s.type !== 'say' && !(s.props || []).some((p) => p.pic === 'host'));
  const story = firstWith(data, (s) => s.type === 'story' && (s.props || []).some((p) => p.tap));

  // 기기 4가지 × 듣고 고르기 장면
  if (!pick) rep.warn('듣고 고르기 장면이 없어 보기 칸 배치를 못 봤어요');
  const sizes = [];
  for (const [dev, vp] of Object.entries(DEV)) {
    const target = pick || ground;
    if (!target) break;
    const { ctx, page } = await newApp(browser, url, { viewport: vp, sink });
    try {
      await enter(page, target.id, target.i, target.sc.type === 'pick' ? ['ask'] : ['next', 'ask', 'tapsay', 'listen']);
      const st = await page.evaluate(() => window.__QA.stage());
      const r = judgeLayout(dev, vp, st, target.sc, rep);
      sizes.push(`${dev} 무대 ${st.stage.w}x${st.stage.h}(${Math.round((st.stage.h / vp.height) * 100)}%) 소품 단위 ${r.u}px${r.card ? ` 보기 ${r.card}px` : ''}`);
      if (ground && ground !== target) {
        await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: ground.id, scene: ground.i });
        await page.waitForFunction((i) => window.__QA.scene()?.index === i && window.__QA.scene()?.phase !== 'render', ground.i);
        await sleep(400);
        judgeLayout(dev, vp, await page.evaluate(() => window.__QA.stage()), ground.sc, rep);
      }
    } catch (e) { rep.fail(`[${dev}] 무대를 열지 못했어요: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  if (sizes.length) rep.info(sizes.join(' · '));
  const u = sizes.map((x) => Number(/단위 (\d+)px/.exec(x)?.[1] || 0));
  if (u.length === 4 && !(u[2] > u[0] && u[3] > u[1])) rep.fail(`아이패드 소품이 아이폰보다 크지 않아요 (단위 ${u.join('/')}px) — 큰 화면에선 비례해 커져야 해요`);

  // 세기(T-021): 5개 이하는 한 줄, 타일 없이 바닥 위 / 1단계 개수 고르기는 점 묶음 카드
  const countTap = firstWith(data, (s) => s.type === 'count' && s.n <= 5);
  const countDots = firstWith(data, (s, lv) => s.type === 'count' && Array.isArray(s.choices) && (lv.tags?.stage || 1) === 1 && s.dots !== false);
  for (const c of [countTap, countDots].filter(Boolean)) {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      await enter(page, c.id, c.i, ['ask']);
      const st = await page.evaluate(() => window.__QA.stage());
      const at = `${c.id} 장면${c.i + 1}(세기 ${c.sc.n}개)`;
      if (st.count.length !== c.sc.n) rep.fail(`${at}: 무대에 세기 물건이 ${st.count.length}개 (기대 ${c.sc.n})`);
      const ys = st.count.map((r) => r.y);
      if (c.sc.n <= 5 && Math.max(...ys) - Math.min(...ys) > 2) rep.fail(`${at}: 5개 이하인데 한 줄이 아니에요`);
      const line = st.stage.y + (st.stage.h * (st.ground?.pct || 84)) / 100;
      const feet = st.count.map((r) => r.y + r.h * 0.88);
      if (feet.some((f) => Math.abs(f - line) > 4)) rep.fail(`${at}: 세기 물건이 바닥선 위에 서 있지 않아요 (발 ${feet.map(Math.round).join('/')} vs 바닥 ${Math.round(line)})`);
      const tile = await page.evaluate(() => [...document.querySelectorAll('.count-item')].some((e) => { const cs = getComputedStyle(e); return cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.boxShadow !== 'none'; }));
      if (tile) rep.fail(`${at}: 세기 물건에 타일(배경·그림자 칸)이 있어요`);
      if (c === countDots) {
        const d = await page.evaluate(() => [...document.querySelectorAll('.choice')].map((e) => ({ dots: e.classList.contains('dots'), n: e.querySelectorAll('svg circle').length, id: e.dataset.tap })));
        const bad = d.filter((x) => !x.dots || `num:${x.n}` !== x.id);
        if (bad.length) rep.fail(`${at}: 1단계 개수 고르기 카드가 점 묶음이 아니에요 (${bad.map((x) => x.id + '=' + (x.dots ? x.n + '점' : '글자')).join(', ')})`);
        else rep.info(`1단계 개수 고르기 = 점 묶음 카드 (${c.id} 장면${c.i + 1})`);
      }
    } catch (e) { rep.fail(`${c.id} 세기 확인 중 멈춤: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  if (countTap) rep.info('세기 물건: 한 줄, 타일 없이 바닥선 위');

  // 주인공 소품 ↔ 구석 안내 캐릭터, 캐릭터 누르면 다시 듣기
  {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      if (hostProp) {
        await enter(page, hostProp.id, hostProp.i, ['next', 'ask', 'tapsay', 'listen', 'praise']);
        const st = await page.evaluate(() => window.__QA.stage());
        if (st.host) rep.fail(`${hostProp.id} 장면${hostProp.i + 1}: 주인공이 소품(pic:'host')으로 나오는데 구석 안내 캐릭터도 보여요 (한 화면에 두 번)`);
        if (!st.props.some((p) => p.pic === 'host')) rep.fail(`${hostProp.id} 장면${hostProp.i + 1}: pic:'host' 소품이 무대에 없어요`);
        else rep.info(`pic:'host' → 무대에 주인공, 구석 캐릭터 숨김 (${hostProp.id} 장면${hostProp.i + 1})`);
      }
      if (noHost) {
        await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: noHost.id, scene: noHost.i });
        await page.waitForFunction((i) => { const s = window.__QA.scene(); return s?.index === i && ['next', 'ask'].includes(s.phase); }, noHost.i, { timeout: 15000 });
        const before = await page.evaluate(() => window.__QA.log().events.filter((e) => e.ev === 'replay').length);
        const t = await page.evaluate(() => window.__QA.targets().find((x) => x.id === 'host'));
        if (!t) rep.fail(`${noHost.id} 장면${noHost.i + 1}: 구석 안내 캐릭터가 누를 곳이 아니에요`);
        else {
          await page.mouse.click(t.cx, t.cy); await sleep(150);
          const after = await page.evaluate(() => window.__QA.log().events.filter((e) => e.ev === 'replay').length);
          if (after <= before) rep.fail(`${noHost.id} 장면${noHost.i + 1}: 안내 캐릭터를 눌렀는데 다시 듣기가 안 됐어요`);
          else rep.info('안내 캐릭터를 누르면 다시 듣기');
        }
      }
    } catch (e) { rep.fail('주인공 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 글꼴
  {
    const { ctx, page } = await newApp(browser, url, { sink });
    const f = await page.evaluate(async () => {
      await document.fonts.load('20px Jua', '가나다'); await document.fonts.load('20px "Baloo 2"', 'Abc');
      return { jua: document.fonts.check('20px Jua', '가'), baloo: document.fonts.check('20px "Baloo 2"', 'A'),
        faces: [...document.fonts].map((x) => `${x.family}:${x.status}`) };
    });
    if (!f.jua) rep.fail(`한글 글꼴 Jua 를 불러오지 못했어요 (${f.faces.join(', ')})`);
    if (!f.baloo) rep.fail(`영어 글꼴 Baloo 2 를 불러오지 못했어요 (${f.faces.join(', ')})`);
    if (f.jua && f.baloo) rep.info('글꼴 Jua·Baloo 2 를 next/fonts 에서 불러옴');
    await ctx.close();
  }

  // 나레이션 중 소품 누르기: 나레이션이 끊기지 않고, 소품 말은 뒤에 (실제 소리 길이로 재요: skipaudio 끔)
  if (story) {
    const { ctx, page } = await newApp(browser, url, { sink, query: { fast: '1' } });
    try {
      await page.evaluate(() => window.__QA.fakeSpeech(1500)); // 문장마다 1.5초 말하는 중
      await page.click('[data-tap=start]');
      await page.waitForFunction(() => window.__QA.screen() === 'home');
      await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: story.id, scene: story.i });
      await page.waitForFunction((i) => { const s = window.__QA.scene(); return s?.index === i && s.phase === 'narrate'; }, story.i, { timeout: 15000 });
      await sleep(150);
      const p = story.sc.props.find((x) => x.tap);
      const t = await page.evaluate((id) => window.__QA.targets().find((x) => x.id === id), 'prop:' + (p.k || p.pic));
      if (!t) rep.fail(`${story.id} 장면${story.i + 1}: 누를 수 있는 소품 '${p.k || p.pic}' 이 없어요`);
      else {
        await page.mouse.click(t.cx, t.cy); await sleep(150);
        const s = await page.evaluate(() => ({ phase: window.__QA.scene().phase, next: window.__QA.targets().some((x) => x.id === 'next'), q: window.__QA.log().events.some((e) => e.ev === 'prop-queued') }));
        if (s.phase !== 'narrate' || s.next) rep.fail(`${story.id} 장면${story.i + 1}: 나레이션 중 소품을 눌렀더니 나레이션이 끊겼어요 (상태 ${s.phase}, 다음 버튼 ${s.next ? '보임' : '없음'})`);
        else if (!s.q) rep.fail(`${story.id} 장면${story.i + 1}: 나레이션 중 누른 소품 말을 뒤로 미루지 않았어요`);
        else {
          await page.waitForFunction(() => window.__QA.scene()?.phase === 'next', null, { timeout: 20000 });
          const said = await page.evaluate(() => window.__QA.log().said.slice(-3).map((x) => x.text));
          if (!said.includes(p.tap.say)) rep.fail(`${story.id} 장면${story.i + 1}: 나레이션 뒤에 소품 말("${p.tap.say}")이 나오지 않았어요`);
          else rep.info('나레이션 중 소품을 누르면 움직임만, 소품 말은 나레이션 끝난 뒤');
        }
      }
    } catch (e) { rep.fail('나레이션 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  return rep;
}
