// Google Cloud Text-to-Speech(Chirp 3 HD)로 voice/ 음성 파일을 만들어요.
// 사용: GOOGLE_TTS_API_KEY=... node tools/voice/make-google.js [--force] [--only=ko,en,num]
// 이미 있는 파일은 건너뛰어요. 문장 목록은 phrases.js가 만들어요.
// 나레이터 목소리는 아래 VOICE에서 바꿔요 (바꾼 뒤엔 --force --only=그 세계).
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const KEY=process.env.GOOGLE_TTS_API_KEY;if(!KEY){console.error('GOOGLE_TTS_API_KEY 필요');process.exit(1)}
const VOICE={ // 세계별 나레이터
  ko: {ko:'ko-KR-Chirp3-HD-Leda',   rate:0.95},  // 빵빵 마을: 빵빵이 (밝고 다정한 목소리)
  en: {en:'en-US-Chirp3-HD-Zephyr', rate:0.85},  // 영어 바다: 돌돌이 (또렷한 영어 목소리, 천천히)
  num:{ko:'ko-KR-Chirp3-HD-Puck',   rate:1.0},   // 숫자 우주: 로봇 삐삐 (통통 튀는 목소리)
};
const fallback={ko:'ko-KR-Chirp3-HD-Leda',en:'en-US-Chirp3-HD-Zephyr'};
const dir=path.join(__dirname,'..','..','voice');fs.mkdirSync(dir,{recursive:true});
const list=JSON.parse(execFileSync('node',[path.join(__dirname,'phrases.js')],{encoding:'utf8'}));
const force=process.argv.includes('--force');
const only=(process.argv.find(a=>a.startsWith('--only='))||'').slice(7).split(',').filter(Boolean);
(async()=>{let made=0;
  for(const {nar,lang,text,key} of list){if(only.length&&!only.includes(nar))continue;
    const f=path.join(dir,key+'.mp3');if(!force&&fs.existsSync(f))continue;
    const v=VOICE[nar]||{};const name=v[lang]||fallback[lang];
    const r=await fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key='+KEY,{method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({input:{text},voice:{languageCode:name.slice(0,5),name},audioConfig:{audioEncoding:'MP3',speakingRate:v.rate||1}})});
    const j=await r.json();if(!r.ok){console.error(text,JSON.stringify(j.error||j));process.exit(1)}
    fs.writeFileSync(f,Buffer.from(j.audioContent,'base64'));made++;process.stderr.write('.')}
  const keys=fs.readdirSync(dir).filter(n=>n.endsWith('.mp3')).map(n=>n.slice(0,-4)).sort();
  fs.writeFileSync(path.join(dir,'index.json'),JSON.stringify({ext:'mp3',keys})+'\n');
  console.error(`\n새로 ${made}개, 모두 ${keys.length}개`)})();
