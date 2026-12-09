const test=require('node:test'),A=require('node:assert/strict'),M=require('./quest-model'),J=require('./journey-model'),C=require('./vent-latch-save');
const dry=(fit='plug')=>M.sim({...M.fresh(),x:650,y:305},fit);
const json=x=>JSON.parse(JSON.stringify(x));
const takeCup=x=>M.take(x,'cup');
const legacy=()=>({...takeCup(M.init()),fit:'tape',actor:57,seen:['escape','tilt'],introWet:true,trials:[{kind:'wet',fit:'open',depth:305}]});
const advance=q=>['inlet','pierce','inlet','remove'].reduce((s,e)=>C.stepEntry(s,e,M),q);
test('legacy empty, partial, and complete are the same objects and preserve stage-map access',()=>{
 for(const q of [M.init(),legacy(),{...legacy(),won:true}]){
  const orig=JSON.stringify(q),loaded=C.load(q,M); A.equal(loaded.kind,'legacy');A.equal(loaded.stage,q);A.equal(JSON.stringify(q),orig);
  const table=new Map([[J.key(0),orig],[J.key(5),JSON.stringify({visited:true})]]);
  const read={getItem:k=>table.get(k)??null};
  const before=J.assess(read,(i,q)=>i===0?(M.safe(q)?q.won&&Array.isArray(q.trials)?2:1:0):q.visited?2:0);
  const after=J.assess(read,(i,q)=>i===0?C.inspect(q,M):q.visited?2:0);
  A.deepEqual(after,before);A.equal(after.frontier,6);
 }
});
test('new run requires a vent even when ordinary paper physics allows delivery',()=>{
 let s=takeCup(C.load(null,M).stage);A.equal(C.load(s,M).kind,'vent');A.equal(M.canDeliver(dry()),true);A.equal(C.mayDeliver(s,dry(),M),false);
 A.equal(C.stepEntry(s,'remove',M),s);A.equal(C.stepEntry(s,'pierce',M),s);
 s=C.stepEntry(s,'inlet',M);A.equal(s.ventLatch.latched,false);A.equal(C.mayCarry(s,M),false);
 s=C.stepEntry(s,'pierce',M);A.equal(s.ventLatch.fit,'open');A.equal(s.fit,'open');
 s=C.stepEntry(s,'inlet',M);A.equal(s.ventLatch.latched,true);A.equal(C.mayCarry(s,M),false);
 s=C.stepEntry(s,'remove',M);A.equal(C.mayCarry(s,M),true);A.equal(s.won,false);
});
test('reload each phase keeps the same vessel and launch point, never grants delivery',()=>{
 let s=takeCup(C.start(M));for(const event of ['inlet','pierce','inlet','remove']){
  s=C.stepEntry(s,event,M);const r=C.load(json(s),M);A.equal(r.kind,'vent');A.deepEqual(r.stage,s);A.deepEqual(r.stage.parts,['cup']);A.equal(r.stage.won,false);
 }
 A.equal(C.mayDeliver(s,dry('plug'),M),true);A.equal(C.mayDeliver(s,dry('tape'),M),true);A.equal(C.mayDeliver(s,dry('open'),M),false);
 A.equal(C.mayDeliver(s,{...dry(),wet:true},M),false);A.equal(C.mayDeliver(s,{...dry(),blocked:true},M),false);
 A.equal(C.mayDeliver(s,{...dry(),a:56},M),false);
 // An existing alternative only passes when the original physics passes.
 A.equal(C.mayDeliver(s,dry('tube'),M),M.canDeliver(dry('tube')));
 const validFed=M.sim({...M.fresh(),x:650,y:305},'feed');
 A.equal(C.mayDeliver({...s,fit:'tube'},validFed,M),M.canDeliver(validFed));
});
test('invalid latch cannot silently switch an unfinished run into legacy bypass',()=>{
 const partial={...legacy(),ventLatch:{v:1,fit:'plain',attempted:false,latched:true,phase:'transport'}};
 const r=C.load(partial,M);A.equal(r.kind,'repair');A.deepEqual(r.stage.trials,partial.trials);A.equal(C.mayDeliver(r.stage,dry(),M),false);A.equal(partial.ventLatch.latched,true);
 const oldWon={...partial,won:true}, review=C.load(oldWon,M);
 A.equal(review.kind,'review');A.equal(review.stage,oldWon);A.equal(C.inspect(oldWon,M),2);A.equal(C.mayDeliver(oldWon,dry(),M),false);
});
test('explicit Stage 1 replay is fresh, but does not remove the next stage or unrelated keys',()=>{
 const existing={...advance(takeCup(C.start(M))),won:true};
 const table=new Map([[J.key(0),JSON.stringify(existing)],[J.key(1),'{"valid":true}'],['preferences','preserve']]);
 const read={getItem:k=>table.get(k)??null};
 table.set(J.key(0),JSON.stringify(C.start(M)));
 const s=J.read(read,J.key(0));A.equal(s.won,false);A.equal(s.ventLatch.phase,'release');A.equal(C.mayDeliver(s,dry(),M),false);
 A.equal(J.read(read,J.key(1)).valid,true);A.equal(table.get('preferences'),'preserve');
});
