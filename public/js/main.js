import {init,google,watchAdmin,registerUser} from './auth.js?v=4';
const $=id=>document.getElementById(id);
let generation=0,stop;
function error(e){$('authResult').hidden=false;$('authResult').textContent=(e.code ? e.code+' : ' : '')+e.message+(/missing initial state|storage|popup/i.test(e.message)?' Safari または Chrome の通常モードで、サイトのURLを直接開いて再試行してください。':'');}
try {
 const {a,s,auth,db}=await init();
 const sameOrigin = location.protocol === 'https:' && auth.config.authDomain === location.host;
 const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
 const embedded = /Line\/|FBAN|FBAV|Instagram|; wv\)/i.test(navigator.userAgent);
 $('login').onclick=async()=>{
  if(embedded){error(new Error('Safari または Chrome でこのページを開いてログインしてください。'));return;}
  $('login').disabled=true;$('authResult').hidden=true;
  try{
   const provider=new a.GoogleAuthProvider();
   if(mobile && sameOrigin) await a.signInWithRedirect(auth,provider);
   else await a.signInWithPopup(auth,provider);
  }catch(e){error(e);}finally{if(!auth.currentUser)$('login').disabled=false;}
 };
 try{await a.getRedirectResult(auth);}catch(e){error(e);}
 $('logout').onclick=async()=>{try{await a.signOut(auth);}catch(e){error(e);}};
 a.onAuthStateChanged(auth,async user=>{
  const current=++generation;stop?.();$('adminLink').hidden=true;$('dataPanel').hidden=true;$('loginPanel').hidden=!!user;$('login').disabled=!!user;
  try {
   if(!user)return;
   const ok=await google(user);if(current!==generation)return;
   if(!ok){await a.signOut(auth);return;}
   await registerUser(s,db,user);if(current!==generation)return;
   $('authResult').hidden=true;$('auth').textContent=user.email;$('dataPanel').hidden=false;
   stop=watchAdmin(s,db,user,ok=>{if(current===generation)$('adminLink').hidden=!ok;},e=>{if(current===generation){$('adminLink').hidden=true;error(e);}});
  }catch(e){if(current===generation){error(e);$('loginPanel').hidden=false;$('login').disabled=false;}}
 });
}catch(e){error(e);}
