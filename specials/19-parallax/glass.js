/* Each sash carries a different section of one continuous picture. */
(() => {
  'use strict';
  const w = 258, x0 = 133, middle = 249;
  const gold = '#eabc74', paper = '#fff0bd', teal = '#53e6c6';
  const names = ['Left', 'Middle', 'Right'];
  const mod = x => ((x % 5) + 5) % 5;
  function create(level) {
    return { level, panes: level ? [3,0,1] : [1,4,0], last: -1, dir: 0 };
  }
  function controls(s) {
    return s.panes.map((v,i)=>({
      id: String(i), x:x0 + i*w + 4, y:24, w:w-8, h:432,
      label: names[i] + ' window, ' + (v === 2 ? 'aligned' : Math.abs(v-2) + (v<2 ? ' below' : ' above')) +
        (s.level && i < 2 ? '. Also moves the next window down.' : '')
    }));
  }
  function press(s,id,dir) {
    const i=Number(id);
    if (!Number.isInteger(i) || i<0 || i>=3) return;
    s.last=i;
    s.dir=dir;
    s.panes[i]=mod(s.panes[i]+dir);
    if(s.level && i<2) s.panes[i+1]=mod(s.panes[i+1]-dir);
  }
  const solved = s => s.panes.every(v => v===2);
  function hint(s) {
    const i = s.panes.findIndex(v=>v!==2);
    if (i<0) return 'All three rails meet. Run the train.';
    const n=mod(2-s.panes[i]);
    return 'Tap the ' + names[i].toLowerCase() + ' window ' + ['','once','twice','three times','four times'][n] +
      (s.level && i<2 ? '. Work from left to right.' : ' to meet the side rails.');
  }
  const objective = s => s.level ?
    'Raise a window to lower its neighbour on the right. Match the fixed rails.' :
    'Tap or slide each window until one railway runs from left to right.';
  const status = s => solved(s) ? 'A single train fills all three windows.' :
    s.panes.filter(v=>v===2).length+' of 3 panes aligned with the brass arrows.';
  function box(g,x,y,w,h,r,fill,edge,width=1) {
    g.beginPath();
    g.roundRect(x,y,w,h,r);
    if(fill) { g.fillStyle=fill; g.fill(); }
    if(edge) { g.strokeStyle=edge; g.lineWidth=width; g.stroke(); }
  }
  function circle(g,x,y,r,fill,edge,width=1) {
    g.beginPath(); g.arc(x,y,r,0,Math.PI*2);
    if(fill) { g.fillStyle=fill; g.fill(); }
    if(edge) { g.strokeStyle=edge; g.lineWidth=width; g.stroke(); }
  }
  function path(g,points,color,width) {
    g.beginPath();
    points.forEach(([x,y],i)=>i ? g.lineTo(x,y) : g.moveTo(x,y));
    g.strokeStyle=color; g.lineWidth=width; g.stroke();
  }
  function fade(g,y,h,...colors) {
    const grad=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));
    return grad;
  }
  function carriage(g,x,y,size,depth,time,lit) {
    g.save();
    g.translate(x,y);
    g.scale(size,size);
    const roof = lit ? '#efe3b5' : '#ab7554';
    box(g,-112,-108,224,91,[18,18,4,4],'#0a3941',roof,3);
    box(g,-116,-112,232,14,[8,8,2,2],fade(g,-112,14,roof,'#284d53','#0f252e'));
    for (const k of [-1,0,1]){
      const ax=k*70;
      box(g,ax-31,-90,62,54,[14,14,4,4],fade(g,-90,54,'#ec995f','#ffecab','#a3633e'),gold,2.4);
      if (depth && k===0) {
        g.save();
        box(g,ax-27,-86,54,46,[11,11,2,2],'#338187');
        g.clip();
        circle(g,13,-75,6,paper);
        carriage(g,ax,-43,.225,depth-1,time,lit);
        g.restore();
      } else {
        for(let l=-1;l<=1;l++) box(g,ax+l*16-7,-79,14,28,[5,5,1,1],'#274f59','#f6ca83',1.3);
        box(g,ax-29,-47,58,8,2,'#ac5032');
        circle(g,ax,-83,3,paper);
      }
    }
    for (const wy of [-97,-31,-24]) box(g,-112,wy,224,2,0,roof);
    for(const wx of [-83,-55,55,83]) {
      circle(g,wx,-12,11,'#172d33',gold,2);
      circle(g,wx,-12,5,'#b4844d');
      circle(g,wx+5*Math.cos(time),-12+5*Math.sin(time),2,paper);
    }
    g.restore();
  }
  function track(g,x,y,width,lit) {
    const color=lit ? teal : gold;
    for(let i=0;i<width;i+=15) box(g,x+i,y-5,6,25,1,'#774b34','#bd8a52',1);
    for(const yy of [y,y+13]) {
      box(g,x,yy,width,6,0,'#614a36');
      box(g,x,yy,width,3,0,color);
    }
  }
  function paintView(g,i,offset,f,s) {
    const x=x0+i*w;
    const rail=middle+offset;
    const aligned=Math.abs(offset)<3;
    const hover=f.hover===String(i);
    box(g,x+3,28,w-6,424,[64,64,15,15],fade(g,28,424,'#a77144','#f4c985','#724320','#ba955b'),hover?paper:'#704926',2);
    box(g,x+9,35,w-18,410,[58,58,12,12],'#163033','#533024',3);
    g.save();
    box(g,x+15,42,w-30,362,[53,53,4,4],fade(g,42,364,'#1b4360','#50a5ac','#f2ca89','#684b49','#153647'));
    g.clip();
    // Parallax is continuous across the joints only when the room planes coincide.
    const delta=offset*.55;
    const t=f.time;
    const grad=g.createRadialGradient(620,114+delta,1,620,114+delta,160);
    grad.addColorStop(0,'#fff2bdaa'); grad.addColorStop(1,'#fff2bd00');
    box(g,460,delta-46,320,320,0,grad);
    circle(g,620,114+delta,41,'#ffe5ae');
    for(let j=0;j<20;j++) {
      const px=x+12+(j*57)%233;
      const py=41+(j*191)%96+delta;
      circle(g,px,py,j%3?1:1.75,'#fdf2d3bb');
    }
    for(let j=0;j<14;j++) {
      const px=x-13+j*22;
      const h=13+(Math.sin(j*51+i*22)+1)*33;
      const py=238-h+delta;
      box(g,px,py,21,h+80,0,'#215565');
      for(let k=0;k<h;k+=11) if((k+j)%3) box(g,px+5,py+k+6,4,6,0,'#ffde87');
      lineRoof(g,px,py,j);
    }
    box(g,x,rail+13,w,400,0,fade(g,rail,230,'#132b38','#347485','#12343c'));
    for(let j=0;j<24;j++) {
      const px=x+4+((j*87+t*(4+j%3))%250);
      const py=rail+30+(j*173)%185;
      box(g,px,py,9+j%6*5,1.3,1,j%2?'#b9fae651':'#ffe6b45e');
    }
    // Backward sky over an upside-down train.
    g.save();
    g.translate(0,2*rail+21); g.scale(1,-1); g.globalAlpha=.27;
    carriage(g,x+w/2,rail-2,.94,0,t,false);
    g.restore();
    for(let k=0;k<2;k++) {
      const px=x+60+k*136;
      box(g,px,rail+14,12,230,0,'#142d37');
      box(g,px,rail+14,3,230,0,'#87633f');
      path(g,[[px+6,rail+75],[px+72,rail+10],[px+137,rail+75]],'#15333b',7);
    }
    const distance=f.run ? 1120*f.run : 0;
    const sway = Math.sin(t*.85+i*.25)*.95;
    for(let k=-4;k<=2;k++) {
      const center=x0+(k+.5)*w+distance;
      if(center<x-150 || center>x+w+150) continue;
      carriage(g,center,rail-1+sway,.98,1,t*1.6+f.run*65,aligned);
    }
    track(g,x,rail,w,aligned);
    const gleam=g.createLinearGradient(x,70,x+w,200);
    gleam.addColorStop(0,'#f9ffff22'); gleam.addColorStop(.3,'#ffffff00');
    gleam.addColorStop(.32,'#e5ffff1f');gleam.addColorStop(.45,'#ffffff00');
    box(g,x,33,w,380,0,gleam);
    g.restore();
    // Five detents and index arrow make the height readable without relying on colour.
    for(let d=-2;d<=2;d++){
      const y=middle+d*38+6;
      box(g,x+3,y-2,11,4,1,d===0?paper:'#82573a');
      box(g,x+w-14,y-2,11,4,1,d===0?paper:'#82573a');
    }
    for(const side of [-1,1]){
      const xx=x+w/2 + side*(w/2-13);
      path(g,[[xx,rail],[xx-side*8,rail+7],[xx,rail+14]],aligned?teal:paper,3);
    }
    box(g,x+59,410,w-118,25,10,fade(g,410,25,'#fbe2a5','#c48546','#734425'),'#39231e',2);
    for(let k=0;k<5;k++) circle(g,x+w/2+(k-2)*18,422,5,s.panes[i]===k?paper:'#61462d',s.panes[i]===k?'#fbdc83':'#a77343',1);
    if (s.level && i<2) {
      const xx=x+w;
      circle(g,xx,392,17,'#142f37',gold,2.5);
      path(g,[[xx-7,387],[xx+6,387],[xx+6,398],[xx+1,393]],paper,2.6);
      path(g,[[xx+6,398],[xx+11,393]],paper,2.6);
    }
  }
  function lineRoof(g,x,y,j) {
    if(j%3) return;
    path(g,[[x,y],[x+10,y-12],[x+20,y]],'#215565',4);
    path(g,[[x+10,y-11],[x+10,y-24]],'#215565',2);
    circle(g,x+10,y-24,2,gold);
  }
  function draw(g,s,f) {
    g.save();
    g.lineCap='round'; g.lineJoin='round';
    box(g,12,12,1016,456,31,fade(g,12,456,'#22595b','#102a36','#0a2127'),'#ad8149',3);
    box(g,21,21,998,438,24,null,'#638177',1.5);
    for(let i=0;i<3;i++) {
      const outgoing=s.last===i ? s.dir : s.level && s.last>=0 && s.last+1===i ? -s.dir : 0;
      const n = s.panes[i];
      const old = mod(n-outgoing);
      const ease=f.still || f.run || f.drag ? 0 : (1-Math.min(1,f.age/.31))**3;
      let offset=2-n+(n-old)*ease;
      if(f.drag) {
        const index=Number(f.drag.id);
        const amount=f.drag.amount*(index===i ? 1 : s.level && index+1===i ? -1 : 0);
        offset+=(n-mod(n+Math.sign(amount)))*Math.abs(amount);
      }
      paintView(g,i,offset*38,f,s);
    }
    for(const side of [-1,1]) {
      g.save();
      g.translate(side===1?0:1040,0); g.scale(side,1);
      track(g,28,middle,106,true);
      path(g,[[54,215],[108,215],[96,203]],paper,4);
      path(g,[[108,215],[96,227]],paper,4);
      for(const y of [59,421]) {
        circle(g,61,y,10,'#906136',gold,2);
        path(g,[[56,y-5],[66,y+5]],'#4e3827',3);
      }
      g.restore();
    }
    g.restore();
  }
  window.ParallaxGlass = { create, controls, press, solved, hint, status, objective, draw };
})();
