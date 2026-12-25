'use strict';

// The third voice gives us a tape with its leader intact. The interpolator
// below drives the drawing, the time ruler and its accessible description.
// Only the unaltered track is a record. The dropout is a local reconstruction.
const FarLeader=(()=>{
  const beats=[[-36,'1'],[-31,'0'],[-26,'0'],[0,'0'],[4,'1'],[8,'0']];
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=v=>{const x=clamp(v);return x*x*(3-2*x);};
  const clock=t=>(t<0?'−':t>0?'+':'')+(Math.abs(t)/10).toFixed(1)+' s';
  function at(t,muted) {
    const delay=muted?0:52;
    const motor=clamp((t-11-delay)/16);
    const distance=Math.max(0,t-16-delay);
    const water=distance*.64+distance**1.24*.74;
    const arriving=ease((t+18)/65);
    const boarded=!muted&&t>=47;
    const open=muted?t<=11:t<=59;
    const pulse=beats.find(([start,b])=>(start<0||!muted)&&t>=start&&t-start<(b==='1'?4:2));
    const facts=t< -36?'A family is running down the path. The ferry is at the pier.':
      t< -20?'The ferryman rings the departure bell. The family is out of sight of the wheelhouse.':
      t<0?'The girl at the end of the pier can see them. The ferryman cannot.':
      t<11?muted?'The bell rings out. The landing wire stays silent.':'The girl strikes the landing wire. Short, long, short.':
      muted?'The ferry leaves the pier. The family reaches the water too late.':
      t<47?'The engine falls quiet and the gangplank stays down. The family runs toward it.':
      t<=59?'The last passenger gets aboard. The girl on the pier slips the rope loose.':
      'Only now does the engine start. The family is aboard. The girl stays on the pier.';
    return {t,muted,motor,water,arriving,boarded,open,pulse,facts};
  }
  function paint(canvas,p,call,mark){
    const c=canvas.getContext('2d');
    const ink='#07141f',shadow='#142b36',faint='#335662',foam='#8cbfb7',mint='#b3eed3',yellow='#ffd58d',brick='#c46141';
    function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
    function path(d,color,width=0){
      const shape=new Path2D(d);
      if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke(shape);}
      else{c.fillStyle=color;c.fill(shape);}
    }
    function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
    function light(x,y,r,color){
      circle(x,y,r*3.1,color+'17');circle(x,y,r*1.72,color+'29');circle(x,y,r,color);
    }
    function person(x,y,s,coat,stride=0){
      c.save();c.translate(x,y);c.scale(s,s);
      path('M-3 -16 L'+(-3-stride)+' 0 M3 -16 L'+(3+stride)+' 0',ink,3.8);
      path('M-5 -29 L5 -29 L9 -10 L-8 -10 Z',coat);
      path('M-5 -30 L5 -30 L6 -27 L-5 -28 Z',yellow);
      circle(0,-35,5,'#edd3a0');
      path('M-6 -33Q-7 -44 3 -41L7 -36H-1L-2 -31Z',ink);
      c.restore();
    }
    c.setTransform(1.6,0,0,1.6,0,0);
    const sky=c.createLinearGradient(0,0,0,140);
    sky.addColorStop(0,'#0b1c2a');sky.addColorStop(1,'#57787a');
    rect(0,0,600,200,sky);
    for(let i=0;i<82;i++)circle((i*41.11)%600,5+((i*37.42)%68),i%13?.61:1.04,'#bce3d790');
    circle(475,42,18,'#d7e9c2');circle(467,36,17,'#162a36');
    path('M0 40L30 53L118 29L185 68L226 45L258 54L302 30L325 60L347 52L394 92L452 67L496 80L559 37L600 62V138H0Z','#213e4d');
    path('M0 68L59 43L105 77L166 90L203 78L272 106L342 88L385 107L445 88L490 96L556 60L600 79V142H0Z','#142e3d');
    for(let i=0;i<50;i++){
      const x=i*13.4,w=5+(i*3%8),y=100+Math.cos(i*.38)*7;
      rect(x,y,w,28,shadow);
      if(i%4)rect(x+3,y+4,2,2,i%5?'#b17f54':'#f9cd7d');
    }
    rect(0,122,600,78,'#1c3e4b');
    for(let i=0;i<160;i++){
      const y=123+(i*37%78),x=((i*19.21+p.t*.18)%605)-5;
      rect(x,y,3+i%17,i%3?.7:1.4,i%5?faint:'#7eaea764');
    }
    path('M0 72Q64 79 120 108L153 119V146L96 161L0 170Z',ink);
    path('M0 76Q61 81 123 113L163 119L148 127Q70 98 0 90Z','#82948c');
    for(let i=0;i<7;i++){
      const x=70+i*21;
      rect(x,127,7,44,ink);rect(x,127,1.7,37,faint);
      rect(x-3,175,10,1,foam);
    }
    rect(59,119,145,12,ink);rect(56,117,148,3,'#acaa85');
    rect(175,76,3,44,ink);
    path('M164 81H190L175 69Z',ink);
    const lampOn=!p.muted && p.t>=0 && p.t<60;
    light(176.5,85,p.pulse&&p.t>=0?5.5:lampOn?3.9:2,lampOn?yellow:foam);
    // Slipway, bollard and mooring line. It drops slack after the last boarding.
    rect(185,110,5,9,ink);rect(182,108,11,4,ink);
    const x=207+p.water;
    if(p.open)path('M187 111Q198 117 221 123',yellow,1.6);
    else path('M187 111Q196 116 192 137L195 148',yellow,1.2);
    c.save();c.translate(x,0);
    path('M0 122L193 122L171 146H20Z',ink);
    rect(4,123,185,3,brick);
    rect(13,114,153,9,shadow);
    rect(51,80,88,34,'#c4c6a9');rect(45,76,100,6,ink);
    rect(59,88,71,16,shadow);
    for(let i=0;i<4;i++){
      const xx=62+17*i;
      rect(xx,91,call[i]==='1'?13:5,10,call[i]==='1'?yellow:mint);
      rect(xx+4,156,3,9,'#b19b6970');
    }
    rect(92,62,20,14,ink);rect(93,64,18,4,brick);
    rect(71,44,2,33,ink);rect(66,50,12,2,ink);
    light(72,43,p.pulse&&p.t<0?5:2.4,yellow);
    if(p.motor>0)for(let i=0;i<8;i++){
      const d=(i*8+p.t)%64;
      circle(103-d*.68,59-d*.48,2+d*.12,'#bac9bf38');
      rect(-3-i*4,144+(i%3)*3,5+p.motor*i*2,1.6,'#a4dfd1a0');
    }
    rect(126,55,31,24,'#c6c7ad');rect(123,53,37,4,ink);
    rect(130,59,23,11,'#172d33');circle(143,64,4,yellow);rect(130,64,7,4,foam);
    if(p.open)path('M-11 116L40 114L41 118L-12 121Z','#c6bd90');
    else path('M6 80L11 79L16 116H11Z','#968866');
    if(p.boarded){person(36,114,.9,mint);person(21,114,.64,brick);}
    c.restore();
    if(!p.boarded){
      const u=p.arriving;
      const xx=17+u*(p.muted?139:209),dy=Math.max(0,1-xx/140);
      const step=Math.sin(p.t*.67)*(u>=1?0:4);
      person(xx,117-33*dy,.94,mint,step);
      person(xx-16,116-36*dy,.64,brick,-step);
    }
    person(169,118,.77,'#f1a74f');
    path('M171 99L181 '+(p.pulse&&p.t>=0?91:101),yellow,2.1);
    // An amber notch identifies the lamp tap that led us back to this frame.
    rect(169,134,mark==='1'?14:5,3,yellow);
    for(let i=0;i<200;i+=3)rect(0,i,600,.7,'#020a1426');
    rect(0,180,600,20,'#08151eef');c.font='bold 12px Menlo,monospace';c.textBaseline='middle';
    c.fillStyle=p.muted?yellow:mint;c.fillText(p.muted?'B   /   KNOCKS MUTED':'A   /   ORIGINAL',12,190);
    c.textAlign='right';c.fillText(clock(p.t),586,190);c.textAlign='left';
  }

  function mount(root,{call,mark,saved,onChange,onSolved,onTone}){
    let t=Number.isInteger(saved?.t)&&saved.t>=-40&&saved.t<=80?saved.t:0;
    let muted=saved?.muted===true;
    let seen=Number.isInteger(saved?.seen)&&saved.seen>=0&&saved.seen<=3?saved.seen:0;
    let hint=Number.isInteger(saved?.hint)&&saved.hint>=0&&saved.hint<=3?saved.hint:0;
    let done=false;
    const button=(act,label)=>'<button type="button" class="act" data-fl="'+act+'">'+label+'</button>';
    root.innerHTML='<div class="fl-bench">'+
      '<p class="prose">The visitor kept just three knocks. Sable kept the seconds on either side. Wind past the signal, then compare the same instant without it.</p>'+
      '<div class="fl-film"><canvas width="960" height="320" role="img"></canvas></div>'+
      '<div class="fl-head"><span>−4 s</span><output></output><span>+8 s</span></div>'+
      '<div class="fl-rail"><input type="range" min="-40" max="80" step="1" aria-label="Ferry tape position">'+
      beats.map(([start,b])=>'<i style="left:'+((40+start)*100/120)+'%;width:'+(b==='1'?3.2:1.55)+'%"></i>').join('')+'</div>'+
      '<div class="fl-steps">'+button('before','−3 s · Bell')+button('knock','0 · Knocks')+button('after','+6 s · Pier')+'</div>'+
      '<div class="fl-toggle">'+button('a','A · Recorded')+button('b','B · Mute knocks')+'</div>'+
      '<p class="fl-facts" role="status"></p><div class="fl-compare"></div>'+
      '<div class="compose-label"><h3 class="section-label">What did the knocks ask for?</h3>'+button('hint','Hint')+'</div>'+
      '<div class="fl-test">'+button('depart','Leave now')+button('wait','Wait for us')+button('turn','Come back')+'</div>'+
      '<div class="fl-tip" role="status"></div></div>';
    const get=sel=>root.querySelector(sel);
    const deck=get('.fl-bench'),canvas=get('canvas'),range=get('input');
    const control=id=>get('[data-fl="'+id+'"]');
    function record(){onChange({t,muted,seen,hint});}
    function draw(update=true){
      const p=at(t,muted);
      if(t>=47)seen|=muted?2:1;
      paint(canvas,p,call,mark);
      canvas.setAttribute('aria-label',p.facts);
      get('output').textContent=clock(t);
      range.value=String(t);range.setAttribute('aria-valuetext',clock(t)+' · '+p.facts);
      control('a').setAttribute('aria-pressed',String(!muted));
      control('b').setAttribute('aria-pressed',String(muted));
      get('.fl-rail').classList.toggle('fl-skip',muted);
      get('.fl-facts').textContent=p.facts;
      get('.fl-compare').textContent=(seen&1?'✓ A · family aboard':'○ A · check the pier')+'    /    '+(seen&2?'✓ B · left behind':'○ B · check the pier');
      get('.fl-tip').textContent=['','Check the pier after the bell in both versions.','Jump to +6 seconds. Switch between A and B. Who gets aboard?','Wait for us. The knocks keep the ferry at the pier until the last family is safe.'][hint];
      if(update)record();
    }
    function move(next){
      const old=at(t,muted).pulse;
      t=next;const p=at(t,muted);
      if(p.pulse&&old!==p.pulse)onTone(p.pulse[1]);
      draw();
    }
    function act(e){
      const b=e.target.closest('[data-fl]');
      if(done||!b)return;
      const id=b.dataset.fl;
      if(['before','knock','after'].includes(id)){move({before:-30,knock:0,after:60}[id]);return;}
      if(id==='a'||id==='b'){muted=id==='b';draw();return;}
      if(id==='hint'){hint=(hint+1)%4;draw();return;}
      if(id==='wait'){
        done=true;onChange({t,muted,seen,hint,solved:true});onSolved();return;
      }
      get('.fl-tip').textContent=id==='depart'?'Without the knocks, the boat goes sooner. Check the family at +6 seconds.':
        'Watch the hull at +6 seconds. In the original it never left the pier.';
    }
    range.oninput=()=>move(Number(range.value));
    deck.addEventListener('click',act);draw(false);
    return ()=>{done=true;range.oninput=null;deck.removeEventListener('click',act);deck.remove();};
  }
  return {mount};
})();
