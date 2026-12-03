const t=require('node:test');const a=require('node:assert/strict');
const {INITIAL,act,visual,restore}=require('./restore-model.js');
const setup=(s,vals)=>Object.entries(vals).reduce((m,[k,v])=>act(m,k,v),s);
const tick=(s,n=10)=>{for(let i=0;i<n;i++)s=act(s,'tick');return s;};
t('closed vent does not transfer water; reset after a missed conservation run',()=>{
 const p=tick(setup(INITIAL,{flow:true,hose:'wheel'}));a.equal(p.reservoir,9);a.equal(p.status,'noAir');
 const wrong=tick(setup(p,{vent:true,plug:true,hose:'garden'}));a.equal(wrong.reservoir,7);a.equal(wrong.garden,2);a.equal(wrong.city,false);a.equal(wrong.turbine,0);
 a.equal(act(wrong,'newWater').reservoir,9);
});
t('if book is unprotected a correct flow alone will not restore city',()=>{
 const p=tick(setup(INITIAL,{vent:true,hose:'wheel',flow:true}));a.equal(p.city,false);a.equal(p.libraryDry,false);
 const q=act(p,'newWater');a.equal(q.libraryDry,true);a.equal(q.turbine,0);
});
t('two different successful orders, with honest water accounting and only one full clear',()=>{
 const start=setup(INITIAL,{plug:true,vent:true,hose:'wheel',flow:true});
 for(const [first,second,n,m,status] of [['wheel','garden',5,2,'wheelReady'],['garden','wheel',2,5,'gardenReady']]){
  const halfway=tick(setup(start,{hose:first}),n);
  a.equal(halfway.city,false);a.equal(halfway.status,status);a.equal(halfway.flow,false);
  a.equal(halfway.reservoir,9-n);
  const won=tick(setup(halfway,{hose:second,flow:true}),m);
  a.equal(won.turbine,5);a.equal(won.garden,2);a.equal(won.reservoir,2);a.equal(won.city,true);
  a.equal(won.flow,false);a.equal(act(won,'vent',false),won);
  a.deepEqual(visual(won),{route:null,wheel:false,power:5,lamps:3,leak:false});
  a.deepEqual(restore(JSON.parse(JSON.stringify(won))),won);
 }
});
t('water wasted on the disconnected path cannot be used at both destinations',()=>{
 let s=setup(INITIAL,{plug:true,vent:true,hose:'none',flow:true});
 s=tick(s,3);s=tick(setup(s,{hose:'wheel'}),5);
 a.equal(s.reservoir,1);a.equal(s.status,'wheelReady');a.equal(s.city,false);
 s=tick(setup(s,{hose:'garden',flow:true}),2);
 a.equal(s.status,'empty');a.equal(s.garden,1);a.equal(s.city,false);
 a.equal(act(s,'newWater').garden,0);a.equal(act(s,'newWater').seal,true);
});
t('stored wheel charge stays visible without prematurely restoring or reusing a past charge',()=>{
 const start=setup(INITIAL,{plug:true,vent:true,hose:'wheel',flow:true});
 a.deepEqual(visual(start),{route:'wheel',wheel:true,power:0,lamps:0,leak:false});
 const stage=tick(start,2);a.deepEqual(visual(stage),{route:'wheel',wheel:true,power:2,lamps:1,leak:false});
 a.equal(visual(tick(start,4)).lamps,2);
 const p=tick(start,5);a.deepEqual(visual(p),{route:null,wheel:false,power:5,lamps:2,leak:false});
 const wet=tick(setup(INITIAL,{vent:true,hose:'wheel',flow:true}),5);
 a.deepEqual(visual(wet),{route:'wheel',wheel:true,power:5,lamps:0,leak:true});
 a.deepEqual(visual(setup(INITIAL,{hose:'wheel',flow:true})),{route:null,wheel:false,power:0,lamps:0,leak:false});
});
t('completed historic saves remain complete without inventing a garden observation',()=>{
 const {garden,...before}=INITIAL;
 const old={...before,vent:true,seal:true,turbine:5,reservoir:4,city:true,status:'restored'};
 const migrated=restore(old);
 a.equal(migrated.city,true);a.equal(migrated.garden,null);a.equal(visual(migrated).lamps,3);
 a.equal(restore({...old,garden:0}),null);
 a.equal(restore(before).garden,0);
});

t('wheel charge is the same with wet and dry paper; the town remains a separate outcome',()=>{
 const route={vent:true,hose:'wheel',flow:true};
 for(const n of [0,1,2,3,4]){
  const wet=visual(tick(setup(INITIAL,route),n)),dry=visual(tick(setup(INITIAL,{...route,plug:true}),n));
  a.equal(wet.power,n);a.equal(dry.power,n);a.equal(wet.wheel,dry.wheel);
 }
 a.equal(visual(tick(setup(INITIAL,route),4)).lamps,0);
 a.equal(visual(tick(setup(INITIAL,{...route,plug:true}),4)).lamps,2);
});

t('only actual caught overflow can be routed back, once and with the outlet shut',()=>{
 const start=setup(INITIAL,{plug:true,vent:true,flow:true});
 a.equal(act(start,'recover'),start);
 const p=tick(start,3);
 a.equal(p.reservoir,6);a.equal(p.catchWater,2);
 a.equal(act(p,'recover'),p);
 const q=act(act(p,'flow',false),'recover');
 a.equal(q.reservoir,8);a.equal(q.catchWater,0);a.equal(q.status,'recovered');
 a.equal(act(q,'recover'),q);
 const wheel=tick(setup(q,{hose:'wheel',flow:true}),5);
 const garden=tick(setup(wheel,{hose:'garden',flow:true}),2);
 a.equal(garden.city,true);a.equal(garden.reservoir,1);
 const reset=act(p,'newWater');a.equal(reset.reservoir,9);a.equal(reset.catchWater,0);
 a.equal(restore({...q,catchWater:2}),null);
 const wet=tick(setup(INITIAL,{vent:true,flow:true}),2);
 a.equal(act(act(wet,'flow',false),'recover').libraryDry,false);
});

t('junction detents map motion but not an unintentional tap or drag toward the inlet',()=>{
 const {selectorIntent:f}=require('./restore-model.js');
 a.equal(f(1,2),null);a.equal(f(Infinity,0),null);a.equal(f(-28,0),null);
 a.equal(f(27,5),'wheel');a.equal(f(25,23),'garden');a.equal(f(0,29),'garden');
 a.equal(f(0,-20),'none');a.equal(f(16,-26),'none');
});
t('a lid comparison only counts actual first wetting and protected dry paper at the same flow setting',()=>{
 const M=require('./restore-model.js'),A=a;
 const base={...M.INITIAL,vent:true,flow:true,hose:'wheel'};
 const wet=M.lidObservation(base,M.act(base,'tick'));
 A.deepEqual(wet,{hose:'wheel',level:9,closed:false});
 const dryState={...base,seal:true};
 const dry=M.lidObservation(dryState,M.act(dryState,'tick'));
 A.deepEqual(M.lidPair([wet,dry]),{hose:'wheel',level:9});
 A.equal(M.lidPair([wet,{...dry,level:8},{...dry,hose:'garden'}]),null);
 A.equal(M.lidObservation({...base,vent:false},base),null);
 const damaged=M.act(base,'tick');A.equal(M.lidObservation({...damaged,seal:true},M.act({...damaged,seal:true},'tick')),null);
 A.equal(M.lidObservation({...base,flow:false},damaged),null);
 A.deepEqual(M.lidObservations([null,{...dry,level:99},{...wet,closed:'false'},wet]),[wet]);
});
