const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
const K='rika-quest.aqua.canal-city.v1',HOME='rika-quest.aqua.ultra7.v1';
(async()=>{
const all=[], dir=path.resolve('proof');
for(const engine of ['chromium','webkit']){
 const b=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_BINARY,args:['--no-sandbox']}:{});
 try{for(const width of [320,390,834])for(const [label,folder] of [['old','prev/candidate'],['new','exact']]){
 const root=path.resolve(folder),R=require(path.join(root,'restore-model.js')),M=require(path.join(root,'canal-route-model.js'));
 let end={...R.INITIAL,seal:true,vent:true,hose:'garden',reservoir:2,turbine:5,garden:2,city:true,attempted:true,status:'restored'};
 let district={...M.initial(),room:'gallery',visited:['terrace','workbench','waterworks','garden','fountain','gallery'],found:true,tube:'placed',primed:true,clipped:true,intake:'low',outlet:'lower',tank:1,garden:5,fountain:2};
 A.ok(R.restore(end)&&M.restore(district));
 const p=await b.newPage({viewport:{width,height:width>500?1112:844},hasTouch:width<500,reducedMotion:'reduce'});
 try{const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(({end,district,K,HOME})=>{if(!sessionStorage.getItem('v379-focus-ready')){localStorage.setItem(HOME,JSON.stringify(end));localStorage.setItem(K,JSON.stringify(district));sessionStorage.setItem('v379-focus-ready','1');}},{end,district,K,HOME});
 await p.goto(pathToFileURL(path.join(root,'canal.html')).href);
 const win=p.locator('#canal-window'),prop=p.locator('#gallery-return-paint'),hit=p.locator('#canal-hits [data-canal-action="gallery-return"]'),release=p.locator('#canal-hits [data-canal-action="gallery-release"]'),bottom=p.locator('#canal-actions [data-canal-action="gallery-return"]');
 await prop.waitFor();await win.scrollIntoViewIfNeeded();
 const attr=await prop.evaluate(async e=>{const im=new Image();im.src=e.href.baseVal;await im.decode();return [e.getAttribute('x'),e.getAttribute('y'),e.getAttribute('width'),e.getAttribute('height'),im.naturalWidth,im.naturalHeight]});
 A.deepEqual(attr,['355','264','134','61',...(label==='new'?[402,183]:[268,122])]);
 const dims=await win.boundingBox();A.ok(dims&&dims.width<=width+1);A.ok(await hit.isDisabled());
 const style=await p.addStyleTag({content:'#canal-actor,.canal-hit span,.canal-hit::after,.gallery-svg-label{visibility:hidden!important}'});
 if(width===390||width===834){
  await win.screenshot({path:path.join(dir,engine+'-'+width+'-'+label+'.png'),animations:'disabled'});
  const [o,a]=await Promise.all([win.boundingBox(),prop.boundingBox()]);
  fs.writeFileSync(path.join(dir,engine+'-'+width+'-'+label+'.json'),JSON.stringify({x:a.x-o.x,y:a.y-o.y,w:a.width,h:a.height}));
 }
 await style.evaluate(x=>x.remove());
 const measure=async values=>p.waitForFunction(([k,v])=>{const g=JSON.parse(localStorage.getItem(k)).gallery;return [g.supply,g.west,g.east,g.gate].join(',')===v.join(',')},[K,values],{timeout:5500});
 const input=async l=>{if(width<500)await l.tap();else await l.click()};
 if(label==='new'){
  await input(release);await measure([2,1,0,'west']);
  const pos=await prop.evaluate(e=>{const pt=e.ownerSVGElement.createSVGPoint();pt.x=465;pt.y=277;const p=pt.matrixTransform(e.getScreenCTM());const k=document.elementFromPoint(p.x,p.y)?.closest('[data-canal-action]');return {x:p.x,y:p.y,k:k?.dataset.canalAction};});
  A.equal(pos.k,'gallery-return',JSON.stringify(pos));
  const h=await hit.boundingBox();A.ok(h.width>=44&&h.height>=44);
  if(width<500)await p.touchscreen.tap(pos.x,pos.y);else await p.mouse.click(pos.x,pos.y);
  await measure([3,0,0,'west']);A.ok(await hit.isDisabled());
  await input(release);await measure([2,1,0,'west']);
  await bottom.focus();await bottom.press('Enter');await measure([3,0,0,'west']);
  await p.reload();await measure([3,0,0,'west']);A.ok(await hit.isDisabled());
  A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  all.push({engine,width,visualGripHit:true,keyboard:true,originalWaterCount:true,reload:true,hitWidth:h.width,hitHeight:h.height});
 } 
 A.deepEqual(errors,[]);
 }finally{await p.close();}
 }}finally{await b.close();}
}
fs.writeFileSync('browser-proof.json',JSON.stringify(all,null,2));console.log(all);
})().catch(e=>{console.error(e);process.exitCode=1});
