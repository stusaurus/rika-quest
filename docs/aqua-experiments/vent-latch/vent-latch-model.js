'use strict';
const AquaVentLatch=(()=>{
 const HEIGHT=120, RISE_AT=82, HEAD=103, MM_PER_ATM=10332;
 function inlet(fit,head=HEAD){
  if(!['plain','open','plug','tape'].includes(fit)||!Number.isFinite(head)||head<0||head>HEAD)throw RangeError('inlet');
  if(fit==='open')return Math.min(HEIGHT,head);
  // Equal inlet pressures, with trapped air compressed isothermally:
  // p_inside/p_atm = H/(H-h); water contributes h mm of head.
  let lo=0,hi=HEIGHT-.001;
  for(let i=0;i<32;i++){
   const h=(lo+hi)/2, balance=MM_PER_ATM*(HEIGHT/(HEIGHT-h)-1)+h;
   if(balance<head)lo=h;else hi=h;
  }
  return (lo+hi)/2;
 }
 const newState=()=>({v:1,fit:'plain',attempted:false,latched:false,phase:'release'});
 function valid(s){
  return s?.v===1&&['plain','open','plug','tape'].includes(s.fit)&&typeof s.attempted==='boolean'&&typeof s.latched==='boolean'&&['release','transport','done'].includes(s.phase)
    &&(!s.latched||s.attempted&&s.fit!=='plain')&&(s.phase==='release'||s.latched)
    &&(s.phase!=='done'||s.fit==='plug'||s.fit==='tape')&&(s.phase!=='release'||['plain','open'].includes(s.fit));
 }
 function step(s,event,vessel,M){
  if(!valid(s))throw TypeError('state');
  if(event==='reset')return newState();
  switch(event){
   case 'inlet':return s.phase==='release'?{...s,attempted:true,latched:s.latched||inlet(s.fit)>=RISE_AT}:s;
   case 'pierce':return s.phase==='release'&&s.attempted&&s.fit==='plain'?{...s,fit:'open'}:s;
   case 'remove':return s.phase==='release'&&s.latched?{...s,phase:'transport'}:s;
   case 'plug': case 'tape': case 'open':
    return s.phase==='transport'?{...s,fit:event}:s;
   case 'dock':return s.phase==='transport'&&s.latched&&['plug','tape'].includes(s.fit)&&M.canDeliver(vessel)?{...s,phase:'done'}:s;
   default:return s;
  }
 }
 return {newState,valid,step,inlet,HEIGHT,RISE_AT,HEAD};
})();
if(typeof module!=='undefined')module.exports=AquaVentLatch;else window.AquaVentLatch=AquaVentLatch;
