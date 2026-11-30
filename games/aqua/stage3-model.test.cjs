const test=require('node:test');const a=require('node:assert/strict');
const {inspect,STOP}=require('./stage3-model.js');
test('same marked push with output latched: water moves only very little, air pushes in further',()=>{
 const air=inspect({material:'air',latched:true,requested:STOP});
 const water=inspect({material:'water',latched:true,requested:STOP});
 a.equal(air.output,0);a.equal(water.output,0);
 a.ok(air.input>water.input);a.ok(water.input>0);
});
test('air still transfers some motion under the chosen load, no categorical claim it cannot lift',()=>{
 const check=material=>inspect({material,latched:false,requested:STOP});
 a.equal(check('air').output,20);a.equal(check('water').output,53);a.equal(check('air').goal,false);a.equal(check('water').goal,true);
});
test('disconnected or invalid choice cannot restore lift',()=>{
 a.equal(inspect({material:'water',requested:STOP,linked:false,latched:false}).output,0);
 a.throws(()=>inspect({material:'mystery',requested:STOP}),RangeError);
});
