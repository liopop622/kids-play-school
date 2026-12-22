// 탈것에 태우는 자리(M2 R8: 소품 `on`, also `ride`). 자리는 탈것 그림(viewBox 200x200) 좌표로 적어요.
// 손님은 탈것의 .inner 안에 붙어서, 탈것이 움직이거나 크기가 바뀌어도 같은 자리에 함께 가요.
// [x, y] = 손님 몸통의 아래 가운데, 마지막 칸 = 손님 몸통의 긴 쪽(그림 단위). 인원수마다 따로: 옆으로 나눠 앉고 탈것의 얼굴은 안 가려요.
const row = (xs, y, size) => xs.map((x, i) => [x, Array.isArray(y) ? y[i] : y, size]);
const SEATS = {
  // 기차: 초록 몸통 위와 빨간 칸 지붕 (손님은 연기보다 앞)
  train: [row([152], 58, 74), row([60, 154], [94, 58], 66), row([38, 98, 162], [96, 92, 58], 60), row([30, 76, 126, 172], [98, 94, 60, 60], 48)],
  // 배: 왼쪽 갑판(돛 앞)과 뱃머리. 파란 선실 얼굴(104~175)은 비워 둬요
  boat: [row([52], 128, 76), row([32, 86], 128, 58), row([24, 80, 186], 128, 50), row([18, 56, 94, 188], 128, 42)],
  'boat-duck': [row([22], 128, 56), row([20, 184], 128, 50), row([14, 56, 186], 128, 44), row([12, 46, 160, 190], 128, 36)],
  // 거북: 등딱지 위(머리는 왼쪽)
  turtle: [row([140], 84, 80), row([116, 170], 86, 60), row([100, 142, 184], 88, 46), row([92, 124, 156, 188], 90, 40)],
  whale: [row([92], 72, 80), row([54, 132], 74, 68), row([38, 92, 148], 76, 54), row([30, 72, 114, 156], 78, 42)],
  // 로켓: 창 아래에 나란히
  rocket: [row([100], 184, 64), row([66, 134], 182, 62), row([40, 100, 160], 182, 60), row([28, 76, 124, 172], 182, 48)],
  truck: [row([56], 84, 76), row([40, 92], 84, 56), row([36, 86, 152], [84, 84, 50], 54), row([22, 62, 102, 154], [84, 84, 84, 50], 42)],
  car: [row([86], 62, 76), row([54, 130], 62, 68), row([40, 92, 144], 62, 54), row([30, 70, 114, 156], 62, 42)],
  firetruck: [row([60], 70, 72), row([44, 154], [70, 54], 62), row([30, 90, 156], [70, 68, 54], 56), row([26, 70, 116, 166], [70, 68, 66, 54], 44)],
  ambulance: [row([70], 56, 72), row([54, 136], 56, 66), row([38, 96, 154], 56, 56), row([28, 76, 124, 172], 56, 44)],
  bus: [row([100], 56, 74), row([60, 140], 56, 68), row([44, 100, 156], 56, 54), row([30, 76, 124, 170], 56, 44)],
  airplane: [row([92], 82, 66), row([66, 120], 82, 52), row([48, 94, 140], 82, 44), row([36, 72, 108, 144], 82, 34)],
  other: [row([100], 70, 70), row([66, 134], 70, 58), row([44, 100, 156], 70, 50), row([30, 76, 124, 170], 70, 42)],
};
// 관람차: 칸 6개(가운데 100,100, 반지름 60, 위에서 시계 방향). 인원수마다 앉는 칸.
export const WHEEL = { cx: 100, cy: 100, r: 60 };
const CABINS = [[5], [5, 1], [5, 1, 3], [5, 1, 4, 2], [0, 5, 1, 4, 2], [0, 1, 2, 3, 4, 5]];
export const isWheel = (pic) => /^ferris-wheel/.test(pic || '');

// total 명 중 i 번째 자리 { x, y, size, angle? }. angle 은 관람차 칸의 각도(라디안).
export function seatAt(pic, i, total) {
  if (isWheel(pic)) {
    const list = CABINS[Math.min(6, Math.max(1, total)) - 1];
    const angle = (-90 + list[i % list.length] * 60) * (Math.PI / 180);
    return { x: WHEEL.cx + Math.cos(angle) * WHEEL.r, y: WHEEL.cy + Math.sin(angle) * WHEEL.r + 15, size: 52, angle };
  }
  const key = SEATS[pic] ? pic : /^bus-/.test(pic) ? 'bus' : SEATS[String(pic).split('-')[0]] ? String(pic).split('-')[0] : 'other';
  const t = SEATS[key][Math.min(4, Math.max(1, total)) - 1];
  const [x, y, size] = t[i % t.length];
  return { x, y, size };
}

// 손님 상자를 탈것 상자(.inner) 안의 % 로. body = 손님 몸통(상자 대비 %, bbox.bodyOf).
export function seatStyle(seat, body, { flipDest = false, flipRider = false } = {}) {
  const b = body || { cx: 50, cy: 52, w: 76, h: 76 };
  const S = (seat.size / 200) / (Math.min(100, Math.max(b.w, b.h)) / 100); // 손님 상자 / 탈것 상자
  const x = (flipDest ? 200 - seat.x : seat.x) / 2; // %
  const cx = flipRider ? 100 - b.cx : b.cx;
  return { left: x - cx * S + '%', top: seat.y / 2 - (b.cy + b.h / 2) * S + '%', width: S * 100 + '%', height: S * 100 + '%' };
}

// 바퀴만 돌리기(관람차): SVG 안 .wheel 그룹은 돌고, 칸에 탄 친구는 같은 박자로 칸을 따라가되 똑바로 서요.
// .wheel 이 없으면 false (부른 쪽이 그림 전체를 돌려요).
export const WHEEL_MS = 2400;
export function spinWheel(inner, ms) {
  const wheel = inner?.querySelector(':scope > svg .wheel');
  if (!wheel || typeof wheel.animate !== 'function') return false;
  const timing = { duration: ms, easing: 'ease-in-out' };
  wheel.style.transformBox = 'view-box';
  wheel.style.transformOrigin = `${WHEEL.cx}px ${WHEEL.cy}px`;
  wheel.getAnimations().forEach((a) => a.cancel());
  wheel.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], timing);
  const unit = inner.offsetWidth / 200;
  const dir = inner.classList.contains('flip') ? -1 : 1; // 뒤집은 그림은 반대로 돌아요
  for (const p of inner.querySelectorAll(':scope > .passenger[data-angle]')) {
    const a0 = Number(p.dataset.angle);
    const frames = Array.from({ length: 37 }, (_, k) => {
      const a = a0 + (k / 36) * Math.PI * 2;
      return { translate: `${(dir * (Math.cos(a) - Math.cos(a0)) * WHEEL.r * unit).toFixed(1)}px ${((Math.sin(a) - Math.sin(a0)) * WHEEL.r * unit).toFixed(1)}px` };
    });
    p.getAnimations().forEach((x) => x.cancel());
    p.animate(frames, timing);
  }
  return true;
}
