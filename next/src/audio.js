// 소리: 나레이터 음성(voice/index.json mp3 우선 → 없으면 기기 TTS), 배경음악, 효과음.
// - 새 소리는 이전 소리를 끊어요.
// - 아이폰: AudioContext는 시작 화면의 터치 안에서 깨워요(unlock). speechSynthesis 상태값은 믿지 않고
//   onend + 길이 추정 타이머 중 먼저 오는 쪽으로 끝을 판단해요.
import { vkey } from './vkey.js';
import { T } from './timing.js';
import { qalog, ev } from './qalog.js';
import * as store from './store.js';

const ROOT = new URL('../', import.meta.url); // next/
let voiceIndex = {};
let audioIndex = { bgm: {}, sfx: {} };
let ctx = null;
let voiceGain, bgmGain, sfxGain;
// 부모 화면의 소리 크기(0~100) → 실제 세기. 배경음악은 100 이어도 목소리를 덮지 않게 낮춰요.
const BGM_MAX = 0.7, DUCK = 0.17; // DUCK: 말하는 동안 배경음악을 줄이는 비율
let ducked = false;
const vol = (key) => Math.min(100, Math.max(0, Number(store.settings()[key]) || 0)) / 100;
const bgmLevel = () => vol('volBgm') * BGM_MAX * (ducked ? DUCK : 1);
// 설정을 바꾼 뒤 부르면 지금 나는 소리에도 바로 적용돼요
export function applyVolume() {
  if (!ctx) return;
  for (const [g, v] of [[voiceGain, vol('volVoice')], [bgmGain, bgmLevel()], [sfxGain, vol('volSfx')]]) {
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setTargetAtTime(v, ctx.currentTime, 0.03);
  }
}
export function levels() { return ctx ? { voice: voiceGain.gain.value, bgm: bgmGain.gain.value, sfx: sfxGain.gain.value } : null; }
let skip = false;
let current = null;    // { stop(), resolve }
let bgm = { key: null, src: null };
const buffers = new Map(); // url → Promise<AudioBuffer|null>
let voiceLoading = null; // 진행 중인 음성 preload (배경음악은 이게 끝난 뒤에 받아요)
export const BGM_WAIT_MS = 4000;
// 말하는 중 표시(style.css body.speaking): 소리를 꺼도 "지금 말하는 중"이 보이게
const speaking = (on) => document.body.classList.toggle('speaking', on);

async function fetchJSON(rel) {
  try {
    const r = await fetch(new URL(rel, ROOT));
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}

export async function init() {
  const [v, a] = await Promise.all([fetchJSON('voice/index.json'), fetchJSON('audio/index.json')]);
  voiceIndex = v || {};
  audioIndex = { bgm: (a && a.bgm) || {}, sfx: (a && a.sfx) || {} };
}

export function context() { return ctx; }

// 시작 화면의 터치 안에서 불러요.
export function unlock() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC && !ctx) {
      ctx = new AC();
      voiceGain = ctx.createGain(); voiceGain.gain.value = vol('volVoice'); voiceGain.connect(ctx.destination);
      bgmGain = ctx.createGain(); bgmGain.gain.value = bgmLevel(); bgmGain.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = vol('volSfx'); sfxGain.connect(ctx.destination);
    }
    if (ctx && ctx.state !== 'running') ctx.resume();
    if (ctx) { // 아이폰: 터치 안에서 소리를 한 번 내야 이후 재생이 열려요
      const b = ctx.createBuffer(1, 1, 22050);
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    }
  } catch { /* 소리 없이 진행 */ }
  try {
    if ('speechSynthesis' in window) {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    }
  } catch { /* 무시 */ }
}

// 마이크를 닫은 뒤 등, 컨텍스트가 멈췄으면 다시 깨워요.
export function wake() { try { if (ctx && ctx.state !== 'running') ctx.resume(); } catch { /* */ } }

function loadBuffer(url) {
  if (!ctx) return Promise.resolve(null);
  if (!buffers.has(url)) {
    buffers.set(url, (async () => {
      try {
        const r = await fetch(url);
        if (!r.ok) return null;
        const data = await r.arrayBuffer();
        return await new Promise((res) => ctx.decodeAudioData(data, res, () => res(null)));
      } catch { return null; }
    })());
  }
  return buffers.get(url);
}

export function voiceURL(world, text) {
  const f = voiceIndex[vkey(world, text)];
  return f ? new URL('voice/' + f, ROOT).href : null;
}

// 판 시작 전 미리 불러오기 (최대 wait ms까지만 기다림)
export async function preload(world, texts, waitMs = 1500) {
  const urls = [...new Set(texts.filter(Boolean).map((t) => voiceURL(world, t)).filter(Boolean))];
  if (!urls.length || !ctx) return;
  const all = Promise.all(urls.map(loadBuffer));
  voiceLoading = all;
  all.then(() => { if (voiceLoading === all) voiceLoading = null; });
  await Promise.race([all, new Promise((r) => setTimeout(r, waitMs))]);
}

// QA: 이 문장을 실제로 말하면 몇 ms 걸리는지(녹음 길이, 없으면 글자 수 추정). 봇이 판의 실제 길이를 재는 데 써요. 소리는 내지 않아요.
export async function voiceMs(world, text, lang = 'ko') {
  const url = voiceURL(world, text);
  if (url) { const buf = await loadBuffer(url); if (buf) return { ms: Math.round(buf.duration * 1000), src: 'mp3' }; }
  return { ms: Math.round(estimateMs(text, lang)), src: 'estimate' };
}
export function setSkip(on) { skip = !!on; if (skip) stop(); }
// QA: 녹음 대신 정해진 시간(ms) 동안 "말하는 중"으로 있기 (끊기·순서 검사용). 0 이면 끔.
let fakeMs = 0;
export function setFakeSpeech(ms) { fakeMs = Math.max(0, Number(ms) || 0); return fakeMs; }
export function skipping() { return skip; }

export function stop() {
  if (current) { const c = current; current = null; c.stop(); c.resolve('cut'); }
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch { /* */ }
}

function duck(on) {
  ducked = on;
  if (!bgmGain || !ctx) return;
  const t = ctx.currentTime;
  bgmGain.gain.cancelScheduledValues(t);
  bgmGain.gain.setTargetAtTime(bgmLevel(), t, 0.08);
}

function estimateMs(text, lang) {
  const n = String(text).length;
  return 600 + n * (lang === 'en' ? 75 : 170);
}

// 나레이터가 말하기. 끝나면 resolve('done'|'cut').
export function say(world, text, lang) {
  if (!text) return Promise.resolve('done');
  stop();
  const url = voiceURL(world, text);
  const entry = { world, text, key: vkey(world, text), source: url ? 'mp3' : 'tts', t: Date.now() };
  qalog.said.push(entry);
  if (qalog.said.length > 3000) qalog.said.splice(0, 1000);
  if (!url) qalog.missingVoice.add(world + '|' + text);
  if (skip) { entry.source = 'skip'; return new Promise((r) => setTimeout(() => r('done'), 0)); }

  return new Promise((resolve) => {
    let done = false;
    const me = {
      resolve: (v) => { if (done) return; done = true; duck(false); speaking(false); resolve(v); },
      stop: () => {},
    };
    current = me;
    speaking(true);
    const finish = () => { if (current === me) current = null; me.resolve('done'); };
    duck(true);
    if (fakeMs) {
      entry.source = 'fake';
      const id = setTimeout(finish, fakeMs);
      me.stop = () => clearTimeout(id);
      return;
    }
    const viaTTS = () => {
      if (!('speechSynthesis' in window)) {
        entry.source = 'none';
        const id = setTimeout(finish, T(estimateMs(text, lang)));
        me.stop = () => clearTimeout(id);
        return;
      }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang === 'en' ? 'en-US' : 'ko-KR';
      u.rate = 0.85; u.pitch = 1.15; u.volume = vol('volVoice');
      const vs = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.replace('_', '-').startsWith(u.lang.slice(0, 2)));
      if (vs.length) u.voice = vs.find((v) => v.localService) || vs[0];
      // 아이폰에선 onend가 안 오기도 해서 길이 추정 타이머를 같이 둬요.
      const id = setTimeout(finish, T(estimateMs(text, lang) * 1.6));
      u.onend = () => { clearTimeout(id); finish(); };
      u.onerror = () => { clearTimeout(id); finish(); };
      me.stop = () => { clearTimeout(id); try { speechSynthesis.cancel(); } catch { /* */ } };
      // cancel 직후 바로 speak 하면 아이폰에서 씹히는 경우가 있어 한 박자 쉬어요.
      setTimeout(() => { if (!done) try { speechSynthesis.speak(u); } catch { finish(); } }, 60);
    };
    if (url && ctx) {
      loadBuffer(url).then((buf) => {
        if (done) return;
        if (!buf) { entry.source = 'tts'; qalog.missingVoice.add(world + '|' + text); return viaTTS(); }
        wake();
        const s = ctx.createBufferSource();
        s.buffer = buf; s.connect(voiceGain);
        s.onended = finish;
        me.stop = () => { s.onended = null; try { s.stop(); } catch { /* */ } };
        s.start(0);
      });
    } else {
      viaTTS();
    }
  });
}

// ---- 효과음 ----
export function sfx(name) {
  ev('sfx', { name });
  if (!vol('volSfx')) return;
  const f = audioIndex.sfx[name];
  if (!f) { qalog.missingSfx.add('sfx:' + name); return; }
  if (!ctx || skip) return;
  loadBuffer(new URL('audio/' + f, ROOT).href).then((buf) => {
    if (!buf) { qalog.missingSfx.add('sfx:' + name); return; }
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(sfxGain); s.start(0);
  });
}

// ---- 배경음악 ----
export function music(key) {
  if (bgm.key === key && bgm.src) return;
  stopMusic();
  bgm.key = key;
  if (!key || !vol('volBgm')) return;
  const f = audioIndex.bgm[key];
  if (!f) { qalog.missingSfx.add('bgm:' + key); return; }
  if (!ctx || skip) return;
  const mine = bgm; // 다른 곡·멈춤이면 bgm 이 새 객체가 돼요
  // 첫 음성이 먼저: 음성 preload 가 진행 중이면 끝날 때까지(최대 4초) 기다렸다 받아요
  const wait = voiceLoading ? Promise.race([voiceLoading, new Promise((r) => setTimeout(r, BGM_WAIT_MS))]) : Promise.resolve();
  wait.then(() => {
    if (bgm !== mine || mine.canceled) return null;
    return loadBuffer(new URL('audio/' + f, ROOT).href).then((buf) => {
      if (!buf || bgm !== mine || mine.canceled || mine.src) return;
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(bgmGain); s.start(0);
      mine.src = s;
    });
  });
}
// 화면을 바꿀 때: 아직 시작하지 않은 배경음악 예약은 취소해요(같은 곡을 다시 부르면 새로 예약)
export function cancelPendingMusic() { if (!bgm.src) bgm.canceled = true; }
export function stopMusic() {
  if (bgm.src) { try { bgm.src.stop(); } catch { /* */ } }
  bgm = { key: null, src: null };
}
// 마이크로 들을 때는 배경음악을 멈춰요(아이폰은 재생 중이면 마이크가 끊기거나 소리가 섞여요).
export function pauseAll() { stop(); const k = bgm.key; stopMusic(); return k; }
