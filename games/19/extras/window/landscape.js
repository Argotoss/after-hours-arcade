/* Each courtyard has its own horizon and masonry. The opening is the same
   affine map in all three views, so a miniature can become the next view. */
const Gallery = (() => {
  const aperture = { x: 580, y: 274, w: 440, h: 247.5, k: .275 };
  const rect = { x: -340, y: -420, w: 2280, h: 1740 };
  const TAU = Math.PI * 2;
  const palettes = [
    { sky: ['#107f91','#42b3bd','#a9dcd4','#f2e7c7'], sea: ['#5bbab7','#148f98','#0d636f','#164758'], far: '#92bfbc', near: '#619da2', shore: '#ecdebb', stone: ['#fff0c8','#f3d9ac','#c3956e','#875946','#543c34'], shadow: '#463932' },
    { sky: ['#125d78','#2694a5','#7fd0cb','#f6e2bb'], sea: ['#8ed0c3','#2ea7ae','#177986','#123d4c'], far: '#97b9ad', near: '#719a95', shore: '#f0d7b4', stone: ['#ffe6c1','#eab799','#ac6b55','#733a34','#472c2e'], shadow: '#482f33' },
    { sky: ['#1e5369','#327e91','#7cb8b5','#ffe4bc'], sea: ['#6fb9b5','#217e8b','#1d6371','#203848'], far: '#a59489', near: '#828b88', shore: '#d89775', stone: ['#fff0c8','#efc49a','#b37e63','#885449','#4e3535'], shadow: '#423335' }
  ];
  let c, seed = 98377, p;
  const surfaces = new Map();
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function sheet(w,h) {
    const o = document.createElement('canvas');
    o.width = w; o.height = h;
    return o;
  }
  function path(points, close = true) {
    c.beginPath(); c.moveTo(points[0],points[1]);
    for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    if (close) c.closePath();
  }
  function poly(color,...points) { path(points); c.fillStyle=color; c.fill() }
  function line(color,w,...points) { path(points,false); c.strokeStyle=color; c.lineWidth=w; c.stroke() }
  function box(color,x,y,w,h) { c.fillStyle=color; c.fillRect(x,y,w,h) }
  function oval(color,x,y,rx,ry = rx) { c.beginPath(); c.ellipse(x,y,rx,ry,0,0,TAU); c.fillStyle=color; c.fill() }
  function grad(x1,y1,x2,y2,...colors) {
    const g = c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
    return g;
  }
  function arch(x,y,w,h) {
    const r=w/2;
    c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-h+r);
    c.arc(x+r,y-h+r,r,Math.PI,TAU);
    c.lineTo(x+w,y); c.closePath();
  }
  function filledArch(color,...args) { arch(...args); c.fillStyle=color; c.fill() }
  function masked(points,fn) {
    c.save(); path(points); c.clip(); fn(); c.restore();
  }
  function texture() {
    const o=sheet(286,263), a=o.getContext('2d'), data=a.createImageData(o.width,o.height);
    for(let i=0;i<data.data.length;i+=4) {
      const col=random()<.46 ? 12 : 255;
      data.data[i]=col; data.data[i+1]=col; data.data[i+2]=col;
      data.data[i+3]=Math.floor((random()+random())*10.5);
    }
    a.putImageData(data,0,0);
    return o;
  }
  const noise=texture();
  function patina(x,y,w,h,intensity=1) {
    c.save(); c.globalAlpha *= intensity;
    c.fillStyle=c.createPattern(noise,'repeat'); c.fillRect(x,y,w,h); c.restore();
  }
  function joints(x,y,w,h,dx=110,dy=76,alpha=.16) {
    c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
    for(let j=0; j*dy<h+1; j++) {
      const yy=y+j*dy;
      line('rgba(87,58,43,'+alpha+')',1,x,yy,x+w,yy);
      line('rgba(255,255,234,'+alpha+')',1,x,yy+1,x+w,yy+1);
      for(let i=0;i*dx<w+1;i++) {
        const xx=x+i*dx;
        line('rgba(87,58,43,'+alpha+')',.8,xx,yy,xx,yy+dy);
        for(const q of [12,dx-12]) {
          if (dx<45) break;
          oval('rgba(255,255,234,'+(alpha+.1)+')',xx+q,yy+12.7,1.3);
          oval('rgba(68,42,30,'+(alpha+.11)+')',xx+q,yy+12,1.25);
        }
      }
    }
    c.restore();
  }
  function sky(id) {
    box(grad(0,-230,0,480,...p.sky),-500,-500,2600,1040);
    const sx=[534,1085,485][id], sy=[146,165,167][id];
    const glow=c.createRadialGradient(sx,sy,5,sx,sy,330);
    glow.addColorStop(0,'#fffae932'); glow.addColorStop(1,'#fffae900');
    box(glow,sx-330,sy-330,660,660);
    for(let j=0;j<12;j++) {
      const x=random()*2000-180,y=112+random()*287,w=55+random()*238;
      poly('#fff7d628',x,y,x+w*.35,y-2,x+w,y+2,x+w*.58,y+3,x+w*.22,y+1);
    }
    // High wisps are mainly visible through the taller, portrait opening.
    for(const [x,y,w] of [[278,-103,472],[505,-87,234],[994,-171,475],[968,2,178],[1125,-2,255]]) {
      poly('#fffbdf3b',x,y,x+w*.26,y-3,x+w*.6,y-2,x+w,y+1,x+w*.32,y+2);
      poly('#fffbdf2e',x+w*.21,y-6,x+w*.52,y-10,x+w*.85,y-4);
    }
    if(id===0) {
      oval('#fff4d5',sx,sy,39);
      oval('#fdedcc',sx,sy,35);
    } else if(id===2) {
      oval('#f5dfb9',1025,178,66);
    }
    for(let r=0;r<3;r++) {
      const slope=[p.far,p.near,p.shore][r], pts=[-400,501];
      let z=0;
      for(let x=-400;x<=2110;x+=7) {
        z=z*.86+random()*5-2.5;
        let y=432+r*23-(Math.sin(x*.010+id*4+r*2)*22+Math.cos(x*.0234+id)*12+Math.sin(x*.061)*3)*(1-r*.3)+z;
        if(r===0) y-=34;
        if(r===2) y=479+Math.sin(x*.014)*3+z*.5;
        pts.push(x,y);
      }
      pts.push(2110,501);
      poly(slope,...pts);
    }
    box(grad(0,480,0,540,'#96c9be',p.sea[0]),-400,480,2500,70);
    for(let i=0;i<130;i++) {
      box('#fff9dc64',random()*1600,481+random()*49,2+random()*31,.7);
    }
    const bx=[750,430,700][id], by=[172,149,126][id];
    for(let i=0;i<7;i++) {
      const x=bx+i*27+random()*12,y=by-Math.sin(i*.62)*31+random()*18, w=4+random()*6;
      c.beginPath(); c.moveTo(x-w,y-1); c.quadraticCurveTo(x-w*.46,y-2,x,y+3);
      c.quadraticCurveTo(x+w*.5,y-3,x+w,y-2);
      c.strokeStyle='#285b60'; c.lineWidth=1.4; c.stroke();
    }
  }
  function cypress(x,y,h,lean=1) {
    const w=h*.079;
    box('#513a2b',x-w*.1,y-h*.28,w*.19,h*.28);
    const edge=[];
    for(const dir of [-1,1]) {
      for(let j=0;j<=110;j++) {
        const t=dir===1 ? 1-j/110 : j/110;
        const s=(Math.sin(Math.PI*t)**.52)*(.5+t*.9)*(.78+random()*.23+.065*Math.sin(t*53));
        edge.push(x+dir*w*s+(1-t)*lean,y-h+h*t*.92);
      }
    }
    poly(grad(x-w,0,x+w,0,'#47674a','#183f38','#0c302f','#0f3733'),...edge);
    masked(edge,()=>{
      for(let i=0;i<h*4;i++) {
        const xx=x-w+2*w*random(),yy=y-h+random()*h;
        oval(xx<x ? '#b9b86131' : '#032d3038',xx,yy,random()*2.9,random()*5.4);
      }
    });
  }
  // The colonnade recedes toward the water. Its arches share a falling cornice.
  function arcade(mirror=false, far=394, low=536, tone=0) {
    c.save();
    if(mirror) { c.translate(1600,0); c.scale(-1,1) }
    const roof=x=>108+x*.414+tone;
    const floor=x=>low+(far-x)*.092;
    const shell=[-400,roof(-400),far,roof(far),far,floor(far),-400,floor(-400)];
    poly(grad(0,100,320,530,'#c27b56','#d29570','#b57559'),...shell);
    masked(shell,()=>{
      for(let i=0;i<7;i++) {
        const x=-100+i*91;
        line('#84523a4a',1,x,0,x,600);
      }
      for(let j=0;j<7;j++) {
        const h=j*.15;
        line('#77463439',1,-180,roof(-180)*(1-h)+floor(-180)*h,far,roof(far)*(1-h)+floor(far)*h);
      }
      poly('#6f433d3d',-400,roof(-400),far,roof(far),far,roof(far)+13,-400,roof(-400)+38);
    });
    let edge=far-18;
    for(const w of [69,94,134,198,274]) {
      const x=edge-w,h=floor(edge)-roof(edge)-38;
      c.save();
      c.transform(1,-.092,0,1,x,floor(x));
      filledArch(grad(0,-h,0,0,'#492d2d','#583732','#936045'),0,0,w,h);
      arch(0,0,w,h); c.clip();
      filledArch(grad(0,-h,w,h*.23,'#193f43','#36615d','#ddb383'),w*.24,0,w,h*.90);
      box('#e0b07e',w*.82,-h*.35,w*.2,h*.38);
      poly('#f5d399',0,0,w,-h*.18,w,0);
      poly('#83513d',0,-h*.10,w*.34,-h*.13,w*.11,0,0,0);
      line('#ffddaf70',1.8,w*.24,-h*.56,w*.24,-h*.11);
      c.restore();
      edge=x-w*.37;
    }
    poly(grad(far,0,far+43,0,'#ffdfaa','#f1c896'),far,roof(far),far+47,roof(far)-21,far+47,floor(far)-8,far,floor(far));
    line('#ffeabc',2,-350,roof(-350),far,roof(far),far+47,roof(far)-21);
    poly('#825042',-400,floor(-400)+30,far+76,floor(far)+14,far+76,floor(far)+44,-400,floor(-400)+96);
    poly('#fae3b2',-400,floor(-400),far,floor(far),far+76,floor(far)+13,-400,floor(-400)+61);
    poly('#bd8562',-400,floor(-400)+61,far+76,floor(far)+13,far+76,floor(far)+27,-400,floor(-400)+120);
    c.restore();
  }
  function terrace(x1,x2,y,h,dx=56) {
    poly(p.stone[0],x1+dx,y-h,x2-dx,y-h,x2,y,x1,y);
    box(grad(0,y,0,y+23,p.stone[2],p.stone[3]),x1,y,x2-x1,23);
    line('#fff0cb',1,x1,y,x2,y);
    for(let x=x1+83;x<x2;x+=83) line('#66433152',1,x,y,x,y+23);
  }
  function stairs(x,y,topW,bottomW,h,count,light=true) {
    for(let i=0;i<count;i++) {
      const t=i/count, u=(i+1)/count;
      const base=y+h*t, w=topW+(bottomW-topW)*t;
      const bottom=topW+(bottomW-topW)*u, lip=base+h/count*.29;
      poly(light ? '#ffebbe' : '#dfa97d',x-w/2,base,x+w/2,base,x+bottom/2,lip,x-bottom/2,lip);
      box(light ? grad(x-bottom/2,0,x+bottom/2,0,'#b67e5c','#d7a275','#dfae82') : '#9a5c46', x-bottom/2,lip,bottom,h/count*.71+.55);
      line('#fff1cd',.9,x-bottom/2,lip,x+bottom/2,lip);
      line('#6e483650',.8,x-bottom/2,y+h*u,x+bottom/2,y+h*u);
    }
  }
  function redDoor(x,y,w=118,h=214) {
    const l=x-w/2;
    filledArch(grad(l,0,l+w,0,'#ae291c','#db462a','#cb351e'),l,y,w,h);
    arch(l,y,w,h); c.save(); c.clip();
    for(let i=1;i<12;i++) {
      const xx=l+i*w/12;
      line('#6f1f194d',.9,xx,y-h,xx,y);
      line('#ffab634a',.6,xx+1,y-h,xx+1,y);
    }
    poly('#79171454',l,y-h,l+w,y-h,l+w,y-h*.7,l,y-h*.49);
    line('#721916',2,x,y-h,x,y);
    line('#f67545',1.1,x+1,y-h,x+1,y);
    box('#67211c',x+8,y-98,5,24);
    oval('#e2aa52',x+11,y-85,3.8);
    oval('#ffdf8a',x+10,y-86,1.8);
    c.restore();
  }
  function doorRecess(x,y,w,h,reveal) {
    filledArch('#ffedc8',x-w/2-13,y,w+26,h+15);
    filledArch('#8b4935',x-w/2-11,y,w+23,h+12);
    filledArch(reveal ? grad(0,y-h,0,y,'#2e8fa0','#efd2a7') : '#492524',x-w/2,y,w,h);
    if(reveal) {
      arch(x-w/2,y,w,h); c.save(); c.clip();
      box('#3c9394',x-w/2,y-h*.26,w,h*.26);
      poly('#d0916f',x-w*.5,y-h*.68,x-w*.20,y-h*.56,x-w*.20,y,x-w*.5,y);
      poly('#ffedb9',x-w*.5,y,x-w*.16,y-h*.16,x+w*.5,y-h*.16,x+w*.5,y);
      c.restore();
    }
  }
  function courtyard() {
    arcade();
    // Cylindrical stair tower and the thin, sun-facing gallery wall.
    box(grad(1387,0,1570,0,'#e7cc9d','#d5a77e','#975946'),1387,92,183,400);
    oval('#ffe6b5',1478.5,92,91.5,12);
    box('#654335',1440,146,11,100);
    box('#f6d69d',1448,146,3,100);
    const face=[1130,241,1472,152,1472,477,1130,477];
    poly(grad(1150,177,1426,504,'#fff0c8','#f4d8a7','#eaba87'),...face);
    masked(face,()=>{
      joints(1130,154,345,330,114,82,.12);
      poly('#b0755277',1409,155,1482,130,1482,490,1230,490);
    });
    poly('#b37959',1472,152,1560,186,1560,479,1472,477);
    poly('#b07355',1096,267,1130,241,1130,477,1096,494);
    line('#fff5cc',2,1130,241,1472,152);
    doorRecess(1280,470,118,214,true);
    poly('#eed4a3',1488,375,2060,168,2060,550,1488,550);
    for(let i=0;i<7;i++) {
      const x=1498+i*78;
      box('#966049',x,405-i*25,33,159+i*25);
      box('#644236',x+7,405-i*25,26,159+i*25);
    }
    box(grad(0,480,0,607,'#bc8865','#a36748'),1087,481,427,127);
    terrace(1090,1510,483,13,22);
    terrace(1020,1241,545,33,45);
    terrace(1398,2070,579,54,46);
    poly('#c28e63',1160,480,1206,480,1138,607,1083,607);
    poly('#ffeac4',1120,475,1178,480,1086,607,1055,594);
    poly('#c08260',1381,483,1403,483,1505,606,1475,606);
    poly('#ffe3b4',1381,483,1392,483,1487,605,1475,606);
    stairs(1280,483,205,391,123,12);
    terrace(1030,2020,628,22,66);
    for (const [x,y,h,lean] of [[1084,532,244,4],[1121,532,186,-3],[1506,562,225,-4],[1554,559,314,3]]) {
      oval('#8553394f',x+3,y,10,2.1);
      poly('#875f4338',x-3,y,x+2,y-2,x+51,y+12,x+54,y+18);
      cypress(x,y,h,lean);
    }
  }
  function portico() {
    arcade(true,330,530,43);
    box(grad(0,90,0,555,'#efaa8a','#c7745e'),-420,138,756,380);
    poly('#f1c09b',336,138,422,189,422,512,336,518);
    joints(-130,138,466,380,116,76,.13);
    for(let i=-1;i<3;i++) {
      const x=i*122+14;
      filledArch('#824034',x,518,87,284);
      filledArch('#143c3c',x+13,518,74,268);
      box('#528a83',x+13,450,74,68);
      poly('#d9916e',x+13,464,x+87,382,x+87,518,x+13,518);
    }
    poly('#913e3488',-295,410,336,178,336,518,-295,518);
    terrace(-350,519,535,17,100);
    stairs(222,535,410,630,74,8);
    terrace(332,528,551,18,16);
    cypress(424,548,241,3); cypress(474,545,317,-4); cypress(512,544,179);
    terrace(-450,563,627,18,40);
    terrace(1089,2090,598,48,52);
    cypress(1188,574,210,-6);
    for(const x of [1260,1480,1670]) {
      box(grad(x,0,x+75,0,'#ffe0b9','#d18a6b','#884b40'),x,76-(x-1260)*.32,75,480+(x-1260)*.32);
      oval('#ffe7c0',x+37.5,76-(x-1260)*.32,37.5,7);
      box('#ebae83',x-11,551,97,11);
      box('#9c5646',x-16,562,107,14);
    }
    // A ribbon, caught on the last column.
    poly('#9c261d',1279,149,1322,149,1322,384,1301,361,1279,384);
    poly('#dc472b',1279,149,1305,149,1305,365,1301,361,1279,384);
  }
  function evening() {
    box(grad(0,160,0,600,'#b27052','#9d543f'),-360,254,707,307);
    for(let i=0;i<4;i++) {
      box('#523334',i*82,287,43,260);
      box('#ddb17c',i*82,287,4,260);
    }
    box(grad(322,180,552,528,'#ffdbad','#edb992'),321,176,223,362);
    joints(321,176,223,362,111,90);
    poly('#a56249',275,204,321,176,321,538,275,501);
    poly('#fff0bd',275,204,321,176,544,176,500,203);
    poly('#904f3a5e',321,453,486,538,321,538);
    doorRecess(458,533,118,214,false);
    terrace(248,568,545,12,25);
    stairs(449,545,173,324,74,7);
    terrace(-430,621,637,18,48);
    terrace(-420,333,561,20,48);
    cypress(254,554,361,5); cypress(206,554,239,-5);
    const wall=[1156,264,1562,87,1562,559,1156,559];
    poly(grad(1156,265,1540,563,'#ebad8d','#c27c66'),...wall);
    masked(wall,()=>joints(1156,88,443,471,103,79,.14));
    filledArch('#5d3836',1232,560,212,348);
    filledArch(grad(0,221,0,540,'#28667a','#679d9c','#ffdfb4'),1260,560,184,329);
    box('#347779',1260,478,184,82);
    box('#efc593',1562,126,545,440);
    terrace(1060,1974,584,25);
    cypress(1124,568,211,4); cypress(1534,568,390,-2);
    stairs(1391,607,517,649,69,6,false);
  }
  function portal(id) {
    const s=p.stone, a=aperture;
    // Foundation in the water and the cast shadow behind the wall.
    poly('#153d4266',544,565,1069,551,1267,663,757,663);
    box(grad(0,531,0,622,s[2],s[3]),536,544,528,75);
    joints(537,543,527,77,88,40,.16);
    poly(s[0],511,575,557,544,1051,544,1090,575);
    box(s[2],511,575,579,12);
    line('#63413588',2,511,586,1090,586);
    poly(s[2],1058,239,1081,263,1081,544,1058,569);
    line(s[4],1,1058,240,1058,567);
    box(grad(548,239,1044,571,s[0],s[1]),542,239,516,329);
    joints(542,239,516,330,86,82,.12);
    // Recessed brass reveal.
    box(s[3],564,258,472,280);
    poly(s[4],564,258,1036,258,1020,274,580,274);
    poly(s[2],564,258,580,274,580,522,564,538);
    poly('#ffe5a7',564,538,580,522,1020,522,1036,538);
    poly('#ac7240',1020,274,1036,258,1036,538,1020,522);
    box('#4b3829',576,270,448,255);
    c.strokeStyle='#c69142'; c.lineWidth=2; c.strokeRect(577,271,446,253);
    line('#faf0b0',1,577,524,1023,524,1023,271);
    box(grad(0,274,0,522,'#408a93','#ebd2a3'),a.x,a.y,a.w,a.h);
    line('#fff0cb',2,542,239,1058,239);
    line('#71442a99',1,542,567,1058,567);
    // The tiny notches count the view inside the frame.
    for(let i=0;i<id+1;i++) {
      const x=800+(i-id/2)*8;
      line(s[3],1.7,x,547,x,559);
    }
    if(id===0) {
      stairs(800,587,446,596,45,5);
    } else {
      box(s[3],604,587,392,46);
      box('#292f2c',650,587,300,46);
      line('#fde3b6',1,603,587,997,587);
    }
  }
  function reflection() {
    // Reflections are sampled in narrow bands to keep the surface still but broken.
    const flip=sheet(2280,565), rc=flip.getContext('2d');
    rc.translate(0,565); rc.scale(1,-1);
    rc.drawImage(c.canvas,0,rect.y*-1+68,2280,565,0,0,2280,565);
    c.save();
    for(let dy=0;dy<554;) {
      c.globalAlpha=.35*Math.min(1,(554-dy)/125);
      const h=1+Math.floor(random()*(2+dy*.018));
      const d=(random()-.5)*(7+dy*.28)+Math.cos(dy*.35)*3;
      c.drawImage(flip,0,dy,2280,h,rect.x+d,633+dy*.75,2280,h*.75+.6);
      dy+=h;
    }
    c.restore();
    for(let i=0;i<1600;i++) {
      const x=random()*1920-160, y=557+random()**1.45*550;
      if(y<636) continue;
      const w=(random()*52+1)*(y-420)/380;
      line(random()>.48?'#b4ebe33b':'#124e5e36',random()*1.3+.3,x-w*.5,y,x+w*.25,y+random(),x+w*.5,y);
    }
    for(let i=0;i<125;i++) {
      const x=540+random()*505,y=637+random()**2*209;
      if (random()<.54) line('#f8ebbb99',1+random(),x,y,x+random()*22,y);
    }
    line('#183f3b88',4,502,634,1098,634);
  }
  function plinth(x,y,w,h) {
    poly('#79453140',x-w*.5,y+h,x+w*.5,y+h,x+w*.5+151,y+h+53,x-w*.5+121,y+h+53);
    poly('#a36b4c',x+w*.43,y,x+w*.59,y+10,x+w*.59,y+h-8,x+w*.43,y+h);
    box(grad(x-w*.5,y,x+w*.5,y+h,'#f8deb3','#dab087'),x-w*.5,y+7,w*.93,h-7);
    poly('#fff1ca',x-w*.5,y+7,x-w*.33,y-7,x+w*.59,y-7,x+w*.43,y+7);
    line('#95735777',1,x-w*.5,y+16,x+w*.43,y+16);
    line('#fff0c8',1,x-w*.5,y+17,x+w*.43,y+17);
    box('#bd865e',x-w*.5,y+h-9,w*.93,9);
    line('#ffe9bc',1,x-w*.5,y+h-10,x+w*.43,y+h-10);
  }
  function chair(x,y) {
    c.save(); c.translate(x,y);
    poly('#65463755',-30,-2,32,1,152,45,94,44);
    line('#6947386b',5,-29,0,98,51,153,51,140,38);
    line('#75523a55',4,23,0,164,45);
    for(const [x1,y1,x2,y2] of [[-25,-48,-30,-7],[12,-42,14,-4],[29,-43,32,1],[-12,-38,-14,5]]) {
      line('#77261e',4,x1,y1,x2,y2);
      line('#d44329',1.8,x1-1,y1,x2-1,y2);
    }
    line('#80231b',4,-30,-93,-25,-47,12,-42,9,-89);
    poly('#a12e21',-32,-95,11,-92,13,-68,-30,-72);
    poly('#dc4026',-32,-95,8,-92,10,-70,-30,-72);
    poly('#d94124',-27,-50,12,-48,32,-41,-13,-42);
    poly('#862418',-13,-42,32,-41,32,-37,-13,-38);
    poly('#b83020',-13,-42,-27,-50,-27,-46,-13,-38);
    line('#ff9363',1,-27,-50,12,-48,32,-41);
    c.restore();
  }
  function foreground(id) {
    const l=[-520,612,531,612,571,644,-88,1200,-520,1200];
    const r=[1064,629,2080,629,2080,1200,1644,1200];
    poly('#754939',531,612,571,644,571,686,-37,1210,-88,1200);
    poly('#996546',1064,629,1064,665,1574,1200,1644,1200);
    for(const pts of [l,r]) {
      poly(grad(0,590,0,1110,p.stone[0],p.stone[1],'#d2a276'),...pts);
      masked(pts,()=>{
        for(let x=-2600;x<3900;x+=260) {
          line('#72482f55',1,800,467,x,1280);
          line('#ffffe370',1,801,467,x+2,1280);
        }
        for(const y of [643,682,736,812,925,1093]) {
          line('#82543d61',1,-400,y,2110,y);
          line('#fff5cc',1,-400,y+1.3,2110,y+1.3);
        }
        if(id===0) {
          poly('#7043334a',-350,500,35,535,470,800,180,810);
          poly('#7043334a',-200,570,190,554,360,659,239,660);
          poly('#70433347',1299,603,1453,610,1758,716,1657,714);
        } else {
          for(const x of [180,480,1120,1530]) poly('#683d3044',x,585,x+105,585,x+538,828,x+393,828);
        }
      });
    }
    if(id===0) {
      plinth(461,554,115,98);
      chair(1244,742);
    } else if(id===1) {
      plinth(350,534,120,125); plinth(1395,578,99,106);
    } else {
      plinth(1284,540,184,158);
      oval('#874e39',1283,537,49,10);
      oval('#ffce8b',1283,500,42);
      oval('#20494a',1290,492,42);
    }
    // A chain of pale stepping stones leads out of the picture.
    if(id===0) {
      for(let j=0;j<5;j++) {
        const yy=657+34*j+j*j*12, ww=140+j*54;
        terrace(800-ww*.5,800+ww*.5,yy,13+j*9,13+j*7);
      }
    }
    if(id===1) {
      terrace(565,1035,729,27,42);
      terrace(536,1064,776,24,36);
    }
    // At tall aspect ratios the viewer can see the paving at their feet.
    poly('#784b3d',-450,1045,2070,1045,2070,1370,-450,1370);
    box(grad(0,1046,0,1310,p.stone[0],p.stone[1]),-430,1047,2490,300);
    line('#fff0c8',5,-430,1047,2050,1047);
    for(let x=-425;x<2300;x+=245) {
      line('#93634165',1,x,1046,800+(x-800)*1.58,1340);
      line('#ffffdb9f',1,x+1,1046,801+(x-800)*1.58,1340);
    }
    for(const y of [1063,1185]) line('#8058406b',1.8,-400,y,2050,y);
    poly('#6a392a52',-460,1046,280,1046,865,1330,-440,1330);
    poly('#6a392a52',532,1046,720,1046,1303,1330,1114,1330);
    poly('#6a392a52',1284,1046,2070,1046,2070,1340,1860,1340);
  }
  function build(id) {
    const layer=sheet(rect.w,rect.h);
    c=layer.getContext('2d',{alpha:false});
    c.translate(-rect.x,-rect.y); c.lineJoin='round';
    p=palettes[id]; seed=5583+841*id;
    sky(id);
    box(grad(0,520,0,1036,...p.sea),-400,520,2500,830);
    [courtyard,portico,evening][id]();
    portal(id); reflection(); foreground(id);
    patina(rect.x,rect.y,rect.w,rect.h);
    // Tiny flecks of darker aggregate break up the plaster.
    for(let i=0;i<3900;i++) {
      const x=random()*1850-130,y=random()*730+94;
      if(y<460 && x>385 && x<1135) continue;
      box('#64311b23',x,y,random()*2.2,random()*1.45);
    }
    c=null;
    return layer;
  }
  function base(id) {
    if(!surfaces.has(id)) surfaces.set(id,build(id));
    return surfaces.get(id);
  }
  function sun(x,y,r) {
    c.save();
    c.beginPath(); c.arc(x,y,r,0,TAU); c.clip();
    const g=c.createRadialGradient(x-.43*r,y-.58*r,0,x-r*.17,y-r*.27,r*1.35);
    for(const [v,col] of [[0,'#fff6b8'],[.19,'#ffde72'],[.40,'#edb444'],[.62,'#ce8723'],[.79,'#9b5016'],[.9,'#b5762b'],[1,'#ffca65']]) g.addColorStop(v,col);
    box(g,x-r,y-r,2*r,2*r);
    const gleam=grad(x,y-r*.5,x,y+r,'#ffc25100','#6e361300','#73361148','#ffda7d6e');
    box(gleam,x-r,y-r,2*r,2*r);
    patina(x-r,y-r,2*r,2*r,.86);
    c.restore();
    c.beginPath(); c.arc(x,y,r-.7,0,TAU); c.strokeStyle='#f8ca64'; c.lineWidth=1.3; c.stroke();
  }
  function piece(ctx,id,x,y,size,resting=false) {
    c=ctx; c.save(); c.translate(x,y); c.scale(size,size);
    if(id===0) {
      if(resting) {
        oval('#5e321d44',16,64,62,7);
        oval('#49261288',3,63,36,4);
      }
      sun(0,0,64);
    } else if(id===1) {
      poly('#55332863',-201,57,208,54,232,72,-179,72);
      stairs(0,-62,292,420,124,11);
      poly('#9961485c',-122,-62,-85,-62,4,62,-75,62);
    } else {
      redDoor(0,107,118,214);
    }
    c.restore();
  }
  function inset(x,y) {
    return { x: aperture.x+x*aperture.k, y: aperture.y+y*aperture.k };
  }
  const pieces=[
    {start:{x:461,y:490,s:1}, goal:{...inset(1085,165),s:.34375}, w:128,h:128, name:'sun'},
    {start:{...inset(800,640),s:aperture.k}, goal:{x:800,y:640,s:1}, w:420,h:124,name:'steps'},
    {start:{...inset(1280,363),s:aperture.k}, goal:{x:458,y:426,s:1}, w:118,h:214,name:'doorway'}
  ];
  // Assemble views from the farthest one out. Once moved, the same object
  // is seen at its new address even several windows further down the chain.
  function scene(ctx,id,solved,depth=0,active=true) {
    const a=aperture;
    ctx.drawImage(base(id),rect.x,rect.y);
    if(depth<4) {
      ctx.save();
      ctx.beginPath(); ctx.rect(a.x,a.y,a.w,a.h); ctx.clip();
      ctx.translate(a.x,a.y); ctx.scale(a.k,a.k);
      scene(ctx,(id+1)%3,solved,depth+1,false);
      ctx.restore();
    }
    if(id===0) {
      if(solved<1 && !active) piece(ctx,0,461,490,1,true);
      if(solved<3 && !(depth===1 && solved===2)) piece(ctx,2,1280,363,1);
    } else if(id===1) {
      if(solved>=1) piece(ctx,0,1085,165,1.25);
      if(solved>=2) piece(ctx,1,800,640,1);
    } else {
      if(solved<2 && !(depth===1 && solved===1)) piece(ctx,1,800,640,1);
      if(solved>=3) piece(ctx,2,458,426,1);
    }
  }
  // The final retreat reveals the identical stone reveal on this side of
  // the glass. Its proportions follow the screen, including tall apertures.
  function surround(ctx,w,h,progress) {
    if(progress<=0) return;
    c=ctx; c.save();
    const b=Math.min(w*.085,h*.109)*progress;
    const side=b*1.14, sill=b*1.28;
    const inside=[side,b,w-2*side,h-b-sill];
    poly(grad(0,0,0,b,'#492d24','#88553b'),0,0,w,0,w-side,b,side,b);
    poly(grad(0,0,side,0,'#805540','#b07750'),0,0,side,b,side,h-sill,0,h);
    poly(grad(w-side,0,w,0,'#cd9458','#ebbd87'),w-side,b,w,0,w,h,w-side,h-sill);
    poly(grad(0,h-sill,0,h,'#ffecb9','#e9c392'),side,h-sill,w-side,h-sill,w,h,0,h);
    poly('#92573655',side,h-sill,w*.23,h-sill,w*.23+sill*1.43,h,0,h);
    const shift=b*.66;
    for(let i=1;i<=5;i++) {
      const x=side+(w-2*side)*i/6;
      line('#9566457a',1,x,h-sill,x+shift*(i-3),h);
      line('#ffefcc96',1,x+1,h-sill,x+shift*(i-3)+1,h);
    }
    for(const t of [.22,.5,.78]) {
      line('#47281957',1,side,t*(h-sill-b)+b,0,t*h);
      line('#814f3478',1,w-side,t*(h-sill-b)+b,w,t*h);
    }
    c.beginPath(); c.rect(0,0,w,h); c.rect(...inside); c.clip('evenodd');
    patina(0,0,w,h);
    c.strokeStyle='#4b392c'; c.lineWidth=12*progress; c.strokeRect(...inside);
    c.strokeStyle='#ebbc69'; c.lineWidth=8*progress; c.strokeRect(...inside);
    c.strokeStyle='#9f642c'; c.lineWidth=4*progress; c.strokeRect(...inside);
    line('#fff0bc',1,side,h-sill+3*progress,w-side,h-sill+3*progress);
    // The single notch under the first window is finally within reach.
    const y=h-sill*.44;
    line('#87583b',2.4*progress,w*.5,y-sill*.13,w*.5,y+sill*.13);
    line('#fff1bd',1.8*progress,w*.5+2,y-sill*.13,w*.5+2,y+sill*.13);
    c.restore();
  }
  return {scene,piece,pieces,rect,aperture,palettes,surround};
})();
