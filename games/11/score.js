/* The museum clock conducts the band. Five ticks make one triplet at 80 BPM. */
(function (root) {
  'use strict';
  const keys = [38,41,36,39,43,40,38,38,41,35];
  // Bass and shell voicings for i9, VImaj7, iv9 and V7.
  const chords = [[0,15,22,26],[-4,15,19,24],[5,20,27,31],[-5,17,23,26]];
  const tune = [
    {2:31,3:27,5:26,8:22,9:24}, {5:19,8:26},
    {2:36,3:32,5:31,9:27},      {3:29,5:26,8:23},
    {2:31,3:27,5:26,8:24,9:19}, {6:20,8:24,9:26},
    {2:27,3:26,5:24,9:20},      {3:23,5:26,8:32,9:31}
  ];
  let ctx, bass, felt, brush, mix, left, right;
  let enabled = false, playing = false, key = keys[0], next = 0;
  const voices = new Set(), recent = new Map();

  function pan(value) {
    if (!ctx.createStereoPanner) return mix;
    const node = ctx.createStereoPanner();
    node.pan.value = value;
    node.connect(mix);
    return node;
  }
  function wake() {
    if (!enabled || root.document?.hidden) return false;
    if (!mix) {
      mix = ctx.createGain();
      mix.gain.value = .44;
      mix.connect(ctx.destination);
      left = pan(-.32);
      right = pan(.38);
      ctx.resume().catch(()=>{});
    }
    return true;
  }
  function enable(on) {
    if (!on) { enabled = false; pause(); return false; }
    try {
      if (!ctx) {
        const Audio = root.AudioContext || root.webkitAudioContext;
        if (!Audio) return false;
        ctx = new Audio();
        const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials));
        bass = wave([0,1,.68,.23,.09,.04]);
        felt = wave([0,1,.14,.08,0,.035]);
        brush = ctx.createBuffer(1,3200,16000);
        const data = brush.getChannelData(0);
        let last = 0;
        for (let i=0;i<data.length;i++) {
          const x = Math.random()-.5;
          data[i] = x-last;
          last = x;
        }
      }
      enabled = true;
      wake();
      return true;
    } catch {
      enabled = false;
      if (ctx?.close) ctx.close().catch(()=>{});
      ctx = mix = left = right = null;
      return false;
    }
  }
  function suspendIfIdle() {
    // Let a menu click or a final chord finish without keeping the device awake.
    if (playing || voices.size) return;
    mix = left = right = null;
    ctx.suspend().catch(()=>{});
  }
  function pause() {
    playing = false;
    next = 0;
    recent.clear();
    if (!mix) return;
    const now = ctx.currentTime;
    // A fresh bus on resume keeps even scheduled echoes out of the next take.
    mix.gain.setTargetAtTime(0,now,.003);
    mix = left = right = null;
    for (const voice of voices) voice.stop(now+.018);
    suspendIfIdle();
  }
  function play(source,at,level,length,attack,out) {
    const env = ctx.createGain();
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(level,at+attack);
    env.gain.exponentialRampToValueAtTime(level*.008,at+length);
    env.gain.linearRampToValueAtTime(0,at+length+.01);
    source.connect(env);
    env.connect(out);
    voices.add(source);
    source.onended = () => { voices.delete(source); suspendIfIdle(); };
    source.start(at);
    source.stop(at+length+.01);
  }
  function note(at,pitch,level,length,{wave,attack=.008,bend=0,out=mix}={}) {
    const osc = ctx.createOscillator(), hz = 440*2**((key+pitch-69)/12);
    if (wave) osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(hz,at);
    if (bend) osc.frequency.exponentialRampToValueAtTime(hz*2**(bend/12),at+length*.62);
    play(osc,at,level,length,attack,out);
  }
  function swish(at,level,length,rate=1) {
    const source = ctx.createBufferSource();
    source.buffer = brush;
    source.playbackRate.value = rate;
    play(source,at,level,length,.003,right);
  }

  function tick(t,crew,level) {
    if (!wake()) return;
    playing = true;
    key = keys[level] ?? keys[0];
    if ((t-1)%5) return;
    // Let the audio clock absorb frame jitter. Re-anchor after a dropped frame.
    const now = ctx.currentTime;
    if (next<now+.003 || next>now+.08) next = now+.035;
    const at = next, step = (t-1)/5, slot = step%12, bar = Math.floor(step/12)%8;
    if(level===9&&root.Organ)root.Organ.bar(step,{note,swish,at,left,right,mix,felt,bass,brush});
    next += .25;
    const [low,a,b,c] = chords[bar%4], melody = tune[bar][slot];
    if (slot===0) {
      note(at,low,.17,1.05,{wave:bass});
      note(at,a,.047,2.9,{attack:.18,out:left});
      note(at+.04,b,.036,2.7,{attack:.23,out:right});
      note(at+.09,c,.027,2.6,{attack:.27,out:left});
    }
    if (slot===8) note(at,low+7,.11,.52,{wave:bass});
    if (melody) {
      note(at,melody,.075,slot%3===0 ? 1.05 : .64,{wave:felt,out:left});
      note(at+.375,melody+.04,.017,.88,{attack:.025,out:right});
    }
    if (crew>=2 && slot%6===3) swish(at,.052,.17,.68);
    if (crew>=3 && slot%3===2) swish(at,.026,.065,1.18);
    if (crew>=4 && slot===11) note(at,chords[(bar+1)%4][0]+1,.09,.24,{wave:bass});
    if (crew>=5 && slot%6===0) note(at,7,.105,.23,{bend:-15});
    if (crew>=6 && slot===5) note(at,a,.05,.22,{wave:felt,out:right});
    if (crew>=7 && slot===6) note(at,low+12,.08,.28,{wave:bass});
    if (crew>=8 && slot%3===0) swish(at,.018,.052,.91);
    if (crew===9 && slot===9) note(at,c+12,.029,1.28,{wave:felt,out:right});
  }

  function fx(name) {
    if (!wake()) return;
    const at = ctx.currentTime+.005;
    // A group landing on the same square should sound like one mechanism.
    if (at-(recent.get(name) ?? -Infinity)<.075) return;
    recent.set(name,at);
    if(root.Organ?.play(name,{note,swish,at,left,right,mix,felt,bass,brush}))return;
    const chime = (notes,gap,length) => notes.forEach((n,i)=>
      note(at+i*gap,n,.115-i*.009,length,{wave:felt}));
    switch (name) {
      case 'click': swish(at,.065,.05,.77); note(at,21,.07,.07); break;
      case 'start': swish(at,.07,.09,.54); swish(at+.086,.05,.08); break;
      case 'record': chime([12,24],.078,.26); swish(at,.08,.12,.52); break;
      case 'plate': swish(at,.095,.07,.46); chime([19,26],.047,.36); break;
      case 'seal': chime([31,38,43],.069,.62); break;
      case 'loot': chime([24,31,34,38,43],.066,.79); break;
      case 'noise':
        swish(at,.085,.16);
        note(at,33,.105,.22,{bend:7,attack:.035});
        note(at+.12,40,.088,.32,{bend:-4,attack:.018});
        break;
      case 'rewind':
        [38,31,27,24].forEach((n,i)=>note(at+i*.055,n,.083,.16,{attack:.11,bend:-2}));
        swish(at+.26,.068,.09,.57);
        break;
      case 'win': note(at,0,.16,1.5,{wave:bass}); chime([24,28,31,38,43,48],.098,1.17); break;
      case 'fail': note(at,13,.15,.65,{wave:bass,bend:-13}); chime([27,23,18],.115,.46); break;
    }
  }
  root.Score = {enable,pause,tick,fx};
})(globalThis);
