/* Backstage · The catalogue plays entirely on the local audio clock. */
(() => {
  'use strict';

  const major = [0, 2, 4, 5, 7, 9, 11];
  const minor = [0, 2, 3, 5, 7, 8, 10];
  // In catalogue order. Eight bars of scale degrees, an answer to the song's
  // melody (in semitones), and the melody's attacks across two bars of 4/4.
  const charts = [
    [minor, '13671347', [0,3,7,3,5,2,-2,2],     [0,3,6,10,16,19,22,26]], // Neon Bruise
    [minor, '14376437', [3,7,10,12,14,10,5,7],   [0,4,7,12,16,19,24,28]], // Slow Motion
    [major, '16454625', [5,9,12,9,7,2,4,2],      [0,2,6,9,16,19,22,26]], // Cheap Thrills
    [major, '14651645', [4,9,7,12,11,7,2,7],     [0,3,6,12,16,20,23,26]], // Turnstile Heart
    [minor, '17141767', [0,7,3,0,5,3,0,-2],      [0,2,4,7,16,18,21,24]], // Flood Warning
    [major, '45251525', [5,9,14,12,11,9,7,4],    [0,6,8,11,16,22,24,27]], // Half a Signal
    [major, '16454165', [9,7,5,4,2,7,11,9],      [0,3,8,12,16,19,22,28]], // Motorway Flowers
    [minor, '14671437', [3,0,7,10,5,2,5,-2],     [0,3,7,10,16,20,22,27]], // Bad Reception
    [major, '16451625', [5,9,12,16,14,11,9,7],   [0,2,6,10,16,22,24,27]], // Exit Signs
    [minor, '14171467', [0,3,7,5,10,5,2,-2],     [0,2,6,8,16,18,20,26]], // Locker 19
    [minor, '13641367', [0,7,12,15,17,12,10,5],  [0,6,9,12,16,19,24,26]], // Sunken Cinema
    [major, '16451645', [5,4,0,9,7,11,14,7],     [0,4,6,10,16,19,23,26]]  // Last Bus Home
  ];
  const grooves = {
    Grit: {kick:[0,6,8,11], bass:[0,3,6,8,10,12,14], strum:[0,6,8,12],
      reply:[0,2,6,11,16,19,22,28], swing:.025, gate:.68, tail:.14},
    Haze: {kick:[0,10], bass:[0,7,10], strum:[0],
      reply:[2,6,8,11,16,22,24,28], swing:.17, gate:.85, tail:.54},
    Hook: {kick:[0,6,10], bass:[0,4,6,10,14], strum:[0,6,10],
      reply:[0,3,6,10,16,18,22,26], swing:.08, gate:.75, tail:.22}
  };
  const clamp = n => Math.max(0, Math.min(1, n));
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const ceiling = .32;
  let engine, master, transport;
  let level = .6;

  // Build the harmonic spectra and the shared drum noise only after opt-in.
  function instruments(ctx) {
    const wave = partials => ctx.createPeriodicWave(
      new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return {
      ctx, noise,
      bass: wave([1,.42,.18,.07,.05]),
      fuzz: wave([1,.22,.52,.11,.29,.07,.15,.06,.085,.02,.04]),
      felt: wave([1,.24,.055,.09,.025]),
      chime: wave([1,.34,.12,.19,.04,.05,.01,.035]),
      Grit: wave([1,.54,.39,.2,.16,.12,.05,.075,.035,.04]),
      Haze: wave([1,.14,.05,.028,0,0,.026]),
      Hook: wave([1,.18,.3,.04,.12,.065,.035,.025])
    };
  }

  function enable() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    try {
      if (!engine || engine.ctx.state === 'closed') {
        stop();
        engine = instruments(new Context());
        master = null;
      }
      const {ctx} = engine;
      if (!master) {
        master = ctx.createGain();
        master.gain.value = level * ceiling;
        master.connect(ctx.destination);
      }
      // Keep the resume call inside the gesture, even on a quick off/on.
      ctx.resume?.()?.catch(() => {});
      return true;
    } catch {
      disable();
      return false;
    }
  }

  function volume(value) {
    if (!Number.isFinite(+value)) return;
    level = clamp(+value);
    if (!master) return;
    const gain = master.gain, now = engine.ctx.currentTime;
    const current = gain.value;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(current, now);
    gain.linearRampToValueAtTime(level * ceiling, now + .025);
  }

  function stop() {
    if (transport) transport();
    transport = null;
  }

  function disable() {
    if (master) master.disconnect();
    master = null;
    stop();
    if (engine && engine.ctx.state !== 'closed') engine.ctx.suspend?.()?.catch(() => {});
  }

  function play(song, options = {}) {
    stop();
    if (!master || !song || !charts[song.id]) return;
    const {ctx, noise} = engine;
    const {style, root, power, lead, melody, bpm} = song;
    const {live = false, score = 50, scene = 'basement', step = 0} = options;
    const [scale, changes, answer, head] = charts[song.id];
    const groove = grooves[style], grit = style === 'Grit', haze = style === 'Haze';
    const energy = live ? clamp(.17 + .53 * clamp(score / 100) + .09 * step + .025 * power)
      : .21 + .045 * power;
    const beat = 60 / bpm, tick = beat / 4;
    const coast = scene === 'coast', club = scene === 'downtown';
    const voices = new Set();
    let stopped = false;

    // Each performance owns its entire signal path, including the echo tails.
    const mix = ctx.createGain();
    mix.gain.value = .78 + .22 * energy;
    mix.connect(master);
    function pan(position) {
      const node = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      if (node.pan) node.pan.value = position;
      node.connect(mix);
      return node;
    }
    function filter(type, cutoff, output) {
      const node = ctx.createBiquadFilter();
      node.type = type;
      node.frequency.value = cutoff;
      node.Q.value = .7;
      if (output) node.connect(output);
      return node;
    }
    const solo = pan(.14), rhythm = pan(-.24);
    const hat = filter('highpass', club ? 7200 : 6100, pan(.28));
    const snare = filter('bandpass', grit ? 1900 : 2650, mix);
    const room = filter('lowpass', coast ? 2550 : club ? 4100 : 1650);
    solo.connect(room);
    rhythm.connect(room);
    snare.connect(room);
    // Two finite reflections. A tight concrete slap, dotted coastal repeats,
    // or a bright eighth-note bounce across the downtown stage.
    const taps = coast ? [beat * .75, beat * 1.5] : club ? [beat * .5, beat] : [.064,.113];
    taps.forEach((delay, i) => {
      const echo = ctx.createDelay(2), send = ctx.createGain();
      echo.delayTime.value = delay;
      send.gain.value = (i ? .52 : 1) * (coast ? .24 : club ? .16 : .13) * (live ? 1 : .72);
      room.connect(echo);
      echo.connect(send);
      send.connect(pan(i ? .58 : -.58));
    });

    function strike(source, bus, at, peak, attack, hold, release) {
      const amp = ctx.createGain(), end = at + attack + hold + release;
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(peak, at + attack);
      if (hold) amp.gain.exponentialRampToValueAtTime(peak * .62, at + attack + hold);
      amp.gain.exponentialRampToValueAtTime(peak * .003, end);
      amp.gain.linearRampToValueAtTime(0, end + .005);
      source.connect(amp);
      amp.connect(bus);
      voices.add(source);
      source.onended = () => {
        source.disconnect();
        amp.disconnect();
        voices.delete(source);
        if (stopped && !voices.size) mix.disconnect();
      };
      if (source.buffer) source.start(at, Math.random() * .24);
      else source.start(at);
      source.stop(end + .006);
    }
    function note(bus, wave, key, at, peak, hold, tail, attack = .005, bend = 0) {
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(wave);
      osc.frequency.value = hz(key);
      if (bend) {
        osc.detune.setValueAtTime(bend, at);
        osc.detune.linearRampToValueAtTime(0, at + .055);
      }
      if (bus === solo && hold > .32) {
        // Ease into vibrato late in a held note, without a running LFO.
        const depth = lead === 'vox' ? 11 : 6;
        osc.detune.setValueAtTime(0, at + .18);
        for (let i = 1; .18 + i * .093 < hold; i++) {
          osc.detune.linearRampToValueAtTime(i % 2 ? depth : -depth, at + .18 + i * .093);
        }
        osc.detune.linearRampToValueAtTime(0, at + hold);
      }
      strike(osc, bus, at, peak, attack, hold, tail);
    }
    function air(bus, at, peak, tail) {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      strike(src, bus, at, peak, .002, 0, tail);
    }
    function drum(at, pitch, peak, tail) {
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(pitch * 2.7, at);
      osc.frequency.exponentialRampToValueAtTime(pitch, at + .046);
      strike(osc, mix, at, peak, .002, 0, tail);
    }

    const bassKey = degree => {
      const key = root + scale[degree];
      return key > 47 ? key - 12 : key;
    };
    const bars = Array.from(changes, (chord, i) => {
      const degree = +chord - 1, bass = bassKey(degree);
      // Close inversions keep the keys under the singer. Grit uses open fifths.
      const keys = grit ? [bass + 12, bass + 19] :
        (haze ? [0,2,4,6] : [0,2,4]).map(n => root + 12 + scale[(degree + n) % 7]);
      keys.sort((a, b) => a - b);
      return {bass, keys, next:bassKey(+changes[(i + 1) % 8] - 1)};
    });
    const guitar = grit ? engine.fuzz : haze ? engine.felt : engine.chime;
    const tune = engine[style], low = engine.bass;

    function perform(index, at) {
      const bar = Math.floor(index / 16) % 16, pos = index % 16;
      const {bass, keys, next} = bars[bar % 8];
      const lean = bar === 8 || bar === 9;
      const lift = bar % 8 >= 4 || (live && step === 2);
      const fill = bar % 4 === 3 && pos >= 12;
      const drumBreak = bar % 8 === 7 && pos >= 12;
      const push = energy + (lift ? .18 : 0) - (lean ? .4 : 0);
      const accent = pos % 4 === 0;

      if (groove.kick.includes(pos) || (pos === 14 && push > .72 && !fill) ||
          (club && !grit && pos === 8 && !lean)) {
        drum(at, grit ? 51 : 56, accent ? .49 : .36, haze ? .34 : .26);
      }
      if ((pos === 4 || pos === 12) && (!lean || pos === 12)) {
        const hit = at + (grit ? .004 : .013);
        drum(hit, 176, .18, .135);
        air(snare, hit, haze ? .29 : .39, grit ? .22 : .17);
        if (club || push > .72) air(snare, hit + .023, .16, .14);
      }
      if (lead === 'drums' && !lean && pos === (bar % 2 ? 7 : 9)) {
        air(snare, at + .008, .11, .073);
      }
      if (fill && pos > 12 && (pos === 14 || push > .62 || lead === 'drums')) {
        drum(at, 166 - (pos - 12) * 22, .21, .17);
      }
      if (!lean && (pos % 2 === 0 || (push > .78 && pos % 4 === 3))) {
        const open = pos === 14 && !fill && (lift || live);
        air(hat, at, open ? .094 : pos % 2 ? .032 : accent ? .052 : .078, open ? .24 : .071);
      }
      if (live && !pos && bar % 4 === 0) air(hat, at, .13, .68);

      if (!drumBreak && (groove.bass.includes(pos) || (pos === 14 && (lead === 'bass' || push > .59)))) {
        let key = bass;
        if (pos === 14 && (fill || lead === 'bass')) key = next + (bass > next ? 1 : -1);
        else if (pos === 6 || pos === 7) key += bar % 2 ? 12 : 7;
        else if (pos === 10 && lift) key += 12;
        const hold = haze ? (pos ? 2 : 5) : accent ? 1.48 : 1.1;
        const weight = (lead === 'bass' ? .31 : .26) * (accent ? 1 : .84);
        note(mix, low, key, at + .007, weight, tick * hold, .13, .006, -14);
      }

      if (!lean && !drumBreak && (groove.strum.includes(pos) || (push > .66 && pos === (haze ? 10 : 14)))) {
        const gate = haze ? (pos ? 4 : 10) : grit ? (accent ? 2.7 : 1) : (pos ? 1.35 : 3.8);
        keys.forEach((key, i) => {
          const stroke = accent ? i : keys.length - 1 - i;
          const strength = (grit ? .103 : haze ? .062 : .079) * (accent ? 1 : .78);
          note(rhythm, guitar, key + (i % 2 ? .04 : -.04), at + stroke * .009,
            strength, gate * tick, haze ? .67 : .18, haze ? .093 : .006);
        });
      }

      const replying = bar % 4 >= 2, rhythmMap = replying ? groove.reply : head;
      const n = rhythmMap.indexOf(index % 32);
      if (n < 0) return;
      const offset = (replying ? answer : melody)[n];
      const key = root + 24 + offset;
      const span = (rhythmMap[n + 1] ?? 32) - rhythmMap[n];
      const hold = tick * span * groove.gate;
      const bend = n % 4 === 0 ? (lead === 'guitar' ? -68 : -22) : 0;
      const peak = (haze ? .156 : .192) * (n % 4 === 0 ? 1 : .84);
      note(solo, tune, key, at, peak, hold, groove.tail, haze ? .032 : .007, bend);
      if (!lean && (lift || push > .65) && (span >= 4 || lead === 'vox')) {
        // Double the guitar low, let the keys shimmer, sing Hook in thirds.
        let harmony = key + (grit ? -12 : 12);
        if (style === 'Hook') {
          const degree = scale.indexOf(offset % 12);
          harmony = key - scale[degree] + scale[(degree + 5) % 7] - (degree < 2 ? 12 : 0);
        }
        note(rhythm, guitar, harmony + .06, at + .021,
          .028 + .024 * energy, hold * .78, groove.tail, .035);
      }
    }

    // Timers only top up a short lookahead. AudioContext timestamps carry the
    // groove, and after a stalled main thread we skip missed notes in one go.
    const start = ctx.currentTime + .028;
    let index = 0;
    function queue() {
      const now = ctx.currentTime;
      if (start + index * tick < now - .03) index = Math.ceil((now - start) / tick);
      while (start + index * tick < now + .24) {
        const swing = index % 2 ? groove.swing * tick : 0;
        perform(index, start + index * tick + swing);
        index++;
      }
    }
    queue();
    const timer = setInterval(queue, 80);
    transport = () => {
      clearInterval(timer);
      stopped = true;
      const now = ctx.currentTime, cut = now + .022;
      mix.gain.setValueAtTime(mix.gain.value, now);
      mix.gain.linearRampToValueAtTime(0, cut);
      for (const voice of voices) voice.stop(cut);
      if (!voices.size) mix.disconnect();
    };
  }

  window.BackstageSound = {enable, disable, play, stop, volume};
})();
