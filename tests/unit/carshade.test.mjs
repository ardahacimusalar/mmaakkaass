import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
const req=createRequire(new URL('../shots/package.json',import.meta.url));
const THREE=await import(pathToFileURL(req.resolve('three')).href);
const src=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
function section(a,b){const i=src.indexOf(a),j=src.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return src.slice(i,j)}
const bake=Function('THREE',section('function bakeContact(','function makePlayerMesh(')+';return bakeContact')(THREE);
const g=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
const c=new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(1),3);g.setAttribute('color',c);
bake(g,[],true);const dark=g.attributes.color;
assert.ok(Math.min(...dark.array)<.85&&Math.max(...dark.array)===1);
bake(g,[],true);assert.equal(g.attributes.color,dark);bake(g,[],false);assert.equal(g.attributes.color,c);
assert.equal((src.match(/c\*=sao\(\)/g)||[]).length,1);assert.ok(src.includes('w0+gx*d.x+gy*d.y'));assert.ok(src.includes('float(i)*2.39996'));
console.log('PASS tek AO, düzlem düzeltmesi, köşe rengi önbelleği ve geri dönüş');
