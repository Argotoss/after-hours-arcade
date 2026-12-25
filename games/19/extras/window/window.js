(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas=$('art'), ctx=canvas.getContext('2d',{alpha:false});
  const {pieces,aperture:ap,rect:bounds} = Gallery;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=[
    {
      place:'The courtyard', goal:'Give the smaller sky a sun.',
      instruction:'Drag the brass sun onto the ring inside the window. Adjust its size to fit.',
      hint:'Move the sun up and right into the little sky. Make it smaller.',
      done:'The light comes from within.',
      next:'The far courtyard is sunlit now. Step through its frame.',
      description:'A brass sun rests on the left plinth. Its ring is in the sky inside the central frame.',
      initial:73
    },{
      place:'The crossing', goal:'Bring the steps across the water.',
      instruction:'Pull the staircase out of the picture. Enlarge it to fill the gap.',
      hint:'Take the small steps below the innermost frame. Pull them straight down and enlarge them.',
      done:'A stairway where there was water.',
      next:'The steps reach the next painting. Walk up to it.',
      description:'A small flight of stairs is just below the frame inside the painting. The missing flight is directly below it.',
      initial:19
    },{
      place:'The threshold', goal:'Borrow the red doorway.',
      instruction:'Draw the doorway out of the familiar courtyard. Fit it to the empty arch.',
      hint:'Pull the red door from the right of the painting to the empty arch on the left. Make it larger.',
      done:'You have seen that chair before.',
      next:'Step through the painting and see where the doorway led.',
      description:'A miniature red door is on the right, within the picture. An empty arched recess is on the left of the outer scene.',
      initial:13
    }
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const ease=t=>t*t*(3-2*t);
  let room=0, solved=0, mode='play', item, drag=null, selected=false, hint=false;
  let transform, backing, travel=null, raf=0, lastTime=0, elapsed=0, notice='', until=0;
  let context=null, sound=false, matchTime=0;
  const model=()=>pieces[room];
  const target=()=>model().goal;
  const inDialog=()=>$('manual').open||$('confirm').open;
  const paused=()=>document.hidden||inDialog();

  // The range describes apparent size, not distance in either courtyard.
  function sizeAt(n) {
    return model().start.s * Math.exp((n-scenes[room].initial)*.022);
  }
  function sizeOK() { return Math.abs(Math.log(item.s/target().s))<.083 }
  function distance() { return Math.hypot(item.x-target().x,item.y-target().y) }
  function closeToGoal() {
    return distance()<Math.max(31/transform.unit,Math.min(model().w,model().h)*target().s*.46);
  }
  function updateRange() {
    $('scale').value=item.n;
    $('scale').style.setProperty('--fill',item.n+'%');
    const phrase=sizeOK()?'fits the opening':item.s>target().s?'too large':'too small';
    $('scale').setAttribute('aria-valuetext',item.n+' percent, '+phrase);
  }
  function pickupState() {
    return {...model().start,n:scenes[room].initial,docked:false};
  }
  function backplate(index, count, preview=false) {
    const layer=document.createElement('canvas');
    layer.width=bounds.w; layer.height=bounds.h;
    const c=layer.getContext('2d',{alpha:false});
    c.translate(-bounds.x,-bounds.y);
    Gallery.scene(c,index,count);
    if(preview && index===count && count<3) {
      // Only a preview of the next room needs its loose piece baked in.
      const q=pieces[index].start;
      Gallery.piece(c,index,q.x,q.y,q.s,true);
    }
    return layer;
  }
  function refresh() {
    if(backing) { backing.width=0; backing.height=0 }
    backing=backplate(room,solved);
  }
  function say(text) { $('reader').textContent=text }
  function message(text,duration=3100) {
    notice=text; until=elapsed+duration;
    setCaption(); wake();
  }
  function advice() {
    if(mode!=='play') return '';
    if(item.docked && !sizeOK()) return item.s>target().s ? 'In place. Make it smaller.' : 'In place. Make it larger.';
    if(hint) return scenes[room].hint;
    if(selected && !drag) return 'Tap the matching outline to place the '+model().name+'.';
    return '';
  }
  function setCaption() {
    const text=notice||advice();
    if($('caption').textContent!==text) $('caption').textContent=text;
  }
  function clearNotice() { notice=''; until=0; setCaption() }
  function updateUI(announce=true) {
    const playing=mode==='play', done=mode==='end';
    const s=scenes[room];
    $('number').textContent=done?'∞':'0'+(room+1);
    $('place').textContent=done?'The return':s.place;
    const headline=playing?s.goal:done?['Your own window, all along.','The sun is where you left it.','The door opens inward.'][room]:s.done;
    const copy=playing?s.instruction:done?[
      'The chair is still here. Your sun is shining one window away.',
      'A little farther in, the same blue water. The same chair.',
      'Through the last frame, the first courtyard waits.'
    ][room]:s.next;
    $('goal').textContent=headline;
    $('instruction').textContent=copy;
    $('tools').hidden=!playing;
    $('advance').hidden=playing;
    $('advance').querySelector('span').textContent=done?'Look deeper':room===2?'Look through':'Step through';
    $('hint').setAttribute('aria-pressed',String(hint));
    $('hint').setAttribute('aria-label',hint?'Hide hint':'Show a hint');
    canvas.setAttribute('aria-label',playing?s.description:headline+' Press Enter to step through.');
    canvas.style.cursor=playing?'default':'zoom-in';
    if(playing) updateRange();
    clearNotice();
    if(announce) say(headline+' '+copy);
  }
  function changeRoom(index) {
    room=index;
    mode=solved===3?'end':'play';
    selected=false; drag=null; hint=false;
    item=mode==='play'?pickupState():null;
    refresh(); updateUI(); wake();
  }
  function startOver() {
    if(travel) { travel.layer.width=0; travel=null }
    solved=0; elapsed=0; lastTime=0;
    changeRoom(0);
    canvas.focus({preventScroll:true});
  }
  function match() {
    if(mode!=='play' || !item.docked || !sizeOK() || drag) return false;
    const hadFocus=$('tools').contains(document.activeElement);
    solved=room+1; mode='ready'; hint=false; selected=false; item=null; matchTime=elapsed;
    refresh(); updateUI(); chord([293.66,440,554.37,659.26],.21);
    if(hadFocus) $('advance').focus({preventScroll:true});
    wake(); return true;
  }
  function fit() {
    if(closeToGoal()) {
      item.x=target().x; item.y=target().y; item.docked=true; selected=false;
      if(!match()) { setCaption(); chord([392],0) }
    } else {
      item.docked=false;
      if(hint || selected) setCaption();
      else message('Find the outlined space for the '+model().name+'.',2100);
    }
    wake();
  }
  function resizePiece(n) {
    if(mode!=='play'||travel) return;
    item.n=clamp(Math.round(n),0,100); item.s=sizeAt(item.n);
    updateRange(); clearNotice();
    if(!match() && sizeOK()&&!item.docked&&!drag) message('The size fits. Move it onto the outline.',2150);
    wake();
  }
  function step() {
    if(travel||mode==='play'||paused()) return;
    const next=(room+1)%3;
    const home=next===0 && solved===3;
    const leaving=mode==='end'&&room===0;
    travel={next, start:elapsed, home, leaving, duration:reduce.matches?0:home?3700:leaving?2600:2040, layer:backplate(next,solved,true)};
    $('advance').disabled=true; canvas.style.cursor='default'; clearNotice();
    chord(solved===3?[220,329.63,440,493.88,659.26]:[220,329.63,493.88],.34);
    wake();
  }
  function finishTravel() {
    const index=travel.next;
    travel.layer.width=0; travel=null;
    $('advance').disabled=false;
    changeRoom(index);
    if(mode==='play') canvas.focus({preventScroll:true});
  }

  // Canvas units are fixed to the picture. Narrow screens open more of
  // the sky and foreground so every playable object remains reachable.
  function resize() {
    const r=canvas.getBoundingClientRect(), ratio=r.width/Math.max(1,r.height);
    const visibleH=clamp(1600/ratio,756,Math.max(1000,1092/ratio));
    const unit=r.height/visibleH;
    const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3000000/(r.width*r.height)));
    canvas.width=Math.max(1,Math.round(r.width*dpr));
    canvas.height=Math.max(1,Math.round(r.height*dpr));
    transform={unit,dpr,width:r.width,height:r.height,cx:r.width/2,cy:r.height/2};
    if(item && !item.docked) constrain();
    wake();
  }
  function drawLayer(layer,id) {
    // Bleed for very wide and very tall displays.
    const pal=Gallery.palettes[id];
    ctx.fillStyle=pal.sky[0]; ctx.fillRect(-5000,-4300,10000,4600);
    ctx.fillStyle=pal.stone[1]; ctx.fillRect(-5000,300,10000,5000);
    ctx.drawImage(layer,bounds.x,bounds.y);
    if(transform.width/transform.unit>bounds.w) {
      for(const side of [-1,1]) {
        ctx.save();
        ctx.translate(side<0?2*bounds.x:2*(bounds.x+bounds.w),0); ctx.scale(-1,1);
        ctx.drawImage(layer,bounds.x,bounds.y); ctx.restore();
      }
    }
  }
  function traceShape(w,h,pad) {
    const x=-w/2-pad,y=-h/2-pad;
    ctx.beginPath();
    if(room===0) ctx.arc(0,0,w/2+pad,0,Math.PI*2);
    if(room===1) {
      ctx.moveTo(x,-y); ctx.lineTo(-w*.348-pad,y); ctx.lineTo(w*.348+pad,y); ctx.lineTo(-x,-y); ctx.closePath();
    }
    if(room===2) {
      ctx.moveTo(x,-y); ctx.lineTo(x,y-x);
      ctx.arc(0,y-x,-x,Math.PI,Math.PI*2);
      ctx.lineTo(-x,-y); ctx.closePath();
    }
  }
  function stroke(col,width,dash=[]) {
    ctx.strokeStyle=col; ctx.lineWidth=width; ctx.setLineDash(dash); ctx.stroke(); ctx.setLineDash([]);
  }
  function outline(after) {
    const goal=target(), unit=transform.unit;
    const w=model().w*goal.s,h=model().h*goal.s;
    const pulse=reduce.matches?0:(Math.sin(elapsed*.0034)+1)*.5;
    ctx.save(); ctx.translate(goal.x,goal.y); ctx.lineJoin='round';
    if(!after) {
      traceShape(w,h,0);
      ctx.fillStyle=room===2?'#15535545':'#ffe6a43b'; ctx.fill();
      stroke('#493f2d85',3.3/unit);
      if(room===1) {
        for(let i=1;i<9;i++) {
          const y=-h/2+i/9*h, x=w*(.348+i/9*.152);
          ctx.beginPath(); ctx.moveTo(-x,y); ctx.lineTo(x,y); stroke('#fff2ce66',1/unit);
        }
      }
    }
    if(after) {
      traceShape(w,h,0);
      stroke('#fff7d6',1.8/unit,room===0?[]:[6/unit,5/unit]);
      if(room===0) {
        traceShape(w,h,4/unit); stroke('#fff6cba8',.8/unit);
      }
      const a=(7+2*pulse)/unit;
      for(let j=0;j<4;j++) {
        const d=(j%2?h:w)*.5+5/unit;
        ctx.beginPath(); ctx.moveTo(d,0); ctx.lineTo(d+a,0); stroke('#fffadf',1.6/unit);
        ctx.rotate(Math.PI*.5);
      }
      if(hint) {
        traceShape(w,h,(10+5*pulse)/unit); stroke('#fffbe5a6',1.4/unit);
      }
    }
    ctx.restore();
  }
  function sparkle(x,y,scale,opacity=1) {
    ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); ctx.globalAlpha*=opacity;
    ctx.fillStyle='#fffee3';
    ctx.beginPath(); ctx.moveTo(0,-11); ctx.quadraticCurveTo(1,-1,8,0);
    ctx.quadraticCurveTo(1,1,0,11); ctx.quadraticCurveTo(-1,1,-8,0);
    ctx.quadraticCurveTo(-1,-1,0,-11); ctx.fill(); ctx.restore();
  }
  function drawLoosePiece() {
    const origin=model().start, unit=transform.unit;
    const atStart=Math.hypot(item.x-origin.x,item.y-origin.y)<1;
    const w=model().w*item.s,h=model().h*item.s;
    if(hint&&!item.docked) {
      const t=target();
      ctx.beginPath(); ctx.moveTo(item.x,item.y);
      ctx.quadraticCurveTo((item.x+t.x)/2,Math.min(item.y,t.y)-68,t.x,t.y);
      stroke('#3a432e88',3/unit,[3/unit,6/unit]); stroke('#fffce2',1.6/unit,[3/unit,6/unit]);
    }
    outline(false);
    ctx.save();
    if(selected||drag||(!atStart&&!item.docked)) {
      ctx.shadowOffsetY=6*transform.dpr;
      ctx.shadowColor='#432b2255'; ctx.shadowBlur=15*transform.dpr;
    }
    Gallery.piece(ctx,room,item.x,item.y,item.s,atStart&&!drag&&Math.abs(item.s-1)<.04);
    ctx.restore();
    outline(true);
    if(!item.docked) {
      ctx.save(); ctx.translate(item.x,item.y);
      if(room!==0||selected||hint||drag) {
        traceShape(w,h,5/unit);
        stroke('#5e352e52',2.75/unit);
        stroke('#fff4cb',1.25/unit);
      }
      if(!drag) {
        const k=reduce.matches?.8:.83+Math.sin(elapsed*.0036)*.18;
        sparkle(room===0?-w*.22:w*.42,room===0?-h*.31:-h*.5,1.08*k/unit);
      }
      ctx.restore();
    }
  }
  function waterLight() {
    if(reduce.matches) return;
    ctx.save(); ctx.fillStyle='#fffae7';
    for(let i=0;i<18;i++) {
      const progress=elapsed*.0015+i*1.93;
      const x=800+(i%2?1:-1)*(176+(i*29)%110)+Math.sin(progress)*7;
      const y=658+(i*47)%147;
      const strength=Math.max(0,Math.sin(progress))**5;
      if(strength<.03) continue;
      ctx.globalAlpha=strength*.9;
      ctx.fillRect(x,y,3+strength*12,1.35);
      ctx.fillRect(x-4,y+2,1.5+strength*3,.85);
    }
    ctx.restore();
  }
  function resonance() {
    const t=(elapsed-matchTime)/980;
    if(reduce.matches||t>=1) return;
    const g=target(), unit=transform.unit;
    ctx.save(); ctx.translate(g.x,g.y);
    ctx.globalAlpha=(1-t)**2;
    traceShape(model().w*g.s,model().h*g.s,(2+20*ease(t))/unit);
    stroke('#fff9dc',2/unit);
    ctx.restore();
  }
  function render() {
    const {unit,dpr,cx,cy}=transform, u=unit*dpr;
    let frame=mode==='end'&&room===0?1:0;
    const time=travel?clamp((elapsed-travel.start)/travel.duration,0,1):0;
    if(travel?.home) frame=ease(clamp((time-.64)/.36,0,1));
    if(travel?.leaving) frame=1-ease(Math.min(1,time/.22));
    const retreat=1-frame*.202;
    ctx.setTransform(u*retreat,0,0,u*retreat,cx*dpr,(cy-frame*cy*.03)*dpr);
    ctx.save();
    if(travel) {
      const t=travel.home ? Math.min(1,time/.58) : travel.leaving ? Math.max(0,(time-.22)/.78) : time;
      const zoom=Math.pow(1/ap.k,ease(t));
      const camY=450+(ap.y+ap.h/2-450)*(1-1/zoom)/(1-ap.k);
      ctx.scale(zoom,zoom); ctx.translate(-800,-camY);
      drawLayer(backing,room);
      ctx.translate(ap.x,ap.y); ctx.scale(ap.k,ap.k);
      if(t>.68) {
        ctx.save();
        ctx.beginPath(); ctx.rect(-5000,-4300,10000,9600); ctx.rect(0,0,1600,900); ctx.clip('evenodd');
        ctx.globalAlpha=ease(clamp((t-.68)/.25,0,1));
        drawLayer(travel.layer,travel.next);
        ctx.restore();
      }
      ctx.beginPath(); ctx.rect(0,0,1600,900); ctx.clip();
      drawLayer(travel.layer,travel.next);
    } else {
      ctx.translate(-800,-450);
      drawLayer(backing,room);
      waterLight();
      if(mode==='play') drawLoosePiece();
      else {
        if(mode==='ready') resonance();
        const k=reduce.matches?.6:.8+Math.cos(elapsed*.002)*.18;
        sparkle(ap.x+ap.w+3,ap.y+1,k/transform.unit);
      }
    }
    ctx.restore();
    if(frame>0) {
      ctx.setTransform(dpr,0,0,dpr,0,0);
      Gallery.surround(ctx,transform.width,transform.height,frame);
    }
  }
  function tick(now) {
    raf=0;
    if(paused()) return;
    if(lastTime) elapsed+=Math.min(now-lastTime,125);
    lastTime=now;
    if(until && elapsed>=until) clearNotice();
    if(travel && elapsed-travel.start>=travel.duration) finishTravel();
    render();
    if(travel||drag||(!reduce.matches && mode==='ready' && elapsed-matchTime<980)) wake();
    else if(!reduce.matches||until) idle();
  }
  let timer=0;
  function idle() {
    clearTimeout(timer);
    timer=setTimeout(()=>{timer=0; wake()},95);
  }
  function wake() {
    if(timer) { clearTimeout(timer); timer=0 }
    if(!raf&&!paused()) raf=requestAnimationFrame(tick);
  }
  function pauseState() {
    lastTime=0;
    if(paused()) {
      cancelAnimationFrame(raf); clearTimeout(timer); raf=timer=0;
      if(drag) { drag=null; selected=false }
      if(context?.state==='running') context.suspend().catch(()=>{});
    } else {
      if(sound&&context?.state==='suspended') context.resume().catch(()=>{});
      wake();
    }
  }
  function where(e) {
    const r=canvas.getBoundingClientRect();
    const frame=mode==='end'&&room===0, unit=transform.unit*(frame?.798:1);
    return {x:(e.clientX-r.left-transform.cx)/unit+800,y:(e.clientY-r.top-transform.cy*(frame?.97:1))/unit+450};
  }
  function overItem(q) {
    const w=model().w*item.s,h=model().h*item.s;
    const min=24/transform.unit;
    return Math.abs(q.x-item.x)<Math.max(min,w/2+6) && Math.abs(q.y-item.y)<Math.max(min,h/2+6);
  }
  function overGoal(q) {
    return Math.abs(q.x-target().x)<Math.max(24/transform.unit,model().w*target().s*.58)
      && Math.abs(q.y-target().y)<Math.max(24/transform.unit,model().h*target().s*.58);
  }
  function inWindow(q) {
    return q.x>=ap.x-15&&q.x<=ap.x+ap.w+15&&q.y>=ap.y-15&&q.y<=ap.y+ap.h+15;
  }
  function constrain() {
    const {cx,cy,unit}=transform;
    const mx=Math.max(1,(cx-14)/unit),my=Math.max(1,(cy-14)/unit);
    item.x=clamp(item.x,800-mx,800+mx);
    item.y=clamp(item.y,450-my,450+my);
  }
  function put(q) {
    if(overGoal(q)) q=target();
    item.x=q.x; item.y=q.y; item.docked=false; selected=false;
    constrain(); fit();
  }
  canvas.addEventListener('pointerdown', e=>{
    if(e.button!==0||drag||travel||paused()) return;
    const q=where(e);
    if(mode!=='play') { if(inWindow(q)) step(); return }
    clearNotice();
    if(selected&&overGoal(q)) put(q);
    else if(overItem(q)) {
      drag={id:e.pointerId,x:q.x,y:q.y,dx:q.x-item.x,dy:q.y-item.y,moved:false,wasSelected:selected};
      selected=true;
      canvas.setPointerCapture(e.pointerId); canvas.style.cursor='grabbing';
      chord([261.63],0); wake();
    } else if(selected) put(q);
    else if(overGoal(q)||inWindow(q)) message(scenes[room].hint,3900);
    else message('Pick up the '+model().name+' first.',1800);
  });
  canvas.addEventListener('pointermove',e=>{
    if(travel) return;
    const q=where(e);
    if(mode!=='play') { canvas.style.cursor=inWindow(q)?'zoom-in':'default'; return }
    if(!drag) { canvas.style.cursor=overItem(q)?'grab':selected?'crosshair':'default'; return }
    if(drag.id!==e.pointerId) return;
    if(Math.hypot(q.x-drag.x,q.y-drag.y)*transform.unit>4) drag.moved=true;
    if(drag.moved) {
      item.x=q.x-drag.dx; item.y=q.y-drag.dy; item.docked=false;
      constrain(); clearNotice(); wake();
    }
  });
  function drop(e) {
    if(!drag || drag.id!==e.pointerId) return;
    const released=drag; drag=null;
    canvas.style.cursor='grab';
    if(released.moved) {
      selected=false;
      if(overGoal(where(e))) { item.x=target().x; item.y=target().y }
      fit();
    } else {
      selected=!released.wasSelected;
      setCaption(); wake();
    }
  }
  canvas.addEventListener('pointerup',drop);
  canvas.addEventListener('pointercancel',e=>{
    if(drag?.id===e.pointerId) { drag=null; selected=false; setCaption(); wake() }
  });
  canvas.addEventListener('lostpointercapture',e=>{
    if(drag?.id===e.pointerId) { drag=null; selected=false; setCaption(); wake() }
  });
  canvas.addEventListener('wheel',e=>{
    if(mode!=='play'||travel||e.ctrlKey||e.metaKey||!e.deltaY) return;
    e.preventDefault();
    resizePiece(item.n-Math.sign(e.deltaY)*Math.min(4,Math.max(1,Math.round(Math.abs(e.deltaY)/20))));
  },{passive:false});

  function toggleHint() {
    if(mode!=='play'||travel) return;
    hint=!hint; clearNotice(); wake();
    $('hint').setAttribute('aria-pressed',String(hint));
    $('hint').setAttribute('aria-label',hint?'Hide hint':'Show a hint');
  }
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||paused()||travel||drag) return;
    const k=e.key, onControl=e.target.closest('button,input,summary');
    if(k.toLowerCase()==='h') { e.preventDefault(); if(!e.repeat) toggleHint(); return }
    if(k==='Enter'&&!onControl) {
      e.preventDefault();
      if(e.repeat) return;
      if(mode==='play') put(target());
      else step();
      return;
    }
    if(mode!=='play') return;
    if(['+','=','-','_'].includes(k)) {
      e.preventDefault(); resizePiece(item.n+(k==='-'||k==='_'?-3:3));
      if(mode==='play') say($('scale').getAttribute('aria-valuetext'));
      return;
    }
    if(onControl) return;
    if(k==='Home') {
      e.preventDefault(); item=pickupState(); selected=false; updateRange(); clearNotice(); wake();
    }
    if(k==='Escape') { selected=false; hint=false; updateUI(false); wake() }
    const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(arrows[k]) {
      e.preventDefault();
      const [x,y]=arrows[k], d=e.shiftKey?3:18;
      item.x+=x*d; item.y+=y*d; item.docked=false; selected=false;
      constrain(); clearNotice(); wake();
    }
  });
  document.addEventListener('keyup',e=>{
    if(e.key.startsWith('Arrow') && !e.target.closest('input,button') && !paused() && mode==='play' && !travel && !drag && closeToGoal()) fit();
  });
  $('less').onclick=()=>resizePiece(item.n-3);
  $('more').onclick=()=>resizePiece(item.n+3);
  $('scale').oninput=e=>resizePiece(Number(e.target.value));
  $('hint').onclick=toggleHint;
  $('advance').onclick=step;
  $('help').onclick=()=>{ $('manual').showModal(); pauseState() };
  $('restart').onclick=()=>{ $('confirm').returnValue=''; $('confirm').showModal(); pauseState() };
  $('confirm').onclose=()=>{ if($('confirm').returnValue==='restart') startOver(); pauseState() };
  $('manual').onclose=pauseState;
  function chord(notes,interval) {
    if(!sound||!context||paused()) return;
    const t=context.currentTime;
    notes.forEach((f,i)=>{
      const osc=context.createOscillator(), envelope=context.createGain();
      const start=t+i*interval;
      osc.type='sine'; osc.frequency.value=f;
      envelope.gain.setValueAtTime(.0001,start);
      envelope.gain.exponentialRampToValueAtTime(.038,start+.028);
      envelope.gain.exponentialRampToValueAtTime(.0001,start+(notes.length===1?.7:2.6));
      osc.connect(envelope); envelope.connect(context.destination);
      osc.start(start); osc.stop(start+2.7);
    });
  }
  $('sound').onclick=async()=>{
    try {
      if(!context) context=new (window.AudioContext||window.webkitAudioContext)();
      if(sound) { sound=false; await context.suspend() }
      else { await context.resume(); sound=true; chord([293.66,440],.15) }
      $('sound').setAttribute('aria-pressed',String(sound));
      $('sound').querySelector('span').textContent=sound?'Sound on':'Sound off';
      $('sound').title=sound?'Turn sound off':'Turn sound on';
    } catch { message('Sound is unavailable in this browser.') }
  };
  document.addEventListener('visibilitychange',pauseState);
  window.addEventListener('pagehide',pauseState);
  window.addEventListener('pageshow',pauseState);
  new ResizeObserver(resize).observe($('view'));
  reduce.addEventListener('change',wake);
  resize(); changeRoom(0);
})();
