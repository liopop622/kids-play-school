// QA 봇이 읽는 기록 (빠진 그림·소리, 읽은 문장, 화면 규칙 위반). 화면에는 보이지 않아요.
export const qalog = {
  missingArt: new Set(),   // 'pic:bus', 'host:ko:idle', 'scene:beach'
  missingVoice: new Set(), // 'ko|문장'
  missingSfx: new Set(),   // 'sfx:correct', 'bgm:ko'
  said: [],                // { world, text, key, source: 'mp3'|'tts'|'skip'|'none', t }
  violations: [],          // { screen, rule, detail }
  events: [],              // { t, ev, ... } 별·정답·오답·다시 말하기 등
};
export function ev(name, data = {}) {
  qalog.events.push({ t: Date.now(), ev: name, ...data });
  if (qalog.events.length > 2000) qalog.events.splice(0, 500);
}
