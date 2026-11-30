const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./mix-model');
test('push the bulb to clear air; release only draws liquid if the tip remains in liquid',()=>{
 let s=M.fresh();A.equal(M.release(s,'water'),s);
 s=M.push(s,'air');A.equal(s.event,'expelled');
 s=M.release(s,'air');A.equal(s.contents,null);A.equal(s.wrongAir,true);
 s=M.push(s,'water');A.equal(s.event,'bubbles');s=M.release(s,'water');A.equal(s.contents,'water');A.equal(s.drawn,1);
});
test('two clear droplets and one amber use actual transfer and neither guess nor excess wins',()=>{
 let s=M.fresh();
 for(const k of ['water','water','gold']){
  s=M.release(M.push(s,'air'),k);A.ok(M.valid(s));s=M.release(M.push(s,'cup'),'air');A.ok(M.valid(s));
 }
 A.deepEqual([s.water,s.gold],[2,1]);A.equal(s.won,false);A.equal(M.check(s).won,true);
 const extra=M.push(M.release(M.push(s,'air'),'gold'),'cup');A.equal(M.check(extra).won,false);
 const washed=M.rinse(extra);A.ok(M.valid(washed));A.deepEqual([washed.water,washed.gold],[0,0]);
});
