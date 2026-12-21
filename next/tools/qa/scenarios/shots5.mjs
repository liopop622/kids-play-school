// M1 라운드 4 보고용 캡처(아이폰 세로 2x): num-1-3 장면6 케이크 바뀜, 중간 장면에서 연 버스 창, en-1-3 장면2, 지도, 새로고침 이어하기 버스 창.
// 실행: node next/tools/qa/scenarios/shots5.mjs [round=m1-r4]
import fs from 'node:fs';
import { boot, open, outDir, sleep } from './common.mjs';
const round = process.argv[2] || 'm1-r4';
const DIR = outDir(round);
const app = await boot();
const T = (page) => page.evaluate(() => window.__QA.targets().filter((x) => !x.off));
const tap = async (page, id) => { const t = (await T(page)).find((x) => x.id === id); if (!t) throw new Error('없음 ' + id); await page.mouse.click(t.cx, t.cy); };
const settle = async (page, extra = 250) => { await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {}); await sleep(extra); };
const shot = async (page, name, extra = 400) => { if (extra) await settle(page, extra); await page.screenshot({ path: `${DIR}/shots/iphone-p-r4-${name}.png` }); console.log(name); };
const waitScene = (page, i, ph) => page.waitForFunction(({ i, ph }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || (s && s.index === i && s.ready && ph.includes(s.phase)); }, { i, ph }, { timeout: 25000, polling: 30 });
const out = { notes: [] };
try {
  const { ctx, page, sink } = await open(app.browser, app.url, 'iphone-p', { dsf: 2, query: { mic: 'voice', fast: '0.05' } });
  // 1. num-1-3 장면6 케이크: 정답 전/후
  await page.evaluate(() => window.__QA.go('play', { level: 'num-1-3', scene: 5 }));
  await waitScene(page, 5, ['ask']); await shot(page, '01-num-1-3-scene6-before');
  const s6 = await page.evaluate(() => window.__QA.scene()); out.s6 = s6;
  for (let k = 0; k < 12; k++) { const x = await page.evaluate(() => window.__QA.targets().find((t) => !t.off && t.id.startsWith('count:') && !document.querySelector(`[data-tap="${t.id}"]`)?.classList.contains('counted'))); if (!x) break; await page.mouse.click(x.cx, x.cy); await sleep(350); }
  await shot(page, '01b-num-1-3-scene6-counted', 200);
  const ch = (await T(page)).find((x) => x.id.startsWith('num:' + s6.answer));
  if (ch) await page.mouse.click(ch.cx, ch.cy);
  await sleep(250); await shot(page, '01c-num-1-3-scene6-after-250ms', 0);
  await sleep(2500); await shot(page, '01d-num-1-3-scene6-after', 600);
  out.cakeHtml = await page.evaluate(() => [...document.querySelectorAll('[data-pic],[class*=cake]')].map((e) => e.getAttribute('data-pic') || e.className).slice(0, 20));
  // 2. 버스 창: 중간 장면에서 바로 열기 (ko-1-1)
  for (const i of [2, 3, 4]) {
    await page.evaluate((i) => window.__QA.go('play', { level: 'ko-1-1', scene: i }), i);
    await waitScene(page, i, ['ask', 'tapsay', 'next', 'narrate', 'listen']); await shot(page, `02-ko-1-1-direct-scene${i + 1}`);
    out.notes.push({ i, riders: await page.evaluate(() => document.querySelectorAll('.rider').length) });
  }
  // 3. en-1-3 장면2: 정답 전/후
  await page.evaluate(() => window.__QA.go('play', { level: 'en-1-3', scene: 1 }));
  await waitScene(page, 1, ['ask']); await shot(page, '03-en-1-3-scene2-ask');
  await tap(page, 'choice:car'); await sleep(300); await shot(page, '03b-en-1-3-scene2-pop', 0); await sleep(2500); await shot(page, '03c-en-1-3-scene2-after', 600);
  // 4. 새로고침 이어하기 (ko-1-1 장면4)
  await page.evaluate(() => window.__QA.go('play', { level: 'ko-1-1', scene: 3 }));
  await waitScene(page, 3, ['ask', 'tapsay', 'next', 'narrate', 'listen']);
  // 정상 진행으로 장면 3 도달시켜 저장 후 새로고침
  await page.evaluate(() => window.__QA.go('play', { level: 'ko-1-1', scene: 0 }));
  for (let i = 0; i < 3; i++) {
    await waitScene(page, i, ['ask', 'next', 'tapsay']);
    for (let k = 0; k < 80 && (await page.evaluate(() => window.__QA.scene()?.index)) === i; k++) {
      const s = await page.evaluate(() => window.__QA.scene()); const ts = await T(page);
      let id = s.answer ? 'choice:' + s.answer : s.phase === 'tapsay' ? 'say:tap' : null;
      if (!id || !ts.find((x) => x.id === id)) id = ts.find((x) => x.id === 'say:tap')?.id || ts.find((x) => x.id === 'next')?.id;
      if (id) await tap(page, id); await sleep(120);
    }
  }
  await waitScene(page, 3, ['ask', 'tapsay', 'next', 'narrate', 'listen']); await shot(page, '04a-ko-1-1-natural-scene4');
  const riderN = await page.evaluate(() => document.querySelectorAll('.rider').length);
  await page.reload(); await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1');
  out.afterReload = await page.evaluate(() => ({ screen: window.__QA.screen(), state: JSON.stringify(window.__QA.state()).slice(0, 300) }));
  out.riderNaturalScene4 = riderN;
  await shot(page, '04b-after-reload-start', 500);
  out.errors = sink.errors; console.log(JSON.stringify(out));
  fs.writeFileSync(`${DIR}/results/shots5.json`, JSON.stringify(out, null, 1));
  await ctx.close();
} catch (e) { console.error('오류', e.message, e.stack); }
await app.close();
