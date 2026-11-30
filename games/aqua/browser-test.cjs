const A=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const {createServer}=require('node:http');
const {readFileSync,mkdirSync}=require('node:fs');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const {playStage3}=require('./stage3-scenario.cjs');
(async()=>{
const server=createServer((q,r)=>{
 const files={'/':'index.html','/index.html':'index.html','/motion.js':'motion.js','/stage2.html':'stage2.html','/stage2.js':'stage2.js','/stage2.css':'stage2.css','/stage2-model.js':'stage2-model.js','/stage3.html':'stage3.html','/stage3.js':'stage3.js','/stage3-model.js':'stage3-model.js','/stage4-model.js':'stage4-model.js','/stage4.js':'stage4.js','/stage4.html':'stage4.html','/stage4.css':'stage4.css','/stage5-model.js':'stage5-model.js','/stage5.js':'stage5.js','/stage5.html':'stage5.html','/stage5.css':'stage5.css','/stage6-model.js':'stage6-model.js','/stage6.html':'stage6.html','/stage6.css':'stage6.css','/stage6.js':'stage6.js','/stage7-model.js':'stage7-model.js','/stage7.html':'stage7.html','/stage7.css':'stage7.css','/stage7.js':'stage7.js'},file=files[q.url];
 if(!file){r.writeHead(404);r.end();return}
 r.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.css')?'text/css; charset=utf-8':'application/javascript');
 r.end(readFileSync(join(__dirname,file)));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
try{
 const offline=process.env.AQUA_FILE_PREVIEW==='1';
 const types=process.env.ENGINES?.split(',')||['chromium','webkit'];
 for(const engine of types){
 const args=engine==='chromium'&&process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}; 
 const b=await pw[engine].launch(args);
 try{
 for(const [width,height] of (offline?[[834,1112]]:[[1280,900],[834,1112],[390,844]])){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<900});
 if(width===390)await p.emulateMedia({reducedMotion:'reduce'});
 const touch=width<900&&engine==='chromium'?await p.context().newCDPSession(p):null;
 const errors=[];p.on('pageerror',x=>errors.push(x.message));
 await p.goto(offline?pathToFileURL(join(__dirname,'index.html')).href:'http://127.0.0.1:'+server.address().port);
 const pose=()=>p.locator('#cupLocal').evaluate(n=>[...n.getAttribute('transform').matchAll(/-?\d+(?:\.\d+)?/g)].map(x=>+x[0]));
 async function drag(x,y,steps=1){
 await p.locator('#scene').scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>document.querySelector('#cupLocal')?.hasAttribute('transform'));
 let [u,v]=await pose();
 const [a,z]=await p.locator('#scene').evaluate((s,q)=>q.map(([x,y])=>{let pt=s.createSVGPoint();pt.x=x;pt.y=y;pt=pt.matrixTransform(s.getScreenCTM());return [pt.x,pt.y]}),[[u,v],[x,y]]);
 await swipe(a,z,steps);
 }
 async function swipe(a,z,steps){
 if(touch){
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});
  for(let i=1;i<=steps;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a[0]+(z[0]-a[0])*i/steps,y:a[1]+(z[1]-a[1])*i/steps}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...z,{steps});await p.waitForTimeout(100);await p.mouse.move(z[0]-.1,z[1]);await p.mouse.up();}
 }
 async function dragPeg(fx,fy){
  const b=await p.locator('#bench').boundingBox();
  const g=await p.locator('#peg').boundingBox();
  await swipe([g.x+g.width/2,g.y+g.height/2],[b.x+b.width*fx,b.y+b.height*fy],18);
 }
 const peg=()=>p.locator('#peg').getAttribute('aria-pressed');
 const waitPeg=v=>p.waitForFunction(v=>document.querySelector('#peg')?.getAttribute('aria-pressed')===String(v),v);
 async function capture(tag){
  if(!process.env.AQUA_SCREEN_DIR||width!==834)return;
  mkdirSync(process.env.AQUA_SCREEN_DIR,{recursive:true});
  await p.screenshot({path:join(process.env.AQUA_SCREEN_DIR,engine+'-'+tag+'.png'),animations:'disabled'});
 }
 const both=()=>p.waitForFunction(()=>['sealed','open'].every(k=>document.getElementById(k+'Card')?.dataset.sample==='true'));
 const sample=k=>p.waitForFunction(k=>document.getElementById(k+'Card')?.dataset.sample==='true',k);
 const objective=p.locator('#objective');
 const wanted=x=>p.waitForFunction(t=>document.querySelector('#objective').textContent.includes(t),x);
 await drag(180,336,16);await wanted('空気をにがす');
 await p.locator('#right').click();
 await p.locator('#bench').waitFor({state:'visible'});
 await waitPeg(true);
 await dragPeg(.44,.84);await waitPeg(true); // missed drop returns to its original seat
 await p.locator('#togglePlug').focus();await p.keyboard.press('Enter');await waitPeg(false);
 await p.keyboard.press('Escape');await p.locator('#bench').waitFor({state:'hidden'}); // cancelled design is not applied
 await p.locator('#workshop').click();await waitPeg(true);
 await capture('closed-workshop');
 await p.locator('#runTest').click();await drag(180,341,18);await p.waitForTimeout(1600);
 A.match(await p.locator('#paperStatus').textContent(),/かわいている/);
 await sample('sealed');
 A.equal(await p.locator('#openCard').getAttribute('data-sample'),'false');
 await capture('sealed-dry-controlled');
 await p.locator('#workshop').click();await waitPeg(true);await dragPeg(.198,.70);await waitPeg(false);
 await capture('open-workshop');
 await p.locator('#runTest').click();await drag(180,341,18);
 await p.waitForFunction(()=>document.getElementById('paperStatus').textContent.includes('ぬれた'));
 await both();
 A.match(await p.locator('#sealedResult').textContent(),/かわいた/);
 A.match(await p.locator('#openResult').textContent(),/ぬれた/);
 A.match(await p.locator('#labConclusion').textContent(),/穴の開け閉め/);
 const surface=await p.locator('#surface').getAttribute('d');
 if(width===390){await p.waitForTimeout(80);A.equal(await p.locator('#surface').getAttribute('d'),surface);}
 await capture('water-entered-controlled');
 await p.locator('#workshop').click();await waitPeg(false);await dragPeg(.658,.30);await waitPeg(true);
 await p.locator('#runTest').click();
 await drag(851,145);A.ok((await pose())[0]<500);
 await drag(387,390,20);await drag(850,390,50);
 A.ok((await pose())[0]>780,JSON.stringify(await pose()));
 await p.reload();
 await wanted('古文書をとびら');await both();
 A.ok((await pose())[0]>780);
 await p.locator('#lift').click();await wanted('救い出した');
 await p.reload();await wanted('救い出した');await both();
 A.equal(await p.locator('#stage2Continue').isVisible(),true);
 await p.locator('#stage2Continue').click();
 await p.waitForURL('**/stage2.html');await p.locator('#hoseTip').waitFor({state:'visible'});
 const amount=()=>p.locator('#vesselState').getAttribute('data-air').then(Number);
 const waterRect=()=>p.locator('#cupWater2').getAttribute('height').then(Number);
 const state=()=>p.locator('#clue').textContent();
 const doPump=()=>p.locator('#pumpPress').click();
 async function drag2(a,b){
  await p.locator('#stageScene').scrollIntoViewIfNeeded();
  const [start,end]=await p.locator('#stageScene').evaluate((s,q)=>q.map(([x,y])=>{let pt=s.createSVGPoint();pt.x=x;pt.y=y;pt=pt.matrixTransform(s.getScreenCTM());return [pt.x,pt.y]}),[a,b]);
  await swipe(start,end,18);
 }
 A.equal(await amount(),0);A.ok(await waterRect()>100);A.equal(await p.locator('#passed').isHidden(),true);
 if(width===1280){
  await p.locator('#hoseTip').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowLeft');
  await p.locator('#pumpHandle').focus();await p.keyboard.press('ArrowUp');await p.keyboard.press('ArrowDown');
 }else{await doPump();await doPump();}
 A.equal(await amount(),0);A.match(await state(),/外を通った/);
 await drag2([426,326],[586,356]);
 await drag2([209,205],[209,122]);
 await drag2([209,122],[209,205]);
 await capture('stage2-air-enters');
 A.equal(await amount(),8);await p.waitForFunction(()=>Number(document.getElementById('cupWater2').getAttribute('height'))<60);A.equal(await p.locator('#passed').isHidden(),true);
 await p.reload();
 await p.locator('#hoseTip').waitFor({state:'visible'});
 A.equal(await amount(),8);
 await doPump();await doPump();
 A.equal(await amount(),16);await p.waitForFunction(()=>Number(document.getElementById('cupWater2').getAttribute('height'))===0);A.equal(await p.locator('#passed').isVisible(),true);
 await p.waitForFunction(()=>document.getElementById('liftCup').getAttribute('transform')==='translate(0 -10)');
 await doPump();await doPump();A.equal(await amount(),16);A.match(await state(),/入りきらない/);
 await capture('stage2-watergate');
 if(width===390)A.equal(await p.locator('#effects2 circle').count(),0);
 await p.reload();await p.locator('#passed').waitFor({state:'visible'});
 await p.locator('#stage3Continue').click();
 await playStage3({p,swipe,capture,width});
 await p.locator('a.brand').click();await p.waitForURL('**/stage2.html');
 await p.locator('#passed').waitFor({state:'visible'});A.equal(await amount(),16);
 await p.locator('#stageReset').click();A.equal(await amount(),0);
 A.equal(await p.locator('#passed').isHidden(),true);
 A.equal(await p.locator('#stage3Continue').isHidden(),true);
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('a.brand').click();await p.waitForURL('**/index.html');await wanted('救い出した');await both();
 await p.locator('#reset').click();await wanted('ぬらしてはいけない');
 A.equal(await p.locator('#lab').isHidden(),true);
 for(const k of ['sealed','open'])A.equal(await p.locator('#'+k+'Card').getAttribute('data-sample'),'false');
 A.ok((await pose())[0]<200);
 A.equal(await p.locator('#stage2Continue').isHidden(),true);
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await capture('reset');
 A.deepEqual(errors,[]);
 console.log(engine,width,'same-depth captured pair, plug drag/cancel/keyboard, seven-stage route, air chamber, lift, switches, drain, bulb, mixing and city restoration, wrong try/save/reset PASS',offline?'file URL':'HTTP',touch?'(CDP touch drag)':'(mouse drag)');
 await p.close();
 }
 }finally{await b.close()}
 }
}finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
