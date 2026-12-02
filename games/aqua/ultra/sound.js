(()=>{'use strict';
const button=document.getElementById('sound')||document.getElementById('sceneSound');
if(!button)return;
const key='rika-quest.aqua.ultra.audio.v1',legacy='rika-quest.aqua.ultra1.v1.audio';
const search=new URLSearchParams(location.search),incoming=search.get('sfx');
const scenes=/^(?:index|cistern|shaft|relay|reservoir|mix|restore)\.html$/;
let on=false,chosen=false,ctx,mix,flight=null,voices=0,last=new Map();
let flowWanted=false,flowSource=null,flowBuffer=null;
try{
 const v=localStorage.getItem(key)??localStorage.getItem(legacy);
 if(v==='on'||v==='off'){on=v==='on';chosen=true;}
}catch{}
if(incoming==='on'||incoming==='off'){on=incoming==='on';chosen=true;}
const cues={
 item:[[659,0,.13,'sine'],[784,.07,.18,'sine']],
 water:[[392,0,.13,'sine'],[607,.06,.14,'sine']],
 splash:[[287,0,.076,'triangle'],[190,.03,.12,'sine'],[108,.08,.17,'sine']],
 pump:[[196,0,.1,'triangle'],[294,.026,.08,'sine']],
 contact:[[158,0,.105,'triangle'],[247,.032,.064,'sine']],
 pressure:[[262,0,.12,'triangle'],[196,.08,.14,'sine']],
 rebound:[[260,0,.11,'sine'],[392,.057,.14,'sine']],
 relay:[[184,0,.1,'triangle'],[330,.05,.09,'sine']],
 metal:[[392,0,.13,'triangle'],[587,.065,.17,'sine']],
 glug:[[265,0,.08,'sine'],[183,.055,.15,'sine']],
 drop:[[522,0,.11,'sine'],[395,.04,.09,'sine']],
 basin5:[[612,0,.13,'sine'],[456,.032,.11,'sine']],
 spillTray5:[[304,0,.11,'triangle'],[218,.036,.10,'sine']],
 spillStone5:[[118,0,.13,'triangle'],[247,.022,.078,'triangle']],
 sluice:[[147,0,.18,'triangle'],[98,.19,.29,'sine'],[330,.33,.27,'sine'],[494,.44,.28,'sine'],[659,.57,.35,'sine']],
 win:[[392,0,.23,'sine'],[523,.1,.24,'sine'],[659,.2,.25,'sine'],[784,.31,.3,'sine']],
 bell:[[651,0,.41,'sine'],[1008,.004,.24,'sine'],[1644,.007,.15,'sine'],[646,.18,.47,'sine']],
 city:[[294,0,.41,'sine'],[392,.09,.37,'sine'],[522,.21,.39,'sine'],[659,.34,.4,'sine'],[784,.50,.43,'sine']]
};
function show(){
 button.textContent=on?'音：入':'音：切';button.setAttribute('aria-pressed',String(on));
 const a=on?'効果音を消す':'効果音をつける';button.setAttribute('aria-label',a);button.title=a;
}
function unlock(){
 if(!on)return null;
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!ctx&&Audio){ctx=new Audio();mix=ctx.createGain();mix.gain.value=.17;mix.connect(ctx.destination);}
  if(ctx&&mix&&ctx.state==='suspended')flight??=ctx.resume().catch(()=>{}).finally(()=>{flight=null;});
  return flight;
 }catch{return null;}
}
window.AquaSound=function(name){
 const list=cues[name];if(!on||document.hidden||!list||!ctx||!mix||voices>10)return;
 const t=performance.now();if(t-(last.get(name)??-999)<115)return;
 const render=()=>{
  if(!on||document.hidden||ctx.state!=='running'||voices>10)return;
  last.set(name,t);
  try{
   for(const [hz,wait,duration,type] of list){
    const start=ctx.currentTime+wait,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(hz,start);
    g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(.24,start+.018);
    g.gain.exponentialRampToValueAtTime(.0001,start+duration);
    o.connect(g);g.connect(mix);o.onended=()=>{voices--;o.disconnect();g.disconnect();};
    o.start(start);o.stop(start+duration+.012);voices++;
   }
  }catch{}
 };
 if(flight)flight.then(render);else render();
};
let airBuffer=null,airAt=-999;
window.AquaAirEscape=function(){
 if(!on||document.hidden||!ctx||!mix||voices>10)return;
 const t=performance.now();if(t-airAt<190)return;airAt=t;
 const render=()=>{
  if(!on||document.hidden||ctx.state!=='running'||voices>10)return;
  try{
   if(!airBuffer){
    const n=Math.floor(ctx.sampleRate*.23);airBuffer=ctx.createBuffer(1,n,ctx.sampleRate);
    const a=airBuffer.getChannelData(0);let seed=7629,low=0,high=0;
    for(let i=0;i<n;i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0;
     const q=seed/2147483648-1;
     low+=.016*(q-low);high+=.23*(q-high);
     const x=i/n;a[i]=(high-low)*.29*Math.min(1,x*13)*(1-x)**2;
    }
   }
   const source=ctx.createBufferSource();source.buffer=airBuffer;
   source.onended=()=>{voices--;source.disconnect();};
   source.connect(mix);source.start();voices++;
  }catch{}
 };
 if(flight)flight.then(render);else render();
};
// This optional loop is local, finite in CPU and only alive during connected flow.
function updateWaterFlow(){
 if(!on||!flowWanted||document.hidden){
  if(flowSource){const old=flowSource;flowSource=null;try{old.stop();old.disconnect();}catch{}}
  return;
 }
 if(!ctx||!mix||flowSource)return;
 if(flight){flight.then(updateWaterFlow);return;}
 if(ctx.state!=='running')return;
 try{
  if(!flowBuffer){
   const n=ctx.sampleRate*2;flowBuffer=ctx.createBuffer(1,n,ctx.sampleRate);
   const a=flowBuffer.getChannelData(0);let seed=33869,low=0,high=0;
   for(let i=0;i<n;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const q=seed/2147483648-1;
    low+=.025*(q-low);high+=.29*(q-high);
    const env=Math.min(1,i/450,(n-i-1)/450);
    a[i]=env*(high-low)*(.135+.027*Math.sin(Math.PI*3*i/n)**2);
   }
  }
  const source=ctx.createBufferSource();source.buffer=flowBuffer;source.loop=true;
  source.connect(mix);source.start();flowSource=source;
 }catch{}
}
window.AquaWaterFlow=want=>{flowWanted=!!want;updateWaterFlow();};
document.addEventListener('visibilitychange',updateWaterFlow);
window.addEventListener('pagehide',()=>{flowWanted=false;updateWaterFlow();});
button.addEventListener('click',()=>{
 on=!on;chosen=true;show();try{localStorage.setItem(key,on?'on':'off')}catch{}
 if(on){unlock();if(mix)mix.gain.value=.17;window.AquaSound('item');}
 else if(mix){mix.gain.value=0;last.clear();}
 updateWaterFlow();
});
for(const e of ['pointerdown','keydown'])document.addEventListener(e,unlock,{capture:true,passive:true});
document.addEventListener('click',e=>{
 if(!chosen||e.defaultPrevented)return;
 const link=e.target.closest('a[href]');
 if(!link||link.target||link.hasAttribute('download'))return;
 const dest=new URL(link.href,location.href),here=new URL(location.href);
 const last=dest.pathname.slice(dest.pathname.lastIndexOf('/')+1);
 if(dest.protocol!==here.protocol||dest.host!==here.host||dest.pathname.slice(0,-last.length)!==here.pathname.slice(0,here.pathname.lastIndexOf('/')+1)||!scenes.test(last))return;
 dest.searchParams.set('sfx',on?'on':'off');link.href=dest.href;
});
show();
})();
