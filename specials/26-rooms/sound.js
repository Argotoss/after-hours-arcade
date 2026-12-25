(() => {
  'use strict';

  let audio, master, paper, timer, away = false, bar = 0, lastClick = -1;
  const voices = new Set();
  const hz = key => 440 * 2 ** ((key - 69) / 12);
  const guests = [69, 71, 74, 78];
  const rooms = [74, 76, 78, 81, 83, 86];

  function play(source, filter, t, attack, length, volume, pan = 0) {
    const level = audio.createGain();
    level.gain.setValueAtTime(0, t);
    level.gain.linearRampToValueAtTime(volume, t + attack);
    level.gain.exponentialRampToValueAtTime(0.00001, t + length);
    if (filter) source.connect(filter);
    (filter || source).connect(level);
    if (pan && audio.createStereoPanner) {
      const position = audio.createStereoPanner();
      position.pan.value = pan;
      level.connect(position);
      position.connect(master);
    } else level.connect(master);
    voices.add(source);
    source.onended = () => voices.delete(source);
    source.start(t);
    source.stop(t + length);
  }

  function tone(t, frequency, volume, length, attack = 0.004, bend = 1) {
    const oscillator = audio.createOscillator();
    oscillator.frequency.setValueAtTime(frequency, t);
    if (bend !== 1) oscillator.frequency.exponentialRampToValueAtTime(frequency * bend, t + length * 0.55);
    play(oscillator, null, t, attack, length, volume);
  }

  // A steel tine with a soft fundamental and a brief, slightly inharmonic strike.
  function tine(t, key, volume, length = 2) {
    const f = hz(key);
    tone(t, f, volume, length, 0.009);
    tone(t, f * 2.004, volume * 0.21, length * 0.56);
    tone(t, f * 5.38, volume * 0.09, 0.18);
  }

  function rustle(t, from, to, volume, length, pan = 0) {
    const source = audio.createBufferSource();
    source.buffer = paper;
    source.playbackRate.value = 0.88 + Math.random() * 0.24;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.85;
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length * 0.65);
    play(source, filter, t, length * 0.18, length, volume, pan);
  }

  // Three beats for the left hand, then the melody and its occasional pickup.
  const waltz = [
    [50, 66, 69, 78, 76], [49, 64, 69, 73], [47, 62, 66, 74, 78], [45, 61, 66],
    [43, 62, 71, 83, 81], [50, 66, 69, 78], [52, 67, 71, 76, 74], [45, 64, 73],
    [47, 66, 69, 74, 76], [42, 61, 69, 78], [43, 62, 67, 71, 74], [50, 66, 69],
    [40, 62, 67, 79, 78], [45, 64, 73, 76], [50, 66, 69, 74], [50, 69]
  ];

  function queueBar(start) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      music(start);
    }, (start - audio.currentTime - 0.15) * 1000);
  }

  function music(start) {
    if (!master || timer != null || audio.state !== 'running') return;
    const t = Math.max(start, audio.currentTime + 0.02);
    const [bass, second, third, melody, pickup] = waltz[bar];
    const beat = bar === waltz.length - 1 ? 0.94 : 0.82;
    bar = (bar + 1) % waltz.length;
    tine(t, bass, 0.045, 2.6);
    tine(t + beat + 0.025, second, 0.022);
    if (third) tine(t + 2 * beat, third, 0.017);
    if (melody) tine(t + 0.018, melody, 0.041, 2.9);
    if (pickup) tine(t + 2.5 * beat, pickup, 0.025, 1.65);
    queueBar(t + 3 * beat);
  }

  function cue(name, value = 0) {
    if (!master || audio.state === 'interrupted') return;
    const t = audio.currentTime + 0.005;
    const guest = guests[value] || guests[0];
    switch (name) {
      case 'turn': {
        const side = value < 0 ? -1 : 1;
        rustle(t, 2300, 4800, 0.12, 0.14, 0.45 * side);
        rustle(t + 0.045, 950, 3400, 0.24, 0.4, 0.12 * side);
        rustle(t + 0.22, 1850, 420, 0.27, 0.26, -0.5 * side);
        tone(t + 0.25, 155, 0.052, 0.17, 0.012, 0.58);
        break;
      }
      case 'fold':
        if (t - lastClick < 0.065) return;
        lastClick = t;
        tone(t, 550 + value * 95, 0.062, 0.066, 0.001, 0.81);
        rustle(t, 2200, 900, 0.081, 0.047);
        break;
      case 'walk':
        for (let i = 0; i < 2; i++) {
          const step = t + i * 0.16;
          tone(step, hz(guest - 14 + i), 0.048, 0.105, 0.006, 0.64);
          rustle(step, 1450, 480, 0.09, 0.12, i ? 0.14 : -0.14);
        }
        break;
      case 'find':
        tine(t, 62, 0.084);
        tine(t + 0.1, 69, 0.078);
        tine(t + 0.24, rooms[value] || 74, 0.11, 3.1);
        break;
      case 'bell':
        tine(t, guest + 12, 0.104, 3.2);
        tone(t, hz(guest + 12) * 1.004, 0.041, 2.25, 0.014);
        tine(t + 0.21, guest, 0.062);
        break;
      case 'stamp':
        tone(t, 184, 0.18, 0.26, 0.003, 0.43);
        tone(t, 412, 0.083, 0.074, 0.002, 0.73);
        rustle(t, 2400, 540, 0.23, 0.105);
        tine(t + 0.17, guest, 0.075, 1.65);
        break;
      case 'hint':
        tine(t, 76, 0.047, 1.2);
        tine(t + 0.14, 81, 0.042, 1.4);
        break;
      case 'end':
        bar = 0;
        queueBar(t + 5.25);
        [50, 57, 66, 69, 74, 78, 81, 86].forEach((key, i) =>
          tine(t + i * 0.12 + i * i * 0.012, key, 0.098 - i * 0.007, 4.3));
        break;
    }
  }

  function silence() {
    clearTimeout(timer);
    timer = null;
    for (const voice of voices) voice.stop();
    voices.clear();
    if (master) master.disconnect();
    master = null;
    lastClick = -1;
  }

  function sync() {
    if (!audio) return;
    if (away || document.hidden) {
      silence();
      audio.suspend().catch(() => {});
      return;
    }
    if (!master) {
      master = audio.createGain();
      master.gain.value = 0.48;
      master.connect(audio.destination);
    }
    // Queue a resume even if a just-requested suspension hasn't landed yet.
    audio.resume().catch(() => {});
    music(audio.currentTime + 0.38);
  }

  function enable(on) {
    if (!on) {
      silence();
      if (audio) {
        audio.onstatechange = null;
        audio.close().catch(() => {});
        audio = paper = null;
      }
      return true;
    }
    try {
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        paper = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.5), audio.sampleRate);
        const data = paper.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        audio.onstatechange = () => music(audio.currentTime + 0.38);
      }
      sync();
      return true;
    } catch {
      enable(false);
      return false;
    }
  }

  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { away = true; sync(); });
  window.addEventListener('pageshow', () => { away = false; sync(); });
  window.PaperSound = { enable, cue };
})();
