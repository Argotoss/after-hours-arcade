"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const city = $("city"), controls = $("controls"), guide = $("guide");
  const sky = $("skyline"), trains = $("trains"), c = trains.getContext("2d");
  const colors = ["#ff8677", "#63e4d7", "#c29aff"];
  const voices = ["electric piano", "marimba", "bells"];
  const colorButtons = [...document.querySelectorAll(".color")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const routeLimit = 10;
  const original = {
    rails: [[0,4,0],[4,7,0],[7,10,0],[1,5,1],[5,8,1],[2,6,2],[6,9,2]],
    notes: [0,2,1,3,4,2,3,0,4,1,2]
  };
  const variations = [
    [[0,3,0],[3,8,0],[8,10,0],[1,7,1],[7,9,1],[2,4,2],[4,5,2],[5,10,2]],
    [[0,6,1],[6,9,1],[1,3,2],[3,5,2],[5,10,2],[2,4,0],[4,8,0],[8,7,0]],
    [[1,5,0],[5,10,0],[0,4,2],[4,9,2],[2,6,1],[6,8,1]],
    [[0,3,2],[3,5,2],[5,8,2],[1,2,0],[2,4,0],[4,7,0],[7,10,0],[6,9,1]]
  ];
  const history = [];
  let map = original, routes = [], crossings = [], points = [];
  let w, h, water, unit, pixelRatio, selected = null, tool = 0, erasing = false;
  let hover = null, hoveredRail = -1, hoveredTone = null, pointer = null, drag = null;
  let statusTimer, lastVolume = 65, lastVariation = -1, frame = 0, lastPaint = -Infinity;
  let events = [], preview = null;
  const stationButtons = [], toneButtons = [];
  const score = () => ({routes, crossings, notes: map.notes});
  const player = NightMusic.create(score, event => {
    events.push(event);
    if (events.length > 10) events.shift();
  }, playbackChanged);
  function message(text, duration=3200) {
    clearTimeout(statusTimer);
    $("hint").querySelector("span").textContent = text;
    if (duration) statusTimer = setTimeout(defaultHint, duration);
  }
  function defaultHint() {
    const hint = selected !== null
      ? (erasing ? "Choose the other end to erase this route." : "Choose another stop. Tap the first to cancel.")
      : erasing ? "Tap a rail or select both ends to erase it."
      : player.running ? "Tap windows to change notes, or connect two stops."
      : "Connect two glowing stops to draw a line.";
    message(hint, 0);
  }
  function playbackChanged() {
    const playing = player.running;
    $("play").querySelector("use").setAttribute("href", playing ? "#pauseIcon" : "#playIcon");
    $("play").querySelector("span").textContent = playing ? "Pause" : "Play";
    $("play").setAttribute("aria-label", playing ? "Pause" : "Play");
    if (!playing) { events = []; preview = null; }
    defaultHint(); invalidate();
  }
  async function togglePlay() {
    if (player.running) return player.pause();
    if (!routes.length) { message("Draw a line or use the dice to add trains."); return; }
    try { await player.play(); }
    catch {
      player.pause();
      message("Audio unavailable. Try reopening in a browser with sound enabled.", 7000);
    }
  }
  function restart() {
    events = []; preview = null;
    player.restart();
    message(player.running ? "Playing from the beginning." : "Back at the beginning.", 1600);
  }
  function intersection(a, b) {
    if (a.from===b.from || a.from===b.to || a.to===b.from || a.to===b.to) return null;
    const p = points[a.from], q = points[b.from];
    const ax = points[a.to].x - p.x, ay = points[a.to].y - p.y;
    const bx = points[b.to].x - q.x, by = points[b.to].y - q.y;
    const d = ax*by - ay*bx;
    if (Math.abs(d) < .001) return null;
    const t = ((q.x-p.x)*by - (q.y-p.y)*bx) / d;
    const u = ((q.x-p.x)*ay - (q.y-p.y)*ax) / d;
    if (t <= 0 || t >= 1 || u <= 0 || u >= 1) return null;
    const pass = (route, fraction) => ({
      route, fraction, at: Math.max(1, Math.min(route.duration-1, Math.round(fraction*route.duration)))
    });
    return {x:p.x+t*ax, y:p.y+t*ay, passes:[pass(a,t),pass(b,u)]};
  }
  function rebuild() {
    routes = map.rails.map(([from,to,voice],index) => ({
      from, to, voice,
      duration: [16,16,12,16,24,16,12,16,24,16][index],
      offset: [4,27,7,25,18,4,15,12,16,14][index],
      path: []
    }));
    crossings = [];
    for (let i=0;i<routes.length;i++) {
      for (let j=i+1;j<routes.length;j++) {
        const cross = intersection(routes[i], routes[j]);
        if (cross) {
          crossings.push(cross);
          for (const pass of cross.passes) pass.route.path.push(pass);
        }
      }
    }
    for (const route of routes) {
      // Waypoints line up the train with its percussion hit on the beat.
      route.path.sort((a,b) => a.fraction-b.fraction);
      route.path = route.path.filter((p,i,list) => !i || p.at !== list[i-1].at);
      route.path.unshift({at:0,fraction:0});
      route.path.push({at:route.duration,fraction:1});
    }
    $("description").textContent = routes.length+" routes, "+crossings.length+" crossings.";
    $("clear").disabled = !routes.length;
    $("undo").disabled = !history.length;
    for (let i=0;i<points.length;i++) {
      const connected = routes.filter(r => r.from===i || r.to===i)
        .map(r => points[r.from===i ? r.to : r.from].name+" on "+ "ABC"[r.voice]);
      stationButtons[i].setAttribute("aria-label", points[i].name + " station, note " + NightMusic.names[map.notes[i]] +
        (connected.length ? ". Connected to "+connected.join(", ") : ". No routes"));
      stationButtons[i].title=points[i].name+" · "+NightMusic.names[map.notes[i]];
      toneButtons[i].setAttribute("aria-label","Change note at "+points[i].name);
    }
    invalidate();
  }
  function change(next, text, save=true) {
    if (save) {
      history.push(map);
      if (history.length > 80) history.shift();
    }
    map = next;
    hoveredRail = -1; events = [];
    cancel();
    rebuild();
    if (!routes.length) player.pause(true);
    message(text);
  }
  function undo() {
    if (history.length) change(history.pop(), "Last edit undone.", false);
  }
  function shuffle() {
    lastVariation = (lastVariation+1+Math.floor(Math.random()*(variations.length-1)))%variations.length;
    const shift = Math.floor(Math.random()*3);
    const rails = variations[lastVariation].map(([a,b,v]) => [a,b,(v+shift)%3]);
    const notes = map.notes.map(() => Math.floor(Math.random()*5));
    change({rails, notes}, "A new arrangement. Undo to bring yours back.");
  }
  function alterNote(index, dir) {
    const notes = map.notes.slice();
    notes[index] = (notes[index]+dir+5)%5;
    const voice = routes.find(r => r.to===index || r.from===index)?.voice ?? tool;
    change({...map, notes}, points[index].name + " · " + NightMusic.names[notes[index]], true);
    preview = {stop:index,time:performance.now()};
    player.preview(index, notes[index], voice);
    invalidate();
  }
  function cancel() {
    selected = null; drag = null; pointer = null;
    stationButtons.forEach(b => b.setAttribute("aria-pressed","false"));
    city.classList.remove("drawing");
    defaultHint(); invalidate();
  }
  function setTool(voice, erase=false) {
    tool = voice; erasing = erase; hoveredRail = -1;
    colorButtons.forEach((b,i) => b.setAttribute("aria-pressed", String(!erase && i===voice)));
    $("erase").setAttribute("aria-pressed", String(erase));
    city.classList.toggle("erasing",erase);
    cancel();
    if (!erase) message("Line "+"ABC"[voice]+" · "+voices[voice]+". Select two stops.");
  }
  function remove(index) {
    change({...map, rails:map.rails.filter((_,i) => i!==index)}, "Route erased.");
  }
  function select(index) {
    if (selected === null) {
      selected = index; city.classList.add("drawing");
      stationButtons[index].setAttribute("aria-pressed","true");
      defaultHint(); invalidate(); return;
    }
    const a=selected, b=index;
    cancel();
    if (a===b) return;
    const existing = routes.findIndex(r => r.from===a && r.to===b || r.to===a && r.from===b);
    if (erasing) {
      if (existing < 0) message("There’s no direct rail between those stops.");
      else remove(existing);
      return;
    }
    const rails = map.rails.slice();
    if (existing >= 0) {
      if (rails[existing][2] === tool) {
        message("Already connected. Choose another color to change the sound."); return;
      }
      rails[existing] = [rails[existing][0], rails[existing][1], tool];
    } else {
      if (rails.length >= routeLimit) { message("All 10 routes are in use. Erase one to add another."); return; }
      rails.push([a,b,tool]);
    }
    change({...map, rails}, points[a].name + " to " + points[b].name + " · " + voices[tool]);
  }
  function button(className) {
    const el = document.createElement("button");
    el.type="button"; el.className=className;
    $("stations").append(el);
    return el;
  }
  function placeButtons() {
    points.forEach((p,i) => {
      if (!stationButtons[i]) {
        const stop = button("station"), tone = button("tone");
        stop.setAttribute("aria-pressed","false");
        stop.addEventListener("click", e => { if (!e.detail) select(i); });
        stop.addEventListener("keydown", e => {
          if (e.key==="ArrowLeft" || e.key==="ArrowRight") {
            e.preventDefault();
            stationButtons[(i+(e.key==="ArrowRight" ? 1 : -1)+points.length)%points.length].focus();
          } else if (e.key==="ArrowUp" || e.key==="ArrowDown") {
            e.preventDefault(); alterNote(i,e.key==="ArrowUp" ? 1 : -1);
          }
        });
        tone.tabIndex=-1;
        tone.addEventListener("click", e => { if (!e.detail) alterNote(i,1); });
        stationButtons.push(stop); toneButtons.push(tone);
      }
      Object.assign(stationButtons[i].style, {left:p.x+"px", top:p.y+"px"});
      Object.assign(toneButtons[i].style, {
        left:p.left+p.face/2+"px", top:(p.wy+p.base)/2+"px",
        width:p.face+"px", height:p.base-p.wy+"px"
      });
    });
  }
  function resize() {
    w=city.clientWidth; h=city.clientHeight;
    water = Math.round(Math.max(h*.58, controls.getBoundingClientRect().top - Math.min(70,h*.074)));
    unit = Math.max(h > w ? .68 : .56, Math.min(1.38, w/1180, water/550));
    pixelRatio = Math.min(2, window.devicePixelRatio || 1, 3200/w, 2200/h);
    for (const cv of [sky,trains]) {
      cv.width=Math.round(w*pixelRatio); cv.height=Math.round(h*pixelRatio);
      cv.getContext("2d").setTransform(pixelRatio,0,0,pixelRatio,0,0);
    }
    points = Skyline.paint(sky.getContext("2d"), w, h, water);
    placeButtons(); rebuild();
  }
  // Pointer and touch gestures share the same two-stop edit as the keyboard.
  function hit(e) {
    const {left, top} = city.getBoundingClientRect();
    const x=e.clientX-left, y=e.clientY-top;
    let stop=null, tone=null, rail=-1, d= w<600 ? 21 : 23;
    points.forEach((p,i) => {
      const dist = Math.hypot(x-p.x,y-p.y);
      if (dist<d) { d=dist; stop=i; }
      if (x>=p.left && x<=p.left+p.bw && y>=p.wy-3 && y<=p.base) tone=i;
    });
    if (erasing && stop===null) {
      d=14;
      routes.forEach((r,i) => {
        const a=points[r.from], b=points[r.to], dx=b.x-a.x, dy=b.y-a.y;
        const t=Math.max(0, Math.min(1, ((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)));
        const dist=Math.hypot(x-a.x-t*dx, y-a.y-t*dy);
        if (dist<d) { d=dist; rail=i; }
      });
    }
    return {x,y,stop,tone,rail};
  }
  city.addEventListener("pointerdown", e => {
    if (pointer || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    pointer={...hit(e),id:e.pointerId};
    city.setPointerCapture(e.pointerId);
  });
  city.addEventListener("pointermove", e => {
    if (!e.isPrimary) return;
    const spot=hit(e);
    hover=spot.stop; hoveredRail=spot.rail;
    hoveredTone=hover===null && !erasing ? spot.tone : null;
    if (pointer && pointer.stop!==null && (drag || Math.hypot(pointer.x-spot.x,pointer.y-spot.y)>6)) drag=spot;
    invalidate();
  });
  city.addEventListener("pointerup", e => {
    if (!pointer || e.pointerId!==pointer.id) return;
    const start=pointer, end=hit(e), wasDrag=Boolean(drag);
    pointer=null; drag=null;
    hover=null; hoveredTone=null; hoveredRail=-1;
    if (start.stop!==null) {
      if (end.stop!==null && start.stop!==end.stop) {
        cancel(); select(start.stop); select(end.stop);
      } else if (!wasDrag) select(start.stop);
      else cancel();
    } else if (erasing && start.rail>=0 && start.rail===end.rail) remove(start.rail);
    else if (!erasing && start.tone!==null && start.tone===end.tone) alterNote(start.tone,1);
    else cancel();
    invalidate();
  });
  city.addEventListener("pointercancel", cancel);
  city.addEventListener("pointerleave", () => { hover=null; hoveredTone=null; hoveredRail=-1; invalidate(); });
  function slider(input) {
    input.style.setProperty("--value",100*(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min))+"%");
  }
  function setVolume(value) {
    $("volume").value=value;
    if (value) lastVolume=value;
    $("mute").setAttribute("aria-label",value ? "Mute" : "Unmute");
    $("mute").title=value ? "Mute (M)" : "Unmute (M)";
    $("mute").querySelector("use").setAttribute("href", value ? "#volumeIcon" : "#muteIcon");
    slider($("volume")); player.volume(value/100);
  }
  function mute() { setVolume(Number($("volume").value) ? 0 : lastVolume); }
  $("volume").oninput = e => setVolume(Number(e.target.value));
  $("mute").onclick=mute;
  $("tempo").oninput = e => {
    const input=e.target;
    document.querySelector("output").value=input.value;
    input.setAttribute("aria-valuetext", input.value+" beats per minute");
    slider(input); player.tempo(Number(input.value));
  };
  $("restart").onclick=restart; $("play").onclick=togglePlay;
  $("undo").onclick=undo; $("shuffle").onclick=shuffle;
  $("erase").onclick=() => setTool(tool,!erasing);
  $("clear").onclick=() => change({...map, rails:[]}, "Map cleared. Connect two stops or undo.");
  colorButtons.forEach((b,i) => b.onclick=() => setTool(i));
  $("help").onclick=() => { cancel(); guide.showModal(); };
  $("close").onclick=() => guide.close();
  $("original").onclick=() => {
    guide.close(); setTool(0);
    change(original, "Opening arrangement restored."); restart();
  };
  guide.addEventListener("click", e => {
    const r=guide.getBoundingClientRect();
    if (e.target===guide && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) guide.close();
  });
  document.addEventListener("keydown", e => {
    if (guide.open || e.altKey || e.defaultPrevented || e.repeat) return;
    const key=e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key!=="z") return;
    if (e.code==="Space" && !e.target.closest("button,input,summary")) { e.preventDefault(); togglePlay(); }
    else if (key==="escape") setTool(tool);
    else if (key==="z") { e.preventDefault(); undo(); }
    else if (key==="m") mute();
    else if (key==="r") restart();
    else if (key==="e") setTool(tool,!erasing);
    else if (key==="?") $("help").click();
    else if (["1","2","3"].includes(key)) setTool(Number(key)-1);
  });
  function suspend() {
    cancel();
    if (player.running) { player.pause(); message("Paused while away. Press Play to resume.",5000); }
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) suspend(); else invalidate(); });
  window.addEventListener("pagehide",suspend);
  window.addEventListener("resize",resize);

  function disc(x,y,r,fill) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fillStyle=fill; c.fill();
  }
  function line(a,b,width,color) {
    c.beginPath(); c.moveTo(a.x,a.y); c.lineTo(b.x,b.y);
    c.lineWidth=width; c.strokeStyle=color; c.stroke();
  }
  function windows(index, energy) {
    const p=points[index], hot=hoveredTone===index;
    const floor=p.floors[4-map.notes[index]];
    if (!floor) return;
    if (hot) {
      c.fillStyle="#fff3ac1d";
      c.fillRect(p.left,p.wy-3,p.face,p.dy*5);
      c.strokeStyle="#ffe7aab0"; c.lineWidth=1;
      c.strokeRect(p.left+.5,p.wy-3,p.face-1,p.dy*5);
    }
    const cx=p.left+p.face/2, cy=floor[0][1]+floor[0][3]/2;
    Skyline.glow(c,cx,cy,p.face*.78,energy ? "#ffbd518f" : "#ffbc502e");
    if (energy) {
      c.globalAlpha=energy*.7;
      for (const row of p.floors) for (const box of row) {
        c.fillStyle="#ffc284"; c.fillRect(...box);
      }
      c.globalAlpha=1;
    }
    c.fillStyle=hot || energy ? "#fffad7" : "#ffe399";
    for (const box of floor) c.fillRect(...box);
    if (energy || hot) {
      c.globalAlpha=hot ? .87 : energy;
      c.strokeStyle="#fff4b8"; c.lineWidth=2*unit;
      c.beginPath(); c.moveTo(p.left+unit,cy); c.lineTo(p.left+p.face-unit,cy); c.stroke();
      c.globalAlpha=1;
    }
  }
  function track(r,i) {
    const a=points[r.from], b=points[r.to], lit=hoveredRail===i;
    const color=lit ? "#fff3c7" : colors[r.voice];
    line(a,b,(lit ? 13 : 10)*unit,"#0a1435e8");
    line(a,b,13*unit,color+"28");
    line(a,b,6.1*unit,color);
    line(a,b,1.8*unit,"#22173196");
    line(a,b,.8*unit,"#ffffff40");
  }
  function diamond(p,energy) {
    const x=p.x,y=p.y, side=5.1*unit;
    Skyline.glow(c,x,y,unit*(13+energy*14),"#ffda7890");
    c.save(); c.translate(x,y); c.rotate(Math.PI*.25);
    c.fillStyle="#171e3f"; c.fillRect(-side,-side,2*side,2*side);
    c.fillStyle=energy ? "#ffffff" : "#ffda7c";
    c.fillRect(-side*.65,-side*.65,side*1.3,side*1.3);
    c.restore();
    if (energy && !reduced.matches) {
      c.strokeStyle="#ffe49d"; c.lineWidth=unit*1.3; c.globalAlpha=energy;
      c.beginPath(); c.arc(x,y,unit*(6+17*(1-energy)),0,Math.PI*2); c.stroke();
      c.globalAlpha=1;
    }
  }
  function train(r,step,bass) {
    const a=points[r.from], b=points[r.to], dx=b.x-a.x,dy=b.y-a.y;
    const raw=(step+r.offset)%(2*r.duration);
    const t=Math.min(raw,2*r.duration-raw);
    let next=1;
    while (r.path[next].at<t && next<r.path.length-1) next++;
    const p=r.path[next-1],q=r.path[next];
    const f=p.fraction+(q.fraction-p.fraction)*((t-p.at)/(q.at-p.at));
    const x=a.x+f*dx, y=a.y+f*dy;
    const forward=(raw<r.duration)===(dx>0);
    const color=colors[r.voice];
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan(dy/dx));
    const scale=Math.min(unit, Math.hypot(dx,dy)/50);
    c.scale(forward ? scale : -scale,scale);
    if (bass) {
      c.globalAlpha=bass;
      Skyline.glow(c,0,-5,34,"#ffdd8a77");
      c.globalAlpha=1;
    }
    const beam=c.createLinearGradient(17,0,44,0);
    beam.addColorStop(0,"#ffeba574"); beam.addColorStop(1,"#ffeba500");
    c.fillStyle=beam;
    c.beginPath(); c.moveTo(16,-7); c.lineTo(44,-10); c.lineTo(44,0); c.lineTo(16,-3); c.fill();
    c.lineJoin="round";
    c.beginPath(); c.moveTo(-18,-3); c.lineTo(-18,-11); c.quadraticCurveTo(-18,-14,-15,-14);
    c.lineTo(10,-14); c.quadraticCurveTo(13,-14,15,-11); c.lineTo(19,-5);
    c.lineTo(18,-2); c.lineTo(-18,-2); c.closePath();
    c.lineWidth=2.6; c.strokeStyle="#101736"; c.stroke();
    c.fillStyle="#fff4d8"; c.fill();
    c.fillStyle="#1c2a48"; c.fillRect(-16,-11,25,5.5);
    c.beginPath(); c.moveTo(10,-11); c.lineTo(13,-11); c.lineTo(16,-6); c.lineTo(10,-6); c.fill();
    c.fillStyle="#ffc676";
    for (let j=0;j<4;j++) c.fillRect(-15+6*j,-10.3,4,3.8);
    c.fillStyle=color; c.fillRect(-18,-4.8,35,2.4);
    c.fillStyle="#111937"; c.fillRect(-11,-15.8,7,1.8); c.fillRect(0,-15.8,6,1.8);
    disc(17,-4,1.45,"#fff9c9");
    disc(-17,-4,1,"#ff716c");
    c.restore();
  }
  function station(p,i,energy) {
    const from = (drag ? pointer?.stop : selected)===i;
    const hot = hover===i || from;
    const color=erasing ? "#ffe39b" : colors[tool];
    const r=unit*(hot ? 11.6 : 9.6);
    const hue=from ? color : "#ffe09b";
    Skyline.glow(c,p.x,p.y,r*(hot ? 3.8 : 2.9),hue+(hot ? "d4" : "88"));
    disc(p.x,p.y,r+2*unit,"#101932");
    disc(p.x,p.y,r,hot ? color : "#fff3c8");
    disc(p.x,p.y,r*.65,"#202846");
    disc(p.x,p.y,r*.36,from || hot ? color : "#ffdf85");
    if (from || energy) {
      c.beginPath(); c.arc(p.x,p.y,r+(from ? 6 : 13*(1-energy))*unit,0,Math.PI*2);
      c.globalAlpha=from ? 1 : energy; c.strokeStyle=hue; c.lineWidth=unit*2; c.stroke(); c.globalAlpha=1;
    }
  }
  function paint(now) {
    const pos=player.position();
    const step=reduced.matches ? 0 : pos;
    const activity=points.map(() => 0), impacts=crossings.map(() => 0), bass=routes.map(() => 0);
    for (const event of events) {
      const dt=pos-event.step;
      if (dt<0 || dt>2.5) continue;
      for (const index of event.stops) activity[index]=Math.max(0,1-dt/1.53);
      for (const index of event.hits) impacts[index]=Math.max(0,1-dt/.93);
      if (event.bass>=0) bass[event.bass]=Math.max(0,1-dt/2.5);
    }
    if (preview) {
      const value=1-(now-preview.time)/550;
      if (value>0) activity[preview.stop]=value;
      else preview=null;
    }
    c.clearRect(0,0,w,h);
    c.lineCap="round";
    if (player.running && !reduced.matches) {
      for (let i=0; i<42; i++) {
        const x=(i*173.885%w)+Math.sin(pos*.24+i)*4;
        const y=water+unit*(2+(i*19)%35);
        c.fillStyle=i%3 ? "#ffd58f" : "#98cbe5";
        c.globalAlpha=.12+.11*Math.sin(pos*.86+i);
        c.fillRect(x,y,unit*(3+i%11),unit);
      }
      c.globalAlpha=1;
    }
    points.forEach((p,i) => windows(i,activity[i]));
    routes.forEach(track);
    crossings.forEach((p,i) => diamond(p,impacts[i]));
    const origin=drag ? pointer?.stop : selected;
    if (origin != null && (drag || hover!==null)) {
      const target=hover!==null ? points[hover] : drag;
      c.setLineDash([6*unit,7*unit]);
      line(points[origin],target,4*unit,erasing ? "#fff5cc" : colors[tool]);
      c.setLineDash([]);
    }
    routes.forEach((r,i) => train(r,step,bass[i]));
    points.forEach((p,i) => station(p,i,activity[i]));
  }
  function animate(now) {
    frame=0;
    if (document.hidden) return;
    if (now-lastPaint>=(reduced.matches ? 100 : 32) || !player.running) {
      paint(now); lastPaint=now;
    }
    if (player.running || preview) frame=requestAnimationFrame(animate);
  }
  function invalidate() {
    lastPaint=-Infinity;
    if (!frame) frame=requestAnimationFrame(animate);
  }
  resize();
})();
