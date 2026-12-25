/* The side elevation stays in one coordinate system, including the live portals. */
(() => {
  'use strict';
  const TAU = Math.PI * 2;
  const centers = [380, 800, 1220];
  const paint = (g, x, y, w, h, color) => {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  };
  function rect(g, x, y, w, h, r, color, edge, weight = 1) {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    if (color) { g.fillStyle = color; g.fill(); }
    if (edge) { g.lineWidth = weight; g.strokeStyle = edge; g.stroke(); }
  }
  function line(g, pts, ink, width = 1) {
    g.beginPath();
    for (let i = 0; i < pts.length; i += 2) {
      if (i === 0) g.moveTo(pts[i], pts[i+1]);
      else g.lineTo(pts[i], pts[i+1]);
    }
    g.strokeStyle = ink;
    g.lineWidth = width;
    g.stroke();
  }
  function disc(g, x, y, r, color, edge, width = 1) {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    if (color) { g.fillStyle = color; g.fill(); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = width; g.stroke(); }
  }
  function gradient(g, y, h, ...colors) {
    const grad = g.createLinearGradient(0, y, 0, y+h);
    colors.forEach((v, i) => grad.addColorStop(i / (colors.length-1), v));
    return grad;
  }
  function halo(g, x, y, r, color) {
    const light = g.createRadialGradient(x, y, 1, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, 'rgba(255,176,72,0)');
    paint(g, x-r, y-r, 2*r, 2*r, light);
  }
  function brass(g, y, h) {
    return gradient(g, y, h, '#986239', '#f7d890', '#d2a35f', '#855733', '#e6ae62');
  }
  function windowPath(g, x, y, w, h) {
    g.beginPath();
    g.moveTo(x, y+h-12);
    g.lineTo(x, y+55);
    g.bezierCurveTo(x,y-18,x+w,y-18,x+w,y+55);
    g.lineTo(x+w,y+h-12);
    g.quadraticCurveTo(x+w,y+h,x+w-12,y+h);
    g.lineTo(x+12,y+h);
    g.quadraticCurveTo(x,y+h,x,y+h-12);
    g.closePath();
  }
  function traceWindow(g, x, y, w, h, ink, weight) {
    windowPath(g,x,y,w,h);
    g.lineWidth = weight;
    g.strokeStyle = ink;
    g.stroke();
  }
  function star(g, x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(x,y-r);
    g.quadraticCurveTo(x+1,y-1,x+r*.7,y);
    g.quadraticCurveTo(x+1,y+1,x,y+r);
    g.quadraticCurveTo(x-1,y+1,x-r*.7,y);
    g.quadraticCurveTo(x-1,y-1,x,y-r);
    g.fill();
  }
  function sky(g, f) {
    paint(g,0,0,1600,900,gradient(g,0,900,'#062537','#146479','#e8af78','#296172','#031522'));
    for (let i=0;i<130;i++) {
      const x=(i*977.3 + 118*Math.cos(i*332) + 1600 - f.time*.9) % 1600;
      const y=30+(i*431.7)%325;
      disc(g,x,y,i%7 === 0 ? 1.8 : .9,'#ffecb6af');
    }
    halo(g,1070,178,180,'#ffedab66');
    disc(g,1070,178,82,'#ffe7a9');
    for (let k=0;k<4;k++) {
      for (let i=0;i<18;i++) {
        const x=i*103-57+k*15;
        const h=65+(Math.sin(i*19+k*53)+1)*69;
        const y=k%2 ? 760 : 365-h;
        const color = ['#36737e','#104354','#1b5363','#0e394a'][k];
        const w=35+18*Math.cos(i*3);
        paint(g,x,y,w,h,color);
        for (let j=0;j<h-20;j+=13) {
          for (let z=7;z<w-3;z+=9) {
            if (Math.sin(j*z + x)>0) paint(g,x+z,y+j+10,3,5,'#ffdb8d9c');
          }
        }
      }
    }
  }
  function wheel(g, x, y, radius, angle) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    if(radius<20) {
      disc(g,0,0,radius,'#091a23','#b58f60',1.8);
      for(let j=0;j<3;j++) {
        g.rotate(Math.PI/3);
        line(g,[0,-radius+2,0,radius-2],'#bb9061',1.4);
      }
      disc(g,0,0,4,'#e2af6a');
      disc(g,7,0,1.8,'#ffec9e');
      g.restore();
      return;
    }
    disc(g,0,0,radius,'#091a23','#9e8460',3);
    disc(g,0,0,radius-7,'#102b31','#394949',3);
    for(let i=0;i<12;i++){
      g.rotate(TAU/12);
      line(g,[0,-6,0,7-radius],'#67513c',5);
      line(g,[-1,-6,-1,7-radius],'#bc9055',1.5);
    }
    disc(g,0,0,10,'#836543','#ddad68',2);
    disc(g,0,0,4,'#10262e');
    disc(g,17,0,5,'#f1bc72');
    g.restore();
  }
  function wheels(g, f) {
    const t = f.time;
    const a = t*1.1 + f.distance*TAU*4;
    const v = (t*41 + f.distance*850) % 50;
    for (let x=-50; x<1680; x+=50) {
      line(g,[x-v,666,x-v-20,690],'#0a1f2c',12);
      line(g,[x-v,664,x-v-20,688],'#637477',2);
    }
    paint(g,-20,664,1640,11,gradient(g,664,11,'#edd19e','#665443','#122833'));
    paint(g,-20,678,1640,4,'#182a31');
    for (let j=0;j<4;j++) {
      const x=170+j*420;
      paint(g,x-111,586,222,48,'#04131b');
      for (const dx of [-65,65]) wheel(g,x+dx,621,43,a);
      rect(g,x-86,597,172,26,10,'#213941','#926c46',2);
      for(let k=-76;k<76;k+=20) disc(g,x+k,610,4,'#c28e54');
      line(g,[x-65+17*Math.cos(a),621+17*Math.sin(a), x+65+17*Math.cos(a),621+17*Math.sin(a)],'#8d734d',7);
      line(g,[x-65+17*Math.cos(a),619+17*Math.sin(a), x+65+17*Math.cos(a),619+17*Math.sin(a)],'#ebba72',2);
    }
  }
  function scarf(g,x,y,t) {
    g.save();
    g.translate(x,y);
    g.rotate(Math.sin(t*2.35)*.055);
    const tail=Math.sin(t*3)*4;
    g.beginPath();
    g.moveTo(-11,-9); g.quadraticCurveTo(-3,-14,8,-9);
    g.lineTo(13,-4); g.lineTo(6,0);
    g.bezierCurveTo(2,7,10+tail,17,5+tail,26);
    g.lineTo(-2+tail,23); g.lineTo(-7+tail,26);
    g.bezierCurveTo(-1+tail,14,-11,11,-7,0);
    g.lineTo(-13,-3); g.closePath();
    g.fillStyle='#ff452d'; g.fill();
    g.lineJoin='round'; g.strokeStyle='#681e22'; g.lineWidth=1.5; g.stroke();
    line(g,[-8,-7,2,-4,9,-7],'#ffe2a3',1.8);
    line(g,[-6+tail,18,6+tail,19],'#ffe8b7',2);
    line(g,[-5+tail,21,6+tail,22],'#fff4d5',1);
    g.restore();
  }
  // Each room contains the same train, down to the moving wheels of the innermost coach.
  function miniature(g, f, route, depth) {
    g.save();
    g.beginPath();
    g.rect(-160, -96, 320, 192);
    g.clip();
    const t = f.time;
    const color = ['#6599a2', '#a8d1c5', '#f9aa76'][route];
    paint(g,-164,-100,328,202,gradient(g,-100,200,'#123f50',color,'#f4c47d','#193948'));
    const drift = f.inspect ? 0 : Math.sin(t*.38+route)*8 - 7*f.look;
    for (let i=0;i<19;i++) {
      const x = (i*37 + 90 - (t*3 % 37)) % 370 - 190;
      const h=12+24*(1+Math.sin(7*i+route));
      paint(g,x,24-h,15,h+22,'#1c5161');
      for (let j=0;j<h-9;j+=9) {
        paint(g,x+4,30-h+j,3,4,'#ffec9d');
        if ((i+j)%3) paint(g,x+9,30-h+j,3,4,'#ffec9d');
      }
    }
    disc(g,72-drift,-54,18,'#fff1c8');
    for(let i=0;i<10;i++) star(g,-144+((i*57+341)%292),-87+(i*673)%44,2+i%3,'#fff1c8');
    g.translate(drift, 4+Math.sin(t*.63+route));
    paint(g,-186,-45,372,104,'#0b383e');
    paint(g,-186,-54,372,12,gradient(g,-54,12,'#617c78','#193e47','#031c26'));
    for(const y of [-43,-38,37,42,55]) paint(g,-186,y,372,1.8,'#e1b466');
    for (let k=-1;k<=1;k++) {
      const x=109*k;
      if (depth && (k===0 || f.inspect)) {
        g.save();
        g.translate(x, -3);
        g.scale(.29, .33);
        windowPath(g,-160,-96,320,192);
        g.clip();
        room(g,f,(route+k+3)%3,depth-1);
        g.restore();
      } else {
        rect(g,x-45,-34,90,66,[21,21,5,5],gradient(g,-34,66,'#cc8042','#fff0ad','#b27343'),'#efc477',2);
        for (const l of [-1,0,1]) {
          rect(g,x+l*24-9,-17,18,31,[7,7,1,1],'#2d6871','#8a6336');
          paint(g,x+l*24-8,3,16,11,'#19404b');
          paint(g,x+l*24-5,6,3,4,'#efbb69');
        }
        paint(g,x-44,19,88,11,'#7f422e');
        disc(g,x,-21,5,'#fff3ba');
        line(g,[x,-32,x,-26],'#52352c',1);
      }
      windowPath(g,x-47,-35,94,69);
      g.strokeStyle = '#e5b563';
      g.lineWidth = 2.5;
      g.stroke();
      if(depth && f.inspect) {
        if(f.hot===k) traceWindow(g,x-47,-35,94,69,'#fff2a1',4);
        if(f.mark===k) scarf(g,x-30,15,t);
      }
      for (const dx of [-41,41]) wheel(g,x+dx,58,14,t*.94);
      disc(g,x+53,-4,4,'#fff3b7');
      halo(g,x+53,-4,15,'#f6a84b90');
    }
    line(g,[-186,72,186,72],'#dda362',4);
    g.restore();
  }
  function lamp(g, x, y, reach, color) {
    line(g,[x,y-reach,x,y-6],'#472918',2);
    disc(g,x,y-9,5,'#bd8246','#fcdd99',1);
    halo(g,x,y,43,'#ffc460a3');
    rect(g,x-10,y-7,20,19,[8,8,4,4],color,'#d59c48',1.7);
    line(g,[x-12,y+10,x+12,y+10],'#78452d',2);
    disc(g,x,y+13,3,'#bf8042');
  }
  function armchair(g,x,y,scale,ink) {
    g.save();
    g.translate(x,y);
    g.scale(scale,scale);
    rect(g,-42,-58,84,66,[25,25,5,5],'#492820','#d99c57',2);
    rect(g,-38,-54,76,54,[21,21,7,7],ink,'#efbd76',1);
    for(let dx=-27;dx<=27;dx+=18) {
      line(g,[dx,-47,dx,-13],'#391d254f',2);
      disc(g,dx,-33,1.8,'#d99454');
    }
    rect(g,-38,-14,76,19,8,ink,'#e4a05f',2);
    rect(g,-49,-29,14,39,7,'#523029','#c98952',2);
    rect(g,35,-29,14,39,7,'#523029','#c98952',2);
    paint(g,-45,9,90,12,'#301d1c');
    g.restore();
  }
  function room(g, f, route, depth) {
    const t = f.time;
    const lit = f.punched[route];
    const wood = ['#a05334','#8b4937','#986035'][route];
    paint(g,-160,-96,320,192, gradient(g,-96,192,'#59352a','#eca15a','#bb6740','#5b382b'));
    for (let i=0;i<15;i++) {
      line(g,[-160+i*23,-96,-160+i*23,96],'#5f301e74',1.5);
    }
    // The jambs are trapezoidal to establish a second depth behind the glass.
    const inset = depth ? 1 : .86;
    const ex = f.inspect ? 0 : (route-1)*11 + f.look*5;
    g.save();
    g.translate(ex,-5);
    g.scale(inset,inset);
    rect(g,-117,-70,234,141,[38,38,7,7],'#2d2322','#f4be71',4);
    rect(g,-109,-64,218,128,[30,30,4,4],'#38261f','#996639',2);
    g.save();
    g.scale(.65,.61);
    windowPath(g,-160,-96,320,192);
    g.clip();
    miniature(g,f,route,depth);
    g.restore();
    traceWindow(g,-105,-60,210,120,'#ffc478',2.2);
    for (let k of [-1,1]) {
      paint(g,k*77,-45,4,102,'#503425');
      paint(g,k*77+1,-45,1.5,102,'#e0a357');
    }
    g.restore();
    for (const k of [-1,1]) {
      g.save();
      g.scale(k,1);
      for(let j=0;j<5;j++) {
        const edge = 89+j*12;
        g.beginPath();
        g.moveTo(edge,-89);
        g.bezierCurveTo(edge+16,-36,131+j*6,7,124+j*9,19);
        g.lineTo(92+j*11,91);
        g.lineTo(160,94);
        g.lineTo(160,-96);
        g.closePath();
        g.fillStyle= ['#873526','#ad5434','#8d3926','#6d3029','#54241f'][j];
        g.fill();
        g.strokeStyle = '#d17b45';
        g.lineWidth = 1.5;
        g.stroke();
      }
      line(g,[119,14,158,21],'#ebbc6d',5);
      line(g,[122,18,130,34], '#eac17d',2);
      disc(g,130,34,4,'#df9f53');
      lamp(g,120, -29+Math.sin(t+route)*1.8,58,'#fff1be');
      g.restore();
    }
    paint(g,-160,61,320,35,gradient(g,61,35,wood,'#45211c'));
    for (let x=-150;x<=150;x+=30) line(g,[x*.57,61,x,96],'#532821',1.3);
    const chair = ['#963c2b','#126363','#935031'][route];
    if (depth || f.inspect) {
      armchair(g,-113,81,1.04,chair);
      armchair(g,113,81,1.04,chair);
      if(depth && f.keepsake && f.route===route) scarf(g,-113,35,t);
      rect(g,-62,61,124,8,3,'#5e3624','#f4c57c',1.4);
      rect(g,-54,69,108,5,2,'#af6137');
      paint(g,-7,74,14,26,'#663924');
      if (route===0) {
        for(let i=0;i<3;i++) {
          rect(g,-50+i*3,53-i*7,48-i*5,7,1,['#173e42','#8a392c','#245952'][i],'#e1af6d',1);
          paint(g,-45+i*3,55-i*7,33-i*5,3,'#f3d09a');
        }
        // A little impossible stair on the draughtsman's desk.
        line(g,[6,58,6,43,17,43,17,32,28,32,28,21,40,21,40,9,54,9,54,45,6,58],'#4c281d',7);
        line(g,[6,58,6,43,17,43,17,32,28,32,28,21,40,21,40,9,54,9,54,45,6,58],'#efbe75',3.3);
      } else if (route===1) {
        rect(g,-44,50,24,11,4,'#fbeaaf','#9b6a45',1.5);
        disc(g,-16,55,4,null,'#ffdea2',2);
        for (let b=0;b<2;b++) {
          g.beginPath();
          const x=-39+b*10;
          g.moveTo(x,48);
          g.bezierCurveTo(x-7,39,x+8*Math.sin(t+b),37,x-2,25);
          g.strokeStyle='#ffedbb8f'; g.lineWidth=1.6; g.stroke();
        }
        rect(g,13,48,25,13,4,'#21626a','#ffd688',1.5);
        for(let i=0;i<7;i++){
          const x=23+Math.cos(i*13)*18;
          const y=21+Math.sin(i*17)*11;
          line(g,[25,49,x,y],'#5b5829',1.7);
          disc(g,x,y,4.6,i%2 ? '#fbd26f' : '#f8a27a');
          disc(g,x,y,1.8,'#a25e31');
        }
      } else {
        rect(g,-27,52,54,9,4,'#754229','#f8ca75',2);
        disc(g,0,32,25,'#703525','#ffd280',2.4);
        disc(g,0,32,21,'#ffe6aa','#67432d',1.5);
        for(let i=0;i<12;i++) disc(g,17*Math.cos(i*TAU/12),32+17*Math.sin(i*TAU/12),1.25,'#7b3927');
        line(g,[0,32,13*Math.cos(-t*.4),32+13*Math.sin(-t*.4)],'#6e3826',2);
        line(g,[0,32,-7,26],'#6e3826',2.8);
        disc(g,0,32,2.4,'#b37845');
      }
    }
    if (lit) halo(g,0,7,128,'#ffcf6361');
    const shade=g.createLinearGradient(-160,0,160,0);
    shade.addColorStop(0,'#1d090e7f'); shade.addColorStop(.18,'#44140900');
    shade.addColorStop(.82,'#44140900'); shade.addColorStop(1,'#1d090e7f');
    paint(g,-160,-96,320,192,shade);
  }
  function livery(g) {
    // All of this metalwork is stationary relative to the observation deck.
    paint(g,-2,299,1604,300,gradient(g,299,300,'#102937','#246361','#084445','#103538','#09202a'));
    paint(g,-2,276,1604,36,gradient(g,276,36,'#d4c883','#50807d','#193744','#142d37','#071c26'));
    for (let x=2;x<1604;x+=41) {
      line(g,[x,279,x+3,308],'#112c3599',3);
      line(g,[x-2,279,x+1,308],'#a2b99877',1.8);
    }
    for (let x=0;x<1640;x+=210) {
      rect(g,x-33,263,66,13,[7,7,0,0],'#193940','#9c885d',1.5);
      paint(g,x-24,257,48,7,'#23444b');
      line(g,[x-30,257,x+30,257],'#bd9c66',2);
    }
    for(const [y,h] of [[307,7],[317,1.8],[561,2],[584,3],[592,6]]) {
      paint(g,-2,y,1604,h,brass(g,y,h));
    }
    paint(g,-2,598,1604,14,gradient(g,598,14,'#071923','#3d5253','#03151c'));
    for(let x=14;x<1600;x+=23) {
      disc(g,x,323,1.6,'#a2834c');
      disc(g,x,577,1.6,'#856438');
      disc(g,x-1,576,1,'#e1ba76');
    }
    for(let j=0;j<4;j++) {
      const x=170+420*j;
      rect(g,x-33,321,66,238,[14,14,3,3],'#163638','#c5904e',2);
      rect(g,x-28,326,56,228,[11,11,3,3],gradient(g,326,228,'#153e43','#25615b','#10393d'),'#6a805e',1);
      for(const k of [-1,1]) {
        line(g,[x+k*20,344,x+k*20,534],'#947447',1.5);
        for (const y of [347,534]) {
          disc(g,x+k*20,y,4,'#e7b770','#694531',1.2);
          disc(g,x+k*20-1,y-1,1,'#fff2bb');
        }
      }
      for(const k of [-1,1]) {
        line(g,[x,439+k*22,x+13,439+k*47,x,439+k*84,x-13,439+k*47,x,439+k*22],'#d2a35f',1.35);
        star(g,x,439+k*50,11,'#ebc47a');
      }
      disc(g,x,439,25,'#0a2227','#d7a564',2.4);
      disc(g,x,439,20,'#502f21','#ab7942',1.6);
      disc(g,x,439,15,'#ffdea0','#ffffda',2);
      disc(g,x,439,11,'#fff1c0');
      halo(g,x,439,75,'#ffce7465');
      for (let k=0;k<4;k++) {
        const y=380+k*42;
        for(const s of [-1,1]) disc(g,x+s*29,y,1.5,'#eecc88');
      }
    }
    for (const x of centers) {
      const y=340;
      rect(g,x-172,325,344,231,[58,58,18,18],null,'#b48447',1.3);
      traceWindow(g,x-160,y,320,192,'#04151b',21);
      traceWindow(g,x-160,y,320,192,brass(g,y,192),15);
      traceWindow(g,x-160,y,320,192,'#754825',8);
      traceWindow(g,x-160,y,320,192,'#edc77f',4);
      rect(g,x-168,535,336,11,4,brass(g,535,11),'#583921',1.5);
      for(const s of [-1,1]) {
        const a=x+s*151;
        for (let i=0;i<3;i++) {
          const b=37+i*13;
          line(g,[a,340+i*5,a-s*b,340+i*3],'#dca95e',1.5);
        }
        star(g,x+s*154,346,10,'#f1cb85');
        line(g,[x+s*163,550,x+s*145,570,x+s*108,570],'#bc9054',1.4);
      }
    }
    for (const x of [-40,1640]) {
      rect(g,x-135,330,270,230,[35,35,10,10],'#132f34','#ce9e54',3);
      rect(g,x-124,340,248,207,[29,29,8,8],'#1b4e4e','#d2a05a',1.5);
      rect(g,x-106,353,212,131,[19,19,3,3],gradient(g,353,131,'#fbd08a','#4a6056','#0b2932'),'#b68443',3);
      for(let i=-95;i<105;i+=20) paint(g,x+i,354,5,129,'#1b383b');
      rect(g,x-96,500,192,26,4,'#113039','#a6814c',1);
    }
  }
  let shell;
  function platformPlate(g,x,number,order) {
    g.save();
    g.translate(x,302);
    rect(g,-72,-17,144,36,[17,17,5,5],'#04171c','#9c643b',2);
    rect(g,-68,-14,136,30,[14,14,4,4],brass(g,-14,30),'#ffe1a0',1.2);
    rect(g,-62,-10,124,22,[10,10,3,3],'#123c41','#78462b',1.5);
    for (let side of [-1,1]) {
      disc(g,55*side,1,2.4,'#e1ba7c');
      line(g,[side*43,1,side*27,1],'#dda761',1);
      star(g,side*36,1,5.5,'#ffecb3');
    }
    g.fillStyle='#ffeaad';
    g.font='bold 20px Georgia, serif';
    g.textAlign='center';
    g.textBaseline='middle';
    g.fillText(number,0,1.5);
    for(let i=0;i<=order;i++) disc(g,(i-order/2)*9,-16.5,2.7,'#ffdc88','#6a402b');
    g.restore();
  }
  function train(g, f) {
    if(f.bounds[3]>=580) wheels(g,f);
    if (!shell) {
      shell = document.createElement('canvas');
      shell.width=2400;
      shell.height=560;
      const pen = shell.getContext('2d');
      pen.scale(1.5,1.5);
      pen.translate(0,-250);
      livery(pen);
    }
    g.drawImage(shell,0,250,1600,560/1.5);
    for(let i=0; i<3; i++){
      const x=centers[i], selected = f.route===i;
      if(x+170<f.bounds[0] || x-170>f.bounds[2]) continue;
      if(f.punched[i]) platformPlate(g,x,f.numbers[i],f.order.indexOf(i));
      g.save();
      windowPath(g,x-160,340,320,192);
      g.clip();
      g.translate(x,436);
      if (selected) {
        const z=1+f.focus*.065;
        g.scale(z,z);
      }
      room(g,f,i,1);
      g.globalCompositeOperation='screen';
      const glint = g.createLinearGradient(-150,0,150,90);
      glint.addColorStop(0,'#e8ffff22');
      glint.addColorStop(.24,'#c7ffff04');
      glint.addColorStop(.25,'#faffff16');
      glint.addColorStop(.37,'#e8ffff06');
      glint.addColorStop(1,'#81ffff0d');
      paint(g,-160,-96,320,192,glint);
      g.restore();
      traceWindow(g,x-160,340,320,192,selected ? '#ffe4a3' : '#804a2b',selected ? 3.2 : 2);
      if(selected || f.punched[i]) {
        halo(g,x,336,68,'#fbd47660');
        star(g,x,337,11+Math.sin(f.time*2), '#fff3c9');
      }
    }
  }
  window.ParallaxRailway = {
    centers,
    cabin(g,f,route) {
      g.save();
      g.translate(520,241);
      g.scale(3.37,3.37);
      room(g,{...f,inspect:true,look:0,route,punched:[false,false,false]},route,1);
      g.restore();
    },
    draw(g,f) {
      g.save();
      if(f.bounds[1]<300 || f.bounds[3]>597) (window.ParallaxVista || sky)(g,f);
      train(g,f);
      g.restore();
    }
  };
})();
