// (홈·지도 흐름, T-029) 이어하기 카드 · 다음 날 첫 방문 인사 · 모두 열기에서 판 없는 지역 숨김 · 이야기 판 길이 늘리기(tap.say 배열, 안 누른 소품 권하기)
import { Report, newApp, sleep } from './lib.mjs';
import { collect } from './collect.mjs';

const click = async (page, id) => {
  const t = await page.evaluate((id) => window.__QA.targets().find((x) => x.id === id), id);
  if (!t) throw new Error(`누를 곳 '${id}' 이 없어요`);
  await page.mouse.click(t.cx, t.cy);
};
const waitScreen = (page, id) => page.waitForFunction((id) => window.__QA.screen() === id, id, { timeout: 8000 });
const waitTap = (page, id) => page.waitForFunction((id) => window.__QA.targets().some((x) => x.id === id), id, { timeout: 8000 });

export default async function run({ browser, url, sink }) {
  const rep = new Report('홈·지도 흐름');
  const { data, ctx: c0 } = await collect(browser, url, { sink });
  await c0.close();
  if (data.source !== 'content') { rep.fail('next/content 가 없어 흐름을 볼 수 없어요'); return rep; }
  const w = data.worlds[0];
  const levelId = w.regions.flatMap((r) => r.levels || []).find((id) => data.levels[id]);
  const lv = data.levels[levelId];

  // 1) 이어하기 카드 + 다음 날 인사
  {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      await page.evaluate(() => window.__QA.fakeMic('voice'));
      await click(page, 'start'); await waitScreen(page, 'home');
      if (await page.evaluate(() => window.__QA.targets().some((x) => x.id === 'resume'))) rep.fail('처음 열었는데 이어하기 카드가 있어요');
      const hello = await page.evaluate(() => window.__QA.content().lines.ko);
      const saidFirst = await page.evaluate(() => window.__QA.log().said.map((x) => x.text));
      if (saidFirst.includes(hello.welcomeBack)) rep.fail('처음 방문인데 "또 왔구나" 인사를 했어요');
      // 판을 2장면까지 하다가 나가기 → 홈에 이어하기
      await page.evaluate(({ level }) => window.__QA.go('play', { level, scene: 2 }), { level: levelId });
      await page.waitForFunction(() => window.__QA.scene()?.index === 2, null, { timeout: 8000 });
      await page.evaluate(() => window.__QA.go('home'));
      await waitTap(page, 'resume');
      const n = await page.evaluate(() => window.__QA.targets().filter((x) => !x.frame).length);
      if (n > 4) rep.fail(`이어하기 카드가 더해져 홈 누를 곳이 ${n}개예요 (최대 4)`);
      await click(page, 'resume');
      await waitScreen(page, 'play');
      await page.waitForFunction(() => window.__QA.scene()?.index === 2, null, { timeout: 8000 });
      const intro = await page.evaluate(({ t }) => window.__QA.log().said.some((x) => x.text === t), { t: lv.intro });
      if (intro) rep.fail('이어하기로 들어갔는데 판 시작 대사(intro)를 다시 말했어요');
      rep.info(`이어하기 카드 → ${levelId} 장면3 에서 이어 시작`);
      // 다음 날 첫 방문 인사
      await page.evaluate(() => window.__QA.go('home'));
      await page.evaluate(() => window.__QA.clearLog());
      await page.evaluate((t) => window.__QA.clock(t), new Date(Date.now() + 86400000).toISOString());
      await page.evaluate(() => window.__QA.go('start'));
      await click(page, 'start'); await waitScreen(page, 'home');
      await sleep(300);
      const said = await page.evaluate(() => window.__QA.log().said.map((x) => x.text));
      if (!said.includes(hello.welcomeBack)) rep.fail(`다음 날 첫 방문 홈에서 "${hello.welcomeBack}" 인사가 없어요 (말한 것: ${said.slice(-3).join(' / ')})`);
      else rep.info('다음 날 첫 방문 → "또 왔구나" 인사');
    } catch (e) { rep.fail('이어하기·인사 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 1-2) 시작 화면은 어디를 눌러도 시작
  {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      await page.evaluate(() => window.__QA.fakeMic('voice'));
      await page.mouse.click(60, 420);
      await waitScreen(page, 'home');
      rep.info('시작 화면 빈 곳을 눌러도 시작');
    } catch (e) { rep.fail('시작 화면의 빈 곳을 눌렀는데 시작하지 않아요: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 2) 모두 열기: 판이 없는 지역은 지도에서 숨김
  {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      await click(page, 'start'); await waitScreen(page, 'home');
      await page.evaluate(() => window.__QA.go('parent'));
      await waitTap(page, 'set:unlockAll');
      await click(page, 'set:unlockAll');
      for (const wd of data.worlds) {
        await page.evaluate((id) => window.__QA.go('map', { world: id }), wd.id);
        await waitTap(page, 'region:' + wd.regions[0].id);
        await sleep(200);
        const shown = await page.evaluate(() => window.__QA.targets().filter((x) => x.id.startsWith('region:')).map((x) => x.id.slice(7)));
        const empty = wd.regions.filter((r) => !(r.levels || []).some((id) => data.levels[id])).map((r) => r.id);
        const bad = shown.filter((id) => empty.includes(id));
        if (bad.length) rep.fail(`모두 열기를 켠 ${wd.id} 지도에 판이 없는 지역이 보여요: ${bad.join(', ')}`);
        const hidden = wd.regions.filter((r) => !shown.includes(r.id) && !empty.includes(r.id)).map((r) => r.id);
        if (hidden.length) rep.fail(`모두 열기를 켠 ${wd.id} 지도에서 판이 있는 지역이 사라졌어요: ${hidden.join(', ')}`);
      }
      if (!rep.fails.some((f) => f.startsWith('모두 열기'))) rep.info('모두 열기 + 판 없는 지역은 지도에서 숨김');
    } catch (e) { rep.fail('모두 열기 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 2-2) 판 고르기 대표 그림: 그림이 그려진 곳 전체가 카드 그림 칸 안 4px 이상(세로·가로, 움직임의 가장 높은 순간 포함)
  for (const vp of [{ width: 390, height: 664 }, { width: 820, height: 1106 }, { width: 750, height: 342 }]) {
    const { ctx, page } = await newApp(browser, url, { sink, viewport: vp });
    try {
      await click(page, 'start'); await waitScreen(page, 'home');
      let n = 0;
      for (const wd of data.worlds) for (const r of wd.regions || []) {
        if (!(r.levels || []).some((id) => data.levels[id])) continue;
        await page.evaluate(({ world, region }) => window.__QA.go('levels', { world, region }), { world: wd.id, region: r.id });
        await page.waitForFunction(() => document.querySelector('.level-pic svg'), null, { timeout: 8000 });
        await sleep(600);
        const cut = await page.evaluate(() => [...document.querySelectorAll('.level-card')].map((card) => {
          const pic = card.querySelector('.level-pic'), svg = pic.querySelector('svg'), art = card.querySelector('.level-art');
          const gap = [];
          for (const t of [0, 0.6, 0.72, 0.86]) { // 뛰기(72%)·흔들기·뜨기의 순간을 멈춰 놓고 재요
            for (const a of pic.getAnimations()) { a.pause(); a.currentTime = t * Number(a.effect.getTiming().duration); a.effect.updateTiming({ delay: 0 }); }
            const b = svg.getBBox(), m = svg.getScreenCTM(), R = art.getBoundingClientRect(), C = card.getBoundingClientRect();
            const pts = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
            const k = C.width / card.offsetWidth || 1; // 카드 등장(pop) 크기
            gap.push(Math.min(...pts.map((p) => Math.min(p.x - R.left, R.right - p.x, p.y - R.top))) / k);
          }
          return { id: card.querySelector('[data-tap]')?.dataset.tap || card.dataset.tap, gap: Math.round(Math.min(...gap)) };
        }));
        n += cut.length;
        for (const c of cut) if (c.gap < 4) rep.fail(`판 고르기(${vp.width}x${vp.height}) ${c.id}: 대표 그림 둘레 여백 ${c.gap}px (4px 이상)`);
      }
      rep.info(`판 고르기 카드 그림 ${n}장 잘림 확인 (${vp.width}x${vp.height})`);
    } catch (e) { rep.fail('판 고르기 그림 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 3) 판 길이 늘리기(T-017 엔진): tap.say 배열은 누를 때마다 돌아가며, 안 누른 소품이 있으면 다음 버튼 전에 한 번 권함
  {
    const story = (() => {
      for (const wd of data.worlds) for (const r of wd.regions || []) for (const id of r.levels || []) {
        const l = data.levels[id]; const i = (l?.scenes || []).findIndex((s) => s.type === 'story' && (s.props || []).filter((p) => p.tap).length >= 1);
        if (i >= 0) return { id, i, sc: l.scenes[i] };
      }
      return null;
    })();
    if (story) {
      const { ctx, page } = await newApp(browser, url, { sink });
      try {
        await click(page, 'start'); await waitScreen(page, 'home');
        await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: story.id, scene: story.i });
        await page.waitForFunction((i) => window.__QA.scene()?.index === i && window.__QA.scene()?.phase === 'next', story.i, { timeout: 15000 });
        const taps = story.sc.props.filter((p) => p.tap);
        const ev = await page.evaluate(() => window.__QA.log().events.filter((e) => e.ev === 'tap-more'));
        if (!ev.length) rep.fail(`${story.id} 장면${story.i + 1}: 안 누른 소품이 ${taps.length}개인데 다음 버튼 전에 "눌러 볼까?"를 말하지 않았어요`);
        else if (ev.length > 1) rep.fail(`${story.id} 장면${story.i + 1}: "눌러 볼까?"를 ${ev.length}번 말했어요 (한 번)`);
        // 배열 tap.say: 같은 소품을 두 번 누르면 다른 말
        const multi = taps.find((p) => Array.isArray(p.tap.say) && p.tap.say.length > 1);
        if (multi) {
          const id = 'prop:' + (multi.k || multi.pic);
          const spoken = [];
          for (let k = 0; k < 2; k++) {
            await page.evaluate(() => window.__QA.clearLog());
            await click(page, id); await sleep(250);
            spoken.push((await page.evaluate(() => window.__QA.log().said.map((x) => x.text))).filter((t) => multi.tap.say.includes(t))[0]);
          }
          if (spoken[0] === spoken[1] || spoken.some((t) => !t)) rep.fail(`${story.id} 장면${story.i + 1}: tap.say 배열인데 누를 때마다 돌아가지 않아요 (${spoken.join(' / ')})`);
          else rep.info('tap.say 배열은 누를 때마다 돌아가며 말함');
        }
        if (ev.length === 1) rep.info(`안 누른 소품이 있으면 다음 버튼 전에 한 번 권함 (${story.id} 장면${story.i + 1})`);
      } catch (e) { rep.fail('이야기 소품 확인 중 멈춤: ' + e.message.split('\n')[0]); }
      await ctx.close();
    }
  }
  return rep;
}
