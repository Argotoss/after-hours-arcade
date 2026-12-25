(() => {
  'use strict';
  const A=window.AuctionRules, story=window.AUCTION_STORIES;
  const Glass=window.PierGlass;
  const {items,people,lots}=A;
  const root=document.getElementById('game'), sheet=document.getElementById('sheet');
  const $=sel=>document.querySelector(sel);
  const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const pad=n=>String(n).padStart(2,'0');
  const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US');
  const delta=n=>(n>0?'+':'')+money(n);
  const saveKey='port-alder.auction.v1';
  let canSave=true, volume=false, context=null, toastId, uid=0, step=20;
  let collection={endings:[], items:[], connections:[], best:0, played:0};
  let s;
  try {
    const data=JSON.parse(localStorage.getItem(saveKey));
    if(data?.state?.v===1&&data.collection){s=data.state;collection=data.collection;}
  } catch {canSave=false;}
  if(!s)s=A.fresh();
  s.terms=s.terms||'regular';
  const here=()=>A.current(s), round=()=>A.round(s), selected=()=>here().keys[s.selected];
  const art=k=>{
    const id='obj'+(++uid);
    return window.midwayArt?.(k,id)||window.auctionArt(k,id);
  };
  // The interior never changes within a locker. Only its three finds do.
  let roomNumber, interior;
  function roomArt() {
    const no=here().no;
    if(no!==roomNumber){
      interior=window.midwayRoom?.(no)||window.lockerArt(no,s.order[s.day]);
      roomNumber=no;
    }
    return interior;
  }
  const portrait=k=>window.rivalPortrait(k,'port'+(++uid));
  function save() {
    collection.items=[...new Set([...collection.items,...Object.keys(s.records)])];
    collection.connections=[...new Set([...collection.connections,...A.links(s).map(l=>l.title)])];
    if(s.show?.choice)collection.exhibits=[...new Set([...(collection.exhibits||[]),s.show.choice])];
    if(s.phase==='ending')collection.previous=window.AuctionRegulars.remember(s);
    if(s.phase==='ending'&&!s.logged){
      s.logged=true;
      collection.played++;
      collection.best=Math.max(s.cash,collection.best);
      if(A.achieved(s))collection.contracts=[...new Set([...(collection.contracts||[]),s.terms])];
      if(!collection.endings.includes(s.outcome))collection.endings.push(s.outcome);
    }
    try{localStorage.setItem(saveKey,JSON.stringify({state:s,collection}));canSave=true;}catch{canSave=false;}
  }
  const glyphs={
    gavel:'<g transform="rotate(-40 12 12)"><path d="M5 4h14v7H5zM4 3v9M20 3v9M10.8 11v9q1.2 2 2.4 0v-9M8 5v5M16 5v5"/></g>',
    cash:'<path d="M3 8h18v13H3Q1 21 1 19V7q0-2 2-2l14-3 1 6M2 7l12-2M21 12h-5q-3 0-3 2.5t3 2.5h5"/><circle cx="16" cy="14.5" r=".7" fill="currentColor"/>',
    journal:'<path d="M5 3h14v18H5q-2 0-2-2V5q0-2 2-2zM3 19q0-2 2-2h14M7 3v14M11 7h5M11 10h3M16 17v5l-2-1-2 1v-5"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6M16 15l6-6"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12 12 14M12 17h.1" stroke-width="2.1"/>',
    search:'<circle cx="10" cy="10" r="7"/><path d="M15.5 15.5L22 22"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    check:'<path d="M4 12l5 5L20 6" stroke-width="2.4"/>',
    next:'<path d="M4 12h16M14 6l6 6-6 6"/>',
    down:'<path d="M5 9l7 7 7-7"/>',
    right:'<path d="M9 5l7 7-7 7"/>',
    close:'<path d="M5 5l14 14M19 5L5 19"/>',
    heart:'<path d="M12 21L3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z"/>',
    eye:'<path d="M1 12Q12-3 23 12 12 27 1 12Z"/><circle cx="12" cy="12" r="4"/>',
    anchor:'<path d="M12 7v14M7 10h10M3 14q1 6 9 7 8-1 9-7M1 17l2-4 4 2M17 15l4-2 2 4"/><circle cx="12" cy="4.5" r="2.5"/>',
    brush:'<path d="M11 12L19 3q3-2 2 2l-8 10M8 10l7 7-4 4H3v-6ZM5 20l2-3M8 21l2-3"/>',
    letter:'<path d="M2 5h20v14H2zM2 6l10 8L22 6M2 19l7-7M15 12l7 7"/>',
    tag:'<path d="M3 3h9l10 10-9 9L3 12Z"/><circle cx="8" cy="8" r="1.5"/>',
    link:'<path d="M10 6l2-2a5.6 5.6 0 0 1 8 8l-3 3M7 9l-3 3a5.6 5.6 0 0 0 8 8l2-2M8 16l8-8"/>',
    back:'<path d="M20 12H4M10 6l-6 6 6 6"/>',
    sparkle:'<path d="M12 1Q12 11 2 12Q12 12 12 23Q12 12 22 12Q12 11 12 1Z"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    gear:'<path d="M10 2h4l.6 3.2 2.1 1.2 3.1-1 2 3.6-2.6 2v2l2.6 2-2 3.6-3.1-1-2.1 1.2L14 22h-4l-.6-3.2-2.1-1.2-3.1 1-2-3.6 2.6-2v-2L2.2 9l2-3.6 3.1 1 2.1-1.2z"/><circle cx="12" cy="12" r="3.5"/>',
    plate:'<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="10" r="2"/><path d="M4 18l5-4 3 2 5-6 5 6"/>'
  };
  const icon=id=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[id]||''}</svg>`;
  const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-do="${action}" ${attrs}>${body}</button>`;
  const small=(action,id,title)=>btn(action,icon(id),'tool',`title="${title}" aria-label="${title}"`);
  const dots=(total,n)=>`<span class="diamonds" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i<n?'full':''}"></i>`).join('')}</span>`;
  const line=(left,right,cls='')=>`<div class="line ${cls}"><span>${left}</span><b>${right}</b></div>`;
  const label=t=>`<div class="eyebrow">${t}</div>`;
  const title=(small,big)=>label(small)+`<h2>${big}</h2>`;
  const when=()=>(A.midway(s)
    ?['9:00 AM','9:40 AM','10:20 AM','11:30 AM','12:15 PM','1:00 PM','2:30 PM','3:15 PM','4:00 PM']
    :['9:00 AM','10:15 AM','11:30 AM','1:00 PM','2:30 PM','4:00 PM'])[s.day];
  function stamp() {
    return `<svg class="stamp" viewBox="0 0 110 110" aria-hidden="true"><defs><path id="arc" d="M15 55A40 40 0 1 1 95 55"/><path id="arc2" d="M9 55A46 46 0 0 0 101 55"/></defs>
      <g fill="none" stroke="currentColor"><circle cx="55" cy="55" r="51" stroke-width="2.7"/><circle cx="55" cy="55" r="47"/><circle cx="55" cy="55" r="32" stroke-width="2"/><circle cx="55" cy="55" r="29" stroke-dasharray="1 3"/></g>
      <g fill="currentColor" text-anchor="middle" letter-spacing="2.3" font-family="Georgia,serif" font-weight="bold" font-size="12"><text><textPath href="#arc" startOffset="50%">PORT ALDER</textPath></text><text><textPath href="#arc2" startOffset="50%">STORAGE CO.</textPath></text><text x="15" y="61">✦</text><text x="96" y="61">✦</text></g>
      <g transform="translate(30 29) scale(2.07)" stroke="currentColor" stroke-width="1.7" fill="none">${glyphs.anchor}</g></svg>`;
  }
  function beep(kind) {
    if(!volume||!context)return;
    const c=context;
    if(c.state==='suspended')c.resume().catch(()=>{});
    const notes={bid:[187,134],won:[330,415,494,660],clean:[760,980],sale:[613,814],letter:[392,523,659],tick:[416],low:[220,165]};
    (notes[kind]||notes.tick).forEach((freq,i)=>{
      const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*(kind==='bid'?.055:.085);
      o.type=kind==='bid'?'triangle':'sine';
      o.frequency.setValueAtTime(freq,t);
      if(kind==='bid')o.frequency.exponentialRampToValueAtTime(freq*.34,t+.1);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085,t+.006);
      g.gain.exponentialRampToValueAtTime(.0001,t+(kind==='bid'?.15:.37));
      o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.4);
    });
  }
  // Len left the top pipe a few cents flat. The same eight beats return
  // when the glass catches the light, slowed down for the projection.
  function organTune(project=false) {
    if(!volume||!context)return;
    const c=context, beat=project ? .24 : .085;
    if(c.state==='suspended')c.resume().catch(()=>{});
    [293.66,437,369.99,293.66,369.99,293.66,437,369.99].forEach((hz,i)=>{
      const start=c.currentTime+i*beat;
      const oscillator=c.createOscillator(), envelope=c.createGain();
      oscillator.type=project?'sine':'triangle';
      oscillator.frequency.value=hz;
      envelope.gain.setValueAtTime(.0001,start);
      envelope.gain.exponentialRampToValueAtTime(project ? .053 : .071,start+.012);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+beat*(i===7?4:1.55));
      oscillator.connect(envelope);envelope.connect(c.destination);
      oscillator.start(start);oscillator.stop(start+beat*4.1);
    });
  }
  function notify(message) {
    const n=$('#notice');
    n.textContent=message;n.className='shown';
    clearTimeout(toastId);toastId=setTimeout(()=>{n.className='';},2900);
  }
  function header() {
    return `<header class="mast">
      <div class="wordmark"><span class="mark">${icon('gavel')}</span><h1>The Auction</h1></div>
      <div class="progress"><span>Lot ${pad(s.day+1)} <em>/ ${pad(s.order.length)}</em></span>${dots(s.order.length,s.day+1)}</div>
      <nav aria-label="Game tools"><div class="cash" title="Cash on hand">${icon('cash')}<strong>${money(s.cash)}</strong></div>
      ${btn('journal',icon('journal')+'<span>Journal</span>'+(s.unread?'<i></i>':''),'journal','aria-label="Open journal" title="Journal (J)"')}
      ${small('audio',volume?'sound':'mute',volume?'Mute sounds':'Enable sounds')}
      ${small('help','help','How to play and settings (?)')}</nav>
    </header>`;
  }
  function scene() {
    const r=round(), l=here();
    const seen=r.seen.length;
    return `<section class="scene" aria-label="Inside locker ${l.no}">
     <div class="painting">${roomArt()}
     ${l.keys.map((k,i)=>btn('inspect:'+k,`<span class="still">${art(k)}</span>
       <span class="pin">${icon(r.seen.includes(k)?'check':'plus')}</span><span class="object-label">${esc(items[k].name)}</span>`,
       `find find${i} ${r.seen.includes(k)?'seen':''}`,`aria-label="Inspect ${esc(items[k].name)} (${i+1})"`)).join('')}
     </div>
     ${l.plate!=null?`<div class="midway-foot">${machineButton(l,'switch')}${btn('estimate',icon('search')+'Inspect · '+seen+'/3','count-finds')}${!r.machine?.solved?'<span>Try it before you bid</span>':''}</div>`:
        `<div class="scene-foot">${icon('search')}<span>${seen===3?'All finds inspected':'Select an object to inspect'}</span><b>${seen} / 3</b></div>`}
    </section>`;
  }
  function docket() {
    const l=here(), r=round(), [lo,hi]=A.estimate(s), lead=people[l.rivals[r.leader]];
    const cost=r.bid+step;
    const rows=l.rivals.map((id,i)=>{
      const person=people[id], phase=A.tell(s,i), memory=r.memories?.[i];
      if(A.steppedBack(s,id)){
        return btn('rival:'+i,`<span class="portrait">${portrait(id)}</span><span class="rival-body"><span class="rival-name">${person.name} <i>Out</i></span><span class="tell">Holds the glass to the light.</span><span class="recall">No more counters today</span></span>${icon('right')}`,'rival');
      }
      return btn('rival:'+i,`<span class="portrait">${portrait(id)}</span><span class="rival-body"><span class="rival-name">${person.name} ${phase===3?'<i>Out</i>':i===r.leader?'<i>Leading</i>':''}</span><span class="tell">${person.tells[phase]}</span>
        ${memory?'<span class="recall">'+(memory.lot?'Locker '+memory.lot:'Last sale')+' · '+(memory.effect?delta(memory.effect)+' limit':'remembers you')+'</span>':''}</span>${icon('right')}`,`rival ${phase===3?'out':''}`);
    }).join('');
    return `<aside class="paper docket">
      <div class="lot-heading"><div class="live"><i></i> Live auction <span class="mobile-lot">· Lot ${s.day+1} of ${s.order.length}</span></div><h2>Locker ${l.no}</h2>
      <div class="location">${l.row} <span>·</span> ${when()}</div>${stamp()}</div>
      <section class="opponents"><div class="section-title">Rival bidders</div>${rows}</section>
      <div class="price-block">
        ${btn('estimate',`<span>${icon('tag')} Est. resale</span><strong>${money(lo)} – ${money(hi)}</strong>`,'quote')}
        <div class="current"><div>${label('Current bid')}<div class="price" aria-live="polite">${money(r.bid)}</div></div>
          ${btn('history',`<span>${lead.short} ${r.turn?'countered':'opened'}</span>${icon('right')}`,'bid-log')}</div>
        ${s.deduction?'<p class="perk">Your next win costs $'+s.deduction+' less.</p>':''}
      </div>
      <div class="controls">
        ${cost>s.cash?'<div class="warning">You have '+money(s.cash)+' available.</div>':''}
        <div class="split">${btn('bid',icon('gavel')+'Bid '+money(cost),'primary',cost>s.cash?'disabled':'title="Place bid (B)"')}
          ${btn('step',icon('down'),'primary choose','title="Choose a raise" aria-label="Choose a raise"')}</div>
        ${btn('pass','Pass on locker '+icon('next'),'flat','title="Pass on locker (P)"')}
      </div>
    </aside>`;
  }
  function modal(html,cls='',keep=false) {
    const active=keep && sheet.contains(document.activeElement) && document.activeElement.dataset.do;
    const scroll=keep?sheet.scrollTop:0;
    sheet.className='paper '+cls;
    sheet.innerHTML=small('close','close','Close')+'<div class="sheet-inner">'+html+'</div>';
    sheet.setAttribute('aria-label',sheet.querySelector('h2')?.textContent||'Auction details');
    if(!sheet.open)sheet.showModal();
    const target=active && ([...sheet.querySelectorAll('button:enabled')].find(b=>b.dataset.do===active)||
      sheet.querySelector('.cv-detail button:enabled, .cv-controls button:enabled, .mm-panel button:enabled'));
    (target||sheet.querySelector('button')).focus({preventScroll:true});
    sheet.scrollTop=scroll;
  }
  function close(){if(sheet.open)sheet.close();}
  const carrier=plate=>s.rounds[A.machineIndex(plate)];
  const available=plate=>{
    const position=s.order.indexOf(A.machineIndex(plate));
    return position>=0&&position<=s.day;
  };
  function machineButton(l,cls) {
    const solved=carrier(l.plate).machine?.solved;
    return btn('openmachine:'+l.plate,
      solved?icon('plate')+'Glass plates · '+A.plateCount(s)+'/3':icon('gear')+Glass.plates[l.plate].action,cls);
  }
  let activePlate;
  function machine(plate,action) {
    if(!A.machines[plate]||!available(plate))return;
    activePlate=plate;
    const l=A.machines[plate], key=l.keys[0], r=carrier(plate);
    const state=r.machine??={};
    const atDoor=l===here()&&s.phase==='floor';
    const eligible=l===here()&&!s.records[key]?.fate&&['floor','sold','work'].includes(s.phase);
    if(action&&!state.solved){
      window.MidwayMachines.move(key,state,action);
      if(state.solved){
        if(atDoor&&!r.seen.includes(key))r.seen.push(key);
        s.unread=true;
        if(key==='organ')organTune();else beep('clean');
        draw();
        return plateSlip(plate,true,eligible);
      }
      beep(action==='crank'?'low':'tick');
    }
    if(state.solved)return plateSlip(plate);
    save();
    modal(title('Locker '+l.no+'  ·  '+(eligible?'Working order +$25':'Kit’s workshop'),esc(items[key].name))+
      window.MidwayMachines.render(key,state)+
      btn('close','Set aside','flat'),'craft-sheet',!!action);
  }
  function plateSlip(n,fresh=false,eligible=false) {
    if(!carrier(n)?.machine?.solved)return;
    const page=Glass.plates[n], count=A.plateCount(s), key=A.machines[n].keys[0];
    modal(title((fresh?'Hidden compartment':'Glass collection')+'  ·  '+count+' of 3',page.name)+
      (fresh?'<div class="working-mechanism">'+window.MidwayMachines.render(key,carrier(n).machine)+'</div><p>'+esc(page.find)+'</p>':'')+
      '<div class="plate-frame">'+Glass.picture(n)+'</div><p class="serif">'+esc(page.scene)+'</p>'+
      (eligible?'<p class="badge">'+icon('gear')+' Working mechanism · +$25 to both offers</p>':'')+
      (count===3?btn('lightbox',icon('plate')+(s.show?.lit?' View the whole picture':' Assemble the picture'),'primary wide'):
        btn('journal:plates',icon('journal')+' Find the other plates','outline wide'))+
      btn('close','Back to the sale','flat'),'craft-sheet');
  }
  const screenings={
    private:['At the foot of the bed','Gus lowers the projector until it’s level with the old window ledge. “From a bed,” he says. “This high.” You sit beside him on the floor and send the horses round until the tea goes cold.'],
    benefit:['Admit two','They take the front seats out of the Palace to make room for the beds. Gus works the door with a strip of pink zeroes. For every small hand he punches two stars. “Your grown-up gets in too.”']
  };
  function plateJournal() {
    const count=A.plateCount(s);
    const whole=count===3;
    const plates=A.machines.map((lot,n)=>{
      const state=carrier(n)?.machine, page=Glass.plates[n];
      const found=state?.solved, open=available(n);
      const hint=found?'View glass strip':!open?page.clue:lot===here()&&s.phase==='floor'?page.action:'Visit Kit’s workshop';
      return btn('openmachine:'+n,`<span class="thumb">${open?art(lot.keys[0]):'<span class="missing">'+pad(n+1)+'</span>'}</span>
        <span>${found?page.name:lot.row}<small>Locker ${lot.no} · ${hint}</small></span>${open?icon(found?'check':'right'):''}`,'option',open?'':'disabled');
    }).join('');
    const lead=whole?'The three strips fit the same brass frame. Kit found a lamp for it in the projection booth.':
      'Three fairground machines have the same crooked star on their catches. Get them moving to recover the lost glass collection.';
    return `<h3>The last round · ${count} / 3</h3><p>${lead}</p>
      ${whole?btn('lightbox',icon('plate')+(s.show?.lit?' View the picture':' Assemble the picture'),'primary wide'):''}
      ${plates}
      ${whole?'':'<p class="fine">You can try a machine before you bid. After a door closes, Kit can bring it to the workshop, even if a rival bought it. Come back here to finish.</p>'}`;
  }
  function lightbox(action) {
    if(A.plateCount(s)!==3)return;
    const show=s.show??={order:[1,2,0]};
    const aligned=()=>show.order.every((v,i)=>v===i);
    if(!show.lit&&['0','1','2'].includes(action)){
      const n=Number(action), i=show.picked;
      if(i==null)show.picked=n;
      else{
        [show.order[n],show.order[i]]=[show.order[i],show.order[n]];
        delete show.picked;
      }
      beep(aligned()?'clean':'tick');
    }
    if(action==='lamp'&&aligned()&&!show.lit){
      show.lit=true;organTune(true);
    }
    save();
    if(show.lit){
      const ending=screenings[show.choice];
      const privateNote=A.last(s)&&s.phase!=='floor'?'One seat beside yours in the empty cinema.':'Gus won’t counter you again this sale.';
      const benefitNote=s.phase==='ending'?'A free matinee for the ward.':'The Palace pays you a $120 projection fee.';
      const choices=ending?`<blockquote><strong>${ending[0]}</strong><p>${ending[1]}</p></blockquote>
        ${show.fee?line('Projection fee','+'+money(show.fee)):''}
        ${btn('close','Back to the sale','primary wide')}`:
        `<p>Gus asks to see it again. Where will you put the screen?</p>
        ${btn('dedicate:private','<span>A private showing for Gus<small>'+privateNote+'</small></span>'+icon('heart'),'option')}
        ${btn('dedicate:benefit','<span>Invite the children of Ward Four<small>'+benefitNote+'</small></span>'+icon('plate'),'option')}`;
      modal(`${title('The lost collection  ·  12 December','Five past six')}
        <div class="plate-frame illuminated">${Glass.picture()}</div>
        <p>Visiting ended at six. Len Pike never made it into the visitors’ book.</p>
        <p class="serif">Five minutes later, there he is, carrying the white horse past his son’s window. Two men from the ferry follow him. Their footprints go all the way round the ward.</p>
        <div class="witness"><span class="portrait">${portrait('gus')}</span><p>“I kept asking for one more turn,” Gus says. “I made him go round eleven times. I didn’t know it was him.”</p></div>
        ${choices}`,'craft-sheet');
      return;
    }
    const bands=show.order.map((n,i)=>btn('lightbox:'+i,Glass.picture(n),
      'glass-strip',`aria-pressed="${show.picked===i}" aria-label="Strip ${i+1}. ${Glass.plates[n].alt}"`)).join('');
    const hint=aligned()?'Both seams match. Switch on the lamp.':
      show.picked!=null?'Strip '+(show.picked+1)+' selected. Choose another strip to swap them.':'Select two strips to swap them. Put the sky above the horses and their shadows below.';
    modal(`${title('Kit’s projection booth','The last round')}
      <p role="status">${hint}</p><div class="light-box">${bands}</div>
      ${btn('lightbox:lamp',icon('sparkle')+' Switch on the lamp','primary wide',aligned()?'':'disabled')}
      ${btn('journal:plates','Back to the glass plates','flat')}`,'craft-sheet',!!action);
  }
  function dedicate(choice) {
    A.dedicate(s,choice);
    beep('won');draw();screeningCard(choice,true);
  }
  function screeningCard(choice,now=false) {
    if(!collection.exhibits?.includes(choice))return;
    const [name,copy]=screenings[choice];
    let reward='';
    if(now&&s.show.fee)reward=line('Projection fee','+'+money(s.show.fee),'total');
    if(now&&choice==='private'&&(!A.last(s)||s.phase==='floor')){
      reward='<p class="badge">'+icon('heart')+' Gus won’t counter you again this sale.</p>';
    }
    modal(title(now?'The last round':'From the archive',name)+
      '<div class="plate-frame">'+Glass.picture()+'</div><p class="serif">'+copy+'</p>'+reward+
      btn(now?'close':'journal:archive',now?'Back to the sale':'Back to records','primary wide'),'craft-sheet');
  }
  function lens(key,action) {
    const r=round();
    if(s.phase!=='floor'||!here().keys.includes(key)||!r.seen.includes(key)||(r.eye&&r.eye.key!==key))return;
    r.lensKey=key;
    const views=r.views??={};
    const view=views[key]??={};
    if(action)window.AuctionLoupe.move(key,view,action);
    save();
    const header=title('At the rail  ·  Appraisal',esc(items[key].name));
    const display=window.AuctionLoupe.render(key,view);
    const question=`<p class="fine">One call per locker. Get it right for an appraisal ticket and both offers before you bid.</p>
        <div class="verdict-buttons">${btn('judge:original','Original','primary')}${btn('judge:copy','Reproduction','primary')}</div>`;
    const result=()=>`<div class="finding" role="status">${label(r.eye.right?'Good eye  ·  +1 ticket':'Call missed  ·  No charge')}
        <h3>${items[key].authentic?'Original':'Reproduction'}</h3>
        <p>${esc(items[key].verdict)}</p>
        ${r.eye.right?line('As found',money(A.offer(s,key)))+line('With certificate',money(A.offer(s,key,true))):''}</div>`;
    modal(header+(r.eye?result()+display:display+question)+btn('inspect:'+key,'Back to the find','flat'),'craft-sheet',!!action);
  }
  function judge(guess) {
    const k=round().lensKey;
    const eye=A.judge(s,k,guess==='original');
    if(!eye)return;
    beep(eye.right?'clean':'low');
    draw();lens(k);
  }
  function repair(action) {
    const k=selected(), rec=s.records[k];
    if(s.phase!=='work'||!rec||rec.fate||round().repaired)return;
    const state=rec.repair??={};
    if(action)window.AuctionConservation.move(k,state,action);
    const header=title('Restoration table  ·  '+money(A.repairValue(s,k))+' added on repair',esc(items[k].name));
    if(state.solved){
      A.restore(s,k);
      s.unread=true;
      beep('clean');draw();
      modal(header+window.AuctionConservation.render(k,state,art)+`
        <p class="badge">${icon('sparkle')} Restored · +${money(rec.restored)}</p>
        ${line('New offer',money(A.offer(s,k)),'total')}${btn('close','Back to the workbench','primary wide')}`,'craft-sheet');
      return;
    }
    save();
    modal(header+(window.AuctionConservation.render(k,state,art)||'<p>The conservator has no treatment for this find.</p>')+
      '<p class="fine">One repair per locker. The kit is used only when you finish. You can put this down and come back.</p>'+
      btn('close','Set aside','flat'),'craft-sheet',!!action);
  }
  function inspect(k) {
    if(!here().keys.includes(k)||s.phase!=='floor')return;
    if(!round().seen.includes(k)){
      round().seen.push(k);beep('tick');draw();
    }
    const p=round().prices[k], it=items[k], n=here().keys.indexOf(k), [lo,hi]=A.appraisal(s,k);
    const eye=round().eye;
    const next=here().keys.find(x=>!round().seen.includes(x));
    modal(`<div class="specimen">${art(k)}</div><div class="inspect-info">${title('From the door  ·  '+pad(n+1)+' / 03',esc(it.name))}
      <p class="serif">${esc(it.glimpse)}</p>
      ${line('Condition',['Worn','Good','Excellent'][p.cond])}
      ${line(eye?.key===k&&eye.right?'Known offers':'Likely resale',money(lo)+' – '+money(hi))}
      ${A.winding(s,k)?'<small>Includes $25 for working order.</small>':''}
      ${n===0&&here().plate!=null?machineButton(here(),'outline wide'):''}
      <p class="fine">${eye?.key===k?(it.authentic?'Original':'Reproduction')+' · '+esc(it.verdict):p.suspicious?'The finish looks uneven. There’s a risk of a reproduction.':'The wear looks consistent. Only an expert can be sure.'}</p>
      ${window.AuctionLoupe&&(!eye||eye.key===k)?btn('lens:'+k,icon('search')+(eye?'Review the evidence':'Look through the loupe'),'outline wide'):''}
      ${btn(next?'inspect:'+next:'close',next?'Inspect next '+icon('next'):'Back to bidding','primary wide')}
      ${next?btn('close','Back to bidding','flat'):''}</div>`,'inspect-sheet');
  }
  function rival(n) {
    const id=here().rivals[n], p=people[id], room=A.tell(s,n), memory=round().memories?.[n];
    if(A.steppedBack(s,id)){
      modal(`<div class="portrait large">${portrait(id)}</div>${title('The private showing',p.name)}
        <blockquote>“Keep going. I’m going to sit with this for a bit.”</blockquote>
        <p>His standing bid holds. He won’t counter you for the rest of the sale.</p>${btn('close','Back to the rail','primary wide')}`,'profile');
      return;
    }
    modal(`<div class="portrait large">${portrait(id)}</div>${title(p.trade,p.name)}
      ${memory?'<blockquote>'+esc(memory.words)+'<footer>'+(memory.lot?'Locker '+memory.lot:'Last Saturday')+' · '+(memory.effect?delta(memory.effect)+' to this limit':'Limit unchanged')+'</footer></blockquote>':''}
      <p>${p.bio}</p><blockquote>${p.tells[room]} <strong>${['Plenty left to spend.','Within $80 of the limit.','Within $40 of the limit.','No more bids.'][room]}</strong></blockquote>
      <p>${p.trick}</p>${btn('close','Back to the rail','primary wide')}`,'profile');
  }
  function estimates() {
    const [lo,hi]=A.estimate(s);
    modal(title('Pencil estimate','Locker '+here().no)+here().keys.map(k=>{
      const [a,b]=A.appraisal(s,k), seen=round().seen.includes(k);
      return btn('inspect:'+k,`<span class="thumb">${art(k)}</span><span>${seen?esc(items[k].name):'Inspect find'}<small>${seen?money(a)+' – '+money(b):'Value uncertain'}</small></span>${icon('right')}`,'option');
    }).join('')+line('Resale range',money(lo)+' – '+money(hi),'total')+'<p class="fine">This rough range includes all three objects. Tests, copies and market offers can change the final price.</p>');
  }
  function history() {
    const r=round();
    modal(title('Locker '+here().no,'Bid sheet')+line(people[here().rivals[r.opener||0]].short+' opened',money(here().asks[0]))+
      r.bids.map(([name,price])=>line(name,money(price))).join('')+btn('close','Back to bidding','primary wide'));
  }
  function raisePicker() {
    const r=round();
    modal(title('Your paddle','Choose a raise')+
      btn('raise:20',`<span>Steady · ${money(r.bid+20)}<small>Raise by $20. Keep the price down.</small></span>${icon(step===20?'check':'right')}`,'option')+
      btn('raise:60',`<span>Jump · ${money(r.bid+60)}<small>${r.jump?'Already used this round.':'Raise by $60 once per lot. Change rival limits.'}</small></span>${icon(step===60?'check':'right')}`,'option',r.jump||r.bid+60>s.cash?'disabled':'')+
      '<p class="fine">'+here().rivals.map(id=>people[id].short+' '+(A.steppedBack(s,id)?'sits out':delta(-people[id].jump))).join('  ·  ')+'. Changes apply to active bidders only. Choose a raise, then place your bid.</p>');
  }
  function passMenu() {
    modal(title('Leave the bidding','Pass on locker '+here().no+'?')+`<p>${people[here().rivals[round().leader]].short} will take it. There’s time for one job before the door shuts.</p>
      ${btn('carry','<span>Carry boxes · +$40<small>Earn cash before the door shuts.</small></span>'+icon('cash'),'option')}
      ${btn('trace','<span>Copy one mark<small>Save a piece of the owner’s story.</small></span>'+icon('journal'),'option')}
      ${btn('close','Stay in the auction','flat')}`);
  }
  function traceMenu() {
    modal(title('One page for the journal','Copy a mark')+'<p>Pick one object. Its story and connections will stay with you after the locker changes hands.</p>'+
      here().keys.map(k=>btn('copy:'+k,`<span class="thumb">${art(k)}</span><span>${esc(items[k].name)}</span>${icon('right')}`,'option')).join('')+btn('pass','Go back','flat'));
  }
  function grime() {
    return `<svg class="grime" viewBox="0 0 240 200" aria-hidden="true"><defs><mask id="wipe"><rect width="240" height="200" fill="white"/><path id="rub" d="" fill="none" stroke="black" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><g mask="url(#wipe)">${Array.from({length:138},(_,i)=>`<circle cx="${26+(i*137)%187}" cy="${32+(i*i*31+17*i)%138}" r="${(i%8)+1}" fill="${i%3?'#dba96f':'#3f2a1c'}" opacity="${.1+(i%6)*.06}"/>`).join('')}</g></svg>`;
  }
  function work() {
    const k=selected(), r=s.records[k], it=items[k], l=here();
    const remaining=l.keys.filter(key=>!s.records[key]?.fate).length;
    const tabs=l.keys.map((id,i)=>{
      const done=s.records[id]?.fate;
      const gain=!done&&!round().repaired?money(A.repairValue(s,id)):'';
      const mark=done?'<i>'+icon('check')+'</i>':gain?'<span class="repair-value">+'+gain+'</span>':'';
      const hint=gain?', repair adds '+gain:'';
      return btn('select:'+i,art(id)+mark,i===s.selected?'selected':'',`aria-label="Examine ${esc(items[id].name)}${hint}" aria-pressed="${i===s.selected}"`);
    }).join('');
    const bench=`<section class="bench"><div class="bench-mat"><div class="bench-cap">${icon('sparkle')} Restoration table</div>
      <div class="work-art ${r?'clean':'dusty'}" id="object">${art(k)}${r?'':grime()}</div>
      ${r?'<span class="restored">'+icon('check')+(r.restored?' Restored · +'+money(r.restored):' Cleaned')+'</span>':'<div class="scrub-help">Rub the object to clean it<div class="meter"><i></i></div></div>'}
      </div><div class="tabs">${tabs}</div>${l.plate!=null&&s.selected===0?machineButton(l,'switch'):''}</section>`;
    let body=title('Locker '+l.no+'  ·  Find '+pad(s.selected+1)+' / 03',esc(it.name));
    if(!r) {
      body+=`<p class="serif">${esc(it.glimpse)}</p><p>Work the dust loose to uncover the owner’s mark. You can also use the brush below.</p>
        <div class="to-end">${line('Appraisal tickets',s.vouchers)}${btn('clean',icon('brush')+'Clean object','primary wide')}</div>`;
    } else if(r.fate) {
      body+=r.fate==='home'?`<p class="badge">${icon('heart')} Returned to ${esc(it.heir)}</p><blockquote class="letter">“${esc(it.letter)}”<footer>— ${esc(it.heir)}</footer></blockquote>
        <p class="fine">${A.returns(s)%2===0?'Two returns earned a free appraisal.':'One more return earns a free appraisal.'}</p>`:
        `<p class="badge">${icon('tag')} Sold for ${money(r.price)}</p><p class="serif">${esc(it.history)}</p>`;
      body+=`<div class="to-end">${btn('entry:'+k,'Read journal entry '+icon('journal'),'flat')}${btn('another',(remaining?'Next find':'Settle locker')+icon('next'),'primary wide')}</div>`;
    } else {
      const connected=A.links(s).filter(a=>a.pair.includes(k));
      body+=`<blockquote>${esc(it.mark)}</blockquote>${btn('entry:'+k,connected.length?icon('link')+' '+connected.length+' linked '+(connected.length===1?'story':'stories'):icon('journal')+' Read object history','inline')}
       ${!round().repaired?btn('repair',icon('brush')+(r.repair?'Resume repair':'Restore')+' · +'+money(A.repairValue(s,k)),'outline wide')+'<small class="kit">One kit. Compare the repair values on the bench.</small>':''}
       ${r.restored?'<p class="fine">'+esc(r.repair.summary||'Repair complete.')+' Your offer includes '+money(r.restored)+' for restoration.</p>':''}
       ${round().eye?.key===k&&!r.tested?'<p class="fine">Loupe finding · '+(it.authentic?'An original':'A reproduction')+'. A certificate changes the offer.</p>':''}
       ${r.tested?`<div class="verdict"><b>${it.authentic?'Authentic':'Reproduction'}</b><p>${esc(it.verdict)}</p></div>`:
       `<div class="test">${btn('test',icon('search')+'Authenticate · '+(s.vouchers?'Free': '$20'),'outline wide',s.vouchers||s.cash>=20?'':'disabled')}<small>${s.vouchers?s.vouchers+' free appraisal'+(s.vouchers===1?'':'s')+' left. ':''}Fakes can lose value after a test.</small></div>`}
       <div class="to-end">${btn('sell',icon('tag')+' Sell '+(r.tested?'':'as is ')+'· '+money(A.offer(s,k)),'primary wide')}
       ${btn('return',icon('heart')+' Return to '+esc(it.heir),'flat')}</div>`;
    }
    return bench+'<aside class="paper work-info">'+body+'</aside>';
  }
  let drag=null;
  root.addEventListener('pointerdown',e=>{
    const obj=e.target.closest('.dusty');
    if(!obj||e.button!==0)return;
    const box=obj.getBoundingClientRect();
    obj.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,box};
    const x=(e.clientX-box.left)*240/box.width,y=(e.clientY-box.top)*200/box.height;
    const path=$('#rub');
    path.setAttribute('d',path.getAttribute('d')+' M'+x+' '+y+'l.1 .1');
    rub(obj,.12);
  });
  root.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {box,x,y}=drag, obj=$('.dusty');
    if(!obj)return;
    const a=(e.clientX-box.left)*240/box.width,b=(e.clientY-box.top)*200/box.height;
    if(a<0||b<0||a>240||b>200)return;
    const d=Math.hypot(e.clientX-x,e.clientY-y);
    if(d<2)return;
    const path=$('#rub');
    path.setAttribute('d',path.getAttribute('d')+' L'+Math.round(a)+' '+Math.round(b));
    drag.x=e.clientX;drag.y=e.clientY;
    rub(obj,d/box.width*.7);
  });
  ['lostpointercapture','pointerup','pointercancel'].forEach(name=>root.addEventListener(name,()=>{drag=null;}));
  function rub(obj,amount) {
    const progress=Number(obj.dataset.progress||0)+amount;
    obj.dataset.progress=progress;
    obj.style.setProperty('--clean',Math.min(1,progress));
    $('.meter i').style.width=Math.min(100,progress*100)+'%';
    if(progress>=1){drag=null;clean();}
  }
  function clean() {
    if(s.phase!=='work'||s.records[selected()])return;
    const k=selected(), found=A.record(s,k);
    s.unread=true;
    beep('clean');draw();
    if(found)notify('Connected '+found+(found===1?' story':' stories')+' · +$'+found*20);
    else if(story.mystery.clues.includes(k))notify('Mystery clue filed · '+A.clues(s).length+' of 4');
    else notify('Owner history added to the journal');
  }
  function receipt() {
    const l=here(),r=round(),won=r.result==='won';
    const fees=l.keys.reduce((sum,k)=>sum+(s.records[k]?.cost||0),0);
    const list=l.keys.map(k=>{
      const rec=s.records[k];
      return rec?btn('entry:'+k,`<span class="thumb">${art(k)}</span><span>${esc(items[k].name)}<small>${rec.fate==='copy'?'Mark copied':rec.fate==='home'?'Returned to '+esc(items[k].heir):'Sold · '+money(rec.price)}</small></span>${icon('right')}`,'option'):'';
    }).join('');
    const next=A.last(s)?'Close the auction':A.intermission(s)?'Take a break':'Next locker';
    const archive=A.plateCount(s)===3&&!s.show?.choice?
      btn('lightbox',icon('plate')+' View the lost collection','outline wide'):
      l.plate!=null&&!r.machine?.solved?machineButton(l,'outline wide'):'';
    const detail=s.phase==='sold'?`<div class="ink-stamp">Sold</div>${title('Your winning bid · '+money(r.bid),'Locker '+l.no+' is yours')}
        <div class="triptych">${l.keys.map(k=>'<div>'+art(k)+'</div>').join('')}</div>
        <p>Three finds are ready for the brush. Clean them, uncover their stories and decide where each one goes.</p>
        ${r.paid!==r.bid?line('After your discount',money(r.paid)):''}
        ${btn('work','To the workbench '+icon('next'),'primary wide')}`:
      `${title('Locker '+l.no+'  ·  Sale docket',won?'Accounts settled':people[l.rivals[r.leader]].short+' takes the lot')}
       ${won?line('Locker purchase','−'+money(r.paid)):r.copy?'<p>You leave with one story in your pocket.</p>':'<p>The last crate takes two of you. The buyer presses two twenties into your palm.</p>'}
       ${list}${r.fee?line('Porter’s fee','+$40'):''}
       ${won?line('Object sales',money(r.sales)):''}
       ${fees?line('Certificate fees','−'+money(fees)):''}
       ${r.linksPaid?line('Connected marks','+'+money(r.linksPaid)):''}
       ${r.projection?line('Projection fee','+'+money(r.projection)):''}
       ${r.eye?line('Loupe call',r.eye.right?'Correct · +1 ticket':'Missed'):''}
       ${r.repaired?line('Restored',esc(items[r.repaired].name)):''}
       ${r.machine?.solved?line('Glass plates',A.plateCount(s)+' of 3'):''}
       ${line('Cash on hand',money(s.cash),'total')}
       ${archive}
       ${btn('advance',next+' '+icon('next'),'primary wide')}`;
    return card(detail);
  }
  function card(html,cls='') {
    return `<section class="story-stage"><div class="backdrop">${roomArt()}</div><article class="paper card ${cls}">${html}</article></section>`;
  }
  function eventCard() {
    const first=s.event===1;
    const opts=first?[
      ['Carry the piano','+$60 now, paid in notes.'],
      ['Sort the appraiser’s slides','Two free appraisal tickets.'],
      ['Help the auctioneer','A $90 discount on your next win. You still need enough cash to place the bid.']
    ]:[
      ['Take the window display','Add $25 to each authenticated original you sell in the remaining lots.'],
      ['Count the till','Take $75 now.'],
      ['Search the contact sheets','Recover a missing case clue from an earlier lot.']
    ];
    return card(`${title(first?'11:00 AM · The tea cart':'2:00 PM · The arcade',first?'A spare pair of hands':'A favour at the print shop')}
      <p class="serif">${first?'Three people have work for you before the next sale. The piano is on the third floor. Nobody mentions this until you ask.':'The photographer is pulling down the blinds. He owes you for a week of deliveries. There are ten minutes before the doors go back up.'}</p>
      ${opts.map(([name,desc],i)=>btn('favor:'+i,'<span>'+name+'<small>'+desc+'</small></span>'+icon('right'),'option',!first&&i===2&&!missingClue()?'disabled':'')).join('')}`);
  }
  function missingClue(){
    return story.mystery.clues.find(k=>!s.records[k]&&s.order.slice(0,s.day+1).some(n=>lots[n].keys.includes(k)));
  }
  function favor(n) {
    if(s.phase!=='event')return;
    let message;
    if(s.event===1) {
      if(n===0){s.cash+=60;message='Piano delivered · +$60';}
      if(n===1){s.vouchers+=2;message='Two appraisal tickets added';}
      if(n===2){s.deduction=90;message='Next locker discounted by $90';}
    } else {
      if(n===0){s.bonus=25;message='Originals now sell for $25 more after a test';}
      if(n===1){s.cash+=75;message='Till balanced · +$75';}
      if(n===2){
        const k=missingClue();
        if(!k)return;
        A.record(s,k,true);s.records[k].lot=lots.findIndex(l=>l.keys.includes(k));
        s.unread=true;message='Recovered the mark on '+items[k].name;
      }
    }
    A.advance(s);draw();notify(message);beep('sale');
  }
  function ending() {
    const m=story.mystery;
    if(s.phase==='decision')return card(`${title('The four marks · Case solved',esc(m.title))}
      <p class="serif">${esc(m.reveal)}</p>
      <p>One carbon copy, two envelopes. Which address do you write?</p>
      ${btn('finish:home','<span>Send it to the families<small>Let the people in the photographs decide.</small></span>'+icon('letter'),'option')}
      ${btn('finish:sale','<span>Sell the exclusive · +$250<small>Give the Sunday paper the whole file.</small></span>'+icon('cash'),'option')}`);
    const [name,copy]=A.endings[s.outcome];
    const ending=s.outcome==='sale'?m.sellEnding:s.outcome==='home'?m.returnEnding:copy;
    const screening=screenings[s.show?.choice];
    return card(`${title('Port Alder  ·  After the sale',name)}<p class="serif">${esc(ending)}</p>
      ${screening?'<h3>'+screening[0]+'</h3><div class="plate-frame">'+Glass.picture()+'</div><p>'+screening[1]+'</p>':''}
      <div class="results">${s.terms==='regular'?'':line(A.contracts[s.terms].name,A.achieved(s)?'Completed':'Missed')}
      ${line('Final cash',money(s.cash)+' ('+delta(s.cash-A.contracts[s.terms].funds)+')')}
      ${line('Lockers won',s.rounds.filter(r=>r.result==='won').length+' of '+s.order.length)}
      ${A.midway(s)?line('Lost plates',A.plateCount(s)+' of 3'):''}
      ${line('Repairs',A.repaired(s))}${s.rounds.some(r=>r.eye)?line('Loupe calls',A.eyeScore(s)+' of '+s.rounds.filter(r=>r.eye).length+' correct'):''}
      ${line('Objects returned',A.returns(s))}${line('Mystery clues',A.clues(s).length+' of 4')}
      ${line('Endings discovered',collection.endings.length+' of '+Object.keys(A.endings).length)}</div>
      ${A.midway(s)&&!screening?btn('journal:plates',icon('plate')+' Finish the lost collection','outline wide'):''}
      ${btn('new','Play another sale '+icon('next'),'primary wide')}${btn('arcade',icon('anchor')+' Explore Port Alder','outline wide')}${btn('journal',icon('journal')+' Open the journal','flat')}`,'epilogue');
  }
  function journal(tab=A.midway(s)?'plates':'case') {
    s.unread=false;save();
    const m=story.mystery, found=A.clues(s), linked=A.links(s);
    let content='';
    if(tab==='plates'&&A.midway(s)){
      content=plateJournal();
    } else if(tab==='case'){
      const clues=m.clues.map((k,i)=>{
        const l=lots.find(a=>a.keys.includes(k)), got=s.records[k];
        const tag=['A photograph','A book of accounts','A familiar voice','An empty setting'][i];
        const past=s.rounds[lots.indexOf(l)].result==='passed';
        return btn('entry:'+k,`<span class="thumb">${got?art(k):'<span class="missing">'+pad(i+1)+'</span>'}</span><span>${got?esc(items[k].name):tag}<small>Locker ${l.no} · ${got?'Mark recorded':past?'Left behind':'Look for this clue'}</small></span>${got?icon('check'):''}`,'option',got?'':'disabled');
      }).join('');
      content=`<h3>${esc(m.title)}</h3><p>Four marks lead back to a winter radio broadcast. Clean a find or copy its mark when you pass. Collect all four in one sale to decide how the story ends.</p>
        ${clues}${found.length===4?'<blockquote>'+esc(m.reveal)+'</blockquote>':''}
        <h3>Connections · ${linked.length} / ${story.links.filter(link=>link.pair.every(k=>s.order.some(i=>lots[i].keys.includes(k)))).length}</h3>
        <p class="fine">The archive pays $20 for each pair of related marks.</p>
        ${linked.map(linkCard).join('')||'<p class="empty">The first two related objects will open a story here.</p>'}`;
    } else if(tab==='objects'){
      content='<p>Every mark you’ve copied or cleaned this sale stays here, even after the object is gone.</p>'+
        s.order.map(i=>lots[i]).map(l=>`<div class="section-title">Locker ${l.no} · ${l.row}</div><div class="object-grid">${l.keys.map(k=>{
          const rec=s.records[k];
          return btn('entry:'+k,`<span>${rec?art(k):icon('search')}</span><small>${rec?esc(items[k].name):'Unknown'}</small>`,'object-tile',rec?'':'disabled');
        }).join('')}</div>`).join('');
    } else {
      content=`<h3>${A.contracts[s.terms].name}</h3>
        ${line('Cash on hand',money(s.cash)+(s.terms==='lean'?' / $500':''))}
        ${line('Returned finds',A.returns(s)+(s.terms==='trust'?' / 6':''))}
        ${line('Mystery marks',found.length+' / 4')}${line('Appraisal tickets',s.vouchers)}
        ${line('Successful loupe calls',A.eyeScore(s))}${line('Restorations',A.repaired(s))}
        ${A.midway(s)?line('Lost glass plates',A.plateCount(s)+' / 3'):''}
        <h3>Across all sales</h3>${line('Sales completed',collection.played)}${line('Best closing balance',collection.played?money(collection.best):'—')}
        ${line('Challenges completed',(collection.contracts||[]).length+' / 2')}
        ${line('Glass screenings',(collection.exhibits||[]).length+' / '+Object.keys(screenings).length)}
        ${Object.entries(screenings).filter(([id])=>collection.exhibits?.includes(id)).map(([id,[name]])=>btn('screening:'+id,icon('plate')+'<span>'+name+'</span>'+icon('right'),'option')).join('')}
        ${line('Finds recorded',collection.items.length+' / '+A.keys.length)}${line('Connections made',collection.connections.length+' / '+story.links.length)}
        <h3>Endings</h3>${Object.entries(A.endings).map(([id,[name]],i)=>line('No. '+pad(i+1),collection.endings.includes(id)?name:'—')).join('')}
        <p class="fine">Finish with a fortune, a family of grateful owners, an expert’s eye or a very different balance sheet. The four marks open two more paths.</p>`;
    }
    const tabs=[['case',A.midway(s)?'Radio':'Mystery'],['objects','Finds'],['archive','Records']];
    if(A.midway(s))tabs.unshift(['plates','Glass']);
    modal(`${title('Port Alder  ·  Lot '+pad(s.day+1),'Field journal')}
      <div class="journal-tabs">${tabs.map(([key,t])=>btn('journal:'+key,t,key===tab?'active':'',`aria-pressed="${key===tab}"`)).join('')}</div>${content}`,'journal-sheet');
    const light=$('.journal i');if(light)light.remove();
  }
  function linkCard(l) {
    return `<div class="link-card"><div class="pair">${l.pair.map(k=>'<div>'+art(k)+'</div>').join(icon('link'))}</div><h4>${esc(l.title)}</h4><p>${esc(l.text)}</p></div>`;
  }
  function entry(k) {
    const it=items[k], rec=s.records[k];if(!it||!rec)return;
    const desc={copy:'Copied mark',home:'Returned to '+it.heir,sold:'Sold for '+money(rec.price)};
    modal(`<div class="specimen entry-art">${art(k)}</div>${title('Locker '+lots[rec.lot].no+'  ·  '+esc(desc[rec.fate]||'At the bench'),esc(it.name))}
      <blockquote>${esc(it.mark)}</blockquote><p class="serif">${esc(it.history)}</p>
      ${rec.tested?'<h4>'+(it.authentic?'Authentic':'Reproduction')+'</h4><p>'+esc(it.verdict)+'</p>':''}
      ${rec.restored?'<h4>Restored · +'+money(rec.restored)+'</h4><p>'+esc(rec.repair.summary||'Repaired at the workbench.')+'</p>':''}
      ${rec.fate==='home'?'<blockquote>“'+esc(it.letter)+'”<footer>— '+esc(it.heir)+'</footer></blockquote>':''}
      ${A.links(s).filter(a=>a.pair.includes(k)).map(linkCard).join('')}
      ${btn('journal:objects',icon('journal')+' All finds','outline wide')}${btn('close','Back to the sale','flat')}`);
  }
  function help() {
    modal(`${title('Port Alder Storage Co.','How to play')}
      <p class="serif">${A.midway(s)?'Nine':'Six'} lockers and one Saturday to make a living. Four objects hide a story the town forgot.</p>
      <blockquote><b>${A.contracts[s.terms].name}</b> · ${A.contracts[s.terms].detail}</blockquote>
      ${A.midway(s)?'<h4>The lost collection</h4><p>Try the three fairground machines before bidding. A working mechanism adds $25 to that find. Open Glass in the journal to revisit any you missed or assemble the picture.</p>':'<p>This saved Saturday has its original six lockers. Start another sale to see the three fairground lockers.</p>'}
      <h4>Read the room</h4><p>Inspect the three finds to refine the estimate. Use the loupe and call one object per locker. A correct call earns one ticket and shows both offers. Tap a rival to see how they remember you. A jump changes their limits once. If nobody counters, the locker is yours.</p>
      <h4>Choose what survives</h4><p>Clean a find to file its story. Each locker has one repair kit. A certificate costs one ticket or $20 and can expose a fake. Sell at the quoted price or give the object back. Two returns earn a ticket.</p>
      <h4>Follow the marks</h4><p>Check the journal for leads. Passing lets you copy one mark or earn $40. Each connected pair earns $20. Your choices and closing balance shape eight endings.</p>
      <p class="fine">Use 1–3 for objects, B to bid, P to pass, J for the journal, ? for help and Escape to close. There’s no timer.</p>
      <div class="section-title">Save &amp; settings</div><p class="fine">${canSave?'Progress saves automatically in this browser on this device.':'Browser storage is unavailable. Progress lasts until you close this page.'} Sound starts off.</p>
      ${btn('restart','Start another sale','outline wide')}${btn('reset','Erase all progress','flat danger')}
      ${btn('arcade',icon('anchor')+' Explore Port Alder','outline wide')}
      ${btn('close','Return to game','primary wide')}`);
  }
  function arcade() {
    modal(title('Games on the quay','Explore Port Alder')+
      '<p>Independent games from the port. '+(canSave?'Your auction is saved.':'Save storage is unavailable. Opening a game will leave this auction.')+'</p>'+
      window.portAlderArcade.map(([slug,key,name,text])=>
        `<a class="option excursion" href="extras/${slug}/index.html"><span class="thumb">${art(key)}</span><span>${esc(name)}<small>${esc(text)}</small></span>${icon('right')}</a>`
      ).join('')+btn('close','Back to the auction','flat'),'journal-sheet');
  }
  function confirmReset(all) {
    modal(title('Current sale',all?'Erase all progress?':'Start over?')+'<p>'+(all?'Your current sale, discovered endings and lifetime records will all be cleared.':'This replaces the current sale. All lifetime records and discovered endings stay in your journal.')+'</p>'+
      btn(all?'erase':'new',all?'Erase and restart':'Start a new sale','primary wide')+btn('close','Cancel','flat'));
  }
  function chooseSale() {
    modal(title('New sale','Choose your brief')+
      Object.entries(A.contracts).map(([id,c])=>btn('begin:'+id,
        '<span>'+c.name+'<small>'+c.detail+'</small></span>'+icon(collection.contracts?.includes(id)?'check':'right'),'option')).join('')+
      btn('close','Cancel','flat'));
  }
  function returnPrompt() {
    const k=selected();
    modal(title('A letter home','Return this find?')+`<p>Send ${esc(items[k].name)} to ${esc(items[k].heir)} without payment. The offer of ${money(A.offer(s,k))} will lapse. Your journal keeps its story.</p>
      ${btn('send',icon('heart')+' Return it','primary wide')}${btn('close','Keep considering','flat')}`);
  }
  let previous='';
  function draw() {
    save();
    const changed=previous!==s.phase;
    previous=s.phase;
    const focus=document.activeElement?.dataset?.do;
    const template={
      floor:()=>scene()+docket(), sold:receipt, work, receipt, event:eventCard, decision:ending, ending
    };
    root.innerHTML=header()+'<main class="'+s.phase+'">'+template[s.phase]()+'</main>';
    if(changed)window.scrollTo(0,0);
    if(!changed&&focus)root.querySelector('[data-do="'+focus+'"]')?.focus({preventScroll:true});
  }
  function act(value) {
    const [cmd,arg]=value.split(':');
    switch(cmd) {
      case 'audio':
        try {
          if(!context)context=new (window.AudioContext||window.webkitAudioContext)();
          volume=!volume;
          if(volume)beep('clean');else context.suspend().catch(()=>{});
          draw();notify(volume?'Sound on':'Sound off');
        } catch {notify('Sound is unavailable in this browser');}
        return;
      case 'close':close();return;
      case 'help':help();return;
      case 'arcade':arcade();return;
      case 'journal':journal(arg);return;
      case 'entry':entry(arg);return;
      case 'inspect':inspect(arg);return;
      case 'lens':lens(arg);return;
      case 'loupe':lens(round().lensKey,arg);return;
      case 'judge':judge(arg);return;
      case 'repair':repair(arg);return;
      case 'openmachine':machine(Number(arg));return;
      case 'machine':machine(activePlate,arg);return;
      case 'lightbox':lightbox(arg);return;
      case 'dedicate':dedicate(arg);return;
      case 'screening':screeningCard(arg);return;
      case 'rival':rival(Number(arg));return;
      case 'estimate':estimates();return;
      case 'history':history();return;
      case 'step':raisePicker();return;
      case 'raise':step=Number(arg);close();draw();return;
      case 'pass':passMenu();return;
      case 'trace':traceMenu();return;
      case 'copy':
      case 'carry':
        close();A.pass(s,arg);if(arg)s.unread=true;
        step=20;beep(arg?'letter':'sale');break;
      case 'bid':
        if(s.phase!=='floor'||round().bid+step>s.cash)return;
        A.bid(s,step);step=20;
        if(s.phase==='floor'){
          beep('bid');notify(people[here().rivals[round().leader]].short+' counters at '+money(round().bid));
        }else beep('won');
        break;
      case 'work':s.phase='work';break;
      case 'select':s.selected=Number(arg);beep('tick');break;
      case 'clean':clean();return;
      case 'test':A.authenticate(s,selected());beep(items[selected()].authentic?'clean':'low');break;
      case 'sell':A.resolve(s,selected(),'sold');beep('sale');break;
      case 'return':returnPrompt();return;
      case 'send':close();A.resolve(s,selected(),'home');beep('letter');break;
      case 'another':A.nextFind(s);break;
      case 'advance':step=20;A.advance(s);beep(s.phase==='ending'?'won':'tick');break;
      case 'favor':favor(Number(arg));return;
      case 'finish':A.finish(s,arg);beep('won');break;
      case 'restart':confirmReset(false);return;
      case 'reset':confirmReset(true);return;
      case 'new':chooseSale();return;
      case 'erase':
        collection={endings:[], items:[], connections:[], best:0, played:0};
        // Fall through and start with a clean ledger.
      case 'begin':
        close();s=A.fresh(arg,collection.previous);step=20;beep('tick');break;
      default:return;
    }
    draw();
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-do]');
    if(button&&!button.disabled)act(button.dataset.do);
    else if(e.target===sheet){
      const b=sheet.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.repeat||sheet.open)return;
    const key=e.key.toLowerCase();
    if(key==='?')help();
    if(key==='j')journal();
    if(s.phase==='floor'){
      if(key==='b')act('bid');
      if(key==='p')passMenu();
      if(['1','2','3'].includes(key))inspect(here().keys[Number(key)-1]);
    } else if(s.phase==='work'&&['1','2','3'].includes(key))act('select:'+(Number(key)-1));
  });
  draw();
})();
