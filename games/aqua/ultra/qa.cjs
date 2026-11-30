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
