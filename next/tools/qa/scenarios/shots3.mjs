// M1 라운드 2 보고용 캡처(아이폰 세로 2x + 가로 지도): 시작·홈·그림 지도(세로·가로)·num 세기·en 문제+정답·ko-1-2 고양이 내려오는 연출·완료.
// 실행: node next/tools/qa/scenarios/shots3.mjs [round=m1-r2]
import { boot, open, outDir, sleep } from './common.mjs';
const round = process.argv[2] || 'm1-r2';
const DIR = outDir(round);
const app = await boot();
const T = (page) => page.evaluate(() => window.__QA.targets().filter((x) => !x.off));
const tap = async (page, id) => { const t = (await T(page)).find((x) => x.id === id); if (!t) throw new Error('없음 ' + id); await page.mouse.click(t.cx, t.cy); };
const settle = async (page, extra = 250) => { await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {}); await sleep(extra); };
const shot = async (page, dev, name, extra) => { if (extra !== 0) await settle(page, extra); await page.screenshot({ path: `${DIR}/shots/${dev}-${name}.png` }); console.log(name); };
const waitScene = (page, i, ph) => page.waitForFunction(({ i, ph }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || (s && s.index === i && s.ready && ph.includes(s.phase)); }, { i, ph }, { timeout: 20000, polling: 30 });
try {
  // 시작·홈·지도(세로)
  { const { ctx, page, sink } = await open(app.browser, app.url, 'iphone-p', { dsf: 2, query: { mic: 'voice', fast: '0.05' } });
    await shot(page, 'iphone-p', 'r2-01-start', 600);
    await tap(page, 'start'); await page.waitForFunction(() => window.__QA.screen() === 'home'); await shot(page, 'iphone-p', 'r2-02-home', 600);
    for (const w of ['ko', 'en', 'num']) { await page.evaluate(() => window.__QA.go('home')); await sleep(200); await tap(page, 'world:' + w); await page.waitForFunction(() => window.__QA.screen() === 'map'); await shot(page, 'iphone-p', `r2-03-map-${w}`, 500); }
    // num 세기 장면: 첫 count 장면 도중(2개 센 뒤)
    const NL = await page.evaluate(() => window.__QA.level('num-1-1'));
    const ci = NL.scenes.findIndex((x) => x.type === 'count' && x.n >= 3);
    await page.evaluate((ci) => window.__QA.go('play', { level: 'num-1-1', scene: ci }), ci);
    await waitScene(page, ci, ['ask']); await shot(page, 'iphone-p', 'r2-04-num-count-ask', 400);
    await tap(page, 'count:0'); await sleep(350); await tap(page, 'count:1'); await sleep(450); await shot(page, 'iphone-p', 'r2-05-num-count-2', 0);
    // en 문제 + 정답
    await page.evaluate(() => window.__QA.go('play', { level: 'en-1-1', scene: 1 }));
    await waitScene(page, 1, ['ask']); await shot(page, 'iphone-p', 'r2-06-en-pick-ask', 400);
    const ans = await page.evaluate(() => window.__QA.scene().answer);
    await tap(page, 'choice:' + ans); await sleep(500); await shot(page, 'iphone-p', 'r2-07-en-pick-correct', 0); await sleep(700); await shot(page, 'iphone-p', 'r2-08-en-pick-correct-b', 0);
    // ko-1-2 고양이 내려오는 연출
    const KL = await page.evaluate(() => window.__QA.level('ko-1-2'));
    const ki = KL.scenes.findIndex((x) => x.onCorrect?.also?.some((a) => a.k === 'cat' || String(a.k).includes('cat')));
    console.log('ko-1-2 cat scene', ki, JSON.stringify(KL.scenes[ki]?.onCorrect));
    await page.evaluate(({ ki }) => { window.__QA.fast(0.5); window.__QA.go('play', { level: 'ko-1-2', scene: ki }); }, { ki });
    await waitScene(page, ki, ['ask']); await shot(page, 'iphone-p', 'r2-09-ko-1-2-cat-ask', 300);
    const ka = await page.evaluate(() => window.__QA.scene().answer);
    await tap(page, 'choice:' + ka);
    for (let k = 0; k < 4; k++) { await sleep(280); await page.screenshot({ path: `${DIR}/shots/iphone-p-r2-10-ko-1-2-cat-anim-${k}.png` }); }
    // 완료
    await page.evaluate(() => { window.__QA.fast(0.05); });
    await page.waitForFunction(() => window.__QA.screen() === 'complete' || window.__QA.scene()?.phase === 'next', null, { timeout: 30000 }).catch(() => {});
    await page.evaluate(() => window.__QA.go('play', { level: 'ko-1-1', scene: 5 }));
    await waitScene(page, 5, ['ask', 'tapsay', 'listen', 'next']).catch(() => {});
    { const t0 = Date.now(); while (Date.now() - t0 < 30000 && (await page.evaluate(() => window.__QA.screen())) === 'play') { const T2 = await T(page); const k = T2.find((x) => x.id === 'say:tap') || T2.find((x) => x.id === 'next'); if (k) await page.mouse.click(k.cx, k.cy); await sleep(150); } }
    await shot(page, 'iphone-p', 'r2-11-complete', 900);
    console.log('errors', sink.errors); await ctx.close(); }
  // 지도 가로(아이폰)
  { const { ctx, page } = await open(app.browser, app.url, 'iphone-l', { dsf: 2, query: { mic: 'voice', fast: '0.05' } });
    await tap(page, 'start'); await page.waitForFunction(() => window.__QA.screen() === 'home'); await sleep(300);
    await tap(page, 'world:ko'); await page.waitForFunction(() => window.__QA.screen() === 'map'); await shot(page, 'iphone-l', 'r2-03-map-ko', 600);
    await page.evaluate(() => window.__QA.go('map', { world: 'en' })); await shot(page, 'iphone-l', 'r2-03-map-en', 600);
    await ctx.close(); }
} catch (e) { console.error('오류', e.message); }
await app.close();
