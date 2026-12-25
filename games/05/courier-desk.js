/* Plot the observer's dispatch and the foreign receiver on one calendar.
   The player can set a future alarm without aging all the other worlds. */
(function(root){
  'use strict';
  const C=Chorus,Q=Couriers,U=Universe;
  const labels={building:'Fitting the sail',crossing:'Under sail',landed:'At destination',lost:'Unanswered',
    speak:'New beacon',keep:'Private memory',divide:'Twin voices',relic:'Silent artifact'};
  const endings={
    reef:['A wet spiral on the stone expands and contracts. Every seventh breath tastes of home.',
      'A little pool draws a lid of stone over itself. The water underneath will always have an inside.',
      'Two currents meet at the mouth of a river. Neither bank has the same name for the sea.'],
    unlit:['One lamp goes out. Another takes up the gap. A whole orbit learns how to say “I am here” without a single extra photon.',
      'A round shadow falls into a crater whose floor never sees the sun. The shadow has found a season that lasts.',
      'Two small eclipses cross in an empty sky. Each says the other is the moon.'],
    tides:['A bell under the new ice rehearses the day of its arrival. Its first note is the sound of the hatch closing behind it.',
      'The ice remembers a bell that has yet to ring. A warm pocket in the roof keeps that day from coming too soon.',
      'The echoes return in opposite orders. In one pool the voyage begins. In the next, it has always just ended.'],
    kites:['The skin fills with foreign air. Its first word lasts as long as it takes the wind to circle the planet.',
      'A folded sky comes to rest in the eye of a storm. A thousand migrations will fit inside its one still hour.',
      'One half of the sky moves east, the other west. Every time they meet, they touch their empty sleeves.'],
    glass:['A tiny red glint and a green one argue over the same basalt shadow. On the third day it begins to vote.',
      'The reflection turns its pane against the stone. The entire meeting fits behind a grain of sand.',
      'Two panes lean away from each other. In the space between, a third point of view appears.'],
    salt:['A fine white line comes over the horizon. An ocean away a mouth is trying to pronounce the word for rain.',
      'The seed takes a single drop and seals itself. All the weather it needs is inside now.',
      'Two sharp tastes arrive at the same time. One means that a daughter has been born. The other means that she has gone.']
  };
  const reached=p=>['speak','keep','divide','relic'].includes(p.phase);
  const number=n=>n.toLocaleString('en-US');
  const destination=p=>p.target.name;
  function report(p){
    if(p.phase==='relic')return 'The last answering pulse is gone. The shell still bears the imprint of your signal.';
    if(reached(p))return endings[p.key][['speak','keep','divide'].indexOf(p.phase)];
    if(p.phase==='lost')return 'The receiver has shut. A craft that carried an entire way of thinking is now a quiet point of metal.';
    if(p.order)return 'A pulse is scheduled. Its effect can only be read here after light crosses back from '+destination(p)+'.';
    if(p.phase==='landed')return 'There is a new object here. Light has taken time to cross back. Its listening window may already be over.';
    return p.origin.name+' is sending '+p.design.cargo+' toward '+destination(p)+'. The receiver will wake only on arrival.';
  }
  function entry(a,p){
    const time=a.view.now;
    const goal=p.contact+p.lag;
    const note=reached(p)||p.phase==='lost'?labels[p.phase]:
      p.order?'Pulse planned · '+number(Math.max(0,goal-time))+' yr to receipt':
      p.landing+p.lag>U.END?'Beyond the survey':time>Q.deadline(p)?'Last launch date passed':time===Q.deadline(p)?'Last year to signal':'Aim within '+number(Q.deadline(p)-time)+' yr';
    return a.action('courier',`<span class="courier-mini">${RelayArt.seal(p.key,3)}</span>
      <span class="courier-copy"><strong>${p.design.title}</strong><small>${p.origin.name} → ${destination(p)} · ${note}</small></span>${icon('arrow')}`,'courier-link',p.key);
  }
  function list(a,key){
    const plans=Q.observe(a.model,a.view,true).filter(p=>!key||key===p.key);
    if(!plans.length)return '';
    return `<section class="courier-list"><div class="kicker amber">${icon('route')} Inheritance · ${key?'deep time':plans.length+' under study'}</div>
      ${plans.map(p=>entry(a,p)).join('')}</section>`;
  }
  function routeArt(p,now){
    const rng=U.random('sail '+p.key);
    const color=RelayArt.colors[p.key];
    const sky=Array.from({length:85},()=>`<circle cx="${Math.round(600*rng())}" cy="${Math.round(151*rng())}" r="${.25+rng()*1.1}" opacity="${rng()*.7+.15}"/>`).join('');
    const fraction=Math.min(1,Math.max(0,(now-p.launch)/p.travel));
    const x=75+446*fraction,y=82-160*fraction*(1-fraction);
    const rings=Array.from({length:7},(_,i)=>`<path d="M470 ${75+i*3}q54 ${19-i*5} 102 -4" opacity="${.32+i*.065}"/>`).join('');
    const trail=Array.from({length:8},(_,i)=>`<path d="M-23 -22Q${14+i*2} 0 -23 22" stroke-width=".8" opacity="${.34+i*.08}"/>`).join('');
    return `<svg class="courier-sky" viewBox="0 0 600 154" role="img" aria-label="Estimated journey from ${p.origin.name} to ${p.target.name} · ${Math.round(fraction*100)} percent">
      <defs>
        <radialGradient id="courier-heat" cx="30%" cy="28%" r="75%"><stop stop-color="#fff5ce"/><stop offset=".52" stop-color="${color}"/><stop offset=".77" stop-color="#30506b"/><stop offset="1" stop-color="#090e1b"/></radialGradient>
        <radialGradient id="courier-orbit" cx="14%" cy="26%" r="78%"><stop stop-color="${color}"/><stop offset=".6" stop-color="#284969"/><stop offset="1" stop-color="#080f21"/></radialGradient>
        <clipPath id="courier-clip"><circle cx="521" cy="82" r="32"/></clipPath>
      </defs>
      <g fill="#e1faff">${sky}</g><circle cx="75" cy="82" r="24" fill="url(#courier-heat)"/>
      <circle cx="521" cy="82" r="32" fill="url(#courier-orbit)"/>
      <g fill="none" stroke="${color}"><path d="M75 82Q298 2 521 82" opacity=".8" stroke-dasharray="3 5"/>
        <g clip-path="url(#courier-clip)" transform="rotate(-12 521 82)">${rings}</g>
        <circle cx="521" cy="82" r="35" stroke-width="1" opacity=".5"/>
        <circle cx="75" cy="82" r="29" stroke-dasharray="1 4"/>
        <g transform="translate(${x} ${y}) rotate(${(fraction-.5)*38})">
          <path d="M-23-22L17 0L-23 22Z" fill="#162137" fill-opacity=".92"/>
          ${trail}<path d="M-23-22L-7 0L-23 22M-23 0H19"/><circle cx="17" r="3" fill="#fff5cd"/>
        </g></g>
      <g text-anchor="middle" fill="#c7dce9" font-size="15" font-family="monospace">
        <text x="75" y="136">${p.origin.name}</text><text x="521" y="136">${p.target.name}</text>
        <text x="298" y="118" fill="${color}">${number(p.distance)} ly · ${p.design.speed}% c</text>
      </g></svg>`;
  }
  function create(a,p){
    const {action:btn,fmt,$}=a,{foot,modal}=p;
    const lookup=key=>Q.observe(a.model,a.view,true).find(c=>c.key===key);
    const back=key=>btn('contact-site',icon('left')+' Correspondence','text-button',key);
    function open(key){
      const c=lookup(key);
      if(!c){p.open('contact-hub');return;}
      const deadline=Q.deadline(c);
      const t=a.view.now,known=reached(c),late=t>deadline;
      const beyond=c.landing+c.lag>U.END;
      const locked=t<C.lastSent(a.view);
      const waiting=c.order&&!known,retune=waiting&&t<c.order.sent;
      const canAim=!beyond&&!locked&&!late&&(!c.order||retune);
      const modes={speak:'A public voice',keep:'A sealed memory',divide:'Two independent voices'};
      const receipt=c.contact+c.lag;
      const see=btn('courier-map','Locate '+c.target.name,'secondary',key);
      const arrival=waiting&&receipt<=U.END?btn('courier-receipt','Jump to receipt '+icon('step'),'primary',key):'';
      const review=late&&!c.order?btn('courier-early','Revisit the forecast','primary',key):'';
      const cause={
        voice:'The beacon powers a long watch. Even a signal sent when you first see the landing can arrive in time.',
        link:'A private link gave the archive a second launch site. Its two listening windows lead to different lives.',
        shelter:'The refuge chose the nearest compatible world and a short, private listening window.',
        fracture:'The division left two receivers on one sail. Each opens at a different time. Only one can be awakened.'
      }[c.kind];
      const timing=`<div class="courier-windows">${c.windows.map((w,i)=>`<div><strong>${modes[w.mode]}</strong>
        <span>${fmt(w.open)}–${fmt(w.close-1)}</span>
        ${canAim&&t<w.close-c.lag&&w.open-c.lag<=deadline?`<button type="button" class="text-button accent" data-aim="${i}">Align ${icon('target')}</button>`:''}</div>`).join('')}</div>`;
      const aim=`<section class="courier-aim"><label for="courier-year">Send from the observer <output id="courier-dispatch"></output></label>
        <div class="courier-gauge"><div id="courier-bands"></div><input id="courier-year" type="range" step="1" aria-describedby="courier-result"></div>
        <p id="courier-result" role="status" aria-atomic="true"></p></section>`;
      const result=known?`<p class="courier-final">${report(c)}</p>
        <p class="fine">The imprint lasts ${fmt(c.lifetime/U.MY)} million years. Earlier refuges extend it by five million each.</p>`:'';
      const notes=beyond?'This crossing will outlast the survey.':locked?'Later choices are preserved. Resume at the latest dispatch, or branch from here.':
        late&&!c.order?'The last viable pulse had to leave by '+fmt(deadline)+'. You can revisit its first forecast.':
        waiting?(c.order.sent>t?'Scheduled for ':'Sent in ')+fmt(c.order.sent)+'. Confirmation is due in '+fmt(receipt)+'.':'';
      const actions=canAim?`<button class="primary" type="button" id="courier-send" disabled>${retune?'Retune':'Schedule pulse'}</button>`:'';
      modal('courier',icon('route')+' Inheritance · '+labels[c.phase],c.design.title,`
        ${result||`<p class="intro">${report(c)} ${cause}</p>`}
        ${routeArt(c,t)}
        <p class="fine">Estimated route · Launch ${fmt(c.launch)} · Landing ${fmt(c.landing)}. We first see it ${fmt(c.lag)} years later.</p>
        <div class="kicker amber">Listening years at ${c.target.name}</div>
        ${timing}
        ${canAim?aim:''}
        ${notes?`<p class="fine">${notes}</p>`:''}
        ${c.order?btn('contact-change','Try a different pulse in a new history','text-button accent','pulses:'+a.view.pulses.indexOf(c.order)):''}
        ${locked?ContactArchive.options(a):''}
        ${foot(back(key)+see+arrival+(!locked&&!beyond?review:'')+actions)}
        ${c.expired?btn('courier-receipt','Revisit the first imprint '+icon('arrow'),'text-button accent',key):known&&c.contact+c.lifetime+c.lag<=U.END?btn('courier-last','Visit its first silent year '+icon('arrow'),'text-button accent',key):''}`,'wide');
      if(!canAim)return;
      const slider=$('courier-year'),out=$('courier-dispatch'),summary=$('courier-result'),send=$('courier-send');
      const lo=Math.max(t,c.landing-2*c.lag),hi=Math.max(lo+1,Math.min(U.END-2*c.lag,c.finish+Math.ceil(c.lag*.5)));
      slider.min=lo;slider.max=hi;slider.value=c.order?.sent??Math.max(lo,c.landing+c.lag);
      const place=yr=>100*(yr-lo)/(hi-lo);
      $('courier-bands').innerHTML=c.windows.map(w=>{
        const begin=Math.max(lo,w.open-c.lag),end=Math.min(hi,w.close-c.lag);
        return end>begin?`<i style="left:${place(begin)}%;width:${place(end)-place(begin)}%"></i>`:'';
      }).join('');
      function read(){
        const sent=slider.valueAsNumber,hit=Q.catchAt(c,sent);
        const reason=hit?modes[hit.mode]:sent+c.lag<c.landing?'Too early':sent+c.lag>=c.finish?'Too late':'Between windows';
        out.textContent=fmt(sent);
        summary.textContent='Light reaches '+c.target.name+' in '+fmt(sent+c.lag)+' · '+reason;
        summary.className=hit?'accent':'warning';
        send.disabled=!hit||sent>deadline||sent===c.order?.sent;
        slider.setAttribute('aria-valuetext','Send '+fmt(sent)+'. '+summary.textContent);
      }
      slider.oninput=read;
      $('dialog').querySelectorAll('[data-aim]').forEach(button=>button.onclick=()=>{
        const w=c.windows[Number(button.dataset.aim)];
        slider.value=Math.min(deadline,Math.max(lo,Math.floor((w.open+w.close-1)/2)-c.lag));read();
      });
      send.onclick=()=>{
        if(send.disabled||!send.isConnected)return;
        if(!Q.queue(a.model,a.view,key,slider.valueAsNumber))return;
        a.render();a.save(true);a.cue('lock');open(key);
      };
      read();
    }

    function visit(key,when){
      const c=lookup(key);if(!c)return;
      if(when==='map'){
        p.close();a.select(c.target.id,true);return;
      }
      const date=when==='early'?c.announced:when==='last'?c.contact+c.lifetime+c.lag:c.contact+c.lag;
      if(date>U.END)return;
      a.go(date,true,true);a.select(c.target.id,true);a.save(true);
      if(when==='receipt')a.cue('solve');
      open(key);
    }
    function manifests(){
      const plans=Q.observe(a.model,a.view,true);
      if(!plans.length)return p.open('contact-hub');
      const open=plans.filter(c=>!c.order&&a.view.now<=Q.deadline(c)&&c.landing+c.lag<=U.END)
        .sort((a,b)=>Q.deadline(a)-Q.deadline(b));
      const first=open[0];
      const advice=first?'The first receiver to close is bound for '+first.target.name+'. A signal must leave by '+fmt(Q.deadline(first))+'.':
        plans.some(c=>c.order&&!c.accepted)?'Waiting for a pulse to reach its destination. You can retune a pulse until it leaves.':
        'Read the imprints or return to an earlier forecast to branch from it.';
      modal('couriers',icon('route')+' Contact · Deep time','Inheritance',`
        <p class="intro">Each completed correspondence sends one physical archive. A new mind can wake at its destination if a pulse reaches it during a listening window.</p>
        <p class="fine">${advice}</p>
        ${list(a)}
        ${foot(btn('contact-hub',icon('left')+' All minds','text-button')+
          (first?btn('courier','Aim for '+first.target.name+' '+icon('arrow'),'primary',first.key):btn('close','View galaxy','secondary')))}`,'wide');
    }
    function first(key){
      const c=Q.observe(a.model,a.view,false).find(plan=>plan.key===key);
      if(!c)return;
      a.go(c.announced,true,true);open(key);
    }
    return {courier:open,couriers:manifests,'courier-forecast':first,'courier-map':key=>visit(key,'map'),'courier-receipt':key=>visit(key,'receipt'),
      'courier-early':key=>visit(key,'early'),'courier-last':key=>visit(key,'last')};
  }
  function history(a,s){
    if(a.data.mode!=='contact')return '';
    const c=Q.observe(a.model,a.view).find(e=>e.target.id===s.id);
    if(!c)return '';
    const {action:btn,fmt}=a;
    const rows=[['Sail leaves '+c.origin.name,c.launch,c.origin.delay],['Receiver lands',c.landing,c.lag]];
    if(c.order)rows.push(['Wake pulse arrives',c.contact,c.lag]);
    if(c.accepted)rows.push(['Imprint ends',c.contact+c.lifetime,c.lag]);
    return `<section class="finding"><div class="kicker amber">${icon('route')} Inheritance · ${labels[c.phase]}</div>
      <p>${report(c)}</p>${rows.filter(([,yr,lag])=>a.view.now>=yr+(a.view.received?lag:0)).map(([title,at,lag])=>
        `<div class="dates">${title} ${btn('history-at','Source '+fmt(at),'time-link',at)}
          ${at+lag<=U.END?btn('history-arrival','Seen '+fmt(at+lag),'time-link',at+lag):''}</div>`).join('')}
      ${a.view.now>=c.announced?btn('courier','Open archive '+icon('arrow'),'text-button accent',c.key):''}</section>`;
  }
  root.CourierDesk={create,list,history,labels,report,reached};
})(globalThis);
