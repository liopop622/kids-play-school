// 사이트가 읽는 모든 문장을 next/content/ 와 엔진 공통 대사에서 뽑아요 (빠진 문장 0개가 목표).
// 사용: node next/tools/voice/lines.mjs [--out next/voice/lines.json] [--check]
//   출력: [{ key, world, lang, text, from: ['ko-1-1:scenes[1].ask', ...] }]
//   --check: 말할 문장인지 모르는 새 글자 필드가 있으면 알려 주고 종료 코드 1
//
// 키는 엔진의 원본 함수(next/src/vkey.js)를 그대로 import 해서 만들어요 → 엔진과 항상 같아요.
// 엔진 화면이 실제로 말하는 곳(next/src/screens/*.js)과 맞춘 목록:
//   홈·부모 잠금(world=null → 'ko'): lines.ko.hello, lines.ko.gate (+ 잠금 숫자 '일'~'구', 한 자씩 말할 때 대비)
//   지도: lines[lang].locked · 판 고르기: region.name · 판 완료: outro, lines[lang].unlock
//   판: title, intro, outro, 장면 say/ask/hint/praise/word/tiles, onCorrect.say, props[].tap.say, lines[lang]의 모든 글자 키(retry·sayCue·sayAgain·tapCue·together·nextCue…)·numbers
//   은행 낱말(word): schema.md "녹음 파일은 vkey(world, word)로 자동" → 미리 만들어 둠
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const NEXT = path.resolve(HERE, '..', '..');
const imp = (p) => import(pathToFileURL(path.join(NEXT, p)).href);
const exists = (p) => fs.existsSync(path.join(NEXT, p));

const { vkey } = await imp('src/vkey.js');
const { WORLDS } = await imp('content/worlds.js');
const BANK = exists('content/bank.js') ? (await imp('content/bank.js')).BANK : {};
let LINES = exists('src/lines.js') ? (await imp('src/lines.js')).DEFAULT_LINES : { ko: {}, en: {} };
if (exists('content/lines.js')) {
  const L = (await imp('content/lines.js')).LINES || {};
  LINES = { ko: { ...LINES.ko, ...(L.ko || {}) }, en: { ...LINES.en, ...(L.en || {}) } };
}

// 장면·판 안에서 소리로 읽는 필드 / 읽지 않는 필드 (모르는 글자 필드는 --check 에서 잡음)
const SPOKEN = new Set(['title', 'intro', 'outro', 'say', 'ask', 'hint', 'praise', 'word', 'more', 'found', 'label', 'tiles']);
const SILENT = new Set(['id', 'world', 'region', 'bg', 'pic', 'type', 'anim', 'fx', 'answer', 'subject', 'flip',
  'sticker', 'hideBehind', 'target', 'to', 'k', 'items', 'choices', 'cover', 'targets', 'on', 'zone', 'swap', 'go', 'letter', 'carrier', 'mover', 'path', 'look']); // 그림·소품 id (schema.md), letter 는 names 의 말로 읽음

const out = new Map();
const unknown = [];
function add(world, lang, text, from) {
  if (typeof text !== 'string') return;
  const t = text.trim();
  if (!t) return;
  const key = vkey(world, t);
  if (!out.has(key)) out.set(key, { key, world, lang, text: t, from: [] });
  out.get(key).from.push(from);
}
function walk(world, lang, node, where, key = '') {
  // 글자 배열(예: tap.say: ['..','..'])은 부모 필드 이름으로 말할 문장인지 판단
  if (Array.isArray(node)) return node.forEach((v, i) => {
    if (typeof v === 'string') {
      if (SPOKEN.has(key)) add(world, lang, v, `${where}[${i}]`);
      else if (!SILENT.has(key)) unknown.push(`${where}[${i}] = ` + JSON.stringify(v));
    } else walk(world, lang, v, `${where}[${i}]`, key);
  });
  if (!node || typeof node !== 'object') return;
  for (const [k, v] of Object.entries(node)) {
    const w = `${where}.${k}`;
    // 글자 찾기: 읽는 말은 names 값. tiles·letter 글자 자체는 읽지 않아요.
    if (node.type === 'letter' && k === 'tiles') continue;
    if (k === 'names' && node.type === 'letter') {
      for (const [ch, t] of Object.entries(v || {})) add(world, lang, t, `${w}.${ch}`);
      continue;
    }
    // 글자 따라 그리기: name(글자 이름 문장)은 읽어요
    if (typeof v === 'string') {
      if (SPOKEN.has(k) || (k === 'name' && node.type === 'write')) add(world, lang, v, w);
      else if (!SILENT.has(k)) unknown.push(w + ' = ' + JSON.stringify(v));
    } else walk(world, lang, v, w, k);
  }
}
function commonLines(world, lang) {
  const L = LINES[lang === 'en' ? 'en' : 'ko'] || {};
  // 엔진 공통 대사는 키를 하나하나 적지 않고 모두 뽑아요(엔진이 together·nextCue처럼 새 키를 더해도 빠지지 않게).
  // hello·gate는 홈·부모 잠금에서만(월드 없이 'ko') 말해요.
  for (const [k, v] of Object.entries(L)) if (typeof v === 'string' && k !== 'hello' && k !== 'gate') add(world, lang, v, `lines.${lang}.${k}`);
  (L.numbers || []).forEach((n, i) => add(world, lang, n, `lines.${lang}.numbers[${i}]`));
}

// 홈·부모 잠금 (월드 없음 → 'ko' 나레이터, 한국어)
add('ko', 'ko', LINES.ko.hello, 'lines.ko.hello');
add('ko', 'ko', LINES.ko.gate, 'lines.ko.gate');
['일', '이', '삼', '사', '오', '육', '칠', '팔', '구'].forEach((d, i) => add('ko', 'ko', d, `gate.digit[${i + 1}]`));

const levelDir = path.join(NEXT, 'content', 'levels');
const allLevelFiles = fs.existsSync(levelDir) ? fs.readdirSync(levelDir).filter((f) => f.endsWith('.js')) : [];
const used = new Set();
for (const w of WORLDS) {
  const lang = w.lang;
  commonLines(w.id, lang);
  const stickers = new Set(); // 이 월드의 판이 주는 스티커 그림
  for (const r of w.regions || []) {
    add(w.id, lang, r.name, `${w.id}.regions.${r.id}.name`);
    for (const id of r.levels || []) {
      const f = `content/levels/${id}.js`;
      if (!exists(f)) { console.error(`(아직 없음) ${f}`); continue; }
      used.add(id + '.js');
      const lv = (await imp(f)).default;
      if (lv.sticker) stickers.add(lv.sticker);
      walk(w.id, lang, lv, id);
    }
  }
  for (const [stage, items] of Object.entries(BANK[w.id] || {})) {
    // 숫자 월드 낱말은 스티커북에서 스티커 이름으로 읽어요(스티커로 쓰는 그림만).
    (items || []).forEach((it, i) => { if (w.id !== 'num' || stickers.has(it.pic)) add(w.id, lang, it.word, `bank.${w.id}.${stage}[${i}].word`); });
  }
}
// 지도에 아직 안 걸린 판 파일도 뽑아 둠 (작가가 쓰는 중)
for (const f of allLevelFiles.filter((f) => !used.has(f))) {
  const lv = (await imp('content/levels/' + f)).default;
  const w = WORLDS.find((x) => x.id === lv.world);
  if (w) walk(w.id, w.lang, lv, f.replace(/\.js$/, ''));
}

const list = [...out.values()].sort((a, b) => a.key.localeCompare(b.key));
// 영어 월드에 한글, 한국어 월드에 영어 낱말이 섞였는지
const mixed = list.filter((l) => (l.lang === 'en' ? /[가-힣]/ : /[A-Za-z]{2,}/).test(l.text));

const args = process.argv.slice(2);
const oi = args.indexOf('--out');
const json = JSON.stringify(list, null, 1) + '\n';
if (oi >= 0) fs.writeFileSync(path.resolve(args[oi + 1]), json);
else process.stdout.write(json);
const per = {};
for (const l of list) per[l.world] = (per[l.world] || 0) + 1;
console.error(`문장 ${list.length}개 ${JSON.stringify(per)}`);
if (mixed.length) console.error('언어 섞임 의심:\n  ' + mixed.map((l) => `${l.world}: ${l.text}`).join('\n  '));
if (unknown.length) console.error('모르는 글자 필드(말할 문장이면 SPOKEN에, 아니면 SILENT에 추가):\n  ' + unknown.join('\n  '));
if (args.includes('--check') && (unknown.length || mixed.length)) process.exit(1);
