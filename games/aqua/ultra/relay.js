(() => {
'use strict';
const M=window.AquaSignal,$=v=>document.getElementById(v),scene=$('relay'),knob=$('rearKnob'),key='rika-quest.aqua.ultra4.v1',reduce=matchMedia('(prefers-reduced-motion:reduce)');
const grip=$('relayTouchGrip'),frame=scene.parentElement,box=scene.viewBox.baseVal;
let projection=null;
function positionGrip(){
 grip.hidden=!projection||running||s.active.length===2;
 if(!grip.hidden){
  grip.style.left=projection.x+(205.5+116*rear)*projection.k+'px';
  grip.style.top=projection.y+220*projection.k+'px';
 }
}
function sizeGrip(){
 const a=scene.getBoundingClientRect(),b=frame.getBoundingClientRect(),k=Math.min(a.width/box.width,a.height/box.height);
 projection=k>0?{k,x:a.left-b.left-frame.clientLeft+(a.width-box.width*k)/2,y:a.top-b.top-frame.clientTop+(a.height-box.height*k)/2}:null;
 if(projection){grip.style.width=109*k+'px';grip.style.height=108*k+'px';}
 positionGrip();
}
const fresh=()=>({lane:'first',front:true,seal:true,active:[],compared:false});
let s=fresh(),rear=0,drag=null,running=false,anim=0,outcome='',mark={x:373,y:219},lastTrials={},ventTimer=0;
try{const j=JSON.parse(localStorage.getItem(key));if(j&&['first','second'].includes(j.lane)&&Array.isArray(j.active)&&typeof j.seal==='boolean'&&typeof j.front==='boolean')s=j;}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s));}catch{}};
const msg=t=>$('relayNote').textContent=t;
const clamp=v=>Math.min(1,Math.max(0,v));
const dock=()=>({x:373,y:219});
function finishTrial(t){
 if(t.front&&M.pairedVent(lastTrials[t.lane],t))s.compared=true;
 if(t.front)lastTrials[t.lane]=t;
}
function clearBreath(){
 if(ventTimer)clearTimeout(ventTimer);ventTimer=0;
 $('ventWisps').toggleAttribute('hidden',true);$('ventPipeLight').classList.remove('venting');
}
function showBreath(){
 if(!ventTimer)window.AquaAirEscape?.();
 else clearTimeout(ventTimer);
 $('ventWisps').toggleAttribute('hidden',false);$('ventPipeLight').classList.add('venting');
 ventTimer=setTimeout(clearBreath,480);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearBreath();});
function paint(){
 $('relayCompare').hidden=!s.compared;
 scene.dataset.outcome=outcome;
 const m=M.compress({rear,seal:s.seal,front:s.front}),x=209+rear*116;
 scene.dataset.pocket=String(m.pocket);
 const memory=lastTrials[s.lane],witness=$('relayForceWitness');
 const pairable=!s.compared&&!running&&s.front&&memory?.front&&memory.seal!==s.seal&&M.cycle({...memory,seal:true},s.lane).pulse;
 witness.toggleAttribute('hidden',!pairable);
 if(pairable){
  witness.setAttribute('transform',`translate(${209+116*memory.rear} 0)`);
  witness.dataset.matched=String(Math.abs(memory.rear-rear)<=.026);
 }

 positionGrip();
 knob.setAttribute('transform',`translate(${x-209} 0)`);knob.setAttribute('aria-valuenow',String(Math.round(rear*100)));
 $('sealedSpace').setAttribute('d',s.front&&s.seal&&!running&&mark.x===373?`M${x+20} 191H355v58H${x+20}Z`:'');
 const gap=355-(x+21);
 const marks=s.front&&s.seal&&!running&&mark.x===373&&rear>=.10?[1,2,3,4].map(i=>{const a=x+21+gap*i/5;return `M${a} 194v${16+rear*8}m0 22v9`;}).join(''):'';
 $('pocketLines').setAttribute('d',marks);
 $('pocketLines').style.opacity=String(.26+rear*.56);
 $('frontMarker').toggleAttribute('hidden',!s.front);$('frontMarker').setAttribute('transform',`translate(${mark.x} ${mark.y})`);
 $('gateValve').setAttribute('aria-pressed',String(s.seal));
 $('gateValve').setAttribute('aria-label',s.seal?'空気の口を開ける':'空気の口を閉じる');
 $('valveSlot').setAttribute('transform',s.seal?'':'rotate(74 0 -23)');
 $('pocketTag').toggleAttribute('hidden',!s.front||!s.seal||running||rear<.18);
 $('pocketTag').setAttribute('x',String((x+20+355)/2));
 $('trackTrace').setAttribute('d',outcome==='short'||outcome==='over'?`M${mark.x} ${mark.y-22}v44`:'');
 $('lineNear').classList.toggle('chosen',s.lane==='first');$('lineFar').classList.toggle('chosen',s.lane==='second');
 $('relayMeter').style.width=100*rear+'%';
 $('relayLevel').textContent=rear===0?'まだ押していない':rear<.39?'弱い':rear<.68?'中くらい':'強い';
 $('relayFront').textContent=s.front?'前の玉をはずす':'前の玉を入れる';$('relayFront').setAttribute('aria-pressed',String(s.front));
 $('relaySeal').textContent=s.seal?'空気の口を開ける':'空気の口を閉じる';$('relaySeal').setAttribute('aria-pressed',String(s.seal));
 for(const i of ['first','second'])$(i).setAttribute('aria-pressed',String(s.lane===i));
 $('nearSeal').classList.toggle('lit',s.active.includes('first'));$('farSeal').classList.toggle('lit',s.active.includes('second'));
 const bridgeOpen=s.active.length===2;
 $('nearCable').classList.toggle('live',s.active.includes('first'));
 $('farCable').classList.toggle('live',s.active.includes('second'));
 document.documentElement.dataset.relayWon=String(bridgeOpen);$('relayWon').hidden=!bridgeOpen;
 $('bridgeExit').setAttribute('aria-hidden',String(!bridgeOpen));$('bridgeExit').setAttribute('tabindex',bridgeOpen?'0':'-1');
 $('relayFire').disabled=running;$('forceUp').disabled=running;$('forceDown').disabled=running;
}
function move(n){if(running||s.active.length===2)return;const before=rear;rear=clamp(n);mark=dock();outcome='';
 if(s.front&&!s.seal&&rear>before)showBreath();else if(rear<before)clearBreath();
 if(rear>0&&s.front&&s.seal)msg('前の玉はまだ動かない。間の空気の場所を見よう。');
 paint();}
function release(){
 if(running||s.active.length===2)return;
 const trial={rear,front:s.front,seal:s.seal,lane:s.lane};
 clearBreath();
 const q=M.cycle(trial,trial.lane);trial.pulse=q.pulse;rear=0;mark=dock();outcome='';
 const say={noFront:'前の玉がなく、間に空気をとじこめられなかった。',leak:'開いた口から空気が出て、前の玉は動かなかった。',small:'押し方が弱く、前の玉はほとんど動かなかった。',short:'前の玉は動いたけれど、印まで届かなかった。',over:'印より先まで動いた。今度は少し弱く押してみよう。',hit:'ちぢんだ空気がもどり、前の玉が印を動かした。'};
 if(!q.pulse){finishTrial(trial);outcome=q.note;msg(say[q.note]);paint();save();return;}
 window.AquaSound?.('relay');running=true;paint();const t0=performance.now();
 // Normalized travel is only rendered inside the glass guide.
 const goalX=q.hit?(s.lane==='first'?524:650):373+344*q.transfer;

 function go(now){
  const t=reduce.matches?1:clamp((now-t0)/610);
  const eased=1-(1-t)**2;
  mark=M.track(373+(goalX-373)*eased,s.lane);paint();
  if(t<1)anim=requestAnimationFrame(go);else{
   running=false;finishTrial(trial);outcome=q.note;
   if(q.hit&&!s.active.includes(s.lane)){s.active.push(s.lane);window.AquaSound?.(s.active.length===2?'win':'metal');}
   msg(s.active.length===2?'二つの印が光って、橋が下りた！':say[q.note]);paint();save();
  }
 }
 anim=requestAnimationFrame(go);
}
function startGrip(e){
 if(drag||running||s.active.length===2||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
 const k=projection?.k||Math.abs(scene.getScreenCTM()?.a)||1;
 e.preventDefault();drag={id:e.pointerId,x:e.clientX,v:rear,k};
 try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}
}
knob.addEventListener('pointerdown',startGrip);grip.addEventListener('pointerdown',startGrip);
document.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id)move(drag.v+(e.clientX-drag.x)/(116*drag.k));});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,e=>{
 if(e.pointerId===drag?.id){const q=drag;drag=null;if(ev!=='pointerup')move(q.v);}
});
knob.onkeydown=e=>{const a={ArrowRight:rear+.1,ArrowLeft:rear-.1,Home:0,End:1}[e.key];if(a!==undefined){e.preventDefault();move(a);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();release();}};
$('forceDown').onclick=()=>move(Math.round((rear-.1)*100)/100);$('forceUp').onclick=()=>move(Math.round((rear+.1)*100)/100);$('relayFire').onclick=release;
for(const i of ['first','second'])$(i).onclick=()=>{if(running)return;s.lane=i;mark=dock();outcome='';paint();save();};
$('relayFront').onclick=()=>{if(running)return;s.front=!s.front;clearBreath();mark=dock();msg(s.front?'前の玉を入れた。':'前の玉をはずした。');paint();save();};
function switchValve(){if(running)return;s.seal=!s.seal;if(!s.seal&&s.front&&rear>.11)showBreath();else clearBreath();outcome='';msg(s.seal?'空気の口を閉じた。':'空気の口を開けた。');paint();save();}
$('relaySeal').onclick=switchValve;
$('gateValve').onclick=switchValve;
$('gateValve').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();switchValve()}};
window.AquaReplay.bind($('relayReset'),()=>{if(anim)cancelAnimationFrame(anim);clearBreath();running=false;drag=null;s=fresh();lastTrials={};rear=0;mark=dock();outcome='';msg('後ろの玉を押して、間の空気を見よう。');paint();save();});
paint();sizeGrip();
if(window.ResizeObserver)new ResizeObserver(sizeGrip).observe(scene);
else window.addEventListener('resize',sizeGrip);
scene.dataset.ready='true';
})();
