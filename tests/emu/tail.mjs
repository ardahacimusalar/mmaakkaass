// Test için fbLoad: aynı kodu emülatöre bağlı Firebase ile kurar (her sekme kendi Firebase uygulamasını açar)
function fbLoad(){if(ACC.ready)return ACC.ready;ACC.ready=(async()=>{ACC.F={...wrapAuth,...wrapFs};const a=fbApp.initializeApp(FB_CFG,'tab'+TAB);ACC.auth=ACC.F.initializeAuth(a);ACC.db=ACC.F.getFirestore(a);
 fbAuth.onAuthStateChanged(ACC.auth,u=>accUser(u));return ACC})();return ACC.ready}
export {nameOwner,nameClaim,badNameId,unamesPlan,admFillNames,renamedKey,accKey,ACC,acClaim,acClaimAll,achCap,LS,LOG,LB,store,fbLoad,accSignUp,accSignUpMail,accSignIn,accMailReset,accLink,accCreate,nameUsed,accRename,nameWait,cfg,accChangePw,accReset,isLegacy,fbErr,MAIL,
 acOpen,acCheckpoint,acCheckpoint_,acBank,lbTick,lbRunStart,lbRunEnd,accSignOut,pendFor,pendSync,pendAdd,acResolveFly,SC,RUN,WKN,DKN,nowS,accVerified,verRefresh,verSend,VER_CUT};
export const opened=()=>OPENED;
export const F=()=>ACC.F;
// ekonomi testi (economy.test.mjs) için
export {PRICE,CAR_PRICE,carPrice,UNL,SHOP,CAR_NEED,unlBuy};
