// 앱 안에서 콘텐츠(월드·은행·대사·판)를 모아 node 로 가져와요. 엔진의 실제 불러오기 경로를 그대로 써요.
import { newApp } from './lib.mjs';

export async function collect(browser, url, { sample = false, sink } = {}) {
  const { ctx, page } = await newApp(browser, url, { query: sample ? { sample: '1' } : {}, sink });
  const data = await page.evaluate(async () => {
    const c = window.__QA.content();
    const levels = {};
    for (const w of c.worlds) for (const r of w.regions || []) for (const id of r.levels || []) levels[id] = await window.__QA.level(id);
    return { source: c.source, worlds: c.worlds, bank: c.bank, lines: c.lines, levels };
  });
  return { data, page, ctx };
}

// 판 하나에서 화면이 읽는 모든 문장
export function levelTexts(lv) {
  const out = [];
  const add = (where, t) => { if (typeof t === 'string' && t.trim()) out.push({ where, text: t }); };
  add('title', lv.title); add('intro', lv.intro); add('outro', lv.outro);
  (lv.scenes || []).forEach((s, i) => {
    const w = `장면${i + 1}`;
    add(w + '.say', s.say); add(w + '.ask', s.ask); add(w + '.hint', s.hint); add(w + '.praise', s.praise); add(w + '.word', s.word);
    if (s.type === 'write') add(w + '.name', s.name);
    add(w + '.onCorrect.say', s.onCorrect?.say);
    // 글자 찾기의 글자는 names 의 말로 읽어요
    if (s.type === 'letter') Object.entries(s.names || {}).forEach(([k, t]) => add(`${w}.names.${k}`, t));
    else (s.tiles || []).forEach((t, k) => add(`${w}.tiles[${k}]`, t));
    (s.items || []).forEach((x, k) => add(`${w}.items[${k}].say`, x.say));
    (s.bins || []).forEach((x, k) => add(`${w}.bins[${k}].label`, x.label));
    (s.props || []).forEach((p, k) => add(`${w}.props[${k}].found`, p.found));
    (s.props || []).forEach((p, k) => p.tap && ([].concat(p.tap.say).forEach((t, q) => add(`${w}.props[${k}].tap.say[${q}]`, t)), add(`${w}.props[${k}].tap.more`, p.tap.more)));
  });
  return out;
}
export const QUESTION_TYPES = new Set(['pick', 'say', 'count', 'spell', 'sort', 'find', 'letter', 'trace', 'write']);
