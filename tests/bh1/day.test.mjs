import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const sm=s.match(/const smooth=.*?;\n/)[0],cl=s.match(/const clamp=.*?;\n/)[0],dp=s.match(/function dayParams\(t\)\{.*?\n/)[0];const al=s.match(/function applyLight\(\)\{\n(.*?\n.*?)\n/)[1];
const f=new Function(`${cl}${sm}const CYC=600;${dp};let NIGHT=0,DUSK=0,lastPhase='day',clockT=0,state='menu';const notes=[];const notify=t=>notes.push(t);
function ap(){${al}}
// menüde gece/sabah geçişi: bildirim yok
for(clockT=0;clockT<600;clockT+=1)ap();const menuNotes=notes.length;
// koşuda: bildirim var
state='run';for(clockT=0;clockT<600;clockT+=1)ap();const runNotes=notes.length-menuNotes;
// önceki koşu gece bitti, yeni koşu clockT=0
NIGHT=1;clockT=0;{const d=dayParams(clockT);NIGHT=d.n;lastPhase=d.phase}
return [menuNotes,runNotes,NIGHT]`);
const [m,r,n]=f();const ok=m===0&&r===2&&n===0;console.log(ok?'PASS':'FAIL','menü bildirimi',m,'koşu bildirimi',r,'başlangıç NIGHT',n);process.exit(ok?0:1)
