// (1) 데이터 검사: 판 스키마, 6장면, 문제 3~4개, 보기 3개(같은 소재), 은행 소재 절반 이상 탈것·동물, 영어 월드에 한글 0개.
import { Report, STRICT, MS } from './lib.mjs';
import { collect, levelTexts, QUESTION_TYPES } from './collect.mjs';

import { STROKES } from '../../src/strokes.js';
const TYPES_NOW = new Set(['story', 'pick', 'say', 'count', 'find', 'sort', 'spell', 'letter', 'trace', 'write']);   // 엔진이 지금 돌리는 유형
const CATS = new Set(['vehicle', 'animal', 'food', 'body', 'color', 'shape', 'thing']);
const ANIMS = new Set(['bounce', 'jump', 'wiggle', 'shake', 'spin', 'go']);
const FX = new Set(['go', 'launch', 'splash', 'grow', 'fill']);
const SHOW = new Set(['board', 'pop', 'jump']);   // onCorrect.anim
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
  if (lv.cover != null && !isStr(lv.cover)) rep.fail(`${at}: cover 는 그림 id(글자) — 판 고르기 대표 그림`);
  if (lv.sticker != null && !isStr(lv.sticker)) rep.fail(`${at}: sticker 는 그림 id(글자)`);
  const tg = lv.tags || {};
  if (!['ko', 'en', 'num'].includes(tg.subject) || ![1, 2, 3].includes(tg.stage) || !Array.isArray(tg.items)) rep.fail(`${at}: tags {subject, stage 1~3, items[]} 필요`);
  const sc = lv.scenes || [];
  // 글자 찾기·길 긋기·글자 따라 그리기(짧은 놀이)가 섞인 판은 장면이 8개까지
  const mixed = sc.some((s) => ['letter', 'trace', 'write'].includes(s.type));
  if (mixed ? sc.length < 6 || sc.length > 8 : sc.length !== 6) rep.fail(`${at}: 장면 ${sc.length}개 (${mixed ? '6~8개' : '정확히 6개'})`);
  // letter·trace·write 는 중간에 섞는 짧은 놀이라 문제 수(3~4)에서 빼고 세요
  const q = sc.filter((s) => QUESTION_TYPES.has(s.type) && !['letter', 'trace', 'write'].includes(s.type)).length;
  if (q < 3 || q > 4) rep.fail(`${at}: 문제 장면 ${q}개 (3~4개)`);
  sc.forEach((s, i) => {
    const a = `${at} 장면${i + 1}(${s.type})`;
    if (!isStr(s.bg)) rep.fail(`${a}: bg 없음`);
    if (!isStr(s.say)) rep.fail(`${a}: say 없음`);
    if (!Array.isArray(s.props)) rep.fail(`${a}: props 배열 필요`);
    let taps = 0;
    const ks = new Map(); // 장면 안 이름 k(기본 pic) → 소품
    (s.props || []).forEach((p, k) => {
      if (!isStr(p.pic) || !isNum(p.x) || !isNum(p.y) || !isNum(p.s) || p.x < 0 || p.x > 100 || p.y < 0 || p.y > 100 || p.s <= 0) rep.fail(`${a} props[${k}]: pic·x(0~100)·y(0~100)·s(>0) 필요`);
      const name = String(p.k || p.pic);
      // on(M2 R8): 처음부터 타 있는 친구. 같은 장면의 다른 소품 k 여야 해요(x·y 는 무시).
      if (p.on != null) {
        const host = (s.props || []).find((q) => String(q.k || q.pic) === String(p.on));
        if (!isStr(p.on)) rep.fail(`${a} props[${k}].on: 탈것 소품 k(글자)`);
        else if (!host || host === p) rep.fail(`${a} props[${k}].on '${p.on}': 이 장면에 그런 다른 소품(k)이 없어요`);
        else if (host.on != null) rep.fail(`${a} props[${k}].on '${p.on}': 타고 있는 친구 위에는 못 타요`);
        if (p.hideBehind != null) rep.fail(`${a} props[${k}]: on 과 hideBehind 는 같이 못 써요`);
        if (s.type === 'find' && (s.targets || []).map(String).includes(name)) rep.fail(`${a} props[${k}]: 찾을 친구는 on 을 못 써요`);
      }
      if (p.k != null && !isStr(p.k)) rep.fail(`${a} props[${k}].k: 글자여야 해요`);
      if (ks.has(name)) rep.fail(`${a} props[${k}]: 장면 안 이름 '${name}' 이 겹쳐요 (같은 그림을 두 번 쓰면 k 로 이름을 나눠 주세요)`);
      ks.set(name, p);
      if (p.zone != null && !['water', 'sand'].includes(p.zone)) rep.fail(`${a} props[${k}].zone: 'water'|'sand'`);
      if (p.zone != null && s.type !== 'find') rep.warn(`${a} props[${k}].zone: 찾기 장면에서만 써요(다른 장면은 x·y 그대로)`);
      if (p.ground != null && typeof p.ground !== 'boolean') rep.fail(`${a} props[${k}].ground: true/false`);
      if (p.flip != null && typeof p.flip !== 'boolean') rep.fail(`${a} props[${k}].flip: true/false`);
      if (p.hideBehind != null) {
        if (!isStr(p.hideBehind)) rep.fail(`${a} props[${k}].hideBehind: 가림 그림 id(글자) 필요`);
        if (s.type === 'story') rep.warn(`${a} props[${k}].hideBehind: 이야기 장면에선 튀어나올 정답이 없어 계속 숨어 있어요`);
      }
      if (p.tap) {
        taps++;
        const says = Array.isArray(p.tap.say) ? p.tap.say : [p.tap.say];
        if (!says.length || !says.every(isStr)) rep.fail(`${a} props[${k}].tap: say 없음 (글자 또는 글자 배열)`);
        if (p.tap.more != null && !isStr(p.tap.more)) rep.fail(`${a} props[${k}].tap.more: 글자여야 해요`);
        if (p.tap.anim && !ANIMS.has(p.tap.anim)) rep.fail(`${a} props[${k}].tap.anim '${p.tap.anim}' (허용: ${[...ANIMS].join('·')})`);
        if (s.type !== 'story') rep.warn(`${a} props[${k}].tap: 이야기 장면이 아니라서 누를 수 없어요(무시됨)`);
      }
    });
    // 세기 장면: 세는 그림과 같은 그림이 소품으로 따로 있으면 아이가 같이 세요 (T-032)
    if (s.type === 'count' && isStr(s.pic)) {
      const dup = (s.props || []).filter((p) => p.pic === s.pic || p.hideBehind === s.pic).map((p) => String(p.k || p.pic));
      if (dup.length) rep.fail(`${a}: 세는 그림 '${s.pic}' 과 같은 그림이 소품으로 무대에 따로 있어요 (${dup.join(', ')}) — 아이가 그것까지 세요. 소품을 빼거나 다른 그림으로 바꿔 주세요`);
    }
    // 정답 연출 onCorrect
    const oc = s.onCorrect;
    if (oc != null) {
      if (typeof oc !== 'object' || Array.isArray(oc)) rep.fail(`${a} onCorrect: { anim?, to?, fx?, target?, say?, swap? } 모양이어야 해요`);
      else {
        // enter: 밖에서 들어와 남는 그림. 이 k 는 to·target·swap·also 에서도 쓸 수 있어요.
        if (oc.enter != null) {
          const e = oc.enter;
          if (!e || typeof e !== 'object' || Array.isArray(e) || !isStr(e.pic)) rep.fail(`${a} onCorrect.enter: { pic, x, y, s, ground?, k? } 모양이어야 해요`);
          else {
            const bad = (n) => typeof e[n] !== 'number' || !(e[n] >= 0 && e[n] <= 100);
            if (bad('x')) rep.fail(`${a} onCorrect.enter.x: 0~100 숫자 필요`);
            if (e.ground !== true && bad('y')) rep.fail(`${a} onCorrect.enter.y: 0~100 숫자 필요 (ground:true 면 생략 가능)`);
            if (e.s != null && !(typeof e.s === 'number' && e.s > 0 && e.s <= 3)) rep.fail(`${a} onCorrect.enter.s: 0~3 크기 배율`);
            if (e.ground != null && typeof e.ground !== 'boolean') rep.fail(`${a} onCorrect.enter.ground: true/false`);
            if (e.k != null && !isStr(e.k)) rep.fail(`${a} onCorrect.enter.k: 이름(글자)`);
            const ek = String(e.k || e.pic);
            if (ks.has(ek)) rep.fail(`${a} onCorrect.enter: 이름 '${ek}' 이 장면 소품과 겹쳐요 (k 를 따로 적어 주세요)`);
            else ks.set(ek, e);
          }
        }
        if (oc.bg != null && !isStr(oc.bg)) rep.fail(`${a} onCorrect.bg: 배경 id(글자)`);
        if (s.type === 'story') rep.warn(`${a} onCorrect: 이야기 장면엔 정답이 없어 쓰이지 않아요`);
        if (oc.anim != null && !SHOW.has(oc.anim)) rep.fail(`${a} onCorrect.anim '${oc.anim}' (허용: ${[...SHOW].join('·')})`);
        if (oc.fx != null && !FX.has(oc.fx)) rep.fail(`${a} onCorrect.fx '${oc.fx}' (허용: ${[...FX].join('·')})`);
        if (oc.anim == null && oc.fx == null && oc.say == null && oc.enter == null && oc.bg == null) rep.warn(`${a} onCorrect: anim·fx·say·enter·bg 가 다 없어요`);
        // to 가 숫자면 도착 x%: target(또는 연출 대상 소품)이 거기까지 달려가 서요
        if (typeof oc.to === 'number') {
          if (!(oc.to >= 0 && oc.to <= 100)) rep.fail(`${a} onCorrect.to: 도착 x 는 0~100`);
          if (oc.target == null) rep.fail(`${a} onCorrect.to(숫자): 달려갈 소품 target 이 필요해요`);
          if (oc.anim === 'board') rep.fail(`${a} onCorrect.to(숫자): anim 'board' 와 함께 못 써요`);
        }
        // go: 분류를 끝내고 대사와 함께 떠나는 통
        if (oc.go != null) {
          const keys = new Set((s.bins || []).map((b) => String(b?.k)));
          if (s.type !== 'sort' || !Array.isArray(oc.go) || !oc.go.length || !oc.go.every((k) => keys.has(String(k)))) rep.fail(`${a} onCorrect.go: 분류 장면의 통 이름(bins.k) 배열이어야 해요`);
        }
        for (const key of ['to', 'target']) if (oc[key] != null && typeof oc[key] !== 'number' && !ks.has(String(oc[key]))) rep.fail(`${a} onCorrect.${key} '${oc[key]}': 이 장면에 그런 소품(k)이 없어요 (있는 것: ${[...ks.keys()].join(', ') || '없음'})`);
        if (oc.anim === 'board' && oc.to == null && oc.target == null) rep.fail(`${a} onCorrect.anim 'board': 날아가 들어갈 소품 to 가 필요해요`);
        if (oc.anim === 'board' && s.type === 'say') rep.warn(`${a} onCorrect.anim 'board': 따라 말하기엔 날아갈 카드가 없어요(무시됨)`);
        if (oc.anim === 'pop') {
          const who = ks.get(String(oc.target ?? s.answer ?? ''));
          const anyHid = [...ks.values()].some((p) => p.hideBehind);
          if (!(who ? who.hideBehind : anyHid)) rep.fail(`${a} onCorrect.anim 'pop': 튀어나올 숨은 소품(hideBehind)이 없어요${oc.target ? ` ('${oc.target}' 에 hideBehind 필요)` : ''}`);
        }
        if (oc.fx != null && oc.to == null && oc.target == null && !ks.size) rep.fail(`${a} onCorrect.fx: 효과를 받을 소품이 장면에 없어요`);
        if (oc.say != null && !isStr(oc.say)) rep.fail(`${a} onCorrect.say: 문장(글자) 필요`);
        if (oc.swap != null) {
          const sw = oc.swap;
          if (!sw || typeof sw !== 'object' || Array.isArray(sw) || !isStr(sw.k) || !isStr(sw.pic)) rep.fail(`${a} onCorrect.swap: { k, pic } 모양이어야 해요 (k: 소품 이름, pic: 바꿀 그림 id)`);
          else if (!ks.has(sw.k)) rep.fail(`${a} onCorrect.swap.k '${sw.k}': 이 장면에 그런 소품(k)이 없어요 (있는 것: ${[...ks.keys()].join(', ') || '없음'})`);
          // pic 이 next/art 에 있는지는 check-art 가 봐요(artNeeds 가 swap.pic 도 모아요)
        }
        if (oc.also != null) {
          if (!Array.isArray(oc.also)) rep.fail(`${a} onCorrect.also: [{ k, anim?, to? }] 배열이어야 해요`);
          else oc.also.forEach((x, j) => {
            if (!x || typeof x !== 'object' || x.k == null) { rep.fail(`${a} onCorrect.also[${j}]: k(소품 이름)가 필요해요`); return; }
            if (!ks.has(String(x.k))) rep.fail(`${a} onCorrect.also[${j}].k '${x.k}': 이 장면에 그런 소품(k)이 없어요 (있는 것: ${[...ks.keys()].join(', ') || '없음'})`);
            if (x.to != null && !ks.has(String(x.to))) rep.fail(`${a} onCorrect.also[${j}].to '${x.to}': 이 장면에 그런 소품(k)이 없어요`);
            if (x.anim != null && x.anim !== 'ride' && !ANIMS.has(x.anim)) rep.fail(`${a} onCorrect.also[${j}].anim '${x.anim}' (허용: ${[...ANIMS].join('·')}·ride)`);
            if (x.anim === 'ride' && (x.to == null || String(x.to) === String(x.k))) rep.fail(`${a} onCorrect.also[${j}]: ride 는 to(탈것 소품 k, 자기 말고)가 필요해요`);
            if (x.anim == null && x.to == null) rep.warn(`${a} onCorrect.also[${j}]: anim 도 to 도 없어요(기본 jump)`);
          });
        }
      }
    }
    if (s.type === 'story' && taps > 3) rep.fail(`${a}: 누를 수 있는 그림 ${taps}개 + 다음 버튼 = ${taps + 1}개 (화면당 최대 4개 → 누르는 그림은 3개까지)`);
    if (!TYPES_NOW.has(s.type)) { rep.fail(`${a}: 모르는 유형 '${s.type}'`); return; }
    if (s.type === 'spell') {
      for (const k of ['ask', 'hint', 'praise', 'word', 'pic']) if (!isStr(s[k])) rep.fail(`${a}: ${k} 없음`);
      const letters = [...String(s.word || '')];
      if (letters.length < 2 || letters.length > 4) rep.fail(`${a}: word '${s.word}' 는 2~4글자여야 해요`);
      if (w.lang === 'ko' ? !letters.every((c) => /[가-힣]/.test(c)) : !letters.every((c) => /[A-Za-z]/.test(c))) rep.fail(`${a}: word '${s.word}' 는 ${w.lang === 'ko' ? '한글 음절' : '알파벳'}만`);
      const bl = s.blanks;
      const okBlanks = Array.isArray(bl) && bl.length >= 1 && bl.length <= 2 && new Set(bl).size === bl.length && bl.every((b) => Number.isInteger(b) && b >= 0 && b < letters.length);
      if (!okBlanks) rep.fail(`${a}: blanks 는 0~${letters.length - 1} 사이 서로 다른 칸 1~2개`);
      const tiles = s.tiles;
      if (!Array.isArray(tiles) || tiles.length < 2 || tiles.length > 4 || !tiles.every((t) => typeof t === 'string' && [...t].length === 1)) rep.fail(`${a}: tiles 는 한 글자 조각 2~4개`);
      else if (okBlanks) {
        const left = tiles.slice();
        for (const b of bl) {
          const j = left.indexOf(letters[b]);
          if (j < 0) rep.fail(`${a}: tiles 에 ${b}번 빈칸의 정답 '${letters[b]}' 이 없어요 (칸마다 조각이 따로 있어야 해요)`);
          else left.splice(j, 1);
        }
        const answers = new Set(bl.map((b) => letters[b]));
        const other = tiles.filter((t) => !answers.has(t)).length;
        if (other < 1 || other > 2) rep.fail(`${a}: 정답이 아닌 조각 ${other}개 (1~2개)`);
      }
      if (s.on != null && !ks.has(String(s.on))) rep.fail(`${a}: on '${s.on}' 인 소품(k)이 없어요 (있는 것: ${[...ks.keys()].join(', ') || '없음'})`);
      if (oc?.anim === 'board') rep.warn(`${a} onCorrect.anim 'board': 글자 맞추기엔 날아갈 카드가 없어요(무시됨)`);
    }
    if (s.type === 'letter') {
      for (const k of ['ask', 'hint', 'praise', 'word', 'pic', 'letter']) if (!isStr(s[k])) rep.fail(`${a}: ${k} 없음`);
      if (!['balloon', 'bubble', 'star'].includes(s.carrier)) rep.fail(`${a}: carrier '${s.carrier}' (balloon·bubble·star)`);
      const tl = s.tiles;
      if (!Array.isArray(tl) || tl.length !== 3 || new Set(tl).size !== 3 || !tl.every((t) => typeof t === 'string' && [...t].length === 1)) rep.fail(`${a}: tiles 는 서로 다른 한 글자 3개`);
      else {
        if (!tl.includes(s.letter)) rep.fail(`${a}: letter '${s.letter}' 가 tiles 에 없어요`);
        for (const t of tl) if (!isStr(s.names?.[t])) rep.fail(`${a}: names['${t}'] (읽는 말)이 없어요`);
        for (const pair of [['ㅂ', 'ㅁ'], ['b', 'd'], ['p', 'q'], ['6', '9']]) if (pair.every((c) => tl.includes(c))) rep.fail(`${a}: 헷갈리는 글자 ${pair.join('/')} 를 함께 두지 않아요`);
      }
    }
    if (s.type === 'trace') {
      for (const k of ['ask', 'hint', 'praise', 'mover', 'to']) if (!isStr(s[k])) rep.fail(`${a}: ${k} 없음`);
      if (!['hill', 'wave', 'zigzag', 'loop', 'line'].includes(s.path)) rep.fail(`${a}: path '${s.path}' (hill·wave·zigzag·loop·line)`);
      if (!['road', 'water', 'stars'].includes(s.look)) rep.fail(`${a}: look '${s.look}' (road·water·stars)`);
      for (const k of ['mover', 'to']) if (isStr(s[k]) && !ks.has(s[k])) rep.fail(`${a}: ${k} '${s[k]}' 인 소품(k)이 없어요 (있는 것: ${[...ks.keys()].join(', ') || '없음'})`);
      if (s.mover === s.to) rep.fail(`${a}: mover 와 to 가 같아요`);
      const m = ks.get(s.mover);
      if (m && (m.hideBehind || m.on != null)) rep.fail(`${a}: mover 는 숨거나 타 있으면 안 돼요`);
    }
    if (s.type === 'write') {
      for (const k of ['name', 'word', 'pic', 'ask', 'hint', 'praise', 'mover', 'letter']) if (!isStr(s[k])) rep.fail(`${a}: ${k} 없음`);
      if (isStr(s.letter) && !Object.hasOwn(STROKES, s.letter)) rep.fail(`${a}: letter '${s.letter}' 는 strokes.js 에 없는 글자 (${Object.keys(STROKES).join(' ')})`);
      else if (isStr(s.letter) && !/^[1-9]$/.test(s.letter) && /[a-z]/.test(s.letter) !== (w.lang === 'en')) rep.fail(`${a}: letter '${s.letter}' 가 월드 언어(${w.lang})와 달라요`);
      if (!['road', 'water', 'stars'].includes(s.look)) rep.fail(`${a}: look '${s.look}' (road·water·stars)`);
      if (isStr(s.mover) && !ks.has(s.mover)) rep.fail(`${a}: mover '${s.mover}' 인 소품(k)이 없어요 (있는 것: ${[...ks.keys()].join(', ') || '없음'})`);
      const m = ks.get(s.mover);
      if (m && (m.hideBehind || m.on != null)) rep.fail(`${a}: mover 는 숨거나 타 있으면 안 돼요`);
    }
    if (s.type === 'find') {
      if (!isStr(s.hint)) rep.fail(`${a}: hint 없음`);
      if (s.praise != null && !isStr(s.praise)) rep.fail(`${a}: praise 는 글자`);
      const tg = s.targets;
      if (!Array.isArray(tg) || tg.length < 1 || tg.length > 3 || new Set(tg).size !== tg.length) rep.fail(`${a}: targets 는 서로 다른 소품 이름 1~3개`);
      else for (const k of tg) {
        const p = ks.get(String(k));
        if (!p) rep.fail(`${a}: targets '${k}' 인 소품(k)이 없어요 (있는 것: ${[...ks.keys()].join(', ') || '없음'})`);
        else if (!isStr(p.found)) rep.fail(`${a}: 찾을 소품 '${k}' 에 found 대사가 없어요`);
      }
    }
    if (s.type === 'sort') {
      if (!isStr(s.hint)) rep.fail(`${a}: hint 없음`);
      if (s.praise != null && !isStr(s.praise)) rep.fail(`${a}: praise 는 글자`);
      const bins = Array.isArray(s.bins) ? s.bins : [], items = Array.isArray(s.items) ? s.items : [];
      if (bins.length < 1 || bins.length > 2) rep.fail(`${a}: bins 는 1~2개`);
      if (items.length < 2 || items.length > 4) rep.fail(`${a}: items 는 2~4개`);
      const keys = new Set();
      bins.forEach((b, j) => {
        if (!isStr(b?.k) || !isStr(b?.pic)) rep.fail(`${a} bins[${j}]: k·pic 필요`);
        if (keys.has(b?.k)) rep.fail(`${a} bins[${j}]: k '${b.k}' 가 겹쳐요`);
        keys.add(b?.k);
        if (b?.label != null && !isStr(b.label)) rep.fail(`${a} bins[${j}].label: 글자`);
        if (b?.s != null && (!isNum(b.s) || b.s < 0.5 || b.s > 1.5)) rep.fail(`${a} bins[${j}].s: 0.5~1.5 크기 비율`);
        if (b?.swap != null && !isStr(b.swap)) rep.fail(`${a} bins[${j}].swap: 그림 id(글자) — 처음 담기면 바뀔 그림`);
      });
      items.forEach((it, j) => {
        if (!isStr(it?.pic)) rep.fail(`${a} items[${j}]: pic 필요`);
        if (it?.s != null && (!isNum(it.s) || it.s <= 0)) rep.fail(`${a} items[${j}].s: 0보다 큰 숫자`);
        if (it?.say != null && !isStr(it.say)) rep.fail(`${a} items[${j}].say: 글자`);
        if (it?.to != null && !keys.has(it.to)) rep.fail(`${a} items[${j}].to '${it.to}': 그런 통(bins.k)이 없어요`);
        if (it?.to == null && bins.length > 1) rep.fail(`${a} items[${j}]: 통이 둘이면 모든 물건에 to 가 필요해요`);
      });
      items.forEach((it, j) => { if (!isStr(it?.say)) rep.warn(`${a} items[${j}]: say 가 없어 집어도 이름을 말하지 않아요`); });
      if (!items.some((it) => it?.to != null)) rep.fail(`${a}: 통에 넣을 물건(to)이 하나도 없어요`);
      for (const b of bins) if (!items.some((it) => it?.to === b?.k)) rep.warn(`${a}: 통 '${b?.k}' 에 넣을 물건이 없어요`);
    }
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
      // from(M2 R8): 하나 더/하나 빼기
      if (s.from != null) {
        if (!Number.isInteger(s.from) || s.from < 1 || s.from > max) rep.fail(`${a}: from=${s.from} (1~${max})`);
        else if (Math.abs(s.from - s.n) !== 1) rep.fail(`${a}: from=${s.from} 은 n=${s.n} 과 하나 차이여야 해요`);
        if (s.choices == null) rep.fail(`${a}: from 은 choices 와 함께만 써요`);
      }
    } else if (s.from != null) rep.fail(`${a}: from 은 세기(count) 장면에서만 써요`);
  });
  // 영어 월드는 영어로만
  if (w.lang === 'en') for (const t of levelTexts(lv)) if (HANGUL.test(t.text)) rep.fail(`${at} ${t.where}: 영어 월드 문장에 한글 "${t.text}"`);
}

export default async function run({ browser, url, sink }) {
  const rep = new Report('데이터 검사');
  const { data, page, ctx } = await collect(browser, url, { sink });
  // cover(판 대표 그림) id 가 next/art 에 있는지
  for (const [id, lv] of Object.entries(data.levels)) {
    if (typeof lv?.cover !== 'string' || lv.cover === 'host') continue;
    if (!(await page.evaluate((c) => window.__QA.art('pic', c), lv.cover))) rep.fail(` 판 ${id}: cover '${lv.cover}' 그림이 next/art 에 없어요`);
  }
  for (const [id, lv] of Object.entries(data.levels)) for (const s of lv?.scenes || []) {
    const bg = s.onCorrect?.bg;
    if (typeof bg === 'string' && !(await page.evaluate((c) => window.__QA.art('scene', c), bg))) rep.fail(` 판 ${id}: onCorrect.bg '${bg}' 배경이 next/art 에 없어요`);
  }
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
