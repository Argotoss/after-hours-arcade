/*
 * The garden is painted in screen space. The railway and the meadow are also
 * the score's coordinate system, so a curved rail can stay in time on a phone.
 */
'use strict';
window.Art = (()=>{
  const back=document.querySelector('#backdrop'), front=document.querySelector('#scene');
  const bank=document.createElement('canvas');
  const {clamp,xFor,stepFor,audible,duration}=Score;
  const pi=Math.PI, tau=2*pi, cos=Math.cos, sin=Math.sin;
  const worlds={
    dusk:{sky:['#091431','#172859','#345089','#7579a5','#dc94a1','#ffd79e'],far:'#956e9f',ridge:'#655b91',near:'#464d80',pine:'#2c426e',water:['#f5ae9e','#746fa4','#395e8a','#153859'],sun:'#ffeab1',lit:'#ffb590',field:['#295d60','#143c4b','#0b1c32']},
    sunset:{sky:['#2a244d','#694a79','#bd6b8d','#fc9681','#ffbc78','#ffe2a2'],far:'#c87482',ridge:'#985878',near:'#694d77',pine:'#44446b',water:['#ffd193','#d78491','#8b6092','#363d64'],sun:'#fff1ad',lit:'#ffdc9b',field:['#5b7462','#294c50','#10223d']},
    rain:{sky:['#0b172b','#162d50','#2c4969','#41678c','#8197ac','#b2c8ce'],far:'#667f9c',ridge:'#4a6486',near:'#344d71',pine:'#28435d',water:['#b8c5c6','#6d91ae','#467494','#193554'],sun:'#deefff',lit:'#a7c7da',field:['#275e65','#183f51','#101e35']},
    aurora:{sky:['#04132c','#122955','#224574','#286f8b','#42a19f','#9eddb1'],far:'#488399',ridge:'#376584',near:'#284a6c',pine:'#213e60',water:['#7bdcc8','#448c9b','#355682','#142744'],sun:'#ffefc0',lit:'#72e2be',field:['#1b6661','#103f4a','#0d1931']}
  };
  let W,H,h,u,dpr,tone,c,seed,palette,weather,sky,points=[],ripples=[],mapKey='',screen='',oldHill='',small;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const r=(a,b)=>a+(b-a)*rand();
  const pick=a=>a[Math.floor(rand()*a.length)];
  const hash=v=>{let a=Math.sin(v*56.345+4.021)*42829.21;return a-Math.floor(a);};
  const circle=(x,y,r,f,s,w)=>ellipse(x,y,r,r,f,0,s,w);
  const fillStroke=(f,s,w)=>{if(f){c.fillStyle=f;c.fill();}if(s){c.strokeStyle=s;c.lineWidth=w||1;c.stroke();}};
  function ellipse(x,y,rx,ry,f,rot=0,s,lw){
    c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,tau);fillStroke(f,s,lw);
  }
  function rect(x,y,w,h,f){
    c.fillStyle=f;c.fillRect(x,y,w,h);
  }
  function rounded(x,y,w,h,rr,f,s,lw){
    c.beginPath();c.roundRect(x,y,w,h,rr);fillStroke(f,s,lw);
  }
  function line(x1,y1,x2,y2,f,lw=1){
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);fillStroke(null,f,lw);
  }
  function poly(coords,f,s,lw){
    c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    if(f)c.closePath();fillStroke(f,s,lw);
  }
  const paths=new Map();
  function path(d,f,s,lw){
    let p=paths.get(d);
    if(!p){p=new Path2D(d);paths.set(d,p);}
    if(f){c.fillStyle=f;c.fill(p);}
    if(s){c.lineWidth=lw||1;c.strokeStyle=s;c.stroke(p);}
  }
  function gradient(x1,y1,x2,y2,colors){
    const g=c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((v,i)=>g.addColorStop(Array.isArray(v)?v[0]:i/(colors.length-1),Array.isArray(v)?v[1]:v));
    return g;
  }
  const vert=(a,b,colors)=>gradient(0,a,0,b,colors);
  function radial(x,y,rad,colors){
    const g=c.createRadialGradient(x,y,0,x,y,rad);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  function glow(x,y,rad,col){
    circle(x,y,rad,radial(x,y,rad,[col,col.slice(0,7)+'00']));
  }
  function at(x,y,size,fn,angle=0){
    c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(size,size);fn();c.restore();
  }
  function star(x,y,r,col,flat=.78){
    const d=r*.165;
    poly([x,y-r,x+d,y-d,x+r*flat,y,x+d,y+d,x,y+r,x-d,y+d,x-r*flat,y,x-d,y-d],col);
  }
  function curve(fn,start,end,step,offset=0){
    c.beginPath();c.moveTo(start,fn(start)+offset);
    for(let x=start+step;x<end;x+=step)c.lineTo(x,fn(x)+offset);
    c.lineTo(end,fn(end)+offset);
  }
  function grain(){
    const a=document.createElement('canvas');a.width=a.height=186;
    const g=a.getContext('2d'),image=g.createImageData(186,186);
    for(let i=0;i<image.data.length;i+=4){
      const v=rand()*255;
      image.data.set([v,v,v,98],i);
    }
    g.putImageData(image,0,0);
    document.querySelector('#grain').style.backgroundImage='url('+a.toDataURL()+')';
  }
  function cloud(x,y,size,light,dark){
    at(x,y,size,()=>{
      // Broad, dry, horizontal strokes with a warmer rim along the underside.
      for(let j=0;j<20;j++){
        const a=r(-135,135),b=r(-16,7)*(1-Math.abs(a)/160);
        const width=r(20,88),depth=r(1,8);
        ellipse(a,b+2,width,depth,light,-.04);
        ellipse(a,b-1,width,depth,dark,-.036);
      }
      for(let j=0;j<25;j++)ellipse(r(-186,163),r(-14,15),r(5,32),r(.3,1.3),rand()>.42?light:dark,-.04);
    },r(-.02,.04));
  }
  function drawSky(){
    sky={x:W*(small?.74:.72),y:Math.max(small?138:90,h*(small?.28:.24)),r:u*(small?43:53)};
    const {x:mx,y:my,r:mr}=sky;
    rect(0,0,W,H,vert(0,h*.59,[[0,tone.sky[0]],[.27,tone.sky[1]],[.57,tone.sky[2]],[.78,tone.sky[3]],[.915,tone.sky[4]],[1,tone.sky[5]]]));
    glow(W*.45,h*.55,W*.31,tone.lit+'36');
    points=[];
    for(let j=0;j<(W*h/3400);j++){
      const x=rand()*W,y=r(0,.485)*h,v=r(.38,1.3)*u;
      if(Math.hypot(x-mx,y-my)<mr*1.12)continue;
      c.globalAlpha=r(.35,.95);
      circle(x,y,v,pick(['#eaf1ff','#dbcfff','#ffefae']));
      if(j%9===1)points.push({x,y,v:v+1.4});
    }
    c.globalAlpha=1;
    // A diagonal milky way made of tiny loose flecks.
    for(let j=0;j<Math.round(W*1.05);j++){
      const x=rand()*W,y=(.42-.53*x/W+(rand()+rand()+rand()-1.5)*.11)*h;
      if(y<0||y>h*.44)continue;
      circle(x,y,r(.14,.86)*u,pick(['#c2ddff48','#fff2c48f','#c6bdff90']));
    }
    if(palette==='aurora'){
      c.save();c.globalCompositeOperation='screen';
      for(let j=0;j<175;j++){
        const f=j/175,y=(.22+sin(f*7.9)*.081+cos(f*12)*.043)*h;
        const x=f*W,ww=W/160;
        poly([x,y,x+ww,y,x+W*.085+ww,y-h*.33,x+W*.085,y-h*.33],vert(y-h*.33,y,['#6fd6e600','#a6fcff36','#42ffc459','#47f9ab00']));
      }
      c.restore();
    }
    for(const [x,y,size] of [[.135,.196,5],[.21,.31,4],[.327,.14,6],[.51,.185,4],[.625,.29,5],[.765,.093,4],[.815,.26,7],[.91,.132,4],[.285,.28,4],[.416,.27,3]]){
      const a=x*W,b=y*h;
      star(a,b,size*u,'#fff3c2');glow(a,b,size*3*u,'#ffecbd45');points.push({x:a,y:b,v:size*u});
    }
    if(!small){
      const lineStars=[[.121,.265],[.16,.19],[.207,.235],[.222,.167],[.26,.196]];
      poly(lineStars.flatMap(([x,y])=>[x*W,y*h]),null,'#fcedbb42',.9);
      lineStars.forEach(([x,y])=>star(x*W,y*h,3.8*u,'#ffe9b7'));
      const x=W*.48,y=h*.218;
      poly([x,y,x+118*u,y-52*u,x+2*u,y-2.5*u],gradient(x,y,x+104*u,y-49*u,['#fff7dd','#feedc600']));
      glow(x,y,9*u,'#ffecac95');star(x,y,3.5*u,'#fffac9');
    }
    // A hand-cut crescent and its thin gilded orbital marks.
    glow(mx,my,mr*3.6,'#ffe6ad30');glow(mx,my,mr*1.72,'#ffe1a84d');
    at(mx,my,mr/50,()=>{
      circle(0,0,70,null,'#ffe2a744',.85);
      c.setLineDash([1.3,5.6]);circle(0,0,76,null,'#ffeac573',1.2);c.setLineDash([]);
      star(-66,-24,5.2,'#ffdf95');circle(57,41,2.4,'#ffdf95');star(27,-64,6,'#fff1c1');
      c.shadowColor='#ffe49c88';c.shadowBlur=15*u;
      const moon=vert(-50,50,['#fffbd9','#ffe49a']);
      if(palette==='sunset')circle(0,0,47,moon);
      else path('M17 -47A50 50 0 1 0 49 12C16 39 -27 -8 17 -47Z',moon);
      c.shadowBlur=0;
      if(palette!=='sunset'){
        star(22,-12,8.5,'#fff2bb');star(39,-24,3.2,'#fff2bb');
        for(let i=0;i<35;i++){
          const a=r(1.48,4.2),d=r(35,47);
          circle(cos(a)*d,sin(a)*d,r(.42,1.83),'#f4b65f54');
        }
      }
    });
    const lit=tone.lit;
    for(const [x,y,k] of [[.035,.307,.75],[.246,.4,.7],[.47,.446,.66],[.895,.335,.95],[.685,.418,.65],[.147,.46,.88],[.38,.482,.48],[.845,.476,.79]]){
      cloud(W*x,h*y,k*u,lit+'26',palette==='rain'?'#42607a58':'#c381ac30');
    }
    // Distant birds, seen edge-on.
    for(let j=0;j<7;j++){
      const x=W*.537+j*14*u,y=h*.413+Math.sin(j*.8)*9*u-j*2*u;
      at(x,y,r(.42,.85)*u,()=>path('M-7 -3Q-3 -4 0 0Q4 -6 9 -4Q4 -4 0 3Q-2 -2 -7 -3Z','#434370'));
    }
  }
  function pine(x,y,height,col,lit,lean=0){
    const width=height*r(.123,.218),layers=height>43*u?12:7;
    const ground=x+lean*height;
    poly([ground-width*.06,y,x,y-height,ground+width*.08,y],col);
    for(let i=0;i<layers;i++){
      const pos=i/layers,yy=y-height+height*.81*pos,xx=x+(ground-x)*pos;
      const d=(.12+pos*.81)*width*r(.88,1.25);
      const len=height*r(.115,.23);
      let left=xx-d,right=xx+d*r(.76,1.16);
      poly([xx,yy,xx-d*.59,yy+len*.49,left,yy+len*.7,xx-d*.63,yy+len*.66,left-d*.1,yy+len*.88,
        xx-d*.25,yy+len*.75,xx-d*.38,yy+len,xx+d*.14,yy+len*.81,right,yy+len*.95,xx+d*.72,yy+len*.71,
        right+d*.14,yy+len*.78,xx+d*.56,yy+len*.48],col);
      if(lit && rand()>.19)poly([xx,yy,xx-d*.44,yy+len*.54,left,yy+len*.72,xx-d*.28,yy+len*.52,xx-d*.33,yy+len*.71,xx+d*.15,yy+len*.46],lit);
    }
  }
  function rangeLine(nodes,x){
    let i=1;while(i<nodes.length-1 && nodes[i][0]<x)i++;
    const [xa,ya]=nodes[i-1],[xb,yb]=nodes[i];
    return ya+(yb-ya)*(x-xa)/(xb-xa);
  }
  function mountains(nodes,base,shade,rim,crags=false){
    const pts=[];
    const count=Math.ceil(W/(u*4));
    let turbulence=0;
    for(let i=0;i<=count;i++){
      const f=i/count;
      turbulence=turbulence*.67+r(-1.6,1.6)*u;
      pts.push(f*W,rangeLine(nodes,f)*h+turbulence+sin(f*125)*1.6*u);
    }
    poly([...pts,W,h*.66,0,h*.66],vert(h*.36,h*.64,[base,shade]));
    if(crags){
      c.save();c.clip();
      for(let i=1;i<nodes.length-1;i++){
        const [fx,fy]=nodes[i],x=fx*W,y=fy*h;
        if(fy>nodes[i-1][1])continue;
        const dx=(fx>.47?-1:1)*h;
        poly([x,y-3*u,x+dx*.032,y+h*.055,x+dx*.027,y+h*.052,x+dx*.10,y+h*.17,x+dx*.15,y+h*.18,x+dx*.16,y+h*.21,x+dx*.23,y+h*.21,x+dx*.23,y],rim);
        for(let a=0;a<20;a++){
          const sx=x+r(-.06,.04)*dx,sy=y+r(0,.12)*h;
          poly([sx,sy,sx+r(.009,.058)*dx,sy+r(.025,.092)*h,sx+.004*dx,sy+r(.022,.032)*h],pick([rim,shade+'30',base+'4f']));
        }
      }
      c.restore();
    }
  }
  function drawLand(){
    mountains([[0,.39],[.11,.42],[.16,.39],[.23,.46],[.28,.431],[.33,.468],[.397,.382],[.427,.427],[.44,.415],[.5,.51],[.53,.47],[.565,.49],[.636,.397],[.69,.448],[.75,.41],[.86,.47],[.94,.39],[1,.44]],tone.far,tone.lit,tone.lit+'87',true);
    mountains([[0,.421],[.07,.38],[.13,.45],[.18,.402],[.219,.462],[.255,.45],[.32,.522],[.366,.49],[.454,.55],[.537,.527],[.58,.48],[.607,.51],[.685,.423],[.71,.395],[.743,.437],[.799,.39],[.91,.457],[1,.39]],tone.ridge,tone.far,tone.far+'ad',true);
    mountains([[0,.45],[.098,.433],[.224,.48],[.31,.539],[.39,.546],[.47,.593],[.524,.563],[.61,.535],[.69,.519],[.77,.487],[.94,.45],[1,.43]],tone.near,tone.ridge);
    const treeline=f=>h*(.58-.18*Math.abs(f-.465)+.016*sin(f*24)+.006*sin(f*55));
    curve(x=>treeline(x/W),0,W,3*u);c.lineTo(W,h*.63);c.lineTo(0,h*.63);fillStroke(tone.near);
    for(let i=0;i<W/(2*u);i++){
      const x=rand()*W;
      pine(x,treeline(x/W)+u*4,u*r(3,14),tone.near);
    }
    rect(0,h*.49,W,h*.12,vert(.49*h,.61*h,[tone.lit+'00',tone.lit+'54']));
    for(let i=0;i<56;i++){
      const x=W*r(.23,.79),y=r(.54,.587)*h;
      ellipse(x,y,u*r(15,100),u*r(.45,3.3),tone.lit+'20');
    }
    const shore=x=>h*(.598-.205*Math.pow(2*Math.abs(x/W-.48),2)+.012*sin(x*.016/u));
    curve(shore,0,W,4*u);c.lineTo(W,h*.65);c.lineTo(0,h*.65);fillStroke(tone.pine);
    for(let i=0;i<W/(3.8*u);i++){
      const x=rand()*W;
      pine(x,shore(x)+u*6,u*r(6,23),tone.pine);
    }
    // A village on the far shore.
    for(let i=0;i<50;i++){
      const x=W*(rand()>.54?r(.47,.59):r(.338,.405)),y=h*.6-u*r(2,20);
      if(rand()>.6){
        const w=u*r(3,11);
        rect(x,y,w,w*.64,tone.pine);
        poly([x-w*.1,y,x+w*.4,y-w*.5,x+w*1.1,y],tone.near);
      }
      const col=pick(['#ffce87','#ffa878','#ffe3aa']);
      glow(x,y,5*u,col+'77');circle(x,y,r(.5,1.4)*u,col);
    }
    const lakeTop=h*.601;
    rect(0,lakeTop,W,H-lakeTop,vert(lakeTop,h*.923,[[0,tone.water[0]],[.22,tone.water[1]],[.53,tone.water[2]],[1,tone.water[3]]]));
    ripples=[];
    for(let i=0;i<1150;i++){
      const x=W*rand(),y=lakeTop+h*.32*rand(),len=(.25+(y-lakeTop)/h*4)*u;
      const hot=Math.abs(x/W-.47)<r(.02,.125);
      const col=hot?pick([tone.sun+'88',tone.sun+'a0',tone.lit+'6a']):pick(['#ffe0ae2f','#5268977a','#1951844a','#ffc1b242']);
      ellipse(x,y,r(2,30)*len,r(.26,1.1)*len,col);
      if(hot && i%5===0)ripples.push({x,y,len});
    }
    for(let k=0;k<2;k++){
      const x=W*(.412+.139*k),y=h*(.642-.018*k);
      at(x,y,(k?.5:.84)*u,()=>{
        path('M-14 -3Q1 -2 14 -4L10 0H-8Z',tone.pine);
        path('M0 -25L-1 -5 -12 -5Q-4 -14 0 -25M2 -21L11 -6 2 -6Z','#ffc791');line(1,-26,1,-2,tone.pine,1.3);
        ellipse(0,2,12,1,tone.lit+'82');
      });
    }
  }
  function pane(x,y,w,b,lit=true,round=false){
    const gold=lit?'#ffcd77':'#778598';
    if(lit)glow(x+w/2,y+b/2,w*2.15,'#ffb35a45');
    rounded(x-2,y-2,w+4,b+4,round?[w/2,w/2,1.3,1.3]:1.2,'#172a46','#a16456',.88);
    rounded(x,y,w,b,round?[w/2,w/2,1,1]:.5,lit?vert(y,y+b,['#fff3aa','#f9a557']):gold);
    line(x+w*.5,y,x+w*.5,y+b,'#744451',1.25);
    line(x,y+b*.48,x+w,y+b*.48,'#744451',1);
  }
  function house(x,y,size,variant){
    at(x,y,size,()=>{
      const wall=variant?'#ba6e60':'#8c5662';
      const roof=variant?'#4b4862':'#343b60';
      rect(-29,-33,64,33,wall);
      poly([4,-30,35,-34,35,0,4,0],'#603f56');
      poly([-32,-31,-11,-64,10,-31,10,0,-32,0],'#d0896b');
      rect(15,-63,9,24,'#955767');rect(14,-66,12,5,'#c78172');
      path('M-12 -66L25 -59Q28 -40 45 -29L6 -28Z',roof);
      path('M-38 -29Q-24 -43 -12 -67Q-3 -45 15 -28L8 -29 -12 -58 -31 -29Z','#203248','#dc8565',1.9);
      for(let j=0;j<4;j++)line(1+j*3,-53+j*6,25+j*4,-50+j*6,'#66536a',1.6);
      rect(7,-29,32,3,'#372e49');
      rect(-32,-28,41,2,'#a85f54');
      rect(-16,-20,11,20,'#462f45');pane(-14,-18,7,10,true,true);
      pane(-26,-20,6,9,true);pane(-1,-20,6,9,true);pane(16,-20,12,13,r(0,1)>.25);
      pane(-16,-43,9,10,true,true);
      line(-33,0,37,0,'#2b304b',3);
      for(let k=0;k<11;k++)circle(r(-30,34),r(-5,-1),r(2,5),pick(['#224353','#173444','#2c5360']));
    });
  }
  function station(x,y,size){
    at(x,y,size,()=>{
      house(-69,-1,.88,true);
      // A copper-topped round tower, timber braces and a star finial.
      path('M-7 -79L36 -79 40 1H-10Z',gradient(-8,0,36,0,['#f3a277','#cf7d6a','#804760','#553951']),'#533f58',2);
      for(let i=0;i<5;i++){
        const a=-1+i*3;
        line(a,-66+i*12,a+5,-66+i*12,'#974d57',1.7);
      }
      path('M-13 -76Q9 -96 15 -144Q20 -101 43 -77Q19 -70 -13 -76Z',gradient(-12,0,42,0,['#639092','#32647a','#2e415f','#292e50']),'#e8a277',1.7);
      path('M15 -139Q16 -97 26 -74M15 -138Q12 -93 1 -76M15 -138Q20 -99 38 -78',null,'#66929b',1.2);
      line(15,-138,15,-164,'#d7a170',1.4);
      path('M16 -161Q24 -167 35 -160Q27 -159 23 -152L16 -154Z','#f39a70');
      circle(15,-143,3.8,'#ffc471','#6b4d51',1);
      star(15,-167,5,'#ffe8a0');
      path('M-10 -75Q15 -70 41 -76L38 -71Q10 -64 -8 -71Z','#462e45');
      pane(-2,-62,9,19,true,true);pane(15,-62,10,20,true,true);pane(30,-61,5,17,false,true);
      path('M-13 -37Q15 -31 43 -37L39 -34Q10 -27 -8 -34Z','#4a3041');
      for(let i=0;i<10;i++)line(-11+i*5.8,-39,-11+i*5.8,-47,'#2f3043',1.5);
      path('M-13 -47Q13 -43 43 -47M-14 -39Q14 -34 44 -39',null,'#3b3042',1.9);
      pane(15,-24,12,19,true,true);
      house(-24,4,1.19,false);house(62,8,.78,true);
      path('M-114 -14Q-76 6 -46 -12Q-10 5 35 -15Q58 -4 105 -23',null,'#222e42',1.35);
      for(let j=0;j<23;j++){
        const t=j/22,a=-112+t*211,b=-12-5*t+10*Math.abs(sin(pi*t*3))-5*t*t;
        circle(a,b,1.6,'#ffdd8f');glow(a,b,7,'#ffbf6a66');
      }
    });
  }
  const stationBase=()=>({x:W*(small?.803:.811),y:h*(small?.592:.587),size:u*(small?.71:1.04)});
  function shrub(x,y,size,colors,highlight){
    const rr=size;
    for(let i=0;i<17;i++){
      const a=r(pi,tau),l=r(.42,1.1)*rr;
      const xx=x+cos(a)*l,yy=y+sin(a)*l*.69;
      circle(xx,yy,r(.22,.6)*rr,pick(colors));
      if(highlight && i%4===0)ellipse(xx,yy-rr*.32,rr*r(.12,.34),rr*.09,highlight,r(-1,1));
    }
  }
  function grove(){
    for(let side of [-1,1]){
      const mid=side<0?.305:.319;
      const shore=x=>h*(.636-.157*Math.pow(1-x/mid,1.35)+sin(x*42)*.009);
      c.save();if(side>0){c.translate(W,0);c.scale(-1,1);}
      const end=mid*W;
      curve(x=>shore(x/W),0,end,3*u);c.lineTo(end,h*.65);c.lineTo(0,h*.671);fillStroke(vert(.46*h,.67*h,['#2d4d69','#22324e']));
      for(let i=0;i<150;i++){
        const f=r(0,mid),a=shore(f)+r(-1,11)*u;
        pine(f*W,a,r(16,87)*(1.15-f*2.65)*u,pick(['#2c5069','#2b4964','#22435f']),'#52677a68');
      }
      ellipse(end*.81,.644*h,.225*end,2*u,'#d2998f87');
      c.restore();
    }
    const {x:town,y:ty,size}=stationBase();
    const leftBank=x=>h*(.494+.17*Math.pow(clamp(x/(.36*W)),.88)+.011*sin(x/W*31));
    const rightBank=x=>h*(.631-.09*clamp((x/W-.64)/.36)+sin(x/W*32)*.011);
    for(let j=0;j<2;j++){
      const edge=j?rightBank:leftBank,start=j?W*.626:0,end=j?W:W*.34;
      curve(edge,start,end,5*u);
      c.lineTo(end,h*.67);c.lineTo(j?W*.57:W*.41,h*.935);c.lineTo(j?W:0,h);fillStroke(vert(h*.53,h*.8,['#315a64','#163c50','#102c41']));
      for(let i=0;i<110;i++){
        const x=r(start,end);
        if(j && Math.abs(x-town)<size*86)continue;
        const f=Math.abs(x/W-.5);
        const height=(f-.096)*(f-.093)*u*r(350,1100);
        pine(x,edge(x)+15*u,height,pick(['#20475b','#204353','#183b52']),'#45726e92');
      }
      for(let i=0;i<65;i++){
        let x=r(start,end);
        shrub(x,edge(x)+(i%2===0?28:10)*u,r(5,16)*u,['#21485b','#28535d','#204357'],'#48747185');
      }
    }
    // A ridge path from the tower to the track.
    at(town,ty,size,()=>{
      path('M-12 -2C-52 15 -9 14 -35 19S-105 19 -98 37S-86 48 -139 61L-109 66C-51 49 -89 36 -77 32S5 26 -4 12S-9 10 2 0Z','#928073');
      path('M-10 0Q-25 8 -13 14Q-11 20 -56 23Q-112 25 -87 40Q-76 50 -133 64',null,'#e29468',2);
    });
    station(town,ty,size);
    for(let i=0;i<8;i++){
      const x=town+r(-115,113)*size;
      if(Math.abs(x-town)<42*size)continue;
      shrub(x,ty+size*r(8,19),size*r(7,13),['#244954','#1b404e','#254957'],'#447564');
    }
    for(let i=0;i<38;i++){
      const x=W*r(.03,.24),y=h*(.55+.12*x/W)+r(-2,26)*u;
      ellipse(x,y,r(6,23)*u,r(2,5)*u,pick(['#47716782','#6e84685a','#1a394f6b']),-.035);
    }
    for(const [x,y,z] of [[.06,.59,.37],[.087,.582,.31],[.129,.582,.245],[.184,.602,.196],[.236,.611,.124],[.944,.58,.32],[.975,.55,.37],[.901,.57,.204]]){
      pine(x*W,y*h,z*h,pick(['#163449','#153548','#16304a']),'#316063a3',r(-.05,.05));
    }
    if(!small){
      house(W*.225,h*.599,u*.68,true);house(W*.264,h*.614,u*.52,false);
    }
  }
  const rail=x=>h*(.685+.019*sin(x/W*6.49-1.42)+.006*sin(x/W*11.82));
  const tilt=x=>Math.atan((rail(x+1)-rail(x-1))*.5);
  function bridge(){
    const total=Math.max(5,Math.round(W/(104*u))),span=W/total;
    const thickness=u*10;
    for(let i=0;i<=total;i++){
      const x=(i-.5)*span,y=rail(x);
      const height=h*.31;
      rect(x-thickness,y+u*5,thickness*2,height,'#1b2c47');
      rect(x-thickness,y+u*6,thickness*.64,height,'#32425d');
      for(let k=0;k<10;k++){
        const a=k*u*11+y+5*u;
        rect(x-thickness+2*u,a,thickness*1.6,u*r(3,8),pick(['#4d4a6545','#44618034','#96757745']));
      }
      at(x+span*.5,rail(x+span*.5),1,()=>{
        const hh=span*.49,half=span*.5,depth=hh+18*u,inside=half-thickness;
        for(let l=0;l<2;l++){
          c.beginPath();c.moveTo(-half-2,u*5);c.lineTo(half+2,u*5);c.lineTo(half+2,depth);c.lineTo(inside,depth);
          c.bezierCurveTo(inside,depth-hh*1.25,-inside,depth-hh*1.25,-inside,depth);
          c.lineTo(-half-2,depth);c.closePath();fillStroke(l?'#283851':'#111f37',l?'#635669':'#181f39',1.1);
          if(!l)c.translate(0,-5*u);
        }
        c.beginPath();c.moveTo(-inside-3*u,depth);c.bezierCurveTo(-inside-3*u,depth-hh*1.36,inside+3*u,depth-hh*1.36,inside+3*u,depth);fillStroke(null,'#886969',3*u);
        for(let j=0;j<15;j++){
          const a=j/14*pi,dist=inside+3*u;
          line(cos(a)*dist,depth-sin(a)*hh*1.025,cos(a)*(dist+3*u),depth-sin(a)*(hh*1.025+3*u),'#252f47',1.7*u);
        }
      },tilt(x+span*.5));
    }
    for(const [offset,w,color] of [[7,13,'#192a42'],[10,2,'#b2785c'],[2,4,'#976659'],[0,2,'#ffc47c'],[-2,1.3,'#1a273c']]){
      curve(rail,0,W,u*5,offset*u);fillStroke(null,color,w*u);
    }
    for(let x=0;x<W;x+=u*13){
      line(x,rail(x)+4*u,x,rail(x)+8*u,'#bd956c',2*u);
      line(x,rail(x)-14*u,x,rail(x)-2*u,'#222b42',1.6*u);
    }
    for(const offset of [-14,-8]){
      curve(rail,0,W,u*7,offset*u);fillStroke(null,offset===-14?'#362d41':'#41374b',u*1.65);
      curve(rail,0,W,u*7,(offset-.8)*u);fillStroke(null,'#f1ac718c',u*.66);
    }
    // Foreground promontories obscure the ends of the viaduct.
    for(const side of [0,1]){
      const f=side?.315:.301;
      c.save();if(side){c.translate(W,0);c.scale(-1,1);}
      const edge=x=>h*(.666+.075*x/W+.017*sin(x/W*37));
      curve(edge,0,f*W,3*u);c.lineTo((f+.12)*W,h*.94);c.lineTo(0,h*1.04);fillStroke(vert(h*.65,h*.87,['#254654','#103042']));
      for(let i=0;i<52;i++){
        const x=r(0,f*W);
        shrub(x,edge(x)+u*r(12,40),u*r(7,26),['#244f54','#204753','#254c55','#163d4b'],'#3d716973');
      }
      c.restore();
    }
    // A continuous rail over the grass gives the wheels a clear contact line.
    for(const [offset,w,col] of [[2.3,5,'#302d40'],[1.9,1.3,'#ac6549'],[-.9,1.7,'#ffc980']]){
      curve(rail,0,W,u*5,offset*u);fillStroke(null,col,w*u);
    }
    for(let x=0;x<W;x+=u*13)line(x,rail(x)+3*u,x+u,rail(x)+5*u,'#e0a668',1.7*u);
  }
  function leaf(x,y,angle,len,width,col,vein){
    const a=cos(angle),b=sin(angle);
    const ex=x+len*a,ey=y+len*b;
    const dx=b*width,dy=a*width;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+a*len*.64+dx,y+b*len*.64-dy,ex,ey);
    c.quadraticCurveTo(x+a*len*.48-dx,y+b*len*.48+dy,x,y);
    fillStroke(col);
    if(vein)line(x,y,ex,ey,vein,Math.max(.5,u*.68));
  }
  function fringe(){
    // Interlocking boughs and fern tips frame the valley.
    for(let side=0;side<2;side++){
      c.save();if(side){c.translate(W,0);c.scale(-1,1);}
      const reach=Math.min(W*.135,180*u);
      const thick=side?'#0c1e39':'#0d2137';
      const h1=side?.28:.34;
      for(let branch=0;branch<7;branch++){
        const y=(h1+branch*.07)*h,dx=reach*r(.5,1.23)/(1+branch*.16),dy=-r(36,78)*u;
        const yAt=t=>y+dy*t*t+18*u*t*(1-t);
        c.beginPath();c.moveTo(-12,y+8*u);c.quadraticCurveTo(dx*.52,y+13*u,dx,y+dy);
        c.quadraticCurveTo(dx*.44,y+6*u,-12,y-8*u);fillStroke(thick);
        for(let i=0;i<22;i++){
          const f=r(0,1),len=r(10,38)*u;
          const theta=i%2?r(-1.9,-.7):r(.3,1.42);
          const x=dx*f,yy=yAt(f);
          leaf(x,yy,theta,len,len*r(.28,.62),pick([thick,'#15344a','#16394e','#1c4051']),'#3d69685c');
          if(rand()>.82)circle(x,yy,u*r(1,3),'#ea8476');
        }
      }
      c.restore();
    }
  }
  function hillSample(s,x){
    const t=clamp((x/W-.035)*32/.93,0,31),i=Math.floor(t),k=t-i;
    const a=s.hills[i]??.11,b=s.hills[Math.min(i+1,31)]??.11;
    return a+(b-a)*k;
  }
  const bankY=(s,x)=>h*(.889-.148*hillSample(s,x));
  function fern(x,y,height,angle,main,color){
    const px=f=>x+height*(sin(angle)*f+.19*sin(f*pi*.62)),py=f=>y-height*cos(angle)*f;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(px(.53),py(.42),px(1),py(1));fillStroke(null,main,1.3*u);
    for(let i=1;i<10;i++){
      const t=.1+i*.086;
      for(let j of [-1,1]){
        const len=height*r(.16,.29)*(1-t*.58);
        leaf(px(t),py(t),angle-pi*.5+j*(1.07-.43*t),len,len*.31,color,main);
      }
    }
  }
  function speckFlower(x,y,size,col){
    const a=r(-pi,pi);
    line(x,y,x+size*1.1,y+size*4,pick(['#578578','#4a7669','#476a60']),u*.85);
    for(let i=0;i<5;i++){
      const b=a+i*1.257;
      ellipse(x+cos(b)*size*.6,y+sin(b)*size*.51,size*.66,size*.42,col,b);
    }
    circle(x,y,size*.38,'#ffce87');
  }
  function meadow(s){
    oldHill=s.hills.join(',');
    const prev=c;c=bank.getContext('2d');c.clearRect(0,0,W,H);seed=659;
    const yAt=x=>bankY(s,x);
    const layers=[
      x=>yAt(x)+h*.05+h*.035*sin(8.7*x/W),
      x=>yAt(x),
      x=>h*(.944+.061*cos(9.4*x/W+.5)-.081*Math.abs(x/W-.5)),
      x=>h*(1.056-.175*Math.pow(2*Math.abs(x/W-.5),2))
    ];
    for(let i=0;i<4;i++){
      const fn=layers[i];
      curve(fn,0,W,u*4);c.lineTo(W,H);c.lineTo(0,H);
      fillStroke(vert(h*(i<2?.73:.88),h*(i<2?1.06:1.16),i<2?tone.field:['#174550','#0b283c','#0a1a2e']));
      const scale=(i+1)*u;
      for(let j=0;j<W/(i===1?1.15:2.45)/u;j++){
        const x=rand()*W,yy=fn(x)+r(-1,15)*u;
        const ht=r(1.3,6.6)*scale,lean=r(-.54,.56);
        const col=pick(i===3?['#10293b','#0b2337','#133d46','#16364a']:['#235961','#35716b','#1c4b50','#285858','#43786c','#234350']);
        poly([x,yy,x+ht*lean*.22,yy-ht*.57,x+ht*lean,yy-ht,x+u*1.6,yy],col);
      }
      for(let j=0;j<W/u/5;j++){
        const x=rand()*W,y=fn(x)+u*r(5,69);
        ellipse(x,y,u*r(.6,4.2),u*r(.45,1.5),pick(['#76b69b4c','#538477a4','#17364a8a','#a4b77055']),r(-.36,.34));
      }
      for(let j=0;j<W/(u*14);j++){
        const x=rand()*W,y=fn(x)+u*r(2,52),dl=r(.35,1.24);
        if(i>1 && rand()>.56){
          fern(x,y+20*u,dl*u*r(23,54),r(-1.3,1.14),'#438073',pick(['#1c5555','#286559','#35675c','#0f3a47']));
        }else{
          for(let k=0;k<7;k++){
            const l=r(7,27)*u*dl;
            leaf(x,y,r(-2.87,-.25),l,l*r(.2,.52),pick(['#1a414c','#336860','#25605b','#175050','#408273','#194354']));
          }
        }
      }
      if(i<3)for(let k=0;k<W/u/15;k++){
        const x=rand()*W,y=fn(x)+u*r(-2,33),col=pick(['#f4b474','#f2908e','#d69bc9','#ffde99','#95c1d9','#f9b9a3']);
        for(let j=0;j<r(1,5);j++){
          const a=x+r(-15,15)*u,b=y+r(-8,8)*u;
          if(rand()>.74)speckFlower(a,b,u*r(1.2,3.8),col);
          else circle(a,b,u*r(.55,1.9),col);
        }
      }
    }
    for(let side of [0,1]){
      c.save();if(side){c.translate(W,0);c.scale(-1,1);}
      for(let j=0;j<23;j++){
        const x=r(-.03,.185)*W,y=h*(.84+x/W*.85)+u*r(0,51);
        const height=(1.03-x/W*3.1)*u*r(37,118);
        fern(x,y,height,r(-1.15,1.12),'#488376',pick(['#347164','#2c6961','#21525a','#1a5251']));
        for(let k=0;k<9;k++){
          const len=r(.24,.79)*height;
          leaf(x,y,r(-2.8,-.25),len,len*r(.26,.55),pick(['#296c60','#1e5254','#16434a','#1f5f58','#14384a']),'#6b9b7278');
        }
        if(j%3===0)for(let k=0;k<8;k++)speckFlower(x+r(-21,21)*u,y+r(-33,3)*u,u*r(2,5.6),pick(['#ff9986','#e891bb','#ffcc70']));
      }
      c.restore();
    }
    rect(0,h*.956,W,H-h*.956,vert(h*.956,H,['#06142600','#0514268a','#071427']));
    c=prev;
  }
  function smoke(x,y,t,k,wind=1){
    for(let j=0;j<10;j++){
      const p=((t*.28+j/10)%1);
      const xx=x-k*(p*111*wind+sin(p*9)*5),yy=y-k*(p*58+sin(p*4)*7);
      const a=c.globalAlpha;
      c.globalAlpha=a*(1-p)*.51;
      ellipse(xx,yy,(4+p*19)*k,(5+p*11)*k,'#f9d2bd',-.22);
      circle(xx+5*k,yy-4*k,(3+p*9)*k,'#ffdfc8');
      c.globalAlpha=a;
    }
  }
  function wheel(x,y,r,t){
    at(x,y,r,()=>{
      circle(0,0,1,'#192539','#be7153',.19);
      circle(0,0,.7,'#723d42','#f2af5f',.1);
      for(let n=0;n<4;n++){
        const a=t+pi*.25*n;
        line(cos(a)*.69,sin(a)*.69,-cos(a)*.69,-sin(a)*.69,'#e28e51',.139);
      }
      circle(0,0,.29,'#ffe091');
    });
  }
  function express(x,t,wheelTime){
    const s=u*(small?.67:1.04);
    if(x<-5*s||x>W+305*s)return;
    for(let j=2;j>=0;j--){
      const px=x-(j===0?39:45+86*j)*s;
      if(px<-60*s || px>W+60*s)continue;
      if(j===0)smoke(px+18*s,rail(px)-56*s,t,s,weather==='Breeze'?1.5:1);
      at(px,rail(px)-1.9*s,s,()=>{
        rect(-52,-12,100,4,'#1c2539');
        if(j===0){
          // Recessed cab, firebox, brass domes, rods and cowcatcher.
          rounded(-43,-45,35,34,2,'#ac3b37','#5b3040',1.8);
          rect(-42,-40,32,14,'#742e37');pane(-38,-40,10,12,true,true);pane(-23,-40,10,12,true,true);
          path('M-49 -44L-46 -50Q-28 -55 -8 -50L-4 -44Z','#402e43','#d27f50',1.8);
          line(-48,-45,-6,-45,'#ffcf74',1.8);
          rounded(-10,-34,47,20,7,vert(-34,-14,['#f57c45','#ca4339','#882b34']),'#4d3042',1.6);
          path('M13 -32V-47L10 -53H26L23 -47V-32Z','#32334a','#a4604e',1.6);
          rounded(9,-55,18,5,1.5,'#663641','#e79459',1.5);
          line(13,-46,24,-46,'#ebac5d',2);line(13,-36,23,-36,'#ebac5d',2);
          rounded(-4,-41,10,8,[5,5,0,0],'#e38d4d','#feb264',1.3);
          for(let k of [-7,6,25])line(k,-33,k,-16,'#f1ab58',2.4);
          rounded(30,-34,8,21,3,'#31374e','#ffc36a',1.5);
          rect(-44,-17,84,6,'#903337');rect(-45,-18,86,2,'#efaa5a');
          polygonPlow();
          circle(38,-29,5,'#f9aa58','#572d3a',1);
          circle(39,-29,3.25,'#fff6b8');glow(41,-29,28,'#ffd663a8');
          poly([41,-32,122,-52,128,-10,40,-26],gradient(40,0,118,0,['#ffe69451','#ffe69400']));
          wheel(-28,-9,9,wheelTime);wheel(-5,-9,9,wheelTime);wheel(16,-9,9,wheelTime);wheel(32,-6,5,wheelTime);
          const z=cos(wheelTime)*4,b=sin(wheelTime)*4;
          line(-28+z,-9+b,16+z,-9+b,'#e59967',3.3);
          for(const d of [-28,-5,16])circle(d+z,b-9,1.6,'#ffda88');
        }else{
          const body=j===1?'#993938':'#24616e',bright=j===1?'#e25b3c':'#308282';
          rounded(-41,-41,81,31,2,body,'#152339',2);
          rect(-40,-39,78,4,bright);
          rect(-40,-18,78,3,bright);
          path('M-44 -39Q-44 -46 -36 -46H32Q41 -46 43 -39Z','#253449','#b86a50',1.7);
          line(-44,-39,43,-39,'#ffb355',1.9);
          for(let i=0;i<6;i++)pane(-36+i*12.6,-34,8.5,12,i!==j,true);
          line(-40,-19,39,-19,'#ffb557',1.3);
          line(-40,-11,39,-11,'#aa6955',2);
          for(const wh of [-31,-17,17,31])wheel(wh,-5.7,5.8,wheelTime);
          if(j===2){circle(-41,-22,2.7,'#ff8b57');glow(-42,-22,14,'#ff7d43ae');}
        }
      },tilt(px));
    }
  }
  function polygonPlow(){
    path('M31 -13L40 -14 46 -2 31 -2Z','#a33a32','#ed8051',1.2);
    line(36,-12,41,-3,'#f09d5d',1.2);
  }
  function signal(x,y,power,k){
    at(x,y,k,()=>{
      const stem=(rail(x)-y)/k;
      line(0,6,0,stem,'#233348',3.6);line(-1,7,-1,stem,'#bc8162',1);
      rounded(-3.1,stem-3.5,6.2,3.8,1,'#563c40','#d6965f',.7);
      path('M-7 6L-8 -5 0 -12 8 -5 6 6 0 10Z','#593c4a','#e39651',1);
      path('M-4 5L-5 -3H5L4 5 0 7Z','#ffba58');
      line(0,-3,0,5,'#a8674d',1.2);line(-8,-5,8,-5,'#ffbc75',1.6);
      circle(0,-11,1.4,'#ffe288');
      glow(0,0,19+power*20,'#ffc5549d');
      if(power>.01){glow(0,0,30*power,'#fff387d5');star(0,0,11*power,'#fff9cf');}
    });
  }
  function crystal(x,y,k,power,drop){
    at(x,y,k,()=>{
      glow(0,-2,43,'#46d8fa52');
      const shard=(a,b,z,rot)=>{
        at(a,b,z,()=>{
          path('M-9 13L-10 -12 -1 -26 10 -11 8 14 0 20Z',vert(-25,20,['#b1fdff','#57cbef','#3971ac']),'#cbffff',1.45);
          path('M-9 -12L-1 -25 -3 -7 -8 12Z','#f1feff');
          path('M-3 -7L9 -11 7 14 -1 19Z','#367bc0');
          path('M-3 -7L7 14 0 18Z','#5cadde');
          path('M-1 -25L10 -11 -3 -7Z','#8aebfc');
          path('M-9 -12L-3 -7 -1 19M-3 -7L10 -11M-3 -7L-1 -25',null,'#e1ffff',1.2);
          path('M-8 9L-1 14 7 10',null,'#ffe9a7',1.9);
          star(-6,-13,4,'#fff8e4');
        },rot);
      };
      shard(-11,6,.71,-.39);shard(13,5,.81,.41);shard(0,-2,1,-.04);
      for(let j=0;j<4;j++)leaf(0,20,-.26-j*.8,15+j*2,8,'#277669','#8cd5b1');
      star(13,-18,3+power*7,'#e3ffff');
      if(drop>0){
        c.save();c.globalAlpha*=Math.min(1,drop*2);
        at(0,-32-(1-drop*drop)*72,1,()=>path('M0 -9Q8 2 0 4Q-7 2 0 -9Z','#8bdfff','#edfcff',1.1));c.restore();
      }
      if(power>.01){
        glow(0,-4,52,'#63dcffad');glow(0,-8,32*power,'#f3ffff');
        ellipse(0,-21,30*(1-power),9*(1-power),null, '#daffff',1.4*power);
      }
    });
  }
  function bloom(x,y,k,power,idx,t){
    const choices=[['#ffb08d','#f96e79','#b83c6a'],['#ffced0','#fa819f','#b94379'],['#ffd19d','#ff8a61','#d54e54'],['#ffc1b4','#fc7584','#be3456']];
    const colors=choices[idx%choices.length];
    const lean=sin(t*1.04+idx)*.082+cos(idx*4.18)*.22;
    at(x,y,k,()=>{
      const bend=sin(idx*3)*11;
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-bend,20,bend*2,39,5,71);fillStroke(null,'#124344',5);
      fillStroke(null,'#83ba75',2.4);
      leaf(2,31,-.68,29,14,'#5ca576','#9ec57e');leaf(-1,43,-2.36,36,17,'#438970','#97bf7b');
      leaf(4,53,-.42,24,10,'#357261','#7fb587');
      at(0,0,1+power*.33,()=>{
        glow(0,0,35,colors[1]+'55');
        for(let l=0;l<2;l++){
          const count=l?6:8;
          for(let j=0;j<count;j++){
            const angle=tau*j/count+(l?.38:0);
            at(0,0,l?.76:1,()=>{
              const grad=vert(-22,0,[colors[0],colors[1],colors[2]]);
              path('M0 0C-22 -13 -6 -27 0 -20C6 -27 21 -12 0 0Z',grad,colors[0],.84);
              path('M0 -2Q-4 -9 -2 -15M1 -4Q4 -8 4 -14',null,colors[2]+'73',.7);
            },angle);
          }
        }
        circle(0,0,8,'#bc4e4f');circle(0,0,6.6,'#ffb338');
        for(let i=0;i<11;i++)circle(cos(i*.571)*6.5,sin(i*.571)*6.5,1.28,'#ffe88b');
        circle(0,0,3.8,'#fff099');glow(0,0,17,'#ffec8c95');
        if(power>.04){glow(0,0,42*power,'#ffbc74db');star(0,0,13*power,'#fff9c9');}
      },lean);
    });
  }
  function bug(x,y,k,power,t,idx){
    const flutter=.66+.27*sin(t*9+idx);
    const a=sin(idx*24.75)*.83+sin(t*.72+idx)*.16;
    at(x,y,k*(1+power*.45),()=>{
      glow(0,0,27+4*cos(t*2+idx),'#ffb50060');
      glow(0,2,14,'#ffda67ad');
      for(const sign of [-1,1]){
        c.save();c.scale(sign,flutter);
        path('M1 0C1 -17 13 -15 12 -9Q11 -4 1 0Z','#fff2c4cd','#fff7cd',.9);
        path('M1 0C12 -5 16 1 9 2Q5 3 1 0Z','#ffdf94aa','#ffeda3',.65);
        line(1,-1,9,-9,'#ffca696e',.7);c.restore();
      }
      ellipse(0,.5,3.5,6.4,'#a9602a');
      circle(0,-4,2.7,'#7c5039');
      ellipse(0,3,3.7,5.25,'#ffda4c',0,'#ffeba0',.85);
      circle(0,4,2.65,'#fffac2');glow(0,4,10,'#fff495cc');
      path('M-1 -4Q-4 -9 -5 -8M1 -4Q3 -9 5 -8',null,'#ffdf95',.8);
      if(power>.04){glow(0,4,24,'#ffe579eb');star(0,2,12*power,'#fffde1');}
    },a);
  }
  function floaters(t){
    for(let i=0;i<points.length;i++){
      const {x,y,v}=points[i];
      c.globalAlpha=.46+.38*sin(i+t*1.7);star(x,y,v*1.3,'#fff4c6');
    }
    c.globalAlpha=1;
    for(let i=0;i<ripples.length;i++){
      const {x,y,len}=ripples[i];
      if(y>h*.68)continue;
      ellipse(x+u*5*sin(i+t),y,len*(6+4*sin(i*7+t)),.64*u,'#ffe9b8');
    }
    // A passing star draws a short cadence over the lake at the end of a phrase.
    const beat=Sound.phase();
    if(Sound.playing && !reduced.matches && beat>58 && weather!=='Rain'){
      const pass=Sound.section(),v=(beat-58)/6;
      const x=W*(.25+.37*hash(502+pass)+.18*(.5-v)),y=h*(.16+.17*v);
      c.save();c.globalAlpha=.88*sin(v*pi);
      const trail=gradient(x,y,x+u*95,y-34*u,['#fff9b5','#ffe29600']);
      poly([x,y-1.6*u,x+95*u,y-35*u,x,y+.5*u],trail);
      star(x,y,5*u,'#fff6b8');glow(x,y,15*u,'#fff2bc91');
      c.restore();
    }
    const home=stationBase();smoke(home.x-10*home.size,home.y-72*home.size,t*.38,home.size*.55,weather==='Breeze'?1.5:1);
    if(weather==='Lanterns' && window.Lanterns)window.Lanterns.draw(c,{W,H,h,u,t,phase:Sound.phase(),playing:Sound.playing,reduced:reduced.matches,small});
  }
  function air(t){
    for(let i=0;i<(small?42:99);i++){
      const x=(hash(i)*W+u*7*cos(t*.62+i*6)+W)%W,y=(.49+hash(i+124)*.56)*h+u*9*sin(i+t*.57);
      const v=.57+.38*sin(t*1.85+i);
      if(i%3===0)glow(x,y,(6+v*6)*u,'#ffe57866');
      circle(x,y,(.49+v*1.68)*u,'#ffdc84');
    }
    if(weather==='Rain'){
      rect(0,0,W,H,'#19294529');
      for(let i=0;i<(small?75:165);i++){
        const a=hash(i+79),x=(W+W*hash(i)-t*27*u+W*10000)%W,y=(hash(i+23)*H+t*u*(275+a*132))%H;
        line(x,y,x-1.6*u,y+(8+11*a)*u,'#bfe4ff63',u*.94);
      }
    }else if(weather==='Breeze'){
      for(let i=0;i<28;i++){
        const x=(hash(i)*W+t*u*(40+hash(i+12)*47))%(W+60)-30,y=(.31+.69*hash(i+37))*h+sin(t+i)*20*u;
        ellipse(x,y,4.6*u,2*u,i%2?'#ffba99d4':'#ffd491ab',t+cos(i));
      }
    }
  }
  // Instrument coordinates are reversible, including the constraints that
  // keep a station on the rails and roots in the soil.
  function bounds(type,x){
    if(type==='train')return [rail(x)-14*u,rail(x)-42*u];
    if(type==='hill')return [h*.889,h*.741];
    if(type==='glass')return [h*.933,h*.75];
    if(type==='flower')return [h*.963,h*.752];
    return [h*.59,Math.min(h*.374,Math.max(h*.136,small?114:88))];
  }
  function point(n,t=0){
    const x=xFor(n.step)*W,[bottom,top]=bounds(n.type,x);
    const y=bottom+(top-bottom)*n.y;
    if(n.type==='firefly'){
      const d=(weather==='Breeze'?1.7:1)*(small?.57:1);
      return {x:x+sin(t*.86+n.step)*4*u*d,y:y+cos(t*1.05+n.step)*6*u*d};
    }
    return {x,y};
  }
  function fromPoint(type,x,y){
    const step=stepFor(x/W),[bottom,top]=bounds(type,x);
    return {type,step:type==='hill'?step-step%2:step,y:Math.round(clamp((bottom-y)/(bottom-top))*100)/100};
  }
  const time=()=>reduced.matches?0:performance.now()*.001;
  function hit(s,x,y,touch=false,prefer=null){
    let best=null,dist=Infinity;
    for(const n of s.notes){
      const p=point(n,time());
      const radius=n.type==='train'?12:n.type==='firefly'?16:24;
      const d=Math.hypot(p.x-x,p.y-y);
      const cost=d-(n.type===prefer?6:0);
      if(d<Math.max(touch?20:11,radius*u) && cost<dist){dist=cost;best=n;}
    }
    if(!best && Math.abs(y-bankY(s,x))<(touch?23:12)){
      const n=fromPoint('hill',x,y),value=s.hills[n.step/2];
      if(value!==null)best={...n,y:value};
    }
    return best;
  }
  function resize(s){
    W=window.innerWidth;H=window.innerHeight;
    const hint=document.querySelector('#hint').getBoundingClientRect();
    h=document.body.classList.contains('listening')?H*.898:(hint.height?hint.top:document.querySelector('#dock').getBoundingClientRect().top)-1;
    small=W<720 && W<h*1.4;
    u=clamp(Math.min(W/1260,h/640),small?.655:.39,1.6);
    if(small)u=Math.min(u,h/570);
    dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3350000/(W*H)));
    for(let canvas of [front,back,bank]){
      canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
      const g=canvas.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
      g.lineJoin='round';g.lineCap='round';
    }
    mapKey='';oldHill='';staticPaint(s);if(!screen){grain();screen='painted';}
  }
  function staticPaint(s,sketch=false){
    if(mapKey!==s.palette){
      mapKey=palette=s.palette;tone=worlds[palette];seed=356;
      c=back.getContext('2d');
      drawSky();drawLand();grove();bridge();fringe();oldHill='';
    }
    if(!sketch && oldHill!==s.hills.join(','))meadow(s);
    weather=s.weather;c=front.getContext('2d');
  }
  function trainAt(s,x,y){
    if(!s.notes.some(n=>n.type==='train'))return false;
    const px=(Sound.positioned?xFor(Sound.phase()):.392)*W;
    const size=u*(small?.67:1.04);
    return x>=px-84*size && x<=px+5*size && y>=rail(x)-53*size && y<rail(x)+3*size;
  }
  function draw(s,focus,preview,sketch=false){
    staticPaint(s,sketch);
    const phase=Sound.phase(),on=Sound.playing,t=time(),tick=duration(s);
    const u1=small?u*.82:u;
    c.clearRect(0,0,W,H);
    floaters(t);
    const ok=Object.fromEntries(Score.parts.map(k=>[k,audible(s,k)&&s.tracks[k].volume>0]));
    function power(n){
      if(!ok[n.type])return 0;
      const a=on?((phase-n.step+64)%64)*tick:9;
      const b=preview && preview.type===n.type && preview.step===n.step?(performance.now()-preview.at)/1000:9;
      return Math.max(0,1-Math.min(a,b)/(n.type==='flower'?1.2:.67))**2;
    }
    const sx=(Sound.positioned?xFor(phase):.392)*W;
    const lights=s.notes.filter(n=>n.type==='train');
    for(let n of lights){
      let {x,y}=point(n);const p=power(n);
      const z=lights.length>22?(small?.55:.72):.88;
      c.globalAlpha=ok.train?1:.46;
      signal(x,y,p,u1*z);
    }
    c.globalAlpha=ok.train?1:.48;
    if(lights.length){
      express(sx,t,sx*.112/u);
      if(Sound.positioned && sx<W*.38)express(sx+W*.93,t,(sx+W*.93)*.112/u);
    }
    c.globalAlpha=1;
    if(on&&ok.train){
      for(const n of lights){
        const p=power(n);
        if(p<.03)continue;
        const {x,y}=point(n);
        const yy=y-31*(1-p)*u;
        glow(x,yy,(18+10*p)*u,'#ffb15677');
        star(x,yy,13*p*u,'#fff291');
      }
    }
    const cut=Math.floor(h*.55*dpr);
    c.drawImage(bank,0,cut,bank.width,bank.height-cut,0,cut/dpr,W,H-cut/dpr);
    if(window.Fox){
      const size=u*(small?.62:.87);
      const x=W*(small?.102:.135);
      window.Fox.draw(c,{x,y:Math.max(bankY(s,x)+7*u,rail(x)+58*size),size,t,phase,playing:on,reduced:reduced.matches});
    }
    if(on && ok.hill){
      let k=Math.floor(phase/2),q=s.hills[k];
      if(q!==null){
        const x=xFor(phase)*W,y=bankY(s,x),p=1-(phase%2)/2;
        glow(x,y,(28+16*p)*u,'#abfdc070');
        star(x,y,10*p*u,'#fff39c');
      }
    }
    if(focus?.type==='hill'||sketch){
      curve(x=>bankY(s,x),0,W,4*u);fillStroke(null,sketch?'#ffeb99':'#fff1a77a',2*u);
      s.hills.forEach((v,i)=>{if(v!==null)circle(xFor(i*2)*W,bankY(s,xFor(i*2)*W),2.6*u,'#fff1a7');});
    }
    const ordered=s.notes.filter(n=>n.type!=='train').sort((a,b)=>a.step-b.step);
    let last=null;
    for(const n of ordered){
      if(n.type!=='firefly')continue;
      const {x,y}=point(n,t);
      if(last && n.step-last.step<8 && ok.firefly){
        const dx=x-last.x,dy=y-last.y;
        for(let j=1;j<12;j++){
          const f=j/12;
          const yy=last.y+dy*f+u*(8*sin(f*pi)*cos(n.step)+sin(f*tau+n.step)*4);
          circle(last.x+dx*f,yy,(.38+.69*hash(j+n.step))*u,j%3===0?'#ffe892c9':'#ffe6b481');
        }
      }
      last={x,y,step:n.step};
    }
    for(const n of ordered){
      const {x,y}=point(n,t),p=power(n);
      c.globalAlpha=ok[n.type]?1:.46;
      if(n.type==='flower')bloom(x,y,u1*(.76+hash(n.step)*.47),p,n.step,t);
      if(n.type==='glass'){
        const left=(n.step-phase+64)%64*tick;
        crystal(x,y,u1*(.72+hash(n.step)*.27),p,on&&ok.glass?clamp(1-left/.67):0);
      }
      if(n.type==='firefly')bug(x,y,u1*(.76+hash(n.step)*.37),p,t,n.step);
      if(p>.02){
        for(let i=0;i<5;i++){
          const a=i*1.257+n.step,l=(1-p)*42*u;
          star(x+cos(a)*l,y+sin(a)*l-l*.38,4*p*u,n.type==='glass'?'#dfffff':'#ffe49e');
        }
      }
    }
    c.globalAlpha=1;air(t);
    if(focus){
      const p=point(focus,t);
      const l=focus.type==='firefly'?20:focus.type==='train'?14:27;
      const col=focus.erasing?'#ffb8a3':'#fff4ba';
      if(!focus.existing){
        c.globalAlpha=.56;
        if(focus.type==='flower')bloom(p.x,p.y,u1,0,focus.step,t);
        if(focus.type==='firefly')bug(p.x,p.y,u1,0,t,focus.step);
        if(focus.type==='train')signal(p.x,p.y,0,u1*.8);
        if(focus.type==='glass')crystal(p.x,p.y,u1*.8,0,0);
        c.globalAlpha=1;
      }
      c.setLineDash([3.5,4]);circle(p.x,p.y,Math.max(14,l*u1),null,col,1.6);c.setLineDash([]);
    }
  }
  return {resize,draw,point,fromPoint,hit,time,trainAt,get height(){return h;},get reduced(){return reduced.matches;}};
})();
