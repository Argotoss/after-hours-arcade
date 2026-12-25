/* One clock for note attacks, opening petals, root pulses and butterfly
   automation. The score reader is shared with the non-realtime WAV printer. */
'use strict';
window.SunhousePlayer=(()=>{
  const S=SunhouseScore;
  const mod=(a,n)=>((a%n)+n)%n;

  function create(read,onState,onError){
    let ctx=null,bus=null,playing=false,timer,restTimer,suspendTimer;
    let epoch=0,tick=0,held=0,cursor=0,autoCursor=0,session=0,lastPreview=-1;
    let touch=null,pending=null;
    let sunHeld=false,sunDown=-Infinity,sunUp=-Infinity;
    const marks=[];
    const position=()=>playing?Math.max(held,(ctx.currentTime-epoch)/tick):held;
    const pass=()=>read().evolve?Math.floor(position()/64)%8:read().variation;
    function liveMix(s,phase){
      const m=S.mix(s,phase,touch);
      if(sunHeld){
        m.light+=(1-m.light)*.87;
        m.dew+=(1-m.dew)*.79;
        m.flutter+=(1-m.flutter)*.6;
        m.levels.bass*=.7;m.levels.drum*=.26;
      }
      return m;
    }
    function open(){
      clearTimeout(suspendTimer);
      clearTimeout(restTimer);
      if(!ctx||ctx.state==='closed'){
        const Context=window.AudioContext||window.webkitAudioContext;
        ctx=new Context({latencyHint:'interactive'});
      }
      if(ctx.state!=='running'){
        const id=session;
        ctx.resume().catch(()=>{if(id===session)error();});
      }
      bus??=SunhouseSynth.create(ctx,ctx.destination,liveMix(read(),held));
    }
    function error(){
      pause(false,true);
      onError('Sound could not start. Allow audio and press Play again.');
    }
    function sound(e,base,preview=false){
      if(!S.sounding(read(),e.type)||!read().volume)return;
      const at=base+e.delay;
      bus.play({...e,at,velocity:e.velocity*(preview&&playing?.64:1)});
      const mark={type:e.type,i:e.i,at,drum:e.drum,preview,velocity:e.velocity};
      if(e.reply!==undefined){
        mark.reply=e.reply;
        if(!preview){
          mark.departure=cursor+e.delay/tick;
          mark.arrival=cursor+e.arrival;
        }
      }
      marks.push(mark);
    }
    function pump(){
      if(!playing||!bus)return;
      if(document.hidden){pause(false,true);return;}
      const s=read(),now=ctx.currentTime,until=now+.102;
      // Skip old attacks when the main thread has been occupied for a while.
      cursor=Math.max(cursor,Math.ceil((now-.026-epoch)/tick));
      autoCursor=Math.max(autoCursor,Math.ceil(2*(now-.026-epoch)/tick));
      while(epoch+autoCursor*tick/2<until){
        const t=autoCursor/2;
        if(!touch)bus.setAt(liveMix(s,t%64),Math.max(now,epoch+t*tick));
        autoCursor++;
      }
      while(epoch+cursor*tick<until){
        const step=cursor%64,which=s.evolve?Math.floor(cursor/64)%8:s.variation;
        const at=Math.max(now+.003,epoch+cursor*tick);
        for(const e of S.events(s,step,which))sound(e,at);
        cursor++;
      }
    }
    function play(){
      if(document.hidden||playing)return;
      try{
        open();tick=30/read().bpm;
        epoch=ctx.currentTime+.046-held*tick;
        cursor=Math.ceil(held-1e-6);autoCursor=Math.ceil(2*held-1e-6);
        playing=true;pump();timer=setInterval(pump,25);onState();
      }catch{error();}
    }
    function pause(rewind=false,immediate=false){
      held=rewind?0:position();playing=false;session++;
      clearInterval(timer);clearTimeout(restTimer);clearTimeout(suspendTimer);
      marks.length=0;lastPreview=-1;touch=null;pending=null;
      sunHeld=false;sunDown=sunUp=-Infinity;
      bus?.release(immediate);bus=null;
      if(ctx&&ctx.state!=='closed'){
        const suspend=()=>ctx.suspend().catch(()=>{});
        if(immediate)suspend();else suspendTimer=setTimeout(suspend,135);
      }
      onState();
    }
    function seek(step=0){
      const live=playing;
      pause();held=step;
      if(live)play();else onState();
    }
    function sync(){
      if(!bus)return;
      const s=read(),p=position();
      if(playing&&tick!==30/s.bpm){
        tick=30/s.bpm;epoch=ctx.currentTime-p*tick;
      }
      bus.set(liveMix(s,p));
      if(playing)autoCursor=Math.floor(2*p)+1;
    }
    function sun(on){
      if(on===sunHeld||on&&document.hidden)return;
      sunHeld=on;
      if(!on){sunUp=performance.now();sync();onState();return;}
      try{
        const now=performance.now(),p=position();
        open();sync();
        // Snap the sparkle to the next sixteenth while the shoulders of
        // the filter and rhythm move under the player's hand immediately.
        if(now-sunDown>220){
          const at=playing?Math.max(ctx.currentTime+.004,epoch+Math.ceil(p*2)*tick/2):ctx.currentTime+.006;
          for(const e of S.sunlight(read(),p))sound(e,at,true);
        }
        sunDown=now;
        if(!playing)restTimer=setTimeout(()=>pause(),4200);
        onState();
      }catch{error();}
    }
    function preview(type,i,first=false,point=null){
      if(document.hidden)return;
      const s=read(),now=performance.now();
      if(point){touch=point;sync();}
      pending=null;
      if(point&&!s.flightNotes)return;
      if(!first&&lastPreview>=0&&now-lastPreview<(point?120:91)){
        if(!point)pending={type,i};
        return;
      }
      const ev=point?[{type:'answer',i:-1,delay:0,velocity:.53,midi:S.pitch(s,Math.round(point.y*9)),
        length:.23,pan:1.55*(point.x-.5)}]:S.audition(s,type,i,pass());
      if(!ev.length)return;
      try{
        open();lastPreview=now;
        const when=ctx.currentTime+.006;
        for(const e of ev)sound(e,when,true);
        if(!playing)restTimer=setTimeout(()=>pause(),3600);
      }catch{error();}
    }
    function releaseTouch(finish=false){
      const finalNote=pending;
      pending=null;touch=null;sync();
      if(finish&&finalNote&&bus)preview(finalNote.type,finalNote.i,true);
    }
    function visual(){
      const now=ctx?.currentTime||0;
      const p=position(),hits=[];
      for(let j=marks.length-1;j>=0;j--){
        const e=marks[j],age=now-e.at;
        // Pollen reaches the paired bell on its attack. Musical distance
        // keeps a journey in sync through a live tempo change.
        const progress=e.reply===undefined?2:e.preview?age/.26:(p-e.departure)/(e.arrival-e.departure);
        if(age>1.45&&progress>1.08)marks.splice(j,1);
        else if(age>=0&&S.sounding(read(),e.type))hits.push({...e,age,progress});
      }
      const elapsed=performance.now()-sunDown;
      const lift=sunHeld?Math.min(1,.32+elapsed/440):Math.max(0,1-(performance.now()-sunUp)/970)*Math.min(1,.37+elapsed/460);
      return {playing,phase:mod(p,64),pass:pass(),hits,lift,mix:liveMix(read(),p)};
    }
    return {play,pause,seek,sync,preview,sun,releaseTouch,visual,position,pass,
      get playing(){return playing;},get sunHeld(){return sunHeld;}};
  }

  async function render(score,pass){
    const s=S.validate(score),rate=44100;
    const frames=Math.round(64*30/s.bpm*rate),tick=frames/64/rate;
    // Longest voice plus its four reflections, repeated from this same pass.
    const before=Math.ceil(7.5/tick),head=Math.ceil(before*tick*rate);
    const off=new OfflineAudioContext(2,head+frames,rate);
    const bus=SunhouseSynth.create(off,off.destination,{...S.mix(s,64-before),loopSeconds:frames/rate});
    try{
      for(let i=-before;i<64;i++){
        const step=mod(i,64),at=head/rate+i*tick+.00003;
        bus.setAt(S.mix(s,step),at);
        bus.setAt(S.mix(s,step+.5),at+tick*.5);
        for(const e of S.events(s,step,pass)){
          if(S.sounding(s,e.type))bus.play({...e,at:at+e.delay});
        }
      }
      const buffer=await off.startRendering();
      return Sound.encode(buffer,frames,head);
    }finally{bus.release(true);}
  }
  return {create,render};
})();
