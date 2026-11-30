(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaLift=f()})(globalThis,()=>{
 const FLUIDS=Object.freeze({air:36,water:3}),STOP=56;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function inspect({material,requested,latched,linked=true}){
  if(!Object.hasOwn(FLUIDS,material)||!Number.isFinite(requested))throw new RangeError('unrealizable chamber inputs');
  const attempt=clamp(requested,0,STOP),squash=FLUIDS[material],input=latched?Math.min(attempt,squash):attempt;
  const output=linked&&!latched?Math.max(0,input-squash):0,compressed=linked?input-output:0;
  return {input,output,compressed,goal:linked&&!latched&&output>=45};
 }
 return Object.freeze({inspect,STOP,FLUIDS,clamp});
});
