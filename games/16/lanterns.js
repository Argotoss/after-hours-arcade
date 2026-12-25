/* Paper lights above the valley. All paths are local to a lantern or its reflection. */
'use strict';
window.Lanterns = (()=>{
  const {sin,cos,PI}=Math;
  // Across the valley, down the open sky, apparent size. The first five fit a phone.
  const lights=[
    [.510,.86,.29],[.367,.61,.55],[.163,.72,.63],[.468,.36,.82],[.273,.16,1.08],
    [.319,.89,.24],[.212,.41,.35],[.585,.25,.46]
  ];
  const paper=new Path2D('M-10 -18Q-2 -21 10 -18Q14 -17 14 -11C15 -4 12 7 9 14Q1 18 -8 14C-12 8 -16 -4 -14 -12Q-14 -17 -10 -18Z');
  const folds=new Path2D('M-10 -18L-6 -15Q-10 -5 -5 15L-8 14C-12 8 -16 -4 -14 -12Q-14 -17 -10 -18M9 -18Q14 -17 14 -11C15 -4 12 7 9 14L5 15Q10 -4 6 -15Z');
  const creases=new Path2D('M-14 -12Q-2 -17 14 -12M-13 0L-8 -1 -5 0M7 0L12 -1M-10 9Q0 11 11 9M-6 -15Q-9 -4 -5 14M6 -15Q10 -4 5 14');
  const gilding=new Path2D('M-12 -15Q-6 -20 6 -18L-7 -16 -12 -13ZM0 -12Q.6 -6 5 -5Q.5 -4 0 1Q-.6 -4 -5 -5Q-.7 -6 0 -12M-11 -7L-10 -5 -11 -3 -12 -5ZM10 -8L11 -6 10 -4 9 -6Z');
  const hoop=new Path2D('M-8.3 14C-8.5 11 8.6 11.6 9 14C9 17.7 -8 17.4 -8.3 14Z');
  const wick=new Path2D('M-5 14Q-2 14 -2 12Q-2 10 1 7Q0 10 2 11Q4 14 6 14Q0 16 -5 14Z');
  const ember=new Path2D('M0 -2Q1.5 .3 .2 1Q-1.6 .8 0 -2Z');
  const glint=new Path2D('M0 -4Q.3 -.5 3.2 0Q.4 .3 0 4Q-.5 .3 -3.2 0Q-.3 -.6 0 -4Z');

  // Broken, tapered strokes of light between the boats and the bridge.
  const ripples=new Path2D('M-5 2Q2 .6 6 2Q0 3 -5 2M-8 7Q-2 5 4 7Q-3 8 -8 7M-6 12Q3 10 10 12Q2 14 -6 12M-11 20Q-2 18 6 20Q-5 22 -11 20M-4 29Q3 27 9 29Q2 30 -4 29M-9 34L0 33 -4 34Z');
  const glimmers=new Path2D('M-4 4L4 3 2 4ZM-2 9Q3 8 7 9Q4 10 -2 9M-5 16Q0 14 4 16Q1 17 -5 16M-2 24L7 23 3 24Z');
  let inks;
  function pigments(c){
    function wash(y,r,core,mid,edge){
      const g=c.createRadialGradient(0,y,0,0,y,r);
      g.addColorStop(0,core);g.addColorStop(.48,mid);g.addColorStop(1,edge);
      return g;
    }
    return {
      apricot:wash(9,30,'#ffffcd','#ffcc67','#ea6a4e'),
      rose:wash(9,30,'#fffabe','#ffa04e','#ca4160'),
      halo:wash(5,55,'#ffec8ed6','#ff975645','#ff814500'),
      gleam:wash(13,14,'#fffec7f2','#fff39874','#ffdc7400'),
      water:wash(17,17,'#ffe6987a','#ffad5733','#ff874800')
    };
  }
  function reflection(c,x,h,u,width,wave,alpha){
    const depth=Math.min(.062*h,.074*h-15*u);
    if(depth<=0)return;
    c.save();
    try {
      c.translate(x,.607*h);
      c.scale(width,depth/34);
      c.globalAlpha*=alpha;
      c.fillStyle=inks.water;c.fillRect(-17,0,34,34);
      c.translate(1.5*wave,0);
      c.fillStyle='#ffbb6ec9';c.fill(ripples);
      c.translate(-3.2*wave,0);
      c.fillStyle='#fff7bd';c.fill(glimmers);
    } finally {c.restore();}
  }
  function draw(c,{W,H,h,u,t,phase,playing,reduced,small}){
    const top=Math.max(h*.13,small&&H>500?106:Math.min(92,h*.34));
    const room=h*.47-top;
    const unit=Math.min(u*(small?1.12:1),W/(small?480:900),room/80);
    if(unit<=0)return;
    inks??=pigments(c);
    const time=reduced?0:t;
    const count=small?5:lights.length;
    for(let i=0;i<count;i++){
      const [fx,fy,size]=lights[i],offset=2.4*i+.4;
      const sway=sin(time*.27+offset);
      const x=fx*W+Math.min(11*unit,.009*W)*sway;
      const y=top+fy*(room-44*unit)+unit*(24+5*sin(time*.42+offset)+3*sin(time*.17+2*offset));
      // One soft wave of firelight passes across the valley each bar.
      const beat=playing&&!reduced?(.5+.5*cos(2*PI*(phase/8-fx*1.8)))**3:0;
      const light=.68+.075*sin(time*2.7+offset)+.045*sin(time*4.3-offset)+.2*beat;
      if(fx>.34&&fx<.61&&size>.4){
        const width=Math.min(unit*(.57+size*.77),W*.0009);
        reflection(c,x,h,u,width,sin(time*1.4+offset),light*(.47+size*.48));
      }
      c.save();
      try {
        c.translate(x,y);c.rotate(.068*sway+.042*sin(offset));c.scale(unit*size,unit*size);
        const opacity=c.globalAlpha*Math.min(1,.53+.48*size);
        c.globalAlpha=opacity*light;
        c.fillStyle=inks.halo;c.fillRect(-55,-50,110,110);
        c.globalAlpha=opacity;
        c.fillStyle=i%2?inks.apricot:inks.rose;c.fill(paper);
        if(size>.4){
          c.fillStyle='#b13e583b';c.fill(folds);
          c.lineWidth=.85;c.strokeStyle='#9f3c4647';c.stroke(creases);
          c.fillStyle='#fff4bcdf';c.fill(gilding);
          c.strokeStyle='#ffe99dbe';c.stroke(paper);
        }
        c.fillStyle='#9f4250';c.fill(hoop);
        c.fillStyle='#fffac1';c.fill(wick);
        c.globalAlpha=opacity*light;
        c.fillStyle=inks.gleam;c.fillRect(-14,-1,28,28);
        if(size>.4){
          // A few motes cool and disappear as they fall. No particle history.
          for(let j=0;j<3;j++){
            const f=(time*(.21+.012*i)+i*.37+j/3)%1;
            const dx=(4+17*f)*sin(offset+4*j+f*5),dy=18+f*(29+30*f);
            c.translate(dx,dy);
            c.globalAlpha=opacity*4*f*(1-f);
            c.fillStyle=j===1?'#ffbf74':'#ffeba0';c.fill(ember);
            if(!j){
              c.globalAlpha*=(.5+.5*sin(time*2.1+offset))**4;
              c.fill(glint);
            }
            c.translate(-dx,-dy);
          }
        }
      } finally {c.restore();}
    }
  }
  return {draw};
})();
