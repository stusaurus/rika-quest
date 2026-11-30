(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaDrain=f()})(globalThis,()=>{
 const MAX=18,LEVELS=Object.freeze({cap:Infinity,lower:4,upper:19}),INITIAL=Object.freeze({tank:MAX,basin:0,sideSpill:0,airAllowance:2,glugs:0});
 function transfer(s,{vent='cap',drain=false}={}){
  if(!Object.hasOwn(LEVELS,vent)||!s)return null;
  const connectedAir=vent!=='cap'&&LEVELS[vent]>s.tank;
  const amount=drain?Math.min(s.tank,connectedAir?3:s.airAllowance>0?1:0):0;
  // A low opening in this illustrated reservoir must leak before it can vent the headspace.
  const spill=vent==='lower'&&s.tank-amount>LEVELS.lower?1:0;
  return {connectedAir,amount,spill};
 }
 function update(s,options={}){
  const info=transfer(s,options);if(!info)return null;
  const {connectedAir,amount,spill}=info,connected=options.connected!==false;
  return {tank:s.tank-amount-spill,basin:s.basin+(connected?amount:0),
   sideSpill:s.sideSpill+spill+(connected?0:amount),
   airAllowance:connectedAir?2:Math.max(0,s.airAllowance-amount),glugs:s.glugs+(amount&&!connectedAir?1:0)};
 }
 const able=s=>s.tank===0&&s.basin>=14;
 function valid(s){return !!s&&Object.keys(INITIAL).every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<=MAX)&&s.tank+s.basin+s.sideSpill===MAX&&s.airAllowance<=2}
 return Object.freeze({MAX,INITIAL,LEVELS,transfer,update,able,valid});
});
