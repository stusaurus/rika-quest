const t=require('node:test');const a=require('node:assert/strict');const {INIT,act,solved}=require('./stage6-model.js');
const move=(s,x)=>act(s,'move',x);const drop=(s,c)=>act(move(act(move(act(s,'squeeze'),c),'release'),'cup'),'squeeze');
t('squeeze before entering, keep the tip immersed when releasing; above water brings only air',()=>{
 let s=act(move(INIT,'blue'),'release');a.equal(s.content,null);
 s=act(move(act(s,'squeeze'),'air'),'release');a.equal(s.content,null);a.equal(s.last,'airIn');
 s=act(move(act(s,'squeeze'),'blue'),'release');a.equal(s.content,'blue');a.equal(s.marks.blue,0);
});
t('real vessel receives only the drawn sample when bulb is pressed again',()=>{
 let s=drop(INIT,'blue');a.equal(s.marks.blue,1);a.equal(s.marks.amber,0);
 s=act(s,'squeeze');a.equal(s.marks.blue,1);
 s=act(move(act(move(s,'amber'),'release'),'air'),'squeeze');a.equal(s.spill,1);a.equal(s.marks.amber,0);
});
t('recipe requires both distinct markings; overshooting needs a rinse',()=>{
 let s=INIT;for(const x of ['blue','blue','blue','amber','amber'])s=drop(s,x);
 a.ok(solved(s));a.equal(solved(drop(s,'blue')),false);a.deepEqual(act(s,'rinse'),INIT);
});
