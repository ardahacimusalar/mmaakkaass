// v4.69: camda damla, silecek, yol halkaları. Yalnız görüntü: tutuş ve hava değişmez; Orta, piksel, motosiklet ve kuru havada kapalı.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';
const src=fs.readFileSync(fileURLToPath(new URL('../../index.html',import.meta.url)),'utf8').replace(/\r\n/g,'\n');let bad=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)bad++};
const i=src.indexOf('const WSH='),code=src.slice(i,src.indexOf('\n// v4.68 far huzmesi',i));
class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}fromBufferAttribute(a,i){[this.x,this.y,this.z]=a.array.slice(i*3,i*3+3);return this}subVectors(a,b){this.x=a.x-b.x;this.y=a.y-b.y;this.z=a.z-b.z;return this}cross(b){const{x,y,z}=this;this.x=y*b.z-z*b.y;this.y=z*b.x-x*b.z;this.z=x*b.y-y*b.x;return this}length(){return Math.hypot(this.x,this.y,this.z)}divideScalar(k){this.x/=k;this.y/=k;this.z/=k;return this}}
class Col{copy(){return this}multiplyScalar(){return this}}
class Attr{constructor(a,n){this.array=a;this.count=a.length/n}}
class Geo{constructor(){this.attributes={}}setAttribute(k,v){this.attributes[k]=v}}
const THREE={Vector3:V,Color:Col,ShaderMaterial:class{constructor(o){Object.assign(this,o)}},BufferGeometry:Geo,Float32BufferAttribute:Attr,Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.visible=true}}};
const make=(cfg,WX)=>Function('THREE','isTouch','cfg','WX','paused','car','clamp','scene','NIGHT',code+';return WSH')(THREE,false,cfg,WX,false,{vx:0,vy:20},(x,a,b)=>Math.min(b,Math.max(a,x)),{fog:{color:{}}},0);
// ön cam (öne eğik), arka cam ve yan cam: yalnız ön cam seçilmeli
const quad=(a,b,c,d)=>[...a,...c,...b,...a,...d,...c];/* dışa bakan yüz */const front=quad([-.6,1,-1.1],[.6,1,-1.1],[.6,1.4,-.5],[-.6,1.4,-.5]),rear=quad([.6,1,1.4],[-.6,1,1.4],[-.6,1.4,.9],[.6,1.4,.9]),side=quad([.7,1,-.4],[.7,1,.6],[.7,1.4,.6],[.7,1.4,-.4]);
const glass=new Geo();glass.setAttribute('position',new Attr(new Float32Array([...front,...rear,...side]),3));const g={glass,eye:{x:-.37,y:1.2,F:.1}},pm={userData:{player:true,g},add(m){m.parent=this;this.m=m}};
const h=make({pix:3},{id:'rain'}),w=h.geo(g);ok(w&&w.attributes.position.count===6,'yalnız ön cam seçilir');ok(w&&Math.abs(w.userData.h-Math.hypot(.4,.6))<.02&&Math.abs(w.userData.hw-.6)<.02,'cam ölçüsü doğru');
h.upd(pm,true,.016);ok(pm.m&&pm.m.visible,'yağmurda iç kamerada görünür');h.upd(pm,false,.016);ok(!pm.m.visible,'dış kamerada gizli');
for(const[p,x,n]of[[1,'rain','Orta'],[2,'rain','piksel'],[3,'clr','kuru hava']]){const q=make({pix:p},{id:x}),m={userData:{player:true,g},add(k){this.m=k}};q.upd(m,true,.016);ok(!m.m||!m.m.visible,n+': kapalı')}
{const q=make({pix:3},{id:'rain'}),m={userData:{bike:true},add(k){this.m=k}};q.upd(m,true,.016);ok(!m.m,'motosiklette kapalı')}
ok(!/ENV\.|\bcar\.\w+\s*=[^=]|Math\.random/.test(code),'fiziğe ve trafiğin rastgele sırasına dokunmaz');
ok(/RIP\.value\.y=rain\.visible&&!isTouch&&/.test(src)&&src.includes('if(rip.y>0.)'),'yol halkaları yalnız masaüstünde, yağmurda');
console.log(bad?bad+' FAIL':'TAMAM');process.exit(bad?1:0);
