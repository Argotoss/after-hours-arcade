(() => {
  'use strict';

  // Fern, Bell, Coral and Iris share a D major pentatonic tuning.
  const pitches = [0, 4, 7, 9].map(step => 293.665 * 2 ** (step / 12));
  const accents = [1, .84, .93, .8, .97, .86, .9, .82];

  // The garden calls this factory from its first pointer or keyboard gesture.
  window.GardenVoices = function GardenVoices() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    let ctx;
    try { ctx = new Context(); }
    catch { return null; }

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.knee.value = 8;
    limiter.ratio.value = 5;
    limiter.attack.value = .003;
    limiter.release.value = .14;
    limiter.connect(ctx.destination);

    // A small stereo clearing. The first 18 ms stay clear for the seed attack.
    const buffer = (channels, seconds) =>
      ctx.createBuffer(channels, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    const space = buffer(2, .4);
    for (let side = 0; side < 2; side++) {
      const data = space.getChannelData(side);
      let soft = 0;
      for (let i = 0; i < data.length; i++) {
        const t = i / ctx.sampleRate - .018;
        if (t < 0) continue;
        soft = .68 * soft + .32 * (Math.random() * 2 - 1);
        data[i] = soft * Math.exp(-17 * t);
      }
    }
    const air = buffer(1, .24);
    const noise = air.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;

    let muted = false, output = null, room = null;
    function openChannel() {
      output = ctx.createGain();
      output.connect(limiter);
      room = ctx.createConvolver();
      room.buffer = space;
      const wet = ctx.createGain();
      wet.gain.value = .24;
      room.connect(wet);
      wet.connect(output);
    }

    function resume() {
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        return ctx.resume().catch(() => {});
      }
    }

    function stop() {
      if (!output) return;
      // Retire the entire room so an immediate replay can't revive its echoes.
      const old = output;
      const now = ctx.currentTime;
      old.gain.setValueAtTime(1, now);
      old.gain.linearRampToValueAtTime(0, now + .026);
      output = room = null;
      setTimeout(() => old.disconnect(), 80);
    }

    function mute(value) {
      muted = !!value;
      if (muted) stop();
    }

    function play(note, beat = 0, role = 'touch', guest = 0, win = false) {
      const hz = pitches[note];
      if (!hz || muted || ctx.state === 'closed') return;
      if (!output) openChannel();
      const now = ctx.currentTime;
      const reply = role === 'reply', touch = role === 'touch';
      const voice = ctx.createGain();
      voice.gain.value = touch ? .83 : accents[beat] || 1;
      let end = voice;
      if (ctx.createStereoPanner) {
        const pan = ctx.createStereoPanner();
        const position = (note - 1.5) * .14;
        pan.pan.setValueAtTime(role === 'gift' ? -.24 : position + (reply ? .23 : -.13), now);
        pan.pan.linearRampToValueAtTime(role === 'gift' ? .24 : position * .7, now + .55);
        voice.connect(pan);
        end = pan;
      }
      end.connect(output);
      end.connect(room);

      // Each partial has its own attack and damping, with a shared vocal vibrato.
      let vibrato;
      if (reply) {
        const lfo = ctx.createOscillator();
        lfo.frequency.value = [4.6, 7.3, 5.7][guest];
        vibrato = ctx.createGain();
        vibrato.gain.setValueAtTime(0, now);
        vibrato.gain.linearRampToValueAtTime([13, 19, 9][guest], now + .12);
        lfo.connect(vibrato);
        lfo.start(now);
        lfo.stop(now + .75);
      }
      function envelope(level, attack, length, start) {
        const amp = ctx.createGain();
        amp.gain.setValueAtTime(0, start);
        amp.gain.linearRampToValueAtTime(level, start + attack);
        amp.gain.exponentialRampToValueAtTime(level * .4, start + length * .39);
        amp.gain.exponentialRampToValueAtTime(.00001, start + length);
        amp.connect(voice);
        return amp;
      }
      function tone(freq, level, attack, length, bend = 0, delay = 0, type = 'sine') {
        const start = now + delay;
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.value = freq;
        osc.detune.setValueAtTime(bend, start);
        osc.detune.linearRampToValueAtTime(0, start + Math.min(.09, attack * 2.4));
        if (vibrato) {
          vibrato.connect(osc.detune);
          osc.detune.linearRampToValueAtTime([ -47, 86, 54 ][guest], start + length * .7);
        }
        osc.connect(envelope(level, attack, length, start));
        osc.start(start);
        osc.stop(start + length);
      }
      function breath(center, length) {
        const source = ctx.createBufferSource();
        source.buffer = air;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = center;
        filter.Q.value = 1.4;
        source.connect(filter);
        filter.connect(envelope(.027, .009, length, now));
        source.start(now, Math.random() * .025);
        source.stop(now + length);
      }

      if (role === 'gift') {
        // A rolled sixth chord with the chosen flower ringing above it.
        tone(pitches[0] / 2, .105, .028, .87);
        [0, 2, 1, 3].forEach((n, i) => {
          tone(pitches[n], .093, .015, .77, -12, i * .049);
        });
        tone(hz * 2, .047, .026, .69, -36, .21);
      } else if (reply) {
        breath(hz * 3, .19);
        if (guest === 0) {
          // Morrow hums under the tune, leaning up into a small sigh.
          tone(hz / 2, .135, .046, .64, -120, 0, 'triangle');
          tone(hz, .148, .052, .57, -86);
          tone(hz * 1.5, .038, .064, .45, -72);
        } else if (guest === 1) {
          // Pip answers on the bounce with a tiny octave hiccup.
          tone(hz, .184, .014, .31, -237, 0, 'triangle');
          tone(hz * 2, .084, .019, .22, -178);
          tone(hz * 2, .062, .013, .21, 166, .13);
        } else {
          // Vela's twin whistles open out into a questioning upward glide.
          tone(hz, .153, .037, .59, 92);
          tone(hz * 1.006, .073, .06, .55, -121);
          tone(hz * 2, .047, .072, .5, -235, .027);
        }
        if (win) tone(hz * 3, .018, .027, .39, -28, .067);
      } else {
        const length = touch ? .43 : .59;
        tone(hz, .196, .009, length, 23, 0, note === 2 ? 'triangle' : 'sine');
        breath(hz * 4, .078);
        if (note === 0) {
          tone(hz / 2, .086, .022, length, -26);
          tone(hz * 3.02, .039, .006, .14, 78);
        } else if (note === 1) {
          tone(hz * 2.012, .059, .005, .48);
          tone(hz * 4.07, .021, .004, .23);
        } else if (note === 2) {
          tone(hz / 2, .062, .013, .32, 54);
          tone(hz * 2.97, .047, .008, .16, 199);
        } else {
          tone(hz * .994, .063, .04, length, -63);
          tone(hz * 2, .043, .048, .46, -23);
        }
      }
    }

    return { resume, mute, play, stop };
  };
})();
