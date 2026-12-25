'use strict';
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-go],[data-act]');if(!target||target.disabled)return;
 e.preventDefault();if(target.dataset.go){visit(target.dataset.go);return}
 const fn=actions[target.dataset.act];if(!fn)throw Error('Missing button action '+target.dataset.act);
 fn(target.dataset.val,target,e)
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target;
 if(f.id==='urlForm')address($('#url').value);
 else if(f.id==='searchForm')runSearch($('#query').value);
 else if(forms[f.id])forms[f.id](new FormData(f),f);
 else throw Error('Missing form action '+f.id)
});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey)return;
 const key=e.key.toLowerCase(),writing=e.target.matches('input,textarea,select,[contenteditable=true]');
 if(!panel.open&&e.altKey&&key==='b'){
   e.preventDefault();
   const id=entry();if(!S.marks.includes(id)){S.marks.push(id);persist();toast('Bookmarked · '+titleOf(id))}
   else historyWindow(true);
   return
 }
 if(!panel.open&&e.altKey&&['arrowleft','arrowright','h','l','s'].includes(key)){
   e.preventDefault();
   if(key==='arrowleft')back();if(key==='arrowright')forward();if(key==='h')visit('home');
   if(key==='l'||key==='s'){const el=$(key==='l'?'#url':'#query');el.focus();el.select()}return
 }
 if(e.altKey||writing)return;
 if(key==='?'&&!panel.open){e.preventDefault();helpWindow()}
 if(key==='n'&&(!panel.open||activePanel==='notebook')){e.preventDefault();if(panel.open)closePanel();else notebook()}
});
document.addEventListener('input',e=>{
 if(e.target.id==='jot'){S.jot=e.target.value;persist()}
 if(e.target.id==='volume'){S.volume=Number(e.target.value)/100;changeVolume();persist()}
});
document.addEventListener('change',e=>{
 const field=e.target,id=field.form?.id;
 if(!Object.hasOwn(draftFields,id)||!draftFields[id].includes(field.name))return;
 S.draft[id]??={};S.draft[id][field.name]=field.value;persist()
});
$('#loadGame').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return;
 try{
  if(file.size>700000)throw Error('Oversize');const restored=normalize(await file.text());
  awaitingSave=restored;
  show('Replace saved game?',`<p>This file contains ${restored.seen.length} visited pages and ${restored.endings.length} endings. Restoring it replaces your current game.</p><div class="dialogue">${act('save','Cancel')}${act('restore','Replace and restore')}</div>`,'restore')
 }catch{awaitingSave=null;show('Cannot restore',`<p>This isn’t a compatible Low Tide save. Your game is unchanged.</p><div class="dialogue">${act('save','Back')}</div>`,'save')}
});
for(let ev of ['mouseover','focusin'])document.addEventListener(ev,e=>{
 const id=e.target.closest('[data-go]')?.dataset.go;
 $('#statusText').textContent=id?urlOf(id):'Done'
});
document.addEventListener('mouseout',e=>{if(e.target.closest('[data-go]'))$('#statusText').textContent='Done'});
panel.addEventListener('click',e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()}});
panel.addEventListener('close',()=>{if(!panel.open){activePanel='';awaitingSave=null}});
screenEl.addEventListener('scroll',()=>{if(!reading){remember();clearTimeout(scrollTimer);scrollTimer=setTimeout(persist,140)}},{passive:true});
document.addEventListener('visibilitychange',()=>{
 document.documentElement.classList.toggle('asleep',document.hidden);
 if(document.hidden){remember();persist();pauseAudio();clearTimeout(alertTimer);$('#alert').textContent=''}
});
window.addEventListener('pagehide',()=>{remember();persist();pauseAudio()});
function boot(){
 let bad=false;try{const existing=localStorage.getItem(BOOK);if(existing)S=normalize(existing)}catch{bad=true}
 visit(entry(),'restore');if(bad)toast('Couldn’t open a saved game. A fresh copy is running.')
}
boot();
