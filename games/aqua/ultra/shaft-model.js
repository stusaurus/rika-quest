(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.AquaShaft=factory();
})(typeof globalThis==='undefined'?this:globalThis,()=>{
 'use strict';
 // Teaching model: equal-area pistons, fixed counterweight load, simplified
 // pressure/displacement response. Water's tiny response is mostly seal flex.
 const STROKE=56,LANDING=45,LOAD=.62;
 const PAYLOAD=Object.freeze({stone:LOAD,basket:.20});
 const MEDIUM=Object.freeze({air:38,water:1.65});
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function medium(key){if(!Object.hasOwn(MEDIUM,key))throw new RangeError('unknown chamber fluid');return MEDIUM[key];}
 function atForce(mode,force) {
  if(!Number.isFinite(force))throw new RangeError('non-finite load');
  const F=clamp(force,0,1),lost=F*medium(mode);
  return {force:F,compressed:lost,remaining:STROKE-lost};
 }
 function drive(mode,requested,{linked=true,locked=false,cargo="stone"}={}){
  const k=medium(mode);if(!Number.isFinite(requested))throw new RangeError('non-finite input');
  const travel=clamp(requested,0,STROKE);
  if(!linked)return {travel,out:0,compressed:0,force:0,gate:false};
  const compressed=locked?Math.min(travel,k):Math.min(travel,k*(PAYLOAD[cargo]??LOAD));
  const out=locked?0:travel-compressed;
  return {travel:compressed+out,out,compressed,force:compressed/k,gate:!locked&&out>=LANDING};
 }
 // The scales use 5% detents at release; compare the same detent only.
 const detent=force=>Math.round(clamp(force,0,1)*20)/20;
 function comparison(readings){
  const known=new Map();
  for(const r of readings){
   if(!r||!Number.isFinite(r.force)||!['air','water'].includes(r.medium))continue;
   const f=detent(r.force);if(f<.5)continue;
   const f0=known.get(f)??new Set();known.set(f,f0);f0.add(r.medium);
  }
  const same=[...known].filter(([,parts])=>parts.size===2).sort((a,b)=>b[0]-a[0]);
  if(!same.length)return null;
  const force=same[0][0];
  return {force,air:atForce('air',force),water:atForce('water',force)};
 }
 function oppositeForce(readings,active){
  if(!['air','water'].includes(active)||!Array.isArray(readings))return null;
  for(let i=readings.length-1;i>=0;i--){
   const r=readings[i];
   if(r?.medium===(active==='air'?'water':'air')&&Number.isFinite(r.force)&&detent(r.force)>=.5)return detent(r.force);
  }
  return null;
 }
 const paired=readings=>!!comparison(readings);
 function cargoPair(s){
  if(!Array.isArray(s))return null;
  for(let i=s.length-1;i>=0;i--){
   const a=s[i];
   if(!a||!['air','water'].includes(a.material)||!Object.hasOwn(PAYLOAD,a.cargo)||!Number.isFinite(a.stroke)||a.stroke<.5||a.stroke>1)continue;
   const b=s.slice(0,i).reverse().find(r=>r?.material===a.material&&Object.hasOwn(PAYLOAD,r.cargo)&&r.cargo!==a.cargo&&r.stroke===a.stroke);
   if(b)return {material:a.material,stroke:a.stroke,stone:drive(a.material,a.stroke*STROKE,{cargo:'stone'}),basket:drive(a.material,a.stroke*STROKE,{cargo:'basket'})};
  }
  return null;
 }
 function couplingReadings(rows) {
  return Array.isArray(rows)?rows.filter(q=>q&&typeof q.linked==='boolean'&&Object.hasOwn(MEDIUM,q.material)&&Object.hasOwn(PAYLOAD,q.cargo)&&Number.isFinite(q.stroke)&&q.stroke>=.5&&q.stroke<=1&&q.stroke===detent(q.stroke)).slice(-16):[];
 }
 function couplingPair(rows,material,cargo){
  const seen=new Map();
  for(const q of couplingReadings(rows).reverse()){
   if(q.material!==material||q.cargo!==cargo)continue;
   if(seen.has(q.stroke)&&seen.get(q.stroke)!==q.linked)return {
    stroke:q.stroke,joined:drive(material,q.stroke*STROKE,{cargo}),apart:drive(material,q.stroke*STROKE,{cargo,linked:false})
   };
   seen.set(q.stroke,q.linked);
  }
  return null;
 }
 return {STROKE,LANDING,LOAD,PAYLOAD,couplingReadings,couplingPair,cargoPair,atForce,drive,detent,comparison,paired,oppositeForce,clamp};
});
