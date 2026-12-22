// (기기) 모든 화면에서 누를 곳·글자 이름표가 화면 안에 있고, 문서가 스크롤되지 않아요.
// 기기 4가지(아이폰 세로·가로, 아이패드 세로·가로) × 화면(시작·홈·지도·판 고르기·플레이·판 완료·부모 입구·부모 설정) — DEFINITION-OF-1.0 B "기기" 항목.
// 아이가 스크롤을 못 하므로 누를 곳이 화면 밖이거나 문서가 스크롤되면 실패예요(부모 화면도 같은 기준).
import { Report, newApp, measureRules, judgeRules, IPHONE, IPHONE_LAND, sleep } from './lib.mjs';
import { collect } from './collect.mjs';
import { fullScreen } from './check-stage.mjs';

export const DEVICES = {
  '아이폰 세로': IPHONE, '아이폰 가로': IPHONE_LAND,
  '아이패드 세로': { width: 1024, height: 1366 }, '아이패드 가로': { width: 1366, height: 1024 },
};

async function settle(page) {
  await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {});
  await sleep(150);
}

export default async function run({ browser, url, sink }) {
  const rep = new Report('기기(모든 화면이 화면 안)');
  const { data, ctx: c0 } = await collect(browser, url, { sink });
  await c0.close();
  if (data.source !== 'content') { rep.fail('next/content 가 없어 화면을 열 수 없어요'); return rep; }
  const w0 = data.worlds[0];
  const region = (w0.regions || []).find((r) => (r.levels || []).some((id) => data.levels[id])) || w0.regions[0];
  const levelId = (region.levels || []).find((id) => data.levels[id]);
  const worlds = data.worlds.map((w) => w.id);
  const screens = [
    ['시작', 'start', {}],
    ['홈', 'home', {}],
    ...worlds.map((id) => [`지도(${id})`, 'map', { world: id }]),
    ['판 고르기', 'levels', { world: w0.id, region: region.id }],
    ['플레이', 'play', { level: levelId, scene: 1 }],
    ['판 완료', 'complete', { level: levelId, rating: 3, sticker: 'bus-full' }],
    ['홈(이어하기)', 'home', {}],
    ['스티커북', 'stickers', {}],
    ['부모 입구', 'gate', {}],
    ['부모 설정', 'parent', {}],
  ];
  let checked = 0;
  for (const [dev, vp] of Object.entries(DEVICES)) {
    const { ctx, page } = await newApp(browser, url, { viewport: vp, sink });
    try {
      await page.evaluate(() => window.__QA.fakeMic('voice'));
      // 모든 지도·부모 화면이 가장 빽빽한 상태(모두 열기 켬 + 이어하기 있음)에서 재도록
      for (const [name, id, p] of screens) {
        await page.evaluate(([id, p]) => window.__QA.go(id, p), [id, p]);
        await page.waitForFunction((id) => window.__QA.screen() === id, id);
        await sleep(250);
        await settle(page);
        const m = await page.evaluate(() => {
          const bad = [];
          const vw = innerWidth, vh = innerHeight;
          for (const t of window.__QA.targets()) {
            if (t.x < -1 || t.y < -1 || t.x + t.w > vw + 1 || t.y + t.h > vh + 1) bad.push(`누를 곳 '${t.id}' (${t.x},${t.y} ${t.w}x${t.h})`);
          }
          for (const el of document.querySelectorAll('#view .title, #view .region-name, #view .card-title')) {
            if (el.closest('[hidden]')) continue;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            if (r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1) bad.push(`이름표 '${(el.textContent || '').slice(0, 12)}' (${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)})`);
          }
          const de = document.documentElement;
          const scroll = Math.max(de.scrollHeight - vh, document.body.scrollHeight - vh, de.scrollWidth - vw);
          let who = '';
          if (scroll > 1) who = [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().bottom > vh + 1 || e.getBoundingClientRect().right > vw + 1).slice(0, 3).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]}`).join(',');
          return { bad, scroll, who, vw, vh, taps: window.__QA.targets().length };
        });
        checked++;
        if (id === 'play' || id === 'complete') for (const msg of await page.evaluate(fullScreen)) rep.fail(`[${dev}] ${name}: ${msg}`);
        // 시작·홈은 한 장면이라 누를 곳 크기·개수·겹침도 기기마다 재요
        if (id === 'start' || id === 'home') {
          if (name === '홈(이어하기)' && !(await page.evaluate(() => window.__QA.targets().some((t) => t.id === 'resume')))) rep.fail(`[${dev}] ${name}: 이어하기 말풍선이 없어요`);
          for (const v of judgeRules(await measureRules(page), `[${dev}] ${name}`)) rep.fail(v);
        }
        if (m.bad.length) rep.fail(`[${dev} ${vp.width}x${vp.height}] ${name}: 화면 밖 ${m.bad.slice(0, 4).join(', ')}${m.bad.length > 4 ? ` 외 ${m.bad.length - 4}개` : ''}`);
        if (m.scroll > 1) rep.fail(`[${dev} ${vp.width}x${vp.height}] ${name}: 문서가 ${m.scroll}px 스크롤돼요${m.who ? ` (넘치는 것: ${m.who})` : ''} (한 화면에 다 보여야 해요)`);
      }
      // 가장 빽빽한 경우: 모두 열기 켜고 이어하기가 있는 홈·지도·부모
      await page.evaluate(({ levelId }) => { window.__QA.go('home'); }, { levelId });
    } catch (e) { rep.fail(`[${dev}] 화면 확인 중 멈춤: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  if (!rep.fails.length) rep.info(`기기 4가지 × 화면 ${screens.length}개 = ${checked}곳, 모두 누를 곳이 화면 안이고 스크롤 없음`);
  return rep;
}
