(() => {
  'use strict';
  const stations = [
    [892, 'Moonpool', 'Tidal downtempo', 78, ['36', '24', '39']],
    [926, 'Night Express', 'Railway breaks', 106, ['07', '25', '17']],
    [961, 'Glasshouse', 'Botanical pop', 90, ['16', '31', '38']],
    [985, 'Ghost Signal', 'Orbital ambient', 72, ['03', '05', '32']],
    [1024, 'Dial-Up', 'Soft circuitry', 118, ['01', '06', '08']],
    [1067, 'Last Light', 'Winter dub', 84, ['28', '26', '37']]
  ].map(([freq, name, genre, bpm, ids]) => ({freq, name, genre, bpm, ids}));
  const $ = sel => document.querySelector(sel);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const decimal = f => (f / 10).toFixed(1);
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  const nearest = f => stations.findIndex(s => Math.abs(f - s.freq) <= 4);
  const presetButtons = [];
  const defaults = {tone: .58, echo: .32, beat: .72};
  const controls = {...defaults, volume: .36};
  const knobs = {};
  const tips = {
    tone: 'Adjust the brightness from soft and muted to bright and clear.',
    echo: 'Turn up the delayed repeats of the melody.',
    beat: 'Adjust the drums independently of the bass and melody.',
    volume: 'Adjust the overall listening volume.',
    Tuning: 'Turn the rim or drag from the center to tune in.'
  };
  const synth = window.ArcadeSynth;
  const band = $('#band');
  const storageKey = 'after-hours:radio:1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
  const found = Array.isArray(saved.found) ? saved.found : [];
  const discovered = new Set(stations.filter(s => found.includes(s.freq)).map(s => s.freq));
  let freq = stations.find(s => s.freq === saved.last)?.freq || stations[0].freq;
  let index, playing = false, ready = false, session = 0, logTimer, hintTimer;
  const meter = $('.meter');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame, level = 0, lastSample = 0;
  function drawMeter(time) {
    if (!playing || motion.matches) return;
    if (time - lastSample > 40) {
      lastSample = time;
      level = Math.max(synth.meter(), level * .86);
      meter.style.setProperty('--level', Math.round(Math.sqrt(level)*16)*6.25 + '%');
    }
    frame = requestAnimationFrame(drawMeter);
  }
  function refreshMeter() {
    cancelAnimationFrame(frame);
    level = 0;
    meter.style.setProperty('--level','0%');
    if (playing && !motion.matches) frame = requestAnimationFrame(drawMeter);
  }
  motion.addEventListener?.('change', refreshMeter);
  const announce = msg => $('#announcement').textContent = msg;
  const gamesByID = new Map(games.map(g => [g.id, g]));
  function renderGames(station) {
    const list = $('#games');
    list.replaceChildren();
    $('.games').hidden = !station;
    if (!station) return;
    for (const id of station.ids) {
      const game = gamesByID.get(id);
      if (!game) continue;
      const link = el('a');
      link.href = '../../' + game.href;
      const art = el('div', 'art');
      art.style.backgroundColor = game.color;
      const print = () => art.innerHTML = window.printCover?.(id) || '';
      if (game.image) {
        const image = new Image();
        image.alt = '';
        image.onerror = print;
        image.src = '../../' + game.image;
        art.append(image);
      } else print();
      const label = el('div','game-name',game.title);
      label.prepend(el('small', '', 'PLAY  /  ' + game.number));
      const arrow = el('span','arrow','↗');
      arrow.setAttribute('aria-hidden', 'true');
      link.append(art, label, arrow);
      function recordPlay() {
        try {
          const key = 'after-hours:recent:1';
          const ids = JSON.parse(localStorage.getItem(key) || '[]');
          if (Array.isArray(ids)) localStorage.setItem(key, JSON.stringify([id,...ids.filter(v=>v!==id)].slice(0,24)));
        } catch {}
      }
      link.addEventListener('click', recordPlay);
      link.addEventListener('auxclick', e => { if (e.button === 1) recordPlay(); });
      list.append(link);
    }
  }
  function showPresets() {
    $('#found').textContent = discovered.size + ' / 6 stations found';
    presetButtons.forEach((b, i) => {
      const s = stations[i], known = discovered.has(s.freq);
      b.classList.toggle('found', known);
      b.setAttribute('aria-pressed', String(i === index));
      b.setAttribute('aria-label', 'Preset ' + (i+1) + ', ' + decimal(s.freq) + ' MHz' + (known || i === index ? ', ' + s.name : ''));
      b.lastChild.textContent = known || i === index ? s.name : decimal(s.freq) + ' MHz';
      $('#lights').children[i].classList.toggle('found', known);
    });
  }
  function logStation() {
    clearTimeout(logTimer);
    if (!ready || index < 0) return;
    const s = stations[index];
    discovered.add(s.freq);
    try { localStorage.setItem(storageKey, JSON.stringify({found:[...discovered],last:s.freq})); } catch {}
    showPresets();
    status();
  }
  function status() {
    clearTimeout(hintTimer);
    document.body.classList.toggle('playing', playing);
    $('#power b').textContent = playing ? 'Stop' : 'Play';
    $('#power').title = playing ? 'Stop radio (Esc)' : 'Play radio (Space)';
    $('#power').setAttribute('aria-keyshortcuts', playing ? 'Space Escape' : 'Space');
    $('#state').textContent = !playing ? 'Standby' : !ready ? 'Starting' : index < 0 ? 'Searching' : 'On air';
    $('#hint').textContent = !playing ? 'Press Play to listen. Turn the dial or pick a preset to tune in.'
      : index < 0 ? 'Between stations. Move to a gold mark or use the seek buttons.'
      : discovered.size === 6 ? 'All six stations found. Turn the knobs to shape the mix.'
      : 'Turn the knobs to shape the mix. Use 1–6 for presets and ← → to seek.';
  }
  function tune(value, snap = false) {
    freq = clamp(Math.round(value), 880, 1080);
    const i = nearest(freq);
    if (snap && i >= 0) freq = stations[i].freq;
    band.value = freq;
    $('#mhz').textContent = decimal(freq);
    $('#ruler').style.setProperty('--pos', ((freq - 880) / 2) + '%');
    const station = stations[i];
    const label = decimal(freq) + ' MHz, ' + (station?.name || 'Between stations');
    band.setAttribute('aria-valuetext', label);
    tuning.set(freq, label);
    if (index === i) {
      if (snap) logStation();
      return;
    }
    index = i;
    $('#name').textContent = station?.name || 'Off station';
    $('#genre').textContent = station ? station.genre + ' · ' + station.bpm + ' BPM' : 'Seek a signal';
    $('#scene').innerHTML = window.radioScene?.(index) || '';
    if (playing) synth.tune(index);
    clearTimeout(logTimer);
    if (snap) logStation();
    else if (ready && station) logTimer = setTimeout(logStation, 650);
    showPresets();
    renderGames(station);
    status();
    announce(label);
  }
  function seek(dir) {
    const next = index >= 0 ? (index + dir + stations.length) % stations.length
      : dir === 1 ? stations.findIndex(s => s.freq > freq) : stations.filter(s => s.freq < freq).length - 1;
    const wrap = dir === 1 ? 0 : stations.length - 1;
    tune(stations[next < 0 ? wrap : next].freq, true);
  }
  function stop() {
    session++;
    playing = ready = false;
    clearTimeout(logTimer);
    refreshMeter();
    synth?.stop();
    status();
    announce('Radio stopped');
  }
  async function toggle() {
    if (playing) return stop();
    const token = ++session;
    playing = true;
    status();
    try {
      await synth.start(index, {...controls});
      if (token !== session) return;
      ready = true;
      refreshMeter();
      logStation();
      status();
      announce('Playing ' + (stations[index]?.name || 'radio static'));
    } catch {
      if (token !== session) return;
      stop();
      $('#hint').textContent = 'Audio could not start. Allow audio in this browser and press Play again.';
      announce($('#hint').textContent);
    }
  }
  function knob(host, name, min, max, initial, apply, release) {
    const group = el('div', 'knob');
    const face = el('div', 'face');
    const input = el('input');
    const valueTag = el('small','value');
    valueTag.setAttribute('aria-hidden','true');
    input.type = 'range';
    input.min = min;
    input.max = max;
    input.setAttribute('aria-label', name);
    input.setAttribute('aria-description', tips[name]);
    group.title = tips[name];
    group.append(face, input, el('span','',name), valueTag);
    host.append(group);
    function set(value, label) {
      input.value = value;
      input.setAttribute('aria-valuetext',label || value + '%');
      valueTag.textContent = label ? decimal(value) : value + '%';
      face.style.transform = 'rotate(' + ((value-min)/(max-min)*280-140) + 'deg)';
    }
    set(initial);
    input.oninput = () => apply(+input.value);
    let drag;
    // Grabbing the rim turns the dial. Dragging its centre allows fine linear changes.
    const angle = (e, d) => Math.atan2(e.clientX-d.cx, d.cy-e.clientY)*180/Math.PI;
    group.onpointerdown = e => {
      if (e.button !== 0 || drag) return;
      e.preventDefault();
      input.focus({preventScroll:true});
      group.setPointerCapture(e.pointerId);
      group.classList.add('turning');
      const {x,y,width} = group.getBoundingClientRect();
      const cx = x + width/2, cy = y + width/2;
      drag = {x:e.clientX, y:e.clientY, cx, cy, value:+input.value, id:e.pointerId,
        rotary:Math.hypot(e.clientX-cx,e.clientY-cy) > width*.34 && e.clientY < y+width+7};
      drag.angle = angle(e, drag);
    };
    group.onpointermove = e => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX-drag.x, dy = drag.y-e.clientY;
      if (!drag.moved && Math.hypot(dx,dy) < 3) return;
      drag.moved = true;
      let value;
      if (drag.rotary) {
        const now = angle(e, drag);
        const delta = ((now-drag.angle + 540) % 360) - 180;
        drag.angle = now;
        drag.value = clamp(drag.value + delta*(max-min)/280,min,max);
        value = drag.value;
      } else {
        value = drag.value + (dx+dy)*(max-min)/175;
      }
      apply(clamp(Math.round(value),min,max));
    };
    group.onpointerup = e => {
      if (drag?.id !== e.pointerId || drag.moved || !drag.rotary) return;
      apply(Math.round(min + (max-min)*clamp((drag.angle+140)/280,0,1)));
    };
    group.onlostpointercapture = () => {
      group.classList.remove('turning');
      drag = null;
      release?.();
    };
    group.onwheel = e => {
      if (document.activeElement !== input || !e.deltaY || e.ctrlKey) return;
      e.preventDefault();
      apply(clamp(+input.value - Math.sign(e.deltaY), min, max));
    };
    return {set};
  }
  for (const [key, val] of Object.entries(controls)) {
    knobs[key] = knob($('#mixer'), key, 0, 100, Math.round(val*100), value => {
      knobs[key].set(value);
      controls[key] = value / 100;
      if (playing) synth.set({...controls});
    });
  }
  $('#reset').onclick = () => {
    Object.assign(controls, defaults);
    for (const [key, val] of Object.entries(defaults)) knobs[key].set(Math.round(val*100));
    if (playing) synth.set({...controls});
    const message = 'Tone, echo and beat restored. Volume unchanged.';
    $('#hint').textContent = message;
    announce(message);
    clearTimeout(hintTimer);
    hintTimer = setTimeout(status, 2400);
  };
  const tuning = knob($('#dial'), 'Tuning', 880, 1080, freq, v => tune(v), () => tune(freq,true));
  for (let i=0; i<=100; i++) {
    const tick = el('i', i%10 === 0 ? 'major' : i%5 === 0 ? 'middle' : '');
    if (i%10 === 0) tick.textContent = 88+i/5;
    tick.style.left = i + '%';
    $('#ruler').append(tick);
  }
  stations.forEach((s,i) => {
    const marker = el('b');
    marker.style.left = (s.freq-880)/2 + '%';
    $('#ruler').append(marker);
    $('#lights').append(el('i'));
    const button = el('button');
    button.append(el('small','', '0'+(i+1)),el('span'));
    button.title = decimal(s.freq) + ' MHz (' + (i+1) + ')';
    button.setAttribute('aria-keyshortcuts', String(i+1));
    button.onclick = () => tune(s.freq,true);
    $('.presets').append(button);
    presetButtons.push(button);
  });
  band.oninput = () => tune(+band.value);
  const scale = $('.scale');
  function slide(e) {
    const box = $('#ruler').getBoundingClientRect();
    tune(880 + (e.clientX - box.left) * 200 / box.width);
  }
  scale.onpointerdown = e => {
    if (e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    band.focus({preventScroll:true});
    scale.setPointerCapture(e.pointerId);
    slide(e);
  };
  scale.onpointermove = e => { if (scale.hasPointerCapture(e.pointerId)) slide(e); };
  scale.onlostpointercapture = () => tune(freq,true);
  $('#prev').onclick = () => seek(-1);
  $('#next').onclick = () => seek(1);
  $('#power').onclick = toggle;
  window.addEventListener('pagehide', () => { if (playing) stop(); });
  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape' && playing) stop();
    else if (/^[1-6]$/.test(e.key)) tune(stations[+e.key-1].freq, true);
    else if (e.target.matches?.('input')) return;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') seek(e.key === 'ArrowLeft' ? -1 : 1);
    else if (e.code === 'Space' && !e.target.matches?.('button,a')) { if (!e.repeat) toggle(); }
    else return;
    e.preventDefault();
  });
  tune(freq);
})();
