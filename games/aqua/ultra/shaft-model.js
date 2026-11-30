(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.AquaShaft=factory();
})(typeof globalThis==='undefined'?this:globalThis,()=>{
 'use strict';
 // Teaching model: equal-area pistons, fixed counterweight load, simplified
 // pressure/displacement response. Water's tiny response is mostly seal flex.
 const STROKE=56,LANDING=45,LOAD=.62;
 const MEDIUM=Object.freeze({air:38,water:1.65});
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function medium(key){if(!Object.hasOwn(MEDIUM,key))throw new RangeError('unknown chamber fluid');return MEDIUM[key];}
 function atForce(mode,force) {
  if(!Number.isFinite(force))throw new RangeError('non-finite load');
  const F=clamp(force,0,1),lost=F*medium(mode);
  return {force:F,compressed:lost,remaining:STROKE-lost};
 }
 function drive(mode,requested,{linked=true,locked=false}={}){
  const k=medium(mode);if(!Number.isFinite(requested))throw new RangeError('non-finite input');
  const travel=clamp(requested,0,STROKE);
  if(!linked)return {travel,out:0,compressed:0,force:0,gate:false};
  const compressed=locked?Math.min(travel,k):Math.min(travel,k*LOAD);
  const out=locked?0:travel-compressed;
  return {travel:compressed+out,out,compressed,force:compressed/k,gate:!locked&&out>=LANDING};
 }
 function paired(readings){
  return readings.some(a=>a.medium==='air'&&a.force>=.5&&readings.some(b=>b.medium==='water'&&Math.abs(a.force-b.force)<=.08));
 }
 return {STROKE,LANDING,LOAD,atForce,drive,paired,clamp};
});
