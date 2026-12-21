// M1 라운드 1 보충: 시작·홈(이어하기)·그림 지도 3개 캡처, 가로 완료·지도·부모, 이어하기·다음 날, 모두 열기 빈 지역, 기록 지우기.
import { boot, open, outDir, sleep } from './common.mjs';
const round = process.argv[2] || 'm1-r1';
const DIR = outDir(round);
const app = await boot();
const out = {};
const T = (page) => page.evaluate(() => window.__QA.targets().filter((x) => !x.off));
const tap = async (page, id) => { const t = (await T(page)).find((x) => x.id === id); if (!t) throw new Error('없음 ' + id + ' / ' + (await T(page)).map((x) => x.id).join(',')); await page.mouse.click(t.cx, t.cy); await sleep(400); };
const settle = async (page) => { await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {}); await sleep(250); };
const shot = async (page, name) => { await settle(page); await page.screenshot({ path: `${DIR}/shots/${name}.png` }); };
const scroll = (page) => page.evaluate(() => ({ doc: document.documentElement.scrollHeight - innerHeight, off: window.__QA.targets().filter((t) => !t.off && (t.y < -2 || t.y + t.h > innerHeight + 2 || t.x < -2 || t.x + t.w > innerWidth + 2)).map((t) => t.id) }));
try {
  // 1) 아이폰 세로 캡처
  { const { ctx, page, sink } = await open(app.browser, app.url, 'iphone-p', { dsf: 2, query: { mic: 'voice' } });
    await shot(page, 'iphone-p-m1-01-start');
    await tap(page, 'start'); await shot(page, 'iphone-p-m1-02-home-first');
    // 장면 3에서 끄기 → 새로고침 → 이어하기
    await page.evaluate(() => window.__QA.go('play', { level: 'ko-1-1' }));
    const t0 = Date.now(); while (Date.now() - t0 < 20000) { const s = await page.evaluate(() => window.__QA.scene()); if (s && s.index >= 2) break; const n = (await T(page)).find((x) => x.id === 'next'); const c = s && s.type === 'pick' && (await T(page)).find((x) => x.id === 'choice:' + s.answer); if (n) await page.mouse.click(n.cx, n.cy); else if (c) await page.mouse.click(c.cx, c.cy); await sleep(150); }
    await sleep(300);
    out.beforeReload = await page.evaluate(() => window.__QA.state());
    await page.reload(); await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1'); await sleep(500);
    out.afterReloadScreen = await page.evaluate(() => window.__QA.screen());
    await tap(page, 'start'); await sleep(300);
    out.homeTargets = (await T(page)).map((x) => x.id);
    await shot(page, 'iphone-p-m1-03-home-resume');
    out.resumeClick = out.homeTargets.includes('resume');
    if (out.resumeClick) { await tap(page, 'resume'); await sleep(500); out.resumeScene = await page.evaluate(() => window.__QA.scene()?.index); }
    // 다음 날
    await page.evaluate(() => window.__QA.go('home')); await sleep(300);
    out.clock = await page.evaluate(() => window.__QA.clock(new Date(Date.now() + 86400000).toISOString()));
    await page.evaluate(() => window.__QA.go('start')); await sleep(300); await tap(page, 'start'); await sleep(400);
    out.nextDay = { stars: await page.evaluate(() => window.__QA.stars()), said: (await page.evaluate(() => window.__QA.log().said)).slice(-3) };
    await shot(page, 'iphone-p-m1-04-home-nextday');
    // 지도 3개
    for (const w of ['ko', 'en', 'num']) { await page.evaluate(() => window.__QA.go('home')); await sleep(300); await tap(page, 'world:' + w); await shot(page, `iphone-p-m1-05-map-${w}`); out['map-' + w] = (await T(page)).map((x) => x.id); }
    // 모두 열기 → 빈 지역
    await page.evaluate(() => window.__QA.go('home')); await sleep(300);
    out.errors = sink.errors; await ctx.close(); }
  // 2) 가로: 완료·지도·부모, 이어하기
  for (const dev of ['iphone-l', 'ipad-p']) {
    const { ctx, page, sink } = await open(app.browser, app.url, dev, { dsf: 1, query: { mic: 'voice', fast: '0.05' } });
    const r = {}; out[dev] = r;
    await tap(page, 'start'); r.home = await scroll(page); await shot(page, `${dev}-m1-home`);
    await tap(page, 'world:ko'); r.map = await scroll(page); await shot(page, `${dev}-m1-map`);
    await page.evaluate(() => window.__QA.go('play', { level: 'en-1-1' }));
    const t0 = Date.now(); while (Date.now() - t0 < 40000 && (await page.evaluate(() => window.__QA.screen())) === 'play') { const s = await page.evaluate(() => window.__QA.scene()); const TT = await T(page); const n = TT.find((x) => x.id === 'next'); const c = s && s.type === 'pick' && TT.find((x) => x.id === 'choice:' + s.answer); const sy = TT.find((x) => x.id === 'say:tap'); const cnt = s && s.type === 'count' && TT.find((x) => x.id === 'num:' + s.answer); const k = (c || n || sy || cnt); if (k) await page.mouse.click(k.cx, k.cy); await sleep(120); }
    await sleep(700); r.completeScreen = await page.evaluate(() => window.__QA.screen()); r.complete = await scroll(page); await shot(page, `${dev}-m1-complete`);
    await page.evaluate(() => window.__QA.go('start')); await sleep(300);
    const par = (await T(page)).find((x) => x.id === 'parent'); await page.mouse.click(par.cx, par.cy); await sleep(400);
    const code = await page.evaluate(() => window.__QA.gateCode());
    for (const d of code) await tap(page, 'pad:' + d);
    await sleep(600); r.parentScreen = await page.evaluate(() => window.__QA.screen()); r.parent = await scroll(page); await shot(page, `${dev}-m1-parent`);
    if (dev === 'iphone-l') {
      // 모두 열기 → 지도 지역
      const tt = (await T(page)).map((x) => x.id); r.parentTargets = tt;
    }
    r.errors = sink.errors; await ctx.close();
  }
} catch (e) { out.fatal = e.message; }
console.log(JSON.stringify(out, null, 1));
await app.close();
