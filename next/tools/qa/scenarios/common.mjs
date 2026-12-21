// 라운드 테스트 플레이 공통: 기기, 앱 열기, 화면 배치 검사, 막 누르기, 결과 저장.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { playwright, watchConsole, measureRules, judgeRules, sleep } from '../lib.mjs';
import { startServer } from '../server.mjs';

export { sleep };
export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(HERE, '../../../..');

export const DEVICES = {
  'iphone-p': { label: '아이폰 세로', viewport: { width: 390, height: 844 }, isMobile: true },
  'iphone-l': { label: '아이폰 가로', viewport: { width: 844, height: 390 }, isMobile: true },
  'ipad-p': { label: '아이패드 세로', viewport: { width: 1024, height: 1366 }, isMobile: true },
  'ipad-l': { label: '아이패드 가로', viewport: { width: 1366, height: 1024 }, isMobile: true },
};

export function outDir(round) {
  const d = path.join(REPO, 'production/playtests', /^m\d/.test(round) ? round : 'round-' + round);
  for (const s of ['shots', 'check', 'results', 'video']) fs.mkdirSync(path.join(d, s), { recursive: true });
  return d;
}

export async function boot() {
  const { chromium } = playwright();
  const server = await startServer();
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  return { server, browser, url: server.url, close: async () => { await browser.close(); await server.close(); } };
}

// 앱 열기. sink: { errors: [], missingFiles: Set }
export async function open(browser, url, dev, { query = {}, dsf = 1, sink, video, permissions, fast = true } = {}) {
  const D = DEVICES[dev];
  const ctx = await browser.newContext({
    viewport: D.viewport, deviceScaleFactor: dsf, isMobile: D.isMobile, hasTouch: true,
    serviceWorkers: 'block', locale: 'ko-KR', permissions: permissions || [],
    recordVideo: video ? { dir: video, size: D.viewport } : undefined,
  });
  const page = await ctx.newPage();
  const s = sink || { errors: [], missingFiles: new Set() };
  watchConsole(page, s);
  const q = new URLSearchParams(fast ? { skipaudio: '1', fast: process.env.QA_FAST || '0.02', ...query } : query).toString();
  await page.goto(url + (q ? '?' + q : ''));
  await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1', null, { timeout: 15000 });
  return { ctx, page, sink: s };
}

// 화면 배치: 누를 곳이 화면 밖/잘림, 스크롤 필요, 규칙 위반
export async function layout(page, where) {
  // 나타나는 애니메이션(pop 등 유한 반복)이 끝난 뒤에 재요
  await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 2500, polling: 50 }).catch(() => {});
  const m = await measureRules(page);
  const v = judgeRules(m, where);
  const box = await page.evaluate(() => {
    const vw = innerWidth, vh = innerHeight;
    const off = window.__QA.targets().filter((t) => t.x < -2 || t.y < -2 || t.x + t.w > vw + 2 || t.y + t.h > vh + 2)
      .map((t) => `${t.id}(${t.x},${t.y},${t.w}x${t.h})`);
    const view = document.getElementById('view');
    const docScroll = document.documentElement.scrollHeight - innerHeight;
    const viewScroll = view ? view.scrollHeight - view.clientHeight : 0;
    return { off, docScroll, viewScroll, vw, vh };
  });
  if (box.off.length) v.push(`${where} [${m.screen}] 누를 곳이 화면 밖/잘림: ${box.off.join(', ')}`);
  if (box.docScroll > 4 || box.viewScroll > 4) v.push(`${where} [${m.screen}] 화면이 스크롤돼요 (문서 +${box.docScroll}px, view +${box.viewScroll}px)`);
  return v;
}

// 화면 아무 곳이나 빠르게 n번 (손가락처럼 터치)
export async function mash(page, n = 20, gap = 40, avoid = null) {
  const { width, height } = page.viewportSize();
  const hits = [];
  for (let i = 0; i < n; i++) {
    let x, y;
    for (let k = 0; k < 20; k++) {
      x = Math.round(10 + Math.random() * (width - 20)); y = Math.round(10 + Math.random() * (height - 20));
      if (!avoid || !(await page.evaluate(({ x, y, avoid }) => { const el = document.elementFromPoint(x, y)?.closest('[data-tap]'); return el && avoid.some((a) => el.dataset.tap.startsWith(a)); }, { x, y, avoid }))) break;
    }
    const id = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('[data-tap]')?.dataset.tap || null, { x, y });
    hits.push(id);
    await page.touchscreen.tap(x, y);
    await sleep(gap);
  }
  return hits;
}

export function save(dir, name, data) {
  fs.writeFileSync(path.join(dir, 'results', name + '.json'), JSON.stringify(data, null, 2));
}
