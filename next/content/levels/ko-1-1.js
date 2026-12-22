// 빵빵 마을 · 버스 정류장 · 1판. 1단계: 낱말 듣고 그림 찾기 (동물).
// 곤란한 일: 동물 친구들이 파티에 가야 하는데 너무 멀다 → 해결: 빵빵이 버스에 한 명씩 태워 파티로 출발.
// 숨은 단서는 귀·꼬리 끝만(peek), 맞히면 튀어나와 버스에 탐. 크기: 주인공 1.0, 작은 동물 0.7, 물건 0.5~0.7.
// 길이(T-034): 장면마다 나레이션 2줄, 문제 앞 상황 대사, 정답 뒤 onCorrect.say 2줄, 이야기 장면 누를 소품 3개 × 3마디.
export default {
  id: 'ko-1-1',
  world: 'ko',
  region: 'ko-1',
  order: 1,
  title: '빵빵이와 동물 친구들',
  intro: '빵빵! 친구들이 생일 파티에 가요. 같이 도와줄까요?',
  outro: '모두 태웠어요! 파티에 도착! 생일 축하해요! 빵빵!',
  sticker: 'bus-full',
  cover: 'bus-full',
  tags: { subject: 'ko', stage: 1, items: ['dog', 'rabbit', 'cat'] },
  scenes: [
    {
      bg: 'bus-stop',
      props: [
        { pic: 'host', x: 18, y: 84, s: 1.0, ground: true },
        { pic: 'bush', x: 50, y: 84, s: 0.8, ground: true, tap: { say: ['바스락바스락! 누가 있나?', '바스락! 누가 걱정하나 봐요.', '바스락바스락! 숨은 친구가 있어요.'], anim: 'shake' } },
        { pic: 'duck', x: 78, y: 84, s: 0.7, ground: true, tap: { say: ['꽥꽥! 나도 파티에 갈래요.', '꽥꽥! 걸어가면 너무 멀어요.', '꽥꽥꽥! 버스가 필요해요.'], anim: 'jump' } },
        { pic: 'sun', x: 84, y: 16, s: 0.7, tap: { say: ['해님이 반짝! 좋은 날이에요.', '반짝반짝! 파티하기 좋은 날!', '해님도 파티에 가고 싶대요.'], anim: 'spin' } },
      ],
      say: '어머나! 친구들이 파티에 가야 해요. 그런데 너무 멀어서 걱정이에요. 빵빵이가 도와줄까요?',
      type: 'story',
    },
    {
      bg: 'bus-stop',
      props: [
        { pic: 'host', x: 18, y: 84, s: 1.0, ground: true },
        { pic: 'dog', x: 62, y: 84, s: 0.7, ground: true, hideBehind: 'bush', peek: 0.07, coverS: 1.12 },
      ],
      say: '덤불이 바스락바스락해요. 누가 걱정하며 울어요. 멍멍! 누가 있을까요? 같이 찾아봐요.',
      type: 'pick',
      ask: '멍멍! 강아지를 태워 줄까?',
      answer: 'dog',
      choices: ['dog', 'cat', 'rabbit'],
      hint: '멍멍 하는 친구가 강아지예요.',
      praise: '빵빵! 강아지 찾았다!',
      onCorrect: { anim: 'pop', target: 'dog', to: 'host', say: '멍멍, 고마워! 강아지가 버스에 탔어요. 첫 번째 친구예요! 빵빵이도 신나요.', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'bus-stop',
      props: [
        { pic: 'host', x: 18, y: 84, s: 1.0, ground: true },
        { pic: 'rabbit', x: 64, y: 84, s: 0.7, ground: true, hideBehind: 'tree', peek: 0.1, coverS: 1.25 },
      ],
      say: '출발 준비! 어? 나무 뒤에 길쭉한 귀가 쫑긋! 토끼도 파티에 가고 싶대요. 누구일까요?',
      type: 'pick',
      ask: '깡충깡충! 토끼를 태워 줄까?',
      answer: 'rabbit',
      choices: ['rabbit', 'duck', 'bear'],
      hint: '귀가 길쭉한 친구가 토끼예요.',
      praise: '맞아요! 토끼가 깡충 나왔어요!',
      onCorrect: { anim: 'pop', target: 'rabbit', to: 'host', say: '깡충! 토끼도 버스에 쏙 탔어요. 이제 두 친구예요! 모두 손을 흔들어요.', also: [{ k: 'host', anim: 'bounce' }] },
    },
    {
      bg: 'town-road',
      props: [
        { pic: 'host', x: 14, y: 84, s: 1.0, ground: true },
        { pic: 'car', x: 50, y: 86, s: 0.9, ground: true, tap: { say: ['빵빵! 자동차야, 안녕!', '부릉부릉! 나도 파티에 가요.', '자동차도 언덕을 올라가요.'], anim: 'go' } },
        { pic: 'bird', x: 32, y: 22, s: 0.6, tap: { say: ['짹짹! 나도 같이 갈래.', '짹짹! 버스가 씽씽 달려요.', '짹짹! 파티가 가까워요.'], anim: 'bounce' } },
        { pic: 'tree', x: 88, y: 80, s: 0.9, ground: true, tap: { say: ['나뭇잎이 살랑살랑 춤춰요.', '살랑살랑! 잘 가요, 친구들!', '바람이 불어요. 솨아~'], anim: 'wiggle' } },
      ],
      say: '부릉부릉, 언덕길을 올라가요. 강아지와 토끼도 신나요! 파티가 가까워요.',
      type: 'story',
    },
    {
      bg: 'town-road',
      props: [
        { pic: 'host', x: 18, y: 84, s: 1.0, ground: true },
        { pic: 'cat', x: 64, y: 84, s: 0.7, ground: true, hideBehind: 'box', peek: 0.06, coverS: 1.15 },
      ],
      say: '길가에 상자가 있어요. 상자 위로 뾰족한 귀가 쫑긋해요. 야옹! 누구일까요?',
      type: 'pick',
      ask: '야옹! 고양이를 태워 줄까?',
      answer: 'cat',
      choices: ['cat', 'dog', 'duck'],
      hint: '야옹 하는 친구가 고양이예요.',
      praise: '야옹! 고양이 찾았다! 잘했어요!',
      onCorrect: { anim: 'pop', target: 'cat', to: 'host', say: '고양이도 탔어요. 이제 다 모였어요! 모두 신나요. 파티가 기다려요!', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'town-road',
      props: [
        { pic: 'bus-full', k: 'bus', x: 45, y: 84, s: 1.1, ground: true },
      ],
      say: '강아지, 토끼, 고양이. 다 탔어요! 이제 파티에 가요. 큰 소리로 같이 외쳐요!',
      type: 'say',
      word: '빵빵, 출발!',
      times: 3,
      fx: 'go',
      praise: '부릉부릉! 목소리가 정말 씩씩해요!',
      onCorrect: { fx: 'go', target: 'bus', say: '안녕, 정류장! 파티로 신나게 가요. 빵빵!' },
    },
  ],
};
