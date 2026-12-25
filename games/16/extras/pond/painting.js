/* Painted once per scene, except for the fish, surface glints and playable lilies. */
const PondPainting = (() => {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos;
  const scenes = [
    {
      name: 'Moonrise', seed: 563,
      ink: ['#061226', '#0d2543', '#14516b', '#267d87', '#87c9b9'],
      cloud: '#716cb7', light: '#ffe6ad', sky: '#8acadd', ripple: '#abeff5',
      petals: [2,0,1,1,2,0,0,1], tilt: 0, speed: 68, chord: 0
    }, {
      name: 'Wisteria', seed: 737,
      ink: ['#100f27', '#29234c', '#574375', '#926386', '#dcac9e'],
      cloud: '#4762a2', light: '#ffcbad', sky: '#ffc0ba', ripple: '#ffcee3',
      petals: [1,2,0,0,1,2,1,2], tilt: 1, speed: 56, chord: 1
    }, {
      name: 'Jade mist', seed: 115,
      ink: ['#061924', '#063135', '#0e5c57', '#518e71', '#b6d59a'],
      cloud: '#50629f', light: '#ffdda2', sky: '#c4e7a5', ripple: '#dbffc0',
      petals: [0,1,2,1,0,1,2,0], tilt: 2, speed: 76, chord: 2
    }, {
      name: 'Starfall', seed: 991,
      ink: ['#080e28', '#151e4e', '#294783', '#4b78ad', '#bbbee0'],
      cloud: '#aa647d', light: '#e0edff', sky: '#aca5f2', ripple: '#c4d6ff',
      petals: [1,2,1,2,0,1,2,0], tilt: 3, speed: 88, chord: 3
    }
  ];
  const blooms = [
    ['#882967','#e45b8b','#ff9cb3','#ffd0ce','#fff0e4'],
    ['#b95652','#e7a668','#ffe1a2','#fff1d2','#fffff3'],
    ['#633980','#a57cd3','#c7b1f1','#e7d8ff','#fff3ff']
  ];
  const leaves = [
    ['#0b303d','#176258','#428972','#9dbc84'],
    ['#0d364a','#205568','#398982','#84c7a6'],
    ['#08283a','#11505c','#20737b','#64a895'],
    ['#10283e','#193c5a','#325d74','#69a69a'],
    ['#091e32','#0e3544','#164c50','#40806b']
  ];
  const rand = seed => () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const clamp = (x, a, b) => Math.min(b, Math.max(x, a));
  const mix = (a,b,f) => a+(b-a)*f;
  const rgb = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const fade = (hex, a) => hex + Math.round(255*clamp(a,0,1)).toString(16).padStart(2,'0');
  function canvas(w,h,ratio = 1) {
    const can = document.createElement('canvas');
    can.width = Math.ceil(w*ratio);
    can.height = Math.ceil(h*ratio);
    const c = can.getContext('2d');
    c.scale(ratio,ratio);
    return c;
  }
  function grad(g,colors) {
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function line(c,x,y,u,v,col,width = 1) {
    c.strokeStyle = col; c.lineWidth = width;
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke();
  }
  function dot(c,x,y,r,col,ry = r,rot = 0) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x,y,r,ry,rot,0,TAU); c.fill();
  }
  function glow(c,x,y,r,col,alpha = 1,flatten = 1) {
    c.save(); c.translate(x,y); c.scale(1,flatten);
    const g = grad(c.createRadialGradient(0,0,0,0,0,r),[fade(col,alpha),fade(col,alpha*.3),fade(col,0)]);
    c.fillStyle = g; c.fillRect(-r,-r,r*2,r*2); c.restore();
  }
  function star(c,x,y,r,col) {
    c.save(); c.translate(x,y); c.scale(r*.68,r); c.fillStyle = col;
    c.beginPath(); c.moveTo(0,-1);
    for(let i=0;i<4;i++){ c.quadraticCurveTo(.04,-.04,1,0); c.rotate(PI/2); }
    c.fill(); c.restore();
  }

  // A low-resolution field of translucent pigment. Distortion keeps the brush edges irregular.
  function pigment(c,w,h,scene,mx,my) {
    const W = Math.min(780,Math.round(w*.65)), H = Math.min(680,Math.round(h*.65));
    const paint = canvas(W,H), pixels = paint.createImageData(W,H), data = pixels.data;
    const random = rand(scene.seed), field = new Float32Array(256*256);
    for (let i=0;i<field.length;i++) field[i] = random()-.5;
    const noise = (x,y) => {
      const px = Math.floor(x), py = Math.floor(y);
      let fx = x-px, fy = y-py;
      fx *= fx*(3-2*fx); fy *= fy*(3-2*fy);
      const ix = px&255, iy = (py&255)*256, jx = (px+1)&255, jy = ((py+1)&255)*256;
      return mix(mix(field[iy+ix],field[iy+jx],fx),mix(field[jy+ix],field[jy+jx],fx),fy);
    };
    const colors = scene.ink.map(rgb);
    const warp = Math.min(1.7,Math.max(.7,w/h));
    for (let py=0,idx=0;py<H;py++) {
      const y = py/H, v = y*6;
      for (let px=0;px<W;px++) {
        const x = px/W, u = x*7*warp, d = (x-.52)*1.48, e = (y-.49)*1.55;
        const wash = noise(u*.48,v*.65), scumble = noise(u*3.1,v*3.7);
        const q = u+wash*.9+scumble*.21, p = v+noise(u*.6+9,v*.6)*.8+scumble*.17;
        const stipple = noise(q*8,p*9)*.13 + noise(u*19,v*27)*.11 + (random()-.5)*.084;
        const pool = Math.exp(-((x-mx/w)**2*27 + (y-my/h-.08)**2*8));
        const texture = noise(q,p)*.68+noise(q*1.9,p*2.35)*.39+scumble*.24+stipple;
        const t = clamp(1.94 - (d*d+e*e)*1.94 + texture + pool*.81 + wash*.55 + noise(u*.44,v*6)*.13,0,3.98);
        const i = t|0, f = t-i;
        for(let k=0;k<3;k++) data[idx++] = mix(colors[i][k],colors[i+1][k],f);
        data[idx++] = 255;
      }
    }
    paint.putImageData(pixels,0,0);
    c.drawImage(paint.canvas,0,0,w,h);
    glow(c,w*.73,h*.35,w*.48,scene.cloud,.35,.72);
    glow(c,w*.18,h*.66,w*.4,scene.ink[3],.3,.82);
  }

  // Refracted moon with bands of missing pigment at the waterline.
  function moon(c,mx,my,r,scene,random) {
    const {light,sky,tilt} = scene;
    glow(c,mx,my,r*5.2,sky,.31);
    glow(c,mx,my,r*2.7,light,.56);
    glow(c,mx,my,r*1.55,light,.57);
    const m = canvas(r*2+8,r*2+8,2);
    m.translate(r+4,r+4);
    dot(m,0,0,r,grad(m.createLinearGradient(0,-r,0,r),['#fffde8','#fff3c8',light,sky]));
    m.save(); m.clip();
    for(let i=0;i<96;i++){
      const x = (random()*2-1)*r, y = (random()*2-1)*r;
      dot(m,x,y,(.03+random()*.23)*r,random()<.58?'#8182910c':'#ffffff18');
    }
    m.restore();
    if(tilt===1 || tilt===3) {
      m.globalCompositeOperation = 'destination-out';
      dot(m,tilt===1?r*.39:-r*.73,-r*.45,r*.96,'#000');
      m.globalCompositeOperation = 'source-over';
    }
    c.save(); c.translate(mx,my);
    let offset = 0;
    for(let j=0;j<m.canvas.height;j+=2){
      const k = j/m.canvas.height;
      if(k>.66 && random() < (k-.66)*1.42) continue;
      if(j%6===0) offset = (random()-.5)*(.6 + 43*Math.max(0,k-.56));
      const x = offset+sin(j*.21)*.48;
      c.drawImage(m.canvas,0,j,m.canvas.width,2,-r-4+x,j*.5-r-4,m.canvas.width*.5,1.15);
    }
    c.lineCap = 'round';
    for(let i=0;i<164;i++){
      const depth = random()**1.65;
      const y = r*(.55+depth*4.6), width = (.06+random()**2*.78)*(1-depth*.55)*r;
      const x = (random()+random()-1)*r*(1.6+depth*1.3);
      const color = random()>.5?light:'#ffffe2';
      line(c,x-width*.5,y,x+width*.5,y+random()-.5,fade(color,(1-depth)*(.12+random()*.57)),.3+random()*1.7);
    }
    c.restore();
  }
  function waterlines(c,x,y,r,col,amount,random) {
    c.save(); c.translate(x,y); c.scale(1,.7); c.lineCap='round';
    for (let i=0; i<amount; i++) {
      const a = random()*TAU, len = .22+random()*1.3;
      c.beginPath(); c.ellipse(0,0,r*(.9+random()*.27),r*(.78+random()*.4),0,a,a+len);
      c.lineWidth = .4+random()*.7; c.strokeStyle = fade(col,.07+random()*.25); c.stroke();
    }
    c.restore();
  }
  function skyDust(c,w,h,size,scene,random) {
    c.lineCap = 'round';
    const count = Math.floor(Math.min(3000, (850+w*h*.00125)));
    for(let i=0;i<count;i++){
      const x = random()*w, y = random()*h, q = random();
      const bright = random()<.48;
      const color = bright ? scene.sky : '#000c24';
      line(c,x,y,x+size*(.04+q*q*.78),y+(random()-.5)*1.4,fade(color,.022+random()*.07),.45+random()*1.3);
    }
    const motes = Math.min(540, Math.round(140+w*h*.00025))*(scene.tilt===3?1.5:1);
    for(let i=0;i<motes;i++) {
      const x = random()*w, y = random()*h, a = random();
      const col = random()<.63 ? '#fff1be' : '#bdecff';
      const r = .3+a**3*1.3;
      if(a>.89) glow(c,x,y,r*5,col,.28);
      if(a>.963) star(c,x,y,2.4+random()*3.8,fade(col,.94));
      else dot(c,x,y,r,fade(col,.14+random()*.63));
    }
  }

  // A miniature landscape for the scene selector.
  function miniature(target,scene) {
    const c = target.getContext('2d'), {ink,light,tilt} = scene, random = rand(scene.seed);
    c.save(); c.scale(target.width/100,target.height/100);
    c.fillStyle = grad(c.createLinearGradient(0,0,0,100),[ink[1],ink[3],ink[2],ink[0]]);
    c.fillRect(0,0,100,100);
    glow(c,54,34,32,light,.55);
    dot(c,54,34,15,light);
    for(let j=0;j<2;j++) {
      c.beginPath(); c.moveTo(0,65);
      for(let x=0;x<=100;x+=4) c.lineTo(x,49+j*7+sin(x*.07+tilt)*4-13*cos(x*.063)+random()*5);
      c.lineTo(100,65); c.fillStyle = ink[1-j]; c.fill();
    }
    for(let i=0;i<24;i++) {
      const y = 62+random()*34, x = 56+(random()-.5)*(y-41);
      line(c,x-4,y,x+random()*8,y,fade(light,random()*.85),1.6);
    }
    for(let i=0;i<12;i++) dot(c,random()*100,random()*40,1.1,'#fffae7ad');
    c.restore();
  }
  function pad(c,x,y,r,angle,palette,random,dark = false) {
    c.save(); c.translate(x,y);
    const [deep,base,mid,edge] = leaves[palette];
    if(!dark) {
      glow(c,2,r*.18,r*1.35,'#000719',.72,.79);
      waterlines(c,0,0,r*1.15,'#96ccbc',5,random);
    }
    c.scale(r/60,r/60*(.71+random()*.17)); c.rotate(angle);
    const rim = new Path2D(), start = .12+random()*.17;
    rim.moveTo(2,0);
    const n = Math.round(42+random()*11);
    for(let i=0;i<=n;i++) {
      const t = start+(TAU-start*1.4)*i/n;
      const radius = 58+sin(t*3)*2.1+cos(t*6)*1.8+random()*2;
      rim.lineTo(radius*cos(t),radius*sin(t));
      const a = t+TAU/n*.42;
      if(i<n && random()>.66) rim.lineTo((radius-1-random()*3.4)*cos(a),(radius-1-random()*3.4)*sin(a));
    }
    rim.closePath();
    c.save(); c.translate(2,3.8); c.fillStyle = '#06172bcb'; c.fill(rim); c.restore();
    const nx = sin(angle)*38, ny = cos(angle)*36;
    c.fillStyle = grad(c.createLinearGradient(-nx,-ny,nx,ny),[mid,base,deep]);
    c.fill(rim); c.save(); c.clip(rim);
    glow(c,-nx*.65,-ny*.65,57,edge,.24);
    for(let i=0;i<34;i++){
      const radius = 11+random()*52, a = random()*TAU;
      dot(c,cos(a)*radius,sin(a)*radius,2+random()*13,fade([base,deep,mid,edge][i%4],.035+random()*.15),3+random()*8,a);
    }
    const branches = dark?9:14;
    for(let i=0;i<branches;i++) {
      const a = TAU*i/branches+random()*.12;
      c.save(); c.rotate(a);
      c.strokeStyle = fade(edge,random()*.17+.16); c.lineWidth = .65+random()*.54;
      const bend = random()*6-3;
      c.beginPath(); c.moveTo(-2,0); c.quadraticCurveTo(35,bend,58,0); c.stroke();
      for(let j=0;j<4;j++) {
        const d = 13+j*9;
        line(c,d,bend*.42,d+9+random()*6,(j%2?1:-1)*d*.21,fade(edge,.14),.52);
      }
      c.restore();
    }
    for(let i=0;i<28;i++) {
      const a = random()*TAU, rr = 27+random()*32;
      dot(c,cos(a)*rr,sin(a)*rr,.28+random()*1.14,fade(random()<.7 ? edge:deep,random()*.53));
    }
    if(!dark && r>15) {
      for(let i=0;i<5;i++){
        const a = random()*TAU, rr = 26+random()*21, sz = 1+random()**3*3.1;
        const u = cos(a)*rr, v = sin(a)*rr;
        dot(c,u+1,v+1,sz,'#03162ba1');
        dot(c,u,v,sz,grad(c.createLinearGradient(u,v-sz,u,v+sz),['#3d8490','#b1e6cf']));
        dot(c,u-sz*.35,v-sz*.4,sz*.36,'#efffde');
      }
    }
    c.restore();
    c.strokeStyle = grad(c.createLinearGradient(-nx,-ny,nx,ny),[fade(edge,.83),fade(edge,.31),fade(deep,.9)]);
    c.lineWidth = 1.15; c.stroke(rim); c.restore();
  }

  function bloom(type,seed) {
    const random = rand(seed), c = canvas(160,160,1.75);
    const [heart,low,mid,tip,high] = blooms[type];
    c.translate(80,85);
    glow(c,0,4,73,'#020a22',.84,.85);
    c.scale(1,.83);
    for(let level=0;level<3;level++){
      const count = [13,10,8][level];
      c.translate(0,-2.8);
      for(let i=0;i<count;i++) {
        c.save(); c.rotate(TAU*(i+random()*.29)/count+level*.44);
        const length = [60,46,32][level]*(.85+random()*.25), width = length*(.22+level*.046+random()*.055);
        const bend = (random()-.5)*width*.9;
        const path = new Path2D();
        path.moveTo(0,0);
        path.bezierCurveTo(-width*.94,-length*.17,-width*1.26,-length*.47,bend,-length);
        path.bezierCurveTo(width*1.02,-length*.68,width*1.5,-length*.28,0,0);
        c.save(); c.translate(1,1.8); c.fillStyle = fade(heart,.45); c.fill(path); c.restore();
        c.fillStyle = grad(c.createLinearGradient(-width*.25,-2,width*.31,-length),[heart,low,random()<.38?tip:mid,tip,high]);
        c.fill(path);
        c.save(); c.clip(path);
        c.fillStyle = grad(c.createLinearGradient(-width,0,width,0),[fade(high,.61),fade(high,.06),fade(heart,.32)]);
        c.fillRect(-width,-length,width*2.15,length);
        for(let v=-3;v<=3;v++) {
          const u = v*width*.26;
          c.strokeStyle = fade(v%2?high:low,.13+random()*.19);
          c.lineWidth = .44+random()*.39; c.beginPath(); c.moveTo(0,-1);
          c.bezierCurveTo(u,-length*.36,u+bend*.55,-length*.62,bend,-length); c.stroke();
        }
        c.restore();
        c.lineWidth = .8; c.strokeStyle = fade(high,.79); c.stroke(path);
        c.restore();
      }
    }
    dot(c,0,0,16,grad(c.createRadialGradient(0,-2,2,0,0,16),['#ffe28a','#eda23d','#b85629']));
    for(let i=0;i<38;i++){
      const a = i*2.4, radius = 3+14*Math.sqrt(i/38), len = radius*(.9+random()*.32);
      const x = cos(a)*len, y = sin(a)*len;
      line(c,x*.42,y*.42,x,y,'#ffc86b',1.25);
      dot(c,x+.2,y+.5,1.85,'#d25c27a6');
      dot(c,x,y,1+random(),i%3?'#ffe272':'#fffad3',1.5,a);
    }
    glow(c,-3,-5,25,'#fff69c',.48);
    return c.canvas;
  }

  function stem(c,x,y,angle,length,color,random) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(length/160,length/160);
    c.strokeStyle = color; c.lineWidth=1.6;
    c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(38,-24,87,-13,149,7); c.stroke();
    for(let i=0;i<12;i++){
      c.save();
      const f = i/12;
      c.translate(9+f*128, -sin(f*PI)*11+f*7-4);
      c.rotate((i%2===0?-1:1)*(.35+random()*.78)+.24*f);
      const w = 3+random()*4, l = (35+random()*40)*(1-f*.52);
      c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(l*.48,-w*2,l,-4);
      c.quadraticCurveTo(l*.42,w*1.35,0,0);
      c.fillStyle = grad(c.createLinearGradient(0,0,l,-4),[color,fade(color,.43)]);
      c.fill(); line(c,0,0,l*.8,-4,'#87cfb61e',.7);
      c.restore();
    }
    c.restore();
  }
  function border(c,w,h,s,random) {
    const anchors = [[-.015,.32,1.18],[.03,.82,1.15],[.21,1,.91],[.95,.77,1.03],[1,.25,.96],[.8,0,.81]];
    c.save();
    for(const [x,y,size] of anchors) {
      const n = w<650?5:9;
      for(let i=0;i<n;i++) {
        const radius = (i<2 ? .92+random()*.58 : .18+random()*.61)*s*size;
        c.globalAlpha = .39+random()*.46;
        pad(c,w*x+(random()-.5)*s*3,h*y+(random()-.5)*s*2.6,radius,random()*TAU,3+Math.floor(random()*2),random,true);
      }
    }
    c.globalAlpha = .66;
    for(let i=0;i<11;i++) {
      const l = s*(1.63+random()*2.2);
      stem(c,w*(.69+random()*.32),-19,1+random()*1.2,l,i%2?'#07182c':'#081e2f',random);
      stem(c,-16,h*(.67+random()*.36),-.28-random()*.93,l,i%2?'#081a2e':'#143a41',random);
      if(i<5) stem(c,w+14,h*(.82+random()*.23),3.7+random()*.5,l,'#061b2b',random);
    }
    c.restore();
  }

  // Koi painted in profile as seen from above. The tail has its own moving joint.
  function koi(type) {
    const random = rand(411+type*97);
    const g = canvas(180,120,1.75);
    const [shadow,orange,gold,cream] = type
      ? ['#9a4933','#dd7240','#f6ac63','#ffe3ad']
      : ['#b23921','#f27036','#ffab58','#fff4d7'];
    g.translate(91,60);
    for(const side of [-1,1]) {
      g.save(); g.scale(1,side);
      for(const [x,y,d] of [[24,14,1],[-19,7,.6]]) {
        g.save(); g.translate(x,y); g.scale(d,d);
        g.beginPath(); g.moveTo(4,-3); g.bezierCurveTo(1,8,-14,23,-30,18);
        g.bezierCurveTo(-20,14,-28,3,-8,-4); g.closePath();
        g.fillStyle = grad(g.createLinearGradient(0,0,-29,20),[fade(gold,.95),fade(cream,.61),fade(cream,.07)]); g.fill();
        for(let i=0;i<8;i++){
          g.strokeStyle = fade(cream,.41); g.lineWidth = .55;
          g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(-14,i*1.21,-21-i,6+i*1.58); g.stroke();
        }
        g.restore();
      }
      g.restore();
    }
    const outline = new Path2D('M69 0 C68 -9 55 -17 32 -18 C3 -20 -10 -10 -32 -8 Q-46 -7 -53 -13 L-56 -6 C-43 3 -22 5 -9 10 C20 23 48 19 63 10 Q69 5 69 0Z');
    g.fillStyle = grad(g.createLinearGradient(0,-18,0,18),[type?orange:'#ae8f85',cream,type?gold:cream,type?orange:'#ffe3c3',shadow]);
    g.fill(outline); g.save(); g.clip(outline);
    for (const [x,y,r] of (type?[[51,4,8],[21,-16,11],[0,9,10],[-34,-7,7]]:[[44,-5,13],[25,7,8],[2,-9,12],[-19,1,7],[-46,-9,5]])){
      const color = type?cream:orange;
      for(let j=0;j<8;j++){
        const u = (random()-.5)*r, v = (random()-.5)*r;
        dot(g,x+u,y+v,r*(.4+random()*.38),fade(color,.38+random()*.51),r*(.43+random()*.45));
      }
      if(!type) dot(g,x+2,y-2,r*.71,fade(shadow,.43),r*.76);
    }
    for(let i=0;i<18;i++) {
      for (let j=-3;j<=3;j++) {
        const x = 33-i*5+(j%2)*2.5, y = j*4.85;
        g.beginPath(); g.arc(x,y,3.35,PI*.7,PI*1.3);
        g.strokeStyle = fade(i%2?cream:shadow,.18+random()*.24); g.lineWidth = .54; g.stroke();
      }
    }
    g.fillStyle = fade(cream,.57);
    g.beginPath(); g.moveTo(30,0); g.quadraticCurveTo(6,-6,-27,-3);
    g.quadraticCurveTo(-4,-6,16,-7); g.fill();
    g.restore();
    for (const side of [-1,1]){
      g.save(); g.scale(1,side);
      dot(g,56,-10.1,2.44,shadow,1.6,.47);
      dot(g,56.6,-10.35,1.73,'#211d32',1.25,.47);
      dot(g,57,-10.7,.64,'#fffedf');
      g.strokeStyle = fade(cream,.66); g.lineWidth = .83;
      g.beginPath(); g.moveTo(66,-3); g.quadraticCurveTo(71,-7,68,-13); g.stroke();
      g.restore();
    }
    return g.canvas;
  }
  function swim(c,sprite,x,y,size,angle,tail,type) {
    c.save(); c.translate(x,y); c.scale(size/155,size/155);
    dot(c,1,7,66,'#03102333',19,angle+.09);
    c.rotate(angle);
    c.save(); c.translate(-50,-9); c.rotate(tail+.18);
    c.fillStyle= grad(c.createLinearGradient(0,0,-44,0),[type?'#f7b672':'#ffedd4',type?'#ffcd87ad':'#ffe6c997','#ffeece1a']);
    c.beginPath(); c.moveTo(5,-3); c.bezierCurveTo(-12,-5,-18,-28,-48,-22);
    c.bezierCurveTo(-34,-16,-31,-5,-24,0); c.bezierCurveTo(-33,4,-33,14,-46,19);
    c.bezierCurveTo(-15,21,-11,5,4,4); c.fill();
    for(let j=0;j<14;j++){
      const l = j-6.5;
      line(c,1,l*.44,-23-Math.abs(l)*3.1,l*3.1,'#ffecce62',.62);
    }
    c.restore(); c.drawImage(sprite,-91,-60,180,120); c.restore();
  }
  // Distances are measured in pad radii. The same ellipse drives the wave and its collisions.
  const squash = .755;
  const wide = [
    [.109,.645,.89], [.19,.197,1.12], [.317,.902,.81], [.391,.427,.79],
    [.574,.627,.82], [.69,.903,1.12], [.791,.203,.99], [.887,.563,.9]
  ];
  const narrow = [
    [.144,.575,.91], [.204,.147,1.03], [.269,.873,.83], [.363,.37,.79],
    [.529,.678,.85], [.724,.908,1.12], [.775,.215,1.05], [.86,.522,.82]
  ];
  const drops = [
    [.283,.48,2.52,1.1],[.502,.802,2.12,2.7],[.71,.41,2.02,.08],[.9,.8,1.15,1.29],
    [.086,.305,1.18,1.7]
  ];
  function rings(c,x,y,r,alpha,shade,variant,scale) {
    if(r < .6 || alpha < .003) return;
    c.save(); c.translate(x,y); c.scale(1,squash);
    c.globalAlpha = alpha;
    const width = Math.min(1.45,Math.max(.75,scale/55));
    const a = variant*.957, u = cos(a)*r, v = sin(a)*r;
    const g = grad(c.createLinearGradient(-u,-v,u,v),[
      fade(shade,.87),fade(shade,.32),fade(shade,.68),fade(shade,.22),fade(shade,.85)
    ]);
    c.strokeStyle = g; c.lineCap = 'round';
    for(let i=0;i<3;i++) {
      const radius = r*(1-i*.205);
      c.globalAlpha = alpha*(1-i*.22);
      c.lineWidth = width*(i===0?1.52:1);
      c.beginPath(); c.arc(0,0,radius,0,TAU); c.stroke();
      c.globalAlpha = alpha*.7;
      c.lineWidth = width*.84;
      for(let j=0;j<4;j++) {
        const d = a+j*1.52+i*1.23;
        c.beginPath(); c.arc(0,0,radius*(j%2 ? .968 : 1.034),d,d+.25+.6*Math.abs(cos(d*5))); c.stroke();
      }
    }
    c.globalAlpha = alpha*.93;
    for(let j=0;j<6;j++){
      const b = a*9+j*2.39, d = (1-.205*(j%3))*r;
      dot(c,d*cos(b),d*sin(b),width*(j===0?2:1.28),'#fffce3');
    }
    c.restore();
  }

  class Painting {
    constructor(wash,surface) {
      this.wash = wash; this.surface = surface;
      this.pads = []; this.lilies = []; this.fish = [koi(0),koi(1)];
    }
    arrange(w,h,top,bottom,index) {
      const scene = this.scene = scenes[index];
      const ratio = Math.min(window.devicePixelRatio || 1,1.8,Math.sqrt(2950000/(w*h)));
      for(const can of [this.wash,this.surface]) {
        can.width = Math.round(w*ratio); can.height = Math.round(h*ratio);
        can.getContext('2d').setTransform(ratio,0,0,ratio,0,0);
      }
      this.w = w; this.h = h;
      this.portrait = w < h*.95;
      const span = this.span = Math.max(70,bottom-top);
      this.top = top;
      const s = this.unit = Math.max(17,Math.min(w*(this.portrait ? .089 : .054),span*(this.portrait ? .094 : .118),90));
      const mx = w*(this.portrait ? .52 : .53), my = top+span*(this.portrait ? .095 : .12);
      const positions = this.portrait?narrow:wide;
      const random = rand(scene.seed+359);
      this.lilies = positions.map(([rx,ry,scale],i)=>{
        const x = w*rx, y = top+span*ry, r = scale*s*.85;
        const padRandom = rand(785+i*117);
        const pads = canvas(420,420,1.05);
        const angle = [2.4,.91,3.8,.15,1.78,-.06,2.88,-1.85][i];
        pads.translate(210,210);
        const add = (distance,angle,size,palette) => {
          pad(pads,cos(angle)*distance,sin(angle)*distance*.83,size,padRandom()*TAU,palette,padRandom);
        };
        add(72,angle-1.42,37,(i+2)%4);
        add(128,angle+.36,22,(i+1)%3);
        add(145,angle-.2,12,(i+2)%2);
        add(81,angle+.01,60,i%3);
        add(22,angle+2.7,66,(i+1)%3);
        return {x,y,r,pads:pads.canvas,flower:bloom(scene.petals[i],i*579+scene.seed),last:-1000};
      });
      const c = this.wash.getContext('2d');
      pigment(c,w,h,scene,mx,my);
      skyDust(c,w,h,s,scene,random);
      const branches = rand(scene.seed+120);
      border(c,w,h,s,branches);
      // The darkness under the overhanging branches frames the open water.
      const shade = c.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'#000b21a8'); shade.addColorStop(.21,'#00122900');
      shade.addColorStop(.66,'#00112600'); shade.addColorStop(1,'#00091cbb');
      c.fillStyle = shade; c.fillRect(0,0,w,h);
      moon(c,mx,my,s*(this.portrait ? .77 : .66),scene,random);
      this.dust = Array.from({length:Math.min(66,Math.round(w*h/16000)+12)},()=>({
        x: random()*w, y: random()*h, r: random()**2*4.8+.55, phase:random()*TAU
      }));
      this.shine = [];
      for(let i=0;i<24;i++) {
        const depth = random()*3.05;
        this.shine.push({x:mx+(random()+random()-1)*s*(1+depth*.28),y:my+s*(.73+depth),length:s*random()*.35,phase:random()*TAU});
      }
    }
    draw(time,beat,waves,idle,reduced) {
      const {unit:s,top,span,w,h,scene,portrait} = this, c = this.surface.getContext('2d');
      const t = reduced?0:time;
      c.clearRect(0,0,w,h);
      for(const bit of this.shine) {
        const x = bit.x+sin(t*.88+bit.phase)*4;
        line(c,x-bit.length/2,bit.y,x+bit.length/2,bit.y,fade(scene.light,.28+.26*sin(t*1.7+bit.phase)),1.2);
      }
      // The two koi circle on opposite sides of the reflected moon.
      for(let i=0;i<2;i++){
        const phase = t*(i ? .085 : .072)+(i ? 2.16 : .91);
        const px = portrait ? (i ? .676 : .304) : (i ? .705 : .256);
        const py = portrait ? (i ? .39 : .684) : (i ? .556 : .59);
        const rx = Math.min(w*.081,s*(portrait?1.05:1.66)), ry = Math.min(span*.125,s*1.2);
        const x = px*w + cos(phase)*rx, y = top+span*py-sin(phase)*ry;
        const heading = Math.atan2(-cos(phase)*ry,-sin(phase)*rx);
        c.globalAlpha = .93;
        swim(c,this.fish[i],x,y,s*(i?1.93:2.51),heading+sin(t*1.67+i)*.07,sin(t*2.02+i)*.33,i);
        c.globalAlpha = 1;
      }
      for(const l of this.lilies){
        const dim = l.r*5.57;
        c.drawImage(l.pads,l.x-dim/2,l.y-dim/2,dim,dim);
      }
      if(idle) {
        drops.forEach(([rx,ry,size,offset],i)=>{
          const phase = t*.61+offset;
          const x = (portrait ? [.24,.46,.74,.91,.11][i] : rx)*w;
          const y = top+span*(portrait?[.708,.5,.369,.778,.283][i]:ry);
          rings(c,x,y,s*(size+sin(phase)*.24),.58+cos(phase)*.16,i===1?scene.light:scene.ripple,i+1,s);
        });
      }
      for(const wave of waves) {
        const {x,y,r,fade:amount,id} = wave;
        const color = id%3===0?scene.light:scene.ripple;
        rings(c,x*w,y*h,r*s,amount*(reduced ? .65 : 1),color,id,s);
        glow(c,x*w,y*h,s*.5,color,.63*Math.max(0,1-r/1.2));
      }
      this.lilies.forEach((l,i)=>{
        const hit = Math.max(0,1-(beat-l.last)/1.35);
        const y = l.y+(reduced?0:sin(t*.68+i*4.23)*s*.027);
        if(hit>0) {
          glow(c,l.x,y,l.r*(1.55+(1-hit)*.8),scene.light,hit*.87);
          for(let j=0;j<7;j++){
            const angle = j*TAU/7+1.6*i;
            const r = l.r*(.79+(1-hit)*1.12);
            star(c,l.x+cos(angle)*r,y+sin(angle)*r*.84,hit*6,fade('#fff6b8',hit));
          }
        }
        const dim = l.r*2.55*(1+(reduced?0:hit**3*.123));
        c.drawImage(l.flower,l.x-dim/2,y-dim*.53,dim,dim);
        if(hit>0) glow(c,l.x,y-l.r*.12,l.r*.78,'#ffffcb',hit*.87);
      });
      for(const {x,y,r,phase} of this.dust) {
        const k = .48+.42*sin(t*1.1+phase);
        const u = x+sin(t*.32+phase)*4.8, v = y+cos(t*.45+phase)*3.1;
        if(r>2.9) {
          glow(c,u,v,r*3.1,scene.light,k*.36);
          star(c,u,v,r,fade('#fff5c3',k));
        } else dot(c,u,v,r*.67,fade(scene.light,k));
      }
    }
  }
  return { Painting, scenes, miniature, squash };
})();
