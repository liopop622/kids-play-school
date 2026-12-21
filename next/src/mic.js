// 마이크: "소리를 냈는가"(소리 크기)만 봐요. 녹음은 저장·전송하지 않아요.
// 아이폰: 마이크가 열린 채 소리가 나면 iOS가 마이크를 끊어요 → 듣기마다 새로 열고, 끝나면 바로 닫아요.
import * as audio from './audio.js';
import { T } from './timing.js';
import { ev } from './qalog.js';

let fake = null;     // null | 'voice' | 'silence' | 'denied'
let denied = false;
let listening = false;

const ALIAS = { voice: 'voice', sound: 'voice', yes: 'voice', '소리있음': 'voice', '있음': 'voice',
  silence: 'silence', none: 'silence', no: 'silence', '소리없음': 'silence', '없음': 'silence',
  denied: 'denied', deny: 'denied', '거부': 'denied' };

export function setFake(r) {
  fake = r == null || r === false ? null : (ALIAS[r] || null);
  if (fake !== 'denied') denied = false;
  return fake;
}
export function isListening() { return listening; }

export function supported() {
  if (fake) return fake !== 'denied';
  return !denied && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

// 시작 화면 터치에서 권한만 미리 받아 두고 바로 닫아요.
export async function prime() {
  if (fake) { if (fake === 'denied') denied = true; return fake === 'denied' ? 'denied' : 'ok'; }
  if (!navigator.mediaDevices?.getUserMedia) return 'unsupported';
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    s.getTracks().forEach((t) => t.stop());
    return 'ok';
  } catch (e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) denied = true;
    return 'denied';
  }
}

// 최대 ms 동안 듣고 'voice' | 'silence' | 'denied' 를 돌려줘요.
export async function listen({ ms = 5000, signal } = {}) {
  listening = true;
  ev('listen-start');
  try {
    if (fake) {
      await new Promise((r) => setTimeout(r, T(fake === 'silence' ? ms : 400)));
      if (fake === 'denied') denied = true;
      return fake;
    }
    if (!supported()) return 'denied';
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (e) {
      if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError' || e.name === 'NotFoundError')) denied = true;
      return 'denied';
    }
    audio.wake();
    const ctx = audio.context();
    if (!ctx) { stream.getTracks().forEach((t) => t.stop()); return 'denied'; }
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    try {
      return await new Promise((resolve) => {
        const t0 = performance.now();
        let floor = 0.01, frames = 0, loud = 0;
        const tick = setInterval(() => {
          if (signal?.aborted) { clearInterval(tick); return resolve('silence'); }
          an.getFloatTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
          const rms = Math.sqrt(sum / buf.length);
          const el = performance.now() - t0;
          frames++;
          if (el < 300) { floor = Math.max(floor, rms); return; } // 처음 0.3초로 주변 소리 크기 재기
          if (rms > Math.max(0.02, floor * 2.5)) loud++; else loud = Math.max(0, loud - 1);
          if (loud >= 3) { clearInterval(tick); setTimeout(() => resolve('voice'), 400); return; }
          if (el > ms) { clearInterval(tick); resolve('silence'); }
        }, 50);
      });
    } finally {
      try { src.disconnect(); } catch { /* */ }
      stream.getTracks().forEach((t) => t.stop());
    }
  } finally {
    listening = false;
    ev('listen-end');
  }
}
