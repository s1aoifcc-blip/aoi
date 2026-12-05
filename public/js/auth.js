import { firebaseConfig, sdkVersion } from './firebase-config.js';
const base = `https://www.gstatic.com/firebasejs/${sdkVersion}/`;
export async function init() {
 const [appApi,a,s] = await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
 const app = appApi.getApps().length ? appApi.getApp() : appApi.initializeApp(firebaseConfig);
 return {a,s,auth:a.getAuth(app),db:s.getFirestore(app)};
}
export async function google(user) {
 return !!user && !!user.email && user.emailVerified && (await user.getIdTokenResult()).signInProvider === 'google.com';
}
export async function registerUser(s,db,user) {
 if(!await google(user)) throw Error('Google認証が必要です');
 await s.setDoc(s.doc(db,'user',user.uid), {
  uid:user.uid,email:user.email,lastLoginAt:s.serverTimestamp()
 },{merge:true});
}
export function watchAdmin(s,db,user,callback,onError) {
 return s.onSnapshot(s.doc(db,'allowed_users',user.email),{includeMetadataChanges:true},snap=>{
  if(snap.metadata.fromCache || snap.metadata.hasPendingWrites)return;
  callback(snap.exists() && snap.data().enabled === true && snap.data().role === 'admin');
 },onError);
}
