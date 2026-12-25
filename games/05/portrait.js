/* Painted on a CPU canvas, once per world. Surface relief and clouds are
   sampled in sphere coordinates so the terrain foreshortens at the limb. */
(function (root) {
  'use strict';
  const limit = x => Math.max(0,Math.min(1,x));
  const mix = (x,y,t) => x+(y-x)*t;
  function color(a,b,t) {
    t = limit(t);
    return [mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  }
  function noiseField(seed) {
    const rng = Universe.random(seed);
    const table = new Float32Array(65536);
    for(let i=0;i<table.length;i++) table[i] = rng()*2-1;
    return function noise(x,y,z) {
      const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
      x-=i;y-=j;z-=k;
      x=x*x*(3-2*x); y=y*y*(3-2*y); z=z*z*(3-2*z);
      const n = (i+j*113+k*1481)&65535;
      const low=mix(mix(table[n],table[(n+1)&65535],x),mix(table[(n+113)&65535],table[(n+114)&65535],x),y);
      const high=mix(mix(table[(n+1481)&65535],table[(n+1482)&65535],x),mix(table[(n+1594)&65535],table[(n+1595)&65535],x),y);
      return mix(low,high,z);
    };
  }
  function fbm(noise,x,y,z,n,p=.54) {
    let v=0,a=1;
    for(let i=0;i<n;++i) {
      v+=noise(x,y,z)*a;
      const u=x;
      x=y*2.02+11.5; y=z*2.02+27.1; z=u*2.02+19;
      a*=p;
    }
    return v;
  }
  const atmospheres = [[96,228,255],[255,166,95],[148,204,255],[255,133,91],[219,164,255],[246,215,155]];
  const cache = new Map();
  function globe(type,seed,size) {
    const key = type+'-'+seed+'-'+size;
    if (cache.has(key)) return cache.get(key);
    const surface = document.createElement('canvas');
    surface.width = surface.height = size;
    const ctx = surface.getContext('2d');
    const data = ctx.createImageData(size,size), pixels=data.data;
    const noise=noiseField(seed), rng=Universe.random(seed+47);
    const air=type===-1 ? [164,175,179] : atmospheres[type];
    const r=size/2;
    const lastRow = new Float32Array(size);
    for(let j=0;j<size;++j) {
      let last=0;
      for(let i=0;i<size;++i) {
        const x=(i+.5-r)/r, y=(j+.5-r)/r;
        const rr=x*x+y*y;
        if(rr>1)continue;
        const z=Math.sqrt(1-rr), l=(-.795*x-.497*y+.35*z);
        const u=.93*x-.36*y, v=.93*y+.36*x;
        const g=fbm(noise,u*3,v*3,z*3,6,.58);
        const a=u*3.1+g*.32, b=v*3.1, c=z*3.1;
        const h=fbm(noise,a+16,b+.31*g,c,8,.607);
        const rock=fbm(noise,u*23,v*23,z*23,4,.65);
        const ridges=Math.abs(rock)+.4*g, grains=rng()-.5;
        let base, height=h, cloud=0, glint=0, lava=0;
        if(type===0){
          const land=h+.25*g+.1*rock;
          if(land < .17) {
            base=color([6,36,68],[10,161,173],.65+land*.68+.085*rock);
            base=color(base,[130,246,216],Math.pow(limit((land+.18)/.35),1.6)*.83);
            height*=.04;
            glint=145*Math.pow(limit(-.483*x-.302*y+.821*z),42);
          } else {
            base=color([75,93,64],[221,180,118],.45+.73*ridges+.14*grains);
            base=color(base,[242,233,200],(.31-land)*6+.13*rock);
            base=color(base,[235,236,202],(land-1.08)*2.1);
          }
          base=color(base,[219,239,236],(Math.abs(v)+g*.075-.842)*9);
          const f=fbm(noise,u*5+1.6*g,v*9+g,z*5+29,6,.59);
          cloud=limit((f-.25+.18*rock)*1.45)*.82;
        } else if(type===1) {
          const dunes=Math.sin(38*v+g*1.9+h*4+rock*.45);
          base=color([97,39,35],[241,154,85],.54+.33*g+.21*h+.18*dunes+.14*rock);
          base=color(base,[245,213,167],(h+.28*g-.45)*1.7);
          cloud=limit((Math.abs(v)+.08*g-.84)*11);
        } else if(type===2) {
          const veins = Math.pow(limit(1-3.5*Math.abs(h+.23*g)),2);
          base=color([68,114,165],[213,239,255],.69+.38*h+.2*rock);
          base=color(base,[18,58,98],veins);
          cloud=limit((g-.38)*2)*.49;
        } else if(type===3) {
          base=color([42,39,47],[154,135,125],ridges*.75+.29*g);
          lava=limit((.067-Math.abs(h+.18*g))*21)*limit(1.3*g+.48);
        } else if(type===4){
          const swirl=fbm(noise,u*4+g,v*24+h*1.6,z*4,5,.65);
          height*=.04;
          base=color([74,47,114],[193,139,195],.47+swirl*.37+.24*Math.cos(23*v+.66*h));
          base=color(base,[254,207,146],.83*Math.sin(v*17+.52*swirl+g*.42)+swirl*.27+.15);
          cloud=limit((swirl+.21*g-.42)*2)*.6;
        } else if(type===5) {
          base=color([124,104,97],[247,216,161],h*.45+.42+rock*.29);
          base=color(base,[254,243,210],.5-g*.7-.25*h);
          cloud=limit((h+.5*g-.9)*1.7)*.4;
        } else {
          base=color([111,121,126],[213,200,184],g*.26+.42+.22*rock);
        }
        const relief=limit((height-last)*.85+(height-lastRow[i])*.7+.5)-.5;
        last=height; lastRow[i]=height;
        const sun=Math.pow(limit(l*1.16+.065),.74);
        const edge=Math.pow(1-z,3.8);
        const atmosphere=(.5*Math.pow(1-z,2.4)+edge*.85)*limit(l*1.8+.41);
        const idx=(j*size+i)*4;
        for(let k=0;k<3;++k) {
          const terrain=mix(base[k]*(1+relief*.91)+glint,243+(k*4),cloud);
          pixels[idx+k]=terrain*(.033+sun)+(5+k*5)*(1-sun)+air[k]*atmosphere+
            (type===3?[251,86,22][k]*lava:0)+edge*air[k]*.11+grains*(sun*10+2.7);
        }
        pixels[idx+3]=255*limit((1-rr)*r*.58);
      }
    }
    ctx.putImageData(data,0,0);
    cache.set(key,surface);
    while(cache.size>12) cache.delete(cache.keys().next().value);
    return surface;
  }
  function paint(canvas,s,visible=true) {
    const box=canvas.getBoundingClientRect();
    const w=box.width,h=box.height;
    if(!w||!h) return;
    const dpr=Math.min(2,window.devicePixelRatio || 1);
    canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    const ctx=canvas.getContext('2d');
    ctx.scale(dpr,dpr);
    const rng=Universe.random(s.texture);
    const cx=w*.5, cy=h*.498, r=Math.min(w*.297,h*.406);
    const air=atmospheres[s.type].join(',');
    function disc(x,y,radius,fill) {
      ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
    }
    const haze=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.7);
    haze.addColorStop(.4,'rgba('+air+',.08)');
    haze.addColorStop(1,'rgba('+air+',0)');
    disc(cx,cy,1.7*r,haze);
    for(let i=0;i<165;i++){
      const x=rng()*w,y=rng()*h, a=rng();
      disc(x,y,.19+.76*rng(),'rgba(194,226,254,'+(.15+.65*a)*Math.sin(Math.PI*y/h)+')');
      if(i<5) {
        ctx.fillStyle='rgba(200,233,255,.45)';
        ctx.fillRect(x-2.7,y-.35,5.4,.7);
        ctx.fillRect(x-.35,y-2.7,.7,5.4);
      }
    }
    function orbit(radius,ry,angle,start,end,stroke) {
      ctx.beginPath();ctx.ellipse(cx,cy,radius,ry,angle,start,end);
      ctx.strokeStyle=stroke;ctx.lineWidth=.85;ctx.stroke();
    }
    orbit(1.71*r,.48*r,-.34,0,Math.PI*2,'rgba(172,216,225,.29)');
    ctx.setLineDash([2.4,4]);
    orbit(2.28*r,.75*r,-.34,0,Math.PI*2,'rgba(172,216,225,.19)');
    ctx.setLineDash([]);
    const corona=ctx.createRadialGradient(cx,cy,r*.965,cx,cy,r*1.35);
    corona.addColorStop(0,'rgba('+air+',.69)');
    corona.addColorStop(.22,'rgba('+air+',.1)');
    corona.addColorStop(1,'rgba('+air+',0)');
    disc(cx,cy,r*1.35,corona);
    if(visible) {
      const img=globe(s.type,s.texture,400);
      ctx.drawImage(img,cx-r,cy-r,r*2,r*2);
      if(s.moons>0) {
        const a=2.61, rot=-.34;
        const x=cx+1.71*r*Math.cos(a)*Math.cos(rot)-.48*r*Math.sin(a)*Math.sin(rot);
        const y=cy+1.71*r*Math.cos(a)*Math.sin(rot)+.48*r*Math.sin(a)*Math.cos(rot);
        ctx.drawImage(globe(-1,s.texture+12,64),x-r*.114,y-r*.114,r*.228,r*.228);
      }
      if(s.moons>1) ctx.drawImage(globe(-1,s.texture+78,48),cx+r*1.14,cy-r*.84,r*.136,r*.136);
    } else {
      disc(cx,cy,r,'#0a111f');
      ctx.setLineDash([3,5]);orbit(r,r,0,0,Math.PI*2,'rgba(190,208,238,.5)');
      ctx.setLineDash([]);
      ctx.fillStyle='#8493a3';ctx.font='12px Menlo,monospace';ctx.textAlign='center';
      ctx.fillText('NO LIGHT',cx,cy+4);
    }
  }
  root.Portrait={paint};
})(globalThis);
