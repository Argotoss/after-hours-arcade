(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas = document.querySelector('canvas'), c = canvas.getContext('2d');
  const W = 1080, H = 620, R = 14, MAX = 290, STEP = 1 / 180;
  const levels = [
    {
      name: 'First chime', start: [167,102], bell: [886,492], star: [666,462],
      rails: [[421,461,900,523]], pegs: [[597,215,34],[759,294,19]],
      hint: [[101,227,352,330]], limit: 2,
      intro: 'Drag along the dashes to draw a ramp. Drop the marble to ring the bell.'
    },
    {
      name: 'Backspin', start: [882,93], bell: [142,481], star: [330,456],
      rails: [[128,519,467,453],[740,225,968,166]], pegs: [[538,206,27],[311,330,21]],
      hint: [[741,334,489,416]], limit: 2,
      intro: 'Bridge the gap between the rails. Stars are a bonus.'
    },
    {
      name: 'High note', start: [182,96], bell: [897,294], star: [720,257],
      rails: [[90,168,383,267],[737,302,943,339]], pegs: [[326,466,31],[874,465,23]],
      hint: [[438,410,689,410,1]], limit: 2,
      intro: 'A coral spring launches the marble. Draw it flat for a high bounce.'
    },
    {
      name: 'Two step', start: [126,88], bell: [939,482], star: [558,388],
      rails: [[710,487,970,520]], pegs: [[471,164,29],[623,249,21],[280,492,32]],
      hint: [[62,176,302,272],[365,368,640,434]], limit: 3,
      intro: 'Chain two short ramps. Start the next one below the first.'
    },
    {
      name: 'Return trip', start: [200,87], bell: [129,531], star: [477,319],
      rails: [[453,361,780,228]], pegs: [[332,336,29],[808,472,39],[684,505,21]],
      hint: [[125,149,400,220],[417,440,179,548]], limit: 3,
      intro: 'The uphill rail can turn the marble around. Catch it on the way back.'
    },
    {
      name: 'Finale', start: [124,93], bell: [952,339], star: [740,285],
      rails: [[841,345,995,376]], pegs: [[540,179,36],[859,471,46],[314,438,25]],
      hint: [[65,199,314,271],[405,458,662,458,1],[687,306,878,348]], limit: 3,
      intro: 'Combine both kinds of chalk to reach the last bell.'
    }
  ];
  const art = window.ChalkMachines, ink = window.ChalkInk;
  const slate = document.createElement('canvas');
  slate.width = W; slate.height = H;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const drawings = new Map();
  const saveKey = 'chalk-line.offline.v1';
  let best = levels.map(() => 0);
  let muted = false, audio;
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (saved && Array.isArray(saved.best)) {
      best = best.map((_, i) => [1,2].includes(saved.best[i]) ? saved.best[i] : 0);
      muted = !!saved.muted;
    }
  } catch { /* The game also works when file storage is unavailable. */ }
  function save() {
    try { localStorage.setItem(saveKey, JSON.stringify({best, muted})); } catch {}
  }

  let level, index, mode, kind, marks, draft, ball, age, showHint, ring;
  let trace, previousTrace, particles, caught, lastBounce, still, elapsed = 0;
  let pointer = null, aim = null, finale = false;
  const format = n => String(n).padStart(2, '0');
  const tip = message => { $('tip').textContent = message; };
  const buttonIcon = (id, icon) => $(id).querySelector('use').setAttribute('href', '#' + icon);
  const buttonLabel = (id, label) => { $(id).querySelector('span').textContent = label; };
  const score = () => best.filter(x => x === 2).length;
  const boardTip = () => index === 0 && !showHint
    ? 'Draw a ramp to the rail. Drop the marble to ring the bell.'
    : level.intro;
  const setModal = visible => {
    $('result').hidden = !visible;
    for (const element of document.querySelectorAll('header,.tray,footer,canvas')) element.inert = visible;
  };

  function wake() {
    if (muted) return;
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch {}
  }
  function sound(freq, length = .15, volume = .06, delay = 0, end = freq) {
    if (muted || !audio) return;
    const o = audio.createOscillator(), gain = audio.createGain(), start = audio.currentTime + delay;
    o.connect(gain); gain.connect(audio.destination);
    o.frequency.setValueAtTime(freq, start);
    o.frequency.exponentialRampToValueAtTime(end, start + length);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + .006);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
    o.start(start); o.stop(start + length + .01);
  }

  let grain, lastScratch = -1;
  function scratch(speed) {
    if (!audio || muted || speed < 1 || audio.currentTime-lastScratch < .035) return;
    lastScratch = audio.currentTime;
    if (!grain) {
      grain = audio.createBuffer(1, Math.ceil(audio.sampleRate*.07), audio.sampleRate);
      const samples = grain.getChannelData(0);
      for (let i=0; i<samples.length; i++) {
        const t = i/samples.length;
        samples[i] = (Math.random()*2-1)*Math.sin(Math.PI*t)*(1-t);
      }
    }
    const node = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    node.buffer = grain;
    node.playbackRate.value = .8 + Math.random()*.32;
    filter.type = 'bandpass';
    filter.frequency.value = 1400 + Math.min(1150,speed*48);
    gain.gain.value = Math.min(.09,.025+speed*.002);
    node.connect(filter); filter.connect(gain); gain.connect(audio.destination); node.start();
  }

  function ui() {
    const running = mode === 'run', remaining = level.limit - marks.length;
    buttonLabel('drop', running ? 'Reset' : 'Drop');
    buttonIcon('drop', running ? 'restart' : 'play');
    $('drop').disabled = mode === 'won';
    $('undo').disabled = $('clear').disabled = !marks.length || mode !== 'plan';
    $('ramp').disabled = $('spring').disabled = $('hint').disabled = mode !== 'plan';
    $('ramp').setAttribute('aria-pressed', String(kind === 0));
    $('spring').setAttribute('aria-pressed', String(kind === 1));
    buttonLabel('hint', showHint ? 'Hide hint' : 'Show hint');
    buttonIcon('sound', muted ? 'quiet' : 'loud');
    $('sound').setAttribute('aria-label', muted ? 'Enable sounds' : 'Mute sounds');
    $('remaining').textContent = remaining + (remaining === 1 ? ' mark left' : ' marks left');
    $('sticks').innerHTML = '<i></i>'.repeat(remaining) + '<i class="used"></i>'.repeat(marks.length);
    $('score').textContent = score() + '/' + levels.length;
    $('score').parentElement.setAttribute('aria-label', score() + ' of ' + levels.length + ' stars earned');
    $('count').textContent = 'BOARD ' + format(index + 1) + ' / ' + format(levels.length) + (best[index] ? ' ✓' : '');
    $('name').textContent = level.name;
    canvas.style.cursor = mode === 'plan' ? 'crosshair' : 'default';
  }

  function cancelMark() {
    draft = null;
    if (pointer !== null && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    pointer = null;
  }
  function reset(message) {
    cancelMark();
    mode = 'plan'; finale = false; age = ring = still = elapsed = 0;
    lastBounce = -1; trace = []; particles = []; caught = false;
    ball = {x:level.start[0], y:level.start[1], vx:0, vy:0, spin:0};
    setModal(false);
    tip(message || boardTip());
    ui();
  }
  function load(n, fresh = false) {
    if (fresh) drawings.clear();
    else if (level) drawings.set(index, {marks, kind, showHint});
    index = (n + levels.length) % levels.length;
    const saved = drawings.get(index);
    level = levels[index]; marks = saved?.marks || []; previousTrace = []; aim = null;
    showHint = saved?.showHint ?? ((index === 0 || index === 2) && !best[index]);
    kind = saved?.kind ?? (index === 2 ? 1 : 0);
    const s = slate.getContext('2d');
    window.paintSlate(s, index);
    ink.mounts(s, level);
    for (const rail of level.rails) art.rail(s, ...rail);
    reset(marks.length ? 'Your drawing is still here. Drop the marble or revise your route.' : '');
  }
  function drop() {
    if (mode === 'won') return;
    wake();
    if (mode === 'run') {
      previousTrace = trace;
      reset('Adjust your marks, then drop again.');
      return;
    }
    cancelMark(); aim = null; previousTrace = [];
    mode = 'run'; sound(330, .09, .055, 0, 170); sound(217, .075, .05, .06);
    tip('Watch the path. Reset to adjust your marks.');
    ui();
  }
  function win() {
    mode = 'won'; ring = 1;
    const pitch = [523,587,659,698,784,880][index];
    sound(pitch, 2.2, .095); sound(pitch*1.5, 1.65); sound(pitch*2.013, 1.4, .04);
    sound(pitch*2.76, .9, .022); sound(pitch*4.07, .4, .019);
    burst(...level.bell, '#ffcb71', 56);
    const firstClear = !best[index];
    best[index] = Math.max(best[index], caught ? 2 : 1);
    save();
    finale = best.every(Boolean) && (firstClear || index === levels.length - 1);
    $('medal').textContent = 'BOARD ' + format(index + 1) + '  ·  ' + marks.length + (marks.length === 1 ? ' MARK' : ' MARKS');
    $('message').textContent = finale ? 'All bells rung!' : 'Ding!';
    $('outcome').textContent = finale
      ? 'Six boards cleared. ' + score() + ' of 6 stars collected.'
      : caught ? 'You caught the star and rang the bell.' : 'Bell rung! Replay to catch the star.';
    buttonLabel('advance', finale ? 'Play again' : index < levels.length - 1 ? 'Next board' : 'Unfinished board');
    tip(caught ? 'A star and a chime!' : 'The bell is ringing!');
    ui();
  }
  function fail(stuck) {
    previousTrace = trace;
    sound(248, .29, .046, 0, 133);
    reset(stuck ? 'The marble stopped. Try a steeper ramp.' : 'Missed! The dots show your path. Undo to adjust your marks.');
  }
  function burst(x, y, color, count) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      const speed = count > 20 ? 1.35 : .65;
      particles.push({x, y, vx:(Math.random()*340-170)*speed, vy:Math.random()*-245*speed,
        color, life:.32 + Math.random()*.55, size:1 + Math.random()*2.2});
    }
  }

  function tool(k) {
    if (mode !== 'plan') return;
    kind = k;
    tip(kind ? 'Coral springs bounce the marble. Tilt the line to steer the jump.'
             : 'Ivory ramps guide the marble downhill. Drag to draw one.');
    ui();
  }
  $('prev').onclick = () => load(index - 1);
  $('next').onclick = () => load(index + 1);
  $('advance').onclick = () => {
    const unfinished = best.indexOf(0);
    const end = index === levels.length - 1;
    load(finale ? 0 : end && unfinished !== -1 ? unfinished : index + 1, finale);
    $('drop').focus({preventScroll:true});
  };
  $('again').onclick = () => {
    previousTrace = [];
    reset('Your design is ready. Drop again or clear to start fresh.');
    $('drop').focus({preventScroll:true});
  };
  $('ramp').onclick = () => tool(0);
  $('spring').onclick = () => tool(1);
  $('drop').onclick = drop;
  $('undo').onclick = () => {
    cancelMark(); marks.pop(); sound(250,.06,.025,0,124);
    tip('Drag to redraw the last mark.'); ui();
  };
  $('clear').onclick = () => {
    cancelMark(); marks = []; previousTrace = []; sound(240,.12,.028,0,98);
    tip('A clean slate. Drag to draw a new route.'); ui();
  };
  $('sound').onclick = () => {
    muted = !muted; wake(); sound(540); save(); ui();
  };
  $('hint').onclick = () => {
    showHint = !showHint;
    tip(showHint ? 'Follow the dashed lines. Ivory is a ramp and coral is a spring.'
                 : 'Find your own path to the bell. The star is optional.');
    ui();
  };

  function point(e) {
    const box = canvas.getBoundingClientRect();
    return [Math.max(3, Math.min(W-3, (e.clientX-box.left)*W/box.width)),
            Math.max(3, Math.min(H-3, (e.clientY-box.top)*H/box.height))];
  }
  function begin(p) {
    if (mode !== 'plan' || draft) return false;
    if (marks.length >= level.limit) {
      tip('Out of chalk. Undo a mark or try your design.'); return false;
    }
    wake();
    draft = [...p, ...p, kind];
    return true;
  }
  function extend([x,y]) {
    const dx = x - draft[0], dy = y - draft[1], k = Math.min(1, MAX/Math.hypot(dx,dy));
    const X = draft[0] + k*dx, Y = draft[1] + k*dy;
    scratch(Math.hypot(X-draft[2],Y-draft[3]));
    draft[2] = X; draft[3] = Y;
  }
  function commitMark() {
    if (Math.hypot(draft[2]-draft[0],draft[3]-draft[1]) > 20) {
      // Only align strokes whose two ends already match a visible guide.
      if (showHint) {
        for (const [x,y,X,Y,s=0] of level.hint) {
          if (s !== draft[4]) continue;
          for (const ref of [[x,y,X,Y,s], [X,Y,x,y,s]]) {
            if (Math.hypot(draft[0]-ref[0], draft[1]-ref[1]) < 32 &&
                Math.hypot(draft[2]-ref[2], draft[3]-ref[3]) < 32) draft = ref;
          }
        }
      }
      marks.push(draft);
      sound(draft[4] ? 600 : 410, .09, .03, 0, 250);
      burst(draft[2],draft[3],draft[4] ? '#ff8b79' : '#fffce6',5);
      tip('Drop the marble, or undo to redraw.');
    } else tip('Drag a little farther to draw a line.');
    draft = null; pointer = null; ui();
  }
  canvas.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary || !begin(point(e))) return;
    aim = null; pointer = e.pointerId; canvas.setPointerCapture(pointer);
  };
  canvas.onpointermove = e => {
    if (draft && pointer === e.pointerId) extend(point(e));
  };
  canvas.onpointerup = e => {
    if (draft && pointer === e.pointerId) { extend(point(e)); commitMark(); }
  };
  canvas.onpointercancel = canvas.onlostpointercapture = e => {
    if (e.pointerId === pointer) { pointer = null; draft = null; }
  };
  canvas.oncontextmenu = e => e.preventDefault();
  canvas.onblur = () => {
    if (aim && pointer === null) { aim = null; draft = null; }
  };
  document.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (!$('result').hidden) {
      if (e.key === 'Escape') $('again').click();
      if (e.key === 'Tab') {
        e.preventDefault();
        (document.activeElement === $('again') ? $('advance') : $('again')).focus();
      }
      return;
    }
    const key = e.key.toLowerCase();
    if (key.startsWith('arrow') && mode === 'plan' && pointer === null) {
      e.preventDefault();
      canvas.focus({preventScroll:true});
      aim ??= [level.hint[0][0],level.hint[0][1]];
      const d = e.shiftKey ? 2 : 10;
      aim[0] = Math.min(W-3,Math.max(3,aim[0]+(key==='arrowright'?d:key==='arrowleft'?-d:0)));
      aim[1] = Math.min(H-3,Math.max(3,aim[1]+(key==='arrowdown'?d:key==='arrowup'?-d:0)));
      if (draft) extend(aim);
      tip('Arrows to aim. Enter starts and ends a mark. Space drops the marble.');
      return;
    }
    if (e.repeat) return;
    if (key === 'enter' && e.target === canvas && pointer === null && mode === 'plan') {
      e.preventDefault(); aim ??= [level.hint[0][0],level.hint[0][1]];
      if (draft) commitMark(); else begin(aim);
    }
    if (key === 'escape') { cancelMark(); aim = null; }
    if (e.code === 'Space') { e.preventDefault(); drop(); }
    if (key === 'r' && mode !== 'won') reset('Ready for another drop.');
    if (key === 'z') $('undo').click();
    if (key === '1') tool(0);
    if (key === '2') tool(1);
    if (key === 'm') $('sound').click();
    if (key === 'h') $('hint').click();
  });

  // Resolve a circular marble against the closest point of a capsule or a cog.
  function hit(x,y,r,spring,peg = false) {
    const b = ball, dx = b.x-x, dy = b.y-y;
    if (dx*dx + dy*dy >= r*r) return;
    const dist = Math.hypot(dx,dy), nx = dist ? dx/dist : 0, ny = dist ? dy/dist : -1;
    const vn = nx*b.vx + ny*b.vy;
    b.x += nx*(r-dist); b.y += ny*(r-dist);
    if (vn >= 0) return;
    const bounce = spring && age-lastBounce > .055;
    const impulse = bounce ? Math.min(675,Math.max(478,-vn*.95))-vn :
      -vn*(vn < -120 ? (peg ? 1.38 : 1.09) : 1);
    b.vx += impulse*nx; b.vy += impulse*ny;
    if (bounce) {
      lastBounce = age;
      sound(315,.18,.057,0,925); sound(610,.12,.025,.06,1100);
      burst(x,y,'#ff836c',13);
    } else if (vn < -140) {
      sound(peg ? 410 : 194,.11,.032); burst(x,y,'#fbe8b6',5);
    }
  }
  function segment([x,y,X,Y,s=0],radius) {
    const dx = X-x, dy = Y-y;
    const u = Math.max(0, Math.min(1, ((ball.x-x)*dx+(ball.y-y)*dy)/(dx*dx+dy*dy)));
    hit(x+u*dx, y+u*dy, radius, s);
  }
  function step() {
    age += STEP;
    const b = ball;
    b.vy += 840*STEP; b.x += b.vx*STEP; b.y += b.vy*STEP; b.spin += b.vx*STEP/R;
    for (const rail of level.rails) segment(rail,R+1);
    for (const mark of marks) segment(mark,R+4);
    for (const [x,y,r] of level.pegs) hit(x,y,R+r,false,true);
    const prev = trace[trace.length-1];
    if (!prev || Math.hypot(b.x-prev[0],b.y-prev[1]) > 15) trace.push([b.x,b.y]);
    if (!caught && Math.hypot(b.x-level.star[0],b.y-level.star[1]) < 32) {
      caught = true;
      sound(880,.38,.045); sound(1320,.39,.042,.08);
      burst(...level.star,'#ffe085',24); tip('Star caught! Ring the bell to keep it.');
    }
    if (Math.hypot(b.x-level.bell[0],b.y-level.bell[1]) < 51) { win(); return; }
    still = Math.abs(b.vx)+Math.abs(b.vy) < 6 ? still + STEP : 0;
    if (b.y > H+30 || b.x < -30 || b.x > W+30 || age > 10 || still > .95) fail(still > .95);
  }

  function resize() {
    const ratio = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    canvas.width = Math.round(W*ratio); canvas.height = Math.round(H*ratio);
    c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  }
  function paint(time) {
    const t = reduced ? 0 : time;
    c.drawImage(slate,0,0);
    ink.trace(c, mode === 'plan' ? previousTrace : trace, mode === 'plan');
    for (const a of level.pegs) art.peg(c,...a,t);
    if (mode === 'plan' && showHint) {
      for (const ref of level.hint) ink.guide(c, ref, t);
      if (!draft && !marks.length) ink.lesson(c, index, t);
    }
    if (!caught) ink.star(c, ...level.star,t);
    for (const a of marks) ink.mark(c,a,false);
    if (draft) ink.mark(c,draft,true);
    art.hopper(c,...level.start,mode==='plan' ? 0 : Math.min(1,age*8),t);
    art.bell(c,...level.bell,ring,t);
    if (mode !== 'won') art.marble(c,ball.x,ball.y,R,ball.spin);
    if (aim) ink.cross(c,...aim,kind);
    ink.dust(c,particles);
  }
  let last = 0, lastPaint = -Infinity;
  function frame(now) {
    const dt = Math.min(.05,Math.max(0,(now-last)/1000));
    last = now;
    // Keep the full refresh rate for gestures and simulation, but let the
    // quiet clockwork turn more slowly when nobody is drawing.
    const idle = mode === 'plan' && !draft && !aim && !particles.length;
    if ((idle && now-lastPaint < 1000/30) || (!$('result').hidden && !particles.length && ring === 0 && now-lastPaint < 100)) {
      requestAnimationFrame(frame);
      return;
    }
    if (mode === 'run') {
      elapsed += dt;
      while (elapsed >= STEP && mode === 'run') { elapsed -= STEP; step(); }
    }
    ring = Math.max(0,ring-dt*1.4);
    if (mode === 'won' && ring < .25 && $('result').hidden) {
      setModal(true);
      $('advance').focus({preventScroll:true});
    }
    particles = particles.filter(p => {
      p.life -= dt; p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 480*dt;
      return p.life > 0;
    });
    paint(now/1000); lastPaint = now;
    requestAnimationFrame(frame);
  }
  window.addEventListener('resize',resize);
  resize(); load(0); requestAnimationFrame(frame);
})();
