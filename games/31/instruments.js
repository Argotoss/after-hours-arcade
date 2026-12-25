/* A tiny struck-glass synth. The context is created by the first gesture. */
window.chimes = (() => {
  let audio, bus, enabled = true, voices = new Set();
  try { enabled = localStorage.getItem('blackout-florist.sound') !== 'off'; } catch (error) {}
  const open = () => {
    if (!enabled) return;
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        bus = audio.createGain();
        bus.gain.value = .62;
        const limiter = audio.createDynamicsCompressor();
        limiter.threshold.value = -17;
        limiter.ratio.value = 6;
        bus.connect(limiter);
        limiter.connect(audio.destination);
      }
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch (error) { audio = null; }
  };
  function note(hz, offset, volume, duration, ratio = 1, shape='sine') {
    if (!enabled || !audio || voices.size > 66) return;
    const time = audio.currentTime + offset;
    const amp = audio.createGain(), oscillator = audio.createOscillator();
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(hz * ratio, time);
    oscillator.frequency.exponentialRampToValueAtTime(hz, time + Math.min(.09, duration));
    amp.gain.setValueAtTime(.00001, time);
    amp.gain.exponentialRampToValueAtTime(volume, time + .008);
    amp.gain.exponentialRampToValueAtTime(.00001, time + duration);
    oscillator.connect(amp);amp.connect(bus);
    oscillator.onended = () => {
      voices.delete(oscillator);
      oscillator.disconnect();amp.disconnect();
    };
    voices.add(oscillator);
    oscillator.start(time);
    oscillator.stop(time + duration + .01);
  }
  function glass(hz, offset, volume) {
    note(hz, offset, volume, .78, 1.005);
    note(hz * 2.013, offset, volume * .25, .48, 1.01);
    note(hz * 3.009, offset, volume * .11, .26);
  }
  function play(event, value=0, delay=0) {
    if (!enabled) return;
    open();
    switch(event) {
      case 'turn':
        note(290,0,.115,.088,1.71,'triangle');
        note(142,.024,.115,.09,1.29);
        break;
      case 'back': note(188,0,.13,.16,2.1,'triangle'); break;
      case 'light':
        glass([293.66,329.63,369.99,440,493.88,587.33,659.26,739.99,880,987.77,1174.66][Math.min(10,value)],delay,.087);
        break;
      case 'bloom':
        glass([587.33,739.99,880][value],delay,.1);
        glass([880,1108.73,1318.51][value],delay+.075,.065);
        break;
      case 'hint': glass(493.88,0,.08);glass(739.99,.115,.085);break;
      case 'win':
        [293.66,440,587.33,739.99,880,1174.66].forEach((hz,i)=>glass(hz,delay+.09*i,.097));
        note(146.83,delay,.12,1.55);
        break;
      case 'dawn':
        [293.66,369.99,440,493.88,587.33,739.99,880,1108.73,1174.66].forEach((hz,i)=>glass(hz,delay+.105*i,.105));
        note(146.83,delay,.17,2.2);note(220,delay+.33,.09,1.8);
        break;
    }
  }
  function stop(){
    for(const voice of voices) { try { voice.stop(); } catch(error) {} }
    voices.clear();
  }
  function toggle() {
    enabled = !enabled;
    if (!enabled) stop();
    else play('hint');
    try { localStorage.setItem('blackout-florist.sound', enabled?'on':'off'); } catch (error) {}
    return enabled;
  }
  return {play,open,stop,toggle,get enabled(){return enabled;}};
})();
