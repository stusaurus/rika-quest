(() => {
 'use strict';
 const M=window.AquaRestore,K='aquaquest.campaign.stage7.v1',$=x=>document.getElementById(x),svg=$('cityScene');
 let s={...M.INITIAL},timer=0,grab=null;
 const note={
 ready:'水門の向こうに町が見える。装置を一つずつ調べよう。',
 noAir:'水の流れが止まった。出ていく水の代わりに、どこから空気が入れるかな？',
 garden:'水は庭へ流れている。町の水車に届くのは、どちらの水路かな？',
 spill:'つながっていないところから水がこぼれた。',
 bookWet:'古文書がぬれた。水と古文書を元に戻し、ふたを確かめよう。',
 turning:'水が水車を回している。町の明かりを見てみよう。',
 empty:'貯水そうが空になった。水を戻し、水路を確かめよう。',
 restored:'古文書は無事。水車が回り、町と橋に明かりが戻った。'
 };
 const pressed=(id,value)=>$(id).setAttribute('aria-pressed',String(value));
 const attrs=(id,o)=>{for(const [k,v] of Object.entries(o))$(id).setAttribute(k,v)};
 function load(){
  try{
   const a=JSON.parse(localStorage.getItem(K));
   if(!a||!M.HOSES.includes(a.hose)||!Object.hasOwn(note,a.status)||!Number.isInteger(a.reservoir)||a.reservoir<0||a.reservoir>9||!Number.isInteger(a.turbine)||a.turbine<0||a.turbine>9)return;
   for(const k of ['seal','vent','flow','libraryDry','city','attempted'])if(typeof a[k]!=='boolean')return;
   if(a.city&&(!a.libraryDry||a.turbine<5))return;
   s={...s,...a};
  }catch{}
 }
 const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch{}};
 function show(){
  attrs('water7',{y:336-s.reservoir*(112/9),height:s.reservoir*(112/9)});
  attrs('cityCap7',{transform:s.seal?'translate(0 4)':'translate(0 -13) rotate(-9 115 231)'});
  attrs('cityVentCap7',{transform:s.vent?'rotate(-41 320 154)':'rotate(0 320 154)'});
  attrs('bookWet7',{opacity:s.libraryDry?0:.62});
  attrs('cityValveArm',{transform:s.flow?'rotate(90 445 369)':'rotate(0 445 369)'});
  attrs('junctionArm7',{d:'M512 369'+({wheel:'L554 334',garden:'L554 391',none:'h43'})[s.hose]});
  const running=s.flow&&s.vent&&s.reservoir>0;
  for(const [id,on] of [['riverWheel',s.hose==='wheel'],['riverGarden',s.hose==='garden'],['spill7',s.hose==='none']]){
   attrs(id,{opacity:(running&&on ? .95 : s.city&&id==='riverWheel' ? .64 : 0)});
   $(id).classList.toggle('running',running&&on);
  }
  attrs('cityWheel7',{transform:'translate(710 334) rotate('+s.turbine*47+')'});
  attrs('cityBridge7',{opacity:s.city?1:.35});
  attrs('cityLights',{opacity:s.city?1:Math.min(.6,.12+s.turbine*.09)});
  pressed('plug7',s.seal);pressed('vent7',s.vent);pressed('valve7',s.flow);
  pressed('cityPlugSvg',s.seal);pressed('cityVentSvg',s.vent);pressed('cityValveSvg',s.flow);
  attrs('cityPlugSvg',{'aria-label':s.seal?'古文書のふたを開ける':'古文書のふたを閉める'});
  attrs('cityVentSvg',{'aria-label':s.vent?'貯水そうの空気口を閉める':'貯水そうの空気口を開ける'});
  $('plug7').textContent=s.seal?'古文書：ふたを開ける':'古文書：ふたを閉める';
  $('vent7').textContent=s.vent?'空気口：閉める':'空気口：開ける';
  $('valve7').textContent=s.flow?'水門を閉める':'水門を開ける';
  $('retry7').textContent=s.city?'この神殿をもう一度':'水と古文書を元に戻す';
  for(const b of document.querySelectorAll('[data-hose]')){b.setAttribute('aria-pressed',String(b.dataset.hose===s.hose));b.disabled=s.city}
  for(const id of ['plug7','vent7','valve7'])$(id).disabled=s.city;
  for(const id of ['cityPlugSvg','cityVentSvg','cityValveSvg','junction7'])attrs(id,{'aria-disabled':s.city});
  attrs('progress7',{'data-reservoir':s.reservoir,'data-turbine':s.turbine,'data-paper':s.libraryDry?'dry':'wet'});
  $('progress7').textContent=(s.city?'町がよみがえった。':s.turbine>0?'水車が動いた。':'水車は止まっている。')+(s.libraryDry?'古文書は無事。':'古文書がぬれている。');
  const msg=!s.libraryDry&&s.status!=='restored'?note.bookWet:note[s.status];
  if($('hint7').textContent!==msg)$('hint7').textContent=msg;
  $('win7').hidden=!s.city;
 }
 function loop(){
  clearTimeout(timer);timer=0;
  if(!s.flow||s.city||document.hidden||(!s.vent&&s.status==='noAir'))return;
  timer=setTimeout(()=>change('tick'),440);
 }
 function change(k,v){const prior=s;s=M.act(s,k,v);if(s===prior)return;show();save();loop()}
 function bind(a,b,f){
  $(a).addEventListener('click',f);
  $(b).addEventListener('click',f);
  $(b).addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}});
 }
 bind('plug7','cityPlugSvg',()=>change('plug',!s.seal));
 bind('vent7','cityVentSvg',()=>change('vent',!s.vent));
 bind('valve7','cityValveSvg',()=>change('flow',!s.flow));
 for(const b of document.querySelectorAll('[data-hose]'))b.addEventListener('click',()=>change('hose',b.dataset.hose===s.hose?'none':b.dataset.hose));
 $('retry7').onclick=()=>{s=s.city?{...M.INITIAL}:M.act(s,'newWater');show();save();loop()};
 const j=$('junction7');
 function xy(e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
 j.onpointerdown=e=>{if(e.button!==0||s.city||grab!==null)return;e.preventDefault();grab=e.pointerId;j.setPointerCapture(e.pointerId)};
 j.onpointermove=e=>{if(e.pointerId!==grab)return;const p=xy(e);attrs('junctionArm7',{d:'M512 369L'+Math.min(574,Math.max(512,p.x))+' '+Math.min(409,Math.max(322,p.y))})};
 j.onpointerup=e=>{if(e.pointerId!==grab)return;grab=null;const p=xy(e);change('hose',p.x<540?'none':p.y<364?'wheel':'garden')};
 for(const name of ['pointercancel','lostpointercapture'])j.addEventListener(name,e=>{if(e.pointerId===grab){grab=null;show()}});
 j.onkeydown=e=>{
  let v;
  if(e.key==='ArrowUp')v='wheel';else if(e.key==='ArrowDown')v='garden';else if(e.key==='Escape')v='none';
  else if(e.key==='Enter'||e.key===' ')v=s.hose==='none'?'wheel':s.hose==='wheel'?'garden':'none';else return;
  e.preventDefault();change('hose',v);
 };
 document.addEventListener('visibilitychange',loop);
 load();show();loop();
})();
