(() => {
  'use strict';
  const chalk = '#fffae4', salmon = '#ff9079', yellow = '#ffda82', tau = Math.PI*2;
  const color = kind => kind ? salmon : chalk;
  function line(c,x,y,u,v,ink,width) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.strokeStyle = ink; c.lineWidth = width; c.lineCap = 'round'; c.stroke();
  }
  function dot(c,x,y,r,ink) {
    c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle = ink; c.fill();
  }
  function circle(c,x,y,r,ink,w) {
    c.beginPath(); c.arc(x,y,r,0,tau); c.strokeStyle = ink; c.lineWidth = w; c.stroke();
  }
  function path(c,data,ink,w) {
    c.strokeStyle = ink; c.lineWidth = w; c.lineJoin = c.lineCap = 'round';
    c.stroke(new Path2D(data));
  }

  // Blueprint details around the moving parts stay fixed on the slate.
  function mounts(c,level) {
    c.save();
    const [sx,sy] = level.start;
    for (const x of [sx-26,sx+26]) {
      line(c,x,0,x,sy-40,'#0e2426',6);
      line(c,x,0,x,sy-40,'#c89452',3);
      line(c,x-1,0,x-1,sy-40,'#ffe294',.8);
    }
    for (const [x,y,r] of level.pegs) {
      circle(c,x,y,r+11,'#e2ecd634',1.65);
      c.save();
      c.setLineDash([2,8]); circle(c,x,y,r+17,'#e2ecd650',1.3);
      c.restore();
      for (let n=0;n<4;n++) {
        const a = n*Math.PI/2, u = Math.cos(a), v = Math.sin(a);
        line(c,x+u*(r+6),y+v*(r+6),x+u*(r+24),y+v*(r+24),'#e2ecd655',1.25);
      }
    }
    for (const [x,y,X,Y] of level.rails) {
      c.save(); c.translate(x,y); c.rotate(Math.atan2(Y-y,X-x));
      const len = Math.hypot(X-x,Y-y);
      for (let i=0; i<2; i++) {
        c.save(); c.translate(i ? len-29 : 29,14); c.scale(i ? -1 : 1,1);
        path(c,'M-6 0 L0 33 L46 0Z','#102928',6);
        path(c,'M-6 0 L0 33 L46 0Z','#936139',4);
        path(c,'M-5 0 L0 31 L45 0','#e6ac64',1.7);
        dot(c,0,30,6,'#102928'); dot(c,0,30,4.4,'#e4ad55');
        line(c,-1.7,28.6,1.7,31.5,'#85532b',1.6); c.restore();
      }
      c.restore();
    }
    c.restore();
  }

  function guide(c,[x,y,X,Y,s],t) {
    c.save();
    const ink = color(s), len = Math.hypot(X-x,Y-y);
    c.translate(x,y); c.rotate(Math.atan2(Y-y,X-x));
    c.globalAlpha = .68;
    c.setLineDash([8,12]); line(c,14,0,len-14,0,ink,4.7); c.setLineDash([]);
    circle(c,0,0,8,ink,2.4); circle(c,len,0,8,ink,2.4);
    const f = t%3;
    if (f < 2.2) {
      c.globalAlpha = (1-f/2.2)*.62;
      circle(c,0,0,9+f*7,ink,2);
    }
    c.restore();
  }
  function lesson(c,index,t) {
    c.save();
    c.font = 'bold 29px "Chalkboard SE", "Bradley Hand", "Comic Sans MS", cursive';
    if (index === 0) {
      c.fillStyle = chalk;
      c.save(); c.translate(264,187); c.rotate(-.08); c.fillText('Draw here',0,0); c.restore();
      path(c,'M292 198 Q286 224 238 253 M240 239 L237 254 L254 250',chalk,2.7);
      c.save(); c.translate(870,359); c.rotate(.05); c.fillStyle = yellow;
      c.fillText('Ring me!',0,0); c.restore();
      path(c,'M952 379 Q967 403 922 433 M924 419 L921 434 L935 432',yellow,2.6);
      const u = Math.min(1,Math.max(0,((t+.2)%3.6-.4)/2.1));
      if (u > 0 && u < 1) {
        c.globalAlpha = Math.min(1,u*7,(1-u)*7);
        stick(c,101+251*u,227+103*u,0,.92);
      }
    }
    if (index === 2) {
      c.fillStyle = salmon; c.fillText('Spring here',489,503);
      path(c,'M577 471 Q556 451 568 431 M557 436 L569 428 L573 441',salmon,2.6);
    }
    c.restore();
  }
  function stick(c,x,y,k,scale) {
    c.save(); c.translate(x+2,y-2); c.rotate(-.91); c.scale(scale,scale);
    c.shadowColor = '#071d1e99'; c.shadowBlur = 4; c.shadowOffsetY = 3;
    const tube = new Path2D('M0 -5L41 -6Q45 0 41 6L0 5Z');
    c.fillStyle = color(k); c.fill(tube); c.shadowColor = 'transparent';
    line(c,2,4,40,4,'#5a493b40',3); line(c,4,-3,40,-3,'#ffffff8a',1.8);
    c.beginPath(); c.ellipse(0,0,2.8,5,0,0,tau); c.fillStyle = k ? '#e87462' : '#dbd8bb'; c.fill();
    c.restore();
  }

  function mark(c,[x,y,X,Y,k],drawing) {
    const ink = color(k), length = Math.hypot(X-x,Y-y);
    c.save(); c.translate(x,y); c.rotate(Math.atan2(Y-y,X-x));
    line(c,0,2,length,2,'#0d232355',11);
    line(c,0,0,length,0,ink,7.7);
    // Match the random nicks along the edge from frame to frame.
    for (let pos = 0; pos < length; pos += 3.5) {
      const sway = Math.sin(pos*21.37) * Math.cos(pos*3.13);
      dot(c,pos,4+sway*1.1,.8,ink+'97');
      dot(c,pos,-3.6+sway*1.4,.85,ink+'a0');
      dot(c,pos,sway*3,1,'#36534e35');
      if (sway > .6) dot(c,pos,6.6+sway*2,.68,ink+'b0');
    }
    if (k) {
      const steps = Math.max(1,Math.round(length/19)), gap = length/steps;
      c.beginPath(); c.moveTo(0,0);
      for (let i=0; i<steps; i++) {
        c.lineTo((i+.25)*gap,9); c.lineTo((i+.75)*gap,-9); c.lineTo((i+1)*gap,0);
      }
      c.strokeStyle = salmon; c.lineWidth = 3.2; c.lineJoin = 'round'; c.stroke();
      line(c,0,-1,length,-1,'#ffe9c9ae',1.8);
    }
    c.restore();
    if (drawing) stick(c,X,Y,k,.96);
  }

  function star(c,x,y,t) {
    c.save();
    c.translate(x,y+Math.sin(t*2.7)*2);
    const glow = c.createRadialGradient(0,0,7,0,0,40);
    glow.addColorStop(0,'#ffd56c47'); glow.addColorStop(1,'#ffd56c00');
    dot(c,0,0,40,glow);
    c.rotate(.08*Math.sin(t*1.7));
    const starPath = new Path2D('M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6Z');
    c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#79531d'; c.stroke(starPath);
    c.fillStyle = '#ffbf40'; c.fill(starPath); c.strokeStyle = '#ffed9c'; c.lineWidth = 2.4; c.stroke(starPath);
    path(c,'M-10 -2L-3 -3L0 -11','#fff5ba',2);
    c.globalAlpha = .63 + Math.sin(t*4)*.26;
    path(c,'M19 -21v9m-4 -5h8M-22 8v7m-3 -4h6','#ffedac',1.9);
    c.restore();
  }
  function trace(c,pts,previous) {
    c.save();
    const first = previous ? 0 : Math.max(0,pts.length-12);
    for (let i=first;i<pts.length;i++) {
      const a = (i-first+1)/(pts.length-first);
      c.globalAlpha = previous ? .37 : a*.52;
      dot(c,...pts[i],previous ? 2.1 : 4.7*a,chalk);
    }
    c.restore();
  }
  function dust(c,particles) {
    c.save();
    for (const p of particles) {
      c.globalAlpha = Math.min(1,p.life*3);
      line(c,p.x,p.y,p.x+p.vx*.019,p.y+p.vy*.019,p.color,p.size);
    }
    c.restore();
  }
  function cross(c,x,y,k) {
    c.save(); circle(c,x,y,10,color(k),2);
    line(c,x-16,y,x+16,y,color(k),1.2); line(c,x,y-16,x,y+16,color(k),1.2);
    c.restore();
  }
  window.ChalkInk = {mounts,guide,lesson,mark,star,trace,dust,cross};
})();
