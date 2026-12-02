const t=require('node:test');const a=require('node:assert/strict');
const {INITIAL,act,visual}=require('./restore-model.js');
const setup=(s,vals)=>Object.entries(vals).reduce((m,[k,v])=>act(m,k,v),s);
const tick=(s,n=10)=>{for(let i=0;i<n;i++)s=act(s,'tick');return s;};
t('closed vent does not transfer water; reset after a missed conservation run',()=>{
 const p=tick(setup(INITIAL,{flow:true,hose:'wheel'}));a.equal(p.reservoir,9);a.equal(p.status,'noAir');
 const wrong=tick(setup(p,{vent:true,plug:true,hose:'garden'}));a.equal(wrong.reservoir,0);a.equal(wrong.city,false);a.equal(wrong.turbine,0);
 a.equal(act(wrong,'newWater').reservoir,9);
});
t('if book is unprotected a correct flow alone will not restore city',()=>{
 const p=tick(setup(INITIAL,{vent:true,hose:'wheel',flow:true}));a.equal(p.city,false);a.equal(p.libraryDry,false);
 const q=act(p,'newWater');a.equal(q.libraryDry,true);a.equal(q.turbine,0);
});
t('correct closure, inlet, wheel route and live flow restore and persist city',()=>{
 const p=tick(setup(INITIAL,{plug:true,vent:true,hose:'wheel',flow:true}),5);
 a.equal(p.turbine,5);a.equal(p.reservoir,4);a.equal(p.flow,false);a.equal(p.city,true);
 a.equal(act(p,'plug',false),p);
});

t('wheel and stream stop at the latch while the progressively charged city stays illuminated',()=>{
 const start=setup(INITIAL,{plug:true,vent:true,hose:'wheel',flow:true});
 a.deepEqual(visual(start),{route:'wheel',wheel:true,power:0,lamps:0,leak:false});
 const stage=tick(start,2);a.deepEqual(visual(stage),{route:'wheel',wheel:true,power:2,lamps:1,leak:false});
 a.equal(visual(tick(start,4)).lamps,2);
 const p=tick(start,5);a.deepEqual(visual(p),{route:null,wheel:false,power:5,lamps:3,leak:false});
 a.deepEqual(visual(JSON.parse(JSON.stringify(p))),visual(p));
 const wet=tick(setup(INITIAL,{vent:true,hose:'wheel',flow:true}),5);
 a.deepEqual(visual(wet),{route:'wheel',wheel:true,power:5,lamps:0,leak:true});
 a.deepEqual(visual(setup(INITIAL,{hose:'wheel',flow:true})),{route:null,wheel:false,power:0,lamps:0,leak:false});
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
