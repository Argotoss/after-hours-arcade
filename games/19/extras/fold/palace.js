/* A tiny orthographic paper theatre. Plane coordinates are expressed in map units. */
const Palace = (() => {
  const D = 184, G = 102, A = .94, B = .414, PI = Math.PI;
  const colors = {
    light: '#fff3d4', top: '#f5e1b8', cream:'#ffeac1', left: '#efd09b', right: '#ce9165',
    shadow: '#916048', dark: '#643d36', teal: '#126167', deep: '#07353b',
    red:'#b73726', ruby:'#872524', gold:'#e5ad51', leaf:'#1a6760'
  };
  const C = colors;
  const map = document.querySelector('#map'), sky = document.querySelector('#sky');
  const paper = document.createElement('canvas'), noise = document.createElement('canvas');
  let ctx, ratio, w, h, ox, oy, scale, geom, seed;
  const rand = () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
  const P = (x,y,z=0) => [(x-y)*A, (x+y)*B-z];
  const plane = (x,y,z,w,d) => [P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)];
  const mix = (a,b,t) => a+(b-a)*t;
  function line(a,b,color,width=1,dash=[]) {
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  }
  function poly(points,fill,stroke,width=1) {
    ctx.beginPath();ctx.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    if (fill) {ctx.fillStyle=fill;ctx.fill()}
    if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function oval(p,rx,ry,color,stroke,width=1) {
    ctx.beginPath();ctx.ellipse(p[0],p[1],Math.max(.01,rx),Math.max(.01,ry),0,0,PI*2);
    if(color){ctx.fillStyle=color;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function star(p,r,fill,arms=4,ratio=.28,turn=0) {
    const pts=[];
    for(let i=0;i<arms*2;i++) {
      const t=PI*i/arms+turn, len=i%2?r*ratio:r;
      pts.push([p[0]+Math.cos(t)*len,p[1]+Math.sin(t)*len]);
    }
    poly(pts,fill);
  }
  function box(x,y,z,w,d,h,top=C.top,left=C.left,right=C.right) {
    const a=plane(x,y,z,w,d), b=plane(x,y,z+h,w,d);
    poly([a[3],a[2],b[2],b[3]],left);
    poly([a[1],a[2],b[2],b[1]],right);
    poly(b,top);
  }
  function ring(x,y,z,r,fill,stroke,width=1,n=8,rotation=PI/8) {
    const pts=[];
    for(let i=0;i<n;i++){
      const a=i*PI*2/n+rotation;
      pts.push(P(x+Math.cos(a)*r,y+Math.sin(a)*r,z));
    }
    poly(pts,fill,stroke,width);
  }
  function mosaic(x,y,r,z,turquoise=false) {
    ring(x,y,z,r,C.cream,'#b68148',1);
    ring(x,y,z,r*.87,turquoise?'#246f6e':'#d6a35c');
    ring(x,y,z,r*.74,C.light);
    const pts=[];
    for(let i=0;i<16;i++){
      const a=PI*i/8,R=r*(i%2?.32:.68);
      pts.push(P(x+Math.cos(a)*R,y+Math.sin(a)*R,z));
    }
    poly(pts,turquoise?'#24736e':'#b98445');
    ring(x,y,z,r*.21,'#ffe7a9');
  }

  // Local wall space lets pierced arches, doors and windows follow either axis.
  function wall(x,y,z,axis,fn) {
    const p=P(x,y,z);
    ctx.save();ctx.translate(...p);
    if(axis==='x')ctx.transform(A,B,0,-1,0,0);
    else if(axis==='y')ctx.transform(-A,B,0,-1,0,0);
    else ctx.scale(1,-1);
    fn();ctx.restore();
  }
  function rect(x,y,w,h,fill) {ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
  function archPath(x,y,w,h) {
    const c=x+w/2,sh=y+h-w*.64;
    ctx.moveTo(x,y);ctx.lineTo(x,sh);
    ctx.bezierCurveTo(x,sh+w*.32,c-w*.24,y+h-w*.16,c,y+h);
    ctx.bezierCurveTo(c+w*.24,y+h-w*.16,x+w,sh+w*.32,x+w,sh);
    ctx.lineTo(x+w,y);ctx.closePath();
  }
  function arch(x,y,w,h,fill,stroke,width=1) {
    ctx.beginPath();archPath(x,y,w,h);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
  }
  function pierced(x,y,w,h,t,fill) {
    ctx.beginPath();ctx.rect(x,y,w,h);archPath(x+t,y,w-2*t,h-t*1.35);
    ctx.fillStyle=fill;ctx.fill('evenodd');
  }
  function blockShadow(x,y,z,w,d,h,opacity=.19) {
    let a=plane(x,y,z,w,d),b=plane(x+h*.45,y+h*.06,z,w,d);
    poly([a[0],a[1],b[1],b[2],b[3],a[3]],'rgba(96,51,36,'+opacity+')');
  }
  function cornice(x,y,z,w,d,f=3) {
    box(x-1,y-1,z,w+2,d+2,2,C.cream,'#b47749','#915439');
    box(x-f,y-f,z+2,w+2*f,d+2*f,4,C.light,C.cream,'#deaa72');
    box(x-f-1,y-f-1,z+6,w+2*f+2,d+2*f+2,1.4,'#ffefcc','#ffedc4','#f8ca83');
  }
  function slit(x,y,z,axis,width=9,height=20) {
    wall(x,y,z,axis,()=>{
      arch(-width/2-1,-1,width+2,height+2,'#ffeabd');
      arch(-width/2,0,width,height,C.dark);
      arch(-width/2+1.6,0,width-2,height-3,C.deep);
      rect(-width/2,0,width,1.7,'#cc8c55');
    });
  }
  function banner(x,y,z,axis,w,h) {
    wall(x,y,z,axis,()=>{
      poly([[-w/2,-1],[w/2,-1],[w/2,-h+6],[0,-h],[-w/2,-h+6]],C.ruby);
      poly([[-w/2,0],[w/2-2,0],[w/2-2,-h+8],[0,-h+3],[-w/2,-h+8]],'#cc432d');
      rect(-w/2+2,-h+7,1,h-8,C.gold);rect(w/2-4,-h+7,1,h-8,C.gold);
      star([-.5,-h*.66],w*.37,'#ffcf70');
      line([-w*.65,0],[w*.65,0],C.gold,2);
    });
  }
  function finial(p,s=1) {
    const [x,y]=p;
    line([x,y],[x,y-s*25],C.gold,1.8*s);
    oval([x,y-6*s],4*s,5*s,'#b47830');oval([x-1*s,y-7*s],3*s,4*s,'#ffda79');
    oval([x,y-15*s],2*s,2*s,'#ffd77f');
  }
  function dome(x,y,z,r,red=false) {
    const [cx,cy]=P(x,y,z);
    const palette=red?['#ee7750','#d85738','#b73726','#a52b23','#802021','#661d20']:['#63c4b1','#40ab9f','#229286','#147671','#10595c','#103f48'];
    const point=(u,t)=>{
      const a=u*PI,wide=Math.cos(t*PI*.52)*(1+.12*Math.sin(t*PI*2));
      return [cx-Math.cos(a)*wide*r, cy+Math.sin(a)*wide*r*.32-t*r*1.22];
    };
    oval([cx,cy+3],r*1.03,r*.335,'#af7647');
    oval([cx,cy],r*1.03,r*.32,'#fbd08b');
    for(let i=0;i<12;i++){
      let pts=[];
      for(let j=0;j<=16;j++)pts.push(point(i/12,j/16));
      for(let j=16;j>=0;j--)pts.push(point((i+1)/12,j/16));
      poly(pts,palette[Math.floor(i/2)],palette[Math.floor(i/2)],.65);
      for(let j=0;j<16;j++)line(point(i/12,j/16),point(i/12,(j+1)/16),'#fce5a132',.7);
      if(i>0)star(point(i/12,.15),1.85,'#f3c171');
    }
    finial([cx,cy-r*1.17],Math.max(.57,r/43));
  }
  function tower(x,y,z,size,height,red=false) {
    const s=size, roof=z+height;
    box(x,y,z,s,s,height,C.cream,C.left,C.right);
    box(x-2,y-2,z,s+4,s+4,5,C.top,'#f2d5a3','#b87d55');
    for(let i=0;i<3;i++) {
      const off=s*(i+.5)/3, ww=s*.165;
      slit(x+off,y+s,roof-s*.52,'x',ww,s*.36);
      slit(x+s,y+off,roof-s*.52,'y',ww,s*.36);
    }
    if(height>size*.96){
      for(const axis of ['x','y']){
        wall(x+(axis==='y'?s:0),y+(axis==='x'?s:0),z+8,axis,()=>{
          for(let i=0;i<3;i++){
            const l=s*(i+.17)/3,tw=s*.22;
            arch(l,0,tw,height-s*.64-8,axis==='x'?'#dca876':'#af654c');
            arch(l+1.8,0,tw-3.6,height-s*.64-12,axis==='x'?'#e7bf8c':'#bd7957');
          }
        });
      }
      // Only the lip of a string course protrudes from the wall.
      box(x-1,y+s,roof-s*.61,s+2,2,2,'#ffe5a0','#fad794','#a26344');
      box(x+s,y-1,roof-s*.61,2,s+2,2,'#e1aa6c','#fad794','#a26344');
      banner(x+s*.5,y+s+2,roof-s*.61,'x',s*.29,Math.min(58,height-s*.64-10));
    }
    for(let i=0;i<6;i++) {
      let off=(i+.5)*s/6;
      box(x+off-1.6,y+s-1,roof-4,3.2,3.5,4.5,C.cream,'#f8d59b','#bd8054');
      box(x+s-1,y+off-1.6,roof-4,3.5,3.2,4.5,C.cream,'#cc8957','#a46446');
    }
    cornice(x,y,roof,s,s);
    const t=s*.13;
    box(x+t,y+t,roof+7,s-2*t,s-2*t,10,C.cream,'#e7c090','#af6b4d');
    for(let i=0;i<5;i++){
      const off=t+(s-t*2)*(i+.5)/5;
      slit(x+off,y+s-t,roof+9,'x',s*.06,6);
      slit(x+s-t,y+off,roof+9,'y',s*.06,6);
    }
    dome(x+s/2,y+s/2,roof+18,s*.615,red);
  }
  function tree(x,y,h,z=0) {
    const [cx,cy]=P(x,y,z),r=h*.16;
    poly([P(x-6,y,z),P(x+h*.57,y+3,z),P(x+3,y+8,z)],'#70472740');
    line([cx,cy],[cx,cy-h*.35],'#79472e',3.3);
    const pts=[[cx,cy-h],[cx-r*.83,cy-h*.61],[cx-r,cy-h*.35],[cx-r*.53,cy-h*.16],[cx,cy-h*.1],[cx+r*.85,cy-h*.21],[cx+r,cy-h*.38],[cx+r*.64,cy-h*.66]];
    poly(pts,'#175753');
    poly([pts[0],pts[1],pts[2],pts[3],pts[4],[cx+1,cy-h*.56]],'#2a7970');
    poly([pts[0],pts[7],pts[6],pts[5],pts[4],[cx+1,cy-h*.56]],'#114842');
    poly([pts[0],pts[1],pts[2],[cx,cy-h*.39]],'#438f74');
    line([cx,cy-h*.1],[cx,cy-h*.89],'#b3af6280',.8);
  }
  function planter(x,y,h) {
    box(x-8,y-8,0,16,16,6,C.left,'#bf6243','#8a4538');
    box(x-9,y-9,6,18,18,3,'#70523b','#df8655','#984732');
    tree(x,y,h,9);
  }
  function rail(x,y,axis,len,z=0,h=13) {
    const X=axis==='x',n=Math.max(2,Math.round(len/11));
    const at=i=>[x+(X?len*i/n:0),y+(!X?len*i/n:0)];
    box(x,y,z,X?len+5:5,X?5:len+5,3);
    for(let i=0;i<=n;i++){
      const [a,b]=at(i);box(a,b,z+3,4,4,h-3,C.cream,C.left,'#c38b63');
    }
    box(x-1,y-1,z+h,X?len+7:6,X?6:len+7,2.4,C.light,C.left,'#bc7f51');
    for(let i of [0,n]){
      const [a,b]=at(i);box(a-1,b-1,z,6,6,h+4);
      box(a-2,b-2,z+h+4,8,8,2,C.light,'#ebc491',C.right);
    }
  }
  function stairs(x,y,z,axis,w,n,rise=3,run=5) {
    for(let i=0;i<n;i++){
      const X=axis==='x',k=n-i;
      box(x+(X?i*run:0),y+(X?0:i*run),z,X?run:w,X?w:run,k*rise,i%2?C.top:C.cream,'#d7ac76','#b47a54');
    }
  }
  function arcade(x,y,z,axis,len,h,n) {
    const X=axis==='x',q=len/n;
    for(let j=0;j<2;j++) {
      wall(x+(X?0:j*6),y+(X?j*6:0),z,axis,()=>{
        for(let i=0;i<n;i++){
          pierced(q*i,0,q,h,3.8,j?(X?C.left:'#d29e70'):'#986047');
          if(j) {
            rect(i*q-.5,0,5,4,'#fff0c8');
            rect(i*q-1,h-q*.54-7,7,3,'#ffdfaa');
          }
        }
      });
    }
    cornice(x,y,z+h,X?len:7,X?7:len,2);
  }
  function pool(x,y,r) {
    ring(x,y,0,r+4,'#cba273');
    ring(x,y,3,r+4,C.cream,'#fff0c6');
    ring(x,y,3,r,'#145e60');
    ring(x,y,3,r-3,'#31988c');
    ring(x,y,3,r*.6,null,'#75c2ae',1.8);
    ring(x,y,4,r*.38,C.left);
    ring(x,y,9,r*.38,C.cream);
    ring(x,y,9,r*.26,'#1c8783');
    const [sx,sy]=P(x,y,9);
    for(let dir of [-1,1]){
      ctx.beginPath();ctx.moveTo(sx,sy);
      ctx.quadraticCurveTo(sx+6*dir,sy-19,sx+14*dir,sy+3);
      ctx.strokeStyle='#a5e5d0';ctx.lineWidth=1;ctx.stroke();
    }
    line([sx,sy],[sx,sy-13],'#b1e6d3',1.3);
    oval([sx,sy-16],1.3,1.5,'#eefbea');
  }
  // Arches on opposite shores touch when their concertina is pressed flat.
  function bridge(x,y,axis,side,joined) {
    const X=axis==='x';
    const a=x+(X?(side?D-9:1):D/2-24), b=y+(X?D/2-24:(side?D-9:1));
    const w=X?8:48,d=X?48:8;
    box(a,b,0,w,d,3,C.light,C.left,'#bf794d');
    for(let i=0;i<2;i++) {
      wall(a+(X?i*8:0),b+(!X?i*8:0),3,X?'y':'x',()=>{
        pierced(0,0,48,46,6,i?(X?'#dbad7b':'#f6d29a'):'#92543d');
        if(i) {
          arch(5,0,38,39,null,joined?'#fff9af':'#b66138',2);
          for(let offset of [2,42]){
            rect(offset,0,4,21,joined?'#ffe9a8':'#a63626');
            rect(offset-1,18,6,3,C.gold);
            rect(offset-1,0,6,4,'#e3ac6a');
          }
          star([24,42],3,joined?'#fffbd9':C.red);
        }
      });
    }
    box(a-1,b-1,48,w+2,d+2,3,'#fee6ac','#fbd58b','#bf7351');
    box(a-2,b-2,51,w+4,d+4,2.4,joined?'#ffe084':'#bd4431','#9d3223','#7c2824');
    for(let k of [3,45]) {
      const px=a+(X?4:k),py=b+(!X?4:k);
      box(px-2,py-2,53,4,4,4,'#ffe7a7','#eaba71','#bf7a41');
    }
  }
  function gateway(x,y,open,last) {
    const cx=x+69,cy=y+69;
    blockShadow(x+17,y+17,0,92,77,118,.2);
    box(x+13,y+13,0,86,86,10,C.cream,C.left,C.right);
    box(x+15,y+15,10,75,75,7,C.top,C.left,C.right);
    stairs(x+28,y+90,0,'y',52,5,3.4,4);
    stairs(x+90,y+28,0,'x',52,5,3.4,4);
    const [u,v]=P(cx,cy,17);
    for(let sign of [-1,1]){
      const pt=(a,b)=>[u+a*sign,v-b];
      poly([pt(63,0),pt(91,-14),pt(91,83),pt(63,111)],sign<0?'#ab583d':'#e5af78');
      poly([pt(61,104),pt(90,79),pt(99,84),pt(69,113)],C.cream);
      poly([pt(61,104),pt(90,79),pt(90,75),pt(61,99)],sign<0?'#854433':'#c88450');
      for(let i=0;i<3;i++){
        const a=69+i*7;
        poly([pt(a,-2-i*3.3),pt(a+4,-4-i*3.3),pt(a+4,85-i*6.2),pt(a,88-i*6.2)],sign<0?'#873628':'#cc7545');
      }
      poly([pt(87,-14),pt(98,-9),pt(98,82),pt(87,79)],sign<0?'#ecae71':'#995337');
      poly([pt(88,-12),pt(96,-8),pt(96,-3),pt(88,-7)],C.gold);
    }
    // The central door faces the reader, set diagonally across the map.
    wall(cx,cy,17,'front',()=>{
      rect(-67,0,134,144,'#923325');
      rect(-65,0,130,147,'#df7951');
      rect(-63,0,126,144,'#b73726');
      rect(-58,0,116,139,'#812820');
      rect(-55,0,110,136,'#c6442a');
      rect(-52,0,104,133,'#a72b23');
      arch(-47,0,94,128,'#ffde91');
      arch(-44,0,88,124,'#e9b470');
      arch(-40,0,80,119,'#f9d99d');
      arch(-36,0,72,113,'#204648');
      arch(-33,0,66,108,'#0c3036','#dfa557',1.5);
      arch(-27,0,54,93,'#145352','#47847a',1);
      arch(-24,0,48,87,'#0c383e');
      arch(-18,0,36,72,'#071e28','#af8346',1.4);
      if(last && open) {
        arch(-13,0,26,52,'#0b5959','#d6a559',1);
        arch(-9,0,18,38,'#051c26','#edc17a',1);
      }
      for(let j of [-1,1]){
        for(let i=0;i<10;i++)star([j*50,8+12*i],2.2,'#eeaa5d');
        star([j*37,118],6,C.gold,8,.5);
        rect(j*58-1,0,2,138,'#e29961');
        rect(j*59-6,0,12,10,C.cream);
      }
      for(let j of [-1,1]){
        rect(j*58-4,9,8,121,j<0?'#a32a20':'#d65532');
        rect(j*58-3,9,1,121,'#e58b50');
        rect(j*58-6,129,12,4,'#ffd182');
        rect(j*58-4,133,8,4,'#e5a667');
        for(let i=0;i<13;i++)star([j*57.5,14+i*9],2.65,'#efac56',4,.48);
      }
      rect(-71,144,142,5,'#ffda92');
      rect(-74,149,148,4,'#bd743b');
      rect(-72,153,144,3,'#fff0c1');
      for(let i=-5;i<=5;i++){
        rect(i*12-3.5,156,7,5,'#dcac6a');
        poly([[i*12-3.5,161],[i*12,165],[i*12+3.5,161]],'#ffe0a2');
      }
      if(!open) {
        for(let i=-2;i<=2;i++)rect(i*10-1,0,2,42-Math.abs(i)*6,'#ac8253');
        rect(-24,20,48,3,C.gold);
      }
    });
    for(let side of [-1,1]){
      finial([u+side*63,v-157],.81);
      const qx=side<0?x+7:x+103,qy=side<0?y+103:y+7;
      tower(qx,qy,0,22,82,false);
    }
    finial([u,v-165],1.2);
    const gx=P(x+87,y+87,1);
    poly([[u-18,v],[u+18,v],[gx[0]+22,gx[1]],[gx[0]-22,gx[1]]],'#9c2c22');
    for(let i=0;i<5;i++)line([u-16-i,v+5*i],[u+16+i,v+5*i],'#eb9959',1);
  }
  function terrace(x,y,id,state) {
    const isGate=id===state.goal;
    const type=state.art[id];
    const px=x+D/2,py=y+D/2;
    if(isGate) {
      gateway(x,y,state.open,state.level===2);
      planter(x+18,y+143,50);planter(x+143,y+18,51);
      planter(x+41,y+152,29);planter(x+158,y+34,34);
    } else if(type==='dome') {
      blockShadow(x+8,y+9,0,67,66,146);
      box(x+5,y+5,0,74,74,17,C.top,C.left,C.right);
      tower(x+10,y+10,17,60,106,false);
      stairs(x+79,y+22,0,'x',36,6,2.85,5);
      stairs(x+19,y+79,0,'y',40,6,2.85,5);
      planter(x+124,y+29,68);planter(x+143,y+35,47);
      arcade(x+9,y+121,0,'x',47,40,2);
      banner(x+29,y+129,42,'x',12,26);
    } else if(type==='garden') {
      blockShadow(x+13,y+7,0,122,32,55);
      box(x+9,y+9,0,115,23,56,C.top,'#d7a672','#ac724b');
      for(let i=0;i<5;i++)slit(x+20+i*23,y+32,20,'x',12,25);
      arcade(x+8,y+50,0,'x',116,54,4);
      box(x+7,y+6,56,120,52,4,C.cream,C.left,C.right);
      for(let i=0;i<3;i++) {
        const xx=x+19+i*17;
        tree(xx,y+19,[41,62,32][i],60);
      }
      rail(x+7,y+51,'x',114,60,9);
      tower(x+126,y+8,0,37,93,true);
      banner(x+94,y+58,58,'x',15,36);
      planter(x+24,y+131,47);
      planter(x+35,y+152,60);
      pool(x+139,y+138,28);
    } else if(type==='start') {
      blockShadow(x+10,y+12,0,34,42,61);
      tower(x+13,y+14,0,34,55,true);
      planter(x+17,y+73,65);planter(x+33,y+88,44);
      planter(x+20,y+103,76);planter(x+22,y+121,51);
      pool(x+56,y+139,24);
      rail(x+12,y+168,'x',71,0,11);
      rail(x+7,y+135,'y',30,0,11);
      stairs(x+108,y+140,0,'y',42,6,2,5);
      box(x+107,y+127,0,44,13,12);
      planter(x+118,y+161,34);
    } else if(type==='water') {
      planter(x+24,y+32,66);planter(x+42,y+32,45);
      pool(x+44,y+52,30);
      planter(x+137,y+21,50);planter(x+158,y+30,70);
      arcade(x+109,y+151,0,'x',56,35,3);
      rail(x+113,y+149,'x',47,43,9);
      // A low octagonal pavilion with an open, teal-tiled roof.
      const kx=x+43,ky=y+137;
      box(kx-22,ky-22,0,44,44,5,C.light,C.left,C.right);
      for(const i of [-16,16])for(const j of [-16,16]){
        box(kx+i-2,ky+j-2,5,4,4,29);
        box(kx+i-3,ky+j-3,30,6,6,4,C.light,C.left,C.right);
      }
      cornice(kx-20,ky-20,34,40,40,1.8);
      const roof=plane(kx-21,ky-21,42,42,42),tip=P(kx,ky,60);
      poly([roof[3],tip,roof[2]],'#3b9b8c');
      poly([roof[2],tip,roof[1]],'#175b5d');
      line(roof[2],tip,'#80c9a7',1);
      finial(tip,.5);
    } else if(type==='colonnade') {
      blockShadow(x+12,y+12,0,45,144,51);
      arcade(x+50,y+11,0,'y',145,55,5);
      arcade(x+7,y+11,0,'y',145,55,5);
      box(x+5,y+9,60,54,151,4,C.cream,C.left,C.right);
      tower(x+10,y+15,64,41,50);
      rail(x+51,y+66,'y',88,64,11);
      banner(x+59,y+84,63,'y',15,37);
      stairs(x+59,y+117,0,'x',34,11,5.82,5);
      planter(x+126,y+32,64);
    } else if(type==='spire') {
      blockShadow(x+13,y+6,0,55,57,118);
      tower(x+14,y+11,0,46,107,true);
      arcade(x+69,y+31,0,'x',88,47,3);
      planter(x+24,y+126,60);
      planter(x+39,y+143,43);
      pool(x+136,y+142,27);
    } else {
      blockShadow(x+15,y+15,0,53,52,83);
      tower(x+18,y+16,0,43,63,false);
      pool(x+141,y+46,27);
      planter(x+161,y+89,69);
      planter(x+156,y+109,51);
      planter(x+157,y+127,63);
      rail(x+135,y+165,'x',32,0,12);
      rail(x+119,y+165,'x',12,0,12);
      rail(x+168,y+143,'y',21,0,12);
      stairs(x+26,y+117,0,'y',36,7,2.5,6);
      box(x+26,y+103,0,37,14,17);
    }
    if(!isGate) {
      const warm=state.visited.has(id);
      mosaic(px,py,22,1,warm);
      if(state.level>0 && warm && id!==state.pos) {
        ring(px,py,3,14,C.teal,C.gold,1.3);
        const [u,v]=P(px,py,4);
        line([u-7,v],[u-2,v+3],'#ffe2a8',2);
        line([u-2,v+3],[u+7,v-4],'#ffe2a8',2);
      }
    }
  }

  function floor(x,y,id,state) {
    box(x,y,-14,D,D,6,'#be8154','#9a6849','#724434');
    box(x,y,-9,D,D,2,'#edc586','#f9d499','#cd8e4d');
    box(x,y,-7,D,D,7,'#f8e6bf','#e3b688','#b47a56');
    // Cut-stone paving, printed border, little gilded corner tiles.
    const n=8;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const m=21.4;
      poly(plane(x+6.5+i*m,y+6.5+j*m,0,m-.5,m-.5),['#f5deb8','#fae8c6','#f4e1bc','#f9e3bc'][Math.floor(rand()*4)]);
    }
    poly(plane(x+6,y+6,.2,D-12,D-12),null,'#b98b51',1);
    poly(plane(x+10,y+10,.3,D-20,D-20),null,'#dcb77d',1);
    for(let i of [12,D-12])for(let j of [12,D-12])mosaic(x+i,y+j,6,.4);
    for(const edge of state.edges) {
      if(edge.a!==id && edge.b!==id)continue;
      const X=edge.axis==='x',second=edge.b===id;
      const u=x+(X?(second?0:D/2):D/2-15),v=y+(X?D/2-15:(second?0:D/2));
      const active=state.ready===edge.index;
      poly(plane(u,v,0,X?D/2:30,X?30:D/2),active?'#ffe59c':'#ffedcb');
      for(let k of [3,27])line(P(u+(X?0:k),v+(X?k:0)),P(u+(X?D/2:k),v+(X?k:D/2)),active?'#cc8430':'#c49354',1);
      for(let i=0;i<5;i++){
        const da=i*17+10;
        const p=P(u+(X?da:15),v+(X?15:da));
        poly([[p[0]-4,p[1]],[p[0],p[1]-2],[p[0]+4,p[1]],[p[0],p[1]+2]],active?'#c9632c':'#d7ad72');
      }
    }
  }
  function geography(state,fractions) {
    // Each canal is two rigid leaves. The midpoint drops by sin(angle) while
    // both banks close by cos(angle), preserving each leaf's actual length.
    function intervals(length,base) {
      let start=0, rooms=[], parts=[], gutters=[];
      for(let i=0;i<length;i++){
        rooms.push(start);
        parts.push({a:start,b:start+D,z:0,e:0});
        start+=D;
        if(i===length-1)break;
        const id=i+base,t=(fractions[id]||0)*PI/2,half=G/2*Math.cos(t),depth=-G/2*Math.sin(t);
        gutters.push({id,mid:start+half,depth});
        parts.push({a:start,b:start+half,z:0,e:depth,fold:id,side:0});
        parts.push({a:start+half,b:start+2*half,z:depth,e:0,fold:id,side:1});
        start+=2*half;
      }
      return {rooms,parts,gutters,size:start};
    }
    const xs=intervals(state.cols,0),ys=intervals(state.rows,state.cols-1);
    const room=id=>[xs.rooms[id%state.cols],ys.rooms[Math.floor(id/state.cols)]];
    const center=id=>{const [x,y]=room(id);return [x+D/2,y+D/2]};
    return {xs,ys,room,center};
  }

  function water(xs,ys,state) {
    for(let a of xs.parts)for(let b of ys.parts){
      if(a.fold===undefined && b.fold===undefined)continue;
      const sample=(s,t)=>P(mix(a.a,a.b,s),mix(b.a,b.b,t),mix(a.z,a.e,s)+mix(b.z,b.e,t));
      const pts=[sample(0,0),sample(1,0),sample(1,1),sample(0,1)];
      const isX=a.fold!==undefined,side=isX?a.side:b.side;
      const color=side?'#268d88':'#38a69b';
      poly(pts,color,color,.75);
      poly([pts[1],pts[2],sample(.2,.3)],'#05576520');
      if(!side)poly([pts[0],pts[3],sample(.7,.82)],'#a5ebce1c');
      if(a.fold!==undefined&&b.fold!==undefined)poly(pts,'#1c656625');
      for(let i=0;i<11;i++) {
        const x=rand()*.83,y=rand()*.83;
        line(sample(x,y),sample(x+(isX?.12:.07),y+(isX?.02:.12)),'#bcffe258',.85);
      }
      for(let item of [a,b])if(item.fold!==undefined){
        const edge=item.side?1:0;
        const across=(u,v)=>item===a?sample(u,v):sample(v,u);
        line(across(edge,0),across(edge,1),'#0c555c',3.3);
        line(across(mix(edge,1-edge,.076),0),across(mix(edge,1-edge,.076),1),'#80d4bc',1.3);
      }
    }
    const renderCrease=(g,isX)=>{
      const m=g.mid,d=g.depth,size=isX?ys.size:xs.size;
      const pt=t=>isX?P(m,t,d):P(t,m,d);
      line(pt(0),pt(size),'#136165',3.5);
      line(pt(0),pt(size),'#ffe3a2',1.55,[6,6]);
      for(let t of [16,size-16])star(pt(t),5,'#ffe1a0');
    };
    xs.gutters.forEach(g=>renderCrease(g,true));ys.gutters.forEach(g=>renderCrease(g,false));
  }
  function skyArt(state) {
    ctx=sky.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    seed=797;
    const gradient=ctx.createRadialGradient(w*.49,h*.46,0,w*.51,h*.44,Math.max(w,h)*.76);
    gradient.addColorStop(0,'#216364');gradient.addColorStop(.45,'#134547');
    gradient.addColorStop(.82,'#092b30');gradient.addColorStop(1,'#071f26');
    rect(0,0,w,h,gradient);
    for(let i=0;i<Math.round(w*h/4550);i++){
      const p=[rand()*w,rand()*h],r=rand();
      if(r>.93)star(p,1.4+rand()*2.2,'#f5da9c9b');
      else oval(p,r*.9,r*.9,'#efffea6b');
    }
    const mx=w/2-(state.rows===2?115:0)*scale,my=oy-69*scale;
    // A brass solar dial printed on the indigo backing paper.
    const r=106*scale;
    const glow=ctx.createRadialGradient(mx,my,0,mx,my,r*2.7);
    glow.addColorStop(0,'#edc47352');glow.addColorStop(.3,'#f0c3732a');glow.addColorStop(1,'#f8bc4900');
    oval([mx,my],r*2.7,r*2.7,glow);
    for(let m of [1.06,1.12,1.44])oval([mx,my],r*m,r*m,null,'#d7b57460',.85);
    for(let i=0;i<96;i++){
      const a=i/96*PI*2,pt=f=>[mx+Math.cos(a)*r*f,my+Math.sin(a)*r*f];
      line(pt(1.14),pt(i%8===0?1.38:i%4===0?1.26:1.19),'#e7c98380',i%8===0?1.2:.6);
      if(i%8===0)star(pt(1.44),3,'#e6bf78');
    }
    const sun=ctx.createLinearGradient(mx,my-r,mx,my+r);
    sun.addColorStop(0,'#ffdea0');sun.addColorStop(.62,'#e6ac5d');sun.addColorStop(1,'#dc9550');
    oval([mx,my],r,r,sun);
    for(let t=-.1;t<1;t+=.045){
      const dx=Math.sqrt(1-t*t)*r;
      line([mx-dx,my+r*t],[mx+dx,my+r*t],'#74483935',.6);
    }
    function cloud(x,y,m) {
      ctx.save();ctx.translate(x,y);ctx.scale(m,m);
      const c='#b8d7ba3d';
      for(let [a,b,d] of [[-60,5,74],[-24,11,45],[-78,0,57],[68,0,91],[-26,-5,18]])line([a,b],[d,b],c,.85);
      ctx.beginPath();ctx.moveTo(-54,0);
      ctx.bezierCurveTo(-52,-6,-49,-8,-38,-8);
      ctx.bezierCurveTo(-31,-22,-9,-18,-4,-12);
      ctx.bezierCurveTo(3,-39,36,-33,38,-13);
      ctx.bezierCurveTo(46,-17,60,-10,61,0);
      ctx.strokeStyle=c;ctx.lineWidth=.9;ctx.stroke();
      ctx.restore();
    }
    if(w>650){cloud(w*.83,h*.25,scale*1.25);cloud(w*.14,h*.69,scale);cloud(w*.32,h*.29,scale*.86)}
    for(let [x,y,m] of [[.66,.225,1.2],[.69,.195,.84],[.704,.24,.68],[.262,.43,.84],[.236,.41,.62]]){
      const u=x*w,v=y*h,s=scale*m;
      ctx.beginPath();ctx.moveTo(u-13*s,v-3*s);
      ctx.quadraticCurveTo(u-4*s,v-5*s,u,v+2*s);
      ctx.quadraticCurveTo(u+3*s,v-6*s,u+14*s,v-8*s);
      ctx.quadraticCurveTo(u+5*s,v-4*s,u,v+5*s);
      ctx.quadraticCurveTo(u-6*s,v-2*s,u-13*s,v-3*s);
      ctx.fillStyle='#ffebbaac';ctx.fill();
    }
    // A small deterministic dither tile gives the sky its matte paper finish.
    noise.width=136;noise.height=136;
    const grain=noise.getContext('2d'),image=grain.createImageData(136,136);
    for(let i=0;i<image.data.length;i+=4){
      const v=rand()>.5?255:0;
      image.data[i]=v;image.data[i+1]=v;image.data[i+2]=v;image.data[i+3]=Math.floor(rand()*10);
    }
    grain.putImageData(image,0,0);
    rect(0,0,w,h,ctx.createPattern(noise,'repeat'));
  }
  function resize(state) {
    w=map.clientWidth;h=map.clientHeight;ratio=Math.min(2,window.devicePixelRatio||1);
    for(const c of [map,paper,sky]){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio)}
    const sizeX=state.cols*D+(state.cols-1)*G,sizeY=state.rows*D+(state.rows-1)*G;
    const narrow=w/h<=1.1||w<700&&h>w,short=h<=590&&w>h;
    const chapter=document.querySelector('.chapter').getBoundingClientRect();
    const foot=document.querySelector('footer').getBoundingClientRect();
    const top=narrow?Math.min(chapter.bottom+10,h*.37):short?8:h*.064;
    const low=foot.top-10;
    const mapHeight=(sizeX+sizeY)*B+212;
    const margin=short?39:w<600?18:50;
    scale=Math.min((w-margin*2)/((sizeX+sizeY)*A), (low-top-margin*.82)/mapHeight);
    scale=Math.max(.12,scale);
    oy=top+212*scale+(low-top-margin*.82-mapHeight*scale)*.46;
    skyArt(state);
  }
  function build(state,fractions) {
    seed=4009;
    geom=geography(state,fractions);
    const {xs,ys,room}=geom;
    ox=w/2-(xs.size-ys.size)*A*scale/2;
    const full=(state.cols+state.rows)*D+(state.cols+state.rows-2)*G;
    const rise=(full-xs.size-ys.size)*B*.56;
    const offsetY=oy+rise*scale;
    const toScreen=pt=>[ox+pt[0]*scale,offsetY+pt[1]*scale];
    geom.screen=toScreen;
    geom.offsetY=offsetY;
    ctx=paper.getContext('2d');ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,paper.width,paper.height);
    ctx.setTransform(ratio*scale,0,0,ratio*scale,ratio*ox,ratio*offsetY);
    ctx.lineJoin='round';ctx.lineCap='round';
    const shadow=plane(0,0,-42,xs.size,ys.size);
    for(let n=0;n<10;n++){
      const pts=shadow.map(([x,y])=>[x+(n-2)*(x-(xs.size-ys.size)*A/2)/95,y+(n-2)*(y-(xs.size+ys.size)*B/2)/115]);
      poly(pts,'#00192011');
    }
    water(xs,ys,state);
    const order=Array.from({length:state.cols*state.rows},(_,i)=>i);
    order.sort((a,b)=>{const [x,y]=room(a),[u,v]=room(b);return x+y-u-v});
    for(let id of order)floor(...room(id),id,state);
    const tabs=[];
    const stick=(g,isX)=>{
      const p=isX?P(g.mid,ys.size,g.depth*.47-4):P(xs.size,g.mid,g.depth*.47-4);
      const length=Math.max(43,32/scale);
      const q=[p[0]+(isX?-1:1)*length*.72,p[1]+length*.86];
      line(p,q,'#f8d78e',1.45/Math.max(.7,scale));
      oval(p,3,3,'#ffe5a0');
      tabs[g.id]=toScreen(q);
    };
    xs.gutters.forEach(g=>stick(g,true));ys.gutters.forEach(g=>stick(g,false));
    for(let id of order){
      const [x,y]=room(id);
      const edges=state.edges.filter(e=>e.a===id||e.b===id);
      for(let e of edges)if(e.b===id)bridge(x,y,e.axis,false,e.index===state.ready);
      terrace(x,y,id,state);
      for(let e of edges)if(e.a===id)bridge(x,y,e.axis,true,e.index===state.ready);
    }
    // Put the paper grain on the cut silhouette only.
    ctx.save();ctx.globalCompositeOperation='source-atop';ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.globalAlpha=.72;rect(0,0,w,h,ctx.createPattern(noise,'repeat'));ctx.restore();
    geom.tabs=tabs;
    return tabs;
  }
  function visitor(x,y,z,time,progress,dir) {
    const [u,v]=P(x,y,z);
    const size=Math.max(.98,Math.min(1.65,.84/scale));
    const f=mix(size,.77,Math.pow(Math.sin(progress*PI),8));
    ctx.save();ctx.translate(u,v);ctx.scale(f*dir,f);
    const t=time*.003,stride=progress?Math.sin(progress*PI*9):0;
    oval([2,0],14,5,'#582c2860');
    if(!progress) {
      oval([0,0],20,8,null,'#fff2bc',2);
      oval([0,0],17,6.6,null,'#c77d39',1.3);
    }
    ctx.translate(0,-Math.abs(stride)*2);
    for(let i of [-1,1]) {
      line([3*i,-10],[3*i+stride*3*i,-2],'#401f21',4);
      oval([3*i+stride*3*i+1,-1.7],3.1,1.7,'#311c20');
    }
    const s=Math.sin(t*1.8)*2;
    poly([[-3,-29],[-17,-25],[-25,-28+s],[-37,-23+s],[-30,-23+s],[-35,-16+s],[-24,-21+s],[-12,-18],[-3,-23]],'#a12324');
    poly([[-3,-29],[-17,-25],[-25,-28+s],[-37,-23+s],[-26,-25+s],[-17,-22]],'#ff7451');
    poly([[-4,-28],[-12,-7],[-2,-4],[12,-7],[6,-26]],'#851f20');
    poly([[-4,-28],[-12,-8],[-1,-6],[2,-25]],'#d33425');
    poly([[2,-26],[-1,-6],[8,-9],[6,-25]],'#b2231d');
    poly([[-4,-27],[-11,-10],[-5,-14],[0,-25]],'#f05739');
    line([-9,-10],[-2,-8],'#fdb855',1.4);line([-2,-8],[9,-11],'#e29435',1.25);
    oval([0,-34],9.2,10.8,'#542b25');
    oval([2,-34],8.3,9.3,'#ffe1ac');
    oval([5.4,-34],4.8,6.6,'#623934');
    oval([6.7,-35.4],1.15,1.25,'#ffdf95');
    poly([[-10,-37],[-8,-43],[-3,-47],[5,-46],[10,-40],[7,-37],[-4,-34]],'#fff4d5');
    poly([[-10,-37],[6,-40],[11,-39],[1,-35],[-9,-33]],'#e3af71');
    poly([[-8,-35],[-4,-33],[-6,-26],[-11,-22]],'#ffe0a6');
    poly([[-10,-29],[6,-28],[10,-30],[6,-24],[-6,-23]],'#ea4931');
    line([-5,-24],[4,-25],'#ffb355',1.5);
    ctx.restore();
  }
  // The last door contains a true reduced impression of the first map.
  const miniature=document.createElement('canvas');
  function remember(){
    const a=geom.screen(P(0,geom.ys.size)), b=geom.screen(P(geom.xs.size,0));
    const top=geom.screen([0,-199])[1], bottom=geom.screen(P(geom.xs.size,geom.ys.size,-20))[1];
    miniature.width=780;miniature.height=458;
    miniature.getContext('2d').drawImage(map,a[0]*ratio,top*ratio,(b[0]-a[0])*ratio,(bottom-top)*ratio,0,0,780,458);
  }
  function innerPalace(x,y,factor) {
    ctx.save();ctx.translate(x,y);ctx.scale(factor,factor);
    ctx.scale(1,-1);
    arch(-120,-92,240,189,'#912f25','#d6a050',1.8);
    arch(-111,-92,222,181,'#d58b45','#f4bd6f',1.5);
    arch(-106,-92,212,176,'#0e3336','#fbe4ab',2);
    arch(-98,-92,196,166,'#17464b','#609185',1);
    for(let i=0;i<30;i++) {
      const px=80*Math.sin(i*15),py=19*Math.cos(i*13)+20;
      star([px,py],i%4?1:2.4,'#ffeab2');
    }
    oval([0,24],29,29,'#eab15f');
    oval([0,24],34,34,null,'#d4ab69',.7);
    ctx.scale(1,-1);
    ctx.drawImage(miniature,-109,-39,218,128);
    for(let j of [-1,1]){
      const x=j*133;
      line([x,-12],[x,68],'#d09f5b',.85);
      star([x,-21],6,'#efbf74');
      star([x,76],3,'#efbf74');
    }
    line([-149,93],[149,93],'#e8c17a',1.4);
    line([-124,97],[124,97],'#e8c17a',.6);
    ctx.restore();
  }
  function inside(canvas){
    ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
    innerPalace(320,199,2);
  }
  function paint(state,clock,move,completion=0) {
    ctx=map.getContext('2d');ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,map.width,map.height);
    ctx.drawImage(paper,0,0);
    ctx.setTransform(ratio*scale,0,0,ratio*scale,ratio*ox,ratio*geom.offsetY);
    const {room,center}=geom;
    const [gu,gv]=room(state.goal);
    const p=P(gu+69,gv+69,81);
    const phase=clock*.002;
    const r=state.open?16+Math.sin(phase)*1.5:10;
    const glow=ctx.createRadialGradient(...p,1,...p,r*2.6);
    glow.addColorStop(0,'#fff5b9c9');glow.addColorStop(1,'#ffcb5400');
    oval(p,r*2.6,r*2.6,glow);
    star(p,r*1.12,'#ffc752',4,.3,PI/4);
    star(p,r*1.34,state.open?'#fff5c3':'#e6b568');
    oval(p,r*.22,r*.22,'#fffdf0');
    if(state.open)for(let i=0;i<10;i++){
      const t=(phase*.18+i*.1)%1;
      star([p[0]+Math.cos(i*13.72+phase*.6)*26,p[1]+34-t*78],Math.sin(t*PI)*2.1,'#ffe69d');
    }
    if(state.level>0){
      for(let i=0;i<state.art.length;i++){
        if(state.visited.has(i)||i===state.goal)continue;
        const [x,y]=center(i),[u,v]=P(x,y,19+Math.sin(phase+i)*2);
        oval([u,v],10,10,'#983625','#ffe8a8',1.7);
        star([u,v],8.5,'#ffdc89',4,.48);
        oval([u,v],2.4,2.4,'#a13925');
      }
    }
    let [x,y]=center(state.pos),z=2,dir=1,t=0;
    if(move){
      const [u,v]=center(move.to);
      t=move.t;
      dir=(u-x)-(v-y)<0?-1:1;
      x=mix(x,u,t);y=mix(y,v,t);z+=Math.sin(t*PI)*3;
    }
    if(completion){x-=completion*23;y-=completion*23;z+=completion*17}
    ctx.save();ctx.globalAlpha=1-Math.pow(completion,3);
    visitor(x,y,z,clock,t,dir);ctx.restore();
    if(move&&Math.abs(t-.5)<.31){
      // The nearer jamb covers the traveler while they pass under the lintel.
      const e=state.edges.find(edge=>
        (edge.a===state.pos&&edge.b===move.to)||(edge.b===state.pos&&edge.a===move.to));
      if(e){
        const X=e.axis==='x',axis=X?x:y;
        for(const id of [e.a,e.b]){
          const [a,b]=room(id),farSide=id===e.a;
          if(axis<(X?a:b)+(farSide?D-1:9))bridge(a,b,e.axis,farSide,true);
        }
      }
    }
    if(completion){
      const radius=190*completion;
      oval(p,radius,radius,'#fff1c325','#ffe5a9',1.5);
      star(p,radius*.61,'#ffdb7555');
      if(state.level===2&&completion>.12){
        const t=Math.min(1,(completion-.12)*1.6);
        ctx.setTransform(ratio,0,0,ratio,0,0);
        const [u,v]=geom.screen(p);
        ctx.globalAlpha=t;
        rect(0,0,w,h,'#09272ddd');
        innerPalace(mix(u,w/2,t),mix(v,h/2,t),.12+t*Math.min(w/355,h/353,2.2));
        ctx.globalAlpha=1;
      }
    }
  }
  function waypoint(id,z=2){return geom.screen(P(...geom.center(id),z))}
  function hit(id,x,y) {
    const [u,v]=waypoint(id,0);
    return Math.abs(x-u)/(A*D*scale)+Math.abs(y-v)/(B*D*scale)<1.07;
  }
  return {resize,build,paint,waypoint,hit,remember,inside};
})();
