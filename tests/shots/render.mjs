// node tests/shots/render.mjs [stil,stil...]   (ör. CARS=i20,p106 node tests/shots/render.mjs)
// KALICI ARAÇ GÖRÜNTÜ TESTİ: her yeni ya da değişen araba için önden, arkadan, iki yandan, iki çapraz açıdan ve frende
// (stop lambaları yanık) görüntü alır, tests/shots/out/<stil>.png ve <stil>_fren.png olarak kaydeder.
// Ayrıca ışıkların yerini otomatik kontrol eder: stop/arka lambaların hepsi arabanın ARKA yarısında, farlar ÖN yarısında
// ve gövde yüksekliği içinde olmalı. Görüntülere bakmadan "test edildi" denmez (docs/AGENTS.md).
import fs from 'node:fs';import zlib from 'node:zlib';import {pathToFileURL} from 'node:url';
const dir=new URL('.',import.meta.url).pathname,root=dir+'../../';
const html=fs.readFileSync(root+'index.html','utf8').split('\n');
const s0=html.findIndex(l=>l.startsWith('<script type="module">'))+1,s1=html.findIndex(l=>l.startsWith('const playerGeo='));
if(s0<1||s1<0)throw new Error('index.html betiği bulunamadı');
const body=html.slice(s0,s1+1).join('\n').replace('THREE=await import(THREE_URL)',"THREE=await import('three')").replace(/new THREE\.WebGLRenderer\(/g,'mk()(');
fs.mkdirSync(dir+'.build',{recursive:true});fs.mkdirSync(dir+'out',{recursive:true});
fs.writeFileSync(dir+'.build/game.mjs',fs.readFileSync(dir+'mock.js','utf8')+body+'\nglobalThis.__SHOT={THREE,PDEF,vehGeo,fitPlates,FC5,P106,FIO,I20};\n}\n');
const ce=console.error;console.error=(...a)=>{if(!String(a[0]).includes('firebase'))ce(...a)};
await import(pathToFileURL(dir+'.build/game.mjs').href);
const {THREE,PDEF,vehGeo,fitPlates,FC5,P106,FIO,I20}=globalThis.__SHOT;
import {glbMeshes} from './glb.mjs';
const i20N=glbMeshes(root+'models/i20.glb',THREE);const fioN=glbMeshes(root+'models/fiorino.glb',THREE);const p106N=glbMeshes(root+'models/p106.glb',THREE);const fc5N=glbMeshes(root+'models/fc5.glb',THREE);
const want=(process.env.CARS||process.argv[2]||'').split(',').filter(Boolean);
const cars=PDEF.map((d,i)=>[d,i]).filter(([d])=>d.player&&!d.bike&&(!want.length||want.includes(d.style)));
{const f=cars.find(([d])=>d.style==='i20');if(f)cars.push([f[0],f[1],1])}
{const f=cars.find(([d])=>d.style==='fiorino');if(f)cars.push([f[0],f[1],1])}
{const p=cars.find(([d])=>d.style==='p106');if(p)cars.push([p[0],p[1],1])}
{const c=cars.find(([d])=>d.style==='civic');if(c)cars.push([c[0],c[1],1])}// v4.61: FC5 hem kod modeliyle (yedek) hem Blender gövdesiyle
const png=(W,H,rgb)=>{const raw=Buffer.alloc((W*3+1)*H);for(let y=0;y<H;y++){raw[y*(W*3+1)]=0;rgb.copy(raw,y*(W*3+1)+1,y*W*3,(y+1)*W*3)}
 const crc=b=>{let c,t=[];for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}c=0xffffffff;for(const x of b)c=t[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0};
 const ch=(ty,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const td=Buffer.concat([Buffer.from(ty),d]),c=Buffer.alloc(4);c.writeUInt32BE(crc(td));return Buffer.concat([l,td,c])};
 const ih=Buffer.alloc(13);ih.writeUInt32BE(W,0);ih.writeUInt32BE(H,4);ih[8]=8;ih[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',ih),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))])};
// 5x7 piksel yazı: görüntü adını köşeye yazmak için
const FONT={a:'0e11111f111111',b:'1e11111e11111e',c:'0e11101010110e',d:'1e11111111111e',e:'1f10101e10101f',f:'1f10101e101010',g:'0f10101311110f',i:'0e04040404040e',k:'1112141814121',l:'1010101010101f',n:'11191513111111',o:'0e11111111110e',p:'1e11111e101010',r:'1e11111e141211',s:'0f10100e01011e',t:'1f040404040404',u:'111111111111110e',y:'11110a04040404',z:'1f01020408101f',' ':'00000000000000','0':'0e13151911110e','1':'040c040404040e','2':'0e11010204081f','3':'1f02040201110e','4':'02060a121f0202','5':'1f101e0101110e','6':'06081e1111110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01020c','ç':'0e11101010110e','ö':'0a0e11111111e','ü':'0a00111111110e'};
const text=(img,W,x0,y0,str)=>{let x=x0;for(const ch of str.toLowerCase()){const f=FONT[ch]||FONT[' '];for(let r=0;r<7;r++){const v=parseInt(f.slice(r*2,r*2+2)||'0',16);for(let c=0;c<5;c++)if(v>>(4-c)&1)for(let a=0;a<2;a++)for(let b=0;b<2;b++){const o=((y0+r*2+a)*W+x+c*2+b)*3;img[o]=img[o+1]=img[o+2]=20}}x+=12}};
const VIEWS=[['on',[0,0.12,-1],150],['arka',[0,0.12,1],150],['sol',[1,0.08,0],125],['sag',[-1,0.08,0],125],['on capraz',[0.75,0.35,-0.85],120],['arka capraz',[0.7,0.35,0.85],120]];
let fail=0;const res=[];
for(const [d,i,glb] of cars){
 I20.n=glb&&d.style==='i20'?i20N:null;FIO.n=glb&&d.style==='fiorino'?fioN:null;P106.n=glb&&d.style==='p106'?p106N:null;FC5.n=glb&&d.style==='civic'?fc5N:null;const nm=d.style+(glb?'_blender':''),g=vehGeo('shot'+i+(glb?'b':''),d),parts=[];const T=v=>v&&(v.index?v.toNonIndexed():v);
 // otomatik ışık yeri kontrolü (z = -F: arka taraf +z, ön taraf -z)
 const bb=geo=>{geo=T(geo);const p=geo.attributes.position.array,out=[];for(let k=0;k<p.length;k+=9){const z=(p[k+2]+p[k+5]+p[k+8])/3,y=(p[k+1]+p[k+4]+p[k+7])/3;out.push([y,z])}return out};
 const roofY=Math.max(...(d.gh||[[0,1.5]]).map(q=>q[1]))+0.15,errs=[];
 for(const [y,z] of bb(g.tail)){if(z<d.L*0.25)errs.push(`stop/arka lamba önde (z ${z.toFixed(2)})`);if(y<0.15||y>roofY)errs.push(`stop/arka lamba gövde dışında (y ${y.toFixed(2)})`)}
 for(const [y,z] of bb(g.head)){if(z>-d.L*0.25)errs.push(`far arkada (z ${z.toFixed(2)})`);if(y<0.1||y>roofY)errs.push(`far gövde dışında (y ${y.toFixed(2)})`)}
 // fren parlaması (oyunda lambanın üstünde yanan ışık) kırmızı lambanın yüksekliğinde mi: lp.ty, o taraftaki stop camının y aralığında olmalı
 if(g.lp){const tx=g.lp.tx??d.W/2-0.3,ys=[];const tp=T(g.tail).attributes.position.array;for(let k=0;k<tp.length;k+=3)if(tp[k]>0&&Math.abs(tp[k]-tx)<0.22)ys.push(tp[k+1]);
  if(!ys.length)errs.push('fren parlamasının yanında stop camı yok');else{const y0=Math.min(...ys),y1=Math.max(...ys);if(Math.abs(g.lp.ty-(y0+y1)/2)>Math.max(0.03,(y1-y0)*0.3))errs.push(`fren parlaması stop camının ortasında değil (y ${g.lp.ty.toFixed(2)}, cam ${y0.toFixed(2)}-${y1.toFixed(2)})`)}}
 const uniq=[...new Set(errs)];if(uniq.length){fail++;console.log('FAIL',nm,uniq.slice(0,4).join('; '))}else console.log('PASS',nm,'ışıklar doğru yerde (stop/arka lambalar arkada, farlar önde)');
 for(const brk of[0,1]){
  const add=(geo,base)=>{if(geo)parts.push({geo:T(geo),base})};
  add(g.paint,new THREE.Color(d.col));add(g.apil,new THREE.Color(d.col));add(g.chrome);add(g.ext);add(g.matte);add(g.glass,new THREE.Color('#2a3440'));
  add(g.head,new THREE.Color('#fff6d8'));add(g.tail,new THREE.Color(brk?'#ff2020':'#8a1016'));
  if(g.plates&&!process.env.NOPLATE){try{fitPlates(g)}catch(e){}}
  // v4.25: the front plate (r) is seen from the front, so its blue TR band goes at +x to sit on the viewer's left, as in the game
  for(const pp of process.env.NOPLATE?[]:g.plates||[]){const z=-pp.F+(pp.r?-0.004:0.004);for(const[w,h,x,c]of[[0.52,0.112,0,'#f4f4f2'],[0.05,0.112,(pp.r?1:-1)*0.235,'#1f4fb5'],[0.4,0.05,pp.r?-0.02:0.02,'#1a1a1a']]){const q=new THREE.BoxGeometry(w,h,0.006);q.translate(x,pp.y,z+(w===0.4?(pp.r?-0.004:0.004):0));parts.push({geo:T(q),base:new THREE.Color(c)})}}
  for(const w of g.wheels||[])for(const [geo,c] of [[g.tyre,new THREE.Color('#151515')],[w.x>0?g.rimR:g.rimL,null]])if(geo){const q=T(geo).clone();q.translate(w.x,w.y,-w.F);parts.push({geo:q,base:c})}
  const RS=+(process.env.RS||1),W=640*RS,H=360*RS,SW=W*2,SH=H*3,sheet=Buffer.alloc(SW*SH*3,235);
  VIEWS.forEach(([vn,vd,sc0],vi)=>{const zb=new Float32Array(W*H).fill(1e9),img=Buffer.alloc(W*H*3,235);
   const dirv=new THREE.Vector3(...vd).normalize(),up=new THREE.Vector3(0,1,0),right=new THREE.Vector3().crossVectors(up,dirv).normalize(),u2=new THREE.Vector3().crossVectors(dirv,right);
   const sc=sc0*RS*4.2/Math.max(4.2,d.L),cx=W/2,cy=H*0.72,Lt=new THREE.Vector3(0.4,0.8,0.3).normalize(),P=[0,1,2].map(()=>new THREE.Vector3());
   for(const p of parts){const pos=p.geo.attributes.position.array,cc=p.geo.attributes.color?.array;
    for(let k=0;k<pos.length;k+=9){for(let j=0;j<3;j++)P[j].set(pos[k+j*3],pos[k+j*3+1],pos[k+j*3+2]);
     const n=new THREE.Vector3().subVectors(P[1],P[0]).cross(new THREE.Vector3().subVectors(P[2],P[0]));if(n.lengthSq()<1e-12)continue;n.normalize();
     let r,gg,b;if(p.base)({r,g:gg,b}=p.base);else if(cc){r=cc[k];gg=cc[k+1];b=cc[k+2]}else r=gg=b=0.5;
     const sh=0.45+0.55*Math.abs(n.dot(Lt)),C=[r,gg,b].map(v=>Math.min(255,Math.round(Math.pow(Math.max(0,v*sh),1/2.2)*255)));
     const sx=P.map(q=>cx+q.dot(right)*sc),sy=P.map(q=>cy-q.dot(u2)*sc),sz=P.map(q=>-q.dot(dirv));
     const den=(sy[1]-sy[2])*(sx[0]-sx[2])+(sx[2]-sx[1])*(sy[0]-sy[2]);if(Math.abs(den)<1e-9)continue;
     const x0=Math.max(0,Math.floor(Math.min(...sx))),x1=Math.min(W-1,Math.ceil(Math.max(...sx))),y0=Math.max(0,Math.floor(Math.min(...sy))),y1=Math.min(H-1,Math.ceil(Math.max(...sy)));
     for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const a=((sy[1]-sy[2])*(x-sx[2])+(sx[2]-sx[1])*(y-sy[2]))/den,bb2=((sy[2]-sy[0])*(x-sx[2])+(sx[0]-sx[2])*(y-sy[2]))/den,c=1-a-bb2;if(a<0||bb2<0||c<0)continue;
      const z=a*sz[0]+bb2*sz[1]+c*sz[2],o=y*W+x;if(z<zb[o]){zb[o]=z;img[o*3]=C[0];img[o*3+1]=C[1];img[o*3+2]=C[2]}}}}
   text(img,W,8,8,nm.replace('_',' ')+' '+vn+(brk?' fren':''));
   const ox=(vi%2)*W,oy=Math.floor(vi/2)*H;for(let y=0;y<H;y++)img.copy(sheet,((oy+y)*SW+ox)*3,y*W*3,(y+1)*W*3)});
  const f=dir+'out/'+nm+(brk?'_fren':'')+'.png';fs.writeFileSync(f,png(SW,SH,sheet));res.push(f)}
}
console.log('görüntüler:',res.map(f=>f.replace(root,'')).join(' '));
console.log(cars.length-fail+'/'+cars.length+' PASS');process.exit(fail?1:0);
