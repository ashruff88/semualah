/* After "Start fresh" (localStorage "semualah-wipe"), a page that was loaded earlier must not save its old data back.
   Reload such pages when they come back into view, and let saves check SemuaStale() first. */
(function(){const T=Date.now();
window.SemuaStale=()=>(+localStorage.getItem('semualah-wipe')||0)>T;
addEventListener('pageshow',e=>{if(e.persisted&&SemuaStale())location.reload()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SemuaStale())location.reload()});
addEventListener('storage',e=>{if(e.key==='semualah-wipe')location.reload()});
})();
