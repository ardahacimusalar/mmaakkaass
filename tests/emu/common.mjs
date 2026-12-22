// Testlerin ortak yardımcıları
import crypto from 'crypto';
export const P='demo-mm';
export const R=[];
export const ok=(n,c,x='')=>{const l=(c?'PASS ':'FAIL ')+n+(x!==''?' — '+x:'');R.push(l);if(process.env.LIVE)console.log('>>',l)};
export const pw=()=>crypto.randomBytes(9).toString('base64url');
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const DB=`http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents`;
// "owner" yetkisiyle kurallara takılmadan okuma/yazma (sadece hazırlık ve kontrol için)
export const own=async(method,path,body)=>{const r=await fetch(`${DB}/${path}`,{method,headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});return r.json()};
export const val=v=>typeof v==='number'?{integerValue:String(v)}:typeof v==='string'?{stringValue:v}:Array.isArray(v)?{arrayValue:{values:v.map(val)}}:v===null?{nullValue:null}:{booleanValue:v};
const unval=f=>'integerValue'in f?Number(f.integerValue):'doubleValue'in f?f.doubleValue:'stringValue'in f?f.stringValue:'booleanValue'in f?f.booleanValue:'nullValue'in f?null:'arrayValue'in f?(f.arrayValue.values||[]).map(unval):'mapValue'in f?unmap(f.mapValue.fields||{}):'timestampValue'in f?f.timestampValue:f;
const unmap=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,unval(v)]));
export const raw=async path=>{const d=await own('GET',path);return d.fields?unmap(d.fields):null};
export const setF=async(path,obj)=>own('PATCH',`${path}?${Object.keys(obj).map(k=>'updateMask.fieldPaths='+k).join('&')}`,{fields:Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,val(v)]))});
export const oob=async()=>(await (await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${P}/oobCodes`)).json()).oobCodes||[];
export const waitP=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await sleep(100)}return false};
export async function reset(){await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${P}/databases/(default)/documents`,{method:"DELETE"});await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${P}/accounts`,{method:'DELETE'});
 await setF('config/game',{maxRate:1000,flagRate:400})}
export const WKN=ms=>Math.floor((ms+270000000)/604800000),DKN=ms=>Math.floor((ms+10800000)/86400000);
export function done(){console.log(R.join('\n'));const f=R.filter(x=>x.startsWith('FAIL')).length;console.log(`\n${R.length-f}/${R.length} PASS`);process.exit(f?1:0)}
// 22 Aralık: Auth emülatöründe hesabın e-postasını doğrulanmış yap (doğrulama mailindeki bağlantıya basmak yerine)
export async function verifyMail(uid,v=true){const r=await fetch(`http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${P}/accounts:update`,{method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({localId:uid,emailVerified:v})});return r.ok}
