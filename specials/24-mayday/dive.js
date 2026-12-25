/* Side-on survey. Marked locations persist, but a ping only sweeps the local water. */
window.MaydayDive = function (game) {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = $('ocean'), ctx = el.getContext('2d'), dial = $('scope').getContext('2d');
  const sites = MaydayCase.sites, state = game.state;
  const clamp = (n,l,h) => Math.max(l, Math.min(h,n));
  const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const has = s => state.found.includes(s.id);
  const marked = s => state.seen.includes(s.id) || has(s);
  const sub = {x:state.x,y:state.y,vx:0,vy:0,face:1,angle:0.36,scanning:0};
  const view = {x:0,y:245,w:1040,h:600};
  const keys = new Set();
  const waves = [];
  let scan = null, target = null, held = null, t = 0, messageEnd = 0, cooldown = 0;
  let bearing = null, closest = null, uiTime = 0, lastDraw = -1;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const free = () => game.active('dive');
  const nearest = filter => sites.filter(filter).sort((a,b)=>dist(a,sub)-dist(b,sub))[0];
  const within = s => dist(s,sub) <= 135;
  function message(text, duration=3) {
    $('banner').textContent = text;
    $('banner').classList.add('visible');
    messageEnd = t + duration;
  }
  function travel(to,site) {
    target = { x:clamp(to.x,70,2370), y:clamp(to.y,95,826), site };
    if (site) {
      target.x += sub.x > site.x ? 76 : -76;
      target.y = site.y - 36;
    }
  }
  function remember() {
    state.x = Math.round(sub.x); state.y = Math.round(sub.y);
  }
  function reveal(site) {
    if (marked(site)) return;
    state.seen.push(site.id);
    game.sound('echo');
    game.refresh();
    remember(); game.save();
  }
  function ping() {
    if (!free() || cooldown > 0) return;
    const wave = {x:sub.x,y:sub.y,r:0,hits:0};
    cooldown = 1.65;
    waves.push(wave);
    game.sound('ping');
    message('Listening for echoes…', 1.45);
    updatePanel();
  }
  function course(id) {
    const site = sites.find(s=>s.id===id) || nearest(s=>!has(s) && marked(s)) || nearest(s=>!has(s));
    if (!site || !free()) return;
    if (within(site) && marked(site)) { begin(site); return; }
    travel(site,site);
    if (!marked(site)) ping();
    message('Course set  /  '+(marked(site) ? site.title : 'Uncharted return')+' · Steer to take over', 2.45);
  }
  function begin(site) {
    if (!free() || scan) return;
    site = site || nearest(s=>marked(s) && !has(s) && within(s));
    if (!site) {
      if (sites.some(s=>!marked(s) && within(s))) { ping(); return; }
      if (!sites.some(s=>!has(s))) { game.tab('recorder'); return; }
      course(); return;
    }
    if (has(site)) { game.exhibit(site.id); return; }
    if (!marked(site)) { ping(); return; }
    if (!within(site)) { course(site.id); return; }
    target = null; sub.vx = 0; sub.vy = 0; scan = site;
    sub.angle = Math.atan2(site.y-sub.y, site.x-sub.x);
    sub.face = site.x >= sub.x ? 1 : -1;
    game.sound('scan'); message('Reading '+site.title.toLowerCase()+'…',1.25);
  }
  function point(e) {
    const b = el.getBoundingClientRect();
    return {x:view.x+(e.clientX-b.left)*view.w/b.width, y:view.y+(e.clientY-b.top)*view.h/b.height};
  }
  el.addEventListener('pointerdown', e => {
    if (!free() || scan || e.button !== 0 || held !== null) return;
    el.focus({preventScroll:true});
    const p = point(e), site = sites.find(s=>marked(s) && dist(s,p)<Math.max(39,26*view.w/el.clientWidth));
    if (site) {
      if (within(site)) begin(site);
      else course(site.id);
      return;
    }
    if (dist(p,sub)<52) { ping(); return; }
    held = e.pointerId; el.setPointerCapture(held); travel(p);
  });
  el.addEventListener('pointermove', e=> {
    if (held===e.pointerId && free() && !scan) travel(point(e));
  });
  el.addEventListener('lostpointercapture', e=>{ if (held===e.pointerId) held=null; });
  $('ping').onclick=ping;
  $('scan').onclick=()=>begin();
  $('scope').onclick=ping;
  function key(e) {
    if (!free() || e.ctrlKey || e.metaKey || e.altKey) return;
    let k = e.key.toLowerCase();
    if (k === ' ' && e.target.closest('button')) return;
    if (['a','s','w','d','arrowright','arrowleft','arrowup','arrowdown',' ','e'].includes(k)) {
      e.preventDefault();
      if (k===' ') { if(!e.repeat) ping(); }
      else if(k==='e') { if(!e.repeat) begin(); }
      else { keys.add(k); target=null; }
    }
  }
  window.addEventListener('keydown',key);
  window.addEventListener('keyup', e=>keys.delete(e.key.toLowerCase()));
  function stop() {
    keys.clear(); held=null; target=null; sub.vx=0; sub.vy=0; scan=null; sub.scanning=0; remember();
  }
  window.addEventListener('blur',stop);
  function step(dt) {
    t+=dt;
    cooldown = Math.max(0,cooldown-dt);
    if (messageEnd<=t) $('banner').classList.remove('visible');
    for (let i=waves.length-1;i>=0;i--) {
      const w=waves[i];
      w.r+=dt*524;
      for(const s of sites) {
        if (!marked(s) && dist(w,s)<=Math.min(w.r,785)) { w.hits++; reveal(s); }
      }
      if(w.r>=785) {
        waves.splice(i,1);
        if (!scan && !target) {
          const n=nearest(s=>marked(s)&&!has(s));
          message(w.hits ? w.hits+' new '+(w.hits===1?'return':'returns')+'  ·  Tap a diamond to approach' :
            n ? 'All local echoes marked  ·  Follow the gold bearing' :
            state.found.length===sites.length ? 'Survey complete  ·  Open the recorder' : 'No new echoes  ·  Follow the gold bearing');
        }
      }
    }
    if(scan) {
      sub.scanning+=dt/1.2;
      if (sub.scanning>=1) {
        const id=scan.id; scan=null; sub.scanning=0; remember();
        messageEnd=0; game.collect(id); return;
      }
    } else {
      const down = (...opts)=>Number(opts.some(k=>keys.has(k)));
      let dx=down('d','arrowright')-down('a','arrowleft'), dy=down('s','arrowdown')-down('w','arrowup');
      let speed=224;
      if(target) {
        dx=target.x-sub.x; dy=target.y-sub.y;
        let d=Math.hypot(dx,dy); speed=Math.min(239,d*4.4);
        if(d<6) {
          const s=target.site;
          target=null; dx=dy=0;
          if(s&&!marked(s)) ping();
          else if(s) message(has(s)?'Scan to review this exhibit':'In range  ·  Scan to recover evidence');
        }
      }
      const len=Math.hypot(dx,dy)||1;
      const ease=1-Math.exp(-dt*(dx||dy?7:13));
      sub.vx+=(speed*dx/len-sub.vx)*ease;
      sub.vy+=(speed*dy/len-sub.vy)*ease;
      if(dx||dy) {
        sub.angle=Math.atan2(dy,dx);
        if(Math.abs(dx/len)>0.1) sub.face=dx>0?1:-1;
      }
      sub.x=clamp(sub.x+sub.vx*dt,70,2370);
      sub.y=clamp(sub.y+sub.vy*dt,95,826);
      if(sub.x===70||sub.x===2370) sub.vx=0;
      if(sub.y===95||sub.y===826) sub.vy=0;
    }
    closest=nearest(s=>marked(s)&&!has(s)&&within(s));
    bearing=(target && target.site) || nearest(s=>marked(s)&&!has(s)) || nearest(s=>!has(s));
    const moving = !!(scan || waves.length || target || Math.hypot(sub.vx,sub.vy) > 1);
    if(moving || t-lastDraw >= (motion.matches ? .24 : .052)) { draw(); lastDraw=t; }
    if(t-uiTime>.09) {uiTime=t; updatePanel();}
  }
  function updatePanel() {
    const speed=Math.hypot(sub.vx,sub.vy);
    const set=(el,text)=>{if(el.textContent!==text)el.textContent=text;};
    set($('depth'),Math.round(42+sub.y/10).toString());
    set($('speed'),(speed/38).toFixed(1));
    set($('zone'),sub.x<806?'BOW':sub.x<1360?'MIDSHIP':sub.x<1930?'TAIL':'MOORING');
    const all=state.found.length===sites.length;
    const label=scan ? Math.round(sub.scanning*100)+'%' : closest ? 'Scan' : all ? 'Recorder' :
      bearing && marked(bearing) ? 'Approach' : 'Pilot to signal';
    set($('scan').querySelector('span'),label);
    $('scan').classList.toggle('primary',!!closest||!!scan||all);
    $('ping').classList.toggle('primary',!closest&&(!bearing||!marked(bearing))&&!all);
    $('ping').disabled=cooldown>0;
    $('scan').disabled=!!scan;
    if (bearing) {
      $('route').hidden=false;
      const name=marked(bearing)?bearing.title:'Weak signal';
      const range=within(bearing)&&marked(bearing)?'IN RANGE':Math.ceil(dist(bearing,sub)/10)+' m';
      set($('route'),name+'   /   '+range);
    } else $('route').hidden=true;
  }
  function ring(c,x,y,r,color,line=1) {
    c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.lineWidth=line; c.strokeStyle=color; c.stroke();
  }
  function diamond(c,x,y,r,color,fill) {
    c.beginPath(); c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();
    c.fillStyle=fill;c.fill();c.strokeStyle=color;c.lineWidth=2;c.stroke();
  }
  function crosshair(s,k) {
    const done=has(s), n=s===bearing, color=done?'#80dac3':n?'#ffcd70':'#fff5ce';
    const pulse=motion.matches?0:Math.sin(t*4);
    ctx.save();ctx.translate(s.x,s.y);ctx.scale(k,k);
    if(n&&!done) {
      ring(ctx,0,0,24+pulse*3,'rgba(255,215,119,.6)',1.4);
      ring(ctx,0,0,30+pulse*3,'rgba(255,215,119,.25)');
    }
    if(done) {
      ring(ctx,0,0,11,'#96edce',1.9);ctx.fillStyle='#073739';ctx.fill();
      ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(-1,4);ctx.lineTo(6,-4);
      ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();
    } else {
      diamond(ctx,0,0,15,color,'#092832');
      ctx.fillStyle=color;ctx.fillRect(-3,-3,6,6);
      if(n || el.clientWidth>590) {
        const title=n?s.title.toUpperCase():s.code;
        ctx.font='bold 12px Menlo, monospace';ctx.textAlign='center';
        const w=ctx.measureText(title).width+14;
        ctx.fillStyle='rgba(2,20,26,.86)';ctx.fillRect(-w/2,-51,w,21);
        ctx.fillStyle=color;ctx.fillText(title,0,-36);
      }
    }
    ctx.restore();
  }
  function radar() {
    const c=dial,x=150,y=150;
    c.clearRect(0,0,300,300);
    c.save();
    const g=c.createRadialGradient(x,y,0,x,y,145);
    g.addColorStop(0,'rgba(13,73,71,.94)');g.addColorStop(1,'rgba(2,25,30,.97)');
    c.fillStyle=g; c.beginPath(); c.arc(x,y,141,0,Math.PI*2); c.fill();
    ring(c,x,y,144,'#c7ae7a',3);ring(c,x,y,137,'#506c67',3);
    for(let i=0;i<60;i++) {
      const a=i/30*Math.PI,r=i%5?130:122;
      c.beginPath();c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);
      c.lineTo(x+Math.cos(a)*135,y+Math.sin(a)*135);c.strokeStyle='#89b9a2';c.lineWidth=i%5?1:2;c.stroke();
    }
    for(const r of [40,80,120]) ring(c,x,y,r,'#63978894',1.6);
    c.beginPath();c.moveTo(x,29);c.lineTo(x,271);c.moveTo(29,y);c.lineTo(271,y);c.strokeStyle='#689a8c94';c.stroke();
    if(!motion.matches) {
      const a=t*1.52;
      for(let j=0;j<20;j++) {
        c.beginPath();c.moveTo(x,y);c.arc(x,y,119,a-j*.05-.05,a-j*.05);
        c.fillStyle='rgba(96,239,178,'+(20-j)*.011+')';c.fill();
      }
    }
    for(const w of waves) ring(c,x,y,Math.min(120,w.r*.15),'#cefff0',2);
    for(const s of sites) {
      const d=dist(s,sub), a=Math.atan2(s.y-sub.y,s.x-sub.x);
      if(!marked(s) && s!==bearing)continue;
      const r=Math.min(116,d*.15);
      const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;
      if(!marked(s)) {
        c.beginPath();c.arc(x,y,113,a-.14,a+.14);c.strokeStyle='#ffcf70';c.lineWidth=6;c.stroke();
      } else if(has(s)) ring(c,u,v,3,'#63b2a1',2);
      else diamond(c,u,v,7,'#fce5a2',s===bearing?'#f7b348':'#fff4d5');
    }
    c.translate(x,y);c.rotate(sub.angle);
    c.fillStyle='#d9fff0';c.beginPath();c.moveTo(11,0);c.lineTo(-7,-7);c.lineTo(-3,0);c.lineTo(-7,7);c.fill();
    c.restore();
  }
  function draw() {
    const w=el.clientWidth,h=el.clientHeight;
    if(!w||!h) return;
    const ratio=Math.min(1.7,devicePixelRatio||1);
    const width=Math.round(w*ratio),height=Math.round(h*ratio);
    if(el.width!==width||el.height!==height){el.width=width;el.height=height;}
    view.w=Math.min(1380,Math.max(700,Math.min(1060,w*1.28),h?610*w/h:1040));
    view.h=Math.min(995,view.w*h/w);
    view.w=view.h*w/h;
    view.x=clamp(sub.x-view.w*.44,0,2440-view.w);
    view.y=clamp(sub.y-view.h*.45+78,0,1020-view.h);
    const k=clamp(view.w/w,.95,1.8),anim=motion.matches?0:t;
    ctx.setTransform(width/view.w,0,0,height/view.h,-view.x*width/view.w,-view.y*height/view.h);
    if (window.MaydaySea) MaydaySea(ctx,view,anim,false);
    else {ctx.fillStyle='#145867';ctx.fillRect(0,0,2440,1020);}
    if (window.MaydayAirframe) MaydayAirframe(ctx,anim);
    if (window.MaydayRelay && view.x+view.w>1930) MaydayRelay(ctx,anim,state.found.includes('relay'));
    if (window.MaydaySea) MaydaySea(ctx,view,anim,true);
    for(const wv of waves) {
      const a=1-wv.r/800;
      ring(ctx,wv.x,wv.y,wv.r,'rgba(176,255,229,'+a+')',2.8);
      ring(ctx,wv.x,wv.y,Math.max(1,wv.r-18),'rgba(180,255,240,'+a*.55+')',1.4);
    }
    if(target) {
      ctx.save();ctx.setLineDash([6,10]);ctx.beginPath();ctx.moveTo(sub.x,sub.y);
      ctx.lineTo(target.x,target.y);ctx.strokeStyle='#ffdc8fa6';ctx.lineWidth=1.6*k;ctx.stroke();ctx.restore();
      ring(ctx,target.x,target.y,12*k,'#ffdea4',1.6*k);
    }
    if (window.MaydayCraft) MaydayCraft(ctx,sub,anim);
    else {ctx.fillStyle='#ffbb48';ctx.beginPath();ctx.ellipse(sub.x,sub.y,51,27,0,0,7);ctx.fill();}
    for (const s of sites) if(marked(s))crosshair(s,k);
    if(scan) {
      ctx.beginPath();ctx.arc(scan.x,scan.y,33*k,-Math.PI/2,Math.PI*2*sub.scanning-Math.PI/2);
      ctx.strokeStyle='#b9ffdf';ctx.lineWidth=5*k;ctx.stroke();
    }
    if(bearing && (!marked(bearing) || bearing.x<view.x+26 || bearing.x>view.x+view.w-26 ||
      bearing.y<view.y+30 || bearing.y>view.y+view.h-28)) {
      const a=Math.atan2(bearing.y-sub.y,bearing.x-sub.x);
      ctx.save();ctx.translate(sub.x,sub.y);ctx.rotate(a);
      ctx.translate(95,0);ctx.scale(k,k);ctx.beginPath();ctx.moveTo(-4,-7);ctx.lineTo(5,0);ctx.lineTo(-4,7);
      ctx.lineWidth=3.2;ctx.strokeStyle='#ffdd83';ctx.stroke();ctx.restore();
    }
    radar();
  }
  function reset() {
    stop();waves.length=0;sub.x=280;sub.y=438;sub.face=1;sub.angle=.36;
    cooldown=0;messageEnd=0;remember();closest=null;bearing=sites[0];updatePanel();draw();
  }
  function chart(canvas,choose) {
    const c=canvas.getContext('2d');
    const v={x:170,y:222,w:2100,h:700};
    c.save();
    c.setTransform(canvas.width/v.w,0,0,canvas.height/v.h,-v.x*canvas.width/v.w,-v.y*canvas.height/v.h);
    MaydaySea(c,v,0,false);
    MaydayAirframe(c,0);
    MaydayRelay(c,0,state.found.includes('relay'));
    MaydaySea(c,v,0,true);
    c.fillStyle='#061d244d';c.fillRect(v.x,v.y,v.w,v.h);
    for (const s of sites) {
      if(!marked(s))continue;
      const top=s.y<650 ? 304:838;
      const color=has(s)?'#93ffcf':'#ffce74';
      c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x,top);c.strokeStyle=color;c.lineWidth=5;c.stroke();
      diamond(c,s.x,s.y,22,color,'#0a3135');
      c.fillStyle='#052129';c.fillRect(s.x-58,top-39,116,78);
      c.fillStyle=color;c.textAlign='center';c.font='bold 54px Menlo, monospace';c.fillText(s.code,s.x,top+18);
    }
    if(!state.closed){
      c.fillStyle='#fff9ce';c.strokeStyle='#104446';c.lineWidth=8;
      const px=clamp(sub.x,v.x+30,v.x+v.w-30),py=clamp(sub.y,v.y+30,v.y+v.h-30);
      c.beginPath();c.arc(px,py,22,0,2*Math.PI);c.fill();c.stroke();
      ring(c,px,py,38,'#fff9ce',5);
    }
    c.restore();
    canvas.onclick=e=>{
      const b=canvas.getBoundingClientRect();
      const x=v.x+(e.clientX-b.left)*v.w/b.width;
      const site=sites.filter(marked).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
      if(site && Math.abs(site.x-x)<155)choose(site.id);
    };
  }
  return {step,stop,draw,reset,remember,course,ping,message,updatePanel,chart};
};
