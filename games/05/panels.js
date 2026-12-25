/* Native, focus-contained dialogs. The clock stops whenever a panel opens. */
(function(root){
  'use strict';
  root.createPanels=function(a){
    const {U,S,$,Store,action:btn,fmt,pad,units,escape}=a;
    const dialog=$('dialog'), content=$('dialog-content');
    let active='', dismissFromBackdrop=false, candidate=null, focal=0, flightEvent=null;
    const foot=inner=>'<footer class="modal-foot">'+inner+'</footer>';
    const historyNames={...S.names,quiet:'Carrier ends'};
    const lens=()=>a.view.received?'Received light':'Actual events';
    const signalName=state=>Atlas.statusNames[state];
    function close(){
      dialog.close();content.replaceChildren();active='';
    }
    function modal(key,eyebrow,title,html,size=''){
      a.pause();active=key;
      dialog.className=size;dialog.dataset.screen=key;
      content.innerHTML=`<div class="modal-head"><div class="kicker accent">${eyebrow}</div>
        ${btn('close',icon('close'),'icon-button','','aria-label="Close dialog" title="Close (Esc)"')}</div>
        <div class="modal-body"><h2 id="modal-title" tabindex="-1">${title}</h2>${html}</div>`;
      if(!dialog.open)dialog.showModal();
      dialog.scrollTop=0;content.scrollTop=0;
      $('modal-title').focus({preventScroll:true});
    }
    const panels={open,close,modal,foot};
    const book=createCasebook(a,panels);
    const lab=root.createLab?createLab(a,panels):{handlers:{}};
    const glimpse=Perception.create(a,panels);
    panels.fork=(original,b)=>lab.fork(original,b);
    dialog.addEventListener('pointerdown',e=>{dismissFromBackdrop=e.target===dialog;});
    dialog.addEventListener('click',e=>{if(e.target===dialog&&dismissFromBackdrop)close();});
    dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
    function search(){
      modal('search',icon('search')+' Star catalog','Find a system',`
        <div class="search-bar">
          <input type="search" id="query" placeholder="Name, number or civilization" aria-label="Search star catalog" autocomplete="off">
          <select id="search-group" aria-label="Filter systems by status">
            <option value="all">All systems</option>${a.data.mode==='contact'?'<option value="relays">Contact relays</option><option value="couriers">Archive destinations</option>':''}<option value="pinned">Pinned (${a.view.pins.length})</option>${a.isCase()?'<option value="trace">Trace sites</option>':''}
            <option value="active">Broadcasting</option><option value="heard">Contact</option><option value="reply">Sent a reply</option><option value="launch">Sent an ark</option><option value="outpost">Outposts</option><option value="ruins">Ruins</option>
            <option value="quiet">Silent</option><option value="life">Biospheres</option><option value="minds">Toolmaking</option><option value="barren">Barren</option><option value="unformed">No light</option>
          </select>
        </div>
        <div id="match-count" class="fine" role="status"></div><div class="results list" id="matches"></div>`);
      $('query').oninput=matches;$('search-group').onchange=matches;
      $('query').focus();matches();
    }
    function matches(){
      const q=$('query').value.toLowerCase().trim(), group=$('search-group').value;
      let html='',n=0;
      const journeys=group==='couriers'?Couriers.observe(a.model,a.view):[];
      for(const s of a.model.stars) {
        const state=a.stage(s), known=a.traces.includes(s.id);
        const t=a.view.now-(a.view.received?s.delay:0);
        const civ=t>=s.start-s.industrial?s.civ:'';
        if(group!=='all' && !(group===state||group==='couriers'&&journeys.some(c=>c.target.id===s.id)||group==='relays'&&Chorus.keyAt(s.id)||group==='pinned'&&a.view.pins.includes(s.id)||group==='trace'&&known||group==='heard'&&s.contact&&s.contact.at<=t||group==='reply'&&s.reply<=t||group==='launch'&&s.ship?.at<=t))continue;
        if(q&&!(s.name+' '+civ+' '+pad(s.id+1,3)).toLowerCase().includes(q))continue;
        n++;
        const what=group==='couriers'?'Archive':group==='relays'?'Relay':known&&!a.view.read.includes(s.id)?'Trace found':signalName(state);
        html+=btn('pick',`<span class="mono dim">${pad(s.id+1,3)}</span>
          <span class="list-copy"><strong>${s.name}</strong><small>${civ||fmt(s.delay)+' ly'}</small></span>
          <span class="row-hint ${state==='active'?'accent':what==='Trace found'?'amber':''}">${what}</span>${icon('right')}`,'list-row',s.id);
      }
      $('matches').innerHTML=html||'<p class="empty">No matches at this date. Try another name or filter.</p>';
      $('matches').scrollTop=0;
      $('match-count').textContent=n+' of '+U.COUNT+' systems · '+lens()+' · '+units(a.view.now);
    }
    function speed(){
      const buttons=Store.speeds.map((n,i)=>btn('set-speed',units(n)+'/s'+(a.view.speed===i?icon('check'):''),
        'speed-entry'+(a.view.speed===i?' picked':''),i)).join('');
      modal('speed',icon('clock')+' Transport','Time scale',`
        <p class="intro">Choose how many years pass in one second of play. A single step advances the same amount.</p>
        <div class="speed-grid">${buttons}</div>
        <p class="fine">Use 1 kyr/s to follow incoming light or 50 Myr/s to watch civilizations rise and fall.</p>`,'small');
    }
    function jump(){
      modal('jump',icon('clock')+' Transport','Jump to a year',`
        <label class="input-label" for="jump-year">Galactic age in years</label>
        <input id="jump-year" class="full" type="number" step="1" inputmode="numeric" min="0" max="${U.END}" value="${a.view.now}" required>
        <p class="fine">Enter an integer from 0 to 12,000,000,000. The clock will pause at that exact year.</p>
        ${RelayClock.presets(a)}
        <div class="jump-shortcuts">
          ${btn('jump-preset','First light','secondary',a.model.stars.reduce((min,s)=>Math.min(min,s.born+(a.view.received?s.delay:0)),U.END))}
          ${btn('jump-preset','Survey date · 8.420 Gyr','secondary',U.EPOCH)}
          ${btn('jump-preset','End · 12 Gyr','secondary',U.END)}
        </div>
        ${foot(btn('jump-apply','Jump to year '+icon('arrow'),'primary'))}`,'small');
      if($('contact-auto'))$('contact-auto').onchange=e=>{a.view.autoPause=e.target.checked;a.save(true);};
      $('jump-year').focus();$('jump-year').select();
    }
    function jumpApply(){
      if(!$('jump-year').reportValidity())return;
      const n=$('jump-year').valueAsNumber;
      close();a.go(n,a.view.received,true);
    }
    function sight(){
      const s=a.system(), delayed=a.view.received;
      const rows=U.flight(a.model,a.view.now);
      const opts=[
        ['light','Received light','Only events whose light has reached the observer. Each world appears as it was one light crossing ago.'],
        ['true','Actual events','Events at the source, including changes the observer cannot see yet. Traveling signals appear on the selected route.']
      ];
      const list=opts.map(([i,title,detail],n)=>btn('lens',`${icon(i)}<span class="list-copy"><strong>${title}</strong><small>${detail}</small></span>${delayed===(n===0)?icon('check'):''}`,'lens-option'+(delayed===(n===0)?' picked':''),n)).join('');
      const flight=rows.length?`<div class="section-heading kicker">Source preview · Light in flight</div>
        <div class="list compact">${rows.slice(0,8).map(({star,event})=>btn('track-at',`<span class="list-copy"><strong>${star.name}</strong><small>Reaches observer in ${fmt(event.received-a.view.now)} years</small></span>${icon('arrow')}`,'list-row',star.id+','+event.at)).join('')}</div>`:'<p class="fine">No new survey events are currently crossing to the observer.</p>';
      modal('sight',icon('light')+' Observation','Two views of time',`
        <p class="intro">Light from ${s.name} takes ${fmt(s.delay)} years to reach us. The same galactic year can show two different skies.</p>
        <div class="lens-options">${list}</div>
        ${Contact.summary(a)}
        ${flight}
        ${foot(btn('stats',icon('bars')+' Statistics','secondary')+btn('track-demo','Follow one signal '+icon('arrow'),'primary'))}`);
    }
    function setLens(n){a.view.received=n==='0';a.render();a.save(true);close();}
    function track(id,at) {
      const s=a.model.stars[id];
      const e=s.events.find(e=>e.at===at)||s.events.find(e=>e.kind==='radio')||s.events[0];
      if(!e)return;
      const start=e.at,end=e.received;
      focal=Math.round(Math.max(start,Math.min(end,a.view.now)));
      if(a.view.now<start||a.view.now>end)focal=start+Math.floor(s.delay*.35);
      flightEvent={s,e};
      const headline=a.mask()&&['veil','window'].includes(e.kind)?'Carrier ends':S.names[e.kind];
      modal('track',icon('route')+' Light crossing · '+s.name,headline,`
        <p class="intro">This source replay shows both clocks. Move the light across ${fmt(s.delay)} light-years, then jump to that instant on the map.</p>
        <div class="flight">
          <div class="row-between"><strong>${s.name}</strong><strong>Observer</strong></div>
          <div class="crossing"><span id="ray"></span></div>
          <div class="row-between states"><span id="local-state"></span><span id="remote-state"></span></div>
          <label for="flight-time" class="row-between"><span>Galactic year</span><output id="flight-year" class="mono"></output></label>
          <input type="range" min="${start}" max="${end}" value="${focal}" step="1" id="flight-time">
          <div class="row-between">${btn('flight-edge','Emission','text-button',start)}${btn('flight-edge','Arrival','text-button',end)}</div>
        </div>
        <p class="fine" id="ray-status" aria-live="polite"></p>
        ${end<=U.END?foot(btn('flight-go','See actual events','secondary','0')+btn('flight-go','See received light','primary','1')):'<p>Arrival falls beyond the 12 Gyr survey.</p>'}`);
      $('flight-time').oninput=syncRay;syncRay();
    }
    function syncRay(){
      const {s,e}=flightEvent;
      focal=Number($('flight-time').value);
      $('ray').style.width=(focal-e.at)/s.delay*100+'%';
      $('flight-year').textContent=fmt(focal);
      $('local-state').textContent=signalName(U.stateAt(s,focal,false));
      $('remote-state').textContent=signalName(U.stateAt(s,focal,true));
      $('ray-status').textContent=focal<e.received?
        fmt(e.received-focal)+' years left. The observer sees '+s.name+' as it was in year '+fmt(focal-s.delay)+'.':
        'The observer now sees the event exactly as it was in year '+fmt(e.at)+'.';
    }
    function history(){
      const s=a.system(), events=a.eventsAt(s), stage=a.stage(s), received=a.view.received;
      const culture=a.findCulture(s,events);
      const t=a.view.now-(received?s.delay:0);
      const next=s.events.find(e=>e.at>t);
      const civ=t>=s.start-s.industrial?s.civ:stage==='outpost'?'Outpost of '+a.model.stars[s.colony.other].name:null;
      const description=culture?`<section class="finding"><div class="kicker amber">${icon('star')} ${escape(culture.title)}</div><p>${escape(culture.lead)}</p></section>`:'';
      const explore=Perception.available(stage,events);
      const lines=events.map(e=>{
        const note=culture?.notes?.[e.kind];
        const description=e.kind==='quiet'?'The recorded carrier falls below detection. The reason is unresolved.':S.descriptions[e.kind];
        const peer=e.peer?btn('follow',e.peer+' '+icon('arrow'),'inline-link',e.other):'';
        return `<li><div class="row-between"><strong>${historyNames[e.kind]}</strong>${peer}</div>
          <p>${description}</p>${note?'<p class="field-line">'+escape(note)+'</p>':''}
          <div class="dates">${btn('history-at','Source '+fmt(e.at),'time-link',e.at)}
            ${e.received<=U.END?btn('history-arrival','Arrival '+fmt(e.received),'time-link',e.received):'<span class="dim">Beyond 12 Gyr</span>'}</div>
          ${e.kind==='radio'?btn('track-at',icon('route')+' Follow this signal','text-button',s.id+','+e.at):''}</li>`;
      }).join('');
      const nextT=next?.[received?'received':'at'];
      const nextButton=nextT<=U.END?btn('next-event',icon('step')+' Next event','primary',nextT):'';
      const stats=stage==='unformed'?'No light here yet.':`${U.TYPES[s.type]} · ${s.mass.toFixed(2)} Earth masses · ${s.moons} moon${s.moons===1?'':'s'}`;
      modal('history',icon('history')+' System timeline · '+lens(),s.name+(civ?' · '+civ:''),`
        <p class="intro">${stats}<br>${fmt(s.delay)} years of delay · Galactic year ${fmt(a.view.now)}</p>
        ${btn('history-pin',icon('pin')+(a.view.pins.includes(s.id)?'Unpin system':'Pin system on map'),'text-button history-pin','','aria-pressed="'+a.view.pins.includes(s.id)+'"')}
        ${Contact.history(a,s)}
        ${CourierDesk.history(a,s)}
        ${description}
        ${explore?btn('perception',icon('star')+explore+icon('arrow'),'text-button accent'):''}
        ${ReplyWindow.ready(s,a.view.now)?btn('reply-window',icon('route')+' Could we have answered?','secondary full reply-link'):''}
        <p class="fine">Choose a source or arrival year to jump to that event in the corresponding view.</p>
        ${lines?'<ol class="chronicle">'+lines+'</ol>':'<p class="empty">There are no recorded events yet.</p>'}
        ${foot(btn('close','Back to galaxy','secondary')+nextButton)}`,'timeline-modal');
    }
    function stats(){
      const v=U.tally(a.model,a.view.now,a.view.received);
      const rows=[
        ['Formed systems',v.formed,U.COUNT],['Biospheres detected',v.life,v.formed],['Reached radio',v.radio,v.life],
        ['Currently broadcasting',v.active,v.radio],['Heard another civilization',v.heard,v.radio],
        ['Received a reply',v.contacts,v.radio],['Launched an ark',v.launched,v.radio],['Settled outposts',v.outposts,v.launched]
      ];
      if(!a.mask())rows.push(['Destructive events',v.disaster,v.ended],['Technology retired',v.window,v.ended],['Deliberate shutdowns',v.veil,v.ended]);
      const list=rows.map(([name,n,total])=>`<div class="measure"><div class="row-between"><span>${name}</span><b>${n} / ${total}</b></div><div class="meter"><i style="width:${n/Math.max(1,total)*100}%"></i></div></div>`).join('');
      modal('stats',icon('bars')+' '+lens()+' · '+units(a.view.now),'Survey statistics',`
        <p class="intro">${a.model.seed} · ${U.COUNT} sampled systems · ${v.ended} ended transmissions</p>
        ${Contact.summary(a)}
        ${btn('listening',icon('wave')+'<span>Would we hear them?</span>'+icon('arrow'),'watch-launch','stats')}
        <div class="measurements">${list}</div>
        <p class="fine">Counts use the selected time perspective. Outposts are one-way settlements. ${a.mask()?'The casebook reveals the causes of the lost carriers after three traces.':'The last three rows divide all ended transmissions by their first cause.'}</p>
        ${foot(btn('sight',icon('light')+' Perspective','secondary')+btn(a.isCase()?'casebook':'lab',a.isCase()?'Open casebook':'Compare scenarios','primary'))}`);
    }
    function guide(tab='play'){
      const tabs=[['play','How to play'],['keys','Controls'],['model','The model']].map(([key,title])=>
        btn('guide-tab',title,'guide-tab'+(tab===key?' selected':''),key,'aria-pressed="'+(tab===key)+'"')).join('');
      const chunks={
        play:`
          <h3>Listen for a missing voice</h3>
          <p>Each gold diamond marks a reference site. Start at Nacre. Choose <strong>Decode trace</strong>, match the waves and read the recovered fragment. Auto-align gives the same evidence.</p>
          <h3>Build a case</h3>
          <p>Any three of five field notes unlock a deduction. Decide whether intelligence is rare, a disaster took the callers, radio fell out of use, or a reply was too dangerous. Open the casebook to revisit notes or change investigations.</p>
          <h3>Catch light in flight</h3>
          <p>In the opening investigation at 8.420 Gyr, Pelion has started to broadcast. Its light is still on the way. Choose the eye above the map and follow one signal to see how the two clocks differ.</p>
          <h3>Send a thought</h3>
          <p>Choose <strong>Contact</strong> or press M to begin a parallel survey. Try moving a shadow on Ilex. Send the silence, then jump to its reply or work with another mind while you wait. Use All minds to find every instrument. Galaxy returns to your previous investigation or sandbox.</p>
          <p>Rings mark contact worlds. Lavender means an instrument is waiting for you, broken gold means an answer is in flight and mint means a reply has come back. A small red circle marks a public address. The orange dotted ring is Silex. Triangles mark traveling archives’ destinations. These markers stay visible when you filter the radio survey.</p>
          <p>After two worlds answer, <strong>The wrong sky</strong> lets you reconstruct the same two thoughts from other stars. With three worlds heard, try carrying their signatures to Silex. With three replies from one world, select <strong>Inheritance</strong> to wake an archive. Press <strong>M</strong> after an automatic pause to see what arrived or which receiver is about to close. Use <strong>Dispatches</strong> to try a different decision in an alternate history.</p>
          <h3>Enter an alien mind</h3>
          <p>Find Ilex in the opening case and choose <strong>Replay a thought</strong>. Move through five centuries, then visit the year the reply left. The catalog can also find every world that sent an ark or a reply.</p>
          <h3>Change the conditions</h3>
          <p>Use Sandbox to compare settings on the same stars. Its clock and your case progress are kept separately. Save a checkpoint before experimenting.</p>`,
        keys:`<p>Click a marker or its name to inspect a system. Scroll or pinch to zoom, then drag to pan. Double-click zooms toward the pointer. The legend toggles markers. The selected system stays visible. Pin systems with P or from their timelines, then select Pinned in the search filter.</p>
          <dl class="key-list">${[
            ['Play or pause','Space'],['Step backward or forward','← / →'],['Previous or next system','[ / ]'],['Move between stars with map focused','Arrows'],
            ['Zoom or fit galaxy','+ / − / 0'],['Find a system','F'],['Pin or unpin selected system','P'],['Jump to a year','J'],['Switch perspective','S'],
            ['Decode selected trace','D'],['System timeline','H'],['Casebook','C'],['Contact','M'],['Next or previous contact event','N / Shift N'],['Sandbox','B'],['Field guide','?'],['Close a panel','Esc']
          ].map(([label,key])=>`<div><dt>${label}</dt><dd><kbd>${key}</kbd></dd></div>`).join('')}</dl>
          <p>Use Tab to reach buttons and the map. A focused button accepts Space or Enter. Sound is optional and begins muted.</p>`,
        model:`
          <h3>A fictional survey</h3>
          <p>The simulation follows 320 system markers in a thin disk over 12 billion years. Background stars are scenery. Ten reference systems retain designed traits between seeds. Each portrait depicts one study world.</p>
          <h3>Years, distances and light</h3>
          <p>One kyr is a thousand years, one Myr a million, one Gyr a billion. A signal takes one year per light-year. The disk is shown at a tilt. Distances use the unprojected plane. The scale follows the long axis.</p>
          <p>Received light shows the source at the current year minus its light-travel delay. Actual events show the simulated state at that year. The casebook keeps any notes you already decoded when you rewind. The deduction always uses the received survey at 8.420 Gyr.</p>
          <h3>A stranger’s chances</h3>
          <p>In Survey statistics, choose <strong>Would we hear them?</strong> to slide a short watch across all elapsed time. The instrument counts possible start years exactly. In Contact you can compare public signals alone with a receiver that has access to private mail.</p>
          <h3>Where the filter acts</h3>
          <p>Life may arise on a world. Emergence controls which living worlds develop technology. A mature biosphere is at least 4.5 Gyr old. Each caller gets one continuous radio window. A random catastrophe can destroy it while on air.</p>
          <p>On first reception, a cooperative listener prepares a reply for 500 years. Others may go silent after deliberation. If several voices arrive by switch-on, the nearest wins. A received reply is counted as contact. When a carrier ends peacefully, the model stops following that society.</p>
          <h3>Six other ways to speak</h3>
          <p>In Contact, six minds keep a second channel after ordinary radio. Each dispatch travels at light speed, waits for a decision, then travels back. A peer link takes a separate crossing from the sender to the partner. Its confirmation reaches the observer from that partner. Only returned answers affect your next instrument. The map can preview actual changes before the answer arrives.</p>
          <p>After confirmation the receiving world can borrow that echo once. Each instrument uses it differently. Pick it before adjusting the controls. When the borrowed reply returns, a tablet can take the same path in reverse. Mint arrows follow the original link. A gold arrow points back.</p>
          <h3>An inheritance in flight</h3>
          <p>After three exchanges, one archive sets sail. The final choice selects its route and listening windows. A public beacon keeps a long watch, a refuge listens briefly, a division opens two different receivers and a link moves the launch site. Each design travels at a fixed 2 to 9 percent of light speed. The archive is an artifact, separate from ordinary radio and settlement counts.</p>
          <p>Use Align or set the emission year manually. One pulse can wake an archive. You can retune until the pulse leaves. The imprint lasts one million years plus three for each beacon choice, two for each link and five for each refuge.</p>
          <h3>Travel and limits</h3>
          <p>One ark may launch per active home world. It reserves a sterile target reachable within 350,000 travel years. Outposts never launch or broadcast. Their arrival is visible by light and can be confirmed at home.</p>
          <p>Detection is perfect at all distances. There is no orbital motion, relativity beyond light delay, or detailed stellar evolution. Portraits, cultures, receiver puzzles and call signs are interpretations. The parameters do not estimate life in our galaxy.</p>`
      };
      modal('guide',icon('help')+' Observatory','Field guide',`<div class="guide-tabs">${tabs}</div><div class="guide-copy">${chunks[tab]}</div>${foot(btn('expeditions',icon('star')+' Other expeditions','text-button')+btn('close','Back to galaxy','primary'))}`);
    }
    function saves(note=''){
      a.save(true);
      const old=Store.load('checkpoint');
      const protectedAuto=Store.protectedCopy()!==null;
      const protectedCheckpoint=Store.protectedCopy('checkpoint')!==null;
      const info=old?(old.mode==='case'?U.CASES[old.caseId].title:old.mode==='contact'?'First contact':old.sandbox.seed)+' · '+units((old.mode==='case'?old.cases[old.caseId]:old[old.mode]).now):protectedCheckpoint?'Original checkpoint protected':'No checkpoint yet';
      modal('saves',icon('save')+' Local session','Save and restore',`
        <p class="intro">${protectedAuto?'The original survey could not be fully read. It is still intact. Automatic saving is paused. Export this session before closing the page.':a.storageOK?'Progress is saved in this browser whenever you make a change. A checkpoint keeps one separate copy.':'Local saving is unavailable. Export a file before closing this page.'}</p>
        ${protectedAuto?`<div class="button-pair">${btn('export-original','Download original','secondary','auto')+btn('adopt','Use this session','primary')}</div>`:''}
        ${note?'<div role="status" class="response good">'+note+'</div>':''}
        <div class="save-slot"><div class="kicker">Checkpoint</div><strong>${info}</strong>
          <div class="button-pair">${btn('checkpoint',old||protectedCheckpoint?'Replace checkpoint':'Save checkpoint','primary','',a.storageOK||protectedAuto?'':'disabled')+btn('restore','Restore','secondary','',old?'':'disabled')}</div>
          ${protectedCheckpoint?btn('export-original','Download unreadable checkpoint','text-button','checkpoint'):''}
        </div>
        <div class="section-heading kicker">Portable save</div><p class="muted">Export a local file to move your survey between browsers. No account or network is involved.</p>
        <div class="button-pair">${btn('export',icon('download')+' Export','secondary')+btn('import',icon('upload')+' Import','secondary')}</div>
        <input id="import-file" type="file" accept=".json,application/json" hidden>
        <p id="file-error" class="response" role="status" hidden></p>
        ${foot(btn('reset','Reset progress','text-button warning')+btn('close','Done','secondary'))}`);
      $('import-file').addEventListener('change',importSave);
    }
    function confirm(kind){
      const text={
        adopt:['Save this session?','This will replace the protected survey with the session now on screen and resume automatic saving. Your checkpoint will stay unchanged.','Save this session'],
        reset:['Reset progress?','All case notes, deductions, contact exchanges, time settings and sandbox changes will be cleared. Your separate checkpoint will be kept.','Reset progress'],
        restore:['Restore checkpoint?','This will replace current progress with the local checkpoint. The checkpoint itself will be kept.','Restore checkpoint'],
        checkpoint:['Replace checkpoint?','This replaces the previous checkpoint with the current state of every case, your contact log and your sandbox.','Replace checkpoint'],
        import:['Load this survey?','The selected file will replace your current progress. Your existing checkpoint will be kept.','Load survey']
      }[kind];
      const slot=kind==='checkpoint'?'checkpoint':'auto';
      const original=Store.protectedCopy(slot)!==null;
      modal('confirm',icon('save')+' Confirm change',text[0],`<p class="intro">${text[1]}</p>
        ${original?`<p class="warning">This replaces a protected local copy. Download it first to keep the original.</p>${btn('export-original','Download original','text-button',slot)}`:''}
        ${foot(btn('saves','Cancel','secondary')+btn('confirm-change',text[2],kind==='reset'?'danger':'primary',kind))}`,'small');
    }
    function checkpoint(){
      saves(Store.save(a.data,'checkpoint',true)?'Checkpoint saved in this browser.':'Could not save. Please export a file instead.');
    }
    function applySave(kind){
      if(kind==='checkpoint'){checkpoint();return;}
      const next=kind==='adopt'?a.data:kind==='reset'?Store.defaults():kind==='restore'?Store.load('checkpoint'):candidate;
      if(!next){saves('Could not load the saved survey. Current progress was kept.');return;}
      if(Store.protectedCopy()!==null&&!Store.save(next,'auto',true)){
        saves('The original is intact. This browser could not write a replacement.');return;
      }
      if(kind==='adopt'){saves('This session is now saved.');return;}
      close();a.load(next,true);candidate=null;
      a.toast(kind==='reset'?'Progress reset · Checkpoint kept':'Survey restored');
    }
    function exportSave(slot){
      const copy=slot?Store.protectedCopy(slot):JSON.stringify(a.data,null,2);
      if(copy===null)return;
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([copy],{type:'application/json'}));
      link.download=slot?'great-filter-original-'+slot+'.json':'great-filter-survey.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    }
    async function importSave(e){
      const input=e.target,file=input.files[0];if(!file)return;
      try{candidate=file.size<=750000?Store.clean(await file.text()):null;}catch{candidate=null;}
      if(!input.isConnected)return;
      if(!candidate){
        $('file-error').hidden=false;$('file-error').textContent='That file is not a valid survey. Your progress was kept.';input.value='';return;
      }
      confirm('import');
    }
    function open(key,value){
      if(!Object.hasOwn(handlers,key))return;
      handlers[key](value);
    }
    const handlers={
      close,search,history,sight,speed,jump,guide:()=>guide(),expeditions:()=>Expeditions(a,panels),saves:()=>saves(),stats,
      'history-pin':()=>{a.pinStar(false);history();},
      'guide-tab':guide,'jump-apply':jumpApply,'jump-preset':v=>{close();a.go(Number(v));},
      'set-speed':v=>{a.view.speed=Number(v);a.render();a.save(true);close();},
      lens:setLens,pick:v=>{close();a.select(Number(v),true);},
      follow:v=>{a.select(Number(v));history();},
      'track-at':v=>track(...v.split(',').map(Number)),
      'track-demo':()=>{const s=a.model.stars[5];track(s.id,s.start);},
      'flight-edge':v=>{$('flight-time').value=v;syncRay();},
      'flight-go':v=>{close();a.go(focal,v==='1',true);a.select(flightEvent.s.id,true);},
      'history-at':v=>{close();a.go(Number(v),false,true);},
      'history-arrival':v=>{close();a.go(Number(v),true,true);},
      'next-event':v=>{a.go(Number(v),a.view.received,true);history();},
      checkpoint:()=>Store.load('checkpoint')||Store.protectedCopy('checkpoint')!==null?confirm('checkpoint'):checkpoint(),
      restore:()=>confirm('restore'),reset:()=>confirm('reset'),'confirm-change':applySave,
      adopt:()=>confirm('adopt'),'export-original':exportSave,export:()=>exportSave(),import:()=>$('import-file').click(),
      ...book.handlers,...lab.handlers,...glimpse.handlers,...ReplyWindow.create(a,panels),...Contact.create(a,panels),...Witness.create(a,panels),...Listening.create(a,panels),...CourierDesk.create(a,panels),...ContactArchive.create(a,panels),...ContactCompare.create(a,panels),...RelayClock.controls(a,panels),...KilnDesk.create(a,panels)
    };
    function keyboard(e){
      if(e.key!=='Enter'||e.target.tagName==='BUTTON'||e.isComposing)return;
      if(active==='search'&&e.target.id==='query'){$('matches').querySelector('button')?.click();e.preventDefault();}
      if(active==='jump'){jumpApply();e.preventDefault();}
      if(active==='decode'&&e.target.id==='tune'){book.enter();e.preventDefault();}
    }
    window.addEventListener('resize',()=>{if(dialog.open&&active==='decode')book.redraw();});
    return {open,keyboard,action:open};
  };
})(globalThis);
