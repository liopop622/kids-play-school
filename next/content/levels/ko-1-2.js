// 빵빵 마을 · 버스 정류장 · 2판. 1단계: 낱말 듣고 그림 찾기 (탈것).
// 이야기: 나무에서 못 내려오는 고양이 → 소방차, 상자 짐 → 트럭, 바다 → 배. 곤란할 때 소리로 알아맞혀 도와줄 탈것을 불러요.
// 큰 탈것(트럭·배)은 가리지 않고 소리 단서(삐뽀삐뽀·부릉부릉·뿌우)로.
// 길이(T-034): 장면마다 나레이션 2줄, 이야기 장면 누를 소품 3개 × 3마디. T-035: 소방차가 나무 옆에 와서 남고(enter) 고양이가 내려옴(onCorrect.also).
export default {
  id: 'ko-1-2',
  world: 'ko',
  region: 'ko-1',
  order: 2,
  title: '빵빵이와 도와주는 차',
  intro: '빵빵! 오늘은 친구들을 도와줘요. 어떤 차가 올까요?',
  outro: '소방차, 트럭, 배. 고마워요, 친구들!',
  sticker: 'firetruck',
  cover: 'firetruck',
  tags: { subject: 'ko', stage: 1, items: ['firetruck', 'truck', 'boat'] },
  scenes: [
    {
      bg: 'town-road',
      props: [
        { pic: 'host', x: 14, y: 84, s: 1.0, ground: true },
        { pic: 'tree', x: 54, y: 78, s: 1.6, ground: true },
        { pic: 'cat', x: 51, y: 62, s: 0.7, tap: { say: ['야옹… 무서워요. 도와줘요!', '야옹야옹! 내려갈 수 없어요.', '야옹! 나무가 너무 높아요.'], anim: 'shake' } },
        { pic: 'bird', x: 76, y: 22, s: 0.6, tap: { say: ['짹짹! 고양이가 못 내려와요.', '짹짹! 누가 좀 도와줘요.', '짹짹! 내가 날아서 불러 올까?'], anim: 'bounce' } },
        { pic: 'dog', x: 91, y: 84, s: 0.7, ground: true, tap: { say: ['멍멍! 고양이야, 힘내!', '멍멍! 내가 도와줄게요.', '멍멍! 나는 나무에 못 올라가요.'], anim: 'jump' } },
      ],
      say: '어머나! 고양이가 나무에서 못 내려와요. 높아서 무서워서 울고 있어요.',
      type: 'story',
    },
    {
      bg: 'town-road',
      props: [
        { pic: 'host', x: 14, y: 84, s: 1.0, ground: true },
        { pic: 'tree', x: 54, y: 78, s: 1.6, ground: true },
        { pic: 'cat', x: 51, y: 62, s: 0.7 },
      ],
      say: '빵빵이는 사다리가 없어요. 어쩌지? 멀리서 삐뽀삐뽀 소리가 나요!',
      type: 'pick',
      ask: '삐뽀삐뽀! 소방차를 불러 줄까?',
      answer: 'firetruck',
      choices: ['firetruck', 'bus', 'airplane'],
      hint: '삐뽀삐뽀 소리가 나요. 사다리가 있는 빨간 차예요.',
      praise: '삐뽀삐뽀! 소방차가 왔어요!',
      onCorrect: { enter: { pic: 'firetruck', k: 'firetruck', x: 85, y: 84, s: 1.0, ground: true }, say: '소방차가 사다리를 쭉! 고양이야, 이리 와!', also: [{ k: 'cat', anim: 'jump', to: 'firetruck' }] },
    },
    {
      bg: 'bus-stop',
      props: [
        { pic: 'host', x: 16, y: 84, s: 1.0, ground: true },
        { pic: 'firetruck', x: 54, y: 85, s: 1.0, ground: true, tap: { say: ['삐뽀삐뽀! 내가 도와줬지!', '삐뽀삐뽀! 사다리가 쭉쭉!', '불이 나면 내가 달려가요.'], anim: 'go' } },
        { pic: 'cat', x: 82, y: 84, s: 0.7, ground: true, tap: { say: ['야옹! 고마워요, 소방차!', '야옹야옹! 이제 안 무서워요.', '야옹! 땅이 제일 좋아요.'], anim: 'jump' } },
        { pic: 'bird', x: 34, y: 22, s: 0.6, tap: { say: ['짹짹! 고양이가 웃어요.', '짹짹짹! 소방차 멋져요.', '짹짹! 모두 박수 짝짝짝!'], anim: 'bounce' } },
      ],
      say: '야호! 고양이가 내려왔어요. 고양이가 방긋 웃어요. 이제 정류장으로 가요. 어? 또 도와줄 일이 있나 봐요.',
      type: 'story',
    },
    {
      bg: 'bus-stop',
      props: [],
      say: '상자가 너무 많아요. 영차! 트럭에 실어요.',
      type: 'sort',
      items: [
        { pic: 'box', to: 'truck', say: '영차! 상자 하나.' },
        { pic: 'ball', to: 'truck', say: '통통! 공도 실어요.' },
        { pic: 'bird', say: '짹짹! 나는 짐이 아니에요.' },
        { pic: 'box', to: 'truck', say: '상자 하나 더!' },
      ],
      bins: [
        { k: 'truck', pic: 'truck', label: '트럭' },
      ],
      hint: '상자와 공을 트럭에 실어요.',
      praise: '영차! 트럭에 다 실었어요!',
      onCorrect: { say: '부릉부릉! 고마워, 트럭! 짐이 하나도 안 남았어요.' },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 18, y: 84, s: 1.0, ground: true },
        { pic: 'wave', x: 68, y: 66, s: 0.9 },
      ],
      say: '어? 길이 끝났어요. 바다를 건너야 해요. 뿌우~ 소리가 나요!',
      type: 'pick',
      ask: '둥둥! 배를 불러 줄까?',
      answer: 'boat',
      choices: ['boat', 'train', 'truck'],
      hint: '뿌우~ 소리가 나요. 물 위에 둥둥 떠요.',
      praise: '뿌우! 배가 왔어요. 최고예요!',
      onCorrect: { enter: { pic: 'boat', k: 'boat', x: 66, y: 66, s: 1.1 }, say: '배가 둥실둥실 왔어요. 이제 바다를 건너요!', also: [{ k: 'host', anim: 'jump' }] },
    },
    {
      bg: 'beach',
      props: [
        { pic: 'host', x: 18, y: 84, s: 1.0, ground: true },
        { pic: 'boat', k: 'boat', x: 60, y: 64, s: 1.1 },
      ],
      say: '바다 건너 친구들이 기다려요. 손을 흔들며 같이 인사해요!',
      type: 'say',
      word: '안녕!',
      times: 3,
      fx: 'go',
      praise: '빵빵! 인사 소리가 바다까지 들려요!',
      onCorrect: { fx: 'go', target: 'boat', say: '배가 둥실둥실 떠나요. 친구들아, 기다려! 빵빵이가 지금 가요.', also: [{ k: 'host', anim: 'ride', to: 'boat' }] },
    },
  ],
};
