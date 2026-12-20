/* =====================================================================
   stories.js — 이야기 내용 (그림책처럼 흘러가는 장면들)

   이야기 = 장면(page) 목록. 장면마다:
     bg   배경 이름 (art.js의 ART.scene). 없으면 이야기의 bg
     a    등장인물 [{id, k?, x, y, s?, flip?, in?}]
            id: art.js의 ART.ids 이름 / k: 같은 장면 안 구분용 이름(기본 id)
            x,y: 화면 위치 % (가운데 기준) / s: 크기(화면 짧은 쪽의 %) / in: left right drop pop
            같은 k가 다음 장면에도 있으면 사라지지 않고 걸어가듯 자리만 옮겨요.
     s    순서대로 일어나는 일
            '문장'                       그 세계 나레이터가 읽어줘요 (영어 바다는 영어, 나머지는 한국어)
            [['en','Hello!'],['ko','안녕']]  여러 언어 섞어 읽기
            {t:'tap', k, reveal?, line?}    반짝이는 걸 눌러요 (reveal: 눌러서 나오는 그림 id)
            {t:'pick', opts, ans, lang?}    아래 그림 중 맞는 걸 골라요
            {t:'talk', w, lang?, times?, k?, fx?}  따라 말하기 (마이크 버튼 없이 자동 듣기)
                                             times:3 이면 세 번, fx:'boost' 로켓 부스터
            {t:'count', id, n, unit, row?}  하나씩 눌러 세고 "몇 개?"를 말해요
            {t:'act', k, fx}                그림 움직이기 (jump wiggle spin)
            {t:'move', a}                   등장인물 바꾸기 (자리 옮기기·퇴장)
     next 참이면 다 읽은 뒤 책장 넘기기 화살표가 나와요 (놀이가 없는 장면은 자동으로 나와요)
   ===================================================================== */
window.WORDS={ // id: [한국어, 영어]
 bus:['버스','bus'],car:['자동차','car'],taxi:['택시','taxi'],'police-car':['경찰차','police car'],'fire-truck':['소방차','fire truck'],ambulance:['구급차','ambulance'],truck:['트럭','truck'],train:['기차','train'],plane:['비행기','plane'],boat:['배','boat'],bike:['자전거','bike'],rocket:['로켓','rocket'],
 dog:['강아지','dog'],cat:['고양이','cat'],rabbit:['토끼','rabbit'],bear:['곰','bear'],lion:['사자','lion'],tiger:['호랑이','tiger'],elephant:['코끼리','elephant'],giraffe:['기린','giraffe'],monkey:['원숭이','monkey'],penguin:['펭귄','penguin'],pig:['돼지','pig'],cow:['소','cow'],horse:['말','horse'],chicken:['닭','chicken'],chick:['병아리','chick'],duck:['오리','duck'],frog:['개구리','frog'],fish:['물고기','fish'],owl:['부엉이','owl'],
 whale:['고래','whale'],crab:['게','crab'],octopus:['문어','octopus'],turtle:['거북이','turtle'],dolphin:['돌고래','dolphin'],robot:['로봇','robot'],alien:['외계인','alien'],ufo:['비행접시','UFO'],planet:['행성','planet'],
 ball:['공','ball'],apple:['사과','apple'],banana:['바나나','banana'],strawberry:['딸기','strawberry'],carrot:['당근','carrot'],milk:['우유','milk'],cake:['케이크','cake'],balloon:['풍선','balloon'],gift:['선물','gift'],candle:['초','candle'],egg:['알','egg'],star:['별','star'],moon:['달','moon'],sun:['해','sun'],flower:['꽃','flower']
};
['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉','열'].forEach((k,i)=>{if(i)window.WORDS['n'+i]=[k,['','one','two','three','four','five','six','seven','eight','nine','ten'][i]]}); // 숫자 카드 n1~n10

/* 세계: 메인 메뉴에서 골라 들어가요. 세계마다 주인공(host)과 배경·음악이 달라요 */
window.WORLDS=[
 {id:'ko',label:'한글 모험',name:'빵빵 마을',host:'bus',hostName:'빵빵이',bg:'day',music:'map',g:'g-orange',ic:'bus',
  hello:'빵빵 마을에 왔어요! 나는 빵빵이야. 어디로 갈까?',go:'빵빵 마을에 왔어요! 나는 빵빵이야. 반짝이는 곳을 눌러봐!',places:['ko-find','ko-sound','book-zoo','ko-ride']},
 {id:'en',label:'영어 모험',name:'영어 바다',host:'dolphin',hostName:'돌돌이',bg:'sea',music:'book',g:'g-blue',ic:'dolphin',
  hello:'Welcome to the English Sea! I\'m Doldol the dolphin. Let\'s go!',go:'Welcome to the English Sea! I\'m Doldol the dolphin. Tap the shiny place!',places:['en-find','book-farm','en-ride','rocket']},
 {id:'num',label:'숫자 모험',name:'숫자 우주',host:'robot',hostName:'삐삐',bg:'space',music:'space',g:'g-night',ic:'robot',
  hello:'숫자 우주에 왔어요! 나는 로봇 삐삐야. 삐빅! 같이 세어볼까?',go:'숫자 우주에 왔어요! 나는 로봇 삐삐야. 삐빅! 반짝이는 곳을 눌러봐!',places:['num-stars','num-count','num-ufo']}];

const B=(x=18,y=72,o={})=>Object.assign({id:'host',x,y,s:40},o); // 그 세계의 주인공 (한글 빵빵이, 영어 돌돌이, 숫자 삐삐)

window.STORIES={

/* 1. 선물 배달 — 똑똑! 누구네 집일까? (한글 낱말) */
'ko-find':{name:'선물 배달',ic:'gift',bg:'day',music:'game',lang:'ko',
 pages:[
  {a:[B(50,66,{in:'left',s:52})],s:['빵빵! 안녕, 나는 꼬마 버스 빵빵이야.','오늘은 동물 친구들한테 선물을 배달하는 날이야. 같이 가자!']},
  {a:[B(22,74),{id:'house',k:'h',x:66,y:52,s:46},{id:'door',k:'c',x:66,y:60,s:20}],
   s:['똑똑! 누구네 집일까? 문을 두드려 봐!',{t:'tap',k:'c',reveal:'dog',line:'멍멍! 강아지네 집이었네!'},
      '강아지는 뭘 좋아할까? 찾아줘!',{t:'pick',opts:['ball','apple','milk'],ans:'ball'},{t:'talk',w:'공',k:'c'}]},
  {a:[B(22,74),{id:'house',k:'h',x:66,y:52,s:46},{id:'door',k:'c',x:66,y:60,s:20}],
   s:['똑똑! 누구네 집일까?',{t:'tap',k:'c',reveal:'cat',line:'야옹! 고양이네 집이었네!'},
      '고양이는 목이 말라요. 뭘 줄까?',{t:'pick',opts:['banana','milk','ball'],ans:'milk'},{t:'talk',w:'우유',k:'c'}]},
  {a:[B(22,74),{id:'house',k:'h',x:66,y:52,s:46},{id:'door',k:'c',x:66,y:60,s:20}],
   s:['똑똑! 누구네 집일까?',{t:'tap',k:'c',reveal:'rabbit',line:'깡총깡총! 토끼네 집이었네!'},
      '토끼가 좋아하는 건 뭘까?',{t:'pick',opts:['carrot','fish','milk'],ans:'carrot'},{t:'talk',w:'당근',k:'c'}]},
  {a:[B(22,74),{id:'house',k:'h',x:66,y:52,s:46},{id:'door',k:'c',x:66,y:60,s:20}],
   s:['똑똑! 마지막 집이에요. 누구네 집일까?',{t:'tap',k:'c',reveal:'monkey',line:'우끼끼! 원숭이네 집이었네!'},
      '원숭이는 배가 고파요. 뭘 줄까?',{t:'pick',opts:['apple','banana','strawberry'],ans:'banana'},{t:'talk',w:'바나나',k:'c'}]},
  {a:[B(50,74,{s:46}),{id:'dog',x:18,y:52,s:20,in:'drop'},{id:'cat',x:40,y:46,s:20,in:'drop'},{id:'rabbit',x:62,y:46,s:20,in:'drop'},{id:'monkey',x:84,y:52,s:20,in:'drop'}],
   s:['친구들이 모두 나왔어요. 고마워, 빵빵이! 고마워!',{t:'act',k:'*',fx:'jump'}]}],
 end:'선물 배달 끝! 도와줘서 고마워!'},

/* 2. 밤의 농장 — 무슨 소리지? (소리 흉내말) */
'ko-sound':{name:'밤의 농장',ic:'moon',bg:'night',music:'night',lang:'ko',
 pages:[
  {a:[B(50,70,{in:'left',s:48})],s:['깜깜한 밤, 빵빵이가 농장에 왔어요.','어? 어디선가 소리가 들려요. 쉿! 잘 들어봐.']},
  {a:[B(18,76,{s:34}),{id:'bush',k:'c',x:62,y:62,s:44}],
   s:[{t:'act',k:'c',fx:'wiggle'},'멍멍! 멍멍! 누구 소리일까? 덤불을 눌러 봐!',{t:'tap',k:'c',reveal:'dog',line:'강아지였구나! 강아지는 멍멍!'},{t:'talk',w:'멍멍',k:'c'}]},
  {a:[B(18,76,{s:34}),{id:'bush',k:'c',x:62,y:62,s:44}],
   s:[{t:'act',k:'c',fx:'wiggle'},'꽥꽥! 꽥꽥! 이번엔 누구지?',{t:'tap',k:'c',reveal:'duck',line:'오리였구나! 오리는 꽥꽥!'},{t:'talk',w:'꽥꽥',k:'c'}]},
  {a:[B(18,76,{s:34})],
   s:['꿀꿀! 꿀꿀! 누구 소리일까? 찾아줘!',{t:'pick',opts:['cat','pig','cow'],ans:'pig'},{t:'move',a:[B(18,76,{s:34}),{id:'pig',x:64,y:62,s:36}]},'돼지는 꿀꿀!',{t:'talk',w:'꿀꿀',k:'pig'}]},
  {a:[B(18,76,{s:34})],
   s:['음메~ 음메~ 이건 누구 소리일까?',{t:'pick',opts:['cow','duck','dog'],ans:'cow'},{t:'move',a:[B(18,76,{s:34}),{id:'cow',x:64,y:62,s:36}]},'소는 음메~',{t:'talk',w:'음메',k:'cow'}]},
  {a:[B(50,74,{s:46}),{id:'dog',x:16,y:54,s:18,in:'drop'},{id:'duck',x:38,y:50,s:18,in:'drop'},{id:'pig',x:62,y:50,s:18,in:'drop'},{id:'cow',x:84,y:54,s:18,in:'drop'}],
   s:['숨어 있던 친구들을 다 찾았어요! 멍멍, 꽥꽥, 꿀꿀, 음메~',{t:'act',k:'*',fx:'jump'},'모두 잘 자!']}],
 end:'밤의 농장 친구들을 다 찾았어요!'},

/* 3. 동물원 소풍 */
'book-zoo':{name:'동물원 소풍',ic:'lion',bg:'zoo',music:'book',lang:'ko',
 pages:[
  {a:[B(50,70,{in:'left',s:50})],s:['빵빵! 빵빵이가 동물원으로 소풍을 왔어요.']},
  {a:[B(18,78,{s:30}),{id:'lion',x:62,y:60,s:48,in:'right'}],s:['어흥! 커다란 사자가 있어요.',{t:'talk',w:'사자',k:'lion'}]},
  {a:[B(18,78,{s:30}),{id:'elephant',x:62,y:60,s:46,in:'right'},{id:'water',k:'w',x:36,y:44,s:16}],
   s:['코끼리가 긴 코로 물을 뿌려요. 촤악!','물을 눌러 봐!',{t:'tap',k:'w',line:'촤악! 시원해요!'},{t:'talk',w:'코끼리',k:'elephant'}]},
  {a:[B(18,78,{s:30}),{id:'monkey',x:62,y:58,s:40,in:'drop'}],
   s:['원숭이가 배고프대요. 원숭이는 뭘 좋아할까?',{t:'pick',opts:['apple','strawberry','banana'],ans:'banana'},'냠냠! 맛있다!',{t:'act',k:'monkey',fx:'jump'},{t:'talk',w:'바나나',k:'monkey'}]},
  {a:[B(18,78,{s:30}),{id:'giraffe',x:62,y:54,s:56,in:'right'}],s:['와! 목이 길쭉한 기린이에요.',{t:'talk',w:'기린',k:'giraffe'}]},
  {a:[B(18,78,{s:30})],s:['펭귄이 뒤뚱뒤뚱 걸어와요. 몇 마리일까? 하나씩 눌러 봐!',{t:'count',id:'penguin',n:{5:3,10:6},unit:'마리'}]},
  {bg:'book',a:[B(50,70,{s:48})],s:['해가 졌어요. 안녕, 동물 친구들! 빵빵이는 집으로 돌아가요.']}],
 end:'동물원 소풍 끝! 재미있었어요?'},

/* 4. 빵빵 정류장 — 누가 탔을까? */
'ko-ride':{name:'빵빵 정류장',ic:'taxi',bg:'road',music:'game',lang:'ko',
 pages:[
  {a:[B(50,62,{in:'left',s:48})],s:['여기는 빵빵 정류장! 차들이 하나씩 와요.','누가 탔는지 같이 볼까?']},
  {a:[{id:'taxi',k:'v',x:52,y:66,s:60,in:'right'},{id:'window',k:'c',x:44,y:52,s:20,in:'right'}],
   s:['빵빵! 택시가 왔어요. 누가 탔을까? 창문을 똑똑!',{t:'tap',k:'c',reveal:'cat',line:'야옹! 고양이가 탔어요!'},{t:'talk',w:'고양이',k:'c'}]},
  {a:[{id:'fire-truck',k:'v',x:52,y:66,s:62,in:'right'},{id:'window',k:'c',x:42,y:52,s:20,in:'right'}],
   s:['삐뽀삐뽀! 소방차가 왔어요. 누가 탔을까? 창문을 똑똑!',{t:'tap',k:'c',reveal:'dog',line:'멍멍! 강아지가 탔어요!'},{t:'talk',w:'강아지',k:'c'}]},
  {a:[{id:'train',k:'v',x:52,y:66,s:62,in:'right'},{id:'window',k:'c',x:44,y:52,s:20,in:'right'}],
   s:['칙칙폭폭! 기차가 왔어요. 누가 탔을까?',{t:'tap',k:'c',reveal:'bear',line:'곰이 탔어요! 안녕, 곰아!'},{t:'talk',w:'곰',k:'c'}]},
  {a:[{id:'police-car',k:'v',x:52,y:66,s:60,in:'right'},{id:'window',k:'c',x:44,y:52,s:20,in:'right'}],
   s:['경찰차가 왔어요. 누가 탔을까?',{t:'tap',k:'c',reveal:'rabbit',line:'깡총! 토끼가 탔어요!'},{t:'talk',w:'토끼',k:'c'}]},
  {a:[B(50,64,{s:50}),{id:'cat',x:20,y:40,s:18,in:'drop'},{id:'dog',x:40,y:36,s:18,in:'drop'},{id:'bear',x:60,y:36,s:18,in:'drop'},{id:'rabbit',x:80,y:40,s:18,in:'drop'}],
   s:['친구들이 다 모였어요! 다 같이 빵빵이 타고 소풍 가자!',{t:'act',k:'*',fx:'jump'}]}],
 end:'친구들이 다 모였어요!'},

/* 5. 토끼 생일파티 — 하나씩 세기 */
'num-count':{name:'토끼 생일파티',ic:'cake',bg:'party',music:'party',lang:'ko',
 pages:[
  {a:[B(30,72,{in:'left',s:40}),{id:'rabbit',x:72,y:62,s:34,in:'right'}],s:['오늘은 토끼의 생일이에요!','로봇 삐삐가 파티 준비를 도와줘요. 같이 세어볼까?']},
  {a:[{id:'rabbit',x:80,y:72,s:24}],s:['풍선을 달아요. 풍선이 몇 개일까? 하나씩 눌러 봐!',{t:'count',id:'balloon',n:{5:3,10:5},unit:'개'}]},
  {a:[{id:'rabbit',x:80,y:72,s:24}],s:['선물이 왔어요! 선물은 몇 개일까?',{t:'count',id:'gift',n:{5:2,10:6},unit:'개'}]},
  {a:[{id:'rabbit',x:80,y:72,s:24}],s:['맛있는 딸기를 케이크에 올려요. 딸기는 몇 개일까?',{t:'count',id:'strawberry',n:{5:4,10:7},unit:'개'}]},
  {a:[B(22,76,{s:32}),{id:'cake',k:'cake',x:56,y:62,s:40,in:'drop'},{id:'rabbit',x:84,y:66,s:24}],
   s:['짜잔! 생일 케이크!','다 같이 노래해요. 생일 축하합니다!',{t:'talk',w:'생일 축하해',k:'cake'},{t:'act',k:'rabbit',fx:'jump'}]}],
 end:'생일 축하해요! 정말 잘 셌어요!'},

/* 6. 영어 나라 여행 — Find it! */
'en-find':{name:'바다 친구 찾기',ic:'fish',bg:'sea',music:'game',lang:'en',
 pages:[
  {a:[B(50,62,{in:'left',s:50})],s:['Hi! I\'m Doldol the dolphin. This is the English Sea!','Listen carefully, and find my friends!']},
  {a:[B(20,74,{s:32}),{id:'boat',x:70,y:56,s:32,in:'right'}],
   s:['Where is the car?',{t:'pick',opts:['car','bike','train'],ans:'car',lang:'en'},{t:'talk',w:'car',lang:'en'}]},
  {a:[B(20,74,{s:32}),{id:'monkey',x:70,y:58,s:30,in:'right'}],
   s:['Find the dog!',{t:'pick',opts:['cat','dog','pig'],ans:'dog',lang:'en'},{t:'talk',w:'dog',lang:'en'}]},
  {a:[B(20,74,{s:32}),{id:'fish',x:70,y:58,s:24,in:'right'}],
   s:['Find the fish! Where is the fish?',{t:'pick',opts:['duck','fish','frog'],ans:'fish',lang:'en'},{t:'talk',w:'fish',lang:'en'}]},
  {a:[B(20,74,{s:32})],
   s:['Find the apple!',{t:'pick',opts:['banana','milk','apple'],ans:'apple',lang:'en'},{t:'talk',w:'apple',lang:'en'}]},
  {a:[B(20,74,{s:32}),{id:'whale',x:68,y:52,s:40,in:'right'}],
   s:['Splash! Sea friends came to play.','Find the octopus!',{t:'pick',opts:['crab','octopus','turtle'],ans:'octopus',lang:'en'},{t:'talk',w:'octopus',lang:'en'}]},
  {a:[B(50,66,{s:46}),{id:'whale',x:22,y:42,s:24,in:'drop'},{id:'octopus',x:50,y:38,s:20,in:'drop'},{id:'crab',x:78,y:42,s:20,in:'drop'}],s:['Great job!','You found all the sea friends!',{t:'act',k:'*',fx:'jump'}]}],
 end:'Hooray! You did it!'},

/* 7. 영어 농장 그림책 */
'book-farm':{name:'섬 농장',ic:'cow',bg:'farm',music:'book',lang:'en',
 pages:[
  {a:[B(50,70,{in:'left',s:48})],s:['Doldol came to a farm on an island! Let\'s meet the farm animals.']},
  {a:[B(18,78,{s:30}),{id:'cow',x:62,y:60,s:44,in:'right'}],s:['Moo! This is a cow!',{t:'talk',w:'cow',lang:'en',k:'cow'}]},
  {a:[B(18,78,{s:30})],s:['Oink oink! This is a pig!','Can you find the pig?',{t:'pick',opts:['chicken','pig','cow'],ans:'pig',lang:'en'},{t:'talk',w:'pig',lang:'en'}]},
  {a:[B(18,78,{s:30}),{id:'chicken',x:60,y:58,s:36,in:'drop'},{id:'egg',k:'e',x:76,y:70,s:12}],
   s:['Cluck cluck! This is a chicken.','Oh, an egg! Tap it!',{t:'tap',k:'e',reveal:'chick',line:'Peep peep! A baby chick!'},{t:'talk',w:'chicken',lang:'en',k:'chicken'}]},
  {a:[B(18,78,{s:30}),{id:'horse',x:62,y:58,s:46,in:'right'}],s:['Neigh! This is a horse!',{t:'talk',w:'horse',lang:'en',k:'horse'}]},
  {a:[B(18,78,{s:30})],s:['Woof woof!','Where is the dog?',{t:'pick',opts:['cat','horse','dog'],ans:'dog',lang:'en'},{t:'talk',w:'dog',lang:'en'}]},
  {bg:'night',a:[B(50,70,{s:48})],s:['Bye bye, farm!','Bye bye, friends!']}],
 end:'The farm story is over. Was it fun?'},

/* 8. 영어 정류장 — Who is in? */
'en-ride':{name:'바닷가 정류장',ic:'bus',bg:'road',music:'game',lang:'en',
 pages:[
  {a:[B(50,62,{in:'left',s:48})],s:['This is the bus stop by the sea.','Knock on the window, and a friend will say hello!']},
  {a:[{id:'bus',k:'v',x:52,y:66,s:60,in:'right'},{id:'window',k:'c',x:42,y:50,s:20,in:'right'}],
   s:[['en','Who is in the bus? Knock knock!'],{t:'tap',k:'c',reveal:'lion',line:[['en','It is a lion! Roar!']]},{t:'talk',w:'lion',lang:'en',k:'c'}]},
  {a:[{id:'truck',k:'v',x:52,y:66,s:60,in:'right'},{id:'window',k:'c',x:40,y:52,s:20,in:'right'}],
   s:[['en','Who is in the truck? Knock knock!'],{t:'tap',k:'c',reveal:'pig',line:[['en','It is a pig! Oink oink!']]},{t:'talk',w:'pig',lang:'en',k:'c'}]},
  {a:[{id:'car',k:'v',x:52,y:66,s:56,in:'right'},{id:'window',k:'c',x:44,y:54,s:20,in:'right'}],
   s:[['en','Who is in the car? Knock knock!'],{t:'tap',k:'c',reveal:'duck',line:[['en','It is a duck! Quack quack!']]},{t:'talk',w:'duck',lang:'en',k:'c'}]},
  {a:[{id:'train',k:'v',x:52,y:66,s:62,in:'right'},{id:'window',k:'c',x:44,y:52,s:20,in:'right'}],
   s:[['en','Who is in the train? Knock knock!'],{t:'tap',k:'c',reveal:'elephant',line:[['en','It is an elephant!']]},{t:'talk',w:'elephant',lang:'en',k:'c'}]},
  {a:[B(50,64,{s:50}),{id:'lion',x:20,y:40,s:18,in:'drop'},{id:'pig',x:40,y:36,s:18,in:'drop'},{id:'duck',x:60,y:36,s:18,in:'drop'},{id:'elephant',x:80,y:40,s:18,in:'drop'}],
   s:['Everyone is here! Hooray!',{t:'act',k:'*',fx:'jump'}]}],
 end:'Everyone is here!'},

/* 9. 우주 여행 — fly 세 번이면 부스터 발사! */
'rocket':{name:'우주 여행',ic:'rocket',bg:'space',music:'space',lang:'en',
 pages:[
  {a:[B(30,74,{in:'left',s:38}),{id:'rocket',k:'r',x:66,y:64,s:40}],s:['Doldol wants to go to space!','Shout three times, and the boosters turn on, one by one!']},
  {a:[{id:'rocket',k:'r',x:50,y:66,s:44},{id:'moon',k:'m',x:78,y:16,s:22}],
   s:['Let\'s fly to the moon! Say it loud!',{t:'talk',w:'fly',lang:'en',times:3,k:'r',fx:'boost'},{t:'act',k:'r',fx:'launch'},'We are on the moon!']},
  {a:[{id:'rocket',k:'r',x:50,y:66,s:44},{id:'saturn',k:'m',x:22,y:18,s:26}],
   s:['Now, let\'s go to Saturn!',{t:'talk',w:'go',lang:'en',times:3,k:'r',fx:'boost'},{t:'act',k:'r',fx:'launch'},'We are on Saturn! Look at the rings!']},
  {a:[{id:'rocket',k:'r',x:50,y:66,s:44},{id:'star',k:'m',x:76,y:16,s:20}],
   s:['Let\'s go to the twinkly stars! Up, up!',{t:'talk',w:'up',lang:'en',times:3,k:'r',fx:'boost'},{t:'act',k:'r',fx:'launch'},'We are in star land!']},
  {a:[{id:'rocket',k:'r',x:50,y:62,s:44,in:'drop'},{id:'earth',x:50,y:22,s:30}],s:['Now let\'s go home, back to Earth!']}],
 end:'Space trip done! You are a super astronaut!'}
,

/* 10. 별 줍기 — 로봇 삐삐와 별 세기 */
'num-stars':{name:'별 줍기',ic:'star',bg:'space',music:'space',lang:'ko',
 pages:[
  {a:[B(50,66,{in:'drop',s:44})],s:['삐빅! 나는 로봇 삐삐야.','우주에 반짝반짝 별이 떨어졌어. 같이 주워 볼까?']},
  {a:[B(18,80,{s:28})],s:['별이 몇 개일까? 하나씩 눌러 봐!',{t:'count',id:'star',n:{5:2,10:4},unit:'개'}]},
  {a:[B(18,80,{s:28})],s:['또 있어! 이번엔 몇 개일까?',{t:'count',id:'star',n:{5:3,10:6},unit:'개'}]},
  {a:[B(18,78,{s:28}),{id:'moon',x:50,y:40,s:24},{id:'moon',k:'m2',x:76,y:46,s:24}],
   s:['달님이 몇 개 있지? 숫자를 골라 봐!',{t:'pick',opts:['n1','n2','n3'],ans:'n2'},{t:'talk',w:'둘',k:'m2'}]},
  {a:[B(18,78,{s:28}),{id:'planet',x:34,y:42,s:20},{id:'planet',k:'p2',x:58,y:36,s:20},{id:'planet',k:'p3',x:80,y:46,s:20}],
   s:['빙글빙글 행성은 몇 개?',{t:'pick',opts:['n2','n3','n4'],ans:'n3'},{t:'talk',w:'셋',k:'p3'}]},
  {a:[B(50,70,{s:44}),{id:'star',x:20,y:30,s:14,in:'drop'},{id:'star',k:'s2',x:50,y:24,s:14,in:'drop'},{id:'star',k:'s3',x:80,y:30,s:14,in:'drop'}],
   s:['별을 다 주웠어요! 삐빅, 고마워!',{t:'act',k:'*',fx:'jump'}]}],
 end:'별 줍기 성공! 정말 잘 셌어요!'},

/* 11. 비행접시 손님 — 외계인 친구 세기 */
'num-ufo':{name:'비행접시 손님',ic:'ufo',bg:'space',music:'space',lang:'ko',
 pages:[
  {a:[B(26,74,{s:36}),{id:'ufo',k:'u',x:66,y:30,s:40,in:'right'}],s:['어? 저기 비행접시가 왔어요!','누가 타고 왔을까? 비행접시를 눌러 봐!',{t:'tap',k:'u',line:'삐리삐리! 외계인 친구들이야!'}]},
  {a:[B(18,80,{s:28}),{id:'ufo',k:'u',x:50,y:20,s:30}],s:['외계인 친구는 몇 명일까? 하나씩 눌러 봐!',{t:'count',id:'alien',n:{5:3,10:5},unit:'명',row:52}]},
  {a:[B(18,80,{s:28}),{id:'alien',k:'al',x:62,y:40,s:36,in:'pop'}],
   s:['외계인 친구가 손을 흔들어요. 잘 봐!',{t:'act',k:'al',fx:'wave'},{t:'act',k:'al',fx:'wave'},'몇 번 흔들었을까? 숫자를 골라 봐!',{t:'pick',opts:['n1','n2','n3'],ans:'n2'},{t:'talk',w:'둘',k:'al'}]},
  {a:[B(18,80,{s:28}),{id:'apple',x:36,y:46,s:18},{id:'apple',k:'a2',x:56,y:46,s:18},{id:'apple',k:'a3',x:76,y:46,s:18},{id:'apple',k:'a4',x:56,y:30,s:18}],
   s:['외계인 친구들이 배고프대요. 사과는 몇 개?',{t:'pick',opts:['n3','n4','n5'],ans:'n4'},{t:'talk',w:'넷',k:'a4'}]},
  {a:[B(30,74,{s:36}),{id:'ufo',k:'u',x:66,y:34,s:40}],s:['냠냠, 고마워! 외계인 친구들이 집으로 가요.','셋, 둘, 하나! 안녕!',{t:'act',k:'u',fx:'launch'}]}],
 end:'외계인 친구들과 정말 잘 셌어요!'}
};
