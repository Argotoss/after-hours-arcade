'use strict';
// Direct manipulation augments every task with a one-tap or keyboard alternative.
(()=>{
  const bench=$('work');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const center=el=>{
    const b=el.getBoundingClientRect();
    return {x:b.x+b.width/2,y:b.y+b.height/2,w:b.width};
  };
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const position=e=>({x:e.clientX,y:e.clientY});
  const svgPoint=(e,svg)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const find=id=>bench.querySelector('[data-act="'+id+'"] .hot');
  const mask=el=>el?.animate([{opacity:0},{opacity:0,offset:.81},{opacity:1}],{duration:420,easing:'ease-in'});
  window.movePart=function(id){
    if(reduced.matches||document.hidden)return;
    const isScrew=/^s[01]$/.test(id);
    const opening=s.phase==='open'||s.phase==='lift';
    if(!isScrew&&id!=='lift'&&id!=='cover')return;
    const slot=$('slots').children[isScrew?+id[1]:2];
    const dest=center(slot),origin=center(find(id)||bench);
    if(!isScrew){
      const xy=new DOMPoint(400,s.job?304:344).matrixTransform(bench.firstElementChild.getScreenCTM());
      origin.x=xy.x;origin.y=xy.y;
      origin.w=(s.job?490:406)*bench.firstElementChild.getScreenCTM().a;
    }else{
      origin.w*=.83;
    }
    const a=opening?origin:dest,b=opening?dest:origin;
    const el=document.createElement('div');el.className='flying';el.setAttribute('aria-hidden','true');
    const size=origin.w,ratio=(isScrew?Math.min(dest.w*.53,53):Math.min(slot.clientHeight,slot.clientWidth)*.83)/size;
    el.style.cssText='left:'+(a.x-size/2)+'px;top:'+(a.y-size/2)+'px;width:'+size+'px;height:'+size+'px';
    el.innerHTML=isScrew?'<svg viewBox="-23 -23 46 46">'+screw(0,0,18,id==='s0'?29:-40)+'</svg>':
      s.job?otherCover(s.job):'<svg viewBox="-203 -203 406 406">'+watchFace()+'</svg>';
    if(s.job&&!isScrew)el.innerHTML=el.innerHTML.replaceAll('shd-tray-','shd-float-'+Math.round(performance.now())+'-');
    document.body.append(el);
    const angle=isScrew?-260:-9;
    const tr=(at,r,scale,h)=>`translate(${(b.x-a.x)*at}px,${(b.y-a.y)*at-h}px) rotate(${r}deg) scale(${scale})`;
    const frames=opening?[
      {transform:tr(0,0,1,0)},{transform:tr(0,angle*.82,1.08,4),offset:.36},
      {transform:tr(.54,angle*.94,(1+ratio)*.57,42),offset:.72},{transform:tr(1,angle,ratio,0)}]:
      [{transform:tr(0,angle,ratio,0)},{transform:tr(.55,angle*.78,(1+ratio)*.57,44),offset:.38},
       {transform:tr(1,angle*.67,1.07,5),offset:.69},{transform:tr(1,0,1,0)}];
    const anim=el.animate(frames,{duration:420,easing:'ease-in-out'});
    anim.onfinish=anim.oncancel=()=>el.remove();
    if(opening)queueMicrotask(()=>mask($('slots').children[isScrew?+id[1]:2].querySelector('svg')));
  };
  function start(e){
    if(Starling.active||!e.isPrimary||e.button!==0||drag||$('dialog').open)return;
    const target=e.target.closest('[data-act]');
    if(!target||!bench.contains(target))return;
    const id=target.dataset.act;
    let kind='';
    if(!s.job&&(id==='p0'||id==='look0'))kind='wheel';
    if(!s.job&&id==='p2')kind='regulator';
    if(s.job===1&&/^p[012]$/.test(id)&&(+id[1]===s.route||+id[1]===s.route-1))kind='belt';
    if(s.job===2&&/^p[012]$/.test(id))kind='band';
    if(/^s[01]$/.test(id))kind='screw';
    if(!kind)return;
    const svg=bench.firstElementChild;
    drag={kind,target,id,svg,pointer:e.pointerId,start:position(e),origin:svgPoint(e,svg),center:center(find(id)),active:false};
    if(kind==='belt'){
      drag.wheels=[0,1,2].map(n=>center(find('p'+n)));
      drag.route=Math.max(s.route,+id[1]+1);
    }
  }
  function move(e){
    const d=drag;if(!d||d.pointer!==e.pointerId||d.svg!==bench.firstElementChild)return;
    const at=position(e);
    if(!d.active){
      if(dist(at,d.start)<5)return;
      d.active=true;hideTip();
      bench.setPointerCapture(e.pointerId);
      d.target.classList.add('carried');
      if(d.kind==='belt'){
        d.line=document.createElementNS('http://www.w3.org/2000/svg','path');
        d.line.setAttribute('fill','none');d.line.setAttribute('stroke','#1b1913');
        d.line.setAttribute('stroke-width',9);d.line.setAttribute('stroke-linecap','round');d.line.setAttribute('stroke-linejoin','round');
        d.svg.append(d.line);
      }
    }
    const current=svgPoint(e,d.svg),dx=current.x-d.origin.x,dy=current.y-d.origin.y;
    if(d.kind==='wheel'){
      d.target.setAttribute('transform',`translate(${dx} ${dy})`);
      d.success=Math.hypot(338+dx-400,449+dy-344)<63;
      find('p1')?.parentNode.classList.toggle('lit',d.success);
    }else if(d.kind==='belt'){
      if(d.route<3&&dist(at,d.wheels[d.route])<=d.wheels[d.route].w/2){
        d.route++;cue('place',d.route-1);
      }
      const points=d.wheels.slice(0,d.route).map(({x,y})=>new DOMPoint(x,y).matrixTransform(d.svg.getScreenCTM().inverse()));
      points.push(d.route===3?points[0]:current);
      d.line.setAttribute('d','M'+points.map(pt=>pt.x+' '+pt.y).join('L'));
    }else if(d.kind==='regulator'){
      const deg=Math.min(21,Math.max(-8,dx*.8));
      d.target.setAttribute('transform','rotate('+deg+' 495 424)');d.success=deg>12;
    }else if(d.kind==='band'){
      d.delta=dy;
      d.target.setAttribute('transform','translate(0 '+Math.max(-8,Math.min(8,dy/3))+')');
    }else if(d.kind==='screw'){
      const a=p=>Math.atan2(p.y-d.center.y,p.x-d.center.x);
      const deg=(a(at)-a(d.start))*180/Math.PI;
      const point=new DOMPoint(d.center.x,d.center.y).matrixTransform(d.svg.getScreenCTM().inverse());
      d.target.setAttribute('transform',`rotate(${deg} ${point.x} ${point.y})`);
    }
  }
  function release(e,cancel=false){
    const d=drag;if(!d||(e&&d.pointer!==e.pointerId))return;drag=null;
    if(!d.active)return;
    d.target.removeAttribute('transform');d.target.classList.remove('carried');d.line?.remove();
    if(bench.hasPointerCapture(d.pointer))bench.releasePointerCapture(d.pointer);
    if(cancel||d.svg!==bench.firstElementChild)return;
    if(d.kind==='wheel'){
      if(s.phase==='inspect'){s.phase='fix';s.seen|=1}
      if(d.success){s.route=1;act('p1')}
      else{s.route=0;save();render();say('The teeth need to mesh around the center axle.')}
    }else if(d.kind==='regulator'){
      if(d.success)act('p2');else say('Slide the ruby to the red mark in the middle.');
    }else if(d.kind==='belt'){
      if(s.route<d.route){s.route=d.route-1;act('p'+s.route)}
      else say('Lead the belt toward the next pulley.');
    }else if(d.kind==='band'){
      if(Math.abs(d.delta)>9)act(d.id,d.delta<0?-1:1);
    }else act(d.id);
  }
  bench.addEventListener('pointerdown',start);
  window.addEventListener('pointermove',move);
  window.addEventListener('pointerup',e=>release(e));
  window.addEventListener('pointercancel',e=>release(e,true));
  window.addEventListener('blur',()=>release(null,true));
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return;
    release(null,true);
    document.querySelectorAll('.flying').forEach(el=>el.remove());
  });
})();
