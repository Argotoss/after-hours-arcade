(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const {sin, cos} = Math;
  // Offshore water, shallows, sunlight, two corals, kelp and its new growth.
  const pools = [
    ['#177bad','#23bfcb','#8cebdd','#f35a50','#ffac49','#147b72','#94cf54'],
    ['#217c9e','#22c6b5','#a4f0ce','#ef5571','#ffbc42','#136c75','#b9d947'],
    ['#286db9','#39afd9','#98e9ed','#fc8240','#ef6490','#197e87','#77dac0'],
    ['#476eba','#49aed1','#b5e9e4','#ee5575','#ffae52','#286981','#92d672'],
    ['#207fa7','#35c3bf','#b7edc1','#e74957','#ff9552','#187d76','#c9dd55']
  ];

  function seeded(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function oval(c, x, y, a, b, color, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, TAU);
    c.fillStyle = color;
    c.fill();
  }
  function stroke(c, color, weight) {
    c.lineWidth = weight;
    c.strokeStyle = color;
    c.stroke();
  }
  function poly(c, pts, fill, ink, width = 1) {
    c.beginPath();
    c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++) c.lineTo(...pts[i]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    if (ink) stroke(c, ink, width);
  }

  // Neighbouring cells share rippled sides. A little white settles at each
  // junction where the refracted ribbons of light converge on the sand.
  function caustics(c,w,h,r) {
    c.save();
    const unit=Math.min(w/636,h/560);
    const dx=78*unit, dy=44*unit;
    const nx=Math.ceil(w/dx)+4, ny=Math.ceil((h+.13*w)/dy)+4;
    const net=[];
    for(let j=0;j<ny;j++){
      const row=[];
      for(let i=0;i<nx;i++){
        const x=(i-2+.42*(j%2)+.55*(r()-.5))*dx;
        const y=(j-2+.58*(r()-.5))*dy-.13*x;
        row.push([x,y+dy*1.1+sin(x/dx+j*.7)*dy*.23]);
      }
      net.push(row);
    }
    for(let j=0;j<ny-1;j++){
      for(let i=0;i<nx-1;i++){
        const [x,y]=net[j][i];
        const dist=Math.hypot((x/w-.5)*1.5,(y/h-.5)*1.55);
        c.globalAlpha=.22+Math.min(.59,dist*.75);
        for(const [u,v] of [net[j+1][i],net[j][i+1]]) {
          if(r()<.1) continue;
          const twist=(r()-.5)*.8;
          const cx=(x+u)*.5+(v-y)*twist, cy=(y+v)*.5-(u-x)*twist*.59;
          c.beginPath();
          c.moveTo(x,y);
          c.quadraticCurveTo(cx,cy,u,v);
          stroke(c,'#d7ffec15',unit*8);
          stroke(c,'#dcfff337',unit*2.35);
          c.quadraticCurveTo(cx+unit*(r()-.5)*9,cy+unit*(r()-.5)*9,x,y);
          c.fillStyle='#feffdb31';
          c.fill();
        }
        oval(c,x,y,unit*(2+r()*4),unit*1.7,'#fffcd852',-.2);
      }
    }
    c.restore();
  }

  function water(c,w,h,p,r) {
    const light = c.createRadialGradient(w*.45,h*.39,0,w*.5,h*.47,Math.hypot(w,h)*.54);
    light.addColorStop(0,p[2]);
    light.addColorStop(.64,p[1]);
    light.addColorStop(1,p[0]);
    c.fillStyle = light;
    c.fillRect(0,0,w,h);
    // Broad, sloping shafts of light from the upper left.
    const shaft=c.createLinearGradient(0,0,w,-h*.55);
    for(const [pos,tint] of [[0,'#fffbc409'],[.17,'#ffffdd24'],[.2,'#ffffdd07'],
        [.27,'#fffbee24'],[.46,'#fffdd300'],[.53,'#fffccc11'],[.58,'#fffccc00']])
      shaft.addColorStop(pos,tint);
    c.fillStyle=shaft;
    c.fillRect(0,0,w,h);
    const phase = r()*TAU;
    for (let k=0;k<6;k++) {
      c.beginPath();
      for (let i=0;i<96;i++) {
        const a = i*TAU/96;
        const s = .73-k*.074+.045*sin(3*a+phase)+.03*cos(7*a+.3*k)+.017*sin(11*a);
        const x=w*(.48+s*cos(a)), y=h*(.47+s*sin(a));
        if(i===0) c.moveTo(x,y);
        else c.lineTo(x,y);
      }
      c.closePath();
      c.fillStyle = k%2 ? '#faffe411' : '#dcffef0a';
      c.fill();
      stroke(c,'#eeffdc24',1.8);
    }
    caustics(c,w,h,r);
    const unit=Math.min(w/636,h/560);
    for (let i=0;i<620;i++) {
      const x=w*r(), y=h*r();
      oval(c,x,y,(.4+r()*1.8)*unit,(.4+r())*unit,i%3 ? '#faffdf38':'#006e9422',-.24);
    }
  }

  function rock(c,x,y,a,b,r) {
    c.save();
    c.translate(x,y);
    c.rotate(r()*.8-.4);
    const rim = Array.from({length:10},(_,i) => {
      const t=(i+r()*.45)*TAU/10, s=.85+r()*.27;
      return [cos(t)*a*s,sin(t)*b*s];
    });
    oval(c,1,7,a*1.22,b*1.18,'#07596d48');
    poly(c,rim.map(([u,v])=>[u,v+5]),'#9f6047','#725448',1.8);
    poly(c,rim,'#df9f56','#915934',1.55);
    const cap = rim.map(([u,v])=>[u*.85-2,v*.8-2]);
    const stone=c.createLinearGradient(-a,-b*.9,a*.5,b*.8);
    stone.addColorStop(0,'#ffe9a7');
    stone.addColorStop(.52,r()<.5?'#edba69':'#f3c477');
    stone.addColorStop(1,'#da944c');
    poly(c,cap,stone);
    poly(c,[cap[5],cap[6],cap[7],cap[8],[0,-b*.3]],'#ffe59c');
    poly(c,[rim[1],rim[2],cap[2],cap[1]],'#c48040');
    c.beginPath();
    c.moveTo(...cap[5]);
    c.lineTo(...cap[6]);
    c.lineTo(...cap[7]);
    stroke(c,'#fff5ba',1.9);
    if(r()<.7){
      c.beginPath();
      c.moveTo(...rim[9]);
      c.lineTo(a*.51,-b*.29);
      c.lineTo(a*.37,-b*.38);
      c.lineTo(a*.12,-b*.15);
      stroke(c,'#b576398a',1.15);
    }
    for(let i=0;i<12;i++){
      const u=(r()-.5)*a*1.3, v=(r()-.5)*b*1.2;
      oval(c,u,v,.5+r()*1.8,.5+r(),i%2?'#b9693877':'#fff0bbbd',-.3);
    }
    c.restore();
  }

  function kelp(c,x,y,p,r) {
    c.save();
    c.translate(x,y);
    for(let i=-3;i<=3;i++) {
      c.save();
      c.rotate(i*.36+(r()-.5)*.24);
      const h=23+r()*33, b=6+r()*7;
      c.beginPath();
      c.moveTo(0,0);
      c.bezierCurveTo(-b,-h*.4,b*.16,-h*.68,-3,-h);
      c.bezierCurveTo(b*1.55,-h*.8,b*.24,-h*.42,0,0);
      c.fillStyle = i%2?p[5]:p[6];
      c.fill();
      stroke(c,'#135f61',1.25);
      c.beginPath();
      c.moveTo(0,-2);
      c.quadraticCurveTo(3,-h*.6,-2,-h*.88);
      stroke(c,'#f4fc9e87',1.1);
      if(i%2!==0){
        for(let j=0;j<3;j++){
          oval(c,2.4,-h*(.69-.115*j),1.2,.72,'#e1ee89af',-.65);
        }
      }
      c.restore();
    }
    c.restore();
  }

  function coral(c,x,y,color,r) {
    c.save();
    c.translate(x,y);
    c.rotate((r()-.5)*.49);
    c.scale(r()<.5?-1:1,.79+r()*.36);
    const fan = new Path2D(
      'M0 1 Q-6 -15 2 -26 T2 -49 L5 -63 M0 -22 Q-22 -24 -20 -42 L-23 -51 '+
      'M-19 -35 Q-35 -31 -37 -46 M-5 -23 Q-21 -10 -32 -23 L-33 -28 '+
      'M2 -35 Q-10 -38 -9 -50 L-12 -58 M3 -49 Q14 -49 15 -58 '+
      'M0 -16 Q23 -14 22 -33 L20 -43 M21 -28 Q34 -31 35 -42');
    const tips=new Path2D(
      'M-22 -45 Q-30 -45 -32 -54 M-10 -46 Q-4 -46 -4 -53 '+
      'M-27 -20 L-26 -27 M21 -32 Q12 -36 14 -42 M33 -37 Q30 -40 30 -47 '+
      'M-37 -41 L-43 -43 M-17 -31 L-12 -35 M13 -19 Q30 -14 35 -24');
    for(const [ink,width] of [['#9d4240',9], [color,6.7], ['#ffe6b36b',1.8]]){
      c.strokeStyle=ink;
      c.lineWidth=width;
      c.stroke(fan);
      c.lineWidth=width*.69;
      c.stroke(tips);
      if(ink===color) c.translate(-1,-.8);
    }
    for(let i=0;i<13;i++){
      const pos=r();
      oval(c,1+2*sin(pos*10),-13-pos*39,.75,.9,'#ffecbbce');
    }
    c.restore();
  }

  function scallop(c,x,y,a,size) {
    c.save();
    c.translate(x,y);
    c.rotate(a);
    c.scale(size,size);
    oval(c,0,1.5,15,12,'#713c3652');
    poly(c,[[-8,10],[0,2],[8,10]],'#ffba88','#944e43',1.5);
    c.translate(0,10);
    const fan=new Path2D();
    fan.moveTo(0,0);
    for(let i=-4;i<=4;i++) {
      const rad=24-i*i*.4, tilt=i*.246;
      fan.lineTo(rad*sin(tilt-.123),-rad*cos(tilt-.123));
      fan.quadraticCurveTo((rad+3)*sin(tilt),-(rad+3)*cos(tilt),
        rad*sin(tilt+.123),-rad*cos(tilt+.123));
    }
    fan.closePath();
    const glaze=c.createLinearGradient(0,-25,0,0);
    glaze.addColorStop(0,'#fffcda');
    glaze.addColorStop(.5,'#ffccaf');
    glaze.addColorStop(1,'#eb8870');
    c.fillStyle=glaze;
    c.fill(fan);
    c.strokeStyle='#995242';
    c.lineWidth=1.6;
    c.stroke(fan);
    for(let i=-4;i<=4;i++) {
      const rad=24-i*i*.4, tilt=i*.246;
      c.save();
      c.rotate(tilt);
      c.beginPath();
      c.moveTo(0,-1);
      c.lineTo(-2,-rad+1);
      c.lineTo(.1,-rad-.1);
      c.fillStyle=i%2?'#f39c83':'#ffb694';
      c.fill();
      c.beginPath();
      c.moveTo(.5,-4);
      c.lineTo(.9,-rad);
      stroke(c,'#fff5d5',1.2);
      c.restore();
    }
    c.restore();
  }

  function sponge(c,x,y) {
    c.save();
    c.translate(x,y);
    for(const [u,v,a,h,b] of [[-5,0,-.32,28,8],[6,1,.28,35,7],[0,3,.02,20,7.5]]){
      c.save();
      c.translate(u,v);
      c.rotate(a);
      c.beginPath();
      c.moveTo(-b,-h);
      c.bezierCurveTo(-b-2,-h*.7,-b+4,-3,0,0);
      c.quadraticCurveTo(b+3,0,b,-h);
      c.fillStyle='#ab67ad';
      c.fill();
      stroke(c,'#694573',1.6);
      oval(c,-b*.48,-h*.61,b*.21,h*.28,'#eea3ca');
      oval(c,0,-h,b+1,b*.65,'#774876');
      oval(c,0,-h,b,b*.52,'#f7afcb');
      oval(c,0,-h,b*.68,b*.32,'#713f7c');
      for(let j=0;j<4;j++) oval(c,b*(.19+.27*(j%2)),-h*.33-j*2.9,1,1,'#713e7b8c');
      c.restore();
    }
    c.restore();
  }

  function star(c,x,y,size,angle) {
    c.save();
    c.translate(x,y);
    c.rotate(angle);
    const points=Array.from({length:10},(_,i)=>{
      const s=size*(i%2 ? .4 : 1.16);
      return [s*cos(i*TAU/10),s*sin(i*TAU/10)];
    });
    c.beginPath();
    for(let i=0;i<10;i++){
      const [x,y]=points[i], [u,v]=points[(i+9)%10], [a,b]=points[(i+1)%10];
      c.lineTo(x*.77+u*.23,y*.77+v*.23);
      c.quadraticCurveTo(x,y,x*.77+a*.23,y*.77+b*.23);
    }
    c.closePath();
    c.fillStyle='#ff7440';
    c.fill();
    stroke(c,'#ad4328',1.55);
    for(let i=0;i<5;i++){
      c.rotate(TAU/5);
      for(let j=1;j<=3;j++) oval(c,j*.22*size,0,1.55-j*.22,1.55-j*.22,'#ffde87');
    }
    c.restore();
  }

  function seafan(c,x,y,color,r) {
    c.save();
    c.translate(x,y);
    c.rotate((r()-.5)*.8);
    // Fine, interconnected branches of a lace sea fan.
    const ribs=new Path2D(), veins=new Path2D();
    for(let i=-5;i<=5;i++){
      const a=i*.19;
      const len=51+r()*12-1.6*Math.abs(i);
      ribs.moveTo(0,0);
      ribs.quadraticCurveTo(8*sin(a),-20,len*sin(a),-len*cos(a));
      for(let j=0;j<5;j++){
        const k=.48+j*.095;
        const u=(16*k*(1-k)+k*k*len)*sin(a);
        const v=-40*k*(1-k)-k*k*len*cos(a);
        const tilt=a+(j%2?1:-1)*.52;
        veins.moveTo(u,v);
        veins.quadraticCurveTo(u+7*sin(tilt),v-5*cos(tilt),u+12*sin(tilt),v-12*cos(tilt));
      }
    }
    c.lineWidth=4.25;
    c.strokeStyle='#974a4b';
    c.stroke(ribs);
    c.lineWidth=2.6;
    c.strokeStyle=color;
    c.stroke(ribs);
    c.lineWidth=1.5;
    c.stroke(veins);
    c.restore();
  }

  function anemone(c,x,y,size,stage,r) {
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    const tip=['#fff5b4','#daff86','#ffb8d7','#ffc8fe','#ffe879'][stage];
    const stem=['#da7340','#429363','#c65783','#9659aa','#f78829'][stage];
    oval(c,1,2,13,12,'#233d515e');
    for(let i=0;i<17;i++){
      c.rotate(TAU/17);
      const length=8+r()*5;
      c.beginPath();
      c.moveTo(0,0);
      c.quadraticCurveTo(-3,-length*.65,0,-length);
      stroke(c,stem,3.8);
      oval(c,0,-length,1.43,1.67,tip);
    }
    oval(c,0,0,6.8,6.8,tip);
    oval(c,0,0,4.7,4.7,stem);
    oval(c,0,0,2.1,2.1,'#813c49');
    c.restore();
  }

  function shoal(c,r) {
    // A broken skirt of flooded rock and sand around the dry ledges.
    const edge=[];
    for(let j=0;j<40;j++){
      const a=TAU*j/40, k=1+.1*sin(a*7)+.12*r();
      edge.push([cos(a)*95*k,sin(a)*55*k]);
    }
    poly(c,edge,'#0c61753b','#d9ffdd73',1.8);
    poly(c,edge.map(([u,v])=>[u*.85,v*.83]),'#07517250');
    poly(c,edge.map(([u,v])=>[u*.71,v*.72]),'#c6d37968','#caffd880',1.25);
    for(let j=21;j<39;j+=3){
      if(r()<.25) continue;
      const [x,y]=edge[j], [u,v]=edge[j+1];
      c.beginPath();
      c.moveTo(x,y-4);
      c.quadraticCurveTo((x+u)*.5,(y+v)*.5-9,u,v-4);
      stroke(c,'#feffdb90',1.7);
      oval(c,x-4,y-4,1.3,1.1,'#fbfff4ba');
    }
    for(let j=0;j<35;j++){
      const u=(r()-.5)*186, v=-r()*57;
      const b=1+r()*5, a=r()*TAU;
      oval(c,u,v,b*1.35,b,'#16657d80',a);
      oval(c,u-1,v-1,b,b*.7,j%3?'#a0d4aa93':'#efd487af',a);
    }
    for (let j=0;j<6;j++){
      const x=(j%2?1:-1)*(65+15*r()), y=12-r()*45;
      rock(c,x,y,7+r()*8,6+r()*6,r);
    }
  }

  function reef(c,w,h,p,r,stage) {
    const scale=Math.min(w/636,h/560);
    // Each group grows towards the pool from its own waterline.
    const groups=[
      [.02,.04,2.38,1.15],[.31,-.014,Math.PI,.78],[.81,.004,3.3,.86],
      [.99,.21,-1.35,1.05],[1.025,.57,-1.64,.72],[.96,.97,-.66,1.17],
      [.61,1.008,0,.81],[.22,.995,.18,.88],[.002,.86,.98,1.05],
      [-.018,.46,1.55,.76]
    ];
    groups.forEach(([x,y,a,s],i)=>{
      c.save();
      c.translate(w*x,h*y);
      c.rotate(a);
      c.scale(scale*s,scale*s);
      if((i+stage)%3===1) c.scale(-1,1);
      shoal(c,r);
      kelp(c,-36,-13,p,r);
      kelp(c,48,-4,p,r);
      const variant=(i+2*stage)%5;
      const color=p[3+((i+stage)%2)];
      if(variant===1 || (stage===2 && variant===4)) sponge(c,8,-20);
      else if(variant===2 || (stage===3 && variant===0)) seafan(c,8,-12,color,r);
      else if(stage===1 && variant!==0) kelp(c,4,-21,p,r);
      else coral(c,13,-13,color,r);
      rock(c,-43,3,29+8*r(),19+11*r(),r);
      rock(c,44,0,27+6*r(),16+10*r(),r);
      if((i+stage)%2===0) sponge(c,-23,-10);
      rock(c,-3,-4,31+8*r(),21+9*r(),r);
      if(i%3===0) star(c,-3,-16,18,r()*TAU);
      else if(i%3===2) scallop(c,-20,-18,r()-.5,.92);
      else star(c,36,-21,12,r()*TAU);
      if(variant===3 || stage===4 || (stage===2 && variant===1)){
        anemone(c,-48,-16,1.03,stage,r);
        anemone(c,-63,-9,.63,stage,r);
      }
      // Tiny ivory barnacles grow in the cracks.
      for(let j=0;j<6;j++){
        const u=22+r()*13, v=-1-r()*10, b=1.5+r()*2;
        oval(c,u,v+1,b+1,b,'#8e5c40');
        oval(c,u,v,b+.45,b*.9,'#ffecb6');
        oval(c,u,v-.7,b*.53,b*.48,'#995d42');
      }
      c.restore();
    });
  }

  function fish(c,x,y,d,s,color,beat) {
    c.save();
    c.translate(x,y);
    c.rotate(d);
    c.scale(s,s);
    oval(c,0,4,12,4.3,'#12547e35');
    c.save();
    c.translate(-7,0);
    c.rotate(beat*.41);
    poly(c,[[1,-1],[-9,-5.5],[-7,0],[-9,5.5],[1,1]],color,'#105b6aab',1.2);
    c.restore();
    poly(c,[[4,2],[-3,7+beat],[-2,2]],color,'#105b6a99',.95);
    poly(c,[[4,-2],[-3,-7-beat],[-2,-2]],color,'#105b6a99',.95);
    c.beginPath();
    c.moveTo(-9,0);
    c.bezierCurveTo(-3,-6,5,-8,11,0);
    c.bezierCurveTo(5,8,-3,6,-9,0);
    c.fillStyle=color;
    c.fill();
    stroke(c,'#146e7aab',1.1);
    c.beginPath();
    c.moveTo(2,-4.1);
    c.quadraticCurveTo(-.5,0,2,4.1);
    stroke(c,'#fffae4c4',2.4);
    c.beginPath();
    c.moveTo(-3,-2.8);
    c.quadraticCurveTo(-4.3,0,-3,2.8);
    stroke(c,'#efffecae',1.5);
    oval(c,5.8,-1.25,1.32,1.32,'#104960');
    oval(c,6.1,-1.55,.47,.47,'#ffffff');
    c.restore();
  }

  function swim(c,w,h,t,s,level,p) {
    // A rounded-square orbit keeps the shoals outside the centre of the board.
    c.save();
    c.globalAlpha*=.78;
    for(let i=0;i<7;i++) {
      const direction=i<3?1:-1;
      const a=direction*(.083*t+.099*i)+.013*sin(t*.71+i*4)+level+(i<3?0:Math.PI);
      const u=cos(a), v=sin(a);
      const n=u**6+v**6;
      const radius=.372+.014*cos(i*9.5)+.006*sin(t*.56+i);
      const k=radius/Math.pow(n,1/6);
      const x=w*(.5+k*u), y=h*(.5+k*v);
      const beat=sin(t*7.7+i*2.7);
      const angle=Math.atan2(direction*h*u**5,-direction*w*v**5);
      fish(c,x,y,angle+.077*beat,s*(.74+.13*cos(i*4.2)),i<3?p[5]:p[4],beat);
    }
    c.restore();
  }

  const vents=[[.09,.84],[.86,.9],[.92,.29],[.16,.12]];
  function shimmer(c,w,h,t,s) {
    c.save();
    const alpha=c.globalAlpha;
    // Short, wind-stretched arcs mingle with the longer fixed caustic lines.
    c.beginPath();
    for(let i=0;i<28;i++) {
      const a=i*18.7+t*.54;
      const x=w*(.5+.425*sin(i*57.17))+s*8*cos(a);
      const y=h*(.5+.42*cos(i*47.37))+s*3*sin(a);
      const wisp=s*(13+10*cos(a));
      c.moveTo(x-wisp,y);
      c.bezierCurveTo(x-wisp*.4,y+s*4*sin(a),x,y-s*4*cos(a),x+wisp,y-s*3);
    }
    stroke(c,'#edffee23',s*1.7);
    stroke(c,'#cffff611',s*4.2);
    for(let i=0;i<52;i++) {
      const k=sin(t*(1.34+.42*sin(i))+i*11);
      if(k<.34) continue;
      const x=w*(.5+.421*sin(i*83))+s*4*sin(t+i), y=h*(.5+.417*cos(i*39));
      const b=s*(k-.34)*7;
      c.globalAlpha=alpha*(k-.34)*1.25;
      oval(c,x,y,b*1.5,.87*s,'#faffd6');
      if(i%4===0) {
        oval(c,x,y,.92*s,b*1.35,'#ffffff');
        oval(c,x,y,b*.43,b*.43,'#ffffff');
        oval(c,x+s*6,y-s*5,s,s,'#fffada');
      }
    }

    // The bubbles always originate by the plants and dissolve before the top.
    for(let i=0;i<12;i++){
      const age=((t*.16+i*.317)%1+1)%1;
      const vent=vents[i%4];
      const x=w*vent[0]+s*(sin(i*61)*13+sin(age*8+i)*4);
      const y=h*vent[1]-age*69*s;
      const size=s*(2+1.6*cos(i*45.4)+age*1.4);
      c.globalAlpha=alpha*sin(Math.PI*age)*.77;
      oval(c,x,y,size,size,'#c4fff53d');
      stroke(c,'#f2ffffbf',s*.9);
      oval(c,x-size*.32,y-size*.41,size*.31,size*.26,'#ffffff');
    }
    c.restore();
  }

  // Only the current pool is retained. The host owns the canvas, its transform
  // and its clock. No work needs to run between calls.
  let cache;
  window.paintLagoon = function(ctx,w,h,t,stage) {
    if(!(w>0 && h>0)) return;
    if(!Number.isFinite(t)) t=0;
    const level = Math.max(0,Math.min(4,stage|0));
    const p=pools[level], s=Math.min(w/636,h/560);
    const transform=ctx.getTransform();
    const ratio=Math.min(2,Math.max(1,Math.hypot(transform.a,transform.b)));
    const key=[w,h,level,ratio].join('/');
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,w,h);
    ctx.clip();
    ctx.lineJoin=ctx.lineCap='round';
    if(cache?.key!==key) {
      const surface=typeof OffscreenCanvas==='function'
        ? new OffscreenCanvas(Math.ceil(w*ratio),Math.ceil(h*ratio)) : null;
      const c=surface ? surface.getContext('2d') : ctx;
      if(surface) c.scale(surface.width/w,surface.height/h);
      c.lineJoin=c.lineCap='round';
      const r=seeded(436+level*297);
      water(c,w,h,p,r);
      reef(c,w,h,p,r,level);
      if(surface) cache={key,surface};
    }
    if(cache?.key===key) ctx.drawImage(cache.surface,0,0,w,h);
    swim(ctx,w,h,t,s,level,p);
    shimmer(ctx,w,h,t,s);
    ctx.restore();
  };
})();
