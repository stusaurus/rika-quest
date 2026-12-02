(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.AquaCistern=factory();
})(typeof globalThis==='undefined'?this:globalThis,()=>{
 'use strict';
 const TOP=211,BUBBLE_SPEED=122,MOUTH_Y=337,MOUTH_LEFT=548,MOUTH_RIGHT=649,CAP=16,STROKE=8,LIFT=14;
 const RISE_START=8,MAX_RISE=35;
 const rise=air=>MAX_RISE*Math.max(0,Math.min(1,(air-RISE_START)/(LIFT-RISE_START)));
 const INIT=Object.freeze({air:0,water:CAP,vented:0,issued:0,bubbles:[],strokes:0,won:false});
 const initial=()=>({...INIT,bubbles:[]});
 const HANDLE=Object.freeze({travel:0,primed:false});
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 function handle(prior,sample,ended){
  if(!Number.isFinite(sample))return {state:prior,discharge:false};
  const distance=clamp(sample,0,1);
  const travel=distance<.08?0:distance>.92?1:distance;
  if(ended&&travel===0&&prior.primed)return {state:{...HANDLE},discharge:true};
  return {state:{travel,primed:prior.primed||travel===1},discharge:false};
 }
 function pump(s,tip){
  const usable=tip?.linked&&Number.isFinite(tip.x)&&Number.isFinite(tip.y)&&tip.x>=330&&tip.x<=823&&tip.y>TOP+4&&tip.y<=388;
  const batch=usable?Array.from({length:4},(_,n)=>({x:tip.x+(n-1.5)*3.1,y:tip.y+n*4,dx:(n-1.5)*3.5,units:2,canEnter:tip.y>=MOUTH_Y-rise(s.air)+3})): [];
  return {...s,strokes:s.strokes+1,issued:s.issued+STROKE,vented:s.vented+(usable?0:STROKE),bubbles:[...s.bubbles,...batch]};
 }
 function bleed(s){
  if(s.won||!s.air||s.bubbles.some(b=>!b.relief))return s;
  const units=Math.min(2,s.air),air=s.air-units;
  return {...s,air,water:CAP-air,bubbles:[...s.bubbles,{x:660,y:235-rise(s.air),dx:13,units,canEnter:false,relief:true}]};
 }
 function tick(s,seconds){
  if(!Number.isFinite(seconds)||seconds<=0||!s.bubbles.length)return s;
  let air=s.air,vented=s.vented;const bubbles=[],dt=Math.min(seconds,.12);
  const mouth=MOUTH_Y-rise(s.air);
  for(const p of s.bubbles){
   const nx=p.x+p.dx*dt,ny=p.y-BUBBLE_SPEED*dt;
   if(p.canEnter&&p.y>=mouth&&ny<mouth){
    const at=p.x+(nx-p.x)*((p.y-mouth)/(p.y-ny));
    if(at>=MOUTH_LEFT&&at<=MOUTH_RIGHT){
     const accepted=Math.min(CAP-air,p.units);air+=accepted;vented+=p.units-accepted;continue;
    }
   }
   if(ny<=TOP){vented+=p.units;continue;}
   bubbles.push({...p,x:nx,y:ny});
  }
  return {...s,air,water:CAP-air,vented,bubbles,won:s.won||air>=LIFT};
 }
 const validLedger=s=>s.air>=0&&s.water>=0&&s.air+s.water===CAP&&s.issued===s.air+s.vented+s.bubbles.reduce((a,b)=>a+b.units,0);
 // A closed side chamber with one pocket of captured air. Tilting a submerged
 // inverted glass toward either notch brings that rim to the air-water boundary.
 const BELL_AIR=8,BELL_LINE=186,BELL_SURFACE=100,BELL_SPEED=91;
 const bellInitial=()=>({air:BELL_AIR,caught:0,lost:0,bubbles:[],side:0});
 function bellTilt(s,side){
  if(![-1,1].includes(side)||!s.air||s.bubbles.length)return s;
  return {...s,side,air:0,bubbles:Array.from({length:4},(_,i)=>({
    x:(side<0?76:264)+(i-1.5)*4,y:221+i*4,dx:(i-1.5)*5,units:2
  }))};
 }
 function bellTick(s,seconds){
  if(!Number.isFinite(seconds)||seconds<=0||!s.bubbles.length)return s;
  const t=Math.min(seconds,.12),bubbles=[];
  let caught=s.caught,lost=s.lost;
  for (const b of s.bubbles){
   const x=b.x+b.dx*t,y=b.y-BELL_SPEED*t;
   if(b.y>=BELL_LINE&&y<BELL_LINE){
    const cross=b.x+(x-b.x)*(b.y-BELL_LINE)/(b.y-y);
    if(cross>=231&&cross<=323){caught+=b.units;continue;}
   }
   if(y<=BELL_SURFACE){lost+=b.units;continue;}
   bubbles.push({...b,x,y});
  }
  return {...s,caught,lost,bubbles};
 }
 const bellValid=s=>s.air+s.caught+s.lost+s.bubbles.reduce((n,b)=>n+b.units,0)===BELL_AIR;
 return {TOP,BUBBLE_SPEED,MOUTH_Y,MOUTH_LEFT,MOUTH_RIGHT,CAP,STROKE,LIFT,RISE_START,MAX_RISE,rise,initial,HANDLE,clamp,handle,pump,bleed,tick,validLedger,BELL_AIR,bellInitial,bellTilt,bellTick,bellValid};
});
