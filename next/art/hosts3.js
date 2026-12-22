// next/art/hosts3.js — 아트 v3 주인공: 캐릭터 시트에서 오린 그림(hosts/*.webp)을 SVG <image> 로 담아 돌려줘요.
// ko = 스쿨버스, en = 돌고래, num = 로봇. 다시 오리기: production/art/cut-hosts.py → faces-hosts.py
// 네 mood 모두 같은 큰 포즈 전신: idle·talk = 원화, happy = 눈웃음, think = 놀란 동그란 눈·입 (얼굴만 다름, 크기·바닥선 같음).
import { kit3, shadow } from './kit3.js';
import { PICS4 } from './pics4.js';

// [픽셀 너비, 높이] — cut-hosts.py 출력 크기 (비율만 씀). happy·think 는 idle 과 같은 크기
const SIZE = { ko: [924, 911], en: [894, 970], num: [725, 1001] };
const NAMES = Object.keys(SIZE).flatMap((w) => ['idle', 'happy', 'think'].map((m) => `${w}-${m}`));
const url = (n) => new URL(`./hosts/${n}.webp`, import.meta.url).href;
// 표정이 바뀔 때 빈 칸이 보이지 않게 미리 받아 둠
if (typeof Image !== 'undefined') NAMES.forEach((n) => { new Image().src = url(n); });

// 상자 안 자리: 바닥선 176 에 발, 최대 176×170
function place(world, maxH = 170) {
  const [pw, ph] = SIZE[world];
  const k = Math.min(176 / pw, maxH / ph);
  const w = Math.round(pw * k * 10) / 10, h = Math.round(ph * k * 10) / 10;
  return { x: Math.round((100 - w / 2) * 10) / 10, y: Math.round((177 - h) * 10) / 10, w, h };
}
const img = (name, p) => `<image href="${url(name)}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" preserveAspectRatio="xMidYMid meet"/>`;

export function hostSvg(world, mood = 'idle') {
  const m = mood === 'happy' || mood === 'think' ? mood : 'idle';
  const K = kit3('host' + world);
  const p = place(world);
  const s = shadow(K, 102, 175, p.w * 0.42, 7) + img(`${world}-${m}`, p);
  return K.svg(s, '0 0 200 200', `art host host-${world} mood-${mood}`);
}

// 버스에 탄 친구: 지붕 뒤쪽에서 버스 "뒤"로 고개를 내밀어요. engine busWindows: 그림 상자 기준 0~1, 음수 y = 상자 위.
// 지붕선(상자 200 기준 y 33·19·8)보다 칸의 위쪽 60%가 위로 나오게 잡은 값. BUS 표지는 앞에 있어 가려지지 않음.
export const BUS_WINDOWS = [
  { x: 0.03, y: -0.015, w: 0.3, h: 0.3 },
  { x: 0.21, y: -0.095, w: 0.3, h: 0.3 },
  { x: 0.39, y: -0.14, w: 0.3, h: 0.3 },
];

// 낱말 그림을 칸에 그대로 끼워 넣기 (class 는 빼야 바깥 CSS 크기를 안 받음)
const at = (svg, b) => svg.replace(/ class="[^"]*"/, '').replace('<svg ', `<svg x="${b.x * 200}" y="${b.y * 200}" width="${b.w * 200}" height="${b.h * 200}" overflow="visible" `);

export function busFull() {
  const K = kit3('busfull');
  const p = place('ko');
  const riders = ['dog', 'rabbit', 'cat'].map((id, i) => at(PICS4[id](), BUS_WINDOWS[i])).join('');
  return K.svg(shadow(K, 102, 175, p.w * 0.42, 7) + riders + img('ko-idle', p))
    .replace('class="art"', 'class="art" overflow="visible"');
}
