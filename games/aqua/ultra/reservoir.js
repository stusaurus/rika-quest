(()=>{
'use strict';
const M=window.AquaReservoir,$=id=>document.getElementById(id),SAVE='rika-quest.aqua.ultra5.v1';
let s=M.fresh(),vent='sealed',open=false,aligned=false,job=0,noted=new Set();
try{const a=JSON.parse(localStorage.getItem(SAVE));if(a&&M.valid(a.s)&&Object.hasOwn(M.vents,a.vent)&&typeof a.aligned==='boolean'){s=a.s;vent=a.vent;aligned=a.aligned;noted=new Set(a.notes??[]);}}catch{}
function save(){try{localStorage.setItem(SAVE,JSON.stringify({s,vent,aligned,notes:[...noted]}));}catch{}}
const msg=t=>$('note5').textContent=t;
function draw(){
 const y=343-8.45*s.water;
 $('tankWater5').setAttribute('d',s.water?`M142 ${y}q40 -6 75 0t75 0 75 0 73 0V347H142Z`:'');
 const z=405-s.channel*2.1;
 $('poolWater5').setAttribute('d',s.channel?`M657 ${z}H804l-7 ${409-z}H664Z`:'');
 $('basinMeter5').style.width=s.channel/M.MAX*100+'%';
 $('basin5').textContent=s.channel===0?'まだ流れていない':s.channel<M.ENOUGH?'水がたまってきた':'水がとどいた';
 $('basin5').dataset.channel=String(s.channel);
 $('reservoir').dataset.phase=s.phase;
 $('reservoir').dataset.water=String(s.water);
 $('reservoir').dataset.spill=String(s.spill);
 $('bubbles5').hidden=s.phase!=='bubble';$('bubbles5').toggleAttribute('hidden',s.phase!=='bubble');
 $('inlet5').toggleAttribute('hidden',!s.water||!open||vent!=='high');
 let f='';
 if(s.phase==='stream')f='M537 335v25h121l23 19';
 if(s.phase==='spill')f='M537 334v26q25 9 47 55';
 if(s.phase==='side')f='M416 292.3q37 6 37 34v66';
 $('flow5').setAttribute('d',s.water?f:'');
 $('ventHigh5').classList.toggle('ventOpen',vent==='high');$('ventLow5').classList.toggle('ventOpen',vent==='low');
 for(const v of ['sealed','low','high'])$(v).setAttribute('aria-pressed',String(vent===v));
 $('waterRoute').setAttribute('aria-pressed',String(aligned));$('waterRoute').textContent=aligned?'水路をはずす':'水路をつなぐ';
 $('outlet').setAttribute('aria-pressed',String(open));$('outlet').textContent=s.won?'水がとどいた':open?'出口を閉じる':'出口を開ける';
 for(const id of ['sealed','low','high','waterRoute','outlet','refill'])$(id).disabled=s.won;
 for(const id of ['ventHigh5','ventLow5','valve5','chute5']){const target=$(id);target.setAttribute('aria-disabled',String(s.won));target.setAttribute('tabindex',s.won?'-1':'0');}
 document.documentElement.dataset.reservoirLinked=String(aligned);
 document.documentElement.dataset.reservoirWon=String(s.won);$('reservoirWon').hidden=!s.won;
}
function step(){
 if(!s.water){open=false;clearInterval(job);job=0;draw();return;}
 const before=s;s=M.tick(s,{vent,open,aligned});
 const observe=(id,line)=>{if(!noted.has(id)){noted.add(id);msg(line);}};
 if(s.spill>before.spill&&vent==='low'){if(!noted.has('low'))window.AquaCompanion?.('surprise');observe('low','下の口が水につかっていると、そこから水がもれた。');}
 if(s.phase==='spill')observe('spill','水は流れたけれど、水路を外れてしまった。');
 if(s.priorSlow&&!before.priorSlow)observe('slow','同じ口から水が出たり、空気が入ったりして、流れがとぎれた。');
 if(s.phase==='bubble'&&before.phase!=='bubble')window.AquaSound?.('glug');
 if(s.upperObserved&&!before.upperObserved){window.AquaSound?.('water');window.AquaCompanion?.('inspect');observe('upper','上の口から空気が入り、下の出口の流れが続いた。');}
 if(s.won&&!before.won){window.AquaSound?.('win');window.AquaCompanion?.('delight',true);msg('流れがつづいて、水路に必要な水がとどいた！');}
 if(!s.water){if(!s.won)msg('水そうが空になった。水を入れ直して、ちがうやり方を試そう。');open=false;clearInterval(job);job=0;}
 draw();save();
}
function sync(){
 const need=!!s.water&&(open||(vent==='low'&&s.water>M.vents.low));
 if(need&&!job)job=setInterval(step,390);
 if(!need&&job){clearInterval(job);job=0;s={...s,phase:'idle'};}
 draw();save();
}
function choose(v){if(s.won)return;vent=v;msg(v==='sealed'?'栓を閉じた。':v==='low'?'下の栓を外した。':'上の栓を外した。');sync();}
function route(){if(s.won)return;aligned=!aligned;msg(aligned?'水路をつないだ。':'水路をはずした。');sync();}
function toggle(){if(s.won||!s.water)return;open=!open;msg(open?'出口を開けた。流れるところを見よう。':'出口を閉じた。');sync();}
for(const v of ['sealed','low','high'])$(v).onclick=()=>choose(v);
$('outlet').onclick=toggle;$('waterRoute').onclick=route;
function button(id,fn){const e=$(id);e.onclick=fn;e.onkeydown=k=>{if(k.key==='Enter'||k.key===' '){k.preventDefault();fn();}}}
button('ventHigh5',()=>choose(vent==='high'?'sealed':'high'));button('ventLow5',()=>choose(vent==='low'?'sealed':'low'));button('valve5',toggle);button('chute5',route);
function refill(all){
 if(job)clearInterval(job);job=0;open=false;window.AquaCompanion?.('idle',true);
 s={...M.fresh(),priorSlow:!all&&s.priorSlow};
 if(all){aligned=false;vent='sealed';noted.clear();}
 else {if(vent==='low')vent='sealed';noted.delete('upper');}
 msg(all?'まず出口を開けて、流れ方を見よう。':'貯水そうを満たした。');draw();save();
}
$('refill').onclick=()=>{if(!s.won)refill(false);};
$('reservoirReset').onclick=()=>{if(confirm('第5の神殿をやり直す？'))refill(true);};
if(s.won){window.AquaCompanion?.('delight',true);msg('流れがつづいて、水路に必要な水がとどいた！');}
draw();$('reservoir').dataset.ready='true';
})();
