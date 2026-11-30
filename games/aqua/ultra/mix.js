(()=>{
'use strict';
const M=window.AquaMix,$=id=>document.getElementById(id),K='rika-quest.aqua.ultra6.v1',scene=$('mixroom');
const bays={air:{x:310,y:177},water:{x:208,y:292},gold:{x:438,y:292},cup:{x:670,y:266}};
let s=M.fresh(),p={...bays.air},drag=null;
try{const q=JSON.parse(localStorage.getItem(K));if(M.valid(q))s=q;}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}};
const msg=v=>$('note6').textContent=v;
function site(){
 if(Math.abs(p.x-bays.water.x)<38&&p.y>275&&p.y<331)return 'water';
 if(Math.abs(p.x-bays.gold.x)<38&&p.y>275&&p.y<331)return 'gold';
 if(Math.abs(p.x-bays.cup.x)<35&&p.y>214&&p.y<318)return 'cup';
 return 'air';
}
function draw(){
 $('pipette6').setAttribute('transform',`translate(${p.x} ${p.y})`);
 $('bulb6').firstElementChild.setAttribute('ry',s.pressed?14:23);
 $('liquid6').style.display=s.contents?'inline':'none';$('liquid6').dataset.liquid=s.contents??'';$('liquid6').setAttribute('fill',s.contents==='gold'?'#ffd887':'#76dce2');
 $('handle6').setAttribute('aria-pressed',String(s.pressed));$('bulb6').setAttribute('aria-pressed',String(s.pressed));
 $('handle6').textContent=s.pressed?'ゴムをはなす':'ゴムを押す';
 $('grip6').setAttribute('aria-valuenow',String(Object.keys(bays).indexOf(site())));
 $('grip6').setAttribute('aria-valuetext',({air:'空中',water:'水',gold:'金色の水',cup:'調合びん'})[site()]);
 $('recipe6').textContent='水 '+s.water+' ／ 金色の水 '+s.gold;$('recipe6').dataset.water=String(s.water);$('recipe6').dataset.gold=String(s.gold);
 if(s.won)window.AquaCompanion?.('delight',true);
 const y=333-Math.min(56,(s.water+s.gold)*10);
 $('mixture6').setAttribute('d',s.water+s.gold>0?`M${585+(333-y)*.77} ${y}H${753-(333-y)*.77}l${(333-y)*.77} ${333-y}H585Z`:'');
 $('mixture6').setAttribute('fill',s.gold?'#d9b161':'#6dd1d5');
 $('mixWon').hidden=!s.won;document.documentElement.dataset.mixWon=String(s.won);
}
function bubbles(){
 const e=$('bubbles6');e.setAttribute('transform',`translate(${p.x} ${p.y})`);e.removeAttribute('hidden');
 setTimeout(()=>e.setAttribute('hidden',''),340);
}
function handle(){
 if(s.won)return;
 const q=s.pressed?M.release(s,site()):M.push(s,site());if(q===s)return;s=q;
 const lines={expelled:'空気を押し出した。',bubbles:'先から空気のあわが出た。',draw:'先を液の中に入れたままはなすと、液が入った。',air:'先が液の外にあったので、空気が入った。',drop:'調合びんに、ひとしずく入った。',lost:'液が調合びんの外へ出た。'};
 msg(lines[s.event]);if(s.event==='bubbles'){bubbles();window.AquaSound?.('glug');}
 if(['draw','drop'].includes(s.event))window.AquaSound?.('drop');
 if(s.event==='draw')window.AquaCompanion?.('inspect');else if(['lost','air'].includes(s.event))window.AquaCompanion?.('surprise');draw();save();
}
function choose(label){if(s.won)return;p={...bays[label]};draw()}
function button(id,fn){const e=$(id);e.onclick=fn;e.onkeydown=k=>{if(k.key===' '||k.key==='Enter'){k.preventDefault();fn();}}}
for(const label of Object.keys(bays))$(''+label+'6').onclick=()=>choose(label);
button('wellWater',()=>choose('water'));button('wellGold',()=>choose('gold'));button('mixVessel',()=>choose('cup'));
// Commit a touch on the pushbutton itself on pointer-up, without waiting for
// a compatibility click after a preceding SVG drag. Mouse, key and AT clicks work normally.
function bindPress(pressControl,svg=false){
 let pressTouch=null,lastTouch=-Infinity;
pressControl.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.isPrimary)pressTouch={id:e.pointerId,x:e.clientX,y:e.clientY};
 else if(e.isPrimary)lastTouch=-Infinity;
});
pressControl.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){lastTouch=-Infinity;if(svg){e.preventDefault();handle();}}});
pressControl.addEventListener('pointercancel',e=>{if(pressTouch?.id===e.pointerId)pressTouch=null;});
pressControl.addEventListener('pointerup',e=>{
 if(pressTouch?.id!==e.pointerId)return;
 const a=pressTouch;pressTouch=null;
 if(Math.hypot(e.clientX-a.x,e.clientY-a.y)>14)return;
 const box=pressControl.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
 lastTouch=performance.now();handle();
});
pressControl.onclick=e=>{
 // WebKit may send the follow-up as a plain MouseEvent with no touch metadata.
 if(performance.now()-lastTouch<700&&(e.detail!==0||e.clientX!==0||e.clientY!==0||e.pointerType==='touch'))return;
 handle();
};
}
bindPress($('handle6'));bindPress($('bulb6'),true);
$('inspect6').onclick=()=>{const prior=s.won;s=M.check(s);if(s.won&&!prior)window.AquaSound?.('win');msg(s.won?'しるしが光った。ちょうどの量だ！':s.water>2||s.gold>1?'多く入れすぎた。びんを空けて試そう。':'まだ必要なしずくがそろっていない。');draw();save();};
$('rinse6').onclick=()=>{if(!s.won){s=M.rinse(s);msg('調合びんを空けた。');draw();save();}};
$('reset6').onclick=()=>{if(confirm('第6の神殿をやり直す？')){s=M.fresh();p={...bays.air};window.AquaCompanion?.('idle',true);msg('スポイトのゴムを押したり、はなしたりしてみよう。');draw();save();}};
function point(e){const a=scene.createSVGPoint();a.x=e.clientX;a.y=e.clientY;return a.matrixTransform(scene.getScreenCTM().inverse());}
scene.addEventListener('pointerdown',e=>{if(s.won||drag||!e.target.closest('#grip6')||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();const q=point(e);drag={id:e.pointerId,dx:q.x-p.x,dy:q.y-p.y,old:p};try{scene.setPointerCapture(e.pointerId)}catch{}});
document.addEventListener('pointermove',e=>{if(e.pointerId===drag?.id){const q=point(e);p={x:Math.max(100,Math.min(800,q.x-drag.dx)),y:Math.max(155,Math.min(324,q.y-drag.dy))};draw();}});
for(const e of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(e,k=>{if(k.pointerId===drag?.id){if(e==='pointercancel')p=drag.old;drag=null;draw();}});
$('grip6').onkeydown=e=>{const keys=Object.keys(bays),v=keys.indexOf(site());if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(keys[(v+(e.key==='ArrowLeft'?3:1))%4]);}};
draw();scene.dataset.ready='true';
})();
