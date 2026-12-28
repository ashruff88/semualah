/* Rumoka backup: one file for every app, and Google Drive sync for the apps that have no sync of their own.
   Drive data lives in the hidden app-data folder of the user's own Google Drive (scope drive.appdata),
   using the same OAuth Client ID as Duito (localStorage "gcid"). Duito keeps its own Drive sync. */
(function(){
const SYNC_KEYS=['semualah-v1','bonuslah-v1','bayarlah-v1','cukailah-v1'];
/* apps taken out of Rumoka in 3.0 (Tuki, Simpi, Dapo, Tumbi, Layo): their data is deleted here, on Drive and in the family copies */
const REMOVED_KEYS=['hml-data-v1','simpanlah-v1','dapurlah-v1','anaklah-v1','rancanglah-v1'];
const FILE_KEYS=['bud1',...SYNC_KEYS];
const DATA_KEYS=FILE_KEYS.filter(k=>k!=='semualah-v1');
const META='semualah-sync',REMOTE='semualah-backup.json',API='https://www.googleapis.com';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hash=s=>{if(s==null)return'';let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)+':'+s.length};
const meta=()=>{try{return Object.assign({on:false,last:0,file:0,hash:{},ts:{},up:[],email:''},JSON.parse(localStorage.getItem(META))||{})}catch(e){return{on:false,last:0,file:0,hash:{},ts:{},up:[],email:''}}};
const saveMeta=m=>{try{localStorage.setItem(META,JSON.stringify(m))}catch(e){}};

/* ---- photos (IndexedDB, shared by Simpi and Tumbi) ---- */
let pdb=null;
const photoDB=()=>pdb||(pdb=new Promise((res,rej)=>{const r=indexedDB.open('semualah-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
const pGet=async id=>{const db=await photoDB();return new Promise(res=>{const r=db.transaction('p').objectStore('p').get(id);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)})};
const pPut=async(id,b)=>{const db=await photoDB();return new Promise((res,rej)=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').put(b,id);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})};
const readJ=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
function photoIds(){const s=readJ('simpanlah-v1')||{},a=readJ('anaklah-v1')||{};
 return [...new Set([...(s.docs||[]).flatMap(d=>d.photos||[]),...(a.kids||[]).map(k=>k.photo),...(a.miles||[]).map(m=>m.photo)].filter(Boolean))]}
const toURL=b=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)});
const hasData=()=>DATA_KEYS.some(k=>{const v=readJ(k);return v&&JSON.stringify(v).length>60});

/* ---- one file with everything ---- */
async function exportAll(old){
 const o={app:old?'rumoka-removed-apps':'semualah-all',v:1,at:new Date().toISOString(),data:{},photos:{}};
 (old?REMOVED_KEYS:FILE_KEYS).forEach(k=>{const v=localStorage.getItem(k);if(v!=null)o.data[k]=v});
 if(old)for(const id of photoIds()){const b=await pGet(id);if(b)o.photos[id]=await toURL(b)}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download=(old?'rumoka-old-apps-':'rumoka-backup-')+today()+'.json';
 document.body.append(a);a.click();a.remove();
 const m=meta();m.file=Date.now();saveMeta(m);return Object.keys(o.data).length}
async function importAll(file,confirmText){
 const o=JSON.parse(await file.text());
 if(!o||o.app!=='semualah-all'||!o.data)throw new Error('bad');
 if(confirmText&&!confirm(confirmText))return false;
 for(let[k,v]of Object.entries(o.data))if(FILE_KEYS.includes(k)){
  /* Duito's own Drive sync keeps the newer copy: mark a restored copy as new so an older Drive copy does not replace it */
  if(k==='bud1'){try{const j=JSON.parse(v);j.ts=Date.now();v=JSON.stringify(j)}catch(e){}}
  localStorage.setItem(k,v)}
 for(const[id,url]of Object.entries(o.photos||{}))await pPut(id,await (await fetch(url)).blob());
 const m=meta();m.hash={};m.ts={};saveMeta(m);return true}

/* ---- start fresh: delete every app's data on this phone; Drive, family copies and Duito's Drive file are cleared on their next sync ---- */
const WIPE_KEYS=['bud1','bonuslah-v1','cukailah-v1','semualah-review','semualah-inbox','rvDone','lastBk','bkSnooze'];
const SHARE_KEYS=['bayarlah-v1'];
async function wipe(){
 if(window.SemuaShare&&SemuaShare.pause)SemuaShare.pause();
 const fam=!!(window.SemuaShare&&SemuaShare.state().hid);
 WIPE_KEYS.concat(REMOVED_KEYS).forEach(k=>localStorage.removeItem(k));
 SHARE_KEYS.forEach(k=>fam?localStorage.setItem(k,'{}'):localStorage.removeItem(k));
 if(fam)localStorage.setItem('semualah-share-wipe',JSON.stringify(SHARE_KEYS));
 const h=readJ('semualah-v1')||{};localStorage.setItem('semualah-v1',JSON.stringify({lang:h.lang,name:h.name||'',hello:true}));
 localStorage.setItem('semualah-wipe',String(Date.now()));
 const m=meta();m.hash={};m.ts={};m.up=[];m.last=0;m.file=0;saveMeta(m);
 const clr=(name,store)=>new Promise(res=>{try{const r=indexedDB.open(name);r.onsuccess=()=>{const db=r.result;if(!db.objectStoreNames.contains(store)){db.close();return res()}const tx=db.transaction(store,'readwrite');tx.objectStore(store).clear();tx.oncomplete=()=>{db.close();res()};tx.onerror=()=>res()};r.onerror=()=>res()}catch(e){res()}});
 await clr('semualah-photos','p');await clr('hml','kv');return{drive:m.on,family:fam}}

/* ---- 3.0: remove the old non-money apps' data ---- */
const delDB=name=>new Promise(res=>{try{const r=indexedDB.deleteDatabase(name);r.onsuccess=r.onerror=r.onblocked=()=>res()}catch(e){res()}});
const removedLeft=()=>REMOVED_KEYS.some(k=>localStorage.getItem(k)!=null);
async function purge(){
 if(window.SemuaShare&&SemuaShare.pause)SemuaShare.pause();
 const fam=!!(window.SemuaShare&&SemuaShare.state().hid);
 REMOVED_KEYS.forEach(k=>localStorage.removeItem(k));
 if(fam){const w=readJ('semualah-share-wipe')||[];localStorage.setItem('semualah-share-wipe',JSON.stringify([...new Set(w.concat(REMOVED_KEYS))]))}
 localStorage.setItem('semualah-purge','1');
 const m=meta();REMOVED_KEYS.forEach(k=>{delete m.hash[k];delete m.ts[k]});m.up=[];saveMeta(m);
 await delDB('semualah-photos');await delDB('hml');return{drive:m.on,family:fam}}

/* ---- Google Drive ---- */
let tok=null,client=null,busy=false;
/* keep the Google token for this browser session (about an hour) so moving between apps does not ask again */
try{const s=JSON.parse(sessionStorage.getItem('semualah-tok'));if(s&&s.exp>Date.now())tok=s.t}catch(e){}const L={status:()=>{}};
function gInit(){const id=localStorage.getItem('gcid');if(!id||!window.google||!google.accounts||!google.accounts.oauth2)return false;
 if(!client)client=google.accounts.oauth2.initTokenClient({client_id:id,scope:'https://www.googleapis.com/auth/drive.appdata https://www.googleapis.com/auth/userinfo.email',
  callback:async r=>{if(!r||!r.access_token){L.status('err');return}tok=r.access_token;try{sessionStorage.setItem('semualah-tok',JSON.stringify({t:tok,exp:Date.now()+((+r.expires_in||3600)-300)*1000}))}catch(e){}const m=meta();m.on=true;saveMeta(m);
   try{const u=await(await gf(API+'/oauth2/v3/userinfo')).json();const mm=meta();mm.email=u.email||'';saveMeta(mm)}catch(e){}
   sync()},error_callback:()=>L.status('err')});return true}
async function gf(u,o={}){const r=await fetch(u,Object.assign({},o,{headers:Object.assign({Authorization:'Bearer '+tok},o.headers||{})}));if(r.status===401){tok=null;try{sessionStorage.removeItem('semualah-tok')}catch(e){}L.status('expired');throw new Error('401')}if(!r.ok)throw new Error('http '+r.status);return r}
function connect(){if(!localStorage.getItem('gcid'))return'noid';if(!gInit())return'loading';client.requestAccessToken({prompt:meta().on?'':'consent'});return'ok'}
function off(){try{sessionStorage.removeItem('semualah-tok')}catch(e){}const m=meta();m.on=false;m.hash={};m.ts={};m.up=[];m.email='';saveMeta(m);tok=null;L.status('off')}
async function findFile(name){const q=encodeURIComponent("name='"+name+"'");const r=await(await gf(API+'/drive/v3/files?spaces=appDataFolder&fields=files(id,name)&q='+q)).json();return r.files&&r.files[0]?r.files[0].id:null}
async function upload(name,body,type,id){
 if(id)return(await gf(API+'/upload/drive/v3/files/'+id+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':type},body})).json();
 const b='semua'+Date.now(),mt=JSON.stringify({name,parents:['appDataFolder']});
 const blob=new Blob(['--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+mt+'\r\n--'+b+'\r\nContent-Type: '+type+'\r\n\r\n',body,'\r\n--'+b+'--'],{type:'multipart/related; boundary='+b});
 return(await gf(API+'/upload/drive/v3/files?uploadType=multipart',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:blob})).json()}
async function sync(){
 if(!tok||busy)return;busy=true;L.status('busy');const t0=Date.now(),stale=()=>(+localStorage.getItem('semualah-wipe')||0)>t0;
 try{
  const m=meta();let fid=await findFile(REMOTE);let rem={v:1,keys:{}};
  if(fid){try{rem=await(await gf(API+'/drive/v3/files/'+fid+'?alt=media')).json()}catch(e){rem={v:1,keys:{}}}}
  rem.keys=rem.keys||{};const wp=+localStorage.getItem('semualah-wipe')||0;
  /* after "Start fresh": remove the old backup and photos from Drive instead of bringing them back */
  if(wp&&fid&&(Date.parse(rem.at||0)||0)<wp){const r=await(await gf(API+'/drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=files(id,name)')).json();
   for(const f of r.files||[])if(f.name!=='pocketwise.json')await gf(API+'/drive/v3/files/'+f.id,{method:'DELETE'});fid=null;rem={v:1,keys:{}};m.up=[]}
  /* after the 3.0 clean-up: drop the removed apps from the Drive backup and delete their photos */
  let purged=false;if(localStorage.getItem('semualah-purge')){REMOVED_KEYS.forEach(k=>{if(rem.keys[k]){delete rem.keys[k];purged=true}});
   const r=await(await gf(API+'/drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=files(id,name)&q='+encodeURIComponent("name contains 'p-'"))).json();
   for(const f of r.files||[])if(f.name.startsWith('p-'))await gf(API+'/drive/v3/files/'+f.id,{method:'DELETE'});m.up=[]}
  const now=Date.now();let pushed=0,pulled=0,takeDrive=false;
  /* first sync on this phone, and Drive already has different data: ask once which copy to keep */
  if(!m.last&&fid&&SYNC_KEYS.some(k=>k!=='semualah-v1'&&localStorage.getItem(k)!=null&&rem.keys[k]&&hash(rem.keys[k].d)!==hash(localStorage.getItem(k))))
   takeDrive=confirm(SemuaBackup.texts.firstConflict||'Google Drive already has a Rumoka backup. OK = use the Drive copy on this phone. Cancel = keep this phone\'s data and update Drive.');
  for(const k of SYNC_KEYS){const loc=localStorage.getItem(k),h=hash(loc),r=rem.keys[k],rts=r?r.ts:0;
   const localChanged=loc!=null&&h!==m.hash[k]&&!(takeDrive&&r),remoteNewer=rts>(m.ts[k]||0)||(takeDrive&&!!r&&hash(r.d)!==h);
   if(stale())throw new Error('wiped');
   if(remoteNewer&&!localChanged){let d=r.d;if(k==='semualah-v1'){try{const a=JSON.parse(d),b=JSON.parse(loc||'{}');d=JSON.stringify(Object.assign(a,{lang:b.lang||a.lang,hide:b.hide,hello:true}))}catch(e){}}
    localStorage.setItem(k,d);m.hash[k]=hash(d);m.ts[k]=rts;pulled++}
   else if(localChanged){rem.keys[k]={d:loc,ts:now};m.hash[k]=h;m.ts[k]=now;pushed++}}
  if(pushed||purged||!fid){rem.v=1;rem.at=new Date(now).toISOString();await upload(REMOTE,JSON.stringify(rem),'application/json',fid)}
  /* photos: upload new ones once, download any this phone is missing */
  const ids=[],up=new Set(m.up);let remote=null; /* no app keeps photos since 3.0 */
  for(const id of ids){const b=await pGet(id);
   if(b&&!up.has(id)){await upload('p-'+id,b,b.type||'image/jpeg');up.add(id)}
   else if(!b){if(!remote){const r=await(await gf(API+'/drive/v3/files?spaces=appDataFolder&pageSize=1000&fields=files(id,name)&q='+encodeURIComponent("name contains 'p-'"))).json();remote=Object.fromEntries((r.files||[]).map(f=>[f.name,f.id]))}
    const rid=remote['p-'+id];if(rid){const blob=await(await gf(API+'/drive/v3/files/'+rid+'?alt=media')).blob();await pPut(id,blob);up.add(id)}}}
  m.up=[...up];m.last=now;saveMeta(m);localStorage.removeItem('semualah-purge');L.status('done',{pushed,pulled})}
 catch(e){if(tok)L.status('fail')}
 finally{busy=false}}
function autoConnect(){const m=meta();if(!m.on||tok)return;
 const go=()=>{if(!tok&&gInit())client.requestAccessToken({prompt:''})};
 document.addEventListener('click',go,{once:true,capture:true})}

window.SemuaBackup={texts:{},exportAll,importAll,wipe,purge,removedLeft,REMOVED_KEYS,connect,off,sync,autoConnect,meta,hasData,photoIds,
 get connected(){return!!tok},onStatus(fn){L.status=fn},_setToken(t){tok=t}};
})();
