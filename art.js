/* =====================================================================
   art.js — 그림 전용 파일 (빵빵이, 배경 장면, 동물·탈것·물건 그림)
   v5 "Toy CG" (2026-12): 진행자 셋 + 모든 동물·탈것 그림은 아래 A5 모듈 (온몸, 3/4 각도, 진짜 비율, 넘버블락스 눈). 물건·배경은 v4 그대로.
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

/* =====================================================================
   v5 "Toy CG" characters (art5/new-characters.js, approved): full body, 3/4 view, real proportions, Numberblocks-like eyes.
   Hosts 빵빵이·돌돌이·삐삐 + every animal and vehicle picture. Defs ids are "a5<pic>-…", deterministic, kept once in a hidden store.
   ===================================================================== */
const A5=(()=>{
'use strict';
const n=v=>+(+v).toFixed(2);
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const toHex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return toHex(A.map((v,i)=>v+(B[i]-v)*t))};
/* coloured shadow: darker AND warmer/more saturated (CG subsurface feel), never grey mud */
const shade=(c,t)=>{const A=hex(c);return toHex([A[0]*(1-t*.72),A[1]*(1-t*1.02),A[2]*(1-t*.8)])};
const light=(c,t)=>mix(c,'#fffaf2',t);
const INK='#1f1a33',MOUTH='#5b1f35',TONGUE='#ff7b95';

/* shared defs store: every gradient/clip id is "a5<pic>-…" and deterministic, so the first time an id is seen its def is
   put once into a hidden 0×0 <svg> at the top of <body> (not display:none — iOS Safari drops paint servers there).
   Same pic many times on a page → one copy of its defs. Without a document (node) the defs stay inline. */
const REG=(()=>{const seen=new Set();let store=null;
  return defs=>{if(typeof document==='undefined'||!document.createElementNS)return defs.join('');
    try{if(!store||!store.isConnected){const host=document.body||document.documentElement;
        const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');
        s.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden;pointer-events:none');s.id='a5store';
        store=document.createElementNS('http://www.w3.org/2000/svg','defs');s.appendChild(store);host.insertBefore(s,host.firstChild);seen.clear()}
      let add='';for(const d of defs){const m=/id="([^"]+)"/.exec(d);if(!m||seen.has(m[1]))continue;seen.add(m[1]);add+=d}
      if(add)store.insertAdjacentHTML('beforeend',add);return ''}catch(e){return defs.join('')}}})();
/* ---------- per-picture kit: collects <defs>, hands out material fills ---------- */
function Kit(name){
  const P='a5'+name+'-',defs=[],seen={};let clip=0;
  const add=(id,s)=>{if(!seen[id]){seen[id]=1;defs.push(s)}return `url(#${id})`};
  const K={P,
    /* round volume material: highlight upper-left, local colour, coloured core shadow, cool rim */
    m(c,o={}){const id=P+'m'+c.slice(1)+(o.tag||'');const cx=o.cx??.4,cy=o.cy??.36,fx=o.fx??.3,fy=o.fy??.22,r=o.r??.74;
      return add(id,`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">`+
        `<stop offset="0" stop-color="${light(c,.55)}"/><stop offset=".2" stop-color="${light(c,.22)}"/><stop offset=".48" stop-color="${c}"/>`+
        `<stop offset=".78" stop-color="${shade(c,.2)}"/><stop offset=".93" stop-color="${shade(c,.34)}"/><stop offset="1" stop-color="${mix(shade(c,.2),'#b9d2ff',.4)}"/></radialGradient>`)},
    /* cylinder (legs, necks, trunks): lit left, dark right edge, cool rim */
    cyl(c,ang=0){const id=P+'c'+c.slice(1)+(ang?'r'+ang:'');
      return add(id,`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"${ang?` gradientTransform="rotate(${ang} .5 .5)"`:''}>`+
        `<stop offset="0" stop-color="${shade(c,.08)}"/><stop offset=".22" stop-color="${light(c,.3)}"/><stop offset=".5" stop-color="${c}"/>`+
        `<stop offset=".84" stop-color="${shade(c,.3)}"/><stop offset="1" stop-color="${mix(shade(c,.24),'#b9d2ff',.35)}"/></linearGradient>`)},
    /* flat plane with gentle falloff (vehicle panels): v = vertical, dir = light direction */
    pl(c,top=.28,bot=.2,ang=0){const id=P+'p'+c.slice(1)+Math.round(top*100)+'_'+Math.round(bot*100)+'_'+ang;
      return add(id,`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"${ang?` gradientTransform="rotate(${ang} .5 .5)"`:''}>`+
        `<stop offset="0" stop-color="${light(c,top)}"/><stop offset=".45" stop-color="${c}"/><stop offset=".9" stop-color="${shade(c,bot)}"/><stop offset="1" stop-color="${shade(c,bot*1.3)}"/></linearGradient>`)},
    get bounce(){return add(P+'bn',`<linearGradient id="${P}bn" x1="0" y1="0" x2="0" y2="1"><stop offset=".68" stop-color="#ffe7bf" stop-opacity="0"/><stop offset="1" stop-color="#ffe2b0" stop-opacity=".34"/></linearGradient>`)},
    get rim(){return add(P+'rm',`<linearGradient id="${P}rm" x1="0" y1="0" x2="1" y2=".25"><stop offset=".8" stop-color="#d6e6ff" stop-opacity="0"/><stop offset=".97" stop-color="#d6e6ff" stop-opacity=".42"/><stop offset="1" stop-color="#d6e6ff" stop-opacity="0"/></linearGradient>`)},
    get gSpec(){return add(P+'sp',`<radialGradient id="${P}sp"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".4" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`)},
    get gAo(){return add(P+'ao',`<radialGradient id="${P}ao"><stop offset="0" stop-color="#2a1532" stop-opacity=".4"/><stop offset=".5" stop-color="#2a1532" stop-opacity=".16"/><stop offset="1" stop-color="#2a1532" stop-opacity="0"/></radialGradient>`)},
    get gnd(){return add(P+'gd',`<radialGradient id="${P}gd"><stop offset="0" stop-color="#2b1d48" stop-opacity=".46"/><stop offset=".35" stop-color="#2b1d48" stop-opacity=".24"/><stop offset="1" stop-color="#2b1d48" stop-opacity="0"/></radialGradient>`)},
    get gEye(){return add(P+'ew',`<radialGradient id="${P}ew" cx=".46" cy=".4" r=".66"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fbfaff"/><stop offset=".88" stop-color="#e4e1f1"/><stop offset="1" stop-color="#cdc8e2"/></radialGradient>`)},
    get gBlush(){return add(P+'bl',`<radialGradient id="${P}bl"><stop offset="0" stop-color="#ff5f86" stop-opacity=".38"/><stop offset="1" stop-color="#ff5f86" stop-opacity="0"/></radialGradient>`)},
    get glass(){return add(P+'gl',`<linearGradient id="${P}gl" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#bfe0ff"/><stop offset=".28" stop-color="#6f93d6"/><stop offset=".62" stop-color="#2f3f86"/><stop offset="1" stop-color="#1c2258"/></linearGradient>`)},
    get chrome(){return add(P+'cr',`<linearGradient id="${P}cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#e3e6f4"/><stop offset=".55" stop-color="#9ea4c6"/><stop offset=".8" stop-color="#d8dcf0"/><stop offset="1" stop-color="#7d82a8"/></linearGradient>`)},
    get tyre(){return add(P+'ty',`<radialGradient id="${P}ty" cx=".42" cy=".38" r=".62"><stop offset="0" stop-color="#5a5672"/><stop offset=".62" stop-color="#36324c"/><stop offset=".86" stop-color="#211e33"/><stop offset="1" stop-color="#14121f"/></radialGradient>`)},
    clipId(){return P+'k'+(clip++)},
    def(s){defs.push(s)},
    svg(body,vb='0 0 100 100',cls='art'){const d=REG(defs);return `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${d?`<defs>${d}</defs>`:''}${body}</svg>`}
  };
  /* drawing helpers bound to this kit */
  K.form=(el,c,o={})=>`<${el} fill="${K.m(c,o)}"/>`+(o.nb?'':`<${el} fill="${K.bounce}"/>`)+(o.rim===0?'':`<${el} fill="${K.rim}"/>`);
  K.cylf=(el,c,ang)=>`<${el} fill="${K.cyl(c,ang)}"/><${el} fill="${K.bounce}"/>`;
  K.spec=(x,y,rx,ry,r=0,o=.8)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${K.gSpec}" opacity="${o}"${r?` transform="rotate(${r} ${n(x)} ${n(y)})"`:''}/>`;
  K.ao=(x,y,rx,ry,o=1,r=0)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${K.gAo}"${o<1?` opacity="${o}"`:''}${r?` transform="rotate(${r} ${n(x)} ${n(y)})"`:''}/>`;
  K.ground=(x,y,rx,ry=4.6)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx*1.25)}" ry="${n(ry*1.6)}" fill="${K.gnd}" opacity=".55"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${K.gnd}"/>`;
  K.blush=(x,y,s=1)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(5*s)}" ry="${n(3.2*s)}" fill="${K.gBlush}"/>`;
  K.ink=(d,w=1.8,c=INK,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o<1?` opacity="${o}"`:''}/>`;
  /* Numberblocks-like eye: white oval, thin soft outline, one plain pupil; optional upper lid in skin colour.
     look = pupil offset (fraction of radius), lid = 0..1 of eye height covered from the top */
  K.eye=(x,y,rx,ry,{look=[-.18,.06],pk=.5,lid=0,skin=null,tilt=0,line=.75}={})=>{
    let s=`<ellipse cx="${n(x+rx*.12)}" cy="${n(y+ry*.16)}" rx="${n(rx*1.1)}" ry="${n(ry*1.08)}" fill="${K.gAo}" opacity=".9"/>`+
      `<g${tilt?` transform="rotate(${tilt} ${n(x)} ${n(y)})"`:''}><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${K.gEye}" stroke="${INK}" stroke-opacity=".55" stroke-width="${line}"/>`+
      `<ellipse class="iris" cx="${n(x+look[0]*rx)}" cy="${n(y+look[1]*ry)}" rx="${n(rx*pk)}" ry="${n(ry*pk*1.06)}" fill="${INK}"/>`;
    if(lid&&skin){const id=K.clipId();K.def(`<clipPath id="${id}"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}"/></clipPath>`);
      const ly=y-ry+2*ry*lid;
      s+=`<g clip-path="url(#${id})"><path d="M${n(x-rx-1)} ${n(y-ry-1)}H${n(x+rx+1)}V${n(ly-1)}Q${n(x)} ${n(ly+ry*.35)} ${n(x-rx-1)} ${n(ly-1)}Z" fill="${K.m(skin)}"/></g>`+
        K.ink(`M${n(x-rx*.96)} ${n(ly-ry*.06)}Q${n(x)} ${n(ly+ry*.34)} ${n(x+rx*.96)} ${n(ly-ry*.06)}`,line*.9,INK,.3)}
    return s+'</g>'};
  K.brow=(x1,y1,x2,y2,lift=2,w=1.8,c=INK)=>K.ink(`M${n(x1)} ${n(y1)}Q${n((x1+x2)/2)} ${n((y1+y2)/2-lift)} ${n(x2)} ${n(y2)}`,w,c,.85);
  /* open happy mouth: dark, with tongue */
  K.mouth=(x,y,w,h,tilt=0)=>{const id=K.clipId(),d=`M${n(x-w)} ${n(y)}Q${n(x)} ${n(y+h*2)} ${n(x+w)} ${n(y)}Q${n(x)} ${n(y+h*.45)} ${n(x-w)} ${n(y)}Z`;
    K.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    return `<g${tilt?` transform="rotate(${tilt} ${n(x)} ${n(y)})"`:''}><path d="${d}" fill="${MOUTH}"/><g clip-path="url(#${id})"><ellipse cx="${n(x+w*.12)}" cy="${n(y+h*1.45)}" rx="${n(w*.6)}" ry="${n(h*.62)}" fill="${TONGUE}"/></g></g>`};
  return K;
}

/* ---------- vehicle projection: P(l,w,h) → screen point; plane(o,ax,ay) → matrix for a local 100×100 face ---------- */
const Proj=(N,L,W)=>{
  const P=(l,w,h=0)=>[N[0]+l*L[0]+w*W[0],N[1]+l*L[1]+w*W[1]-h];
  const pts=a=>a.map(p=>n(p[0])+' '+n(p[1])).join(' ');
  /* local (0..100, 0..100) → plane spanned from origin o along ax (local x) and ay (local y) */
  const plane=(o,ax,ay)=>`matrix(${n(ax[0]/100)} ${n(ax[1]/100)} ${n(ay[0]/100)} ${n(ay[1]/100)} ${n(o[0])} ${n(o[1])})`;
  const vec=(a,b)=>[b[0]-a[0],b[1]-a[1]];
  return {P,pts,plane,vec};
};
/* polygon with rounded corners (fill + same-colour round-joined stroke) */
const RP=(pts,fill,r=4,extra='')=>`<polygon points="${pts}" fill="${fill}" stroke="${fill}" stroke-width="${r}" stroke-linejoin="round"${extra}/>`;
/* =================================================================== ANIMALS (viewBox 0 0 100 100, ground y≈90) */

/* DOG — caramel puppy sitting, head turned to us, snout points left */
function dog(){const K=Kit('dog'),C='#d98a45',CR='#fff1dd',EA='#8f4f2b',NO='#2a2033';
  const torso='M33 52C27 63 28 81 34 89.5H70C80 89.5 83 79 78 69C73 58 59 48 46 47Z';
  return K.svg(
    K.ground(53,90,31,4.2)+
    /* tail wagging up behind */
    `<path d="M71 80C82 80 89 72 88 60" fill="none" stroke="${K.cyl(C,-30)}" stroke-width="6.5" stroke-linecap="round"/>`+K.spec(85,66,1.4,3,-20,.6)+
    /* far front leg */
    K.cylf(`rect x="46" y="60" width="8" height="29" rx="4"`,shade(C,.12))+K.form(`ellipse cx="50.5" cy="88.5" rx="5.6" ry="3"`,shade(CR,.1),{rim:0})+
    K.form(`path d="${torso}"`,C)+
    /* haunch */
    K.ao(66,88,13,2.6,.7)+K.form(`ellipse cx="66" cy="75" rx="14.5" ry="13.5"`,C)+K.spec(61,67,5,3,-30,.55)+
    K.form(`ellipse cx="59" cy="88.6" rx="9.6" ry="3.8"`,CR,{rim:0})+
    /* chest bib */
    `<ellipse cx="40.5" cy="64" rx="8.5" ry="12.5" fill="${K.m(CR)}"/>`+
    /* near front leg */
    K.ao(39,63,7,3,.6)+K.cylf(`rect x="34" y="62" width="9.4" height="27" rx="4.7"`,C)+K.form(`ellipse cx="38" cy="88.8" rx="6.8" ry="3.7"`,CR,{rim:0})+
    K.ink('M36 88.2V90M39.4 88.2V90.2',.8,shade(CR,.45))+
    /* neck AO under head */
    K.ao(44,51,15,5,.9)+
    /* far ear */
    K.form(`path d="M30 23C20 24 17 38 21 47C24 51 30 46 32 38C33 32 33 27 30 23Z"`,EA)+
    /* head */
    K.form(`ellipse cx="44" cy="33" rx="18" ry="16"`,C)+K.spec(39,23,7,3.6,-20)+
    /* muzzle */
    K.ao(34,45,11,4,.55)+K.form(`ellipse cx="31" cy="40.5" rx="11.4" ry="8"`,CR,{rim:0})+
    K.form(`ellipse cx="23.4" cy="36.8" rx="4.4" ry="3.3"`,NO,{nb:1,rim:0})+K.spec(22.4,35.6,1.8,1,-15,.7)+
    K.ink('M26 39.6Q25.8 42.6 28.6 43.4',1.1,shade(CR,.5),.7)+
    K.mouth(30.2,44,5.6,2.6,-8)+
    /* near ear */
    K.form(`path d="M53 19C64 20 68 34 63 46C60 51 54 49 53 41C52 34 52 26 53 19Z"`,EA)+K.spec(58,25,2,5,-10,.45)+
    /* face */
    K.eye(33.4,29.6,3.6,5,{look:[-.2,.05]})+K.eye(46.4,29.6,4.7,5.7,{look:[-.22,.05]})+
    K.brow(30.6,22.4,35.4,21.6,1.2,1.4,shade(C,.45))+K.brow(43,21.6,49.4,22.4,1.4,1.5,shade(C,.45))+
    K.blush(50.5,39,1));
}

/* CAT — blue-grey cat sitting upright, tail curled round the paws */
function cat(){const K=Kit('cat'),C='#8e9cc4',W='#f6f4ff',PK='#ffaec2',ST=shade('#8e9cc4',.22);
  return K.svg(
    K.ground(52,90,27,4)+
    /* tail behind, curling forward on the ground */
    `<path d="M66 86C80 88 88 80 86 68C85 61 80 57 76 58" fill="none" stroke="${K.cyl(C,-60)}" stroke-width="6" stroke-linecap="round"/>`+
    /* far front leg */
    K.cylf(`rect x="48" y="62" width="7" height="27" rx="3.5"`,shade(C,.12))+K.form(`ellipse cx="51.5" cy="88.6" rx="4.8" ry="2.7"`,shade(W,.1),{rim:0})+
    /* body */
    K.form(`path d="M38 50C32 60 33 80 37 89.5H66C74 89.5 77 81 73 71C69 60 61 50 52 47Z"`,C)+
    K.ao(64,88.6,11,2.4,.7)+K.form(`ellipse cx="64" cy="77" rx="11.5" ry="12.5"`,C)+K.spec(60,69,4,2.6,-30,.5)+
    K.ink('M66 69Q71 71 72.6 76M64.6 74Q68.6 75.4 70 80',1.8,ST,.55)+
    K.form(`ellipse cx="58" cy="88.6" rx="7.6" ry="3.2"`,W,{rim:0})+
    `<ellipse cx="44" cy="63" rx="7.4" ry="11" fill="${K.m(W)}"/>`+
    /* near front leg */
    K.ao(41,62,6,3,.6)+K.cylf(`rect x="37" y="61" width="8" height="28" rx="4"`,C)+K.form(`ellipse cx="40.6" cy="88.8" rx="5.8" ry="3.3"`,W,{rim:0})+
    K.ao(46,49,14,4.4,.9)+
    /* ears (far first) */
    K.form(`path d="M31 29L28.6 9.6C28.4 7.8 30 7.2 31.2 8.2L43 19.6Z"`,C)+`<path d="M32.4 25L31 13L39.6 20.6Z" fill="${K.m(PK)}"/>`+
    /* head: wider, flatter, cheeks */
    K.form(`path d="M30 33C30 22 38 17 47 17C57 17 64 23 64 32C64 42 57 48 47 48C37 48 30 43 30 33Z"`,C)+K.spec(41,22,7,3,-15)+
    K.ink('M44 18.4V22.6M48.4 18.4L47.6 22.6M40 19.6L41.2 23.2',1.6,ST,.7)+
    K.form(`path d="M51 19.6L60.6 8C61.6 6.8 63.2 7.4 63.2 9L63.4 27Z"`,C)+`<path d="M54.6 18.4L61 10.8L61.2 22.6Z" fill="${K.m(PK)}"/>`+
    /* muzzle: short */
    K.form(`ellipse cx="35.4" cy="40.6" rx="5.2" ry="4"`,W,{rim:0})+K.form(`ellipse cx="42.4" cy="41" rx="5.4" ry="4.2"`,W,{rim:0})+
    `<path d="M36.8 36.4H41.6C42 36.4 42.2 36.9 41.9 37.2L39.7 39.4C39.4 39.7 39 39.7 38.7 39.4L36.5 37.2C36.2 36.9 36.4 36.4 36.8 36.4Z" fill="#ff7f9c"/>`+
    K.mouth(39,41.2,3.4,1.6)+
    K.ink('M30.6 39.6L22 37.6M30.6 42L22.4 43.4M47.6 39.8L55.4 38M47.6 42L55 43.6',.8,'#5a5f80',.6)+
    K.eye(35.4,31,3.5,4.8,{look:[-.18,.06],lid:.12,skin:C})+K.eye(46.8,31,4.4,5.4,{look:[-.2,.06],lid:.12,skin:C})+
    K.blush(51.5,40,.9));
}

/* RABBIT — white rabbit sitting (loaf body, big hind foot, upright ears) */
function rabbit(){const K=Kit('rabbit'),C='#f7f1ef',PK='#ffb2c6',NOSE='#ff7f9e';
  return K.svg(
    K.ground(54,90,30,4.2)+
    K.form(`ellipse cx="44.5" cy="88.4" rx="4.6" ry="2.8"`,shade(C,.12),{rim:0})+
    /* body loaf */
    K.form(`path d="M34 66C34 56 44 52 56 52C72 52 82 62 82 74C82 84 76 89.6 66 89.6H42C35 89.6 34 80 34 66Z"`,C)+K.spec(56,57,9,3.4,-8,.7)+
    K.ao(66,82,14,6,.45)+K.form(`ellipse cx="66" cy="76" rx="13" ry="11"`,C)+
    /* fluffy tail */
    K.form(`circle cx="83" cy="72" r="5.6"`,'#ffffff')+
    /* hind foot */
    K.form(`path d="M48 89.6C48 85.6 52 84.4 60 84.4C68 84.4 74 85.6 74 88C74 90 70 90.8 62 90.8H50C48.6 90.8 48 90.4 48 89.6Z"`,C,{rim:0})+
    /* front paws */
    K.ao(40,70,7,3,.5)+K.cylf(`rect x="36" y="70" width="7" height="19" rx="3.5"`,C)+K.form(`ellipse cx="39" cy="88.8" rx="5" ry="2.8"`,C,{rim:0})+
    K.ao(40,60,13,4.4,.8)+
    /* far ear (behind head) */
    K.form(`path d="M34.6 36C29 26 27 12 30.4 6.6C33.4 2.4 38.6 8 40.6 18C41.6 24 41.4 30 40.4 35Z"`,shade(C,.06))+
    `<path d="M35.4 30C32 22 31.6 13 33 10C34.6 8 37 13 38 20C38.6 25 38.4 28 37.6 31Z" fill="${K.m(PK)}"/>`+
    /* head */
    K.form(`ellipse cx="38" cy="47" rx="16" ry="14"`,C)+K.spec(33,38,6,3,-20,.8)+
    /* near ear */
    K.form(`path d="M41.4 35C42.6 22 47.4 8.6 53.2 6.4C58.4 4.6 58.4 13 55.4 21C53 27.6 49.6 32.4 47 36.4Z"`,C)+
    `<path d="M44.6 31C46.2 22 49.4 13 52.6 11C55 10 55 14.8 53.2 20C51.6 24.6 49.6 28.4 47.6 31.6Z" fill="${K.m(PK)}"/>`+
    /* muzzle puffs */
    K.form(`ellipse cx="25.6" cy="51.6" rx="4.4" ry="3.6"`,'#ffffff',{rim:0})+K.form(`ellipse cx="31.6" cy="52" rx="4.6" ry="3.8"`,'#ffffff',{rim:0})+
    `<ellipse cx="28.2" cy="48.4" rx="2.6" ry="1.8" fill="${NOSE}"/>`+K.spec(27.6,47.9,1,.6,0,.8)+
    K.ink('M28.4 50.2V52.6',.9,'#b66c84',.8)+
    `<rect x="27" y="54.4" width="3.2" height="3" rx=".8" fill="#fff" stroke="#c8bfd6" stroke-width=".4"/>`+
    K.ink('M24.6 53.6Q28.4 56.6 32.4 53.6',1,INK,.75)+
    K.eye(29,43.4,3.3,4.6,{look:[-.2,.08]})+K.eye(40.8,43.4,4.3,5.4,{look:[-.22,.08]})+
    K.blush(45,52,1));
}

/* LION — standing on four legs, golden body, deep orange mane, tufted tail */
function lion(){const K=Kit('lion'),C='#f3b23c',MA='#c9581f',CR='#fff0c6',NO='#5a2a1e';
  let mane='';const cx=37,cy=41;for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=19.5;mane+=`<circle cx="${n(cx+r*Math.cos(a)*1.02)}" cy="${n(cy+r*Math.sin(a)*.96)}" r="7.4"/>`}
  const maneId=K.P+'mane';K.def(`<radialGradient id="${maneId}" gradientUnits="userSpaceOnUse" cx="31" cy="33" r="30"><stop offset="0" stop-color="${light(MA,.3)}"/><stop offset=".45" stop-color="${MA}"/><stop offset=".85" stop-color="${shade(MA,.25)}"/><stop offset="1" stop-color="${shade(MA,.35)}"/></radialGradient>`);
  return K.svg(
    K.ground(56,90,35,4.2)+
    /* tail */
    `<path d="M85 64C93 64 95 54 91 45" fill="none" stroke="${K.cyl(C,-20)}" stroke-width="3.6" stroke-linecap="round"/>`+K.form(`ellipse cx="90.6" cy="42" rx="4.2" ry="5.6"`,MA)+
    /* far legs */
    K.cylf(`rect x="72.6" y="70" width="9.6" height="18" rx="4.6"`,shade(C,.16))+K.cylf(`rect x="45.6" y="70" width="9.6" height="18" rx="4.6"`,shade(C,.16))+
    K.form(`ellipse cx="77.4" cy="87.6" rx="5.2" ry="2.8"`,shade(C,.1),{rim:0})+K.form(`ellipse cx="50.4" cy="87.8" rx="5.2" ry="2.8"`,shade(C,.1),{rim:0})+
    /* body */
    K.form(`path d="M35 62C35 54 43 50 56 50H72C83 50 88 56.6 88 65C88 74 82.6 80 74 80H46C39 80 35 72 35 62Z"`,C)+K.spec(62,54.6,12,2.8,-3,.65)+
    `<path d="M44 77C54 80 68 80 80 76" fill="none" stroke="${CR}" stroke-width="3" opacity=".45" stroke-linecap="round"/>`+
    /* near legs */
    K.ao(70,73,8,3,.6)+K.cylf(`rect x="63.4" y="69" width="11.4" height="21" rx="5.4"`,C)+K.form(`ellipse cx="69" cy="89.4" rx="6.4" ry="3.4"`,light(C,.2),{rim:0})+
    K.ink('M67.2 88.6V90.4M70.6 88.6V90.6',.8,shade(C,.4))+
    /* mane */
    `<g fill="url(#${maneId})">${mane}<circle cx="${cx}" cy="${cy}" r="20"/></g>`+
    `<g fill="${K.bounce}">${mane}</g>`+
    `<circle cx="${cx}" cy="${cy}" r="27" fill="none"/>`+
    K.ao(38,44,17,16,.55)+
    /* near front leg (in front of mane bottom) */
    K.cylf(`rect x="35.4" y="66" width="11.4" height="24" rx="5.4"`,C)+K.form(`ellipse cx="41" cy="89.4" rx="6.6" ry="3.4"`,light(C,.2),{rim:0})+
    K.ink('M39 88.6V90.4M42.6 88.6V90.6',.8,shade(C,.4))+
    /* ears on mane */
    K.form(`circle cx="47" cy="27" r="4.6"`,C)+`<circle cx="47" cy="27.4" r="2.2" fill="${shade(C,.3)}"/>`+K.form(`circle cx="26.6" cy="27.6" r="3.8"`,shade(C,.08))+
    /* head */
    K.form(`ellipse cx="36.6" cy="42" rx="14.6" ry="13.6"`,C)+K.spec(32,33.6,6,2.8,-20,.8)+
    K.form(`ellipse cx="31.6" cy="49" rx="5.4" ry="4.4"`,CR,{rim:0})+K.form(`ellipse cx="38.8" cy="49.2" rx="5.6" ry="4.6"`,CR,{rim:0})+
    `<path d="M32.2 44.2H38.2C38.8 44.2 39.1 44.9 38.7 45.3L35.9 48.1C35.5 48.5 34.9 48.5 34.5 48.1L31.7 45.3C31.3 44.9 31.6 44.2 32.2 44.2Z" fill="${NO}"/>`+
    K.mouth(35.2,50,3.8,1.9)+
    K.eye(30.2,38.6,3.2,4.4,{look:[-.18,.08]})+K.eye(41.2,38.6,4,5,{look:[-.2,.08]})+
    K.brow(28,32.4,32.4,32,1.1,1.4,shade(C,.5))+K.brow(38.6,31.8,44,32.4,1.2,1.5,shade(C,.5))+
    K.blush(46,46,.9));
}

/* ELEPHANT — standing, column legs, big ear, trunk raised in a happy curl */
function elephant(){const K=Kit('elephant'),C='#8ea6d8',PK='#f6b9cc',NL='#f4efe6';
  const trunk='M27 48C21 52 16 52 13.6 46C12 42 12.8 37.6 15.6 35.4C17.6 34 19.6 35.4 19 37.6C18.4 40 18.2 43 20 44.6C22 46 25 44.6 27 42Z';
  return K.svg(
    K.ground(56,90,35,4.2)+
    /* tail */
    K.ink('M89 62C92 66 92 70 90.4 73',1.6,shade(C,.3))+`<ellipse cx="90.2" cy="74" rx="1.6" ry="2.2" fill="${shade(C,.4)}"/>`+
    /* far legs */
    K.cylf(`rect x="48" y="64" width="11" height="24" rx="4.6"`,shade(C,.16))+K.cylf(`rect x="76" y="62" width="10" height="25" rx="4.4"`,shade(C,.16))+
    /* body */
    K.form(`path d="M38 56C40 43 54 36 70 37C84 38 92 48 91 60C90 72 82 76 72 76H48C40 76 37 66 38 56Z"`,C)+K.spec(66,42,12,3.4,-6,.65)+
    /* near legs */
    K.ao(73,70,9,3,.6)+K.cylf(`rect x="66" y="64" width="12.4" height="26" rx="5"`,C)+
    K.form(`ellipse cx="72.2" cy="89.4" rx="7" ry="2.6"`,shade(C,.04),{rim:0})+`<path d="M67.4 88.2Q68.8 86 70.2 88.2ZM71.4 88.2Q72.8 86 74.2 88.2ZM75.2 88Q76.4 86.2 77.6 88Z" fill="${NL}"/>`+
    K.cylf(`rect x="38" y="64" width="12.4" height="26" rx="5"`,C)+
    K.form(`ellipse cx="44.2" cy="89.4" rx="7" ry="2.6"`,shade(C,.04),{rim:0})+`<path d="M39.4 88.2Q40.8 86 42.2 88.2ZM43.4 88.2Q44.8 86 46.2 88.2ZM47.2 88Q48.4 86.2 49.6 88Z" fill="${NL}"/>`+
    /* head */
    K.form(`ellipse cx="33" cy="42" rx="15.6" ry="15"`,C)+K.spec(28,32,6,3,-20,.8)+
    /* trunk */
    K.form(`path d="${trunk}"`,C,{cx:.7,cy:.3})+K.ink('M20.6 46.4Q19.4 48.2 17.8 48.4M23.8 46.6Q23.4 48.6 21.8 49.6',.8,shade(C,.35),.7)+
    `<ellipse cx="16.4" cy="36" rx="2.2" ry="1.4" fill="${shade(C,.4)}" transform="rotate(-30 16.4 36)"/>`+
    K.mouth(31,51,3.6,1.8,-6)+
    /* near ear — big, covers the shoulder */
    K.ao(50,50,10,12,.55)+
    K.form(`path d="M41 30C50 22 64 26 64 40C64 54 56 60 48 58C44 57 42 52 43 46Z"`,C)+
    `<path d="M45 33C51 28 59.6 31 59.6 40C59.6 50 54.6 54.4 49.6 53.6C47 53 46 50 46.4 46Z" fill="${K.m(PK)}"/>`+
    K.eye(26.4,39,3.1,4.4,{look:[-.18,.06]})+K.eye(37,39.4,3.9,5,{look:[-.2,.06]})+
    K.brow(24,33,28,32.4,1,1.3,shade(C,.45))+K.brow(34.4,32.6,39.6,33.4,1.2,1.4,shade(C,.45))+
    K.blush(40,48,.9));
}

/* DUCK — yellow duck standing, long neck, flat orange bill, webbed feet */
function duck(){const K=Kit('duck'),C='#ffd23f',OR='#ff8a1f';
  const foot=(x,y,s=1,c=OR)=>`<path d="M${x} ${y-1}L${n(x-6*s)} ${n(y+2.2)}Q${x} ${n(y+3.8)} ${n(x+6*s)} ${n(y+2.2)}Z" fill="${K.m(c)}"/>`;
  return K.svg(
    K.ground(55,90,27,4)+
    /* far leg + foot */
    K.cylf(`rect x="57.4" y="76" width="3" height="12" rx="1.5"`,shade(OR,.15))+foot(59,88.4,.9,shade(OR,.12))+
    /* body with tail up */
    K.form(`path d="M31 68C31 58 41 53.6 54 54.6C64 55.4 72 53 80.4 46.6C83.6 53 83.6 62 79.6 69.6C73.6 79.6 62 83.4 50 83.4C38.6 83.4 31 77.6 31 68Z"`,C)+K.spec(52,58.6,10,3,-8,.7)+
    /* wing */
    K.ao(62,72,14,5,.45)+
    K.form(`path d="M46 63C56 57 71 58 79 63C76 70 69 74 58 74C52 74 47.6 70 46 63Z"`,shade(C,.06))+
    K.ink('M55 65.6Q63 64 71.4 66M57 69.6Q63.6 69 69 70',.9,shade(C,.32),.6)+
    /* near leg */
    K.cylf(`rect x="46" y="77" width="3.4" height="12" rx="1.7"`,OR)+foot(47.7,88.8,1.05)+
    /* neck */
    K.ao(42,62,9,4,.6)+K.form(`path d="M31.6 65C30 58 30 52 32 46H48C47.6 52 47.6 58 50.4 64Z"`,C,{rim:0})+
    /* head */
    K.form(`ellipse cx="40" cy="40" rx="13.8" ry="13"`,C)+K.spec(36,31.6,5.6,2.6,-20,.85)+
    /* bill: flat, wide, two parts */
    K.form(`path d="M30.6 42C24.6 40.2 17.4 40.2 14.8 42.4C13 44 14 46.2 16.6 46.6C21.4 47.2 26.4 46.8 31 45.6Z"`,OR,{rim:0})+
    K.form(`path d="M30.8 46C25.4 48.2 20.4 49 17.6 48.6C16 48.4 16.2 47.2 17.4 46.8C21.6 47.1 26.4 46.6 31 45.4Z"`,shade(OR,.18),{rim:0})+
    `<ellipse cx="20" cy="42.6" rx="1.2" ry=".6" fill="${shade(OR,.5)}"/>`+K.spec(20.6,42.2,4,.9,-6,.7)+
    K.ink('M30.8 45.8Q33 46.6 34 45.4',.9,shade(OR,.45),.8)+
    K.eye(32.4,36,3,4.3,{look:[-.2,.06]})+K.eye(43.2,36,3.9,4.9,{look:[-.22,.06]})+
    K.blush(46,45,.85));
}

/* =================================================================== VEHICLES */

/* tyre seen from the side plane (slightly squashed ellipse), hub in chrome */
/* wheels and arches live on the side plane: a circle squashed along the side direction (d = side vector), so it tilts with the body */
const sideM=(x,y,d,sq=.78)=>{const L=Math.hypot(d[0],d[1]),c=d[0]/L,s=d[1]/L;return `matrix(${n(c*sq)} ${n(s*sq)} 0 1 ${n(x)} ${n(y)})`};
const tyre=(K,x,y,r,hub,d=[1,0],cls='wheel')=>`<g transform="${sideM(x,y,d)}"><g class="${cls}">`+
  `<circle r="${n(r)}" fill="${K.tyre}"/>`+
  `<circle r="${n(r*.92)}" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="${n(r*.08)}"/>`+
  `<circle r="${n(r*.56)}" fill="${K.chrome}"/>`+
  `<circle r="${n(r*.3)}" fill="${K.m(hub)}"/>`+
  `<circle cx="${n(-r*.1)}" cy="${n(-r*.12)}" r="${n(r*.1)}" fill="#fff" opacity=".55"/>`+
  `<path d="M${n(-r*.8)} ${n(-r*.35)}Q${n(-r*.4)} ${n(-r*.95)} ${n(r*.2)} ${n(-r*.92)}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="${n(r*.12)}" stroke-linecap="round"/></g></g>`;
/* dark wheel-arch cut (top half-circle on the side plane) */
const arch=(x,y,r,d=[1,0],c='#2a1520')=>`<path transform="${sideM(x,y,d)}" d="M${n(-r)} 0A${n(r)} ${n(r)} 0 0 1 ${n(r)} 0Z" fill="${c}" opacity=".7"/>`;
/* rounded vertical/horizontal edge: a thin band straddling an edge, lit in the middle */
const bevel=(K,a,b,c,d,col,o=.55)=>{const id=K.clipId()+'b';K.def(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`);
  return `<polygon points="${[a,b,c,d].map(p=>n(p[0])+' '+n(p[1])).join(' ')}" fill="url(#${id})"/>`};

/* CAR — round red compact car, front-left 3/4, face: eyes in the windshield, smiling grille mouth */
function carGen(name,C,o={}){const K=Kit(name),DC=shade(C,.3);
  const {P,pts,plane,vec}=Proj([42,80],[52,-7],[-30,-8]);
  const H=21,R=40;
  const side=[P(0,0,3),P(1,0,3),P(1,0,H),P(0,0,H)];
  const front=[P(0,1,3),P(0,0,3),P(0,0,H),P(0,1,H)];
  const hood=[P(0,1,H),P(0,0,H),P(.34,0,H+2),P(.34,1,H+2)];
  const ws=[P(.34,.92,H+2),P(.34,.08,H+2),P(.5,.14,R),P(.5,.86,R)];
  const roof=[P(.5,.86,R),P(.5,.14,R),P(.88,.14,R),P(.88,.86,R)];
  const sideCab=[P(.34,.08,H+2),P(.98,.08,H+1),P(.88,.14,R),P(.5,.14,R)];
  const wsM=plane(P(.34,.92,H+2),vec(P(.34,.92,H+2),P(.34,.08,H+2)),vec(P(.34,.92,H+2),P(.5,.86,R)));
  const frM=plane(P(0,1,H),vec(P(0,1,H),P(0,0,H)),vec(P(0,1,H),P(0,1,3)));
  const sdM=plane(P(0,0,H),vec(P(0,0,H),P(1,0,H)),vec(P(0,0,H),P(0,0,3)));
  const scM=plane(P(.34,.08,H+2),vec(P(.34,.08,H+2),P(.98,.08,H+2)),vec(P(.34,.08,H+2),P(.34,.08,R)));
  const w1=P(.2,0,7),w2=P(.8,0,7),e1=P(.41,.67,H+10.6),e2=P(.41,.31,H+11);
  return K.svg(
    K.ground(52,82,44,5)+K.ao(w1[0],w1[1]+7,11,2.6)+K.ao(w2[0],w2[1]+7,11,2.6)+
    RP(pts(side),K.pl(C,.1,.3),7)+
    RP(pts(front),K.pl(light(C,.08),.25,.32),7)+
    RP(pts(hood),K.pl(light(C,.2),.35,.1,-90),7)+
    RP(pts(sideCab),K.pl(C,.25,.15),6)+
    RP(pts(roof),K.pl(light(C,.25),.45,.08,-90),7)+
    RP(pts(ws),shade(C,.12),4)+
    bevel(K,P(0,.1,4),P(.04,0,4),P(.04,0,H-2),P(0,.1,H-2),C,.5)+
    `<g transform="${scM}"><path d="M12 9H46V84H35Z" fill="${K.glass}" stroke="${DC}" stroke-width="1.4" stroke-linejoin="round"/><path d="M52 9H84L72 84H52Z" fill="${K.glass}" stroke="${DC}" stroke-width="1.4" stroke-linejoin="round"/>`+
    `<path d="M22 9H30L44 60V84H40Z" fill="#fff" opacity=".18"/></g>`+
    `<g transform="${wsM}"><path d="M5 6H95L91 90H9Z" fill="${K.glass}"/><path d="M62 6H76L42 90H30Z" fill="#fff" opacity=".1"/></g>`+
    `<g class="eyes">`+K.eye(e1[0],e1[1],4.3,5.6,{look:[-.16,.1],line:.6})+K.eye(e2[0],e2[1],5.1,6.2,{look:[-.18,.1],line:.6})+`</g>`+
    `<g transform="${frM}">`+
      `<ellipse cx="14" cy="36" rx="8.4" ry="17" fill="#fff8dc"/><ellipse cx="13" cy="32" rx="6" ry="11" fill="${K.gSpec}"/>`+
      `<ellipse cx="88" cy="36" rx="8.4" ry="17" fill="#fff8dc"/><ellipse cx="87" cy="32" rx="6" ry="11" fill="${K.gSpec}"/>`+
      `<g class="mouth"><path d="M32 34Q51 38 70 34Q67 66 51 66Q35 66 32 34Z" fill="${MOUTH}"/><path d="M35 36Q51 40 67 36L66 43Q51 46 36 43Z" fill="#fff"/><path d="M40 58Q51 48 62 58Q57 66 51 66Q45 66 40 58Z" fill="${TONGUE}"/></g>`+
      `<rect x="-3" y="80" width="106" height="22" rx="10" fill="${K.chrome}"/>`+
    `</g>`+
    `<g transform="${sdM}"><path d="M40 6V82M74 6V82" stroke="${DC}" stroke-width=".9" opacity=".6"/><rect x="62" y="20" width="8" height="5" rx="2.5" fill="${K.chrome}"/>`+(o.side?o.side(K,DC):'')+
      `<rect x="-1" y="82" width="102" height="13" rx="6.5" fill="${K.chrome}" opacity=".9"/></g>`+
    arch(w1[0],w1[1]+1.6,10.8,[52,-7])+arch(w2[0],w2[1]+1.6,10.6,[52,-7])+
    tyre(K,w1[0],w1[1]+1.6,9,C,[52,-7])+tyre(K,w2[0],w2[1]+1.6,8.8,C,[52,-7])+
    K.ink(`M${pts([P(0,.9,H-.6)])}L${pts([P(0,.06,H-.6)])}`,1.6,'#fff',.45)+
    K.ink(`M${pts([P(.52,.84,R-.6)])}L${pts([P(.52,.16,R-.6)])}`,1.2,'#fff',.5)+
    K.ink(`M${pts([P(.04,0,H-2)])}L${pts([P(.96,0,H-2)])}`,1.2,'#fff',.35)+
    (o.roof?o.roof(K,P,pts,R,plane,vec):'')+K.spec(...P(.7,.5,R),9,2,-8,.75));
}
const car=()=>carGen('car','#ee3d45');

/* BUS 빵빵이 — original sunny-yellow mini-bus with an orange belt stripe, front-left 3/4.
   Eyes live in the windshield, the smile is the grille between the headlights; the route sign is the .brows group. */
function busBody(K){const Y='#ffc21c',OR='#ff7419',DY=shade('#ffc21c',.3);
  const {P,pts,plane,vec}=Proj([60,104],[98,-12],[-42,-10]);
  const H=76;
  const side=[P(0,0,0),P(1,0,0),P(1,0,H),P(0,0,H)];
  const front=[P(0,1,0),P(0,0,0),P(0,0,H),P(0,1,H)];
  const roof=[P(0,1,H),P(0,0,H),P(1,0,H),P(1,1,H)];
  const frM=plane(P(0,1,H),vec(P(0,1,H),P(0,0,H)),vec(P(0,1,H),P(0,1,0)));
  const sdM=plane(P(0,0,H),vec(P(0,0,H),P(1,0,H)),vec(P(0,0,H),P(0,0,0)));
  const rfM=plane(P(0,1,H),vec(P(0,1,H),P(0,0,H)),vec(P(0,1,H),P(1,1,H)));
  const map=(x,y)=>{const o=P(0,1,H),a=vec(P(0,1,H),P(0,0,H)),b=vec(P(0,1,H),P(0,1,0));return [o[0]+a[0]*x/100+b[0]*y/100,o[1]+a[1]*x/100+b[1]*y/100]};
  const wA=P(.19,0,1),wB=P(.8,0,1),e1=map(29,34),e2=map(71,34.6);
  const winS=(x,w)=>`<rect x="${x}" y="10" width="${w}" height="33" rx="3.4" fill="${K.glass}" stroke="${DY}" stroke-width="1.2"/><path d="M${x+w*.32} 10H${x+w*.58}L${x+w*.18} 43H${x}V31Z" fill="#fff" opacity=".16"/>`;
  return (
    K.ground(94,113,60,5.6)+K.ao(wA[0],wA[1]+12,16,3)+K.ao(wB[0],wB[1]+12,15,3)+
    RP(pts(roof),K.pl(light(Y,.3),.5,.05,-90),10)+
    RP(pts(side),K.pl(Y,.12,.32),10)+
    RP(pts(front),K.pl(light(Y,.1),.32,.34),10)+
    bevel(K,P(0,.08,3),P(.035,0,3),P(.035,0,H-3),P(0,.08,H-3),Y,.6)+
    `<g transform="${rfM}"><rect x="18" y="28" width="64" height="20" rx="7" fill="${light(Y,.4)}" stroke="${shade(Y,.12)}" stroke-width="1.6"/><rect x="22" y="60" width="56" height="18" rx="6" fill="${light(Y,.4)}" stroke="${shade(Y,.12)}" stroke-width="1.6"/></g>`+
    `<g transform="${sdM}">`+
      `<rect x="3" y="8" width="15" height="72" rx="3" fill="${shade(Y,.16)}"/><rect x="4.4" y="10" width="12.2" height="34" rx="2.4" fill="${K.glass}"/><rect x="4.4" y="47" width="12.2" height="31" rx="2.4" fill="${K.glass}"/>`+
      `<path d="M6 10H10L5 30V20Z" fill="#fff" opacity=".2"/>`+
      winS(22,17)+winS(42,17)+winS(62,17)+winS(82,14)+
      `<rect x="18" y="52" width="83" height="8" rx="3" fill="${OR}"/><rect x="18" y="52" width="83" height="8" rx="3" fill="${K.pl(OR,.3,.2)}"/>`+
      `<rect x="-2" y="84" width="104" height="16" rx="6" fill="${OR}"/><rect x="-2" y="84" width="104" height="16" rx="6" fill="${K.pl(OR,.25,.3)}"/>`+
      `<rect x="-2" y="83" width="104" height="2.6" rx="1.3" fill="${K.chrome}"/>`+
    `</g>`+
    arch(wA[0],wA[1]+3,14.6,[98,-12])+arch(wB[0],wB[1]+3,14.2,[98,-12])+
    tyre(K,wA[0],wA[1]+3,12,Y,[98,-12])+tyre(K,wB[0],wB[1]+3,11.6,Y,[98,-12])+
    `<g transform="${frM}">`+
      `<g class="brows"><rect x="16" y="2.4" width="68" height="8.4" rx="3" fill="#2b2a4a"/><rect x="24" y="4.4" width="52" height="4.4" rx="2" fill="#ffe27a"/></g>`+
      `<rect x="4" y="13" width="92" height="42" rx="8" fill="${shade(Y,.22)}"/><rect x="6" y="14.6" width="88" height="38.8" rx="7" fill="${K.glass}"/>`+
      `<path d="M58 14.6H70L46 53.4H34Z" fill="#fff" opacity=".1"/>`+
      `<rect x="-2" y="60" width="104" height="8" rx="3" fill="${OR}"/><rect x="-2" y="60" width="104" height="8" rx="3" fill="${K.pl(OR,.3,.25)}"/>`+
      `<rect x="4" y="72" width="15" height="10" rx="5" fill="#fff6d2"/><rect x="4" y="72" width="15" height="10" rx="5" fill="${K.gSpec}"/>`+
      `<rect x="81" y="72" width="15" height="10" rx="5" fill="#fff6d2"/><rect x="81" y="72" width="15" height="10" rx="5" fill="${K.gSpec}"/>`+
      `<g class="mouth"><path d="M31 70.5Q50 73.5 69 70.5Q67 88 50 88Q33 88 31 70.5Z" fill="${MOUTH}"/><path d="M33.6 71.8Q50 74.4 66.4 71.8L65.8 75.2Q50 77.6 34.2 75.2Z" fill="#fff"/><path d="M40 84Q50 77.5 60 84Q56 88 50 88Q44 88 40 84Z" fill="${TONGUE}"/></g>`+
      `<ellipse class="mouth-o" display="none" cx="50" cy="78" rx="7" ry="6" fill="${MOUTH}"/>`+
      `<rect x="-4" y="88" width="108" height="10" rx="4.4" fill="${K.chrome}"/>`+
    `</g>`+
    `<g class="eyes">`+K.eye(e1[0],e1[1],7.6,10.4,{look:[-.14,.1],line:.9})+K.eye(e2[0],e2[1],8.8,11.2,{look:[-.16,.1],line:.9})+`</g>`+
    K.blush(...map(11,64),1.3)+K.blush(...map(90,64),1.4)+
    K.ink(`M${pts([P(.02,.96,H-.6)])}L${pts([P(.02,.04,H-.6)])}L${pts([P(.97,0,H-.6)])}`,2,'#fff',.6)+
    K.spec(...P(.45,.5,H),28,3,-7,.6));
}
function bus(cls=''){const K=Kit('bus');return K.svg(busBody(K),'0 0 164 128','bus '+cls)}

/* =================================================================== HOSTS (viewBox 0 0 164 128, same contract as bus)
   Each host body is drawn by a builder taking a Kit, so the 164×128 host and the 100×100 pic share one drawing. */

/* DOLPHIN 돌돌이 — chubby baby dolphin (big round melon, short stubby beak, small fins) leaping out of a little wave,
   facing left 3/4. Signature: bright aqua with a cream belly and coral fin tips. */
function dolphinBody(K){const C='#19c3d6',DK=shade('#19c3d6',.16),CR='#fff2dc',CO='#ff7b6b',WA='#33b8e6';
  /* head + body: one chubby arc (melon top-left, back sweeping down-right to the tail stock) */
  const body='M33 47C33 26 49 13 68 13C90 13 107 23 119 41C126 52 132 66 138.4 78.4C140.4 82 140 85.4 137 86.6C124 90 108 90 94 87.4C78 84 62 82 50 76.4C40 71 33 60 33 47Z';
  const beak='M47 67C39 69.6 28.6 70 21 67.8C16 66.4 14.6 61.8 17.6 58.8C22 54.6 31 53 40 53.6Z';
  const fid=K.clipId(),gid=K.P+'wt',fg=K.P+'fl',sg=K.P+'ws';
  K.def(`<clipPath id="${fid}"><path d="${body}"/><path d="${beak}"/></clipPath>`);
  K.def(`<linearGradient id="${K.P}fo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f2fbff"/><stop offset="1" stop-color="#c4ecf6"/></linearGradient>`);
  K.def(`<linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light(WA,.55)}"/><stop offset=".35" stop-color="${light(WA,.15)}"/><stop offset=".75" stop-color="${WA}"/><stop offset="1" stop-color="${shade(WA,.32)}"/></linearGradient>`);
  K.def(`<radialGradient id="${sg}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${light(WA,.7)}"/><stop offset=".6" stop-color="${light(WA,.35)}"/><stop offset="1" stop-color="${WA}"/></radialGradient>`);
  K.def(`<linearGradient id="${fg}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(C,.1)}"/><stop offset=".45" stop-color="${C}"/><stop offset=".78" stop-color="${mix(C,CO,.75)}"/><stop offset="1" stop-color="${light(CO,.12)}"/></linearGradient>`);
  const flukes='M133 82.6C138.6 80 143.4 75.6 147 69.4C148.6 66.6 151 65.6 153.6 66.4C155.4 67 155.6 68.8 154.4 70.6C151.2 75.8 147.4 81.4 145.6 86.8C148.6 91.2 150.4 96.6 150.6 102C150.6 104 149 105 147.2 104C142.6 101.4 138.6 96 136.4 90Z';
  const drop=(x,y,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 -4C1.6 -1.4 2.6 .4 2.6 1.6A2.6 2.6 0 0 1 -2.6 1.6C-2.6 .4 -1.6 -1.4 0 -4Z" fill="url(#${sg})"/><circle cx="-.9" cy=".7" r=".8" fill="#fff" opacity=".9"/></g>`;
  /* little wave: a water pool seen from slightly above + a rolling crest with a smooth foam lip */
  const pool='M24 110C24 103 52 99.4 92 99.4C132 99.4 160 103 160 110C160 117 132 121 92 121C52 121 24 117 24 110Z';
  const crest='M52 105C62 103 72 95 84 90.6C98 85.6 114 88 124 94.4C130 98.4 137 100.6 146 100.6C140 106.4 126 109 108 109C86 109 66 108 52 105Z';
  const foam='M80 92.4C90 86.4 104 85.4 115 89.4C121 91.6 125 94.6 130 97.4C134 99.4 139.6 100.6 145.6 100.6C143.4 102.4 140.4 103.2 137.6 102.8C136.2 104.8 133 105 131.4 103.4C129 105 125.6 104.2 124.6 102C121.6 102.6 119.4 101 119.4 98.8C116 98.8 114.4 96.6 115.2 94.8C110.6 92.6 104 91.8 97.4 92.4C95 94 91.4 94.4 88.8 93.4C86.6 94.6 83.4 94.4 80 92.4Z';
  return K.ground(92,120,64,3.8)+
    `<path d="${pool}" fill="url(#${gid})"/>`+
    `<path d="M24 110C24 117 52 121 92 121C132 121 160 117 160 110" fill="none" stroke="${shade(WA,.35)}" stroke-width="1" opacity=".3"/>`+
    `<ellipse cx="92" cy="104.4" rx="58" ry="4" fill="#fff" opacity=".12"/>`+
    /* ripples where the dolphin left the water */
    `<ellipse cx="112" cy="110" rx="30" ry="5.6" fill="none" stroke="#fff" stroke-width="1.2" opacity=".55"/><ellipse cx="112" cy="110.6" rx="44" ry="8" fill="none" stroke="#fff" stroke-width=".9" opacity=".3"/>`+
    /* shadow of the dolphin on the water */
    `<ellipse cx="96" cy="108" rx="40" ry="4.4" fill="${shade(WA,.5)}" opacity=".28"/>`+
    /* rolling crest + foam lip */
    `<path d="${crest}" fill="url(#${sg})"/>`+`<path d="${crest}" fill="${K.rim}"/>`+
    `<path d="${foam}" fill="url(#${K.P}fo)"/>`+K.spec(102,88.6,9,1.4,-4,.9)+
    /* dorsal fin: curved, swept back */
    K.form(`path d="M92 17C96 8 104 3 113 2.6C114.8 2.6 115.4 4 114.2 5C109.6 9 108.6 17.6 111.6 30Z"`,DK,{cx:.3,cy:.5})+
    K.ink('M97 11.6Q104 5.4 112.4 4.2',1,'#fff',.4)+
    /* flukes (far lobe up, near lobe down), coral tips */
        /* head + body + beak: one material */
    `<path d="${body}${beak}" fill="${K.m(C,{cx:.3,cy:.3,r:.98,tag:'b'})}"/>`+
    `<g clip-path="url(#${fid})">`+
      /* cream lower jaw, throat and belly */
      `<path d="M8 63C20 65.4 32 65.2 41 63.4C48 69 58 74.4 72 77.4C92 81.6 114 82.4 140 81V112H8Z" fill="${K.m(CR,{cx:.3,cy:.1})}"/>`+
      K.ink('M41 63.4C48 69 58 74.4 72 77.4C92 81.6 114 82.4 140 81',1.4,shade(C,.2),.25)+
      `<path d="${body}" fill="${K.bounce}"/>`+
      K.ao(134,85,7,4,.5)+
    `</g>`+
    /* flukes over the tail wrist */
    `<path d="${flukes}" fill="url(#${fg})"/><path d="${flukes}" fill="${K.rim}"/>`+
    K.ink('M139 81.4Q145.4 75.6 151.4 68.6M140.4 89.6Q144.6 96 148.4 102',1,'#fff',.45)+
    /* near pectoral fin */
    K.ao(70,79,8,3,.55,20)+
    `<path d="M63 74.6C70 75.6 77.6 80 81.6 87.4C82.6 89.4 81.4 90.6 79.2 90C72 88.4 66 84 62 78.4Z" fill="url(#${fg})"/>`+
    K.spec(70.4,79.6,4,1.1,28,.55)+
    /* blowhole */
    `<path d="M82.6 15.2Q85.6 17.4 88.6 15.8" fill="none" stroke="${shade(C,.45)}" stroke-width="1.5" stroke-linecap="round"/>`+
    /* gloss */
    K.spec(58,22,13,5,-22,.9)+K.spec(27,56.4,6,1.5,-8,.75)+K.spec(110,33,3,9,-40,.4)+
    /* face */
    `<g class="mouth">`+K.mouth(33.6,60.8,13.6,7.2,-6)+`</g>`+
    `<g class="mouth-o" display="none"><ellipse cx="37" cy="64" rx="5.4" ry="4.8" fill="${MOUTH}"/><ellipse cx="37.6" cy="66.4" rx="3.2" ry="1.9" fill="${TONGUE}"/></g>`+
    `<g class="eyes">`+K.eye(47.6,38,6.4,8.6,{look:[-.16,.1],line:.8})+K.eye(66.4,37.4,7.8,10,{look:[-.18,.1],line:.8})+`</g>`+
    `<g class="brows">`+K.brow(43,26.6,51,25.8,1.4,1.6,shade(C,.5))+K.brow(61,24.4,71.6,25.6,1.6,1.7,shade(C,.5))+`</g>`+
    K.blush(77.6,53,1.25)+K.blush(40,52,.75)+
    /* splash */
    drop(156,92,1,30)+drop(159,80,.7,25)+drop(131,104,.8,-15)+drop(64,98,.8,-25)+drop(56,92,.6,-30);
}
function dolphin(cls=''){const K=Kit('dolphin');return K.svg(dolphinBody(K),'0 0 164 128','bus host host-dolphin '+cls)}

/* ROBOT 삐삐 — glossy white egg-shaped helper robot, hovering on a soft mint glow, facing left 3/4.
   Black glass visor with glowing mint eyes (same big round eyes + one dark pupil as everyone else),
   lavender ear pods + antenna tip, a coral heart light on the chest, small detached mitten arms. */
function robotBody(K){const W='#f6f7fc',LV='#a88cf2',MI='#6ff0d2',CO='#ff7b6b',DG='#0e1230';
  const id=s=>K.P+s;
  K.def(`<radialGradient id="${id('wh')}" cx=".38" cy=".3" r=".78" fx=".3" fy=".2"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#fbfcff"/><stop offset=".56" stop-color="#e8ebf6"/><stop offset=".8" stop-color="#c6c9e0"/><stop offset=".93" stop-color="#a9a8cc"/><stop offset="1" stop-color="#c4d8ff"/></radialGradient>`);
  K.def(`<radialGradient id="${id('vi')}" cx=".42" cy=".34" r=".8"><stop offset="0" stop-color="#262c5a"/><stop offset=".55" stop-color="#151a3a"/><stop offset="1" stop-color="#070918"/></radialGradient>`);
  K.def(`<radialGradient id="${id('ey')}" cx=".45" cy=".4" r=".62"><stop offset="0" stop-color="#f4fffc"/><stop offset=".55" stop-color="#d4fff4"/><stop offset=".85" stop-color="${MI}"/><stop offset="1" stop-color="#3fd6b8"/></radialGradient>`);
  K.def(`<radialGradient id="${id('gl')}"><stop offset="0" stop-color="${MI}" stop-opacity=".55"/><stop offset=".55" stop-color="${MI}" stop-opacity=".16"/><stop offset="1" stop-color="${MI}" stop-opacity="0"/></radialGradient>`);
  K.def(`<radialGradient id="${id('hv')}"><stop offset="0" stop-color="#bafff0" stop-opacity=".75"/><stop offset=".4" stop-color="${MI}" stop-opacity=".3"/><stop offset="1" stop-color="${MI}" stop-opacity="0"/></radialGradient>`);
  K.def(`<radialGradient id="${id('ht')}"><stop offset="0" stop-color="${CO}" stop-opacity=".6"/><stop offset="1" stop-color="${CO}" stop-opacity="0"/></radialGradient>`);
  K.def(`<linearGradient id="${id('rf')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`);
  const WH=`url(#${id('wh')})`,GL=`url(#${id('gl')})`,EY=`url(#${id('ey')})`;
  const egg='M84 14C108 14 123 32 123 56C123 82 107 100 84 100C61 100 45 82 45 56C45 32 60 14 84 14Z';
  const visor='M51 42C51 29 63 24 79 24C96 24 108 29 108 42C108 57 96 63.6 79 63.6C62 63.6 51 57 51 42Z';
  const vc=K.clipId();K.def(`<clipPath id="${vc}"><path d="${visor}"/></clipPath>`);
  /* glowing eye: soft halo, mint light lens, one dark pupil */
  const geye=(x,y,rx,ry,look=[-.16,.08])=>`<ellipse cx="${x}" cy="${y}" rx="${n(rx*1.9)}" ry="${n(ry*1.7)}" fill="${GL}"/>`+
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${EY}"/>`+
    `<ellipse class="iris" cx="${n(x+look[0]*rx)}" cy="${n(y+look[1]*ry)}" rx="${n(rx*.48)}" ry="${n(ry*.5)}" fill="${DG}"/>`+
    `<circle cx="${n(x+look[0]*rx-rx*.16)}" cy="${n(y+look[1]*ry-ry*.2)}" r="${n(rx*.13)}" fill="#e9fffa" opacity=".9"/>`;
  const arm=(x,y,rx,ry,r,far)=>`<g transform="rotate(${r} ${x} ${y})">`+
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${WH}"/>`+(far?`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#8a86b8" opacity=".16"/>`:'')+
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${K.rim}"/>`+
    `<path d="M${n(x-rx*.92)} ${n(y-ry*.42)}Q${x} ${n(y-ry*.2)} ${n(x+rx*.92)} ${n(y-ry*.42)}" fill="none" stroke="${LV}" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`+
    K.spec(x-rx*.35,y-ry*.55,rx*.3,ry*.28,0,.9)+`</g>`;
  return K.ground(84,119,24,3.2)+
    /* hover light on the floor */
    `<ellipse cx="84" cy="114" rx="34" ry="8" fill="url(#${id('hv')})"/>`+
    /* far arm: raised, waving */
    arm(37,40,5.6,11.6,-32,1)+
    /* far ear pod peeking */
    `<ellipse cx="47.6" cy="47" rx="3.6" ry="8" fill="${K.m(shade(LV,.12))}"/>`+
    /* antenna */
    `<path d="M92 16C93 11 95.6 7.6 99 6" fill="none" stroke="#c9cbe0" stroke-width="2.2" stroke-linecap="round"/>`+
    `<circle cx="100" cy="5.6" r="6" fill="${GL}" opacity=".0"/>`+
    K.form(`circle cx="100.4" cy="5.6" r="3.6"`,LV)+`<circle cx="99.2" cy="4.4" r="1.1" fill="#fff" opacity=".9"/>`+
    /* egg body */
    `<path d="${egg}" fill="${WH}"/><path d="${egg}" fill="${K.bounce}"/><path d="${egg}" fill="${K.rim}"/>`+
    /* seam between head shell and body (follows the egg's curvature) */
    `<path d="M46.4 68C62 77.6 104 78.6 121.6 68" fill="none" stroke="#a9abcb" stroke-width="1.1" opacity=".7"/>`+
    `<path d="M46.8 69.6C62 79 104 80 121.2 69.6" fill="none" stroke="#fff" stroke-width=".9" opacity=".8"/>`+
    /* near ear pod (on the side of the head, seen at an angle) */
    K.ao(118.6,46,5,10,.5)+
    `<ellipse cx="121.6" cy="45" rx="5.6" ry="10" fill="${K.m(LV)}"/><ellipse cx="122.6" cy="45" rx="3" ry="6.4" fill="${K.m(light(LV,.25),{tag:'i'})}"/>`+K.spec(120.6,40,1.4,3,0,.8)+
    /* visor: black glass wrapped onto the head */
    `<path d="${visor}" fill="none" stroke="#d7d9ea" stroke-width="3.2"/>`+
    `<path d="${visor}" fill="url(#${id('vi')})"/>`+
    `<g clip-path="url(#${vc})">`+
      `<path d="M50 34C58 25 72 23.6 86 24.4C70 27 60 31 54 40Z" fill="url(#${id('rf')})" opacity=".55"/>`+
      `<g class="eyes">`+geye(66,41.4,6.4,8.4,[-.14,.06])+geye(86,41,7.6,9.4,[-.16,.06])+`</g>`+
      `<g class="brows">`+K.brow(61.4,29.6,69.6,29,1.4,1.5,MI)+K.brow(81,28.4,91.6,29.2,1.6,1.6,MI)+`</g>`+
      `<g class="mouth"><ellipse cx="77" cy="56" rx="10" ry="5.4" fill="${GL}"/><path d="M70.4 53.2Q77 55 83.6 53.2Q82.6 59.4 77 59.4Q71.4 59.4 70.4 53.2Z" fill="${EY}"/></g>`+
      `<g class="mouth-o" display="none"><ellipse cx="77" cy="56" rx="9" ry="6.4" fill="${GL}"/><ellipse cx="77" cy="56" rx="4.2" ry="3.8" fill="${EY}"/></g>`+
      /* glass reflections */
      `<path d="M96 26.4C102 28.4 106 33 106.4 39" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".35"/>`+
    `</g>`+
    `<path d="M57 27.6C62.4 25.4 69 24.6 75 24.6" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".75"/>`+
    /* chest light: small glass panel with a coral heart */
    `<rect x="70" y="80" width="18" height="11.4" rx="5" fill="url(#${id('vi')})" stroke="#d7d9ea" stroke-width="1.2" transform="rotate(-2 79 85.7)"/>`+
    `<ellipse cx="79" cy="85.6" rx="7" ry="5" fill="url(#${id('ht')})"/>`+
    `<path d="M79 89.2C75.4 86.8 74.2 85 74.2 83.6C74.2 82.2 75.4 81.4 76.6 81.4C77.6 81.4 78.4 82 79 82.8C79.6 82 80.4 81.4 81.4 81.4C82.6 81.4 83.8 82.2 83.8 83.6C83.8 85 82.6 86.8 79 89.2Z" fill="${light(CO,.2)}"/>`+
    `<circle cx="77" cy="83.4" r=".8" fill="#fff" opacity=".85"/>`+
    /* gloss */
    K.spec(66,22,12,4.4,-22,.95)+K.spec(57,62,3,9,-16,.5)+K.spec(110,78,2.4,8,20,.3)+
    /* hover ring under the shell */
    `<ellipse cx="84" cy="99" rx="11" ry="2.6" fill="#b9fff0"/><ellipse cx="84" cy="101" rx="16" ry="5" fill="${GL}"/>`+
    /* near arm: relaxed, floating beside the body */
    K.ao(125,72,4,10,.35)+arm(131,72,6.6,13.4,14,0);
}
function robot(cls=''){const K=Kit('robot');return K.svg(robotBody(K),'0 0 164 128','bus host host-robot '+cls)}
/* =================================================================== MORE ANIMALS (same Toy CG rules: 3/4 view, head left, ground y≈90) */

/* shared: a standing four-legged body (far legs darker, near legs in front), feet as soft pads */
const legs4=(K,C,F,xs,y,h,w,far)=>xs.map(x=>K.cylf(`rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${n(w/2)}"`,far?shade(C,.16):C)+
  K.form(`ellipse cx="${n(x+w/2)}" cy="${n(y+h-.4)}" rx="${n(w*.56)}" ry="${n(w*.28)}"`,far?shade(F,.1):F,{rim:0})).join('');
const clipTo=(K,d)=>{const id=K.clipId();K.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);return `clip-path="url(#${id})"`};

/* BEAR — chocolate brown bear on all fours, round ears, cream muzzle */
function bear(){const K=Kit('bear'),C='#a8673d',CR='#f2d3a8',NO='#3a2230';
  const body='M34 62C33 49 45 40 61 40C77 40 90 46 90 61C90 72 83 78 72 78H46C38 78 34 71 34 62Z';
  return K.svg(K.ground(58,90,34,4.2)+
    K.form(`circle cx="89" cy="55" r="4.4"`,C)+
    legs4(K,C,shade(C,.05),[48,74],66,23,11,1)+
    K.form(`path d="${body}"`,C)+K.spec(62,45,13,3,-5,.6)+
    K.ao(70,75,9,3,.6)+legs4(K,C,light(C,.12),[64.6],65,25,12.6)+
    K.ao(42,72,8,3,.5)+legs4(K,C,light(C,.12),[35.6],62,28,12.6)+
    K.ink('M39 89V90.6M43 89V90.8M68 89V90.6M72 89V90.8',.8,shade(C,.45))+
    K.form(`circle cx="23" cy="30.6" r="6"`,shade(C,.1))+`<circle cx="23" cy="31" r="3" fill="${shade(C,.35)}"/>`+
    K.form(`circle cx="42.6" cy="28.6" r="6.6"`,C)+`<circle cx="42.8" cy="29" r="3.4" fill="${K.m(CR,{tag:'e'})}"/>`+
    K.form(`ellipse cx="33" cy="43" rx="16" ry="14.6"`,C)+K.spec(29,33,6.4,3,-20,.8)+
    K.ao(26,53,9,3,.5)+K.form(`ellipse cx="24.6" cy="49.6" rx="9.4" ry="7"`,CR,{rim:0})+
    K.form(`ellipse cx="18.6" cy="46" rx="3.8" ry="2.8"`,NO,{nb:1,rim:0})+K.spec(17.8,45,1.5,.8,-10,.7)+
    K.mouth(23.6,51.4,4.6,2.2,-6)+
    K.eye(26.6,38.8,3.1,4.4,{look:[-.2,.06]})+K.eye(37.6,38.6,3.9,5,{look:[-.22,.06]})+
    K.brow(24.4,32.6,28.6,32,1,1.3,shade(C,.5))+K.brow(35,31.8,40.4,32.6,1.2,1.4,shade(C,.5))+
    K.blush(43,47,.9));
}

/* TIGER — orange tiger standing, dark stripes, white cheeks, striped tail */
function tiger(){const K=Kit('tiger'),C='#f5891f',W='#fff6ea',ST='#2f1c2c';
  const body='M35 62C35 54 43 50 56 50H72C83 50 88 56.6 88 65C88 74 82.6 80 74 80H46C39 80 35 72 35 62Z';
  return K.svg(K.ground(57,90,35,4.2)+
    `<path d="M85 64C93 64 96 54 92 44" fill="none" stroke="${K.cyl(C,-20)}" stroke-width="4" stroke-linecap="round"/>`+
    K.ink('M88.4 62.6L92.2 61.4M91.4 56.2L95 56.6M91.6 50L94.8 51.6',1.6,ST,.85)+`<circle cx="92" cy="43.6" r="2.4" fill="${ST}"/>`+
    legs4(K,C,W,[45.6,72.6],70,18,9.6,1)+
    K.form(`path d="${body}"`,C)+K.spec(62,54.4,12,2.6,-3,.6)+
    `<g ${clipTo(K,body)}>`+K.ink('M54 50Q51 57 55 63M63 50Q60 58 64 65M72 50Q69 58 73 66M81 52Q78 59 82 66',2.6,ST,.85)+
      `<path d="M38 74C50 80 70 81 88 74V82H38Z" fill="${W}" opacity=".7"/></g>`+
    K.ao(70,73,8,3,.6)+legs4(K,C,W,[63.4],69,21,11.4)+
    K.ink('M64.4 74.6H70M64.4 79H69',1.6,ST,.7)+
    K.ao(41,62,10,4,.5)+legs4(K,C,W,[35.4],64,26,11.4)+
    K.ink('M36.4 72H42M36.4 77H41',1.6,ST,.7)+
    K.form(`circle cx="24.6" cy="30.6" r="5.4"`,shade(C,.1))+`<circle cx="24.6" cy="31" r="2.6" fill="${W}"/>`+
    K.form(`circle cx="44" cy="29.4" r="6"`,C)+`<circle cx="44" cy="29.8" r="3" fill="${W}"/>`+
    K.form(`ellipse cx="34" cy="43" rx="16" ry="14.6"`,C)+K.spec(29,33,6,2.8,-20,.8)+
    K.ink('M33 29.4L34 34.4M38.6 29.6L37.6 34.6M27.8 31L30 35',1.8,ST,.85)+
    K.ink('M19 41.6L22.8 42.6M18.8 46L22.6 45.8M49.6 40.6L45.8 42M49.8 45L46 45.4',1.5,ST,.8)+
    K.form(`ellipse cx="25.6" cy="50" rx="6" ry="4.6"`,W,{rim:0})+K.form(`ellipse cx="33.4" cy="50.4" rx="6.2" ry="4.8"`,W,{rim:0})+
    `<path d="M25.4 45.4H31.4C32 45.4 32.3 46.1 31.9 46.5L29.1 49.3C28.7 49.7 28.1 49.7 27.7 49.3L24.9 46.5C24.5 46.1 24.8 45.4 25.4 45.4Z" fill="#ff7f9c"/>`+
    K.mouth(28.6,51.4,4,2)+
    K.eye(27.2,39.2,3.1,4.3,{look:[-.18,.08]})+K.eye(38.2,39,3.9,4.9,{look:[-.2,.08]})+
    K.blush(44.6,49,.85));
}

/* PIG — pink pig standing, chubby round body, flat snout disc, curly tail */
function pig(){const K=Kit('pig'),C='#ff9fb9',SN='#ffc1d1',DS=shade('#ff9fb9',.4);
  const body='M30 63C30 49 44 42 61 42C78 42 90 50 90 63C90 74 80 80 67 80H44C35 80 30 73 30 63Z';
  return K.svg(K.ground(58,90,33,4.2)+
    K.ink('M89.4 58.6C94.6 56.4 96.2 61.6 93 63.2C90.2 64.6 89 60.8 92 59.2',2,shade(C,.12))+
    legs4(K,C,DS,[46,74],72,16.6,9,1)+
    K.form(`path d="${body}"`,C)+K.spec(62,47,13,3.2,-5,.65)+
    K.ao(68,76,8,3,.6)+legs4(K,C,DS,[62],71,19,10)+
    K.ao(40,74,8,3,.5)+legs4(K,C,DS,[35],70,20,10)+
    K.form(`path d="M23 37C21 29 22 23 25 21C28 22 31 27 32 32Z"`,shade(C,.12))+
    K.form(`ellipse cx="34" cy="48" rx="16" ry="14.6"`,C)+K.spec(30,38,6,2.8,-20,.8)+
    K.ao(22,54,6,6,.5)+K.form(`ellipse cx="21.6" cy="51.4" rx="5.6" ry="6.8"`,SN,{rim:0})+
    `<ellipse cx="20.2" cy="49.6" rx="1.3" ry="2.1" fill="${DS}"/><ellipse cx="23.8" cy="49.8" rx="1.3" ry="2.1" fill="${DS}"/>`+K.spec(20.6,47,2.4,1,-10,.6)+
    K.mouth(31,57.4,4.4,2,-4)+
    K.form(`path d="M38 36C40 28 46 25 51 26C50 32 47 38 42 41Z"`,C)+`<path d="M41 35C42.6 30.4 46 28.4 48.6 28.6C47.6 32.4 45.6 35.6 42.6 37.6Z" fill="${K.m(SN,{tag:'e'})}"/>`+
    K.eye(26.6,43.4,3,4.2,{look:[-.2,.06]})+K.eye(37,43.2,3.8,4.8,{look:[-.22,.06]})+
    K.brow(24.6,37.4,28.6,36.8,1,1.3,DS)+K.brow(34.6,36.6,39.8,37.4,1.2,1.4,DS)+
    K.blush(44,52,.9));
}

/* COW — white cow with dark patches, pink muzzle, small horns, bell */
function cow(){const K=Kit('cow'),C='#f8f5f0',PT='#2f2b3c',MU='#ffb3c1',HN='#f1dfb4';
  const body='M35 58C35 50 43 46 56 46H74C84 46 89 52 89 61C89 71 83 77 74 77H46C39 77 35 68 35 58Z';
  return K.svg(K.ground(58,90,35,4.2)+
    K.ink('M88 54C92 58 92 66 90.6 72',1.4,shade(C,.3))+K.form(`ellipse cx="90.4" cy="73.4" rx="2" ry="3"`,PT,{rim:0})+
    legs4(K,C,'#4a4152',[46,73],66,22,9.4,1)+
    K.form(`path d="${body}"`,C)+
    `<g ${clipTo(K,body)}><path d="M58 44C66 46 68 54 62 58C56 62 50 56 52 50C53 46 55 44 58 44ZM76 56C84 54 90 60 88 68C84 72 76 70 74 64C73 60 74 57 76 56ZM40 60C44 60 46 66 42 70C38 72 34 68 35 64Z" fill="${K.m(PT,{tag:'p'})}"/></g>`+
    K.spec(64,50,11,2.6,-4,.6)+
    `<ellipse cx="66" cy="76.4" rx="6" ry="3.4" fill="${K.m(MU)}"/>`+
    K.ao(70,72,8,3,.5)+legs4(K,C,'#4a4152',[63.6],65,25,10.6)+
    K.ao(42,64,9,4,.5)+legs4(K,C,'#4a4152',[36],62,28,10.6)+
    K.form(`path d="M20 36C14 35 10 37 10 39.6C12 41.6 17 41.6 21.6 40Z"`,shade(C,.1))+
    K.form(`path d="M26 28C24 23 25 19 28 18C28 21 29 24 31 26Z"`,HN,{rim:0})+K.form(`path d="M38 27C39 22 42 19 45 19C44 22 43 25 41 28Z"`,HN,{rim:0})+
    K.form(`ellipse cx="32" cy="38" rx="13.6" ry="13"`,C)+K.spec(28,30,6,2.6,-20,.8)+
    `<path d="M36 26C41 26 45 31 44 36C40 38 35 34 34 30Z" fill="${K.m(PT,{tag:'h'})}"/>`+
    K.form(`path d="M44 34C50 32 54 34 55 36.4C53 38.6 48 38.6 44 37.4Z"`,C)+
    K.ao(28,52,10,3,.5)+K.form(`ellipse cx="27.4" cy="47.6" rx="10.4" ry="7.2"`,MU,{rim:0})+
    `<ellipse cx="22.6" cy="45.6" rx="1.6" ry="1.2" fill="${shade(MU,.55)}"/><ellipse cx="31" cy="45.4" rx="1.8" ry="1.3" fill="${shade(MU,.55)}"/>`+K.spec(25,43.6,4,1,-6,.6)+
    K.mouth(27,50.2,4.6,2)+
    K.ink('M32 56.4Q38 60 44 56.6',1.6,'#c0453a')+K.form(`path d="M36 58.6H42L43 64H35Z"`,'#ffc92e',{rim:0})+`<circle cx="39" cy="64.4" r="1.2" fill="#8a5a1a"/>`+
    K.eye(26.2,35.6,3,4.2,{look:[-.18,.06]})+K.eye(36.6,35.4,3.8,4.8,{look:[-.2,.06]}));
}

/* HORSE — chestnut horse standing, long legs, arched neck, dark mane and tail */
function horse(){const K=Kit('horse'),C='#b8693a',MN='#4a2a22',HF='#3b2a30',MU='#d99a6e';
  const body='M44 50C44 42 54 38 66 38C80 38 89 43 89 51C89 59 83 64 72 64H55C48 64 44 58 44 50Z';
  return K.svg(K.ground(60,90,32,4)+
    `<path d="M88 46C95 50 96 62 93 74" fill="none" stroke="${MN}" stroke-width="5.4" stroke-linecap="round"/>`+K.ink('M89.6 49C94 53 94.6 62 92.4 70',1.2,'#fff',.2)+
    [[53,58,29],[82,58,29]].map(([x,y,h])=>K.cylf(`rect x="${x}" y="${y}" width="6" height="${h}" rx="3"`,shade(C,.16))+`<rect x="${x-.6}" y="${y+h-3.6}" width="7.2" height="4" rx="1.6" fill="${HF}"/>`).join('')+
    K.form(`path d="${body}"`,C)+K.spec(68,42,12,2.6,-4,.6)+
    K.ao(76,60,6,3,.5)+[[46,56,33],[74,58,31]].map(([x,y,h])=>K.cylf(`rect x="${x}" y="${y}" width="7" height="${h}" rx="3.5"`,C)+`<rect x="${x-.6}" y="${y+h-4}" width="8.2" height="4.4" rx="1.8" fill="${HF}"/>`).join('')+
    /* neck */
    K.form(`path d="M45 52C42 42 37 32 32 22L44 15C49 26 54 36 60 45Z"`,C,{cx:.6,cy:.3})+
    `<path d="M41 15C47 18 53 29 58 42" fill="none" stroke="${MN}" stroke-width="5" stroke-linecap="round"/>`+
    /* ears */
    K.form(`path d="M33.6 13L33 4.4C33 3.4 34.2 3 34.8 3.8L39 11Z"`,shade(C,.06))+K.form(`path d="M38.6 13.6L40.4 5.4C40.6 4.4 41.8 4.4 42.2 5.2L43.4 13.4Z"`,C)+
    /* head: cranium + long muzzle reaching down-left */
    K.form(`path d="M30 13C38 10 45 14 44 22C43.4 27 39 30 33 34C29 37 26 40 21.6 40C16.6 40 14 36.4 15.6 32C17.4 26 22 16 30 13Z"`,C)+K.spec(34,15.6,5,2.2,-25,.8)+
    K.form(`ellipse cx="20.6" cy="35.8" rx="6.4" ry="5"`,MU,{rim:0})+`<ellipse cx="17.6" cy="33.6" rx="1.2" ry=".8" fill="${MN}"/>`+
    K.mouth(21.6,38.6,3.4,1.5,-14)+
    `<path d="M33 11C36 9 40 10 41 13C38 13.6 35.6 14.4 34 16.4Z" fill="${MN}"/>`+
    K.eye(28,21.6,2.6,3.6,{look:[-.2,.06]})+K.eye(36.4,20.6,3.2,4.2,{look:[-.22,.06]})+
    K.blush(39.6,27.6,.7));
}

/* GIRAFFE — tall giraffe, long neck rising up-left, brown patches, ossicones */
function giraffe(){const K=Kit('giraffe'),C='#f7c443',SP='#c7672a',HF='#5a3a2a',MU='#ffe2a8';
  const body='M50 52C50 45 57 42 66 42C77 42 86 45 86 53C86 60 79 63 70 63H58C53 63 50 58 50 52Z';
  const neck='M50 54C45 44 39 32 33 22L43 15C48 27 55 38 63 46Z';
  const spots='M58 44C62 44 63 48 60 50C57 51 55 48 56 46ZM68 46C72 45 74 49 71 52C68 53 66 50 66 48ZM78 46C82 46 84 50 81 52C78 53 76 51 76 49ZM61 54C65 53 67 57 64 60C61 61 59 58 59 56ZM73 55C76 55 78 58 75 61C72 61 71 58 71 57ZM45 40C48 39 50 42 48 45C46 46 44 44 44 42ZM40 30C43 29 45 32 43 35C41 36 39 34 39 32ZM51 47C53 47 54 49 53 51C51 52 50 50 50 49Z';
  return K.svg(K.ground(64,90,26,3.8)+
    K.ink('M85 50C88 54 88 60 87 64',1.2,shade(C,.3))+`<ellipse cx="87" cy="65.4" rx="1.6" ry="2.4" fill="${HF}"/>`+
    [[56,56],[80,56]].map(([x,y])=>K.cylf(`rect x="${x}" y="${y}" width="5" height="32" rx="2.5"`,shade(C,.16))+`<rect x="${x-.4}" y="${y+28.6}" width="5.8" height="3.6" rx="1.4" fill="${HF}"/>`).join('')+
    K.form(`path d="${neck}"`,C,{cx:.6,cy:.3})+K.form(`path d="${body}"`,C)+
    `<g ${clipTo(K,body)}>`+`<path d="${spots}" fill="${K.m(SP,{tag:'s'})}"/></g>`+
    `<g ${clipTo(K,neck)}>`+`<path d="${spots}" fill="${K.m(SP,{tag:'s'})}"/></g>`+
    `<path d="M40 15C45 20 52 33 60 44" fill="none" stroke="${SP}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="2.2 1.6"/>`+
    K.spec(64,45,8,2,-4,.6)+
    K.ao(70,60,6,3,.5)+[[51,56],[73,57]].map(([x,y])=>K.cylf(`rect x="${x}" y="${y}" width="5.8" height="${88-y}" rx="2.9"`,C)+`<rect x="${x-.5}" y="84.6" width="6.8" height="4" rx="1.6" fill="${HF}"/>`).join('')+
    /* ossicones + ears */
    K.ink('M32 10L31 3.6M38 10L39.4 3.8',2,SP)+`<circle cx="31" cy="3.2" r="2" fill="${K.m(HF)}"/><circle cx="39.6" cy="3.4" r="2" fill="${K.m(HF)}"/>`+
    K.form(`path d="M41 13C45 11 48 11 49.6 12.6C48 14.6 45 15.4 42 15Z"`,shade(C,.06))+
    /* head */
    K.form(`path d="M27 9C35 6 43 9 43 16C43 21 38 24 31 26C26 27.6 21 28 18 26C15 24 15.4 20 18 17C20 13 23 10 27 9Z"`,C)+K.spec(31,10.6,5,2,-20,.8)+
    K.form(`ellipse cx="20.6" cy="22.6" rx="6" ry="4.6"`,MU,{rim:0})+`<ellipse cx="17.4" cy="20.6" rx="1" ry=".7" fill="${HF}"/>`+
    K.mouth(21.6,25,3.2,1.4,-10)+
    K.eye(26.4,15.4,2.5,3.4,{look:[-.2,.06]})+K.eye(34.4,14.8,3.1,4,{look:[-.22,.06]})+
    K.blush(39,20.4,.6));
}

/* MONKEY — brown monkey sitting, tan heart-shaped face, big ears, curly tail */
function monkey(){const K=Kit('monkey'),C='#9b5a33',T='#f3c99a';
  return K.svg(K.ground(56,90,26,4)+
    `<path d="M68 84C84 88 92 76 88 64C86 57 79 56 78 62" fill="none" stroke="${K.cyl(C,-50)}" stroke-width="4.4" stroke-linecap="round"/>`+
    K.form(`path d="M40 60C35 70 37 84 43 89.4H67C73 89.4 75 78 71 68C67 58 59 54 52 54Z"`,C)+
    `<ellipse cx="52" cy="73" rx="9" ry="11.4" fill="${K.m(T,{tag:'b'})}"/>`+
    K.ao(64,86,9,3,.6)+K.form(`ellipse cx="64" cy="80" rx="9" ry="8.4"`,C)+K.form(`ellipse cx="65.6" cy="88.6" rx="6" ry="2.8"`,T,{rim:0})+
    K.form(`ellipse cx="44" cy="88.6" rx="6" ry="2.8"`,shade(T,.08),{rim:0})+
    /* near arm resting on the knee */
    `<path d="M66 60C70 66 70 74 62 78" fill="none" stroke="${K.cyl(C,30)}" stroke-width="6" stroke-linecap="round"/>`+K.form(`circle cx="61" cy="78.4" r="3.6"`,T,{rim:0})+
    /* far arm raised, waving */
    `<path d="M42 60C37 66 36 74 38 80" fill="none" stroke="${K.cyl(shade(C,.12),20)}" stroke-width="5.4" stroke-linecap="round"/>`+K.form(`circle cx="38.6" cy="81" r="3.4"`,shade(T,.06),{rim:0})+
    K.ao(52,56,13,4,.8)+
    K.form(`circle cx="31" cy="36" r="7"`,shade(C,.08))+`<circle cx="31.4" cy="36.4" r="4" fill="${K.m(T,{tag:'e'})}"/>`+
    K.form(`circle cx="65" cy="35" r="7.4"`,C)+`<circle cx="64.6" cy="35.4" r="4.2" fill="${K.m(T,{tag:'e'})}"/>`+
    K.form(`circle cx="47.6" cy="36" r="16"`,C)+K.spec(43,25,6,2.6,-20,.8)+
    K.form(`path d="M45 30C41 25 33 27 34 37C35 47 40 52 46 52C52 52 58 47 59 38C60 28 50 25 45 30Z"`,T,{rim:0})+
    `<ellipse cx="44.6" cy="42" rx="1" ry=".8" fill="${shade(C,.4)}"/><ellipse cx="48.6" cy="42" rx="1" ry=".8" fill="${shade(C,.4)}"/>`+
    K.mouth(46.4,45.4,5.4,2.4)+
    K.eye(40.4,35.4,3.1,4.2,{look:[-.16,.06]})+K.eye(51.6,35.2,3.7,4.7,{look:[-.18,.06]})+
    K.ink('M44 22Q47 18 51 21',2,shade(C,.3))+K.blush(56.4,44,.8));
}

/* PENGUIN — navy penguin standing, white face and belly turned a little left, orange beak and feet */
function penguin(){const K=Kit('penguin'),C='#26386e',W='#fbfbff',OR='#ff9a1f';
  const body='M50 12C67 12 75 31 75 54C75 77 66 89 50 89C35 89 27 77 27 54C27 31 35 12 50 12Z';
  return K.svg(K.ground(51,90,24,3.8)+
    `<path d="M42 87L35 91.4Q42 93 48 91Z" fill="${K.m(OR)}"/>`+`<path d="M58 87L52 91.4Q58 93 65 91Z" fill="${K.m(shade(OR,.1))}"/>`+
    K.form(`path d="M29 48C22 56 20 66 22 72C26 70 29 64 31 58Z"`,shade(C,.15))+
    K.form(`path d="${body}"`,C,{cx:.5,cy:.3})+K.spec(58,20,7,3,-10,.5)+
    `<g ${clipTo(K,body)}><path d="M44 28C34 28 30 42 31 58C32 76 38 88 48 88C58 88 63 76 63 60C63 46 61 36 58 30C54 25 48 25 44 28Z" fill="${K.m(W,{cx:.4,cy:.4})}"/>`+
      `<path d="M35 23C38 18 44 17 47 21C50 17 57 18 59 24C58 30 54 32 50 31C47 33 37 32 35 23Z" fill="${C}"/></g>`+
    `<ellipse cx="59" cy="34" rx="3" ry="4" fill="${K.m('#ffcf3f')}" opacity=".9"/>`+
    K.form(`path d="M66 44C74 52 76 64 73 72C69 72 66 64 64 54Z"`,shade(C,.05))+
    K.eye(41.6,33.4,3.6,4.8,{look:[-.18,.06]})+K.eye(53,33.4,4.4,5.4,{look:[-.2,.06]})+
    K.form(`path d="M40 40C35 40.6 30 42 28 43.6C30.6 45.4 36 46 41 45.4C44 45 45.4 43.6 44.6 42C43.8 40.6 42 40 40 40Z"`,OR,{rim:0})+K.ink('M29 43.8Q36 44.4 43.6 43',.8,shade(OR,.4),.6)+
    K.blush(35,48,.75)+K.blush(56,46,.85));
}

/* CHICKEN — white hen, red comb and wattle, tail feathers up, orange legs */
function chicken(){const K=Kit('chicken'),C='#fbf6ee',RD='#f2463f',OR='#ffa21f';
  const foot=(x,y,c)=>K.ink(`M${x} ${y-10}V${y}M${x-4} ${y+.6}L${x} ${y}L${x+3.6} ${y+.8}M${x} ${y}L${x-1} ${y+1.6}`,2,c);
  return K.svg(K.ground(54,90,26,4)+
    foot(57,89,shade(OR,.15))+
    K.form(`path d="M66 50C68 40 74 32 82 30C86 34 87 42 84 50Z"`,shade(C,.1))+K.form(`path d="M70 52C74 42 82 38 89 40C90 46 86 54 80 58Z"`,shade(C,.05))+
    K.form(`path d="M30 58C30 46 40 42 52 45C62 47 70 46 78 48C86 52 86 64 80 72C74 80 64 84 54 84C40 84 30 72 30 58Z"`,C)+K.spec(52,50,10,2.6,-6,.7)+
    K.ao(62,68,13,5,.4)+K.form(`path d="M48 62C58 56 72 58 78 64C74 72 66 75 58 75C52 75 48 70 48 62Z"`,shade(C,.07))+
    K.ink('M56 65Q64 63.6 72 66M58 70Q64 69.4 69 70.6',.9,shade(C,.3),.7)+
    foot(46,89.4,OR)+
    K.ao(40,52,8,3,.5)+
    K.form(`circle cx="31" cy="22.4" r="4"`,RD)+K.form(`circle cx="37" cy="20.4" r="4.4"`,RD)+K.form(`circle cx="42.6" cy="23" r="3.6"`,RD)+
    K.form(`path d="M26 40C26 30 31 25 38 25C45 25 49 31 48 38C47.6 44 46 50 47 56L33 58C30 52 26 47 26 40Z"`,C)+K.spec(34,28.6,5,2.2,-20,.85)+
    K.form(`path d="M27 37.6L18.6 40.6L27.6 43Z"`,OR,{rim:0})+
    K.form(`ellipse cx="27.6" cy="47" rx="2.8" ry="4"`,RD,{rim:0})+
    K.eye(30,34,2.8,3.8,{look:[-.2,.06]})+K.eye(39.6,33.6,3.4,4.4,{look:[-.22,.06]})+
    K.blush(43,41.6,.75));
}

/* CHICK — little round yellow chick, tuft on top */
function chick(){const K=Kit('chick'),C='#ffd43f',OR='#ff9a1f';
  return K.svg(K.ground(52,90,22,3.8)+
    K.ink('M58 80V88.4M54.6 89.4L58 88L61.4 89.6',2,shade(OR,.15))+
    K.form(`ellipse cx="56" cy="67" rx="21" ry="19"`,C)+K.spec(58,52,8,2.6,-8,.5)+
    K.form(`path d="M62 62C70 60 78 64 79 70C74 74 66 74 61 70Z"`,shade(C,.07))+
    K.ink('M48 80V89M44.4 90L48 88.6L51.6 90.2',2.2,OR)+
    K.ao(44,58,12,4,.5)+
    K.form(`circle cx="42" cy="44" r="16"`,C)+K.spec(37,35,6,2.6,-20,.85)+
    K.ink('M41.6 28.6Q40 24.4 37.4 24.6M43.4 28.4Q44.6 24 47.6 24.4',2,shade(C,.1))+
    K.form(`path d="M30 45L22 47.6L30.4 50.4Z"`,OR,{rim:0})+
    K.eye(34.4,40.6,3,4.1,{look:[-.2,.06]})+K.eye(45,40.4,3.7,4.7,{look:[-.22,.06]})+
    K.blush(51,49,.9)+K.blush(30,51,.6));
}

/* OWL — brown owl perched on a branch, cream face disc, ear tufts */
function owl(){const K=Kit('owl'),C='#9a6a45',FD='#f6e2c2',BL='#e9cfa6',OR='#ffb020',BR='#7a4f33';
  return K.svg(K.ground(52,92,30,3.2)+
    `<path d="M10 82C30 80 60 80 92 76" fill="none" stroke="${K.cyl(BR,90)}" stroke-width="6.4" stroke-linecap="round"/>`+
    K.form(`path d="M86 76C88 70 93 68 96 70C94 74 90 76 86 76Z"`,'#55b35f',{rim:0})+
    K.form(`path d="M28 26L26 12C26 10 27.6 9.6 28.6 10.8L37 20Z"`,shade(C,.08))+K.form(`path d="M66 20L74 9.4C75 8.2 76.6 8.8 76.4 10.6L74 24Z"`,C)+
    K.form(`path d="M50 16C66 16 76 28 76 48C76 68 66 80 50 80C34 80 25 68 25 48C25 28 34 16 50 16Z"`,C)+
    `<path d="M50 46C60 46 66 54 66 64C66 74 59 79 50 79C41 79 35 74 35 64C35 54 40 46 50 46Z" fill="${K.m(BL,{tag:'b'})}"/>`+
    K.ink('M42 58l2.4 2.4l2.4-2.4M51 57l2.4 2.4l2.4-2.4M46 66l2.4 2.4l2.4-2.4M55 66l2.4 2.4l2.4-2.4M41 73l2.4 2l2.4-2M50 73l2.4 2l2.4-2',1.1,shade(BL,.35),.8)+
    K.form(`path d="M70 40C78 46 79 62 72 72C67 66 66 52 70 40Z"`,shade(C,.1))+
    K.form(`circle cx="41.4" cy="38" r="10.4"`,FD,{rim:0})+K.form(`circle cx="59" cy="37.6" r="11.6"`,FD,{rim:0})+
    K.eye(41.4,38,5.4,6.2,{look:[-.14,.06]})+K.eye(59,37.6,6.4,7,{look:[-.16,.06]})+
    K.form(`path d="M47.6 44H53.4L50.6 51Z"`,OR,{rim:0})+
    K.brow(34,27,46,28,1.6,1.8,shade(C,.35))+K.brow(52,27.4,66,26.4,1.8,1.8,shade(C,.35))+
    [42,48,56].map(x=>K.ink(`M${x} 78.4V82.6`,2,OR)).join(''));
}

/* FROG — green frog sitting on a lily pad, eyes on top bumps, wide smile */
function frog(){const K=Kit('frog'),C='#4fbf5a',BE='#d6f5b0',LP='#2f9a5a';
  return K.svg(
    `<path d="M10 84C10 78 30 74 52 74C74 74 94 78 94 84C94 90 74 93 52 93C30 93 10 90 10 84Z" fill="${K.m(LP,{cx:.4,cy:.2})}"/>`+
    `<path d="M52 84L86 77.6C90 79 92 81 93 83Z" fill="${shade(LP,.3)}"/>`+K.spec(36,77.6,14,1.6,-2,.4)+
    K.ao(52,84,30,5,.6)+
    K.form(`ellipse cx="74" cy="76" rx="13" ry="9"`,shade(C,.08))+K.form(`path d="M70 84C76 82 84 82 88 84.6C84 86.6 76 86.6 70 85.6Z"`,shade(C,.12),{rim:0})+
    K.form(`path d="M24 70C24 54 36 44 52 44C68 44 80 54 80 70C80 80 70 85 52 85C34 85 24 80 24 70Z"`,C)+
    `<ellipse cx="46" cy="72" rx="16" ry="10" fill="${K.m(BE,{tag:'b'})}"/>`+
    K.form(`circle cx="39" cy="45" r="9.4"`,C)+K.form(`circle cx="61" cy="44" r="10.6"`,C)+
    K.eye(38.6,44,5.6,6.2,{look:[-.16,.08]})+K.eye(60.6,43,6.6,7.2,{look:[-.18,.08]})+
    K.mouth(48,60,15,4.6,-3)+
    K.ink('M44.6 54.6h.1M50.6 54.4h.1',2,shade(C,.5))+
    K.blush(30,60,.9)+K.blush(68,58,1)+
    K.form(`ellipse cx="34" cy="83.4" rx="6" ry="3"`,C,{rim:0})+K.form(`ellipse cx="56" cy="84" rx="6.4" ry="3.2"`,C,{rim:0})+K.ink('M31 84.6V85.6M34 84.8V86M37 84.6V85.6M53 85.2V86.2M56 85.4V86.6M59 85.2V86.2',.8,shade(C,.4))+
    K.spec(48,49,8,2.4,-6,.7));
}

/* FISH — blue fish swimming left, yellow fins, bubbles */
function fish(){const K=Kit('fish'),C='#2f8bff',FN='#ffb21f',BE='#cfe6ff';
  const body='M12 52C20 36 40 30 58 33C70 35 79 42 84 50C79 57 71 64 58 67C40 71 20 67 12 52Z';
  return K.svg(K.ground(50,92,28,2.6)+
    K.form(`path d="M80 50L95 34C97.4 31.6 100 33 99.4 36.6L95 50L99.4 63.4C100 67 97.4 68.4 95 66Z"`,FN)+
    K.form(`path d="M40 35C44 22 58 19 68 26C66 30 64 33 62 35Z"`,shade(FN,.05))+
    K.form(`path d="M52 66C56 72 62 76 68 76C66 71 63 67 60 65Z"`,shade(FN,.12))+
    K.form(`path d="${body}"`,C)+
    `<g ${clipTo(K,body)}><path d="M10 56C30 62 50 64 86 54V72H10Z" fill="${K.m(BE,{cx:.3,cy:.1})}"/>`+
      K.ink('M62 40Q66 50 62 60M70 42Q73 50 70 58',1.6,'#fff',.35)+`</g>`+
    K.spec(42,38,12,3,-8,.8)+
    K.form(`path d="M44 54C50 52 58 56 60 64C54 66 46 62 44 54Z"`,FN,{rim:0})+
    K.eye(26,45.6,4,5.2,{look:[-.18,.06]})+K.eye(38,45,4.8,5.8,{look:[-.2,.06]})+
    K.mouth(19,55,5,2.4,-8)+K.blush(36,56,.8)+
    [[8,36,3],[4,26,2.2],[10,18,1.6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#bfe6ff" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width=".7" opacity=".8"/><circle cx="${x-r*.35}" cy="${y-r*.35}" r="${r*.25}" fill="#fff"/>`).join(''));
}

/* WHALE — big blue whale resting at the surface, cream throat grooves, spout, tail flukes up */
function whale(){const K=Kit('whale'),C='#3f74e0',BE='#e8f0ff',WA='#5cc3f5',pool='M2 80C2 74 26 70 52 70C78 70 98 74 98 80C98 86 78 90 52 90C26 90 2 86 2 80Z';
  const body='M8 62C8 42 26 30 48 30C68 30 82 40 88 54C90 60 88 66 82 70C70 77 52 78 34 77C18 76 8 72 8 62Z';
  return K.svg(
    `<path d="M2 80C2 74 26 70 52 70C78 70 98 74 98 80C98 86 78 90 52 90C26 90 2 86 2 80Z" fill="${K.m(WA,{cx:.5,cy:.2,tag:'w'})}"/>`+
    `<ellipse cx="50" cy="76" rx="44" ry="5" fill="#fff" opacity=".25"/>`+
    /* spout */
    `<path d="M38 30C37 22 34 16 28 12M39 30C40 21 44 15 50 11M38.6 30V14" fill="none" stroke="#bfe9ff" stroke-width="2.6" stroke-linecap="round"/>`+
    [[27,11,2.6],[51,10,2.6],[38.6,12,2.8],[32,8,1.8],[45,7,1.8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#d8f2ff"/>`).join('')+
    K.form(`path d="M80 56C84 46 88 38 92 34C93 31 96 30 98 32C99 36 96 40 92 42C96 44 98 48 96 51C92 53 88 52 86 58Z"`,shade(C,.08))+
    K.form(`path d="${body}"`,C,{cx:.3,cy:.25})+
    `<g ${clipTo(K,body)}><path d="M6 60C20 64 40 66 60 66C72 66 82 64 90 60V82H6Z" fill="${K.m(BE,{cx:.3,cy:.1})}"/>`+
      K.ink('M14 68Q36 72 60 70M20 73Q40 76 58 74',1,shade(BE,.25),.8)+`</g>`+
    K.spec(36,36,14,4,-10,.85)+
    `<path d="M36 30.6Q39 32.6 42 30.8" fill="none" stroke="${shade(C,.4)}" stroke-width="1.4" stroke-linecap="round"/>`+
    K.form(`path d="M46 66C52 66 58 70 60 76C54 77 48 74 46 66Z"`,shade(C,.1))+
    `<path ${clipTo(K,pool)} d="M2 82C14 80 22 84 34 82C46 80 54 84 66 82C78 80 86 84 98 82V92H2Z" fill="${WA}" opacity=".5"/>`+
    K.eye(22,50,3.8,4.8,{look:[-.18,.06]})+K.eye(34,49.4,4.6,5.6,{look:[-.2,.06]})+
    K.ink('M10 61Q20 64.6 30 61.6',1.8,shade(C,.5))+K.blush(40,58,.9));
}

/* CRAB — red crab on sand, eyes on stalks, big claws raised */
function crab(){const K=Kit('crab'),C='#f0503f',SA='#f6dca6';
  const claw=(x,y,s,r,c)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">`+
    `<path d="M0 6C-7 6 -10 -2 -8 -9C-6 -14 0 -16 4 -14L1 -6L8 -9C9 -2 6 6 0 6Z" fill="${K.m(c,{cx:.35,cy:.3})}"/>`+
    `<path d="M0 6C-7 6 -10 -2 -8 -9C-6 -14 0 -16 4 -14L1 -6L8 -9C9 -2 6 6 0 6Z" fill="${K.bounce}"/>`+
    `<ellipse cx="-4" cy="-8" rx="2" ry="1.2" fill="#fff" opacity=".6"/></g>`;
  return K.svg(
    `<ellipse cx="50" cy="86" rx="44" ry="8" fill="${K.m(SA,{cx:.4,cy:.2,tag:'s'})}"/>`+K.ground(50,84,30,3.6)+
    K.ink('M30 72L18 78L14 86M32 76L22 84L20 90M70 72L82 78L86 86M68 76L78 84L80 90',3.2,shade(C,.15))+
    `<path d="M34 62L22 46M66 62L78 46" fill="none" stroke="${K.cyl(C)}" stroke-width="5" stroke-linecap="round"/>`+
    claw(19,42,1.2,-20,C)+claw(81,40,1.3,20,C)+
    K.ink('M44 60L42 42M57 60L59 41',2.4,shade(C,.08))+
    K.form(`path d="M24 68C24 58 36 52 50 52C64 52 77 58 77 68C77 78 64 84 50 84C36 84 24 78 24 68Z"`,C)+
    K.spec(44,57,12,2.6,-4,.8)+
    K.eye(42,38,4.4,5.4,{look:[-.14,.08]})+K.eye(59,37,5,6,{look:[-.16,.08]})+
    K.mouth(50,68,7,3.2)+K.blush(34,68,.8)+K.blush(66,68,.8)+
    `<circle cx="36" cy="77" r="1.2" fill="${shade(C,.3)}"/><circle cx="64" cy="77" r="1.2" fill="${shade(C,.3)}"/>`);
}

/* OCTOPUS — violet octopus, round head, curling tentacles with suckers */
function octopus(){const K=Kit('octopus'),C='#9a6cf0',SU='#f3d9ff';
  const T=[['M34 60C26 68 22 78 14 80C10 81 8 78 11 76',1],['M42 64C40 76 36 84 28 88C25 89.6 23 87 26 85.6',0],['M52 66C53 78 52 86 46 91',0],['M60 64C64 76 68 84 76 87C79 88 80 85 77 84',0],['M68 60C76 66 82 74 90 74C93 74 94 71 91 70',1]];
  return K.svg(K.ground(52,92,30,3.2)+
    T.filter(t=>t[1]).map(t=>`<path d="${t[0]}" fill="none" stroke="${shade(C,.18)}" stroke-width="7.4" stroke-linecap="round"/>`).join('')+
    K.form(`path d="M26 46C26 26 38 14 52 14C66 14 78 26 78 46C78 58 68 66 52 66C36 66 26 58 26 46Z"`,C,{cx:.36,cy:.3})+
    T.filter(t=>!t[1]).map(t=>`<path d="${t[0]}" fill="none" stroke="${K.cyl(C)}" stroke-width="8" stroke-linecap="round"/>`).join('')+
    [[41.2,74],[39,80],[53,76],[52.4,83],[62,74],[65,80]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="${SU}" opacity=".85"/>`).join('')+
    `<circle cx="36" cy="28" r="2.4" fill="${light(C,.35)}"/><circle cx="67" cy="26" r="2" fill="${light(C,.35)}"/>`+
    K.spec(42,24,10,4,-25,.85)+
    K.eye(43,44,4.6,5.8,{look:[-.14,.08]})+K.eye(60,43.6,5.4,6.4,{look:[-.16,.08]})+
    K.mouth(51.6,55,5,2.6)+K.blush(36,54,.85)+K.blush(68,53,.9));
}

/* TURTLE — green turtle walking left, domed shell with plates */
function turtle(){const K=Kit('turtle'),C='#8fd47a',SH='#3fa56a',RM='#e3c77a';
  const shell='M28 70C28 50 42 36 60 36C78 36 90 50 90 70Z';
  return K.svg(K.ground(56,88,38,4)+
    K.form(`ellipse cx="80" cy="80" rx="5" ry="7"`,shade(C,.15))+K.form(`ellipse cx="46" cy="80" rx="5" ry="7"`,shade(C,.15))+
    K.form(`path d="M90 70L98 74L90 76Z"`,C,{rim:0})+
    K.form(`path d="M34 66C28 60 22 54 17 52L26 44C30 50 36 56 42 60Z"`,C,{cx:.5,cy:.3})+
    K.form(`ellipse cx="18" cy="46" rx="11" ry="9.6"`,C)+K.spec(15,40,4,2,-20,.85)+
    K.eye(13.6,44,2.8,3.8,{look:[-.2,.06]})+K.eye(22.6,43.4,3.4,4.4,{look:[-.22,.06]})+
    K.mouth(14.6,50.6,4,1.8,-8)+K.blush(26,49,.6)+
    K.form(`path d="${shell}"`,SH,{cx:.4,cy:.25})+
    `<g ${clipTo(K,shell)} fill="none" stroke="${light(SH,.35)}" stroke-width="2.4" stroke-linejoin="round">`+
      `<path d="M50 44L60 40L70 44L70 56L60 60L50 56Z"/><path d="M50 56L40 62M70 56L80 62M60 60V72M50 44L40 42M70 44L80 42M60 40V30"/></g>`+
    K.spec(50,44,10,3,-15,.8)+
    K.form(`path d="M24 70C24 66 40 65 59 65C78 65 94 66 94 70C94 75 78 76.6 59 76.6C40 76.6 24 75 24 70Z"`,RM,{rim:0})+
    K.ao(66,78,10,3,.5)+K.form(`ellipse cx="68" cy="81" rx="5.6" ry="7.4"`,C)+K.form(`ellipse cx="36" cy="81" rx="5.6" ry="7.4"`,C)+
    K.ink('M34.6 87.4V88.6M38 87.4V88.6M66.6 87.4V88.6M70 87.4V88.6',.8,shade(C,.4)));
}

/* ALIEN — little green alien, big head, two antennae, purple space suit, waving */
function alien(){const K=Kit('alien'),C='#74d86a',SU='#8a6cff',YE='#ffcf3a';
  return K.svg(K.ground(52,90,20,3.6)+
    K.form(`ellipse cx="45" cy="88" rx="5.6" ry="2.8"`,shade(SU,.2),{rim:0})+K.form(`ellipse cx="59" cy="88" rx="5.6" ry="2.8"`,shade(SU,.2),{rim:0})+
    `<path d="M64 64C70 60 74 54 74 48" fill="none" stroke="${K.cyl(SU,-20)}" stroke-width="5.4" stroke-linecap="round"/>`+K.form(`circle cx="74" cy="46" r="3.6"`,C)+
    K.form(`path d="M40 66C40 58 46 55 52 55C58 55 64 58 64 66V82C64 87 59 89 52 89C45 89 40 87 40 82Z"`,SU)+
    `<path d="M52 66L53.6 69.4L57.2 69.8L54.6 72.2L55.2 75.8L52 74L48.8 75.8L49.4 72.2L46.8 69.8L50.4 69.4Z" fill="${YE}"/>`+
    `<path d="M41 68C36 72 34 78 35 82" fill="none" stroke="${K.cyl(SU,20)}" stroke-width="5.4" stroke-linecap="round"/>`+K.form(`circle cx="35.4" cy="83" r="3.4"`,C)+
    K.ao(52,56,13,3,.8)+
    K.ink('M42 24L34 10M60 22L68 9',2.2,shade(C,.15))+K.form(`circle cx="33.4" cy="9" r="4"`,YE)+K.form(`circle cx="68.6" cy="8" r="4"`,YE)+
    K.form(`ellipse cx="51" cy="38" rx="23" ry="19"`,C)+K.spec(44,26,9,3.4,-15,.85)+
    `<circle cx="34" cy="34" r="1.8" fill="${light(C,.4)}"/><circle cx="68" cy="30" r="1.6" fill="${light(C,.4)}"/>`+
    K.eye(42.6,38,5.8,7,{look:[-.14,.06]})+K.eye(58.6,37.6,6.6,7.6,{look:[-.16,.06]})+
    K.mouth(50.6,48.6,5,2.4)+K.blush(34,46,.8)+K.blush(67,45,.85));
}

/* =================================================================== MORE VEHICLES */

/* box faces of a block in a projection: near side (w0), front (l0), top (h1) + plane matrices and local→screen maps */
const box=(Pr,l0,l1,w0,w1,h0,h1)=>{const {P,pts,plane,vec}=Pr;
  const pm=(o,a,b)=>(x,y)=>[o[0]+a[0]*x/100+b[0]*y/100,o[1]+a[1]*x/100+b[1]*y/100];
  const so=P(l0,w0,h1),sa=vec(so,P(l1,w0,h1)),sb=vec(so,P(l0,w0,h0));
  const fo=P(l0,w1,h1),fa=vec(fo,P(l0,w0,h1)),fb=vec(fo,P(l0,w1,h0));
  const tb=vec(fo,P(l1,w1,h1));
  return {side:pts([P(l0,w0,h0),P(l1,w0,h0),P(l1,w0,h1),P(l0,w0,h1)]),
    front:pts([P(l0,w1,h0),P(l0,w0,h0),P(l0,w0,h1),P(l0,w1,h1)]),
    top:pts([P(l0,w1,h1),P(l0,w0,h1),P(l1,w0,h1),P(l1,w1,h1)]),
    sM:plane(so,sa,sb),fM:plane(fo,fa,fb),tM:plane(fo,fa,tb),smap:pm(so,sa,sb),fmap:pm(fo,fa,fb)}};
const block=(K,b,C,r=6,{front=1,top=1}={})=>(top?RP(b.top,K.pl(light(C,.3),.45,.06,-90),r):'')+RP(b.side,K.pl(C,.12,.32),r)+(front?RP(b.front,K.pl(light(C,.1),.3,.34),r):'');
/* windshield + eyes on a front face (local box 0..100): glass rect, eyes in screen space so they stay round */
const wsEyes=(K,b,C,x0,y0,x1,y1,er=[4.2,5.6],cls=1)=>`<g transform="${b.fM}"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" rx="7" fill="${shade(C,.22)}"/><rect x="${x0+2}" y="${y0+2}" width="${x1-x0-4}" height="${y1-y0-4}" rx="6" fill="${K.glass}"/><path d="M${x0+(x1-x0)*.62} ${y0+2}H${x0+(x1-x0)*.76}L${x0+(x1-x0)*.4} ${y1-2}H${x0+(x1-x0)*.26}Z" fill="#fff" opacity=".1"/></g>`+
  (cls?'<g class="eyes">':'<g>')+K.eye(...b.fmap(x0+(x1-x0)*.29,y0+(y1-y0)*.52),er[0]*.9,er[1]*.92,{look:[-.16,.1],line:.6})+K.eye(...b.fmap(x0+(x1-x0)*.72,y0+(y1-y0)*.54),er[0],er[1],{look:[-.18,.1],line:.6})+'</g>';
/* grille smile + headlights + chrome bumper on a front face (local 0..100); y = top of mouth */
const grin=(K,b,y=56,lamp='#fff6d2',v=1)=>{const Y=k=>y+k*v;return `<g transform="${b.fM}">`+
  `<rect x="5" y="${Y(-2)}" width="16" height="${13*v}" rx="6" fill="${lamp}"/><rect x="5" y="${Y(-2)}" width="16" height="${13*v}" rx="6" fill="${K.gSpec}"/>`+
  `<rect x="79" y="${Y(-2)}" width="16" height="${13*v}" rx="6" fill="${lamp}"/><rect x="79" y="${Y(-2)}" width="16" height="${13*v}" rx="6" fill="${K.gSpec}"/>`+
  `<path d="M30 ${y}Q50 ${Y(4)} 70 ${y}Q68 ${Y(24)} 50 ${Y(24)}Q32 ${Y(24)} 30 ${y}Z" fill="${MOUTH}"/><path d="M33 ${Y(1.6)}Q50 ${Y(5)} 67 ${Y(1.6)}L66.4 ${Y(6)}Q50 ${Y(9)} 33.6 ${Y(6)}Z" fill="#fff"/><path d="M39 ${Y(19)}Q50 ${Y(11)} 61 ${Y(19)}Q57 ${Y(24)} 50 ${Y(24)}Q43 ${Y(24)} 39 ${Y(19)}Z" fill="${TONGUE}"/>`+
  `<rect x="-4" y="${Y(25)}" width="108" height="${14*v}" rx="6" fill="${K.chrome}"/></g>`};
/* a small block on a roof (light bar / sign) */
const roofBox=(K,Pr,l0,l1,w0,w1,h0,h1,C,r=2)=>block(K,box(Pr,l0,l1,w0,w1,h0,h1),C,r);

/* TAXI — yellow car with a roof sign and a checker band */
const taxi=()=>carGen('taxi','#ffc21c',{
  side:(K,DC)=>`<g>${Array.from({length:12},(_,i)=>`<rect x="${4+i*8}" y="${i%2?52:58}" width="8" height="6" fill="#2b2a4a" opacity=".85"/>`).join('')}</g>`,
  roof:(K,P,pts,R,plane,vec)=>{const Pr={P,pts,plane,vec};const b=box(Pr,.6,.78,.3,.7,R,R+7);
    return block(K,b,'#fff7dc',2)+`<g transform="${b.fM}"><rect x="12" y="22" width="76" height="56" rx="8" fill="#ff7a1a"/></g><g transform="${b.sM}"><rect x="8" y="22" width="84" height="56" rx="8" fill="#ff7a1a"/></g>`}});
/* POLICE CAR — blue car with white doors and a red/blue light bar */
const policeCar=()=>carGen('police','#2f5fd6',{
  side:(K,DC)=>`<rect x="38" y="10" width="38" height="70" rx="5" fill="#f6f7ff"/><path d="M50 30L57 26L64 30V38C64 43 60 46 57 47C54 46 50 43 50 38Z" fill="#ffc21c"/>`,
  roof:(K,P,pts,R,plane,vec)=>{const Pr={P,pts,plane,vec};return roofBox(K,Pr,.6,.8,.16,.5,R,R+5,'#ff4a4a')+roofBox(K,Pr,.6,.8,.5,.84,R,R+5,'#3f8cff')}});

/* AMBULANCE — white van, red stripe and cross, light on the roof */
function ambulance(){const K=Kit('ambulance'),C='#f5f6fd',RD='#ef3b47';
  const Pr=Proj([36,82],[56,-8],[-28,-7]),{P}=Pr,Lv=[56,-8];
  const hood=box(Pr,0,.22,0,1,3,19),main=box(Pr,.22,1,0,1,3,42);
  const w1=P(.15,0,7.6),w2=P(.8,0,7.6);
  return K.svg(K.ground(54,84,42,4.6)+K.ao(w1[0],w1[1]+7,10,2.4)+K.ao(w2[0],w2[1]+7,10,2.4)+
    block(K,main,C,7)+roofBox(K,Pr,.3,.42,.25,.75,42,47,RD)+
    `<g transform="${main.sM}"><rect x="0" y="62" width="100" height="10" fill="${RD}"/><rect x="0" y="62" width="100" height="10" fill="${K.pl(RD,.3,.2)}"/>`+
      `<rect x="58" y="16" width="26" height="30" rx="4" fill="${K.glass}" opacity=".9"/>`+
      `<path d="M28 18H36V26H44V34H36V42H28V34H20V26H28Z" fill="${RD}"/></g>`+
    wsEyes(K,main,C,8,8,92,52,[3.8,5])+
    block(K,hood,C,6)+
    `<g transform="${hood.sM}"><rect x="-2" y="40" width="104" height="18" fill="${RD}"/></g>`+
    grin(K,hood,10,'#fff2b8',2.2)+
    arch(w1[0],w1[1]+1.4,9.6,Lv)+arch(w2[0],w2[1]+1.4,9.6,Lv)+tyre(K,w1[0],w1[1]+1.4,8,RD,Lv)+tyre(K,w2[0],w2[1]+1.4,8,RD,Lv)+
    K.spec(...P(.6,.5,42),12,2,-8,.6));
}

/* FIRE TRUCK — red cab + long body with a ladder on top */
function fireTruck(){const K=Kit('fire'),C='#e8323c',CH='#f2f3fb';
  const Pr=Proj([28,80],[63,-9],[-22,-6]),{P,pts}=Pr,Lv=[66,-9];
  const cab=box(Pr,0,.3,0,1,3,34),rear=box(Pr,.3,1,0,1,3,26);
  const w1=P(.15,0,7),w2=P(.66,0,7),w3=P(.86,0,7);
  const lad=box(Pr,.18,1.02,.2,.8,30,30);
  return K.svg(K.ground(56,84,44,4.6)+[w1,w2,w3].map(w=>K.ao(w[0],w[1]+7,9,2.2)).join('')+
    block(K,rear,C,6,{front:0})+
    `<g transform="${rear.sM}"><rect x="0" y="56" width="100" height="9" fill="${CH}"/>`+[6,30,54,78].map(x=>`<rect x="${x}" y="12" width="18" height="36" rx="3" fill="${shade(C,.18)}"/><rect x="${x+2}" y="14" width="14" height="4" rx="2" fill="${K.chrome}"/>`).join('')+`</g>`+
    /* ladder on supports */
    K.ink(`M${pts([P(.3,.3,26)])}L${pts([P(.3,.3,30)])}M${pts([P(.9,.3,26)])}L${pts([P(.9,.3,30)])}`,2,'#9ea4c6')+
    `<g transform="${lad.tM}"><rect x="0" y="-2" width="12" height="104" rx="5" fill="${K.chrome}"/><rect x="88" y="-2" width="12" height="104" rx="5" fill="${K.chrome}"/>`+
      Array.from({length:9},(_,i)=>`<rect x="6" y="${6+i*11}" width="88" height="4" rx="2" fill="#c9cde4"/>`).join('')+`</g>`+
    block(K,cab,C,6)+roofBox(K,Pr,.08,.2,.2,.8,34,38.6,'#ffb21f')+
    `<g transform="${cab.sM}"><rect x="12" y="10" width="56" height="34" rx="5" fill="${K.glass}"/><rect x="-2" y="70" width="104" height="9" fill="${CH}"/></g>`+
    wsEyes(K,cab,C,6,6,94,50,[3.8,5])+grin(K,cab,58,'#fff2b8')+
    arch(w1[0],w1[1]+1.4,9.2,Lv)+arch(w2[0],w2[1]+1.4,9.2,Lv)+arch(w3[0],w3[1]+1.4,9.2,Lv)+
    tyre(K,w1[0],w1[1]+1.4,7.6,C,Lv)+tyre(K,w2[0],w2[1]+1.4,7.6,C,Lv)+tyre(K,w3[0],w3[1]+1.4,7.6,C,Lv)+
    K.spec(...P(.14,.5,34),6,1.6,-8,.6));
}

/* TRUCK — blue cab pulling a tall cream cargo box */
function truck(){const K=Kit('truck'),C='#2f7de0',BX='#f4efe4',OR='#ff8a1f';
  const Pr=Proj([26,80],[64,-9],[-22,-6]),{P}=Pr,Lv=[64,-9];
  const cab=box(Pr,0,.32,0,1,3,32),cargo=box(Pr,.35,1,0,1,8,44);
  const w1=P(.16,0,7),w2=P(.66,0,7),w3=P(.86,0,7);
  return K.svg(K.ground(56,84,44,4.6)+[w1,w2,w3].map(w=>K.ao(w[0],w[1]+7,9,2.2)).join('')+
    RP(box(Pr,.3,1,.1,.9,3,9).side,'#3a3650',3)+
    block(K,cargo,BX,6)+
    `<g transform="${cargo.sM}"><rect x="8" y="20" width="84" height="40" rx="10" fill="${OR}" opacity=".9"/><path d="M30 40H70M58 30L70 40L58 50" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`+
    block(K,cab,C,6)+
    `<g transform="${cab.sM}"><rect x="14" y="10" width="52" height="34" rx="5" fill="${K.glass}"/><rect x="72" y="52" width="10" height="4" rx="2" fill="${K.chrome}"/></g>`+
    wsEyes(K,cab,C,6,6,94,50,[3.8,5])+grin(K,cab,58)+
    arch(w1[0],w1[1]+1.4,9.2,Lv)+arch(w2[0],w2[1]+1.4,9.2,Lv)+arch(w3[0],w3[1]+1.4,9.2,Lv)+
    tyre(K,w1[0],w1[1]+1.4,7.6,OR,Lv)+tyre(K,w2[0],w2[1]+1.4,7.6,OR,Lv)+tyre(K,w3[0],w3[1]+1.4,7.6,OR,Lv)+
    K.spec(...P(.66,.5,44),14,2,-8,.6));
}

/* TRAIN — little red steam engine: round boiler front with the face, chimney, cab behind */
function train(){const K=Kit('train'),C='#e8343f',NV='#2b3a7a',GD='#ffc21c';
  const Pr=Proj([30,82],[57,-8],[-24,-7]),{P,pts,plane,vec}=Pr,Lv=[58,-8];
  const base=box(Pr,-.04,1,0,1,4,12),cab=box(Pr,.6,1,0,1,12,46),roof=box(Pr,.56,1.04,-.06,1.06,46,50);
  const bf=plane(P(0,.92,36),vec(P(0,.92,36),P(0,.08,36)),vec(P(0,.92,36),P(0,.92,10)));
  const bmap=(x,y)=>{const o=P(0,.92,36),a=vec(o,P(0,.08,36)),b=vec(o,P(0,.92,10));return [o[0]+a[0]*x/100+b[0]*y/100,o[1]+a[1]*x/100+b[1]*y/100]};
  const bs=box(Pr,0,.62,.08,.92,10,36);
  const ch=P(.16,.5,36);
  const w=[.14,.4,.8].map(l=>P(l,0,8));
  return K.svg(K.ground(54,86,44,4.6)+w.map(p=>K.ao(p[0],p[1]+7,8,2.2)).join('')+
    block(K,base,NV,4)+
    block(K,cab,C,5,{front:1})+block(K,roof,NV,3)+
    `<g transform="${cab.sM}"><rect x="18" y="10" width="64" height="40" rx="8" fill="${K.glass}"/><rect x="0" y="80" width="100" height="6" fill="${GD}"/></g>`+
    /* boiler: side band + top, round front */
    RP(bs.top,K.pl(light(C,.3),.4,.06,-90),10)+RP(bs.side,K.pl(C,.12,.36),10)+
    `<g transform="${bs.sM}">${[22,52,82].map(x=>`<rect x="${x}" y="-4" width="5" height="108" fill="${GD}"/>`).join('')}</g>`+
    /* chimney + dome */
    `<path d="M${n(ch[0]-4)} ${n(ch[1]+2)}V${n(ch[1]-12)}H${n(ch[0]+4)}V${n(ch[1]+2)}Z" fill="${K.cyl(NV)}"/><ellipse cx="${n(ch[0])}" cy="${n(ch[1]-13)}" rx="6" ry="2.4" fill="${K.m(NV,{tag:'c'})}"/><ellipse cx="${n(ch[0])}" cy="${n(ch[1]-13.4)}" rx="4" ry="1.3" fill="#141024"/>`+
    `<circle cx="${n(ch[0]+6)}" cy="${n(ch[1]-22)}" r="4" fill="#fff" opacity=".85"/><circle cx="${n(ch[0]+12)}" cy="${n(ch[1]-28)}" r="5.4" fill="#fff" opacity=".7"/><circle cx="${n(ch[0]+20)}" cy="${n(ch[1]-33)}" r="6.4" fill="#fff" opacity=".5"/>`+
    K.form(`ellipse cx="${n(P(.4,.5,36)[0])}" cy="${n(P(.4,.5,36)[1]-2)}" rx="5" ry="3.6"`,GD,{rim:0})+
    `<g transform="${bf}"><circle cx="50" cy="50" r="52" fill="${K.m(light(C,.08),{tag:'f'})}"/><circle cx="50" cy="50" r="52" fill="none" stroke="${GD}" stroke-width="6"/></g>`+
    `<g class="eyes">`+K.eye(...bmap(30,40),3.6,4.8,{look:[-.16,.1],line:.6})+K.eye(...bmap(72,40),4.2,5.4,{look:[-.18,.1],line:.6})+`</g>`+
    `<g transform="${bf}"><g class="mouth"><path d="M28 64Q50 68 72 64Q70 88 50 88Q30 88 28 64Z" fill="${MOUTH}"/><path d="M38 82Q50 74 62 82Q57 88 50 88Q43 88 38 82Z" fill="${TONGUE}"/></g></g>`+
    `<g transform="${base.fM}"><rect x="-2" y="14" width="104" height="60" rx="6" fill="${GD}"/></g>`+
    w.map((p,i)=>tyre(K,p[0],p[1]+1,i==2?8.4:6.6,GD,Lv)).join('')+
    K.ink(`M${pts([w[0]])}L${pts([w[1]])}`,2,'#c9cde4')+
    K.spec(...P(.3,.5,36),9,1.6,-8,.7));
}

/* PLANE — white jet with blue wings and tail, flying toward us-left; eyes in the cockpit window, smile under the nose */
function plane(){const K=Kit('plane'),C='#f4f6fd',BL='#2f6fe0',CO='#ff5a4f';
  const fus='M14 50C14 42 22 37 32 36L78 30C86 29 92 32 92 38C92 44 86 48 78 49L32 60C22 61 14 58 14 50Z';
  return K.svg(K.ground(54,92,34,3)+
    /* far wing + tail */
    K.form(`path d="M54 34L66 14C67 12 70 12 70 14L64 36Z"`,shade(BL,.15))+
    K.form(`path d="M80 32L88 12C89 10 92 10 92 13L91 34Z"`,BL)+K.form(`path d="M80 40L96 38C98 38 98 41 96 42L82 46Z"`,shade(BL,.1))+
    K.form(`path d="${fus}"`,C,{cx:.3,cy:.25})+
    `<g ${clipTo(K,fus)}><path d="M10 54C40 52 70 44 96 40V62H10Z" fill="${shade(C,.08)}" opacity=".7"/><path d="M10 53C40 51 70 43 96 39" fill="none" stroke="${CO}" stroke-width="2.6"/></g>`+
    [44,52,60,68,76].map((x,i)=>`<ellipse cx="${x}" cy="${n(41.6-i*1.3)}" rx="2.2" ry="2.8" fill="${K.glass}"/>`).join('')+
    K.spec(50,36,18,2.6,-9,.8)+
    /* cockpit glass with eyes */
    `<path d="M16 46C18 40 24 37.6 32 37C34 40 34 45 32 48C26 49 20 48.6 16 46Z" fill="${K.glass}"/>`+
    `<g class="eyes">`+K.eye(21,43.6,3,3.8,{look:[-.16,.1],line:.5})+K.eye(28.4,42.8,3.4,4.2,{look:[-.18,.1],line:.5})+`</g>`+
    `<g class="mouth">`+K.mouth(21.4,52.4,4.8,2.2,-6)+`</g>`+K.blush(32,52,.6)+
    /* near wing sweeping toward us + engine */
    K.form(`path d="M44 52L30 82C29 85 32 86 34 84L64 50Z"`,BL)+K.ink('M44 53L32 81',1.2,'#fff',.4)+
    K.form(`ellipse cx="44" cy="64" rx="7" ry="4.4"`,'#d8dcef')+`<ellipse cx="38.6" cy="64.6" rx="2" ry="3.4" fill="#3a3650"/>`);
}

/* BOAT — little sailboat on a wave; coral hull with the face, white sail with a stripe */
function boat(){const K=Kit('boat'),C='#ff5a4f',SL='#fbf8f2',WA='#4fb8f0';
  const hull='M10 60H90C88 72 80 80 66 82H30C20 80 12 72 10 60Z';
  return K.svg(
    `<path d="M2 84C2 78 24 74 50 74C76 74 98 78 98 84C98 90 76 94 50 94C24 94 2 90 2 84Z" fill="${K.m(WA,{cx:.5,cy:.2,tag:'w'})}"/>`+
    `<rect x="47.4" y="8" width="4" height="54" rx="2" fill="${K.cyl('#9a6a45')}"/>`+
    `<path d="M51.4 10L60 13L51.4 16Z" fill="${CO2}"/>`+
    K.form(`path d="M53 16C66 26 76 42 80 56H53Z"`,SL,{cx:.3,cy:.3})+`<path d="M53 40H74.4C76 44 77.6 48 78.6 52H53Z" fill="${C}" opacity=".9"/>`+
    K.form(`path d="M46 20C38 30 30 44 26 56H46Z"`,shade(SL,.05),{cx:.6,cy:.3})+
    `<path d="M10 60C10 57 30 55 50 55C70 55 90 57 90 60C90 63 70 64 50 64C30 64 10 63 10 60Z" fill="${K.m('#c78a52',{tag:'d'})}"/>`+
    K.form(`path d="${hull}"`,C,{cx:.3,cy:.2})+`<path d="M12 66H88" stroke="#fff" stroke-width="2.4" opacity=".85"/>`+
    `<g class="eyes">`+K.eye(30,70.6,3.4,4.2,{look:[-.16,.08]})+K.eye(42,70.6,3.8,4.6,{look:[-.18,.08]})+`</g>`+
    `<g class="mouth">`+K.mouth(36,77,4.4,1.8)+`</g>`+K.blush(50,75,.7)+
    K.spec(54,68,16,1.6,0,.6)+
    `<path d="M4 86C14 82 22 88 32 84C42 80 50 88 60 84C70 80 78 88 88 84C92 83 96 84 98 85" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`);
}
const CO2='#ffc21c';

/* BIKE — green bicycle in 3/4 (wheels on the side plane), brown saddle, no face */
function bike(){const K=Kit('bike'),C='#36bf5c',d=[60,-10];
  const wheel=(x,y)=>`<g transform="${sideM(x,y,d,.8)}"><circle r="15.6" fill="none" stroke="${K.tyre}" stroke-width="4.4"/><circle r="13.2" fill="none" stroke="#d8dcef" stroke-width=".8"/>`+
    Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<path d="M0 0L${n(13*Math.cos(a))} ${n(13*Math.sin(a))}" stroke="#c9cde4" stroke-width=".7"/>`}).join('')+`<circle r="2.6" fill="${K.chrome}"/></g>`;
  const A=[26,72],B=[76,64];
  return K.svg(K.ground(51,84,38,3.6)+
    wheel(...A)+wheel(...B)+
    K.ink('M26 72L40 52L66 48L76 64M40 52L48 70L66 48M48 70L26 72',4.4,C)+K.ink('M40 52L48 70L66 48',1.4,'#fff',.35)+
    K.ink('M66 48L62 38',3.6,shade(C,.15))+
    K.form(`path d="M56 36C58 33 66 33 70 35C70 38 64 39 58 38.6Z"`,'#7a4a34')+
    K.ink('M40 52L36 40M30 38L40 40',3.4,'#5a5672')+K.form(`ellipse cx="29.6" cy="38" rx="3" ry="2"`,'#2b2a4a',{rim:0})+
    `<circle cx="48" cy="70" r="4" fill="${K.chrome}"/>`+K.ink('M48 70L54 76M51 77H57',2.2,'#5a5672')+
    `<path d="M70 58A13 13 0 0 1 86 66" fill="none" stroke="${C}" stroke-width="2.6" stroke-linecap="round"/>`+
    /* front basket with the bike's face */
    K.form(`path d="M13 39H37L34.6 55C34.4 57 33 58 31 58H19C17 58 15.6 57 15.4 55Z"`,'#d9a066')+
    K.ink('M14.6 45H35.6M15.2 51H35M21 39.6L21.6 57.6M29 39.6L28.4 57.6',.7,'#a8703f',.55)+
    `<rect x="12" y="37" width="26" height="4.4" rx="2.2" fill="${K.m('#c08048')}"/>`+
    `<g class="eyes">`+K.eye(20.4,46.4,3,3.8,{look:[-.16,.1],line:.45})+K.eye(29,46,3.3,4.1,{look:[-.18,.1],line:.45})+`</g>`+
    `<g class="mouth">`+K.mouth(24.6,52.6,3.6,1.6)+`</g>`+K.blush(16.8,52,.5)+K.blush(32.4,51.6,.5));
}

/* HELICOPTER — yellow bubble helicopter: glass cockpit with eyes, tail boom, skids, rotor */
function helicopter(){const K=Kit('heli'),C='#ffbf1f',DK2='#2b2a4a';
  const body='M18 54C18 40 30 32 46 32C62 32 72 40 72 52C72 62 64 68 50 68H32C24 68 18 62 18 54Z';
  return K.svg(K.ground(50,90,34,3.6)+
    K.ink('M30 76L28 70M58 76L60 70M38 80L36 72M66 80L68 72',2.4,'#8a8eb0')+
    K.ink('M18 76H66M26 80.4H74',3,DK2)+
    K.form(`path d="M66 46L90 40C92 40 93 42 92 44L70 56Z"`,shade(C,.05))+
    K.form(`path d="M88 42L92 30C93 28 96 29 95.6 31L94 44Z"`,shade(C,.12))+
    `<g transform="translate(92 37)"><ellipse rx="7" ry="2" fill="#5a5672" opacity=".55" transform="rotate(70)"/><circle r="1.6" fill="${DK2}"/></g>`+
    K.form(`path d="${body}"`,C)+K.spec(52,36,10,2.6,-6,.7)+
    `<path d="M20 52C20 42 28 36 38 35C41 40 42 48 40 58C32 60 24 58 20 52Z" fill="${K.glass}"/><path d="M26 40C28 38 32 36.4 35 36.4L28 50Z" fill="#fff" opacity=".2"/>`+
    `<g class="eyes">`+K.eye(26.6,46.4,3.4,4.4,{look:[-.16,.1],line:.5})+K.eye(35,45.6,3.8,4.8,{look:[-.18,.1],line:.5})+`</g>`+
    `<g class="mouth">`+K.mouth(30.6,60.8,5,2.2,-4)+`</g>`+K.blush(44,60,.7)+
    `<rect x="44" y="26" width="6" height="7" rx="2" fill="${K.cyl('#8a8eb0')}"/>`+
    `<ellipse cx="47" cy="24.6" rx="44" ry="4.4" fill="#5a5672" opacity=".28"/>`+K.ink('M8 27L86 22',2.6,DK2)+`<ellipse cx="47" cy="24.6" rx="4.4" ry="2.4" fill="${K.m(DK2)}"/>`);
}

/* ROCKET — white rocket with coral nose and fins, big round window with the eyes, flame */
function rocket(){const K=Kit('rocket'),C='#f6f7fd',CO='#ff5a4f',SK='#3d8bff';
  const body='M50 6C64 16 70 34 68 70H32C30 34 36 16 50 6Z';
  return K.svg(
    `<path d="M40 74Q50 100 60 74Z" fill="#ffb21f"/><path d="M44 74Q50 90 56 74Z" fill="#fff4b0"/>`+
    K.form(`path d="M34 54L20 70L22 82L35 74Z"`,shade(CO,.1))+
    K.form(`path d="${body}"`,C,{cx:.36,cy:.3})+
    `<g ${clipTo(K,body)}><path d="M30 6H70V28C62 24 38 24 30 28Z" fill="${K.m(CO,{tag:'n'})}"/><rect x="30" y="60" width="40" height="5" fill="${SK}"/></g>`+
    K.form(`path d="M66 54L80 70L78 82L65 74Z"`,CO)+
    K.form(`path d="M47 60L53 60L54 82C52 84 48 84 46 82Z"`,shade(CO,.05),{rim:0})+
    `<rect x="36" y="68" width="28" height="6" rx="3" fill="${K.chrome}"/>`+
    `<circle cx="50" cy="42" r="12" fill="${K.chrome}"/><circle cx="50" cy="42" r="10" fill="${K.glass}"/>`+
    `<g class="eyes">`+K.eye(45.4,41.6,3.4,4.4,{look:[-.14,.1],line:.5})+K.eye(54.4,41.4,3.8,4.8,{look:[-.16,.1],line:.5})+`</g>`+
    `<g class="mouth">`+K.mouth(50,55,4,1.8)+`</g>`+
    K.spec(42,26,4,10,-10,.8));
}

/* UFO — violet saucer with lights, glass dome with the face, soft beam */
function ufo(){const K=Kit('ufo'),C='#8a6cff',BM='#fff1a0';
  K.def(`<linearGradient id="${K.P}bm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BM}" stop-opacity=".7"/><stop offset="1" stop-color="${BM}" stop-opacity="0"/></linearGradient>`);
  return K.svg(
    `<path d="M38 64L22 94H78L62 64Z" fill="url(#${K.P}bm)"/>`+
    `<path d="M28 50C28 30 38 22 50 22C62 22 72 30 72 50Z" fill="${K.glass}" opacity=".95"/>`+
    `<g class="eyes">`+K.eye(43,34.6,4.2,5.2,{look:[-.14,.1],line:.6})+K.eye(56,34.2,4.6,5.6,{look:[-.16,.1],line:.6})+`</g>`+
    `<g class="mouth">`+K.mouth(49.6,42.4,4,1.8)+`</g>`+
    `<path d="M34 30C38 25 44 23.6 50 23.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`+
    K.form(`ellipse cx="50" cy="56" rx="44" ry="12"`,C,{cx:.4,cy:.25})+
    `<ellipse cx="50" cy="50.6" rx="26" ry="4" fill="${light(C,.4)}"/>`+
    `<ellipse cx="50" cy="64" rx="20" ry="4" fill="${shade(C,.3)}"/>`+
    [14,30,50,70,86].map((x,i)=>`<circle cx="${x}" cy="${i%4?60.4:57.6}" r="3" fill="${['#ffcf3a','#ff86b8','#7fe7ff'][i%3]}"/><circle cx="${x-.9}" cy="${(i%4?60.4:57.6)-.9}" r="1" fill="#fff"/>`).join('')+
    K.spec(36,50,14,2.4,-4,.6));
}

/* small bus picture: the same 빵빵이, framed for 100×100 */

/* host pics (100×100, ground ≈ y90) */
const hostPic=(name,build,t)=>()=>{const K=Kit(name+'pic');return K.svg(`<g transform="${t}">${build(K)}</g>`)};
const dolphinPic=hostPic('dolphin',dolphinBody,'translate(-1.6 13.4) scale(.64)');
const robotPic=hostPic('robot',robotBody,'translate(-4.6 4.4) scale(.72)');
const busPic=hostPic('bus',busBody,'translate(.8 15) scale(.6)');
const HOSTS={bus:c=>bus('host host-bus '+(c||'')),dolphin,robot};
const PICS={dog,cat,rabbit,lion,elephant,duck,car,dolphin:dolphinPic,robot:robotPic,
  bear,tiger,pig,cow,horse,giraffe,monkey,penguin,chicken,chick,owl,frog,fish,whale,crab,octopus,turtle,alien,
  bus:busPic,taxi,'police-car':policeCar,'fire-truck':fireTruck,ambulance,truck,train,plane,boat,bike,helicopter,rocket,ufo};

return {bus,host:(id,cls)=>(HOSTS[id]||HOSTS.bus)(cls),pic:id=>PICS[id]?PICS[id]():null,PICS};
})();
const BUS=(cls='')=>A5.bus(cls);
const host=(id,cls)=>A5.host(id,cls);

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
const picId=id=>{const a5=A5.pic(id);if(a5)return a5;if(K3[id])return picK3(id);if(EXTRA[id])return picExtra(id);const k=KEY[id];if(!k)return null;const s=pic(k);return s&&s.startsWith('<svg')?s:null};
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
