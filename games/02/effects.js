/* Short, localized ink flourishes after an intervention. No idle animation.
   The main canvas stays cached and only this small overlay changes per frame. */
(function(root){
  "use strict";
  const {path,poly,oval,line,place}=Ink;
  const {clamp,random}=Geography;
  const tau=Math.PI*2;
  const colors={
    cube:['#d49fff','#fbeaff','#52266b'],rain:['#a6dcff','#f2fdff','#346f90'],
    bounty:['#ffe695','#fbffcc','#796024'],inspire:['#ffd868','#fff8c4','#a47017'],
    meteor:['#ff7935','#ffdc78','#a0230f'],peace:['#c9ef9a','#fbffe9','#30674a']
  };
  let handle=0,node=null;
  function stop(){
    if(handle)cancelAnimationFrame(handle);
    handle=0; node?.remove();node=null;
  }
  function flash(c,x,y,w,color) {
    const light=c.createRadialGradient(x,y,0,x,y,w);
    light.addColorStop(0,'#fff5d5eb');light.addColorStop(.52,color+'89');light.addColorStop(1,color+'00');
    oval(c,x,y,w,w,light);
  }
  function flare(c,x,y,r,col){
    place(c,x,y,r);
    path(c,'M0 -1Q.05 -.08 .67 0Q.06 .06 0 1Q-.05 .08 -.67 0Q-.05 -.1 0 -1Z',col);
    c.restore();
  }
  function burst(map,id,kind){
    stop();
    if(document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const site=map.w.sites[id],palette=colors[kind];
    if(!site || !palette) return;
    const [main,sun,shade]=palette, rng=random(kind+map.w.year+':'+id);
    node=Ink.canvas(370,420);
    node.className='powerFlare';node.setAttribute('aria-hidden','true');
    map.el.parentElement.insertBefore(node,map.el.nextSibling);
    const c=node.getContext('2d'); c.lineJoin=c.lineCap='round';
    const bits=Array.from({length:34},()=>({a:rng()*tau,r:rng(),s:rng(),u:rng(),v:rng()}));
    let last=0;
    const start=performance.now();
    function draw(now){
      if(now-start>=1340 || document.hidden){stop();return;}
      handle=requestAnimationFrame(draw);
      if(now-last<39)return;
      last=now;
      const p=map.screen(site),f=clamp((now-start)/1340),s=clamp(map.scale**.6,.68,1.4);
      node.style.left=Math.round(p.x-123)+'px';node.style.top=Math.round(p.y-191)+'px';
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,370,420);
      c.translate(185,286);c.scale(1.5*s,1.5*s);
      const falling=kind==='meteor'||kind==='cube';
      const progress=falling?clamp((f-.28)/.72):f, t=1-(1-progress)**2;
      c.globalAlpha=clamp((1-f)*3);
      if(falling&&f<.31) {
        const a=clamp(f/.3),y=-130+120*a*a;
        if(kind==='meteor'){
          const x=(1-a)*88;
          poly(c,[x-9,y-7,x+47,y-72,x+9,y+8],'#f37929a6');
          line(c,x,y,x+22,y-37,'#ffec93',8);
          flash(c,x,y,26,main);
          oval(c,x,y,9,10,'#684034','#ffdf7b',2);
        } else {
          line(c,35,y,35,-133,'#ffefff8f',3);
          Ink.cube(c,35,y,1);
        }
      }
      if(kind==='rain') {
        const d=clamp(f*9);
        c.save();c.globalAlpha*=d;place(c,0,-68,.88+d*.18);
        path(c,'M-41 0Q-48 -15 -31 -15Q-29 -31 -12 -25Q-1 -39 13 -26Q31 -27 33 -13Q49 -8 42 0Z','#acc9d2','#456873',1.25);
        path(c,'M-35 -13Q-29 -29 -14 -22Q-3 -38 13 -23Q28 -26 31 -14Q15 -20 11 -10Q0 -13 -10 -10Q-18 -16 -35 -13Z','#f4f3d9');
        c.restore();c.restore();
        for(const b of bits) {
          const y=-71+((b.s+f*2.9)%1)*80,x=(b.u-.5)*79-y*.09;
          line(c,x,y,x-2,y+7,'#307d96',2);
          line(c,x,y,x-.9,y+5,'#c7ebff',1.2);
          if(y>4)oval(c,x,y+1,4,1,null,'#defaff',1);
        }
      }
      if(falling&&progress===0)return;
      if(f<.6 && kind!=='rain') {
        c.save();c.globalAlpha*=clamp((.55-progress)*3);
        flash(c,kind==='cube'?34:0,-11,28+t*42,main);
        c.restore();
      }
      oval(c,0,1,9+t*57,3+t*21,null,sun,1.9-t*.7);
      if(kind!=='rain')for(const [i,b] of bits.entries()) {
        const r=(.35+b.r*.65)*(13+t*69), x=Math.cos(b.a)*r;
        const y=Math.sin(b.a)*r*.64-12-Math.sin(progress*Math.PI)*b.s*36;
        if(kind==='meteor'){
          const py=6-120*(progress-progress**2)*(b.s+1);
          oval(c,x,py,1+b.s*3,1+b.u*2,b.u<.55?shade:main,sun,.65,b.a);
        } else if(kind==='bounty' && i%3===0) {
          place(c,x,y,1);
          c.rotate(b.a+progress*3);
          path(c,'M-2 0Q-7 -6 0 -10Q5 -6 -2 0Z','#efc147','#73532d',.8);
          line(c,0,-7,-1,1,'#fff5c3',1);c.restore();
        } else if(kind==='peace' && i<6) {
          place(c,(b.r-.5)*(45+110*t),-18-t*(36+b.s*49),.72+b.r*.4);
          const wing=-7*Math.sin(16*f+b.a);
          poly(c,[-12,wing,-4,wing*.6,0,0,5,wing*.6,12,wing,2,2,0,5,-2,2],'#fff4d9','#554934',.8);
          c.restore();
        } else if(!(kind==='peace'&&i>17)) {
          flare(c,x,y,(1.9+b.u*5.2)*(.54+Math.sin(b.a+f*6)**2),i%2?main:sun);
        }
      }
    }
    handle=requestAnimationFrame(draw);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  root.PowersArt={burst,stop};
})(globalThis);
