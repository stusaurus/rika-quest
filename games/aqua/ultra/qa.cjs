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
test('arc tilt handles wrapping, a dead center and model collision until the gate actually opens',()=>{
 const o={x:174,y:145};
 A.equal(M.tiltDelta({x:269,y:145},o,{x:174,y:225},0),84);
 A.equal(M.tiltDelta({x:79,y:146},o,{x:79,y:144},0)>0,true);
 A.equal(M.tiltDelta({x:269,y:145},o,{x:177,y:150},0),null);
 const a={...M.fresh(),x:362,y:301},b={x:635,y:301,a:0};
 A.equal(M.traverse(a,b,'plug',false).blocked,true);
 A.equal(M.traverse(a,b,'plug',true).x,635);
});
