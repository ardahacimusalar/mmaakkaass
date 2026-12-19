// gerçek stepCar ile el freni / debriyaj davranışı (BUG-43)
import fs from 'fs';
const file=process.argv[2]||new URL('../../index.html',import.meta.url);
const L=fs.readFileSync(file,'utf8').split('\n');
const start=L.findIndex(l=>l.startsWith('const PS=[')),end=L.findIndex(l=>l.startsWith('// collision helpers'));
const util=L.slice(L.findIndex(l=>l.startsWith('const TAU=')),L.findIndex(l=>l.startsWith('const angWrap='))+1).join('\n');
const code=util+'\nconst window={};const ENV={grip:1};\n'+L.slice(start,end).join('\n')+'\nreturn {PS,newCar,stepCar,isBike};';
const G=new Function(code)();
const idx=id=>G.PS.findIndex(s=>s.id===id);
function sim(id,v0,inp,T){const c=G.newCar(idx(id));c.vy=v0;c.vx=0;c.a=0;Object.assign(c.in,{assist:true,tcs:true,esp:true,mouse:true,steerN:0,arc:true},inp);
 // vites hıza uygun
 const s=c.spec;if(v0>0){for(let g=1;g<=s.gears.length;g++){c.gear=g;const r=v0/s.rw*s.gears[g-1]*s.fd*60/(2*Math.PI);if(r<s.rpmUp*0.9)break}}
 const h=0.0125;let t=0,stopT=null,maxEng=0,clutchSeen=false;const vs=[];
 while(t<T){G.stepCar(c,h);t+=h;const u=c.vx*Math.sin(c.a)+c.vy*Math.cos(c.a);if(stopT===null&&u<0.3)stopT=t;maxEng=Math.max(maxEng,c.eng);if(c.hbC)clutchSeen=true;vs.push(u)}
 return {c,stopT,maxEng,clutchSeen,vEnd:c.vx*Math.sin(c.a)+c.vy*Math.cos(c.a),yaw:c.a};}
let fail=0;const ok=(n,b,x)=>{console.log((b?'PASS ':'FAIL ')+n+(x?' — '+x:''));if(!b)fail++};
// 1) araba 6 km/h (1,7 m/s) giderken el freni: normal el freni (debriyaj değil), durunca debriyaj
{const r=sim('supra',1.7,{hb:true},0.05);ok('Araba 6 km/h el freni çekilince ilk anda debriyaj değil',!r.c.hbC&&!r.c.in.clutch,'hbC='+r.c.hbC)}
{const r=sim('supra',1.7,{hb:true},3);ok('Araba el freniyle durunca debriyaj moduna geçer (kalkış için)',r.c.hbC===1,'stop '+(r.stopT||0).toFixed(2)+' s')}
// 2) araba dururken el freni + gaz: motor devirlenir, araba gitmez
{const r=sim('supra',0,{hb:true,thr:1},1.5);ok('Araba dururken el freni+gaz: devir yükselir, araba yerinde',r.maxEng>4000&&Math.abs(r.vEnd)<0.3,'devir '+Math.round(r.maxEng)+' hız '+r.vEnd.toFixed(2))}
// 3) motosiklet 100 km/h'de el freni = sadece arka fren: frenleme ön+arka frenden belirgin zayıf, düz gider
{const v=100/3.6;const rb=sim('r250',v,{hb:true},1.0),fb=sim('r250',v,{brk:1},1.0),cf=sim('r250',v,{},1.0);
 const dR=v-rb.vEnd,dF=v-fb.vEnd,dC=v-cf.vEnd;
 ok('Motosiklette el freni frenler (boşta gitmekten fazla yavaşlar)',dR>dC+1.0,'1 sn hız kaybı arka '+dR.toFixed(2)+' boşta '+dC.toFixed(2));
 ok('Motosiklette el freni sadece arka fren: tam frenden zayıf',dR<dF*0.7,'arka '+dR.toFixed(2)+' tam fren '+dF.toFixed(2)+' m/s');
 ok('Arka frenle motosiklet dönmez (yön sapması < 2°)',Math.abs(rb.yaw)<2*Math.PI/180,(rb.yaw*57.3).toFixed(2)+'°');
 ok('Arka frende motosiklet debriyaj moduna geçmez',!rb.clutchSeen)}
// 4) motosiklet dururken el freni + gaz: debriyaj (kalkış)
{const r=sim('r250',0,{hb:true,thr:1},1.5);ok('Motosiklet dururken el freni+gaz: devirlenir, yerinde kalır',r.maxEng>4000&&Math.abs(r.vEnd)<0.3,'devir '+Math.round(r.maxEng)+' hız '+r.vEnd.toFixed(2))}
// 5) araba 100 km/h el freni: hâlâ normal el freni (drift latch)
{const r=sim('supra',100/3.6,{hb:true},0.3);ok('Araba hızlıyken el freni normal el freni',!r.clutchSeen&&r.c.dl>0,'dl='+r.c.dl.toFixed(2))}
process.exit(fail)
