/* Semualah family sharing.
   Shared apps keep working from localStorage as before. This layer copies each shared app's data to a
   Firebase "household" both phones belong to, listens for the other phone's changes, and merges them
   record by record (shared/merge.js). Poketlah and Bonuslah are never shared. */
(function(){
const KEYS={'dapurlah-v1':'Dapurlah','bayarlah-v1':'Bayarlah','anaklah-v1':'Anaklah','hml-data-v1':'Jagalah','simpanlah-v1':'Simpanlah','rancanglah-v1':'Rancanglah'};
const ST='semualah-share',BASE='semualah-share-base',SDK='https://www.gstatic.com/firebasejs/10.14.1/';
const readJ=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const state=()=>Object.assign({hid:'',name:'',emails:[],email:'',who:''},readJ(ST,{}));
const setState=s=>localStorage.setItem(ST,JSON.stringify(s));
const bases=()=>readJ(BASE,{}),setBase=(k,v)=>{const b=bases();b[k]=v;localStorage.setItem(BASE,JSON.stringify(b))};
const parse=s=>{try{return s==null?undefined:JSON.parse(s)}catch(e){return undefined}};
const hash=s=>{if(s==null)return'';let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+':'+s.length};
function config(){if(window.SEMUA_FB&&window.SEMUA_FB.apiKey)return window.SEMUA_FB;const c=readJ('semualah-fb',null);return c&&c.apiKey?c:null}
function parseConfig(text){/* accepts the snippet Firebase shows: const firebaseConfig = { apiKey: "...", ... }; */
 const body=(text.match(/\{[\s\S]*\}/)||[''])[0];if(!body)return null;
 try{return JSON.parse(body)}catch(e){}
 try{return JSON.parse(body.replace(/([{,]\s*)([A-Za-z_]\w*)\s*:/g,'$1"$2":').replace(/'/g,'"').replace(/,\s*}/g,'}'))}catch(e){return null}}

/* ---------- Firebase adapter (replaceable in tests through window.SEMUA_FB_ADAPTER) ---------- */
function loadScript(src){return new Promise((res,rej)=>{if(document.querySelector('script[src="'+src+'"]'))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.append(s)})}
function firebaseAdapter(){let fs,auth;
 return{
  async init(cfg){await loadScript(SDK+'firebase-app-compat.js');await Promise.all([loadScript(SDK+'firebase-auth-compat.js'),loadScript(SDK+'firebase-firestore-compat.js')]);
   const app=firebase.apps.length?firebase.app():firebase.initializeApp(cfg);auth=app.auth();fs=app.firestore();
   try{await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(e){}},
  onAuth(cb){return auth.onAuthStateChanged(u=>cb(u?{email:(u.email||'').toLowerCase(),name:u.displayName||''}:null))},
  async signIn(){const p=new firebase.auth.GoogleAuthProvider();try{await auth.signInWithPopup(p)}catch(e){if(/popup|operation-not-supported/i.test(e.code||''))await auth.signInWithRedirect(p);else throw e}},
  signOut(){return auth.signOut()},
  async find(email){const q=await fs.collection('households').where('emails','array-contains',email).limit(1).get();return q.empty?null:{id:q.docs[0].id,data:q.docs[0].data()}},
  async create(data){const r=await fs.collection('households').add(Object.assign({},data,{created:firebase.firestore.FieldValue.serverTimestamp()}));return r.id},
  async setEmails(hid,emails){await fs.collection('households').doc(hid).update({emails})},
  watchHouse(hid,cb){return fs.collection('households').doc(hid).onSnapshot(s=>cb(s.exists?s.data():null),()=>cb(undefined))},
  watch(hid,key,cb){return fs.collection('households').doc(hid).collection('apps').doc(key).onSnapshot(s=>cb(s.exists?s.data():null),e=>console.warn('share',e))},
  async push(hid,key,mergeFn,by){const ref=fs.collection('households').doc(hid).collection('apps').doc(key);
   return fs.runTransaction(async tx=>{const s=await tx.get(ref),cur=s.exists?s.data():null,d=mergeFn(cur?cur.d:null);if(cur&&cur.d===d)return d;
    tx.set(ref,{d,by,ts:firebase.firestore.FieldValue.serverTimestamp()});return d})}}}

/* ---------- engine ---------- */
let A=null,user=null,ready=false,keys=[],onRemote=()=>{},onStatus=()=>{},unsubs=[],timers={},lastLocal={},busy={},err='';
const S=window.SemuaShare={KEYS,config,parseConfig,state,
 get user(){return user},get ready(){return ready},get error(){return err},
 shared:k=>!!KEYS[k]&&!!state().hid,
 onStatus(fn){onStatus=fn},
 async boot(pageKeys,remoteCb){keys=(pageKeys||Object.keys(KEYS)).filter(k=>KEYS[k]);if(remoteCb)onRemote=remoteCb;
  const cfg=config();if(!cfg){onStatus('nocfg');return}
  try{A=window.SEMUA_FB_ADAPTER||firebaseAdapter();await A.init(cfg)}catch(e){err='load';onStatus('offline');return}
  A.onAuth(async u=>{user=u;if(!u){stop();onStatus('signedout');return}
   const st=state();st.email=u.email;st.who=u.name;setState(st);
   try{const h=await A.find(u.email);if(h){st.hid=h.id;st.name=h.data.name||'';st.emails=h.data.emails||[];setState(st);go()}else{st.hid='';setState(st);onStatus('nohouse')}}
   catch(e){err=String(e&&e.code||e);onStatus(state().hid?'offline':'error')}})},
 async signIn(){if(!A)return;err='';try{await A.signIn()}catch(e){err=String(e&&e.code||e);onStatus('error')}},
 async signOut(){stop();if(A)await A.signOut();const st=state();st.hid='';setState(st);localStorage.removeItem(BASE);onStatus('signedout')},
 async createFamily(name){const st=state();const id=await A.create({name:name||'Keluarga',emails:[user.email],owner:user.email});st.hid=id;st.name=name;st.emails=[user.email];setState(st);go()},
 async invite(email){email=String(email||'').trim().toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return false;const st=state();if(st.emails.includes(email))return true;
  st.emails=[...st.emails,email];await A.setEmails(st.hid,st.emails);setState(st);onStatus('live');return true},
 async remove(email){const st=state();st.emails=st.emails.filter(e=>e!==email);await A.setEmails(st.hid,st.emails);setState(st);if(email===user.email){stop();st.hid='';setState(st);localStorage.removeItem(BASE);onStatus('nohouse')}else onStatus('live')},
 changed(k){if(KEYS[k]&&ready)schedule(k,150)},
 pushAll(){keys.forEach(k=>schedule(k,50))},
 pause(){stop();Object.values(timers).forEach(clearTimeout)}};

function stop(){unsubs.forEach(f=>{try{f()}catch(e){}});unsubs=[];ready=false}
function go(){stop();const st=state();
 /* after "Start fresh" on this phone: empty the shared copies first, so the other phone clears too */
 const wl=readJ('semualah-share-wipe',[]);
 if(wl.length){Promise.all(wl.map(k=>A.push(st.hid,k,()=>'{}',user.email).then(()=>{setBase(k,'{}');localStorage.setItem(k,'{}')}))).then(()=>{localStorage.removeItem('semualah-share-wipe');start()},()=>{err='offline';onStatus('offline')});return}
 start()}
function start(){const st=state();ready=true;onStatus('live');
 if(A.watchHouse)unsubs.push(A.watchHouse(st.hid,d=>{if(d===undefined)return;if(!d||!(d.emails||[]).includes(user.email)){stop();const s=state();s.hid='';setState(s);onStatus('nohouse');return}const s=state();s.emails=d.emails||[];s.name=d.name||s.name;setState(s);onStatus('live')}));
 keys.forEach(k=>{lastLocal[k]=hash(localStorage.getItem(k));unsubs.push(A.watch(st.hid,k,doc=>remote(k,doc)))})}
function remote(k,doc){
 if(!doc){if(localStorage.getItem(k)!=null)schedule(k,100);return}
 const loc=localStorage.getItem(k),base=bases()[k];
 if(doc.d===loc){setBase(k,doc.d);lastLocal[k]=hash(loc);return}
 const merged=JSON.stringify(SemuaMerge.merge3(parse(base),parse(loc),parse(doc.d)));
 setBase(k,doc.d);
 if(merged!==loc){localStorage.setItem(k,merged);lastLocal[k]=hash(merged);try{onRemote(k,doc.by&&doc.by!==user.email?doc.by:'')}catch(e){}}
 if(merged!==doc.d)schedule(k,300)}
function schedule(k,ms){clearTimeout(timers[k]);timers[k]=setTimeout(()=>push(k),ms)}
async function push(k){if(window.SemuaStale&&SemuaStale()&&!localStorage.getItem('semualah-share-wipe'))return;if(!ready||busy[k])return schedule(k,800);busy[k]=true;
 try{let out;const before=localStorage.getItem(k);
  await A.push(state().hid,k,remoteD=>{const loc=localStorage.getItem(k);if(remoteD==null)return out=loc;out=JSON.stringify(SemuaMerge.merge3(parse(bases()[k]),parse(loc),parse(remoteD)));return out},user.email);
  if(out!=null){setBase(k,out);if(localStorage.getItem(k)===before&&out!==before){localStorage.setItem(k,out);try{onRemote(k,'')}catch(e){}}lastLocal[k]=hash(localStorage.getItem(k))}
  if(err){err='';onStatus('live')}}
 catch(e){err='offline';onStatus('offline');schedule(k,15000)}
 finally{busy[k]=false}}
/* notice saves made by any app on this page (Jagalah and the kit apps write straight to localStorage) */
setInterval(()=>{if(!ready)return;keys.forEach(k=>{const h=hash(localStorage.getItem(k));if(h!==lastLocal[k]){lastLocal[k]=h;schedule(k,400)}})},1500);
addEventListener('online',()=>{if(ready)S.pushAll()});
})();
