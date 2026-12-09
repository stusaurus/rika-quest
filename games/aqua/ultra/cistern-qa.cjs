const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./cistern-model.js');
function settle(s,n=240){for(let i=0;i<n;i++){s=M.tick(s,.016);A.ok(M.validLedger(s));}return s;}
test('air only from a full inward pump stroke following a full outward stroke',()=>{
 let s=M.handle(M.HANDLE,.6,true);A.equal(s.discharge,false);
 s=M.handle(s.state,1,true);A.equal(s.discharge,false);
 s=M.handle(s.state,.35,true);A.equal(s.discharge,false);
 s=M.handle(s.state,0,true);A.equal(s.discharge,true);
 A.equal(M.handle(s.state,0,true).discharge,false);
});
test('bubbles must rise up through the opening, not teleport directly into the cup',()=>{
 const a=M.pump(M.initial(),{linked:true,x:600,y:370});A.equal(a.air,0);A.equal(a.bubbles.length,4);
 const b=settle(a);A.equal(b.air,8);A.equal(b.water,8);A.equal(b.won,false);
 const c=settle(M.pump(b,{linked:true,x:608,y:362}));A.equal(c.water,0);A.equal(c.won,true);
 const d=settle(M.pump(c,{linked:true,x:600,y:365}));A.equal(d.vented,8);A.equal(d.air,16);
});
test('detached, above-surface and under-water but beside or above the opening all leave inside water unchanged',()=>{
 for(const tip of [{linked:false,x:600,y:365},{linked:true,x:600,y:190},{linked:true,x:470,y:365},{linked:true,x:600,y:317}]){
  const s=settle(M.pump(M.initial(),tip));A.equal(s.water,16);A.equal(s.air,0);A.equal(s.vented,8);A.equal(s.won,false);
 }
});
test('mouth edge can catch some bubbles, independent of time-step size and without losing air accounting',()=>{
 const fresh=M.pump(M.initial(),{linked:true,x:549,y:360});
 const a=settle(fresh);A.ok(a.air>0&&a.air<8);
 let b=fresh;for(let i=0;i<60;i++)b=M.tick(b,.07);A.equal(a.air,b.air);A.ok(M.validLedger(b));
});

test('partial lift tracks collected air and submerged bubbles meet the risen opening',()=>{
 A.equal(M.rise(8),0);A.ok(M.rise(12)>0&&M.rise(12)<M.MAX_RISE);
 A.equal(M.rise(M.LIFT),M.MAX_RISE);A.equal(M.rise(M.CAP),M.MAX_RISE);
 let s={...M.initial(),air:12,water:4,issued:12};
 s=M.pump(s,{x:600,y:321,linked:true});
 for(let t=0;t<40;t++)s=M.tick(s,.05);
 A.equal(s.air,16);A.equal(s.won,true);A.equal(M.validLedger(s),true);
});
test('a saved pocket can be poured out either side, only bubbling through the other mouth transfers it',()=>{
 for(const side of [-1,1]) for(const step of [.016,.087,.12]){
  let s=M.bellInitial();
  A.equal(M.bellTilt(s,0),s);s=M.bellTilt(s,side);
  A.equal(s.air,0);A.equal(s.caught,0);A.equal(s.bubbles.length,4);
  A.equal(M.bellTilt(s,-side),s);
  for(let i=0;i<180&&s.bubbles.length;i++){
   A.ok(M.bellValid(s));s=M.bellTick(s,step);
  }
  A.ok(M.bellValid(s));A.equal(s.bubbles.length,0);
  A.deepEqual([s.caught,s.lost],side===1?[8,0]:[0,8]);
  A.equal(M.bellTilt(s,-side),s);
 }
});

test('opening the glass vent releases only previously caught air, replacing it with water',()=>{
 const start=M.initial(),p=M.pump(start,{linked:true,x:600,y:370});
 A.equal(M.bleed(start),start);A.equal(M.bleed(p),p);
 let s=settle(p);A.equal(s.air,8);
 let previous=s.issued;
 for(let i=0;i<4;i++){
  s=M.bleed(s);A.ok(M.validLedger(s));A.equal(s.air,6-2*i);
  A.equal(s.issued,previous);A.equal(s.bubbles.at(-1).relief,true);
 }
 s=settle(s);A.equal(s.air,0);A.equal(s.water,M.CAP);A.equal(s.vented,previous);
 A.equal(s.won,false);
 const again=settle(M.pump(s,{linked:true,x:600,y:370}));A.equal(again.air,8);
 const won=settle(M.pump(again,{linked:true,x:600,y:370}));A.equal(won.won,true);
 A.equal(M.bleed(won),won);
});

test('a partial catch, release, and matched missed stroke start from the same water line',()=>{
 const tip={linked:true,x:549,y:360};
 for(const dt of [.016,.09,.12]){
  let a=M.pump(M.initial(),tip);
  for(let i=0;i<180&&a.bubbles.length;i++)a=M.tick(a,dt);
  A.ok(a.air>0&&a.air<8);const caught=a.air;
  let released=0;
  while(a.air){
   const b=M.bleed(a);A.ok(M.validLedger(b));
   released+=b.bubbles.at(-1).units;a=b;
  }
  A.equal(released,caught);
  while(a.bubbles.length){a=M.tick(a,dt);A.ok(M.validLedger(a));}
  A.equal(a.water,M.CAP);A.equal(a.vented,8);
  const miss=settle(M.pump(a,{...tip,x:690}));
  A.equal(miss.water,M.CAP);A.equal(miss.vented,16);A.equal(miss.won,false);
 }
});

test('only one settled stroke at a comparable depth and same starting water line supports a matched conclusion',()=>{
 const miss={x:706,y:365,before:0,after:0,caught:false},catch0={x:597,y:363,before:0,after:8,caught:true};
 const ok=M.compareTrials([catch0,miss]);A.equal(ok.kind,'matched');A.deepEqual(ok.pair,[miss,catch0]);
 for(const changed of [{...catch0,before:2},{...catch0,y:344},{...catch0,x:705},{y:363,caught:true},{...catch0,after:0}]){
  const bad=M.compareTrials([miss,changed]);A.deepEqual(bad,{kind:'unpaired',pair:null});
 }
 A.deepEqual(M.compareTrials([undefined,null,catch0]),{kind:'none',pair:null});
});

test('moving the collector creates two real routes without sideways bubble guidance',()=>{
 for(const dock of [-1,1])for(const tilt of [-1,1]){
  let a=M.bellDock(M.bellInitial(),dock);A.equal(a.dock,dock);
  a=M.bellTilt(a,tilt);
  A.equal(M.bellDock(a,-dock),a,'do not move an apparatus while measuring');
  while(a.bubbles.length){a=M.bellTick(a,.05);A.ok(M.bellValid(a));}
  A.equal(a.caught,dock===tilt?8:0);
  A.equal(a.lost,dock===tilt?0:8);
 }
});

test('a split records only complete packets at the same rim, not a full stroke, a miss, or an invented legacy result',()=>{
 const edge={x:536,y:369,before:0,after:4,caught:true,escaped:4};
 A.deepEqual(M.splitAtRim(edge),{inside:2,outside:2,side:-1});
 A.deepEqual(M.splitAtRim({...edge,x:636,after:2,escaped:6}),{inside:1,outside:3,side:1});
 for(const changed of [{escaped:undefined},{escaped:0},{after:8,escaped:0},{after:0,caught:false,escaped:8},{x:590},{y:285},{after:3,escaped:5},{before:12,after:16}])
  A.equal(M.splitAtRim({...edge,...changed}),null);
});

test('the float rail is painted separately from the controls and keeps both dock hit rectangles',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const source=fs.readFileSync(path.join(__dirname,'cistern.html'),'utf8');
 const art=source.match(/<image id="bellCastRailPaint2"[^>]+>/)?.[0];
 A.ok(art?.includes('pointer-events="none"')&&art.includes('aria-hidden="true"'));
 A.match(art,/x="50" y="65" width="270" height="56"/);
 const file=fs.readFileSync(path.join(__dirname,art.match(/href="([^"]+)"/)[1]));
 A.equal(file.subarray(8,12).toString(),'WEBP');
 A.match(source,/<g id="bellDockLeft2" class="bellDock2" role="button"[^>]+>\s*<rect x="49" y="94" width="82" height="62"/);
 A.match(source,/<g id="bellDockRight2" class="bellDock2" role="button"[^>]+>\s*<rect x="237" y="94" width="82" height="62"/);
});
