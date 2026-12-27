import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../shots/package.json',import.meta.url));
const THREE=await import(pathToFileURL(req.resolve('three')).href);
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
function section(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j)}
const build=Function('THREE','isTouch','MAP','tuftMat','h2','rx','RR','rLim',
 section('const TUFT=', 'const lampMat=')+';return {tufts,chunkInstances}');
for(const mobile of [true,false]){
 const {tufts,chunkInstances}=build(THREE,mobile,{id:'oto'},new THREE.MeshLambertMaterial(),(s,n)=>(s*n%37)/37,()=>0,14,()=>14);
 const group=new THREE.Group(),disp=[],a=chunkInstances(group,disp,tufts(60,120)),b=tufts(120,180);
 assert.ok(a.isInstancedMesh&&a.frustumCulled&&a.receiveShadow);assert.equal(a.count,mobile?180:400);
 assert.equal(a.geometry,b.geometry);assert.equal(a.geometry.attributes.position.count,12);
 assert.ok(a.instanceColor&&a.boundingSphere.radius>30);
 const mx=new THREE.Matrix4(),p=new THREE.Vector3();
 for(let i=0;i<a.count;i++){a.getMatrixAt(i,mx);p.setFromMatrixPosition(mx);assert.ok(p.z>=-60&&p.z<=0&&p.y===0&&mx.determinant()>0)}
 let freed=0;a.addEventListener('dispose',()=>freed++);a.geometry.addEventListener('dispose',()=>assert.fail('ortak geometri bırakıldı'));disp.forEach(o=>o.dispose());assert.equal(freed,1);
}
assert.ok(src.includes('new THREE.InstancedMesh(lightUnit,lampMat,L.length)'));
console.log('PASS yol parçası sınırları, örnek sayısı ve dispose');

