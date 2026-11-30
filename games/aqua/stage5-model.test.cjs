const t=require('node:test');const a=require('node:assert/strict');const {INITIAL,update,able,valid,transfer}=require('./stage5-model.js');
function over(s,opt,n=20){for(let i=0;i<n;i++){s=update(s,opt);a.ok(valid(s));}return s;}
t('covered upper vent starts a small amount and stalls; upper vent above water continues',()=>{
 const sealed=over(INITIAL,{drain:true});a.equal(sealed.tank,16);a.equal(sealed.glugs,2);a.equal(able(sealed),false);
 const clear=over(sealed,{drain:true,vent:'upper'});a.equal(clear.basin,18);a.equal(able(clear),true);
});
t('a wetted side opening spills independently and cannot fake basin progress',()=>{
 const info=transfer(INITIAL,{vent:'lower',drain:false});a.equal(info.amount,0);a.equal(info.spill,1);
 const poor=over(INITIAL,{drain:true,vent:'lower'});a.ok(poor.sideSpill>0);a.equal(able(poor),false);
});
t('closed main outlet with a dry vent does not drain; disconnected outlet cannot fill receiver',()=>{
 const stable=over(INITIAL,{vent:'upper',drain:false});a.deepEqual(stable,INITIAL);
 const spill=over(INITIAL,{drain:true,vent:'upper',connected:false});a.equal(spill.tank,0);a.equal(able(spill),false);
 a.equal(valid({...INITIAL,tank:25}),false);
});
