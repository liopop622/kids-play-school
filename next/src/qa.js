// window.__QA — 테스트 플레이 봇이 쓰는 훅. 항상 켜 둬요(화면에는 영향 없음).
import * as store from './store.js';
import * as audio from './audio.js';
import * as mic from './mic.js';
import * as ui from './ui.js';
import * as art from './artlib.js';
import { C, level } from './content.js';
import { qalog } from './qalog.js';
import { live } from './live.js';
import { setScale } from './timing.js';
import { vkey } from './vkey.js';
import { bodyRect, visRect } from './bbox.js';

export function installQA({ go, screenId }) {
  const QA = {
    version: 2,
    // 스티커북: 지금 쪽의 월드와 칸(채움·새것). 검사용.
    stickerBook: () => (screenId() === 'stickers' && live.book ? { ...live.book } : null),
    screen: () => screenId(),
    // 홈 준비 완료: 홈 화면 애니메이션이 자리 잡은 뒤 true (봇이 기다림)
    screenReady: () => (screenId() === 'home' ? live.homeReady === true : screenId() != null),
    scene: () => (screenId() === 'play' && live.scene ? { ...live.scene } : null),
    targets: () => ui.targets(),
    skipAudio: (on = true) => { audio.setSkip(on); return audio.skipping(); },
    fakeMic: (result) => mic.setFake(result),
    fakeSpeech: (ms) => { audio.setSkip(false); return audio.setFakeSpeech(ms); }, // 말하기마다 ms 걸림(실제 소리 없음)
    clock: (iso) => { const r = store.setClock(iso); ui.refreshStars(); return { ...r, today: store.dayOf() }; },
    reset: () => {
      store.resetAll();
      qalog.said.length = 0; qalog.violations.length = 0; qalog.events.length = 0;
      qalog.missingArt.clear(); qalog.missingVoice.clear(); qalog.missingSfx.clear();
      live.scene = null;
      ui.refreshStars();
      go('start');
      return true;
    },
    // ---- 더 있는 것 ----
    giveUp: (on = true) => { live.noGiveUp = !on; return !live.noGiveUp; }, // 3번 다시 말한 뒤 주인공이 대신 보여 주기
    water: () => live.water || null,
    fast: (factor = 1) => { setScale(factor); return factor; },
    go: (id, p) => go(id, p),
    state: () => store.snapshot(),
    stars: () => store.stars(),
    log: () => ({
      said: qalog.said.slice(), violations: qalog.violations.slice(), events: qalog.events.slice(),
      missingArt: [...qalog.missingArt], missingVoice: [...qalog.missingVoice], missingSfx: [...qalog.missingSfx],
    }),
    clearLog: () => { qalog.said.length = 0; qalog.events.length = 0; return true; },
    content: () => ({ source: C.source, worlds: C.worlds, bank: C.bank, lines: C.lines }),
    level: async (id) => level(id),
    art: (kind, ...a) => art.has(kind, ...a),
    artLoaded: () => art.artLoaded(),
    decorOffSupported: () => art.decorOffSupported(),
    artIds: () => art.artIds(),
    // 무대 배치(검사용): 무대·보기 칸 크기, 바닥선, 소품마다 위치·크기·숨음 상태
    stage: () => {
      const st = document.querySelector('.stage');
      if (!st) return null;
      const R = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
      const tray = document.querySelector('.tray');
      return {
        vw: innerWidth, vh: innerHeight, stage: R(st), tray: tray ? R(tray) : null, ground: live.ground || null,
        host: (() => { const e = st.querySelector('.stage-host'); return e && !e.hidden ? R(e) : null; })(),
        props: [...st.querySelectorAll('.prop')].map((el) => ({ k: el.dataset.k, pic: el.dataset.pic, ground: el.classList.contains('ground'),
          water: !!el.dataset.water, front: el.classList.contains('host-front'),
          hid: el.classList.contains('hid'), popped: el.classList.contains('popped'), cover: !!el.querySelector('.cover'), ...R(el),
          body: (() => { const b = bodyRect(el, live.scene?.world); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) }; })(),
          // vis: 눈에 보이는 자리(숨은 소품은 가림 그림), shift: 엔진이 무대 안으로 옮긴 x(px)
          vis: (() => { const b = visRect(el, live.scene?.world); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) }; })(),
          shift: Number(el.dataset.shift || 0) })),
        count: [...st.querySelectorAll('.count-item')].map(R), countLayout: live.count || null,
        // 세기 번호표: 물건 상자와 번호표 자리, 번호표 한가운데에서 맨 위에 보이는 것이 번호표인지
        badges: [...st.querySelectorAll('.count-item .badge')].map((b) => { const r = b.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return { ...R(b), text: b.textContent, onTop: top === b || b.contains(top), box: R(b.parentElement) }; }),
        // 분류: 통·물건의 눈에 보이는 몸통
        sort: (() => {
          const box = (el) => { const b = bodyRect(el, live.scene?.world); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) }; };
          const bins = [...st.querySelectorAll('.sort-bin')];
          return bins.length ? { bins: bins.map(box), items: [...st.querySelectorAll('.sort-item')].map(box) } : null;
        })(),
        bg: live.scene?.bg || null, decorOff: !!live.scene?.decorOff, u: live.scene?.spell?.u ?? null,
        choices: [...document.querySelectorAll('.choice')].map(R),
      };
    },
    font: async () => { try { await document.fonts.ready; return { jua: document.fonts.check('20px Jua', '가'), baloo: document.fonts.check('20px "Baloo 2"', 'A') }; } catch { return null; } },
    gateCode: () => (live.gate ? live.gate.slice() : null),
    vkey,
    // 말한 대사(qalog.said) 전체가 실제로 걸릴 시간(ms). from 은 qalog.said 의 시작 번호(기본 0). 녹음 길이 기준, 소리는 내지 않음.
    speechMs: async (from = 0, dedupe = false) => {
      let said = qalog.said.slice(from);
      if (dedupe) said = said.filter((x, i) => !(i && said[i - 1].text === x.text && said[i - 1].world === x.world)); // 빠른 배율에서 겹쳐 나온 같은 대사 한 번만
      let ms = 0, est = 0;
      for (const x of said) { const r = await audio.voiceMs(x.world, x.text, C.worlds.find((w) => w.id === x.world)?.lang || 'ko'); ms += r.ms; if (r.src !== 'mp3') est++; }
      return { n: said.length, ms, estimated: est, next: qalog.said.length };
    },
    voiceURL: (world, text) => audio.voiceURL(world, text),
  };
  window.__QA = QA;
}
