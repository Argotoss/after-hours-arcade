'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const ocean = $('ocean'), map = $('map'), card = $('card');
  const worlds = games.filter(g => !g.family && !g.pair);
  const pairs = games.filter(g => g.pair);
  const art = {...window.atlasWest, ...window.atlasCentral, ...window.atlasEast};
  Object.assign(art,{
    '41':'<rect x="-25" y="-55" width="50" height="58" rx="6" fill="#faf7e6"/><path d="M-25-42h50M-19-48h13"/><circle cx="15" cy="-48" r="3" fill="#ff7346"/><circle cy="-20" r="17" fill="#408bbc"/><path d="M-14-19q6-8 13-1t15-1q-2 15-14 15t-14-13" fill="#86e4dc"/><circle cx="31" cy="-38" r="6"/><circle cx="38" cy="-53" r="9" fill="#99e2db"/>',
    '42':'<path d="M0-12v-48m0 29q-21 0-21-19m21 10q19 0 19-17m-11 38q25 0 25-19" fill="none" stroke="#dc4f3e" stroke-width="8"/><path d="M-17-7l-21 10m18-20-19-6m56 16 21 10m-18-20 19-6" fill="none" stroke-width="4"/><ellipse cy="-11" rx="24" ry="15" fill="#ff825b"/><circle cx="-10" cy="-25" r="6"/><circle cx="10" cy="-25" r="6"/><path d="M-10-25h1m19 0h1m-15 13q5 5 10 0" fill="none" stroke-width="3"/>',
    '43':'<path d="M-21-31L10-66"/><rect x="-36" y="-34" width="72" height="38" rx="6" fill="#c981ad"/><path d="M-30-27h59M9-30v6"/><circle cx="-15" cy="-11" r="11" fill="#192f40"/><circle cx="-15" cy="-11" r="4" fill="#ffbf4a"/><circle cx="21" cy="-11" r="8"/><path d="M21-11l4-3M29-58v17l-13 3v-6l13-3m0-11 11 5" fill="#ffbf4a"/>',
    '44':'<path d="M-30 4l16-40m46 40L16-36" stroke-width="5"/><rect x="-39" y="-52" width="78" height="47" rx="2" fill="#275f54" stroke="#9e5424" stroke-width="5"/><path d="M-30-34l20 9 10-10 21 16m-24 3h16" fill="none" stroke="#fff4cc"/><circle cx="-23" cy="-40" r="5" fill="#ffbe56"/><path d="M18-32q0-12 6-12t6 12l4 4H14Z" fill="#ffbe56"/>',
    '45':'<path d="M-26-33q-15 25 9 32h40q22-10 1-27-4-25-29-24-15 3-21 19Z" fill="#fffdf3"/><path d="M-16-19h2m12 0h2m-11 7q4 3 8-1" fill="none" stroke-width="3"/><path d="M29-35q16 13-3 28T39 5" fill="none"/><path d="M14-59l21-10 12 15-18 20Z" fill="#ff8055"/><path d="M14-59l33 5m-12-15-6 35" fill="none"/>',
    '46':'<path d="M0 0v-42m-43 34h86" stroke-width="4"/><path d="M-32-25q-23-15-2-22 11-22 22-2 15 13-1 24v11h-19Z"/><path d="M-32-25h19m-13-9v9m7-9v9"/><path d="M5-14h41q-2-19-20-19T5-14Z" fill="#fcb345"/><circle cx="26" cy="-36" r="4" fill="#ed7351"/><path d="M22-47q-5-7 0-12m9 12q-5-7 0-12" fill="none"/>',
    '47':'<path d="M-20-1l10-17L1-1" fill="none" stroke-width="4"/><rect x="-36" y="-37" width="49" height="25" rx="4" fill="#795493"/><circle cx="-25" cy="-51" r="13"/><circle cx="3" cy="-51" r="13"/><circle cx="-25" cy="-51" r="4" fill="#795493"/><circle cx="3" cy="-51" r="4" fill="#795493"/><path d="M13-29l12-6v22L13-20Z" fill="#192f40"/><path d="M25-35l25-16v47L25-13Z" fill="#ffbf4a" stroke="none"/>',
    '48':'<path d="M-48 4l20-20 16-28 25 1 11 20L47 4Z" fill="#704456"/><path d="M-21-30l10-16h23l19 33-14-6-3 14-13-28-10 14-5-12Z" fill="#ff6942"/><path d="M-4-52l-9-17m19 17 12-13m-17 8 2-9" fill="none" stroke="#de4a37" stroke-width="4"/><circle cx="-24" cy="-54" r="4" fill="#ffbf4a"/><circle cx="27" cy="-48" r="3" fill="#ffbf4a"/>'
  });
  Object.assign(art,{
    '49':'<path d="M-21-4L-32-37Q-30-62 0-62T32-37L21-4L0 6Z" fill="#287965"/><path d="M-24-15l13 8m35-8-13 8" stroke="#ff9262" stroke-width="5"/><circle cy="-44" r="8" fill="#ffbf4a"/><circle cx="-16" cy="-29" r="7" fill="#f0a2be"/><circle cx="16" cy="-29" r="7" fill="#bfaae8"/><circle cy="-15" r="5"/>',
    '50':'<path d="M-36 0v-30H36V0Z"/><path d="M-45-30L0-56l45 26ZM-16 0q1-34 16-23Q17-33 16 0Z" fill="#ee805d"/><path d="M0-55v-17l19 5-19 6" fill="#ffc047"/><circle cx="24" cy="-15" r="18"/><path d="M24-27v12l9 6m4 8 11 10" fill="none" stroke-width="4"/>',
    '51':'<path d="M-38-25Q-64-23-61-43Q-46-46-37-32Q-35-49-22-52Q-16-33-36-25Q-16-11 0-32C32-77 67-8 26-2Q-10 6-38-25Z" fill="#559fcd"/><path d="M-28-19Q18-4 42-19Q36 9 2-2Z"/><circle cx="26" cy="-26" r="3" fill="#122f40"/><path d="M3-5l-20 9 9-14m10-37q-11-8-14-6m19 4q6-12 13-13" fill="#4b9fc5"/>',
    '52':'<path d="M-29 1L24-58l13-6-4 16L-22 8Zm57 0L-25-58l-13-6 4 16L21 8Z"/><path d="M-32-24l25 24m39-24L7 0" fill="none" stroke="#d47640" stroke-width="6"/><path d="M0-51l4 9 8 4-8 3-4 10-4-10-8-3 8-4Z" fill="#ffbe58"/>',
    '53':'<path d="M-45-36v26m0-26 20-6v15l-20 5" fill="#fff"/><path d="M-45-36l10-3v7l10-3v8l-10 3v-8l-10 3Z" fill="#152b3c"/><path d="M-30-6v-11l16-3 12-15h20l10 15 14 4v10Z" fill="#fc7050"/><path d="M-9-20l9-10h16l6 10Z"/><circle cx="-14" cy="-5" r="9" fill="#293451"/><circle cx="26" cy="-5" r="9" fill="#293451"/>',
    '54':'<circle cy="-31" r="31" fill="#70bfc5"/><path d="M-29-24Q0-32 29-19Q24 1 0-1Q-22-3-29-24Z"/><path d="M-15-19v-14L0-43l14 10v14Z" fill="#e87342"/><path d="M-20-32L0-48l20 16Z"/><path d="M-23-7h46l7 12h-60Z" fill="#a46747"/><path d="M-18-43h2m28-8h2m4 22h2" stroke="#fff" stroke-width="4"/>',
    '55':'<path d="M0-32Q-24-63-45-49Q-43-24-20-22Q-27-3-16 0Q-3 4 0-24Q3 4 16 0Q27-3 20-22Q43-24 45-49Q24-63 0-32Z" fill="#8ec77f"/><circle cx="-26" cy="-38" r="8" fill="#ffbe4a"/><circle cx="26" cy="-38" r="8" fill="#ffbe4a"/><path d="M0-18v-19q-4-16-14-19m14 19q4-16 14-19" fill="none" stroke-width="4"/>'
  });
  const rows = [
    '01 06 08 10 32 15', '09 22 02 05 03 16 31', '13 11 19 07 25 04',
    '23 20 26 29 40 33 18', '12 27 37 34 30 35', '38 21 24 17 28 36 39',
    '41 42 43 44 45 46 47 48', '49 50 51 52 53 54 55'
  ];
  const points = Object.create(null);
  rows.forEach((row,i) => row.split(' ').forEach((id,j) => {
    points[id] = {x: (i===6 ? 105+j*210 : (i%2 ? 132 : 250)+j*236) + Math.round(14*Math.sin(+id)),
                  y: 120+i*184 + Math.round(19*Math.cos(+id))};
  }));
  function read(key) {
    try {const ids=JSON.parse(localStorage.getItem(key)); if(Array.isArray(ids)) return ids} catch {}
    return [];
  }
  function save(key,ids) {try {localStorage.setItem(key,JSON.stringify(ids))} catch {}}
  const key='after-hours:atlas:1';
  const seen=new Set(read(key).filter(id=>points[id]));
  let selected, cx=840, cy=705, zoom=Math.min(1,Math.max(.74,innerWidth/460));
  const sideGuide=()=>innerWidth>740||innerHeight<=460;
  const minZoom=()=>Math.min(ocean.clientWidth/1680,Math.max(100,ocean.clientHeight-68)/1528);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  function paint(sailing=false) {
    ocean.classList.toggle('sailing',sailing===true);
    zoom=Math.max(minZoom(),Math.min(2.4,zoom));
    const w=ocean.clientWidth/2, h=ocean.clientHeight/2;
    const edgeX=Math.min(840,Math.max(0,(w-220)/zoom));
    const edgeY=Math.min(764,Math.max(0,(h-220)/zoom));
    const guideWidth=!card.hidden&&sideGuide() ? card.offsetWidth : 0;
    cx=clamp(cx,edgeX,1680-edgeX+guideWidth/zoom);
    cy=clamp(cy,edgeY,1528-edgeY+(card.hidden?65:card.offsetHeight/2)/zoom);
    ocean.style.backgroundPosition=(w-cx*zoom)+'px '+(h-cy*zoom)+'px,center,center';
    ocean.style.backgroundSize=(360*zoom)+'px '+(288*zoom)+'px,cover,cover';
    map.style.transform='translate('+(w-cx*zoom)+'px,'+(h-cy*zoom)+'px) scale('+zoom+')';
  }
  function scale(f,u=0,v=0) {
    const z=Math.max(minZoom(),Math.min(2.4,zoom*f));
    cx+=u*(1/zoom-1/z);cy+=v*(1/zoom-1/z);zoom=z;paint();
  }
  function link(a,g) {
    a.href='../../'+g.href;
    const record=()=>{const k='after-hours:recent:1';save(k,[g.id,...read(k).filter(id=>id!==g.id)].slice(0,24))};
    a.onclick=record;a.onauxclick=e=>{if(e.button===1)record()};
  }
  const revealed=g=>seen.has(g.number)||seen.has(g.partner);
  const clues = {
    '41-48':'Which spin cycle could cool an island?',
    '42-45':'Find a crab that has learned how to catch rain.',
    '43-47':'A silent movie is about to go on the air.',
    '04-22':'Which front page can bring down a cabinet?',
    '12-27':'Follow the sound of one invention setting off another.',
    '25-28':'Which train carries a lighthouse through a blizzard?',
    '26-29':'Find a hotel where every room has a page number.',
    '19-07':'Where can a train pass through its own window?',
    '03-16':'Something among the stars is singing to the flowers.',
    '02-05':'A little village faces a very quiet universe.',
    '11-13':'A stolen minute is on trial.',
    '24-17':'Search the seabed for the trace of a missing flight.',
    '01-06':'A guestbook waits eighty-three years for a reply.'
  };
  $('score').onclick = () => {
    const entries=$('entries');
    entries.replaceChildren();
    pairs.forEach((g,i) => {
      const known=revealed(g);
      const entry=document.createElement(known?'a':'div');
      const heading=document.createElement('small');
      heading.textContent=known?g.pair:'Uncharted crossing '+(i+1);
      const text=document.createElement(known?'strong':'span');
      text.textContent=known?g.title+' ↗':clues[g.number+'-'+g.partner]||'Look for a route near '+g.pair.split(' × ')[0]+'.';
      if(known)link(entry,g);
      entry.append(heading,text);entries.append(entry);
    });
    if(!pairs.length)entries.textContent='No crossings on this edition of the chart.';
    $('log').showModal();
  };
  function chart() {
    $('drift').title=seen.size<worlds.length?'Visit an uncharted island':'Revisit a random island';
    $('score').textContent=seen.size+'/'+worlds.length+' islands · '+pairs.filter(revealed).length+'/'+pairs.length+' routes';
    $('logTitle').textContent=seen.size===worlds.length?'All islands charted':'Hidden crossings';
    $('score').setAttribute('aria-label','Open hidden crossings log. '+$('score').textContent);
    if(seen.size===worlds.length)$('hint').textContent='Every island charted · Open the log to revisit crossings';
    $('crossings').replaceChildren();
    $('paths').innerHTML=pairs.filter(revealed).map(g=>{
      const a=points[g.number], b=points[g.partner];
      if(!a||!b)return '';
      const x=(a.x+b.x)/2, apex=Math.min(a.y,b.y)-108;
      const marker=document.createElement('a');
      marker.className='crossing';
      marker.draggable=false;
      marker.onfocus=()=>{
        if(marker.matches(':focus-visible')){
          cx=x;cy=(a.y+b.y+2*apex)/4;paint();
        }
      };
      marker.style.left=x+'px';
      marker.style.top=((a.y+b.y+2*apex)/4)+'px';
      marker.textContent='×';marker.title='Play '+g.title;
      marker.setAttribute('aria-label','Play '+g.title+', '+g.pair);
      link(marker,g);
      $('crossings').append(marker);
      const path='M'+a.x+' '+a.y+' Q '+x+' '+apex+' '+b.x+' '+b.y;
      return `<g fill="none" stroke-linecap="round"><path d="${path}" stroke="#fff3d3" stroke-width="8" opacity=".8"/><path d="${path}" stroke="#bd452f" stroke-width="4" stroke-dasharray="4 9"/></g>`;
    }).join('');
  }
  function choose(id) {
    const g=worlds.find(x=>x.number===id);if(!g)return;
    const newRoute=pairs.find(p=>!revealed(p)&&(p.number===id||p.partner===id));
    selected?.classList.remove('active');selected=points[id].button;
    selected.classList.add('active','seen');
    selected.setAttribute('aria-label','Revisit '+g.title);
    seen.add(id);save(key,[...seen]);chart();
    $('index').value=id;$('hint').hidden=true;card.hidden=false;
    $('number').textContent='Island Nº '+id;$('name').textContent=g.title;
    $('description').textContent=g.summary;link($('play'),g);
    const stamp=$('stamp');
    stamp.hidden=true;
    stamp.onerror=()=>{stamp.hidden=true};
    if(g.image){
      stamp.src='../../'+g.image;
      stamp.hidden=false;
    }else stamp.removeAttribute('src');
    $('routes').replaceChildren();
    for(const p of pairs.filter(x=>x.number===id||x.partner===id)) {
      const a=document.createElement('a'), label=document.createElement('small');
      const other=id===p.number?p.partner:p.number;
      const destination=worlds.find(w=>w.number===other);
      label.textContent=(newRoute===p?'Route discovered':'Crossing')+' · '+destination?.title;
      a.append(label,p.title+' ↗');link(a,p);$('routes').append(a);
      if(destination){
        const sail=document.createElement('button');
        sail.textContent='Sail to '+destination.title+' →';
        sail.onclick=()=>choose(other);
        $('routes').append(sail);
      }
    }
    $('play').setAttribute('aria-label','Play '+g.title);
    $('status').textContent=g.title+'. '+g.summary+' '+[...$('routes').children].map(el=>el.textContent).join('. ');
    zoom=Math.max(.96,zoom);
    cx=points[id].x+(sideGuide()?card.offsetWidth/2:0)/zoom;
    cy=points[id].y+(sideGuide()?0:(card.offsetHeight+70)/2)/zoom;paint(true);
    card.scrollTop=0;
    $('play').focus({preventScroll:true});
  }
  function close() {
    selected?.classList.remove('active');card.hidden=true;$('hint').hidden=false;$('index').value='';
  }
  const shores=[
    '<path fill="#42ac9b" d="M-58 1l8-21 8 21Zm7 2 7-14 6 14Z"/><path stroke-width="1.5" d="M-50 1v5m6-3v3"/>',
    '<path fill="#fff0c8" d="M-60 2l6-8 9 2 3 6Zm12 5 5-6 7 6Z"/><path fill="none" stroke-width="1.5" d="M-54-6l4 6"/>',
    '<path fill="none" stroke="#1b6658" stroke-width="3" d="M-50 4q-3-7-10-9m10 9q0-12-5-16m5 16q2-9 7-10"/><circle fill="#ed7351" cx="-55" cy="-12" r="3"/>',
    '<path fill="#ffbf4a" d="M-50 4v-19l12 4-12 5Z"/><path fill="none" stroke-width="1.5" d="M-55 5h10M-41 8h4"/>'
  ];
  for(const g of worlds.slice().sort((a,b)=>a.title.localeCompare(b.title))) {
    const id=g.number, p=points[id]; if(!p) continue;
    const b=p.button=document.createElement('button');
    b.className='island'+(seen.has(id)?' seen':'');b.style.left=p.x+'px';b.style.top=p.y+'px';
    b.setAttribute('aria-label',(seen.has(id)?'Revisit ':'Explore ')+g.title);
    b.setAttribute('aria-controls','card');
    b.innerHTML=`<svg viewBox="-75 -76 150 106" aria-hidden="true" fill="#fff0c8" stroke="#192f40" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="0" cy="12" rx="72" ry="18" stroke="#d4f7dc" fill="#5bb8b0"/>
      <path d="M-64 4Q-62 24 -13 24T59 16L64 4Z" fill="#bc744f"/>
      <path d="M-64 4Q-67 -14 -21 -16T49 -10Q77 -1 57 11T-24 18Q-58 16 -64 4Z" fill="#ffda91"/>
      <path fill="none" stroke="#884f34" stroke-width="1.5" d="M-36 19v3m6-2v3m44-3v3m6-4v3m18-6v3"/>
      <path stroke="#fff9d8" fill="none" d="M-72 17h12m4 0h3m49 10h14m41-8h14"/>
      <ellipse cx="0" cy="-1" rx="52" ry="13" fill="${['#99c86c','#68b793','#ffb772','#d4ce74'][+id%4]}" stroke="none"/>
      <ellipse cx="3" cy="1" rx="33" ry="6" fill="#192f40" opacity=".23" stroke="none"/>
      <g transform="scale(${(+id%5<2)?-1:1} 1)" stroke-width="1.8">${shores[(+id+Math.floor(+id/4))%4]}</g>
      ${art[id]||'<path d="M-36 0L-8 -43L21 0ZM10 0L29 -30L43 0Z" fill="'+g.color+'"/><path d="M-8 -43V-67L19 -58L-8 -51Z" fill="#ffbf4a"/>'}
      </svg>`;
    const name=document.createElement('span');name.textContent=g.title;b.append(name);
    b.onfocus=()=>{
      if(!b.matches(':focus-visible'))return;
      const r=b.getBoundingClientRect(),box=ocean.getBoundingClientRect();
      if(r.left<0||r.right>box.right||r.top<box.top||r.bottom>box.bottom-75){
        cx=p.x;cy=p.y;paint();
      }
    };
    b.onclick=()=>choose(id);$('land').append(b);$('index').add(new Option(g.title,id));
  }
  $('index').onchange=e=>e.target.value?choose(e.target.value):close();
  $('close').onclick=()=>{close();selected?.focus({preventScroll:true})};
  $('plus').onclick=()=>scale(1.3);$('minus').onclick=()=>scale(1/1.3);
  $('fit').onclick=()=>{close();cx=840;zoom=minZoom();cy=764+34/zoom;paint()};
  $('drift').onclick=()=>{
    const fresh=worlds.filter(g=>!seen.has(g.number)), pool=fresh.length?fresh:worlds;
    choose(pool[Math.floor(Math.random()*pool.length)].number);
  };
  ocean.onwheel=e=>{
    e.preventDefault();const r=ocean.getBoundingClientRect();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?r.height:1);
    scale(Math.exp(-clamp(delta*(e.ctrlKey ? .009 : .002),-.24,.24)),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);
  };
  // Keep the map point under the midpoint of a pinch fixed to the fingertips.
  const fingers=new Map();
  let gesture;
  function contact() {
    const [a,b]=fingers.values(), box=ocean.getBoundingClientRect();
    const x=b?(a.x+b.x)/2:a.x, y=b?(a.y+b.y)/2:a.y;
    return {u:x-box.left-box.width/2,v:y-box.top-box.height/2,
            distance:b?Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)):1};
  }
  function begin(moving) {
    gesture={...contact(),zoom,cx,cy,moving};
    if(moving)for(const id of fingers.keys())ocean.setPointerCapture(id);
  }
  ocean.onpointerdown=e=>{
    if(e.button!==0||fingers.size===2)return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    begin(fingers.size>1);
  };
  window.addEventListener('pointermove',e=>{
    if(!fingers.has(e.pointerId))return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const p=contact();
    if(!gesture.moving){
      if(Math.hypot(p.u-gesture.u,p.v-gesture.v)<5)return;
      gesture.moving=true;
      ocean.setPointerCapture(e.pointerId);
    }
    zoom=clamp(gesture.zoom*p.distance/gesture.distance,minZoom(),2.4);
    cx=gesture.cx+gesture.u/gesture.zoom-p.u/zoom;
    cy=gesture.cy+gesture.v/gesture.zoom-p.v/zoom;
    paint();
  });
  function lift(e){
    if(fingers.delete(e.pointerId)&&fingers.size)begin(true);
  }
  window.addEventListener('pointerup',lift);
  window.addEventListener('pointercancel',lift);
  window.addEventListener('blur',()=>fingers.clear());
  ocean.onclick=e=>{if(!e.target.closest('.island, .crossing')&&!gesture?.moving)close()};
  document.addEventListener('keydown',e=>{
    if($('log').open)return;
    if(e.key==='Escape'&&!card.hidden){ $('close').click();return }
    if(e.target.tagName==='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return;
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(dir){e.preventDefault();cx+=dir[0]*80/zoom;cy+=dir[1]*80/zoom;paint()}
    if(e.key==='+'||e.key==='=')scale(1.3);if(e.key==='-')scale(1/1.3);
  });
  window.addEventListener('resize',()=>paint());
  chart();
  paint();
})();
