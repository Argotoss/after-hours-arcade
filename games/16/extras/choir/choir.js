/* A small polyphonic synthesizer. No audio context exists until a gesture. */
const CloudAudio = (() => {
  'use strict';
  // Each voicing lists the bass note separately from the five sustained parts.
  const songs = [
    {
      bpm:72, weather:0, birds:36, bass:55, space:48, tone:1180,
      pattern:[1,0,.3,.8,.54,0,.76,.35], bassLine:[1,0,0,.56,.81,0,.36,0],
      chords:[
        ['Dm9',38,53,57,60,64,69], ['B♭maj7',34,53,57,62,65,70],
        ['Fmaj9',41,53,57,60,64,67], ['Cadd9',36,52,55,60,62,67],
        ['Gm9',31,53,58,62,65,69], ['Am7',33,52,57,60,64,67],
        ['B♭maj9',34,53,57,60,62,65], ['C6/9',36,52,57,60,62,67],
      ],
    },
    {
      bpm:64, weather:2, birds:28, bass:61, space:72, tone:840,
      pattern:[1,.34,0,0,.64,.86,0,.3], bassLine:[1,0,0,0,.84,0,0,.31],
      chords:[
        ['Cm9',36,51,55,58,62,67], ['A♭maj7',32,51,55,60,63,68],
        ['E♭maj9',39,50,55,58,63,65], ['B♭6',34,50,55,58,62,65],
        ['Fm9',29,51,56,60,63,67], ['Cm7',36,51,55,58,60,67],
        ['A♭maj7',32,51,55,60,63,68], ['Gm7',31,50,53,58,62,67],
      ],
    },
    {
      bpm:86, weather:1, birds:42, bass:49, space:39, tone:1540,
      pattern:[1,.37,.67,0,.94,.46,.74,.34], bassLine:[1,0,0,.67,.91,0,.62,0],
      chords:[
        ['Gmaj9',31,54,57,59,62,67], ['Dadd9',38,54,57,62,64,69],
        ['Em9',40,55,59,62,66,71], ['Cmaj7',36,55,59,60,64,67],
        ['Am9',33,55,59,60,64,69], ['Bm7',35,54,57,59,62,66],
        ['Cmaj9',36,52,55,59,62,67], ['D6/9',38,54,57,59,62,64],
      ],
    },
    {
      bpm:68, weather:1, birds:48, bass:58, space:82, tone:980,
      pattern:[1,0,.42,.78,0,.65,.38,.35], bassLine:[1,0,.49,0,0,.84,0,.48],
      chords:[
        ['F♯m9',30,52,56,57,61,66], ['Dmaj9',38,52,54,57,61,66],
        ['Amaj7',33,52,56,57,61,64], ['E6/9',40,54,56,59,61,64],
        ['Bm9',35,54,57,61,62,66], ['F♯m7',30,52,54,57,61,66],
        ['Dmaj7',38,50,54,57,61,66], ['Eadd9',40,52,56,59,64,66],
      ],
    }
  ];
  const hz = key => 440 * 2 ** ((key-69)/12);
  const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
  const move = (param,value,time,speed=.08) => {
    param.cancelScheduledValues(time);
    param.setTargetAtTime(value,time,speed);
  };

  class Instrument {
    constructor(shape, spark, chordChanged, onError) {
      this.shape = shape;
      this.spark = spark;
      this.chordChanged = chordChanged;
      this.onError = onError;
      this.song = songs[0];
      this.chord = this.song.chords[0];
      this.volume = .65;
      this.muted = false;
      this.playing = false;
      this.step = 0;
      this.variant = 0;
      this.lastBell = -1;
      this.next = 0;
      this.transients = new Map();
    }
    gain(value, destination) {
      const n = this.ctx.createGain();
      n.gain.value=value;
      if(destination) n.connect(destination);
      return n;
    }
    filter(type, cutoff, q, destination) {
      const f=this.ctx.createBiquadFilter();
      f.type=type;
      f.frequency.value=cutoff;
      f.Q.value=q;
      f.connect(destination);
      return f;
    }
    pan(amount,destination) {
      const p=this.ctx.createStereoPanner();
      p.pan.value=amount;
      p.connect(destination);
      return p;
    }
    oscillator(wave, pitch, destination) {
      const src=this.ctx.createOscillator();
      if(typeof wave==='string') src.type=wave;
      else src.setPeriodicWave(wave);
      src.frequency.value=pitch;
      src.connect(destination);
      return src;
    }
    wave(values) {
      return this.ctx.createPeriodicWave(new Float32Array(values.length),new Float32Array(values));
    }
    build() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      const a = this.ctx = new Audio({latencyHint:'interactive'});
      this.master = this.gain(0,a.destination);
      const limiter = a.createDynamicsCompressor();
      limiter.threshold.value=-13;
      limiter.knee.value=9;
      limiter.ratio.value=5;
      limiter.attack.value=.004;
      limiter.release.value=.28;
      limiter.connect(this.master);
      this.bus=this.gain(.84,limiter);
      this.music=this.gain(.92,this.bus);
      this.reverb=this.gain(0,this.bus);
      this.echo=this.gain(0,this.bus);

      // Stereo room made from a short, decorrelated falling noise impulse.
      const random=Landscape.random(345678);
      const room=a.createConvolver();
      const impulse=a.createBuffer(2,Math.floor(a.sampleRate*2.35),a.sampleRate);
      for(let side=0;side<2;side++) {
        const channel=impulse.getChannelData(side);
        let shade=0;
        for(let i=0;i<channel.length;i++) {
          const t=i/channel.length;
          shade=shade*.48+(random()-.5);
          channel[i]=shade*(1-t)**3*clamp(t*160);
        }
      }
      room.buffer=impulse;
      this.music.connect(room);
      room.connect(this.reverb);
      this.delay=a.createDelay(1.5);
      const dark=this.filter('lowpass',2450,.5,this.pan(-.42,this.echo));
      this.delay.connect(dark);
      dark.connect(this.gain(.32,this.delay));
      this.notes=this.gain(1,this.music);
      this.notes.connect(this.delay);

      const vocal=this.wave([0,1,.34,.23,.17,.075,.105,.05,.024,.01]);
      this.bellWave=this.wave([0,1,.22,.038,.12,.028,.012,.014]);
      const low=this.wave([0,1,.38,.18,.065,.037]);
      const air=this.air=this.filter('lowpass',1020,.55,this.music);
      this.parts=Array.from({length:5},(_,i) => {
        const pan=this.pan((i-2)*.32,air);
        const env=this.gain(0,pan);
        const pitch=hz(this.chord[i+2]);
        const pair=[this.oscillator(vocal,pitch,env), this.oscillator('sine',pitch,env)];
        pair[0].detune.value=-3.8-i*.33;
        pair[1].detune.value=3.9+i*.35;
        const breath=this.oscillator('sine',.055+i*.018,this.gain(3.2,pair[0].detune));
        breath.start();
        pair.forEach(v=>v.start());
        return {env,pan,pair};
      });
      this.lowEnd=this.gain(0,this.bus);
      this.bassEnv=this.gain(0,this.filter('lowpass',315,.38,this.lowEnd));
      this.bassOsc=this.oscillator(low,hz(this.chord[1]),this.bassEnv);
      this.bassOsc.start();
      this.sub=this.oscillator('sine',hz(this.chord[1]),this.gain(.34,this.bassEnv));
      this.sub.start();

      // The wind, rain bed and soft brushed percussion share a noise buffer.
      const noise=this.noise=a.createBuffer(1,a.sampleRate*3,a.sampleRate);
      const arr=noise.getChannelData(0);
      for(let i=0;i<arr.length;i++) arr[i]=random()*2-1;
      const loop=a.createBufferSource();
      loop.buffer=noise;
      loop.loop=true;
      this.wind=this.gain(0,this.bus);
      this.rain=this.gain(0,this.bus);
      const gust=this.filter('bandpass',380,.85,this.wind);
      const windMotion=this.oscillator('sine',.097,this.gain(105,gust.frequency));
      windMotion.start();
      loop.connect(gust);
      loop.connect(this.filter('lowpass',5500,.5,this.filter('highpass',850,.25,this.rain)));
      loop.start();
      this.brush=this.filter('highpass',6000,.3,this.music);
      this.setMix();
    }
    configure(index,knobs) {
      this.song=songs[index];
      this.variant=0;
      this.knobs=knobs;
      this.step=0;
      this.chord=this.song.chords[0];
      this.chordChanged(this.chord[0]);
      this.lastBell=-1;
      if(!this.ctx) return;
      const now=this.ctx.currentTime;
      // Preserve oscillator phase across scene changes. Release any old bells.
      for(const [src,env] of this.transients) {
        const current=env.gain.value;
        env.gain.cancelScheduledValues(now);
        env.gain.setValueAtTime(current,now);
        env.gain.linearRampToValueAtTime(0,now+.045);
        src.stop(now+.055);
      }
      this.next=now+.045;
      this.setMix();
      if(this.playing) this.schedule();
    }
    setMix() {
      if(!this.ctx) return;
      const {bass,space,weather}=this.knobs, now=this.ctx.currentTime;
      move(this.master.gain,this.playing && !this.muted ? this.volume*.78 : 0,now,.034);
      move(this.lowEnd.gain,bass/100,now);
      move(this.reverb.gain,space*.0075,now,.16);
      move(this.echo.gain,space*.0039,now,.13);
      move(this.delay.delayTime,45/this.song.bpm,now,.085);
      move(this.wind.gain,weather===1 ? .17 : weather===2 ? .075 : 0,now,.42);
      move(this.rain.gain,weather===2 ? .068 : 0,now,.36);
    }
    start() {
      if(this.playing || document.hidden) return;
      try {
        if(!this.ctx) this.build();
        clearTimeout(this.suspendTimer);
        this.playing=true;
        this.ctx.resume().catch(()=>this.failedStart());
        this.next=this.ctx.currentTime+.04;
        this.setMix();
        this.schedule();
        this.timer=setInterval(()=>this.schedule(),55);
      } catch {
        this.failedStart();
      }
    }
    failedStart() {
      clearInterval(this.timer);
      this.playing=false;
      this.ctx?.close().catch(()=>{});
      this.ctx=null;
      this.transients.clear();
      this.onError();
    }
    pause() {
      if(!this.ctx || !this.playing) return;
      this.playing=false;
      clearInterval(this.timer);
      this.setMix();
      const a=this.ctx;
      this.suspendTimer=setTimeout(()=>{
        if(!this.playing && a.state==='running') a.suspend().catch(()=>{});
      },180);
    }
    // A gain envelope with a finite lifetime keeps taps and rapid drags bounded.
    strike(src,output,time,peak,attack,decay) {
      const env=this.gain(0,output);
      src.connect(env);
      env.gain.setValueAtTime(0,time);
      env.gain.linearRampToValueAtTime(peak,time+attack);
      env.gain.exponentialRampToValueAtTime(.0001,time+attack+decay);
      this.transients.set(src,env);
      src.onended=()=>{
        this.transients.delete(src);
        src.disconnect();
        env.disconnect();
      };
      src.start(time);
      src.stop(time+attack+decay+.02);
    }
    bell(x,y,time,strength,manual=false) {
      if(!this.playing || this.transients.size>46) return;
      if(manual && time-this.lastBell<.095) return;
      if(manual) this.lastBell=time;
      const notes=[...new Set(this.chord.slice(2).flatMap(n=>[n,n+12]))].sort((a,b)=>a-b);
      const index=clamp(Math.round((.85-y)*9)+1,0,notes.length-1);
      let key=notes[index];
      if(!manual && this.variant%3===2 && index>1) key-=12;
      const pan=this.pan(clamp((x-.5)*1.8,-1,1),this.notes);
      const src=this.ctx.createOscillator();
      src.setPeriodicWave(this.bellWave);
      src.frequency.value=hz(key);
      this.strike(src,pan,time,.106*strength,.012,manual?2.45:1.9);
      this.spark(x,y,time,strength);
    }
    touch(x,y) {
      if(this.playing) this.bell(x,y,this.ctx.currentTime+.006,1.04,true);
    }
    pulse(time,index) {
      if(index===0 || index===4) {
        const drum=this.ctx.createOscillator();
        drum.frequency.setValueAtTime(113,time);
        drum.frequency.exponentialRampToValueAtTime(48,time+.094);
        this.strike(drum,this.lowEnd,time,index===0?.19:.14,.007,.32);
      }
      if(index%2===1 || index===4) {
        const brush=this.ctx.createBufferSource();
        brush.buffer=this.noise;
        this.strike(brush,this.brush,time,.023*(index===4?1.7:1),.01,index===4?.27:.12);
      }
    }
    beat(time) {
      const song=this.song, step=this.step, index=step%8;
      if(index===0) {
        this.chord=song.chords[Math.floor(step/8)%song.chords.length];
        this.chordChanged(this.chord[0]);
      }
      const t=(step+this.variant*3)%16;
      const track=this.shape((t<8?t:15-t)/7);
      const {x,y,width,bend,height}=track;
      const density=(this.knobs.birds-8)/56;
      const open=clamp(1.25-width*.25-height);
      const brightness=clamp(1.2-height+1.6*bend);
      move(this.air.frequency,song.tone*(.42+.68*brightness+.28*density),time,.21);
      this.parts.forEach(({env,pan,pair},i) => {
        const note=this.chord[i+2]+(i===0 && open>.85?12:0);
        const level=(i<2?.030:.021)*(.66+density*.45)*(.8+.2*Math.sin(step*.47+i));
        const active=i<3 ? 1 : i===3 ? .31+density*.83 : .12+.65*density+bend*.52;
        for(const v of pair) move(v.frequency,hz(note),time,.043);
        move(env.gain,level*active,time,step===0?.31:.18);
        move(pan.pan,clamp((i-2)*(.09+width*.47)+(x-.5)*.24,-.95,.95),time,.22);
      });
      const bass=song.bassLine[index];
      if(bass) {
        const key=this.chord[1]+(index>4 && this.variant%2 ? 12 : 0);
        for(const src of [this.bassOsc,this.sub]) move(src.frequency,hz(key),time,.022);
        move(this.bassEnv.gain,.265*bass,time,.022);
        this.bassEnv.gain.setTargetAtTime(.06,time+.11,.28);
      }
      this.pulse(time,index);
      const rate=song.pattern[(index+this.variant*2)%8];
      if(rate>.45 || (rate>0 && density>.18) || (rate===0 && density>.8)) {
        const offset=Math.sin(step*1.25+this.variant)*.065;
        this.bell(x,y+offset,time+.015,(rate||.38)*(.77+density*.26));
      }
      this.step=(step+1)%(song.chords.length*8);
    }
    schedule() {
      if(!this.playing) return;
      const now=this.ctx.currentTime;
      if(this.next<now) this.next=now+.017;
      while(this.next<now+.115) {
        this.beat(this.next);
        this.next+=30/this.song.bpm;
      }
    }
  }
  return {songs,Instrument};
})();
