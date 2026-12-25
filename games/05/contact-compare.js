/* Both notebooks use AFTERLIGHT. Measure them with one clock and one lens.
   All samples are projections of committed events, never new simulations. */
(function(root){
  'use strict';
  const C=Chorus,K=Kiln,Q=Couriers,U=Universe;
  function choices(v){
    const events=[];
    for(const entry of v.log)events.push({at:entry.sent,what:entry.choice+(entry.peer?' → '+U.landmarks[C.sites[entry.peer]].name:''),key:entry.key,
      record:JSON.stringify([entry.kind,entry.key,entry.choice,entry.peer,entry.state])});
    for(const shot of v.pulses)events.push({at:shot.queued,what:'Wake pulse in '+shot.sent.toLocaleString('en-US'),key:shot.key,record:'pulse:'+shot.key+':'+shot.sent});
    for(const order of v.letters)events.push({at:order.sent,what:(order.quiet?'Private · ':'Beacons allowed · ')+order.route.map(k=>U.landmarks[C.sites[k]].name).join(' → '),key:'kiln',
      record:'kiln:'+order.route.join('/')+':'+order.quiet});
    return events.sort((a,b)=>a.at-b.at||a.record.localeCompare(b.record));
  }
  function divergence(left,right){
    const a=choices(left),b=choices(right);
    for(let i=0;i<Math.max(a.length,b.length);i++){
      const l=a[i],r=b[i];
      if(l?.at!==r?.at||l?.record!==r?.record){
        const date=Math.min(l?.at??Infinity,r?.at??Infinity);
        return {date,left:l?.at===date?l:null,right:r?.at===date?r:null};
      }
    }
    return null;
  }
  function sample(model,v,now,received){
    const snapshot={...v,now,received};
    const state=C.observe(model,snapshot),couriers=Q.observe(model,snapshot);
    const archive=K.visible(model,snapshot);
    const listed=K.publicNames(archive,now,received);
    const plates=archive.filter(r=>now>=(received?r.received:r.delivered)&&r.onTime);
    const sites=C.keys.map(k=>{
      const n=state.nodes[k],known=n.visible;
      const notices=known.map(x=>x.peer?x.connected?'Link → '+x.peer.name:'Link en route':C.names[x.kind]);
      if(known.length)notices.unshift(known.at(-1).choice);
      if(n.sent.length>known.length)notices.push('Sent “'+n.sent.at(-1).choice+'”');
      if(n.inbound.length)notices.push(n.inbound.length+' inbound');
      if(listed.has(k))notices.push('Address public');
      const c=couriers.find(plan=>plan.key===k);
      if(c)notices.push(c.target.name+' · '+CourierDesk.labels[c.phase]);
      if(!notices.length)return 'No dispatch';
      return notices.join(' · ');
    });
    const awake=couriers.filter(c=>c.accepted&&!c.expired);
    return {sites,measures:[state.network.voices,state.network.links,state.network.shelters,state.network.fractures,
      listed.size,plates.length,awake.length,awake.filter(c=>c.phase!=='keep').length]};
  }
  function bounds(model,v){
    let last=C.start;
    const days=[];
    const add=(at,label)=>{if(at<=U.END){last=Math.max(last,at);days.push({at,label});}};
    for(const item of v.log){
      const e=C.packet(model,item);
      add(e.arrived,e.from.name+' answers');
      if(e.peer)add(e.confirmed,e.peer.name+' confirms link');
    }
    const full={...v,now:U.END,received:true};
    for(const r of K.visible(model,full))add(r.received,'Silex receipt');
    for(const c of Q.observe(model,full)){
      add(c.landing+c.lag,c.target.name+' sees landfall');
      if(c.order){
        add(c.contact+c.lag,c.target.name+' wakes');
      }
      else add(c.finish+c.lag,c.target.name+' falls quiet');
    }
    return {days,last};
  }
  function create(a,p){
    const {action:btn,fmt,escape:esc,$}=a,{foot,modal}=p;
    const fields=['Beacons','Confirmed links','Refuges','Divisions','Addresses public','Tablets accepted','Archives awake','Archives on air'];
    const site=k=>k==='kiln'?'Silex':a.model.stars[C.sites[k]].name;
    function open(){
      const left=a.view,right=a.data.contactBackup;
      if(!right||a.data.mode!=='contact')return;
      const diff=divergence(left,right);
      const x=bounds(a.model,left),y=bounds(a.model,right);
      const end=Math.max(x.last,y.last,C.start+1,diff?.date||0);
      const events=[...x.days,...y.days].sort((a,b)=>a.at-b.at);
      const dates=Array.from(new Set([C.start,diff?.date||C.start,...events.map(e=>e.at)])).sort((a,b)=>a-b);
      const explain=e=>e?esc(site(e.key)+' · '+e.what):'No dispatch in that year';
      const different=diff?`<section class="tree-split"><div class="kicker amber">First different choice · ${fmt(diff.date)}</div>
          <div class="tree-twins"><div><strong>Current</strong>${explain(diff.left)}</div><div><strong>Alternate</strong>${explain(diff.right)}</div></div></section>`:
        '<p class="fine">The two records contain the same choices. Only clocks or viewing settings differ.</p>';
      modal('contact-compare',icon('swap')+' Contact · Paired survey','What changed?',`
        ${different}
        <p class="fine">Move both histories to the same date. The last mark includes recorded replies, link confirmations and archive arrivals. The two saved clocks stay untouched.</p>
        <div class="tree-calendar">
          <div class="row-between"><button id="tree-prev" class="icon-button" aria-label="Previous event">${icon('left')}</button>
            <label for="tree-year" id="tree-age" class="mono"></label>
            <button id="tree-next" class="icon-button" aria-label="Next event">${icon('right')}</button></div>
          <input type="range" min="${C.start}" max="${end}" step="1" value="${end}" id="tree-year" aria-label="Common observation year">
          <div class="tree-shortcuts">
            <button id="tree-begin" class="text-button">${diff?'At the split':'First contact'}</button>
            <button id="tree-latest" class="text-button">Last arrival</button>
            <label><input id="tree-actual" type="checkbox"> Actual events</label>
          </div>
        </div>
        <div id="tree-caption" role="status" class="fine"></div>
        <div id="tree-table"></div><details class="kiln-rules"><summary>Read each world</summary><div id="tree-worlds"></div></details>
        ${foot(btn('contact-hub',icon('left')+' All minds','text-button')+
          btn('contact-change','Switch histories','secondary','swap')+btn('close','Back to galaxy','secondary'))}`,'wide');
      const input=$('tree-year'),actual=$('tree-actual');
      const row=(name,l,r)=>`<tr class="${l===r?'':'tree-changed'}"><th scope="row">${name}</th><td>${esc(l)}</td><td>${esc(r)}</td></tr>`;
      const table=(title,body)=>`<table class="tree-table"><thead><tr><th>${title}</th><th>Current</th><th>Alternate</th></tr></thead><tbody>${body}</tbody></table>`;
      function draw(){
        const now=input.valueAsNumber,received=!actual.checked;
        const l=sample(a.model,left,now,received),r=sample(a.model,right,now,received);
        const changed=l.sites.filter((v,i)=>v!==r.sites[i]).length;
        const at=Array.from(new Set(events.filter(e=>e.at===now).map(e=>e.label)));
        $('tree-age').textContent=fmt(now)+' yr';
        input.setAttribute('aria-valuetext',fmt(now)+' galactic years');
        $('tree-prev').disabled=now<=C.start;
        $('tree-next').disabled=now>=dates.at(-1);
        $('tree-caption').textContent=(received?'Received light':'Actual events')+' · '+(changed?changed+(changed===1?' home differs':' homes differ'):'Homes agree')+
          (at.length&&received?' · '+at.join(', '):'');
        $('tree-table').innerHTML=table('Consequence',fields.map((f,i)=>row(!received&&i===1?'Links at peers':f,l.measures[i],r.measures[i])).join(''));
        $('tree-worlds').innerHTML=table('Home',C.keys.map((k,i)=>row(site(k),l.sites[i],r.sites[i])).join(''));
      }
      const set=n=>{input.value=n;draw();};
      input.oninput=draw;actual.onchange=draw;
      $('tree-prev').onclick=()=>set(dates.filter(n=>n<input.valueAsNumber).at(-1)??C.start);
      $('tree-next').onclick=()=>set(dates.find(n=>n>input.valueAsNumber)??end);
      $('tree-latest').onclick=()=>set(end);
      $('tree-begin').onclick=()=>set(diff?.date||C.start);
      draw();
    }
    return {'contact-compare':open};
  }
  root.ContactCompare={create};
})(globalThis);
