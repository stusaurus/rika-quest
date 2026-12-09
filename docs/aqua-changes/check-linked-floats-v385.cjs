const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const engine=process.env.ENGINE||'chromium',roots={old:path.resolve(process.argv[2]),new:path.resolve(process.argv[3])};
const prereq=JSON.parse(fs.readFileSync(process.argv[4],'utf8')),K='rika-quest.aqua.icewing.linked.v1';
A.ok(!Object.hasOwn(prereq,K)&&JSON.parse(prereq['rika-quest.aqua.icewing.v1']).weirSent);
const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp'};
const server=createServer((req,res)=>{try{
 const match=new URL(req.url,'http://127.0.0.1').pathname.match(/^\/(old|new)\/((?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp))$/);
 if(!match)throw Error('invalid path');
 res.writeHead(200,{'Content-Type':types[match[2].split('.').at(-1)]}).end(fs.readFileSync(path.join(roots[match[1]],match[2])));
}catch{res.writeHead(404).end()}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
  const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
  const proofs=[];
  try{for(const width of process.env.WIDTH?[+process.env.WIDTH]:[320,390,834])for(const mode of ['old','new','offline']){
   const c=await b.newContext({viewport:{width,height:width===834?1112:844},hasTouch:true,reducedMotion:'reduce'});try{
    const p=await c.newPage();p.setDefaultTimeout(30000);const errs=[],missing=[];
    p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))missing.push(r.url());});
    await p.addInitScript(f=>{if(!sessionStorage.getItem('earned-linked')){
      for(const [k,v] of Object.entries(f))localStorage.setItem(k,v);
      sessionStorage.setItem('earned-linked','1');
    }},prereq);
    await p.goto(mode==='offline'?pathToFileURL(path.join(roots.new,'linked-vessels.html')).href:
      'http://127.0.0.1:'+server.address().port+'/'+mode+'/linked-vessels.html',{waitUntil:'domcontentloaded'});
    const e=id=>p.locator('#'+id), h=()=>p.locator('html');
    const storage=()=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
    const linked=()=>p.evaluate(k=>localStorage.getItem(k),K);
    const state=async(pipe,open)=>{A.equal(await h().getAttribute('data-lv-pipe'),pipe);A.equal(await h().getAttribute('data-lv-open'),String(open));A.equal(await e('lv-passage-hit').isVisible(),open)};
    const stage=async(pipe,filled=false)=>{
      const y=await p.evaluate(()=>{
       const a=['source','narrow','wide'].map(x=>+document.getElementById('lv-'+x+'-water').getAttribute('height'));
       const m=['narrow','wide'].map(x=>Number(document.getElementById('lv-'+x+'-float').getAttribute('transform').match(/translate\(0 ([^)]*)/)[1]));
       const anchors=['narrow','wide'].map(x=>{const c=document.getElementById('lv-'+x+'-float').querySelector('circle');return [+c.getAttribute('cx'),+c.getAttribute('cy'),+c.getAttribute('r')]});
       return {water:a,offset:m,anchors};
      });
      const expected=(14448+(filled?4200:0))/(112+(pipe==='wide'?148:pipe==='narrow'?72:0));
      A.ok(Math.abs(y.water[0]-expected)<.001,[y,expected]);A.equal(y.water[1],pipe==='narrow'?y.water[0]:0);A.equal(y.water[2],pipe==='wide'?y.water[0]:0);
      A.equal(y.offset[0]+y.water[1],0);A.equal(y.offset[1]+y.water[2],0);
      A.deepEqual(y.anchors,[[329,313,mode==='old'?4.2:2.5],[496,313,mode==='old'?4.2:2.5]]);
      return +expected.toFixed(3);
    };
    const shot=async tag=>{
      if(!process.env.SHOTS||mode==='offline')return;
      await p.evaluate(()=>document.activeElement?.blur());
      const scene=p.locator('.lv-scene');await scene.scrollIntoViewIfNeeded();
      const geom=await scene.evaluate(s=>{
       const frame=s.getBoundingClientRect();
       return ['narrow','wide'].map(x=>{
        const e=s.querySelector('#lv-painted-'+x+'-float').getBoundingClientRect();
        return [e.x-frame.x,e.y-frame.y,e.right-frame.x,e.bottom-frame.y];
       });
      });
      const key=path.join('proof',engine+'-'+width+'-'+mode+'-'+tag);
      await scene.screenshot({path:key+'.png',animations:'disabled'});fs.writeFileSync(key+'.json',JSON.stringify(geom));
    };
    const touch=async id=>{
      const b=e(id);await b.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));const r=await b.boundingBox();
      A.ok(r&&r.width>=44&&r.height>=44,[id,r]);
      const x=r.x+r.width/2,y=r.y+r.height/2;
      A.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('button,a')?.id,[x,y]),id);
      await p.touchscreen.tap(x,y);
    };
    await e('lv-game').waitFor();A.ok(await e('lv-locked').isHidden());
    A.equal(await linked(),null);await state('none',false);const h0=await stage('none');
    const art=await p.locator('#lv-painted-narrow-float,#lv-painted-wide-float').evaluateAll(async es=>Promise.all(es.map(async el=>{
     const i=new Image();i.src=el.href.baseVal;await i.decode();return {w:i.naturalWidth,h:i.naturalHeight,paint:el.getAttribute('pointer-events'),bounds:[+el.getAttribute('width'),+el.getAttribute('height')]};
    })));
    A.equal(art.length,2);for(const x of art)A.deepEqual(x,{w:mode==='old'?300:380,h:mode==='old'?184:233,paint:'none',bounds:[38,23.3]});
    A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await shot('unconnected');
    await touch('lv-wide-hit');await state('wide',false);const lo=await stage('wide');
    A.ok(await e('lv-narrow-hit').isDisabled());await shot('wide-low');
    await touch('lv-reserve-hit');await state('wide',true);const hi=await stage('wide',true);A.ok(hi>lo);
    A.equal(await p.evaluate(()=>document.activeElement?.id),'lv-passage-hit');
    A.ok(await e('lv-reserve-hit').isDisabled());const saved=await linked();
    await e('lv-reserve-hit').dispatchEvent('click');A.equal(await linked(),saved);
    await shot('wide-open');
    await p.reload({waitUntil:'domcontentloaded'});await state('wide',true);A.equal(await linked(),saved);await stage('wide',true);
    await e('lv-reset').click();await state('none',false);await stage('none');A.ok(await e('lv-reserve-hit').isEnabled());
    await touch('lv-narrow-hit');await state('narrow',true);const n=await stage('narrow');A.ok(n>lo);
    await shot('narrow-open');
    const now=await storage();for(const [key,val] of Object.entries(prereq))A.equal(now[key],val);
    await e('lv-passage-hit').press('Enter');
    await p.waitForURL('**/canal.html?arrive=ice-stone',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>document.documentElement.dataset.canalRoom==='gallery');
    A.deepEqual(errs,[]);A.deepEqual(missing,[]);
    proofs.push({engine,width,mode,neutral:h0,wideLow:lo,wideOpen:hi,narrow:n,datumCentersExact:true,physicalTargets:true,save:true,galleyReturn:true,noOtherStorageWrites:true});
    console.log(JSON.stringify(proofs.at(-1)));
   }finally{await c.close();}
  }}finally{await b.close();}
  fs.writeFileSync('linked-floats-'+engine+'.json',JSON.stringify(proofs,null,2));
 }finally{server.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
