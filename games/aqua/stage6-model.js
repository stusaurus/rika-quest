(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaMix=f()})(globalThis,()=>{
 const TARGET=Object.freeze({blue:3,amber:2});
 const INIT=Object.freeze({position:'air',squeezed:false,content:null,marks:Object.freeze({blue:0,amber:0}),spill:0,last:'start'});
 const spots=Object.freeze(['air','blue','amber','cup']);
 function act(s,action,value){
  if(action==='move')return spots.includes(value)?{...s,position:value,last:'move'}:s;
  if(action==='squeeze'){
   if(s.squeezed)return s;
   const draw={...s.marks},inside=s.content;
   if(inside&&s.position==='cup')draw[inside]=Math.min(12,draw[inside]+1);
   return {...s,squeezed:true,content:null,marks:draw,spill:Math.min(12,s.spill+(inside&&s.position!=='cup'?1:0)),last:inside?(s.position==='cup'?'delivered':'spilled'):'airOut'};
  }
  if(action==='release'){
   if(!s.squeezed)return s;
   const inside=['blue','amber'].includes(s.position)?s.position:null;
   return {...s,squeezed:false,content:inside,last:inside?'drawn':'airIn'};
  }
  if(action==='rinse')return {...INIT};
  return s;
 }
 const solved=s=>Object.keys(TARGET).every(k=>s.marks[k]===TARGET[k]);
 function valid(s){
  return s&&spots.includes(s.position)&&typeof s.squeezed==='boolean'&&[null,'blue','amber'].includes(s.content)&&(!s.squeezed||s.content===null)
   &&['blue','amber'].every(k=>Number.isInteger(s.marks?.[k])&&s.marks[k]>=0&&s.marks[k]<=12)&&Number.isInteger(s.spill)&&s.spill>=0&&s.spill<=12;
 }
 return Object.freeze({act,solved,INIT,TARGET,valid});
});
