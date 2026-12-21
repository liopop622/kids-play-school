// M1 라운드 3 보고용 캡처(아이폰 세로 2x): 시작·지도·ko-1-1 버스 창 친구·en-1-3 단서·num-1-3 세기(장면5·6)·완료.
// 실행: node next/tools/qa/scenarios/shots4.mjs [round=m1-r3]
import { boot, open, outDir, sleep } from './common.mjs';
const round = process.argv[2] || 'm1-r3';
const DIR = outDir(round);
const app = await boot();
const T = (page) => page.evaluate(() => window.__QA.targets().filter((x) => !x.off));
const tap = async (page, id) => { const t = (await T(page)).find((x) => x.id === id); if (!t) throw new Error('없음 ' + id); await page.mouse.click(t.cx, t.cy); };
const settle = async (page, extra = 250) => { await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {}); await sleep(extra); };
const shot = async (page, name, extra) => { if (extra !== 0) await settle(page, extra); await page.screenshot({ path: `${DIR}/shots/iphone-p-r3-${name}.png` }); console.log(name); };
const waitScene = (page, i, ph) => page.waitForFunction(({ i, ph }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || (s && s.index === i && s.ready && ph.includes(s.phase)); }, { i, ph }, { timeout: 25000, polling: 30 });
// 장면 i 까지 정답·다음으로 넘어가며 진행. 각 장면 ask/tapsay 단계에서 cb(i) 호출
async function play(page, level, upto, cb) {
  await page.evaluate((l) => window.__QA.go('play', { level: l, scene: 0 }), level);
  for (let i = 0; i <= upto; i++) {
    await waitScene(page, i, ['ask', 'next', 'tapsay', 'narrate', 'listen']);
    await waitScene(page, i, ['ask', 'next', 'tapsay']);
    if (cb) await cb(i);
    if (i === upto) return;
    for (let k = 0; k < 80 && (await page.evaluate(() => window.__QA.scene()?.index)) === i; k++) {
      const s = await page.evaluate(() => window.__QA.scene());
      const ts = await T(page);
      let id = null;
      if (s.answer) id = 'choice:' + s.answer;
      else if (s.type === 'count') { const c = ts.filter((x) => x.id.startsWith('count:')); for (const x of c) { await tap(page, x.id); await sleep(300); } id = ts.find((x) => x.id.startsWith('num:'))?.id; if (s.answer == null && !id) id = null; }
      else if (s.phase === 'tapsay') id = 'say:tap';
      if (!id || !ts.find((x) => x.id === id)) id = ts.find((x) => x.id === 'say:tap')?.id || ts.find((x) => x.id === 'next')?.id;
      if (id) await tap(page, id);
      await sleep(120);
    }
  }
}
try {
  { const { ctx, page, sink } = await open(app.browser, app.url, 'iphone-p', { dsf: 2, query: { mic: 'voice', fast: '0.05' } });
    await shot(page, '01-start', 600);
    await tap(page, 'start'); await page.waitForFunction(() => window.__QA.screen() === 'home'); await shot(page, '02-home', 600);
    await tap(page, 'world:ko'); await page.waitForFunction(() => window.__QA.screen() === 'map'); await shot(page, '03-map-ko', 500);
    await page.evaluate(() => window.__QA.go('map', { world: 'num' })); await shot(page, '03-map-num', 500);
    await page.evaluate(() => window.__QA.go('map', { world: 'en' })); await shot(page, '03-map-en', 500);
    // ko-1-1: 강아지 탄 뒤 (장면3, 4), 토끼 탄 뒤(장면5)
    await play(page, 'ko-1-1', 4, async (i) => { if (i >= 2) await shot(page, `04-ko-1-1-scene${i + 1}`, 500); });
    // en-1-3 단서 장면
    await play(page, 'en-1-3', 2, async (i) => { if (i >= 1) await shot(page, `05-en-1-3-scene${i + 1}`, 500); });
    // num-1-3 세기: 장면5(쿠키), 6(딸기)
    await page.evaluate(() => window.__QA.go('play', { level: 'num-1-3', scene: 4 })); await waitScene(page, 4, ['ask']); await shot(page, '06-num-1-3-scene5-ask', 500);
    { const c = (await T(page)).filter((x) => x.id.startsWith('count:')); for (const x of c.slice(0, 2)) { await tap(page, x.id); await sleep(400); } await shot(page, '06b-num-1-3-scene5-count2', 0); }
    await page.evaluate(() => window.__QA.go('play', { level: 'num-1-3', scene: 5 })); await waitScene(page, 5, ['ask']); await shot(page, '06c-num-1-3-scene6-ask', 500);
    
    // 완료
    await page.evaluate(() => window.__QA.go('play', { level: 'ko-1-1', scene: 5 }));
    await waitScene(page, 5, ['ask', 'tapsay', 'listen', 'next']).catch(() => {});
    { const t0 = Date.now(); while (Date.now() - t0 < 30000 && (await page.evaluate(() => window.__QA.screen())) === 'play') { const T2 = await T(page); const k = T2.find((x) => x.id === 'say:tap') || T2.find((x) => x.id === 'next'); if (k) await page.mouse.click(k.cx, k.cy); await sleep(150); } }
    await shot(page, '08-complete', 900);
    console.log('errors', sink.errors); await ctx.close(); }
} catch (e) { console.error('오류', e.message); }
await app.close();
