// (6) 무대 배치·글꼴·나레이션: 기기 4가지(아이폰 세로·가로, 아이패드 세로·가로)에서
//  - 세로 무대 = 화면 높이 58~68%, 보기 칸은 무대 아래 남은 공간 가운데, 화면 밖으로 잘림 없음
//  - 소품 크기 = s × 단위(무대 높이 30%, 무대 너비 36% 넘지 않게, 최소 64px), 가로에서도 소품 최소 48px
//  - ground:true 소품은 배경 바닥선에 서 있음(그림 발 = 상자 88%)
//  - 주인공이 소품으로 나오면 구석 안내 캐릭터는 숨김, 안내 캐릭터를 누르면 다시 듣기
//  - 세기 물건은 5개 이하 한 줄·타일 없이 바닥 위, 1단계 개수 고르기는 점 묶음 카드
//  - 글꼴 Jua·Baloo 2 가 next/fonts 에서 실제로 불러와짐
//  - 이야기 장면에서 나레이션 중 소품을 눌러도 나레이션이 끊기지 않음(소품 말은 뒤에)
import { Report, newApp, IPHONE, IPHONE_LAND, sleep } from './lib.mjs';
import { collect } from './collect.mjs';

// 하늘에 떠도 되는 세기 그림. 나머지(걷는 동물·음식 등)는 두 줄이어도 땅 위여야 해요.
const FLOATING = /^(star|balloon)/;

const DEV = {
  '아이폰 세로': IPHONE, '아이폰 가로': IPHONE_LAND,
  '아이패드 세로': { width: 1024, height: 1366 }, '아이패드 가로': { width: 1366, height: 1024 },
};

function firstWith(data, pred) {
  for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) {
    const lv = data.levels[id];
    if (!lv) continue;
    const i = (lv.scenes || []).findIndex((s) => pred(s, lv));
    if (i >= 0) return { id, i, sc: lv.scenes[i], world: w.id };
  }
  return null;
}

async function enter(page, level, scene, phases) {
  await page.evaluate(() => window.__QA.fakeMic('voice'));
  await page.click('[data-tap=start]');
  await page.waitForFunction(() => window.__QA.screen() === 'home');
  await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level, scene });
  await page.waitForFunction(({ scene, phases }) => { const s = window.__QA.scene(); return s && s.index === scene && phases.includes(s.phase); }, { scene, phases }, { timeout: 15000 });
  await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {});
  await sleep(120);
}

// 페이지 안에서: 배경 그림(모자란 아래는 바닥색)이 화면을 다 덮는지, 누를 것·소품이 띠의 칩과 겹치지 않는지
export function fullScreen() {
  const out = [], vw = innerWidth, vh = innerHeight;
  const R = (e) => e.getBoundingClientRect();
  const bg = document.querySelector('.stage-bg'), pics = [...document.querySelectorAll('.stage-bg .bg-pic')];
  if (!bg || !pics.length) return ['화면 전체 배경이 없어요'];
  const b = R(bg), p = R(pics[pics.length - 1]), floor = bg.querySelector('.bg-floor');
  const f = floor && !floor.hidden ? R(floor) : null;
  if (b.left > 0.5 || b.top > 0.5 || b.right < vw - 0.5 || b.bottom < vh - 0.5) out.push(`배경 층이 화면보다 작아요 (${Math.round(b.left)},${Math.round(b.top)} ~ ${Math.round(b.right)},${Math.round(b.bottom)})`);
  if (p.left > 0.5 || p.right < vw - 0.5 || p.top > 0.5) out.push(`배경 그림이 왼쪽·오른쪽·위를 다 덮지 않아요 (${Math.round(p.left)},${Math.round(p.top)} ~ ${Math.round(p.right)})`);
  if (p.bottom < vh - 0.5 && !(f && f.top <= p.bottom + 0.5 && f.bottom >= vh - 0.5)) out.push(`배경 아래가 ${Math.round(vh - p.bottom)}px 비어요`);
  const st = document.querySelector('.stage');
  if (st) { const cs = getComputedStyle(st); if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.boxShadow !== 'none' || parseFloat(cs.borderRadius) > 0) out.push('무대에 액자(바탕색·테두리·둥근 모서리)가 있어요'); }
  const chips = [...document.querySelectorAll('.bar .btn, .bar .stat, .bar .dots')].filter((e) => !e.closest('[hidden]') && R(e).width);
  const things = [...document.querySelectorAll('.choice, .next-btn, .say-tap, .sort-item:not(.placed), .sort-bin, .count-item, .letter-float, .letter-sign')].map((e) => [e.dataset.tap || e.className.split(' ')[0], R(e)]);
  const q = window.__QA.stage();
  for (const x of q?.props || []) things.push([`소품 '${x.k}'`, { left: x.vis.x, top: x.vis.y, right: x.vis.x + x.vis.w, bottom: x.vis.y + x.vis.h }]);
  for (const [name, a] of things) for (const c of chips) {
    const r = R(c);
    if (Math.min(a.right, r.right) - Math.max(a.left, r.left) > 6 && Math.min(a.bottom, r.bottom) - Math.max(a.top, r.top) > 6) { out.push(`${name} 이 위쪽 띠(${c.className.split(' ').pop()})와 겹쳐요`); break; }
  }
  return out;
}

function judgeLayout(dev, vp, st, sc, rep) {
  const at = `[${dev}]`;
  const portrait = vp.height > vp.width;
  const S = st.stage;
  const frac = S.h / vp.height;
  if (portrait && (frac < 0.58 || frac > 0.68)) rep.fail(`${at} 무대 높이가 화면의 ${(frac * 100).toFixed(0)}% (세로 기준 58~68%)`);
  if (S.y + S.h > vp.height + 1 || S.x < -1 || S.x + S.w > vp.width + 1) rep.fail(`${at} 무대가 화면 밖으로 잘려요 (${S.x},${S.y} ${S.w}x${S.h})`);
  // 큰 가로 화면은 크게 (play.js sizeUnits)
  const big = !portrait && vp.width >= 701 && vp.height >= 701;
  const f = !big ? 0.3 : sc.type === 'pick' ? 0.44 : sc.type === 'count' && sc.choices?.length ? 0.38 : ['count', 'find', 'sort', 'letter', 'trace', 'write'].includes(sc.type) ? 0.3 : 0.4;
  // 글자 맞추기는 글자판 자리를 내려고 엔진이 소품을 줄일 수 있어요(st.u)
  const u = sc.type === 'spell' && st.u ? st.u : Math.max(64, Math.min(S.h * f, S.w * 0.36));
  for (const p of st.props) {
    if (sc.type === 'trace' && [sc.mover, sc.to].includes(p.k)) continue; // 길 위의 탈것·도착지는 길 폭에 맞춰요
    if (sc.type === 'write' && (sc.mover === p.k || p.h <= Math.max(48, ((sc.props || []).find((x) => String(x.k || x.pic) === p.k)?.s || 1) * u) + 3)) continue; // 글자를 안 가리게 줄일 수 있어요
    const s = (sc.props || []).find((x) => String(x.k || x.pic) === p.k)?.s || 1;
    const want = Math.max(48, s * u);
    if (Math.abs(p.h - want) > 3) rep.fail(`${at} 소품 '${p.k}' 크기 ${p.h}px (s=${s} → ${want.toFixed(0)}px 이어야 해요)`);
    if (!portrait && p.h < 48) rep.fail(`${at} 가로 화면 소품 '${p.k}' 이 ${p.h}px (최소 48px)`);
    if (p.ground && st.ground && !p.water) { // 물에 뜨는 것은 바닥선이 아니라 물 안
      const feet = p.y + p.h * 0.88, line = S.y + (S.h * st.ground.pct) / 100;
      if (Math.abs(feet - line) > 3) rep.fail(`${at} ground 소품 '${p.k}' 발이 바닥선에서 ${Math.round(feet - line)}px 떨어져 있어요`);
    }
  }
  if (st.tray && st.choices.length) {
    const T = st.tray, top = Math.min(...st.choices.map((c) => c.y)), bot = Math.max(...st.choices.map((c) => c.y + c.h));
    const left = Math.min(...st.choices.map((c) => c.x)), right = Math.max(...st.choices.map((c) => c.x + c.w));
    if (bot > vp.height + 1 || right > vp.width + 1) rep.fail(`${at} 보기 카드가 화면 밖으로 잘려요`);
    const cy = (top + bot) / 2 - (T.y + T.h / 2), cx = (left + right) / 2 - (T.x + T.w / 2);
    if (Math.abs(cy) > T.h * 0.12 || Math.abs(cx) > T.w * 0.12) rep.fail(`${at} 보기 카드가 남은 공간 가운데에 있지 않아요 (가로 ${Math.round(cx)}px, 세로 ${Math.round(cy)}px 치우침)`);
    const cw = Math.min(...st.choices.map((c) => c.w));
    if (cw < 64) rep.fail(`${at} 보기 카드가 ${cw}px (최소 64)`);
    return { u: Math.round(u), card: cw };
  }
  return { u: Math.round(u) };
}

// 글자 찾기: 떠다니는 것 96px 안팎(최소 90), 팻말·주인공·서로와 겹치지 않고 화면 안. 길 긋기: 길 폭 88px 이상, 길이 화면 안, 구석 주인공과 안 겹침.
export function newTypes(sc) {
  const out = [], vw = innerWidth, vh = innerHeight, R = (e) => e.getBoundingClientRect();
  const over = (a, b, m = 6) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > m && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > m;
  const host = document.querySelector('.stage-host');
  const h = host && !host.hidden ? R(host) : null;
  if (sc.type === 'letter') {
    const list = [...document.querySelectorAll('.letter-float')];
    const sign = document.querySelector('.letter-sign');
    if (list.length !== 3 || !sign) return ['풍선 3개와 팻말이 있어야 해요'];
    const boxes = list.map((e) => { const r = R(e); return { left: r.left, top: r.top, right: r.left + e.offsetWidth, bottom: r.top + e.offsetHeight, w: e.offsetWidth }; });
    const others = [['팻말', R(sign)], ...(h ? [['주인공', h]] : []), ...(window.__QA.stage()?.props || []).map((p) => [`소품 '${p.k}'`, { left: p.body.x, top: p.body.y, right: p.body.x + p.body.w, bottom: p.body.y + p.body.h }])];
    boxes.forEach((b, i) => {
      if (b.w < 90) out.push(`떠다니는 글자가 ${b.w}px (96px 안팎)`);
      if (b.left < -1 || b.right > vw + 1 || b.top < -1 || b.bottom > vh + 1) out.push('떠다니는 글자가 화면 밖이에요');
      for (const [name, o] of others) if (over(b, o)) out.push(`떠다니는 글자가 ${name}와 겹쳐요`);
      for (let j = i + 1; j < boxes.length; j++) if (over(b, boxes[j], 2)) out.push('떠다니는 글자끼리 겹쳐요');
    });
    if (h && over(R(sign), h, 14)) out.push('팻말이 주인공과 겹쳐요');
    return out;
  }
  if (sc.type === 'write') {
    const wr = window.__QA.scene()?.write;
    if (!wr) return ['글자가 없어요'];
    if (wr.width < 52) out.push(`길 폭 ${wr.width}px (52 이상)`);
    const r = wr.width / 2, pts = wr.lines.flat();
    if (pts.some(([x, y]) => x - r < -1 || x + r > vw + 1 || y - r < -1 || y + r > vh + 1)) out.push('글자가 화면 밖으로 나가요');
    const bars = [...document.querySelectorAll('.bar .btn, .bar .stat, .bar .dots')].filter((e) => !e.closest('[hidden]') && R(e).width).map(R);
    if (pts.some(([x, y]) => bars.some((c) => over({ left: x - r, right: x + r, top: y - r, bottom: y + r }, c)))) out.push('글자가 위쪽 띠와 겹쳐요');
    const things = [['주인공', h], ['팻말', R(document.querySelector('.write-sign'))],
      ...(window.__QA.stage()?.props || []).filter((p) => p.k !== sc.mover).map((p) => [`소품 '${p.k}'`, { left: p.body.x, top: p.body.y, right: p.body.x + p.body.w, bottom: p.body.y + p.body.h }])];
    for (const [name, o] of things) if (o && pts.some(([x, y]) => Math.hypot(Math.max(o.left + 8 - x, 0, x - o.right + 8), Math.max(o.top + 8 - y, 0, y - o.bottom + 8)) < r - 4)) out.push(`글자가 ${name}와 겹쳐요`);
    return out;
  }
  const t = window.__QA.scene()?.trace;
  if (!t) return ['길이 없어요'];
  if (t.width < 88) out.push(`길 폭 ${t.width}px (88 이상)`);
  const half = t.width / 2;
  if (t.pts.some(([x, y]) => x - half < -1 || x + half > vw + 1 || y - half < -1 || y + half > vh + 1)) out.push('길이 화면 밖으로 나가요');
  const chips = [...document.querySelectorAll('.bar .btn, .bar .stat, .bar .dots')].filter((e) => !e.closest('[hidden]') && R(e).width).map(R);
  if (t.pts.some(([x, y]) => chips.some((c) => over({ left: x - half, right: x + half, top: y - half, bottom: y + half }, c)))) out.push('길이 위쪽 띠와 겹쳐요');
  if (h && t.pts.some(([x, y]) => Math.hypot(Math.max(h.left + h.width * 0.15 - x, 0, x - h.right + h.width * 0.15), Math.max(h.top + h.height * 0.15 - y, 0, y - h.bottom + h.height * 0.15)) < half - 8)) out.push('길이 주인공과 겹쳐요');
  return out;
}

// '다음'·말하기 버튼: 늘 같은 자리(화면 가로 가운데 ±5%, 아래 30% 안. 폰 가로는 오른쪽 칸), 소품·주인공과 안 겹침
async function goButton(page, vp, seen) {
  await page.waitForFunction(() => document.querySelector('.next-btn, .say-tap'), null, { timeout: 15000 });
  await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 2000, polling: 50 }).catch(() => {});
  const q = await page.evaluate(() => {
    const e = document.querySelector('.next-btn, .say-tap'), st = window.__QA.stage();
    if (!e || !st) return null;
    // 누르는 동안의 흔들림·커짐을 빼고 자리(layout)를 재요
    const r = e.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: e.offsetWidth, h: e.offsetHeight,
      things: st.props.map((p) => [`소품 '${p.k}'`, p.body]).concat(st.host ? [['구석 안내 캐릭터', st.host]] : []) };
  });
  if (!q) return ['버튼을 읽는 사이 화면이 넘어갔어요'];
  const out = [];
  const phoneLand = vp.width > vp.height && vp.height <= 500;
  if (phoneLand) {
    if (q.cx < vp.width * 0.7) out.push(`버튼 가운데 x=${Math.round(q.cx)} (폰 가로는 오른쪽 칸)`);
  } else {
    if (Math.abs(q.cx - vp.width / 2) > vp.width * 0.05) out.push(`버튼이 가로 가운데가 아니에요 (x=${Math.round(q.cx)}, 화면 가운데 ${vp.width / 2})`);
    if (q.cy < vp.height * 0.7) out.push(`버튼이 아래 30% 밖이에요 (y=${Math.round(q.cy)} / ${vp.height})`);
  }
  seen.at ||= [q.cx, q.cy];
  if (Math.hypot(q.cx - seen.at[0], q.cy - seen.at[1]) > 4) out.push(`버튼 자리가 장면마다 달라요 (${Math.round(q.cx)},${Math.round(q.cy)} ↔ ${seen.at.map(Math.round).join(',')})`);
  // 둥근 버튼: 상자 안쪽 6px 을 겹침으로 봐요
  const b = { l: q.cx - q.w / 2 + 6, r: q.cx + q.w / 2 - 6, t: q.cy - q.h / 2 + 6, b: q.cy + q.h / 2 - 6 };
  for (const [name, o] of q.things) {
    const ix = Math.min(b.r, o.x + o.w) - Math.max(b.l, o.x), iy = Math.min(b.b, o.y + o.h) - Math.max(b.t, o.y);
    if (ix > 4 && iy > 4) out.push(`${name} 이 버튼과 겹쳐요 (${Math.round(ix)}x${Math.round(iy)}px)`);
  }
  return out;
}

// part = [i, n]: 무거운 묶음(기기·검사 단위)을 n 개로 나눠 i 번째만. 1..n 을 다 돌리면 전체와 같아요.
export default async function run({ browser, url, sink, part }) {
  let unit = 0;
  const mine = () => !part || unit++ % part[1] === part[0] - 1;
  const rep = new Report(part ? `무대 배치 (${part[0]}/${part[1]})` : '무대 배치');
  const { data, ctx: c0 } = await collect(browser, url, { sink });
  await c0.close();
  if (data.source !== 'content') { rep.fail('next/content 가 없어 무대 배치를 볼 수 없어요'); return rep; }
  const pick = firstWith(data, (s) => s.type === 'pick');
  const ground = firstWith(data, (s) => (s.props || []).some((p) => p.ground));
  const hostProp = firstWith(data, (s) => (s.props || []).some((p) => p.pic === 'host'));
  const noHost = firstWith(data, (s) => s.type !== 'say' && !s.hostHidden && !(s.props || []).some((p) => p.pic === 'host' || p.pic === 'bus-full'));
  const story = firstWith(data, (s) => s.type === 'story' && (s.props || []).some((p) => p.tap));

  // 기기 4가지 × 듣고 고르기 장면
  if (!pick) rep.warn('듣고 고르기 장면이 없어 보기 칸 배치를 못 봤어요');
  const sizes = [];
  for (const [dev, vp] of mine() ? Object.entries(DEV) : []) {
    const target = pick || ground;
    if (!target) break;
    const { ctx, page } = await newApp(browser, url, { viewport: vp, sink });
    try {
      await enter(page, target.id, target.i, target.sc.type === 'pick' ? ['ask'] : ['next', 'ask', 'tapsay', 'listen']);
      const st = await page.evaluate(() => window.__QA.stage());
      const r = judgeLayout(dev, vp, st, target.sc, rep);
      sizes.push(`${dev} 무대 ${st.stage.w}x${st.stage.h}(${Math.round((st.stage.h / vp.height) * 100)}%) 소품 단위 ${r.u}px${r.card ? ` 보기 ${r.card}px` : ''}`);
      if (ground && ground !== target) {
        await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: ground.id, scene: ground.i });
        await page.waitForFunction((i) => window.__QA.scene()?.index === i && window.__QA.scene()?.phase !== 'render', ground.i);
        await sleep(400);
        judgeLayout(dev, vp, await page.evaluate(() => window.__QA.stage()), ground.sc, rep);
      }
    } catch (e) { rep.fail(`[${dev}] 무대를 열지 못했어요: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  if (sizes.length) rep.info(sizes.join(' · '));
  const u = sizes.map((x) => Number(/단위 (\d+)px/.exec(x)?.[1] || 0));
  if (u.length === 4 && !(u[2] > u[0] && u[3] > u[1])) rep.fail(`아이패드 소품이 아이폰보다 크지 않아요 (단위 ${u.join('/')}px) — 큰 화면에선 비례해 커져야 해요`);

  // 세기(T-021): 5개 이하는 한 줄, 타일 없이 바닥 위 / 개수 고르기 카드: n 5 이하는 숫자 1~5 차례대로, 6 이상은 3장
  const countTap = firstWith(data, (s) => s.type === 'count' && s.n <= 5);
  const five = (s) => s.type === 'count' && Array.isArray(s.choices) && s.n <= 5;
  const numScenes = [firstWith(data, five), firstWith(data, (s) => five(s) && s.from != null), firstWith(data, (s) => s.type === 'count' && Array.isArray(s.choices) && s.n > 5)].filter(Boolean);
  for (const c of mine() ? [countTap].filter(Boolean) : []) {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      await enter(page, c.id, c.i, ['ask']);
      const st = await page.evaluate(() => window.__QA.stage());
      const at = `${c.id} 장면${c.i + 1}(세기 ${c.sc.n}개)`;
      if (st.count.length !== Math.max(c.sc.n, c.sc.from || 0)) rep.fail(`${at}: 무대에 세기 물건이 ${st.count.length}개 (기대 ${Math.max(c.sc.n, c.sc.from || 0)})`);
      const ys = st.count.map((r) => r.y);
      const rows = st.countLayout?.rows || 1;
      // 5개 이하는 한 줄. 빈 바닥 구간이 좁아 자리가 없으면 두 줄·작게(T-024)도 괜찮아요.
      if (c.sc.n <= 5 && rows === 1 && Math.max(...ys) - Math.min(...ys) > 2) rep.fail(`${at}: 한 줄이라면서 높이가 달라요`);
      const line = st.stage.y + (st.stage.h * (st.ground?.pct || 84)) / 100;
      const feet = st.count.map((r) => r.y + r.h * 0.88);
      const front = !FLOATING.test(c.sc.pic) && (rows > 1 || !!st.countLayout?.front); // 땅 두 줄·앞줄 한 줄은 바닥선 아래(무대 안)까지
      if (Math.max(...feet) < line - 4 || (!front && Math.max(...feet) > line + 4)) rep.fail(`${at}: 세기 물건이 바닥선 위에 서 있지 않아요 (발 ${feet.map(Math.round).join('/')} vs 바닥 ${Math.round(line)})`);
      if (rows > 1 && c.sc.n <= 5) rep.info(`${at}: 빈 바닥이 좁아 ${rows}줄·${st.countLayout.cs}px 로 놓음`);
      const tile = await page.evaluate(() => [...document.querySelectorAll('.count-item')].some((e) => { const cs = getComputedStyle(e); return cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || cs.boxShadow !== 'none'; }));
      if (tile) rep.fail(`${at}: 세기 물건에 타일(배경·그림자 칸)이 있어요`);
    } catch (e) { rep.fail(`${c.id} 세기 확인 중 멈춤: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  // 숫자 카드: 화면 4크기에서 순서·장수·64px·겹침·화면 안, 누를 곳은 한 묶음
  for (const [dev, vp] of mine() ? [['아이폰 세로', IPHONE], ['아이폰 가로', IPHONE_LAND], ['아이패드 가로', { width: 1366, height: 1024 }], ['PC', { width: 1440, height: 810 }]] : []) {
    const { ctx, page } = await newApp(browser, url, { viewport: vp, sink });
    try {
      for (const [k, c] of numScenes.entries()) {
        const at = `[${dev}] ${c.id} 장면${c.i + 1}(개수 고르기 ${c.sc.n})`;
        if (k === 0) await enter(page, c.id, c.i, ['ask']);
        else {
          await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
          await page.waitForFunction((i) => { const s = window.__QA.scene(); return s && s.index === i && s.phase === 'ask'; }, c.i, { timeout: 15000 });
        }
        await sleep(700);
        const d = await page.evaluate(() => [...document.querySelectorAll('.choice')].map((e) => { const r = e.getBoundingClientRect(); return { id: e.dataset.tap, text: e.textContent, group: e.dataset.group || null, x: r.x, y: r.y, w: e.offsetWidth, h: e.offsetHeight, out: r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 }; }));
        const want = c.sc.n <= 5 ? '1,2,3,4,5' : c.sc.choices.slice().sort((a, b) => a - b).join();
        const got = d.map((x) => x.text);
        if ((c.sc.n <= 5 ? got.join() : got.map(Number).sort((a, b) => a - b).join()) !== want) rep.fail(`${at}: 숫자 카드가 ${got.join()} (기대 ${want}${c.sc.n <= 5 ? ' 차례대로' : ''})`);
        if (d.some((x) => x.id !== 'num:' + x.text)) rep.fail(`${at}: 카드 글자와 누를 곳 id 가 달라요`);
        if (c.sc.n <= 5 && d.some((x) => x.group !== 'num')) rep.fail(`${at}: 다섯 장이 한 묶음(group)이 아니에요`);
        if (d.some((x) => x.w < 64 || x.h < 64)) rep.fail(`${at}: 숫자 카드가 ${Math.min(...d.map((x) => x.w))}px (최소 64)`);
        if (d.some((x) => x.out)) rep.fail(`${at}: 숫자 카드가 화면 밖으로 잘려요`);
        if (d.some((A, i) => d.some((B, j) => j > i && Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x) > 1 && Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y) > 1))) rep.fail(`${at}: 숫자 카드끼리 겹쳐요`);
        if (vp === IPHONE && new Set(d.map((x) => Math.round(x.y / 10))).size > 1) rep.fail(`${at}: 아이폰 세로에서 숫자 카드가 한 줄이 아니에요`);
        if (k === 0) rep.info(`숫자 카드 ${dev}: ${d.length}장 ${d[0].w}px`);
      }
    } catch (e) { rep.fail(`[${dev}] 숫자 카드 확인 중 멈춤: ${e.message.split('\n')[0]}`); }
    await ctx.close();
  }
  if (countTap && !part) rep.info('세기 물건: 타일 없이 바닥선 위, 빈 구간에 한 줄(좁으면 두 줄)');

  // T-024 세기 물건 ↔ 소품·주인공 겹침: 세기 장면 전부, 아이폰 세로·가로 (세기 물건이 다른 그림 위에 놓이면 "몇 개"를 헷갈려요)
  {
    const counts = [];
    for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) {
      (data.levels[id]?.scenes || []).forEach((sc, i) => { if (sc.type === 'count') counts.push({ id, i, sc }); });
    }
    const fmt = [];
    let decorOk = false;
    {
      const { ctx, page } = await newApp(browser, url, { sink });
      decorOk = await page.evaluate(() => window.__QA.decorOffSupported());
      await ctx.close();
      if (!decorOk && counts.length) rep.warn('art 에 세기용 배경 끄기(scene(bgId,{decor:false}) 또는 sceneDecor(bgId,false))가 없어요 — 세기 장면 하늘의 별·구름이 셀 물건과 헷갈릴 수 있어요 (아트에게)');
    }
    for (const [dev, vp] of [['아이폰 세로', IPHONE], ['아이폰 가로', IPHONE_LAND], ['아이패드 세로', DEV['아이패드 세로']], ['아이패드 가로', { width: 1366, height: 1024 }], ['PC', { width: 1440, height: 810 }]].filter(mine)) {
      const { ctx, page } = await newApp(browser, url, { viewport: vp, sink });
      let bad = 0;
      try {
        await page.evaluate(() => window.__QA.fakeMic('voice'));
        await page.click('[data-tap=start]');
        await page.waitForFunction(() => window.__QA.screen() === 'home');
        for (const c of counts) {
          const at = `[${dev}] ${c.id} 장면${c.i + 1}(세기 ${c.sc.n}개)`;
          try {
            await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
            await page.waitForFunction((i) => { const s = window.__QA.scene(); return s && s.index === i && s.phase === 'ask'; }, c.i, { timeout: 15000 });
            await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 3000, polling: 50 }).catch(() => {});
            const st = await page.evaluate(() => window.__QA.stage());
            if (st.count.length !== Math.max(c.sc.n, c.sc.from || 0)) { rep.fail(`${at}: 세기 물건이 ${st.count.length}개 (기대 ${Math.max(c.sc.n, c.sc.from || 0)})`); bad++; continue; }
            // W1: 소품(주인공·로켓·상자)의 몸통이 세는 물건 상자의 절반보다 작으면 결과가 안 보여요
            for (const p of st.props) if (st.countLayout && Math.max(p.body.w, p.body.h) < st.countLayout.cs * 0.5) { rep.fail(`${at}: 소품 '${p.k}' 몸통 ${p.body.w}x${p.body.h}px 이 세는 물건(${st.countLayout.cs}px)의 절반보다 작아요`); bad++; }
            const S = st.stage;
            const hits = [];
            const inset = (r) => ({ x: r.x + r.w * 0.1, y: r.y + r.h * 0.1, w: r.w * 0.8, h: r.h * 0.8 });
            const ov = (A, B) => Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x) > 4 && Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y) > 4;
            const obstacles = st.props.filter((p) => p.pic !== undefined).map((p) => ({ name: p.pic === 'host' ? '주인공' : `소품 '${p.k}'`, r: p.body }));
            if (st.host) obstacles.push({ name: '구석 안내 캐릭터', r: st.host });
            for (const it of st.count) for (const o of obstacles) if (ov(inset(it), o.r) && !hits.includes(o.name)) hits.push(o.name);
            if (hits.length) { rep.fail(`${at}: 세기 물건이 ${hits.join(', ')} 와 겹쳐요 (세기 줄 ${st.countLayout ? st.countLayout.rows + '줄 ' + st.countLayout.cs + 'px' : '?'})`); bad++; }
            if (st.count.some((r) => r.x < S.x - 1 || r.x + r.w > S.x + S.w + 1)) { rep.fail(`${at}: 세기 물건이 무대 밖으로 나가요`); bad++; }
            // T-033 세기 물건끼리 겹침 0 (상자 기준, 1px 여유) + 한 물건도 무대 밖으로 안 나감
            for (let x = 0; x < st.count.length; x++) for (let y = x + 1; y < st.count.length; y++) {
              const A = st.count[x], B = st.count[y];
              const ix = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), iy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
              if (ix > 1 && iy > 1) { rep.fail(`${at}: 세기 물건끼리 겹쳐요 (${x + 1}번 ↔ ${y + 1}번, ${Math.round(ix)}x${Math.round(iy)}px 겹침, 세기 줄 ${st.countLayout?.rows}줄 ${st.countLayout?.cs}px)`); bad++; x = 99; break; }
            }
            // T-038 세기 물건은 배경 건물·돔 위가 아니라 바닥선 위 빈 모래에만
            if (st.countLayout?.bgOver) { rep.fail(`${at}: 세기 물건이 배경의 서 있는 모양(건물·돔 등) 위에 얹혀요 (바닥선 ${st.countLayout.floorPx}px, 배경 모양 ${st.countLayout.bgShapes}개) - 아트가 건물을 낮추거나 바닥선을 내려야 해요`); bad++; }
            { const line = S.y + (S.h * (st.ground?.pct || 84)) / 100, feet = st.count.map((r) => r.y + r.h * 0.88);
              const front = !FLOATING.test(c.sc.pic || '') && ((st.countLayout?.rows || 1) > 1 || !!st.countLayout?.front);
              if (Math.max(...feet) < line - 4 || (!front && Math.max(...feet) > line + 4) || st.count.some((r) => r.y + r.h > S.y + S.h + 1)) { rep.fail(`${at}: 세기 물건 발이 바닥선에 있지 않아요 (발 ${Math.round(Math.max(...feet))} vs 바닥 ${Math.round(line)})`); bad++; } }
            { // 세기 물건이 바닥선 위 (하늘에 뜸 금지): 최대 두 줄, 뒷줄 발도 바닥선에서 물건 한 칸 반 안
              const line = S.y + (S.h * (st.ground?.pct || 84)) / 100, cs0 = st.countLayout?.cs || 64, feet = st.count.map((r) => r.y + r.h * 0.88);
              if ((st.countLayout?.rows || 1) > 2 || Math.min(...feet) < line - cs0 * 1.6) { rep.fail(`${at}: 세기 물건이 바닥선 위에 있지 않고 하늘에 떠요 (${st.countLayout?.rows}줄, 맨 뒷줄 발 ${Math.round(Math.min(...feet))} vs 바닥 ${Math.round(line)}, 물건 ${cs0}px) - 땅 위 한 줄(최대 두 줄)이어야 해요`); bad++; } }
            if (!FLOATING.test(c.sc.pic || '')) { // R7: 걷는 동물·음식은 두 줄이어도 하늘에 뜨면 안 돼요(뒷줄 발이 바닥선에서 상자 30% 넘게 위면 실패)
              const line = S.y + (S.h * (st.ground?.pct || 84)) / 100, cs0 = st.countLayout?.cs || 64, up = line - Math.min(...st.count.map((r) => r.y + r.h * 0.88));
              if (up > cs0 * 0.3) { rep.fail(`${at}: '${c.sc.pic}' 뒷줄이 바닥선보다 ${Math.round(up)}px 위에 떠요 (한도 ${Math.round(cs0 * 0.3)}px) - 걷는 동물·음식은 땅 영역에 놓아야 해요`); bad++; } }
            { // AK: 땅 위 한 줄(상자 64px 이상)이 들어가는데 두 줄로 놓아 윗줄이 하늘에 뜨면 실패. 윗줄 바닥이 바닥선보다 상자 높이의 0.6배 넘게 위면 "뜬 것".
              const L = st.countLayout, line = S.y + (S.h * (st.ground?.pct || 84)) / 100, cs0 = L?.cs || 64;
              const upperBottom = Math.min(...st.count.map((r) => r.y + r.h)), above = line - upperBottom;
              if (L && L.oneRowCs === undefined) { rep.fail(`${at}: 엔진이 live.count.oneRowCs(한 줄로 놓을 수 있는 상자 크기)를 알리지 않아요`); bad++; }
              else if (L && L.rows > 1 && L.oneRowCs >= 64 && above > cs0 * 0.6) { rep.fail(`${at}: 땅 위 한 줄(${L.oneRowCs}px)이 들어가는데 ${L.rows}줄로 놓아 윗줄이 하늘에 떠요 (윗줄 바닥이 바닥선보다 ${Math.round(above)}px 위, 상자 ${cs0}px 의 0.6배=${Math.round(cs0 * 0.6)}px 한도)`); bad++; }
              else if (L && L.rows > 1) rep.info(`${at}: 소품 때문에 한 줄 자리가 없어 ${L.rows}줄/${cs0}px (윗줄이 바닥선보다 ${Math.round(above)}px 위) - 소품을 옮기면 한 줄이 돼요`); }
            if (st.countLayout?.squeezed) rep.warn(`${at}: 소품을 피할 빈 바닥이 64px 도 안 돼 무대 전체 폭에 놓았어요 (소품 줄이기·빼기 필요, 작가에게)`);
            // T-032 세는 그림과 같은 그림이 소품으로 따로 있으면 안 됨 + 배경의 큰 장식(별 등)도 빼야 함
            if (st.props.some((p) => p.pic === c.sc.pic)) { rep.fail(`${at}: 세는 그림 '${c.sc.pic}' 과 같은 그림이 무대 소품에 또 있어요 (아이가 같이 세요)`); bad++; }
            if (c.sc.pic && decorOk && !st.decorOff) { rep.fail(`${at}: 세기 장면 배경에 큰 장식이 그대로 있어요 (scene(bg,{decor:false}) 를 안 썼어요)`); bad++; }
            if (st.count.some((r) => r.w < 63.5)) { rep.fail(`${at}: 세기 물건이 64px 보다 작아요 (${Math.min(...st.count.map((r) => r.w))}px)`); bad++; }
            if (st.countLayout) fmt.push(`${dev} ${c.id}#${c.i + 1}:${st.countLayout.rows}줄/${st.countLayout.cs}px`);
          } catch (e) { rep.fail(`${at}: 확인 중 멈춤 ${e.message.split('\n')[0]}`); bad++; }
        }
      } catch (e) { rep.fail(`[${dev}] 세기 겹침 검사가 멈췄어요: ${e.message.split('\n')[0]}`); }
      await ctx.close();
      if (!bad) rep.info(`세기 물건끼리·소품·주인공 겹침 0, 세는 그림 중복 없음${decorOk ? ', 배경 장식 끔' : ''} (${dev}, 세기 장면 ${counts.length}곳)`);
    }
  }

  // R7(Q2): 버스에 탄 친구는 네모 바탕·자르기 없이, 버스 그림과 같은 부모 안에서 그림보다 뒤 층
  {
    const c = firstWith(data, (s, lv) => lv.id === 'ko-1-1' && s.type === 'story' && lv.scenes.indexOf(s) >= 3) || { id: 'ko-1-1', i: 3 };
    if (mine()) {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      await enter(page, c.id, c.i, ['next', 'ask', 'tapsay', 'listen', 'praise', 'narrate']);
      const r = await page.evaluate(() => [...document.querySelectorAll('.stage .rider')].map((e) => {
        const cs = getComputedStyle(e), layer = e.parentElement, art = layer.parentElement.querySelector(':scope > svg');
        const boxed = cs.backgroundImage !== 'none' || cs.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(cs.borderTopWidth) > 0 || cs.overflow === 'hidden';
        return { id: e.dataset.rider, boxed, behind: !!art && Number(getComputedStyle(art).zIndex) > Number(getComputedStyle(layer).zIndex) };
      }));
      if (!r.length) rep.warn(`${c.id} 장면${c.i + 1}: 버스에 탄 친구가 없어 뒤 층 검사를 못 했어요`);
      else if (r.some((x) => x.boxed)) rep.fail(`버스에 탄 친구에 네모 바탕·테두리·자르기가 있어요 (${r.filter((x) => x.boxed).map((x) => x.id).join(', ')})`);
      else if (r.some((x) => !x.behind)) rep.fail('버스에 탄 친구가 버스 그림보다 뒤 층(같은 부모)이 아니에요 - BUS 글자를 덮을 수 있어요');
      else rep.info(`버스에 탄 친구 ${r.length}명: 바탕 없음, 버스 그림 뒤 층 (${c.id} 장면${c.i + 1})`);
    } catch (e) { rep.fail('버스 탄 친구 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
    }
  }

  // T-038 다 센 뒤 숫자 배지가 공중에 남지 않음: 세기 장면 하나를 풀고 연출이 끝난 뒤 보이는 배지 0
  {
    const c = firstWith(data, (s) => s.type === 'count' && Array.isArray(s.choices));
    if (c && mine()) {
      const { ctx, page } = await newApp(browser, url, { sink });
      try {
        await enter(page, c.id, c.i, ['ask']);
        const items = await page.$$('.count-item');
        for (const it of items) { await it.click({ force: true }).catch(() => {}); await sleep(250); }
        const ans = await page.$(`[data-tap="num:${c.sc.n}"]`);
        if (ans) {
          await ans.click({ force: true });
          await page.waitForFunction(() => { const s = window.__QA.scene(); return !s || s.phase !== 'ask'; }, null, { timeout: 5000 }).catch(() => {});
          await sleep(1500);
          const left = await page.evaluate(() => [...document.querySelectorAll('.count-item .badge')].filter((e) => { const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && Number(cs.opacity) > 0.05; }).length);
          if (left) rep.fail(`${c.id} 장면${c.i + 1}: 다 센 뒤에도 숫자 배지 ${left}개가 화면에 남아 있어요`);
          else rep.info(`다 센 뒤 숫자 배지 남음 0 (${c.id} 장면${c.i + 1})`);
        } else rep.warn(`${c.id} 장면${c.i + 1}: 숫자 보기 카드를 못 찾아 배지 검사를 건너뛰었어요`);
      } catch (e) { rep.warn(`배지 남음 검사가 멈췄어요: ${e.message.split('\n')[0]}`); }
      await ctx.close();
    }
  }

  // T-033 소품이 무대 밖으로 잘림 0: 모든 장면, 아이폰 세로·가로, 아이패드 세로 (눈에 보이는 몸통이 무대 안에 있어야 해요; 엔진이 x 를 자동 보정하고 못 하면 실패)
  {
    const scenes = [];
    for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) (data.levels[id]?.scenes || []).forEach((sc, i) => scenes.push({ id, i, sc }));
    let shifted = 0;
    await Promise.all([['아이폰 세로', IPHONE], ['아이폰 가로', IPHONE_LAND], ['아이패드 세로', { width: 1024, height: 1366 }], ['아이패드 가로', { width: 1366, height: 1024 }], ['PC', { width: 1440, height: 810 }]].filter(mine).map(async ([dev, vp]) => {
      const { ctx, page } = await newApp(browser, url, { viewport: vp, sink });
      let bad = 0;
      const seen = {};
      try {
        await page.evaluate(() => window.__QA.fakeMic('denied')); // 말하기 장면이 저절로 끝나 화면이 넘어가지 않게(누르기 방식)
        await page.click('[data-tap=start]');
        await page.waitForFunction(() => window.__QA.screen() === 'home');
        for (const c of scenes) {
          const at = `[${dev}] ${c.id} 장면${c.i + 1}`;
          await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
          await page.waitForFunction((i) => { const s = window.__QA.scene(); return s && s.index === i && s.ready; }, c.i, { timeout: 15000 });
          const st = await page.evaluate(() => window.__QA.stage());
          if (!st) { rep.fail(`${at}: 무대를 읽는 사이 화면이 넘어갔어요`); bad++; continue; }
          const S = st.stage;
          // 배경이 화면 네 귀퉁이·가장자리까지, 소품은 위쪽 띠·보기 카드와 안 겹침
          await page.waitForFunction(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length === 0, null, { timeout: 2000, polling: 50 }).catch(() => {});
          for (const m of await page.evaluate(fullScreen)) { rep.fail(`${at}: ${m}`); bad++; }
          for (const p of st.props) {
            const v = p.vis;
            const cut = [];
            if (v.x < S.x - 2) cut.push(`왼쪽 ${S.x - v.x}px`);
            if (v.x + v.w > S.x + S.w + 2) cut.push(`오른쪽 ${v.x + v.w - S.x - S.w}px`);
            if (v.y < S.y - 2) cut.push(`위 ${S.y - v.y}px`);
            if (v.y + v.h > S.y + S.h + 2) cut.push(`아래 ${v.y + v.h - S.y - S.h}px`);
            if (cut.length) { rep.fail(`${at}: 소품 '${p.k}' 이 무대 밖으로 잘려요 (${cut.join(', ')}) — 자동 보정으로도 안 들어와요 (무대 폭 ${S.w}px 보다 크거나 y 가 가장자리)`); bad++; }
            if (p.shift) shifted++;
          }
          // 폰 세로의 이야기·말하기: 탈것이 주인공을 25% 넘게 가리지 않게(소품 순서 = 그리는 순서, host-front 는 주인공이 앞)
          if (vp.width < 500 && vp.height > vp.width && ['story', 'say', undefined].includes(c.sc.type)) {
            const i = st.props.findIndex((p) => p.pic === 'host'), me = st.props[i];
            if (me && !me.front) {
              const a = me.body;
              const cover = st.props.slice(i + 1).filter((p) => /^(bus|truck|car|train|firetruck|boat|airplane|rocket|ambulance)(-|$)/.test(p.pic))
                .reduce((sum, { body: o }) => sum + Math.max(0, Math.min(a.x + a.w, o.x + o.w) - Math.max(a.x, o.x)) * Math.max(0, Math.min(a.y + a.h, o.y + o.h) - Math.max(a.y, o.y)), 0) / (a.w * a.h || 1);
              if (cover > 0.25) { rep.fail(`${at}: 탈것이 주인공을 ${Math.round(cover * 100)}% 가려요 (25% 이하)`); bad++; }
            }
          }
          if (['letter', 'trace', 'write'].includes(c.sc.type)) for (const m of await page.evaluate(newTypes, c.sc)) { rep.fail(`${at}: ${m}`); bad++; }
          if (!['find', 'sort', 'count', 'pick', 'spell', 'letter', 'trace', 'write'].includes(c.sc.type)) for (const m of await goButton(page, vp, seen)) { rep.fail(`${at}: ${m}`); bad++; }
        }
      } catch (e) { rep.fail(`[${dev}] 소품 잘림 검사가 멈췄어요: ${e.message.split('\n')[0]}`); }
      await ctx.close();
      if (!bad && seen.at) rep.info(`다음·말하기 버튼 늘 (${seen.at.map(Math.round).join(',')}), 소품과 겹침 0 (${dev})`);
      if (!bad) rep.info(`배경이 화면 전체, 띠와 겹침 0, 소품이 무대 밖으로 잘리는 곳 0 (${dev}, 장면 ${scenes.length}곳)`);
    }));
    if (!part) rep.info(`엔진이 x 를 무대 안으로 자동 보정한 소품 ${shifted}개 (5기기 합)`);
  }

  // T-033 빠른 연타(0.15초 간격)도 눌린 만큼 모두 세고, 번호를 차례로 부르고, 번호표가 맨 앞에 보임
  {
    const c = firstWith(data, (s) => s.type === 'count' && !s.choices && s.n >= 3);
    if (!mine()) { /* 다른 몫 */ }
    else if (!c) rep.warn('눌러서 세는 장면(n≥3)이 없어 빠른 연타 검사를 못 했어요');
    else {
      const { ctx, page } = await newApp(browser, url, { sink, query: { fast: '1' } });
      const at = `${c.id} 장면${c.i + 1}(세기 ${c.sc.n}개)`;
      try {
        await page.evaluate(() => window.__QA.fakeSpeech(250)); // 번호 하나 말하는 데 0.25초
        await page.click('[data-tap=start]');
        await page.waitForFunction(() => window.__QA.screen() === 'home');
        await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
        await page.waitForFunction((i) => { const s = window.__QA.scene(); return s?.index === i && s.phase === 'ask'; }, c.i, { timeout: 20000 });
        await page.evaluate(() => window.__QA.clearLog());
        const ts = await page.evaluate(() => window.__QA.targets().filter((t) => t.group === 'count').sort((a, b) => Number(a.id.split(':')[1]) - Number(b.id.split(':')[1])));
        for (const t of ts) { await page.mouse.click(t.cx, t.cy); await sleep(150); }
        const got = await page.evaluate(() => window.__QA.scene().counted);
        if (got !== c.sc.n) rep.fail(`${at}: 0.15초 간격으로 ${c.sc.n}번 눌렀는데 ${got}개만 셌어요`);
        const st = await page.evaluate(() => window.__QA.stage());
        const hid = st.badges.filter((b) => !b.onTop);
        if (st.badges.length !== c.sc.n) rep.fail(`${at}: 번호표가 ${st.badges.length}개 (기대 ${c.sc.n})`);
        if (hid.length) rep.fail(`${at}: 번호표 ${hid.map((b) => b.text).join(', ')} 가 다른 그림 뒤에 가려졌어요`);
        const outside = st.badges.filter((b) => b.x < b.box.x - 4 || b.x + b.w > b.box.x + b.box.w + 4 || b.y + b.h > b.box.y + b.box.h + 4);
        if (outside.length) rep.fail(`${at}: 번호표가 물건 상자 밖으로 나가 다른 물건을 가려요 (${outside.map((b) => b.text).join(', ')})`);
        await page.waitForFunction(() => window.__QA.scene()?.phase === 'praise', null, { timeout: 8000 }).catch(() => {});
        const said = await page.evaluate(() => window.__QA.log().said.map((x) => x.text));
        const nums = await page.evaluate(() => { const c = window.__QA.content(); const L = c.lines?.ko || c.lines; return L?.numbers || null; });
        if (nums) {
          const seq = said.filter((t) => nums.includes(t));
          const want = nums.slice(0, c.sc.n);
          if (seq.slice(0, c.sc.n).join() !== want.join()) rep.fail(`${at}: 번호 부르기가 순서대로가 아니에요 (들린 것 ${seq.join('/')} — 기대 ${want.join('/')})`);
        }
        if (!rep.fails.some((m) => m.startsWith(at))) rep.info(`빠른 연타: 0.15초 간격 ${c.sc.n}번 모두 세고 번호 차례로 부름, 번호표 맨 앞 (${at})`);
      } catch (e) { rep.fail(`${at} 빠른 연타 검사가 멈췄어요: ${e.message.split('\n')[0]}`); }
      await ctx.close();
    }
  }

  // T-027 주인공이 무대에 있으면(소품 host, 탈것 안 bus-full, 장면 hostHidden) 구석 안내 캐릭터는 숨김 — 해당 장면 전부(아이폰 세로)
  if (mine()) {
    const HOST_ABOARD = ['bus-full'];
    const scenes = [];
    for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) {
      (data.levels[id]?.scenes || []).forEach((sc, i) => {
        if (sc.hostHidden || (sc.props || []).some((p) => p.pic === 'host' || HOST_ABOARD.includes(p.pic))) scenes.push({ id, i, sc });
      });
    }
    const { ctx, page } = await newApp(browser, url, { sink });
    let bad = 0;
    try {
      await page.evaluate(() => window.__QA.fakeMic('voice'));
      await page.click('[data-tap=start]');
      await page.waitForFunction(() => window.__QA.screen() === 'home');
      for (const c of scenes) {
        await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
        await page.waitForFunction((i) => { const s = window.__QA.scene(); return s && s.index === i && s.phase !== 'render' && s.phase !== 'intro'; }, c.i, { timeout: 15000 });
        const st = await page.evaluate(() => window.__QA.stage());
        if (st.host) { rep.fail(`${c.id} 장면${c.i + 1}: 주인공이 무대에 있는데(탈것 안 포함) 구석 안내 캐릭터도 보여요`); bad++; }
      }
    } catch (e) { rep.fail('주인공 숨김 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
    if (!bad) rep.info(`주인공이 무대에 있는 장면 ${scenes.length}곳 모두 구석 캐릭터 숨김`);
  }

  // 찾기·분류: 누를 곳 64px 이상 · 가려지지 않음 · 무대 안 · 분류의 물건·통끼리 겹침 0 (4기기, 콘텐츠 + 견본)
  for (const [set, d, query] of [['content', data, {}], ['sample', (await (async () => { const s = await collect(browser, url, { sample: true, sink }); await s.ctx.close(); return s.data; })()), { sample: '1' }]]) {
    const list = [];
    for (const w of d.worlds) for (const r of w.regions || []) for (const id of r.levels || []) (d.levels[id]?.scenes || []).forEach((sc, i) => { if (sc.type === 'find' || sc.type === 'sort') list.push({ id, i, sc }); });
    if (!list.length) { rep.info(`[${set}] 찾기·분류 장면이 아직 없어요`); continue; }
    await Promise.all(Object.entries(DEV).filter(mine).map(async ([dev, vp]) => {
      const { ctx, page } = await newApp(browser, url, { viewport: vp, sink, query });
      let bad = 0;
      try {
        await page.click('[data-tap=start]');
        await page.waitForFunction(() => window.__QA.screen() === 'home');
        for (const c of list) {
          const at = `[${dev}] ${c.id} 장면${c.i + 1}(${c.sc.type})`;
          try {
            await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
            await page.waitForFunction((i) => { const s = window.__QA.scene(); return s && s.index === i && s.ready && s.phase === 'ask'; }, c.i, { timeout: 15000 });
            await sleep(700); // 나타나는 움직임이 끝난 뒤
            const r = await page.evaluate(() => {
              const S = document.querySelector('.stage').getBoundingClientRect();
              const st = window.__QA.stage();
              return { covers: st.props.filter((p) => p.cover).map((p) => ({ k: p.k, w: p.vis.w })), top: Math.min(...st.props.map((p) => p.vis.y)), host: st.host,
                S: { x: S.left, y: S.top, w: S.width, h: S.height }, t: window.__QA.targets().filter((t) => /^(find|item|bin):/.test(t.id)).map((t) => ({ ...t, hit: document.elementFromPoint(t.cx, t.cy)?.closest('[data-tap]')?.dataset.tap || null })) };
            });
            if (c.sc.type === 'find') {
              // M2-R1: 숨은 곳 그림은 만 3세가 알아보고 누를 만큼 크게, 화면 위 빈 하늘은 절반 이하
              const min = dev === '아이폰 세로' ? 100 : 90;
              for (const x of r.covers) if (x.w < min) { rep.fail(`${at}: 숨은 곳 '${x.k}' 그림 폭이 ${x.w}px (최소 ${min})`); bad++; }
              // U5: 세로에서 맨 아래 그림 밑의 빈 바닥은 무대의 35% 이하
              if (vp.height > vp.width) {
                const low = await page.evaluate(() => { const s = window.__QA.stage(); return (s.stage.y + s.stage.h - Math.max(...s.props.map((p) => p.vis.y + p.vis.h))) / s.stage.h; });
                if (low > 0.35) { rep.fail(`${at}: 그림 아래 빈 바닥이 무대의 ${Math.round(low * 100)}% (35% 이하)`); bad++; }
              }
              const sky = (r.top - r.S.y) / r.S.h;
              if (sky > 0.5) { rep.fail(`${at}: 무대 위쪽 빈 하늘이 ${Math.round(sky * 100)}% (절반 이하여야 해요)`); bad++; }
            } else if (r.host) {
              const u = Math.max(64, Math.min(r.S.h * 0.3, r.S.w * 0.36));
              if (r.host.w < u * 0.6) { rep.fail(`${at}: 주인공이 ${r.host.w}px (다른 장면 ${Math.round(u)}px 의 60% 이상이어야 해요)`); bad++; }
            }
            // U2: 주인공은 통·물건과 겹치지 않고, 물건 그림은 가장 큰 통 그림보다 작아요
            if (c.sc.type === 'sort') {
              const q = await page.evaluate(() => window.__QA.stage());
              if (q.host) {
                const h = { x: q.host.x + q.host.w * 0.08, y: q.host.y + q.host.h * 0.08, w: q.host.w * 0.84, h: q.host.h * 0.84 };
                const hit = [...q.sort.bins, ...q.sort.items].some((o) => Math.min(h.x + h.w, o.x + o.w) - Math.max(h.x, o.x) > 3 && Math.min(h.y + h.h, o.y + o.h) - Math.max(h.y, o.y) > 3);
                if (hit) { rep.fail(`${at}: 주인공이 통·물건과 겹쳐요`); bad++; }
              }
              const bw = Math.max(...q.sort.bins.map((b) => b.w)), iw = Math.max(...q.sort.items.map((b) => b.w));
              if (iw >= bw) { rep.fail(`${at}: 물건 그림 폭 ${iw}px 가 가장 큰 통 ${bw}px 보다 작지 않아요`); bad++; }
            }
            // T4·T10: 크기 비율(s)과 물 영역
            {
              const q = await page.evaluate(() => {
                const st = window.__QA.stage();
                return { water: window.__QA.water(), props: st.props,
                  items: [...document.querySelectorAll('.sort-item')].map((e) => e.offsetWidth), bins: [...document.querySelectorAll('.sort-bin')].map((e) => e.offsetWidth) };
              });
              const sof = (k) => Number((c.sc.props || []).find((p) => String(p.k || p.pic) === k)?.s) || 1;
              const pairs = (list, label, minOf) => {
                for (const x of list) for (const y of list) {
                  const want = x.s / y.s;
                  if (want < 1.25) continue;
                  const got = x.size / y.size;
                  if (got < minOf(want)) { rep.fail(`${at}: ${label} 크기 비율이 안 보여요 ('${x.k}' s=${x.s} 는 '${y.k}' s=${y.s} 의 ${want.toFixed(2)}배인데 화면은 ${got.toFixed(2)}배)`); bad++; return; }
                }
              };
              if (c.sc.type === 'find') {
                pairs(q.props.filter((p) => p.pic !== 'host').map((p) => ({ k: p.k, s: sof(p.k), size: Math.max(p.body.w, p.body.h) })), '소품', (w) => w * 0.9);
                if (q.water) for (const p of q.props) {
                  const d = (c.sc.props || []).find((x) => String(x.k || x.pic) === p.k) || {};
                  if ((d.zone || (d.hideBehind === 'wave' || d.pic === 'boat' ? 'water' : null)) !== 'water') continue;
                  const foot = p.vis.y + p.vis.h - r.S.y;
                  if (foot > q.water.bottom + 6 || foot < q.water.top) { rep.fail(`${at}: 물 위의 '${p.k}' 아래끝이 ${Math.round(foot)}px (물 영역 ${q.water.top}~${q.water.bottom})`); bad++; }
                }
              } else {
                const items = c.sc.items.map((it, j) => ({ k: it.pic + j, s: Math.max(0.6, Math.min(1.6, Number(it.s) || 1)), size: q.items[j] }));
                pairs(items, '분류 물건', (w) => Math.min(1.6, w * 0.95));
                pairs(c.sc.bins.map((b, j) => ({ k: b.k, s: Number(b.s) || 1, size: q.bins[j] })), '분류 통', (w) => w * 0.9);
              }
            }
            // T15: 흔들리거나 반짝여도 가림 크기와 단서 높이(transform)는 그대로
            if (c.sc.type === 'find') {
              const moved = await page.evaluate(() => {
                const out = [];
                for (const el of document.querySelectorAll('.prop.hid')) {
                  const cover = el.querySelector(':scope > .cover'), peek = el.querySelector(':scope > .peek');
                  for (const a of el.getAnimations({ subtree: true })) if (!a.animationName) a.finish();
                  const read = () => [cover, peek].map((x) => getComputedStyle(x).transform).join('|');
                  const before = read();
                  el.classList.add('glow'); cover.classList.add('a-wiggle');
                  for (const a of el.getAnimations({ subtree: true })) if (a.animationName) { a.pause(); a.currentTime = 80; }
                  if (read() !== before) out.push(el.dataset.k);
                  el.classList.remove('glow'); cover.classList.remove('a-wiggle');
                }
                return out;
              });
              if (moved.length) { rep.fail(`${at}: 흔들림·반짝임이 가림·단서의 크기/자리를 덮어써요 (${moved.join(', ')})`); bad++; }
            }
            const want = c.sc.type === 'find' ? c.sc.targets.length : c.sc.items.length + c.sc.bins.length;
            if (r.t.length !== want) { rep.fail(`${at}: 누를 곳이 ${r.t.length}개 (기대 ${want})`); bad++; }
            for (const t of r.t) {
              if (t.w < 63.5 || t.h < 63.5) { rep.fail(`${at}: '${t.id}' 가 ${t.w}x${t.h}px (최소 64)`); bad++; }
              if (t.hit !== t.id) { rep.fail(`${at}: '${t.id}' 한가운데를 '${t.hit}' 가 덮고 있어요`); bad++; }
              if (t.x < r.S.x - 2 || t.y < r.S.y - 2 || t.x + t.w > r.S.x + r.S.w + 2 || t.y + t.h > r.S.y + r.S.h + 2) { rep.fail(`${at}: '${t.id}' 가 무대 밖으로 나가요 (${t.x},${t.y} ${t.w}x${t.h})`); bad++; }
            }
            if (c.sc.type === 'sort') for (let a = 0; a < r.t.length; a++) for (let b = a + 1; b < r.t.length; b++) {
              const A = r.t[a], B = r.t[b];
              const ix = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x), iy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y);
              if (ix > 1 && iy > 1) { rep.fail(`${at}: '${A.id}' 와 '${B.id}' 가 겹쳐요 (${Math.round(ix)}x${Math.round(iy)}px)`); bad++; }
            }
            // T8: 다 찾은 뒤 나온 친구는 옆 소품의 가림에도 20% 넘게 덮이지 않아요
            if (c.sc.type === 'find') {
              await page.evaluate(() => window.__QA.clearLog());
              for (const k of c.sc.targets) { await page.evaluate((k) => document.querySelector(`[data-tap="find:${k}"]`)?.click(), k); await sleep(60); }
              await page.waitForFunction(() => window.__QA.log().events.some((e) => e.ev === 'after-show'), null, { timeout: 10000 });
              const popped = await page.evaluate(() => window.__QA.log().events.find((e) => e.ev === 'after-show').popped);
              for (const p of popped) if (p.covered > 0.2) { rep.fail(`${at}: 나온 '${p.k}' 가 가림에 ${Math.round(p.covered * 100)}% 덮였어요 (20% 까지)`); bad++; }
            }
          } catch (e) { rep.fail(`${at}: 확인 중 멈춤 ${e.message.split('\n')[0]}`); bad++; }
        }
      } catch (e) { rep.fail(`[${dev}] 찾기·분류 검사가 멈췄어요: ${e.message.split('\n')[0]}`); }
      await ctx.close();
      if (!bad) rep.info(`[${set}] 찾기·분류 ${list.length}곳: 64px 이상·가려짐 0·무대 안·겹침 0 (${dev})`);
    }));
  }

  // M2-R3 정답 연출: 달리기(to: x)는 무대 폭 30% 이상, 말하기 뒤 기울기 0, 분류 뒤 선반 없음·통(고친 것) 30% 이상·버스 친구 4명까지·통 출발
  {
    const list = [];
    for (const w of data.worlds) for (const r of w.regions || []) for (const id of r.levels || []) (data.levels[id]?.scenes || []).forEach((sc, i) => {
      if (sc.type === 'sort' || (sc.type === 'say' && (typeof sc.onCorrect?.to === 'number' || (sc.onCorrect?.fx || sc.fx) === 'splash'))) list.push({ id, i, sc });
    });
    await Promise.all([['아이폰 세로', IPHONE], ['아이폰 가로', IPHONE_LAND]].filter(mine).map(async ([dev, vp]) => {
      // fast 2: 정답 연출 뒤 다음 장면으로 넘어가기 전에 잴 틈(약 0.7초)
      const { ctx, page } = await newApp(browser, url, { viewport: vp, sink, query: { fast: '2' } });
      let bad = 0;
      try {
        await page.evaluate(() => window.__QA.fakeMic('voice'));
        await page.click('[data-tap=start]');
        await page.waitForFunction(() => window.__QA.screen() === 'home');
        for (const c of list) {
          const at = `[${dev}] ${c.id} 장면${c.i + 1}(${c.sc.type} 정답)`;
          const fail = (m) => { rep.fail(`${at}: ${m}`); bad++; };
          try {
            await page.evaluate(() => window.__QA.clearLog());
            await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: c.id, scene: c.i });
            if (c.sc.type === 'sort') {
              await page.waitForFunction((i) => { const s = window.__QA.scene(); return s && s.index === i && s.ready && s.phase === 'ask'; }, c.i, { timeout: 15000 });
              for (const [n, it] of c.sc.items.entries()) if (it.to != null) await page.evaluate(([n, to]) => { document.querySelector(`[data-tap="item:${n}"]`)?.click(); document.querySelector(`[data-tap="bin:${to}"]`)?.click(); }, [n, it.to]);
            }
            // 말하기 장면은 가짜 마이크로 저절로 끝나요. 다음 장면으로 넘어가기 전에 재요.
            const got = await page.waitForFunction(() => {
              const ev = window.__QA.log().events.find((e) => e.ev === 'after-show');
              if (!ev) return false;
              const angle = (el) => { const cs = getComputedStyle(el); const m = /matrix\(([^)]+)\)/.exec(cs.transform); const [a, b] = m ? m[1].split(',').map(Number) : [1, 0]; return Math.abs((Math.atan2(b, a) * 180) / Math.PI) % 180; };
              if (!document.querySelector('.props')) return { drove: ev.drove, tilted: false, tilt: 0 };
              return { drove: ev.drove, tilted: document.querySelector('.props').classList.contains('fx-splash'),
                tilt: Math.max(0, ...[...document.querySelectorAll('.prop:not(.gone) .peek')].map(angle)) };
            }, null, { timeout: 40000, polling: 20 }).then((h) => h.jsonValue());
            if (c.sc.type === 'say') {
              if (typeof c.sc.onCorrect?.to === 'number' && !got.drove?.pond && !(got.drove?.run >= 0.3)) fail(`달린 거리가 무대 폭의 ${Math.round((got.drove?.run || 0) * 100)}% (30% 이상)`);
              if (got.tilted || got.tilt > 1) fail(`정답 뒤에도 그림이 기울어 있어요 (${got.tilt.toFixed(1)}도)`);
              continue;
            }
            await sleep(560);
            const q = await page.evaluate(() => {
              const s = window.__QA.stage(), layer = document.querySelector('.sort-layer');
              const big = document.querySelector('.prop.big');
              return s && layer ? { S: s.stage, cleared: layer.classList.contains('cleared'), sort: s.sort,
                big: big ? s.props.find((p) => p.k === big.dataset.k)?.body : null,
                shelves: [...layer.querySelectorAll('.sort-shelf')].filter((e) => Number(getComputedStyle(e).opacity) > 0.05).length,
                riders: [...layer.querySelectorAll('.sort-bin')].map((e) => e.querySelectorAll('.rider').length) } : null;
            });
            if (!q) { rep.warn(`${at}: 연출을 재기 전에 장면이 넘어갔어요`); continue; }
            if (!q.cleared || q.shelves) fail('정답 뒤에도 빈 선반이 남아 있어요');
            const portrait = vp.height > vp.width;
            const enter = c.sc.onCorrect?.enter, repair = enter && c.sc.onCorrect?.swap?.k === String(enter.k || enter.pic);
            if (portrait && repair && !(q.big?.w >= q.S.w * 0.3)) fail(`고친 그림 폭이 ${q.big?.w}px (무대 폭의 30% = ${Math.round(q.S.w * 0.3)}px 이상)`);
            if (portrait && !enter && !c.sc.onCorrect?.go && !(Math.max(...q.sort.bins.map((b) => b.w)) >= q.S.w * 0.3)) fail('정답 뒤 가장 큰 통이 무대 폭의 30% 보다 작아요');
            (c.sc.bins || []).forEach((b, n) => {
              if (!/^bus/.test(b.pic)) return;
              // 창·지붕에 타는 것은 동물만(나머지는 통 위에 남아요)
              const want = Math.min(4, c.sc.items.filter((it) => String(it.to) === String(b.k) && /^(dog|cat|rabbit|bear|duck|lion|elephant|cow|pig|bird|chick|fish|crab|turtle|octopus|whale)(-|$)/.test(it.pic)).length);
              if (q.riders[n] < want) fail(`'${b.k}' 버스에 친구가 ${q.riders[n]}명만 보여요 (${want}명)`);
            });
          } catch (e) { fail('확인 중 멈춤 ' + e.message.split('\n')[0]); }
        }
      } catch (e) { rep.fail(`[${dev}] 정답 연출 검사가 멈췄어요: ${e.message.split('\n')[0]}`); }
      await ctx.close();
      if (!bad) rep.info(`정답 연출(달리기·기울기 0·선반 정리·통 크기·버스 친구) ${list.length}곳 (${dev})`);
    }));
  }

  // 주인공 소품 ↔ 구석 안내 캐릭터, 캐릭터 누르면 다시 듣기
  if (mine()) {
    const { ctx, page } = await newApp(browser, url, { sink });
    try {
      if (hostProp) {
        await enter(page, hostProp.id, hostProp.i, ['next', 'ask', 'tapsay', 'listen', 'praise']);
        const st = await page.evaluate(() => window.__QA.stage());
        if (st.host) rep.fail(`${hostProp.id} 장면${hostProp.i + 1}: 주인공이 소품(pic:'host')으로 나오는데 구석 안내 캐릭터도 보여요 (한 화면에 두 번)`);
        if (!st.props.some((p) => p.pic === 'host')) rep.fail(`${hostProp.id} 장면${hostProp.i + 1}: pic:'host' 소품이 무대에 없어요`);
        else rep.info(`pic:'host' → 무대에 주인공, 구석 캐릭터 숨김 (${hostProp.id} 장면${hostProp.i + 1})`);
      }
      if (noHost) {
        await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: noHost.id, scene: noHost.i });
        await page.waitForFunction((i) => { const s = window.__QA.scene(); return s?.index === i && ['next', 'ask'].includes(s.phase); }, noHost.i, { timeout: 15000 });
        const before = await page.evaluate(() => window.__QA.log().events.filter((e) => e.ev === 'replay').length);
        const t = await page.evaluate(() => window.__QA.targets().find((x) => x.id === 'host'));
        if (!t) rep.fail(`${noHost.id} 장면${noHost.i + 1}: 구석 안내 캐릭터가 누를 곳이 아니에요`);
        else {
          await page.mouse.click(t.cx, t.cy); await sleep(150);
          const after = await page.evaluate(() => window.__QA.log().events.filter((e) => e.ev === 'replay').length);
          if (after <= before) rep.fail(`${noHost.id} 장면${noHost.i + 1}: 안내 캐릭터를 눌렀는데 다시 듣기가 안 됐어요`);
          else rep.info('안내 캐릭터를 누르면 다시 듣기');
        }
      }
    } catch (e) { rep.fail('주인공 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }

  // 글꼴
  if (mine()) {
    const { ctx, page } = await newApp(browser, url, { sink });
    const f = await page.evaluate(async () => {
      await document.fonts.load('20px Jua', '가나다'); await document.fonts.load('20px "Baloo 2"', 'Abc');
      return { jua: document.fonts.check('20px Jua', '가'), baloo: document.fonts.check('20px "Baloo 2"', 'A'),
        faces: [...document.fonts].map((x) => `${x.family}:${x.status}`) };
    });
    if (!f.jua) rep.fail(`한글 글꼴 Jua 를 불러오지 못했어요 (${f.faces.join(', ')})`);
    if (!f.baloo) rep.fail(`영어 글꼴 Baloo 2 를 불러오지 못했어요 (${f.faces.join(', ')})`);
    if (f.jua && f.baloo) rep.info('글꼴 Jua·Baloo 2 를 next/fonts 에서 불러옴');
    await ctx.close();
  }

  // 나레이션 중 소품 누르기: 나레이션이 끊기지 않고, 소품 말은 뒤에 (실제 소리 길이로 재요: skipaudio 끔)
  if (story && mine()) {
    const { ctx, page } = await newApp(browser, url, { sink, query: { fast: '1' } });
    try {
      await page.evaluate(() => window.__QA.fakeSpeech(1500)); // 문장마다 1.5초 말하는 중
      await page.click('[data-tap=start]');
      await page.waitForFunction(() => window.__QA.screen() === 'home');
      await page.evaluate(({ level, scene }) => window.__QA.go('play', { level, scene }), { level: story.id, scene: story.i });
      await page.waitForFunction((i) => { const s = window.__QA.scene(); return s?.index === i && s.phase === 'narrate'; }, story.i, { timeout: 15000 });
      await sleep(150);
      const p = story.sc.props.find((x) => x.tap);
      const t = await page.evaluate((id) => window.__QA.targets().find((x) => x.id === id), 'prop:' + (p.k || p.pic));
      if (!t) rep.fail(`${story.id} 장면${story.i + 1}: 누를 수 있는 소품 '${p.k || p.pic}' 이 없어요`);
      else {
        await page.mouse.click(t.cx, t.cy); await sleep(150);
        const s = await page.evaluate(() => ({ phase: window.__QA.scene().phase, next: window.__QA.targets().some((x) => x.id === 'next'), q: window.__QA.log().events.some((e) => e.ev === 'prop-queued') }));
        if (s.phase !== 'narrate' || s.next) rep.fail(`${story.id} 장면${story.i + 1}: 나레이션 중 소품을 눌렀더니 나레이션이 끊겼어요 (상태 ${s.phase}, 다음 버튼 ${s.next ? '보임' : '없음'})`);
        else if (!s.q) rep.fail(`${story.id} 장면${story.i + 1}: 나레이션 중 누른 소품 말을 뒤로 미루지 않았어요`);
        else {
          await page.waitForFunction(() => window.__QA.scene()?.phase === 'next', null, { timeout: 20000 });
          const said = await page.evaluate(() => window.__QA.log().said.slice(-3).map((x) => x.text));
          if (!said.includes([].concat(p.tap.say)[0])) rep.fail(`${story.id} 장면${story.i + 1}: 나레이션 뒤에 소품 말("${[].concat(p.tap.say)[0]}")이 나오지 않았어요`);
          else rep.info('나레이션 중 소품을 누르면 움직임만, 소품 말은 나레이션 끝난 뒤');
        }
      }
    } catch (e) { rep.fail('나레이션 확인 중 멈춤: ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  return rep;
}
