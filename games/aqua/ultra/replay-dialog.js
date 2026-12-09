(()=>{'use strict';
const key=n=>'rika-quest.aqua.ultra'+n+'.v1';
let box,title,body,confirmBtn,cancelBtn,wholeBtn,returnFocus,callback,mode;
function button(id,text){
 const b=document.createElement('button');b.type='button';b.id=id;b.textContent=text;return b;
}
function build(){
 const style=document.createElement('style');
 style.textContent=`#aquaReplay{display:none;inset:0;max-width:calc(100% - 28px);width:27rem;margin:auto;padding:20px;color:#fff2cf;background:#142c33;border:1px solid #ba9b60;border-radius:14px;box-shadow:0 0 0 100vmax #07151ac9;font:16px system-ui,sans-serif;z-index:70}
 #aquaReplay[open]{display:block;position:fixed}#aquaReplay::backdrop{background:#07151a78}
 #aquaReplay h2{font:700 1.21rem system-ui,sans-serif;margin:0 0 10px}#aquaReplay p{line-height:1.55;margin:0 0 12px;color:#e3e6cf}
 #aquaReplay .replayActions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
 #aquaReplay button{min-height:44px;font:600 .88rem system-ui,sans-serif;padding:7px 9px;border:1px solid #886f49;border-radius:8px;color:#f9edd3;background:#23494b}
 #aquaReplay #aquaReplayYes{background:#e9c484;color:#1b2928}#aquaReplay #aquaReplayWhole{margin-top:9px;background:transparent;color:#e7d0a3}
 #aquaReplay [hidden]{display:none!important}`;
 document.head.append(style);
 box=document.createElement('dialog');box.id='aquaReplay';
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','aquaReplayTitle');box.setAttribute('aria-describedby','aquaReplayText');
 title=document.createElement('h2');title.id='aquaReplayTitle';
 body=document.createElement('p');body.id='aquaReplayText';
 const bar=document.createElement('div');bar.className='replayActions';
 confirmBtn=button('aquaReplayYes','このステージを最初から');
 cancelBtn=button('aquaReplayCancel','もどる');
 wholeBtn=button('aquaReplayWhole','全7ステージを最初から…');
 bar.append(cancelBtn,confirmBtn);box.append(title,body,bar,wholeBtn);
 document.body.append(box);
 cancelBtn.onclick=close;wholeBtn.onclick=()=>render('whole');confirmBtn.onclick=confirmChoice;
 box.addEventListener('cancel',e=>{e.preventDefault();close();});
 box.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();close();return;}
  if(e.key!=='Tab')return;
  const controls=[cancelBtn,confirmBtn,...(wholeBtn.hidden?[]:[wholeBtn])],i=controls.indexOf(document.activeElement);
  if((e.shiftKey&&i<=0)||(!e.shiftKey&&(i===-1||i===controls.length-1))){
   e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus();
  }
 });
}
function render(view){
 mode=view;
 title.textContent=view==='whole'?'冒険を最初から始める？':'やり直す';
 body.textContent=view==='whole'?'全7ステージの進みぐあいと、はっけんノートが消えます。音の設定はそのままです。':'このステージの進みぐあいだけをリセットします。ほかのステージの記録は残ります。';
 confirmBtn.textContent=view==='whole'?'全7ステージをリセット':'このステージを最初から';
 wholeBtn.hidden=view==='whole';
 cancelBtn.focus({preventScroll:true});
}
function close(){
 if(box.open&&typeof box.close==='function')box.close();
 if(box.hasAttribute('open'))box.removeAttribute('open');
 returnFocus?.focus({preventScroll:true});
}
function confirmChoice(){
 if(mode!=='whole'){
  const reset=callback;close();reset();return;
 }
 const items=Array.from({length:7},(_,i)=>key(i+1));
 let old;
 try{
  old=items.map(k=>localStorage.getItem(k));
  for(const k of items)localStorage.removeItem(k);
 }catch{
  if(old)for(let i=0;i<items.length;i++)try{if(old[i]!==null)localStorage.setItem(items[i],old[i]);}catch{}
  body.textContent='この画面では保存を消せませんでした。ブラウザで開き直してみてください。';
  return;
 }
 location.replace(new URL('index.html',location.href).href);
}
window.AquaReplay={bind(trigger,reset){
 trigger.onclick=()=>{
  if(!box)build();
  if(box.hasAttribute('open'))return;
  returnFocus=trigger;callback=reset;
  try{if(typeof box.showModal==='function')box.showModal();else box.setAttribute('open','');}catch{box.setAttribute('open','');}
  render('stage');
 };
}};
})();
