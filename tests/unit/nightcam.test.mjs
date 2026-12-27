// v4.73: frende yola vuran kırmızı, mercek parlaması ve kamera hissi. Yalnız görüntü: fizik, kontrol ve trafik değişmez; telefonda ve Orta/Retro'da ışık efektleri kapalı.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const src=fs.readFileSync(fileURLToPath(new URL('../../index.html',import.meta.url)),'utf8').replace(/\r\n/g,'\n');let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const lf=src.slice(src.indexOf('const LFXQ='),src.indexOf('\n',src.indexOf('const LFXQ=')));
const Q=Function('isTouch','PF','cfg',lf+';return LFXQ')
for(const[t,e,p,v,n]of[[false,{},3,1,'Ultra masaüstü tam'],[false,{},0,0.6,'Yüksek masaüstü yarım'],[false,{},1,0,'Orta kapalı'],[false,{},2,0,'Retro kapalı'],[true,{},3,0,'telefonda kapalı'],[false,{eco:1},3,0,'tasarrufta kapalı']])ok(Q(t,e,{pix:p})()===v,n);
const cam=src.slice(src.indexOf('// v4.73 kamera hissi'),src.indexOf(" if(state==='crash'&&crashT<0.6)"));
ok(cam.length>100&&/if\(cfg\.shk&&state==='run'/.test(cam),'kamera hissi ayara bağlı ve yalnız sürüşte');
ok(!/\bc\.\w+\s*=[^=]|\bcar\.\w+\s*=[^=]|Math\.random|keys\.|\.in\./.test(cam),'kamera hissi fiziğe, kontrole ve rastgele sıraya dokunmaz');
ok(/sh=cfg\.shk&&spd>30\?/.test(src),'iç kameradaki eski titreme de ayarla kapanır');
ok(src.includes('id="shk"')&&/shk:true/.test(src)&&src.includes("cfg.shk=e.target.checked"),'Ayarlar\'da Kamera sarsıntısı kutusu, varsayılan açık');
const fl=src.slice(src.indexOf('function lensFlare('),src.indexOf('\n',src.indexOf('hx.restore()}',src.indexOf('function lensFlare('))));
ok(/cm===2/.test(fl)&&/'rain'/.test(fl)&&/NIGHT>0\.4/.test(fl),'mercek parlaması iç kamerada, yağmurda ve gece yok');
ok(/qAdd\(brkQ,/.test(src)&&/brkMat\.opacity=LFXQ\(\)\*NIGHT/.test(src),'fren kırmızısı yalnız gece ve kaliteye göre');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
