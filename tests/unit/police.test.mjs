// node tests/unit/police.test.mjs — Civic FC5 polis paketi: en yüksek son hız ve tuş/düğme bağlantıları (tarayıcı gerektirmez).
// Ses ve ışığın kendisi tarayıcıda denenir (NOT TESTED burada).
import fs from 'node:fs';import assert from 'node:assert/strict';
import M from '../phys/harness.mjs';
const html=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
let n=0;const ok=(name,f)=>{f();n++;console.log('PASS',name)};
const {PS,newCar,stepCar}=M;
const vmax=(i,hpK=1)=>{const sp=PS[i],hp0=sp.hp;sp.hp=hp0*hpK;const c=newCar(i);sp.hp=hp0;Object.assign(c.in,{thr:1,brk:0,kb:0,steerN:0,assist:true,tcs:true,esp:true,arc:true,sg:1,manual:false});
 let t=0,v=0;const dt=1/60,h=dt/4;while(t<70){for(let k=0;k<4;k++)stepCar(c,h);t+=dt;v=Math.max(v,Math.hypot(c.vx,c.vy)*3.6)}return v};
ok('Civic FC5 oyundaki en yüksek son hıza sahip (diğerleri +%40 güçle bile geçemiyor)',()=>{const ci=PS.findIndex(s=>s.id==='civic');const vc=vmax(ci);
 for(let i=0;i<PS.length;i++)if(i!==ci){const v=vmax(i,1.4);assert.ok(v<vc-30,PS[i].id+' '+v.toFixed(1)+' >= civic '+vc.toFixed(1))}console.log('  civic vmax',vc.toFixed(1))});
ok('isPol sadece Civic FC5 için',()=>assert.match(html,/const isPol=\(\)=>!!\(car&&PS\[car\.si\]&&PS\[car\.si\]\.id==='civic'\);/));
ok('L çakar, J siren sadece FC5 (isPol) ile',()=>assert.match(html,/if\(\(c==='KeyL'\|\|c==='KeyJ'\)&&isPol\(\)\)\{if\(c==='KeyL'\)polL=!polL;else\{polS=!polS;if\(polS\)polL=true\}/));
ok('Mobilde dörtlü düğmesi FC5\'te çakar, diğer araçlarda dörtlü',()=>assert.ok(html.includes("else if(a==='hz'){if(state==='run'||state==='crash'){if(isPol())polL=!polL;else hazard=!hazard;")));
ok('Mobilde siren düğmesi korna ve selektörün altında, sadece FC5\'te görünür',()=>{assert.ok(/data-h="KeyF">SELEKTÖR<\/button><button class="tb" data-h="KeyH">KORNA<\/button><button class="tb sir" data-a="sir">SİREN<\/button>/.test(html));assert.ok(html.includes('#tc:not(.pol) .sir'))});
ok('FC5\'te normal korna yerine polis kornası çalar, diğer araçlarda normal korna',()=>assert.ok(html.includes('let hv=live&&horn&&!pol?0.22:0;')));
ok('Her koşu ve yolculuk başında çakar ve siren kapanır',()=>{assert.ok(html.includes("hazard=false;polL=polS=false;state='run';"));assert.ok(html.includes("polL=polS=false;state='ride';"))});
console.log(n+' test geçti');
