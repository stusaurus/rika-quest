((g,f)=>{if(typeof module==='object'&&module.exports)module.exports=f(require('./vent-latch-model'));else g.AquaVentSave=f(g.AquaVentLatch);})(globalThis,L=>{
 'use strict';
 const FIELD='ventLatch';
 const has=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const start=M=>({...M.init(),[FIELD]:L.newState()});
 // Reading an old stage must not add evidence, complete an objective or
 // discard existing choices. A deliberate Stage 1 replay starts a new run.
 function load(q,M){
  if(!M.safe(q))return {kind:'new',stage:start(M)};
  if(!has(q,FIELD))return {kind:'legacy',stage:q};
  const l=q[FIELD],valid=L.valid(l)&&(!q.won||l.phase==='transport'||l.phase==='done')&&(l.phase!=='done'||q.won);
  if(valid)return {kind:'vent',stage:q};
  // Keep prior progress and journal separate from the damaged latch record.
  // For unfinished saves, the player can retry the valve; do not grant it.
  if(q.won)return {kind:'review',stage:q};
  return {kind:'repair',stage:{...q,[FIELD]:L.newState()}};
 }
 function inspect(q,M){
  if(!M.safe(q))return 0;
  return q.won&&Array.isArray(q.trials)?2:1;
 }
 function stepEntry(q,event,M){
  if(!M.safe(q)||!has(q,FIELD)||!L.valid(q[FIELD])||q.won||!q.parts.includes('cup'))return q;
  if(!['inlet','pierce','remove'].includes(event))return q;
  const l=L.step(q[FIELD],event,null,M);
  return l===q[FIELD]?q:{...q,...(event==='pierce'?{fit:'open'}:{}),[FIELD]:l};
 }
 function mayCarry(q,M){
  if(!M.safe(q))return false;
  if(!has(q,FIELD))return true;
  return L.valid(q[FIELD])&&['transport','done'].includes(q[FIELD].phase);
 }
 // The physical test remains authoritative. The transport fit in v352
 // includes the tube experiment, so this layer adds no plug-only restriction.
 function mayDeliver(q,immersed,M){
  return !q?.won&&mayCarry(q,M)&&immersed!=null&&M.canDeliver(immersed);
 }
 return Object.freeze({FIELD,start,load,inspect,stepEntry,mayCarry,mayDeliver});
});
