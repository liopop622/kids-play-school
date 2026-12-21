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

export function installQA({ go, screenId }) {
  const QA = {
    version: 1,
    screen: () => screenId(),
    scene: () => (screenId() === 'play' && live.scene ? { ...live.scene } : null),
    targets: () => ui.targets(),
    skipAudio: (on = true) => { audio.setSkip(on); return audio.skipping(); },
    fakeMic: (result) => mic.setFake(result),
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
    gateCode: () => (live.gate ? live.gate.slice() : null),
    vkey,
    voiceURL: (world, text) => audio.voiceURL(world, text),
  };
  window.__QA = QA;
}
