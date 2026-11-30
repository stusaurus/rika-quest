(()=>{
 'use strict';
 const $=n=>document.getElementById(n),M=AquaMix,K='rika-quest.aqua.stage-6.v1',svg=$('mixScene');
 const spots={air:{x:106,y:221},blue:{x:239,y:348},amber:{x:473,y:348},cup:{x:717,y:314}};
 let at={...spots.air},s={...M.INIT},grab=null;
 const range=(v,a,b)=>Math.min(b,Math.max(a,v));
 const position=(x,y)=>y>=318&&y<=381&&x>=177&&x<=313?'blue':y>=318&&y<=381&&x>=407&&x<=543?'amber':y>=256&&y<=379&&x>=647&&x<=792?'cup':'air';
 function save(){try{localStorage.setItem(K,JSON.stringify({s,at}))}catch{}}
 function load(){try{
  const q=JSON.parse(localStorage.getItem(K)||'null');if(!M.valid(q?.s))return;
  s=q.s;
  at=q.at&&Number.isFinite(q.at.x)&&Number.isFinite(q.at.y)?{x:range(q.at.x,61,880),y:range(q.at.y,153,385)}:{...spots[s.position]};
  s={...s,position:position(at.x,at.y)};
 }catch{}}
 function show(){
  const won=M.solved(s),a=s.marks;
  $('pipette6').setAttribute('transform',`translate(${at.x} ${at.y})`);
  $('pipBulb6').setAttribute('rx',s.squeezed?14:22);$('pipBulb6').setAttribute('ry',s.squeezed?20:23);
  $('pipLiquid6').setAttribute('opacity',s.content?'1':'0');$('pipLiquid6').setAttribute('fill',s.content==='amber'?'#e7ab45':'#55bfd6');
  const b=$('bulb6');b.textContent=s.squeezed?'ゴムから手をはなす':'ゴムを押す';b.setAttribute('aria-pressed',String(s.squeezed));b.disabled=won;
  const el=$('recipe6');el.dataset.blue=a.blue;el.dataset.amber=a.amber;el.dataset.spill=s.spill;
  el.textContent=`◇ 青 ${a.blue} / 3　 ○ 金 ${a.amber} / 2`;
  const h=9*Math.min(7,a.blue+a.amber);
  $('blend6').setAttribute('y',393-h);$('blend6').setAttribute('height',h+4);
  $('blend6').setAttribute('fill',a.blue&&a.amber?'#73b28e':a.blue?'#309ab8':a.amber?'#cb9848':'#264543');
  $('mixSeal').textContent=won?'✓':'Ⅵ';$('targetLight6').setAttribute('opacity',won?'1':'0');$('mixWin').hidden=!won;
  for(const x of document.querySelectorAll('[data-place]'))x.setAttribute('aria-pressed',String(x.dataset.place===s.position));
  let note=s.squeezed?'先を色水に入れたまま、手をはなしてみよう。':s.content?'色水が上がった！ うつわに動かしてから押そう。':'まずゴムを押して空気を出そう。';
  if(s.last==='airIn')note='水につけずに手をはなしたので、空気が入った。';
  if(s.last==='spilled')note='うつわの外へ出た。先をうつわに向けよう。';
  if(s.last==='delivered')note='色水が1回分、うつわに入った。';
  if(a.blue>3||a.amber>2)note='目印の量をこえた。水を入れ直して試そう。';
  if(won)note='ふたつの目印をそろえて、水の紋章を見つけた！';
  if($('mixHint').textContent!==note)$('mixHint').textContent=note;
 }
 function move(x,y,record){
  if(M.solved(s))return;
  at={x:range(x,61,880),y:range(y,153,385)};s=M.act(s,'move',position(at.x,at.y));show();if(record)save();
 }
 function bulb(){if(M.solved(s))return;s=M.act(s,s.squeezed?'release':'squeeze');show();save()}
 function get(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
 const g=$('pipette6');
 g.addEventListener('pointerdown',e=>{if(e.button!==0||grab||M.solved(s))return;e.preventDefault();const p=get(e);grab={id:e.pointerId,x:p.x,y:p.y,at:{...at},s,moved:false};g.setPointerCapture(e.pointerId)});
 g.addEventListener('pointermove',e=>{if(grab?.id!==e.pointerId)return;const p=get(e),dx=p.x-grab.x,dy=p.y-grab.y;grab.moved ||=Math.hypot(dx,dy)>8;if(grab.moved)move(grab.at.x+dx,grab.at.y+dy,false)});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])g.addEventListener(ev,e=>{
  if(grab?.id!==e.pointerId)return;const d=grab;grab=null;
  if(ev!=='pointerup'){s=d.s;at=d.at;show();return}
  if(d.moved)save();else bulb();
 });
 g.onkeydown=e=>{
  const d={ArrowLeft:[-23,0],ArrowRight:[23,0],ArrowUp:[0,-18],ArrowDown:[0,18]}[e.key];
  if(d){e.preventDefault();move(at.x+d[0],at.y+d[1],true)}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();bulb()}
 };
 for(const b of document.querySelectorAll('[data-place]'))b.onclick=()=>{const p=spots[b.dataset.place];move(p.x,p.y,true)};
 $('bulb6').onclick=bulb;$('reset6').onclick=()=>{s=M.act(s,'rinse');at={...spots.air};grab=null;show();try{localStorage.removeItem(K)}catch{}};
 load();show();
})();
