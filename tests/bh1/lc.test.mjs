import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const lb=s.match(/function lcBlocks\(n,tl\)\{.*?\n/)[0],sl=s.match(/function startLC\(.*?\n/)[0];
const loop=s.match(/for\(const tl of cands\)\{.*?\}\n/)[0];
const f=new Function(`const NL=4,WIN_F=640;const rand=(a,b)=>a;const mk=(s,lane)=>({s,lane,from:lane,to:lane,st:0});
const n=mk(100,1);let npcs=[n,mk(105,2),mk(95,3)];const allPlayers=()=>[{y:0,vy:100/3.6}];const safe=()=>true;const P={noSig:0,sig:[1,2]};const t={heavy:0};
${lb}${sl}
const r={b0:lcBlocks(n,0),b2:lcBlocks(n,2)};const cands=[0,2];${loop}r.st=n.st;r.to=n.to;return r`);
const r=f();console.log(JSON.stringify(r));const ok=r.b0===true&&r.b2===false&&r.st===1&&r.to===2;console.log(ok?'PASS':'FAIL','ilk aday (şerit 0) kurala takıldı, ikinci aday (şerit 2) seçildi');process.exit(ok?0:1)
