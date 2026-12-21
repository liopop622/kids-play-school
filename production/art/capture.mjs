// 아트 캡처: node production/art/capture.mjs <page.html?query> <out.png> [width]
// 저장소 루트를 작은 정적 서버로 열고 Playwright(deviceScaleFactor 2)로 전체 페이지를 찍는다.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { startServer, PREFIX } from '../../next/tools/qa/server.mjs';

const [, , pg, out, width = '1240', height = '900'] = process.argv;
const srv = await startServer({ port: 0 });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +width, height: +height }, deviceScaleFactor: 2 });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto(srv.url.replace(/next\/$/, '') + 'production/art/' + pg);
await page.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => errs.push('not ready'));
await page.waitForTimeout(300);
const full = !(process.env.NOFULL);
await page.screenshot({ path: out, fullPage: full, omitBackground: !!process.env.TRANSPARENT });
if (errs.length) console.log('ERR', errs.join('\n'));
await browser.close();
await srv.close();
console.log('ok', out);
