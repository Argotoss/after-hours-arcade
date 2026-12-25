'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const icons = {
    sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
    help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3h.01"/>',
    restart:'<path d="M4 10a8.3 8.3 0 1 1 .8 7M4 4v6h6"/>',
    undo:'<path d="M10 6 4 12l6 6M4 12h10q6 0 6 7"/>',
    arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    close:'<path d="M5 5l14 14m0-14L5 19"/>',
    passenger:'<circle cx="12" cy="6" r="3.5" fill="currentColor"/><path d="M5 21v-4a7 7 0 0 1 14 0v4z" fill="currentColor"/>',
    home:'<path d="M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7" />',
    tick:'<path d="m4 12 5 5L20 6"/>',
    tide:'<path d="M2 7q2 3 5 0t5 0 5 0 5 0M2 13q2 3 5 0t5 0 5 0 5 0M2 19q2 3 5 0t5 0 5 0 5 0"/>',
    bell:'<path d="M5 15V9a7 7 0 0 1 14 0v6l2 3H3zM10 21q2 2 4 0"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    enter:'<path d="M20 5v9H4m6-6-6 6 6 6"/>'
  };
  const icon = (id,size=22) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[id]}</svg>`;
  const lines=['A','B'];
  const ink='#102936', cream='#ffefc9';
  const colors = {A:'#ffb649',B:'#79dde2'};
  const stops = {
    u:{name:'Upper Hall', x:244,y:245,line:'A'},
    d:{name:'Dry Street', x:130,y:400,line:'A'},
    c:{name:'Cable House',x:245,y:555,line:'A'},
    h:{name:'Exchange',x:500,y:400,line:'H'},
    p:{name:'North Pier',x:750,y:245,line:'B'},
    m:{name:'Market',x:870,y:400,line:'B'},
    e:{name:'East Bank',x:750,y:555,line:'B'}
  };
  const name = key => stops[key].name;
  const edges = {
    du:'M130 400V340Q130 320 144 306L190 260Q205 245 225 245H244',
    dc:'M130 400V460Q130 480 144 494L190 540Q205 555 225 555H245',
    dh:'M130 400H500',
    uh:'M244 245H320Q342 245 355 260L467 385Q480 400 500 400',
    ch:'M245 555H320Q342 555 355 540L467 415Q480 400 500 400',
    mp:'M870 400V340Q870 320 856 306L810 260Q795 245 775 245H750',
    me:'M870 400V460Q870 480 856 494L810 540Q795 555 775 555H750',
    mh:'M870 400H500',
    ph:'M750 245H680Q658 245 645 260L533 385Q520 400 500 400',
    eh:'M750 555H680Q658 555 645 540L533 415Q520 400 500 400'
  };
  const order={A:['u','d','c','h'],B:['p','m','e','h']};
  const link=(x,y)=>edges[x+y]?x+y:edges[y+x]?y+x:null;
  const people = ['Ada','Sol','June','Bea','Finn','Ren'];
  const shifts = [
    {title:'The first high tide', start:['d','m'], trips:9, routes:['de','um','cp','mc','pd','eu'],
     tides:[[0,'dh','mh'],[3,'uh','mh'],[6,'ch','ph']],
     opening:'Both low bridges are under water. Take the long way round.',
     ending:'The station cat sleeps through the last two bells. A baker leaves a paper bag on the sill.',
     stories:[
       ['I’ve got six warm rolls in my coat. The bag gave out at the bakery.','Five made it home warm. I ate the sixth on the bridge.'],
       ['My sister’s minding the stall. She swears she can still sell ice in October.','All she had left was a paper cup and a very cold thumb.'],
       ['I’m meeting a boat. Look for a yellow cabin lamp and a dog on the roof.','The dog knew me before the skipper did.'],
       ['I left the good sheets on the line. That sky’s got me worried.','One blew next door. We waved to each other through it.'],
       ['I’ve got a piano key in my pocket. Middle C, if I got it right.','It fits. The first tune was dreadful.'],
       ['I promised to put out the chairs for tomorrow’s rehearsal.','I put one in the front row for the conductor.']
     ]},
    {title:'Market night', start:['u','p'],trips:8, routes:['uc','de','cp','mu','pd','em'],
     tides:[[0,'du','ph'],[3,'dc','mh'],[6,'ch','me']],
     opening:'A shorter shift tonight. Two riders can stay on the same tram all the way home.',
     ending:'The market lights go out one stall at a time. From up here it looks like someone closing a piano.',
     stories:[
       ['The bread box up at the hall has two latches. I’m taking the broken one home.','I cut a new latch from a tin of tea. It even smells right.'],
       ['Ice delivery. I wrapped it in three newspapers and the sports section.','Half a block left. Enough for my sister’s birthday lemonade.'],
       ['The dog from the boat followed me all the way up the hill. We’re heading back.','He went straight to his bunk. Never even looked round.'],
       ['I made a stage curtain from two old sheets. The seam goes right down the middle.','Nobody noticed the seam. They were watching the shadows on it.'],
       ['A whole tub of black piano keys turned up in a fishing net this morning.','There was a little brass pedal at the bottom, too.'],
       ['I heard the fishmonger humming our song. We still need a bass.','He’ll sing if his brother can come. I said to bring the whole stall.']
     ]},
    {title:'The long crossing', start:['c','e'],trips:8,routes:['cm','dp','ue','eu','mc','pd'],
     tides:[[0,'ch','mp'],[2,'du','eh'],[5,'dh','mp']],
     opening:'Both trams start on the south shore. Check the tide table before they leave.',
     ending:'From the upper hall, a piano starts up. Someone has left the windows open for the night shift.',
     stories:[
       ['I said I’d bring bread to the choir supper. Six loaves this time. Sturdier bag.','They tore the last loaf in half and sent some down to the depot.'],
       ['My sister’s got a new stall on the pier. First night. I’m bringing a lamp.','You can see it all the way from Dry Street.'],
       ['The boat dog’s asleep on my shoes. We’re off to the vet across the water.','Good news. He’s just pretending to limp for the biscuits.'],
       ['I stitched silver stars to the back of the curtain. Turn it round for the last song.','When the lights went down, the whole room gasped.'],
       ['The piano’s still missing one note. I’m borrowing a little bell from the neighbours.','We tied the bell to the hammer with a shoelace. Perfect E flat.'],
       ['The basses are all here. Going back for my dad. He thinks the concert’s tomorrow.','He took the seat in front. You could hear him singing from the street.']
     ]}
  ];
  let night=0, turn=0, places={}, riders=[], chosen={}, history=[], note, mode='intro', busy=false;
  let sounds=false, audio, moving=null, modalKind=null, opener=null, compact=false;
  const best = [null,null,null];
  const shift = () => shifts[night];
  const blocked = () => shift().tides.filter(([from])=>from<=turn).at(-1).slice(1);
  const left = () => shift().trips-turn;
  const homeCount = () => riders.filter(r=>r.at==='home').length;
  const pad=n=>String(n).padStart(2,'0');
  function time(t=turn){
    const minutes = 22*60-(shift().trips-t)*5;
    return pad(Math.floor(minutes/60))+':'+pad(minutes%60);
  }
  function options(line){
    return order[line].filter(key=>link(places[line],key)).concat(places[line]);
  }
  function selected(line){return chosen[line]!==undefined}
  function ready(){return lines.every(selected)}
  function allowed(line,key) {
    return options(line).includes(key)&&!blocked().includes(link(places[line],key));
  }
  function announce(message) { $('live').textContent=message }
  function setup(n=night,begin=false) {
    if(busy)return;
    night=n; turn=0; chosen={}; history=[]; mode=begin?'play':'intro';
    places={A:shift().start[0],B:shift().start[1]};
    riders=shift().routes.map(([from,to],i)=>({from,to,at:from,i}));
    note=['From the depot',shift().opening];
    if(begin) { collect(); ding('start') }
    renderAll();
    if(begin) announce(`Shift ${night+1} begins. ${left()} trips left. Choose a stop for each tram.`);
  }
  function collect() {
    // All doors open together. A just-arrived passenger can change lines in this same turn.
    for(const rider of riders) {
      if(lines.includes(rider.at))continue;
      for(const line of lines) {
        if(places[line]===rider.at && (rider.at!=='h'||stops[rider.to].line===line)) {
          rider.at=line;
          break;
        }
      }
    }
  }
  function arrive() {
    let transfers=0;
    const arrived=[];
    for(const r of riders) {
      if(!lines.includes(r.at))continue;
      const here=places[r.at];
      if(r.to===here) {r.at='home'; arrived.push(r.i)}
      else if(here==='h' && stops[r.to].line!==r.at) {r.at='h';transfers++}
    }
    const waiting=riders.filter(r=>r.at==='h').length;
    collect();
    const switched=waiting-riders.filter(r=>r.at==='h').length;
    if(arrived.length) {
      const i=arrived[0];
      note=[people[i]+' · '+name(riders[i].to),'“'+shift().stories[i][1]+'”'];
    } else if(switched) {
      note=['At Exchange',switched===1?'One rider changed trams under the glass roof.':switched+' riders changed trams under the glass roof.'];
    } else if(transfers) {
      note=['At Exchange',transfers===1?'One rider is waiting under the glass roof for the other tram.':'Riders are waiting under the glass roof for the other tram.'];
    } else if(shift().tides.some(([n])=>n===turn)) {
      note=['The tide has turned','The flooded tracks have changed. Check the new crossings on the map.'];
    } else {
      const aboard=riders.filter(r=>lines.includes(r.at));
      const r=aboard.length?aboard[(turn-1)%aboard.length]:riders.find(r=>r.at!=='home');
      if(r)note=[people[r.i]+' · '+(lines.includes(r.at)?'Tram '+r.at:name(r.at)),'“'+shift().stories[r.i][0]+'”'];
    }
    chosen={}; busy=false; moving=null;
    const allHome=homeCount()===riders.length;
    if(allHome||left()===0){
      mode='end';
      if(allHome&&(best[night]===null||turn<best[night]))best[night]=turn;
    }
    renderAll();
    ding(allHome?'win':arrived.length?'home':'stop');
    announce(`${time()}. ${homeCount()} of 6 home. ${left()} trips left. ${mode==='end'?(allHome?'Everyone is home.':'The shift is over.'):note.join('. ')}`);
    if(mode==='end') $('panel').querySelector('.action')?.focus({preventScroll:true});
  }
  function undo() {
    if(busy||!history.length)return;
    const old=history.pop();
    turn=old.turn;places=old.places;riders=old.riders;chosen=old.chosen;note=old.note;mode='play';
    renderAll();
    announce('Last trip undone. '+time()+'.');
  }
  function choose(line,key) {
    if(busy||mode!=='play'||!allowed(line,key))return;
    chosen[line]=key;
    for(const el of document.querySelectorAll('[data-line]')){
      if(el.dataset.line===line)el.setAttribute('aria-pressed',el.dataset.stop===key?'true':'false');
    }
    drawRoutes();
    updateAction();
    announce(`Tram ${line} ${places[line]===key?'holding at':'to'} ${name(key)}. ${ready()?'Ready to dispatch.':'Choose the other tram.'}`);
    ding('switch');
  }
  function dispatch() {
    if(busy||mode!=='play'||!ready()||document.hidden)return;
    if(!lines.every(line=>allowed(line,chosen[line])))return;
    history.push({turn,places,riders:riders.map(r=>({...r})),chosen:{...chosen},note});
    busy=true;
    const prev=places;
    places={...chosen};
    turn++;
    const tracks=lines.map(line=>{
      const from=prev[line],to=places[line];
      const id=link(from,to);
      const element=id?$('edge-'+id):null;
      return {line,from,to,element,reverse:id&&id[0]!==from,len:element?.getTotalLength()||0};
    });
    updateAction();
    document.querySelectorAll('.route').forEach(el=>el.disabled=true);
    $('undo').disabled=true;
    ding('go');
    const duration=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:680;
    let previous=null,elapsed=0,frame=null;
    function travel(now){
      if(document.hidden||$('dialog').open){previous=null;return}
      if(previous!==null)elapsed+=Math.min(100,now-previous);
      previous=now;
      const t=duration?Math.min(elapsed/duration,1):1;
      const eased=t*t*(3-2*t);
      for(const {line,from,to,element,reverse,len} of tracks){
        if(!element)continue;
        const p=element.getPointAtLength(len*(reverse?1-eased:eased));
        p.x+=offset(from,line)*(1-eased)+offset(to,line)*eased;
        $('car-'+line).setAttribute('transform',carTransform(p.x,p.y));
      }
      if(t<1)frame=requestAnimationFrame(travel);
      else arrive();
    }
    moving={pause(){cancelAnimationFrame(frame);previous=null}, resume(){cancelAnimationFrame(frame);previous=null;frame=requestAnimationFrame(travel)}};
    moving.resume();
  }
  const offset=(key,line)=>key==='h'?(line==='A'?-45:45):0;
  const carTransform=(x,y)=>`translate(${x} ${y-6}) scale(${compact?1.2:1})`;
  function resizeMap(){
    const rect=$('map').getBoundingClientRect();
    const ratio=rect.width/Math.max(rect.height,1);
    const w=ratio>1.65?Math.round(ratio*604):1000;
    const h=ratio<1.38?Math.round(912/ratio):665;
    $('plan').setAttribute('viewBox',`${(1000-w)/2} ${(665-h)*.45} ${w} ${h}`);
    $('plan').setAttribute('preserveAspectRatio','none');
    const small=rect.width<640;
    if(small!==compact){compact=small;if(!busy){drawStops();drawCars()}}
  }
  function drawRoutes(){
    const closed=blocked();
    let shapes='',markers='';
    for(const [key,d] of Object.entries(edges)){
      const line=stops[key[0]].line;
      const out=closed.includes(key);
      const lit=mode==='play'&&link(places[line],chosen[line])===key;
      const c=colors[line];
      shapes+=`<g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="${d}" transform="translate(0 6)" stroke="#061725" stroke-opacity=".6" stroke-width="21"/>
        <path d="${d}" stroke="#0c2531" stroke-width="21"/>
        <path d="${d}" stroke="#526165" stroke-width="17" stroke-dasharray="2 7" stroke-linecap="butt"/>
        <path id="edge-${key}" d="${d}" stroke="${out?'#7b4843':c}" stroke-width="${lit?14:10}"/>
        ${out?`<path d="${d}" stroke="#ff9575" stroke-dasharray="9 13" stroke-width="5" stroke-linecap="butt"/>`:''}
        ${lit?`<path d="${d}" stroke="#fff9dc" stroke-width="6"/>`:''}
        </g>`;
      if(out||lit)markers+=`<g data-marker="${key}" data-out="${out}" data-reverse="${key[0]!==places[line]}"></g>`;
    }
    $('rails').innerHTML=shapes+markers;
    for(const marker of $('rails').querySelectorAll('[data-marker]')){
      const path=$('edge-'+marker.dataset.marker);
      const mid=path.getTotalLength()*.5;
      const p=path.getPointAtLength(mid), next=path.getPointAtLength(mid+2);
      const angle=Math.atan2(next.y-p.y,next.x-p.x)*180/Math.PI+(marker.dataset.reverse==='true'?180:0);
      marker.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${compact?1.25:1})`);
      marker.innerHTML=marker.dataset.out==='true'?
        `<circle r="19" fill="#192d34"/><circle r="16" stroke="#ffe0ad" stroke-width="2.5" fill="#b24739"/>
          <path d="M-6-6 6 6M6-6-6 6" stroke="#fff1cd" stroke-linecap="round" stroke-width="4.5"/>`:
        `<g transform="rotate(${angle})"><circle r="15" fill="${ink}" stroke="#fff3c8" stroke-width="2.5"/><path d="M-4-7 4 0-4 7" fill="none" stroke="#fff4cc" stroke-width="4" stroke-linecap="round"/></g>`;
    }
  }
  function drawStops(){
    const scale=compact?1.39:1;
    const closures=blocked().map(([a,b])=>name(a)+' to '+name(b)).join(' and ');
    $('mapDescription').textContent=`Tram A is at ${name(places.A)} on the west shore line. Tram B is at ${name(places.B)} on the east shore line. The lines meet at Exchange. Flooded tracks run from ${closures}. Use the dispatch desk to set the routes.`;
    $('stops').innerHTML=Object.entries(stops).map(([key,{x,y,line,name:label}])=>{
      const atHub=key==='h', c=atHub?cream:colors[line];
      const waiting=riders.filter(r=>r.at===key).length;
      const drop=riders.filter(r=>lines.includes(r.at)&&r.to===key&&stops[r.to].line===r.at).length;
      const tags=[['passenger',waiting],['home',drop]].filter(([,n])=>n>0);
      const width=Math.round(label.length*(compact?11.2:10.4)+25+34*tags.length);
      const px=key==='m'?Math.min(x,1000-scale*width/2-9):key==='d'?Math.max(x,scale*width/2+9):x;
      const actionable=mode==='play'&&lines.some(l=>allowed(l,key));
      const title=`${label}${waiting?', '+waiting+' waiting':''}${drop?', '+drop+' going home':''}`;
      return `<g class="${actionable?'mapStop':''}" data-map="${key}" transform="translate(${x} ${y})">
        <title>${title}</title>
        <circle r="${atHub?22:16}" fill="${ink}" stroke="${c}" stroke-width="4"/>
        <circle r="${atHub?13:8}" fill="${cream}"/>
        ${atHub?`<path d="M-7 0h14m-9-5-5 5 5 5m4-10 5 5-5 5" fill="none" stroke="${ink}" stroke-width="2.5"/>`:''}
        <g transform="translate(${px-x} ${compact?23:21}) scale(${scale})">
        <rect x="${-width/2}" y="3" width="${width}" height="32" fill="#061a2a" rx="6" opacity=".65"/>
        <rect class="nameplate" x="${-width/2}" width="${width}" height="31" rx="5" stroke="${ink}" stroke-width="2.5" fill="${atHub?'#fff0c9':'#112d3a'}"/>
        <text x="${-17*tags.length}" y="22" text-anchor="middle" fill="${atHub?ink:cream}" font-size="${compact?20:18}" font-family="Arial, sans-serif" font-weight="700" letter-spacing="-.45">${label}</text>
        ${tags.map(([kind,count],i)=>`<g transform="translate(${width/2-19-34*i} 15.5)" fill="${c}">
          <rect x="-16" y="-13" width="33" height="26" rx="4" fill="${atHub?ink:c}"/>
          <g transform="translate(-14 -8) scale(.67)" fill="none" stroke="currentColor" color="${atHub?cream:ink}" stroke-width="2.5">${icons[kind]}</g>
          <text x="9" y="6" fill="${atHub?cream:ink}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="16">${count}</text>
        </g>`).join('')}</g>
      </g>`;
    }).join('');
  }
  function drawCars(){
    $('cars').innerHTML=lines.map(line=>{
      const s=stops[places[line]];
      return `<g id="car-${line}" transform="${carTransform(s.x+offset(places[line],line),s.y)}">${TramArt.car(line)}</g>`;
    }).join('');
  }
  function status(r) {
    return r.at==='home'?'Home at '+name(r.to):lines.includes(r.at)?'On tram '+r.at:'Waiting at '+name(r.at);
  }
  function drawTickets(){
    $('count').textContent=homeCount()+' / 6 home';
    $('tickets').innerHTML=riders.map(r=>{
      const done=r.at==='home',aboard=lines.includes(r.at);
      const label=`${people[r.i]} · ${status(r)} · ${name(r.from)} to ${name(r.to)}`;
      return `<button type="button" class="ticket ${done?'home':''}" data-person="${r.i}" aria-label="${label}" title="${label}">
        ${TramArt.portrait(r.i)}
        <span><b>${people[r.i]}${aboard?` <small style="color:${colors[r.at]}">${r.at}</small>`:''}</b>
          <em class="${done?'arrived':aboard?'on'+r.at:''}">${icon(done?'tick':'arrow',12)}${done?'Home':name(r.to)}</em></span>
        </button>`;
    }).join('');
  }
  function drawTime() {
    $('time').textContent=time();
    const minutes=22*60-left()*5;
    const hand=(angle,r)=>`M16 16l${Math.sin(angle)*r} ${-Math.cos(angle)*r}`;
    $('clockHands').setAttribute('d',hand(minutes*Math.PI/30,10)+hand(minutes*Math.PI/360,6));
  }
  function renderAll(){
    drawTime(); drawRoutes(); drawStops(); drawCars(); drawTickets();
    $('nights').innerHTML=`Shift ${pad(night+1)} / 03 ${icon('down',15)}`;
    $('date').textContent=(18+night)+' Oct 2087';
    if(mode==='intro')showIntro();
    else if(mode==='play')showDesk();
    else showResult();
  }
  function showIntro() {
    $('panel').innerHTML=`<div class="intro">
      ${TramArt.poster()}
      <div class="eyebrow">${shift().title}</div>
      <h2>Six rides home</h2>
      <p>Two stretches of track are flooded. You have <b>${left()} trips</b> to get everyone to the stops on their tickets by <b>22:00</b>.</p>
      <ol class="how">
        <li><i>1</i><span>Choose a stop for each tram, or select <b>Hold</b> to keep it in place.</span></li>
        <li><i>2</i><span><b>Dispatch</b> both trams. Riders get on and off automatically.</span></li>
        <li><i>3</i><span>Riders change lines at <b>Exchange</b>. They can wait there for the other tram.</span></li>
      </ol>
      <div class="bottom">
        <button class="action" id="start">Start shift ${icon('arrow',25)}</button>
        <div class="timeHint">${icon('pause',13)} Time only moves when you dispatch</div>
      </div>
    </div>`;
  }
  function linePanel(line){
    const from=places[line];
    const aboard=riders.filter(r=>r.at===line).length;
    const buttons=options(line).map((to,i)=>{
      const hold=from===to;
      const number=(line==='A'?1:5)+(hold?3:i);
      const closed=!allowed(line,to);
      const label=hold?'Hold':name(to);
      const action=hold?'Hold at '+name(from):'To '+name(to);
      return `<button type="button" class="route ${hold?'hold':''} ${closed?'flooded':''}" data-line="${line}" data-stop="${to}" data-key="${number}"
        aria-pressed="${chosen[line]===to}" aria-label="Tram ${line} · ${action}${closed?' · Flooded':''}" aria-keyshortcuts="${number}"
        title="${closed?'Flooded track':action+' ('+number+')'}" ${closed?'disabled':''}>
        ${closed?'<i class="closedMark">×</i>':`<kbd aria-hidden="true">${number}</kbd>`}
        ${label}${hold?icon('pause',13):''}
      </button>`;
    }).join('');
    return `<section class="lineBox ${line}" aria-label="Tram ${line} at ${name(from)}">
      <div class="lineHead">
        <span class="badge ${line}" aria-hidden="true">${line}</span>
        <div><small>${line==='A'?'Hill line':'Pier line'}</small><h3>${name(from)}</h3></div>
        <span class="aboard" aria-label="${aboard} aboard" title="${aboard} aboard">${icon('passenger',16)}${aboard}</span>
      </div>
      <div class="choices">${buttons}</div>
    </section>`;
  }
  function showDesk() {
    const nextTide=shift().tides.find(([from])=>turn<from);
    $('panel').innerHTML=`<div class="console">
      <div class="entry"><h2>Dispatch desk</h2><span class="step">${left()} ${left()===1?'trip':'trips'} left</span></div>
      ${lines.map(linePanel).join('')}
      <section class="note"><div class="kicker">${icon('bell',15)} ${note[0]}</div><p>${note[1]}</p></section>
      <div class="bottom">
        <button class="action" id="dispatch"></button>
        <div class="endRow">
          <button class="link" id="undo" ${history.length?'':'disabled'}>${icon('undo',17)}Undo</button>
          <button class="link" id="tides">${icon('tide',17)}Tide table${nextTide?`<span class="change">Next ${time(nextTide[0])}</span>`:''}</button>
        </div>
      </div>
    </div>`;
    updateAction();
  }
  function updateAction() {
    const button=$('dispatch');
    const pending=lines.filter(line=>!selected(line));
    const label=busy?'In transit…':ready()?'Dispatch · 5 min':pending.length===2?'Choose both routes':'Choose for tram '+pending[0];
    button.innerHTML=label+icon('enter',23);
    button.disabled=busy||!ready();
    button.setAttribute('aria-keyshortcuts','Enter');
  }
  function showResult() {
    const won=homeCount()===6;
    const finished=won&&best.every(n=>n!==null);
    const next=won?(finished?(night+1)%3:best.findIndex(n=>n===null)):night;
    const message=won?shift().ending:'The depot has closed. The station keeper puts on a kettle for those still waiting.';
    const replay=won?(finished?'Play another shift':'Next shift'):'Try this shift again';
    $('panel').innerHTML=`<div class="result">
      ${TramArt.poster()}
      <div class="eyebrow">${time()} · ${won?'Service complete':'End of service'}</div>
      <h2>${won?(finished?'Three nights, all home.':'Everyone’s home.'):'The last bell.'}</h2>
      <p>${message}</p>
      <div class="score"><strong>${homeCount()}/6</strong><span>riders home<br>in ${turn} trips</span></div>
      <div class="homeStory">${won?(finished?'Every ticket is punched. The lamps on the platform go dark.':'Open a passenger’s ticket to read how their journey ended.'):'Try collecting everyone on one shore before crossing to Exchange.'}</div>
      <div class="bottom">
        <button class="action" id="next" data-next="${next}">${replay} ${icon('arrow',25)}</button>
        <div class="endRow"><button class="link" id="undo">${icon('undo',17)} Undo last trip</button><button class="link" id="again">${icon('restart',16)} Restart</button></div>
      </div>
    </div>`;
  }
  function modal(kind,heading,content,label='Dispatch office') {
    const dlg=$('dialog');
    modalKind=kind;
    if(!dlg.open){opener=document.activeElement;moving?.pause()}
    dlg.innerHTML=`<button class="xButton" id="dismiss" aria-label="Close">${icon('close')}</button>
      <div class="eyebrow">${label}</div><h2 id="dialogTitle">${heading}</h2>${content}`;
    if(!dlg.open)dlg.showModal();
    $('dismiss').focus({preventScroll:true});
    dlg.scrollTop=0;
  }
  function dismiss() {
    if($('dialog').open)$('dialog').close();
  }
  function help(){
    modal('help','How to play',`<p>When the water rises, the dry walk home starts at a different stop. Get all six riders to the stops on their tickets by 22:00. Take your time between trips.</p>
      <h3>Set both routes</h3>
      <p>Choose a stop for each tram on the desk or map. <b>Hold</b> keeps a tram in place. <b>Dispatch</b> sends the trams and advances the clock five minutes, even if both hold.</p>
      <h3>Meet at Exchange</h3>
      <p>Tram A serves the west shore. Tram B serves the east. Riders board and leave automatically. Anyone crossing the basin changes trams at Exchange. The trams can arrive on different trips.</p>
      <h3>Read the map</h3>
      <p>A person marks a pickup. A house marks a stop requested by someone on that tram. A red × closes a track. The <b>tide table</b> lists future closures. Open any passenger ticket to see their route and story.</p>
      <h3>Keyboard</h3>
      <p>Use 1–4 for A and 5–8 for B. Hold with 4 or 8. Enter sends both trams once both orders are set. U undoes a trip. T shows the tides. Esc closes a window. Tab and Space work too.</p>
      <button class="action" id="gotIt">Back to the basin ${icon('arrow')}</button>`);
  }
  function tideTable(){
    const html=shift().tides.map(([start,...pairs],i)=>{
      const end=shift().tides[i+1]?.[0]??shift().trips;
      const current=start<=turn&&turn<end;
      return `<div class="tideRow ${current?'now':''}"><h3>${time(start)} – ${time(end)}${current?' · now':''}</h3>
        ${pairs.map(([x,y])=>`<p><b>${stops[x].line}</b> &nbsp; ${name(x)} ↔ ${name(y)}</p>`).join('')}</div>`;
    }).join('');
    modal('tides','Tide table',`<p>These tracks are flooded at departure time. All other tracks stay open.</p>${html}
      <button class="action" id="gotIt">Return to the desk ${icon('arrow')}</button>`,'Merrow Basin · '+(18+night)+' Oct 2087');
  }
  function ticket(i) {
    const r=riders[i];
    const atHome=r.at==='home';
    const cross=stops[r.from].line!==stops[r.to].line;
    const onward=stops[r.to].line;
    let legs=`Take tram ${onward} to ${name(r.to)}.`;
    if(r.at==='h')legs=`Send tram ${onward} to Exchange for the connection to ${name(r.to)}.`;
    else if(cross&&r.at!==onward)legs=`Tram ${stops[r.from].line} to Exchange, then tram ${onward} to ${name(r.to)}.`;
    modal('ticket',people[i],`${TramArt.portrait(i)}
      <p class="quote">“${shift().stories[i][atHome?1:0]}”</p>
      <div class="stub">${name(r.from)} → ${name(r.to)}</div>
      <p class="ticketStatus">${status(r)}</p>
      ${atHome?`<p class="oldNote">At the platform, earlier</p><p>“${shift().stories[i][0]}”</p>`:`<p>${legs}</p>`}
      <div class="endRow">
        <button class="link" data-person="${(i+5)%6}">← Previous</button>
        <button class="link" data-person="${(i+1)%6}">Next ticket →</button>
      </div>`,`Single fare · ${pad(i+1)} / 06`);
  }
  function chooseNight(){
    modal('shifts','Night service',`<p>Each evening has its own timetable. Starting another shift replaces the trip in progress.</p>
      <div style="margin-top:20px">${shifts.map((s,i)=>`<button class="night" data-night="${i}" aria-current="${i===night}">
      <span><strong>${18+i} Oct · ${s.title}</strong><small>${s.trips} trips · ${best[i]===null?'Not yet completed':'Best run in '+best[i]+' trips'}</small></span><b>${i===night?'Current':icon('arrow',18)}</b></button>`).join('')}</div>`,'Merrow Basin · 2087');
  }
  function confirmRestart(){
    if(busy)return;
    if(mode==='intro'){setup();return}
    modal('restart','Restart this shift?',`<p>Return both trams and all six passengers to their starting stops. Your best completed runs stay on the timetable.</p><button class="action" id="confirm">Restart shift ${icon('restart')}</button>
      <div class="endRow"><button id="gotIt" class="link">Keep this trip</button></div>`,`${18+night} October · 2087`);
  }
  function mapChoice(key){
    if(mode!=='play'||busy)return;
    const valid=lines.filter(l=>allowed(l,key));
    if(valid.length===2){
      const unset=valid.filter(l=>!selected(l));
      if(unset.length===1){choose(unset[0],key);return}
      modal('interchange','Which tram?',`<p>Both trams can use Exchange. Choose which order to set.</p>
        ${lines.map(line=>`<button class="night" data-hub="${line}"><strong>Tram ${line} · ${places[line]==='h'?'Hold at Exchange':'From '+name(places[line])}</strong>${icon('arrow',18)}</button>`).join('')}
        <button class="action" data-hub="both">Both trams ${icon('arrow')}</button>`);
    }else if(valid.length===1)choose(valid[0],key);
  }
  function toggleSound() {
    sounds=!sounds;
    if(sounds){
      try{
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!audio)audio=new Audio();
        if(audio.state==='suspended')audio.resume().catch(()=>{});
        ding('start');
      }catch{sounds=false;announce('Sound is unavailable in this browser.')}
    }else{audio?.suspend().catch(()=>{})}
    renderSound();
  }
  function renderSound(){
    $('sound').innerHTML=icon(sounds?'sound':'mute');
    $('sound').setAttribute('aria-pressed',String(sounds));
    $('sound').title=sounds?'Mute sound':'Turn sound on';
  }
  function ding(event){
    if(!sounds||!audio||document.hidden)return;
    const notes={switch:[460],start:[660,880],go:[590,785],stop:[395],home:[523,784],win:[523,659,784,1047]};
    notes[event].forEach((frequency,i)=>{
      const osc=audio.createOscillator(),gain=audio.createGain();
      const when=audio.currentTime+i*.108,life=event==='switch'?.055:.29;
      osc.type='sine';osc.frequency.value=frequency;
      gain.gain.setValueAtTime(.0001,when);
      gain.gain.exponentialRampToValueAtTime(event==='switch'?.028:.049,when+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,when+life);
      osc.connect(gain);gain.connect(audio.destination);
      osc.start(when);osc.stop(when+life+.01);
    });
  }
  function activate(event){
    const btn=event.target.closest('button');
    if(!btn||btn.disabled)return;
    const {line,stop,person,night:other,hub}=btn.dataset;
    if(person!==undefined){ticket(+person);return}
    if(line){choose(line,stop);return}
    if(other!==undefined){dismiss();if(+other!==night)setup(+other);return}
    if(hub){
      dismiss();
      for(const id of lines)if(hub==='both'||hub===id)choose(id,'h');
      return;
    }
    switch(btn.id) {
      case 'start':setup(night,true);break;
      case 'next':setup(+btn.dataset.next);break;
      case 'again':setup(night,true);break;
      case 'dispatch':dispatch();break;
      case 'undo':undo();break;
      case 'help':help();break;
      case 'sound':toggleSound();break;
      case 'tides':tideTable();break;
      case 'nights':if(!busy)chooseNight();break;
      case 'restart':confirmRestart();break;
      case 'confirm':dismiss();setup(night,true);break;
      case 'dismiss':case 'gotIt':dismiss();break;
    }
  }
  function keys(event){
    if(event.altKey||event.metaKey||event.ctrlKey||event.repeat)return;
    const key=event.key.toLowerCase();
    if($('dialog').open){
      if(modalKind==='ticket'&&(key==='arrowleft'||key==='arrowright')){
        event.preventDefault();
        $('dialog').querySelectorAll('[data-person]')[key==='arrowleft'?0:1].click();
      }
      return;
    }
    if(key==='?'){event.preventDefault();help();return}
    if(busy)return;
    if(mode==='intro'&&key==='enter'&&document.activeElement===document.body){
      event.preventDefault();setup(night,true);return;
    }
    if(key==='u'&&history.length){event.preventDefault();undo();return}
    if(mode!=='play')return;
    if(key==='t'){event.preventDefault();tideTable();return}
    if(/^[1-8]$/.test(key)){
      event.preventDefault();
      const btn=document.querySelector(`[data-key="${key}"]`);
      if(btn&&!btn.disabled){btn.focus({preventScroll:true});btn.click()}
      return;
    }
    const focus=document.activeElement;
    if(key==='enter'&&ready()&&(focus===document.body||focus?.id==='dispatch'||focus?.matches('.route[aria-pressed=true]'))){
      event.preventDefault();dispatch();
    }
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){moving?.pause();audio?.suspend().catch(()=>{})}
    else {
      if(!$('dialog').open)moving?.resume();
      if(sounds)audio?.resume().catch(()=>{});
    }
  });
  $('dialog').addEventListener('close',()=>{
    modalKind=null;
    if(!document.hidden)moving?.resume();
    if(opener?.isConnected)opener.focus({preventScroll:true});
  });
  $('dialog').addEventListener('click',e=>{
    if(e.target!==$('dialog'))return;
    const b=$('dialog').getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss();
  });
  document.addEventListener('click',activate);
  document.addEventListener('keydown',keys);
  $('stops').addEventListener('click',e=>{
    const station=e.target.closest('[data-map]');
    if(station)mapChoice(station.dataset.map);
  });
  $('help').innerHTML=icon('help');
  $('restart').innerHTML=icon('restart');
  $('legendWait').innerHTML=icon('passenger',15)+' Waiting';
  $('legendDrop').innerHTML=icon('home',16)+' Drop-off';
  $('scenery').innerHTML=TramArt.scenery();
  renderSound();
  setup();
  resizeMap();
  new ResizeObserver(resizeMap).observe($('map'));
})();
