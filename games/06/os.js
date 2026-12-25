'use strict';
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[<>&"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const uniq=a=>[...new Set(a)];
const button=(act,arg,html,css='',attr='')=>`<button type="button" class="${css}" data-do="${act}" data-arg="${esc(arg)}" ${attr}>${html}</button>`;
const iconButton=(act,arg,icon,label,css='',size=17)=>button(act,arg,ico(icon,size),'icon-btn '+css,`title="${esc(label)}" aria-label="${esc(label)}"`);
const avatar=(id,size=39)=>`<img draggable="false" class="avatar" alt="" width="${size}" height="${size}" src="assets/${id}.svg">`;
const actions={},renderers={};
const APPS={
 files:['Files',780,525],mail:['Mail',830,565],messages:['Messages',354,390],
 calendar:['Calendar',743,545],notes:['Notes',738,526],photos:['Photos',774,583],
 wave:['Recordings',736,545],wallet:['Wallet',719,528],news:['Basin Post',797,576],
 signal:['Signal',659,554],tools:['Settings',662,528],pip:['Pip',408,526],
 help:['Help',586,532],mixer:['Field mixer',610,502],trace:['Timeline',735,540],house:['Housephone',801,628]
};
const DOCK=['files','mail','messages','photos','wave','notes','calendar','wallet','news','signal','tools'];
const FOLDERS={home:'Home',personal:'Personal',work:'City work',recent:'Recent',kept:'Saved',trash:'Trash'};
const STORE='merrow.low-water.os2087.v1';
const photoPath=id=>'assets/'+id+(id==='kitchen'?'.svg':'.webp');
const HOME=$('#desktop'), LAYER=$('#layer');
const tabCopies=new Map();
let canPersist=true, overlay='',toastTimer,prevFocus,drag=null,searchIndex=0;
function fresh(){
 return {version:1,wins:[],views:{messages:{id:'kit'},files:{folder:'home'},calendar:{day:22}},
  notes:[],pins:[],trash:records.filter(r=>r.originalTrash).map(r=>r.id),seen:[],replies:[],renamed:{},
  settings:{sound:true,clock:true,contrast:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,large:false,wall:'basin',hour12:false},
  signal:{freq:917,tab:'dial',route:'',site:'',line:'',life:'',topics:[],ending:'',witness:false,family:false},
  hints:{},pip:[],gift:false,elapsed:0};
}
function load(slot=''){
 try{
  const v=JSON.parse(tabCopies.get(slot)??localStorage.getItem(STORE+slot));
  if(v?.version===1&&Array.isArray(v.wins)&&v.settings&&v.views&&v.signal&&Array.isArray(v.notes)&&Array.isArray(v.seen)){
    v.wins=v.wins.filter(w=>Object.hasOwn(APPS,w.id));
    return v;
  }
 }catch{canPersist=false}
}
let S=load()||fresh();
function save(slot=''){
 const copy=JSON.stringify(S);
 try{localStorage.setItem(STORE+slot,copy);tabCopies.delete(slot);if(!slot)canPersist=true;return true}
 catch{tabCopies.set(slot,copy);canPersist=false;return false}
}
const view=id=>S.views[id]??={};
const getWin=id=>S.wins.find(w=>w.id===id);
const front=()=>S.wins.findLast(w=>!w.min);
const winEl=id=>document.getElementById('win-'+id);
const recordTitle=r=>S.renamed[r.id]||r.title;
const seen=id=>S.seen.includes(id);
function mark(id){
 S.seen=[id,...S.seen.filter(t=>t!==id)];
 S.elapsed=Math.max(S.elapsed,Math.min(480,Math.floor(S.seen.length/3)*60));paintClock();
 if(typeof showPipActivity==='function')showPipActivity(id);
}
function toast(msg){
 const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>t.classList.remove('show'),2750);
}
const deskDay=()=>S.signal.ending==='watch'?23:22;
function when(twelve=S.settings.hour12){
 const minutes=(18*60+42+Math.floor(S.elapsed/60))%1440;
 let h=Math.floor(minutes/60),m=minutes%60;
 return [String(twelve?h%12||12:h).padStart(2,'0')+':'+String(m).padStart(2,'0'),twelve?(h<12?'AM':'PM'):''];
}
function paintClock(){
 const [time,a]=when();
 $('#clock').hidden=!S.settings.clock;
 $('#clock').innerHTML=button('open','calendar',`<span class="time">${time}${a?`<small>${a}</small>`:''}</span><span class="date">${deskDay()===23?'Thursday, 23':'Wednesday, 22'} October</span>`,'clock-face','aria-label="Open calendar"');
 const small=$('#bar-time');if(small)small.textContent=time+(a?' '+a:'');
}
function wallpaper(){
 const {wall,large,reduce,contrast}=S.settings;
 document.body.classList.toggle('large',large);
 document.body.classList.toggle('quiet',reduce);
 document.body.classList.toggle('contrast',contrast);
 document.body.dataset.wall=wall;
 $('#wallpaper').style.backgroundImage='url("'+photoPath(wall)+'")';
}
function paintBar(){
 const menu=(id,label,css='')=>button('menu',id,label,'bar-btn '+css,'aria-haspopup="true"');
 $('#bar').innerHTML=`
 <div class="bar-block">
 ${menu('system',obj('planet',25)+'<b>OS 2087</b>','brand')}<i class="sep desk-only"></i>
 ${menu('desktop','Desktop','desk-only menu-word')}${menu('view','View','desk-only menu-word')}${menu('go','Go','menu-word')}${menu('help','Help','menu-word')}
 </div>
 <div class="bar-block status">
 ${iconButton('search','', 'search','Search this desk (⌘ K or /)','',18)}
 ${menu('weather',ico('weather',17)+'<span>14°</span>','weather desk-only')}
 ${iconButton('sound','',S.settings.sound?'volume':'mute',S.settings.sound?'Mute sound':'Enable sound','',19)}
 ${iconButton('menu','connection','wifi','Local relay status','desk-only',18)}
 ${iconButton('menu','power','battery','Power and storage','desk-only',22)}
 <i class="sep"></i>
 ${!S.settings.clock?button('open','calendar','', 'bar-btn','id="bar-time"'):''}
 ${menu('profile',avatar('nell',23)+'<span class="desk-only">Nell Vey</span>'+ico('down',12),'profile')}
 </div>`;
 paintClock();
}
function shortcuts(){
 const link=(act,id,icon,text)=>button(act,id,obj(icon,58)+'<span>'+text+'</span>','shortcut');
 $('#shortcuts').innerHTML=link('folder','personal','personal','Personal')+link('folder','work','work','City work')+link('record','sill','photo','Home.jpg')+link('open','signal','signal','Signal')+link('open','house','house','Housephone')+link('folder','trash','trash','Trash');
 $('#buddy').innerHTML=button('open','pip',obj('pip',78)+'<span>Ask Pip</span>','companion','aria-label="Ask Pip for help" title="Ask Pip for help"');
}
function paintDock(){
 let unread=allRecords().filter(r=>r.app==='mail'&&r.unread&&!seen(r.id)).length;
 const dock=DOCK.concat(S.wins.map(w=>w.id).filter(k=>!DOCK.includes(k)&&k!=='pip'));
 $('#dock').innerHTML=dock.map(k=>{
 const r=getWin(k),active=front()?.id===k, badge=k==='mail'?unread:0;
 const name=APPS[k][0];
 return (k==='tools'?'<i class="dock-split"></i>':'')+button('dock',k,
 `<span class="dock-icon">${obj(k,52)}${badge?`<b class="badge">${badge}</b>`:''}</span><span class="tip">${name}${r?.min?' · minimized':''}</span>`,
 'dock-btn'+(r?' running':'')+(active?' active':''),`aria-label="${esc(name)}" aria-pressed="${active}"`);
 }).join('');
}
function createWindow(id){
 const [,width,height]=APPS[id],area=HOME.getBoundingClientRect(),off=(S.wins.length%5)*23;
 const compact=id==='messages'||id==='pip';
 let x=(area.width-width)/2+off-36,y=(area.height-height)/2+off-52;
 if(compact){x=area.width-width-Math.max(22,area.width*.029);y=id==='messages'?Math.max(30,area.height*.065):area.height-height-105}
 const w={id,x:Math.round(x),y:Math.round(y),w:width,h:height,max:false,min:false};
 S.wins.push(w);return w;
}
function bounds(w){
 const wide=HOME.clientWidth,high=HOME.clientHeight;
 const tiny=wide<640,low=high<490;
 const compact=w.id==='messages'||w.id==='pip';
 const margin=tiny||low?4:9;
 const totalWidth=wide-margin*2,totalHeight=high-margin*2;
 let max=w.max||low||(tiny&&!compact);
 if(w.snap&&!max&&wide>=900){
 const width=Math.floor((wide-margin*3)/2);
 return {x:w.snap==='left'?margin:wide-width-margin,y:margin,width,height:totalHeight};
 }
 const width=max||tiny?totalWidth:clamp(w.w,Math.min(compact?311:427,totalWidth),totalWidth);
 const readingRoom=w.id==='messages'&&w.h===390?((width<345?42:0)+(S.settings.large?52:0)):0;
 const height=max?totalHeight:clamp(w.h+readingRoom,Math.min(298,totalHeight),totalHeight);
 let x=max?margin:clamp(w.x,margin,wide-width-margin), y=max?margin:clamp(w.y,margin,high-height-margin);
 if(tiny&&!max)y=Math.max(margin,high-height-margin-5);
 return {x,y,width,height};
}
function place(w){
 const el=winEl(w.id);if(!el)return;
 const b=bounds(w);
 el.style.cssText=`left:${b.x}px;top:${b.y}px;width:${b.width}px;height:${b.height}px;z-index:${S.wins.indexOf(w)+1}`;
 el.hidden=!!w.min;
 el.classList.toggle('front',front()===w);
 el.classList.toggle('maximized',!!w.max);
}
function arrange(){S.wins.forEach(place)}
function drawWindow(id){
 const w=getWin(id);if(!w)return;
 let el=winEl(id);
 if(!el){
 el=document.createElement('section');el.id='win-'+id;el.className='window '+id+'-window';el.dataset.app=id;
 el.setAttribute('role','region');el.setAttribute('aria-label',APPS[id][0]);el.tabIndex=-1;
 $('#windows').append(el);
 }
 el.innerHTML=`<div class="titlebar" data-move="${id}">
 <div class="title">${id==='pip'?obj('pip',23):ico(id,17)}<strong>${APPS[id][0]}</strong></div>
 <div class="controls">${iconButton('min',id,'min','Minimize '+APPS[id][0])}${iconButton('max',id,w.max?'restore':'max',(w.max?'Restore ':'Maximize ')+APPS[id][0])}${iconButton('close',id,'close','Close '+APPS[id][0])}</div>
 </div><div class="window-body">${renderers[id](view(id))}</div><div class="resize" aria-hidden="true" data-size="${id}"></div>`;
 place(w);
 if(id==='messages'||id==='pip'){
 const area=$('.conversation',el);if(area)area.scrollTop=area.scrollHeight;
 }
 if(typeof syncPlayer==='function')syncPlayer();
}
function raise(id){
 const w=getWin(id);if(!w)return;
 if(front()!==w||w.min){
 if(front()?.id==='house'&&id!=='house')stopHouseChime();
 S.wins=S.wins.filter(win=>win!==w);w.min=false;S.wins.push(w);
 arrange();paintDock();save();
 }
}
function refresh(id){
 const el=winEl(id);if(!el)return;
 const positions=$$('[data-scroll]',el).map(n=>n.scrollTop);
 drawWindow(id);
 $$('[data-scroll]',el).forEach((n,i)=>n.scrollTop=positions[i]||0);
}
function openApp(id,patch){
 if(!Object.hasOwn(APPS,id))return;
 if(front()?.id==='house'&&id!=='house')stopHouseChime();
 dismiss();
 if(patch)Object.assign(view(id),patch);
 let w=getWin(id);
 if(!w)w=createWindow(id);
 if(id==='pip'&&!patch&&S.signal.ending)view('pip').page='';
 raise(id);drawWindow(id);arrange();paintDock();
 if(id==='house')greetHouse();
 save();
 winEl(id).focus({preventScroll:true});
}
function focusOther(){
 const f=front();arrange();paintDock();save();
 if(f)winEl(f.id).focus({preventScroll:true});
}
function closeWin(id){
 S.wins=S.wins.filter(w=>w.id!==id);winEl(id)?.remove();
 if(id==='wave')stopAudio();
 if(id==='mixer')stopMixer();
 if(id==='signal')stopIdent();
 if(id==='house')stopHouseChime();
 focusOther();
}
function maxWin(id){
 const w=getWin(id);
 if(!w)return;
 w.max=!w.max;raise(id);refresh(id);save();
}
function openRecord(id){
 const r=byId(id);
 if(!r){
 if(PEOPLE[id]&&threads[id])openApp('messages',{id,reply:false,info:false});
 else openApp(id);
 return;
 }
 mark(id);
 if(id==='bellSeal')brassPost('receipt');
 if(r.app==='wave'&&playing?.id!==id)stopAudio();
 const patch={id};
 if(r.app==='calendar')patch.day=r.day;
 if(r.app==='files')patch.folder=S.trash.includes(id)?'trash':r.folder;
 if(r.app==='mail')patch.filter='all';
 if(r.app==='photos')patch.zoom=false;
 openApp(r.app,patch);
 if(r.app!=='signal'&&getWin('signal'))refresh('signal');
 if(getWin('trace'))refresh('trace');
 if(r.proof&&r.app!=='files'&&view('files').id==='bellSeal')refresh('files');
 if(r.proof&&r.app!=='wave'&&view('wave').id==='bellReturn')refresh('wave');
 if(getWin('house')&&(['offer','relay','bread','bakery','reed','heron','landing','sill','paint','boat','flat','letter'].includes(id)||id.startsWith('bell')))refresh('house');
 if(['flat','letter'].includes(id)&&view('files').id==='bellBook')refresh('files');
 if((S.signal.route||id==='bellSeal')&&getWin('messages'))refresh('messages');
 if(r.app!=='files'&&getWin('files')&&['recent','kept'].includes(view('files').folder))refresh('files');
}
function launch(){
 stopMixer();stopAudio();dismiss();$('#windows').replaceChildren();wallpaper();paintBar();shortcuts();
 S.wins.forEach(w=>drawWindow(w.id));paintDock();showPipActivity();save();
 if(!canPersist)toast('Session only · this browser has blocked local saves.');
}
function dismiss(restore=false){
 if(!overlay)return;
 LAYER.replaceChildren();LAYER.className='';overlay='';
 if(restore&&prevFocus?.isConnected)prevFocus.focus({preventScroll:true});
 prevFocus=null;
}
function show(html,type='modal',placement){
 if(!overlay)prevFocus=document.activeElement;
 overlay=type;LAYER.className='show '+type+'-layer';LAYER.innerHTML=html;
 const box=LAYER.firstElementChild;
 if(placement){
 const b=placement.getBoundingClientRect();
 box.style.left=clamp(b.left,7,innerWidth-box.offsetWidth-7)+'px';
 box.style.top=clamp(b.bottom+5,4,innerHeight-box.offsetHeight-7)+'px';
 }
 ($('[autofocus]',box)||$('button',box))?.focus({preventScroll:true});
}
function modal(title,content,foot=''){
 show(`<section class="dialog glass" role="dialog" aria-modal="true" aria-label="${esc(title)}">
 <header><h2>${esc(title)}</h2>${iconButton('dismiss','','close','Cancel')}</header>
 <div class="dialog-body">${content}</div>${foot?`<footer>${foot}</footer>`:''}</section>`);
}
function confirmChoice(title,text,action,label,warning=false){
 modal(title,`<p>${esc(text)}</p>`,button('dismiss','','Cancel','soft')+button(action,'',esc(label),warning?'danger':'primary'));
}
function menu(id,el){
 if(overlay==='menu:'+id){dismiss(true);return}
 const row=(doIt,arg,label,key='',icon='')=>button(doIt,arg,`<span>${icon?ico(icon,16):''}${esc(label)}</span><small>${esc(key)}</small>`,'menu-item');
 const sep='<hr>',sub=t=>`<div class="menu-note">${t}</div>`;
 const app=k=>row('open',k,APPS[k][0],'',k);
 let body;
 switch(id){
 case 'system':body=sub('<b>OS 2087</b> &nbsp;·&nbsp; Merrow edition')+row('open','help','About this desk')+app('tools')+sep+row('checkpoint','','Save checkpoint')+row('restore-save','','Restore checkpoint')+sep+row('reset','','Start over…');break;
 case 'desktop':body=row('search','','Search this desk','⌘ K','search')+row('new-note','','New note','⌘ N','notes')+sep+row('folder','home','Home','','home')+Object.entries(FOLDERS).slice(1).map(([k,t])=>row('folder',k,t,'',k==='trash'?'trash':k==='kept'?'bookmark':k==='recent'?'clock':'files')).join('');break;
 case 'view':body=(front()&&HOME.clientWidth>=900?row('snap','left','Tile left','Alt [')+row('snap','right','Tile right','Alt ]')+(front().snap?row('snap','','Float window'):'')+sep:'')+row('hide-all','',front()?'Show desktop':'Restore windows','⇧ D')+row('toggle','clock',(S.settings.clock?'Hide':'Show')+' clock')+row('open','tools','Change wallpaper…')+(S.wins.length?sep+S.wins.slice().reverse().map(w=>row('raise',w.id,APPS[w.id][0],w.min?'Minimized':w===front()?'Active':'',w.id)).join(''):'');break;
 case 'go':body=Object.keys(APPS).filter(k=>k!=='help').map(app).join('');break;
 case 'help':body=row('open','help','Guide & shortcuts','?','help')+row('open','pip','Ask Pip','','messages')+row('hint','','Get a gentle hint','','star');break;
 case 'profile':body=sub('<b>Nell Vey</b><br>Flat 4C · Cable House<br>Acoustic technician<br><em>'+({watch:'Release on manual hold',seal:'Desk in court custody',public:'Voice address restored',ferry:'Address retired'}[S.signal.ending]||'Desk released for clearance')+'</em>')+sep+(S.signal.ending?row('record','epilogue','Read the last delivery','','mail'):row('record','offer','Read clearance mail','','mail'))+row('folder','personal','Personal files','','files')+app('tools');break;
 case 'weather':body=sub('<b>Merrow Basin · 14°</b><br>'+(deskDay()===23?'First tram in sight.<br>Wind NE 4 km/h · Low mist':'Clear until the last tram.<br>Wind E 6 km/h · Sunset 18:54')+'<br>'+(S.signal.ending==='ferry'?'Lower gauge submerged':'Water level +2.6 m'))+row('record','hold','Read the evening post','','news');break;
 case 'connection':body=sub('<b>Local relay</b><br>'+(S.signal.ending?'Outgoing call used.':'Emergency loop connected.')+'<br>This desk has no outside network.')+app('signal')+app('house')+app('messages');break;
 case 'power':body=sub('<b>Reserve cell · 86%</b><br>Mains isolated for clearance.<br>'+(canPersist?'Autosaving to this browser.':'Local saves unavailable.'))+app('tools');break;
 default:return;
 }
 show(`<div class="menu glass" role="group" aria-label="${esc(id)} menu">${body}</div>`,'menu',el);overlay='menu:'+id;
}
function search(){
 show(`<div class="search-panel glass" role="dialog" aria-modal="true" aria-label="Search">
 <div class="searchbox">${ico('search',23)}<input type="search" id="query" autofocus aria-label="Search this desk" placeholder="Search apps, people, words, dates…" autocomplete="off" spellcheck="false">${iconButton('dismiss','','close','Close search')}</div>
 <div class="results" id="results"></div>
 <footer><span>↑ ↓ &nbsp; Navigate</span><span>↵ &nbsp; Open</span><span>Esc &nbsp; Close</span></footer></div>`,'search');
 showResults('');
}
const normalize=str=>String(str).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9.]+/g,' ').trim();
function showResults(raw){
 const q=normalize(raw),terms=q.split(/ +/).filter(Boolean);
 const result=[];
 function addResult(act,id,name,desc,text,icon,score=0){
  const words=normalize(name+' '+desc+' '+text);
  if(!terms.every(t=>words.includes(t)))return;
  const title=normalize(name);
  const rank=q&&title===q?80:q&&title.startsWith(q)?37:q&&title.includes(q)?20:0;
  result.push({act,id,name,desc,icon,rank:score+rank});
 }
 Object.entries(APPS).forEach(([id,[name]])=>addResult('open',id,name,'Application',id+' '+({house:'intercom knock bell neighbours bakery door switchboard call line',signal:'radio emergency witness dial evidence',pip:'hints assistant',mail:'inbox email',wallet:'bank finance receipts',wave:'audio voice sounds recorder',trace:'chronology compare records dates times',tools:'save reset restore preferences',news:'newspaper',photos:'pictures gallery'}[id]||''),obj(id,32),7));
 for(const [id,p] of Object.entries(PEOPLE))if(id!=='nell')addResult('record',id,p.name,'Messages · '+p.detail,getThread(id).map(([,body])=>body).join(' '),avatar(id,30),6);
 Object.entries(FOLDERS).forEach(([id,name])=>addResult('folder',id,name,'Files','folder',obj(['personal','work','trash'].includes(id)?id:'files',31),2));
 for(const r of allRecords()){
 let title=recordTitle(r);
 addResult('record',r.id,title,(S.trash.includes(r.id)?'Trash · ':'')+APPS[r.app][0]+' · '+r.date,r.by+' '+r.body+' '+r.title+' '+(r.amount!==undefined?money(r.amount):'')+' '+(r.alt||''),obj(r.app==='files'?'doc':r.app,30),seen(r.id)?2:0);
 }
 result.sort((a,b)=>b.rank-a.rank);
 const html=result.map(({act,id,name,desc,icon},i)=>button(act,id,icon+`<span><b>${esc(name)}</b><small>${esc(desc)}</small></span>`+ico('right',14),'result'+(i===0?' chosen':''))).join('');
 $('#results').innerHTML='<div class="eyebrow">'+(q?result.length+' results':'On this desk')+'</div>'+(html||'<div class="empty">No matches. Try a name, a place or a shorter word.</div>');
 searchIndex=0;
}
function toggle(k){
 if(typeof S.settings[k]!=='boolean')return;
 S.settings[k]=!S.settings[k];
 if(k==='sound'){if(!S.settings.sound){stopMixer();muteAudio()}else engine()}
 wallpaper();paintBar();refresh('tools');arrange();save();
}
Object.assign(actions,{
 open:openAppPlain,record:openRecord,menu,search,dismiss:()=>dismiss(true),toggle,
 sound(){toggle('sound');if(!S.settings.sound)muteAudio();else soundCue('click');toast(S.settings.sound?'Sound on':'Sound muted · transcripts stay available.')},
 dock(id){const w=getWin(id);if(!w)openApp(id);else if(front()===w)actions.min(id);else actions.raise(id)},
 raise(id){raise(id);winEl(id)?.focus({preventScroll:true})},
 min(id){if(id==='house')stopHouseChime();getWin(id).min=true;focusOther()},
 max:maxWin,close:closeWin,
 snap(side){
 const w=front();if(!w||HOME.clientWidth<900)return;
 w.max=false;w.snap=w.snap===side?'':side;
 if(w.snap){
 const next=S.wins.slice().reverse().find(item=>item!==w&&!item.min);
 if(next){next.max=false;next.snap=w.snap==='left'?'right':'left';refresh(next.id)}
 }
 refresh(w.id);arrange();save()
 },
 folder(id){openApp('files',{folder:id,id:null})},
 'hide-all'(){if(front()){stopHouseChime();S.showing=S.wins.filter(w=>!w.min).map(w=>w.id);S.wins.forEach(w=>w.min=true)}
 else{S.wins.forEach(w=>w.min=S.showing?.length?!S.showing.includes(w.id):false);S.showing=[]}
 focusOther()},
 checkpoint(){
 if(load('.slot'))confirmChoice('Replace checkpoint?','This will replace the earlier checkpoint with the entire desk as it is now. Autosave continues separately.','save-now','Replace checkpoint');
 else actions['save-now']()
 },
 'save-now'(){toast(save('.slot')?'Checkpoint saved in this browser.':'Checkpoint kept in this tab only. Closing it will erase the copy.')},
 'restore-save'(){if(load('.slot'))confirmChoice('Restore checkpoint?','The current desk will be put aside. You can undo this from Settings.','load-now','Restore');else toast('No checkpoint yet. Choose Save checkpoint first.')},
 'load-now'(){replaceSession(load('.slot'))},
 reset(){confirmChoice('Start over?','Return to the first message from Milo. Your checkpoint stays intact. The current desk will be kept as one undo in Settings.','reset-now','Start over',true)},
 'reset-now'(){replaceSession(null,true)},
 'undo-session'(){const v=load('.undo');if(v){if(replaceSession(v))toast('Previous desk restored.')}else toast('No previous desk is stored.')},
});
function openAppPlain(id){openApp(id)}
function replaceSession(next,reset=false){
 if(!reset&&!next){toast('No checkpoint is available.');return}
 save('.undo');
 stopAudio();for(const id in resumeAt)delete resumeAt[id];
 if(reset){S=fresh();createWindow('messages')}else if(next)S=next;
 launch();return true;
}
// Tab can cross into a covered window without an accompanying pointer event.
document.addEventListener('focusin',e=>{
 if(overlay)return;
 const el=e.target.closest?.('.window');
 if(el&&!el.hidden&&el.dataset.app!==front()?.id)raise(el.dataset.app);
});
document.addEventListener('pointerdown',e=>{
 const target=e.target;
 if(overlay&&!target.closest('#layer')){
 if(!overlay.startsWith('menu:'))return;
 if(!target.closest('[data-do="menu"]'))dismiss();
 }
 const el=target.closest('.window');
 if(!el)return;
 const id=el.dataset.app,w=getWin(id);
 raise(id);
 if(e.button!==0||target.closest('button,input,textarea,select')||innerWidth<640)return;
 const moving=target.closest('[data-move]'),sizing=target.closest('[data-size]');
 if(!(moving||sizing)||w.max)return;
 e.preventDefault();target.setPointerCapture(e.pointerId);
 drag={w,start:bounds(w),x:e.clientX,y:e.clientY,sizing:!!sizing};
 document.body.classList.add('dragging');
});
document.addEventListener('pointermove',e=>{
 if(!drag)return;
 const {w,start,sizing}=drag,dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(w.snap&&Math.abs(dx)+Math.abs(dy)>4){w.snap='';w.w=start.width;w.h=start.height;w.x=start.x;w.y=start.y}
 if(sizing){
 w.w=clamp(start.width+dx,310,HOME.clientWidth-start.x-8);
 w.h=clamp(start.height+dy,295,HOME.clientHeight-start.y-8);
 }else{w.x=start.x+dx;w.y=start.y+dy}
 place(w);
});
function endDrag(){
 if(!drag)return;
 const {w}=drag,b=bounds(w);
 w.x=b.x;w.y=b.y;w.w=b.width;w.h=b.height;
 document.body.classList.remove('dragging');drag=null;save();
}
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',endDrag);
document.addEventListener('dblclick',e=>{
 const title=e.target.closest('[data-move]');if(title&&!e.target.closest('button'))maxWin(title.dataset.move);
});
document.addEventListener('click',e=>{
 if(e.target===LAYER){dismiss(true);return}
 const el=e.target.closest('[data-do]');if(!el||el.disabled)return;
 const {do:act,arg}=el.dataset;
 if(act!=='menu'&&act!=='dismiss'&&overlay)dismiss();
 actions[act]?.(arg,el,e);
});
document.addEventListener('input',e=>{if(e.target.id==='query')showResults(e.target.value)});
document.addEventListener('keydown',e=>{
 const k=e.key,mod=e.metaKey||e.ctrlKey,form=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
 if(k==='Escape'){
 e.preventDefault();if(overlay)dismiss(true);
 else if(front()){
 const id=front().id;
 if(id==='messages'&&(view(id).reply||view(id).info)){Object.assign(view(id),{reply:false,info:false});refresh(id);save()}
 else if(id==='photos'&&view(id).zoom){view(id).zoom=false;refresh(id);save()}
 else actions.min(id);
 }return;
 }
 if(overlay){
 const elements=$$('button:not(:disabled),input,select,textarea',LAYER);
 if(k==='Tab'){
 const i=elements.indexOf(document.activeElement);
 if((e.shiftKey&&i<=0)||(!e.shiftKey&&i===elements.length-1)){e.preventDefault();elements[e.shiftKey?elements.length-1:0]?.focus()}
 }
 if(overlay==='search'){
 const results=$$('.result',LAYER);
 if((k==='ArrowDown'||k==='ArrowUp')&&results.length){
 e.preventDefault();results[searchIndex]?.classList.remove('chosen');searchIndex=(searchIndex+(k==='ArrowDown'?1:-1)+results.length)%results.length;
 results[searchIndex].classList.add('chosen');results[searchIndex].scrollIntoView({block:'nearest'});
 }else if(k==='Enter'&&e.target.id==='query'){e.preventDefault();results[searchIndex]?.click()}
 }else if(overlay.startsWith('menu:')&&(k==='ArrowDown'||k==='ArrowUp')){
 e.preventDefault();const i=elements.indexOf(document.activeElement);elements[(i+(k==='ArrowDown'?1:-1)+elements.length)%elements.length]?.focus()
 }
 return;
 }
 if((mod&&k.toLowerCase()==='k')||(!form&&k==='/')){e.preventDefault();search();return}
 if(mod&&k.toLowerCase()==='n'){e.preventDefault();actions['new-note']();return}
 if(form)return;
 if(k==='?'){e.preventDefault();openApp('help')}
 if(e.shiftKey&&k.toLowerCase()==='d'){e.preventDefault();actions['hide-all']()}
 if(e.altKey&&k==='\u0060'&&S.wins.length>0){
 e.preventDefault();const other=S.wins.find(w=>w!==front());if(other)actions.raise(other.id)
 }
 if(e.altKey&&(k==='['||k===']')&&front()){e.preventDefault();actions.snap(k==='['?'left':'right')}
 if(e.altKey&&k.toLowerCase()==='m'&&front()){e.preventDefault();actions.min(front().id)}
 if(e.altKey&&k.toLowerCase()==='x'&&front()){e.preventDefault();maxWin(front().id)}
 if(e.altKey&&k.toLowerCase()==='w'&&front()){e.preventDefault();closeWin(front().id)}
 if(front()?.id==='photos'&&view('photos').id&&['ArrowLeft','ArrowRight'].includes(k)){
 e.preventDefault();actions['photo-step'](k==='ArrowLeft'?'-1':'1')
 }
});
window.addEventListener('resize',()=>{arrange();if(overlay.startsWith('menu:'))dismiss()});
window.addEventListener('pagehide',()=>{save();stopAudio();stopMixer()});
document.addEventListener('visibilitychange',()=>{
 document.body.classList.toggle('asleep',document.hidden);
 if(document.hidden){save();stopAudio();stopMixer();muteAudio();if(context?.state==='running')context.suspend().catch(()=>{})}
});
