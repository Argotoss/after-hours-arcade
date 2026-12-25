/* Keep a crossing of a few thousand years scrubbable inside a 12 Gyr survey. */
(function(root){
  'use strict';
  const C=Chorus,U=Universe;
  const schedules=new WeakMap();
  function schedule(model,v){
    const old=schedules.get(v);
    if(old&&old.count===v.log.length&&old.firings===v.letters.length&&old.pulses===v.pulses)return old;
    const marks=[];
    const append=(at,id,type,title,receipt=false)=>marks.push({at,id,type,title,receipt});
    append(C.start,6,'open','Contact opens');
    for(const [index,item] of v.log.entries()){
      const e=C.packet(model,item),s=e.from;
      append(e.sent,s.id,'sent','Dispatch to '+s.name);
      append(e.act,s.id,'source','Decision at '+s.name);
      append(e.arrived,s.id,'received','Reply from '+s.name,['contact-site',e.key]);
      if(e.peer){
        append(e.joined,e.peer.id,'source',e.peer.name+' receives a link');
        append(e.confirmed,e.peer.id,'received','Link confirmed by '+e.peer.name,['contact-report',index]);
      }
    }
    for(const key of C.keys){
      const log=v.log.filter(e=>e.key===key).map(e=>C.packet(model,e));
      for(const {e,end} of C.spans(log,false)){
        if(end!==e.act+C.beaconYears(e))continue;
        if(end<=U.END)append(end,e.from.id,'source','Beacon fades on '+e.from.name);
        if(end+e.from.delay<=U.END)append(end+e.from.delay,e.from.id,'received','Beacon fades in light from '+e.from.name);
      }
    }
    for(const [index,run] of Kiln.visible(model,{...v,now:U.END}).entries()){
      append(run.sent,1,'sent','Letter to Silex');
      append(run.delivered,1,'source','Letter reaches Silex');
      append(run.received,1,'received','Receipt from Silex',['kiln-read',index]);
      for(const e of run.disclosures){
        const id=C.sites[e.key];
        append(e.at,id,'source',model.stars[C.sites[e.via]].name+' publishes '+model.stars[id].name+'’s address');
        append(e.heard,id,'received','Address heard for '+model.stars[id].name);
      }
    }
    for(const c of Couriers.all(model,v)){
      const {id,name}=c.target;
      const order=v.pulses.find(x=>x.key===c.key);
      if(c.landing<=U.END)append(c.landing,id,'source','Archive reaches '+name);
      if(c.landing+c.lag<=U.END)append(c.landing+c.lag,id,'received','Landing observed at '+name);
      if(order){
        append(order.sent,id,'sent','Wake pulse to '+name);
        if(order.sent+c.lag<=U.END)append(order.sent+c.lag,id,'source','Pulse reaches '+name);
        if(order.sent+2*c.lag<=U.END)append(order.sent+2*c.lag,id,'received','Archive answers from '+name,['courier',c.key]);
      }else if(c.landing+c.lag<=U.END){
        append(Couriers.deadline(c),id,'deadline','Last chance to wake '+name,['courier',c.key]);
      }
    }
    marks.sort((a,b)=>a.at-b.at);
    const end=Math.min(U.END,C.start+Math.max(3,Math.ceil((marks.at(-1).at-C.start+5000)/60000))*60000);
    const cache={marks,end,count:v.log.length,firings:v.letters.length,pulses:v.pulses};
    schedules.set(v,cache);
    return cache;
  }
  function next(model,v,onlyReceipt=false,back=false){
    const marks=schedule(model,v).marks;
    const include=e=>(onlyReceipt?e.receipt:!v.received||e.type!=='source');
    if(back){
      for(let i=marks.length-1;i>=0;i--)if(marks[i].at<v.now&&include(marks[i]))return marks[i];
      return null;
    }
    return marks.find(e=>e.at>v.now&&include(e));
  }
  function inbox(a){
    const due=schedule(a.model,a.view).marks.filter(e=>e.receipt&&e.at===a.view.now);
    if(!due.length)return '';
    return `<section class="relay-now">
      <span class="kicker amber">At the receiver · ${a.fmt(a.view.now)}</span>
      ${due.map(e=>a.action(e.receipt[0],icon(e.type==='deadline'?'clock':'radio')+e.title+' '+icon('arrow'),'text-button accent',e.receipt[1])).join('')}
    </section>`;
  }
  const clock=document.getElementById('time'),years=document.querySelector('.scrubber .years');
  const flag=document.getElementById('age-name'),rail=document.getElementById('time-flags');
  const cosmicLabels=years.innerHTML;
  let previous=null,previousMode='',lower=0,upper=U.END;
  function paint(model,v,t){
    const plan=v?schedule(model,v):null;
    const zoom=!!plan&&v.localTime&&t>=C.start&&t<=plan.end;
    const mode=zoom?(v.received?'light':'actual'):'wide';
    if(plan!==previous||previousMode!==mode){
      previous=plan;previousMode=mode;
      lower=zoom?C.start:0;upper=zoom?plan.end:U.END;
      clock.min=lower;clock.max=upper;
      flag.textContent=zoom?'Contact year':'Galactic age';
      if(zoom){
        const span=upper-lower;
        const unit=span>=3e6?U.MY:1000;
        years.innerHTML=Array.from({length:7},(_,i)=>`<span>${i?'+'+Number((span*i/(6*unit)).toFixed(2)):'Start'}${i===6?(unit===1000?' kyr':' Myr'):''}</span>`).join('');
        rail.innerHTML=plan.marks.filter(e=>e.at>=lower&&e.at<=upper&&(!v.received||e.type!=='source'))
          .map(e=>`<i class="flag-${e.type}" style="left:${(e.at-lower)/span*100}%"></i>`).join('');
      }else{
        years.innerHTML=cosmicLabels;rail.replaceChildren();
      }
    }
    clock.value=t;
    clock.parentElement.style.setProperty('--progress',(t-lower)/(upper-lower)*100+'%');
  }
  function presets(a){
    if(a.data.mode!=='contact')return '';
    const v=a.view,s=schedule(a.model,v),prev=next(a.model,v,false,true),following=next(a.model,v);
    const zoom=v.localTime&&v.now>=C.start&&v.now<=s.end;
    const jump=(e,back)=>e?a.action('contact-skip',icon(back?'step-back':'step')+' '+e.title,'secondary',back?'prev':'next'):'';
    return `<div class="relay-clock">
      <div class="kicker amber">${icon('radio')} Contact events</div>
      <p class="fine">${zoom?'The time bar covers '+a.fmt(s.end-C.start)+' years from first contact. Gold marks departures, mint marks receipts and red marks final chances to send a wake pulse.':'The time bar covers all twelve billion years.'}</p>
      <div class="relay-toggles">${jump(prev,true)}${jump(following,false)}
      ${a.action('contact-scale',zoom?'Show full timeline':'Focus on contact','secondary',zoom?'full':'local')}</div>
      <label class="kiln-toggle"><input type="checkbox" id="contact-auto" ${v.autoPause?'checked':''}> Pause at replies, confirmations and final chances to send a wake pulse</label>
    </div>`;
  }
  function skip(a,back=false){
    if(a.data.mode!=='contact')return;
    const e=next(a.model,a.view,false,back);
    if(!e){a.toast(back?'No earlier contact events.':'No later contact events.');return;}
    a.go(e.at,a.view.received,true);a.select(e.id,true);a.toast(e.title+' · '+a.fmt(e.at));
  }
  function controls(a,p){
    return {
      'contact-skip':dir=>{p.close();skip(a,dir==='prev');},
      'contact-scale':mode=>{
        const local=mode==='local';
        a.view.localTime=local;
        p.close();a.go(local?Math.max(C.start,Math.min(a.view.now,schedule(a.model,a.view).end)):a.view.now,a.view.received,local);
      }
    };
  }
  root.RelayClock={paint,next,skip,presets,controls,inbox};
})(globalThis);
