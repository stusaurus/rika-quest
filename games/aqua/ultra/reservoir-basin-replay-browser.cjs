const A=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const E=process.env.ENGINE||'chromium',b=await pw[E].launch();
 try{for(const width of [390,834]){
  const p=await b.newPage({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(join(__dirname,'reservoir.html')).href);
  const e=id=>p.locator('#'+id),tap=id=>e(id).locator('.largeTap').tap(), read=()=>p.evaluate(()=>localStorage.getItem('rika-quest.aqua.ultra5.v1'));
  A.equal(await e('basinReplay5').isVisible(),false);
  await tap('chute5');await tap('valve5');await p.locator('#reservoir[data-expired=true]').waitFor({timeout:9000});
  A.equal(await e('basin5').getAttribute('data-channel'),'3');A.equal(await e('gateExit5').isVisible(),false);A.equal(await e('basinReplay5').isVisible(),false);
  await tap('supplyLever5');await tap('ventHigh5');await tap('valve5');await e('reservoirWon').waitFor({timeout:9000});
  const saved=await read();A.equal(await e('basin5').getAttribute('data-channel'),'21');
  await e('basinReplay5').locator('summary').tap();await e('replayStep5').waitFor();
  A.match(await e('replayStep5').textContent(),/出口を開ける前（閉 0／開 0）/);
  A.equal(await e('replayPrev5').isDisabled(),true);
  const seq=[[1,3],[1,6],[1,9],[1,12],[1,15],[2,18],[2,21]];
  for(let i=0;i<seq.length;i++){
   await e('replayNext5').tap();
   A.match(await e('replayStep5').textContent(),new RegExp((i+1)+'拍目（閉 '+seq[i][0]+'／開 '+seq[i][1]+'）'));
  }
  A.equal(await e('replayNext5').isDisabled(),true);
  A.notEqual(await e('replayClosedWater5').getAttribute('d'),await e('replayOpenWater5').getAttribute('d'));
  A.ok(Number(await e('replayClosedFloat5').getAttribute('y'))>28);
  A.ok(Number(await e('replayOpenFloat5').getAttribute('y'))<28);
  A.equal(await read(),saved,'readback never changes real basin, score, save or progress');
  A.equal(await e('gateExit5').isVisible(),true);
  if(process.env.ULTRA_SHOTS)await e('basinReplay5').screenshot({path:join(process.env.ULTRA_SHOTS,E+'-'+width+'-basin-replay.png')});
  await e('replayPrev5').focus();await p.keyboard.press('Enter');A.match(await e('replayStep5').textContent(),/6拍目（閉 2／開 18）/);
  await p.reload();await e('reservoirWon').waitFor();await e('basinReplay5').locator('summary').tap();
  A.match(await e('replayStep5').textContent(),/出口を開ける前/);A.equal(await read(),saved);
  await e('reservoirReset').tap();await e('aquaReplayYes').click();A.equal(await e('basinReplay5').isVisible(),false);
  A.deepEqual(errors,[]);console.log(E,width,'recorded sealed and vented replays, same 7 beats, dry closed misses goal, independent of campaign, reload and reset');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
