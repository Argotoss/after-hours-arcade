// The Away End — a little brass band, boots on the steps and a pea whistle.
const Sound = (() => {
  'use strict';

  // Two bars of call and response per line. Each character is an eighth
  // note, with a dash to hold the note and a dot for a rest.
  const tune = [
    [43,59,62,'B-ABD--.'], [50,57,66,'A--...GA'],
    [52,59,67,'B-.BDE-D'], [48,55,64,'G---....'],
    [43,59,62,'D-D.B-GA'], [50,57,66,'A-..D-..'],
    [48,55,64,'B-AGG--.'], [50,57,66,'A---....']
  ];
  const pitches = {G:67,A:69,B:71,D:74,E:76};
  const hz = note => 440 * 2 ** ((note - 69) / 12);
  let audio = null, match = false, pens = false;

  function play(source, at, length, volume, attack = .006, output = source) {
    const level = audio.ctx.createGain();
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(volume, at + attack);
    level.gain.linearRampToValueAtTime(volume * .6, at + length * .56);
    level.gain.linearRampToValueAtTime(0, at + length);
    output.connect(level);
    level.connect(audio.master);
    source.start(at);
    source.stop(at + length);
  }

  function tone(at, note, length, volume, voice = 'triangle', bend = 0) {
    const osc = audio.ctx.createOscillator();
    if (voice === 'brass') osc.setPeriodicWave(audio.brass);
    else osc.type = voice;
    osc.frequency.setValueAtTime(hz(note), at);
    if (bend) osc.frequency.exponentialRampToValueAtTime(hz(note + bend), at + length);
    play(osc, at, length, volume);
  }

  // One short noise sample supplies both the claps and the crowd swells.
  function noise(at, length, volume, centre, attack = .003) {
    const source = audio.ctx.createBufferSource(), filter = audio.ctx.createBiquadFilter();
    source.buffer = audio.noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centre * .72, at);
    filter.frequency.linearRampToValueAtTime(centre, at + attack);
    filter.frequency.exponentialRampToValueAtTime(centre * .65, at + length);
    filter.Q.value = .75;
    source.connect(filter);
    play(source, at, length, volume, attack, filter);
  }

  function music(step, at, unit) {
    const beat = step % 8, bar = Math.floor(step / 8) % 8;
    const [root, low, high, line] = tune[bar];
    const reply = step >= 64;
    if (beat === 0 || beat === 4) {
      tone(at, root + (beat ? 7 : 0), unit * 1.65, .115);
      if (match) tone(at, 47, .135, .12, 'sine', -16);
    }
    if (beat === 2 || beat === 6) {
      tone(at, low, unit * .72, .054);
      tone(at + .018, high, unit * .62, .046);
      if (match) {
        noise(at, .095, .115, 1450);
        noise(at + .024, .065, .085, 2450);
      }
    }
    const note = pitches[line[beat]];
    if (!note || (!match && reply && bar < 4)) return;
    let span = 1;
    while (line[beat + span] === '-') span++;
    const length = unit * (span - .16);
    tone(at, note - (reply ? 12 : 0), length, .073, 'brass');
    if (match && span >= 2) tone(at + .026, note - 12, length, .055, 'triangle', .12);
  }

  // Schedule against the audio clock. Skip a stall instead of replaying missed beats.
  function schedule() {
    if (!audio || document.hidden) return;
    const now = audio.ctx.currentTime, unit = match ? .24 : .3125;
    audio.next = Math.max(audio.next, now + .01);
    while (audio.next < now + .32) {
      if(pens){
        // The band drops out at the penalty spot. A pair of quiet boot taps
        // leaves room for the shot without running a second timer.
        if(audio.step%6===0)tone(audio.next,43,.16,.12,'sine',-13);
        if(audio.step%6===1)tone(audio.next,40,.11,.08,'sine',-9);
      }else music(audio.step, audio.next, unit);
      audio.step = (audio.step + 1) % 128;
      audio.next += unit;
    }
  }

  function whistle(at, length) {
    tone(at, 95, length, .067, 'sine', .7);
    tone(at, 95.35, length, .035, 'sine', .6);
  }

  function kick(at) {
    tone(at, 54, .145, .29, 'sine', -20);
    noise(at, .066, .22, 950);
  }

  function cue(name) {
    if (!audio || document.hidden) return;
    const t = audio.ctx.currentTime + .005;
    function riff(notes, gap, volume = .15) {
      notes.forEach((note,i) => {
        const hold = i === notes.length - 1 ? 2.6 : .88;
        tone(t + i * gap, note, gap * hold, volume, 'brass');
      });
    }
    switch (name) {
      case 'click': tone(t, 76, .046, .11, 'triangle', -5); break;
      case 'decision': riff([69,74], .085); break;
      case 'sign': riff([71,74,78,79], .068); break;
      case 'build':
        for (const offset of [0,.115]) {
          tone(t + offset, 53, .095, .19, 'triangle', -9);
          noise(t + offset, .056, .15, 1740);
        }
        tone(t + .23, 79, .25, .14);
        break;
      case 'kickoff': whistle(t, .265); kick(t + .3); break;
      case 'shot': kick(t); break;
      case 'goal':
        noise(t, 1.08, .35, 1150, .14);
        riff([67,71,74,79], .092, .19);
        break;
      case 'concede':
        noise(t, .64, .22, 590, .1);
        tone(t, 62, .48, .16, 'brass', -5);
        break;
      case 'march':
        for(const offset of [0,.16,.32,.64,.8]){
          tone(t+offset,44,.12,.19,'sine',-17);
          noise(t+offset,.12,.14,1470);
        }
        riff([62,67,71,74,71,79],.16,.135);
        break;
      case 'cup':
        whistle(t,.1);whistle(t+.19,.25);
        noise(t+.18,.97,.27,970,.12);
        riff([62,66,69,74],.14,.135);
        break;
      case 'upset':
        noise(t,1.15,.42,1270,.1);
        noise(t+.59,1.12,.31,680,.12);
        riff([67,67,71,74,76,74,79],.15,.16);
        for(const delay of [.15,.3,.6,.75,1.05]){
          tone(t+delay,39,.14,.21,'sine',-13);
          noise(t+delay,.09,.16,2020);
        }
        break;
      case 'whistle': whistle(t, .11); whistle(t + .18, .32); break;
      case 'win': riff([71,69,71,74,79], .12, .17); break;
      case 'loss': riff([64,62,59,52], .15, .12); break;
      case 'promotion':
        noise(t, 1.18, .32, 1320, .22);
        riff([67,71,74,79,78,79,83], .135, .17);
        tone(t + .81, 67, .46, .18, 'brass');
        break;
    }
  }

  function mute(session) {
    if (!session || session !== audio) return;
    audio = null;
    clearInterval(session.timer);
    document.removeEventListener('visibilitychange', visibility);
    session.master?.disconnect();
    session.ctx.close?.()?.catch(() => {});
  }

  function visibility() {
    const session = audio;
    if (!session) return;
    clearInterval(session.timer);
    session.timer = null;
    // A late rejection from a previous toggle must leave a new session alone.
    const change = document.hidden ? session.ctx.suspend() : session.ctx.resume();
    change?.catch(() => mute(session));
    if (!document.hidden) {
      schedule();
      session.timer = setInterval(schedule, 150);
    }
  }

  function toggle() {
    if (audio) {
      mute(audio);
      return false;
    }
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      const ctx = new Context();
      audio = {ctx, step:0, next:0, timer:null};
      audio.master = ctx.createGain();
      audio.master.gain.value = .29;
      audio.master.connect(ctx.destination);
      audio.brass = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0,1,.28,.24,0,.09]));
      audio.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.2), ctx.sampleRate);
      const samples = audio.noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      document.addEventListener('visibilitychange', visibility);
      visibility();
    } catch {
      mute(audio);
    }
    return !!audio;
  }

  return {toggle, enabled: () => !!audio, cue, scene: name => { pens = name === 'pens'; match = pens || name === 'match'; }};
})();
