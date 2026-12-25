/* A fictional optical plate. Only the distances and history come from the survey. */
(function (root) {
  'use strict';
  const fmt = n => n.toLocaleString('en-US');
  const beats = Array.from({length:13}, (_,i) => i+1);
  const sealed = [14,15,16,17];
  const silences = [2,3,5,7,11,13,17];
  const pulse = '<svg aria-hidden="true" viewBox="0 0 40 40" preserveAspectRatio="none"><path d="M0 20H7l3-2 2 4 2-8 2 13 2-17 2 27 2-34 2 25 2-13 2 7 3-2H40"/></svg>';

  // One hollow in a luminous lattice branches into two.
  function plate() {
    const threads = Array.from({length:36}, (_,i) => {
      const n = i-17.5, side = Math.sign(n), k = Math.abs(n)-9;
      const a = 82+n*3.4, b = 82+side*(30+Math.abs(n)*2);
      const c = 82+n*1.65, d = 82+side*(34+k*2.9);
      const e = 82+side*(34+Math.sign(k)*(15+Math.abs(k)*1.8));
      return `<path opacity="${.38+(i%5)*.13}" d="M0 ${a} C60 ${a} 76 ${b} 148 ${b} S215 ${c} 270 ${c} C322 ${c} 330 ${d} 360 ${d} C390 ${d} 395 ${e} 444 ${e} S494 ${d} 545 ${d} H600"/>`;
    }).join('');
    return `<svg class="lacuna-plate" viewBox="0 0 600 164" fill="none" role="img" aria-label="One hollow in a glowing lattice divides into two">
      <defs><linearGradient id="lacuna-light"><stop stop-color="#65b7c8" stop-opacity=".2"/><stop offset=".23" stop-color="#a8f9dd"/><stop offset=".54" stop-color="#8cbad3"/><stop offset=".76" stop-color="#ffd597"/><stop offset="1" stop-color="#ed9863" stop-opacity=".25"/></linearGradient></defs>
      <g stroke="url(#lacuna-light)" stroke-width="1.25">${threads}</g>
      <g stroke="#ffda9d" stroke-width="1.5"><circle cx="148" cy="82" r="13"/><circle cx="444" cy="48" r="6.5"/><circle cx="444" cy="116" r="6.5"/></g>
    </svg>`;
  }

  function open({model, solved, solve, modal, back, close}) {
    const {Universe:U, icon} = root;
    const source = model.stars[6]; // Ilex
    // Three distinct spectral bands from one world. Dust only redirects the light.
    const tracks = [null, model.stars[2], model.stars[3]].map((via,i) => {
      const leg = via ? U.distance(source,via) : 0;
      const path = via ? leg+via.delay : source.delay;
      const extra = path-source.delay;
      const gaps = [...silences, ...[[4,9,16],[6,10,14],[8,12,15]][i]];
      return {via, leg, path, extra, remaining:extra%10, gaps, name:(via || source).name};
    });
    // Two consecutive 17-year plates. The last echo on the second arrived at EPOCH.
    const first = U.EPOCH - Math.max(...tracks.map(t => t.path)) - (2*sealed.at(-1)-1);
    const age = Math.floor((first-source.bio)/U.MY);
    const stamp = `<span class="kicker accent">${icon('archive')} Archived observation</span>
      <span class="mono muted">${model.seed} · ${(U.EPOCH/U.GY).toFixed(3)} Gyr</span>`;
    const book = `<button type="button" class="text-button lacuna-back">${icon('book')} Casebook</button>`;
    let filed = solved;

    function show(html) {
      modal('lacuna','SPECIAL INVESTIGATION','The missing pulse',`<div class="lacuna-case">${html}</div>`,'wide');
      const area = document.querySelector('#dialog-content .lacuna-case');
      area.querySelector('.lacuna-back').onclick = () => back();
      return area;
    }

    function row(t,i) {
      const header = t.via ? `Via ${t.name}` : `${t.name} · Direct`;
      const delay = t.via ? `+${fmt(t.extra)} yr` : `${fmt(t.path)} ly`;
      // Include the prelude on each sliding strip. Its far end stays sealed on overshoot.
      const strip = Array.from({length:beats.length+(t.via ? 9 : 0)}, (_,j) => {
        const year = j+1-t.remaining;
        if (year > beats.length) return '<i class="lacuna-sealed"></i>';
        if (t.gaps.includes(year)) return `<i class="lacuna-gap${silences.includes(year) ? ' lacuna-match' : ''}"></i>`;
        return `<i style="--lacuna-height:${60+(j*13+i*11)%39}%">${pulse}</i>`;
      }).join('');
      const controls = t.via ? `<div class="lacuna-control">
        <button type="button" class="icon-button lacuna-earlier" aria-label="Move the ${t.name} echo one year earlier">${icon('left')}</button>
        <input type="range" min="-9" max="0" step="1" value="0" aria-label="${t.name} echo time shift" aria-describedby="lacuna-delay-${i}">
        <button type="button" class="icon-button lacuna-later" aria-label="Move the ${t.name} echo one year later">${icon('right')}</button>
        <span class="lacuna-shift mono"></span>
      </div>` : `<span class="lacuna-fixed mono">${icon('target')} Reference</span>`;
      return `<div class="lacuna-row">
        <div class="lacuna-head">
          <div class="lacuna-label"><strong>${header}</strong><span id="lacuna-delay-${i}" class="mono muted">${delay}</span></div>${controls}
        </div>
        <div class="lacuna-tape" role="img"><div class="lacuna-strip" aria-hidden="true">${strip}</div></div>
      </div>`;
    }

    function investigate() {
      const sample = tracks[1];
      const area = show(`
        <div class="lacuna-stamp">${stamp}</div>
        <p class="intro">Three beds of living iron on ${source.name} flash in different colors once a year. We caught one directly and two as echoes off distant dust. When did all three go dark together?</p>
        <p class="lacuna-guide">The archive removed whole decades of extra travel time. <strong>Slide each echo left by the remaining years.</strong></p>
        <figure class="lacuna-scope">
          ${tracks.map(row).join('')}
          <div class="lacuna-ruler" aria-hidden="true">${beats.map(n => `<span>${n}</span>`).join('')}</div>
          <figcaption><div id="lacuna-evidence" class="lacuna-status" role="status" aria-atomic="true"></div></figcaption>
        </figure>
        <div class="lacuna-test" hidden>
          <p id="lacuna-question">The last four years of this plate are sealed. <strong>Which year should be dark in all three colors?</strong></p>
          <div class="lacuna-options" role="group" aria-labelledby="lacuna-question" aria-describedby="lacuna-evidence">${sealed.map(n => `<button type="button" class="secondary" value="${n}">Year ${n}</button>`).join('')}</div>
          <p class="lacuna-feedback amber" role="status"></p>
        </div>
        <details class="lacuna-note">
          <summary>How light travel changes the record</summary>
          <p>Each light-year takes one year. Add the distance to the dust and the distance from there to us, then subtract the direct route.</p>
          ${tracks.slice(1).map(t => `<p class="mono">${t.name} · ${fmt(t.leg)} + ${fmt(t.via.delay)} − ${fmt(source.delay)} = ${fmt(t.extra)} yr</p>`).join('')}
          <p>For ${sample.name}, the archive already removed ${fmt(sample.extra-sample.remaining)} years. Shift its echo ${sample.remaining} years earlier.</p>
          <p>Year 1 on this plate began in survey year ${fmt(first)}, after ${fmt(age)} million years of life on ${source.name}. Every exposure had arrived by year ${fmt(U.EPOCH)}. This fictional record leaves the survey unchanged.</p>
        </details>
        <div class="lacuna-foot">${book}
          <button type="button" class="text-button lacuna-assist">${icon('sliders')} Apply both delays</button>
          <button type="button" class="text-button lacuna-hint" hidden>${icon('help')} Pattern hint</button>
        </div>`);
      const find = selector => area.querySelector(selector);
      const rows = [...area.querySelectorAll('.lacuna-row')];
      const test = find('.lacuna-test'), feedback = find('.lacuna-feedback');
      const assist = find('.lacuna-assist'), hint = find('.lacuna-hint');
      const ruler = find('.lacuna-ruler'), scope = find('.lacuna-scope');

      function update() {
        let aligned = 0;
        const gaps = rows.map((row,i) => {
          const track = tracks[i], slider = row.querySelector('input');
          const shift = slider ? -Number(slider.value) : 0;
          if (slider) {
            const ready = shift === track.remaining;
            if (ready) aligned++;
            row.classList.toggle('lacuna-locked',ready);
            row.querySelector('.lacuna-shift').innerHTML = `${ready ? icon('check') : ''}${shift ? '−'+shift : '0'} yr`;
            row.querySelector('.lacuna-earlier').disabled = shift === 9;
            row.querySelector('.lacuna-later').disabled = shift === 0;
            slider.setAttribute('aria-valuetext',`${shift} ${shift === 1 ? 'year' : 'years'} earlier${ready ? ', aligned' : ''}`);
          }
          // A left shift brings a later arrival into the current column.
          const end = beats.length+track.remaining-shift;
          const dark = beats.filter(n => n <= end && track.gaps.includes(n+shift-track.remaining));
          const tape = row.querySelector('.lacuna-tape');
          tape.firstElementChild.style.transform = `translateX(${-100*shift/beats.length}%)`;
          const crop = end < beats.length ? `. Sealed beyond column ${end}` : '';
          tape.setAttribute('aria-label',`${track.name} gaps in columns ${dark.join(', ') || 'none'}${crop}`);
          return dark;
        });
        const shared = beats.filter(n => gaps.every(row => row.includes(n)));
        const ready = aligned === 2;
        scope.classList.toggle('lacuna-aligned',ready);
        beats.forEach(n => ruler.children[n-1].classList.toggle('lacuna-match',ready && shared.includes(n)));
        const status = find('.lacuna-status');
        if (status.dataset.aligned !== String(aligned)) {
          status.innerHTML = ready ?
            `<span class="accent">${icon('check')} Both echoes aligned</span><strong class="amber">Shared gaps · ${shared.join(', ')}</strong>` :
            `<span class="muted"><i></i> Missing flash</span><span class="accent">${aligned} of 2 echoes aligned</span>`;
          status.dataset.aligned = aligned;
        }
        assist.hidden = ready;
        hint.hidden = test.hidden = !ready;
        feedback.textContent = '';
        if (ready) test.scrollIntoView({block:'nearest'});
      }

      rows.slice(1).forEach(row => {
        const input = row.querySelector('input');
        input.oninput = update;
        row.querySelector('.lacuna-earlier').onclick = () => { input.stepDown(); update(); };
        row.querySelector('.lacuna-later').onclick = () => { input.stepUp(); update(); };
      });
      assist.onclick = () => {
        rows.slice(1).forEach((row,i) => { row.querySelector('input').value = -tracks[i+1].remaining; });
        update();
        test.querySelector('button').focus();
      };
      function explain(message) {
        feedback.textContent = message;
        feedback.scrollIntoView({block:'nearest'});
      }
      hint.onclick = () => explain('Each shared gap is a prime number. Only 1 and the number itself divide it evenly.');
      test.querySelectorAll('button').forEach(button => {
        button.onclick = () => {
          if (test.hidden) return;
          const n = Number(button.value);
          if (!tracks.every(t => t.gaps.includes(n))) {
            const factor = n%2 ? 3 : 2;
            explain(`${n} is ${factor} × ${n/factor}. None of the shared gaps can be made by multiplying two whole numbers greater than one.`);
            return;
          }
          if (!filed) { filed = true; solve(); }
          reveal();
        };
      });
      update();
    }

    function reveal() {
      const area = show(`
        <div class="lacuna-stamp">${stamp}</div>
        <figure class="lacuna-scope">
          ${plate()}
          <figcaption class="lacuna-count mono" aria-label="Shared gaps in years ${silences.join(', ')}">${silences.map(n => `<span>${n}</span>`).join('')}</figcaption>
        </figure>
        <div class="lacuna-discovery">
          <div class="kicker accent">${icon('check')} The Unlit · ${source.name}</div>
          <h3>The gap has children.</h3>
          <p>All three colors vanished in year 17. Every shared silence marked a prime number. On the next archived plate, a dark seam forked. Each branch began the count again at two.</p>
          <p>The Unlit were a civilization of moving vacancies in the iron of ${source.name}. The crystal glowed whenever nobody was speaking.</p>
        </div>
        <div class="lacuna-foot">${book}
          <button type="button" class="text-button lacuna-replay">${icon('reset')} Replay</button>
          <button type="button" class="primary lacuna-close">Back to galaxy ${icon('arrow')}</button>
        </div>`);
      area.querySelector('.lacuna-replay').onclick = investigate;
      area.querySelector('.lacuna-close').onclick = () => close();
    }
    if (filed) reveal();
    else investigate();
  }
  root.Lacuna = {open};
})(globalThis);
