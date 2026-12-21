// 판 1개를 실제 시간으로 (녹음 재생 그대로, 배율 1) 플레이해 판 길이를 재요. 아이폰 세로, 영상 녹화.
// 아이 흉내: 질문이 끝나고 1.5초 뒤 정답, 이야기 장면은 누를 수 있는 그림 하나 누르고 2초 보고 '다음'.
// 실행: node next/tools/qa/scenarios/realtime.mjs [round=1] [판=ko-1-1] [반응ms=1500]
import fs from 'node:fs';
import path from 'node:path';
import { boot, open, outDir, save, sleep } from './common.mjs';

const round = process.argv[2] || '1';
const LV = process.argv[3] || 'ko-1-1';
const REACT = Number(process.argv[4] || 1500);
const PATH = process.argv[5] || 'required'; // required: 눌러 볼 그림 하나만 · explore: 누를 수 있는 그림을 말 개수만큼 모두
const DIR = outDir(round);
const vdir = path.join(DIR, 'video', 'tmp');

const app = await boot();
const out = { level: LV, path: PATH, react: REACT, scenes: [], latency: [] };
try {
  const { ctx, page, sink } = await open(app.browser, app.url, 'iphone-p', { fast: false, query: { mic: 'voice' }, video: vdir });
  // 누른 뒤 화면이 처음 바뀌는(클래스·요소 변화) 데까지의 시간을 재는 도구
  await page.evaluate(() => {
    window.__lat = [];
    window.__arm = (label) => {
      const t0 = performance.now();
      const mo = new MutationObserver(() => { window.__lat.push({ label, ms: Math.round(performance.now() - t0) }); mo.disconnect(); });
      mo.observe(document.body, { subtree: true, attributes: true, childList: true, attributeFilter: ['class'] });
      setTimeout(() => mo.disconnect(), 3000);
    };
  });
  const tap = async (id) => {
    const t = await page.evaluate((id) => window.__QA.targets().find((x) => x.id === id && !x.off), id);
    if (!t) throw new Error('누를 곳 없음 ' + id);
    await page.evaluate((id) => window.__arm(id), id);
    await page.touchscreen.tap(t.cx, t.cy);
  };
  const waitPhase = (i, ph, timeout = 60000) => page.waitForFunction(({ i, ph }) => { const s = window.__QA.scene(); return window.__QA.screen() !== 'play' || (s && s.index === i && ph.includes(s.phase)); }, { i, ph }, { timeout, polling: 50 });

  await page.waitForFunction(() => window.__QA.screen() === 'start');
  const T0 = Date.now();
  await tap('start');
  await page.waitForFunction(() => window.__QA.screen() === 'home');
  // 홈 인사가 끝날 때쯤 고르기
  await sleep(2500);
  await tap('world:' + LV.split('-')[0]);
  await page.waitForFunction(() => window.__QA.screen() === 'map'); await sleep(1500);
  await tap('region:' + LV.split('-').slice(0, 2).join('-'));
  await page.waitForFunction(() => window.__QA.screen() === 'levels'); await sleep(2000);
  const tLevel = Date.now();
  out.menuMs = tLevel - T0;
  await tap('level:' + LV);
  await page.waitForFunction(() => window.__QA.screen() === 'play');
  const L = await page.evaluate((id) => window.__QA.level(id), LV);
  for (let i = 0; i < L.scenes.length; i++) {
    const sc = L.scenes[i];
    await page.waitForFunction((i) => window.__QA.scene()?.index === i && window.__QA.scene()?.ready === true, i, { timeout: 60000 });
    const ts = Date.now();
    const rec = { i: i + 1, type: sc.type || 'story' };
    if ((sc.type || 'story') === 'story') {
      await waitPhase(i, ['next']);
      rec.listenMs = Date.now() - ts;
      if (PATH === 'explore') {
        for (const p of (sc.props || []).filter((x) => x.tap)) {
          const n = [].concat(p.tap.say).length;
          for (let k = 0; k < n; k++) { await sleep(800); await tap('prop:' + (p.k || p.pic)); await sleep(2200); }
        }
      } else {
        const p = (sc.props || []).find((x) => x.tap);
        if (p) { await sleep(800); await tap('prop:' + (p.k || p.pic)); await sleep(2200); }
      }
      await sleep(1000);
      await tap('next');
    } else if (sc.type === 'pick') {
      await waitPhase(i, ['ask']);
      rec.listenMs = Date.now() - ts;
      await sleep(REACT);
      await tap('choice:' + sc.answer);
    } else if (sc.type === 'count') {
      await waitPhase(i, ['ask']);
      rec.listenMs = Date.now() - ts;
      await sleep(REACT);
      for (let k = 0; k < sc.n; k++) { await tap('count:' + k); await sleep(1100); }
      if (sc.choices) { await waitPhase(i, ['ask']); await sleep(REACT); await tap('num:' + sc.n); }
    }
    await page.waitForFunction((i) => window.__QA.screen() !== 'play' || window.__QA.scene()?.index !== i, i, { timeout: 60000 });
    rec.ms = Date.now() - ts;
    out.scenes.push(rec);
    console.log(`장면${i + 1} ${rec.type}: ${(rec.ms / 1000).toFixed(1)}초 (듣기 ${(rec.listenMs / 1000).toFixed(1)}초)`);
  }
  await page.waitForFunction(() => window.__QA.screen() === 'complete', null, { timeout: 60000 });
  const tDone = Date.now();
  // 완료 화면 끝 대사까지
  await page.waitForFunction(() => { const s = window.__QA.log().said; return s.length && /\S/.test(s[s.length - 1].text); }, null, { timeout: 5000 });
  await sleep(6000);
  out.levelMs = tDone - tLevel;
  out.totalMs = Date.now() - T0;
  const log = await page.evaluate(() => window.__QA.log());
  out.said = log.said.map((s) => ({ text: s.text, source: s.source, t: s.t - log.said[0].t }));
  out.sources = log.said.reduce((a, s) => ((a[s.source] = (a[s.source] || 0) + 1), a), {});
  out.missingSfx = log.missingSfx;
  out.latency = await page.evaluate(() => window.__lat);
  out.errors = sink.errors;
  out.audio = await page.evaluate(() => { try { return window.__QA.voiceURL('ko', '빵빵! 동물 친구들을 태우러 가요.') ? 'voice url ok' : 'no url'; } catch (e) { return String(e); } });
  const video = page.video();
  await ctx.close();
  if (video) {
    const p = await video.path();
    const dest = path.join(DIR, 'video', `realtime-${LV}-${PATH}-iphone-p.webm`);
    fs.renameSync(p, dest);
    out.video = dest.replace(/^.*production/, 'production');
  }
  fs.rmSync(vdir, { recursive: true, force: true });
  console.log(`판 길이(판 누름→완료 화면): ${(out.levelMs / 1000).toFixed(1)}초, 시작부터 끝 대사까지 ${(out.totalMs / 1000).toFixed(1)}초`);
  console.log('소리 출처', out.sources, '반응 시간', out.latency.map((x) => `${x.label}:${x.ms}ms`).join(' '));
  save(DIR, 'realtime-' + LV + '-' + PATH, out);
} finally { await app.close(); }
