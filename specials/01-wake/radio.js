(function () {
  "use strict";

  const notes = ["C", "D", "E", "F", "G", "A", "B"];
  const hz = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88];
  const tape = [5, 2];
  const gap = 360;
  const row = value => 140 - 20 * value;
  const playIcon = '<svg aria-hidden="true" viewBox="0 0 14 16"><path fill="currentColor" d="M1 1L13 8 1 15Z"/></svg>';

  // A short impact with a ringing tail. Both recordings share the same pitch scale.
  function strike(value) {
    let path = "M 6 0 H 35";
    for (let x = 0; x <= 212; x++) {
      const phase = x * (0.32 + value * 0.044);
      const y = Math.exp(-x / 48) * (15 * Math.sin(phase) + 3 * Math.sin(2.4 * phase));
      path += " L" + (35 + x) + " " + y.toFixed(2);
    }
    return path + " H 274";
  }
  const waves = notes.map((_, value) => strike(value));

  function channel(value, index) {
    return `
      <div class="wcr-channel">
        <svg class="wcr-scope" viewBox="0 0 280 160" preserveAspectRatio="none" aria-hidden="true">
          ${notes.map((_, i) => `<path class="wcr-grid" d="M0 ${row(i)}h280"/>`).join("")}
          <g class="wcr-target" transform="translate(0 ${row(tape[index])})">
            <path d="${waves[tape[index]]}" stroke-dasharray="4 4"/>
            <path d="M13 -7H6V7H13 M267 -7H274V7H267"/>
          </g>
          <g class="wcr-live"><path/><circle cx="35" cy="0" r="3"/></g>
        </svg>
        <label class="wcr-control">
          <span class="wcr-label"><span>${index ? "02 · Low tap" : "01 · High tap"}</span><b aria-hidden="true"></b></span>
          <input type="range" min="0" max="6" step="1" value="${value}">
          <span class="wcr-scale" aria-hidden="true">${notes.map(n => "<span>" + n + "</span>").join("")}</span>
        </label>
      </div>`;
  }

  window.WakeRadio = function (root, api) {
    const mix = api.solved ? tape.slice() : [1, 4];
    const unit = document.createElement("div");
    unit.className = "wc-radio";
    unit.innerHTML = `
      <div class="wcr-file">
        <svg class="wcr-cassette" viewBox="0 0 72 46" aria-hidden="true">
          <rect x="1" y="1" width="70" height="44" rx="4" fill="currentColor"/>
          <rect x="5" y="5" width="62" height="29" rx="2" fill="#f3dfb2"/>
          <path fill="#de773d" d="M5 10h62v5H5z"/><path fill="#b35442" d="M5 16h62v3H5z"/>
          <rect x="12" y="13" width="48" height="16" rx="8" fill="currentColor"/>
          <g fill="none" stroke="#f3dfb2"><circle cx="21" cy="21" r="5" stroke-width="3"/><circle cx="51" cy="21" r="5" stroke-width="3"/>
            <path d="M31 19h10v4H31zM13 44l4-7h38l4 7" /></g>
          <path stroke="#f3dfb2" stroke-width="3" d="M23 41h3m20 0h3"/>
        </svg>
        <div class="wcr-caption"><span>Guestbook · 2004</span><strong>rail.wav</strong></div>
        <button type="button" class="wcr-play-tape">${playIcon} Play tape</button>
      </div>
      <div class="wcr-legend">
        <span>OS 2087 <span class="wcr-extra">/ Rail decoder</span></span>
        <span class="wcr-reference">Tape</span><span class="wcr-preview">Mix</span>
      </div>
      <div class="wcr-bank">${mix.map(channel).join("")}</div>
      <div class="wcr-bottom">
        <div class="wcr-message" role="status" aria-atomic="true"></div>
        <div class="wcr-buttons">
          <button type="button" class="wcr-play-mix">${playIcon} Play mix</button>
          <button type="button" class="wcr-hint">Hint</button>
          <button type="button" class="wcr-done" hidden>Keep clip</button>
        </div>
      </div>`;
    root.appendChild(unit);

    const find = selector => unit.querySelector(selector);
    const lanes = Array.from(unit.querySelectorAll(".wcr-channel"));
    const message = find(".wcr-message");
    const hint = find(".wcr-hint");
    const done = find(".wcr-done");
    const playTape = find(".wcr-play-tape");
    const playMix = find(".wcr-play-mix");
    const aligned = () => mix.every((value, i) => value === tape[i]);
    let assisted = false;
    let lastMessage;
    let timers = [];

    function render() {
      lanes.forEach((lane, i) => {
        const value = mix[i];
        const match = value === tape[i];
        lane.classList.toggle("wcr-match", match);
        lane.querySelector(".wcr-live").setAttribute("transform", "translate(0 " + row(value) + ")");
        lane.querySelector(".wcr-live path").setAttribute("d", waves[value]);
        lane.querySelector("b").textContent = (match ? "✓ " : "") + notes[value] + "4";
        const slider = lane.querySelector("input");
        slider.value = value;
        slider.setAttribute("aria-valuetext", notes[value] + "4, " +
          (match ? "matched" : value < tape[i] ? "raise pitch" : "lower pitch"));
      });
      const ready = aligned();
      unit.classList.toggle("wcr-ready", ready);
      hint.hidden = ready;
      done.hidden = !ready;
      // Keep the live region quiet while the range announces each new pitch.
      const state = ready ? "restored" : assisted ? "hint" : "start";
      if (state === lastMessage) return;
      lastMessage = state;
      if (ready) {
        api.hint("");
        message.innerHTML = "<strong>2004 · Tape restored</strong>The late bus hisses to a stop. A passenger calls from the road, “Wait a minute!”";
      } else {
        message.textContent = assisted
          ? "Slide the first tap to A and the second to E. Listen for the drop."
          : "Match both pulses to the dashed tape marks. The skipper tapped the rail twice to ask if anyone was still coming.";
      }
    }

    function stopPlayback() {
      timers.forEach(clearTimeout);
      timers = [];
      unit.removeAttribute("data-playing");
      lanes.forEach(lane => lane.classList.remove("wcr-hit"));
    }

    function play(values, source) {
      stopPlayback();
      unit.dataset.playing = source;
      function hit(i) {
        lanes.forEach((lane, j) => lane.classList.toggle("wcr-hit", j === i));
        api.tone(hz[values[i]], i ? 0.18 : 0.12);
      }
      hit(0);
      timers.push(setTimeout(() => hit(1), gap), setTimeout(stopPlayback, gap * 2));
    }

    lanes.forEach((lane, i) => {
      const slider = lane.querySelector("input");
      const scope = lane.querySelector(".wcr-scope");
      function tune(value) {
        if (mix[i] === value) return;
        stopPlayback();
        mix[i] = value;
        render();
        if (aligned()) play(mix, "mix");
        else api.tone(hz[value], 0.09);
      }
      slider.addEventListener("input", () => tune(slider.valueAsNumber));
      // The dialog may recenter as the transcript appears during a drag.
      let box;
      function pick(event) {
        const y = (event.clientY - box.top) / box.height;
        tune(Math.max(0, Math.min(6, Math.round(7 - 8 * y))));
      }
      scope.addEventListener("pointerdown", event => {
        if (event.button !== 0 || !event.isPrimary) return;
        box = scope.getBoundingClientRect();
        scope.setPointerCapture(event.pointerId);
        pick(event);
      });
      scope.addEventListener("pointermove", event => {
        if (box && scope.hasPointerCapture(event.pointerId)) pick(event);
      });
    });
    playTape.addEventListener("click", () => play(tape, "tape"));
    playMix.addEventListener("click", () => play(mix, "mix"));
    hint.addEventListener("click", () => {
      assisted = true;
      render();
    });
    done.addEventListener("click", () => {
      if (!aligned()) return;
      stopPlayback();
      api.done();
    });
    render();
    return function cleanup() {
      stopPlayback();
      unit.remove();
    };
  };
})();
