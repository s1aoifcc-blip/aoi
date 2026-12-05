import {init,google,watchAdmin,registerUser} from '../js/auth.js?v=4';
const $=id=>document.getElementById(id);
let generation=0,stop,approved=false;
function deny(){approved=false;$('dataPanel').hidden=true;$('adminPanel').hidden=true;$('users').replaceChildren();location.replace('../');}
function fail(e){approved=false;$('dataPanel').hidden=true;$('adminPanel').hidden=true;$('status').hidden=false;$('status').textContent='管理権限の確認に失敗: '+(e.code||'')+' '+e.message;}
try {
 const {a,s,auth,db}=await init();
 async function refresh(){const current=generation;const snap=await s.getDocsFromServer(s.collection(db,'allowed_users'));if(current!==generation||!approved)return;$('users').replaceChildren(...snap.docs.map(d=>{const li=document.createElement('li');li.textContent=`${d.id} / ${d.data().role} / ${d.data().enabled?'有効':'無効'}`;return li;}));}
 $('refresh').onclick=()=>refresh().catch(e=>$('adminResult').textContent=e.message);
 $('addForm').onsubmit=async e=>{e.preventDefault();if(!approved)return;$('add').disabled=true;try{const email=$('email').value.trim();if(!email||email.includes('/'))throw Error('メールアドレスが不正です');await s.setDoc(s.doc(db,'allowed_users',email),{enabled:true,role:'admin'});$('email').value='';$('adminResult').textContent='追加成功';await refresh();}catch(e){$('adminResult').textContent=e.message;}finally{$('add').disabled=false;}};
 a.onAuthStateChanged(auth,async user=>{const current=++generation;stop?.();approved=false;$('dataPanel').hidden=true;$('adminPanel').hidden=true;try{const ok=await google(user);if(current!==generation)return;if(!ok)return deny();await registerUser(s,db,user);if(current!==generation)return;const snap=await s.getDocFromServer(s.doc(db,'allowed_users',user.email));if(current!==generation)return;if(!snap.exists()||snap.data().enabled!==true||snap.data().role!=='admin')return deny();stop=watchAdmin(s,db,user,ok=>{if(current!==generation)return;if(!ok)return deny();approved=true;$('status').hidden=true;$('auth').textContent=user.email;$('dataPanel').hidden=false;$('adminPanel').hidden=false;refresh().catch(e=>$('adminResult').textContent=e.message);},e=>{if(current===generation)fail(e);});}catch(e){if(current===generation)fail(e);}});
}catch(e){$('status').textContent=e.message;}
