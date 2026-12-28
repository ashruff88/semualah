/* Kira shared kit: storage, language, dates, money, sheets, toast, backup, photo store, Duito inbox. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const TODAY=iso(new Date());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ico=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const S_LOGO='<svg viewBox="0 0 100 100" width="44" height="44" aria-hidden="true"><rect width="100" height="100" rx="23" fill="#2456C8"/><path d="M39 28c0-7 5-11 11-11s11 4 11 11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M24 36v36M76 36v36" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><rect x="29" y="28" width="42" height="15" rx="7" fill="#FFC94A"/><rect x="29" y="46" width="42" height="15" rx="7" fill="#fff"/><rect x="29" y="64" width="42" height="15" rx="7" fill="#8FD6C9"/><rect x="33" y="81" width="34" height="4.5" rx="2.25" fill="#fff" opacity=".85"/></svg>';

function lang(){try{const s=JSON.parse(localStorage.getItem('semualah-v1'));if(s&&(s.lang==='ms'||s.lang==='en'))return s.lang}catch(e){}return /^ms/i.test(navigator.language||'')?'ms':'en'}
const COMMON={
en:{back:'Back to Kira',menu:'Menu',language:'Language',langNow:'English · tap for Bahasa Melayu',backup:'Back up (download file)',restore:'Restore from backup file',cancel:'Cancel',save:'Save',del:'Delete',edit:'Edit',add:'Add',close:'Close',done:'Done',
today:'Today',tomorrow:'Tomorrow',yesterday:'Yesterday',inDays:'In {n} days',late:'{n} days late',daysAgo:'{n} days ago',notes:'Notes',amount:'Amount (RM)',date:'Date',name:'Name',search:'Search',optional:'optional',
cRestore:'Replace current data with this backup?',badFile:'Not a valid backup file.',restored:'Restored',saved:'Saved',deleted:'Deleted',cDel:'Delete this?',alsoPoketlah:'Also add to Duito as an expense',inPoketlah:'Added to Duito',
photos:'Photos',addPhoto:'Add photo',undo:'Undo',updatedBy:'Updated by {n}',sharedT:'Shared with your family',noSave:'Could not save. Storage may be full.',
mon:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],monL:['January','February','March','April','May','June','July','August','September','October','November','December'],dow:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']},
ms:{back:'Kembali ke Kira',menu:'Menu',language:'Bahasa',langNow:'Bahasa Melayu · ketik untuk English',backup:'Sandaran (muat turun fail)',restore:'Pulih dari fail sandaran',cancel:'Batal',save:'Simpan',del:'Padam',edit:'Ubah',add:'Tambah',close:'Tutup',done:'Selesai',
today:'Hari ini',tomorrow:'Esok',yesterday:'Semalam',inDays:'Dalam {n} hari',late:'Lewat {n} hari',daysAgo:'{n} hari lepas',notes:'Nota',amount:'Jumlah (RM)',date:'Tarikh',name:'Nama',search:'Cari',optional:'pilihan',
cRestore:'Ganti data semasa dengan sandaran ini?',badFile:'Bukan fail sandaran yang sah.',restored:'Dipulihkan',saved:'Disimpan',deleted:'Dipadam',cDel:'Padam ini?',alsoPoketlah:'Tambah juga ke Duito sebagai perbelanjaan',inPoketlah:'Ditambah ke Duito',
photos:'Gambar',addPhoto:'Tambah gambar',undo:'Buat asal',updatedBy:'Dikemas kini oleh {n}',sharedT:'Dikongsi dengan keluarga',noSave:'Tidak dapat simpan. Storan mungkin penuh.',
mon:['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'],monL:['Januari','Februari','Mac','April','Mei','Jun','Julai','Ogos','September','Oktober','November','Disember'],dow:['Ahd','Isn','Sel','Rab','Kha','Jum','Sab']}};
/* Casual voice (2.1): overrides the base strings above. */
Object.assign(COMMON.en,{"back": "Back to Kira", "backup": "Back up (download a file)", "restore": "Restore from a backup file", "saved": "Saved", "deleted": "Deleted", "cDel": "Delete this?", "alsoPoketlah": "Also add it to Duito as an expense", "inPoketlah": "Added to Duito", "noSave": "Couldn’t save. Your phone storage might be full.", "updatedBy": "{n} updated this", "sharedT": "Shared with the family"});Object.assign(COMMON.ms,{"back": "Balik Kira", "langNow": "Bahasa Melayu · tekan untuk English", "backup": "Backup (download fail)", "restore": "Restore dari fail backup", "del": "Padam", "edit": "Edit", "done": "Siap", "today": "Hari ni", "inDays": "Lagi {n} hari", "late": "Lambat {n} hari", "daysAgo": "{n} hari lepas", "optional": "kalau ada", "cRestore": "Tukar data sekarang dengan backup ni?", "badFile": "Ni bukan fail backup la.", "restored": "Dah restore", "saved": "Dah save", "deleted": "Dah padam", "cDel": "Padam ni?", "alsoPoketlah": "Masuk sekali dalam Duito sebagai belanja", "inPoketlah": "Dah masuk Duito", "undo": "Undo", "updatedBy": "{n} update benda ni", "sharedT": "Share dengan family", "noSave": "Tak boleh save. Storage phone penuh kot."});

const K={$,$$,esc,ico,iso,parse,TODAY,pad,lang:lang(),D:null,cfg:null,
 uid:()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),
 days:(a,b)=>Math.round((parse(b)-parse(a))/864e5),
 addMonths(s,n){const d=parse(s),day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+Number(n));const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();d.setDate(Math.min(day,last));return iso(d)},
 addDays(s,n){const d=parse(s);d.setDate(d.getDate()+Number(n));return iso(d)},
 num:v=>Math.round((parseFloat(String(v).replace(/[^\d.\-]/g,''))||0)*100)/100,
 fm:n=>'RM '+(+n||0).toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2}),
 fm0:n=>'RM '+Math.round(+n||0).toLocaleString('en-MY'),
 t(k,v={}){const d=(K.cfg&&K.cfg.dict)||{};let s=(d[K.lang]&&d[K.lang][k])??(COMMON[K.lang][k])??(d.en&&d.en[k])??COMMON.en[k]??k;if(typeof s!=='string')return s;return s.replace(/\{(\w+)\}/g,(_,x)=>v[x]??'')},
 fd(s,y){if(!s)return'';const d=parse(s),m=K.t('mon');return d.getDate()+' '+m[d.getMonth()]+((y||d.getFullYear()!==new Date().getFullYear())?' '+d.getFullYear():'')},
 rel(s){const n=K.days(TODAY,s);return n===0?K.t('today'):n===1?K.t('tomorrow'):n===-1?K.t('yesterday'):n>1&&n<=14?K.t('inDays',{n}):n<-1&&n>=-30?K.t('late',{n:-n}):K.fd(s)},
 ageText(dob,at){at=at||TODAY;const a=parse(dob),b=parse(at);let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;if(m<0)return '';const y=Math.floor(m/12),mm=m%12;
  if(K.lang==='ms')return (y?y+' thn ':'')+(mm||!y?mm+' bln':'');return (y?y+' yr'+(y>1?'s ':' '):'')+(mm||!y?mm+' mo':'')},
 ageMonths(dob,at){const a=parse(dob),b=parse(at||TODAY);let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;return m},

 init(cfg){K.cfg=cfg;document.documentElement.lang=K.lang;
  if(K.lang==='ms'&&window.SemuaRojakAll){SemuaRojakAll(COMMON.ms);if(cfg.dict&&cfg.dict.ms)SemuaRojakAll(cfg.dict.ms)}
  if(window.KiraNamesAll){['en','ms'].forEach(l=>{KiraNamesAll(COMMON[l],l);if(cfg.dict)KiraNamesAll(cfg.dict[l],l)});if(cfg.dict&&cfg.dict[K.lang]&&cfg.dict[K.lang].name)cfg.name=cfg.dict[K.lang].name}
  K.reload();
  document.body.style.setProperty('--ac0',cfg.color);document.body.style.setProperty('--acs',cfg.soft);
  const hdr=document.createElement('header');hdr.className='hdr';
  hdr.innerHTML=`<a class="back" href="../index.html" aria-label="${esc(K.t('back'))}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"></path></svg><span>Kira</span></a><b class="mid" aria-hidden="true">${esc(cfg.name)}</b><button class="ib" id="kMenu" aria-label="${esc(K.t('menu'))}">${ico('<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"></circle><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"></circle><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"></circle>')}</button>`;
  const lt=document.createElement('h1');lt.className='lt';lt.textContent=cfg.name;
  $('.wrap').prepend(hdr);hdr.after(lt);
  addEventListener('scroll',()=>hdr.classList.toggle('scrolled',scrollY>40),{passive:true});
  const dlg=document.createElement('dialog');dlg.className='sheet';dlg.id='sheet';document.body.append(dlg);
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();const c=e.target.closest('[data-close]');if(c)dlg.close()});
  const ts=document.createElement('div');ts.className='toast';ts.id='kToast';ts.setAttribute('role','status');document.body.append(ts);
  const f=document.createElement('input');f.type='file';f.accept='application/json,.json';f.hidden=true;f.id='kFile';document.body.append(f);
  f.onchange=()=>{const x=f.files[0];if(!x)return;const r=new FileReader();r.onload=async()=>{try{const o=JSON.parse(r.result);if(o.app!==cfg.key||!o.data)throw 0;if(!confirm(K.t('cRestore')))return;K.D=Object.assign(JSON.parse(JSON.stringify(cfg.def)),o.data);
   if(o.photos)for(const[id,url]of Object.entries(o.photos)){const b=await (await fetch(url)).blob();await K.photo.put(b,id)}K.save();K.sheetClose();cfg.render();K.toast(K.t('restored'))}catch(e){alert(K.t('badFile'))}};r.readAsText(x);f.value=''};
  $('#kMenu').onclick=()=>K.menu();
  if(window.SemuaShare&&SemuaShare.KEYS[cfg.key]){let pending=null;
   const apply=by=>{K.reload();cfg.render();if(by)K.toast(K.t('updatedBy',{n:K.who(by)}))};
   dlg.addEventListener('close',()=>{if(pending!==null){const b=pending;pending=null;apply(b)}});
   SemuaShare.boot([cfg.key],(k,by)=>{if(dlg.open)pending=by||'';else apply(by)});
   SemuaShare.onStatus(s=>{const b=$('#kShare');if(b)b.hidden=!(s==='live')})
   const sb=document.createElement('span');sb.id='kShare';sb.hidden=true;sb.className='pill ok';sb.style.cssText='margin-right:2px';sb.title=K.t('sharedT');sb.innerHTML=ico('<circle cx="9" cy="8" r="3"></circle><circle cx="17" cy="9" r="2.5"></circle><path d="M3 20c.7-3.5 3-5.5 6-5.5s5.3 2 6 5.5M15 15c2.6-.4 5 .9 6 4"></path>').replace('class="i"','class="i" style="width:15px;height:15px"');$('#kMenu').before(sb)}
  const v=document.createElement('footer');v.className='v';v.textContent='Kira 4.0';$('.wrap').append(v);
 },
 reload(){const raw=localStorage.getItem(K.cfg.key);K._snap=raw;try{K.D=Object.assign(JSON.parse(JSON.stringify(K.cfg.def)),JSON.parse(raw)||{})}catch(e){K.D=JSON.parse(JSON.stringify(K.cfg.def))}},
 save(){if(window.SemuaStale&&SemuaStale())return location.reload();try{const cur=localStorage.getItem(K.cfg.key);
  /* the other phone may have changed this app while it was open: merge instead of overwriting */
  if(cur!==K._snap&&cur!=null&&window.SemuaMerge)K.D=Object.assign(JSON.parse(JSON.stringify(K.cfg.def)),SemuaMerge.merge3(K._snap?JSON.parse(K._snap):undefined,K.D,JSON.parse(cur)));
  const s=JSON.stringify(K.D);localStorage.setItem(K.cfg.key,s);K._snap=s;if(window.SemuaShare)SemuaShare.changed(K.cfg.key)}catch(e){K.toast(K.t('noSave'))}},
 who:e=>{const n=String(e||'').split('@')[0].replace(/[._\d]+/g,' ').trim();return n?n[0].toUpperCase()+n.slice(1):''},
 menu(){const items=(K.cfg.menu?K.cfg.menu():[]).map((m,i)=>`<button data-mi="${i}">${m.icon?ico(m.icon):''}<span>${esc(m.label)}${m.sub?`<small>${esc(m.sub)}</small>`:''}</span></button>`).join('');
  K.sheet(`<h3>${esc(K.cfg.name)}</h3><div class="menu">${items}
<button id="kLang">${ico('<circle cx="12" cy="12" r="9"></circle><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path>')}<span>${esc(K.t('language'))}<small>${esc(K.t('langNow'))}</small></span></button>
${K.cfg.noBackup?'':`<button id="kBack">${ico('<path d="M12 4v12M7 11l5 5 5-5M5 20h14"></path>')}<span>${esc(K.t('backup'))}</span></button>
<button id="kRest">${ico('<path d="M12 20V8M7 13l5-5 5 5M5 4h14"></path>')}<span>${esc(K.t('restore'))}</span></button>
`}<a href="../index.html">${ico('<path d="M15 6l-6 6 6 6"></path>')}<span>${esc(K.t('back'))}</span></a></div><div class="btns"><button class="btn ghost" data-close>${esc(K.t('close'))}</button></div>`);
  $$('[data-mi]').forEach(b=>b.onclick=()=>{K.sheetClose();K.cfg.menu()[+b.dataset.mi].fn()});
  $('#kLang').onclick=()=>{try{const s=JSON.parse(localStorage.getItem('semualah-v1'))||{};s.lang=K.lang==='ms'?'en':'ms';localStorage.setItem('semualah-v1',JSON.stringify(s))}catch(e){}location.reload()};
  if(!K.cfg.noBackup){$('#kBack').onclick=()=>K.backup();$('#kRest').onclick=()=>$('#kFile').click()}},
 async backup(){const o={app:K.cfg.key,at:new Date().toISOString(),data:K.D};
  if(K.cfg.photoIds){o.photos={};for(const id of K.cfg.photoIds()){const b=await K.photo.get(id);if(b)o.photos[id]=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b)})}}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download=K.cfg.key.replace(/-v\d+$/,'')+'-backup-'+TODAY+'.json';a.click();K.sheetClose()},
 sheet(html,after){const d=$('#sheet');d.innerHTML='<div class="grab"></div>'+html;d.returnValue='';if(!d.open)d.showModal();if(after)after(d);
  const f=d.querySelector('input:not([type=checkbox]):not([type=file]):not([type=date]),textarea');if(f&&!f.value&&matchMedia('(min-width:640px)').matches)f.focus()},
 sheetClose(){const d=$('#sheet');if(d.open)d.close()},
 toast(m,undo){const t=$('#kToast');t.innerHTML=esc(m)+(undo?`<button>${esc(K.t('undo'))}</button>`:'');t.style.display='flex';if(undo)t.querySelector('button').onclick=()=>{t.style.display='none';undo()};clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',undo?5000:2400)},
 buzz(){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}},
 tabs(el,list,cur,on){el.innerHTML=list.map(([k,l])=>`<button data-tab="${k}" aria-pressed="${k===cur}">${esc(l)}</button>`).join('');el.querySelectorAll('button').forEach(b=>b.onclick=()=>on(b.dataset.tab))},
 /* Duito inbox: Duito imports these when it opens (see poketlah/index.html "Kira inbox"). */
 toPoketlah(x){try{const q=JSON.parse(localStorage.getItem('semualah-inbox')||'[]');q.push(Object.assign({app:K.cfg.name},x));localStorage.setItem('semualah-inbox',JSON.stringify(q))}catch(e){}},
 unPoketlah(id){K.toPoketlah({id,del:true})},
 photo:{db:null,
  open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('semualah-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async put(blob,id){id=id||K.uid();const db=await this.open();await new Promise((res,rej)=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').put(blob,id);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});return id},
  async get(id){const db=await this.open();return new Promise(res=>{const r=db.transaction('p').objectStore('p').get(id);r.onsuccess=()=>res(r.result||null);r.onerror=()=>res(null)})},
  async del(id){const db=await this.open();return new Promise(res=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').delete(id);tx.oncomplete=res;tx.onerror=res})},
  urls:{},async url(id){if(this.urls[id])return this.urls[id];const b=await this.get(id);return b?(this.urls[id]=URL.createObjectURL(b)):''},
  compress(file,max=1600,q=.82){return new Promise((res)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||file),'image/jpeg',q)};img.onerror=()=>res(file);img.src=u})}},
 async fillPhotos(root){for(const el of (root||document).querySelectorAll('img[data-pid]')){if(!el.src||el.src===location.href){const u=await K.photo.url(el.dataset.pid);if(u)el.src=u}}},
 viewPhoto(id){K.photo.url(id).then(u=>{const d=document.createElement('dialog');d.className='sheet';d.style.padding='10px';d.innerHTML=`<img src="${u}" alt="" style="width:100%;max-height:78vh;object-fit:contain;border-radius:14px;display:block"><div class="btns"><button class="btn ghost">${esc(K.t('close'))}</button></div>`;document.body.append(d);d.showModal();d.onclick=e=>{if(e.target===d||e.target.closest('button'))d.close()};d.onclose=()=>d.remove()})}
};
window.K=K;
})();
