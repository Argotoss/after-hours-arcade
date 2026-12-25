/* Strange Bodies · local plate painter. All distances are in 1000 × 800 plate units. */
'use strict';
const Plates = (() => {
  const TAU = Math.PI * 2, { sin, cos, pow, PI, sqrt, abs, atan2 } = Math;
  const bound = n => Math.max(0, Math.min(1, n));
  const mix = (a, b, q) => a + (b - a) * q;
  const colors = ['#7dfce6', '#ffc089', '#e4a5ff', '#fce3a2'];
  const shades = ['#136780', '#823348', '#5d357f', '#3f637b'];
  function rng(seed) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return seed / 4294967296;
    };
  }
  function sheet(w, h, draw) {
    const page = document.createElement('canvas');
    page.width = w;
    page.height = h;
    const c = page.getContext('2d');
    c.lineJoin = c.lineCap = 'round';
    draw(c);
    return page;
  }
  function tint(hex, alpha) {
    return hex.slice(0,7) + Math.round(255*bound(alpha)).toString(16).padStart(2,'0');
  }
  function fill(c, color) { c.fillStyle = color; c.fill(); }
  function ink(c, color, width=1) { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
  function path(c, points, close=false) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    if (close) c.closePath();
  }
  function line(c, points, color, weight) { path(c,points); ink(c,color,weight); }
  function disk(c,x,y,r,color) {
    if (r <= 0) return;
    c.beginPath(); c.arc(x,y,r,0,TAU); fill(c,color);
  }
  function ellipse(c,x,y,rx,ry,angle,color,width=1) {
    c.beginPath(); c.ellipse(x,y,rx,ry,angle,0,TAU); ink(c,color,width);
  }
  function glow(c,x,y,r,color,strength=1) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint(color,strength));
    g.addColorStop(.24,tint(color,strength*.52));
    g.addColorStop(.63,tint(color,strength*.13));
    g.addColorStop(1,tint(color,0));
    c.fillStyle = g; c.fillRect(x-r,y-r,2*r,2*r);
  }
  function spark(c,x,y,size,color,shine=.7) {
    glow(c,x,y,size*6,color,shine);
    disk(c,x,y,size,color);
    disk(c,x-size*.19,y-size*.19,size*.58,'#fffae5');
  }
  function star(c,x,y,r,color,rot=0) {
    c.save(); c.translate(x,y); c.rotate(rot); c.beginPath();
    c.moveTo(-r*.76,0);
    c.quadraticCurveTo(0,-r*.05,0,-r);
    c.quadraticCurveTo(r*.05,0,r*.76,0);
    c.quadraticCurveTo(0,r*.05,0,r);
    c.quadraticCurveTo(-r*.05,0,-r*.76,0);
    fill(c,color); c.restore();
  }
  function stops(gradient,...palette) {
    palette.forEach((v,i) => gradient.addColorStop(i/(palette.length-1),v)); return gradient;
  }
  function curve(n,at) { return Array.from({length:n+1},(_,i) => at(i/n,i)); }
  function segment(a,b,v) { return [mix(a[0],b[0],v),mix(a[1],b[1],v)]; }
  function bezier(a,b,c,d,t) {
    const q=1-t;
    return [0,1].map(k=> q*q*q*a[k] + 3*q*q*t*b[k] + 3*q*t*t*c[k] + t*t*t*d[k]);
  }
  function position(c,x,y,angle,ratio,draw) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(ratio,ratio); draw(); c.restore();
  }
  // The atmosphere is printed once. Graticules stay still while the animals move.
  function sea(index) {
    return sheet(1000,800,c=>{
      const random = rng(101+index), accent = colors[index];
      glow(c,478,375,500,shades[index],.37);
      glow(c,525,364,378,shades[index],.29);
      glow(c,385,242,300,accent,.086);
      for(let j=0;j<68;j++) {
        const a=random()*TAU,r=random()*380;
        glow(c,480+r*cos(a),380+.68*r*sin(a),42+random()*95,shades[index],.025+random()*.054);
      }
      for(let j=0;j<2900;j++) {
        const a=random()*TAU, r=sqrt(random());
        const x=493+r*cos(a)*491, y=384+r*sin(a)*399, size=.2+pow(random(),5)*1.6;
        const alpha=bound((1-r)*3)*(.08+random()*.44);
        disk(c,x,y,size,tint(j%6?accent:'#fff9d4',alpha));
        if (j%45===0) glow(c,x,y,random()*7+3,accent,alpha*.5);
      }
      c.save(); c.translate(499,393);
      c.setLineDash([2,8]);
      ellipse(c,0,0,343,343,0,tint(accent,.24),.83);
      c.setLineDash([]);
      ellipse(c,0,0,309,309,0,tint(accent,.10),.88);
      for(let k=0;k<120;k++) {
        const a=TAU*k/120, r=343, l=k%10===0?12:(k%5===0?6:2);
        if(k%5===0) line(c,[[r*cos(a),r*sin(a)],[(r+l)*cos(a),(r+l)*sin(a)]],tint(accent,.27),.9);
      }
      for(const [x,y] of [[-386,0],[386,0],[0,-357],[0,357]]) {
        line(c,[[x-5,y],[x+5,y]],tint(accent,.47),1);
        line(c,[[x,y-5],[x,y+5]],tint(accent,.47),1);
      }
      c.restore();
      return c;
    });
  }

  // Lantern veil. The pleated membrane is parameterised by meridian and depth.
  // Its two surfaces straddle a separate lantern, so the dark view can see through.
  function bell(a,t) {
    const edge = pow(t,4);
    const theta = a + .17*sin(t*4.2 + a*2) * t + .18*(1-t);
    const fold = .34*sin(11*a+.9) + .21*sin(17*a+2.6*t) + .08*sin(31*a);
    const r = 306*pow(Math.max(0,sin(pow(t,.90)*1.82)),.83)
      *(1+.07*sin(5*a+3*t)+.115*edge*fold + .025*t*sin(12*a+t*8));
    let x = r*sin(theta) + 44*pow(1-t,2) + 8*t*cos(a*3);
    let y = -211+263*t + .32*r*cos(theta) + edge*(52*fold + 23*sin(5*a+t) + 22*sin(3*a));
    y += 14*sin(theta*4+1)*t*t - 35*pow(abs(sin(a)),4)*sin(t*PI);
    return [x,y];
  }
  function surface(front) {
    const start=front?-PI/2:PI/2, end=start+PI;
    const random=rng(front?183:74);
    return sheet(780,536,c=>{
      c.translate(385,278);
      const envelope = [
        ...curve(75,t=>bell(start,t)),
        ...curve(250,q=>bell(start+q*PI,1)),
        ...curve(75,t=>bell(end,1-t))
      ];
      path(c,envelope,true);
      const surfaceGrad = c.createLinearGradient(-230,-170,190,103);
      fill(c,front ?
        stops(surfaceGrad,'#3ed7df88','#086e8c72','#092f4f4f','#17788c7a','#4cdbd676') :
        stops(surfaceGrad,'#0e555fce','#063448f5','#125771de','#0a354fce','#508f87c4'));
      c.save(); c.clip();
      glow(c,112,-100,205,'#32c7d8',front?.31:.46);
      glow(c,-184,-64,122,'#68ffde',.32);
      glow(c,-12,22,150,'#030e2c',front?.24:.56);
      glow(c,110,66,119,'#233973',.33);
      c.globalCompositeOperation='screen';
      for(let j=0;j<186;j++) {
        const a=start+PI*j/186;
        const phase = a*15.3+1.25*sin(a*7);
        const intensity = pow(.5+.5*cos(phase),3);
        const ridge = abs(sin(a*7+1)), side = abs(sin(a));
        const col=j%6===0?'#acffdc':(j%3===0?'#87fff7':'#4ccad7');
        const mid=bell(a,.62), top=bell(a,0), bottom=bell(a,1);
        const ribbon=c.createLinearGradient(...top,...bottom);
        const alpha = .043+.23*intensity+.15*side*side+.025*random();
        stops(ribbon, tint('#a9fff5',.19+intensity*.36),tint(col,alpha*1.12),
          tint('#2aabbe',alpha*.48),tint('#6cd6eb',alpha*.69),tint('#8dfff0',.09+alpha));
        const strip = [...curve(34,t=>bell(a,t)), ...curve(34,t=>bell(a+PI/186+.001,1-t))];
        path(c,strip); fill(c,ribbon);
        const longitudinal=curve(44,t=>bell(a+.007*sin(t*12+a*6),t));
        line(c,longitudinal,tint(col,.06+random()*.13+intensity*.24),j%9===0?1.7:.6);
        if(j%8===0) {
          line(c,longitudinal,tint('#67f1ef',.10+intensity*.05),5.5);
          for(let k=0;k<42;k++) {
            const t=k/42+.015, [x,y]=bell(a+.009*sin(t*18),t);
            disk(c,x,y,.35+1.1*pow(t,1.2)*random(),tint('#a6ffe8',.22+ridge*.42));
          }
        }
        if(j%4===0) {
          const [x,y]=mid;
          glow(c,x,y,18,'#74f9e3',.04*ridge);
        }
      }
      for(let k=0;k<95;k++) {
        const t=k/94, amp=pow(t,2)*.018;
        const rim=curve(195,u=>bell(start+u*PI,t+amp*sin(u*PI*19+2*t)));
        line(c,rim,tint('#b1ffff',(k%7?.043:.12)*(.7+t)),k%7?.65:.95);
      }
      for(let i=0;i<2200;i++) {
        const a=start+PI*random(), t=pow(random(),.7), [x,y]=bell(a,t);
        const r=.2+pow(random(),5)*1.46;
        disk(c,x,y,r,tint(i%11===0?'#ffc68d':'#bbfffd',.11+random()*.53));
      }
      c.restore();
      c.globalCompositeOperation='screen';
      // A pleated lace grows from the free rim, with doubled capillary threads.
      for(let j=0;j<290;j++) {
        const a=start+PI*j/290, [x,y] = bell(a,1);
        const frill = 13+8*sin(a*11)+4*sin(a*33)+16*pow(.5+.5*sin(6*a),3);
        const endX=x+frill*sin(a)+7*sin(a*21);
        const endY=y+frill*(.84+.24*cos(a*17));
        c.beginPath(); c.moveTo(x,y);
        c.bezierCurveTo(x+7*cos(a*12),y+9,x+5+frill*sin(a),endY+10,endX,endY);
        ink(c,tint(j%6?'#97ffe6':'#fff0c8',.24+random()*.5),.7+random()*.85);
        if(j%3===0) spark(c,endX,endY,random()*1.28+.5,j%12?'#75faff':'#ffd397',.5);
      }
      for(const t of [.966,.982,1]) {
        const rim=curve(260,u=>bell(start+u*PI,t));
        line(c,rim,'#39ddd63f',5);
        line(c,rim,t===1?'#b8ffe6e3':'#8ce9e489',t===1?2:1.1);
      }
      const border = [...curve(79,q=>bell(start,1-q)),...curve(79,q=>bell(end,q))];
      line(c,border,'#64ffea45',7);
      line(c,border,'#a2fff5d0',1.8);
      for(let j=0;j<175;j++) {
        const a=start+PI*random(), t=.83+.17*random(), [x,y]=bell(a,t);
        spark(c,x,y,.4+pow(random(),4)*2,'#83fff4',.47);
      }
    });
  }
  // Ribbons use a bundle of slightly different curves, with cross-striations.
  function silk(c,points,width,seed,color,pale,density=28) {
    const random=rng(seed);
    const [a,b,d,e]=points;
    const phase=random()*TAU;
    const centres=curve(95,t=>bezier(a,b,d,e,t));
    const at=(t,j)=>{
      const i=Math.round(t*95), pos=centres[i], p=centres[Math.max(0,i-1)], q=centres[Math.min(95,i+1)];
      const angle=atan2(q[1]-p[1],q[0]-p[0]);
      const w=width*pow(1-t,.56)*(.69+.32*cos(t*22+phase))*(.53+.47*sin(PI*t));
      const u=(j*2-1)*w*cos(phase+9*t)+w*.32*sin(29*t+phase+4*j);
      return [pos[0]-u*sin(angle),pos[1]+u*cos(angle)];
    };
    for(let i=0;i<density;i++) {
      const row=curve(95,t=>at(t,i/(density-1)));
      const atEdge=i===0||i===density-1;
      line(c,row,tint(atEdge?pale:color,atEdge?.7:.09+.19*random()),atEdge?1.4:.75+random());
      if(i%5===0) {
        for(let j=0;j<32;j++) {
          const [x,y]=row[Math.floor(random()*96)];
          disk(c,x,y,random()*1.35,tint(pale,.28+.42*random()));
        }
      }
    }
    for(let j=0;j<94;j+=2) {
      line(c,curve(9,t=>at(j/95,t)),tint(pale,.12),.76);
    }
    spark(c,e[0],e[1],1.9,pale,.61);
  }
  function veils() {
    const random=rng(17);
    const train=sheet(1000,800,c=>{
      c.globalCompositeOperation='screen';
      for(let j=0;j<53;j++) {
        const a=PI*(random()-.5), [x,y]=bell(a,.97);
        const origin=[472+x*.96+y*.29,322-x*.29+y*.96];
        const tail=[origin[0]+(random()-.25)*318,mix(origin[1]+73,Math.min(736,origin[1]+335),random())];
        if(tail[0]<230 && tail[1]>590) tail[0]+=118;
        if(tail[0]>930)tail[0]=910-random()*45;
        const p=[origin[0]+124*random()-59,origin[1]+134*random()];
        const q=[tail[0]-250*random(),tail[1]+58*random()-20];
        const series=curve(81,t=>bezier(origin,p,q,tail,t));
        line(c,series,tint(j%8?'#72dfec':'#ffb566',.17+random()*.48),.45+random()*1.1);
        if(j%3===0) {
          for(let k=0;k<34;k++){
            const [sx,sy]=series[k*2]; disk(c,sx,sy,random()*1.47,tint('#b9fbef',.22+random()*.68));
          }
          spark(c,...tail,random()*1.7+1.24,j%4?'#84ffe4':'#ffb16d');
        }
      }
      const groups=[
        [[228,403],[189,600],[365,485],[355,664],17],
        [[315,431],[229,688],[496,496],[518,732],31],
        [[377,387],[271,693],[662,476],[649,710],31],
        [[463,367],[302,680],[744,540],[785,701],38],
        [[531,363],[473,541],[818,471],[842,625],27],
        [[672,337],[622,497],[853,379],[896,534],15],
        [[699,293],[811,432],[908,291],[919,447],9],
        [[250,356],[91,437],[113,561],[187,601],9],
        [[492,394],[438,697],[680,526],[720,661],12],
        [[450,327],[516,592],[324,611],[485,713],13],
      ];
      groups.forEach((g,i)=>silk(c,g,g[4],i+47,i===8?'#ff8b57':'#2ec7da',i===8?'#ffcd85':'#96fff3',i>7?14:27));
      // Exploratory threads make a much longer arc than the denser train.
      for(let i=0;i<8;i++) {
        const ends=[
          [[247,401],[59,364],[93,161],[271,187]],
          [[392,318],[23,229],[372,77],[285,108]],
          [[646,322],[796,260],[721,80],[873,137]],
          [[737,307],[924,305],[868,150],[770,179]]
        ][i%4];
        const strand=curve(90,t=>bezier(...ends,t)).map(([x,y],j)=>[x+i*1.1*sin(j*.1),y+i*1.2]);
        line(c,strand,tint('#89ffff',i<4?.45:.22),i<4?1.12:.9);
        if(i<4) spark(c,...strand[90],2.65,'#ffc386');
      }
    });
    const lantern=sheet(500,500,c=>{
      c.translate(248,246);
      glow(c,0,0,217,'#fb643d',.87);
      glow(c,9,-7,123,'#ffb934',.98);
      for(let j=0;j<18;j++) {
        const a=j*TAU/18;
        position(c,0,5,a,1,()=>{
          c.beginPath(); c.moveTo(-6,2);
          const length=123+23*sin(5*a);
          c.bezierCurveTo(-48,-length*.54,-11,-length+13,11,-length);
          c.bezierCurveTo(11,-length*.76,56,-43,4,0);
          fill(c,j%2?'#ff6c263d':'#ffa5472e');
          ink(c,'#ffcb7a93',1.4);
          for(let k=0;k<9;k++) {
            const [x,y]=bezier([0,5],[18,-55],[-23,-73],[11,-length],k/9);
            disk(c,x,y,random()*2.2,'#ffcc7dae');
          }
        });
      }
      const g=c.createRadialGradient(-12,-19,1,0,0,85);
      disk(c,0,0,85,stops(g,'#ffffe9','#ffdc7f','#ff8c35','#b33126','#e2713a12'));
      c.globalCompositeOperation='screen';
      for(let k=0;k<41;k++){
        const theta=k*2.39, r=22+sqrt(random())*79;
        ellipse(c,0,0,r,r*(.27+.54*random()),theta,tint('#fff0b6',.18+.31*random()),.5+random()*1.4);
      }
      for(let k=0;k<205;k++){
        const a=TAU*random(),r=sqrt(random())*122;
        spark(c,cos(a)*r,sin(a)*r,random()*2.2,'#ffad56',.44);
      }
      glow(c,0,0,67,'#fff5b0',.88);
      star(c,0,0,44,'#fffce7bc',.4);
    });
    return {train,back:surface(false),front:surface(true),lantern};
  }

  function veil(c,layers,s,t,thumb,cursor) {
    const light=s.value/100, dark=bound((.55-light)*2.5);
    const y=thumb?0:sin(t*.88)*6, angle=-.29+sin(t*.65)*.013;
    c.save(); c.translate(0,y);
    c.globalAlpha=.52+light*.48;
    position(c,471,322,angle,1,()=>c.drawImage(layers.back,-385,-278));
    c.globalAlpha=.68+.32*light;
    c.save(); c.translate(450,327); c.transform(1,0,.033*sin(t*.71),1+.021*cos(t),0,0);
    c.drawImage(layers.train,-450,-327); c.restore();
    c.globalAlpha=.47+.49*light;
    const pulse=.98+.045*sin(t*2.2)+.018*cos(t*3.1);
    position(c,470,315,t*.05,pulse,()=>c.drawImage(layers.lantern,-248,-246));
    c.globalAlpha=.33+light*.71;
    position(c,471,322,angle,1,()=>c.drawImage(layers.front,-385,-278));
    c.globalAlpha=1;
    c.globalCompositeOperation='screen';
    glow(c,469,314,133,'#ff9023',(.53+.11*sin(t*2.2))*(1-dark*.84));
    for(let i=0;i<25;i++){
      const a=i/25*PI-PI/2, u=(i*.373+t*.105)%1;
      const [x,y]=bell(a,u);
      const px=471+x*cos(angle)-y*sin(angle), py=322+x*sin(angle)+y*cos(angle);
      spark(c,px,py,(.9+1.5*sin(PI*u))*(1-.5*dark),'#f4fcbd',.72);
    }
    c.restore();
    if(thumb) return;
    const pts=centers(0,s);
    for(let i=0;i<3;i++) {
      const [x,y]=pts[i], pulse=pow(.5+.5*sin(t*(1.9+i*.6)+2*i),3);
      glow(c,x,y,23+33*pulse,'#ffd56c',.19+pulse*.54);
      spark(c,x,y,2.1+3.1*pulse,'#ffdea3');
    }
    if(dark>0 || s.chosen.length) {
      c.save();
      for(let i=0;i<3;i++) {
        const focus=s.chosen[0]===i;
        c.globalAlpha=focus?1:dark*(s.chosen.length?.29:1);
        const [cx,cy]=pts[i], col=['#caffea','#ffbb67','#9dd6ff'][i];
        glow(c,cx,cy,focus?157:100,col,focus?.39:.35);
        const n=[5,7,9][i], R=focus?119:68;
        const loop=curve(156,v=>{
          const a=v*TAU+t*.1, r=R*(.73+.26*cos(n*v*TAU));
          return [cx+cos(a)*r,cy+sin(a)*r*.9];
        });
        line(c,loop,tint(col,.89),1.75);
        line(c,loop,tint(col,.26),5);
        for(let j=0;j<n;j++){
          const [x,y]=loop[Math.round(j*156/n)];
          const partner=loop[Math.round((j+2)%n*156/n)];
          line(c,[[x,y],partner],tint(col,.64),1.1);
          spark(c,x,y,focus?4:2.4,col);
        }
        if(focus){
          const dest=cursor.inside?[500+cursor.x*840,400+cursor.y*655]:[746+83*cos(t*.62),540+127*sin(t*.51)];
          for(let j=0;j<5;j++) {
            const strand=curve(80,u=>[cx+u*(dest[0]-cx)+62*sin(u*PI*2+j)*sin(u*PI),cy+u*(dest[1]-cy)+80*sin(j+u*12)*sin(u*PI)]);
            line(c,strand,tint(col,.43),1.3);
            spark(c,...strand[Math.floor((t*.24+j*.25)%1*80)],3.8,col);
          }
          star(c,cx,cy,29,col,t*.17);
          spark(c,...dest,6,col);
          star(c,...dest,20,col,-t*.21);
        }
      }
      c.restore();
    }
  }

  // Three ambulatory chambers. The ridges are sections through a spiral tube.
  function chamber(seed) {
    const random=rng(seed);
    return sheet(480,480,c=>{
      c.translate(239,240);
      const shell=(u,phi=0)=>{
        const angle=(u-1)*TAU*1.61-.43;
        const rad=13*pow(8.15,u), bore=rad*.539+6;
        const bend=phi*.94+.06*sin(6*phi+u*31);
        const dr=rad+cos(bend)*bore, along=sin(bend)*bore*.59;
        return [dr*cos(angle)-along*sin(angle),.92*dr*sin(angle)+along*cos(angle)];
      };
      glow(c,-26,10,166,'#e34f30',.32);
      for(let j=0;j<35;j++) {
        const a=j/35*TAU;
        const length=146+50*random(), phase=2*random();
        const pts=curve(64,v=>{
          const r=50+v*(length-50), theta=a+.57*v+.15*sin(v*5+phase);
          return [r*cos(theta),r*sin(theta)];
        });
        line(c,pts,tint('#fda36c',.16+random()*.46),.7+random()*.9);
        if(j%2===0) spark(c,...pts[64],1+random()*1.7,'#ffb476');
      }
      for(let j=0;j<82;j++) {
        const u=.389+.602*j/82, base=shell(u,0), a=atan2(base[1],base[0]);
        const h=21+random()*35+21*pow(.5+.5*sin(u*61),2);
        const [x,y]=base, end=[x+h*cos(a-.41),y+h*sin(a-.41)];
        const p=shell(u+.014,0), q=shell(u-.018,0);
        const fin=stops(c.createLinearGradient(x,y,...end),'#722235','#ec7747','#fee5ac');
        path(c,[p,end,q]); fill(c,fin); ink(c,'#f8ba866d',1);
        line(c,[base,end],'#ffe5aca8',1);
        if(j%5===0) {
          line(c,[end,[end[0]+16*cos(a-.7),end[1]+16*sin(a-.7)]],'#f4af71b0',.8);
        }
      }
      for(let j=0;j<180;j++) {
        const v=j/179;
        const ridge=curve(36,t=>shell(v+.0065*(1-sin(t*PI)),t*PI));
        const trail=curve(36,t=>shell(v-.014+.0065*(1-sin(t*PI)),(1-t)*PI));
        const shade=c.createLinearGradient(...ridge[0],...ridge[36]);
        stops(shade,'#f19d5a','#bd513f','#843746','#57213d','#41192e','#ba4a37','#ffbe71');
        path(c,[...ridge,...trail],true); fill(c,shade);
        line(c,ridge,tint('#ffdb95',.18+.45*pow((j%4)/3,6)),j%4===0?2.45:.73);
        if(j%4===0) {
          const second=ridge.map(([x,y])=>[x*.99,y*.99]);
          line(c,second,'#ffd092ba',1.18);
        }
        for(let k=0;k<8;k++) {
          const [x,y]=ridge[Math.floor(random()*36)];
          disk(c,x,y,random()*1.28,tint(k%2?'#ffcd85':'#3e0c30',random()*.72));
        }
      }
      for(let j=0;j<17;j++) {
        const phi=PI*j/17;
        const capillary=curve(215,t=>shell(t,phi+.024*sin(t*34+phi*2)));
        line(c,capillary,tint('#ffdfaa',j%3===0?.34:.17),j%3===0?1.32:.67);
        if(j%4===0){
          for(let k=0;k<57;k++) {
            const [x,y]=capillary[k*3+41];
            disk(c,x,y,.5+(k/57)*random()*1.37,tint('#fff6c1',.29+random()*.5));
          }
        }
      }
      // A mouth opens radially towards the other two shells.
      position(c,96,-36,-.4,1,()=>{
        c.scale(1,.75);
        disk(c,0,0,63,stops(c.createRadialGradient(2,7,0,0,0,64),'#170f28','#250e23','#562036','#c45c34','#ffd076'));
        for(let k=0;k<14;k++) {
          const r=24+k*2.9;
          ellipse(c,4-k*.24,3,r,r*.973,.1,tint('#ffe09e',.16+.2*cos(k)**2),k%2?1:1.75);
        }
        for(let k=0;k<112;k++){
          const a=k/112*TAU, len=46+6*sin(8*a)+random()*5;
          line(c,[[62*cos(a),62*sin(a)],[len*cos(a+.07),len*sin(a+.07)]],'#ffcf8899',.94);
          if(k%2===0) spark(c,61*cos(a),61*sin(a),.8+random()*1.4,'#ffe09e',.61);
        }
        glow(c,0,0,49,'#ff4a26',.49);
        spark(c,0,0,7,'#ffb354');
        star(c,0,0,19,'#fff2cb',-.4);
      });
    });
  }
  function choir(c,layers,s,t,thumb) {
    const force=s.value/100, pts=centers(1,s);
    const awake = bound((force-.45)*2) + (s.chosen.length ? .23:0);
    const turns=s.chosen.reduce((acc,item)=>acc*3+item,0);
    if(!thumb){
      for(let j=0;j<3;j++){
        const [x,y]=pts[j],[xx,yy]=pts[(j+1)%3];
        const cycle=(t*.33+j*.333)%1;
        const active=s.chosen.includes(j);
        const amp=active?22:13*awake;
        for(let k=0;k<4;k++){
          const wave=curve(108,u=>{
            const v=sin(u*PI)*sin(u*37+4*t+k*1.3)*amp;
            return [mix(x,xx,u)+v*(yy-y)*.003,mix(y,yy,u)-v*(xx-x)*.003];
          });
          line(c,wave,tint('#ffb575',active?.64:.06+.21*awake),k===0?1.6:.8);
        }
        if(active || awake>.4){
          ellipse(c,x,y,24+cycle*204,24+cycle*204,0,tint('#ffdc94',(.55+.35*force)*(1-cycle)**2),1.25);
        }
      }
    }
    pts.forEach(([x,y],j)=>{
      const a=atan2(418-y,500-x);
      const selected=s.chosen.includes(j);
      const phase=t*.96+j*TAU/3;
      const scale=(.794+.064*force+.021*sin(phase))*(selected?1.04:1);
      const angle=a+.4+.13*cos(phase)+(.86-force)*.54;
      const reach=57+26*force+(s.chosen.length===3?41:0);
      const X=x-reach*cos(a),Y=y-reach*sin(a);
      position(c,X,Y,angle,scale,()=>c.drawImage(layers[j],-239,-240));
      if(selected) {
        glow(c,x,y,94,'#ffaa44',.83);
        spark(c,x,y,8+2*sin(phase*3),'#ffdf95');
      }
    });
    if(!thumb && (awake>0 || s.chosen.length)) {
      c.save(); c.globalCompositeOperation='screen';
      const size=(s.chosen.length===3?106:57)*(.62+.38*force);
      const petals=s.chosen.length===3?3+[5,7,11,15,19,21].indexOf(turns):3;
      c.translate(500,418); c.rotate(.09*t);
      if(s.chosen.length===3) {
        const pulse=sin(t*1.7)*.5+.5;
        for(let j=0;j<3;j++){
          const theta=s.chosen[j]*TAU/3-PI/2-.09*t;
          const r=65+j*12+4*pulse;
          const path=curve(64,v=>{
            const a=theta+v*TAU*(j+1);
            return [cos(a)*r*v,sin(a)*r*v];
          });
          line(c,path,'#ffd89996',1.15);
          spark(c,...path[64],2+j,'#fff2a1');
        }
      }
      glow(c,0,0,size*1.63,'#ff752e',.29+.17*force);
      for(let k=0;k<28;k++) {
        const pts=curve(127,v=>{
          const a=v*TAU;
          const r=size*(.35+.59*k/28)*(.78+.18*sin(a*petals+t*1.2+k*.19)+.085*cos(a*12+k*.17));
          return [r*cos(a),r*sin(a)];
        });
        line(c,pts,tint(k%4?'#ffb960':'#fff4b1',(.2+.39*awake)*(.58+.42*cos(k)**2)),k%6?1:1.9);
      }
      if(s.chosen.length===3) {
        for(let k=0;k<petals;k++) {
          const a=k/petals*TAU;
          spark(c,cos(a)*size*.38,sin(a)*size*.38,3.8,'#ffeb9c');
        }
        glow(c,0,0,48,'#ffb345',.95);
        star(c,0,0,26,'#ffedb9',-.28*t);
      }
      c.restore();
    }
  }

  // Hour orchard. A suspended spindle supports three fans with independent ages.
  function frond(seed,side) {
    const random=rng(seed);
    return sheet(562,476,c=>{
      c.translate(281,376);
      const teal=['#815bc1','#e2a2ff','#ffdbfa'];
      const rose=['#ba4c99','#ff908c','#ffe2b3'];
      const palette = side===1?rose:teal;
      const veins=[];
      for(let j=0;j<67;j++) {
        const v=j/66, a=(v-.5)*2.08;
        const height=(196+65*cos(a*1.55)+32*cos(a*13)+13*random())*(1-.09*abs(a));
        const end=[height*sin(a),-height*cos(a)];
        const p=[-50*a,-83+12*sin(v*13)],q=[end[0]*.91-27,end[1]*.83+17];
        const branch=curve(66,t=>bezier([0,5],p,q,end,t));
        veins.push(branch);
        if(j) {
          const gradient=stops(c.createLinearGradient(0,0,...end),tint('#2c1852',.1),tint(palette[0],.22),tint(palette[1],.13),tint(palette[1],.35));
          path(c,[...branch,...veins[j-1].slice().reverse()],true); fill(c,gradient);
        }
        line(c,branch,tint(palette[j%3?1:2],.32+random()*.31),j%5===0?1.9:.85);
        for(let k=0;k<16;k++) {
          const [x,y]=branch[Math.floor(14+random()*52)];
          disk(c,x,y,.32+random()*.95,tint(palette[2],.26+random()*.52));
        }
        // Each leaf is its own barbed clock hand.
        if(j%2===0) {
          const [x,y]=end;
          for(let k=0;k<19;k++) {
            const n=46+k, [u,w]=branch[n];
            const z=4+sin(k*PI/19)*10+random()*4;
            const angle=a-.8*(j%4<2?1:-1);
            line(c,[[u,w],[u+z*sin(angle),w-z*cos(angle)]],tint(palette[1],.58),.72);
          }
          spark(c,x,y,random()*2.2+1.6,palette[1],.91);
          if(j%6===0){
            glow(c,x,y,23,palette[0],.69);
            star(c,x,y,8,palette[2],a);
          }
        }
      }
      for(let k=0;k<31;k++) {
        const step=32+k;
        const cross=veins.map((row,j)=>row[step+Math.round(2*sin(j*.17+k*.2))]);
        line(c,cross,tint(palette[2],k%5?.092:.32),.93);
      }
      for(let j=0;j<18;j++) {
        const a=(random()-.5)*1.8, radius=175+random()*143;
        const x=radius*sin(a),y=-radius*cos(a);
        glow(c,x,y,29,palette[1],.36); spark(c,x,y,random()*2.1+1.8,palette[2]);
      }
    });
  }
  function branches() {
    const random=rng(311);
    const roots=sheet(1000,800,c=>{
      c.globalCompositeOperation='screen';
      const limbs=[
        [[500,504],[364,561],[220,465],[282,347],20],
        [[490,491],[621,458],[412,390],[501,294],29],
        [[518,505],[677,566],[773,455],[718,347],22],
        [[493,502],[355,448],[231,656],[148,465],10],
        [[504,514],[626,466],[842,665],[878,411],12],
        [[499,478],[643,476],[270,630],[526,735],15],
        [[509,455],[342,511],[789,646],[541,716],19],
        [[499,511],[405,559],[555,661],[491,740],12]
      ];
      limbs.forEach((g,i)=>silk(c,g,g[4],i+17,i%3?'#ae66e9':'#f27785',i%3?'#eec9ff':'#ffb874',30));
      for(let j=0;j<49;j++){
        const sign=j%2?1:-1, u=random();
        const p=[500+sign*(134+60*u),429+23*random()];
        const pts=curve(90,q=>bezier([500,468],p,
          [500-sign*(165-113*u),636-111*u],
          [500+sign*(112-78*u),716-129*u],q));
        line(c,pts,tint('#d798ff',.14+.15*u),.69+random()*.58);
        if(j%2===0) spark(c,...pts[90],1.3+2*random(),j%4?'#ffc17b':'#e6b5ff');
      }
      for(let j=0;j<22;j++){
        const theta=.19*j+1.5;
        ellipse(c,500,481,92,27+15*sin(j),theta,tint(j%3?'#cf96ff':'#ffbd82',.44),1.05);
      }
      glow(c,500,480,108,'#c063ef',.94);
      glow(c,500,485,53,'#ffbe72',.85);
      spark(c,500,483,12,'#ffc386');
    });
    return {roots, fans:[frond(41,0),frond(111,1),frond(171,2)]};
  }
  // A chosen future shrinks to a seed, then opens as a moving landscape inside
  // the root. Reversing the time dial lets the visitor scrub the trip both ways.
  const tomorrowColors=['#84ffe0','#ff997e','#d1a1ff'];
  function tomorrow(c,choice,t,amount) {
    if(amount<=0)return;
    const color=tomorrowColors[choice];
    position(c,500,482,0,amount,()=>{
      glow(c,0,0,191,color,.43);
      ellipse(c,0,0,119,119,0,tint(color,.44),.9);
      ellipse(c,0,0,111,111,0,tint(color,.82),1.2);
      const sphere=stops(c.createLinearGradient(0,-110,0,110),
        '#120e2a', ['#154780','#672453','#52268a'][choice], '#10172e');
      disk(c,0,0,105,sphere);
      c.save(); c.clip();
      for(let j=0;j<70;j++){
        const x=cos(17.23*j)*101, y=sin(12.37*j)*101;
        disk(c,x,y,.61+(j%8)*.13,tint('#fffdea',.48+.38*sin(t+j)));
      }
      if(choice===0) {
        glow(c,-21,-19,78,'#ffd583',.75);
        disk(c,-21,-19,31,'#fff2bf');
        for(let j=0;j<21;j++) {
          const strand=curve(64,v=>[220*v-110,16+5*j+7*sin(6*v+2*t+j*.32)+3*sin(24*v+j*.75-t)]);
          path(c,[...strand,[112,110],[-112,110]],true);
          fill(c,j%2?'#0c4967':'#103958');
          line(c,strand,tint(color,.79-.021*j),1.5);
        }
        for(let j=0;j<23;j++){
          const k=(j*.383+t*.09)%1;
          const x=sin(j*3.71+k)*86,y=19-119*k;
          line(c,[[x,y+19],[x+3*cos(j),y]],tint(color,.56),1.2);
          spark(c,x+3*cos(j),y,1.65,color);
        }
      }else if(choice===1) {
        glow(c,0,0,103,color,.69);
        disk(c,0,0,71,stops(c.createRadialGradient(-32,-41,0,0,0,72),'#ffedab','#f7906b','#a13559','#5a2043'));
        for(let j=0;j<5;j++) {
          const a=j*TAU/5+t*.21;
          const r=32+6*sin(t*1.1);
          ellipse(c,r*cos(a),r*sin(a),r,15,a,'#fff6b8',1.8);
          ellipse(c,r*cos(a),r*sin(a),r*.82,9,a,'#521941ba',1.5);
        }
        disk(c,0,0,21,'#440e32');
        spark(c,0,0,7,'#ffe7a7');
        star(c,0,0,21,'#fff6cf',-.29*t);
        disk(c,65,-67,17,'#ffe2ac');
      }else {
        for(let j=0;j<22;j++){
          const r=12+86*(j/22),a=j*2.39+t*.19;
          const x=r*cos(a),y=r*sin(a);
          spark(c,x,y,1.5+2*cos(j+t)**2,'#d7a2ff');
          star(c,x,y,7+7*cos(j+t)**2,'#ffeaff',.24*t);
        }
        glow(c,0,0,65,'#8212db',.77);
        star(c,0,0,40,'#ffecff',-.25*t);
      }
      c.restore();
      ellipse(c,0,0,105,105,0,color,1.6);
      for(let j=0;j<3;j++){
        const a=t*.56+j*TAU/3;
        spark(c,cos(a)*119,sin(a)*119,3.8,color);
      }
    });
  }
  function orchard(c,layers,s,t,thumb) {
    const f=s.value/100;
    const wind=sin(t*.72)*.04;
    const chosen=s.chosen[0];
    const parts=[[282,347,-.75],[501,294,-.02],[718,347,.75]];
    c.save(); c.translate(0,sin(t*.9)*4);
    for(let i=0;i<3;i++) {
      const [x,y,bend]=parts[i], selected=i===chosen;
      const scale=thumb?.86:.53+.32*f+(selected?.15*(1-f):0);
      position(c,x,y,bend+wind+sin(t*.7+i)*.04,scale,()=>{
        c.globalAlpha=(!selected && s.chosen.length && s.value<=12)?.56:1;
        c.drawImage(layers.fans[i],-281,-376); c.globalAlpha=1;
      });
      if(!thumb) {
        const angle=t*.33+TAU*i/3;
        for(let j=0;j<35;j++){
          const a=angle+j*2.381, r=Math.sqrt(j/35)*(124+43*f);
          const sx=x+r*cos(a),sy=y-61+r*sin(a)*.69;
          disk(c,sx,sy,.4+1.3*((j*.326)%1),tint('#ffccff',.38+.48*f));
        }
      }
    }
    c.drawImage(layers.roots,0,0);
    const flowering=bound((f-.28)*1.43);
    const pts=centers(2,s);
    for(let j=0;j<3;j++) {
      const selected=chosen===j, [x,y]=pts[j];
      const size=selected?.25+.76*f:(.09+flowering*.93);
      position(c,x,y,t*.24+j*2,size,()=>{
        glow(c,0,0,120,tomorrowColors[j],.78);
        const N=6+j*2;
        for(let i=0;i<N;i++) {
          const a=i*TAU/N, r=32+5*cos(t*1.6+i*.22);
          ellipse(c,r*cos(a),r*sin(a),r,13,a,'#f7baffad',1.65);
          ellipse(c,r*cos(a),r*sin(a),r*.85,8,a,'#ffdd9e9c',.94);
          spark(c,r*2*cos(a),r*2*sin(a),2.27,tomorrowColors[j]);
        }
        spark(c,0,0,11,selected?'#ffc453':'#ffafe0');
        star(c,0,0,33,'#fff7dd',-.7*t);
      });
      if(selected){
        const end=[500,480], col=tomorrowColors[j];
        const travel=bound(1-f/.79);
        for(let k=0;k<13;k++) {
          const pts=curve(73,u=>[mix(x,end[0],u)+sin(PI*u)*sin(t+u*8+k*.24)*75,mix(y,end[1],u)+sin(PI*u)*cos(t+u*8+k*.24)*28]);
          line(c,pts,tint(k%3?col:'#fff0c1',.53),1);
          if(k%3===0) spark(c,...pts[Math.floor(((t*.43+k*.13)%1)*73)],2.8,'#fff0ae');
        }
        const sx=mix(x,end[0],travel),sy=mix(y,end[1],travel);
        spark(c,sx,sy,13,col);
        star(c,sx,sy,23,'#fffce2',t*.34);
        tomorrow(c,j,t,bound(1-f/.24));
      }
    }
    c.restore();
  }

  // The portrait carries three independent pieces of information. The selected
  // route sets the symmetry, the full chord bends the lobes, and the fruit tints them.
  function portrait(c,s,t,thumb) {
    const [route,chord,fruit] = s.memory;
    const lens=s.value/100, n=[5,7,9][route], code=chord[0]*9+chord[1]*3+chord[2];
    const palette=[['#93ffda','#ffab5d','#c2e0ff'],['#ffc078','#fe77b6','#affbfe'],['#e8b3ff','#7cf2ee','#ffd474']][fruit];
    const amplitude=1.09-.29*lens+sin(t*1.54)*.035;
    position(c,500,394,.095*t+1.17*(lens-.5),amplitude,()=>{
      c.globalCompositeOperation='screen';
      glow(c,0,0,320,palette[0],.17);
      glow(c,0,0,173,palette[1],.32);
      for(let j=0;j<n;j++){
        const angle=j*TAU/n;
        position(c,0,0,angle,1,()=>{
          const len=255+13*chord[j%3]+22*sin(t*1.5+j+code);
          for(let k=0;k<23;k++){
            const phase=k/22, q=phase*2-1;
            const start=[11,0], end=[len+29*cos(phase*PI),sin(phase*TAU)*14];
            const p=[34+23*chord[0],q*(131+34*chord[1])];
            const r=[208+14*chord[1],(74+17*chord[2])*q+sin(t+j)*27+34*(lens-.5)];
            const v=curve(46,u=>bezier(start,p,r,end,u));
            line(c,v,tint(k%4?palette[0]:palette[2],.18+.26*abs(q)),k%6?1:1.75);
            if(k%4===0){
              const index=Math.floor(46*((t*.17+.103*k)%1));
              spark(c,...v[index],1.3+abs(q)*.63,palette[2],.48);
            }
          }
          spark(c,len,0,4.5,palette[1]);
          star(c,len,0,15,palette[2]);
        });
      }
      for(let j=0;j<20;j++){
        const ring=curve(181,u=>{
          const a=u*TAU, r=43+j*4.4+16*sin(a*n+j*.23+t)+7*cos(2*n*a-j*.12)+lens*24*sin(a*3+t);
          return [r*cos(a),r*sin(a)];
        });
        line(c,ring,tint(palette[1],.32+j%5*.08),1.25);
      }
      for(let j=0;j<3;j++){
        const a=chord[j]*TAU/3-t*.14+code;
        const radius=162+31*j+(lens-.5)*53;
        ellipse(c,0,0,radius,radius,0,tint(palette[j],.36),1);
        const x=radius*cos(a),y=radius*sin(a);
        glow(c,x,y,39,palette[j],.8);
        spark(c,x,y,7,palette[j]);
        ellipse(c,x,y,16,16,0,palette[j],1.2);
      }
      spark(c,0,0,14,palette[2]);
      star(c,0,0,36,palette[2],-.17*t);
    });
    // Echo a freehand gesture in the radial language of this particular visitor.
    // The first ray stays under the pen. The others repeat it in the chosen rhythm.
    if(!thumb && s.trace?.length){
      c.save();
      c.globalCompositeOperation='screen';
      for(let j=0;j<n;j++){
        const angle=j*TAU/n;
        const col=palette[chord[j%3]];
        const phase=(1-lens)*sin(t*.72+j)*.11;
        position(c,500,394,angle+(j?phase:0),j?.94+.042*cos(t+j):1,()=>{
          const ray=s.trace;
          line(c,ray,tint(col,.19),9);
          line(c,ray,tint(col,.46),4);
          line(c,ray,tint('#fff6de',j?.76:1),j?1.32:2.08);
          const end=ray.at(-1), k=Math.floor((j*.23+t*.33)%1*ray.length);
          spark(c,...ray[k],3,col);
          spark(c,...end,4.1,col);
          star(c,...end,13,col,-angle);
        });
      }
      c.restore();
    }
  }
  function centers(i,s) {
    if(i===0) return [[310,323],[480,225],[641,347]];
    if(i===1) {
      const r=172-.56*s.value;
      return [0,1,2].map(j=>[500+r*sin(j*TAU/3),418-r*cos(j*TAU/3)]);
    }
    return [[182,247],[500,151],[817,247]];
  }
  const created=[];
  function ensure(i) {
    if(created[i])return created[i];
    const body=[veils,()=>[chamber(419),chamber(30),chamber(115)],branches,()=>null][i]();
    return created[i]={body,water:sea(i)};
  }
  function drawBody(c,i,s,t,thumb,cursor) {
    if(i===3) portrait(c,s,t,thumb);
    else [veil,choir,orchard][i](c,ensure(i).body,s,t,thumb,cursor);
  }
  function thumbnail(canvas,i,memory) {
    const c=canvas.getContext('2d');
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save(); c.scale(canvas.width/850, canvas.height/677); c.translate(-75,-65);
    c.lineJoin=c.lineCap='round';
    if(i!==3 || memory) {
      drawBody(c,i,{value:[97,57,90,54][i],chosen:[],memory},0,true);
    } else {
      for(let j=0;j<7;j++) ellipse(c,500,400,241,92,j*PI/7,'#bbd2d7',7);
      ellipse(c,500,400,304,304,0,'#85a2ac',5);
      star(c,500,400,98,'#ffdea3');
    }
    c.restore();
  }
  function draw(canvas,i,s,t,ripples,cursor) {
    const c=canvas.getContext('2d');
    c.setTransform(canvas.width/1000,0,0,canvas.height/800,0,0);
    c.clearRect(0,0,1000,800);
    c.lineJoin=c.lineCap='round';
    c.save();
    c.globalAlpha=i===0?.37+.63*s.value/100:1;
    c.drawImage(ensure(i).water,0,0); c.restore();
    // Parallax is restricted to the water. Landmarks stay under their buttons.
    for(let k=0;k<51;k++){
      const a=k*2.39+t*(.012+.004*(k%5));
      const r=(113+k*97%267), pulse=.54+.42*sin(t*.9+k);
      const x=500+r*cos(a)*1.12+cursor.x*10, y=395+r*sin(a)*.89+cursor.y*7;
      disk(c,x,y,.61+pulse*1.23,tint(colors[i],.22+.39*pulse));
      if(k%7===0) glow(c,x,y,10,colors[i],.32*pulse);
    }
    c.save();
    drawBody(c,i,s,t,false,cursor);
    c.restore();
    for(const effect of ripples) {
      const age=t-effect.at;
      if(age<0 || age>1.3) continue;
      const r=age*123;
      ellipse(c,effect.x,effect.y,9+r,9+r,0,tint(effect.color,1-age/1.3),2);
      ellipse(c,effect.x,effect.y,4+r*.72,4+r*.72,0,tint(effect.color,.5-age/2.6),1.1);
      glow(c,effect.x,effect.y,r+34,effect.color,.7-age*.69);
    }
  }
  return {draw,thumbnail,centers,colors};
})();

