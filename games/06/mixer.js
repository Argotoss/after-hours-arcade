'use strict';
(() => {
 const seconds = 12, rate = 16000, frames = seconds * rate, bins = seconds * 10;
 const tracks = [
  {id:'train', name:'Train', color:'#ffb887', level:58, pan:-.28,
   sound:'The train rattles past.',
   lines:[
    ['Nell','Close your eyes. Now it’s the kitchen that’s moving.'],
    ['Milo','Tickets, please.']
   ]},
  {id:'rain', name:'Rain', color:'#8ad6ec', level:46, pan:.22,
   sound:'Rain on the sill.',
   lines:[
    ['Milo','I brought your washing in.'],
    ['Nell','That’s next door’s.'],
    ['Milo','Well, I’ve folded it now.']
   ]},
  {id:'piano', name:'Piano', color:'#c3aeff', level:72, pan:-.12,
   sound:'A piano upstairs.',
   isolated:'The pianist upstairs stops one note short.',
   lines:[
    ['Nell','She can play that bit. I’ve heard her.'],
    ['Milo','I know. Shh.']
   ]},
  {id:'cup', name:'Cup', color:'#8de1bf', level:67, pan:.16,
   sound:'A little clink of china.',
   isolated:'Milo plays the last note of the upstairs tune with a teaspoon on his cup.',
   lines:[
    ['Nell','How long have you two been doing this?'],
    ['Milo','Since March. I still don’t know her name.']
   ]}
 ];

 // The tape and transport stay local. Only the positions of the controls are saved.
 let tape, run = null;
 function settings(v = {}) {
  return {
   levels: tracks.map((t,i) => Number.isFinite(v.levels?.[i]) ? clamp(Math.round(v.levels[i]),0,100) : t.level),
   muted: tracks.map((_,i) => v.muted?.[i] === true),
   solo: tracks.some(t => t.id === v.solo) ? v.solo : ''
  };
 }
 function levels(m) {
  return tracks.map((t,i) => m.muted[i] || (m.solo && m.solo !== t.id) ? 0 : m.levels[i] / 100);
 }

 // Print four short mono takes once, on first opening the desk. The waveforms
 // and meters use those same samples, including when Web Audio is unavailable.
 function makeTape() {
  const takes = tracks.map(() => new Float32Array(frames));
  const [train,rain,piano,cup] = takes;
  let seed = 2087;
  const random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const rad = 2 * Math.PI / rate;

  // Two axles crossing each joint, a slow pitch drop, and rain on the outside sill.
  let rumble = 0, wheels = 0, phase = 0, air = 0, patter = 0;
  for (let i = 0; i < frames; i++) {
   const time = i / rate, angle = Math.PI * time / seconds, beat = time % .68;
   const hit = Math.exp(-32 * beat) + (beat > .135 ? .78 * Math.exp(-32 * (beat - .135)) : 0);
   rumble += .048 * (2 * random() - 1 - rumble);
   wheels += .31 * (2 * random() - 1 - wheels);
   phase += rad * (65.4 + 6 * Math.cos(angle));
   train[i] = (.19 + .81 * Math.sin(angle) ** 2) *
    (.36 * rumble + .065 * Math.sin(phase) + .038 * Math.sin(2.01 * phase) + hit * (.32 * wheels + .12 * Math.sin(3 * phase)));
   patter += .52 * (2 * random() - 1 - patter);
   air += .12 * (patter - air);
   rain[i] = (patter - air) * (.135 + .024 * Math.sin(1.7 * time) + .016 * Math.sin(3.9 * time));
  }
  function ring(take, at, hz, amplitude, decay, attack = .002) {
   const start = Math.round(at * rate), length = Math.min(frames - start, Math.ceil(7 * decay * rate));
   const fall = Math.exp(-1 / (decay * rate)), rise = 1 / (attack * rate);
   // A damped resonator avoids a sine call for every sample of every overtone.
   const a = 2 * fall * Math.cos(hz * rad), b = fall * fall;
   let previous = 0, current = amplitude * fall * Math.sin(hz * rad);
   for (let i = 1; i < length; i++) {
    take[start + i] += current * Math.min(1,i * rise);
    const next = a * current - b * previous;
    previous = current;
    current = next;
   }
  }
  for (let i = 0; i < 180; i++) {
   ring(rain,random() * seconds,680 + 2200 * random(),.018 + .078 * random() ** 3,.006 + .015 * random());
  }
  // The upstairs player leaves a space at the end of each phrase for Milo.
  const phrase = [[.2,261.63],[.94,329.63],[1.68,392],[2.43,440],[2.81,523.25],[3.18,659.26],[3.94,587.33]];
  for (const bar of [0,6]) {
   for (const [at,hz] of phrase) {
    const time = bar + at + .022 * random(), soft = .83 + .17 * random();
    ring(piano,time,hz,.16 * soft,.46,.009);
    ring(piano,time,hz * .997,.045 * soft,.58,.013);
    ring(piano,time,hz * 2.003,.054 * soft,.26,.006);
    ring(piano,time,hz * 3.009,.022 * soft,.12);
   }
   for (const [at,volume] of [[.5,.18],[.69,.11],[4.72,1]]) {
    const time = bar + at + .015 * random();
    ring(cup,time,523.25,.17 * volume,.32);
    ring(cup,time,1046.5,.12 * volume,.25);
    ring(cup,time,2528,.086 * volume,.09,.001);
    ring(cup,time,3960,.047 * volume,.04,.001);
   }
  }
  return takes.map(samples => {
   const peaks = new Float32Array(bins);
   for (let i = 0; i < frames; i++) {
    samples[i] *= Math.min(1,i / 500,(frames - i - 1) / 2400);
    const bin = Math.floor(i * bins / frames);
    peaks[bin] = Math.max(peaks[bin],Math.abs(samples[i]));
   }
   const peak = Math.max(...peaks);
   let path = '';
   for (let i = 0; i < bins; i += 2) {
    const half = Math.max(1,Math.round(11 * Math.sqrt(Math.max(peaks[i],peaks[i + 1]) / peak)));
    path += `M${i + 1} ${12 - half}v${2 * half}`;
   }
   return {samples,peaks,peak,path};
  });
 }

 function disconnect(audio) {
  if (!audio) return;
  audio.bus.disconnect();
  for (const source of audio.started) source.stop();
  for (const node of audio.nodes) node.disconnect();
 }
 function startAudio(values) {
  if (!S.settings.sound || document.hidden) return null;
  const c = engine();
  if (!c) return null;
  let audio;
  try {
   audio = {bus:c.createGain(), started:[], nodes:[], faders:[]};
   audio.bus.connect(master);
   const sources = tape.map(({samples},i) => {
    const source = c.createBufferSource(), gain = c.createGain();
    source.buffer = c.createBuffer(1,frames,rate);
    source.buffer.getChannelData(0).set(samples);
    gain.gain.value = values[i];
    source.connect(gain);
    audio.faders.push(gain.gain);
    audio.nodes.push(source,gain);
    if (c.createStereoPanner) {
     const pan = c.createStereoPanner();
     pan.pan.value = tracks[i].pan;
     gain.connect(pan);
     pan.connect(audio.bus);
     audio.nodes.push(pan);
    } else gain.connect(audio.bus);
    return source;
   });
   const start = c.currentTime;
   for (const source of sources) {
    source.start(start);
    audio.started.push(source);
   }
   return audio;
  } catch {
   // A silent transport still gives the reader the entire tape.
   disconnect(audio);
   return null;
  }
 }

 function playLabel() {
  return run ? '<i aria-hidden="true"></i>Stop' : ico('play',17) + 'Play';
 }
 function locationLabel() {
  return run && run.audio?.bus.context.state !== 'running' ? 'Silent preview' : 'Nell’s kitchen · 4C';
 }
 function updateTransport(root) {
  const btn = $('.mix-play',root);
  btn.innerHTML = playLabel();
  btn.setAttribute('aria-label',run ? 'Stop mix' : 'Play mix');
  $('.mix-board',root).toggleAttribute('data-running',!!run);
 }
 function updateMeters(root,time) {
  const counter = $('.mix-time',root), label = $('.mix-location',root);
  if (counter.textContent !== fmt(time)) counter.textContent = fmt(time);
  if (label.textContent !== locationLabel()) label.textContent = locationLabel();
  $('.mix-tape',root).style.setProperty('--reel',S.settings.reduce ? 0 : time * 6);
  if (S.settings.reduce) time = Math.floor(time);
  const bin = Math.floor(time * 10);
  $('.mix-board',root).style.setProperty('--pos',time / seconds * 100 + '%');
  $$('.mix-meter',root).forEach((el,i) => {
   const {peaks,peak} = tape[i];
   const level = run ? Math.sqrt(run.values[i] * peaks[bin] / peak) : 0;
   el.style.setProperty('--meter',Math.round(level * 100) + '%');
  });
 }
 function stopMixer() {
  if (!run) return;
  clearInterval(run.timer);
  disconnect(run.audio);
  run = null;
  const root = winEl('mixer');
  if (root) {
   updateTransport(root);
   updateMeters(root,0);
  }
 }
 window.stopMixer = stopMixer;
 function tick() {
  if (!run) return;
  const root = winEl('mixer'), time = (performance.now() - run.start) / 1000;
  if (!root || document.hidden || (run.audio && !S.settings.sound) || time >= seconds) {
   stopMixer();
   return;
  }
  updateMeters(root,time);
 }
 function play() {
  if (run) return stopMixer();
  const root = winEl('mixer');
  if (document.hidden || !root) return;
  stopAudio();
  const values = levels(settings(view('mixer')));
  const audio = startAudio(values);
  run = {values,audio,start:performance.now(),timer:setInterval(tick,100)};
  updateTransport(root);
  tick();
 }

 function transcript(m) {
  const values = levels(m), live = tracks.filter((_,i) => values[i]);
  if (!live.length) return '<p>[Silence.]</p><p>Raise a level, unmute a track or restore Nell’s mix.</p>';
  if (live.length === 2 && live[0].id === 'piano' && live[1].id === 'cup') {
   return '<p>[Piano and teaspoon, perfectly in time.]</p><p><b>Nell</b> Did you just take a bow?</p><p><b>Milo</b> She might be looking out.</p>';
  }
  if (live.length !== 1) return `<p>[${live.map(t => t.sound).join(' ')}]</p>
   <p>Solo a track to read what slipped onto the tape.</p>`;
  const t = live[0];
  return `<p>[${t.isolated || t.sound}]</p>` + t.lines.map(([who,line]) => `<p><b>${who}</b> ${line}</p>`).join('');
 }
 function apply(m, persist = true) {
  Object.assign(view('mixer'),m);
  if (persist) save();
  const values = levels(m);
  if (run) {
   if (run.audio) {
    const {bus,faders} = run.audio;
    faders.forEach((f,i) => {
     if (run.values[i] !== values[i]) f.setTargetAtTime(values[i],bus.context.currentTime,.012);
    });
   }
   run.values = values;
  }
  const root = winEl('mixer');
  if (!root) return;
  // Keep the actual controls mounted so a drag or keyboard adjustment never loses focus.
  $$('.mix-strip',root).forEach((strip,i) => {
   const level = m.levels[i], input = $('input',strip);
   strip.classList.toggle('mix-cut',!values[i]);
   strip.style.setProperty('--level',level + '%');
   if (input.valueAsNumber !== level) input.value = level;
   input.setAttribute('aria-valuetext',level + '%');
   $('.mix-number',strip).textContent = level + '%';
   $('.mix-solo',strip).setAttribute('aria-pressed',m.solo === tracks[i].id);
   $('.mix-mute',strip).setAttribute('aria-pressed',m.muted[i]);
  });
  const lines = $('.mix-lines',root), html = transcript(m);
  if (lines.innerHTML !== html) lines.innerHTML = html;
 }
 Object.assign(actions,{
  'mix-play':play,
  'mix-reset'() { apply(settings()); },
  'mix-solo'(id) {
   const m = settings(view('mixer')), i = tracks.findIndex(t => t.id === id);
   if (m.solo === id) m.solo = '';
   else {
    m.solo = id;
    m.muted[i] = false;
    if (!m.levels[i]) m.levels[i] = tracks[i].level;
   }
   apply(m);
  },
  'mix-mute'(id) {
   const m = settings(view('mixer')), i = tracks.findIndex(t => t.id === id);
   if (m.solo === id) m.solo = '';
   m.muted[i] = !m.muted[i];
   apply(m);
  }
 });
 function moveFader(e) {
  const input = e.target;
  if (!input.matches('.mixer-window input[data-mix-level]')) return;
  const m = settings(view('mixer'));
  m.levels[Number(input.dataset.mixLevel)] = input.valueAsNumber;
  apply(m,e.type === 'change');
 }
 document.addEventListener('input',moveFader);
 document.addEventListener('change',moveFader);

 const cassette = `<svg class="mix-tape" width="79" height="50" viewBox="0 0 79 50" aria-hidden="true">
  <rect x="1" y="1" width="77" height="48" rx="5" fill="#141827" stroke="#82899f"/>
  <rect x="5" y="5" width="69" height="31" rx="3" fill="#f3e5c7"/>
  <path d="M5 13h69v5H5z" fill="#fa9a68"/><path d="M5 18h69v4H5z" fill="#ca5a46"/>
  <path d="M5 22h69v5H5z" fill="#774359"/>
  <path d="M10 10h39m4 0h7" stroke="#765650" stroke-width="1.2"/>
  <rect x="13" y="15" width="53" height="18" rx="9" fill="#272638"/>
  <path d="M32 20h15v8H32z" fill="#8f6557"/><path d="M38 20h7v8h-7z" fill="#c6a381"/>
  ${[22,57].map(x => `<circle cx="${x}" cy="24" r="6" fill="#141827" stroke="#f3e5c7" stroke-width="2.5"/><circle cx="${x}" cy="24" r="4" fill="none" stroke="#f3e5c7" stroke-dasharray="2 2.19" stroke-width="2.5"/>`).join('')}
  <path d="M14 49l4-10h43l4 10z" fill="#303345" stroke="#737688" stroke-width=".8"/>
  <path d="M23 45h4m25 0h4" stroke="#0a1121" stroke-width="4" stroke-linecap="round"/>
  <path d="M6 44h1m65 0h1" stroke="#8993a2" stroke-width="2.5" stroke-linecap="round"/>
 </svg>`;
 function strip(t,i,m,on) {
  const level = m.levels[i];
  const key = (action,name,pressed) => button('mix-' + action,t.id,name,'mix-' + action,
   `aria-label="${name} ${t.name}" aria-pressed="${pressed}"`);
  return `<div class="mix-strip${on ? '' : ' mix-cut'}" role="group" aria-label="${t.name}" style="--track:${t.color};--level:${level}%">
   <div class="mix-name"><small>0${i + 1}</small>${t.name}</div>
   <div class="mix-wave" aria-hidden="true"><svg viewBox="0 0 ${bins} 24" preserveAspectRatio="none"><path d="${tape[i].path}" stroke="currentColor" stroke-width="1.3"/></svg></div>
   <div class="mix-stage">
    <div class="mix-fader"><input type="range" min="0" max="100" step="1" value="${level}" data-mix-level="${i}" aria-label="${t.name} level" aria-orientation="vertical" aria-valuetext="${level}%"></div>
    <i class="mix-meter" aria-hidden="true"></i>
   </div>
   <span class="mix-number" aria-hidden="true">${level}%</span>
   <div class="mix-keys">${key('solo','Solo',m.solo === t.id)}${key('mute','Mute',m.muted[i])}</div>
  </div>`;
 }
 renderers.mixer = v => {
  tape ??= makeTape();
  const m = settings(v), values = levels(m);
  return `<div class="mix-scroll" data-scroll><div class="mix-desk">
   <header class="mix-head">${cassette}
    <div class="mix-album"><h2>Tea in C</h2><p class="mix-location">${locationLabel()}</p></div>
    <div class="mix-transport">
     <span class="mix-counter"><span class="mix-time">0:00</span> / ${fmt(seconds)}</span>
     ${button('mix-play','',playLabel(),'mix-play',`aria-label="${run ? 'Stop' : 'Play'} mix"`)}
    </div>
   </header>
   <div class="mix-board"${run ? ' data-running' : ''}>${tracks.map((t,i) => strip(t,i,m,values[i])).join('')}</div>
   <section class="mix-log" aria-label="Tape transcript">
    <div class="mix-log-head"><h3>${ico('wave',16)} Transcript</h3>${button('mix-reset','',ico('reset',14) + ' Nell’s mix','mix-reset','aria-label="Restore Nell’s mix"')}</div>
    <div class="mix-lines" aria-live="polite" aria-atomic="true">${transcript(m)}</div>
   </section>
  </div></div>`;
 };

 const style = document.createElement('style');
 style.textContent = `
 .mixer-window .title>.i {color:var(--accent)}
 .mixer-window .mix-scroll {height:100%;overflow:auto;overscroll-behavior:contain;background:linear-gradient(145deg,#34405b33,#10162740)}
 .mixer-window .mix-desk {max-width:760px;margin:auto;padding:14px 17px 16px;display:grid;grid-template-columns:minmax(0,1fr);gap:12px}
 .mixer-window .mix-head,.mixer-window .mix-transport,.mixer-window .mix-play,.mixer-window .mix-log-head,.mixer-window .mix-log h3,.mixer-window .mix-reset {display:flex;align-items:center}
 .mixer-window .mix-head,.mixer-window .mix-transport {gap:14px}
 .mixer-window .mix-tape {border-radius:5px;box-shadow:0 3px 6px #05091a42}
 .mixer-window .mix-tape circle {stroke-dashoffset:var(--reel,0)}
 .mixer-window .mix-album {flex:1;min-width:0}
 .mixer-window .mix-album h2 {font-size:1.5em;font-weight:550;letter-spacing:-.035em}
 .mixer-window .mix-location {font-size:.88em;color:var(--muted);line-height:1.4;margin-top:3px}
 .mixer-window .mix-counter {font:12px var(--mono);color:var(--muted);white-space:nowrap}
 .mixer-window .mix-time {color:var(--accent)}
 .mixer-window .mix-play {background:var(--accent);color:var(--ink);font-weight:550;border-radius:10px;justify-content:center;gap:7px;min-height:36px;width:86px;box-shadow:inset 0 1px #fff5,0 2px 4px #080b182b}
 .mixer-window .mix-play:hover {background:#ffd4b5}
 .mixer-window .mix-play i {background:currentColor;width:11px;height:11px;border-radius:2px;margin:0 3px}
 .mixer-window .mix-play:focus-visible,.mixer-window .mix-keys button[aria-pressed=true]:focus-visible {outline-color:var(--ink);outline-offset:-4px}
 .mixer-window .mix-board {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-radius:13px;border:1px solid var(--rim);background:linear-gradient(180deg,#131b2f99,#27304485 45%,#20263ccc);box-shadow:inset 0 1px #ffffff0b,0 4px 12px #080b1b1a}
 .mixer-window .mix-strip {min-width:0;text-align:center;padding:11px 9px 10px}
 .mixer-window .mix-strip+.mix-strip {border-left:1px solid var(--line)}
 .mixer-window .mix-name {font-size:1em;line-height:1.22;font-weight:550}
 .mixer-window .mix-name small {font:11px var(--mono);color:var(--track);margin-right:7px}
 .mixer-window .mix-wave {position:relative;height:25px;margin:7px 0 5px;color:var(--track);background:#080f205e;border-radius:5px;box-shadow:inset 0 1px 3px #08112261}
 .mixer-window .mix-wave svg {display:block;width:100%;height:100%;padding:1px 0}
 .mixer-window .mix-board[data-running] .mix-wave::after {content:"";position:absolute;inset:0 auto 0 var(--pos,0%);width:1px;background:#fff}
 .mixer-window .mix-stage {display:flex;align-items:center;justify-content:center;gap:11px;height:104px}
 .mixer-window .mix-fader {width:58px;position:relative;height:100%;display:flex;justify-content:center}
 .mixer-window .mix-fader::before,.mixer-window .mix-fader::after {content:"";position:absolute;top:9px;bottom:8px;width:8px;pointer-events:none;border-bottom:1px solid #aeb8ca85;background:repeating-linear-gradient(to bottom,#aeb8ca85 0 1px,transparent 1px 10%)}
 .mixer-window .mix-fader::before {left:0}
 .mixer-window .mix-fader::after {right:0}
 .mixer-window .mix-fader input {
  writing-mode:vertical-lr;direction:rtl;-webkit-appearance:none;appearance:none;touch-action:pan-x;cursor:ns-resize;
  margin:0;padding:0;border:0;border-radius:5px;width:36px;height:100%;
  background:linear-gradient(to top,var(--track) var(--level),#080e20 var(--level)) center / 4px calc(100% - 15px) no-repeat;
  --cap:linear-gradient(#fffbed,#b8c2d0 35%,#828998 40%,#20263a 41% 55%,#e9edf0 56%,#ccd1da 76%,#8d96a6);
  --cap-shadow:0 2px 4px #0407199c,inset 0 1px #fff8;
 }
 .mixer-window .mix-fader input:focus-visible {outline-offset:1px}
 .mixer-window .mix-fader input::-webkit-slider-thumb {-webkit-appearance:none;appearance:none;box-sizing:border-box;width:36px;height:18px;border:1px solid #121827;border-radius:4px;box-shadow:var(--cap-shadow);background:var(--cap)}
 .mixer-window .mix-fader input::-moz-range-thumb {box-sizing:border-box;width:36px;height:18px;border:1px solid #121827;border-radius:4px;box-shadow:var(--cap-shadow);background:var(--cap)}
 .mixer-window .mix-meter {width:6px;height:calc(100% - 16px);border-radius:2px;box-shadow:0 0 0 2px #0e162a;--meter:0%;background:repeating-linear-gradient(to top,transparent 0 4px,#11192b 4px 6px),linear-gradient(to top,var(--track) var(--meter),#424e66 var(--meter))}
 .mixer-window .mix-number {display:block;font:12px/15px var(--mono);margin:1px auto 8px;color:var(--track)}
 .mixer-window .mix-keys {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
 .mixer-window .mix-keys button {border-radius:6px;min-height:29px;font-size:.88em;font-weight:500;box-shadow:inset 0 1px #ffffff1a,0 1px 2px #050a1a66;background:var(--tint);text-align:center}
 .mixer-window .mix-keys button:hover,.mixer-window .mix-reset:hover {background:var(--select)}
 .mixer-window .mix-keys .mix-solo[aria-pressed=true] {background:var(--track);color:#152136}
 .mixer-window .mix-keys .mix-mute[aria-pressed=true] {background:#ff9e92;color:#36171c}
 .mixer-window .mix-cut .mix-wave {opacity:.25}
 .mixer-window .mix-cut .mix-name,.mixer-window .mix-cut .mix-number {color:var(--muted)}
 .mixer-window .mix-cut .mix-fader:not(:focus-within) {opacity:.6}
 .mixer-window .mix-log {padding:0 3px}
 .mixer-window .mix-log-head {justify-content:space-between;gap:6px;flex-wrap:wrap}
 .mixer-window .mix-log h3 {font-size:.94em;gap:7px;font-weight:550}
 .mixer-window .mix-log h3 svg {color:var(--accent)}
 .mixer-window .mix-reset {color:var(--muted);gap:6px;border-radius:7px;padding:6px 8px;font-size:.88em}
 .mixer-window .mix-lines {user-select:text;line-height:1.42;font-size:.97em;overflow-wrap:anywhere;padding-top:4px}
 .mixer-window .mix-lines p:first-child {color:var(--muted);margin-bottom:3px}
 .mixer-window .mix-lines b {display:inline-block;min-width:41px;font:550 .82em var(--mono);letter-spacing:.045em;text-transform:uppercase;color:var(--accent)}
 @container (min-width:720px) {
  .mixer-window .mix-desk {padding:26px;gap:20px}
  .mixer-window .mix-stage {height:155px}
  .mixer-window .mix-strip {padding:15px}
 }
 @container (max-width:475px) {
  .mixer-window .mix-desk {padding:12px 10px 19px}
  .mixer-window .mix-head {gap:10px}
  .mixer-window .mix-transport {flex-direction:column-reverse;gap:5px}
  .mixer-window .mix-counter {font-size:11px}
  .mixer-window .mix-strip {padding:10px 5px 8px}
  .mixer-window .mix-keys {grid-template-columns:minmax(0,1fr)}
  .mixer-window .mix-keys button {min-height:32px}
  .mixer-window .mix-stage {gap:7px}
 }
 @container (max-width:390px) {
  .mixer-window .mix-head {gap:8px}
  .mixer-window .mix-tape {width:57px;height:auto}
  .mixer-window .mix-album h2 {font-size:1.32em}
  .mixer-window .mix-location {font-size:.83em}
  .mixer-window .mix-name small {display:none}
  .mixer-window .mix-fader {width:46px}
  .mixer-window .mix-fader::before,.mixer-window .mix-fader::after {width:4px}
  .mixer-window .mix-meter {width:4px}
  .mixer-window .mix-stage {gap:4px}
 }
 @container (max-width:285px) {
  .mixer-window .mix-tape,.mixer-window .mix-meter {display:none}
  .mixer-window .mix-strip {padding-inline:3px}
 }
 `;
 document.head.append(style);
})();
