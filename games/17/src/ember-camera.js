"use strict";

const EmberCamera = (() => {
  const cameras = new WeakMap();
  const tau = Math.PI * 2;
  const clamp01 = n => Math.max(0, Math.min(1, n));
  const degrees = value => (value > .049 ? '+' : '') + (Math.abs(value) < .05 ? '0.0' : value.toFixed(1)) + '°';
  const pad = n => String(n).padStart(2, '0');

  // Everything in the scene is measured in a 500-unit-high film gate. Keep
  // enough picture beyond all four edges to turn the negative through 112°.
  function tools(c) {
    function rect(x,y,w,h,ink) {
      c.fillStyle=ink;
      c.fillRect(x,y,w,h);
    }
    function oval(x,y,w,h,ink) {
      c.beginPath();
      c.ellipse(x,y,w,h,0,0,tau);
      c.fillStyle=ink;
      c.fill();
    }
    function path(points,ink,width=0) {
      c.beginPath();
      for (const [x,y] of points) c.lineTo(x,y);
      if (width) {
        c.lineWidth=width;
        c.strokeStyle=ink;
        c.stroke();
      } else {
        c.closePath();
        c.fillStyle=ink;
        c.fill();
      }
    }
    function wash(y1,y2,...stops) {
      const g=c.createLinearGradient(0,y1,0,y2);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
      return g;
    }
    function glow(x,y,r,ink) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,ink);
      g.addColorStop(1,ink.slice(0,7)+'00');
      rect(x-r,y-r,2*r,2*r,g);
    }
    return {rect,oval,path,wash,glow};
  }

  // Draw the time-independent artwork once for both lenses. A fixed seed keeps
  // each light and water ripple in place when scrubbing backwards or resizing.
  function paintBay(canvas,w,radius) {
    const c=canvas.getContext('2d',{alpha:false});
    const {rect,oval,path,wash,glow}=tools(c);
    let seed=711;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const r=radius;
    const scale=canvas.width/(2*r);
    c.setTransform(scale,0,0,scale,canvas.width/2,canvas.height/2);
    c.lineJoin='round';
    c.lineCap='round';
    rect(-r,-r,r*2,r,'#071323');
    rect(-r,-400,2*r,420,wash(-400,20,'#071323','#112641','#254766','#786075','#e39970'));
    glow(.08*w,-10,250,'#ffb87963');
    for(let i=0;i<r*1.35;i++){
      const x=(random()*2-1)*r,y=-random()*r;
      oval(x,y,.4+random()*.8,.7,random()>.82?'#fffbdaca':'#bde6ff59');
    }
    const moon=-.29*w;
    glow(moon,-137,95,'#a4d5ff3e');
    glow(moon,-137,36,'#fbedbd58');
    oval(moon,-137,15,15,'#fff3cd');
    for(let i=0;i<42;i++){
      const x=(random()*2-1)*r,y=-random()*170-40;
      const s=42+random()*190;
      path([[x-s,y],[x-s*.32,y-1],[x,y-6*random()],[x+s*.74,y-2],[x+s,y],[x,y+2]],i%2?'#fcb58b1f':'#101d3825');
    }

    // Successive cuts of distant coastal rock, with a warmer haze at sea level.
    for(let k=0;k<3;k++){
      const points=[[-r,8]];
      for(let x=-r;x<=r+5;x+=4) {
        const height=26+13*Math.cos(x*.019+k*3)+9*Math.sin(x*.044)+4*Math.cos(x*.1+k);
        points.push([x,Math.min(0,-height*(1.55-.47*k)-random()*4+3*k)]);
      }
      points.push([r+5,8]);
      path(points,['#68576b','#3e455d','#1b3044'][k]);
    }
    rect(-r,0,r*2,r,wash(0,Math.min(r,520),'#376272','#104454','#0a2b3b','#071d31','#071424'));
    rect(-r,0,r*2,62,wash(0,62,'#f0ae855e','#e48e6500'));
    for(let i=0;i<r*7;i++){
      const x=(random()*2-1)*r,y=random()**1.65*r;
      const len=(3+random()*23)*(.33+Math.min(y/130,2));
      rect(x,y,len,.35+random()*(.65+y/340),['#08253752','#76bac527','#8cc8cc1a','#020f2333'][i%4]);
    }
    function reflection(x,y,depth,width,ink,count) {
      for(let j=0;j<count;j++){
        const d=random(),size=width*(.32+d);
        const a=x+(random()-.5)*size;
        c.globalAlpha=(1-d*.84)*(.24+.76*random());
        rect(a,y+d*depth,1+random()*size*.57,.5+random()*1.5,ink);
      }
      c.globalAlpha=1;
    }
    reflection(moon,0,300,59,'#fcf3c58c',180);
    for(let i=0;i<r/2;i++) {
      const x=(random()*2-1)*r;
      const y=2-random()*(8+9*Math.abs(Math.sin(x*.015)));
      rect(x,y,3+random()*6,4-y,'#12273a');
      rect(x+1,y+2,1.6,1.3,random()>.24?'#ffd18d':'#78e6ec');
      if(i%6===0){
        glow(x,y,9,'#ff963973');
        reflection(x,4,random()*47,6,'#ffb569',11);
      }
    }

    // Headland and the split-shell roof of the hilltop observatory.
    const hill=.31*w;
    c.save();
    c.translate(hill,0);
    const cliff=[[-167,24],[-149,14],[-123,12],[-103,1],[-74,-6],[-53,-35],[-26,-50],
      [19,-48],[54,-33],[81,-28],[111,-7],[180,0],[214,15],[112,23],[36,19],[-52,28]];
    path(cliff,'#0e2131');
    path([[-159,20],[-113,9],[-78,-3],[-56,-32],[-22,-47],[7,-44],[-32,-32],[-61,-9],[-58,2]],'#244050');
    path([[-94,13],[-47,-11],[-29,-28],[3,-39],[-8,-17],[-53,9]],'#192f3e');
    path([[-173,25],[-46,29],[30,20],[88,23]],'#6c9a9c',1);
    for(let i=0;i<40;i++){
      const x=random()*123-66,y=-39+Math.abs(x)*.68+random()*19;
      path([[x-4,y],[x,y-7-random()*9],[x+5,y]],'#112632');
    }
    rect(-29,-66,57,20,'#14283b');
    rect(-27,-65,22,17,'#936d59');
    rect(-30,-67,60,3,'#ecb072');
    c.beginPath();
    c.arc(0,-68,26,Math.PI,tau);
    c.fillStyle=wash(-94,-68,'#fee0a1','#b18868','#66495a');
    c.fill();
    path([[-7,-94],[-1,-94],[-6,-87],[-10,-68],[-17,-68],[-13,-86]],'#233347');
    path([[1,-94],[9,-88],[15,-76],[16,-68]],'#ffe0a6',1.25);
    for(let i=-23;i<28;i+=9)rect(i,-61,4,6,i<0?'#ffe297':'#db9565');
    rect(31,-86,1.5,41,'#152637');
    glow(32,-86,9,'#ff542b99');
    oval(32,-86,1.7,1.7,'#ff8960');
    for(let i=0;i<26;i++){
      const x=-124+5*i,y=12-i*1.6+Math.sin(i*.48)*3;
      oval(x,y,1,1,'#ffbe70');
    }
    c.restore();
    reflection(hill,25,118,36,'#061a2bbb',150);
    reflection(hill-15,25,78,10,'#ffc579bb',40);

    function lantern(x,y,s) {
      glow(x,y,s*4,'#ff792f72');
      rect(x-s*.56,y-s*1.3,s*1.12,s*2.6,'#713930');
      oval(x,y,s,s*1.24,'#ff8938');
      oval(x,y,s*.7,s*1.15,'#ffd265');
      oval(x,y,s*.33,s,'#fff5b4');
    }
    function garland(x,y,end,ey,sag,n,size) {
      const points=[];
      for(let i=0;i<=n;i++){
        const t=i/n;
        points.push([x+(end-x)*t,y+(ey-y)*t+4*sag*t*(1-t)]);
      }
      path(points,'#101d2b',1.3);
      points.forEach(([a,b],i)=>{
        if(i>0&&i<n)lantern(a,b+size,size*(i%3===0?1.18:.82));
      });
    }

    // The pier recedes to a vanishing point beyond the left third of the bay.
    let prev;
    for(let i=0;i<11;i++){
      const d=Math.pow(1.33,i),x=-.16*w-30*d,y=41+11*d;
      const s=.68+d*.13;
      if(prev){
        const [px,py,ps]=prev;
        path([[px,py],[x,y],[x,y+11*s],[px,py+11*ps]],'#0a1b29');
        path([[px,py],[x,y]],'#de904c',2*s);
        garland(px,py-63*ps,x,y-63*s,11*s,5,2.4*s);
      }
      rect(x-2*s,y-65*s,4*s,92*s,'#081827');
      rect(x-2*s,y-63*s,1.2*s,63*s,'#895546');
      lantern(x,y-65*s,4*s);
      reflection(x,y+21*s,79*s,17*s,'#ffab47',52);
      prev=[x,y,s];
    }

    // Festival barge, lacquered hull, railings, two tiers of lit eaves.
    const bx=w*.163,by=111;
    reflection(bx-25,by+10,100,124,'#041626',200);
    for(let i=-3;i<=3;i++)reflection(bx+i*23,by+14,105+random()*52,18,'#ffaf4b',68);
    c.save();
    c.translate(bx,by);
    path([[-111,-10],[-76,-8],[82,-8],[110,-19],[90,8],[66,15],[-85,15],[-104,4]],'#081523');
    path([[-105,0],[-78,6],[78,6],[99,-2]],'#ac4d32',3);
    path([[-108,-9],[-79,-6],[77,-6],[108,-17]],'#ffc56b',2);
    rect(-48,-53,94,44,'#542c2a');
    for(let i=-43;i<43;i+=11){
      rect(i,-49,7,28,wash(-49,-21,'#fa8239','#ffda7c','#da5b29'));
      rect(i,-37,7,2,'#9b462e');
    }
    rect(-23,-70,46,16,'#a04626');
    for(let i=-19;i<20;i+=8)rect(i,-69,5,12,'#ffc256');
    for(const [a,y] of [[60,-53],[35,-72]]){
      path([[-a,y-8],[-a*.67,y-5],[-a*.32,y-11],[0,y-18],[a*.36,y-10],[a*.7,y-5],[a,y-8],[a*.8,y],[-a*.8,y]],'#102131');
      path([[-a,y-8],[-a*.76,y-2],[a*.76,y-2],[a,y-8]],'#fa9942',2);
      for(let i=-4;i<=4;i++)lantern(i*a*.21,y+2,2);
    }
    for(let x=-76;x<=76;x+=8)rect(x,-19,2,13,'#b3683d');
    rect(-77,-19,155,2,'#f4b062');
    for(const dir of [-1,1]){
      rect(82*dir,-59,2,50,'#171e2a');
      garland(0,-95,82*dir,-56,17,8,2.8);
      lantern(82*dir,-59,4);
    }
    lantern(0,-95,4);
    glow(0,-39,78,'#ff8b301f');
    c.restore();
    for(let i=0;i<56;i++){
      const x=(random()*2-1)*r,y=32+random()*280;
      if(Math.abs(x-bx)<106&&Math.abs(y-by)<45)continue;
      lantern(x,y,1+y*.009);
      reflection(x,y+4,10+y*.1,5,'#ffab44',12);
    }
  }

  // The wheel is a fixed landmark. Its cars turn slowly about the hub, which
  // stays level with the gold cornice on the opposite headland.
  function ferris(c,w,t){
    const {path,oval,rect,glow}=tools(c);
    c.save();
    c.translate(-w*.16-25,-18);
    c.scale(.83,1);
    glow(0,0,85,'#ee804f49');
    path([[-35,73],[0,0],[35,73]],'#101e32',8);
    path([[-35,73],[0,0],[35,73]],'#fbaa64',1.8);
    rect(-48,72,97,5,'#0e2032');
    rect(-47,71,94,1.5,'#fff0ae');
    for(let i=0;i<2;i++){
      c.beginPath();c.arc(0,0,52+i*5,0,tau);
      c.strokeStyle=i?'#ffd090':'#a65a50';c.lineWidth=i?1.8:3;c.stroke();
    }
    for(let i=0;i<18;i++){
      const a=i/18*tau+t*.028,dx=Math.cos(a),dy=Math.sin(a);
      const px=dx*57,py=dy*57;
      path([[0,0],[px,py]],i%2?'#ffcd8ca3':'#ff967196',1.3);
      path([[px,py],[px,py+5]],'#ffd087',1.4);
      rect(px-4,py+4,8,6,'#482337');
      rect(px-3.5,py+4,7,3.8,i%3?'#ffc068':'#8de1e0');
      oval(dx*52,dy*52,1.4,1.4,'#ffe9b6');
      rect(px*.8,84+Math.abs(py)*.88+1.6*Math.sin(a+t*3),8,1.5,'#ffb45c91');
    }
    oval(0,0,7,7,'#e5794b');oval(0,0,4,4,'#fff9c1');c.restore();
  }

  // A paper fan on the spare hood stays fixed to the frame, unlike the bay.
  function fan(c,w){
    const {path,oval}=tools(c);
    c.save();c.translate(-w*.5+14,171);c.rotate(.41);
    c.scale(.86,.86);
    const rib=(i,d)=>[Math.cos(-1.85+i*.16)*d,Math.sin(-1.85+i*.16)*d];
    for(let i=0;i<12;i++){
      const fill=i%2?'#e7aa68':'#ffdc9b';
      path([[0,0],rib(i,125),rib(i+1,125)],fill);
      path([rib(i,116),rib(i+1,116),rib(i+1,125),rib(i,125)],i%2?'#b44536':'#e66644');
      path([[0,0],rib(i,125)],'#794533',1.7);
    }
    for(let i=0;i<27;i++){
      const at=1.5+i%9*1.03,dist=100-Math.floor(i/9)*15;
      path([rib(at-.3,dist),rib(at,dist+3),rib(at+.1,dist-2),rib(at+.27,dist+1)],i%3?'#794535':'#175c69',1.75);
    }
    oval(0,0,7,7,'#623d32');oval(0,0,3,3,'#ffca73');c.restore();
  }

  const pulseTimes=[22,22.7,124];
  function exposure(c,w,t) {
    const {rect,oval,path,glow}=tools(c);
    ferris(c,w,t);
    // Two white synchronisation pulses at 00:22, one at 02:04.
    for(const at of pulseTimes){
      const light=clamp01(1-Math.abs(t-at)/.32);
      if(!light)continue;
      c.globalAlpha=light;
      glow(.09*w,-8,260,'#efffffbc');
      path([[-.17*w,-8],[.35*w,-8]],'#ffffff',1.6);
      oval(.09*w,-8,9,9,'#ffffff');
      c.globalAlpha=1;
    }

    // Copper shells expand, leave luminous trails and fall under gravity.
    // These are pure functions of capture time, including their reflections.
    function shell(x,y,age,duration,radius) {
      const f=age/duration;
      if(f<0||f>=1)return;
      const progress=1-Math.exp(-4.6*f);
      c.save();
      c.globalAlpha=Math.min(1,(1-f)*1.75);
      glow(x,y,radius*1.45,'#ff722f68');
      glow(x,y,Math.max(3,55-160*f),'#fff4ccee');
      for(let i=0;i<78;i++){
        const a=i*2.39996,reach=radius*(.63+.37*Math.sin(i*21.7)**2);
        const dx=reach*Math.cos(a),dy=reach*Math.sin(a);
        const point=p=>[x+dx*(1-Math.exp(-4.6*p))+10*p*p,y+dy*(1-Math.exp(-4.6*p))+radius*.74*p*p];
        const tail=Math.max(0,f-.08-.11*Math.sin(i*7.4)**2);
        const end=point(f);
        path([point(tail),point((tail+f)/2),end],i%4?'#ff8d426e':'#ffce808e',1.3);
        oval(...end,1.25,1.25,i%3?'#ffe790':'#ffad6e');
      }
      for(let i=0;i<65;i++){
        const depth=i*2.4;
        rect(x+Math.sin(i*56.1)*(6+progress*radius*.44),12+depth,3+i%11,.9,'#ffc06c9e');
      }
      c.restore();
    }
    shell(-.125*w,-108,t-48,8,92);
    shell(.105*w,-123,t-49.3,6.7,63);
    shell(.14*w,-108,t-97,10,102);
    shell(.285*w,-158,t-98.8,8.2,62);
    shell(-.113*w,-144,t-99.8,7.2,83);

    // Airborne paper lanterns and moving gold highlights over the tide.
    for(let i=0;i<24;i++){
      const y=55-((i*37+t*(1+i%4*.25))%296);
      const x=w*(.46*Math.sin(i*68)+.01*Math.sin(i+t*.24));
      const s=1+i%5*.53;
      c.globalAlpha=clamp01((55-y)/24)*clamp01((y+241)/42);
      glow(x,y,5*s,'#ff863e80');
      oval(x,y,s,1.22*s,'#ffa54e');
      oval(x,y+.34*s,.62*s,.81*s,'#fff4a8');
    }
    c.globalAlpha=1;
    for(let i=0;i<95;i++){
      const y=132+i*1.5+Math.sin(i+t*2)*2.5;
      const x=.163*w+Math.sin(i*31.7)*72+5*Math.sin(i*7+t);
      rect(x,y,3+3*Math.sin(t+i),1,'#ffd363a8');
    }
  }

  function render(s) {
    const {canvas,plate,ctx:c,w,radius:r,t,bank,pod,feed,sensor,fraction}=s;
    if(!w)return;
    const cut=Math.round(fraction*canvas.width);
    const scale=canvas.height/500;
    const source=sensor?'pod':feed;
    function lens(x,width,angle,wide=false) {
      if(width<=0)return;
      c.save();
      c.beginPath();
      c.rect(x,0,width,canvas.height);
      c.clip();
      const zoom=scale*(wide ? .85 : 1);
      c.translate(canvas.width/2,canvas.height/2);
      c.scale(zoom,zoom);
      c.rotate(-angle*Math.PI/180);
      c.translate(w*.08*(.5-t/150),0);
      c.drawImage(plate,-r,-r,2*r,2*r);
      exposure(c,w,t);
      c.restore();
      if(wide){
        c.save();c.beginPath();c.rect(x,0,width,canvas.height);c.clip();
        c.translate(canvas.width/2,canvas.height/2);c.scale(scale,scale);fan(c,w);c.restore();
      }
    }
    if(source==='pod'&&pod===0) {
      lens(0,canvas.width,bank);
    } else {
      if(source==='black'){
        c.fillStyle='#05070b';
        c.fillRect(0,0,cut,canvas.height);
      }else lens(0,cut,bank+(source==='pod'?pod:0),source==='wide');
      lens(cut,canvas.width-cut,bank);
    }
    if(source!=='black'){
      c.fillStyle='#ff8d3c0c';
      c.fillRect(0,0,cut,canvas.height);
    }
  }

  function resize(s) {
    const {clientWidth:width,clientHeight:height}=s.frame;
    if(!width||!height)return;
    const dpi=Math.min(2,window.devicePixelRatio||1,2000/width);
    const cw=Math.round(width*dpi),ch=Math.round(height*dpi);
    if(s.width===width&&s.canvas.width===cw&&s.canvas.height===ch)return;
    s.width=width;
    s.canvas.width=cw;
    s.canvas.height=ch;
    s.w=500*cw/ch;
    s.radius=Math.ceil(Math.hypot(s.w,500)*.6+.045*s.w);
    s.plate.width=s.plate.height=Math.min(2460,Math.ceil(s.radius*2*ch/500));
    paintBay(s.plate,s.w,s.radius);
    update(s);
  }

  function update(s) {
    const {fraction,feed,sensor,frame,t,bank,pod}=s;
    const name=sensor?'Pod sensor':feed==='black'?'Feed black':feed==='wide'?'Wide feed':'Pod feed';
    const tenths=Math.floor(t*10);
    const time=pad(Math.floor(tenths/600))+':'+pad(Math.floor(tenths/10)%60)+'.'+tenths%10;
    const label=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
    label(s.angle,!sensor&&feed==='black'?'':degrees(bank+(sensor||feed==='pod'?pod:0)));
    label(s.bankAngle,degrees(bank));
    label(s.clock,time);
    const cue=pulseTimes.some(at=>Math.abs(t-at)<.32)?'White sync flash':
      (t>=48&&t<56)||(t>=97&&t<107)?'Copper fireworks':'Lanterns on the bay';
    const picture=!sensor&&feed==='black'?'Left feed black. ':'';
    const description=picture+cue+' in the airframe recording.'+(!sensor&&feed==='wide'?' A folded wish fan appears at the left edge.':'');
    if(s.description!==description){
      s.description=description;
      s.canvas.setAttribute('aria-label',description);
    }
    // Keep playback free of layout reads. Only a wipe, resize or source change
    // affects the available caption space or the accessible slider value.
    if(s.lastCut!==fraction||s.lastWidth!==s.width||s.lastName!==name){
      s.lastCut=fraction;
      s.lastWidth=s.width;
      s.lastName=name;
      label(s.source,name);
      label(s.toggle,sensor?(feed==='black'?'Return to black feed':'Return to wide feed'):'Inspect pod');
      s.toggle.hidden=feed==='pod';
      frame.style.setProperty('--ec-cut',fraction*100+'%');
      const left=s.width*fraction,right=s.width-left;
      s.left.hidden=left<122;
      s.right.hidden=right<114;
      s.angle.hidden=left<187;
      s.bankAngle.hidden=right<177;
      const share=Math.round(fraction*100);
      s.slider.setAttribute('aria-valuenow',share);
      s.slider.setAttribute('aria-valuetext',share+'% '+name+', '+(100-share)+'% airframe reference');
    }
    render(s);
  }

  function mount(root,initialFraction,saveFraction) {
    unmount(root);
    const frame=document.createElement('div');
    frame.className='ec-film';
    frame.innerHTML=`
      <canvas role="img"></canvas>
      <div class="ec-matte" aria-hidden="true"></div>
      <div class="ec-tag ec-source"><span></span><b></b></div>
      <div class="ec-tag ec-reference">Airframe<b></b></div>
      <div class="ec-wipe" tabindex="0" role="slider" aria-label="Wipe between the selected picture on the left and airframe reference on the right" aria-valuemin="0" aria-valuemax="100">
        <div class="ec-rule"></div>
        <div class="ec-grip" aria-hidden="true">
          <svg width="24" height="18" viewBox="0 0 24 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5-4 4 4 4m8-8 4 4-4 4"/></svg>
        </div>
      </div>
      <button type="button" class="ec-inspect" hidden></button>
      <div class="ec-time">Capture <time></time></div>`;
    const find=selector=>frame.querySelector(selector);
    const canvas=find('canvas');
    const s={frame,canvas,ctx:canvas.getContext('2d',{alpha:false}),plate:document.createElement('canvas'),
      left:find('.ec-source'),right:find('.ec-reference'),source:find('.ec-source span'),
      angle:find('.ec-source b'),bankAngle:find('.ec-reference b'),clock:find('time'),
      toggle:find('.ec-inspect'),slider:find('.ec-wipe'),sensor:false,
      fraction:Number.isFinite(initialFraction)?clamp01(initialFraction):.5,t:0,bank:0,pod:0,feed:'pod'};
    cameras.set(root,s);
    root.append(frame);
    let pointer=null;
    const move=value=>{
      value=clamp01(value);
      if(s.fraction===value)return;
      s.fraction=value;
      update(s);
      if(typeof saveFraction==='function')saveFraction(value,pointer===null);
    };
    const scrub=e=>{
      const box=s.slider.getBoundingClientRect();
      if(box.width)move((e.clientX-box.left)/box.width);
    };
    s.slider.addEventListener('pointerdown',e=>{
      if(pointer!==null||e.button!==0)return;
      pointer=e.pointerId;
      s.slider.setPointerCapture(pointer);
      s.slider.focus({preventScroll:true});
      scrub(e);
    });
    s.slider.addEventListener('pointermove',e=>{if(pointer===e.pointerId)scrub(e);});
    s.slider.addEventListener('lostpointercapture',e=>{
      if(pointer!==e.pointerId)return;
      pointer=null;
      if(typeof saveFraction==='function')saveFraction(s.fraction,true);
    });
    s.slider.addEventListener('keydown',e=>{
      const step=e.shiftKey ? .1 : .01;
      const values={ArrowLeft:-step,ArrowDown:-step,ArrowRight:step,ArrowUp:step,PageDown:-.1,PageUp:.1};
      if(e.key==='Home'||e.key==='End'||Object.hasOwn(values,e.key)){
        e.preventDefault();
        e.stopPropagation();
        move(e.key==='Home'?0:e.key==='End'?1:s.fraction+values[e.key]);
      }
    });
    s.toggle.addEventListener('click',()=>{
      s.sensor=!s.sensor;
      // If the left side was wiped away, reveal the selected lens and its label.
      if(s.width*s.fraction<122)move(.5);
      else update(s);
    });
    // Keep gestures in the comparison from seeking the profile behind it.
    for(const type of ['pointerdown','pointermove','pointerup','click'])frame.addEventListener(type,e=>e.stopPropagation());
    s.observer=new ResizeObserver(()=>resize(s));
    s.observer.observe(frame);
    resize(s);
  }

  function draw(root,t,bank,pod,feed) {
    const s=cameras.get(root);
    if(!s)return;
    if(s.t===t&&s.bank===bank&&s.pod===pod&&s.feed===feed)return;
    if(feed!==s.feed)s.sensor=false;
    Object.assign(s,{t,bank,pod,feed});
    update(s);
  }

  function unmount(root) {
    const s=cameras.get(root);
    if(!s)return;
    s.observer.disconnect();
    s.frame.remove();
    s.canvas.width=s.plate.width=0;
    cameras.delete(root);
  }

  // Two independent film gates share a single cached plate in the alternate
  // replay. Each half may use its own capture time after a relay bypass.
  const pairs=new WeakMap();
  function drawPair(canvas,t,first,second,resize=false){
    let s=pairs.get(canvas);
    if(!s||resize){
      const dpi=Math.min(1.5,devicePixelRatio||1);
      const width=Math.round(canvas.clientWidth*dpi),height=Math.round(canvas.clientHeight*dpi);
      if(!width||!height)return;
      if(!s||width!==canvas.width||height!==canvas.height){
        canvas.width=width;canvas.height=height;
        const w=250*width/height,r=Math.ceil(Math.hypot(w,500)*.6+.045*w);
        const plate=document.createElement('canvas');
        plate.width=plate.height=Math.min(1500,Math.ceil(r*2*height/500));
        paintBay(plate,w,r);
        s={w,r,plate,ctx:canvas.getContext('2d',{alpha:false})};
        pairs.set(canvas,s);
      }
    }
    const {ctx:c,w,r,plate}=s,scale=canvas.height/500;
    c.fillStyle='#060b14';c.fillRect(0,0,canvas.width,canvas.height);
    [first,second].forEach(({feed,tilt,at=t},i)=>{
      if(feed==='black'||feed==='leader')return;
      c.save();
      c.beginPath();c.rect(canvas.width*i/2,0,canvas.width/2,canvas.height);c.clip();
      c.translate(canvas.width*(i+.5)/2,canvas.height/2);c.scale(scale,scale);
      c.save();
      if(feed==='wide')c.scale(.85,.85);
      c.rotate(-tilt*Math.PI/180);c.translate(w*.08*(.5-at/150),0);
      c.drawImage(plate,-r,-r,2*r,2*r);exposure(c,w,at);c.restore();
      if(feed==='wide')fan(c,w);
      c.restore();
    });
  }
  // The keeper's film looks up from the ticket booth. The lamps on the wings
  // can be compared to the level sight line painted on the booth window.
  function pierNegative(c,t,bank){
    const {rect,oval,path,wash,glow}=tools(c);
    rect(-450,-250,900,500,wash(-250,250,'#091830','#225072','#685b6b','#e2a56a'));
    for(let i=1;i<=116;i++){
      const x=Math.sin(i*57)*449,y=Math.sin(i*13.9)*210;
      oval(x,y,i%3+1,1.3,'#e1f4ff85');
    }
    for(let i=0;i<15;i++){
      const x=440*Math.sin(i+3),y=230-(i*125+t*(i%3+2))%390;
      glow(x,y,28,'#ff815486');oval(x,y,5,8,'#ffc980');
    }
    for(const at of pulseTimes){
      if(Math.abs(t-at)>=.32)continue;
      c.save();c.globalAlpha=1-Math.abs(t-at)/.32;
      glow(0,0,500,'#fff6dff2');c.restore();
    }
    for(const start of [48,97]){
      const age=t-start;
      if(age<0||age>7)continue;
      const x=start===48?-208:237, r=32+age*26;
      glow(x,-85,192,'#ff844e99');
      for(let i=0;i<32;i++){
        const a=i/32*tau,dx=r*Math.cos(a),dy=r*Math.sin(a);
        path([[x+dx*.6,-85+dy*.6],[x+dx,-85+dy+age*age*2]],i%2?'#ffcd79':'#fff0c8',3);
      }
    }
    c.save();
    c.translate((t-64)*1.6,-14+15*Math.cos(t*.06));
    c.rotate(bank*Math.PI/180);
    const scale=1-.0042*Math.abs(t-74);
    c.scale(scale,scale);
    path([[-201,-3],[-38,-15],[0,-12],[38,-15],[201,-3],[204,5],[33,2],[0,9],[-33,2],[-204,5]],'#071626');
    path([[-82,-37],[-8,-42],[-3,-78],[3,-78],[8,-42],[82,-37],[82,-30],[6,-29],[6,0],[-6,0],[-6,-29],[-82,-30]],'#081625');
    oval(0,0,30,35,'#0c1828');oval(0,6,24,24,'#24324a');
    path([[-22,-11],[-12,-22],[12,-22],[22,-11]],'#fbe5b5',4);
    for(const side of [-1,1]){
      oval(side*76,-2,18,19,'#101932');
      oval(side*76,-2,45,45,'#0b153a29');
      oval(side*76,-2,6,6,'#a9b0ba');
      glow(side*202,1,39,side>0?'#ff664aaa':'#53f5c2c9');
      oval(side*202,1,5,5,side>0?'#ffb895':'#a3ffdb');
    }
    c.restore();
    c.save();c.setLineDash([12,10]);
    path([[-450,-7],[450,-7]],'#d2f1f587',2);c.restore();
    rect(-450,173,900,79,'#12172b');
    rect(-450,171,900,6,'#d68a5d');
    for(let i=-414;i<450;i+=62){
      glow(i,201,23,'#ff823a89');oval(i,201,6,6,'#fff3c2');
    }
    for(let i=0;i<2;i++)rect(i?363:-372,-250,10,430,'#12172ba8');
  }
  const contacts=new WeakMap();
  function contactStrip(canvas,shots){
    let plate=contacts.get(canvas);
    const r=674,w=900;
    if(!plate){
      plate=document.createElement('canvas');
      plate.width=plate.height=670;
      paintBay(plate,w,r);contacts.set(canvas,plate);
    }
    const c=canvas.getContext('2d',{alpha:false});
    c.fillStyle='#050910';c.fillRect(0,0,canvas.width,canvas.height);
    shots.forEach(({at,tilt,feed},i)=>{
      if(feed==='black'||feed==='leader')return;
      c.save();
      c.translate(i*360+180,100);c.scale(.4,.4);
      c.beginPath();c.rect(-450,-250,900,500);c.clip();
      if(i===1)pierNegative(c,at,tilt);
      else{
        c.save();if(feed==='wide')c.scale(.85,.85);
        c.rotate(-tilt*Math.PI/180);c.translate(w*.08*(.5-at/150),0);
        c.drawImage(plate,-r,-r,r*2,r*2);exposure(c,w,at);c.restore();
        if(feed==='wide')fan(c,w);
        if(i===0){
          c.fillStyle='#0a161de8';
          c.beginPath();c.moveTo(-450,174);c.quadraticCurveTo(0,111,450,174);
          c.lineTo(450,250);c.lineTo(-450,250);c.fill();
          for(let j=0;j<3;j++){
            c.beginPath();c.arc(-111+j*111,204,41,0,tau);
            c.strokeStyle='#66ddbc';c.lineWidth=3;c.stroke();
          }
          c.fillStyle='#fff3c391';c.fillRect(-240,0,155,4);c.fillRect(85,0,155,4);
        }
      }
      c.restore();
    });
    c.fillStyle='#121a26';
    for(const x of [360,720])c.fillRect(x-4,0,8,200);
  }
  return {mount,draw,unmount,drawPair,contactStrip};
})();
