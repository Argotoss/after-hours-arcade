'use strict';
// All the light, terrain and filaments are drawn locally. The sky is static between resizes.
const Art = (() => {
  const tau = Math.PI * 2;
  const stars = document.querySelector('#stars');
  const system = document.querySelector('#system');
  const being = document.querySelector('#being');
  const sky = document.querySelector('#sky');
  const ship = document.querySelector('#craft');
  const clamp = n => Math.min(1, Math.max(0, n));
  const palettes = [
    ['#11182c','#492438','#a84535','#e46837','#ffac57','#ffe6ab','#ffb367'],
    ['#091d33','#123550','#1a616f','#2bafab','#86e6cd','#f5ffdf','#8bf5df'],
    ['#18132e','#442546','#7c4885','#b279be','#f5aac9','#fff1d2','#ffaadb'],
    ['#0b172c','#183659','#286b9c','#568ddb','#9ad9ef','#ffefdf','#92dfff'],
    ['#1d1220','#571630','#a52a50','#d64964','#ff926b','#ffe3aa','#ff9b7a'],
    ['#071c21','#163a35','#3c6b51','#8ead55','#d8df86','#fff2c4','#d4f19e'],
    ['#201327','#57394b','#a66d50','#c48652','#e5be7f','#fffad1','#ffd58a'],
    ['#0d162a','#1c2958','#3e4886','#886bd9','#bcbaef','#fff4d8','#ceafff'],
    ['#10182d','#183146','#33555a','#82a294','#bad2c3','#fffcdc','#b4f4e3']
  ];
  const rings = [.225,0,.4,0,.16,.29,.45,.2,0];
  const angles = [-.345,.33,.32,-.4,-.14,.47,-.54,-.27,.14];
  const flows = [1,0,0,0,1,0,1,0,0];
  let width, height, size, last = '', phase = 'course', selected = 0;
  let resizeFrame = 0;
  function seed(s) {
    return () => {
      s = (Math.imul(s,1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function rgb(col) {
    return [1,3,5].map(i => parseInt(col.slice(i,i+2),16));
  }
  function canvas(w,h=w) {
    const c = document.createElement('canvas');
    c.width=w; c.height=h;
    return c;
  }
  function fit(c,w,h) {
    const scale = Math.min(window.devicePixelRatio || 1, 1.65, 2300/w);
    c.width = Math.round(w*scale); c.height = Math.round(h*scale);
    const ctx = c.getContext('2d');
    ctx.scale(c.width/w,c.height/h);
    return ctx;
  }
  function bloom(ctx,x,y,r,color,strength=1) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0, color); g.addColorStop(.24, color+'68');
    g.addColorStop(.6, color+'1b'); g.addColorStop(1, color+'00');
    ctx.save(); ctx.globalAlpha *= strength;
    ctx.fillStyle = g; ctx.fillRect(x-r,y-r,2*r,2*r); ctx.restore();
  }
  function oval(ctx,x,y,rx,ry,color,line=0,from=0,to=tau,rotation=0) {
    ctx.beginPath(); ctx.ellipse(x,y,rx,ry,rotation,from,to);
    if(line) {ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();}
    else {ctx.fillStyle=color;ctx.fill();}
  }
  function star(ctx,x,y,r,col) {
    bloom(ctx,x,y,r*3.7,col,.42);
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle=col;
    ctx.beginPath();ctx.moveTo(-r*.76,0);
    ctx.quadraticCurveTo(-.06*r,-.06*r,0,-r*1.2);
    ctx.quadraticCurveTo(.06*r,-.06*r,r*.76,0);
    ctx.quadraticCurveTo(.06*r,.06*r,0,r*1.2);
    ctx.quadraticCurveTo(-.06*r,.06*r,-r*.76,0);
    ctx.fill(); ctx.restore();
    oval(ctx,x,y,Math.max(1,r*.14),Math.max(1,r*.14),'#fff9de');
  }
  const rng=seed(7112);
  const field=Float32Array.from({length:65536},rng);
  function n(x,y) {
    const a=Math.floor(x),b=Math.floor(y),i=a&255,j=(a+1)&255,k=(b&255)*256,l=((b+1)&255)*256;
    let u=x-a,v=y-b;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    return (field[i+k]*(1-u)+field[j+k]*u)*(1-v)+(field[i+l]*(1-u)+field[j+l]*u)*v;
  }
  function fractal(x,y) {
    return n(x,y)*.48+n(x*2.08,y*2.08)*.26+n(x*4.3,y*4.3)*.14+n(x*9,y*9)*.08+n(x*19,y*19)*.04;
  }
  function drawStars() {
    const ctx=fit(stars,width,height);
    const rand=seed(4144);
    const w=Math.min(900,Math.ceil(width*.68)),h=Math.ceil(w*height/width);
    const cloud=canvas(w,h), c=cloud.getContext('2d');
    const data=c.createImageData(w,h),p=data.data;
    for(let i=0;i<w*h;i++) {
      const x=(i%w)/w,y=Math.floor(i/w)/h;
      const a=x*4.8,b=y*4.8*h/w;
      const f=fractal(1.7*a+85,1.3*b);
      const d=(y+x*.68-.95 + (f-.48)*.53);
      const mist=Math.exp(-d*d*13)*(.25+.75*x);
      const t=fractal(a*3+2*f,b*4+f*3);
      const lane=mist*Math.pow(t*1.6,3)*.65;
      const dusty=fractal(a*7+f,b*7-13)*mist;
      const v=rand()*3.5 + 2.5*f;
      p[i*4]   = 3+v+lane*11+dusty*6;
      p[i*4+1] = 9+v+lane*41+dusty*19;
      p[i*4+2] = 18+v+lane*56+dusty*30;
      p[i*4+3]=255;
    }
    c.putImageData(data,0,0);
    ctx.drawImage(cloud,0,0,width,height);
    for(let i=0;i<Math.max(520,width*height/425);i++) {
      const x=rand()*width,y=rand()*height;
      const r=rand()**5*1.35+.32;
      ctx.globalAlpha=(rand()*.75+.15)*(x/width<.39?.65:1);
      ctx.fillStyle=rand()<.25?'#ffcd9b':rand()<.48?'#c3dce6':'#f1f8f6';
      ctx.fillRect(x,y,r,r);
      if(r>1.6) bloom(ctx,x,y,rand()*8,'#75ccd9',.43);
    }
    ctx.globalAlpha=1;
    [[.423,.18,8],[.935,.27,12],[.738,.034,6],[.164,.115,5],[.21,.61,8],[.456,.41,5],[.568,.29,5],[.973,.593,7],[.028,.405,5],[.846,.635,5],[.375,.092,4]].forEach(([x,y,r],i)=>star(ctx,x*width,y*height,r,i%2?'#ffdeae':'#c6fbff'));
    ctx.save();ctx.translate(width*.72,height*.38);ctx.rotate(-.345);
    for(let i=0;i<4;i++) {
      oval(ctx,0,0,size*(2.45+i*.52),size*(.84+i*.55),'#96c4ce26',.8);
    }
    ctx.restore();
  }
  // Rasterize the lit hemisphere once per planet. Warp the atmosphere in spherical coordinates.
  const surfaces=new Map();
  function globe(id,diameter) {
    const key=id+':'+diameter;
    if(surfaces.has(key)) return surfaces.get(key);
    const rand=seed(id*711+4);
    const colors=palettes[id].map(rgb);
    const gas=flows[id], tilt=angles[id];
    const c=canvas(diameter), ctx=c.getContext('2d');
    const data=ctx.createImageData(diameter,diameter),p=data.data;
    const cos=Math.cos(tilt),sin=Math.sin(tilt);
    for(let j=0;j<diameter;j++) for(let i=0;i<diameter;i++) {
      const x=(2*i+1)/diameter-1, y=(2*j+1)/diameter-1;
      const dist=x*x+y*y;
      if(dist>1)continue;
      const z=Math.sqrt(1-dist);
      const lat=y*cos-x*sin, lon=x*cos+y*sin;
      const a=lon*2.5+z*1.28+id*11,b=lat*3+16;
      const swirl=fractal(a,b);
      const f=fractal(a*2.1+swirl*4.6,b*2.5+swirl*3);
      const band=lat+.14*z*z+.05*(f-.5)+.042*(swirl-.5);
      const texture=fractal(a*3.5+f*3,gas?band*105:b*3.5+f*4);
      const detail=n(a*52,b*49);
      let value;
      if(gas) {
        const ribbon=n(a*.4,band*30+56);
        value=(ribbon-.5)*.8+(texture-.5)*1.25+(n(a,band*128)-.5)*.34+(.58-f)*.5;
        if(Math.sin(band*65+swirl*.9)>.82)value+=.12;
      } else {
        value=(f-.5)*1.7+(texture-.5)*1.05+(swirl-.5);
        if(f+texture*.28>.68)value+=.25;
        if(Math.abs(lat)>.8+texture*.13)value+=.48;
      }
      const light=-.69*x-.58*y+.28*z;
      const shadow=clamp((light+.22+value*.13)*2.1);
      const rim=Math.pow(1-z,3.8);
      const grain=(rand()-.5)*.23+(detail-.5)*.15;
      let v=.12+clamp(light+.19)*2.03+(1.6+value*1.3)*shadow+value*.34+grain;
      if(rings[id]&&lat>.015&&lat<.16 && lon<.23)v-=.24*clamp((.16-lat)*20);
      v=Math.max(.015,Math.min(v+rim*(2.4+light*1.6),4.999));
      const from=Math.floor(v),t=v-from;
      const k=(j*diameter+i)*4;
      for(let q=0;q<3;q++) {
        const base=colors[from][q]*(1-t)+colors[from+1][q]*t;
        p[k+q]=base+rim*45+grain*21;
      }
      if(!gas && shadow<.45 && f>.48 && f<.55 && rand()>.985) {
        p[k]=255; p[k+1]=170+rand()*55; p[k+2]=119;
      }
      p[k+3]=255*clamp((1-dist)*diameter*.39);
    }
    ctx.putImageData(data,0,0);
    if(surfaces.size>=13)surfaces.delete(surfaces.keys().next().value);
    surfaces.set(key,c);
    return c;
  }
  function ring(ctx,id,r,front) {
    const rand=seed(8865+id),flatten=rings[id],col=palettes[id];
    if(!flatten)return;
    const start=front?0:Math.PI;
    ctx.save();ctx.rotate(angles[id]);
    const g=ctx.createLinearGradient(-1.85*r,0,1.85*r,0);
    for (const [t,color] of [[0,col[3]],[.17,col[5]],[.34,col[4]],[.5,col[3]],[.78,col[1]],[1,col[4]]])g.addColorStop(t,color);
    const bandList=[[1.19,1.31,.24],[1.32,1.55,.8],[1.57,1.6,.6],[1.61,1.78,.44],[1.82,1.88,.18]];
    ctx.save();ctx.scale(1,flatten);
    for(const [a,b,s] of bandList) {
      ctx.globalAlpha=s*.46;
      oval(ctx,0,0,(a+b)*r/2,(a+b)*r/2,g,(b-a)*r,start,start+Math.PI);
      const count=Math.ceil((b-a)*r*1.4);
      for(let j=0;j<count;j++){
        const rad=(a+rand()*(b-a))*r;
        ctx.globalAlpha=rand()*s+.08;
        oval(ctx,0,0,rad,rad,rand()>.86?col[5]:g,rand()*2.9+.3,start,start+Math.PI);
      }
    }
    ctx.globalAlpha=.73;
    for(const rad of [1.14,1.304,1.52,1.615,1.794,1.95])oval(ctx,0,0,rad*r,rad*r,g,1.5,start,start+Math.PI);
    ctx.restore();
    const count=Math.max(80,r*7);
    for(let j=0;j<count;j++) {
      const a=start+rand()*Math.PI,dist=r*(1.15+rand()*.8);
      const x=Math.cos(a)*dist,y=Math.sin(a)*dist*flatten+(rand()-.5)*r*.035;
      const s=.2+Math.pow(rand(),10)*r*.009;
      ctx.globalAlpha=(rand()*.8+.15)*(x>0?.55:1);
      ctx.fillStyle=rand()>.5?col[5]:col[4];
      ctx.fillRect(x,y,s,s*.86);
    }
    ctx.restore();
  }
  function planet(ctx,id,x,y,r,small=false) {
    const color=palettes[id];
    ctx.save();ctx.translate(x,y);
    bloom(ctx,-r*.4,-r*.4,r*1.72,color[3],.38);
    bloom(ctx,0,0,r*1.34,color[3],.52);
    ring(ctx,id,r,false);
    oval(ctx,0,0,r,r,color[0]);
    ctx.drawImage(globe(id,small?150:Math.min(880,Math.max(420,Math.ceil(r*3.25/50)*50))),-r,-r,r*2,r*2);
    oval(ctx,0,0,r,r,color[5],r*.007,Math.PI*.98,Math.PI*1.52);
    oval(ctx,0,0,r*1.005,r*1.005,color[5]+'73',r*.003,Math.PI*.78,Math.PI*1.65);
    bloom(ctx,-r*.781,-r*.62,.28*r,color[5],.52);
    ring(ctx,id,r,true);
    ctx.restore();
  }
  function moon(ctx,x,y,r) {
    const g=ctx.createRadialGradient(x+r*.27,y+r*.24,0,x+r*.23,y+r*.24,r*1.37);
    g.addColorStop(0,'#101929');g.addColorStop(.56,'#131f31');g.addColorStop(.73,'#4e4b54');
    g.addColorStop(.91,'#ce9270');g.addColorStop(1,'#fff2bf');
    bloom(ctx,x,y,r*1.5,'#e89770',.4);
    oval(ctx,x,y,r,r,g);
    oval(ctx,x,y,r,r,'#ffd9a3',1.25,2.9,4.85);
  }
  function drawSystem() {
    const contact=phase==='contact'||phase==='answer';
    const key=[selected,contact?'contact':phase,width,height].join('-');
    if(key===last || !width)return;
    last=key;
    const ctx=fit(system,width,height);
    const compact=width<760;
    const x=width*(compact?.63:.737),y=height*(compact?.452:.364);
    const r=size;
    if(contact) {
      ctx.globalAlpha=.57;
      planet(ctx,selected,x+size*.7,y+r*1.45,r*1.52);
      ctx.globalAlpha=1;
    } else {
      planet(ctx,selected,x,y,r);
      moon(ctx,x-r*1.24,y-r*.598,r*.132);
      if(!compact)moon(ctx,x+r*1.14,y+r*.57,r*.058);
    }
    const shipW=compact?r*2.32:r*2.06;
    ship.style.width=shipW+'px';
    const clearance = compact ? 1.31 : phase==='ending' ? .74 : width<=1100 ? .9 : 1.2;
    ship.style.left=(x-clearance*r-shipW*.62)+'px';
    ship.style.top=(y+r*(compact ? .55 : .77)-shipW*.19)+'px';
    if(contact) creature(selected);
    else being.getContext('2d').clearRect(0,0,being.width,being.height);
  }
  function thumbnail(el,id) {
    const c=fit(el,128,112);
    planet(c,id,64,56,rings[id]?39:43,true);
  }
  function resize() {
    width=sky.clientWidth;height=sky.clientHeight;
    if(!width||!height)return;
    size=Math.min(width<760?width*.269:width*.190,height*(width<760?.374:.283));
    drawStars();drawSystem();
  }
  function show(id,mode) {
    selected=id;phase=mode;
    if(!width)resize();
    else drawSystem();
  }
  window.addEventListener('resize',()=>{
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(resize);
  });
  // Living, translucent structures built from repeated veins and mirrored fans.
  function creature(id) {
    const ctx=fit(being,width,height),rand=seed(910+id);
    const small=width<760;
    const r=small?size*1.07:size*.95;
    const x=width*(small?.52:.735),y=height*(small?.47:.348);
    ctx.save();ctx.translate(x,y);ctx.scale(r/230,r/230);
    const c=palettes[id], glow=c[6],pearl=c[5],ice=['#94f4ec','#ffe8a6','#a2fffe'][id%3];
    bloom(ctx,0,0,325,c[3],.48);
    const count=[7,12,5,8,4,10,3,15,6][id];
    function curve(points,color,w) {
      ctx.beginPath();ctx.moveTo(points[0],points[1]);
      ctx.bezierCurveTo(...points.slice(2));
      ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
    }
    ctx.lineCap='round';
    ctx.rotate(-.11+(id%4)*.12);
    for(let k=0;k<count;k++) {
      ctx.save();ctx.rotate(k*tau/count);
      const h=([200,139,220,165,216,171,210,167,175][id])*(.92+rand()*.15);
      const span=Math.min(95,370/count);
      const twist=[52,-20,15,80,-42,35,0,-67,17][id];
      for(let j=0;j<8;j++){
        const t=rand()*2-1;
        const end=twist+t*span*1.14,y=-h*(.76+rand()*.57);
        curve([0,-35,t*span*1.8,-h*.4,twist-t*span,-h*.74,end,y],j%2?ice+'6a':glow+'7a',rand()*1.5+.45);
        oval(ctx,end,y,1+rand()*2,1.9,ice);
        if(j===0)star(ctx,end,y,8,glow);
      }
      const gradient=ctx.createLinearGradient(0,-17,twist,-h);
      gradient.addColorStop(0,'#101727');gradient.addColorStop(.48,c[2]+'ef');gradient.addColorStop(.81,c[4]+'aa');gradient.addColorStop(1,pearl+'da');
      ctx.beginPath();ctx.moveTo(0,-18);
      ctx.bezierCurveTo(span*1.32,-h*.34,twist+span,-h*.79,twist,-h);
      ctx.bezierCurveTo(twist-span*1.38,-h*.74,-span*1.15,-h*.4,0,-18);
      ctx.fillStyle=gradient;ctx.fill();ctx.strokeStyle=glow;ctx.lineWidth=1.6;ctx.stroke();
      for(let j=-13;j<=13;j++){
        const b=j/13*span;
        curve([0,-14,b*1.35,-h*.34,twist+b,-h*.8,twist,-h],(j%3===0?pearl:glow)+'81',j===0?2.8:.65);
      }
      for(let j=0;j<26;j++) {
        const t=j/26;
        const ax=twist*t*t+(rand()-.5)*span*Math.sin(t*Math.PI)*1.16;
        const ay=-h*t;
        oval(ctx,ax,ay,1.1+rand()*1.6,1.1+rand()*1.6,pearl+'ca');
      }
      bloom(ctx,twist,-h,29,ice,.7);
      oval(ctx,twist,-h,4.5,4.5,pearl);
      ctx.restore();
    }
    for(let k=0;k<count*2;k++){
      ctx.save();ctx.rotate((k+.5)*tau/(count*2));
      const h=74+((k+id)%2)*23;
      oval(ctx,0,-h*.56,13,h*.45,'#0f2338cd');
      oval(ctx,0,-h*.56,13,h*.45,ice,1.5);
      oval(ctx,0,-h*.7,6,14,ice+'78');
      ctx.restore();
    }
    bloom(ctx,0,0,103,ice,.78);
    for(let s=52;s>=27;s-=6)oval(ctx,0,0,s,s,ice,1);
    oval(ctx,0,0,33,33,'#09162a');
    for(let i=0;i<28;i++)oval(ctx,Math.sin(i*tau/28)*28,Math.cos(i*tau/28)*28,1.55,1.55,pearl);
    star(ctx,0,0,20,ice);
    for(let i=0;i<122;i++) {
      const a=rand()*tau,d=125+rand()*160;
      oval(ctx,Math.cos(a)*d,Math.sin(a)*d,rand()*1.8+.35,rand()*1.5+.5,glow+'aa');
    }
    ctx.restore();
  }
  return {show,thumbnail};
})();
