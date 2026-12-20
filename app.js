/* app.js — 소리, 듣기, 이야기 엔진, 마을 지도, 부모 설정. 그림은 art.js, 이야기 내용은 stories.js */
{
const $=s=>document.querySelector(s);
const ICON={
home:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3z"/></svg>',
back:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 3.5 7 12l8.5 8.5 2.1-2.1L11.2 12l6.4-6.4z"/></svg>',
next:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8.5 3.5 17 12l-8.5 8.5-2.1-2.1L12.8 12 6.4 5.6z"/></svg>',
spk:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
mic:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 1 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a6 6 0 0 1-12 0H4a8 8 0 0 0 7 7.9V22h2v-2.6a8 8 0 0 0 7-7.9z"/></svg>',
gear:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1L11 21h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>',
again:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></svg>',
thumb:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 21h4V9H2zm20-11a2 2 0 0 0-2-2h-6.3l1-4.6v-.3a1.5 1.5 0 0 0-.5-1L13.1 1 6.6 7.6A2 2 0 0 0 6 9v10a2 2 0 0 0 2 2h9a2 2 0 0 0 1.8-1.2l3-7.1a2 2 0 0 0 .2-.7z"/></svg>'
};

const BUS=c=>ART.bus(c);
const NAT=["","하나","둘","셋","넷","다섯","여섯","일곱","여덟","아홉","열"];
const NATC=["","한","두","세","네","다섯","여섯","일곱","여덟","아홉","열"];

/* ---------- storage ---------- */
const store={get(k,d){try{const v=localStorage.getItem('kid.'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('kid.'+k,JSON.stringify(v))}catch{}}};
let stars=store.get('stars',0);
const cfg=Object.assign({rate:'normal',max:5,sfx:true,all:false,bgm:true},store.get('cfg',{}));

/* ---------- sound fx ---------- */
let ac;
function tone(freqs,dur=.14,type='sine'){
  if(!cfg.sfx)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();
    freqs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;const t=ac.currentTime+i*dur;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+dur*1.6);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur*1.7)})}catch{}
}
const ding=()=>tone([784,1047,1319],.12,'triangle');
const boop=()=>tone([330,262],.16,'sine');
const tick=()=>tone([660],.08,'triangle');

/* ---------- background music (original tunes, made in code) ---------- */
const TRACKS={
 map:{bpm:116,vol:.5,parts:[{wave:'triangle',amp:.32,len:.8,notes:[[72,.5],[76,.5],[79,.5],[76,.5],[77,.5],[76,.5],[74,1],[72,.5],[74,.5],[76,.5],[72,.5],[74,1],[67,1],[72,.5],[76,.5],[79,.5],[81,.5],[79,.5],[77,.5],[76,1],[74,.5],[76,.5],[74,.5],[71,.5],[72,2]]},
   {wave:'sine',amp:.4,len:.9,notes:[[48,1],[55,1],[53,1],[55,1],[48,1],[55,1],[50,1],[55,1],[48,1],[55,1],[53,1],[52,1],[50,1],[55,1],[48,2]]}]},
 game:{bpm:104,vol:.45,parts:[{wave:'triangle',amp:.28,len:.75,notes:[[67,.5],[71,.5],[74,1],[71,.5],[72,.5],[74,1],[76,.5],[74,.5],[72,.5],[71,.5],[69,2],[67,.5],[69,.5],[71,1],[72,.5],[71,.5],[69,1],[67,.5],[66,.5],[67,1],[62,2]]},
   {wave:'sine',amp:.38,len:.9,notes:[[43,1],[50,1],[48,1],[50,1],[45,1],[52,1],[50,2],[43,1],[50,1],[48,1],[52,1],[50,1],[45,1],[43,2]]}]},
 night:{bpm:72,vol:.5,parts:[{wave:'sine',amp:.3,len:.9,notes:[[69,1],[72,1],[76,2],[74,1],[72,1],[71,2],[69,1],[71,1],[72,1],[67,1],[69,4]]},
   {wave:'sine',amp:.32,len:1,notes:[[45,2],[52,2],[41,2],[48,2],[43,2],[50,2],[45,4]]}]},
 space:{bpm:90,vol:.45,parts:[{wave:'sine',amp:.22,len:.5,notes:[[72,.5],[79,.5],[84,.5],[79,.5],[70,.5],[77,.5],[82,.5],[77,.5],[68,.5],[75,.5],[80,.5],[75,.5],[67,.5],[74,.5],[79,.5],[74,.5]]},
   {wave:'triangle',amp:.3,len:1,notes:[[48,2],[46,2],[44,2],[43,2]]}]},
 book:{bpm:84,vol:.45,parts:[{wave:'sine',amp:.26,len:.6,notes:[[76,1],[79,1],[84,1],[83,.5],[81,.5],[79,2],[77,1],[76,1],[74,1],[76,1],[72,4]]},
   {wave:'triangle',amp:.26,len:.9,notes:[[48,2],[55,2],[53,2],[55,2],[50,2],[55,2],[48,4]]}]},
 party:{bpm:126,vol:.45,parts:[{wave:'triangle',amp:.28,len:.7,notes:[[65,.5],[69,.5],[72,.5],[69,.5],[70,.5],[74,.5],[72,1],[69,.5],[72,.5],[77,.5],[76,.5],[74,.5],[72,.5],[69,1]]},
   {wave:'sine',amp:.36,len:.9,notes:[[41,1],[48,1],[46,1],[48,1],[41,1],[45,1],[46,.5],[48,.5],[41,1]]}]}
};
const music={cur:null,timer:0,g:null,v:[],
  play(name){if(this.cur===name&&this.timer)return;this.stop();this.cur=name;if(!cfg.bgm||!TRACKS[name])return;this.timer=setInterval(()=>this.tick(),100)},
  tick(){if(!ac||ac.state!=='running')return;const T=TRACKS[this.cur];if(!T)return;
    if(!this.g){this.g=ac.createGain();this.g.gain.value=0;this.g.connect(ac.destination)}
    const talking=document.body.classList.contains('talk')||(SS&&SS.speaking);
    const target=(ears.on||document.hidden)?0:talking?.25:1;
    this.g.gain.setTargetAtTime(target*T.vol,ac.currentTime,.15);
    const spb=60/T.bpm,now=ac.currentTime;
    if(!this.v.length)this.v=T.parts.map(()=>({i:0,t:now+.1}));
    T.parts.forEach((part,k)=>{const st=this.v[k];if(st.t<now-.3)st.t=now+.05;
      while(st.t<now+.4){const [m,b]=part.notes[st.i%part.notes.length];if(m)this.note(m,st.t,b*spb,part);st.t+=b*spb;st.i++}})},
  note(m,t,d,part){const o=ac.createOscillator(),g=ac.createGain(),len=Math.max(.12,d*part.len);o.type=part.wave;o.frequency.value=440*2**((m-69)/12);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(part.amp,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(this.g);o.start(t);o.stop(t+len+.05)},
  stop(){clearInterval(this.timer);this.timer=0;this.v=[];this.cur=null;
    if(this.g&&ac){const g=this.g;g.gain.setTargetAtTime(0,ac.currentTime,.08);setTimeout(()=>{try{g.disconnect()}catch{}},600)}this.g=null}
};

/* ---------- speech out ----------
   1) voice/ 폴더에 미리 만든 자연스러운 음성 파일이 있으면 그걸 틀어요 (voice/index.json 목록, 파일 이름 = vkey(lang,text))
   2) 없으면 기기 음성 중 가장 좋은 것(Premium·Enhanced·Google 등)으로 읽어요
   3) 그것도 없으면 Claude 음성 */
const SS=window.speechSynthesis;
let claudeTTS=null, claudeDict=null;
// 나레이터 = 지금 세계(ko 빵빵 마을, en 영어 바다, num 숫자 우주). 세계마다 목소리가 달라요. 영어 바다는 영어로만 읽어요.
let nar='ko';
const NL=()=>nar==='en'?'en':'ko';
const TX=(ko,en)=>nar==='en'?en:ko;
const vkey=(nar,lang,text)=>{let h=0x811c9dc5;const s=nar+'|'+lang+'|'+text;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return nar+'-'+lang+'-'+h.toString(16).padStart(8,'0')};
const VP={have:null,ext:'mp3',buf:new Map(),src:null,gen:0,
  load(){fetch('voice/index.json').then(r=>r.ok?r.json():null).then(j=>{if(j&&j.keys){this.ext=j.ext||'mp3';this.have=new Set(j.keys)}}).catch(()=>{})},
  has(k){return !!(this.have&&this.have.has(k))},
  get(k){if(!this.buf.has(k))this.buf.set(k,fetch(`voice/${k}.${this.ext}`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})
      .then(d=>new Promise((ok,no)=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.decodeAudioData(d,ok,no)})).catch(e=>{this.buf.delete(k);throw e}));
    return this.buf.get(k)},
  async play(k){const g=++this.gen;const b=await this.get(k);if(ac.state!=='running')await ac.resume().catch(()=>{});
    if(g!==this.gen)return; // 기다리는 동안 멈춤(hush)이나 다른 말이 끼어들면 틀지 않아요
    if(ac.state!=='running')throw 0;
    this.stop();this.gen=g;return new Promise(res=>{const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=cfg.rate==='slow'?.85:1;s.connect(ac.destination);
      s.onended=()=>{if(this.src===s)this.src=null;res()};this.src=s;s.start()})},
  stop(){this.gen++;const s=this.src;this.src=null;if(s){try{s.onended&&s.onended()}catch{}try{s.stop()}catch{}}}};
VP.load();
const vScore=v=>{const n=(v.name+' '+v.voiceURI).toLowerCase();return (/premium|프리미엄/.test(n)?40:0)+(/enhanced|고품질|향상/.test(n)?30:0)+(/neural|natural|online/.test(n)?25:0)+(/google/.test(n)?15:0)+(/yuna|유나|samantha|ava|zoe|nicky/.test(n)?5:0)+(v.localService===false?3:0)};
// 기기 음성: 좋은 순으로 줄 세운 뒤, 숫자 우주(삐삐)는 두 번째 목소리를 써서 빵빵이와 다르게 들리게 해요
function voiceFor(lang){if(!SS)return null;const vs=SS.getVoices();const pre=lang==='en'?'en-us':'ko-kr';
  const c=vs.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(pre));const pool=(c.length?c:vs.filter(v=>v.lang.toLowerCase().startsWith(pre.slice(0,2)))).sort((a,b)=>vScore(b)-vScore(a));
  const alt=nar==='num'&&lang==='ko'&&pool[1]&&vScore(pool[1])>=vScore(pool[0])-10?pool[1]:null;
  return alt||pool[0]||null}
const PITCH={ko:1.05,en:1.1,num:1.25};
if(SS){SS.getVoices();SS.onvoiceschanged=()=>SS.getVoices()}
function ttsSpeak(text,lang,res){
  const rate=(cfg.rate==='slow'?.75:.95)*(lang==='en'?.9:1);
  const v=voiceFor(lang);
  if(SS&&(v||!claudeTTS)){
    try{SS.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang==='en'?'en-US':'ko-KR';if(v)u.voice=v;u.rate=rate;u.pitch=PITCH[nar]||1.05;
      let done=false;document.body.classList.add('talk');const fin=()=>{if(!done){done=true;document.body.classList.remove('talk');res()}};u.onend=fin;u.onerror=fin;setTimeout(fin,600+text.length*260);SS.speak(u)}catch{res()}
    return}
  if(claudeTTS){document.body.classList.add('talk');const f=()=>{document.body.classList.remove('talk');res()};claudeTTS.speak(text,{language:lang,rate:rate}).then(f,f);return}
  res()
}
function speak(text,lang=NL()){
  return new Promise(res=>{
    const k=vkey(nar,lang,text);
    if(VP.has(k)){try{SS&&SS.cancel()}catch{}document.body.classList.add('talk');
      VP.play(k).then(()=>{document.body.classList.remove('talk');res()},()=>{document.body.classList.remove('talk');ttsSpeak(text,lang,res)});return}
    VP.stop();ttsSpeak(text,lang,res)
  })
}
async function say(parts){if(typeof parts==='string')return speak(parts);for(const [l,t] of parts){await speak(t,l)}}
function hush(){VP.stop();try{SS&&SS.cancel()}catch{}try{claudeTTS&&claudeTTS.stop()}catch{}}

/* ---------- capabilities (load later, never block) ---------- */
try{window.claude?.use?.('tts').then(t=>{claudeTTS=t}).catch(()=>{})}catch{}
try{window.claude?.use?.('dictation').then(d=>{claudeDict=d;if(!d)return;
  d.onFinal(({text})=>{if(ears.on)ears.heard(text)});
  d.onState(({state})=>{if(state==='idle'&&ears.on)ears.dictIdle()})}).catch(()=>{})}catch{}

/* ---------- helpers ---------- */
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const batchim=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172&&c%28!==0};
const eul=w=>w+(batchim(w)?'을':'를');
function addStar(n=1){stars+=n;store.set('stars',stars);const el=$('#starN');if(el)el.textContent=stars}
function party(){const fx=$('#fx');for(let i=0;i<18;i++){const s=document.createElement('i');s.textContent=pick(['⭐','🌟','✨','🎉']);s.style.left=Math.random()*100+'vw';s.style.animationDelay=Math.random()*.4+'s';fx.appendChild(s);setTimeout(()=>s.remove(),2200)}}
const norm=s=>(s||'').toLowerCase().replace(/[^0-9a-z가-힣ㄱ-ㅣ]/g,'');
function lev(a,b){const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function matches(heard,accept){const h=norm(heard);if(!h)return false;return accept.some(a=>{const t=norm(a);return h.includes(t)||lev(h,t)/Math.max(h.length,t.length)<=.4})}

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let srOK=!!SR;
/* ---------- ears: keep listening, count each time the child speaks ---------- */
const ears={on:false,mode:null,cb:null,rec:null,stream:null,raf:0,
  start(lang,cb){this.stop();this.on=true;this.reopen=0;this.cb=cb;this.lang=lang;
    // iPhone: the audio engine must be woken inside the tap itself
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}
    if(claudeDict){this.mode='dict';try{claudeDict.start().catch(e=>{if(/not_granted/.test(e?.code||e?.message||''))claudeDict=null;if(this.on&&this.mode==='dict')this.loud()})}catch{this.loud();return}cb.state('listen');return}
    this.loud()},
  sr(){ // speech recognition as a second try
    const lang=this.lang;
    if(srOK){this.mode='sr';try{const r=new SR();this.rec=r;r.lang=lang==='en'?'en-US':'ko-KR';r.continuous=false;r.interimResults=true;let got='';
        r.onresult=e=>{got=[...e.results].map(x=>x[0].transcript).join(' ')};
        r.onerror=e=>{if(/not-allowed|service-not-allowed|audio-capture|network|language-not-supported/.test(e.error)){srOK=false;this.rec=null;if(this.on)this.tap()}};
        r.onend=()=>{if(got)this.heard(got);got='';if(this.on&&this.mode==='sr'&&this.rec===r){try{r.start()}catch{}}};
        r.start();this.cb.state('listen');return}catch{srOK=false}}
    this.tap()},
  // iPhone: speaking (TTS) while the mic is open can mute the mic track or put the audio engine
  // into 'interrupted', and speechSynthesis.speaking can stay true after speech ends. So:
  // take a fresh mic each turn, release it after, use our own 'talk' flag, and re-open the mic
  // if it goes silent (all zeros) or muted after the narrator speaks.
  loud(){this.mode='loud';const md=navigator.mediaDevices;
    if(this.no){this.tap();return}
    if(!md?.getUserMedia){this.sr();return}
    const gen=this.gen=(this.gen||0)+1;
    this.drop();
    md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:true}}).then(st=>{
      if(!this.on||this.mode!=='loud'||this.gen!==gen){st.getTracks().forEach(t=>t.stop());return}
      this.stream=st;
      try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}
      const src=ac.createMediaStreamSource(st),an=ac.createAnalyser();an.fftSize=1024;src.connect(an);this.src=src;
      const trk=st.getAudioTracks()[0];
      const buf=new Float32Array(an.fftSize);let loudFor=0,quiet=999,last=performance.now(),floor=.01,cool=0,dead=0,wake=0;
      const loop=t=>{if(!this.on||this.mode!=='loud'||this.gen!==gen)return;const dt=Math.min(100,t-last);last=t;
        const talking=document.body.classList.contains('talk');
        if(ac.state!=='running'){wake-=dt;if(wake<=0){wake=500;try{ac.resume()}catch{}}}
        an.getFloatTimeDomainData(buf);let r=0,pk=0;for(const v of buf){r+=v*v;const a=v<0?-v:v;if(a>pk)pk=a}r=Math.sqrt(r/buf.length);
        // a live mic is never perfectly silent: zeros or a muted/ended track mean the mic was cut off
        if(!talking&&(pk===0||!trk||trk.muted||trk.readyState!=='live'))dead+=dt;else dead=0;
        if(!talking&&r>Math.max(.02,floor*3))this.reopen=0; // real sound came through: the mic works, refill retries
        if(dead>1200&&this.reopen<6){this.reopen++;this.loud();return}
        const th=Math.max(.02,floor*3);
        if(!talking&&r<th)floor=floor*.98+r*.02;
        this.cb.level&&this.cb.level(Math.min(1,r/(th*2)),r>th&&!talking);
        if(talking||cool>0){cool=Math.max(0,cool-dt);loudFor=0;if(talking)cool=500}
        else if(r>th){loudFor+=dt;quiet=0}
        else{quiet+=dt;if(quiet>350&&loudFor>180){this.heard('');cool=600}if(quiet>350)loudFor=0}
        this.raf=requestAnimationFrame(loop)};this.raf=requestAnimationFrame(loop);this.cb.state('listen')})
     .catch(()=>{if(this.on&&this.gen===gen)this.sr()})},
  drop(){cancelAnimationFrame(this.raf);try{this.src&&this.src.disconnect()}catch{}this.src=null;
    try{this.stream&&this.stream.getTracks().forEach(t=>t.stop())}catch{}this.stream=null},
  tap(){this.mode='tap';this.cb.state('tap')},
  heard(t){if(this.on&&this.cb)this.cb.say(t||'')},
  dictIdle(){if(this.on&&this.mode==='dict'){try{claudeDict.start().catch(()=>{})}catch{}}},
  stop(){this.on=false;this.gen=(this.gen||0)+1;try{this.rec&&this.rec.abort()}catch{}this.rec=null;
    this.drop();
    if(this.mode==='dict'){try{claudeDict&&claudeDict.stop().catch(()=>{})}catch{}}this.mode=null}
};

/* ---------- routing ---------- */
let route=store.get('route','home');if(route!=='home'&&!STORIES[route]&&!WORLDS.some(w=>route==='w-'+w.id))route='home';
const app=$('#app');
let runId=0;
function go(r){runId++;tapWait=null;hush();try{ears.stop()}catch{}closeScene();route=r;store.set('route',r);render();window.scrollTo(0,0)}
document.addEventListener('pointerdown',()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}},true);
app.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){tick();go(b.dataset.go)}});
// 이야기 중 집 버튼: 길게(0.9초) 눌러야 나가요. 짧게 누르면 살짝 흔들리기만 해요
function bindHold(){
  const b=$('#hold');if(!b)return;let t=0;
  const up=()=>{clearTimeout(t);t=0;b.classList.remove('pressing')};
  b.addEventListener('pointerdown',e=>{e.preventDefault();up();b.classList.add('pressing');t=setTimeout(()=>{up();tick();go(b.dataset.hold)},900)});
  ['pointerup','pointerleave','pointercancel'].forEach(x=>b.addEventListener(x,()=>{if(t){up();fx(b,'nope',400)}}));
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(b.dataset.hold)}});
}

let bgNow='';
function setBg(k){if(k===bgNow)return;bgNow=k;$('#bg').innerHTML=`<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">${ART.scene(k)}</svg>`}

const G=['g-blue','g-purple','g-orange','g-green','g-pink'];
const worldOf=r=>WORLDS.find(w=>r===w.id||r==='w-'+w.id||w.places.includes(r));
let done=store.get('done',[]);
const isOpen=(w,i)=>cfg.all||i===0||done.includes(w.places[i-1])||done.includes(w.places[i]);
function markDone(r){if(!done.includes(r)){done.push(r);store.set('done',done)}}
let host='bus';
const EMO={dolphin:'🐬',robot:'🤖',alien:'👽',ufo:'🛸',whale:'🐳',crab:'🦀',octopus:'🐙',turtle:'🐢',planet:'🪐'}; // art.js에 그림이 생기기 전 대체
const emo=id=>ART.ids[id]||EMO[id]||'❓';
function hostArt(h=host){return ART.host?.(h)||(h==='bus'?BUS():(ART.pic(h)||`<span class="emo">${emo(h)}</span>`))}
function render(){
  const w=worldOf(route);host=w?w.host:'bus';nar=w?w.id:'ko';
  music.play(route==='home'?'map':STORIES[route]?.music||w?.music||'game');
  document.documentElement.style.setProperty('--accent','var(--'+(w?.id||'ko')+')');
  if(route==='home'){setBg('menu');return menu()}
  if(route.startsWith('w-')){setBg(w.bg);return worldMap(w)}
  play(route);
}
function head(back,hold){
  return `<header class="top">${hold?`<button class="pill hold" id="hold" data-hold="${back}" aria-label="나가기 (길게 누르기)">${ICON.home}<svg class="hring" viewBox="0 0 60 60"><circle cx="30" cy="30" r="27"/></svg></button>`:back?`<button class="pill" data-go="${back}" aria-label="뒤로">${ICON.home}</button>`:`<button class="pill" id="gear" aria-label="부모 설정 (길게 누르기)" style="opacity:.75">${ICON.gear}</button>`}
  <div class="dots" id="dots"></div><div class="pill stars" aria-label="모은 별"><span>⭐</span><span id="starN">${stars}</span></div></header>`
}

/* ---------- 메인 메뉴: 세계 고르기 ---------- */
function menu(){
  app.innerHTML=head(false)+`<main class="worlds">${WORLDS.map(w=>{const n=w.places.filter(r=>done.includes(r)).length;
    return `<button class="world ${w.g}" data-w="${w.id}" aria-label="${w.name}"><span class="wh">${hostArt(w.host)}</span><span class="wl">${ART.title?.(w.id)||w.label}</span>
     <span class="wst">${w.places.map(r=>`<i class="${done.includes(r)?'on':''}"></i>`).join('')}</span></button>`}).join('')}</main>`;
  $('.worlds').onclick=e=>{const b=e.target.closest('.world');if(!b)return;tick();go('w-'+b.dataset.w)};
  say([['ko','어느 나라로 갈까?'],['ko','빵빵 마을, 영어 바다, 숫자 우주!']]);
  bindGear();
}

/* ---------- 세계 지도 ---------- */
function worldMap(w){
  const P=w.places,cur=P.findIndex((r,i)=>isOpen(w,i)&&!done.includes(r));
  app.innerHTML=head('home')+`<main class="map">
   <ol class="trail">${P.map((r,i)=>{const o=isOpen(w,i),d=done.includes(r);
     return `<li class="${i%2?'r':'l'}"><button class="node ${o?G[i%G.length]:'lock'} ${i===cur?'cur':''}" data-place="${i}" aria-label="${STORIES[r].name||r}">
       <span class="dot">${actorArt(STORIES[r].ic||'star')}${o?'':`<b class="lk">${ART.pic('lock')||'🔒'}</b>`}${d?`<b class="ok">${ART.pic('star')||'⭐'}</b>`:''}</span>
       </button>${i===cur?`<span class="here">${hostArt()}</span>`:''}</li>`}).join('')}</ol>
  </main>`;
  $('.trail').onclick=e=>{const b=e.target.closest('.node');if(!b)return;const i=+b.dataset.place;
    if(isOpen(w,i)){tick();go(P[i])}else{b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad');boop();speak(TX('앞에 있는 곳을 먼저 가봐요!','Let\'s go to the shiny place first!'))}};
  document.querySelector('.node.cur')?.scrollIntoView({block:'center'});
  speak(cur<0?w.hello:w.go||w.hello);
}

/* =====================================================================
   이야기 엔진 — 그림책처럼 장면이 흘러가고, 중간중간 아이가 눌러서/말해서 참여
   ===================================================================== */
const STOP=Symbol('stop');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let cur=null,tapWait=null;
const chk=()=>{if(!cur||cur.my!==runId)throw STOP};
const NUMEN=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const nm=(id,lang)=>/^n\d+$/.test(id)?(lang==='en'?NUMEN:NAT)[+id.slice(1)]:(WORDS[id]||[id,id])[lang==='en'?1:0];
const an=w=>/^[aeiou]/.test(w)?'an':'a';
const actorEl=k=>$(`#stage .actor[data-k="${k}"]`);
function actorArt(id){return id==='host'?hostArt():id==='bus'&&host==='bus'?BUS():/^n\d+$/.test(id)?`<span class="digit"><b>${id.slice(1)}</b><span class="pips">${'<i></i>'.repeat(+id.slice(1))}</span></span>`:(ART.pic(id)||`<span class="emo">${emo(id)}</span>`)}
function fx(el,name,ms=900){if(!el)return;el.classList.remove(name);void el.offsetWidth;el.classList.add(name);setTimeout(()=>el.classList.remove(name),ms)}

function place(list,{add=false}={}){
  const L=$('#stage'),keep=new Set();
  list.forEach(a=>{const k=a.k||a.id;keep.add(k);let el=actorEl(k);
    if(!el){el=document.createElement('button');el.className='actor';el.dataset.k=k;el.innerHTML='<span class="mv"><span class="fl"></span></span>';
      const c='in-'+(a.in||'pop');el.classList.add(c);el.addEventListener('animationend',()=>el.classList.remove(c),{once:true});L.appendChild(el)}
    if(el.dataset.id!==a.id){el.dataset.id=a.id;el.querySelector('.fl').innerHTML=actorArt(a.id)}
    el.setAttribute('aria-label',a.id==='host'?(worldOf(route)?.hostName||'빵빵이'):nm(a.id,'ko'));
    el.style.left=a.x+'%';el.style.top=a.y+'%';el.style.setProperty('--s',a.s||28);
    el.classList.toggle('flip',!!a.flip);
  });
  if(!add)L.querySelectorAll('.actor').forEach(el=>{if(!keep.has(el.dataset.k)){el.dataset.k='_';el.classList.add('out');setTimeout(()=>el.remove(),600)}});
}
// 기다림: 아이가 8초 동안 아무것도 안 누르면 방금 한 안내를 다시 말해요 (세 번까지). 누를 때마다 poke()로 다시 8초
function idle(){let t=0,n=0,dead=false;const my=runId;
  const arm=()=>{clearTimeout(t);if(dead)return;t=setTimeout(async()=>{if(dead||my!==runId)return;
      if(document.body.classList.contains('talk')){arm();return}
      if(n>=3)return;n++;if(cur&&cur.last)await say(cur.last);if(!dead&&my===runId)arm()},8000)};
  arm();return {poke:arm,stop(){dead=true;clearTimeout(t)}}}
function line(st){const parts=typeof st==='string'?[[NL(),st]]:typeof st[0]==='string'?[st]:st; /* ['en','문장'] 한 쌍도 받아요 */cur.last=parts;return say(parts).then(chk)}

function play(id){
  const S=STORIES[id],my=++runId;
  app.innerHTML=head('w-'+worldOf(id).id,true)+`<div class="stage" id="stage"></div><div class="tray" id="tray"></div>
   <div class="earbox" id="earbox"><div class="ear" id="ear">${hostArt()}</div><div class="meter"><i id="lvl"></i></div></div>
`;
  $('#dots').insertAdjacentHTML('afterend',`<button class="pill rep" id="rep" aria-label="다시 듣기">${ICON.spk}</button>`);
  $('#dots').innerHTML=S.pages.map(()=>'<i></i>').join('');
  cur={id,S,my,last:null};tapWait=null;bindHold();
  $('#rep').onclick=()=>{if(cur.last)say(cur.last)};
  $('#stage').onclick=e=>{if(tapWait)tapWait(e.target.closest('.actor'))};
  const at=store.get('pos',{})[id]|0;
  page(at>0&&at<S.pages.length?at:0);
}
function savePos(id,i){const p=store.get('pos',{});if(i)p[id]=i;else delete p[id];store.set('pos',p)}
async function page(i){
  const S=cur.S,P=S.pages[i];
  try{
    document.querySelectorAll('#dots i').forEach((d,n)=>d.classList.toggle('on',n<=i));savePos(cur.id,i);
    setBg(P.bg||S.bg);
    const T=$('#tray');T.onclick=null;T.className='tray';T.innerHTML='';
    place(P.a||[]);
    await wait(650);chk();
    let played=false;
    for(const st of P.s){
      chk();
      if(typeof st==='string'||Array.isArray(st)){await line(st);continue}
      if(['tap','pick','talk','count'].includes(st.t))played=true;
      await STEP[st.t](st,S);
    }
    chk();
    if(P.next||!played)await turnArrow();else await wait(800);
    chk();
    if(i+1<S.pages.length)page(i+1);else finish();
  }catch(e){if(e!==STOP)console.error(e)}
}
function turnArrow(){
  const T=$('#tray');T.className='tray show';T.innerHTML=`<button class="turn" aria-label="다음 장">${ICON.next}</button>`;
  return new Promise(res=>{T.onclick=e=>{if(!e.target.closest('.turn'))return;T.onclick=null;tick();T.className='tray';res()}});
}
function finish(){
  const {id,S}=cur;party();ding();addStar(3);markDone(id);savePos(id,0);
  scene(S.end,[[ICON.again,'b-nav','처음부터',()=>{closeScene();play(id)}],[ICON.home,'c-ok','지도로',()=>{closeScene();go('w-'+worldOf(id).id)}]]);
  speak(S.end);
}

const STEP={
  // 반짝이는 그림을 눌러요 (가림막이면 누가 나와요)
  async tap(st){
    const el=actorEl(st.k);if(!el)return;
    el.classList.add('glow');const W=idle();
    await new Promise(res=>{tapWait=t=>{if(t!==el){W.poke();return}tapWait=null;res()}});
    W.stop();chk();el.classList.remove('glow');tick();
    if(st.reveal){el.dataset.id=st.reveal;el.querySelector('.fl').innerHTML=actorArt(st.reveal);el.setAttribute('aria-label',nm(st.reveal,'ko'));
      el.style.setProperty('--s',Math.max(+el.style.getPropertyValue('--s')||0,30));fx(el,'popin')}
    else fx(el,'jump');
    ding();
    if(st.line)await line(st.line);
  },
  // 아래 그림 중 맞는 걸 골라요
  async pick(st){
    const lang=st.lang||NL(),T=$('#tray');
    T.innerHTML=shuffle(st.opts).map(id=>`<button class="card" data-id="${id}" aria-label="${nm(id,lang)}">${actorArt(id)}</button>`).join('');
    T.className='tray show';const W=idle();let miss=0;
    await new Promise(res=>{T.onclick=e=>{const b=e.target.closest('.card');if(!b)return;const id=b.dataset.id;W.poke();
      if(id===st.ans){W.stop();T.onclick=null;T.querySelector('.card.glow')?.classList.remove('glow');b.classList.add('good');T.classList.add('chosen');setTimeout(()=>T.querySelectorAll('.card:not(.good)').forEach(c=>c.remove()),420);ding();addStar();res()}
      else{b.classList.remove('bad');void b.offsetWidth;b.classList.add('bad');boop();const w=nm(id,lang);
        if(++miss>=2)T.querySelector(`.card[data-id="${st.ans}"]`)?.classList.add('glow'); // 두 번 틀리면 정답 카드가 반짝여요
        speak(lang==='en'?`That's ${an(w)} ${w}. Try again!`:`${w}${batchim(w)?'이에요':'예요'}. 다시 찾아볼까?`,lang)}}});
    chk();
    await line(lang==='en'?[['en',`Yes! ${nm(st.ans,'en')}!`]]:`딩동댕! ${nm(st.ans,'ko')}!`);
  },
  // 따라 말하기: 빵빵이가 "따라 말해봐!" 하고 바로 들어요 (times번, 7~8초 조용하면 넘어가요)
  async talk(st){
    const lang=st.lang||NL(),times=st.times||1,el=st.k?actorEl(st.k):null;
    await line([[NL(),times>1?TX('크게 세 번!','Say it three times!'):TX('따라 말해봐!','Say it with me!')],[lang,st.w]]);
    const box=$('#earbox'),ear=$('#ear'),T=$('#tray');
    box.classList.add('show');ear.classList.add('live');
    const ok=await new Promise(res=>{
      let n=0,t=0,over=false;
      const end=v=>{if(over)return;over=true;clearTimeout(t);ears.stop();tapWait=null;if(T.onclick===tapT)T.onclick=null;
        box.classList.remove('show','glow');box.onclick=null;ear.classList.remove('live');el?.classList.remove('glow');res(v)};
      const arm=()=>{clearTimeout(t);if(ears.mode!=='tap')t=setTimeout(()=>end(n>0),8000)};
      const hit=()=>{if(over||cur?.my!==runId)return end(false);n++;
        if(st.fx==='boost')boost(el,n);else{tick();fx(el||T.querySelector('.good'),'jump')}
        if(n>=times)return end(true);
        speak(n===1?TX('하나! 또 말해봐!','One! Say it again!'):TX('둘! 한 번 더!','Two! One more time!'));arm()};
      const tapT=()=>{if(ears.mode==='tap')hit()};
      tapWait=tapT;T.onclick=tapT;box.onclick=tapT;
      ears.start(lang,{say:hit,
        state:m=>{if(m==='tap'){clearTimeout(t);(el||T.querySelector('.good')||box).classList.add('glow')}},
        level:(v,on)=>{const l=$('#lvl');if(l){l.style.width=Math.round(v*100)+'%';l.classList.toggle('on',on)}}});
      arm();
    });
    chk();
    if(ok){ding();party();addStar();
      await line(st.fx==='boost'?[[NL(),TX('셋, 둘, 하나','Three, two, one!')],['en','Blast off!']]:lang==='en'?[['en','Great job!']]:pick(['잘했어!','최고야!','멋지다!']))}
    else await line(TX('괜찮아, 다음에 또 해보자!','That\'s okay! Let\'s try again later!'));
  },
  // 하나씩 눌러서 세고, 몇 개인지 말해요
  async count(st){
    const n=typeof st.n==='object'?(st.n[cfg.max]||st.n[5]):st.n;
    const cols=n<=3?n:n<=6?3:4,rows=Math.ceil(n/cols),sz=Math.min(26,76/cols);
    place(Array.from({length:n},(_,i)=>{const r=Math.floor(i/cols),c=i%cols,inRow=Math.min(cols,n-r*cols);
      return {id:st.id,k:'n'+i,x:50+(c-(inRow-1)/2)*(84/cols),y:(st.row||44)+(r-(rows-1)/2)*sz*.9,s:sz,in:'drop'}}),{add:true});
    await wait(500);chk();
    const items=[...document.querySelectorAll('#stage .actor[data-k^="n"]')];items.forEach(e=>e.classList.add('glow'));
    let c=0,last=Promise.resolve();const W=idle();
    await new Promise(res=>{tapWait=el=>{W.poke();if(!el||!items.includes(el)||el.classList.contains('done'))return;
      c++;el.classList.remove('glow');el.classList.add('done');el.insertAdjacentHTML('beforeend',`<b class="num">${c}</b>`);tick();fx(el,'jump');
      last=speak(NAT[c]);if(c===n){W.stop();tapWait=null;res()}}});
    await last;chk();await wait(300);
    await line(`모두 ${NATC[n]} ${st.unit}!`);
    await STEP.talk({w:`${NATC[n]} ${st.unit}`});
  },
  async act(st){
    const els=st.k==='*'?[...document.querySelectorAll('#stage .actor')]:[actorEl(st.k)];
    if(st.fx==='launch')return launch(els[0]);
    if(st.fx==='wave')tone([880,1175],.1,'triangle');
    els.forEach((e,i)=>setTimeout(()=>fx(e,st.fx),i*120));await wait(700);chk();
  },
  async move(st){place(st.a);await wait(800);chk()}
};
function boost(el,n){if(!el)return;tone([392+n*130],.18,'sawtooth');
  el.classList.add('shake');el.style.top=(parseFloat(el.style.top)-3)+'%';
  let f=el.querySelector('.flm');if(!f){f=document.createElement('span');f.className='flm';el.appendChild(f)}const svg=ART.flame&&ART.flame(n);if(svg){f.innerHTML=svg;f.classList.add('svg')}else f.textContent='🔥'.repeat(n)}
async function launch(el){if(!el)return;
  tone([262,330,392,523,659],.15,'triangle');el.classList.add('launch');el.style.top='-45%';
  await wait(1900);chk();el.classList.remove('launch','shake');el.querySelector('.flm')?.remove()}

/* ---------- 장면 끝 카드 ---------- */
let ovLock=false;
function scene(text,btns){
  ovLock=true;$('#ov').classList.add('show');
  $('#sheet').innerHTML=`<div class="sc">⭐ ⭐ ⭐</div><div class="hostbig">${hostArt()}</div><div class="row">${btns.map((b,i)=>`<button class="big ${b[1]}" data-b="${i}" aria-label="${b[2]}">${b[0]}</button>`).join('')}</div>`;
  $('#sheet').onclick=e=>{const x=e.target.closest('[data-b]');if(x){tick();btns[+x.dataset.b][3]()}};
}
function closeScene(){ovLock=false;$('#ov').classList.remove('show');$('#sheet').onclick=null}

/* ---------- parent settings (long press the gear) ---------- */
function bindGear(){
  const g=$('#gear');let t;
  const down=()=>{t=setTimeout(openSettings,900)},up=()=>clearTimeout(t);
  g.addEventListener('pointerdown',down);['pointerup','pointerleave','pointercancel'].forEach(x=>g.addEventListener(x,up));
  g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openSettings()}});
}
function openSettings(){
  $('#ov').classList.add('show');
  const seg=(key,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button data-k="${key}" data-v="${v}" class="${String(cfg[key])===String(v)?'on':''}">${l}</button>`).join('')}</div>`;
  $('#sheet').innerHTML=`<div class="w">부모 설정</div><div class="set">
   <h3>읽어주는 속도</h3>${seg('rate',[['slow','느리게'],['normal','보통']])}
   <h3>숫자 세기 범위</h3>${seg('max',[[5,'1~5'],[10,'1~10']])}
   <h3>지도</h3>${seg('all',[[false,'차례대로 열기'],[true,'모두 열기']])}
   <h3>배경음악</h3>${seg('bgm',[[true,'켜기'],[false,'끄기']])}
   <h3>효과음</h3>${seg('sfx',[[true,'켜기'],[false,'끄기']])}
   <h3>모은 별</h3><div class="seg"><button id="reset">별 0개로 다시 시작</button></div>
   <p class="note">따라 말하기: 말할 차례가 되면 빵빵이가 바로 들어요. 마이크를 쓸 수 없으면 반짝이는 그림을 누르면 돼요.</p>
   <button class="big c-ok" id="sclose" style="max-width:none">닫기</button></div>`;
  $('#sheet').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;let v=b.dataset.v;v=v==='true'?true:v==='false'?false:isNaN(+v)?v:+v;cfg[b.dataset.k]=v;store.set('cfg',cfg);if(b.dataset.k==='bgm'){music.stop();if(v)render()}openSettings()};
  $('#reset').onclick=()=>{stars=0;store.set('stars',0);const el=$('#starN');if(el)el.textContent=0};
  $('#sclose').onclick=()=>{$('#ov').classList.remove('show');$('#sheet').onclick=null;if(!STORIES[route])render()};
}

/* ---------- keep screen across page updates ---------- */
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({route}));
/* ---------- 시작 화면 ----------
   아이폰은 화면을 한 번 누르기 전엔 소리를 막아요. 그래서 열 때마다 부모가 누르는 큰 "시작" 버튼을 두고,
   그 한 번의 누름으로 소리를 깨우고 마이크 허락도 미리 받아요 (이야기 중간에 허락창이 뜨지 않게). */
function startScreen(then){
  const el=document.createElement('div');el.id='start';
  el.innerHTML=`<div class="st-in"><div class="st-host">${hostArt('bus')}</div>
    <button class="st-go" id="stGo">시작</button><p>부모님이 눌러 주세요<br>소리를 켜고 마이크를 허락해요</p></div>`;
  document.body.appendChild(el);
  const b=el.querySelector('#stGo');
  b.onclick=async()=>{if(el.classList.contains('wait'))return;el.classList.add('wait');tick();
    // 누른 그 순간에 소리 엔진과 읽어주기를 깨워요
    try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();const sb=ac.createBufferSource();sb.buffer=ac.createBuffer(1,1,22050);sb.connect(ac.destination);sb.start()}catch{}
    try{if(SS){const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)}}catch{}
    await askMic();
    el.remove();then()};
}
async function askMic(){const md=navigator.mediaDevices;if(!md?.getUserMedia)return;
  try{const st=await md.getUserMedia({audio:true});st.getTracks().forEach(t=>t.stop())}
  catch(e){if(/NotAllowed|Security/.test(e?.name||''))ears.no=true}} // 허락 안 하면 따라 말하기는 그림 누르기로
const start=d=>{if(d&&d.route){route=d.route;render();return} // 코드만 새로 고친 경우엔 그대로
  if(STORIES[route])route='w-'+worldOf(route).id; // 다시 열면 지도부터 (이야기 자리는 기억해 둬요)
  setBg(route==='home'?'menu':worldOf(route).bg);startScreen(render)};
hot?.ready?hot.ready(start):start(hot?.data??{});
}
