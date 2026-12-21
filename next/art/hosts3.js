// next/art/hosts3.js — 아트 v3 주인공: 캐릭터 시트에서 오린 그림(hosts/*.webp)을 SVG <image> 로 담아 돌려줘요.
// ko = 스쿨버스, en = 돌고래, num = 로봇. 다시 오리기: production/art/cut-hosts.py
// idle·talk = 큰 포즈(이미 입을 벌려 웃음), happy = 눈웃음 컷, think = 놀란 컷.
import { kit3, el, shadow } from './kit3.js';
import { dogHead, rabbitHead, catHead } from './pics4.js';

// [픽셀 너비, 높이] — cut-hosts.py 출력 크기 (비율만 씀)
const SIZE = {
  'ko-idle': [924, 911], 'ko-happy': [634, 540], 'ko-think': [600, 514],
  'en-idle': [894, 970], 'en-happy': [602, 610], 'en-think': [574, 593],
  'num-idle': [725, 1001], 'num-happy': [599, 667], 'num-think': [583, 666],
};
const url = (n) => new URL(`./hosts/${n}.webp`, import.meta.url).href;
// 표정이 바뀔 때 빈 칸이 보이지 않게 미리 받아 둠
if (typeof Image !== 'undefined') Object.keys(SIZE).forEach((n) => { new Image().src = url(n); });

// 상자 안 자리: 바닥선 176 에 발, 큰 포즈는 최대 176×170, 표정 컷(머리 위주)은 높이 138
function place(name, maxH) {
  const [pw, ph] = SIZE[name];
  const k = Math.min(176 / pw, maxH / ph);
  const w = Math.round(pw * k * 10) / 10, h = Math.round(ph * k * 10) / 10;
  return { x: Math.round((100 - w / 2) * 10) / 10, y: Math.round((177 - h) * 10) / 10, w, h };
}
const img = (name, p) => `<image href="${url(name)}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" preserveAspectRatio="xMidYMid meet"/>`;

export function hostSvg(world, mood = 'idle') {
  const m = mood === 'happy' || mood === 'think' ? mood : 'idle';
  const name = `${world}-${m}`;
  const K = kit3('host' + world);
  const p = place(name, m === 'idle' ? 170 : 138);
  const s = shadow(K, 102, 175, p.w * 0.42, 7) + img(name, p);
  return K.svg(s, '0 0 200 200', `art host host-${world} mood-${mood}`);
}

// 버스에 탄 친구: 새 버스는 옆 창이 좁아서 지붕 위에서 고개를 내밀어요 (engine busWindows: 그림 상자 기준 0~1)
export const BUS_WINDOWS = [0, 1, 2].map((i) => ({ x: 0.2 + i * 0.21, y: 0, w: 0.19, h: 0.19 }));

export function busFull() {
  const K = kit3('busfull');
  const p = place('ko-idle', 144);
  const rider = (x, y, f) => `<g transform="translate(${x} ${y}) scale(.4)">${f(K)}</g>`;
  const s = shadow(K, 102, 175, p.w * 0.42, 7) +
    rider(58, 44, dogHead) + rider(101, 41, rabbitHead) + rider(143, 47, catHead) + img('ko-idle', p);
  return K.svg(s);
}
