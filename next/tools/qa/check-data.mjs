// (1) 데이터 검사: 판 스키마, 6장면, 문제 3~4개, 보기 3개(같은 소재), 은행 소재 절반 이상 탈것·동물, 영어 월드에 한글 0개.
import { Report, STRICT, MS } from './lib.mjs';
import { collect, levelTexts, QUESTION_TYPES } from './collect.mjs';

const TYPES_NOW = new Set(['story', 'pick', 'say', 'count']);   // 엔진이 지금 돌리는 유형
const TYPES_LATER = new Set(['spell', 'sort', 'find']);         // M2
const CATS = new Set(['vehicle', 'animal', 'food', 'body', 'color', 'shape', 'thing']);
const ANIMS = new Set(['bounce', 'jump', 'wiggle', 'shake', 'spin', 'go']);
const FX = new Set(['go', 'launch', 'splash', 'grow']);
const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
const isStr = (x) => typeof x === 'string' && x.trim().length > 0;
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);

export function validate(data, rep, label) {
  const { worlds, bank, levels } = data;
  const catOf = (world, pic) => {
    for (const st of Object.values(bank?.[world] || {})) for (const it of st || []) if (it.pic === pic) return it.cat;
    for (const wb of Object.values(bank || {})) for (const st of Object.values(wb || {})) for (const it of st || []) if (it.pic === pic) return it.cat;
    return null;
  };
  // 월드
  const ids = worlds.map((w) => w.id);
  for (const need of ['ko', 'en', 'num']) if (!ids.includes(need)) rep.fail(`${label} 월드 '${need}' 가 없어요`);
  let listed = 0, present = 0;
  for (const w of worlds) {
    const at = `${label} 월드 ${w.id}`;
    if (!isStr(w.name)) rep.fail(`${at}: name 없음`);
    if (!isStr(w.host)) rep.fail(`${at}: host 없음`);
    if (!['ko', 'en'].includes(w.lang)) rep.fail(`${at}: lang 은 'ko'|'en' 이어야 해요 (${w.lang})`);
    if (!Array.isArray(w.colors) || w.colors.length !== 2 || !w.colors.every((c) => /^#[0-9a-f]{6}$/i.test(c))) rep.fail(`${at}: colors 는 16진 색 2개`);
    if (!isStr(w.bgm)) rep.fail(`${at}: bgm 없음`);
    if (!Array.isArray(w.regions) || w.regions.length < STRICT.regionsExpected || w.regions.length > 4) rep.fail(`${at}: 지역 ${w.regions?.length}개 (${MS} 기준 ${STRICT.regionsExpected}~4개)`);
    for (const r of w.regions || []) {
      if (!isStr(r.id) || !isStr(r.name) || !isStr(r.bg) || !Array.isArray(r.levels)) rep.fail(`${at} 지역 ${r.id}: id·name·bg·levels 필요`);
      if (r.levels.length > 3) rep.fail(`${at} 지역 ${r.id}: 판 ${r.levels.length}개 (최대 3, 판 고르기 화면 규칙)`);
      if (w.lang === 'en' && HANGUL.test(r.name)) rep.fail(`${at} 지역 ${r.id}: 영어 월드 지역 이름에 한글 "${r.name}"`);
      for (const id of r.levels) {
        listed++;
        const lv = levels[id];
        if (!lv) { rep.fail(`${label} 판 ${id}: 지역 ${r.id} 에 적혀 있는데 파일이 없어요 (next/content/levels/${id}.js)`); continue; }
        present++;
        checkLevel(lv, id, w, r, rep, label, catOf);
      }
    }
  }
  // 은행
  for (const [wid, stages] of Object.entries(bank || {})) {
    for (const [stage, items] of Object.entries(stages || {})) {
      if (!Array.isArray(items) || !items.length) continue;
      let va = 0;
      items.forEach((it, i) => {
        if (!isStr(it.word) || !isStr(it.pic) || !CATS.has(it.cat)) rep.fail(`${label} 은행 ${wid}.${stage}[${i}]: word·pic·cat(${[...CATS].join('/')}) 필요`);
        if (it.cat === 'vehicle' || it.cat === 'animal') va++;
        const lang = worlds.find((w) => w.id === wid)?.lang;
        if (lang === 'en' && HANGUL.test(it.word || '')) rep.fail(`${label} 은행 ${wid}.${stage}[${i}]: 영어 낱말에 한글 "${it.word}"`);
      });
      if (va * 2 < items.length) rep.fail(`${label} 은행 ${wid}.${stage}: 탈것·동물 ${va}/${items.length} (절반 이상이어야 해요)`);
    }
  }
  return { listed, present };
}

function checkLevel(lv, id, w, r, rep, label, catOf) {
  const at = `${label} 판 ${id}`;
  if (lv.id !== id) rep.fail(`${at}: id 가 파일 이름과 달라요 (${lv.id})`);
  if (lv.world !== w.id) rep.fail(`${at}: world=${lv.world}, 실제 월드 ${w.id}`);
  if (lv.region !== r.id) rep.fail(`${at}: region=${lv.region}, 실제 지역 ${r.id}`);
  if (!isNum(lv.order)) rep.fail(`${at}: order 숫자 필요`);
  for (const k of ['title', 'intro', 'outro']) if (!isStr(lv[k])) rep.fail(`${at}: ${k} 없음`);
  const tg = lv.tags || {};
  if (!['ko', 'en', 'num'].includes(tg.subject) || ![1, 2, 3].includes(tg.stage) || !Array.isArray(tg.items)) rep.fail(`${at}: tags {subject, stage 1~3, items[]} 필요`);
  const sc = lv.scenes || [];
  if (sc.length !== 6) rep.fail(`${at}: 장면 ${sc.length}개 (정확히 6개)`);
  const q = sc.filter((s) => QUESTION_TYPES.has(s.type)).length;
  if (q < 3 || q > 4) rep.fail(`${at}: 문제 장면 ${q}개 (3~4개)`);
  sc.forEach((s, i) => {
    const a = `${at} 장면${i + 1}(${s.type})`;
    if (!isStr(s.bg)) rep.fail(`${a}: bg 없음`);
    if (!isStr(s.say)) rep.fail(`${a}: say 없음`);
    if (!Array.isArray(s.props)) rep.fail(`${a}: props 배열 필요`);
    let taps = 0;
    (s.props || []).forEach((p, k) => {
      if (!isStr(p.pic) || !isNum(p.x) || !isNum(p.y) || !isNum(p.s) || p.x < 0 || p.x > 100 || p.y < 0 || p.y > 100 || p.s <= 0) rep.fail(`${a} props[${k}]: pic·x(0~100)·y(0~100)·s(>0) 필요`);
      if (p.tap) {
        taps++;
        if (!isStr(p.tap.say)) rep.fail(`${a} props[${k}].tap: say 없음`);
        if (p.tap.anim && !ANIMS.has(p.tap.anim)) rep.fail(`${a} props[${k}].tap.anim '${p.tap.anim}' (허용: ${[...ANIMS].join('·')})`);
        if (s.type !== 'story') rep.warn(`${a} props[${k}].tap: 이야기 장면이 아니라서 누를 수 없어요(무시됨)`);
      }
    });
    if (s.type === 'story' && taps > 3) rep.fail(`${a}: 누를 수 있는 그림 ${taps}개 + 다음 버튼 = ${taps + 1}개 (화면당 최대 4개 → 누르는 그림은 3개까지)`);
    if (TYPES_LATER.has(s.type)) { rep.fail(`${a}: '${s.type}' 유형은 M2 에서 엔진이 생겨요`); return; }
    if (!TYPES_NOW.has(s.type)) { rep.fail(`${a}: 모르는 유형 '${s.type}'`); return; }
    if (s.type === 'pick') {
      for (const k of ['ask', 'answer', 'hint', 'praise']) if (!isStr(s[k])) rep.fail(`${a}: ${k} 없음`);
      if (!Array.isArray(s.choices) || s.choices.length !== 3 || new Set(s.choices).size !== 3) rep.fail(`${a}: choices 는 서로 다른 그림 3개`);
      else {
        if (!s.choices.includes(s.answer)) rep.fail(`${a}: answer '${s.answer}' 가 choices 에 없어요`);
        const cats = s.choices.map((c) => catOf(w.id, c));
        if (cats.some((c) => !c)) rep.warn(`${a}: 은행에 없는 보기 ${s.choices.filter((c, j) => !cats[j]).join(',')} (소재 확인 불가)`);
        else if (new Set(cats).size > 1) rep.fail(`${a}: 보기 소재가 섞였어요 (${s.choices.map((c, j) => c + ':' + cats[j]).join(', ')})`);
      }
    }
    if (s.type === 'say') {
      if (!isStr(s.word)) rep.fail(`${a}: word 없음`);
      if (![1, 2, 3].includes(s.times)) rep.fail(`${a}: times 는 1~3`);
      if (!FX.has(s.fx)) rep.fail(`${a}: fx '${s.fx}' (허용: ${[...FX].join('·')})`);
      if (!isStr(s.praise)) rep.fail(`${a}: praise 없음`);
    }
    if (s.type === 'count') {
      if (!isStr(s.pic)) rep.fail(`${a}: pic 없음`);
      const max = (lv.tags?.stage || 1) === 1 ? 5 : 10;
      if (!Number.isInteger(s.n) || s.n < 1 || s.n > max) rep.fail(`${a}: n=${s.n} (단계 ${lv.tags?.stage || 1} 은 1~${max})`);
      if (!isStr(s.ask) || !isStr(s.praise)) rep.fail(`${a}: ask·praise 필요`);
      if (s.choices != null) {
        if (!Array.isArray(s.choices) || s.choices.length !== 3 || new Set(s.choices).size !== 3 || !s.choices.every(Number.isInteger)) rep.fail(`${a}: choices 는 서로 다른 정수 3개`);
        else if (!s.choices.includes(s.n)) rep.fail(`${a}: choices 에 정답 ${s.n} 이 없어요`);
      }
    }
  });
  // 영어 월드는 영어로만
  if (w.lang === 'en') for (const t of levelTexts(lv)) if (HANGUL.test(t.text)) rep.fail(`${at} ${t.where}: 영어 월드 문장에 한글 "${t.text}"`);
}

export default async function run({ browser, url, sink }) {
  const rep = new Report('데이터 검사');
  const { data, ctx } = await collect(browser, url, { sink });
  await ctx.close();
  if (data.source !== 'content') {
    rep.fail('next/content/worlds.js 를 불러오지 못했어요 (견본으로 돌고 있음)');
  } else {
    const { listed, present } = validate(data, rep, '');
    const total = Object.values(data.levels).filter(Boolean).length;
    rep.info(`판 파일 ${present}/${listed}개 (지역에 적힌 판 기준), ${MS} 기준 ${STRICT.levelsExpected}판 이상 · 1.0 목표 36판`);
    if (total < STRICT.levelsExpected) rep.fail(`판이 ${total}개예요 (${MS} 기준 ${STRICT.levelsExpected}개)`);
  }
  // 엔진 견본 판도 계약 모양을 지키는지
  const s = await collect(browser, url, { sample: true, sink });
  await s.ctx.close();
  const before = rep.fails.length;
  const sub = new Report('견본');
  validate(s.data, sub, '[견본]');
  for (const f of sub.fails) if (!/지역 \d+개/.test(f)) rep.fail(f);
  if (rep.fails.length === before) rep.info('엔진 견본 판(next/src/dev/sample-level.js)도 계약 모양 통과');
  return rep;
}
