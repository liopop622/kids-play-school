// 엔진 개발·검사용 견본 판. 계약(production/CONTRACTS.md) 모양 그대로예요.
// 실제 콘텐츠(next/content/)가 있으면 그쪽을 쓰고, 이 견본은 ?sample=1 이거나 콘텐츠가 없을 때만 써요.
// 모든 문제 유형(story·pick·say·count, count+choices)을 한 번씩 거치게 짰어요.
// 라운드 2: pic:'host', hideBehind, ground, onCorrect(pop+to·board·fx), 점 카드(dots)도 한 번씩 거쳐요.
export const WORLDS = [
  { id: 'ko', name: '빵빵 마을', host: '빵빵이', lang: 'ko', colors: ['#FFC23C', '#FF7A3D'], bgm: 'ko',
    regions: [
      { id: 'dev-ko-r1', name: '정류장', bg: 'bus-stop', levels: ['dev-ko-1'] },
      { id: 'dev-ko-r2', name: '농장', bg: 'farm', levels: ['dev-ko-2'] },
    ] },
  { id: 'en', name: '영어 바다', host: 'Doldol', lang: 'en', colors: ['#5AD1F0', '#1F7FD1'], bgm: 'en',
    regions: [{ id: 'dev-en-r1', name: 'Beach', bg: 'beach', levels: ['dev-en-1'] }] },
  { id: 'num', name: '숫자 우주', host: '삐삐', lang: 'ko', colors: ['#A77BFF', '#4B2BA8'], bgm: 'num',
    regions: [{ id: 'dev-num-r1', name: '발사대', bg: 'launch-pad', levels: ['dev-num-1'] }] },
];

const koScenes = [
  { bg: 'bus-stop', type: 'story', say: '버스가 정류장에 왔어요.',
    props: [
      { pic: 'bus', x: 30, y: 65, s: 1.4, tap: { say: '빵빵!', anim: 'go' } },
      { pic: 'dog', x: 70, y: 70, s: 0.8, tap: { say: '멍멍!', anim: 'jump' } },
    ] },
  { bg: 'bus-stop', type: 'pick', say: '누가 기다려요.',
    props: [{ pic: 'host', x: 24, y: 84, s: 1.2, ground: true }, { pic: 'dog', x: 70, y: 84, s: 0.9, ground: true, hideBehind: 'bush' }],
    ask: '강아지를 태워 줄까?', answer: 'dog', choices: ['dog', 'cat', 'rabbit'],
    hint: '멍멍 하는 친구예요.', praise: '강아지가 탔어요!',
    onCorrect: { anim: 'pop', target: 'dog', to: 'host' } },
  { bg: 'town-road', type: 'say', say: '버스를 불러 볼까요?', props: [{ pic: 'bus', x: 30, y: 62, s: 1.4, ground: true }],
    word: '버스', times: 2, fx: 'go', praise: '부릉부릉, 출발!', onCorrect: { fx: 'go', target: 'bus' } },
  { bg: 'town-road', type: 'count', say: '사과가 있어요.', props: [],
    pic: 'apple', n: 3, ask: '사과를 하나씩 눌러 세어 볼까?', praise: '사과 셋!' },
  { bg: 'town-road', type: 'count', say: '오리가 놀러 왔어요.', props: [{ pic: 'host', x: 15, y: 84, s: 1, ground: true }],
    pic: 'duck', n: 2, ask: '오리가 몇 마리일까?', choices: [1, 2, 3], dots: true, hint: '하나씩 세어 봐요.', praise: '오리 둘, 맞았어요!',
    onCorrect: { anim: 'board', to: 'host' } },
  { bg: 'town-road', type: 'story', say: '모두 신나게 출발해요!',
    props: [{ pic: 'bus', x: 50, y: 62, s: 1.5, tap: { say: '빵빵, 출발!', anim: 'go' } }] },
];

export const LEVELS = {
  'dev-ko-1': { id: 'dev-ko-1', world: 'ko', region: 'dev-ko-r1', order: 1, title: '견본 버스 놀이',
    intro: '빵빵! 친구들을 태우러 가요.', outro: '모두 태웠어요!',
    tags: { subject: 'ko', stage: 1, items: ['dog', 'bus'] }, scenes: koScenes },
  'dev-ko-2': { id: 'dev-ko-2', world: 'ko', region: 'dev-ko-r2', order: 1, title: '견본 농장 놀이',
    intro: '농장에 가요.', outro: '재미있었어요!',
    tags: { subject: 'ko', stage: 1, items: ['cat'] },
    scenes: [
      { bg: 'farm', type: 'story', say: '농장이에요.', props: [{ pic: 'cat', x: 50, y: 65, s: 1, tap: { say: '야옹!', anim: 'wiggle' } }] },
      { bg: 'farm', type: 'pick', say: '누가 있을까요?', props: [], ask: '고양이는 어디 있어?', answer: 'cat', choices: ['cat', 'dog', 'duck'], hint: '야옹 하는 친구예요.', praise: '고양이 찾았다!' },
      { bg: 'farm', type: 'pick', say: '또 누가 있을까요?', props: [], ask: '토끼는 어디 있어?', answer: 'rabbit', choices: ['rabbit', 'bear', 'dog'], hint: '귀가 길어요.', praise: '토끼 찾았다!' },
      { bg: 'farm', type: 'find', say: '친구들이 숨었어요. 찾아 볼까?', targets: ['dog', 'duck'], hint: '덤불 뒤를 눌러 봐.', praise: '다 찾았다!',
        props: [{ pic: 'dog', x: 26, y: 84, s: 1.1, ground: true, hideBehind: 'bush', found: '강아지 찾았다!' },
          { pic: 'duck', x: 74, y: 84, s: 0.9, ground: true, hideBehind: 'rock', found: '오리 찾았다!' },
          { pic: 'car', x: 50, y: 40, s: 0.8 }],
        onCorrect: { anim: 'jump', target: 'dog' } },
      { bg: 'farm', type: 'say', say: '고양이를 불러 봐요.', props: [{ pic: 'cat', x: 50, y: 65, s: 1 }], word: '야옹', times: 1, fx: 'grow', praise: '야옹, 대답했어요!' },
      { bg: 'farm', type: 'story', say: '안녕, 농장!', props: [] },
    ] },
  'dev-en-1': { id: 'dev-en-1', world: 'en', region: 'dev-en-r1', order: 1, title: 'Sample Sea',
    intro: 'Splash! Let us play.', outro: 'We did it!',
    tags: { subject: 'en', stage: 1, items: ['fish', 'boat'] },
    scenes: [
      { bg: 'beach', type: 'story', say: 'Hi! I am Doldol.', props: [{ pic: 'boat', x: 70, y: 60, s: 1, tap: { say: 'A boat!', anim: 'bounce' } }] },
      { bg: 'beach', type: 'pick', say: 'Look!', props: [], ask: 'Where is the fish?', answer: 'fish', choices: ['fish', 'crab', 'turtle'], hint: 'Fish. Swish, swish!', praise: 'Yes! Fish!' },
      { bg: 'beach', type: 'say', say: 'The boat wants to go.', props: [{ pic: 'boat', x: 40, y: 60, s: 1.2 }], word: 'Go!', times: 3, fx: 'launch', praise: 'Wow! Go, go, go!' },
      { bg: 'under-sea', type: 'sort', say: 'Put the sea friends in the boat.', props: [], hint: 'Fish and crab. In the boat!', praise: 'All aboard!',
        items: [{ pic: 'fish', to: 'boat', say: 'Fish!' }, { pic: 'apple' }, { pic: 'crab', to: 'boat', say: 'Crab!' }],
        bins: [{ k: 'boat', pic: 'boat', label: 'Boat.' }], onCorrect: { say: 'Splash!' } },
      { bg: 'under-sea', type: 'pick', say: 'Who is slow?', props: [], ask: 'Where is the turtle?', answer: 'turtle', choices: ['turtle', 'fish', 'whale'], hint: 'Turtle. Slow, slow.', praise: 'Turtle! Good job!' },
      { bg: 'under-sea', type: 'story', say: 'Bye bye!', props: [] },
    ] },
  'dev-num-1': { id: 'dev-num-1', world: 'num', region: 'dev-num-r1', order: 1, title: '견본 로켓 세기',
    intro: '삐삐! 세어 봐요.', outro: '삐빅! 다 셌어요!',
    tags: { subject: 'num', stage: 1, items: [2, 4] },
    scenes: [
      { bg: 'launch-pad', type: 'story', say: '로켓이 있어요.', props: [{ pic: 'rocket', x: 50, y: 50, s: 1.6, tap: { say: '삐삐!', anim: 'shake' } }] },
      { bg: 'launch-pad', type: 'count', say: '별이 있어요.', props: [], pic: 'star', n: 2, ask: '별을 하나씩 눌러 세어 볼까?', praise: '별 둘!' },
      { bg: 'launch-pad', type: 'count', say: '병아리가 왔어요.', props: [{ pic: 'rocket', x: 84, y: 82, s: 1.2, ground: true }], pic: 'chick', n: 4, ask: '병아리가 몇 마리일까?', choices: [3, 4, 5], hint: '하나씩 세어 봐요.', praise: '병아리 넷!',
        onCorrect: { anim: 'board', to: 'rocket', fx: 'fill' } },
      { bg: 'launch-pad', type: 'say', say: '같이 외쳐요.', props: [{ pic: 'rocket', x: 50, y: 50, s: 1.4, ground: true }], word: '발사', times: 3, fx: 'launch', praise: '슝!', onCorrect: { fx: 'launch', target: 'rocket', say: '슝! 달까지 날아가요!' } },
      { bg: 'space', type: 'sort', say: '큰 별은 큰 바구니에, 작은 별은 작은 바구니에.', props: [], hint: '크기를 봐요.', praise: '다 나눴어요!',
        items: [{ pic: 'star', s: 1.4, to: 'big', say: '큰 별!' }, { pic: 'star', s: 0.6, to: 'small', say: '작은 별!' }, { pic: 'star', s: 0.6, to: 'small' }, { pic: 'star', s: 1.4, to: 'big' }],
        bins: [{ k: 'big', pic: 'basket', label: '큰 바구니.' }, { k: 'small', pic: 'box', label: '작은 상자.' }], onCorrect: { say: '별이 반짝반짝!' } },
      { bg: 'space', type: 'story', say: '안녕, 달님!', props: [] },
    ] },
};

export const BANK = {
  ko: { 1: [
    { word: '버스', pic: 'bus', cat: 'vehicle' }, { word: '강아지', pic: 'dog', cat: 'animal' },
    { word: '고양이', pic: 'cat', cat: 'animal' }, { word: '토끼', pic: 'rabbit', cat: 'animal' },
    { word: '오리', pic: 'duck', cat: 'animal' }, { word: '곰', pic: 'bear', cat: 'animal' },
    { word: '사과', pic: 'apple', cat: 'food' } ], 2: [], 3: [] },
  en: { 1: [
    { word: 'boat', pic: 'boat', cat: 'vehicle' }, { word: 'fish', pic: 'fish', cat: 'animal' },
    { word: 'crab', pic: 'crab', cat: 'animal' }, { word: 'turtle', pic: 'turtle', cat: 'animal' },
    { word: 'whale', pic: 'whale', cat: 'animal' } ], 2: [], 3: [] },
  num: { 1: [
    { word: '로켓', pic: 'rocket', cat: 'vehicle' }, { word: '병아리', pic: 'chick', cat: 'animal' },
    { word: '별', pic: 'star', cat: 'thing' } ], 2: [], 3: [] },
};
