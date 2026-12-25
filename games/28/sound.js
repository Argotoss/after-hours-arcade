/* A little brass and paper, synthesized locally after an explicit toggle. */
(() => {
  'use strict';
  let ctx, bus, enabled = false;
  function strike(hz, t, duration, volume, type = 'sine') {
    const wave = ctx.createOscillator(), amp = ctx.createGain();
    wave.type = type;
    wave.frequency.value = hz;
    wave.connect(amp).connect(bus);
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.exponentialRampToValueAtTime(volume,t+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
    wave.start(t);
    wave.stop(t+duration+.01);
  }
  function play(cue) {
    if (!enabled) return;
    const t = ctx.currentTime;
    if (cue === 'bell' || cue === 'dawn') {
      const root = cue === 'bell' ? 196 : 293.665;
      [1,2.01,2.96,4.14].forEach((ratio,i) => strike(root*ratio,t,2.7-i*.43,.21/(1+i)));
      strike(root*1.5,t+.28,2.3,.085);
      if (cue === 'dawn') strike(root*2.5,t+.54,1.9,.05);
    } else if (cue === 'paper') {
      const sheet = ctx.createBuffer(1,Math.floor(ctx.sampleRate*.21),ctx.sampleRate);
      const data = sheet.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = (Math.random()-.5)*Math.sin(i/data.length*Math.PI)*.085;
      const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter();
      tone.type = 'bandpass';
      tone.frequency.setValueAtTime(1900,t);
      tone.frequency.exponentialRampToValueAtTime(520,t+.2);
      source.buffer = sheet;
      source.connect(tone).connect(bus);
      source.start(t);
    } else {
      strike(310,t,.11,.08,'triangle');
      strike(623,t,.09,.04);
    }
  }
  function toggle() {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        bus = ctx.createGain();
        bus.gain.value = .55;
        bus.connect(ctx.destination);
      }
      enabled = !enabled;
      if (enabled) {
        ctx.resume().catch(()=>{});
        bus.gain.setTargetAtTime(.55,ctx.currentTime,.01);
        play('dawn');
      } else bus.gain.setTargetAtTime(0,ctx.currentTime,.008);
    } catch { enabled = false; }
  }
  window.WinterSound = {get on() { return enabled; }, play, toggle};
})();
