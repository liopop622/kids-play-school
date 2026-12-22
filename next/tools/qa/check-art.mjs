// (2) 그림 빠짐: 이야기·은행·지도에 나오는 그림 id 가 next/art 에 전부 있는지 (자리표시·이모지 대체 0개).
import { Report } from './lib.mjs';
import { collect } from './collect.mjs';

const MOODS = ['idle', 'talk', 'happy', 'think'];
const ICONS = ['home', 'star', 'trophy', 'next', 'replay', 'map', 'lock', 'ear', 'mouth', 'gear', 'play'];

export function artNeeds(data) {
  const pics = new Map(), scenes = new Map(), hosts = [];
  const add = (m, id, where) => { if (!id) return; if (!m.has(id)) m.set(id, new Set()); m.get(id).add(where); };
  for (const w of data.worlds) {
    for (const m of MOODS) hosts.push([w.id, m]);
    for (const r of w.regions || []) add(scenes, r.bg, `지역 ${r.id}`);
  }
  for (const [id, lv] of Object.entries(data.levels)) {
    if (!lv) continue;
    (lv.scenes || []).forEach((s, i) => {
      const at = `${id} 장면${i + 1}`;
      add(scenes, s.bg, at);
      (s.props || []).forEach((p) => { if (p.pic !== 'host') add(pics, p.pic, at); if (p.hideBehind) add(pics, p.hideBehind, at + ' 가림'); });
      (s.type === 'pick' ? s.choices || [] : []).forEach((c) => add(pics, c, at));
      if (s.type === 'count') add(pics, s.pic, at);
      if (s.type === 'sort') [...(s.items || []), ...(s.bins || [])].forEach((x) => add(pics, x.pic, at));
      if (s.onCorrect && s.onCorrect.swap) add(pics, s.onCorrect.swap.pic, at + ' onCorrect.swap');
      for (const b of s.bins || []) if (b.swap) add(pics, b.swap, at + ' bins.swap');
      if (s.onCorrect && s.onCorrect.enter) add(pics, s.onCorrect.enter.pic, at + ' onCorrect.enter');
    });
  }
  for (const [id, lv] of Object.entries(data.levels)) if (lv && typeof lv.sticker === 'string') add(pics, lv.sticker, `${id} 스티커`);
  for (const [id, lv] of Object.entries(data.levels)) if (lv && typeof lv.cover === 'string' && lv.cover !== 'host') add(pics, lv.cover, `${id} cover`);
  for (const [wid, st] of Object.entries(data.bank || {})) for (const [k, items] of Object.entries(st || {})) for (const it of items || []) add(pics, it.pic, `은행 ${wid}.${k}`);
  return { pics, scenes, hosts };
}

export default async function run({ browser, url, sink }) {
  const rep = new Report('그림 빠짐');
  const { data, page, ctx } = await collect(browser, url, { sink });
  if (!(await page.evaluate(() => window.__QA.artLoaded()))) {
    rep.fail('next/art/index.js 를 불러오지 못했어요 → 모든 그림이 회색 자리표시');
    await ctx.close();
    return rep;
  }
  const need = artNeeds(data);
  const has = await page.evaluate(({ pics, scenes, hosts, icons }) => ({
    pics: pics.map((id) => [id, window.__QA.art('pic', id)]),
    scenes: scenes.map((id) => [id, window.__QA.art('scene', id)]),
    hosts: hosts.map(([w, m]) => [w + ':' + m, window.__QA.art('host', w, m)]),
    icons: icons.map((n) => [n, window.__QA.art('icon', n)]),
  }), { pics: [...need.pics.keys()], scenes: [...need.scenes.keys()], hosts: need.hosts, icons: ICONS });
  await ctx.close();
  const where = (m, id) => [...m.get(id)].slice(0, 3).join(', ') + (m.get(id).size > 3 ? ` 외 ${m.get(id).size - 3}곳` : '');
  const mp = has.pics.filter(([, ok]) => !ok), ms = has.scenes.filter(([, ok]) => !ok), mh = has.hosts.filter(([, ok]) => !ok);
  for (const [id] of mp) rep.fail(`pic('${id}') 없음 — 쓰는 곳: ${where(need.pics, id)}`);
  for (const [id] of ms) rep.fail(`scene('${id}') 없음 — 쓰는 곳: ${where(need.scenes, id)}`);
  for (const [k] of mh) rep.fail(`host(${k.replace(':', ", '")}') 없음`);
  const mi = has.icons.filter(([, ok]) => !ok).map(([n]) => n);
  if (mi.length === ICONS.length) rep.warn(`UI 아이콘 icon(name) 이 하나도 없어요 → 엔진 자체 납작 아이콘 사용 (T-011)`);
  else if (mi.length) rep.warn(`UI 아이콘 빠짐(엔진 아이콘으로 대신): ${mi.join(', ')}`);
  rep.info(`pic ${has.pics.length - mp.length}/${has.pics.length}, scene ${has.scenes.length - ms.length}/${has.scenes.length}, host ${has.hosts.length - mh.length}/${has.hosts.length}, icon ${ICONS.length - mi.length}/${ICONS.length}`);
  return rep;
}
