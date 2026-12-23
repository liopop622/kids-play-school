// 대사 검수 목록: 지금 보이는 판의 모든 대사를 아이가 듣는 순서대로 뽑아요.
// review.html(브라우저)과 review.mjs(글 파일 만들기)가 함께 써요.
import { WORLDS } from '../../content/worlds.js';
import { BANK } from '../../content/bank.js';
import { DEFAULT_LINES } from '../../src/lines.js';
import { vkey } from '../../src/vkey.js';

const NAMES = { ko: '한글 마을', en: '영어 바다', num: '숫자 우주' };
const COMMON = { retry: '틀렸을 때', sayCue: '따라 말하기 신호', sayAgain: '한 번 더 말하기', tapCue: '마이크가 없을 때', together: '같이 하기',
  nextCue: '다음 장면 권유', tapMore: '더 눌러 보기 권유', doneCue: '다음 판 권유', welcomeBack: '다시 온 날 인사', hello: '첫 화면 인사',
  unlock: '새 지역 열림', locked: '잠긴 지역', gate: '부모 확인' };

const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]).filter((t) => typeof t === 'string' && t.trim());

function sceneRows(sc) {
  const rows = [];
  const add = (label, v) => { for (const t of arr(v)) rows.push([label, t]); };
  add('이야기', sc.say);
  for (const p of sc.props || []) { add('누르면', p.tap?.say); add('눌러 보라고 권할 때', p.tap?.more); }
  add('질문', sc.ask);
  if (sc.type === 'letter') for (const [ch, t] of Object.entries(sc.names || {})) add(`${ch === sc.letter ? '찾는 ' : ''}글자 ${ch} 를 누르면`, t);
  if (sc.type === 'write') add(`글자 ${sc.letter} 를 다 그리면`, sc.name);
  add(sc.type === 'letter' ? '맞힌 뒤 낱말' : sc.type === 'write' ? '그린 뒤 낱말' : '따라 말할 말', sc.word);
  for (const p of sc.props || []) add('찾았을 때', p.found);
  for (const b of sc.bins || []) add('담는 곳', b.label);
  for (const it of sc.items || []) add('물건을 들 때', it.say);
  if (sc.type !== 'letter') add('글자 조각', sc.tiles);
  add(sc.type === 'trace' ? '길 긋기 힌트' : sc.type === 'write' ? '글자 그리기 힌트' : '힌트', sc.hint);
  add('칭찬', sc.praise);
  add('정답 뒤', sc.onCorrect?.say);
  return rows;
}

// → [{ id, title, sub, groups: [{ name, rows: [{ key, label, text }] }] }]
export async function reviewList() {
  const out = [];
  for (const w of WORLDS) {
    const row = ([label, text]) => ({ key: vkey(w.id, text.trim()), label, text: text.trim() });
    const stickers = new Set();
    for (const r of w.regions) for (const id of r.levels || []) {
      const lv = (await import(`../../content/levels/${id}.js`)).default;
      stickers.add(lv.sticker);
      const groups = [{ name: '시작', rows: [['제목', lv.title], ['여는 말', lv.intro]].filter(([, t]) => t).map(row) }];
      lv.scenes.forEach((sc, i) => groups.push({ name: `장면 ${i + 1}`, rows: sceneRows(sc).map(row) }));
      groups.push({ name: '끝', rows: [['닫는 말', lv.outro]].filter(([, t]) => t).map(row) });
      out.push({ id, world: w.id, title: lv.title, sub: `${NAMES[w.id]} · ${r.name}`, groups });
    }
    const L = DEFAULT_LINES[w.lang];
    const parentOnly = w.id === 'ko' ? [] : ['hello', 'gate'];
    const common = Object.entries(COMMON).filter(([k]) => L[k] && !parentOnly.includes(k)).map(([k, label]) => row([label, L[k]]));
    const words = [...new Set(Object.values(BANK[w.id] || {}).flat().filter((b) => stickers.has(b.pic)).map((b) => b.word))];
    out.push({ id: w.id + '-common', world: w.id, title: '여러 판에서 함께 쓰는 말', sub: NAMES[w.id], groups: [
      { name: '안내', rows: common },
      { name: '숫자 세기', rows: L.numbers.map((n) => row(['숫자', n])) },
      { name: '지역 이름', rows: w.regions.filter((r) => (r.levels || []).length).map((r) => row(['지역', r.name])) },
      { name: '스티커 이름', rows: words.map((t) => row(['스티커', t])) },
    ] });
  }
  return out;
}
// 녹음을 기계가 받아쓴 글이 대사와 많이 다르면 먼저 들어 볼 문장이에요.
export const doubtful = (m) => !!m && m.cer >= 0.15;
