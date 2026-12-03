'use strict';
const AquaUltra=(()=>{
 const TOP=222, init=()=>({version:1,actor:12,parts:[],searched:false,introWet:false,fit:'plain',handle:false,seen:[],trials:[],won:false});
 const benchAir=fit=>({plain:'stopped',open:'hole',plug:'stopped',tape:'stopped',tube:'tube'})[fit]??null;
 const options=['plain','open','plug','tape','tube'];
 const copy=s=>({...s,parts:[...s.parts],seen:[...s.seen]});
 function take(s,p){const q=copy(s);if(!q.parts.includes(p))q.parts.push(p);return q}
 function add(s,key){const q=copy(s);if(!q.seen.includes(key))q.seen.push(key);return q}
 function world(x,y,a,points){const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);return points.map(([u,v])=>[x+c*u-s*v,y+s*u+c*v]);}
 function clip(poly,line,above){const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],a=above?p[1]<=line:p[1]>=line,b=above?q[1]<=line:q[1]>=line;if(a)out.push(p);if(a!==b){const t=(line-p[1])/(q[1]-p[1]);out.push([p[0]+(q[0]-p[0])*t,line]);}}return out;}
 function area(p){return Math.abs(p.reduce((n,v,i)=>{const w=p[(i+1)%p.length];return n+v[0]*w[1]-w[0]*v[1]},0))/2;}
 const local=[[-42,-56],[42,-56],[50,61],[-50,61]];
 const parchment=[[-29,-42],[-24,-23],[26,-24],[26,-42]];
 // Draw exterior surface contact on the glass silhouette. This never sets
 // water inside the vessel, wet paper, gate state or the pressure calculation.
 const glassOutline=[[-52,65],[-51,56],[-43,-53],[-34,-61],[34,-61],[43,-53],[51,56],[52,65]];
 function surfaceContact(p) {
  const outline=world(p.x,p.y,p.a,glassOutline);
  if(!outline.some(q=>q[1]<TOP)||!outline.some(q=>q[1]>TOP))return null;
  const xs=clip(outline,TOP,true).filter(q=>q[1]===TOP).map(q=>q[0]);
  if(!xs.length)return null;
  const left=Math.min(...xs),right=Math.max(...xs);
  return right-left>=2?[left,right]:null;
 }
 // Last edge to leave the water. This is an exterior cue; the
 // parchment can be dry and still leave droplets on the glass.
 function lipExit(before,after){
  const rim=p=>world(p.x,p.y,p.a,[[-52,62],[0,63],[52,62]]);
  const prior=rim(before),next=rim(after);
  const n=next.reduce((a,b)=>a[1]>=b[1]?a:b);
  if(Math.max(...prior.map(p=>p[1]))<TOP||n[1]>=TOP||n[1]<TOP-58)return null;
  return {x:n[0],y:n[1]};
 }
 const full=area(local);
 const fresh=()=>({x:174,y:145,a:0,gas:full,wet:false});
 const press=l=>1+Math.max(0,l-TOP)*.00042;
 function sim(prior,fit){
  let {x,y,a,gas,wet}=prior;
  const poly=world(x,y,a,local),paper=world(x,y,a,parchment),mouth=poly.slice(2),edge=Math.min(...mouth.map(q=>q[1]));let lost=0;
  const top=Math.min(...poly.map(q=>q[1])),bottom=Math.max(...poly.map(q=>q[1]));
  let line=bottom;
  const vent=world(x,y,a,[[0,-56]])[0];
  const upperMouth=mouth[0][1]<=mouth[1][1]?mouth[0]:mouth[1];
  const exit=(fit==='open'||fit==='tube')&&vent[1]<=edge?vent:upperMouth;
  if(edge<=TOP){
   line=Math.max(top,Math.min(bottom,TOP));gas=area(clip(poly,line,true));
  }else if((fit==='open'||fit==='tube')&&vent[1]<=TOP){
   line=Math.max(top,Math.min(bottom,TOP));
   const old=gas;gas=area(clip(poly,line,true));lost=Math.max(0,old-gas);
  }else{
   const lim=((fit==='open'||fit==='tube')?Math.min(edge,vent[1]):edge);
   const cap=area(clip(poly,lim,true))*press(lim);
   const old=gas;gas=Math.min(gas,cap);lost=Math.max(0,old-gas);
   let lo=top,hi=bottom;
   for(let k=0;k<24;k++){const p=(lo+hi)/2;if(area(clip(poly,p,true))*press(p)<gas)lo=p;else hi=p;}
   line=(lo+hi)/2;
  }
  const wetPoly=clip(poly,line,false),water=area(wetPoly);
  wet ||= water>25&&paper.some(q=>q[1]>line+1);
  const intersections=[];
  for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%4];if((p[1]-line)*(q[1]-line)<0)intersections.push([p[0]+(q[0]-p[0])*(line-p[1])/(q[1]-p[1]),line]);}
  return {x,y,a,gas,wet,water,wetPoly,intersections,lost,edge,top,vent,exit};
 }
 // Display-only witness: the portion of the parchment actually at or
 // below the modeled *interior* waterline. Historical wet stays separate.
 function paperContact(r){
  if(!r||!(r.water>25)||!r.wetPoly?.length)return null;
  const line=Math.min(...r.wetPoly.map(p=>p[1]));
  const t=r.a*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
  const localize=([x,y])=>{x-=r.x;y-=r.y;return [x*c+y*s,-x*s+y*c]};
  const paper=world(r.x,r.y,r.a,parchment),below=clip(paper,line,false);
  if(below.length<3||area(below)<=1)return null;
  const edge=below.filter(p=>Math.abs(p[1]-line)<.0001).filter((p,i,v)=>v.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<.001)===i);
  return {wet:below.map(localize),edge:edge.length===2?edge.map(localize):[]};
 }
 // Classify the observed escape point without adding visible bubbles in air.
 function escapeClue(r){
  if(!r||!Number.isFinite(r.lost)||r.lost<full*.006||!(r.edge>TOP+2)||!r.exit?.every(Number.isFinite))return null;
  const [x,y]=r.exit;
  return {x,y,medium:y>TOP+2?'water':'air'};
 }
 // The supply line has a check valve. Its intake above the tank draws room air.
 // Pump strokes push air through the top port, displacing water at the open mouth.
 // A wet parchment stays wet even after all the water is expelled.
 function canConnectFeed(r){
  return !r.wet&&r.x<=390&&Math.abs(r.a)<=6&&r.vent?.[1]<TOP-6&&r.edge>TOP+18&&r.water>full*.32;
 }
 function pump(r){
  return sim({...r,gas:r.gas+full*.28},'feed');
 }
 const WALL={left:458,right:507,top:55,bottom:252};
 const hull=p=>world(p.x,p.y,p.a,[[-47,-61],[47,-61],[53,64],[-53,64]]);
 const wallY=poly=>clip(clip(poly,WALL.top,false),WALL.bottom,true);
 function fits(p){
  const q=wallY(hull(p));
  if(q.length===0)return true;
  const left=Math.min(...q.map(x=>x[0])),right=Math.max(...q.map(x=>x[0]));
  return right<=WALL.left||left>=WALL.right;
 }
 // Locate the actual obstructing face in world coordinates. The cue is
 // descriptive only: it does not change collision, angle or physics.
 function wallContact(last,attempt){
  const poly=hull(attempt),prev=wallY(hull(last));
  const q=clip(clip(wallY(poly).map(([x,y])=>[y,x]),WALL.left,false),WALL.right,true).map(([y,x])=>[x,y]);
  if(!q.length)return null;
  const face=prev.length&&prev.every(p=>p[0]<=WALL.left)?'left':
   prev.length&&prev.every(p=>p[0]>=WALL.right)?'right':
   Math.min(...hull(last).map(p=>p[1]))>=WALL.bottom?'bottom':
   Math.max(...hull(last).map(p=>p[1]))<=WALL.top?'top':attempt.x<((WALL.left+WALL.right)/2)?'left':'right';
  const i=face==='left'||face==='right'?0:1, edge=WALL[face],j=1-i;
  const dist=Math.min(...q.map(p=>Math.abs(p[i]-edge)));
  const points=q.filter(p=>Math.abs(p[i]-edge)<dist+.25);
  const v=points.reduce((sum,p)=>sum+p[j],0)/points.length;
  return i===0?{face,x:edge,y:v}:{face,x:v,y:edge};
 }
 function traverse(a,b,fit,openGate=false){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(b.x-a.x)/3,Math.abs(b.y-a.y)/3,Math.abs(b.a-a.a)/2.5)));
  let pos=a,loss=0;
  // Each witness belongs to a sampled pose that actually lost gas. The
  // final pose may have a different exit, or no measurable loss at all.
  const bins=new Map();
  function witness(){
   const hits=[...bins.values()].filter(v=>v.loss>=full*.006);
   if(!hits.length)return null;
   return hits.reduce((a,b)=>a.index>b.index?a:b).sample;
  }
  for(let k=1;k<=n;k++){
   const t=k/n,tryP={...a,x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:a.a+(b.a-a.a)*t};
   if(!openGate&&!fits(tryP))return {...pos,lost:loss,escapeSample:witness(),blocked:true,contact:wallContact(pos,tryP)};
   pos=fit ? sim({...pos,x:tryP.x,y:tryP.y,a:tryP.a},fit) : tryP;
   loss+=pos.lost||0;
   if(fit&&pos.lost>0&&pos.edge>TOP+2){
    const [x,y]=pos.exit,port=pos.exit===pos.vent?'top':'rim',medium=y>TOP+2?'water':'air';
    const key=port+':'+medium, prior=bins.get(key);
    bins.set(key,{loss:(prior?.loss??0)+pos.lost,index:k,sample:{x,y,port,medium}});
   }
  }
  return {...pos,lost:loss,escapeSample:witness(),blocked:false,contact:null};
 }
 // Recover the angle of a legacy observation only from two intact,
 // independent horizontal edges of the saved rigid cup silhouette.
 function measuredAngle(t){
  if(Number.isFinite(t?.angle)&&Math.abs(t.angle)<=4)return t.angle;
  const e=t?.view?.edge;
  if(!Array.isArray(e)||e.length!==8||!e.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
  function tilt(i,j,length){
   const dx=e[j][0]-e[i][0],dy=e[j][1]-e[i][1];
   return Math.abs(Math.hypot(dx,dy)-length)<=.04&&dx>0?Math.atan2(dy,dx)*180/Math.PI:null;
  }
  const a=tilt(3,4,68),b=tilt(0,7,104);
  return a!==null&&b!==null&&Math.abs(a-b)<=.025&&Math.abs(a)<=4.02?a:null;
 }
 // Compare like with like: upright, submerged at nearly the same depth, and beside the gauge.
 function trial(st,r) {
  if(r.blocked||r.x<272||r.x>395||Math.abs(r.a)>4||r.top<TOP+9||r.y>320)return st;
  const kind=['plug','tape','plain'].includes(st.fit)&&!r.wet&&r.water<full*.14?'dry':
   ['open','tube'].includes(st.fit)&&r.wet&&r.water>full*.75?'wet':null;
  if(!kind)return st;
  const handle=st.handle===true,angle=Math.round(r.a*100)/100;
  // Deduplicate only effectively identical samples. A small correction
  // can turn a near miss into a fair pair; never hide it from the notebook.
  const sameSetup=t=>{
   if(t.kind!==kind||t.fit!==st.fit||(typeof t.handle==='boolean'&&t.handle!==handle)||Math.abs(t.depth-r.y)>.04)return false;
   const prev=measuredAngle(t);return prev===null||Math.abs(prev-angle)<=.04;
  };
  const trials=(st.trials??[]).filter(t=>!sameSetup(t));
  if((st.trials??[]).some(t=>sameSetup(t)&&t.handle===handle&&Number.isFinite(t.angle)&&validTurnViews([t.view,t.view])))return st;
  trials.push({kind,depth:r.y,fit:st.fit,handle,angle,view:observedView(r,r.x)});
  const paired=trials.filter(a=>a.kind==='dry'&&trials.some(b=>b.kind==='wet'&&Math.abs(a.depth-b.depth)<=4));
  // A nearby-depth pair is useful to keep exploring, but only a controlled
  // comparison earns the repair finding. A no-hole replacement is another
  // winning design and must not be mislabeled as having plugged a hole.
  const matched=paired.length>0,repair=repairComparison(trials,{repairOnly:true})?.controlled===true;
  return {...st,trials:trials.slice(-32),matched:!!st.matched||matched,repair:!!st.repair||repair};
 }
 // An observed change in the same vessel at the same axle height.
 // Requiring escaped air *and* wet paper avoids awarding a random wrong turn.
 function turnComparison(before,after,fit){
  if(!['plain','plug','tape'].includes(fit)||!before||!after)return null;
  if(before.wet||!after.wet||before.blocked||after.blocked||Math.abs(before.a)>4||Math.abs(after.a)<55)return null;
  if(before.edge<TOP+12||before.water>full*.14||after.edge<TOP+2||after.water<full*.60)return null;
  if(Math.hypot(before.x-after.x,before.y-after.y)>2||before.gas-after.gas<full*.45)return null;
  if(before.x<265||before.x>390||before.y<252||before.y>330)return null;
  const mouth=after.exit?.every(Number.isFinite)?viewPoint(after.exit,before.x):null;
  return {fit,angle:Math.round(after.a),views:[observedView(before,before.x),observedView(after,before.x)],mouth};
 }
 function viewPoint([x,y],origin){
  const exact=n=>Math.round(n*100)/100;
  return [exact(x-origin+100),exact(y-TOP+34)];
 }
 function observedView(r,origin){
  const convert=pts=>pts.map(p=>viewPoint(p,origin));
  return {
   edge:convert(world(r.x,r.y,r.a,glassOutline)),
   inside:convert(r.wetPoly),
   scroll:convert(world(r.x,r.y,r.a,parchment)),
   level:r.intersections.length===2?convert(r.intersections):[],
  };
 }
 // Saved diagrams are observations only. Bad or legacy records retain the
 // written note, but never fabricate geometry or become progress gates.
 function validTurnViews(v){
  const inBounds=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=200&&p[1]>=-32&&p[1]<=231;
  const points=(a,min,max)=>Array.isArray(a)&&a.length>=min&&a.length<=max&&a.every(inBounds);
  return Array.isArray(v)&&v.length===2&&v.every(t=>t&&points(t.edge,8,8)&&points(t.inside,0,6)&&points(t.scroll,4,4)&&
   (points(t.level,0,0)||points(t.level,2,2)&&Math.abs(t.level[0][1]-t.level[1][1])<=.02));
 }
 // Old notes may have water outlines without a saved opening. Never
 // invent a marker; confirm the stored point is on the pictured vessel lip.
 function validTurnMouth(t){
  const p=t?.mouth;
  return validTurnViews(t?.views)&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&
   p[0]>=0&&p[0]<=200&&p[1]>36&&p[1]<=231&&[t.views[1].edge[0],t.views[1].edge[7]].some(
    ([x,y])=>Math.hypot(x-p[0],y-p[1])<=4.51);
 }
 // Preserve different setups at the same gauge; prefer a controlled comparison with evidence.
 function repairComparison(trials,{repairOnly=false}={}){
  if(!Array.isArray(trials))return null;
  let best=null;
  for(let i=trials.length-1;i>=0;i--){
   const dry=trials[i];
   if(dry?.kind!=='dry'||!['plain','plug','tape'].includes(dry.fit)||repairOnly&&dry.fit==='plain'||!Number.isFinite(dry.depth))continue;
   for(let j=trials.length-1;j>=0;j--){
    const wet=trials[j];
    if(wet?.kind!=='wet'||!['open','tube'].includes(wet.fit)||!Number.isFinite(wet.depth))continue;
    const delta=Math.abs(dry.depth-wet.depth), evidence=validTurnViews([dry.view,wet.view]);
    if(delta>4)continue;
    const grip=typeof dry.handle==='boolean'&&typeof wet.handle==='boolean'?(dry.handle===wet.handle?'same':'changed'):'unknown';
    const dryAngle=measuredAngle(dry),wetAngle=measuredAngle(wet);
    const angle=dryAngle!==null&&wetAngle!==null?(Math.abs(dryAngle-wetAngle)<=.5?'same':'changed'):'unknown';
    const controlled=evidence&&delta<=.5&&grip==='same'&&angle==='same';
    if(!best||(controlled&&!best.controlled)||(controlled===best.controlled&&
      (delta<best.delta||delta===best.delta&&(evidence&&!best.evidence||
        evidence===best.evidence&&((grip==='same')+(angle==='same')>(best.grip==='same')+(best.angle==='same'))))))
     best={dry,wet,delta,evidence,grip,angle,controlled};
   }
  }
  return best;
 }
 // A fixed glass bell, with an open lower rim and a separate top valve.
 // Separate from player inventory; opening the valve does not move the bell.
 function bellTrial(vented){
  const initial=sim({...fresh(),x:320,y:315},'plain');
  const r=vented?sim(initial,'open'):initial;
  const boundary=r.wetPoly.length?Math.min(...r.wetPoly.map(k=>k[1])):r.y+61;
  return {waterline:boundary-257,water:r.water/full,lost:r.lost/full};
 }
 // A neutral marker for the most recent opposite setup, not a suggested answer.
 function comparisonDepth(st){
  const expected=['plug','tape','plain'].includes(st.fit)?'wet':'dry';
  for(let i=(st.trials?.length??0)-1;i>=0;i--){
   const row=st.trials[i];
   if(row?.kind===expected&&Number.isFinite(row.depth)&&row.depth>=TOP+65&&row.depth<=320)return row.depth;
  }
  return null;
 }
 // A workshop retest can point to a true, comparable prior attempt, not a solution.
 function workshopRecheck(st){
  if(st.won||!['plug','tape','plain'].includes(st.fit))return null;
  const depth=comparisonDepth(st);
  if(depth===null)return null;
  for(let i=(st.trials?.length??0)-1;i>=0;i--){
   const row=st.trials[i];
   if(row?.kind==='wet'&&row.depth===depth){
    return row.fit==='open'&&row.handle===st.handle&&Number.isFinite(row.angle)&&Math.abs(row.angle)<=4?depth:null;
   }
  }
  return null;
 }
 // The brass ruler seats only a nearly aligned vessel inside the
 // comparison area. This is control assistance, not a physics override.
 function gaugeDepth(r,depth){
  if(!r||r.blocked||!Number.isFinite(depth)||Math.abs(r.a)>4||r.x<272||r.x>395)return null;
  if(depth<TOP+65||depth>320||Math.abs(r.y-depth)>2.65)return null;
  return depth;
 }
 // The water gate responds to a dry delivery, not to following the hint order.
 function canDeliver(r){
  return !r.blocked&&r.x>=617&&r.x<=683&&r.y>=279&&r.y<=333&&Math.abs(r.a)<15&&
   r.edge>TOP+10&&!r.wet&&r.water<full*.22;
 }
 function tiltDelta(start,origin,p,angle0) {
  const phi=q=>Math.atan2(q.y-origin.y,q.x-origin.x)*180/Math.PI;
  const v=phi(p)-phi(start),delta=(v+540)%360-180;
  if(Math.hypot(p.x-origin.x,p.y-origin.y)<14)return null;
  return Math.max(-84,Math.min(84,angle0+delta));
 }
 const safe=s=>s&&s.version===1&&Number.isFinite(s.actor)&&Array.isArray(s.parts)&&Array.isArray(s.seen)&&options.includes(s.fit)&&typeof s.handle==='boolean'&&typeof s.won==='boolean';
 // A sharp sideways pull can tip the glass; small jitter and a vertical
 // lowering stay stable. The normal collision and liquid model owns the result.
 function dragLean(dx,dy,elapsed,previous=0){
  const dt=Math.max(8,Math.min(45,elapsed||16));
  const lateral=Math.max(0,Math.abs(dx)-Math.abs(dy)*.75-35);
  const target=elapsed<=65&&lateral>0?Math.sign(dx)*Math.min(78,lateral*54/dt):0;
  return Math.abs(target)>.8?target:Math.abs(previous)<2?0:previous*.42;
 }
 return {dragLean,TOP,init,benchAir,options,take,add,world,area,clip,surfaceContact,lipExit,fresh,sim,safe,full,escapeClue,paperContact,canConnectFeed,pump,fits,traverse,trial,turnComparison,validTurnViews,validTurnMouth,repairComparison,bellTrial,comparisonDepth,workshopRecheck,gaugeDepth,canDeliver,tiltDelta};
})();
if(typeof module!=='undefined')module.exports=AquaUltra;
else window.AquaUltra=AquaUltra;
