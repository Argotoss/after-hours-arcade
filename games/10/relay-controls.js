// The picture doubles as the instrument's large touch surface. Both views
// call the same adjustment function, so every path has the same stops.
(() => {
  'use strict';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  window.createRelayControls=blocked=>{
    const field=document.getElementById('relayField');
    const cue=document.getElementById('relayTune');
    const heading=document.getElementById('relayName');
    const fingers=new Map();
    let control=null,primary=null,axis=null,travel=0,wheel=0,lastWheel=0;

    function clearPointers(){
      const ids=[...fingers.keys()];
      fingers.clear();axis=null;travel=0;wheel=0;lastWheel=0;
      for(const id of ids)if(field.hasPointerCapture(id))field.releasePointerCapture(id);
      field.classList.remove('dragging');
    }
    function lock(){
      clearPointers();
      control=null;cue.hidden=true;
      field.classList.remove('tunable');
      field.hidden=true;field.tabIndex=0;
      field.removeAttribute('aria-hidden');
    }
    function reset(){
      lock();primary=null;
    }
    function instrument({read,write,min,max,step,button,label}){
      control={read,write,min,max,step,ticks:Math.round((max-min)/step)};
      primary=button;
      field.hidden=false;field.tabIndex=-1;
      field.setAttribute('aria-hidden','true');
      field.classList.add('tunable');
      cue.hidden=false;
      cue.querySelector('span').textContent='Scroll or drag to '+label;
    }
    function dial(range,write,button,label){
      instrument({read:()=>range.valueAsNumber,write,button,label,
        min:Number(range.min),max:Number(range.max),step:Number(range.step)});
    }
    function compare(options,read,write,button){
      instrument({read:()=>options.indexOf(read()),write:index=>write(options[index]),
        min:0,max:options.length-1,step:1,button,label:'compare colors'});
    }
    function tick(n){
      if(!n||!control||blocked())return;
      const {read,write,min,max,step}=control;
      const value=read(),to=clamp(value+n*step,min,max);
      if(to!==value)write(to);
    }
    function turn(pixels){
      if(!control||blocked()||!Number.isFinite(pixels)||!pixels||fingers.size)return;
      const now=performance.now();
      if(now-lastWheel>180||pixels*wheel<0)wheel=0;
      lastWheel=now;
      const perTick=clamp(1470/control.ticks,7,74);
      wheel+=clamp(pixels,-140,140);
      const n=Math.trunc(wheel/perTick);
      if(!n)return;
      // A single detent or a forceful trackpad swipe should never skip a band.
      wheel-=n*perTick;
      tick(control.ticks===2?Math.sign(n):n);
    }
    function key(e){
      if(!primary||blocked()||e.defaultPrevented)return;
      const onScene=e.target===heading||e.target===field||e.target===document.body;
      const onSlider=e.target.matches?.('input[type="range"]');
      if(e.key==='Enter'&&(onScene||onSlider)){
        e.preventDefault();
        if(!e.repeat&&!primary.disabled)primary.click();
        return;
      }
      if(!control||!onScene)return;
      let n={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1,'+':1,'=':1,'-':-1}[e.key];
      if(n===undefined)return;
      e.preventDefault();
      if(e.shiftKey&&control.ticks>10)n*=10;
      tick(n);
    }
    const distance=()=>{
      const [a,b]=fingers.values();
      return Math.hypot(a.x-b.x,a.y-b.y);
    };
    field.addEventListener('pointerdown',e=>{
      if(!control||blocked()||e.button!==0||fingers.size>=2)return;
      e.preventDefault();
      field.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      field.classList.add('dragging');
      axis=null;travel=0;
      heading.focus({preventScroll:true});
    });
    field.addEventListener('pointermove',e=>{
      const point=fingers.get(e.pointerId);
      if(!point||!control||blocked())return;
      let delta;
      if(fingers.size===2){
        const old=distance();
        point.x=e.clientX;point.y=e.clientY;
        delta=(distance()-old)*1.5;
      }else{
        const dx=e.clientX-point.x,dy=point.y-e.clientY;
        if(!axis&&Math.max(Math.abs(dx),Math.abs(dy))<4)return;
        axis ||= Math.abs(dy)>Math.abs(dx)?'y':'x';
        delta=axis==='x'?dx:dy;
        point.x=e.clientX;point.y=e.clientY;
      }
      const step=clamp(Math.min(innerWidth*.72,innerHeight*.47)/control.ticks,1.8,70);
      travel+=delta;
      const count=Math.trunc(travel/step);
      travel-=count*step;
      tick(count);
    });
    function release(e){
      if(!fingers.delete(e.pointerId))return;
      axis=null;travel=0;
      if(!fingers.size)field.classList.remove('dragging');
    }
    for(const name of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(name,release);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPointers();});
    return {dial,compare,lock,reset,turn,key,clearPointers,action(button){primary=button;}};
  };
})();
