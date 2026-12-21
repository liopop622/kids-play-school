// 보고용 캡처 2: 월드별(ko/en/num) 문제 장면 + 정답 직후, 따라 말하기 장면, 완료. 빠른 배율로 진행하고 장면 첫 모습에서 찍어요.
// 실행: node next/tools/qa/scenarios/shots2.mjs [round=2] [기기=iphone-p] [dsf=2]
import { boot, open, outDir, sleep } from './common.mjs';
const round = process.argv[2] || '2', dev = process.argv[3] || 'iphone-p', dsf = Number(process.argv[4] || 2);
const DIR = outDir(round);
const app = await boot();
const settle = async (page, extra = 200) => { await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {}); await sleep(extra); };
try {
  for (const [world, id, query] of [['ko', 'ko-1-1', {}], ['en', 'en-1-1', {}], ['num', 'num-1-1', {}], ['ko', 'dev-ko-1', { sample: '1' }], ['en', 'dev-en-1', { sample: '1' }]]) {
    const { ctx, page, sink } = await open(app.browser, app.url, dev, { dsf, query: { mic: 'voice', fast: '0.6', ...query } });
    await page.evaluate(() => window.__QA.fakeMic('voice'));
    const seen = new Set(); const document_counted = new Set(); let n = 0;
    const shot = async (name, extra) => { await settle(page, extra); await page.screenshot({ path: `${DIR}/shots/${dev}-${id}-${String(++n).padStart(2, '0')}-${name}.png` }); };
    try {
      await page.evaluate((id) => window.__QA.go('play', { level: id }), id);
      const t0 = Date.now();
      while (Date.now() - t0 < 60000 && (await page.evaluate(() => window.__QA.screen())) === 'play') {
        const s = await page.evaluate(() => window.__QA.scene());
        if (!s) { await sleep(60); continue; }
        const key = s.index + '/' + s.phase;
        const T = await page.evaluate(() => window.__QA.targets().filter((x) => !x.off));
        const click = async (tid) => { const t = T.find((x) => x.id === tid); if (t) await page.mouse.click(t.cx, t.cy); return !!t; };
        if (s.phase === 'next') { if (!seen.has(key)) { seen.add(key); if (s.index === 0 || s.type === 'story') await shot(`s${s.index + 1}-${s.type}`); } await click('next'); await sleep(150); }
        else if (s.phase === 'ask') {
          if (!seen.has(key)) { seen.add(key); await shot(`s${s.index + 1}-${s.type}-ask`); }
          let ok = false;
          if (s.type === 'pick') ok = await click('choice:' + s.answer);
          else if (s.type === 'count' && s.mode === 'choose') ok = await click('num:' + s.answer);
          else if (s.type === 'count') { const c = T.find((x) => x.id.startsWith('count:') && !document_counted.has(x.id)); if (c) { document_counted.add(c.id); await page.mouse.click(c.cx, c.cy); ok = true; if (document_counted.size === 2) await shot(`s${s.index + 1}-count-2`, 0); } }
          if (ok && (s.type !== 'count' || s.mode === 'choose')) { await sleep(220); await shot(`s${s.index + 1}-${s.type}-correct`, 0); }
          await sleep(150);
        } else if (s.phase === 'tapsay' || s.type === 'say') {
          if (!seen.has('say' + s.index + s.phase)) { seen.add('say' + s.index + s.phase); await shot(`s${s.index + 1}-say-${s.phase}`, 0); }
          await click('say:tap'); await sleep(80);
        } else await sleep(60);
      }
      await sleep(300);
      if ((await page.evaluate(() => window.__QA.screen())) === 'complete') await shot('complete', 600);
    } catch (e) { console.error(id, e.message.split('\n')[0]); await page.screenshot({ path: `${DIR}/check/${dev}-shots2-${id}-error.png` }); }
    if (sink.errors.length) console.error(id, '콘솔 오류', sink.errors);
    await ctx.close();
  }
} finally { await app.close(); }
