(() => {
  'use strict';
  const TAU = Math.PI*2;
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portrait = matchMedia('(max-aspect-ratio:4/5)');
  const canvas = document.querySelector('canvas'), c = canvas.getContext('2d');
  const board = document.createElement('canvas');
  let scale = 1, vertical = false, artLevel = -1;
  let fx = [], labels = [], sinks = [], burst = [], ms = 0;
  let striking = null;
  function fit() {
    vertical = portrait.matches;
    const w=vertical?600:1000, h=vertical?1000:600;
    const desired = canvas.getBoundingClientRect().width*(window.devicePixelRatio || 1)/w;
    scale = clamp(Math.ceil(desired*4)/4,1,2);
    canvas.width=w*scale;
    canvas.height=h*scale;
    board.width=1000*scale;
    board.height=600*scale;
    artLevel=-1;
  }
  function point(e) {
    const rect=canvas.getBoundingClientRect();
    const u=(e.clientX-rect.left)/rect.width, v=(e.clientY-rect.top)/rect.height;
    return vertical ? {x:(1-v)*1000,y:u*600} : {x:u*1000,y:v*600};
  }
  function path(points) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
  }
  function disk(x,y,r,fill,stroke,width=1) {
    c.beginPath(); c.arc(x,y,r,0,TAU);
    if (fill) {c.fillStyle=fill;c.fill();}
    if (stroke) {c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function glow(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function shine(x,y,r,col,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle);
    c.beginPath();c.moveTo(0,-r);
    for(let i=0;i<4;i++){ c.quadraticCurveTo(r*.1,-r*.1,r,0);c.rotate(Math.PI/2); }
    c.fillStyle=col;c.fill(); c.restore();
  }
  function line(points,color,width=1,dash=[]) {
    c.save(); c.lineCap=c.lineJoin='round';c.lineWidth=width;c.strokeStyle=color;
    c.setLineDash(dash);c.beginPath();
    for (const p of points) c.lineTo(p.x,p.y);
    c.stroke(); c.restore();
  }
  function orb(b,ghost=false,shrink=1) {
    c.save(); c.translate(b.x,b.y); c.scale(shrink,shrink);
    if (vertical) c.rotate(Math.PI/2);
    if (ghost) {
      glow(0,0,36,'#63dcff99');
      disk(0,0,16,'#70ecff41','#b6faff',2);
      disk(-1,0,12,null,'#ddffff77',1);
      shine(-4,-5,5,'#e1ffff');
      c.restore();return;
    }
    const hot=!!b.id;
    disk(2,5,16.3,'#050f1b56');disk(2,3,16,'#050f1b75');
    if(hot) glow(0,0,30,'#ffb7476b');
    const g=c.createRadialGradient(-5,-7,.6,0,0,16.5);
    const colors=hot?['#ffdf84','#ffb440','#ff7731','#d44525','#8d2c22']:['#fffefa','#fffdf3','#f7f0db','#ccc9be','#888f98'];
    [0,.28,.66,.89,1].forEach((t,i)=>g.addColorStop(t,colors[i]));
    disk(0,0,16,g,hot?'#ffcd72b0':'#faf2dca0',.85);
    c.save();c.rotate(b.angle || 0);
    if(hot){
      shine(0,.8,11,'#cc472290');
      shine(0,0,10.5,'#fff6c1');
      disk(0,0,2.1,'#fffce9');
    }else{
      disk(6,5,2.15,'#c74735');
      disk(-9,-7,1.3,'#e7624c');
    }
    c.restore();
    c.beginPath();c.ellipse(-5,-9,5.1,2.4,-.4,0,TAU);c.fillStyle='#ffffff91';c.fill();
    c.beginPath();c.arc(0,0,13,.4,1.46);c.lineWidth=1.2;c.strokeStyle='#ffffff4f';c.stroke();
    c.restore();
  }
  function comet(b,moving) {
    if (moving && b.trail.length>1) {
      const n=b.trail.length;
      for(let i=1;i<n;i++){
        c.save();c.globalAlpha=.42*i/n;
        line([b.trail[i-1],b.trail[i]],b.id?'#ffb34e':'#ffefcc',1+11*i/n);
        c.restore();
      }
    } else if (b.id && !reduced) {
      const pulse=Math.sin(ms*.002+b.id*5);
      shine(b.x+14,b.y-14,3.8+pulse*1.6,'#ffeeb9',.22);
      disk(b.x+18,b.y-8,1,'#fff8d2c9');
    }
    orb(b);
  }
  function echoPath(g) {
    if(!g.previous.length || !g.echo) return;
    const start=g.running?g.tick:0;
    c.save();
    c.globalAlpha=g.running ? .43 : .7;
    line(g.previous.slice(start),'#95efffc7',2,[5,9]);
    if(!g.running) {
      let travel=0;
      for(let i=1;i<g.previous.length;i++){
        const a=g.previous[i-1], b=g.previous[i];
        travel+=Math.hypot(b.x-a.x,b.y-a.y);
        if(travel<134) continue;
        travel=0;
        c.save();c.translate(b.x,b.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x));
        path([[-6,-4],[2,0],[-6,4]]);
        c.strokeStyle='#a8f4ff';c.lineWidth=2;c.stroke();c.restore();
      }
    }
    if(g.running && start>0){
      const tail=g.previous.slice(Math.max(start-12,0),start+1);
      for(let i=1;i<tail.length;i++) {
        c.globalAlpha=.46*i/tail.length;
        line([tail[i-1],tail[i]],'#6ee7fd',2+i);
      }
    }
    c.restore();
    if(!g.running && !reduced) {
      const pulse=(ms%1800)/1800;
      c.save();c.globalAlpha=(1-pulse)*.55;
      disk(g.echo.x,g.echo.y,18+pulse*12,null,'#a4f6ff',1.8);
      c.restore();
    }
    orb(g.echo,true);
  }
  function guide(g,active) {
    const p=g.guide();
    c.save();
    c.globalAlpha=active?1:.83;
    const col=p.pocket?'#ff926b':'#fff8d9';
    line(p.points,'#0c213334',4);
    line(p.points,col,2.8,[1.3,10]);
    for (const a of p.points.slice(1,-1)) disk(a.x,a.y,5,col,'#182a3fad',1.8);
    if(p.hit){
      disk(p.end.x,p.end.y,15.9,'#fff9e414','#fff8e4cd',1.7);
      if(p.object) {
        line(p.object.points,'#ffd37b',2.4,[4,7]);
        for(const a of p.object.points.slice(1,-1)) disk(a.x,a.y,4,'#ffd37b');
        if(p.object.pocket) {
          const [x,y]=p.object.pocket;
          disk(x,y,29,null,'#ffca73',2.1);
          disk(x,y,24,null,'#ffca7344',1.2);
          glow(x,y,32,'#ffad4555');
          shine(x,y,8,'#ffda88');
        } else {
          const e=p.object.end;
          disk(e.x,e.y,3.7,'#ffda8b');
        }
      }
    } else if(p.pocket) {
      const [x,y]=p.pocket;
      disk(x,y,28,null,'#ff8164',2.3);
    } else if(active) disk(p.end.x,p.end.y,5,col);
    c.restore();
  }
  function cueStick(b,angle,pull) {
    c.save(); c.translate(b.x,b.y); c.rotate(angle); c.translate(-23-pull,0);
    path([[0,-3],[-320,-6],[-320,13],[0,9]]); c.fillStyle='#010d1b40';c.fill();
    path([[0,-4],[-355,-8],[-355,8],[0,4]]);
    c.closePath();
    const g=c.createLinearGradient(0,-6,0,7);
    g.addColorStop(0,'#805736');g.addColorStop(.24,'#f1cb88');g.addColorStop(.45,'#ffedb9');
    g.addColorStop(.67,'#d9aa67');g.addColorStop(1,'#623d26');
    c.fillStyle=g;c.fill();c.strokeStyle='#412a1f';c.lineWidth=1.2;c.stroke();c.clip();
    for(const [x,w,color] of [[-355,132,'#252537'],[-238,6,'#fabe65'],[-229,4,'#9b4838'],[-222,4,'#331e29'],[-217,2,'#fee3a2'],[-16,12,'#fff8d9'],[-4,4,'#62bacc']]){
      c.fillStyle=color;c.fillRect(x,-8,w,16);
    }
    for(const sign of [-1,1]){
      path([[-217,8*sign],[-138,5*sign],[-217,2*sign]]);
      c.fillStyle='#583030';c.fill();
    }
    c.fillStyle='#ffffff40';c.fillRect(-355,-3,355,1.6);
    c.restore();
  }
  function aimRing(g) {
    c.save();c.translate(g.cue.x,g.cue.y);c.rotate(g.angle+Math.PI*.20);
    c.lineWidth=3.3;c.lineCap='round';
    c.beginPath();c.arc(0,0,23,0,TAU*.8);c.strokeStyle='#0c243591';c.stroke();
    c.beginPath();c.arc(0,0,23,0,TAU*.8*g.power);c.strokeStyle=g.power>.92?'#ff8853':'#ffda80';c.stroke();
    c.restore();
  }
  function pullGuide(g,drag) {
    if(!drag?.end || drag.length<12) return;
    const {start,end}=drag;
    if(Math.hypot(start.x-g.cue.x,start.y-g.cue.y)<42) return;
    c.save();
    c.globalAlpha=.72;
    line([start,end],'#101c2f99',4);
    line([start,end],'#ffebc1',1.7);
    disk(start.x,start.y,6,'#1b243580','#ffedd3',2);
    disk(end.x,end.y,9,'#ffb26444','#ffcf81',2);
    disk(end.x,end.y,2.7,'#ffdd9c');
    c.restore();
  }
  function impact(name,b,power) {
    const pocket=name==='pocket', scratch=name==='scratch';
    if(name==='cue') {
      striking={x:b.x,y:b.y,a:Math.atan2(b.vy,b.vx),time:ms};
      return;
    }
    if(!['rail','ghost','hit','pocket','scratch'].includes(name))return;
    const color=name==='ghost'?'#9ff6ff':scratch?'#fff5dc':pocket?'#ffcf70':'#fff0c3';
    if(pocket || scratch) {
      sinks.push({...b,start:ms});
      const tag=scratch?'Scratch':(b.kind?b.kind+'  ':'')+'+'+b.points;
      labels.push({x:b.x,y:b.y,text:tag,extra:b.extra,color:b.kind==='GHOST'?'#aaf4ff':color,start:ms});
    }
    if(reduced)return;
    const count=pocket?24:Math.round((name==='ghost'?12:7)*power);
    if(power>.27 || pocket)fx.push({x:b.x,y:b.y,r:pocket?46:17+power*9,color,start:ms,duration:pocket?460:180});
    for(let i=0;i<count;i++) {
      const a=TAU*Math.random(), speed=(pocket?85:55)*(.28+.72*Math.random());
      burst.push({x:b.x,y:b.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
        size:(pocket?6:3)*(.5+Math.random()*.6),color,start:ms,duration:pocket?400+Math.random()*240:220});
    }
  }
  function effects() {
    sinks=sinks.filter(s=>ms-s.start<170);
    for(const s of sinks) {
      const t=(ms-s.start)/170;
      orb({...s,x:s.x+(s.toX-s.x)*t,y:s.y+(s.toY-s.y)*t},false,1-t);
    }
    c.save();
    fx=fx.filter(f=>ms-f.start<f.duration);
    for(const f of fx) {
      const t=(ms-f.start)/f.duration;
      c.globalAlpha=.8*(1-t);
      disk(f.x,f.y,4+Math.sqrt(t)*f.r,null,f.color,2.2*(1-t)+.3);
    }
    burst=burst.filter(f=>ms-f.start<f.duration);
    for(const f of burst) {
      const t=(ms-f.start)/f.duration, k=t*(2-t);
      c.globalAlpha=1-t;
      shine(f.x+f.vx*k,f.y+f.vy*k,f.size*(1-t*.7),f.color,t*.6);
    }
    c.restore();
    labels=labels.filter(l=>ms-l.start<1250);
    for(const l of labels){
      const t=(ms-l.start)/1250;
      const x=clamp(vertical?l.y:l.x,110,vertical?490:890);
      const y=clamp(vertical?1000-l.x:l.y,130,vertical?875:480);
      c.save();c.setTransform(scale,0,0,scale,0,0);
      c.translate(x,y-(reduced?0:36*t));
      c.globalAlpha=Math.min(1,(1-t)*4);
      c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
      c.strokeStyle='#101b2c';c.lineWidth=6;c.fillStyle=l.color;
      c.font='900 22px system-ui';c.strokeText(l.text,0,0);c.fillText(l.text,0,0);
      if(l.extra){
        c.font='800 16px system-ui';c.fillStyle='#fff4d8';
        c.strokeText('+1 SHOT',0,24);c.fillText('+1 SHOT',0,24);
      }
      c.restore();
    }
  }
  function draw(g,aiming,now,drag) {
    ms=now;
    if(artLevel!==g.level) {
      const ctx=board.getContext('2d');
      ctx.setTransform(scale,0,0,scale,0,0);
      ctx.clearRect(0,0,1000,600);
      ctx.save();
      window.paintTable(ctx,g.level);
      ctx.restore();
      artLevel=g.level;
    }
    if(vertical) c.setTransform(0,-scale,scale,0,0,1000*scale);
    else c.setTransform(scale,0,0,scale,0,0);
    c.clearRect(0,0,1000,600);
    c.drawImage(board,0,0,1000,600);
    if(!g.result) echoPath(g);
    if(!g.running && !g.result){
      guide(g,aiming);
      cueStick(g.cue,g.angle,aiming?g.power*81:6);
    }else if(striking && ms-striking.time<125 && !reduced) {
      c.save(); c.globalAlpha=1-(ms-striking.time)/125;
      cueStick(striking,striking.a,(ms-striking.time)*.13); c.restore();
    }
    for(const b of g.balls)if(!b.out)comet(b,g.running);
    if(aiming && !g.running && !g.result) {
      aimRing(g);
      pullGuide(g,drag);
    }
    effects();
  }
  function clear(){
    fx=[];labels=[];sinks=[];burst=[];striking=null;
  }
  fit();
  window.BackspinView={fit,point,draw,impact,clear};
})();
