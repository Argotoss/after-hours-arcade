'use strict';

// The coastlines, vignettes and relief share a single, fixed chart projection.
const Atlas = (() => {
  let seed = 7463, c;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const between = (lo,hi) => lo + rand() * (hi-lo);
  const pick = arr => arr[Math.floor(rand()*arr.length)];
  const ink = '#493e2b', seaInk = '#24545a', bone = '#fff0bd';
  const world = [
    // Pinewatch
    [[49,170],[81,141],[116,142],[140,108],[189,107],[233,65],[263,69],[288,47],[322,73],[310,103],[351,134],[329,159],[348,185],[306,199],[291,225],[245,230],[220,282],[189,260],[170,275],[131,250],[105,255],[91,222],[53,219],[68,198]],
    // Highmere
    [[398,128],[416,86],[462,70],[470,37],[499,25],[533,45],[595,21],[615,39],[606,66],[658,83],[672,109],[656,134],[616,128],[594,157],[619,187],[592,202],[543,192],[508,240],[476,207],[439,210],[441,177]],
    // Dawnport
    [[711,140],[755,122],[761,88],[792,75],[823,86],[855,53],[887,79],[886,110],[941,125],[968,153],[954,184],[984,214],[958,240],[915,228],[885,275],[847,259],[833,222],[783,252],[790,212],[751,200],[728,175]],
    // Willowfen
    [[50,365],[78,329],[128,332],[141,302],[178,327],[207,302],[238,329],[223,355],[283,349],[305,371],[272,392],[234,400],[221,433],[252,460],[213,475],[192,510],[148,487],[94,481],[105,445],[50,446],[28,425],[70,400]],
    // Bellhaven
    [[389,361],[408,334],[450,339],[477,292],[532,295],[565,257],[591,278],[615,319],[661,294],[691,316],[663,362],[684,382],[653,414],[618,402],[614,451],[566,468],[548,495],[504,475],[484,435],[440,442],[448,414],[413,403]],
    // Roseward
    [[790,376],[822,342],[849,345],[891,309],[912,328],[961,294],[999,308],[998,330],[1058,351],[1037,389],[1062,416],[1026,427],[1002,464],[954,451],[933,489],[901,470],[866,488],[841,449],[805,440],[825,409]],
    // Foxglove
    [[112,592],[162,554],[200,560],[239,528],[265,544],[315,509],[336,539],[376,543],[358,585],[391,617],[340,645],[360,670],[332,699],[295,682],[259,715],[208,689],[190,655],[139,657],[156,637]],
    // Glasswick
    [[415,640],[436,592],[482,593],[488,562],[516,549],[560,563],[582,537],[623,565],[624,596],[659,596],[680,623],[651,652],[640,705],[598,692],[573,730],[516,703],[483,722],[460,677]],
    // Brineholt
    [[716,567],[765,539],[768,514],[823,492],[860,507],[858,536],[920,512],[956,534],[937,566],[996,581],[969,612],[978,638],[925,656],[893,644],[862,683],[814,655],[789,671],[765,629],[729,623]]
  ];
  const satellite = [
    [23,271,17,11],[43,296,10,7],[102,274,7,10],[369,76,15,7],[380,93,5,4],[365,202,18,8],[376,222,10,13],[294,273,21,15],[274,287,8,7],
    [414,227,10,17],[641,181,9,16],[662,197,6,6],[715,98,18,11],[729,76,7,5],[699,209,13,16],[770,264,16,10],[788,277,8,6],
    [974,253,17,11],[1029,234,26,17],[1048,264,7,13],[986,279,7,4],[763,326,15,13],[783,313,8,6],[733,426,12,16],[705,448,6,8],
    [451,467,9,5],[399,430,10,10],[349,381,12,16],[322,406,7,6],[263,431,10,8],[77,499,14,9],[99,518,7,5],
    [102,635,12,13],[156,684,18,8],[214,725,14,8],[387,670,8,7],[420,702,12,7],[436,721,6,5],[644,728,9,6],[676,689,13,9],
    [711,643,9,11],[697,556,16,9],[813,694,17,9],[938,699,15,10],[963,681,8,4],[1026,583,9,19],[1036,550,9,7],[1011,493,23,11],[996,516,8,8]
  ];
  function path(d,fill,stroke,width=1) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) {c.fillStyle=fill; c.fill(p);}
    if (stroke) {c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p);}
    return p;
  }
  function line(a,b,x,y,color,width=1) {
    c.beginPath(); c.moveTo(a,b); c.lineTo(x,y); c.lineWidth=width; c.strokeStyle=color; c.stroke();
  }
  function dot(x,y,r,fill,stroke,w=1) {
    const d = new Path2D();
    d.arc(x,y,r,0,Math.PI*2); path(d,fill,stroke,w);
  }
  function at(x,y,s,fn,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(s,s); fn(); c.restore();
  }
  function radial(x,y,r,a,b) {
    const g = c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,a); g.addColorStop(1,b); return g;
  }
  function split(a,b,amount,points) {
    const dx=b[0]-a[0], dy=b[1]-a[1];
    if (dx*dx + dy*dy < 19 || amount < .025) {points.push(a);return;}
    const r=between(-amount, amount);
    const mid=[a[0]+dx/2+dy*r,a[1]+dy/2-dx*r];
    split(a,mid,amount*.93,points);
    split(mid,b,amount*.93,points);
  }
  function coast(anchors) {
    const points=[];
    anchors.forEach((v,i) => split(v,anchors[(i+1)%anchors.length],.245,points));
    const d=new Path2D();
    points.forEach(([x,y],i) => i ? d.lineTo(x,y) : d.moveTo(x,y)); d.closePath();
    return {d, points};
  }
  function water() {
    c.fillStyle='#73aba3'; c.fillRect(0,0,1100,770);
    for(let i=0;i<190;i++) {
      const x=rand()*1100, y=rand()*770, r=between(40,190);
      dot(x,y,r,radial(x,y,r,pick(['#25485447','#0a6b7640','#ebd48137','#caf2cb6b']),'#75aba300'));
    }
    // Old rhumb lines and hairline graticule.
    for(let i=60;i<1100;i+=100) line(i,0,i,770,'#265b5528',.8);
    for(let i=28;i<770;i+=100) line(0,i,1100,i,'#265b5528',.8);
    for(const [x,y] of [[1011,85],[39,734]]) {
      for(let i=0;i<16;i++) {
        const a=i/8*Math.PI;
        line(x,y,x+Math.cos(a)*1500,y+Math.sin(a)*1500,'#2d565030',.8);
      }
    }
    for(let i=0;i<3800;i++) {
      const x=rand()*1100, y=rand()*770, size=between(2,12);
      line(x,y,x+size,y+between(-.5,.5),pick(['#183d441f','#f2edbd48','#234c4a26']),between(.45,1.05));
    }
    const ripple = new Path2D('M-16 0q4 4 8 0q4 4 8 0q4 4 8 0q4 4 8 0M-8 5q4 4 8 0q4 4 8 0');
    for(let i=0;i<345;i++) at(rand()*1100,rand()*770,between(.35,.8),() => {
      path(ripple,null,'#3a7373a8',1.2); c.translate(0,1.2); path(ripple,null,'#ffecb995',.95);
    });
  }
  function ground({d,points}, i) {
    for(const [width,col] of [[37,'#a5cfb355'],[25,'#bcd5a974'],[15,'#d7e6bd77'],[8,'#ffefbf91']]) path(d,null,col,width);
    c.setLineDash([6,3,1,3]);
    path(d,null,'#294c49ab',1.1); c.setLineDash([]);
    c.save(); c.translate(0,4); path(d,'#89714b','#4a5139',1.5); c.restore();
    for(const [x,y] of points) line(x,y,x-.6,y+4.4,'#42371ec2',.8);
    path(d,'#ebcf91',ink,2.4);
    c.save(); c.clip(d);
    const [x0,y0]=i<9 ? [Pantheon.places[i].x,Pantheon.places[i].y] : satellite[i-9];
    const colors=['#7b9b61','#a4a976','#d69e58','#73a472','#a4b873','#c69156','#99a161','#beae7a','#b79f65'];
    if(i<9) {
      dot(x0,y0,185,radial(x0,y0,185,colors[i],'#d2b77600'));
      for(let k=0;k<95;k++) {
        const x=x0+between(-155,155),y=y0+between(-108,108),r=between(9,53);
        dot(x,y,r,radial(x,y,r,pick(['#f8e6a680','#64844b62','#c07d3945','#f8e6b391']),'#ccb06e00'));
      }
      for(let k=0;k<530;k++) {
        const x=x0+between(-147,147),y=y0+between(-120,120);
        line(x,y,x+between(1,5),y-between(0,2),'#73522456',.7);
      }
    }
    path(d,null,'#ffe8aedb',13);
    path(d,null,'#a3794994',2.4);
    c.restore(); path(d,null,'#554328',1.3);
    for(let k=0;k<points.length;k+=2) {
      const [x,y]=points[k],dx=x-x0,dy=y-y0,m=Math.hypot(dx,dy)||1;
      const len=between(2,6);
      line(x+dx/m*len,y+dy/m*len,x+dx/m*(len+3),y+dy/m*(len+3),'#4a696041',.85);
    }
  }
  function peak(x,y,s,frost=false) {
    at(x,y,s,() => {
      const rock=pick(['#b69661','#c3a366','#ae8358','#b19362']);
      path('M-30 2 -20 -10 -15 -19 -11 -21 -7 -32 0 -43 4 -39 7 -29 14 -21 19 -11 29 2Q14 -2 0 2T-30 2', '#e9ce95',ink,1.1);
      path('M0 -43 4 -39 7 -29 14 -21 19 -11 29 2 14 -4 12 -1 0 -14 3 -6 -5 -11 1 -21 -2 -23 2 -32Z',rock,ink,.65);
      path('M-15 -19 -4 -28 -11 -15 -9 -12 -20 -5 -12 -18Z', '#c4a16d');
      for(let j=0;j<12;j++) {const y=-32+j*2.35; const x=(43+y)*.46;line(x,y,x+between(2,6),y+between(4,8),'#614836c9',.85);}
      path('M-27 4l9 -2M-17 1l8 -6M-3 -17l-3 7M-6 0l5 -5M-22 -3l3 -4M16 -7l4 4M10 -20l-5 -9',null,ink,.8);
      if(frost) path('M-11 -21 -7 -32 0 -43 4 -39 7 -29 14 -21 6 -26 5 -19 0 -28 -4 -23 -4 -29Z','#fff2c9',ink,.8);
    });
  }
  function tree(x,y,s,pine) {
    at(x,y,s,() => {
      const green=pick(['#456948','#597047','#466b4d','#718443','#4c7049','#75864e']);
      line(0,1,1,-7,ink,1.8);
      if (pine) {
        path('M-6 -4 -3 -9 -5 -8 -2 -14 -3 -13 0 -22 3 -13 2 -14 5 -8 3 -9 6 -4 2 -5 0 -3Z',green,'#384834',1);
        path('M-4 -6 -1 -9 -3 -9 0 -16M1 -6l2 1',null,'#b2b872',.85);
      } else {
        path('M0 -4C-8 -3 -9 -11 -5 -12Q-5 -17 0 -16 5 -17 5 -12 9 -10 6 -6Q4 -3 0 -4Z',green,'#444a2e',1);
        path('M-5 -9q0 -4 4 -4m-2 5 2 -1',null,'#ced078',1);
      }
      line(-4,1,5,0,'#6057348f',1);
    });
  }
  function grove(x,y,rx,ry,n,pine=true) {
    const trees=[];
    for(let j=0;j<n;j++) {
      const a=rand()*Math.PI*2,r=Math.sqrt(rand());
      trees.push([x+r*rx*Math.cos(a),y+r*ry*Math.sin(a),between(.5,1.01)]);
    }
    trees.sort((a,b) => a[1]-b[1]).forEach(t => tree(...t,pine));
  }
  function river(d) {
    path(d,null,'#a18959',5.7); path(d,null,'#598f8a',3.75); path(d,null,'#c7e9c5',1);
  }
  function relief() {
    river('M262 121Q245 138 263 158T241 187Q216 188 208 227T188 260');
    river('M525 92Q541 107 554 110T559 146Q541 159 528 181T509 227');
    river('M94 381Q117 401 147 386T194 380Q207 390 176 410T176 458L148 487');
    river('M550 323Q523 332 516 357T524 389Q552 404 551 428T566 468');
    river('M825 548Q840 561 858 570T900 588Q911 617 951 625L978 638');
    for(const [x,y,s] of [[217,123,.76],[246,122,1.04],[282,123,1.2],[312,139,.78],[259,132,.8],[146,154,.55],
      [454,127,.77],[475,111,.95],[496,98,1.24],[524,92,.88],[557,106,1.06],[579,93,1.43],[605,119,.98],[528,114,.7],
      [802,129,.63],[825,121,.87],[857,121,1.08],[881,128,.72],[917,166,.61],[580,334,1.47],[554,313,.68],[608,355,.64],
      [191,376,.75],[210,364,.8],[952,368,.94],[981,357,1.18],[1011,380,.7],[245,586,.74],[310,566,.92],[333,577,.8],
      [484,646,.85],[506,606,.75],[582,597,1.02],[598,611,.84],[806,557,.98],[829,543,.78],[899,579,.86],[914,571,.61]]) peak(x,y,s,(y<150 && x<700)||s>1.3);
    for(const t of [
      [124,187,44,32,31],[177,144,26,18,14],[289,176,35,20,19],[150,224,29,12,12],[472,168,26,20,19],[580,157,24,16,16],[622,112,25,11,8],
      [777,177,25,17,16,false],[900,205,27,19,17,false],[864,232,18,11,8,false],[108,369,21,15,12,false],[195,449,23,17,20,false],[229,373,30,12,12,false],[124,441,17,10,8,false],
      [466,376,27,22,19],[497,335,19,14,11],[601,407,29,22,21,false],[642,359,20,11,11],[512,429,21,12,9,false],[862,402,30,24,19,false],[963,422,24,13,10,false],[899,357,23,9,9,false],
      [197,598,27,22,25],[315,634,31,16,21],[265,659,23,10,12],[511,670,19,13,9],[616,651,24,18,14],[542,601,18,12,7],
      [769,597,25,13,13,false],[891,622,21,13,12,false],[938,596,13,9,7,false]
    ]) grove(...t);
    // Tiny cultivated terraces and the paths into town.
    for(const p of Pantheon.places) {
      at(p.x,p.y,1,() => {
        for(let i=0;i<7;i++) line(-51+i*3,11+i,-34+i*3,3+i,'#86663399',1.45);
        path('M-57 21Q-31 13 -17 21T18 14Q35 0 52 18',null,'#846038',2.6);
        path('M-57 21Q-31 13 -17 21T18 14Q35 0 52 18',null,'#ffe09b',1.55);
        for(const [x,y,s] of [[-37,6,.83],[-26,9,1.13],[31,6,.92],[41,13,.83],[-16,19,.78],[22,19,.82]]) at(x,y,s,() => {
          path('M-6 0V-10L0 -16 6 -10V0Z','#f4ddaa',ink,1.4);
          path('M-8 -10 0 -18 8 -10Z','#b44f2d',ink,1.3);
          path('M-2 0v-6h3v6',ink); line(4,-9,4,-2,'#ac7946',1.6);
        });
      });
    }
  }
  function ship(x,y,s,flip=false) {
    at(x,y,s,() => {
      if(flip)c.scale(-1,1);
      path('M-39 15q12 4 18 2m4 7q28 3 48-4m-6-4 17-2',null,bone,1.55);
      path('M-32 5Q-4 13 32 1L18 15Q-11 20-23 14Z','#99582f',ink,1.5);
      path('M-25 10Q-3 15 26 6M-22 13Q0 17 20 10',null,'#e5af60',1.15);
      line(-4,-39,-4,9,ink,2);line(14,-27,14,7,ink,1.6);
      path('M-5 -33 -28 6M-4 -35 29 2M-4 -36 14 -27',null,ink,.9);
      path('M13 -24Q29 -15 29 -2L12 3Q19 -7 13 -24Z',bone,ink,1.2);
      path('M-19 -27 6 -29Q16 -19 9 2Q-4 -2 -23 3Q-15 -15 -19 -27Z',bone,ink,1.6);
      path('M-13 -26Q-11 -14 -15 0L-8-1Q-4-16-8-27Z M0-28Q6-15 1 0L7 1Q11-13 5-28Z','#bc5336');
      path('M-3 -40Q-11 -43 -21 -38L-12 -37 -20 -32 -3 -35Z','#c55433',ink,1);
      path('M12 -26 23 -29 13 -32Z','#d08a31',ink,1);
    });
  }
  function leviathan(x,y,s) {
    at(x,y,s,() => {
      path('M-54 9L-66 3 -60 0 -70 -6 -57 -6 -62 -14 -48 -10 -56 -22 -44 -18 -46 -31 -37 -24 -34 -35 -27 -22 -19 -24 -22 -14Z','#c39443',ink,1.4);
      path('M-57 11Q-47 -7 -41 -17C-34 -33 -20 -26 -14 -17L-3 -13Q1 -10 -5 -8L-22 -9 -8 -3Q-12 1 -23 -4L-30 -9Q-36 -4 -36 10M-22 12Q-4 -13 13 12H3Q-4 6 -11 12M21 12Q32 0 50 6L63 -8 58 7 70 0Q66 13 49 12Z','#427066',seaInk,1.8);
      path('M-44 10Q-40 -5 -31 -12L-27 -9Q-35 -4 -36 10M-21 -10 -9 -11',bone,seaInk,1);
      dot(-25,-18,3.8,'#fbd687',ink); dot(-24,-18,1.6,ink);
      path('M-43 11Q-37 -2 -33 -2M-40 4l4 2M-39 0l4 2M-36 -4l3 2M-38 -19l5 -2M-45 -8l4 -2M-48 -2l4 -2M-50 4l4 -2M-15 8q9 -8 20 -2',null,bone,1.3);
      path('M-70 11q5 3 11 0t11 0t11 0t12 0m-9 5q12 2 22 0m-11 -4q5 3 11 0t11 0t11 0t11 0t11 0t11 0m-18 6q14 2 33-1',null,'#fff0c7',1.65);
    });
  }
  function compass(x,y,s) {
    at(x,y,s,() => {
      dot(0,0,43,'#f5e1a674',seaInk,1.2);dot(0,0,38,null,seaInk,1);dot(0,0,29,null,'#765229',.9);
      for(let j=0;j<64;j++) {
        c.rotate(Math.PI/32);line(0,39,0,j%4 ? 41:44,seaInk,1);
      }
      for(let j=0;j<8;j++) {
        const len = j%2 ? 40 : 57;
        const w = j%2 ? 6:8;
        path('M0 0L-'+w+' -7 0 -'+len+' '+w+' -7Z',bone,ink,1.1);
        path('M0 0L0 -'+len+' '+w+' -7Z',j===0?'#ab422b':seaInk,ink,.8);
        c.rotate(Math.PI/4);
      }
      dot(0,0,10,'#edb75d',ink,1.6);dot(0,0,5,'#b75d35',ink,1);
      c.fillStyle='#263f3d';c.font='bold 17px Georgia';c.textAlign='center';c.fillText('N',0,-62);
    });
  }
  function wildlife() {
    ship(351,320,.94);ship(747,484,.86,true);ship(107,107,.67,true);ship(980,710,.69);
    leviathan(405,516,.9);leviathan(101,712,.78);
    for(const [x,y] of [[378,259],[83,558],[730,228],[700,51],[687,675],[1040,458],[332,736],[266,75],[1005,181],[496,517]]) {
      for(let j=0;j<4;j++) at(x+between(-25,25),y+between(-16,16),between(.48,.92),() => path('M-8 -3Q-2 -3 0 2Q2 -4 8 -4',null,'#183c3d',1.65),between(-.3,.3));
    }
    compass(1017,88,1.03);
    function lettering(label,x,y,a,size,spacing) {
      at(x,y,1,() => {
        c.font='italic '+size+'px Georgia';c.textAlign='center';
        const widths=Array.from(label,l => c.measureText(l).width+spacing);
        let pen=-widths.reduce((a,b) => a+b,0)/2;
        Array.from(label).forEach((l,i) => {
          const u=pen+widths[i]*.5;
          const v=-Math.cos(u/90)*6;
          c.fillStyle='#f8e8b88a';c.fillText(l,u,v+1);c.fillStyle='#214d50';c.fillText(l,u,v);
          pen+=widths[i];
        });
      },a);
    }
    lettering('Vesper Sea',704,267,-.22,21,4);
    lettering('The Narrows',85,579,-.38,14,2);
    lettering('Gull Strait',743,735,.06,17,3.7);
  }
  function paper() {
    const n=document.createElement('canvas');
    n.width=n.height=170;
    const g=n.getContext('2d'), pixels=g.createImageData(170,170);
    for(let i=0;i<pixels.data.length;i+=4) {
      const v=rand()<.48? 15 : 255;
      pixels.data[i]=v; pixels.data[i+1]=v; pixels.data[i+2]=v*.88; pixels.data[i+3]=rand()*24;
    }
    g.putImageData(pixels,0,0);
    document.documentElement.style.setProperty('--grain','url('+n.toDataURL()+')');
    c.save();c.globalAlpha=.9;c.fillStyle=c.createPattern(n,'repeat');c.fillRect(0,0,1100,770);c.restore();
  }
  function draw() {
    c=document.querySelector('#landscape').getContext('2d');
    c.scale(2,2); c.lineJoin='round'; c.lineCap='round'; water();
    const islands=world.map(coast);
    for(const [x,y,rx,ry] of satellite) {
      islands.push(coast(Array.from({length:8},(_,j) => [x+Math.sin(j*Math.PI/4)*rx*between(.7,1.2), y+Math.cos(j*Math.PI/4)*ry*between(.7,1.2)])));
    }
    islands.forEach(ground);relief();wildlife();paper();
  }
  return {draw};
})();
