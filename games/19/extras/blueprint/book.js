(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const W = 9, H = 7, unit = 54, u = x => 57 + x*unit, v = y => 43 + y*unit;
  const red = '#b53f21', gold = '#986b2e', ink = '#514b3c';
  const romans = ['I', 'II', 'III', 'IV', 'V'];
  const letters = 'ABCDE';
  const cardinal = {N:'north', E:'east', S:'south', W:'west'};
  // Rooms are given as two opposite corners. The first is the survey pin.
  // Creases reflect in x=c, y=c, x+y=c, or x-y=c.
  const plates = [
    {
      name:'The Rain Court', hall:'court', guest:'well house', face:'E', motif:'well',
      rooms:[[1,2,5,5],[5,2,7,4]], door:null, goal:[3,2,5,4], toDoor:null,
      limit:1, creases:[['x',4],['x',5],['y',4]],
      notes:[
        'The court runs <em>four bays east</em> and <em>three south</em> from the red gatepost. Across the far wall, I can hear rain.',
        'Beyond the east wall, the well house runs <em>two bays east</em> and <em>two south</em> from its red lintel.',
        'The well house is <em>inside</em> the court. Its north and east walls are the court’s own.'
      ],
      echo:'I dropped a coin outside the east gate. It rang against the bottom of the well behind me.'
    },
    {
      name:'The Fig Library', hall:'library', guest:'tree room', face:'N', motif:'fig',
      rooms:[[7,6,2,2],[2,2,5,0]], door:null, goal:[2,4,5,6], toDoor:null,
      limit:1, creases:[['y',2],['x',4],['y',3],['x',5]],
      notes:[
        'From the post, the library stretches <em>five bays west</em>. It runs <em>one bay less to the north</em>.',
        'The tree room starts at the library’s northwest corner. I walked <em>three bays east</em> and <em>two north</em> through fallen leaves.',
        'The fig grows indoors, in the <em>southwest corner</em> of the library. There is no gap between the two south walls.'
      ],
      echo:'Every leaf has a shelf number on its underside. I have yet to find a shelf.'
    },
    {
      name:'The Bell Arcade', hall:'arcade', guest:'bell room', face:'W', motif:'bell',
      rooms:[[8,1,3,5],[3,1,1,3]], door:'E', goal:[3,3,5,5], toDoor:'W',
      limit:2, creases:[['y',4],['x',3],['x',4],['y',3]],
      notes:[
        'Follow the lintel <em>five bays west</em>. The line of bells runs <em>four bays south</em> from the same pin.',
        'Outside the west wall is a <em>square</em> bell room. Its walls run west and south, each <em>half the arcade’s depth</em> of four bays.',
        'The bell room occupies the <em>southwest corner</em> inside the arcade. Its red door faces <em>west</em>.'
      ],
      echo:'I tied the clapper with linen. The bell still sounds, very softly, whenever the sun goes in.'
    },
    {
      name:'The Brass Meridian', hall:'hall', guest:'orrery', face:'S', motif:'orbit',
      rooms:[[1,5,6,1],[6,5,3,7]], door:'N', goal:[1,2,3,5], toDoor:'E',
      limit:1, creases:[['+',7],['-',-1],['y',5],['+',8]],
      notes:[
        'The meridian hall runs <em>five bays east</em> from my pin and <em>four north</em>. Noon lasts a long time here.',
        'The orrery is outside the south wall. From its corner I measured <em>three bays west</em> and <em>two south</em>.',
        'The orrery is turned lengthwise in the <em>southwest corner</em> of the hall. Its door faces <em>east</em>. A diagonal crease can turn a room.'
      ],
      echo:'At noon the little brass Earth casts a shadow across the entire floor.'
    },
    {
      name:'The Lantern Sea', hall:'loggia', guest:'lantern room', face:'E', motif:'light',
      rooms:[[2,6,7,2],[7,6,9,3]], door:'W', goal:[3,2,6,4], toDoor:'S',
      limit:3, creases:[['x',5],['y',4],['+',9],['x',6],['y',3]],
      notes:[
        'Five arches span the loggia <em>east</em> of the pin, one per bay. There is <em>one fewer</em> in the colonnade to the <em>north</em>.',
        'Beyond the eastern arch, the lantern room runs <em>two bays east</em> and <em>three north</em>. It smells of salt.',
        'The lantern room is <em>centred against the north wall</em> inside the loggia. A bay of light on either side. Its door faces <em>south</em>.'
      ],
      echo:'From this high up, all five roofs fit beneath my palm. The lanterns are already lit.'
    }
  ];
  const plan = $('plan');
  const storageKey = 'cartographer.folded.house.1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  const inside = ([x,y]) => x>=0 && x<=W && y>=0 && y<=H;
  const eq = (a,b) => a.length===b.length && a.every((n,i)=>n===b[i]);
  const box = ([x,y,a,b]) => [Math.min(x,a),Math.min(y,b),Math.max(x,a),Math.max(y,b)];
  const starting = i => ({bounds:box(plates[i].rooms[1]),door:plates[i].door});
  const correct = (p,shape) => eq(p.goal,shape.bounds) && p.toDoor===shape.door;
  const reflect = ([axis,k], [x,y]) => {
    if (axis==='x') return [2*k-x,y];
    if (axis==='y') return [x,2*k-y];
    if (axis==='+') return [k-y,k-x];
    return [k+y,x-k];
  };
  const doorShift = { x:'NWSE', y:'SENW', '+':'ENWS', '-':'WSEN' };
  function mirror(shape, crease) {
    const [x,y,a,b] = shape.bounds;
    const corners = [...reflect(crease,[x,y]), ...reflect(crease,[a,b])];
    const door = shape.door && doorShift[crease[0]]['NESW'.indexOf(shape.door)];
    return {bounds:box(corners), door};
  }
  function inBounds(shape) {
    const [x,y,a,b] = shape.bounds;
    return inside([x,y]) && inside([a,b]);
  }

  let progress = plates.map(()=>({step:0, folds:[], finished:false}));
  let current = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Number.isInteger(saved.current) && plates[saved.current] &&
      Array.isArray(saved.progress) && saved.progress.length===plates.length &&
      saved.progress.every((s,i)=>s && [0,1,2].includes(s.step) &&
        Array.isArray(s.folds) && s.folds.length<=plates[i].limit &&
        s.folds.every(f=>Number.isInteger(f) && plates[i].creases[f]) &&
        (s.step===2 || !s.folds.length) && typeof s.finished==='boolean')) {
      current = saved.current;
      progress = saved.progress;
    }
  } catch { /* Private and file origins may disable storage. */ }
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify({current,progress})); } catch {}
  }
  const plate = () => plates[current];
  const state = () => progress[current];
  const shapeNow = () => state().folds.reduce((s,i)=>mirror(s,plate().creases[i]),starting(current));
  const solved = () => state().step===2 && correct(plate(),shapeNow());
  const allDone = () => progress.every(s=>s.finished);
  let balcony = state().step===2, help = false, pointer = null, cursor = null;
  let flight = null;
  let audio = null, soundOn = false;

  function play(notes, delay=0, length=1.15) {
    if (!soundOn || !audio || document.hidden || audio.state==='closed') return;
    if (audio.state==='suspended') audio.resume().catch(()=>{});
    const t = audio.currentTime+.012;
    notes.forEach((f,i)=>{
      const start = t + delay*i;
      [1,2.01,3.98].forEach((ratio,h)=>{
        const osc = audio.createOscillator(), amp = audio.createGain();
        osc.type = 'sine';
        osc.frequency.value = f*ratio;
        amp.gain.setValueAtTime(.00001,start);
        amp.gain.exponentialRampToValueAtTime([.052,.014,.004][h],start+.026);
        amp.gain.exponentialRampToValueAtTime(.00001,start+length);
        osc.connect(amp).connect(audio.destination);
        osc.start(start);
        osc.stop(start+length+.02);
        osc.onended = () => { osc.disconnect(); amp.disconnect(); };
      });
    });
  }
  $('audio').onclick = () => {
    try {
      if (!audio) audio = new (window.AudioContext||window.webkitAudioContext)();
      soundOn = !soundOn;
      if (soundOn) {
        audio.resume().catch(()=>{});
        play([293.66,440,587.33],.09);
      } else {
        audio.close().catch(()=>{});
        audio = null;
      }
    } catch { soundOn = false; audio = null; }
    const label = soundOn ? 'Turn sound off' : 'Turn sound on';
    $('audio').setAttribute('aria-pressed',String(soundOn));
    $('audio').setAttribute('aria-label',label);
    $('audio').title = label;
    $('audio').querySelector('span').textContent = soundOn ? 'Sound on' : 'Sound off';
    $('audio').querySelector('use').setAttribute('href',soundOn ? '#sound' : '#muted');
    if (!soundOn && !window.AudioContext && !window.webkitAudioContext) $('audio').hidden = true;
  };
  document.documentElement.classList.toggle('paused',document.hidden);
  document.addEventListener('visibilitychange',()=>{
    document.documentElement.classList.toggle('paused',document.hidden);
    if (document.hidden) {
      cancelPointer();
      if (flight) flight.pause();
      if (audio) audio.suspend().catch(()=>{});
    } else {
      if (flight) flight.play();
      if (audio && soundOn) audio.resume().catch(()=>{});
    }
  });

  function line(x1,y1,x2,y2,stroke,width=1,extra='') {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  }
  function label(x,y,text,size=13,color=ink,extra='') {
    return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}" ${extra}>${text}</text>`;
  }
  function paper() {
    let details = '';
    for (let x=1;x<W;x++) details += line(u(x),v(0),u(x),v(H),'#938262',1,'opacity=".42"');
    for (let y=1;y<H;y++) details += line(u(0),v(y),u(W),v(y),'#938262',1,'opacity=".42"');
    for (let x=0;x<=W;x++) {
      for (let y=0;y<=H;y++) {
        details += `<circle cx="${u(x)}" cy="${v(y)}" r="2" fill="#826e4c" opacity=".8"/>`;
      }
      details += line(u(x),v(H)+7,u(x),v(H)+14,'#89734b',1.25);
      if (x<W) details += label(u(x+.5),v(H)+26,x+1,12,'#8e7a59');
    }
    for (let y=0;y<H;y++) details += label(u(W)+23,v(y+.5)+5,String.fromCharCode(65+y),12,'#8e7a59');
    for (const [x,y] of [[16,16],[584,16],[16,448],[584,448]]) {
      details += line(x-6,y,x+6,y,'#b09a71')+line(x,y-6,x,y+6,'#b09a71');
    }
    $('base').innerHTML = `<rect x="57" y="43" width="486" height="378" fill="transparent" stroke="#ae9976" stroke-width=".9"/>
      ${details}<g transform="translate(30 69)">
        ${label(0,-29,'N',15,ink,'font-weight="600"')}
        <circle r="13" fill="none" stroke="#ad966b" stroke-width="1"/>
        <path d="M0-24 6 0 0 22-6 0Z" fill="#fff9e9" stroke="#82704c"/>
        <path d="M0-24V0h-6zM0 22V0h6z" fill="#826135"/>
        <path d="M-17 0h34" stroke="#82704c"/>
        <circle r="2.4" fill="${red}"/>
      </g>
      <g transform="translate(57 22)" stroke="${gold}">
        <path d="M0-4v8m0-4h54m0-4v8" fill="none"/>
        <path d="M1 0l6-2v4zm52 0-6-2v4z" fill="${gold}"/>
      </g>${label(145,27,'1 BAY',12,gold,'letter-spacing="1.6"')}
      ${label(498,27,'PLATE  '+romans[current],12,gold,'letter-spacing="2.2"')}`;
  }
  const corners = ([x,y,a,b]) => [u(x),v(y),u(a)-u(x),v(b)-v(y)];
  function rect(bounds,attr,pad=0) {
    const [x,y,w,h] = corners(bounds);
    return `<rect x="${x+pad}" y="${y+pad}" width="${Math.max(0,w-2*pad)}" height="${Math.max(0,h-2*pad)}" ${attr}/>`;
  }
  function outline(bounds,small=false,door=null) {
    const [x,y,w,h] = corners(bounds), c = small ? red : ink;
    let str = rect(bounds,`fill="${small?'#fee8c9':'#d7d2b2'}" fill-opacity="${small ? .81 : .37}" stroke="${c}" stroke-width="${small?3:4}"`);
    str += rect(bounds,`fill="none" stroke="${c}" stroke-width="1.2"`,6);
    str += rect(bounds,`fill="url(#${small?'tracing':'hatch'})"`,7);
    if (!small) {
      for (let i=0;i<=w;i+=unit) {
        for (const j of [0,h]) str += `<rect x="${x+i-4}" y="${y+j-4}" width="8" height="8" fill="${ink}"/>`;
      }
      for (let i=unit;i<h;i+=unit) {
        for (const j of [0,w]) str += `<rect x="${x+j-4}" y="${y+i-4}" width="8" height="8" fill="${ink}"/>`;
      }
    } else {
      const glyphs = {
        well:'<circle r="15"/><circle r="9"/><path d="M-7 0q3-3 7 0t7 0"/>',
        fig:'<path d="M0 15V-3m0 12-9-9m9 6 8-8"/><path d="M-4 8Q-21 7-13-6q1-6 8-5 5-11 13 0 11 1 7 10Q18 9 4 9"/>',
        bell:'<path d="M-14 8C-5 3-14-12 0-12S5 3 14 8zM-4 11q4 7 8 0M0-16v4"/>',
        orbit:'<circle r="14"/><ellipse rx="6" ry="15" transform="rotate(32)"/><path d="M-17-10 17 10"/>',
        light:'<path d="M-8 12H8L11-7H-11zM-12-7 0-15 12-7M0-7v19M-6 15H6"/>'
      };
      str += `<g transform="translate(${x+w/2} ${y+h/2})" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle r="23" fill="#fcf1d8" stroke-width="1"/>${glyphs[plate().motif]}</g>`;
      if (door) {
        const d = 'NESW'.indexOf(door);
        const [dx,dy] = [[w/2,0],[w,h/2],[w/2,h],[0,h/2]][d];
        str += `<g transform="translate(${x+dx} ${y+dy}) rotate(${d*90})">
          <path d="M-15 3H15" stroke="#fff1d2" stroke-width="11"/>
          <path d="M-15-6V8m30-14V8M-10 0 0-12 10 0" fill="none" stroke="${red}" stroke-width="4"/>
          <circle r="4.3" cy="3" fill="${red}"/></g>`;
      }
    }
    return str;
  }
  function plotPin([x,y]) {
    return `<g transform="translate(${u(x)} ${v(y)})">
      <circle r="17" class="beacon" fill="none" stroke="${red}" stroke-width="1.7"/>
      <circle r="11.5" fill="#fffaf0" stroke="${red}" stroke-width="1.5"/>
      <circle r="7" fill="${red}"/><circle cx="-2" cy="-2" r="1.8" fill="#ffdbc7"/>
    </g>`;
  }
  function cursorText([a,b],[x,y]) {
    return [a!==x?Math.abs(x-a)+(x>a?' E':' W'):'', b!==y?Math.abs(y-b)+(y>b?' S':' N'):''].filter(Boolean).join('  ·  ');
  }
  function preview() {
    const s = state(), p = plate();
    let out = '';
    if (s.step<2) {
      const [a,b,x,y] = p.rooms[s.step], pin=[a,b];
      if (cursor && !eq(cursor,pin)) {
        const [i,j] = cursor, dx = u(i), dy = v(j);
        if (i!==a && j!==b) {
          out += rect(box([a,b,i,j]),`fill="#dfa360" fill-opacity=".12" stroke="${red}" stroke-width="2.5" stroke-dasharray="8 4"`);
        } else out += line(u(a),v(b),dx,dy,red,2,'stroke-dasharray="5 4"');
        const text = cursorText(pin,cursor);
        const cy = dy + (coarse.matches ? (j===0 ? 59 : -59) : (j<=b && j>0 || j===H ? -29 : 29));
        const cx = Math.max(84,Math.min(516,dx)), size = coarse.matches ? 21 : 15;
        const w = text.length*size*.56+21;
        out += `<circle cx="${dx}" cy="${dy}" r="6" fill="#fff9eb" stroke="${red}" stroke-width="2.5"/>
          <rect x="${cx-w/2}" y="${cy-size}" width="${w}" height="${size*2}" rx="3" fill="${ink}"/>
          ${label(cx,cy+size/3,text,size,'#fff9e9','font-weight="600"')}`;
      }
      if (help) {
        out += line(u(a),v(b),u(x),v(y),gold,1.8,'stroke-dasharray="4 5"')+
          `<circle cx="${u(x)}" cy="${v(y)}" r="13" fill="#fff5c9" stroke="${gold}" stroke-width="2"/>${label(u(x),v(y)+6,'+',20,gold)}`;
      }
      out += plotPin(pin);
    }
    $('preview').innerHTML = out;
  }

  function endpoints([axis,k]) {
    if (axis==='x') return [[k,0],[k,H]];
    if (axis==='y') return [[0,k],[W,k]];
    const sign = axis==='+' ? -1 : 1, off = axis==='+' ? k : -k;
    const a = Math.max(0,Math.min(-off/sign,(H-off)/sign));
    const b = Math.min(W,Math.max(-off/sign,(H-off)/sign));
    return [[a,a*sign+off],[b,b*sign+off]];
  }
  function describe([axis,k]) {
    if (axis==='x') return `Vertical, ${k} bays from the west`;
    if (axis==='y') return `Horizontal, ${k} bays from the north`;
    const [[a,b],[x,y]] = endpoints([axis,k]);
    return `Diagonal from (${a}, ${b}) to (${x}, ${y}) measured east and south from the northwest`;
  }
  function options() {
    const s = state(), p=plate();
    const available = s.step===2 && !solved() && s.folds.length < p.limit;
    return p.creases.map((c,i)=>available && !s.folds.includes(i) && inBounds(mirror(shapeNow(),c)));
  }
  // Hints use the actual tracing so a different valid order is always honoured.
  function path(shape, used) {
    const p = plate();
    if (correct(p,shape)) return [];
    if (used.length===p.limit) return null;
    for (const [i,c] of p.creases.entries()) {
      if (used.includes(i)) continue;
      const next = mirror(shape,c);
      if (!inBounds(next)) continue;
      const tail = path(next,[...used,i]);
      if (tail) return [i,...tail];
    }
    return null;
  }
  function highlight(i) {
    document.querySelectorAll('[data-crease]').forEach(n=>{
      n.classList.toggle('active',Number(n.dataset.crease)===i);
    });
  }
  function seams() {
    const p = plate(), s = state(), allowed = options();
    const show = s.step===2 && !solved() && s.folds.length<p.limit && allowed.some(Boolean);
    $('choices').hidden = !show;
    $('seams').innerHTML = '';
    $('choices').innerHTML = '';
    if (!show) return;
    let marks = '';
    p.creases.forEach((c,i)=>{
      const [[a,b],[x,y]] = endpoints(c);
      const letter = letters[i], desc = describe(c);
      const btn = document.createElement('button');
      btn.textContent = letter;
      btn.dataset.crease = String(i);
      btn.disabled = !allowed[i];
      btn.classList.toggle('spent',s.folds.includes(i));
      btn.title = s.folds.includes(i) ? 'Already folded' : allowed[i]?desc:'Would move the tracing off the sheet';
      btn.setAttribute('aria-label',`Fold ${letter}. ${btn.title}`);
      btn.onclick = ()=>fold(i);
      btn.onmouseenter = btn.onfocus = ()=>{ if (allowed[i]) highlight(i); };
      btn.onmouseleave = btn.onblur = ()=>highlight(help ? (path(shapeNow(),s.folds)?.[0] ?? -1) : -1);
      $('choices').append(btn);
      if (!allowed[i]) return;
      const ax = u(a), ay = v(b), bx = u(x), by = v(y);
      let tx = ax, ty = ay;
      if (a===0) tx -= 23;
      else if (b===0) ty -= 22;
      else if (b===H) ty += 22;
      // Keep diagonal tags clear of the north arrow and the plate number.
      if ((c[0]==='+' || c[0]==='-') && b<=1) {
        tx = bx+(x===W ? 22 : 0); ty = by+(y===H ? 22 : 0);
      }
      marks += `<g data-crease="${i}" class="crease" aria-hidden="true">
        <title>${letter} · ${desc}</title>
        ${line(ax,ay,bx,by,'transparent',22,'pointer-events="stroke"')}
        ${line(ax,ay,bx,by,'#fff9e6',4.4,'pointer-events="none"')}
        ${line(ax,ay,bx,by,'#9b6829',2.2,'class="dash" stroke-dasharray="9 6" pointer-events="none"')}
        <circle cx="${tx}" cy="${ty}" r="20" fill="transparent"/>
        <circle cx="${tx}" cy="${ty}" r="15" class="tag" fill="#80592d" stroke="#fff9ed" stroke-width="2"/>
        ${label(tx,ty+5.5,letter,16,'#fffaf0','font-weight="600" pointer-events="none"')}
      </g>`;
    });
    $('seams').innerHTML = marks;
    $('seams').querySelectorAll('[data-crease]').forEach(g=>{
      const i = Number(g.dataset.crease);
      g.onpointerenter = ()=>highlight(i);
      g.onpointerleave = ()=>highlight(help ? (path(shapeNow(),s.folds)?.[0] ?? -1) : -1);
      g.onclick = ()=>fold(i);
    });
  }
  function renderPlan() {
    const s=state(), p=plate();
    plan.classList.toggle('drawing',s.step<2);
    paper();
    let inked = '';
    if (s.step>0) inked += outline(box(p.rooms[0]));
    if (s.step===2) {
      const room = shapeNow();
      if (s.folds.length) inked += rect(box(p.rooms[1]),'fill="none" stroke="#a4572c" opacity=".65" stroke-width="1.5" stroke-dasharray="4 5"');
      inked += `<g id="moving">${outline(room.bounds,true,room.door)}</g>`;
    }
    $('ink').innerHTML = inked;
    const text = s.step===2 ? `Tracing from ${shapeNow().bounds.join(', ')} measured east and south from the top left. ${shapeNow().door?'Door faces '+cardinal[shapeNow().door]+'.':''}` :
      `Red pin ${p.rooms[s.step][0]} bays east and ${p.rooms[s.step][1]} south of the northwest corner.`;
    plan.setAttribute('aria-label',`Drawing grid, nine bays wide by seven high. ${text}`);
    preview();
    seams();
  }
  function fly(crease) {
    const el = $('moving');
    if (!el || !el.animate || reduced.matches) return;
    const toPixel = (a,b) => {
      const [x,y] = reflect(crease,[(a-57)/unit,(b-43)/unit]);
      return [u(x),v(y)];
    };
    const [e,f] = toPixel(0,0), [a,b] = toPixel(1,0), [c,d] = toPixel(0,1);
    const frames = Array.from({length:25},(_,i)=>{
      const t = i/24, k = (1+Math.cos(Math.PI*t))/2, j=1-k;
      return {
        transform:`matrix(${(a-e)*k+j}, ${(b-f)*k}, ${(c-e)*k}, ${(d-f)*k+j}, ${e*k}, ${f*k})`,
        opacity:1-.32*Math.sin(Math.PI*t)
      };
    });
    flight = el.animate(frames,{duration:530,easing:'ease-in-out'});
    flight.onfinish = ()=>{ flight = null; };
  }
  function stopFlight() {
    if (flight) { flight.onfinish = null; flight.cancel(); flight = null; }
  }
  function setView(next) {
    balcony = next;
    const p = plate(), s = state();
    $('gate').setAttribute('aria-pressed',String(!next));
    $('gallery').setAttribute('aria-pressed',String(next));
    const note = next ? 2 : Math.min(s.step,1);
    $('direction').textContent = next ? solved() ? 'After the fold' : 'Balcony · looking north' :
      `Gate · looking ${cardinal[p.face]}`;
    $('note').innerHTML = next && solved() ? p.echo : p.notes[note];
    const sceneKey = current+'-'+Number(next);
    if ($('scene').dataset.key!==sceneKey) {
      $('scene').dataset.key = sceneKey;
      $('scene').innerHTML = window.foldedView(p,next,current);
      $('scene').setAttribute('aria-label',next ?
        `From the balcony, the ${p.guest} can be seen inside the ${p.hall}.` :
        `Looking ${cardinal[p.face]} through the limestone ${p.hall} towards the ${p.guest} outside.`);
    }
  }
  function say(message,warning=false) {
    $('instruction').classList.toggle('warn',warning);
    $('instruction').innerHTML = message;
  }
  function prompt() {
    const p=plate(), s=state();
    if (solved()) {
      say(allDone() ? '<strong>All five plates are complete.</strong> The house fits between the covers of your atlas.' :
        `<strong>Plate ${romans[current]} complete.</strong> The ${p.guest} fits inside the ${p.hall}.`);
    } else if (s.step<2) {
      say(balcony ? 'Return to the <strong>Gate</strong> for measurements. North is up on your plan.' :
        s.step===0 ? 'Tap the corner opposite the <strong>red pin</strong>, or drag from it. One square is one bay. North is up.' :
        `Draw the ${p.guest} from the new <strong>red pin</strong>. It will go on a separate sheet of tracing paper.`);
    } else if (s.folds.length===p.limit || !options().some(Boolean)) {
      say(eq(p.goal,shapeNow().bounds) ? 'The walls match, but the door faces the wrong way. Undo a fold and try again.' :
        'The tracing and balcony view disagree. Undo a fold to try a different crease.',true);
    } else if (!balcony) {
      say('Look from the <strong>Balcony</strong> to see where the tracing must land.');
    } else {
      const left = p.limit-s.folds.length;
      const door = shapeNow().door;
      say(`Tap a <strong>letter</strong> to flip the red room across its line. ${door ? 'The door now faces '+cardinal[door]+'.' : 'The main room stays still.'} ${left} fold${left===1?'':'s'} left.`);
    }
  }
  function paint() {
    const p=plate(), s=state(), done=solved();
    if (done) s.finished=true;
    help = false;
    cursor = null;
    stopFlight();
    $('name').textContent = p.name;
    document.querySelectorAll('#plates button').forEach((btn,i)=>{
      if (i===current) btn.setAttribute('aria-current','page');
      else btn.removeAttribute('aria-current');
      btn.classList.toggle('complete',progress[i].finished);
      btn.setAttribute('aria-label',`Plate ${romans[i]}, ${plates[i].name}${progress[i].finished?', complete':''}`);
    });
    $('task').textContent = done ? 'Plan reconciled' : s.step===2 ? 'Fold the tracing' :
      `Draw the ${s.step===0 ? p.hall : p.guest}`;
    $('tool').setAttribute('href',done?'#check':s.step===2?'#fold':'#pen');
    $('step').textContent = done?'Complete':s.step===2?`Fold ${s.folds.length} / ${p.limit}`:`Room ${s.step+1} / 2`;
    $('back').disabled = s.step===0;
    $('restart').disabled = s.step===0;
    $('assist').hidden = done;
    $('assist').querySelector('span').textContent = 'Hint';
    $('forward').hidden = !done;
    $('forward').querySelector('span').textContent = allDone()?'Open atlas':'Next plate';
    setView(balcony);
    renderPlan();
    prompt();
    save();
  }
  function changePlate(i) {
    if (i===current) return;
    cancelPointer();
    current=i;
    balcony=state().step===2;
    paint();
    play([220,329.63],.07,.72);
  }
  function advance() {
    if (allDone()) {
      $('folio').innerHTML = plates.map((p,i)=>{
        const room = (bounds,color) => rect(bounds,`fill="${color}" fill-opacity=".12" stroke="${color}" stroke-width="9"`);
        return `<svg viewBox="0 0 600 525" role="img" aria-label="${p.name}">${room(box(p.rooms[0]),ink)}${room(p.goal,red)}${label(300,485,romans[i],73,gold)}</svg>`;
      }).join('');
      $('ending').showModal();
      play([146.83,220,329.63,440,587.33],.14,3);
      return;
    }
    const next = Array.from({length:plates.length},(_,i)=>(i+current+1)%plates.length).find(i=>!progress[i].finished);
    changePlate(next);
    if ($('name').getBoundingClientRect().top<0) $('name').scrollIntoView({block:'start',behavior:reduced.matches?'auto':'smooth'});
  }
  function undo() {
    cancelPointer();
    const s=state();
    if (s.folds.length) s.folds.pop();
    else if (s.step>0) s.step--;
    else return;
    balcony=s.step===2;
    paint();
    play([196],0,.48);
  }
  function reset() {
    cancelPointer();
    state().step=0;
    state().folds=[];
    balcony=false;
    paint();
    play([220,164.81],.08,.7);
  }
  function hint() {
    const p=plate(), s=state();
    if (solved()) return;
    help=!help;
    $('assist').querySelector('span').textContent = help?'Hide hint':'Hint';
    if (!help) {
      highlight(-1);
      preview();
      prompt();
      return;
    }
    setView(s.step===2);
    if (s.step<2) {
      const [x,y,a,b] = p.rooms[s.step];
      say(`From the pin, go <strong>${Math.abs(x-a)} ${x<a?'east':'west'}</strong> and <strong>${Math.abs(y-b)} ${y<b?'south':'north'}</strong>. Tap the gold cross.`);
      preview();
      return;
    }
    const route = path(shapeNow(),s.folds);
    if (route?.length) {
      highlight(route[0]);
      say(`Try <strong>crease ${letters[route[0]]}</strong>. ${describe(p.creases[route[0]])}.`);
    } else {
      let count=0;
      const trail = s.folds.slice();
      while (trail.length) {
        count++;
        trail.pop();
        const shape=trail.reduce((r,i)=>mirror(r,p.creases[i]),starting(current));
        if (path(shape,trail)) break;
      }
      say(`Undo <strong>${count} fold${count===1?'':'s'}</strong> to get back to a position that can be solved.`,true);
    }
  }
  function fold(i) {
    if (!options()[i]) return;
    const s=state();
    s.folds.push(i);
    balcony=true;
    paint();
    fly(plate().creases[i]);
    if (solved()) play([220,329.63,440,554.37,659.25],.105,2.1);
    else play([246.94,369.99],.08,.85);
  }
  function mark(point) {
    const s=state(), p=plate();
    if (s.step>1) return;
    const [a,b,x,y]=p.rooms[s.step];
    if (eq(point,[a,b])) {
      say('This is the pin. Follow the measurements and tap the <strong>opposite corner</strong>.');
      return;
    }
    if (!eq(point,[x,y])) {
      cursor=point;
      preview();
      say(`You marked <strong>${cursorText([a,b],point)}</strong>. Check the ${s.step?'second ':''}gate measurement, then tap another corner.`,true);
      play([174.61],0,.38);
      return;
    }
    s.step++;
    balcony=s.step===2;
    paint();
    play(s.step===2?[329.63,440,493.88]:[293.66,392],.09,.92);
  }
  function gridPoint(e) {
    const pt = plan.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = plan.getScreenCTM();
    if (!ctm) return null;
    const q=pt.matrixTransform(ctm.inverse());
    const point=[Math.round((q.x-57)/unit),Math.round((q.y-43)/unit)];
    return inside(point) ? point : null;
  }
  function cancelPointer() {
    if (pointer!==null && plan.hasPointerCapture(pointer)) plan.releasePointerCapture(pointer);
    pointer=null;
    cursor=null;
    preview();
  }
  plan.addEventListener('pointerdown',e=>{
    if (state().step===2 || pointer!==null || e.button!==0) return;
    const pt=gridPoint(e);
    if (!pt) return;
    pointer=e.pointerId;
    plan.setPointerCapture(pointer);
    cursor=pt;
    preview();
  });
  plan.addEventListener('pointermove',e=>{
    if (state().step===2 || (pointer!==null && e.pointerId!==pointer) || (pointer===null && e.pointerType!=='mouse')) return;
    const pt=gridPoint(e);
    if (pt && cursor && eq(pt,cursor)) return;
    cursor=pt;
    preview();
  });
  plan.addEventListener('pointerleave',()=>{
    if (pointer===null && state().step!==2) { cursor=null; preview(); }
  });
  plan.addEventListener('pointerup',e=>{
    if (pointer!==e.pointerId) return;
    const pt=gridPoint(e);
    cancelPointer();
    if (pt) mark(pt);
  });
  plan.addEventListener('pointercancel',cancelPointer);
  plan.addEventListener('lostpointercapture',e=>{ if (pointer===e.pointerId) cancelPointer(); });
  document.addEventListener('keydown',e=>{
    if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
    if (e.key==='Escape') { cancelPointer(); return; }
    if (e.key.toLowerCase()==='z') { e.preventDefault(); if (!e.repeat) undo(); return; }
    if (state().step===2) {
      const i=letters.indexOf(e.key.toUpperCase());
      if (i>=0 && !e.repeat) { e.preventDefault(); fold(i); }
      return;
    }
    if (e.target!==plan) return;
    const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if (Object.prototype.hasOwnProperty.call(dirs,e.key)) {
      e.preventDefault();
      const [dx,dy]=dirs[e.key], [x,y]=cursor||plate().rooms[state().step];
      if (inside([x+dx,y+dy])) cursor=[x+dx,y+dy];
      preview();
      if (cursor) say(`Pencil from pin · <strong>${cursorText(plate().rooms[state().step],cursor)||'at pin'}</strong>. Press Enter to draw.`);
    } else if (e.key==='Enter'||e.key===' ') {
      e.preventDefault();
      if (cursor && !e.repeat) mark(cursor);
    }
  });
  plates.forEach((p,i)=>{
    const button=document.createElement('button');
    button.title=p.name;
    button.textContent=romans[i];
    button.onclick=()=>changePlate(i);
    $('plates').append(button);
  });
  $('gate').onclick=()=>{ setView(false); prompt(); };
  $('gallery').onclick=()=>{ setView(true); prompt(); };
  $('guide').onclick=()=>$('manual').showModal();
  $('back').onclick=undo;
  $('restart').onclick=reset;
  $('assist').onclick=hint;
  $('forward').onclick=advance;
  paint();
})();
