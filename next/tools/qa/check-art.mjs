// (2) 그림 빠짐: 이야기·은행·지도에 나오는 그림 id 가 next/art 에 전부 있는지 (자리표시·이모지 대체 0개).
import { Report } from './lib.mjs';
import { collect } from './collect.mjs';

const MOODS = ['idle', 'talk', 'happy', 'think'];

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
      (s.props || []).forEach((p) => add(pics, p.pic, at));
      (s.type === 'pick' ? s.choices || [] : []).forEach((c) => add(pics, c, at));
      if (s.type === 'count') add(pics, s.pic, at);
    });
  }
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
  const has = await page.evaluate(({ pics, scenes, hosts }) => ({
    pics: pics.map((id) => [id, window.__QA.art('pic', id)]),
    scenes: scenes.map((id) => [id, window.__QA.art('scene', id)]),
    hosts: hosts.map(([w, m]) => [w + ':' + m, window.__QA.art('host', w, m)]),
  }), { pics: [...need.pics.keys()], scenes: [...need.scenes.keys()], hosts: need.hosts });
  await ctx.close();
  const where = (m, id) => [...m.get(id)].slice(0, 3).join(', ') + (m.get(id).size > 3 ? ` 외 ${m.get(id).size - 3}곳` : '');
  const mp = has.pics.filter(([, ok]) => !ok), ms = has.scenes.filter(([, ok]) => !ok), mh = has.hosts.filter(([, ok]) => !ok);
  for (const [id] of mp) rep.fail(`pic('${id}') 없음 — 쓰는 곳: ${where(need.pics, id)}`);
  for (const [id] of ms) rep.fail(`scene('${id}') 없음 — 쓰는 곳: ${where(need.scenes, id)}`);
  for (const [k] of mh) rep.fail(`host(${k.replace(':', ", '")}') 없음`);
  rep.info(`pic ${has.pics.length - mp.length}/${has.pics.length}, scene ${has.scenes.length - ms.length}/${has.scenes.length}, host ${has.hosts.length - mh.length}/${has.hosts.length}`);
  return rep;
}
