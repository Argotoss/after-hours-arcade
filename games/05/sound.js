/* A receiver with two independent voices: the station and the instrument. */
(function (root) {
  'use strict';
  const scale = [293.66, 349.23, 392, 440, 523.25]; // D minor pentatonic
  const cues = {
    select: [[0, 392, .075]],
    read:   [[0, 523.25, .10], [.052, 392, .13]],
    lock:   [[0, 440, .13], [.062, 659.26, .17]],
    solve:  [[0, 293.66, .32], [.075, 440, .28], [.15, 587.33, .25]]
  };
  const station = [], instrument = [];
  let context, enabled = false, paused = false, revision = 0, lastTune = -Infinity;
  const hidden = () => paused || root.document?.hidden;
  const unit = n => Math.max(0, Math.min(1, n || 0));

  async function enable() {
    const Audio = root.AudioContext || root.webkitAudioContext;
    if (!Audio || hidden()) return false;
    const request = ++revision;
    try {
      if (!context || context.state === 'closed') context = new Audio();
      await context.resume();
      // A late resume must never undo a mute or a tab change.
      if (request !== revision) return false;
      enabled = context.state === 'running' && !hidden();
      return enabled;
    } catch {
      if (request === revision) enabled = false;
      return false;
    }
  }

  function stop(voice) {
    for (const source of voice) {
      source.disconnect();
      source.stop();
    }
    voice.length = 0;
  }

  async function silence() {
    ++revision;
    stop(station);
    stop(instrument);
    lastTune = -Infinity;
    try {
      if (context && context.state !== 'closed') await context.suspend();
    } catch { /* The sources are already disconnected. */ }
  }
  function disable() { enabled = false; return silence(); }
  function suspend() { paused = true; return silence(); }
  async function resume() { paused = false; return enabled && enable(); }

  // Every partial has its own finite envelope, including the distant reply.
  function tone(voice, at, hz, length, level) {
    const source = context.createOscillator(), amp = context.createGain();
    source.frequency.value = hz;
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + Math.min(.014, length * .12));
    amp.gain.exponentialRampToValueAtTime(level * .015, at + length * .9);
    amp.gain.linearRampToValueAtTime(0, at + length);
    source.connect(amp);
    amp.connect(context.destination);
    source.start(at);
    source.stop(at + length);
    voice.push(source);
  }

  // A short acoustic reading of each non-radio instrument. The gap on
  // Ilex and the reverse order on Orra carry the same form as their plots.
  const calls={
    unlit:[[0,2],[1,2],[2,2],[6,2],[7,2]],
    tides:[[0,4],[1.75,3],[3,2],[3.75,1],[4.25,0]],
    reef:[[0,0],[1,1],[2,3],[3,4],[4,2]],
    kites:[[0,0],[1,4],[2,1],[3,3],[4,2]],
    glass:[[0,0],[.15,2],[.3,4],[3.5,1],[3.75,3]],
    salt:[[0,4],[2,4],[3,2],[3.5,1],[3.75,0]],
    kiln:[[0,0],[.85,2],[2.5,0],[3,3]]
  };
  function call(key,round=0){
    const motif=calls[key];
    if(!motif)return;
    const start=context.currentTime+.036,beat=.105;
    for(const [offset,i] of motif){
      const length=key==='unlit' ? .092 : key==='glass' ? .52 : key==='salt' ? .12 : .29;
      const base=scale[i]*((key==='reef'||key==='kiln') ? .5 : 1);
      const at=start+offset*beat;
      tone(station,at,base,length,.016);
      if(round>0)tone(station,at+.013,base*[1,1.5,2,2.5][Math.min(3,round)],length*.78,.006);
    }
  }

  function listen(system) {
    if (!enabled || hidden()) return;
    stop(station);
    if(context.state!=='running')return;
    if(system?.mind){call(system.mind,system.round);return;}
    if(system?.stage!=='active')return;
    const {id, texture, delay} = system;
    // 137 permutes the 320 signatures: 5 starts × 4 steps × 4 steps × 4 rhythms.
    const code = (id * 137 + 3) % 320, bits = Math.floor(code / 5);
    const a = code % 5;
    const b = (a + 1 + (bits & 3)) % 5;
    const c = (b + 1 + ((bits >> 2) & 3)) % 5;
    const beat = .123, second = (bits & 16) ? beat * 2 : beat;
    const third = second + (bits & 32 ? beat * 2 : beat);
    // Across the atlas's ~85,000 light years, the reply arrives later and darker.
    const far = unit(delay / 85000), start = context.currentTime + .045;
    const harmonic = [1.501, 2.003, 3.007, 4.012][(texture >>> 12) & 3];
    const colour = (.18 + .025 * ((texture >>> 8) & 7)) * (1 - .72 * far);
    function pulse(degree, offset, length, accent) {
      const hz = scale[degree], level = (.031 - .012 * far) * accent;
      tone(station, start + offset, hz, length, level);
      tone(station, start + offset, hz * harmonic, length * .56, level * colour);
    }
    pulse(a, 0, .28, .85);
    pulse(b, second, .26, .68);
    pulse(c, third, .37, 1);
    pulse(a, third + .19 + .52 * far, .48, .48);
  }

  function cue(name, value) {
    if (!enabled || hidden() || context.state !== 'running') return;
    const now = context.currentTime;
    if(name==='touch'){
      if(now-lastTune<.075)return;
      lastTune=now;stop(instrument);
      const {key,position}=value;
      const motif=calls[key];
      if(!motif)return;
      const step=Math.min(motif.length-1,Math.floor(unit(position)*motif.length));
      const hz=scale[motif[step][1]];
      if(key==='unlit'&&position>.6&&position<.84)return;
      tone(instrument,now,hz*(key==='reef' ? .5 : 1),.115,.012);
      if(key==='glass')tone(instrument,now+.03,hz*1.5,.21,.007);
    }else if (name === 'tune') {
      if (now - lastTune < .08) return;
      lastTune = now;
      stop(instrument);
      tone(instrument, now, 293.66 * 2 ** unit(value), .065, .011);
    } else if (Array.isArray(cues[name])) {
      stop(instrument);
      for (const [offset, hz, length] of cues[name]) {
        tone(instrument, now + offset, hz, length, .017);
      }
    }
  }

  root.RadioAudio = {enable, disable, listen, cue, suspend, resume};
})(globalThis);
