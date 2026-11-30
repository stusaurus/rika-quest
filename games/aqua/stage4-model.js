(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.AquaRelay=f()})(globalThis,()=>{
 // Fictional temple token paths on a graphic grid, not real distances or physics units.
 const hitbox=Object.freeze({near:[24,6,4],far:[55,12,4]});
 const directions=Object.freeze([-1,0,1]);
 function pulse({compress=0,aim=0,target='near'}={}){
  if(!Number.isInteger(compress)||compress<0||compress>7||!directions.includes(aim)||!Object.hasOwn(hitbox,target))return null;
  const [x0,y0,band]=hitbox[target],x=compress*9,y=aim===0?6:aim===1?11:1;
  const hit=compress>0&&Math.abs(x-x0)<=band&&Math.abs(y-y0)<=2;
  return {x,y,hit,tooShort:x<x0-band,tooFar:x>x0+band,wrongLevel:Math.abs(y-y0)>2};
 }
 return Object.freeze({pulse,directions});
});
