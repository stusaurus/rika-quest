const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./reservoir-model.js');
function run(s,n,opts){for(let i=0;i<n;i++){s=M.tick(s,opts);A.equal(M.valid(s),true);}return s;}
test('the shared bottom route alternates water with air, with capped top',()=>{
 const setup={open:true,vent:'sealed',aligned:true};
 let x=M.fresh();x=M.tick(x,setup);A.equal(x.phase,'stream');A.equal(x.channel,1);
 x=M.tick(x,setup);A.equal(x.phase,'idle');x=M.tick(x,setup);
 A.equal(x.phase,'bubble');A.equal(x.priorSlow,true);
 A.equal(run(x,10,setup).channel,3);
});
test('dry upper vent gives steady flow and wet lower opening spills before it becomes a vent',()=>{
 A.equal(run(M.fresh(),3,{vent:'high',open:true}).channel,9);
 const x=run(M.fresh(),3,{vent:'low',open:true});A.ok(x.spill>=6);A.equal(x.upperObserved,false);
});
test('the gate opens at the actual right-hand level, even on a prepared first attempt',()=>{
 const observed=run(M.fresh(),3,{vent:'sealed',open:true,aligned:true});
 const good=run(observed,12,{vent:'high',open:true,aligned:true});
 A.equal(good.channel,22);A.equal(good.water,2);A.equal(good.won,true);
 A.equal(good.priorSlow,true);A.equal(good.upperObserved,true);
 const ready=run(M.fresh(),7,{vent:'high',open:true,aligned:true});
 A.equal(ready.channel,21);A.equal(ready.won,true);A.equal(ready.priorSlow,false);
 const wrong=run(M.fresh(),12,{vent:'high',open:true,aligned:false});
 A.equal(wrong.won,false);A.equal(wrong.channel,0);A.equal(wrong.spill,24);
});
test('sealed or low-only combinations cannot fill the basin, even with pauses or reconnecting the chute',()=>{
 const start=M.fresh(),todo=[start],seen=new Set();let best=0;
 while(todo.length){
  const s=todo.pop();
  if(s.expired||!s.water)continue;
  const key=[s.water,s.channel,s.spill,s.cycle%5,s.remaining].join();
  if(seen.has(key))continue;seen.add(key);
  for(const vent of ['sealed','low'])for(const aligned of [false,true])for(const open of [false,true]){
   const x=M.tick(s,{vent,open,aligned});A.equal(M.valid(x),true);
   A.equal(x.won,false);best=Math.max(best,x.channel);
   if(open||vent==='low'&&s.water>M.vents.low)todo.push(x);
  }
 }
 A.ok(seen.size>500);A.ok(best<M.ENOUGH);
});
test('closing pauses but never refills the window; time-out freezes the attempt',()=>{
 const route={vent:'sealed',open:true,aligned:true};
 const started=run(M.fresh(),3,route);
 const held=run(started,15,{...route,open:false});
 A.equal(held.remaining,M.WINDOW-3);
 const expired=run(held,M.WINDOW-3,route);
 A.equal(expired.expired,true);A.equal(expired.remaining,0);A.ok(expired.channel>0&&expired.channel<M.ENOUGH);
 A.equal(M.tick(expired,{vent:'high',open:true,aligned:true}),expired);
 A.equal(M.fresh().remaining,M.WINDOW);
});

test('lower leakage and a missed chute conserve water in different physical places',()=>{
 let s=M.fresh();
 s=M.tick(s,{vent:'low',open:false,aligned:true});A.deepEqual([s.channel,s.sideLeak,s.missedChute,s.spill],[0,2,0,2]);A.ok(M.valid(s));
 const a=M.tick(M.fresh(),{vent:'low',open:true,aligned:false});
 A.ok(M.valid(a));A.deepEqual([a.channel,a.sideLeak,a.missedChute,a.spill],[0,2,1,3]);
 const b=M.tick(M.fresh(),{vent:'high',open:true,aligned:false});
 A.ok(M.valid(b));A.deepEqual([b.channel,b.sideLeak,b.missedChute,b.spill],[0,0,3,3]);
 const c=M.tick(M.fresh(),{vent:'high',open:true,aligned:true});
 A.ok(M.valid(c));A.deepEqual([c.channel,c.sideLeak,c.missedChute,c.spill],[3,0,0,0]);
 let old={...s};delete old.sideLeak;delete old.missedChute;
 A.ok(M.valid(old));const d=M.tick(old,{vent:'high',open:true,aligned:false});
 A.deepEqual([d.spill,d.sideLeak,d.missedChute],[5,0,3]);A.ok(M.valid(d));
 A.equal(M.valid({...d,missedChute:6}),false);
});

test('same low opening can be either water exit or air entry relative to water line',()=>{
 const above=M.benchRun('shallow'),below=M.benchRun('full');
 A.deepEqual(above,{start:4,after:1,side:0,bottom:3,air:true});
 A.deepEqual(below,{start:14,after:11,side:2,bottom:1,air:false});
 for(const r of [above,below])A.equal(r.start,r.after+r.side+r.bottom);
 A.equal(M.benchRun('forged'),null);
 A.equal(M.fresh().water,24);A.equal(M.fresh().won,false);
});

test('same side hole crosses the actual waterline over the isolated bench timeline',()=>{
 const {benchTimeline,vents}=require('./reservoir-model.js');
 const rows=benchTimeline();A.equal(rows.length,7);
 A.deepEqual(rows.map(q=>q.after),[11,9,7,6,6,5,2]);
 for(const [i,q] of rows.entries()){
  A.equal(q.start-q.after,q.side+q.bottom);
  A.equal(q.air,q.start<vents.low);A.equal(q.level,q.start===vents.low);
  if(i>0)A.equal(q.start,rows[i-1].after);
  A.ok(!q.side||q.start>vents.low);
 }
 A.equal(rows.at(-1).air,true);A.equal(rows.at(-1).bottom,3);
});

test('the attempt record accounts for all original water without inventing old spill locations',()=>{
 const locked={vent:'sealed',open:true,aligned:false};
 let s=M.fresh();for(let i=0;i<M.WINDOW;i++)s=M.tick(s,locked);
 A.deepEqual(M.distribution(s),[21,0,0,3]);A.equal(s.won,false);
 let q=M.fresh();for(let i=0;i<M.WINDOW;i++)q=M.tick(q,{vent:'high',open:true,aligned:true});
 A.deepEqual(M.distribution(q),[3,21,0,0]);A.equal(q.won,true);
 const old={...s};delete old.missedChute;A.equal(M.distribution(old),null);
 A.equal(M.readDistribution([1,2,3,4]),null);A.equal(M.readDistribution([20,4,-5,5]),null);
 const record=M.distribution(q);record[0]=0;
 A.deepEqual(M.distribution(q),[3,21,0,0]);
});
