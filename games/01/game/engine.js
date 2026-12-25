'use strict';
// All addresses belong to an in-memory copy of the bay. Even malformed ones stay here.
const $=q=>document.querySelector(q), screenEl=$('#screen'), panel=$('#panel');
const BOOK='low-tide.internet-2004.v1';
const pages=Object.create(null), layouts=Object.create(null), actions=Object.create(null), forms=Object.create(null);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Intrinsic ratios keep the page from shifting underneath a restored scroll position.
const ratios={dusk:'512/120',meteors:'512/120',cam:'168/76',cam0:'320/155',cam1:'320/155',cam2:'320/155',cam3:'320/155',kit:'98/86',mira:'80/76',map:'360/192',bus:'240/78',cassette:'180/106',before:'328/118',after:'328/118'};
const img=(id,alt='',cls='')=>`<img src="assets/${id}.png" alt="${esc(alt)}" class="${cls}"${ratios[id]?' style="aspect-ratio:auto '+ratios[id]+'"':''}>`;
const ico=id=>img(id,'','ico');
const link=(id,label,cls='')=>`<a href="#${encodeURIComponent(id)}" data-go="${esc(id)}" class="${cls}">${label??esc(pages[id]?.title||id)}</a>`;
const L=link;
const act=(id,label,value='',cls='')=>`<button type="button" class="${cls}" data-act="${id}" data-val="${esc(value)}">${label}</button>`;
function page(id,url,title,site,render,meta={}){
 if(pages[id])throw Error('Duplicate page '+id);
 pages[id]={id,url,title,site,render:typeof render==='string'?()=>render:render,...meta}
}
const fresh=()=>({version:1,history:['home'],index:0,scroll:[0],recent:['home'],seen:[],marks:[],clips:[],jot:'',receipt:false,place:false,mix:[],tape:false,stamps:[],cut:false,end:'',endings:[],hints:{},track:0,volume:.55,sections:{},draft:{},pets:0});
const draftFields={traceForm:['station','year'],letterForm:['why','where','what','dest']};
let S=fresh(), storageOK=true, scrollTimer, alertTimer, activePanel='', reading=false;
// A time on a Kite Court page belongs to its URL, just like a search query.
// The notebook and page visits stay keyed to the underlying document.
const clockPage=id=>pages[id]?.site.startsWith('kc')===true;
const timed=id=>/@[012]$/.test(id)&&clockPage(id.slice(0,-2));
const canonical=id=>timed(id)?id.slice(0,-2):id;
const entry=()=>S.history[S.index], here=()=>canonical(entry());
const special=id=>id.startsWith('find:')||id.startsWith('lost:');
const valid=id=>typeof id==='string'&&(Object.hasOwn(pages,id)||timed(id)||(special(id)&&id.length<=180));
function urlOf(id){
 if(timed(id))return 'http://'+pages[canonical(id)].url+'?at='+Court.clocks[Number(id.slice(-1))];
 if(pages[id])return 'http://'+pages[id].url+(clockPage(id)?'?at='+Court.clocks[Court.time()]:'');
 return id.startsWith('find:')?'http://www.finch.nu/search?q='+encodeURIComponent(id.slice(5)):id.slice(5)
}
function titleOf(id){
 if(timed(id))return pages[canonical(id)].title+' · '+Court.clocks[Number(id.slice(-1))];
 return pages[id]?.title||(id.startsWith('find:')?'Search results for '+id.slice(5):'Page unavailable')
}
const unique=a=>[...new Set(a)];
function normalize(input){
 const x=JSON.parse(input);if(!x||x.version!==1||!Array.isArray(x.history)||!x.history.length||x.history.length>260||!x.history.every(valid))throw Error('Invalid save');
 const n=fresh();n.history=x.history;
 const bounded=(a,max,def=0)=>Number.isInteger(a)&&a>=0&&a<=max?a:def;
 n.index=bounded(x.index,n.history.length-1);
 n.recent=unique((Array.isArray(x.recent)?x.recent.filter(valid):x.history.slice().reverse())).slice(0,250);
 n.scroll=x.history.map((v,i)=>bounded(Math.round(x.scroll?.[i]),100000));
 for(let k of ['seen','marks','clips','mix','stamps','endings'])if(Array.isArray(x[k]))n[k]=unique(x[k].filter(id=>typeof id==='string'&&
  (k==='mix'?['weather','bell','song','light'].includes(id):k==='stamps'?['salt','static','sugar'].includes(id):k==='endings'?['private','hall','air'].includes(id):k==='clips'?Object.hasOwn(evidence,id):valid(id)))).slice(0,400);
 n.jot=String(x.jot??'').slice(0,8000);n.track=bounded(x.track,2);n.pets=bounded(x.pets,9999);
 if(typeof x.volume==='number'&&x.volume>=0&&x.volume<=1)n.volume=x.volume;
 for(let k of ['receipt','place','tape','cut'])n[k]=x[k]===true;
 n.end=n.endings.includes(x.end)?x.end:'';
 for(let k of Object.keys(hints))n.hints[k]=bounded(x.hints?.[k],hints[k].length);
 for(let k of ['quiz','dress','fish','weather','post','radio','stamp','icing','tail','balance'])if(Number.isInteger(x.sections?.[k]))n.sections[k]=bounded(x.sections[k],10);
 for(const [id,names] of Object.entries(draftFields)){
  n.draft[id]={};for(const k of names){const val=x.draft?.[id]?.[k];if(typeof val==='string'&&val.length<32)n.draft[id][k]=val}
 }
 n.sections.nb=bounded(x.sections?.nb,4095);
 n.sections.ad=bounded(x.sections?.ad,65535);
 n.sections.art=bounded(x.sections?.art,65535);
 for(const [key,limit] of Object.entries(Court.limits)){
  const field='court_'+key;
  n.sections[field]=bounded(x.sections?.[field],limit);
 }
 return n
}
function persist(){
 try{localStorage.setItem(BOOK,JSON.stringify(S));storageOK=true}catch{storageOK=false}
 $('#saveState').textContent=storageOK?'Saved locally':'Session only';
 $('#saveState').classList.toggle('warn',!storageOK);
}
function toast(msg){
 clearTimeout(alertTimer);$('#alert').textContent=msg;alertTimer=setTimeout(()=>{$('#alert').textContent=''},3700)
}
function remember(){if(!reading)S.scroll[S.index]=Math.round(screenEl.scrollTop)}
function track(id,silent=false){
 if(!Object.hasOwn(evidence,id)||S.clips.includes(id))return;
 S.clips.push(id);if(!silent)toast('Notebook updated · '+evidence[id][0]);updateCount();persist()
}
function updateCount(){const c=$('#clipCount');c.textContent=S.clips.length;c.hidden=!S.clips.length}
function closePanel(){if(panel.open)panel.close();activePanel=''}
function show(title,html,what=''){
 activePanel=what;$('#panelTitle').textContent=title;$('#panelContent').innerHTML=html;$('#panelContent').scrollTop=0;
 if(!panel.open)panel.showModal();else panel.querySelector('[data-act=close]').focus({preventScroll:true})
}
function visit(id,mode='push',keepPosition=false){
 if(!valid(id))throw Error('Unregistered page '+id);
 if(clockPage(id))id+='@'+Court.time();
 if(mode!=='restore')remember();
 closePanel();clearTimeout(scrollTimer);
 if(mode==='push'&&id!==entry()){
   S.history.length=S.scroll.length=S.index+1;S.history.push(id);S.scroll.push(keepPosition?S.scroll[S.index]:0);S.index++;
   if(S.history.length>250){S.history.shift();S.scroll.shift();S.index--}
 }else if(mode==='push'&&!keepPosition)S.scroll[S.index]=0;
 if(mode==='back')S.index--;if(mode==='forward')S.index++;
 if(timed(id)){
   S.sections.court_time=Number(id.slice(-1));
   S.history[S.index]=id;
 }
 S.recent=[id,...S.recent.filter(k=>k!==id)].slice(0,250);
 renderPage(canonical(id));screenEl.focus({preventScroll:true})
}
function renderPage(id,keep=false){
 reading=true;clearTimeout(alertTimer);$('#alert').textContent='';
 const offset=keep?screenEl.scrollTop:S.scroll[S.index]||0;
 if(typeof stopClip==='function')stopClip();
 const p=pages[id];
 if(p&&!S.seen.includes(id))S.seen.push(id);
 if(p&&evidence[id]&&(id!=='cut'||S.cut)&&(!p.requires||p.requires()))track(id);
 const title=titleOf(entry());
 $('#url').value=urlOf(entry());$('#query').value=id.startsWith('find:')?id.slice(5):'';
 $('#windowTitle').textContent=title+'  -  Starling Navigator';
 document.title=title+' | Internet 2004';
 $('#back').disabled=S.index===0;$('#forward').disabled=S.index===S.history.length-1;
 $('#statusText').textContent='Done';
 updateCount();
 const site=p?.site||'search';
 screenEl.className='web '+site;
 const content=p?p.render():id.startsWith('find:')?searchPage(id.slice(5)):lostPage(id.slice(5));
 screenEl.innerHTML=(layouts[site]||((_,s)=>s))(p,content);
 if(clockPage(id))screenEl.insertAdjacentHTML('afterbegin',Court.comment(id));
 for(const form of screenEl.querySelectorAll('form')){
  if(!Object.hasOwn(draftFields,form.id))continue;
  for(const field of form.querySelectorAll('select,input[type="radio"]')){
    const value=S.draft[form.id]?.[field.name];
    if(!value)continue;
    if(field.type==='radio')field.checked=value===field.value;
    else if([...field.options].some(o=>o.value===value))field.value=value;
  }
 }
 if(typeof updatePlayer==='function')updatePlayer();
 screenEl.scrollTop=offset;reading=false;
 persist()
}
function redraw(keep=true){renderPage(here(),keep)}
function back(){if(S.index>0)visit(S.history[S.index-1],'back')}
function forward(){if(S.index+1<S.history.length)visit(S.history[S.index+1],'forward')}
function keyFor(url){return url.trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').split('#')[0].replace(/\/?index\.html?$/,'').replace(/\/$/,'')}
function address(raw){
 let value=raw.trim().slice(0,170),key=keyFor(value);if(!value)return;
 if(key==='about:help'||key==='help'){actions.help();return}
 if(key==='home'){visit('home');return}
 if(key.startsWith('view-source:')){
  const rawPage=value.slice('view-source:'.length),bare=keyFor(rawPage.split('?')[0]);
  const source=Object.values(pages).find(p=>clockPage(p.id)&&keyFor(p.url)===bare);
  if(source){address(rawPage);if(here()===source.id)actions.kcView();return}
 }
 if(key.startsWith('finch.nu/search?q=')){try{runSearch(decodeURIComponent(value.slice(value.indexOf('=')+1)))}catch{runSearch(value)}return}
 const stamp=key.match(/^(.+)\?at=(23|00)(?::|%3a)?(59|00|01)$/);
 if(stamp){
   const minute=Court.clocks.indexOf(stamp[2]+':'+stamp[3]);
   const dest=Object.values(pages).find(p=>clockPage(p.id)&&keyFor(p.url)===keyFor(stamp[1]));
   if(dest&&minute!==-1){visit(dest.id+'@'+minute);return}
 }
 const match=Object.values(pages).find(p=>keyFor(p.url)===key);
 if(match){visit(match.id);return}
 if(!/[./:]/.test(value)||/\s/.test(value)){runSearch(value);return}
 visit('lost:'+value)
}
function runSearch(q){q=q.trim().slice(0,150);if(q)visit('find:'+q)}
// The mirror indexes visible copy. A folded letter must stay folded in snippets.
function plain(str){
 const t=document.createElement('template');t.innerHTML=str;
 for(const el of t.content.querySelectorAll('svg,[hidden],[aria-hidden=true],.nbPencil,.nbBlackoutText,.nbSailText,.nbSockText,#nbOilskin~div,select,script,style,[data-spoiler]'))el.remove();
 for(const el of t.content.querySelectorAll('details:not([open])'))el.replaceWith(el.querySelector('summary')?.textContent||'');
 for(const el of t.content.querySelectorAll('p,h1,h2,h3,br,section,div,li,td,th,span,b,dd,dt,button,a'))el.after(' ');
 return t.content.textContent.replace(/\s+/g,' ').trim()
}
const tokens=str=>(str.toLowerCase().replace(/[’']/g,'').match(/[a-z0-9]+/g)||[]).filter(s=>!['the','and','on','to','in','at','is','a','of','for'].includes(s));
function searchData(q){
 const terms=unique(tokens(q));if(!terms.length)return [];
 const rows=[];
 for(const p of Object.values(pages)){
  if(p.unlisted||(p.requires&&!p.requires()))continue;
  const body=plain(p.render()),info=p.title+' '+p.url+' '+(p.tags||'');
  const m=tokens(info),w=tokens(body),all=m.concat(w);
  const score=terms.map(t=>m.includes(t)?12:w.includes(t)?5:t.length>2&&all.some(k=>k.startsWith(t))?2:0);
  if(score.includes(0))continue;
  let rank=score.reduce((a,b)=>a+b,0)+(p.title.toLowerCase().includes(q.toLowerCase())?14:0);
  const index=Math.max(0,body.toLowerCase().indexOf(terms[0])-62);
  rows.push({p,rank,summary:(index?'…':'')+body.slice(index,index+220)+(index+220<body.length?'…':'')})
 }
 return rows.sort((a,b)=>b.rank-a.rank)
}
function alternatives(q){
 const words=unique(tokens(q)).filter(t=>t.length>=2).slice(0,4);
 const candidates=words.length>1?words:['bottle','kit','bus','night'];
 return candidates.map(t=>L('find:'+t,esc(t))).join(' · ')
}
function searchPage(q){
 const hits=searchData(q);
 return `<div class="results"><div class="finch"><b>F</b><em>i</em><b>n</b><strong>c</strong><em>h</em><small>WEB SEARCH</small></div>
 <div class="resultbar">Bellwether Bay &nbsp;·&nbsp; ${hits.length} ${hits.length===1?'match':'matches'} for <b>${esc(q)}</b> &nbsp;|&nbsp; ${L('directory','Regional directory')}</div>
 ${hits.map(({p,summary})=>`<article><h2>${L(p.id)}</h2><p>${esc(summary)}</p><span>${esc(p.url)}</span>${p.cache?' · Cached':''}${p.lookup?.(q)||''}</article>`).join('')||
 `<h2>No pages found.</h2><p>Try fewer words, a handle or a place name. This copy of the web covers Bellwether Bay only. Unlisted pages are left out.</p><p>Search one word at a time &nbsp; ${alternatives(q)}</p>`}
 <p>${L('home','Back to Low Tide')}</p></div>`
}
function lostPage(address){
 return `<div class="results error"><h1>${ico('globe')} The page cannot be displayed</h1><p>Starling could not find <b>${esc(address)}</b> on the Bellwether Bay mirror.</p>
 <hr><p>Please try the following:</p><ul><li>Check the spelling of the address.</li><li>${L('directory','Browse the regional directory')} or type a few words into Search.</li><li>Try the ${L('cache','old page cache')} for vanished sites.</li></ul>
 <b>Cannot find server or DNS error</b><p>Starling Navigator 4.0 · Offline edition</p></div>`
}
function historyWindow(bookmarks=false,addresses=false){
 const ids=bookmarks?S.marks.slice().reverse():S.recent;
 let marked=S.marks.includes(entry());
 const controls=bookmarks?`<div class="dialogue">${act('mark',ico('star')+(marked?'Remove this bookmark':timed(entry())?'Bookmark this minute':'Bookmark this page'),entry())}</div>`:'';
 show(bookmarks?'Bookmarks':addresses?'Recent addresses':'History',`${controls}
 <div class="list">${ids.map(id=>`<div>${L(id,esc(addresses?urlOf(id):titleOf(id))+'<small>'+esc(addresses?titleOf(id):urlOf(id))+'</small>')}${bookmarks?act('remove','Remove',id,'bevel'):''}</div>`).join('')||
 '<p>No bookmarks yet. Add the page you’re reading to keep it here.</p>'}</div>
 <p class="muted">${bookmarks?'Use the star in the toolbar to return here.':'Most recent first. This list keeps pages from earlier routes, too.'}</p>`,bookmarks?'bookmarks':'history')
}
function detours(){
 const seen=id=>S.seen.includes(id);
 const nb=S.sections.nb||0,ad=S.sections.ad||0,art=S.sections.art||0;
 const routes=[
  ['kcHub','Kite Court · the missing minute',Court.summary()],
  [nb&2048?'nbLetter':nb&64?'nbShow':nb&7?'nbSorter':'nbHub','A moon in one red boot',nb&2048?'The laundry’s last exposure':nb&64?'Finish watching the moving pictures.':nb&7?'Look for red boots in all three photographs.':'Someone left the moon at a coin laundry.'],
  [ad&64?'adHub':ad&32?'adSky':ad&16?'adMini':ad&2?'adHall':'adHub','The seventh window',ad&64?'Go back to the yard. Look up.':ad&32?'Try the pocket planetarium.':ad&16?'Look beyond the worktable.':ad&2?'The photographs change if you advance them.':'A creepy one. Switch the kitchens off.'],
  [art&2048?'artRide':seen('artLetter')?'artStool':art&192?'artRide':'artHub','The No-Horse Horse Show',art&2048?'A fourth seat, and new fan drawings.':seen('artLetter')?'Mum sent an attachment.':art&192?'You have a ticket to the prize tent.':'Try one very unlikely pony.'],
  ['letters','Seven late postcards','Check the backs. The number six waited for someone.'],
  ['busclub','Turn, turn, turn','There’s something personal between the destinations.'],
  ['journal','A key without a lock','Peel the little slip from the bottom of the box.'],
  ['venus','A ferret knows the future','Ask him five times. He might let you in.']
 ];
 return '<h3>Notes from the neighborhood</h3><p>Optional stories. None of these are required for Mira’s letter.</p>'+routes.map(([id,title,desc])=>`<div class="evidence">${L(id,'<b>'+title+'</b>')}<p>${desc}</p>${id==='kcHub'?act('notetab','Open the Kite Court file »','court','bevel'):''}</div>`).join('')+'<p>'+L('directory','All sites in the Finch directory »')+'</p>'
}
function notebook(tab=clockPage(here())?'court':'clues'){
 const stage=nextStep();
 const court=tab==='court'||(tab!=='detours'&&clockPage(here()));
 const tabs=['clues','notes',court?'court':'detours','endings'].map((k,i)=>`<button data-act="notetab" data-val="${k}" aria-pressed="${tab===k}">${['Clippings ('+S.clips.length+')','My notes',court?'Kite Court':'Detours','Endings'][i]}</button>`).join('');
 let body;
 if(tab==='clues')body=`<h3>${stage[0]}</h3><div>${stage[1]}</div>
 <div class="dialogue">${act('hint','Need a hint?','main')}${S.seen.includes('guest')?L('reply','Write to Mira →'):''}</div>
 ${S.clips.slice().reverse().map(key=>{const [title,quote,id]=evidence[key];return `<div class="evidence">${L(id||key,'<b>'+title+'</b>')}<p>${quote}</p></div>`}).join('')||'<p class="muted">Important pages will be clipped here automatically. Click a clipping to revisit its source.</p>'}`;
 else if(tab==='notes')body=`<label for="jot"><b>Notes to myself</b></label><p class="muted">Saved as you type. Your writing stays in this browser.</p><textarea id="jot" rows="9" maxlength="8000" spellcheck="false">${esc(S.jot)}</textarea><div class="dialogue">${act('pastepage','Add current address')}</div>`;
 else if(tab==='detours')body=detours();
 else if(tab==='court')body=Court.dossier();
 else body=`<h3>After the tide · ${S.endings.length}/3</h3><p>Each letter to Mira leaves a different trace.</p>${['private','hall','air'].map((k,i)=>`<p>${i+1}. ${S.endings.includes(k)?L('end'+k,endingNames[k]):(i===2?'A cut for the radio…':'Unsent')}</p>`).join('')}<p>${S.end?act('rewind','Return to the night of the letter','','bevel'):L('reply','Write to Mira')}</p><p>Sea Glass stamps &nbsp; ${S.stamps.length}/3 · ${L('ring','Visit the ring')}</p>`;
 show('Notebook · Low Tide',`<div class="tabs">${tabs}</div><div class="paper">${body}</div>`,'notebook')
}
function hintWindow(mode){
 const stage=mode!=='main'&&clockPage(here())?Court.step():nextStep(),key=stage[2],list=hints[key]||[],n=S.hints[key]||0;
 show('Hints · '+stage[0],`<div class="paper"><h2>${stage[0]}</h2>${stage[1]}
 ${list.slice(0,n).map((s,i)=>`<div class="evidence"><b>${['A nudge','A lead','Solution'][i]}</b><p>${s}</p></div>`).join('')}</div>
 <div class="dialogue">${n<list.length?act('morehint',['Give me a nudge','Show a stronger hint','Reveal the solution'][n],key):''}${clockPage(here())?act('hint',mode==='main'?'Kite Court':'Mira’s case',mode==='main'?'':'main'):''}${act('notebook','Notebook')}${act('close','Back to the web')}</div>`,'hints')
}
function helpWindow(){
 show('Help · Internet 2004',`<h2>A message from two summers ago</h2><p>You’re looking at a copy of Bellwether Bay’s web, frozen on August 28, 2004. Start with ${L('home','Mira’s homepage')}. Read the new ${L('guest','guestbook entry')}, trace it, and ${L('reply','write back')} when you’ve figured it out.</p>
 <div class="paper"><b>How to play</b>
 <ul><li>Follow underlined links and pictures. Use Back freely. Search matches words on local pages. Old URLs may survive in the ${L('cache','cache')}.</li>
 <li>Your notebook clips key evidence automatically. Use My notes for your own writing and Detours for optional stories. Bookmarks save any page.</li>
 <li>Stuck? “Get a hint” starts small. The third hint gives a solution.</li>
 <li>${L('kcHub','Kite Court')} has its own mystery. Its three clocks change the whole neighborhood. Back, Forward and Bookmarks remember the minute. Things you make travel with you. Press <kbd>Alt</kbd> + <kbd>U</kbd> to inspect a court page’s source.</li>
 <li>Nothing is timed. All sounds have text equivalents. Nothing you do contacts the real web.</li></ul></div>
 <p><kbd>Alt</kbd> + <kbd>←</kbd> or <kbd>→</kbd> Back / Forward<br><kbd>Alt</kbd> + <kbd>L</kbd> Address &nbsp; <kbd>Alt</kbd> + <kbd>S</kbd> Search &nbsp; <kbd>Alt</kbd> + <kbd>H</kbd> Home<br><kbd>Alt</kbd> + <kbd>B</kbd> Bookmark current page<br><kbd>N</kbd> Notebook &nbsp; <kbd>?</kbd> Help &nbsp; <kbd>Esc</kbd> Close</p>
 <div class="dialogue">${act('hint','Get a hint')}${act('save','Save, restore or reset')}${act('close','Keep browsing')}</div>`,'help')
}
function saveWindow(){
 show('Saved game · Low Tide',`<h2>${storageOK?'Saved in this browser':'Automatic saving unavailable'}</h2><p>${storageOK?'Your place, notes, bookmarks, discoveries and endings save automatically. Browser storage for local files may be cleared or tied to this exact path.':'This browser blocked storage for local files. Export a copy before closing this tab.'}</p>
 <div class="paper"><b>${S.seen.length} pages visited · ${S.clips.length} clippings · ${S.endings.length} endings</b><br>${esc(titleOf(entry()))}
 ${S.seen.some(clockPage)?'<br>Kite Court · '+Court.count()+'/5 lights · '+Court.phone.total()*2+' voices connected':''}</div>
 <p>Export a local backup to carry the game to another browser. Restoring asks before replacing this copy.</p>
 <div class="dialogue">${act('export','Export save')}${act('import','Restore from file')}</div>
 <hr><div class="dialogue">${act('reset','Start over…','','danger')}${act('close','Close')}</div>`,'save')
}
let awaitingSave=null;
function swapSave(next){
 clearTimeout(scrollTimer);if(typeof silence==='function')silence();
 blindStep=0;heardDogs.clear();
 S=next;awaitingSave=null;visit(entry(),'restore')
}
Object.assign(actions,{
 back,forward,reload:()=>{redraw();toast('Page reloaded from disk.')},close:closePanel,history:()=>historyWindow(),addresses:()=>historyWindow(false,true),
 bookmarks:()=>historyWindow(true),mark:id=>{if(S.marks.includes(id))S.marks=S.marks.filter(x=>x!==id);else S.marks.push(id);persist();historyWindow(true)},
 remove:id=>{S.marks=S.marks.filter(x=>x!==id);persist();historyWindow(true)},
 notebook:()=>notebook(),notetab:notebook,pastepage:()=>{let el=$('#jot');el.value=(el.value+(el.value?'\n':'')+urlOf(entry())+'\n').slice(0,8000);S.jot=el.value;persist();el.focus()},
 help:helpWindow,hint:hintWindow,morehint:key=>{S.hints[key]=(S.hints[key]||0)+1;persist();hintWindow(key.startsWith('kc')?'':'main')},
 save:saveWindow,export:()=>{remember();let a=document.createElement('a');a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(S));a.download='low-tide-save.json';a.click()},
 import:()=>$('#loadGame').click(),restore:()=>{if(awaitingSave)swapSave(awaitingSave)},
 reset:()=>show('Start over?',`<h2>Erase this game?</h2><p>This removes your history, notes, bookmarks, discoveries and endings from this browser. Export a copy first if you want to keep them.</p><div class="dialogue">${act('save','Cancel')}${act('export','Export save')}${act('erase','Erase and restart','','danger')}</div>`,'reset'),
 erase:()=>swapSave(fresh())
});
