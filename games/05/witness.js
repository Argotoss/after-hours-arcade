/* The wrong sky. Use two returned thoughts to reconstruct a hypothetical
   recording somewhere else in the disk. No predicted future choices, extra
   transmissions or changes to the galaxy clock are involved. */
(function(root){
  'use strict';
  const U=Universe,C=Chorus;
  function plates(model,v){
    const arrived=C.observe(model,v,true).events.filter(x=>x.home);
    return C.witnessPairs(arrived).map(p=>({...p,solved:v.witnesses?.includes(p.id)===true}));
  }
  function project(samples,s){
    const distances=samples.map(e=>U.distance(e.from,s));
    const dates=samples.map((e,i)=>e.act+distances[i]);
    return {s,distances,dates,gap:dates[1]-dates[0]};
  }
  function plan(model,plate){
    const {samples,id}=plate;
    const [a,b]=samples,delta=b.act-a.act,span=U.distance(a.from,b.from);
    const all=model.stars.map(s=>project(samples,s));
    // The absolute clock on the plate is missing. Only signed differences
    // survive. Pick well-separated differences, then hide the sky labels.
    const other=all.slice(10).filter(r=>r.distances.every(d=>d>=9300));
    const options=other.sort((a,b)=>a.gap-b.gap||a.s.id-b.s.id);
    const low=options[0],high=options.at(-1),middle=(low.gap+high.gap)/2;
    const interior=options.filter(c=>c.gap>low.gap&&c.gap<high.gap);
    const clear=interior.filter(c=>U.distance(c.s,low.s)>11000&&U.distance(c.s,high.s)>11000);
    const mid=(clear.length?clear:interior).reduce((p,c)=>Math.abs(c.gap-middle)<Math.abs(p.gap-middle)?c:p);
    const rng=U.random('witness '+id+' '+a.wait+' '+b.wait);
    const target=low.gap<0&&a.arrived<=b.arrived?low:[low,mid,high][Math.floor(rng()*3)];
    const candidates=[low,mid,high].sort((a,b)=>a.s.name.localeCompare(b.s.name)||a.s.id-b.s.id);
    const observer=project(samples,{...U.OBSERVER,name:'Observer',id:-1});
    return {...plate,delta,span,all,candidates,target,observer};
  }
  function link(a){
    if(a.data.mode!=='contact')return '';
    const trials=plates(a.model,a.view);
    if(!trials.length)return '';
    const done=trials.filter(e=>e.solved).length;
    return a.action('witness',`<span class="witness-icon" aria-hidden="true">${icon('true')}</span>
      <span><strong>The wrong sky</strong><small>${done===trials.length?'Reconstruct a sky':'Locate a lost telescope'} · ${done} / ${trials.length} plates read</small></span>${icon('arrow')}`,'witness-link');
  }
  const dot=['#fec185','#97e7f2'];
  const name=(p,i)=>p.samples[i].from.name;
  function interval(p,record,fmt){
    const first=record.gap<0?1:0;
    return record.gap===0?'Same arrival year':
      name(p,first)+' first · '+fmt(Math.abs(record.gap))+' years apart';
  }
  const round=n=>Number(n.toFixed(2));
  function sky(p,final=false){
    // True planar coordinates keep each light front circular. The main
    // atlas is tilted, so this projection deliberately looks different.
    const scale=.00232;
    const pos=s=>[round(180+s.px*scale),round(143+s.py*scale)];
    const star=p.all.map(r=>{
      const [x,y]=pos(r.s);
      const ink=final?(r.gap===0?'#ffffff':dot[r.gap<0?1:0]):'#acccdd';
      const size=final ? .95+U.hash('eye'+r.s.id)%7/10:.58+U.hash('eye'+r.s.id)%6/10;
      return `<circle cx="${x}" cy="${y}" r="${size}" fill="${ink}" opacity="${final ? .85 : .51}"/>`;
    }).join('');
    const sources=p.samples.map(({from},i)=>{
      const [x,y]=pos(from);
      return `<g transform="translate(${x} ${y})" stroke="${dot[i]}">
        <circle id="wit-wave-${i}" r="0" fill="${dot[i]}" fill-opacity=".032" stroke-dasharray="4 3"/>
        <circle r="8" fill="#121c2d" stroke-width="1.5"/><circle r="3" fill="${dot[i]}"/>
      </g>`;
    }).join('');
    const stations=final?'':p.candidates.map((r,i)=>{
      const [x,y]=pos(r.s);
      return `<g transform="translate(${x} ${y})"><circle r="10.5" stroke="#a7a9cd" fill="#242942"/>
        <text y="4" fill="white" text-anchor="middle" font-family="monospace" font-size="12">${i+1}</text></g>`;
    }).join('');
    const graphic=`<svg id="wit-chart" class="wit-sky" viewBox="0 0 360 286" aria-hidden="true">
      <g fill="none" stroke="#90d7fa" opacity=".14">
        <path d="M15 143H345M180 13V273" stroke-dasharray="1 5"/>
        <circle cx="180" cy="143" r="52"/><circle cx="180" cy="143" r="104"/>
      </g>${star}
      <g id="wit-rays"></g>${sources}${stations}
      <path id="wit-scope" stroke="#dbffe8" stroke-width="1.6" fill="none" d="M-7-15H-15V-7M15-7V-15H7M15 7V15H7M-7 15H-15V7"/>
      <g fill="#bacedd" font-size="12" font-family="monospace"><text x="16" y="21">FACE ON</text>
      <path d="M16 258v5h58v-5" stroke="#97b1cb" fill="none"/><text x="16" y="278">25,000 ly</text></g>
    </svg>`;
    function update($,r,t){
      const [x,y]=pos(r.s);
      $('wit-scope').setAttribute('transform','translate('+x+' '+y+')');
      $('wit-rays').innerHTML=p.samples.map(({from},i)=>{
        const [u,v]=pos(from);
        return `<path d="M${u} ${v}L${x} ${y}" stroke="${dot[i]}" stroke-width="1.25" fill="none" opacity=".95" stroke-dasharray="2 3"/>`;
      }).join('');
      move($,t);
    }
    function move($,t){
      p.samples.forEach((e,i)=>{
        const el=$('wit-wave-'+i);
        el.setAttribute('r',round(Math.min(800,Math.max(0,t-e.act)*scale)));
        el.setAttribute('visibility',t>=e.act&&t-e.act<=260000?'visible':'hidden');
      });
    }
    function pick($,items,choose){
      const svg=$('wit-chart');
      svg.onclick=event=>{
        const matrix=svg.getScreenCTM();
        if(!matrix)return;
        const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
        let index=-1,best=final?18:26;
        items.forEach((r,i)=>{
          const [x,y]=pos(r.s),distance=Math.hypot(x-point.x,y-point.y);
          if(distance<best){best=distance;index=i;}
        });
        if(index!==-1)choose(index);
      };
    }
    return {graphic,update,move,pick};
  }
  function create(a,ui){
    const {action:btn,fmt,escape:esc,$}=a,{foot,modal}=ui;
    const back=()=>btn('contact-hub',icon('left')+' All minds','text-button');
    const card=p=>`<div class="wit-key">${p.samples.map((e,i)=>`<span style="--star:${dot[i]}">${e.from.name}</span>`).join('')}</div>`;
    const header=(n,total)=>icon('true')+' The wrong sky · Plate '+(n+1)+' / '+total;
    const pairNames=pair=>pair.samples.map(e=>e.from.name).join(' + ');
    function open(which){
      const trials=plates(a.model,a.view);
      if(!trials.length)return ui.open('contact-hub');
      const pending=trials.findIndex(p=>!p.solved);
      const n=trials[Number(which)]&&which!==''?Number(which):Math.max(0,pending);
      const p=plan(a.model,trials[n]);
      const eyebrow=header(n,trials.length),[left,right]=p.samples;
      const nav=trials.length===1?'':`<nav class="wit-tabs" aria-label="Recovered plates">
        ${trials.map((pair,i)=>btn('witness',(pair.solved?icon('check'):'')+pairNames(pair),
          'text-button',i,'aria-pressed="'+(i===n)+'"')).join('')}</nav>`;
      const records=`<details class="kiln-rules wit-records"><summary>Identify the two signatures</summary>
        ${p.samples.map(e=>`<div><strong>${e.from.name} · ${esc(e.choice)}</strong>${Impressions.figure(e)}</div>`).join('')}
        <p>These are the first replies from these worlds in your own survey. Their signatures preserve your choices. This plate replays the same two emissions for a hypothetical listener elsewhere.</p></details>`;
      const scene=sky(p,p.solved);
      const names=p.samples.map(e=>e.from.name);
      function locate(){
        modal('witness',eyebrow,'Who heard this sky?',`
          ${nav}<p class="intro">In this reconstruction, a telescope kept two thoughts and the silence between them. The sky washed its own address off the plate. Only three sites fit the surviving mount.</p>
          <div class="wit-target"><span class="kicker amber">Interval on the plate</span><strong>${interval(p,p.target,fmt)}</strong></div>
          <div class="wit-work">
            <section>${card(p)}${scene.graphic}</section>
            <section><div class="kicker">Try a telescope</div>
              <div class="wit-candidates">${p.candidates.map((r,i)=>`<button type="button" class="secondary" data-scope="${i}" aria-pressed="false">${i+1} · ${r.s.name}</button>`).join('')}</div>
              <div id="wit-estimate" role="status"></div>
            </section>
          </div>
          <p class="fine">Each thought reaches a telescope one year later for each light-year crossed. Add each crossing to the year of emission. Compare the order and gap with the plate.</p>
          <div class="wit-table" id="wit-table"></div>
          ${records}
          <div id="wit-feedback" role="status"></div>
          ${foot(back()+'<button type="button" class="text-button" id="wit-help">Calculate gap</button><button type="button" class="primary" id="wit-file">Identify telescope '+icon('arrow')+'</button>')}`,'wide');
        const choices=[...$('dialog').querySelectorAll('[data-scope]')];
        let r;
        function select(i){
          r=p.candidates[i];
          choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
          scene.update($,r,Math.min(...r.dates));
          $('wit-estimate').textContent='First arrival at '+r.s.name+' · '+fmt(Math.min(...r.dates));
          $('wit-table').innerHTML=`<table><thead><tr><th>Origin</th><th>Sent</th><th>Travel</th><th>Arrives</th></tr></thead>
            <tbody>${names.map((label,j)=>`<tr><th scope="row">${label}</th><td>${fmt(p.samples[j].act)}</td>
              <td>+${fmt(r.distances[j])}</td><td>${fmt(r.dates[j])}</td></tr>`).join('')}</tbody></table>`;
          $('wit-feedback').textContent='';
        }
        scene.pick($,p.candidates,select);
        choices.forEach((b,i)=>b.onclick=()=>select(i));
        $('wit-help').onclick=()=>{$('wit-estimate').textContent=r.s.name+' · '+interval(p,r,fmt);};
        $('wit-file').onclick=()=>{
          if(r.s.id===p.target.s.id){reach();return;}
          const why=Math.sign(r.gap)!==Math.sign(p.target.gap)?'The order does not match.':
            'The interval is '+fmt(Math.abs(Math.abs(r.gap)-Math.abs(p.target.gap)))+' years too '+(Math.abs(r.gap)>Math.abs(p.target.gap)?'long.':'short.');
          $('wit-feedback').textContent=r.s.name+' would record '+interval(p,r,fmt)+'. '+why;
        };
        select(0);
      }

      function reach(){
        const margin=p.delta-p.span;
        const possible=margin>=0;
        const question='Could '+right.from.name+' have heard '+left.from.name+' in time to answer?';
        modal('witness-reach',eyebrow,'A reply, or a coincidence?',`
          <p class="intro">You found ${p.target.s.name}. Under the first impression a keeper has scratched two words into the plate. <em>They answered.</em></p>
          ${card(p)}
          <div class="wit-target">
            <span class="kicker amber">${p.target.s.name} recorded</span><strong>${interval(p,p.target,fmt)}</strong>
            <span class="fine">Our observer recorded ${interval(p,p.observer,fmt)}.</span>
          </div>
          <div class="wit-givens">
            <div><small>${left.from.name} sent</small><strong>${fmt(left.act)}</strong></div>
            <div><small>${right.from.name} sent</small><strong>${fmt(right.act)}</strong></div>
            <div><small>Direct distance</small><strong>${fmt(p.span)} ly</strong></div>
          </div>
          <h3>${question}</h3>
          <p class="fine">Count a light signal arriving in the same year as just in time. The observer’s location cannot change either emission year.</p>
          <div class="wit-decide"><button type="button" class="secondary" id="wit-possible">Time allowed it</button>
            <button type="button" class="secondary" id="wit-impossible">Light was too slow</button></div>
          <div id="wit-feedback" role="status"></div>
          ${records}
          ${foot(back()+'<button type="button" class="text-button" id="wit-recheck">Check the plate again</button>')}`);
        $('wit-recheck').onclick=locate;
        function judge(answer){
          if(answer!==possible){
            $('wit-feedback').textContent='The two emissions were '+fmt(p.delta)+' years apart. Compare that with the '+fmt(p.span)+' years needed to travel directly between them.';
            return;
          }
          if(!a.view.witnesses.includes(p.id))a.view.witnesses.push(p.id);
          a.save(true);a.cue('solve');open(n);
        }
        $('wit-possible').onclick=()=>judge(true);
        $('wit-impossible').onclick=()=>judge(false);
      }
      function reconstruct(){
        const early=p.all.filter(r=>r.gap<0),same=p.all.filter(r=>r.gap===0);
        const first=early[0],margin=p.delta-p.span;
        const explanation=margin>=0?
          'Light from '+names[0]+' could reach '+names[1]+' '+(margin?fmt(margin)+' years before the second thought.':'in the very year of the second thought.')+
          ' The keeper was right about the timing. A date alone cannot tell us whether anyone listened.':
          'The second thought left '+fmt(-margin)+' years before the first could get there. The keeper mistook the order of the echoes for a conversation.';
        const result=early.length?fmt(early.length)+' of '+p.all.length+' systems hear '+names[1]+' first.':
          'None of the '+p.all.length+' systems hears '+names[1]+' first.';
        const dates=p.samples.map(e=>e.act);
        const min=dates[0];
        modal('witness-result',eyebrow,margin>=0?'Room for an answer':'Two solitary thoughts',`
          ${nav}<p class="intro">${explanation}</p>
          <div class="wit-target"><span class="kicker amber">Across the disk · ${p.target.s.name} identified</span>
            <strong>${result}</strong>${same.length?'<span class="fine">'+same.length+' see both emissions arrive in one year.</span>':''}
          </div>
          <div class="wit-work">
            <section>${card(p)}${scene.graphic}</section>
            <section>
              <label class="input-label" for="wit-place">Listen from</label>
              <select id="wit-place" class="full">
                <option value="-1">Our observer</option>
                ${p.all.slice().sort((a,b)=>a.s.name.localeCompare(b.s.name)).map(r=>`<option value="${r.s.id}">${r.s.name}</option>`).join('')}
              </select>
              <div id="wit-estimate" role="status"></div>
              <div class="relay-note-actions">
                <button class="text-button" id="wit-home">From home</button>
                <button class="text-button" id="wit-found">${p.target.s.name}</button>
                ${first?'<button class="text-button" id="wit-flip">Hear '+names[1]+' first</button>':''}
              </div>
            </section>
          </div>
          <p class="fine">Select a star on the chart or in the list. Each dot takes the color of the thought that arrives first there. White means a tie. The expanding circles show how far light has traveled. Move time here without moving the survey clock.</p>
          <div class="wit-track"><label for="wit-time" id="wit-date"></label>
            <input id="wit-time" type="range" min="${min}" step="1" class="full">
            <div class="relay-note-actions">
              <button type="button" class="text-button" id="wit-start">First emission</button>
              <button type="button" class="text-button" id="wit-second">Second emission</button>
              <button type="button" class="text-button" id="wit-arrive-0">${names[0]} arrives</button>
              <button type="button" class="text-button" id="wit-arrive-1">${names[1]} arrives</button>
            </div>
            <div id="wit-heard" role="status"></div>
          </div>${records}
          ${foot(back()+'<button type="button" id="wit-visit" class="secondary">Find on galaxy</button>'+
            (pending>=0?btn('witness','Next plate '+icon('arrow'),'primary',pending):btn('close','View galaxy','primary')))}`,'wide');
        const clock=$('wit-time'),place=$('wit-place');
        let receiver;
        function paint(){
          const t=clock.valueAsNumber;
          $('wit-date').textContent='Reconstruction · Year '+fmt(t);
          clock.setAttribute('aria-valuetext',fmt(t)+' years');
          scene.move($,t);
          $('wit-heard').innerHTML=names.map((label,j)=>{
            const arrived=t>=receiver.dates[j],fired=t>=dates[j];
            const state=arrived?'Heard '+fmt(t-receiver.dates[j])+' yr ago':fired?'In flight · '+fmt(receiver.dates[j]-t)+' yr left':'Not yet sent';
            return `<span style="--star:${dot[j]}"><strong>${label}</strong>${state}</span>`;
          }).join('');
        }
        const set=t=>{clock.value=t;paint();};
        function choose(index){
          receiver=index===-1?p.observer:p.all[index];
          place.value=String(receiver.s.id);
          $('wit-estimate').textContent=interval(p,receiver,fmt);
          $('wit-visit').disabled=index===-1;
          clock.max=Math.max(...receiver.dates,min+1);
          const firstArrival=Math.min(...receiver.dates);
          scene.update($,receiver,firstArrival);set(firstArrival);
        }
        scene.pick($,p.all,choose);
        place.onchange=()=>choose(Number(place.value));
        clock.oninput=paint;
        $('wit-start').onclick=()=>set(min);
        $('wit-second').onclick=()=>set(dates[1]);
        $('wit-arrive-0').onclick=()=>set(receiver.dates[0]);
        $('wit-arrive-1').onclick=()=>set(receiver.dates[1]);
        $('wit-home').onclick=()=>choose(-1);
        $('wit-found').onclick=()=>choose(p.target.s.id);
        if(first)$('wit-flip').onclick=()=>choose(first.s.id);
        $('wit-visit').onclick=()=>{
          if(receiver.s.id===-1)return;
          ui.close();a.select(receiver.s.id,true);a.toast('Reconstruction closed · Original survey clock unchanged');
        };
        choose(p.target.s.id);
      }
      if(p.solved)reconstruct();else locate();
    }
    return {witness:open};
  }
  root.Witness={plates,project,plan,link,create};
})(globalThis);
