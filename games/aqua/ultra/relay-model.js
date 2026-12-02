(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaSignal=f()})(globalThis,()=>{
 'use strict';
 // Fictional fixed signal machine, tokens remain in a closed guide. These
 // normalized values are game balances, not pressures or dimensions.
 const target=Object.freeze({first:[.32,.57],second:[.67,.86]});
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
 function compress({rear=0,front=true,seal=true}={}){
  if(!Number.isFinite(rear))throw new RangeError('invalid piston state');
  const f=clamp(rear,0,1),held=front&&seal;
  return {rear:f,pocket:held?1-.54*f:1,stored:held?Math.max(0,f-.11):0,front,seal};
 }
 function cycle(held,lane){
  const s=compress(held);const region=target[lane];if(!region)throw new RangeError('unknown signal lane');
  const transfer=clamp(s.stored/.89,0,1);
  if(!s.front)return {transfer:0,pulse:false,hit:false,note:'noFront'};
  if(!s.seal)return {transfer:0,pulse:false,hit:false,note:'leak'};
  if(transfer<.12)return {transfer,hit:false,pulse:false,note:'small'};
  const hit=transfer>=region[0]&&transfer<=region[1];
  return {transfer,pulse:true,hit,note:hit?'hit':transfer<region[0]?'short':'over'};
 }
 // A world-space point on the enclosed guide. No projectile leaves the device.
 function track(x,lane){
  x=clamp(x,373,700);const q=clamp((x-567)/71,0,1),r=q*q*(3-2*q);
  return {x,y:219+(lane==='second'?-35:20)*r};
 }
 function pairedVent(prior,next){
  return !!prior&&!!next&&prior.front===true&&next.front===true&&
   typeof prior.seal==='boolean'&&typeof next.seal==='boolean'&&prior.seal!==next.seal&&
   ['first','second'].includes(prior.lane)&&prior.lane===next.lane&&
   Number.isFinite(prior.rear)&&Number.isFinite(next.rear)&&Math.abs(prior.rear-next.rear)<=.026&&
   (prior.seal?prior:next).pulse===true&&(prior.seal?next:prior).pulse===false;
 }
 return {compress,cycle,track,pairedVent};
});
