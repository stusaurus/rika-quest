const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./shaft-model.js');
test('same force on locked output compresses air markedly more than water (unit approximation)',()=>{
 const a=M.atForce('air',.8),w=M.atForce('water',.8);
 A.equal(a.force,w.force);A.ok(a.compressed>25&&w.compressed<1.5);A.ok(w.remaining>a.remaining);
 A.equal(M.paired([{medium:'air',force:.9},{medium:'water',force:.2}]),false);
 A.equal(M.paired([{medium:'air',force:.72},{medium:'water',force:.76}]),true);
});
test('under lift load, air transmits some motion but cannot reach the landing; water makes it',()=>{
 const a=M.drive('air',56),w=M.drive('water',56);
 A.ok(a.out>0&&a.out<w.out);A.equal(a.gate,false);A.equal(w.gate,true);
 for(const x of [a,w])A.equal(x.travel,x.compressed+x.out);
});
test('a disconnected circuit never moves, a locked out piston stays pinned, removal of force releases air compression',()=>{
 A.equal(M.drive('water',56,{linked:false}).out,0);
 A.equal(M.drive('water',56,{locked:true}).out,0);
 A.equal(M.atForce('air',0).compressed,0);
 A.throws(()=>M.drive('liquid',30));
});
