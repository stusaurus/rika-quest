(()=>{'use strict';
const ally=document.querySelector('.companion');
if(!ally)return;
let timer=0;
window.AquaCompanion=(pose='idle',hold=false)=>{
 if(!['idle','inspect','surprise','delight'].includes(pose))return;
 if(ally.dataset.companion===pose&&timer)return;
 clearTimeout(timer);timer=0;
 ally.dataset.companion=pose;
 if(!hold&&pose!=='idle')timer=setTimeout(()=>{ally.dataset.companion='idle';timer=0},pose==='inspect'?1150:1550);
};
})();
