(() => {
  const {disc,star,light}=window.moonArt;
  const pi=Math.PI;
  function branch(c,points,width,color){
    c.beginPath();for(const p of points)c.lineTo(...p);
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function coral(c,side,awake){
    c.save();c.scale(side,1);c.lineCap='round';c.lineJoin='round';
    const wood=awake?'#0c7879':'#953754', flesh=awake?'#4ef4cc':'#ff776f', tip=awake?'#cefff4':'#ffc6a1';
    for(const [path,size] of [
      [[[32,9],[39,-1],[40,-14],[47,-21]],7],
      [[[37,1],[49,-2],[53,-10]],5],
      [[[40,-10],[34,-16],[33,-21]],4],
      [[[34,10],[43,15],[50,12]],5],
      [[[43,15],[49,22]],4]
    ]){
      branch(c,path,size+3,wood);branch(c,path,size,flesh);
      const p=path[path.length-1];disc(c,...p,size*.48,tip);
    }
    disc(c,32,1,11,wood);disc(c,32,-1,9,flesh);
    disc(c,30,-4,4,tip);disc(c,36,2,2,wood);
    c.restore();
  }
  function drawGate(c,g,t,front){
    c.save();c.translate(g.x,g.y);c.rotate(g.angle+pi/2);
    const active=g.open;
    if(!front){
      disc(c,0,0,55,light(c,0,0,55,[[0,active?'#51ffdeaa':'#ff8baf82'],[1,'#06446000']]));
      c.fillStyle='#063c5e85';c.beginPath();c.ellipse(0,0,39,20,0,0,Math.PI*2);c.fill();
      c.lineCap='round';
      for(let j=0;j<3;j++){
        const f=(t*1.1+j/3)%1;
        c.globalAlpha=1-f;branch(c,[[-10,15-27*f],[0,9-27*f],[10,15-27*f]],3,'#ecffff');
      }
    }else{
      coral(c,-1,active);coral(c,1,active);
      c.lineCap='round';
      c.beginPath();c.moveTo(-32,0);c.bezierCurveTo(-26,-27,26,-27,32,0);
      for(const [w,col] of [[13,active?'#11877f':'#a43e58'],[9,active?'#42f2cb':'#ff7b78'],[3,active?'#d6fff0':'#ffcfad']]){
        c.lineWidth=w;c.strokeStyle=col;c.stroke();
      }
      for(let i=-2;i<=2;i++)disc(c,i*9,-20+i*i,3.8,active?'#a2ffe5':'#ffd4aa');
      star(c,0,-21,7,'#fffada');
    }
    c.restore();
  }
  function tether(c,g,b,t) {
    c.save();c.lineCap='round';c.lineWidth=2.8;
    c.setLineDash([2,8]);c.lineDashOffset=-t*13;
    c.beginPath();c.moveTo(g.x,g.y);c.lineTo(b.x,b.y);
    c.strokeStyle=g.open?'#a1ffe7':'#ffc3ba';c.stroke();c.restore();
  }
  function mark(c,b,t,blocked) {
    c.save();c.translate(b.x,b.y);
    if(blocked){
      const size=35+1.4*Math.sin(t*2+b.x);
      disc(c,0,0,size,light(c,0,0,size,[[0,'#1c496d20'],[.76,'#dd8eae48'],[1,'#ffb4c17d']]),'#ffa7ab',2.4);
      c.beginPath();c.arc(0,0,size-4,3.65,4.55);c.lineWidth=3.5;c.lineCap='round';c.strokeStyle='#ffede4';c.stroke();
      disc(c,25,24,4,'#ffe9e8');
    }else{
      const k=(t*.62+b.rad*.03)%1;
      c.globalAlpha=1-k;disc(c,0,0,26+k*19,null,'#fff6b8',2);
      c.globalAlpha=.9;star(c,0,-40+Math.sin(t*3)*3,6,'#fff2a7');
    }
    c.restore();
  }
  window.reefArt={drawGate,tether,mark};
})();
