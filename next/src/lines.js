// 엔진 공통 대사(오답·따라 말하기 신호·숫자 세기 등). next/content/lines.js 가 있으면 그것을 우선해요.
// 모양: export const LINES = { ko: {...}, en: {...} } — 키는 아래와 같아요.
export const DEFAULT_LINES = {
  ko: {
    retry: '다시 해 볼까?',
    sayCue: '따라 말해 봐!',
    sayAgain: '한 번 더 말해 볼까?',
    tapCue: '눌러서 말해 봐!',
    together: '같이 해 보자!',
    nextCue: '다음 장으로 넘겨 볼까?',
    tapMore: '다른 것도 눌러 볼까?',
    welcomeBack: '또 왔구나! 오늘도 같이 놀자!',
    numbers: ['하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'],
    hello: '안녕! 어디로 놀러 갈까?',
    unlock: '와, 새 길이 열렸어요!',
    locked: '아직 잠겨 있어요.',
    gate: '어른이 들어가는 곳이에요. 숫자를 들은 순서대로 누르세요.',
  },
  en: {
    retry: 'Try again!',
    sayCue: 'Say it with me!',
    sayAgain: 'One more time!',
    tapCue: 'Tap and say it!',
    together: 'Let us say it together!',
    nextCue: 'Tap the arrow. Let us go!',
    tapMore: 'Tap something else!',
    welcomeBack: 'You are back! Let us play!',
    numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
    hello: 'Hello! Where shall we go?',
    unlock: 'Wow! A new place is open!',
    locked: 'It is locked.',
    gate: '',
  },
};
