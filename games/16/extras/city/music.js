"use strict";

// The score and the animation share one clock, in eighth notes. No audio
// context, timer or sound is created until Play is pressed.
const NightMusic = (() => {
  const tones = [62, 64, 66, 69, 71];
  const names = ["D", "E", "F sharp", "A", "B"];
  const midi = n => 440 * 2 ** ((n - 69) / 12);
  const chords = [
    [38, 54, 57, 61], [35, 50, 54, 57],
    [31, 47, 54, 57], [33, 49, 52, 59],
    [35, 50, 54, 57], [33, 49, 52, 57],
    [31, 47, 50, 54], [33, 47, 52, 57]
  ];
  function create(getScore, onBeat, onState) {
    let audio, master, noise, gate, playing = false, pending = false;
    let timer, idle, generation = 0, volume = .65, tempo = 76;
    let start = 0, cursor = 0, next = 0;
    const length = () => 30 / tempo;
    const position = () => playing ? cursor + Math.max(0, audio.currentTime - start) / length() : cursor;
    function gain(value) {
      const node = audio.createGain();
      node.gain.value = value;
      return node;
    }
    function init() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      audio = new Audio({latencyHint: "interactive"});
      master = gain(volume * .84);
      const limiter = audio.createDynamicsCompressor();
      limiter.threshold.value = -15;
      limiter.knee.value = 10;
      limiter.ratio.value = 6;
      limiter.attack.value = .008;
      limiter.release.value = .27;
      master.connect(limiter).connect(audio.destination);
      noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .19), audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0; i<data.length; i++) data[i] = Math.random()*2 - 1;
    }
    // A gate belongs to one run. Fading the old gate silences even voices
    // already scheduled ahead of a fast pause, restart or empty map.
    function openGate() {
      const dry = gain(1), wet = gain(1), echo = gain(.20);
      dry.connect(master); wet.connect(master);
      // Route the filtered repeats through the same fade as this run.
      const delay = audio.createDelay(1), filter = audio.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 2400; filter.Q.value = .3;
      delay.delayTime.value = .485;
      wet.connect(delay).connect(filter).connect(echo).connect(master);
      filter.connect(gain(.26)).connect(delay);
      gate = {dry, wet, echo, filter};
    }
    function closeGate() {
      if (!gate) return;
      const old = gate;
      gate = null;
      for (const bus of [old.dry, old.wet, old.echo]) {
        bus.gain.setTargetAtTime(0, audio.currentTime, .009);
      }
      setTimeout(() => Object.values(old).forEach(node => node.disconnect()), 90);
    }
    function panTo(dest, amount) {
      if (!audio.createStereoPanner) return dest;
      const pan = audio.createStereoPanner();
      pan.pan.value = amount;
      pan.connect(dest);
      return pan;
    }
    function envelope(dest, t, level, attack, duration) {
      const node = gain(0);
      node.gain.setValueAtTime(0, t);
      node.gain.linearRampToValueAtTime(level, t + attack);
      node.gain.exponentialRampToValueAtTime(.00005, t + duration);
      node.connect(dest);
      return node;
    }
    function partial(dest, t, hz, level, attack, duration, type = "sine", endHz) {
      const wave = audio.createOscillator();
      wave.type = type;
      wave.frequency.setValueAtTime(hz, t);
      if (endHz) wave.frequency.exponentialRampToValueAtTime(endHz, t + .079);
      wave.connect(envelope(dest, t, level, attack, duration));
      wave.start(t); wave.stop(t + duration + .01);
    }
    function key(t, pitch, voice, x, velocity = 1) {
      const hz = midi(tones[pitch]);
      const dest = panTo(gate.wet, (x-.5)*.8);
      // Blend a fundamental with a few quiet, quickly decaying overtones.
      const voices = [
        [[1,.092,.012,2.7], [2.002,.021,.005,.76], [3.01,.006,.003,.43], [.998,.019,.022,2.1]],
        [[1,.083,.005,1.42], [3.986,.013,.002,.22], [2,.008,.003,.43], [.5,.023,.012,1.3]],
        [[1,.066,.015,3.8], [2.008,.016,.006,1.8], [3.002,.008,.004,.95], [4.15,.003,.003,.65]]
      ];
      for (const [multiple, level, attack, decay] of voices[voice]) {
        partial(dest, t, hz * multiple, level * velocity, attack, decay);
      }
    }
    function bass(t, pitch, duration, velocity) {
      const hz = midi(pitch);
      const body = gain(0);
      const end = t + duration;
      body.gain.setValueAtTime(0, t);
      body.gain.linearRampToValueAtTime(.162*velocity, t+.063);
      body.gain.linearRampToValueAtTime(.096*velocity, t+duration*.51);
      body.gain.exponentialRampToValueAtTime(.0001, end);
      body.connect(gate.dry);
      for (const [multiple, level, type] of [[1,1,"sine"], [2,.26,"triangle"], [3,.074,"sine"]]) {
        const osc = audio.createOscillator();
        osc.type = type;
        osc.frequency.value = hz * multiple;
        osc.connect(gain(level)).connect(body);
        osc.start(t); osc.stop(end+.01);
      }
    }
    function drum(t, type, x, accent) {
      const dest = panTo(gate.dry, (x-.5)*.65);
      if (type === 0) {
        partial(dest,t,138,.12*accent,.003,.49,"sine",52);
        partial(dest,t,820,.014*accent,.002,.045,"triangle",390);
      } else if (type === 1) {
        partial(dest,t,435,.043*accent,.001,.155,"sine",315);
        partial(dest,t,862,.016*accent,.002,.105);
      } else {
        const src = audio.createBufferSource(), filter = audio.createBiquadFilter();
        filter.type = "highpass"; filter.frequency.value = 5700;
        src.buffer = noise;
        src.connect(filter).connect(envelope(dest, t, .030*accent, .002, .14));
        src.start(t); src.stop(t+.15);
      }
    }
    function scoreStep(step, t) {
      const {routes, notes, crossings} = getScore();
      if (!routes.length) return;
      const events = {step, stops: [], hits: [], bass: -1};
      const phrase = step%32, bar = Math.floor(step/8);
      const chord = chords[Math.floor(bar/2)%chords.length];
      // Trains take turns carrying the low voice. Keep it monophonic even
      // when the map is full, leaving some air at the end of each bar.
      if (step%8 === 0 || step%16 === 13 || step%32 === 6) {
        const main = step%8 === 0;
        events.bass = (bar + (main ? 0 : 1)) % routes.length;
        bass(t, chord[0] + (main ? 0 : (bar%3 === 1 ? 12 : 7)), length()*(main ? 6.9 : 2.3), main ? 1 : .63);
        if (step%16 === 0) {
          for (let i=1;i<4;i++) partial(gate.wet, t+.047*i, midi(chord[i]), .025, .48+i*.11, length()*17, "sine");
        }
      }
      const played = new Set();
      function chime(stop, route, velocity) {
        events.stops.push(stop);
        const pitch = notes[stop];
        if (played.size >= 2 || played.has(pitch)) return;
        played.add(pitch);
        key(t, pitch, route.voice, stop / 10, velocity);
      }
      for (const r of routes) {
        const phase = (step+r.offset)%(2*r.duration);
        if (phase === 0 || phase === r.duration) chime(phase ? r.to : r.from, r, .9);
      }
      // A few off-beat answers from the windows of the next station.
      if (!played.size && [0,3,6,8,11,14,16,18,21,24,27,30].includes(phrase)) {
        const r = routes[(Math.floor(step/3) + Math.floor(bar/4)) % routes.length];
        const outward = (step+r.offset)%(2*r.duration) < r.duration;
        chime(outward ? r.to : r.from, r, .55 + .07*((step*5+bar)%4));
      }
      const struck = new Set();
      for (let index=0;index<crossings.length;index++) {
        const crossing = crossings[index];
        const hit = crossing.passes.some(({route, at}) => {
          const phase = (step+route.offset)%(route.duration*2);
          return Math.min(phase, 2*route.duration-phase) === at;
        });
        if (!hit) continue;
        events.hits.push(index);
        const type = (index + (bar%8 === 7 ? 1 : 0))%3;
        if (struck.size < 2 && !struck.has(type)) {
          struck.add(type);
          drum(t, type, crossing.x / Math.max(1, window.innerWidth), step%2 ? .72 : 1);
        }
      }
      onBeat(events);
    }
    function tick() {
      if (!playing) return;
      const now = audio.currentTime, pos = position();
      // Skip past expired notes after a throttled or interrupted audio clock.
      if (pos - next > .25) next = Math.ceil(pos);
      while (start + (next - cursor) * length() < now + .115) {
        scoreStep(next, Math.max(now+.004, start + (next - cursor) * length()));
        next++;
      }
    }
    function begin() {
      clearInterval(timer);
      closeGate(); openGate();
      start = audio.currentTime + .045;
      next = Math.ceil(cursor);
      playing = true;
      tick(); timer = setInterval(tick, 32);
      onState();
    }
    async function play() {
      if (playing || pending) return;
      const token = ++generation;
      pending = true;
      clearTimeout(idle);
      try {
        if (!audio) init();
        if (audio.state !== "running") await audio.resume();
        if (token !== generation || document.hidden) return;
        begin();
      } finally {
        if (token === generation) pending = false;
      }
    }
    function pause(reset=false) {
      generation++;
      pending = false;
      cursor = reset ? 0 : position();
      playing = false; clearInterval(timer);
      closeGate();
      // Give the output fade time to finish before suspending the device.
      clearTimeout(idle);
      if (audio) idle = setTimeout(() => {
        if (!playing && !pending && audio.state === "running") audio.suspend().catch(() => {});
      }, 120);
      onState();
    }
    return {
      play, pause, position, get running() { return playing || pending; },
      restart() { cursor=0; if (playing) begin(); else onState(); },
      tempo(value) {
        if (playing) { cursor = position(); start = audio.currentTime; }
        tempo = value;
      },
      volume(value) {
        volume = value;
        if (audio) master.gain.setTargetAtTime(value*.84, audio.currentTime, .018);
      },
      preview(stop, note, voice) {
        if (playing) key(audio.currentTime+.008, note, voice, stop / 10, .68);
      }
    };
  }
  return {create, names};
})();
