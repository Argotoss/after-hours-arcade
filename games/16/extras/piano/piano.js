(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const sound = window.dustSound;
  const theatre = window.dustTheatre;
  const roll = byId('roll');
  const ruler = byId('ruler');
  const narrowScreen = window.matchMedia('(max-width: 570px)');
  const zoomButtons = Array.from(byId('zoom').children);
  const guide = byId('guide');
  const playButton = byId('play');
  const tempo = byId('tempo');
  const volume = byId('volume');
  const preset = byId('preset');
  const names = ['E5', 'D5', 'C5', 'A4', 'G4', 'E4', 'D4', 'C4', 'E3', 'C3', 'A2'];
  const keys = 'kjhgfdsacxz';
  const steps = 16;
  const melodyRows = 8;
  const bassMask = 7 << melodyRows;

  // Each entry is one eighth-note column. Space-separated notes sound together.
  const songs = [
    {bpm: 76, score: [
      'A2 E4 A4', '', 'C5', 'D5', 'C3 E5', '', 'C5', 'A4',
      'E3 G4', '', 'E4', 'G4', 'A2 C4 A4', '', 'E4', 'D4'
    ]},
    {bpm: 96, score: [
      'C3 C4', 'G4', 'C5', 'E4', 'A2 A4', 'C5', 'E5', '',
      'E3 D5', 'A4', 'G4', 'E4', 'C3 C4 G4', '', 'E4', 'G4'
    ]},
    {bpm: 64, score: [
      'A2 E4 C5', '', '', 'A4', 'E3 G4', 'D4', '', 'E4',
      'C3 G4 E5', '', 'D5', '', 'A2 C5', 'A4', 'E4', ''
    ]},
    {bpm: 84, score: [
      'E3 E4', 'A4', '', 'D5', 'C3 C5', '', 'G4', 'A4',
      'A2 C4 E4', '', 'A4', 'C5', 'E3 D5', 'G4', '', 'D4'
    ]}
  ];
  function fresh(id) {
    const song = songs[id];
    const notes = song.score.map(column => column ? column.split(' ').reduce((mask, name) =>
      mask | (1 << names.indexOf(name)), 0) : 0);
    return {id, notes, bass: true, bpm: song.bpm};
  }
  let piece = fresh(0);
  const copy = () => ({...piece, notes: piece.notes.slice()});
  const equal = (a, b) => a.id === b.id && a.bass === b.bass && a.bpm === b.bpm &&
    a.notes.every((mask, col) => mask === b.notes[col]);
  const hasBass = () => piece.notes.some(mask => mask & bassMask);
  const punched = (row, col) => Boolean(piece.notes[col] & (1 << row));
  const history = [];
  const future = [];
  const cells = [];
  const tines = [];
  const marks = [];
  const tineTimers = [];
  let cursor = [3, 0];
  let first = 0;
  let visible = steps;
  let step = 0;
  let colour = 0;
  let cogAngle = 0;
  let running = false;
  let starting = false;
  let generation = 0;
  let timer, lightTimer, messageTimer;
  let tempoBefore = null;
  let stroke = null;
  let hits = [];
  let lastVolume = 60;
  let pointerFocus = false;

  function message(text, duration = 2000) {
    clearTimeout(messageTimer);
    const status = byId('status');
    status.textContent = text;
    messageTimer = setTimeout(() => { status.textContent = ''; }, duration);
  }

  function icon(button, name) {
    button.querySelector('use').setAttribute('href', '#i-' + name);
  }

  function remember(before) {
    if (equal(before, piece)) return;
    history.push(before);
    if (history.length > 100) history.shift();
    future.length = 0;
  }

  function commitTempo() {
    if (!tempoBefore) return;
    remember(tempoBefore);
    tempoBefore = null;
    updateTools();
  }

  function setRange(input, suffix) {
    const position = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min));
    input.style.setProperty('--level', (position * 100) + '%');
    input.setAttribute('aria-valuetext', input.value + suffix);
  }

  function updateTools() {
    byId('undo').disabled = history.length === 0;
    byId('redo').disabled = future.length === 0;
    byId('clear').disabled = !piece.notes.some(Boolean);
    byId('flip').disabled = !piece.notes.some(Boolean);
    const bass = byId('bass');
    const filled = hasBass();
    bass.setAttribute('aria-pressed', String(piece.bass && filled));
    bass.title = (!filled ? 'Write a bassline' : piece.bass ? 'Mute bass' : 'Unmute bass') + ' (B)';
    bass.setAttribute('aria-label', filled ? 'Bass accompaniment' : 'Write a bassline');
    roll.classList.toggle('bass-off', !piece.bass);
    byId('edited').hidden = equal(piece, fresh(piece.id));
  }

  function updateRoll() {
    cells.forEach((line, r) => line.forEach((cell, c) => {
      cell.setAttribute('aria-selected', String(punched(r, c)));
    }));
    preset.value = String(piece.id);
    byId('roll-name').textContent = preset.options[piece.id].text;
    tempo.value = String(piece.bpm);
    byId('bpm').textContent = piece.bpm;
    setRange(tempo, ' beats per minute');
    updateTools();
  }

  function focusCell(row, col, focus = true) {
    cells[cursor[0]][cursor[1]].tabIndex = -1;
    cursor = [Math.min(names.length - 1, Math.max(0, row)), Math.min(steps - 1, Math.max(0, col))];
    if (cursor[1] < first || cursor[1] >= first + visible) setView(cursor[1] < 8 ? 1 : 2);
    const target = cells[cursor[0]][cursor[1]];
    target.tabIndex = 0;
    if (focus) target.focus({preventScroll: pointerFocus});
  }

  function positionHead() {
    const head = byId('head');
    head.hidden = step < first || step >= first + visible;
    head.style.left = (100 * (step - first) / visible) + '%';
    head.style.width = (100 / visible) + '%';
    zoomButtons[1].classList.toggle('passing', running && step < 8);
    zoomButtons[2].classList.toggle('passing', running && step >= 8);
  }

  // Enlarging eight steps leaves the other half playing in the background.
  // Never page underneath a finger during an edit.
  function setView(index) {
    finishStroke();
    first = index === 2 ? 8 : 0;
    visible = index === 0 ? steps : 8;
    const paper = roll.parentElement;
    paper.style.setProperty('--columns', String(visible));
    zoomButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    marks.forEach((mark, col) => {
      mark.hidden = col < first || col >= first + visible;
      mark.tabIndex = col === first ? 0 : -1;
      cells.forEach(line => { line[col].hidden = mark.hidden; });
    });
    if (cursor[1] < first || cursor[1] >= first + visible) {
      focusCell(cursor[0], first + cursor[1] % visible, false);
    }
    positionHead();
  }

  function bindStripNavigation(buttons, vertical) {
    buttons.forEach((button, index) => {
      button.tabIndex = index === 0 ? 0 : -1;
      button.addEventListener('focus', () => buttons.forEach(b => { b.tabIndex = b === button ? 0 : -1; }));
      button.addEventListener('keydown', event => {
        const previous = vertical ? 'ArrowUp' : 'ArrowLeft';
        const next = vertical ? 'ArrowDown' : 'ArrowRight';
        let target;
        if (event.key === previous) target = index - 1;
        else if (event.key === next) target = index + 1;
        else if (event.key === 'Home') target = 0;
        else if (event.key === 'End') target = buttons.length - 1;
        else return;
        event.preventDefault();
        const destination = Math.max(0, Math.min(target, buttons.length - 1));
        if (buttons === marks && marks[destination].hidden) setView(destination < 8 ? 1 : 2);
        buttons[destination].focus();
      });
    });
  }

  function buildPaper() {
    for (let col = 0; col < steps; col++) {
      const mark = document.createElement('button');
      mark.textContent = String(col + 1);
      mark.setAttribute('aria-label', 'Cue step ' + (col + 1));
      mark.title = 'Start here';
      mark.addEventListener('click', () => cue(col));
      marks.push(mark);
      ruler.append(mark);
    }
    names.forEach((name, row) => {
      const bass = row >= melodyRows;
      const key = document.createElement('button');
      key.className = 'tine' + (bass ? ' bass' : '');
      const shortcut = keys[row].toUpperCase();
      const hint = document.createElement('small');
      hint.textContent = shortcut;
      key.append(hint, name);
      key.title = 'Play ' + name + ' (' + shortcut + ')';
      key.setAttribute('aria-label', key.title);
      key.setAttribute('aria-keyshortcuts', shortcut);
      key.addEventListener('pointerdown', event => {
        if (event.button === 0 && event.pointerType !== 'touch') audition(row);
      });
      key.addEventListener('pointerup', event => {
        if (event.pointerType === 'touch') audition(row);
      });
      key.addEventListener('click', event => { if (event.detail === 0) audition(row); });
      byId('tines').append(key);
      tines.push(key);
      const staff = document.createElement('div');
      staff.className = 'staff' + (bass ? ' bass' : '');
      staff.setAttribute('role', 'row');
      const line = [];
      for (let col = 0; col < steps; col++) {
        const cell = document.createElement('button');
        cell.className = 'hole';
        cell.tabIndex = -1;
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-colindex', String(col + 1));
        cell.setAttribute('aria-label', (bass ? 'Bass ' : '') + name + ', step ' + (col + 1));
        cell.addEventListener('click', e => {
          // A pointer stroke has already been applied on pointerdown.
          if (e.detail !== 0) return;
          focusCell(row, col);
          toggleOne(row, col);
        });
        line.push(cell);
        staff.append(cell);
      }
      cells.push(line);
      roll.append(staff);
    });
    bindStripNavigation(tines, true);
    bindStripNavigation(marks, false);
    focusCell(...cursor, false);
  }

  function lightTine(row) {
    const key = tines[row];
    key.classList.add('sounding');
    clearTimeout(tineTimers[row]);
    tineTimers[row] = setTimeout(() => key.classList.remove('sounding'), 174);
  }

  function showStep(col, rows = []) {
    marks[step].classList.remove('cued');
    marks[step].removeAttribute('aria-current');
    for (const cell of hits) cell.classList.remove('hit');
    if (col !== step) {
      cogAngle += 22.5;
      byId('cog').style.transform = 'rotate(' + cogAngle + 'deg)';
    }
    step = col;
    marks[step].classList.add('cued');
    marks[step].setAttribute('aria-current', 'step');
    positionHead();
    hits = rows.map(row => cells[row][col]);
    hits.forEach(cell => cell.classList.add('hit'));
    rows.forEach(lightTine);
    theatre.cue(running ? col : -1, rows, colour);
  }

  function warning() {
    const text = 'Sound could not start. Try Play again in a browser with Web Audio.';
    byId('audio-warning').textContent = text;
    message(text, 5500);
  }

  async function audition(row) {
    if (document.hidden) return;
    lightTine(row);
    try {
      if (await sound.wake()) sound.chord([row], sound.now() + .003, .89);
    } catch { warning(); }
  }

  // Audio is queued slightly ahead on its own clock. Each visual tick gets a
  // separate timeout so the lamp and perforations follow the audible strike.
  function schedule(col, time, palette) {
    if (!running || document.hidden) return;
    const when = Math.max(time, sound.now() + .007);
    const rows = [];
    for (let row = 0; row < names.length; row++) {
      if (punched(row, col) && (row < melodyRows || piece.bass)) rows.push(row);
    }
    sound.chord(rows, when, col % 4 === 0 ? 1 : col % 2 === 0 ? .93 : .83);
    lightTimer = setTimeout(() => {
      if (!running || document.hidden) return;
      colour = palette;
      showStep(col, piece.bass ? rows : rows.filter(row => row < melodyRows));
    }, Math.max(0, (when - sound.now()) * 1000));
    const next = (col + 1) % steps;
    const nextTime = when + 30 / piece.bpm;
    timer = setTimeout(() => schedule(next, nextTime, next === 0 ? (palette + 1) % 4 : palette),
      Math.max(0, (nextTime - sound.now() - .073) * 1000));
  }

  function stopTimers() {
    clearTimeout(timer);
    clearTimeout(lightTimer);
    tineTimers.forEach(id => clearTimeout(id));
    tines.forEach(key => key.classList.remove('sounding'));
  }

  function transportUI() {
    document.body.classList.toggle('playing', running);
    icon(playButton, running || starting ? 'pause' : 'play');
    playButton.querySelector('span').textContent = running || starting ? 'Pause' : 'Play';
  }

  function pause(hidden = false) {
    generation++;
    running = starting = false;
    stopTimers();
    sound.setPlaying(false);
    sound.silence(hidden);
    transportUI();
    showStep(step);
  }

  async function togglePlay() {
    if (running || starting) { pause(); return; }
    const token = ++generation;
    starting = true;
    transportUI();
    try {
      const ready = await sound.wake();
      if (generation !== token || document.hidden) return;
      starting = false;
      if (!ready) { transportUI(); return; }
      running = true;
      sound.setPlaying(true);
      byId('audio-warning').textContent = '';
      transportUI();
      schedule(step, sound.now() + .035, colour);
    } catch {
      if (generation === token) { pause(); warning(); }
    }
  }

  function cue(col) {
    stopTimers();
    if (!starting) sound.silence();
    if (col < first || col >= first + visible) setView(col < 8 ? 1 : 2);
    showStep(col);
    if (running) schedule(col, sound.now() + .024, colour);
  }

  function change(operation, text, rewind = false) {
    finishStroke();
    commitTempo();
    const before = copy();
    operation();
    remember(before);
    updateRoll();
    if (rewind) {
      colour = piece.id;
      cue(0);
    }
    message(text);
  }

  function restore(redo) {
    finishStroke();
    commitTempo();
    const from = redo ? future : history;
    const to = redo ? history : future;
    if (!from.length) return;
    to.push(copy());
    piece = from.pop();
    updateRoll();
    colour = piece.id;
    cue(step);
    message(redo ? 'Redone' : 'Undone', 1100);
  }

  function flip() {
    if (!piece.notes.some(Boolean)) return;
    change(() => piece.notes.reverse(), 'Roll flipped end to end', true);
  }

  function bass() {
    const write = !hasBass();
    change(() => {
      if (write) {
        // Choose a root from the current chord or use a gentle Am–C–Em–Am turn.
        const roots = [10, 9, 8, 10];
        for (let beat = 0; beat < 4; beat++) {
          const start = beat * 4;
          const note = piece.notes[start];
          let root = roots[beat];
          if (note & (1 << 3)) root = 10;
          else if (note & ((1 << 2) | (1 << 7))) root = 9;
          else if (note & ((1 << 0) | (1 << 5))) root = 8;
          piece.notes[start] |= 1 << root;
        }
        piece.bass = true;
      } else {
        piece.bass = !piece.bass;
        if (!piece.bass) sound.dampBass();
      }
    }, write ? 'Bassline written to the green rows' : piece.bass ? 'Bass muted' : 'Bass on');
  }

  function punch(row, col, on) {
    if (punched(row, col) === on) return;
    piece.notes[col] ^= 1 << row;
    if (on && row >= melodyRows) piece.bass = true;
    cells[row][col].setAttribute('aria-selected', String(on));
    if (on && !running && (!stroke || stroke.lastSound !== row)) {
      // Some mobile browsers unlock audio on touch release only. Keep the
      // latest pitch so a long first stroke cannot queue a burst of notes.
      if (stroke?.touch && !sound.ready()) stroke.releasePitch = row;
      else audition(row);
      if (stroke) stroke.lastSound = row;
    }
  }

  function toggleOne(row, col, eraseOnly = false) {
    finishStroke();
    commitTempo();
    const before = copy();
    punch(row, col, !eraseOnly && !punched(row, col));
    remember(before);
    updateTools();
  }

  function field(event) {
    const rect = roll.getBoundingClientRect();
    const col = first + Math.floor((event.clientX - rect.left) / rect.width * visible);
    const row = Math.floor((event.clientY - rect.top) / rect.height * names.length);
    return col < first || col >= first + visible || row < 0 || row >= names.length ? null : [row, col];
  }

  function finishStroke(event) {
    if (!stroke || (event && stroke.id !== event.pointerId)) return;
    const completed = stroke;
    stroke = null;
    if (roll.hasPointerCapture(completed.id)) roll.releasePointerCapture(completed.id);
    remember(completed.before);
    updateTools();
    if (event?.type === 'pointerup' && completed.releasePitch !== undefined && !running) {
      audition(completed.releasePitch);
    }
  }

  roll.addEventListener('pointerdown', event => {
    if (stroke || event.button !== 0 || !event.isPrimary) return;
    const at = field(event);
    if (!at) return;
    event.preventDefault();
    commitTempo();
    const [row, col] = at;
    stroke = {id: event.pointerId, before: copy(), row, col, on: !punched(row, col),
      lastSound: -1, touch: event.pointerType === 'touch'};
    roll.setPointerCapture(event.pointerId);
    focusCell(row, col);
    punch(row, col, stroke.on);
    updateTools();
  });
  roll.addEventListener('pointermove', event => {
    if (!stroke || event.pointerId !== stroke.id) return;
    const at = field(event);
    if (!at) return;
    const [row, col] = at;
    const dr = row - stroke.row;
    const dc = col - stroke.col;
    const count = Math.max(Math.abs(dr), Math.abs(dc));
    if (!count) return;
    for (let i = 1; i <= count; i++) {
      punch(stroke.row + Math.round(dr * i / count), stroke.col + Math.round(dc * i / count), stroke.on);
    }
    stroke.row = row;
    stroke.col = col;
    focusCell(row, col);
    updateTools();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) roll.addEventListener(type, finishStroke);
  roll.addEventListener('contextmenu', event => event.preventDefault());
  roll.addEventListener('keydown', event => {
    pointerFocus = false;
    const [row, col] = cursor;
    switch (event.key) {
      case 'ArrowRight': focusCell(row, col + 1); break;
      case 'ArrowLeft': focusCell(row, col - 1); break;
      case 'ArrowDown': focusCell(row + 1, col); break;
      case 'ArrowUp': focusCell(row - 1, col); break;
      case 'Home': focusCell(row, 0); break;
      case 'End': focusCell(row, steps - 1); break;
      case 'Backspace':
      case 'Delete': toggleOne(row, col, true); break;
      case 'Enter':
        if (!event.repeat) toggleOne(row, col);
        break;
      default: return;
    }
    event.preventDefault();
  });

  function adjustVolume() {
    const level = volume.valueAsNumber;
    if (level > 0) lastVolume = level;
    sound.setVolume(level / 100);
    setRange(volume, '%');
    icon(byId('mute'), level ? 'volume' : 'muted');
    const action = level ? 'Mute' : 'Unmute';
    byId('mute').setAttribute('aria-label', action);
    byId('mute').title = action + ' (M)';
  }

  function mute() {
    volume.value = volume.valueAsNumber ? '0' : String(lastVolume);
    adjustVolume();
  }

  function help() {
    if (guide.open) { guide.close(); return; }
    finishStroke();
    guide.showModal();
  }

  byId('help').addEventListener('click', help);
  zoomButtons.forEach((button, i) => button.addEventListener('click', () => {
    setView(i);
    if (!running && (step < first || step >= first + visible)) cue(first);
  }));
  narrowScreen.addEventListener('change', () => setView(0));
  byId('close').addEventListener('click', () => guide.close());
  guide.addEventListener('click', event => {
    if (event.target !== guide) return;
    const rect = guide.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) guide.close();
  });
  playButton.addEventListener('click', togglePlay);
  byId('restart').addEventListener('click', () => cue(0));
  byId('mute').addEventListener('click', mute);
  volume.addEventListener('input', adjustVolume);
  tempo.addEventListener('input', () => {
    if (!tempoBefore) tempoBefore = copy();
    piece.bpm = tempo.valueAsNumber;
    byId('bpm').textContent = piece.bpm;
    setRange(tempo, ' beats per minute');
    updateTools();
  });
  tempo.addEventListener('change', commitTempo);
  tempo.addEventListener('blur', commitTempo);
  byId('undo').addEventListener('click', () => restore(false));
  byId('redo').addEventListener('click', () => restore(true));
  byId('flip').addEventListener('click', flip);
  byId('bass').addEventListener('click', bass);
  byId('clear').addEventListener('click', () => {
    change(() => {
      piece.notes.fill(0);
      piece.bass = true;
    }, 'Roll cleared · Undo to bring it back', true);
  });
  preset.addEventListener('change', () => {
    const reset = preset.value === 'restore';
    const id = reset ? piece.id : Number(preset.value);
    change(() => { piece = fresh(id); }, preset.options[id].text + (reset ? ' restored' : ' loaded'), true);
    if (pointerFocus) preset.blur();
  });

  document.addEventListener('pointerdown', () => { pointerFocus = true; }, true);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.isComposing || event.altKey) return;
    const key = event.key.toLowerCase();
    if (event.key === 'Tab') pointerFocus = false;
    if (event.key === '?' && !event.repeat) {
      event.preventDefault();
      help();
      return;
    }
    if (guide.open) return;
    if (event.metaKey || event.ctrlKey) {
      if (key === 'z' || key === 'y') {
        event.preventDefault();
        restore(key === 'y' || event.shiftKey);
      }
      return;
    }
    if (event.target === preset) return;
    if (event.code === 'Space' || event.key === ' ') {
      if (!pointerFocus && event.target instanceof HTMLButtonElement && !roll.contains(event.target)) return;
      event.preventDefault();
      if (!event.repeat) togglePlay();
      return;
    }
    if (event.repeat) return;
    const row = keys.indexOf(key);
    if (row !== -1) audition(row);
    else if (key === 'b') bass();
    else if (key === 'v') flip();
    else if (key === 'm') mute();
    else if (key === 'r') cue(0);
    else return;
    event.preventDefault();
  });

  function sleep() {
    finishStroke();
    pause(true);
    clearTimeout(messageTimer);
    byId('status').textContent = '';
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) sleep(); });
  window.addEventListener('pagehide', sleep);
  window.addEventListener('blur', () => finishStroke());

  buildPaper();
  updateRoll();
  adjustVolume();
  showStep(0);
})();
