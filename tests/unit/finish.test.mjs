import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../shots/package.json',import.meta.url));
const THREE=await import(pathToFileURL(req.resolve('three')).href);
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
function section(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j)}
const finish=Function('THREE',section('function carFinish(','function makePlayerMesh(')+';return carFinish')(THREE);
const env=new THREE.CubeTexture(),p={},rim={},glass={},part=material=>({material});
const u={player:true,body:part(p),bodyC:null,apil:null,glass:part(glass),paint:p,rims:[part(rim)],stockGlass:glass,stockRim:rim};
finish(u,true,env);const mat=u.body.material;
assert.ok(mat.isMeshPhysicalMaterial&&mat.clearcoat>0&&mat.envMap===env);
assert.ok(u.glass.material.transparent&&!u.glass.material.depthWrite);assert.ok(u.rims[0].material.metalness>.5);
finish(u,false,env);assert.equal(u.body.material,p);assert.equal(u.glass.material,glass);assert.equal(u.rims[0].material,rim);
finish(u,true,env);assert.equal(u.body.material,mat);
const npc={body:part(p)};finish(npc,true,env);assert.equal(npc.body.material,p);
console.log('PASS oyuncu verniği, cam, jant, kalite geçişi ve trafik ayrımı');
