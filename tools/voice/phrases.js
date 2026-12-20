// 사이트가 말하는 모든 문장 목록을 만들어요 (voice/ 음성 파일을 미리 만들 때 사용).
// 사용: node tools/voice/phrases.js > phrases.json   → [{nar, lang, text, key}]
// app.js의 speak()/say() 문장 규칙을 그대로 따라 만들어요. app.js 문장을 바꾸면 여기도 맞춰 주세요.
// 빠진 문장이 있어도 사이트는 그 문장만 기기 음성으로 읽어요.
const fs=require('fs'),vm=require('vm'),path=require('path');
const vkey=require('./vkey');
const root=path.join(__dirname,'..','..');
const win={};vm.runInNewContext(fs.readFileSync(path.join(root,'stories.js'),'utf8'),{window:win});
const {WORDS,WORLDS,STORIES}=win;
const NAT=["","하나","둘","셋","넷","다섯","여섯","일곱","여덟","아홉","열"];
const NATC=["","한","두","세","네","다섯","여섯","일곱","여덟","아홉","열"];
const NUMEN=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const nm=(id,lang)=>/^n\d+$/.test(id)?(lang==='en'?NUMEN:NAT)[+id.slice(1)]:(WORDS[id]||[id,id])[lang==='en'?1:0];
const an=w=>/^[aeiou]/.test(w)?'an':'a';
const batchim=w=>{const c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172&&c%28!==0};
const out=new Map();let nar='ko';
const NL=()=>nar==='en'?'en':'ko', TX=(ko,en)=>nar==='en'?en:ko;
const add=(lang,text)=>{if(text&&typeof text==='string'){const key=vkey(nar,lang,text);out.set(key,{nar,lang,text,key})}};
const addLine=st=>{if(typeof st==='string')add(NL(),st);else if(Array.isArray(st))(typeof st[0]==='string'?[st]:st).forEach(([l,t])=>add(l,t))};
// 첫 화면(세계 고르기)은 빵빵이(ko)
nar='ko';addLine([['ko','어느 나라로 갈까?'],['ko','빵빵 마을, 영어 바다, 숫자 우주!']]);
for(const w of WORLDS){nar=w.id;
  add(NL(),w.hello);add(NL(),w.go||w.hello);
  add(NL(),TX('앞에 있는 곳을 먼저 가봐요!','Let\'s go to the shiny place first!'));
  add(NL(),TX('크게 세 번!','Say it three times!'));add(NL(),TX('따라 말해봐!','Say it with me!'));
  add(NL(),TX('하나! 또 말해봐!','One! Say it again!'));add(NL(),TX('둘! 한 번 더!','Two! One more time!'));
  add(NL(),TX('괜찮아, 다음에 또 해보자!','That\'s okay! Let\'s try again later!'));
  for(const r of w.places){const S=STORIES[r];if(!S)continue;
    add(NL(),S.end);
    for(const pg of S.pages||[])for(const st of pg.s||[]){
      if(typeof st==='string'||Array.isArray(st)){addLine(st);continue}
      if(st.line)addLine(st.line);
      if(st.t==='pick'){const lang=st.lang||NL();
        for(const id of st.opts){const w=nm(id,lang);if(id!==st.ans)add(lang,lang==='en'?`That's ${an(w)} ${w}. Try again!`:`${w}${batchim(w)?'이에요':'예요'}. 다시 찾아볼까?`)}
        lang==='en'?add('en',`Yes! ${nm(st.ans,'en')}!`):add('ko',`딩동댕! ${nm(st.ans,'ko')}!`)}
      if(st.t==='talk'){const lang=st.lang||NL();add(lang,st.w);
        if(st.fx==='boost'){add(NL(),TX('셋, 둘, 하나','Three, two, one!'));add('en','Blast off!')}
        else if(lang==='en')add('en','Great job!');else ['잘했어!','최고야!','멋지다!'].forEach(t=>add('ko',t))}
      if(st.t==='count'){const ns=typeof st.n==='object'?Object.values(st.n):[st.n];
        for(const n of ns){NAT.slice(1,n+1).forEach(t=>add('ko',t));add('ko',`모두 ${NATC[n]} ${st.unit}!`);add('ko',`${NATC[n]} ${st.unit}`);
          ['잘했어!','최고야!','멋지다!'].forEach(t=>add('ko',t))}}
    }}
}
const list=[...out.values()];
process.stdout.write(JSON.stringify(list,null,1)+'\n');
const by={};for(const p of list)by[p.nar]=(by[p.nar]||0)+p.text.length;
console.error(list.length+' phrases, chars by narrator: '+JSON.stringify(by));
