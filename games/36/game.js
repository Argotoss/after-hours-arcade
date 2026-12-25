(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const canvas=$('game'), c=canvas.getContext('2d'), modal=$('modal');
  const charts=window.moonCharts, sound=window.tideSound;
  const {paintMoon,paintOcean,disc,star,light}=window.moonArt;
  const {drawGate,tether,mark}=window.reefArt;
  const pi=Math.PI, tau=2*pi;
  const delta=(to,from)=>Math.atan2(Math.sin(to-from),Math.cos(to-from));
  const pad=n=>String(n).padStart(2,'0');
  const saveKey='moonpool.v1';
  let record={best:[],muted:false};
  try {
    const saved=JSON.parse(localStorage.getItem(saveKey));
    if(saved && Array.isArray(saved.best))record=saved;
  } catch(_) {}
  function store(){try{localStorage.setItem(saveKey,JSON.stringify(record));}catch(_){}}
  function scenePoint([rad,deg,extra]) {
    const angle=deg*pi/180;
    return {rad,angle,extra,x:rad*Math.cos(angle),y:rad*Math.sin(angle)};
  }
  let level=0, map, boats, islets, gates, rescued, runs, combo, finished;
  let time=0,last=0,angle=-pi/2,target=angle,radius=0,wave=false,pointer=null;
  let history=[],particles=[],rings=[],timeout=0,winAt=0,shake=0,prevPoint=0;
  const keys=new Set();
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const tip=$('toast');
  function toast(msg,duration=1.5){
    tip.textContent=msg;tip.classList.add('visible');timeout=time+duration;
  }
  function starsFor(i){
    const value=record.best[i];
    return !value?0:value<=charts[i].par?3:value<=charts[i].par+2?2:1;
  }
  function status(){
    $('score').textContent=rescued+' / '+boats.length;
    $('waves').textContent=runs+' '+(runs===1?'wave':'waves')+' · Par '+map.par;
    $('waves').parentElement.title='Rescue every boat in '+map.par+' waves or fewer for three stars.';
    $('sails').innerHTML=boats.map((b,i)=>'<svg viewBox="0 0 24 24" class="'+(i<rescued?'home':'')+'"><path d="M11 2L3 15h8zM14 5v10h7zM2 18h20l-4 4H6z"/></svg>').join('');
  }
  function start(index){
    level=index;map=charts[level];
    boats=map.boats.map(scenePoint);islets=map.islands.map(scenePoint);gates=map.arches.map(scenePoint);
    gates.forEach((g,i)=>g.boat=boats.find(b=>b.extra===i+1));
    combo=runs=rescued=radius=winAt=shake=0;
    wave=finished=false;pointer=null;keys.clear();
    angle=target=boats[0].extra?gates[0].angle:boats[0].angle;
    history=[];particles=[];rings=[];
    $('name').textContent=map.name;
    $('number').textContent='ISLAND '+pad(index+1)+' / '+pad(charts.length);
    $('tip').textContent=index===0?'Hold anywhere on the sea. Drag the moon to steer your wave to each boat.':map.hint;
    tip.classList.remove('visible');status();
    if(modal.open)modal.close();
  }
  function complete(){
    finished=true;wave=false;pointer=null;winAt=time+.93;
    record.best[level]=Math.min(record.best[level]||Infinity,runs);store();
    sound.play('win');
  }
  function showWin(){
    const lastIsland=level===charts.length-1, all=charts.every((_,i)=>record.best[i]);
    $('atlas').hidden=true;$('won').hidden=false;
    const earned=runs<=map.par?3:runs<=map.par+2?2:1;
    $('stars').textContent='★'.repeat(earned)+'☆'.repeat(3-earned);
    $('result').textContent=all&&lastIsland?'ALL SIX ISLANDS SAFE':'ISLAND '+pad(level+1)+' COMPLETE';
    $('message').textContent=all&&lastIsland?'Fleet reunited':earned===3?'Perfect tide':'Safe harbor';
    const totalStars=charts.reduce((sum,_,i)=>sum+starsFor(i),0);
    $('stats').textContent=all&&lastIsland
      ? charts.reduce((sum,item)=>sum+item.boats.length,0)+' boats rescued across six islands. '+totalStars+' of 18 stars earned.'
      : rescued+' boats saved in '+runs+' '+(runs===1?'wave':'waves')+'. Best '+record.best[level]+' · Par '+map.par;
    $('next').textContent=lastIsland?(all?'Play again ↻':'Next uncharted island →'):'Next island →';
    if(!modal.open)modal.showModal();
    $('next').focus({preventScroll:true});
  }
  function showAtlas(){
    if(finished||modal.open)return;
    retire();keys.clear();pointer=null;
    $('won').hidden=true;$('atlas').hidden=false;
    const list=$('routes');list.replaceChildren();
    charts.forEach((item,i)=>{
      const button=document.createElement('button'),earned=starsFor(i);
      button.innerHTML='<small>'+pad(i+1)+'</small><span>'+item.name+'</span><em>'+(earned?'★'.repeat(earned):'· · ·')+'</em>';
      if(i===level)button.setAttribute('aria-current','true');
      button.onclick=()=>{sound.play('click');if(i!==level)start(i);else modal.close();};
      button.setAttribute('aria-label',item.name+', '+earned+' of 3 stars'+(earned?', best '+record.best[i]+' waves':''));
      list.append(button);
    });
    modal.showModal();
  }
  $('next').onclick=()=>{
    const first=charts.findIndex((_,i)=>!record.best[i]);
    start(level===charts.length-1?Math.max(0,first):level+1);
  };
  $('again').onclick=$('restart').onclick=()=>start(level);
  $('charts').onclick=showAtlas;
  $('close').onclick=()=>modal.close();
  modal.addEventListener('cancel',e=>{if(finished)e.preventDefault();});
  modal.addEventListener('close',()=>canvas.focus({preventScroll:true}));
  function soundUI(){
    $('sound').setAttribute('aria-pressed',String(!record.muted));
    $('sound').setAttribute('aria-label',record.muted?'Enable sound':'Mute sound');
  }
  if(record.muted)sound.set(false);
  soundUI();
  $('sound').onclick=()=>{record.muted=!record.muted;sound.set(!record.muted);soundUI();store();};
  function splash(x,y,color,n=18){
    rings.push({x,y,color,birth:time});
    for(let i=0;i<(reduceMotion.matches?4:n);i++){
      const a=i*2.39996,s=26+Math.random()*79;
      particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-18,
        color:i%3===0?'#ffffdc':color,size:2+Math.random()*3,birth:time,life:.45+Math.random()*.42});
    }
  }
  function launch(){
    if(finished||modal.open)return;
    sound.unlock();sound.play('surf');
    history=[{x:0,y:0,r:0}];angle=target;radius=19;prevPoint=0;
    wave=true;combo=0;runs++;status();
    gates.forEach(g=>g.open=false);
    tip.classList.remove('visible');
  }
  function retire(){
    if(!wave)return;
    wave=false;
    gates.forEach(g=>g.open=false);
  }
  function aim(e){
    const rect=canvas.getBoundingClientRect();
    const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
    if(Math.hypot(x,y)>rect.width*.042)target=Math.atan2(y,x);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(pointer!==null||finished||modal.open||e.button!==0)return;
    e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);
    aim(e);launch();
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId===pointer)aim(e);
    else if(e.pointerType==='mouse' && pointer===null && !wave && !finished && !modal.open){
      const rect=canvas.getBoundingClientRect();
      const dist=Math.hypot(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
      if(dist>rect.width*.10)aim(e);
    }
  });
  function lift(e){
    if(pointer!==e.pointerId)return;
    pointer=null;
    if(wave&&radius<36)toast('Keep holding to send the wave farther');
    retire();
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,lift);
  window.addEventListener('keydown',e=>{
    if(modal.open||finished||pointer!==null)return;
    if(e.code==='Space' && e.target.closest('button'))return;
    if(!['ArrowLeft','ArrowRight','KeyA','KeyD','Space'].includes(e.code))return;
    e.preventDefault();keys.add(e.code);
    if(e.code!=='Space' && document.activeElement!==canvas)canvas.focus({preventScroll:true});
    if(e.code==='Space'&&!e.repeat)launch();
  });
  window.addEventListener('keyup',e=>{
    keys.delete(e.code);if(e.code==='Space'&&pointer===null)retire();
  });
  window.addEventListener('blur',()=>{keys.clear();pointer=null;retire();});
  function step(dt){
    if(!finished){
      const turn=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
      target+=turn*dt*2.1;
      const diff=delta(target,angle),cap=dt*(wave?4.6:10);
      angle+=Math.max(-cap,Math.min(cap,diff));
    }
    if(!wave){
      radius=Math.max(0,radius-480*dt);
      while(history.length&&history[history.length-1].r>radius)history.pop();
      return;
    }
    radius+=dt*(level===0?91:82);
    const x=radius*Math.cos(angle),y=radius*Math.sin(angle);
    const distance=p=>Math.hypot(x-p.x,y-p.y);
    const tail=history[history.length-1];
    if(radius-prevPoint>=2 || distance(tail)>4){
      history.push({x,y,r:radius});prevPoint=radius;
    }
    if(islets.some(h=>distance(h)<h.extra+3)){
      splash(x,y,'#ffb48e');shake=reduceMotion.matches?0:.24;sound.play('bump');
      toast('Shallows! Steer around the sand.');retire();return;
    }
    for(const g of gates){
      if(g.open||g.boat.saved)continue;
      if(Math.abs(g.rad-radius)<11&&distance(g)<32){
        g.open=true;splash(g.x,g.y,'#83ffdd',12);sound.play('arch');
        toast('Passage open · Follow the dotted line',1.25);
      }
    }
    for(const b of boats){
      if(b.saved||distance(b)>34)continue;
      if(b.extra&&!gates[b.extra-1].open){
        if(!b.warned||time-b.warned>1.8){
          b.warned=time;toast('Cross the linked coral arch first');splash(b.x,b.y,'#ffacca',8);
        }
        continue;
      }
      b.saved=true;rescued++;combo++;status();
      sound.play('rescue',rescued-1);splash(b.x,b.y,'#ffe5a0',30);
      toast(rescued===boats.length?'All aboard!':combo>1?combo+' boats · One wave!':'Boat rescued!',1.15);
      if(rescued===boats.length){complete();return;}
    }
    if(radius>=302){
      splash(x,y,'#a4f5ff',10);
      if(!combo&&time>timeout)toast('Hold again to send another wave');
      retire();
    }
  }
  function drawWake(){
    if(history.length<2)return;
    c.save();c.lineCap='round';c.lineJoin='round';
    c.beginPath();for(const p of history)c.lineTo(p.x,p.y);
    for(const [w,col] of [[40,'#68e6f03b'],[28,'#79ffff4f'],[14,'#bbfff557'],[4,'#e1fff6a6']]){
      c.lineWidth=w;c.strokeStyle=col;c.stroke();
    }
    const p=history[history.length-1];
    c.translate(p.x,p.y);c.rotate(Math.atan2(p.y,p.x));
    disc(c,0,0,43,light(c,0,0,43,[[0,'#ffffffcd'],[1,'#93ffff00']]));
    for(let i=2;i>=0;i--){
      c.beginPath();c.moveTo(-14-i*10,-32+i*4);c.quadraticCurveTo(16-i*9,0,-14-i*10,32-i*4);
      c.strokeStyle=['#fffde2','#a8fff5','#a8fff56a'][i];c.lineWidth=7-i;c.stroke();
    }
    for(let i=0;i<13;i++){
      const u=(i/13+time*1.35)%1;
      disc(c,-4-u*22,Math.sin(i*17)*(24+u*13),1+(1-u)*2,'#eefffa');
    }
    disc(c,3,0,7,'#fff5b4','#fffef5',3);
    c.restore();
  }
  function paintEffects(){
    rings=rings.filter(p=>time-p.birth<.72);
    particles=particles.filter(p=>time-p.birth<p.life);
    c.save();
    for(const p of rings){
      const age=(time-p.birth)/.72;c.globalAlpha=1-age;
      disc(c,p.x,p.y,14+age*52,null,p.color,3.8*(1-age)+.1);
    }
    for(const p of particles){
      const s=time-p.birth;c.globalAlpha=Math.max(0,1-s/p.life);
      const x=p.x+p.vx*s,y=p.y+p.vy*s+65*s*s;
      if(p.size>3.9)star(c,x,y,p.size*1.45,p.color);else disc(c,x,y,p.size,p.color);
    }
    c.restore();
  }
  function draw(){
    const scale=canvas.width/900;
    c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
    c.clearRect(-450,-450,900,900);
    if(shake>0)c.translate(Math.sin(time*98)*shake*14,Math.cos(time*81)*shake*9);
    const tideTime=reduceMotion.matches?0:time;
    paintOcean(c,angle,tideTime,level);
    c.save();c.rotate(angle);
    c.setLineDash([2,10]);c.lineDashOffset=-time*18;
    c.beginPath();c.moveTo(wave?radius:35,0);c.lineTo(339,0);
    c.strokeStyle='#fff9daac';c.lineWidth=2.7;c.lineCap='round';c.stroke();c.setLineDash([]);
    c.beginPath();c.moveTo(348,-7);c.lineTo(337,0);c.lineTo(348,7);
    c.lineWidth=3.2;c.strokeStyle='#f9edb7';c.stroke();c.restore();
    for(const g of gates)if(!g.boat.saved){tether(c,g,g.boat,time);drawGate(c,g,time,false);}
    islets.forEach((h,i)=>window.paintIslet(c,h.x,h.y,h.extra,level*9+i+1,tideTime));
    drawWake();
    for(const g of gates)if(!g.boat.saved)drawGate(c,g,time,true);
    for(const [i,b] of boats.entries())if(!b.saved){
      const locked=b.extra&&!gates[b.extra-1].open;
      if(!locked)mark(c,b,time,false);
      window.paintSail(c,b.x,b.y,i+level*5,tideTime);
      if(locked)mark(c,b,time,true);
    }
    window.paintBeacon(c,0,0,tideTime);
    paintEffects();paintMoon(c,angle,tideTime,wave);
  }
  function frame(ms){
    const dt=Math.max(0,Math.min(.055,(ms-last)/1000));last=ms;
    if(!modal.open){
      time+=dt;shake=Math.max(0,shake-dt);
      const steps=Math.max(1,Math.ceil(dt*160));
      for(let j=0;j<steps;j++)step(dt/steps);
      if(time>timeout)tip.classList.remove('visible');
      draw();
      if(winAt&&time>=winAt){winAt=0;showWin();}
    }
    requestAnimationFrame(frame);
  }
  function paintSky(){
    const sky=$('sky'),s=sky.getContext('2d'),w=innerWidth,h=innerHeight;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    sky.width=w*ratio;sky.height=h*ratio;s.scale(ratio,ratio);
    let state=39;
    const random=()=>((state=(state*16807)%2147483647)/2147483647);
    for(let i=0;i<w*h/3500;i++){
      const x=random()*w,y=random()*h;
      s.globalAlpha=.16+random()*.62;
      if(i%13===0)star(s,x,y,1.5+random()*2,'#ffe7b9');
      else disc(s,x,y,.3+random()*.83,'#b3daec');
    }
    const size=canvas.getBoundingClientRect().width;
    canvas.height=canvas.width=Math.max(900,Math.min(1800,Math.round(size*ratio)));
    if(modal.open)draw();
  }
  start(0);paintSky();window.addEventListener('resize',paintSky);
  requestAnimationFrame(frame);
})();
