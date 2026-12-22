// 스티커북: 화면 전체가 한 장면. 월드마다 한 쪽(판 하나에 자리 하나), 받은 스티커는 흰 테두리 그림,
// 아직 못 받은 자리는 흐린 그림자. 누르면 통통 튀고 이름을 읽어요. 아래 주인공 셋이 쪽 넘기기.
// 누를 곳: 주인공(최대 3) + 스티커 묶음 하나 = 4.
import { h, tap, btn, frame, anim } from '../ui.js';
import * as audio from '../audio.js';
import * as store from '../store.js';
import { pic, host, scene as sceneArt, has as hasArt } from '../artlib.js';
import { fitViewBox } from '../bbox.js';
import { live } from '../live.js';
import { C, level as loadLevel, stickerOf } from '../content.js';
import { MENU } from './home.js';

const ORDER = ['ko', 'en', 'num'];
const ALIAS = { 'bus-full': 'bus', 'cake-ten': 'cake' };

// 은행에서 그림의 낱말 찾기. 녹음이 있는 것만(기기 목소리로 대신 읽지 않아요). 영어 월드는 영어 은행만.
function wordOf(w, id) {
  const banks = w.lang === 'en' ? [C.bank.en] : [C.bank[w.id], C.bank.ko];
  for (const pid of [id, ALIAS[id]].filter(Boolean)) {
    for (const bank of banks) {
      for (const list of Object.values(bank || {})) {
        for (const e of list) if (e.pic === pid && audio.voiceURL(w.id, e.word)) return e.word;
      }
    }
  }
  return null;
}

export default {
  id: 'stickers',
  async mount(view, p, nav) {
    live.book = null;
    frame({ home: 'tap', onHome: () => nav.go('home') });
    audio.music('home');
    const show = store.settings().worlds;
    const worlds = C.worlds.filter((w) => !show || show.includes(w.id)).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id)).slice(0, 3);
    const books = await Promise.all(worlds.map(async (w) => {
      const ids = (w.regions || []).flatMap((r) => r.levels || []);
      const lvs = await Promise.all(ids.map(loadLevel));
      return { w, slots: lvs.map((lv) => lv && { id: lv.id, pic: stickerOf(lv) }).filter((s) => s && s.pic) };
    }));
    if (nav.signal.aborted || !books.length) return;

    const done = store.progress().levels;
    const got = store.stickers();
    const has = (s) => !!done[s.id]?.done && got.includes(s.pic);
    const fresh = (s) => has(s) && !done[s.id].seen;
    // 처음 펼치는 쪽: 새 스티커가 있는 쪽 → 스티커가 있는 쪽 → 첫 쪽
    let cur = books.findIndex((b) => b.slots.some(fresh));
    if (cur < 0) cur = books.findIndex((b) => b.slots.some(has));
    cur = Math.max(0, cur);

    const bg = h('div', { class: 'stage-bg book-bg' });
    const sign = h('h1', { class: 'title book-title' });
    const sheet = h('div', { class: 'book-sheet' });
    const tabs = h('div', { class: 'book-tabs' });
    const buttons = books.map((b, i) => {
      const t = btn('page:' + b.w.id, 'book-tab', host(b.w.id, 'happy'), () => { if (i !== cur) { audio.sfx('page'); open(i); } }, { label: MENU[b.w.id] || b.w.name });
      tabs.append(t);
      return t;
    });
    view.append(bg, sign, sheet, tabs);

    function open(i) {
      cur = i;
      const { w, slots } = books[i];
      view.dataset.world = w.id;
      // 아트의 책 배경(book-ko·en·num)이 있으면 그것, 없으면 지금처럼 월드 첫 지역 배경
      const paged = hasArt('scene', 'book-' + w.id);
      const id = paged ? 'book-' + w.id : w.regions[0].bg;
      bg.classList.toggle('paged', paged);
      bg.innerHTML = '';
      bg.append(h('div', { class: 'bg-pic', 'data-bg': id, html: sceneArt(id, { decor: false }) }));
      sign.textContent = MENU[w.id] || w.name;
      buttons.forEach((t, k) => { t.classList.toggle('now', k === i); t.setAttribute('aria-pressed', String(k === i)); });
      sheet.innerHTML = '';
      sheet.classList.toggle('nine', slots.length <= 9);
      const news = [];
      slots.forEach((s, k) => {
        const mine = has(s);
        const art = h('div', { class: 'st-art', html: pic(s.pic) });
        const cell = h('div', { class: 'st-slot' + (mine ? ' got' : ' empty'), 'data-level': s.id, 'data-pic': s.pic, style: { '--tilt': ((k * 7) % 5 - 2) * 3 + 'deg', '--d': k * 35 + 'ms' } }, art);
        if (mine) {
          const word = wordOf(w, s.pic);
          tap(art, 'sticker:' + s.id, () => {
            anim(art, 'boing', 800);
            audio.sfx('tap');
            if (word) nav.say(w.id, word).catch(() => {});
          }, { group: 'stickers', label: word || '스티커' });
          if (fresh(s)) {
            news.push(s.id);
            cell.classList.add('fresh');
            for (let n = 0; n < 6; n++) cell.append(h('i', { class: 'book-spark', 'aria-hidden': 'true', style: { '--dx': Math.cos(n * Math.PI / 3).toFixed(2), '--dy': Math.sin(n * Math.PI / 3).toFixed(2) } }));
          }
        }
        sheet.append(cell);
        fitViewBox(art);
      });
      live.book = { world: w.id, slots: slots.length, got: slots.filter(has).length, fresh: news.slice() };
      if (news.length) {
        audio.sfx('star');
        store.markStickersSeen(news);
        for (const id of news) done[id].seen = true;
      }
    }
    open(cur);
  },
};
