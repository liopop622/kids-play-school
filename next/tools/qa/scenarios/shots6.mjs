// r4: num-1-3 장면6 정답 직후 케이크가 딸기 케이크로 바뀌는지 연속 캡처 (배율을 크게 해 천천히)
import { boot, open, outDir, sleep } from './common.mjs';
const DIR = outDir(process.argv[2] || 'm1-r4');
const app = await boot();
const { ctx, page, sink } = await open(app.browser, app.url, 'iphone-p', { dsf: 2, query: { mic: 'voice', fast: '1', skipaudio: '1' } });
await page.evaluate(() => window.__QA.go('play', { level: 'num-1-3', scene: 5 }));
await page.waitForFunction(() => { const s = window.__QA.scene(); return s && s.index === 5 && s.ready && s.phase === 'ask'; }, null, { timeout: 30000 });
for (let k = 0; k < 12; k++) { const x = await page.evaluate(() => window.__QA.targets().find((t) => !t.off && t.id.startsWith('count:') && !document.querySelector(`[data-tap="${t.id}"]`)?.classList.contains('counted'))); if (!x) break; await page.mouse.click(x.cx, x.cy); await sleep(450); }
const s = await page.evaluate(() => window.__QA.scene()); console.log(JSON.stringify(s));
await sleep(500);
const ch = await page.evaluate((a) => window.__QA.targets().find((t) => !t.off && t.id === 'num:' + a), s.answer);
console.log('choice', JSON.stringify(ch));
await page.mouse.click(ch.cx, ch.cy);
for (let i = 0; i < 8; i++) { await sleep(350); await page.screenshot({ path: `${DIR}/shots/iphone-p-r4-06-swap-${i}.png`, clip: { x: 0, y: 60, width: 390, height: 580 } }); console.log(i, await page.evaluate(() => window.__QA.screen() + '/' + (window.__QA.scene()?.phase))); }
console.log('errors', sink.errors); await ctx.close(); await app.close();
