(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaRestore=f()})(globalThis,()=>{
'use strict';
// Screen states for the fictional water city. No quantitative fluid model is implied.
const CATCH=2;
const INITIAL=Object.freeze({seal:false,vent:false,hose:'none',flow:false,reservoir:9,catchWater:0,turbine:0,garden:0,libraryDry:true,city:false,attempted:false,status:'ready'});
const HOSES=Object.freeze(['none','garden','wheel']);
// Rotation intent for the physically shown three detents. Drag left is
// intentionally neutral; the inlet is not another outlet.
function selectorIntent(dx,dy){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<10)return null;
 if(dy<-Math.abs(dx)*.56)return 'none';
 if(dx>0&&dy<dx*.43)return 'wheel';
 if(dy>0&&dx>=-dy*.25)return 'garden';
 return null;
}
function act(prior,input,value){
 if(prior.city)return prior;
 const s={...prior};
 if(input==='plug'){s.seal=!!value;return s;}
 if(input==='vent'){s.vent=!!value;return s;}
 if(input==='hose'){if(HOSES.includes(value))s.hose=value;return s;}
 if(input==='flow'){s.flow=!!value;if(s.flow)s.attempted=true;return s;}
 if(input==='recover'){
  if(s.flow||!s.catchWater)return prior;
  s.reservoir+=s.catchWater;s.catchWater=0;s.status='recovered';return s;
 }
 if(input==='newWater'){return {...INITIAL,seal:s.seal,vent:s.vent,hose:s.hose}}
 if(input==='tick'){
  if(!s.flow)return s;
  if(!s.reservoir){s.flow=false;s.status='empty';return s;}
  if(!s.vent){s.status='noAir';return s;}
  s.reservoir--;
  if(s.hose==='wheel'){s.turbine=Math.min(5,s.turbine+1);s.status='turning';}
  else if(s.hose==='garden'){s.garden=Math.min(2,s.garden+1);s.status='garden';}
  else {s.catchWater=Math.min(CATCH,s.catchWater+1);s.status='spill';}
  const served=s.hose==='wheel'&&s.turbine>=5||s.hose==='garden'&&s.garden>=2;
  if(!s.seal){s.libraryDry=false;s.status='bookWet';}
  if(s.turbine>=5&&s.garden>=2&&s.libraryDry){s.flow=false;s.city=true;s.status='restored';}
  else if(served&&s.libraryDry){s.flow=false;s.status=s.hose==='wheel'?'wheelReady':'gardenReady';}
  return s;
 }
 return prior;
}
const valid=s=>s&&Object.keys(INITIAL).every(k=>k==='garden'||typeof s[k]===typeof INITIAL[k])&&
 HOSES.includes(s.hose)&&Number.isInteger(s.reservoir)&&s.reservoir>=0&&s.reservoir<=9&&Number.isInteger(s.turbine)&&s.turbine>=0&&s.turbine<=9&&(Number.isInteger(s.garden)&&s.garden>=0&&s.garden<=2||s.garden===null&&s.city)&&Number.isInteger(s.catchWater)&&s.catchWater>=0&&s.catchWater<=CATCH&&s.reservoir+s.catchWater+s.turbine+(s.garden??0)<=9&&
 ['ready','noAir','garden','spill','bookWet','turning','wheelReady','gardenReady','recovered','empty','restored'].includes(s.status)&&(!s.city||s.status==='restored'&&s.libraryDry&&s.turbine>=5&&(s.garden===null||s.garden>=2));
function restore(s){if(!s)return null;const q={...s};if(!Object.hasOwn(q,'catchWater'))q.catchWater=0;if(!Object.hasOwn(q,'garden'))q.garden=q.city?null:0;return valid(q)?q:null;}
function visual(s){
 // The wheel is powered only by a live water route. Stored energy keeps the lamps lit.
 const running=s.flow&&s.vent&&s.reservoir>0&&!s.city;
 const lamps=s.city?3:!s.libraryDry?0:s.turbine>=4?2:s.turbine>=2?1:0;
 // The local flywheel gauge reads delivered water even when the paper is wet.
 return {route:running?s.hose:null,wheel:running&&s.hose==='wheel',power:Math.min(5,s.turbine),lamps,leak:running&&!s.seal};
}
return {INITIAL,CATCH,HOSES,selectorIntent,act,valid,restore,visual};
});
