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
import { bodyRect } from './bbox.js';

export function installQA({ go, screenId }) {
  const QA = {
    version: 2,
    screen: () => screenId(),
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
          hid: el.classList.contains('hid'), popped: el.classList.contains('popped'), cover: !!el.querySelector('.cover'), ...R(el),
          body: (() => { const b = bodyRect(el, live.scene?.world); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h) }; })() })),
        count: [...st.querySelectorAll('.count-item')].map(R), countLayout: live.count || null,
        choices: [...document.querySelectorAll('.choice')].map(R),
      };
    },
    font: async () => { try { await document.fonts.ready; return { jua: document.fonts.check('20px Jua', '가'), baloo: document.fonts.check('20px "Baloo 2"', 'A') }; } catch { return null; } },
    gateCode: () => (live.gate ? live.gate.slice() : null),
    vkey,
    voiceURL: (world, text) => audio.voiceURL(world, text),
  };
  window.__QA = QA;
}
