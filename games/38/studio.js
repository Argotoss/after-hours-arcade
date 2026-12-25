/* The turntable, drawn in the same coordinates as the clay. */
(() => {
  function ellipse(c,x,y,rx,ry,fill,stroke,width=1) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function linear(c,x,y,dx,dy,stops) {
    const grad=c.createLinearGradient(x,y,dx,dy);
    stops.forEach(([at,col])=>grad.addColorStop(at,col));return grad;
  }
  function base(c) {
    const shadow=c.createRadialGradient(0,0,80,0,0,372);
    shadow.addColorStop(0,'rgba(2,15,12,.73)');shadow.addColorStop(.64,'rgba(2,15,12,.39)');shadow.addColorStop(1,'rgba(3,20,19,0)');
    c.save();c.translate(421,630);c.scale(1,.208);ellipse(c,0,0,375,375,shadow);c.restore();
    const wood=linear(c,169,0,643,0,[[0,'#2c251e'],[.11,'#664530'],[.26,'#815035'],[.65,'#53351f'],[.9,'#36261c'],[1,'#231d18']]);
    ellipse(c,400,636,218,49,wood);
    c.fillStyle=wood;c.fillRect(182,603,436,34);
    ellipse(c,400,621,218,49,'#281d18');
    ellipse(c,400,632,218,49,null,'#ecad6975',1);
    const edge=linear(c,120,0,680,0,[[0,'#80543c'],[.018,'#ad7852'],[.1,'#c28f65'],[.23,'#d7a778'],[.42,'#ba8359'],[.55,'#ac724b'],[.82,'#724327'],[.94,'#794629'],[1,'#a06440']]);
    for(let i=25;i>=0;i-=2)ellipse(c,400,590+i,282,59,edge);
    for(let i=3;i<25;i+=3)ellipse(c,400,590+i,282,59,null,i===12?'#4b3024ac':'#543d283f',i===12?2:1);
    ellipse(c,400,594,282,59,null,'#ffe9b782',1.8);
    const top=linear(c,206,520,560,670,[[0,'#ecd3a7'],[.35,'#d0aa7e'],[.58,'#b68357'],[.94,'#c3966f'],[1,'#aa7952']]);
    ellipse(c,400,590,282,59,top,'#efca98',2);
    for(let i=279;i>20;i-=2.2){
      const f=Math.sin(i*37)+Math.sin(i*.4);
      ellipse(c,400,590,i,i*.209,null,f>.1?'rgba(246,219,168,.17)':'rgba(75,41,20,.14)',f>1?1.8:.7)
    }
    for (const i of [269,257,219,180,140,100]){
      ellipse(c,400,591,i,i*.209,null,'#ffeac889',1.7);
      ellipse(c,400,590,i,i*.209,null,'#673c258e',1.4);
    }
    ellipse(c,400,590,273,57,null,'#70412475',1.4);
  }
  const layer=document.createElement('canvas');
  let pixelRatio=0;
  window.drawWheel=(c,p,a,scale)=>{
    const ratio=Math.max(1,Math.min(3,Math.round(scale*2)/2));
    if(ratio!==pixelRatio) {
      pixelRatio=ratio;
      layer.width=800*ratio;layer.height=215*ratio;
      const b=layer.getContext('2d');b.scale(ratio,ratio);b.translate(0,-500);base(b)
    }
    c.drawImage(layer,0,500,800,215);
    c.save();c.translate(400,590);c.scale(1,.209);
    for(let i=0;i<42;i++){
      const radius=125+(i*17)%147, angle=2.4*i+a;
      c.beginPath();c.arc(0,0,radius,angle,angle+.04+(i%6)*.049);
      c.lineWidth=.85+(i%4)*.68;c.strokeStyle=i%3?'#78432750':'#f9e8c381';c.stroke()
    }
    c.restore();
    const r=p.r[60];
    c.save();c.translate(400+r*.32,586);c.scale(1,.193);
    const shadow=c.createRadialGradient(0,0,r*.45,0,0,r*1.9);
    shadow.addColorStop(0,'rgba(30,13,9,.78)');shadow.addColorStop(.54,'rgba(43,19,9,.37)');shadow.addColorStop(1,'rgba(48,22,13,0)');
    ellipse(c,0,0,r*1.9,r*1.9,shadow);c.restore();
    ellipse(c,400,586,r*1.04,18,'#371d1080');
  }
})();

/* Faint brass geometry and the draftsperson's marks around the wheel. */
(() => {
  function spark(c,x,y,r){
    c.beginPath();c.moveTo(x,y-r);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      c.quadraticCurveTo(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r)
    }
    c.fill()
  }
  window.drawStudio=(c,angle) => {
    c.save();
    c.strokeStyle='rgba(233,214,161,.23)';c.lineWidth=1.1;
    for(const rad of [282,292]){
      c.beginPath();c.arc(400,374,rad,Math.PI,Math.PI*2);c.stroke();
      for(const side of [-1,1]){
        const x=400+side*rad;
        c.beginPath();c.moveTo(x,374);c.lineTo(x,574);c.stroke();
      }
    }
    c.fillStyle='#eddfb19c';spark(c,400,87,16);
    for(const side of [-1,1]){
      const x=400+side*287;
      c.beginPath();c.arc(x,375,5,0,Math.PI*2);c.fill();
      spark(c,400+side*247,236,10);spark(c,400+side*221,213,4);
      spark(c,400+side*245,495,6);
      for(let j=0;j<=32;j++){
        const a=.04+j/33*1.52;
        const s=Math.sin(a)*side,co=Math.cos(a),r=j%4===0?304:299;
        c.beginPath();c.moveTo(400+295*s,374-295*co);c.lineTo(400+r*s,374-r*co);c.stroke();
      }
    }
    for(let j=0;j<56;j++){
      const x=400+Math.cos(j*2.7)*480+Math.sin(angle*.47+j*6)*10;
      const y=380+(Math.sin(j*3.846)*303)+Math.cos(angle*.48+j)*20;
      c.fillStyle='rgba(254,233,180,'+(.20+.11*Math.cos(angle*2+j))+')';
      c.beginPath();c.arc(x,y,.6+j%4*.35,0,Math.PI*2);c.fill()
    }
    c.restore()
  };
  window.drawFire=(c,time) => {
    const power=Math.sin(time*Math.PI)**1.4;
    c.save();
    const g=c.createRadialGradient(400,400,25,400,400,630);
    g.addColorStop(0,'#fffed4');g.addColorStop(.24,'#ffe19a');g.addColorStop(.42,'#ed8341');g.addColorStop(.65,'#a33a20');g.addColorStop(1,'#371c16');
    c.globalAlpha=power;c.fillStyle=g;c.fillRect(-2400,-500,5600,1600);
    for(let i=0;i<95;i++){
      const t=(time*(1.55+i%5*.08)+i*.378)%1;
      const x=400+Math.sin(3.2*i)*305+Math.sin(t*7+i)*16;
      const y=660-t*540;
      c.globalAlpha=power*(1-t);c.fillStyle=i%4?'#fff5b4':'#f8aa46';spark(c,x,y,1.8+i%6)
    }
    c.restore();
  };
})();
