'use strict';
// All distances inside an instrument are in a square of 1,000 survey units.
const RelicArt = (() => {
  const tau = 2 * Math.PI, step = tau / 12;
  const canvas = document.getElementById('vista');
  const stage = document.getElementById('sky');
  const ctx = canvas.getContext('2d', { alpha: false });
  const sky = document.createElement('canvas'), plate = document.createElement('canvas');
  const hue = '#ffdb91', ice = '#9cf7e4';
  const grooves = [2, -4, 3], starts = [0, 2, 10];
  const names = ['Moth', 'Reed', 'Tide', 'Sun', 'Crown', 'Gate', 'Hive', 'Choir', 'Returner'];
  const glyphs = [
    'M16 8V26M16 13Q9 3 3 6Q2 18 16 17Q5 18 8 26Q15 25 16 18Q17 25 24 26Q27 18 16 17Q30 18 29 6Q23 3 16 13M12 5L16 9L20 5',
    'M16 30V2M16 2Q5 11 16 18Q27 11 16 2M16 26Q4 26 4 14Q16 17 16 26Q28 26 28 14Q16 17 16 26',
    'M2 14Q8 4 16 14T30 14M2 20Q8 10 16 20T30 20M6 25Q11 19 16 25T26 25M15 5A2 2 0 1 0 19 5A2 2 0 1 0 15 5',
    'M16 2V7M16 25V30M2 16H7M25 16H30M6 6L10 10M22 22L26 26M6 26L10 22M22 10L26 6M16 10A6 6 0 1 1 16 22A6 6 0 1 1 16 10',
    'M5 23L3 8L12 16L16 4L20 16L29 8L27 23ZM6 27H26M16 20V21',
    'M6 28V12L16 3L26 12V28M12 28V15H20V28M2 28H30M16 9V11',
    'M16 2L28 9V23L16 30L4 23V9ZM4 9L16 16L28 9M16 16V30M10 6L22 13V27M10 27V13L22 6',
    'M16 3Q-3 15 16 29Q35 15 16 3ZM16 3Q9 15 16 29Q23 15 16 3M5 7Q-2 15 5 25M27 7Q34 15 27 25',
    'M2 16Q16 -3 30 16Q16 35 2 16ZM16 9A7 7 0 1 1 16 23A7 7 0 1 1 16 9M16 1V6M16 26V31M16 13V19'
  ];
  const paths = glyphs.map(d => new Path2D(d));
  const size = {w:0,h:0,d:1,cx:0,cy:0,s:1,mobile:false};
  let c = ctx, cache = '', skyKey = '', targets = [];
  function random(seed) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    };
  }
  function dot(x,y,r,fill,stroke,width=1) {
    c.beginPath(); c.arc(x,y,r,0,tau);
    if(fill) { c.fillStyle=fill; c.fill(); }
    if(stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function line(points,color,width=1,closed=false) {
    c.beginPath(); c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) c.lineTo(...points[i]);
    if(closed) c.closePath();
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }
  function shape(points,color,stroke,width=1) {
    c.beginPath(); c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++) c.lineTo(...points[i]);
    c.closePath(); c.fillStyle=color; c.fill();
    if(stroke) {c.strokeStyle=stroke; c.lineWidth=width; c.stroke();}
  }
  function glow(x,y,r,inner,outer,spread=.32) {
    const grad=c.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,inner);grad.addColorStop(spread,outer);grad.addColorStop(1,'rgba(0,0,0,0)');
    dot(x,y,r,grad);
  }
  function flare(x,y,r,col='#fff2ca') {
    glow(x,y,r*3,col+'bb',col+'36');
    shape([[x,y-r*1.1],[x+r*.12,y-r*.12],[x+r*1.5,y],[x+r*.12,y+r*.12],[x,y+r*1.1],[x-r*.12,y+r*.12],[x-r*1.5,y],[x-r*.12,y-r*.12]],col);
  }
  function polar(r,a) {return [r*Math.sin(a),-r*Math.cos(a)];}
  function radial(a,r1,r2,color,width=1) {line([polar(r1,a),polar(r2,a)],color,width);}
  function arc(radius,a,b,color,width=1) {
    c.beginPath();c.arc(0,0,radius,a-Math.PI/2,b-Math.PI/2);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function wedge(r1,r2,a,b,fill,stroke,width=1) {
    c.beginPath();c.arc(0,0,r2,a-Math.PI/2,b-Math.PI/2);
    c.arc(0,0,r1,b-Math.PI/2,a-Math.PI/2,true);c.closePath();
    c.fillStyle=fill;c.fill();
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
  }
  function sigil(id,x,y,scale,color,width=1.5) {
    c.save();c.translate(x,y);c.scale(scale,scale);c.translate(-16,-16);
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(paths[id]);c.restore();
  }
  function layer(surf,w,h) {
    surf.width=Math.round(w*size.d);surf.height=Math.round(h*size.d);
    c=surf.getContext('2d');c.setTransform(size.d,0,0,size.d,0,0);
  }
  function resize() {
    const {width:w,height:h}=stage.getBoundingClientRect();
    const mobile=matchMedia('(max-width: 850px)').matches;
    const d=Math.min(window.devicePixelRatio || 1, 2,Math.sqrt(2950000/(w*h)));
    Object.assign(size,{w,h,d,mobile,cx:w*(mobile?.5:.683),cy:h*(mobile?.49:.505),
      s:Math.min(w*(mobile?.99:.598),h*(mobile?.975:.88))/1000});
    layer(canvas,w,h);cache=skyKey='';
  }
  // Low-resolution fractal dust and fine stars are baked once per view.
  function nebula(key) {
    const {w,h,cx,cy,mobile}=size;
    const rand=random(8924+key);
    const n=128, lut=Float32Array.from({length:n*n},rand);
    function noise(x,y) {
      let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
      const i1=(i+1)&127,j1=((j+1)&127)*n;
      i&=127;j=(j&127)*n;u*=u*(3-2*u);v*=v*(3-2*v);
      return (lut[j+i]*(1-u)+lut[j+i1]*u)*(1-v)+(lut[j1+i]*(1-u)+lut[j1+i1]*u)*v;
    }
    const texture=document.createElement('canvas');
    const tw=texture.width=Math.min(840,Math.ceil(w)),th=texture.height=Math.ceil(tw*h/w);
    const tc=texture.getContext('2d'),im=tc.createImageData(tw,th);
    const palette=[[36,114,127],[40,101,110],[75,96,157],[91,82,141]][key];
    for(let y=0,i=0;y<th;y++) for(let x=0;x<tw;x++,i+=4) {
      const px=x/tw,py=y/th,dx=(px-cx/w)*w/h,dy=py-cy/h;
      const m=noise(dx*3+12,dy*4+7);
      const u=dx*3.1+12+m,v=dy*5+10+m;
      let sum=0,p=1;
      for(let j=0;j<6;j++,p*=2) sum+=noise(u*p,v*p)/Math.pow(p,.76);
      const band=Math.exp(-Math.abs(dy+dx*.53+m*.16-.045)*4);
      const mist=Math.pow(Math.max(0,sum-.46),2.1)*(.13+.97*band);
      const dust=Math.max(0,noise(7*u,9*v)-.55)*mist;
      const warmth=Math.exp(-(dx*dx+dy*dy)*3.1)*sum*.63;
      const vignette=.85-.23*Math.min(1,dx*dx+dy*dy);
      const grain=(rand()-.5)*8;
      im.data[i]=(5+mist*palette[0]+dust*40+warmth*86)*vignette+grain;
      im.data[i+1]=(21+mist*palette[1]+dust*49+warmth*52)*vignette+grain;
      im.data[i+2]=(27+mist*palette[2]+dust*44+warmth*24)*vignette+grain;
      im.data[i+3]=255;
    }
    tc.putImageData(im,0,0);c.drawImage(texture,0,0,w,h);
    const stars=Math.min(6500,w*h/255);
    for(let i=0;i<stars;i++){
      const x=rand()*w,y=rand()*h;
      const b=rand()**7,r=.26+b*.95;
      c.globalAlpha=.24+rand()*.65;
      if(rand()<.0045) flare(x,y,rand()*3+2);
      else dot(x,y,r,rand()<.4?'#b8e4ed':'#ffe6b4');
    }
    c.globalAlpha=1;
    if(!mobile) {
      const shade=c.createLinearGradient(0,0,w*.64,0);
      shade.addColorStop(0,'#051013fa');shade.addColorStop(.38,'#061316e8');
      shade.addColorStop(.58,'#061316c2');shade.addColorStop(1,'#06131600');
      c.fillStyle=shade;c.fillRect(0,0,w,h);
    }
    const border=c.createLinearGradient(0,0,0,h);
    border.addColorStop(0,mobile?'#061316':'#040d10c9');border.addColorStop(.17,'#06131600');
    border.addColorStop(.78,'#06131600');border.addColorStop(1,mobile?'#061316':'#041114da');
    c.fillStyle=border;c.fillRect(0,0,w,h);
  }
  function sun(x,y,r,eclipse=false,blue=false) {
    c.save();c.translate(x,y);
    const rand=random(8011);
    const white=blue?'#efffff':'#fffad1',gold=blue?'#8beeff':'#ffc45c',red=blue?'#3289c8':'#e95819';
    c.globalCompositeOperation='lighter';
    glow(0,0,r*4.4,gold+'66',red+'4c',.38);
    glow(0,0,r*2.15,white+'f0',gold+'aa',.47);
    for(let i=0;i<(eclipse?680:170);i++) {
      const a=rand()*tau,length=1+rand()**4*1.18;
      radial(a,r*.96,r*length,gold+'23',.2+rand()*1.8);
    }
    c.globalCompositeOperation='source-over';
    const g=c.createRadialGradient(-r*.21,-r*.18,0,0,0,r);
    g.addColorStop(0,'#fffefa');g.addColorStop(.7,white);g.addColorStop(.93,gold);g.addColorStop(1,white);
    dot(0,0,r,g,white,1.8);
    if(eclipse) {
      const disc=c.createRadialGradient(-r*.1,-r*.05,r*.16,0,0,r*1.05);
      disc.addColorStop(0,'#07181b');disc.addColorStop(.75,'#0e2426');disc.addColorStop(1,'#814125');
      dot(-r*.15,-r*.09,r*.98,disc,'#ffd17499',1.2);
      flare(r*.41,r*.89,r*.15);
      c.save();c.scale(1,.052);glow(0,r*17,r*3.2,'#fffae5d4','#ffcb6961');c.restore();
    }
    c.restore();
  }
  function stone(x,y,r,a,seed) {
    c.save();c.translate(x,y);c.rotate(a);
    const rand=random(seed);
    const verts=Array.from({length:7},(_,i)=>polar(r*(.61+rand()*.53),tau*i/7));
    c.scale(.75,1.35);
    shape(verts,'#0a1a1f','#111d1d',.7);
    shape([verts[1],verts[2],verts[3],[r*.14,r*.1],verts[0]],'#395151');
    shape([verts[0],verts[1],verts[2],[r*.28,-r*.5]],'#b08858');
    line([verts[0],verts[1],verts[2]],'#e0b576',1.1);
    line([verts[4],verts[5],[0,r*.26],verts[2]],'#233231',.8);
    c.restore();
  }
  function debris(seed,n,r) {
    const rand=random(seed);
    for(let i=0;i<n;i++) {
      const a=rand()*tau,d=r+rand()*174;
      const [x,y]=polar(d,a);
      stone(x,y,rand()**4*17+1,a+rand(),i+seed);
    }
  }
  // Hand-cut, segmented masonry. A shallow extruded edge casts a deep shadow.
  function masonry(ri,ro,count,seed,broken=false) {
    const rand=random(seed);
    const width=ro-ri,inc=tau/count;
    dot(0,0,(ri+ro)/2,null,'#0a1719',width);
    for(let i=0;i<count;i++) {
      const a=i*inc+.003,b=(i+1)*inc-.003;
      const light=.5+.5*Math.cos(a-2.2);
      if(broken && (i===6 || i===count-3)) continue;
      const lip=ro-(rand()<.2?rand()*width*.19:0);
      const l=12+light*14+rand()*8;
      const patina=rand()<.38;
      const fill=patina?'hsl(173 19% '+l+'%)':'hsl(34 21% '+l+'%)';
      wedge(ri,lip,a,b,fill,'#071415',1.6);
      arc(ri+1.6,a,b,'rgba(255,215,141,'+(.38+light*.54)+')',3.3);
      arc(lip-1,a,b,'#96ac987d',1.75);
      radial(a+.003,ri+2,lip,'#f3d09a69',1.7);
      radial(b-.004,ri,lip,'#162321',2.2);
      const mid=ri+width*(.32+rand()*.15);
      arc(mid,a,b,'#0a1618ae',width*.31);
      arc(mid-width*.15,a,b,'#d7c29370',1.4);
      if(rand()<.5) arc(lip-5,a,b,'#bd8d4a9e',1.3);
      for(let j=0;j<14;j++) {
        const angle=a+rand()*(b-a);
        let t=ri+rand()*.8*width;
        radial(angle,t,t+rand()*width*.2,rand()<.6?'#01161b5c':'#d8ae6d63',.4+rand()*2.2);
      }
      for(let j=0;j<5;j++) {
        const t=ri+rand()*.94*width;
        arc(t,a+inc*rand()*.4,b-inc*rand()*.3,'#0511175e',rand()*2.1);
      }
      if(i%3===0) {
        const side=inc*.18;
        wedge(ri-3,lip+2,a,a+side,'#63543c','#c89e59',1);
        radial(a+side*.5,ri+2,lip-2,'#06161a',2);
        dot(...polar(ri+width*.62,a+side*.5),2.3,'#ffdf95');
      }
    }
    for(let i=0;i<count*4;i++) radial(i*inc/4,ri+2,ri+6,i%4?'#9c7d4a':'#ffe797',1.7);
  }
  function arch(ending=false) {
    const rand=random(5549);
    c.save();c.rotate(-.53);c.scale(1,.78);
    for(let i=0;i<5;i++) {
      const r=423+i*25;
      dot(0,0,r,null,i%2?'#a7d6ce2b':'#ffd19357',1);
      for(let j=0;j<90;j++) radial(tau*j/90,r,r+(j%5?2.4:10),'#c4c6a674',1);
    }
    for(let i=0;i<7;i++) flare(...polar(470,i*tau/7+.3),i%2?3:6);
    c.save();c.translate(-3,37);
    for(let i=0;i<8;i++){
      dot(0,-i*4.9,352,null,i%3?'#08151a':'#49412e',123);
    }
    c.restore();
    if(!ending) debris(147,114,398);
    for(let j=0;j<104;j++) {
      const a=j*tau/104,w=.004+rand()*.028,len=rand()**3*71+7;
      wedge(405,413+len,a,a+w,'#0c191e','#44544a',1);
      radial(a,410,413+len,'#ad9363b0',1.4);
      if(j%7===0) {
        wedge(387,452,a-.025,a+.025,'#0e2123','#bd9c64',1.5);
        radial(a,390,478,'#c6a36d',1.8);flare(...polar(473,a),4);
      }
    }
    masonry(352,417,44,114,true);
    masonry(310,348,64,129);
    masonry(267,304,36,662,true);
    dot(0,0,260,null,'#efb364',3);
    dot(0,0,250,null,'#edc57681',1.4);
    for(let i=0;i<16;i++){
      const a=i*tau/16;
      wedge(253,365,a-.021,a+.021,'#182421','#c89856',1.5);
      radial(a,259,350,'#8e6537',6);
      radial(a,264,321,'#ffca76',1.2);
      dot(...polar(284,a),7,'#142d2d','#d5a967',2.7);
      dot(...polar(284,a),2.9,i%2?'#9defe0':'#ffce87');
      if(i%4===0) {
        wedge(194,262,a-.012,a+.012,'#171c1a','#eaba71',1.4);
        radial(a,168,250,'#f9c272',2);
        flare(...polar(169,a),4);
      }
    }
    c.restore();
    if(!ending) {
      sun(0,0,114,true);
      for(let i=0;i<13;i++){
        const a=rand()*tau;
        stone(...polar(201+rand()*35,a),rand()**3*10+1,a,733+i);
      }
    }
  }
  function landscape() {
    const {w,h,mobile,cx,s}=size;
    const rand=random(934);
    const frontY=h*(mobile?.89:.858),base=cx-138*s;
    const haze=c.createLinearGradient(0,h*.64,0,h);
    haze.addColorStop(0,'#3f888600');haze.addColorStop(.62,'#5e988842');haze.addColorStop(1,'#11303900');
    c.fillStyle=haze;c.fillRect(0,h*.63,w,h*.4);
    for(let j=0;j<4;j++) {
      let y=0,vel=0;
      const points=[[0,h]];
      for(let x=0;x<w+10;x+=3) {
        vel=vel*.82+(rand()-.5)*3.7;
        y=y*.966+vel+(rand()-.5)*6;
        const off=Math.abs(x/w-.61);
        const incline=Math.cos(x/w*24+j*2.8)*.023;
        points.push([x, h*(.842+j*.046+incline-Math.min(.25,off)*.19)+y*s*.63]);
      }
      points.push([w,h]);
      shape(points,['#24403ed9','#172e31','#0e2226','#071619'][j],j<2?'#e7d4ae40':'#56635f',.75);
    }
    c.save();c.translate(base,frontY);c.scale(s,s);
    const cliff=[[-500,330],[-326,128],[-236,80],[-157,51],[-95,45],[-64,25],[-39,25],[-24,6],[-8,2],[13,3],[28,0],[56,6],[72,21],[59,27],[63,41],[27,86],[100,143],[184,179],[255,440]];
    shape(cliff,'#061216','#9b8a64',1);
    for(let j=0;j<44;j++) {
      const x=rand()*360-280,y=Math.max(14,-x*.32)+rand()*78;
      shape([[x,y],[x+rand()*35,y-5],[x-24,y+rand()*66]],rand()>.5?'#162425':'#23312e');
    }
    // A surveyor on the lip of the escarpment gives the ring scale.
    c.scale(1.06,1.06);
    line([[-7,3],[-1,-13],[5,3]],'#070e10',5);
    shape([[-7,-12],[-7,-27],[-1,-32],[6,-26],[4,-10]],'#0a1013','#e6b16a',.9);
    dot(0,-33,5,'#121b1c','#f5c780',1.25);
    line([[3,-26],[10,-20],[14,-22]],'#ede1b9',1.5);
    line([[14,2],[14,-43]],'#0a1717',2);
    flare(14,-43,3);
    shape([[-4,-28],[-19,-32],[-30,-29],[-42,-34],[-29,-26],[-18,-26]],'#f29342');
    c.restore();
    const gradient=c.createLinearGradient(0,0,mobile?0:w*(.55),mobile?h:0);
    gradient.addColorStop(0,mobile?'#06131600':'#061316');gradient.addColorStop(mobile?.86:.5,mobile?'#06131600':'#061316da');
    gradient.addColorStop(1,mobile?'#061316':'#06131600');
    c.fillStyle=gradient;c.fillRect(0,0,w,h);
  }
  const radii=[[113,197],[221,306],[330,416]];
  const ringNames=['Inner','Middle','Outer'];
  function target(id,x,y,w,h,label,cls='') {
    targets.push({id,x:size.cx+x*size.s,y:size.cy+y*size.s,w:w*size.s,h:h*size.s,label,cls});
  }
  function wheel(state) {
    const {rings,active,stage}=state;
    const complete=stage==='geometryResult';
    const rand=random(801);
    dot(0,0,439,'#051416b8','#d7bc7982',1.5);
    dot(0,0,449,null,'#ddc79465',1);
    for(let i=0;i<120;i++) {
      radial(i*tau/120,434, i%10 ? 443:458,i%10?'#acc6b566':'#ffd385', i%10?1.5:3);
      if(i%10===0) dot(...polar(465,i*tau/120),3.7,'#edc589');
    }
    for(let i=0;i<20;i++) stone(...polar(rand()*45+464,rand()*tau),rand()**3*9+1,rand()*tau,i+928);
    sun(0,0,55,complete);
    let from=0,powered=true;
    for(let i=0;i<3;i++) {
      const [ri,ro]=radii[i],angle=rings[i]*step,turn=grooves[i]*step;
      const previous=i?radii[i-1][1]:55;
      if(powered) {
        radial(from,previous,ri+1,'#ffb3414d',23);
        radial(from,previous,ri+1,'#fff0b0',6);
        flare(...polar(ri-3,from),10);
      }
      powered=powered && rings[i]===starts[i];
      c.save();c.rotate(angle);
      masonry(ri,ro,18+i*6,923+i);
      if(i===active&&!complete) {
        dot(0,0,ro+4,null,'#fdda88',3);
        dot(0,0,ri-3,null,'#fdda88',2);
        for(let j=0;j<12;j++) radial(step*j,ro+4,ro+11,'#ffda8b',3);
      }
      const mid=(ri+ro)/2;
      if(turn>0) arc(mid,0,turn,'#0c191a',24);
      else arc(mid,turn,0,'#0c191a',24);
      const points=[[0,-ri],[0,-mid+6]];
      for(let j=0;j<=56;j++) points.push(polar(mid,turn*j/56));
      points.push(polar(ro,turn));
      c.lineJoin='round';
      line(points,'#091616',20);
      line(points,powered?'#ed9f3f':'#9b7954',11);
      line(points,powered?'#fff5b4':'#e5c785',powered?5.5:2.8);
      for(let j=1;j<=Math.abs(grooves[i]);j++) {
        c.save();c.rotate((j-.5)*Math.sign(turn)*step);c.translate(0,-mid);
        c.scale(Math.sign(turn),1);
        line([[-7,-9],[3,0],[-7,9]],powered?'#fffed0':'#f9d590',4);c.restore();
      }
      dot(0,-ri-8,16,'#07181b',powered?'#fdf6cf':'#f5c378',4);
      dot(0,-ri-8,7,powered?'#fffbc1':'#72553a');
      c.rotate(turn);
      shape([[0,-ro-7],[14,-ro+8],[0,-ro+23],[-14,-ro+8]],powered?'#ffe593':'#1b2a25','#ffe3a3',3);
      c.restore();
      from=angle+turn;
    }
    if(complete) {
      radial(from,415,497,'#fff2ab',7);
      flare(...polar(449,from),29);
      glow(0,0,237,'#ffd58241','#ffc26116');
      sigil(8,0,0,2.4,ice,1.3);
    }
  }
  function moonLayout(state) {
    const eye={x:(state.seal-1)*21,y:246};
    const moons=state.moons.map((v,i)=>{
      const sunX=i?302:-302,sunY=i?-242:-290,y=i?-20:-47;
      const focus=sunX+(eye.x-sunX)*(y-sunY)/(eye.y-sunY);
      const x0=focus-state.goal[i]*30;
      return {x:x0+v*30,y,x0,sunX,sunY,on:v===state.goal[i],color:i?'#9de2ff':'#ffd28b'};
    });
    return {moons,eye};
  }
  function ellipse(x,y,rx,ry,col,stroke,width=1) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);
    if(col){c.fillStyle=col;c.fill();}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
  }
  function eyeShape(x,y,r,open,blink=false) {
    c.save();c.translate(x,y);
    const col=open?ice:hue;
    if(blink) {
      line([[-r,0],[-r*.37,r*.11],[r*.37,r*.11],[r,0]],col,Math.max(2,r*.07));
      c.restore();return;
    }
    c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.34,-r*.95,r*.34,-r*.95,r,0);
    c.bezierCurveTo(r*.34,r*.95,-r*.34,r*.95,-r,0);
    c.fillStyle=open?'#071719':'#372c22';c.fill();
    c.strokeStyle=col;c.lineWidth=Math.min(3.5,r*.1);c.stroke();
    dot(0,0,r*.57,open?'#70d6c1':'#d7a866',col,2);
    ellipse(0,0,r*.13,r*.43,'#05151c');
    if(open && r>25) {
      flare(-r*.17,-r*.19,r*.12,'#e1fff6');
      for(let i=0;i<66;i++) radial(i*tau/66,r*.32,r*.53,'#0c454bc9',1.6);
    }
    c.restore();
  }
  function transit(state) {
    const {moons,eye}=moonLayout(state);
    const complete=state.stage==='shadowResult';
    c.save();c.translate(eye.x,eye.y);c.scale(1,.41);
    for(let i=0;i<7;i++) ellipse(0,93-i*14,402,381,'#111f23',i%2?'#354240':'#af8555',3);
    masonry(293,401,36,709);masonry(208,291,32,118);
    for(let i=0;i<50;i++) radial(i*tau/50,69,199,'#f3d9a051',i%5?2:6);
    dot(0,0,180,null,'#be9a65',4);
    c.restore();
    for(let i=0;i<2;i++) {
      const m=moons[i];
      const {x,y,sunX,sunY,color}=m;
      const trace=(to,extra=0)=>[sunX+(x-sunX+extra)*(to-sunY)/(y-sunY),to];
      const end=448;
      const l=trace(end,-33),r=trace(end,33);
      shape([[sunX,sunY],[x+33,y],[x-33,y]],color+'22');
      line([[sunX,sunY],l],color+'66',1.5);line([[sunX,sunY],r],color+'66',1.5);
      const g=c.createLinearGradient(0,y,0,end);
      g.addColorStop(0,'#040c15ee');g.addColorStop(.83,'#01070be8');g.addColorStop(1,'#00030a00');
      shape([[x-35,y],[x+35,y],r,l],g);
      c.setLineDash([6,9]);line([[x,y],trace(end-28)],m.on?ice:color+'ba',2.2);c.setLineDash([]);
      sun(sunX,sunY,i?70:79,false,!!i);
      for(let j=0;j<3;j++) dot(sunX,sunY,97+j*18,null,color+'69',1.2);
    }
    moons.forEach((m,i)=>{
      const {x,y,x0,color}=m;
      const selected=i===state.active&&!complete;
      const length=240;
      line([[x0-18,y],[x0+length+18,y]],'#0c1a21',10);
      line([[x0-18,y],[x0+length+18,y]],selected?color:color+'ad',2.7);
      for(let j=0;j<=8;j++) {
        line([[x0+j*30,y-8],[x0+j*30,y+8]],color,2.8);
        dot(x0+j*30,y,3.8,'#0b1720',color,1.5);
      }
      const sphere=c.createRadialGradient(x+(i?18:-18),y-23,1,x,y,39);
      sphere.addColorStop(0,i?'#70989d':'#b67e51');sphere.addColorStop(.46,i?'#234451':'#5d3b2b');sphere.addColorStop(.94,'#08101b');
      dot(x,y,37,sphere,color,2.7);
      for(let j=0;j<6;j++) {
        c.save();c.translate(x,y);c.rotate(-.8+j*.04);
        arc(28+j*1.6,-.4+j*.1,.6+j*.12,color+'88',1);c.restore();
      }
      dot(x,y,46,null,m.on?ice:selected?color:'#d9e8d88c',selected?3:1.9);
      if(m.on) flare(x,y-44,10,ice);
      else {
        for(const dir of [-1,1]) {
          line([[x+dir*11,y-8],[x+dir*18,y],[x+dir*11,y+8]],'#fff9e0',3.3);
        }
      }
      if(!complete) target('moon'+i,x,y,104,104,(i?'Blue':'Gold')+' moon, position '+(state.moons[i]+1)+' of 9','grab');
    });
    glow(eye.x,eye.y,142,complete?'#6ae7cea8':'#feb96081',complete?'#76fbd944':'#f7b34828');
    eyeShape(eye.x,eye.y,56,complete,state.blink);
    for(let j=0;j<2;j++) {
      const angle=Math.PI*j+Math.PI*.5;
      c.save();c.translate(eye.x,eye.y);
      dot(...polar(83,angle),8,moons[1-j].on?ice:'#081920',moons[1-j].color,2.5);
      c.restore();
    }
    if(complete) {
      for(let j=0;j<12;j++) {
        const a=tau*j/12;
        const [x,y]=polar(254,a);
        glow(eye.x+x,eye.y+y*.425,59,'#5eeace8a','#5eeace4c');
        eyeShape(eye.x+x,eye.y+y*.425,23,true,state.blink);
      }
    }
  }
  // Old and new traces share these five physical stones.
  function pillarPosition(i) {
    return {x:(i-2)*183,y:73+Math.abs(i-2)*48};
  }
  function traces(state) {
    const finished=state.stage==='timeResult';
    const count=state.answer.length;
    const rand=random(721);
    c.save();c.translate(0,-113);
    c.rotate(-.43);c.scale(1,.8);
    for(let j=0;j<5;j++) dot(0,0,252+j*30,null,'#efca8f6c',1.6);
    for(let j=0;j<96;j++) radial(j*tau/96,277,j%4?291:304,j%4?'#b39270':'#f6d280',1.9);
    for(let j=0;j<12;j++) {
      const [x,y]=polar(331,j*tau/12);dot(x,y,5,j%3?'#ebd4a0':'#101d23','#eace98',2);
    }
    c.rotate(-count*tau/12);radial(.25,0,318,'#f7d390',3);flare(...polar(314,.25),12);
    c.restore();
    sun(0,-176,99,true);
    if(finished) sigil(state.seal,0,-176,3.55,ice);
    debris(741,62,442);
    for(let i=0;i<5;i++) {
      const {x,y}=pillarPosition(i);
      const lit=state.answer.includes(i),selected=state.pulse===i;
      const h=161+rand()*26,w=65;
      c.save();c.translate(x,y);
      const body=c.createLinearGradient(0,-h,0,h);
      body.addColorStop(0,lit?'#3b776d':'#3e4444');body.addColorStop(.39,'#142329');body.addColorStop(1,'#050e17');
      if(selected||lit) glow(0,0,201,lit?'#7fe4cfaa':'#fed086bb',lit?'#6be6ce52':'#fdb65646');
      shape([[-w,-h+31],[-30,-h],[w-18,-h+13],[w,-h+36],[w,h-31],[32,h+27],[-w,h-22]],body,lit?ice:selected?hue:'#ad9369',2.2);
      shape([[-w,-h+31],[-30,-h],[-34,-h+56],[-48,-31],[-48,h-18],[-w,h-22]],'#71563c','#97835f',1.6);
      shape([[-w,-h+31],[-30,-h],[w-18,-h+13],[w,-h+36],[15,-h+22],[-34,-h+56]],'#917d60','#edcb8b',2.1);
      shape([[w,-h+36],[w-13,-h+44],[w-13,h-8],[w,h-31]],'#0a1219','#4f503f');
      for(let j=0;j<36;j++) {
        const tx=rand()*104-51,ty=rand()*269-123;
        line([[tx,ty],[tx+rand()*2,ty+rand()*36]],rand()>.5?'#bc925332':'#000b1199',rand()*2.2);
      }
      for(const d of [-1,1]) {
        line([[-40,d*85],[0,d*95],[42,d*85]],'#c5a36d',1.4);
        line([[0,d*72],[0,d*108]],'#eec681',2.6);
      }
      dot(0,0,48,lit?'#123733':selected?'#594525':'#0a1a1f',lit?ice:selected?'#fff7da':'#bea573',2.7);
      sigil(state.stones[i],0,0,2.36,lit?ice:selected?'#ffebac':'#f6d59f',1.55);
      if(lit||selected) flare(0,-94,11,lit?ice:hue);
      if(!finished) {
        const label=String(i+1);
        c.font='500 29px Menlo, monospace';c.textAlign='center';c.fillStyle=lit?ice:'#ffe5ae';c.fillText(label,0,143);
        target('monolith'+i,x,y,144,333,'Stone '+(i+1)+', '+names[state.stones[i]]+(lit?', returned':''),'slab');
      }
      c.restore();
    }
    if(count) {
      const points=state.answer.map(i=>{const p=pillarPosition(i);return [p.x,p.y-94];});
      line(points,ice,3);
      if(finished) line([points[points.length-1],[0,-110],points[0]],ice,2.1);
    }
  }
  function creature(state) {
    const sending=state.stage==='gift',sent=state.stage==='end';
    c.save();c.scale(.98,.98);
    arch(true);c.restore();
    c.save();
    c.scale(1,.77);
    glow(0,0,320,'#e3fff4','#6ae4dc9e',.69);
    dot(0,0,190,'#082125','#fff5c3',2);
    c.restore();
    const rand=random(192);
    c.save();c.rotate(-.17);
    for(let i=0;i<228;i++) {
      const a=i/228*tau;
      let radius=220+Math.sin(7*a+.4)*32+Math.cos(3*a)*19;
      if(sent) radius+=30*Math.sin(((state.memory[1]??0)+1)*a);
      const [x,y]=polar(radius,a);
      const [x2,y2]=polar(146,a+.55);
      const [x3,y3]=polar(radius*.88,a+.38);
      const [x4,y4]=polar(108,a+.23);
      c.beginPath();c.moveTo(x4,y4*.77);
      c.bezierCurveTo(x2,y2*.7,x3,y3*.91,x,y*.72);
      c.strokeStyle=i%4?'#89dfcaa9':'#ffce87d1';c.lineWidth=rand()*1.9+.45;c.stroke();
      if(i%5===0) dot(x,y*.72,rand()*2.9+1,i%10?ice:hue);
    }
    c.restore();
    for(let j=0;j<5;j++){
      c.save();c.rotate(j*.12-.25);
      ellipse(0,0,120+j*8,75+j*5,'#081a21',j%2?'#8ae9d9':'#c3ab73',1.8);
      c.restore();
    }
    glow(0,0,99,'#4e918372','#35676248');
    if(state.stage==='identify') eyeShape(0,0,74,true);
    else sigil(state.seal,0,0,3.5,'#c7fff0',1.3);
    if(!sending&&!sent) return;
    const stars=Array.from({length:7},(_,i)=>polar(338+(i%2?24:0),i*tau/7-.1));
    const links=state.memory.map(i=>stars[i]);
    if(sent&&links.length) links.push(links[0]);
    if(links.length>2&&!sent) {
      c.setLineDash([6,9]);line([links.at(-1),links[0]],'#fff3c9b0',2.4);c.setLineDash([]);
    }
    if(links.length>1) {
      line(links,'#ffe9b530',10);line(links,'#fff3c9',3.2);
    }
    stars.forEach(([x,y],i)=>{
      const used=state.memory.includes(i);
      if(!used&&sent) return;
      dot(x,y,34,used?'#6c5634':'#0c1b22',used?hue:'#9ecdc6',2.6);
      flare(x,y,used?22:14,used?'#fff5c8':ice);
      if(sending) {
        c.fillStyle='#ffebbb';c.textAlign='center';
        c.font='500 26px Menlo, monospace';c.fillText(String(i+1),x,y+65);
        target('star'+i,x,y,114,114,'Star '+(i+1)+(used?', joined':''),'star');
      }
    });
  }
  function place() {c.translate(size.cx,size.cy);c.scale(size.s,size.s);}
  function negative(t) {
    // The Returner sees unlit space as the brightest part of its world.
    const film=c.createRadialGradient(0,0,20,0,0,485);
    film.addColorStop(0,'#e5e9d8');film.addColorStop(.83,'#b3ddd1');film.addColorStop(1,'#a4ced000');
    c.save();c.globalCompositeOperation='difference';dot(0,0,485,film);c.restore();
    dot(0,0,475,null,'#bee9daba',1.8);
    arc(475,0,t*tau,'#fff0c3',4);
    for(let i=0;i<60;i++) radial(i*tau/60,475,i%5?482:492,'#e4f8d7b8',1.8);
    flare(...polar(475,t*tau),14,'#fff0c3');
  }
  function render(state) {
    if(!size.w) resize();
    const {w,h,mobile}=size;
    const hero=state.stage==='intro',reverse=state.reverse!=null;
    const key=state.stage.startsWith('geometry')?1:state.stage.startsWith('shadow')?2:state.stage.startsWith('time')?3:0;
    targets=[];
    const skyType=reverse?0:key;
    if(skyKey!==skyType) {
      layer(sky,w,h);nebula(skyType);skyKey=skyType;cache='';
    }
    const scene=hero?'hero':skyType;
    if(cache!==scene) {
      layer(plate,w,h);c.drawImage(sky,0,0,w,h);
      if(hero) {
        c.save();place();c.translate(mobile?0:12,-29);
        c.scale(mobile?1.08:1.21,mobile?1.08:1.21);
        arch();c.restore();landscape();
      }
      cache=scene;
    }
    c=ctx;c.drawImage(plate,0,0,w,h);
    if(!hero) {
      c.save();place();
      if(key===1) wheel(state);
      else if(key===2) transit(state);
      else if(key===3) traces(state);
      else creature(state);
      if(reverse) negative(state.reverse);
      c.restore();
    }
    if(hero && state.signed) {
      c.save();place();c.translate(mobile?0:12,-29);
      sigil(state.seal,0,0,3.6,'#ffe8b68c',1.25);c.restore();
    }
    return reverse?[]:targets;
  }
  function local(e) {
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left-size.cx)/size.s,y:(e.clientY-r.top-size.cy)/size.s};
  }
  return {render,resize,local,ringNames,names,glyphs,radii,starts,moonLayout};
})();
