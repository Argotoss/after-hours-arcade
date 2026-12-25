'use strict';

const $ = selector => document.querySelector(selector);
const shelf = $('main');
const tabs = Array.from(document.querySelectorAll('nav button'));
const search = $('#search');
const family = $('#family');
const random = $('#random');
const statusLine = $('[role=status]');
const index = $('#card');
const explore = $('.explore');
document.addEventListener('click',event=>{
  if(!explore.contains(event.target))explore.open=false;
});
document.addEventListener('focusin',event=>{
  if(!explore.contains(event.target))explore.open=false;
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&explore.open){
    explore.open=false;
    explore.querySelector('summary').focus();
  }
});
const gameList=games.filter(g=>!g.family&&!g.pair);
const extras=games.filter(g=>g.family);
const crossovers=games.filter(g=>g.pair);
const shorts=gameList.filter(g=>g.short);
const sections={games:gameList, shorts, crossovers, extras, all:games, saved:[], recent:[]};
const genre=$('#genre');
const selection=$('.selection');
const extraCount=new Map();
for(const g of extras)extraCount.set(g.number,1+(extraCount.get(g.number)||0));
for(const name of [...new Set(extras.map(g=>g.family))].sort())family.add(new Option(name,name));
for(const name of [...new Set(games.flatMap(g=>g.genres))].sort())genre.add(new Option(name,name));
$('[data-tab=shorts]').hidden=!shorts.length;
$('[data-tab=crossovers]').hidden=!crossovers.length;
const favoritesKey='after-hours:bookmarks:1';
const historyKey='after-hours:recent:1';
const byID=new Map(games.map(game=>[game.id,game]));
const normalize=text=>text.normalize('NFKD').replace(/[\u0300-\u036f'’]/g,'').toLowerCase();
const searchable=new Map(games.map(game=>[game.id,normalize([game.title,game.family,game.summary,game.pair,...game.genres].join(' '))]));
const cachedCards=new Map();
const favorites=new Set();
let tab='games', results=[], queryOrigin='', pendingRender=0;
const roomLinks=[...document.querySelectorAll('.places a')];
const volatile=new Set();
function storageWarning(key){
  volatile.add(key);
  $('#storage-note').hidden=false;
}
function readList(key){
  if(volatile.has(key))return null;
  try{
    const data=JSON.parse(localStorage.getItem(key)||'[]');
    return Array.isArray(data)?[...new Set(data.filter(id=>byID.has(id)))]:[];
  }catch{storageWarning(key);return null}
}
function saveList(key,ids){
  try{localStorage.setItem(key,JSON.stringify(ids))}
  catch{storageWarning(key)}
}
function loadRecent(){
  const ids=readList(historyKey);
  if(ids)sections.recent=ids.slice(0,24).map(id=>byID.get(id));
}
function loadFavorites(){
  const ids=readList(favoritesKey);
  if(ids){
    favorites.clear();
    ids.forEach(id=>favorites.add(id));
  }
  updateSaved();
}
function updateSaved(){
  sections.saved=games.filter(g=>favorites.has(g.id));
  for(const entry of cachedCards.values())entry.refreshPin();
}
function recordPlay(game){
  rememberPosition();
  loadRecent();
  sections.recent=[game,...sections.recent.filter(g=>g.id!==game.id)].slice(0,24);
  saveList(historyKey,sections.recent.map(g=>g.id));
  updateTabs();
}
function openGame(game){
  recordPlay(game);
  location.href=game.href;
}
loadRecent();
loadFavorites();

function poster(game){
  // A small screen print for titles without a captured cover.
  const hash = [...game.id].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,1);
  const x = 70 + hash%170;
  const y = 55 + hash%70;
  const turn = 8+hash%63;
  const lines=Array.from({length:14},(_,i)=>{
    const d=9+i*8;
    switch(hash%4){
      case 0: return '<circle cx="0" cy="0" r="'+d+'"/>';
      case 1: return '<path d="M-'+d+' '+d+'L0 -'+d+' '+d+' '+d+'Z" transform="rotate('+(i*3)+')"/>';
      case 2: return '<rect x="-'+d+'" y="-'+d+'" width="'+2*d+'" height="'+2*d+'" transform="rotate('+(i*4)+')"/>';
      default: return '<ellipse cx="0" cy="0" rx="118" ry="38" transform="rotate('+(i*12)+')"/>';
    }
  }).join('');
  return '<svg class="cover" aria-hidden="true" viewBox="0 0 370 200" preserveAspectRatio="xMidYMid slice">'+
    '<path d="M0 0H370V200H0Z" fill="'+game.color+'"/>'+
    '<circle cx="'+(340-x*.6)+'" cy="'+(180-y*.6)+'" r="88" fill="#14142b" opacity=".29"/>'+
    '<circle cx="'+(310-x*.4)+'" cy="'+y+'" r="'+(28+hash%33)+'" fill="#ffd974"/>'+
    '<g transform="translate('+x+' '+y+') rotate('+turn+')" fill="none" stroke="#fff4e5" stroke-width="2.4">'+lines+'</g>'+
    '<path d="M0 178L370 94V200H0" fill="#121325" opacity=".23"/></svg>';
}

function pairedPrint(frame,game){
  for(const number of [game.number,game.partner]){
    const source=byID.get(number);
    const panel=document.createElement('span');
    panel.className='half';
    const ink=()=>{panel.innerHTML=printCover(number)||poster(source||game)};
    if(source?.image){
      const picture=new Image();
      picture.alt='';
      picture.decoding='async';
      picture.loading='lazy';
      picture.onerror=ink;
      picture.src=source.image;
      panel.append(picture);
    }else ink();
    frame.append(panel);
  }
  const mark=document.createElement('span');
  mark.setAttribute('aria-hidden','true');
  mark.className='join';
  mark.textContent='×';
  frame.append(mark);
}

function card(game){
  const entry=cachedCards.get(game.id);
  if(entry)return entry.node;
  const node=index.content.firstElementChild.cloneNode(true);
  const link=node.querySelector('a');
  link.href=game.href;
  link.addEventListener('click',()=>recordPlay(game));
  link.addEventListener('auxclick',event=>{if(event.button===1)recordPlay(game)});
  node.dataset.game=game.id;
  node.style.setProperty('--ink',game.color);
  const frame=node.querySelector('.frame');
  const cover=()=>{
    frame.replaceChildren();
    if(game.pair)pairedPrint(frame,game);
    else frame.innerHTML=(!game.family && printCover(game.number))||poster(game);
  };
  if(game.image){
    const image=new Image();
    image.alt='';
    image.loading='lazy';
    image.decoding='async';
    image.onerror=cover;
    image.src=game.image;
    frame.append(image);
  }else cover();
  if(game.preview){
    const showPreview=()=>{
      if(frame.querySelector('.preview'))return;
      const shot=new Image();
      shot.alt='';
      shot.className='preview';
      shot.onload=()=>shot.classList.add('loaded');
      shot.onerror=()=>shot.remove();
      shot.src=game.preview;
      frame.append(shot);
    };
    link.addEventListener('pointerenter',showPreview,{once:true});
    link.addEventListener('focus',showPreview,{once:true});
  }
  if (game.family||game.pair){
    const label=document.createElement('span');
    label.className='byline';
    label.textContent=game.pair||game.family;
    frame.after(label);
  }
  node.querySelector('h2').prepend(game.title);
  node.querySelector('p').textContent=game.summary;
  const pin=node.querySelector('.pin');
  function refreshPin(){
    const active=favorites.has(game.id);
    if(pin.getAttribute('aria-pressed')===String(active))return;
    pin.setAttribute('aria-pressed',String(active));
    pin.title=active?'Remove '+game.title+' from saved games':'Save '+game.title;
    pin.setAttribute('aria-label',pin.title);
  }
  refreshPin();
  pin.onclick=()=>{
    const pos=results.indexOf(game);
    const remove=pin.getAttribute('aria-pressed')==='true';
    loadFavorites();
    if(remove)favorites.delete(game.id);
    else favorites.add(game.id);
    saveList(favoritesKey,[...favorites]);
    updateSaved();
    if(tab==='saved'){
      render('restore');
      const next=results[Math.min(pos,results.length-1)];
      (next?card(next).querySelector('.pin'):$('[data-tab=saved]')).focus();
    }else updateTabs();
  };
  if(!game.family&&!game.pair){
    const count=extraCount.get(game.number);
    if(count){
      const link=document.createElement('button');
      link.className='extra-link';
      link.textContent=count+(count===1?' extra':' extras')+' →';
      link.setAttribute('aria-label','Browse extras for '+game.title);
      link.onclick=()=>{
        family.value=game.title;
        search.value='';
        genre.value='';
        select('extras');
        family.focus();
      };
      node.append(link);
    }
  }
  cachedCards.set(game.id,{node,refreshPin});
  return node;
}

function matching(){
  const terms=normalize(search.value).trim().split(/\s+/).filter(Boolean);
  return g=>{
    if(genre.value&&!g.genres.includes(genre.value))return false;
    const text=searchable.get(g.id);
    return terms.every(q=>{
      const pitch=/^#(\d{1,2})$/.exec(q);
      if(pitch)return [g.number,g.partner].includes(pitch[1].padStart(2,'0'));
      if(terms.length===1&&/^\d{1,2}$/.test(q))return [g.number,g.partner].includes(q.padStart(2,'0'))||normalize(g.title).includes(q);
      return text.includes(q);
    });
  };
}
function updateTabs(){
  const filtered=new Set(games.filter(matching()));
  tabs.forEach(button=>{
    const key=button.dataset.tab;
    button.setAttribute('aria-pressed',String(key===tab));
    const n=sections[key].filter(g=>filtered.has(g)&&(key!=='extras'||!family.value||g.family===family.value)).length;
    button.querySelector('span').textContent=n;
  });
  return filtered;
}
function serialize(){
  const params=new URLSearchParams();
  if(tab!=='games')params.set('view',tab);
  if(search.value)params.set('q',search.value);
  if(genre.value)params.set('genre',genre.value);
  if(tab==='extras'&&family.value)params.set('family',family.value);
  if(queryOrigin)params.set('from',queryOrigin);
  return params.toString();
}
function rememberPosition(){
  try{history.replaceState({top:window.scrollY},'')}catch{}
}
function storeView(mode){
  const hash=serialize();
  for(const a of roomLinks)a.hash=hash?new URLSearchParams({shelf:hash}).toString():'';
  if(mode==='restore')return;
  const url=location.href.split('#')[0]+(hash?'#'+hash:'');
  if(url===location.href)return;
  try{
    if(mode==='push'){
      rememberPosition();
      history.pushState({top:0},'',url);
    }else history.replaceState({top:0},'',url);
  }catch{}
}
function drawCards(){
  cancelAnimationFrame(pendingRender);
  pendingRender=0;
  let cursor=shelf.firstElementChild;
  for(const g of results){
    const node=card(g);
    if(cursor===node)cursor=cursor.nextElementSibling;
    else shelf.insertBefore(node,cursor);
  }
  while(cursor){
    const next=cursor.nextElementSibling;
    cursor.remove();
    cursor=next;
  }
}
function render(mode='replace',batch=false){
  storeView(mode);
  family.hidden=tab!=='extras';
  for(const el of [genre,family])el.classList.toggle('active',!!el.value);
  const filtered=updateTabs();
  results=sections[tab].filter(g=>filtered.has(g)&&(family.hidden||!family.value||g.family===family.value));
  if(search.value.trim()&&tab!=='recent'){
    const exact=normalize(search.value.trim());
    const pos=results.findIndex(g=>normalize(g.title)===exact);
    if(pos>0)results.unshift(results.splice(pos,1)[0]);
  }
  if(batch){
    if(!pendingRender)pendingRender=requestAnimationFrame(drawCards);
  }else drawCards();
  $('.empty').hidden=results.length>0;
  $('.empty span').textContent=tab==='saved'&&!sections.saved.length?'Bookmark a game to keep it here.':
    tab==='recent'&&!sections.recent.length?'The last 24 titles you open will appear here.':'No matches in this selection.';
  random.disabled=!results.length;
  const count=results.length+(results.length===1?' title':' titles');
  const filters=[search.value.trim()&&'“'+search.value.trim()+'”',genre.value,!family.hidden&&family.value].filter(Boolean);
  selection.hidden=!filters.length;
  selection.querySelector('span').textContent=[count,...filters].join(' · ');
  statusLine.textContent=results.length+' of '+games.length+' titles';
}
function restore(){
  const saved=new URLSearchParams(location.hash.slice(1));
  tab=tabs.some(b=>!b.hidden&&b.dataset.tab===saved.get('view'))?saved.get('view'):'games';
  search.value=saved.get('q')||'';
  family.value=tab==='extras'?saved.get('family')||'':'';
  genre.value=saved.get('genre')||'';
  if(genre.selectedIndex<0)genre.value='';
  if(family.selectedIndex<0)family.value='';
  queryOrigin=search.value&&saved.get('from')==='games'?'games':'';
  const y=history.state?.top||0;
  render('restore');
  if(y||scrollY)scrollTo(0,y);
}
function select(key){
  tab=key;
  queryOrigin='';
  if(tab!=='extras')family.value='';
  render('push');
  scrollTo(0,0);
}
function clearFilters(all){
  search.value='';genre.value='';family.value='';
  select(all?'all':queryOrigin||tab);
  search.focus();
}
for(const button of tabs)button.onclick=()=>select(button.dataset.tab);
search.oninput=()=>{
  const hasText=!!search.value.trim();
  const firstSearch=hasText&&!new URLSearchParams(location.hash.slice(1)).get('q');
  if(firstSearch&&tab==='games'){queryOrigin='games';tab='all'}
  if(!hasText&&queryOrigin){tab=queryOrigin;queryOrigin=''}
  render(firstSearch?'push':'replace',true);
};
genre.onchange=family.onchange=()=>render('push');
random.onclick=()=>{
  if(!results.length)return;
  const unseen=results.filter(g=>!sections.recent.includes(g));
  const pool=unseen.length ? unseen : results.filter(g=>g!==sections.recent[0]);
  openGame(pool.length ? pool[Math.floor(Math.random()*pool.length)] : results[0]);
};
$('#clear').onclick=()=>clearFilters(true);
$('#reset-filters').onclick=()=>clearFilters(false);
$('footer a').onclick=event=>{event.preventDefault();scrollTo(0,0);search.focus()};
for(const a of roomLinks)a.addEventListener('click',()=>{rememberPosition();explore.open=false});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  if(e.key==='/'&&document.activeElement!==search){e.preventDefault();search.select()}
  if(e.key==='Enter'&&document.activeElement===search&&results.length===1){e.preventDefault();openGame(results[0])}
});
function syncLists(){
  loadRecent();loadFavorites();
  if(tab==='recent'||tab==='saved')render('restore');
  else updateTabs();
}
addEventListener('storage',e=>{if(!e.key||e.key===favoritesKey||e.key===historyKey)syncLists()});
addEventListener('pageshow',e=>{if(e.persisted){explore.open=false;syncLists();restore()}});
addEventListener('popstate',()=>{explore.open=false;restore()});
restore();
