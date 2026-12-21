// r4 확인용: 가만히 3번 뒤 giveup -> 다음 장면까지 얼마나 걸리나 (봇 대기 600ms가 모자란 건지 제품이 안 넘어가는 건지)
import { Bot } from '../bot.mjs';
import { boot, open, sleep } from './common.mjs';
const dev = process.argv[2] || 'iphone-p';
const app = await boot();
const { ctx, page } = await open(app.browser, app.url, dev);
await page.evaluate(() => window.__QA.fakeMic('voice'));
const bot = new Bot(page, { path: 'idle', label: '[probe]' });
await bot.start(); await bot.enterLevel('ko', 'ko-1', 'ko-1-1');
await bot.phase(0, ['next']); await bot.tap('next'); await bot.phase(1, ['ask']);
await page.evaluate(() => window.__QA.clearLog());
await page.waitForFunction(() => window.__QA.log().events.some((e) => e.ev === 'giveup'), null, { timeout: 15000, polling: 30 });
const t0 = Date.now(); const seq = [];
for (let i = 0; i < 60; i++) { const s = await page.evaluate(() => window.__QA.scene()); const k = s ? `${s.index}/${s.phase}` : 'x'; if (!seq.length || seq[seq.length - 1].k !== k) seq.push({ k, ms: Date.now() - t0 }); await sleep(100); }
console.log(dev, JSON.stringify(seq));
await ctx.close(); await app.close();
