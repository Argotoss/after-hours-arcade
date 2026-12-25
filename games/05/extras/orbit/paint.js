/* Painted in the browser. Seeded textures are made once, then reused as sprites. */
(function (scope) {
  'use strict';
  const G = Gravity, { TAU } = G, { voices } = Score;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (x,y,t) => x + (y-x)*t;
  function rng(seed) {
    return () => {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const random = rng(1861);
  const grid = Float32Array.from({ length:65536 },random);
  function noise(x,y) {
    let i = Math.floor(x), j = Math.floor(y);
    let s = x-i, t = y-j;
    s *= s*(3-2*s); t *= t*(3-2*t);
    const a = i & 255, b = (i+1) & 255, c = (j & 255) << 8, d = ((j+1) & 255) << 8;
    return mix(mix(grid[a+c],grid[b+c],s),mix(grid[a+d],grid[b+d],s),t);
  }
  function clouds(x,y) {
    return .48*noise(x,y) + .27*noise(x*2.08+4,y*2.08) + .15*noise(x*4.29,y*4.29+1)
      + .07*noise(x*8.98+2,y*8.98) + .03*noise(x*18.1,y*18.1);
  }
  function surface(w,h=w) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    return canvas;
  }
  function circle(ctx,x,y,r) {
    ctx.beginPath(); ctx.arc(x,y,r,0,TAU);
  }
  function halo(ctx,x,y,r,stops) {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,r);
    for (const [pos,color] of stops) gradient.addColorStop(pos,color);
    ctx.fillStyle = gradient;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function star(ctx,x,y,r,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i=0;i<8;i++) {
      const t = TAU*i/8, l = i%2 ? r*.18 : r;
      ctx.lineTo(x + Math.cos(t)*l*.82,y + Math.sin(t)*l);
    }
    ctx.closePath(); ctx.fill();
  }
  function line(ctx,x1,y1,x2,y2,color,width=1) {
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  const rgb = color => [1,3,5].map(i=>parseInt(color.slice(i,i+2),16));

  function makeSun() {
    const size = 960, rad = size/8, sun = surface(size), ctx = sun.getContext('2d');
    const rand = rng(498);
    ctx.translate(size/2,size/2);
    halo(ctx,0,0,rad*4,[[0,'#ffdea7'],[.21,'#ffbb36'],[.27,'#ff842ea8'],[.34,'#f0552265'],[.48,'#ec4f1b31'],[.68,'#ff682019'],[1,'#ff9b1800']]);
    // The thin radial plume and the looping prominences are separate from the
    // mottled photosphere, leaving a bright ragged silhouette at small sizes.
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i=0;i<2400;i++) {
      const a = rand()*TAU;
      const prominence = noise(Math.cos(a)*7+5,Math.sin(a)*7+3);
      const len = rad * (.94 + rand()**3 * (.12 + .48*prominence));
      const bend = .035*Math.sin(a*7);
      line(ctx, Math.cos(a)*rad*.92, Math.sin(a)*rad*.92, Math.cos(a+bend)*len, Math.sin(a+bend)*len,
        i%9===0?'#ffe78634':'#ff922719',1.8*rand()+.32);
    }
    for (let i=0;i<19;i++) {
      ctx.rotate(rand()*1.49);
      const u = (.13+rand()**1.5*.48)*rad, w = (.04+rand()*.16)*rad;
      for(let j=0;j<20;j++) {
        const d = rand()*.28+.73;
        ctx.beginPath();
        ctx.moveTo(rad*.96,-w);
        ctx.bezierCurveTo(rad+u*d,-w*2,rad+u*d*.69,w*2,rad*.97,w*(.5+rand()));
        ctx.strokeStyle = j===0?'#ff8b426b':'#ff762416';
        ctx.lineWidth = j===0?2:rand()*1.4+.25;
        ctx.stroke();
      }
    }
    for(let i=0;i<990;i++) {
      const a=rand()*TAU, r=rad*(1+rand()**2*1.55);
      circle(ctx,r*Math.cos(a),r*Math.sin(a),.3+rand()**3*1.6); ctx.fillStyle=i%4?'#ff8e364d':'#fff4aa95'; ctx.fill();
    }
    ctx.restore();
    const disk = surface(rad*2), d = disk.getContext('2d'), pix = d.createImageData(rad*2,rad*2);
    for(let j=0;j<rad*2;j++) for(let i=0;i<rad*2;i++) {
      const x = (i+.5)/rad-1, y = (j+.5)/rad-1, r = Math.hypot(x,y);
      if (r>1) continue;
      const z = Math.sqrt(1-r*r);
      const sx = x/(z+1)*7, sy = y/(z+1)*7;
      const u = clouds(sx+7,sy+.2)*1.8, v = clouds(sx-2,sy+11)*1.8;
      const swirl = clouds(sx*3+u*3,sy*3+v*3);
      const fire = clouds(sx*8+swirl*5,sy*8+swirl*5);
      const channel = .62*swirl + .38*fire;
      const white = .65*z + channel*1.35 - .67 + .17*(-x-y);
      const rim = Math.max(0,1-(1-r)*27);
      const off = (i+j*rad*2)*4;
      pix.data[off] = 255;
      pix.data[off+1] = 122 + white*144 + 92*rim + (rand()-.5)*18;
      pix.data[off+2] = 32 + white*135 + 103*rim + (fire-.5)*33;
      pix.data[off+3] = 255;
    }
    d.putImageData(pix,0,0); ctx.drawImage(disk,-rad,-rad);
    return sun;
  }

  function makePlanet(v) {
    const rad = 72, disk = surface(rad*2), ctx = disk.getContext('2d');
    const pix = ctx.createImageData(rad*2,rad*2);
    const col = rgb(v.color), dark = rgb(v.dark), light = rgb(v.light);
    const rand = rng(v.seed), phase = v.seed*.13;
    for(let j=0;j<rad*2;j++) for(let i=0;i<rad*2;i++) {
      const x = (i+.5)/rad-1, y = (j+.5)/rad-1, r = Math.hypot(x,y);
      if (r>1) continue;
      const z = Math.sqrt(1-r*r);
      const lat = y*.89-x*.38 + .13*z;
      const vapor = clouds(x*4+v.seed,lat*5+phase);
      const mist = clouds(x*3,lat*17+2.9*vapor);
      const bands = Math.sin(lat*30+6*vapor+phase);
      const marbling = v.ring ? .29*bands + mist*1.24 : vapor + .34*bands + (mist-.5)*1.8;
      const sun = clamp(.4*z-.83*x-.3*y,-1,1);
      const diffuse = clamp(.28+.7*sun+(marbling-.5)*.24,.03,1);
      const ambient = .35 + .25*(1-z);
      const bright = clamp((sun-.27)*.73+(mist-.37)*.67+(v.ring ? bands*.18 : 0),0,1);
      const rim = Math.pow(r,13)*(.65+.37*sun);
      const off = (i+j*rad*2)*4;
      for(let k=0;k<3;k++) {
        let c = mix(dark[k]*ambient,col[k],diffuse);
        c = mix(c,light[k],bright);
        c = mix(c,col[k]+42,rim);
        pix.data[off+k] = c+(rand()-.5)*9;
      }
      pix.data[off+3] = clamp((1-r)*rad,0,1)*255;
    }
    ctx.putImageData(pix,0,0);
    return disk;
  }
  const sprites = {};
  function planet(ctx, id, x, y, r, angle, glow = 0) {
    const voice = voices[id];
    if(!sprites[id]) sprites[id] = makePlanet(voice);
    ctx.save();
    ctx.translate(x,y);
    if (glow) halo(ctx,0,0,r*(2.5+glow*.5),[[0,voice.color+'a1'],[.35,voice.color+'36'],[1,voice.color+'00']]);
    function rings(start) {
      ctx.save(); ctx.rotate(id==='iris'?.54:-.43);
      for(const [a,w,op] of [[1.38,.035,'80'],[1.53,.17,'aa'],[1.72,.085,'d1'],[1.85,.042,'9a'],[2.04,.03,'c2']]) {
        ctx.beginPath();
        ctx.ellipse(0,0,r*a,r*a*.26,0,start,start+Math.PI);
        ctx.strokeStyle = voice.light+op; ctx.lineWidth = Math.max(.45,r*w); ctx.stroke();
      }
      ctx.restore();
    }
    if(voice.ring) rings(Math.PI);
    ctx.save(); ctx.rotate(angle-.26); ctx.drawImage(sprites[id],-r,-r,r*2,r*2); ctx.restore();
    if(voice.ring) rings(0);
    ctx.restore();
  }

  function portrait(canvas,id) {
    canvas.width = 120; canvas.height = 104;
    const c = canvas.getContext('2d');
    planet(c,id,60,52,voices[id].ring?29:30,-.18,0);
  }

  function backdrop(ctx,w,h) {
    const rand = rng(734);
    const quality = Math.min(.7,790/w,650/h);
    const backdrop = surface(Math.ceil(w*quality),Math.ceil(h*quality));
    const sw=backdrop.width, sh=backdrop.height, c = backdrop.getContext('2d'), p = c.createImageData(sw,sh);
    // Warp two dust lanes independently to keep thin filaments inside a broad
    // wash. Render once at low frequency, then scatter crisp stars above it.
    for(let j=0;j<sh;j++) for(let i=0;i<sw;i++){
      const u=i/sw, v=j/sh, x=u*3.3, y=v*3.1;
      const warp = clouds(x+4,y-8);
      const vapor = clouds(x*2.9+warp*3,y*3.3-warp*5);
      const wisps = clouds(x*7.9+vapor*3,y*7.4-warp*6);
      const web = .6*vapor+.4*wisps;
      const track = v - .86 + .78*u + (warp-.5)*.66;
      const lane = Math.exp(-track*track*16) * Math.max(0,(web-.28)*3);
      const lane2 = Math.exp(-((track-.27)**2)*36) * Math.max(0,(vapor-.25)*2);
      const blue = lane*(.13+.85*warp)*1.13;
      const violet = lane2*.98 + .25*warp;
      const spots = 4*(rand()-.5);
      const fall = 1-Math.min(.85,((u-.52)**2+(v-.5)**2)*1.4);
      const k=(i+j*sw)*4;
      p.data[k] = 6+fall*(8*blue+23*violet+2*vapor)+spots;
      p.data[k+1] = 11+fall*(38*blue+10*violet+4*vapor)+spots;
      p.data[k+2] = 24+fall*(59*blue+44*violet+9*vapor)+spots;
      p.data[k+3] = 255;
    }
    c.putImageData(p,0,0);
    ctx.drawImage(backdrop,0,0,w,h);
    const n = Math.ceil(w*h/300);
    for (let i=0;i<n;i++) {
      const x = rand()*w, y = rand()*h;
      const power = rand()**6, warm = rand()<.19;
      const color = warm?'#fce5b5':i%3?'#c4ddff':'#a3b2fb';
      const r = .22+rand()*.52+power*.69;
      ctx.globalAlpha = .18+power*.71+rand()*.14;
      if (power>.85 && i%4===0) {
        halo(ctx,x,y,r*7,[[0,color+'9c'],[.25,color+'19'],[1,color+'00']]);
        star(ctx,x,y,r*(2+rand()*2.9),color);
      } else {
        circle(ctx,x,y,r); ctx.fillStyle = color; ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (let i=0;i<n*1.4;i++) {
      const u = rand(), v = .85-u*.75+(.5-rand())*(.14+rand()*.55)+Math.sin(u*11)*.057;
      ctx.fillStyle = i%4?'#afaef436':'#cfe7ff5c';
      ctx.fillRect(u*w,v*h,.35+rand()*.88,.35+rand()*.62);
    }
  }

  const tilt = -.19, squash = .79, co = Math.cos(tilt), si = Math.sin(tilt);
  const sun = makeSun();
  class Stage {
    constructor(stars, field) {
      this.background = stars;
      this.canvas = field;
      this.ctx = field.getContext('2d');
      this.w = 1; this.h = 1; this.scale = 1;
      this.sparks = [];
      this.strikes = [];
      this.bloom = 0;
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width < 5 || rect.height < 5) return;
      const dpr = Math.min(2,window.devicePixelRatio || 1);
      if (this.w===rect.width && this.h===rect.height && this.dpr===dpr) return;
      this.w = rect.width; this.h = rect.height; this.dpr = dpr;
      this.cx = rect.width*.5; this.cy = rect.height*.505;
      this.scale = Math.min((this.w-20)/780,(this.h-24)/630);
      this.small = this.w < 550 || this.h < 450;
      for(const layer of [this.background,this.canvas]) {
        layer.width = Math.round(this.w*dpr); layer.height = Math.round(this.h*dpr);
        layer.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
      }
      const c = this.background.getContext('2d');
      backdrop(c,this.w,this.h);
      this.dial(c);
    }
    project({x,y}) {
      return {x:this.cx+this.scale*(x*co-y*squash*si),y:this.cy+this.scale*(x*si+y*squash*co)};
    }
    polar(radius,angle) {
      return this.project({x:radius*Math.cos(angle),y:radius*Math.sin(angle)});
    }
    unproject(x,y) {
      const u=(x-this.cx)/this.scale, v=(y-this.cy)/this.scale;
      return {x:u*co+v*si,y:(v*co-u*si)/squash};
    }
    dial(c) {
      const s=this.scale, cx=this.cx, cy=this.cy;
      c.save();
      halo(c,cx,cy,254*s,[[0,'#ff913780'],[.26,'#ff92342d'],[.53,'#bf5c1f17'],[1,'#ffa93b00']]);
      c.translate(cx,cy); c.rotate(tilt); c.scale(s,s*squash);
      for (let i=0;i<180;i++) {
        const theta = TAU*i/180;
        const x = Math.cos(theta), y = Math.sin(theta);
        const large = !(i%15), med = !(i%5);
        const k = large?16:med?9:4;
        line(c,368*x,368*y,(368+k)*x,(368+k)*y,large?'#f4d29a99':med?'#cbdbf275':'#b0c9ee52',.8/s);
      }
      circle(c,0,0,365); c.strokeStyle = '#dacbab50'; c.lineWidth=.85/s; c.stroke();
      circle(c,0,0,383); c.strokeStyle = '#b7caf329'; c.lineWidth=.7/s; c.stroke();
      for(let i=0;i<12;i++){
        const a=i/12*TAU;
        if(i%3===0) star(c,Math.cos(a)*376,Math.sin(a)*376,9,'#e7c793');
        else {circle(c,Math.cos(a)*379,Math.sin(a)*379,2.1);c.fillStyle='#ffde9a90';c.fill()}
      }
      circle(c,0,0,76); c.strokeStyle='#ffdc8666'; c.lineWidth=.85/s; c.setLineDash([.5,4]); c.stroke(); c.setLineDash([]);
      c.restore();
      const p1 = this.polar(58,G.GATE), p2 = this.polar(365,G.GATE);
      const string = c.createLinearGradient(p1.x,p1.y,p2.x,p2.y);
      string.addColorStop(0,'#ffe7a146'); string.addColorStop(.52,'#ffe7a1bf'); string.addColorStop(1,'#ffe7a14d');
      line(c,p1.x,p1.y,p2.x,p2.y,string,1);
      for (let i=0; i<10; i++) {
        const p = this.polar(90+i*28,G.GATE);
        line(c,p.x-2,p.y+.4,p.x+2,p.y-.4,'#ffe29999',1);
      }
      halo(c,p2.x,p2.y,15,[[0,'#f9c77a71'],[1,'#f8c46a00']]);
      star(c,p2.x,p2.y,7,'#ffdf9f');
    }
    size(id) { return Math.max(this.small?6:9, voices[id].size*this.scale); }
    handle(aim) {
      const p = this.polar(aim.radius,aim.angle), s = this.scale;
      const t = this.polar(aim.radius,aim.angle+aim.direction*.001);
      const f = Math.atan2(t.y-p.y,t.x-p.x);
      const dx=Math.cos(f), dy=Math.sin(f);
      const xt=(dx>0?this.w-15-p.x:15-p.x)/dx;
      const yt=(dy>0?this.h-15-p.y:15-p.y)/dy;
      const length = Math.min(Math.max(46,111*s)*(.60 + (aim.speed-.7)*1.55),dx?xt:Infinity,dy?yt:Infinity);
      const x = p.x+length*Math.cos(f), y = p.y+length*Math.sin(f);
      return {p, x, y, f, length};
    }
    burst(point,color,count = 30) {
      for (let i=0;i<count;i++) {
        const a = Math.random()*TAU, v = (20+Math.random()*92)*this.scale;
        this.sparks.push({x:point.x,y:point.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,lifetime:.48+Math.random()*.95,color});
      }
      if(this.sparks.length>300) this.sparks.splice(0,this.sparks.length-300);
    }
    strike(b) {
      this.strikes.push({p:this.project(b), color:voices[b.voice].color,life:1});
      this.bloom = .84;
    }
    clearFX() { this.sparks=[]; this.strikes=[]; this.bloom=0; }
    path(c,o,color,dotted) {
      c.save(); c.beginPath();
      for(let n=0;n<=200;n++) {
        const p = this.project(G.point(o,n*TAU/200));
        c.lineTo(p.x,p.y);
      }
      c.closePath();
      if(dotted) c.setLineDash(this.small?[3,5]:[5,7]);
      c.lineWidth = dotted?1.65:1;
      c.strokeStyle = color;
      c.stroke(); c.restore();
    }
    drawTrail(c,b) {
      const points=b.trail;
      if(!points.length) return;
      const color=voices[b.voice].color;
      c.save();
      c.lineCap='round'; c.lineJoin='round';
      const step=5, width=clamp(this.scale,.69,1.8);
      for(let n=0;n<points.length;n+=step) {
        const t=Math.min(1,(n+step)/points.length);
        c.beginPath();
        const end=Math.min(n+step,points.length);
        for(let i=n;i<=end;i++){
          const p=this.project(points[i] || b); c.lineTo(p.x,p.y);
        }
        c.globalAlpha = t*t*.22;
        c.strokeStyle = color; c.lineWidth = (2+8*t*t)*width; c.stroke();
        c.globalAlpha = Math.min(1,t*.97);
        c.strokeStyle = color; c.lineWidth = (1+2.9*t*t)*width; c.stroke();
        if(t>.72) {
          c.globalAlpha = (t-.72)*1.8;
          c.strokeStyle = voices[b.voice].light;
          c.lineWidth = 1.2*width; c.stroke();
        }
      }
      for(let i=1;i<points.length;i+=3) {
        const t=i/points.length;
        const p=this.project(points[i]);
        const wobble = (b.ticks/4 - points.length + i)*7;
        c.globalAlpha = t*.68; c.fillStyle=color;
        const x=p.x+Math.sin(wobble)*(16-t*10)*width;
        const y=p.y+Math.cos(wobble*3.2)*(18-t*10)*width;
        circle(c,x,y,(.4+t*.86)*width); c.fill();
      }
      c.restore();
    }
    drawArrow(c,aim,voice,good,unsafe,time,reduced) {
      const {p,x,y,f,length} = this.handle(aim);
      const r = this.size(voice);
      const color = good?'#98f6c6':unsafe?'#ff825e':voices[voice].color;
      c.save();
      c.translate(p.x,p.y); c.rotate(f);
      const thick = this.small?1.85:2.25;
      const ht = this.small?7:9;
      line(c,r+8,0,length-ht,0,color,thick);
      for(let i=0;i<2;i++){
        const x0=length-ht-5-i*7;
        c.beginPath(); c.moveTo(x0-5,-5); c.lineTo(x0,0); c.lineTo(x0-5,5);
        c.globalAlpha=1-.5*i; c.lineWidth=1.6; c.strokeStyle=color; c.stroke();
      }
      c.restore();
      circle(c,x,y,ht+5+(reduced?0:1.75*Math.sin(time*3)));
      c.strokeStyle=color+'7a'; c.lineWidth=1; c.stroke();
      circle(c,x,y,ht); c.fillStyle='#101828'; c.fill(); c.strokeStyle=color; c.lineWidth=2; c.stroke();
      circle(c,x,y,ht*.37); c.fillStyle=color; c.fill();
      circle(c,p.x,p.y,r+6); c.strokeStyle=color; c.lineWidth=1.35; c.stroke();
      circle(c,p.x,p.y,r+10); c.strokeStyle=color+'80';c.lineWidth=.7; c.stroke();
      planet(c,voice,p.x,p.y,r,Math.atan2(p.y-this.cy,p.x-this.cx),.8);
    }
    tag(c,p,id,active,obstacles) {
      const v=voices[id];
      const right=p.x>this.cx;
      const hgap=this.size(id)+(v.ring?13:8);
      c.save();
      c.font=(active?'600 ':'500 ')+(this.small?'11px':'13px')+' "Avenir Next", sans-serif';
      const width=c.measureText(v.name).width;
      const side = right ? p.x+hgap+9 : p.x-hgap-9-width;
      const opposite = !right ? p.x+hgap+9 : p.x-hgap-9-width;
      const sign = p.y>this.cy ? 1 : -1;
      const centered = clamp(p.x-width/2,6,this.w-width-6);
      const options = [[side,p.y+sign*hgap*.72],[centered,p.y+sign*(hgap+12)],
        [side,p.y-sign*hgap*.72],[centered,p.y-sign*(hgap+12)],[opposite,p.y]];
      const position=options.find(([x,y])=>x>=6 && x+width<this.w-6 && y>=10 && y<this.h-10 &&
        !obstacles.some(q=>q.x+q.r>x && q.x-q.r<x+width && Math.abs(y-q.y)<q.r+6));
      if(!position) { c.restore(); return; }
      const [x,y]=position;
      obstacles.push({x:x+width/2,y,r:width/2+2});
      c.textBaseline='middle';
      c.lineWidth=3.5; c.strokeStyle='#0c1527d9'; c.strokeText(v.name,x,y);
      c.fillStyle=active?v.light:'#d2def2'; c.fillText(v.name,x,y); c.restore();
    }
    draw(state,dt) {
      const c=this.ctx, s=this.scale;
      c.clearRect(0,0,this.w,this.h);
      c.save();
      if(state.weave && state.threads.length) {
        c.save(); c.lineWidth=.65; c.globalCompositeOperation='lighter';
        const len = state.threads.length;
        for (let i=0;i<len;i++) {
          const chord=state.threads[i];
          c.globalAlpha=(.28+.72*(i/len))*(chord.length>4?.10:.17);
          for(let j=1;j<chord.length;j++) {
            const a=this.project(chord[j-1]),b=this.project(chord[j]);
            line(c,a.x,a.y,b.x,b.y,chord[j].color,.75);
          }
        }
        c.restore();
      }
      for(const body of state.bodies) this.path(c,body.shape,voices[body.voice].color+'66',false);
      if(state.aim && state.phase==='aim') {
        const shape=G.orbit(state.aim);
        this.path(c,shape,!shape.safe?'#ff785f99':state.matched?'#7dffcfde':voices[state.voice].color+'ca',true);
      }
      if(state.trails) for(const body of state.bodies) this.drawTrail(c,body);
      const r=Math.max(22,51*s);
      c.save();
      c.translate(this.cx,this.cy);
      if(!state.reduced) c.rotate(state.clock*.019);
      c.drawImage(sun,-4*r,-4*r,8*r,8*r);
      if(this.bloom>0) {
        c.globalAlpha = this.bloom*.42;
        halo(c,0,0,r*2.9,[[0,'#fff2af'],[.4,'#ffbc4359'],[1,'#ff952e00']]);
        this.bloom = Math.max(0,this.bloom-dt*1.35);
      }
      c.restore();
      for(const b of state.bodies) {
        const p=this.project(b), rad=this.size(b.voice);
        planet(c,b.voice,p.x,p.y,rad,Math.atan2(p.y-this.cy,p.x-this.cx),.5+b.pulse);
        if(b.pulse>0) {
          circle(c,p.x,p.y,rad+(1-b.pulse)*17);
          c.globalAlpha=b.pulse*.52; c.lineWidth=1.3; c.strokeStyle=voices[b.voice].color; c.stroke(); c.globalAlpha=1;
        }
      }
      const ready = state.aim && state.phase==='aim';
      const active = ready ? this.polar(state.aim.radius,state.aim.angle) : null;
      const obstacles = state.bodies.map(b=>({...this.project(b),r:this.size(b.voice)+3}));
      if(ready) {
        const h=this.handle(state.aim);
        obstacles.push({...active,r:this.size(state.voice)+8},{x:h.x,y:h.y,r:17});
        for(let fraction=.2;fraction<1;fraction+=.2) {
          obstacles.push({x:mix(active.x,h.x,fraction),y:mix(active.y,h.y,fraction),r:8});
        }
        this.drawArrow(c,state.aim,state.voice,state.matched,!G.orbit(state.aim).safe,state.clock,state.reduced);
        this.tag(c,active,state.voice,true,obstacles);
      }
      if (state.bodies.length<=4) for(const b of state.bodies) {
        const p=this.project(b);
        if(active && Math.hypot(p.x-active.x,p.y-active.y)<(this.small?60:92)) continue;
        if(!this.small || state.bodies.length<=2) this.tag(c,p,b.voice,false,obstacles);
      }
      for(const hit of this.strikes) {
        c.globalAlpha=hit.life;
        const {x,y}=hit.p;
        halo(c,x,y,36,[[0,hit.color+'a7'],[1,hit.color+'00']]);
        star(c,x,y,8+(1-hit.life)*12,hit.color);
        hit.life -= dt*1.65;
      }
      this.strikes=this.strikes.filter(p=>p.life>0);
      for(const p of this.sparks){
        const t=p.age/p.lifetime; c.globalAlpha=(1-t)*.94;
        const x=p.x+p.vx*p.age, y=p.y+p.vy*p.age;
        line(c,x,y,x+p.vx*.052,y+p.vy*.052,p.color,1.4*(1-t)+.3);
        p.age+=dt;
      }
      this.sparks=this.sparks.filter(p=>p.age<p.lifetime);
      c.restore();
    }
  }
  scope.Sky = {Stage, portrait};
})(globalThis);
