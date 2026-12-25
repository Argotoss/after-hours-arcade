/* Each sky is painted once, including its little scene-selector print. */
const Landscape = (() => {
  'use strict';
  const skies = [
    {
      seed: 872, orb: [.65, .56, .092], highlights: '#ffe2a6', star: .3,
      air: ['#30294d', '#65537e', '#b86f89', '#f79887', '#ffbc80', '#ffdf9f'],
      cloud: [[84,61,103], [203,105,126], [255,163,118], [255,219,153]],
      light: ['#fff8cc', '#ffe6a0', '#ffbe64', '#ff8e5a'],
      ridges: ['#ce7882', '#ac6680', '#835375', '#5d4269', '#41365b', '#302849', '#211c34', '#141529'],
      water: ['#ffc797','#d88788','#875776','#31284e','#19192b'],
    },
    {
      seed: 234, orb: [.34, .415, .072], highlights: '#d3eaff', star: 1, night: true,
      air: ['#131635','#25345f','#4e679d','#8585bc','#d290ac','#fac0ae'],
      cloud: [[45,48,100],[79,80,148],[169,130,179],[255,186,170]],
      light: ['#fff9e2','#c9deff','#becdff','#b3acff'],
      ridges: ['#b988ae','#8a78a8','#635d97','#454d85','#323e76','#252c58','#1a2146','#13162d'],
      water: ['#e7abc5','#988cca','#4e67aa','#273362','#14152b'],
    },
    {
      seed: 579, orb: [.365,.606,.081], highlights: '#fff3bb', star: .06,
      air: ['#365c79','#648ba0','#bfa8a7','#ffbc84','#ffce83','#ffedb5'],
      cloud: [[75,99,136],[192,141,137],[255,187,115],[255,231,173]],
      light: ['#ffffdc','#ffefa6','#ffd277','#ffa343'],
      ridges: ['#e29a73','#d1866f','#a96b6a','#795967','#51475b','#303645','#222839','#161b2d'],
      water: ['#ffe2a3','#e59c78','#9b6b72','#50455c','#202439'],
    },
    {
      seed: 111, orb: [.72,.39,.066], highlights: '#c4f9e3', star: 1.2, night: true, polar: true,
      air: ['#100e30','#202450','#2d4870','#3d7b90','#8da6b6','#f3acbf'],
      cloud: [[39,46,87],[67,74,128],[139,118,182],[208,146,193]],
      light: ['#fffde5','#dcf8ff','#7dcecd','#43afa4'],
      ridges: ['#8c8db6','#6a76a1','#515884','#3b446b','#283658','#222747','#161d37','#111327'],
      water: ['#acaec4','#588392','#33547e','#252856','#15152f'],
    }
  ];
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a,b,t) => a + (b-a)*t;
  function random(seed) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    };
  }
  function noiseField(rand) {
    const grid = new Float32Array(256*256);
    for (let i=0; i<grid.length; i++) grid[i] = rand();
    function noise(x,y) {
      const col = Math.floor(x), row = Math.floor(y);
      let u = x-col, v = y-row;
      u *= u*(3-2*u);
      v *= v*(3-2*v);
      const a = (row & 255)*256, b = ((row+1) & 255)*256;
      const l = col & 255, r = (col+1) & 255;
      return mix(mix(grid[a+l],grid[a+r],u), mix(grid[b+l],grid[b+r],u),v);
    }
    function field(x,y) {
      let f = 0, amp = .53;
      for(let n=0; n<5; n++) {
        f += noise(x,y)*amp;
        x = x*2.08 + 4.3;
        y = y*2.04 - 7.1;
        amp *= .49;
      }
      return f;
    }
    return {noise, field};
  }

  function paint(canvas, width, height, index, miniature = false) {
    const sky = skies[index], c = canvas.getContext('2d', {alpha:false});
    canvas.width = width;
    canvas.height = height;
    const W = canvas.width, H = canvas.height, aspect = W/H;
    const rnd = random(sky.seed), {noise, field} = noiseField(rnd);
    const [ox,oy,or] = sky.orb, X = W*ox, Y = H*oy, R = Math.min(H, W*1.1)*or;
    const horizon = .73*H;
    function gradient(y0,y1,colors,stops) {
      const g = c.createLinearGradient(0,y0,0,y1);
      colors.forEach((v,i) => g.addColorStop(stops ? stops[i] : i/(colors.length-1), v));
      return g;
    }
    function disk(x,y,r,fill) {
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x,y,r,0,Math.PI*2);
      c.fill();
    }
    function glow(x,y,r,color,alpha) {
      const g = c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);
      g.addColorStop(1,color+'00');
      c.globalAlpha = alpha;
      c.fillStyle = g;
      c.fillRect(x-r,y-r,2*r,2*r);
      c.globalAlpha = 1;
    }
    c.fillStyle = gradient(0,horizon,sky.air,[0,.28,.54,.73,.89,1]);
    c.fillRect(0,0,W,H);
    c.globalCompositeOperation = 'screen';
    glow(X,Y,H*.74,sky.light[3],sky.night?.13:.49);
    if (sky.polar) {
      for (let band=0; band<3; band++) {
        const color = ['#39ffb5','#64ffdc','#b589ff'][band];
        for(let x=0; x<W; x+=2) {
          const u = x/W;
          const bottom = H*(.21 + .12*band + .07*Math.sin(u*7 + band*2) +
              .035*Math.cos(u*11+band) + .022*noise(u*8,band) + .12*u);
          const length = (.18 + .24*noise(u*5,band) + .15*rnd())*H;
          c.globalAlpha = (.22+.23*field(u*20,band))*(.62+.38*Math.cos(9*u+band*3));
          c.fillStyle = gradient(bottom-length,bottom,
            [color+'00',color+'55',color+'dd',color+'00'],[0,.62,.94,1]);
          c.fillRect(x,bottom-length,2,length);
        }
      }
      c.globalAlpha = 1;
    }
    for (let i=0, n=Math.min(1050,W*H/1900)*sky.star; i<n; i++) {
      const x = rnd()*W, y = rnd()*H*(sky.night?.61:.4);
      const r = (.25+Math.pow(rnd(),6)*1.15)*Math.max(1,H/740);
      c.globalAlpha = rnd()*(1-y/H)*.86;
      disk(x,y,r,'#fff2d6');
      if (r > 1.35 && rnd() < .26) {
        c.fillRect(x-.4, y-3*r, .8, 6*r);
        c.fillRect(x-2*r,y-.4,4*r,.8);
      }
    }
    c.globalAlpha = 1;
    glow(X,Y,R*3.1,sky.light[2],sky.night?.24:.56);
    glow(X,Y,R*1.55,sky.light[1],.65);
    c.globalCompositeOperation = 'source-over';
    disk(X,Y,R,gradient(Y-R,Y+R,sky.light.slice(0,2)));
    if (sky.night) {
      for(let i=0; i<58; i++) {
        const a = rnd()*6.28, d = rnd()*.8*R;
        c.globalAlpha = .035*rnd();
        disk(X+Math.cos(a)*d,Y+Math.sin(a)*d,R*(.055+.16*rnd()),'#778bbe');
      }
      c.globalAlpha = 1;
    }

    // A turbulent, side-lit cloud layer at a modest resolution. Fine horizontal
    // wisps and the gold rims of the banks share the same noise coordinates.
    const bank = document.createElement('canvas');
    const ratio = Math.min(1, 960/W, 510/H);
    bank.width = Math.ceil(W*ratio);
    bank.height = Math.ceil(horizon*ratio);
    const b = bank.getContext('2d'), pixels = b.createImageData(bank.width,bank.height);
    const tone = sky.cloud, shade = sky.polar ? .48 : (sky.night ? .81 : 1);
    for(let i=0; i<bank.width; i++) {
      const x = i/bank.width, u = x*aspect;
      const edge = Math.pow(Math.abs(x-.51)*1.97,1.9);
      const ridge = .61 - edge*.26 + .05*Math.sin(u*3.8+index*2);
      for(let j=0; j<bank.height; j++) {
        const v = j/bank.height*.73;
        const heightNoise = noise(u*3+9,v*8);
        const t = v + .04*heightNoise + .038*Math.sin(u*2.5);
        const n = field(u*3.6+heightNoise*.37,t*14.8);
        const fringe = field(u*2.85+1,t*48.5);
        const front = (ridge-v)*7 + (.5-n)*2.1 + (fringe-.5)*.33;
        const billow = clamp(.4-front*5)*clamp((front+.86+(fringe-.5)*2)*2.2);
        const streak = clamp((fringe-.56)*5)*clamp(n*3-1);
        const sun = Math.hypot((x-ox)*aspect,v-oy);
        const cover = (.27+.73*clamp(edge*1.4+v*.54))*clamp(1.7*sun+.13);
        const alpha = clamp((billow*.83+streak*.42)*cover + (n-.4)*.24)*
          clamp((v-.09)*4.5)*shade;
        if(alpha<.012) continue;
        const glowTone = 1.45*clamp(.65-sun) + clamp(1-Math.abs(front+.025)*6)*1.22;
        const light = clamp((v*3.75-.55+glowTone+(fringe-.48)*.7)/3)*2.999;
        const low = Math.floor(light);
        const p = (i+j*bank.width)*4;
        for(let k=0;k<3;k++) pixels.data[p+k] = mix(tone[low][k],tone[low+1][k],light-low);
        pixels.data[p+3] = 255*alpha;
      }
    }
    b.putImageData(pixels,0,0);
    c.drawImage(bank,0,0,W,horizon);
    // Fine, tapered streaks catching the last light in front of the disk.
    for(let i=0; i<125; i++) {
      const x = rnd()*W, y = (.32+.4*Math.sqrt(rnd()))*H;
      const len = (.024+.36*Math.pow(rnd(),2))*H;
      const thick = rnd()*.004*H;
      c.globalAlpha = rnd()*.24;
      c.fillStyle = rnd()<.5 ? sky.light[0] : sky.ridges[0];
      c.beginPath();
      c.moveTo(x,y);
      c.quadraticCurveTo(x+len*.48,y-thick,x+len,y-H*.002);
      c.quadraticCurveTo(x+len*.44,y+thick,x,y);
      c.fill();
    }
    c.globalAlpha = 1;

    // Distant crags and low bands of haze. The land drops away below the sun.
    const slopes = [];
    function range(layer, base, size, crag, color) {
      const top = new Float32Array(W+1);
      const seed = layer*12.69+5;
      c.beginPath();
      c.moveTo(0,horizon+2);
      for(let x=0; x<=W; x++) {
        const u=x/W, d=Math.min(1, Math.abs(u-ox)*2.05);
        const j=x/H;
        const hill = field(j*2.6,seed);
        const serration = Math.abs(field(j*6.5,seed+7)-.56) + .13*noise(j*174,layer);
        const amp = (.48+.52*d) * (sky.polar ? 1.13 : 1);
        const y = H*(base - d*size*.61 - (hill-.51)*size*amp - serration*crag*amp);
        top[x] = Math.min(horizon, y);
        c.lineTo(x,top[x]);
      }
      c.lineTo(W,horizon+2);
      c.closePath();
      c.fillStyle = color;
      c.fill();
      slopes.push(top);
    }
    range(0,.692,.181,.108,sky.ridges[0]);
    range(1,.714,.168,.085,sky.ridges[1]);
    c.globalAlpha = .3;
    c.fillStyle = gradient(H*.57,horizon,[sky.light[2]+'00',sky.light[2]]);
    c.fillRect(0,H*.57,W,H*.16);
    c.globalAlpha = 1;
    range(2,.735,.155,.06,sky.ridges[2]);
    range(3,.752,.139,.058,sky.ridges[3]);
    range(4,.782,.141,.06,sky.ridges[4]);
    c.save();
    c.beginPath(); c.rect(0,0,W,horizon); c.clip();
    glow(X,Y,R*2.65,sky.light[2],sky.night?.08:.35);
    c.restore();

    c.fillStyle = gradient(horizon,H,sky.water,[0,.16,.41,.8,1]);
    c.fillRect(0,horizon,W,H-horizon);
    // Mirror the land as broken horizontal bands on the lake.
    for(let i=0; i<5; i++) {
      c.globalAlpha = .37 + .11*i;
      c.fillStyle = sky.ridges[i];
      c.beginPath();
      c.moveTo(0,horizon);
      for(let x=0; x<=W; x++) {
        c.lineTo(x, horizon+(horizon-slopes[i][x])*(.61+.13*noise(x/H*17,i)));
      }
      c.lineTo(W,horizon);
      c.fill();
    }
    c.globalAlpha = 1;
    const shine = c.createLinearGradient(X-R*1.3,0,X+R*1.3,0);
    shine.addColorStop(0,sky.light[2]+'00');
    shine.addColorStop(.5,sky.light[1]+'af');
    shine.addColorStop(1,sky.light[2]+'00');
    c.fillStyle = shine;
    c.fillRect(0,horizon,W,H-horizon);
    for(let i=0, n=Math.min(6800,W*4); i<n; i++) {
      const u=rnd(), y=horizon+(H-horizon)*u;
      const inside = i%4===0;
      const x = inside ? X + (rnd()+rnd()-1)*(1+u*1.6)*R : W*rnd();
      const f = clamp(1-Math.abs(x-X)/R/(1+u*.36));
      const len=(.003+rnd()**2*.048)*(u+.33)*H;
      c.globalAlpha = (inside ? f*.88 : .26)*(.35+rnd()*.65)*(1-u*.58);
      c.fillStyle=inside ? sky.light[0] : rnd()<.56 ? sky.ridges[4] : sky.water[0];
      c.fillRect(x-len*.5,y,len,Math.max(.5,(.3+rnd()*(u+.3))*H/620));
    }
    c.globalAlpha = 1;

    // Stepped promontories and individually branched pines at the water's edge.
    function fir(x,y,h) {
      const lean = (rnd()-.5)*h*.11;
      const half = h*(.09+.09*rnd());
      c.beginPath();
      c.moveTo(x+lean,y-h);
      for(let k=1; k<=9; k++) {
        c.lineTo(x+lean*(1-k/10)-half*(k/11+.22*rnd()), y-h*(1-.1*k));
        c.lineTo(x+lean*(1-k/10)-half*k/23, y-h*(1.09-.1*k));
      }
      c.lineTo(x-.08*half,y+h*.08);
      c.lineTo(x+.08*half,y+h*.08);
      for(let k=9; k>=1; k--) {
        c.lineTo(x+lean*(1-k/10)+half*k/23, y-h*(1.09-.1*k));
        c.lineTo(x+lean*(1-k/10)+half*(k/11+.22*rnd()), y-h*(1-.1*k));
      }
      c.fill();
    }
    function bankSide(side, layer, reach, floor, climb, tree) {
      const dir = side===0 ? 1 : -1;
      const x0 = side*W, end = reach*W;
      const land = s => H*(floor - climb*Math.pow(1-s,.87)*(.69+.5*field(s*6,layer*4+side)));
      c.fillStyle = sky.ridges[layer];
      c.beginPath();
      c.moveTo(x0,(floor+.018)*H);
      for(let x=0;x<end;x+=2) c.lineTo(x0+dir*x, land(x/end));
      c.lineTo(x0+dir*end, floor*H);
      c.lineTo(x0+dir*end*.8,(floor+.008)*H);
      c.lineTo(x0,(floor+.025)*H);
      c.fill();
      if(miniature) return;
      for(let x=0; x<end*.98; x+=Math.max(1,tree*H*.056*(.55+rnd()))) {
        const s=x/end;
        const h=H*tree*(.15+.85*(1-s))*(.3+rnd()**2);
        fir(x0+dir*x,land(s)+h*.13,h);
      }
      c.globalAlpha = .63;
      for(let k=0;k<120;k++) {
        const d=rnd();
        c.fillRect(x0+dir*end*d,H*(floor+rnd()*.042*(1-d)),dir*rnd()*end*.09,H*.0015);
      }
      c.globalAlpha = 1;
    }
    const reach=ox<.5 ? .26 : .4;
    bankSide(0,5,reach+.025,.76,.10,.022);
    bankSide(1,5,.65-reach,.748,.091,.017);
    bankSide(0,6,reach*.76,.809,.116,.052);
    bankSide(1,6,(.65-reach)*.85,.803,.129,.054);
    bankSide(1,7,(.65-reach)*.61,.91,.162,.13);
    bankSide(0,7,reach*.61,.943,.208,.163);
    c.fillStyle = gradient(.86*H,H,[sky.ridges[7]+'00',sky.ridges[7]]);
    c.fillRect(0,.86*H,W,.14*H);
    if (miniature) {
      c.fillStyle = '#211b32';
      for(let i=0; i<6; i++) {
        const x = W*(.22+i*.098), y = H*(.42+.065*Math.sin(i)+rnd()*.035);
        const s = H*(.024+rnd()*.021);
        c.beginPath();
        c.moveTo(x-s,y-s*.45);
        c.quadraticCurveTo(x-s*.45,y-s*.52,x,y);
        c.quadraticCurveTo(x+s*.4,y-s*.52,x+s,y-s*.35);
        c.quadraticCurveTo(x+s*.3,y-s*.14,x,y+s*.42);
        c.fill();
      }
    }
    // A light print texture keeps the wide gradients from banding.
    const tile = document.createElement('canvas');
    tile.width=tile.height=160;
    const g=tile.getContext('2d'), grain=g.createImageData(160,160);
    for(let i=0;i<grain.data.length;i+=4) {
      const bit = rnd()>.5 ? 255 : 0;
      grain.data[i] = grain.data[i+1] = grain.data[i+2] = bit;
      grain.data[i+3] = rnd()*14;
    }
    g.putImageData(grain,0,0);
    c.globalCompositeOperation='soft-light';
    c.fillStyle=c.createPattern(tile,'repeat');
    c.fillRect(0,0,W,H);
    c.globalCompositeOperation='source-over';
  }
  return {paint, skies, random};
})();
