/* =====================================================================
   art.js — 그림 전용 파일 (빵빵이, 배경 장면, 동물·탈것·물건 그림)
   스타일 v2: "Soft Clay" (진한 외곽선 없음, 얇은 같은색 테두리, 위에서 비추는 부드러운 그라데이션 #av, 작은 하이라이트).
   자세한 가이드: /mnt/project-files/edu-site/art2/STYLE.md (v1: art/STYLE.md)

   약속 (engine이 쓰는 것):
     ART.bus(cls)    → 빵빵이 SVG (viewBox 0 0 164 128). 클래스 .bus .mouth .mouth-o .eyes .iris .brows .wheel
                       입·눈 기준점은 transform-box:fill-box; transform-origin:center (아래 주입 CSS).
     ART.host(id)    → 세계별 진행자 SVG (viewBox 0 0 164 128, class "bus host host-<id>"): 'bus' 빵빵이, 'dolphin' 돌돌이, 'robot' 삐삐.
                       모두 .eyes .iris .brows .mouth .mouth-o 가 있고, 기준점은 CSS transform-box:fill-box 로 각 부분의 가운데예요.
     ART.scene(name) → 배경 SVG 속 내용 (viewBox 0 0 400 800). 그린 것: day town night space party book zoo farm sea menu (road는 town과 같은 그림)
                       menu: 위 우주 / 가운데 마을 / 아래 바다, 표지판이 세 곳을 가리켜요.
     ART.pic(id)     → 그림 SVG 문자열 (class="art", viewBox 0 0 100 100, 정사각형) 또는 null.
     ART.ids         → 그림 id 목록 (id: 대체 이모지)
     ART.rocket, ART.flame(n 0~3), ART.curtain, ART.ground → 로켓 게임·창문 가림막용 큰 그림

   그림 안에서 쓰는 CSS 클래스: .bus(와 속 클래스) .art .cl(구름 흐름) .tw(별 반짝) .rk .flame .curt
   이 파일이 처음 실행될 때 #av/#glass 그라데이션 <defs>와 위 클래스용 <style>을 문서에 넣어요.
   ===================================================================== */

(function(){try{const d=document.createElement('div');d.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><linearGradient id="av" x1=".2" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#3a1e4a" stop-opacity="0"/><stop offset="1" stop-color="#3a1e4a" stop-opacity=".16"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#e9f8ff"/><stop offset="1" stop-color="#a9dcf7"/></linearGradient>
<linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>`;
 const put=()=>{document.body.prepend(d.firstChild);const st=document.createElement('style');st.textContent='.bus{width:100%;height:auto;display:block;overflow:visible}.bus .mouth-o{display:none}\n.talk .bus .mouth{display:none}.talk .bus .mouth-o{display:block;animation:artchat .22s infinite alternate;transform-box:fill-box;transform-origin:center}\n@keyframes artchat{to{transform:scaleY(.35)}}\n.bus .eyes{animation:artblink 4s infinite;transform-box:fill-box;transform-origin:center}@keyframes artblink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}\n.bus .iris{animation:artlook 6s ease-in-out infinite}@keyframes artlook{0%,40%,100%{transform:none}50%,80%{transform:translateX(-3px)}}\n.talk .bus .brows{animation:artbrow .5s infinite alternate}@keyframes artbrow{to{transform:translateY(-2px)}}\n.art{width:100%;height:auto;display:block;overflow:visible}.art .mouth-o{display:none}\n.cl{animation:artdrift 30s linear infinite}@keyframes artdrift{from{transform:translateX(-120px)}to{transform:translateX(460px)}}\n.tw{animation:arttw 2s ease-in-out infinite alternate}@keyframes arttw{to{opacity:.2}}\n\n.host .fin{animation:artfin 1.6s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:0% 100%}@keyframes artfin{to{transform:rotate(-10deg)}}\n.host .ant{animation:artant 1.2s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 100%}@keyframes artant{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}\n.host .led{animation:arttw 1s ease-in-out infinite alternate}\n@media (prefers-reduced-motion:reduce){.bus *,.host *,.cl,.tw,.flame{animation:none!important}}';document.head.appendChild(st)};
 document.body?put():document.addEventListener('DOMContentLoaded',put)}catch(e){}})();
window.ART=(()=>{
const ids={
 // 탈것
 bus:'🚌',car:'🚗',taxi:'🚕','police-car':'🚓','fire-truck':'🚒',ambulance:'🚑',truck:'🚚',train:'🚂',plane:'✈️',boat:'⛵',bike:'🚲',helicopter:'🚁',rocket:'🚀',
 // 동물
 dog:'🐶',cat:'🐱',rabbit:'🐰',bear:'🐻',lion:'🦁',tiger:'🐯',elephant:'🐘',giraffe:'🦒',monkey:'🐵',penguin:'🐧',pig:'🐷',cow:'🐮',horse:'🐴',chicken:'🐔',chick:'🐥',duck:'🦆',frog:'🐸',fish:'🐟',owl:'🦉',
 // 물건·음식
 ball:'⚽',apple:'🍎',banana:'🍌',strawberry:'🍓',carrot:'🥕',milk:'🥛',cake:'🎂',balloon:'🎈',gift:'🎁',candle:'🕯️',egg:'🥚',star:'⭐',moon:'🌙',saturn:'🪐',earth:'🌍',sun:'☀️',flower:'🌸',water:'💦',
 // 가림막·소품 (눌러서 열면 누가 나와요)
 door:'🚪',bush:'🌳',window:'🪟',box:'📦',house:'🏡',flame:'🔥',
 // 바다·우주 친구들 (v2)
 dolphin:'🐬',robot:'🤖',alien:'👽',ufo:'🛸',whale:'🐳',crab:'🦀',octopus:'🐙',turtle:'🐢',planet:'🪐'
};

// id → 이 그림 세트가 쓰는 이모지 키
const KEY={bus:'🚌',car:'🚗',taxi:'🚕','police-car':'🚓','fire-truck':'🚒',ambulance:'🚑',truck:'🚚',train:'🚂',plane:'✈',boat:'⛵',bike:'🚲',helicopter:'🚁',rocket:'🚀',
 dog:'🐶',cat:'🐱',rabbit:'🐰',bear:'🐻',lion:'🦁',tiger:'🐯',elephant:'🐘',giraffe:'🦒',monkey:'🐵',penguin:'🐧',pig:'🐷',cow:'🐮',horse:'🐴',chicken:'🐔',chick:'🐥',duck:'🦆',frog:'🐸',fish:'🐟',owl:'🦉',
 ball:'⚽',apple:'🍎',banana:'🍌',strawberry:'🍓',carrot:'🥕',milk:'🥛',cake:'🎂',balloon:'🎈',gift:'🎁',candle:'🕯',egg:'🥚',star:'⭐',moon:'🌙',saturn:'🪐',earth:'🌍',sun:'☀',flower:'🌸',water:'💦',
 door:'🚪',bush:'🌳',window:'🪟',box:'📦',house:'🏡',flame:'🔥',grapes:'🍇',lock:'🔒'};
/* v2 "Soft Clay": no heavy ink outline. Each shape gets a thin translucent edge (reads as a darker tone of its own colour),
   a soft top-light / bottom-shade gradient (#av), and small, faint highlights. Ink (#2e2340) only for eyes and mouths. */
const OL='#2e2340';
const EDGE='#2a1838';
const F=(el,c)=>`<${el} fill="${c}"/>`;
const VO=(el,w=3)=>`<${el} fill="url(#av)" stroke="${EDGE}" stroke-opacity=".14" stroke-width="${(w*.55).toFixed(2)}" stroke-linejoin="round"/>`;
const V=(el,c,w=3)=>F(el,c)+VO(el,w);
const L=(d,w=3,c=OL)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${c===OL?(w*.82).toFixed(2):w}" stroke-linecap="round" stroke-linejoin="round"${c===OL?' stroke-opacity=".9"':''}/>`;
const LL=(d,c,w=4)=>L(d,w+1.4,'rgba(42,24,56,.22)')+L(d,w,c);
const HL=(x,y,rx,ry,r=-30)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".32" transform="rotate(${r} ${x} ${y})"/>`;
const EY=(x,y,s=1)=>`<ellipse cx="${x}" cy="${y}" rx="${4*s}" ry="${5*s}" fill="${OL}"/><circle cx="${x+1.3*s}" cy="${y-1.7*s}" r="${1.6*s}" fill="#fff"/>`;
const CK=(x,y,s=1)=>`<ellipse cx="${x}" cy="${y}" rx="${4.6*s}" ry="${3*s}" fill="#ff7d9c" opacity=".38"/>`;
const SM=(x,y,w=6,t=2.6)=>L(`M${x-w} ${y}Q${x} ${y+w*.9} ${x+w} ${y}`,t);
const MI=s=>`<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
const GR=(x=50,w=30,y=93)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="3.6" fill="#3a2a5a" opacity=".10"/>`;
const WH=(x,y,r=9.5,hub='#eceaf6')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#3d3852"/><circle cx="${x}" cy="${y}" r="${r*.52}" fill="${hub}"/><circle cx="${x}" cy="${y}" r="${r*.18}" fill="#3d3852" opacity=".25"/>`;
const GL='url(#glass)';
const BUMP=(cx,cy,r,n,k=1,lg=0)=>{let d='';const c=(r*Math.sin(Math.PI/n)*k).toFixed(1);
  for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI/2,x=(cx+r*Math.cos(a)).toFixed(1),y=(cy+r*Math.sin(a)).toFixed(1);d+=i?`A${c} ${c} 0 ${lg} 1 ${x} ${y}`:`M${x} ${y}`}return d+'Z'};
const STAR=(cx,cy,ro,ri,n=5)=>{let d='';for(let i=0;i<n*2;i++){const r=i%2?ri:ro,a=i/n*Math.PI-Math.PI/2;d+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1)}return d+'Z'};
const FACE=(x,y,s=1)=>EY(x-7*s,y,.8*s)+EY(x+7*s,y,.8*s)+SM(x,y+7*s,4*s,2.4)+CK(x-12*s,y+5*s,.7*s)+CK(x+12*s,y+5*s,.7*s);

const carBody='M8 70C8 59 14 55 24 53L32 37C34 33 38 31 44 31H63C69 31 73 34 76 39L84 53C92 55 94 61 94 70C94 76 91 79 86 79H15C10 79 8 76 8 70Z';
const carCab='M24 53L32 37C34 33 38 31 44 31H63C69 31 73 34 76 39L84 53Z';
const carWin=`${V('path d="M35 51L40 39C41 37 43 36 45 36H53V51Z"',GL,2.5)}${V('path d="M58 36H63C66 36 69 37 70 39L76 51H58Z"',GL,2.5)}`;
const car=(c,extra='',cab='')=>GR(50,42,90)+V(`path d="${carBody}"`,c)+cab+carWin+extra+
  L('M56 54V72',2.4,'rgba(59,35,64,.35)')+F('rect x="47" y="57" width="6" height="2.6" rx="1.3"','rgba(59,35,64,.45)')+
  V('circle cx="89" cy="62" r="3.6"','#fff1a8',2.2)+EY(63,44,.55)+EY(70.5,44,.55)+SM(85,70,3,2.2)+CK(78,66,.55)+HL(40,40,6,2,-10)+WH(28,79,10)+WH(73,79,10);

const ARTB={
/* ---------- animals ---------- */
'🐶':GR()+V('ellipse cx="50" cy="53" rx="31" ry="29"','#f6c68a')+F('ellipse cx="63" cy="48" rx="10" ry="11"','#e7a868')+
  V('path d="M27 30C13 29 7 48 11 63C14 72 25 71 28 61C30 51 33 41 27 30Z"','#a9673e')+MI(V('path d="M27 30C13 29 7 48 11 63C14 72 25 71 28 61C30 51 33 41 27 30Z"','#a9673e'))+
  V('ellipse cx="50" cy="67" rx="15" ry="11"','#fff4e2')+EY(38,52)+EY(62,52)+F('ellipse cx="50" cy="61" rx="5.6" ry="4"',OL)+F('circle cx="48.5" cy="59.6" r="1.4"','#fff')+
  V('path d="M46.5 70Q46.5 78 50 78Q53.5 78 53.5 70Z"','#ff7a93',2.2)+L('M43 67Q46.5 71 50 67Q53.5 71 57 67',2.4)+CK(29,63)+CK(71,63)+HL(40,34,7,3.6),
'🐱':GR()+V('path d="M21 42L23 11L45 28Z"','#ffae57')+F('path d="M26 35L27 19L38 28Z"','#ff9db5')+MI(V('path d="M21 42L23 11L45 28Z"','#ffae57')+F('path d="M26 35L27 19L38 28Z"','#ff9db5'))+
  V('ellipse cx="50" cy="56" rx="32" ry="27"','#ffae57')+L('M50 31V38M42 32L44 37.5M58 32L56 37.5',3,'#e5772a')+
  F('ellipse cx="44" cy="67" rx="8" ry="6"','#fff4e2')+F('ellipse cx="56" cy="67" rx="8" ry="6"','#fff4e2')+EY(38,54)+EY(62,54)+
  F('path d="M46.5 61.5H53.5L50 65.5Z"','#ff6f8e')+L('M44 68.5Q47 71.5 50 68Q53 71.5 56 68.5',2.2)+L('M29 62L15 59M29 67L16 70',2)+MI(L('M29 62L15 59M29 67L16 70',2))+CK(30,64,.8)+CK(70,64,.8)+HL(38,38,7,3.5),
'🐰':GR()+V('path d="M31 42C20 27 22 6 32 5C42 4 45 23 42 42Z"','#fff8f3')+F('path d="M33.5 36C27.5 25 28.5 12 33 12C38 12 39 25 38 36Z"','#ffb3c8')+
  MI(V('path d="M31 42C20 27 22 6 32 5C42 4 45 23 42 42Z"','#fff8f3')+F('path d="M33.5 36C27.5 25 28.5 12 33 12C38 12 39 25 38 36Z"','#ffb3c8'))+
  V('ellipse cx="50" cy="61" rx="30" ry="27"','#fff8f3')+EY(39,58)+EY(61,58)+F('ellipse cx="50" cy="66" rx="3.8" ry="2.7"','#ff6f8e')+
  V('rect x="46.5" y="71" width="7" height="6.5" rx="1.6"','#fff',2)+L('M45 70Q47.5 73 50 69.5Q52.5 73 55 70',2.2)+CK(31,69)+CK(69,69)+HL(38,44,7,3.5),
'🐻':GR()+V('circle cx="25" cy="30" r="12"','#c27c48')+F('circle cx="25" cy="30" r="6"','#f0c59a')+MI(V('circle cx="25" cy="30" r="12"','#c27c48')+F('circle cx="25" cy="30" r="6"','#f0c59a'))+
  V('ellipse cx="50" cy="55" rx="32" ry="29"','#c27c48')+V('ellipse cx="50" cy="67" rx="14" ry="11"','#f0c59a')+EY(37,52)+EY(63,52)+
  F('ellipse cx="50" cy="62" rx="5.6" ry="4"',OL)+F('circle cx="48.5" cy="60.6" r="1.4"','#fff')+L('M44 69Q47 72.5 50 68.5Q53 72.5 56 69',2.4)+CK(28,64)+CK(72,64)+HL(38,36,8,3.6),
'🦁':GR()+V(`path d="${BUMP(50,52,34,12)}"`,'#e8742a')+V('circle cx="29" cy="32" r="8"','#ffc655')+MI(V('circle cx="29" cy="32" r="8"','#ffc655'))+
  V('ellipse cx="50" cy="56" rx="24" ry="22"','#ffc655')+F('ellipse cx="44.5" cy="66" rx="7" ry="5.5"','#fff0c8')+F('ellipse cx="55.5" cy="66" rx="7" ry="5.5"','#fff0c8')+
  EY(41,52)+EY(59,52)+F('path d="M45.5 60H54.5L50 64.5Z"',OL)+L('M45 68Q47.5 71 50 67.5Q52.5 71 55 68',2.2)+CK(33,62,.8)+CK(67,62,.8)+HL(40,40,6,3),
'🐯':GR()+V('circle cx="25" cy="31" r="10"','#ff9a3c')+F('circle cx="25" cy="31" r="5"','#fff4e2')+MI(V('circle cx="25" cy="31" r="10"','#ff9a3c')+F('circle cx="25" cy="31" r="5"','#fff4e2'))+
  V('ellipse cx="50" cy="56" rx="32" ry="28"','#ff9a3c')+F('path d="M43 29L50 40L57 29Z"',OL)+F('path d="M18.5 49L31 53L19 57Z"',OL)+F('path d="M20 62L31 63L23 68Z"',OL)+MI(F('path d="M18.5 49L31 53L19 57Z"',OL)+F('path d="M20 62L31 63L23 68Z"',OL))+
  V('ellipse cx="50" cy="67" rx="15" ry="10.5"','#fff4e2')+EY(38,52)+EY(62,52)+F('ellipse cx="50" cy="62" rx="5" ry="3.6"','#ff6f8e')+L('M44 68.5Q47 72 50 68Q53 72 56 68.5',2.3)+CK(30,63,.8)+CK(70,63,.8),
'🐷':GR()+V('path d="M24 37L21 13L43 26Z"','#ff9fba')+MI(V('path d="M24 37L21 13L43 26Z"','#ff9fba'))+V('ellipse cx="50" cy="56" rx="32" ry="28"','#ffb5c9')+
  V('ellipse cx="50" cy="64" rx="13" ry="9.5"','#ff8fae')+F('ellipse cx="45.5" cy="64" rx="2.2" ry="3.2"','#a8476a')+F('ellipse cx="54.5" cy="64" rx="2.2" ry="3.2"','#a8476a')+
  EY(37,50)+EY(63,50)+SM(50,76,5,2.4)+CK(27,63)+CK(73,63)+HL(38,37,8,3.6),
'🐵':GR()+V('circle cx="20" cy="54" r="10"','#a8673e')+F('circle cx="20" cy="54" r="5.5"','#f6cfa6')+MI(V('circle cx="20" cy="54" r="10"','#a8673e')+F('circle cx="20" cy="54" r="5.5"','#f6cfa6'))+
  V('ellipse cx="50" cy="52" rx="30" ry="29"','#a8673e')+V('path d="M50 41C41 31 23 36 25 54C27 70 39 79 50 79C61 79 73 70 75 54C77 36 59 31 50 41Z"','#f6cfa6',2.6)+
  EY(41,51)+EY(59,51)+F('circle cx="47.5" cy="62" r="1.4"',OL)+F('circle cx="52.5" cy="62" r="1.4"',OL)+L('M41 67Q50 76 59 67',2.6)+CK(33,64,.7)+CK(67,64,.7)+L('M46 24Q50 18 55 22',3,'#a8673e')+HL(36,32,7,3.4),
'🐘':GR()+V('path d="M31 34C10 20 2 48 8 62C12 72 27 72 35 63Z"','#93abe3')+F('path d="M28 40C16 33 11 50 14 58C17 64 25 64 30 59Z"','#f8b6c8')+MI(V('path d="M31 34C10 20 2 48 8 62C12 72 27 72 35 63Z"','#93abe3')+F('path d="M28 40C16 33 11 50 14 58C17 64 25 64 30 59Z"','#f8b6c8'))+
  V('path d="M43 56C42 72 44 84 54 86C62 87 67 80 63 75C59 79 55 78 55 71C55 65 56 61 57 56Z"','#a9bfee')+V('ellipse cx="50" cy="47" rx="24" ry="25"','#a9bfee')+
  L('M45 66Q49 67 54 66M45 73Q49 74 54 73',1.8,'rgba(59,35,64,.35)')+EY(41,45,.9)+EY(59,45,.9)+CK(35,55)+CK(65,55)+HL(42,31,7,3.4),
'🦒':GR(50,22)+L('M42 23L40 10M58 23L60 10',3.6)+V('circle cx="40" cy="9" r="4.5"','#c9762e',2.4)+V('circle cx="60" cy="9" r="4.5"','#c9762e',2.4)+
  V('path d="M38 56L34 86Q50 95 66 86L62 56Z"','#ffc94d')+F('ellipse cx="45" cy="68" rx="5" ry="4"','#e0892f')+F('ellipse cx="56" cy="78" rx="5.5" ry="4.2"','#e0892f')+F('ellipse cx="43" cy="84" rx="3.6" ry="2.8"','#e0892f')+
  V('path d="M31 31Q15 23 18 34Q24 39 33 36Z"','#ffc94d')+MI(V('path d="M31 31Q15 23 18 34Q24 39 33 36Z"','#ffc94d'))+
  V('ellipse cx="50" cy="38" rx="20" ry="18"','#ffc94d')+F('ellipse cx="38" cy="29" rx="3.2" ry="2.6"','#e0892f')+F('ellipse cx="62" cy="28" rx="2.6" ry="2.2"','#e0892f')+
  V('ellipse cx="50" cy="50" rx="15" ry="10.5"','#ffe3a0',2.6)+F('circle cx="45" cy="49" r="1.6"',OL)+F('circle cx="55" cy="49" r="1.6"',OL)+L('M45 55Q50 58 55 55',2.2)+
  EY(42,35,.85)+EY(58,35,.85)+CK(33,44,.7)+CK(67,44,.7),
'🐟':V('path d="M25 50L8 33Q3 50 8 67Z"','#ff8a3d')+V('path d="M44 32Q52 13 65 31Z"','#ff8a3d')+
  V('path d="M19 50C29 26 62 21 83 42Q89 50 83 58C62 79 29 74 19 50Z"','#4fb8ff')+F('path d="M24 54C40 70 64 72 82 57Q70 66 50 66Q32 64 24 54Z"','#bfe6ff')+
  L('M42 32Q37 50 42 69',4,'rgba(255,255,255,.55)')+L('M53 29Q48 50 53 71',4,'rgba(255,255,255,.55)')+EY(68,45,.9)+L('M74 55.5Q78 58 81 54.5',2.3)+CK(64,55,.6)+
  `<circle cx="88" cy="27" r="3.4" fill="#e6f6ff" stroke="${EDGE}" stroke-opacity=".16" stroke-width="2"/><circle cx="93" cy="16" r="2.2" fill="#e6f6ff" stroke="${EDGE}" stroke-opacity=".16" stroke-width="1.8"/>`+HL(46,38,7,3,-15),
'🦆':GR(50,32)+L('M40 86V93M35 94H45M58 86V93M53 94H63',3,'#ff9a2e')+V('path d="M9 49Q20 54 27 56C40 52 74 52 80 66C84 80 64 88 46 88C28 88 16 80 14 68Q12 60 9 49Z"','#fff')+
  V('circle cx="64" cy="37" r="16"','#fff')+V('path d="M77 36Q92 33 94 40Q90 47 77 45Z"','#ff9a2e')+V('path d="M31 62Q46 55 58 64Q50 78 34 74Z"','#eef1fb',2.6)+
  EY(68,33,.75)+CK(66,44,.6)+HL(57,28,5,2.6),
'🐥':GR(50,26)+L('M42 84V91M37.5 93.5L42 89.5L46.5 93.5M58 84V91M53.5 93.5L58 89.5L62.5 93.5',3,'#ff9a2e')+V('path d="M46 29Q43 15 53 17Q49 22 55 27Z"','#ffd93d',2.4)+
  V('ellipse cx="50" cy="56" rx="30" ry="30"','#ffd93d')+V('path d="M21 55Q11 64 22 71Q27 66 27 58Z"','#ffc21a',2.6)+MI(V('path d="M21 55Q11 64 22 71Q27 66 27 58Z"','#ffc21a',2.6))+
  EY(40,50)+EY(60,50)+V('path d="M44 58H56L50 66Z"','#ff8a2e',2.4)+CK(32,60)+CK(68,60)+HL(38,37,8,4),
'🐸':GR(50,34)+V('circle cx="31" cy="31" r="13"','#6ccb5f')+MI(V('circle cx="31" cy="31" r="13"','#6ccb5f'))+V('ellipse cx="50" cy="58" rx="37" ry="28"','#6ccb5f')+
  F('circle cx="31" cy="31" r="9"','#fff')+F('circle cx="69" cy="31" r="9"','#fff')+EY(32,32,.9)+EY(68,32,.9)+F('circle cx="46" cy="52" r="1.4"',OL)+F('circle cx="54" cy="52" r="1.4"',OL)+
  L('M30 63Q50 79 70 63',3)+CK(23,60)+CK(77,60)+F('circle cx="26" cy="74" r="3"','#8edb7e')+F('circle cx="73" cy="72" r="2.4"','#8edb7e')+HL(40,44,8,3.4,-10),
'🐮':GR()+V('path d="M31 27Q24 14 30 9Q31 18 39 24Z"','#ffe7b0',2.4)+MI(V('path d="M31 27Q24 14 30 9Q31 18 39 24Z"','#ffe7b0',2.4))+
  V('path d="M24 37Q8 30 6 40Q14 47 27 45Z"','#fff')+F('path d="M21 39Q12 36 11 40Q16 43 24 43Z"','#ffb5c4')+MI(V('path d="M24 37Q8 30 6 40Q14 47 27 45Z"','#fff')+F('path d="M21 39Q12 36 11 40Q16 43 24 43Z"','#ffb5c4'))+
  V('ellipse cx="50" cy="49" rx="27" ry="27"','#fff')+F('path d="M30 34Q38 26 46 32Q48 42 38 46Q28 46 30 34Z"','#4a3550')+F('ellipse cx="65" cy="31" rx="5" ry="4"','#4a3550')+
  V('ellipse cx="50" cy="69" rx="21" ry="13.5"','#ffb5c4')+F('ellipse cx="43" cy="68" rx="2.6" ry="3.6"','#b8506f')+F('ellipse cx="57" cy="68" rx="2.6" ry="3.6"','#b8506f')+
  EY(39.5,46,.9)+EY(61,46,.9)+SM(50,76,4,2.2),
'🐔':GR(50,30)+L('M45 86V94M40 94H50M58 86V94M53 94H63',3,'#ff9a2e')+V('path d="M33 50Q12 40 17 22Q25 34 30 38Q24 20 36 17Q37 32 41 44Z"','#ff8a3d')+
  V('path d="M60 21Q59 10 65 14Q67 5 73 12Q79 9 77 21Z"','#ff4d5e',2.4)+
  V('path d="M24 58C24 45 40 41 52 46L56 30C56 18 77 16 78 30L76 50C82 66 74 84 54 86C36 88 24 76 24 58Z"','#fff')+
  V('path d="M78 29L89 33.5L78 38Z"','#ffb020',2.4)+V('path d="M76 39Q80 48 75 47Q72.5 43 74.5 39Z"','#ff4d5e',2)+V('path d="M35 59Q50 52 61 61Q55 75 38 71Z"','#eef1fb',2.6)+
  EY(68,28,.75)+CK(67,38,.6),
'🐴':GR()+V('path d="M33 26L30 7L45 18Z"','#b9773f')+MI(V('path d="M33 26L30 7L45 18Z"','#b9773f'))+
  V('path d="M29 32C29 17 71 17 71 32L67 70C65 85 35 85 33 70Z"','#b9773f')+V('path d="M38 21Q51 30 46 42Q57 35 59 22Q50 13 38 21Z"','#6e3f26',2.4)+
  F('path d="M48 45L52 45L54.5 60L45.5 60Z"','#fff4e2')+V('ellipse cx="50" cy="71" rx="15.5" ry="11.5"','#f2c9a0')+F('ellipse cx="45" cy="72" rx="2.2" ry="3.2"',OL)+F('ellipse cx="55" cy="72" rx="2.2" ry="3.2"',OL)+
  EY(38,44,.85)+EY(62,44,.85)+L('M45 79Q50 82 55 79',2.2)+CK(32,56,.7)+CK(68,56,.7),
'🐧':GR(50,24)+V('path d="M25 49Q11 63 17 75Q26 69 28 56Z"','#3b4c86')+MI(V('path d="M25 49Q11 63 17 75Q26 69 28 56Z"','#3b4c86'))+
  V('ellipse cx="40" cy="89" rx="8" ry="4"','#ffa62b',2.4)+V('ellipse cx="60" cy="89" rx="8" ry="4"','#ffa62b',2.4)+
  V('path d="M50 11C72 11 80 37 78 60C76 82 64 89 50 89C36 89 24 82 22 60C20 37 28 11 50 11Z"','#3b4c86')+
  F('path d="M50 30C45 22 31 24 31 38C31 44 33 48 33 56C33 76 41 84 50 84C59 84 67 76 67 56C67 48 69 44 69 38C69 24 55 22 50 30Z"','#fff8f0')+
  EY(42,39,.85)+EY(58,39,.85)+V('path d="M44 46H56L50 54Z"','#ffa62b',2.4)+CK(36,49,.7)+CK(64,49,.7)+HL(36,22,7,3),
/* ---------- vehicles ---------- */
'🚗':car('#ff5e5b'),
'🚕':car('#ffb43a',[0,1,2,3,4,5,6].map(i=>F(`rect x="${18+i*8.6}" y="${i%2?60:63}" width="4.3" height="3"`,OL)).join('')+V('rect x="43" y="22" width="16" height="9" rx="3"','#fff',2.4)+F('rect x="46" y="25" width="10" height="3" rx="1.5"','#ffb43a')),
'🚓':car('#3e7bea',V('rect x="40" y="23" width="9" height="8" rx="3"','#ff5e5b',2.4)+V('rect x="49" y="23" width="9" height="8" rx="3"','#4fb8ff',2.4),F(`path d="${carCab}"`,'#fff')),
'🚒':GR(50,42,90)+V('rect x="10" y="27" width="50" height="6" rx="3"','#e9e7f4',2.4)+L('M18 27V33M26 27V33M34 27V33M42 27V33M50 27V33',2)+
  V('path d="M8 43H62V39C62 36 64 34 68 34H80C84 34 87 37 88 41L93 54V74C93 77 91 79 88 79H12C9 79 8 77 8 74Z"','#ff4b4b')+
  V('path d="M67 38.5H79C81 38.5 82.5 40 83.5 42L87.5 54H67Z"',GL,2.5)+F('rect x="9.5" y="60" width="82" height="5"','#fff')+
  V('rect x="14" y="47" width="16" height="10" rx="2.5"','#e33b3b',2.2)+V('rect x="34" y="47" width="16" height="10" rx="2.5"','#e33b3b',2.2)+
  V('rect x="70" y="27" width="9" height="7" rx="3"','#4fb8ff',2.4)+EY(72,46,.55)+EY(79.5,46,.55)+SM(88,70,2.6,2.2)+WH(24,79)+WH(46,79)+WH(77,79),
'🚑':GR(50,42,90)+V('rect x="40" y="22" width="11" height="9" rx="3.5"','#ff4d5e',2.4)+
  V('path d="M8 36C8 32 11 30 15 30H66C70 30 73 32 75 35L86 50C91 52 93 56 93 62V74C93 77 91 79 88 79H12C9 79 8 77 8 74Z"','#fff')+
  V('path d="M67.5 36C69.5 36 70.8 37 71.8 38.5L80.5 50.5H67.5Z"',GL,2.5)+F('rect x="9.5" y="60" width="82" height="5"','#ff4d5e')+
  F('path d="M33 37H42V43H48V52H42V58H33V52H27V43H33Z"','#ff4d5e')+V('circle cx="89" cy="66" r="3.2"','#fff1a8',2)+EY(70,44,.5)+EY(76.5,44,.5)+SM(86,72,2.4,2)+WH(26,79)+WH(73,79),
'🚚':GR(50,42,90)+V('rect x="6" y="28" width="58" height="47" rx="6"','#ff9a3c')+L('M20 34V69M34 34V69M48 34V69',2.4,'rgba(59,35,64,.25)')+
  V('path d="M64 43H80C84 43 86 45 88 49L93 60V74C93 77 91 79 88 79H62V45C62 44 63 43 64 43Z"','#4fb8ff')+V('path d="M67 47H79C81 47 82.5 48.5 83.5 50.5L87 59.5H67Z"',GL,2.5)+
  EY(72,53,.5)+EY(78.5,53,.5)+SM(88,71,2.4,2)+WH(20,79)+WH(46,79)+WH(77,79)+HL(16,34,6,2,0),
'🚌':GR(50,44,90)+V('rect x="22" y="23" width="44" height="8" rx="4"','#38a866',2.4)+V('rect x="6" y="29" width="88" height="49" rx="13"','#4cc37a')+
  F('rect x="7.5" y="62" width="85" height="5"','#ffe066')+V('rect x="12" y="37" width="14" height="17" rx="4"',GL,2.4)+V('rect x="30" y="37" width="14" height="17" rx="4"',GL,2.4)+V('rect x="48" y="37" width="12" height="17" rx="4"',GL,2.4)+
  V('rect x="63" y="37" width="9" height="36" rx="3"','#38a866',2.2)+V('path d="M76 36H84C88 36 90 40 90 44V56H76Z"',GL,2.4)+EY(80,45,.5)+EY(86,45,.5)+SM(85,70,2.4,2)+WH(24,78)+WH(76,78)+HL(18,34,7,2,0),
'🚂':GR(50,42,90)+V('circle cx="72" cy="20" r="6"','#fff',2.4)+V('circle cx="82" cy="12" r="4.4"','#fff',2.2)+V('circle cx="90" cy="6" r="3"','#fff',2)+
  V('path d="M64 43L62 27H76L74 43Z"','#3b4c86')+V('rect x="8" y="27" width="28" height="47" rx="6"','#ff5e5b')+V('rect x="5" y="22" width="34" height="8" rx="4"','#3b4c86',2.6)+
  V('rect x="14" y="35" width="16" height="13" rx="4"',GL,2.4)+V('rect x="34" y="42" width="52" height="31" rx="11"','#4f86f0')+F('rect x="44" y="42.5" width="5" height="30"','#ffd23f')+
  V('path d="M86 64L95 78H86Z"','#ffd23f',2.4)+V('rect x="8" y="71" width="80" height="6" rx="3"','#3b4c86',2.4)+FACE(66,54,.85)+WH(20,80,8)+WH(43,80,9)+WH(67,80,9)+LL('M43 80H67','#e9e7f4',2),
'✈':V('path d="M42 47L55 47L47 33Q45 30.5 43 32Z"','#2f68d8',2.6)+V('path d="M13 52L7 27Q9 22.5 13.5 25L29 48Z"','#ff5e5b')+
  V('path d="M8 55C8 47 20 45 34 45H72C86 45 94 51 94 57C94 63 86 67 72 67H22C12 67 8 63 8 55Z"','#fff')+F('rect x="14" y="60" width="70" height="3" rx="1.5"','#4f86f0')+
  V('path d="M72 47.5C81 47.5 88 50.5 91 55.5H72Z"',GL,2.4)+[36,46,56].map(x=>V(`circle cx="${x}" cy="54" r="3.4"`,GL,2)).join('')+
  V('path d="M40 59L60 59L48 82Q44 84.5 42 80Z"','#4f86f0')+EY(77,52,.45)+EY(83,52,.45)+CK(88,61,.5)+HL(30,48,8,1.6,0),
'⛵':LL('M50 13V67','#9c6a3c',2.4)+V('path d="M50 13L63 17L50 21Z"','#ff5e5b',2.2)+V('path d="M53.5 17Q78 40 81 63H53.5Z"','#fff')+V('path d="M46.5 25Q30 45 23 63H46.5Z"','#ffd23f')+
  V('path d="M13 66H89L79 83C77 86 75 87 72 87H29C26 87 24 86 22 83Z"','#ff5e5b')+F('rect x="18" y="71" width="65" height="3.4"','#fff')+
  V('path d="M6 86Q15 80 25 86T45 86T65 86T85 86Q94 81 95 87Q94 93 86 93H14Q5 93 6 86Z"','#4fb8ff',2.4)+HL(64,40,3,8,10),
'🚲':GR(50,40,90)+[26,74].map(x=>`<circle cx="${x}" cy="68" r="16" fill="#e8f6ff" stroke="#3d3852" stroke-width="8.5"/><circle cx="${x}" cy="68" r="16" fill="none" stroke="#3a3550" stroke-width="5"/>`+L(`M${x} 54V82M${x-14} 68H${x+14}`,1.6,'#9aa0c0')+`<circle cx="${x}" cy="68" r="3.4" fill="#ffd23f" stroke="${EDGE}" stroke-opacity=".16" stroke-width="2"/>`).join('')+
  LL('M26 68L41 46H68L74 68M41 46L50 68L68 46M26 68H50','#ff5e5b',4.4)+LL('M41 46V40M68 46L66 35H75','#3b4c86',3.4)+V('path d="M34 37H48Q48 42 41 42Q34 42 34 37Z"','#3b4c86',2.4)+V('circle cx="50" cy="68" r="4"','#ffd23f',2),
'🚁':V('path d="M31 47L8 42V51L31 57Z"','#ffb43a',2.6)+LL('M8 36V56','#3b4c86',2.4)+V('path d="M30 53C30 39 42 33 58 33C76 33 88 43 88 57C88 67 80 71 70 71H40C34 71 30 63 30 53Z"','#ffb43a')+
  V('path d="M61 38C73 38 81 46 82.5 55H61Z"',GL,2.5)+EY(67,47,.6)+EY(75,47,.6)+CK(80,62,.6)+LL('M50 22V33','#3b4c86',3)+LL('M14 21H86','#3b4c86',3.6)+V('circle cx="50" cy="21" r="4"','#ff5e5b',2.2)+
  LL('M35 84H82M46 71L44 84M68 71L70 84','#3b4c86',3)+HL(42,40,7,3),
'🚀':V('path d="M34 58L19 75L21 85L36 77Z"','#ff5e5b')+MI(V('path d="M34 58L19 75L21 85L36 77Z"','#ff5e5b'))+V('path d="M40 78Q50 101 60 78Z"','#ffb43a',2.4)+F('path d="M45 79Q50 92 55 79Z"','#ffe680')+
  V('path d="M50 7C66 19 70 42 66 78H34C30 42 34 19 50 7Z"','#f4f1fa')+V('path d="M50 7C59 14 63 23 64.6 31H35.4C37 23 41 14 50 7Z"','#ff5e5b')+
  V('circle cx="50" cy="47" r="10"','#4f86f0',2.6)+V('circle cx="50" cy="47" r="6.5"',GL,2)+F('rect x="34.5" y="64" width="31" height="4"','#4f86f0')+HL(41,40,3,9,8),
/* ---------- food & things ---------- */
'🍎':GR(50,26)+V('path d="M50 31C38 20 15 24 15 50C15 72 31 90 44 88C47 87.5 49 86 50 86C51 86 53 87.5 56 88C69 90 85 72 85 50C85 24 62 20 50 31Z"','#ff4d5e')+
  LL('M50 31Q50 21 54 14','#8a5a3a',2.6)+V('path d="M55 22Q65 9 78 16Q70 29 55 22Z"','#5acb6a',2.6)+HL(31,45,5.5,10,15),
'🍌':GR(52,30)+V('path d="M22 30L20 18L29 18L31 28Z"','#9c7a3c',2.4)+V('path d="M20 30C22 63 47 83 82 74C86 73 88 69 85 66C60 70 41 56 33 28C32 23 21 24 20 30Z"','#ffd93d')+
  L('M30 36C36 57 52 66 74 68',2.2,'#e5b21b')+L('M84 67L89 69',3.6)+HL(25,44,2.5,9,-20),
'🍓':GR(50,22)+V('path d="M50 89C29 80 16 60 18 44C20 32 34 28 50 32C66 28 80 32 82 44C84 60 71 80 50 89Z"','#ff4d5e')+
  [[34,46],[50,44],[66,46],[42,57],[58,57],[34,64],[66,64],[50,68],[44,78],[56,78]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="#ffe680"/>`).join('')+
  V('path d="M29 35L35 24L44 30L50 17L56 30L65 24L71 35Q50 43 29 35Z"','#5acb6a',2.6)+LL('M50 21V11','#3e9e55',2.4)+HL(30,50,3,7,10),
'🍇':GR(50,22)+LL('M50 24Q52 14 58 10','#8a5a3a',2.6)+V('path d="M54 18Q66 6 80 14Q70 26 54 18Z"','#5acb6a',2.6)+
  [[38,32],[50,30],[62,32],[32,46],[44,45],[56,45],[68,46],[38,59],[50,59],[62,59],[44,72],[56,72],[50,84]].map(([x,y])=>V(`circle cx="${x}" cy="${y}" r="8.6"`,'#9b6be0',2.4)+`<circle cx="${x-3}" cy="${y-3}" r="2" fill="#fff" opacity=".6"/>`).join(''),
'🥛':GR(50,24)+V('rect x="28" y="36" width="44" height="53" rx="5"','#fff')+V('path d="M28 37L38 20H62L72 37Z"','#4fb8ff')+V('rect x="44" y="11" width="12" height="9" rx="2.5"','#ff5e5b',2.4)+
  F('rect x="29.5" y="56" width="41" height="20"','#bfe6ff')+F('path d="M50 59Q56 67 56 70A6 6 0 0 1 44 70Q44 67 50 59Z"','#fff')+HL(35,48,2.5,7,0),
'⚽':GR(50,30)+F('circle cx="50" cy="52" r="34"','#4fb8ff')+F('path d="M50 18C24 30 22 72 50 86C36 72 36 32 50 18Z"','#ffd23f')+F('path d="M50 18C76 30 78 72 50 86C64 72 64 32 50 18Z"','#ff5e5b')+
  F('path d="M50 18C43 34 43 70 50 86C57 70 57 34 50 18Z"','#fff')+VO('circle cx="50" cy="52" r="34"')+`<circle cx="50" cy="20" r="4" fill="#fff" stroke="${EDGE}" stroke-opacity=".16" stroke-width="2"/>`+HL(34,36,8,4),
'🌸':LL('M50 60Q48 76 51 92','#46b35a',3.4)+V('path d="M50 78Q36 66 28 74Q38 86 50 82Z"','#5acb6a',2.4)+V(`path d="${BUMP(50,44,15,5,1.45,1)}"`,'#ff8fb8')+
  L('M50 38V32M43.5 43L38 41M56.5 43L62 41M46 50L43 55M54 50L57 55',1.8,'#e0578f')+V('circle cx="50" cy="44" r="7.5"','#ffd23f',2.4)+HL(40,32,4,2.4),
'⭐':V(`path d="${STAR(50,52,40,20)}"`,'#ffd23f',3.4)+EY(42,52,.7)+EY(58,52,.7)+SM(50,59,4,2.2)+CK(36,60,.6)+CK(64,60,.6)+HL(38,36,4,2,-40),
'🌟':`<circle cx="50" cy="52" r="44" fill="#fff3a6" opacity=".55"/>`+V(`path d="${STAR(50,52,38,19)}"`,'#ffc93c',3.4)+EY(42,52,.7)+EY(58,52,.7)+SM(50,59,4,2.2)+HL(38,36,4,2,-40),
'✨':V('path d="M42 12Q46 42 76 46Q46 50 42 80Q38 50 8 46Q38 42 42 12Z"','#ffe066',2.6)+V('path d="M76 58Q78 72 92 74Q78 76 76 90Q74 76 60 74Q74 72 76 58Z"','#ffd23f',2.2)+V('path d="M78 10Q79 18 86 19Q79 20 78 28Q77 20 70 19Q77 18 78 10Z"','#fff3a6',2),
'☀':V(`path d="${STAR(50,50,45,33,12)}"`,'#ffb43a',3)+V('circle cx="50" cy="50" r="27"','#ffd93d')+FACE(50,48,1.1)+HL(38,36,6,3),
'🌙':V('path d="M58 10A40 40 0 1 0 90 70A32 32 0 1 1 58 10Z"','#ffe27a',3)+L('M34 52Q38 55.5 42 52',2.6)+CK(32,62,.8)+L('M44 66Q48 69 52 66',2.4)+HL(30,34,4,7,20),
'🎈':V('path d="M46 76L54 76L50 83Z"','#e04452',2.2)+L('M50 83Q43 90 52 98',2.2)+V('path d="M50 11C70 11 81 27 81 42C81 62 62 75 50 77C38 75 19 62 19 42C19 27 30 11 50 11Z"','#ff5e5b')+HL(34,30,6,11,25),
'🎂':GR(50,40)+`<ellipse cx="50" cy="87" rx="40" ry="6.5" fill="#e9e7f4" stroke="${EDGE}" stroke-opacity=".16" stroke-width="3"/>`+V('rect x="15" y="56" width="70" height="30" rx="9"','#ffb5c9')+
  F('path d="M16 63Q22 70 28 63Q34 70 40 63Q46 70 52 63Q58 70 64 63Q70 70 76 63Q82 70 84 63V60H16Z"','#fff')+V('rect x="24" y="37" width="52" height="22" rx="7"','#fff1d6')+
  F('circle cx="36" cy="47" r="2.6"','#ff5e5b')+F('circle cx="50" cy="47" r="2.6"','#4fb8ff')+F('circle cx="64" cy="47" r="2.6"','#5acb6a')+
  [[35,'#4fb8ff'],[50,'#ffd23f'],[65,'#5acb6a']].map(([x,c])=>V(`rect x="${x-3}" y="21" width="6" height="17" rx="2"`,c,2.2)+V(`path d="M${x} 9Q${x+5} 15 ${x} 19Q${x-5} 15 ${x} 9Z"`,'#ff9a2e',1.8)).join('')+HL(26,64,6,2,0),
'🎁':GR(50,36)+V('rect x="18" y="44" width="64" height="44" rx="6"','#4fb8ff')+V('rect x="12" y="33" width="76" height="15" rx="5"','#6ccaff')+
  V('rect x="43.5" y="48" width="13" height="40"','#ff5e5b',2.6)+V('rect x="43.5" y="33" width="13" height="15"','#ff5e5b',2.6)+
  V('path d="M50 33C40 15 22 20 29 31C33 37 44 35 50 33Z"','#ff5e5b',2.6)+MI(V('path d="M50 33C40 15 22 20 29 31C33 37 44 35 50 33Z"','#ff5e5b',2.6))+V('circle cx="50" cy="32" r="5"','#ff7b77',2.4)+
  F('circle cx="28" cy="62" r="3"','#bfe6ff')+F('circle cx="70" cy="74" r="3"','#bfe6ff')+F('circle cx="30" cy="80" r="2"','#bfe6ff')+HL(22,38,5,2,0),
'🥚':GR(50,22)+V('path d="M50 12C68 12 80 42 80 60C80 78 67 89 50 89C33 89 20 78 20 60C20 42 32 12 50 12Z"','#fff4e2')+HL(36,38,5,10,20),
'🔒':LL('M34 47V35C34 20 66 20 66 35V47','#b8bed8',5.5)+V('rect x="23" y="45" width="54" height="42" rx="11"','#ffc93c')+F('circle cx="50" cy="61" r="5.5"',OL)+F('path d="M47 63H53L54.5 75H45.5Z"',OL)+HL(31,52,4,2,0),
'📦':GR(50,34)+V('path d="M17 40L50 52V90L17 78Z"','#e0a062')+V('path d="M50 52L83 40V78L50 90Z"','#c4824a')+V('path d="M17 40L50 28L83 40L50 52Z"','#f0bf86')+
  F('path d="M33 34L66 46V52L60 54V48L28 36Z"','#fff1d6')+L('M24 64L36 68',2.4,'rgba(59,35,64,.35)'),
'🏡':GR(50,42)+V('rect x="72" y="58" width="6" height="28" rx="2"','#9a6a3a',2.4)+V(`path d="${BUMP(75,46,13,7)}"`,'#5acb6a',2.6)+
  V('rect x="58" y="24" width="8" height="16"','#c9643f',2.4)+V('rect x="18" y="46" width="52" height="40" rx="4"','#fff1d6')+V('path d="M11 52L44 22L77 52Q78 56 73 56H15Q10 56 11 52Z"','#ff5e5b')+
  V('rect x="36" y="63" width="14" height="23" rx="7"','#b8743f',2.6)+V('rect x="54" y="62" width="11" height="11" rx="3"',GL,2.4)+V('rect x="22" y="62" width="10" height="10" rx="3"',GL,2.4),
'🐾':V('ellipse cx="36" cy="66" rx="12" ry="10"','#b8743f',2.6)+[[23,52],[31,45],[41,45],[49,52]].map(([x,y])=>V(`ellipse cx="${x}" cy="${y}" rx="4" ry="5"`,'#b8743f',2.2)).join('')+
  V('ellipse cx="66" cy="38" rx="10" ry="8.5"','#b8743f',2.6)+[[55,26],[62,20],[70,20],[77,26]].map(([x,y])=>V(`ellipse cx="${x}" cy="${y}" rx="3.4" ry="4.2"`,'#b8743f',2)).join(''),
'🚏':GR(50,16)+LL('M50 36V91','#9aa0c0',4.6)+V('circle cx="50" cy="28" r="20"','#4fb8ff')+F('rect x="38" y="20" width="24" height="15" rx="4"','#fff')+F('rect x="41" y="23" width="18" height="5" rx="1.5"','#4fb8ff')+
  F('circle cx="43" cy="36" r="2.6"','#fff')+F('circle cx="57" cy="36" r="2.6"','#fff')+V('ellipse cx="50" cy="91" rx="10" ry="3"','#9aa0c0',2.4),
'🌳':GR(50,30)+V('path d="M44 88L46 60H54L56 88Z"','#9a6a3a')+V(`path d="${BUMP(50,42,28,9)}"`,'#5acb6a')+F('circle cx="40" cy="36" r="7"','#7fdc7e')+F('circle cx="60" cy="48" r="5"','#7fdc7e')+
  V('circle cx="36" cy="54" r="4"','#ff5e5b',2)+V('circle cx="62" cy="30" r="4"','#ff5e5b',2)+V('circle cx="66" cy="58" r="4"','#ff5e5b',2),
'🗺':GR(50,40)+V('path d="M10 24L36 16L64 24L90 16V78L64 86L36 78L10 86Z"','#fff1d6')+F('path d="M36 16L64 24V86L36 78Z"','#f2dcb0')+L('M36 16V78M64 24V86',2.4)+
  L('M18 70Q28 52 42 60T62 40Q70 34 76 36',2.6,'#ff5e5b')+L('M73 30L81 38M81 30L73 38',3,'#ff5e5b')+V('path d="M20 34Q24 28 30 32Q32 40 24 42Z"','#7fdc7e',2),
'🏰':GR(50,40)+V('rect x="14" y="40" width="16" height="48" rx="2"','#c9b6ff')+V('rect x="70" y="40" width="16" height="48" rx="2"','#c9b6ff')+V('rect x="28" y="50" width="44" height="38" rx="2"','#dcd0ff')+
  V('path d="M11 42L22 18L33 42Z"','#ff7eb6')+V('path d="M67 42L78 18L89 42Z"','#ff7eb6')+V('path d="M38 52L50 28L62 52Z"','#ff7eb6')+
  L('M50 28V16',2.4)+V('path d="M50 16L60 19L50 23Z"','#ffd23f',2)+V('path d="M42 88V74A8 8 0 0 1 58 74V88Z"','#9a6a3a',2.6)+V('rect x="18" y="52" width="8" height="10" rx="4"',GL,2)+V('rect x="74" y="52" width="8" height="10" rx="4"',GL,2),
'🎉':V('path d="M16 88L36 40L64 68Z"','#ffb43a')+L('M24 70L46 52M30 80L56 62',3,'#ff5e5b')+
  [[60,22,'#ff5e5b'],[78,34,'#4fb8ff'],[72,52,'#5acb6a'],[48,16,'#9b6be0'],[86,58,'#ffd23f']].map(([x,y,c],i)=>V(`rect x="${x-3}" y="${y-5}" width="6" height="10" rx="2" transform="rotate(${i*37} ${x} ${y})"`,c,2)).join('')+
  L('M52 38Q58 26 70 28M60 46Q74 40 84 46',2.6,'#ff7eb6'),
'💨':[[36,58,14],[58,50,17],[76,62,12]].map(([x,y,r])=>V(`circle cx="${x}" cy="${y}" r="${r}"`,'#eef6ff',2.6)).join('')+L('M6 44H22M10 58H18M6 72H24',3,'#9ccfff'),
'🧺':GR(50,38)+L('M24 46Q50 4 76 46',4.4)+L('M24 46Q50 4 76 46',2.4,'#c98a4a')+V('path d="M14 44H86L78 86Q77 89 73 89H27Q23 89 22 86Z"','#e0a062')+
  L('M20 58H80M22 72H78',2.4,'rgba(59,35,64,.3)')+F('path d="M30 44L40 36L52 44Z"','#ff5e5b')+F('path d="M50 44L62 34L72 44Z"','#fff')+V('rect x="10" y="40" width="80" height="8" rx="4"','#c98a4a',2.6),
'🌈':`<path d="M22.8 78A27.2 27.2 0 0 1 77.2 78" fill="none" stroke="${EDGE}" stroke-opacity=".16" stroke-width="30"/>`+['#ff5e5b','#ffb43a','#ffe066','#5acb6a','#4fb8ff'].map((c,i)=>`<path d="M${12+i*5.4} 78A${38-i*5.4} ${38-i*5.4} 0 0 1 ${88-i*5.4} 78" fill="none" stroke="${c}" stroke-width="5.8"/>`).join('')+
  V(`path d="${BUMP(18,80,9,6)}"`,'#fff',2.6)+V(`path d="${BUMP(82,80,9,6)}"`,'#fff',2.6),
'🌇':`<rect x="8" y="10" width="84" height="80" rx="18" fill="#ffb877"/><rect x="8" y="10" width="84" height="40" rx="18" fill="#ff8f8f"/><rect x="8" y="34" width="84" height="20" fill="#ffa982"/>`+
  `<circle cx="50" cy="62" r="18" fill="#ffe27a"/>`+F('path d="M8 66H22V48H34V60H42V42H56V58H64V50H78V64H92V72Q92 90 74 90H26Q8 90 8 72Z"','#6a4fb0')+
  [[26,54],[46,48],[46,56],[70,56],[28,62]].map(([x,y])=>F(`rect x="${x}" y="${y}" width="4" height="4" rx="1"`,'#ffe27a')).join('')+`<rect x="8" y="10" width="84" height="80" rx="18" fill="url(#av)" stroke="${EDGE}" stroke-opacity=".16" stroke-width="3"/>`,
'💤':LL('M18 50H40L18 74H40','#9b7bff',4.4)+LL('M54 26H70L54 44H70','#b9a6ff',3.6)+LL('M78 10H88L78 22H88','#d0c4ff',2.8),
'🌾':LL('M50 92Q48 60 52 20','#c9963f',3)+[[44,30,-30],[58,26,30],[43,44,-30],[58,40,30],[44,58,-30],[58,54,30]].map(([x,y,r])=>V(`ellipse cx="${x}" cy="${y}" rx="4.4" ry="8" transform="rotate(${r} ${x} ${y})"`,'#ffc94d',2.2)).join('')+V('ellipse cx="52" cy="16" rx="4" ry="7"','#ffc94d',2.2),
'💦':[[40,30,1],[66,52,.8],[34,66,.7]].map(([x,y,s])=>V(`path d="M${x} ${y-20*s}Q${x+14*s} ${y} ${x+14*s} ${y+8*s}A${14*s} ${14*s} 0 0 1 ${x-14*s} ${y+8*s}Q${x-14*s} ${y} ${x} ${y-20*s}Z"`,'#6cc6ff',2.6)+HL(x-5*s,y+4*s,2.4*s,4.4*s,20)).join(''),
'🪐':`<g transform="rotate(-18 50 50)"><ellipse cx="50" cy="50" rx="44" ry="12" fill="none" stroke="${EDGE}" stroke-opacity=".16" stroke-width="9"/><ellipse cx="50" cy="50" rx="44" ry="12" fill="none" stroke="#ffd23f" stroke-width="4.5"/></g>`+
  V('circle cx="50" cy="50" r="25"','#ff9a6b')+F('path d="M27 44Q50 50 73 44V48Q50 54 27 48Z"','#ffbf8f')+
  `<g transform="rotate(-18 50 50)"><path d="M6 50A44 12 0 0 0 94 50" fill="none" stroke="${EDGE}" stroke-opacity=".16" stroke-width="9"/><path d="M6 50A44 12 0 0 0 94 50" fill="none" stroke="#ffd23f" stroke-width="4.5"/></g>`+EY(43,40,.6)+EY(57,40,.6)+HL(40,34,4,2),
'🌍':V('circle cx="50" cy="50" r="38"','#4fb8ff')+F('path d="M24 30Q34 22 46 28Q50 38 40 42Q34 52 24 46Q18 38 24 30Z"','#5acb6a')+F('path d="M58 46Q72 42 80 52Q82 64 72 72Q62 74 60 64Q54 56 58 46Z"','#5acb6a')+F('path d="M38 70Q46 66 50 74Q46 82 38 80Z"','#5acb6a')+
  VO('circle cx="50" cy="50" r="38"')+HL(36,30,7,3.4),
'🟢':GR(50,16)+V('rect x="44" y="76" width="12" height="16"','#9aa0c0',2.6)+V('rect x="32" y="8" width="36" height="72" rx="16"','#3b4c86')+
  F('circle cx="50" cy="25" r="9"','#6b4a5a')+F('circle cx="50" cy="45" r="9"','#6b5f3a')+`<circle cx="50" cy="64" r="15" fill="#7dff8a" opacity=".35"/>`+V('circle cx="50" cy="64" r="9.5"','#3fe06a',2.4)+F('circle cx="47" cy="61" r="3"','#d8ffd8'),
'⬆':V('path d="M50 9L86 46H65V89H35V46H14Z"','#5acb6a',3.4)+HL(40,40,3,9,0),
'🔥':V('path d="M50 6C58 26 80 36 78 62C76 80 64 92 50 92C36 92 22 82 22 64C22 50 30 42 36 34C38 46 42 50 46 52C42 36 44 20 50 6Z"','#ff6a3d')+
  F('path d="M50 40C56 52 68 58 66 72C64 82 58 88 50 88C42 88 34 82 34 72C34 64 40 60 44 56C45 62 48 64 50 66C48 56 48 48 50 40Z"','#ffb43a')+F('path d="M50 64C55 70 58 74 57 80C56 85 53 88 50 88C47 88 43 85 43 80C43 76 47 72 50 64Z"','#ffe680')
};
const ARTC={};
const pic=e=>{if(!e)return '';const k=String(e).replace(/\uFE0F/g,'');if(ARTC[k])return ARTC[k];const b=ARTB[k];return b?(ARTC[k]=`<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${b}</svg>`):e};

/* ---------- hosts (v2 Soft Clay). All share viewBox 0 0 164 128, ground line y≈118, and the .eyes .iris .brows .mouth .mouth-o hooks.
   Origins come from CSS transform-box:fill-box, so every part scales about its own centre. ---------- */
const SHD=(cx=82,rx=66,cy=120)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="5" fill="#3a2a5a" opacity=".12"/>`;
const HEYES=(e,{sc='#fff',ir=OL,r=6.2,dx=.9,dy=1.8,blush=1}={})=>
 `<g class="eyes">${e.map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${sc}"/>`).join('')}`+
 `<g class="iris">${e.map(([x,y,rx,ry])=>{const k=rx/8.6,R=r*k;return `<circle cx="${x+dx*k}" cy="${y+dy*k}" r="${R}" fill="${ir}"/><circle cx="${x+dx*k+R*.38}" cy="${y+dy*k-R*.42}" r="${R*.36}" fill="#fff"/><circle cx="${x+dx*k-R*.4}" cy="${y+dy*k+R*.45}" r="${R*.15}" fill="#fff" opacity=".8"/>`}).join('')}</g></g>`;
const BUSB=(()=>{const body='path d="M28 16H120C141 16 154 30 156 52L157 90C157 100 151 105 141 105H24C14 105 8 99 8 90V38C8 25 16 16 28 16Z"';
 const band='M8 68H156.6L157 90C157 100 151 105 141 105H24C14 105 8 99 8 90Z';
 const arch=x=>`<path d="M${x-21} 105A21 21 0 0 1 ${x+21} 105Z" fill="#d9891f" opacity=".55"/>`;
 const wheel=x=>`<g class="wheel"><circle cx="${x}" cy="105" r="16" fill="#3d3852"/><circle cx="${x}" cy="105" r="8.4" fill="#ffe08a"/><circle cx="${x}" cy="105" r="3" fill="#e9a92a"/><path d="M${x-10} 99A12 12 0 0 1 ${x-3} 93.5" stroke="#fff" stroke-opacity=".22" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
 return SHD(82,68,121)+
 F('path d="M58 17V12C58 9 60 7 63 7H85C88 7 90 9 90 12V17Z"','#ff9248')+F(`path d="${STAR(74,12,4.6,2.3)}" stroke="#fff3c4" stroke-width="1.6" stroke-linejoin="round"`,'#fff3c4')+
 L('M146 32L154 25',3.4,'#7a6aa8')+F('rect x="151" y="15" width="8" height="13" rx="4"','#7a6aa8')+
 F(body,'#ffc94a')+F(`path d="${band}"`,'#ff9248')+F('path d="M8 68H156.6L156.7 72H8Z"','#ffb36b')+
 [22,38,54,70].map(x=>`<circle cx="${x}" cy="83" r="2.8" fill="#fff1d6" opacity=".9"/>`).join('')+VO(body,3)+
 F('path d="M20 22H108" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"','none')+
 F('rect x="17" y="29" width="28" height="28" rx="11"',GL)+F('rect x="51" y="29" width="28" height="28" rx="11"',GL)+
 L('M24 41L32 35M58 41L66 35',3.4,'rgba(255,255,255,.8)')+
 F('rect x="86" y="27" width="16" height="47" rx="7"','#ffad38')+F('rect x="89" y="31" width="10" height="19" rx="4.5"',GL)+F('rect x="97" y="56" width="3" height="8" rx="1.5"','#c76d12')+
 F('path d="M110 25H128C141 25 148 35 149 47L150 61C150 66 147 69 142 69H114C111 69 109 67 109 64V26.5C109 25.6 109.4 25 110 25Z"',GL)+
 L('M115 31L121 28',3.2,'rgba(255,255,255,.9)')+CK(114.5,62,.95)+CK(144,62,.95)+
 `<g class="brows">${L('M111 31.5Q118 27.5 125 30.5',3.2,'#5b3a2a')}${L('M132 30.5Q139 27.5 146 31.5',3.2,'#5b3a2a')}</g>`+
 HEYES([[118.5,46.5,8.4,10.4],[138.5,46.5,8.4,10.4]])+
 F('rect x="5" y="72" width="6" height="11" rx="3"','#ff6f61')+F('circle cx="151" cy="92" r="4.4"','#fff6c4')+
 `<g class="mouth"><path d="M125 75Q136 89 147 75Q136 79 125 75Z" fill="#6b2342"/><path d="M130.5 81.5Q136 79.6 141.5 81.5Q136 85.6 130.5 81.5Z" fill="#ff8aa3"/></g>`+
 `<ellipse class="mouth-o" cx="136" cy="80" rx="6.2" ry="5.8" fill="#6b2342"/>`+
 F('rect x="127" y="100" width="32" height="8" rx="4"','#e3e1f1')+arch(40)+arch(114)+wheel(40)+wheel(114)})();
const BUS=(cls='')=>`<svg class="bus ${cls}" viewBox="0 0 164 128" aria-hidden="true">${BUSB}</svg>`;

/* 돌돌이: an original round, smiling dolphin riding a little wave (3/4 view, both eyes visible). */
const DOLB=(()=>{const C='#4cb4f0',D='#2f93dc',B='#e4f6ff';
 const bd='M24 66C28 52 46 42 66 40C76 30 94 23 113 23C139 23 153 41 153 60C153 61.5 152.8 62.8 152.4 64C158 66 161 70 160.4 74.5C159.6 79.5 152 82 144 81C134 94 116 98 96 97C70 96 42 88 24 66Z',body=`path d="${bd}"`;
 return SHD(90,60,121)+`<clipPath id="dolc"><path d="${bd}"/></clipPath>`+
 `<g class="fin">${F('path d="M72 40C71 28 77 18 89 13C87 21 89 30 95 36Z" stroke="'+D+'" stroke-width="3" stroke-linejoin="round"',D)}</g>`+
 F('path d="M32 72C22 71 14 65 9 57C4 56 1 52 1.5 47C9 47 15 50 18 54C17 46 21 39 27 36C29 44 29 52 33 59Z" stroke="'+D+'" stroke-width="3" stroke-linejoin="round"',D)+
 F(body,C)+`<g clip-path="url(#dolc)"><ellipse cx="104" cy="104" rx="74" ry="24" fill="${B}"/><ellipse cx="154" cy="74" rx="11" ry="9" fill="${B}"/></g>`+VO(body,3)+
 F('path d="M88 80C82 90 72 95 60 95C66 89 72 82 76 76Z" stroke="'+D+'" stroke-width="3" stroke-linejoin="round"',D)+
 F('path d="M86 34C96 28 108 26 120 27" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round" fill="none"','none')+
 F('circle cx="100" cy="30" r="2.2"',D)+CK(104,68,.95)+CK(146,64,.7)+
 `<g class="brows">${L('M102 36Q109 32.5 116 35.5',3,'#1d5a8f')}${L('M126 34Q132 31.5 138 34.5',3,'#1d5a8f')}</g>`+
 HEYES([[111,52,8.4,10.2],[133,50,7.4,9.2]])+
 `<g class="mouth"><path d="M128 72Q142 84 154 76Q141 77 128 72Z" fill="#6b2342"/><path d="M136 77.6Q141 76.6 146 78.2Q141 81 136 77.6Z" fill="#ff8aa3"/></g>`+
 `<ellipse class="mouth-o" cx="141" cy="77" rx="5.4" ry="5" fill="#6b2342"/>`+
 F('path d="M6 116C20 104 34 104 46 112C58 102 74 102 86 112C98 102 114 102 126 112C138 104 150 104 160 114V122H6Z"','#bfe8ff')+
 F('path d="M14 116C26 110 36 110 46 115C58 108 74 108 86 115C98 108 114 108 126 115C138 110 148 110 156 116" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"','none')+
 F('circle cx="20" cy="98" r="3.4"','#bfe8ff')+F('circle cx="156" cy="98" r="2.6"','#bfe8ff')+F('circle cx="12" cy="86" r="2"','#bfe8ff')})();
const DOL=(cls='')=>`<svg class="bus host host-dolphin ${cls}" viewBox="0 0 164 128" aria-hidden="true">${DOLB}</svg>`;

/* 삐삐: an original round-headed little robot with a face screen, antenna light and chest buttons. */
const ROBB=(()=>{const C='#a493ff',D='#8573ea',head='rect x="38" y="20" width="88" height="66" rx="28"';
 return SHD(82,52,121)+
 `<g class="ant">${L('M82 21V9',3.4,D)}<circle class="led" cx="82" cy="7" r="5.6" fill="#ffc94a"/></g>`+
 F('rect x="56" y="82" width="52" height="30" rx="14"',D)+VO('rect x="56" y="82" width="52" height="30" rx="14"',3)+
 F('rect x="66" y="89" width="32" height="15" rx="7.5"','#efeaff')+
 `<circle class="led" cx="74" cy="96.5" r="3.4" fill="#ff6f61"/><circle cx="82" cy="96.5" r="3.4" fill="#ffc94a"/><circle class="led" cx="90" cy="96.5" r="3.4" fill="#4fd3a7" style="animation-delay:.5s"/>`+
 F('path d="M56 90C46 88 40 94 38 100" stroke="'+D+'" stroke-width="7" stroke-linecap="round" fill="none"','none')+F('circle cx="37" cy="102" r="5.4"','#ffc94a')+
 F('path d="M108 90C118 86 124 80 126 74" stroke="'+D+'" stroke-width="7" stroke-linecap="round" fill="none"','none')+F('circle cx="127" cy="72" r="5.4"','#ffc94a')+
 F('rect x="62" y="110" width="14" height="9" rx="4.5"','#5c4fb8')+F('rect x="88" y="110" width="14" height="9" rx="4.5"','#5c4fb8')+
 F('rect x="28" y="42" width="14" height="22" rx="7"','#ff8f7a')+F('rect x="122" y="42" width="14" height="22" rx="7"','#ff8f7a')+
 F(head,C)+VO(head,3)+F('path d="M54 26H104" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"','none')+
 F('rect x="48" y="32" width="68" height="44" rx="19"','#2d2a5e')+F('path d="M56 37H82" stroke="#fff" stroke-opacity=".14" stroke-width="4" stroke-linecap="round"','none')+
 `<g class="brows">${L('M60 42Q66 39 72 41.5',2.8,'#7fe7ff')}${L('M92 41.5Q98 39 104 42',2.8,'#7fe7ff')}</g>`+
 HEYES([[67,53,7,8.2],[97,53,7,8.2]],{sc:'#7fe7ff',ir:'#16163e',r:5.8,dy:1})+
 CK(56,66,.8)+CK(108,66,.8)+
 `<g class="mouth">${L('M74 64Q82 71 90 64',3,'#7fe7ff')}</g>`+
 `<ellipse class="mouth-o" cx="82" cy="66" rx="5" ry="4.4" fill="#7fe7ff"/>`})();
const ROB=(cls='')=>`<svg class="bus host host-robot ${cls}" viewBox="0 0 164 128" aria-hidden="true">${ROBB}</svg>`;
const HOSTS={bus:c=>BUS('host host-bus '+(c||'')),dolphin:DOL,robot:ROB};
const host=(id,cls)=>(HOSTS[id]||HOSTS.bus)(cls);

/* ---------- rocket game parts ---------- */
const ROCKETBIG=`<svg class="rk" viewBox="0 0 100 140" aria-hidden="true">`+
 V('path d="M31 82L11 108L13 121L33 110Z"','#ff5e5b')+MI(V('path d="M31 82L11 108L13 121L33 110Z"','#ff5e5b'))+V('path d="M37 111H63L59 123H41Z"','#9aa0c0',2.6)+
 V('path d="M50 5C71 22 77 52 72.5 112H27.5C23 52 29 22 50 5Z"','#f4f1fa')+F('rect x="28.4" y="92" width="43.2" height="7"','#4f86f0')+
 V('path d="M50 5C60.5 13 66.5 23.5 69.5 36H30.5C33.5 23.5 39.5 13 50 5Z"','#ff5e5b')+
 V('circle cx="50" cy="60" r="16"','#4f86f0',3)+V('circle cx="50" cy="60" r="11.5"',GL,2.4)+F('circle cx="50" cy="62" r="8.6"','#ffc83a')+EY(46.2,60.5,.55)+EY(53.8,60.5,.55)+SM(50,65,2.6,1.8)+
 [0,60,120,180,240,300].map(a=>`<circle cx="${(50+13.8*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(60+13.8*Math.sin(a*Math.PI/180)).toFixed(1)}" r="1.2" fill="#cfe0ff"/>`).join('')+
 V('rect x="46.5" y="96" width="7" height="25" rx="3.5"','#ff5e5b',2.6)+HL(37,58,3.4,15,4)+`</svg>`;
const FLAME=n=>n?`<svg class="flame" viewBox="0 0 60 100" style="width:${26+n*12}px;height:${34+n*34}px" aria-hidden="true"><ellipse cx="30" cy="30" rx="30" ry="30" fill="#ffb43a" opacity=".35"/>`+
 `<path d="M7 0H53C57 30 49 64 30 100C11 64 3 30 7 0Z" fill="#ff6a3d"/><path d="M15 0H45C47 26 41 52 30 80C19 52 13 26 15 0Z" fill="#ffb43a"/><path d="M22 0H38C39 18 36 36 30 56C24 36 21 18 22 0Z" fill="#fff3a6"/></svg>`:'';
const GROUNDSVG=`<svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
 <path d="M14 58Q100 30 200 38T386 56Q392 70 360 92Q300 140 200 146Q100 140 40 92Q8 70 14 58Z" fill="#5b4cb8"/>
 <path d="M14 58Q100 30 200 38T386 56Q390 66 370 76Q300 96 200 98Q100 96 30 76Q10 66 14 58Z" fill="#9b8af0"/>
 <path d="M60 60Q130 44 200 48Q150 50 90 66Z" fill="#b9acff" opacity=".7"/>
 <ellipse cx="86" cy="76" rx="22" ry="6" fill="#8574e0"/><ellipse cx="320" cy="78" rx="16" ry="5" fill="#8574e0"/><ellipse cx="290" cy="62" rx="9" ry="3" fill="#8574e0"/>
 <path d="M120 112Q160 128 200 126M250 118Q280 112 300 102" stroke="#4a3d9e" stroke-width="5" fill="none" stroke-linecap="round"/>
 <rect x="62" y="0" width="10" height="68" fill="#5d5a8a"/><path d="M62 10L72 20M72 10L62 20M62 28L72 38M72 28L62 38M62 46L72 56M72 46L62 56" stroke="#8d89c4" stroke-width="2.4"/><rect x="56" y="-2" width="22" height="7" rx="3" fill="#ff5e5b"/>
 <path d="M140 64H260L252 76H148Z" fill="#5d5a8a"/><rect x="146" y="58" width="108" height="9" rx="4.5" fill="#c7c4e8"/>
 <path d="M154 58h10l-6 9h-10zM178 58h10l-6 9h-10zM202 58h10l-6 9h-10zM226 58h10l-6 9h-10zM250 58h4l-6 9h-6z" fill="#ffd23f"/></svg>`;
const CURTAIN=`<svg class="curt" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#ffd9a8"/>
 <path d="M0 8H51V100H0Z" fill="#ff7eb6"/><path d="M49 8H100V100H49Z" fill="#ff5e9e"/>
 <path d="M10 10V100M22 10V100M34 10V100M64 10V100M76 10V100M88 10V100" stroke="rgba(255,255,255,.28)" stroke-width="4"/><path d="M50 10V100" stroke="#c93f7d" stroke-width="2.4"/>
 <path d="M0 4H100V14H0Z" fill="#b8743f"/><circle cx="50" cy="56" r="5" fill="#ffd23f" stroke="#d9a12a" stroke-width="2"/></svg>`;
/* ---------- full-screen painted scenes (outline-free, layered) ---------- */
const cloud=(x,y,k,s=1)=>`<g class="cl" style="animation-delay:${-k*9}s"><g transform="translate(${x} ${y}) scale(${s})"><path d="M-44 12Q-50-10-26-10Q-22-34 2-30Q14-48 36-32Q60-34 58-10Q76-6 68 12Z" fill="#fff"/><path d="M-44 12Q12 2 68 12Q66 18 56 18H-34Q-44 18-44 12Z" fill="#d9ecff"/></g></g>`;
const tree=(x,y,s=1,c='#4cbb5e',d='#3a9f50')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 26L-4 -4H4L5 26Z" fill="#9a6a3a"/><circle cy="-14" r="22" fill="${c}"/><circle cx="-13" cy="-2" r="14" fill="${c}"/><circle cx="13" cy="-4" r="15" fill="${c}"/><path d="M-26 0Q-20 14 0 12Q20 14 28 -2Q22 10 0 8Q-18 10-26 0Z" fill="${d}"/><circle cx="-8" cy="-24" r="7" fill="#fff" opacity=".22"/></g>`;
const pine=(x,y,s=1,c='#3da866')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3.5" y="10" width="7" height="14" fill="#8a5a3a"/><path d="M0-40L22 12H-22Z" fill="${c}"/><path d="M0-40L22 12H4Z" fill="#000" opacity=".1"/></g>`;
const house=(x,y,c,r,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-26" width="44" height="34" rx="4" fill="${c}"/><path d="M-28-22L0-48L28-22Q28-18 24-18H-24Q-28-18-28-22Z" fill="${r}"/><rect x="-6" y="-10" width="12" height="18" rx="6" fill="#9a5a3a"/><rect x="-18" y="-14" width="9" height="9" rx="2" fill="#fff4c2"/><rect x="9" y="-14" width="9" height="9" rx="2" fill="#fff4c2"/></g>`;
const flowers=(n,y0=560,h=230,seed=0)=>Array.from({length:n},(_,i)=>{const x=(i*97+seed*31)%400,y=y0+((i*53+seed*17)%h),c=['#ff86b8','#ffd23f','#fff','#b59cff','#ff7a5c'][i%5];
  return `<g transform="translate(${x} ${y})"><circle cx="-3.4" r="3.4" fill="${c}"/><circle cx="3.4" r="3.4" fill="${c}"/><circle cy="-3.4" r="3.4" fill="${c}"/><circle cy="3.4" r="3.4" fill="${c}"/><circle r="2.4" fill="#ffb43a"/></g>`}).join('');
const tufts=(n,y0,h,c,seed=0)=>Array.from({length:n},(_,i)=>{const x=(i*71+seed*13)%400,y=y0+((i*37+seed*7)%h);return `<path d="M${x} ${y}q2-9 4-1q2-11 4 0q2-8 4 1" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}).join('');
const bush=(x,y,s,c,d)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="${BUMP(0,0,24,7)}" fill="${c}"/><path d="M-26 6Q0 22 26 6Q20 20 0 20Q-20 20-26 6Z" fill="${d}"/></g>`;
const sky=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const glow=(id,c)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".7"/><stop offset=".4" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const SCN={
 day:()=>`<defs>${sky('sk','#4fb6ff','#9fdcff','#e8f9ff')}${glow('sg','#fff1a0')}</defs>
  <rect width="400" height="800" fill="url(#sk)"/><circle cx="322" cy="118" r="130" fill="url(#sg)"/><circle cx="322" cy="118" r="44" fill="#ffe066"/><circle cx="322" cy="118" r="36" fill="#ffd23f"/>
  ${cloud(60,110,0)}${cloud(250,210,1,.8)}${cloud(-20,300,2,.65)}
  <path d="M0 360Q60 270 130 330Q190 240 260 320Q320 260 400 330V800H0Z" fill="#c8e9dc"/>
  <path d="M0 420Q100 360 210 410T400 390V800H0Z" fill="#a6e08e"/>${house(80,420,'#ffb59a','#f2705c',.8)}${house(312,402,'#a9cdff','#5b8cf0',.75)}${tree(150,404,.6,'#6bcf6e','#56b85c')}${tree(356,404,.55,'#6bcf6e','#56b85c')}${pine(230,400,.7,'#5cbf76')}
  <path d="M0 520Q120 450 250 505T400 485V800H0Z" fill="#82d26c"/>${tufts(14,520,90,'#9be287',1)}
  ${tree(36,540,1.1)}${tree(372,520,.9)}${bush(300,560,1,'#5cbf58','#48a64a')}
  <path d="M0 640Q140 580 260 628T400 606V800H0Z" fill="#63c25a"/>${tufts(22,650,140,'#7fd56d',2)}${flowers(26,650,140)}
  ${bush(30,700,1.3,'#4cae4c','#3c963f')}${bush(380,690,1.2,'#4cae4c','#3c963f')}${tree(330,770,1.4,'#45b057','#37964a')}${tree(60,800,1.5,'#45b057','#37964a')}`,
 town:()=>`<defs>${sky('tk','#5cc0ff','#b4e6ff','#f2fbff')}</defs>
  <rect width="400" height="800" fill="url(#tk)"/><circle cx="70" cy="110" r="34" fill="#ffe066" opacity=".95"/>${cloud(250,120,0,.9)}${cloud(40,220,1,.6)}
  ${[[0,420,70,'#cfe6f7'],[60,380,56,'#dcecf8'],[110,430,60,'#c9e0f4'],[170,360,64,'#d6e8f8'],[236,410,58,'#cfe3f6'],[290,370,70,'#d9eaf8'],[352,420,60,'#cbe1f5']].map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${800-y}" rx="8" fill="${c}"/>`+Array.from({length:5},(_,r)=>Array.from({length:Math.floor(w/22)},(_,k)=>`<rect x="${x+10+k*20}" y="${y+16+r*30}" width="10" height="14" rx="2" fill="#fff" opacity=".55"/>`).join('')).join('')).join('')}
  ${[[20,470,90,'#ffcf6b','#ff9f43'],[118,440,80,'#9fd7ff','#5aa9ef'],[206,480,86,'#ffb3c8','#ff7eb6'],[300,450,100,'#b9e6a0','#6cc35d']].map(([x,y,w,c,r])=>`<rect x="${x}" y="${y}" width="${w}" height="${800-y}" rx="10" fill="${c}"/><rect x="${x-4}" y="${y-10}" width="${w+8}" height="16" rx="8" fill="${r}"/>`+Array.from({length:6},(_,rr)=>Array.from({length:Math.floor((w-10)/26)},(_,k)=>`<rect x="${x+12+k*26}" y="${y+22+rr*34}" width="16" height="20" rx="5" fill="#fffbe8"/><rect x="${x+12+k*26}" y="${y+22+rr*34}" width="16" height="6" rx="3" fill="${r}" opacity=".5"/>`).join('')).join('')).join('')}
  <rect y="640" width="400" height="160" fill="#efe4cf"/>${Array.from({length:10},(_,i)=>`<rect x="${i*44}" y="640" width="2" height="160" fill="#e0d2b6"/>`).join('')}
  ${tree(40,640,1.2)}${tree(370,632,1.1)}${bush(200,646,1,'#5cbf58','#48a64a')}${flowers(10,654,30,3)}`,
 zoo:()=>`<defs>${sky('zk','#5fc4ff','#a9e2ff','#ecfaff')}${glow('zg','#fff1a0')}</defs>
  <rect width="400" height="800" fill="url(#zk)"/><circle cx="80" cy="110" r="120" fill="url(#zg)"/><circle cx="80" cy="110" r="40" fill="#ffd23f"/>
  ${cloud(220,120,0,.9)}${cloud(-10,250,1,.6)}
  <path d="M0 380Q70 300 150 350Q220 280 300 340Q350 300 400 330V800H0Z" fill="#cde9c9"/>
  ${[[60,330],[330,320]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M-3 0Q2-40-2-70H4Q8-40 4 0Z" fill="#a0723f"/>${[-60,-20,20,60,100,140].map(a=>`<path d="M1-70q${Math.cos(a*Math.PI/180)*34} ${Math.sin(a*Math.PI/180)*14-10} ${Math.cos(a*Math.PI/180)*46} ${Math.sin(a*Math.PI/180)*30+6}" stroke="#3fae58" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}</g>`).join('')}
  <path d="M0 440Q110 390 210 430T400 410V800H0Z" fill="#a6dc84"/>
  <g transform="translate(200 452)"><rect x="-70" y="-70" width="16" height="74" rx="6" fill="#c98a4a"/><rect x="54" y="-70" width="16" height="74" rx="6" fill="#c98a4a"/>
   <path d="M-80-70Q0-120 80-70V-54Q0-100-80-54Z" fill="#ff8a3d"/><circle cx="0" cy="-92" r="13" fill="#ffd23f"/>${['#ff6b6b','#6cc6ff','#6fd88a'].map((c,i)=>`<path d="M${-46+i*46}-70v-16l10 5z" fill="${c}"/>`).join('')}</g>
  <path d="M0 540Q130 480 260 530T400 510V800H0Z" fill="#86cf68"/>${tufts(14,545,80,'#9be287',3)}
  <path d="M0 560H400" stroke="#d9b98a" stroke-width="5"/>${Array.from({length:21},(_,i)=>`<rect x="${i*20-2}" y="532" width="9" height="40" rx="4" fill="#e2c493"/>`).join('')}
  <ellipse cx="300" cy="640" rx="80" ry="22" fill="#7fd0ff"/><ellipse cx="290" cy="636" rx="30" ry="5" fill="#fff" opacity=".6"/>
  <path d="M30 650Q60 610 100 640Q120 600 150 650Z" fill="#b8b0c8"/><path d="M40 650Q70 626 96 646" stroke="#9a91ad" stroke-width="3" fill="none"/>
  <path d="M0 680Q140 640 260 676T400 660V800H0Z" fill="#63c25a"/>${flowers(22,690,100,4)}
  <path d="M150 800C160 750 230 730 210 680" stroke="#f0dcb0" stroke-width="46" fill="none" stroke-linecap="round"/>
  ${bush(30,720,1.3,'#4cae4c','#3c963f')}${bush(380,730,1.2,'#4cae4c','#3c963f')}${tree(340,800,1.4,'#45b057','#37964a')}`,
 farm:()=>`<defs>${sky('fk','#68c8ff','#b5e7ff','#f3fcff')}</defs>
  <rect width="400" height="800" fill="url(#fk)"/><circle cx="320" cy="110" r="38" fill="#ffd23f"/><circle cx="320" cy="110" r="56" fill="#ffd23f" opacity=".25"/>
  ${cloud(40,130,0,.9)}${cloud(200,220,1,.65)}
  <path d="M0 380Q100 320 200 360T400 340V800H0Z" fill="#cfe9a8"/>
  ${Array.from({length:6},(_,i)=>`<path d="M${-40+i*80} 800L${120+i*30} 370" stroke="#bfe08e" stroke-width="16" opacity=".7"/>`).join('')}
  <g transform="translate(110 470)"><rect x="-58" y="-70" width="116" height="84" rx="6" fill="#e2483d"/><path d="M-68-66L0-122L68-66Z" fill="#b8322a"/><path d="M-62-70L0-118L62-70" stroke="#fff" stroke-width="5" fill="none"/>
   <rect x="-22" y="-34" width="44" height="48" fill="#a92c24"/><path d="M-22-34L22 14M22-34L-22 14" stroke="#fff" stroke-width="5"/><rect x="-14" y="-96" width="28" height="18" rx="3" fill="#fff4c2"/></g>
  <g transform="translate(215 470)"><rect x="-20" y="-110" width="40" height="124" rx="6" fill="#c9d3e6"/><path d="M-20-110Q0-140 20-110Z" fill="#9aa6c2"/><path d="M-20-80H20M-20-50H20M-20-20H20" stroke="#aeb9d1" stroke-width="3"/></g>
  <path d="M0 520Q140 470 270 512T400 500V800H0Z" fill="#9ad670"/>
  <path d="M0 560H400M0 590H400" stroke="#c98a4a" stroke-width="6"/>${Array.from({length:14},(_,i)=>`<rect x="${i*30}" y="540" width="9" height="64" rx="3" fill="#d89a5a"/>`).join('')}
  ${[[300,600],[350,620]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse rx="30" ry="22" fill="#f3c65a"/><path d="M-24-6Q0 0 24-6M-26 6Q0 12 26 6" stroke="#d9a33a" stroke-width="3" fill="none"/></g>`).join('')}
  <path d="M0 640Q140 600 260 636T400 620V800H0Z" fill="#74c75c"/>${tufts(20,650,140,'#8fd876',5)}
  ${[[40,690],[80,712],[350,700]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0 0V40" stroke="#4c9a3a" stroke-width="4"/>${Array.from({length:10},(_,k)=>`<ellipse cx="${Math.cos(k*.63)*12}" cy="${Math.sin(k*.63)*12}" rx="7" ry="4" transform="rotate(${k*36} ${Math.cos(k*.63)*12} ${Math.sin(k*.63)*12})" fill="#ffd23f"/>`).join('')}<circle r="8" fill="#8a5a2e"/></g>`).join('')}
  ${flowers(14,720,70,6)}`,
 sea:()=>`<defs>${sky('ek','#58c0ff','#a8e2ff','#f0fbff')}<linearGradient id="ew" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3aa8ef"/><stop offset="1" stop-color="#1f7fd0"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#ek)"/><circle cx="300" cy="130" r="44" fill="#ffd23f"/><circle cx="300" cy="130" r="64" fill="#ffd23f" opacity=".22"/>
  ${cloud(50,140,0,.85)}${cloud(220,240,1,.6)}
  ${[[90,280],[130,300]].map(([x,y])=>`<path d="M${x} ${y}q8-8 16 0q8-8 16 0" stroke="#5a5a8a" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}
  <rect y="380" width="400" height="420" fill="url(#ew)"/>
  <g transform="translate(300 372)"><path d="M-30 0H30L22 12H-22Z" fill="#ff6b4a"/><path d="M0 0V-46" stroke="#8a6a5a" stroke-width="3"/><path d="M2-44L26-6H2Z" fill="#fff"/></g>
  ${Array.from({length:7},(_,r)=>`<path d="M-20 ${410+r*34}${Array.from({length:9},(_,i)=>`q12 -10 24 0t24 0`).join('')}" stroke="#fff" stroke-width="3" fill="none" opacity="${.55-r*.05}"/>`).join('')}
  <path d="M0 620Q100 590 200 610T400 600V800H0Z" fill="#7fd0ff" opacity=".6"/>
  <path d="M0 650Q120 620 240 646T400 636V800H0Z" fill="#ffe3a8"/><path d="M0 650Q120 620 240 646T400 636" stroke="#fff" stroke-width="6" fill="none"/>
  <g transform="translate(90 720)"><path d="M0 0V-70" stroke="#8a6a5a" stroke-width="4"/><path d="M-50-60Q0-110 50-60Z" fill="#ff6b6b"/><path d="M-50-60Q-25-80 0-60Q25-80 50-60" fill="#fff" opacity=".9"/></g>
  ${[[230,700,'#ff86b8'],[300,740,'#fff'],[360,690,'#ffb43a']].map(([x,y,c])=>`<path d="M${x} ${y}l-10 10h20z" fill="${c}"/><path d="M${x-10} ${y+10}q10 8 20 0" fill="${c}"/>`).join('')}
  <circle cx="180" cy="760" r="18" fill="#ff6b4a"/><path d="M162 760h36M180 742v36" stroke="#fff" stroke-width="4"/>`,
 night:()=>`<defs>${sky('nk','#0f1446','#2c2f7c','#5a4aa0')}${glow('mg','#fff6c8')}</defs>
  <rect width="400" height="800" fill="url(#nk)"/><circle cx="308" cy="128" r="120" fill="url(#mg)"/><path d="M318 72A56 56 0 1 0 360 168A44 44 0 1 1 318 72Z" fill="#fff1a8"/>
  ${Array.from({length:46},(_,i)=>`<circle class="tw" style="animation-delay:${(i%7)*.4}s" cx="${(i*83)%400}" cy="${(i*47)%420}" r="${1+(i%3)*.7}" fill="#fff"/>`).join('')}
  ${[[60,90],[180,60],[240,220],[30,300]].map(([x,y],i)=>`<path class="tw" style="animation-delay:${i*.6}s" d="M${x} ${y-9}Q${x+1.5} ${y-1.5} ${x+9} ${y}Q${x+1.5} ${y+1.5} ${x} ${y+9}Q${x-1.5} ${y+1.5} ${x-9} ${y}Q${x-1.5} ${y-1.5} ${x} ${y-9}Z" fill="#fff6c8"/>`).join('')}
  <path d="M0 420Q90 350 190 400T400 380V800H0Z" fill="#3a4f8e"/>${pine(40,400,.8,'#2e4180')}${pine(330,384,.9,'#2e4180')}${pine(370,396,.7,'#2e4180')}
  <path d="M0 500Q120 440 250 490T400 470V800H0Z" fill="#2d6a62"/>
  <g transform="translate(104 500)"><rect x="-46" y="-56" width="92" height="66" fill="#c9443a"/><path d="M-54 -52L0 -96L54 -52Z" fill="#8f2b2b"/><rect x="-16" y="-28" width="32" height="38" fill="#7a2420"/><path d="M-16-28L16 10M16-28L-16 10" stroke="#f5d7a1" stroke-width="3.4"/><rect x="-8" y="-72" width="16" height="14" rx="3" fill="#ffd96a"/><rect x="-46" y="-56" width="92" height="5" fill="#f5d7a1"/></g>
  <g transform="translate(172 500)"><rect x="-14" y="-74" width="28" height="84" rx="14" fill="#b9c4dc"/><path d="M-14-60A14 14 0 0 1 14-60Z" fill="#8f2b2b"/></g>
  ${tree(300,470,1,'#25574f','#1d4840')}
  <path d="M0 590Q140 540 270 590T400 570V800H0Z" fill="#234c44"/>${tufts(14,600,180,'#2f6158',4)}
  ${Array.from({length:12},(_,i)=>`<rect x="${i*36+4}" y="590" width="9" height="46" rx="3" fill="#a07a56"/>`).join('')}<rect x="0" y="602" width="400" height="7" rx="3" fill="#a07a56"/><rect x="0" y="620" width="400" height="7" rx="3" fill="#a07a56"/>
  ${Array.from({length:12},(_,i)=>`<circle class="tw" style="animation-delay:${(i%5)*.5}s" cx="${(i*67+20)%400}" cy="${480+(i*41)%260}" r="3" fill="#fff38a"/>`).join('')}`,
 space:()=>`<defs>${sky('sp','#06041e','#1d1760','#3b2b8e')}${glow('nb1','#ff7ec8')}${glow('nb2','#6cc6ff')}</defs>
  <rect width="400" height="800" fill="url(#sp)"/><ellipse cx="80" cy="330" rx="220" ry="160" fill="url(#nb1)" opacity=".45"/><ellipse cx="340" cy="560" rx="220" ry="180" fill="url(#nb2)" opacity=".35"/>
  ${Array.from({length:80},(_,i)=>`<circle class="tw" style="animation-delay:${(i%9)*.3}s" cx="${(i*61)%400}" cy="${(i*113)%800}" r="${.8+(i%3)*.8}" fill="#fff"/>`).join('')}
  ${[[50,80],[300,240],[120,520],[360,700],[210,140]].map(([x,y],i)=>`<path class="tw" style="animation-delay:${i*.5}s" d="M${x} ${y-10}Q${x+2} ${y-2} ${x+10} ${y}Q${x+2} ${y+2} ${x} ${y+10}Q${x-2} ${y+2} ${x-10} ${y}Q${x-2} ${y-2} ${x} ${y-10}Z" fill="#fff6c8"/>`).join('')}
  <g transform="translate(66 170)"><circle r="34" fill="#ff8a65"/><path d="M-34 0A34 34 0 0 0 34 0Q0 14-34 0Z" fill="#e8674a"/><ellipse rx="58" ry="11" fill="none" stroke="#ffd23f" stroke-width="5" transform="rotate(-14)"/></g>
  <g transform="translate(340 330)"><circle r="22" fill="#6cc6ff"/><circle cx="-8" cy="-6" r="6" fill="#4aa3e8"/><circle cx="8" cy="8" r="4" fill="#4aa3e8"/></g>
  <circle cx="350" cy="720" r="56" fill="#8b7cf0" opacity=".45"/><circle cx="330" cy="700" r="12" fill="#7a6ae0" opacity=".5"/>`,
 party:()=>`<defs>${sky('pt','#ffd1e3','#ffe4ee','#fff1f6')}<pattern id="pdots" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="3.4" fill="#fff" opacity=".7"/><circle cx="27" cy="27" r="3.4" fill="#ffb8d2" opacity=".6"/></pattern></defs>
  <rect width="400" height="800" fill="url(#pt)"/><rect width="400" height="800" fill="url(#pdots)"/>
  ${[0,1,2].map(r=>`<path d="M-10 ${50+r*96}Q200 ${120+r*96} 410 ${50+r*96}" stroke="#c94a85" stroke-width="2.4" fill="none"/>`+Array.from({length:11},(_,i)=>{const x=i*40,y=50+r*96+Math.sin((i/10)*Math.PI)*34;return `<path d="M${x} ${y}h22l-11 22z" fill="${['#ffd23f','#6cc6ff','#6fd88a','#a395ff','#ff7a5c'][(i+r)%5]}"/>`}).join('')).join('')}
  ${[[44,380,'#ff6b6b'],[92,350,'#ffd23f'],[66,300,'#6cc6ff'],[316,370,'#6fd88a'],[362,330,'#a395ff'],[336,290,'#ff86b8']].map(([x,y,c],i)=>`<g class="bl" style="animation-delay:${i*.4}s"><path d="M${x} ${y+40}q8 40-4 90" stroke="#b07a9a" stroke-width="1.6" fill="none"/><ellipse cx="${x}" cy="${y}" rx="26" ry="32" fill="${c}"/><path d="M${x-4} ${y+31}h8l-4 7z" fill="${c}"/><ellipse cx="${x-9}" cy="${y-12}" rx="6" ry="10" fill="#fff" opacity=".45" transform="rotate(20 ${x-9} ${y-12})"/></g>`).join('')}
  <rect y="640" width="400" height="160" fill="#ffc49a"/>${Array.from({length:6},(_,i)=>`<rect y="${650+i*26}" width="400" height="2" fill="#f2a979"/>`).join('')}<rect y="632" width="400" height="12" fill="#ffd9b8"/>
  ${Array.from({length:30},(_,i)=>`<rect x="${(i*53)%400}" y="${(i*97)%620}" width="7" height="12" rx="2" fill="${['#ffd23f','#6cc6ff','#6fd88a','#a395ff','#ff7a5c'][i%5]}" transform="rotate(${i*41} ${(i*53)%400} ${(i*97)%620})" opacity=".8"/>`).join('')}`,
 book:()=>`<defs>${sky('bk','#ffc59a','#ffe2bf','#fff4de')}${glow('bs','#fff1a0')}</defs>
  <rect width="400" height="800" fill="url(#bk)"/><circle cx="90" cy="150" r="120" fill="url(#bs)"/><circle cx="90" cy="150" r="40" fill="#ffe27a"/>${cloud(230,130,0)}${cloud(40,260,1,.7)}
  <path d="M0 400Q80 320 170 370Q250 300 330 360Q370 330 400 350V800H0Z" fill="#f7d3b0"/>
  <path d="M0 470Q140 400 280 460T400 440V800H0Z" fill="#b6e59e"/>${tree(70,460,.7,'#8fd77a','#79c566')}${pine(150,448,.6,'#7cc77f')}
  <path d="M0 580Q130 530 260 580T400 560V800H0Z" fill="#8fd37a"/>${tufts(14,590,80,'#a7e08f',5)}
  ${tree(330,560,2.1,'#58bb5c','#46a44d')}${Array.from({length:10},(_,i)=>`<rect x="${i*42}" y="640" width="8" height="40" rx="3" fill="#d79a62"/>`).join('')}<rect y="648" width="400" height="6" rx="3" fill="#d79a62"/><rect y="664" width="400" height="6" rx="3" fill="#d79a62"/>
  <path d="M0 690Q140 660 260 690T400 680V800H0Z" fill="#6cc35d"/>${flowers(30,700,100,7)}${bush(40,720,1.2,'#4cae4c','#3c963f')}`
};

// v2: 갈림길 메뉴 — 위: 우주(숫자 우주), 가운데: 마을(빵빵 마을), 아래: 바다(영어 바다). 표지판이 세 방향을 가리켜요.
SCN.menu=()=>`<defs>${sky('mzs','#1c1852','#3b2f8e','#6b55c8')}${sky('mzv','#9fdcff','#c9edff','#eefaff')}${sky('mzw','#5cc6f5','#3aa6ea','#2386d6')}${glow('mzg','#c9a8ff')}</defs>
  <rect width="400" height="800" fill="url(#mzv)"/>
  <rect width="400" height="300" fill="url(#mzs)"/><ellipse cx="300" cy="120" rx="200" ry="140" fill="url(#mzg)" opacity=".5"/>
  ${Array.from({length:42},(_,i)=>`<circle class="tw" style="animation-delay:${(i%7)*.35}s" cx="${(i*89+13)%400}" cy="${(i*53+9)%250}" r="${.9+(i%3)*.7}" fill="#fff"/>`).join('')}
  ${[[40,60],[200,40],[360,200],[150,210]].map(([x,y],i)=>`<path class="tw" style="animation-delay:${i*.5}s" d="M${x} ${y-9}Q${x+1.6} ${y-1.6} ${x+9} ${y}Q${x+1.6} ${y+1.6} ${x} ${y+9}Q${x-1.6} ${y+1.6} ${x-9} ${y}Q${x-1.6} ${y-1.6} ${x} ${y-9}Z" fill="#fff3c4"/>`).join('')}
  <g transform="translate(92 130)"><path d="M-62 4A62 15 0 0 1 62 4" transform="rotate(-14)" stroke="#ffc94a" stroke-width="7" fill="none" stroke-linecap="round"/><circle r="38" fill="#ff9ec0"/><path d="M-38 6A38 38 0 0 0 38 6Q0 22-38 6Z" fill="#f07aa6" opacity=".7"/><circle cx="-12" cy="-14" r="6" fill="#ffc2d8"/><circle cx="14" cy="10" r="4" fill="#f07aa6"/><path d="M-62 4A62 15 0 0 0 62 4" transform="rotate(-14)" stroke="#ffc94a" stroke-width="7" fill="none" stroke-linecap="round"/></g>
  <circle cx="190" cy="92" r="13" fill="#7fe7ff" opacity=".9"/><circle cx="186" cy="88" r="4" fill="#fff" opacity=".5"/>
  <g transform="translate(338 150) rotate(12)"><path d="M0-52C16-38 20-12 16 28H-16C-20-12-16-38 0-52Z" fill="#f4f1fa"/><path d="M0-52C9-44 13-34 15-24H-15C-13-34-9-44 0-52Z" fill="#ff6f61"/><circle cy="-4" r="9" fill="#7fb8f0"/><circle cx="-2" cy="-6" r="3" fill="#fff" opacity=".6"/><path d="M-16 8L-28 30L-16 26ZM16 8L28 30L16 26Z" fill="#ff6f61"/><path d="M-9 28H9L0 52Z" fill="#ffc94a"/><path d="M-5 28H5L0 42Z" fill="#fff3c4"/></g>
  <path d="M-20 310Q0 262 44 280Q60 240 108 262Q140 236 176 266Q210 240 246 268Q284 238 318 266Q356 246 380 276Q414 270 420 300V330H-20Z" fill="#fff"/>
  <path d="M-20 318Q90 296 200 310T420 304V330H-20Z" fill="#e3f2ff"/>
  <path d="M0 400Q70 340 150 380Q230 330 300 372Q350 346 400 366V560H0Z" fill="#cdeccb"/>
  <path d="M0 450Q110 400 210 440T400 420V580H0Z" fill="#a9df8c"/>
  ${house(60,446,'#ffc9a8','#ff7a5c',.95)}${house(340,430,'#bcd8ff','#6f98f0',.9)}${house(112,470,'#fff1b8','#ffad38',.7)}${tree(18,452,.7,'#6bcf6e','#56b85c')}${tree(380,446,.6,'#6bcf6e','#56b85c')}${pine(300,446,.7,'#5cbf76')}
  <path d="M0 500Q130 466 260 494T400 484V600H0Z" fill="#86d16c"/>${tufts(10,505,30,'#9be287',2)}
  <g transform="translate(286 502)"><rect x="-4" y="-56" width="8" height="66" rx="4" fill="#b9784a"/>
   <path d="M-2-58H34L44-50L34-42H-2Z" fill="#a493ff"/><path d="M12-50l3.6-6 3.6 6-3.6-1.8z" fill="#fff3c4"/>
   <path d="M2-38H-34L-44-30L-34-22H2Z" fill="#ffc94a"/><path d="M-24-34h10v8h-10z" fill="#fff" opacity=".9"/><path d="M-27-33l8-6 8 6z" fill="#ff7a5c"/>
   <path d="M-2-18H34L44-10L34-2H-2Z" fill="#4cb4f0"/><path d="M8-10q4-4 8 0t8 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
   <ellipse cy="10" rx="20" ry="4" fill="#3a2a5a" opacity=".12"/></g>
  ${flowers(8,520,26,3)}${bush(30,520,.9,'#5cbf58','#48a64a')}
  <path d="M0 548Q100 532 200 544T400 538V600H0Z" fill="#ffe3a8"/><path d="M0 556Q100 540 200 552T400 546" stroke="#fff6dc" stroke-width="5" fill="none"/>
  <path d="M0 574Q100 560 200 570T400 566V800H0Z" fill="url(#mzw)"/>
  <path d="M0 574Q100 560 200 570T400 566" stroke="#fff" stroke-width="5" fill="none" opacity=".85"/>
  ${Array.from({length:6},(_,r)=>`<path d="M${-30+(r%2)*24} ${610+r*34}${Array.from({length:9},()=>`q12 -8 24 0t24 0`).join('')}" stroke="#fff" stroke-width="3" fill="none" opacity="${.42-r*.05}" stroke-linecap="round"/>`).join('')}
  <path d="M200 300C170 330 236 352 214 384S170 430 196 470S238 520 206 560" stroke="#f3dcae" stroke-width="22" fill="none" stroke-linecap="round" opacity=".9"/>
  <path d="M200 300C170 330 236 352 214 384S170 430 196 470S238 520 206 560" stroke="#fff3d6" stroke-width="3" stroke-dasharray="4 14" fill="none" stroke-linecap="round"/>
  <g transform="translate(70 690)"><path d="M-36 0H36L26 18H-26Z" fill="#ff7a5c"/><path d="M0 0V-46" stroke="#b9784a" stroke-width="3.4"/><path d="M3-44L28-6H3Z" fill="#fff"/><path d="M-3-36L-22-6H-3Z" fill="#ffe08a"/></g>
  <g transform="translate(330 712)"><path d="M-30 22C-34 0-14-16 4-14C20-12 28 2 30 14Z" fill="#5b8def"/><path d="M-28 20C-14 26 14 26 30 14C26 22 14 28 0 28C-14 28-24 26-28 20Z" fill="#d4e3ff"/><circle cx="10" cy="0" r="3" fill="${OL}"/><path d="M-4-14V-28M-4-28C-10-34-16-33-18-30M-4-28C2-34 8-33 10-30" stroke="#bfe8ff" stroke-width="3" fill="none" stroke-linecap="round"/></g>
  ${[[150,760,5],[170,740,3.4],[260,770,4],[40,780,3]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>`).join('')}`;

const pics=(str,scene)=>{if(!str)return '';str=String(str);if(str.trim().startsWith('<'))return str;
  return str.split(/\s+/).filter(Boolean).map(t=>scene&&t==='🚌'?`<span class="mini">${BUS()}</span>`:pic(t)).join('')};

// 추가 그림 (스토리 쪽 요청): 부엉이, 당근, 초, 문, 창문
const EXTRA={
 owl:GR(50,26)+V('path d="M24 40C24 22 36 14 50 14C64 14 76 22 76 40V70C76 84 64 92 50 92C36 92 24 84 24 70Z"','#a8743f')+V('path d="M24 26L30 12L40 20Z"','#8a5a2e',2.5)+V('path d="M76 26L70 12L60 20Z"','#8a5a2e',2.5)
  +V('ellipse cx="50" cy="70" rx="17" ry="16"','#f3d9b0',2.5)+V('circle cx="39" cy="40" r="12"','#fff',2.5)+V('circle cx="61" cy="40" r="12"','#fff',2.5)+EY(39,41,1.1)+EY(61,41,1.1)+V('path d="M46 50L54 50L50 58Z"','#ffb43a',2.5)+HL(34,26,6,3),
 carrot:GR(50,18)+V('path d="M50 34C62 34 66 44 62 56L52 90C51 93 49 93 48 90L38 56C34 44 38 34 50 34Z"','#ff8a3d')+L('M44 50h6M47 64h6M45 76h5',2.5)
  +V('path d="M50 34C44 22 40 16 34 14C42 14 48 20 50 28C52 18 58 12 66 12C60 18 56 24 50 34Z"','#4cbb5e',2.5)+HL(45,44,4,2),
 candle:GR(50,20)+V('rect x="38" y="40" width="24" height="50" rx="6"','#ff86b8')+L('M38 56l24-8M38 72l24-8',3,'#fff')+L('M50 40v-6',3)+V('path d="M50 12C58 22 58 30 50 32C42 30 42 22 50 12Z"','#ffd23f',2.5)+HL(44,50,3,6,0),
 door:GR(50,30)+V('rect x="24" y="10" width="52" height="82" rx="10"','#c9824a')+V('rect x="32" y="20" width="36" height="28" rx="6"','#b06c38',2.5)+V('rect x="32" y="56" width="36" height="28" rx="6"','#b06c38',2.5)+V('circle cx="66" cy="54" r="4"','#ffd23f',2.5)+HL(30,18,4,8,0),
 window:GR(50,32)+V('rect x="16" y="16" width="68" height="68" rx="12"','#fff4de')+V('rect x="24" y="24" width="52" height="52" rx="8"',GL,2.5)+L('M50 24v52M24 50h52',4,'#fff4de')+L('M50 24v52M24 50h52',2)+HL(34,32,6,3)
};
// v2 새 그림: 바다·우주 친구들 (dolphin robot alien ufo whale crab octopus turtle planet)
Object.assign(EXTRA,{
 dolphin:`<g transform="translate(0 10) scale(.6098)">${DOLB.replace(/<ellipse class="mouth-o"[^>]*>/,'')}</g>`,
 robot:`<g transform="translate(-12.3 3.5) scale(.76)">${ROBB.replace(/<ellipse class="mouth-o"[^>]*>/,'')}</g>`,
 alien:GR(50,22)+L('M38 30L30 14',3.4,'#5fbf5a')+L('M62 30L70 14',3.4,'#5fbf5a')+F('circle cx="30" cy="13" r="5"','#ffc94a')+F('circle cx="70" cy="13" r="5"','#ffc94a')
  +V('rect x="34" y="64" width="32" height="26" rx="13"','#76cf66')+F('ellipse cx="50" cy="78" rx="7" ry="5"','#c6f2b8')
  +V('ellipse cx="50" cy="48" rx="31" ry="25"','#8fe07a')+F('ellipse cx="40" cy="48" rx="8" ry="9.5"','#fff')+F('ellipse cx="60" cy="48" rx="8" ry="9.5"','#fff')+EY(40.6,49.5,1.05)+EY(60.6,49.5,1.05)
  +SM(50,60,5,2.6)+CK(29,58,.8)+CK(71,58,.8)+HL(36,32,8,3,-12),
 ufo:`<path d="M34 64L20 94H80L66 64Z" fill="#ffe58a" opacity=".45"/>`+V('path d="M30 52C30 30 70 30 70 52Z"',GL)+F('circle cx="50" cy="45" r="9"','#8fe07a')+EY(46.6,45,.5)+EY(53.4,45,.5)
  +V('ellipse cx="50" cy="58" rx="42" ry="13"','#a493ff')+F('ellipse cx="50" cy="52.5" rx="26" ry="4.5"','#c9bfff')+[18,34,50,66,82].map((x,i)=>`<circle cx="${x}" cy="${i%4?61:59}" r="3.4" fill="${['#ffc94a','#ff8aa3','#7fe7ff'][i%3]}"/>`).join('')+HL(40,36,6,2.6,-20),
 whale:GR(50,38,92)+V('path d="M16 57C8 51 3 42 5 32C11 36 15 40 18 45C19 37 25 32 32 32C28 40 24 49 22 57Z"','#4a7de0')
  +V('path d="M12 58C12 37 31 25 54 25C78 25 93 40 93 58C93 75 79 85 57 85H31C19 85 12 74 12 58Z"','#5b8def')+F('path d="M14 64C30 78 72 80 93 61C91 76 78 85 57 85H31C21 85 15 77 14 64Z"','#d4e3ff')
  +F('path d="M47 76C45 84 39 88 32 88C34 82 38 78 40 74Z"','#4a7de0')+EY(68,53,1.05)+L('M70 64Q78 70 87 61',2.8)+CK(62,63,.85)
  +L('M52 23V13',3,'#8fd3ff')+F('path d="M52 13C46 7 40 8 38 12C44 11 48 13 52 13Z"','#8fd3ff')+F('path d="M52 13C58 7 64 8 66 12C60 11 56 13 52 13Z"','#8fd3ff')+HL(36,36,9,3.4,-20),
 crab:GR(50,30)+L('M28 70L14 80M30 76L18 88M72 70L86 80M70 76L82 88',4,'#e5533f')+L('M30 56L22 40M70 56L78 40',5.4,'#ff6f61')
  +V('path d="M12 38C6 31 9 21 18 19C21 25 25 28 31 26C31 34 23 41 12 38Z"','#ff6f61')+V('path d="M88 38C94 31 91 21 82 19C79 25 75 28 69 26C69 34 77 41 88 38Z"','#ff6f61')
  +V('ellipse cx="50" cy="64" rx="29" ry="20"','#ff6f61')+L('M42 50V36M58 50V36',3.4,'#ff6f61')+F('circle cx="42" cy="34" r="7"','#fff')+F('circle cx="58" cy="34" r="7"','#fff')+EY(42.6,35,.85)+EY(58.6,35,.85)
  +SM(50,67,6,2.6)+CK(34,66,.8)+CK(66,66,.8)+HL(38,54,7,2.6,-12),
 octopus:GR(50,30)+[[28,'M30 60C26 72 32 82 22 88'],[42,'M42 64C40 76 44 84 38 92'],[58,'M58 64C60 76 56 84 62 92'],[72,'M70 60C74 72 68 82 78 88']].map(([x,d])=>L(d,9,'#9d7bf0')).join('')
  +V('path d="M22 52C22 29 36 15 50 15C64 15 78 29 78 52C78 62 66 68 50 68C34 68 22 62 22 52Z"','#b48cff')+F('circle cx="30" cy="40" r="2.4"','#d8c6ff')+F('circle cx="70" cy="34" r="2"','#d8c6ff')
  +EY(40,46,1.1)+EY(60,46,1.1)+SM(50,56,5,2.6)+CK(31,54,.8)+CK(69,54,.8)+HL(38,26,8,3.4,-20),
 turtle:GR(50,36)+F('ellipse cx="28" cy="78" rx="8" ry="6"','#78c466')+F('ellipse cx="68" cy="78" rx="8" ry="6"','#78c466')+F('path d="M14 70L6 74L14 76Z"','#78c466')
  +V('circle cx="84" cy="58" r="12"','#8fd47a')+EY(87,56,.75)+L('M84 64Q88 67 92 63',2.2)+CK(80,63,.55)
  +V('path d="M14 72C14 48 30 34 48 34C66 34 80 48 80 72Z"','#5fb36a')+F('path d="M38 44L48 40L58 44L58 54L48 58L38 54Z" stroke="#8bd07a" stroke-width="4" stroke-linejoin="round"','#8bd07a')
  +F('circle cx="27" cy="60" r="5.4"','#8bd07a')+F('circle cx="69" cy="60" r="5.4"','#8bd07a')+F('circle cx="48" cy="66" r="4.6"','#8bd07a')
  +V('rect x="10" y="68" width="74" height="9" rx="4.5"','#4c9c58',2.4)+HL(30,44,7,2.6,-30),
 planet:F('circle cx="84" cy="16" r="5.4"','#fff3c4')+`<path d="M6 54A44 12 0 0 1 94 54" transform="rotate(-16 50 54)" stroke="#ffc94a" stroke-width="4.6" fill="none" stroke-linecap="round"/>`
  +V('circle cx="50" cy="54" r="26"','#4fd3c4')+F('path d="M30 40C36 32 44 29 52 29" stroke="#8be6dc" stroke-width="4" fill="none" stroke-linecap="round"','none')+F('circle cx="62" cy="66" r="4"','#3bb5a8')+F('circle cx="36" cy="64" r="2.6"','#3bb5a8')
  +EY(43,54,.6)+EY(57,54,.6)+SM(50,60,3.4,2)+`<path d="M6 54A44 12 0 0 0 94 54" transform="rotate(-16 50 54)" stroke="#ffc94a" stroke-width="4.6" fill="none" stroke-linecap="round"/>`+HL(40,38,7,3,-25)
});
const picExtra=id=>EXTRA[id]?`<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${EXTRA[id]}</svg>`:null;

const picId=id=>{if(EXTRA[id])return picExtra(id);const k=KEY[id];if(!k)return null;const s=pic(k);return s&&s.startsWith('<svg')?s:null};
const SCENE_ALIAS={road:'town'};
return {ids,bus:BUS,host,scene:n=>(SCN[n]||SCN[SCENE_ALIAS[n]]||SCN.day)(),pic:picId,
  rocket:typeof ROCKETBIG!=='undefined'?ROCKETBIG:'',flame:n=>typeof FLAME!=='undefined'?FLAME(n):'',
  curtain:typeof CURTAIN!=='undefined'?CURTAIN:'',ground:typeof GROUNDSVG!=='undefined'?GROUNDSVG:''};
})();
