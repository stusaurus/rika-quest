const a=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),{mkdirSync}=require('node:fs');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch(),href=pathToFileURL(join(__dirname,'index.html')).href;
 try{for(const [width,height] of [[834,1112],[390,844],[812,375]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(href);
  const e=id=>p.locator('#'+id),g=e('cupCarryGhost'),w=e('world'),water=e('launch'),cup=e('findCup');
  a.equal(await water.isDisabled(),true);a.equal(await g.isVisible(),false);
  const midpoint=async loc=>{const r=await loc.boundingBox();a.ok(r&&r.width>=44&&r.height>=44);return {x:r.x+r.width/2,y:r.y+r.height/2};};
  const from=await midpoint(cup),to=await midpoint(water);
  const c=eng==='chromium'?await p.context().newCDPSession(p):null;
  const touch=(type,pts=[])=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
  const start=()=>c?touch('touchStart',[from]):(async()=>{await p.mouse.move(from.x,from.y);await p.mouse.down();})();
  const move=async q=>{if(c){for(let i=1;i<=8;i++)await touch('touchMove',[{x:from.x+(q.x-from.x)*i/8,y:from.y+(q.y-from.y)*i/8}]);}else await p.mouse.move(q.x,q.y,{steps:8});};
  const end=()=>c?touch('touchEnd'):p.mouse.up();
  await start();await move({x:from.x+33,y:from.y+26});a.equal(await w.getAttribute('data-carrying'),'cup');
  await end();a.equal(await g.isVisible(),false);a.equal(await water.isDisabled(),true);
  if(c){
   await start();await move(to);a.equal(await w.getAttribute('data-carrying'),'land');await touch('touchCancel');
   a.equal(await g.isVisible(),false);a.equal(await water.isDisabled(),true);
  }
  await start();await move(to);a.equal(await w.getAttribute('data-carrying'),'land');
  a.equal(await g.isVisible(),true);a.equal(await e('experiment').isVisible(),false);
  if(width===834&&process.env.ULTRA_SHOTS){mkdirSync(process.env.ULTRA_SHOTS,{recursive:true});await p.screenshot({path:join(process.env.ULTRA_SHOTS,'carry-water-first-look.png'),animations:'disabled'});}
  await end();await e('experiment').waitFor();a.equal(await cup.getAttribute('data-found'),'true');a.equal(await g.isVisible(),false);
  a.equal(await e('tank').getAttribute('data-wet'),'false');
  a.deepEqual(errors,[]);await p.close();console.log(eng,width,height,'shelf cup carried to water, wrong drop canceled, tap fallback tracked separately');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
