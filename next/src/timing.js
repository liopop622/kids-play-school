// 엔진의 모든 대기 시간은 여기를 거쳐요. QA 봇은 __QA.fast(배율)로 시간을 줄여요.
let scale = 1;
export function setScale(s) { scale = s > 0 ? s : 1; }
export function T(ms) { return ms * scale; }

export class Aborted extends Error { constructor() { super('aborted'); this.name = 'Aborted'; } }

// signal이 끊기면 Aborted로 끝나는 대기
export function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new Aborted());
    const id = setTimeout(() => { signal?.removeEventListener('abort', on); resolve(); }, T(ms));
    const on = () => { clearTimeout(id); reject(new Aborted()); };
    signal?.addEventListener('abort', on, { once: true });
  });
}

// 어떤 promise든 signal이 끊기면 Aborted로 끝나게
export function guard(p, signal) {
  if (!signal) return p;
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new Aborted());
    const on = () => reject(new Aborted());
    signal.addEventListener('abort', on, { once: true });
    p.then((v) => { signal.removeEventListener('abort', on); resolve(v); },
           (e) => { signal.removeEventListener('abort', on); reject(e); });
  });
}
