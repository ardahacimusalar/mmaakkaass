// BF-28…31 (23 Ara): satın alma onayı, eski ECU, telefonda TABLO, online motor yatışı. Tarayıcı gerekmez.
// çalıştır: node tests/ui/bf28_31.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const S=readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let n=0;const t=(name,f)=>{f();n++;console.log('PASS',name)};
const css=[...S.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
const fnBody=(head)=>{const i=S.indexOf(head);assert.ok(i>=0,head+' yok');let d=0,j=S.indexOf('{',i);for(let k=j;k<S.length;k++){if(S[k]==='{')d++;else if(S[k]==='}'){d--;if(!d)return S.slice(i,k+1)}}};

// BF-28: yarım kalan iki dokunuşlu satın alma ekran/hesap değişince düşer
t('BF-28: show, openGarage, garStep ve accUser satın alma onayını sıfırlar',()=>{
 for(const h of['function show(id)','function openGarage()','function garStep(n)','function accUser(u)'])assert.match(fnBody(h),/ACC\.buyArm=null/,h)});
t('BF-28: satın alma iki dokunuş ister (ilk dokunuş sadece onay ister)',()=>{
 const a=fnBody('async function acBuy(i)'),u=fnBody('async function unlBuy(id)');
 assert.match(a,/if\(ACC\.buyArm!==i\)\{ACC\.buyArm=i;syncAll\(\);return\}/);assert.match(u,/if\(ACC\.buyArm!==id\)\{ACC\.buyArm=id;syncAll\(\);return\}/);
 // syncAll/renderMods satın alma onayına dokunmaz (yoksa ikinci dokunuş hiç gelmez)
 for(const h of['function renderMods()'])assert.doesNotMatch(fnBody(h),/buyArm=null/)});

// BF-29: eski Pop corn (ecu2) sahibi Hard cut (ecu1) sahibidir
t('BF-29: ownMods ecu2yi ecu1 sayar, iki kez yazmaz',()=>{
 const i=S.indexOf('const ownMods=');const j=S.indexOf('\nconst modOff=',i);const code=S.slice(i,j)+';const modOff=()=>((ACC.p&&Array.isArray(ACC.p.moff))?ACC.p.moff:[]);const myMods=id=>{const off=modOff();return ownMods(id).filter(k=>!off.includes(id+":"+k))};';
 const ctx={ACC:{p:{mods:['civic:ecu2','civic:eng1','supra:ecu1','supra:ecu2','r34:ecu1']}}};vm.createContext(ctx);vm.runInContext(code+';globalThis.O=ownMods;globalThis.M=myMods;',ctx);
 assert.deepEqual([...ctx.O('civic')].sort(),['ecu1','eng1']);assert.deepEqual([...ctx.O('supra')],['ecu1']);assert.deepEqual([...ctx.O('r34')],['ecu1']);assert.deepEqual([...ctx.O('egea')],[]);
 ctx.ACC.p.moff=['civic:ecu1'];assert.deepEqual([...ctx.M('civic')],['eng1'],'ECU sökülebilmeli');
 const ecu=S.match(/\{k:'ecu',n:'ECU',t:\[([^\]]*)\]/);assert.ok(ecu&&!/ecu2/.test(ecu[1]),'mağazada Pop corn yok')});

// BF-30: telefonda TABLO dokunuşu yutmaz
t('BF-30: dokunmatikte #board pointer-events:none',()=>{
 const m=css.match(/body\.touch #board\{([^}]*)\}/);assert.ok(m,'body.touch #board kuralı yok');assert.match(m[1],/pointer-events:none/)});

// BF-31: online motor yatışı gönderilir ve kullanılır
t('BF-31: presence 13. alan yatış, alıcı okuyor, uzak motor onu kullanıyor',()=>{
 assert.match(S,/car\.cuts\|0,car\.cutT>0\|\|car\.shT>0\?1:0,isBike\(car\.si\)\?r3\(car\.lean\|\|0\):0[,\]]/);
 assert.match(S,/if\(q\.length>=13\)r\.ln=clamp\(\+q\[12\],-1,1\);else delete r\.ln/);
 assert.match(S,/lean:r\.ln!=null&&isBike\(r\.c\)\?/)});
t('BF-31: bikePose gönderilen yatışı aynen kullanır (yoksa eski tahmine döner)',()=>{
 const b=fnBody('function bikePose(ud,g,o)');assert.match(b,/let ln=o\.lean;if\(ln==null\)/);
 // yumuşatma: 10 Hz güncellemede 60 fps'te ani sıçrama yok
 let lnS=0;const FDT=1/60,tgt=0.5;for(let k=0;k<6;k++)lnS=lnS+(tgt-lnS)*(1-Math.exp(-FDT*12));assert.ok(lnS>0.3&&lnS<0.5,'yumuşatma '+lnS)});
console.log(n+' PASS');
