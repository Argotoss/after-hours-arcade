(() => {
  'use strict';
  const W = 1120, H = 620, TAU = Math.PI * 2;
  const ripples = [];
  let terrain, seed;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const clamp = n => Math.max(0, Math.min(1, n));
  function path(c, points, fill, stroke, width = 1) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2) {
      if (i) c.lineTo(points[i], points[i+1]);
      else c.moveTo(points[i], points[i+1]);
    }
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function oval(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU); c.fill();
  }
  function glow(c,x,y,r,color) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'rgba(255,176,91,0)');
    c.fillStyle = g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function gradient(c,x,y,u,v,...colors) {
    const g = c.createLinearGradient(x,y,u,v);
    colors.forEach((s,i) => g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  // The recessed coves sit between the three terminal headlands.
  function shoreline() {
    const outline = [-40,93, 79,102, 120,86, 175,95, 220,117, 266,111, 324,131,
      378,118, 423,85, 465,68, 492,71, 522,54, 564,60, 609,98, 666,110, 726,89,
      755,96, 803,76, 860,83, 888,102, 923,108, 962,101, 991,120, 1002,145,
      979,166, 932,174, 902,191, 845,183, 809,200, 756,211, 751,226, 807,247,
      855,255, 919,246, 947,267, 968,307, 962,332, 935,358, 893,371, 866,361,
      821,373, 790,392, 816,413, 877,419, 922,409, 959,429, 975,467, 1018,505,
      1006,536, 962,545, 921,580, 867,567, 833,601, 818,660, -40,660];
    const edge = [];
    for (let i=2; i<outline.length; i+=2) {
      const x=outline[i-2], y=outline[i-1], dx=outline[i]-x, dy=outline[i+1]-y;
      const n = Math.ceil(Math.hypot(dx,dy)/6);
      for (let j=0; j<n; j++) edge.push(x+dx*j/n+random()*5, y+dy*j/n+random()*5);
    }
    return edge;
  }
  function skerry(c,x,y,s) {
    c.save(); c.translate(x,y); c.scale(s,s);
    oval(c,0,2,18,6,'#76afbf54');
    path(c,[-18,2,-13,5,0,7,10,5,16,2],null,'#b3dedaac',1.5);
    path(c,[-13,0,-6,-8,4,-10,11,-4,14,1,7,4,-4,4],'#163349');
    path(c,[4,-10,11,-4,14,1,6,3,7,-2],'#547184');
    path(c,[-13,0,-6,-8,4,-10,11,-4,2,-4,-1,-1,-5,-3],'#a4c1ce');
    c.restore();
  }
  function makeMap() {
    seed = 252525;
    const canvas = document.createElement('canvas');
    canvas.width = W*2; canvas.height = H*2;
    const c = canvas.getContext('2d');
    c.scale(2,2); c.lineJoin = c.lineCap = 'round';
    c.fillStyle = gradient(c,320,0,980,H,'#0c293e','#0b3d51','#062136');
    c.fillRect(0,0,W,H);
    c.fillStyle = gradient(c,975,0,1135,0,'#66c7e100','#6bbbbf29','#66c7e100');
    c.fillRect(975,0,160,H);
    for (let i=0; i<2600; i++) {
      const x=random()*W, y=random()*H, w=2+random()*16;
      path(c,[x,y,x+w,y-.6],null,random()<.5?'#8fdfed1c':'#001a2a3d',random()*1.6);
    }
    const edge = shoreline();
    for (const [x,y,size] of [[370,67,.85],[406,61,.38],[658,57,1.3],[687,46,.52],
      [1040,108,.8],[1014,93,.43],[992,204,.65],[967,207,.32],[857,224,.78],
      [829,226,.36],[1041,296,1.35],[1071,283,.65],[1084,301,.51],[1024,322,.54],
      [949,396,.7],[911,393,.41],[1074,499,.92],[1046,537,.36],[967,584,1.25],[940,577,.41]]) {
      skerry(c,x,y,size);
    }
    for (const [w,color] of [[85,'#2777911d'],[54,'#4992a127'],[32,'#54b1be35'],[21,'#8bd3d553'],[15,'#c8f7f6bd']]) {
      c.save(); c.translate(2,10); path(c,edge,null,color,w); c.restore();
    }
    for (let k=14;k>0;k--) {
      c.save(); c.translate(k*.22,k);
      path(c,edge,k>10?'#102b3d':k>6?'#254760':'#3e5b70');
      c.restore();
    }
    for (let i=2; i<edge.length; i+=2) {
      const a=edge[i-2], b=edge[i-1], x=edge[i], y=edge[i+1];
      path(c,[a,b,x,y,x+3,y+11+random()*5,a+3,b+13],
        ['#1a394f','#426074','#28475a','#567489'][Math.floor(random()*4)]);
    }
    path(c,edge,gradient(c,200,50,450,640,'#8eaec5','#6386a1','#466983'),'#c3dce6',3);
    // Sample open water once, before the land clip replaces the shoreline path.
    for (let i=1;i<=660;i++) {
      const x=(i*437.27)%W, y=(i*71.43)%H;
      if (c.isPointInPath(x*2,y*2) || c.isPointInPath(x*2,(y-19)*2)) continue;
      ripples.push([x,y,3+i%15,i*23]);
    }
    c.save(); c.clip();
    decorate(c,edge);
    c.restore();
    beacon(c);
    return canvas;
  }
  // Keep the full corridor between straight and eased approaches clear.
  function nearLine(x,y) {
    if (x<308) return Math.abs(y-314)<38;
    const first=x<535, u=clamp(first?(x-308)/227:(x-535)/350);
    const v=u*u*(3-2*u);
    const r=Math.abs(y-314);
    return (first?[144]:[0,172]).some(end=>{
      const start=first?0:144, a=start+(end-start)*u, b=start+(end-start)*v;
      return r>Math.min(a,b)-34 && r<Math.max(a,b)+34;
    });
  }
  function fir(c,x,y,s) {
    c.save(); c.translate(x,y); c.scale(s,s);
    path(c,[-3,0,-23,6,-14,2,-18,2,0,-4,6,-1],'#193d5770');
    c.fillStyle='#213845'; c.fillRect(-1.3,-7,2.6,8);
    const dark=random()<.5?'#102f40':'#133746';
    for (let i=0;i<3;i++) {
      const h=-3-i*5, w=8-i*1.65;
      path(c,[-w,h,-w*.53,h-5,-w*.66,h-4,0,h-14,w*.7,h-4,w*.51,h-5,w,h,1,h-1,0,h+1],dark);
      path(c,[0,h-14,w*.7,h-4,w*.5,h-5,w,h,1,h-2,2,h-4],'#285367');
      if (i===2 || random()>.4) path(c,[0,h-14,w*.77,h-4,2,h-6,1,h-4,-1,h-7,-w*.66,h-5],
        i===2?'#9bbed0':'#7199b0');
    }
    c.restore();
  }
  function cottage(c,x,y,s,paint,shed=false) {
    c.save(); c.translate(x,y); c.scale(s,s);
    const w=shed?51:20, h=shed?25:13, d=shed?15:9;
    path(c,[-w,-4,-w-21,3,-w-7,8,6,6,d,0],'#25435e68');
    glow(c,0,0,shed?35:22,'#ffb4578c');
    c.fillStyle=paint; c.fillRect(-w,-h,w,h);
    path(c,[-w,-h,0,-h,0,0,-w,0],'#112b4250');
    path(c,[0,0,0,-h,d*.82,-h-10,d*1.65,-h-5,d*1.65,-5],paint,'#2d4556',.8);
    for (let i=4;i<w-2;i+=7) {
      c.fillStyle='#1b3345'; c.fillRect(-i-2,-h+3,5,7);
      c.fillStyle='#ffc162'; c.fillRect(-i-1,-h+4,3,4);
      c.fillStyle='#fff2a1'; c.fillRect(-i-1,-h+4,3,2);
      glow(c,-i,-h+6,7,'#ffac3459');
    }
    const e=d*.82;
    if(shed) {
      path(c,[3,0,3,-h+4,2*e-3,-h,2*e-3,-5],'#0c2131','#d4ab78',1.7);
      c.fillStyle='#ffdc87'; c.fillRect(e-3,-h-4,6,3);
    } else {
      c.fillStyle='#233646'; c.fillRect(e-2,-10,5,8);
      oval(c,e,-h-3,1.8,1.8,'#ffe792');
    }
    path(c,[-w-3,-h,2,-h,e+2,-h-11,-w+e-1,-h-11],'#acc8d6','#26445c',1);
    path(c,[-w-3,-h,2,-h,3,-h-2,-w,-h-2],'#eef8f7');
    path(c,[-w+e-2,-h-11,e+1,-h-11,2*e+2,-h-5],null,'#e1f3f5',2);
    c.fillStyle='#3d3f49'; c.fillRect(-w+6,-h-16,4,10);
    c.fillStyle='#d5ecf1'; c.fillRect(-w+5,-h-17,6,2);
    c.restore();
  }
  function decorate(c,edge) {
    path(c,edge,null,'#d7f6fa32',14);
    hills(c);
    for (let i=0;i<6500;i++) {
      const x=random()*1000, y=random()*H;
      oval(c,x,y,.3+random()*1.5,.3+random()*.42,random()<.5?'#e5faff38':'#18395235');
    }
    const houses=[
      [54,266,.92,1],[93,251,.66,2],[60,328,1,1,true],[120,371,.85,0],
      [806,133,.78,0],[838,115,.92,1],[862,120,.65,2],[921,157,.68,0],
      [856,286,.72,1],[893,285,1,0],[921,300,.76,2],[916,349,.91,1],
      [859,452,.74,2],[895,459,.94,0],[927,470,.81,1],[934,510,.73,0],
      [904,536,1,2],[870,541,.77,1]
    ];
    const stands=[
      [74,162,94,49,100],[193,222,70,42,49],[289,180,77,43,60],
      [449,140,51,33,40],[570,112,55,31,37],[694,146,69,26,34],
      [720,300,58,18,23],[458,306,54,46,49],[549,252,62,28,30],
      [566,372,71,30,44],[83,450,98,63,106],[218,412,60,45,46],
      [323,482,84,54,88],[138,583,161,45,110],[505,559,118,54,98],
      [720,525,75,31,49],[778,591,89,44,55],[947,491,34,32,14],
      [913,325,42,38,21],[845,160,40,33,19],[595,320,41,20,12]
    ];
    const trees=[];
    for (const [cx,cy,w,h,count] of stands) {
      for(let j=0;j<count;j++) {
        const a=random()*TAU,r=Math.sqrt(random());
        const x=cx+Math.cos(a)*w*r, y=cy+Math.sin(a)*h*r;
        if (nearLine(x,y) || houses.some(([u,v])=>Math.abs(u-x)<27 && Math.abs(v-y)<23)) continue;
        if (x<230 && y<145) continue;
        trees.push([x,y,.47+random()*.72]);
      }
    }
    trees.sort((a,b)=>a[1]-b[1]);
    for(const tree of trees) fir(c,...tree);
    for(const [x,y,s,k,shed] of houses) cottage(c,x,y,s,['#ad4e40','#6f4037','#40566b'][k],shed);
  }
  function hills(c) {
    for (const [x,y,w,h,angle] of [
      [143,190,224,80,-.08],[291,177,116,49,-.41],[494,84,131,57,.09],
      [682,134,115,41,-.09],[868,136,137,47,.07],[200,363,236,36,-.03],
      [485,302,145,73,-.24],[613,317,130,68,.21],[868,313,125,49,.09],
      [55,476,199,92,-.42],[250,508,188,121,.32],[455,601,241,96,.05],
      [617,576,153,67,-.29],[801,566,156,76,-.15],[962,490,80,54,.43]
    ]) {
      c.save(); c.translate(x,y); c.rotate(angle);
      const phase=random()*TAU;
      function ring(r,offset) {
        const points=[];
        for(let j=0;j<=96;j++) {
          const a=j*TAU/96;
          const f=r*(1+.07*Math.sin(3*a+phase)+.055*Math.cos(5*a)+.02*Math.sin(11*a-phase));
          points.push(Math.cos(a)*w*f+offset*w,Math.sin(a)*h*f-offset*h*.6);
        }
        return points;
      }
      path(c,ring(1,0),gradient(c,-w,-h*.5,w,h*.15,'#2c506e2b','#a1bfc84a','#c4e0ea68'));
      for (let j=0;j<7;j++) path(c,ring(1.13-.116*j,.046*j),null,
        j%3===0?'#cee8f052':'#294c672e',j%3===0?1:.7);
      const crest=ring(.69,.13);
      path(c,crest,gradient(c,0,-h*.9,0,h*.7,'#c7e5ef47','#b8d5df0a','#335a763d'));
      path(c,crest.slice(102,188),null,'#c8e1eb80',1.7);
      c.restore();
    }
    // Narrow wind-carved streaks run across the exposed slopes.
    for (let i=0;i<420;i++) {
      const x=random()*990,y=random()*620,l=4+random()*30;
      path(c,[x,y,x+l*.4,y-1.6,x+l,y-2.8,x+l*.38,y],random()<.5?'#c3dce830':'#213f5921');
    }
    for (let i=0;i<90;i++) {
      const x=random()*982,y=random()*620;
      if (nearLine(x,y)) continue;
      for (let j=0;j<3;j++) {
        const u=x+random()*22,v=y+random()*10,s=1+random()*4;
        oval(c,u-s,v+1,s*1.6,s*.48,'#23476554');
        path(c,[u-s,v,u-s*.3,v-s,u+s*.4,v-s*1.1,u+s,v,u,v+s*.3],'#415e72');
        path(c,[u-s,v-s*.3,u-s*.3,v-s,u+s*.4,v-s*1.1,u+s,v-s*.26,u,v-s*.55],'#c0d8e3');
      }
    }
  }
  function beacon(c) {
    c.save(); c.translate(960,142);
    path(c,[-10,-4,-75,16,-66,18,-2,7,15,2],'#18334966');
    oval(c,0,0,23,7,'#233c50');
    oval(c,0,-2,21,5,'#91aaba');
    path(c,[-16,-3,-9,-77,9,-77,16,-3,0,1],'#faf3d8','#283949',1.5);
    for (const y of [-70,-38]) {
      const a=16+y*.09;
      path(c,[-a,y,0,y+3,a,y,a+1.6,y+16,0,y+19,-a-1.6,y+16],'#e44436');
    }
    path(c,[-16,-3,-9,-77,-2,-77,-4,0],'#19395755');
    path(c,[9,-77,16,-3,11,-1,6,-76],'#ffdd9e4f');
    c.fillStyle='#153046'; c.fillRect(-3,-14,7,14);
    c.fillStyle='#ffcb6b'; c.fillRect(-1,-12,3,4);
    for (const y of [-49,-27]) {
      c.fillStyle='#142f42'; c.fillRect(-2,y,4,7);
      c.fillStyle='#ffe199'; c.fillRect(-1,y+1,2,4);
    }
    path(c,[-13,-78,-8,-72,9,-72,14,-78],'#233747');
    c.fillStyle='#192e41'; c.fillRect(-14,-80,28,5); c.fillRect(-9,-94,18,14);
    c.fillStyle='#866442'; c.fillRect(-7,-92,14,11);
    for(let i=-14;i<=14;i+=4) path(c,[i,-79,i,-85],null,'#183045',.95);
    path(c,[-14,-85,14,-85],null,'#1a3245',1.2);
    path(c,[0,-102,0,-109],null,'#142d41',1.6);
    oval(c,0,-109,1.6,1.6,'#ffc966');
    path(c,[-12,-94,0,-103,12,-94],'#c4382e','#172d42',1.5);
    path(c,[-8,-97,0,-103,9,-96,2,-99,-2,-98],'#dbedef');
    c.restore();
  }
  window.WJCoast = function(ctx,t=0,dawn=0,fuel=100) {
    if (!terrain) terrain=makeMap();
    ctx.save();
    ctx.drawImage(terrain,0,0,W,H);
    ctx.fillStyle='#a5e1ec';
    for (const [x,y,w,phase] of ripples) {
      const p=Math.sin(phase+t*1.7);
      ctx.globalAlpha=(.13+.12*p)*(Math.abs(x-1055)<29?1.65:1);
      ctx.fillRect(x+4*p,y,w,1);
    }
    if (dawn>0) {
      ctx.globalAlpha=clamp(dawn)*.66;
      ctx.fillStyle=gradient(ctx,800,0,640,H,'#ffb386','#ec94836e','#ffc79e12');
      ctx.fillRect(0,0,W,H);
    }
    ctx.globalAlpha=1;
    const light=clamp(fuel/15)*(1-.55*clamp(dawn));
    if (light>0) {
      ctx.save();
      ctx.translate(960,55); ctx.scale(1,.62); ctx.rotate(t*.48+.36);
      for (let i=0;i<2;i++) {
        ctx.rotate(Math.PI);
        ctx.globalAlpha=light;
        path(ctx,[0,-3,545,-94,545,94,0,3],gradient(ctx,0,0,545,0,'#fff6b8bf','#ffe09547','#ffd37700'));
        path(ctx,[0,-2,420,-41,420,41,0,2],gradient(ctx,0,0,420,0,'#fffad86b','#fff1ac00'));
      }
      ctx.restore();
      ctx.globalAlpha=light;
      glow(ctx,960,55,43,'#ffbe4ccf');
      oval(ctx,960,55,6,5,'#fffbe1');
    }
    ctx.restore();
  };
})();
