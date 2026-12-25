'use strict';

function randomStream(seed) {
  let n=seed>>>0;
  return () => {
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return n/4294967296;
  };
}

// The expensive sky and valley are painted once per night and window size.
const Landscape = (() => {
  const tau=Math.PI*2;
  let c,w,h,rnd,scale,base,key;
  const noise = new Float32Array(256*256);
  const seeded=randomStream(120248);
  for(let i=0;i<noise.length;i++) noise[i]=seeded();
  function cloud(x,y) {
    let a=Math.floor(x),b=Math.floor(y);
    let u=x-a,v=y-b;
    u=u*u*(3-2*u); v=v*v*(3-2*v);
    let i=(a&255)+((b&255)<<8),j=((a+1)&255)+((b&255)<<8);
    return (noise[i]*(1-u)+noise[j]*u)*(1-v)+(noise[(i+256)&65535]*(1-u)+noise[(j+256)&65535]*u)*v;
  }
  function fbm(x,y) {
    let z=0,m=.5;
    for(let i=0;i<6;i++) {
      z+=m*cloud(x,y);
      const old=x;
      x=1.79*x+1.01*y+47; y=1.79*y-1.01*old+26; m*=.55;
    }
    return z;
  }
  function line(x1,y1,x2,y2,color,width=1) {
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function poly(points,fill,stroke,width=1) {
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
  }
  function rect(x,y,r,b,fill){c.fillStyle=fill;c.fillRect(x,y,r,b);}
  function dot(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill();}
  function bloom(x,y,rad,color) {
    const grad=c.createRadialGradient(x,y,0,x,y,rad);
    grad.addColorStop(0,color);grad.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=grad;c.fillRect(x-rad,y-rad,rad*2,rad*2);
  }
  function lamp(x,y,size,red=false) {
    c.save();c.globalCompositeOperation='lighter';
    bloom(x,y,9*size,red?'rgba(246,39,12,.54)':'rgba(250,126,37,.42)');
    dot(x,y,size,red?'#ff3e1a':'#ffa956');
    dot(x,y,size*.46,red?'#ffd4ae':'#fff4c2');c.restore();
  }

  function paintSky(night,end) {
    const W=Math.round(w),H=Math.round(h);
    const sky=document.createElement('canvas');
    sky.width=W;sky.height=H;
    const sc=sky.getContext('2d',{alpha:false});
    const frame=sc.createImageData(W,H),pix=frame.data;
    const offset=night*59;
    for(let y=0;y<H;y++){
      const v=y/h;
      const amber=Math.exp(-((v-.85)**2)*16);
      const haze=Math.exp(-((v-.73)**2)*7);
      const deeper=[0,0,13,16,2][night];
      for(let x=0;x<W;x++){
        const u=x/w, a=x/h;
        const dust=fbm(3.2*a+offset,3.8*v);
        const bands=fbm(1.7*a+19.2,15*v+1.6*dust+offset);
        const center=.548-(night-1)*.025;
        const dist=(u-center)*w/h+.99*(v-.24)+.22*(dust-.55);
        const mag=Math.exp(-3.2*dist*dist);
        const lane=Math.exp(-28*(dist-.22-.37*(dust-.5))**2);
        const mist=fbm(6*a+offset+2*dust,6*v+offset);
        const body=(mag*(dust+.4*mist-.33)**2*1.25-lane*.15)*Math.max(0,1.1-v);
        const stars=(rnd()-.5)*8+body*(45*rnd()+86);
        const gold=Math.exp(-((u-.59)**2)*13)*amber*(end?1.34:1);
        const bank=Math.max(0,bands-.48)*haze*68;
        const glow=13*mist+7*dust;
        const rise=end?Math.pow(v,1.5)*39:0;
        const veil=night===3?Math.max(0,Math.sin(7*a+4*v+dust*5))**3*Math.exp(-((v-.43)**2)*10)*.32:0;
        const p=(y*W+x)*4;
        pix[p]=.6*glow+10*v+36*haze+gold*184+stars*.85+bank+rise-deeper*haze;
        pix[p+1]=6+glow+36*v+64*haze+gold*57+stars*.96+bank*.7+rise*.6-deeper*haze+veil*90;
        pix[p+2]=19+glow*1.4+63*v+81*haze-gold*52+stars+bank*.7+rise*.25-deeper*haze+veil*34;
        pix[p+3]=255;
      }
    }
    sc.putImageData(frame,0,0);
    c.drawImage(sky,0,0,w,h);
    c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<w*h/94;i++){
      const y=rnd()*h*.76, v=y/h, u=rnd(),x=w*u;
      const band=Math.exp(-3*((u-.548+(night-1)*.025)*w/h+.99*(v-.24))**2);
      if(rnd()>.46+band*.45)continue;
      const size=.14+1.08*(rnd()**6),alpha=(.28+.58*rnd())*Math.min(1,1.4-v*1.5);
      const tint=rnd();
      const col=tint>.93?'255,199,147':tint<.18?'162,208,255':'210,226,242';
      const tintAlpha='rgba('+col+','+alpha+')';
      dot(x,y,size,tintAlpha);
      if(size>1.02){
        bloom(x,y,size*6,'rgba('+col+',.21)');
        if(rnd()>.55) {
          line(x,y-size*3.1,x,y+size*3.1,tintAlpha,.47);
          line(x-size*2.7,y,x+size*2.7,y,tintAlpha,.47);
        }
      }
    }
    const bx=w*(.527-(night-1)*.025),by=h*.28;
    for(let i=0;i<w*h/70;i++){
      const dy=(rnd()-.5)*h*.9;
      const dx=(rnd()+rnd()+rnd()-1.5)*.49*h;
      const x=bx-dy+dx, y=by+dy;
      if(rnd()<.42+Math.abs(dx/h)*.46)continue;
      dot(x,y,rnd()*.59,'rgba(219,232,247,'+(.15+.45*rnd())+')');
    }
    // A cold crescent, its dark side just catching the light.
    let mx=w*(.305+night*.025),my=h*(.41-night*.025);
    if(w<700) {mx=.25*w;my=.5*h;}
    const r=h*.039;
    bloom(mx,my,5*r,'rgba(191,224,255,.25)');
    bloom(mx,my,1.7*r,'rgba(240,234,184,.24)');
    c.restore();
    c.save();c.translate(mx,my);c.rotate(-.53);
    c.beginPath();c.arc(0,0,r,.5,4.35);
    c.bezierCurveTo(-.65*r,.37*r,.36*r,.88*r,Math.cos(.5)*r,Math.sin(.5)*r);
    c.fillStyle='#ffefd2';c.fill();c.restore();
    // High ice clouds. Broken strokes keep the horizon from reading as a gradient.
    for(let i=0;i<310;i++){
      const x=w*rnd(), y=h*(.53+rnd()*.29);
      const l=(.008+rnd()**3*.25)*h;
      const air=cloud(x/h*2,y/h*26);
      if(air<.45) continue;
      line(x,y,x+l,y-l*(.01+.038*rnd()),rnd()>.25?'rgba(255,214,178,.11)':'rgba(55,51,86,.18)',.4+rnd()*1.1);
    }
    // Fast, single spark above the ridge.
    const sx=w*.591,sy=h*.372;
    const comet=c.createLinearGradient(sx,sy,sx+h*.17,sy-h*.087);
    comet.addColorStop(0,'rgba(243,246,255,.8)');comet.addColorStop(1,'rgba(223,234,250,0)');
    line(sx,sy,sx+h*.17,sy-h*.087,comet,.9);
  }
  function ridge(points,tint,lit,roughness,detail) {
    const row=new Float32Array(Math.ceil(w)+4);
    let j=0;
    for(let x=0;x<row.length;x++){
      const u=x/w;
      while(j<points.length-2 && u>points[j+1][0])j++;
      const a=points[j],b=points[j+1], t=(u-a[0])/(b[0]-a[0]);
      const jag=(fbm(x/h*7.5,31+detail*48)-.54)*roughness;
      row[x]=(a[1]+(b[1]-a[1])*t+jag)*h+rnd()*.9;
    }
    c.beginPath();c.moveTo(0,h);
    for(let i=0;i<row.length;i++)c.lineTo(i,row[i]);
    c.lineTo(w,h);c.fillStyle=tint;c.fill();
    c.save();c.clip();
    for(let x=0;x<w;x++){
      const slope=(row[Math.min(row.length-1,x+6)]-row[Math.max(0,x-6)])/12;
      if(slope<-.3 || rnd()<.35)continue;
      const z=(.02+rnd()*.16)*h;
      c.globalAlpha=.045+Math.min(1,Math.max(0,slope+.15))*.7;
      const face=cloud(x/h*52,detail*6)*.8;
      line(x,row[x],x+z*.55,row[x]+z*face,lit,.6+rnd()*1.2);
    }
    c.restore();
    return row;
  }
  function pine(x,y,size,col) {
    rect(x-size*.012,y-size,size*.025,size,col);
    const lean=size*(rnd()-.5)*.1;
    const points=[];
    for(const dir of [-1,1]){
      const side=[];
      for(let i=0;i<=14;i++){
        const t=i/14;
        const u=x+lean*(1-t),b=y-size*(1-.98*t);
        side.push([u+dir*size*t*(.065+rnd()*.107),b],[u+dir*size*t*.035,b-size*.05]);
      }
      points.push(...(dir===1?side.reverse():side));
    }
    poly(points,col);
  }
  function ground() {
    ridge([[0,.64],[.08,.56],[.19,.73],[.25,.62],[.27,.64],[.34,.53],[.37,.59],[.41,.63],[.47,.72],[.53,.61],[.57,.66],[.63,.69],[.69,.62],[.72,.59],[.78,.65],[.84,.5],[.9,.61],[.935,.51],[1,.57]],'#435678','#a7bacc',.13,0);
    ridge([[0,.51],[.09,.69],[.135,.725],[.17,.69],[.21,.74],[.23,.7],[.25,.65],[.32,.73],[.35,.67],[.42,.78],[.49,.73],[.52,.715],[.59,.77],[.65,.71],[.73,.65],[.78,.7],[.84,.65],[.89,.59],[.92,.66],[.965,.59],[1,.66]],'#253c5b','#617b95',.12,1);
    const fog=c.createLinearGradient(0,.62*h,0,.91*h);
    fog.addColorStop(0,'rgba(241,183,148,0)');fog.addColorStop(1,'rgba(247,169,116,.38)');
    rect(0,h*.62,w,h*.3,fog);
    const treeLine=ridge([[0,.64],[.12,.76],[.21,.8],[.27,.72],[.36,.81],[.43,.88],[.52,.775],[.57,.84],[.65,.78],[.79,.815],[.9,.73],[.97,.65],[1,.68]],'#162a42','#3b586e',.07,2);
    for(let i=0;i<w*.42;i++){
      const x=rnd()*w;
      pine(x,treeLine[x|0]+4,(.008+rnd()*.037)*h,'#172a40');
    }
    // A string of houses along the lake, reflected below the far bank.
    for(let i=0;i<195;i++){
      let x=w*(.18+rnd()*.7),y=treeLine[x|0]+h*(.025+rnd()*.081);
      if(cloud(x/h*8,5)>.66)lamp(x,y,.23+rnd()*.65);
    }
    const lake=c.createLinearGradient(w*.3,0,w*.68,0);
    lake.addColorStop(0,'#1d3345');lake.addColorStop(.51,'#638095');lake.addColorStop(1,'#213d55');
    rect(w*.27,h*.875,w*.46,h*.13,lake);
    for(let i=0;i<320;i++){
      const x=w*(.29+rnd()*.41),y=h*(.873+rnd()*.09);
      rect(x,y,rnd()*16,.35+rnd(),rnd()>.14?'#283f57':'#9a9190');
    }
    const trees=ridge([[0,.72],[.09,.81],[.17,.78],[.21,.83],[.27,.88],[.34,.9],[.43,.94],[.49,.913],[.53,.93],[.60,.85],[.67,.88],[.77,.88],[.88,.75],[.94,.83],[1,.63]],'#091624','#1a2e3c',.06,3);
    for(let x=0;x<w;x+=.8+rnd()*4) {
      const dh=(.012+rnd()**2*.067)*h;
      pine(x,trees[x|0]+.018*h,dh,'#091624');
    }
    for(let i=0;i<130;i++){
      const x=(rnd()>.49?rnd()**2*.31:1-rnd()**2*.19)*w;
      pine(x,trees[x|0]+h*.095,h*(.04+(.33-Math.min(x/w,1-x/w)*1.1)*rnd()),'#060e1a');
    }
    for(let i=0;i<3;i++) {
      const ax=w*(.837+i*.045),ay=h*(.746-i*.014);
      const bx=ax+w*.045,by=ay-h*.014;
      line(ax,ay,ax,h,'#101929',2);
      line(ax-5,ay+3,ax+5,ay+3,'#101929',1.7);
      c.beginPath();c.moveTo(ax,ay+2);c.quadraticCurveTo((ax+bx)/2,by+.069*h,bx,by+2);c.strokeStyle='#111525';c.lineWidth=.85;c.stroke();
    }
  }
  function cabin(x,y,size) {
    const H=size*.39;
    rect(x,y-H,size,H,'#07101b');
    poly([[x-2,y-H],[x+size*.22,y-H*1.28],[x+size*.79,y-H*1.28],[x+size+2,y-H]],'#172330','#070e17',1);
    rect(x+size*.18,y-H*.91,1,H*.91,'#29313a');
    rect(x,y-H,size,1,'#485260');
    for(let i=0;i<7;i++){
      if(rnd()<.4)continue;
      rect(x+size*(.09+.13*i),y-H*.73,size*.065,H*.24,rnd()<.4?'#d57f3d':'#f3bf80');
    }
    lamp(x+size*.13,y-H*.83,Math.max(.5,size*.019));
  }
  function dish(x,y,size,tilt,hero) {
    c.save();c.translate(x,y);c.scale(size/300,size/300);
    const dark='#070f1c',edge='#303e4d',steel='#111f31',rim='#677788';
    // Concrete pier, trussed azimuth mount and the maintenance ladders.
    poly([[-50,134],[-34,99],[34,99],[50,134]],dark);
    rect(-42,88,84,20,steel);rect(-47,105,94,5,dark);rect(-42,90,84,2,edge);
    for(const d of [-1,1]){
      poly([[d*34,96],[d*49,96],[d*14,7],[d*3,11]],dark,edge,.9);
      line(d*34,91,d*8,14,edge,2);
      line(d*34,89,-d*15,18,dark,5);
      line(d*34,89,-d*15,18,edge,.9);
      line(d*25,58,-d*18,32,steel,4);
      line(d*38,83,d*16,24,steel,3);
      rect(d*38-2,80,4,25,dark);
    }
    for(let i=0;i<5;i++){
      line(-42+i*16,96,-26+i*16,110,edge,1);
      line(-42+i*16,110,-26+i*16,96,edge,1);
    }
    rect(-25,13,50,24,dark);rect(-27,29,54,4,edge);
    for(let i=0;i<17;i++)line(-23,33+i*3.5,-15,33+i*3.5,steel,1);
    line(-23,30,-23,91,steel,2);line(-15,30,-15,91,steel,2);
    for(let i=0;i<2;i++) {
      const ly=i?83:43,b=i?54:34;
      line(-b,ly,b,ly,dark,4);line(-b,ly-9,b,ly-9,dark,1);
      for(let q=-b;q<b+1;q+=8)line(q,ly,q,ly-9,dark,.85);
    }
    rect(19,53,18,27,dark);rect(21,54,14,4,edge);
    lamp(31,59,1.9);lamp(-46,80,1.4,true);
    c.rotate(tilt);
    // The paraboloid is drawn in the elevation frame of the telescope.
    const R=143,Y=-53,depth=65;
    const rimY=t=>Y+Math.sin(t)*21;
    const point=(t,k=1)=>[R*Math.cos(t)*k,Y+depth*(1-k*k)+(rimY(t)-Y)*k];
    const back=c.createLinearGradient(-94,-27,111,-11);
    back.addColorStop(0,'#1b2c3d');back.addColorStop(.35,'#0e1b29');back.addColorStop(1,'#060e19');
    c.beginPath();c.moveTo(-R,Y);c.quadraticCurveTo(0,Y+depth*2,R,Y);
    c.ellipse(0,Y,R,21,0,0,Math.PI,true);c.fillStyle=back;c.fill();
    for(let i=0;i<37;i++){
      const t=i*Math.PI/36,[rx,ry]=point(t);
      const [x0,y0]=point(t,.2);
      c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(rx*.6,Y+depth*.80+Math.sin(t)*13,rx,ry);c.lineWidth=i%3?1.3:2;c.strokeStyle=i%3?edge:'#050d16';c.stroke();
      const q=point(t,.76),p=point(t,.40),p2=point(t+.078,.40);
      line(...q,...p,dark,2);line(...q,...p2,dark,1);
      line(rx,ry,...q,dark,2);
    }
    for(const frac of [.42,.64,.84,.97]){
      c.beginPath();
      for(let i=0;i<=70;i++)c.lineTo(...point(Math.PI*i/70,frac));
      c.strokeStyle=dark;c.lineWidth=1.55;c.stroke();
    }
    for(const d of [-1,1]){
      poly([[d*125,Y+14],[d*36,18],[d*18,20],[d*98,Y+25]],null,dark,2.4);
      line(d*111,Y+19,d*9,15,dark,3);
      line(d*71,-3,d*13,23,dark,4.5);
      line(d*56,6,d*27,20,edge,1.2);
      line(d*60,7,d*14,10,dark,2);
    }
    rect(-20,5,40,18,dark);dot(0,19,10,edge);dot(0,19,7,dark);
    const face=c.createLinearGradient(0,Y-21,0,Y+21);
    face.addColorStop(0,'#516579');face.addColorStop(.48,'#263b4e');face.addColorStop(1,'#172636');
    c.beginPath();c.ellipse(0,Y,R,21,0,0,tau);c.fillStyle=face;c.fill();
    c.save();c.clip();
    for(let j=0;j<68;j++){
      const t=j/68*tau;
      line(0,Y+35,...point(t),j%3?'#1a2b3b':rim,j%3?1:.6);
    }
    for(let i=0;i<6;i++){
      c.beginPath();c.ellipse(0,Y+7*i,R-i*4,21,0,0,tau);c.lineWidth=.65;c.strokeStyle='#132436';c.stroke();
    }
    c.restore();
    c.beginPath();c.ellipse(0,Y,R,21,0,0,tau);c.strokeStyle=dark;c.lineWidth=3.1;c.stroke();
    c.beginPath();c.ellipse(0,Y-1.9,R,21,0,Math.PI,tau);c.strokeStyle='#8993a0';c.lineWidth=.85;c.stroke();
    // Triangular feed support and suspended receiver.
    const apex=-145;
    for(const d of [-1,1]){
      for(let i=0;i<3;i++){
        const px=d*(100+i*9),py=Y+(i-1)*10;
        line(px,py,d*(5+i),apex+6,dark,i===1?2.45:1.55);
        line(px,py,d*(11+i),apex+13,dark,.85);
      }
      for(let i=0;i<=7;i++){
        const k=i/8;
        line(d*(7+93*k),apex+6+(Y-10-apex-6)*k,d*(8+110*(k+.125)),apex+6+(Y+10-apex-6)*(k+.125),dark,.72);
      }
      line(0,apex+11,d*27,Y+18,dark,1.5);
    }
    poly([[-15,apex+4],[15,apex+4],[8,apex+17],[-9,apex+17]],dark,edge,1);
    rect(-8,apex-5,16,11,steel);rect(-4,apex-12,7,9,dark);
    line(0,apex-22,0,apex,dark,1.4);
    lamp(0,apex-15,2.2,true);
    lamp(R-1,Y-2,1.7,true);
    if(hero) {
      const beacon=document.getElementById('beacon'),m=c.getTransform();
      beacon.style.left=(m.e+m.c*(apex-15))/scale+'px';
      beacon.style.top=(m.f+m.d*(apex-15))/scale+'px';
    }
    c.restore();
  }
  // Sable borrows pinpoints from the ridge to draw herself. Four lamps repeat
  // the hand at the key. Their false reflection grows a fifth, unmatched lamp.
  function otherShore(s) {
    if(!s.far)return;
    const aux=s.far.active,fate=FarBank.fate(s);
    if(!aux&&!fate)return;
    const dark=fate==='cut'&&(!aux||s.far.stage==='end');
    const sail=fate==='carry'&&(!aux||s.far.stage==='end');
    const body=aux&&!['hunt','phase','end'].includes(s.far.stage);
    const g=randomStream(FarBank.seed(s)+177),size=Math.min(h*.29,w*.106);
    const x=w<700?w*.395:w*.444,y=h*(w<700?.512:.34);
    c.save();c.translate(x,y);c.scale(size/100,size/100);
    c.globalCompositeOperation='lighter';
    const teal='#a2f9e3',sun='#ffd188';
    if(body) {
      // Double spiral, then a trace of dust on each filament. Nothing moves
      // between user actions, including when the window is in the background.
      bloom(0,0,84,'rgba(49,141,148,.22)');
      for(const side of [-1,1]){
        let last;
        const coarse=s.far.mark==='1'?1.26:1;
        for(let i=0;i<75;i++){
          const a=i/74*Math.PI*2;
          const q=Math.sin(a*1.5)*.24+.78;
          const u=side*(1-Math.cos(a))*47*q;
          const v=Math.sin(a)*(-33)*q-.27*Math.abs(u);
          if(last)line(last[0],last[1],u,v,'#73cdc64d',.94);
          last=[u,v];
          dot(u,v,(.22+g()**3*1.8)*coarse,g()>.29?teal:sun);
          for(let j=0;j<2;j++)dot(u+(g()-.5)*17,v+(g()-.5)*10,.44+g()*.77,'#c7efdf6e');
        }
      }
      lamp(0,-1,3.8);line(0,-21,0,18,'#ffefbca8',.8);
    }
    if(sail){
      c.rotate(-.16);
      line(-141,18,-16,11,'#8de6da6e',1.8);
      line(-114,23,16,14,'#e1fff66e',.9);
      poly([[-50,6],[51,6],[35,14],[-36,14]],'#79c5ae40','#89d5ce94',1.1);
      line(-38,6,-38,-9,'#73cfbe',1.1);
      line(-38,-9,36,-9,'#73cfbe',1.1);
      line(36,6,36,-9,'#73cfbe',1.1);
      line(0,-9,0,-28,'#ffd18d',1.35);lamp(0,-29,1.9);
    }
    const y0=body?37:0;
    for(let i=0;i<4;i++){
      const u=(i-1.5)*21,bar=s.call[i]==='1';
      const a=y0+(sail?0:Math.sin(i-.5)*5);
      if(dark){
        line(u-3,a,u+3,a,'#9cc5dd91',1);continue;
      }
      if(bar)line(u-5,a,u+5,a,sun,2.2);
      lamp(u,a,bar?1.9:1.55);
      if(aux&&!sail){
        const low=y0+15-(a-y0)*.6;
        if(!bar)line(u-5,low,u+5,low,teal,1.8);
        dot(u,low,1.75,teal);bloom(u,low,9,'rgba(110,238,202,.29)');
      }
    }
    if(aux&&!dark&&!sail)lamp(52*(s.far.mark==='0'?-1:1),y0+13,2.24);
    c.restore();
  }
  function draw(canvas,s) {
    const bounds=canvas.getBoundingClientRect();
    w=Math.round(bounds.width);h=Math.round(bounds.height);
    if(!w||!h)return;
    scale=Math.min(1.6,window.devicePixelRatio||1);
    const next=[w,h,scale,s.night,!!s.ending].join(':');
    if(next!==key){
      key=next;
      base=document.createElement('canvas');
      base.width=canvas.width=Math.round(w*scale);base.height=canvas.height=Math.round(h*scale);
      c=base.getContext('2d',{alpha:false});c.scale(scale,scale);
      rnd=randomStream(60219);
      paintSky(s.night,s.ending);
      rnd=randomStream(29080);
      ground();
      dish(w*.455,h*.812,h*.25,-.53,false);
      dish(w*.539,h*.801,h*.20,-.525,false);
      cabin(w*.407,h*.927,h*.122);cabin(w*.518,h*.894,h*.094);
      cabin(w*.575,h*.927,h*.179);
      cabin(w*.78,h*.90,h*.23);
      cabin(w*.823,h*.913,h*.132);
      for(let i=0;i<19;i++)lamp(w*(.382+.023*i),h*(.929+Math.cos(i*.32)*.016),.46+rnd()*.6);
    }
    c=canvas.getContext('2d',{alpha:false});
    c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);c.scale(scale,scale);
    otherShore(s);
    const left=document.querySelector('.utility').getBoundingClientRect().left;
    const pos=w<=650?.713:Math.max(.576,Math.min(.693,(left-.385*h-8)/w));
    const tilt={Wren:-.49,Heron:-.26,Kite:-.65,Lark:-.74,Rook:-.38}[s.field];
    dish(w*pos,h*(w<=650?.665:.583),h*(w<=650?.64:.91),tilt,true);
    rnd=randomStream(2371);
    cabin(w*pos-h*.25,h*.965,h*.166);
    cabin(w*pos+h*.11,h*.954,h*.202);
    const near=c.createLinearGradient(0,h*.78,0,h);
    near.addColorStop(0,'rgba(5,11,18,0)');near.addColorStop(1,'#060e16');
    rect(0,h*.78,w,h*.24,near);
    for(let i=0;i<w/3;i++) {
      const x=rnd()*w;
      pine(x,h*1.026,h*(.035+rnd()**2*(.035+Math.abs(x/w-.58)*.15)),'#050d16');
    }
  }
  return {draw};
})();
