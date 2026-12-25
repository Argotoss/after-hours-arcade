window.Theatre = function Theatre(canvas) {
  const screen=canvas.getContext('2d',{alpha:false}), W=1000,H=540;
  const scenery=document.createElement('canvas'),still=scenery.getContext('2d',{alpha:false});
  let c=screen,cachedLight=null,cachedActive=null;
  const {WALL:Y,START:A,END:B}=Optics;
  const shadow=document.createElement('canvas'),s=shadow.getContext('2d');
  const paper=document.createElement('canvas'),ink=paper.getContext('2d');
  let scene=0;
  let seed=4144;
  function random(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296 }
  const drift=Array.from({length:52},()=>[random()*1000,random()*400,.5+random(),random()*6]);
  paper.width=360;paper.height=270;
  for(let i=0;i<19500;i++){
    ink.fillStyle=i%2?'rgba(255,244,198,.064)':'rgba(34,24,17,.056)';
    ink.fillRect(random()*360,random()*270,random()*1.9+.3,random()+.4);
  }
  const texture=c.createPattern(paper,'repeat');
  const palettes=[
    ['#bf6d4d','#ffbf72','#ffdfa0','#a56344','#714537','#343c3c'],
    ['#ad634b','#ffb56b','#ffe39c','#a45a3d','#714431','#343c3c'],
    ['#ba7853','#ffc67e','#fff0ad','#ae7551','#785443','#324444'],
    ['#b56352','#ffaf73','#ffe3a2','#ac684a','#754333','#333941'],
    ['#a45449','#ffa16f','#ffe299','#a95740','#684135','#333941'],
    ['#a45c50','#f4ac78','#ffe2a3','#905641','#633d37','#27383e'],
    ['#9d6056','#e4a775','#ffe2a3','#956145','#613e38','#293b40'],
    ['#994e4b','#f39e72','#ffdda0','#8c503d','#673c39','#27343a'],
    ['#995557','#efad75','#ffdd95','#9e6547','#6b4840','#2a393e'],
    ['#824952','#df8d6a','#ffd480','#824c42','#563b39','#23333d']
  ];
  function resize(){
    const r=Math.min(2,Math.max(1,Math.ceil(canvas.clientWidth*(window.devicePixelRatio||1)/500)/2));
    if(canvas.width===W*r&&shadow.width===W*r)return;
    canvas.width=scenery.width=shadow.width=W*r;
    canvas.height=scenery.height=H*r;shadow.height=(Y+4)*r;
    for(const ctx of [screen,s,still]){
      ctx.setTransform(r,0,0,r,0,0);
      ctx.lineJoin=ctx.lineCap='round';
    }
    cachedLight=null;
  }
  resize();
  if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  function rect(x,y,w,h,fill,r=0){
    c.fillStyle=fill;
    if(!r){c.fillRect(x,y,w,h);return}
    c.beginPath();
    if(c.roundRect)c.roundRect(x,y,w,h,r);
    else{
      r=Math.min(r,w/2,h/2);
      c.moveTo(x+r,y);
      c.arcTo(x+w,y,x+w,y+h,r);
      c.arcTo(x+w,y+h,x,y+h,r);
      c.arcTo(x,y+h,x,y,r);
      c.arcTo(x,y,x+w,y,r);
      c.closePath();
    }
    c.fill();
  }
  function line(x1,y1,x2,y2,stroke,w=1){
    c.strokeStyle=stroke;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  function poly(points,fill){
    c.fillStyle=fill;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();c.fill();
  }
  function oval(x,y,rx,ry,col){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();
  }
  const dot=(x,y,r,col)=>oval(x,y,r,r,col);
  function gradient(y,end,colors){
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,219,129,0)');
    rect(x-r,y-r,2*r,2*r,g);
  }
  function star(x,y,r,color){
    poly([x,y-r,x+r*.23,y-r*.22,x+r*.72,y,x+r*.23,y+r*.22,x,y+r,x-r*.23,y+r*.22,x-r*.72,y,x-r*.23,y-r*.22],color);
  }
  function backdrop(light){
    const pal=palettes[scene];
    rect(0,0,W,Y+1,gradient(0,Y,pal.slice(0,3)));
    c.save();c.beginPath();c.rect(0,0,W,Y);c.clip();
    for(const b of light.beams)glow(500+(b.lamp.x-500)*.23,198,510,'rgba(255,244,183,.74)');
    for(let i=0;i<25;i++){
      const x=i*44-38;
      line(x,0,x,Y,'#86433213',1.25);
      for(let j=0;j<4;j++) {
        const cy=28+j*54,cx=x+22;
        poly([cx,cy-15,cx+10,cy,cx,cy+15,cx-10,cy],'#a6664311');
        star(cx,cy,6,'#ffe8ac65');
      }
    }
    const beams=light.beams;
    for(const beam of beams){
      s.clearRect(0,0,W,Y+4);
      for(const sh of beam.shapes){
        if(sh.b<0||sh.a>W)continue;
        // The theatre wall is foreshortened vertically, the base is the
        // exact projected footprint. One opaque mask per source.
        s.save();s.translate(sh.x,Y);s.scale(1,Math.min(.73,178/(sh.w*(sh.prop.kind==='plant'?.86:.68))));
        window.drawProp(s,sh.prop.kind,0,0,sh.w,'#173844',0);
        s.fillStyle='#173844';s.fillRect(-sh.w/2,-8,sh.w,9);s.restore();
      }
      c.globalAlpha=beams.length===1?.92:.663;
      c.drawImage(shadow,0,0,W,Y+4);
      c.globalAlpha=1;
    }
    rect(0,0,W,Y,gradient(0,Y,['#682e3227','#ffe6ab00','#152e3726']));
    c.restore();
    // Floorboards converge behind the theatre.
    rect(0,Y,W,H-Y,gradient(Y,H,pal.slice(3)));
    for(let j=-10;j<=10;j++){
      const x=500+j*66;
      line(x,Y,500+j*152,H,'#2c23283b',2);
      line(x+2,Y,503+j*152,H,'#ffd18e23',1.6);
    }
    for(const y of [231,286,369,466]){
      line(0,y,W,y,'#2c23282e',2.4);line(0,y+2,W,y+2,'#ffd6a025',1);
    }
    for(const {lamp:l,shapes} of beams){
      const floorLight=gradient(Y,l.y,['#ffdb854a','#ffcf704f','#ffecaa8f']);
      poly([l.x,l.y,0,Y,W,Y],floorLight);
      for(const {a,b,prop:p} of shapes){
        poly([a,Y,b,Y,p.x+p.w/2,p.y,p.x-p.w/2,p.y],beams.length===1?'#182f39a1':'#192e3c66');
        line(a,Y,p.x-p.w/2,p.y,'#ffecb827',1);
        line(b,Y,p.x+p.w/2,p.y,'#ffecb827',1);
      }
    }
    rect(0,0,W,H,texture);
  }
  function curtain(){
    // Scalloped velvet corners with a gold seam and a braided tie.
    c.fillStyle='#512d33';
    c.beginPath();c.moveTo(0,0);c.lineTo(146,0);c.bezierCurveTo(121,49,56,81,27,105);
    c.quadraticCurveTo(40,143,29,197);c.lineTo(0,200);c.fill();
    c.fillStyle='#963f39';
    c.beginPath();c.moveTo(0,0);c.lineTo(123,0);c.bezierCurveTo(96,44,55,72,17,101);
    c.lineTo(28,190);c.lineTo(0,190);c.fill();
    c.fillStyle='#b44e40';
    c.beginPath();c.moveTo(21,0);c.lineTo(79,0);c.quadraticCurveTo(50,67,13,94);c.fill();
    c.strokeStyle='#e99c57';c.lineWidth=3;c.beginPath();c.moveTo(142,-3);c.bezierCurveTo(123,44,54,78,26,103);c.stroke();
    poly([0,95,31,102,29,111,0,106],'#f4af5c');line(32,106,39,131,'#ce763f',3);dot(39,131,5,'#ffcd70');
    poly([39,133,33,152,46,152],'#da8543');
  }
  function platform(x,w,mid=false){
    rect(x,Y-2,w,22,'#1b3037',4);rect(x,Y-1,w,7,mid?'#f7c37a':'#c78351',3);
    rect(x+3,Y+6,w-6,9,mid?'#8f4e34':'#724332',1);
    for(let i=13;i<w-6;i+=24)dot(x+i,Y+10,1.8,'#e1a264');
  }
  function flower(f,t){
    c.save();c.translate(f.flower,Y);
    const sw=Math.sin(t*2.7+f.flower)*2, y=f.lit?-46:-33;
    line(0,-5,sw,y,'#183c3d',5);line(1,-6,sw+1,y,'#73995a',2);
    poly([0,-12,-12,-12,-21,-28,-5,-23],'#2d6f57');
    poly([0,-20,9,-31,21,-31,13,-21],'#477e57');
    if(f.lit){
      glow(sw,y,35,'rgba(255,238,116,.88)');
      c.translate(sw,y);c.rotate(sw*.052);
      for(let i=0;i<8;i++){
        oval(0,-12,6,9,'#984723');oval(0,-11,5,8,'#ffcd3f');c.rotate(Math.PI/4);
      }
      dot(0,0,10,'#7f422a');dot(0,0,8,'#ac5934');
      dot(-3,-1,1.25,'#ffe7a7');dot(3,-1,1.25,'#ffe7a7');
      line(-2,3,2,3,'#ffcd89',1.7);
    }else{
      c.translate(sw,y);c.rotate(.42);
      oval(0,0,12,16,'#714148');oval(-3,-2,7,14,'#de7253');
      poly([-12,2,0,7,13,1,7,14,-4,13],'#498466');star(12,-25,7,'#ffe1ac');
    }
    c.restore();
  }
  function path(light,t,lastHit){
    rect(A-2,Y-3,B-A+4,18,'#4e3434');
    rect(A,Y,B-A,9,'#f68850');
    for(let x=A+2;x<B;x+=13)dot(x,Y+4.5,2.4,'#fff0b4');
    for(const [a,b] of light.dark){
      rect(a,Y-3,b-a,18,'#173843');
      rect(a,Y,b-a,6,'#84d9bb');
      rect(a,Y+7,b-a,2,'#468982');
      for(let x=a+10;x<b-3;x+=24)dot(x,Y+11,1.25,'#d7e4c9');
    }
    for(const [a,b] of light.gaps){
      const x=(a+b)/2;
      if(b-a<20||lastHit){
        const y=Y-16+Math.sin(5*t)*3;
        dot(x,y,10,'#873a33');line(x-4,y-4,x+4,y+4,'#ffebc5',2);line(x-4,y+4,x+4,y-4,'#ffebc5',2);
        poly([x-4,y+8,x+4,y+8,x,y+14],'#873a33');
      }
    }
    platform(-8,A+9);platform(B-1,W-B+9);
    for (const f of light.flowers){platform(f.left,f.right-f.left,true);flower(f,t)}
  }
  function rail(p){
    if(!p.rail)return;
    const [lo,hi]=p.rail;
    const x=p.vertical?p.x:lo,y=p.vertical?lo+16:p.y+(p.lamp?27:16);
    const ex=p.vertical?p.x:hi,ey=p.vertical?hi+16:y;
    line(x,y+3,ex,ey+3,'#ffdea335',13);
    line(x,y,ex,ey,'#392c2a',14);line(x,y,ex,ey,'#b67347',10);
    line(x,y,ex,ey,'#433436',6);line(x,y+1,ex,ey+1,'#182c31',3);
    for(const [a,b] of [[x,y],[ex,ey]]){
      dot(a,b,8,'#412e2a');dot(a,b,5,'#ffca73');dot(a,b,2,'#674938');
    }
    if(!p.vertical)for(let i=lo+18;i<hi-10;i+=18)line(i,y+10,i,y+13,'#ffe7b684',1.5);
  }
  function handle(p,active,t,grab){
    const y=p.y+(p.lamp?27:16);
    c.save();c.translate(p.x,y);
    if(p.vertical)c.rotate(Math.PI/2);
    const w=active?66:54;
    rect(-w/2,-11,w,28,'#14303a',14);
    rect(-w/2,-13,w,25,active?'#ffe9a8':'#e3a459',13);
    rect(-w/2+3,-10,w-6,19,active?'#fff5cd':'#ffce83',10);
    const bounce=!grab&&active?1.5*Math.sin(t*5):0;
    for(const dir of [-1,1]){
      const x=dir*(w/2-9+bounce);
      line(x,-1,x-dir*5,-6,'#482d28',3);line(x,-1,x-dir*5,4,'#482d28',3);
    }
    for(let i=-1;i<=1;i++)line(i*4,-5,i*4,3,'#ad6538',2);
    c.restore();
  }
  function lamp(p,t,active){
    const {x,y}=p;
    const v=active?1:.86;
    c.save();c.translate(x,y);
    oval(0,6,74,16,'#16272b73');oval(0,4,50,12,'#233034');
    rect(-40,-39,12,43,'#202e34',6);rect(28,-39,12,43,'#202e34',6);
    rect(-42,-9,84,20,'#162f37',10);rect(-38,-8,76,11,'#bd7840',6);
    rect(-31,-5,62,4,'#faca77',2);
    glow(0,-59,102*v,'rgba(255,221,107,.59)');
    poly([-43,-48,43,-48,24,-7,-24,-7],'#482c2b');
    poly([-39,-47,39,-47,21,-12,-21,-12],'#ed8041');
    poly([-26,-47,-4,-47,-7,-12,-17,-12],'#ffb455');
    poly([18,-47,39,-47,21,-12,9,-12],'#a7422f');
    for(let k=0;k<2;k++)line(-23-k*2,-17-k*5,23+k*2,-17-k*5,'#663834',2);
    dot(-36,-26,7,'#162e33');dot(-36,-26,4,'#ffd77d');dot(36,-26,7,'#162e33');dot(36,-26,4,'#ffd77d');
    oval(0,-50,46,16,'#67362b');oval(0,-52,43,14,'#f2ae54');oval(0,-52,39,11,'#fff0a9');
    oval(0,-58,22,14,'#fffbdd');glow(0,-61,47+Math.sin(t*3)*2,'rgba(255,249,178,.79)');
    for(let i=-1;i<=1;i++)line(i*29,-75+Math.abs(i)*2,i*35,-84+Math.abs(i)*4,'#ffeab0',3);
    c.restore();
  }
  function drawPiece(p,t,active){
    if(p.lamp){ lamp(p,t,active);return }
    const {x,y,w,kind}=p;
    oval(x,y+4,w*.61,12,'#24232853');
    rect(x-w/2-4,y-4,w+8,12,'#1b3036',4);
    if(active)rect(x-w/2-1,y,w+2,5,'#ffe4a0',2);
    c.save();c.translate(x,y);
    const h=kind==='plant'?.86:.68;
    c.scale(1,Math.min(.94,(y-Y-21)/(w*h)));
    window.drawProp(c,kind,0,0,w,null,t);c.restore();
    if(!p.rail)for(const d of [-1,1]){
      const a=x+d*(w/2-10);dot(a,y+2,3.8,'#c1864d');line(a-1.6,y+3.6,a+1.6,y+.4,'#483931',1.2);
    }
  }
  function guide(p,t){
    const [, ,target]=p.rail;
    const x=p.vertical?p.x:target,y=p.vertical?target:p.y;
    const dy=p.lamp?27:16;
    c.save();
    c.strokeStyle='#ffecac';c.lineWidth=2.7;
    c.setLineDash([6,6]);c.lineDashOffset=-t*12;
    c.beginPath();c.moveTo(p.x,p.y+dy);c.lineTo(x,y+dy);c.stroke();
    c.setLineDash([]);
    c.translate(x,y+dy);
    const color='#f7ffdc';
    dot(0,0,13,'#155158');dot(0,0,10,'#7be0bc');dot(0,0,6,'#255655');
    star(0,0,6,color);c.beginPath();c.arc(0,0,18+Math.sin(t*4)*3,0,6.284);c.stroke();
    c.restore();
  }
  function shimmer(age){
    if(age>=1.3)return;
    c.save();
    for(let i=0;i<27;i++){
      const progress=(age-.029*i)*2;
      if(progress<=0||progress>=1)continue;
      const x=A+(B-A)*i/26,y=Y-4-24*progress;
      const f=Math.sin(Math.PI*progress);
      c.globalAlpha=f;star(x,y,(i%3===0?10:6)*f,'#fff8c7');
      dot(x-6,y+6,1.8,'#a8ffe0');
    }
    c.restore();
  }
  function direction(g,t){
    // A soft nudge on the first brass rail fades as soon as it is touched.
    if(scene||g.drag||g.history.length||g.hint||g.mode!=='play'||g.light.ready)return;
    const lamp=g.pieces[0];
    for(let k=0;k<3;k++){
      const x=lamp.x-76-k*21;
      const y=lamp.y+26;
      c.save();c.globalAlpha=.6+.34*Math.cos(4.5*t-k*1.1);
      line(x+6,y-7,x,y,'#ffe9a7',3.5);
      line(x,y,x+6,y+7,'#ffe9a7',3.5);c.restore();
    }
  }
  function confetti(t,end){
    const age=Math.min(t/2.5,1);
    if(age>=1)return;
    c.save();c.globalAlpha=Math.min(1,(1-age)*3);
    for(let i=0;i<(end?90:46);i++){
      const origin=end?i%2*900+50:927;
      const vx=(Math.sin(7.4*i)+.1)*(end?470:245);
      const x=origin+(end&&origin<500?.8:-.8)*age*(330+vx);
      const y=154+820*age*age-(425+Math.cos(i*31)*235)*age;
      c.save();c.translate(x,y);c.rotate(i+7*age);
      const color=['#ee7854','#ffeaae','#87d5ba','#ffb54d'][i%4];
      if(i%3)rect(-3,-6,6,12,color);else star(0,0,9,color);
      c.restore();
    }
    c.restore();
  }
  function rays(light,held,t){
    if(!held)return;
    c.save();
    c.beginPath();c.rect(0,Y+14,W,H-Y-14);c.clip();
    for(const {lamp:l,shapes} of light.beams){
      for(const {a,b,prop:p} of shapes){
        if(held!==l&&held!==p)continue;
        for(const [x,edge] of [[a,p.x-p.w/2],[b,p.x+p.w/2]]){
          const dx=edge-l.x,dy=p.y-l.y;
          const k=Math.min(.99,73/Math.hypot(dx,dy));
          c.setLineDash([6,8]);c.lineDashOffset=t*25;
          line(l.x+dx*k,l.y+dy*k,edge,p.y,'#fff0ac9e',1.8);
          c.setLineDash([]);line(edge,p.y,x,Y,'#ffecacb5',1.7);
        }
      }
    }
    c.restore();
  }
  function finish(g,t){
    const a=Math.min(1,g.timer*3.35);
    const wonAll=g.final;
    c.save();
    c.globalAlpha=a;
    c.translate(500,95-28*Math.pow(1-a,3));
    const w=wonAll?438:370;
    // A cut-paper playbill, pinned over the back wall.
    for(const dir of [-1,1]){
      c.save();c.scale(dir,1);
      const end=w/2;
      poly([end-27,-20,end+49,-20,end+31,7,end+49,37,end-27,37],'#773d35');
      poly([end-27,-24,end+46,-24,end+27,4,end+46,32,end-27,32],'#d05a43');
      poly([end-27,17,end+1,19,end-27,34],'#843b30');
      c.restore();
    }
    rect(-w/2,-48,w,108,'#102d34aa',15);
    rect(-w/2,-54,w,108,'#14353a',15);
    rect(-w/2+3,-51,w-6,102,'#ffd289',12);
    rect(-w/2+6,-48,w-12,96,'#203f40',10);
    const r=g.history.length,par=spaces[scene].par;
    c.fillStyle='#ffedc8';c.textAlign='center';c.textBaseline='middle';
    c.font='italic 34px Georgia, serif';
    c.fillText(wonAll?'A standing ovation!':r<=par?'Perfect crossing!':'Safe and sound',0,-10);
    c.fillStyle='#ffca81';c.font='600 15px system-ui, sans-serif';
    c.fillText(wonAll?g.perfect+' of '+spaces.length+' rooms on par':r+(r===1?' move':' moves')+'   ·   Par '+par+'   ·   Best '+g.best,0,24);
    for(const dir of [-1,1])star(dir*(w/2-26),1,10+Math.sin(t*4)*2,'#fdb872');
    dot(0,-54,17,'#173235');dot(0,-54,14,'#dc7853');star(0,-54,11,'#ffecac');
    c.restore();
  }
  function render(g,t){
    const {pieces,light,selected,mode,drag,hover}=g;
    scene=g.level;
    const active=mode==='play'?(hover||selected):null;
    if(cachedLight!==light||cachedActive!==active){
      // Repaint static papers only when optics, selection or scale changes.
      c=still;
      backdrop(light);
      for(const right of [false,true]){
        c.save();if(right){c.translate(W,0);c.scale(-1,1)}curtain();c.restore();
      }
      for(const p of pieces)rail(p);
      for(const p of pieces.slice().sort((a,b)=>a.y-b.y))drawPiece(p,t,active===p);
      c=screen;cachedLight=light;cachedActive=active;
    }
    c.drawImage(scenery,0,0,W,H);
    rays(light,drag&&drag.p,t);
    for(const [x,y,size,phase] of drift){
      const a=phase+t*.43;
      const bright=.24+.36*Math.abs(Math.sin(a));
      const xx=x+9*Math.sin(a),yy=y+13*Math.cos(a);
      if(size>1.38)star(xx,yy,size*3,'rgba(255,241,185,'+bright+')');
      else dot(xx,yy,size,'rgba(255,241,185,'+bright+')');
    }
    path(light,t,g.warn);
    if(light.ready)shimmer(g.spark);
    window.drawDoor(c,928,Y-1,t,g.door);
    oval(g.px,Y-1,24,4,'#1a262768');
    window.drawTraveller(c,g.px,Y-2,t,mode);
    if(mode==='ouch'){
      const x=g.px+11,y=Y-94;
      dot(x,y,13,'#6c322f');dot(x,y,11,'#eb6e4c');
      line(x,y-6,x,y+1,'#fffae7',3);dot(x,y+6,1.75,'#fffae7');
    }
    for(const p of pieces)if(p.rail)handle(p,mode==='play'&&(hover||selected)===p,t,!!drag);
    direction(g,t);
    if(g.hint&&mode==='play'&&!light.ready)for(const p of pieces)if(p.rail)guide(p,t);
    if(mode==='won'){finish(g,t);confetti(g.timer,g.final)}
  }
  return {render};
};
