const t=require('node:test');const a=require('node:assert/strict');const R=require('./stage4-model.js');
t('near and far switches take distinct positions and aim',()=>{
 a.equal(R.pulse({compress:3,aim:0}).hit,true);
 a.equal(R.pulse({compress:3,aim:1,target:'far'}).tooShort,true);
 a.equal(R.pulse({compress:6,aim:0,target:'far'}).wrongLevel,true);
 a.equal(R.pulse({compress:6,aim:1,target:'far'}).hit,true);
 a.equal(R.pulse({compress:7,aim:1,target:'far'}).tooFar,true);
});
t('unwound and invalid settings never switch on',()=>{
 a.equal(R.pulse().hit,false);for(const p of [{compress:8},{target:'constructor'},{aim:8},{compress:0.5}])a.equal(R.pulse(p),null);
});
