// v4.67: ışık eğrisi ve göz alışması. Eğri koyu ve orta tonu değiştirmez, hiçbir yerde ters dönmez, rengi korur; telefon eski eğride kalır; olağan sahnede pozlama 1'e yakın.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const src=fs.readFileSync(fileURLToPath(new URL('../../index.html',import.meta.url)),'utf8').replace(/\r\n/g,'\n');let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const i=src.indexOf('vec3 film(vec3 c){'),body=src.slice(i,src.indexOf('\nvec3 gradeColor',i)),mats=[...body.matchAll(/mat3\(([^)]*)\)/g)].map(m=>m[1].split(',').map(Number));
ok(i>0&&mats.length===2&&mats.every(m=>m.length===9),'eğri ve iki renk matrisi yerinde');
const gain=+/\(c\*([\d.]+)\)/.exec(body)[1],lift=+/\*v\*([\d.]+),0\.,1\.\)/.exec(body)[1],keep=+/\/m,v,([\d.]+)\)/.exec(body)[1];
const mul=(m,v)=>[0,1,2].map(k=>m[k]*v[0]+m[3+k]*v[1]+m[6+k]*v[2]),cl=x=>Math.min(1,Math.max(0,x));
const film=c=>{const m=Math.max(...c);if(m<.3)return c;let v=mul(mats[0],c.map(x=>x*gain)).map(x=>(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081));v=mul(mats[1],v).map(x=>cl(x*lift));const M=Math.max(...v);v=v.map((x,k)=>c[k]*M/m*(1-keep)+x*keep);const t=cl((m-.3)/.7),s=t*t*(3-2*t);return c.map((x,k)=>x+(v[k]-x)*s)};
{let p=-1,turn=0,mid=0;for(let x=0;x<8;x+=.004){const y=film([x,x,x])[1];if(y<p-1e-6)turn++;p=y;if(x<=.5)mid=Math.max(mid,Math.abs(y-x))}ok(!turn,'parlaklık arttıkça sonuç hiç azalmaz');ok(mid<.03,`koyu ve orta tonlar aynı (en çok fark ${mid.toFixed(3)})`)}
{const y=[1,2,4].map(x=>film([x,x,x])[1]);ok(y[0]<.92&&y[1]-y[0]>.05&&y[2]<=1,`1, 2 ve 4 kat ışık ayrı görünür: ${y.map(v=>v.toFixed(2)).join(' / ')}`)}
{const hue=c=>Math.atan2(Math.sqrt(3)*(c[1]-c[2]),2*c[0]-c[1]-c[2])*57.2958;let w=0;for(const c of[[.58,.01,.01],[.89,.47,.01],[.02,.12,.52],[.8,.13,.02],[1,.05,.03],[.35,.6,1]]){let d=Math.abs(hue(c)-hue(film(c)));if(d>180)d=360-d;w=Math.max(w,d)}ok(w<6,`araba ve gök renklerinde ton kayması en çok ${w.toFixed(1)} derece`)}
{const a=src.indexOf('function aeRef('),f=Function(src.slice(a,src.indexOf('\n',a))+';return aeRef')();const seen=[[0,0,'clr','oto',.187],[0,0,'rain','oto',.114],[0,0,'fog','oto',.246],[0,0,'clr','col',.274],[0,0,'clr','kar',.0686],[1,0,'clr','oto',.0099],[1,0,'rain','oto',.0094]];
 const e=seen.map(([n,d,w,m,v])=>Math.min(1.3,Math.max(.8,(f(n,d,w,m)/v)**.38)));ok(e.every(x=>x>.92&&x<1.1),'ölçülen olağan sahnelerde pozlama 1 civarı: '+e.map(x=>x.toFixed(2)).join(' '))}
ok(/\$\{HF\?'vec3 c=film/.test(src)&&/:'vec3 c=max\(rgb,0\.\)\*look\.x;'\}/.test(src),'telefonda eski eğri');
ok((src.match(/texture2D\(tE,/g)||[]).length===1&&(src.match(/c=film\(/g)||[]).length===1&&!/toneMapping=THREE\./.test(src),'ışık eğrisi tek kez uygulanır');
ok(src.includes('autoExp(ult.rt)')&&src.includes('autoExp(post.rt)')&&!/function autoExp[^\n]*(?:\n[^\n]*){4}readRenderTargetPixels/.test(src),'pozlama ekran kartında kalır');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
