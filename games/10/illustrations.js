(() => {
'use strict';
let c,seed;
const {sin,cos,PI,pow,exp,hypot,sqrt,abs,min,max}=Math;
const T=2*PI,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const G=()=>sqrt(-2*Math.log(1-R()))*sin(T*R());
function sheet(w,h){
  const a=document.createElement('canvas');
  a.width=w;a.height=h;c=a.getContext('2d');return a;
}
function grad(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function fill(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function orb(x,y,r,color){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=color;c.fill();}
function glow(x,y,r,color){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');fill(x-r,y-r,2*r,2*r,g);}
function ellipse(x,y,w,h,a,color,l=1){c.beginPath();c.ellipse(x,y,w,h,a,0,T);c.strokeStyle=color;c.lineWidth=l;c.stroke();}
function line(p,color,l=1){
  c.beginPath();c.moveTo(...p[0]);for(let i=1;i<p.length;i++)c.lineTo(...p[i]);c.lineWidth=l;c.strokeStyle=color;c.stroke();
}
function gleam(x,y,r,color){
  glow(x,y,r*10,color+'32');glow(x,y,r*3.4,color+'92');
  orb(x,y,r*.54,'#ffffff');
  c.fillStyle=color+'a0';
  c.beginPath();c.moveTo(x-r*5,y);c.quadraticCurveTo(x,y,x,y-r*7);
  c.quadraticCurveTo(x,y,x+r*5,y);c.quadraticCurveTo(x,y,x,y+r*7);
  c.quadraticCurveTo(x,y,x-r*5,y);c.fill();
}
window.drawSky=(w,h,ratio)=>{
  const a=sheet(w*ratio,h*ratio);seed=3165;c.scale(ratio,ratio);
  fill(0,0,w,h,'#030914');
  glow(w*.53,h*.42,w*.52,'#172a46b5');glow(w*.83,h*.31,w*.35,'#19395e60');
  c.globalCompositeOperation='lighter';
  for(let i=0;i<320;i++){
    const x=R()*w,y=h*(.85-.76*x/w+G()*.15);
    glow(x,y,w*(R()*.105+.01),R()<.6?'#182e530d':'#3e27550b');
  }
  for(let i=0;i<min(12500,w*h/134);i++){
    const x=R()*w,y=R()*h,b=R()**6,r=.32+.81*b;
    const color=R()<.14?'#ffcd98':R()<.44?'#88c6ff':'#e6efff';
    c.globalAlpha=R()*.55+.08;
    orb(x,y,r,color);
    if(b>.9)glow(x,y,4,color+'54');
    if(b>.99&&R()<.55){c.globalAlpha=.85;gleam(x,y,.6+R()*1.03,color);}
  }
  c.globalAlpha=1;
  return a;
};
window.illustrate=i=>{
  const a=sheet(1920,1280);seed=3821+i;c.setTransform(1.6,0,0,1.6,960,640);
  c.lineCap=c.lineJoin='round';
  [web,null,solar,null,city,window.drawStargazer,cell,dna,atom,proton,window.drawTissue][i](c);
  return a;
};
function web(){
  const nodes=[[86,12],[-209,-104],[-51,27],[186,-109],[-115,183],[269,127]];
  for(let i=0;i<93;i++)nodes.push([R()*1140-570,R()*704-352]);
  c.globalCompositeOperation='lighter';
  c.globalAlpha=.72;
  nodes.forEach(([x,y],i)=>{
    const neighbors=nodes.map(([X,Y],k)=>[hypot(x-X,y-Y),X,Y,k]).sort((a,b)=>a[0]-b[0]).slice(1,5);
    for(const [dist,X,Y,k] of neighbors){
      if(k<i&&dist<120)continue;
      const bend=G()*dist*.12;
      const path=(t,off)=>[x+(X-x)*t+(Y-y)/dist*off,y+(Y-y)*t-(X-x)/dist*off];
      for(let j=0;j<32;j++){
        const d=G()*7,pts=[];
        for(let l=0;l<=30;l++){
          const t=l/30;
          pts.push(path(t,sin(t*PI)*(bend+d+sin(11*t+j)*d*.25)+G()*.63));
        }
        line(pts,j%3?'#4298f710':'#ceb8ff12',R()*1.4);
      }
      for(let j=0;j<360;j++){
        const t=R(),[px,py]=path(t,sin(t*PI)*bend+G()*(R()*14+.5));
        fill(px,py,.55+R()*.73,.8,R()<.9?'#9ddaff85':'#ffe0ab');
      }
    }
    const size=i<3?19:3+R()**2*13;
    glow(x,y,size*3,'#334bc07a');glow(x,y,size,'#6997ffd6');glow(x,y,size*.47,'#ffd3c2b9');
    for(let j=0;j<size*23;j++)orb(x+G()*size*.57,y+G()*size*.55,.2+R()**5*1.14,R()<.8?'#d4eaff8e':'#ffce98ae');
    gleam(x,y,size*.115,'#ffecdb');
  });
}
function ball(x,y,r,colors){
  const g=grad(c.createRadialGradient(x-.39*r,y-.5*r,r*.03,x,y,r),colors);
  orb(x,y,r,g);
}
function solar(){
  c.save();c.rotate(-.16);
  const planets=[[58,2.4,4,'#aaa09a'],[85,4.35,7,'#f9b37c'],[116,5.981,8,'#59afff'],[145,1.76,6,'#ed7950'],[219,.8,25,'#e1a673'],[281,3.98,18,'#e3bf8a'],[352,2.38,14,'#5fc9d2'],[415,5.76,13,'#416cdf']];
  for(const [r] of planets)ellipse(0,0,r,r*.49,0,'#c9dded6e',.69);
  for(let j=0;j<5300;j++){
    const a=R()*T,r=(j<3800?177:455)+G()*10;
    orb(cos(a)*r,sin(a)*r*.49,.13+R()**4*.9,'#a4bfda77');
  }
  glow(0,0,226,'#ff7d1638');glow(0,0,112,'#ff861a80');glow(0,0,64,'#ffaf33e6');
  for(let j=0;j<800;j++){
    const a=R()*T,d=36+R()**5*42;line([[cos(a)*32,sin(a)*32],[cos(a)*d,sin(a)*d]],'#ffda7840',.38);
  }
  ball(0,0,34,['#ffffff','#fff6b8','#ffca72','#ff7b13']);
  for(let j=0;j<3800;j++){
    let a=R()*T,r=sqrt(R())*34;orb(cos(a)*r,sin(a)*r,R()*.91,R()<.6?'#fffbdc66':'#f77d1844');
  }
  planets.forEach(([r,a,s,col],i)=>{
    const x=r*cos(a),y=r*sin(a)*.49;
    c.save();c.translate(x,y);
    if(i===5)for(let k=0;k<23;k++)ellipse(0,0,23+k*.65,7+k*.21,-.19,k===15?'#44302b':'#f7daaa99',.7);
    c.rotate(Math.atan2(y,x));
    glow(0,0,s*1.65,col+'48');
    ball(0,0,s,['#ffefd2',col,col,'#17192a','#020713']);
    c.beginPath();c.arc(0,0,s,0,T);c.clip();c.rotate(-Math.atan2(y,x)-.22);
    if(i===4||i===5)for(let j=-s;j<s;j++)line([[-s,j],[0,j+1],[s,j]],R()<.52?'#ffebc179':'#48241950',R()*2.2);
    if(i===2)for(let j=0;j<24;j++)orb(G()*5,G()*6,R()*2,'#acddad79');
    c.restore();
    if(i===5)for(let k=0;k<23;k++){
      c.beginPath();c.ellipse(x,y,23+k*.65,7+k*.21,-.19,0,PI);c.strokeStyle='#ffdda994';c.lineWidth=.72;c.stroke();
    }
  });
  c.restore();
}
function city(){
  const horizon=56;
  glow(0,10,415,'#53386c45');
  c.save();
  c.beginPath();c.rect(-490,-265,980,550);c.clip();
  fill(-490,-260,980,550,grad(c.createLinearGradient(0,-253,0,65),['#020c2000','#1838739a','#66497d','#f67656','#ffbf6a']));
  glow(-139,-52,115,'#ffe9b791');orb(-139,-52,33,'#ffe7b5');
  for(let i=0;i<112;i++)fill(G()*222,-90+G()*43,R()**2*110,.4+R()**4*3,'#ffd3ab39');
  for(let k=0;k<3;k++){
    const ridge=[[-500,70]];
    for(let j=-500;j<=500;j+=4)ridge.push([j,18*k-14+sin(j*.025+2*k)*16+cos(j*.061)*6+G()*1.5]);
    ridge.push([500,70]);line(ridge,'#76486b',1);c.fillStyle=['#7b4767','#50416a','#233659'][k];c.fill();
  }
  for(let k=0;k<3;k++)for(let x=-475;x<475;){
    const w=4+R()*(8+k*7),h=(10+R()**3*68)*(1+.65*cos(x*.046))*(1-.18*k);
    const y=horizon-h;const col=['#534568','#2a3352','#0c182d'][k];
    fill(x,y,w,h,col);fill(x,y+2,w*.15,h-2,'#f8a2673b');
    if(R()<.36)fill(x+w*.6,y-8,.8,8,col);
    for(let j=3;j<h;j+=3.8)for(let l=2;l<w-1;l+=3)if(R()<.45)fill(x+l,y+j,1.3,1.15,R()<.7?'#ffc784b7':'#9dd2ed8c');
    x+=w+R()*3;
  }
  fill(-490,56,980,210,grad(c.createLinearGradient(0,56,0,243),['#304d6d','#163353','#061326','#04091400']));
  for(let j=0;j<7400;j++){
    const x=G()*244,y=R()**1.5*183;
    const light=abs(x+130)<(y*.16+10)||abs(x-80)<12||abs(x+33)<8;
    fill(x,56+y,R()*(2+y*.08),.5+R()*.72,light?'#ffc2749c':R()<.55?'#669ac93f':'#080e285e');
  }
  for(const x of [-282,81]){
    fill(x-18,-36,36,93,'#0a1426');fill(x-21,-40,42,6,'#111f37');fill(x-20,-41,40,1.6,'#fed992');
    for(let y=-26;y<55;y+=8)for(let j=-15;j<=15;j+=5)fill(x+j,y,2,4,R()<.5?'#fed78e':'#254769');
  }
  for(let i=-1;i<=1;i+=2){
    let x=i*244;fill(x-2,-61,5,120,'#101931');
    gleam(x,-61,1.6,'#ffba61');
    const cable=[];
    for(let j=0;j<=98;j++){
      const s=j/98,y=33-94*(s*2-1)**2;
      cable.push([x*s,y]);if(j%3===0)line([[x*s,y],[x*s,39]],'#101934',.84);
    }
    line(cable,'#192138',2);line([[0,40],[x,40]],'#081126',4);
    for(let j=0;j<36;j++)orb(x*j/36,37,.9,'#ffbd61');
  }
  c.globalCompositeOperation='destination-in';
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(.64,'white');g.addColorStop(1,'#ffffff00');
  c.scale(468,257);fill(-1.1,-1.1,2.2,2.3,g);c.restore();
}
function cell(){
  glow(0,0,295,'#205a7d95');
  c.save();
  function membrane(r,offset){
    const p=[];
    for(let i=0;i<241;i++){
      const a=i/240*T,t=r*(1+.08*sin(4*a+offset)+.035*sin(7*a-offset)+.01*sin(19*a));
      p.push([cos(a)*t*1.17,sin(a)*t]);
    }return p;
  }
  line(membrane(178,1),'#81f1de',4);
  c.fillStyle=grad(c.createRadialGradient(0,0,15,0,0,218),['#174565','#1f6982','#1b4869','#0d2044']);c.fill();c.clip();
  for(let i=0;i<19;i++)line(membrane(176-i*1.07,1),'#59e3dc4a',.6);
  for(let i=0;i<108;i++){
    const a=R()*T,pts=[];
    for(let j=0;j<93;j++){
      const t=a+sin(j*.063+a)*.4+j*.007;pts.push([cos(t)*j*2.7+24,sin(t)*j*2.45]);
    }
    line(pts,'#61d6d73f',R()*1.7);
  }
  for(let i=0;i<2900;i++){
    const x=G()*125,y=G()*124,r=.5+R()**9*7;
    orb(x,y,r,R()<.5?'#84f7e054':'#071e4959');
    if(r>3)ellipse(x,y,r,r,0,'#acfbe366',.6);
  }
  for(let j=0;j<15;j++){
    const a=(j/15)*T,r=105+R()*50;
    c.save();c.translate(cos(a)*r*1.25,sin(a)*r);c.rotate(R()*T);
    glow(0,0,38,'#ffb34364');
    c.scale(1,.5);ball(0,0,23,['#fbd287','#df7f52','#ae4240','#64334a']);
    const pts=[];for(let i=-16;i<17;i++)pts.push([i,sin(i*.88)*10]);
    line(pts,'#713849',4);line(pts,'#ffc794',1.65);c.restore();
  }
  for(let i=0;i<8;i++){
    const pts=[];
    for(let j=0;j<80;j++){const a=j/60+2.35,r=77+i*6+4*sin(11*a+i*.2);pts.push([33+cos(a)*r,-13+sin(a)*r]);}
    line(pts,'#09204d',6);line(pts,'#91bded',2);
  }
  c.restore();
  glow(43,-14,98,'#ba74ffab');
  ball(43,-14,66,['#e2b9ee','#ad7ad2','#6e4a95','#291a59','#af79d0']);
  for(let i=0;i<420;i++){
    const a=R()*T,r=sqrt(R())*62;orb(43+cos(a)*r,-14+sin(a)*r,R()*2.5,'#ffcefc55');
  }
  ball(51,-14,22,['#faacd4','#af5189','#571c5c']);
  for(const [x,y] of membrane(178,1))orb(x,y,1.8,'#befff6d2');
}
function dna(){
  c.save();c.rotate(.52);
  glow(0,0,300,'#2443819c');
  const tones=[['#ffbc74','#c56058'],['#80ffe1','#2696a8'],['#ff9b9f','#ba4278'],['#c3b4ff','#6965c0']];
  for(let layer=0;layer<3;layer++){
    for(let j=-102;j<=102;j++){
      const y=j*3.1,phase=y/40+.59;
      c.globalAlpha=min(1,(320-abs(y))*.014);
      if(layer===1){
        if(j%4)continue;
        const t=Math.floor(R()*4),a=cos(phase)*80;
        line([[-a,y],[a,y]],'#0c1a34',8);
        for(let k=0;k<2;k++){
          const col=tones[k?t^1:t];
          const x=a*(k?-1:1);
          line([[x,y],[x*.035,y]],col[1],6.9);
          line([[x,y-1.6],[x*.035,y-1.6]],col[0],2.65);
        }
      } else for(let k=0;k<2;k++){
        const a=phase+k*PI,x=cos(a)*80,z=sin(a);
        if((layer===0)!==(z<0))continue;
        const r=6+z*2;
        glow(x,y,r*3.3,k?'#ff8b5443':'#47e4fa43');
        ball(x,y,r,k?['#fffbd3','#ffad60','#b2433b','#7b2936']:['#e6ffff','#5ae7f6','#2178ac','#102f6e']);
        orb(x-2,y-2,1.1,'#ffffff8e');
      }
    }
  }
  c.restore();
}
function atom(){
  c.globalCompositeOperation='lighter';
  glow(0,0,244,'#55247a85');glow(0,0,123,'#4279dc69');
  for(let i=0;i<58000;i++){
    const a=R()*T,k=i%3;
    let x,y;
    if(k===0){x=G()*52;y=G()*52;}
    else{
      const orient=(k===1?.58:2.15)+(R()<.5?PI:0);
      const r=127+G()*44;
      x=cos(orient)*r+cos(a)*G()*48;y=sin(orient)*r+sin(a)*G()*48;
    }
    const size=.26+R()**8*1.29;
    fill(x,y,size,size,k===0?'#ab97fb9b':k===1?'#52c3ff8c':'#d18bff97');
  }
  for(let i=0;i<3;i++){
    c.rotate(PI/3);
    const g=grad(c.createLinearGradient(-150,0,150,0),['#5dcfff00','#7acbff65','#d08bff00']);
    ellipse(0,0,218,87,.62,g,.84);
  }
  glow(0,0,61,'#ff844aae');glow(0,0,36,'#ffbe60ef');
  c.globalCompositeOperation='source-over';
  for(let i=0;i<12;i++){
    const a=i*2.39996,r=5*sqrt(i);ball(r*cos(a),r*sin(a),6.2,i%2?['#ffffff','#ffd384','#c06341']:['#ffffda','#e97456','#832a3f']);
  }
}
function proton(){
  const nodes=[[-80,-55],[91,-37],[-2,89]];
  const palette=['#ff7652','#4bceff','#b98aff'];
  c.globalCompositeOperation='lighter';
  glow(0,0,260,'#70255676');
  for(let i=0;i<239;i++){
    const points=[],a=R()*T,r=R()*33+145;
    for(let j=0;j<=110;j++){
      const t=j/110*T,d=r+21*sin(t*3+a)+10*sin(t*7+a*2)+7*sin(t*4+a*7);
      points.push([cos(t)*d,sin(t)*d]);
    }
    line(points,palette[i%3]+'1d',R()*.87);
  }
  for(let i=0;i<3;i++){
    const [x,y]=nodes[i],[X,Y]=nodes[(i+1)%3];
    for(let j=0;j<80;j++){
      const p=[],d=G()*36;
      for(let k=0;k<120;k++){
        const t=k/119,r=sin(t*PI)*d,a=t*PI*9+j;
        p.push([x+(X-x)*t+r*cos(a)*.32+r*.4,y+(Y-y)*t+r*sin(a)*.42+r*.7]);
      }
      line(p,palette[i]+'3a',R()*1.18);
    }
    glow(x,y,82,palette[i]+'be');glow(x,y,43,palette[i]);gleam(x,y,5,palette[i]);
  }
  for(let j=0;j<4900;j++){
    const a=R()*T,r=R()**.48*197+G()*12;
    orb(cos(a)*r,sin(a)*r,.2+R()**5*1.3,palette[j%3]+'8e');
  }
}
})();
