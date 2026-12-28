/* Sensen casual Malay: turns formal BM strings into everyday rojak. Used by every app when the language is Bahasa Melayu. */
(function(){
const R=[[/\bAnda\b/g,'Kau'],[/\banda\b/g,'kau'],[/\bIni\b/g,'Ni'],[/\bini\b/g,'ni'],[/\bTidak\b/g,'Tak'],[/\btidak\b/g,'tak'],[/\bTiada\b/g,'Takde'],[/\btiada\b/g,'takde'],
 [/\bSudah\b/g,'Dah'],[/\bsudah\b/g,'dah'],[/\bsahaja\b/g,'je'],[/\b(hendak|mahu)\b/g,'nak'],[/\bseperti\b/g,'macam'],[/\bKemas kini\b/g,'Update'],[/\bkemas kini\b/g,'update'],[/\bDikemas kini\b/g,'Dah update'],
 [/\bSandaran\b/g,'Backup'],[/\bsandaran\b/g,'backup'],[/\bTetapan\b/g,'Setting'],[/\bLihat\b/g,'Tengok'],[/\blihat\b/g,'tengok'],[/\bKetik\b/g,'Tekan'],[/\bketik\b/g,'tekan'],
 [/\bkerana\b/g,'sebab'],[/\bbagaimana\b/g,'macam mana'],[/\bKembali ke\b/g,'Balik'],[/\bBuat asal\b/g,'Undo'],[/\bDipadam\b/g,'Dah padam'],[/\bDisimpan\b/g,'Dah save'],[/\bDitambah\b/g,'Dah tambah'],[/\bPulih dari\b/g,'Restore dari'],
 [/\bRelief\b/g,'Pelepasan'],[/\brelief\b/g,'pelepasan'], [/\bsebentar\b/g,'kejap'],[/\bsemasa\b/g,'masa'],[/\bmelebihi\b/g,'lebih dari'],[/\bdaripada\b/g,'dari']];
window.SemuaRojak=s=>typeof s==='string'?R.reduce((a,[re,b])=>a.replace(re,b),s):s;
window.SemuaRojakAll=o=>{for(const k in o)if(typeof o[k]==='string')o[k]=SemuaRojak(o[k]);return o};
})();
/* Sensen 4.0: one app, plain feature names. Older strings still mention the old app names; swap them per language. */
(function(){
const N={en:[['Sensen','Sensen'],['Duito','Expenses'],['Jalo','Fuel & Toll'],['Bilo','Bills'],['Duro','Bonus'],['Lepi','Tax & Zakat']],
 ms:[['Sensen','Sensen'],['Duito','Belanja'],['Jalo','Minyak & Tol'],['Bilo','Bil'],['Duro','Bonus'],['Lepi','Cukai & Zakat']]};
window.KiraName=(s,l)=>typeof s==='string'?N[l==='ms'?'ms':'en'].reduce((a,[o,n])=>a.replace(new RegExp('\\b'+o+'\\b','g'),n),s):s;
window.KiraNamesAll=(o,l)=>{if(o)for(const k in o)if(typeof o[k]==='string')o[k]=KiraName(o[k],l);return o};
})();
