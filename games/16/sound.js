/* All the instruments live here. The live player and the offline print use the
   same patches, tempo map, and mix bus. No sound is fetched or recorded. */
'use strict';
window.Sound = (() => {
  const {N,duration,at,tones,parts,audible,clamp}=Score;
  let ctx, output, bus, timer, sleepTimer, model, changed, origin=0, stepSeconds, cursor=0, held=0;
  // Eight arrangements of the same painted score. Every brush stroke stays
  // audible. Ornament, dynamics and voicing follow a three-minute arc.
  const movements=[
    //                  harp chord glass bass drums   reply   arpeggio
    ['Lanterns',        1,   .92,  .84, 1,    .94,     0,       0],
    ['Afterimage',      .90, .91,  .88, .98,  .93,     1,       0],
    ['Open windows',    .84, 1,    .70, 1,    1,       0,       1],
    ['The far shore',   .87, .92,  1,   .78,  .49,     2,      -1],
    ['Night express',   1,   .79,  .73, 1.08, 1.02,    1,       1],
    ['Paper stars',     .92, .92,  .88, 1.02, .92,     2,       0],
    ['Low tide',        .85, 1.03, .76, .86,  .52,     0,      -1],
    ['Homeward',        1,   .92,  .80, 1,    .94,     1,       1]
  ];
  const sectionFor=(s,step)=>s.evolve?Math.floor(step/N)%movements.length:0;
  let playing=false, positioned=false, lastPreview=-1, previewBus, ticket=0;
  const hz=midi=>440*Math.pow(2,(midi-69)/12);
  const noiseCache=new WeakMap();
  function noise(c){
    if(noiseCache.has(c))return noiseCache.get(c);
    const b=c.createBuffer(1,Math.floor(c.sampleRate*.45),c.sampleRate);
    const data=b.getChannelData(0);
    let seed=5050;
    for(let i=0;i<data.length;i++){seed=seed*16807%2147483647;data[i]=seed/1073741824-1;}
    noiseCache.set(c,b);
    return b;
  }
  function gain(c,destination,level) {
    const node=c.createGain();node.gain.value=level;node.connect(destination);return node;
  }
  function setMix(target,s,smooth=false) {
    const set=(node,value)=>smooth?node.gain.setTargetAtTime(value,target.c.currentTime,.017):node.gain.value=value;
    set(target.volume,s.volume*.86);
    for(const k of parts)set(target.tracks[k],audible(s,k)?s.tracks[k].volume:0);
  }
  function finalStage(c){
    // One ceiling for the score and any live notes played over it.
    const comp=c.createDynamicsCompressor();
    comp.threshold.value=-5;comp.knee.value=3;comp.ratio.value=16;
    comp.attack.value=.001;comp.release.value=.15;comp.connect(c.destination);
    return comp;
  }
  function makeBus(c,s,destination,preview=false){
    const gate=gain(c,destination,1), volume=gain(c,gate,1);
    const glue=c.createDynamicsCompressor();
    glue.threshold.value=-16;glue.knee.value=12;glue.ratio.value=3.5;glue.attack.value=.008;glue.release.value=.24;
    glue.connect(volume);
    const body=c.createBiquadFilter();body.type='lowpass';body.frequency.value=8200;body.Q.value=.3;body.connect(glue);
    const tracks={};
    for(const k of parts)tracks[k]=gain(c,body,1);
    const delay=c.createDelay(1);
    delay.delayTime.value=duration(s)*1.5;
    const haze=c.createBiquadFilter();haze.type='lowpass';haze.frequency.value=2650;
    const feedback=gain(c,delay,.21);
    delay.connect(haze);haze.connect(feedback);haze.connect(body);
    const send=gain(c,delay,preview?.075:.165);
    for(const k of ['firefly','glass','flower']) tracks[k].connect(send);
    // Early reflections spread the upper voices while the low end stays centred.
    const room=c.createBiquadFilter();room.type='lowpass';room.frequency.value=3200;
    for(const k of ['firefly','glass','flower'])tracks[k].connect(room);
    for(const [seconds,pan,level] of [[.031,-.63,.092],[.047,.72,.077],[.079,-.4,.046]]){
      const tap=c.createDelay(.1),pos=c.createStereoPanner();
      tap.delayTime.value=seconds;pos.pan.value=pan;room.connect(tap);tap.connect(pos);
      pos.connect(gain(c,body,level));
    }
    const out={c,gate,volume,tracks,delay,feedback};
    setMix(out,s);
    return out;
  }
  function release(target){
    if(!target)return;
    const {c,gate,feedback}=target;
    const now=c.currentTime;
    gate.gain.cancelScheduledValues(now);
    gate.gain.setTargetAtTime(0,now,.014);
    setTimeout(()=>{gate.disconnect();feedback.disconnect();},120);
  }
  function tone(c,to,start,f,peak,attack,decay,wave='sine',bend=0) {
    const osc=c.createOscillator(), env=gain(c,to,0);
    osc.type=wave;
    osc.frequency.setValueAtTime(f+bend,start);
    if(bend)osc.frequency.exponentialRampToValueAtTime(f,start+Math.min(.11,decay*.5));
    env.gain.setValueAtTime(0,start);
    env.gain.linearRampToValueAtTime(peak,start+attack);
    env.gain.exponentialRampToValueAtTime(.00002,start+attack+decay);
    env.gain.linearRampToValueAtTime(0,start+attack+decay+.007);
    osc.connect(env);osc.start(start);osc.stop(start+attack+decay+.01);
  }
  function brush(c,to,start,level,filter,width,length){
    const source=c.createBufferSource(),bp=c.createBiquadFilter(),env=gain(c,to,0);
    bp.type='bandpass';bp.frequency.value=filter;bp.Q.value=width;
    source.buffer=noise(c);
    source.connect(bp);bp.connect(env);
    env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(level,start+.009);
    env.gain.exponentialRampToValueAtTime(.00001,start+length);
    env.gain.linearRampToValueAtTime(0,start+length+.007);
    source.start(start);source.stop(start+length+.01);
  }
  function untilNext(s,n){
    let gap=N;
    for(const q of s.notes){
      if(q.type===n.type && q.step!==n.step)gap=Math.min(gap,(q.step-n.step+N)%N);
    }
    return gap;
  }
  function voice(target,s,n,t,preview=false,section=0){
    const {c,tracks}=target,{type,step,y}=n;
    if(!audible(s,type) || s.tracks[type].volume===0 || s.volume===0)return;
    const out=c.createStereoPanner(),arr=movements[section];
    out.pan.value=(step/32-1)*(type==='train'?.06:type==='hill'?.19:.45);
    out.connect(tracks[type]);
    const pitches=tones(s,n).map(hz), f=pitches[0], tick=duration(s);
    const accent=step%8===0?1:step%2?.82:.94;
    const touch=.96+.04*Math.cos(step*16.1+section*3.14);
    const a=preview?.69:arr[parts.indexOf(type)+1]*accent*touch;
    if(type==='firefly'){
      // A soft electric harp. One octave of felt below a singing tine.
      tone(c,out,t,f,a*.157,.009,2.24,'sine',1);
      tone(c,out,t,f*.5,a*.056,.015,2.1);
      tone(c,out,t,f*2.002,a*.043,.004,.86);
      tone(c,out,t,f*3.003,a*.015,.003,.34);
      tone(c,out,t,f*.999,a*.035,.018,1.35,'triangle');
      brush(c,out,t,.021*a,1900,1.3,.09);
      if(!preview && s.weather==='Breeze')tone(c,out,t+tick*.76,f*1.999,a*.041,.015,1.1);
      if(!preview && arr[6] && untilNext(s,n)>=3){
        const below=arr[6]===1 || f>740;
        const echo=t+tick*(below?1.5:2);
        tone(c,out,echo,f*(below?.5:2),a*.082,.026,1.65,'sine',-.6);
        tone(c,out,echo,f,a*.029,.055,1.44,'triangle');
      }
    }else if(type==='glass'){
      const bell=(start,amp,freq)=>{
        const level=amp*Math.min(1,920/freq);
        tone(c,out,start,freq,level*.083,.009,2.44,'sine',freq*.011);
        tone(c,out,start,freq*2.716,level*.015,.004,.55);
        tone(c,out,start,freq*1.003,level*.037,.015,1.47);
        tone(c,out,start,freq*.5,amp*.064,.019,1.75);
        brush(c,out,start,.022*amp,3600,1,.12);
      };
      bell(t,a,f);
      if(s.weather==='Rain' && !preview) {
        bell(t+tick*.54,a*.48,f*.5);
        brush(c,out,t+tick*.2,.041*a,2700,.5,.4);
      }
    }else if(type==='flower'){
      const space=untilNext(s,n);
      const length=preview?1.7:Math.min(4.5,tick*(space+(space<3?3.8:6.6)));
      const open=arr[7]!==0 && space>=4 && !preview;
      const ampScale=space<4?.76:1;
      pitches.forEach((v,i)=>{
        const delay=open?(arr[7]===1?i:3-i)*tick*.50:i*.041;
        const start=t+delay,amp=a*(i===0?.077:.056)*ampScale;
        tone(c,out,start,v,amp,.13,length,'triangle');
        if(space>1)tone(c,out,start,v*1.003,amp*.87,.17,length*.95);
        tone(c,out,start,v*2.002,amp*.41,.039,length*.48);
        if(open || s.weather==='Lanterns'){
          tone(c,out,start+tick*(1.5+i*.5),v*2,amp*.55,.039,1.68);
        }
      });
    }else if(type==='train'){
      const space=untilNext(s,n);
      const len=Math.min(2.75,.52+tick*space*1.96);
      // The bass releases earlier for close, syncopated pickups. The octave
      // carries the groove on speakers that cannot reproduce the sub.
      tone(c,out,t,f,.247*a,.016,len,'sine',f*.055);
      tone(c,out,t,f*2,.128*a,.011,len*.81,'triangle',1.8);
      tone(c,out,t,f*3.01,.058*a,.005,.56);
      tone(c,out,t,f*4,.037*a,.01,.32,'triangle');
      brush(c,out,t,.059*a,550,.4,.19);
      if(!preview && [2,4,5,7].includes(section) && space>=3 && step%4!==1){
        const pull=t+tick*(space===3?1.52:2.5);
        tone(c,out,pull,f*2,.122*a,.016,.69,'triangle',3);
        tone(c,out,pull,f,.115*a,.014,.77);
      }
    }else if(step%2===0){
      const kick=step%4===0, hit=a*(.50+y*.91);
      if(kick){
        tone(c,out,t,56,.195*hit,.004,.68,'sine',94);
        tone(c,out,t,105,.063*hit,.002,.21,'sine',108);
        brush(c,out,t,.095*hit,1350,.72,.053);
      }else{
        const rim=t+.009;
        tone(c,out,rim,163,.096*hit,.003,.32,'sine',84);
        tone(c,out,rim,284,.032*hit,.003,.18);
        brush(c,out,rim,.129*hit,1600,.8,.24);
        brush(c,out,rim+.016,.077*hit,3400,.8,.16);
      }
      tone(c,out,t,f*(kick?.5:1),.061*hit,.006,.42);
      if(section===4 && step%8===6 && !preview)brush(c,out,t+tick*1.5,.117*hit,4800,.6,.18);
    }else{
      const swing=t+.043*tick;
      brush(c,out,swing,.131*a*y,5600,.66,.23);
      tone(c,out,swing,f*2,.022*a,.003,.15);
    }
  }
  function schedule(target,s,step,t,section){
    for(const n of at(s,step)) voice(target,s,n,t,false,section);
  }
  function context(){
    clearTimeout(sleepTimer);
    if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});output=finalStage(ctx);}
    return ctx;
  }
  function rest(after=3800){
    clearTimeout(sleepTimer);
    sleepTimer=setTimeout(()=>{
      if(!playing&&ctx){release(previewBus);previewBus=null;ctx.suspend().catch(()=>{});}
    },after);
  }
  function position(){
    return playing?Math.max(held,(ctx.currentTime-origin)/stepSeconds):held;
  }
  const phase=()=>position()%N;
  const section=()=>sectionFor(model(),position());
  const movement=()=>movements[section()][0];
  function pump(){
    if(!playing)return;
    const now=ctx.currentTime;
    cursor=Math.max(cursor,Math.ceil((now-.025-origin)/stepSeconds));
    while(origin+cursor*stepSeconds<now+.105){
      schedule(bus,model(),cursor%N,Math.max(now+.001,origin+cursor*stepSeconds),sectionFor(model(),cursor));
      cursor++;
    }
  }
  function synchronize(from){
    const s=model();
    release(bus);bus=makeBus(ctx,s,output);
    stepSeconds=duration(s);
    origin=ctx.currentTime+.036-from*stepSeconds;
    cursor=Math.ceil(from-1e-5);
    pump();
  }
  async function play(){
    if(playing)return;
    const request=++ticket;
    const c=context();await c.resume();
    if(ticket!==request||document.hidden){if(!playing)rest();return;}
    release(previewBus);previewBus=null;
    playing=true;positioned=true;synchronize(held);
    timer=setInterval(pump,24);
    changed();
  }
  function pause(rewind=false){
    ticket++;
    held=rewind?0:position();
    if(rewind)positioned=false;
    clearInterval(timer);playing=false;
    release(bus);bus=null;
    release(previewBus);previewBus=null;
    if(ctx)rest(200);
    changed?.();
  }
  function locate(step){
    positioned=true;
    held=Math.floor(position()/N)*N+clamp(step,0,N-1);
    if(playing)synchronize(held);
    changed();
  }
  function seek(delta){
    positioned=true;
    const wasPlaying=playing;
    const pass=(section()+delta+movements.length)%movements.length;
    held=pass*N;
    if(wasPlaying)synchronize(held);
    changed();
  }
  function sync(){
    const s=model();
    if(previewBus)setMix(previewBus,s,true);
    if(!playing)return;
    if(Math.abs(stepSeconds-duration(s))>.00001){
      // The queued cursor and the playhead both use absolute eighth notes.
      // Keep the queued note intact even in the middle of a tempo gesture.
      const now=ctx.currentTime,absolute=(now-origin)/stepSeconds;
      stepSeconds=duration(s);
      origin=now-absolute*stepSeconds;
      bus.delay.delayTime.setTargetAtTime(stepSeconds*1.5,now,.055);
      pump();
    }
    setMix(bus,s,true);
  }
  function preview(n){
    const s=model();
    if(document.hidden||!audible(s,n.type))return;
    if(ctx && ctx.currentTime-lastPreview<.078 && ctx.state==='running')return;
    const c=context();
    if(c.state!=='running')c.resume().catch(()=>{});
    lastPreview=c.currentTime;
    if(!previewBus)previewBus=makeBus(c,s,output,true);
    setMix(previewBus,s,true);
    voice(previewBus,s,n,c.currentTime+.007,true);
    if(!playing)rest();
  }
  function encode(buffer,frames,offset){
    const bytes=new ArrayBuffer(44+frames*4), view=new DataView(bytes);
    const write=(index,word)=>{for(let i=0;i<word.length;i++)view.setUint8(index+i,word.charCodeAt(i));};
    const u16=(index,num)=>view.setUint16(index,num,true);
    const u32=(index,num)=>view.setUint32(index,num,true);
    write(0,'RIFF');u32(4,bytes.byteLength-8);write(8,'WAVE');write(12,'fmt ');u32(16,16);
    u16(20,1);u16(22,2);u32(24,buffer.sampleRate);u32(28,buffer.sampleRate*4);u16(32,4);u16(34,16);
    write(36,'data');u32(40,frames*4);
    for(let ch=0;ch<2;ch++){
      const data=buffer.getChannelData(ch);
      // Crossfade into the contiguous pre-roll immediately before the cut.
      // This also handles fractional-sample periods and long feedback tails.
      const overlap=Math.min(offset,Math.ceil(buffer.sampleRate*.018));
      for(let i=0;i<frames;i++){
        let sample=data[offset+i];
        if(i>=frames-overlap){
          const weight=.5+.5*Math.cos(Math.PI*(frames-1-i)/overlap);
          sample+=(data[offset+i-frames]-sample)*weight;
        }
        view.setInt16(44+i*4+ch*2,Math.round(32767*clamp(sample,-1,1)),true);
      }
    }
    return new Blob([bytes],{type:'audio/wav'});
  }
  async function render(score,arrangement=0){
    const s=Score.validate(score),rate=44100;
    const frames=Math.round(duration(s)*N*rate), tick=frames/N/rate;
    // Prime the delay, compressor, and sustained voices with the previous ending.
    const before=Math.ceil(5.3/tick), head=Math.round(before*tick*rate);
    const off=new OfflineAudioContext(2,frames+head,rate);
    const target=makeBus(off,s,finalStage(off));
    for(let i=-before;i<N;i++)schedule(target,s,(N+i)%N,head/rate+i*tick+.00003,arrangement);
    const buffer=await off.startRendering();
    target.feedback.disconnect();
    // Web Audio's compressor has a short fixed lookahead. Both ends are cut
    // at the same musical instant, preserving the room tail across the seam.
    return encode(buffer,frames,head);
  }
  return {init:(read,onChange)=>{model=read;changed=onChange;},get playing(){return playing;},get positioned(){return positioned;},phase,section,movement,seek,locate,play,pause,sync,preview,render,encode};
})();
