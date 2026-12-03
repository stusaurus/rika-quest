const A=require('node:assert/strict'),{join,resolve}=require('node:path'),{pathToFileURL}=require('node:url');
const pw=require(process.env.PLAYWRIGHT_PACKAGE||'playwright');
(async()=>{
 const eng=process.env.ENGINE||'chromium',b=await pw[eng].launch();
 const base=resolve(process.env.AQUA_BASELINE||'../../../../aq142-pedestal/games/aqua/ultra');
 const targets={tank:['data-operating','data-wet','data-matched','data-dock-ready','data-dock-seat'],paper:['data-wet','data-previous-contact'],tiltWheel:['aria-valuenow','aria-valuetext'],crankMotion:['opacity'],labSignal:['opacity'],dockLight:['fill'],hoseConnector:['aria-disabled'],feedPump:['aria-disabled'],failureChoices:['data-single'],observation:['data-recheck','#text'],feedRead:['#text'],failureChoiceTitle:['#text']};
 const f=async(root,width,height)=>{
  const p=await b.newPage({viewport:{width,height},hasTouch:true,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto(pathToFileURL(join(root,'index.html')).href);
  const e=id=>p.locator('#'+id);
  await e('findCup').tap();await p.waitForFunction(()=>!document.querySelector('#launch').disabled,null,{polling:50});await e('launch').tap();
  await e('tank').waitFor();
  const pts=await e('tank').evaluate(s=>[[174,145],[174,278]].map(([x,y])=>{const v=s.createSVGPoint();v.x=x;v.y=y;const q=v.matrixTransform(s.getScreenCTM());return [q.x,q.y]}));
  await p.evaluate(w=>{
   window.statusWrites={attrs:0,text:0,transforms:0};
   const mo=new MutationObserver(rs=>{for(const r of rs){
    if(r.target.id==='cup'&&r.attributeName==='transform')window.statusWrites.transforms++;
    else if(r.type==='childList')window.statusWrites.text++;
    else window.statusWrites.attrs++;
   }});
   for(const [k,v] of Object.entries(w)){const attrs=v.filter(x=>x!=='#text');mo.observe(document.getElementById(k),{attributes:!!attrs.length,attributeFilter:attrs.length?attrs:undefined,childList:v.includes('#text')});}
   mo.observe(document.querySelector('#cup'),{attributes:true,attributeFilter:['transform']});
  },targets);
  await p.mouse.move(...pts[0]);await p.mouse.down();await p.mouse.move(...pts[1],{steps:30});await p.mouse.up();
  const read=await p.evaluate(()=>({...window.statusWrites,wet:document.querySelector('#tank').dataset.wet,pose:document.querySelector('#cup').getAttribute('transform'),help:document.querySelector('#observation').textContent,search:!document.querySelector('#findTools').hidden,retry:!document.querySelector('#retry').hidden}));
  A.equal(read.wet,'true');A.equal(read.search,true);A.equal(read.retry,true);A.deepEqual(errors,[]);
  await p.close();return read;
 };
 try{for(const [width,height] of [[834,1112],[390,844]]){
  const pre=await f(base,width,height),after=await f(__dirname,width,height);
  for(const k of ['wet','pose','help','search','retry','transforms'])A.equal(after[k],pre[k],k);
  A.ok(after.transforms>=28,JSON.stringify({after}));
  A.ok(after.attrs<pre.attrs*.25&&after.text<pre.text*.25,JSON.stringify({pre,after}));
  console.log(JSON.stringify({eng,width,height,pre,after,scope:'MutationObserver counts, not touch latency or device performance'}));
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
