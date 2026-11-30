(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.AquaStage2=factory();
})(typeof globalThis==='undefined'?this:globalThis,()=>{
 'use strict';
 const CAP=16,STEP=8;
 const INIT=Object.freeze({water:CAP,air:0,vented:0,spill:0,strokes:0});
 const HANDLE=Object.freeze({travel:0,primed:false});
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function plunger(prior,fraction,finished){
  if(!Number.isFinite(fraction))return {state:prior,release:0};
  const f=clamp(fraction,0,1),travel=f>=.08&&f<=.92?f:f>.92?1:0;
  if(finished&&travel===0&&prior.primed)return {state:{...HANDLE},release:STEP};
  return {state:{travel,primed:prior.primed||travel===1},release:0};
 }
 function stroke(s,dev,extra){
  if(!Number.isInteger(extra)||extra<1||extra>STEP)throw new RangeError('invalid stroke');
  const {tipX,tipY,linked,upright,inletAbove}=dev;
  const under=linked&&upright&&inletAbove&&Number.isFinite(tipX)&&Number.isFinite(tipY)&&Math.abs(tipX-599)<=26&&tipY>=338&&tipY<=382;
  const q=under?Math.min(s.water,extra):0;
  return {water:s.water-q,air:s.air+q,vented:s.vented+(under?extra-q:0),spill:s.spill+(under?0:extra),strokes:s.strokes+1};
 }
 return Object.freeze({CAP,INIT,HANDLE,stroke,plunger,clamp});
});
