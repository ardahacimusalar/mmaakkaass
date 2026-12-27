// .glb içindeki parçaları resimsiz okur (node'da GLTFLoader doku açamaz): ad -> BufferGeometry (position, normal, uv, 3'lü color)
import fs from 'node:fs';
export function glbMeshes(file,THREE){const b=fs.readFileSync(file),l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+l)),o=28+l,N={};
 const T={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},K={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
 const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],A=T[a.componentType],n=a.count*K[a.type],p=o+(v.byteOffset||0)+(a.byteOffset||0);return{a:new A(b.buffer.slice(b.byteOffset+p,b.byteOffset+p+n*A.BYTES_PER_ELEMENT)),k:K[a.type],norm:a.normalized}};
 for(const nd of j.nodes)if(nd.mesh!==undefined){const p=j.meshes[nd.mesh].primitives[0],g=new THREE.BufferGeometry();for(const[q,n]of[['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv'],['COLOR_0','color']])if(p.attributes[q]!==undefined){let{a,k,norm}=acc(p.attributes[q]);if(n==='color'){const m=norm?1/(a.BYTES_PER_ELEMENT===1?255:65535):1,c=new Float32Array(a.length/k*3);for(let i=0;i<c.length/3;i++)for(let x=0;x<3;x++)c[i*3+x]=a[i*k+x]*m;a=c;k=3}g.setAttribute(n,new THREE.BufferAttribute(a,k))}
  g.setIndex(new THREE.BufferAttribute(acc(p.indices).a,1));N[nd.name]=g}
 N.__json=j;return N}
