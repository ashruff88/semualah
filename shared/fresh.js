/* After "Start fresh" (localStorage "semualah-wipe"), a page that was loaded earlier must not save its old data back.
   Reload such pages when they come back into view, and let saves check SemuaStale() first. */
(function(){const T=Date.now();
window.SemuaStale=()=>(+localStorage.getItem('semualah-wipe')||0)>T;
addEventListener('pageshow',e=>{if(e.persisted&&SemuaStale())location.reload()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SemuaStale())location.reload()});
/* a page left open overnight still thinks it is yesterday: reload when the date changes */
const day=()=>{const d=new Date();return d.getFullYear()*1e4+d.getMonth()*100+d.getDate()},D0=day();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&day()!==D0&&!document.querySelector('dialog[open],.sheet.open,#backdrop.open'))location.reload()});
addEventListener('storage',e=>{if(e.key==='semualah-wipe')location.reload()});
})();
