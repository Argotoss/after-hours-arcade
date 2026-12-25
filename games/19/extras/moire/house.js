(() => {
  'use strict';
  const rooms = [
    {
      name: 'Orchard of Hours',
      description: 'A brass circle hangs above an orange orchard. A canal winds between two terraces to a distant bell tower.',
      prompt: 'Slide the two half-suns into the brass circle. Drag the glass or use the controls below.',
      verse: 'Each orange holds one hour of daylight. At dusk, the gardeners hang them in the sky.',
      center: [500, 314], goal: [66, 34], start: [12, 89],
      axes: [[3.26, 0], [3.26, 0]], links: [0, 0], note: 220
    },
    {
      name: 'The Rising Sea',
      description: 'Three streams meet a floating stone basin. White sails climb above a village on the shore.',
      prompt: 'The upper half pulls the lower one along. Set the upper half in the circle first.',
      verse: 'On the first morning of summer, the sea rises to visit the rain. A few boats always go along.',
      center: [532, 318], goal: [42, 68], start: [92, 13],
      axes: [[2.9, -1.02], [2.65, 1.08]], links: [0, .38], note: 261.63
    },
    {
      name: 'House of Wings',
      description: 'White paper birds gather at an open staircase between pink towers at sunset.',
      prompt: 'Now both screens pull at each other. Alternate small moves until the two halves meet in the circle.',
      verse: 'The birds made these stairs one winter, folding the sky into steps. Each spring they take one away.',
      center: [476, 311], goal: [35, 59], start: [86, 16],
      axes: [[2.6, .93], [2.6, -.93]], links: [.39, -.42], note: 293.66
    }
  ];
  const byId = id => document.getElementById(id);
  const house = byId('house');
  const plate = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const playing = byId('playing');
  const opened = byId('opened');
  const sliders = [byId('red'), byId('blue')];
  const readings = [byId('redReading'), byId('blueReading')];
  const tabs = Array.from(document.querySelectorAll('nav button'));
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = byId('still');
  const instructions = byId('instructions');
  const audioButton = byId('audio');
  const tolerance = 3;
  const fresh = room => ({ values: [...room.start], solved: false, hint: false });
  let states = rooms.map(fresh);
  let current = 0;
  let drag = null;
  let centers = [];
  let audio = null;
  let soundOn = false;
  let lastRelease = -Infinity;
  let preferStill = false;

  house.appendChild(plate);
  function announce(message) {
    byId('announcement').textContent = message;
  }

  // A chime is created only after the sound button has been pressed.
  // There are no timers, fetched samples, or continuously running voices.
  function chime(notes) {
    if (!soundOn || !audio || document.hidden || instructions.open) return;
    const start = audio.currentTime + .016;
    const tone = rooms[current].note;
    notes.forEach((ratio, i) => {
      const t = start + i*.16;
      const wave = audio.createOscillator();
      const gain = audio.createGain();
      wave.type = 'sine';
      wave.frequency.value = tone * ratio;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(.052, t+.035);
      gain.gain.exponentialRampToValueAtTime(.0001, t+1.55);
      wave.connect(gain);
      gain.connect(audio.destination);
      wave.start(t);
      wave.stop(t+1.6);
      wave.onended = () => { wave.disconnect(); gain.disconnect(); };
    });
  }

  function soundUI() {
    audioButton.setAttribute('aria-pressed', String(soundOn));
    audioButton.querySelector('span').textContent = soundOn ? 'Sound on' : 'Sound off';
    audioButton.querySelector('use').setAttribute('href', soundOn ? '#speaker' : '#muted');
  }

  function mute() {
    const old = audio;
    soundOn = false;
    audio = null;
    soundUI();
    if (old && old.state !== 'closed') old.close().catch(() => {});
  }

  audioButton.addEventListener('click', async () => {
    if (audio) { mute(); return; }
    const Audio = window.AudioContext || window.webkitAudioContext;
    try {
      if (!Audio) throw new Error('No audio');
      const context = new Audio();
      audio = context;
      await context.resume();
      if (audio !== context) return;
      soundOn = true;
      soundUI();
      if (document.hidden || instructions.open) context.suspend().catch(() => {});
      else chime([1, 1.5]);
    } catch {
      mute();
      announce('Sound is unavailable in this browser.');
      audioButton.disabled = true;
      audioButton.setAttribute('aria-label', 'Sound unavailable');
      audioButton.querySelector('span').textContent = 'Sound unavailable';
    }
  });

  // Signed distances along the two rails. In the last two rooms the
  // second term transfers some of the other screen's travel to this one.
  function offsets() {
    const room = rooms[current];
    const relative = states[current].values.map((v, i) => v - room.goal[i]);
    return relative.map((v, i) => v + room.links[i] * relative[1-i]);
  }

  function paint() {
    const room = rooms[current];
    const state = states[current];
    const shift = offsets();
    const [cx, cy] = room.center;
    house.classList.toggle('solved', state.solved);
    playing.classList.toggle('hints', state.hint);
    byId('hint').setAttribute('aria-pressed', String(state.hint));
    byId('hint').querySelector('span').textContent = state.hint ? 'Hide marks' : 'Show marks';
    const distance = Math.min(1, Math.hypot(...shift) / 55);
    house.querySelector('.haze').setAttribute('opacity', .07 + .13 * distance);
    centers = shift.map((delta, i) => {
      const [dx, dy] = room.axes[i];
      const x = cx + dx*delta, y = cy + dy*delta;
      const aligned = Math.abs(delta) <= tolerance;
      const input = sliders[i];
      const value = state.values[i];
      const direction = aligned ? 'On ring' : delta < 0 ? 'Move right' : 'Move left';
      const onMark = value === room.goal[i];
      const mark = onMark ? 'On mark · ' + value : value + ' · mark ' + room.goal[i];
      const rail = input.closest('.rail');
      rail.classList.toggle('aligned', state.hint ? onMark : aligned);
      rail.style.setProperty('--goal', room.goal[i] / 100);
      input.value = value;
      readings[i].textContent = state.hint ? mark : direction;
      input.setAttribute('aria-valuetext', value + ' of 100. ' +
        (state.hint ? 'Mark at ' + room.goal[i] : direction));
      byId('half' + i).setAttribute('transform', 'translate(' + x + ' ' + y + ')');

      // Pattern displacement is intentionally smaller than handle travel.
      // In reduced motion mode the etching stays still as the pieces move.
      const offset = still.checked ? 0 : delta;
      const angle = (i ? 1 : -1) * [0, 4.5, 11][current] + offset * .046;
      const gx = cx + offset * dx * .23;
      const gy = cy + offset * (current === 1 ? .75 : dy * .22);
      const glass = byId('glass' + i);
      glass.setAttribute('transform', 'translate(' + gx + ' ' + gy + ') rotate(' + angle + ')');
      glass.setAttribute('opacity', .48 + .42 * Math.min(1, Math.abs(delta)/42));
      return [x, y + (i ? 22 : -22)];
    });
  }

  function nextRoom() {
    for (let step = 1; step <= rooms.length; step++) {
      const index = (current + step) % rooms.length;
      if (!states[index].solved) return index;
    }
    return -1;
  }

  function showState() {
    const solved = states[current].solved;
    tabs.forEach((tab, i) => {
      if (i === current) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
      tab.classList.toggle('done', states[i].solved);
      tab.setAttribute('aria-label', 'Room ' + (i + 1) + ', ' + rooms[i].name +
        (states[i].solved ? ', open' : ''));
    });
    opened.hidden = !solved;
    playing.hidden = solved;
    if (solved) {
      const done = nextRoom() < 0;
      byId('seal').textContent = done ? 'All three rooms open' : 'Room open';
      byId('verse').textContent = rooms[current].verse;
      byId('next').querySelector('span').textContent = done ? 'Begin again' : 'Next room';
    }
    byId('pictureDesc').textContent = rooms[current].description + (solved ?
      ' Both halves of the sun are joined.' : ' Two engraved screens slide in front of the view.');
    paint();
  }

  function endDrag() {
    const old = drag;
    drag = null;
    house.classList.remove('dragging');
    if (old && house.hasPointerCapture(old.id)) house.releasePointerCapture(old.id);
  }

  function visit(index, focus = false) {
    endDrag();
    current = index;
    const room = rooms[index];
    const words = room.name.split(' ');
    const last = document.createElement('em');
    last.textContent = words.pop();
    byId('name').replaceChildren(words.join(' ') + ' ', last);
    byId('pictureTitle').textContent = room.name;
    byId('prompt').textContent = room.prompt;
    plate.innerHTML = Plates.build(index, room.center);
    showState();
    announce('Room ' + (index + 1) + '. ' + room.name + '. ' +
      (states[index].solved ? room.verse : room.prompt));
    if (focus) byId('name').focus({ preventScroll: true });
  }

  function move(i, value) {
    const state = states[current];
    if (state.solved) return;
    state.values[i] = Math.max(0, Math.min(100, Math.round(value)));
    if (!offsets().every(distance => Math.abs(distance) <= tolerance)) {
      paint();
      return;
    }
    const keyboard = sliders.includes(document.activeElement);
    const room = rooms[current];
    endDrag();
    state.values = [...room.goal];
    state.solved = true;
    showState();
    chime(nextRoom() < 0 ? [1, 1.25, 1.5, 2, 2.5] : [1, 1.5, 2]);
    announce(byId('seal').textContent + '. ' + room.verse);
    if (keyboard) byId('next').focus({ preventScroll: true });
  }

  function released(i) {
    const now = performance.now();
    if (!soundOn || states[current].solved || now - lastRelease < 240) return;
    lastRelease = now;
    if (Math.abs(offsets()[i]) <= tolerance) chime([i ? 1.5 : 1, 2]);
    else chime([i ? .75 : 1]);
  }

  sliders.forEach((input, i) => {
    input.addEventListener('input', () => move(i, input.valueAsNumber));
    input.addEventListener('change', () => released(i));
  });

  function position(event) {
    const matrix = house.getScreenCTM();
    if (!matrix) return null;
    const point = house.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    return point.matrixTransform(matrix.inverse());
  }

  house.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || drag || states[current].solved ||
        !event.target.classList.contains('draggable')) return;
    const start = position(event);
    if (!start) return;
    const distances = centers.map(([x, y]) => Math.hypot(start.x-x, start.y-y));
    const i = distances[0] <= distances[1] ? 0 : 1;
    drag = { id: event.pointerId, start, i, value: states[current].values[i] };
    house.setPointerCapture(event.pointerId);
    house.classList.add('dragging');
    event.preventDefault();
  });

  house.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const here = position(event);
    if (!here) return;
    const { start, i, value } = drag;
    const [dx, dy] = rooms[current].axes[i];
    // Project the pointer onto the slide, so a diagonal swipe can follow the glass.
    const delta = ((here.x-start.x)*dx + (here.y-start.y)*dy) / (dx*dx + dy*dy);
    move(i, value + delta);
  });

  house.addEventListener('pointerup', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const { i } = drag;
    endDrag();
    released(i);
  });
  for (const event of ['pointercancel', 'lostpointercapture']) {
    house.addEventListener(event, e => {
      if (drag && drag.id === e.pointerId) endDrag();
    });
  }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => {
    if (index !== current) visit(index);
  }));
  byId('hint').addEventListener('click', () => {
    const state = states[current];
    state.hint = !state.hint;
    paint();
    const [red, blue] = rooms[current].goal;
    announce(state.hint ? 'Vermilion mark at ' + red + '. Verdigris mark at ' + blue + '.' : 'Marks hidden.');
  });
  byId('reset').addEventListener('click', () => {
    endDrag();
    const state = states[current];
    state.values = [...rooms[current].start];
    paint();
    announce('The screens are back at the start.');
  });
  byId('replay').addEventListener('click', () => {
    states[current] = fresh(rooms[current]);
    showState();
    sliders[0].focus({ preventScroll: true });
    announce('Room reset. ' + rooms[current].prompt);
  });
  byId('next').addEventListener('click', () => {
    let index = nextRoom();
    if (index < 0) {
      states = rooms.map(fresh);
      index = 0;
    }
    visit(index, true);
  });
  byId('guide').addEventListener('click', () => {
    endDrag();
    instructions.showModal();
    pause();
  });
  instructions.addEventListener('close', pause);
  instructions.addEventListener('click', event => {
    if (event.target !== instructions) return;
    const bounds = instructions.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) instructions.close();
  });

  function pause() {
    const paused = document.hidden || instructions.open;
    document.documentElement.classList.toggle('paused', paused);
    if (paused) endDrag();
    if (!audio || !soundOn) return;
    if (paused) audio.suspend().catch(() => {});
    else audio.resume().catch(() => mute());
  }
  document.addEventListener('visibilitychange', pause);
  window.addEventListener('pagehide', () => {
    endDrag();
    if (audio) audio.suspend().catch(() => {});
  });
  window.addEventListener('pageshow', pause);
  window.addEventListener('blur', endDrag);
  function applyMotion() {
    still.checked = motion.matches || preferStill;
    still.disabled = motion.matches;
    house.classList.toggle('still', still.checked);
    byId('motionNote').textContent = motion.matches
      ? 'Your device has requested reduced motion. The patterns and landscape stay still.'
      : 'Keep the etched lines and landscape still while you move the half-suns.';
    if (plate.hasChildNodes()) paint();
  }
  still.addEventListener('change', () => {
    preferStill = still.checked;
    applyMotion();
  });
  if (motion.addEventListener) motion.addEventListener('change', applyMotion);
  else motion.addListener(applyMotion);
  applyMotion();
  visit(0);
  pause();
})();
