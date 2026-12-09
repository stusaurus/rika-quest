const A=require('node:assert/strict'),M=require('./quest-model.js');
const {test}=require('node:test');
test('sealed cup stays dry but the same depth with a vent floods the parchment',()=>{
 const exact={...M.fresh(),y:301};const sealed=M.sim(exact,'plug'),open=M.sim(exact,'open');
 A.ok(sealed.water<open.water);A.equal(sealed.wet,false);A.equal(open.wet,true);
});
test('tape and plug close the same vent, tubing preserves an escape path, and pressure slightly changes captured air volume',()=>{
 const deep={...M.fresh(),y:310};const shallow={...M.fresh(),y:250};
 A.equal(M.sim(deep,'plug').water,M.sim(deep,'tape').water);
 A.ok(M.sim(deep,'tube').water>M.sim(deep,'plug').water);A.ok(M.sim(deep,'plug').water>M.sim(shallow,'plug').water);
});
test('turning the cup loses air; discovery insertion is idempotent',()=>{
 const tilt=M.sim({...M.fresh(),y:260,a:72},'plain');A.ok(tilt.lost>0);
 const a=M.add(M.add(M.init(),'escape'),'escape');A.deepEqual(a.seen,['escape']);
});
test('collision gives a visible witness on the actual face without altering clearance',()=>{
 const a={...M.fresh(),x:380,y:301}, right={...a,x:585}, under={...a,x:478,y:328};
 const l=M.traverse(a,{...a,x:640},'plug'),r=M.traverse(right,{...right,x:300},'plug');
 const u=M.traverse(under,{...under,y:270},'plug');
 A.equal(l.contact.face,'left');A.equal(l.contact.x,458);
 A.equal(r.contact.face,'right');A.equal(r.contact.x,507);
 A.equal(u.contact.face,'bottom');A.equal(u.contact.y,252);
 A.ok([l,r,u].every(q=>q.blocked&&q.contact.y>=55&&q.contact.y<=252));
 A.equal(M.traverse(under,{...under,x:645},'plug').contact,null);
 A.equal(M.traverse(a,{...a,x:640},'plug',true).contact,null);
});
test('a direct fast swipe or near-wall rotation cannot tunnel while a deep route can cross',()=>{
 const a={...M.fresh(),x:382,y:203};const at=M.traverse(a,{x:662,y:203,a:0});A.equal(at.blocked,true);A.ok(at.x<458);
 const deep=M.traverse({...a,y:326},{x:662,y:326,a:0});A.equal(deep.blocked,false);A.equal(deep.x,662);
 const turned=M.traverse({...a,x:405},{x:405,y:203,a:50});A.equal(turned.blocked,true);
});
test('observe matched depths rather than treating any dry and wet trials as a fair comparison',()=>{
 let s=M.init();
 function record(fit,y,a=0){s.fit=fit;s=M.trial(s,M.sim({...M.fresh(),x:343,y,a},fit));}
 record('plug',287);record('open',306);A.equal(!!s.matched,false);
 record('plug',305,12);A.equal(!!s.matched,false);
 record('tape',305);A.equal(s.matched,true);
});
test('a repair finding needs the same depth, angle and grip, even though confounded trials still count as play',()=>{
 let s=M.init();
 const record=(fit,y,a,handle)=>{s={...s,fit,handle};s=M.trial(s,M.sim({...M.fresh(),x:343,y,a},fit));};
 record('open',301,0,true);
 record('plug',303,0,true);A.equal(s.matched,true);A.equal(!!s.repair,false);
 record('plug',301,3,true);A.equal(!!s.repair,false);
 record('plug',301,0,false);A.equal(!!s.repair,false);
 record('plain',301,0,true);A.equal(M.repairComparison(s.trials).controlled,true);A.equal(!!s.repair,false);
 record('tape',301,0,true);A.equal(s.repair,true);A.equal(M.repairComparison(s.trials,{repairOnly:true}).controlled,true);
 A.equal(s.won,false,'notebook evidence never grants delivery');
});

test('arc tilt handles wrapping, a dead center and model collision until the gate actually opens',()=>{
 const o={x:174,y:145};
 A.equal(M.tiltDelta({x:269,y:145},o,{x:174,y:225},0),84);
 A.equal(M.tiltDelta({x:79,y:146},o,{x:79,y:144},0)>0,true);
 A.equal(M.tiltDelta({x:269,y:145},o,{x:177,y:150},0),null);
 const a={...M.fresh(),x:362,y:301},b={x:635,y:301,a:0};
 A.equal(M.traverse(a,b,'plug',false).blocked,true);
 A.equal(M.traverse(a,b,'plug',true).x,635);
});

test('the physical requirement, not a completed notebook, opens the route: repair and replacement pass; vent and tube fail',()=>{
 const points=[{x:330,y:305,a:0},{x:330,y:330,a:0},{x:644,y:330,a:0},{x:655,y:312,a:0}];
 for(const [fit,expected] of [['plain',true],['plug',true],['tape',true],['open',false],['tube',false]]){
  let r=M.fresh();
  for(const p of points)r=M.traverse(r,p,fit);
  A.equal(M.canDeliver(r),expected,fit);
 }
 A.equal(M.canDeliver(M.sim({...M.fresh(),x:616,y:328,a:0},'plug')),false);
 A.equal(M.canDeliver({...M.sim({...M.fresh(),x:659,y:328,a:0},'plug'),blocked:true}),false);
});
test('after a valid delivery, comparing at the gauge is still available',()=>{
 let s={...M.init(),won:true,fit:'open'};
 s=M.trial(s,M.sim({...M.fresh(),x:343,y:301,a:0},'open'));
 s={...s,fit:'plain'};
 s=M.trial(s,M.sim({...M.fresh(),x:343,y:301,a:0},'plain'));
 A.equal(s.matched,true);A.equal(s.won,true);
});

test('a check-valved air supply can expel water, but cannot make wet parchment dry',()=>{
 const shallow=M.traverse(M.fresh(),{x:343,y:241,a:0},'tube');
 A.equal(M.canConnectFeed(shallow),true);
 A.equal(M.canConnectFeed(M.sim(M.fresh(),'tube')),false);
 A.equal(M.canConnectFeed({...shallow,wet:true}),false);
 const cross=q=>M.traverse(M.traverse(q,{x:343,y:328,a:0},'feed'),{x:659,y:328,a:0},'feed');
 A.equal(M.canDeliver(cross(shallow)),false);
 const first=M.pump(shallow),second=M.pump(first),third=M.pump(second);
 A.ok(first.water<shallow.water);A.ok(second.water<first.water);A.ok(third.water<=second.water);
 A.equal(M.canDeliver(cross(third)),true);
 A.equal(M.pump({...shallow,wet:true}).wet,true);
 const noHose=M.traverse(third,{x:343,y:327,a:0},'tube');A.equal(noHose.wet,true);
});

test('escape focus distinguishes dry air from underwater bubbles without marking a sealed vessel',()=>{
 const open=M.traverse(M.fresh(),{x:320,y:253,a:0},'open');
 A.deepEqual(M.escapeClue(open),{x:320,y:197,medium:'air'});
 const closed=M.traverse(M.fresh(),{x:320,y:253,a:0},'plug');
 A.equal(M.escapeClue(closed),null);
 A.equal(M.escapeClue({...open,exit:[300,M.TOP+8]}).medium,'water');
 A.equal(M.escapeClue({...closed,edge:M.TOP,lost:M.full*.3}),null);
 A.equal(M.escapeClue({...open,lost:0}),null);
});

test('a combined plunge and tilt keeps the sampled leak, not the dry final pose exit',()=>{
 const base=M.sim({...M.fresh(),x:343,y:170,a:0},'open');
 const end={x:343,y:205,a:-80},final=M.traverse(base,end,'open');
 A.equal(base.wet,false);
 A.equal(final.wet,true);
 A.ok(final.lost>M.full*.03);
 A.notDeepEqual(final.exit,final.vent,'the final geometric exit is the rim');
 A.deepEqual({port:final.escapeSample?.port,medium:final.escapeSample?.medium},{port:'top',medium:'air'});
 A.ok(Math.hypot(final.exit[0]-final.escapeSample.x,final.exit[1]-final.escapeSample.y)>20);
 A.equal(M.traverse(final,{x:343,y:155,a:-80},'open').escapeSample,null,'lifting cannot replay a prior leak');
 const sealed=M.traverse(M.fresh(),{x:343,y:301,a:0},'plug');
 A.equal(sealed.escapeSample,null);
 const tipped=M.traverse(sealed,{x:343,y:301,a:72},'plug');
 A.deepEqual({port:tipped.escapeSample?.port,medium:tipped.escapeSample?.medium},{port:'rim',medium:'water'});
});

test('previous comparison depth points to the newest legitimate matching experiment only',()=>{
 const empty=M.init();A.equal(M.comparisonDepth(empty),null);
 const trials=[{kind:'dry',depth:300,fit:'tape'},{kind:'wet',depth:303,fit:'open'},{kind:'wet',depth:315,fit:'tube'},{kind:'wet',depth:999,fit:'open'}];
 A.equal(M.comparisonDepth({...empty,fit:'tape',trials}),315);
 A.equal(M.comparisonDepth({...empty,fit:'open',trials}),300);
});

test('the exterior surface glints only where the real glass outline meets the surface',()=>{
 const from=M.fresh(),at={...from,y:220};
 A.equal(M.surfaceContact(from),null);
 A.equal(M.surfaceContact({...at,y:300}),null);
 const straight=M.surfaceContact(at);A.ok(straight[0]<174&&straight[1]>174);
 A.ok(Math.abs(348-straight[0]-straight[1])<1e-7);
 const tilted=M.surfaceContact({...at,a:35});
 A.ok(tilted[0]<tilted[1]&&Math.abs(tilted[0]+tilted[1]-348)>1);
 A.deepEqual(M.surfaceContact(M.sim(at,'plain')),M.surfaceContact(M.sim(at,'open')));
 A.equal(M.surfaceContact({...at,y:157}),null);
});
test('the same closed cup stays dry upright but loses its air when turned, independently of the repair',()=>{
 for(const fit of ['plug','tape','plain']){
  const ready=M.traverse(M.fresh(),{x:343,y:301,a:0},fit);
  const tipped=M.traverse(ready,{x:343,y:301,a:72},fit);
  A.equal(ready.wet,false);
  A.equal(tipped.wet,true);
  A.equal(M.escapeClue(tipped).medium,'water');
  const observation=M.turnComparison(ready,tipped,fit);
  A.equal(observation.fit,fit);A.equal(observation.angle,72);
  A.ok(M.validTurnViews(observation.views));
  A.ok(M.validTurnMouth(observation));
  A.equal(M.validTurnMouth({...observation,mouth:null}),false);
  A.equal(M.validTurnMouth({...observation,mouth:[100,35]}),false);
  A.equal(M.validTurnMouth({...observation,mouth:[0,90]}),false);
  const [first,second]=observation.views;
  A.ok(M.area(first.inside)<M.full*.14);
  A.ok(M.area(second.inside)>M.full*.60);
  A.equal(second.level[0][1],second.level[1][1]);
  A.notDeepEqual(first.edge,second.edge);
  const tampered=structuredClone(observation.views);tampered[1].level[1][1]+=5;
  A.equal(M.validTurnViews(tampered),false);
  A.equal(M.validTurnViews(undefined),false);
  A.equal(M.turnComparison(ready,{...tipped,y:308},fit),null);
  A.equal(M.turnComparison(ready,{...tipped,gas:ready.gas},fit),null);
  A.equal(M.turnComparison(tipped,ready,fit),null);
  A.equal(M.turnComparison(ready,{...tipped,blocked:true},fit),null);
  A.equal(M.turnComparison(ready,tipped,'open'),null);
  const barely=M.traverse(ready,{x:343,y:301,a:25},fit);
  A.equal(M.turnComparison(ready,barely,fit),null);
 }
});
test('the separate fixed bell displaces air and floods only when its underwater valve opens',()=>{
 const closed=M.bellTrial(false),opened=M.bellTrial(true);
 A.ok(closed.water<.11&&closed.lost===0);
 A.ok(opened.water>.98&&opened.lost>.88);
 A.ok(closed.waterline-opened.waterline>100);
 A.deepEqual(M.bellTrial(false),closed);
});

test('the same-depth notebook plots the observed water rather than an illustrative fill',()=>{
 let s=M.init();
 const sample=(fit,y)=>{
  const r=M.sim({...M.fresh(),x:343,y,a:0},fit);
  s=M.trial({...s,fit},r);
 };
 sample('open',301);sample('plug',303);
 const near=M.repairComparison(s.trials);
 A.equal(near.delta,2);A.equal(near.evidence,true);
 sample('tape',301);
 const pair=M.repairComparison(s.trials);
 A.equal(pair.delta,0);A.equal(pair.dry.fit,'tape');A.equal(pair.wet.fit,'open');
 const water=t=>Math.min(...t.view.inside.map(p=>p[1]));
 A.ok(water(pair.dry)>water(pair.wet)+50);
 A.deepEqual(pair.wet.view.scroll,pair.dry.view.scroll);
 for(const t of [pair.dry,pair.wet])A.equal(t.view.level[0][1],t.view.level[1][1]);
 const old=s.trials.map(({view,...t})=>t);
 A.equal(M.repairComparison(old).evidence,false);
 A.equal(M.repairComparison([{kind:'dry',fit:'plug',depth:310},...old.filter(t=>t.kind==='wet')]),null);
 const fresh=M.trial({...s,trials:old,fit:'open'},M.sim({...M.fresh(),x:343,y:301},'open'));
 A.ok(fresh.trials.find(t=>t.kind==='wet').view,'a repeat can upgrade an older record');
});

test('the handle does not seal the air route and notebook card metadata follows the actual fitted cup',()=>{
 const p={...M.fresh(),x:343,y:301,a:0};
 const wet=M.sim(p,'open'),dry=M.sim(p,'plug');
 A.ok(wet.wet&&!dry.wet);
 const no=M.trial({...M.init(),fit:'open'},wet);
 A.equal(no.trials[0].handle,false);
 const withHandle=M.trial({...no,fit:'open',handle:true},wet);
 A.notEqual(withHandle.trials,no.trials);
 A.equal(withHandle.trials.length,2);
 A.equal(withHandle.trials.at(-1).handle,true);
 A.deepEqual(withHandle.trials.at(-1).view,no.trials[0].view);
 const twice=M.trial({...withHandle,fit:'plug'},dry),matched=M.repairComparison(twice.trials);
 A.ok(matched.evidence);
 A.equal(matched.delta,0);
 A.equal(matched.wet.handle,true);A.equal(matched.dry.handle,true);
 A.equal(matched.controlled,true);A.equal(matched.grip,'same');
 const different=M.repairComparison(no.trials.concat(matched.dry));
 A.equal(different.grip,'changed');A.equal(different.controlled,false);
 const {handle,...untracked}=no.trials[0];
 A.equal(M.repairComparison([untracked,matched.dry]).grip,'unknown');
 const closerWithMismatch={...no.trials[0],depth:301};
 const fair={...matched.wet,depth:301.25};
 A.equal(M.repairComparison([closerWithMismatch,fair,matched.dry]).wet,fair);
 A.equal(M.repairComparison([closerWithMismatch,{...fair,depth:304},matched.dry]).wet,closerWithMismatch);

});

test('contact witness uses the real interior waterline even when tilted, and clears when wet paper is lifted',()=>{
 const p={...M.fresh(),x:343,y:254,a:0},dry=M.sim(p,'plug'),early=M.sim(p,'open'),deep=M.sim({...p,y:301},'open');
 A.equal(M.paperContact(dry),null);
 const shallow=M.paperContact(early),full=M.paperContact(deep);
 A.equal(shallow.edge.length,2);A.equal(full.edge.length,0);
 A.ok(M.area(shallow.wet)>0&&M.area(shallow.wet)<M.area(full.wet));
 const tilted=M.sim({...p,y:260,a:40},'open'),cut=M.paperContact(tilted), surface=Math.min(...tilted.wetPoly.map(p=>p[1]));
 A.equal(cut.edge.length,2);
 for(const [,y] of M.world(tilted.x,tilted.y,tilted.a,cut.edge))A.ok(Math.abs(y-surface)<1e-6);
 const lifted=M.sim({...early,y:145},'open');
 A.equal(lifted.wet,true);A.equal(M.paperContact(lifted),null);
});

test('dry and wet at different angles cannot pass as a one-variable comparison',()=>{
 const p={...M.fresh(),x:343,y:301,a:0};
 const straight=M.trial({...M.init(),fit:'open'},M.sim(p,'open'));
 const angled={...p,a:3};
 const both=M.trial({...straight,fit:'open'},M.sim(angled,'open'));
 A.deepEqual(both.trials.map(t=>t.angle),[0,3]);
 const dry=M.trial({...both,fit:'plug'},M.sim(p,'plug'));
 const fair=M.repairComparison(dry.trials);
 A.equal(fair.angle,'same');A.equal(fair.wet.angle,0);A.equal(fair.controlled,true);
 const conflict=M.repairComparison(dry.trials.filter(t=>t.kind==='dry'||t.angle===3));
 A.equal(conflict.angle,'changed');A.equal(conflict.controlled,false);
 const old=dry.trials.map(({angle,...t})=>t);
 A.equal(M.repairComparison(old).angle,'same');
 A.equal(M.repairComparison(old).controlled,true);
 const textOnly=old.map(({view,...t})=>t);
 A.equal(M.repairComparison(textOnly).angle,'unknown');
 A.equal(M.repairComparison(textOnly).controlled,false);
});

test('a precise retake is not discarded as a duplicate of a near miss',()=>{
 const add=(state,fit,y,a=0)=>M.trial({...state,fit},M.sim({...M.fresh(),x:343,y,a},fit));
 const baseline=add(M.init(),'open',301);
 const first=add(baseline,'tape',301.8);
 A.equal(first.repair,false);
 const aligned=add(first,'tape',301);
 A.equal(aligned.repair,true,'a .8-unit correction must be recorded');
 A.equal(M.repairComparison(aligned.trials).delta,0);
 A.equal(add(aligned,'tape',301).trials,aligned.trials,'an identical retake stays deduplicated');

 const twisted=add(baseline,'plug',301,.8);
 A.equal(twisted.repair,false);
 const corrected=add(twisted,'plug',301,.35);
 A.equal(corrected.repair,true,'a .45-degree correction must be recorded');
 A.equal(M.repairComparison(corrected.trials).angle,'same');
});

test('the brass gauge only seats a nearby upright cup in the observation bay',()=>{
 const r={x:343,y:302.7,a:0};
 A.equal(M.gaugeDepth(r,301),301);
 A.equal(M.gaugeDepth({...r,y:302.7,a:4.01},301),null);
 A.equal(M.gaugeDepth({...r,blocked:true},301),null);
 A.equal(M.gaugeDepth({...r,x:271},301),null);
 A.equal(M.gaugeDepth({...r,x:397},301),null);
 A.equal(M.gaugeDepth({...r,y:304},301),null);
 A.equal(M.gaugeDepth(r,Number.NaN),null);
 A.equal(M.gaugeDepth(r,null),null);
});
test('a brisk sideways cup drag can vent underwater without making careful lowering unstable',()=>{
 A.equal(M.dragLean(2,30,16),0);
 A.equal(M.dragLean(10,0,16),0);
 A.equal(M.dragLean(292/9,0,8),0);
 A.equal(M.dragLean(52,0,100),0);
 A.ok(M.dragLean(-56,0,16)<-60);
 const r=M.sim({...M.fresh(),x:300,y:301},'plug');
 A.equal(r.wet,false);
 const q=M.traverse(r,{x:356,y:301,a:M.dragLean(56,0,16)},'plug');
 A.ok(q.wet);
 A.equal(q.escapeSample?.port,'rim');
 A.equal(q.escapeSample?.medium,'water');
 A.equal(M.traverse(q,{...q,a:0},'plug').wet,true);
});

test('a workshop recheck uses a real upright wet trial, never a different handle or a guessed outcome',()=>{
 const X=require('./quest-model.js'),st={...X.init(),fit:'plug'};
 A.equal(X.workshopRecheck(st),null);
 st.trials=[{kind:'wet',depth:302,angle:0,handle:false,fit:'open'}];A.equal(X.workshopRecheck(st),302);
 A.equal(X.workshopRecheck({...st,handle:true}),null);
 A.equal(X.workshopRecheck({...st,fit:'tube'}),null);
 A.equal(X.workshopRecheck({...st,won:true}),null);
 A.equal(X.workshopRecheck({...st,trials:[...st.trials,{kind:'wet',depth:302,angle:22,handle:false,fit:'open'}]}),null);
 A.equal(X.workshopRecheck({...st,trials:[...st.trials,{kind:'wet',depth:315,angle:1,handle:true,fit:'open'}]}),null);
});
test('a drip comes from the last wet lip when lifted, not from the parchment or a dry move',()=>{
 const before={...M.fresh(),x:300,y:178};
 const after={...before,y:145};
 A.deepEqual(M.lipExit(before,after),{x:300,y:208});
 A.equal(M.lipExit(after,before),null);
 A.equal(M.lipExit(after,{...after,y:143}),null);
 A.equal(M.lipExit(before,{...before,y:191}),null);
 const left=M.lipExit(before,{...after,a:-12,y:145});
 A.ok(left.x<before.x&&left.y<222);
 A.deepEqual(M.lipExit({...before,wet:true},{...after,wet:true}),M.lipExit(before,after));
});

test('gasketed workshop cradle distinguishes a plugged hole from an open tube',()=>{
 A.deepEqual(['plain','open','plug','tape','tube'].map(M.benchAir),['stopped','hole','stopped','stopped','tube']);
 A.equal(M.benchAir('unknown'),null);
});
