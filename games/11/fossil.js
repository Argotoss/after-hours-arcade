/* The clockwork king. (x,y) is the centre of five floor tiles.
   The caller supplies simulation seconds and idle, roar or dark. */
(function(root) {
'use strict';

const ivory = {
  ink:'#0b0d21', deep:'#252139', patina:'#554150', shade:'#a27a61',
  bone:'#e2ba80', light:'#ffe7ac', white:'#fff8d8', copper:'#86412d',
  bronze:'#c16d34', gold:'#efa943', glint:'#ffe693', glass:'#50dfd0',
  enamel:'#17515a', spark:'#ceffff', ruby:'#fa5571'
};
const unlit = {
  ink:'#090c1d', deep:'#17192d', patina:'#323049', shade:'#48455a',
  bone:'#68677a', light:'#8c8a93', white:'#a8a8ad', copper:'#392b3a',
  bronze:'#56404a', gold:'#75554b', glint:'#9d7960', glass:'#35606b',
  enamel:'#182b3d', spark:'#507781', ruby:'#75394d'
};
const {cos,sin,round,abs,max,min,PI}=Math;

// Rotate about the parent joint in continuous space. Snap only at the raster.
function joint(p,x,y,turn=0) {
  const c=cos(p.a),s=sin(p.a);
  return {x:p.x+x*c-y*s,y:p.y+x*s+y*c,a:p.a+turn};
}

function draw(ctx,x,y,t=0,mode='idle') {
  const dark=mode==='dark', roar=mode==='roar';
  const {ink,deep,patina,shade,bone,light,white,copper,bronze,gold,glint,glass,enamel,spark,ruby}=dark?unlit:ivory;
  const beat=dark?0:sin(t*2.7), shake=roar?sin(t*49):0;
  const wind=dark?0:t*(roar?5.8:1.1);
  ctx.save();
  ctx.translate(round(x),round(y));

  function rect(u,v,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(round(u),round(v),w,h);
  }
  function dot(p,color,w=1) {
    const d=w>>1;
    rect(p.x-d,p.y-d,w,w,color);
  }
  function line(a,b,color,w=1) {
    const x0=round(a.x),y0=round(a.y),dx=round(b.x)-x0,dy=round(b.y)-y0;
    const n=max(abs(dx),abs(dy),1),d=w>>1;
    ctx.fillStyle=color;
    for(let i=0;i<=n;i++) ctx.fillRect(x0+round(dx*i/n)-d,y0+round(dy*i/n)-d,w,w);
  }
  function chain(points,color,w=1) {
    for(let i=1;i<points.length;i++) line(points[i-1],points[i],color,w);
  }
  function glow(u,v,r,ry,color,strength) {
    if(dark) return;
    ctx.save();
    ctx.translate(u,v);
    ctx.scale(1,ry/r);
    const g=ctx.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    ctx.globalAlpha*=strength;
    rect(-r,-r,2*r,2*r,g);
    ctx.restore();
  }
  function pin(p,large=false) {
    const u=round(p.x),v=round(p.y);
    if(large) {
      rect(u-2,v-1,5,3,ink);rect(u-1,v-2,3,5,ink);
      rect(u-1,v-1,3,3,copper);rect(u-1,v-1,3,1,gold);
      rect(u-1,v,1,1,bronze);rect(u,v,1,1,glint);
    } else {
      rect(u-1,v-1,3,3,copper);rect(u-1,v-1,2,2,gold);rect(u-1,v-1,1,1,glint);
    }
  }
  function wheel(p,r,phase) {
    const u=round(p.x),v=round(p.y);
    for(let i=0;i<10;i++) {
      const a=phase+PI*i/5;
      const q={x:u+cos(a)*r,y:v+sin(a)*r};
      dot(q,ink,3);dot(q,i<5?bronze:gold,2);
    }
    for(let i=1-r;i<r;i++) {
      const k=round(Math.sqrt((r-.4)**2-i*i));
      rect(u-k,v+i,k*2+1,1,i<0?glint:bronze);
      if(k>1 && abs(i)<r-1) rect(u-k+1,v+i,k*2-1,1,deep);
    }
    for(let i=0;i<4;i++) {
      const a=phase+i*PI/2;
      line(p,{x:u+cos(a)*(r-1),y:v+sin(a)*(r-1)},gold);
    }
    pin(p);
  }

  // Chamfered black brass, with a turquoise inlay and a cut jewel in the lock.
  function plinth() {
    rect(-65,4,130,5,'#07091c88');rect(-69,2,138,5,'#07091c77');
    rect(-66,0,132,8,ink);rect(-68,5,136,2,ink);
    rect(-66,5,132,2,copper);rect(-64,5,128,1,bronze);
    rect(-64,0,128,5,patina);rect(-63,1,126,4,deep);
    for(const s of [-1,1]) {
      const left=s<0?-61:9;
      rect(left,2,53,2,ink);rect(left,2,53,1,enamel);
      rect(left+12,2,28,1,patina);
      for(const d of [14,39,58]) {
        const u=s*d;
        rect(u-1,0,3,5,copper);rect(u-1,1,2,3,bronze);rect(u-1,1,1,2,glint);
      }
    }
    rect(-63,-7,126,1,ink);rect(-66,-6,132,2,ink);rect(-68,-4,136,5,ink);
    rect(-62,-6,124,1,bronze);rect(-65,-5,130,2,patina);rect(-67,-3,134,3,copper);
    rect(-64,-4,128,2,deep);rect(-66,-2,132,1,gold);rect(-64,-1,128,1,bronze);
    rect(-53,-2,106,1,bronze);rect(-26,-2,48,1,gold);
    for(const s of [-1,1]) {
      const u=s*55;
      rect(u-7,-5,15,2,ink);rect(u-5,-5,11,1,glass);rect(u-2,-5,5,1,spark);
      rect(s*63-2,-2,5,1,glint);
      glow(u,-6,15,7,glass,.22);
    }
    for(let i=-3;i<=3;i++) {
      const w=8-abs(i)*2;
      rect(-w,i+2,2*w+1,1,ink);rect(1-w,i+2,2*w-1,1,i<0?gold:copper);
    }
    rect(-4,1,9,3,deep);rect(-2,0,5,5,enamel);
    rect(-2,2,5,1,glass);rect(0,0,1,5,glass);rect(-1,1,2,2,spark);
    glow(0,2,8,5,glass,.22);
  }
  function mount(u,top) {
    rect(u-2,top,4,-4-top,ink);rect(u-1,top,2,-4-top,copper);
    rect(u-1,top,1,-5-top,bronze);
    for(const v of [top+2,-9]) {
      rect(u-2,v,4,2,copper);rect(u-2,v,4,1,gold);
    }
    rect(u-4,-6,8,2,ink);rect(u-3,-7,6,2,bronze);rect(u-2,-7,3,1,glint);
  }

  // The heel and toes stay on their stops while the crank rocks the pelvis.
  function leg(hip,far) {
    const heel={x:far?-2:-22,y:far?-10:-9,a:0};
    const foot=joint(heel,far?5:3,far?4:5);
    // Intersect the femur and shin arcs, taking the forward-facing knee.
    const femur=far?13.4:9.5, shin=far?8.6:15.8;
    const dx=heel.x-hip.x,dy=heel.y-hip.y,d2=dx*dx+dy*dy;
    const along=(femur*femur-shin*shin+d2)/(2*d2);
    const across=Math.sqrt(max(0,femur*femur/d2-along*along));
    const knee={x:hip.x+dx*along+dy*across,y:hip.y+dy*along-dx*across,a:0};
    const shaft=far?shade:bone, edge=far?bone:white;
    const bones=[hip,knee,heel,foot];
    chain(bones,ink,5);chain(bones,far?patina:shade,3);
    chain(bones,shaft,2);
    line(joint(hip,0,-1),joint(knee,0,-1),edge);
    line(joint(knee,-2,-1),joint(heel,-1,-1),edge);
    line(joint(knee,0,1),joint(heel,1,1),far?copper:bronze);
    line(joint(heel,0,-1),joint(foot,0,-1),edge);
    pin(knee,true);pin(heel,true);
    const u=foot.x,v=foot.y;
    rect(u-2,v-1,12,3,ink);rect(u-1,v-1,9,2,shaft);
    rect(u-1,v-2,4,1,edge);rect(u+4,v-1,4,1,edge);
    for(let i=0;i<3;i++) {
      rect(u+3*i+2,v,1,2,ink);rect(u+3*i+3,v,2,1,edge);
    }
    rect(u+9,v+1,2,1,far?shade:light);
  }

  function drawTail(hip) {
    const links=[[0,-4],[-4,0],[-4,1],[-4,1],[-4,1],[-4,2],[-4,2],[-4,2],
      [-4,2],[-4,1],[-4,1],[-4,0],[-4,-1],[-3,-2],[-2,-2]];
    const tail=[];
    let p=hip;
    for(let i=0;i<links.length;i++) {
      const sway=dark?0:sin(t*(roar?9:2.7)-i*.24)*(roar ? .021 : .009);
      p=joint(p,links[i][0],links[i][1],sway);
      tail.push(p);
    }
    // The sliding brass support follows the seventh caudal vertebra.
    mount(-40,round(tail[7].y)-1);
    for(let i=1;i<tail.length;i++) {
      const a=tail[i-1],b=tail[i];
      line(a,b,ink,i<6?5:i<11?4:3);
      if(i<10) {
        const spine=joint(b,1,-max(2,5-i*.36));
        line(b,spine,ink,3);line(b,spine,bone);
        if(i<7) line(b,joint(b,-1,3),shade);
      }
    }
    for(let i=1;i<tail.length;i++) {
      const a=tail[i-1],b=tail[i];
      line(a,b,shade,i<6?3:2);line(joint(a,0,-1),joint(b,0,-1),light);
      if(i<11) {
        dot(b,i%3===0?bronze:bone,i<7?3:2);
        dot(joint(b,-1,-1),white);
        dot(joint(b,1,0),i%3===0?gold:patina);
      } else dot(b,white);
    }
  }

  // Twin sets of ribs wrap around the drive, leaving air between the bones.
  function trunk(hip) {
    const at=(u,v)=>joint(hip,u,v);
    const vertebrae=[[0,-4],[4,-6],[8,-7],[12,-8],[16,-8],[20,-8],
      [24,-7],[28,-6],[32,-4]].map(([u,v])=>at(u,v));
    const ribs=[];
    for(let i=0;i<6;i++) {
      const u=7+i*4, v=[-6,-7,-8,-8,-7,-6][i];
      const curl=beat*.45, length=[9,12,14,15,14,11][i]+curl;
      const sweep=3-i*.8;
      const far=[at(u+1,v),at(u+4,v+4),at(u+4,v+length-3),at(u+1,v+length)];
      chain(far,ink,3);chain(far,patina);
      ribs.push([at(u,v),at(u-2,v+4),at(u-2+curl,v+length-4),
        at(u+sweep-2,v+length-1),at(u+sweep,v+length)]);
    }
    line(at(3,0),at(31,-3),ink,4);line(at(3,0),at(31,-3),copper,2);
    line(at(2,1),at(30,-2),gold);
    const axle=at(19,0);
    wheel(axle,5,wind);wheel(at(26,-2),3,-wind*5/3);
    glow(axle.x,axle.y,13,9,gold,.19);
    line(at(13,5),at(21,7),ink,3);line(at(21,7),at(28,5),ink,3);
    line(at(13,5),at(21,7),shade);line(at(21,7),at(28,5),bone);
    for(const rib of ribs) {
      chain(rib,ink,3);chain(rib,bone,2);chain(rib,light);
      dot(rib[1],white);dot(rib[4],shade);
    }
    chain(vertebrae,ink,5);
    for(let i=0;i<vertebrae.length;i++) {
      const q=vertebrae[i], tip=joint(q,i<4?-1:0,-[4,5,5,5,4,4,4,3,3][i]);
      line(q,tip,ink,4);line(q,tip,shade,2);line(q,tip,light);
      dot(tip,white);
    }
    chain(vertebrae,shade,3);
    for(const q of vertebrae) {
      dot(joint(q,0,-1),bone,3);dot(joint(q,-1,-2),white,2);
      dot(joint(q,1,0),light);dot(joint(q,2,0),patina);
    }
    const blade=[at(22,-6),at(27,-4),at(31,1),at(33,0)];
    chain(blade,ink,4);chain(blade,shade,3);chain(blade,light,2);
  }

  function pelvis(hip) {
    const rim=[[-8,-3],[-5,-6],[1,-6],[6,-4],[4,1],[1,4],[-4,3],[-8,-3]]
      .map(([u,v])=>joint(hip,u,v));
    chain(rim,ink,5);chain(rim,shade,3);chain(rim,bone,2);
    chain(rim.slice(0,4),white);
    line(joint(hip,-7,-2),joint(hip,-2,2),light);
    wheel(hip,4,-wind*.65);
    pin(hip,true);
  }

  function arm(shoulder,far) {
    const q=joint(shoulder,0,0,(roar?-.5+shake*.09:beat*.07)+(far?-.38:.18));
    const elbow=joint(q,2,5,.1*beat),wrist=joint(elbow,5,-1,roar ? .4 : 0);
    const forelimb=[q,elbow,wrist];
    chain(forelimb,ink,4);chain(forelimb,far?shade:bone,2);
    chain(forelimb,far?bone:light);
    for(const d of [0,2]) {
      const claw=[wrist,joint(wrist,2,d),joint(wrist,3,d+1)];
      chain(claw,ink,2);chain(claw,far?shade:white);
    }
    pin(elbow);pin(shoulder,true);
  }

  // Inverse-sample the carved plates. Each destination pixel gets exactly one
  // source texel, even when the lower jaw swings through a steep angle.
  const pigments={
    '#':ink,d:deep,h:patina,s:shade,o:bone,l:light,w:white,
    c:copper,b:bronze,g:gold,'+':glint,r:ruby
  };
  function plate(p,u,v,rows) {
    const c=cos(p.a),s=sin(p.a);
    const w=rows[0].length,h=rows.length;
    const center=joint(p,u+(w-1)/2,v+(h-1)/2);
    const rx=(abs(c)*w+abs(s)*h)*.5,ry=(abs(s)*w+abs(c)*h)*.5;
    const left=round(center.x-rx),right=round(center.x+rx);
    const top=max(-47,round(center.y-ry)),bottom=round(center.y+ry);
    for(let j=top;j<=bottom;j++) {
      let start=left,last;
      for(let i=left;i<=right+1;i++) {
        const a=round((i-p.x)*c+(j-p.y)*s)-u;
        const b=round((j-p.y)*c-(i-p.x)*s)-v;
        const color=i>right||b<0||b>=h?undefined:pigments[rows[b][a]];
        if(color!==last) {
          if(last) rect(start,j,i-start,1,last);
          start=i;last=color;
        }
      }
    }
  }

  function steam(head) {
    const vent=joint(head,20,-5);
    for(let i=0;i<5;i++) {
      const f=(t*1.9+i*.2)%1, r=f<.24?1:f<.62?2:3;
      const u=min(66,round(vent.x+4+f*8+sin(i*3+f*4)));
      const v=round(vent.y-1-(vent.y+41)*f*f+sin(i*4+f*5));
      ctx.save();
      ctx.globalAlpha*=(1-f)*.82;
      rect(u-r,v-1,2*r+1,2,'#90d4d7');rect(u-r+1,v-r,2*r-1,r,'#dfefdf');
      rect(u+r,v-r-1,1,1,spark);
      ctx.restore();
    }
  }

  function neck(hip) {
    const base=joint(hip,31,-4,roar?-.065:beat*.025);
    const bend=joint(base,6,-3,roar ? .045 : beat*.025);
    const atlas=joint(bend,5,0);
    const head=joint(atlas,4,3);
    head.a+=dark ? .23 : roar ? -.105+.03*shake : .045+.025*beat;
    const row=[base,joint(base,3,-2),bend,joint(bend,3,0),atlas,head];
    chain(row,ink,6);chain(row,copper,4);chain(row,gold,2);
    for(const q of row) {
      const tip=joint(q,0,-3);
      line(q,tip,ink,4);line(q,tip,bone,2);dot(tip,white,2);
      dot(joint(q,0,1),shade,3);dot(q,light,2);
    }
    const gape=dark ? .025 : roar ? .64+.085*sin(t*16)+.025*shake : .025+.028*(1+beat);
    const jaw=joint(head,0,0,gape);
    const topLink=joint(head,2,-3), lowerLink=joint(jaw,6,3);
    line(topLink,lowerLink,ink,4);line(topLink,lowerLink,bronze,2);
    line(topLink,lowerLink,glint);
    plate(jaw,-2,-1,mandible);
    plate(head,-4,-11,cranium);
    pin(head,true);
    const eye=joint(head,4,-6);
    if(!dark) {
      const fire=roar?'#ff7337':glass;
      glow(eye.x,eye.y,roar?10:6,roar?8:6,fire,roar ? .65 : .42);
      if(!roar && t%5.3>5.16) rect(eye.x-1,eye.y,3,1,gold);
      else {
        dot(eye,fire,3);dot(joint(eye,1,0),deep,2);dot(joint(eye,0,-1),spark);
        if(roar) dot(joint(eye,-1,1),glint);
      }
    } else dot(eye,bronze,2);

    const seat=joint(head,4,-10,roar ? .11*sin(t*19) : -.09);
    plate(seat,-5,-6,crown);
    if(roar) steam(head);
  }

  const hip={
    x:-12+shake*.65,
    y:-22-.62*beat+(roar ? .46*cos(t*43) : 0),
    a:dark ? .035 : roar ? -.028+.012*shake : -.019*beat
  };
  plinth();
  mount(13,-19);
  glow(-6,-20,42,20,glint,.085);
  leg(joint(hip,3,-1),true);
  arm(joint(hip,33,-1),true);
  drawTail(hip);
  trunk(hip);
  leg(hip,false);
  pelvis(hip);
  arm(joint(hip,31,1),false);
  neck(hip);
  ctx.restore();
}

const cranium=[
  '...#######...................',
  '.##wwwwwww####...............',
  '#wwllloolllwww#######........',
  '#lllo######olllwwwwww######..',
  '#lob#ddddd##ollloollllwwwww#.',
  '#lo##d####d#ol##hoollos##sll#',
  '#oo##d####d#l#dd#soloo###ool#',
  '.#lo##ddd##lo#ddd#solllllllo#',
  '.#woo#####lol#####ooosooooos#',
  '..#llloosoollllllwwwlllllll#.',
  '..#soollloosssosssosssosso#..',
  '..#hosso#ll#wl#wl#ll#wl#wl#..',
  '...###..#l##w##l##l##w##l#...',
  '........#..#l..#..#..l..#....',
  '...........#.........#.......'
];
const mandible=[
  '.###.......................',
  '#lol#......................',
  '#wllo##...#...#...#...#..#.',
  '.#olll###lw##lw##lw##lw#lw#',
  '..#sooooolllooooolllllllll#',
  '...##ssssssooooooooossoo##.',
  '.....######sssssssss####...',
  '...........#########.......'
];
const crown=[
  '.....+.....',
  '+...#g#...+',
  'gg.#g+g#.gg',
  '#+ggbrbgg+#',
  '.bggrrrggb.',
  '.#cbbgbbc#.',
  '.#++++ggg#.'
];

root.Fossil={draw};
})(globalThis);
