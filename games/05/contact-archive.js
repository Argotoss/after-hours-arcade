/* A historical view is read-only until the player explicitly separates it.
   The displaced survey is kept in a second slot, independent of checkpoints. */
(function(root){
  'use strict';
  const C=Chorus;
  const count=v=>v.log.length+v.letters.length+v.pulses.length;
  function options(a,withLog=true){
    const {action:btn}=a,v=a.view,x=C.observe(a.model,v,true);
    const returnTo=C.lastSent(v);
    return `<section class="relay-record-controls">
      ${x.future||v.now<C.start||v.now>C.latest?`<div class="relay-away">
        <p>${x.future?'You are before a saved dispatch.':'The relays are outside their sending window.'} The original recordings are safe.</p>
        ${v.now!==returnTo?btn('contact-present','Go to last order · '+a.fmt(returnTo),'secondary'):''}
        ${returnTo>C.latest?btn('contact-change','Branch at the last sending year','text-button','gate'):''}
        ${x.future&&v.now>=C.start&&v.now<=C.latest?btn('contact-change','Branch from here','text-button','here'):''}
      </div>`:''}
      ${withLog&&v.log.length?btn('contact-log',icon('history')+' Dispatches · '+count(v),'text-button'):''}
      ${a.data.contactBackup?btn('contact-change',icon('reset')+' Switch histories','text-button','swap'):''}
      ${v.log.length?btn('contact-change','New contact survey','text-button','new'):''}
    </section>`;
  }
  function create(a,p){
    const {action:btn,fmt,escape:esc}=a,{modal,foot}=p;
    const back=()=>btn('contact-hub',icon('left')+' All minds','text-button');
    const station=k=>a.model.stars[C.sites[k]].name;
    function open(){
      const v=a.view,x=C.observe(a.model,v,true);
      const entries=x.events.map(e=>{
        const route=e.peer?`<div class="relay-join">
            ${e.connected?'Confirmed link to '+e.peer.name:'Awaiting '+e.peer.name+' · '+fmt(e.confirmed-v.now)+' yr'}
            ${e.connected?btn('contact-site','Visit '+e.peer.name+' '+icon('arrow'),'text-button accent',e.peerKey):
              btn('contact-confirm','Receive confirmation','text-button accent',e.index)}
            ${e.connected?`<p>${RelayStories.bridge(e)}</p>`:''}
          </div>`:'';
        return {year:e.sent,html:`<article class="relay-note">
          <div class="row-between"><span class="kicker amber">${e.from.name} · ${fmt(e.sent)}</span>
            <span class="mono">${e.home?e.seen?'Received':'New reply':'In flight'}</span></div>
          <h3>${esc(e.choice)}</h3>${e.donor?`<span class="fine">Echo of ${e.donor.name}</span>`:''}
          ${e.home?`<p>${esc(e.message)}</p>${route}`:`<p>Reply due in ${fmt(e.arrived-v.now)} years.</p>`}
          <div class="relay-note-actions">
            ${btn('contact-site',e.home?'Open exchange':'Track reply','text-button accent',e.key)}
            ${btn('contact-trace','See source','text-button',e.index)}
            ${btn('contact-change','Try another choice','text-button',e.index)}
          </div>
        </article>`};
      });
      const plates=Kiln.visible(a.model,v);
      plates.forEach((r,i)=>{
        const received=r.received<=v.now;
        const result=received?(r.onTime?'Accepted':'Too late'):'In flight';
        const note=received?'Received in '+fmt(r.received)+' · '+r.exposed.length+' new addresses public.':
          'Expected receipt in '+fmt(r.received-v.now)+' years.';
        entries.push({year:r.sent,html:`<article class="relay-note">
          <div class="row-between"><span class="kicker amber">Tablet ${i+1} · ${fmt(r.sent)}</span>
            <span class="mono">${result}</span></div>
          <h3>${r.route.map(station).join(' → ')} → Silex</h3>
          <p>${r.quiet?'Private route':r.towers?'Towers · '+(r.towers.map(station).join(', ')||'none'):'Public beacons allowed'} · ${note}</p>
          <div class="relay-note-actions">
            ${btn('kiln-read',received?'Read tablet':'Track letter','text-button accent',i)}
            ${btn('contact-change','Try another route','text-button','letters:'+i)}
          </div></article>`});
      });
      for(const c of Couriers.observe(a.model,v,true)){
        if(!c.order)continue;
        const due=c.contact+c.lag,waiting=c.order.sent>v.now;
        const state=waiting?'Scheduled':due>v.now?'In flight':CourierDesk.labels[c.phase];
        entries.push({year:c.order.queued,html:`<article class="relay-note">
          <div class="row-between"><span class="kicker amber">Wake pulse · ${fmt(c.order.queued)}</span>
            <span class="mono">${state}</span></div>
          <h3>${c.design.title} → ${c.target.name}</h3>
          <p>${waiting?'Scheduled for ':'Sent in '}${fmt(c.order.sent)} · ${due>v.now?'Reply due ':'Received '}${fmt(due)}</p>
          <div class="relay-note-actions">
            ${btn('courier',waiting?'Retune pulse':'Read archive','text-button accent',c.key)}
            ${btn('contact-change','Revisit the forecast','text-button','pulses:'+v.pulses.indexOf(c.order))}
          </div></article>`});
      }
      const log=entries.sort((a,b)=>b.year-a.year).map(e=>e.html).join('');
      modal('contact-log',icon('history')+' Contact · Received light','Dispatches',`
        <p class="intro">Newest decisions first. Try another choice, route or wake pulse in a separate history. The original keeps all later orders.</p>
        ${x.future?btn('contact-present','Resume at last dispatch','secondary'):''}
        ${log||'<p class="fine">No orders were filed before this date.</p>'}
        ${foot(back()+btn('close','View galaxy','secondary'))}`,'wide');
    }
    function describe(v){
      return v.log.length+' exchanges · '+v.letters.length+' tablets · '+v.pulses.length+' pulses · year '+fmt(v.now);
    }
    function branch(where){
      const prev=a.view;
      if(where==='swap')return {data:a.data.contactBackup,
        reason:'The two histories will trade places. You can switch back at any time.'};
      if(where==='new')return {data:C.fresh(),screen:'contact-write',key:'unlit',
        reason:'Open a new listening sea at Ilex. Your current contact history will move to the alternate slot.'};
      if(where==='gate')return {data:C.fork({...prev,now:C.latest},null),
        reason:'Reopen the relays in year '+fmt(C.latest)+', the last year a new thought can leave. Your original history keeps every later wake order in the alternate slot.'};
      if(where==='here')return {data:C.fork(prev,null),
        reason:'Keep everything sent up to this year. Continue independently while your original future stays in the alternate slot.'};
      const [,group='log',raw]=/^(?:(letters|pulses):)?(\d+)$/.exec(String(where))||[];
      const i=Number(raw),item=prev[group][i];
      if(!item)return null;
      const data=C.fork(prev,i,group);
      const note=' The original history and its later orders will move to the alternate slot.';
      if(group==='letters')return {data,screen:'kiln-plan',key:{route:item.route.slice(),quiet:item.quiet,allowed:item.towers?.slice()},
        reason:'Go back to the moment before tablet '+(i+1)+' left. Draft another route with the clay and signatures you had then.'+note};
      if(group==='pulses')return {data,screen:'courier',key:item.key,
        reason:'Return to the forecast for the archive from '+station(item.key)+'. Aim a different pulse or let the receiver fall quiet.'+note};
      return {data,screen:'contact-write',key:item.key,
        reason:'Return to the instrument on '+station(item.key)+' before “'+esc(item.choice)+'”.'+note};
    }
    function change(where){
      const backup=a.data.contactBackup;
      const swap=where==='swap',restart=where==='new';
      const prev=a.view,choice=branch(where);
      if(!choice?.data)return;
      const {data:alternate,reason}=choice;
      const title=swap?'Switch contact histories?':restart?'Begin first contact again?':'Try another future?';
      modal('contact-change',icon('history')+' Contact · Alternate history',title,`
        <p class="intro">${reason}</p>
        <div class="relay-pair"><p><strong>Current</strong><br>${describe(prev)}</p>
          <p><strong>After switching</strong><br>${describe(alternate)}</p></div>
        ${backup&&!swap?`<p class="warning">The existing alternate will be replaced. It contains ${describe(backup)}. Export your survey first to keep both.</p>${btn('export','Export both histories','secondary')}`:''}
        <p class="fine">Case notes, sandbox settings and your manual checkpoint stay in place.</p>
        ${foot(btn('contact-hub','Cancel','secondary')+btn('contact-apply',swap?'Switch histories':restart?'Start again':'Make branch','primary',where))}`,'small');
    }
    function apply(where){
      const current=a.view,choice=branch(where);
      if(!choice?.data)return;
      choice.data.previous=current.previous;
      a.data.contactBackup=current;a.data.contact=choice.data;a.load(a.data,true);
      p.open(choice.screen||'contact-hub',choice.key);
    }
    function trace(id){
      const e=C.packet(a.model,a.view.log[Number(id)]);
      p.close();a.go(e.act,false,true);a.select(e.from.id,true);
      a.toast('At '+e.from.name+' · '+C.names[e.kind]+' · Reply due in '+fmt(e.from.delay)+' years');
    }
    function confirm(id){
      const e=C.packet(a.model,a.view.log[Number(id)]);
      if(!e.peer||e.confirmed<a.view.now)return;
      a.go(e.confirmed,true,true);a.select(e.peer.id,true);a.save(true);p.open('contact-report',id);
    }
    return {'contact-log':open,'contact-change':change,'contact-apply':apply,'contact-trace':trace,
      'contact-confirm':confirm,'contact-present':()=>{a.go(C.lastSent(a.view),true,true);p.open('contact-hub');}};
  }
  root.ContactArchive={options,create};
})(globalThis);
