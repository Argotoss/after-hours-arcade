window.MaydayRecorder=function(game){
  'use strict';
  const {state:s,icon}=game,$=id=>document.getElementById(id);
  const known=id=>s.found.includes(id);
  const events=[
    [0,'Harbor tower','Cleared for the island. Report the shoal abeam.'],
    [19,'Cockpit','A smell of fuel. Closing the crossflow valve.'],
    [30,'Engine monitor','Common fuel pressure drops to zero. Both shafts wind down.'],
    [43,'Flight deck','Mayday. No thrust. Fishing boats off the left wing.'],
    [52,'Cabin wire','Leave the wheels up. Brace.'],
    [60,'Contact switch','Water contact. LAND frame 7C released.'],
    [63,'Radio bus','Power lost. No further uplink.'],
    [72,'Recorder','End of tape. Water switch still closed.']
  ];
  let playing=false;
  const stamp=t=>{
    const n=16*60+12+Math.round(t);
    return '04:'+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  };
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
  function data(t){
    const lerp=(a,b,k)=>a+(b-a)*clamp(k,0,1);
    const wet=t>=60, rot=lerp(89,0,(t-30)/16);
    return {
      altitude:t<30?lerp(264,202,t/30):lerp(202,0,(t-30)/30),
      speed:wet?lerp(74,0,(t-60)/4):lerp(117,74,(t-30)/30),
      left:clamp(rot+Math.sin(t)*Math.min(rot,2),0,100),
      right:clamp(rot-3+Math.sin(t*.8)*2,0,100),
      pitch:wet?lerp(6,-14,(t-60)/8):t<30?-2:t<55?-7:lerp(-7,6,(t-55)/5),
      bank:wet?lerp(0,19,(t-60)/6):-17*Math.sin(Math.PI*clamp((t-33)/19,0,1)),wet
    };
  }
  function chart(id,compare){
    const c=$(id).getContext('2d'),h=compare?122:128;
    c.save();c.scale(2,2);c.clearRect(0,0,900,h);c.fillStyle='#061d24';c.fillRect(0,0,900,h);
    c.font='15px Menlo, monospace';c.textAlign='left';c.lineWidth=1;
    const line=(x,y,u,v,col)=>{c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();};
    const x0=compare?125:18,span=880-x0;
    for(let i=0;i<=24;i++)line(x0+span*i/24,4,x0+span*i/24,h-6,i%4?'#15353c':'#2b4950');
    for(let y=10;y<h;y+=20)line(x0,y,880,y,'#143139');
    if(compare){
      const offset=420-s.delay;
      const left=Math.min(-90,offset-60),right=Math.max(210,offset+60);
      const at=t=>x0+(t-left)/(right-left)*span;
      const track=(time,y,col,name)=>{
        c.fillStyle=col;c.fillText(name,12,y-11);
        c.beginPath();c.moveTo(x0,y);
        const x=at(time);
        for(const [d,a] of [[-13,0],[-10,19],[-6,0],[-2,0],[0,34],[4,0],[6,0],[10,23],[14,0]])c.lineTo(x+d,y-a);
        c.lineTo(880,y);c.lineWidth=2.6;c.strokeStyle=col;c.stroke();
        c.fillStyle=col;c.textAlign=x>727?'right':'left';c.fillText(stamp(time),x+(x>727?-22:22),y-13);c.textAlign='left';
      };
      line(at(60),0,at(60),122,'#dcd3a4');
      track(60,50,'#83e3c4','RECORDER');track(offset,109,'#ffc471','HARBOR');
    }else{
      const at=t=>x0+t/72*span;
      for(const [field,col,max] of [['altitude','#81dfc3',300],['left','#ffbc72',100]]){
        c.beginPath();
        for(let i=0;i<=288;i++)c.lineTo(at(i/4),99-90*data(i/4)[field]/max);
        c.lineWidth=2.8;c.strokeStyle=col;c.stroke();
      }
      c.fillStyle='#a5bfb9';c.font='14px Menlo, monospace';
      for(let t=0;t<=72;t+=12){c.textAlign=t===72?'right':t===0?'left':'center';c.fillText(stamp(t),at(t),119);}
      for(const [t] of events){c.fillStyle='#c9d5c9';c.fillRect(at(t)-2,97,4,5);}
      if(s.mark!==null){c.fillStyle='#fbba68';c.fillRect(at(s.mark)-5,0,10,9);line(at(s.mark),6,at(s.mark),100,'#fbba68');}
      c.lineWidth=2;line(at(s.time),0,at(s.time),101,'#fffde1');
    }
    c.restore();
  }
  function paint(){
    if(!$('dials'))return;
    const f=data(s.time),c=$('dials').getContext('2d');
    c.save();c.scale(2,2);c.clearRect(0,0,900,212);window.MaydayDials?.(c,f);c.restore();
    $('clock').textContent=stamp(Math.floor(s.time));
    $('time').value=s.time;
    $('metrics').textContent=Math.round(f.altitude)+' m   /   '+Math.round(f.speed)+' kn   /   '+Math.round(f.left)+'% · '+Math.round(f.right)+'%   /   '+(f.wet?'WET':'DRY');
    const event=events.filter(e=>e[0]<=s.time).pop();
    $('quote').innerHTML=`<b>${event[1]}</b> ${event[2]}`;
    for(const b of document.querySelectorAll('[data-seek]'))b.classList.toggle('now',Number(b.dataset.seek)===event[0]);
    chart('trace',false);
  }
  function pause(){playing=false;if($('play')){$('play').innerHTML=icon('play');$('play').setAttribute('aria-label','Play');}}
  function seek(t){pause();s.time=clamp(t,0,72);paint();game.save();}
  function sync(){
    if(!$('lag'))return;
    $('lag').value=-s.delay;
    $('lagRead').textContent=(s.delay>0?'−':s.delay<0?'+':'')+Math.abs(s.delay)/60+' min';
    $('marked').textContent=s.mark===null?'No mark':stamp(s.mark);
    $('lockNote').textContent=s.aligned?'Clocks aligned. The two impact signatures coincide.':'Mark the first wet second. Slide the harbor record until the pulses line up.';
    chart('compare',true);
  }
  function mount(){
    pause();
    const box=known('box'),relay=known('relay');
    $('recorder').innerHTML=`<div class="tapePanel">
      <div class="overline"><span>Flight data &nbsp; / &nbsp; Lark 72 ${box?' · 2×':''}</span><strong id="clock">04:16:12</strong></div>
      ${box?`<canvas id="dials" width="1800" height="424" aria-label="Flight instruments"></canvas>
      <div class="overline legend"><span>Altitude &nbsp; <b>Engine RPM</b></span><span id="metrics"></span></div>
      <canvas id="trace" width="1800" height="256" aria-label="Altitude and engine history. Select to seek."></canvas>
      <div class="transport"><button id="play" aria-label="Play">${icon('play')}</button>
      <input id="time" type="range" min="0" max="72" step="1" aria-label="Flight second">
      <button id="mark" ${s.aligned?'disabled':''}>Mark contact</button></div>
      <div id="quote"></div>`:`<div class="empty">${icon('reel')}<h2>Find the black box</h2><p>The cockpit sent one automatic signal. Recover the orange recorder from the tail cone to replay the last 72 seconds.</p><button class="primary" data-site="box">Head to tail cone ${icon('right')}</button></div>`}
      ${box&&relay?`<div class="overline"><span>Clock comparison</span><b id="marked"></b></div>
      <canvas id="compare" width="1800" height="244" aria-label="Two impact signals on a shared time axis"></canvas>
      <div class="transport"><output id="lagRead"></output>
      <input type="range" id="lag" min="-480" max="480" step="30" aria-label="Harbor time adjustment in seconds" ${s.aligned?'disabled':''}>
      <button id="lock" class="primary">${s.aligned?'Findings':'Lock clocks'}</button></div>
      <p id="lockNote" role="status"></p>`:box?`<button data-site="relay">Recover the buoy receipt to compare clocks ${icon('right')}</button>`:''}
      </div>
      <aside class="paper tapeLog"><div class="overline">Incident 72 &nbsp; / &nbsp; ${box?'Tape index':'Shore log'}</div><h2>${box?'Last minute':'Two witnesses'}</h2>
      ${box?events.map(([t,title])=>`<button data-seek="${t}"><b>${stamp(t)}</b> ${title}</button>`).join(''):
        `<h3>04:17:12 · Trawler</h3><p>“A white belly came over the bow. One long splash, then just the red tail.”</p><h3>04:23:12 · Harbor clerk</h3><p>“The machine printed LAND again. I assumed they had flown another circuit.”</p>`}
      <div class="slip"><small>Harbor ledger &nbsp; / &nbsp; LAND</small><div>04:17:12 <i>01</i></div><div>04:23:12 <i>02</i></div></div>
      <button class="ink" data-action="${s.aligned?'report':'dive'}">${s.aligned?'Open findings':'Return to dive'} ${icon('right')}</button></aside>`;
    if(!box)return;
    $('play').onclick=()=>{
      if(playing){pause();game.save();return;}
      if(s.time>=72)s.time=0;
      playing=true;$('play').innerHTML=icon('pause');$('play').setAttribute('aria-label','Pause');
    };
    $('time').oninput=e=>seek(Number(e.target.value));
    $('trace').onclick=e=>{const b=e.currentTarget.getBoundingClientRect();seek(Math.round(((e.clientX-b.left)/b.width*900-18)/862*72));};
    document.querySelectorAll('[data-seek]').forEach(b=>b.onclick=()=>seek(Number(b.dataset.seek)));
    $('mark').onclick=()=>{seek(Math.floor(s.time));s.mark=s.time;game.sound('click');game.save();sync();$('mark').textContent='Marked '+stamp(s.mark);};
    if(s.mark!==null)$('mark').textContent='Marked '+stamp(s.mark);
    if(relay){
      $('lag').oninput=e=>{s.delay=-Number(e.target.value);game.save();sync();};
      $('lock').onclick=()=>{
        if(s.aligned){game.tab('report');return;}
        if(s.mark!==60){$('lockNote').textContent='Mark the instant the contact switch changes from dry to wet.';return;}
        if(s.delay!==360){$('lockNote').textContent='The pulses are still separated. Shift the later harbor receipt back toward the recorder.';return;}
        s.aligned=true;game.sound('take');game.save();mount();
      };
    }
    paint();sync();
  }
  function step(dt){
    if(!playing)return;
    const old=s.time;s.time=Math.min(72,s.time+dt*2);
    if(old<60&&s.time>=60)game.sound('hit');
    paint();if(s.time>=72){pause();game.save();}
  }
  document.addEventListener('keydown',e=>{
    if(!game.active('recorder')||!$('dials')||e.ctrlKey||e.altKey||e.metaKey)return;
    if(e.key.toLowerCase()==='m'&&!e.repeat){$('mark').click();return;}
    if(e.target.matches('select,input'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();seek(Math.floor(s.time)+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?5:1));
    }else if(e.key===' '&&!e.target.closest('button')){
      e.preventDefault();if(!e.repeat)$('play').click();
    }
  });
  return {mount,step,pause};
};
