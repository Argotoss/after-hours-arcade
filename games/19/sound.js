/* The door is a second listening point. Its answer moves as the player turns. */
(() => {
  'use strict';
  const Context=window.AudioContext || window.webkitAudioContext;
  const {sin,exp,PI}=Math, tau=2*PI;
  // Early reflections, long return, register of the three-note call.
  const rooms={
    A:[.30,.14,1],   B:[.14,.06,1.5], C:[.22,.87,.5],
    D:[.06,.32,1],   E:[.43,.08,1],   F:[.56,.01,2],
    H:[.25,.18,1],   I:[.18,.25,1]
  };
  const call=[1,1.5,1.125];

  // Render the little instruments once. A footfall and its reply use the
  // same impression of the sole, played back at slightly different speeds.
  function instruments(c) {
    const rate=Math.min(c.sampleRate,24000);
    function sample(seconds,fn) {
      const b=c.createBuffer(1,Math.ceil(seconds*rate),rate), data=b.getChannelData(0);
      let grit=0,low=0;
      for(let i=0;i<data.length;i++) {
        const n=Math.random()*2-1;
        grit+=.24*(n-grit);
        low+=.026*(grit-low);
        data[i]=fn(i/rate,n,grit-low,low);
      }
      return b;
    }
    function strike(t,hz) {
      if(t<=0) return 0;
      const phase=tau*hz*t;
      return (1-exp(-670*t))*exp(-27*t)*(sin(phase+2*(1-exp(-90*t)))+.28*sin(2.71*phase));
    }
    return {
      sole:sample(.26,(t,n,grit)=>{
        const brush=.66*exp(-49*t)+.21*exp(-480*(t-.073)**2);
        return .60*strike(t,104)+.24*strike(t-.053,155)+(1-exp(-900*t))*brush*(grit+.12*n);
      }),
      slab:sample(1.58,(t,n,grit,low)=>{
        const travel=Math.sqrt(Math.max(0,sin(PI*t/1.26)));
        const drag=.81+.12*sin(41*t+2*sin(17*t))+.07*sin(73*t);
        return travel*drag*(2.5*low+.42*grit+.033*n)+.23*strike(t,79)+.57*strike(t-1.26,68);
      }),
      air:sample(1,(t,n,grit,low)=>{
        const swell=sin(PI*Math.sqrt(t))**2;
        return swell*(low+.14*grit+.10*sin(tau*146.83*t+exp(-7*t))+.05*sin(tau*440*t));
      }),
      glass:sample(4,t=>{
        const p=tau*293.665*t;
        const rim=.21*sin(2.006*p)+.09*sin(3.012*p)+.036*sin(5.43*p);
        return (1-exp(-11*t))*exp(-1.72*t)*(.62*sin(p)+.34*sin(1.0024*p)+exp(-2*t)*rim);
      })
    };
  }

  // Independent, progressively darker reflections in each ear. Mixing two
  // sends lets the previous space finish ringing after a crossing.
  function reverb(c,input,output,lead,seconds) {
    const skip=Math.round(c.sampleRate*lead), length=Math.round(c.sampleRate*seconds);
    const ir=c.createBuffer(2,skip+length,c.sampleRate), decay=.001**(1/length);
    for(let side=0;side<2;side++) {
      const data=ir.getChannelData(side);
      let low=0,amp=Math.sqrt(42/length);
      for(let i=0;i<length;i++) {
        low+=(.45-.33*i/length)*(Math.random()*2-1-low);
        data[skip+i]=low*amp;
        amp*=decay;
      }
      data[skip+Math.round(skip*side*.31)]+=.27;
      data[skip+Math.round(skip*(1.9-side*.38))]-=.17;
    }
    const send=c.createGain(), space=c.createConvolver();
    // Let even a hard-panned doorway excite both sides of the room.
    send.channelCount=1;
    send.channelCountMode='explicit';
    send.gain.value=0;
    space.normalize=false;
    space.buffer=ir;
    input.connect(send).connect(space).connect(output);
    return send.gain;
  }

  IP.Sound=class Sound {
    constructor() {
      this.available=typeof Context==='function';
      this.enabled=this.paused=false;
      this.voices=new Set();
      this.pan=this.proximity=this.now=0;
      this.foot=1;
    }
    _build() {
      const c=this.ctx=new Context();
      this.bank=instruments(c);
      this.mix=c.createGain();
      this.master=c.createGain();
      this.master.gain.value=0;
      this.mix.connect(this.master).connect(c.destination);
      this.near=reverb(c,this.mix,this.master,.009,.43);
      this.far=reverb(c,this.mix,this.master,.061,4.2);
      this.feet=c.createStereoPanner();
      this.feet.connect(this.mix);
      this.door=c.createBiquadFilter();
      this.door.frequency.value=1050;
      this.door.Q.value=0;
      this.bearing=c.createStereoPanner();
      this.distance=c.createGain();
      this.distance.gain.value=.42;
      this.door.connect(this.bearing).connect(this.distance).connect(this.mix);
      // The Web Audio listener faces -Z. Slide the stone across its back.
      this.behind=c.createPanner();
      this.behind.panningModel='HRTF';
      this.behind.rolloffFactor=0;
      this.slideTo=.95;
      this.behind.positionX.value=-this.slideTo;
      this.behind.positionZ.value=1.35;
      this.behind.connect(this.mix);
    }
    async _sync() {
      try {
        if(!this.ctx) this._build();
        const c=this.ctx, gain=this.master.gain, t=c.currentTime;
        gain.cancelScheduledValues(t);
        gain.setValueAtTime(0,t);
        if(this.enabled && !this.paused) {
          gain.setTargetAtTime(.78,t,.025);
          await c.resume();
        } else {
          await c.suspend();
        }
      } catch {
        this.enabled=this.available=false;
        if(this.ctx && this.ctx.close) this.ctx.close().catch(()=>{});
      }
      return this.enabled;
    }
    async toggle() {
      if(!this.available) return false;
      this.enabled=!this.enabled;
      this.next=null;
      this.note=0;
      if(!this.enabled) for(const voice of this.voices) voice.stop();
      return this._sync();
    }
    suspend(paused) {
      if(this.paused===paused) return;
      this.paused=paused;
      if(this.enabled) return this._sync();
    }
    get _active() {
      return this.enabled && !this.paused && this.ctx.state==='running';
    }
    _play(buffer,out,level,rate=1,delay=0) {
      if(this.voices.size>=12) return;
      const src=this.ctx.createBufferSource(), gain=this.ctx.createGain();
      src.buffer=buffer;
      src.playbackRate.value=rate;
      gain.gain.value=level;
      src.connect(gain).connect(out);
      this.voices.add(src);
      src.onended=()=>{
        this.voices.delete(src);
        src.disconnect();
        gain.disconnect();
      };
      src.start(this.ctx.currentTime+delay);
    }
    step() {
      if(!this._active) return;
      const speed=.955+Math.random()*.09;
      this.foot*=-1;
      this.feet.pan.setTargetAtTime(.105*this.foot,this.ctx.currentTime,.006);
      this._play(this.bank.sole,this.feet,.205,speed);
      this._play(this.bank.sole,this.door,.095,speed*.91,.26-.125*this.proximity);
    }
    cross() {
      if(!this._active) return;
      this._play(this.bank.air,this.mix,.16);
      this.note=0;
      this.next=this.now+2.7;
    }
    fold() {
      if(!this._active) return;
      const x=this.behind.positionX, t=this.ctx.currentTime, from=x.value;
      x.cancelScheduledValues(t);
      x.setValueAtTime(from,t);
      x.linearRampToValueAtTime(this.slideTo,t+1.26);
      this.slideTo*=-1;
      this._play(this.bank.slab,this.behind,.19);
    }
    crank(coupled,noon) {
      if(!this._active)return;
      // One detent at the hand, a second from across the room only when
      // the west shaft is engaged. There is no ambient call in the silver.
      this._play(this.bank.sole,this.mix,.091,1.86);
      if(coupled)this._play(this.bank.sole,this.door,.095,1.57,.097);
      if(noon)this._play(this.bank.glass,this.door,.063,.75,.32);
    }
    end() {
      if(!this._active) return;
      this.note=0;
      this.next=this.now+24;
      for(const [delay,rate,level] of [[0,.5,.085],[.35,.75,.054],[.91,1.125,.05],[1.68,1,.075]])
        this._play(this.bank.glass,this.mix,level,rate,delay);
    }
    update(room,pan,proximity,nowSeconds) {
      if(!this._active) return;
      const t=this.ctx.currentTime;
      this.now=nowSeconds;
      if(room!==this.room) {
        this.room=room;
        const [near,far,register]=rooms[room] || rooms.A;
        this.near.setTargetAtTime(near,t,.07);
        this.far.setTargetAtTime(far,t,.07);
        this.register=register;
      }
      if(Math.abs(pan-this.pan)>.008) {
        this.pan=pan;
        this.bearing.pan.setTargetAtTime(pan*.90,t,.038);
      }
      if(Math.abs(proximity-this.proximity)>.005) {
        this.proximity=proximity;
        this.distance.gain.setTargetAtTime(.42+.60*proximity,t,.07);
        this.door.frequency.setTargetAtTime(1050+4250*proximity**2,t,.08);
      }
      // One note at a time, driven by the game clock. Never catch up a
      // queue of missed notes when play resumes.
      if(room==='H'||room==='I')return;
      if(this.next===null) this.next=this.now+1.2;
      if(this.now<this.next) return;
      this._play(this.bank.glass,this.door,this.note===0 ? .077 : .062,call[this.note]*this.register);
      this.note=(this.note+1)%call.length;
      this.next=this.now+(this.note===0 ? 10+Math.random()*5 : this.note===1 ? 1.08 : 1.62);
    }
  };
})();
