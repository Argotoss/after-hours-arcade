"use strict";

// Ember Bay. All distances on the printed plate are in 1600 × 760 units.
function paintEmberLandscape(canvas) {
  if (!canvas.width || !canvas.height) return;
  const {x,W,H,rand,line,poly,rect,disk,oval,linear,sky,glow,rough,ridge} = drawingKit(canvas, 0xc077e2);
  const aspect = clamp(canvas.height*W/(canvas.width*H),.7,1.65);
  const tide = 453, ink = '#09172d', gold = '#ffdb91', coral = '#ff805b';
  const tau = Math.PI*2;
  x.save();
  x.lineJoin = 'round';
  x.lineCap = 'round';

  function light(a,b,r,color) {
    glow(a,b,r,[[0,color+'99'],[.28,color+'3e'],[1,color+'00']]);
  }
  function spark(a,b,s,color) {
    poly([[a,b-s],[a+s*.16,b-s*.16],[a+s*.72,b],[a+s*.16,b+s*.16],
      [a,b+s],[a-s*.16,b+s*.16],[a-s*.72,b],[a-s*.16,b-s*.16]],color);
  }
  rect(0,0,W,H,sky([[0,'#060e28'],[.21,'#102853'],[.43,'#21547a'],[.54,'#468491'],
    [.59,'#efaa8a'],[.65,'#184566'],[1,ink]]));
  glow(1052,432,513,[[0,'#a9f3cf75'],[.48,'#38c8bd44'],[1,'#0c949900']]);
  glow(1350,232,424,[[0,'#c5586960'],[1,'#9b395500']]);
  glow(337,396,270,[[0,'#efaa7b94'],[.55,'#ab9da649'],[1,'#858cc300']]);
  for(let i=0;i<380;i++) {
    const a=rand(W), b=rand(400), r=rand(1.7,.45);
    if(i%27===0) spark(a,b,r*3.5,'#dcfff6cf');
    else disk(a,b,r,i%3?'#bce3f88a':'#fee4c4bf');
  }

  // Long bands of shell-pink cloud with torn, silver lower edges.
  function cloud(a,b,w,h) {
    const edge=rough([[0,0],[.17,-.18],[.3,-.25],[.38,-.58],[.45,-.58],[.53,-1],
      [.63,-.9],[.7,-.42],[.79,-.32],[.82,-.17],[1,-.07],[.75,.02],[.46,-.05],[.21,.04],[0,0]],.064,3);
    const pts=edge.map(([u,v])=>[a+w*u,b+h*v]);
    poly(pts,linear(0,b-h,0,b,[[0,'#b8e3dd68'],[.46,'#9cb9ce66'],[.8,'#c9b3c274'],[1,'#ffc1a979']]));
    x.save(); x.clip();
    for(let i=0;i<5;i++) {
      const u=a+w*(.18+i*.12),v=b-h*(i===3?.64:.3);
      x.beginPath();
      x.moveTo(u-w*.14,b);
      x.bezierCurveTo(u,v+h*.2,u+w*.04,v-h*.44,u+w*.15,v);
      x.bezierCurveTo(u+w*.21,v+h*.32,u+w*.17,b-h*.18,u+w*.32,b-h*.06);
      x.bezierCurveTo(u+w*.14,b,u+w*.16,v-h*.52,u-w*.14,b);
      x.fillStyle=i%2?'#ffdbb73c':'#d7f0e951'; x.fill();
    }
    x.restore();
    line(pts.slice(22,54),'#c4ece565',1.8);
    line(pts.slice(-33),'#ffe4be90',1.8);
    for(let i=0;i<9;i++) {
      const u=a+w*rand(.88,.02),v=b+rand(8,-5);
      poly([[u,v],[u+w*.12,v-2],[u+w*rand(.29,.14),v-1]],'#ffe0b084');
    }
  }
  for(const band of [[-170,351,708,83],[183,380,417,34],[487,172,478,31],
    [685,196,222,10],[848,396,405,30],[1280,370,470,52],[1393,124,389,39]]) cloud(...band);

  // The archival cover is a long exposure. On the transport the fireworks are
  // painted by time instead, so no shell appears before its launch.
  const cover=canvas.classList.contains('preview-img');
  if(cover)for(const [a,b,base] of [[1015,126,1047],[1250,180,1188],[1464,290,1410]]) {
    const trail=rough([[base,448],[base-7,407],[a-11,b+(448-b)*.47],[a,b]],3,3);
    line(trail,'#ffb37c1f',8);
    line(trail,'#ffce8b59',1.5);
    for(let i=1;i<trail.length;i+=2) disk(...trail[i],rand(1.7,.7),'#fff4c4a6');
  }
  // Each falling star has its own throw, drift and weight.
  function shell(a,b,r,count,color,tip,fall) {
    light(a,b,r*1.35,color);
    for(let i=0;i<count;i++) {
      const angle=(i+rand(.28,-.28))*tau/count, size=r*rand(1.05,.72);
      const dx=Math.cos(angle)*size*aspect, dy=Math.sin(angle)*size, drop=size*fall*rand(1.3,.7);
      const at=t=>[a+dx*t+size*.052*t*t,b+dy*t+drop*t*t*t];
      const pts=[];
      for(let j=1;j<=14;j++) pts.push(at(j/14));
      line(pts,color+'32',3.3);
      line(pts.slice(0,10),color+'d4',rand(2.4,1.1));
      if(i%4===0) line(pts.slice(2,8),tip,1.55);
      for(let j=6;j<14;j++) {
        const [u,v]=pts[j];
        disk(u,v,rand(1.95,.74),j%3?tip:color);
        if(j>10) disk(u+rand(4,-4),v+rand(10),1,color+'ba');
      }
      if(i%7===0) spark(...at(.96),rand(7,4),tip);
      if(i%3===0 && r>100) {
        const [u,v]=pts.at(-1);
        const len=rand(49,16);
        for(let j=1;j<=6;j++) {
          const t=j/6;
          disk(u+dx*.066*t+5*t*t,v+len*t,1.7-t*.85,j%2?tip:color);
        }
      }
    }
    light(a,b,r*.29,tip);
    spark(a,b,13,'#fff9d8');
  }
  if(cover){
    shell(1015,126,63,29,'#ff9679','#ffdbc4',.16);
    shell(1250,180,158,63,'#ffc16d','#fff3c1',.23);
    shell(1250,180,75,31,'#ff8466','#ffdbb0',.1);
    shell(1464,290,95,43,'#ff7357','#ffcf9c',.19);
  }else{
    const moonX=1260,moonY=211;
    light(moonX,moonY,161,'#ffd4aa');
    light(moonX,moonY,69,'#ffe9c3');
    disk(moonX,moonY,32,'#fff1c8');
    poly([[1130,230],[1240,223],[1260,220],[1368,227],[1305,232],[1212,232]],'#ffc9b1a3');
    for(let i=0;i<55;i++){
      const a=1060+264*Math.sin(i*12.23),b=205+143*Math.cos(i*37.42);
      if(Math.hypot(a-moonX,b-moonY)>66)lantern(a,b,1.3+(i%5)*.49);
    }
  }

  ridge([[-15,389],[170,360],[292,403],[465,374],[553,423],[676,438],[845,443],
    [942,418],[1026,442],[1138,425],[1239,440],[1360,397],[1480,433],[1630,332]],'#32547a',6,3);
  rect(0,tide,W,H-tide,linear(0,tide,0,H,[[0,'#549da3'],[.08,'#24627e'],
    [.38,'#0e4767'],[.74,'#0c3455'],[1,'#071933']]));
  function island(points,base,color,arch=false) {
    const edge=rough(points,4,3);
    const foot=arch?[[931,base],[927,447],[921,443],[908,444],[899,452],[897,base]]:[];
    poly([...edge,[edge.at(-1)[0],base],...foot,[edge[0][0],base]],color);
    x.save(); x.clip();
    for(let i=1;i<edge.length;i++) {
      const [a,b]=edge[i];
      if(b<edge[i-1][1]) poly([edge[i-1],[a,b],[a-rand(30),base]],'#64919e44');
      if(i%4===0) poly([[a,b],[a+9,b-1],[a-12,base],[a-16,base]],'#080f291f');
    }
    x.restore();
    rect(edge[0][0],base,edge.at(-1)[0]-edge[0][0],2,'#9dd2c672');
  }
  island([[432,467],[559,429],[606,411],[652,419],[681,444],[783,467]],468,'#183b59');
  island([[749,464],[774,450],[779,430],[790,422],[802,446],[819,464]],465,'#1c405b');
  island([[791,459],[844,445],[880,400],[903,397],[910,425],[938,433],[965,459]],461,'#1b3853',true);
  island([[966,460],[984,453],[987,436],[994,429],[1009,459]],461,'#24445e');
  island([[1207,477],[1264,442],[1302,434],[1316,404],[1349,410],[1398,445],
    [1432,431],[1474,390],[1545,375],[1610,335]],478,'#112b48');
  // Terraces of distant houses catch the light from the harbour.
  function village(a,b,w,rise,n,s) {
    for(let i=0;i<n;i++) {
      const u=(i+rand(.4,-.4))/n, px=a+u*w, py=b-u*rise+Math.sin(u*11)*4;
      const width=w/n*rand(1.6,.88), top=py-rand(18,9)*s;
      rect(px,top,width,py-top+3,i%3?'#1e3451':'#281f3b');
      poly([[px-2,top],[px+width*.4,top-5*s],[px+width+1,top]],'#0c1c37');
      for(let j=2*s;j<width-2*s;j+=6*s) {
        if(rand()<.24) continue;
        rect(px+j,top+3*s,3.8*s,4.7*s,rand()<.4?'#ffe7a7':'#ff964a');
      }
      if(i%6===1) light(px+width*.4,top+6*s,22*s,'#ff833c');
    }
  }
  village(1264,473,91,9,10,.63);
  village(1379,461,223,56,22,.71);
  village(1437,471,176,19,17,.8);
  for(let i=0;i<52;i++) {
    const a=rand(1597,1246);
    rect(a,rand(476,471),rand(4,1.5),2,i%3?gold:coral);
    rect(a,rand(488,479),rand(11,3),1.5,'#ffbc74a3');
  }
  for(let i=0;i<780;i++) {
    const a=rand(W), b=rand(H,478), len=rand(80,4);
    rect(a,b,len,rand(3,.5),i%3?'#82d2c530':'#051e3f64');
  }
  function reflection(a,b,w,h,color) {
    x.save(); x.translate(a,b); x.scale(w,h);
    const wash=x.createRadialGradient(0,0,0,0,0,1);
    wash.addColorStop(0,color+'8a'); wash.addColorStop(.52,color+'3e'); wash.addColorStop(1,color+'00');
    rect(-1,0,2,1,wash);
    x.restore();
    for(let i=0;i<95;i++) {
      const t=rand(), u=a+(rand()-rand())*w*(.58+t),v=b+h*t;
      const len=rand(.55,.06)*w*(.7+t);
      x.globalAlpha=rand(.94,.24)*(1-.68*t);
      poly([[u-len,v],[u,v-1.6],[u+len,v-1],[u+len*.22,v+rand(3,.5)]],i%4?color:gold);
      if(i%4===0) rect(a+rand(.35,-.35)*w,v,len*.6,rand(3.1,1.3),'#fff4c2');
    }
    x.globalAlpha=1;
  }
  reflection(1245,478,79,284,cover?'#ffac72':'#ffe6b1');
  reflection(1459,478,44,174,coral);
  reflection(878,462,44,125,'#75e0d1');
  reflection(619,523,53,186,'#ff9752');

  // The headland and its copper-clad transit dome.
  poly(rough([[-10,338],[145,388],[257,382],[355,397],[430,438],[531,457],[613,507],
    [698,528],[641,542],[523,562],[387,587],[232,609],[-10,638]],6,3),'#142a48');
  x.save(); x.clip();
  for(let i=0;i<38;i++) {
    const a=rand(668),b=rand(531,375);
    poly([[a,b],[a+62,b-8],[a+13,b+22],[a-38,b+115]],i%2?'#37608039':'#0b193536');
  }
  x.restore();
  function cypress(a,b,h,color) {
    const w=rand(.15,.085)*h;
    rect(a-w*.2,b-h*.5,w*.4,h*.5,color);
    poly(rough([[a-w*.7,b-h*.13],[a-w,b-h*.46],[a,b-h],[a+w,b-h*.4],
      [a+w*.6,b-h*.11],[a,b-h*.06]],w*.32,3),color);
  }
  for(const [a,b,h] of [[85,402,83],[108,405,63],[197,407,45],[367,419,36],[444,446,42],[461,451,29]]) {
    cypress(a,b,h,ink);
  }
  function dome(a,b,r) {
    oval(a,b,r,r*.87,linear(a-r,b,a+r,b,[[0,ink],[.55,'#112844'],[.87,'#23536a'],[1,'#659097']]));
    rect(a-r,b,2*r,r*1.03,ink);
    for(let j=1;j<5;j++) {
      x.beginPath();
      x.ellipse(a,b,r*j/4,r*.87,0,-Math.PI/2,0);
      x.strokeStyle=j===4?'#ffd49c':'#0a1c38'; x.lineWidth=2.3; x.stroke();
    }
    rect(a-r*1.12,b,r*2.24,r*.1,'#071427');
    rect(a,b,r*1.12,2,'#dca47c');
    for(let i=-3;i<=3;i++) {
      const u=a+i*r*.247, v=b+r*.27, color=i%3?gold:'#ce663b';
      oval(u,v,r*.058,r*.074,color);
      rect(u-r*.058,v,r*.116,r*.26,color);
      rect(u-1,v-r*.06,2,r*.33,'#492839');
    }
    rect(a-r*1.04,b+r*.58,r*2.08,r*.048,'#325269');
    rect(a-r*.15,b-r*.91,r*.3,r*.07,ink);
    rect(a-1,b-r*1.18,2,r*.3,ink);
    disk(a,b-r*1.18,2.1,coral);
  }
  dome(152,386,36); dome(286,351,74); dome(405,409,29);
  poly([[283,287],[302,288],[333,301],[350,321],[356,351],[311,351]],'#071729');
  poly([[294,319],[405,251],[420,272],[320,341]],ink);
  line([[295,319],[405,251],[420,272]],'#e5b583',2.4);
  line([[344,284],[361,312]],'#447184',6);
  line([[382,264],[396,284]],'#cf9162',5);
  line([[405,247],[422,275]],ink,12);
  line([[412,247],[428,273]],'#ffd4a1',3);
  line([[328,288],[371,262]],'#0a172a',5);
  line([[185,387],[393,387]],ink,3);
  for(let a=185;a<=393;a+=10) rect(a,387,2,18,ink);
  rect(176,403,221,38,ink);
  rect(176,403,221,3,'#467388');
  rect(338,403,59,3,'#f9b36b');
  for(let a=187;a<395;a+=22) {
    rect(a,411,4,22,'#224058');
    rect(a+7,419,8,7,'#ffc471');
  }
  for(const row of [[-12,450,194,12,10,1.2],[289,480,214,-4,12,1],
    [37,519,287,28,14,1.35],[196,551,229,14,13,1.1],[400,508,172,-7,11,.88],
    [432,544,185,10,12,.95]]) village(...row);
  line([[416,553],[544,551],[622,537],[665,533]],'#f6a564',2);
  for(let i=0;i<20;i++) {
    const a=rand(653,411),b=552-Math.max(0,a-530)*.14;
    rect(a,b-6,3,7,ink);
    disk(a,b-7,1.8,gold);
  }
  const left=ridge([[-20,516],[144,574],[242,589],[364,647],[529,705],[641,795]],ink,10);
  const right=ridge([[1241,791],[1353,703],[1456,651],[1531,630],[1630,589]],ink,8);
  for(const edge of [left,right]) {
    for(const [a,b] of edge) cypress(a,b+9,rand(45,15),ink);
  }
  for(const [a,b,h] of [[26,635,196],[60,602,119],[123,646,125],[1515,704,133],[1564,671,157],[1599,692,232]]) {
    cypress(a,b,h,'#071529');
  }

  // Floating lanterns and the festival barge.
  function lantern(a,b,r) {
    light(a,b,r*5,'#ff681d');
    oval(a,b,r,r*1.37,'#ff7128');
    oval(a,b+r*.33,r*.64,r*.8,'#ffea99');
    rect(a-r*.58,b+r,1.16*r,r*.44,'#c33d23');
  }
  for(let i=0;i<49;i++) {
    const a=rand(1596,960), b=rand(447,266);
    if(a<1200 || b>371) lantern(a,b,rand(4.5,1.3));
  }
  for(let i=0;i<18;i++) lantern(rand(535,403),rand(442,281),rand(4.4,1.4));
  for(const [a,b,r] of [[506,318,6],[467,371,7],[990,397,6],[1172,353,7],[1356,374,5]]) {
    lantern(a,b,r);
    rect(a-r*.67,b-r*.17,r*1.34,1.7,'#ffb148');
    disk(a,b+r*.78,r*.4,'#fff6b8');
  }
  reflection(1100,571,76,197,'#ff8839');
  light(1100,544,120,'#ff6c24');
  oval(1100,574,125,5,'#101d35b8');
  for(let i=0;i<19;i++) {
    const a=rand(1230,927), b=rand(590,574);
    rect(a,b,rand(74,7),rand(2.6,.9),i%4?'#7cc5cc77':'#fdb966ab');
  }
  poly([[978,538],[1016,549],[1182,549],[1222,535],[1198,568],[1011,573]],'#090f23');
  rect(1012,531,172,19,'#9a3934');
  rect(1049,511,99,20,'#bc4a31');
  rect(1097,458,4,53,ink);
  poly([[1100,458],[1113,456],[1133,462],[1153,460],[1138,468],[1112,466],[1100,473]],coral);
  for(const [a,b,w] of [[1012,531,172],[1049,511,99]]) {
    poly([[a-13,b-6],[a-1,b-5],[a+9,b-11],[a+w-5,b-11],[a+w+3,b-5],
      [a+w+13,b-6],[a+w+8,b],[a-8,b]],ink);
    rect(a-9,b-2,w+18,3,gold);
    for(let j=4;j<w-6;j+=12) rect(a+j,b+3,8,11,j%5?'#ffda79':'#fff8c0');
  }
  for(const side of [-1,1]) {
    const lights=[];
    for(let i=0;i<=10;i++) lights.push([1099+side*i*10,469+i*9-i*i*.43]);
    rect(1097+side*100,507,4,43,ink);
    line(lights,ink,1.9);
    for(const [a,b] of lights) lantern(a,b+3,3);
    lantern(1099+side*100,507,5);
    lantern(1099+side*85,536,5);
  }
  line([[982,541],[1019,554],[1182,553],[1215,541]],coral,3);
  for(let i=0;i<10;i++) disk(1019+i*18,562,2.4,gold);
  line([[1011,572],[1196,569]],'#ffbf61',2);

  // Fine, seeded tooth, repeated once per plate rather than read back from it.
  const paper=document.createElement('canvas');
  paper.width=paper.height=128;
  const print=paper.getContext('2d'), pixels=print.createImageData(128,128);
  for(let i=0;i<pixels.data.length;i+=4) {
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=rand(255);
    pixels.data[i+3]=rand(32,7);
  }
  print.putImageData(pixels,0,0);
  x.globalCompositeOperation='overlay';
  rect(0,0,W,H,x.createPattern(paper,'repeat'));
  x.globalCompositeOperation='source-over';
  rect(0,0,W,H,linear(0,0,783,348,[[0,'#050d23f8'],[.45,'#0a142d77'],[1,'#08183300']]));
  rect(0,0,W,H,sky([[0,'#050e271a'],[.34,'#060e1e00'],[.75,'#060e1e00'],[1,'#050d1edc']]));
  x.restore();
}

// Overlay is evaluated from tape time alone, including after a seek or rewind.
function paintEmberMoment(ctx,w,h,seconds) {
  if(!(w>0 && h>0))return;
  for(const cue of [22,22.7,124]){
    const exposure=1-Math.abs(seconds-cue)/.32;
    if(exposure<=0)continue;
    ctx.save();ctx.scale(w/1600,h/760);
    const halo=ctx.createRadialGradient(1100,459,0,1100,459,255);
    halo.addColorStop(0,'#fffef2');halo.addColorStop(.24,'#cbf3fdaa');halo.addColorStop(1,'#dafff900');
    ctx.globalAlpha=exposure;ctx.fillStyle=halo;ctx.fillRect(840,199,520,520);
    ctx.fillStyle='#fffeed';ctx.fillRect(890,458,420,2);ctx.fillRect(1099,379,2,160);
    ctx.restore();
  }
  const last=seconds>=97 && seconds<107;
  if(!last && !(seconds>=48 && seconds<56))return;
  const t=(seconds-(last?97:48))/(last?10:8);
  const a=last?1368:1018, b=last?228:196;
  const aspect=clamp(h*1600/(w*760),.7,1.65);
  ctx.save();
  ctx.scale(w/1600,h/760);
  ctx.globalCompositeOperation='screen';
  ctx.lineCap='round';
  ctx.strokeStyle=last?'#ff754e':'#ffce6b';
  ctx.fillStyle='#fff5bc';
  if(t<.14) {
    const u=t/.14, px=1100+(a-1100)*u,py=530+(b-530)*u*(1.4-.4*u);
    ctx.globalAlpha=Math.min(1,t*30);
    const trail=Math.min(.2,u);
    ctx.beginPath(); ctx.moveTo(px,py);
    ctx.lineTo(px-(a-1100)*trail,py+(530-b)*trail*(1.4-.8*u+.4*trail));
    ctx.lineWidth=2;ctx.stroke();
    ctx.fillRect(px-3,py-4,6,8);
  } else {
    const u=(t-.14)/.86, r=(1-Math.exp(-7*u))*(last?151:123);
    const fade=Math.min(1,3*(1-u)), tail=Math.exp(-6*u);
    const halo=ctx.createRadialGradient(a,b,0,a,b,132);
    halo.addColorStop(0,'#fff0ab');halo.addColorStop(.24,'#ff9b49aa');halo.addColorStop(1,'#ff652900');
    ctx.globalAlpha=tail*fade;ctx.fillStyle=halo;ctx.fillRect(a-132,b-132,264,264);
    ctx.fillStyle=last?'#ff986e':'#ffe19d';
    for(let i=0;i<16;i++) {
      ctx.globalAlpha=fade*(.1+.63*tail)*(.8+.2*Math.cos(i+u*24));
      ctx.fillRect(a+42*Math.sin(i*9+u*2)-18,578+i*6,39+17*Math.cos(i),2.5);
    }
    ctx.lineWidth=2.3;
    for(let i=0;i<(last?28:48);i++) {
      const angle=i*2.4, d=r*(.81+.19*Math.sin(i*7)), fall=u*u*((last?183:127)+39*Math.cos(i));
      const dx=Math.cos(angle)*d*aspect, dy=Math.sin(angle)*d;
      const curl=Math.sin(i+u*20), px=a+dx+u*(18+9*curl), py=b+dy+fall;
      ctx.globalAlpha=fade*(.77+.22*Math.cos(i+u*39));
      ctx.beginPath();ctx.moveTo(px,py);
      ctx.quadraticCurveTo(px-dx*tail*.5+7*u*curl,py-dy*tail*.5-7*u,
        px-dx*tail-3*u*curl,py-dy*tail-16*u);
      ctx.stroke();
      ctx.fillStyle=i%3?'#ffb251':'#fff4c0';
      ctx.fillRect(px-1.8,py-2,3.6,4);
    }
  }
  ctx.restore();
}
