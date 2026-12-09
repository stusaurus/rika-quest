const A=require('node:assert/strict');
const {join}=require('node:path');
const K='rika-quest.aqua.ultra1.v1';
module.exports=async({p,e,tapTouch,click,stat,eng,width,proof})=>{
 const saved=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
 const tap=async id=>{await e(id).scrollIntoViewIfNeeded();await tapTouch(id);};
 const open=async()=>{await tap('launch');await e('archiveLatch').waitFor({timeout:10000});};
 await tap('findCup');await stat('findCup','found',true);
 A.equal((await saved()).fit,'plain');
 A.equal(await e('foundPaintedParchment').evaluate(n=>getComputedStyle(n).visibility),'hidden');
 A.equal(await e('worldWaterGate').isVisible(),false);
 await open();
 A.equal(await e('tank').isVisible(),false);
 A.equal(await e('al-pierce').isVisible(),false);
 A.equal(await e('al-take').isVisible(),false);
 const artVis=()=>e('al-scrollArt').evaluate(n=>getComputedStyle(n).visibility);
 A.equal(await artVis(),'hidden');
 if(proof)await e('archiveLatch').screenshot({path:join(proof,eng+'-'+width+'-closed.jpg'),type:'jpeg',quality:74,animations:'disabled'});
 for(const [id,pos] of [['al-inlet',[87,277]]]){
  const b=await e(id).boundingBox();const s=await e('al-panel').evaluate((e,[x,y])=>{const q=e.createSVGPoint();q.x=x;q.y=y;const r=q.matrixTransform(e.getScreenCTM());return [r.x,r.y];},pos);
  A.ok(b.width>=44&&b.height>=44&&Math.abs(b.x+b.width/2-s[0])<1&&Math.abs(b.y+b.height/2-s[1])<1);
  A.deepEqual(await e(id).evaluate(n=>{const s=getComputedStyle(n);return [s.backgroundImage,s.backgroundColor,s.boxShadow]},null),['none','rgba(0, 0, 0, 0)','none']);
 }
 if(proof)await e('archiveLatch').screenshot({path:join(proof,eng+'-'+width+'-valve.jpg'),type:'jpeg',quality:72,animations:'disabled'});
 await tap('al-inlet');await stat('archiveLatch','filling',true);await stat('archiveLatch','filling',false);
 A.equal((await saved()).ventLatch.attempted,true);A.equal((await saved()).ventLatch.latched,false);
 A.ok(Number(await e('al-level').getAttribute('height'))<5);
 A.equal(await e('al-remove').isVisible(),false);
 await p.reload();await open();
 A.equal(await e('al-pierce').isVisible(),true);
 await tap('al-pierce');A.equal((await saved()).fit,'open');A.equal((await saved()).ventLatch.latched,false);
 await p.evaluate(()=>{
  const gate=document.getElementById('al-gateFace'),level=document.getElementById('al-level');
  window.__archiveGateAt=null;
  new MutationObserver(()=>{
   const m=gate.style.transform.match(/[-.\d]+/);
   if(m&&Number(m[0])<-.3&&!window.__archiveGateAt)window.__archiveGateAt=Number(level.getAttribute('height'));
  }).observe(gate,{attributes:true,attributeFilter:['style']});
 });
 await tap('al-inlet');await stat('archiveLatch','filling',true);
 A.equal((await saved()).ventLatch.latched,false);
 await stat('archiveLatch','filling',false);await stat('archiveLatch','latched',true);
 A.ok((await p.evaluate(()=>window.__archiveGateAt))>=82*.9);
 if(proof)await e('archiveLatch').screenshot({path:join(proof,eng+'-'+width+'-open.jpg'),type:'jpeg',quality:72,animations:'disabled'});
 await p.reload();await open();
 A.equal(await artVis(),'visible');A.equal(await e('al-take').isVisible(),true);
 const target=await e('al-take').boundingBox();
 const mark=await e('al-panel').evaluate(e=>{
  const q=e.createSVGPoint();q.x=577;q.y=229;const r=q.matrixTransform(e.getScreenCTM());return [r.x,r.y];
 });
 A.ok(target.width>=44&&target.height>=44&&Math.abs(target.x+target.width/2-mark[0])<1&&Math.abs(target.y+target.height/2-mark[1])<1);
 const exact=await saved();
 const image=await e('al-scrollArt').evaluate(async el=>{const img=new Image();img.src=el.href.baseVal;await img.decode();return [img.naturalWidth,img.naturalHeight]});
 A.deepEqual(image,[336,133]);
 if(process.env.ONLY_ARCHIVE==='1'){
  A.equal(await e('al-take').evaluate(e=>document.activeElement===e),true);
  await p.evaluate(()=>{
   window.__archiveTransfer=[];
   new MutationObserver(()=>window.__archiveTransfer.push({
    retrieving:document.getElementById('archiveLatch').dataset.retrieving,
    x:Number(document.getElementById('al-scroll').getAttribute('transform').match(/translate\(([^ ]+)/)[1]),
    height:Number(document.getElementById('al-level').getAttribute('height')),
    saved:JSON.parse(localStorage.getItem('rika-quest.aqua.ultra1.v1')).ventLatch.phase
   })).observe(document.getElementById('al-scroll'),{attributes:true,attributeFilter:['transform']});
  });
  if(width===390){
   await tap('al-take');await stat('archiveLatch','retrieving',true);
   await tap('al-back');await e('archiveLatch').waitFor({state:'hidden'});
   await p.waitForTimeout(770);
   A.deepEqual(await saved(),exact);
   await open();A.equal(await artVis(),'visible');A.equal(await e('al-scroll').getAttribute('transform'),'translate(577 229) scale(1)');
   await tap('al-take');
  }else if(width===320){
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches,null,{timeout:2000});
   await e('al-take').press('Enter');
  }else await tap('al-carry');
 }else await tap('al-take');
 await e('archiveLatch').waitFor({state:'hidden'});
 if(process.env.ONLY_ARCHIVE==='1'){
  const track=await p.evaluate(()=>window.__archiveTransfer);
  if(width===320)A.equal(track.length,0);
  if(width!==320){
   A.ok(track.some(v=>v.height<.1&&v.x>290&&v.x<575&&v.retrieving==='true'&&v.saved==='release'));
   A.ok(track.every(v=>v.x>=288&&v.x<=577));
  }
 }
 const s=await saved();A.deepEqual(s.parts,['cup']);A.equal(s.ventLatch.phase,'transport');A.equal(s.fit,'open');A.equal(s.won,false);
 A.equal(await e('foundPaintedParchment').evaluate(n=>getComputedStyle(n).visibility),'visible');
 A.equal(await e('findPlug').isVisible(),true);
 A.equal(await e('worldWaterGate').isVisible(),false);
 await tap('launch');await e('tank').waitFor({timeout:10000});
 console.log(eng,width,'fresh campaign: empty cup; sealed float below mark across reload; pierce; actual float crosses before door; painted paper and aligned target; direct take/keyboard/fallback, cancellation and dry transfer state; untouched next-stage gate');
};
