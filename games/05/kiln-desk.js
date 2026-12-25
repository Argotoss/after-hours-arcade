/* A wax tablet can carry evidence of life without carrying an address. */
(function(root){
  'use strict';
  const C=Chorus,K=Kiln;
  const pattern={
    unlit:'M-9-5A10 10 0 1 1-9 5M-4-4L1 0L-4 4',
    tides:'M-12 3Q-6-4 0 3T12 3M-12-3Q-6-10 0-3T12-3M0 5V11',
    reef:'M0 0Q-5-7 2-6Q12-4 7 6Q-1 14-9 5Q-14-6-3-11',
    kites:'M-13-5L0 0L13-5L0 9Z M0-9V9',
    glass:'M-13-8L0 9 13-8 M-8 9L0-8 8 9',
    salt:'M0-12L10-6V6L0 12L-10 6V-6ZM-10-6L0 0L10-6M0 0V12'
  };
  const time=n=>n.toLocaleString('en-US');
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function tablet(route,burnt,number){
    const rng=Universe.random('kiln:'+number);
    const chips=repeat(70,()=>`<ellipse cx="${Math.round(260*rng()+20)}" cy="${Math.round(182*rng()+12)}" rx="${(.15+2*rng()).toFixed(2)}" ry=".7" opacity="${(.06+.2*rng()).toFixed(2)}"/>`);
    const rings=repeat(15,i=>`<ellipse rx="${60+i*4.4}" ry="${46+i*3.1}" stroke-dasharray="${(2+rng()*8).toFixed(2)} ${(1+7*rng()).toFixed(2)}" opacity="${.1+.2*rng()}"/>`);
    const slots=repeat(6,i=>{
      const t=i*Math.PI/3-Math.PI/2,key=route[i];
      return `<g transform="translate(${(79*Math.cos(t)).toFixed(1)} ${(57*Math.sin(t)).toFixed(1)})">
        <circle r="19" fill="${key?'#40241e':'#8c4637'}" stroke="#f4b075" stroke-width="1.2" stroke-dasharray="${key?'none':'2 4'}"/>
        ${key?`<path fill="none" stroke="#ffd19e" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="${pattern[key]}"/>`:''}</g>`;
    });
    return `<svg class="kiln-tablet" viewBox="0 0 300 210" role="img" aria-label="Clay tablet with ${route.length} impressions">
      <defs><radialGradient id="fired-${number}" cx="43%" cy="35%" r="66%"><stop stop-color="#f8ae6b"/><stop offset=".7" stop-color="#a44a32"/><stop offset="1" stop-color="#522b28"/></radialGradient></defs>
      <ellipse cx="150" cy="111" rx="130" ry="94" fill="#050914" opacity=".6"/>
      <g transform="translate(150 102)">
        <path d="M-128-1Q-124-61-65-84Q2-110 75-78Q145-44 124 23Q116 76 41 92Q-48 109-109 52Q-126 31-128-1Z" fill="url(#fired-${number})" stroke="#ce7b4f" stroke-width="1.6"/>
        <g fill="none" stroke="#ffd691">${rings}</g>
        <ellipse rx="105" ry="79" fill="none" stroke="#f8c989" stroke-width="2" opacity=".6"/>
        ${slots}<circle r="26" fill="#a95235" stroke="#ffe0a2" stroke-width="1.3"/>
        <circle r="21" fill="none" stroke="#ffd396" stroke-dasharray="1 3" stroke-width="2.5"/>
        <g fill="none" stroke="#ffdda5" stroke-width="1.4">${repeat(6,i=>`<path transform="rotate(${60*i})" d="M0-14L4-4L0 0L-4-4Z"/>`)}</g>
        ${burnt?'<path d="M-29-94L-39-55L-26-23L-41 0L-31 31L-43 50L-41 92 M-41 0L-74 26L-107 36" stroke="#492422" stroke-width="3" fill="none"/>':''}
      </g><g fill="#ffd0a3">${chips}</g></svg>`;
  }
  function verdict(run){
    const names=run.roster.filter(n=>run.exposed.includes(n.key)).map(n=>n.s.name);
    const lead={
      reef:'A wet spiral in the clay keeps the imprint of five little mouths.',
      unlit:'The first signature is a clean oval where the fire could not reach.',
      tides:'A small bell rings in the clay a moment before anyone lifts it.',
      glass:'A transparent splinter casts two shadows, each pointing to a different witness.',
      kites:'A thin strip of sky tries to lift the tablet out of its cradle.',
      salt:'A white crystal has grown under the first name. No one dares taste it.'
    }[run.route[0]];
    const [title,end]=!run.onTime?
      ['The mark in the dust','The clay was stone by the time the letter came. The census still says EMPTY. A child has traced the visiting marks in the dust on its lid.']:
      names.length?
        ['The cost of being counted','The kiln has struck out the word EMPTY. For the first time, a stranger can point to '+names.join(', ')+' on a map. The next letter asks how to be lost again.']:
        run.route.length===6?
          ['A sky without addresses','All six impressions fit on the same small plate. In the space where a map should be, the keeper has pressed a thumb. It is the seventh signature.']:
          ['A census of the quiet','The keeper files a plate marked INHABITED. The box for addresses is left blank. This is the first honest census the kiln has made.'];
    return {title,body:lead+' '+end};
  }
  function link(a){
    if(a.data.mode!=='contact')return '';
    const x=K.windowAt(a.model,a.view);
    const text=x.flight?'Letter in flight · '+a.fmt(x.flight.received-a.view.now)+' yr':x.count<3?
      x.count+' of 3 minds heard · How it works':x.remaining?x.remaining+' clay '+(x.remaining===1?'tablet':'tablets')+' ready':'Read the fired tablets';
    return a.action('kiln',`<span class="kiln-signet" aria-hidden="true">${icon('star')}</span>
      <span><strong>The seventh listener</strong><small>${text}</small></span>${icon('arrow')}`,'kiln-link');
  }
  function history(a){
    const {view:v,action:btn,fmt}=a;
    const runs=K.visible(a.model,v);
    if(!runs.length)return link(a);
    const notes=runs.map((r,i)=>{
      const fired=v.now>=(v.received?r.received:r.delivered),heard=v.now>=r.received;
      const title=fired?verdict(r).title:'Waiting for the kiln';
      const text=fired?time(r.signers)+' witnesses · '+(r.onTime?'Marked INHABITED.':'Clay already hardened.')+
        (heard?'':' The receipt is still traveling.'):
        'Left in '+fmt(r.sent)+'. The receipt is due in '+fmt(r.received)+'.';
      return `<li><strong>Tablet ${i+1} · ${title}</strong>
        <p>${text} ${btn('kiln-read',heard?'Read tablet':'Track letter','inline-link',i)}</p>
        <div class="dates">${btn('history-at','At Silex '+fmt(r.delivered),'time-link',r.delivered)}
          ${btn('history-arrival','Receipt '+fmt(r.received),'time-link',r.received)}</div></li>`;
    });
    return link(a)+'<ol class="chronicle">'+notes.join('')+'</ol>';
  }
  function notices(a,key,received=a.view.received){
    const notices=[];
    const station=k=>a.model.stars[C.sites[k]].name;
    for(const [i,r] of K.visible(a.model,a.view).entries()){
      for(const d of r.disclosures){
        if((key!==d.via&&key!==d.key)||a.view.now<(received?d.heard:d.at))continue;
        const word=d.via===d.key?station(d.via)+' made its own address public.':
          station(d.via)+' broadcast the address of '+station(d.key)+'.';
        notices.push({year:d.at,source:d.at,arrival:d.heard,text:'Tablet '+(i+1)+' · Public address',
          note:word+' '+a.action('kiln-read','Follow the letter','inline-link',i)});
      }
    }
    return notices;
  }
  function chamber(relay,v){
    const run=relay.letters.at(-1),number=relay.letters.length;
    const heard=new Set(relay.events.filter(e=>e.home).map(e=>e.key));
    if(!run){
      const ready=heard.size>=3;
      return {id:'clay-'+heard.size,status:ready?'Clay ready':'Listening',tag:heard.size+' of 6',
        body:ready?'Three signatures can change the verdict on Silex. The clay will dry in 225,000 years.':
          'The kiln stamps EMPTY on every sky it cannot hear. Bring signatures from three different worlds.',
        button:ready?'Plan a route':'The seventh listener',action:'kiln',marks:Array.from(heard),fired:false};
    }
    const home=v.now>=run.received,fired=v.now>=(v.received?run.received:run.delivered);
    // Private signatures do not report back along the route. An observer
    // sees them together on the receipt. At the source they accumulate.
    const marks=fired?run.route:v.received?[]:run.stops.filter(s=>s.key!=='kiln'&&s.leave<=v.now).map(s=>s.key);
    const id=[number,marks.length,fired,home].join('/');
    const base={id,marks,fired,action:'kiln-read',value:number-1,tag:'Tablet '+number};
    if(!fired){
      const leg=run.legs.find(l=>v.now>=l.start&&v.now<l.end);
      const acquiring=run.stops.find(s=>v.now>=s.at&&v.now<s.leave);
      const where=acquiring?'The clay is taking an impression at '+acquiring.s.name+'.':
        leg?'The letter is crossing from '+leg.from.name+' to '+leg.to.name+'.':'The letter has left.';
      return {...base,id:id+'/'+(v.received?'away':leg?.start||acquiring?.at),status:'In flight',button:'Follow letter',
        body:v.received?'The tablet has left the observer. Its signatures will return together in year '+time(run.received)+'.':
          where+' '+marks.length+' of '+run.route.length+' worlds have signed.'};
    }
    const body=run.onTime?
      'INHABITED · '+run.signers+' witnesses. '+(run.exposed.length?run.exposed.length+' new addresses were made public.':'No new address was revealed.'):
      'EMPTY · The clay hardened '+time(run.elapsed-K.life)+' years too soon. The witnesses left their marks in dust.';
    return {...base,status:run.onTime?'Accepted':'Too late',late:!run.onTime,button:home?'Read fired tablet':'Follow receipt',
      body:body+(home?'':' We will see this in year '+time(run.received)+'.')};
  }
  function draw(g,w,h,plate){
    const width=w/6,scale=Math.min(width/35,h/34),keys=plate.marks;
    g.save();g.lineWidth=1.15;
    for(let i=0;i<6;i++){
      const key=keys[i];
      g.save();g.translate(width*(i+.5),h*.5);g.scale(scale,scale);
      g.beginPath();g.arc(0,0,15,0,Math.PI*2);
      g.fillStyle=plate.fired?'#582f28':'#151d2b';g.fill();
      g.strokeStyle=key?'#d5976a':'#866857';g.setLineDash(key?[]:[2,4]);g.stroke();
      if(key){
        g.lineWidth=1.65;g.strokeStyle=RelayArt.colors[key];g.stroke(new Path2D(pattern[key]));
      }
      g.restore();
    }
    if(plate.late){
      g.strokeStyle='#ff9979';g.beginPath();g.moveTo(0,h*.53);
      for(let j=1;j<=16;j++)g.lineTo(j*w/16,h*(.45+.11*Math.sin(j*3.94)));
      g.stroke();
    }
    g.restore();
  }
  function create(a,p){
    const {action:btn,fmt,$}=a,{modal,foot}=p;
    const back=()=>btn('contact-hub',icon('left')+' All minds','text-button');
    const station=k=>a.model.stars[C.sites[k]].name;
    const intro=`<p class="intro">On Silex a kiln stamps <em>empty</em> on every sky it cannot hear. Carry three living signatures to it before the clay hardens. Can you prove there is life without giving its address?</p>`;
    function open(){
      const x=K.windowAt(a.model,a.view);
      if(x.flight){receipt(x.archive.length-1);return;}
      if(x.archive.length&&!x.remaining){receipt(x.archive.length-1);return;}
      draft(x);
    }
    function draft(x,prior=null){
      const order={sent:a.view.now,route:prior?.route.slice()||[],quiet:prior?.quiet??true};
      const towers=x.roster.filter(n=>n.open);
      const allowed=new Set(prior?.allowed??towers.map(n=>n.key));
      const gates=towers.map(n=>`<label class="kiln-toggle"><input type="checkbox" data-tower="${n.key}" ${allowed.has(n.key)?'checked':''}>
        <span>${n.s.name}<small></small></span></label>`).join('');
      let undo=null;
      const phrase=n=>[
        x.listed.has(n.key)?'Listed':'',n.open?'Beacon':'', n.refuge?'Refuge':'',n.links.length?'Link to '+Array.from(new Set(n.links)).map(station).join(', '):'',
        n.returns.length?'Return to '+Array.from(new Set(n.returns)).map(station).join(', '):'',
        n.divisions?'Split × '+n.divisions:''
      ].filter(Boolean).join(' · ')||'Returns via observer';
      const choices=x.roster.map(n=>`<button class="kiln-choice" type="button" data-key="${n.key}" aria-pressed="false" ${n.heard?'':'disabled'}>
        <b>+</b><span>${n.s.name}<small>${n.heard?phrase(n):'Awaiting first reply'}</small></span></button>`).join('');
      const past=x.archive.map((r,i)=>btn('kiln-read','Tablet '+(i+1)+' · '+(r.received>a.view.now?'In flight':verdict(r).title)+' '+icon('arrow'),'text-button',i)).join('');
      const pending=C.observe(a.model,a.view,true).events.filter(e=>e.home&&e.peer&&!e.connected).sort((a,b)=>a.confirmed-b.confirmed);
      const next=pending[0];
      const when=x.flight?'Wait for the current receipt before firing another tablet.':x.future?'Revisit the last dispatch to change the route.':a.view.now>K.latest?'The kiln has closed for this epoch.':
        x.count<3?'Receive an answer from three different worlds to unlock the first tablet. Each returned answer makes its world available here.':
        !x.remaining?'Each new mind contributes one more piece of clay.':x.remaining+' clay '+(x.remaining===1?'tablet':'tablets')+' available. Each new mind contributes another.';
      modal('kiln',icon('star')+' Silex · Contact','The seventh listener',`${intro}
        <p class="fine">Choose worlds in order. Select one again to remove it. ${when}</p>
        ${x.listed.size?`<p class="kiln-index">Listed addresses · ${Array.from(x.listed).map(station).join(', ')}. Later letters can reach these worlds directly.</p>`:''}
        <div class="kiln-choices">${choices}</div>
        ${gates?`<label class="kiln-toggle"><input type="checkbox" id="kiln-quiet" ${order.quiet?'checked':''}> Keep the letter off public beacons</label>
          <fieldset id="kiln-towers" hidden><legend>Allow these towers to forward the letter</legend>
          ${gates}<p class="fine">A private link or known address always takes priority. Uncheck a tower to return through the observer instead.</p></fieldset>`:
          '<p class="fine">Only private paths are available. A public voice would open a direct route.</p>'}
        <div id="kiln-plan" aria-live="polite"></div>
        <div class="kiln-advice"><button type="button" class="text-button accent" id="kiln-hint" hidden>Suggest one move</button>
          <span id="kiln-suggestion" role="status"></span></div>
        ${next&&!x.future&&!x.flight&&next.confirmed<=K.latest?`<button type="button" id="kiln-wait" class="text-button accent">Wait for ${next.from.name} → ${next.peer.name} · ${fmt(next.confirmed-a.view.now)} yr</button>`:''}
        <details class="kiln-rules"><summary>How the route works</summary>
          <p>Every leg travels at light speed. A confirmed one-way link can go straight to its peer. After a reply uses a borrowed echo, a tablet can also travel back to its donor. Otherwise a private letter returns to the observer before going on. Allow public beacons to take faster direct paths. Their relay towers can still forward a letter after their annual flashes fade.</p>
          <p>Each stop adds its address and takes 1,500 years. A division adds a witness and 6,500 years. A refuge strips all addresses from the letter. It cannot retract a previous disclosure. A public beacon exposes any remaining addresses permanently. Future letters can go straight to a listed world over a narrow beam. The clay lasts ${fmt(K.life)} years from dispatch, including all stops. The receipt may come later.</p>
        </details>
        ${past?'<div class="kiln-prior">'+past+'</div>':''}
        ${foot(back()+btn('kiln-clear','Clear route','secondary')+btn('kiln-send','Send signed letter '+icon('arrow'),'primary','','id="kiln-send" disabled'))}`,'wide');
      const host=$('kiln-plan'),buttons=[...$('dialog').querySelectorAll('.kiln-choice')],send=$('kiln-send');
      const clear=$('dialog').querySelector('[data-action="kiln-clear"]');
      const hint=$('kiln-hint'),advice=$('kiln-suggestion'),toggles=[...$('dialog').querySelectorAll('[data-tower]')];
      function draw(keepHint=false){
        if(!keepHint){undo=null;advice.replaceChildren();}
        if(order.quiet)delete order.towers;
        else order.towers=order.route.filter(k=>allowed.has(k));
        const r=K.plan(a.model,a.view.log,order,x.listed),l=order.route.length;
        if(gates)$('kiln-towers').hidden=order.quiet;
        for(const toggle of toggles){
          const i=order.route.indexOf(toggle.dataset.tower);
          const way=i<0?'':r.stops[i+1].method;
          toggle.disabled=i<0||(way!=='Open beacon'&&way!=='Via observer');
          const carried=i<0?[]:r.stops[i].carried.map(station);
          toggle.nextElementSibling.querySelector('small').textContent=i<0?'Off route':
            way==='Open beacon'?(carried.length?'Carries '+carried.join(', '):'No names aboard'):way;
        }
        hint.hidden=l<3;
        hint.textContent=undo?'Undo move':'Suggest one move';
        buttons.forEach(b=>{
          const i=order.route.indexOf(b.dataset.key);
          b.setAttribute('aria-pressed',String(i!==-1));b.firstElementChild.textContent=i<0?'+':String(i+1);
        });
        const path=r.stops.map(s=>`<li><strong>${s.s.name}</strong> · ${s.method}<small>+${fmt(s.at-r.sent)} yr</small></li>`).join('');
        const left=K.life-r.elapsed;
        const consequences=r.disclosures.map(d=>station(d.via)+' would publish the address of '+station(d.key)+'.');
        const strips=r.stops.filter(s=>s.erased.length).map(s=>s.s.name+' would remove '+s.erased.map(station).join(', ')+' from the letter.');
        host.innerHTML=`<div class="kiln-proof">${tablet(order.route,l>0&&!r.onTime,'draft')}
          <section><span class="kicker amber">${l<3?l+' / 3':l} worlds · ${r.signers} ${r.signers===1?'witness':'witnesses'}</span>
            ${l?`<ol>${path}</ol><p class="${r.onTime?'accent':'warning'}">${fmt(Math.abs(left))} yr ${left<0?'late':'to spare'} · ${r.exposed.length} new ${r.exposed.length===1?'address':'addresses'} exposed</p>`:
              '<p>Start with a world that has answered. Each witness leaves a different impression. You have '+fmt(K.life)+' years.</p>'}
          </section></div>
          ${consequences.length?`<p class="kiln-index">${consequences.join(' ')}</p>`:''}
          ${strips.length?`<p class="fine">${strips.join(' ')}</p>`:''}`;
        clear.disabled=l===0;send.disabled=!x.canSend||l<3;
      }
      buttons.forEach(b=>b.onclick=()=>{
        const k=b.dataset.key;
        if(order.route.includes(k))order.route=order.route.filter(key=>key!==k);
        else order.route.push(k);
        draw();
      });
      if(gates)$('kiln-quiet').onchange=e=>{order.quiet=e.target.checked;draw();};
      for(const toggle of toggles)toggle.onchange=()=>{
        if(toggle.checked)allowed.add(toggle.dataset.tower);else allowed.delete(toggle.dataset.tower);
        draw();
      };
      if($('kiln-wait'))$('kiln-wait').onclick=()=>{
        const keep={route:order.route.slice(),quiet:order.quiet,allowed:[...allowed]};
        a.go(next.confirmed,true,true);a.save(true);draft(K.windowAt(a.model,a.view),keep);
      };
      hint.onclick=()=>{
        if(undo){order.route=undo;draw();advice.textContent='Original route restored.';return;}
        const change=K.suggest(a.model,a.view.log,order,x.listed);
        if(!change){advice.textContent='No single move improves this route without exposing someone new.';return;}
        const {key,after,run,before}=change;
        const fewer=before.exposed.filter(k=>!run.exposed.includes(k)).map(station);
        const delta=before.elapsed-run.elapsed;
        undo=order.route.slice();
        order.route=run.route.slice();
        draw(true);
        advice.textContent='Moved '+station(key)+(after?' after '+station(after):' to the front')+'. '+
          (fewer.length?'Kept '+fewer.join(', ')+' off the public map. ':'')+
          (delta?fmt(Math.abs(delta))+' years '+(delta>0?'faster.':'slower.'):'Same crossing time.');
      };
      clear.onclick=()=>{order.route=[];draw();};
      send.onclick=()=>{
        if(send.disabled||!host.isConnected||order.route.length<3||!K.windowAt(a.model,a.view).canSend)return;
        a.view.letters.push(order);a.save(true);a.render();a.cue('select');receipt(a.view.letters.length-1);
      };
      draw();
    }

    function receipt(n){
      const x=K.windowAt(a.model,a.view),r=x.archive[Number(n)];
      if(!r)return open();
      const now=a.view.now,known=r.received<=now;
      const title=known?verdict(r).title:'A letter between stars';
      const progress=r.stops.filter(s=>now>=s.leave).length;
      const track=r.legs.find(l=>now>=l.start&&now<l.end);
      const paused=r.stops.find(s=>now>=s.at&&now<s.leave);
      const status=known?verdict(r).body:track?
        `Estimated crossing from ${track.from.name} to ${track.to.name}. The receipt is due in ${fmt(r.received-now)} years.`:
        `The letter should be taking an impression at ${paused?.s.name||'the kiln'}. The receipt is due in ${fmt(r.received-now)} years.`;
      const log=r.stops.map(s=>`<li><strong>${s.s.name}</strong> · ${s.method}<small>${fmt(s.at)}</small></li>`).join('');
      const notes=`<div class="kiln-proof">${tablet(known?r.route:r.route.slice(0,progress),known&&!r.onTime,'receipt')}
        <section><span class="kicker amber">${known?'Fired clay':'Expected route'}</span><ol>${log}</ol>
          <p>${fmt(r.elapsed)} yr to Silex · ${r.exposed.length} new ${r.exposed.length===1?'address':'addresses'} ${known?'exposed':'at risk'}</p></section></div>`;
      const legs=r.legs.map((l,i)=>`<li>${btn('kiln-leg',l.from.name+' → '+l.to.name+' '+icon('arrow'),'inline-link',n+','+i)}
        <small>${l.way} · ${fmt(l.end-l.start)} yr</small></li>`).join('');
      const removed=r.stops.filter(s=>s.erased.length).map(s=>`<p>${s.s.name} ${known?'removed':'is expected to remove'} ${s.erased.map(station).join(', ')} from the letter.</p>`).join('');
      const echoes=r.disclosures.map(d=>`<p>${station(d.via)} ${now>=d.heard?'published':'is expected to publish'} the address of ${station(d.key)}.</p>
        <div class="dates">${btn('kiln-flash','Source '+fmt(d.at),'time-link',n+','+d.key+',0')}
        ${btn('kiln-flash','Arrival '+fmt(d.heard),'time-link',n+','+d.key+',1')}</div>`).join('');
      const crossings=`<details class="kiln-rules"><summary>Follow the crossings · ${r.legs.length} legs</summary>
        <p>Choose a leg to see the letter in flight in Actual events. A detour through the observer takes two legs.</p>
        <ol class="kiln-legs">${legs}</ol>${removed}${echoes||'<p>No new addresses on public beacons.</p>'}</details>`;
      const prior=x.archive.map((item,i)=>i===Number(n)?'':btn('kiln-read','Tablet '+(i+1)+' · '+(item.received>now?'In flight':verdict(item).title)+' '+icon('arrow'),'text-button',i)).join('');
      const next=!known?btn('kiln-receive','Jump to receipt '+icon('step'),'primary',n):
        x.flight?btn('kiln','Follow current letter','primary'):
        btn('kiln-plan',x.remaining?'Plan another route':'Study the route','primary');
      modal('kiln-receipt',icon('star')+' Silex · Tablet '+(Number(n)+1),title,`
        <p class="intro">${status}</p>${notes}${crossings}
        <p class="fine">${known?fmt(r.signers)+' witnesses · Received '+fmt(r.received):'The destination can change before we know the outcome. Switch to Actual events to see the letter traveling.'}</p>
        <div class="kiln-prior">${btn('contact-change','Try another route in a new history','text-button accent','letters:'+n)}${prior}</div>${foot(back()+btn('kiln-map','Trace on galaxy','secondary',n)+next)}`,'wide');
    }
    function jump(n,inspect){
      const run=K.visible(a.model,a.view)[Number(n)];
      if(!run)return open();
      if(inspect){
        p.close();a.go(run.sent+Math.floor((run.delivered-run.sent)*.5),false,true);a.select(1,true);
      }else{
        a.go(run.received,true,true);a.save(true);a.cue('solve');receipt(n);
      }
    }
    function followLeg(value){
      const [n,i]=value.split(',').map(Number);
      const leg=K.visible(a.model,a.view)[n]?.legs[i];
      if(!leg)return;
      p.close();a.go(leg.start+Math.floor((leg.end-leg.start)/2),false,true);
      a.select(leg.to.id??leg.from.id??1,true);
      a.toast('Tablet '+(n+1)+' · '+leg.from.name+' → '+leg.to.name+' · '+leg.way);
    }
    function flash(value){
      const [n,key,received]=value.split(',');
      const d=K.visible(a.model,a.view)[Number(n)]?.disclosures.find(entry=>entry.key===key);
      if(!d)return;
      p.close();a.go(received==='1'?d.heard:d.at,received==='1',true);a.select(C.sites[d.key],true);
      a.toast(station(d.via)+' · '+station(d.key)+' added to the public map');
    }
    return {kiln:open,'kiln-plan':prior=>draft(K.windowAt(a.model,a.view),prior?.route?prior:null),'kiln-read':receipt,
      'kiln-map':v=>jump(v,true),'kiln-receive':v=>jump(v,false),'kiln-leg':followLeg,'kiln-flash':flash};
  }
  root.KilnDesk={link,create,history,notices,chamber,draw};
})(globalThis);
