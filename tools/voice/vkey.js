// app.js의 vkey()와 같은 규칙: 음성 파일 이름 = 나레이터-언어-해시 (나레이터 = 세계 id: ko, en, num)
module.exports=(nar,lang,text)=>{let h=0x811c9dc5;const s=nar+'|'+lang+'|'+text;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return nar+'-'+lang+'-'+h.toString(16).padStart(8,'0')};
