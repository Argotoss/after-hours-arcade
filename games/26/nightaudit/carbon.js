(() => {
  'use strict';

  const names = ['Top', 'Middle', 'Bottom'];
  let mountNumber = 0;

  function position(n) {
    if (n === 0) return 'Pinned.';
    const distance = Math.abs(n) === 1 ? 'one notch' : 'two notches';
    return `Ring is ${distance} ${n < 0 ? 'left' : 'right'} of the pin.`;
  }

  // The moon, ferry and reflection line up as the three pieces settle.
  const engraving = [
    '<path d="M17 76a47 47 0 0 1 94 0M23 76a41 41 0 0 1 82 0M64 12v10m-21-5 4 9m38-9-4 9M28 29l6 6m66-6-6 6"/>' +
    '<path fill="currentColor" d="M65 36a18 18 0 1 0 15 24A19 19 0 0 1 65 36Zm13-1 2 7 6 2-6 2-2 7-2-7-6-2 6-2Z"/>',
    '<path d="M17 4v39m94-39v39M23 4v32m82-32v32M14 46h100l-15 17H31Zm17 0V33h66v13M43 33V21h39v12M53 21V10h8v11m6 0V10h8v11M39 39h49M27 53h73M15 68q7-5 14 0t14 0 14 0 14 0 14 0 14 0 14 0"/>',
    '<path d="M15 12q7-5 14 0t14 0 14 0 14 0 14 0 14 0 14 0M22 22q7-5 14 0t14 0 14 0 14 0 14 0 14 0M36 32q7-5 14 0t14 0 14 0 14 0M50 42q7-5 14 0t14 0M64 50l4 6-4 6-4-6Z"/>'
  ];

  function strip(name, i, id) {
    const arrow = (direction, step) => `
      <button type="button" value="${step}" aria-label="Slide ${name.toLowerCase()} strip ${direction}"
        aria-describedby="${id}" class="tc-arrow">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <path d="M5 12h14m-7-7 7 7-7 7"/>
        </svg>
      </button>`;
    return `<div class="tc-row" role="group" aria-label="${name} strip">
      ${arrow('left', -1)}
      <div class="tc-track" aria-hidden="true">
        <div class="tc-sheet">
          <svg viewBox="0 0 320 80" fill="none" stroke="currentColor">
            <g stroke-width="1.6">${engraving[i]}</g>
            <path d="M124 17h164l14 14v18l-14 14H124M120 21h166l12 12v14l-12 12H120"/>
            <path d="M120 40h160m-160-6v12m40-12v12m80-12v12m40-12v12" stroke-width="2"/>
            <circle cx="200" cy="40" r="22" fill="#132d40" stroke="#fff3cd" stroke-width="4"/>
            <circle cx="200" cy="40" r="17" stroke="#a9d8e6"/>
          </svg>
        </div>
        <span class="tc-pin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <path d="m5 12 5 5 9-10"/>
        </svg></span>
      </div>
      ${arrow('right', 1)}
      <span class="tc-hidden" id="${id}"></span>
    </div>`;
  }

  window.mountTideCarbon = function (container, { seed, onSolve, play }) {
    // An odd multiplier permutes the 64 possible starts. Each two-bit pair
    // picks a side and a distance of one or two notches, never a seated ring.
    const pattern = (seed * 23 + 19) % 64;
    const start = names.map((_, i) => [-2, -1, 1, 2][(pattern >> (2 * i)) & 3]);
    const id = 'tide-carbon-' + ++mountNumber;
    let offsets = start.slice();
    let hints = false;
    let solved = false;

    container.innerHTML = `<div class="tide-carbon" role="group" aria-label="Align the carbon paper">
      <div class="tc-guide">Fit each white ring over its brass pin. Swipe a strip or use the arrows to slide it one notch.</div>
      <span class="tc-hidden">Use Left and Right to slide, Up and Down to change strips. A fitted strip stays pinned.</span>
      <div class="tc-press">${names.map((name, i) => strip(name, i, id + '-' + i)).join('')}</div>
      <div class="tc-tools">
        <div class="tc-progress" role="status" aria-atomic="true"><span></span><span class="tc-hidden"></span></div>
        <button type="button" class="tc-hint" aria-pressed="false">Hint</button>
        <button type="button" class="tc-reset">Reset</button>
      </div>
      <div class="tc-advice" role="status"></div>
    </div>`;
    const root = container.firstElementChild;
    const rows = [...root.querySelectorAll('.tc-row')];
    const hint = root.querySelector('.tc-hint');
    const advice = root.querySelector('.tc-advice');
    const progress = root.querySelector('.tc-progress');

    function draw(message = '') {
      const next = offsets.findIndex(n => n !== 0);
      rows.forEach((row, i) => {
        const n = offsets[i];
        row.classList.toggle('tc-pinned', n === 0);
        row.style.setProperty('--shift', n * 12.5 + '%');
        row.querySelector('.tc-hidden').textContent = position(n);
        row.querySelectorAll('button').forEach(button => {
          const step = Number(button.value);
          const blocked = n === 0 || Math.abs(n + step) > 2;
          button.setAttribute('aria-disabled', String(blocked));
          button.tabIndex = blocked ? -1 : 0;
          button.classList.toggle('tc-suggested', hints && i === next && step === -Math.sign(n));
        });
      });
      const count = offsets.filter(n => n === 0).length;
      progress.firstElementChild.textContent = `${count} of 3 pinned`;
      progress.lastElementChild.textContent = message ? '. ' + message : '';
      hint.setAttribute('aria-pressed', String(hints));
      advice.textContent = hints && next >= 0
        ? `Slide the ${names[next].toLowerCase()} strip ${offsets[next] < 0 ? 'right' : 'left'} ${Math.abs(offsets[next]) === 1 ? 'once' : 'twice'}.`
        : '';
    }

    function move(i, step) {
      if (solved || offsets[i] === 0 || Math.abs(offsets[i] + step) > 2) return;
      offsets[i] += step;
      solved = offsets.every(n => n === 0);
      draw(`${names[i]} strip. ${position(offsets[i])}`);
      if (solved) onSolve();
      else play?.('paper');
    }

    rows.forEach((row, i) => {
      row.querySelectorAll('button').forEach(button => {
        button.addEventListener('click', () => move(i, Number(button.value)));
      });
      row.addEventListener('keydown', event => {
        if (solved || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const { key } = event;
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) return;
        event.preventDefault();
        event.stopPropagation();
        if (key === 'ArrowLeft' || key === 'ArrowRight') {
          move(i, key === 'ArrowLeft' ? -1 : 1);
        } else {
          const step = key === 'ArrowUp' ? -1 : 1;
          for (let j = i + step; j >= 0 && j < rows.length; j += step) {
            if (offsets[j] === 0) continue;
            rows[j].querySelector('button[aria-disabled="false"]').focus();
            break;
          }
        }
      });

      const track = row.querySelector('.tc-track');
      let drag;
      track.addEventListener('pointerdown', event => {
        if (solved || drag || !event.isPrimary || event.button !== 0 || !offsets[i]) return;
        drag = { id: event.pointerId, origin: event.clientX };
        track.setPointerCapture(event.pointerId);
        track.classList.add('tc-dragging');
      });
      track.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        const delta = (event.clientX - drag.origin) / track.clientWidth * 8;
        const shift = Math.min(2, offsets[i] + 1, Math.max(-2, offsets[i] - 1, offsets[i] + delta));
        track.style.setProperty('--shift', shift * 12.5 + '%');
      });
      track.addEventListener('pointerup', event => {
        if (drag?.id !== event.pointerId) return;
        const delta = event.clientX - drag.origin;
        if (Math.abs(delta) >= track.clientWidth / 16) move(i, Math.sign(delta));
      });
      track.addEventListener('lostpointercapture', event => {
        if (drag?.id !== event.pointerId) return;
        drag = null;
        track.classList.remove('tc-dragging');
        track.style.removeProperty('--shift');
      });
    });

    hint.addEventListener('click', () => {
      if (solved) return;
      hints = !hints;
      draw();
    });
    root.querySelector('.tc-reset').addEventListener('click', () => {
      if (solved) return;
      offsets = start.slice();
      hints = false;
      draw('All three strips reset.');
    });
    draw();
  };
})();
