const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright'),prereq=JSON.parse(fs.readFileSync('ice-prerequisite.json','utf8'));
const root=path.resolve(process.argv[2]),engine=process.env.ENGINE||'chromium';
const art={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp'};
const server=createServer((req,res)=>{try {
 const file=new URL(req.url,'http://127.0.0.1').pathname.slice(1);A.match(file,/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp)$/);
 res.writeHead(200,{'Content-Type':art[file.split('.').at(-1)]}).end(fs.readFileSync(path.join(root,file)));
}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
  try{
   const p=await b.newPage({viewport:engine==='webkit'?{width:834,height:1112}:{width:390,height:844},hasTouch:true}),errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(40000);
   await p.addInitScript(f=>{if(!sessionStorage.getItem('seeded-prerequisite')){for(const [k,v] of Object.entries(f))localStorage.setItem(k,v);sessionStorage.setItem('seeded-prerequisite','1');}},prereq);
   const base='http://127.0.0.1:'+server.address().port;
   const reload=p.reload.bind(p);p.reload=opt=>reload({waitUntil:'domcontentloaded',...opt});const wait=p.waitForURL.bind(p);p.waitForURL=(route,opt)=>wait(route,{waitUntil:'domcontentloaded',...opt});
   await p.goto(base+'/glasshouse.html',{waitUntil:'domcontentloaded'});
   const e=id=>p.locator('#'+id);
   await p.locator('#glass-ice-entry a').press('Enter');await p.waitForURL('**/icewing.html');
   await require('./ice-to-reserve-v379.cjs')(p,e,console.log,null,{reachVessels:true});
   await e('lv-game').waitFor();
   A.equal(await p.locator('html').getAttribute('data-lv-pipe'),'none');
   const scene=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.startsWith('rika-quest.aqua.'))));
   A.equal(JSON.parse(scene['rika-quest.aqua.icewing.v1']).weirSent,true);
   A.ok(!Object.hasOwn(scene,'rika-quest.aqua.icewing.linked.v1'));
   A.deepEqual(errors,[]);fs.writeFileSync('earned-linked-'+engine+'.json',JSON.stringify(scene,null,2));
   console.log(engine,'Reached Linked Vessels through real Cold, branch, Thaw, falls, and Weir inputs; no linked puzzle state seeded.');
  }finally{await b.close()}
 }finally{server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
