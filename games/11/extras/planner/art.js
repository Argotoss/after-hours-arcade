/* Original 48-pixel tiles. The toolbox and map thumbnails use these same drawings. */
(function (root) {
  'use strict';
  const F = root.Forge, {W,H,x,y,index} = F;
  const T = 48;
  let c;
  const ink = '#091324', gold = '#e5b35e', pearl = '#fff2b0';
  function rect(a,b,w,h,color) { c.fillStyle=color; c.fillRect(a,b,w,h); }
  function frame(a,b,w,h,color,n=1) {
    rect(a,b,w,n,color); rect(a,b+h-n,w,n,color);
    rect(a,b,n,h,color); rect(a+w-n,b,n,h,color);
  }
  function poly(points,color) {
    c.beginPath(); c.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) c.lineTo(...points[i]);
    c.closePath(); c.fillStyle=color; c.fill();
  }
  function glow(a,b,r,color) {
    if (c.canvas.width===T) r=Math.min(r,21);
    const grad=c.createRadialGradient(a,b,0,a,b,r);
    grad.addColorStop(0,color); grad.addColorStop(1,'transparent');
    rect(a-r,b-r,r*2,r*2,grad);
  }
  function diamond(a,b,w,h,color) { poly([[a,b-h],[a+w,b],[a,b+h],[a-w,b]],color); }
  function dot(a,b,color) { rect(a-1,b-1,2,2,color); }
  function star(a,b,size,color) {
    rect(a,b-size,1,2*size+1,color); rect(a-size,b,2*size+1,1,color);
    rect(a-1,b-1,3,3,color);
  }
  function shadow() {
    rect(9,39,30,4,'#050c1f99'); rect(5,37,38,4,'#050c1f77');
  }
  function floor(i) {
    const q=(x(i)+y(i))%2, k=(i*17+x(i)*3)%7;
    rect(0,0,T,T,'#101d33');
    rect(1,1,47,47,q?'#243a56':'#213651');
    rect(1,1,47,1,'#47617b80'); rect(1,2,1,45,'#49647d55');
    rect(3,3,43,43,q?'#283f5b':'#253b56');
    rect(1,47,47,1,'#192e48');
    dot(4,4,'#506986'); dot(44,4,'#506986'); dot(4,44,'#506986'); dot(44,44,'#506986');
    if (!k || k===4) {
      diamond(24,24,7,7,'#3b5371'); diamond(24,24,5,5,'#233a56'); dot(24,24,'#52637a');
    } else {
      rect(6+k*3,11+k,5,1,'#6e91b21a'); rect(34-k,34-k*2,3,1,'#6e91b21a');
    }
  }
  function rug(cells,i) {
    rect(0,0,T,T,'#672942');
    rect(1,1,47,47,(x(i)+y(i))%2?'#883952':'#81334b');
    for(let n=0;n<4;n++) {
      if(cells[F.adjacent(i,n)]==='~') continue;
      c.save(); c.translate(24,24); c.rotate(n*Math.PI/2); c.translate(-24,-24);
      rect(0,0,48,3,'#451c35'); rect(2,3,44,2,'#d49156'); rect(3,6,42,3,'#511e3c');
      rect(6,9,36,1,'#ecad69');
      for(let j=7;j<48;j+=8) rect(j,6,2,2,'#e8aa66');
      c.restore();
    }
    diamond(24,24,13,13,'#aa4a54'); diamond(24,24,10,10,'#72233f');
    diamond(24,24,7,7,'#b15459'); diamond(24,24,4,4,'#f1ae66');
    for (const a of [14,34]) for(const b of [14,34]) dot(a,b,'#c16461');
  }
  // A large uninterrupted carpet gets a woven compass instead of nine motifs.
  function medallion() {
    c.save(); c.translate(24,24);
    diamond(0,0,57,57,'#bc7356');
    diamond(0,0,55,55,'#59213b');
    diamond(0,0,51,51,'#df965e');
    diamond(0,0,49,49,'#6e263f');
    for(let n=0;n<4;n++) {
      poly([[0,-45],[11,-13],[0,-4],[-11,-13]],'#e09c60');
      poly([[0,-39],[8,-13],[0,-9],[-8,-13]],'#87334c');
      poly([[0,-29],[4,-12],[0,-8],[-4,-12]],'#d37553');
      diamond(0,-17,2,4,'#ffb96a');
      diamond(16,-16,6,6,'#a74d50'); diamond(16,-16,3,3,'#f2b46f');
      rect(25,-12,2,2,'#b26654'); rect(10,-27,2,2,'#b26654');
      c.rotate(Math.PI/2);
    }
    diamond(0,0,15,15,'#f4af64'); diamond(0,0,12,12,'#55233c');
    diamond(0,0,7,7,'#a84c4c'); diamond(0,0,4,4,'#ecaa64');
    c.restore();
  }
  function stone(i, cells) {
    const left=cells[F.adjacent(i,3)]==='#', right=cells[F.adjacent(i,1)]==='#';
    const up=cells[F.adjacent(i,0)]==='#', down=cells[F.adjacent(i,2)]==='#';
    const l=left?0:1, r=right?48:47, w=r-l;
    rect(0,0,48,48,ink);
    // A continuous stone wall with a recessed, darker vertical face.
    rect(l,0,w,46,'#192741');
    rect(l,34,w,8,'#2d4261'); rect(l,42,w,2,'#47617e');
    rect(l,30,w,4,'#101d36'); rect(l,35,2,8,'#1b2b48');
    rect(l+2,35,1,7,'#486481'); rect(l+6,37,7,1,'#243752');
    rect(r-12,39,8,1,'#243752');
    const base=down ? 48 : 32, top=up?0:2;
    rect(l,top,w,base-top,'#637d99');
    rect(l+2,top+2,w-4,base-top-4,'#3b5474');
    if (left) rect(0,top+2,4,base-top-4,'#3b5474');
    if (right) rect(44,top+2,4,base-top-4,'#3b5474');
    if (up) rect(3,0,42,4,'#3b5474');
    if (down) rect(3,44,42,4,'#3b5474');
    if (!up) { rect(l,top,w,2,'#9bb2bf'); rect(l+4,top+5,w-8,1,'#6c88a0'); }
    if (!down) { rect(l,base-3,w,2,'#6d88a3'); rect(l,base-6,w,2,'#253d5b'); }
    if (!left) { rect(l,top,2,base-top,'#819ab0'); rect(l+4,top+4,2,base-top-8,'#577591'); }
    if (!right) { rect(r-3,top,3,base-top,'#213853'); rect(r-6,top+4,1,base-top-8,'#687e99'); }
    if (left) { rect(0,top,1,base-top,'#172b46'); rect(1,top+1,1,base-top-2,'#7890a8'); }
    if (up) { rect(0,0,48,2,'#203651'); rect(3,2,42,1,'#758ca4'); }
    const pad=(!left||!right) && (!up||!down);
    if (pad) {
      const cy=down?23:16;
      frame(11,cy-10,26,21,'#293d5d',2);
      frame(13,cy-8,22,17,'#6e88a0');
      diamond(24,cy,7,6,'#233651'); diamond(24,cy-1,5,4,'#8ba0b2');
      diamond(24,cy-1,2,2,'#d3c591');
    } else {
      const b=down?22:14;
      rect(8,b-3,30,2,'#425c7c'); rect(17,b+3,19,1,'#304b6a');
      dot(12,b+3,'#587390'); dot(29,b-4,'#56728e');
      if(down) {
        rect(9,9,30,1,'#536a88'); rect(9,39,30,1,'#273e60');
        rect(14,15,2,20,'#304a68'); rect(32,15,2,20,'#304a68');
      }
    }
  }
  function lantern() {
    glow(24,49,78,'#f6a64b34');
    glow(24,31,53,'#ffad4277');
    rect(19,15,10,27,'#131e32'); rect(21,18,6,20,'#ae6f3a');
    rect(16,19,16,6,'#312335'); rect(17,21,14,2,gold);
    rect(17,24,14,12,'#603537'); rect(18,23,12,11,'#dd813a');
    rect(20,23,8,10,'#ffd267'); rect(22,24,4,8,'#ffffcd');
    rect(16,34,16,3,'#402639'); rect(18,34,12,2,'#feb85a');
    diamond(24,16,4,5,gold); star(24,12,2,pearl);
    glow(24,28,21,'#ffb14273');
  }
  function painting(i) {
    rect(5,9,38,29,ink); frame(6,8,36,28,'#794630',3);
    frame(7,8,34,26,'#d5a257',2); frame(10,11,28,20,'#f4cf82');
    if ((x(i)===4) !== (y(i)===0)) {
      rect(11,12,26,18,'#2c6270');
      rect(11,22,26,8,'#1c344f');
      rect(16,14,5,5,'#fff2bb');
      rect(24,17,2,11,'#ccab74');
      poly([[22,17],[16,25],[22,25]],'#edbe8c');
      poly([[26,15],[33,25],[26,25]],'#ffd4a2');
      rect(16,26,17,2,'#bb694c'); rect(19,28,12,1,'#e1a966');
      rect(20,37,8,2,'#d3ae63'); return;
    }
    rect(11,12,26,18,i%2?'#36466b':'#4e3964');
    rect(12,21,24,8,i%2?'#557599':'#c07167');
    rect(27,14,5,5,'#f8d38b');
    poly([[11,26],[18,16],[28,28],[35,21],[37,25],[37,30],[11,30]],'#172e4a');
    rect(15,27,6,1,'#ac8a72'); rect(22,29,9,1,'#ad8b70');
    rect(20,37,8,2,'#d3ae63');
  }
  function banner() {
    rect(11,6,26,31,'#151c38');
    rect(13,7,22,27,'#65233d'); rect(16,8,16,26,'#972f50');
    poly([[13,31],[35,31],[35,34],[24,43],[13,34]],'#d79a52');
    poly([[15,31],[33,31],[33,34],[24,40],[15,34]],'#8d2b4d');
    diamond(24,23,6,9,'#f3c26c'); diamond(24,23,3,5,'#a83650');
    rect(9,7,30,3,'#e9b56c'); rect(10,10,28,2,'#52253b');
    dot(10,8,pearl); dot(38,8,pearl);
  }
  function pillar() {
    rect(5,5,38,38,ink);
    frame(6,6,36,36,'#aa8149',3); frame(8,8,32,32,'#f7d58d');
    rect(10,10,28,28,'#405370');
    frame(12,12,24,24,'#73849a',2);
    diamond(24,24,12,12,'#182a47'); diamond(24,24,9,9,'#cf9851');
    diamond(24,24,6,6,'#f4d189'); diamond(24,24,4,4,'#855c3c');
    for (const a of [10,38]) for (const b of [10,38]) dot(a,b,'#ffde84');
  }
  const thief = [
    '       kkkkkk       ',
    '     kkaaaabbkk     ',
    '    kawwaaaabbck    ',
    '   kawaaabbbbccck   ',
    '  kaaaaabbbbccccck  ',
    '  kaaabbbbbcccccck  ',
    ' kabbbkkkkkkkkkkcck ',
    ' kabkkllllllllllkck ',
    ' kbklkkkkkkkkkkklkk ',
    ' kbklkgggkkkgggklkk ',
    ' kckkkkkkkkkkkkkkck ',
    '  kcckllllllllkkck  ',
    '   kkitttttttttkk   ',
    '  kkbkiiiiiiiiibk   ',
    ' ktaabkbbbbbbbaabk  ',
    'kttkabkggggggkbabk  ',
    'kikklkkbbggbbkklkk  ',
    'kk  kkbcbkkbcbkk    ',
    '   kkbbck  kcbbkk   ',
    '   kkkkkk  kkkkkk   '
  ];
  const officer = [
    '      kkkkkkkk      ',
    '    kkrrrrrrrrkk    ',
    '   krhhrrrrrrrsrk   ',
    '  krrrreeggerrrssk  ',
    '  ksssseggggessssk  ',
    '   kggggggggggggk   ',
    '  kkkbbbbbbbbbbkkk  ',
    '   kbkkkkkkkkkkbk   ',
    '   kbellllllllebk   ',
    '   kbelkkllkklebk   ',
    '    kellllllllek    ',
    '    kkebbbbbbekk    ',
    '   kggkkkkkkkkggk   ',
    '  krrekbrggbrkerk   ',
    '  kssekrbrgbrkesk   ',
    '  kllkggggggggkllk  ',
    '  kkkkrbbggbbrkkkk  ',
    '    kkbbbkkbbbkk    ',
    '    kbbbk  kbbbk    ',
    '    kkkkk  kkkkk    '
  ];
  function sprite(rows,colors) {
    for(let j=0;j<rows.length;j++) for(let i=0;i<rows[j].length;i++) {
      const pixel=colors[rows[j][i]];
      if (pixel) rect(4+i*2,3+j*2,2,2,pixel);
    }
  }
  function actor(kind,dir,ghost=false) {
    shadow();
    if (kind==='S') {
      glow(24,22,51,ghost?'#a16aff85':'#32cfdf59');
      if(ghost) c.globalAlpha=0.76;
      sprite(thief,ghost ? {k:'#352264',a:'#e0d1ff',b:'#a17bff',c:'#774ccd',w:'#faf3ff',
        i:'#f3b1ff',t:'#fff1ff',g:'#fff',l:'#eecfff'} :
        {k:'#070f21',a:'#567299',b:'#293c62',c:'#152845',w:'#abc4df',
          i:'#1b8c9f',t:'#66fff0',g:'#ffe092',l:'#e9fbff'});
      c.globalAlpha=1;
    } else {
      sprite(officer,{k:'#100e20',r:'#d94954',h:'#ff8081',s:'#8f2943',b:'#212643',
        l:'#ffd8ad',e:'#bb7761',g:'#ffd975'});
      if (dir >= 0) {
        c.save(); c.translate(24,24); c.rotate(dir*Math.PI/2);
        poly([[-8,-19],[0,-27],[8,-19]],'#3b1c28');
        poly([[-6,-20],[0,-26],[6,-20]],'#ffb460');
        c.restore();
      }
    }
  }
  function gem() {
    shadow(); glow(24,17,55,'#ffb32750');
    rect(8,37,32,6,ink); rect(10,36,28,5,'#9fa9bb'); rect(12,35,24,3,'#f0e2bf');
    rect(14,29,20,7,'#7c8294'); rect(16,29,4,7,'#cdd5d0'); rect(23,29,5,7,'#dcab5b');
    rect(9,26,30,6,'#523c3e'); rect(10,26,28,4,'#dda35c'); rect(12,26,24,2,'#ffe7a4');
    poly([[6,11],[13,3],[35,3],[42,11],[24,27]],'#603229');
    poly([[7,11],[14,4],[34,4],[41,11],[24,26]],'#f7a922');
    poly([[7,11],[14,4],[19,4],[17,11]],'#fff9ad');
    poly([[17,11],[20,4],[28,4],[31,11]],'#fff5ae');
    poly([[28,4],[34,4],[41,11],[31,11]],'#f4ad23');
    poly([[7,11],[17,11],[24,26]],'#ffe474');
    poly([[17,11],[31,11],[24,26]],'#ffca2a');
    poly([[31,11],[41,11],[24,26]],'#ed8020');
    rect(9,10,31,2,'#fff6b3'); rect(14,4,19,2,'#ffffd8');
    star(8,6,4,'#fff7cd'); star(39,20,3,'#ffe36f');
  }
  function exit() {
    glow(24,21,63,'#31eeae61'); shadow();
    rect(5,10,38,33,ink); rect(10,5,28,35,ink); rect(15,2,18,5,ink);
    rect(8,11,32,28,'#3ab98c'); rect(12,7,24,32,'#63e4b7'); rect(16,4,16,6,'#a3ffdb');
    rect(11,13,26,27,'#0e4546'); rect(15,10,18,27,'#106055');
    rect(14,15,20,24,'#0c3f49'); rect(18,12,12,25,'#0c3f49');
    rect(7,13,2,24,'#b7ffe0'); rect(38,13,2,24,'#b7ffe0');
    rect(6,38,36,4,'#41c398'); rect(10,37,28,2,'#a9ffd0');
    rect(22,19,5,14,'#7effbc');
    for (let n=0;n<4;n++) {rect(22-n*2,16+n*2,5+n*4,2,'#aeffd0');}
    rect(7,43,34,2,'#1a765e');
  }
  function gate(echo,open,left) {
    const dark=echo?'#423066':'#1c344f';
    const hi=echo?'#e4b2ff':open?'#86f9e3':'#ffb26d';
    const mid=echo?'#9757e2':open?'#319fba':'#ca6737';
    shadow();
    glow(24,20,28,echo?'#b36dff55':'#5abdff44');
    for (const ax of [4,36]) {
      rect(ax,7,9,35,ink); rect(ax+2,10,5,30,dark);
      rect(ax+2,10,2,30,mid); rect(ax,36,9,4,mid); rect(ax+1,36,7,1,hi);
    }
    rect(3,4,42,9,ink); rect(5,5,38,5,dark); rect(4,5,40,2,hi);
    for(let a=15;a<36;a+=6) {
      const h=open?9:30;
      rect(a,12,4,h,ink); rect(a,12,3,h-2,mid); rect(a,12,1,h-2,hi);
    }
    if(!open) { rect(12,29,24,5,ink); rect(13,30,22,2,hi); }
    if(echo) {
      diamond(24,15,13,12,ink); diamond(24,15,11,10,hi);
      diamond(24,15,8,7,'#56319a'); diamond(24,15,4,4,hi);
    } else {
      rect(14,5,20,19,ink); rect(16,3,16,23,ink); rect(12,8,24,13,ink);
      rect(15,7,18,15,hi); rect(18,5,12,19,hi); rect(14,10,20,9,hi);
      rect(17,8,14,13,'#192743'); rect(19,7,10,15,'#192743');
      rect(23,9,2,7,'#fff8c7'); rect(23,14,6,2,'#fff8c7');
      rect(18,39,12,6,ink);
      for(let j=0;j<2;j++) rect(19+j*6,40,4,4,j<left?hi:'#464460');
    }
    if (open) { rect(14,34,20,1,hi); rect(18,31,12,1,mid); }
  }
  function plate(powered) {
    glow(24,27,34,'#c288ff65');
    diamond(24,29,23,15,ink); diamond(24,26,23,15,'#8f58df');
    diamond(24,25,21,13,'#eac3ff'); diamond(24,25,18,11,'#49377e');
    diamond(24,25,12,7,powered?'#fff':'#c789ff'); diamond(24,25,7,4,'#643fb3');
    star(24,14,5,'#fff0ff'); star(36,9,2,'#d589ff');
  }
  function item(tile,powered=false,turn=0,dir=-1) {
    if(tile==='S' || F.guard(tile)) actor(tile,dir);
    else if(tile==='$') gem();
    else if(tile==='X') exit();
    else if(tile==='P') plate(powered);
    else if(tile==='G') gate(true,powered);
    else if(F.clock(tile)) { const data=F.door(tile,turn); gate(false,data.open,data.left); }
  }
  function at(i,paint) {
    c.save(); c.translate(x(i)*T,y(i)*T); paint(); c.restore();
  }
  function beam(g) {
    const a=x(g.i)*T+24, b=y(g.i)*T+24;
    c.save();
    c.beginPath();
    for(const k of g.tiles) c.rect(x(k)*T,y(k)*T,T,T);
    c.clip();
    rect(0,0,W*T,H*T,'#fb914128');
    c.translate(a,b); c.rotate(g.dir*Math.PI/2);
    const grad=c.createLinearGradient(0,-16,0,-227);
    grad.addColorStop(0,'#ffb45fa8'); grad.addColorStop(1,'#fd772f25');
    poly([[0,-5],[130,-228],[-130,-228]],grad);
    for(let n=38;n<218;n+=9) {
      const width=Math.round((n-5)*.57);
      rect(-width,-n,2,4,'#ffbc6973'); rect(width,-n,2,4,'#ffbc6973');
    }
    c.restore();
    for (const k of g.tiles) at(k,()=>{
      frame(1,1,46,46,'#ffad542e');
      for (const a of [4,44]) for(const b of [4,44]) dot(a,b,'#ffba6596');
    });
  }
  function brackets(i,color) {
    at(i,()=>{
      for(let n=0;n<4;n++) {
        rect(1,1,12,3,color); rect(1,1,3,12,color);
        c.translate(T,0); c.rotate(Math.PI/2);
      }
    });
  }
  function board(canvas,cells,run=null,options={}) {
    c=canvas.getContext('2d'); c.imageSmoothingEnabled=false;
    const state=run || F.fresh(cells);
    const view=options.view || F.field(cells,state);
    const here=(fn)=>{for(let i=0;i<F.SIZE;i++) at(i,()=>fn(cells[i],i));};
    here((tile,i)=>{
      floor(i);
      if(tile==='~') rug(cells,i);
      if(tile!=='#') {
        if(cells[i-W]==='#') {
          rect(0,0,48,12,'#060f2138'); rect(0,0,48,6,'#060f2147');
        }
        if(x(i)>0 && cells[i-1]==='#') rect(0,0,6,48,'#060f2136');
        if(x(i)<W-1 && cells[i+1]==='#') rect(42,0,6,48,'#060f2136');
        if(cells[i+W]==='#') rect(0,43,48,5,'#060f2126');
      }
    });
    here((tile,i)=>{
      if(tile!=='~' || cells[i-2]==='~' || cells[i-W*2]==='~') return;
      if([-W-1,-W,-W+1,-1,1,W-1,W,W+1].every(d=>cells[i+d]==='~')) medallion();
    });
    const shade=c.createRadialGradient(W*24,H*24,90,W*24,H*24,490);
    shade.addColorStop(0,'#1e2b4a08'); shade.addColorStop(1,'#00041b5e');
    rect(0,0,W*T,H*T,shade);
    here((tile,i)=>{ if(tile==='#') stone(i,cells); });
    here((tile,i)=>{
      if(tile!=='#') return;
      const a=x(i), b=y(i), corner=(a===0||a===W-1)&&(b===0||b===H-1);
      if(corner) { pillar(); return; }
      if ((b===0||b===H-1) && (a===4||a===12)) painting(i);
      else if ((a===0||a===W-1) && (b===3||b===7)) banner();
      else if ((b===0||b===H-1) && (a===2||a===8||a===14)) lantern();
      else if ((a===0||a===W-1) && b===5) lantern();
      else if (b>0 && b<H-1 && a>1 && a<W-2 && cells[i-1]==='#' && cells[i+1]==='#'
        && cells[i+W]!=='#' && cells[i-W]!=='#' && (cells[i-2]!=='#' || a%4===0)) lantern();
    });
    for(const g of view.guards) beam(g);
    if(run && run.tape) {
      for(const i of new Set(run.tape.slice(run.turn+1))) at(i,()=>diamond(24,24,3,3,'#e4a7ff9c'));
    }
    if (options.route) for (const i of options.route) at(i,()=>diamond(24,24,4,4,'#a1fdf2d6'));
    here((tile,i)=>{
      if(tile==='S' || F.guard(tile)) return;
      if(tile==='$' && state.loot.includes(i)) {
        diamond(24,24,6,5,'#826739'); diamond(24,24,4,3,'#293951');
      } else item(tile,view.powered,state.turn);
    });
    for (const g of view.guards) at(g.i,()=>actor('guard',g.dir));
    if(run && run.tape) {
      const e=F.echoAt(run);
      at(e,()=>{
        if (e===run.pos) c.translate(7,-2);
        actor('S',0,true);
        if(cells[e]==='P') {
          rect(7,42,34,4,'#42315d'); rect(9,43,30,2,'#d7a4ff');
          star(6,23,4,'#f3d9ff'); star(42,13,3,'#e1b4ff');
        }
      });
    }
    if(state.pos>=0) {
      if(run) brackets(state.pos,view.danger.has(state.pos)?'#ff986f':'#88f4eb');
      at(state.pos,()=>actor('S'));
    }
    if(options.cursor>=0) {
      const i=options.cursor;
      if (options.brush && options.brush!==cells[i]) at(i,()=>{
        c.globalAlpha=.58;
        const t=options.brush;
        if(t==='#') stone(i,cells);
        else if(t==='.') floor(i);
        else if(t==='~') rug(cells,i);
        else item(t,false,0,F.facing.indexOf(t));
        c.globalAlpha=1;
      });
      brackets(i,run?'#b2fff7':'#ffe19a');
    }
  }
  function icon(canvas,tile) {
    c=canvas.getContext('2d'); c.clearRect(0,0,48,48);
    c.save();
    if ('#.~'.includes(tile)) {
      c.translate(4,5); c.scale(40/48,40/48);
      if(tile==='#') { stone(0,'#'); }
      else if(tile==='~') rug('~',0);
      else {
        floor(0); frame(0,0,48,48,'#52708a',2); frame(5,5,38,38,'#456582');
        diamond(24,24,12,12,'#577793'); diamond(24,24,9,9,'#314b6a');
        diamond(24,24,4,4,'#8eabc0');
      }
    } else item(tile);
    c.restore();
  }
  root.Pixels={board,icon,T};
})(globalThis);
