/* Each glass voice is a handful of independently decaying resonances.
   A single, reusable AudioContext is opened by a playing gesture. */
const PondSound = (() => {
  'use strict';
  const harmonies = [
    {name:'D minor',  root:62, scale:[0,3,5,7,10,12,15,19], bass:[0,-2,3,5]},
    {name:'A minor',  root:57, scale:[0,3,5,7,10,12,15,17], bass:[0,3,5,7]},
    {name:'F major',  root:65, scale:[0,2,4,7,9,12,14,16],  bass:[0,-3,-5,-7]},
    {name:'E Dorian', root:64, scale:[0,2,3,7,9,10,12,15],  bass:[0,5,-2,0]},
    {name:'G minor',  root:67, scale:[0,3,5,7,10,12,15,17], bass:[0,-4,-2,-5]},
    {name:'C major',  root:60, scale:[0,2,4,7,9,12,16,19],  bass:[0,5,4,-3]}
  ];
  const pitch = midi => 440 * 2**((midi-69)/12);
  const names = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
  function noteName(midi) { return names[midi%12]+(Math.floor(midi/12)-1); }
  class Engine {
    constructor(unavailable) {
      this.unavailable = unavailable;
      this.ctx = null;
      this.out = null;
      this.echo = null;
      this.voices = new Set();
      this.level = .6;
      this.bass = .45;
      this.muted = false;
    }
    get active() { return this.ctx && this.out && !this.muted && this.level>0 && !document.hidden; }
    unlock() {
      if(document.hidden || this.muted || !this.level) return;
      try {
        if(!this.ctx || this.ctx.state==='closed') {
          const Audio = window.AudioContext || window.webkitAudioContext;
          const ctx = this.ctx = new Audio();
          const limiter = ctx.createDynamicsCompressor();
          limiter.threshold.value = -17;
          limiter.knee.value = 11;
          limiter.ratio.value = 5;
          limiter.attack.value = .003;
          limiter.release.value = .28;
          this.out = ctx.createGain();
          this.out.gain.value = this.level*.72;
          this.low = ctx.createGain();
          this.low.gain.value = this.bass;
          this.low.connect(limiter);
          this.glass = ctx.createGain();
          this.glass.connect(limiter);
          limiter.connect(this.out).connect(ctx.destination);
        }
        if(this.ctx.state !== 'running') this.ctx.resume().catch(this.unavailable);
      } catch {
        this.unavailable();
      }
    }
    volume(value,muted) {
      this.level = value; this.muted = muted;
      if(this.out) this.out.gain.setTargetAtTime(muted?0:value*.72,this.ctx.currentTime,.015);
    }
    bassLevel(value) {
      this.bass = value;
      if(this.low) this.low.gain.setTargetAtTime(value,this.ctx.currentTime,.03);
    }
    createEcho() {
      const ctx = this.ctx;
      const delay = ctx.createDelay(.8), shade = ctx.createBiquadFilter(), feedback = ctx.createGain();
      delay.delayTime.value = .365; feedback.gain.value = .235;
      shade.type = 'lowpass'; shade.frequency.value = 2600; shade.Q.value = .15;
      delay.connect(shade).connect(feedback);
      feedback.connect(delay); feedback.connect(this.glass);
      this.echo = {delay,shade,feedback};
    }
    voice(midi,partials,weight,pan,isBass) {
      if(!this.active) return;
      if(this.voices.size >= 12) {
        const oldestGlass = Array.from(this.voices).find(v=>!v.isBass);
        (oldestGlass || this.voices.values().next().value).release(false);
      }
      const ctx = this.ctx, start = ctx.currentTime+.004, hz = pitch(midi);
      const gain = ctx.createGain(), nodes = [];
      const field = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      if(field.pan) field.pan.value = pan;
      gain.connect(field).connect(isBass?this.low:this.glass);
      if(!isBass) {
        if(!this.echo) this.createEcho();
        field.connect(this.echo.delay);
      }
      const voice = {
        isBass,
        release: immediate => {
          this.voices.delete(voice);
          const now = ctx.currentTime;
          gain.gain.setTargetAtTime(0,now,immediate ? .001 : .012);
          nodes.forEach(o=>o.stop(now+(immediate ? .006 : .068)));
          if(immediate) field.disconnect();
        }
      };
      this.voices.add(voice);
      for(const [ratio,amp,attack,decay] of partials) {
        const osc = ctx.createOscillator(), envelope = ctx.createGain();
        osc.frequency.value = hz*ratio;
        envelope.gain.setValueAtTime(0,start);
        envelope.gain.linearRampToValueAtTime(amp*weight,start+attack);
        envelope.gain.exponentialRampToValueAtTime(.00002,start+decay);
        osc.connect(envelope).connect(gain);
        osc.start(start); osc.stop(start+decay+.02);
        nodes.push(osc);
      }
      // The first partial is always the last to leave.
      nodes[0].onended = () => {
        this.voices.delete(voice);
        field.disconnect();
      };
    }
    glassNote(midi,strength,x) {
      const length = Math.min(3.55,3.05-(midi-62)*.035);
      this.voice(midi,[
        [1, .108, .011, length],
        [2.002, .025, .007, length*.58],
        [3.009, .013, .005, .64],
        [4.16, .0055, .003, .21]
      ],strength,(x-.5)*1.24,false);
    }
    bassNote(midi,strength,period) {
      if(this.bass<=0) return;
      const len = Math.min(5.1,period*5.4);
      this.voice(midi,[
        [1, .205, .115, len],
        [2.001, .101, .093, len*.83],
        [3, .035, .12, len*.75],
        [4.006, .013, .055, len*.47]
      ],strength,0,true);
    }
    silence(immediate = false) {
      this.voices.forEach(v=>v.release(immediate));
      if(this.echo) {
        const old = this.echo;
        this.echo = null;
        old.feedback.gain.setTargetAtTime(0,this.ctx.currentTime,.008);
        const discard = () => { old.feedback.disconnect(); old.shade.disconnect(); old.delay.disconnect(); };
        if(immediate) discard();
        else window.setTimeout(discard,55);
      }
    }
    suspend() {
      this.silence(true);
      if(this.ctx && this.ctx.state!=='closed') this.ctx.suspend().catch(()=>{});
    }
  }
  return {Engine,harmonies,noteName};
})();
