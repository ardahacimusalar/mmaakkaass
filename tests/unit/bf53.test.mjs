// BF-53 (v4.33): yolcu koltuğunda sürücünün arabası sürücünün kurduğu gibi: odadaki herkesin gördüğü renk, sürücünün ECU'su
// (Hard cut sesi ve alevi). Önce yolcunun kendi rengi/modları ve stok ECU görünüyordu. Gerçek kod parçaları index.html'den alınır.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import M from '../phys/harness.mjs';const {PS,newCar}=M;
const S=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const ei=S.indexOf('if((car.spec.ecu?1:0)!==(r.ec?1:0))'),ee=S.indexOf(':PS[r.c];',ei)+9;assert.ok(ei>0&&ee>ei,'yolcu ECU satırı yok');const ecuLine=S.slice(ei,ee);
const run=(car,r)=>{const ctx={car,r,PS,Object};vm.createContext(ctx);vm.runInContext(ecuLine,ctx);return ctx.car};
const fi=PS.findIndex(p=>p.id==='p106');let c=newCar(fi);
c=run(c,{c:fi,ec:1});assert.equal(c.spec.ecu,1,'sürücüde Hard cut varsa yolcu da duyar');assert.equal(PS[fi].ecu,undefined,'ortak araba tanımı bozulmaz');assert.equal(c.spec.hp,PS[fi].hp);
c=run(c,{c:fi,ec:0});assert.equal(c.spec,PS[fi],'sürücü ECU\'suzsa stok');
const own={...PS[fi],ecu:1};c=newCar(fi);c.spec=own;c=run(c,{c:fi,ec:0});assert.ok(!c.spec.ecu,'yolcunun kendi ECU\'su sürücünün arabasına geçmez');
// görünüm: yolcuyken anahtar ve geometri sürücünün renginden (diğer oyuncuların gördüğüyle aynı: remGeo / 'p'+c+cl)
assert.match(S,/rcl=riding\?\(\(online\.rp\.get\(ride\.peer\)\|\|\{\}\)\.cl\|\|''\):null/);
assert.match(S,/placeVeh\('me',riding\?'p'\+pk\+rcl:'p'\+pk\+modKey\(pk\),riding\?\(rcl\?remGeo\(pk,rcl\):playerGeo\(pk\)\):playerGeo\(pk,1\),/);
assert.match(S,/placeVeh\('r'\+peer,'p'\+r\.c\+\(r\.cl\|\|''\),r\.cl\?remGeo\(r\.c,r\.cl\):playerGeo\(r\.c\)/,'uzak araba da aynı anahtar ve geometriyle çiziliyor');
console.log('bf53: yolcu sürücünün rengini ve ECU\'sunu görüyor/duyuyor');process.exit(0)
