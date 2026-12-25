// The same sky is charted, surveyed and eventually settled across the ages.
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const {sin, cos, sqrt, min, max} = Math;
  const systems = [
    ['Hearth',   .306, .558],
    ['Shallows', .507, .444],
    ['Tern',     .632, .680],
    ['The Wake', .819, .476],
    ['Cinder',   .155, .334],
    ['Choir',    .354, .257]
  ];
  const routes = [[0,1,-1], [1,2,1], [2,3,1], [0,4,-1], [4,5,-1], [1,5,1], [1,3,-1], [0,2,1]];
  window.SilenceRoutes = routes;
  const cream = '#fff0bd', gold = '#edbd76', jade = '#86ead6', ember = '#fc9963';
  const ink = '#061a25';

  // Independent streams keep the stars fixed when a new layer of the chart appears.
  function stream(seed) {
    let n = seed | 0;
    return () => {
      n = (n + 0x9e3779b9) | 0;
      let a = Math.imul(n ^ (n >>> 16), 0x7feb352d);
      a = Math.imul(a ^ (a >>> 15), 0x846ca68b);
      return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
    };
  }

  function river(x) {
    return .765 - .49*x + .065*sin(6.7*x+2.4) + .038*sin(12*x-1);
  }

  // A small fixed plate of turbulent ink. Reuse it across moves and resizes, even
  // on a high-density screen. All linework and lettering stay at canvas resolution.
  let plate, plateSeed;
  function firmament(seed) {
    if (plate && plateSeed === seed) return plate;
    const random = stream(seed ^ 0xc52ba1);
    const lattice = new Float32Array(256*256);
    for (let i=0; i<lattice.length; i++) lattice[i] = random()*2-1;
    function noise(x,y) {
      const i = Math.floor(x), j = Math.floor(y);
      const a = i&255, b = (i+1)&255, c = (j&255)<<8, e = ((j+1)&255)<<8;
      x -= i;
      y -= j;
      x *= x*(3-2*x);
      y *= y*(3-2*y);
      return (1-y)*((1-x)*lattice[c+a]+x*lattice[c+b]) +
        y*((1-x)*lattice[e+a]+x*lattice[e+b]);
    }

    const map = document.createElement('canvas');
    const width = map.width = 768, height = map.height = 544;
    const paint = map.getContext('2d');
    const photo = paint.createImageData(width,height), pixels = photo.data;
    const axis = new Float32Array(width);
    for (let x=0; x<width; x++) axis[x] = river(x/width);
    for (let j=0,k=0; j<height; j++) {
      const y = j/height;
      for (let i=0; i<width; i++,k+=4) {
        const x = i/width;
        const wide = noise(x*5,y*4);
        const u = x*9+.58*noise(x*5+23,y*4);
        const v = y*7+.72*wide;
        const wind = noise(u,v), drift = noise(u*2.15,v*2.15);
        const curls = noise(u*4.3+.38*drift,v*4.3+.46*wind);
        const dust = noise(u*9,v*9)*.58+noise(u*18,v*18)*.29+noise(u*37,v*37)*.13;
        const t = y-axis[i]+.071*wind+.041*drift+.019*curls+.012*dust;
        const cloud = .59+.27*wide+.28*drift+.19*curls+.23*dust;
        const gas = 1/(1+45*t*t), spray = 1/(1+310*t*t);
        const dark = t-.018-.033*wind-.016*curls;
        const fold = t+.047+.019*drift+.012*dust;
        const shadow = 1-.78/(1+1550*dark*dark);
        const light = max(0,cloud*(.56*gas+.46*spray+.57/(1+1140*fold*fold))*shadow);
        const copper = max(0,min(1,.27+.44*noise(u*.55+5,v*.48)+.48*wind+.28*drift+.4*x));
        const glint = light*light*33;
        const edge = 1.05-.97*((x-.51)**2+(y-.45)**2);
        const fleck = (random()+random()-1)*6;
        const depth = edge*(.85+.22*wide+.15*drift+.12*dust);
        pixels[k]   = 3+7*depth+light*(14+178*copper)+glint+fleck;
        pixels[k+1] = 9+38*depth+light*(103+13*copper)+glint+fleck;
        pixels[k+2] = 18+44*depth+light*(101-46*copper)+glint+fleck;
        pixels[k+3] = 255;
      }
    }
    paint.putImageData(photo,0,0);
    plateSeed = seed;
    plate = map;
    return map;
  }

  window.SilenceAtlas = function(ctx, w, h, s) {
    const anchors = systems.map(([,x,y],i) => ({x, y, id:String(i)}));
    if (!(w > 0 && h > 0)) return anchors;
    const d = min(w,h), unit = max(.66, min(1.6, d/600));
    const era = s.step, space = era >= 7;
    const surveyed = new Set((s.surveyed || []).map(Number));
    const settled = new Set(s.settled || [0]);
    const selected = s.target == null ? -1 : Number(s.target);
    const points = anchors.map(p => [p.x*w, p.y*h]);
    const grain = stream(s.seed);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,w,h);
    ctx.clip();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.setLineDash([]);

    function fill(color, alpha=1) {
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.fill();
    }
    function stroke(color, width, alpha=1) {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    function disc(x,y,r,color,a) {
      ctx.beginPath();
      ctx.arc(x,y,r,0,tau);
      fill(color,a);
    }
    function oval(x,y,rx,ry,angle,color,width,a,from=0,to=tau) {
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,angle,from,to);
      stroke(color,width,a);
    }
    function line(x,y,x1,y1,color,width,a) {
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x1,y1);
      stroke(color,width,a);
    }
    function halo(x,y,r,color,a) {
      const g = ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);
      g.addColorStop(1,color+'00');
      disc(x,y,r,g,a);
    }
    function gleam(x,y,r,color,a) {
      ctx.beginPath();
      ctx.moveTo(x,y-r);
      ctx.quadraticCurveTo(x,y,x+r*.68,y);
      ctx.quadraticCurveTo(x,y,x,y+r);
      ctx.quadraticCurveTo(x,y,x-r*.68,y);
      ctx.quadraticCurveTo(x,y,x,y-r);
      fill(color,a);
      disc(x,y,r*.155,cream,a);
    }
    function graduations(r,count,length,alpha) {
      for (let k=0; k<count; k++) {
        const x = cos(k*tau/count), y = sin(k*tau/count);
        const a = r-length*(k%6===0 ? 1 : k%3===0 ? .66 : .33);
        line(a*x,a*y,r*x,r*y,k%6 ? gold : cream,k%6 ? .56 : 1,alpha);
      }
    }

    function planisphere() {
      const r = .572*d+.043*(w-d), detail = .14+s.craft*.001;
      ctx.save();
      ctx.translate(.466*w,.489*h);
      ctx.rotate(-.227);
      for (const n of [.956,.975,1,1.008]) {
        oval(0,0,r*n,r*n,0,gold,n===1 ? 1.16 : .57,.41);
      }
      graduations(r,era<2 ? 144 : era<5 ? 216 : 360,r*.027,.61);
      for (let i=0; i<12; i++) {
        ctx.rotate(tau/12);
        disc(0,-.965*r,2.4*unit,ink);
        gleam(0,-.965*r,5.6*unit,cream,.86);
        if (era >= 3 || i%3 === 0) line(0,0,0,-.954*r,gold,.67,detail);
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(0,0,r*.95,0,tau);
      ctx.clip();
      const count = era<2 ? 2 : era<4 ? 3 : 5;
      for (let i=1; i<=count; i++) {
        const f = sin(i*Math.PI/(2*count+2));
        oval(0,0,f*r,r,0,'#e1c88d',.76,detail+.045);
        const a = sqrt(1-f*f)*r;
        oval(0,f*r*1.08,a,.156*a,0,jade,.68,detail+.03);
        oval(0,-f*r*1.08,a,.156*a,0,jade,.68,detail+.03);
      }
      ctx.restore();
      // Ecliptic and the marks at which it crosses the equator.
      oval(0,0,r*1.27,r*.332,-.223,cream,.74,.34);
      oval(0,0,r*1.27,r*.34,-.223,gold,.62,.27);
      for (let k=0; k<18; k++) {
        const a = k*tau/18;
        disc(r*.954*cos(a),r*.954*sin(a),1.3*unit,gold,.79);
      }
      ctx.restore();
    }

    function compass() {
      const r = .117*d, divisions = era<2 ? 48 : era<5 ? 72 : 144;
      ctx.save();
      ctx.translate(.857*w,.787*h);
      halo(0,0,r*1.86,ink,.88);
      disc(0,0,r*1.04,ink,.47);
      for (const f of [.28,.58,.67,.85,.96,1.01]) {
        oval(0,0,f*r,f*r,0,gold,f===.96 ? 1.8*unit : .7,.8);
      }
      graduations(.951*r,divisions,.107*r,.86);
      for (let j=0; j<8; j++) {
        ctx.rotate(tau/8);
        line(0,0,0,-1.23*r,gold,.68,.73);
        const tip = (j%2 ? .72 : 1.135)*r;
        const width = (j%2 ? .073 : .112)*r;
        ctx.beginPath();
        ctx.moveTo(0,-tip);
        ctx.lineTo(-width,-.13*r);
        ctx.lineTo(0,0);
        ctx.lineTo(width,-.13*r);
        ctx.closePath();
        fill('#143e44');
        stroke('#f1c57f',.73,.95);
        ctx.beginPath();
        ctx.moveTo(0,-tip);
        ctx.lineTo(-width,-.13*r);
        ctx.lineTo(0,0);
        fill(j%2 ? '#c28e56' : '#fada91',.99);
        disc(0,-1.23*r,1.24*unit,cream,.76);
        if (era >= 2) {
          ctx.rotate(tau/16);
          gleam(0,-.747*r,r*.055,era>=6 ? jade : cream,.96);
          ctx.rotate(-tau/16);
        }
      }
      if (era >= 4) {
        ctx.rotate(-.91+.145*(era-4));
        oval(0,0,1.136*r,1.136*r,0,gold,1,.95,3.98,5.53);
        oval(0,0,1.206*r,1.206*r,0,gold,.65,.87,3.98,5.53);
        for (const x of [-.033*r,.033*r]) line(x,.51*r,x,-1.29*r,cream,.76,.98);
        for (const y of [-1.22*r,.53*r]) {
          disc(0,y,r*.079,ink);
          oval(0,y,r*.079,r*.079,0,gold,1.3,.97);
          disc(0,y,r*.034,jade);
        }
      }
      disc(0,0,r*.154,ink);
      oval(0,0,r*.147,r*.147,0,cream,.96,.98);
      moon(0,0,r*.105,true);
      ctx.restore();
    }

    function heaven() {
      ctx.globalAlpha = 1;
      ctx.drawImage(firmament(s.seed),0,0,w,h);
      halo(w*.68,h*.21,d*.5,'#307677',.15);
      const mist = stream(s.seed ^ 0xbaff);
      for (let i=0; i<min(5200, w*h/92); i++) {
        const x = mist(), y = river(x)+(mist()+mist()+mist()-1.62)*.122;
        const size = (.3+mist()**3)*unit;
        ctx.fillStyle = i%3 ? '#ffdda3' : '#c1fdec';
        ctx.globalAlpha = mist()**2*.69+.08;
        ctx.fillRect(x*w,y*h,size,size);
      }
      for (let i=0; i<min(3300,w*h/202); i++) {
        const x = w*grain(), y = h*grain(), size = grain()**6;
        const c = grain() < .34 ? '#89e1dc' : cream;
        if (size > .97) {
          halo(x,y,10*unit,c,.18);
          gleam(x,y,(2+grain()*4)*unit,c,.78);
        } else {
          disc(x,y,(.3+size*.92)*unit,c,.22+.6*grain());
        }
      }
    }

    function moon(x,y,r,warm) {
      const g = ctx.createRadialGradient(x-.68*r,y-.58*r,0,x-.68*r,y-.58*r,r*1.65);
      g.addColorStop(0,cream);
      g.addColorStop(.24,warm ? '#eaac68' : '#71c9b9');
      g.addColorStop(.54,warm ? '#783e31' : '#2c6570');
      g.addColorStop(.82,ink);
      disc(x,y,r,g);
      oval(x,y,r,r,0,warm?gold:jade,.7,.88,2.77,5.62);
    }

    // Leave room for the view switcher on narrow screens. Draw the two
    // halves of each ring on opposite sides of the globe.
    function ringedGiant() {
      const compact = max(0,min(1,(550-w)/160));
      const r = d*(.134-.013*compact), tilt = -.39, pitch = .241;
      const gas = stream(s.seed ^ 0x7d37);
      ctx.save();
      ctx.translate((.688+.03*compact)*w,(.211+.035*compact)*h);
      ctx.rotate(tilt);
      halo(-.4*r,-.32*r,r*1.84,'#ee9353',.21);
      halo(.68*r,.62*r,r*1.64,'#3ac2be',.18);
      const belt = ctx.createLinearGradient(-2*r,0,2*r,0);
      belt.addColorStop(0,'#e1c387');
      belt.addColorStop(.17,'#fff0ad');
      belt.addColorStop(.42,'#e5a667');
      belt.addColorStop(.64,'#cf804b');
      belt.addColorStop(.81,'#7c5e4d');
      belt.addColorStop(1,'#e1bd82');
      function rings(near) {
        const from = near ? 0 : Math.PI, to = from+Math.PI;
        const ring = (a,b,c,alpha) => {
          ctx.beginPath();
          ctx.ellipse(0,0,r*b,r*b*pitch,0,from,to);
          ctx.ellipse(0,0,r*a,r*a*pitch,0,to,from,true);
          ctx.closePath();
          fill(c,alpha);
        };
        ring(1.18,2.13,ink,.38);
        ring(1.22,1.48,belt,.31);
        ring(1.49,1.78,belt,.83);
        ring(1.835,2.02,belt,.56);
        ring(2.07,2.095,belt,.93);
        const grit = stream(s.seed ^ 0xeec4);
        for (let i=0; i<49; i++) {
          const a = r*(1.171+.958*grit());
          oval(0,0,a,a*pitch,0,i%3 ? belt : ink,.36+.51*grit(),.32+.54*grit(),from,to);
        }
        for (const a of [1.315,1.49,1.74,1.845,2.02,2.145]) {
          oval(0,0,r*a,r*a*pitch,0,belt,.93*unit,.94,from,to);
        }
        for (let i=0; i<185; i++) {
          const a = from+grit()*Math.PI, distance = (1.17+grit()*1.08)*r;
          disc(cos(a)*distance,sin(a)*distance*pitch,(.23+grit()*.67)*unit,cream,.21+.67*grit());
        }
      }

      rings(false);
      const globe = ctx.createRadialGradient(-.64*r,-.66*r,0,-.64*r,-.66*r,r*1.85);
      globe.addColorStop(0,'#ffecab');
      globe.addColorStop(.23,'#f1b269');
      globe.addColorStop(.48,'#d67543');
      globe.addColorStop(.7,'#99492e');
      globe.addColorStop(.96,'#3c3841');
      disc(0,0,r,globe);
      ctx.save();
      ctx.clip();
      // Each latitude bows towards the viewer. Dark grooves and fine ridges
      // follow the broader wind belts like burin strokes on a copperplate.
      for (let i=0; i<116; i++) {
        const t = (i+.1)/58-1, a = sqrt(1-t*t);
        const phase = sin(t*23+1.6)+.52*sin(t*53);
        const pigment = phase>.25 ? '#fff1b1' : phase<-.3 ? '#632d24' : '#ffd080';
        ctx.beginPath();
        for (let k=0; k<=48; k++) {
          const f = k*Math.PI/48, x = a*cos(f);
          const wave = .009*sin(18*x+t*6)+.004*sin(39*x+4*t)+.002*gas();
          const y = t*.971+a*(pitch*sin(f)+wave);
          if (k) ctx.lineTo(x*r,y*r);
          else ctx.moveTo(x*r,y*r);
        }
        stroke(pigment,(.007+.024*gas())*r,.18+.2*gas());
        if (i%4 === 0) stroke(i%8?cream:ink,.51*unit,.47);
      }
      for (let k=9; k>0; k--) {
        oval(-.41*r,-.147*r,.0185*k*r,.006*k*r,.09,k%2 ? '#f5bc68' : '#9a4c30',.91*unit,.84);
      }
      // The plane of the rings casts a thin curved shadow across the disc.
      for (const [radius,thickness] of [[1.14,.026],[1.35,.052],[1.54,.013]]) {
        oval(.025*r,.046*r,r*radius,r*radius*pitch,.02,'#321f27',thickness*r,.47,0,Math.PI);
      }
      const night = ctx.createRadialGradient(-.81*r,-.76*r,.14*r,-.81*r,-.76*r,1.95*r);
      night.addColorStop(0,'#fc9e3b00');
      night.addColorStop(.34,'#9b412911');
      night.addColorStop(.49,'#752d254d');
      night.addColorStop(.61,'#241f2bd6');
      night.addColorStop(.8,'#0b1f2cf5');
      night.addColorStop(1,'#133742');
      disc(0,0,r,night);
      const etched = ctx.createLinearGradient(-r*.64,-r*.41,r*.64,r*.41);
      etched.addColorStop(0,'#eeae5900');
      etched.addColorStop(.53,'#fec47736');
      etched.addColorStop(1,'#85cebf7a');
      ctx.beginPath();
      for (let j=-48; j<=48; j++) {
        const t = j*r/35;
        ctx.moveTo(t-.37*r,r);
        ctx.lineTo(t+.37*r,-r);
      }
      stroke(etched,.55*unit,.89);
      ctx.restore();
      oval(0,0,r,r,0,'#80b7ad',.93*unit,.74);
      oval(0,0,r,r,0,'#ffdfa1',1.45*unit,.98,2.78,5.37);
      oval(0,0,r+2.7*unit,r+2.7*unit,0,gold,.57,.72,3.54,5.2);
      rings(true);
      moon(-1.49*r,-.665*r,.105*r,false);
      moon(1.37*r,.731*r,.072*r,true);
      moon(1.975*r,.319*r,.043*r,false);
      ctx.restore();
    }

    function tideMoon() {
      const r = .072*d;
      ctx.save();
      ctx.translate(.103*w,.692*h);
      ctx.rotate(.35);
      halo(0,0,r*1.65,'#71e6c4',.36);
      moon(0,0,r,false);
      ctx.save();
      ctx.beginPath();
      ctx.arc(0,0,r,0,tau);
      ctx.clip();
      const craters = stream(s.seed ^ 0x658e);
      for (let k=0; k<50; k++) {
        const t = craters()*tau, p = sqrt(craters()), size = r*(.022+craters()**3*.102);
        const x = r*p*cos(t), y = r*p*sin(t);
        const depth = size*sqrt(1-p*p);
        ctx.beginPath();
        ctx.ellipse(x,y,depth,size,t,0,tau);
        fill(ink,.3);
        oval(x,y,depth,size,t,jade,.62*unit,.38,-t,-t+2.35);
      }
      for (let j=-24; j<=24; j++) {
        const a = (j/25)*r;
        line(a-r*.36,r,a+r*.36,-r,'#b3eed3',.52*unit,.31);
      }
      disc(.41*r,.22*r,1.01*r,ink,.76);
      ctx.restore();
      oval(0,0,r,r,0,jade,.91*unit,.73);
      oval(0,0,r*1.32,r*1.32,0,gold,.64,.65,.07,4.6);
      oval(0,0,r*1.39,r*1.39,0,gold,.53,.49,.07,4.6);
      moon(1.34*r,-.29*r,.105*r,true);
      ctx.restore();
    }

    // In the first charts a comet points the way. Later, the ships follow it.
    function passage() {
      const trail = stream(s.seed ^ 0x5ca7);
      function sail(x,y,r,ship) {
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(-.53);
        const tail = ctx.createLinearGradient(-r*3.6,0,0,0);
        tail.addColorStop(0,'#2fb7aa00');
        tail.addColorStop(.63,'#7ae7ce59');
        tail.addColorStop(1,'#ffe9a7');
        const stern = ship ? -.43*r : 0;
        for (let n=0; n<39; n++) {
          const spread = (trail()-.48)*r;
          ctx.beginPath();
          ctx.moveTo(stern,spread*.042);
          ctx.bezierCurveTo(-1.6*r,.15*spread,-2.3*r,.41*spread,-3.8*r,spread-.45*r);
          stroke(tail,(.47+trail()*1.39)*unit,.13+.37*trail());
        }
        halo(stern,0,r*.56,'#9bffdf',.57);
        gleam(stern,0,r*.22,cream,.95);
        if (ship) {
          // Two folded sails, a gilded spine, rigging and an open keel.
          for (const sign of [-1,1]) {
            ctx.save();
            ctx.scale(r,r*sign);
            ctx.beginPath();
            ctx.moveTo(.85,0);
            ctx.lineTo(-.62,.65);
            ctx.lineTo(-.33,.09);
            ctx.lineTo(.1,0);
            ctx.closePath();
            fill(sign===-1 ? '#efb767' : '#79bfaf',.95);
            stroke(cream,.85/r,.96);
            ctx.beginPath();
            ctx.moveTo(.85,0);
            ctx.lineTo(-.62,.65);
            ctx.lineTo(-.1,.24);
            fill(sign===-1 ? '#fff1be' : '#cadead',.93);
            ctx.beginPath();
            ctx.moveTo(.85,0);
            ctx.lineTo(-.33,.09);
            ctx.lineTo(-.1,.24);
            fill(sign===-1 ? '#9a573b' : '#143d49',.94);
            for (let k=1; k<5; k++) {
              const t = k*.2;
              line(.85-t*1.47,.65*t,.85-t*1.18,.09*t,ink,.5/r,.64);
            }
            line(-.62,.65,-.52,0,gold,.78/r,.95);
            ctx.restore();
          }
          line(-.56*r,0,1.06*r,0,ink,3.8*unit,1);
          line(-.56*r,0,1.06*r,0,cream,1.37*unit,1);
          oval(-.12*r,0,.097*r,.34*r,0,cream,.85,.96);
          disc(.91*r,0,1.8*unit,cream);
        }
        ctx.restore();
      }
      sail(w*.448,h*.751,d*.078,space);
      if (era >= 9) sail(w*.362,h*.734,d*.032,true);
      if (era >= 10) sail(w*.416,h*.837,d*.042,true);
    }

    function transmission() {
      const [x,y] = points[0];
      const danger = s.noise > 55 && s.noise > 1.3*s.bond+20;
      const rings = Math.floor(s.noise/15)+(era>=6 ? 1 : 0);
      const color = danger ? ember : s.bond>=30 ? jade : gold;
      for (let k=0; k<rings; k++) {
        const r = d*(.064+.026*k);
        const alpha = (.65-k*.056)*(danger?1:.73);
        oval(x,y,r,r,0,color,1.03,alpha,3.84,5.63);
        oval(x,y,r+3,r+3,0,color,.52,alpha,4.14,5.32);
        disc(x+cos(3.84)*r,y+sin(3.84)*r,1.33*unit,color,alpha);
      }
    }

    function lanes() {
      routes.forEach(([a,b,side]) => {
        const [x,y] = points[a], [u,v] = points[b];
        const cx = (x+u)/2-(v-y)*.23*side, cy = (y+v)/2+(u-x)*.23*side;
        const active = settled.has(a) && settled.has(b);
        const known = (settled.has(a) || surveyed.has(a)) && (settled.has(b) || surveyed.has(b));
        const voyage = (a===selected && settled.has(b)) || (b===selected && settled.has(a));
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.quadraticCurveTo(cx,cy,u,v);
        if (active || voyage) {
          stroke(ink,4*unit,.69);
          stroke(voyage ? jade : gold,1.35*unit,.98);
        } else {
          ctx.setLineDash([1,4*unit]);
          stroke(known ? jade : cream,1.05,known ? .78 : .49);
          ctx.setLineDash([]);
        }
        const px = (x+2*cx+u)/4, py = (y+2*cy+v)/4;
        if (active || voyage) {
          ctx.save();
          ctx.translate(px,py);
          ctx.rotate(Math.atan2(v-y,u-x)+(a===selected ? Math.PI : 0));
          ctx.beginPath();
          ctx.moveTo(6*unit,0);
          ctx.lineTo(-4*unit,3*unit);
          ctx.lineTo(-2*unit,0);
          ctx.lineTo(-4*unit,-3*unit);
          ctx.closePath();
          stroke(ink,2.4,.8);
          fill(voyage ? jade : cream);
          ctx.restore();
        } else gleam(px,py,3*unit,jade,.88);
      });
    }

    function outpost(x,y,index) {
      const r = min(19+unit*5,.061*d), angle = -.53+sin(index*13)*.25;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      oval(0,0,r*1.45,r*.69,0,cream,.82,.83);
      oval(0,0,r*1.55,r*.74,0,gold,.65,.59);
      const lamps = 5+Math.round(s.kin*.12);
      for (let j=0; j<lamps; j++) {
        const t = tau*j/lamps+index+era*.19;
        const a = r*1.48*cos(t), b = r*.71*sin(t);
        disc(a,b,1.28*unit,ink);
        disc(a,b,.93*unit,j%4 ? cream : jade);
      }
      for (const side of [-1,1]) {
        const a = side*1.47*r;
        line(a,-5*unit,a,5*unit,ink,4,.9);
        line(a,-5*unit,a,5*unit,gold,2.25,.99);
        line(a-3*unit,0,a+3*unit,0,cream,1.9,.94);
      }
      ctx.restore();
    }

    function names() {
      const fontSize = max(12,min(18,d*.026));
      ctx.font = 'italic '+fontSize+'px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      points.forEach(([x,y],i) => {
        const home = settled.has(i), chosen = i === selected;
        const c = chosen ? cream : home ? gold : surveyed.has(i) ? jade : '#cdd8c9';
        halo(x,y,(home?58:33)*unit,c,home ? .48 : .22);
        if (home && space) outpost(x,y,i);
        if (home && !space) {
          gleam(x,y,25+unit*5,cream,.9);
          gleam(x,y,19+unit*5,gold,.93);
        }
        if (home || chosen || surveyed.has(i)) {
          const r = 16+unit*3;
          oval(x,y,r,r,0,c,.85,chosen ? .95 : .68);
          if (surveyed.has(i)) {
            oval(x,y,r+3,r+3,0,jade,1.23,.9,3.83,5.61);
            gleam(x,y-r-3,4.6*unit,jade,.97);
          }
          if (chosen) {
            oval(x,y,r+4,r+4,0,c,.88,.92);
            for (const sign of [-1,1]) {
              line(x+sign*(r+2),y,x+sign*(r+13),y,jade,1.4,.98);
            }
          }
        }
        const label = systems[i][0], baseline = y+20+fontSize*.8;
        ctx.save();
        ctx.translate(x,baseline);
        ctx.scale(ctx.measureText(label).width*.87+10,fontSize*1.15);
        halo(0,0,1,ink,.96);
        ctx.restore();
        ctx.lineWidth = 3;
        ctx.strokeStyle = ink;
        ctx.globalAlpha = 1;
        ctx.strokeText(label,x,baseline);
        ctx.fillStyle = chosen || home ? cream : surveyed.has(i) ? jade : '#e5e6d6';
        ctx.fillText(label,x,baseline);
      });
    }

    heaven();
    planisphere();
    passage();
    ringedGiant();
    tideMoon();
    compass();
    transmission();
    lanes();
    names();
    ctx.restore();
    return anchors;
  };
})();
