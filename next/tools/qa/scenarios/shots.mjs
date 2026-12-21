// 화면별 캡처. 보고용은 dsf 2, 확인용은 dsf 1.
// 실행: node next/tools/qa/scenarios/shots.mjs [round=1] [기기들] [dsf=1] [폴더=check]
//   보고용) node next/tools/qa/scenarios/shots.mjs 1 iphone-p 2 shots
import { Bot } from '../bot.mjs';
import { DEVICES, boot, open, outDir, sleep } from './common.mjs';

const round = process.argv[2] || '1';
const devs = (process.argv[3] || Object.keys(DEVICES).join(',')).split(',');
const dsf = Number(process.argv[4] || 1);
const sub = process.argv[5] || 'check';
const DIR = outDir(round);

async function settle(page, extra = 150) {
  await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {});
  await sleep(extra);
}

const app = await boot();
try {
  for (const dev of devs) {
    const { ctx, page, sink } = await open(app.browser, app.url, dev, { dsf, query: { mic: 'voice' }, fast: false });
    await page.evaluate(() => { window.__QA.skipAudio(true); window.__QA.fakeMic('voice'); });
    const n = { i: 0 };
    const shot = async (name, extra) => {
      await settle(page, extra);
      n.i++;
      const f = `${DIR}/${sub}/${dev}-${String(n.i).padStart(2, '0')}-${name}.png`;
      await page.screenshot({ path: f });
      console.log(f.replace(/^.*production/, 'production'));
    };
    const bot = new Bot(page, { path: 'correct', label: dev });
    const waitScene = (i, ph) => page.waitForFunction(({ i, ph }) => { const s = window.__QA.scene(); return s && s.index === i && ph.includes(s.phase); }, { i, ph }, { timeout: 15000 });
    try {
      await bot.waitScreen('start'); await shot('start');
      await bot.tap('start'); await bot.waitScreen('home'); await shot('home');
      await bot.tap('world:ko'); await bot.waitScreen('map'); await shot('map-ko');
      await bot.tap('region:ko-1'); await bot.waitScreen('levels'); await sleep(300); await shot('levels-ko-1');
      await bot.tap('level:ko-1-1'); await bot.waitScreen('play');
      await waitScene(0, ['next']); await shot('play-ko-1-1-s1-story');
      await bot.tap('next');
      await waitScene(1, ['ask']);
      // 하나는 바로 대기 화면, 그다음 2번 틀려 정답 반짝
      await shot('play-ko-1-1-s2-pick');
      const s = await page.evaluate(() => window.__QA.scene());
      const wrong = s.choices.filter((c) => c !== s.answer);
      await bot.tap('choice:' + wrong[0]); await sleep(120); await shot('play-ko-1-1-s2-wrong-shake', 0);
      await waitScene(1, ['ask']);
      await bot.tap('choice:' + wrong[1]);
      await page.waitForFunction(() => window.__QA.targets().some((t) => t.glow), null, { timeout: 5000 });
      await waitScene(1, ['ask']); await shot('play-ko-1-1-s2-glow');
      await bot.tap('choice:' + s.answer); await sleep(250); await shot('play-ko-1-1-s2-correct', 0);
      // 이야기 장면 4 (가운데 이야기)
      for (let i = 2; i < 6; i++) {
        await page.waitForFunction((i) => window.__QA.scene()?.index === i || window.__QA.screen() !== 'play', i, { timeout: 15000 });
        const sc = await page.evaluate(() => window.__QA.scene());
        if (!sc) break;
        if (sc.type === 'story') { await waitScene(i, ['next']); if (i === 3) await shot('play-ko-1-1-s4-story'); await bot.tap('next'); }
        else { await waitScene(i, ['ask']); await bot.tap('choice:' + (await page.evaluate(() => window.__QA.scene().answer))); }
      }
      await bot.waitScreen('complete'); await sleep(1500); await shot('complete-ko-1-1', 300);
      // 영어 월드 고르기, 숫자 월드 세기
      await page.evaluate(() => window.__QA.go('play', { level: 'en-1-1' }));
      await waitScene(0, ['next']); await bot.tap('next');
      await waitScene(1, ['ask']); await shot('play-en-1-1-s2-pick');
      await page.evaluate(() => window.__QA.go('map', { world: 'en' })); await shot('map-en');
      await page.evaluate(() => window.__QA.go('play', { level: 'num-1-1' }));
      await waitScene(0, ['next']); await bot.tap('next');
      await waitScene(1, ['ask']); await shot('play-num-1-1-s2-count');
      await bot.tap('count:0'); await sleep(400); await shot('play-num-1-1-s2-count-1', 0);
      // 고르기 있는 세기 장면 찾기
      const L = await page.evaluate(() => window.__QA.level('num-1-1'));
      const ci = L.scenes.findIndex((x) => x.type === 'count' && x.choices);
      if (ci > 0) { await page.evaluate((ci) => window.__QA.go('play', { level: 'num-1-1', scene: ci }), ci); await waitScene(ci, ['ask']); await shot('play-num-1-1-count-choose'); }
      // 부모
      await page.evaluate(() => window.__QA.go('start')); await bot.waitScreen('start');
      await bot.tap('parent'); await bot.waitScreen('gate'); await shot('gate');
      for (const k of await page.evaluate(() => window.__QA.gateCode())) {
        await page.evaluate((k) => document.querySelector(`[data-tap="pad:${k}"]`).scrollIntoView({ block: 'center' }), k);
        await bot.tap('pad:' + k);
      }
      await bot.waitScreen('parent'); await page.evaluate(() => scrollTo(0, 0)); await shot('parent');
    } catch (e) {
      console.error(dev, '캡처 중 오류:', e.message.split('\n')[0]);
      await page.screenshot({ path: `${DIR}/${sub}/${dev}-error.png` });
    }
    if (sink.errors.length) console.error(dev, '콘솔 오류:', sink.errors);
    await ctx.close();
  }
} finally { await app.close(); }
