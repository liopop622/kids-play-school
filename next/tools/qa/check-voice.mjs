// (3) 소리 빠짐: 화면에서 읽는 모든 문장의 녹음 파일(voice/index.json + 파일)이 있는지, 영어 월드 문장에 한글 0개.
// M0 에서는 경고만(지휘자 지시). M1 부터 실패. 효과음·배경음악 빠짐은 M2 부터 실패.
import { Report, STRICT, MS } from './lib.mjs';
import { collect, levelTexts } from './collect.mjs';

const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7AF]/;
const SFX = ['correct', 'wrong', 'star', 'unlock', 'tap', 'page', 'complete'];

// 엔진이 읽는 모든 문장: [world, text, where]
export function allLines(data) {
  const out = [];
  const L = data.lines || {};
  const ko = L.ko || {}, en = L.en || {};
  const push = (world, text, where) => { if (typeof text === 'string' && text.trim()) out.push([world, text, where]); };
  push('ko', ko.hello, '홈 인사');
  push('ko', ko.gate, '부모 입구');
  ['일', '이', '삼', '사', '오', '육', '칠', '팔', '구'].forEach((t, i) => push('ko', t, `부모 입구 숫자 ${i + 1}`));
  for (const w of data.worlds) {
    const l = w.lang === 'en' ? en : ko;
    for (const k of ['retry', 'sayCue', 'sayAgain', 'tapCue', 'together', 'nextCue', 'unlock', 'locked']) push(w.id, l[k], `엔진 대사 ${w.id}.${k}`);
    for (const r of w.regions || []) push(w.id, r.name, `지역 이름 ${r.id}`);
    let maxN = 0;
    for (const id of (w.regions || []).flatMap((r) => r.levels || [])) {
      const lv = data.levels[id];
      if (!lv) continue;
      for (const t of levelTexts(lv)) push(w.id, t.text, `${id} ${t.where}`);
      for (const s of lv.scenes || []) if (s.type === 'count') maxN = Math.max(maxN, s.n | 0);
    }
    (l.numbers || []).slice(0, maxN).forEach((t, i) => push(w.id, t, `숫자 ${i + 1}`));
  }
  return out;
}

export default async function run({ browser, url, sink }) {
  const rep = new Report('소리 빠짐');
  const { data, page, ctx } = await collect(browser, url, { sink });
  const lines = allLines(data);
  const res = await page.evaluate(async (lines) => {
    const out = [];
    const seen = new Map();
    for (const [world, text, where] of lines) {
      const u = window.__QA.voiceURL(world, text);
      let ok = false;
      if (u) {
        if (!seen.has(u)) { try { const r = await fetch(u, { method: 'HEAD' }); seen.set(u, r.ok); } catch { seen.set(u, false); } }
        ok = seen.get(u);
      }
      out.push({ world, text, where, key: window.__QA.vkey(world, text), indexed: !!u, ok });
    }
    let audio = null;
    try { const r = await fetch('audio/index.json'); audio = r.ok ? await r.json() : null; } catch { /* */ }
    return { out, audio };
  }, lines);
  await ctx.close();

  // 영어 월드 한글 (항상 실패)
  for (const r of res.out) if (data.worlds.find((w) => w.id === r.world)?.lang === 'en' && HANGUL.test(r.text)) rep.fail(`영어 월드 문장에 한글: ${r.where} "${r.text}"`);

  const missing = res.out.filter((r) => !r.ok);
  const uniq = new Map(missing.map((r) => [r.key, r]));
  const say = STRICT.voiceMissingFails ? (m) => rep.fail(m) : (m) => rep.warn(m);
  if (uniq.size) {
    say(`녹음 없는 문장 ${uniq.size}개 / 전체 ${new Set(res.out.map((r) => r.key)).size}개 → 기기 TTS 로 대신 읽어요${STRICT.voiceMissingFails ? '' : ` (${MS}: 경고만)`}`);
    const broken = [...uniq.values()].filter((r) => r.indexed);
    if (broken.length) rep.fail(`voice/index.json 에 있는데 파일이 없는 것 ${broken.length}개: ${broken.slice(0, 5).map((r) => r.key).join(', ')}`);
    [...uniq.values()].slice(0, 8).forEach((r) => rep.info(`  빠짐 예: ${r.key}  ${r.where}  "${r.text}"`));
    if (uniq.size > 8) rep.info(`  … 외 ${uniq.size - 8}개`);
  } else rep.info(`문장 ${res.out.length}개 모두 녹음 있음`);

  const sfxSay = STRICT.sfxMissingFails ? (m) => rep.fail(m) : (m) => rep.warn(m);
  if (!res.audio) sfxSay(`next/audio/index.json 없음 → 배경음악·효과음 없이 동작${STRICT.sfxMissingFails ? '' : ` (${MS}: 경고만)`}`);
  else {
    const ms = SFX.filter((k) => !res.audio.sfx?.[k]);
    const mb = ['home', ...data.worlds.map((w) => w.bgm)].filter((k) => !res.audio.bgm?.[k]);
    if (ms.length) sfxSay(`효과음 빠짐: ${ms.join(', ')}`);
    if (mb.length) sfxSay(`배경음악 빠짐: ${mb.join(', ')}`);
  }
  return rep;
}
