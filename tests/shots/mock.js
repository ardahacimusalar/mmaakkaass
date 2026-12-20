// Oyunun index.html betiğini node'da çalıştırmak için tarayıcı nesnelerinin sahteleri (render.mjs bunu betiğin başına ekler)

const mk=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:k==='length'?0:mk(),apply:()=>mk(),construct:()=>mk(),set:()=>true});
globalThis.document=mk();globalThis.window=globalThis;globalThis.addEventListener=()=>{};globalThis.removeEventListener=()=>{};
globalThis.location={hostname:'x',search:'',href:'x',pathname:'/'};globalThis.localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
globalThis.innerWidth=1280;globalThis.innerHeight=720;globalThis.devicePixelRatio=1;globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.requestAnimationFrame=()=>0;globalThis.performance=globalThis.performance||{now:()=>Date.now()};
try{Object.defineProperty(globalThis,'navigator',{value:{userAgent:'node',maxTouchPoints:0,serviceWorker:mk(),vibrate(){}},configurable:true})}catch(e){}
globalThis.Image=function(){return mk()};globalThis.OffscreenCanvas=undefined;



