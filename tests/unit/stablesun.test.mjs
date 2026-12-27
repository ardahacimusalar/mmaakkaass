import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../shots/package.json',import.meta.url));
const THREE=await import(pathToFileURL(req.resolve('three')).href);
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
function section(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j)}
const aim=Function('THREE',section('function aimSun(', 'function highDpi(')+';return aimSun')(THREE);
const sun=new THREE.DirectionalLight(),dir=new THREE.Vector3(-.45,.32,-.84).normalize();
for(const px of [2048,4096]){
 sun.shadow.mapSize.set(px,px);
 const m=new THREE.Matrix4(),v=new THREE.Vector3();
 for(const y of [15,1500,43000.784]){
  aim(sun,dir,21,-11,y,true);
  const h=sun.shadow.camera.right;assert.equal(h,32);
  v.copy(sun.target.position);v.z-=y;
  m.lookAt(sun.position,sun.target.position,sun.up);v.applyMatrix4(m.transpose());
  for(const u of [v.x,v.y])assert.ok(Math.abs(u*px/(2*h)-Math.round(u*px/(2*h)))<1e-6);
  assert.ok(Math.abs(sun.target.position.z+11)<.06);
 }
}
aim(sun,dir,0,0,0,false);assert.equal(sun.shadow.camera.right,42);
assert.ok(src.includes('smoothstep(0.37,0.49,edge)'));
console.log('PASS gölge ızgarası ve kayan dünya başlangıcı');
