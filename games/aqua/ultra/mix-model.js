(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaMix=f()})(globalThis,()=>{
 'use strict';
 const cups=Object.freeze(['water','gold','cup','air']),recipe=Object.freeze({water:2,gold:1});
 // Coordinates describe the finished, visible mouth and fill surface in scene space.
 const APERTURES=Object.freeze({
  water:Object.freeze({x:208,half:39,surface:275,floor:330}),
  gold:Object.freeze({x:438,half:39,surface:275,floor:330}),
  cup:Object.freeze({x:670,half:33,mouth:201,floor:323})
 });
 function locateTip(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return 'air';
  for(const k of ['water','gold']){
   const a=APERTURES[k];
   if(Math.abs(x-a.x)<=a.half&&y>=a.surface&&y<a.floor)return k;
  }
  const c=APERTURES.cup;
  return Math.abs(x-c.x)<=c.half&&y>=c.mouth-14&&y<c.floor?'cup':'air';
 }
 const TIP_BOUNDS=Object.freeze({minX:100,maxX:800,minY:155,maxY:324});
 function position(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return null;
  const b=TIP_BOUNDS;
  return {x:Math.max(b.minX,Math.min(b.maxX,x)),y:Math.max(b.minY,Math.min(b.maxY,y))};
 }
 function savedPose(p){
  const exact=position(p?.x,p?.y);
  return exact&&exact.x===p.x&&exact.y===p.y?exact:null;
 }
 const targetTotal=recipe.water+recipe.gold;
 const measured=n=>Number.isSafeInteger(n*2)&&n>=0;
 const isCounterexample=q=>!!q&&measured(q.water)&&measured(q.gold)&&q.water+q.gold===targetTotal&&q.water!==recipe.water;
 const counterexample=q=>isCounterexample(q)?{water:q.water,gold:q.gold}:null;
 function amountExample(q){
  if(!q||!Number.isSafeInteger(q.water)||!Number.isSafeInteger(q.gold)||q.gold<2||q.water!==2*q.gold)return null;
  return {water:q.water,gold:q.gold};
 }
 const fresh=()=>({water:0,gold:0,escaped:0,drawn:0,dose:1,carried:0,pressed:false,contents:null,wrongAir:false,assaySample:null,assayOverfill:null,splitSample:null,observed:false,won:false,event:'idle'});
 const load=s=>s?.contents?(s.carried??1):0;
 function doseMode(s,amount){
  if(![1,2].includes(amount)||s.contents||s.pressed||s.won)return s;
  return s.dose===amount?s:{...s,dose:amount};
 }
 function sample(q){
  return q&&measured(q.water)&&measured(q.gold)&&q.water+q.gold===targetTotal?{water:q.water,gold:q.gold}:null;
 }
 const canSplit=s=>!!s&&!s.won&&!s.splitSample&&Number.isSafeInteger(s.water)&&Number.isSafeInteger(s.gold)&&s.water+s.gold===targetTotal*2;
 function split(s){
  if(!canSplit(s))return s;
  const water=s.water/2,gold=s.gold/2;
  return {...s,water,gold,escaped:s.escaped+water+gold,splitSample:{water,gold},event:'split'};
 }
 function canReturn(s){
  const q=sample(s?.splitSample);
  return !!q&&!s.won&&s.escaped>=targetTotal&&s.water+s.gold+targetTotal<=2*targetTotal;
 }
 function returnSplit(s){
  if(!canReturn(s))return s;
  const q=sample(s.splitSample);
  return {...s,water:s.water+q.water,gold:s.gold+q.gold,escaped:s.escaped-targetTotal,splitSample:null,event:'return'};
 }
 const valid=s=>s&&['water','gold',null].includes(s.contents)&&['water','gold','escaped','drawn'].every(k=>measured(s[k]))&&Number.isSafeInteger(s.drawn)&&(!s.splitSample||!!sample(s.splitSample)&&s.escaped>=targetTotal)&&[1,2].includes(s.dose??1)&&
  (s.carried===undefined||(s.contents?[1,2].includes(s.carried):s.carried===0))&&s.drawn===s.water+s.gold+s.escaped+load(s);
 function push(s,loc){
  if(!cups.includes(loc)||s.pressed||s.won)return s;
  const liquid=s.contents;const pour=!!liquid&&loc==='cup';
  const q={...s,pressed:true,contents:null,carried:0,event:liquid?(pour?'drop':'lost'):loc==='water'||loc==='gold'?'bubbles':'expelled'};
  if(liquid){
   if(pour)q[liquid]+=load(s);else q.escaped+=load(s);
  }
  return q;
 }
 function release(s,loc){
  if(!cups.includes(loc)||!s.pressed||s.won)return s;
  const liquid=loc==='water'||loc==='gold'?loc:null;
  const amount=liquid?(s.dose??1):0;
  return {...s,pressed:false,contents:liquid,carried:amount,drawn:s.drawn+amount,wrongAir:s.wrongAir||loc==='air',
   observed:s.observed||!!liquid,event:liquid?'draw':loc==='cup'?'resetAir':'air'};
 }
 // Two independently visible measurements: height/total and the recorded
 // proportions of the actual drops. A correct proportion can still overfill.
 function assayReading(s){
  const total=s.water+s.gold, relative=s.water*recipe.gold-s.gold*recipe.water;
  return {amount:total===targetTotal?'match':total<targetTotal?'low':'high',
   ratio:total===0?'empty':relative===0?'match':relative<0?'goldHeavy':'waterHeavy'};
 }
 function check(s){return {...s,won:s.won||(s.observed&&s.water===recipe.water&&s.gold===recipe.gold),assaySample:s.observed?counterexample(s)??counterexample(s.assaySample):null,
  assayOverfill:s.observed?amountExample(s)??amountExample(s.assayOverfill):null,event:'recipe'};}
 function rinse(s){return {...s,water:0,gold:0,escaped:s.escaped+s.water+s.gold,won:false,splitSample:null,event:'rinse'};}
 return {recipe,APERTURES,locateTip,position,savedPose,fresh,push,release,check,rinse,valid,load,doseMode,counterexample,amountExample,assayReading,canSplit,split,canReturn,returnSplit,sample};
});
