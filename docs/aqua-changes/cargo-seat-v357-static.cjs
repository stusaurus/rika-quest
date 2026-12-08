const {test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),{join,resolve}=require('node:path'),{createHash}=require('node:crypto');
const [baseline,dist]=[process.env.AQUA_BASE,process.env.AQUA_DIST].map(x=>resolve(x));
const files=d=>Object.fromEntries(fs.readdirSync(d,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()).map(e=>{
 const p=join(e.parentPath,e.name);return [p.slice(d.length+1),createHash('sha256').update(fs.readFileSync(p)).digest('hex')];
}));
const read=(d,f)=>fs.readFileSync(join(d,f),'utf8');
const spec=JSON.parse(fs.readFileSync(join(__dirname,'v357-cargo-seat-scope.json'),'utf8'));
test('only the two verified scene presentation files change',()=>{
 const a=files(baseline),b=files(dist);A.deepEqual(Object.keys(a).sort(),Object.keys(b).sort());A.equal(Object.keys(a).length,593);
 const changes=Object.keys(a).filter(k=>a[k]!==b[k]).sort();A.deepEqual(changes,['shaft.css','shaft.html']);A.equal(spec.unchanged,591);
 for(const key of changes)A.deepEqual(spec.changed[key],{before:a[key],after:b[key]});
});
test('the original owned artwork is attached to the moving cage, and guides cannot catch pointer events',()=>{
 const h=read(dist,'shaft.html'),css=read(dist,'shaft.css');
 const cage=h.indexOf('<g id="shaftCage">'),strip=h.indexOf('id="shaftCargoSeatPaint357"'),eye=h.indexOf('id="shaftLatchEye"');
 A.ok(cage>=0&&cage<strip&&strip<eye);
 A.match(h,/<image id="shaftCargoSeatPaint357" href="assets\/shaft-landing-shoe-painted-v1\.webp" x="436" y="355" width="81" height="14" preserveAspectRatio="none" pointer-events="none" aria-hidden="true"\/>/);
 const t=h.match(/<g id="cargoTransfer3"[\s\S]+?<use id="cargoInHand3"[^>]*\/>/)[0];
 A.match(t,/<g id="cargoTransfer3" aria-hidden="true" pointer-events="none" hidden>/);
 A.doesNotMatch(t,/stroke-dasharray/);
 A.match(css,/#cargoTransfer3\[data-near=true\] #cargoLanding3\{opacity:1/);
});
test('air / water and light / heavy payload remain distinct, no gameplay changes',()=>{
 const M=require(join(dist,'shaft-model.js')), max=M.STROKE;
 A.equal(M.drive('air',max,{cargo:'stone'}).gate,false);
 A.equal(M.drive('air',max,{cargo:'basket'}).gate,true);
 A.equal(M.pressesPlate('basket'),false);
 A.equal(M.pressesPlate('ballast'),true);
 A.equal(M.drive('water',max,{cargo:'stone'}).gate,true);
 A.equal(M.drive('water',max,{cargo:'stone',locked:true}).gate,false);
});
