(()=>{'use strict';
const M=window.AquaRestore,$=x=>document.getElementById(x),room=$('cityRoom'),key='rika-quest.aqua.ultra7.v1';
const evidenceKeys=['noAir','bookWet','garden','spill'];
let s={...M.INITIAL},last='',evidence=new Set(),lidTrials=[],flowClock=0,overlook=false,lookStop='',mapRaised=false,replayFrame=-1;
try{
 const q=JSON.parse(localStorage.getItem(key));
 const restored=M.restore(q);
 if(restored){
  s=restored;lidTrials=M.lidObservations(q.lidTrials);
  if(Array.isArray(q.cityEvidence))evidence=new Set(q.cityEvidence.filter(x=>evidenceKeys.includes(x)));
 }
}catch{}
let lastGarden=s.garden,bloomThisVisit=false,branchDrag=null;
const selectorAngle={garden:44,none:-90,wheel:0};
function paintBranch(){
 const p=s.city?null:branchDrag?.preview,visible=p&&p!==s.hose;
 $('selector7').setAttribute('transform',`rotate(${selectorAngle[p??s.hose]} 593 337)`);
 $('branch7').dataset.preview=visible?p:'';
 $('routePreview7').setAttribute('d',visible?paths[p]:'');
}
const save=()=>{try{localStorage.setItem(key,JSON.stringify({...s,cityEvidence:[...evidence],lidTrials}));}catch{}};
const text={ready:'まだ水を流していない。',noAir:'水そうの空気口が閉じていて、水は流れなかった。',garden:'水が庭に届いた。水車の方へは流れていない。',gardenReady:'庭に水がたまり、花が開いた。',wheelReady:'水車に必要な水が届いた。',spill:'水がこぼれた。受け皿に入るのは二つ分まで。',recovered:'受け皿の水を、水そうに戻した。',bookWet:'ふたのすき間から水が入り、古文書がぬれた。インクがにじんだ。',turning:'空気が入り、水が水車に届いた。',empty:'水そうの水を使いきった。',restored:'水車でためた力が、町のあかりをともした！'};
const names={none:'なし',garden:'庭',wheel:'水車'};
const paths={none:'M454 331H529q18 0 31 27l11 24',garden:'M454 331h70q30 0 58 9q20 1 40 23l13 12q8 1 17 4',wheel:'M454 331h70q30 0 58 9h117'};
function paintNow(v){
 let phase='idle',line='水の出口は閉じている。';
 if(s.city){phase='lit';line='町にあかりがともっている。';}
 else if(s.reservoir===0){phase='empty';line='水そうに水がない。';}
 else if(v.route!==null){
  phase='running';
  line={wheel:'水が水車へ流れている。',garden:'水が庭へ流れている。',none:'水が途中でこぼれている。'}[v.route];
 }else if(s.flow){phase='blocked';line='出口は開いているが、水は流れていない。';}
 else if(s.status==='gardenReady'||s.status==='wheelReady'){phase='primed';line=s.status==='gardenReady'?'庭がうるおい、出口が閉じた。次は水車へ。':'水車の分が満ち、出口が閉じた。次は庭へ。';}
 else if(s.vent){phase='primed';line='空気口は開いた。出口はまだ閉じている。';}
 const plate=$('cityNow7'),read=$('cityNowText7');
 if(plate.dataset.flow!==phase)plate.dataset.flow=phase;
 if(read.textContent!==line)read.textContent=line;
}
const districts={
 bank:['川べり','水車が回り始めて、最初に水辺の家に灯りがともった。'],
 terrace:['石段','水車に水を送り続けると、灯りが石段の上の家まで広がった。'],
 crown:['丘の塔','町がよみがえり、古文書の地図に描かれていた塔まで明るくなった。']
};
const lensOpen=$('cityLensOpen7'),lens=$('cityLens7'),lensTown=$('lensTown7');
const lensTargets={
 bank:{x:249,y:211,zoom:2.26,title:'川べり',detail:'家の灯りが水路にも映っている。'},
 terrace:{x:542,y:158,zoom:2.32,title:'石段',detail:'水辺から続く石段の上にも、小さな窓が見える。'},
 crown:{x:704,y:86,zoom:2.26,title:'丘の塔',detail:'古文書に描かれていた、町でいちばん高い塔。'}
};
let lensTarget='bank';
const lensButtons={bank:$('lensBank7'),terrace:$('lensTerrace7'),crown:$('lensCrown7')};
function aimLens(id){
 if(!Object.hasOwn(lensTargets,id))return;
 lensTarget=id;
 const t=lensTargets[id],phase=Number(room.dataset.lampPhase);
 const lit=phase>=({bank:1,terrace:2,crown:3}[id]);
 lens.dataset.target=id;lens.dataset.lit=String(lit);
 for(const [i,tier] of ['Near','Terrace','Crown'].entries())$(`lensLights${tier}7`).setAttribute('visibility',phase>i?'visible':'hidden');
 lensTown.setAttribute('transform',`translate(272 145) scale(${t.zoom}) translate(${-t.x} ${-t.y})`);
 $('cityLensTitle7').textContent=t.title;
 $('cityLensDetail7').textContent=lit?t.detail:'この記録では、ここにはまだ灯りがともっていない。';
 for(const [k,btn] of Object.entries(lensButtons))btn.setAttribute('aria-pressed',String(k===id));
}
for(const [k,btn] of Object.entries(lensButtons))btn.onclick=()=>{
 if(k!==lensTarget){window.AquaSound?.('contact');aimLens(k);}
};
lensOpen.onclick=()=>{
 if(!overlook||!s.city||lens.open)return;
 aimLens(lookStop||lensTarget);lens.showModal();
};
lens.addEventListener('close',()=>{if(overlook&&s.city)lensOpen.focus({preventScroll:true});});
const spots={bank:$('lookBank7'),terrace:$('lookTerrace7'),crown:$('lookCrown7')};
// This lens replays the lamp sequence in the overview only. It never rewinds
// the water ledger, changes the town's restored state, or writes a new save.
const replayDial=$('cityReplayDial7');
const replayNotes=[
 ['灯りの記録：はじまり','水車に水が届く前。町の灯りは、まだともっていない。'],
 ['灯りの記録：川べり','水車が回り、たまった力で川べりの家から灯りがともった。'],
 ['灯りの記録：石段','水を送り続けると力がたまり、灯りが石段の上まで広がった。'],
 ['灯りの記録：丘の塔','町がよみがえり、丘の塔まで明るくなった。もう一度つまみを回すと見晴らし台にもどる。']
];
function paintLamps(v=M.visual(s)){
 room.dataset.lampPhase=String(overlook&&replayFrame>=0?replayFrame:v.lamps);
}
function turnReplay(){
 if(!s.city||!overlook)return;
 replayFrame=replayFrame===3?-1:replayFrame+1;lookStop='';
 window.AquaSound?.('contact');paintOverlook();
}
replayDial.onclick=turnReplay;
replayDial.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)turnReplay();}};
function paintOverlook(){
 if(!s.city)overlook=false;
 if(!overlook){lookStop='';mapRaised=false;replayFrame=-1;lensTarget='bank';if(lens.open)lens.close();}
 lensOpen.hidden=!overlook;
 room.dataset.cityReplay=String(replayFrame);
 replayDial.toggleAttribute('hidden',!overlook);
 replayDial.setAttribute('tabindex',overlook?'0':'-1');
 replayDial.setAttribute('aria-label',replayFrame===3?'灯りの記録を閉じる':replayFrame<0?'灯りがともる順を見直す':'灯りの記録を次へ進める');
 $('cityReplayNeedle7').setAttribute('transform',`rotate(${[-92,-46,0,46,92][replayFrame+1]} 818 354)`);
 for(const [i,p] of [...$('cityReplayMarks7').children].entries())p.classList.toggle('currentReplay7',i===replayFrame);
 paintLamps();
 room.dataset.overlook=String(overlook);
 room.dataset.lookStop=lookStop;
 const panel=$('cityView7');
 panel.hidden=!s.city;
 panel.querySelector('b').textContent=overlook?'水車にもどる':'町を見渡す';
 $('cityMachine7').setAttribute('aria-hidden',String(overlook));
 $('cityTour7').toggleAttribute('hidden',!overlook);
 $('cityMap7').hidden=!overlook;
 $('cityMap7').setAttribute('aria-pressed',String(mapRaised));
 $('cityMap7').querySelector('b').textContent=mapRaised?'古文書をおろす':'古文書をかざす';
 $('manuscriptOverlay7').toggleAttribute('hidden',!mapRaised);
 $('cityTourNote7').hidden=!overlook;
 $('cityNow7').hidden=overlook;
 for(const [id,spot] of Object.entries(spots)){
  spot.setAttribute('tabindex',overlook?'0':'-1');
  spot.setAttribute('aria-pressed',String(replayFrame<0&&id===lookStop));
 }
 const [name,line]=replayNotes[replayFrame]??districts[lookStop]??['夜の見晴らし台','目印に触れて町を見よう。手前の真鍮のつまみで、灯りがともる順も見直せるよ。'];
 if($('cityTourTitle7').textContent!==name)$('cityTourTitle7').textContent=name;
 const message=mapRaised?line+' 紙の絵と、町の灯りを見くらべよう。':line;
 if($('cityTourText7').textContent!==message)$('cityTourText7').textContent=message;
}
$('cityView7').onclick=()=>{
 if(!s.city)return;
 overlook=!overlook;paintOverlook();
};
$('cityMap7').onclick=()=>{if(s.city&&overlook){mapRaised=!mapRaised;paintOverlook();}};
for(const [id,spot] of Object.entries(spots)){
 const visit=()=>{if(s.city&&overlook){lookStop=id;replayFrame=-1;paintOverlook();}};
 spot.onclick=visit;
 spot.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();visit();}};
}
const bowl=$('catchBowlGrip7'),bowlArt=$('catchBowlArt7'),funnelRim=$('returnRim7'),pour=$('returnPour7'),svg=$('cityScene');
let bowlDrag=null,bowlAnimation=0;
const canCarry=()=>!s.city&&!s.flow&&s.catchWater>0;
function showBowl(){
 const can=canCarry(),d=can?bowlDrag:null;
 const shown=d?.moved===true,close=shown&&d.arrived;
 bowl.setAttribute('aria-disabled',String(!can));
 bowl.setAttribute('tabindex',can?'0':'-1');
 bowl.setAttribute('aria-label',can?'水受け皿。ドラッグで水そうの金色のじょうごへ。決定キーでも戻せる。':'水受け皿');
 bowl.dataset.gesture=close?'offer':shown?'carry':bowlAnimation?'poured':'docked';
 $('catchReady7').toggleAttribute('hidden',!can||shown);
 funnelRim.toggleAttribute('hidden',!shown);
 funnelRim.setAttribute('stroke-opacity',close?'1':'.50');
 if(shown)bowlArt.setAttribute('transform',close?'translate(-175 -144) rotate(-27 556 380)':`translate(${d.p.x-557} ${d.p.y-382})`);
 else if(bowlAnimation)bowlArt.setAttribute('transform','translate(-175 -144) rotate(-27 556 380)');
 else bowlArt.removeAttribute('transform');
}
function pointBowl(e){
 const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
 return p.matrixTransform(svg.getScreenCTM().inverse());
}
function moveBowl(e){
 if(e.pointerId!==bowlDrag?.id)return;
 const pos=pointBowl(e),d=bowlDrag;
 d.p={x:Math.max(55,Math.min(825,pos.x)),y:Math.max(55,Math.min(416,pos.y))};
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>=8)d.moved=true;
 d.arrived=pos.x>=316&&pos.x<=390&&pos.y>=213&&pos.y<=299;
 showBowl();
}
function stopBowl(){
 bowlDrag=null;
 clearTimeout(bowlAnimation);bowlAnimation=0;
 pour.toggleAttribute('hidden',true);showBowl();
}
function returnWater(){
 if(!canCarry())return;
 bowlDrag=null;
 clearTimeout(bowlAnimation);
 bowlAnimation=setTimeout(()=>{bowlAnimation=0;pour.toggleAttribute('hidden',true);showBowl();},540);
 pour.toggleAttribute('hidden',false);
 act('recover');
 window.AquaSound?.('water');
}
bowl.addEventListener('touchstart',e=>{if(canCarry()&&e.touches.length===1&&e.cancelable)e.preventDefault();},{passive:false});
bowl.onpointerdown=e=>{
 if(!canCarry()||bowlDrag||!e.isPrimary||e.button!==0)return;
 e.preventDefault();
 bowlDrag={id:e.pointerId,x:e.clientX,y:e.clientY,p:null,moved:false,arrived:false};
 bowl.setPointerCapture(e.pointerId);
};
bowl.onpointermove=moveBowl;
bowl.onpointerup=e=>{
 if(e.pointerId!==bowlDrag?.id)return;
 moveBowl(e);
 const commit=bowlDrag.moved&&bowlDrag.arrived;
 bowlDrag=null;
 if(commit)returnWater();
 else showBowl();
};
bowl.onpointercancel=bowl.onlostpointercapture=e=>{if(e.pointerId===bowlDrag?.id){bowlDrag=null;showBowl();}};
bowl.onclick=e=>{if(e.detail===0&&!e.pointerType&&canCarry()){returnWater();$('branch7').focus({preventScroll:true});}};
bowl.onkeydown=e=>{
 if(e.key!=='Enter'&&e.key!==' ')return;
 e.preventDefault();
 if(!e.repeat&&canCarry()){returnWater();$('branch7').focus({preventScroll:true});}
};
function paint(){
 paintOverlook();
 room.dataset.ready='true';room.dataset.city=String(s.city);room.dataset.water=String(s.reservoir);room.dataset.status=s.status;
 const v=M.visual(s);
 paintNow(v);
 window.AquaWaterFlow?.(v.route!==null);
 room.dataset.runningWheel=String(v.wheel);paintLamps(v);room.dataset.wheelCharge=String(v.power);
 room.dataset.current=v.route??'stopped';
 room.dataset.branch=s.hose;room.dataset.catchWater=String(s.catchWater);room.dataset.garden=String(s.garden??'legacy');
 $('gardenWet7').toggleAttribute('hidden',!(s.garden>0));
 const gardenStage=s.garden===null?'legacy':s.garden>=2?'bloom':s.garden===1?'sprout':'dry';
 if(gardenStage!=='bloom')bloomThisVisit=false;
 else if(Number.isInteger(lastGarden)&&lastGarden<2)bloomThisVisit=true;
 lastGarden=s.garden;
 $('gardenBed7').dataset.bloomAnimated=String(bloomThisVisit);
 $('gardenDry7').toggleAttribute('hidden',gardenStage==='sprout'||gardenStage==='bloom');
 $('gardenSprout7').toggleAttribute('hidden',gardenStage!=='sprout');
 $('gardenBloom7').toggleAttribute('hidden',gardenStage!=='bloom');
 $('gardenMeter7').textContent=s.garden===null?'記録なし':s.garden+' / 2';
 $('gardenLegacy7').hidden=s.garden!==null;
 $('cityWon').querySelector('h2+p').textContent=s.garden===null?'水車でためた力で町にあかりがともり、古文書も守れた。':'空気が入る道をつくり、水を庭と水車に分けた。町にあかりがともり、庭と古文書も守れた！';
 const h=78*s.reservoir/9;$('tank7').setAttribute('y',380-h);$('tank7').setAttribute('height',h);
 for(const id of ['lid7','lidMark7']) $(id).setAttribute('transform',s.seal?'': 'translate(0 -17) rotate(-7 240 299)');
 $('shutter7').setAttribute('transform',s.vent?'rotate(80 432 258.5)':'');
 $('intakeOpening7').toggleAttribute('hidden',!s.vent);
 $('breath7').toggleAttribute('hidden',v.route===null);
 $('bookWet7').toggleAttribute('hidden',s.libraryDry);
 const caseState=s.libraryDry?'dry':'wet',bookCase=$('bookCase7');
 if(bookCase.dataset.paper!==caseState){
  bookCase.dataset.paper=caseState;
  bookCase.setAttribute('aria-label',s.libraryDry?'古文書のケースのふた。古文書は乾いている':'古文書のケースのふた。中の紙はぬれて、インクがにじんでいる');
 }
 $('closedManuscript7').toggleAttribute('hidden',s.city);
 $('openManuscript7').toggleAttribute('hidden',!s.city);
 paintBranch();
 $('lever7').setAttribute('transform',s.flow||s.city?'rotate(55 508 308)':'rotate(0 508 308)');
  $('routeStream7').setAttribute('d',v.route===null?'':paths[v.route]);
 $('routeBed7').setAttribute('d',v.route===null?'':paths[v.route]);
 // The same nearby splash is visible with either lid position. Only an open case admits it.
 $('caseSpray7').toggleAttribute('hidden',v.route===null);
 $('leak7').toggleAttribute('hidden',!v.leak);
 $('lidDeflect7').toggleAttribute('hidden',v.route===null||!s.seal);
  $('meter7').textContent=v.power+' / 5';
 for(const [i,mark] of [...$('chargeBars7').children].entries())mark.classList.toggle('chargeOn7',v.power>i);
 for(const [group,button,state] of [['bookCase7','plug7',s.seal],['mouth7','vent7',s.vent],['sluice7','gate7',s.flow]]){
  $(group).setAttribute('aria-pressed',String(state));$(button).setAttribute('aria-pressed',String(state));}
 const hasCatch=!s.city&&s.catchWater>0;
 $('catchControls7').hidden=!hasCatch;
 $('catchSurface7').toggleAttribute('hidden',!s.catchWater);
 $('catchFull7').toggleAttribute('hidden',s.catchWater<M.CATCH);
 $('catchOverflow7').toggleAttribute('hidden',v.route!=='none'||s.catchWater<M.CATCH);
 $('recover7').disabled=s.flow||!hasCatch;
 if(bowlDrag&&!canCarry())bowlDrag=null;
 showBowl();
 const balance=M.recoveryNeed(s);
 const catchNote=s.catchWater+' / '+M.CATCH+'　'+(s.flow?'出口を閉じると戻せる':'水そうのじょうごに運べる');
 if($('catchNote7').textContent!==catchNote)$('catchNote7').textContent=catchNote;
 const mustReset=!s.city&&(!s.libraryDry||balance.short||(!s.reservoir&&!s.catchWater));
 $('resetWater7').classList.toggle('primary',mustReset);
 if(mustReset)$('resetWater7').setAttribute('aria-describedby','cityTapCue');
 else $('resetWater7').removeAttribute('aria-describedby');
 const cue=s.city?'町にあかりがともった。町を見渡してみよう。':
   !s.libraryDry?'ふたを閉じても、ぬれた紙は元に戻らない。「水を入れ直す」で、つぎ手やふたの設定を残して試し直そう。':
   balance.short?'受け皿の水を全部戻しても、庭と水車に届ける水が足りない。「水を入れ直す」で装置の設定を残してやり直せる。':
   mustReset?'「水を入れ直す」で、つぎ手やふたの設定を残して再挑戦。':
   'ふたと空気口はタップ。つぎ手は右で水車、ななめ下で庭。タップでも切りかえられる。';
 if($('cityTapCue').textContent!==cue)$('cityTapCue').textContent=cue;
 $('gate7').textContent=s.city?'水車が回った':s.flow?'水の出口を閉じる':'水の出口を開ける';
 $('hose7').textContent='つぎ手：'+names[s.hose];
 $('branch7').setAttribute('aria-label','分かれ道のつぎ手：'+names[s.hose]+'。右で水車、下で庭、上ではずす。');
 for(const id of ['plug7','vent7','hose7','gate7','resetWater7'])$(id).disabled=s.city;
 for(const id of ['bookCase7','mouth7','branch7','sluice7']){const target=$(id);target.setAttribute('aria-disabled',String(s.city));target.setAttribute('tabindex',s.city?'-1':'0');}
 $('cityLastLabel7').hidden=s.status==='ready';
 if(s.status!==last){$('note7').textContent=text[s.status];
  if(s.status==='restored'&&last)window.AquaSound?.('city');
  else if(s.status==='bookWet')window.AquaSound?.('splash');
  const poses={restored:'delight',turning:'inspect',bookWet:'surprise',ready:'idle'};if(poses[s.status])window.AquaCompanion?.(poses[s.status],s.city);last=s.status;}
 $('cityWon').hidden=!s.city;
 $('cityReadings7').hidden=!evidence.size;
 for(const id of evidenceKeys)$('witness-'+id).hidden=!evidence.has(id);
 const lid=M.lidPair(lidTrials);
 $('lidCompare7').hidden=!lid;
 if(lid)$('lidCompareContext7').textContent='観察直前の水：'+lid.level+' / 9・つぎ手：'+names[lid.hose];

}
function syncClock(){
 // One tick records a blocked inlet; don't wake a motionless city indefinitely.
 const live=s.flow&&!s.city&&(s.vent||s.status!=='noAir'||!s.reservoir);
 if(live&&!flowClock)flowClock=setInterval(()=>act('tick'),400);
 else if(!live&&flowClock){clearInterval(flowClock);flowClock=0;}
}
function act(cmd,v){const q=M.act(s,cmd,v);if(q===s)return;
 if(cmd==='tick'){
  const witness=M.lidObservation(s,q);
  if(witness){
   const duplicate=o=>o.hose===witness.hose&&o.level===witness.level&&o.closed===witness.closed;
   lidTrials=M.lidObservations([...lidTrials.filter(o=>!duplicate(o)),witness]);
  }
 }
 s=q;if(cmd==='tick'&&evidenceKeys.includes(s.status))evidence.add(s.status);if(cmd==='tick'&&s.status==='gardenReady')evidence.add('garden');paint();save();syncClock();}
function direct(id,fn){const o=$(id);o.onclick=fn;o.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn();}}}
const actions=[['bookCase7','plug7',()=>act('plug',!s.seal)],['mouth7','vent7',()=>act('vent',!s.vent)],['sluice7','gate7',()=>act('flow',!s.flow)]];
for(const [g,b,f] of actions){direct(g,f);$(b).onclick=f;}
const branch=$('branch7'),nextHose=()=>M.HOSES[(M.HOSES.indexOf(s.hose)+1)%M.HOSES.length];
const selectBranch=to=>{
 if(!s.city&&s.hose!==to){act('hose',to);window.AquaSound?.('metal');}
};
let branchSuppressUntil=0;
// SVG can inherit the root's page-pan gesture in Chromium. Cancel only
// the gesture beginning on the junction, leaving the rest of the page scrollable.
branch.addEventListener('touchstart',e=>{if(!s.city&&e.touches.length===1&&e.cancelable)e.preventDefault();},{passive:false});
branch.onpointerdown=e=>{
 if(s.city||branchDrag||!e.isPrimary||e.button!==0)return;
 branchDrag={id:e.pointerId,x:e.clientX,y:e.clientY,preview:null,moved:false};
 if(e.pointerType!=='mouse')e.preventDefault();
 branch.setPointerCapture(e.pointerId);
};
function branchMotion(e){
 if(e.pointerId!==branchDrag?.id)return;
 const dx=e.clientX-branchDrag.x,dy=e.clientY-branchDrag.y;
 if(Math.hypot(dx,dy)>=10)branchDrag.moved=true;
 branchDrag.preview=M.selectorIntent(dx,dy);paintBranch();
}
branch.onpointermove=branchMotion;
branch.onpointerup=e=>{
 if(e.pointerId!==branchDrag?.id)return;
 branchMotion(e);
 const {moved,preview}=branchDrag;branchDrag=null;branchSuppressUntil=performance.now()+700;
 paintBranch();
 if(moved){if(preview)selectBranch(preview);}
 else if(branch.contains(document.elementFromPoint(e.clientX,e.clientY)))selectBranch(nextHose());
};
function cancelBranch(e){
 if(e.pointerId!==branchDrag?.id)return;
 branchDrag=null;branchSuppressUntil=performance.now()+700;paintBranch();
}
branch.onpointercancel=branch.onlostpointercapture=cancelBranch;
branch.onclick=e=>{
 if((e.detail||e.pointerType||e.clientX||e.clientY)&&performance.now()<branchSuppressUntil)return;
 selectBranch(nextHose());
};
const branchKeys={ArrowRight:'wheel',ArrowDown:'garden',ArrowUp:'none'};
branch.onkeydown=e=>{
 if(e.code==='Space'||e.key==='Enter'||Object.hasOwn(branchKeys,e.key)){
  e.preventDefault();if(!e.repeat)selectBranch(branchKeys[e.key]??nextHose());
 }
};
$('hose7').onclick=()=>selectBranch(nextHose());
$('recover7').onclick=()=>{
 const hadFocus=document.activeElement===$('recover7');
 returnWater();
 if(hadFocus&&$('catchControls7').hidden)$('branch7').focus({preventScroll:true});
};
$('resetWater7').onclick=()=>{stopBowl();act('newWater');};
window.AquaReplay.bind($('reset7'),()=>{stopBowl();s={...M.INITIAL};evidence.clear();lidTrials=[];paint();save();syncClock();});
paint();syncClock();
})();
