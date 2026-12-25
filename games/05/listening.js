/* How much of a sky does a short watch miss? All intervals are half-open
   integer years. Count possible start dates exactly, even for a one-year
   pulse in twelve billion years. No stepping or random trials are needed. */
(function(root){
  'use strict';
  const C=Chorus,Q=Couriers,K=Kiln;
  function publicRecords(state,couriers,received){
    const records=[];
    for(const n of Object.values(state.nodes)){
      for(const row of C.spans(n.visible,received)){
        records.push({start:row.start,end:Math.min(row.end,state.now+1),band:'lamp',source:row.e.from});
      }
    }
    for(const c of couriers){
      if(!c.accepted||c.slot.mode==='keep')continue;
      const start=c.contact+(received?c.lag:0);
      records.push({start,end:Math.min(state.now+1,start+c.lifetime),band:'archive',source:c.target});
    }
    return records;
  }
  function comparison(state,couriers,received){
    // Use the same definition as the receiver panel. A whole century must
    // fit before the observation year for its probability to be defined.
    const counts=exposure(publicRecords(state,couriers,received),C.start,state.now+1,100);
    return {years:counts.listening,miss:counts.duration<100?'Under 100 yr':percentage(counts.possible-counts.heard,counts.possible)};
  }
  function collect(model,v,contact,received){
    const records=[];
    function add(start,end,band,source){
      if(start<=v.now&&end>start)records.push({start,end:Math.min(end,v.now+1),band,source});
    }
    const pulse=(t,source)=>add(t,t+1,'private',source);
    for(const s of model.stars){
      const offset=received?s.delay:0;
      add(s.start+offset,s.end+offset,'radio',s);
    }
    if(!contact)return records;
    const state=C.observe(model,v,received),couriers=Q.observe(model,v,received);
    records.push(...publicRecords(state,couriers,received));
    for(const n of Object.values(state.nodes)){
      for(const e of n.visible)if(e.kind!=='voice')pulse(received?e.arrived:e.act,e.from);
      for(const e of n.inbound)pulse(received?e.confirmed:e.joined,e.peer);
    }
    for(const run of K.visible(model,v))pulse(received?run.received:run.delivered,model.stars[1]);
    for(const c of couriers){
      if(c.accepted&&c.slot.mode==='keep')pulse(c.contact+(received?c.lag:0),c.target);
    }
    return records;
  }
  function merge(ranges){
    const joined=[];
    for(const [a,b] of ranges.sort((x,y)=>x[0]-y[0])){
      if(b<=a)continue;
      const previous=joined.at(-1);
      if(!previous||previous[1]<a)joined.push([a,b]);
      else previous[1]=Math.max(previous[1],b);
    }
    return joined;
  }
  function inverse(windows,lo,hi){
    let pos=lo;
    const gaps=[];
    for(const [a,b] of windows){
      if(a>pos)gaps.push([pos,a]);
      pos=b;
    }
    if(pos<hi)gaps.push([pos,hi]);
    return gaps;
  }
  const years=windows=>windows.reduce((sum,[a,b])=>sum+b-a,0);
  function exposure(records,lo,hi,length){
    const visible=records.filter(e=>e.end>lo&&e.start<hi);
    const duration=Math.max(1,Math.min(length,hi-lo));
    const limit=hi-duration+1;
    // [t,t+D) intersects [a,b) exactly for a-D+1 <= t < b.
    const windows=merge(visible.map(e=>[Math.max(lo,e.start-duration+1),Math.min(limit,e.end)]));
    const dark=inverse(windows,lo,limit);
    const on=merge(visible.map(e=>[Math.max(lo,e.start),Math.min(hi,e.end)]));
    const blank=inverse(on,lo,hi);
    const largest=blank.reduce((best,p)=>p[1]-p[0]>=best[1]-best[0]?p:best,[lo,lo]);
    return {visible,lo,hi,limit,duration,windows,dark,possible:limit-lo,heard:years(windows),
      listening:years(on),longest:largest[1]-largest[0],blank:largest};
  }
  const colors={radio:'#96acff',lamp:'#ffcb7f',archive:'#97eed4',private:'#ffb4dc'};
  const names={radio:'Radio',lamp:'Home beacons',archive:'Traveling archives',private:'Private receipts'};
  const filter={
    public:e=>e.band==='lamp'||e.band==='archive',
    all:e=>e.band!=='private',
    radio:e=>e.band==='radio',
    held:e=>e.band!=='radio'
  };
  function percentage(hits,total){
    if(hits===0)return '0%';
    if(hits===total)return '100%';
    const value=100*hits/total;
    if(value<.01)return '<0.01%';
    if(value>99.99)return '>99.99%';
    return Number(value.toFixed(2))+'%';
  }
  function radioWatch(model,now,received=true,span=1e9,duration=100){
    const hi=now+1,lo=Math.max(0,hi-span);
    const x=exposure(collect(model,{now},false,received),lo,hi,duration);
    return {...x,miss:percentage(x.possible-x.heard,x.possible)};
  }
  function strip(x){
    const step=300/x.possible;
    return `<svg viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true">
      <rect width="300" height="8" fill="#24324a"/>
      ${x.windows.map(([a,b])=>`<rect x="${(a-x.lo)*step}" width="${Math.max(.75,(b-a)*step)}" height="8" fill="currentColor"/>`).join('')}
    </svg>`;
  }
  function film(x,channels){
    const left=11,range=598,span=x.hi-x.lo;
    const px=t=>left+range*(t-x.lo)/span;
    const tracks=channels.map((key,i)=>{
      const y=12+i*25;
      const bands=x.visible.filter(e=>e.band===key).map(e=>{
        const track=(e.source.id*29)%7;
        const a=px(Math.max(x.lo,e.start)),b=px(Math.min(x.hi,e.end));
        return `<rect x="${a}" y="${y+track*2}" width="${Math.max(1,b-a)}" height="4" rx="1" opacity=".8"/>`;
      }).join('');
      return `<g fill="${colors[key]}"><rect x="11" y="${y-2}" width="598" height="20" opacity=".065"/>${bands}</g>`;
    }).join('');
    const base=channels.length*25+15;
    const areas=x.windows.map(([a,b])=>{
      const scale=range/(x.limit-x.lo);
      return `<rect x="${left+(a-x.lo)*scale}" y="${base}" width="${Math.max(.9,(b-a)*scale)}" height="7" rx="2" fill="#c6ffeb"/>`;
    }).join('');
    return `<svg class="watch-film" viewBox="0 0 620 ${base+18}" aria-hidden="true">
      <g stroke="#7babcc" opacity=".18">${Array.from({length:11},(_,i)=>`<path d="M${left+i*range/10} 6v${base-10}"/>`).join('')}</g>
      ${tracks}
      <rect x="11" y="${base}" width="598" height="7" rx="2" fill="#35405a"/>${areas}
      <rect id="watch-range" y="6" height="${base-10}" stroke="#fff4d8" stroke-width="1.6" fill="#fff3db" fill-opacity=".09"/>
      <path id="watch-start" d="M-5 0L0 6L5 0Z" fill="#edfff8"/>
    </svg>`;
  }
  function create(a,ui){
    const {action:btn,$,fmt,units}=a,{foot,modal}=ui;
    function open(origin){
      const v=a.view,model=a.model,contact=a.data.mode==='contact'&&v.now>=C.start;
      const back=origin==='hub'?'contact-hub':'stats';
      const hi=v.now+1;
      const rng=Universe.random('watch '+model.seed+' '+hi);
      const horizons=contact?[['contact','Since first contact'],['first','Since first radio'],['start','From year zero']]:
        [['first','Since first radio'],['start','From year zero']];
      const choices=contact?[['public','Public contact signals'],['held','Contact with private receipts'],['radio','Ordinary radio'],['all','All public channels']]:
        [['radio','Ordinary radio']];
      const option=([value,title])=>`<option value="${value}">${title}</option>`;
      modal('listening',icon('wave')+' Survey · Listening time','Would we hear them?',`
        <p class="intro">Arrive in a year chosen at random. Listen without interruption. How often would the receiver find even one signal?</p>
        <div class="watch-knobs">
          <label>Survey interval<select id="watch-domain">${horizons.map(option).join('')}</select></label>
          <label>Time spent listening<select id="watch-duration"></select></label>
          <label ${contact?'':'hidden'}>Receiver<select id="watch-band">${choices.map(option).join('')}</select></label>
          <label>Perspective<select id="watch-lens"><option value="received">Received light</option><option value="actual">Actual emissions</option></select></label>
        </div>
        <div class="watch-answer" id="watch-answer" role="status"></div>
        <section class="watch-strip">
          <div class="watch-key" id="watch-key"></div>
          <div id="watch-film"></div>
          <div class="watch-ends" id="watch-ends"></div>
          <label for="watch-date" id="watch-label"></label>
          <input type="range" min="0" step="1" id="watch-date">
          <div class="relay-note-actions">
            <button type="button" class="text-button" id="watch-draw">Draw a year</button>
            <button type="button" class="text-button" id="watch-quiet">Find silence</button>
            <button type="button" class="text-button" id="watch-hear">Find a signal</button>
          </div>
          <p id="watch-sample" role="status"></p>
        </section>
        <details class="kiln-rules"><summary>Read the film and the odds</summary>
          <p>Each colored band records one or more transmissions. Very short events are widened to one pixel. The pale strip below marks successful start years on the slider. The white frame shows your listening period above it.</p>
          <p>Every possible whole start year counts equally. A watch must fit inside the selected dates. Overlapping signals count once. The result uses exact intervals, even when one year is too short to draw.</p>
          ${contact?`<p>Home beacons flash once a year until the next thought or material decay. Their fictional service lives depend on the instrument settings. Public archive voices last for their imprint lifetimes. Private memories make no public sound. Add private receipts to include a single pulse for each private exchange, link confirmation, clay receipt and sealed archive answer.</p>`:''}
          ${contact?`<p>What powers a home beacon? Nacre gets 5,000 years per wet shell. At Ilex, subtract the shadow reach from nine and multiply by 4,000 years. Orra gets 13,500 years for a deep bell, twice that for a high bell or four times that for a shared bell. Veyra gets 6,000 years for the sail and as much again for each unit of pull and borrowed rain. Dawn, Noon and Dusk give Thren 18,000, 36,000 or 54,000 years respectively as the lone voter. Pelion gets 40,000 per intact grain.</p>`:''}
          <p>This experiment ignores signal strength, noise and the direction of public emissions. It looks only through the survey date. The result describes this fictional history.</p>
        </details>
        ${foot(btn(back,icon('left')+(back==='stats'?' Statistics':' All minds'),'text-button')+
          '<button type="button" class="primary" id="watch-visit">Visit this year</button>')}`,'wide');
      const domain=$('watch-domain'),duration=$('watch-duration'),band=$('watch-band'),lens=$('watch-lens'),date=$('watch-date');
      lens.value=v.received?'received':'actual';
      let x,chosen=null,readings,lo;
      function update(){
        const t=date.valueAsNumber,end=t+x.duration;
        const sample=x.visible.filter(e=>e.start<end&&e.end>t).sort((a,b)=>a.start-b.start);
        chosen=sample[0]||null;
        const count=new Set(sample.map(r=>r.source.id)).size;
        const range=fmt(t)+(x.duration>1?' – '+fmt(end-1):'');
        $('watch-label').textContent='Listening · '+range;
        date.setAttribute('aria-valuetext',range+' · '+count+' systems');
        const beam=$('watch-range');
        beam.setAttribute('x',11+598*(t-x.lo)/(x.hi-x.lo));
        beam.setAttribute('width',Math.max(1.5,598*x.duration/(x.hi-x.lo)));
        $('watch-start').setAttribute('transform','translate('+(11+598*(t-x.lo)/Math.max(x.possible-1,1))+' '+(Number(beam.getAttribute('height'))+13)+')');
        $('watch-sample').textContent=chosen?
          count+' '+(count===1?'system':'systems')+' heard. First detection at '+chosen.source.name+' in '+fmt(Math.max(t,chosen.start))+' · '+names[chosen.band]+'.':
          'Silence for the whole watch. This receiver would file an empty sky.';
        $('watch-visit').textContent=chosen?'Visit first detection':'Visit silent year';
      }
      function change(){
        const received=lens.value==='received';
        readings=collect(model,v,contact,received);
        const first=Math.min(...readings.filter(e=>e.band==='radio').map(e=>e.start));
        lo=domain.value==='contact'?C.start:domain.value==='first'&&Number.isFinite(first)?first:0;
        domain.options[contact?1:0].disabled=!Number.isFinite(first);
        if(!Number.isFinite(first)&&domain.value==='first')domain.value='start';
        const selected=Number(duration.value)||100;
        const lengths=[1,100,1000,10000,100000,1e6,10e6,100e6,1e9].filter(n=>n<hi-lo);
        lengths.push(hi-lo);
        duration.innerHTML=lengths.map(n=>option([n,n===hi-lo?'Entire interval':units(n)])).join('');
        duration.value=String(lengths.filter(n=>n<=selected).at(-1)||1);
        const channels=Object.keys(colors).filter(key=>filter[band.value]({band:key}));
        x=exposure(readings.filter(filter[band.value]),lo,hi,Number(duration.value));
        const total=x.possible,blank=x.possible-x.heard;
        $('watch-answer').innerHTML=`<strong>${a.escape(percentage(blank,total))}</strong><div><span>chance of hearing nothing</span>
          <small>${fmt(blank)} of ${fmt(total)} possible start years · Longest quiet stretch ${units(x.longest)}</small></div>`;
        $('watch-key').innerHTML=channels.map(k=>`<span style="--key:${colors[k]}">${names[k]}</span>`).join('');
        $('watch-film').innerHTML=film(x,channels);
        $('watch-ends').innerHTML=`<span>${fmt(lo)}</span><span>${fmt(hi-1)}</span>`;
        const previous=Number(date.value);
        date.min=lo;date.max=x.limit-1;
        date.disabled=x.possible===1;
        date.value=previous>=lo&&previous<x.limit?previous:x.limit-1;
        $('watch-draw').disabled=x.possible===1;
        $('watch-quiet').disabled=!blank;$('watch-hear').disabled=!x.heard;
        update();
      }
      function find(windows){
        const current=date.valueAsNumber;
        const start=windows.find(([a])=>a>current)||windows[0];
        if(start){date.value=start[0];update();}
      }
      for(const input of [domain,duration,band,lens])input.onchange=change;
      date.oninput=update;
      $('watch-draw').onclick=()=>{date.value=lo+Math.floor(x.possible*rng());update();};
      $('watch-hear').onclick=()=>find(x.windows);
      $('watch-quiet').onclick=()=>find(x.dark);
      $('watch-visit').onclick=()=>{
        const t=date.valueAsNumber,received=lens.value==='received';
        ui.close();a.go(chosen?Math.max(t,chosen.start):t,received,true);
        if(chosen)a.select(chosen.source.id,true);
      };
      change();
    }
    return {listening:open};
  }
  root.Listening={collect,exposure,comparison,radioWatch,strip,create};
})(globalThis);
