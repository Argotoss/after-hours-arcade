/* A stroke is one history entry. Grabbing a planted note moves it, while
   starting between heads lets a brush paint an entire line without lifting. */
'use strict';
window.SunhouseInput=(()=>{
  const S=SunhouseScore,F=SunhouseFlight,{clamp}=Score;
  const part=t=>t==='drum'?'drums':t;
  const count=t=>t==='bass'?8:16;
  const isBloom=t=>t==='call'||t==='answer';
  const unit=(v,n)=>Math.round(n*clamp(v))/n;
  const copy=s=>JSON.stringify(s);

  function route(points,offset){
    const path=S.pathFor('none'),last=points[points.length-1];
    if(!last.len){F.paint(path,offset,last.x,last.y);return {path,phase:offset};}
    const gap=Math.hypot(last.x-points[0].x,last.y-points[0].y);
    const end=clamp(Math.round(64*last.len/(gap+last.len)),40,62);
    let next=1;
    for(let i=0;i<=end;i++){
      const target=i/end*last.len;
      while(next<points.length-1&&points[next].len<target)next++;
      const a=points[next-1],b=points[next];
      const f=clamp((target-a.len)/(b.len-a.len));
      F.paint(path,offset+i,a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f);
    }
    return {path,phase:(offset+end)%64};
  }

  function create(canvas,scene,player,{read,commit,announce,dirty,overdub}){
    let gesture=null,focus=null,selection='call',lastPart='call',keys=null,knot=0,draft=null;
    const value=(type,i)=>read()[part(type)][i];
    function describe(n){
      const s=read(),{type,i,d}=n;
      if(type==='flight')return 'Light '+Math.round(n.y*100)+' · Echo '+Math.round(n.x*100);
      if(type==='bass')return 'Bar '+(i+1)+' · '+S.note(s,d,false);
      if(type==='drum')return 'Seed '+(i+1)+' · '+Math.round(d*100)+'%';
      const bar=Math.floor(S.onset(s,type,i)/8)+1;
      const pin=type==='answer'&&s.pinned[i]?' · held':'';
      return (type==='call'?'Trumpet':'Bell')+' '+S.note(s,d)+' · Bar '+bar+pin;
    }
    function show(n,speak=false){
      focus=n?{...n,text:describe(n)}:null;
      if(speak&&focus)announce(focus.text);
      dirty();
    }
    function clear(){focus=null;keys=null;draft=null;dirty();}
    function select(type){
      finish();selection=type;
      if(type!=='erase')lastPart=type;
      knot=0;clear();
    }
    function locate(x,y,erase=false){
      const nearest=scene.closest(read(),x,y,selection);
      if(!erase&&selection==='flight')return {type:'flight',...scene.xy(x,y)};
      let type=scene.band(y);
      if(!erase&&(selection==='bass'||selection==='drum'))type=selection;
      else if(nearest)return {...nearest,held:true};
      if(!type){
        if(erase)return null;
        type=selection;
      }
      const i=scene.index(type,x);
      let d=value(type,i);
      if(isBloom(type))d=scene.degree(type,i,y);
      return {type,i,d};
    }
    function write(type,i,d,preview,first=false){
      const s=read(),was=value(type,i);
      if(d!==was){
        if(isBloom(type))S.plant(s,type,i,d);else s[part(type)][i]=d;
      }
      if(preview&&(d!==was||first))player.preview(type,i,first);
      show({type,i,d});
    }
    function remove(n){
      if(!n)return;
      if(n.type==='flight'){
        read().path=S.pathFor('none');draft=null;show(null);player.releaseTouch();return;
      }
      // Erasing a trumpet leaves its answering melody intact. A newly
      // planted trumpet can claim the response again unless it was pinned.
      if(n.type==='call')read().call[n.i]=null;
      else write(n.type,n.i,n.type==='drum'?0:null,false);
      focus=null;
    }
    function erase(x,y){
      const g=gesture;
      const steps=clamp(Math.ceil(Math.hypot(x-g.x,y-g.y)/9),1,90);
      for(let j=1;j<=steps;j++)remove(locate(g.x+(x-g.x)*j/steps,g.y+(y-g.y)*j/steps,true));
    }
    function moveFlower(type,from,to,d,original){
      const s=read();
      s.call=original.call.slice();s.answer=original.answer.slice();s.pinned=original.pinned.slice();
      if(from!==to)S.plant(s,type,from,original[type][to]);
      if(from!==to||d!==original[type][from])S.plant(s,type,to,d);
    }
    function flowers(x,y,first){
      const g=gesture,{type,held}=g.start;
      const i=scene.index(type,x-g.dx),d=scene.degree(type,i,y-g.dy);
      if(held){
        const prev=g.last;
        if(!first&&prev?.i===i&&prev.d===d)return;
        moveFlower(type,g.start.i,i,d,g.original);
        show({type,i,d});player.preview(type,i,first);
      }else{
        const a=g.last||{i,d},dir=i>=a.i?1:-1;
        const width=Math.abs(i-a.i);
        for(let j=width?1:0;j<=width;j++){
          const degree=width?Math.round(a.d+(d-a.d)*j/width):d;
          write(type,a.i+dir*j,degree,j===width,first);
        }
      }
      g.last={i,d};
    }
    function rhythm(x,y,first){
      const g=gesture,{type}=g.start;
      const i=scene.index(type,x),height=scene.height;
      const isBass=type==='bass';
      const span=Math.max(16,Math.min(38,height*.06));
      const slide=Math.round((g.startY-y)/span);
      let d;
      if(scene.band(g.startY)===type){
        if(isBass)d=clamp(g.cycle+slide,0,4);
        else d=unit(g.cycle+slide*.25,4);
      }else {
        const heightValue=(.74-y/height)/.48;
        d=isBass?Math.round(4*clamp(heightValue)):unit(heightValue,4);
      }
      const last=g.last||{i,d};
      const width=Math.abs(i-last.i),dir=i>=last.i?1:-1;
      for(let j=width?1:0;j<=width;j++){
        const a=width?last.d+(d-last.d)*j/width:d;
        write(type,last.i+j*dir,isBass?Math.round(a):unit(a,4),j===width,first);
      }
      g.last={i,d};
    }

    // In a live overdub, hold a point for as long as the pointer is down,
    // even over a loop boundary. The other parts of the old path survive.
    function record(point){
      const g=gesture,p=player.position();
      const last=g.recorded??{p,...point},step=Math.floor(p);
      const path=read().path;
      for(let j=Math.max(step-63,Math.floor(last.p)+1);j<=step;j++){
        const f=clamp((j-last.p)/(p-last.p||1));
        F.paint(path,j,last.x+(point.x-last.x)*f,last.y+(point.y-last.y)*f);
      }
      F.paint(path,step,point.x,point.y);
      g.recorded={p,...point};draft={path,phase:step};
    }
    function flight(x,y,first){
      const g=gesture,p=scene.xy(x,y);
      if(g.live)record(p);
      else {
        const last=g.points[g.points.length-1];
        const d=last?Math.hypot(p.x-last.x,p.y-last.y):0;
        if(last&&d<.004)return;
        g.points.push({...p,len:(last?.len??0)+d});
        if(g.points.length>512)g.points=g.points.filter((_,i)=>!(i%2));
        draft=route(g.points,g.offset);
        read().path=draft.path;
      }
      show({type:'flight',...p});player.preview('flight',0,first,p);
    }
    function step(x,y,first=false){
      const g=gesture;
      if(g.erase)erase(x,y);
      else if(g.start.type==='flight')flight(x,y,first);
      else if(isBloom(g.start.type))flowers(x,y,first);
      else rhythm(x,y,first);
      g.x=x;g.y=y;dirty();
    }
    function start(e){
      if(gesture||e.button!==0&&e.button!==2||e.clientY>scene.height)return;
      const x=e.clientX,y=e.clientY,erase=selection==='erase'||e.button===2||e.altKey;
      const n=locate(x,y,erase);
      if(!n&&!erase)return;
      e.preventDefault();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
      keys=null;
      const before=copy(read());
      gesture={id:e.pointerId,x,y,startY:y,erase,start:n,before,dx:0,dy:0};
      if(!erase){
        if(n.held){
          const p=scene.position(n);
          gesture.dx=x-p.x;gesture.dy=y-p.y;gesture.original=JSON.parse(before);
        }else if(n.type==='flight'){
          gesture.points=[];gesture.live=overdub()&&player.playing;
          gesture.offset=player.playing?Math.round(player.position())%64:0;
        }else {
          const cycle=n.type==='bass'?((n.d??-1)+1)%5:n.d>=.99?0:n.d<.4?.5:1;
          gesture.cycle=cycle;
        }
      }
      step(x,y,true);
    }
    function finish(cancel=false){
      const g=gesture;if(!g)return;
      gesture=null;
      if(canvas.hasPointerCapture(g.id))canvas.releasePointerCapture(g.id);
      if(cancel)Object.assign(read(),JSON.parse(g.before));
      draft=null;player.releaseTouch(!cancel&&!g.erase);clear();
      if(!cancel)commit(g.before);
    }
    function advance(){
      if(gesture?.live&&player.playing)record(scene.xy(gesture.x,gesture.y));
    }
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.onpointerdown=start;
    canvas.onpointermove=e=>{
      if(gesture){
        if(gesture.id===e.pointerId)step(e.clientX,e.clientY);
      }else if(e.pointerType==='mouse'&&!e.buttons){
        keys=null;
        show(e.clientY>scene.height?null:locate(e.clientX,e.clientY,selection==='erase'||e.altKey));
      }
    };
    canvas.onpointerleave=()=>{if(!gesture&&!keys)clear();};
    canvas.onlostpointercapture=canvas.onpointerup=e=>{if(gesture?.id===e.pointerId)finish();};
    canvas.onpointercancel=e=>{if(gesture?.id===e.pointerId)finish(true);};

    function key(k,shift){
      if(gesture||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Delete','Backspace'].includes(k))return false;
      const type=selection==='erase'?lastPart:selection,s=read();
      const dx=Number(k==='ArrowRight')-Number(k==='ArrowLeft'),dy=Number(k==='ArrowUp')-Number(k==='ArrowDown');
      const erase=k==='Backspace'||k==='Delete'||k==='Enter'&&selection==='erase';
      const before=copy(s);
      canvas.focus({preventScroll:true});
      if(type==='flight'){
        const {x,y}=keys??F.sample(s.path,knot)??{x:.5,y:.5};
        keys={type,x:clamp(x+dx/16),y:clamp(y+dy/10)};
        if(erase){remove(keys);knot=0;announce('Butterfly path cleared');}
        else if(k==='Enter'){
          F.paint(s.path,knot,keys.x,keys.y);knot=(knot+4)%64;
          player.preview(type,0,true,keys);player.releaseTouch();
          announce('Point placed. Next point '+(1+knot/4)+' of 16.');
        }
        show(keys,!!(dx||dy));commit(before);return true;
      }
      const from=keys?.i??0,i=clamp(from+dx,0,count(type)-1);
      const highest=type==='bass'?4:type==='drum'?1:9;
      const old=dx||!keys?value(type,i):keys.d;
      const d=clamp((old??Math.floor(highest/2))+dy*(type==='drum'?.25:1),0,highest);
      keys={type,i,d};
      if(erase){remove(keys);announce(S.parts[type]+' '+(i+1)+' cleared');}
      else if(shift&&isBloom(type)&&(dx||dy)&&s[type][from]!==null){
        keys.d=dx?s[type][from]:d;
        moveFlower(type,from,i,keys.d,JSON.parse(before));player.preview(type,i,true);
      }else if(k==='Enter')write(type,i,d,true,true);
      show(keys,!erase);commit(before);return true;
    }
    return {key,finish,advance,clear,select,get active(){return !!gesture;},
      get state(){return {focus,selection,draft};},get selection(){return selection;}};
  }
  return {create};
})();
