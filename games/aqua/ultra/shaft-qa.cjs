const A=require('node:assert/strict'),{test}=require('node:test'),M=require('./shaft-model.js');
test('same force on locked output compresses air markedly more than water (unit approximation)',()=>{
 const a=M.atForce('air',.8),w=M.atForce('water',.8);
 A.equal(a.force,w.force);A.ok(a.compressed>25&&w.compressed<1.5);A.ok(w.remaining>a.remaining);
 A.equal(M.paired([{medium:'air',force:.9},{medium:'water',force:.2}]),false);
 A.equal(M.comparison([{medium:'air',force:.74},{medium:'water',force:.76}]).force,.75);
 A.equal(M.paired([{medium:'air',force:.72},{medium:'water',force:.76}]),false);
});
test('under lift load, air transmits some motion but cannot reach the landing; water makes it',()=>{
 const a=M.drive('air',56),w=M.drive('water',56);
 A.ok(a.out>0&&a.out<w.out);A.equal(a.gate,false);A.equal(w.gate,true);
 for(const x of [a,w])A.equal(x.travel,x.compressed+x.out);
});
test('a disconnected circuit never moves, a locked out piston stays pinned, removal of force releases air compression',()=>{
 A.equal(M.drive('water',56,{linked:false}).out,0);
 A.equal(M.drive('water',56,{locked:true}).out,0);
 A.equal(M.atForce('air',0).compressed,0);
 A.throws(()=>M.drive('liquid',30));
});
test('the shipped controller can apply pointer input through the exported model',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),p=require('node:path');
 const read=f=>fs.readFileSync(p.join(__dirname,f),'utf8'),events=new Map();
 const nodes=Object.fromEntries(Array.from(read('shaft.html').matchAll(/\bid="([\w-]+)"/g),m=>[m[1],node(m[1])]));
 function node(id){return {id,style:{setProperty(){}},dataset:{},attr:{},classList:{toggle(){}},setAttribute(k,v){this.attr[k]=v},toggleAttribute(k,v){this.attr[k]=v},replaceChildren(){},addEventListener(n,f){events.set(id+':'+n,f);}}}
 const document={...node('doc'),getElementById:id=>nodes[id],documentElement:node('html'),createElement:node};
 vm.runInNewContext(read('shaft.js'),{window:{AquaShaft:M,AquaReplay:{bind(b,fn){b.onclick=fn;}}},document,localStorage:{getItem(){},setItem(){}}});
 A.equal(nodes.shaft.dataset.ready,'true');
 nodes.shaft.createSVGPoint=()=>({matrixTransform(){return this;}});
 nodes.shaft.getScreenCTM=()=>({inverse(){}});
 const ev=y=>({target:{closest:()=>true},button:0,pointerType:'mouse',isPrimary:true,pointerId:1,clientX:220,clientY:y,preventDefault(){}});
 events.get('shaftPlunger:pointerdown')(ev(177));events.get('doc:pointermove')(ev(260));events.get('doc:pointerup')(ev(260));
 A.equal(nodes.shaftPlunger.attr['aria-valuenow'],'100');
 A.ok(+nodes.mediumFill.attr.height<90);
 nodes.release.onclick();A.equal(nodes.mediumFill.attr.height,118);
 nodes.water.onclick();nodes.press.onclick();A.ok(+nodes.mediumFill.attr.height>115);
 nodes.pin.onclick();nodes.press.onclick();A.equal(nodes.shaftPassed.hidden,false);
});
test('the force witness remembers the latest eligible reading for the other fluid only',()=>{
 const items=[{medium:'air',force:.9},{medium:'water',force:1},{medium:'air',force:.721},{medium:'air',force:.31}];
 A.equal(M.oppositeForce(items,'water'),.7);
 A.equal(M.oppositeForce(items,'air'),1);
 A.equal(M.oppositeForce(items.slice(0,1),'air'),null);
});
test('same push and circuit: air reaches the landing with light cargo but not stone',()=>{
 const a=M.drive('air',M.STROKE,{cargo:'basket'}),b=M.drive('air',M.STROKE,{cargo:'stone'});
 A.equal(a.gate,true);A.equal(b.gate,false);A.ok(a.out-b.out>15);
 A.equal(M.drive('water',M.STROKE,{cargo:'stone'}).gate,true);
 A.equal(M.drive('air',M.STROKE,{cargo:'basket',linked:false}).out,0);
 A.equal(M.drive('air',M.STROKE,{cargo:'basket',locked:true}).out,0);
 A.deepEqual(M.drive('air',M.STROKE,{}),b);
 const x={material:'air',cargo:'stone',stroke:1};
 A.equal(M.cargoPair([x,{...x,cargo:'basket',stroke:.8}]),null);
 A.equal(M.cargoPair([x,{...x,cargo:'basket',material:'water'}]),null);
 A.deepEqual(M.cargoPair([x,{...x,cargo:'basket'}]),{material:'air',stroke:1,stone:b,basket:a});
});
test('the tube comparison only pairs the same liquid, cargo and settled stroke',()=>{
 const one={material:'water',cargo:'stone',stroke:1,linked:false};
 const other={...one,linked:true};
 A.equal(M.couplingPair([one,{...other,stroke:.85}],'water','stone'),null);
 A.equal(M.couplingPair([one,{...other,cargo:'basket'}],'water','stone'),null);
 A.equal(M.couplingPair([one,{...other,material:'air'}],'water','stone'),null);
 A.deepEqual(M.couplingReadings([one,{...other,stroke:.87},{...other,linked:'true'},null]),[one]);
 const pair=M.couplingPair([one,other],'water','stone');
 A.equal(pair.joined.travel,pair.apart.travel);
 A.equal(pair.apart.out,0);
 A.equal(pair.joined.gate,true);
});
