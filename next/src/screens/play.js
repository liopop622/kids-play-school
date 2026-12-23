// 이야기 플레이: 장면 6개, 위쪽 진행 점, 다시 듣기, 집 버튼은 길게 눌러야 나감.
// 문제 유형: story · pick · say · count · find · sort(findsort.js) · spell(spell.js) · letter(letter.js) · trace(trace.js) · write(write.js).
// 공통 반응: 정답 = 칭찬 + 장면 움직임(onCorrect) + 별 1개 / 오답 = 흔들림 + "다시 해 볼까?"(감점 없음)
//           2번 틀리면 정답 반짝 / 8초 무반응이면 문제 다시 말하기(최대 3번)
// 무대: 세로는 화면 높이 약 62%, 보기 칸은 남은 공간 가운데. 소품 크기는 무대에 비례(style.css --u).
import { h, tap, btn, frame, setDots, setReplay, replay, refreshStars, flyStar, anim } from '../ui.js';
import { ICON } from '../icons.js';
import * as audio from '../audio.js';
import * as mic from '../mic.js';
import * as store from '../store.js';
import { pic, host, scene as sceneArt, ground as groundOf, water as waterOf, waterSpan as waterSpanOf, decorOffSupported, busWindows } from '../artlib.js';
import { C, level as loadLevel, world as getWorld, lines, stickerOf } from '../content.js';
import { checkUnlocks, rating } from '../progress.js';
import { T, wait, guard, Aborted } from '../timing.js';
import { live } from '../live.js';
import { ev } from '../qalog.js';
import { bodyOf, bodyRect, visRect, coveredRatio, shownRatio } from '../bbox.js';
import { findType, sortType } from './findsort.js';
import { spellType } from './spell.js';
import { letterType } from './letter.js';
import { traceType } from './trace.js';
import { writeType } from './write.js';
import { seatAt, seatStyle, isWheel, spinWheel, WHEEL_MS } from '../seats.js';

export const IDLE_MS = 8000;
export const MAX_REPROMPT = 3;
export const LISTEN_MS = 5000;
export const ANIMS = ['bounce', 'jump', 'wiggle', 'shake', 'spin', 'go'];
// also 의 anim:'ride'(to 필수): 소품이 탈것에 타고 함께 움직여요. 버스 창에 보이는 '친구'는 동물(은행 cat:'animal', 색 붙은 id 포함).
const FRIENDS = ['dog', 'cat', 'rabbit', 'bear', 'duck', 'lion', 'elephant', 'cow', 'pig', 'bird', 'chick', 'fish', 'crab', 'turtle', 'octopus', 'whale'];
function isFriend(id) {
  const base = String(id || '').split('-')[0];
  if (FRIENDS.includes(base)) return true;
  return Object.values(C.bank || {}).some((w) => Object.values(w || {}).some((l) => (l || []).some((x) => x.pic === id && x.cat === 'animal')));
}
const busKey = (id) => (id === 'bus' ? 'ko' : String(id));
const hasWindows = (id) => !!id && id !== 'bus-full' && busWindows(id).length > 0;
// 버스에 탄 친구 자리: 그림의 창 칸 + 모자라면 마지막 두 칸 간격을 이어 지붕에(4명까지 모두 보이게)
const MAX_RIDERS = 4;
function riderSlots(id) {
  const w = busWindows(id).slice();
  while (w.length >= 2 && w.length < MAX_RIDERS) {
    const a = w[w.length - 2], b = w[w.length - 1];
    w.push({ x: Math.min(1 - b.w, b.x + (b.x - a.x)), y: b.y + Math.min(0, b.y - a.y) - 0.05, w: b.w, h: b.h });
  }
  return w;
}
// 탈것: 주인공을 가리면 옮기고(폰 세로), 육지 탈것은 탄 친구를 지붕 뒤에 앉혀요(얼굴을 덮지 않게)
const VEHICLE = /^(bus|truck|car|train|firetruck|boat|airplane|rocket|ambulance)(-|$)/;
const LAND = /^(bus|truck|car|train|firetruck|ambulance)(-|$)/;
// 하늘의 것(땅에 안 붙이고 y 40 이하로 적은 것): 큰 가로 화면에서 지평선 아래로 내려오지 않게
const SKY = /^(airplane|bird|balloon|sun|cloud|butterfly|kite|moon)(-|$)/;
export const SHOW_ANIMS = ['board', 'pop', 'jump'];
export const FX = ['go', 'launch', 'splash', 'grow', 'fill'];
// 주인공이 이미 타고 있는 그림(동물 탄 버스 등): 이 그림이 무대에 있으면 구석 안내 캐릭터는 숨겨요. 장면에 hostHidden:true 를 적어도 숨겨요.
export const HOST_ABOARD = ['bus-full'];
const FLOOR_FADE = 36; // 배경 아래끝과 바닥색이 겹쳐 번지는 높이(style.css .bg-floor 와 같음)
const FX_MS = { go: 1300, launch: 1400, splash: 900, grow: 700, fill: 1000 };

// 찾기 장면에서 물 위에 놓는 소품
export const inWater = (p) => (p.zone || (p.hideBehind === 'wave' || p.pic === 'boat' ? 'water' : null)) === 'water';
function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

// 판에서 읽을 모든 문장(미리 불러오기용)
export function levelTexts(lv, L) {
  const t = [lv.title, lv.intro, lv.outro, L.retry, L.sayCue, L.sayAgain, L.tapCue, L.together, L.nextCue, L.tapMore, ...L.numbers];
  for (const s of lv.scenes) {
    t.push(s.say, s.ask, s.hint, s.praise, s.word, s.onCorrect?.say);
    // 글자 찾기의 글자는 names 의 말로 읽어요
    if (s.type === 'letter') t.push(...Object.values(s.names || {}));
    else t.push(...(s.tiles || []));
    for (const x of s.items || []) t.push(x.say);
    for (const x of s.bins || []) t.push(x.label);
    for (const p of s.props || []) { t.push(p.found); if (p.tap) t.push(...[].concat(p.tap.say), p.tap.more); }
  }
  return t.filter(Boolean);
}

// 5 이하 개수 고르기 숫자 카드의 색(숫자마다 조금씩 달라요). 6 이상 카드는 글자색 그대로.
const NUM_COLORS = ['#D9560F', '#1C7F5A', '#1F6FC0', '#7A4FD0', '#C2417A'];

export default {
  id: 'play',
  async mount(view, p, nav) {
    const signal = nav.signal;
    const lv = await loadLevel(p.level);
    if (signal.aborted) return;
    if (!lv) return nav.go('home');
    const w = getWorld(lv.world) || { id: lv.world, lang: 'ko', colors: [] };
    const L = lines(w.lang);
    if (w.lang === 'en') view.classList.add('lang-en');
    const say = (text) => guard(nav.say(w.id, text), signal);
    const st = { riders: {}, tapped: new Set(), mistakes: 0, helped: 0, gained: 0, narrating: false, queued: null, mood: 'idle', sc: null, index: 0 };
    const temp = new Set(); // 무대 밖(body)에 잠깐 붙인 날아가는 그림들
    const clearTemp = () => { temp.forEach((x) => x.remove()); temp.clear(); };
    signal.addEventListener('abort', clearTemp, { once: true });

    frame({ home: 'hold', onHome: () => { store.setResume(lv.id, live.scene?.index || 0); nav.go('home'); }, dots: { n: lv.scenes.length, i: 0 } });

    // ---- 화면 ----
    // 배경은 무대 밖, 화면 전체(style.css .stage-bg: fixed). 무대는 소품을 놓는 투명한 상자예요.
    const bgFloor = h('div', { class: 'bg-floor' });
    let bgPic = h('div', { class: 'bg-pic' });
    const bgEl = h('div', { class: 'stage-bg' }, bgPic, bgFloor);
    const propsEl = h('div', { class: 'props' });
    const overlay = h('div', { class: 'stage-over' });
    const hostEl = h('div', { class: 'stage-host bob' });
    const hostArt = h('div', { class: 'host-art' }); // 그림 + 탄 친구(뒤 층)가 함께 움직이는 상자
    hostEl.append(hostArt);
    // 안내 캐릭터를 누르면 다시 듣기 (위쪽 띠의 다시 듣기와 같은 일 → 누를 곳 개수에서 빠짐)
    tap(hostEl, 'host', () => { if (!replay()) anim(hostEl.firstElementChild, 'a-wiggle', 500); }, { label: '다시 듣기' });
    hostEl.dataset.frame = '1';
    const stage = h('div', { class: 'stage' }, propsEl, overlay, hostEl);
    const tray = h('div', { class: 'tray' });
    view.append(bgEl, h('div', { class: 'play-wrap' }, stage, tray));
    // 말할 때 talk, 정답 happy, 오답 think. 안내 캐릭터와 무대 위 주인공(pic:'host') 모두 바뀌어요.
    const mood = (m) => {
      st.mood = m;
      setArt(hostArt, host(w.id, m));
      propsEl.querySelectorAll('.prop.is-host .inner').forEach((el) => setArt(el, host(w.id, m)));
      propsEl.querySelectorAll('.passenger[data-host] > .ride-art').forEach((el) => setArt(el, host(w.id, m)));
      paintRiders();
    };
    // 그림 SVG 만 바꿔 끼워요(탄 친구 층은 그대로)
    function setArt(box, html) {
      box.querySelector(':scope > svg')?.remove();
      box.insertAdjacentHTML('beforeend', html);
    }
    // 버스에 탄 친구(T-039, R7): 바탕·자르기 없이 버스 그림보다 "뒤" 층에 그려요(지붕 뒤에서 고개를 내민 모습).
    // 버스 그림과 같은 부모 안이라 버스가 움직이거나 표정이 바뀌어도 함께 가요. 칸(busWindows)은 그림 상자 기준 0~1, y 는 음수 가능.
    // 장면이 바뀌어도 이어져요(st.riders). bus-full 은 그림에 이미 있어요.
    // st.riders 는 버스(그림 id)마다 따로: { 'ko': [...], 'bus-red': [...] }. 소품·안내 캐릭터·분류 통 어디에 그려도 같은 친구가 타 있어요.
    function busIdOf(el) { const p = el.dataset?.pic; return p === 'host' ? w.id : p; }
    function paintRiders() {
      const targets = [[hostArt, hostEl.hidden ? null : w.id]];
      propsEl.querySelectorAll('.prop').forEach((el) => { targets.push([el.querySelector('.inner'), el.classList.contains('gone') ? null : busIdOf(el)]); });
      overlay.querySelectorAll('.sort-bin').forEach((el) => { targets.push([el.querySelector('.inner'), el.dataset.pic]); });
      for (const [box, id] of targets) {
        if (!box) continue;
        const wins = hasWindows(id) ? riderSlots(id).slice(box.querySelectorAll(':scope > .passenger[data-win]').length) : [];
        const riders = wins.length ? (st.riders[busKey(id)] || []).slice(0, wins.length) : [];
        const flip = box.classList.contains('flip');
        const key = riders.length ? `${id}:${flip}:${riders.join()}` : '';
        const old = box.querySelector(':scope > .riders');
        if ((old?.dataset.key || '') === key) continue;
        const had = old ? old.children.length : 0;
        old?.remove();
        if (!key) continue;
        const layer = h('div', { class: 'riders', 'data-key': key });
        riders.forEach((rid, i) => {
          const b = wins[i];
          layer.append(h('div', { class: 'rider' + (i < had ? '' : ' new'), 'data-rider': rid,
            style: { left: (flip ? 1 - b.x - b.w : b.x) * 100 + '%', top: b.y * 100 + '%', width: b.w * 100 + '%', height: b.h * 100 + '%' }, html: pic(rid) }));
        });
        box.prepend(layer);
      }
    }
    // ---- 탈것에 태우기(M2 R8: 소품 on, also ride) ----
    const winRider = (pr, dest) => !!dest && hasWindows(busIdOf(dest)) && pr !== 'host' && isFriend(pr);
    const passengerOf = (el) => propsEl.querySelector(`.passenger[data-rode="${CSS.escape(el.dataset.k)}"]`);
    // 연출이 움직일 그림: 타고 있으면 탈것 위의 손님
    const artOf = (el) => (el.dataset.seated && passengerOf(el)?.firstElementChild) || el.querySelector('.inner');
    // 창이 아닌 자리를 쓰는 인원(on + also ride)을 탈것마다 미리 세어, 옆으로 나눠 앉혀요
    function planSeats(sc) {
      st.seats = new Map();
      const riders = [...(sc.props || []).filter((p) => p.on != null).map((p) => [String(p.k || p.pic), String(p.on)]),
        ...(Array.isArray(sc.onCorrect?.also) ? sc.onCorrect.also : []).filter((x) => x?.anim === 'ride' && x.to != null).map((x) => [String(x.k), String(x.to)])];
      const prop = (k) => (sc.props || []).find((p) => String(p.k || p.pic) === k);
      const seen = new Set();
      for (const [k, to] of riders) {
        const d = prop(to), r = prop(k);
        if (!d || !r || seen.has(k) || (hasWindows(d.pic === 'host' ? w.id : d.pic) && r.pic !== 'host' && isFriend(r.pic))) continue;
        seen.add(k);
        const s = st.seats.get(to) || { total: 0, used: 0 };
        s.total++; st.seats.set(to, s);
      }
    }
    function nextSeat(dest) {
      const s = st.seats.get(dest.dataset.k) || { total: 1, used: 0 };
      const i = s.used++;
      st.seats.set(dest.dataset.k, s);
      return seatAt(dest.dataset.pic, i, Math.max(s.total, i + 1));
    }
    // 손님 el 을 탈것 dest 의 .inner 안 seat 자리로. 원래 소품은 안 보이게 남겨요(그림 정의를 잃지 않게 display:none 은 안 써요)
    function sitOn(el, dest, seat, { behind = false, win = false } = {}) {
      const box = dest.querySelector('.inner'), from = el.querySelector('.inner'), svg = from.querySelector(':scope > svg');
      const isHost = el.dataset.pic === 'host';
      const flip = from.classList.contains('flip');
      const art = h('div', { class: 'ride-art' + (flip ? ' flip' : ''), html: svg ? svg.outerHTML : '' });
      const body = bodyOf(svg, el.dataset.pic + (isHost ? ':' + w.id : ''));
      const p = h('div', { class: 'passenger' + (behind ? ' behind' : ''), 'data-rode': el.dataset.k, 'data-host': isHost ? '1' : null, 'data-win': win ? '1' : null,
        'data-angle': seat.angle != null ? String(seat.angle) : null, style: seatStyle(seat, body, { flipDest: box.classList.contains('flip'), flipRider: flip }) }, art);
      box.append(p);
      el.classList.add('gone', 'seated');
      el.dataset.seated = '1';
      const hit = el.querySelector(':scope > .hit');
      if (hit) { p.append(hit); hit.style.cssText = ''; dest.classList.add('carries-tap'); }
      return p;
    }
    // 처음부터 타 있는 친구(소품 on)
    function seatProps(sc) {
      const wins = new Map();
      for (const pr of sc.props || []) {
        if (pr.on == null) continue;
        const el = findK(pr.k || pr.pic), dest = findK(pr.on);
        if (!el || !dest || el === dest) continue;
        if (winRider(pr.pic, dest)) {
          const i = wins.get(dest) || 0, b = riderSlots(busIdOf(dest))[i];
          if (b) {
            wins.set(dest, i + 1);
            sitOn(el, dest, { x: (b.x + b.w / 2) * 200, y: (b.y + b.h) * 200, size: Math.max(b.w, b.h) * 200 }, { behind: true, win: true });
            continue;
          }
        }
        sitOn(el, dest, nextSeat(dest));
      }
    }
    // 그림 움직임 하나. 관람차의 spin 은 바퀴만 돌려요(받침은 그대로). 걸리는 시간(ms)을 돌려줘요.
    function playAnim(inner, name, ms) {
      if (name === 'spin' && isWheel(inner?.closest('.prop')?.dataset.pic) && spinWheel(inner, T(WHEEL_MS))) return WHEEL_MS;
      anim(inner, 'a-' + name, ms);
      return ms;
    }
    // many: 분류는 같은 친구가 둘이면 둘 다 보여요
    function seat(map, busId, rid, many) {
      if (!rid || !hasWindows(busId) || !isFriend(rid)) return;
      const list = (map[busKey(busId)] ||= []);
      if ((many || !list.includes(rid)) && list.length < riderSlots(busId).length) list.push(rid);
    }
    function addRider(dst, rid, many) { seat(st.riders, busIdOf(dst), rid, many); paintRiders(); }
    mood('idle');
    // 중간 장면부터 열어도(이어하기) 앞 장면에서 탄 친구를 창에 채워 둬요: 판 데이터의 분류(통이 버스)와 onCorrect(board·pop·jump·also ride)에서 계산.
    function ridersBefore(upto) {
      const out = {};
      for (let j = 0; j < upto; j++) {
        const s0 = lv.scenes[j];
        if (!s0) continue;
        if (s0.type === 'sort') for (const it of s0.items || []) {
          const bin = (s0.bins || []).find((b) => b.k === it.to);
          if (bin) seat(out, bin.pic, it.pic, true);
        }
        const oc = s0.onCorrect;
        if (!oc || typeof oc !== 'object') continue;
        const find = (k) => (s0.props || []).find((q) => q.k === k || q.pic === k) || (oc.enter && (oc.enter.k || oc.enter.pic) === k ? oc.enter : null);
        const idOf = (k) => { const q = k === 'host' ? { pic: 'host' } : find(k); return q?.pic === 'host' ? w.id : q?.pic; };
        if (oc.to) {
          if (oc.anim === 'board' && s0.type === 'pick') seat(out, idOf(oc.to), String(s0.answer || ''));
          else if (oc.anim === 'pop' || oc.anim === 'jump') seat(out, idOf(oc.to), find(oc.target)?.pic);
        }
        for (const x of Array.isArray(oc.also) ? oc.also : []) {
          const rid = x?.anim === 'ride' && x.to != null ? find(x.k)?.pic : null;
          if (rid && rid !== 'host' && isFriend(rid)) seat(out, idOf(x.to), rid);
        }
      }
      return out;
    }
    st.riders = ridersBefore(Math.max(0, p.scene | 0));
    paintRiders();

    const setLive = (o) => { if (signal.aborted) return; live.scene = { ...(live.scene || {}), ...o }; };

    // ---- 바닥선: 먼저 무대의 몇 % 인지 정하고, 화면 전체 배경의 바닥선을 그 화면 높이에 맞춰요 ----
    function layout() {
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H || !st.sc) return;
      sizeUnits(W, H);
      const gy = groundOf(st.sc.bg);
      const k = Math.max(W / 1600, H / 1000);
      const off = (1000 * k - H) / 2;
      let pct = Math.max(55, Math.min(97, ((gy * k - off) / H) * 100));
      // 땅이 넓게 필요한 장면(찾기·분류, 가로의 6개 이상 세기)은 바닥선을 올려요.
      const want = groundWanted(st.sc, W, H);
      if (want != null && want * 100 < pct - 0.5) pct = want * 100;
      stage.style.setProperty('--ground', pct.toFixed(2) + '%');
      // 바닥선을 올린 장면은 땅에 안 붙인 소품의 y 도 같은 비율로 올려요(작가의 y 는 바닥선 84% 기준). 안 그러면 차에 탄 친구가 차 밑으로 떨어져요.
      stage.style.setProperty('--ky', goScene(st.sc) && wide() ? Math.min(1, pct / 84).toFixed(4) : '1');
      live.ground = { pct: +pct.toFixed(2), units: gy };
      placeBg();
      st.relayout?.();
      clampProps();
      st.spellStage?.layout(); // 글자판은 소품 자리가 정해진 뒤에
      layoutCount();
    }
    // 소품 단위(--u)와 구석 주인공 크기(--hw)는 px 로 넣어요. 큰 화면에서 flex 로 늘린 무대는 cqh 가 0 이 되어 최소값으로 떨어졌어요(W1).
    // 큰 가로 화면은 캐릭터를 크게: 이야기·말하기 40%, 보기 카드가 있는 고르기 44%·세기 38%(그 무대는 카드 위까지라 낮아요).
    const wide = () => innerWidth > innerHeight && innerWidth >= 701 && innerHeight > 500;
    // '다음'·말하기 버튼이 나오는 장면(무대를 아래까지 쓰고 버튼은 화면 아래 가운데, style.css .over-tray)
    const goScene = (sc) => !['find', 'sort', 'count', 'pick', 'spell', 'letter', 'trace', 'write'].includes(sc.type);
    function sizeUnits(W, H) {
      const big = wide() && (goScene(st.sc) || innerHeight >= 701);
      let f = 0.3;
      if (big) {
        if (goScene(st.sc)) f = 0.4;
        else if (st.sc.type === 'pick') f = 0.44;
        else if (st.sc.type === 'spell' || (st.sc.type === 'count' && st.sc.choices?.length)) f = 0.38;
      }
      const u = Math.max(64, Math.min(H * f, W * 0.36));
      stage.style.setProperty('--u', u.toFixed(1) + 'px');
      stage.style.setProperty('--hw', Math.max(72, Math.min(W * 0.2, H * (big ? 0.3 : 0.24), big ? 260 : 180)).toFixed(1) + 'px');
    }
    // 화면 아래 가운데에 고정한 버튼이 차지하는 자리(화면 px). 폰 가로(버튼이 오른쪽 칸)에서는 null.
    function goZone() {
      if (!goScene(st.sc) || getComputedStyle(tray).position !== 'fixed') return null;
      const r = tray.getBoundingClientRect();
      const large = innerWidth >= 700 && innerHeight >= 700;
      const say = st.sc.type === 'say';
      const size = say ? (large ? 160 : 120) : large ? 140 : 104;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      // 말하기는 왼쪽에 진행 동그라미가 붙어요
      return { l: cx - size / 2 - (say ? 112 : 6), r: cx + size / 2 + 6, t: cy - size / 2 - 6 };
    }
    // 배경: 화면 폭을 덮고, 그림의 바닥선이 무대 바닥선과 같은 화면 높이에 오게. 위가 모자라면 키우고, 아래가 모자라면 바닥색.
    function placeBg() {
      const BW = bgEl.clientWidth, BH = bgEl.clientHeight;
      if (!BW || !BH || !live.ground) return;
      const Y = stage.getBoundingClientRect().top - bgEl.getBoundingClientRect().top + (stage.clientHeight * live.ground.pct) / 100;
      const gy = groundOf(bgPic.dataset.bg);
      const k = Math.max(BW / 1600, Y / gy);
      const top = Math.min(0, Y - gy * k);
      Object.assign(bgPic.style, { top: top.toFixed(2) + 'px', height: Math.ceil(1000 * k) + 'px' });
      const end = top + 1000 * k;
      bgFloor.style.top = (end - FLOOR_FADE).toFixed(1) + 'px';
      bgFloor.hidden = end >= BH;
    }
    // 배경 바꾸기: 같은 그림이면 그대로(깜박임 없음), 다르면 앞 그림 위로 0.6초 겹쳐 바뀌어요.
    function setBg(id, noDecor) {
      const key = id + (noDecor ? ':nd' : '');
      if (bgPic.dataset.key === key) return;
      const old = bgPic;
      const next = old.dataset.key ? h('div', { class: 'bg-pic fade' }) : old;
      next.dataset.key = key;
      next.dataset.bg = id;
      next.innerHTML = sceneArt(id, noDecor ? { decor: false } : undefined);
      if (next !== old) {
        bgEl.insertBefore(next, bgFloor);
        bgPic = next;
        setTimeout(() => old.remove(), T(600) + 50);
        next.style.animationDuration = T(600) + 'ms';
      }
      bgFloor.style.setProperty('--floor', floorColor() || '#E8E4DC');
      placeBg();
    }
    // 바닥선을 무대의 몇 % 에 둘지(null = 그림 그대로)
    function groundWanted(sc, W, H) {
      // 물 영역이 무대 아래까지 깊은 배경(beach-wide)의 물속 찾기는 세로에서 그림 그대로(올려 자르면 아래가 비어요)
      if (sc.type === 'find' && H > W && (waterOf(sc.bg)?.[1] ?? 0) >= 900 && (sc.props || []).some(inWater)) return null;
      if (sc.type === 'find') return W > H ? 0.64 : 0.58; // 세로는 빈 하늘이 절반을 넘지 않게
      if (sc.type === 'sort') return W > H ? 0.64 : 0.62;
      // 큰 가로 화면의 이야기·말하기: 발이 버튼 위에 오게 바닥선을 화면 높이의 73.5% 에
      if (goScene(sc) && wide()) return (innerHeight * 0.735 - stage.getBoundingClientRect().top) / H;
      // 큰 화면의 고르기: 캐릭터를 키워도 발밑의 가림 그림이 무대 아래로 잘리지 않게
      if ((sc.type === 'pick' || sc.type === 'spell') && wide() && innerHeight >= 701) return 0.82;
      if (sc.type === 'count' && (sc.n | 0) >= 6 && W > H && H < 600) return (H - 84) / H; // 두 줄(64px)이 모두 땅 위
      return null;
    }
    // 배경의 맨 아래 바닥 면 색(그림 SVG 에서 읽어요)
    function floorColor() {
      const svg = bgPic.querySelector('svg');
      if (!svg) return null;
      for (const e of [...svg.querySelectorAll('path,rect')].reverse()) {
        if (e.closest('defs,clipPath,mask,pattern')) continue;
        let b; try { b = e.getBBox(); } catch { continue; }
        if (b.width < 1590 || b.y < 500 || b.y + b.height < 999) continue;
        const fill = e.getAttribute('fill') || '';
        const id = /url\(#([^)]+)\)/.exec(fill)?.[1];
        if (!id) return fill || null;
        return svg.querySelector('#' + CSS.escape(id) + ' stop:last-of-type')?.getAttribute('stop-color') || null;
      }
      return null;
    }
    // 소품이 무대 밖으로 잘리지 않게: 눈에 보이는 몸통이 무대 안(양옆 1%)에 들어오도록 x 를 자동으로 보정해요(margin-left).
    // 아이폰 세로처럼 좁은 무대에서 가장자리 소품(종려나무·강아지·로켓)이 잘리는 걸 막아요. 작가 데이터는 그대로.
    function clampProps() {
      const W = stage.clientWidth;
      if (!W) return;
      const sr = stage.getBoundingClientRect();
      const f = sr.width / W || 1;
      const pad = Math.max(2, W * 0.01);
      const els = [...propsEl.querySelectorAll('.prop')];
      for (const el of els) {
        el.style.removeProperty('margin-left'); el.style.removeProperty('margin-top'); delete el.dataset.shift;
        if (el.dataset.shrunk) { el.style.height = el.dataset.shrunk === '-' ? '' : el.dataset.shrunk; delete el.dataset.shrunk; }
      }
      const zone = goZone();
      const water = waterBand();
      for (const el of els) {
        if (/\b(gone|landing|trace-spot|write-aside|fx-\w+)\b/.test(el.className)) continue; // trace.js·write.js 가 직접 놓아요
        const b = visRect(el, w.id);
        if (!b.w) continue;
        const l = (b.x - sr.left) / f, r = l + b.w / f;
        let dx = 0;
        if (b.w / f > W - 2 * pad) dx = W / 2 - (l + r) / 2;
        else if (l < pad) dx = pad - l;
        else if (r > W - pad) dx = W - pad - r;
        // 땅에 서지 않는 소품이 아래로 잘리면 위로 올려요
        const under = (b.y + b.h - sr.top) / f - (stage.clientHeight - 2);
        if (under > 0.5 && !el.matches('.ground,.find-spot')) el.style.marginTop = (-under).toFixed(1) + 'px';
        const over = (sr.top - b.y) / f + 2; // 위쪽 띠 밑으로 올라가면 내려요
        if (over > 0.5 && !el.matches('.ground,.find-spot')) el.style.marginTop = over.toFixed(1) + 'px';
        // 아래 가운데 버튼과 겹치는 (땅에 서지 않는) 소품은 버튼 위로 올려요
        if (zone && !el.matches('.ground,.find-spot') && b.x + dx < zone.r && b.x + b.w + dx > zone.l && b.y + b.h > zone.t) {
          el.style.marginTop = ((parseFloat(el.style.marginTop) || 0) - (b.y + b.h - zone.t) / f).toFixed(1) + 'px';
        }
        if (Math.abs(dx) > 0.5) { el.style.marginLeft = dx.toFixed(1) + 'px'; el.dataset.shift = String(Math.round(dx)); }
        if (el.classList.contains('find-spot')) continue; // 찾기는 findsort.js 가 물 안에 놓아요
        if (water && el.dataset.water) floatIn(el, water, sr, f);
        else if (el.dataset.sky && wide()) keepInSky(el, water, sr, f);
      }
      seatFriends(sr, f);
      uncoverHost(sr, f, zone);
    }
    // 물 영역(무대 px, {top,bottom}) — 배경에 물가가 있을 때만
    function waterBand() {
      const band = waterOf(st.sc?.bg), H = bgPic.clientHeight;
      if (!band || !H) return null;
      const y0 = bgPic.getBoundingClientRect().top - stage.getBoundingClientRect().top;
      return { top: y0 + (band[0] * H) / 1000, bottom: y0 + (band[1] * H) / 1000 };
    }
    const lift = (el, dy) => { el.style.marginTop = ((parseFloat(el.style.marginTop) || 0) + dy).toFixed(1) + 'px'; };
    // 연못처럼 좌우가 있는 물: 무대 px {left,right}. 바다는 null(전체 폭)
    function waterSpan() {
      const span = waterSpanOf(st.sc?.bg), BW = bgPic.clientWidth, BH = bgPic.clientHeight;
      if (!span || !BW || !BH) return null;
      const k = Math.max(BW / 1600, BH / 1000);
      const x0 = bgPic.getBoundingClientRect().left - stage.getBoundingClientRect().left + (BW - 1600 * k) / 2;
      return { left: Math.max(0, x0 + span[0] * k), right: Math.min(stage.clientWidth, x0 + span[1] * k) };
    }
    // 가운데 cur(폭 bw)를 물 안으로. 물보다 크면 물 가운데.
    const inSpan = (cur, bw, s) => (bw >= s.right - s.left ? (s.left + s.right) / 2 : Math.max(s.left + bw / 2, Math.min(s.right - bw / 2, cur)));
    // 물에 뜨는 것: 눈에 보이는 아래끝이 물가선을 넘지 않고, 하늘에 뜨지도 않게
    function floatIn(el, water, sr, f) {
      const b = visRect(el, w.id);
      const bottom = (b.y + b.h - sr.top) / f;
      const lo = water.top + (water.bottom - water.top) * 0.15, hi = Math.min(water.bottom - 4, stage.clientHeight - 2);
      if (bottom > hi) lift(el, hi - bottom);
      else if (bottom < lo) lift(el, lo - bottom);
      const span = waterSpan();
      if (!span) return;
      const cur = (b.x + b.w / 2 - sr.left) / f, dx = inSpan(cur, b.w / f, span) - cur;
      if (Math.abs(dx) > 0.5) {
        const m = (parseFloat(el.style.marginLeft) || 0) + dx;
        el.style.marginLeft = m.toFixed(1) + 'px';
        el.dataset.shift = String(Math.round(m));
      }
    }
    // 하늘의 것: 아래끝이 지평선(무대 38% 또는 물 위끝) 위로. 위로 올려도 안 되면 밖에서 들어온 그림만 줄여요.
    function keepInSky(el, water, sr, f) {
      const H = stage.clientHeight;
      const limit = Math.min(H * 0.38, water ? water.top : H);
      let b = bodyRect(el, w.id);
      if ((b.y + b.h - sr.top) / f <= limit) return;
      if (el.classList.contains('entered') && b.h / f > limit - 6) {
        el.dataset.shrunk = el.style.height || '-';
        el.style.height = (el.offsetHeight * ((limit - 6) / (b.h / f))).toFixed(1) + 'px';
        b = bodyRect(el, w.id);
      }
      const up = Math.min((b.y + b.h - sr.top) / f - limit, (Math.min(b.y, visRect(el, w.id).y) - sr.top) / f - 3);
      if (up > 0) lift(el, -up);
    }
    // 작가가 탈것 위에 얹어 적은 친구(땅에 안 붙인 작은 동물)는 지붕 뒤에 앉혀 머리가 보이게
    function seatFriends(sr, f) {
      const cars = [...propsEl.querySelectorAll('.prop:not(.gone)')].filter((el) => LAND.test(el.dataset.pic));
      if (!cars.length) return;
      for (const el of [...propsEl.querySelectorAll('.prop:not(.ground):not(.gone):not(.find-spot):not(.is-host)')]) {
        if (!isFriend(el.dataset.pic)) continue;
        const a = bodyRect(el, w.id);
        const car = cars.find((c) => { const d = bodyRect(c, w.id); const x = a.x + a.w / 2, y = a.y + a.h / 2; return x > d.x && x < d.x + d.w && y > d.y && y < d.y + d.h; });
        if (!car) continue;
        const d = bodyRect(car, w.id);
        lift(el, (d.y + d.h * 0.22 - (a.y + a.h)) / f);
        if (el.compareDocumentPosition(car) & Node.DOCUMENT_POSITION_PRECEDING) propsEl.insertBefore(el, car);
      }
    }
    // 폰 세로의 이야기·말하기: 탈것이 주인공을 20% 넘게 가리면 주인공을 옆으로, 자리가 없으면(또는 정답 연출 중이면) 앞으로
    function uncoverHost(sr, f, zone) {
      const el = propsEl.querySelector('.prop.is-host:not(.gone)');
      if (!el) return;
      el.classList.remove('host-front');
      if (!(innerHeight > innerWidth && goScene(st.sc))) return;
      const all = [...propsEl.querySelectorAll('.prop:not(.gone):not(.landing)')];
      const above = all.slice(all.indexOf(el) + 1).filter((x) => VEHICLE.test(x.dataset.pic)).map((x) => bodyRect(x, w.id));
      const h0 = bodyRect(el, w.id);
      if (!h0.w || !above.length) return;
      const covered = (dx) => above.reduce((s, o) => s + Math.max(0, Math.min(h0.x + dx + h0.w, o.x + o.w) - Math.max(h0.x + dx, o.x)) * Math.max(0, Math.min(h0.y + h0.h, o.y + o.h) - Math.max(h0.y, o.y)), 0) / (h0.w * h0.h);
      if (covered(0) <= 0.2) return;
      if (!st.showing) {
        const W = stage.clientWidth, step = sr.width * 0.02;
        const free = (dx) => {
          const l = (h0.x + dx - sr.left) / f, r = l + h0.w / f;
          if (l < 2 || r > W - 2 || covered(dx) > 0.2) return false;
          return !(zone && h0.x + dx < zone.r && h0.x + dx + h0.w > zone.l && h0.y + h0.h > zone.t);
        };
        for (let n = 1; n <= 50; n++) for (const dx of [-n * step, n * step]) {
          if (!free(dx)) continue;
          const m = (parseFloat(el.style.marginLeft) || 0) + dx / f;
          el.style.marginLeft = m.toFixed(1) + 'px';
          el.dataset.shift = String(Math.round(m));
          return;
        }
      }
      el.classList.add('host-front');
    }
    // 정답 연출 뒤: 달려온 탈것에 가려진 친구·주인공은 앞으로(얼굴이 보이게)
    function frontFriends() {
      const all = [...propsEl.querySelectorAll('.prop:not(.gone)')];
      const cars = all.filter((el) => VEHICLE.test(el.dataset.pic));
      for (const el of all) {
        if (cars.includes(el) || el.classList.contains('hid') || el.classList.contains('find-spot') || !(el.classList.contains('is-host') || isFriend(el.dataset.pic))) continue;
        const a = bodyRect(el, w.id);
        const z = (x) => Number(x.style.zIndex) || (x.classList.contains('host-front') ? 4 : 0);
        const covered = cars.some((c) => {
          if (z(c) < z(el) || (z(c) === z(el) && all.indexOf(c) < all.indexOf(el))) return false;
          const d = bodyRect(c, w.id);
          return Math.max(0, Math.min(a.x + a.w, d.x + d.w) - Math.max(a.x, d.x)) * Math.max(0, Math.min(a.y + a.h, d.y + d.h) - Math.max(a.y, d.y)) > a.w * a.h * 0.15;
        });
        if (covered) el.style.zIndex = '4';
      }
    }
    // 세기 물건: 주인공·다른 소품(그림 몸통)과 겹치지 않는 가장 넓은 빈 바닥 구간에만 놓아요.
    // 물건끼리도 절대 겹치지 않아요(줄 사이·물건 사이 틈). 자리가 모자라면 줄 수를 늘리고 작게(최소 64px).
    // 64px 로도 안 들어가면 소품과 겹치더라도 무대 전체 폭에 놓아요(live.count.squeezed, 검사가 잡아요). 장면 크기가 바뀌면 다시 계산.
    let countCfg = null; // { n, pic, items, box, sizes }
    function countSizes(n, rows) {
      if (rows === 1) return [n];
      if (rows === 2 && n > 5) return [5, n - 5]; // 6개부터 뒷줄 5개
      const sizes = Array(rows).fill(Math.floor(n / rows));
      for (let i = 0; i < n % rows; i++) sizes[i]++; // 남는 것은 뒷줄부터
      return sizes;
    }
    // 배경에 그려진 건물·돔·가로등 같은 "바닥에 서 있는 큰 모양"의 화면 자리(T-038). 그림 SVG 의 모양마다 getBoundingClientRect 로 재요.
    // 바닥선 위에 발이 닿고(bottom ≤ 바닥+6), 키가 24px 이상이고, 무대 폭의 45% 보다 좁은 것만(하늘·언덕·바닥 면은 제외). 발은 base(=bottom).
    function bgStanding(gyPx) {
      const sr = stage.getBoundingClientRect(), W = sr.width, H = sr.height;
      const out = [];
      for (const e of bgPic.querySelectorAll('path,rect,ellipse,circle')) {
        if (e.closest('defs,clipPath,mask,pattern')) continue;
        const r = e.getBoundingClientRect();
        if (r.height < 24 || r.width < 28 || r.width > W * 0.45) continue; // 가로등·기둥처럼 얇은 것(28px 미만)은 막는 모양이 아니에요
        const bottom = r.bottom - sr.top, top = r.top - sr.top;
        if (bottom > gyPx + 6 || bottom < gyPx - H * 0.3 || top > gyPx - 20) continue;
        out.push({ l: r.left - sr.left, r: r.right - sr.left, t: top, b: bottom });
      }
      return out;
    }
    const COUNT_MIN_GROUND = 64; // 한 줄이 들어가면(상자 64px = 누를 곳 최소) 한 줄. 70 근처에서 갈리는 판(num-1-1 장면3)도 땅 위 한 줄
    const FLOATING = /^(star|balloon)/; // 하늘에 떠도 되는 세기 그림. 나머지는 두 줄이어도 땅 위
    const BACK_UP = 0.25; // 땅 두 줄: 뒷줄 발은 바닥선에서 상자 25% 넘게 올라가지 않게
    const COUNT_GAP = 8, COUNT_ROW_GAP = 6, COUNT_SINK = 0.12; // 줄 전체를 상자 12% 내려서 그림 발(88%)이 바닥선에 닿게
    function layoutCount() {
      if (!countCfg) return;
      const W = stage.clientWidth, H = stage.clientHeight;
      if (!W || !H) return;
      const { n, items, box } = countCfg;
      const sr = stage.getBoundingClientRect();
      const gy = (H * (live.ground?.pct ?? 84)) / 100;
      const obs = [];
      const add = (b) => obs.push({ l: b.x - sr.left, r: b.x + b.w - sr.left, t: b.y - sr.top, b: b.y + b.h - sr.top });
      for (const el of propsEl.querySelectorAll('.prop')) if (!el.classList.contains('gone') && !el.classList.contains('landing')) add(bodyRect(el, w.id));
      if (!hostEl.hidden) { const r = hostEl.getBoundingClientRect(); add({ x: r.left, y: r.top, w: r.width, h: r.height }); }
      const bgObs = bgStanding(gy);
      const M = 5, lo = W * 0.02, hi = W * 0.98;
      const u = Math.max(64, Math.min(H * 0.3, W * 0.36)); // style.css --u 와 같은 식
      const csMax = Math.max(64, u * 0.85);
      const baseRows = n > 5 ? 2 : 1;
      // useBg: 배경의 서 있는 모양 위에 뒷줄 발이 얹히지 않게. 맨 뒷줄 발(top + cs*0.88)이 그 모양의 발(b)보다 낮아야 해요.
      // 걷는 동물·음식이 여러 줄이면 줄 묶음을 아래로 내려 뒷줄이 바닥선, 앞줄은 그 아래(무대 끝까지만)에 서요.
      const grounded = !FLOATING.test(countCfg.pic || '');
      const bottomOf = (rows, cs, gap = COUNT_ROW_GAP) => {
        const base = gy + cs * COUNT_SINK;
        return grounded && rows > 1 ? Math.max(base, Math.min(H - 2, base + (rows - 1) * (cs + gap))) : base;
      };
      // 앞줄이 무대 밖으로 안 나가면서 뒷줄이 뜨지 않는 상자 크기(최소 64)
      const rowCap = (rows) => (grounded && rows > 1 ? Math.max(64, (H - 2 - gy - (rows - 1) * COUNT_ROW_GAP) / (rows - 1 + COUNT_SINK - BACK_UP)) : Infinity);
      const spanAt = (rows, cs, useBg = true) => {
        const bottom = bottomOf(rows, cs), top = bottom - (rows * cs + (rows - 1) * COUNT_ROW_GAP);
        const backFeet = top + cs * 0.88;
        const blocked = obs.filter((o) => o.b > top + 2 && o.t < bottom - 2).map((o) => [o.l - M, o.r + M])
          .concat(useBg ? bgObs.filter((o) => o.b > backFeet + 4 && o.t < bottom - 2).map((o) => [o.l - M, o.r + M]) : []).sort((a, b) => a[0] - b[0]);
        let cur = lo, widest = [lo, lo];
        for (const [l, r] of blocked) { if (l > cur && l - cur > widest[1] - widest[0]) widest = [cur, l]; cur = Math.max(cur, r); }
        if (hi > cur && hi - cur > widest[1] - widest[0]) widest = [cur, hi];
        return widest;
      };
      let best = null, oneRowCs = 0;
      const tryBg = (useBg) => {
      for (let rows = useBg && bgObs.length && n > 5 ? 1 : baseRows; rows <= Math.min(2, n); rows++) { // 땅 위 한 줄, 많으면 두 줄까지
        const sizes = countSizes(n, rows), per = Math.max(...sizes);
        const max = Math.min(csMax, rowCap(rows));
        let cs = max, span = spanAt(rows, cs, useBg);
        for (let it = 0; it < 6; it++) {
          const fit = (span[1] - span[0] - COUNT_GAP * (per - 1)) / per;
          if (fit >= cs - 0.5) break;
          cs = Math.max(0, fit);
          span = spanAt(rows, Math.max(64, cs), useBg);
        }
        const fitNow = (span[1] - span[0] - COUNT_GAP * (per - 1)) / per;
        cs = Math.min(cs, fitNow, max);
        if (rows === 1) oneRowCs = Math.max(oneRowCs, cs >= 63.5 ? cs : 0);
        // 땅 위 한 줄(상자 70px 이상)이 들어가면 그것을 먼저 골라요. 뒷줄은 하늘로 올라가 "떠 있는" 모양이 돼요(AK).
        // 한 줄이 안 되면 줄이 적은 쪽을 우선하되 큰 상자를 조금 쳐줘요.
        const score = (cs >= COUNT_MIN_GROUND ? 1000 - rows * 100 : 0) + cs * (1 - 0.15 * (rows - baseRows));
        if (cs >= 63.5 && (!best || score > best.score)) best = { rows, sizes, cs, span, score };
      }
      };
      tryBg(true);
      // 건물을 피해서는 자리가 없으면 건물은 무시하고(소품만 피함) 알려요: 아트가 건물을 낮추거나 바닥선을 내려야 해요(검사 경고).
      let bgOver = false;
      if (!best && bgObs.length) { tryBg(false); bgOver = !!best; }
      // 건물 모양을 피할 자리가 없어 위에 놓게 된 경우: 뒷줄 발이 건물 윗면에 "올라선" 것처럼 보이지 않게 줄 사이를 벌려요(건물 앞에 놓인 앞줄·건물 위 공중은 괜찮음).
      let rowGap = COUNT_ROW_GAP;
      if (bgOver && best.rows > 1 && !grounded) {
        const bottom = gy + best.cs * COUNT_SINK, cxm = (best.span[0] + best.span[1]) / 2;
        const onRoof = (g) => best.sizes.some((m, r) => {
          if (r === best.rows - 1) return false;
          const foot = bottom - (best.rows - r) * best.cs - (best.rows - 1 - r) * g + best.cs * 0.88;
          const half = (m * best.cs + COUNT_GAP * (m - 1)) / 2;
          return bgObs.some((o) => foot > o.t - 10 && foot < o.t + 18 && Math.min(o.r, cxm + half) - Math.max(o.l, cxm - half) > 8);
        });
        const topOk = (g) => bottom - (best.rows * best.cs + (best.rows - 1) * g) >= 4;
        let g = COUNT_ROW_GAP;
        while (g <= 70 && onRoof(g)) g += 4;
        if (g <= 70 && topOk(g)) { rowGap = g; bgOver = false; }
      }
      let squeezed = false;
      if (!best) { // 소품을 피해서는 64px 가 안 나와요: 무대 전체 폭에 64px 이상으로(소품과 겹칠 수 있음)
        squeezed = true;
        for (let rows = baseRows; rows <= Math.min(3, n); rows++) {
          const sizes = countSizes(n, rows), per = Math.max(...sizes);
          const fit = (hi - lo - COUNT_GAP * (per - 1)) / per;
          if (fit >= 64 || rows === Math.min(3, n)) { best = { rows, sizes, cs: Math.max(64, Math.min(csMax, rowCap(rows), fit)), span: [lo, hi] }; break; }
        }
      }
      // 땅에 서는 것들이 주인공·로켓에 막혀 두 줄이 될 때: 발밑 앞쪽(바닥선 아래) 전체 폭에 한 줄. 누를 곳 64px 이 나올 때만.
      let front = false;
      if (grounded && (squeezed || best.rows > 1)) {
        const fit = (hi - lo - COUNT_GAP * (n - 1)) / n;
        const cs = Math.min(csMax, fit, H - 2 - gy); // 상자 윗변이 바닥선 아래라 바닥에 선 주인공·로켓과 안 겹쳐요
        if (cs >= 64) { best = { rows: 1, sizes: [n], cs, span: [lo, hi] }; front = true; squeezed = false; bgOver = false; }
      }
      overlay.style.setProperty('--cs', best.cs.toFixed(1) + 'px');
      box.style.gap = rowGap + 'px';
      box.style.bottom = (front ? 2 : H - bottomOf(best.rows, best.cs, rowGap)).toFixed(1) + 'px';
      const pw = Math.min(W, Math.max(best.span[1] - best.span[0], best.cs));
      Object.assign(box.style, { left: (best.span[0] + (best.span[1] - best.span[0] - pw) / 2).toFixed(1) + 'px', width: pw.toFixed(1) + 'px', right: 'auto' });
      if (countCfg.sizes?.join() !== best.sizes.join()) {
        countCfg.sizes = best.sizes;
        box.innerHTML = '';
        let i = 0;
        best.sizes.forEach((m) => {
          const row = h('div', { class: 'count-row' });
          for (let q = 0; q < m; q++) row.append(items[i++]);
          box.append(row);
        });
      }
      live.count = { oneRowCs: Math.round(oneRowCs), rows: best.rows, cs: Math.round(best.cs), span: best.span.map(Math.round), squeezed, front, bgOver, bgShapes: bgObs.length, floorPx: Math.round(gy) };
    }
    // 보기 카드 크기: 보기 칸(남은 공간)에 비례. 세로는 3장이 한 줄, 가로(낮은 화면)는 3장이 한 열.
    function layoutTray() {
      const W = tray.clientWidth, H = tray.clientHeight;
      if (!W || !H) return;
      const col = getComputedStyle(tray).flexDirection === 'column';
      const big = Math.max(260, Math.min(innerWidth, innerHeight) * 0.28);
      let cw = col ? Math.min(W * 0.86, (H - 24) / 3.15, 150) : Math.min(W * 0.29, H * 0.86, big);
      // 숫자 다섯 장: 세로는 한 줄, 폰 가로의 오른쪽 칸은 3+2 두 줄(사이 6px, style.css .choices.five)
      if (tray.querySelector('.choices.five')) cw = col ? Math.min((W - 12) / 3, (H - 8) / 2, 110) : Math.min((W - 24) / 5, H * 0.86, big);
      tray.style.setProperty('--cw', Math.floor(Math.max(64, cw)) + 'px');
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { layout(); layoutTray(); }) : null;
    ro?.observe(stage); ro?.observe(tray); ro?.observe(bgEl);
    // 손을 멈추지 않고 끌기를 끝낸 직후에는 브라우저가 첫 누름의 click 을 삼키기도 해요: 그때만 대신 눌러 줘요.
    let downAt = null;
    const onDown = (e) => { downAt = { el: e.target.closest?.('[data-tap]'), x: e.clientX, y: e.clientY }; };
    const onUp = (e) => {
      const d = downAt;
      downAt = null;
      if (e.pointerType !== 'touch' || !st.dragAt || performance.now() - st.dragAt > 6000) return;
      const el = e.target.closest?.('[data-tap]');
      if (!el || !d || d.el !== el || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      st.dragAt = 0;
      let got = false;
      el.addEventListener('click', () => { got = true; }, { once: true, capture: true });
      setTimeout(() => { if (!got && !signal.aborted && el.isConnected) el.click(); }, 120);
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointerup', onUp, true);
    signal.addEventListener('abort', () => { document.removeEventListener('pointerdown', onDown, true); document.removeEventListener('pointerup', onUp, true); }, { once: true });
    signal.addEventListener('abort', () => ro?.disconnect(), { once: true });

    // ---- 미리 불러오기 (최대 1.5초) ----
    const voices = audio.preload(w.id, levelTexts(lv, L), 1500);
    audio.music(w.bgm || w.id); // 음성 preload 가 끝난 뒤(최대 4초)에 받아요
    await guard(voices, signal);

    // ---- 정답 연출 (onCorrect) ----
    const findK = (k) => (k == null ? null : [...propsEl.querySelectorAll('.prop')].find((x) => x.dataset.k === String(k)) || null);
    const findPic = (id) => (id == null ? null : [...propsEl.querySelectorAll('.prop')].find((x) => x.dataset.pic === String(id)) || null);
    const biggest = () => [...propsEl.querySelectorAll('.prop')].sort((a, b) => b.offsetHeight - a.offsetHeight)[0] || null;
    const rectOf = (el) => el.getBoundingClientRect();

    // el 의 그림을 dst 로 날려 보내요. 끝나면 사라짐.
    function fly(fromEl, html, dst, { scale = 0.35, ms = 700, delay = 0 } = {}) {
      return new Promise((resolve) => {
        const a = rectOf(fromEl), b = rectOf(dst);
        const size = Math.max(48, Math.min(a.width, a.height));
        const f = h('div', { class: 'fly-pic', html });
        Object.assign(f.style, { left: a.left + a.width / 2 - size / 2 + 'px', top: a.top + a.height / 2 - size / 2 + 'px', width: size + 'px', height: size + 'px', transitionDuration: T(ms) + 'ms', transitionDelay: T(delay) + 'ms' });
        document.body.append(f); temp.add(f);
        const k = Math.max(0.2, Math.min(1.2, (Math.min(b.width, b.height) * scale) / size));
        requestAnimationFrame(() => requestAnimationFrame(() => {
          f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height * 0.45 - (a.top + a.height / 2)}px) scale(${k}) rotate(-8deg)`;
          f.style.opacity = scale < 0.6 ? '0.15' : '1';
        }));
        setTimeout(() => { f.remove(); temp.delete(f); resolve(); }, T(ms + delay) + 30);
      });
    }
    function sparkle(target, n = 8) {
      if (!target) return;
      const sr = rectOf(stage), r = rectOf(target);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, d = 0.45 + Math.random() * 0.25;
        const s = h('div', { class: 'spark', html: ICON.star, style: {
          left: r.left - sr.left + r.width / 2 + 'px', top: r.top - sr.top + r.height / 2 + 'px',
          '--dx': Math.cos(a) * r.width * d + 'px', '--dy': Math.sin(a) * r.height * d + 'px', animationDelay: i * 30 + 'ms' } });
        overlay.append(s);
        setTimeout(() => s.remove(), T(1100));
      }
    }
    function drops(target, n = 9) {
      if (!target) return;
      const sr = rectOf(stage), r = rectOf(target);
      for (let i = 0; i < n; i++) {
        const a = Math.PI + (i / (n - 1)) * Math.PI, d = 0.4 + Math.random() * 0.3;
        const s = h('i', { class: 'drop', style: {
          left: r.left - sr.left + r.width / 2 + 'px', top: r.top - sr.top + r.height * 0.75 + 'px',
          '--dx': Math.cos(a) * r.width * d + 'px', '--dy': Math.sin(a) * r.height * d + 'px' } });
        overlay.append(s);
        setTimeout(() => s.remove(), T(1000));
      }
    }
    function puffs(target) {
      if (!target) return;
      const sr = rectOf(stage), r = rectOf(target);
      for (let i = 0; i < 6; i++) {
        const s = h('i', { class: 'puff', style: { left: r.left - sr.left + r.width * (0.3 + i * 0.08) + 'px', top: r.top - sr.top + r.height * 0.85 + 'px', animationDelay: i * 60 + 'ms' } });
        overlay.append(s);
        setTimeout(() => s.remove(), T(1300));
      }
    }
    async function runFx(target, fx) {
      if (!target || !FX.includes(fx)) return;
      if (fx === 'grow' && isWheel(target.dataset.pic)) { sparkle(target, 10); await wait(FX_MS.grow, signal); return; } // 큰 관람차는 더 키우면 잘려요
      if (fx === 'launch') { anim(target.querySelector('.inner'), 'a-shake', 500); puffs(target); await wait(350, signal); }
      if (fx === 'go') { anim(target.querySelector('.inner'), 'a-rev', 400); await wait(250, signal); }
      if (fx === 'splash') { drops(target); anim(target.querySelector('.inner'), 'a-wiggle', 900); }
      if (fx === 'fill') sparkle(target, 10);
      target.classList.add('fx-' + fx);
      await wait(FX_MS[fx], signal);
    }

    // onCorrect.to 가 숫자(도착 x%)면 target 이 그 자리까지 달려가 바로 서요. 갈 거리가 무대 폭 30% 보다 짧으면
    // 먼저 뒤로 물러났다가 달려요(실제로 달리는 거리는 언제나 30% 이상).
    async function drive(el, pct) {
      const sr = rectOf(stage), f = sr.width / (stage.clientWidth || sr.width) || 1, W = sr.width / f;
      const b = bodyRect(el, w.id);
      const bw = b.w / f, cur = (b.x - sr.left) / f + bw / 2;
      const span = el.dataset.water ? waterSpan() : null; // 연못의 배는 연못 안에서만 달려요
      let goal = Math.max(bw / 2 + 4, Math.min(W - bw / 2 - 4, (pct / 100) * W));
      if (span) goal = inSpan(goal, bw, span);
      const dir = goal >= cur ? 1 : -1;
      const start = span || Math.abs(goal - cur) >= W * 0.31 ? cur : goal - dir * W * 0.31;
      const peek = el.querySelector(':scope > .peek'), inner = el.querySelector('.inner');
      el.style.zIndex = '3';
      const move = (a, z, ms, easing) => peek.animate([{ translate: `${(a - cur).toFixed(1)}px 0px` }, { translate: `${(z - cur).toFixed(1)}px 0px` }], { duration: T(ms), easing, fill: 'forwards' });
      if (start !== cur) { move(cur, start, 600, 'ease-in-out'); await wait(600, signal); }
      puffs(el);
      move(start, goal, 1400, 'cubic-bezier(.45,0,.25,1)');
      await wait(1400, signal);
      anim(inner, 'a-bounce', 700);
      st.drove = { k: el.dataset.k, run: +(Math.abs(goal - start) / W).toFixed(2), at: +(goal / W).toFixed(2), pond: !!span };
      await wait(300, signal);
    }

    // enter: 밖에서 들어와 자리 잡고 장면 끝까지 남는 그림(가까운 쪽 가장자리에서). { pic, x, y, s, ground?, k? }
    // 분류를 끝내고 고쳐진 것(enter + 같은 k 의 swap)이 주인공: 가운데에 무대 폭 34%(높이 70% 안)로 키워요
    function enlarge(el) {
      const W = stage.clientWidth, H = stage.clientHeight;
      el.style.left = '50%';
      if (!el.classList.contains('ground')) el.style.top = '46%';
      const b = bodyRect(el, w.id);
      if (!b.w || !b.h) return;
      const fk = Math.min((W * 0.34) / b.w, (H * 0.7) / b.h);
      if (fk > 1.01) el.style.height = (el.offsetHeight * fk).toFixed(1) + 'px';
    }
    async function enterProp(e, big) {
      const el = makeProp({ ...e, k: e.k || e.pic }, st.sc);
      el.classList.add('entered');
      propsEl.append(el);
      if (big) { el.classList.add('big'); enlarge(el); }
      fitHits();
      clampProps();
      const sr = rectOf(stage), r = rectOf(el);
      const f = sr.width / (stage.clientWidth || sr.width) || 1;
      const dx = (Number(e.x) < 50 ? sr.left - (r.left + r.width) : sr.right - r.left) / f;
      el.querySelector('.peek').animate([{ translate: `${dx.toFixed(1)}px 0px` }, { translate: '0px 0px' }], { duration: T(900), easing: 'cubic-bezier(.25,.9,.35,1.12)', fill: 'backwards' });
      await wait(900, signal);
      anim(el.querySelector('.inner'), 'a-bounce', 700);
      sparkle(el, 6);
      await wait(350, signal);
      return el;
    }

    // 정답 뒤 장면이 움직여요. ctx: { kind: 'pick'|'count'|'say', el?, id?, items? }
    // onCorrect: board = 고른 그림이 to 로 날아가 들어감 / pop = 숨은 소품(target)이 튀어나옴(to 가 있으면 이어서 to 로 들어감)
    //            jump = target 이 폴짝(to 가 있으면 이어서 to 로 들어감) / fx = 받은 쪽(to, 없으면 target)에 go·launch·splash·grow·fill
    //            enter = 새 그림이 밖에서 들어와 남음(anim 이 있으면 들어온 다음에 anim)
    // onCorrect 가 없거나 anim·enter 가 없으면(say·swap·also 만) 엔진 기본: 정답 소품이 무대에 있으면 jump(숨어 있으면 pop), 없으면 고른 카드가 무대 가운데로 날아감
    async function show(sc, ctx) {
      const oc = sc.onCorrect && typeof sc.onCorrect === 'object' ? sc.onCorrect : null;
      const answerProp = ctx.id != null ? (findK(ctx.id) || findPic(ctx.id)) : null;
      const en = oc?.enter && typeof oc.enter === 'object' && oc.enter.pic ? oc.enter : null;
      // 들어오는 그림은 먼저 무대에 올려요(to·also·swap 이 그 k 를 쓸 수 있게). 들어오는 동안 다른 연출은 기다려요.
      const enterK = en ? String(en.k || en.pic) : null;
      // 정답 연출이 시작되면 말하기 효과의 기울임은 0도로
      propsEl.classList.remove('fx-splash');
      st.showing = true; // 연출 중에는 주인공을 옮기지 않고 앞으로만
      const repair = ctx.kind === 'sort' && !!en && String(oc.swap?.k) === enterK;
      // 분류: 마지막 물건이 들어간 뒤 빈 선반을 지우고 통을 키워요(들어오는 것이 있으면 통은 그대로, 고치기면 통은 사라짐)
      if (ctx.kind === 'sort') await st.sortStage?.clear({ repair, enter: !!en });
      // 글자 맞추기: 남은 조각을 치워요(글자판은 장면 끝까지)
      st.spellStage?.clear();
      const entering = en ? enterProp(en, repair) : null;
      entering?.catch(() => {});
      let a = oc && SHOW_ANIMS.includes(oc.anim) ? oc.anim : null;
      let actor = null, dest = null;
      let fx = FX.includes(oc?.fx) ? oc.fx : (ctx.kind === 'say' && FX.includes(sc.fx) ? sc.fx : null);
      const driveTo = typeof oc?.to === 'number' ? oc.to : null;
      if (oc) {
        if (a === 'board') dest = findK(oc.to) || findK(oc.target);
        if (a === 'pop') actor = findK(oc.target) || answerProp || propsEl.querySelector('.prop.hid');
        if (a === 'jump') actor = findK(oc.target) || answerProp || findK(oc.to);
        if (a === 'pop' || a === 'jump') { const t = findK(oc.to); dest = t && t !== actor ? t : null; }
      }
      // anim 이 없으면(onCorrect 없음, say 만 있음 등) 기본 연출. fx 만 적은 세기·말하기는 fx 가 연출이에요(고르기는 카드도 날아와요).
      if (!a && !en && driveTo == null && (!fx || ctx.kind === 'pick')) {
        if (answerProp) { a = answerProp.classList.contains('hid') ? 'pop' : 'jump'; actor = answerProp; }
        else if (ctx.kind === 'pick') a = 'land';
        else a = 'cheer';
      }
      if (a === 'board' && (!dest || ['spell', 'letter', 'trace', 'write'].includes(ctx.kind))) a = ctx.kind === 'pick' ? 'land' : 'cheer';
      if ((a === 'pop' || a === 'jump') && !actor) a = ctx.kind === 'pick' ? 'land' : 'cheer';
      let fxTarget = null;
      if (fx) fxTarget = dest || findK(oc?.target) || findK(oc?.to) || actor || (enterK && findK(enterK)) || propsEl.querySelector('.prop.is-host') || biggest();
      // 도착 자리(to: x)가 있으면 그 소품은 달려가요: 화면 밖으로 떠나는 go 는 하지 않아요
      const driver = driveTo == null ? null : findK(oc.target) || actor || fxTarget || propsEl.querySelector('.prop:not(.is-host)');
      if (driver && fx === 'go') fx = null;
      // also: 정답 뒤 다른 소품도 함께 움직여요 [{ k, anim?, to? }] (예: 소방차가 오면 나무 위 고양이가 내려와 소방차 옆으로)
      const alsoList = (Array.isArray(oc?.also) ? oc.also : []).filter((x) => x && x.k != null && !(driver && String(x.k) === driver.dataset.k && x.to != null));
      const info = { anim: a || (en ? 'enter' : driver ? 'drive' : null), drive: driver?.dataset.k || null, enter: enterK, swap: !!oc?.swap, actor: actor?.dataset.k || null, to: dest?.dataset.k || null, fx: fx || null, fxTarget: fxTarget?.dataset.k || null, say: !!oc?.say,
        also: alsoList.map((x) => ({ k: String(x.k), anim: x.anim || null, to: x.to != null ? String(x.to) : null, found: !!findK(x.k) && (x.to == null || !!findK(x.to)) })) };
      if (entering) await entering;
      // onCorrect.bg: 정답 뒤 배경이 부드럽게 바뀌어요(예: 해가 나옴). 바닥선·소품 자리는 그대로.
      if (typeof oc?.bg === 'string') { setBg(oc.bg, sc.type === 'count'); info.bg = oc.bg; setLive({ bg: oc.bg }); }
      setLive({ show: info });
      ev('show', { scene: st.index, ...info });

      const rideP = Promise.all(alsoList.filter((x) => x.anim === 'ride' && x.to != null).map((x, i) => runRide(x, i)));
      rideP.catch(() => {});
      const plain = alsoList.filter((x) => !(x.anim === 'ride' && x.to != null));
      const follows = (x) => !!driver && x.to != null && String(x.to) === driver.dataset.k;
      const alsoP = Promise.all(plain.filter((x) => !follows(x)).map((x, i) => runAlso(x, i)));
      alsoP.catch(() => {});

      // 무대 소품 actor 가 dest 로 들어가요(탐)
      const ride = async (el) => {
        const svg = el.querySelector('.inner > svg');
        const art = svg ? svg.outerHTML : '';
        el.classList.add('gone');
        const rid = el.dataset.pic;
        await fly(el.querySelector('.inner'), art, dest, { ms: 650 });
        addRider(dest, rid);
        anim(dest.querySelector('.inner'), 'a-bounce', 800);
        sparkle(dest, 6);
        await wait(400, signal);
      };

      if (a === 'board') {
        const srcs = ctx.items && ctx.items.length ? ctx.items : ctx.el ? [ctx.el] : [];
        const html = ctx.kind === 'pick' ? pic(String(ctx.id)) : null;
        await Promise.all(srcs.map((s, i) => {
          const svg = s.querySelector('svg');
          const art = html || svg?.outerHTML || '';
          if (svg) svg.style.visibility = 'hidden';
          return fly(s, art, dest, { delay: i * 110 }).then(() => { if (ctx.kind === 'pick') s.classList.add('taken'); });
        }));
        if (ctx.kind === 'pick') addRider(dest, String(ctx.id));
        anim(dest.querySelector('.inner'), 'a-bounce', 800);
        sparkle(dest, 6);
        await wait(450, signal);
      } else if (a === 'pop') {
        actor.classList.remove('hid'); actor.classList.add('popped');
        actor.style.zIndex = '3'; // 옆 소품의 가림보다 앞
        anim(artOf(actor), 'a-jump', 700);
        await wait(800, signal);
        if (dest) await ride(actor);
      } else if (a === 'jump') {
        anim(artOf(actor), 'a-jump', 700);
        await wait(600, signal);
        if (dest) await ride(actor);
      } else if (a === 'land' && ctx.el) {
        const id = String(ctx.id);
        const el = makeProp({ pic: id, x: 50, y: 70, s: 1, ground: true, k: id }, st.sc);
        el.classList.add('landing');
        propsEl.append(el);
        const svg = ctx.el.querySelector('svg'); if (svg) svg.style.visibility = 'hidden';
        await fly(ctx.el, pic(id), el, { scale: 1, ms: 650 });
        ctx.el.classList.add('taken');
        el.classList.remove('landing');
        anim(el.querySelector('.inner'), 'a-jump', 700);
        await wait(500, signal);
      } else if (a === 'cheer') {
        propsEl.querySelectorAll('.prop .inner').forEach((el, i) => setTimeout(() => anim(el, 'a-jump', 800), T(i * 90)));
        await wait(600, signal);
      }
      await guard(rideP, signal); // 다 탄 뒤에 출발
      if (driver) await drive(driver, driveTo);
      await Promise.all(plain.filter(follows).map((x, i) => runAlso(x, i)));
      if (fx) await runFx(fxTarget, fx);
      await guard(alsoP, signal);
      // swap: 연출이 다 끝난 뒤 소품 k 의 그림을 pic 으로 바꾸고 작게 pop
      const sw = oc?.swap;
      if (sw && sw.k != null && sw.pic) {
        const el = findK(sw.k);
        if (el) {
          el.dataset.pic = String(sw.pic);
          const inner = el.querySelector('.inner');
          if (inner) { setArt(inner, pic(String(sw.pic))); paintRiders(); anim(inner, 'a-bounce', 600); }
          const seated = el.dataset.seated && artOf(el);
          if (seated) { setArt(seated, pic(String(sw.pic))); anim(seated, 'a-bounce', 600); }
          sparkle(el, 6);
          if (el.classList.contains('big')) enlarge(el);
          fitHits();
          await wait(450, signal);
        }
      }
      { const sr = rectOf(stage); uncoverHost(sr, sr.width / (stage.clientWidth || sr.width) || 1, null); } // 달려오거나 들어온 탈것 뒤에 주인공이 숨지 않게
      frontFriends();
      // 검사용: 연출이 끝난 화면에서 나온 친구가 가림에 덮인 비율, 들어온 그림이 무대 안에 보이는 비율
      const out = [...propsEl.querySelectorAll('.prop.popped:not(.gone)')].map((el) => ({ k: el.dataset.k, covered: +coveredRatio(el, w.id).toFixed(2) }));
      const came = enterK ? findK(enterK) : null;
      const rode = [...propsEl.querySelectorAll('.passenger, .prop.gone[data-rode]')].map((el) => el.dataset.rode);
      ev('after-show', { scene: st.index, rode, popped: out, drove: st.drove, enter: enterK ? { k: enterK, shown: came && !came.classList.contains('gone') ? +shownRatio(came, stage, w.id).toFixed(2) : 0 } : null });
    }
    // also 의 ride: 소품이 탈것(to)에 올라타요. 창이 있는 버스에 동물이면 창에, 아니면 탈것의 정해진 자리(seats.js)에 앉아
    // 탈것의 .inner 안으로 옮겨가요(그 뒤로 fx go 등 탈것이 움직이면 같이 움직임).
    async function runRide(x, i) {
      const el = findK(x.k), dest = findK(x.to);
      if (!el || !dest || el === dest || el.dataset.seated) return;
      const win = winRider(el.dataset.pic, dest);
      const seat = win ? null : nextSeat(dest);
      await wait(150 + i * 250, signal);
      el.dataset.rode = String(x.k);
      el.style.zIndex = '5';
      const peek = el.querySelector(':scope > .peek'), inner = el.querySelector('.inner');
      const R = rectOf(el), A = bodyRect(el, w.id), D = bodyRect(dest, w.id), box = rectOf(dest.querySelector('.inner'));
      const f = rectOf(stage).width / (stage.clientWidth || 1) || 1;
      const long = Math.max(A.w, A.h);
      const k = win ? 0.4 : (seat.size / 200) * box.width / long;
      const bx = (A.x + A.w / 2 - R.left) / R.width, by = (A.y + A.h - R.top) / R.height; // 몸통 발치(상자 비율)
      const flipped = !!dest.querySelector('.inner.flip');
      const tx = win ? D.x + D.w * 0.5 : box.left + ((flipped ? 200 - seat.x : seat.x) / 200) * box.width;
      const ty = win ? D.y + D.h * 0.5 : box.top + (seat.y / 200) * box.height;
      const dx = (tx - (A.x + A.w / 2)) / f, dy = (ty - (A.y + A.h)) / f;
      peek.style.transformOrigin = `${bx * 100}% ${by * 100}%`;
      peek.animate([{ translate: '0px 0px', scale: '1' }, { translate: `${(dx / 2).toFixed(1)}px ${(Math.min(0, dy) - (A.h / f) * 0.5).toFixed(1)}px`, scale: String((1 + k) / 2) }, { translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, scale: String(k) }],
        { duration: T(900), easing: 'ease-in-out', fill: 'forwards' });
      await wait(900, signal);
      if (win) { el.classList.add('gone'); addRider(dest, el.dataset.pic); }
      else sitOn(el, dest, seat);
      anim(dest.querySelector('.inner'), 'a-bounce', 700);
      sparkle(dest, 6);
      await wait(350, signal);
    }
    // also 한 칸: to 가 있으면 그 소품 옆(바닥선 위)으로 걸어가고, 없으면 anim 으로 신나게 움직여요
    async function runAlso(x, i) {
      const el = findK(x.k);
      if (!el) return;
      await wait(150 + i * 120, signal);
      const inner = artOf(el);
      const dest = x.to != null && !el.dataset.seated ? findK(x.to) : null;
      if (dest && dest !== el) {
        const A = visRect(el, w.id), D = visRect(dest, w.id), sr = rectOf(stage);
        const fromLeft = A.x + A.w / 2 < D.x + D.w / 2;
        let tx = fromLeft ? D.x - A.w * 0.5 : D.x + D.w + A.w * 0.5;
        tx = Math.max(sr.left + A.w / 2 + 4, Math.min(sr.right - A.w / 2 - 4, tx));
        const dx = tx - (A.x + A.w / 2), dy = D.y + D.h - (A.y + A.h);
        el.style.zIndex = el.classList.contains('find-spot') ? '11' : '4'; // 탈것(3)보다 앞
        const ms = T(950);
        el.querySelector('.peek')?.animate([{ translate: '0px 0px' }, { translate: `${dx.toFixed(1)}px ${(dy - 0).toFixed(1)}px` }], { duration: ms, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' });
        anim(inner, 'a-jump', 800);
        await wait(950, signal);
        anim(inner, 'a-bounce', 700);
        await wait(300, signal);
      } else {
        const ms = playAnim(inner, ANIMS.includes(x.anim) ? x.anim : 'jump', 800);
        await wait(Math.max(700, ms), signal);
      }
    }

    // stars:false = 주인공이 대신 보여 준 정답(별 없음, 기록 없음)
    async function correct(el, praise, ctx, { stars = true } = {}) {
      setLive({ phase: 'praise' });
      mood('happy');
      audio.sfx('correct');
      if (stars) {
        st.gained++;
        store.addStars(1);
        store.logEvent('correct');
        store.logEvent('star');
        ev('star', { reason: 'correct' });
        flyStar(el);
        setTimeout(() => { refreshStars(true); audio.sfx('star'); }, T(500));
      } else ev('shown', { scene: st.index });
      const sc = st.sc;
      // 다 센 뒤 숫자 번호표는 정답 연출이 시작될 때 사라져요(물건이 날아가도 공중에 남지 않게)
      if (ctx.kind === 'count') overlay.querySelector('.count-rows')?.classList.add('done');
      const showing = show(sc, ctx);
      showing.catch(() => {});
      if (praise) await say(praise);
      // onCorrect.go: 통이 대사와 함께 떠나요(연출로 선반을 치우고 통을 키운 뒤)
      const leave = ctx.kind === 'sort' && Array.isArray(sc.onCorrect?.go) ? guard(showing, signal).then(() => st.sortStage?.depart(sc.onCorrect.go)) : null;
      leave?.catch(() => {});
      if (sc.onCorrect?.say) { mood('talk'); await say(sc.onCorrect.say); mood('happy'); }
      await guard(showing, signal);
      if (leave) await guard(leave, signal);
      mood('idle');
    }

    // 8초 무반응 → 다시 말하기(최대 3번). giveUp 이 있으면 3번 뒤에도 8초 조용할 때 한 번 불러요
    // (주인공이 부드럽게 정답을 보여 주고 넘어가요, 별 없음).
    function idler(repeat, giveUp) {
      let timer = null, n = 0, stopped = false;
      const arm = () => {
        clearTimeout(timer);
        if (stopped) return;
        if (n >= MAX_REPROMPT) {
          if (!giveUp) return;
          timer = setTimeout(async () => {
            if (stopped || live.noGiveUp) return; // noGiveUp: 테스트가 한 장면에 머물 때(__QA.giveUp(false))
            stopped = true;
            setLive({ gaveUp: true });
            ev('giveup', { scene: st.index });
            try { await giveUp(); } catch (e) { if (!(e instanceof Aborted)) throw e; }
          }, T(IDLE_MS));
          return;
        }
        timer = setTimeout(async () => {
          if (stopped) return;
          n++;
          setLive({ reprompts: n });
          ev('reprompt', { n });
          try { await repeat(n); } catch (e) { if (!(e instanceof Aborted)) throw e; return; }
          arm();
        }, T(IDLE_MS));
      };
      const stop = () => { stopped = true; clearTimeout(timer); };
      signal.addEventListener('abort', stop, { once: true });
      return { arm, pause: () => clearTimeout(timer), stop, reset: () => { n = 0; } };
    }

    // 보기 카드들 중 정답을 고를 때까지. cards: [{ el, id }]
    // start()는 질문을 다 읽은 뒤 불러요(그때부터 8초를 셈). voice(c): 누르면 먼저 말해 줄 낱말(1단계 숫자 카드의 수).
    function chooseLoop({ cards, answer, ask, hint, praise, item, kind, items, voice, won }) {
      let startFn;
      const done = new Promise((resolve, reject) => {
        let wrong = 0, busy = false, helped = false;
        const giveUp = async () => {
          busy = true;
          const a = cards.find((x) => x.id === answer);
          cards.forEach((x) => { x.el.classList.remove('glow'); if (x !== a) x.el.classList.add('off', 'dim'); });
          if (!helped) { helped = true; st.helped++; setLive({ helped: st.helped }); }
          a.el.classList.add('glow');
          mood('talk');
          try {
            await say(L.together);
            a.el.classList.remove('glow');
            anim(a.el, 'a-win', 900);
            await won?.(a);
            await correct(a.el, praise, { kind, el: a.el, id: a.id, items: items?.() }, { stars: false });
            resolve();
          } catch (e) { reject(e); }
        };
        const idle = idler(() => say(ask), giveUp);
        signal.addEventListener('abort', () => reject(new Aborted()), { once: true });
        for (const c of cards) {
          tap(c.el, c.tapId, async () => {
            if (busy) return;
            idle.pause();
            if (voice) {
              busy = true;
              anim(c.el, 'a-win', 500);
              try { await say(voice(c)); } catch (e) { busy = false; if (e instanceof Aborted) return reject(e); throw e; }
              busy = false;
            }
            if (c.id === answer) {
              busy = true; idle.stop();
              cards.forEach((x) => { x.el.classList.remove('glow'); if (x !== c) x.el.classList.add('off', 'dim'); });
              anim(c.el, 'a-win', 900);
              try { await won?.(c); await correct(c.el, praise, { kind, el: c.el, id: c.id, items: items?.() }); resolve(); } catch (e) { reject(e); }
              return;
            }
            busy = true;
            wrong++; st.mistakes++;
            setLive({ wrong, phase: 'feedback' });
            ev('wrong', { id: c.id });
            store.logEvent('wrong', { item });
            anim(c.el, 'a-no', 900);
            audio.sfx('wrong');
            mood('think');
            propsEl.querySelectorAll('.prop.hid .cover').forEach((x) => anim(x, 'a-wiggle', 600)); // 숨은 친구 단서
            try {
              await say(L.retry);
              if (wrong >= 2) {
                const a = cards.find((x) => x.id === answer);
                a.el.classList.add('glow');
                if (!helped) { helped = true; st.helped++; setLive({ helped: st.helped }); }
                ev('glow', { id: answer });
                await say(hint || ask);
              }
            } catch (e) { if (e instanceof Aborted) return reject(e); throw e; }
            busy = false;
            mood('idle');
            setLive({ phase: 'ask' });
            idle.arm();
          }, { label: String(c.id), group: c.group });
        }
        startFn = () => { setLive({ phase: 'ask' }); idle.arm(); };
      });
      done.catch(() => {}); // 질문을 읽는 동안 화면을 나가도 처리 안 된 거부가 되지 않게(기다리는 쪽은 따로 받아요)
      setLive({ wrong: 0, reprompts: 0 });
      return { done, start: () => startFn() };
    }

    // 하나 더 / 하나 빼기(M2 R8). 들어오는 것은 폴짝폴짝 뛰어 들어와 하늘색 테두리, 떠난 자리는 점선 윤곽.
    async function changeCount(list, arrive, id) {
      await wait(250, signal);
      for (const it of list) {
        it.classList.remove('pop');
        const inner = it.querySelector('.inner');
        const sr = rectOf(stage), r = rectOf(it);
        const f = sr.width / (stage.clientWidth || sr.width) || 1;
        const right = r.left + r.width / 2 > sr.left + sr.width / 2;
        const out = (right ? sr.right - r.left : -(r.right - sr.left)) / f; // 가까운 쪽 무대 밖까지
        const sky = /^(balloon|star|bird|butterfly|airplane|kite|bee)/.test(id);
        const hops = (a, b, up) => Array.from({ length: 9 }, (_, k) => {
          const t = k / 8;
          return { translate: `${(a + (b - a) * t).toFixed(1)}px ${(k % 2 ? -up : 0).toFixed(1)}px`, rotate: (k % 2 ? (k % 4 === 1 ? -9 : 9) : 0) + 'deg' };
        });
        const h0 = r.height / f;
        if (arrive) {
          it.classList.remove('coming');
          it.classList.add('came');
          audio.sfx('tap');
          inner.animate(sky ? [{ translate: `${(out * 0.5).toFixed(1)}px ${(-h0 * 2.2).toFixed(1)}px`, rotate: '14deg' }, { translate: '0px 0px', rotate: '0deg' }] : hops(out, 0, h0 * 0.4),
            { duration: T(1100), easing: 'ease-out', fill: 'backwards' });
          await wait(1100, signal);
          anim(inner, 'a-bounce', 700);
          sparkle(it, 6);
          await wait(350, signal);
        } else {
          // 떠나는 그림은 복사본(.leaver): 제자리에는 점선 윤곽만 남아요
          const ghost = h('div', { class: 'leaver', html: inner.innerHTML });
          it.append(ghost);
          const body = bodyOf(inner.querySelector(':scope > svg'), id) || { cx: 50, cy: 52, w: 76, h: 76 };
          it.classList.add('left');
          it.removeAttribute('data-tap'); it.removeAttribute('data-group'); it.removeAttribute('role'); it.removeAttribute('tabindex');
          it.append(h('i', { class: 'left-mark', 'aria-hidden': 'true', style: { left: body.cx - body.w / 2 + '%', top: body.cy - body.h / 2 + '%', width: body.w + '%', height: body.h + '%' } }));
          audio.sfx('tap');
          const wave = [0, -16, 14, -16, 10, 0].map((d) => ({ rotate: d + 'deg' })); // 손 흔들듯
          await guard(ghost.animate(wave, { duration: T(600) }).finished, signal);
          const away = sky
            ? [{ translate: '0px 0px', rotate: '0deg' }, { translate: `${(out * 0.25).toFixed(1)}px ${(-h0 * 1.6).toFixed(1)}px`, rotate: '-12deg' }, { translate: `${(out * 0.5).toFixed(1)}px ${(-(r.bottom - sr.top) / f - h0).toFixed(1)}px`, rotate: '14deg' }]
            : hops(0, out, h0 * 0.3);
          ghost.animate(away, { duration: T(1300), easing: 'ease-in', fill: 'forwards' });
          await wait(1300, signal);
          ghost.remove();
          await wait(200, signal);
        }
        setLive({ change: arrive ? 'in' : 'out' });
        ev('count-change', { d: arrive ? 1 : -1 });
      }
    }

    // ---- 유형 ----
    // find·sort 에 넘기는 판 상태
    const env = () => ({ stage, propsEl, overlay, hostEl, signal, st, w, L, say, mood, setLive, setReplay, idler, correct, fitHits, sparkle, paintRiders,
      rideIn: (bin, rid) => addRider(bin, rid, true), // 버스 통: 동물도 물건도 창 자리에
      willRide: (busPic) => hasWindows(busPic),
      waterBand, isFriend });
    const TYPES = {
      find: (sc) => findType(env(), sc),
      sort: (sc) => sortType(env(), sc),
      spell: (sc) => spellType({ ...env(), tray, fitHits, clampProps }, sc),
      letter: (sc) => letterType({ ...env(), chooseLoop, temp }, sc),
      trace: (sc) => traceType(env(), sc),
      write: (sc) => writeType(env(), sc),
      async story(sc) {
        setLive({ phase: 'narrate' });
        setReplay(() => say(sc.say));
        // 나레이션 중 소품을 누르면 움직임·효과음만, 소품 말은 나레이션이 끝난 뒤에(나레이션을 끊지 않음)
        st.narrating = true; st.queued = null;
        mood('talk');
        try { await say(sc.say); } finally { st.narrating = false; }
        mood('idle');
        if (st.queued) { const q = st.queued; st.queued = null; mood('talk'); await say(q); mood('idle'); }
        // 아직 안 누른 소품이 있으면 다음 버튼 전에 한 번 권해요
        const left = (sc.props || []).filter((x) => x.tap && !st.tapped.has(String(x.k || x.pic)));
        if (left.length) { ev('tap-more', { k: String(left[0].k || left[0].pic) }); mood('talk'); await say(left[0].tap.more || L.tapMore); mood('idle'); }
        // 다음 버튼은 소품 둘을 눌러 봤거나(누를 것이 하나면 하나) 8초가 지난 뒤에
        const tappable = (sc.props || []).filter((x) => x.tap).map((x) => String(x.k || x.pic));
        const needTaps = Math.min(2, tappable.length);
        if (st.tapped.size < needTaps) {
          setLive({ phase: 'tapwait' });
          await guard(new Promise((resolve) => {
            const t = setTimeout(resolve, T(IDLE_MS));
            st.onTapped = () => { if (st.tapped.size >= needTaps) { clearTimeout(t); setTimeout(resolve, T(900)); } };
            signal.addEventListener('abort', () => clearTimeout(t), { once: true });
          }), signal);
          st.onTapped = null;
        }
        const next = btn('next', 'next-btn pop', ICON.next, () => {}, { label: '다음' });
        tray.append(next);
        setLive({ phase: 'next' });
        await new Promise((resolve, reject) => {
          let n = 0;
          let t = setTimeout(function nudge() {
            anim(next, 'a-bounce', 900);
            // 글 모르는 아이에게 화살표는 처음엔 뜻이 없어서 소리로도 권해요(최대 3번)
            if (n < MAX_REPROMPT) { n++; ev('next-cue', { n }); setLive({ reprompts: n }); say(L.nextCue).catch(() => {}); }
            t = setTimeout(nudge, T(IDLE_MS));
          }, T(IDLE_MS));
          next.addEventListener('click', () => { clearTimeout(t); audio.sfx('page'); resolve(); }, { once: true });
          signal.addEventListener('abort', () => { clearTimeout(t); reject(new Aborted()); }, { once: true });
        });
      },

      async pick(sc) {
        const choices = shuffle(sc.choices || []);
        setLive({ phase: 'narrate', answer: sc.answer, choices });
        setReplay(() => say(sc.ask));
        mood('talk'); await say(sc.say);
        const cards = choices.map((id, i) => {
          const el = h('div', { class: 'choice pop', style: { animationDelay: i * 90 + 'ms' }, html: pic(id) });
          return { el, id, tapId: 'choice:' + id };
        });
        tray.append(h('div', { class: 'choices' }, cards.map((c) => c.el)));
        layoutTray();
        const loop = chooseLoop({ cards, answer: sc.answer, ask: sc.ask, hint: sc.hint, praise: sc.praise, item: sc.answer, kind: 'pick' });
        setLive({ phase: 'asking' });
        mood('talk'); await say(sc.ask); mood('idle');
        loop.start();
        await loop.done;
      },

      async count(sc) {
        const n = Math.max(1, Math.min(10, sc.n | 0));
        const hasChoices = Array.isArray(sc.choices) && sc.choices.length;
        // n 이 5 이하인 개수 고르기는 숫자 카드 1~5 를 차례대로(섞지 않음), 6 이상은 데이터의 3장을 섞어서
        const five = hasChoices && n <= 5;
        setLive({ phase: 'narrate', answer: n, mode: hasChoices ? 'choose' : 'tap', counted: 0 });
        setReplay(() => say(sc.ask));
        // from(M2 R8): 처음에 from 개가 놓여 있다가 say 뒤에 들어오거나(n > from) 떠나서(n < from) n 개가 돼요
        const from = hasChoices && Number.isInteger(sc.from) && sc.from >= 1 && sc.from <= 10 && sc.from !== n ? sc.from : n;
        const slots = Math.max(from, n);
        const told = from === n ? null : say(sc.say);
        told?.catch(() => {});
        if (!told) await say(sc.say);
        // 물건은 타일 없이 무대 바닥 위, 주인공·소품을 피한 빈 구간에(layoutCount). 5개 이하는 한 줄, 자리 없으면 두 줄·작게.
        const box = h('div', { class: 'count-rows' });
        overlay.append(box);
        let counted = 0, gave = false;
        let doneCounting;
        const counting = new Promise((r) => { doneCounting = r; });
        const items = [];
        // 번호 부르기는 줄을 세워 차례로(빠르게 연달아 눌러도 눌린 만큼 모두 세고, 소리가 서로 끊지 않음). 눌린 물건의 번호표는 바로 붙어요.
        let pendingSay = 0, sayChain = Promise.resolve();
        const speakCount = (m) => {
          pendingSay++;
          sayChain = sayChain.then(async () => {
            try { await say(L.numbers[m - 1] || String(m)); }
            catch (e) { if (!(e instanceof Aborted)) throw e; }
            finally { pendingSay--; }
          });
          return sayChain;
        };
        const countIt = (it) => {
          if (it.classList.contains('counted')) { anim(it.firstElementChild, 'a-wiggle', 500); return Promise.resolve(); }
          idle?.pause();
          counted++;
          it.classList.add('counted');
          it.append(h('b', { class: 'badge' }, String(counted)));
          anim(it.firstElementChild, 'a-jump', 600);
          audio.sfx('tap');
          setLive({ counted });
          ev('count', { k: counted });
          const mine = counted;
          return speakCount(mine).then(() => {
            if (signal.aborted) return;
            if (mine === n) doneCounting(it);
            else if (pendingSay === 0 && counted < n) idle?.arm();
          });
        };
        const idle = hasChoices ? null : idler(() => say(sc.ask), async () => {
          // 3번 권해도 조용: 주인공이 같이 세어 줘요(별 없음)
          gave = true; st.helped++; setLive({ helped: st.helped });
          mood('talk'); await say(L.together);
          for (const it of items) if (!it.classList.contains('counted')) await countIt(it);
        });
        let changing = from !== n;
        for (let k = 0; k < slots; k++) {
          const it = h('div', { class: 'count-item pop' + (k >= from ? ' coming' : ''), style: { animationDelay: k * 80 + 'ms' } }, h('div', { class: 'inner', html: pic(sc.pic) }));
          tap(it, 'count:' + k, () => { if (gave || changing || it.classList.contains('left')) return; countIt(it); }, { group: 'count', label: String(k + 1) });
          items.push(it);
        }
        countCfg = { n: slots, pic: sc.pic, items, box, sizes: null };
        layoutCount();
        if (told) {
          setLive({ from });
          await told;
          await changeCount(items.slice(Math.min(from, n)), n > from, sc.pic);
          changing = false;
          if (n < from) items.length = n;
        }
        if (!hasChoices) {
          setLive({ phase: 'ask', wrong: 0, reprompts: 0 });
          mood('talk'); await say(sc.ask); mood('idle');
          idle.arm();
          const last = await guard(counting, signal);
          idle.stop();
          items.forEach((x) => x.classList.add('off'));
          await wait(300, signal);
          await correct(last, sc.praise, { kind: 'count', el: last, id: sc.pic, items }, { stars: !gave });
          return;
        }
        const nums = five ? [1, 2, 3, 4, 5] : shuffle(sc.choices.slice(0, 3));
        const cards = nums.map((v, i) => ({
          el: h('div', { class: 'choice num pop', style: { animationDelay: i * 90 + 'ms', color: five ? NUM_COLORS[i] : null } }, h('span', {}, String(v))),
          id: Number(v), tapId: 'num:' + v, group: five ? 'num' : null, // 다섯 장은 누를 곳 4개 계산에서 한 묶음
        }));
        tray.append(h('div', { class: 'choices' + (five ? ' five' : '') }, cards.map((c) => c.el)));
        layoutTray();
        setLive({ choices: nums });
        const loop = chooseLoop({ cards, answer: n, ask: sc.ask, hint: sc.hint, praise: sc.praise, item: n, kind: 'count', items: () => items,
          voice: (lv.tags?.stage || 1) === 1 ? (c) => L.numbers[c.id - 1] || String(c.id) : null });
        setLive({ phase: 'asking' });
        mood('talk'); await say(sc.ask); mood('idle');
        loop.start();
        await loop.done;
      },

      async say(sc) {
        const times = Math.max(1, Math.min(3, sc.times | 0 || 1));
        setLive({ phase: 'narrate', answer: sc.word, times, heard: 0 });
        setReplay(() => say(sc.word));
        mood('talk'); await say(sc.say); mood('idle');
        const steps = h('div', { class: 'say-steps' }, Array.from({ length: times }, () => h('i')));
        tray.append(steps);
        let useMic = store.settings().mic && mic.supported();
        let heard = 0;
        const fx = FX.includes(sc.fx) ? sc.fx : 'grow';
        const fxStep = (k) => {
          steps.children[k]?.classList.add('done');
          propsEl.style.setProperty('--fx', String((k + 1) / times));
          propsEl.classList.add('fx-' + fx);
          propsEl.querySelectorAll('.prop .inner').forEach((el) => anim(el, 'a-fx', 700));
          audio.sfx('tap');
        };
        // 마이크 대신 누르기
        const tapOnce = (first) => new Promise((resolve, reject) => {
          const b = btn('say:tap', 'say-tap pop', ICON.mouth, () => { idle.stop(); b.remove(); resolve('tap'); }, { label: sc.word });
          tray.append(b);
          setLive({ phase: 'tapsay', mode: 'tap' });
          const idle = idler(() => say(sc.word), () => { b.remove(); resolve('giveup'); });
          signal.addEventListener('abort', () => reject(new Aborted()), { once: true });
          (first ? say(L.tapCue).then(() => say(sc.word)) : say(sc.word)).then(() => idle.arm(), () => {});
        });

        for (let k = 0; k < times; k++) {
          if (!useMic) {
            if ((await tapOnce(k === 0 && heard === 0)) === 'giveup') break; // 조용하면 캐릭터가 대신 말해요
            heard++; setLive({ heard }); fxStep(k);
            continue;
          }
          mood('talk');
          if (k === 0) await say(L.sayCue);
          await say(sc.word);
          mood('idle');
          let res = await listenOnce();
          if (res === 'silence') { // 한 번 더 권해요
            mood('talk'); await say(L.sayAgain); await say(sc.word); mood('idle');
            res = await listenOnce();
          }
          if (res === 'denied') { useMic = false; k--; continue; }
          if (res === 'voice') { heard++; setLive({ heard }); fxStep(k); await wait(250, signal); continue; }
          break; // 두 번 권해도 조용하면 캐릭터가 대신 말해요
        }
        if (heard > 0) {
          for (let k = heard; k < times; k++) fxStep(k);
          await correct(stage, sc.praise, { kind: 'say' });
        } else {
          // 지휘자 결정: 조용하면 캐릭터가 대신 말하고 장면 연출은 끝까지, 별만 안 줘요
          setLive({ phase: 'skip' }); ev('say-skip');
          mood('talk');
          await say(L.together);
          await say(sc.word);
          for (let k = 0; k < times; k++) fxStep(k);
          mood('happy');
          const showing = show(sc, { kind: 'say' });
          showing.catch(() => {});
          if (sc.onCorrect?.say) { mood('talk'); await say(sc.onCorrect.say); mood('happy'); }
          await guard(showing, signal);
          mood('idle');
        }

        async function listenOnce() {
          setReplay(null); // 들을 땐 소리를 내지 않아요
          const music = audio.pauseAll();
          const ear = h('div', { class: 'ear', html: ICON.ear });
          tray.append(ear);
          mood('think');
          setLive({ phase: 'listen', mode: 'mic' });
          let r;
          try { r = await guard(mic.listen({ ms: LISTEN_MS, signal }), signal); }
          finally { ear.remove(); }
          ev('heard', { r });
          audio.wake();
          if (music) audio.music(music);
          setReplay(() => say(sc.word));
          mood('idle');
          return r;
        }
      },
    };

    // ---- 소품 ----
    // pr: { pic, x, y, s, flip?, ground?, k?, hideBehind?, tap? } — pic:'host' 는 이 월드 주인공
    function makeProp(pr, sc) {
      const isHost = pr.pic === 'host';
      const s = Number(pr.s) || 1;
      const k = String(pr.k || pr.pic);
      const inner = h('div', { class: 'inner' + (pr.flip ? ' flip' : ''), html: isHost ? host(w.id, st.mood) : pic(pr.pic) });
      const el = h('div', {
        class: 'prop' + (pr.ground ? ' ground' : '') + (isHost ? ' is-host' : '') + (pr.hideBehind ? ' hid' : ''),
        'data-k': k, 'data-pic': pr.pic, 'data-cover': pr.hideBehind || null,
        'data-water': (pr.zone ? pr.zone === 'water' : pr.pic === 'boat' || pr.pic === 'whale' || pr.hideBehind === 'wave') ? '1' : null,
        'data-sky': !pr.ground && SKY.test(pr.pic) && Number(pr.y) <= 40 ? '1' : null,
        style: { left: pr.x + '%', top: pr.ground ? null : `calc(${pr.y}% * var(--ky, 1))`, '--s': s,
          '--peek-y': Number(pr.peek) > 0 ? -Math.min(0.4, Number(pr.peek)) * 100 + '%' : null, // 숨은 소품이 가림 그림 위로 보이는 비율
          '--cover-s': Number(pr.coverS) > 0 ? Math.min(2, Number(pr.coverS)) : null }, // 가림 그림만 키움
      }, h('div', { class: 'peek' }, inner));
      if (pr.hideBehind) el.append(h('div', { class: 'cover', html: pic(pr.hideBehind) }));
      // 누르는 자리는 그림 몸통(상자의 약 76%, 최소 64px) — 상자 여백끼리 겹쳐 엉뚱한 그림이 눌리지 않게
      const hit = () => { const x = h('div', { class: 'hit' }); el.append(x); return x; };
      if (sc.type === 'story' && pr.tap) {
        el.classList.add('tappable');
        const says = [].concat(pr.tap.say); // 배열이면 누를 때마다 돌아가며
        let taps = 0;
        tap(hit(), 'prop:' + k, () => {
          const a = ANIMS.includes(pr.tap.anim) ? pr.tap.anim : 'bounce';
          playAnim(el.dataset.seated ? artOf(el) : inner, a, 900);
          audio.sfx('tap');
          st.tapped.add(k);
          st.onTapped?.();
          const line = says[taps++ % says.length];
          if (st.narrating) { st.queued = line; ev('prop-queued', { k }); return; }
          say(line).catch(() => {});
        }, { label: k });
      } else if (isHost) {
        // 무대 위 주인공을 누르면 다시 듣기 (안내 캐릭터와 같은 일)
        el.classList.add('tappable');
        const x = hit();
        x.dataset.frame = '1';
        tap(x, 'host', () => { if (!replay()) anim(inner, 'a-wiggle', 500); }, { label: '다시 듣기' });
      }
      return el;
    }

    // 누르는 자리를 그림이 실제로 그려진 곳(SVG getBBox)에 맞춰요. 최소 64px.
    // 숨은 소품은 가림 그림과 그 위로 살짝 보이는 부분을 합친 자리가 누르는 곳이에요.
    function fitHits() {
      for (const el of propsEl.querySelectorAll('.prop')) {
        const hit = el.querySelector(':scope > .hit');
        const svg = el.querySelector('.inner > svg');
        if (!hit || !svg) continue;
        let b = bodyOf(svg, el.dataset.pic + (el.dataset.pic === 'host' ? ':' + w.id : ''));
        if (!b) continue;
        const flip = el.querySelector('.inner.flip');
        if (flip) b = { ...b, cx: 100 - b.cx };
        const cover = el.classList.contains('hid') && el.querySelector(':scope > .cover > svg');
        const c = cover && bodyOf(cover, 'cover:' + el.dataset.cover);
        if (c) {
          const peek = -(parseFloat(el.style.getPropertyValue('--peek-y')) || -20);
          const l = Math.min(b.cx - b.w / 2, c.cx - c.w / 2), r = Math.max(b.cx + b.w / 2, c.cx + c.w / 2);
          const t = Math.min(b.cy - b.h / 2 - peek, c.cy - c.h / 2), bt = c.cy + c.h / 2;
          b = { cx: (l + r) / 2, cy: (t + bt) / 2, w: r - l, h: bt - t };
        }
        const max = c ? 130 : 100;
        Object.assign(hit.style, { left: b.cx + '%', top: b.cy + '%', width: `max(64px, ${Math.min(max, b.w * 0.92).toFixed(1)}%)`, height: `max(64px, ${Math.min(max, b.h * 0.92).toFixed(1)}%)` });
      }
    }

    // ---- 장면 그리기 ----
    function render(sc, i) {
      clearTemp();
      tray.innerHTML = '';
      overlay.innerHTML = '';
      overlay.style.removeProperty('--cs');
      countCfg = null; live.count = null; live.sort = null; live.water = null; st.relayout = null; st.sortStage = null; st.spellStage = null; st.drove = null; st.onTapped = null;
      propsEl.className = 'props';
      propsEl.style.removeProperty('--fx');
      st.sc = sc; st.index = i; st.queued = null; st.showing = false; st.tapped = new Set();
      // 세기 장면은 셀 물건과 같아 보이는 큰 장식(별 등)이 없는 배경으로(art scene(bg,{decor:false}))
      const noDecor = sc.type === 'count';
      // 보기 칸이 없는 유형은 세로에서 무대를 크게(style.css .no-tray)
      const wideStage = ['find', 'sort', 'letter', 'trace', 'write'].includes(sc.type);
      stage.parentElement.classList.toggle('no-tray', wideStage);
      stage.parentElement.classList.toggle('spell', sc.type === 'spell'); // 조각 자리(style.css .play-wrap.spell)
      // 가로 화면에서 보기 칸이 비는 유형은 무대를 넓게
      stage.parentElement.classList.toggle('no-tray-l', (sc.type === 'count' && !(Array.isArray(sc.choices) && sc.choices.length)) || sc.type === 'letter' || sc.type === 'trace' || sc.type === 'write');
      // 이야기·말하기: '다음'·말하기 버튼은 늘 화면 아래 가운데(폰 가로만 오른쪽 칸). style.css .over-tray
      stage.parentElement.classList.toggle('over-tray', goScene(sc));
      hostEl.style.left = hostEl.style.top = hostEl.style.width = '';
      propsEl.innerHTML = '';
      for (const pr of sc.props || []) propsEl.append(makeProp(pr, sc));
      // 큰 관람차는 언제나 뒤 배경처럼(다른 소품의 그림·누를 곳을 덮지 않게)
      propsEl.querySelectorAll('.prop[data-pic^="ferris-wheel"]').forEach((el) => propsEl.prepend(el));
      planSeats(sc);
      // 주인공이 무대에 소품으로 나오면 구석 안내 캐릭터는 숨겨요(한 화면에 두 번 나오지 않게)
      hostEl.hidden = !!(sc.hostHidden || (sc.props || []).some((x) => x.pic === 'host' || HOST_ABOARD.includes(x.pic)));
      seatProps(sc);
      paintRiders();
      setBg(sc.bg, noDecor);
      layout();
      fitHits();
      setDots({ n: lv.scenes.length, i });
      setReplay(null);
      live.scene = { level: lv.id, world: w.id, index: i, n: i + 1, total: lv.scenes.length, type: sc.type || 'story',
        answer: null, choices: null, phase: 'render', wrong: 0, reprompts: 0, helped: st.helped, show: null,
        bg: sc.bg, decorOff: noDecor && decorOffSupported(), ready: false };
      // ready: 이 장면의 무대 그림(배경·소품·배치)이 화면에 다 올라와 자리가 잡힌 뒤 true. 봇은 이걸 기다려요(장면 전환 경쟁 방지).
      const mine = i;
      const markReady = () => { if (live.scene && live.scene.index === mine && st.index === mine && !live.scene.ready) { layout(); live.scene = { ...live.scene, ready: true }; } };
      requestAnimationFrame(() => requestAnimationFrame(markReady));
      setTimeout(markReady, 200);
      stage.classList.remove('enter'); void stage.offsetWidth; stage.classList.add('enter');
    }

    // ---- 진행 ----
    const startAt = Math.max(0, Math.min(lv.scenes.length - 1, p.scene | 0));
    render(lv.scenes[startAt], startAt);
    if (startAt === 0) {
      setLive({ phase: 'intro' });
      mood('talk');
      await say(lv.title);
      await say(lv.intro);
      mood('idle');
    }
    for (let i = startAt; i < lv.scenes.length; i++) {
      const sc = lv.scenes[i];
      if (i !== startAt) render(sc, i);
      store.setResume(lv.id, i);
      const run = TYPES[sc.type] || TYPES.story;
      await run(sc);
      await wait(350, signal);
    }

    // ---- 판 끝 ----
    live.scene = { ...live.scene, phase: 'done' };
    st.gained++;
    store.addStars(1);
    store.logEvent('star');
    store.logEvent('complete', { level: lv.id });
    ev('star', { reason: 'finish' });
    const r = rating(st.helped);
    const res = store.saveLevelResult(lv.id, r);
    const unlocked = checkUnlocks().map((x) => x.id);
    const sticker = stickerOf(lv);
    const newSticker = store.addSticker(sticker);
    store.clearResume();
    ev('complete', { level: lv.id, rating: r, helped: st.helped });
    nav.go('complete', { level: lv.id, bg: bgPic.dataset.bg, rating: r, best: res.stars, gained: st.gained, unlocked, sticker: newSticker || (res.plays === 1 && sticker) ? sticker : null });
  },
};
