"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const machine = document.querySelector(".machine");
  const platter = document.querySelector(".rotation");
  const disc = $("disc");
  const timeline = $("timeline");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["#ff896c","#ffa778","#f4bf71","#f1d287","#82c9a9","#77c5c6","#91b7e0","#b1a8da"];
  const naturalOrder = () => colors.map((_, i) => i);
  const { records, cutRecord, waveform } = GrooveMusic;
  let index = 0;
  let record = cutRecord(index);
  let order = naturalOrder();
  let reversed = false, looping = false;
  let position = 0, angle = 0, lastDisplay = -1, lastPad = -1, frame;
  let selected = null, padDrag = null, gesture = null;
  let ctx, master, voice, idleTimer, errorTimer;
  let buffers = [];
  let previousVolume = Number($("volume").value);
  const grains = new Set();
  const duration = () => record.duration;
  const chop = () => duration() / 8;
  const speed = () => Number($("tempo").value) / records[index].bpm;
  const wrap = t => (t % duration() + duration()) % duration();
  const pads = [], segments = [];
  const padHint = $("instruction").textContent;
  const announce = message => { $("announcer").textContent = message; };

  // AudioContext construction and resume always follow an explicit playing gesture.
  function openAudio() {
    if (document.hidden) return false;
    clearTimeout(idleTimer);
    try {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        ctx = new Audio({ latencyHint: "interactive" });
        master = ctx.createGain();
        master.gain.value = Number($("volume").value) * .006;
        master.connect(ctx.destination);
      }
      if (ctx.state !== "running") ctx.resume().catch(audioError);
      return true;
    } catch {
      audioError();
      return false;
    }
  }

  function audioError() {
    pauseAll();
    $("notice").textContent = "Audio is unavailable. Try enabling sound for this page.";
    $("notice").hidden = false;
    clearTimeout(errorTimer);
    errorTimer = setTimeout(() => { $("notice").hidden = true; }, 5000);
  }

  function idle() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if (!voice && !gesture && !grains.size && ctx?.state === "running") ctx.suspend().catch(() => {});
    }, 140);
  }

  // Assemble on demand. A mirrored buffer lets the stylus run backwards in Web Audio.
  function getBuffer(backwards) {
    const key = Number(backwards);
    if (buffers[key]) return buffers[key];
    const { channels, chopLength, rate } = record;
    const buffer = ctx.createBuffer(2, channels[0].length, rate);
    channels.forEach((pcm, channel) => {
      const out = buffer.getChannelData(channel);
      order.forEach((item, slot) => {
        out.set(pcm.subarray(item * chopLength, (item + 1) * chopLength), slot * chopLength);
      });
      if (backwards) out.reverse();
    });
    buffers[key] = buffer;
    return buffer;
  }

  function makeSource(backwards, rate) {
    const source = ctx.createBufferSource();
    const env = ctx.createGain();
    source.buffer = getBuffer(backwards);
    source.playbackRate.value = rate;
    source.loop = true;
    env.gain.value = 0;
    source.connect(env);
    env.connect(master);
    return { source, env };
  }

  function elapsed() {
    return voice ? Math.max(0, ctx.currentTime - voice.started) * voice.velocity : 0;
  }

  function halt() {
    if (!voice) return;
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    const offset = elapsed();
    position = wrap(position + offset);
    angle = (angle + offset * 200) % 360;
    const now = ctx.currentTime;
    voice.env.gain.cancelScheduledValues(now);
    voice.env.gain.setTargetAtTime(0, now, .003);
    voice.source.stop(now + .021);
    voice = null;
    idle();
  }

  function launch(at, oneShot = false) {
    halt();
    position = wrap(at);
    if (!openAudio()) {
      looping = false;
      refresh();
      return;
    }
    const { source, env } = makeSource(reversed, speed());
    const now = ctx.currentTime;
    voice = { source, env, started: now, velocity: speed() * (reversed ? -1 : 1), oneShot };
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(1, now + .005);
    source.onended = () => {
      source.disconnect();
      env.disconnect();
      if (voice?.source !== source) return;
      angle = (angle + chop() * Math.sign(voice.velocity) * 200) % 360;
      voice = null;
      looping = false;
      refresh();
      idle();
    };
    source.start(now, reversed ? wrap(-position) : position);
    if (oneShot) {
      const end = now + chop() / speed();
      env.gain.setValueAtTime(1, end - .009);
      env.gain.linearRampToValueAtTime(0, end);
      source.stop(end);
    }
    refresh();
  }

  // Short overlapping grains follow pointer velocity. Holding the record still is silent.
  function scratchGrain(from, velocity, keyboard = false) {
    if (!ctx || !velocity || document.hidden) return;
    const now = ctx.currentTime;
    if (now - gesture.lastGrain < .012) return;
    gesture.lastGrain = now;
    const { source, env } = makeSource(velocity < 0, Math.min(3.9, Math.max(.22, Math.abs(velocity))));
    const length = keyboard ? .125 : .072;
    grains.add(source);
    env.gain.setValueAtTime(0, now);
    env.gain.linearRampToValueAtTime(keyboard ? .61 : .39, now + .005);
    env.gain.linearRampToValueAtTime(0, now + length);
    source.onended = () => {
      grains.delete(source);
      source.disconnect();
      env.disconnect();
      if (!gesture && !voice) idle();
    };
    source.start(now, velocity < 0 ? wrap(-from) : from);
    source.stop(now + length);
  }

  // The animation reads the audio clock so pitch changes cannot drift from the waveform.
  function paint() {
    const offset = elapsed();
    const now = wrap(position + offset);
    const fraction = now / duration();
    const current = Math.floor(wrap(now + (reversed ? -1 : 1) * .000001) / chop());
    const lit = voice || gesture ? current : -1;
    if (lit !== lastPad) {
      pads[lastPad]?.classList.remove("active");
      segments[lastPad]?.classList.remove("on");
      pads[lit]?.classList.add("active");
      segments[lit]?.classList.add("on");
      lastPad = lit;
    }
    const progress = Math.round(fraction * 100);
    if (lastDisplay !== progress) {
      lastDisplay = progress;
      for (const el of [timeline, disc]) {
        el.setAttribute("aria-valuenow", progress);
        el.setAttribute("aria-valuetext", "Chop " + (current + 1) + ", " + progress + "%");
      }
    }
    $("cursor").style.left = (fraction * 100) + "%";
    if (!reduceMotion.matches || gesture?.kind === "disc") {
      platter.style.transform = "rotate(" + ((angle + offset * 200) % 360) + "deg)";
    }
    frame = voice ? requestAnimationFrame(paint) : null;
  }

  function refresh() {
    machine.classList.toggle("playing", !!voice);
    machine.classList.toggle("scrubbing", !!gesture);
    $("play").querySelector("use").setAttribute("href", looping ? "#i-pause" : "#i-play");
    $("play").querySelector("span").textContent = looping ? "Pause" : "Play";
    $("reverse").setAttribute("aria-pressed", reversed);
    if (frame) cancelAnimationFrame(frame);
    paint();
  }

  function toggle() {
    cancelPad();
    finishGesture(false);
    if (looping) {
      looping = false;
      halt();
      refresh();
    } else {
      looping = true;
      launch(position);
    }
  }

  function seek(target) {
    finishGesture(false);
    halt();
    position = wrap(target);
    if (looping) launch(position);
    else refresh();
  }

  function restart() {
    cancelPad();
    halt();
    angle = 0;
    seek(0);
    announce("Back to the start");
  }

  function turnOver() {
    finishGesture(false);
    halt();
    reversed = !reversed;
    if (looping) launch(position);
    else refresh();
    announce(reversed ? "Reverse playback" : "Forward playback");
  }

  function pauseAll() {
    looping = false;
    cancelPad();
    finishGesture(false);
    halt();
    for (const grain of grains) grain.stop();
    refresh();
    idle();
  }

  function slider(input) {
    input.style.setProperty("--pct", (input.value - input.min) / (input.max - input.min) * 100 + "%");
  }

  function showTempo() {
    slider($("tempo"));
    $("bpm").innerHTML = $("tempo").value + " <small>BPM</small>";
    $("tempo").setAttribute("aria-valuetext", $("tempo").value + " beats per minute");
  }

  function volume() {
    const v = Number($("volume").value);
    if (v > 0) previousVolume = v;
    if (master) master.gain.setTargetAtTime(v * .006, ctx.currentTime, .012);
    $("mute").querySelector("use").setAttribute("href", v ? "#i-volume" : "#i-mute");
    $("mute").setAttribute("aria-label", v ? "Mute" : "Unmute");
    $("mute").title = (v ? "Mute" : "Unmute") + " (M)";
    $("volume").setAttribute("aria-valuetext", v + "%");
    slider($("volume"));
  }

  function mute() {
    $("volume").value = Number($("volume").value) ? 0 : previousVolume;
    volume();
    announce(Number($("volume").value) ? "Sound on" : "Muted");
  }

  function renderChops() {
    buffers = [];
    order.forEach((item, slot) => {
      const pad = pads[slot];
      pad.style.setProperty("--top", colors[item]);
      pad.dataset.chop = item + 1;
      pad.setAttribute("aria-label", "Pad " + (slot + 1) + ", chop " + (item + 1));
      pad.innerHTML = "<span>" + (slot + 1) + "</span>" + waveform(record, item, 29);
      segments[slot].innerHTML = waveform(record, item, 22);
    });
  }

  function changeRecord(direction) {
    cancelPad();
    finishGesture(false);
    halt();
    index = (index + direction + records.length) % records.length;
    record = cutRecord(index);
    order = naturalOrder();
    position = angle = 0;
    $("tempo").value = records[index].bpm;
    $("song").textContent = records[index].name;
    $("side").textContent = "Side " + "ABC"[index];
    machine.dataset.record = index;
    showTempo();
    renderChops();
    if (looping) launch(0);
    else refresh();
  }

  function reorder(next, message) {
    cancelPad();
    finishGesture(false);
    halt();
    order = next;
    renderChops();
    if (looping) launch(position);
    else refresh();
    announce(message);
  }

  function swap(i, j) {
    if (i === j) { cancelPad(); return; }
    const next = order.slice();
    [next[i], next[j]] = [next[j], next[i]];
    reorder(next, "Swapped pads " + (i + 1) + " and " + (j + 1));
  }

  function shuffle() {
    const next = order.slice();
    for (let i = next.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (next.every((item, slot) => item === order[slot])) next.push(next.shift());
    reorder(next, "Chops shuffled");
  }

  function activatePad(slot, pick) {
    if (gesture) return;
    if (selected !== null) {
      swap(selected, slot);
    } else if (pick) {
      selected = slot;
      pads[slot].classList.add("picked");
      $("instruction").textContent = "Swap " + (slot + 1) + " with…";
      announce("Pad " + (slot + 1) + " selected. Choose another pad or press Escape.");
    } else {
      launch((slot + Number(reversed)) * chop(), !looping);
    }
  }

  function cancelPad() {
    if (padDrag) {
      const { slot, id, ghost, target } = padDrag;
      padDrag = null;
      const pad = pads[slot];
      if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
      pad.classList.remove("dragging", "down");
      ghost?.remove();
      target?.classList.remove("target");
    }
    pads[selected]?.classList.remove("picked");
    selected = null;
    $("instruction").textContent = padHint;
  }

  function movePad(event) {
    const d = padDrag;
    if (!d || d.id !== event.pointerId) return;
    const pad = pads[d.slot];
    if (!d.ghost) {
      if (Math.hypot(event.clientX - d.x, event.clientY - d.y) < 7) return;
      const rect = pad.getBoundingClientRect();
      d.ghost = pad.cloneNode(true);
      d.ghost.className = "key pad ghost";
      d.ghost.tabIndex = -1;
      d.ghost.setAttribute("aria-hidden", true);
      d.ghost.style.width = rect.width + "px";
      d.ghost.style.height = rect.height + "px";
      machine.append(d.ghost);
      pad.classList.add("dragging");
    }
    d.ghost.style.left = event.clientX + "px";
    d.ghost.style.top = event.clientY + "px";
    const drop = document.elementFromPoint(event.clientX, event.clientY)?.closest("#pads .pad");
    d.target?.classList.remove("target");
    d.target = drop && drop !== pad ? drop : null;
    d.target?.classList.add("target");
    $("instruction").textContent = d.target ? "Swap " + (d.slot + 1) + " ↔ " + (pads.indexOf(drop) + 1) : "Drop on a pad";
  }

  function bindPad(pad, slot) {
    pad.addEventListener("pointerdown", event => {
      if (event.button !== 0 || gesture || padDrag) return;
      padDrag = { slot, id: event.pointerId, x: event.clientX, y: event.clientY };
      pad.setPointerCapture(event.pointerId);
      pad.classList.add("down");
    });
    pad.addEventListener("pointermove", movePad);
    pad.addEventListener("pointerup", event => {
      if (!padDrag || padDrag.id !== event.pointerId) return;
      movePad(event);
      const { target, ghost } = padDrag;
      if (ghost) {
        cancelPad();
        if (target) swap(slot, pads.indexOf(target));
      } else {
        const picked = selected;
        cancelPad();
        if (picked !== null) swap(picked, slot);
        else activatePad(slot, event.shiftKey);
      }
    });
    for (const type of ["pointercancel", "lostpointercapture"]) {
      pad.addEventListener(type, event => {
        if (event.pointerId === padDrag?.id) cancelPad();
      });
    }
    // Assistive technology and keyboard clicks have no pointer sequence.
    pad.addEventListener("click", event => {
      if (event.detail === 0) activatePad(slot, event.shiftKey);
    });
  }

  function finishGesture(resume = true) {
    if (!gesture) return;
    const { element, id } = gesture;
    gesture = null;
    if (id !== undefined && element.hasPointerCapture(id)) element.releasePointerCapture(id);
    disc.classList.remove("scratching");
    if (resume && looping && !document.hidden) launch(position);
    else {
      refresh();
      idle();
    }
  }

  function nudge(seconds, elapsedSeconds, keyboard = false) {
    if (Math.abs(seconds) < .00004) return;
    scratchGrain(position, seconds / elapsedSeconds, keyboard);
    position = wrap(position + seconds);
    angle = (angle + seconds * 200) % 360;
    paint();
  }

  function pointerAngle(event) {
    const x = event.clientX - gesture.cx;
    const y = event.clientY - gesture.cy;
    return Math.hypot(x, y) > 8 ? Math.atan2(y, x) : null;
  }

  function moveStylus(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    if (gesture.kind === "timeline") {
      const rect = gesture.rect;
      position = Math.min(duration() - .0001, Math.max(0, (event.clientX - rect.x) * duration() / rect.width));
      paint();
    } else {
      const elapsedSeconds = Math.max(.008, Math.min(.09, (event.timeStamp - gesture.time) / 1000));
      gesture.time = event.timeStamp;
      // Angle is unstable at the spindle. A stroke started there follows the finger linearly.
      if (gesture.linear) {
        const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
        gesture.x = event.clientX;
        gesture.y = event.clientY;
        nudge((Math.abs(dx) >= Math.abs(dy) ? dx : -dy) * 1.8 / gesture.rect.width, elapsedSeconds);
        return;
      }
      const a = pointerAngle(event);
      if (gesture.rad !== null && a !== null) {
        const raw = a - gesture.rad;
        const delta = Math.atan2(Math.sin(raw), Math.cos(raw));
        nudge(delta * 180 / Math.PI / 200, elapsedSeconds);
      }
      gesture.rad = a;
    }
  }

  for (const element of [disc, timeline]) {
    element.addEventListener("pointerdown", event => {
      if (event.button !== 0 || gesture || padDrag) return;
      if (element === disc && !openAudio()) return;
      cancelPad();
      halt();
      const rect = element.getBoundingClientRect();
      gesture = {
        element, id: event.pointerId, kind: element.id, rect,
        x: event.clientX, y: event.clientY,
        cx: rect.x + rect.width * .5, cy: rect.y + rect.height * .5,
        rad: null, time: event.timeStamp, lastGrain: -1
      };
      gesture.linear = Math.hypot(gesture.x - gesture.cx, gesture.y - gesture.cy) < rect.width * .14;
      element.setPointerCapture(event.pointerId);
      element.focus({ preventScroll: true });
      disc.classList.toggle("scratching", element === disc);
      moveStylus(event);
      refresh();
    });
    element.addEventListener("pointermove", moveStylus);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      element.addEventListener(type, event => {
        if (gesture?.id !== event.pointerId) return;
        if (type === "pointerup") moveStylus(event);
        finishGesture();
      });
    }
  }

  function keyScratch(direction) {
    if (gesture && gesture.kind !== "keyboard") return;
    if (!gesture) {
      if (!openAudio()) return;
      halt();
      gesture = { kind: "keyboard", element: disc, lastGrain: -1 };
      refresh();
    }
    nudge(direction * .09, .09, true);
  }

  function openGuide() {
    cancelPad();
    finishGesture();
    $("help").showModal();
  }

  $("play").addEventListener("click", toggle);
  $("start").addEventListener("click", restart);
  $("prev").addEventListener("click", () => changeRecord(-1));
  $("next").addEventListener("click", () => changeRecord(1));
  $("reverse").addEventListener("click", turnOver);
  $("reset").addEventListener("click", () => reorder(naturalOrder(), "Original order restored"));
  $("shuffle").addEventListener("click", shuffle);
  $("volume").addEventListener("input", volume);
  $("mute").addEventListener("click", mute);
  $("tempo").addEventListener("input", () => {
    showTempo();
    if (voice && !voice.oneShot) {
      const offset = elapsed();
      position = wrap(position + offset);
      angle = (angle + offset * 200) % 360;
      voice.velocity = (reversed ? -1 : 1) * speed();
      voice.started = ctx.currentTime;
      voice.source.playbackRate.setValueAtTime(speed(), voice.started);
    }
  });
  $("guide").addEventListener("click", openGuide);
  $("close").addEventListener("click", () => $("help").close());
  $("help").addEventListener("click", event => {
    if (event.target !== $("help")) return;
    const rect = $("help").getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
      $("help").close();
    }
  });

  let tabFocus = false;
  document.addEventListener("pointerdown", () => { tabFocus = false; }, true);
  document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (event.altKey || event.metaKey || event.ctrlKey || $("help").open) return;
    if (key === "tab") { tabFocus = true; return; }
    if (key === "escape") {
      cancelPad();
      finishGesture();
      return;
    }
    if (event.target === disc || event.target === timeline) {
      const direction = { arrowleft: -1, arrowdown: -1, arrowright: 1, arrowup: 1 }[key];
      if (direction) {
        event.preventDefault();
        if (event.target === disc) keyScratch(direction);
        else seek(position + elapsed() + direction * chop() / 4);
        return;
      }
      if (key === "end") { event.preventDefault(); seek(duration() - .0001); return; }
    }
    if (key === "home" && event.target instanceof HTMLInputElement) return;
    if (key === " " && tabFocus && event.target instanceof HTMLButtonElement) return;
    const controls = { " ": toggle, home: restart, r: turnOver, s: shuffle, m: mute, "?": openGuide };
    if (Object.hasOwn(controls, key)) {
      event.preventDefault();
      if (!event.repeat) controls[key]();
    } else if (/^[1-8]$/.test(event.code.replace(/^(Digit|Numpad)/, ""))) {
      event.preventDefault();
      if (!event.repeat && !padDrag) activatePad(Number(event.code.at(-1)) - 1, event.shiftKey);
    }
  });
  document.addEventListener("keyup", event => {
    if (gesture?.kind === "keyboard" && event.key.startsWith("Arrow")) finishGesture();
  });
  window.addEventListener("blur", () => {
    cancelPad();
    if (gesture) finishGesture();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseAll();
  });
  window.addEventListener("pagehide", pauseAll);

  order.forEach((_, slot) => {
    const pad = document.createElement("button");
    pad.className = "key pad";
    bindPad(pad, slot);
    $("pads").append(pad);
    pads.push(pad);
    const segment = document.createElement("div");
    segment.className = "segment";
    $("wave").append(segment);
    segments.push(segment);
  });
  renderChops();
  showTempo();
  volume();
  refresh();
})();
