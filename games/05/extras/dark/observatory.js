(() => {
  'use strict';
  const F = window.Forest, art = window.Prints;
  const $ = id => document.getElementById(id);
  const all = sel => document.querySelectorAll(sel);
  const pad = n => String(n).padStart(2, '0');
  const label = (id, value) => { $(id).textContent = value; };
  const icons = {
    year: '<circle cx="12" cy="12" r="7"/><path d="M12 8v4l3 2M12 2v3m0 14v3M2 12h3m14 0h3"/><circle cx="12" cy="12" r="10" stroke-dasharray="1 4"/>',
    trace: '<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12ZM12 1.5v2m-8 .5 1.5 1.7M20 4l-1.5 1.7"/><circle cx="12" cy="12" r="3.5"/>',
    shield: '<path d="M12 2 3.5 5v6c0 5 3.6 8.3 8.5 11 4.9-2.7 8.5-6 8.5-11V5L12 2Z"/><path d="m7 11 5-4 5 4m-10 4 5-4 5 4"/>',
    book: '<path d="M2 4c4-1 7-.6 10 1.5C15 3.4 18 3 22 4v15c-4-1-7-.6-10 1.5C9 18.4 6 18 2 19V4Zm10 2v14"/>',
    mute: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m-6 0 6-6"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8c2.2 2 2.2 6 0 8m3-11c4 3.4 4 10.6 0 14"/>',
    restart: '<path d="M4 10a8.6 8.6 0 1 1 .8 7M4 4v6h6"/>',
    listen: '<path d="M3 5a13 13 0 0 0 15.7 15.7L3 5Zm3 13-3 4h11m-4-10 5-5m0-4a6 6 0 0 1 6 6m-6-9a9 9 0 0 1 9 9" transform="translate(-.3 1) scale(.96)"/><circle cx="15" cy="8" r="1"/>',
    probe: '<path d="m14 3 7 7-5 5-7-7 5-5Zm-4-1-5 5 3 3m6 6 3 3 5-5M8 11l-5 5m10 0-5 5m0-5-5 5M14 8l2 2"/>',
    reveal: '<path d="M12 8v14m-5 0h10m-9 0 4-10 4 10M8 4a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 1a10 10 0 0 0 0 14m14-14a10 10 0 0 1 0 14"/><circle cx="12" cy="8" r="1.5"/>',
    hide: '<path d="M21 15A9.2 9.2 0 0 1 9 3a9.5 9.5 0 1 0 12 12ZM16 3v6m-3-3h6m2 3v3m-1.5-1.5h3"/>',
    forward: '<path d="m9 5 7 7-7 7"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    close: '<path d="M5 5l14 14m0-14L5 19"/>',
    log: '<path d="M6 3h14v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18m3-13h6m-6 4h4"/>',
    memory: '<circle cx="12" cy="12" r="9"/><path d="M8 18c5 2 10-1 10-6a6 6 0 1 0-12 0c0 5 8 6 8 1 0-3-4-3-4-1"/>',
    wave: '<path d="M0 12h6m2-3v6m3-9v12m3-14v16m3-12v8m3-14v20m3-16v12m3-10v8m3-6v4m3-7v10m3-5h7"/>'
  };
  function svg(name) {
    return '<svg viewBox="0 0 ' + (name === 'wave' ? 42 : 24) + ' 24" aria-hidden="true">' + icons[name] + '</svg>';
  }
  all('i[data-icon]').forEach(i => { i.innerHTML = svg(i.dataset.icon); });
  let state = F.fresh(), selected = 0, audio = null, audible = false;
  const lenses = new Set();
  const dialog = $('dialog');
  const current = () => F.voices[selected];
  const narrow = matchMedia('(max-width:665px)');
  const home = {x:480, y:295, color:'#f2cc8e', name:'Hearth', id:'home'};
  const systems = [...F.voices, home];
  let locations;
  const status = v => {
    const n = state.notes[v.id];
    if (state.offers.includes(v.id)) return v.id === 'archive' ? 'Copied' : 'Pact made';
    if (state.hunt && v.id === 'thorn') return 'Hunting';
    if (n.sample) return 'Pattern found';
    if (n.calls) return 'Answered';
    if (state.flights.some(f => f.id === v.id)) return 'In transit';
    if (n.scans) return 'Listening';
    return 'Unknown';
  };
  function mapLayout() {
    const small = narrow.matches;
    const rx = [0, small ? 225 : 167, 293, 443], ry = [0, 139, 202, 273];
    const angles = small ? [-146,-30,15,111,155] : [-133,-41,18,108,151];
    const rad = a => a * Math.PI / 180;
    const point = (r, a, scale = 1) => ({
      x: home.x + rx[r] * Math.cos(rad(a)) * scale, y: home.y + ry[r] * Math.sin(rad(a)) * scale
    });
    locations = F.voices.map((v, i) => point(v.distance, angles[i])).concat(home);
    let html = '';
    for (let r = 1; r <= 3; r++) {
      html += '<ellipse cx="480" cy="295" rx="' + rx[r] + '" ry="' + ry[r] + '" opacity=".44"/>';
      for (let a = 0; a < 360; a += 2) {
        const p = point(r, a), q = point(r, a, 1 + (a % 30 ? 3 : 8) / rx[r]);
        html += '<path d="M'+p.x+' '+p.y+'L'+q.x+' '+q.y+'" opacity="'+(a % 30 ? .36 : .85)+'"/>';
      }
    }
    for (let a = 0; a < 360; a += 30) {
      const p = point(3, a, 1.17);
      html += '<path d="M480 295L'+p.x+' '+p.y+'" opacity=".22" stroke-dasharray="2 5"/>';
    }
    $('grid').innerHTML = '<g stroke="#b8d7dc" fill="none" stroke-width=".66">'+html+'</g>';
    systems.forEach((v, i) => {
      const btn = $('node-' + v.id);
      btn.style.left = locations[i].x / 10 + '%'; btn.style.top = locations[i].y / 6 + '%';
    });
    routes();
  }
  function routes() {
    if (!locations) return;
    let html = '';
    F.voices.forEach((v, i) => {
      const pt = locations[i], x = pt.x - home.x, y = pt.y - home.y;
      const flights = state.flights.filter(f => f.id === v.id);
      if (!flights.length && selected !== i) return;
      if (!flights.length) flights.push(null);
      flights.forEach((f, index) => {
        const bend = index === 1 ? -.22 : .17;
        const cx = home.x + x / 2 - y * bend, cy = home.y + y / 2 + x * bend;
        const tint = !f ? v.color : f.type === 'probe' ? '#ffd198' : '#f6a78b';
        const d = 'M480 295 Q' + cx + ' ' + cy + ' ' + pt.x + ' ' + pt.y;
        html += '<path class="stream" d="'+d+'" stroke="'+tint+'" stroke-width="'+(f ? 1.45 : 1.2)+'" fill="none" stroke-dasharray="'+(f ? '6 4' : '3 5')+'" opacity="'+(f ? .95 : .82)+'"/>';
        if (!f) return;
        const t = state.year < f.turn ? (state.year - f.launch) / (f.turn - f.launch) : (f.due - state.year) / (f.due - f.turn);
        const qx = (1-t)**2 * home.x + 2*t*(1-t)*cx + t*t*pt.x;
        const qy = (1-t)**2 * home.y + 2*t*(1-t)*cy + t*t*pt.y;
        if (t === 1) html += '<ellipse cx="'+qx+'" cy="'+qy+'" rx="37" ry="37" stroke="'+tint+'" fill="none" stroke-dasharray="2 4"/>';
        else html += '<g transform="translate('+qx+' '+qy+') rotate(45)"><rect x="-7" y="-7" width="14" height="14" fill="'+tint+'" opacity=".23"/><rect x="-3.5" y="-3.5" width="7" height="7" fill="'+tint+'"/></g>';
      });
    });
    $('paths').innerHTML = html;
  }
  function buildMap() {
    systems.forEach((v, i) => {
      const b = document.createElement('button');
      b.id = 'node-' + v.id;
      b.className = 'node ' + v.id + ([0, 2].includes(i) ? ' left' : '');
      b.style.setProperty('--hue', v.color);
      b.innerHTML = '<canvas aria-hidden="true"></canvas><span class="caption"><strong>'+v.name+'</strong><span class="node-state"></span></span>';
      art.planet(b.querySelector('canvas'), v.id, v.color, i);
      b.addEventListener('click', () => v === home ? open('shield') : pick(i));
      $('systems').append(b);
    });
    mapLayout();
    narrow.addEventListener('change', () => { mapLayout(); render(); });
  }
  function pick(i) {
    selected = (i + F.voices.length) % F.voices.length;
    render();
    tone('pick');
  }
  function tone(kind) {
    if (!audio || !audible || document.hidden || audio.state !== 'running') return;
    const notes = {pick:[330], listen:[392, 523, 588], probe:[293, 440], reveal:[440, 554, 660], hide:[260, 196], reward:[392, 494, 659, 784], danger:[196, 146]};
    (notes[kind] || notes.pick).forEach((freq, i) => {
      const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime + i * .12;
      osc.type = 'sine'; osc.frequency.value = freq * (1 + selected / 16);
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.035, t + .025);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .58);
      osc.connect(gain); gain.connect(audio.destination); osc.start(t); osc.stop(t + .6);
    });
  }
  async function toggleSound() {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      audible = !audible;
      if (audible) { await audio.resume(); tone('pick'); }
      else await audio.suspend();
      $('sound').innerHTML = '<i data-icon="sound">' + svg(audible ? 'sound' : 'mute') + '</i>';
      $('sound').setAttribute('aria-pressed', String(audible));
      $('sound').title = 'Turn sound ' + (audible ? 'off' : 'on');
      $('sound').setAttribute('aria-label', $('sound').title);
    } catch { $('sound').disabled = true; $('sound').title = 'Sound unavailable'; }
  }
  function visibility() {
    document.body.classList.toggle('sleeping', document.hidden);
    if (audio && audible) {
      if (document.hidden) audio.suspend().catch(() => {});
      else audio.resume().catch(() => {});
    }
  }
  document.addEventListener('visibilitychange', visibility);
  function meter(key, n, max) {
    label(key, n + '/' + max);
    $(key+'-dial').innerHTML = '<span class="lit"></span>'.repeat(n) + '<span></span>'.repeat(max - n);
    $(key+'-button').setAttribute('aria-label', key + ' ' + n + ' of ' + max + '. Show details.');
  }
  function render() {
    const s = state, v = current(), n = s.notes[v.id], left = s.limit - s.year, options = F.choices(s);
    const perception = Senses.read(v, s), borrowed = lenses.has(v.id);
    $('lens').hidden = !n.scans;
    $('lens').setAttribute('aria-pressed', String(borrowed));
    $('lens').setAttribute('aria-label', 'Their sky. ' + perception.lens + ' Toggle alien perception.');
    $('lens').title = perception.lens + ' Toggle the view (V).';
    $('sense').hidden = !borrowed;
    document.querySelector('.sky').classList.toggle('borrowed', borrowed);
    const lensKey = [v.id, s.trace, narrow.matches].join('-');
    if (borrowed && $('sense').dataset.key !== lensKey) {
      Senses.draw($('sense'), v, locations, s.trace);
      $('sense').dataset.key = lensKey;
    }
    $('year').innerHTML = pad(s.year) + '<small> / ' + s.limit + '</small>';
    label('year-label', s.hard ? 'Hard year' : 'Year');
    meter('trace', s.trace, 6);
    meter('shield', s.woven.length, 3);
    $('trace-button').classList.toggle('danger', s.trace >= 4 || !!s.hunt);
    $('countdown').classList.toggle('danger', !!s.hunt || left < 4);
    label('countdown', s.hunt ? 'Hunter in ' + (s.hunt.due - s.year) + ' yr' : left + (left === 1 ? ' year' : ' years') + ' until the flare');
    label('mission', s.ended ? (F.byId[s.ended] || F.endings[s.ended]).finale : s.hunt ? 'Lose the hunter.' : options.length ? 'A future is waiting.' : 'Save Hearth from the flare.');
    label('approach', s.ended ? 'The voyage has ended.' : s.hunt ? 'Hide to reach 2 trace or less by year ' + s.hunt.due + '.' :
      borrowed && !options.length && !s.loose.length ? perception.lens :
      options.length ? 'Choose a fate now or keep listening.' : s.loose.length && s.woven.length < 3 ?
      'Hide to weave a pattern from a returned probe.' : 'Weave three shield layers or earn asylum.');
    $('resolve').hidden = !options.length && !s.ended;
    labelResolve();
    const flights = s.flights.slice().sort((a,b) => a.due-b.due);
    const count = flights.length;
    label('traffic', count ? count + ' in flight · next Y' + pad(flights[0].due) : 'No flights');
    $('advisory').hidden = !s.hunt && (!s.loose.length || s.woven.length >= 3);
    $('advisory').classList.toggle('danger', !!s.hunt);
    label('advisory', s.hunt ? 'Hunt · Y' + pad(s.hunt.due) : s.loose.length + (s.loose.length === 1 ? ' pattern ready' : ' patterns ready'));
    systems.forEach((sys, i) => {
      const b = $('node-' + sys.id), target = selected === i;
      const statusText = sys === home ? 'Home' : status(sys);
      b.classList.toggle('selected', target);
      if (sys !== home) b.setAttribute('aria-pressed', String(target));
      b.setAttribute('aria-label', sys === home ? 'Hearth, home. Open shield details' : sys.name + ', ' + sys.distance + ' light years, ' + statusText);
      const tag = b.querySelector('.node-state');
      tag.classList.toggle('changed', false);
      if (sys === home) tag.textContent = borrowed ? perception.tags[5] : 'Home';
      else {
        const incoming = flights.find(f => f.id === sys.id);
        const done = s.offers.includes(sys.id);
        tag.textContent = incoming ? 'Y' + pad(incoming.due) + ' · ' + (incoming.type === 'probe' ? 'Probe' : 'Call') :
          done ? (sys.id === 'archive' ? 'Copy' : 'Asylum') : borrowed ? perception.tags[i] : s.notes[sys.id].sample ? 'Pattern' : sys.distance + ' LY';
        tag.classList.toggle('changed', !!incoming || done || s.notes[sys.id].sample);
      }
    });
    routes();
    $('console').style.setProperty('--accent', v.color);
    label('contact-number', 'Signal ' + pad(selected + 1) + ' / 05');
    if ($('print').dataset.id !== v.id) { art.plate($('print'), v); $('print').dataset.id = v.id; }
    label('name', v.name);
    label('relationship', v.distance + (v.distance === 1 ? ' light-year' : ' light-years') + '  ·  ' + status(v));
    label('description', perception.voice);
    const latest = s.events[0];
    const sameYear = s.events.filter(e => e.year === s.year).length;
    label('source', latest ? 'Y' + pad(s.year) + ' · ' + (latest.id ? F.byId[latest.id].name : 'Hearth') : 'Observatory · Hearth');
    $('source').classList.toggle('danger', latest?.type === 'danger');
    label('message', latest?.title || 'Five voices in the dark');
    label('report', latest?.text || 'Listen to a voice for clues. Send probes to three different worlds, then Hide once per returned pattern to build a shield. Reveal our location to seek asylum.');
    label('log-label', sameYear > 1 ? 'Log +' + (sameYear - 1) : 'Flight log');
    const weave = s.loose.length > 0 && s.woven.length < 3;
    const lead = s.hunt && s.trace > 2 || weave ? 'hide' :
      s.flights.some(f => f.id === 'lacuna' && f.type === 'reveal' && s.year - f.launch < 3) ? 'hide' :
      !n.scans ? 'listen' : !n.sample && !F.block(s, v.id, 'probe') ? 'probe' : 'listen';
    const hints = {
      listen: n.scans >= 3 ? 'Replay a signal · silent' : 'Read a signal · silent',
      probe: F.duration(v, 'probe') + ' yr return · +1 trace',
      reveal: F.duration(v, 'reveal') + ' yr reply · +3 trace',
      hide: (weave ? 'Weave 1 layer' : 'Go silent') + ' · −2 trace'
    };
    all('.order').forEach(button => {
      const type = button.dataset.order, reason = F.block(s, v.id, type);
      button.disabled = !!reason;
      button.classList.toggle('lead', !reason && lead === type);
      label(type + '-hint', reason || hints[type]);
    });
  }
  function labelResolve() {
    $('resolve').querySelector('span').textContent = state.ended ? 'Epilogue' : 'Choose fate';
  }
  function order(type) {
    if (document.hidden || dialog.open || !F.decide(state, current().id, type)) return;
    if (type === 'listen' && state.notes[current().id].scans === 1) lenses.add(current().id);
    render();
    const e = state.events[0];
    tone(e.type === 'danger' ? 'danger' : ['offer','woven','return'].includes(e.type) ? 'reward' : type);
    if (state.ended) open('ending');
    else if (state.year >= state.limit) open('fate');
  }
  function heading(top, title) {
    return '<span class="label">' + top + '</span><h2 id="dialog-title">' + title + '</h2>';
  }
  function entry(e) {
    return '<div class="entry"><span class="entry-tag">Year ' + pad(e.year) + ' · ' + (e.id ? F.byId[e.id].name : 'Hearth') +
      '</span><h3>' + e.title + '</h3><p>' + e.text + '</p></div>';
  }
  function restartButton(hard) {
    return '<button class="'+(hard ? 'secondary' : 'primary')+'" data-reset="'+(hard ? 'hard' : 'normal')+'">' +
      (hard ? 'Long night · 12 years, 2 trace' : 'New voyage · 16 years') + '</button>';
  }
  function ledger(f) {
    const s = state, inbound = s.year >= f.turn;
    return '<div class="entry"><div class="entry-tag">'+F.names[f.type]+' · '+ (inbound ? 'Returning' : 'Outbound') +'</div>' +
      '<h3>' + F.byId[f.id].name + '</h3><p>Sent in year ' + f.launch + '. ' + (inbound ? 'Arrived' : 'Arrives') +
      ' in year ' + f.turn + '. Reply due in <b>year '+ f.due + '</b>.</p><button data-visit="'+f.id+'">Select signal →</button></div>';
  }
  function content(type) {
    const s = state, v = current(), n = s.notes[v.id];
    switch (type) {
      case 'guide':
        return heading('Observatory handbook', 'How to save Hearth') +
          '<p>A solar flare will reach Hearth at the end of <b>year ' + s.limit + '</b>. Win by weaving three layers of shielding or earning a haven. Choose a fate as soon as one is ready, or risk more years to find another.</p>' +
          '<p class="summary"><b>First move</b> · Listen to the Glass Choir. Each order advances one year. Switching targets and reading your log take no time.</p>' +
          '<h3>Follow a voice</h3><p>Select a world on the map or use the arrow keys. <b>Listen</b> reads its oldest broadcasts in order. Each voice has three clues. Memory keeps the ones you have heard. Your first Listen borrows that voice’s senses. Use <b>Their sky</b> to switch back and forth for free. The quotation beside the portrait is our translation of its point of view.</p>' +
          '<h3>Weave a shield</h3><p><b>Send probe</b> to three different worlds. Each returns a pattern after a round trip plus one year of sampling. <b>Hide</b> after each return to weave one layer, or let patterns accumulate and weave them later.</p>' +
          '<h3>Find another home</h3><p><b>Reveal</b> gives a voice our location. Its reply takes twice the distance in light-years. Every voice wants something different. Some gifts come at a cost.</p>' +
          '<h3>Stay out of sight</h3><p>Probes add 1 trace. Calls add 3. Hiding removes 2. At 6, the Thorn begins a three-year hunt. Have <b>2 trace or less</b> at impact or lose Hearth. An incoming reply can change your trace.</p>' +
          '<p>Orders happen before arrivals. A return in the final year can deliver asylum, but there is no time left to weave a new layer. Orders that cannot return in time are unavailable.</p>' +
          '<h3>Keyboard</h3><p>← / → switch signal · 1–5 select directly<br>L listen · P probe · R reveal · H hide<br>J log · F flights · M memory · V their sky · ? guide<br>Tab to navigate · Enter to activate · Esc to close</p>' +
          '<p class="footnote">Turn-based · Sound off by default · No automatic save. Reloading starts a new voyage.</p><button class="primary" data-close>Return to the sky</button>';
      case 'trace':
        return heading('Exposure · '+s.trace+' / 6', 'Who can see us?') +
          (s.hunt ? '<p class="warning">The Thorn reaches us in year '+s.hunt.due+'. Have 2 trace or less when it arrives.</p>' : '') +
          '<p>Our signal leaves a trail. At <b>6 trace</b> the Thorn tracks Hearth. You have three years to break the lock. Reduce trace to <b>2 or less</b> before impact.</p>' +
          '<p>Probes add 1 trace. Revealing adds 3. Listen leaves no new trail. Hide removes 2 trace, even with no pattern to weave.</p>' +
          '<p class="footnote">An invited hunt follows the same rule, even at zero trace.</p>';
      case 'shield':
        return heading('Hearth · '+s.woven.length+' / 3 layers', 'The shield') +
          '<p>Each probe brings home one unique pattern. <b>Hide</b> to weave the oldest pattern into our shield. Three layers will turn the flare aside.</p>' +
          F.voices.map(sys => {
            const flight = s.flights.find(f => f.id === sys.id && f.type === 'probe');
            return '<div class="entry"><span class="entry-tag">'+(s.woven.includes(sys.id) ? 'Woven' : s.loose.includes(sys.id) ? 'Pattern ready' :
              flight ? 'Arrives Y'+pad(flight.due) : 'Uncollected')+'</span><h3>'+sys.name+'</h3><button data-visit="'+sys.id+'">Select signal →</button></div>';
          }).join('');
      case 'log':
        return heading('Hearth · Year ' + pad(s.year), 'Flight log') +
          (s.events.length ? s.events.map(entry).join('') : '<p>No orders yet. Select a world and Listen to make the first entry.</p>');
      case 'flights':
        return heading('Year ' + pad(s.year), 'In flight') +
          (s.flights.length ? s.flights.slice().sort((a,b) => a.due-b.due).map(ledger).join('') :
          '<p>Our sky is quiet. Send a probe or Reveal our location to follow a signal across the map.</p>') +
          '<p class="footnote">A probe spends one extra year sampling. Replies travel one light-year per year. No order can be recalled.</p>';
      case 'memory':
        return heading(v.sense, v.name) + '<p>'+v.impression+'</p><p class="summary"><b>'+v.title+'</b> · '+Math.min(3,n.scans)+' of 3 signals heard · '+n.calls+' answered calls</p>'+
          (s.offers.includes(v.id) ? '<p>'+v.pledge+'</p>' : n.sample || (v.id === 'kiln' && n.calls) ? '<p>'+v.ready+'</p>' : '') +
          s.flights.filter(f => f.id === v.id).map(ledger).join('') +
          (s.events.some(e => e.id === v.id) ? s.events.filter(e => e.id === v.id).map(entry).join('') :
          '<p>Listen to this signal to learn what the voice wants.</p>');
      case 'restart':
        return heading('Begin again', 'Restart the voyage?') +
          '<p>Starting again clears this flight log and all contact memories. The voices keep their motives. Long night gives you a tighter deadline and a brighter trail.</p>'+
          restartButton(false) + restartButton(true) + '<button class="secondary" data-close>Keep playing</button>';
      case 'fate':
        return heading(s.year === s.limit ? 'The flare arrives' : 'Shelter · Year ' + pad(s.year), 'Choose our fate') +
          '<p>' + (s.year === s.limit ? 'The star has opened. Our final decision is all that remains.' :
          'Choosing an ending commits Hearth now. You can also wait for more possibilities.') + '</p>' +
          F.choices(s).map(id => {
            const a = F.byId[id] || F.endings[id];
            return '<button class="choice" data-fate="'+id+'"><span>'+a.offer+'<small>'+a.price+'</small></span>→</button>';
          }).join('') + (s.year < s.limit ? '<button class="secondary" data-close>Keep listening</button>' : '');
      case 'ending': {
        const a = F.byId[s.ended] || F.endings[s.ended], lost = ['hunt','flare'].includes(s.ended);
        const title = lost ? 'Hearth lost' : s.ended === 'archive' ? 'A copy survives' : 'Hearth saved';
        return heading(title + ' · Year ' + pad(s.year), a.finale) +
          '<canvas class="portrait" id="ending-plate" aria-hidden="true"></canvas>' +
          '<p class="ending">'+a.end+'</p>' +
          (lost ? '<p class="summary">'+(s.ended === 'hunt' ? 'Trace was '+s.trace+' at impact. Two Hide orders after a full lock will bring it down to 2.' :
            'A probe is only half a shield order. Hide once per returned pattern, or follow a voice’s clues to earn asylum.')+'</p>' : '') +
          '<p class="footnote">'+s.orders.length+' orders · '+s.woven.length+' shield layers · '+s.offers.length+' offers</p>'+
          '<button class="primary" data-open="restart">Begin again</button><button class="secondary" data-close>Inspect the final sky</button>';
      }
    }
  }
  function open(type) {
    $('sheet').innerHTML = content(type);
    if ($('ending-plate')) art.plate($('ending-plate'), F.byId[state.ended] || (state.ended === 'hunt' ? F.byId.thorn : state.ended === 'flare' ? F.byId.kiln : F.byId.choir));
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('close').focus({preventScroll:true});
  }
  function reset(hard) {
    state = F.fresh(hard); selected = 0; lenses.clear();
    dialog.close(); render(); window.scrollTo(0,0);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.disabled || document.hidden) return;
    const d = b.dataset;
    if (d.open) open(d.open);
    else if (d.order) order(d.order);
    else if (d.visit) { dialog.close(); pick(F.voices.findIndex(v => v.id === d.visit)); }
    else if (d.reset) reset(d.reset === 'hard');
    else if (d.fate && F.settle(state, d.fate)) { render(); open('ending'); tone('reward'); }
    else if (d.close !== undefined || b.id === 'close') dialog.close();
    else if (b.id === 'previous') pick(selected - 1);
    else if (b.id === 'next') pick(selected + 1);
    else if (b.id === 'resolve') open(state.ended ? 'ending' : 'fate');
    else if (b.id === 'advisory') open(state.hunt ? 'trace' : 'shield');
    else if (b.id === 'sound') toggleSound();
    else if (b.id === 'lens') {
      const id = current().id;
      if (lenses.has(id)) lenses.delete(id); else lenses.add(id);
      render();
    }
  });
  document.addEventListener('keydown', e => {
    if (document.hidden || dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    const key = e.key.toLowerCase(), actions = {l:'listen', p:'probe', r:'reveal', h:'hide'};
    const panels = {'?':'guide', j:'log', f:'flights', m:'memory'};
    if (Object.hasOwn(actions, key)) order(actions[key]);
    else if (key === 'v' && !$('lens').hidden) $('lens').click();
    else if (Object.hasOwn(panels, key)) open(panels[key]);
    else if (key === 'arrowright' || key === 'arrowleft') pick(selected + (key === 'arrowright' ? 1 : -1));
    else if (/^[1-5]$/.test(key)) pick(Number(key) - 1);
    else return;
    e.preventDefault();
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
  buildMap();
  render();
  visibility();
  art.sky($('stars'));
})();
