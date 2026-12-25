(() => {
  'use strict';
  const {X, Y, R, TAU, clamp} = window.Regatta;
  const ivory = '#fff6d8', navy = '#082f3d', gold = '#ffcb54';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function circle(c,x,y,r,fill,stroke,w=1) {
    c.beginPath(); c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
  }
  function line(c,x1,y1,x2,y2,color,width=1) {
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function star(c,x,y,r,color) {
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4, len=i%2?r*.24:r;
      c.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);
    }
    c.closePath();c.fill();
  }
  function text(c,s,x,y,font,color=ivory) {
    c.textAlign='center';c.textBaseline='middle';c.font=font;c.fillStyle=color;c.fillText(s,x,y);
  }
  function seedRandom(seed) {
    return () => {seed = Math.imul(1664525, seed) + 1013904223 | 0; return (seed >>> 0) / 4294967296};
  }
  function leaf(c,x,y,a,scale,berry) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
    c.beginPath();c.moveTo(-16,0);c.bezierCurveTo(-6,-13,7,-10,21,0);c.bezierCurveTo(8,3,2,14,-16,0);
    c.fillStyle=berry?'#f67685':'#86bd7b';c.fill();
    c.strokeStyle=berry?'#963754':'#1f6252';c.lineWidth=1.2;c.stroke();
    line(c,-21,0,15,0,berry?'#ffbbb0':'#c3d97b',1.25);
    for(let i=-12;i<9;i+=5){
      line(c,i,0,i+4,-5,berry?'#ffb8ad':'#d7e699',.8);
      line(c,i,0,i+4,4,berry?'#bf4764':'#437552',.8);
    }
    c.restore();
  }
  function paintTea(c,race) {
    const {course,level}=race, rand=seedRandom(125+level);
    const gradient=c.createRadialGradient(X-48,Y-75,12,X,Y,R);
    [0,.49,.89,1].forEach((at,i)=>gradient.addColorStop(at,course.water[i]));
    circle(c,X,Y,R+1,gradient);
    c.save();circle(c,X,Y,R);c.clip();c.lineCap='round';
    // Short, broken arcs imitate a brush following the swirl of the tea.
    for(let i=0;i<1050;i++) {
      const a=rand()*TAU,r=R*Math.sqrt(rand()),span=(.025+rand()*.28);
      c.beginPath();c.arc(X,Y,r,a,a+span);
      c.strokeStyle=i%3?course.foam:navy;
      c.globalAlpha=.018+rand()*.05;c.lineWidth=.5+rand()**3*6;c.stroke();
    }
    for(let i=0;i<12500;i++){
      c.globalAlpha=.035+rand()*.13;c.fillStyle=i%2?ivory:navy;
      c.fillRect(X+rand()*2*R-R,Y+rand()*2*R-R,.4+rand()*1.5,.4+rand());
    }
    c.globalAlpha=1;
    for(let i=0;i<54;i++) {
      const a=rand()*TAU,r=R-4-rand()*12;
      c.beginPath();c.arc(X,Y,r,a,a+rand()*.22);
      c.strokeStyle=course.foam;c.lineWidth=.5+rand()*2.2;c.globalAlpha=.10+rand()*.38;c.stroke();
    }
    c.globalAlpha=.65;
    for(let i=0;i<18;i++) {
      const a=rand()*TAU;
      for(let j=0;j<4;j++) {
        const d=a+j*.031,r=282+rand()*16,x=X+Math.cos(d)*r,y=Y+Math.sin(d)*r;
        const size=.9+rand()**2*4;
        circle(c,x,y,size,navy+'55',course.foam,.7);
        circle(c,x-size*.32,y-size*.34,size*.29,ivory);
      }
    }
    if(level<2) {
      for(const [a,s] of [[-.25,.97],[1.24,.81],[2.5,.76],[4.12,.84],[-1.02,.68]]) {
        const x=X+Math.cos(a)*266,y=Y+Math.sin(a)*266;
        leaf(c,x,y,a+1.25,s,level);
        leaf(c,x+Math.cos(a+1.95)*14,y+Math.sin(a+1.95)*14,a+2.6,.6*s,level);
      }
    } else {
      for(let i=0;i<35;i++) {
        const a=rand()*TAU,r=rand()*R;
        star(c,X+Math.cos(a)*r,Y+Math.sin(a)*r,1+rand()*5,ivory);
      }
      circle(c,X,Y,125,null,'#ffecbe88',1.5);
    }
    c.restore();
  }
  function flow(c,race,t) {
    c.save();c.lineCap='round';c.lineJoin='round';
    const foam=race.course.foam;
    for(let i=0;i<42;i++){
      const r=28+(i*83)%254,speed=race.tide(r),dir=speed<0?-1:1;
      const travel=race.level===2
        ? -Math.cos(race.time*Math.PI/6)*74
        : t*speed*.67;
      const a=i*1.7+travel/r;
      c.globalAlpha=.12+.08*Math.sin(t*.85+i);
      c.lineWidth=1+i%3*.55;c.strokeStyle=foam;
      c.beginPath();c.arc(X,Y,r,a,a+.09+(i%6)*.035);c.stroke();
      if(i%3===0) {
        circle(c,X+Math.cos(a)*r,Y+Math.sin(a)*r,1.4,foam);
        star(c,X+Math.cos(a+dir*.06)*r,Y+Math.sin(a+dir*.06)*r,2.1,foam);
      }
    }
    const bands=race.level===1?[96,211]:[204];
    for(const r of bands){
      const v=race.tide(r),n=r>150?9:4,dir=v<0?-1:1;
      // Reverse the arrows when the tide turns, without teleporting the stream.
      const offset=race.level===2?-Math.cos(race.time*Math.PI/6)*.38:t*v/r*.54;
      for(let i=0;i<n;i++) {
        const a=i*TAU/n+offset+.24;
        c.globalAlpha=.19+.36*Math.min(1,Math.abs(v)/38);
        c.strokeStyle=foam;c.lineWidth=1.8;
        c.beginPath();c.arc(X,Y,r,a-.13,a+.105);c.stroke();
        c.beginPath();c.arc(X,Y,r+5,a-.061,a+.04);c.stroke();
        c.save();c.translate(X+Math.cos(a+dir*.134)*r,Y+Math.sin(a+dir*.134)*r);c.rotate(a+dir*(.134+Math.PI/2));
        c.lineWidth=2.8;
        for(const x of [0,8]){
          c.beginPath();c.moveTo(x-6,-5);c.lineTo(x,0);c.lineTo(x-6,5);c.stroke();
        }
        c.restore();
      }
    }
    c.restore();
  }
  function guide(c,race,t,mode){
    const p=race.player, points=race.course.points;
    if(p.i>=points.length)return;
    const [x,y]=points[p.i],dx=x-p.x,dy=y-p.y,len=Math.hypot(dx,dy);
    c.save();c.lineCap='round';
    if(race.level===0||mode==='ready'){
      c.strokeStyle='#ffefbe55';c.lineWidth=2.4;c.setLineDash([2,10]);c.beginPath();
      for(let i=p.i;i<points.length;i++){
        if(i===p.i)c.moveTo(...points[i]);else c.lineTo(...points[i]);
      }
      c.stroke();
    }
    if(len>78){
      c.setLineDash([4,10]);c.lineDashOffset=-t*13;
      line(c,p.x+dx*30/len,p.y+dy*30/len,x-dx*41/len,y-dy*41/len,'#ffe193c9',2.8);
    }
    c.restore();
  }
  function mark(c,race,i,t) {
    const [x,y]=race.course.points[i],p=race.player;
    c.save();c.translate(x,y);
    if(i<p.i){
      circle(c,0,0,13,'#153f49c9','#f8e6a4b0',1.6);
      c.lineWidth=3;c.strokeStyle=gold;c.beginPath();c.moveTo(-6,0);c.lineTo(-1,5);c.lineTo(7,-5);c.stroke();c.restore();return;
    }
    const active=i===p.i,last=i===race.course.points.length-1;
    const pulse=.5+.5*Math.sin(t*4.3);
    if(active) {
      c.globalAlpha=.3+.3*pulse;circle(c,0,0,39+4*pulse,null,'#ffe5a0',2);c.globalAlpha=1;
      for(let n=0;n<4;n++){
        const angle=(n+.5)*Math.PI/2+t*.18;
        star(c,Math.cos(angle)*39,Math.sin(angle)*39,4+pulse*2,ivory);
      }
    }
    const r=active?30:24;
    circle(c,1,3,r+2,'#08243160',navy,3);
    circle(c,0,0,r,active?'#06373ab5':'#0d3148b8',active?gold:ivory,active?6:3.5);
    c.strokeStyle=active?'#d28a2e':'#d97655';c.lineWidth=active?5.8:3.7;
    for(let n=0;n<6;n++){const a=n*TAU/6;c.beginPath();c.arc(0,0,r,a-.13,a+.13);c.stroke()}
    circle(c,0,0,r-4,null,active?'#ffef9da8':'#f9edbf3d',1);
    if(active)circle(c,0,0,20,gold);
    text(c,String(i+1),0,1.5,'bold '+(active?28:23)+'px Georgia',active?navy:ivory);
    if(last) {
      c.save();c.translate(16,-14);c.rotate(-.16);
      line(c,0,5,0,-34,navy,4);line(c,0,5,0,-34,ivory,1.5);
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        c.fillStyle=(j+k)%2?navy:ivory;c.fillRect(j*5,-33+k*5+Math.sin(j*1.5+t*2),5.2,5.2);
      }
      c.restore();
    }
    c.restore();
  }
  function wake(c,b,t) {
    if(!b.wake.length)return;
    c.save();c.lineCap='round';
    for(let j=1;j<b.wake.length;j++){
      const s=b.wake[j],prev=b.wake[j-1],fade=1-j/27;
      for(const side of [-1,1]){
        const spread=side*(4+j*.65+Math.sin(j*.7+t*6)*1.3);
        line(c,prev.x-Math.sin(prev.a)*spread,prev.y+Math.cos(prev.a)*spread,
          s.x-Math.sin(s.a)*spread,s.y+Math.cos(s.a)*spread,
          'rgba(242,255,225,'+(.78*fade)+')',1+2*fade);
      }
      if(j%2===0)circle(c,s.x+Math.sin(j*31)*5,s.y+Math.cos(j*11)*4,2.1*fade,'rgba(255,255,221,'+(.66*fade)+')');
    }
    c.restore();
  }
  function label(c,p){
    const x=p.x-13,y=p.y+48;
    c.save();c.translate(x,y);c.fillStyle=ivory;c.lineWidth=1.8;c.strokeStyle=navy;
    c.beginPath();c.moveTo(-33,-13);c.lineTo(-5,-13);c.lineTo(7,-23);c.lineTo(9,-13);c.lineTo(33,-13);
    c.lineTo(30,0);c.lineTo(33,13);c.lineTo(-33,13);c.lineTo(-30,0);c.closePath();c.fill();c.stroke();
    text(c,'YOU',0,1,'bold 15px Trebuchet MS, sans-serif',navy);c.restore();
  }
  function bow(c,b,t) {
    c.save();c.translate(b.x,b.y);c.rotate(b.a);
    c.beginPath();c.moveTo(32,-6);c.lineTo(45+Math.sin(t*5)*1.4,0);c.lineTo(32,6);c.lineTo(35,0);c.closePath();
    c.fillStyle=b.fast?gold:ivory;c.fill();c.lineWidth=1.6;c.strokeStyle=navy;c.stroke();
    c.restore();
  }
  function trophy(c,t) {
    c.save();c.translate(0,-144);
    c.lineCap='round';c.lineJoin='round';
    const metallic=c.createLinearGradient(-53,0,53,0);
    for(const [x,color] of [[0,'#a85e38'],[.19,'#ffb847'],[.33,'#fff5b4'],[.52,'#ffda68'],[.86,'#da8530'],[1,'#ffcb64']])metallic.addColorStop(x,color);
    function plate(d,fill,edge=navy,w=3) {
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
    }
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      plate('M42 -31C87 -54 83 11 39 15L41 6C68 4 77 -38 46 -21Z',metallic);
      plate('M49 -29Q72 -39 70 -14',null,ivory,1.8);
      plate('M40 53Q115 31 98 -43',null,'#f8d88c',2.4);
      for(let j=0;j<7;j++){
        const a=(j+1)*.201;
        c.save();c.translate(23+78*Math.sin(a),-29+85*Math.cos(a));c.rotate(-a*.89);
        plate('M0 0Q-1 -16 -12 -22Q-16 -7 0 0','#9cbf90','#f2d492',1.3);
        plate('M0 0Q6 16 22 10Q16 0 0 0','#689c7c','#f2d492',1.3);
        c.restore();
      }
      star(c,119,2,7+2*Math.sin(t*3),ivory);
      star(c,87,-49,5,gold);
      c.restore();
    }
    plate('M-8 12H8Q5 40 28 42L30 49H-30L-28 42Q-4 38 -8 12Z',metallic);
    plate('M-49 -38H49Q44 22 0 27Q-42 21 -49 -38Z',metallic);
    plate('M-36 -30Q-34 5 -10 15',null,'#ffed9c',4);
    plate('M-54 -42H54L51 -33H-51Z',metallic);
    plate('M-37 47H37L42 57H-42Z',metallic);
    line(c,-48,-39,45,-39,ivory,2);
    star(c,0,-7,19,'#774826');
    star(c,0,-7,13,ivory);
    star(c,-39,-38,11+Math.sin(t*4)*3,ivory);
    c.restore();
  }
  function ribbon(c,mode,race,t) {
    c.save();c.translate(X,Y);
    const win=mode==='won'||mode==='complete';
    circle(c,0,0,R,'#07212e68');
    if(win){
      for(let i=0;i<32;i++){
        const a=i*2.39+t*.1,r=105+(i*71)%182;
        star(c,Math.cos(a)*r,Math.sin(a)*r,3+Math.sin(t*3+i)*2,i%3?gold:ivory);
      }
    }
    if(mode==='complete')trophy(c,t);
    c.fillStyle='#132e39';c.strokeStyle='#ffdc8c';c.lineWidth=2.6;
    c.beginPath();c.moveTo(-212,-47);c.quadraticCurveTo(0,-83,212,-47);c.lineTo(193,0);c.lineTo(212,49);
    c.quadraticCurveTo(0,83,-212,49);c.lineTo(-193,0);c.closePath();c.fill();c.stroke();
    const word={lost:'Red wins',won:'Cup won!',complete:'Champion!',paused:'Race paused'}[mode];
    text(c,word,0,-11,'bold italic 46px Georgia',win?gold:ivory);
    const sub=mode==='paused'?'RESUME WHEN READY':mode==='lost'?'TRY THIS CUP AGAIN':mode==='won'?'ON TO THE NEXT CUP':'ALL THREE CUPS WON';
    text(c,sub,0,30,'bold 15px Trebuchet MS, sans-serif',ivory);
    for(const s of [-1,1])star(c,s*168,0,9,gold);
    if(mode==='complete'){
      for(let i=0;i<3;i++){
        c.save();c.translate((i-1)*110,129);
        circle(c,0,0,39,navy,gold,2.4);
        circle(c,0,0,34,null,'#f9d79180',1.15);
        star(c,0,-18,5,gold);
        text(c,['I','II','III'][i],0,5,'bold 25px Georgia',gold);
        c.restore();
      }
    }
    c.restore();
  }
  class Chart {
    constructor(canvas) {
      this.canvas=canvas;
      this.staticLayer=document.createElement('canvas');
      this.effects=[];
      this.level=-1;
    }
    setup(race) {
      this.level=race.level;
      const px=clamp(Math.ceil(this.canvas.getBoundingClientRect().width*(window.devicePixelRatio||1)/840*4)/4,1,2.25);
      this.scale=px;
      this.canvas.width=this.staticLayer.width=840*px;
      this.canvas.height=this.staticLayer.height=800*px;
      this.c=this.canvas.getContext('2d');this.c.scale(px,px);
      const c=this.staticLayer.getContext('2d');c.scale(px,px);
      c.save();window.paintPorcelain(c,race.level);c.restore();
      paintTea(c,race);
    }
    spark(kind,b,ai,point) {
      const [x,y]=kind==='mark'?point:[b.x,b.y];
      this.effects.push({kind,x,y,ai,age:0});
    }
    draw(race,clock,mode,aim,dt) {
      if(this.level!==race.level)this.setup(race);
      const c=this.c,t=reduced?0:clock;
      c.clearRect(0,0,840,800);c.drawImage(this.staticLayer,0,0,840,800);
      c.save();circle(c,X,Y,R);c.clip();c.lineCap='round';c.lineJoin='round';
      flow(c,race,t);guide(c,race,t,mode);
      wake(c,race.rival,t);wake(c,race.player,t);
      race.course.points.forEach((p,i)=>mark(c,race,i,t));
      race.sugar.forEach(([x,y],i)=>window.paintSugar(c,x,y,i,t));
      if(aim&&mode==='racing'){
        circle(c,...aim,11,null,'#fff0bba1',2);
        circle(c,...aim,3,gold);
      }
      c.restore();
      const p=race.player, q=race.rival;
      window.paintSkiff(c,q,true,t);
      if(mode==='racing'||mode==='ready')bow(c,p,t);
      window.paintSkiff(c,p,false,t);
      if(mode==='ready')label(c,p);
      if(!reduced)for(const e of this.effects){
        e.age+=dt;
        const f=e.age/.63; if(f>1)continue;
        c.save();c.globalAlpha=(1-f)**1.5;
        const hit=e.kind==='hit',color=hit?ivory:e.ai?'#ff8368':gold;
        circle(c,e.x,e.y,(hit?14:33)+32*f,null,color,3*(1-f)+.4);
        for(let i=0;i<14;i++){
          const a=i*TAU/14+f*.23,r=16+(hit?32:55)*f+(i%3)*7;
          star(c,e.x+r*Math.cos(a),e.y+r*Math.sin(a),3+(i%3)*1.8,color);
        }
        c.restore();
      }
      this.effects=this.effects.filter(e=>!reduced&&e.age<.63);
      if(mode!=='racing'&&mode!=='ready')ribbon(c,mode,race,t);
    }
  }
  window.TempestChart=Chart;
})();
