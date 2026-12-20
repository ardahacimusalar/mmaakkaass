// v3.88: ad değiştirme (rn), ad seçme (nm) ve e-postayla şifre sıfırlamada şifre alanı yok; "Şifreyi göster" kutusu da görünmemeli
import fs from 'fs';
const s=fs.readFileSync(new URL('../../index.html',import.meta.url),'utf8');
const m=s.match(/function acctRows\(\)\{[\s\S]*?\n(?=function |\$\()/);let fail=0;const ok=(c,t)=>{if(!c)fail++;console.log(c?'PASS':'FAIL',t)};
ok(!!m,'acctRows bulundu');
for(const [mode,u,hid] of [['rn','x',true],['nm','x',true],['fg','a@b.c',true],['in','x',false],['up','x',false],['ch','x',false]]){
 const els={};const cls=()=>{const set=new Set();return{toggle:(c,v)=>v?set.add(c):set.delete(c),has:c=>set.has(c)}};
 const $=id=>els[id]||(els[id]={value:id==='acctU'?u:'',dataset:{m:mode},classList:cls(),closest:()=>els.lbl||(els.lbl={classList:cls()}),textContent:''});
 new Function('$',m[0]+';acctRows()')($);
 ok(els.lbl.classList.has('hide')===hid,`${mode}: "Şifreyi göster" ${hid?'gizli':'görünür'}`);
}
process.exit(fail)
