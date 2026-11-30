const A=require('node:assert/strict');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const {createServer}=require('node:http');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
(async()=>{
const server=createServer((q,r)=>{
 const files={'/':'index.html','/motion.js':'motion.js'},file=files[q.url];
 if(!file){r.writeHead(404);r.end();return}
 r.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/javascript');
 r.end(readFileSync(join(__dirname,file)));
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
try{
 const types=process.env.ENGINES?.split(',')||['chromium','webkit'];
 for(const engine of types){
 const args=engine==='chromium'&&process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}; 
 const b=await pw[engine].launch(args);
 try{
 for(const [width,height] of [[1280,900],[834,1112],[390,844]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:width<900});
 const touch=width<900&&engine==='chromium'?await p.context().newCDPSession(p):null;
 const errors=[];p.on('pageerror',x=>errors.push(x.message));
 await p.goto('http://127.0.0.1:'+server.address().port);
 const pose=()=>p.locator('#cupLocal').evaluate(n=>[...n.getAttribute('transform').matchAll(/-?\d+(?:\.\d+)?/g)].map(x=>+x[0]));
 async function drag(x,y,steps=1){
 await p.locator('#scene').scrollIntoViewIfNeeded();
 await p.waitForFunction(()=>document.querySelector('#cupLocal')?.hasAttribute('transform'));
 let [u,v]=await pose();
 const [a,z]=await p.locator('#scene').evaluate((s,q)=>q.map(([x,y])=>{let pt=s.createSVGPoint();pt.x=x;pt.y=y;pt=pt.matrixTransform(s.getScreenCTM());return [pt.x,pt.y]}),[[u,v],[x,y]]);
 if(touch){
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});
  for(let i=1;i<=steps;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a[0]+(z[0]-a[0])*i/steps,y:a[1]+(z[1]-a[1])*i/steps}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 }else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...z,{steps});await p.waitForTimeout(100);await p.mouse.move(z[0]-.1,z[1]);await p.mouse.up();}
 }
 const objective=p.locator('#objective');
 const wanted=x=>p.waitForFunction(t=>document.querySelector('#objective').textContent.includes(t),x);
 await drag(180,336,16);await wanted('空気をにがす');
 await p.locator('#right').click();
 await p.locator('[data-vent="0"]').click();
 await drag(851,145);A.ok((await pose())[0]<500);
 await drag(387,390,20);await drag(850,390,50);
 A.ok((await pose())[0]>780,JSON.stringify(await pose()));
 await p.reload();
 await wanted('古文書をとびら');
 A.ok((await pose())[0]>780);
 await p.locator('#lift').click();await wanted('救い出した');
 await p.reload();await wanted('救い出した');
 await p.locator('#reset').click();await wanted('ぬらしてはいけない');
 A.ok((await pose())[0]<200);
 A.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 A.deepEqual(errors,[]);
 console.log(engine,width,'full stage, wall, reload, win, reset PASS',touch?'(CDP touch drag)':'(mouse drag)');
 await p.close();
 }
 }finally{await b.close()}
 }
}finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
