// 시작점: 화면 라우터 + QA 훅.
import * as store from './store.js';
import * as audio from './audio.js';
import * as mic from './mic.js';
import * as ui from './ui.js';
import { loadArt } from './artlib.js';
import { loadContent, C, world as getWorld } from './content.js';
import { qalog } from './qalog.js';
import { setScale, Aborted } from './timing.js';
import { installQA } from './qa.js';
import { live } from './live.js';

import start from './screens/start.js';
import home from './screens/home.js';
import map from './screens/map.js';
import levels from './screens/levels.js';
import play from './screens/play.js';
import complete from './screens/complete.js';
import gate from './screens/gate.js';
import parent from './screens/parent.js';
import stickers from './screens/stickers.js';

const SCREENS = { start, home, map, levels, play, complete, gate, parent, stickers };
const params = new URLSearchParams(location.search);

let cur = { id: null, ctl: null, params: null };
let view;
export const app = { session: { greeted: false, started: false } };

// 화면 옮기기. 이전 화면의 대기·소리는 모두 끊어요.
export function go(id, p = {}) {
  const S = SCREENS[id];
  if (!S) throw new Error('없는 화면: ' + id);
  if (cur.ctl) cur.ctl.abort();
  audio.stop();
  audio.cancelPendingMusic();
  live.scene = null;
  const ctl = new AbortController();
  cur = { id, ctl, params: p };
  document.body.dataset.screen = id;
  view.className = 'view view-' + id;
  view.innerHTML = '';
  view.scrollTop = 0;
  const nav = { go, signal: ctl.signal, app, say: sayFor, params: p };
  Promise.resolve()
    .then(() => S.mount(view, p, nav))
    .catch((e) => { if (!(e instanceof Aborted)) { console.error(e); } })
    .finally(() => scheduleAudit());
  scheduleAudit();
}
export function screenId() { return cur.id; }

// 월드 언어로 말하기. worldId 가 없으면 홈(한국어, 'ko' 나레이터).
export function sayFor(worldId, text) {
  const w = worldId ? getWorld(worldId) : null;
  return audio.say(worldId || 'ko', text, w ? w.lang : 'ko');
}

let auditT = null;
function scheduleAudit() {
  clearTimeout(auditT);
  auditT = setTimeout(() => { if (cur.id) ui.audit(cur.id, SCREENS[cur.id].exempt); }, 120);
}

async function boot() {
  view = document.getElementById('view');
  const root = document.getElementById('app');
  ui.mountFrame(root);
  ui.secondFingerTaps();
  if (params.get('fast')) setScale(Number(params.get('fast')) || 1);
  if (params.get('skipaudio')) audio.setSkip(true);
  if (params.get('mic')) mic.setFake(params.get('mic'));
  if (params.get('giveup') === '0') live.noGiveUp = true; // 테스트용: 3번 다시 말한 뒤 주인공이 대신 보여 주기를 끔
  await Promise.all([loadContent({ forceSample: params.get('sample') === '1' }), loadArt(), audio.init()]);
  store.rollDay();
  new MutationObserver(scheduleAudit).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  addEventListener('resize', scheduleAudit);
  installQA({ go, screenId, current: () => cur, app });
  go('start');
  document.documentElement.dataset.ready = '1';
  if ('serviceWorker' in navigator && !navigator.webdriver && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

boot().catch((e) => console.error(e));
export { C, qalog };
