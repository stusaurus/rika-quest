const A=require('node:assert/strict'),fs=require('fs'),http=require('http'),{join}=require('path');
const pw=require(process.env.PLAYWRIGHT_PACKAGE),base=process.argv[2],engine=process.env.ENGINE;
const files=new Set(['quest-model.js','journey-model.js','vent-latch-model.js','vent-latch-save.js']);
const html='<!doctype html><meta charset="utf-8"><title>セーブ互換性の検証</title>'+[...files].map(s=>'<script src="'+s+'"></script>').join('')+'<p>Stage 1 save compatibility fixture</p>';
const server=http.createServer((req,res)=>{const name=req.url.slice(1);if(name===''){res.setHeader('Content-Type','text/html');return res.end(html);}if(!files.has(name)){res.writeHead(404);return res.end();}res.setHeader('Content-Type','application/javascript');return res.end(fs.readFileSync(join(base,name)));});
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const url='http://127.0.0.1:'+server.address().port+'/',b=await pw[engine].launch(engine==='chromium'?{ignoreDefaultArgs:['--disable-dev-shm-usage']}:{});
 try{
 for(const width of [390,834]){
 const p=await b.newPage({viewport:{width,height:820},hasTouch:true}),errors=[]; p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url,{waitUntil:'load'});
 const [key,nextKey]=await p.evaluate(()=>[AquaJourney.key(0),AquaJourney.key(1)]);
 const old=await p.evaluate(([key,n])=>{const s=JSON.stringify({...AquaUltra.take(AquaUltra.init(),'cup'),actor:41,fit:'tape',won:true,seen:['escape','delivery'],trials:[{kind:'wet',fit:'open',depth:305}]});localStorage.setItem(key,s);localStorage.setItem(n,'{"originalNext":true}');return s;},[key,nextKey]);
 await p.reload({waitUntil:'load'});
 const oldRead=await p.evaluate(([key,n])=>{const raw=localStorage.getItem(key),q=AquaJourney.read(localStorage,key),v=AquaVentSave.load(q,AquaUltra);return [raw,v.kind,v.stage.won,AquaVentSave.inspect(q,AquaUltra),localStorage.getItem(n)];},[key,nextKey]);
 A.deepEqual(oldRead,[old,'legacy',true,2,'{"originalNext":true}']);
 await p.evaluate(key=>localStorage.setItem(key,JSON.stringify(AquaUltra.take(AquaVentSave.start(AquaUltra),'cup'))),key);
 const events=[['inlet',false,'release','plain'],['pierce',false,'release','open'],['inlet',true,'release','open'],['remove',true,'transport','open']];
 for(const [event,latched,phase,fit] of events){
  const saved=await p.evaluate(([k,e])=>{const M=AquaUltra,C=AquaVentSave,q=C.load(AquaJourney.read(localStorage,k),M).stage;const raw=JSON.stringify(C.stepEntry(q,e,M));localStorage.setItem(k,raw);return raw;},[key,event]);
  await p.reload({waitUntil:'load'});
  const check=await p.evaluate(([k,n])=>{const M=AquaUltra,C=AquaVentSave,q=C.load(AquaJourney.read(localStorage,k),M).stage;const dry=f=>M.sim({...M.fresh(),x:650,y:305},f);return [localStorage.getItem(k),q.ventLatch.latched,q.ventLatch.phase,q.fit,q.won,C.mayDeliver(q,dry('plug'),M),C.mayDeliver(q,dry('tape'),M),C.mayDeliver(q,dry('open'),M),localStorage.getItem(n)];},[key,nextKey]);
  A.deepEqual(check,[saved,latched,phase,fit,false,phase==='transport',phase==='transport',false,'{"originalNext":true}']);
 }
 A.deepEqual(errors,[]);await p.close();console.log(engine,width,'old progress byte-exact; input events persisted across four genuine reloads; dry tests and later key');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
