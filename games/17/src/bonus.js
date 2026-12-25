"use strict";

// Both fictional recorders carry the same live radio feed. Times are seconds past 19:42.
const BONUS = (() => {
  const pier = { chirp:18, lamps:34 };
  const tern = { chirp:12, splash:30 };
  const correction = pier.chirp - tern.chirp;
  const limit = 10;
  const stamp = s => '19:42:' + String(s).padStart(2,'0');
  const signed = s => (s < 0 ? '−' : s > 0 ? '+' : '') + Math.abs(s) + ' s';

  // An illustration of the pilot's recollection, framed as part of his interview.
  const interview = `
    <figure class="bonus-interview">
      <figcaption class="bonus-quote">
        <span>Tern 9 · Pilot interview</span>
        <p>“I saw every light twice before we touched. Once on the pier, once in the water.”</p>
      </figcaption>
      <svg class="bonus-quay" viewBox="0 0 340 120" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="bonus-sky" x2="0" y2="1">
            <stop stop-color="#25385f"/><stop offset=".46" stop-color="#826e91"/>
            <stop offset=".77" stop-color="#e6917b"/><stop offset="1" stop-color="#ffc589"/>
          </linearGradient>
          <linearGradient id="bonus-water" x2="0" y2="1">
            <stop stop-color="#7e7d9e"/><stop offset=".4" stop-color="#405b82"/><stop offset="1" stop-color="#152a47"/>
          </linearGradient>
        </defs>
        <path fill="url(#bonus-sky)" d="M0 0h340v76H0z"/>
        <path fill="#fff5dc" d="M254 11a9 9 0 1 0 12 12 10 10 0 0 1-12-12Z"/>
        <path stroke="#fff1d2" stroke-linecap="round" stroke-width="1.5" d="M83 11h0m37 10h0m48-12h0m47 9h0m75 11h0m18-22h0m17 10h0"/>
        <path fill="#ffc39b" opacity=".48" d="m49 48 53-4 42 5H49Zm136-9 78-5 51 3-66 1-38 4Zm-68 17 102-2 26 3Z"/>
        <path fill="#695a79" d="M0 63 48 42l28 12 15-3 54 16 24-1 35-8 12 2 44-15 17 5 41-15 22 3v40H0Z"/>
        <path fill="#38415f" d="m0 62 45-9 25 6 29-3 42 13 48-1 30-5 18 2 42-11 20 1 41-14v38H0Z"/>
        <path fill="#212f48" d="m0 64 66 5 48-1 32 6h71l31-5 27 1 65-10v18H0Z"/>
        <path fill="url(#bonus-water)" d="M0 76h340v44H0Z"/>
        <path fill="none" stroke="#ffd0af" opacity=".58" d="M96 78h102m-77 3h54m-31 3h41m-79 4h26m31 1h14m-39 4h25m-41 4h34m8 3h12"/>
        <path fill="none" stroke="#86a4ca" opacity=".5" d="M59 83h58m-35 3h20m-29 5h33m-6 10h40m-92 6h49m75-11h35m-44 13h33m44-14h26m-3 9h37m-16 8h32m-96-3h21"/>
        <g fill="#111e35" stroke="#111e35" stroke-linejoin="round">
          <path d="m93 45 12-6 11-2 17 1 43-2 13-15 6-1-3 17 10 2-1 2-14 1-37 7-44 2-13-3Z"/>
          <path d="m112 37-1-4 21-1 22-12 9 1-11 11 15 1 2 2-27 2-17 1Z"/>
          <path d="m111 49 6 9m26-10 6 9m3-10-4 10m-21-9-8 9M91 46h-5m3-11v22" fill="none" stroke-width="1.7"/>
          <path d="m99 56 41-1 21 3-12 2h-41Zm13 5 38-1 17 2-10 2h-37Z"/>
          <path fill="#ffd797" stroke="none" d="m103 43 6-4h5v4Zm13-4h5v4h-5Zm8 0h4v3h-4Zm7 0h4v3h-4Zm7 0h4v3h-4Z"/>
          <path stroke="#ffa361" d="m190 20 4-.5M94 46h2"/>
        </g>
        <path fill="#142039" d="M196 78 340 70v9l-144 2Zm94-11V53l18-11 18 9v20Z"/>
        <path stroke="#142039" stroke-width="3" d="M284 56l24-15 22 12m-12-8v-7m-117 42v5m21-6v8m26-10v12m33-13v16m41-19v23"/>
        <path fill="#ffcf88" d="M297 56h5v6h-5zm7 0h5v6h-5zm13-1h4v6h-4z"/>
        ${[[201,70,85],[222,68,87],[248,65,89],[281,61,92],[322,56,96]].map(([x,y,water],i) => `
          <g transform="translate(${x} ${y})">
            <path stroke="#17233b" stroke-width="1.8" d="M0 0V${78-y-i*1.6}"/>
            <circle r="${5+i}" fill="#46baff" opacity=".18"/><circle r="${2.5+i*.3}" fill="#4ab8ff"/>
            <circle r="${1.1+i*.18}" fill="#cdf9ff"/>
          </g>
          <g transform="translate(${x} ${water}) scale(${.64+i*.14})" stroke="#7eeaff" stroke-linecap="round">
            <path d="M-3 0h7m-6 2h3m-6 3h8m-4 3h4m-5 3h3" stroke-width="1.6"/>
            <path d="M-3 14h5m-2 4h4m-9 3h6" opacity=".54"/>
          </g>`).join('')}
      </svg>
    </figure>`;

  // Ten drawing units per second. The first bar of each sound marks its onset.
  const bars = levels => levels.map((h,i) => `M${i*2.5} ${-h}v${2*h}`).join('');
  const chirp = bars([15,10,8,4,2,1,1,15,12,10,9,7,5,4,2]);
  const click = bars([14,7,3,2,1,6,2,1]);
  const splash = bars([10,14,9,15,12,7,10,5,8,6,4,5,2,4,2,1]);
  const noise = bars(Array.from({length:260}, (_,i) => [1,2,1,3,2,1,1,2,1,1,2][i%11]));
  const ticks = Array.from({length:21},(_,i) => `M${20*(i+1)} 0V88`).join('');

  function scope(shift, aligned) {
    const lampsX = pier.lamps * 10;
    const splashX = (tern.splash + shift) * 10;
    const track = (y, start, event, sound, ink) => `
      <g transform="translate(${start*10} ${y})" stroke-linecap="round" stroke-width="1.6">
        <path stroke="${ink}" opacity=".36" transform="translate(-220 0)" d="${noise}"/>
        <path stroke="var(--gold)" d="${chirp}"/>
        <path stroke="${ink}" transform="translate(${(event-start)*10} 0)" d="${sound}"/>
      </g>`;
    return `
      <svg class="bonus-scope" viewBox="0 0 440 88" preserveAspectRatio="none" aria-hidden="true">
        <path stroke="#26303d" stroke-width=".75" d="${ticks}M0 44H440"/>
        <path stroke="var(--gold)" stroke-dasharray="3 3" opacity=".75" d="M${pier.chirp*10} 0V88"/>
        <path stroke="var(--blue)" stroke-dasharray="3 3" opacity=".6" d="M${lampsX} 0V88"/>
        ${aligned ? `<rect x="${lampsX}" width="${splashX-lampsX}" height="88" fill="var(--teal)" opacity=".08"/>
          <path stroke="var(--teal)" opacity=".85" d="M${lampsX} 40v8m0-4H${splashX}m0-4v8"/>` : ''}
        ${track(22,pier.chirp,pier.lamps,click,'var(--blue)')}
        ${track(66,tern.chirp+shift,tern.splash+shift,splash,'var(--teal)')}
      </svg>`;
  }

  function readings(name, note, chirpTime, label, eventTime, channel) {
    return `<div class="bonus-record bonus-${channel}">
      <div class="bonus-source"><strong>${name}</strong><small>${note}</small></div>
      <div class="bonus-chirp"><small>Radio chirp</small><time>${stamp(chirpTime)}</time></div>
      <div><small>${label}</small><time>${stamp(eventTime)}</time></div>
    </div>`;
  }

  function shiftOf(state) {
    if (state.aligned || state.solved) return correction;
    const s = state.shift;
    return Number.isInteger(s) && !(s % 2) && Math.abs(s) <= limit ? s : 0;
  }

  function feedback(state, shift) {
    if (state.error === 'late') return 'Four seconds is the gap on the original clocks. Compare the lamps with the corrected touchdown time on Tern 9’s tape.';
    if (state.error === 'same') return 'The radio chirps coincide. The light switch and the splash are two different sounds. Compare their times in the last column.';
    if (state.error !== 'sync') return '';
    if (shift === pier.lamps - tern.splash) return 'You lined up the light switch with the splash. Those are different events. Match the two gold chirps instead.';
    if (shift < 0) return 'The chirps moved farther apart. Tern 9’s clock already reads earlier than the pier clock. Try adding time.';
    if (shift === 0) return `The same chirp reads ${stamp(tern.chirp)} on Tern 9 and ${stamp(pier.chirp)} on the pier. The pier clock is the reference.`;
    return shift < correction ? 'Tern 9’s chirp still comes before the pier’s. Shift the tape a little farther forward.'
                              : 'Tern 9’s chirp now comes after the pier’s. Move the tape back a little.';
  }

  function controls(shift) {
    return `<div class="bonus-controls">
      <div class="bonus-stepper" role="group" aria-label="Tern 9 time adjustment">
        <button type="button" class="btn border" data-bonus="subtract" aria-label="Subtract two seconds from Tern 9"${shift <= -limit ? ' disabled' : ''}>−2 s</button>
        <span aria-live="polite">${signed(shift)}</span>
        <button type="button" class="btn border" data-bonus="add" aria-label="Add two seconds to Tern 9"${shift >= limit ? ' disabled' : ''}>+2 s</button>
      </div>
      <button type="button" class="btn primary" data-bonus="sync">Check sync ${icon('arrow')}</button>
    </div>`;
  }

  function choices(state) {
    const findings = [['late','4 s after touchdown'], ['early','2 s before touchdown'], ['same','Right at touchdown']];
    return `<div class="bonus-choices" role="group" aria-label="When did the lamps come on?">
      ${findings.map(([id,text]) => `<button type="button" class="btn border bonus-choice${state.error === id ? ' bonus-miss' : ''}" data-bonus="${id}">${text}</button>`).join('')}
    </div>`;
  }

  function render(state) {
    const shift = shiftOf(state);
    const aligned = state.aligned || state.solved;
    const message = feedback(state, shift);
    const step = aligned ? 'When did the lamps come on?' : 'Match the clocks';
    const instruction = aligned
      ? `The chirps match at ${stamp(pier.chirp)}. Both rows now show pier time.`
      : 'Both tapes caught the same live radio chirp. Shift Tern 9’s tape until the gold chirps line up with the pier clock.';
    return `<section class="bonus-case" aria-label="Moth Quay evidence">
      ${interview}
      <p class="bonus-brief">The keeper lit Moth Quay blue for her father’s last landing. The original logs put her four seconds late.</p>
      ${state.solved ? `<div class="bonus-finding" role="status">
        <h3>${icon('tick')} She made it by two seconds.</h3>
        <p>Tern 9’s clock was six seconds slow. On the pier clock, the lamps came on at <strong>${stamp(pier.lamps)}</strong> and the floats touched at <strong>${stamp(tern.splash+shift)}</strong>.</p>
      </div>` : `<div class="bonus-task">
        <h3><span>0${aligned ? 2 : 1} / 02</span> ${step}</h3>
        <p>${instruction}</p>
      </div>`}
      <div class="bonus-evidence">
        ${readings('Pier log','Reference',pier.chirp,'Lamps on',pier.lamps,'pier')}
        ${scope(shift, aligned)}
        ${readings('Tern 9',shift ? 'Shift ' + signed(shift) : 'Original',tern.chirp+shift,'Touchdown',tern.splash+shift,'tern')}
      </div>
      ${state.solved ? `<div class="bonus-coda">
        <p>She saved one blue bulb for her father. He hung it over a mirror.</p>
        <button type="button" data-bonus="replay" class="btn border">${icon('reset')} Replay</button>
      </div>` : aligned ? choices(state) : controls(shift)}
      ${message ? `<p class="bonus-feedback" role="alert">${icon('info')}${message}</p>` : ''}
    </section>`;
  }

  function act(state, action) {
    if (action === 'replay') {
      delete state.solved;
      delete state.aligned;
      delete state.shift;
      delete state.error;
      return;
    }
    if (state.solved) return;
    if (state.aligned) {
      if (action === 'early') {
        state.solved = true;
        delete state.error;
      } else if (action === 'late' || action === 'same') {
        state.error = action;
      }
      return;
    }
    const shift = shiftOf(state);
    if (action === 'add' || action === 'subtract') {
      state.shift = Math.max(-limit, Math.min(limit, shift + (action === 'add' ? 2 : -2)));
      delete state.error;
    } else if (action === 'sync') {
      if (shift === correction) {
        state.aligned = true;
        delete state.error;
      } else {
        state.error = 'sync';
      }
    }
  }

  return { title:'Twice the Light', tagline:'Two clocks disagree about a pilot’s last landing.', render, act };
})();
