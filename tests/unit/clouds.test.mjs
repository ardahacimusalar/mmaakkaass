// v4.65: hacimli bulut ve yer sisi. Telefonda kapalı, three.js 0.160 parçalarına gerçekten ekleniyor, öndeki trafiği gizlemiyor.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const all=fs.readFileSync(fileURLToPath(new URL('../../index.html',import.meta.url)),'utf8').replace(/\r\n/g,'\n');let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const cut=(a,b)=>{const i=all.indexOf(a),j=all.indexOf(b,i);if(i<0||j<0)throw Error('bulunamadı: '+a);return all.slice(i,j)};
const src=cut('const HFOG=','\n',0)+'\n'+cut('if(!isTouch){const C=THREE.ShaderChunk','\nconst ');
const mk=()=>({ShaderChunk:{fog_pars_vertex:'varying float vFogDepth;',fog_vertex:'vFogDepth = - mvPosition.z;',fog_pars_fragment:'varying float vFogDepth;',fog_fragment:'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );'},UniformsLib:{fog:{fogColor:{}}},ShaderLib:{phong:{uniforms:{fogColor:{}}},depth:{uniforms:{}}}});
const run=t=>{const T=mk(),h=new Function('THREE','isTouch','console',src+'\nreturn HFOG')(T,t,{warn(){bad++;console.log('FAIL parça bulunamadı')}});return{T,h}};
{const{T,h}=run(false);ok(T.ShaderChunk.fog_fragment.includes('hFog.w')&&T.ShaderChunk.fog_vertex.includes('vFogY'),'bilgisayarda sis parçalarına yükseklik eklenir');ok(T.UniformsLib.fog.hFog.value===h&&T.ShaderLib.phong.uniforms.hFog.value===h&&!T.ShaderLib.depth.uniforms.hFog,'sisli bütün malzemeler aynı diziyi paylaşır')}
{const{T}=run(true);ok(!T.ShaderChunk.fog_fragment.includes('hFog')&&!T.UniformsLib.fog.hFog,'telefonda sis kodu değişmez')}
// gölgelendiricideki formülün aynısı: en yoğun hâlde (Karadeniz, sabah) araba yüksekliğinde
const m=/HFOG\[0\]=on\?k:0;HFOG\[1\]=MAP\.id==='kar'\?(\d+):(\d+)/.exec(all),H=+m[1],[,,st,cap]=run(false).h,k=(0.0007+0.0052+0.0009)*1.7;
const f=(d,y)=>{const a=2.5/H,b=y/H,e=Math.abs(b-a)<.01?Math.exp(-a):(Math.exp(-a)-Math.exp(-b))/(b-a);return cap*(1-Math.exp(-k*e*Math.max(d-st,0)))};
ok(f(70,1)===0,'70 metreye kadar yer sisi yok');ok(f(150,1)<0.35,`150 m öndeki araba en çok %${Math.round(f(150,1)*100)} solar`);ok(f(2000,1)<=cap+1e-9&&cap<0.6,'uzakta bile tavan aşılmaz');ok(f(400,25)<f(400,1),'yukarıda daha seyrek');
ok(/const CL=\{[^}]*off:isTouch/.test(all)&&/function cloudUpd\(dt\)\{if\(CL\.off\)return;/.test(all),'telefonda bulut hesabı hiç çalışmaz');
ok(/on=SKYP\.on&&\(cfg\.pix===0\|\|cfg\.pix===3\)/.test(cut('function cloudUpd','cloudMat.opacity*=1-CL.a}')),'yalnız Yüksek ve Ultra');
ok(all.includes('applyLight();skyPic(dt);cloudUpd(dt);'),'her karede ışık ve gökyüzünden sonra bir kez çağrılır');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
