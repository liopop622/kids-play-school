// 검사 공통 도구: 설정, 브라우저, 앱 열기, 결과 모으기, 화면 규칙·콘솔 오류 수집.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const config = JSON.parse(fs.readFileSync(path.join(HERE, 'config.json'), 'utf8'));
export const MS = config.milestone || 'M0';
const ORDER = ['M0', 'M1', 'M2', 'M3', 'RC', '1.0'];
export const atLeast = (m) => ORDER.indexOf(MS) >= ORDER.indexOf(m);

// 마일스톤별 기준. M0에서 소리 빠짐은 경고만(지휘자 지시), 판 수는 M1 9판, M2부터 36판.
export const STRICT = {
  levelsExpected: atLeast('M2') ? 36 : atLeast('M1') ? 9 : 1,
  regionsExpected: atLeast('M2') ? 4 : 1,
  voiceMissingFails: atLeast('M1'),
  sfxMissingFails: atLeast('M2'),
  lengthFails: atLeast('M2'), // 판 길이(필수 경로 2분↑·탐험 3분↑)는 M1 에선 경고, M2 부터 실패 (DECISIONS: 판 길이 기준)
};

export function playwright() {
  try { return require('playwright'); }
  catch (e) { throw new Error('playwright 를 찾을 수 없어요(이미 설치되어 있어야 함). ' + e.message); }
}

// 빠져도 되는(다른 역할이 아직 만드는 중인) 파일 경로. 이 경로의 404 는 콘솔 오류가 아니라 "빠진 파일"로 따로 보고해요.
export const OPTIONAL_ASSET = /\/next\/(content|art|audio|voice)\//;

export const IPHONE = { width: 390, height: 844 };
export const IPHONE_LAND = { width: 844, height: 390 };

// ---- 결과 ----
export class Report {
  constructor(name) { this.name = name; this.fails = []; this.warns = []; this.infos = []; }
  fail(m) { this.fails.push(m); } warn(m) { this.warns.push(m); } info(m) { this.infos.push(m); }
  get status() { return this.fails.length ? 'fail' : this.warns.length ? 'warn' : 'pass'; }
}

// 페이지마다 콘솔 오류·페이지 오류·빠진 파일을 모아요.
export function watchConsole(page, sink) {
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const url = m.location()?.url || '';
    if (/Failed to load resource/.test(m.text()) && OPTIONAL_ASSET.test(url)) { sink.missingFiles.add(url.replace(/^.*\/next\//, 'next/')); return; }
    sink.errors.push(`${m.text()}${url ? ' @ ' + url.replace(/^.*\/next\//, 'next/') : ''}`);
  });
  page.on('pageerror', (e) => sink.errors.push('페이지 오류: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  page.on('requestfailed', (r) => {
    const u = r.url();
    if (OPTIONAL_ASSET.test(u)) sink.missingFiles.add(u.replace(/^.*\/next\//, 'next/'));
  });
}

export async function newApp(browser, baseURL, { viewport = IPHONE, query = {}, sink, storage } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, serviceWorkers: 'block', locale: 'ko-KR', hasTouch: false });
  const page = await ctx.newPage();
  if (sink) watchConsole(page, sink);
  const q = new URLSearchParams({ skipaudio: '1', fast: '0.02', giveup: '0', ...query }).toString();
  await page.goto(baseURL + '?' + q);
  await page.waitForFunction(() => window.__QA && document.documentElement.dataset.ready === '1', null, { timeout: 15000 });
  return { ctx, page };
}

// ---- 화면 규칙 (페이지 안에서 직접 재요: 엔진 기록과 별개로) ----
export const EXEMPT_SCREENS = new Set(['gate', 'parent']);
const TEXT_OK = '.letter-char,.spell-cell,.spell-tile,.title,.card-title,.region-name,.region-stars,.badge,.choice.num,.start-btn,.stat';
export async function measureRules(page) {
  return page.evaluate(({ TEXT_OK }) => {
    const out = { screen: window.__QA.screen(), targets: window.__QA.targets(), extraText: [], titleLines: 1 };
    const walker = document.createTreeWalker(document.getElementById('view'), NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const t = n.textContent.trim();
      if (!t) continue;
      const el = n.parentElement;
      if (!el || el.closest('svg') || el.closest(TEXT_OK)) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || getComputedStyle(el).visibility === 'hidden') continue;
      out.extraText.push(t.slice(0, 30));
    }
    const ti = document.querySelector('#view .title');
    if (ti) { const lh = parseFloat(getComputedStyle(ti).lineHeight) || 34; out.titleLines = Math.round(ti.getBoundingClientRect().height / lh); }
    return out;
  }, { TEXT_OK });
}
export function judgeRules(m, where) {
  const v = [];
  for (const t of m.targets) if (t.w < 63.5 || t.h < 63.5) v.push(`${where} [${m.screen}] 누를 곳이 작아요: ${t.id} ${t.w}x${t.h}px (최소 64)`);
  if (!EXEMPT_SCREENS.has(m.screen)) {
    const groups = new Set(m.targets.filter((t) => !t.frame).map((t) => t.group || t.id));
    if (groups.size > 4) v.push(`${where} [${m.screen}] 누를 곳 ${groups.size}개 (최대 4): ${[...groups].join(', ')}`);
    const main = m.targets.filter((t) => !t.frame);
    for (let a = 0; a < main.length; a++) for (let b = a + 1; b < main.length; b++) {
      const A = main[a], B = main[b];
      if (A.group && A.group === B.group) continue;
      const ix = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x);
      const iy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
      if (ix > 4 && iy > 4) v.push(`${where} [${m.screen}] 누를 곳이 겹쳐요: ${[A.id, B.id].sort().join(" ↔ ")}`);
    }
    if (m.extraText.length) v.push(`${where} [${m.screen}] 제목 말고 글자가 있어요: ${m.extraText.join(' / ')}`);
    if (m.titleLines > 1) v.push(`${where} [${m.screen}] 제목이 ${m.titleLines}줄이에요 (1줄)`);
  }
  return v;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
