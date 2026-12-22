# 역할 사이 약속 (계약)

역할들이 동시에 일해도 맞물리게, 파일 모양을 여기서 정해요. 바꾸려면 지휘자에게 요청하고, 지휘자가 이 파일과 관련 역할을 함께 고쳐요.
모든 코드는 빌드 없는 ES 모듈, 경로는 상대 경로.

## 콘텐츠 (작가 → 엔진·아트·사운드)

- `next/content/worlds.js`: `export const WORLDS = [{ id: 'ko'|'en'|'num', name, host, lang: 'ko'|'en', colors: [c1, c2], bgm, regions: [{ id, name, bg, levels: [levelId, ...] }] }]`
- `next/content/levels/<levelId>.js`: `export default { id, world, region, order, title, intro, outro, tags: { subject, stage, items: [] }, scenes: [ ...6개 ] }`
- 지역에 `stage`(1~3, 선택). 판에 `sticker`(그림 id, 선택).
- 장면: `{ bg, props: [{ pic, x, y, s, flip?, ground? }], say, type, onCorrect?, ... }` — x·y는 장면 너비·높이의 %, s는 크기 배율, `ground:true`면 엔진이 바닥선에 세움, `pic:'host'`는 그 월드 주인공. `anim`: bounce·jump·wiggle·shake·spin·go, `fx`: go·launch·splash·grow·fill
- 소품에 `k`(장면 안 이름, 기본 pic), `hideBehind`(그림 id, 예 `'bush'`: 그 그림 뒤에 30%만 보이게 숨김 → 정답이면 튀어나옴)
- `onCorrect`(선택): 정답 뒤 연출 `{ anim?, to?, fx?, target?, say?, swap?: { k, pic } }` — `swap`: 연출 끝(board로 날아간 물건이 들어간 뒤) 소품 k의 그림을 pic으로 바꿈(작게 pop)
  - `anim`: `board`(고른 그림이 `to` 소품으로 날아가 들어감) · `pop`(숨은 소품이 튀어나옴) · `jump`
  - `bg: '배경id'`(M2 R5): 정답 뒤 배경이 0.6초쯤 겹쳐 바뀌어요(예 ko-2-1 끝 `bg: 'farm'`). 바닥선·소품 자리는 그대로.
  - 화면 전체 배경(M2 R5): 배경은 화면 전체를 덮고, 그림의 바닥선이 무대 바닥선에 맞춰져요(가로·세로에 따라 좌우·위가 잘리고, 모자란 아래는 바닥색). 분류에서 담기는 자리는 통 그림마다: 버스 = 동물 친구는 창·지붕에 타고, 물건은 지붕 위에 작게 남아요(M2 R7), `house*` = 문으로 들어감(gift 는 문 앞), `truck` = 짐칸, `box`·`basket*` = 안쪽, 그 밖 = 통 머리 위.
  - 큰 화면(M2 R6): 소품 단위는 엔진이 px 로 넣어요. 보통 무대 높이 30%(너비 36% 까지), 큰 가로 화면(701x701 이상)의 이야기·고르기·말하기 장면은 40%. 그 화면의 이야기·말하기는 무대가 아래까지이고 '다음'·말하기 버튼은 소품을 덜 가리는 구석(오른쪽 아래·왼쪽 아래·오른쪽 위)에 겹쳐요. 판 고르기의 집 버튼은 지도로 가요. 손가락 하나를 댄 채 다른 손가락으로 눌러도 눌려요.
  - 이야기 장면의 다음 버튼(M2 R5)은 누를 소품 둘(하나면 하나)을 눌렀거나 8초가 지난 뒤에 나와요(`scene().phase` 'tapwait').
  - `to`/`target`: 소품의 `k`. `fx`: go(오른쪽으로 출발) · launch(위로 발사) · splash · grow · fill(목표가 반짝이며 채워짐)
  - `also` 의 `anim: 'ride'`(M2 R2, `to` 필수): `{ k:'host', anim:'ride', to:'boat' }` — 소품 k 가 탈것 to 에 올라타요. 탄 뒤에는 탈것의 일부라 `fx:'go'` 등에 함께 움직여요(다 탄 뒤에 fx 시작). to 가 창 있는 버스(`busWindows`)이고 k 가 동물이면 창에 보이고, 다음 장면의 같은 버스에도 타 있어요.
  - `to: 숫자`(M2 R3, 0~100): 소품 `target` 이 그 x%(몸통 가운데)까지 **달려가 바로 서요**(`fx:'go'` 와 함께 적으면 화면 밖으로 떠나지 않고 거기 섬). 갈 거리가 무대 폭 30% 보다 짧으면 먼저 뒤로 물러났다가 달려요. `target` 필수, `anim:'board'` 와는 못 써요. 같은 소품의 `also[].to` 는 무시해요. 검사가 30% 이상인지 봐요.
  - `go: [통 k…]`(M2 R3, 분류만): 선반을 치운 뒤 `onCorrect.say` 와 함께 그 통이 친구·물건을 싣고 떠나요(왼쪽 통은 왼쪽으로 돌아서, 오른쪽 통은 오른쪽으로). 안 적으면 통은 남아요.
  - 정답 연출이 시작되면 말하기 `fx:'splash'` 의 기울임은 0도로 돌아와요.
  - `also`(M1 R2): 정답 뒤 **다른 소품도** 함께 움직여요. `[{ k, anim?, to? }]` — `k`는 움직일 소품, `to`가 있으면 그 소품 **옆 바닥**으로 걸어가고(예 `{ k:'cat', anim:'jump', to:'host' }`: 나무 위 고양이가 내려와 주인공·소방차 옆으로), 없으면 `anim`(bounce·jump·wiggle·shake·spin)으로 움직임. 검사가 k·to 가 장면에 있는지, 실제로 움직였는지 봐요.
  - `enter`(M1 R8): `{ pic, x, y, s, ground?, k? }` — 고른 것(트럭·배 등)이 가까운 쪽 가장자리 밖에서 들어와 (x, y)에 자리 잡고 **장면 끝까지 남아요**. `k`(기본 pic)는 장면 소품과 겹치면 안 되고, `to`·`target`·`swap.k`·`also`에서 쓸 수 있어요(예 `also:[{k:'host', anim:'jump', to:'boat'}]`). `anim`이 함께 있으면 들어온 다음에 해요.
  - `anim`·`enter`가 없으면(say·also·swap만 있어도) 엔진 기본: 정답 소품이 무대에 있으면 jump(숨었으면 pop), 고르기인데 무대에 없으면 고른 카드가 무대 가운데로 날아감, 그 밖에는 모두 폴짝. 세기·말하기에 `fx`만 적으면 fx 만.
  - 숨었다 나온 친구(pop·find)는 가림 그림보다 앞에 그려져요(검사: 덮인 비율 20% 이하, `after-show` 기록).
  - `type: 'story'` 이야기만 (누를 수 있는 props에 `tap: { say, anim }`)
  - `type: 'pick'` 듣고 고르기: `ask, answer, choices: [pic×3], hint, praise`
  - `type: 'say'` 따라 말하기: `word, times, fx, praise`
  - `type: 'count'` 세기: `pic, n, ask, praise, hint?` (+ `choices: [숫자×3]` 있으면 개수 고르기)
  - `type: 'find'` 찾기(M2 R1): `{ bg, props, say, targets: [k…(1~3)], praise?, hint, onCorrect }`. targets 는 props 의 `k`(숨은 소품 `hideBehind` 가능). 찾을 소품은 `found`(글자, 그 월드 언어)가 필요해요. 가림 그림·살짝 보이는 부분을 누르면 튀어나와 found 를 말하고, 다 찾으면 정답(별 1개). 다른 소품·빈 곳은 흔들림(감점 없음), 2번 틀리면 남은 하나가 반짝. 질문은 `say`(다시 듣기·8초 반복도 say).
  - `type: 'sort'` 비교·분류(M2 R1): `{ bg, props, say, items: [{ pic, s?, to?, say? } 2~4], bins: [{ k, pic, label? } 1~2], praise?, hint, onCorrect }`. 끌어 놓기 또는 물건 누르고 통 누르기. 통이 1개면 `to` 없는 물건은 넣으면 안 되는 것(누르거나 넣으면 흔들리고 제자리), 통이 2개면 모든 물건에 `to`. `s`(0.6~1.6)로 크고 작음(1.6배 이상 차이면 화면에서도 1.6배 이상). 통 `s`(M2 R2, 0.5~1.5, 선택)는 통끼리의 크기 비율. 통 `swap: 그림id`(M2 R2, 선택)는 처음 담기면 통 그림이 바뀜(`onCorrect.swap` 은 연출 끝에 소품을 바꿈). 물건의 `say`(이름·첫소리)는 **집을 때** 말해요(누르거나 끌기 시작). 안 넣는 물건은 `say` 와 함께 제자리로. 통이 버스 그림이고 담는 것이 동물이면 창에 타고, 다음 장면의 같은 버스에도 타 있어요. `label`은 물건을 고르지 않고 통을 눌렀을 때 말해요. 물건·통은 엔진이 놓아요(통은 바닥선, 물건은 그 위 선반). 소품(props)은 장식이니 가운데를 비워 두면 좋아요.
  - `type: 'spell'` 글자 맞추기(M2 R7): `{ bg, props, say, word, pic, tiles: [글자 2~4], blanks: [빈칸 순서 0부터, 1~2개], on?, ask, hint, praise, onCorrect }`.
    - `word` 를 한글은 음절, 영어는 알파벳 한 글자씩 나눈 칸(2~4칸)이 무대의 `on`(소품 k, 버스·기차·배 등) 바로 위에 큰 글자판으로 떠요. `on` 이 없으면 무대 가운데 위. `blanks` 의 칸만 비고 나머지는 채워져 있어요. 빈칸에는 정답 글자가 **흐린 본**(점선 칸에 옅은 글자)으로 보여요: 만 3세는 글자를 못 읽으니 같은 모양 조각을 맞추는 놀이예요.
    - `tiles` 는 아래 보기 칸의 글자 조각이에요. 빈칸의 정답 글자 전부 + 다른 글자 1~2개. 칸마다 같은 글자는 조각도 따로 있어야 해요. 정답 글자와 모양이 헷갈리는 글자(버/비, b/d)는 넣지 않아요.
    - 조각을 누르거나 글자판에 끌어다 놓으면 **그 글자가 필요한 빈칸**으로 날아가요(순서는 상관없고, 다른 칸에 놓아도 맞는 칸으로). 조각을 누르면 그 글자 소리(한글은 음절, 영어는 알파벳 이름)를 읽어요: 녹음 문장은 `tiles` 글자 그대로.
    - 어느 빈칸에도 없는 글자만 오답이에요. 틀린 조각은 흔들리며 제자리로 돌아가요. 2번 틀리면 정답 조각이 반짝이고, 8초 조용하면 `hint`(다른 문제와 같은 규칙, 별 규칙도 같음).
    - 엔진(M2 R7, `next/src/screens/spell.js`): 같은 글자 빈칸이 둘이면 놓은 칸, 누른 것은 왼쪽 칸부터예요. 글자판 밖에 놓으면 감점 없이 제자리. 장면이 시작되면 `say` → `ask`, 다시 듣기는 `ask`, 8초 무반응은 `hint`. 조각 순서는 섞여요. 글자판이 소품·주인공과 겹치면 자리를 옮기고, 그래도 겹치면 그 장면 소품을 조금 줄여요. `pic` 은 지금 화면에 따로 그리지 않아요. `onCorrect.anim:'board'` 는 못 써요.
    - 다 맞추면 글자판이 차례로 통통 튀며 `word` 를 읽고 → `praise` → `onCorrect`. 화면의 글자는 학습 글자(글자판·조각)뿐이에요.
  - 누를 곳 4개 규칙: find 의 누를 곳(찾을 것+다른 소품)과 sort 의 items 는 각각 한 묶음, 통은 하나씩.
- 소품 `tap`: `{ say, anim, more? }` — (M1 R1 추가) `say`는 글자 **또는 글자 배열**(누를 때마다 차례로 돌아가며 말함). `more`(선택)는 이 소품을 아직 안 눌렀을 때 다음 버튼 앞에서 한 번 권하는 문장(예 `'달님도 눌러 볼까?'`), 없으면 엔진 공통 대사 `tapMore`. 안 누른 소품이 여럿이면 앞 소품 하나만 권해요. 모두 그 월드 언어로, 녹음 대상이에요.
- 소품 선택 필드: `peek`(0.15~0.4, 숨은 소품이 가림 그림 위로 보이는 비율, 기본 0.2), `coverS`(가림 그림만 키움, 기본 1).
- 장면 선택 필드: `hostHidden: true` — 주인공이 무대에 없어도(탈것 안 등) 구석 안내 캐릭터를 숨김. 엔진은 `pic:'host'`·`bus-full`이 있는 장면도 자동으로 숨겨요(목록은 `play.js HOST_ABOARD`). 로켓에 탄 우주 장면(num-1-1 장면6, num-1-3 장면4 등)에는 작가가 `hostHidden: true`를 적어요.
- 배치 보정(엔진, M2 R7): 배경에 물 영역이 있으면 `boat`·`whale`·`zone:'water'`·`hideBehind:'wave'` 소품의 아래끝은 물 안(땅에 붙였어도). 큰 가로 화면에서 하늘의 것(`airplane`·`bird`·`balloon` 등, `ground` 없이 y 40 이하)은 지평선 위로. 폰 세로의 이야기·말하기에서 탈것이 주인공을 가리면 주인공을 옆이나 앞으로. 육지 탈것에 탄 친구(`ride`, 또는 탈것 위에 얹어 적은 동물)는 지붕 뒤에 머리가 보이게. 숫자 월드의 분류는 통 `swap` 그림을 쓰지 않고 넣은 것을 쌓아요.
- 무대 안 보정(엔진, M1 R2): 소품의 눈에 보이는 몸통이 무대 밖으로 나가면(아이폰 세로 등 좁은 화면) 엔진이 x 를 자동으로 안쪽으로 옮겨요(양옆 1%). `ground` 가 아닌 소품이 아래로 잘리면 위로도 올려요(M2 R3). 작가 데이터는 그대로 두면 돼요. 그래도 안 들어오는 경우(몸통이 무대보다 넓음, y 가 위·아래 가장자리)는 검사가 "소품이 무대 밖으로 잘림"으로 실패시켜요.
- 세기 장면 배치(엔진, M1 R2 갱신): 세기 물건끼리는 절대 겹치지 않고(줄·물건 사이 틈), 숫자 배지는 항상 맨 앞(자기 상자 안 아래)이에요. 빠르게 연달아 눌러도 눌린 만큼 다 세고 번호 소리는 줄 세워 차례로 나와요. **세는 그림(`pic`)과 같은 그림을 같은 장면 소품으로 두지 않아요**(검사 실패), 배경은 아트 `scene(bgId, {decor:false})`(세기 장면 전용, 큰 장식 뺌)를 엔진이 써요.
- 큰 무대(M1 R8): find·sort 장면은 보기 칸이 없어서 세로에서 무대가 화면 높이 80%까지 커져요.
- 찾기·분류 배치(M2 R1): find 장면의 소품은 엔진이 뒷줄·앞줄로 엇갈려 놓아요. **x 는 좌우 순서로만, y 는 안 쓰고**, `s` 는 **화면에 보이는 친구 크기**(몸통의 긴 쪽)의 비율이에요(M2 R2: s 1.0 과 0.5 는 2배로 보임). `coverS` 는 가림 그림을 키우는 값인데, 가림 폭은 엔진이 최소(세로 108px)·최대 사이로 맞추고 `peek` 로 보이는 단서는 그대로 지켜요. 소품 `zone:'water'|'sand'`(M2 R2, 선택): water 면 배경의 물 영역(지금은 beach) 안에 놓아요(주인공도 가능). 안 적어도 `hideBehind:'wave'` 와 `pic:'boat'` 는 water. 나온 친구는 모든 가림보다 앞에 그려져요. sort 는 선반을 통 바로 위에, 주인공을 왼쪽 아래에 놓아요(M2 R3: 통·물건과 겹치지 않게 세로는 통 아래, 가로는 통 왼쪽). 물건 그림은 언제나 가장 큰 통 그림보다 작아요(85% 이하).
- 분류에서 담긴 물건(M2 R3): 통 위에 절반 크기로 남아요. 버스 창·지붕에 타는 동물(4명까지 모두 보임)과 `swap` 으로 속이 보이게 바뀌는 통에 담긴 것은 사라져요.
- 분류 정답 뒤(M2 R3): 빈 선반과 안 넣는 물건은 사라지고 통이 가운데로 커져요(가장 큰 통 그림 폭 = 무대 30% 이상). `enter` 가 있으면 통은 그대로예요. `enter` 와 같은 k 의 `swap` 을 함께 쓰면(고치기) 통은 물러나고 들어온 그림이 가운데에 무대 폭 30% 이상으로 커져요(가로는 높이가 한도).
- 물속 찾기(M2 R3): 물 영역은 아트 `sceneWater(bgId)`. 물에 놓는 소품은 세로에서 두 줄·가로에서 한 줄로 물 영역 안에 고르게(겹치면 같은 비율로 줄임). 물이 아래까지 깊은 배경(`beach-wide`)은 세로에서 배경을 올려 자르지 않아요.
- 땅 넓히기(M2 R1): find·sort 와 가로 화면의 6개 이상 세기는 배경을 위로 올려 잘라 바닥선을 58~73% 에 두고, 아래는 배경 맨 아래 바닥 색으로 이어요. 가로에서는 보기 칸이 비는 유형(find·sort·눌러 세기)의 무대가 화면 전체 폭이에요.
- 세기 앞줄(M1 R8): 땅에 서는 세기 그림이 주인공·큰 소품에 막혀 두 줄이 될 상황이면, 64px 이 나오는 한 바닥선 아래 앞쪽에 전체 폭 한 줄로 놓아요.
- 세기 장면 배치(엔진): 세기 물건은 주인공·다른 소품(그림 몸통)과 겹치지 않는 가장 넓은 빈 바닥 구간에 놓아요. 자리가 좁으면 두 줄·세 줄로 작게(최소 64px). 그래서 작가는 세기 장면에서 바닥 소품 사이에 물건 줄 폭(개수 × 약 64~110px)만큼 빈 바닥을 남겨 주세요. 검사가 겹침을 잡아요.
- 판 이어하기·인사(엔진): 판을 하다 나가면(`resume`, 장면 2 이상) 홈 맨 위에 이어하기 카드. 다음 날 첫 방문 홈은 엔진 공통 대사 `welcomeBack`. 3번 다시 말해도 8초 조용하면 주인공이 정답을 보여 주고 넘어가요(별 없음, 판 별점 2).
- 학습 단어·숫자 은행: `next/content/bank.js`: `export const BANK = { ko: { 1: [{ word, pic, cat }] , 2: [...], 3: [...] }, en: {...}, num: {...} }`, `cat`은 vehicle·animal·food·body·color·shape·thing
- 화면에서 읽는 모든 문장(say, ask, hint, praise, intro, outro, title, tap.say, word)은 그 월드의 언어로만.

## 그림 (아트 → 엔진)

- `next/art/index.js`: `export function pic(id)`, `export function host(worldId, mood?)`, `export function scene(bgId)`, `export const ids` (있는 그림 id 목록)
  - 모두 SVG 문자열을 돌려줘요. viewBox는 pic·host `0 0 200 200`, scene `0 0 1600 1000`(가운데를 기준으로 잘려도 되게).
  - id는 영어 소문자(`bus`, `dog`, `apple`). 없는 id는 `pic()`이 `null` → 엔진이 회색 자리표시를 보여 주고 검사에서 "그림 빠짐"으로 잡아요.
  - `host(worldId, mood)`의 mood: `idle | talk | happy | think`.
  - (M1 R1) 그림 지도: `export function worldMap(worldId, shape?)`(길·표지까지 그린 배경 SVG, viewBox 자유, 엔진이 비율대로 맞춰 넣음, `shape`는 `'portrait'|'landscape'` 무시해도 됨) + `export function mapSpots(worldId, shape?)`(`[{x, y}]` 지역 1~4번 표지의 **발치** 점, 그림 너비·높이의 0~1 비율 또는 %). 둘 다 있으면 엔진이 지도 화면을 그림 지도로: 표지 위에 누를 곳(96px 원), 점 아래에 별·자물쇠, 잠긴 곳은 흐리게, 지금 갈 곳은 금빛 고리 + 주인공. 세로로만 그린 지도는 가로 화면에서 카드 지도(2x2)로 대신해요. 없으면 카드 지도.
  - (M1 R2) `export function hero()`: 시작 화면 큰 그림(viewBox 자유, 글자 없음). 있으면 시작 화면이 그 그림 + 큰 시작 버튼. 없으면 주인공 3명.
  - (M1 R2) `scene(bgId, { decor:false })` 또는 `sceneDecor(bgId, false)`: 세기 장면용 배경(셀 수 있어 보이는 큰 별·구름·해·달 등을 뺌). 엔진이 세기 장면에서 써요. 없으면 검사가 경고해요.
  - (M1 R2) `worldMap(id, 'land')` + `mapSpots(id, 'land')`: 가로판(예 1600x1000). 가로 화면에서 쓰고, 없으면 세로 지도를 가운데 맞춤으로 보여요(글자 카드로 바꾸지 않음).
  - `export function icon(name)`: UI 아이콘 SVG(viewBox `0 0 100 100`), name = home star trophy next replay map lock ear mouth gear play. 없으면 엔진 자체 아이콘.
  - 그림 id `bus-full`(동물이 창문에 탄 버스), `bush`, 그 밖 단서용 가림 그림은 작가 NEEDS.md에 적어요.

## 소리 (사운드 → 엔진)

- `next/audio/index.json`: `{ "bgm": { "home": "bgm/home.mp3", "ko": ..., "en": ..., "num": ... }, "sfx": { "correct", "wrong", "star", "unlock", "tap", "page", "complete" } }`
- `next/voice/index.json`: `{ "<key>": "<file>.mp3" }`, key = `vkey(world, text)` = `world + '_' + FNV-1a 32비트(text, UTF-8) 8자리 16진수`. 같은 함수를 `next/src/vkey.js`(엔진)와 `next/tools/voice/`(사운드)가 같이 써요. 원본은 `next/src/vkey.js`.
- 음성 파일이 없으면 엔진이 기기 TTS로 대신 읽고, 검사에서 "소리 빠짐"으로 잡아요.

## QA 훅 (엔진 → 테스트)

`window.__QA` — `.claude/agents/engineer.md`의 목록 그대로. M1 R2 추가:
- `scene().ready`: 이 장면의 무대(배경·소품·자리)가 다 그려진 뒤 true. 봇은 장면이 바뀔 때 `index` 만 보지 말고 `ready` 도 기다려요(`Bot.ready(i)`). `scene().bg`·`decorOff`도 있어요.
- `stage()`: 소품마다 `vis`(눈에 보이는 자리)·`shift`(엔진이 옮긴 x px), `badges`(세기 번호표와 맨 앞 여부), `bg`·`decorOff`.
- `speechMs(from?, dedupe?)`: 말한 대사 전체가 실제로 걸릴 시간(녹음 길이). 봇 `explore` 경로가 판 길이 추정에 써요. `decorOffSupported()`.

## 누를 곳 자리 (M2-R6)
- '다음'·말하기 버튼은 모든 장면에서 화면 아래 가운데(폰 가로만 오른쪽 칸 가운데). 땅에 서지 않는 소품이 버튼에 걸리면 엔진이 위로 올려요. 소품의 `y`는 화면 아래 가운데를 비워 두는 편이 좋아요.
- 무대 배치 검사는 `node next/tools/qa/check.mjs stage --part 1/3`(2/3, 3/3)으로 나눠 돌릴 수 있어요. 다 합치면 `stage` 와 같아요.

## 스티커북 (M2-R7 엔진, `next/src/screens/stickers.js`)
- 들어가는 곳: 홈의 책 물건(`stickers`)과 위쪽 트로피 칩(`trophy`). 책은 트로피 칩과 같은 일이라 누를 곳 4개 계산에서 빠져요(화면 틀).
- 월드마다 한 쪽, 판 하나에 자리 하나(12자리). 판을 끝냈고 `stickers` 목록에 그 판의 스티커 그림이 있으면 채움. 같은 그림이 두 판에 있으면 판마다 따로 붙어요.
- 새 스티커는 처음 볼 때 한 번 반짝(`progress.levels[id].seen`). 누르면 `bank.js` 의 그 그림 낱말(녹음이 있는 것만, 영어 월드는 영어 은행), 없으면 효과음만. `bus-full` → `bus`, `cake-ten` → `cake` 낱말을 써요.
- QA: `__QA.stickerBook()` = `{ world, slots, got, fresh }`. 누를 곳 `page:<월드>`, `sticker:<판 id>`.
