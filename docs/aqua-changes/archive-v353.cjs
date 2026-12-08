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
 await tap('al-remove');await e('archiveLatch').waitFor({state:'hidden'});
 const s=await saved();A.deepEqual(s.parts,['cup']);A.equal(s.ventLatch.phase,'transport');A.equal(s.fit,'open');A.equal(s.won,false);
 A.equal(await e('foundPaintedParchment').evaluate(n=>getComputedStyle(n).visibility),'visible');
 A.equal(await e('findPlug').isVisible(),true);
 A.equal(await e('worldWaterGate').isVisible(),false);
 await tap('launch');await e('tank').waitFor({timeout:10000});
 console.log(eng,width,'fresh campaign: empty cup; sealed float below mark across reload; pierce; actual float crosses before door; same cup and untouched next-stage gate across reload');
};
