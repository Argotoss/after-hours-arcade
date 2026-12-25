
'use strict';
const $=q=>document.querySelector(q);
const root=$('#game'),modal=$('#modal'),P=Press;
const storageKey='paper-empire.post.1';
const icons={
  paper:'M5 22h14a2 2 0 0 0 2-2V3H6v17a2 2 0 0 1-4 0V8h4M10 7h7m-7 4h7m-7 4h2v3h-2zm5 0h2m-2 3h2',
  trust:'M12 2 3 6v5c0 5 5 9 9 11 4-2 9-6 9-11V6zM8 11l3 3 5-5',
  money:'M3 7c0 5 18 5 18 0S3 2 3 7Zm0 0v5c0 5 18 5 18 0V7M3 12v5c0 5 18 5 18 0v-5',
  city:'M2 9h20L12 3 2 9ZM4 18V11m5 7V11m6 7V11m5 7V11M2 21h20',
  archive:'M3 4h18v5H3zM5 9v12h14V9M10 13h4',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  muted:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 3v.2',
  menu:'M3 6h18M3 12h18M3 18h18',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  undo:'M9 5 3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',
  arrow:'M4 12h16m-7-7 7 7-7 7', next:'m9 6 6 6-6 6', close:'M5 5l14 14m0-14L5 19',
  pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M4 16l4 4',
  zoom:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  printer:'M6 9V3h12v6M6 17H2v-6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v6h-4M6 14h12v7H6zM18 12h1',
  grip:'M8 5h.2M16 5h.2M8 12h.2m7.8 0h.2M8 19h.2m7.8 0h.2',
  star:'m12 2 3 7 7 .5-5.5 5 1.5 7-6-3.8L6 21.5l1.5-7-5.5-5L9 9Z',
  check:'m4 12 5 5L20 6', lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  news:'M4 5h16v14H4ZM7 9h10M7 12h4v4H7zm7 0h3m-3 4h3',
  mail:'M3 5h18v14H3zM3 6l9 7 9-7',
  save:'M3 3h14l4 4v14H3zM8 3v6h8V3M7 21v-8h10v8',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0'
};
const ico=(name,size=18)=>`<svg class="icon ${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='grip'?3.3:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const fmt=n=>n.toLocaleString('en-US');
const money=n=>(n<0?'−':'')+'$'+fmt(Math.abs(n));
const delta=n=>(n>0?'+':'')+fmt(n);
const date=w=>P.editions[w-1][0]+', 1898';
const image=(art,alt='')=>`<img src="art/${art}.svg" alt="${alt}" draggable="false">`;
const label=(key,icon,name,cls='')=>`<button data-do="${key}" class="tool ${cls}" title="${name}" aria-label="${name}">${ico(icon,20)}</button>`;
const positionNames=['Lead','Second','Third'];
let s,stored=true,keepUnreadable=false,undo=[],sound=false,context,dragKey,focusKey,view='',returnFocus,toastTimer;
try {
  const prior=localStorage.getItem(storageKey);
  if(prior) {
    try {s=P.load(prior);}
    catch {keepUnreadable=true;stored=false;}
  }
} catch {stored=false;}
if(!s)s=P.start();
function save() {
  if(keepUnreadable)return;
  try{localStorage.setItem(storageKey,P.dump(s));stored=true;}catch{stored=false;}
}
function tick(kind='tap') {
  if(!sound)return;
  try {
    context??=new (window.AudioContext||window.webkitAudioContext)();
    if(context.state==='suspended')context.resume();
    const notes=kind==='print'?[125,62,97,58,136,68,470]:kind==='check'?[330,494]:[155];
    notes.forEach((f,i)=>{
      const start=context.currentTime+i*.079;
      const o=context.createOscillator(),g=context.createGain();
      o.type=i>4?'sine':'triangle';o.frequency.value=f;
      g.gain.setValueAtTime(.001,start);g.gain.linearRampToValueAtTime(.105,start+.005);
      g.gain.exponentialRampToValueAtTime(.0001,start+(i>4?.3:.07));
      o.connect(g);g.connect(context.destination);o.start(start);o.stop(start+.36);
    });
  }catch{sound=false;}
}
function tell(text){
  const node=$('#announce');
  clearTimeout(toastTimer);node.textContent=text;node.classList.add('visible');
  toastTimer=setTimeout(()=>node.classList.remove('visible'),2600);
}
function heading(){
  return `<header class="top"><div class="top-in">
    <div class="brand"><img src="mark.svg" alt="" width="43" height="43">Paper Empire</div>
    <div class="stats">
      ${[['paper','Circulation',fmt(s.copies)],['trust','Trust',s.trust+'%'],['money','Cash',money(s.cash)]].map(([s1,s2,s3])=>`<button data-do="city" class="metric" title="Open city ledger">${ico(s1,23)}<span>${s2}<b>${s3}</b></span></button>`).join('')}
    </div>
    <nav aria-label="Game tools"><button class="tool" data-do="city" title="City and election">${ico('city',20)}<span>City</span></button><button class="tool" data-do="archive" title="Archive">${ico('archive',20)}<span>Archive</span></button>
    ${label('audio',sound?'sound':'muted',sound?'Mute sound':'Enable sound')}${label('guide','help','How to play')}${label('settings','menu','Save, load and restart')}</nav>
  </div></header>`;
}
const captions={harbor:'THE MAIL STEAMER AT BELLWEATHER QUAY.',tenement:'A VIEW FROM THE ROOKERY.',press:'IN THE COMPOSING ROOM.',mayor:'MR. VALE, MAYOR OF BELLWEATHER.',tram:'THE NEW ELECTRIC LINE.',court:'THE MUNICIPAL BUILDING.',market:'SATURDAY AT THE MARKET.',storm:'OFF THE EASTERN LIGHT.',cartoon:'FROM OUR STAFF ARTIST.',theater:'UNDER THE FOOTLIGHTS.',bridge:'AT THE RIVER CROSSING.',ballot:'THE CITY AT THE POLLS.'};
function article(a,i,editable,full){
  const attrs=editable?`tabindex="0" role="button" aria-label="Edit ${positionNames[i]} story, ${a.beat}" data-do="story" data-key="${a.key}" data-slot="${i}" draggable="true"`:'';
  const lines=full||i===0?a.body:a.body.slice(0,1);
  const titleSize=i===0?(a.title.length>42?5.15:a.title.length>33?5.8:a.title.length>26?6.25:7.15):0;
  return `<article class="story ${P.slots[i]}" ${attrs} style="--title:${titleSize}cqw">
    ${editable?`<span class="edit-tab">${ico('pen',13)} ${positionNames[i]} · Edit</span>`:''}
    ${a.exclusive?'<div class="print-exclusive">Election special · Post investigation</div>':''}
    <h2>${a.title}</h2>
    ${i===0?`<p class="deck">${a.deck}</p>`:''}
    <figure>${image(a.art,captions[a.art]||a.beat)}${i===0?`<figcaption>${captions[a.art]||a.beat}</figcaption>`:''}</figure>
    ${i!==0?`<p class="deck">${a.deck}</p>`:''}
    <div class="copy">${lines.map(p=>`<p>${p}</p>`).join('')}</div>
  </article>`;
}
function pageNotice(items,d,w) {
  if(w===8&&d.sorting&&items.some(a=>a.key==='council'&&a.id==='independent')){
    return `<section class="polling-list" aria-label="Bellweather polling places">
      <h3>❦ &nbsp; The Polling Rooms &nbsp; ❦</h3>
      <dl><dt>East Quay</dt><dd>Customs shed, Pier Three</dd>
        <dt>Rookery</dt><dd>★ Kettle Court School, Soap Lane</dd>
        <dt>West Line</dt><dd>Tram hall, Terminus Square</dd>
        <dt>Court Hill</dt><dd>★ Old Court, Mint Passage</dd></dl>
      <p>★ Use the side door. &nbsp; The ferry takes electors free till dusk.</p>
    </section>`;
  }
  const notice=['Mail closes for the islands at a quarter to five.','Packets for the north will call at Pier Three.','No Sunday crossings before the chapel bell.','Ships entering the roads must show a white lamp.','Small boats are advised to stay in harbour.','Two extra sailings for the visitors’ fair.','Coal lighters take precedence at the basin.','A free ferry for voters runs until dusk.'];
  return `<div class="almanac"><h3>❦ &nbsp; The Harbour Almanac &nbsp; ❦</h3><div>High water &nbsp; ${6+(w%5)}.${12+w*3} a.m. &nbsp; ◆ &nbsp; Low water &nbsp; ${1+(w%5)}.${11+w*3} p.m.</div>
    <p>${notice[w-1]}</p></div>`;
}
function front(items,d,w,editable=false,full=false) {
  const [,sky,temp]=P.editions[w-1];
  const cartoon=(w-1)%3;
  const caption=['THE MACHINE MUST BE FED.','EIGHT ARMS AT THE PUBLIC TROUGH.','THE WEIGHT OF A VOTE.'][cartoon];
  return `<section class="sheet ${editable?'live':''} ${full?'full':''}" aria-label="The Bellweather Post">
    <div class="mast"><div class="weather"><small>THE WEATHER</small><i>${sky}, ${temp}</i></div><img class="nameplate" src="nameplate.svg" alt="The Bellweather Post" draggable="false">${image('crest')}</div>
    <div class="folio"><span>Vol. XXVIII. &nbsp; No. ${fmt(1406+w)}</span><strong>Bellweather, Saturday, ${date(w)}</strong><span>${['','One cent','Two cents','Three cents'][d.price]}</span></div>
    <div class="spread"><div class="maincol">${article(items[0],0,editable,full)}
    ${pageNotice(items,d,w)}</div><div class="rail">${article(items[1],1,editable,full)}<div class="division">◆</div>${article(items[2],2,editable,full)}</div></div>
    <div class="bottom-print"><div class="cartoon">${image(['cartoon','cartoon2','cartoon3'][cartoon],caption)}<b>${caption}</b></div><div class="ad ad-${d.ad}">${[
      '<small>THE SMALL ADVERTISEMENTS.</small><h3>Situations Wanted</h3><div>AN EXPERIENCED TYPESETTER seeks a steady place. Good hand with small caps. Box 42, Post Office.</div><hr><div>FOUND — a small silver key with a ribbon. Enquire at the ferry toll house.</div>',
      '<small>A PAID ANNOUNCEMENT</small><h3>VALE &amp; CO.</h3><div>Good work. Steady wages. A city in safe hands.</div><hr><b>RETURN GIDEON VALE</b>',
      '<small>THE NEIGHBOURHOOD LIST</small><h3>Mutual Aid</h3><div>Coal, woollen blankets and children’s boots gratefully received at the Old Sail Loft.</div><hr><b>THE DOOR IS ALWAYS OPEN.</b>'
    ][d.ad]}</div></div>
    <footer class="imprint">Printed every Saturday at No. 14, Printer’s Row &nbsp; ✦ &nbsp; Bellweather</footer>
  </section>`;
}
function trayRow(k){
  const a=P.copyFor(s,k),p=s.draft.page.indexOf(k);
  return `<button class="clip ${p>=0?'placed':''}" data-do="story" data-key="${k}" draggable="true">
    ${ico('grip',16)}
    <span class="clip-body"><span class="clip-meta"><b>${a.exclusive?'Exclusive':a.beat}</b>${a.exclusive||s.draft.checks.some(c=>c.startsWith(k+'-'))?ico('check',14):''}<em class="slot-${p}">${p===0?ico('star',12):''}${p<0?'Reserve':positionNames[p]}</em></span>
    <span class="clip-title">${a.title}</span></span>${ico('next',16)}</button>`;
}
function campaignPanel(){
  const d=s.draft;
  if(!d.sorting)return '';
  const filed=d.sorting.filter(n=>n>=0).length;
  const lead=P.copyFor(s,'council');
  const status=d.verified?(lead.exclusive?'Proof ready':'Unlocked'):filed+' / 4 filed';
  return `<button data-do="evidence" class="file-tab ${d.verified?'file-ready':''}">
    ${ico(d.verified?'check':'archive',20)}
    <span><small>Election file · ${status}</small><b>${Campaign.file(s.week).slug}</b></span>${ico('next',16)}
  </button>`;
}
function tray(){
  const w=s.week,d=s.draft;
  return `<aside class="tray" id="tray"><div class="weekline"><span>Week ${w} of 8</span><div class="steps">${Array.from({length:8},(_,i)=>`<i class="${i<w?'lit':''}"></i>`).join('')}</div><span>${date(w).replace('September','Sep').replace('October','Oct')}</span></div>
    <div class="tray-heading"><h1>News desk</h1><button data-do="checks" class="checks">${ico('zoom',16)} ${P.checkLeft(d)} check${P.checkLeft(d)===1?'':'s'} left</button></div>
    <p class="tip">Open a story to check facts or change its place.</p>
    ${campaignPanel()}
    <div class="clips">${P.keys.map(trayRow).join('')}</div>
    <button class="press gold" data-do="press">${ico('printer',23)} Go to press ${ico('arrow',21)}</button>
    <button class="demand" data-do="city">${ico('flag',15)} In demand this week <b>${P.beats[P.editions[w-1][4]]}</b> ${ico('next',15)}</button>
  </aside>`;
}
function render(){
  const d=s.draft;
  const projection=s.stage==='desk'?P.ledger(s):null;
  const route=projection?.wards?`<button data-do="atlas" class="route-preview" title="Choose the first handcart route">${ico('flag',16)}<span>${d.route<0?'Routes':Wards.districts[d.route].name}</span><em>${fmt(projection.copies)} est.</em></button>`:'';
  const guide= `<div class="mobile"><button data-do="mobile">${ico('news')}<span>Page / Desk</span></button>${d.sorting?'<button data-do="evidence">'+ico('archive')+' Files</button>':''}<button class="gold" data-do="press">${ico('printer')} Go to press</button></div>`;
  root.innerHTML=heading()+`<main class="workspace"><section class="layout" id="layout">
    <div class="toolbar"><b>Front page</b><span class="drag-help">${ico('grip',16)} Drag to place</span><span class="spacer"></span>${route}
    <button data-do="undo" aria-label="Undo last layout change" title="Undo layout" ${undo.length?'':'disabled'}>${ico('undo',17)}</button>
    <button data-do="read">${ico('eye',17)} Reader view</button></div>
    ${front(d.page.map(k=>P.copyFor(s,k)),d,s.week,true)}
    <footer class="save-hint">${keepUnreadable?'Previous save left intact. Download this game to keep it.':stored?'Saved on this device':'Browser storage unavailable. Export a save from the menu.'}</footer>
    </section>${tray()}</main>${guide}`;
  root.inert=s.stage!=='desk';
}
function changed(){save();render();}
function openModal(id,html,wide='',preserve=false) {
  if(!modal.open)returnFocus=document.activeElement;
  const y=preserve?modal.scrollTop:0;
  const previous=preserve?document.activeElement?.dataset:null;
  view=id;
  modal.className=wide;
  modal.innerHTML=`${s.stage==='desk'||!['result','end'].includes(id)?label('close','close','Close','close-dialog'):''}${html}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=y;
  const same=previous?.do&&[...modal.querySelectorAll('button[data-do]:enabled')].find(
    el=>el.dataset.do===previous.do&&el.dataset.n===previous.n);
  const first=same||(preserve&&modal.querySelector('.angle.chosen'))||modal.querySelector('[data-focus]')||modal.querySelector('button');
  first?.focus({preventScroll:true});
}
function back() {
  if(s.stage==='result')return results();
  if(s.stage==='end')return end();
  modal.close();view='';
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});
  else if(focusKey)$('.clip[data-key="'+focusKey+'"]')?.focus({preventScroll:true});
  focusKey=null;
}
const kicker=(text,title)=>`<div class="eyebrow">${text}</div><h2 id="modal-title">${title}</h2>`;
const action=(op,title,style='',attrs='')=>`<button class="action ${style}" data-do="${op}" ${attrs}>${title}</button>`;
function evidence(){
  const d=s.draft;
  if(!d.sorting||s.stage!=='desk')return;
  focusKey='council';
  const file=Campaign.file(s.week);
  openModal('evidence',kicker('Election file '+s.week+' &nbsp; / &nbsp; '+date(s.week),file.slug)+'<div id="evidence-table"></div>','evidence-dialog');
  EvidenceTable.mount($('#evidence-table'),{
    week:s.week,file,sorting:d.sorting,verified:d.verified,
    onSort(index,bin) {
      if(!Campaign.sort(d,index,bin))return false;
      tick();save();render();return true;
    },
    onVerify(){
      const matches=Campaign.verify(s);
      if(d.verified){tick('check');changed();}
      return matches;
    },
    onEdit(){
      if(d.verified){
        d.picks.council=s.stories.council.options.findIndex(o=>o.exclusive);
        changed();
      }
      edit('council');
    }
  });
}
function electionNight(){
  const issue=s.issues.at(-1);
  if(!issue?.result.wards||issue.week!==8)return;
  openModal('night','<div id="night-count"></div>','night-dialog');
  ElectionNight.mount($('#night-count'),{issue,issues:s.issues,counted:s.counted,
    onCount(n){
      if(s.stage==='result'&&s.counted!==n){s.counted=n;tick('check');save();}
    },
    onFinish(){
      if(s.stage==='result'){P.advance(s);resume();}
      else end();
    }
  });
}
function atlas(){
  const origin=view;
  const d=s.draft;
  if(!Number.isInteger(d.route)||s.stage!=='desk')return;
  openModal('atlas',kicker('Circulation office &nbsp; / &nbsp; '+date(s.week),'First bundles out')+'<div id="atlas"></div>','atlas-dialog');
  WardAtlas.mount($('#atlas'),{week:s.week,route:d.route,result:P.ledger(s),
    previous:s.issues.at(-1)?.result.wards||null,
    onRoute(n) {
      if(Number.isInteger(n)&&n>=-1&&n<Wards.districts.length){
        d.route=n;tick();changed();
      }
      return P.ledger(s);
    },
    onDone(){if(origin==='press')press();else if(origin==='city')city();else back();}
  });
}
function routeButton(d,r){
  if(!r.wards)return '';
  const destination=d.route===-1?'All wards':Wards.districts[d.route].name+' first';
  return `<button data-do="atlas" class="route-ticket">
    ${ico('flag',20)}<span><small>Delivery route</small><strong>${destination}</strong></span>
    <span>${r.routeDraw?delta(r.routeDraw)+' sales':'Choose route'}</span>${ico('next',16)}</button>`;
}
function wardLedger(r){
  if(!r.wards)return '';
  return `<div class="ward-ledger">
    <div><b>Ward</b><b>Copies</b><b>Reed</b><b>Shift</b></div>
    ${r.wards.map(w=>`<div><span>${w.name}</span><b>${fmt(w.readers)}</b>
      <span>${(100*w.reed/w.voters).toFixed(1)}%</span>
      <strong class="${w.swing>0?'to-reed':w.swing<0?'to-vale':''}">${delta(w.swing)}</strong>
    </div>`).join('')}
  </div><p class="fine">Shift in percentage points toward Reed (+) or Vale (−).</p>`;
}
function placementButtons(key,pos,d){
  return positionNames.map((x,i)=>{
    const option={...d,page:[...d.page]};
    P.move(option,key,i);
    const forecast=P.ledger(s,false,option);
    const copy=`<b>${i===0?ico('star',13):''}${x}</b><span>${fmt(forecast.copies)} sold</span><span>${forecast.poll}% Reed</span>`;
    return action('place',copy,pos===i?'chosen':'',`data-n="${i}" aria-pressed="${pos===i}"`);
  }).join('');
}
function revision(a,pick){
  if(!pick)return '';
  const base=a.options[0];
  return `<details class="proof-revision"><summary>${a.exclusive?'Exclusive':'Revised'} · Compare first draft</summary>
    <strong>${base.title}</strong><p>${base.deck}</p>
    <button data-do="angle" data-n="0">Restore first draft</button></details>`;
}
function reader(index) {
  const issue=s.issues[index],w=issue?.week||s.week;
  const items=issue?.items||s.draft.page.map(k=>P.copyFor(s,k));
  const notes=issue?.result.wards?action('notes',ico('archive',16)+' Desk notes','',`data-n="${index}"`):'';
  openModal('reader',`<div class="reader-tools"><h2 id="modal-title">${issue?'Issue '+w:'Proof'} · ${date(w)}</h2>${notes}${action('printpaper',ico('printer')+' Print on paper')}</div>${front(items,issue?.draft||s.draft,w,false,true)}<div class="reader-bottom">${action(issue?'archive':'close',issue?'All editions':'Return to desk')}</div>`,'reader');
}

function deskNotes(index){
  const issue=s.issues[index];
  if(!issue?.result.wards)return;
  const {draft:d,week,items,result:r}=issue;
  const file=Campaign.file(week);
  const position=items.findIndex(a=>a.exclusive);
  const coverage=position>=0?'Printed as '+positionNames[position]:d.verified?'Verified · Held':'Unverified';
  const sources=d.verified?file.cards.map((card,i)=>`<div class="reaction">
      <strong>${Campaign.bins[d.sorting[i]]} · ${card.source}</strong>
      <p>${card.text}</p><p class="fine">${card.why}</p>
    </div>`).join(''):'';
  openModal('notes',`${kicker('From the desk &nbsp; / &nbsp; '+date(week),file.slug)}
    <p class="intro">${file.claim}</p>
    <div class="ward-wire">${ico(d.verified?'check':'archive')}<span>${coverage} · ${d.sorting.filter(n=>n>=0).length} of 4 slips filed</span></div>
    ${sources}
    <h3>The press run</h3>
    <p>${d.route<0?'Citywide delivery':Wards.districts[d.route].name+' first'} · ${d.price}¢ a copy · ${P.ads[d.ad].name}</p>
    ${items.map((a,i)=>`<div class="reaction"><strong>${positionNames[i]} · ${a.beat}</strong><p>${a.title}</p></div>`).join('')}
    <p class="fine">${fmt(r.copies)} sold · ${money(r.net)} net · Trust ${r.trust}% · Welfare ${r.care}%</p>
    ${spreadReport(issue)}
    <div class="buttons">${action('archive','All editions')}${action('past','Read issue '+week,'dark',`data-n="${index}"`)}</div>`,'medium');
}

function effects(o) {
  return ['sales','trust','reform','care'].filter(k=>o[k]).map(k=>`<span>${k==='reform'?'+'+Math.abs(o[k])+' '+(o[k]>0?'Reed':'Vale'):delta(o[k])+' '+(k==='care'?'welfare':k)}</span>`).join('')||'<span>Neutral</span>';
}
function edit(key,preserve=false) {
  focusKey=key;
  const a=P.copyFor(s,key), d=s.draft, pos=d.page.indexOf(key),left=P.checkLeft(d);
  const checks=a.checks.map((c,i)=>{
    const checked=d.checks.includes(key+'-'+i);
    return `<div class="finding ${checked?'checked':''}">${action('check',ico(checked?'check':'zoom',16)+c.label,'',`data-n="${i}" ${checked||!left?'disabled':''}`)}${checked?`<p>${c.detail}</p>`:''}</div>`;
  }).join('');
  const angles=a.options.map((o,i)=>{
    const available=P.unlocked(d,key,o),picked=(d.picks[key]||0)===i;
    const hint=o.exclusive?'all four slips verified in the election file':o.requires.filter(j=>!d.checks.includes(key+'-'+j)).map(j=>a.checks[j].label).join(' + ');
    return `<button class="angle ${picked?'chosen':''}" data-do="angle" data-n="${i}" ${available?'':'disabled'} aria-pressed="${picked}"><span class="angle-label">${ico(picked?'check':available?'pen':'lock',16)} ${o.label}</span>${available?`<small>${o.title}</small><span class="effects">${effects(o)}</span>`:`<small>Needs ${hint}</small>`}</button>`;
  }).join('');
  openModal('story',`<section class="story-dialog"><div class="proof">
    ${kicker(a.beat+' &nbsp; / &nbsp; '+(pos>=0?positionNames[pos]+' story':'On reserve'),a.title)}
    <p class="standfirst">${a.deck}</p>${revision(a,d.picks[key])}${image(a.art)}
    ${a.body.map(p=>`<p>${p}</p>`).join('')}
    <blockquote>${ico('pen',17)} ${a.tip}</blockquote>
  </div><div class="edit-panel">
    <div class="mobile-proof"><small>Live proof · ${pos<0?'Reserve':positionNames[pos]}</small><b>${a.title}</b><span>${a.deck}</span></div>
    <h3>Place on page</h3>
    <div class="choose-pos position-forecast">${placementButtons(key,pos,d)}</div>
    <p class="fine">Estimated issue sales and Reed’s vote if placed here.</p>
    ${key==='council'?campaignPanel():''}
    <div class="subhead"><h3>Check the facts</h3><span>${left} left</span></div>
    <p class="fine check-note">A new source can revise your proof. You can restore the first angle.</p>
    ${checks}
    ${!left&&!d.extra?action('hire',s.cash>=26?'Hire a runner for one more check · $26':'A runner costs $26','runner',s.cash<26?'disabled':''):''}
    <h3>Editorial angle</h3>${angles}
    <p class="fine">Base sales draw 235 buyers per point. Lead carries 150% weight, Second 100%, Third 65%. Votes also depend on local reach.</p>
    ${action('close',pos>=0?'Back to desk':'Keep in reserve','dark wide','data-focus')}
  </div></section>`,'wide-dialog',preserve);
}
function press(preserve=false) {
  const d=s.draft,r=P.ledger(s);
  const difference=r.copies-P.ledger(s,false,{...d,price:2}).copies;
  openModal('press',`${kicker('Edition '+s.week+' &nbsp; / &nbsp; '+date(s.week),'Go to press')}
    <p class="intro">“${P.copyFor(s,d.page[0]).title}” leads this Saturday’s paper.</p>
    <div class="subhead"><h3>Cover price</h3><span>Per copy</span></div>
    <div class="choose-pos">${[1,2,3].map(p=>action('price',p+'¢ · '+['','Reach','Standard','Premium'][p],d.price===p?'chosen':'',`data-n="${p}"`)).join('')}</div>
    <p class="fine">${d.price===2?'Standard cover price. No price penalty to trust or welfare.':delta(difference)+' projected sales compared with 2¢. '+(d.price===1?'+2 welfare.':'−1 trust and −1 welfare.')}</p>
    ${routeButton(d,r)}
    <div class="subhead"><h3>Advertisement</h3><span>Foot of page</span></div>
    ${P.ads.map((a,i)=>`<button data-do="ad" data-n="${i}" class="angle ${d.ad===i?'chosen':''}"><span class="angle-label">${ico(d.ad===i?'check':'paper',16)} ${a.name} <i>${a.cash?'+'+money(a.cash):'Free'}</i></span><small>${a.note}</small></button>`).join('')}
    <div class="forecast"><div><small>Est. sales</small><b>${fmt(r.copies)}</b></div><div><small>Net income</small><b>${money(r.net)}</b></div><div><small>Trust</small><b>${r.trust}%</b></div><div><small>Reed poll</small><b>${r.poll}%</b></div></div>
    <p class="fine">${money(r.revenue)} sales + ${money(r.ad)} ads − ${money(r.printing)} print costs${r.extra?' − $26 runner':''}${r.debt?' − $15 interest':''}. ${r.cash<0?'Overdraft costs 2 trust. ':''}${r.fatigue?'Repeat lead beat cuts sales. ':''}Street sales may vary.</p>
    ${d.verified&&P.copyFor(s,'council').exclusive&&!d.page.includes('council')?'<p class="held-proof">Your verified investigation is on reserve. <button data-do="story" data-key="council">Edit Politics</button></p>':''}
    ${action('publish',ico('printer',21)+' Print edition '+s.week,'dark wide','data-focus')}
    <p class="fine center">${P.checkLeft(d)} unused checks. Printing closes this edition.</p>`,'medium',preserve);
}
function receipt(r,before){
  const rows=[['copies','Copies'],['cash','Cash'],['trust','Trust'],['care','Welfare']];
  if(s.week<8||!r.wards)rows.push(['poll','Reed']);
  return `<div class="forecast">${rows.map(([k,title])=>`<div><small>${title}</small><b>${k==='cash'?money(r[k]):fmt(r[k])+(k==='poll'?'%':'')}</b><em>${delta(r[k]-before[k])}</em></div>`).join('')}</div>`;
}
function spreadReport(issue) {
  const r=issue.result;
  if(!r.wards)return '';
  if(issue.week===8&&s.stage==='result')return `<div class="ward-wire">${ico('clock',20)}<span>The polls have closed. Four ward returns are coming in by telegraph.</span></div>`;
  const biggest=r.wards.reduce((best,w)=>Math.abs(w.swing)>Math.abs(best.swing)?w:best);
  const other=Wards.tally(r.alternate),actual=Wards.tally(r.wards);
  const difference=(actual.reed-actual.vale)-(other.reed-other.vale);
  const main=biggest.swing?`${biggest.name} shifted ${Math.abs(biggest.swing)} points toward ${biggest.swing>0?'Reed':'Vale'}. ${biggest.cause} had the strongest pull there.`:'No ward shifted by a tenth of a point this week.';
  return `<h3>From the four wards</h3>${wardLedger(r)}<p>${main}</p>
   <details class="proof-revision"><summary>What if Third had led?</summary>
    <p>Moving “${issue.items[2].title}” above the fold would have ${difference?'improved '+(difference>0?'Vale':'Reed')+'’s margin by '+fmt(Math.abs(difference))+' votes':'left the voting margin unchanged'}.</p></details>`;
}
function results(){
  const issue=s.issues.at(-1),r=issue.result;
  openModal('result',`${kicker('Printed &nbsp; • &nbsp; Week '+s.week+' of 8',fmt(r.copies)+' copies sold')}
    <p class="intro">${r.surprise>200?'Extra bundles went out by handcart.':r.surprise< -200?'A shower sent the last buyers indoors.':'The last street seller has come in.'} ${r.net>=0?money(r.net)+' profit.':money(-r.net)+' loss.'} ${r.cash<0&&s.week<8?'The bank will charge $15 on the next edition.':''}</p>
    ${receipt(r,issue.before)}
    <p class="fine">Receipts ${money(r.revenue)} · Advertisements ${money(r.ad)} · Printing ${money(r.printing)}${r.extra?' · Runner $26':''}${r.debt?' · Interest $15':''}</p>
    ${spreadReport(issue)}
    <h3>Across Bellweather</h3>
    ${issue.items.map((a,i)=>`<div class="reaction"><strong>${i===0?'★ ':''}${a.beat}</strong><p>${a.after}</p></div>`).join('')}
    <div class="buttons">${action('past','View issue','',`data-n="${s.week-1}"`)}${action('export','Save file')}${action('advance',s.week===8?'Election night '+ico('arrow'):'Next Saturday '+ico('arrow'),'dark','data-focus')}</div>`,'medium');
}
function end(){
  const e=P.ending(s);
  const wards=s.issues.at(-1).result.wards;
  const tally=wards&&Wards.tally(wards);
  const margin=tally?'Reed '+fmt(tally.reed)+' · Vale '+fmt(tally.vale)+' votes':'Reed '+s.poll+'% · Vale '+(100-s.poll)+'%';
  const tie=tally?!tally.margin:s.poll===50;
  openModal('end',`${kicker('The last Saturday &nbsp; / &nbsp; Autumn 1898',e.title)}
    <p class="intro">${e.story}</p>
    <div class="end-art">${image('ballot')}</div>
    <h3>${e.winner==='Reed'?'Clara Reed wins City Hall':'Gideon Vale stays in office'}</h3>
    <p class="fine">${margin}${tie?' · The incumbent wins the casting vote.':''}</p>
    <p>${e.election}</p>
    ${wards?action('night',ico('clock')+' Replay the returns','wide'):''}
    ${wards?seasonRecord():''}
    <h3>The Rookery</h3><p>${e.local}</p><h3>The waterfront</h3><p>${e.harbor}</p>
    <h3>Season honours · ${e.goals.filter(a=>a[1]).length} / ${e.goals.length}</h3>
    <div class="goals">${e.goals.map(([name,met,desc])=>`<div class="${met?'met':''}">${ico(met?'star':'flag')}<span><b>${name}</b><small>${desc}</small></span></div>`).join('')}</div>
    <p>${fmt(s.issues.reduce((n,i)=>n+i.result.copies,0))} copies sold in eight weeks. Final cash ${money(s.cash)}. Trust ${s.trust}%. Welfare ${s.care}.</p>
    <div class="buttons">${action('archive','Archive')}${action('export','Save file')}${action('reset','New season','dark')}</div>`,'medium');
}
function seasonRecord(){
  const issues=s.issues.filter(i=>i.result.wards);
  const checked=issues.filter(i=>i.draft.verified).length;
  const published=issues.filter(i=>i.items.some(a=>a.exclusive)).length;
  const leads=issues.filter(i=>i.items[0].exclusive).length;
  const totals=Wards.districts.map(({name},j)=>({name,
    count:issues.reduce((n,i)=>n+i.result.wards[j].readers,0)}));
  const loyal=totals.reduce((best,w)=>w.count>best.count?w:best);
  return `<h3>The investigation desk</h3>
    <p>${checked} of ${issues.length} files verified. ${published} exclusives in print, ${leads} above the fold. ${loyal.name} bought the most copies across those editions, ${fmt(loyal.count)} in all.</p>
    <div class="file-record">${issues.map(i=>`<button data-do="notes" data-n="${i.week-1}" title="Open the desk notes for week ${i.week}" aria-label="Week ${i.week}, ${i.items.some(a=>a.exclusive)?'printed exclusive':i.draft.verified?'verified':'unverified'}">
      <span>W${i.week}</span>${ico(i.items.some(a=>a.exclusive)?'paper':i.draft.verified?'check':'archive',15)}</button>`).join('')}</div>
    <p class="fine">Open a week for its sources, layout and ward returns.</p>`;
}
function city(){
  const interest=P.editions[s.week-1][4];
  const projection=P.ledger(s);
  openModal('city',`${kicker('The city ledger &nbsp; / &nbsp; Week '+s.week,'Bellweather')}
    <div class="end-art">${image('court')}</div>
    <h3>Election night · 22 October</h3>
    <div class="poll-labels"><b>Clara Reed ${s.poll}%</b><b>${100-s.poll}% Gideon Vale</b></div>
    <div class="poll"><i style="width:${s.poll}%"></i></div>
    <p>Reformer Clara Reed promises open hiring at City Hall. Mayor Gideon Vale runs a night service through his ward clubs. A tie keeps him in office.</p>
    <h3>Projected after this issue</h3>
    ${wardLedger(projection)}
    ${routeButton(s.draft,projection)}
    <h3>Neighbourhood welfare · ${s.care}/100</h3>
    <p>${s.care>=70?'The coal fund has a surplus. Neighbours are reopening the night school.':s.care>=40?'Soup kitchens serve until dusk. There is little left for the rent fund.':'Families are leaving on the first train. Shops along the Cut have boarded up.'} Cheap copies and mutual aid help neighbours. Welfare brings new subscribers.</p>
    <h3>In demand · ${P.beats[interest]}</h3>
    <p>${P.editions[s.week-1][3]} Lead with this beat for up to 950 extra sales. A repeat lead beat costs 580.</p>
    <div class="buttons">${action('guide','How to play')}${action('close','Back to desk','dark')}</div>`,'medium');
}
function archive(){
  openModal('archive',`${kicker('The Bellweather Post','The archive')}
    <p class="intro">${s.issues.length?'Open a printed edition to read it in full.':'The first issue will be filed here after you print it.'}</p>
    ${[...s.issues].reverse().map(i=>`<div class="archive-entry"><button class="arch-row" data-do="past" data-n="${i.week-1}">${image(i.items[0].art)}<span><small>${date(i.week)} · ${fmt(i.result.copies)} sold</small><strong>${i.items[0].title}</strong></span>${ico('next')}</button>
      ${i.result.wards?`<button class="notes-link" data-do="notes" data-n="${i.week-1}">${ico('archive',14)} Desk notes · ${i.items.some(a=>a.exclusive)?'Exclusive published':i.draft.verified?'File verified':'Ward returns'}</button>`:''}</div>`).join('')}
    <h3>Elsewhere in Bellweather</h3>
    <a class="action vault" href="extras/fieldbook/index.html">${ico('archive')} The Vanishing of Wren Row ${ico('arrow')}</a>
    <a class="action vault" href="extras/lab1/index.html">${ico('printer')} Type Foundry ${ico('arrow')}</a>
    <a class="action vault" href="extras/lab2/index.html">${ico('paper')} Newsstand Wars ${ico('arrow')}</a>
    ${action('close',s.stage==='desk'?'Back to desk':'Return to results','dark wide')}`,'medium');
}
function guide(){
  openModal('guide',`${kicker('Editor’s handbook','Eight Saturdays')}
  <p class="intro">Keep an independent paper afloat through Bellweather’s election. Leave the city with a story worth remembering.</p>
  <h3>1. Build the front page</h3><p>Drag a clipping to a page position or open it and pick a slot. Lead carries 150% weight, Second 100%, Third 65%. Two stories stay on reserve. Only printed stories affect the city.</p>
  <h3>2. Revise the copy</h3><p>Two checks per week uncover sources. A check can revise the proof immediately. Switch angles freely after checking. Checks stay spent on reserves. A $26 runner can fetch one more.</p>
  <h3>3. Open the election file</h3><p>Sort four slips by how they bear on one claim. Drag them, or select each slip and a folder. The working headline follows your interpretation. Verify and correct the marked slips. This costs no checks. The exclusive becomes your Politics draft. Give it a page slot to publish it.</p>
  <h3>4. Send out the handcarts</h3><p>Choose a price, ad and route at press time. Send the first bundles where the lead is in demand, or share them across town. Trusted papers move more votes where they sell more copies. Debt costs 2 trust and $15 next week. Finish below zero and the bank takes the paper.</p>
  <h3>5. Count the votes</h3><p>Four wards send returns on the last Saturday. The candidate with the most votes wins. An exact tie keeps the mayor in office. Compare the result with a different lead at the telegraph desk.</p>
  <p class="fine">1–5 open a story. E opens evidence. R opens routes. P opens the press. U undoes a move. Esc returns. Sound starts off.</p>
  ${action('close','Start editing','dark wide')}`,'medium');
}
function settings(note=''){
  openModal('settings',`${kicker('Paper Empire','The editor’s office')}<p class="intro">${keepUnreadable?'The previous save could not be opened and has been left intact. Download this season to keep it. Restart or load a file to replace the old save.':stored?'Progress saves automatically in this browser.':'Local storage is unavailable. Use a save file to keep your progress.'}</p>
  ${note?`<p role="alert">${note}</p>`:''}
  ${action('export',ico('save')+' Download save file','dark wide')}
  <label class="action wide load">Load a save file<input id="import" type="file" accept=".json,application/json"></label>
  ${action('guide','How to play','wide')}${action('reset','Restart season','wide')}`,'small');
}
let pending;
function confirmReset(importing=false){
  openModal('reset',`${kicker('Replace local progress',importing?'Load this season?':'Start over?')}<p>${importing?'The selected save will replace this game.':'A new season will replace all eight archive slots, your current stories and the city ledger.'} Download a copy first to return to this point.</p>
    <div class="buttons">${action('close','Cancel')}${action('export','Save file')}${action(importing?'load-confirm':'reset-confirm',importing?'Load':'Restart','dark')}</div>`,'small');
}
function download(){
  const a=document.createElement('a');
  const url=URL.createObjectURL(new Blob([P.dump(s)],{type:'application/json'}));
  a.href=url;a.download='paper-empire-week-'+s.week+'.json';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function resume(){
  modal.close();view='';focusKey=null;undo=[];
  save();render();scrollTo(0,0);
  if(s.stage==='result')s.counted?electionNight():results();
  if(s.stage==='end')end();
}


function put(key,n){
  if(s.draft.page[n]===key)return;
  undo.push([...s.draft.page]);P.move(s.draft,key,n);changed();
}
function dispatch(op,k,n){
  const d=s.draft;
  if(op!=='audio')tick(op==='publish'?'print':op==='check'?'check':'tap');
  switch(op){
    case 'city':city();break;
    case 'atlas':atlas();break;
    case 'evidence':evidence();break;
    case 'night':electionNight();break;
    case 'archive':archive();break;
    case 'read':reader();break;
    case 'past':reader(n);break;
    case 'notes':deskNotes(n);break;
    case 'printpaper':window.print();break;
    case 'audio':sound=!sound;tick('check');render();tell(sound?'Sound on':'Sound off');break;
    case 'guide':case 'checks':guide();break;
    case 'settings':settings();break;
    case 'close':back();break;
    case 'undo':if(undo.length){d.page=undo.pop();changed();}break;
    case 'story':edit(k);break;
    case 'place':put(focusKey,n);back();tell(positionNames[n]+' story set');break;
    case 'check':{
      P.check(s,focusKey,n);changed();edit(focusKey,true);
      break;
    }
    case 'hire':if(!d.extra&&s.cash>=26){d.extra=true;changed();edit(focusKey,true);}break;
    case 'angle':if(P.unlocked(d,focusKey,s.stories[focusKey].options[n])){d.picks[focusKey]=n;changed();edit(focusKey,true);}break;
    case 'press':press();break;
    case 'ad':case 'price':d[op]=n;changed();press(true);break;
    case 'publish':P.publish(s);resume();break;
    case 'advance':if(s.week===8&&s.issues.at(-1)?.result.wards)electionNight();else{P.advance(s);resume();}break;
    case 'reset':confirmReset();break;
    case 'export':download();break;
    case 'reset-confirm':keepUnreadable=false;s=P.start();resume();break;
    case 'load-confirm':keepUnreadable=false;s=pending;resume();break;
    case 'mobile':{
      const onDesk=$('#tray').getBoundingClientRect().top<innerHeight*.45;
      (onDesk?$('#layout'):$('#tray')).scrollIntoView({block:'start'});break;
    }
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');
  if(b&&!b.disabled)dispatch(b.dataset.do,b.dataset.key,Number(b.dataset.n));
  if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)back();
  }
});
modal.addEventListener('cancel',e=>{e.preventDefault();back();});
modal.addEventListener('change',async e=>{
  if(e.target.id!=='import'||!e.target.files[0])return;
  try{
    if(e.target.files[0].size>50000)throw Error();
    pending=P.load(await e.target.files[0].text());confirmReset(true);
  }catch{settings('That save could not be read. The current season is safe.');}
});
document.addEventListener('keydown',e=>{
  if(modal.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if([' ','Enter'].includes(e.key)&&e.target.matches('article[data-do]')){e.preventDefault();e.target.click();}
  else if(/^[1-5]$/.test(e.key))edit(P.keys[+e.key-1]);
  else if(e.key.toLowerCase()==='p')press();
  else if(e.key.toLowerCase()==='e')evidence();
  else if(e.key.toLowerCase()==='r')atlas();
  else if(e.key.toLowerCase()==='u')dispatch('undo');
  else if(e.key==='?')guide();
});
function clearDrag(){
  dragKey=null;
  document.querySelectorAll('.target,.dragging').forEach(el=>el.classList.remove('target','dragging'));
}
root.addEventListener('dragstart',e=>{
  const card=e.target.closest('[data-key]');
  if(!card)return;
  dragKey=card.dataset.key;
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragKey);
  root.classList.add('dragging');
});
root.addEventListener('dragover',e=>{
  const el=e.target.closest('[data-slot]');
  if(!dragKey||!el)return;
  e.preventDefault();e.dataTransfer.dropEffect='move';
  if(!el.classList.contains('target')){$('.target')?.classList.remove('target');el.classList.add('target');}
});
root.addEventListener('drop',e=>{
  const el=e.target.closest('[data-slot]');
  if(!dragKey||!el)return;
  e.preventDefault();put(dragKey,+el.dataset.slot);clearDrag();tick();
});
document.addEventListener('dragend',clearDrag);
resume();

