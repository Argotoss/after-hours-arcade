/* The miniature rooms are the ones behind the actual carriage glass. */
(() => {
  'use strict';
  const rooms=['a brass staircase','a teacup','a clock'];
  const names=['left','middle','right'];
  const previous=new WeakMap();
  const centre=i=>520+(i-1)*109*.65*3.37;
  const destination=(s,i)=>(s.route+i+2)%3;
  const target=s=>s.depth===3?-1:([2,0,1][s.depth]+s.origin+2)%3;
  const solved=s=>s.depth===3;
  const create=origin=>({origin,route:origin,depth:0,lost:false});
  function controls(s) {
    return [0,1,2].map(i=>({
      id:String(i),x:centre(i)-112,y:136,w:224,h:188,
      label:'The '+names[i]+' window, with '+rooms[destination(s,i)]+(target(s)===i?' and a red scarf.':'.')
    }));
  }
  function press(s,id) {
    if(solved(s)) return;
    const i=Number(id);
    if(![0,1,2].includes(i)) return;
    previous.set(s,{state:{...s},i});
    s.route=destination(s,i);
    s.lost=i!==target(s);
    if(!s.lost) s.depth++;
  }
  const objective=s=>solved(s) ? 'Look beside your seat. The scarf is back at full size.' :
    'Follow the red scarf through three windows, each inside the last.';
  const status=s=>solved(s) ? 'Take the scarf back to your carriage.' :
    (s.lost?'That window led back inside. ':'')+s.depth+' of 3 windows followed.';
  const hint=s=>solved(s)?'Take your seat on the big train.' :
    'Look at the sill of the '+names[target(s)]+' window, below '+rooms[destination(s,target(s))]+'.';
  function drawRoom(g,s,f) {
    window.ParallaxRailway.cabin(g,{
      time:f.time, hot:f.hover===null?null:Number(f.hover)-1,
      mark:target(s)-1,keepsake:solved(s)
    },s.route);
  }
  function draw(g,s,f) {
    g.save();
    g.beginPath();
    g.roundRect(12,12,1016,456,35);
    g.clip();
    const before=previous.get(s);
    const t=before && !f.still && f.active!==null ? Math.min(1,f.age/.78) : 1;
    const p=t*t*(3-2*t);
    if(p<1) {
      const z=5**p;
      const x=centre(before.i);
      g.save();
      g.translate(x+(520-x)*p,225+16*p);
      g.scale(z,z);
      g.translate(-x,-225);
      drawRoom(g,before.state,f);
      g.restore();
    }
    if(p>.55) {
      g.save();
      g.globalAlpha=Math.min(1,(p-.55)/.4);
      drawRoom(g,s,f);
      g.restore();
    }
    const shade=g.createRadialGradient(520,235,150,520,235,570);
    shade.addColorStop(0,'#1c102000'); shade.addColorStop(.64,'#20101700'); shade.addColorStop(1,'#180d1ac7');
    g.fillStyle=shade; g.fillRect(0,0,1040,480);
    g.restore();
    g.save();
    for(const [d,color,width] of [[11,'#775638',8],[12,'#ffd895',3],[19,'#f6df9e',1.8]]) {
      g.beginPath(); g.roundRect(d,d,1040-2*d,480-2*d,35);
      g.strokeStyle=color; g.lineWidth=width; g.stroke();
    }
    g.fillStyle='#132c32';
    g.beginPath();g.roundRect(413,25,214,44,21);g.fill();
    g.lineWidth=2;g.strokeStyle='#e6ac64';g.stroke();
    for(let i=0;i<3;i++) {
      const x=465+i*55;
      if(i) {
        g.beginPath();g.moveTo(x-40,47);g.lineTo(x-15,47);
        g.strokeStyle='#d5a362';g.lineWidth=2;g.stroke();
      }
      g.beginPath();
      g.arc(x,47,12,0,Math.PI*2);
      g.fillStyle=i<s.depth?'#fd5234':'#091d24';
      g.fill();g.strokeStyle='#ffdc94';g.lineWidth=2.5;g.stroke();
      if(i<s.depth) {
        g.beginPath();g.moveTo(x-6,46);g.lineTo(x-2,51);g.lineTo(x+6,42);
        g.strokeStyle='#fff4bf';g.lineWidth=2.8;g.stroke();
      }
    }
    if(f.run>0) {
      const which=Math.min(1,f.run*1.35);
      g.globalAlpha=.86*which;
      g.fillStyle='#0a2730';
      for(const side of [-1,1]) {
        g.save();
        if(side===1){g.translate(1040,0);g.scale(-1,1);}
        const width=506*which;
        g.beginPath();g.roundRect(12,12,width,456,Math.min(width/2,28));g.fill();
        g.strokeStyle='#e9bb71';g.lineWidth=3;g.stroke();
        g.restore();
      }
      g.globalAlpha=which;
      g.fillStyle='#fff0c1'; g.font='italic 49px Georgia, serif'; g.textAlign='center';
      g.fillText('A seat of your own',520,252);
    }
    g.restore();
  }
  window.ParallaxLens={create,controls,press,solved,hint,status,objective,draw};
})();
