(() => {
  'use strict';
  let bus, ac, enabled = true, noise;
  function wake() {
    if (!enabled) return;
    try {
      if (!ac) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        ac = new Audio();
        bus = ac.createGain();
        bus.gain.value = .28;
        bus.connect(ac.destination);
        const length = Math.floor(ac.sampleRate * .24);
        noise = ac.createBuffer(1, length, ac.sampleRate);
        const channel = noise.getChannelData(0);
        for (let i=0; i<length; i++) channel[i] = Math.random()*2 - 1;
      }
      if (ac.state === 'suspended') ac.resume().catch(()=>{});
    } catch { ac = null; enabled = false; }
  }
  function note(frequency, end, duration, volume, wave = 'sine', delay = 0) {
    if (!enabled || !ac || ac.state !== 'running') return;
    const oscillator = ac.createOscillator(), envelope = ac.createGain();
    const t = ac.currentTime + delay;
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency,t);
    oscillator.frequency.exponentialRampToValueAtTime(end,t+duration);
    envelope.gain.setValueAtTime(.0001,t);
    envelope.gain.exponentialRampToValueAtTime(volume,t+.008);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
    oscillator.connect(envelope);
    envelope.connect(bus);
    oscillator.start(t);
    oscillator.stop(t+duration+.01);
  }
  function splash() {
    if (!enabled || !ac || ac.state !== 'running') return;
    const src = ac.createBufferSource(), gain = ac.createGain(), filter = ac.createBiquadFilter();
    const t = ac.currentTime;
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650,t);
    filter.frequency.exponentialRampToValueAtTime(450,t+.2);
    gain.gain.setValueAtTime(.21,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.22);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    src.start(t);
  }
  function play(event, n=0) {
    if (!enabled) return;
    switch (event) {
      case 'coin':
        note(880,880,.13,.34,'triangle');
        note(1320,1320,.31,.4,'triangle',.07);
        break;
      case 'hit':
        note(105,55,.09,.16,'triangle');
        break;
      case 'sock':
        note(450,90,.23,.33,'triangle');
        note(300,100,.21,.23,'sine',.065);
        break;
      case 'soap':
        note(300,950,.2,.26);
        note(610,1460,.17,.22,'sine',.07);
        break;
      case 'spin':
        note(210,160,.045,.095,'triangle');
        break;
      case 'splash':
        splash();
        note(420,860,.13,.14,'sine',.045);
        break;
      case 'bump':
        note(175,46,.24,.68);
        note(420,775,.17,.2,'triangle',.045);
        splash();
        break;
      case 'match': {
        const f = [523.25,659.26,783.99,1046.5,1318.51][Math.min(4,n)];
        note(f*.5,f,.12,.43,'triangle');
        note(f,f,.32,.38,'sine',.045);
        note(f*1.5,f*1.5,.23,.21,'sine',.11);
        break;
      }
      case 'clear':
      case 'win': {
        const tune = event==='win' ? [523,659,784,1047,784,1047,1319,1568] : [659,784,1047,1319];
        tune.forEach((f,i)=>{
          note(f,f,.35,.33,'triangle',.18+i*.105);
          note(f*.5,f*.5,.34,.19,'sine',.18+i*.105);
        });
      }
    }
  }
  function toggle() {
    enabled = !enabled;
    if (enabled) wake();
    if (bus) bus.gain.value = enabled ? .28 : 0;
    play('coin');
    return enabled;
  }
  window.WashSound = {wake,play,toggle};
})();
