const t=require('node:test');const a=require('node:assert/strict');
const {INITIAL,act}=require('./restore-model.js');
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
