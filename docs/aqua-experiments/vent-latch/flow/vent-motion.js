((g,f)=>{if(typeof module==='object'&&module.exports)module.exports=f();else g.AquaVentMotion=f();})(globalThis,()=>{
 'use strict';
 const clip=x=>Math.max(0,Math.min(1,x));
 const ease=t=>t*t*(3-2*t);
 // An illustration between measured endpoints, not a time-resolved fluid model.
 function sample(elapsed,duration,h0,target,trigger){
  if(![elapsed,duration,h0,target,trigger].every(Number.isFinite)||duration<=0||h0<0||target<h0||trigger<=0)throw RangeError('invalid display interval');
  const t=clip(elapsed/duration),h=h0+(target-h0)*ease(t);
  // This makes the relation visible without letting presentation open the latch.
  const progress=target>=trigger?ease(clip((h-trigger)/Math.max(.001,target-trigger))):0;
  return {height:h,gate:progress,flow:t===1?0:Math.sin(Math.PI*t)*.88,done:t===1};
 }
 return Object.freeze({sample});
});
