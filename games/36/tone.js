(() => {
  let audio, master, enabled = true;
  const root = 293.665;
  function unlock() {
    if (!enabled) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!audio) {
        audio = new Context();
        master = audio.createGain();
        master.gain.value = .36;
        master.connect(audio.destination);
      }
      if (audio.state === 'suspended') audio.resume().catch(()=>{});
    } catch (_) { audio = null; }
  }
  function note(step, after, duration, volume, bend = 0, type = 'sine') {
    if (!enabled || !audio || !master) return;
    const at = audio.currentTime + after;
    const osc = audio.createOscillator(), envelope = audio.createGain();
    const hz = root * Math.pow(2,step/12);
    osc.type = type;
    osc.frequency.setValueAtTime(hz, at);
    if (bend) osc.frequency.exponentialRampToValueAtTime(hz * Math.pow(2,bend/12), at + duration*.8);
    envelope.gain.setValueAtTime(.0001, at);
    envelope.gain.exponentialRampToValueAtTime(volume, at + .022);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration);
    osc.connect(envelope);
    envelope.connect(master);
    osc.start(at);
    osc.stop(at + duration + .01);
    osc.onended = () => { osc.disconnect(); envelope.disconnect(); };
  }
  function play(event, n=0) {
    if (!enabled || !audio) return;
    if (event === 'surf') {
      note(-12,0,.54,.22,7); note(0,.04,.45,.07,12);
    } else if (event === 'rescue') {
      const key = [0,2,4,7,9,12,14][n%7];
      [key,key+7,key+12].forEach((v,i)=>note(v,.078*i,.83,.31-i*.045));
    } else if (event === 'arch') {
      [7,14,19].forEach((v,i)=>note(v,.055*i,.71,.22,2));
    } else if (event === 'bump') {
      note(-10,0,.38,.28,-13,'triangle'); note(-5,.072,.46,.12,-5);
    } else if (event === 'win') {
      [0,4,7,12,16,19,24].forEach((v,i)=>note(v,.23+.105*i,1.17,.23));
      note(-12,.24,1.8,.29);
    } else if (event === 'click') note(12,0,.23,.17,2);
  }
  window.tideSound = {unlock, play, set(on) {
    enabled = on;
    if (on) unlock();
    if (master) master.gain.setTargetAtTime(on ? .36 : 0,audio.currentTime,.015);
    if (on) play('click');
  }};
})();
