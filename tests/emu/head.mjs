// Tarayıcı ortamının testte taklit edilen parçaları. Oyunun hesap/puan kodu bunun altına aynen eklenir.
import * as fbApp from 'firebase/app';
import * as fbAuth from 'firebase/auth';
import * as fbFs from 'firebase/firestore';
// localStorage: aynı süreçteki bütün "sekmeler" (modülün ?tab=… kopyaları) aynı depoyu paylaşır
globalThis.__LS=globalThis.__LS||new Map();
const LS=globalThis.__LS;
const store={get(k,d){const v=LS.get(k);return v===undefined?d:JSON.parse(v)},set(k,v){LS.set(k,JSON.stringify(v))}};
const TAB=new URL(import.meta.url).searchParams.get('tab')||'1';
const FB_CFG={apiKey:'fake-key',authDomain:'demo-mm.firebaseapp.com',projectId:'demo-mm',appId:'tab'+TAB};
const FBU=m=>'firebase/'+m;
const LOG=[];const notify=(t)=>LOG.push(t);const accUI=()=>{};const achFor=()=>{};const cfg={name:'',map:'oto',wx:'rnd'};const saveCfg=()=>{};const fmt=n=>String(n);
let OPENED=null;const openAcct=m=>{OPENED=m};const isTouch=false;const PS=[];
const $=id=>({classList:{contains:()=>false,add(){},remove(){}},style:{},textContent:''});
const RUN={m:'classic'},RMODE={classic:{}},SC={total:0};
const document={hidden:false,addEventListener(){}};const addEventListener=()=>{};
const wrapAuth={...fbAuth,initializeAuth:(app,o)=>{const a=fbAuth.initializeAuth(app,{persistence:fbAuth.inMemoryPersistence});fbAuth.connectAuthEmulator(a,'http://127.0.0.1:9099',{disableWarnings:true});return a}};
const wrapFs={...fbFs,getFirestore:(app)=>{const d=fbFs.getFirestore(app);try{fbFs.connectFirestoreEmulator(d,'127.0.0.1',8080)}catch(e){}return d}};
