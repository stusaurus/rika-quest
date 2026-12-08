const test=require('node:test'),A=require('node:assert/strict'),F=require('./vent-motion'),L=require('./vent-latch-model');
test('sealed display never crosses the latch mark, animated or instant',()=>{
 const target=L.inlet('plain');
 for(let i=0;i<=520;i+=10){const f=F.sample(i,520,0,target,L.RISE_AT);A.equal(f.gate,0);A.ok(f.height<L.RISE_AT);}
 A.equal(F.sample(520,520,0,target,L.RISE_AT).height,target);
});
test('open display is monotone, gate moves only after the float crosses',()=>{
 let h=0,g=0;
 for(let i=0;i<=800;i+=5){const f=F.sample(i,760,0,L.inlet('open'),L.RISE_AT);A.ok(f.height>=h&&f.gate>=g);if(f.height<=L.RISE_AT)A.equal(f.gate,0);h=f.height;g=f.gate;}
 const f=F.sample(760,760,0,L.inlet('open'),L.RISE_AT);A.deepEqual(f,{height:103,gate:1,flow:0,done:true});
});
