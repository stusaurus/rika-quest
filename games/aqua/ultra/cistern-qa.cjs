const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./cistern-model.js');
function settle(s,n=240){for(let i=0;i<n;i++){s=M.tick(s,.016);A.ok(M.validLedger(s));}return s;}
test('air only from a full inward pump stroke following a full outward stroke',()=>{
 let s=M.handle(M.HANDLE,.6,true);A.equal(s.discharge,false);
 s=M.handle(s.state,1,true);A.equal(s.discharge,false);
 s=M.handle(s.state,.35,true);A.equal(s.discharge,false);
 s=M.handle(s.state,0,true);A.equal(s.discharge,true);
 A.equal(M.handle(s.state,0,true).discharge,false);
});
test('bubbles must rise up through the opening, not teleport directly into the cup',()=>{
 const a=M.pump(M.initial(),{linked:true,x:600,y:370});A.equal(a.air,0);A.equal(a.bubbles.length,4);
 const b=settle(a);A.equal(b.air,8);A.equal(b.water,8);A.equal(b.won,false);
 const c=settle(M.pump(b,{linked:true,x:608,y:362}));A.equal(c.water,0);A.equal(c.won,true);
 const d=settle(M.pump(c,{linked:true,x:600,y:365}));A.equal(d.vented,8);A.equal(d.air,16);
});
test('detached, above-surface and under-water but beside or above the opening all leave inside water unchanged',()=>{
 for(const tip of [{linked:false,x:600,y:365},{linked:true,x:600,y:190},{linked:true,x:470,y:365},{linked:true,x:600,y:317}]){
  const s=settle(M.pump(M.initial(),tip));A.equal(s.water,16);A.equal(s.air,0);A.equal(s.vented,8);A.equal(s.won,false);
 }
});
test('mouth edge can catch some bubbles, independent of time-step size and without losing air accounting',()=>{
 const fresh=M.pump(M.initial(),{linked:true,x:549,y:360});
 const a=settle(fresh);A.ok(a.air>0&&a.air<8);
 let b=fresh;for(let i=0;i<60;i++)b=M.tick(b,.07);A.equal(a.air,b.air);A.ok(M.validLedger(b));
});
