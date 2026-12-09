"""Prevent a touch completing the latch being reinterpreted as a new exit click."""
from pathlib import Path
p=Path('candidate/canal.js'); t=p.read_text()
parts=[
 ('const artRoot=$(\'canal-art\'),actor=$(\'canal-actor\');\n',
  '''const artRoot=$('canal-art'),actor=$('canal-actor');
let liftLatchTrailing=null;
$('canal-window').addEventListener('pointerdown',ev=>{if(ev.isTrusted)liftLatchTrailing=null;},true);
'''),
 (''' if(!ev.isTrusted||(!trailingCliffClick&&!trailingGalleryClick))return;
 if(trailingCliffClick)cliffTrailingClick=null;
''',
  ''' const exit=ev.target.closest('[data-canal-action]')?.dataset.canalAction;
 const trailingLiftExit=Boolean(liftLatchTrailing&&ev.detail>0&&now<liftLatchTrailing.until&&
  (exit==='clock-court'||exit==='terrace')&&Math.hypot(ev.clientX-liftLatchTrailing.x,ev.clientY-liftLatchTrailing.y)<=16);
 if(!ev.isTrusted||(!trailingCliffClick&&!trailingGalleryClick&&!trailingLiftExit))return;
 if(trailingCliffClick)cliffTrailingClick=null;
 if(trailingLiftExit)liftLatchTrailing=null;
'''),
 ('''       galleryTouchClick={action:k,until:performance.now()+520};touchRecovery=false;select();return;
''',
  '''       if(el===hit&&k==='lift-latch'&&ev.isTrusted)liftLatchTrailing={x:ev.clientX,y:ev.clientY,until:performance.now()+520};
       galleryTouchClick={action:k,until:performance.now()+520};touchRecovery=false;select();return;
''')
]
for before,after in parts:
 assert t.count(before)==1
 t=t.replace(before,after)
n=p.with_suffix('.guarded.js');n.write_text(t);n.replace(p)
