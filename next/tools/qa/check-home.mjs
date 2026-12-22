// (홈·지도 흐름, T-029) 이어하기 카드 · 다음 날 첫 방문 인사 · 모두 열기에서 판 없는 지역 숨김 · 이야기 판 길이 늘리기(tap.say 배열, 안 누른 소품 권하기)
import { Report, newApp, sleep, measureRules, judgeRules } from './lib.mjs';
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

  // 2-2) 지도·판 고르기: 네 귀퉁이까지 그림, 누를 곳·이름표가 화면 안, 판 원판·이름표가 서로 안 겹침 (세로·가로·아이패드·PC)
  for (const vp of [{ width: 390, height: 664 }, { width: 750, height: 342 }, { width: 820, height: 1106 }, { width: 1440, height: 810 }]) {
    const { ctx, page } = await newApp(browser, url, { sink, viewport: vp });
    const size = `${vp.width}x${vp.height}`;
    try {
      await click(page, 'start'); await waitScreen(page, 'home');
      // 그림 위에서 누르기를 끈 배경(.lv-scene)도 elementsFromPoint 로 재려고
      await page.addStyleTag({ content: '.lv-scene, .lv-scene * { pointer-events: auto !important; }' });
      let n = 0;
      const look = async (where, art) => {
        await sleep(900);
        const bare = await page.evaluate((art) => [['왼쪽 위', 1, 1], ['오른쪽 위', innerWidth - 2, 1], ['왼쪽 아래', 1, innerHeight - 2], ['오른쪽 아래', innerWidth - 2, innerHeight - 2]]
          .filter(([, x, y]) => !document.elementsFromPoint(x, y).some((e) => e.matches(art))).map(([name]) => name), art);
        if (bare.length) rep.fail(`${where}(${size}): 그림이 안 닿는 귀퉁이 ${bare.join(', ')}`);
        for (const v of judgeRules(await measureRules(page), `(${size}) ${where}`)) rep.fail(v);
        const out = await page.evaluate(() => [...document.querySelectorAll('#view .title, .lv-disc, .lv-label')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
        }).map((e) => e.className));
        if (out.length) rep.fail(`${where}(${size}): 화면 밖 ${out.join(', ')}`);
        n++;
      };
      for (const wd of data.worlds) {
        await page.evaluate((id) => window.__QA.go('map', { world: id }), wd.id);
        await waitTap(page, 'region:' + wd.regions[0].id);
        await look(`지도 ${wd.id}`, '.wmap-bg svg *');
        for (const r of wd.regions || []) {
          const have = (r.levels || []).filter((id) => data.levels[id]).slice(0, 3);
          if (!have.length) continue;
          await page.evaluate(({ world, region }) => window.__QA.go('levels', { world, region }), { world: wd.id, region: r.id });
          await waitTap(page, 'level:' + have[0]);
          await look(`판 고르기 ${r.id}`, '.lv-pic-bg svg *, .lv-floor');
          const k = await page.evaluate(() => document.querySelectorAll('.lv-pic > svg').length);
          if (k !== have.length) rep.fail(`판 고르기 ${r.id}(${size}): 대표 그림 ${k}개 (${have.length}개여야 해요)`);
        }
      }
      rep.info(`지도·판 고르기 ${n}화면: 귀퉁이까지 그림, 누를 곳·이름표 확인 (${size})`);
    } catch (e) { rep.fail(`지도·판 고르기 확인 중 멈춤(${size}): ` + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 2-3) 홈: 월드 이름표 3개, 설정 버튼 → 부모 확인 → 집 → 홈
  {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      await click(page, 'start'); await waitScreen(page, 'home');
      await waitTap(page, 'parent');
      const signs = await page.evaluate(() => [...document.querySelectorAll('.sign-name')].map((e) => e.textContent).sort());
      const want = ['숫자 우주', '영어 바다', '한글 마을'];
      if (signs.join() !== want.join()) rep.fail(`홈 월드 이름표가 ${signs.join(', ') || '없어요'} (${want.join(', ')})`);
      const gear = await page.evaluate(() => ({ ...window.__QA.targets().find((x) => x.id === 'parent'), label: document.querySelector('[data-tap="parent"]').getAttribute('aria-label') }));
      if (gear.w < 64 || gear.h < 64 || !gear.frame || gear.label !== '설정') rep.fail(`홈 설정 버튼: ${gear.w}x${gear.h}, frame=${gear.frame}, 이름 ${gear.label}`);
      await click(page, 'parent'); await waitScreen(page, 'gate');
      await click(page, 'home'); await waitScreen(page, 'home');
      await page.evaluate(() => window.__QA.go('parent')); await waitScreen(page, 'parent');
      await click(page, 'home'); await waitScreen(page, 'home');
      rep.info('홈 이름표 3개, 설정 → 부모 확인·부모 화면 → 집 → 홈');
    } catch (e) { rep.fail('홈 이름표·설정 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 2-4) 스티커북: 홈의 책·트로피 칩으로 들어가기, 빈 책, 받은 만큼 채움, 누르면 낱말, 새로고침 뒤 유지, 기록 지우기 뒤 빔
  for (const vp of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1366, height: 1024 }]) {
    const { ctx, page } = await newApp(browser, url, { sink, viewport: vp });
    const size = `${vp.width}x${vp.height}`;
    const bad = (m) => rep.fail(`스티커북(${size}): ${m}`);
    try {
      const enter = async () => { await click(page, 'start'); await waitScreen(page, 'home'); await waitTap(page, 'stickers'); await sleep(700); };
      const book = async (world) => {
        await waitTap(page, 'page:' + world); await sleep(150);
        await click(page, 'page:' + world); await sleep(900);
        return page.evaluate(() => ({ ...window.__QA.stickerBook(), filled: document.querySelectorAll('.st-slot.got').length, cells: document.querySelectorAll('.st-slot').length }));
      };
      const rules = async (where) => { for (const v of judgeRules(await measureRules(page), `(${size}) ${where}`)) rep.fail(v); };
      // 홈: 책·트로피 칩이 있고(64px 이상), 톱니·이름표·이어하기와 안 겹침
      await enter();
      const lv2 = data.levels[levelId];
      await page.evaluate((id) => localStorage.setItem('kps1.resume', JSON.stringify({ level: id, scene: 2 })), levelId);
      await page.evaluate(() => window.__QA.go('home')); await waitTap(page, 'resume'); await sleep(900);
      await rules('홈 + 이어하기');
      const hits = await page.evaluate(() => {
        const box = (s) => [...document.querySelectorAll(s)].map((e) => [s, e.getBoundingClientRect()]);
        const others = [...box('.home-gear'), ...box('.place-sign'), ...box('.resume-bubble'), ...box('.stat')];
        const b = document.querySelector('.home-book').getBoundingClientRect();
        const out = others.filter(([, r]) => r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top).map(([s]) => s);
        if (b.top < 0 || b.left < 0 || b.right > innerWidth || b.bottom > innerHeight) out.push('화면 밖');
        return out;
      });
      if (hits.length) bad('홈의 책이 겹쳐요: ' + hits.join(', '));
      await page.evaluate(() => localStorage.removeItem('kps1.resume'));
      await page.evaluate(() => window.__QA.go('home')); await waitTap(page, 'trophy'); await sleep(300);
      await click(page, 'trophy'); await waitScreen(page, 'stickers');
      for (const wd of data.worlds) {
        const b = await book(wd.id);
        const n = wd.regions.flatMap((r) => r.levels || []).filter((id) => data.levels[id]).length;
        if (b.world !== wd.id || b.slots !== n || b.filled !== 0 || b.cells !== n) bad(`빈 책 ${wd.id}: 자리 ${b.slots}/${n}, 채움 ${b.filled}`);
      }
      await rules('빈 책');
      // 판 하나를 끝낸 상태
      await page.evaluate(({ id, pic }) => {
        localStorage.setItem('kps1.progress', JSON.stringify({ levels: { [id]: { done: true, stars: 3, plays: 1 } }, regions: {} }));
        localStorage.setItem('kps1.stickers', JSON.stringify([pic]));
      }, { id: levelId, pic: lv2.sticker });
      await page.reload();
      await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1');
      await enter();
      if (!(await page.evaluate(() => !!document.querySelector('.book-peek')))) bad('새 스티커가 있는데 홈의 책에 표시가 없어요');
      await click(page, 'stickers'); await waitScreen(page, 'stickers');
      let b = await book(w.id);
      if (b.filled !== 1) bad(`판 하나를 끝냈는데 채움 ${b.filled}`);
      await rules('스티커 1개');
      await page.evaluate(() => window.__QA.clearLog());
      await click(page, 'sticker:' + levelId); await sleep(300);
      const said = await page.evaluate(() => window.__QA.log().said.map((x) => ({ world: x.world, text: x.text })));
      const words = Object.values(data.bank[w.lang] || {}).flat().map((e) => e.word);
      if (!said.length) rep.warn(`스티커북(${size}): ${lv2.sticker} 를 눌러도 낱말이 없어요(녹음 없음?)`);
      else if (said.some((x) => x.world !== w.id || !words.includes(x.text))) bad('스티커 낱말이 은행 밖: ' + said.map((x) => x.text).join(', '));
      // 다시 펼치면 새것 반짝임은 없고, 새로고침 뒤에도 그대로
      await page.reload();
      await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1');
      await enter();
      if (await page.evaluate(() => !!document.querySelector('.book-peek'))) bad('본 스티커인데 홈의 책에 새 표시가 남았어요');
      await click(page, 'stickers'); await waitScreen(page, 'stickers');
      b = await book(w.id);
      if (b.filled !== 1 || b.fresh.length) bad(`새로고침 뒤 채움 ${b.filled}, 새것 ${b.fresh.length} (1, 0 이어야 해요)`);
      // 부모 "기록 지우기"
      await page.evaluate(() => window.__QA.go('parent')); await waitTap(page, 'set:unlockAll');
      await page.evaluate(() => import('./src/store.js').then((s) => s.resetProgress()));
      await page.evaluate(() => window.__QA.go('stickers'));
      b = await book(w.id);
      if (b.filled !== 0) bad(`기록 지우기 뒤에도 스티커 ${b.filled}개`);
      // 다 모은 책
      await page.evaluate((all) => {
        localStorage.setItem('kps1.progress', JSON.stringify({ levels: Object.fromEntries(all.map(([id]) => [id, { done: true, stars: 3, plays: 1 }])), regions: {} }));
        localStorage.setItem('kps1.stickers', JSON.stringify([...new Set(all.map((x) => x[1]))]));
      }, Object.values(data.levels).filter(Boolean).map((l) => [l.id, l.sticker]));
      await page.evaluate(() => window.__QA.go('home'));
      await page.evaluate(() => window.__QA.go('stickers'));
      let total = 0;
      for (const wd of data.worlds) { const x = await book(wd.id); total += x.filled; if (x.filled !== x.slots) bad(`다 모은 책 ${wd.id}: ${x.filled}/${x.slots}`); await rules(`다 모은 책 ${wd.id}`); }
      await click(page, 'home'); await waitScreen(page, 'home');
      rep.info(`스티커북(${size}): 빈 책 → 1개 → 새로고침 유지 → 지우기 → ${total}개, 책·트로피 칩으로 들어가기`);
    } catch (e) { bad('확인 중 멈춤: ' + e.message.split('\n')[0]); }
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
  // 4) 두 손가락: 한 손가락을 화면에 댄 채 다른 손가락으로 눌러도 딱 한 번 눌려요. 한 손가락 누르기도 한 번. 판 고르기의 집 = 지도.
  {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      const cdp = await ctx.newCDPSession(page);
      await cdp.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
      const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
      const at = async (id) => { await waitTap(page, id); await sleep(700); const t = await page.evaluate((id) => window.__QA.targets().find((x) => x.id === id), id); return [t.cx, t.cy]; };
      const taps = (id) => page.evaluate((id) => window.__QA.log().events.filter((e) => e.ev === 'tap' && e.id === id).length, id);
      await click(page, 'start'); await waitScreen(page, 'home');
      const palm = [150, 12, 1]; // 누를 곳이 아닌 위쪽 빈 곳
      const world = 'world:' + w.id, region = 'region:' + w.regions[0].id;
      let p = await at(world);
      await touch('touchStart', [palm]); await touch('touchStart', [palm, [...p, 2]]); await touch('touchEnd', [[...p, 2]]); // 두 번째 손가락만 떼요
      await waitScreen(page, 'map'); await sleep(200);
      await touch('touchEnd', []);
      if (await taps(world) !== 1) rep.fail(`두 번째 손가락으로 월드를 눌렀는데 ${await taps(world)}번 눌렸어요 (한 번)`);
      p = await at(region);
      await touch('touchStart', [[...p, 3]]); await touch('touchEnd', []);
      await waitScreen(page, 'levels'); await sleep(200);
      if (await taps(region) !== 1) rep.fail(`한 손가락으로 지역을 눌렀는데 ${await taps(region)}번 눌렸어요 (한 번)`);
      await click(page, 'home'); await waitScreen(page, 'map');
      rep.info('두 번째 손가락 누르기 1번, 판 고르기의 집 → 지도');
    } catch (e) { rep.fail('두 손가락 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  return rep;
}
