/* Keepsake's four hand-drawn print plates. Everything is painted locally, including
   the small swatches and perforated stamps. Coordinates on a plate are 1500 x 840. */
const Ink = (() => {
  const tau = Math.PI * 2;
  const paper = '#fff4d8', navy = '#15374a', coral = '#ef562d';
  const inks = [
    {sky:['#6779a4','#daa1ad','#ffd9ab','#fbbc85'],sun:'#fff5cc', cloud:'#ffe7c0', shade:'#f5b2a1',
     far:'#d18e91', mid:'#927c9c', close:'#536482', dark:'#293e57', sea:['#ffc594','#c5949e','#746b91','#324f71'], light:'#fff3ac', wall:'#ffdda5', water:'#dcb2bb',leaf:'#3f786c', roof:'#e36a4c'},
    {sky:['#248daa','#70c6cb','#b2e2d0','#fae8b3'],sun:'#ffdc73',cloud:'#fff9dc',shade:'#b6e2d7',
     far:'#89c2b9',mid:'#458c95',close:'#226275',dark:'#133d51',sea:['#73c6bb','#339ba8','#167b94','#155271'],light:'#fff8ca',wall:'#ffe5ae',water:'#88d4c7',leaf:'#377b61',roof:'#e6572e'},
    {sky:['#448f9c','#9fc6b2','#ffcf8e','#ff925b'],sun:'#ff592d',cloud:'#ffedb9',shade:'#ffc184',
     far:'#e58c64',mid:'#ae6b65',close:'#536172',dark:'#183e50',sea:['#ffaf62','#de8760','#61818b','#1c536b'],light:'#ffe797',wall:'#ffd897',water:'#ffb571',leaf:'#25665e',roof:'#ef592d'},
    {sky:['#101f40','#1c3663','#385287','#bd8291'],sun:'#ffefac',cloud:'#6a6892',shade:'#4b5181',
     far:'#6a5a84',mid:'#374571',close:'#1f365d',dark:'#0d213d',sea:['#71698c','#394e82','#193760','#0a2545'],light:'#ffe590',wall:'#a0b3c1',water:'#6592b0',leaf:'#174e57',roof:'#b33437'}
  ];
  let g, p, night, seed, texture;
  const random = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const range = (a,b) => a + random() * (b-a);
  const pick = list => list[Math.floor(random() * list.length)];
  function use(canvas, w, h) {
    g = canvas.getContext('2d');
    g.setTransform(canvas.width/w, 0, 0, canvas.height/h, 0, 0);
    g.clearRect(0,0,w,h);
    g.lineJoin = 'round';
    g.lineCap = 'round';
  }
  function place(x,y,s,fn,angle=0) {
    g.save();
    g.translate(x,y);
    g.rotate(angle);
    g.scale(s,s);
    fn();
    g.restore();
  }
  function fade(alpha,fn) {
    g.save();
    g.globalAlpha *= alpha;
    fn();
    g.restore();
  }
  function linear(y1,y2,colors,x1=0,x2=0) {
    const grad=g.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
    return grad;
  }
  function paint(c,stroke,w=1) {
    if(c) {g.fillStyle=c; g.fill()}
    if(stroke) {g.lineWidth=w; g.strokeStyle=stroke; g.stroke()}
  }
  function box(x,y,w,h,c,r=0,stroke,sw) {
    g.beginPath();
    if(r) g.roundRect(x,y,w,h,r);
    else g.rect(x,y,w,h);
    paint(c,stroke,sw);
  }
  function oval(x,y,rx,ry,c,angle=0,stroke,w) {
    g.beginPath(); g.ellipse(x,y,rx,ry,angle,0,tau); paint(c,stroke,w);
  }
  function dot(x,y,r,c,stroke,w) {oval(x,y,r,r,c,0,stroke,w)}
  function path(d,c,stroke,sw=1) {
    const a=new Path2D(d);
    if(c) {g.fillStyle=c;g.fill(a)}
    if(stroke) {g.lineWidth=sw;g.strokeStyle=stroke;g.stroke(a)}
  }
  function line(x1,y1,x2,y2,c,w=1) {
    g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);paint(null,c,w);
  }
  function word(str,x,y,size,c,weight='bold',face='"Helvetica Neue", Arial, sans-serif',align='left',max) {
    g.fillStyle=c;
    g.font=weight+' '+size+'px '+face;
    g.textAlign=align;
    g.textBaseline='middle';
    if(max) g.fillText(str,x,y,max);
    else g.fillText(str,x,y);
  }
  function mark(x,y,s,color) {
    place(x,y,s,()=>{
      path('M-28 1a28 28 0 0 1 56 0Z',color);
      for(let j=0;j<3;j++)
        place(0,8+8*j,1,()=>path('M-30 0 Q-21 -5 -11 0T10 0T30 0',null,color,5));
    });
  }
  function setup(light,key) {seed=4093+key*101; p=inks[light]; night=light===3}
  function sky(cx,cy,r,light) {
    box(0,0,1500,840,linear(0,540,p.sky));
    if(night) {
      for(let i=0;i<180;i++) {
        const x=range(5,1500),y=range(0,430),s=range(.5,2.7);
        fade(range(.35,1),()=>dot(x,y,s,paper));
        if(i%18===0) {
          line(x,y-s*4,x,y+s*4,paper,s*.68);
          line(x-s*3,y,x+s*3,y,paper,s*.68);
        }
      }
      dot(cx,cy,r*1.35,'#ffd7a20a');
      dot(cx,cy,r*1.2,'#ffd7a20b');
      dot(cx,cy,r*1.07,'#ffecb322');
    }
    dot(cx,cy,r,p.sun);
    if(night) {
      for(let i=0;i<16;i++) {
        const t=range(0,tau), d=range(r*.56,r*.85);
        dot(cx+Math.cos(t)*d,cy+Math.sin(t)*d,range(3,14),'#e2854422');
      }
    } else {
      for(let i=0;i<7;i++) {
        const y=cy+r*(.29+i*.09), dx=Math.sqrt(r*r-(y-cy)**2);
        box(cx-dx-1,y,2*dx+2,1.3+i*.66,light===2?'#ffcd8b':'#ffdba2');
      }
    }
  }
  function cloud(x,y,s,mirror=false) {
    place(x,y,s,()=>{
      if(mirror)g.scale(-1,1);
      path('M-18 0Q-5 -14 28 -12Q48 -36 84 -31C99 -64 141 -58 160 -47C172 -90 208 -93 228 -81C241 -140 336 -150 359 -82Q400 -85 409 -49Q432 -60 449 -39Q495 -35 494 -18Q547 -18 572 0Z',p.cloud);
      path('M86 0Q132 -16 170 -10Q189 -34 221 -24Q250 -45 284 -25Q324 -58 355 -41Q371 -36 377 -23Q414 -31 438 -12L512 0Z',p.shade);
      box(-82,-3,725,4,p.cloud,3);
      box(-27,10,328,4,p.cloud,3);
      box(339,17,257,3,p.cloud,2);
    });
  }
  function distance(base,shore) {
    // Layered folds of the far bank, each with a broken, sunlit edge.
    for(let i=0;i<3;i++) {
      const col=[p.far,p.mid,p.close][i];
      const y=base+i*62;
      let d='M-10 850';
      const ridge=[];
      for(let x=-10;x<=1550;x+=27) {
        const h=y+Math.sin(x*.0064+i*.6)*51+Math.sin(x*.016+i*2.7)*21+range(-10,10);
        ridge.push([x,h]);
        d+=' L'+x+' '+h;
      }
      path(d+' L1550 850Z',col);
      for(let k=1;k<ridge.length-1;k++) {
        const [x,h]=ridge[k];
        if(i===2 && h<shore-8) {
          for(let j=0;j<8;j++) {
            const z=x+range(-16,14);
            box(z,h+range(-15,8),range(3,14),52,col);
          }
        }
        if(ridge[k-1][1]>h && ridge[k+1][1]>h && i===0) {
          path('M'+x+' '+h+'l-40 54 -39 21 51 -65Z','#ffe3ad36');
        }
      }
    }
  }
  function water(shore,cx,sw=1) {
    box(0,shore,1500,855-shore,linear(shore,859,p.sea));
    box(0,shore,1500,5,p.water);
    for(let i=0;i<580;i++) {
      const y=range(shore+2,845),u=(y-shore)/(840-shore);
      const x=range(0,1500);
      fade(range(.09,.59),()=>box(x,y,range(6,89)*(.6+u),range(1,4)*(u+.55),pick([p.water,p.dark,p.mid,p.light]),3));
    }
    for(let i=0;i<158;i++) {
      const y=range(shore+1,845),u=(y-shore)/(840-shore);
      const x=cx+range(-.55,.55)*range(18,245+u*110)*sw;
      fade(range(.3,1),()=>box(x,y,range(6,137)*(1.12-u*.42),range(1,7),pick([p.light,p.light,paper]),5));
    }
    for(let i=0;i<22;i++) {
      const x=range(cx-145,cx+165),y=range(shore+10,833);
      sparkle(x,y,range(3,12),paper);
    }
  }
  function sparkle(x,y,s,c) {
    place(x,y,s,()=>path('M0 -1.6 Q.07 -.06 1.15 0 Q.07 .04 0 1.6 Q-.07 .04 -1.15 0 Q-.07 -.06 0 -1.6',c));
  }
  function gull(x,y,s,c=paper,a=0) {
    place(x,y,s,()=>{
      path('M-35 -13Q-14 -14 1 1Q11 -15 34 -15Q10 -7 2 9Q-19 -9 -35 -13Z',c);
    },a);
  }
  function tower(x,y,s) {
    place(x,y,s,()=>{
      path('M-23 0L-5 -173L5 -173L23 0Z',p.dark);
      path('M-13 0L0 -153L4 -153L0 0Z',p.wall);
      box(-32,-193,64,28,p.dark,5);
      box(-32,-188,64,10,p.light);
      for(let k=-22;k<=22;k+=11)box(k,-188,4,11,p.dark);
      box(-46,-200,92,9,p.dark,4);
      box(-20,-209,40,9,p.dark);
      line(0,-210,0,-278,p.dark,5);
      line(-11,-212,-11,-242,p.dark,2);
      dot(0,-281,5,'#ff6e36');
      for(let k=0;k<4;k++)box(-6,-255+k*12,12,4,p.dark);
      line(0,-60,125,0,p.dark,1.8);
      line(0,-60,-125,0,p.dark,1.8);
    });
  }
  function house(x,y,w,h,ink=p.wall) {
    place(x,y,1,()=>{
      box(0,-h,w,h,ink);
      box(0,-h,w*.34,h,p.close);
      path('M0 0L'+w+' -'+h+'H0Z','#3b3e511f');
      if(random()>.42) {
        path('M-3 -'+h+'l'+(w*.22)+' -'+(w*.28)+'h'+(w*.67)+'l'+(w*.22)+' '+(w*.28)+'Z',p.roof);
      } else {
        box(-3,-h-7,w+6,8,p.dark);
        box(w*.38,-h-16,w*.35,11,p.dark);
        line(w*.47,-h,w*.47,-h-range(18,55),p.dark,2);
      }
      for(let k=-h+9;k<-11;k+=19) {
        for(let l=5;l<w-6;l+=12) {
          if(random()>.21)box(l,k,6,9,random()>(night ? .38 : .75)?p.light:p.dark);
        }
      }
    });
  }
  function tree(x,y,s,c=p.dark) {
    place(x,y,s,()=>{
      path('M-4 0L-3 -29Q-23 -29 -16 -68Q-21 -84 -9 -108Q-9 -143 0 -160Q8 -153 10 -117Q20 -109 16 -79Q28 -36 6 -29L6 0Z',c);
      path('M5 -49L3 -139Q16 -66 5 -49Z','#fff2ab24');
    });
  }
  function bank(x,y,s,mirror=false) {
    place(x,y,s,()=>{
      if(mirror)g.scale(-1,1);
      path('M-25 -200L152 -161L363 -50L510 -20L556 0H-25Z',p.dark);
      for(let i=0;i<26;i++) {
        const xx=range(-15,434);
        house(xx,-18-(445-xx)*.31,range(28,66),range(18,108),pick([p.wall,p.wall,p.close,p.mid]));
      }
      for(let i=0;i<21;i++)tree(range(0,498),-12,range(.35,1.25),pick([p.dark,p.dark,p.leaf]));
      for(let j=0;j<14;j++) {
        const xx=j*39;
        house(xx,-9,range(33,50),range(16,54),pick([p.wall,p.close,p.mid]));
      }
      box(0,-10,596,13,p.dark);
      for(let i=0;i<45;i++) {
        fade(range(.25,.95),()=>box(range(-17,487),range(3,76),range(4,110),range(2,8),p.dark,4));
      }
    });
  }
  function boat(x,y,s,large=false) {
    place(x,y,s,()=>{
      // Broad, sloping prow, covered cabin and a brass rail.
      const hull=night?'#12223e':navy;
      path('M-246 -2L-280 -59L-205 -51L181 -61L270 -83Q248 -29 203 1Z',hull);
      path('M-269 -46L162 -57L265 -78L251 -59L167 -44L-264 -36Z',p.roof);
      path('M-214 -52L-193 -94H146L183 -59Z',p.wall);
      box(-205,-107,376,13,hull,2);
      path('M-142 -108L-125 -146H78L104 -108Z',p.wall);
      box(-148,-155,249,13,hull,4);
      box(-182,-87,310,25,hull,3);
      for(let i=0;i<12;i++)box(-177+25*i,-84,18,18,i%5===1?p.close:p.light,2);
      for(let i=0;i<8;i++)box(-118+i*24,-139,19,24,i%4===0?p.close:hull,2);
      box(-100,-190,39,35,p.roof);
      box(-100,-192,39,10,hull);
      line(25,-150,25,-239,hull,6);
      line(-63,-155,25,-225,hull,2);
      line(25,-220,140,-107,hull,2);
      path('M25 -231L-30 -227L-18 -218L-32 -207L25 -211Z',coral);
      dot(25,-239,6,p.light);
      for(let i=0;i<7;i++) {
        const xx=169+i*15;
        line(xx,-60-i*2.6,xx,-86-i*2.6,hull,2.5);
      }
      line(169,-86,259,-102,hull,3);
      for(let i=0;i<4;i++)dot(-215+i*33,-23,5,p.light);
      dot(-147,-76,16,paper,hull,2);
      dot(-147,-76,11,null,coral,7);
      dot(-147,-76,6,hull);
      if(large)word('N O R T H    P I E R',99,-24,13,paper,'bold','Arial','center');
      path('M-277 -6Q-206 6 169 -3L251 -16L224 -3L310 1L119 7L-473 6Z',p.light);
      for(let i=0;i<86;i++) {
        const xx=range(-253,223), yy=range(10,122);
        fade(range(.17,.8),()=>box(xx,yy,range(14,101),range(1,6),pick([hull,hull,p.light,p.roof]),4));
      }
    });
  }
  function cableCar(x,y,s) {
    place(x,y,s,()=>{
      const ink='#143646',cream='#ffedbe',orange=night?'#bf4431':'#f85526';
      // Suspension, trolley wheels and the double roof.
      path('M-83 -131L-58 -140L22 -36H-1Z',ink);
      path('M-56 -119L-38 -125L41 -48H25Z',ink);
      place(-75,-136,1,()=>{
        box(-82,-2,164,18,ink,7);
        for(let a=-61;a<=61;a+=40)dot(a,-6,9,ink,cream,2);
        box(-32,14,66,8,ink,3);
      },-.257);
      path('M-181 -2L-133 -38L98 -56L168 -32L192 8Z',ink);
      path('M-151 -8L-131 -28L95 -47L152 -27Z',cream);
      path('M-139 -11L-110 -24L98 -41L114 -32Z',orange);
      path('M-180 -10L82 -35Q91 -36 101 -33L189 0Q202 6 199 25L183 174Q182 197 160 204L99 222Q81 228 58 224L-149 193Q-172 190 -174 172L-193 15Q-196 -6 -180 -10Z',orange,ink,7);
      path('M96 -30L187 2Q199 7 196 23L180 175Q179 194 155 201L96 219Z','#b9382a');
      path('M-175 147L95 167L186 143L185 153L94 178L-173 158Z','#ffcd72');
      path('M-166 179L95 210L178 184Q174 198 162 202L98 223Q77 227 57 224L-141 194Q-162 192 -166 179Z',ink);
      path('M-189 5L93 -21L194 12L183 129L95 147L-175 131Z',cream);
      path('M95 -19L195 14L184 128L94 147Z','#efab67');
      const glass = linear(-8,120,night?['#a7533a','#feb746','#ffdd87']:['#1b4755','#507d82','#a1b9a2']);
      for(let i=0;i<4;i++) {
        const a=-176+i*66,b=a+56,top=14-i*5.7,bot=113+i*4.4,l=10-i*2;
        g.save();
        const win=new Path2D('M'+a+' '+top+'l56 -5L'+(b+l)+' '+(bot+4)+'L'+(a+l)+' '+bot+'Z');
        g.fillStyle=glass;g.fill(win);g.strokeStyle=ink;g.lineWidth=5;g.stroke(win);g.clip(win);
        box(a,top+22,72,5,ink);
        path('M'+a+' '+top+'h31l-39 97h-28Z','#ffffcf49');
        if(i!==1){
          dot(a+35,bot-27,12,ink);
          oval(a+34,bot-1,21,19,ink);
        }
        g.restore();
      }
      path('M106 -3L144 9L138 117L104 125ZM153 11L184 21L173 110L146 115Z',glass,ink,5);
      path('M106 20L184 38',null,ink,5);
      line(93,-18,93,207,ink,5);
      line(-51,4,-43,194,ink,3);
      line(16,-3,18,199,ink,3);
      box(-31,142,10,6,ink,2);
      dot(139,158,14,cream,ink,4);
      dot(139,158,8,'#ffb126');
      dot(-133,163,9,cream,ink,3);
      word('04',51,177,28,cream,'800','Arial','center');
      for(let i=0;i<3;i++)line(-94,157+i*6,-65,160+i*6,ink,3);
      for(const a of [-111,31])box(a,200+(a+111)*.12,45,13,ink,4);
    });
  }
  function branch(x,y,s,rot,c,leafColor=c) {
    place(x,y,s,()=>{
      path('M0 0 Q-30 -123 47 -285',null,c,6);
      for(let i=0;i<8;i++) {
        const side=i%2?-1:1, u=i/8;
        place(-5-28*u+72*u*u,-40-u*226,1-u*.48,()=>{
          g.scale(side,1);
          path('M0 0 Q13 -71 90 -93 Q100 -18 0 0Z',leafColor);
          path('M0 0 Q41 -48 76 -76',null,'#fce58e40',2);
        },side*.26);
      }
      oval(49,-290,14,42,leafColor,.47);
    },rot);
  }
  function flower(x,y,s,col=coral,angle=0) {
    place(x,y,s,()=>{
      for(let i=0;i<6;i++)oval(Math.cos(i*tau/6)*22,Math.sin(i*tau/6)*22,20,14,col,i*tau/6);
      dot(0,0,14,'#ffc54e');
      dot(0,0,8,'#86382b');
      for(let i=0;i<8;i++)dot(Math.cos(i*tau/8)*10,Math.sin(i*tau/8)*10,1.7,paper);
    },angle);
  }
  function plants() {
    for(let j=0;j<13;j++)branch(range(-30,416),range(876,985),range(.66,1.19),range(-1.04,.89),p.dark,pick([p.dark,p.leaf,'#164854']));
    for(const [x,y,s] of [[35,636,1.42],[116,706,.84],[226,757,1.25],[299,815,.77],[54,825,1.66],[394,802,.6]]) {
      flower(x,y,s,night?'#d05344':pick([coral,'#ff7839','#ffb43c']),range(0,1.5));
    }
  }
  function basin(light) {
    const cy=[278,190,326,248][light];
    sky(570,cy,[149,126,184,150][light],light);
    cloud(-76,140,.67); cloud(88,232,.62,true);
    cloud(1248,189,.86); cloud(848,159,.28);
    cloud(57,328,.78); cloud(1422,312,.7,true);
    distance(368,538);
    water(532,570);
    tower(228,455,1.25);
    tower(334,462,.68);
    bank(-11,579,.88);
    bank(1528,575,.76,true);
    // Elevated cross-basin tracks and the smaller returning car.
    path('M-80 357 Q604 270 1610 -51',null,p.dark,5);
    path('M-80 382 Q604 295 1610 -26',null,p.dark,3);
    path('M-80 76 Q654 -4 1141 -158',null,p.dark,3);
    path('M-80 85 Q654 5 1141 -149',null,p.dark,2);
    cableCar(437,350,.36);
    cableCar(1059,298,1.13);
    boat(835,643,.42);
    boat(381,614,.19);
    gull(344,158,.74,p.dark,-.17);
    gull(386,116,.48,p.dark,.12);
    gull(714,229,.75,p.dark,-.27);
    gull(781,271,.45,p.dark,.32);
    gull(620,256,.58,p.dark,-.17);
    plants();
  }
  function lighthouse(x,y,s) {
    place(x,y,s,()=>{
      const red=night?'#c9493b':coral;
      path('M-65 0L-34 -267H34L65 0Z',p.wall,p.dark,5);
      path('M-56 -63L-47 -135H47L56 -63ZM-41 -188L-34 -263H34L41 -188Z',red);
      path('M-65 0L-34 -262H3L-9 0Z','#142b5059');
      box(-49,-339,98,68,p.dark,3);
      box(-39,-331,78,50,'#fff0a0');
      box(-6,-331,6,50,p.dark);
      path('M-60 -337L0 -384L60 -337Z',p.dark);
      line(0,-360,0,-410,p.dark,6);
      dot(0,-410,6,p.dark);
      box(-64,-271,128,13,p.dark,3);
      for(let i=0;i<9;i++)box(-62+i*15,-293,4,22,p.dark);
      box(-62,-295,124,5,p.dark);
      for(let i=0;i<3;i++)box(3,-224+i*74,14,24,p.dark,6);
      dot(25,-309,15,'#fffbc5');
      if(night)path('M28 -315L930 -410L930 -175L28 -299Z','#fff7a425');
    });
  }
  function wharf(light) {
    sky(844,light===1?184:244,171,light);
    cloud(-104,209,.75); cloud(1584,292,1.12,true);
    cloud(703,317,.58,true); cloud(1048,111,.32);
    distance(385,495);
    water(495,844,1.45);
    bank(1524,543,.72,true);
    lighthouse(256,531,1);
    for(let i=0;i<95;i++) {
      const x=range(-50,413);
      oval(x,536-range(0,79)*(1-x/449),range(15,77),range(9,26),pick([p.dark,p.dark,p.close]),range(-.28,.28));
      box(x,range(548,620),range(21,83),range(1,8),p.dark,4);
    }
    for(let i=0;i<16;i++)tree(range(0,163),490,range(.43,1.18),p.dark);
    boat(839,646,1.1,true);
    for(let i=0;i<4;i++)gull(512+i*57,181+Math.sin(i*3.86)*43,range(.46,1),paper,i*.14-.3);
    path('M0 656L308 641L867 840H0Z',p.dark);
    for(let i=0;i<14;i++)line(0,663+i*16,327+i*39,647+i*14,p.close,5);
    function post(x,y,s) {
      place(x,y,s,()=>{
        box(-46,0,92,178,p.dark);box(-32,0,9,175,p.close);
        oval(0,0,46,16,p.close);oval(0,0,34,11,p.dark);oval(0,0,26,8,p.close);
        for(let i=0;i<4;i++)path('M-44 '+(28+9*i)+'q44 14 90 -4',null,p.wall,7);
      });
    }
    post(290,566,.63);
    path('M290 593Q384 707 542 679',null,p.wall,10);
    post(555,634,.93);
    path('M555 673Q715 802 928 804',null,p.wall,13);
    post(929,746,1.25);
    post(21,611,1);
    oval(198,785,141,130,'#e1462c',-.18,p.dark,7);
    oval(198,785,82,74,p.dark,-.18,p.dark,7);
    for(let i=0;i<4;i++)place(198,785,1,()=>path('M-20 -71L-30 -128Q0 -132 29 -128L19 -71Z',paper),i*tau/4+.37);
    oval(198,785,153,142,null,-.18,p.wall,7);
  }
  function mug(x,y,s,col) {
    place(x,y,s,()=>{
      oval(5,70,133,40,'#341d314f');
      oval(-2,56,123,39,p.wall,0,p.dark,3);
      oval(5,55,96,23,p.close);
      oval(73,-28,48,41,null,-.4,p.dark,25);
      oval(73,-28,48,41,null,-.4,col,17);
      path('M-82 -90L-64 34Q-57 83 48 56Q70 51 71 30L81 -90Z',col,p.dark,4);
      path('M-80 -86L-62 37Q-48 61 -26 58L-48 -81Z','#16274035');
      oval(0,-90,81,27,paper,0,p.dark,5);
      oval(0,-84,73,18,'#763c28');
      oval(-13,-78,46,9,'#984725');
      line(-32,-82,-110,-204,p.dark,11);
      line(-32,-82,-110,-204,p.wall,5);
      line(-110,-199,-96,-177,p.wall,10);
      mark(5,-16,.71,paper);
      path('M8 -134Q-14 -158 4 -180T15 -229M34 -171Q50 -191 37 -213',null,'#fff5cd9e',7);
    });
  }
  function orange(x,y,s) {
    place(x,y,s,()=>{
      oval(-11,67,104,27,'#46232f38');
      dot(0,0,78,'#d94c1e',p.dark,3);
      oval(-10,-13,64,61,'#ff912a');
      oval(-28,-37,25,9,'#ffd663',-.5);
      path('M4 -69Q-54 -77 -79 -125Q-8 -130 4 -69Z',p.leaf,p.dark,4);
      line(3,-69,14,-93,p.dark,8);
      for(let i=0;i<21;i++)dot(range(-30,56),range(-12,39),2,'#96342366');
    });
  }
  function cake(x,y) {
    place(x,y,1,()=>{
      const blue='#185576',edge='#0f374b';
      oval(40,56,435,131,'#4e223547',-.03);
      oval(0,28,420,129,blue,0,edge,5);
      oval(0,18,420,132,'#76b2b1',0,edge,4);
      oval(0,14,393,116,blue,0,paper,5);
      for(let i=0;i<37;i++){
        const a=i/37*tau;
        oval(371*Math.cos(a),12+Math.sin(a)*106,12,4,p.wall,a*.053);
      }
      path('M-320 -111V-15C-306 122 281 126 316 -4V-117Z','#8a3624',edge,5);
      path('M-298 -75V-5C-283 97 282 92 299 -15V-86Z','#df7631');
      for(let i=0;i<198;i++) {
        const a=range(0,Math.PI),z=Math.sin(a);
        dot(Math.cos(a)*297,range(-66,-30)+z*89,range(1.2,5.2),pick(['#b04b20','#ffae45','#f4ac52']));
      }
      oval(0,-118,315,108,'#6d2d24',0,edge,5);
      oval(-8,-119,295,99,'#be4d21');
      oval(2,-120,279,90,'#e1722b');
      for(let i=0;i<15;i++){
        const a=i/15*tau, x=Math.cos(a)*197,y=Math.sin(a)*60-119;
        place(x,y,1,()=>{
          path('M-66 6Q-8 -52 63 0Q35 38 -66 6Z','#ffba43','#a6331b',4);
          path('M-58 6Q3 -15 53 1Q33 41 -58 6Z','#f46822');
          path('M-35 -7Q-9 -21 27 -8',null,'#fff087',5);
        },Math.sin(a)*.58);
      }
      for(let i=0;i<78;i++) {
        const a=range(0,tau),r=range(0,295);
        dot(Math.cos(a)*r,-119+Math.sin(a)*r*.31,range(1,4),paper);
      }
      for(let i=0;i<3;i++)oval((i-1)*38,-129-(i%2)*18,43,16,p.leaf,i*.68-.94);
      dot(2,-126,14,'#dc3020');
      for(let i=0;i<67;i++)box(range(-325,348),range(131,157),range(2,7),range(2,6),'#8f4328',2);
    });
  }
  function kitchen(light,restored) {
    sky(1008,light===1?136:224,127,light);
    cloud(581,171,.72,true);cloud(1219,103,.5);
    distance(284,402);
    water(395,1008);
    tower(500,371,1.17);
    bank(-32,425,.76);bank(1542,421,.67,true);
    boat(854,422,.2);
    box(345,0,28,472,p.dark);
    box(373,0,10,472,p.wall);
    box(1184,0,28,472,p.dark);
    box(1175,0,9,472,p.wall);
    if(restored)cat(737,358,1.56);
    box(0,440,1500,47,p.wall);
    box(0,448,1500,15,p.dark);
    if(restored) {
      for(const x of [608,854]) {
        oval(x,435,35,27,'#ffb251',0,navy,4);
        for(const offset of [-9,9])line(x+offset,446,x+offset,458,navy,3);
      }
    }
    for(let j=0;j<2;j++) {
      g.save();
      if(j){g.translate(1500,0);g.scale(-1,1)}
      path('M0 0H319Q273 214 159 288Q236 391 216 490H0Z',p.roof,p.dark,5);
      for(let i=0;i<4;i++) {
        const x=52+i*69, a=67+i*25;
        path('M'+x+' 0Q'+(x-12)+' 183 '+a+' 279L'+(a+36)+' 490',null,p.wall,19);
      }
      box(36,269,147,30,p.light,14,p.dark,4);
      g.restore();
    }
    for(let i=0;i<8;i++)branch(145,418,range(.68,1.2),range(-1,.98),p.dark,p.leaf);
    path('M19 362H264L230 524H56Z',p.roof,p.dark,5);
    box(9,351,268,41,'#ffc177',8,p.dark,5);
    box(0,476,1500,364,night?'#b8a4a2':'#ffefd0');
    for(let x=-5;x<19;x++) {
      const a=725+x*83, b=725+x*115;
      path('M'+a+' 476h41L'+(b+55)+' 840h-55Z',night?'#71648788':'#d9413161');
    }
    for(let i=0;i<6;i++)box(0,493+i*44+i*i*4.6,1500,21+i*4.6,night?'#4c476678':'#d941315c');
    orange(1301,444,.86);
    orange(1378,487,.72);
    mug(1074,474,.88,p.roof);
    mug(257,565,1.18,'#26728b');
    cake(717,661);
    orange(1170,670,.83);
    if(night) box(0,0,1500,840,'#17245526');
    path('M392 805L607 502L1041 476L777 840H384Z','#ffe69726');
  }
  function bird(x,y,s) {
    place(x,y,s,()=>{
      const outline='#152d42', plumage='#fff2c7';
      path('M-38 15L-62 115L-22 201L-76 206M5 19L-18 126L18 210L-46 215',null,'#d45c31',9);
      path('M-20 84C-155 51 -88 -74 -107 -125Q-110 -140 -146 -140L-172 -166Q-119 -232 -55 -170Q-20 -133 -39 -57Q-12 -86 47 -73Q129 -37 197 79Q110 69 57 77Q19 89 -20 84Z',plumage,outline,5);
      path('M-174 -161Q-139 -217 -76 -203Q-23 -190 4 -110Q-22 -141 -50 -144Q-72 -152 -78 -161Q-107 -185 -174 -161Z',outline);
      path('M-163 -166L-316 -147L-152 -139Z','#ed8434',outline,4);
      path('M-153 -85Q-60 -46 -64 -139L-80 -163L-99 -154Q-70 -82 -153 -85Z','#fff2c752');
      dot(-128,-156,11,'#ffac29',outline,4);
      dot(-130,-157,5,outline);
      path('M-59 -43Q-25 -92 40 -66Q99 -46 198 88Q149 79 113 68Q60 90 -21 37Q-65 10 -59 -43Z','#446884',outline,6);
      path('M-58 -42Q6 -132 103 -36Q76 -48 60 -34Q26 -53 11 -22Q-20 -53 -58 -42Z',outline);
      for(let i=0;i<4;i++)path('M'+(-20+i*25)+' '+(6-i*7)+'q33 42 97 49',null,'#8da6b6',4);
      path('M-89 -183Q75 -241 151 -121M-74 -176Q49 -213 129 -124',null,plumage,5);
    });
  }
  function bloom(x,y,s,color) {
    place(x,y,s,()=>{
      path('M-23 -11L2 50L26 -11Z',p.leaf,p.dark,2);
      for(let j=0;j<4;j++) {
        const h=35-11*j;
        for(let i=0;i<11;i++) {
          const a=i*tau/11;
          oval(h*Math.cos(a),h*Math.sin(a)-12,18,15,j%2===0?color:'#f67e59',a);
        }
      }
      dot(0,-13,7,'#b63034');
    });
  }
  function garden(light) {
    sky(436,light===1?175:244,162,light);
    cloud(71,252,.54);
    cloud(872,155,.84);
    cloud(1369,327,.66,true);
    distance(410,630);
    tower(569,556,1.03);
    tower(672,547,.67);
    for(let i=0;i<31;i++)house(i*51,633,range(51,105),range(42,183),pick([p.close,p.mid,p.wall]));
    for(let i=0;i<11;i++)tree(53+i*151,686,range(.6,1.41),p.dark);
    // The little glasshouse on the far roof.
    for(let i=0;i<7;i++) {
      const z=1195+i*104;
      path('M'+z+' 542V244l159 -128 160 128V542Z','#a0e0cb40',p.dark,9);
      box(z+154,120,8,426,p.dark);
    }
    box(1189,238,371,12,p.dark);box(1191,372,371,11,p.dark);
    for(let i=0;i<13;i++)branch(1156+i*35,621,range(.62,1.05),range(-.78,.74),p.dark,p.leaf);
    for(let i=0;i<11;i++) {
      const x=i*157;
      box(x,591,16,254,p.dark);
      dot(x+8,572,26,p.dark);
    }
    box(0,598,1500,23,p.dark);
    box(0,592,1500,6,p.wall);
    box(0,744,1500,15,p.dark);
    bird(933,337,1.18);
    for(let i=0;i<18;i++)branch(range(-15,752),range(805,918),range(.79,1.37),range(-1.12,.97),p.dark,p.leaf);
    for(let i=0;i<26;i++) {
      const x=range(-10,778),y=range(325+x*.39,828),s=range(.54,1.65);
      line(x,y,x+42,864,p.dark,5);
      bloom(x,y,s,pick(['#eb4135','#ffb04b','#b43032']));
    }
    for(let i=0;i<7;i++)branch(range(1267,1520),range(859,961),range(.57,1.08),range(-.67,.76),p.dark,p.leaf);
    gull(320,135,1,p.dark,-.16);gull(402,163,.63,p.dark,.12);gull(337,214,.54,p.dark,-.12);
  }
  function flyingHeron() {
    place(669,326,1.06,()=>{
      const shade='#355568',ink='#143446',wing='#fff0c8';
      // Trailing legs and the far wing show behind the tucked neck.
      path('M7 8L174 24M35 9L162 34M158 22L172 17M144 32L160 40',null,ink,4);
      path('M-16 -5Q-16 -80 -91 -131Q-61 -127 -46 -114L-61 -140Q-22 -118 -17 -103L-29 -128Q12 -96 19 -73L29 -85Q56 -52 48 -2Z',shade,ink,4);
      path('M-88 -10Q-79 -39 -57 -15Q-45 0 -29 -4Q7 -19 46 -8L92 15Q29 33 -12 14Q-41 26 -68 0L-86 -1Z',wing,ink,4);
      path('M-82 -14L-141 -4L-80 -3Z','#ff9e2f',ink,3);
      path('M-88 -14Q-66 -40 -37 -18Q-63 -25 -88 -14Z',ink);
      dot(-75,-12,3,ink);
      path('M-23 0Q-16 -34 39 -71Q108 -94 139 -147Q145 -125 129 -100L147 -109Q143 -90 121 -75L138 -76Q131 -62 99 -51L116 -50Q87 -22 48 -14Q37 21 -23 0Z',wing,ink,4);
      path('M39 -71Q108 -94 139 -147Q142 -126 129 -100L147 -109Q143 -90 121 -75L138 -76Q131 -62 99 -51L116 -50Q87 -22 48 -14L20 -12L52 -32L27 -29L58 -52L31 -45Z',shade);
      path('M56 -62L109 -98M57 -47L118 -77M58 -32L104 -50',null,ink,3);
    },-.09);
  }
  function blueJug() {
    place(1179,703,1,()=>{
      const blue='#225682',ink='#12334c';
      oval(-9,113,178,22,'#1a27363d');
      const bouquet=[[-65,-296,1,'#ffb79b'],[49,-347,1.14,'#dc4353'],[-82,-223,1.15,'#ed573f'],[87,-246,1,'#fff0c7'],[8,-265,1.05,'#ee503e']];
      for(const [x,y,s,color] of bouquet) {
        line(x,y,0,-94,p.leaf,7);
        oval(x*.6+19,y+73,41,9,p.leaf,-.75);
        oval(x*.6-23,y+99,41,9,p.leaf,.68);
        bloom(x,y,s,color);
      }
      path('M55 -68C206 -103 156 72 68 65',null,ink,34);
      path('M55 -68C206 -103 156 72 68 65',null,blue,23);
      path('M-112 -119H70L64 -72C108 -27 111 79 65 108Q0 128 -68 108C-112 69 -107 -39 -64 -72L-72 -91Z',blue,ink,5);
      path('M-60 -66C-105 2 -83 73 -64 82Q-77 -5 -36 -69Z','#74c1c6');
      path('M-65 -84Q-11 -70 60 -86',null,paper,8);
      mark(9,20,1.05,paper);
    });
  }
  function scene(key,light,restored=false) {
    setup(light,key);
    g.save();
    g.beginPath();g.rect(0,0,1500,840);g.clip();
    [basin,wharf,kitchen,garden][key](light,restored);
    if(restored) {
      if(key===0)flyingHeron();
      if(key===1) {
        pip(555,552,.89,-.17);
        sparkle(575,473,18,'#fff397');
        sparkle(280,223,27,'#fff397');
      }
      if(key===3)blueJug();
    }
    g.restore();
  }

  // The same little vinyl helper appears in the studio and on a postage stamp.
  function pip(x,y,s,tilt=0) {
    place(x,y,s,()=>{
      const c='#fff5d5', shade='#c8c9bc', outline='#203544', orange='#ff712e';
      oval(0,87,77,11,'#10213236');
      for(const side of [-1,1]) {
        oval(side*22,69,18,25,c,-side*.36,outline,4);
        oval(side*25,81,14,9,shade,-side*.06);
        oval(side*54,39,14,23,c,-side*.47,outline,4);
      }
      box(-43,8,86,60,shade,27,outline,4);
      box(-40,11,80,48,c,25);
      box(-8,45,16,8,orange,4);
      place(0,0,1,()=>{
        line(6,-51,20,-90,outline,8);
        line(6,-50,20,-90,c,3);
        dot(20,-90,12,orange,outline,4);dot(16,-94,4,paper);
        for(const side of [-1,1])oval(side*72,-2,13,22,orange,0,outline,4);
        path('M-72 0Q-71 -57 0 -57Q71 -57 72 0Q73 35 0 35Q-73 35 -72 0Z',shade,outline,4);
        path('M-69 -8Q-66 -55 0 -55Q66 -55 69 -8Q70 27 0 27Q-70 27 -69 -8Z',c);
        path('M-56 -2Q-55 -41 0 -41Q55 -41 56 -2Q57 22 0 22Q-57 22 -56 -2Z','#10283c',outline,3);
        path('M-41 -22Q-26 -34 3 -34',null,'#527586',4);
        for(const side of [-1,1])box(side*24-6,-20,12,24,'#95fffa',6);
        path('M-7 1Q0 10 7 1',null,'#95fffa',3.3);
      },tilt);
    });
  }
  function cat(x,y,s) {
    place(x,y,s,()=>{
      path('M-67 -15L-60 -81L-21 -48Q0 -55 26 -49L65 -81L68 -12Q96 51 0 61Q-95 50 -67 -15Z','#ffbd5b',navy,5);
      path('M-55 -29L-53 -65L-33 -42ZM54 -28L55 -64L35 -41Z','#e06044');
      path('M-19 -48L-13 -21L-4 -46L3 -21L13 -47Z','#cf562c');
      for(const k of [-1,1]) {
        path('M'+(k*34-10)+' 3q10 -16 21 0',null,navy,5);
        for(let j=0;j<3;j++)line(k*38,18+j*6,k*89,9+j*14,navy,3);
      }
      oval(0,26,32,26,paper);
      path('M-10 14L0 23L10 14Z',navy);
      path('M-14 29Q-6 39 0 24Q7 39 15 29',null,navy,4);
    });
  }
  function postage(key) {
    const bg=['#e76431','#287f85','#cd5360','#1d645a'][key];
    // Clip the dots out of the paper, never out of the art beneath it.
    g.save();
    g.beginPath();
    g.rect(-109,-129,218,258);
    for(let i=-5;i<=5;i++) {
      for(const y of [-129,129]) {g.moveTo(i*20+5,y);g.arc(i*20,y,5.6,0,tau)}
    }
    for(let i=-6;i<=6;i++) {
      for(const x of [-109,109]) {g.moveTo(x+5.6,i*20);g.arc(x,i*20,5.6,0,tau)}
    }
    g.clip('evenodd');
    box(-109,-129,218,258,paper);
    box(-96,-116,192,232,bg);
    box(-89,-109,178,218,null,0,paper,2.4);
    dot(0,-7,68,'#ffda80');
    for(let i=0;i<18;i++) {
      const angle=i*tau/18;
      line(Math.cos(angle)*73,Math.sin(angle)*73-7,Math.cos(angle)*80,Math.sin(angle)*80-7,paper,2);
    }
    if(key===0)pip(0,-1,.81,-.13);
    if(key===1)bird(9,-9,.365);
    if(key===2)cat(0,2,.98);
    if(key===3) {
      line(0,73,-15,-24,navy,6);
      oval(18,34,42,12,navy,-.72);oval(-32,30,31,11,navy,.6);
      bloom(-10,-19,1.11,'#d72e2b');
    }
    word('4 C',-77,-89,20,paper);
    word('08',74,-89,20,paper,'bold','Arial','right');
    word(['P I P','H E R O N','C A T','B L O O M'][key],0,92,19,paper,'bold','Arial','center');
    g.restore();
  }
  function cancel(x,y,date,left) {
    place(x,y,1,()=>{
      const c='#1d4252';
      fade(.87,()=>{
        dot(0,0,96,'#fff4d8ac',c,5);dot(0,0,88,null,c,2);
        for(let i=0;i<5;i++) {
          g.save();
          if(!left)g.scale(-1,1);
          place(0,-27+i*14,1,()=>path('M-100 0 Q-123 -9 -143 0T-189 0T-235 0',null,c,4));
          g.restore();
        }
        const label='MERROW BASIN';
        [...label].forEach((ch,i)=>place(0,0,1,()=>word(ch,0,-66,21,c,'bold','Arial','center'),(i-5.5)*.212));
        box(-83,-24,166,45,'#fff5d5d9',5);
        line(-80,-24,80,-24,c,3);line(-81,22,81,22,c,3);
        word(date,0,1,22,c,'bold','"Courier New", monospace','center',152);
        word('4 C',0,53,28,c,'bold','Georgia, serif','center');
        dot(-40,51,4,c);dot(40,51,4,c);
      });
    },-.115);
  }
  function stock(w,h) {
    if(!texture){
      const size=297;
      texture=document.createElement('canvas');
      texture.width=texture.height=size;
      const ctx=texture.getContext('2d');
      const dots=ctx.createImageData(size,size);
      seed=1907;
      for(let i=0;i<dots.data.length;i+=4) {
        const v=122+(random()+random()-1)*119;
        dots.data[i]=v+6;dots.data[i+1]=v;dots.data[i+2]=v-5;
        dots.data[i+3]=255;
      }
      ctx.putImageData(dots,0,0);
      for(let i=0;i<1000;i++) {
        ctx.fillStyle=random()>.3?'#fff5dc70':'#30313860';
        ctx.fillRect(range(0,size),range(0,size),range(.5,2.3),range(.5,2.1));
      }
    }
    g.save();
    g.globalCompositeOperation='overlay';
    g.globalAlpha=.34;
    g.fillStyle=g.createPattern(texture,'repeat');
    g.fillRect(0,0,w,h);
    g.globalAlpha=.085;
    g.globalCompositeOperation='source-over';
    g.fillRect(0,0,w,h);
    g.restore();
  }
  const names=['Merrow Basin','North Pier','Kitchen, 4C','Roof Garden'];
  const standard=[1380,798];
  // Keep just the current landscape. Dragging a stamp or typing a line only
  // needs to reprint the lettering, ink marks and grain.
  let plate,plateKey;
  function sheet(canvas,{scene:key,light,stamp,date,caption,position=standard,restored=false}) {
    const design=[key,light,restored].join('/');
    if(plateKey!==design) {
      if(!plate) {
        plate=document.createElement('canvas');
        plate.width=1536;plate.height=828;
      }
      use(plate,1500,840);
      scene(key,light,restored);
      plateKey=design;
    }
    use(canvas,1600,1000);
    box(0,0,1600,1000,paper);
    g.drawImage(plate,32,32);
    box(32,32,1536,828,null,0,'#1c313738',2);
    mark(82,920,1.35,coral);
    word(names[key].toUpperCase(),147,931,45,navy,'900','"Helvetica Neue", Arial, sans-serif','left',365);
    line(541,898,541,961,'#bc7859',2);
    word(caption,577,932,42,navy,'italic','"Bradley Hand", "Segoe Print", Georgia, serif','left',position[1]>695?position[0]-840:950);
    const [x,y]=position;
    const left=x>800;
    place(x+5,y+7,1,()=>box(-107,-125,214,254,'#172e443a'),.085);
    place(x,y,1,()=>postage(stamp),.085);
    cancel(x+(left?-131:131),y+53,date,left);
    stock(1600,1000);
  }
  function swatch(canvas,kind,key) {
    setup(1,1);
    if(kind==='scene'){
      use(canvas,1500,840);
      scene(key,[2,3,1,0][key]);
    } else if(kind==='light'){
      use(canvas,210,122);
      setup(key,1);
      box(0,0,210,122,linear(0,120,p.sky));
      const x=[57,110,140,126][key],y=[74,48,74,46][key];
      dot(x,y,27,p.sun);
      if(night){
        dot(x-10,y-9,24,'#233e6b');sparkle(40,29,5,paper);sparkle(73,51,6,paper);sparkle(175,25,5,paper);
      }else {
        box(20,65,58,5,p.cloud,3);box(133,52,64,5,p.cloud,3);
      }
      path('M0 92L34 73L103 101L157 72L210 86V122H0Z',p.mid);
      path('M0 91Q45 74 105 107L176 87L210 91V122H0Z',p.dark);
    } else if(kind==='stamp'){
      use(canvas,228,268);place(114,134,1,()=>postage(key));
    } else {
      use(canvas,218,223);pip(109,119,1.06,-.13);
    }
  }
  return {sheet,swatch,standard};
})();
