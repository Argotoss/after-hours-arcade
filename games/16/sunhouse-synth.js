/* Sunhouse voices. The transport supplies the clock, context and destination. */
'use strict';
window.SunhouseSynth = (() => {
  const palettes = new WeakMap();
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  // Sine partials, starting at the fundamental. Keep the second harmonic of
  // the bass strong enough to carry the line through small speakers.
  function palette(c) {
    if (palettes.has(c)) return palettes.get(c);
    function wave(...partials) {
      const imag = Float32Array.of(0, ...partials);
      return c.createPeriodicWave(new Float32Array(imag.length), imag,
        {disableNormalization: true});
    }
    const noise = c.createBuffer(1, Math.ceil(c.sampleRate * .7), c.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 8723;
    for (let i = 0; i < data.length; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = seed / 1073741824 - 1;
    }
    const sounds = {
      noise,
      bass: wave(.97, .44, .23, .135, .095, .063, .049, .038, .028, .016, .009),
      brass: wave(.94, .42, .3, .215, .158, .126, .087, .055, .052, .037, .02, .012),
      tine: wave(1, .17, -.08, .045),
      silk: wave(1, .065, -.142, .027, .046, .016, -.013),
      string: wave(.9, .4, .27, .19, .145, .119, .097, .08, .06, .048, .042, .027),
      bow: wave(.55, .28, .115, .085, .047, .029, .021),
      skin: wave(1, .16, .066),
      wood: wave(.9, .24, -.1, .18, .07)
    };
    palettes.set(c, sounds);
    return sounds;
  }

  function create(c, destination, params) {
    const sounds = palette(c);
    const playing = new Map();
    const strips = {};
    let released = false;

    function gain(to, level) {
      const g = c.createGain();
      g.gain.value = level;
      g.connect(to);
      return g;
    }
    function pan(to, position) {
      const p = c.createStereoPanner();
      p.pan.value = clamp(position, -1, 1);
      p.connect(to);
      return p;
    }
    function filter(to, type, frequency, q) {
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = Math.min(frequency, c.sampleRate * .46);
      f.Q.value = q;
      f.connect(to);
      return f;
    }
    function lfo(rate) {
      const osc = c.createOscillator();
      // A printed loop ends on the same modulation phase it began with.
      const period = params.loopSeconds;
      osc.frequency.value = period ? Math.round(rate * period) / period : rate;
      osc.start(c.currentTime);
      return osc;
    }

    const gate = gain(destination, 1);
    const volume = gain(gate, params.volume);
    const compressor = c.createDynamicsCompressor();
    compressor.threshold.value = -12;
    compressor.knee.value = 10;
    compressor.ratio.value = 3.2;
    compressor.attack.value = .005;
    compressor.release.value = .18;
    compressor.connect(volume);
    const mix = filter(compressor, 'highshelf', 1520, 0);

    // Two short, oppositely drifting reflections give the ensemble width.
    // The dry centre stays in tune, even at maximum flutter.
    const drift = lfo(.37);
    const vibrato = lfo(4.83);
    const vibratoDepth = modulation(vibrato);
    const sway = modulation(drift);
    const room = filter(mix, 'lowpass', 4800, -3);
    const space = c.createGain();
    const reflections = [[.018, -.78, .154], [.029, .74, .138]].map(([time, side, level]) => {
      const tap = c.createDelay(.05);
      tap.delayTime.value = time;
      space.connect(tap);
      tap.connect(pan(gain(room, level), side));
      const depth = gain(tap.delayTime, 0);
      drift.connect(depth);
      return depth.gain;
    });

    // A dotted eighth followed by progressively darker stereo replies.
    // Feed forward only, so the echo has a finite tail in offline prints too.
    const wet = gain(mix, 0);
    const echo = filter(wet, 'lowpass', 3650, -3);
    // Store just the interval from the preceding tap in each delay line.
    let previous = space;
    const taps = [[.75, -.56, .46], [.25, .61, .245], [.5, .42, .16], [.75, -.36, .082]]
      .map(([beats, side, level], i) => {
        const delay = c.createDelay(2);
        previous.connect(delay);
        previous = delay;
        delay.connect(filter(pan(gain(echo, level), side), 'lowpass', 4200 / (1 + i * .55), -3));
        return {beats, delay};
      });

    // Post-fader sends keep muted tracks out of both the room and the echo.
    const air = filter(space, 'highpass', 245, -3);
    const ranges = {
      call: [740, 9200, .87], answer: [1250, 12500, 1],
      chord: [490, 5700, .77], bass: [170, 1900, 0], drum: [3100, 16200, .16]
    };
    for (const [part, [low, high, send]] of Object.entries(ranges)) {
      const tone = filter(mix, 'lowpass', low, -1.5);
      const input = gain(tone, params.levels[part]);
      if (send) tone.connect(gain(air, send));
      if (part !== 'drum') sway.connect(tone.detune);
      strips[part] = {input, tone, low, high};
    }

    function modulation(source) {
      const node = c.createGain();
      source.connect(node);
      return node;
    }

    const targets = new Map();
    function set(next, at = c.currentTime, direct = true) {
      if (released) return;
      const now = Math.max(at, c.currentTime);
      function move(param, value, smooth = .018) {
        const last = targets.get(param);
        if (last && last.value === value && (!direct || last.time <= now)) return;
        if (!last) param.value = value;
        else {
          // A hand on a slider supersedes queued butterfly automation.
          if (direct && last.time > now) param.cancelScheduledValues(now);
          param.setTargetAtTime(value, now, smooth);
        }
        targets.set(param, {time:now, value});
      }
      const {bpm, light, flutter, dew, levels} = next;
      move(volume.gain, next.volume);
      move(mix.gain, (light - .55) * 5, .032);
      for (const [part, {input, tone, low, high}] of Object.entries(strips)) {
        move(input.gain, levels[part]);
        move(tone.frequency, Math.min(c.sampleRate * .46, low * (high / low) ** light), .032);
      }
      move(wet.gain, dew);
      for (const {beats, delay} of taps) {
        move(delay.delayTime, Math.min(2, beats * 60 / bpm), .075);
      }
      move(reflections[0], .00024 + .0021 * flutter, .055);
      move(reflections[1], -.00031 - .0025 * flutter, .055);
      move(sway.gain, flutter * 240, .045);
      move(vibratoDepth.gain, 1.6 + flutter * 12, .04);
    }
    set(params);

    // Track scheduled sources too. A stop during lookahead must silence notes
    // whose start times have not yet arrived.
    function run(source, at, end, detach, offset) {
      playing.set(source, {at, end});
      source.onended = () => {
        playing.delete(source);
        source.disconnect();
        if (detach) detach();
      };
      if (offset === undefined) source.start(at);
      else source.start(at, offset);
      source.stop(end);
    }

    function oscillator(to, wave, pitch, cents = 0) {
      const osc = c.createOscillator();
      if (wave) osc.setPeriodicWave(wave);
      osc.frequency.value = pitch;
      osc.detune.value = cents;
      osc.connect(to);
      return osc;
    }

    // Linear attack, then exponential segments specified relative to the
    // peak. Finish at true zero before stopping the source.
    function contour(to, at, peak, attack, duration, points = []) {
      const amp = gain(to, 0);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(peak, at + attack);
      for (const [time, level] of points) {
        amp.gain.exponentialRampToValueAtTime(peak * level, at + time);
      }
      amp.gain.exponentialRampToValueAtTime(peak * .0007, at + duration);
      amp.gain.linearRampToValueAtTime(0, at + duration + .004);
      return amp;
    }

    function strike(to, t, wave, f, level, attack, duration, bend = 0) {
      const amp = contour(to, t, level, attack, duration);
      const osc = oscillator(amp, wave, f);
      if (bend) {
        osc.detune.setValueAtTime(bend, t);
        osc.detune.setTargetAtTime(0, t, .012);
      }
      run(osc, t, t + duration + .006);
    }

    function breath(to, t, level, center, q, attack, duration, offset, type = 'bandpass') {
      const amp = contour(to, t, level, attack, duration);
      const source = c.createBufferSource();
      source.buffer = sounds.noise;
      source.connect(filter(amp, type, center, q));
      run(source, t, t + duration + .006, null, offset);
    }

    function bass(to, t, f, length, v) {
      const hold = Math.max(.058, length * .92);
      const duration = hold + .165;
      const amp = contour(to, t, .325 * v, .006, duration,
        [[Math.min(.135, hold * .66), .76], [hold, .46]]);
      const low = filter(amp, 'lowpass', f * 3, 1.65);
      low.frequency.setValueAtTime(2.4 * f + 65, t);
      low.frequency.exponentialRampToValueAtTime(f * (5 + 6 * v) + 115, t + .012);
      low.frequency.setTargetAtTime(1.7 * f + 72, t + .012, .045 + .042 * v);
      const osc = oscillator(low, sounds.bass, f);
      osc.detune.setValueAtTime(52 * v, t);
      osc.detune.setTargetAtTime(0, t, .015);
      run(osc, t, t + duration + .006);
    }

    function call(to, t, f, length, v) {
      const hold = Math.max(.082, length);
      const duration = hold + .34;
      const amp = contour(to, t, .221 * v, .032 - .018 * v, duration,
        [[Math.min(.145, hold * .72), .82], [hold, .61]]);
      // The lip opens just behind the mallet. A soft upward scoop settles
      // before vibrato enters, so short calls stay clear and almost straight.
      const bell = filter(amp, 'lowpass', f + 180, 1.25);
      bell.frequency.setValueAtTime(f * 1.2 + 155, t);
      bell.frequency.exponentialRampToValueAtTime(f * (2.6 + 2.85 * v) + 230, t + .048);
      bell.frequency.setTargetAtTime(f * 1.9 + 270, t + .048, .098);
      const body = oscillator(bell, sounds.brass, f);
      body.detune.setValueAtTime(-34 + 13 * v, t);
      body.detune.linearRampToValueAtTime(3, t + .054);
      body.detune.setTargetAtTime(0, t + .054, .061);
      const lip = gain(body.detune, 0);
      lip.gain.setTargetAtTime(1, t + .105, .094);
      vibratoDepth.connect(lip);
      run(body, t, t + duration + .006, () => vibratoDepth.disconnect(lip));
      strike(to, t, sounds.tine, 2.006 * f, .071 * v * v, .004, Math.min(.61, hold + .16), 14);
      breath(to, t, .041 * v, 1300 + 1.8 * f, .85, .013, .116, .13 * v);
    }

    function answer(to, t, f, length, v) {
      const hold = Math.max(.082, length * .88);
      const duration = hold + .46;
      const amp = contour(to, t, .193 * v, .008, duration,
        [[Math.min(.125, hold * .66), .56], [hold, .26]]);
      const body = oscillator(amp, sounds.silk, f);
      body.detune.setValueAtTime(12, t);
      body.detune.setTargetAtTime(-1.5, t, .046);
      run(body, t, t + duration + .006);
      // A quiet, slightly stretched octave and a slower exhale.
      strike(to, t, null, f * 2.017, .057 * v * v, .0035, Math.min(.48, hold + .14));
      breath(to, t, .078 * v, 2700 + f * 1.15, 1.45, .016, .24, .21 + .12 * v);
    }

    function chord(t, notes, length, v, position) {
      const hold = Math.max(.16, length);
      const duration = hold + .69;
      const level = .061 * v * Math.sqrt(3 / notes.length);
      const attack = Math.min(hold * .53, .21 - .089 * v);
      notes.forEach((midi, i) => {
        const side = notes.length === 1 ? 0 : (2 * i / (notes.length - 1)) - 1;
        const start = t + .009 * i;
        const out = pan(strips.chord.input, position + .35 * side * (1 - Math.abs(position)));
        const amp = contour(out, start, level, attack, duration, [[hold, .72]]);
        const f = hz(midi);
        const color = filter(amp, 'lowpass', f * 1.6 + 265, -.5);
        color.frequency.setValueAtTime(f * 1.6 + 265, start);
        color.frequency.exponentialRampToValueAtTime(f * 4 + 640, start + attack * 1.4);
        color.frequency.setTargetAtTime(f * 2.15 + 430, start + attack * 1.4, .39);
        const end = start + duration + .006;
        run(oscillator(color, sounds.string, f, -3.2 + side), start, end);
        run(oscillator(color, sounds.bow, f, 4.7 - side * 1.8), start, end);
      });
    }

    function drum(to, t, kind, length, v) {
      // The score owns swing. Keep the downbeat exact and let the lighter
      // strokes lean back a few milliseconds behind their first transient.
      const layback = .003 + (1 - v) * .007;
      const grain = .18 * v;
      switch (kind) {
        case 'kick': {
          const amp = contour(to, t, .432 * v, .003, .42, [[.047, .86], [.117, .44]]);
          const skin = oscillator(amp, sounds.skin, 52);
          skin.frequency.setValueAtTime(116 + 47 * v, t);
          skin.frequency.exponentialRampToValueAtTime(77, t + .017);
          skin.frequency.exponentialRampToValueAtTime(52, t + .072);
          skin.frequency.exponentialRampToValueAtTime(46, t + .31);
          run(skin, t, t + .426);
          breath(to, t, .129 * v * v, 1280, .74, .0015, .045, grain);
          break;
        }
        case 'rim':
          strike(to, t, sounds.wood, 318, .134 * v, .002, .173, 163);
          strike(to, t + layback, null, 559, .071 * v, .0018, .108, 61);
          breath(to, t + layback, .212 * v, 1860 + 520 * v, .84, .0025, .137, grain);
          break;
        case 'hat':
          breath(to, t, .082 * v, 8430, 1.8, .0015, .044, grain);
          breath(to, t + layback, .142 * v, 5720 + 800 * v, -4, .003,
            .105 + Math.min(.13, length * .31), .23 + grain, 'highpass');
          break;
        case 'seed':
          strike(to, t, sounds.wood, 824, .052 * v, .002, .07, -117);
          breath(to, t, .145 * v, 3590, 1.1, .003, .083, grain);
          breath(to, t + .026 + layback, .093 * v, 2780, 1.5, .004, .096, .24 + grain);
          break;
      }
    }

    function play({type, midi, notes, drum: kind, at, length, velocity, pan: position = 0}) {
      if (released || !strips[type] || !(velocity > 0) || !(length >= 0)) return;
      const t = Math.max(c.currentTime, at);
      const v = velocity ** .84;
      if (type === 'chord') {
        if (notes?.length) chord(t, notes, length, v, position);
        return;
      }
      const out = pan(strips[type].input, position);
      switch (type) {
        case 'call': call(out, t, hz(midi), length, v); break;
        case 'answer': answer(out, t, hz(midi), length, v); break;
        case 'bass': bass(out, t, hz(midi), length, v); break;
        case 'drum': drum(out, t, kind, length, v); break;
      }
    }

    function release(immediate = false) {
      if (released) return;
      released = true;
      function disconnect() {
        gate.disconnect();
        drift.onended = null;
        drift.disconnect();
        vibrato.disconnect();
        vibratoDepth.disconnect();
        space.disconnect();
        for (const {delay} of taps) delay.disconnect();
        taps.length = 0;
        targets.clear();
        for (const source of playing.keys()) {
          source.onended = null;
          source.disconnect();
        }
        playing.clear();
      }
      if (c.state === 'closed') {
        disconnect();
        return;
      }
      const now = c.currentTime;
      const stop = now + .034;
      gate.gain.setValueAtTime(1, now);
      gate.gain.linearRampToValueAtTime(0, stop);
      for (const [source, {at, end}] of playing) {
        if (at >= now) source.stop(now);
        else if (end > stop) source.stop(stop);
      }
      // Use the audio clock for teardown, including on an offline context.
      // No wall-clock callback is needed while the context is suspended.
      if (!immediate && c.state === 'running') drift.onended = disconnect;
      else disconnect();
      vibrato.stop(stop);
      drift.stop(stop + .005);
    }

    return {set, setAt:(next,time)=>set(next,time,false), play, release};
  }
  return {create};
})();
