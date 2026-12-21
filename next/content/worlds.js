// 월드 3개 × 지역 4개. 지역 순서 = 학습 단계 순서 (1 → 2 → 2 → 3).
// 모양은 production/CONTRACTS.md "콘텐츠" 절. 필드 설명은 ./schema.md.
// region.stage 는 계약에 더한 선택 필드(학습 단계, 엔진은 무시해도 됨).

export const WORLDS = [
  {
    id: 'ko',
    name: '빵빵 마을',
    host: '빵빵이',
    lang: 'ko',
    colors: ['#FFC23C', '#FF7A3D'],
    bgm: 'ko',
    regions: [
      { id: 'ko-1', name: '버스 정류장', bg: 'bus-stop', stage: 1, levels: ['ko-1-1', 'ko-1-2', 'ko-1-3'] },
      { id: 'ko-2', name: '동물 농장', bg: 'farm', stage: 2, levels: [] },
      { id: 'ko-3', name: '알록달록 시장', bg: 'market', stage: 2, levels: [] },
      { id: 'ko-4', name: '놀이 공원', bg: 'park', stage: 3, levels: [] },
    ],
  },
  {
    id: 'en',
    name: '영어 바다',
    host: 'Doldol',
    lang: 'en',
    colors: ['#5AD1F0', '#1F7FD1'],
    bgm: 'en',
    regions: [
      { id: 'en-1', name: 'Sunny Beach', bg: 'beach', stage: 1, levels: ['en-1-1', 'en-1-2', 'en-1-3'] },
      { id: 'en-2', name: 'Coral Reef', bg: 'reef', stage: 2, levels: [] },
      { id: 'en-3', name: 'Treasure Island', bg: 'island', stage: 2, levels: [] },
      { id: 'en-4', name: 'Deep Sea', bg: 'deep-sea', stage: 3, levels: [] },
    ],
  },
  {
    id: 'num',
    name: '숫자 우주',
    host: '삐삐',
    lang: 'ko',
    colors: ['#A77BFF', '#4B2BA8'],
    bgm: 'num',
    regions: [
      { id: 'num-1', name: '로켓 발사대', bg: 'launch-pad', stage: 1, levels: ['num-1-1', 'num-1-2', 'num-1-3'] },
      { id: 'num-2', name: '달 마을', bg: 'moon-town', stage: 2, levels: [] },
      { id: 'num-3', name: '별빛 들판', bg: 'star-field', stage: 2, levels: [] },
      { id: 'num-4', name: '고리 행성', bg: 'ring-planet', stage: 3, levels: [] },
    ],
  },
];
