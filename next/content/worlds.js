// 월드 3개 × 지역 4개. 지역 순서 = 학습 단계 순서 (1 → 2 → 2 → 3).
// 모양은 production/CONTRACTS.md "콘텐츠" 절. 필드 설명은 ./schema.md.
// region.stage 는 계약에 더한 선택 필드(학습 단계, 엔진은 무시해도 됨).
// colors 는 production/art/STYLE.md "월드 색" 표가 원본이에요(바꾸면 둘 다).
// name = 홈(한국어 화면) 카드 이름, nameLocal = 월드 안(지도·판 고르기) 제목, 그 월드 언어로.

// later = 만들어 뒀지만 아직 안 보여 주는 판(2026-12-22 사용자: 우선 지역 3까지). 열 때는 levels 로 옮기면 돼요.
export const WORLDS = [
  {
    id: 'ko',
    name: '빵빵 마을',
    nameLocal: '빵빵 마을',
    host: '빵빵이',
    lang: 'ko',
    colors: ['#FFC93C', '#FF8A3D'],
    bgm: 'ko',
    regions: [
      { id: 'ko-1', name: '버스 정류장', bg: 'bus-stop', stage: 1, levels: ['ko-1-1', 'ko-1-2', 'ko-1-3'] },
      { id: 'ko-2', name: '동물 농장', bg: 'farm', stage: 2, levels: ['ko-2-1', 'ko-2-2', 'ko-2-3'] },
      { id: 'ko-3', name: '알록달록 시장', bg: 'market', stage: 2, levels: ['ko-3-1', 'ko-3-2', 'ko-3-3'] },
      { id: 'ko-4', name: '놀이 공원', bg: 'park', stage: 3, levels: [], later: ['ko-4-1', 'ko-4-2', 'ko-4-3'] },
    ],
  },
  {
    id: 'en',
    name: '영어 바다',
    nameLocal: 'Word Sea',
    host: 'Doldol',
    lang: 'en',
    colors: ['#2EC9C3', '#3478E0'],
    bgm: 'en',
    regions: [
      { id: 'en-1', name: 'Sunny Beach', bg: 'beach', stage: 1, levels: ['en-1-1', 'en-1-2', 'en-1-3'] },
      { id: 'en-2', name: 'Coral Reef', bg: 'reef', stage: 2, levels: ['en-2-1', 'en-2-2', 'en-2-3'] },
      { id: 'en-3', name: 'Treasure Island', bg: 'island', stage: 2, levels: ['en-3-1', 'en-3-2', 'en-3-3'] },
      { id: 'en-4', name: 'Deep Sea', bg: 'deep-sea', stage: 3, levels: [], later: ['en-4-1', 'en-4-2', 'en-4-3'] },
    ],
  },
  {
    id: 'num',
    name: '숫자 우주',
    nameLocal: '숫자 우주',
    host: '삐삐',
    lang: 'ko',
    colors: ['#9A7BF2', '#4A3FA8'],
    bgm: 'num',
    regions: [
      { id: 'num-1', name: '로켓 발사대', bg: 'launch-pad', stage: 1, levels: ['num-1-1', 'num-1-2', 'num-1-3'] },
      { id: 'num-2', name: '달 마을', bg: 'moon-town', stage: 2, levels: ['num-2-1', 'num-2-2', 'num-2-3'] },
      { id: 'num-3', name: '별빛 들판', bg: 'star-field', stage: 2, levels: ['num-3-1', 'num-3-2', 'num-3-3'] },
      { id: 'num-4', name: '고리 행성', bg: 'ring-planet', stage: 3, levels: [], later: ['num-4-1', 'num-4-2', 'num-4-3'] },
    ],
  },
];
