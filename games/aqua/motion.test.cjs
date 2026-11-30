const {test}=require('node:test'), A=require('node:assert/strict');
const m=require('./motion.js');
test('A fast drag never crosses the stone, in either direction',()=>{
 for(const x of [180,850]){
  const p=m.sweep({x,y:145},1000-x,145,0,true);
  A.equal(p.passed,false); A.ok(x<500?p.x<=411:p.x>=589);
 }
});
test('A single long movement under the opening can cross, then lift',()=>{
 let p=m.sweep({x:180,y:383},850,383,0,true);
 A.ok(p.x>840);A.equal(p.passed,true);A.ok(m.fits(p.x,p.y,0,true));
 p=m.sweep(p,850,145,0,true);A.ok(p.y<146);
});
test('An angled vessel cannot tunnel through the too-short opening',()=>{
 const p=m.sweep({x:180,y:380},850,380,45,true);
 A.equal(p.passed,false);A.ok(p.x<500);
 A.equal(m.fits(500,383,45,true),false);
});
test('Diagonal drag and fixed wall remains clear; splash practice has no wall',()=>{
 const p=m.sweep({x:180,y:145},850,380,0,true);
 A.ok(m.fits(p.x,p.y,0,true));
 const u=m.sweep({x:180,y:145},850,145,0,false);
 A.ok(u.x>840);A.equal(u.passed,false);
});
