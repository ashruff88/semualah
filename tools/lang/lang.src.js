/* Sensen language layer: shows Duito in Bahasa Melayu.
   Reads the shared setting saved by Sensen (localStorage "semualah-v1".lang). */
(function(){
var KEY='semualah-v1';
function getLang(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.lang)return s.lang}catch(e){}return /^ms/i.test(navigator.language||'')?'ms':'en'}
var LANG=getLang();
var API=window.SemuaLang={lang:LANG,
 set:function(l){try{var s=JSON.parse(localStorage.getItem(KEY))||{};s.lang=l;localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}location.reload()},
 toggle:function(){API.set(LANG==='ms'?'en':'ms')},
 t:function(s){return LANG==='ms'?(tr(s)||s):s}};
document.documentElement.setAttribute('data-lang',LANG);
if(LANG!=='ms')return;
document.documentElement.lang='ms';

var D=__DICT__;
var N={};for(var k in D)N[k.replace(/\s+/g,' ').trim()]=D[k];
var MS={Jan:'Jan',Feb:'Feb',Mar:'Mac',Apr:'Apr',May:'Mei',Jun:'Jun',Jul:'Jul',Aug:'Ogo',Sep:'Sep',Oct:'Okt',Nov:'Nov',Dec:'Dis',
 January:'Januari',February:'Februari',March:'Mac',April:'April',June:'Jun',July:'Julai',August:'Ogos',September:'September',October:'Oktober',November:'November',December:'Disember',
 Mon:'Isn',Tue:'Sel',Wed:'Rab',Thu:'Kha',Fri:'Jum',Sat:'Sab',Sun:'Ahd',Monday:'Isnin',Tuesday:'Selasa',Wednesday:'Rabu',Thursday:'Khamis',Friday:'Jumaat',Saturday:'Sabtu',Sunday:'Ahad',
 Today:'Hari ini',Yesterday:'Semalam',Tomorrow:'Esok'};
function mon(s){return s.replace(/\b[A-Z][a-z]{2,8}\b/g,function(w){return MS[w]||w})}
function T(s){return N[s.replace(/\s+/g,' ').trim()]||null}
function TT(s){return T(s)||mon(s)}
var P=[
 [/^Every (\d+) months?$/,'Setiap $1 bulan'],[/^Every (\d+) years?$/,'Setiap $1 tahun'],[/^Every (\d+) weeks?$/,'Setiap $1 minggu'],
 [/^(\d+) days? overdue$/,'Lewat $1 hari'],[/^Due in (\d+) days?$/,'Dalam $1 hari'],[/^In (\d+) days?$/,'Dalam $1 hari'],[/^(\d+) days?$/,'$1 hari'],[/^(\d+) days? left$/,'$1 hari lagi'],
 [/^(\d+) months? left$/,'$1 bulan lagi'],[/^(\d+) months?$/,'$1 bulan'],[/^(\d+) years?$/,'$1 tahun'],[/^(\d+) yrs?$/,'$1 thn'],
 [/^(\d+) home tasks? due$/,'$1 kerja rumah perlu dibuat'],[/^(\d+) tasks? due soon$/,'$1 kerja hampir tiba'],
 [/^(\d+) items · (\d+) tasks · (\d+) records$/,'$1 item · $2 kerja · $3 rekod'],
 [/^(\d+) saved · WhatsApp or call in one tap$/,'$1 disimpan · WhatsApp atau telefon dengan satu ketikan'],
 [/^· (\d+)-step checklist$/,'· senarai semak $1 langkah'],
 [/^(\d+)× at (.+)$/,'$1× pada $2'],
 [/^(.+) old, expected to last ~(\d+) yrs$/,function(m){return mon(m[1]).replace(/yrs?/,'thn')+', dijangka tahan ~'+m[2]+' thn'}],
 [/^Summary of (\w+) (\d{4})$/,function(m){return 'Ringkasan '+(MS[m[1]]||m[1])+' '+m[2]}],
 [/^(\w+) (\d{4}) in review$/,function(m){return 'Ulasan '+(MS[m[1]]||m[1])+' '+m[2]}],
 [/^(\w+) in review$/,function(m){return 'Ulasan '+(MS[m[1]]||m[1])}],
 [/^What is (.+)\?$/,function(m){return 'Apa itu '+(T(m[1])||m[1])+'?'}],
 [/^Theme: (\w+)$/,function(m){return 'Tema: '+({auto:'auto',light:'cerah',dark:'gelap'}[m[1]]||m[1])}],
 [/^Showing (\d{4})\. Change the period to switch year\.$/,'Menunjukkan $1. Tukar tempoh untuk menukar tahun.'],
 [/^Applies to every month of (\d{4})\.$/,'Diguna untuk setiap bulan $1.'],[/^— applied to every month of (\d{4})$/,'— diguna untuk setiap bulan $1'],
 [/^Copy limits to (\d{4})$/,'Salin had ke $1'],[/^(\d{4}) at a glance$/,'$1 sepintas lalu'],[/^(\d{4}) by month$/,'$1 ikut bulan'],[/^(\d{4}) spending by category$/,'Perbelanjaan $1 ikut kategori'],
 [/^Savings rate (\d+)%( · )?$/,'Kadar simpanan $1%$2'],[/^Avg monthly spend (.+)$/,'Purata belanja bulanan $1'],
 [/^(.+) \/ day for (\d+) days? left$/,'$1 / hari untuk $2 hari lagi'],
 [/^(\d+) of (\d+) limits kept(.*)$/,'$1 daripada $2 had dipatuhi$3'],
 [/^(.+) saved of (.+)$/,'$1 disimpan daripada $2'],[/^(.+) saved · target (.+)$/,'$1 disimpan · sasaran $2'],
 [/^of (.+) · (\d+)%$/,'daripada $1 · $2%'],[/^— (.+) spent$/,'— $1 dibelanja'],
 [/^(.+) · paid (.*)$/,function(m){return m[1]+' · dibayar '+mon(m[2])}],
 [/^Monthly (.+)$/,'Bulanan $1'],[/^Fixed fare (.+)$/,'Tambang tetap $1'],
 [/^(\w{3}) (\d{4}) · Fuel (.+) · Toll (.+)$/,function(m){return (MS[m[1]]||m[1])+' '+m[2]+' · Minyak '+m[3]+' · Tol '+m[4]}],
 [/^(.+) · Fuel (.+) · Toll (.+)$/,function(m){return mon(m[1])+' · Minyak '+m[2]+' · Tol '+m[3]}],
 [/^■ (Expenses|Income|Fuel|Toll) (.+)$/,function(m){return '■ '+T(m[1])+' '+m[2]}],
 [/^(.+) is your biggest expense: (.+) \((\d+)% of spending\)\.$/,function(m){return (T(m[1])||m[1])+' ialah perbelanjaan terbesar anda: '+m[2]+' ('+m[3]+'% daripada perbelanjaan).'}],
 [/^(.+) has used (\d+)% of its limit\.$/,function(m){return (T(m[1])||m[1])+' telah guna '+m[2]+'% daripada hadnya.'}],
 [/^Largest expense: (.+) (RM[\d,.\s]+) on (.+)\.$/,function(m){return 'Perbelanjaan terbesar: '+(T(m[1])||m[1])+' '+m[2]+' pada '+mon(m[3])+'.'}],
 [/^Your daily spending is about the same as (.+)\.$/,function(m){return 'Belanja harian anda lebih kurang sama seperti '+(T(m[1])||m[1])+'.'}],
 [/^(\d+) no-spend days?$/,'$1 hari tanpa belanja'],[/^(\d+) transactions imported$/,'$1 transaksi diimport'],
 [/^Overdue by (.+)$/,function(m){return 'Lewat '+TT(m[1])}],[/^Due (.+)$/,function(m){return 'Tarikh akhir '+mon(m[1])}],
 [/^Next: (.+)$/,function(m){return 'Seterusnya: '+mon(m[1])}],[/^Paid: (.+)$/,function(m){return 'Dibayar: '+mon(m[1])}],
 [/^(.+) limit$/,function(m){var x=T(m[1]);return x?'Had '+x:null}],
 [/^Remove (.+)$/,function(m){return 'Buang '+m[1]}],
 [/^Restore (\d+) items, (\d+) tasks and (\d+) records\? This replaces current data\.$/,'Pulihkan $1 item, $2 kerja dan $3 rekod? Ini menggantikan data semasa.'],
 [/^Delete this item\?(.*)$/,function(m){return 'Padam item ini?'+(m[1]?m[1].replace(/Its (\d+) recurring task\(s\) will also be removed\./,' $1 kerja berulangnya juga akan dibuang.'):'')}],
 [/^\. (\d+) more after this\.$/,'. $1 lagi selepas ini.'],
 [/^Phone notifications: (.*)$/,function(m){return 'Pemberitahuan telefon: '+(T(m[1])||m[1])}],
 [/^(\w+) (\d{4})$/,function(m){return MS[m[1]]?MS[m[1]]+' '+m[2]:null}],
 [/^(.+)\. Due in (\d+) days?$/,function(m){return (T(m[1])||m[1])+'. Dalam '+m[2]+' hari'}],
 [/^(.+)\. Due today$/,function(m){return (T(m[1])||m[1])+'. Perlu hari ini'}],[/^(.+)\. Due tomorrow$/,function(m){return (T(m[1])||m[1])+'. Perlu esok'}],
 [/^(.+)\. (\d+) days? overdue$/,function(m){return (T(m[1])||m[1])+'. Lewat '+m[2]+' hari'}],
 [/^Next up is (.+) on (.+)\.$/,function(m){return 'Seterusnya: '+(T(m[1])||m[1])+' pada '+mon(m[2])+'.'}],
 [/^Overdue for (\d+) days?$/,'Lewat $1 hari'],[/^Due for (\d+) days?$/,'Tertunggak $1 hari'],
 [/^In (\d+)d$/,'Dalam $1h'],[/^(\d+)d overdue$/,'Lewat $1h'],[/^Spent in (\d{4})$/,'Dibelanja $1'],
 [/^(?:(.+), )?(every (\d+) months|every (\d+) years|yearly|monthly)$/,function(m){var iv=m[3]?'setiap '+m[3]+' bulan':m[4]?'setiap '+m[4]+' tahun':m[2]==='yearly'?'tahunan':'bulanan';return m[1]?(T(m[1])||m[1])+', '+iv:iv.charAt(0).toUpperCase()+iv.slice(1)}],
 [/^(?:(.+), )?(\w+) on (\d{1,2} \w{3} \d{4})(, DIY| by (.+))?$/i,function(m){var ty=m[2].charAt(0).toUpperCase()+m[2].slice(1).toLowerCase(),tt=T(ty)||ty,s=(m[1]?m[1]+', '+tt.toLowerCase():tt)+' pada '+mon(m[3])+(m[4]?(m[5]?' oleh '+m[5]:', buat sendiri'):'');return s}],
 [/^(\d+) items? · (.+) to pay$/,'$1 item · $2 perlu dibayar'],[/^(\d+) items?$/,'$1 item'],
 [/^(.+) spent & due$/,'$1 dibelanja & perlu dibayar'],[/^(RM.+) budget$/,'Bajet $1'],
 [/^is your biggest expense: (.+) \((\d+)% of spending\)\.$/,'ialah perbelanjaan terbesar anda: $1 ($2% daripada perbelanjaan).'],
 [/^has used (\d+)% of its limit\.$/,'telah guna $1% daripada hadnya.'],
 [/^Version (.+)$/,'Versi $1'],[/^Signed in as (.+)$/,'Log masuk sebagai $1']
];
function tr(s){var r=tr0(s);if(r!=null&&window.SemuaRojak)r=SemuaRojak(r);if(r!=null&&window.KiraName)r=KiraName(r,'ms');return r}
function tr0(s){
 if(!s||!/[A-Za-z]/.test(s))return null;
 var lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0],k=s.trim().replace(/[ \t]+/g,' ');
 if(N[k])return lead+N[k]+trail;
 if(k.indexOf('\n')>=0){var parts=k.split('\n'),ok=true,o=parts.map(function(p){var x=p.trim()?tr0(p):p;if(x==null)ok=false;return x==null?p:x});if(ok)return lead+o.join('\n')+trail}
 var c=k.replace(/\s+/g,' ');if(N[c])return lead+N[c]+trail;
 for(var i=0;i<P.length;i++){var m=c.match(P[i][0]);if(m){var r=typeof P[i][1]==='function'?P[i][1](m):c.replace(P[i][0],P[i][1]);if(r!=null)return lead+r+trail}}
 if(/^[\d\s,.:·\/\-–()A-Za-z]+$/.test(c)){var words=c.match(/[A-Za-z]+/g)||[];if(words.length&&words.every(function(w){return MS[w]||/^(am|pm|km|L)$/.test(w)}))return lead+mon(c).replace(/\bToday\b/,'Hari ini').replace(/\bYesterday\b/,'Semalam')+trail}
 return null}
API.tr=tr;

var done=new WeakMap(),SKIP=/^(SCRIPT|STYLE|TEXTAREA|CODE|PRE|NOSCRIPT)$/,ATTR=['placeholder','aria-label','title','alt'];
function textNode(n){var p=n.parentNode;if(!p||SKIP.test(p.nodeName)||(p.closest&&p.closest('[data-notr],[contenteditable=""],[contenteditable=true]')))return;
 var v=n.nodeValue;if(done.get(n)===v)return;var r=tr(v);
 if(r!=null&&r!==v){if(p.nodeName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.textContent.trim());done.set(n,r);n.nodeValue=r}else done.set(n,v)}
var adone=new WeakMap();
function attrs(el){if(!el.getAttribute||(el.closest&&el.closest('[data-notr]')))return;var m=adone.get(el)||{};
 for(var i=0;i<ATTR.length;i++){var a=ATTR[i],v=el.getAttribute(a);if(v==null||m[a]===v)continue;var r=tr(v);if(r!=null&&r!==v){m[a]=r;el.setAttribute(a,r)}else m[a]=v}adone.set(el,m)}
function walk(root){if(root.nodeType===3)return textNode(root);if(root.nodeType!==1&&root.nodeType!==11&&root.nodeType!==9)return;
 if(root.nodeType===1){attrs(root);if(SKIP.test(root.nodeName))return}
 var w=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,null),n;
 while(n=w.nextNode()){if(n.nodeType===3)textNode(n);else attrs(n)}}
var obs=new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
 if(m.type==='characterData')textNode(m.target);
 else if(m.type==='attributes')attrs(m.target);
 else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j])}
 var t=tr(document.title);if(t&&t!==document.title)document.title=t});
function start(){walk(document.body);var t=tr(document.title);if(t)document.title=t;
 obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
var A=window.alert,C=window.confirm,Pr=window.prompt;
window.alert=function(s){return A.call(window,tr(String(s))||s)};
window.confirm=function(s){return C.call(window,tr(String(s))||s)};
window.prompt=function(s,d){return Pr.call(window,tr(String(s))||s,d)};
})();
