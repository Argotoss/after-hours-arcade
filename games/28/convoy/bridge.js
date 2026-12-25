/* The bridge lives in the same document, with its own local watch book. */
(() => {
  'use strict';
  const C = window.Convoy, sounds = window.ConvoyAudio;
  const root = document.getElementById('convoy');
  const main = document.querySelector('main'), mast = document.querySelector('.mast');
  const key = 'greywake.icebound.1';
  const signed = n => (n>0?'+':'')+n;
  const button = (act,label,id='',cls='',attrs='') =>
    `<button type="button" class="${cls}" data-cv="${act}" data-id="${id}" ${attrs}>${label}</button>`;
  let s, selected, action, ration = 'regular', tab = 'chart', status = 'Auto-saved';
  let reply = '', unreadable = false;
  function save() {
    // Keep an unknown/newer log intact until the player explicitly replaces it.
    if (unreadable) return;
    try { localStorage.setItem(key,C.pack(s)); status='Auto-saved'; }
    catch { status='Save to file'; }
  }
  function load() {
    let raw;
    try { raw = localStorage.getItem(key); }
    catch { status='Save to file'; return C.start(); }
    if (raw !== null) {
      try { return C.unpack(raw); }
      catch { unreadable=true; status='Save to file'; }
    }
    const fresh=C.start();
    if (!unreadable) {
      try { localStorage.setItem(key,C.pack(fresh)); }
      catch { status='Save to file'; }
    }
    return fresh;
  }
  function choosePort(id) {
    selected = id;
    const job = C.options(s).find(o=>o.id==='sail/'+id);
    action = job && !job.disabled ? job.id : '';
    if (s.at===id && C.waiting(s)) action='rescue';
    tab='chart';
  }
  function orders() {
    if (selected!==s.at) {
      return button('port',icon('back')+' Work at '+C.port(s.at).name,s.at,'cv-local');
    }
    const available = C.options(s).filter(j=>['rescue','load','hold'].includes(j.id));
    return available.map(j=>button('order',`<b>${j.name}</b><small>${j.note}</small>`,j.id,'cv-order',
      `aria-pressed="${j.id===action}" ${j.disabled?'disabled':''}`)).join('');
  }
  function guide(id,job) {
    if(id===s.at) return '';
    const path=C.bearing(s,id);
    if (!path) return '<strong>The ice will close before you reach this station.</strong>';
    const eta=s.turn+path.steps.length;
    const lift=eta+Number(!s.fitted.includes('davit'));
    const late=C.waiting(s,id) && lift>C.crews[id].due;
    const caution=late?'<strong>Earliest lift with this rig is watch '+lift+'. Too late for this crew.</strong>':'';
    if(job && !job.blocked) return caution;
    const first=path.steps[0];
    const route=path.steps.map(id=>id==='hold'?'Wait':C.port(id).name).join(' → ');
    const plan=first==='hold'?'Wait here for the ice to shift.':button('port','Inspect '+C.port(first).name+' '+icon('right'),first,'cv-first');
    return `<div class="cv-guide"><b>${route}</b><small>Arrive watch ${eta} · ${path.coal} coal${path.damage?' · −'+path.damage+' hull':''}</small>
      ${caution}${plan}</div>`;
  }
  function station() {
    const p = C.port(selected), here = p.id === s.at, crew = C.crews[p.id];
    const job = C.options(s).find(o=>o.id==='sail/'+p.id);
    const later = C.chart({...s,turn:s.turn+1}).find(l=>l.to===p.id);
    const passage = here ? 'Moored here' : !job ? 'No direct passage' : job.note;
    let description=p.description;
    if (s.lost.includes(p.id)) description='No one answers the lamp. The floes have closed around the last mast.';
    if (C.found(s,p.id)) description='The rope ladder hangs empty. There is nothing more to take off this ship.';
    const cache = C.depots[p.id];
    return `<section class="cv-station">
      <div class="over">${passage}</div><h3>${p.name}</h3>
      <p>${description}</p>
      ${cache && !here ? '<small>'+(s.used.includes(p.id)?'Reserve taken':'Reserve · '+C.payload(cache))+'</small>':''}
      ${crew ? `<strong>${C.waiting(s,p.id)?crew.count+' waiting · lift by watch '+crew.due:s.home.includes(p.id)?'Safe at Greywake':s.tow.includes(p.id)?'Aboard':'Signal lost'}</strong>` : ''}
      ${guide(p.id,job)}
      ${later && s.turn+1<C.limit?`<small>If you wait · ${later.ice==='open'?'open water':later.ice+' ice'} · ${C.weather({...s,turn:s.turn+1})}</small>`:''}
      ${job && !job.disabled && action!==job.id?button('order',job.name,job.id,'cv-order'):''}
      ${job?.disabled && !job.blocked?'<p class="cv-danger">Short of coal. Work the floe or load a reserve.</p>':''}
    </section>`;
  }
  function manifest() {
    return `<div class="cv-fleet">${Object.entries(C.crews).map(([id,c])=>{
      const waiting = C.waiting(s,id);
      const note = s.home.includes(id) ? 'ashore' : s.tow.includes(id) ? 'aboard' : !waiting ? 'lost' : 'by watch '+c.due;
      return button('port',`<b>${C.port(id).name} · ${c.count}</b><small>${note}</small>`,id,waiting && c.due-s.turn<=2?'cv-danger':'');
    }).join('')}</div>`;
  }
  const changes = row => row.changes.map(([k,n])=>signed(n)+' '+C.unit(k,n)).join(' · ');
  function entry(row) {
    return `<article class="cv-entry"><div class="over">${row.watch} · ${row.title}</div>
      ${row.notes.map(n=>'<p>'+n+'</p>').join('')}
      ${row.ration && !(row.ration==='stretch' && row.meal===0)?`<small>${{stretch:'Half',regular:'Full',hot:'Hot'}[row.ration]} meal · ${row.meal} food spent</small>`:''}
      ${row.changes.length?'<small>'+changes(row)+'</small>':''}</article>`;
  }
  function victuals() {
    return `<fieldset class="cv-rations"><legend>Mess for this watch</legend>${['stretch','regular','hot'].map((id,i)=>{
      const m = C.meal(s,id);
      const note = m.cost<m.need ? 'short · −2 spirit' : m.morale ? signed(m.morale)+' spirit' : 'steady';
      return button('ration',`<b>${m.need===0?'Skip':['Half','Full','Hot'][i]}</b><span>${m.cost} food</span><small>${note}</small>`,id,'',`aria-pressed="${id===ration}"`);
    }).join('')}</fieldset>`;
  }
  function decision() {
    if (!action) return '<div class="cv-pending">Choose a passage or a job for this watch.</div>';
    let next;
    try { next = C.settle(s,{action,ration,reply}); }
    catch (error) {
      if (!(error instanceof C.Shortage)) throw error;
      return '<div class="cv-pending cv-danger">'+error.message+' Change the job or withdraw your signal.</div>';
    }
    const last = next.log.at(-1);
    const warnings=[];
    if (next.lost.length>s.lost.length) warnings.push('You will lose '+C.port(next.lost.at(-1)).name+'.');
    if (next.ending==='wreck') warnings.push('The hull will give way.');
    else if (next.ending==='mutiny') warnings.push('The crew will turn back.');
    else if (next.ending && next.ending!=='all') warnings.push('The search will end.');
    else if (C.aboard(next) && !C.bearing(next,'home')) warnings.push('This leaves no time to sail home with the current rig.');
    return `<div class="cv-decision"><b>${last.title}</b><small>${changes(last) || 'No net change in stores'}</small>
      ${warnings.length?'<p class="cv-danger">'+warnings.join(' ')+'</p>':''}
      ${button('confirm','Spend watch '+(s.turn+1)+' '+icon('arrow'),'','cv-primary')}</div>`;
  }
  function ending() {
    const titles = {all:'Every light accounted for',some:'Names in the harbour book',none:'The empty pier',wreck:'Water over the rail',mutiny:'A silent engine room'};
    const stories = {
      all:'The last stretcher clears the gangway. From three separate houses come the first, uncertain bars of the same hymn.',
      some:'The bell rings once for every person on the quay. The keeper leaves the rope hanging for the others.',
      none:'The ice sets from the shore outwards. A dockhand carries the empty blankets up to the lamp room.',
      wreck:'The rivets let go one by one. In the morning the only sign of the cutter is a black line in the snow.',
      mutiny:'Nobody takes the wheel at the change of watch. The crew drags the boats out over the floe.'
    };
    return `<section class="cv-end"><div class="over">The last watch · ${s.turn} of ${C.limit}</div>
      <h2>${titles[s.ending]}</h2><p>${stories[s.ending]}</p><h3>${C.delivered(s)} of 18 safe at Greywake</h3>
      ${C.aboard(s)?`<p>${C.aboard(s)} were still aboard when the search ended.</p>`:''}
      ${window.ConvoyRegister(s)}
      ${C.shore(s)?'<p>All hands are safe. The harbour receiver is still picking up South Haven.</p>'+
        button('tab',icon('wave')+' Take the harbour watch','radio','cv-order'):'<p>'+window.ConvoyRadio.epilogue(s)+'</p>'}
      ${button('reset','Another crossing','','cv-primary')}</section>`;
  }
  function book() {
    return `<section class="cv-book"><h2>Watch book</h2><p>The book saves completed watches separately from your lighthouse winter. Orders still on the table are left out.</p>
      <div class="cv-controls">${button('export','Save to file')}${button('import','Load file')}${button('reset','New crossing')}</div>
      ${window.ConvoyRegister(s)}
      <h3>Orders and reports</h3>
      ${[...s.log].reverse().map(entry).join('') || '<p>The first watch is still ahead.</p>'}
    </section>`;
  }
  function instructions() {
    return `<section class="cv-book"><div class="over">Sailing orders</div><h2>Bring three crews home</h2>
      <p>The cutter has eighteen watches before the sound freezes. Sail to a ship, spend a watch taking off its people, then sail them back to Greywake. You can carry several crews together or make separate runs. Each return lands everyone aboard automatically.</p>
      <h3>Read the chart</h3><p>Inspect any point. Only a connected point can be reached in one watch. Choosing a route or a job shows the cost before you commit. The ice shifts every watch. Pack costs an extra coal and a point of hull. Fog burns another coal. Sealed ice needs an ice ram. Your wake leaves the lane open for one watch, or two with the ram. Inspect a distant station for the fastest route with your current gear. The estimate assumes enough fuel and no stops for repairs or rescues.</p>
      <h3>Mind the watch</h3><p>A crew must be lifted by the end of its numbered watch. A missed ship costs one spirit. Fit rescue davits in the yard to lift on arrival. A full rescue means all eighteen people ashore. Only those at Greywake count when the search ends.</p>
      <h3>Keep steam up</h3><p>One job or passage takes a watch. The mess eats before you collect supplies. Full portions cost one food for the cutter and another for every six passengers or part of six. Half portions round down and cost one spirit. With one food in the pot, that means skipping the meal. A hot meal takes one extra food and restores one spirit. A short pot costs two spirit. Work the floe for coal and food or take the one-time reserves at Greywake, Old Kiln and Cable Hut.</p>
      <h3>Listen for the exchange</h3><p>Each day brings one call from drowned South Haven. Queue a reply in Signals or let it pass. You can withdraw it until you spend the watch. The operator settles trades after your job, so you can pay with stores brought aboard that watch. A reply can change the next call. Bring all three crews home early and you can hear the remaining calls on the harbour set.</p>
      <p>The hull and spirit each hold eight points. If either hits zero at the end of a watch, the voyage ends. Your watch book lists every change. Press M for sound or Esc to return to the chart.</p>
      ${button('tab','Return to the chart','chart','cv-primary')}</section>`;
  }
  function signalNote() {
    const call = window.ConvoyRadio.current(s);
    if(!call) return '';
    const choice = call.choices.find(c=>c.id===reply);
    const expires = 3 - s.turn % 3;
    return '<div class="cv-call">'+button('tab', icon('wave')+'<span><b>'+call.title+'</b><small>'+
      (choice?'Queued · '+choice.label+' · '+choice.note:expires===1?'Last watch to answer':expires+' watches to answer')+'</small></span>','radio')+
      (choice?button('reply','Withdraw',reply,'cv-withdraw'):'')+'</div>';
  }
  function harbour() {
    const receiver=C.shore(s);
    let send='';
    if(reply) {
      try {
        const after=C.settle(s,{action:'listen',reply});
        const receipt=changes(after.log.at(-1));
        send=button('send','Send reply'+(receipt?' · '+receipt:''),'','cv-primary');
      } catch(error) {
        if (!(error instanceof C.Shortage)) throw error;
        send='<span class="cv-danger">'+error.message+'</span>';
      }
    }
    return `<section class="cv-wireless">${window.ConvoyRadio.render(receiver,reply)}
      <div class="cv-controls">${send}${button('skip','Let the call pass')}${button('tab','Return to report','chart')}</div></section>`;
  }
  function radio() {
    return '<section class="cv-wireless">'+window.ConvoyRadio.render(s,reply)+
      '<div class="cv-controls">'+button('back','Back to '+(stationTab==='yard'?'shipyard':'chart'),'','cv-primary')+
      (reply?button('reply','Withdraw reply',reply):'')+'</div></section>';
  }
  function command() {
    return `<aside class="cv-command">
      ${tab==='chart'?station()+orders():''}
      ${signalNote()}${victuals()}${decision()}
      ${button('top','Back to '+(tab==='yard'?'shipyard':'chart'),'','cv-top')}
    </aside>`;
  }
  function passages() {
    return '<div class="cv-routes">'+C.options(s).filter(j=>j.id.startsWith('sail/')).map(j=>{
      const id=j.id.split('/')[1];
      return button('port','<b>'+C.port(id).name+'</b><small>'+j.note+'</small>',id,'cv-order',`aria-pressed="${selected===id}"`);
    }).join('')+'</div>';
  }
  function chart() {
    return `<div class="cv-navigation"><div class="cv-map-head"><h2>${C.port(s.at).name}</h2><span>${C.weather(s)} · ${C.watch(s)}</span></div>
      ${!s.turn?'<p class="cv-intro">Bring 18 people home by watch 18. Select Bell Rock to head for Lark, or fit rescue davits first.</p>':''}
      ${window.ConvoyChart(s,selected)}${manifest()}
      ${C.aboard(s)?button('port','Plot the way home for '+C.aboard(s)+' aboard '+icon('right'),'home','cv-home'):''}
    </div>`;
  }
  function report() {
    return `<section class="cv-report"><div class="over">Passages from ${C.port(s.at).name}</div>
      ${passages()}${s.log.length?entry(s.log.at(-1)):''}</section>`;
  }
  let pending;
  function content() {
    if (tab==='reset' || tab==='restore') {
      const restore = tab==='restore';
      return `<section class="cv-book"><h2>${restore?'Return to '+C.port(pending.at).name+'?':'Start another crossing?'}</h2>
        <p>This will replace your convoy watch book. Your lighthouse winter stays where it is.</p>
        <div class="cv-controls">${button('tab','Cancel','chart')}${button('export','Save copy')}${button('replace',restore?'Load crossing':'Start again','','cv-primary')}</div>
      </section>`;
    }
    if (tab==='book') return book();
    if (tab==='help') return instructions();
    if (s.ending) return tab==='radio' && C.shore(s) ? harbour() : ending();
    if (tab==='radio') return radio();
    return `<div class="cv-columns">${tab==='yard'?window.ConvoyYard(s,action):chart()}${command()}${tab==='chart'?report():''}</div>`;
  }
  const tabs = {chart:'Chart',yard:'Shipyard',radio:'Signals',book:'Watch book',help:'Orders'};
  let stationTab='chart';
  function render(message='') {
    const focus = document.activeElement?.closest('[data-cv]');
    root.innerHTML = `<div class="cv-mast"><div class="cv-header">
      ${button('leave',icon('back')+' Lighthouse','','cv-return')}
      <h1>Icebound Convoy</h1>
      <span class="cv-progress">${s.ending?'Final report':'Watch '+(s.turn+1)+' / '+C.limit}</span>
      ${button('sound',icon(WinterSound.on?'sound':'mute'),'','cv-sound',`aria-pressed="${WinterSound.on}" aria-label="Toggle sound"`)}
      </div></div>
      <div class="cv-inner"><div class="cv-stores">
        ${C.stockNames.map(k=>`<span>${k} <b>${s[k]}</b></span>`).join('')}
        <span>Aboard <b>${C.aboard(s)}</b></span><span>Ashore <b>${C.delivered(s)}/18</b></span>
      </div><nav class="cv-tabs" aria-label="Convoy">
        ${Object.entries(tabs).filter(([id])=>!s.ending || !['yard','radio'].includes(id) || (id==='radio' && C.shore(s))).map(([id,label])=>button('tab',id==='chart'&&s.ending?'Report':label,id,'',`aria-pressed="${tab===id}"`)).join('')}
        ${button('tab',status,'book','cv-save')}
      </nav><div id="cv-status" class="${message?'cv-note':'sr'}">${message}</div>
      ${unreadable?'<p class="cv-storage">This browser has a convoy save we could not read. It is untouched. Use Save to file, or choose New crossing or Load file in the watch book to replace it.</p>':''}
      ${content()}</div>`;
    if (focus) {
      const matches=Array.from(root.querySelectorAll('[data-cv]')).filter(el=>
        el.dataset.cv===focus.dataset.cv && el.dataset.id===focus.dataset.id);
      (matches.find(el=>el.className===focus.className) || matches[0])?.focus({preventScroll:true});
    }
    const preview=root.querySelector('.cv-decision,.cv-pending');
    const station=root.querySelector('.cv-station');
    document.getElementById('announce').textContent=message ||
      [station?.innerText,preview?.innerText].filter(Boolean).join('. ');
  }
  function crossingCue(before,next) {
    if (next.ending) return 'end';
    if (next.home.length>before.home.length) return 'home';
    if (next.tow.length>before.tow.length) return 'rescue';
    if (action.startsWith('fit/') || action==='patch') return 'repair';
    if (action.startsWith('sail/')) return C.chart(before).find(l=>l.to===next.at).ice;
    return 'open';
  }
  function toggleSound() {
    WinterSound.toggle();
    if (!WinterSound.on) sounds.stop();
    document.dispatchEvent(new Event('winter-sound'));
  }
  function switchSeason() {
    const open = location.hash === '#convoy';
    if (open === !root.hidden) return;
    if (open) {
      document.getElementById('sheet').close();
      if (!s) {
        s = load();
        choosePort(s.at);
      }
    }
    main.hidden = mast.hidden = open;
    root.hidden = !open;
    if (open) {
      render();
      root.focus({preventScroll:true});
    } else {
      sounds.stop();
      const back = document.getElementById('convoy-link');
      back.querySelector('small').textContent = s.ending?'Final report':s.turn?'Watch '+(s.turn+1)+' of '+C.limit:'Rescue season';
      back.focus({preventScroll:true});
    }
    document.title = open ? 'Icebound Convoy · The Long Winter' : 'The Long Winter';
    window.scrollTo(0,0);
  }
  const file = document.getElementById('convoy-file');
  file.addEventListener('change', async () => {
    const upload=file.files[0];
    file.value='';
    if(!upload) return;
    try {
      if (upload.size > 32000) throw Error();
      pending=C.unpack(await upload.text());
    } catch {
      render('Could not read that watch book. Choose an Icebound Convoy save.');
      window.scrollTo(0,0);
      return;
    }
    tab='restore';
    render();
    window.scrollTo(0,0);
    root.querySelector('.cv-controls [data-cv="tab"]').focus({preventScroll:true});
  });
  root.addEventListener('click',e=>{
    const target=e.target.closest('button[data-cv]');
    if (!target || target.disabled) return;
    const {cv,id}=target.dataset;
    let message='', cue='';
    switch(cv) {
      case 'leave': location.hash=''; return;
      case 'top': {
        const heading=root.querySelector('h2');
        heading.tabIndex=-1;
        heading.focus({preventScroll:true});
        heading.scrollIntoView({block:'start'});
        return;
      }
      case 'sound': toggleSound(); break;
      case 'port': choosePort(id); break;
      case 'tab':
        if (tab==='chart' || tab==='yard') stationTab=tab;
        tab=id;
        if(tab==='radio') cue='signal';
        if (tab==='chart' && stationTab!=='chart') choosePort(s.at);
        if (tab==='yard' && stationTab!=='yard') action='';
        break;
      case 'back': tab=stationTab; break;
      case 'reply': reply=reply===id?'':id; if(reply) cue='reply'; break;
      case 'ration': ration=id; break;
      case 'order': action=action===id?'':id; break;
      case 'confirm': {
        if (!action || s.ending) return;
        const next=C.settle(s,{action,ration,reply});
        cue=crossingCue(s,next);
        s=next;
        save();
        choosePort(s.at);
        ration='regular';
        reply='';
        const record=s.log.at(-1);
        message=record.title+(changes(record)?' · '+changes(record):'');
        if (record.answer) message+=' — '+record.answer;
        break;
      }
      case 'send':
      case 'skip': {
        if (!C.shore(s) || (cv==='send' && !reply)) return;
        s=C.settle(s,{action:'listen',reply:cv==='send'?reply:''});
        save();
        message=s.log.at(-1).notes.join(' ');
        reply='';
        cue=cv==='send'?'reply':'signal';
        if (!C.shore(s)) tab='chart';
        break;
      }
      case 'export': {
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([C.pack(s)],{type:'application/json'}));
        a.download='icebound-watch-'+s.turn+'.json';
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),10000);
        return;
      }
      case 'import': file.click(); return;
      case 'reset': pending=null; tab='reset'; break;
      case 'replace':
        unreadable=false;
        s=tab==='restore'?pending:C.start();
        pending=null;
        save();
        choosePort(s.at);
        ration='regular';
        reply='';
        break;
      default:return;
    }
    if(cue) sounds.play(cue,s);
    else if(cv!=='sound') WinterSound.play('tap');
    render(message);
    if (['confirm','replace','tab','back','reset','send','skip'].includes(cv)) {
      window.scrollTo(0,0);
      const heading=root.querySelector('h2');
      if (heading) {
        heading.tabIndex=-1;
        heading.focus({preventScroll:true});
      }
    } else if (e.detail && (cv==='port' || cv==='order') && window.matchMedia('(max-width:820px)').matches) {
      root.querySelector('.cv-command')?.scrollIntoView({block:'nearest'});
    }
  });
  root.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.key.toLowerCase()==='m') {
      e.preventDefault();
      toggleSound();
      render();
    } else if (e.key==='Escape' && tab!=='chart') {
      e.preventDefault();
      root.querySelector('[data-cv="tab"][data-id="chart"]').click();
    }
  });
  window.addEventListener('hashchange',switchSeason);
  switchSeason();
})();
