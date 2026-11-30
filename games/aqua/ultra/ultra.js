(() => {
'use strict';
const M=window.AquaUltra,$=id=>document.getElementById(id),K='rika-quest.aqua.ultra1.v1',S='http://www.w3.org/2000/svg';
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const labels={cup:'コップ',plug:'せん',tape:'テープ',tube:'チューブ',handle:'取っ手'};
const observations={pocket:'コップをしずめても、空気がいる場所には水が入らなかった。',escape:'気泡が出ると、空気がいた場所に水が入ってきた。',repair:'空気がにげる穴をふさぐと、同じ深さでも古文書を守れた。'};
let st=M.init(),r=M.fresh(),target=12,frame=0,callback=null,prev=0,drag=null;
try{const q=JSON.parse(localStorage.getItem(K));if(M.safe(q))st=q;}catch{}
target=st.actor;
const save=()=>{try{localStorage.setItem(K,JSON.stringify(st))}catch{}};
const actorState=s=>$('actor').dataset.state=s;const say=s=>$('speech').textContent=s;
function display(){
 $('actor').style.setProperty('--at',st.actor+'%');
 for(const [id,key] of [['findCup','cup'],['findPlug','plug'],['findTube','tube']]){
  $(id).dataset.found=String(st.parts.includes(key));
 }
 $('launch').disabled=!st.parts.includes('cup');$('workshop').disabled=!st.parts.includes('cup');
 $('task').textContent=st.won?'古文書を守れた！':st.parts.includes('cup')?'工房と水そうを行き来して、古文書を守ろう。':'工房で道具を見つけよう。';
 $('count').textContent=st.seen.length;
 $('findings').replaceChildren(...(st.seen.length?st.seen.map(q=>observations[q]).filter(Boolean):['まだ発見はないよ。']).map(q=>{const n=document.createElement('li');n.textContent=q;return n}));
}
function walk(to,after=null){
 callback=after;target=Math.max(6,Math.min(79,to));
 if(Math.abs(target-st.actor)>.3)$('actor').style.setProperty('--face',target>st.actor?'1':'-1');
 if(!frame){prev=performance.now();frame=requestAnimationFrame(walking)}
}
function walking(t){
 const dx=target-st.actor,step=Math.min(.09,Math.max(.001,(t-prev)/1000))*45;prev=t;
 if(Math.abs(dx)<=step+.03||reduced.matches){st.actor=target;frame=0;actorState('idle');const done=callback;callback=null;display();save();done?.();return;}
 st.actor+=Math.sign(dx)*step;actorState('walk');$('actor').style.setProperty('--at',st.actor+'%');frame=requestAnimationFrame(walking);
}
function discover(at,parts){
 walk(at,()=>{
  const newParts=parts.filter(p=>!st.parts.includes(p));
  for(const p of parts)st=M.take(st,p);
  actorState(newParts.length?'delight':'inspect');
  say(newParts.length?newParts.map(p=>labels[p]).join('、')+'を見つけた！':'ここはもう調べたよ。');
  display();save();
 });
}
$('findCup').onclick=()=>discover(16,['cup']);$('findPlug').onclick=()=>discover(28,['plug','tape']);$('findTube').onclick=()=>discover(42,['tube','handle']);
$('walkSurface').onclick=e=>{const box=$('world').getBoundingClientRect();walk((e.clientX-box.left)/box.width*100);say('')};
$('left').onclick=()=>walk(st.actor-12);$('right').onclick=()=>walk(st.actor+12);
document.addEventListener('keydown',e=>{
 if(e.target.closest('#cup,button,input')||!$('experiment').hidden)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();walk(st.actor+(e.key==='ArrowRight'?12:-12))}
});
function panel(n,show){
 $(n).hidden=!show;
 if(show)$(n).scrollIntoView({block:'nearest',behavior:'instant'});
 if(n==='notebook')$('noteBtn').setAttribute('aria-expanded',String(show));
}
$('noteBtn').onclick=()=>panel('notebook',$('notebook').hidden);
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>{
 const n=b.dataset.close;
 panel(n,false);if(n==='experiment')openBench();
};
function openBench(){
 panel('experiment',false);panel('bench',true);
 const list=[['plain','穴なし'],['open','上に穴をあける'],...['plug','tape','tube','handle'].filter(i=>st.parts.includes(i)).map(i=>[i,labels[i]])];
 $('parts').replaceChildren(...list.map(([i,label])=>{
  const b=document.createElement('button');b.textContent=label;b.dataset.part=i;b.setAttribute('aria-pressed',String(i==='handle'?st.handle:st.fit===i));
  b.onclick=()=>{if(i==='handle')st.handle=!st.handle;else st.fit=i;save();openBench();$('parts').querySelector('[data-part="'+i+'"]')?.focus();};
  return b;
 }));
}
function startTank(){if(!st.parts.includes('cup'))return;panel('bench',false);panel('experiment',true);r=M.fresh();lab(false);}
$('workshop').onclick=openBench;$('fromBench').onclick=startTank;$('launch').onclick=()=>walk(73,startTank);
$('hint').onclick=()=>say(!st.parts.length?'工房の印をタップしてみよう。':$('experiment').hidden?'見つけた部品は発明工房で使えるよ。':'コップをまっすぐ入れたときと、かたむけたときを見くらべよう。');
$('reset').onclick=()=>{if(!window.confirm('第1の神殿をやり直す？'))return;cancelAnimationFrame(frame);frame=0;callback=null;st=M.init();r=M.fresh();say('');for(const i of ['notebook','experiment','bench'])panel(i,false);display();try{localStorage.removeItem(K)}catch{}};
const svg=$('tank'),cup=$('cup'),px=q=>{const a=svg.createSVGPoint();a.x=q.clientX;a.y=q.clientY;return a.matrixTransform(svg.getScreenCTM().inverse())};
function puff(){
 if(reduced.matches)return;
 const c=document.createElementNS(S,'circle');c.setAttribute('cx',r.vent[0]);c.setAttribute('cy',Math.max(M.TOP+6,r.vent[1]));c.setAttribute('r',3.6);c.setAttribute('fill','none');c.setAttribute('stroke','#e6fff4');$('bubbleFx').append(c);
 c.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-37px)',opacity:0}],{duration:720}).onfinish=()=>c.remove();
}
function lab(record=true){
 r=M.sim(r,st.fit);
 cup.setAttribute('transform',`translate(${r.x} ${r.y}) rotate(${r.a})`);
 $('insideWater').setAttribute('points',r.wetPoly.map(a=>a.join(',')).join(' '));
 const ln=$('boundary');
 if(r.water>8&&r.intersections.length===2){ln.removeAttribute('hidden');for(const [i,[x,y]] of r.intersections.entries()){ln.setAttribute('x'+(i+1),x);ln.setAttribute('y'+(i+1),y)}}
 else ln.setAttribute('hidden','');
 $('paper').firstElementChild.setAttribute('fill',r.wet?'#6a9291':'#efd49d');
 $('plugVisual').toggleAttribute('hidden',!['plug','tape'].includes(st.fit));$('plugVisual').setAttribute('fill',st.fit==='tape'?'#dbb575':'#bb895b');
 $('tubeVisual').toggleAttribute('hidden',st.fit!=='tube');$('handleVisual').toggleAttribute('hidden',!st.handle);
 const shallow=r.edge>M.TOP+10;
 if(record){
  if(r.lost>M.full*.035&&r.edge>M.TOP+2){puff();if(r.water>M.full*.1)st=M.add(st,'escape');}
  if(shallow&&r.water<M.full*.14&&!r.wet)st=M.add(st,'pocket');
  if(r.x>598&&r.y>255&&Math.abs(r.a)<15&&!r.wet&&st.seen.includes('pocket')&&st.seen.includes('escape')&&['plain','plug','tape'].includes(st.fit)){
   if(['plug','tape'].includes(st.fit))st=M.add(st,'repair');st.won=true;
  }
  display();save();
 }
 $('observation').textContent=st.won?'古文書はぬれていない。扉の印がひかった！':r.wet?'古文書がぬれた。何がコップの中に入った？':shallow?'コップの中の水面を見てみよう。':'コップをつかんで水へ。';
}
function move(x,y,a=r.a){r={x:Math.max(80,Math.min(683,x)),y:Math.max(107,Math.min(333,y)),a,gas:r.gas,wet:r.wet};lab()}
cup.onpointerdown=e=>{if(e.button!==0||drag)return;e.preventDefault();const p=px(e);drag={id:e.pointerId,dx:p.x-r.x,dy:p.y-r.y,start:r};cup.setPointerCapture(e.pointerId)};
cup.onpointermove=e=>{if(e.pointerId===drag?.id){const p=px(e);move(p.x-drag.dx,p.y-drag.dy)}};
for(const name of ['pointerup','pointercancel','lostpointercapture'])cup.addEventListener(name,e=>{if(e.pointerId===drag?.id){const a=drag;drag=null;if(name==='pointercancel'){r=a.start;lab(false)}}});
cup.onkeydown=e=>{const keys={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};if(keys[e.key]){e.preventDefault();const [x,y]=keys[e.key];move(r.x+x,r.y+y)}};
$('tiltL').onclick=()=>move(r.x,r.y,-72);$('tiltR').onclick=()=>move(r.x,r.y,72);$('upright').onclick=()=>move(r.x,r.y,0);
$('lift').onclick=()=>move(r.x,145,0);$('retry').onclick=()=>{r=M.fresh();lab(false)};
display();
})();
