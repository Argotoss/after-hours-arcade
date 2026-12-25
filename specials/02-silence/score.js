(() => {
  'use strict';

  // The same five notes travel from the foundry to the outer choir.
  const scale = [0, 3, 5, 7, 10];
  const songs = [[0, 3, 5, 4], [3, 2, 0], [5, 4, 3, 0], [2, 3, 1, 0]];
  const pitch = degree => 146.8324 * 2 ** (Math.floor(degree / 5) + scale[(degree % 5 + 5) % 5] / 12);
  const unit = n => Math.max(0, Math.min(1, n / 100 || 0));
  let audio, master, river, echo, bow, timer, fadeTimer, enabled = false;
  let step, seed, kin, craft, noise, bond, sky, view, next, phrase, randomState;
  let pending = [], lastCue = -1;
  const voices = new Set();

  function random() {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState / 4294967296;
  }

  function gain(level, destination) {
    const node = audio.createGain();
    node.gain.value = level;
    node.connect(destination);
    return node;
  }

  function setup() {
    master = gain(0, audio.destination);
    bow = audio.createPeriodicWave(new Float32Array(9),
      new Float32Array([0, 1, .34, .18, .07, .04, .025, .014, .009]));
    // Two unequal paths keep the echoes from landing on the same beat.
    echo = audio.createGain();
    for (const [seconds, level] of [[.267, .52], [.421, .64]]) {
      const delay = audio.createDelay();
      delay.delayTime.value = seconds;
      const air = audio.createBiquadFilter();
      air.frequency.value = 2200;
      air.Q.value = -.5;
      echo.connect(delay);
      delay.connect(air);
      air.connect(gain(level, master));
      air.connect(gain(.29, delay));
    }

    river = gain(0, master);
    const water = audio.createBufferSource();
    const buffer = audio.createBuffer(2, 16000 * 9, 16000);
    for (let channel = 0; channel < 2; channel++) {
      const data = buffer.getChannelData(channel);
      let flow = 0, swell = 0;
      for (let i = 0; i < data.length; i++) {
        flow = .91 * flow + .105 * (Math.random() * 2 - 1);
        swell = .9998 * swell + .008 * (Math.random() * 2 - 1);
        data[i] = flow * (.86 + Math.max(-.35, Math.min(.35, swell)));
      }
      // Crossfade into a short pre-roll so both banks flow across the seam.
      for (let i = 0; i < 1600; i++) {
        const tail = data.length - 1600 + i;
        data[tail] += (data[i] - data[tail]) * i / 1600;
      }
    }
    water.buffer = buffer;
    water.loop = true;
    water.loopStart = .1;
    water.loopEnd = buffer.duration;
    const foam = audio.createBiquadFilter();
    foam.type = 'highpass';
    foam.frequency.value = 130;
    water.connect(foam);
    foam.connect(river);
    water.start(0, .1);
  }

  function note(kind, degree, time, length, level, pan = 0, ambient = false) {
    // Reserve room for a player's decision even during the densest phrase.
    if (voices.size >= (ambient ? 12 : 16)) return;
    const bowed = kind === 'bow', bronze = kind === 'bell';
    const position = audio.createStereoPanner ? audio.createStereoPanner() : audio.createGain();
    if (position.pan) position.pan.value = pan;
    position.connect(master);
    position.connect(echo);
    const hz = pitch(degree);
    const parts = bowed ? [[.998, .56, 1], [1.002, .54, 1]]
      : bronze ? [[1, 1, 1], [2.009, .27 + craft * .1, .65], [2.704, .15, .26], [4.17, .08, .12]]
      : [[1, 1, 1], [2.001, .16, .45]];
    const voice = {bus: gain(1, position), sources: [], ambient};
    voices.add(voice);
    for (const [ratio, weight, duration] of parts) {
      const osc = audio.createOscillator();
      if (bowed) osc.setPeriodicWave(bow);
      osc.frequency.value = hz * ratio;
      if (!bronze) {
        osc.detune.setValueAtTime(bowed ? -4 : -11, time);
        osc.detune.linearRampToValueAtTime(1, time + (bowed ? length * .35 : .13));
        osc.detune.linearRampToValueAtTime(-3, time + length * duration);
      }
      const amplitude = gain(0, voice.bus);
      const env = amplitude.gain;
      const end = time + length * duration;
      const attack = bowed ? length * .31 : bronze ? .008 : .04;
      env.setValueAtTime(0, time);
      env.linearRampToValueAtTime(level * weight, time + attack);
      if (bowed) env.linearRampToValueAtTime(level * weight * .68, time + length * .57);
      env.exponentialRampToValueAtTime(.00001, end);
      env.linearRampToValueAtTime(0, end + .02);
      osc.connect(amplitude);
      voice.sources.push(osc);
      osc.start(time);
      osc.stop(end + .03);
    }
    voice.sources[0].onended = () => { position.disconnect(); voices.delete(voice); };
  }

  function hush(ambientOnly = false) {
    pending = [];
    const now = audio.currentTime;
    const release = ambientOnly ? .18 : .025;
    for (const voice of voices) {
      if (ambientOnly && (!voice.ambient || voice.releasing)) continue;
      voice.bus.gain.setTargetAtTime(0, now, release);
      for (const source of voice.sources) source.stop(now + release * 6);
      voice.releasing = true;
      if (!ambientOnly) voices.delete(voice);
    }
  }

  function compose(time) {
    const song = songs[phrase++ % songs.length];
    const bass = [-5, -7, -6, -5][phrase % 4];
    pending.push(['bow', bass, time, 14, .05 + .04 * kin, -.2]);
    pending.push(['bow', -2, time + .43, 13, .014 + .066 * sky, .24]);
    if (sky > .38) pending.push(['bow', 2, time + 1.35, 11, .047 * sky, -.48]);
    const beat = 1.16 + random() * .28 - .25 * craft;
    song.forEach((degree, i) => {
      const at = time + .2 + (i + (i > 1 ? .68 : 0)) * beat + random() * .065;
      pending.push([i === 0 ? 'bell' : 'flute', degree + (sky > .65 ? 5 : 0),
        at, 4 + random(), (.09 - .009 * i) * (1 - .25 * sky), random() - .5]);
    });
    if (random() < sky) pending.push(['bell', 8, time + 5.8, 5, .033, .63]);
    if (random() < bond) pending.push(['flute', song[0] + 5, time + 6.7, 4, .048, -.57]);
    next = time + 10 + random() * 4 - 2 * noise;
  }

  function play() {
    if (!enabled || document.hidden || audio.state !== 'running') return;
    const now = audio.currentTime;
    if (now + .4 >= next) compose(Math.max(now + .03, next));
    // Schedule on the audio clock, leaving later notes free to follow a change of scene.
    pending = pending.filter(event => {
      if (event[2] > now + .4) return true;
      if (event[2] > now - .1) note(...event, true);
      return false;
    });
  }

  function update(state, scene) {
    const restart = seed !== state.seed || state.step < step;
    if (enabled && (restart || step !== state.step || view !== scene)) {
      hush(!restart);
      next = audio.currentTime + (restart ? .13 : 1.4);
    }
    if (seed !== state.seed || step !== state.step) {
      seed = state.seed;
      step = state.step;
      randomState = (seed ^ Math.imul(step + 1, 0x9e3779b9)) >>> 0;
      phrase = Math.floor(random() * songs.length);
    }
    view = scene;
    kin = unit(state.kin);
    craft = unit(state.craft);
    noise = unit(state.noise);
    bond = unit(state.bond);
    sky = Math.min(1, step / 11 * .77 + (view === 'stars' ? .48 : 0));
    if (!enabled) return;
    river.gain.setTargetAtTime((view === 'valley' ? .16 : .055) * (1 - .92 * sky), audio.currentTime, .75);
    echo.gain.setTargetAtTime(.18 + .19 * sky + .08 * bond, audio.currentTime, .75);
  }

  function cue(name, index = 0) {
    if (!enabled || document.hidden || audio.state === 'closed') return;
    const time = audio.currentTime + .012;
    if (time - lastCue < .08 && (name === 'inspect' || name === 'view')) return;
    lastCue = time;
    const d = [0, 2, 3, 5, 4, 1][index % 6];
    switch (name) {
      case 'choice': note('bell', d, time, 3.8, .14); break;
      case 'advance': note('flute', 3, time, 2, .085); note('bell', 5, time + .32, 3, .075); break;
      case 'omen': [0, 3, 5].forEach((n, i) => note('bell', d + n, time + i * .23, 4, .075, .35 * (i - 1))); break;
      case 'view': note('flute', view === 'stars' ? 8 : view === 'line' ? 3 : 0, time, 2, .08); break;
      case 'contact': note('bell', d + 5, time, 3, .08, -.5); note('bow', d, time + .24, 4, .095, .5); break;
      case 'finish':
        hush();
        [5, 4, 3, 0, -5].forEach((n, i) => note('bell', n, time + i * .62, 7, .11));
        next = time + 15;
        break;
      case 'inspect': note('flute', d + 5, time, 1.3, .054, .15); break;
    }
  }

  function playback() {
    clearInterval(timer);
    clearTimeout(fadeTimer);
    if (!audio || audio.state === 'closed') return;
    if (enabled && !document.hidden) {
      audio.resume().catch(() => {});
      master.gain.setTargetAtTime(.38, audio.currentTime, .09);
      play();
      timer = setInterval(play, 300);
    } else {
      master.gain.setTargetAtTime(0, audio.currentTime, .014);
      const pause = () => audio.suspend().catch(() => {});
      if (document.hidden) pause();
      else fadeTimer = setTimeout(pause, 110);
    }
  }

  function enable(state, scene) {
    try {
      if (!audio || audio.state === 'closed') {
        audio = new (window.AudioContext || window.webkitAudioContext)();
        setup();
      }
      if (!enabled) {
        next = audio.currentTime + .13;
        lastCue = -1;
      }
      enabled = true;
      update(state, scene);
      playback();
    } catch {
      enabled = false;
      if (audio) audio.close().catch(() => {});
      audio = null;
    }
    return enabled;
  }

  function disable() {
    if (!enabled) return;
    enabled = false;
    hush();
    playback();
  }

  document.addEventListener('visibilitychange', playback);
  window.SilenceScore = {enable, disable, update, cue};
})();
