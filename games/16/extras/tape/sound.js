'use strict';

const TapeSound = (() => {
  const RATE = 22050;
  const STEPS = 64;
  const TAU = Math.PI * 2;
  const labels = [
    ['D₂','E₂','F₂','G₂','A₂','B♭₁','C₂','D₃'],
    ['Dm9','Em7♭5','Fmaj7','Gm9','Am7','B♭maj7','Cadd9','A7'],
    ['Kick','Snare','Hat','Open','Clap','Rim','Tom','Shaker'],
    ['D₅','E₅','F₅','G₅','A₅','B♭₅','C₆','D₆']
  ];
  const names = ['Bass','Chords','Drums','Chimes'];
  const notes = [
    [38,40,41,43,45,34,36,50],
    [[50,53,57,60,64],[52,55,58,62],[53,57,60,64,69],[43,53,57,58,62],
     [45,52,55,60,64],[46,53,57,62,65],[48,55,60,62,64],[45,52,55,61,64]],
    [],
    [74,76,77,79,81,82,84,86]
  ];
  const mod = x => ((x % STEPS) + STEPS) % STEPS;
  const hz = midi => 440 * 2 ** ((midi-69)/12);
  const sine = phase => Math.sin(phase*TAU);
  const samples = new Map();

  // A small dry sample library is synthesized in memory. Peak data for the
  // ribbon comes from the same PCM. No AudioContext is needed to draw it.
  function sample(track, pad) {
    const key = track*8 + pad;
    if (samples.has(key)) return samples.get(key);
    const duration = [.87, 2.96, [.61,.36,.15,.57,.38,.16,.51,.22][pad], 2.09][track];
    const length = Math.round(duration*RATE);
    const data = new Float32Array(length);
    let seed = 11321 + pad;
    const random = () => (seed = Math.imul(16807,seed) >>> 0) / 2147483648 - 1;
    const pi = Math.PI;
    if (track === 0) {
      const f = hz(notes[0][pad]);
      for (let i=0; i<length; i++) {
        const t = i/RATE, p = f*t + .035*(1-Math.exp(-60*t));
        const body = sine(p) + .27*sine(p*2)*Math.exp(-2.2*t) + .16*sine(p*3)*Math.exp(-6*t);
        data[i] = Math.tanh(body*1.35) * .31 * (1-Math.exp(-160*t)) * Math.exp(-3.15*t);
      }
    } else if (track === 1) {
      const chord = notes[1][pad];
      for (let k=0; k<chord.length; k++) {
        const f = hz(chord[k]) * (1 + (k%2?1:-1)*.00072);
        const start = Math.round((k*.004 + random()*.001 + .002)*RATE);
        for (let i=start; i<length; i++) {
          const t = (i-start)/RATE, p = f*t;
          const transient = Math.exp(-6*t);
          const tine = sine(p + .051*transient*sine(2*p)) + .15*sine(2.003*p)*Math.exp(-1.6*t);
          const chorus = .26*sine(p*1.0028 + .03);
          const amp = (1-Math.exp(-54*t)) * Math.exp(-1.08*t);
          data[i] += (tine+chorus) * amp * (.067-k*.004);
        }
      }
    } else if (track === 2) {
      let lp = 0, prev = 0, body = 0;
      for (let i=0; i<length; i++) {
        const t = i/RATE;
        const noise = random();
        lp += .68*(noise-lp);
        body += .21*(lp-body);
        const hi = noise-prev;
        prev = noise;
        const band = lp-body;
        switch (pad) {
          case 0:
            data[i] = .46 * Math.tanh(1.43*sine(49*t+2.42*(1-Math.exp(-42*t)))) * Math.exp(-8*t) +
              .06*noise*Math.exp(-245*t);
            break;
          case 1:
            data[i] = (band*.34 + hi*.038)*Math.exp(-14*t) +
              .17*sine(177*t+.34*(1-Math.exp(-77*t)))*Math.exp(-19*t);
            break;
          case 2:
          case 3:
            data[i] = (.066*hi + .036*band + .017*sine(t*6135)*sine(t*1634)) *
              Math.exp(-(pad===2?39:9)*t);
            break;
          case 4: {
            const bursts = Math.exp(-280*(t%.012))*(t<.039?1:0);
            data[i] = .34*band*(bursts+.75*Math.exp(-11*t));
            break;
          }
          case 5:
            data[i] = (.135*sine(485*t)+.06*sine(1287*t)+.1*noise)*Math.exp(-37*t);
            break;
          case 6:
            data[i] = (.22*sine(111*t+1.25*(1-Math.exp(-42*t)))+.08*sine(227*t)) * Math.exp(-9*t);
            break;
          case 7:
            data[i] = .057*hi*Math.min(1,36*t)*Math.exp(-22*t);
            break;
        }
      }
    } else {
      const f = hz(notes[3][pad]);
      for (let i=0; i<length; i++) {
        const t=i/RATE, p=t*f;
        const bell = sine(p) + .33*sine(2.007*p)*Math.exp(-2*t) + .14*sine(3.96*p)*Math.exp(-6*t);
        data[i] = .104*bell*(1-Math.exp(-190*t))*Math.exp(-2.38*t);
      }
    }

    // Leave both ends at zero, including percussive samples played in reverse.
    const fade = Math.floor(RATE * (track===2 ? .012 : .075));
    for (let i=0; i<fade; i++) data[length-1-i] *= .5-.5*Math.cos(pi*i/fade);
    for (let i=0; i<20; i++) data[i] *= i/20;
    const peaks = new Float32Array(Math.ceil(length/128));
    for (let i=0; i<length; i++) peaks[i>>7] = Math.max(peaks[i>>7], Math.abs(data[i]));
    const out = {data, peaks, duration: length/RATE, buffers: []};
    samples.set(key, out);
    return out;
  }

  function makeTape(index) {
    const base = [84,76,92,84][index];
    const tracks = [[],[],[],[]];
    const tape = {base, bpm: base, tracks, muted: [false,false,false,false], history: []};
    if (index===3) return tape;
    function put(track, step, pad, level=1) {
      const swing = step%2 ? .083 : 0;
      tracks[track].push({step: step+swing, pad, level, dir: 1});
    }
    const harmony = [[0,5,2,6],[3,0,5,4],[5,6,0,4]][index];
    const lines = [
      [[0,0],[6,0],[10,4],[14,6],[16,5],[22,5],[26,2],[29,6],[32,2],[38,2],[42,4],[46,2],[48,6],[54,6],[58,3],[62,1]],
      [[0,3],[8,3],[13,4],[16,0],[23,4],[26,0],[32,5],[38,2],[46,0],[48,4],[54,1],[58,4]],
      [[0,5],[3,5],[6,2],[10,5],[14,2],[16,6],[19,6],[22,3],[26,6],[30,4],[32,0],[35,0],[38,4],[42,0],[46,7],[48,4],[51,4],[54,1],[58,4],[61,6]]
    ][index];
    const motif = [
      [[3,4],[6,2],[11,1],[14,0],[22,2],[26,4],[30,5],[35,4],[38,2],[43,1],[50,3],[54,1],[57,0],[62,1]],
      [[2,5],[7,4],[10,3],[15,2],[19,0],[31,2],[36,4],[40,5],[47,4],[51,1],[56,0],[60,1]],
      [[0,2],[3,4],[6,5],[12,4],[16,3],[22,1],[25,3],[31,6],[35,4],[38,2],[44,1],[47,0],[51,1],[54,4],[60,1],[62,0]]
    ][index];
    lines.forEach(([s,p]) => put(0,s,p,s%16===0?.97:s%2?.62:.77));
    motif.forEach(([s,p],i) => put(3,s,p,[.71,.86,.54,.67][i%4]));
    harmony.forEach((pad, bar) => {
      const beat = bar*16;
      put(1,beat,pad,.96);
      if (index!==1 || bar%2) put(1,beat+(index===2?7:10),pad,index===2?.62:.53);
      if (index===2) put(1,beat+12,pad,.42);
      const kicks = index===1 ? [0,10] : index===2 ? [0,3,8,10] : bar%2 ? [0,7,10] : [0,6,10];
      kicks.forEach(k => put(2,beat+k,0,k?.67:.86));
      for (const off of [4,12]) {
        put(2,beat+off,index===1?5:1,.67);
        if (index!==1) put(2,beat+off,4,off===12?.32:.23);
      }
      for (let off=0; off<16; off+=2) {
        if (index===1 && off%4===0) continue;
        put(2,beat+off,off===14&&bar%2?3:2,off%4===0?.28:.56);
      }
      if (index!==1) {
        put(2,beat+3,7,.55); put(2,beat+11,7,.49);
        if (bar===3) { put(2,beat+13,5,.56); put(2,beat+15,6,.45); }
      }
    });
    return tape;
  }

  class Engine {
    constructor(tape) {
      this.tape = tape;
      this.playing = false;
      this.direction = 1;
      this.anchor = 0;
      this.level = .65;
      this.flutter = .22;
      this.active = new Set();
    }
    get speed() { return this.tape.bpm/15; }
    get rate() { return this.tape.bpm/this.tape.base; }
    get position() {
      if (!this.playing) return this.anchor;
      const seconds = Math.max(0, this.ctx.currentTime-this.started);
      return mod(this.anchor + seconds*this.speed*this.direction);
    }
    // Called only by the play, overdub and instrument gestures.
    unlock() {
      clearTimeout(this.idleTimer);
      if (!this.ctx) {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) throw new Error('Web Audio is unavailable');
        this.ctx = new Context({latencyHint:'interactive'});
        this.connect();
      }
      if (this.ctx.state!=='running') {
        this.ctx.resume().catch(() => this.onError?.());
      }
    }
    restAfterTails() {
      clearTimeout(this.idleTimer);
      this.idleTimer=setTimeout(() => {
        if (!this.playing && this.ctx.state==='running') this.ctx.suspend().catch(() => {});
      },5200);
    }
    connect() {
      const ctx = this.ctx;
      const gain = level => { const n=ctx.createGain(); n.gain.value=level; return n; };
      const lowpass = f => {
        const n=ctx.createBiquadFilter(); n.type='lowpass'; n.frequency.value=f; n.Q.value=-.8; return n;
      };
      const bus = gain(.93);
      const echo = ctx.createDelay(1);
      echo.delayTime.value = 45/this.tape.bpm;
      this.echo = echo;
      const feedback = gain(.24);
      const echoTone = lowpass(3100);
      echo.connect(echoTone);
      echoTone.connect(feedback).connect(echo);
      echoTone.connect(bus);
      this.channels = names.map((_,track) => {
        const panner = ctx.createStereoPanner();
        panner.pan.value = [0,-.12,.025,.17][track];
        panner.connect(bus);
        panner.connect(gain([0,.12,.028,.24][track])).connect(echo);
        const loop = gain(this.tape.muted[track]?0:1);
        loop.connect(panner);
        return {loop, live:panner};
      });

      // The dry mix passes through a moving tape head. Two modulation rates
      // vary delay by fractions of a millisecond, creating actual pitch drift.
      const head = ctx.createDelay(.04);
      head.delayTime.value = .009;
      this.wow = [ [.68,.0038], [5.87,.00049] ].map(([frequency,depth]) => {
        const lfo = ctx.createOscillator(), amount = gain(depth*this.flutter);
        lfo.frequency.value = frequency;
        lfo.connect(amount).connect(head.delayTime);
        lfo.start();
        return {amount,depth};
      });
      const saturation = ctx.createWaveShaper();
      saturation.curve = Float32Array.from({length:1025}, (_,i) => .87*Math.tanh((i/512-1)*1.42));
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value=-14; compressor.knee.value=9; compressor.ratio.value=4.2;
      compressor.attack.value=.005; compressor.release.value=.19;
      this.gate = gain(1);
      this.output = gain(this.level);
      bus.connect(head).connect(lowpass(8100)).connect(saturation).connect(compressor)
        .connect(this.gate).connect(this.output).connect(ctx.destination);
    }
    setVolume(value) {
      this.level = value;
      if (this.ctx) this.output.gain.setTargetAtTime(value,this.ctx.currentTime,.009);
    }
    setFlutter(value) {
      this.flutter=value;
      if (this.ctx) for (const {amount,depth} of this.wow) {
        amount.gain.setTargetAtTime(depth*value,this.ctx.currentTime,.022);
      }
    }
    setMute(index, mute) {
      this.tape.muted[index] = mute;
      if (this.ctx) this.channels[index].loop.gain.setTargetAtTime(mute?0:1,this.ctx.currentTime,.008);
    }
    load(tape) {
      const resume = this.playing;
      this.pause();
      this.anchor=0;
      this.direction=1;
      this.tape=tape;
      tape.muted.forEach((mute,i) => this.setMute(i,mute));
      if (this.ctx) this.echo.delayTime.setTargetAtTime(45/tape.bpm,this.ctx.currentTime,.05);
      if (resume) this.play();
    }
    play() {
      if (this.playing || document.hidden) return;
      this.unlock();
      this.gate.gain.setTargetAtTime(1,this.ctx.currentTime,.008);
      this.playing=true;
      this.sync(this.anchor);
      this.timer=setInterval(() => this.schedule(), 36);
    }
    pause() {
      this.anchor=this.position;
      this.playing=false;
      clearInterval(this.timer);
      if (this.ctx) {
        this.gate.gain.setTargetAtTime(0,this.ctx.currentTime,.005);
        this.stopVoices();
        this.restAfterTails();
      }
    }
    hide() {
      this.pause();
      if (this.ctx && this.ctx.state==='running') this.ctx.suspend().catch(() => {});
    }
    setTempo(bpm) {
      if (bpm===this.tape.bpm) return;
      const at=this.position;
      this.tape.bpm=bpm;
      if (this.ctx) this.echo.delayTime.setTargetAtTime(45/bpm,this.ctx.currentTime,.09);
      this.sync(at);
    }
    reverse() {
      const at=this.position;
      this.direction *= -1;
      this.sync(at);
    }
    seek(step) { this.sync(mod(step)); }
    sync(at) {
      this.anchor=at;
      if (!this.playing) return;
      this.stopVoices();
      this.started=this.ctx.currentTime+.012;
      this.next=this.started;
      this.schedule(true);
    }
    voice(track, pad, level, reverse, when, offset, live=false, event=null) {
      const ctx=this.ctx, clip=sample(track,pad);
      if (offset>=clip.duration) return;
      const index=reverse?1:0;
      if (!clip.buffers[index]) {
        const buffer=ctx.createBuffer(1,clip.data.length,RATE);
        buffer.copyToChannel(reverse?clip.data.slice().reverse():clip.data,0);
        clip.buffers[index]=buffer;
      }
      const source=ctx.createBufferSource(), gain=ctx.createGain();
      source.buffer=clip.buffers[index];
      source.playbackRate.value=this.rate;
      gain.gain.value=level;
      if (offset>.0005) {
        gain.gain.setValueAtTime(0,when);
        gain.gain.linearRampToValueAtTime(level,when+.012);
      }
      const entry={source,gain,track,event,live,when};
      source.connect(gain).connect(this.channels[track][live?'live':'loop']);
      source.onended=() => {
        this.active.delete(entry);
        gain.disconnect();
        source.disconnect();
      };
      this.active.add(entry);
      source.start(when,offset);
    }
    stopVoices(track) {
      const now=this.ctx.currentTime;
      for (const v of this.active) {
        if (track!==undefined && v.track!==track) continue;
        this.active.delete(v);
        v.gain.gain.cancelScheduledValues(now);
        v.gain.gain.setTargetAtTime(0,now,.003);
        v.source.stop(v.when>now ? now : now+.018);
      }
    }
    live(track,pad) {
      if (document.hidden) return;
      this.unlock();
      this.gate.gain.setTargetAtTime(1,this.ctx.currentTime,.004);
      // Avoid runaway voices on long multi-touch runs.
      const tails=[...this.active].filter(v=>v.live);
      if (tails.length>=18) {
        const first=tails[0], now=this.ctx.currentTime;
        first.gain.gain.setTargetAtTime(0,now,.004);
        first.source.stop(now+.023);
        this.active.delete(first);
      }
      this.voice(track,pad,.9,false,this.ctx.currentTime,0,true);
      if (!this.playing) this.restAfterTails();
    }
    schedule(hydrate=false) {
      const now=this.ctx.currentTime;
      if (now>this.next+.04) { this.next=now; hydrate=true; }
      const until=now+.155, loopSeconds=STEPS/this.speed;
      for (let track=0; track<4; track++) {
        for (const event of this.tape.tracks[track]) {
          const clip=sample(track,event.pad);
          // When the tape changes direction, the tail crosses the head first.
          const backward=event.dir!==this.direction;
          const start=event.step + (backward?event.dir*clip.duration*this.tape.base/15:0);
          const first=this.started + mod((start-this.anchor)*this.direction)/this.speed;
          const cycle=Math.ceil((this.next-first)/loopSeconds-1e-8);
          const when=first+cycle*loopSeconds;
          if (hydrate) {
            const offset=(this.next-when+loopSeconds)*this.rate;
            if (offset>=0 && offset<clip.duration && this.next>=(event.skipUntil||0)) {
              this.voice(track,event.pad,event.level,backward,this.next,offset,false,event);
            }
          }
          if (when<until && when>=(event.skipUntil||0)) {
            this.voice(track,event.pad,event.level,backward,when,Math.max(0,now-when)*this.rate,false,event);
          }
        }
      }
      this.next=until;
    }
  }

  return {Engine,makeTape,sample,mod,names,labels,STEPS};
})();
