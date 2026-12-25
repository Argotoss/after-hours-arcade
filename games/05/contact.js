/* First contact. The same galactic clock drives every instrument. */
(function(root){
  'use strict';
  const C=Chorus, ports=MindPorts;
  const borrowed={
    unlit:['Another shadow can cross the rim without tearing it.','Two children can leave with a shared way back.','A stranger can carry words even if every road is closed.'],
    reef:['Pour without emptying the source shell.','Hold back one drop in every shell you pour.','Pour without letting the marked name run dry.'],
    salt:['A second tongue can hide a public cry or keep a family together.','A second tongue can keep a divided colony together or carry a private bud.','A second tongue changes who will hear the child.'],
    glass:['A distant dissenter can sign when all three panes agree.','An erased vote can survive on a foreign pane.','Distant glass can hold two separated minds together.'],
    kites:['Bank an extra drop of rain for the next feeding.','Feed the flocks one extra drop of rain.','A foreign wind adds one unit of lift.'],
    tides:['A second bell reveals the midwater mooring at once.','Two bells can turn a weapon into a rescue.','The second bell lets you change a single nursery at a time.']
  };
  function create(a,p){
    const {action:btn,fmt,escape:esc,$,U}=a;
    const {modal,close,foot}=p;
    const state=()=>C.observe(a.model,a.view,true);
    const entries=()=>C.keys.filter(key=>ports[key]);
    const station=key=>a.model.stars[C.sites[key]];
    const seal=(key,count)=>RelayArt.seal(key,count);
    function incoming(key){
      const links=state().nodes[key].inbound;
      if(!links.length)return '';
      const latest=links.at(-1);
      return `<details class="relay-reception">
        <summary>${icon('route')} Inbound from ${latest.from.name}${links.length>1?' and '+(links.length-1)+' more':''}</summary>
        ${links.slice().reverse().map(e=>`<div><span class="kicker amber">${e.from.name} → ${e.peer.name} · ${fmt(e.confirmed)}</span>
        <p>${RelayStories.bridge(e)}</p></div>`).join('')}</details>`;
    }
    const speaker=()=>btn('contact-sound',icon(a.audible?'sound':'mute'),'icon-button relay-speaker','',
      'aria-pressed="'+a.audible+'" title="Toggle sound" aria-label="Toggle sound"');
    async function sound(){
      const el=$('dialog').querySelector('.relay-speaker');
      if(!el)return;
      el.disabled=true;
      const before=a.audible;
      await a.toggleSound();
      if(!el.isConnected)return;
      el.setAttribute('aria-pressed',String(a.audible));
      el.innerHTML=icon(a.audible?'sound':'mute');el.disabled=false;
      if(!before&&!a.audible){
        const note=document.createElement('span');note.className='fine';note.setAttribute('role','status');
        note.textContent='Audio unavailable. The visual reading includes every clue.';el.replaceWith(note);
      }
    }
    const back=()=>btn('contact-hub',icon('left')+' All minds','text-button');
    const map=()=>btn('close','View galaxy','secondary');
    const stats=n=>`<div class="relay-counts">${Object.entries(n).map(([k,v])=>`<span><b>${v}</b> ${k}</span>`).join('')}</div>`;
    const mast=(key,round)=>icon('radio')+' '+station(key).name+' · '+fmt(station(key).delay)+' ly · '+round+' / 3';
    function enter(target){
      const changing=a.data.mode!=='contact';
      if(changing){
        a.data.contact.previous=a.data.mode;
        a.data.mode='contact';a.load(a.data,true);
      }
      if(target==='witness'){p.open('witness');return;}
      if(C.keys.includes(target)){site(target);return;}
      if(changing&&!a.view.log.length){instrument('unlit');return;}
      hub();
    }
    function radio(){
      const settings=C.config;
      p.fork(settings,{seed:settings.seed,params:{...settings.params,window:.1}});
    }
    function exit(){
      close();a.data.mode=a.view.previous;a.load(a.data,true);
    }
    function hub(){
      const sky=state(),{events,returned,network,waiting,unread,nodes}=sky;
      const transfers=Couriers.observe(a.model,a.view,true);
      const navigation=a.view.log.length||a.data.contactBackup?`<nav class="relay-shortcuts" aria-label="Contact records">
        ${a.view.log.length?btn('contact-log',icon('history')+' Dispatches','text-button'):''}
        ${returned?btn('listening',icon('wave')+' Would we hear them?','text-button','hub'):''}
        ${transfers.length?btn('couriers',icon('route')+' Inheritance · '+transfers.length,'text-button'):''}
        ${a.data.contactBackup?btn('contact-compare',icon('swap')+' Compare histories','text-button'):''}
      </nav>`:'';
      const sites=entries().map(key=>{
        const log=events.filter(e=>e.key===key),last=log.at(-1),waiting=last&&!last.home;
        const gift=log.length<3?C.available(sky,key).length:0;
        const hint=waiting?fmt(last.arrived-a.view.now)+' yr to reply':last&&!last.seen?'New reply · '+log.length+' / 3':log.length?log.length+' / 3 · Read reply':'Open instrument';
        return btn('contact-site',`${seal(key,nodes[key].visible.length)}<span class="kicker">${station(key).name} · ${fmt(station(key).delay)} ly</span>
          <strong>${esc(ports[key].title)}</strong><small>${esc(ports[key].intro)}</small>
          <span class="relay-status">${hint} ${icon('arrow')}${gift?`<span title="Available to borrow">${icon('route')} ${gift} ${gift===1?'echo':'echoes'}</span>`:''}</span>`,
          'relay-site'+(last&&last.home&&!last.seen?' new':'')+(waiting?' awaiting':''),key);
      }).join('');
      modal('contact-hub',icon('radio')+' Contact · '+fmt(a.view.now)+' yr','The listening sea',`
        ${RelayClock.inbox(a)}
        ${navigation}
        ${!returned?'<p class="intro">Here, minds survive long after radio falls quiet. Borrow their senses to answer them. Every exchange takes at least two light crossings. Other minds can hear from you while you wait.</p>':''}
        ${stats(network)}
        ${network.voices?`<p class="fine">${sky.shining} of ${network.voices} annual beacons still lit in received light.</p>`:''}
        <div class="relay-projects">${Witness.link(a)}${KilnDesk.link(a)}</div>
        <div class="relay-options"><span>${returned} ${returned===1?'reply':'replies'} received · ${waiting.length} in flight</span>
        ${unread.length?btn('contact-site',unread.length+' unread · '+unread[0].from.name+' '+icon('arrow'),'text-button accent',unread[0].key):waiting.length?btn('contact-arrive','Next reply · '+waiting[0].from.name+' '+icon('step'),'text-button accent',waiting[0].key):''}</div>
        <div class="relay-list">${sites}</div>
        ${ContactArchive.options(a,false)}
        <p class="fine">This parallel survey has its own clock and transmissions. Your cases and sandbox stay where you left them.</p>
        ${foot(btn('contact-exit',icon('left')+' Return to '+(a.view.previous==='case'?'investigation':'sandbox'),'text-button')+map())}`,'wide');
    }
    function report(id){
      const sky=state(),e=sky.events[Number(id)];
      if(!e?.connected)return hub();
      const transit=e.joined-e.act,recipient=sky.nodes[e.peerKey];
      const ready=!sky.future&&a.view.now<=C.latest&&recipient.sent.length<3&&!recipient.waiting&&C.available(sky,e.peerKey).includes(e);
      modal('contact-report',icon('route')+' Confirmed link · '+fmt(e.confirmed),
        e.from.name+' → '+e.peer.name,`
        <section class="relay-letter">${seal(e.peerKey,1)}
          <div class="kicker amber">${esc(e.choice)} · One-way channel</div>
          <blockquote>${RelayStories.bridge(e)}</blockquote>
          <small>${fmt(transit)} yr between worlds · ${fmt(e.peer.delay)} yr for confirmation</small>
        </section>
        <p class="intro">A tablet can now travel straight from ${e.from.name} to ${e.peer.name} without passing through the observer or naming its passengers in public.</p>
        ${ready?`<p class="relay-gift">${e.peer.name} can borrow this echo once. ${borrowed[e.peerKey][recipient.sent.length]} ${btn('contact-borrow','Try the echo '+icon('arrow'),'text-button accent',e.index)}</p>`:''}
        <p class="fine">The channel opened in ${fmt(e.joined)}. Its confirmation reached us ${fmt(e.confirmed-e.arrived)} years after the first reply.</p>
        ${foot(back()+btn('contact-site','Visit '+e.peer.name,'secondary',e.peerKey)+btn('kiln','Plan a route '+icon('arrow'),'primary'))}`);
    }
    function site(key){
      const log=state().events.filter(e=>e.key===key);
      if(!log.length){instrument(key);return;}
      for(const row of log)if(row.home)a.view.seen|=1<<row.index;
      a.select(C.sites[key],true);
      a.save(true);
      const e=log.at(-1);
      const connection=x=>!x.peer?'':`<div class="relay-join">
        ${x.connected?'Link confirmed by '+x.peer.name:'Confirmation from '+x.peer.name+' in '+fmt(x.confirmed-a.view.now)+' yr'}
        ${x.connected?btn('contact-report','Trace link '+icon('arrow'),'text-button accent',x.index):btn('contact-confirm','Receive confirmation','text-button accent',x.index)}
        ${x.connected?`<p>${RelayStories.bridge(x)}</p>`:''}
      </div>`;
      const line=log.filter(x=>x.home).reverse().map((x,i)=>`<section class="relay-letter">${seal(key,log.filter(t=>t.home).length-i)}<div class="kicker">${esc(x.choice)} · ${fmt(x.arrived)}</div>
        <blockquote>${esc(x.message)}</blockquote>${Impressions.figure(x)}<small>${C.names[x.kind]}${x.peer?' → '+x.peer.name:''} · ${fmt(x.arrived-x.sent)} yr round trip${x.kind==='voice'?' · Up to '+fmt(C.beaconYears(x))+' annual flashes':''}</small>${x.donor?`<p class="relay-gift">${icon('route')} Borrowed from ${x.donor.name} · A private return path is open.</p>`:''}${connection(x)}</section>`).join('');
      const now=a.view.now,pct=(now-e.sent)/(e.arrived-e.sent)*100;
      const flight=`<div class="relay-flight"><span class="kicker">${esc(e.choice)}</span>
        <h3>${fmt(e.arrived-now)} years to reply</h3><div class="relay-beam"><i style="width:${pct}%"></i></div>
        <p>Expected phase · ${now<e.landed?'Outbound · your signal is still crossing the dark.':now<e.act?'At the receiver · a reply is taking shape.':'Return crossing · too soon to read the answer.'}</p>
        <small>Out ${fmt(e.from.delay)} yr · Thought ${fmt(e.wait)} yr · Back ${fmt(e.from.delay)} yr</small>
        <div>${btn('contact-trace',icon('light')+' See the change at its source','text-button accent',e.index)}</div></div>`;
      const ending=RelayStories.epilogue(log);
      const closing=ending?`<aside class="relay-coda"><div class="kicker amber">The last impression · ${e.from.name}</div>
        <p>${ending}</p></aside>`:'';
      const kiln=e.home&&new Set(state().events.filter(x=>x.home).map(x=>x.key)).size>=3?KilnDesk.link(a):'';
      const evidence=e.home?Witness.link(a):'';
      const disclosures=KilnDesk.notices(a,key,true).map(item=>`<p class="kiln-index">${item.note}</p>`).join('');
      const projects=kiln||evidence?'<div class="relay-projects">'+evidence+kiln+'</div>':'';
      const control=!e.home?btn('contact-arrive','Jump to reply '+icon('step'),'primary',key):log.length<3?btn('contact-write','Answer again '+icon('arrow'),'primary',key):btn('contact-hub','Other minds '+icon('arrow'),'primary');
      modal('contact-site',mast(key,log.length),esc(ports[key].title),(!e.home?flight:'')+CourierDesk.list(a,key)+line+closing+disclosures+incoming(key)+projects+
        `<div class="relay-record-controls">${btn('contact-log',icon('history')+' Dispatches','text-button')}
        ${btn('contact-change','Try another choice','text-button',e.index)}</div>`+foot(back()+map()+control),'wide');
    }
    function borrow(id){
      const e=state().events[Number(id)];
      if(!e?.connected)return hub();
      instrument(e.peerKey,e.index);
    }
    function instrument(key,chosen,peerKey){
      if(!ports[key])return hub();
      a.select(C.sites[key],true);
      const sky=state(),{events,network,future}=sky,log=events.filter(e=>e.key===key),s=station(key);
      if(log.length===3||log.some(e=>!e.home))return site(key);
      if(future||a.view.now<C.start||a.view.now>C.latest){
        const lateOrder=C.lastSent(a.view)>C.latest;
        const help=lateOrder?'An archive order was filed after the relays closed. Branch at the last sending year to continue with the original intact.':
          'Resume at your latest order to continue, or branch before a recorded decision.';
        modal('contact-past',icon('clock')+' Contact',future?'Earlier in the record':'Outside the sending window',
          `<p>${help} Relays open in year ${fmt(C.start)} and close in ${fmt(C.latest)}.</p>`+
          ContactArchive.options(a)+foot(back()+(lateOrder?map():btn('contact-resume','Resume contact','primary',key))));
        return;
      }
      const peers=entries().filter(k=>k!==key).sort((x,y)=>U.distance(station(x),s)-U.distance(station(y),s));
      const gifts=C.available(sky,key),echo=gifts.find(e=>e.index===chosen);
      const offer=gifts.length?`<section class="relay-gift">
        <label for="mind-borrow">${icon('route')} Borrow a confirmed echo</label>
        <select id="mind-borrow"><option value="">Work alone</option>
          ${gifts.map(e=>`<option value="${e.index}" ${e===echo?'selected':''}>${e.from.name} · ${esc(e.choice)}</option>`).join('')}</select>
        <p>${borrowed[key][log.length]} A borrowed echo opens a private path back to its sender when the reply arrives. Changing this setting resets the unsent instrument. Each echo can be sent once.</p>
      </section>`:'';
      modal('contact-write',mast(key,log.length+1),esc(ports[key].title),`
        <p class="intro">${esc(ports[key].intro)}</p>
        <div class="relay-route-head"><span class="relay-tools">${back()}${speaker()}</span>
        <label class="relay-peer">Link target
          <select id="mind-peer">${peers.map(k=>`<option value="${k}">${station(k).name} · ${fmt(U.distance(s,station(k)))} ly</option>`).join('')}</select>
        </label></div>
        ${offer}${incoming(key)}<div id="mind-desk"></div>
        <p class="fine">If this exchange opens a peer link, it will travel to the selected target. A reply is never instant. You can jump to its arrival.</p>
        ${foot(back()+map())}`,'wide');
      const host=$('mind-desk');
      if(peers.includes(peerKey))$('mind-peer').value=peerKey;
      if(gifts.length)$('mind-borrow').onchange=event=>{
        const choice=event.target.value;
        instrument(key,choice===''?undefined:Number(choice),$('mind-peer').value);
        $('mind-borrow')?.focus({preventScroll:true});
      };
      const context={echo:echo?{from:echo.from.name,key:echo.key}:null,round:log.length,site:s.name,year:a.view.now,delay:s.delay,network,
        state:JSON.parse(JSON.stringify(log.at(-1)?.state||{})),
        send(payload){
          if(!host.isConnected||a.data.mode!=='contact')return;
          const record=C.prepare(a.model,a.view,key,payload,$('mind-peer').value,echo?.index);
          if(!record){
            modal('contact-error',icon('radio')+' Contact','The signal stayed here',
              '<p>The instrument could not seal this exchange. Your earlier dispatches are intact.</p>'+foot(back()+btn('contact-write','Reopen instrument','primary',key)));
            return;
          }
          a.view.log.push(record);a.save(true);a.render();a.cue('select');site(key);
        }};
      ports[key].mount(host,context);
      host.addEventListener('input',event=>{
        const el=event.target;
        if(el.type==='range')a.cue('touch',{key,position:(Number(el.value)-Number(el.min))/(Number(el.max)-Number(el.min))});
      });
      host.addEventListener('click',event=>{
        if(!host.isConnected)return;
        const el=event.target.closest('button');
        if(!el)return;
        const keys=Array.from(host.querySelectorAll('button'));
        a.cue('touch',{key,position:keys.indexOf(el)/Math.max(1,keys.length-1)});
      });
    }
    function arrive(key){
      const e=state().waiting.find(e=>e.key===key);
      if(e)a.go(e.arrived,true,true);
      site(key);
    }
    function resume(key){
      const last=C.lastSent(a.view);
      if(last>C.latest)return p.open('contact-change','gate');
      a.go(last,true,true);site(key);
    }
    return {contact:enter,'contact-borrow':borrow,'contact-report':report,'contact-radio':radio,'contact-sound':sound,'contact-exit':exit,'contact-hub':hub,'contact-site':site,'contact-arrive':arrive,'contact-write':instrument,'contact-resume':resume};
  }
  function reading(node,received,listed){
    const e=node.sent.at(-1), done=node.visible.length;
    const label={reef:'Tidal pressure',unlit:'Missing light',glass:'Optical dissent',kites:'Wing tension',salt:'Salt memory',tides:'Reverse echo'}[node.key];
    let button='Open instrument',body=ports[node.key].intro;
    if(e){
      if(!e.home){
        button='Track reply';
        body=e.visible?C.names[e.kind]+' at the source. Its words are still crossing the dark.':
          'Sent “'+e.choice+'”. The reply has not reached us. You can listen elsewhere while you wait.';
      }else{
        button=done===3?'Read correspondence':'Read reply';
        body=done===3?'Three exchanges complete. '+C.names[e.kind]+' was the last change here.':e.message;
      }
    }else if(node.inbound.length){
      body=node.inbound.at(-1).from.name+' sent this world a link. '+body;
    }
    if(node.visible.at(-1)?.kind==='voice'){
      body+=node.beacon?' Its annual beacon is still visible.':' Only a recording of its beacon remains.';
    }
    if(listed)body+=' Its home address is public.';
    return {button,label,body,tag:(received?'Heard ':'Source ')+done+'/3'};
  }
  function dossier(a,relay,s,radio){
    if(!relay||a.view.now<C.start)return null;
    const key=C.keyAt(s.id);
    if(key&&ports[key]){
      const impression=reading(relay.nodes[key],a.view.received,relay.publicHomes.has(key));
      const shining=relay.nodes[key].beacon;
      return {...impression,icon:'radio',status:shining?'Beacon lit':radio?'Radio live':'Radio quiet',
        action:'contact-site',value:key,lit:shining||radio};
    }
    if(s.id===1){
      return {...relay.chamber,icon:'star',label:'Firing chamber',lit:relay.chamber.fired&&!relay.chamber.late};
    }
    const c=relay.couriers.find(plan=>plan.target.id===s.id);
    if(!c)return null;
    const known=a.view.now>=c.announced;
    return {label:'Deep archive',tag:a.view.received?'Received':'Actual',icon:'route',
      status:CourierDesk.labels[c.phase],body:CourierDesk.report(c),lit:c.accepted&&!c.expired,
      action:known?'courier':'courier-forecast',button:known?'Open archive':'Jump to forecast',value:c.key};
  }
  function draw(g,w,h,node){
    const {key,visible}=node,n=visible.length;
    const ink={reef:'#92f1ed',unlit:'#ffc77f',tides:'#a7dbff',salt:'#ffc5da',kites:'#f9a88a',glass:'#cdb8ff'}[key];
    g.lineWidth=1;g.strokeStyle=ink+'2b';
    for(let i=1;i<6;i++){g.beginPath();g.moveTo(0,h*i/6);g.lineTo(w,h*i/6);g.stroke();}
    if(n){Impressions.plot(g,w,h,visible.at(-1));return;}
    const tau=Math.PI*2;
    for(let i=0;i<Math.floor(w/2);i++){
      const x=2*i+1,t=x/w, f=t*(4+n)*tau;
      const shape={
        unlit:(Math.abs(t-.34)<.085||Math.abs(t-(.72-.04*n))<.085) ? .015 : .58+.29*Math.sin(f*4)**2,
        reef:.1+.78*Math.abs(Math.cos(t*5*Math.PI))**3,
        glass:.1+.8*Math.abs((t*(4+n)%1)-.5)*2,
        kites:.1+.7*Math.abs(Math.cos(f*.5))*(.5+.45*Math.sin(f*.19)),
        salt:.13+.72*Math.pow(1-t*(9+n)%1,3),
        tides:.14+.7*(t*(4+n)%1)**2
      }[key];
      const mid=h*(.5+.055*Math.sin(f)),r=shape*h*.46;
      g.strokeStyle=ink;g.globalAlpha=.6+.32*Math.cos(f*2)**2;
      g.beginPath();g.moveTo(x,mid-r);g.lineTo(x,mid);
      g.lineTo(x,mid+r);g.stroke();
    }
    g.globalAlpha=1;
  }
  function invitation(a,key,question){
    if(!key||!ports[key])return '';
    const n=stationName(key);
    const complete=a.data.contact.log.filter(e=>e.key===key).length;
    return a.action('contact',`${RelayArt.seal(key,complete)}
      <span><span class="kicker amber">Parallel survey · ${n}</span>
      <strong>${question||a.escape(ports[key].title)}</strong>
      <small>${complete?'Revisit':'Enter'} Contact · Your current survey stays here</small></span>${icon('arrow')}`,'relay-invitation',key);
  }
  function stationName(key){return Universe.landmarks[C.sites[key]].name;}
  function afterCase(a,reason){
    const choices={
      rare:['reef','If a person lasts only one tide, how would we count them?'],
      disaster:['salt','What is worth saving when memory itself dissolves?'],
      window:['tides','How do you answer someone who hears the last note first?'],
      veil:['unlit','Could an empty patch of light be an invitation?']
    };
    return choices[reason]?invitation(a,...choices[reason]):'';
  }
  function summary(a){
    if(a.data.mode!=='contact')return '';
    const {network:n,waiting,events,shining}=C.observe(a.model,a.view);
    const echoes=events.filter(e=>e.visible&&e.donor);
    const journeys=Couriers.observe(a.model,a.view);
    return `<section class="finding"><div class="kicker amber">${icon('radio')} Contact channels</div>
      <p>${shining} of ${n.voices} beacons still lit · ${n.links} links · ${n.shelters} refuges · ${n.fractures} divisions</p>
      ${echoes.length?`<p>Borrowed paths · ${echoes.map(e=>e.from.name+' → '+e.donor.name).join(' · ')}</p>`:''}
      ${journeys.length?`<p>${journeys.length} archives · ${journeys.filter(c=>c.accepted&&!c.expired).length} awake · ${journeys.filter(c=>c.phase==='lost').length} unanswered</p>`:''}
      <p class="fine">${waiting.length} waiting for an answer. These channels are independent of the original radio survey.</p>
      <div class="relay-record-controls">${a.action('contact-hub','Open contact '+icon('arrow'),'text-button accent')}
        ${a.action('contact-radio','Test radio lifetime','text-button')}</div></section>`;
  }
  function history(a,s){
    const key=C.keyAt(s.id);
    if(a.data.mode!=='contact'){
      const arrived=a.view.now>=s.start+(a.view.received?s.delay:0);
      return key&&arrived&&!a.mask()?invitation(a,key):'';
    }
    if(a.view.now<C.start)return '';
    if(s.id===1)return KilnDesk.history(a);
    if(!key||!ports[key])return '';
    const {escape:esc,action:btn,fmt}=a;
    const node=C.observe(a.model,a.view).nodes[key];
    const rows=node.sent.map(e=>({year:e.sent,text:esc(e.choice),
      note:e.home?esc(e.message)+(e.donor?' · Borrowed from '+e.donor.name+'.':''):e.visible?'The source has changed. Its words are still in flight.':'The receiver is waiting for light.',
      source:e.act,arrival:e.arrived}));
    for(const e of node.inbound)rows.push({year:e.joined,text:'Link from '+e.from.name,
      note:e.confirmed<=a.view.now?RelayStories.bridge(e):'A private channel has opened. Its confirmation is crossing to the observer.',source:e.joined,arrival:e.confirmed});
    rows.push(...KilnDesk.notices(a,key));
    return `<div class="section-heading kicker">First contact · ${esc(ports[key].title)}</div>
      ${rows.length?'<ol class="chronicle">'+rows.sort((x,y)=>x.year-y.year).map(e=>`<li><strong>${e.text}</strong>
      <p>${e.note}</p><div class="dates">${btn('history-at','Source '+fmt(e.source),'time-link',e.source)}
      ${btn('history-arrival','Arrival '+fmt(e.arrival),'time-link',e.arrival)}</div></li>`).join('')+'</ol>':''}
      ${btn('contact-site',icon('radio')+' Open contact','text-button accent',key)}`;
  }
  root.Contact={create,dossier,draw,summary,history,afterCase};
})(globalThis);
