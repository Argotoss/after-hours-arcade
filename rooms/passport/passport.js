(() => {
'use strict';
const $ = id => document.getElementById(id);
const main = games.filter(g=>!g.family && !g.pair);
const pages = [
  ['Ports of call',[21,24,28,36,39,7,25,34]],
  ['City lights',[26,11,4,13,22,23,2,9]],
  ['Far signals',[3,5,10,17,6,1,8,32]],
  ['The workshop',[16,20,12,27,31,35,38,19]],
  ['Curtain call',[30,33,18,40,15,29,37]],
  ['Odd jobs',[41,42,43,44,45,46,47,48]],
  ['After dark',[49,50,51,52,53,54,55]]
].map(([title,ids])=>({title,items:ids.map(n=>main.find(g=>Number(g.number)===n)).filter(Boolean)})).filter(p=>p.items.length);
const inks = {Vermilion:'#b32e19',Indigo:'#284797',Forest:'#106044',Plum:'#832861'};
const key = 'after-hours:passport:1';
let data = {records:{},name:'',ink:'Vermilion'}, persistent = true;
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if(saved && saved.records && typeof saved.records==='object'&&!Array.isArray(saved.records)) data = saved;
} catch { persistent = false; }
// A history entry survives Back even in viewers without working file storage.
if(history.state?.temporary?.records){
  data=history.state.temporary;
  persistent=false;
}
if(!Object.hasOwn(inks,data.ink)) data.ink='Vermilion';
const read = g => data.records[g.id] || {};
const hasNote = g => typeof read(g).note==='string' && !!read(g).note.trim();
const ratingOf = g => Math.max(0,Math.min(5,Math.trunc(Number(read(g).rating)||0)));
const played = g => !!read(g).date;
const pad = n => String(n).padStart(2,'0');
let page = pages[history.state?.page] ? history.state.page : 0, current;
const pageOf=g=>pages.findIndex(p=>p.items.includes(g));
const artCache=new Map();
function save(){
  try { localStorage.setItem(key,JSON.stringify(data)); persistent=true; } catch { persistent=false; }
  status();
}
function status(){
  $('status').textContent = persistent ? 'Self-reported progress · Saved in this browser' : 'Storage unavailable · This passport is temporary';
  $('temporary').hidden=persistent;
}
function art(g){
  if(!artCache.has(g.id)){
    const print=window.passportIllustration?.(g.number) || window.printCover?.(g.number);
    if(print) artCache.set(g.id,print);
    else {
      const img = new Image();
      img.alt='';
      if(g.image) img.src='../../'+g.image;
      artCache.set(g.id,g.image?img.outerHTML:'');
    }
  }
  return artCache.get(g.id);
}
function mark(g){
  if(!played(g)) return '';
  const d = new Date(read(g).date);
  return '<span class="seal" aria-hidden="true"><svg viewBox="0 0 60 34" fill="none" stroke="currentColor" stroke-width="2">'+
    '<path d="M1 6q7-5 15 0t15 0t15 0t13 0M1 16q7-5 15 0t15 0t15 0t13 0M1 26q7-5 15 0t15 0t15 0t13 0"/></svg>'+
    '★ PLAYED ★<b>'+pad(d.getDate())+' '+d.toLocaleString('en',{month:'short'})+'</b>'+d.getFullYear()+'</span>';
}
function annotate(button,g){
  const rating=ratingOf(g), written=hasNote(g);
  button.querySelector('.annotation')?.remove();
  if(rating||written){
    const note=document.createElement('span');
    note.className='annotation';
    note.textContent=['★'.repeat(rating),written?'✎':''].filter(Boolean).join(' ');
    button.querySelector('.scene').append(note);
  }
  button.setAttribute('aria-label',g.title+(played(g)?', stamped':', unplayed')+
    (rating?', '+rating+' stars':'')+(written?', with notes':''));
}
function ticket(g,i){
  const button = document.createElement('button');
  button.className = 'ticket'+(played(g)?' collected':'');
  button.dataset.game=g.id;
  button.style.setProperty('--tilt',[-1.4,1.3,1,-1.7,-.9,1.4,1.3,-1][i]+'deg');
  button.innerHTML = '<span class="perforations"><span class="paper"><span class="scene">'+art(g)+'</span><span class="legend"><b>'+g.number+'</b><span></span></span></span></span>'+mark(g);
  button.querySelector('.legend span').textContent=g.title;
  annotate(button,g);
  button.onclick = ()=>openGame(g);
  return button;
}
function render(){
  const {title,items} = pages[page];
  document.documentElement.style.setProperty('--ink',inks[data.ink]||inks.Vermilion);
  $('name').textContent=data.name||'Your name';
  $('collector').textContent=data.name?'Issued to '+data.name:'Collector’s copy';
  $('sets').replaceChildren(...pages.map((s,i)=>{
    const b = document.createElement('button');
    const count=s.items.filter(played).length;
    b.textContent = pad(i+1)+' '+s.title+(s.items.every(played)?' ✓':'');
    b.setAttribute('aria-label',s.title+', '+count+' of '+s.items.length+' stamped');
    b.style.setProperty('--progress',100*count/s.items.length+'%');
    b.setAttribute('aria-current',i===page?'page':'false');
    b.onclick=()=>{go(i);$('sets').children[i].focus({preventScroll:true});};
    return b;
  }));
  $('series').textContent='SET '+pad(page+1)+' / '+pad(pages.length);
  $('title').textContent=title;
  $('score').textContent=items.filter(played).length+' / '+items.length;
  $('reveal').textContent=items.every(played)?'✦ Postcard ready':'View postcard ↗';
  $('total').textContent=main.every(played)?'✦ Album complete':main.filter(played).length+' of '+main.length+' stamped';
  $('leaf1').textContent=pad(2*page+1);
  $('leaf2').textContent=pad(2*page+2);
  $('left').replaceChildren(); $('right').replaceChildren();
  items.forEach((g,i)=>$(i<4?'left':'right').append(ticket(g,i)));
  if(items.length===7){
    const b=document.createElement('button'); b.className='bonus';
    b.textContent='✦ Secret postcard'; b.onclick=postcard; $('right').append(b);
  }
  status();
  const nav=$('sets'), active=nav.children[page];
  if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft+=active.getBoundingClientRect().left-nav.getBoundingClientRect().left-(nav.clientWidth-active.offsetWidth)/2;
}
function go(i){
  const previous=page;
  page=(i+pages.length)%pages.length;
  remember({page});
  render();
  if(previous!==page&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('book').animate?.([{opacity:.78,transform:'rotateY('+(i>previous?'-4':'4')+'deg)'},{opacity:1,transform:'rotateY(0deg)'}],{duration:225,easing:'ease-out'});
  }
}
function remember(state){
  if(!persistent)state.temporary=data;
  try {history.replaceState(state,'');} catch { /* Some local viewers restrict history. */ }
}
function refreshEntry(){
  $('stamp').textContent=played(current)?'Remove stamp':'Stamp as played';
  $('stamp').setAttribute('aria-pressed',String(played(current)));
  $('prize').hidden=!pages[page].items.every(played);
  $('ratingLabel').textContent=read(current).rating?read(current).rating+' / 5 · Tap again to clear':'Optional';
  $('noteCount').textContent=$('thought').value.length+' / 180';
  $('picture').classList.remove('pressed');
  $('picture').innerHTML=art(current)+mark(current);
  $('rating').replaceChildren(...[1,2,3,4,5].map(i=>{
    const b=document.createElement('button');
    b.textContent = i<=(read(current).rating||0)?'★':'☆';
    b.setAttribute('aria-label',i+(i===1?' star':' stars'));
    b.setAttribute('aria-pressed',String(i===read(current).rating));
    b.onclick=()=>{update({rating:read(current).rating===i?0:i});refreshEntry();$('rating').children[i-1].focus();};
    return b;
  }));
}
function update(fields){
  data.records[current.id]={...read(current),...fields};
  const button=[...document.querySelectorAll('.ticket')].find(b=>b.dataset.game===current.id);
  if(button)annotate(button,current);
  save();
}
function openGame(g,reason=''){
  current=g;
  const target=pageOf(g);
  if(target!==page)go(target);
  $('entryInfo').textContent=pages[page].title+' · № '+g.number;
  if(reason)$('entryInfo').textContent+=' · '+reason;
  $('game').textContent=g.title; $('summary').textContent=g.summary;
  $('play').href='../../'+g.href;
  $('hint').textContent=played(g)?'Stamped on '+new Date(read(g).date).toLocaleDateString()+'. Removing the stamp keeps your notes and rating.':'Use your browser’s Back button after playing, then add your stamp.';
  $('thought').value=read(g).note || '';
  refreshEntry();
  if(!$('entry').open)$('entry').showModal();
  $('entry').scrollTop=0;
}
$('thought').oninput=e=>{
  update({note:e.target.value});
  $('noteCount').textContent=e.target.value.length+' / 180';
};
$('stamp').onclick=()=>{
  update({date:played(current)?null:Date.now()});
  refreshEntry(); render();
  if(played(current)){
    $('picture').classList.add('pressed');
    const left=pages[page].items.filter(g=>!played(g)).length;
    $('hint').textContent=main.every(played)?'All '+main.length+' stamps collected. Your passport is complete!':
      left?'Stamped! '+left+' more to finish this postcard.':'Set complete! Your secret postcard is ready.';
  }else{
    $('picture').classList.remove('pressed');
    $('hint').textContent='Stamp removed. Your notes and rating are still here.';
  }
};
$('play').onclick=e=>{
  if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)remember({page,returnTo:current.id});
};
addEventListener('pageshow',()=>{
  const item=main.find(g=>g.id===history.state?.returnTo);
  if(item){
    go(pageOf(item));
    openGame(item);
    $('hint').textContent=played(item)?'Already stamped. You can update your notes below.':'Welcome back! If you played, add your stamp.';
    $('stamp').focus();
  }
});
$('entry').onclose=()=>{
  $('picture').classList.remove('pressed');
  if(!document.querySelector('dialog[open]')){
    const focus=[...document.querySelectorAll('.ticket')].find(b=>b.dataset.game===current.id);
    focus?.focus({preventScroll:true});
  }
};
$('done').onclick=()=>$('entry').close();
const suggestions=new Set();
function suggest(pool){
  let candidates=pool.filter(g=>!played(g)&&g!==current);
  if(!candidates.length)candidates=pool.filter(g=>!played(g));
  if(!candidates.length)candidates=pool.filter(g=>g!==current);
  if(!candidates.length)candidates=pool;
  if(candidates.every(g=>suggestions.has(g)))suggestions.clear();
  const fresh=candidates.filter(g=>!suggestions.has(g));
  const liked=new Set(main.filter(g=>read(g).rating>=4).map(pageOf));
  const related=fresh.filter(g=>liked.has(pageOf(g)));
  const choices=related.length&&Math.random()<.7?related:fresh;
  const pick=choices[Math.floor(Math.random()*choices.length)];
  suggestions.add(pick);
  openGame(pick,played(pick)?'Play again':liked.has(pageOf(pick))?'From a set you like':'Unplayed pick');
}
$('another').onclick=$('pick').onclick=()=>suggest(main);
$('prev').onclick=()=>go(page-1);
$('next').onclick=()=>go(page+1);
function postcard(){
  const {title,items}=pages[page], tiles=items.map(played), count=tiles.filter(Boolean).length;
  $('cardInfo').textContent='Secret postcard · '+pad(page+1);
  $('cardTitle').textContent=title;
  $('mosaic').innerHTML=window.passportMosaic?.(page,tiles)||tiles.map(t=>t?'◆':'◇').join(' ');
  const instruction=count===items.length?'Complete! Every piece is in place.':count+' of '+items.length+' pieces. Select an envelope to find its game, then stamp it to reveal a piece.';
  $('message').textContent=instruction;
  if(count!==items.length){
    const zones=document.createElement('div');
    zones.className='envelopes';
    items.forEach((g,i)=>{
      if(tiles[i])return;
      const b=document.createElement('button'), columns=i<4?4:items.length-4;
      b.style.width=(100/columns)+'%';
      b.style.left=((i%4)*100/columns)+'%';
      b.style.top=i<4?'0':'50%';
      b.setAttribute('aria-label','Piece '+(i+1)+', '+g.title);
      b.onmouseenter=b.onfocus=()=>{$('message').textContent='Piece '+(i+1)+' · '+g.title+' — '+g.summary;};
      b.onmouseleave=b.onblur=()=>{$('message').textContent=instruction;};
      b.onclick=()=>{$('card').close();openGame(g,'Postcard piece '+(i+1));};
      zones.append(b);
    });
    $('mosaic').append(zones);
  }
  $('missing').hidden=count===items.length;
  const souvenir=$('souvenir'), svg=$('mosaic').querySelector('svg');
  souvenir.hidden=count!==items.length||!svg;
  if(!souvenir.hidden){
    const print=svg.cloneNode(true);
    print.setAttribute('xmlns','http://www.w3.org/2000/svg');
    print.setAttribute('width','1440');print.setAttribute('height','900');
    souvenir.href='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(print.outerHTML);
    souvenir.download='After Hours - '+title+'.svg';
  }
  $('card').showModal();
}
$('prize').onclick=()=>{$('entry').close();postcard();};
$('reveal').onclick=postcard;
$('missing').onclick=()=>{$('card').close();suggest(pages[page].items);};
$('owner').onclick=()=>{
  $('alias').value=data.name||'';
  $('colors').replaceChildren(...Object.entries(inks).map(([name,value])=>{
    const l=document.createElement('label');
    l.innerHTML='<input name="ink" type="radio" value="'+name+'"> '+name;
    l.firstChild.checked=name===data.ink;
    l.style.color=value;
    return l;
  }));
  $('profile').showModal();
};
$('personal').onsubmit=e=>{
  e.preventDefault();
  data.name=$('alias').value.trim();data.ink=new FormData(e.target).get('ink');
  save();render();$('profile').close();
};
let filter='all';
const normalize=text=>text.normalize('NFKD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase();
function renderJournal(){
  const search=normalize($('find').value.trim());
  const list=$('entries');
  for(const b of $('filters').children)b.setAttribute('aria-pressed',String(filter===b.dataset.filter));
  const results=main.filter(g=>{
    if(filter==='played'&&!played(g)) return false;
    if(filter==='missing'&&played(g)) return false;
    if(filter==='notes'&&!hasNote(g)) return false;
    return normalize([g.title,'#'+g.number,g.summary,read(g).note,pages[pageOf(g)].title].join(' ')).includes(search);
  }).sort((a,b)=>(read(b).date||0)-(read(a).date||0)||a.title.localeCompare(b.title));
  list.replaceChildren(...results.map(g=>{
    const b=document.createElement('button'), record=read(g);
    b.className='journal-row';
    const title=document.createElement('strong');
    title.textContent=g.title;
    const info=document.createElement('small');
    info.textContent=pages[pageOf(g)].title+' · '+(played(g)?new Date(record.date).toLocaleDateString():'Unplayed');
    const score=document.createElement('span');
    score.textContent='★'.repeat(ratingOf(g));
    b.append(title,score,info);
    if(record.note){
      const note=document.createElement('em');
      note.textContent=record.note;
      b.append(note);
    }
    b.onclick=()=>{$('journal').close();openGame(g);};
    return b;
  }));
  if(!results.length){
    list.textContent=search?'No matching entries. Try a different title or note.':
      filter==='notes'?'Select a stamp to write your first field note.':
      filter==='missing'?'Your passport is complete!':'Stamp a game after playing to log it here.';
  }
  list.scrollTop=0;
}
$('journalButton').onclick=()=>{
  $('find').value='';filter='all';renderJournal();
  $('journal').showModal();$('find').focus();
};
$('find').oninput=renderJournal;
for(const b of $('filters').children){
  b.onclick=()=>{filter=b.dataset.filter;renderJournal();};
}
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='/'){e.preventDefault();$('journalButton').click();}
  if(e.key==='ArrowRight')go(page+1);
  if(e.key==='ArrowLeft')go(page-1);
});
render();
})();
