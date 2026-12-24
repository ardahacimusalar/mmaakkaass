// node tests/unit/fiesta.test.mjs — Ford Fiesta (lacivert, 55 BR 744): garaj sırası, dükkân, kurallar, model, ses ve sürüş
import fs from 'node:fs';import assert from 'node:assert/strict';
import M from '../phys/harness.mjs';
const {PS,newCar,stepCar}=M;
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const rules=fs.readFileSync(new URL('../../firestore.rules',import.meta.url),'utf8');
let n=0;const ok=(name,f)=>{f();n++;console.log('PASS',name)};
const rank=id=>{const p=PS.find(p=>p.id===id);return p.rank??p.hp};
const fi=PS.find(p=>p.id==='fiesta');
ok('Fiesta PS içinde, son sırada (PDEF ile aynı yerde)',()=>{assert.ok(fi);assert.equal(PS.indexOf(fi),PS.length-1);assert.equal(fi.drv,'F');assert.equal(fi.cyl,4)});
ok('dizel: 5000 devirde kesici, gösterge kırmızısı 5000, v4.27: 3000 devirden Fiorino patlatması (fpop)',()=>{assert.equal(fi.dsl,1);assert.equal(fi.rpmMax,5000);assert.ok(fi.rpmUp<5000);assert.equal(fi.fpop,3000);assert.ok(!fi.pb,'Fiesta artık pb üretecini kullanmıyor');assert.ok(PS.filter(p=>p.fpop).length===1,'fpop yalnız Fiesta')});
ok('garajda 106\'nın hemen altında (FE1 ile 106 arasında, arada başka araç yok)',()=>{const r=rank('fiesta');assert.ok(rank('fe1')<r&&r<rank('p106'));assert.ok(!PS.some(p=>p.id!=='fiesta'&&rank(p.id)>r&&rank(p.id)<rank('p106')))});
ok('dükkânda ve kurallarda satılık',()=>{assert.match(html,/SHOP=\[[^\]]*'fiesta'/);assert.match(rules,/shopCars\(\)[^\n]*'fiesta'/)});
ok('model: lacivert, plaka 55 BR 744, son oyuncu modeli',()=>{const l=html.split('\n').filter(l=>/style:'fiesta'/.test(l)&&/player:1/.test(l));assert.equal(l.length,1);assert.match(l[0],/plate:'55 BR 744'/);assert.match(l[0],/col:'#141c36'/)});
ok('ses, modifiye ve direksiyon satırı var',()=>{assert.match(html,/\bfiesta:\{h:\{4:1/);assert.match(html,/fiesta:\{e:1,t:0\.8\}/)});
const run=T=>{const c=newCar(PS.indexOf(fi));Object.assign(c.in,{thr:1,brk:0,steerN:0,assist:true,tcs:true,esp:true,arc:true,sg:1});const h=1/240;let t=0,t100=0;while(t<T){stepCar(c,h);t+=h;const k=Math.hypot(c.vx,c.vy)*3.6;if(!t100&&k>=100)t100=t}return{t100,kmh:Math.hypot(c.vx,c.vy)*3.6}};
ok('0-100: 106\'dan yavaş, FE1\'den hızlı',()=>{const r=run(6),p=PS.findIndex(x=>x.id==='p106');assert.ok(r.t100>2.7&&r.t100<3.4,'t100 '+r.t100.toFixed(2))});
ok('son hız 340–353 km/sa (v4.24: stok 106 ~355 altında)',()=>{const r=run(70);assert.ok(r.kmh>340&&r.kmh<353,r.kmh.toFixed(0))});
console.log(n+' test geçti');
