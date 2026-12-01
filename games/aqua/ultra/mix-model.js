(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaMix=f()})(globalThis,()=>{
 'use strict';
 const cups=Object.freeze(['water','gold','cup','air']),recipe=Object.freeze({water:2,gold:1});
 // Coordinates describe the finished, visible mouth and fill surface in scene space.
 const APERTURES=Object.freeze({
  water:Object.freeze({x:208,half:39,surface:275,floor:330}),
  gold:Object.freeze({x:438,half:39,surface:275,floor:330}),
  cup:Object.freeze({x:670,half:33,mouth:201,floor:323})
 });
 function locateTip(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y))return 'air';
  for(const k of ['water','gold']){
   const a=APERTURES[k];
   if(Math.abs(x-a.x)<=a.half&&y>=a.surface&&y<a.floor)return k;
  }
  const c=APERTURES.cup;
  return Math.abs(x-c.x)<=c.half&&y>=c.mouth-14&&y<c.floor?'cup':'air';
 }
 const fresh=()=>({water:0,gold:0,escaped:0,drawn:0,pressed:false,contents:null,wrongAir:false,observed:false,won:false,event:'idle'});
 const valid=s=>s&&['water','gold',null].includes(s.contents)&&['water','gold','escaped','drawn'].every(k=>Number.isInteger(s[k])&&s[k]>=0)&&s.drawn===s.water+s.gold+s.escaped+(s.contents?1:0);
 function push(s,loc){
  if(!cups.includes(loc)||s.pressed||s.won)return s;
  const liquid=s.contents;const pour=!!liquid&&loc==='cup';
  const q={...s,pressed:true,contents:null,event:liquid?(pour?'drop':'lost'):loc==='water'||loc==='gold'?'bubbles':'expelled'};
  if(liquid){
   if(pour)q[liquid]++;else q.escaped++;
  }
  return q;
 }
 function release(s,loc){
  if(!cups.includes(loc)||!s.pressed||s.won)return s;
  const liquid=loc==='water'||loc==='gold'?loc:null;
  return {...s,pressed:false,contents:liquid,drawn:s.drawn+(liquid?1:0),wrongAir:s.wrongAir||!liquid,
   observed:s.observed||!!liquid,event:liquid?'draw':'air'};
 }
 function check(s){return {...s,won:s.won||(s.observed&&s.water===recipe.water&&s.gold===recipe.gold),event:'recipe'};}
 function rinse(s){return {...s,water:0,gold:0,escaped:s.escaped+s.water+s.gold,won:false,event:'rinse'};}
 return {recipe,APERTURES,locateTip,fresh,push,release,check,rinse,valid};
});
