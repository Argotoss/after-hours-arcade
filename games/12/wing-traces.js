/* A carbon-paper flight path. Only coordinates ever reach a saved drawing. */
(() => {
  'use strict';
  const {W,H,clamp,dt}=Office;
  const {g,c,path}=Art;
  function clean(value){
    if(!Array.isArray(value))return [];
    return value.slice(0,380).filter(q=>Array.isArray(q)&&Number.isFinite(q[0])&&Number.isFinite(q[1]))
      .map(([x,y,cut])=>[Math.round(clamp(x,-80,W+80)),Math.round(clamp(y,-400,H+80)),cut?1:0]);
  }
  function take(frame,events){
    const b=frame.balls.find(b=>b.red);
    if(!b?.points)return [];
    const won=frame.ended==='win'||frame.cascade!=null;
    const ring=won&&events.slice(0,frame.eventCount).findLast(e=>e.kind==='ring');
    // Recorded paths are append-only. A rewind mustn't reveal a future turn.
    const end=ring?Math.ceil(Math.round(ring.t/dt)/5):b.points;
    const points=b.trail.slice(0,Math.min(end,b.points));
    if(!won)points.push([b.x,b.y,b.cut]);
    return clean(points);
  }
  function draw(points,kind){
    if(!points?.length)return '';
    const color=kind==='best'?'#207b72':'#854a9f';
    const d=points.map(([x,y,cut],i)=>(i&&!cut?'L':'M')+x+' '+y).join('');
    let pins='',space=0;
    points.forEach(([x,y,cut],i)=>{
      if(!i)return;
      const [u,v]=points[i-1];
      if(cut){
        pins+=c(u,v,6,'#fffae9')+c(x,y,6,'#fffae9');
        space=0;
        return;
      }
      const length=Math.hypot(x-u,y-v);
      space+=length;
      if(space<142||length<2)return;
      pins+=g('translate('+x+' '+y+') rotate('+(Math.atan2(y-v,x-u)*180/Math.PI)+')',
        path('M-7-5 1 0-7 5','none','stroke-width="3.5"'));
      space=0;
    });
    return g('',path(d,'none','stroke-width="7" stroke="#fff9e6" opacity=".8"')+
      path(d,'none','stroke-dasharray="7 7"')+pins,'stroke="'+color+'" stroke-width="2.7" opacity=".82"');
  }
  globalThis.OddTrace={take,clean,draw};
})();
