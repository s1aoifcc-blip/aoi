import {init,google,registerUser} from '../js/auth.js?v=4';
const status=document.getElementById('gateStatus'),content=document.getElementById('gameContent');
let generation=0,started=false;
function deny(){content.hidden=true;location.replace('../');}
try{const {a,s,db,auth}=await init();a.onAuthStateChanged(auth,async user=>{const current=++generation;content.hidden=true;try{const ok=await google(user);if(current!==generation)return;if(!ok)return deny();await registerUser(s,db,user);if(current!==generation)return;content.hidden=false;status.hidden=true;if(!started){started=true;const script=document.createElement('script');script.src='main.js?v=4';document.body.append(script);}}catch(e){if(current===generation){status.hidden=false;status.textContent=e.message;}}});}catch(e){status.textContent=e.message;}
