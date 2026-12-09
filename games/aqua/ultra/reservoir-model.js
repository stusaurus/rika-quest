(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.AquaReservoir=make();})(globalThis,()=>{
 'use strict';
 const MAX=24,ENOUGH=20,WINDOW=12,BEAT_MS=390;
 const vents=Object.freeze({sealed:null,low:6,high:26});
 const fresh=()=>({water:MAX,channel:0,spill:0,sideLeak:0,missedChute:0,cycle:0,priorSlow:false,upperObserved:false,steady:0,phase:'idle',won:false,remaining:WINDOW,expired:false});
 function tick(s,{vent='sealed',open=false,aligned=true}={}){
  if(!Object.hasOwn(vents,vent))throw new RangeError('missing seal');
  if(!s.water||s.won||s.expired)return s;
  const left=Number.isInteger(s.remaining)&&s.remaining>=0&&s.remaining<=WINDOW?s.remaining:WINDOW;
  const releasing=open&&!s.expired&&left>0;
  const remaining=left-Number(releasing);
  const connected=vents[vent]!==null&&vents[vent]>s.water;
  const spillAtSide=vent==='low'&&s.water>vents.low?Math.min(2,s.water-vents.low):0;
  const c=s.cycle+1;
  // With only the wide bottom mouth, the cutaway alternates water-out
  // and an air bubble in. A dry upper hole gives air a separate path.
  const pulse=(!releasing?0:connected?Math.min(3,s.water-spillAtSide):c%5===1?Math.min(1,s.water-spillAtSide):0);
  const glug=releasing&&!connected&&c%5===3;
  const steady=releasing&&connected&&vent==='high'&&aligned&&pulse>0?s.steady+1:0;
  const water=s.water-spillAtSide-pulse,channel=s.channel+(aligned?pulse:0),spill=s.spill+spillAtSide+(aligned?0:pulse);
  const upperObserved=s.upperObserved||(steady>=2);
  const priorSlow=s.priorSlow||(glug&&vent==='sealed');
  // The gate reads only the receiving level, not the chosen vent or a lesson flag.
  // At most twelve outlet beats means a shared mouth cannot fill this basin.
  const won=channel>=ENOUGH;
  const expired=!won&&remaining===0;
  return {...s,water,channel,spill,sideLeak:(s.sideLeak??0)+spillAtSide,
   missedChute:(s.missedChute??0)+(aligned?0:pulse),cycle:c,steady,remaining,expired,phase:won||expired?'idle':glug?'bubble':pulse?(aligned?'stream':'spill'):spillAtSide?'side':'idle',
   priorSlow,upperObserved,won};
 }
 const valid=s=>s&&Number.isInteger(s.water)&&Number.isInteger(s.channel)&&Number.isInteger(s.spill)&&[s.water,s.channel,s.spill].every(x=>x>=0&&x<=MAX)&&s.water+s.channel+s.spill===MAX&&
  [s.sideLeak??0,s.missedChute??0].every(n=>Number.isInteger(n)&&n>=0)&&
  (s.sideLeak??0)+(s.missedChute??0)<=s.spill;
 function readDistribution(a){
  if(!Array.isArray(a)||a.length!==4||!a.every(n=>Number.isInteger(n)&&n>=0&&n<=MAX)||
     a.reduce((sum,n)=>sum+n,0)!==MAX)return null;
  return a.slice();
 }
 function distribution(s){
  if(!valid(s)||!Number.isInteger(s.sideLeak)||!Number.isInteger(s.missedChute)||
     s.sideLeak+s.missedChute!==s.spill)return null;
  return readDistribution([s.water,s.channel,s.sideLeak,s.missedChute]);
 }
 // Optional post-clear bench. Two independent starts use the identical side
 // opening; lab volumes never enter the campaign or contribute to its goal.
 function benchRun(level){
  if(!['full','shallow'].includes(level))return null;
  const start=level==='full'?14:4;
  const state=tick({...fresh(),water:start},{vent:'low',open:true,aligned:true});
  return {start,after:state.water,side:state.sideLeak,bottom:state.channel,air:vents.low>start};
 }
 // Keep the side hole still. This optional strip samples the very same
 // small tank, including at the waterline, until air first uses the side hole.
 function benchTimeline(){
  let prev={...fresh(),water:14};
  const frames=[];
  while(prev.water>0&&frames.length<WINDOW){
   const next=tick(prev,{vent:'low',open:true,aligned:true});
   const air=prev.water<vents.low,level=prev.water===vents.low;
   frames.push({start:prev.water,after:next.water,side:next.sideLeak-prev.sideLeak,bottom:next.channel-prev.channel,air,level});
   if(air)break;
   prev=next;
  }
  return frames;
 }
 return {MAX,ENOUGH,WINDOW,BEAT_MS,vents,fresh,tick,valid,readDistribution,distribution,benchRun,benchTimeline};
});
