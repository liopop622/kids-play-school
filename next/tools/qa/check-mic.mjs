// 마이크 판정(src/mic-detect.js): 합성 rms 열(50ms 간격, 5초)로 "소리를 냈는가"를 봐요. 브라우저가 필요 없어요.
import { createDetector } from '../../src/mic-detect.js';
import { Report } from './lib.mjs';

const N = 100; // 5초
const wobble = (v, i) => v * (1 + 0.2 * Math.sin(i * 2.3));
const seq = (f) => Array.from({ length: N }, (_, i) => wobble(f(i), i));
// 말소리: 음절처럼 6칸 크고 2칸 작아요
const speech = (i, level, room) => (i % 8 < 6 ? level : room);
const CASES = [
  ['바로 말함', true, seq((i) => speech(i, 0.14, 0.012))],
  ['바로 말하고 2초 뒤 그침', true, seq((i) => (i < 40 ? speech(i, 0.14, 0.012) : 0.004))],
  ['처음에 쿵 소리 뒤 말함', true, seq((i) => (i < 3 ? 0.4 : i < 30 ? 0.006 : speech(i, 0.07, 0.006)))],
  ['시끄러운 방(말 안 함)', false, seq(() => 0.045)],
  ['점점 시끄러워지는 방(말 안 함)', false, seq((i) => 0.012 + i * 0.0004)],
  ['조용히 있음', false, seq(() => 0.004)],
  ['조용한데 쿵 한 번', false, seq((i) => (i === 40 || i === 41 ? 0.3 : 0.004))],
  ['작은 목소리', true, seq((i) => (i < 20 ? 0.005 : speech(i, 0.032, 0.005)))],
];

export default async function run() {
  const rep = new Report('마이크 판정');
  for (const [name, want, rms] of CASES) {
    const detect = createDetector();
    const at = rms.findIndex((v, i) => detect(v, i * 50 + 50));
    const got = at >= 0;
    if (got !== want) rep.fail(`${name}: ${want ? '말한 것을 못 알아들어요' : `말하지 않았는데 ${((at + 1) * 0.05).toFixed(2)}초에 들었다고 해요`}`);
    else rep.info(`${name}: ${got ? ((at + 1) * 0.05).toFixed(2) + '초에 알아들음' : '소리 없음'}`);
  }
  return rep;
}
