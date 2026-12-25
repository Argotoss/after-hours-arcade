(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene = $('world').getContext('2d');
  const board = $('board').getContext('2d');
  const railway = window.ParallaxRailway;
  const lines = [
    { name:'Viaduct', title:'The Folded Viaduct', stop:'The Underside', number:'−1', machine:window.ParallaxFolds,
      pitch:'Bend the track until the bridge crosses itself.', stamp:'The bridge passes through the floor of its own waiting room.' },
    { name:'Salon', title:'The Looking Glass', stop:'The Little House', number:'19½', machine:window.ParallaxGlass,
      pitch:'Join three views of the train you’re riding.', stamp:'From the platform, your compartment fits inside a teacup.' },
    { name:'Clock', title:'The Midnight Local', stop:'Yesterday Central', number:'00', machine:window.ParallaxHours,
      pitch:'Find a route that arrives before it leaves.', stamp:'Your return ticket was punched before the railway was built.' }
  ];
  const waysHome=[
    { title:'Over the folded bridge', text:'The bridge unfolds into the front steps of your house. A carriage lamp glows behind every door.' },
    { title:'Inside the little house', text:'The tiny room in the train is your own. A cup of tea is still steaming on the table.' },
    { title:'A minute before midnight', text:'You step onto Platform 19 just in time to see yourself board the train.' }
  ];
  const platformNumbers=lines.map(r=>r.number);
  const key='parallax-express.ride.v1';
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max));
  const clone = object => JSON.parse(JSON.stringify(object));
  const fresh = () => ({
    selected:1, progress:[0,0,0], order:[], rooms:[null,null,null], seen:[false,false,false],
    motion:matchMedia('(prefers-reduced-motion: reduce)').matches, endings:[], trips:0,
    returns:[null,null,null], lastHome:null, itinerary:[], lens:null, scarf:false
  });
  const series=(a,limits)=>Array.isArray(a) && a.length===limits.length &&
    a.every((n,i)=>Number.isInteger(n) && n>=0 && n<=limits[i]);
  function savedRoom(room,i,level) {
    if(!room || room.level!==level || level===2) return null;
    if(i===0) return series(room.turns,Array(level?4:3).fill(2)) ? room : null;
    if(i===1) return series(room.panes,[4,4,4]) ? {...room,last:-1,dir:0} : null;
    if(!series(room.slots,[3,3,3,3]) || (!level && new Set(room.slots).size!==4)) return null;
    return {...room,selected:[0,1,2,3].includes(room.selected)?room.selected:-1};
  }
  let persistent=true;
  function load() {
    try {
      const data=JSON.parse(localStorage.getItem(key));
      if (!data || !Array.isArray(data.progress) || data.progress.length!==3 ||
        !data.progress.every(p=>[0,1,2].includes(p)) || ![0,1,2].includes(data.selected)) return fresh();
      const saved={...fresh(), ...data};
      saved.order=[...new Set(Array.isArray(saved.order)?saved.order:[])].filter(i=>Number.isInteger(i) && saved.progress[i]===2);
      for(let i=0;i<3;i++) if (saved.progress[i]===2 && !saved.order.includes(i)) saved.order.push(i);
      saved.rooms=saved.progress.map((level,i)=>savedRoom(saved.rooms?.[i],i,level));
      if(!Array.isArray(saved.seen) || saved.seen.length!==3) saved.seen=fresh().seen;
      saved.returns=[[2,1,2],[1,1,1],[23,59]].map((limits,i)=>{
        const state=saved.returns?.[i];
        return state?.route===i && series(state.pose,limits) ? state : null;
      });
      if(saved.lens && !series([saved.lens.origin,saved.lens.route,saved.lens.depth],[2,2,3])) saved.lens=null;
      saved.itinerary=Array.isArray(saved.itinerary)?[...new Set(saved.itinerary)].filter(code=>typeof code==='string' && [...code].sort().join('')==='012'):[];
      saved.endings=Array.isArray(saved.endings) ? [...new Set(saved.endings)].filter(i=>[0,1,2].includes(i)) : [];
      if(!saved.endings.includes(saved.lastHome)) saved.lastHome=null;
      if(typeof saved.motion!=='boolean') saved.motion=fresh().motion;
      return saved;
    } catch { persistent=false; return fresh(); }
  }
  let ride=load();
  function save() {
    try { localStorage.setItem(key,JSON.stringify(ride)); persistent=true; }
    catch { persistent=false; }
  }
  let selected=ride.selected, current=null, history=[], over=null, active=null;
  let time=0, last=0, lastPress=-10, animation=0, playing=false, focus=0;
  let look=0, targetLook=0, pan=railway.centers[selected], flight=null;
  let sound=false, intro=selected===1 && ride.progress.every(n=>n===0) && !ride.seen.some(Boolean);
  let crossing=null, focusTarget=0;
  let frame=0, viewport={}, toastTimer=0, gesture=null, suppressClick=false;
  function note(message,duration=2800) {
    clearTimeout(toastTimer);
    $('notice').textContent=message;
    $('notice').classList.add('show');
    toastTimer=setTimeout(()=>$('notice').classList.remove('show'),duration);
  }
  function play(name,i=selected) {
    if(sound && window.ParallaxSound) window.ParallaxSound.play(name,i);
  }
  function choose(i, announce=true) {
    selected=(i+3)%3;
    ride.selected=selected;
    intro=false;
    if(announce) play('select');
    save();
    hub();
    if(ride.motion) {
      pan=railway.centers[selected];
      render();
    }
  }
  const portals=lines.map((route,i)=>{
    const b=document.createElement('button');
    b.className='portal';
    b.setAttribute('aria-keyshortcuts',String(i+1));
    b.append(document.createElement('span'));
    b.addEventListener('focus',()=>{ if (selected!==i) choose(i,false); });
    b.addEventListener('pointerenter',e=>{
      if(e.pointerType==='mouse' && selected!==i && !viewport.single) choose(i,false);
      focusTarget=1; redraw();
    });
    b.addEventListener('pointerleave',()=>{ focusTarget=0; redraw(); });
    b.addEventListener('click',()=>enter(i));
    $('portals').append(b);
    return b;
  });
  function hub() {
    const route=lines[selected];
    const complete=ride.order.length===3;
    const arrived=ride.order.length ? lines[ride.order.at(-1)] : null;
    $('count').textContent=ride.order.length+' / 3';
    $('ticket').setAttribute('aria-label','Route ticket, '+ride.order.length+' of 3 punched');
    $('station').textContent=complete && ride.lastHome!==null ? 'Platform 19 · Home' :
      arrived ? 'Platform '+arrived.number+' · '+arrived.stop : 'Platform 19 · Outbound';
    $('destination').textContent=intro ? 'The train inside the train' : route.title;
    $('invitation').textContent=intro ? 'Step through any window to begin.' :
      complete ? (ride.endings.length===3 ? 'Three different ways home. Your ticket is complete.' : 'All three stations are on your ticket. Choose a way home.') :
      ride.progress[selected]===2 ? route.stamp : route.pitch;
    $('enter').textContent=complete ? 'Choose a return →' : intro ? 'Enter the salon →' :
      ride.progress[selected]===2 ? 'Visit station →' :
      (ride.progress[selected]===1 || ride.rooms[selected] ? 'Resume' : 'Enter')+' '+route.name.toLowerCase()+' →';
    portals.forEach((b,i)=>{
      const done=ride.progress[i]===2;
      b.classList.toggle('selected',i===selected);
      b.setAttribute('aria-current',i===selected?'true':'false');
      if(i===selected) b.hidden=false;
      b.firstChild.textContent=(done?'✓ ':['I  ','II  ','III  '][i])+lines[i].name;
      b.setAttribute('aria-label',(done?'Visit ':'Enter ')+lines[i].title+(done?', ticket punched':''));
    });
    redraw();
  }
  function sizeCanvas(canvas,cssW,cssH,dpr) {
    const w=Math.max(1,Math.round(cssW*dpr)),h=Math.max(1,Math.round(cssH*dpr));
    if(canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
  }
  function resize() {
    const W=$('view').clientWidth, H=$('view').clientHeight;
    const single=H>W*1.1;
    const scale=single ? Math.min(H/942,W/352) :
      Math.min(Math.max(W/1600,H/955),W/1200,H/780);
    const offsetY=single ? H*.425-436*scale : H*.477-436*scale;
    const ratio=Math.min(2,window.devicePixelRatio || 1,Math.sqrt(3700000/(W*H)));
    viewport={W,H,single,scale,offsetY,ratio};
    sizeCanvas($('world'),W,H,ratio);
    if(current) {
      const rect=$('table').getBoundingClientRect();
      sizeCanvas($('board'),rect.width,rect.height,Math.min(2.5,devicePixelRatio || 1));
    }
    pan=railway.centers[selected];
    render();
  }
  function renderWorld(zoom=0) {
    const {W,H,single,scale,offsetY,ratio}=viewport;
    if(!W || !H) return;
    const x=(W/2)-(single ? pan : 800)*scale;
    const y=offsetY + (ride.motion ? 0 : Math.sin(time*1.86)*scale*1.2);
    const f={
      time:ride.motion ? 0 : time, route:selected, stops:ride.order.length,
      punched:ride.progress.map(p=>p===2), order:ride.order, numbers:platformNumbers,
      focus, look, still:ride.motion, keepsake:ride.scarf,
      travel:flight ? Math.sin(Math.PI*flight.progress) : 0, distance:flight?.progress || 0,
      ending:ride.lastHome!==null
    };
    scene.setTransform(ratio,0,0,ratio,0,0);
    scene.fillStyle='#061d27';
    scene.fillRect(0,0,W,H);
    scene.save();
    const anchor=railway.centers[selected];
    const z=Math.exp(zoom*Math.log(Math.max(4, W/(160*scale), H/(115*scale))));
    const cx=x+anchor*scale, cy=y+432*scale;
    const tx=cx+(W/2-cx)*zoom,ty=cy+(H*.5-cy)*zoom;
    f.bounds=[anchor-tx/(scale*z),432-ty/(scale*z),anchor+(W-tx)/(scale*z),432+(H-ty)/(scale*z)];
    scene.translate(tx,ty);
    scene.scale(scale*z,scale*z);
    scene.translate(-anchor,-432);
    railway.draw(scene,f);
    scene.restore();
    // At very wide aspect ratios the couplings meet their own reflections.
    const left=tx-anchor*scale*z;
    const right=left+1600*scale*z;
    for (const [edge,amount,dir] of [[left,left,-1],[right,W-right,1]]) {
      if(amount<=.5) continue;
      const sample=Math.min(amount+2,1600*scale*z);
      scene.save();
      scene.translate(edge,0);
      scene.scale(-1,1);
      scene.drawImage($('world'),(edge-(dir===1 ? sample : 0))*ratio,0,sample*ratio,$('world').height,
        dir===1 ? -amount-1 : -1,0,amount+2,H);
      scene.restore();
    }
    if(current) return;
    portals.forEach((b,i)=>{
      const center=railway.centers[i]*scale+x;
      const visible=!single || i===selected || (center+118*scale>0 && center-118*scale<W);
      b.hidden=!visible;
      b.firstChild.hidden=single && i!==selected;
      b.style.left=(center-160*scale)+'px';
      b.style.top=(y+340*scale)+'px';
      b.style.width=(320*scale)+'px';
      b.style.height=(199*scale)+'px';
    });
  }
  function render() {
    if(current) {
      if(crossing) {
        const t=crossing.t;
        const zoom=t*t*(3-2*t);
        renderWorld(zoom);
        $('inside').style.opacity=String(clamp((t-.48)/.52,0,1));
      }
      const c=$('board');
      board.setTransform(c.width/1040,0,0,c.height/480,0,0);
      board.clearRect(0,0,1040,480);
      board.save();
      current.machine.draw(board,current.state,{
        time:ride.motion?0:time, hover:over, active, age:ride.motion?10:time-lastPress,
        run:playing?animation:0,still:ride.motion,drag:gesture?.preview || null
      });
      board.restore();
    } else renderWorld();
  }
  function redraw() {
    if(!frame && !document.hidden && !$('paper').open) frame=requestAnimationFrame(loop);
  }
  function loop(now) {
    frame=0;
    if(document.hidden || $('paper').open) return;
    if(!ride.motion && last && now-last<1000/35) { redraw(); return; }
    const dt=last ? clamp((now-last)/1000,0,.065) : 0;
    last=now;
    time+=dt;
    const spring=ride.motion ? 1 : 1-Math.exp(-dt*9);
    look+=(targetLook-look)*spring;
    focus+=(focusTarget-focus)*spring;
    pan+=(railway.centers[selected]-pan)*spring;
    if(crossing) {
      crossing.t=ride.motion ? 1 : Math.min(1,crossing.t+dt/.78);
      if(crossing.t===1) clearCrossing();
    }
    if(playing) {
      animation=ride.motion ? 1 : Math.min(1,animation+dt/(current.home?5:2.8));
      if(animation>=1) { render(); finish(); return; }
    }
    if(flight) {
      flight.progress=Math.min(1,flight.progress+dt/2.5);
      if(flight.progress>=1) flight=null;
    }
    render();
    if(!ride.motion || playing || flight) redraw();
  }
  function clearCrossing() {
    crossing=null;
    $('inside').style.opacity='';
  }
  function setRoomState() {
    const c=current;
    if(c.lens) {
      ride.lens=clone(c.state);
      save();
    } else if(c.home) {
      ride.returns[c.route]=clone(c.state);
      save();
    } else if(!c.replay) {
      ride.rooms[c.route]=clone(c.state);
      save();
    }
    $('stage').textContent=c.lens ? 'Between trains · Optional' : c.home ? 'Return service · Platform 19' :
      (c.replay?'Encore':'Car '+['I','II','III'][c.route])+' · '+(c.state.level+1)+' / 2';
    $('room').textContent=c.lens ? 'The Red Scarf' : c.home ? waysHome[c.route].title : lines[c.route].title;
    $('objective').textContent=c.machine.objective(c.state);
    $('feedback').textContent=c.machine.status(c.state);
    $('action').disabled=!c.machine.solved(c.state);
    $('action').textContent=playing?'Skip ride →':c.lens?'Take your seat →':c.home?'Return home →':'Run train →';
    $('undo').disabled=!history.length || playing;
    $('hint').disabled=playing;
    const descriptors=c.machine.controls(c.state);
    const children=Array.from($('pieces').children);
    const rebuild=descriptors.length!==children.length || descriptors.some((d,i)=>d.id!==children[i]?.dataset.key);
    if(rebuild) $('pieces').replaceChildren();
    c.controls=descriptors;
    descriptors.forEach((d,i)=>{
      const b=rebuild ? document.createElement('button') : children[i];
      if(rebuild) {
        b.className='piece';
        b.dataset.key=d.id;
        b.addEventListener('pointerenter',()=>{ over=d.id; redraw(); });
        b.addEventListener('pointerleave',()=>{ over=null; redraw(); });
        b.addEventListener('focus',()=>{ over=d.id; redraw(); });
        b.addEventListener('blur',()=>{ over=null; redraw(); });
        b.addEventListener('click',e=>move(d.id,e.shiftKey?-1:1));
        b.addEventListener('contextmenu',e=>{ e.preventDefault(); move(d.id,-1); });
        $('pieces').append(b);
      }
      b.style.left=(100*d.x/1040)+'%'; b.style.top=(100*d.y/480)+'%';
      b.style.width=(100*d.w/1040)+'%'; b.style.height=(100*d.h/480)+'%';
      b.setAttribute('aria-label',d.label);
      b.disabled=playing || (c.lens && c.machine.solved(c.state));
    });
    redraw();
  }
  function enter(route,replay=false) {
    if(playing) return;
    choose(route,false);
    if(ride.progress[route]===2 && !replay) { visit(route); return; }
    const machine=lines[route].machine;
    if(!machine) { note('This carriage file could not be loaded.'); return; }
    ride.seen[route]=true;
    const level=replay?0:ride.progress[route];
    const stored=replay?null:ride.rooms[route];
    const state=stored && stored.level===level?clone(stored):machine.create(level);
    showMachine({route,machine,state,replay});
  }
  function showMachine(next) {
    current=next;
    if(!ride.motion) {
      crossing={t:0};
      $('inside').style.opacity='0';
    }
    over=active=null;
    history=[]; animation=0; lastPress=-10;
    $('inside').hidden=false;
    $('lens').hidden=true;
    $('portals').inert=true;
    $('view').setAttribute('aria-hidden','true');
    $('pieces').replaceChildren();
    $('notice').classList.remove('show');
    setRoomState();
    resize();
    $('inside').scrollTop=0;
    (current.machine.solved(current.state)?$('action'):$('pieces').firstElementChild)?.focus({preventScroll:true});
    play('enter',current.route);
  }
  function leave() {
    if(!current) return;
    clearCrossing();
    current=null; gesture=null; playing=false; animation=0; history=[]; lastPress=-10;
    $('inside').hidden=true;
    $('lens').hidden=false;
    $('portals').inert=false;
    $('view').removeAttribute('aria-hidden');
    $('pieces').replaceChildren();
    hub();
    resize();
    $('enter').focus({preventScroll:true});
    play('leave');
  }
  function move(id,dir,source) {
    if(!current || playing) return;
    clearCrossing();
    const c=current, before=clone(c.state);
    const solved=c.machine.solved(c.state);
    if(source!==undefined && c.machine===window.ParallaxHours && c.state.level===0) {
      c.state.selected=Number(source);
    }
    c.machine.press(c.state,id,dir);
    if(JSON.stringify(before)===JSON.stringify(c.state)) return;
    history.push(before);
    if(history.length>100) history.shift();
    lastPress=time; active=id;
    play(!solved && c.machine.solved(c.state)?'solve':'move');
    setRoomState();
    if(c.lens && c.machine.solved(c.state)) $('action').focus({preventScroll:true});
  }
  function undo() {
    if(!current || playing || !history.length) return;
    current.state=history.pop();
    lastPress=-10; active=null;
    play('undo');
    setRoomState();
  }
  function run() {
    if(!current || !current.machine.solved(current.state)) return;
    if(playing) {
      animation=1;
      render();
      finish();
      return;
    }
    clearCrossing();
    playing=true; animation=0;
    setRoomState();
    play(current.home?'depart':'run');
    $('feedback').textContent=current.lens ? 'The small train grows around you.' : 'The line is clear.';
    redraw();
  }
  function finish() {
    const {route,machine,state,replay}=current;
    playing=false; animation=0; history=[]; lastPress=-10; active=over=null;
    if(current.lens) {
      ride.lens=null;
      ride.scarf=true;
      save();
      leave();
      play('arrive',route);
      note('The red scarf now travels in your window.',4100);
      return;
    }
    if(current.home) {
      ride.returns[route]=null;
      if(!ride.endings.includes(route)) ride.endings.push(route);
      ride.lastHome=route;
      ride.trips++;
      save();
      leave();
      play('arrive',route);
      homecoming(route);
      return;
    }
    if(state.level===0) {
      if(!replay) ride.progress[route]=1;
      current.state=machine.create(1);
      setRoomState();
      $('pieces').firstElementChild?.focus({preventScroll:true});
      $('feedback').textContent='First crossing complete. One more to reach the station.';
      play('stamp');
      return;
    }
    if(!replay) {
      ride.progress[route]=2; ride.rooms[route]=null;
      if(!ride.order.includes(route)) ride.order.push(route);
      const order=ride.order.join('');
      if(order.length===3 && !ride.itinerary.includes(order)) ride.itinerary.push(order);
      save();
    }
    leave();
    if(!ride.motion) flight={ progress:0 };
    play('stamp',route);
    visit(route,true);
  }
  function closePaper() {
    if($('paper').open) $('paper').close();
    last=0;
    redraw();
  }
  function paper(label,title) {
    $('paper-label').textContent=label;
    $('paper-title').textContent=title;
    $('paper-body').replaceChildren();
    $('notice').classList.remove('show');
    if(!$('paper').open) $('paper').showModal();
    $('paper').scrollTop=0;
  }
  function add(tag,words) {
    const node=document.createElement(tag);
    node.textContent=words;
    $('paper-body').append(node);
    return node;
  }
  function option(label,fn,primary=false) {
    const b=add('button',label);
    if(primary) b.className='primary';
    b.addEventListener('click',()=>{ closePaper(); fn(); });
    return b;
  }
  function drawTicket(stamp=-1) {
    const svgNS='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(svgNS,'svg');
    svg.setAttribute('viewBox','0 0 500 114');
    svg.setAttribute('class','stamp-line');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label','Platforms travelled, 19'+ride.order.map(i=>', '+lines[i].number).join(''));
    let parent=svg;
    const put=(tag,attrs,words)=>{
      const e=document.createElementNS(svgNS,tag);
      for (const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
      if(words!==undefined) e.textContent=words;
      parent.append(e);
      return e;
    };
    const track='M 52 60 C 103 34 139 83 183 57 S 266 -5 282 33 C 303 80 222 80 260 40 Q 280 14 316 57 Q 365 102 448 55';
    put('path',{d:track,fill:'none',stroke:'#9a7349','stroke-width':9,'stroke-dasharray':'2 5'});
    put('path',{d:track,fill:'none',stroke:'#165151','stroke-width':5});
    put('path',{d:track,fill:'none',stroke:'#f9eac5','stroke-width':2});
    for(let i=0;i<4;i++) {
      const x=52+132*i, y=[60,57,57,55][i];
      const r=i===0?null:lines[ride.order[i-1]];
      parent=put('g',{class:!ride.motion && r && ride.order[i-1]===stamp?'fresh-punch':'punch'});
      const ink=!i ? '#1d5050' : r ? '#9d432e' : '#997d59';
      for (const radius of [35,30]) put('circle',{
        cx:x,cy:y,r:radius,fill:'#f6e8c5',stroke:ink,'stroke-width':radius===35?2.2:1.2,
        'stroke-dasharray':r || !i ? 'none' : '5 4'
      });
      put('text',{x,y:y+8,fill:ink,'text-anchor':'middle','font-size':r && r.number.length>2 ? 22 : 26,'font-family':'Georgia, serif','font-weight':'bold'},!i?'19':r?r.number:'?');
      if(r) {
        put('path',{d:'M '+(x+17)+' '+(y+18)+' l 6 6 12 -15',stroke:'#9d432e','stroke-width':4,'stroke-linecap':'round',fill:'none'});
        put('circle',{cx:x,cy:y-20,r:3.3,fill:ink});
      }
      put('text',{x,y:109,fill:ink,'text-anchor':'middle','font-size':12,'letter-spacing':1.2,'font-weight':650},!i?'DEPART':r?r.name.toUpperCase():'OPEN');
      parent=svg;
    }
    $('paper-body').append(svg);
  }
  function visit(i,arrival=false) {
    const line=lines[i];
    paper('Platform '+line.number+' · '+(arrival?'Arrived':'Ticket punched'),line.stop);
    drawTicket(arrival?i:-1);
    add('p',line.stamp);
    if(ride.order.length===3) {
      add('p','All three stations are on your ticket. You can now ride home along any of the three return lines.');
      option('Choose a return →',returns,true);
    } else {
      const remaining=lines.map((_,j)=>(i+j+1)%3).filter(j=>ride.progress[j]<2);
      for(const j of remaining) option('Transfer to '+lines[j].name+' →',()=>enter(j),j===remaining[0]);
    }
    option('Look out from the train',()=>{ choose(i,false); });
    option('Ride this line again',()=>enter(i,true));
  }
  function returns() {
    paper('Parallax Express · Return service','Which way is home?');
    drawTicket();
    add('p','Every line returns to Platform 19. There are three different journeys back.');
    waysHome.forEach(({title},i)=>option((ride.returns[i]?'Resume · ':ride.endings.includes(i)?'✓  ':'')+title+' →',()=>depart(i)));
  }
  function depart(i) {
    choose(i,false);
    const machine=window.ParallaxHome;
    if(!machine) { note('The return service file could not be loaded.'); return; }
    const state=ride.returns[i]?clone(ride.returns[i]):machine.create(i);
    showMachine({route:i,machine,state,home:true});
  }
  function homecoming(i) {
    paper('Platform 19 · Home','Parallax Express');
    drawTicket();
    add('p',waysHome[i].text);
    add('strong',ride.endings.length===3 ? 'All three ways home discovered.' : ride.endings.length+' of 3 ways home discovered.');
    const row=add('div','');
    row.className='paper-break';
    option('Look out at dawn',()=>{ if(!ride.motion) flight={progress:0}; redraw(); },true);
    option('Take another way home',returns);
    option('Start a new ticket…',resetTicket);
  }
  function lookInside() {
    if(current) return;
    const machine=window.ParallaxLens;
    const state=ride.lens ? clone(ride.lens) : machine.create(selected);
    choose(state.origin,false);
    showMachine({route:state.origin,machine,state,lens:true});
  }
  function journeyLog() {
    const log=add('details','');
    const heading=document.createElement('summary');
    heading.textContent='Journey log · '+ride.itinerary.length+' of 6 station orders';
    log.append(heading);
    for(const sequence of ['012','021','102','120','201','210']) {
      const travelled=ride.itinerary.includes(sequence);
      const row=document.createElement('div');
      row.className=travelled?'record visited':'record';
      row.textContent=(travelled?'✓  ':'○  ')+'19   →   '+Array.from(sequence,i=>lines[i].number).join('   →   ');
      row.setAttribute('aria-label',(travelled?'Travelled, ':'Untravelled, ')+Array.from(sequence,i=>lines[i].stop).join(', then '));
      log.append(row);
    }
    const names=document.createElement('p');
    names.textContent=ride.endings.length+' of 3 ways home discovered. '+(ride.trips===1?'One return journey.':ride.trips+' return journeys.');
    log.append(names);
  }
  function ticket() {
    play('ticket');
    paper('Through ticket · No. 019','Stations out of order');
    drawTicket();
    add('p','Take the three lines in any order. Each has two crossings. A station punch stays on your ticket.');
    lines.forEach((r,i)=>{
      const p=ride.progress[i];
      const label=p===2?'✓  '+r.stop+' · '+r.number : r.title+' · '+(p===1?'second crossing':'first crossing');
      option(label,()=>{
        if(current) leave();
        enter(i);
      });
    });
    if(ride.order.length===3) option('Choose a return →',()=>{ if(current) leave(); returns(); },true);
    option((ride.scarf?'✓  ':'')+'The Red Scarf · Look inside the smaller train',()=>{
      if(current) leave();
      lookInside();
    });
    if(ride.itinerary.length) journeyLog();
    add('small',persistent?'Progress saves on this device.':'Storage unavailable. Progress lasts until this tab closes.');
  }
  function guide() {
    paper('On board · Field guide','How to travel');
    add('p','Pick a lit window. Move the brass parts until the route connects, then run the train. You can leave a puzzle and return to it later.');
    add('p','Use ← and → to choose a window, or press 1, 2 or 3 to go inside. Swipe sideways across the train on a small screen.');
    add('p','Inside, tap a part or use Tab and Enter. Shift-click or right-click reverses a move where possible. Drag up or down for either direction. Z undoes a move. H gives a hint. R runs a connected line or skips the ride.');
    add('p','L follows a red scarf into the smaller train. M opens your ticket. S toggles sound. Escape closes a page or returns to the train.');
    option(ride.motion?'Use full motion':'Reduce motion',()=>{
      ride.motion=!ride.motion; save(); resize(); redraw();
    });
    if (current && !playing) option('Reset this crossing',()=>{
      history.push(clone(current.state));
      current.state=current.machine.create(current.home || current.lens?current.route:current.state.level);
      active=over=null; lastPress=-10; setRoomState();
    });
    option('Start a new ticket…',resetTicket);
  }
  function resetTicket() {
    paper('New ticket','Leave this journey?');
    add('p','A new ticket clears the current puzzles and punches. Your journey log, discoveries and ways home stay with you.');
    option('Keep travelling',()=>{},true);
    option('Start a new ticket',()=>{
      if(current) leave();
      const {motion,endings,trips,itinerary,scarf}=ride;
      ride={...fresh(),motion,endings,trips,itinerary,scarf};
      save(); selected=1; intro=true; flight=null; focus=0;
      hub(); resize();
    });
  }
  function toggleSound() {
    const wanted=!sound;
    sound=!!window.ParallaxSound?.enable(wanted);
    $('sound').setAttribute('aria-pressed',String(sound));
    if(wanted && !sound) note('Audio is unavailable in this browser.');
    else if(sound) play('select');
  }
  function hint() {
    if(!current || playing) return;
    $('feedback').textContent=current.machine.hint(current.state);
    play('select');
  }
  function boardCar() {
    if(ride.order.length===3) returns();
    else enter(selected);
  }
  $('ticket').onclick=ticket;
  $('lens').onclick=lookInside;
  $('sound').onclick=toggleSound;
  $('guide').onclick=guide;
  $('close').onclick=closePaper;
  $('outside').onclick=leave;
  $('undo').onclick=undo;
  $('hint').onclick=hint;
  $('action').onclick=run;
  $('enter').onclick=boardCar;
  $('previous').onclick=()=>choose(selected-1);
  $('next').onclick=()=>choose(selected+1);
  $('paper').addEventListener('close',()=>{ last=0; redraw(); });
  $('paper').addEventListener('click',e=>{
    if(e.target!==$('paper')) return;
    const r=$('paper').getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closePaper();
  });
  function startDrag(e) {
    if(e.button!==0 || !e.isPrimary || playing) return;
    suppressClick=false;
    gesture={x:e.clientX,y:e.clientY,id:e.pointerId,key:e.target.closest('.piece')?.dataset.key,
      rect:current ? $('table').getBoundingClientRect() : null};
    if(e.target.closest('.piece,.portal')) e.target.setPointerCapture?.(e.pointerId);
  }
  function previewDrag(e) {
    if(!current || !gesture || gesture.id!==e.pointerId || gesture.key===undefined) return;
    const {x,y,rect,key:id}=gesture;
    const dx=e.clientX-x,dy=e.clientY-y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<4 && !gesture.preview) return;
    if(current.machine===window.ParallaxGlass) {
      const step=Math.abs(dy)>Math.abs(dx) ? -dy : dx;
      gesture.preview={id,amount:clamp(step/Math.max(22,38*rect.height/480),-1,1)};
    } else if(current.machine===window.ParallaxHours && current.state.level===0) {
      const drop=current.controls.find(d=>Math.abs((e.clientX-rect.left)*1040/rect.width-d.x-d.w/2)<d.w/2+6);
      over=drop?.id ?? null;
      gesture.preview={id,x:dx*1040/rect.width,y:dy*480/rect.height,target:over};
    }
    redraw();
  }
  function endDrag(e) {
    if(!gesture || e.pointerId!==gesture.id) return;
    const {x,y,key:id,preview}=gesture;
    gesture=null;
    redraw();
    const dx=e.clientX-x,dy=e.clientY-y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<(preview?10:18)) return;
    if(current && preview && current.machine===window.ParallaxHours && current.state.level===0) {
      if(preview.target!==null && preview.target!==id) {
        move(preview.target,1,id);
        lastPress=time-.29;
      }
      over=null;
    } else if(current && id!==undefined) {
      move(id,Math.abs(dy)>Math.abs(dx) ? (dy<0?1:-1) : (dx>0?1:-1));
      if(preview && current.machine===window.ParallaxGlass) {
        lastPress=time-.31*(1-Math.cbrt(1-Math.abs(preview.amount)));
      }
    }
    else if(!current && Math.abs(dx)>Math.abs(dy)) choose(selected+(dx<0?1:-1));
    else return;
    suppressClick=true;
  }
  for(const area of [$('view'),$('pieces')]) {
    area.addEventListener('pointerdown',startDrag);
    area.addEventListener('click',e=>{
      if(!suppressClick || !e.detail) return;
      suppressClick=false; e.preventDefault(); e.stopPropagation();
    },true);
  }
  addEventListener('pointermove',previewDrag);
  addEventListener('pointercancel',()=>{gesture=null; over=null; redraw();});
  addEventListener('pointerup',endDrag);
  $('view').addEventListener('pointermove',e=>{
    if(!ride.motion) targetLook=clamp(2*e.clientX/viewport.W-1,-1,1);
  });
  $('view').addEventListener('pointerleave',()=>{ targetLook=0; });
  addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey || $('paper').open) return;
    const k=e.key.toLowerCase();
    if(k==='?') guide();
    else if(k==='s') toggleSound();
    else if(k==='m') ticket();
    else if(k==='escape') current?leave():guide();
    else if(current) {
      if(k==='z') undo();
      else if(k==='h') hint();
      else if(k==='r' && !e.repeat && current.machine.solved(current.state)) run();
      else if(['arrowleft','arrowup','arrowright','arrowdown'].includes(k)) {
        const parts=Array.from($('pieces').children),n=parts.indexOf(document.activeElement);
        const dir=k==='arrowleft'||k==='arrowup'?-1:1;
        if(parts.length) parts[(n+dir+parts.length)%parts.length].focus({preventScroll:true});
      } else return;
    } else if(k==='l') lookInside();
    else if(k==='arrowleft' || k==='arrowright') {
      choose(selected+(k==='arrowleft'?-1:1));
      portals[selected].focus({preventScroll:true});
    } else if(/^[123]$/.test(k)) enter(Number(k)-1);
    else if((k==='enter'||k===' ') && !e.target.closest('button')) boardCar();
    else return;
    e.preventDefault();
  });
  document.addEventListener('visibilitychange',()=>{
    last=0;
    window.ParallaxSound?.pause(document.hidden);
    if(document.hidden) { cancelAnimationFrame(frame); frame=0; }
    else redraw();
  });
  addEventListener('resize',resize);
  addEventListener('pageshow',()=>{ last=0; resize(); redraw(); });
  hub();
  resize();
  redraw();
})();
