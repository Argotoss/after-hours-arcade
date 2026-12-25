(function () {
  "use strict";

  // The pitches and spacing give each railway its own little station call.
  const routes = [
    { root: 293.66, notes: [0, 4, 7, 14, 12], beats: [0, .14, .28, .52, .70], speed: .96 },
    { root: 220.00, notes: [0, 7, 15, 14, 12], beats: [0, .22, .39, .66, .86], speed: .81 },
    { root: 349.23, notes: [0, 7, 2, 9, 12], beats: [0, .11, .33, .45, .62], speed: 1.09 }
  ];
  // Length in seconds, then indices into the route's melody.
  const cues = {
    select: [.48, [0]], enter: [1.12, [0, 1, 2]], leave: [.88, [2, 0]],
    move: [.17], undo: [.29], solve: [1.78, [0, 1, 2, 3, 4]],
    run: [.68], stamp: [.31], depart: [1.28, [0, 2]],
    arrive: [1.64, [2, 3, 1, 4]], ticket: [.44]
  };
  const rate = 24000;
  const turn = 2 * Math.PI;
  const clips = new Map();
  const voices = new Map();
  let context, output, track, carriage, opening;
  let enabled = false;
  let paused = false;
  let speed = 1;

  // Render each short cue once. Even a full melody needs only one playing source.
  function tone(data, time, length, hz, level, attack = .012) {
    const start = Math.round(rate * time);
    const count = Math.min(data.length - start, Math.round(rate * length));
    const decay = Math.exp(-6.5 / count);
    const step = turn * hz / rate;
    for (let i = 0; i < count; i++) {
      data[start + i] += Math.sin(step * i) * level * Math.min(1, i / (rate * attack));
      level *= decay;
    }
  }

  function brush(data, time, length, level, brightness, attack = .003) {
    const start = Math.round(rate * time);
    const count = Math.min(data.length - start, Math.round(rate * length));
    const decay = Math.exp(-5.5 / count);
    let air = 0;
    for (let i = 0; i < count; i++) {
      air += brightness * (2 * Math.random() - 1 - air);
      data[start + i] += air * level * Math.min(1, i / (rate * attack));
      level *= decay;
    }
  }

  function knock(data, time, hz, level) {
    tone(data, time, .115, hz, level, .0015);
    tone(data, time, .048, hz * 2.67, level * .33, .001);
    brush(data, time, .043, level * 1.3, .46, .001);
  }

  function makeTrack() {
    const buffer = context.createBuffer(1, rate * 10, rate);
    const data = buffer.getChannelData(0);
    let wind = 0, body = 0;
    for (let i = 0; i < data.length; i++) {
      wind += .08 * (2 * Math.random() - 1 - wind);
      body += .018 * (wind - body);
      const swell = .82 + .18 * Math.sin(turn * i / data.length);
      const edge = Math.min(1, i / 1200, (data.length - 1 - i) / 1200);
      data[i] = (body * .058 + wind * .006) * swell * edge;
    }
    // Paired wheels over rail joints. Keep the second bogie farther away.
    for (let i = 0; i < 8; i++) {
      const time = i * 1.25 + .16;
      const level = i % 4 === 0 ? .013 : .009;
      knock(data, time, 119, level);
      knock(data, time + .139, 94, level * .72);
      knock(data, time + .62, 115, level * .46);
      knock(data, time + .76, 91, level * .32);
    }
    return buffer;
  }

  function makeClip(name, route) {
    const [length, notes] = cues[name];
    const buffer = context.createBuffer(1, Math.ceil(rate * length), rate);
    const data = buffer.getChannelData(0);
    switch (name) {
      case "select": knock(data, 0, 460, .032); break;
      case "enter": brush(data, 0, .36, .053, .14, .044); break;
      case "leave": knock(data, .06, 188, .035); break;
      case "move":
        knock(data, 0, 328, .039);
        knock(data, .038, 520, .022);
        break;
      case "undo":
        brush(data, 0, .21, .075, .19, .031);
        knock(data, .024, 495, .026);
        knock(data, .104, 243, .039);
        break;
      case "run":
        knock(data, 0, 166, .049);
        knock(data, .079, 265, .032);
        brush(data, .086, .56, .075, .16, .07);
        break;
      case "stamp":
        knock(data, 0, 110, .068);
        brush(data, .004, .09, .069, .33);
        knock(data, .137, 288, .026);
        break;
      case "depart": brush(data, 0, 1.18, .082, .13, .14); break;
      case "arrive": brush(data, 0, .68, .067, .22, .073); break;
      case "ticket":
        for (let i = 0; i < 4; i++) knock(data, i * .041, 404 - i * 36, .018);
        brush(data, .095, .32, .064, .39, .045);
        break;
    }
    if (notes) {
      const whistle = name === "depart";
      notes.forEach((note, i) => {
        const time = route.beats[i] + (whistle ? .085 : .012);
        const hz = route.root * Math.pow(2, route.notes[note] / 12);
        const level = whistle ? .028 : (i === 0 ? .041 : .035);
        tone(data, time, whistle ? 1 : .79, hz, level, whistle ? .095 : .013);
        tone(data, time, .42, hz * 2.006, level * .16, .018);
      });
    }
    return buffer;
  }

  function play(name, route) {
    if (!enabled || paused || !carriage) return;
    if (!Object.prototype.hasOwnProperty.call(cues, name)) return;
    if (context.state !== "running") {
      // The button can request a cue in the same gesture that unlocks audio.
      if (opening) opening.cue = [name, route];
      return;
    }
    const line = routes[route === 1 || route === 2 ? route : 0];
    // One musical phrase and one mechanical action can ring out together.
    const lane = cues[name][1] ? "music" : "action";
    const key = lane === "music" ? name + line.root : name;
    const previous = voices.get(lane);
    if (previous && previous.key === key && context.currentTime - previous.time < .035) return;

    const rolling = name === "depart" || name === "run";
    if (rolling || name === "arrive" || name === "enter" || name === "select" || name === "leave") {
      const target = line.speed * (rolling ? 1.24 : 1);
      if (target !== speed) carriage.playbackRate.setTargetAtTime(target, context.currentTime, .75);
      speed = target;
    }

    if (!clips.has(key)) clips.set(key, makeClip(name, line));
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = clips.get(key);
    if (lane === "action") source.playbackRate.value = .975 + Math.random() * .05;
    source.connect(gain);
    gain.connect(output);
    const time = context.currentTime;
    if (previous) {
      previous.gain.gain.setTargetAtTime(0, time, .004);
      previous.source.stop(time === previous.time ? time : time + .024);
    }
    const voice = { key, time, source, gain };
    voices.set(lane, voice);
    source.onended = () => {
      gain.disconnect();
      if (voices.get(lane) === voice) voices.delete(lane);
    };
    source.start();
  }

  function quiet() {
    opening = null;
    if (!carriage) return;
    const ctx = context;
    const bus = output;
    const end = ctx.currentTime + (ctx.state === "running" ? .04 : 0);
    bus.gain.setTargetAtTime(0, ctx.currentTime, .006);
    for (const voice of voices.values()) voice.source.stop(end);
    voices.clear();
    // Let the fade finish, but never suspend a subsequent opt-in.
    carriage.onended = () => {
      bus.disconnect();
      if (!carriage && ctx.state === "running") ctx.suspend?.()?.catch(() => {});
    };
    carriage.stop(end);
    carriage = null;
  }

  function enable(on) {
    if (!on) {
      enabled = false;
      quiet();
      return false;
    }
    if (paused) return enabled;
    try {
      if (!context || context.state === "closed") {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return false;
        context = new Audio();
        carriage = null;
        voices.clear();
        track = makeTrack();
      }
      if (!carriage) {
        // A fresh output keeps a fast unmute from bringing back fading sounds.
        output = context.createGain();
        output.gain.value = 0;
        output.connect(context.destination);
        const loop = context.createBufferSource();
        loop.buffer = track;
        loop.loop = true;
        loop.playbackRate.value = speed;
        loop.connect(output);
        loop.start();
        carriage = loop;
        output.gain.setTargetAtTime(.72, context.currentTime, .038);
      }
      const request = {};
      opening = request;
      Promise.resolve(context.resume()).then(() => {
        if (opening !== request) return;
        opening = null;
        if (request.cue) play(...request.cue);
      }, () => {
        if (opening === request) enable(false);
      });
      enabled = true;
      return true;
    } catch {
      enabled = false;
      opening = null;
      carriage = null;
      voices.clear();
      context?.close?.()?.catch(() => {});
      context = null;
      return false;
    }
  }

  function pause(value) {
    paused = !!value;
    if (paused) quiet();
    else if (enabled) enable(true);
  }

  window.ParallaxSound = { enable, play, pause };
})();
