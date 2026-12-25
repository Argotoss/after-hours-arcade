(() => {
  'use strict';
  const {sin,cos,min,max,abs,PI:pi}=Math, tau=2*pi;
  const ink='#142640', cream='#fff6db';
  function disk(c,x,y,r,color,outline=0,edge=ink) {
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
    if(outline){c.strokeStyle=edge;c.lineWidth=outline;c.stroke();}
  }
  function line(c,x,y,x2,y2,width,color) {
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function arc(c,r,a,b,width,color) {
    c.beginPath();c.arc(0,0,r,a,b);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function path(c,points,color,w=0,stroke=ink) {
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fillStyle=color;c.fill();
    if(w){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  }
  function caption(c,text,x,y,size,color=cream,stroke=0) {
    c.font='900 '+size+'px "Arial Black", "Trebuchet MS", sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    if(stroke){c.lineWidth=stroke;c.strokeStyle=ink;c.strokeText(text,x,y);}
    c.fillStyle=color;c.fillText(text,x,y);
  }
  function burst(c,x,y,r,spikes,color,outline=0,inner=.7) {
    const points=[];
    for(let i=0;i<spikes*2;i++){
      const radius=i%2?r*inner:r;
      points.push([x+sin(pi*i/spikes)*radius,y-cos(pi*i/spikes)*radius]);
    }
    path(c,points,color,outline);
  }
  function pocket(c,g,k) {
    const a=g.gate(k), remaining=g.items.filter(p=>p.k===k).length;
    const color=g.colors[k],lit=remaining && cos(g.angle-a)>.936;
    c.save();c.rotate(a);
    const mid=pi/2;
    if(lit){
      const glow=c.createRadialGradient(0,0,133,0,0,227);
      glow.addColorStop(0,'rgba(255,255,255,0)');glow.addColorStop(1,color+'70');
      c.beginPath();c.moveTo(0,0);c.arc(0,0,223,mid-.36,mid+.36);c.closePath();c.fillStyle=glow;c.fill();
    }
    if(!remaining)c.globalAlpha=.58;
    arc(c,229,mid-.34,mid+.34,37,ink);
    arc(c,230,mid-.34,mid+.34,29,color);
    arc(c,236,mid-.34,mid+.34,9,'#12254238');
    arc(c,220,mid-.34,mid+.34,3.8,'#fffada99');
    c.setLineDash([5,6]);
    arc(c,234,mid-.345,mid+.345,1.8,ink);
    c.setLineDash([]);
    for(const side of [-1,1]) {
      c.save();c.rotate(side*.348);
      disk(c,0,230,6,ink);disk(c,0,229,3.3,cream);
      if(remaining)path(c,[[-7,202],[7,202],[0,211]],lit?cream:color,2);
      c.restore();
    }
    c.translate(0,232);c.rotate(-a);
    disk(c,0,2,23,ink);disk(c,0,0,21,remaining?color:'#456878',3.3);
    if(!remaining) {
      line(c,-9,0,-2,7,5,cream);line(c,-2,7,10,-8,5,cream);
    }else if(k===0) {
      c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-3,9,-14,3,-13,-5);
      c.bezierCurveTo(-12,-13,-4,-14,0,-8);c.bezierCurveTo(6,-15,14,-12,13,-4);
      c.bezierCurveTo(12,3,7,7,0,12);c.fillStyle=cream;c.fill();c.strokeStyle=ink;c.lineWidth=2.6;c.stroke();
    }else if(k===1)burst(c,0,0,15,5,ink,0,.49);
    else path(c,[[0,-14],[12,0],[0,14],[-12,0]],ink);
    c.restore();
  }
  function slat(c,[x,y,l,a]) {
    c.save();c.translate(x,y);c.rotate(a);
    line(c,-l,3,l,3,25,'#091830aa');
    line(c,-l,0,l,0,23,ink);
    line(c,-l,0,l,0,17,'#839dac');
    line(c,-l,-2,l,-2,12,'#ffdea2');
    for(let i=-l+13;i<l-9;i+=14)line(c,i-3,4,i+3,-6,5,'#c57550');
    for(const i of [-l,l]){disk(c,i,0,5,ink);disk(c,i,-.5,2.7,cream);}
    c.restore();
  }
  function pointer(c,g) {
    c.save();c.rotate(g.angle);
    const b=g.mode==='ready'?sin(g.t*3)*3:0;
    disk(c,0,0,35,'#0e304d',2.5,'#436581');
    arc(c,30,0,tau,2.2,'#29526e');
    c.translate(0,b);
    path(c,[[-7,-18],[7,-18],[7,2],[18,2],[0,22],[-18,2],[-7,2]],'#ffda5e',3.7);
    line(c,-3,-14,-3,-4,2.6,'#fff4c2');
    c.translate(0,-b);
    // A matching pointer on the retaining ring stays visible behind a pile of shirts.
    path(c,[[0,249],[-18,273],[-11,283],[11,283],[18,273]],'#ffce48',4);
    path(c,[[0,257],[-7,268],[7,268]],ink);
    c.restore();
  }
  function guide(c,g) {
    if(g.level!==0||g.mode!=='ready')return;
    c.save();
    c.setLineDash([4,8]);c.lineDashOffset=-g.t*28;
    line(c,0,116,0,183,3.4,'#fff7ddbc');
    c.setLineDash([]);
    const dy=sin(g.t*4)*3;
    path(c,[[-9,178+dy],[0,183+dy],[9,178+dy],[0,194+dy]],cream,2.2);
    c.restore();
  }
  function laundry(c,g) {
    for(const p of g.items) {
      const idle=g.mode==='ready'?sin(g.t*2.7+p.x)*3:0;
      c.save();c.translate(p.x,p.y+idle);
      c.save();c.scale(1,.75);disk(c,1,7,24,'#09163166');c.restore();
      LaundryArt.shirt(c,0,0,27,p.a+idle*.023,p.k,g.t);
      if(p.soap>0){
        c.globalAlpha=.72+.16*sin(g.t*9);
        LaundryArt.bubble(c,0,0,35,g.t);
      }
      c.restore();
    }
    for(const p of g.receipts) {
      const f=p.age/.37, scale=1-f*f;
      c.save();c.globalAlpha=1-f;
      LaundryArt.shirt(c,p.x-44*f*sin(p.a0),p.y+44*f*cos(p.a0),27*scale,p.a+f*3,p.k,g.t);
      c.restore();
    }
    for(const s of g.socks) {
      if(s.flash>0)burst(c,s.x,s.y,39,9,'#fff9a6',3);
      LaundryArt.sock(c,s.x,s.y+sin(g.t*3)*2.5,26,s.a+s.flash*10,g.t);
    }
    for(const b of g.suds){
      if(b.wait>.35)continue;
      LaundryArt.bubble(c,b.x,b.y+sin(g.t*2)*4,19*(1-b.wait/.36),g.t);
    }
  }
  function effects(c,g) {
    if(g.wash>0){
      c.save();c.globalAlpha=g.wash/.38;
      arc(c,38+(.38-g.wash)*480,0,tau,5,'#c6fff7');
      c.restore();
    }
    for(const p of g.particles) {
      const f=p.age/p.life,r=p.r*(1-f*.65);
      c.save();c.translate(p.x,p.y);c.rotate(p.a+f*4);
      c.globalAlpha=min(1,(1-f)*2.2);
      if(p.kind==='star')burst(c,0,0,r*1.65,4,p.color,1,.42);
      else if(p.kind==='ring')arc(c,r*1.43,0,tau,1.6,p.color);
      else {
        c.scale(.75,1.32);disk(c,0,0,r,p.color,1,'#159fb7');
        disk(c,-.2*r,-.32*r,.32*r,cream);
      }
      c.restore();
    }
    for(const p of g.texts) {
      c.save();c.globalAlpha=min(1,(.84-p.age)*3.2);
      const size=23+sin(min(1,p.age*4)*pi)*6;
      caption(c,p.text,p.x,p.y-53*p.age,size,p.color,5.5);
      c.restore();
    }
  }
  function badge(c,g) {
    const won=g.mode==='won', paused=g.mode==='paused';
    const f=paused?1:min(1,max(0,(g.celebration-.22)/.24));
    if(f<=0)return;
    c.save();c.globalAlpha=f;
    disk(c,0,0,246,'#091c35a1');
    const scale=.75+f*.25+sin(f*pi)*.17;c.scale(scale,scale);
    c.rotate(-.048);
    const color=paused?'#47e5cf':'#ffce48';
    burst(c,0,-67,66,14,color,4,.85);
    disk(c,0,-67,47,ink);
    disk(c,0,-68,42,color,2,cream);
    if(paused){
      line(c,-10,-82,-10,-54,11,ink);line(c,10,-82,10,-54,11,ink);
    }else burst(c,0,-69,31,5,cream,4,.5);
    c.beginPath();c.roundRect(-169,-14,338,69,18);c.fillStyle=cream;c.fill();c.lineWidth=5;c.strokeStyle=ink;c.stroke();
    caption(c,paused?'PAUSED':won?'ALL CLEAN!':'LOAD CLEAR!',0,23,38,ink);
    caption(c,paused?'Tap to resume':won?'★  '+g.score+' POINTS  ★':'+'+g.bonus+' TIME BONUS',0,89,24,'#ffda67',5);
    if(!paused)caption(c,won?'Tap to replay':'Tap for next load',0,126,17,cream,4);
    c.restore();
  }
  function draw(c,g) {
    c.setTransform(2,0,0,2,620,620);c.clearRect(-310,-310,620,620);
    c.save();c.lineJoin='round';c.lineCap='round';
    c.translate(sin(g.t*121)*g.shake,cos(g.t*162)*g.shake);
    WasherArt.draw(c,g.t,g.angle,g.speed);
    for(let i=0;i<3;i++)pocket(c,g,i);
    guide(c,g);
    pointer(c,g);
    for(const sl of g.load.slats)slat(c,sl);
    laundry(c,g);
    effects(c,g);
    if(g.mode==='clear'||g.mode==='won'||g.mode==='paused')badge(c,g);
    c.restore();
  }
  window.WashDisplay={draw};
})();
