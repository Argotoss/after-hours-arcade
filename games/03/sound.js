'use strict';

// Created only by an explicit press of Sound. Every note has a visible pulse.
const Radio = (() => {
  let context, output, hiss, toneFilter, monitor, transport, on=false, level=32;
  let playing=[], wasHidden=false, lastBeat=-1;
  function bus(parent,volume) {
    const g=context.createGain();
    g.gain.value=volume;g.connect(parent);
    return g;
  }
  function setup() {
    context=new (window.AudioContext||window.webkitAudioContext)();
    output=bus(context.destination,0);
    monitor=bus(output,1);transport=bus(output,1);
    const noise=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
    const d=noise.getChannelData(0), rnd=randomStream(4927);
    for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;
    const source=context.createBufferSource();
    source.buffer=noise;source.loop=true;
    hiss=bus(monitor,.02);
    toneFilter=context.createBiquadFilter();toneFilter.type='bandpass';toneFilter.frequency.value=720;
    toneFilter.Q.value=.75;
    source.connect(toneFilter);toneFilter.connect(hiss);source.start();
  }
  function volume(value) {
    level=value;
    if(output)output.gain.setTargetAtTime(on?.38*(value/100)**1.35:0,context.currentTime,.015);
  }
  async function toggle() {
    if(!context)setup();
    on=!on;
    if(on) {
      try { await context.resume(); }
      catch {on=false;throw new Error('Audio unavailable');}
    }
    volume(level);
    if(!on) {
      clear();
      if(context.state==='running')await context.suspend();
    }
    return on;
  }
  function note(bit,at,busNode,pitch=1,hold=false,level=1) {
    if(!on || document.hidden)return;
    const wave=context.createOscillator(), envelope=bus(busNode,0);
    wave.type='sine';wave.frequency.value=(bit==='1'?492:658)*pitch;
    const len=(bit==='1'?.275:.124)*(hold?1.16:1);
    envelope.gain.setValueAtTime(0,at);
    envelope.gain.linearRampToValueAtTime(.32*level,at+.013);
    envelope.gain.exponentialRampToValueAtTime(.22*level,at+len*.65);
    envelope.gain.linearRampToValueAtTime(0,at+len);
    wave.connect(envelope);wave.start(at);wave.stop(at+len+.01);
    playing.push(wave);
    wave.onended=()=>{wave.disconnect();envelope.disconnect();playing=playing.filter(item=>item!==wave);};
  }
  function clear(){
    for(const wave of playing)try{wave.stop();}catch{}
    playing=[];lastBeat=-1;
  }
  function tape(code,times,duet,pitch=1,near='') {
    if(!on)return;
    clear();
    const start=context.currentTime+.012;
    [...code].forEach((b,i)=>{
      const at=start+times[i]/1000;
      if(near[i])note(near[i],at,transport,1,true,.83);
      note(b,at+(near ? .084 : 0),transport,pitch,true);
      if(duet)note(b,at+.054,transport,.5,true);
    });
  }
  function key(bit,answer){
    if(!on)return;
    const time=context.currentTime+.005;
    note(bit,time,transport);
    if(answer==='0'||answer==='1')note(answer,time+.135,transport,.63,true,.6);
  }
  function update(s,r,panel) {
    if(!on||document.hidden)return;
    const now=context.currentTime;
    monitor.gain.setTargetAtTime(panel?0:1,now,.04);
    hiss.gain.setTargetAtTime((r.empty||!s.gain?0:.063+.096*s.gain/100)*(s.filter==='wide'?1:.45)*(1-r.strength*.85),now,.035);
    toneFilter.frequency.setTargetAtTime(430+s.freq*.78,now,.035);
    if(!panel && s.gain>0 && r.strength>.33) {
      const code=r.p.code||Station.codes(s,r.p.id);
      const step=Math.floor(now/.42);
      if(step!==lastBeat){
        const bit=code[step%(code.length+1)];
        lastBeat=step;
        if(bit)note(bit,now+.01,monitor,1+r.delta*.003);
        if(s.far?.active&&r.p.id==='far-live'&&r.locked){
          const second=FarBank.code(s)[step%6];
          if(second)note(second,now+.104,monitor,.63,true,.46);
        }
      }
    }
  }
  function hidden(value) {
    if(!context || !on)return;
    if(value){wasHidden=true;clear();context.suspend().catch(()=>{});}
    else if(wasHidden){wasHidden=false;context.resume().catch(()=>{});}
  }
  return {toggle,volume,key,tape,update,clear,hidden,get enabled(){return on;}};
})();
