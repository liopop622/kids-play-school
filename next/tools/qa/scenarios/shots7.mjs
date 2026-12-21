// r5: 세기 장면 전부를 세로·가로·아이패드로 캡처하고 배치(줄 수, 윗줄 바닥 높이)를 출력. 사용: node shots7.mjs /tmp/r5shots
import fs from 'node:fs';
import { playwright, newApp, IPHONE, IPHONE_LAND } from '../lib.mjs';
import { collect } from '../collect.mjs';
import { startServer } from '../server.mjs';
const out = process.argv[2] || '/tmp/r5shots';
fs.mkdirSync(out, { recursive: true });
const server = await startServer();
const browser = await playwright().chromium.launch();
const { data, ctx: c0 } = await collect(browser, server.url, {}); await c0.close();
const counts = [];
for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) (data.levels[id]?.scenes || []).forEach((sc, i) => { if (sc.type === 'count') counts.push({ id, i, sc }); });
const DEV = { 'p': IPHONE, 'l': IPHONE_LAND, 'ipad': { width: 1024, height: 1366 } };
for (const [d, vp] of Object.entries(DEV)) {
  const { ctx, page } = await newApp(browser, server.url, { viewport: vp });
  await page.evaluate(() => window.__QA.fakeMic('voice'));
  await page.click('[data-tap=start]');
  await page.waitForFunction(() => window.__QA.screen() === 'home');
  for (const c of counts) {
    await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
    await page.waitForFunction((i) => { const s = window.__QA.scene(); return s && s.index === i && s.phase === 'ask'; }, c.i, { timeout: 15000 });
    await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {});
    const st = await page.evaluate(() => window.__QA.stage());
    const line = st.stage.y + st.stage.h * (st.ground?.pct || 84) / 100;
    const tops = Math.min(...st.count.map((r) => r.y + r.h));
    console.log(d, c.id + '#' + (c.i + 1), 'n=' + c.sc.n, JSON.stringify(st.countLayout), 'upperBottomAbove=' + (line - tops).toFixed(0), 'cs*0.6=' + (st.countLayout.cs * 0.6).toFixed(0));
    await page.screenshot({ path: `${out}/${d}-${c.id}-s${c.i + 1}.png` });
  }
  await ctx.close();
}
await browser.close(); await server.close();
