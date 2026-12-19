/* =====================================================================
   art.js — 그림 전용 파일 (빵빵이, 배경 장면, 동물·탈것·물건 그림)
   이 파일만 고치면 그림이 바뀌어요. 이야기·게임 코드는 건드리지 않아도 돼요.

   약속 (engine이 쓰는 것):
     ART.bus(cls)    → 빵빵이 SVG 문자열. 말할 때 입이 움직이도록
                       .mouth / .mouth-o / .eyes / .iris / .brows 클래스를 유지해 주세요.
     ART.scene(name) → 배경 SVG 속 내용 (viewBox 0 0 400 800, 가운데 기준으로 잘려 꽉 채움)
                       이름: day night space party book zoo farm road sea
     ART.pic(id)     → 그림 SVG 문자열 (정사각형 viewBox 권장). 아직 없으면 null →
                       ART.ids[id] 이모지로 대신 보여줘요.
     ART.ids         → 이야기에서 쓰는 그림 id 전체 목록 (id: 대체 이모지)
   ===================================================================== */
window.ART=(()=>{
const ids={
 // 탈것
 bus:'🚌',car:'🚗',taxi:'🚕','police-car':'🚓','fire-truck':'🚒',ambulance:'🚑',truck:'🚚',train:'🚂',plane:'✈️',boat:'⛵',bike:'🚲',helicopter:'🚁',rocket:'🚀',
 // 동물
 dog:'🐶',cat:'🐱',rabbit:'🐰',bear:'🐻',lion:'🦁',tiger:'🐯',elephant:'🐘',giraffe:'🦒',monkey:'🐵',penguin:'🐧',pig:'🐷',cow:'🐮',horse:'🐴',chicken:'🐔',chick:'🐥',duck:'🦆',frog:'🐸',fish:'🐟',owl:'🦉',
 // 물건·음식
 ball:'⚽',apple:'🍎',banana:'🍌',strawberry:'🍓',carrot:'🥕',milk:'🥛',cake:'🎂',balloon:'🎈',gift:'🎁',candle:'🕯️',egg:'🥚',star:'⭐',moon:'🌙',saturn:'🪐',earth:'🌍',sun:'☀️',flower:'🌸',water:'💦',
 // 가림막·소품 (눌러서 열면 누가 나와요)
 door:'🚪',bush:'🌳',window:'🪟',box:'📦',house:'🏠',flame:'🔥'
};

/* ---------- 빵빵이 ---------- */
const BUS=(cls='')=>`<svg class="bus ${cls}" viewBox="0 0 160 122" aria-hidden="true">
 <defs><clipPath id="bb"><rect x="8" y="18" width="144" height="82" rx="28"/></clipPath></defs>
 <ellipse cx="80" cy="115" rx="64" ry="5" fill="rgba(0,0,0,.13)"/>
 <rect x="42" y="6" width="48" height="16" rx="8" fill="#ff6b4a"/><text x="66" y="18" text-anchor="middle" font-size="11" font-family="Jua,sans-serif" fill="#fff">빵빵</text>
 <g clip-path="url(#bb)"><rect x="8" y="18" width="144" height="82" fill="#ffc52e"/><rect x="8" y="72" width="144" height="14" fill="#ff8a3d"/><rect x="8" y="86" width="144" height="14" fill="#ffd970"/></g>
 <rect x="8" y="18" width="144" height="82" rx="28" fill="none" stroke="#e8a300" stroke-width="2"/>
 <rect x="18" y="30" width="24" height="26" rx="9" fill="#bfe8ff"/><path d="M23 36 l8 -3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
 <rect x="48" y="30" width="24" height="26" rx="9" fill="#bfe8ff"/><path d="M53 36 l8 -3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
 <rect x="78" y="30" width="14" height="40" rx="6" fill="#ffb000"/>
 <rect x="98" y="24" width="50" height="46" rx="16" fill="#dff4ff" stroke="#e8a300" stroke-width="2"/>
 <g class="brows"><path d="M104 30 Q112 25 120 30" stroke="#2a2140" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M126 30 Q134 25 142 30" stroke="#2a2140" stroke-width="3" fill="none" stroke-linecap="round"/></g>
 <g class="eyes"><ellipse cx="112" cy="45" rx="9" ry="11" fill="#fff" stroke="#2a2140" stroke-width="2"/><ellipse cx="134" cy="45" rx="9" ry="11" fill="#fff" stroke="#2a2140" stroke-width="2"/>
  <g class="iris"><circle cx="114" cy="47" r="6" fill="#2a2140"/><circle cx="136" cy="47" r="6" fill="#2a2140"/><circle cx="116" cy="44" r="2.3" fill="#fff"/><circle cx="138" cy="44" r="2.3" fill="#fff"/></g></g>
 <ellipse cx="104" cy="62" rx="5" ry="3" fill="#ff9db3"/><ellipse cx="143" cy="62" rx="5" ry="3" fill="#ff9db3"/>
 <path class="mouth" d="M112 77 Q123 88 134 77" stroke="#2a2140" stroke-width="3.5" fill="#ff7a8a" stroke-linejoin="round"/>
 <ellipse class="mouth-o" cx="123" cy="80" rx="7" ry="6" fill="#2a2140"/>
 <circle cx="150" cy="80" r="5" fill="#fff4a8" stroke="#e8a300" stroke-width="1.5"/>
 <path d="M148 30 L157 24" stroke="#2a2140" stroke-width="2.5" stroke-linecap="round"/><rect x="154" y="17" width="6" height="10" rx="3" fill="#2a2140"/>
 <g class="wheel"><circle cx="40" cy="100" r="15" fill="#2a2140"/><circle cx="40" cy="100" r="6.5" fill="#cfd3e6"/><circle cx="40" cy="100" r="2" fill="#2a2140"/></g>
 <g class="wheel"><circle cx="118" cy="100" r="15" fill="#2a2140"/><circle cx="118" cy="100" r="6.5" fill="#cfd3e6"/><circle cx="118" cy="100" r="2" fill="#2a2140"/></g>
</svg>`;


/* ---------- 배경 장면 ---------- */
const cloud=(x,y,k)=>`<g class="cl" style="animation-delay:${-k*9}s"><g transform="translate(${x} ${y})"><circle r="18" fill="#fff"/><circle cx="20" cy="-8" r="22" fill="#fff"/><circle cx="44" r="17" fill="#fff"/><rect x="0" y="0" width="44" height="17" fill="#fff"/></g></g>`;
const tree=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="0" width="10" height="26" rx="4" fill="#9a6a3a"/><circle cy="-10" r="22" fill="#3fae58"/><circle cx="-12" cy="0" r="14" fill="#4cc064"/><circle cx="12" cy="-2" r="15" fill="#46b85e"/></g>`;
const house=(x,y,c,r)=>`<g transform="translate(${x} ${y})"><rect x="-22" y="-26" width="44" height="34" rx="4" fill="${c}"/><path d="M-28 -24 L0 -48 L28 -24 Z" fill="${r}"/><rect x="-6" y="-10" width="12" height="18" rx="3" fill="#7a4b2a"/><rect x="-18" y="-20" width="9" height="9" rx="2" fill="#dff4ff"/><rect x="9" y="-20" width="9" height="9" rx="2" fill="#dff4ff"/></g>`;
const flowers=n=>Array.from({length:n},(_,i)=>{const x=(i*97)%400,y=560+((i*53)%230);return `<circle cx="${x}" cy="${y}" r="4" fill="${['#ff86b8','#ffd23f','#fff','#a395ff'][i%4]}"/>`}).join('');
const SCN={
 day:()=>`<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc6ff"/><stop offset=".55" stop-color="#d6f1ff"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#sk)"/><circle cx="330" cy="110" r="42" fill="#ffd23f"/><circle cx="330" cy="110" r="58" fill="#ffd23f" opacity=".25"/>
  ${cloud(40,120,0)}${cloud(220,200,1)}${cloud(-40,290,2)}
  <path d="M0 430 Q90 360 200 420 T400 400 V800 H0Z" fill="#9be08a"/>
  ${house(70,425,'#ff8a65','#d84e3c')}${house(300,415,'#7fb2ff','#3c6fd8')}${tree(160,410,.8)}${tree(360,420,.7)}
  <path d="M0 520 Q120 460 240 520 T400 500 V800 H0Z" fill="#6fcf6a"/>
  <path d="M170 800 C160 700 260 650 220 560 S120 480 210 430" stroke="#e2d2ad" stroke-width="44" fill="none" stroke-linecap="round"/>
  <path d="M170 800 C160 700 260 650 220 560 S120 480 210 430" stroke="#fff" stroke-width="4" stroke-dasharray="14 16" fill="none"/>
  ${tree(40,560)}${tree(350,600,1.1)}${tree(80,700,1.2)}${tree(330,740)}${flowers(26)}`,
 night:()=>`<defs><linearGradient id="nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151244"/><stop offset=".6" stop-color="#3d3289"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#nk)"/><circle cx="310" cy="120" r="40" fill="#fff4c2"/><circle cx="326" cy="108" r="36" fill="#211b5c"/>
  ${Array.from({length:40},(_,i)=>`<circle class="tw" style="animation-delay:${(i%7)*.4}s" cx="${(i*83)%400}" cy="${(i*47)%380}" r="${1+(i%3)}" fill="#fff"/>`).join('')}
  <path d="M0 440 Q110 380 220 440 T400 420 V800 H0Z" fill="#2c5f55"/>
  <g transform="translate(90 450)"><rect x="-40" y="-50" width="80" height="60" fill="#c0392b"/><path d="M-48 -48 L0 -86 L48 -48Z" fill="#922b21"/><rect x="-14" y="-24" width="28" height="34" fill="#7b241c"/><path d="M-14 -24 L14 10 M14 -24 L-14 10" stroke="#f5d7a1" stroke-width="3"/></g>
  <path d="M0 540 Q140 490 260 540 T400 520 V800 H0Z" fill="#234c44"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${i*36}" y="560" width="8" height="40" fill="#8a6a4a"/>`).join('')}<rect x="0" y="570" width="400" height="6" fill="#8a6a4a"/><rect x="0" y="588" width="400" height="6" fill="#8a6a4a"/>`,
 space:()=>`<defs><linearGradient id="sp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07051f"/><stop offset="1" stop-color="#352b85"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#sp)"/>
  ${Array.from({length:70},(_,i)=>`<circle class="tw" style="animation-delay:${(i%9)*.3}s" cx="${(i*61)%400}" cy="${(i*113)%800}" r="${.8+(i%3)*.8}" fill="#fff"/>`).join('')}
  <circle cx="70" cy="140" r="34" fill="#ff8a65"/><ellipse cx="70" cy="140" rx="56" ry="10" fill="none" stroke="#ffd23f" stroke-width="5"/>
  <circle cx="340" cy="300" r="22" fill="#6cc6ff"/><circle cx="330" cy="292" r="6" fill="#3c8fd8"/><circle cx="320" cy="660" r="60" fill="#8b7cf0" opacity=".6"/>`,
 party:()=>`<rect width="400" height="800" fill="#ffe3ef"/><rect y="520" width="400" height="280" fill="#ffc6dc"/>
  ${Array.from({length:3},(_,r)=>`<path d="M0 ${60+r*60} Q200 ${110+r*60} 400 ${60+r*60}" stroke="#d6407f" stroke-width="2" fill="none"/>`+Array.from({length:10},(_,i)=>`<path d="M${i*42+6} ${66+r*60+Math.sin(i/3)*14} l14 0 l-7 18z" fill="${['#ffd23f','#6cc6ff','#6fd88a','#a395ff'][(i+r)%4]}"/>`).join('')).join('')}
  ${[[60,330,'#ff6b6b'],[110,300,'#ffd23f'],[300,320,'#6cc6ff'],[350,290,'#6fd88a']].map(([x,y,c])=>`<g class="bl"><path d="M${x} ${y+38} q6 40 -4 80" stroke="#888" fill="none"/><ellipse cx="${x}" cy="${y}" rx="26" ry="32" fill="${c}"/></g>`).join('')}
  <rect x="80" y="600" width="240" height="18" rx="6" fill="#fff"/><rect x="110" y="618" width="10" height="120" fill="#fff"/><rect x="280" y="618" width="10" height="120" fill="#fff"/>`,
 book:()=>`<defs><linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd7a8"/><stop offset=".6" stop-color="#fff1d6"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#bk)"/>${cloud(30,140,0)}${cloud(250,220,1)}
  <path d="M0 470 Q140 400 280 460 T400 440 V800 H0Z" fill="#b6e59e"/><path d="M0 580 Q130 530 260 580 T400 560 V800 H0Z" fill="#8fd37a"/>
  ${tree(330,470,2.2)}${tree(60,560,1.3)}${flowers(34)}`
};
Object.assign(SCN,{
 zoo:()=>`<defs><linearGradient id="zk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0ff"/><stop offset=".55" stop-color="#e3f6ff"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#zk)"/><circle cx="60" cy="110" r="36" fill="#ffd23f"/>${cloud(150,130,0)}${cloud(-30,240,1)}
  <path d="M0 420 Q120 360 240 410 T400 390 V800 H0Z" fill="#a8dd7c"/>${tree(40,400,1.1)}${tree(360,395,1.3)}
  <g transform="translate(200 360)"><rect x="-70" y="0" width="140" height="30" rx="8" fill="#ff8a3d"/><rect x="-62" y="30" width="10" height="70" fill="#c46a2a"/><rect x="52" y="30" width="10" height="70" fill="#c46a2a"/></g>
  <path d="M0 520 Q140 480 260 520 T400 505 V800 H0Z" fill="#86cf63"/>
  ${Array.from({length:14},(_,i)=>`<rect x="${i*30}" y="610" width="6" height="46" rx="3" fill="#b98a55"/>`).join('')}<rect x="0" y="620" width="400" height="6" fill="#b98a55"/>${flowers(20)}`,
 farm:()=>`<defs><linearGradient id="fk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ff"/><stop offset=".55" stop-color="#fff3d1"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#fk)"/><circle cx="320" cy="120" r="40" fill="#ffd23f"/>${cloud(30,150,0)}${cloud(220,240,1)}
  <path d="M0 440 Q110 380 220 440 T400 420 V800 H0Z" fill="#b9e27c"/>
  <g transform="translate(300 440)"><rect x="-44" y="-56" width="88" height="66" fill="#d9483b"/><path d="M-52 -54 L0 -96 L52 -54Z" fill="#a8322a"/><rect x="-16" y="-28" width="32" height="38" fill="#fff4dc"/><path d="M-16 -28 L16 10 M16 -28 L-16 10" stroke="#d9483b" stroke-width="3"/></g>
  <path d="M0 540 Q140 500 260 540 T400 525 V800 H0Z" fill="#9fd36a"/>
  ${Array.from({length:12},(_,i)=>`<rect x="${i*36}" y="560" width="8" height="40" fill="#c9965e"/>`).join('')}<rect x="0" y="570" width="400" height="6" fill="#c9965e"/><rect x="0" y="588" width="400" height="6" fill="#c9965e"/>${flowers(18)}`,
 road:()=>`<defs><linearGradient id="rk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc6ff"/><stop offset=".55" stop-color="#d6f1ff"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#rk)"/><circle cx="330" cy="110" r="40" fill="#ffd23f"/>${cloud(40,140,0)}${cloud(230,220,1)}
  <path d="M0 400 Q100 350 200 395 T400 380 V800 H0Z" fill="#9be08a"/>${house(70,400,'#ff8a65','#d84e3c')}${house(330,390,'#7fb2ff','#3c6fd8')}${tree(200,395,.8)}
  <rect y="470" width="400" height="10" fill="#6fcf6a"/><rect y="480" width="400" height="170" fill="#8d96a3"/>
  ${Array.from({length:8},(_,i)=>`<rect x="${i*56+8}" y="560" width="32" height="8" rx="4" fill="#fff"/>`).join('')}
  <rect y="650" width="400" height="150" fill="#6fcf6a"/>
  <g transform="translate(60 470)"><rect x="-3" y="-80" width="6" height="80" fill="#5a5a6a"/><circle cy="-88" r="16" fill="#2f7bff"/><text y="-82" text-anchor="middle" font-size="16" fill="#fff" font-family="Jua,sans-serif">🚏</text></g>${flowers(14)}`,
 sea:()=>`<defs><linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cc2ff"/><stop offset=".5" stop-color="#d9f3ff"/></linearGradient></defs>
  <rect width="400" height="800" fill="url(#sk2)"/><circle cx="320" cy="110" r="40" fill="#ffd23f"/>${cloud(20,160,0)}${cloud(210,230,1)}
  <rect y="430" width="400" height="200" fill="#3aa6e8"/>${Array.from({length:10},(_,i)=>`<path d="M${i*44} ${470+(i%3)*40} q11 -8 22 0 t22 0" stroke="#bfe8ff" stroke-width="4" fill="none"/>`).join('')}
  <path d="M0 620 Q200 580 400 620 V800 H0Z" fill="#ffe2a3"/>${flowers(8)}`
});

/* ---------- 동물·탈것·물건 그림 ----------
   그림이 생기면 PICS에 id: `<svg viewBox="0 0 100 100">…</svg>` 로 넣어 주세요. */
const PICS={};

return {ids,bus:BUS,scene:n=>(SCN[n]||SCN.day)(),pic:id=>PICS[id]||null};
})();
