/* =====================================================================
   art.js — 그림 전용 파일 (빵빵이, 배경 장면, 동물·탈것·물건 그림)
   스타일 v4 "Soft CG": 외곽선 없이 그라데이션으로 3D 입체감 (왼쪽 위 따뜻한 키 라이트, 아래 어두운 코어 그림자, 가장자리 차가운 림 라이트,
   부드러운 접지 그림자). 눈은 넘버블락스 느낌의 단순한 흰 타원 + 검은 타원 눈동자 (반짝이 없음).
   공용 그라데이션(#a4s 구, #a4v 세로, #a4x 가로, #a4edge 양끝, #a4o 그림자, #a4h 하이라이트, #a4e 흰자, #a4p 눈동자, #a4g 유리, #a4t 타이어, #a4m 금속,
   #a4hl 언덕, #a4cl 구름, #a4y 안개, #a4k 볼터치)를 처음 한 번 문서에 넣고 모든 그림이 같이 써요. 필터(blur)는 쓰지 않아요 (아이폰 성능).
   진행자 셋·배경(menu day town sea space night party)·ART.title은 새로 그림, 나머지 그림은 공용 음영/눈으로 다시 칠함.
   자세한 가이드: /mnt/project-files/edu-site/art4/STYLE.md (v3: art3/STYLE.md, v2: art2/STYLE.md)

   약속 (engine이 쓰는 것):
     ART.bus(cls)    → 빵빵이 SVG (viewBox 0 0 164 128). 클래스 .bus .mouth .mouth-o .eyes .iris .brows .wheel
                       입·눈 기준점은 transform-box:fill-box; transform-origin:center (아래 주입 CSS).
     ART.host(id)    → 세계별 진행자 SVG (viewBox 0 0 164 128, class "bus host host-<id>"): 'bus' 빵빵이, 'dolphin' 돌돌이, 'robot' 삐삐.
                       모두 .eyes .iris .brows .mouth .mouth-o 가 있고, 기준점은 CSS transform-box:fill-box 로 각 부분의 가운데예요.
     ART.scene(name) → 배경 SVG 속 내용 (viewBox 0 0 400 800). 그린 것: day town night space party book zoo farm sea menu (road는 town과 같은 그림)
                       menu: 위 우주 / 가운데 마을 / 아래 바다, 표지판이 세 곳을 가리켜요.
     ART.pic(id)     → 그림 SVG 문자열 (class="art", viewBox 0 0 100 100, 정사각형) 또는 null.
     ART.title(id)   → 'ko' | 'en' | 'num' 메뉴 버튼 글씨 SVG ("한글 모험" "영어 모험" "숫자 모험", viewBox 0 0 300 80, 획으로 그린 입체 글씨). 그 밖의 id → null
     ART.ids         → 그림 id 목록 (id: 대체 이모지)
     ART.rocket, ART.flame(n 0~3), ART.curtain, ART.ground → 로켓 게임·창문 가림막용 큰 그림

   그림 안에서 쓰는 CSS 클래스: .bus(와 속 클래스) .art .cl(구름 흐름) .tw(별 반짝) .rk .flame .curt
   이 파일이 처음 실행될 때 #a4* (와 예전 #av/#glass/#k3s) 그라데이션 <defs>와 위 클래스용 <style>을 문서에 넣어요.
   ===================================================================== */

(function(){try{const d=document.createElement('div');d.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><radialGradient id="a4s" cx=".42" cy=".38" r=".7" fx=".32" fy=".24"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".16" stop-color="#fff" stop-opacity=".24"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".64" stop-color="#1b0f45" stop-opacity=".05"/><stop offset=".86" stop-color="#1b0f45" stop-opacity=".3"/><stop offset=".97" stop-color="#1b0f45" stop-opacity=".2"/><stop offset="1" stop-color="#cfe2ff" stop-opacity=".3"/></radialGradient><linearGradient id="a4v" x1="0" y1="0" x2=".18" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".09" stop-color="#fff" stop-opacity=".16"/><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#1b0f45" stop-opacity=".04"/><stop offset=".93" stop-color="#1b0f45" stop-opacity=".28"/><stop offset="1" stop-color="#1b0f45" stop-opacity=".36"/></linearGradient><linearGradient id="a4x" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".82" stop-color="#1b0f45" stop-opacity="0"/><stop offset="1" stop-color="#1b0f45" stop-opacity=".16"/></linearGradient><radialGradient id="a4o"><stop offset="0" stop-color="#1b0f45" stop-opacity=".42"/><stop offset=".45" stop-color="#1b0f45" stop-opacity=".2"/><stop offset="1" stop-color="#1b0f45" stop-opacity="0"/></radialGradient><radialGradient id="a4h"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="a4k"><stop offset="0" stop-color="#ff5d8a" stop-opacity=".42"/><stop offset="1" stop-color="#ff5d8a" stop-opacity="0"/></radialGradient><radialGradient id="a4e" cx=".5" cy=".64" r=".64"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#fbfaff"/><stop offset=".9" stop-color="#dedbee"/><stop offset="1" stop-color="#c9c4e0"/></radialGradient><radialGradient id="a4p" cx=".42" cy=".36" r=".7"><stop offset="0" stop-color="#3b3766"/><stop offset=".55" stop-color="#17142e"/><stop offset="1" stop-color="#0b0a18"/></radialGradient><linearGradient id="a4g" x1="0" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="#a9cbff"/><stop offset=".32" stop-color="#4d62bc"/><stop offset=".72" stop-color="#262d72"/><stop offset="1" stop-color="#1b1f57"/></linearGradient><radialGradient id="a4t" cx=".45" cy=".42" r=".6"><stop offset="0" stop-color="#5d5888"/><stop offset=".6" stop-color="#3a3558"/><stop offset=".84" stop-color="#26223f"/><stop offset="1" stop-color="#121026"/></radialGradient><linearGradient id="a4m" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#e2e4f4"/><stop offset=".56" stop-color="#b4b8d4"/><stop offset="1" stop-color="#8a8eb0"/></linearGradient><linearGradient id="a4hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset=".08" stop-color="#fff" stop-opacity=".1"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0d2a66" stop-opacity=".24"/></linearGradient><linearGradient id="a4cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f7fbff"/><stop offset="1" stop-color="#bccfee"/></linearGradient><linearGradient id="a4edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b0f45" stop-opacity=".26"/><stop offset=".06" stop-color="#1b0f45" stop-opacity="0"/><stop offset=".9" stop-color="#1b0f45" stop-opacity="0"/><stop offset="1" stop-color="#1b0f45" stop-opacity=".3"/></linearGradient><linearGradient id="a4y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient><linearGradient id="av" x1=".2" y1="0" x2=".45" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".30"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#3a1e4a" stop-opacity="0"/><stop offset="1" stop-color="#3a1e4a" stop-opacity=".16"/></linearGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset=".22" stop-color="#4d5ab0"/><stop offset=".22" stop-color="#2f3778"/></linearGradient>
<linearGradient id="k3s" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".64" stop-color="#2a1660" stop-opacity="0"/><stop offset=".64" stop-color="#2a1660" stop-opacity=".26"/></linearGradient>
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
const VO=(el,w=3)=>`<${el} fill="url(#a4s)"/>`; // v4: soft 3D form shading overlay (key light upper-left, core shadow, cool rim)
const V=(el,c,w=3)=>F(el,c)+VO(el,w);
const L=(d,w=3,c=OL)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${c===OL?(w*.82).toFixed(2):w}" stroke-linecap="round" stroke-linejoin="round"${c===OL?' stroke-opacity=".9"':''}/>`;
const LL=(d,c,w=4)=>L(d,w,c);
const HL=(x,y,rx,ry,r=-30)=>`<ellipse cx="${x}" cy="${y}" rx="${rx*1.3}" ry="${ry*1.3}" fill="url(#a4h)" opacity=".75" transform="rotate(${r} ${x} ${y})"/>`;
const EY=(x,y,s=1)=>EYE(x,y,4.4*s,5.4*s);
const CK=(x,y,s=1)=>`<ellipse cx="${x}" cy="${y}" rx="${6*s}" ry="${4*s}" fill="url(#a4k)"/>`;
const SM=(x,y,w=6,t=2.6)=>L(`M${x-w} ${y}Q${x} ${y+w*.9} ${x+w} ${y}`,t);
const MI=s=>`<g transform="matrix(-1 0 0 1 100 0)">${s}</g>`;
const GR=(x=50,w=30,y=93)=>`<ellipse cx="${x}" cy="${y}" rx="${w*1.08}" ry="5.4" fill="url(#a4o)"/>`;
const WH=(x,y,r=9.5)=>WK(x,y,r);
const GL='url(#a4g)';
const BUMP=(cx,cy,r,n,k=1,lg=0)=>{let d='';const c=(r*Math.sin(Math.PI/n)*k).toFixed(1);
  for(let i=0;i<=n;i++){const a=i/n*Math.PI*2-Math.PI/2,x=(cx+r*Math.cos(a)).toFixed(1),y=(cy+r*Math.sin(a)).toFixed(1);d+=i?`A${c} ${c} 0 ${lg} 1 ${x} ${y}`:`M${x} ${y}`}return d+'Z'};
const STAR=(cx,cy,ro,ri,n=5)=>{let d='';for(let i=0;i<n*2;i++){const r=i%2?ri:ro,a=i/n*Math.PI-Math.PI/2;d+=(i?'L':'M')+(cx+r*Math.cos(a)).toFixed(1)+' '+(cy+r*Math.sin(a)).toFixed(1)}return d+'Z'};
const FACE=(x,y,s=1)=>EY(x-7*s,y,.8*s)+EY(x+7*s,y,.8*s)+SM(x,y+7*s,4*s,2.4)+CK(x-12*s,y+5*s,.7*s)+CK(x+12*s,y+5*s,.7*s);

/* =====================================================================
   v3 characters: "Kurzgesagt-like flat" (original designs). Guide: /mnt/project-files/edu-site/art3/STYLE.md
   No outlines. Each shape = flat base + one flat darker shadow (crescent on ellipses, hard diagonal step on paths via #k3s)
   + faint rim light on the lit (upper-left) side. Eyes: small ink dots (pics) or white ovals + ink pupils (hosts, vehicles).
   ===================================================================== */
/* v4 eye: white oval sclera (soft lid shading) + one plain dark oval pupil. No catch-lights. dx/dy = gaze offset */
const EYE=(x,y,rx,ry,dx=rx*.12,dy=ry*.1,k=.52)=>`<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="url(#a4e)"/><ellipse cx="${n1(x+dx)}" cy="${n1(y+dy)}" rx="${n1(rx*k)}" ry="${n1(ry*k*1.02)}" fill="url(#a4p)"/>`;
const INK='#1d1838',MOUTH='#5a1d3a',TONGUE='#ff6f91';
const KMIX=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const DK=(c,t=.3)=>/^#[0-9a-f]{6}$/i.test(c)?KMIX(c,'#2a1660',t):c;
const LT=(c,t=.35)=>/^#[0-9a-f]{6}$/i.test(c)?KMIX(c,'#ffffff',t):c;
const n1=v=>+v.toFixed(2);
/* crescent = ellipse minus a copy of itself shifted by k toward (lx,ly) — the part away from that direction */
const CRS=(cx,cy,rx,ry,k,lx,ly)=>{const l=Math.hypot(lx,ly);lx/=l;ly/=l;const mx=lx*k/2,my=ly*k/2,h=Math.sqrt(1-k*k/4),nx=-ly,ny=lx;
  const P=(X,Y)=>`${n1(cx+X*rx)} ${n1(cy+Y*ry)}`;
  return `M${P(mx+nx*h,my+ny*h)}A${rx} ${ry} 0 1 1 ${P(mx-nx*h,my-ny*h)}A${rx} ${ry} 0 0 0 ${P(mx+nx*h,my+ny*h)}Z`};
/* O: shaded ellipse. k = shadow depth (0..1 of radius), r = rim light */
const O=(cx,cy,rx,ry,c,k=.26,r=1)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#a4s)"${k?'':' opacity=".8"'}/>`;
/* R: shaded rounded rect — dark base with the lit colour inset toward the upper-left */
const R=(x,y,w,h,rr,c,s=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="url(#a4v)"/>`+(w>14?`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="url(#a4x)"/>`:'');
const K=(d,w=2.4,c=INK,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o<1?` opacity="${o}"`:''}/>`;
const E=(x,y,s=1)=>EYE(x,y,4.3*s,5.2*s);
const WE=(x,y,s=1,dx=.6)=>EYE(x,y,3.7*s,4.5*s,dx*s);
const SMK=(x,y,w=5,t=2.3)=>K(`M${x-w} ${y}Q${x} ${y+w*.85} ${x+w} ${y}`,t);
const BL=(x,y,s=1)=>`<ellipse cx="${x}" cy="${y}" rx="${n1(5.4*s)}" ry="${n1(3.6*s)}" fill="url(#a4k)"/>`;
const GK=(x=50,w=30,y=93)=>`<ellipse cx="${x}" cy="${y}" rx="${n1(w*1.08)}" ry="5.2" fill="url(#a4o)"/>`;
const WK=(x,y,r=9.5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#a4t)"/><circle cx="${x}" cy="${y}" r="${n1(r*.5)}" fill="url(#a4m)"/><circle cx="${x}" cy="${y}" r="${n1(r*.5)}" fill="none" stroke="#6a6e94" stroke-width="${n1(r*.07)}" opacity=".6"/><circle cx="${x}" cy="${y}" r="${n1(r*.16)}" fill="#8a8eb0"/>`;
const GLS='#2f3778',GLR='#4d5ab0';
const WIN=(d,refl)=>`<path d="${d}" fill="url(#a4g)"/>`+(refl?`<path d="${refl}" fill="#fff" opacity=".22"/>`:'');
const P3={sun:'#ffbf1f',orange:'#ff7a1a',coral:'#ff4f5e',red:'#f03a4f',pink:'#ff8fb5',sky:'#3d8bff',cyan:'#36c6ff',teal:'#17b8a6',green:'#36bf5c',lime:'#8fd94a',violet:'#8a6cff',indigo:'#2f3778',brown:'#a8603a',tan:'#e9a058',cream:'#fff0d8',white:'#f7f4ff',grey:'#c9cbe6'};

/* ---------- vehicles (v3) ---------- */
const CARB='M8 70C8 59 14 55 24 53L32 37C34 33 38 31 44 31H63C69 31 73 34 76 39L84 53C92 55 94 61 94 70C94 76 91 79 86 79H15C10 79 8 76 8 70Z';
const carK=(c,extra='',top='')=>GK(50,42,90)+top+V(`path d="${CARB}"`,c)+extra+
  WIN('M35 51L40 39C41 37 43 36 45 36H53V51Z','M41 37.5L44 36H48L41 51H36Z')+WIN('M58 36H63C66 36 69 37 70 39L76 51H58Z','M62 36H66L60 51H58V39Z')+
  WE(63.5,44,.75)+WE(70.5,44.5,.68)+`<rect x="46" y="57" width="6" height="2.4" rx="1.2" fill="${DK(c,.4)}"/>`+
  O(89,62,3.6,3.6,'#fff4c2',0,0)+`<circle cx="89" cy="62" r="7" fill="#fff4c2" opacity=".25"/>`+`<rect x="5" y="70" width="8" height="5" rx="2.5" fill="${P3.grey}"/>`+WK(28,79,10)+WK(73,79,10);
const K3={
car:carK(P3.coral),
taxi:carK(P3.sun,[0,1,2,3,4,5].map(i=>`<rect x="${20+i*9}" y="${i%2?60:63}" width="4.5" height="3" fill="${INK}" opacity=".75"/>`).join(''),R(42,23,17,9,3,'#fff')+`<rect x="45.5" y="26" width="10" height="3" rx="1.5" fill="${P3.orange}"/>`),
'police-car':carK(P3.sky,`<path d="M30 55H82L84 66H28Z" fill="#fff"/>`,R(40,24,10,8,3,P3.coral)+R(49,24,10,8,3,P3.cyan)),
'fire-truck':GK(50,42,90)+R(10,27,50,6,3,'#e4e6f6')+K('M18 27V33M26 27V33M34 27V33M42 27V33M50 27V33',2,'#a9addb')+
  V('path d="M8 43H62V39C62 36 64 34 68 34H80C84 34 87 37 88 41L93 54V74C93 77 91 79 88 79H12C9 79 8 77 8 74Z"',P3.red)+
  WIN('M67 38.5H79C81 38.5 82.5 40 83.5 42L87.5 54H67Z','M72 38.5H76L70 54H67Z')+WE(73,46,.7)+WE(80,46.5,.64)+`<rect x="8" y="61" width="85" height="4" fill="#fff" opacity=".9"/>`+
  R(14,46,16,10,2.5,'#ff8a5e')+R(34,46,16,10,2.5,'#ff8a5e')+R(70,27,9,7,3,P3.cyan)+O(90,68,3,3,'#fff4c2',0,0)+WK(24,79)+WK(46,79)+WK(77,79),
ambulance:GK(50,42,90)+R(40,22,11,9,3.5,P3.coral)+
  V('path d="M8 36C8 32 11 30 15 30H66C70 30 73 32 75 35L86 50C91 52 93 56 93 62V74C93 77 91 79 88 79H12C9 79 8 77 8 74Z"','#f7f4ff')+
  WIN('M67.5 36C69.5 36 70.8 37 71.8 38.5L80.5 50.5H67.5Z','M70 36.5H72L68.5 46V38Z')+WE(71.5,44,.62)+WE(77,45,.55)+`<rect x="8" y="60" width="85" height="5" fill="${P3.coral}"/>`+
  `<path d="M33 37H42V43H48V52H42V58H33V52H27V43H33Z" fill="${P3.coral}"/>`+O(89,67,3,3,'#fff4c2',0,0)+WK(26,79)+WK(73,79),
truck:GK(50,42,90)+R(6,28,58,47,6,P3.orange)+K('M20 36V67M34 36V67M48 36V67',2.4,DK(P3.orange,.18))+
  V('path d="M64 43H80C84 43 86 45 88 49L93 60V74C93 77 91 79 88 79H62V45C62 44 63 43 64 43Z"',P3.sky)+WIN('M67 47H79C81 47 82.5 48.5 83.5 50.5L87 59.5H67Z','M71 47H75L69 59.5H67Z')+
  WE(73,53.5,.62)+WE(79,54,.56)+O(90,68,3,3,'#fff4c2',0,0)+WK(20,79)+WK(46,79)+WK(77,79),
bus:GK(50,44,90)+R(22,23,44,8,4,'#2a9d55')+V('rect x="6" y="29" width="88" height="49" rx="13"',P3.green)+
  `<rect x="6" y="62" width="88" height="5" fill="${P3.sun}"/>`+[12,30,48].map(x=>WIN(`M${x+4} 37H${x+10}Q${x+14} 37 ${x+14} 41V50Q${x+14} 54 ${x+10} 54H${x+4}Q${x} 54 ${x} 50V41Q${x} 37 ${x+4} 37Z`,`M${x+6} 37H${x+10}L${x+3} 54H${x}V44Z`)).join('')+
  R(63,37,9,36,3,'#2a9d55')+WIN('M76 36H84C88 36 90 40 90 44V56H76Z','M80 36H84L77 54V39Z')+WE(80.5,46,.62)+WE(86,46.5,.56)+WK(24,78)+WK(76,78),
train:GK(50,42,90)+O(72,20,6,6,'#fff',.2,0)+O(82,12,4.4,4.4,'#fff',.2,0)+O(90,6,3,3,'#fff',.2,0)+
  V('path d="M64 43L62 27H76L74 43Z"','#3a3f80')+R(8,27,28,47,6,P3.coral)+R(5,22,34,8,4,'#3a3f80')+WIN('M18 35H26Q30 35 30 39V44Q30 48 26 48H18Q14 48 14 44V39Q14 35 18 35Z','M20 35H24L17 48H14V40Z')+
  R(34,42,52,31,11,P3.sky)+`<rect x="44" y="42.5" width="5" height="30" fill="${P3.sun}"/>`+
  V('path d="M86 64L95 78H86Z"',P3.sun)+R(8,71,80,6,3,'#3a3f80')+E(61,53,.8)+E(72,53,.8)+SMK(66.5,60,3.6,2.1)+BL(58,59,.7)+BL(76,59,.7)+WK(20,80,8)+WK(43,80,9)+WK(67,80,9),
plane:V('path d="M42 47L55 47L47 33Q45 30.5 43 32Z"','#2f68d8')+V('path d="M13 52L7 27Q9 22.5 13.5 25L29 48Z"',P3.coral)+
  V('path d="M8 55C8 47 20 45 34 45H72C86 45 94 51 94 57C94 63 86 67 72 67H22C12 67 8 63 8 55Z"','#f7f4ff')+`<rect x="14" y="60" width="70" height="3" rx="1.5" fill="${P3.sky}"/>`+
  WIN('M72 47.5C81 47.5 88 50.5 91 55.5H72Z')+[36,46,56].map(x=>`<circle cx="${x}" cy="54" r="3.2" fill="${GLS}"/>`).join('')+
  V('path d="M40 59L60 59L48 82Q44 84.5 42 80Z"',P3.sky)+WE(78,52,.5)+WE(83.5,52.2,.46),
boat:K('M50 13V67',2.6,'#8a5a3c')+V('path d="M50 13L63 17L50 21Z"',P3.coral)+V('path d="M53.5 17Q78 40 81 63H53.5Z"','#f7f4ff')+V('path d="M46.5 25Q30 45 23 63H46.5Z"',P3.sun)+
  V('path d="M13 66H89L79 83C77 86 75 87 72 87H29C26 87 24 86 22 83Z"',P3.coral)+`<rect x="18" y="71" width="65" height="3.4" fill="#fff"/>`+
  `<path d="M6 87Q15 81 25 87T45 87T65 87T85 87Q94 82 95 88Q94 93 86 93H14Q5 93 6 87Z" fill="${P3.cyan}"/>`,
bike:GK(50,40,90)+[26,74].map(x=>`<circle cx="${x}" cy="68" r="16" fill="none" stroke="#2a2550" stroke-width="6"/>`+K(`M${x} 54V82M${x-14} 68H${x+14}`,1.4,'#a9addb')+`<circle cx="${x}" cy="68" r="3.2" fill="${P3.sun}"/>`).join('')+
  K('M26 68L41 46H68L74 68M41 46L50 68L68 46M26 68H50',4.4,P3.coral)+K('M41 46V40M68 46L66 35H75',3.4,'#3a3f80')+V('path d="M34 37H48Q48 42 41 42Q34 42 34 37Z"','#3a3f80')+O(50,68,4,4,P3.sun,0,0),
helicopter:V('path d="M31 47L8 42V51L31 57Z"',P3.sun)+K('M8 36V56',3,'#3a3f80')+V('path d="M30 53C30 39 42 33 58 33C76 33 88 43 88 57C88 67 80 71 70 71H40C34 71 30 63 30 53Z"',P3.sun)+
  WIN('M61 38C73 38 81 46 82.5 55H61Z','M64 38.5H68L62 50V40Z')+WE(68,47,.62)+WE(75,47.6,.56)+K('M50 22V33',3,'#3a3f80')+K('M14 21H86',3.6,'#3a3f80')+O(50,21,4,4,P3.coral,0,0)+
  K('M35 84H82M46 71L44 84M68 71L70 84',3,'#3a3f80'),
rocket:V('path d="M34 58L19 75L21 85L36 77Z"',P3.coral)+V('path d="M66 58L81 75L79 85L64 77Z"',P3.coral)+`<path d="M40 78Q50 101 60 78Z" fill="${P3.orange}"/><path d="M45 79Q50 92 55 79Z" fill="#ffe680"/>`+
  V('path d="M50 7C66 19 70 42 66 78H34C30 42 34 19 50 7Z"','#f7f4ff')+V('path d="M50 7C59 14 63 23 64.6 31H35.4C37 23 41 14 50 7Z"',P3.coral)+
  O(50,47,10,10,P3.sky,.2,0)+`<circle cx="50" cy="47" r="6.4" fill="${GLS}"/><path d="M46 44L50 41.5L47 50Z" fill="${GLR}"/>`+`<rect x="34.5" y="64" width="31" height="4" fill="${P3.sky}"/>`,
ufo:`<path d="M34 64L20 94H80L66 64Z" fill="#ffe58a" opacity=".4"/>`+`<path d="M30 52C30 30 70 30 70 52Z" fill="#9fe8ff" opacity=".55"/>`+O(50,46,9,9,P3.lime,.25,0)+E(46.8,45,.55)+E(53.2,45,.55)+
  O(50,58,42,13,P3.violet)+`<ellipse cx="50" cy="53" rx="26" ry="4" fill="${LT(P3.violet)}"/>`+[18,34,50,66,82].map((x,i)=>`<circle cx="${x}" cy="${i%4?62:60}" r="3.2" fill="${[P3.sun,P3.pink,'#7fe7ff'][i%3]}"/>`).join(''),

/* ---------- animals (v3) ---------- */
egg:GK(50,22)+O(50,54,28,35,'#fff1dc',.24),
dog:GK()+O(50,54,30,27,P3.tan)+`<ellipse cx="62" cy="47" rx="9" ry="8.5" fill="#c97a3c"/>`+
  V('path d="M27 30C14 28 7 44 10 62C12 72 22 72 26 64C29 56 31 42 27 30Z"','#7a4426')+V('path d="M73 30C86 28 93 44 90 62C88 72 78 72 74 64C71 56 69 42 73 30Z"','#7a4426')+
  O(50,65,15,11,P3.cream,.2,0)+`<ellipse cx="50" cy="58" rx="5.6" ry="3.9" fill="${INK}"/><circle cx="48.4" cy="56.9" r="1.3" fill="#fff"/>`+
  `<path d="M47.4 67.5Q47.4 74.5 50 74.5Q52.6 74.5 52.6 67.5Z" fill="${TONGUE}"/>`+K('M44.5 66Q47.3 69.2 50 66Q52.7 69.2 55.5 66',2.2)+E(39,49)+E(61,48)+BL(30,62)+BL(70,62),
cat:GK()+V('path d="M22 46L25 14C25 11.6 27 10.6 29 12L47 30Z"','#ff9a2a')+`<path d="M27 38L28.6 20L40 30Z" fill="#ffa8c0"/>`+
  V('path d="M78 46L75 14C75 11.6 73 10.6 71 12L53 30Z"','#ff9a2a')+`<path d="M73 38L71.4 20L60 30Z" fill="#ffa8c0"/>`+
  O(50,57,31,27,'#ff9a2a')+['M45 31Q50 29.4 55 31L52.4 40Q50 41.4 47.6 40Z','M34 34Q37.5 32 40 33L40 39Q37 39 34 34Z','M66 34Q62.5 32 60 33L60 39Q63 39 66 34Z'].map(d=>`<path d="${d}" fill="#d9621a"/>`).join('')+
  `<ellipse cx="44.4" cy="67" rx="7.6" ry="5.6" fill="${P3.cream}"/><ellipse cx="55.6" cy="67" rx="7.6" ry="5.6" fill="${P3.cream}"/>`+
  `<path d="M46.5 61.6H53.5Q53.5 63.6 50 65.6Q46.5 63.6 46.5 61.6Z" fill="#ff5c8a"/>`+K('M45 68.6Q47.5 71.2 50 68.2Q52.5 71.2 55 68.6',2)+
  K('M30 62L16 59M30 67L17 70M70 62L84 59M70 67L83 70',1.6,INK,.45)+E(38,54,1.05)+E(62,54,1.05)+BL(30,64,.8)+BL(70,64,.8),
rabbit:GK()+`<g transform="rotate(-9 36 42)">${O(36,25,8.6,20,P3.white,.3)}<ellipse cx="36.6" cy="27" rx="4" ry="13.5" fill="#ffb3c7"/></g><g transform="rotate(9 64 42)">${O(64,25,8.6,20,P3.white,.3)}<ellipse cx="64.6" cy="27" rx="4" ry="13.5" fill="#ffb3c7"/></g>`+
  O(50,62,29,25,P3.white)+`<ellipse cx="50" cy="66" rx="3.8" ry="2.7" fill="#ff6f91"/><rect x="47" y="71" width="6" height="5.6" rx="1.6" fill="#fff"/>`+K('M45 70Q47.5 72.6 50 69.6Q52.5 72.6 55 70',2)+E(40,59)+E(60,59)+BL(31,68)+BL(69,68),
bear:GK()+O(26,31,11,11,P3.brown,.3,0)+`<circle cx="26.5" cy="31.5" r="5.5" fill="#e9b07c"/>`+O(74,31,11,11,P3.brown,.3,0)+`<circle cx="73.5" cy="31.5" r="5.5" fill="#e9b07c"/>`+
  O(50,56,31,28,P3.brown)+O(50,67,14,10.5,'#f0c89a',.18,0)+`<ellipse cx="50" cy="62" rx="5.4" ry="3.8" fill="${INK}"/><circle cx="48.4" cy="60.9" r="1.3" fill="#fff"/>`+
  K('M44.5 69Q47.3 72.2 50 68.6Q52.7 72.2 55.5 69',2.2)+E(38,51)+E(62,51)+BL(29,63)+BL(71,63),
lion:GK()+V(`path d="${BUMP(50,52,37,12)}"`,'#e0541c')+O(50,53,30,28,'#f2771f',.2,0)+O(30,33,7.5,7.5,'#ffb627',.3,0)+O(70,33,7.5,7.5,'#ffb627',.3,0)+
  O(50,56,23,21,'#ffb627')+`<ellipse cx="45" cy="65" rx="6.6" ry="5" fill="${P3.cream}"/><ellipse cx="55" cy="65" rx="6.6" ry="5" fill="${P3.cream}"/>`+
  `<path d="M45.5 59.6H54.5Q54.5 62 50 64.6Q45.5 62 45.5 59.6Z" fill="${INK}"/>`+K('M45.5 67.4Q47.8 70 50 67Q52.2 70 54.5 67.4',2)+E(42,52)+E(58,52)+BL(34,62,.8)+BL(66,62,.8),
tiger:GK()+O(26,32,10,10,'#ff8a1f',.3,0)+`<circle cx="26.5" cy="32.5" r="5" fill="${P3.cream}"/>`+O(74,32,10,10,'#ff8a1f',.3,0)+`<circle cx="73.5" cy="32.5" r="5" fill="${P3.cream}"/>`+
  O(50,57,32,28,'#ff8a1f')+['M43.5 30Q50 28 56.5 30L50 41Z','M18.6 49L31 53L19 57Z','M20 62L31 63L23 68Z','M81.4 49L69 53L81 57Z','M80 62L69 63L77 68Z','M35 33L41 38L37 31Z','M65 33L59 38L63 31Z'].map(d=>`<path d="${d}" fill="#3b1f4a"/>`).join('')+
  O(50,67,15,10.5,P3.cream,.18,0)+`<ellipse cx="50" cy="62" rx="5" ry="3.6" fill="#ff6f91"/>`+K('M44.5 68.6Q47.3 71.6 50 68.2Q52.7 71.6 55.5 68.6',2.2)+E(38,52)+E(62,52),
elephant:GK()+O(22,48,18,22,'#7f95d6',.22,0)+`<ellipse cx="23" cy="50" rx="10" ry="14" fill="#f4a6c0"/>`+O(78,48,18,22,'#7f95d6',.22,0)+`<ellipse cx="77" cy="50" rx="10" ry="14" fill="#f4a6c0"/>`+
  V('path d="M41 56C40 74 43 86 55 88C64 89 69 81 64 75C60 80 56 79 56 72C56 66 57 61 59 56Z"','#94aaeb')+O(50,46,24,25,'#94aaeb')+
  K('M45.5 66H54M45.5 73H54',1.6,DK('#94aaeb',.35))+E(41,45,.95)+E(59,45,.95)+BL(34,55)+BL(66,55),
giraffe:GK(50,22)+K('M42 24L40 11M58 24L60 11',3.4,'#b8622a')+O(40,10,4.6,4.6,'#b8622a',0,0)+O(60,10,4.6,4.6,'#b8622a',0,0)+
  V('path d="M38 54L34 90H66L62 54Z"','#ffb81f')+`<ellipse cx="45" cy="67" rx="5" ry="4" fill="#d9731f"/><ellipse cx="56" cy="78" rx="5.4" ry="4.2" fill="#d9731f"/><ellipse cx="43" cy="84" rx="3.6" ry="2.8" fill="#d9731f"/><ellipse cx="58" cy="62" rx="3" ry="2.4" fill="#d9731f"/>`+
  `<g transform="rotate(-24 24 32)">${O(24,32,9,4.6,'#ffb81f',.3,0)}</g><g transform="rotate(24 76 32)">${O(76,32,9,4.6,'#ffb81f',.3,0)}</g>`+
  O(50,37,20,17,'#ffb81f')+`<ellipse cx="38" cy="28.5" rx="3.2" ry="2.6" fill="#d9731f"/><ellipse cx="62" cy="27.5" rx="2.6" ry="2.2" fill="#d9731f"/>`+
  O(50,49,15,10,'#ffe0a3',.18,0)+`<circle cx="45" cy="48" r="1.5" fill="${INK}"/><circle cx="55" cy="48" r="1.5" fill="${INK}"/>`+K('M45 54Q50 57 55 54',2)+E(42,35,.85)+E(58,35,.85)+BL(33,43,.7)+BL(67,43,.7),
monkey:GK()+O(19,54,10,10,P3.brown,.3,0)+`<circle cx="19.5" cy="54.5" r="5.5" fill="#f4c79c"/>`+O(81,54,10,10,P3.brown,.3,0)+`<circle cx="80.5" cy="54.5" r="5.5" fill="#f4c79c"/>`+
  O(50,52,30,29,P3.brown)+V('path d="M50 41C41 31 23 36 25 54C27 70 39 79 50 79C61 79 73 70 75 54C77 36 59 31 50 41Z"','#f4c79c')+
  E(41,51)+E(59,51)+`<circle cx="47.6" cy="61" r="1.3" fill="${INK}"/><circle cx="52.4" cy="61" r="1.3" fill="${INK}"/>`+K('M41 66Q50 75 59 66',2.4)+BL(33,63,.7)+BL(67,63,.7)+K('M46 24Q50 18 55 22',3,P3.brown),
penguin:GK(50,24)+V('path d="M25 49Q11 63 17 75Q26 69 28 56Z"','#232f6a')+V('path d="M75 49Q89 63 83 75Q74 69 72 56Z"','#232f6a')+
  O(40,89,8,4,'#ffa21f',0,0)+O(60,89,8,4,'#ffa21f',0,0)+
  V('path d="M50 11C72 11 80 37 78 60C76 82 64 89 50 89C36 89 24 82 22 60C20 37 28 11 50 11Z"','#2f3f86')+
  `<path d="M50 30C45 22 31 24 31 38C31 44 33 48 33 56C33 76 41 84 50 84C59 84 67 76 67 56C67 48 69 44 69 38C69 24 55 22 50 30Z" fill="#fbf8ff"/><path d="M67 56C67 76 59 84 50 84C57 80 62 72 63 56C63.6 48 65 44 65 38C65 32 63 28 60 26C66 28 69 33 69 38C69 44 67 48 67 56Z" fill="#d8d4ee"/>`+
  E(42,39,.85)+E(58,39,.85)+`<path d="M44 46H56L50 54Z" fill="#ffa21f"/>`+BL(36,49,.7)+BL(64,49,.7),
pig:GK()+V('path d="M24 37L21 13L43 26Z"','#ff86a8')+V('path d="M76 37L79 13L57 26Z"','#ff86a8')+O(50,56,32,28,'#ff9cb8')+
  O(50,64,13,9.5,'#ff7aa0',.22,0)+`<ellipse cx="45.5" cy="64" rx="2.2" ry="3.2" fill="#b8406a"/><ellipse cx="54.5" cy="64" rx="2.2" ry="3.2" fill="#b8406a"/>`+
  E(37,50)+E(63,50)+SMK(50,76,5,2.2)+BL(27,63)+BL(73,63),
cow:GK()+V('path d="M31 27Q24 14 30 9Q31 18 39 24Z"','#ffe2a8')+V('path d="M69 27Q76 14 70 9Q69 18 61 24Z"','#ffe2a8')+
  V('path d="M24 37Q8 30 6 40Q14 47 27 45Z"',P3.white)+`<path d="M21 39Q12 36 11 40Q16 43 24 43Z" fill="#ffb5c4"/>`+V('path d="M76 37Q92 30 94 40Q86 47 73 45Z"',P3.white)+`<path d="M79 39Q88 36 89 40Q84 43 76 43Z" fill="#ffb5c4"/>`+
  O(50,49,27,27,P3.white)+`<path d="M30 34Q38 26 46 32Q48 42 38 46Q28 46 30 34Z" fill="#3b2a4a"/><ellipse cx="65" cy="31" rx="5" ry="4" fill="#3b2a4a"/>`+
  O(50,69,21,13.5,'#ffadc0',.2,0)+`<ellipse cx="43" cy="68" rx="2.6" ry="3.6" fill="#c04a70"/><ellipse cx="57" cy="68" rx="2.6" ry="3.6" fill="#c04a70"/>`+
  E(39.5,46,.95)+E(61,46,.95)+SMK(50,76,4,2),
horse:GK()+V('path d="M33 26L30 7L45 18Z"','#b8662f')+V('path d="M67 26L70 7L55 18Z"','#b8662f')+
  V('path d="M29 32C29 17 71 17 71 32L67 70C65 85 35 85 33 70Z"','#b8662f')+V('path d="M38 21Q51 30 46 42Q57 35 59 22Q50 13 38 21Z"','#5a2e1e')+
  `<path d="M48 45L52 45L54.5 60L45.5 60Z" fill="${P3.cream}"/>`+O(50,71,15.5,11.5,'#e8b98a',.2,0)+`<ellipse cx="45" cy="72" rx="2.2" ry="3.2" fill="${INK}"/><ellipse cx="55" cy="72" rx="2.2" ry="3.2" fill="${INK}"/>`+
  E(38,44,.9)+E(62,44,.9)+K('M45 79Q50 82 55 79',2)+BL(33,56,.7)+BL(67,56,.7),
chicken:GK(50,30)+K('M45 86V94M40 94H50M58 86V94M53 94H63',3,'#ff9a2e')+V('path d="M33 50Q12 40 17 22Q25 34 30 38Q24 20 36 17Q37 32 41 44Z"','#ff8a3d')+
  V('path d="M60 21Q59 10 65 14Q67 5 73 12Q79 9 77 21Z"',P3.coral)+
  V('path d="M24 58C24 45 40 41 52 46L56 30C56 18 77 16 78 30L76 50C82 66 74 84 54 86C36 88 24 76 24 58Z"',P3.white)+
  `<path d="M78 29L89 33.5L78 38Z" fill="#ffb020"/>`+`<path d="M76 39Q80 48 75 47Q72.5 43 74.5 39Z" fill="${P3.coral}"/>`+V('path d="M35 59Q50 52 61 61Q55 75 38 71Z"','#e2def2')+E(68,28,.8)+BL(67,38,.6),
chick:GK(50,26)+K('M42 84V91M37.5 93.5L42 89.5L46.5 93.5M58 84V91M53.5 93.5L58 89.5L62.5 93.5',3,'#ff9a2e')+V('path d="M46 29Q43 15 53 17Q49 22 55 27Z"','#ffd21f')+
  O(50,57,30,30,'#ffd21f')+`<g transform="rotate(20 22 63)">${O(22,63,6.5,11,'#ffbe0a',.3,0)}</g><g transform="rotate(-20 78 63)">${O(78,63,6.5,11,'#ffbe0a',.3,0)}</g>`+
  E(40,51)+E(60,51)+`<path d="M44 58H56L50 66Z" fill="#ff8a2e"/>`+BL(32,61)+BL(68,61),
duck:GK(50,36,92)+`<path d="M10 86Q20 82 30 86T50 86T70 86T90 86" stroke="#7fd4ff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`+
  V('path d="M14 62C14 52 22 48 34 50C48 52 62 50 74 56C86 62 84 82 64 84H34C20 84 14 74 14 62Z"','#ece8f6')+V('path d="M14 62C10 56 8 50 10 44C16 48 22 52 24 56Z"','#3b2a4a')+
  `<path d="M58 52C66 52 74 56 76 64C70 70 60 70 54 64Z" fill="#a8603a"/>`+V('path d="M28 62C38 56 54 58 60 66C54 76 36 76 28 62Z"','#9aa0c8')+`<path d="M38 68H52L50 72H40Z" fill="#3d6bff"/>`+
  K('M64 52V40',9,'#1fa86a')+`<rect x="58.6" y="49" width="10.8" height="3" rx="1.5" fill="#fff"/>`+O(66,33,13,12,'#1fa86a')+V('path d="M76 33Q90 31 92 37Q89 43 76 41Z"','#ffa21f')+E(69,30,.8),
frog:GK(50,34)+O(31,32,13,13,P3.green,.3,0)+O(69,32,13,13,P3.green,.3,0)+O(50,59,37,27,P3.green)+
  `<circle cx="31" cy="31" r="8.6" fill="#fff"/><circle cx="69" cy="31" r="8.6" fill="#fff"/><circle cx="32.4" cy="32" r="4.6" fill="${INK}"/><circle cx="67.6" cy="32" r="4.6" fill="${INK}"/><circle cx="33.8" cy="30.4" r="1.4" fill="#fff"/><circle cx="69" cy="30.4" r="1.4" fill="#fff"/>`+
  `<circle cx="46" cy="52" r="1.4" fill="${INK}"/><circle cx="54" cy="52" r="1.4" fill="${INK}"/>`+K('M30 63Q50 79 70 63',2.8)+BL(23,60)+BL(77,60)+`<circle cx="25" cy="74" r="3" fill="${LT(P3.green)}"/><circle cx="72" cy="73" r="2.4" fill="${LT(P3.green)}"/>`,
fish:V('path d="M25 50L8 33Q3 50 8 67Z"','#ffb21f')+V('path d="M44 32Q52 13 65 31Z"','#ffb21f')+O(52,50,32,22,'#2e8bff')+
  K('M42 33Q37 50 42 67M53 29Q48 50 53 71',3.4,LT('#2e8bff',.3))+V('path d="M48 62Q54 74 62 68Q58 62 48 62Z"','#ffb21f')+E(70,45,.95)+K('M75 55.5Q78.6 57.6 81 54.6',2)+BL(66,54,.6)+
  `<circle cx="89" cy="28" r="3.4" fill="#bfe8ff"/><circle cx="93" cy="17" r="2.2" fill="#bfe8ff"/>`,
owl:GK(50,26)+V('path d="M24 32L22 14L38 24Z"','#7a4a34')+V('path d="M76 32L78 14L62 24Z"','#7a4a34')+O(50,56,30,34,'#8a5a3e')+O(50,68,18,20,'#e8c49a',.18,0)+
  K('M44 64l3 3l3-3l3 3l3-3M42 72l3 3l3-3l3 3l3-3l3 3',1.6,'#b8865a')+
  `<circle cx="38" cy="45" r="11" fill="${P3.cream}"/><circle cx="62" cy="45" r="11" fill="${P3.cream}"/><circle cx="39" cy="46" r="5.2" fill="${INK}"/><circle cx="61" cy="46" r="5.2" fill="${INK}"/><circle cx="40.6" cy="44" r="1.7" fill="#fff"/><circle cx="62.6" cy="44" r="1.7" fill="#fff"/>`+
  `<path d="M46 52L54 52L50 60Z" fill="#ffa21f"/>`+O(40,90,5,2.6,'#ffa21f',0,0)+O(60,90,5,2.6,'#ffa21f',0,0),
whale:GK(50,38,92)+V('path d="M16 57C8 51 3 42 5 32C11 36 15 40 18 45C19 37 25 32 32 32C28 40 24 49 22 57Z"','#3f6fe0')+
  O(53,56,41,29,'#4f86f0',.22)+`<path d="${CRS(53,56,41,29,.5,0,-1)}" fill="#cfe0ff"/>`+V('path d="M47 76C45 84 39 88 32 88C34 82 38 78 40 74Z"','#3f6fe0')+
  E(70,53,1.05)+K('M71 63Q79 69 87 60',2.6)+BL(64,62,.85)+K('M52 26V15',3,'#8fd3ff')+`<path d="M52 15C46 9 40 10 38 14C44 13 48 15 52 15ZM52 15C58 9 64 10 66 14C60 13 56 15 52 15Z" fill="#8fd3ff"/>`,
crab:GK(50,30)+K('M28 70L14 80M30 76L18 88M72 70L86 80M70 76L82 88',4,'#d63f3a')+K('M30 56L22 40M70 56L78 40',5.4,P3.coral)+
  V('path d="M12 38C6 31 9 21 18 19C21 25 25 28 31 26C31 34 23 41 12 38Z"',P3.coral)+V('path d="M88 38C94 31 91 21 82 19C79 25 75 28 69 26C69 34 77 41 88 38Z"',P3.coral)+
  O(50,64,29,20,P3.coral)+K('M42 50V37M58 50V37',3.4,P3.coral)+`<circle cx="42" cy="34" r="6.6" fill="#fff"/><circle cx="58" cy="34" r="6.6" fill="#fff"/><circle cx="43" cy="35" r="3.4" fill="${INK}"/><circle cx="59" cy="35" r="3.4" fill="${INK}"/>`+
  SMK(50,66,6,2.4)+BL(35,66,.8)+BL(65,66,.8),
octopus:GK(50,30)+['M30 60C26 72 32 82 22 88','M42 64C40 76 44 84 38 92','M58 64C60 76 56 84 62 92','M70 60C74 72 68 82 78 88'].map(d=>K(d,9,'#9a6cf0')).join('')+
  O(50,42,28,27,'#b08cff')+`<circle cx="31" cy="38" r="2.4" fill="${LT('#b08cff')}"/><circle cx="69" cy="33" r="2" fill="${LT('#b08cff')}"/>`+E(40,45,1.1)+E(60,45,1.1)+SMK(50,55,5,2.4)+BL(31,53,.8)+BL(69,53,.8),
turtle:GK(50,36)+O(28,78,8,6,'#6fc25a',0,0)+O(68,78,8,6,'#6fc25a',0,0)+`<path d="M14 70L6 74L14 76Z" fill="#6fc25a"/>`+
  O(84,58,12,12,'#8ad46e',.25)+E(87,56,.8)+K('M84 64Q88 67 92 63',2)+BL(80,63,.55)+
  V('path d="M14 72C14 48 30 34 48 34C66 34 80 48 80 72Z"','#2fae6a')+`<path d="M38 45L48 40L58 45L58 55L48 60L38 55Z" fill="#5fcf88"/><circle cx="26" cy="61" r="5.4" fill="#5fcf88"/><circle cx="70" cy="61" r="5.4" fill="#5fcf88"/><circle cx="48" cy="67" r="4.4" fill="#5fcf88"/>`+
  R(10,68,74,9,4.5,'#238f55'),
alien:GK(50,22)+K('M38 30L30 14M62 30L70 14',3.4,'#5fbf3a')+O(30,13,5,5,P3.sun,0,0)+O(70,13,5,5,P3.sun,0,0)+
  R(34,64,32,26,13,'#6ccf3e')+`<ellipse cx="50" cy="77" rx="7" ry="5" fill="#c6f2a8"/>`+O(50,48,31,25,P3.lime)+
  `<ellipse cx="40" cy="48" rx="8" ry="9.6" fill="#fff"/><ellipse cx="60" cy="48" rx="8" ry="9.6" fill="#fff"/><circle cx="41" cy="50" r="4.6" fill="${INK}"/><circle cx="61" cy="50" r="4.6" fill="${INK}"/><circle cx="42.6" cy="48.2" r="1.5" fill="#fff"/><circle cx="62.6" cy="48.2" r="1.5" fill="#fff"/>`+
  SMK(50,60,5,2.4)+BL(29,58,.8)+BL(71,58,.8)
};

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
  `<circle cx="88" cy="27" r="3.4" fill="#e6f6ff" stroke="${EDGE}" stroke-opacity="0" stroke-width="2"/><circle cx="93" cy="16" r="2.2" fill="#e6f6ff" stroke="${EDGE}" stroke-opacity="0" stroke-width="1.8"/>`+HL(46,38,7,3,-15),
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
'🚲':GR(50,40,90)+[26,74].map(x=>`<circle cx="${x}" cy="68" r="16" fill="#e8f6ff" stroke="#3d3852" stroke-width="8.5"/><circle cx="${x}" cy="68" r="16" fill="none" stroke="#3a3550" stroke-width="5"/>`+L(`M${x} 54V82M${x-14} 68H${x+14}`,1.6,'#9aa0c0')+`<circle cx="${x}" cy="68" r="3.4" fill="#ffd23f" stroke="${EDGE}" stroke-opacity="0" stroke-width="2"/>`).join('')+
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
  F('path d="M50 18C43 34 43 70 50 86C57 70 57 34 50 18Z"','#fff')+VO('circle cx="50" cy="52" r="34"')+`<circle cx="50" cy="20" r="4" fill="#fff" stroke="${EDGE}" stroke-opacity="0" stroke-width="2"/>`+HL(34,36,8,4),
'🌸':LL('M50 60Q48 76 51 92','#46b35a',3.4)+V('path d="M50 78Q36 66 28 74Q38 86 50 82Z"','#5acb6a',2.4)+V(`path d="${BUMP(50,44,15,5,1.45,1)}"`,'#ff8fb8')+
  L('M50 38V32M43.5 43L38 41M56.5 43L62 41M46 50L43 55M54 50L57 55',1.8,'#e0578f')+V('circle cx="50" cy="44" r="7.5"','#ffd23f',2.4)+HL(40,32,4,2.4),
'⭐':V(`path d="${STAR(50,52,40,20)}"`,'#ffd23f',3.4)+EY(42,52,.7)+EY(58,52,.7)+SM(50,59,4,2.2)+CK(36,60,.6)+CK(64,60,.6)+HL(38,36,4,2,-40),
'🌟':`<circle cx="50" cy="52" r="44" fill="#fff3a6" opacity=".55"/>`+V(`path d="${STAR(50,52,38,19)}"`,'#ffc93c',3.4)+EY(42,52,.7)+EY(58,52,.7)+SM(50,59,4,2.2)+HL(38,36,4,2,-40),
'✨':V('path d="M42 12Q46 42 76 46Q46 50 42 80Q38 50 8 46Q38 42 42 12Z"','#ffe066',2.6)+V('path d="M76 58Q78 72 92 74Q78 76 76 90Q74 76 60 74Q74 72 76 58Z"','#ffd23f',2.2)+V('path d="M78 10Q79 18 86 19Q79 20 78 28Q77 20 70 19Q77 18 78 10Z"','#fff3a6',2),
'☀':V(`path d="${STAR(50,50,45,33,12)}"`,'#ffb43a',3)+V('circle cx="50" cy="50" r="27"','#ffd93d')+FACE(50,48,1.1)+HL(38,36,6,3),
'🌙':V('path d="M58 10A40 40 0 1 0 90 70A32 32 0 1 1 58 10Z"','#ffe27a',3)+L('M34 52Q38 55.5 42 52',2.6)+CK(32,62,.8)+L('M44 66Q48 69 52 66',2.4)+HL(30,34,4,7,20),
'🎈':V('path d="M46 76L54 76L50 83Z"','#e04452',2.2)+L('M50 83Q43 90 52 98',2.2)+V('path d="M50 11C70 11 81 27 81 42C81 62 62 75 50 77C38 75 19 62 19 42C19 27 30 11 50 11Z"','#ff5e5b')+HL(34,30,6,11,25),
'🎂':GR(50,40)+`<ellipse cx="50" cy="87" rx="40" ry="6.5" fill="#e9e7f4" stroke="${EDGE}" stroke-opacity="0" stroke-width="3"/>`+V('rect x="15" y="56" width="70" height="30" rx="9"','#ffb5c9')+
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
'🌈':`<path d="M22.8 78A27.2 27.2 0 0 1 77.2 78" fill="none" stroke="${EDGE}" stroke-opacity="0" stroke-width="30"/>`+['#ff5e5b','#ffb43a','#ffe066','#5acb6a','#4fb8ff'].map((c,i)=>`<path d="M${12+i*5.4} 78A${38-i*5.4} ${38-i*5.4} 0 0 1 ${88-i*5.4} 78" fill="none" stroke="${c}" stroke-width="5.8"/>`).join('')+
  V(`path d="${BUMP(18,80,9,6)}"`,'#fff',2.6)+V(`path d="${BUMP(82,80,9,6)}"`,'#fff',2.6),
'🌇':`<rect x="8" y="10" width="84" height="80" rx="18" fill="#ffb877"/><rect x="8" y="10" width="84" height="40" rx="18" fill="#ff8f8f"/><rect x="8" y="34" width="84" height="20" fill="#ffa982"/>`+
  `<circle cx="50" cy="62" r="18" fill="#ffe27a"/>`+F('path d="M8 66H22V48H34V60H42V42H56V58H64V50H78V64H92V72Q92 90 74 90H26Q8 90 8 72Z"','#6a4fb0')+
  [[26,54],[46,48],[46,56],[70,56],[28,62]].map(([x,y])=>F(`rect x="${x}" y="${y}" width="4" height="4" rx="1"`,'#ffe27a')).join('')+`<rect x="8" y="10" width="84" height="80" rx="18" fill="url(#av)" stroke="${EDGE}" stroke-opacity="0" stroke-width="3"/>`,
'💤':LL('M18 50H40L18 74H40','#9b7bff',4.4)+LL('M54 26H70L54 44H70','#b9a6ff',3.6)+LL('M78 10H88L78 22H88','#d0c4ff',2.8),
'🌾':LL('M50 92Q48 60 52 20','#c9963f',3)+[[44,30,-30],[58,26,30],[43,44,-30],[58,40,30],[44,58,-30],[58,54,30]].map(([x,y,r])=>V(`ellipse cx="${x}" cy="${y}" rx="4.4" ry="8" transform="rotate(${r} ${x} ${y})"`,'#ffc94d',2.2)).join('')+V('ellipse cx="52" cy="16" rx="4" ry="7"','#ffc94d',2.2),
'💦':[[40,30,1],[66,52,.8],[34,66,.7]].map(([x,y,s])=>V(`path d="M${x} ${y-20*s}Q${x+14*s} ${y} ${x+14*s} ${y+8*s}A${14*s} ${14*s} 0 0 1 ${x-14*s} ${y+8*s}Q${x-14*s} ${y} ${x} ${y-20*s}Z"`,'#6cc6ff',2.6)+HL(x-5*s,y+4*s,2.4*s,4.4*s,20)).join(''),
'🪐':`<g transform="rotate(-18 50 50)"><ellipse cx="50" cy="50" rx="44" ry="12" fill="none" stroke="${EDGE}" stroke-opacity="0" stroke-width="9"/><ellipse cx="50" cy="50" rx="44" ry="12" fill="none" stroke="#ffd23f" stroke-width="4.5"/></g>`+
  V('circle cx="50" cy="50" r="25"','#ff9a6b')+F('path d="M27 44Q50 50 73 44V48Q50 54 27 48Z"','#ffbf8f')+
  `<g transform="rotate(-18 50 50)"><path d="M6 50A44 12 0 0 0 94 50" fill="none" stroke="${EDGE}" stroke-opacity="0" stroke-width="9"/><path d="M6 50A44 12 0 0 0 94 50" fill="none" stroke="#ffd23f" stroke-width="4.5"/></g>`+EY(43,40,.6)+EY(57,40,.6)+HL(40,34,4,2),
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

/* ---------- hosts (v3 flat). All share viewBox 0 0 164 128, ground line y≈118, and the .eyes .iris .brows .mouth .mouth-o hooks.
   Origins come from CSS transform-box:fill-box, so every part scales about its own centre. Eyes = white ovals + ink pupils + one glint. ---------- */
const SHD=(cx=82,rx=66,cy=120)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="4.6" fill="#2a1660" opacity=".16"/>`;
const RRP=(x,y,w,h,r)=>`M${x+r} ${y}H${x+w-r}Q${x+w} ${y} ${x+w} ${y+r}V${y+h-r}Q${x+w} ${y+h} ${x+w-r} ${y+h}H${x+r}Q${x} ${y+h} ${x} ${y+h-r}V${y+r}Q${x} ${y} ${x+r} ${y}Z`;
/* v4 host eyes: Numberblocks-like plain eyes — big white ovals with soft lid shading, one dark oval pupil each, no glints.
   e = [[x,y,rx,ry],...], g = gaze offset of pupils (fraction of radius) */
const HEYES=(e,{g=[.16,.1],k=.5,lid=null}={})=>`<g class="eyes">${e.map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${n1(rx+1.1)}" ry="${n1(ry+1.1)}" fill="#1b0f45" opacity=".16"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#a4e)"/>`).join('')}`+
 `<g class="iris">${e.map(([x,y,rx,ry])=>`<ellipse cx="${n1(x+rx*g[0])}" cy="${n1(y+ry*g[1])}" rx="${n1(rx*k)}" ry="${n1(ry*k*1.04)}" fill="url(#a4p)"/>`).join('')}</g>`+
 (lid?e.map(([x,y,rx,ry])=>`<path d="M${n1(x-rx)} ${n1(y-ry*.2)}A${rx} ${ry} 0 0 1 ${n1(x+rx)} ${n1(y-ry*.2)}Q${x} ${n1(y-ry*.5)} ${n1(x-rx)} ${n1(y-ry*.2)}Z" fill="${lid}"/>`).join(''):'')+`</g>`;
/* soft glossy spec spot */
const SPEC=(x,y,rx,ry,r=0,o=.85)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#a4h)" opacity="${o}"${r?` transform="rotate(${r} ${x} ${y})"`:''}/>`;
const AO=(x,y,rx,ry,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#a4o)"${o<1?` opacity="${o}"`:''}/>`;
/* shaded path: base colour + vertical form light + side falloff */
const SP=(d,c,x=1)=>`<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#a4v)"/>`+(x?`<path d="${d}" fill="url(#a4x)"/>`:'');
const SS=(d,c)=>`<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#a4s)"/>`;
const MOUTHP=(x,y,w,h,c=MOUTH)=>`<path d="M${x-w} ${y}Q${x} ${y+h*1.9} ${x+w} ${y}Q${x} ${y+h*.5} ${x-w} ${y}Z" fill="${c}"/>`+
 `<path d="M${n1(x-w*.48)} ${n1(y+h*.95)}Q${x} ${n1(y+h*.62)} ${n1(x+w*.48)} ${n1(y+h*.95)}Q${x} ${n1(y+h*1.42)} ${n1(x-w*.48)} ${n1(y+h*.95)}Z" fill="${TONGUE}"/>`;
const BROW=(x1,y1,x2,y2,lift=3,w=3.2,c='#3b2348')=>K(`M${x1} ${y1}Q${n1((x1+x2)/2)} ${n1((y1+y2)/2-lift)} ${x2} ${y2}`,w,c);

/* 빵빵이 v4: a glossy golden-yellow toy bus, 3/4-feel side view facing right. Face sits on the painted body under the windscreen
   (not in the window), so it reads as an original character. */
const BUSB=(()=>{const Y='#ffb81c',OR='#ff7a1a',DY=DK(Y,.32);
 const body='M28 18H126C143 18 153 28 154 44L156 84C156 96 149 102 138 102H24C14 102 9 96 9 86V36C9 25 16 18 28 18Z';
 const skirt='M9 85H156L156 84V86C156 96 149 102 138 102H24C14 102 9 96 9 86Z';
 const wheel=x=>`<path d="M${x-19.5} 102.6A19.5 19.5 0 0 1 ${x+19.5} 102.6Z" fill="#3a1a0c" opacity=".42"/><path d="M${x-18} 102.6A18 18 0 0 1 ${x+18} 102.6" stroke="#ffd9a0" stroke-width="1.2" fill="none" opacity=".5"/>`+
  `<g class="wheel"><circle cx="${x}" cy="104" r="15" fill="url(#a4t)"/><path d="M${x-12} 96A14 14 0 0 1 ${x+4} ${90.6}" stroke="#fff" stroke-width="1.6" fill="none" opacity=".18" stroke-linecap="round"/>`+
  `<circle cx="${x}" cy="104" r="8.2" fill="url(#a4m)"/><circle cx="${x}" cy="104" r="8.2" fill="none" stroke="#5d6188" stroke-width=".8" opacity=".7"/><circle cx="${x}" cy="104" r="4.2" fill="${Y}"/><circle cx="${x}" cy="104" r="4.2" fill="url(#a4s)"/>`+
  [0,72,144,216,288].map(a=>`<circle cx="${n1(x+6.2*Math.cos(a*Math.PI/180))}" cy="${n1(104+6.2*Math.sin(a*Math.PI/180))}" r=".9" fill="#7a7ea6"/>`).join('')+`</g>`;
 const win=(x,y,w,h,r)=>`<rect x="${x-1.6}" y="${y-1.6}" width="${w+3.2}" height="${h+3.2}" rx="${r+1.6}" fill="${DY}" opacity=".55"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="url(#a4g)"/>`+
  `<path d="M${x+w*.35} ${y}H${x+w*.62}L${x+w*.12} ${y+h}H${x}V${y+h*.62}Z" fill="#fff" opacity=".2"/><path d="M${x+w*.72} ${y}H${x+w*.8}L${x+w*.34} ${y+h}H${x+w*.26}Z" fill="#fff" opacity=".12"/>`+
  `<rect x="${x}" y="${y}" width="${w}" height="${n1(h*.16)}" rx="${r*.6}" fill="#0d0c2a" opacity=".22"/>`;
 return AO(84,118,78,9)+AO(42,117,24,5)+AO(118,117,24,5)+
 /* roof sign */
 `<rect x="58" y="10" width="34" height="11" rx="5.5" fill="${OR}"/><rect x="58" y="10" width="34" height="11" rx="5.5" fill="url(#a4v)"/><rect x="64" y="12.6" width="22" height="4.4" rx="2.2" fill="#fff3c8"/>`+SPEC(66,12.4,7,1.6)+
 /* mirror */
 K('M147 32L155 25',3,'#3a3360')+`<rect x="152" y="13" width="8" height="14" rx="4" fill="#3a3360"/><rect x="152" y="13" width="8" height="14" rx="4" fill="url(#a4v)"/>`+
 SP(body,Y)+`<path d="${body}" fill="url(#a4edge)"/>`+
 /* front turn plane + roof plane */
 `<path d="M145 24C151 30 153.6 37 154 44L156 84C156 92 154 97 150 100C151 94 151.4 88 151 84L149.4 44C149 36 147.6 29 145 24Z" fill="#7a3a00" opacity=".13"/>`+
 `<path d="M30 21.4H124C134 21.4 142 24 146.6 28.6" stroke="#fff6cf" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".75"/>`+SPEC(52,26,32,3.6,0,.9)+
 /* side windows + door */
 win(20,29,26,27,8)+win(52,29,26,27,8)+
 `<rect x="84" y="28" width="20" height="58" rx="6" fill="${DY}" opacity=".35"/><rect x="85.4" y="29.4" width="17.2" height="55.2" rx="5" fill="${Y}"/><rect x="85.4" y="29.4" width="17.2" height="55.2" rx="5" fill="url(#a4v)"/>`+
 win(88.6,33,10.8,22,3.6)+`<rect x="98" y="62" width="3.2" height="9" rx="1.6" fill="url(#a4m)"/>`+
 /* windscreen wraps the nose */
 `<path d="M112 22.4H134C142.4 22.4 147.6 27 149.4 33.6L151 42.6H113C110.6 42.6 109.6 41.4 109.6 39V25.4C109.6 23.6 110.6 22.4 112 22.4Z" fill="${DY}" opacity=".5"/>`+
 `<path d="M113.4 24H133.6C141 24 145.8 28 147.4 33.8L148.6 41H114C112.4 41 111.6 40 111.6 38.4V26C111.6 24.8 112.2 24 113.4 24Z" fill="url(#a4g)"/>`+
 `<path d="M124 24H132L118 41H112V35Z" fill="#fff" opacity=".2"/><path d="M137 24.6H140.6L128 41H124.6Z" fill="#fff" opacity=".12"/>`+
 /* skirt + chrome trim */
 SP(skirt,OR)+`<rect x="9" y="82.6" width="147" height="3.4" rx="1.7" fill="url(#a4m)"/>`+
 `<rect x="5" y="66" width="6" height="12" rx="3" fill="${P3.coral}"/><rect x="5" y="66" width="6" height="12" rx="3" fill="url(#a4s)"/>`+
 /* headlight */
 `<ellipse cx="151" cy="92.4" rx="11" ry="10" fill="url(#a4h)" opacity=".5"/><ellipse cx="151.4" cy="92.4" rx="4.2" ry="4.8" fill="#fff8d8"/><ellipse cx="150.6" cy="91.2" rx="2" ry="2.2" fill="#fff"/>`+
 /* face */
 BL(114,74,1.25)+BL(151,73,1)+
 `<g class="brows">${BROW(114.6,49.6,127.4,48.4,3.4,3.3)}${BROW(135.4,48,146.8,49.2,3.2,3.1)}</g>`+
 HEYES([[121.4,61.4,8.4,10.2],[141,60.6,7.4,9.6]],{g:[.2,.12]})+
 `<g class="mouth">${MOUTHP(132,74.4,8.6,4.2)}</g><ellipse class="mouth-o" cx="132" cy="77" rx="5.2" ry="4.8" fill="${MOUTH}"/>`+
 /* bumpers */
 `<rect x="128" y="98.4" width="32" height="7.4" rx="3.7" fill="url(#a4m)"/><rect x="4" y="96" width="12" height="7" rx="3.5" fill="url(#a4m)"/>`+
 wheel(42)+wheel(118)})();
const BUS=(cls='')=>`<svg class="bus ${cls}" viewBox="0 0 164 128" aria-hidden="true">${BUSB}</svg>`;

/* 돌돌이 v4: an original glossy dolphin leaping out of a little wave (both eyes visible). */
const DOLB=(()=>{const C='#2f86f6',D=DK(C,.3),B='#d6f1ff';
 const bodyD='M22 70C38 50 66 34 98 33C122 32 140 41 147 55C149 60 153 62 159 64.6C164 67 163 74 157 76C151 78 146 78 141 79.6C120 87 92 90 70 86C50 82 33 77 22 70Z';
 const bellyD='M34 75.6C60 79 98 79 126 72.6C136 70.4 146 70.6 156 72.6C160 73.4 160.6 75 157 76C151 78 146 78 141 79.6C120 87 92 90 70 86C55 83 43 79.6 34 75.6Z';
 return AO(94,121,64,7)+
 `<g class="fin"><path d="M84 40C85 29 91 20 103 15C99 23 99 30 104 37Z" fill="${D}"/><path d="M84 40C85 29 91 20 103 15C99 23 99 30 104 37Z" fill="url(#a4s)"/></g>`+
 SS('M30 70C22 62 15 54 4 52C3 61 9 68 16 71C9 75 4 82 5 92C15 89 22 80 28 73Z',D)+
 `<path d="${bodyD}" fill="${C}"/><path d="${bellyD}" fill="${B}"/><path d="${bodyD}" fill="url(#a4v)"/><path d="${bodyD}" fill="url(#a4edge)"/>`+
 SPEC(84,42,30,4.6,-12,.9)+SPEC(152,63.6,5,1.8,14,.8)+
 `<path d="M56 86.6C84 92 116 90 140 82" stroke="#d6f1ff" stroke-width="1.8" fill="none" opacity=".6" stroke-linecap="round"/>`+
 SS('M88 80C84 92 76 98 64 99C69 92 73 86 76 80Z',D)+
 `<circle cx="104" cy="38.4" r="2" fill="${D}"/>`+BL(110,70,1.3)+BL(137,66,.9)+
 `<g class="brows">${BROW(105,41.6,117.4,40.2,3.2,3,'#123a7a')}${BROW(125.6,39.4,136,40.4,3,2.8,'#123a7a')}</g>`+
 HEYES([[111.6,54,8,9.8],[130.8,52.4,6.9,8.8]],{g:[.22,.1]})+
 `<g class="mouth"><path d="M138 70.4Q149 79.4 159.4 71.8Q149 74.2 138 70.4Z" fill="${MOUTH}"/><path d="M144.4 74.4Q149 73.6 153.4 74.6Q148.8 77.8 144.4 74.4Z" fill="${TONGUE}"/></g>`+
 `<ellipse class="mouth-o" cx="148" cy="74.4" rx="4.8" ry="4.2" fill="${MOUTH}"/>`+
 /* water: translucent volume, foam crest, glints */
 `<path d="M2 112C16 101 30 101 42 109C54 99 70 99 82 109C94 99 110 99 122 109C134 101 148 101 162 112V125H2Z" fill="#7fd2ff"/>`+
 `<path d="M2 112C16 101 30 101 42 109C54 99 70 99 82 109C94 99 110 99 122 109C134 101 148 101 162 112V125H2Z" fill="url(#a4v)"/>`+
 `<path d="M2 118C16 111 30 111 42 116C54 109 70 109 82 116C94 109 110 109 122 116C134 111 148 111 162 118V125H2Z" fill="#3aa4ee"/>`+
 `<path d="M2 118C16 111 30 111 42 116C54 109 70 109 82 116C94 109 110 109 122 116C134 111 148 111 162 118V125H2Z" fill="url(#a4v)"/>`+
 K('M8 108C18 103 30 102 40 107M50 104C60 100 72 100 80 104M92 104C102 100 112 100 120 104M132 106C142 102 152 103 158 107',2.6,'#fff',.9)+
 `<circle cx="22" cy="96" r="3.2" fill="#e9f8ff" opacity=".9"/><circle cx="21" cy="95" r="1.1" fill="#fff"/><circle cx="12" cy="86" r="2" fill="#e9f8ff" opacity=".8"/><circle cx="158" cy="97" r="2.6" fill="#e9f8ff" opacity=".85"/>`})();
const DOL=(cls='')=>`<svg class="bus host host-dolphin ${cls}" viewBox="0 0 164 128" aria-hidden="true">${DOLB}</svg>`;

/* 삐삐 v4: an original glossy white-ceramic little robot with a dark glass face visor, lavender trims and a glowing antenna. */
const ROBB=(()=>{const W='#f4f2ff',L2='#8a6cff',CO='#ff6f78',G='#7ff3ff';
 const arm=(d)=>K(d,8,'#b3b0d6')+K(d,8,'url(#a4v)')+K(d,2.4,'#fff',.45);
 return AO(82,121,46,6.5)+
 `<g class="ant">${K('M82 20V9',3.2,'#8f8bc0')}<circle cx="82" cy="7" r="10" fill="url(#a4h)" opacity=".6"/><circle class="led" cx="82" cy="7" r="5.2" fill="#ffc21f"/><circle cx="82" cy="7" r="5.2" fill="url(#a4s)"/></g>`+
 /* legs */
 `<rect x="63" y="104" width="13" height="14" rx="5" fill="${L2}"/><rect x="63" y="104" width="13" height="14" rx="5" fill="url(#a4v)"/><rect x="88" y="104" width="13" height="14" rx="5" fill="${L2}"/><rect x="88" y="104" width="13" height="14" rx="5" fill="url(#a4v)"/>`+
 /* arms */
 arm('M58 92C48 90 43 96 41 102')+O(38.5,104,6,6,CO)+SPEC(36.6,101.6,2.4,1.6)+arm('M106 92C116 88 121 82 123 76')+O(125,73,6,6,CO)+SPEC(123,70.6,2.4,1.6)+
 /* body */
 R(55,79,54,32,15,W)+SPEC(70,83,14,2.6)+`<rect x="66" y="87" width="32" height="15" rx="7.5" fill="#1d1b4a"/><rect x="66" y="87" width="32" height="15" rx="7.5" fill="url(#a4v)"/>`+
 [[74,P3.coral,''],[82,'#ffc21f',' class="led"'],[90,G,'']].map(([x,c,k])=>`<circle${k} cx="${x}" cy="94.6" r="3.2" fill="${c}"/><circle cx="${x}" cy="94.6" r="3.2" fill="url(#a4s)"/>`).join('')+
 AO(82,81,30,4,.8)+
 /* ear pods */
 R(27,39,15,26,7.5,CO)+R(122,39,15,26,7.5,CO)+SPEC(32,43,3,5)+SPEC(127,43,3,5)+
 /* head: white ceramic shell */
 R(37,17,90,68,29,W)+`<rect x="37" y="17" width="90" height="68" rx="29" fill="url(#a4s)" opacity=".6"/>`+SPEC(62,23,22,3.6,-3)+
 `<rect x="37" y="17" width="90" height="68" rx="29" fill="none" stroke="${L2}" stroke-width="1.4" opacity=".35"/>`+
 /* visor */
 `<rect x="46.6" y="27" width="70.8" height="47" rx="20" fill="#c9c4ea"/>`+
 `<rect x="48" y="28.4" width="68" height="44" rx="19" fill="#1a1846"/><rect x="48" y="28.4" width="68" height="44" rx="19" fill="url(#a4v)"/>`+
 `<path d="M60 29.6H76L60 52L49.6 50V44Q50 34 60 29.6Z" fill="#fff" opacity=".1"/>`+
 `<g class="brows">${BROW(59.6,40.4,72.6,40,3.2,2.8,G)}${BROW(91.4,40,104.4,40.4,3.2,2.8,G)}</g>`+
 HEYES([[66.6,53,7.4,8.8],[97.4,53,7.4,8.8]],{g:[.1,.1]})+BL(56,63.4,1)+BL(108,63.4,1)+
 `<g class="mouth">${MOUTHP(82,62.4,6.6,3.2,'#0c0b26')}<path d="M75.4 62.4Q82 68.4 88.6 62.4" stroke="${G}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/></g>`+
 `<ellipse class="mouth-o" cx="82" cy="65" rx="4.8" ry="4.2" fill="#0c0b26" stroke="${G}" stroke-width="1.4"/>`})();
const ROB=(cls='')=>`<svg class="bus host host-robot ${cls}" viewBox="0 0 164 128" aria-hidden="true">${ROBB}</svg>`;
K3.dolphin=`<g transform="translate(0 10) scale(.6098)">${DOLB.replace(/<ellipse class="mouth-o"[^>]*>/,'')}</g>`;
K3.robot=`<g transform="translate(-12.3 3.5) scale(.76)">${ROBB.replace(/<ellipse class="mouth-o"[^>]*>/,'')}</g>`;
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
/* ---------- full-screen scenes v4: soft CG look — gradient skies with horizon haze, atmospheric perspective (far layers paler/bluer),
   every volume shaded with the shared #a4s/#a4v overlays, soft radial contact shadows. No filters (scenes animate clouds/stars). ---------- */
const cloud=(x,y,k,s=1)=>`<g class="cl" style="animation-delay:${-k*9}s"><g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="10" cy="20" rx="58" ry="7" fill="#7f9cc8" opacity=".12"/>`+
 `<path d="M-44 12Q-50-10-26-10Q-22-34 2-30Q14-48 36-32Q60-34 58-10Q76-6 68 12Q66 18 56 18H-34Q-44 18-44 12Z" fill="url(#a4cl)"/>`+
 `<circle cx="-24" cy="-6" r="13" fill="url(#a4h)" opacity=".55"/><circle cx="8" cy="-26" r="15" fill="url(#a4h)" opacity=".7"/><circle cx="38" cy="-22" r="12" fill="url(#a4h)" opacity=".5"/></g></g>`;
const tree=(x,y,s=1,c='#4cbb5e',d)=>`<g transform="translate(${x} ${y}) scale(${s})">`+AO(2,26,30,6)+`<path d="M-5 26L-4 -4H4L5 26Z" fill="#8a5a34"/><path d="M-5 26L-4 -4H4L5 26Z" fill="url(#a4x)"/>`+
 `<ellipse cx="0" cy="8" rx="20" ry="6" fill="#1b0f45" opacity=".18"/>`+
 [[-13,-2,14],[13,-4,15],[0,-14,22]].map(([cx,cy,r])=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#a4s)"/>`).join('')+`</g>`;
const pine=(x,y,s=1,c='#3da866')=>`<g transform="translate(${x} ${y}) scale(${s})">`+AO(0,24,22,4)+`<rect x="-3.5" y="10" width="7" height="14" fill="#7a4e30"/>`+
 `<path d="M0-40L-22 12H0Z" fill="${LT(c,.14)}"/><path d="M0-40L22 12H0Z" fill="${DK(c,.2)}"/><path d="M0-40L22 12H-22Z" fill="url(#a4v)"/></g>`;
const house=(x,y,c,r,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">`+AO(8,9,44,7)+
 `<path d="M22-26L36-33V1L22 8Z" fill="${DK(c,.24)}"/><path d="M22-26L36-33V1L22 8Z" fill="url(#a4v)"/>`+
 `<rect x="-22" y="-26" width="44" height="34" fill="${c}"/><rect x="-22" y="-26" width="44" height="34" fill="url(#a4v)"/><path d="M-22-26L0-44L22-26Z" fill="${LT(c,.1)}"/>`+
 `<path d="M0-48L14-55L42-29L28-22Z" fill="${r}"/><path d="M0-48L14-55L42-29L28-22Z" fill="url(#a4v)"/><path d="M-28-22L0-48L28-22L23.6-20L0-41.6L-23.6-20Z" fill="${DK(r,.18)}"/>`+
 `<rect x="-22" y="-20" width="44" height="5" fill="#1b0f45" opacity=".12"/>`+
 `<rect x="-6.6" y="-10.6" width="13.2" height="18.6" rx="6.6" fill="#fff" opacity=".7"/><rect x="-6" y="-10" width="12" height="18" rx="6" fill="#8a4e2e"/><rect x="-6" y="-10" width="12" height="18" rx="6" fill="url(#a4v)"/>`+
 [-13.5,13.5].map(wx=>`<rect x="${wx-5.6}" y="-15.6" width="11.2" height="11.2" rx="2.4" fill="#fff"/><rect x="${wx-4.4}" y="-14.4" width="8.8" height="8.8" rx="1.6" fill="url(#a4g)"/><path d="M${wx-1} -14.4H${wx+2}L${wx-4.4} -7V-10Z" fill="#fff" opacity=".3"/>`).join('')+
 `<path d="M26-17L32-20V-10L26-7Z" fill="url(#a4g)" opacity=".8"/></g>`;
const flowers=(n,y0=560,h=230,seed=0)=>Array.from({length:n},(_,i)=>{const x=(i*97+seed*31)%400,y=y0+((i*53+seed*17)%h),c=['#ff86b8','#ffd23f','#fff','#b59cff','#ff7a5c'][i%5],k=.7+((y-y0)/h)*.5;
  return `<g transform="translate(${x} ${y}) scale(${n1(k)})"><ellipse cy="6" rx="7" ry="2.4" fill="#1b0f45" opacity=".12"/><circle cx="-3.4" r="3.4" fill="${c}"/><circle cx="3.4" r="3.4" fill="${c}"/><circle cy="-3.4" r="3.4" fill="${c}"/><circle cy="3.4" r="3.4" fill="${c}"/><circle r="6.8" fill="url(#a4s)"/><circle r="2.4" fill="#ffb43a"/></g>`}).join('');
const tufts=(n,y0,h,c,seed=0)=>Array.from({length:n},(_,i)=>{const x=(i*71+seed*13)%400,y=y0+((i*37+seed*7)%h);return `<path d="M${x} ${y}q2-9 4-1q2-11 4 0q2-8 4 1" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}).join('');
const bush=(x,y,s,c,d)=>`<g transform="translate(${x} ${y}) scale(${s})">`+AO(0,18,32,6)+[[-14,4,13],[14,4,13],[0,-4,17]].map(([cx,cy,r])=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#a4s)"/>`).join('')+`</g>`;
const sky=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const glow=(id,c)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity=".7"/><stop offset=".4" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
/* v4 scene parts */
const GSTOP=(id,stops,v=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="${v?1:0}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}"${a<1?` stop-opacity="${a}"`:''}/>`).join('')}</linearGradient>`;
const HILL=(d,c,o=1)=>`<path d="${d}" fill="${c}"/><path d="${d}" fill="url(#a4hl)"${o<1?` opacity="${o}"`:''}/>`;
const HAZE=(y,h,c='#eaf6ff',o=.7)=>`<rect y="${y}" width="400" height="${h}" fill="${c}" opacity="0"/><rect y="${y}" width="400" height="${h}" fill="url(#a4y)" opacity="${o}"/>`;
const SUN=(x,y,r=40)=>`<circle cx="${x}" cy="${y}" r="${r*4.4}" fill="url(#s4sun)"/><circle cx="${x}" cy="${y}" r="${r*1.5}" fill="url(#a4h)" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#s4sd)"/>`;
const SUNDEF=`<radialGradient id="s4sun"><stop offset="0" stop-color="#fff4c0" stop-opacity=".75"/><stop offset=".25" stop-color="#fff4c0" stop-opacity=".3"/><stop offset="1" stop-color="#fff4c0" stop-opacity="0"/></radialGradient><radialGradient id="s4sd" cx=".45" cy=".42" r=".6"><stop offset="0" stop-color="#fffef2"/><stop offset=".55" stop-color="#ffe77a"/><stop offset="1" stop-color="#ffc52e"/></radialGradient>`;
const BALL3=(x,y,r,c,rim='#bfe0ff')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#a4s)"/><circle cx="${n1(x-r*.34)}" cy="${n1(y-r*.38)}" r="${n1(r*.36)}" fill="url(#a4h)" opacity=".6"/>`;
const PLANET=(x,y,r,c,ring)=>(ring?`<path d="M${x-r*1.75} ${y}A${r*1.75} ${r*.42} 0 0 1 ${x+r*1.75} ${y}" transform="rotate(-14 ${x} ${y})" stroke="${ring}" stroke-width="${n1(r*.2)}" fill="none" stroke-linecap="round" opacity=".85"/>`:'')+
 BALL3(x,y,r,c)+`<path d="M${x-r} ${y+r*.1}Q${x} ${y+r*.42} ${x+r} ${y+r*.1}" stroke="${DK(c,.2)}" stroke-width="${n1(r*.16)}" fill="none" opacity=".35"/>`+
 (ring?`<path d="M${x-r*1.75} ${y}A${r*1.75} ${r*.42} 0 0 0 ${x+r*1.75} ${y}" transform="rotate(-14 ${x} ${y})" stroke="${ring}" stroke-width="${n1(r*.2)}" fill="none" stroke-linecap="round"/><path d="M${x-r*1.75} ${y}A${r*1.75} ${r*.42} 0 0 0 ${x+r*1.75} ${y}" transform="rotate(-14 ${x} ${y})" stroke="#fff" stroke-width="${n1(r*.05)}" fill="none" opacity=".5" transform-origin="0 0"/>`:'');
const STARS=(n,h,sd=0,y0=0)=>Array.from({length:n},(_,i)=>{const r=.6+(i%4)*.45;return `<circle${i%3?'':' class="tw"'} style="animation-delay:${(i%7)*.35}s" cx="${(i*89+13+sd*37)%400}" cy="${y0+(i*53+9+sd*11)%h}" r="${n1(r)}" fill="#fff" opacity="${n1(.45+(i%4)*.18)}"/>`}).join('');
const SPARK=(pts)=>pts.map(([x,y,s=1],i)=>`<g class="tw" style="animation-delay:${i*.5}s"><circle cx="${x}" cy="${y}" r="${8*s}" fill="url(#a4h)" opacity=".5"/><path d="M${x} ${y-9*s}Q${x+1.4*s} ${y-1.4*s} ${x+9*s} ${y}Q${x+1.4*s} ${y+1.4*s} ${x} ${y+9*s}Q${x-1.4*s} ${y+1.4*s} ${x-9*s} ${y}Q${x-1.4*s} ${y-1.4*s} ${x} ${y-9*s}Z" fill="#fff8d6"/></g>`).join('');
const ROCKETS=(x,y,a=12,s=1)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><ellipse cx="0" cy="60" rx="14" ry="26" fill="url(#a4h)" opacity=".5"/><path d="M-9 28H9L0 56Z" fill="#ffb43a"/><path d="M-5 28H5L0 44Z" fill="#fff6c8"/>`+
 SS('M-16 8L-29 31L-15 27Z','#ff5a64')+SS('M16 8L29 31L15 27Z','#e8434f')+SS('M0-52C16-38 20-12 16 28H-16C-20-12-16-38 0-52Z','#f6f4ff')+
 SS('M0-52C9-44 13-34 15-24H-15C-13-34-9-44 0-52Z','#ff5a64')+`<circle cy="-4" r="10.4" fill="url(#a4m)"/><circle cy="-4" r="7.6" fill="url(#a4g)"/><path d="M-4-10L1-11L-5 0Z" fill="#fff" opacity=".4"/>`+SPEC(-8,-20,3,12,4,.7)+`</g>`;
const BOAT=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">`+AO(0,16,40,6)+`<path d="M0 0V-48" stroke="#8a5a3a" stroke-width="3"/>`+SS('M3-46L28-6H3Z','#fbfaff')+SS('M-3-38L-22-6H-3Z','#ffd25a')+
 SS('M-36 0H36L26 18H-26Z','#ff6a55')+`<rect x="-32" y="4" width="62" height="3" fill="#fff" opacity=".85"/></g>`;
const WHALE=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">`+SS('M-30 22C-34 0-14-16 4-14C20-12 28 2 30 14C24 22 8 26-6 26C-16 26-26 25-30 22Z','#4f7fe8')+
 `<path d="M-28 20C-14 26 14 26 30 14C26 22 14 28 0 28C-14 28-24 26-28 20Z" fill="#d6e6ff"/>`+SPEC(-8,-8,12,3,-8,.7)+EYE(12,2,3.6,4.4,.8,.4)+
 K('M14 12Q19 15 23 11',1.8,MOUTH)+`<path d="M-4-14V-28M-4-28C-10-34-16-33-18-30M-4-28C2-34 8-33 10-30" stroke="#d6f0ff" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const WAVES=(y0,n,step,o=.5,w=2.6)=>Array.from({length:n},(_,r)=>`<path d="M${-30+(r%2)*24} ${y0+r*step}${Array.from({length:9},()=>`q12 -7 24 0t24 0`).join('')}" stroke="#fff" stroke-width="${n1(w*(.7+r*.12))}" fill="none" opacity="${n1(o*(.55+r*.09))}" stroke-linecap="round"/>`).join('');
const BOX3=(x,y,w,h,c,top,dx=14,dy=7)=>`<path d="M${x+w} ${y}l${dx} ${-dy}V${800}H${x+w}Z" fill="${DK(c,.25)}"/><path d="M${x} ${y}l${dx} ${-dy}H${x+w+dx}l${-dx} ${dy}Z" fill="${top||LT(c,.3)}"/>`+
 `<rect x="${x}" y="${y}" width="${w}" height="${800-y}" fill="${c}"/><rect x="${x}" y="${y}" width="${w}" height="${800-y}" fill="url(#a4x)"/>`;
const SCN={
 day:()=>`<defs>${GSTOP('s4d',[[0,'#2f8ff0'],[.28,'#7cc4ff'],[.44,'#cdeeff'],[.52,'#fff3d8']])}${SUNDEF}</defs>
  <rect width="400" height="800" fill="url(#s4d)"/>${SUN(318,120,38)}
  ${cloud(60,110,0)}${cloud(250,210,1,.8)}${cloud(-20,300,2,.65)}
  ${HILL('M0 360Q60 280 130 330Q190 250 260 320Q320 268 400 326V800H0Z','#bcdcea')}${HAZE(300,120,'',.5)}
  ${HILL('M0 420Q100 364 210 410T400 390V800H0Z','#9fd68c')}${house(80,420,'#ffd0b8','#f2705c',.8)}${house(306,402,'#cfe0ff','#5b8cf0',.75)}${tree(150,404,.6,'#73c86a')}${tree(356,404,.55,'#73c86a')}${pine(230,400,.7,'#5cb878')}
  ${HAZE(380,80,'',.35)}
  ${HILL('M0 520Q120 452 250 505T400 485V800H0Z','#7ccc5f')}${tufts(14,520,90,'#9be287',1)}
  ${tree(36,540,1.1,'#5cc157')}${tree(372,520,.9,'#5cc157')}${bush(300,560,1,'#56b952')}
  ${HILL('M0 640Q140 582 260 628T400 606V800H0Z','#5fbd4c')}${tufts(22,650,140,'#83d66d',2)}${flowers(26,650,140)}
  ${bush(30,700,1.3,'#4aad45')}${bush(380,690,1.2,'#4aad45')}${tree(330,770,1.4,'#46ad4f')}${tree(60,800,1.5,'#46ad4f')}`,
 town:()=>`<defs>${GSTOP('s4t',[[0,'#3a9af2'],[.3,'#8fd0ff'],[.55,'#e4f5ff'],[.7,'#fff6e6']])}${SUNDEF}${GSTOP('s4r',[[0,'#8a8fa8'],[1,'#5d627c']])}</defs>
  <rect width="400" height="800" fill="url(#s4t)"/>${SUN(72,112,30)}${cloud(250,120,0,.9)}${cloud(40,220,1,.6)}
  ${[[0,420,70],[60,380,56],[110,430,60],[170,360,64],[236,410,58],[290,370,70],[352,420,60]].map(([x,y,w],i)=>BOX3(x,y,w,0,['#c8ddf2','#d3e5f6','#c2d8ef'][i%3],'#e6f0fb',8,4)+
    Array.from({length:6},(_,r)=>Array.from({length:Math.floor(w/22)},(_,k)=>`<rect x="${x+10+k*20}" y="${y+16+r*30}" width="10" height="14" rx="2" fill="#fff" opacity=".5"/>`).join('')).join('')).join('')}
  ${HAZE(330,170,'',.55)}
  ${[[16,470,88,'#ffcf6b','#ff9f43'],[118,440,80,'#9fd0ff','#5a9fef'],[208,480,82,'#ffbcd0','#ff7eb0'],[302,450,86,'#bfe6a6','#5cb85a']].map(([x,y,w,c,r])=>BOX3(x,y,w,0,c,LT(c,.35))+
    `<rect x="${x-4}" y="${y-8}" width="${w+8}" height="12" rx="4" fill="${r}"/><rect x="${x-4}" y="${y-8}" width="${w+8}" height="12" rx="4" fill="url(#a4v)"/><rect x="${x}" y="${y+4}" width="${w}" height="6" fill="#1b0f45" opacity=".14"/>`+
    Array.from({length:6},(_,rr)=>Array.from({length:Math.floor((w-10)/26)},(_,k)=>{const wx=x+12+k*26,wy=y+22+rr*32;return `<rect x="${wx-1.4}" y="${wy-1.4}" width="18.8" height="22.8" rx="4" fill="${DK(c,.2)}" opacity=".5"/><rect x="${wx}" y="${wy}" width="16" height="20" rx="3.4" fill="url(#a4g)"/><path d="M${wx+5} ${wy}H${wx+10}L${wx} ${wy+14}V${wy+6}Z" fill="#fff" opacity=".28"/><rect x="${wx-2}" y="${wy+20}" width="20" height="3" rx="1.5" fill="${LT(c,.4)}"/>`}).join('')).join('')).join('')}
  ${AO(200,640,240,14)}<rect y="634" width="400" height="22" fill="#d9cdb8"/><rect y="634" width="400" height="4" fill="#f2ead8"/><rect y="656" width="400" height="144" fill="url(#s4r)"/><rect y="656" width="400" height="10" fill="#1b0f45" opacity=".18"/>
  ${Array.from({length:7},(_,i)=>`<rect x="${i*64+8}" y="722" width="36" height="7" rx="3.5" fill="#fff6d0" opacity=".9"/>`).join('')}<rect y="790" width="400" height="10" fill="#cfc4ad"/>
  ${tree(40,612,1.2,'#5cc157')}${tree(370,604,1.1,'#5cc157')}${bush(200,624,1,'#56b952')}${flowers(10,626,10,3)}`,
 sea:()=>`<defs>${GSTOP('s4e',[[0,'#3392f0'],[.3,'#8acdff'],[.46,'#e0f4ff']])}${SUNDEF}${GSTOP('s4w',[[0,'#bfe9ff'],[.05,'#5cc3f5'],[.45,'#239ae6'],[1,'#0f63bd']])}${GSTOP('s4b',[[0,'#fff2cf'],[.3,'#ffe2a6'],[1,'#f2c27e']])}
   <radialGradient id="s4g" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="400" height="800" fill="url(#s4e)"/>${SUN(300,140,38)}
  ${cloud(50,140,0,.85)}${cloud(220,240,1,.6)}
  ${[[90,280],[130,300]].map(([x,y])=>K(`M${x} ${y}q8-8 16 0q8-8 16 0`,2.6,'#5a5a8a')).join('')}
  <rect y="380" width="400" height="420" fill="url(#s4w)"/><path d="M230 380A70 260 0 0 0 370 380Z" fill="url(#s4g)"/>
  ${BOAT(300,372,.85)}${WAVES(410,7,34,.55)}
  <path d="M0 626Q100 598 200 616T400 606V800H0Z" fill="#7fd6ff" opacity=".55"/>
  ${HILL('M0 650Q120 622 240 646T400 636V800H0Z','#ffe2a6',.7)}<path d="M0 650Q120 622 240 646T400 636V800H0Z" fill="url(#s4b)"/>
  <path d="M0 650Q120 622 240 646T400 636" stroke="#fff" stroke-width="6" fill="none" opacity=".9"/><path d="M0 660Q120 632 240 656T400 646" stroke="#e8c48a" stroke-width="4" fill="none" opacity=".5"/>
  <g transform="translate(90 720)">${AO(10,4,46,8)}<path d="M0 0V-70" stroke="#8a6a5a" stroke-width="4"/>${SS('M-50-60Q0-110 50-60Z','#ff6b6b')}<path d="M-50-60Q-25-80 0-60Q25-80 50-60Z" fill="#fff" opacity=".85"/><path d="M-50-60Q-25-80 0-60Q25-80 50-60Z" fill="url(#a4v)"/></g>
  ${[[230,700,'#ff86b8'],[300,740,'#fff6e8'],[360,690,'#ffb43a']].map(([x,y,c])=>`<ellipse cx="${x}" cy="${y+12}" rx="13" ry="3" fill="url(#a4o)"/>`+SS(`M${x} ${y}l-10 10q10 8 20 0z`,c)).join('')}
  ${AO(180,778,22,5)}${BALL3(180,760,18,'#ff6b4a')}<path d="M162 760Q180 752 198 760M180 742Q172 760 180 778" stroke="#fff" stroke-width="4" fill="none"/>`,
 night:()=>`<defs>${sky('nk','#0f1446','#2c2f7c','#5a4aa0')}${glow('mg','#fff6c8')}</defs>
  <rect width="400" height="800" fill="url(#nk)"/><circle cx="308" cy="128" r="120" fill="url(#mg)"/><path d="M318 72A56 56 0 1 0 360 168A44 44 0 1 1 318 72Z" fill="#fff1a8"/><path d="M318 72A56 56 0 1 0 360 168A44 44 0 1 1 318 72Z" fill="url(#a4s)"/>
  ${STARS(46,420,2)}${SPARK([[60,90],[180,60],[240,220],[30,300]])}
  ${HILL('M0 420Q90 350 190 400T400 380V800H0Z','#3a4f8e')}${pine(40,400,.8,'#2e4180')}${pine(330,384,.9,'#2e4180')}${pine(370,396,.7,'#2e4180')}
  ${HILL('M0 500Q120 440 250 490T400 470V800H0Z','#2d6a62')}
  <g transform="translate(104 500)">${AO(0,10,60,8)}${SP('M-46-56H46V10H-46Z','#c9443a',0)}<path d="M-54 -52L0 -96L54 -52Z" fill="#8f2b2b"/><path d="M-54 -52L0 -96L54 -52Z" fill="url(#a4v)"/><rect x="-16" y="-28" width="32" height="38" fill="#7a2420"/><path d="M-16-28L16 10M16-28L-16 10" stroke="#f5d7a1" stroke-width="3.4"/><rect x="-8" y="-72" width="16" height="14" rx="3" fill="#ffd96a"/><rect x="-46" y="-56" width="92" height="5" fill="#f5d7a1"/></g>
  <g transform="translate(172 500)">${SP('M-14-60A14 14 0 0 1 14-60V10H-14Z','#b9c4dc',0)}</g>
  ${tree(300,470,1,'#25574f')}
  ${HILL('M0 590Q140 540 270 590T400 570V800H0Z','#234c44')}${tufts(14,600,180,'#2f6158',4)}
  ${Array.from({length:12},(_,i)=>`<rect x="${i*36+4}" y="590" width="9" height="46" rx="3" fill="#a07a56"/>`).join('')}<rect x="0" y="602" width="400" height="7" rx="3" fill="#a07a56"/><rect x="0" y="620" width="400" height="7" rx="3" fill="#a07a56"/>
  ${Array.from({length:12},(_,i)=>`<g class="tw" style="animation-delay:${(i%5)*.5}s"><circle cx="${(i*67+20)%400}" cy="${480+(i*41)%260}" r="9" fill="url(#a4h)" opacity=".35"/><circle cx="${(i*67+20)%400}" cy="${480+(i*41)%260}" r="2.6" fill="#fff38a"/></g>`).join('')}`,
 space:()=>`<defs>${GSTOP('s4s',[[0,'#050318'],[.5,'#17125a'],[1,'#33257e']])}${glow('nb1','#ff7ec8')}${glow('nb2','#6cc6ff')}${glow('nb3','#b48cff')}</defs>
  <rect width="400" height="800" fill="url(#s4s)"/><ellipse cx="80" cy="330" rx="240" ry="170" fill="url(#nb1)" opacity=".45"/><ellipse cx="340" cy="560" rx="240" ry="190" fill="url(#nb2)" opacity=".38"/><ellipse cx="220" cy="120" rx="200" ry="110" fill="url(#nb3)" opacity=".3"/>
  ${STARS(90,800,0)}${SPARK([[50,80],[300,240],[120,520],[360,700,.8],[210,140,.8]])}
  ${PLANET(70,170,34,'#ff8a65','#ffd23f')}${PLANET(340,330,22,'#5cc0ff')}
  <circle cx="352" cy="724" r="60" fill="#8b7cf0"/><circle cx="352" cy="724" r="60" fill="url(#a4s)"/><circle cx="330" cy="700" r="11" fill="#6f5fd6"/><circle cx="330" cy="700" r="11" fill="url(#a4s)" opacity=".8"/><circle cx="372" cy="742" r="7" fill="#6f5fd6"/>
  ${ROCKETS(200,600,-18,.7)}`,
 party:()=>`<defs>${sky('pt','#ffd1e3','#ffe4ee','#fff1f6')}<pattern id="pdots" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="3.4" fill="#fff" opacity=".7"/><circle cx="27" cy="27" r="3.4" fill="#ffb8d2" opacity=".6"/></pattern></defs>
  <rect width="400" height="800" fill="url(#pt)"/><rect width="400" height="800" fill="url(#pdots)"/>
  ${[0,1,2].map(r=>`<path d="M-10 ${50+r*96}Q200 ${120+r*96} 410 ${50+r*96}" stroke="#c94a85" stroke-width="2.4" fill="none"/>`+Array.from({length:11},(_,i)=>{const x=i*40,y=50+r*96+Math.sin((i/10)*Math.PI)*34,d=`M${x} ${y}h22l-11 22z`;return `<path d="${d}" fill="${['#ffd23f','#6cc6ff','#6fd88a','#a395ff','#ff7a5c'][(i+r)%5]}"/><path d="${d}" fill="url(#a4v)"/>`}).join('')).join('')}
  ${[[44,380,'#ff6b6b'],[92,350,'#ffd23f'],[66,300,'#6cc6ff'],[316,370,'#6fd88a'],[362,330,'#a395ff'],[336,290,'#ff86b8']].map(([x,y,c],i)=>`<g class="bl" style="animation-delay:${i*.4}s"><path d="M${x} ${y+40}q8 40-4 90" stroke="#b07a9a" stroke-width="1.6" fill="none"/><path d="M${x-4} ${y+31}h8l-4 7z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="26" ry="32" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="26" ry="32" fill="url(#a4s)"/><ellipse cx="${x-9}" cy="${y-12}" rx="6" ry="11" fill="url(#a4h)" transform="rotate(20 ${x-9} ${y-12})"/></g>`).join('')}
  ${AO(200,640,260,16)}<rect y="640" width="400" height="160" fill="#ffc49a"/><rect y="640" width="400" height="160" fill="url(#a4hl)"/>${Array.from({length:6},(_,i)=>`<rect y="${650+i*26}" width="400" height="2" fill="#f2a979"/>`).join('')}<rect y="632" width="400" height="12" fill="#ffd9b8"/>
  ${Array.from({length:30},(_,i)=>`<rect x="${(i*53)%400}" y="${(i*97)%620}" width="7" height="12" rx="2" fill="${['#ffd23f','#6cc6ff','#6fd88a','#a395ff','#ff7a5c'][i%5]}" transform="rotate(${i*41} ${(i*53)%400} ${(i*97)%620})" opacity=".8"/>`).join('')}`,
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
 book:()=>`<defs>${sky('bk','#ffc59a','#ffe2bf','#fff4de')}${glow('bs','#fff1a0')}</defs>
  <rect width="400" height="800" fill="url(#bk)"/><circle cx="90" cy="150" r="120" fill="url(#bs)"/><circle cx="90" cy="150" r="40" fill="#ffe27a"/>${cloud(230,130,0)}${cloud(40,260,1,.7)}
  <path d="M0 400Q80 320 170 370Q250 300 330 360Q370 330 400 350V800H0Z" fill="#f7d3b0"/>
  <path d="M0 470Q140 400 280 460T400 440V800H0Z" fill="#b6e59e"/>${tree(70,460,.7,'#8fd77a','#79c566')}${pine(150,448,.6,'#7cc77f')}
  <path d="M0 580Q130 530 260 580T400 560V800H0Z" fill="#8fd37a"/>${tufts(14,590,80,'#a7e08f',5)}
  ${tree(330,560,2.1,'#58bb5c','#46a44d')}${Array.from({length:10},(_,i)=>`<rect x="${i*42}" y="640" width="8" height="40" rx="3" fill="#d79a62"/>`).join('')}<rect y="648" width="400" height="6" rx="3" fill="#d79a62"/><rect y="664" width="400" height="6" rx="3" fill="#d79a62"/>
  <path d="M0 690Q140 660 260 690T400 680V800H0Z" fill="#6cc35d"/>${flowers(30,700,100,7)}${bush(40,720,1.2,'#4cae4c','#3c963f')}`
};

// v4: 갈림길 메뉴 — 위: 우주, 가운데: 마을, 아래: 바다. 표지판이 세 방향을 가리켜요. (CG look: haze, shaded volumes, soft shadows)
SCN.menu=()=>`<defs>${GSTOP('mzs',[[0,'#0a0828'],[.55,'#2a2178'],[1,'#6a54c8']])}${GSTOP('mzv',[[0,'#bfe6ff'],[.4,'#e6f6ff'],[1,'#fff8e6']])}${GSTOP('mzw',[[0,'#bdeeff'],[.06,'#55c6f6'],[.5,'#2a9ae6'],[1,'#1366c2']])}${GSTOP('mzb',[[0,'#fff3d2'],[1,'#f0c584']])}${glow('mzg','#c9a8ff')}${glow('mzp','#ff8fc8')}
  <radialGradient id="mzl" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <rect width="400" height="800" fill="url(#mzv)"/>
  <rect width="400" height="318" fill="url(#mzs)"/><ellipse cx="300" cy="120" rx="220" ry="150" fill="url(#mzg)" opacity=".55"/><ellipse cx="60" cy="230" rx="200" ry="110" fill="url(#mzp)" opacity=".35"/>
  ${STARS(46,250,1)}${SPARK([[40,60],[200,40],[360,206,.8],[150,214,.7]])}
  ${PLANET(92,130,38,'#ff94bd','#ffc94a')}${BALL3(190,90,12,'#7fe0ff')}
  ${ROCKETS(338,150,12,1)}
  <g opacity=".96">${[[-10,300,46],[40,286,40],[96,296,44],[150,282,40],[206,292,46],[262,280,42],[318,294,44],[372,284,46],[420,300,40]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#a4cl)"/>`).join('')}</g>
  ${[[40,268],[150,264],[262,262],[372,266]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="20" fill="url(#a4h)" opacity=".7"/>`).join('')}
  <path d="M-20 318Q90 300 200 312T420 306V340H-20Z" fill="#eef7ff"/>
  ${HILL('M0 396Q70 340 150 378Q230 330 300 370Q350 346 400 364V560H0Z','#c4e4d2')}${HAZE(330,80,'',.6)}
  ${HILL('M0 450Q110 400 210 440T400 420V580H0Z','#a2d98a')}
  ${house(60,446,'#ffd6bf','#ff7a5c',.95)}${house(330,430,'#cfe1ff','#5f8ff0',.9)}${house(118,474,'#fff1c0','#ffad38',.7)}${tree(18,452,.7,'#68c868')}${tree(384,446,.6,'#68c868')}${pine(286,446,.7,'#58b872')}
  ${HILL('M0 500Q130 466 260 494T400 484V600H0Z','#7fcd62')}${tufts(10,505,30,'#9be287',2)}
  <path d="M200 320C170 350 236 362 214 394S170 436 196 472S238 520 206 556" stroke="#1b0f45" stroke-width="26" fill="none" stroke-linecap="round" opacity=".06"/>
  <path d="M200 318C170 348 236 360 214 392S170 434 196 470S238 518 206 554" stroke="#f0d6a4" stroke-width="22" fill="none" stroke-linecap="round"/>
  <path d="M197 316C167 346 233 358 211 390S167 432 193 468S235 516 203 552" stroke="#fff3d6" stroke-width="8" fill="none" stroke-linecap="round" opacity=".7"/>
  <g transform="translate(286 502)">${AO(0,10,26,5)}<rect x="-4" y="-56" width="8" height="66" rx="4" fill="#a86a3e"/><rect x="-4" y="-56" width="8" height="66" rx="4" fill="url(#a4x)"/>
   ${SP('M-2-58H34L44-50L34-42H-2Z','#a493ff',0)}<path d="M12-50l3.6-6 3.6 6-3.6-1.8z" fill="#fff3c4"/>
   ${SP('M2-38H-34L-44-30L-34-22H2Z','#ffc94a',0)}<path d="M-24-34h10v8h-10z" fill="#fff" opacity=".9"/><path d="M-27-33l8-6 8 6z" fill="#ff7a5c"/>
   ${SP('M-2-18H34L44-10L34-2H-2Z','#4cb4f0',0)}<path d="M8-10q4-4 8 0t8 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
  ${flowers(8,520,26,3)}${bush(30,522,.9,'#58bb52')}
  <path d="M0 546Q100 530 200 542T400 536V600H0Z" fill="url(#mzb)"/><path d="M0 548Q100 532 200 544T400 538" stroke="#fffaf0" stroke-width="4" fill="none" opacity=".9"/>
  <path d="M0 574Q100 560 200 570T400 566V800H0Z" fill="url(#mzw)"/><path d="M220 572A80 230 0 0 0 380 572Z" fill="url(#mzl)" opacity=".7"/>
  <path d="M0 574Q100 560 200 570T400 566" stroke="#fff" stroke-width="5" fill="none" opacity=".9"/>
  ${WAVES(610,6,34,.5)}
  ${BOAT(70,690,1)}${WHALE(330,712,1)}
  ${[[150,760,5],[170,740,3.4],[260,770,4],[40,780,3]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".6"/><circle cx="${n1(x-r*.35)}" cy="${n1(y-r*.35)}" r="${n1(r*.3)}" fill="#fff" opacity=".8"/>`).join('')}`;
/* zoo / farm / book keep their v2 layout but get the v4 light: shaded ground layers, CG sun, form-shaded props */
['zoo','farm','book'].forEach(k=>{const f=SCN[k];SCN[k]=()=>`<defs>${SUNDEF}</defs>`+f()
 .replace(/<circle cx="(\d+)" cy="(\d+)" r="(\d+)" fill="#(?:ffd23f|ffe27a)"\/>/g,(m,x,y,r)=>+r>=30?SUN(+x,+y,+r):m)
 .replace(/<circle cx="\d+" cy="\d+" r="\d+" fill="(?:url\(#[a-z]+\)|#ffd23f)"(?: opacity="[.\d]+")?\/>/g,m=>/r="(5\d|1\d\d)"/.test(m)?'':m)
 .replace(/<path d="(M0 [^"]*V800H0Z)" fill="(#[0-9a-f]{6})"\/>/g,(m,d)=>m+`<path d="${d}" fill="url(#a4hl)"/>`)
 .replace(/<rect (x="[^"]*" y="[^"]*" width="(\d+)" height="(\d+)"(?: rx="[^"]*")?) fill="#[0-9a-f]{6}"\/>/g,(m,a,w,h)=>+w>=14&&+w<200&&+h>=14?m+`<rect ${a} fill="url(#a4v)"/>`:m)
 .replace(/<ellipse (rx="\d+" ry="\d+") fill="#[0-9a-f]{6}"\/>/g,(m,a)=>m+`<ellipse ${a} fill="url(#a4s)"/>`)});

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

const picK3=id=>`<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${K3[id]}</svg>`;
const picId=id=>{if(K3[id])return picK3(id);if(EXTRA[id])return picExtra(id);const k=KEY[id];if(!k)return null;const s=pic(k);return s&&s.startsWith('<svg')?s:null};
/* ---------- ART.title: chunky extruded logo lettering drawn from rounded strokes (no fonts) ----------
   Each Hangul syllable is built in a 100 x 112 box from jamo strokes; drawn as: soft drop shadow -> dark rim/extrusion -> gradient face -> gloss. */
const TJ={
 'ㅎt':'M23 4H37M7 18H53','ㅎo':[30,43,14.5,12.5],
 'ㅏ':'M72 4V64M72 33H92','ㅓ':'M80 4V64M58 33H80','ㄴ':'M18 70V100H88','ㅁf':'M22 71H80V103H22Z',
};
const TSY={
 '한':[TJ['ㅎt'],['e',...TJ['ㅎo']],'M70 4V62M70 32H92','M18 70V101H88'],
 '글':['M16 6H82V30','M6 46H94','M16 62H83V80H17V101H86'],
 '영':[['e',28,31,19,19],'M80 4V66M60 22H80M60 46H80',['e',50,90,28,16]],
 '어':[['e',32,56,22,28],'M82 4V108M60 56H82'],
 '숫':['M50 5Q44 22 20 32M53 17Q62 27 80 32','M6 47H94M50 47V61','M50 68Q44 88 20 101M53 80Q62 92 80 101'],
 '자':['M10 22H56M34 24Q30 62 8 88M37 52Q46 72 60 88','M80 6V106M80 56H96'],
 '모':['M18 5H82V50H18Z','M50 52V74M5 87H95'],
 '험':[TJ['ㅎt'],['e',...TJ['ㅎo']],'M80 4V64M60 34H80','M16 72H84V106H16Z'],
};
const TCOL={ko:['#ffffff','#ffe9a8','#e0701a','#8a3a12'],en:['#ffffff','#e3f4ff','#1f74c9','#123f7a'],num:['#ffffff','#efe9ff','#6a4fd6','#3a2590']};
const TWORD={ko:'한글 모험',en:'영어 모험',num:'숫자 모험'};
const TITLE=id=>{const w=TWORD[id];if(!w)return null;const [f1,f2,ex,rim]=TCOL[id];
 const sc=.56,SW=14.5,adv=100*sc+5,gap=18;let x=0;const parts=[];
 for(const ch of w){if(ch===' '){x+=gap;continue}parts.push([ch,x]);x+=adv}
 x-=5;const ox=(300-x)/2,oy=(80-112*sc)/2-2;
 const geo=parts.map(([ch,px])=>`<g transform="translate(${n1(ox+px)} ${n1(oy)}) scale(${sc})">`+TSY[ch].map(p=>Array.isArray(p)?`<ellipse cx="${p[1]}" cy="${p[2]}" rx="${p[3]}" ry="${p[4]}"/>`:`<path d="${p}"/>`).join('')+`</g>`).join('');
 const L=(stroke,wd,extra='')=>`<g fill="none" stroke="${stroke}" stroke-width="${wd}" stroke-linecap="round" stroke-linejoin="round"${extra}>${geo}</g>`;
 const gid='a4tt-'+id;
 return `<svg class="ttl" viewBox="0 0 300 80" role="img" aria-label="${w}"><defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="0" y1="${n1(oy)}" x2="0" y2="${n1(oy+112*sc)}"><stop offset="0" stop-color="${f1}"/><stop offset=".55" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient></defs>`+
  L('#1b0f45',SW+13,` opacity=".18" transform="translate(0 6)"`)+
  L(rim,SW+7,` transform="translate(0 3.8)"`)+L(rim,SW+7)+
  L(ex,SW,` transform="translate(0 3.6)"`)+L(ex,SW,` transform="translate(0 1.8)"`)+
  L(`url(#${gid})`,SW)+L('#fff',SW*.3,` opacity=".55" transform="translate(-.6 -1.6)"`)+`</svg>`};
const SCENE_ALIAS={road:'town'};
return {ids,bus:BUS,host,title:TITLE,scene:n=>(SCN[n]||SCN[SCENE_ALIAS[n]]||SCN.day)(),pic:picId,
  rocket:typeof ROCKETBIG!=='undefined'?ROCKETBIG:'',flame:n=>typeof FLAME!=='undefined'?FLAME(n):'',
  curtain:typeof CURTAIN!=='undefined'?CURTAIN:'',ground:typeof GROUNDSVG!=='undefined'?GROUNDSVG:''};
})();
