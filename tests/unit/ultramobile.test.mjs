import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const block=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
function device(isTouch,pix=3,devicePixelRatio=2){
 const cfg={pix},DET={},sun={shadow:{mapSize:{x:0,set(x){this.x=x}}}},renderer={shadowMap:{enabled:pix===0||pix===3},setPixelRatio(v){this.pr=v}};
 const code=block('const ULTMAX=','const blMat=')+block('function ultStep(','const ssY=')+'const innerWidth=896,innerHeight=414,PF={},SURF={};'+block('function highDpi(','function resize(){DET')+block('function resize(){DET','renderer.setSize(')+'}';
 const api=Function('isTouch','cfg','devicePixelRatio','DET','sun','renderer','dynS',code+';resize();return {ult,ultStep}')(isTouch,cfg,devicePixelRatio,DET,sun,renderer,1);
 return {u:api.ult,renderer,sun,run(fps,seconds){for(let i=0;i<seconds*8;i++)api.ultStep(fps,0.125)}};
}
for(const dpr of [1,2,3]){
 const {u,renderer,sun,run}=device(true,3,dpr);
 assert.equal(renderer.pr*u.s,Math.min(2,dpr),'Ultra ilk karede doğal çözünürlük');
 assert.equal(sun.shadow.mapSize.x,2048);
 run(36,3.25);assert.equal(u.s,1);assert.ok(u.fx>0);assert.equal(sun.shadow.mapSize.x,1024);
 run(36,2);assert.ok(u.s<1);assert.ok(u.fx>0);
 run(60,30);assert.equal(u.s,1);assert.equal(u.fx,0);assert.equal(sun.shadow.mapSize.x,2048);
}
for(const hz of [48,50]){
 const {run,u}=device(true);run(hz,30);assert.equal(u.cap,hz);assert.equal(u.s,1);assert.equal(u.fx,0);
}
assert.deepEqual([0,1,2].map(p=>device(true,p).renderer.pr),[2,1,0.42]);
assert.equal(device(false).u.s,1.25);
assert.ok(src.includes('samples:isTouch?Math.min(4,MSAA(tmpV2))'));
console.log('PASS BF-71 mobil Ultra, efekt sırası, BF-68 ve BF-69');
