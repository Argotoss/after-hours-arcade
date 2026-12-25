/* Icebound Convoy. Every sound ends on the audio clock, including the echoes. */
(() => {
  'use strict';
  let ctx, staticBuffer, generation = 0;
  const active = new Set();

  function stop() {
    generation++;
    for (const source of active) {
      try { source.disconnect(); source.stop(); } catch {}
    }
    active.clear();
  }

  function voice(source, output, t, length, level, attack, hold = 0) {
    const amp = ctx.createGain();
    output.connect(amp).connect(ctx.destination);
    amp.gain.setValueAtTime(0,t);
    amp.gain.linearRampToValueAtTime(level,t+attack);
    if (hold) amp.gain.setValueAtTime(level,t+hold);
    amp.gain.exponentialRampToValueAtTime(.00005,t+length);
    active.add(source);
    source.onended = () => active.delete(source);
    source.start(t);
    source.stop(t+length);
  }

  function tone(t, hz, length, level, to = hz, type = 'sine', attack = .005, hold = 0) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+length);
    voice(osc,osc,t,length,level,attack,hold);
  }

  function wash(t, hz, to, length, level, attack = .005) {
    if (!staticBuffer) {
      staticBuffer = ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const data = staticBuffer.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
    }
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    source.buffer = staticBuffer;
    filter.type = 'bandpass';
    filter.Q.value = 2;
    filter.frequency.setValueAtTime(hz,t);
    filter.frequency.exponentialRampToValueAtTime(to,t+length);
    source.connect(filter);
    voice(source,filter,t,length,level,attack);
  }

  function bell(t, hz, level) {
    // Hum, strike and a slightly sharp, shorter rim resonance.
    tone(t,hz/2,1.55,level*.48);
    tone(t,hz,1.25,level);
    tone(t,hz*2.03,.62,level*.32);
    tone(t,hz*2.68,.37,level*.16);
  }

  const calls = {lark:[880,'.-..'], moth:[587,'--'], mercy:[659,'-.-']};
  function radio(t, hz, code) {
    wash(t,2450,950,.32,.052);
    let at = t+.035;
    for (const mark of code) {
      const key = mark === '-' ? .135 : .046;
      tone(at,hz,key+.027,.022,hz*.995,'triangle',.005,key);
      at += key+.044;
    }
    wash(at,1350,2900,.09,.037);
  }

  function score(cue, s) {
    const t = ctx.currentTime+.005;
    const [hz,code] = calls[s?.at] || [784,'..-'];
    switch (cue) {
      case 'signal':
        // South Haven's spoon on china, heard through ice. Twice, then once.
        tone(t,820,.17,.029,535);
        tone(t+.11,588,.28,.026,563);
        tone(t+.34,584,.38,.009,558,'sine',.018);
        for (const delay of [0,.11,.34]) tone(t+delay,1568,.13,.006);
        break;
      case 'reply':
        radio(t,hz,code);
        break;
      case 'open':
      case 'pack':
      case 'sealed': {
        wash(t,350,1250,.67,.085,.12);
        tone(t,145,.74,.025,106,'triangle',.09);
        if (cue !== 'open') {
          wash(t+.08,2650,510,.22,.092);
          tone(t+.09,470,.48,.022,221);
          tone(t+.2,173,.34,.031,88,'triangle');
        }
        if (cue === 'sealed') {
          tone(t+.25,247,.76,.032,605,'sine',.12);
          wash(t+.37,1100,115,.55,.13);
        }
        if (s && calls[s.at] && window.Convoy?.waiting?.(s)) radio(t+.32,hz,code);
        break;
      }
      case 'rescue':
        // The answering ship's carrier opens into a warm chord alongside.
        tone(t,hz,.34,.022,hz,'triangle',.015);
        tone(t+.08,294,.9,.047,294,'sine',.045);
        tone(t+.22,440,1.05,.034,440,'sine',.065);
        break;
      case 'repair':
        for (const hit of [t,t+.185]) {
          wash(hit,3200,850,.074,.115);
          tone(hit,185,.14,.05,110,'triangle');
          tone(hit,1127,.29,.017,1116);
          tone(hit,1673,.17,.009);
        }
        break;
      case 'home':
        bell(t,294,.046);
        bell(t+.29,392,.038);
        break;
      case 'end':
        if (s?.ending === 'all') {
          [294,392,494].forEach((note,i) => bell(t+i*.28,note,.042));
        } else if (s?.ending === 'some') {
          bell(t,294,.043);
        } else {
          tone(t,294,1.2,.038,220,'sine',.1);
          tone(t+.24,147,1.42,.044,98,'triangle',.14);
          tone(t+.7,584,.44,.009,558);
        }
        break;
    }
  }

  async function play(cue, s) {
    if (window.WinterSound?.on !== true) return stop();
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ctx) ctx = new Audio();
      if (ctx.state === 'closed') return;
      if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
        // A later gesture or stop() supersedes a pending unlock.
        const request = ++generation;
        await ctx.resume();
        if (request !== generation || window.WinterSound?.on !== true) return;
      }
      if (active.size > 28) stop(); // Bound overlapping tails during rapid input.
      score(cue,s);
    } catch { stop(); }
  }

  window.ConvoyAudio = {play,stop};
})();
