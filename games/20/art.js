'use strict';
const $ = id => document.getElementById(id);
const many = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
function seed(n) {
  return () => (n = Math.imul(n, 1664525) + 1013904223 >>> 0) / 4294967296;
}

function texture() {
  const rand = seed(124);
  const c = document.createElement('canvas');
  c.width=c.height=170;
  const g=c.getContext('2d'), img=g.createImageData(170,170);
  for(let i=0;i<img.data.length;i+=4) {
    const k=rand()<.52 ? 0 : 255;
    img.data.set([k,k,k,rand()*17],i);
  }
  g.putImageData(img,0,0);
  document.documentElement.style.setProperty('--grain','url('+c.toDataURL()+')');
  return c;
}
const grain = texture();
function wood() {
  const c=$('wood'), rand=seed(1988), ctx=c.getContext('2d');
  c.width=1560; c.height=1024;
  const cols=['#683a24','#563021','#744027','#5b321e','#66341f','#733f26'];
  for(let j=0;j<6;j++){
    ctx.save();ctx.translate(0,j*178-31);
    ctx.fillStyle=cols[j];ctx.fillRect(0,0,1560,178);
    const kx=rand()*1500,ky=rand()*150;
    ctx.beginPath();ctx.rect(0,0,1560,178);ctx.clip();
    for(let i=0;i<560;i++){
      const y=rand()*214-20,v=rand()*3,phase=rand()*.45;
      ctx.beginPath();
      for(let x=0;x<=1570;x+=8){
        const dx=(x-kx)/130,dy=(y-ky)/26;
        const wy=7*Math.sin(.006*x+y*.011+j)+4*Math.sin(x*.014+y*.009+phase)+v*Math.cos(.03*x+y*.21+phase)+dy*24*Math.exp(-dx*dx-dy*dy);
        ctx.lineTo(x,y+wy+rand()*.7);
      }
      ctx.strokeStyle=rand()<.4?'rgba(234,154,82,'+rand()*.126+')':'rgba(34,12,8,'+rand()*.27+')';
      ctx.lineWidth=rand()**3*3+.4;ctx.stroke();
    }
    for(let i=0;i<40;i++){
      ctx.strokeStyle='rgba(25,7,3,'+(rand()*.24)+')';ctx.lineWidth=rand()*1.6;
      ctx.beginPath();ctx.ellipse(kx,ky+2,4+i*1.6,2+i*.42,.015,0,Math.PI*2);ctx.stroke();
    }
    const edge=ctx.createLinearGradient(0,0,0,178);
    [[0,'#1f0a04'],[.01,'#fbd2984d'],[.027,'#ec9a560f'],[.93,'#15050000'],[.98,'#1a06064d'],[1,'#130603']].forEach(([n,v])=>edge.addColorStop(n,v));
    ctx.fillStyle=edge;ctx.fillRect(0,0,1560,178);ctx.restore();
  }
  ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,1560,1024);
}
function cloth(){
  const c=$('cloth'),ctx=c.getContext('2d'),rand=seed(251);
  const w=c.width=Math.round(c.clientWidth*1.45),h=c.height=Math.round(c.clientHeight*1.45);
  const step=Math.round(Math.min(w/24,h/18)), sx=step*.84, sy=sx;
  const light=ctx.createRadialGradient(w*.29,h*.31,10,w*.3,h*.3,w*.73);
  light.addColorStop(0,'#488477');light.addColorStop(.55,'#286159');light.addColorStop(1,'#143b38');
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#e1d7a982';ctx.lineWidth=1.65;
  ctx.beginPath();ctx.roundRect(15,15,w-30,h-30,15);ctx.stroke();
  ctx.strokeStyle='#e1d7a94a';ctx.strokeRect(sx,sy,w-2*sx,h-2*sy);
  ctx.font='bold '+Math.max(9,step*.245)+'px monospace';ctx.fillStyle='#efe5ba91';
  for(let dir=0;dir<2;dir++){
    ctx.save();if(dir)ctx.transform(0,1,1,0,0,0);
    const l=dir?h:w,b=dir?w:h;
    for(let i=0;sx+i*step<l-sx;i++){
      const x=Math.round(sx+i*step)+.5;
      ctx.strokeStyle=i%5?'#f7efb42c':'#f7efb449';ctx.lineWidth=i%5?1:1.55;
      ctx.beginPath();ctx.moveTo(x,sy);ctx.lineTo(x,b-sy);ctx.stroke();
      ctx.strokeStyle='#fbefd680';ctx.lineWidth=1;
      for(let k=0;k<10&&x+k*step/10<l-sx;k++){
        ctx.beginPath();ctx.moveTo(x+k*step/10,sy);ctx.lineTo(x+k*step/10,sy-step*(k%5?.104:.21));ctx.stroke();
      }
      if(step>=36 && (i%2===0||step>46)){
        ctx.save();ctx.translate(x-4,sy-step*.3);if(dir)ctx.transform(0,1,1,0,0,0);ctx.fillText(i,0,0);ctx.restore();
      }
    }
    ctx.restore();
  }
  for(let i=0;i<310;i++){
    const x=rand()*w,y=rand()*h,a=rand()*6.28,l=rand()**4*220+3;
    ctx.lineWidth=rand()*2;ctx.strokeStyle=rand()<.52?'#00222144':'#ecdb9d30';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);ctx.stroke();
  }
  ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,w,h);
  const vignette=ctx.createLinearGradient(0,0,0,h);
  vignette.addColorStop(0,'#142d277a');vignette.addColorStop(.1,'#01181000');vignette.addColorStop(.78,'#01181000');vignette.addColorStop(1,'#061b1b8c');
  ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
}
wood();cloth();new ResizeObserver(cloth).observe($('cloth'));

const C=(x,y,r,f,s='none',w=1,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const P=(d,f='none',s='none',w=1,extra='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" ${extra}/>`;
const R=(x,y,w,h,r,f,s='none',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const G=(x,y,inside,rot=0,extra='')=>`<g transform="translate(${x} ${y}) rotate(${rot})" ${extra}>${inside}</g>`;
const T=(x,y,size,copy,col='#372a19',extra='')=>`<text x="${x}" y="${y}" font-family="Baskerville,Georgia,serif" text-anchor="middle" fill="${col}" font-size="${size}" ${extra}>${copy}</text>`;
const metal='url(#metal)',brass='url(#brass)',steel='url(#steel)',dark='url(#dark)',rim='url(#rim)',enamel='url(#enamel)', blue='url(#blue)';
function gradient(id,colors,dir='x1="0" x2="95%" y1="0" y2="100%"',type='linear'){
  return `<${type}Gradient id="${id}" ${dir}>`+colors.split(' ').map((color,i,all)=>`<stop offset="${i/(all.length-1)}" stop-color="#${color}"/>`).join('')+`</${type}Gradient>`;
}
const defs=`<defs>
${gradient('metal','5b3514 e0ad58 fff6b0 ac651f 703819 f2b950 fff4ad b7772b 48230c')}
${gradient('brass','633411 ffe398 ce892d 8b5018 f1b644 ffde82 884919 593012','x1="0" x2="100%" y1="0" y2="0"')}
${gradient('rim','fff8c4 ffc95c 994a17 4d270e 773c11 c6832e fcd383')}
${gradient('steel','665e50 f8f4db a7a69d 544e46 eddab0 5e5641')}
${gradient('dark','402716 904d23 412014 20120e 714020')}
${gradient('blue','1c4656 102c3c 0a1623 265367 142632')}
${gradient('handle','26130c 874526 b97837 7d3317 531f0e 35170a 572505','x1="0" x2="100%" y1="0" y2="0"')}
${gradient('enamel','fff9df fff4d1 f8e7c2 f9e4b7 e6c48c 9a652e','cx="44%" cy="40%" r="65%"','radial')}
${gradient('ruby','ffe698 d54620 970f0c 4a0f0c','cx="31%" cy="24%" r="80%"','radial')}
${gradient('goldplate','f5cf7a d39d4d d29a4c 996221 e4b866')}
${gradient('mainspring','905829 dba94a 90602c 543516 332216','cx="38%" cy="36%" r="68%"','radial')}
<filter id="shadow" x="-60%" width="220%" y="-60%" height="220%"><feDropShadow dx="6" dy="11" stdDeviation="7" flood-color="#100b04" flood-opacity=".68"/></filter>
<filter id="cast" x="-60%" width="220%" y="-60%" height="220%"><feDropShadow dx="2" dy="4" stdDeviation="2.1" flood-color="#150b02" flood-opacity=".65"/></filter>
<pattern id="patina" patternUnits="userSpaceOnUse" width="170" height="170"><image href="${grain.toDataURL()}" width="170" height="170"/></pattern>
</defs>`;
const shadows='filter="url(#shadow)"',cast='filter="url(#cast)"';
const cog=(r,n=20,f=metal,spokes=6)=>{
  let d='';
  for(let i=0;i<n;i++)for(let [offset,scale] of [[-.49,.89],[-.31,.89],[-.21,1],[.21,1],[.31,.89]]){
    const a=2*Math.PI*(i+offset)/n;
    d+=(d?'L':'M')+(r*scale*Math.cos(a)).toFixed(2)+' '+(r*scale*Math.sin(a)).toFixed(2);
  }
  d+='Z';
  for(let i=0;i<spokes;i++){
    const a=i*6.2831853/spokes+.082,b=(i+1)*6.2831853/spokes-.082;
    const point=(k,z)=>[Math.cos(k)*z,Math.sin(k)*z].map(x=>x.toFixed(2)).join(' ');
    d+='M'+point(a,r*.73)+'A'+r*.73+' '+r*.73+' 0 0 1 '+point(b,r*.73)+'L'+point(b-.12,r*.3)+'A'+r*.3+' '+r*.3+' 0 0 0 '+point(a+.12,r*.3)+'Z';
  }
  return P(d,f,'#46260e',1.2,'fill-rule="evenodd"')+C(0,0,r*.8,'none','#fff5a6',.8)+C(0,0,r*.213,rim,'#542c0a')+C(0,0,r*.125,'#2c221b','#ffe2a1');
};
const screw=(x,y,r=17,angle=35)=>G(x,y,C(0,0,r+2,'#432610','#feda88',1.4)+C(0,0,r,steel,'#5e3a18',1)+C(0,0,r-2,metal,'#f4d18c',.85)+R(-r+.4,-r*.15,r*2-.8,r*.34,1.3,'#301807','#ffe7a7',.8)+P(`M${1-r} ${-r*.1}H${r-1}`,'none','#0f0b09',1.65),angle);
const jewel=(x,y,r=9)=>C(x,y,r+3,rim,'#271a0e')+C(x,y,r,'url(#ruby)','#ffda7c',1.4)+C(x-r*.32,y-r*.4,r*.16,'#fff6b8');
function toolsArt(job){
  const rand=seed(80);
  const grip=R(-18,-110,36,195,17,'url(#handle)','#32140b',2)+many(24,i=>P(`M${rand()*31-15} -94q${rand()*5-1} 42 0 116`,'none',i%2?'#f5b04a44':'#1f0f0866',.8));
  let driver=G(86,353,
    R(-5,-229,10,151,1,steel,'#29271f')+P('M-5 -211L-8 -232L-8 -253H8V-232L5 -211Z',steel,'#201e18')+R(-8,-253,16,6,0,'#797966')+
    grip+R(-14,-126,28,58,4,brass,'#583316')+R(-17,-86,34,11,3,metal,'#432412')+
    many(7,i=>R(-14,-124+i*5,28,1.6,.4,'#542f1277'))+
    R(-19,48,38,26,4,brass,'#2c1a0e')+R(-20,75,40,9,3,metal,'#36230f')+R(-21,84,42,19,7,brass,'#432711')+
    many(15,i=>P(`M${i*2.5-17} 86l-2 14`,'none','#341809a8',1.4))+
    G(0,-12,T(0,3,8.5,'Nº  04    •    1.4 mm','#ecc37a','letter-spacing="1.5"'),90),
  13,shadows);
  const tweezers=G(724,320,P('M-13 136 Q-23 134 -20 98 L-12 -72L-19 -163L-16 -195L-11 -180L-1 -60L-1 75Q0 94 3 75L3 -60L10 -180L16 -195L19 -163L14 -72L22 98Q24 139 10 136Z',steel,'#201e18',1.4)+
    P('M-14 -167L-7 -61L-12 68 M15 -166L9 -61L12 67','none','#fffcdf',1)+
    many(17,i=>P(`M-18 ${20+i*3}h14 M7 ${20+i*3}h12`,'none','#393b32',1.3))+
    C(1,111,6,'#21342a','#f7e9bc',1.8),-12,shadows);
  return driver+tweezers+G(93,530,cog(32,18,metal,5),15,cast)+G(136,561,cog(19,15,steel,4),13,cast)+G(693,518,cog(24,18,brass),-5,cast);
}
function chain(){
  const pos=t=>[399-355*t,45+82*Math.sin(t*5.2-.15)*Math.sin(t*2.9)+74*t];
  let prev=pos(0),d='';
  for(let i=1;i<=360;i++){
    const now=pos(i/360);
    if(Math.hypot(now[0]-prev[0],now[1]-prev[1])<12)continue;
    const a=Math.atan2(now[1]-prev[1],now[0]-prev[0])*180/Math.PI;
    const w=d.length%3===0?4.6:6.7;
    d+=G(...now,`<ellipse rx="11" ry="${w}" fill="none" stroke="#351c0d" stroke-width="5.6"/><ellipse rx="11" ry="${w}" fill="none" stroke="${metal}" stroke-width="4"/>`+P(`M-8 -2Q-4 -${w+2} 7 -${w-.7}`,'none','#fff3ab',1.3),a);
    prev=now;
  }
  return G(0,0,d+G(...prev,C(0,0,14,'none','#432414',7)+C(0,0,14,'none',metal,5)+R(-6,-19,12,8,2,brass),35),0,cast);
}
const star=(x,y,scale,fill)=>`<path transform="translate(${x} ${y}) scale(${scale})" d="M0 -12Q1 -2 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -2 0 -12" fill="${fill}"/>`;
function watchFace(running=false){
  const rand=seed(118);
  const dial=C(0,0,203,enamel,'#47280d',3)+C(0,0,202,'url(#patina)')+
    C(0,0,193,'none','#875327',1.6)+C(0,0,181,'none','#715333',.9)+C(0,0,178,'none','#9e784e',.6)+
    many(60,i=>G(0,0,P('M0 -193V-'+(i%5?186:181),'none','#483424',i%5?1.6:3.4)+(i%5?'':C(0,-198,2.4,'#71522d')),i*6))+
    many(12,i=>{
      const a=i*Math.PI/6;
      return i===6?'':T(153*Math.sin(a),-153*Math.cos(a)+14,47,i||12,'#201e19','font-weight="600"');
    })+
    C(0,0,124,'none','#997340',.75,'stroke-dasharray="1 3"')+
    many(120,i=>G(0,0,P('M0 -53V-117','none','#9a76231e',.8),i*3))+
    many(122,i=>C((rand()-.5)*270,(rand()-.5)*280,rand()*1.45,'#9b682338'))+
    star(0,-106,1.15,'#855217')+star(-15,-102,.48,'#845626')+star(15,-102,.48,'#845626')+
    T(0,-75,18,'MERIDIAN','#472f1a','letter-spacing="3.3" font-weight="600"')+
    T(0,-60,9,'•   1 8 9 6   •','#694929')+
    C(0,97,51,'#ad7f35','#e0c58d',1.6)+C(0,98,49,enamel,'#76552d')+
    G(0,98,many(60,i=>G(0,0,P('M0 -46V-'+(i%5?42:38),'none','#694d2a',i%5?.9:1.8),i*6))+
    many(4,i=>T(29*Math.sin(i*Math.PI/2),-29*Math.cos(i*Math.PI/2)+4.8,14,(i||4)*15,'#483821'))+
    `<g class="${running?'tick':''}">`+G(0,0,P('M0 -43L2 15L0 21L-2 15Z','#a22d1e')+C(0,13,3,'#a22d1e'),-36)+'</g>'+jewel(0,0,3))+
    T(0,167,10,'17 JEWELS','#77502d','letter-spacing="2.2"')+
    P('M-175 88l21 -5 7 -10 17 2 17 -17m-34 15l4 -13 -3 -12','none','#ae854f',.8);
  const hands=G(0,0,G(0,0,P('M0 -133 Q4 -115 12 -102Q21 -85 6 -71L4 -16L8 21Q8 32 0 35Q-8 32 -8 21L-4 -16L-6 -71Q-21 -85 -12 -102Z',blue,'#0c1820',1.5)+P('M0 -112L8 -91L0 -76L-8 -91Z','#f4e3b9','#d6b270',.8)+P('M0 -69V-15','none','#6597a8',1.5),-55.5)+
    G(0,0,P('M0 -179L5 -136Q18 -116 4 -104L3 -5L5 33L0 41L-5 33L-3 -5L-4 -104Q-18 -116 -5 -136Z',blue,'#152230',1.25)+C(0,-121,6,'#f9e8c1','#ebc578')+P('M0 -100V-10','none','#587f86',1.7),54)+
    C(0,0,13,metal,'#362617',1.5)+C(0,0,8,'#1c323e','#965e2f')+C(-1,-1,4,brass),0,cast);
  return dial+hands+P('M-182 -66A193 193 0 0 1 105 -164 Q-65 -154 -182 -66Z','#fffbe961');
}
function watchMovement(s,hot){
  const fixed=s.phase==='close', seated=s.route>=2, selected=s.route===1, examining=s.phase==='inspect';
  const gear=(x,y,r,n,cls='',rot=0)=>G(x,y,`<g class="${fixed?cls:''}">`+cog(r,n)+`</g>`+screw(0,0,r*.108),rot,cast);
  const slot=G(400,344,C(0,0,57,'#281909','#fcd674',1.8,'stroke-dasharray="6 4"')+C(0,0,40,'none','#a27a45',.9)+C(0,0,14,rim)+C(0,0,9,steel,'#241607',1.5));
  const balance=G(495,424,C(0,0,62,'#362311',metal,5)+many(10,i=>C(0,0,10+i*4.5,'none','#cbac79',1.4))+
    `<g class="${fixed?'oscillate':''}">`+C(0,0,49,'none',metal,7)+many(3,i=>G(0,0,R(-4,-51,8,51,3,metal)+screw(0,-50,4,-35),120*i))+'</g>'+jewel(0,0,8),0,cast);
  let loose=G(338,449,(selected?C(0,0,65,'#ffe18455','#fff4ba',2.5,'stroke-dasharray="5 4"'):'')+cog(60,28),12,cast);
  const regulator=G(495,424,P('M-54 -49A74 74 0 0 1 54 -49','none','#f5d485',10)+many(5,i=>G(0,0,R(-1.7,-80,3.4,11,1,i===2?'#8a130e':'#553411'),i*21-42))+
   G(0,0,R(-5,-87,10,87,4,steel,'#2c2216')+C(0,-79,10,metal,'#4a2d18')+C(0,-79,5,'#8e2c19'),fixed?0:-21)+jewel(0,0,8),0,cast);
  const plate=G(400,344,C(0,0,203,'url(#mainspring)','#412411',4)+C(0,0,197,'none',brass,5)+
    many(70,i=>G(0,0,P('M0 -189V-146','none','#fde8a440',1),i*360/70))+
    P('M-155 -60Q-111 -184 9 -184Q136 -180 176 -55Q141 -25 93 -64Q16 -123 -86 -48Z','url(#goldplate)','#48260c',3)+
    P('M-165 -39Q-205 61 -97 152L-3 153L65 148L32 62L-73 47Q-116 32 -105 -22Z','url(#goldplate)','#4c3214',3)+
    many(7,i=>G(0,0,screw(0,-176,8,53+i*61),i*360/7))+
    C(0,0,200,'url(#patina)'));
  const engraving=G(401,194,T(0,0,15,'M E R I D I A N','#593515','font-weight="bold"')+T(0,14,10,'Nº  5608   ✦   1896','#583619')+star(-35,-21,.68,'#673719'));
  return plate+gear(400,250,47,24,'revolve',-6)+gear(302,294,55,26,'reverse',6)+gear(491,278,57,28,'reverse',23)+gear(267,375,37,18,'revolve',2)+
    (!seated&&s.phase==='fix'?hot('p1','Empty brass axle',slot,400,344,52):slot)+
    (seated?gear(400,344,60,28,'revolve'):hot(examining?'look0':'p0','Loose wheel',loose,338,449,60))+
    hot('look2','Read the engraving',engraving,401,192,132,54)+hot('look1','Examine the balance spring',balance,495,425,57)+
    (seated&&!fixed?hot('p2','Align the red regulator marks',regulator,466,350,28):('<g pointer-events="none">'+regulator+'</g>'))+
    G(400,344,P('M-125 -74L-67 -115Q-5 -145 61 -112L32 -91Q-25 -117 -81 -59Z',metal,'#623715',1.4)+screw(-91,-79,8)+jewel(2,-114,7)+screw(36,-110,7,70),0,cast);
}
function watch(s,hot){
  const closed=['open','lift','fasten','test','done','end'].includes(s.phase);
  const x=400,y=344;
  const bow=G(x,54,C(0,0,36,'none','#44250b',15)+C(0,0,36,'none',metal,12)+C(0,0,36,'none','#f7d489',1.6)+R(-18,20,36,41,5,brass,'#442608',2),0,cast);
  const crown=G(x,77,R(-25,-15,50,27,6,brass,'#4b2908',2)+many(15,i=>P(`M${i*3-21} -13v23`,'none','#48220a',1.4))+
    R(-25,-16,50,5,2,metal,'#4a260b')+R(-24,10,48,5,2,metal,'#4a260b')+R(-25,17,50,7,2,metal,'#3b1b04'),0,cast);
  let frame=G(x,y,C(0,5,249,'#402009','#201205',2)+C(0,2,248,rim,'#572a0b',2)+C(0,0,246,metal,'#f1bb5e',1.6)+
    C(0,0,239,'none','#5e2a0a',2)+C(0,0,236,'none','#ffe3a2',1.4)+C(0,0,234,brass,'#683b14',2)+
    many(144,i=>G(0,0,P('M-4 -232l6 8 -6 8M0 -231l6 7 -6 7','none','#49270f9c',.97)+P('M-2 -232l6 8 -6 8','none','#ffeca177',1.2),i*2.5))+
    C(0,0,216,rim,'#51260e',1.8)+C(0,0,211,metal,'#fbdb90',1.5)+C(0,0,206,'#532c15','#3d1d0d',2)+C(0,0,248,'url(#patina)'),0,shadows);
  let face=G(x,y,watchFace(s.phase==='done'||s.phase==='end'));
  if(s.phase==='lift')face=hot('lift','Lift the watch face',face,x,y,202);
  return bow+chain()+G(379,30,C(0,0,11,'none','#261a0b',6)+C(0,0,11,'none',metal,4),0,cast)+
    (['test','done'].includes(s.phase)?hot('test','Wind the crown',crown,400,77,74,56):crown)+frame+(closed?face:watchMovement(s,hot));
}
function drawBench(s,hot){
  const coords=s.job?[[172,100],[628,508]]:[[175,344],[625,344]];
  const screws=coords.map(([x,y],i)=>{
    const empty=s.screws[i];
    const hole=C(x,y,21,rim,'#573214',1.5)+C(x,y,15,'#2a1c12','#bf9144',1.5)+C(x,y,10,'#170f09','#624322',1);
    const hardware=empty?hole:hole+G(x,y,screw(0,0,18,i?-40:29),0,cast);
    if((s.phase==='open'&&!empty)||(s.phase==='fasten'&&empty)){
      return hot('s'+i,(empty?'Fit':'Remove')+(i?' right':' left')+' screw',hardware,x,y,26);
    }
    return hardware;
  }).join('');
  return `<svg viewBox="0 0 800 608" xmlns="http://www.w3.org/2000/svg" aria-label="${['Pocket watch','Cassette player','Music box'][s.job]}">`+
    defs+toolsArt(s.job)+(s.job?window.otherDevice(s,hot):watch(s,hot))+screws+'</svg>';
}
