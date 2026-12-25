/* The press owns the draft. Only an explicit change of route calls onRoute. */
window.WardAtlas = (() => {
  'use strict';
  const number = n => n.toLocaleString('en-US');
  const signed = n => n ? (n > 0 ? '+' : '−') + number(Math.abs(n)) : '0';
  const name = i => i === -1 ? 'Citywide' : Wards.districts[i].name;
  const lead = (reed, vale) => reed === vale ? 'Tied' :
    (reed > vale ? 'Reed' : 'Vale') + ' by ' + number(Math.abs(reed - vale));

  function choice(i) {
    const ward = Wards.districts[i];
    return `<label class="wa-choice${ward ? '' : ' wa-city'}">
      <input type="radio" name="wa-route" value="${i}" aria-label="${name(i)}" aria-describedby="wa-note-${i}">
      <span class="wa-place"><b>${name(i)}</b>${ward ?
        `<small id="wa-note-${i}">${Press.beats[ward.beat]} · ${Press.beats[ward.second]}</small>` : ''}</span>
      ${ward ? '<span class="wa-copies"></span><span class="wa-reed"></span>' :
        '<span id="wa-note--1">No ward first</span>'}
    </label>`;
  }

  function forecast(result, comparison) {
    const tally = Wards.tally(result.wards);
    const before = comparison && Wards.tally(comparison.wards);
    function stat(label, count, old) {
      return `<div><dt>${label}</dt><dd>${number(count)}${before ?
        ` <small>${signed(count - old)}</small>` : ''}</dd></div>`;
    }
    return `<div class="wa-count"><strong>${tally.margin ? lead(tally.reed,tally.vale) + (tally.margin === 1 ? ' vote' : ' votes') : 'Tie goes to Vale'}</strong>
      ${before ? `<span>Change from ${comparison.label}</span>` : '<span>City forecast</span>'}</div>
      <dl>${stat('Est. copies',result.copies,comparison?.copies)}
        ${stat('Reed votes',tally.reed,before?.reed)}
        ${stat('Vale votes',tally.vale,before?.vale)}</dl>`;
  }

  function mount(container, {week,route,result,previous,onRoute,onDone}) {
    const wards = Wards.districts;
    const root = document.createElement('section');
    root.className = 'wa';
    root.innerHTML = `
      <p class="wa-guide">Send the first handcart to one ward. Matching its favourite beats can lift sales, but the other wards get fewer bundles.</p>
      <div class="wa-layout">
        <figure class="wa-figure">
          <div class="wa-plate">
            <div class="wa-imprint"><b>Bellweather</b><span>Vote forecast &nbsp;·&nbsp; Week ${week}</span></div>
            ${map()}
          </div>
          <figcaption class="wa-caption"></figcaption>
        </figure>
        <div class="wa-register" role="radiogroup" aria-label="First handcart">
          ${choice(-1)}
          <div class="wa-head" aria-hidden="true"><span>Ward &amp; favourite beats</span><span>Copies</span><span>Reed</span></div>
          ${wards.map((_,i) => choice(i)).join('')}
          <div class="wa-draw"><span>Demand vs citywide</span><b></b></div>
        </div>
      </div>
      <footer class="wa-footer">
        <div class="wa-summary" role="status" aria-atomic="true"></div>
        <button type="button" class="wa-done">Continue
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
        </button>
      </footer>`;
    container.replaceChildren(root);
    const find = selector => root.querySelector(selector);
    const radios = [...root.querySelectorAll('input')];
    const plan = find('.wa-map');
    const stands = wards.reduce((n,w) => n + w.stands,0);
    const register = wards.reduce((n,w) => n + w.register,0);

    function render(comparison) {
      radios[route + 1].checked = true;
      result.wards.forEach((ward,i) => {
        const row = radios[i + 1].closest('label');
        const pct = (100 * ward.reed / ward.voters).toFixed(1) + '%';
        row.querySelector('.wa-copies').textContent = number(ward.readers);
        row.querySelector('.wa-reed').textContent = pct;
        const district = plan.querySelector(`[data-ward="${i}"]`);
        district.classList.toggle('wa-first',route === i);
        const margin = lead(ward.reed,ward.voters - ward.reed);
        district.querySelector('.wa-margin').textContent = margin;
        radios[i + 1].setAttribute('aria-label',
          `${ward.name}, ${number(ward.readers)} copies, Reed ${pct}, ${margin}`);
      });
      const ward = wards[route];
      const turnout = ward ? result.wards[route].turnout :
        (100 * Wards.tally(result.wards).voters / register).toFixed(1);
      find('.wa-caption').innerHTML = `<strong>${ward ? ward.issue : 'Every ward follows its usual round'}</strong>
        <span>${ward ? ward.stands : stands} stands · ${number(ward ? ward.register : register)} registered · ${turnout}% turnout</span>`;
      find('.wa-draw b').textContent = signed(result.routeDraw) + ' copies';
      find('.wa-summary').innerHTML = forecast(result,comparison);
    }

    function choose(i) {
      if (i === route) return;
      const comparison = {label:name(route),wards:result.wards,copies:result.copies};
      result = onRoute(i);
      route = i;
      render(comparison);
    }

    // The map is a second pointer target for the four ward choices.
    // Keep the controls in place so arrow keys and touch never lose their spot.
    find('.wa-register').addEventListener('change',e => choose(+e.target.value));
    find('.wa-register').addEventListener('keydown',e => {
      if (e.key === 'Enter' && e.target.matches('input')) {
        e.preventDefault();
        e.target.click();
      }
    });
    plan.addEventListener('click',e => {
      const area = e.target.closest('[data-ward]');
      if (area) choose(+area.dataset.ward);
    });
    find('.wa-done').addEventListener('click',() => onDone());
    render(previous && {label:'last issue',wards:previous,
      copies:previous.reduce((total,w) => total + w.readers,0)});
  }

  // Plan of Bellweather. The two edges of the river double as ward boundaries.
  // Each entry is indexed like Wards.districts, starting at East Quay.
  const plates = [
    {x:408,y:258,ink:'#e3c4a4',angle:-11,cut:'ship',
      bank:'M257 155L338 165 398 150 448 159 520 148V320H296C300 292 330 262 309 223S263 186 257 155Z',
      road:'M193 156H257L293 178 324 221 333 258'},
    {x:116,y:258,ink:'#d9c099',angle:9,cut:'houses',
      bank:'M0 165L47 153 96 162 153 148 210 157C212 192 245 207 245 245S218 298 221 320H0Z',
      road:'M193 156L180 180 201 213 191 258'},
    {x:128,y:102,ink:'#c8c8a9',angle:-14,cut:'car',
      bank:'M0 0H250C263 47 240 78 220 110Q207 132 210 157L153 148 96 162 47 153 0 165Z',
      road:'M193 156L169 132 128 137V126'},
    {x:390,y:102,ink:'#d7d0ac',angle:15,cut:'hall',
      bank:'M300 0H520V148L448 159 398 150 338 165 257 155C253 128 277 103 291 76Q310 40 300 0Z',
      road:'M193 156H257L286 139 320 147 352 126'}
  ];

  function district({x,y,ink,cut,bank,road},i) {
    return `<g data-ward="${i}" style="--wa-wash:${ink}">
      <path class="wa-bank" d="${bank}"/>
      <path d="${bank}" fill="url(#wa-lots-${i})"/>
      <path class="wa-road" d="${road}"/>
      <use href="#wa-${cut}" transform="translate(${x} ${y-52})"/>
      <g class="wa-cartouche" transform="translate(${x} ${y})">
        <path d="M-74-24H74Q74-18 80-18V18Q74 18 74 24H-74Q-74 18-80 18V-18Q-74-18-74-24Z"/>
        <text y="-2">${name(i)}</text>
        <text class="wa-margin" y="17"></text>
      </g>
    </g>`;
  }

  function map() {
    return `<svg class="wa-map" viewBox="0 0 520 320" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="wa-tide" width="56" height="19" patternUnits="userSpaceOnUse">
          <rect width="56" height="19" fill="#aec8c0"/>
          <path d="M0 2H15M19 2H41M6 8H26M31 8H56M14 14H29M39 14H47" stroke="#487367" stroke-width=".7" opacity=".62"/>
        </pattern>
        ${plates.map(({angle},i) => `<pattern id="wa-lots-${i}" width="62" height="38" patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
          <g stroke="#594d34" stroke-width=".7" opacity=".39">
            <path fill="#fff3cd" fill-opacity=".4" d="M2 2H24V16H2ZM28 2H60V16H28ZM2 20H39V36H2ZM43 20H60V36H43Z"/>
            <path fill="none" d="M2 9H24M12 2V16M28 10H60M35 2V10M41 10V16M51 2V16M2 28H39M10 28V36M18 20V28M30 20V36M43 29H60M52 20V36"/>
          </g>
        </pattern>`).join('')}
        ${engravings()}
      </defs>
      <rect width="520" height="320" fill="url(#wa-tide)"/>
      ${plates.map(district).join('')}
      <g class="wa-engraving" pointer-events="none">
        <!-- Rails, quayside fingers and the two river crossings. -->
        <path fill="none" stroke-width="8" stroke-dasharray="1 4" d="M-5 87Q55 72 62 32L72-4"/>
        <path fill="none" d="M-5 85Q53 70 60 32L70-4M-5 89Q57 74 64 32L74-4"/>
        <path d="M306 221L288 227 290 232 309 226M313 239L281 245 282 250 314 245M313 256L289 256 289 261 312 261M309 272L278 269 277 275 307 278M302 290L284 284 282 289 300 296"/>
        <use href="#wa-bridge" transform="translate(277 30) rotate(-6)"/>
        <use href="#wa-bridge" transform="translate(234 156)"/>
        <use href="#wa-boat" transform="translate(260 87) rotate(23)"/>
        <use href="#wa-boat" transform="translate(258 205) rotate(-26) scale(.8)"/>
        <use href="#wa-boat" transform="translate(254 292) rotate(13)"/>
        <g transform="translate(30 36)">
          <circle r="16"/><circle r="12" fill="none" stroke-dasharray="1 2"/>
          <path d="M0-21L4-4 20 0 4 4 0 21-4 4-20 0-4-4Z"/>
          <path fill="currentColor" d="M0 0V-21L4-4ZM0 0H20L4 4ZM0 0V21L-4 4ZM0 0H-20L-4-4Z"/>
          <text y="-22" fill="currentColor" stroke="none" text-anchor="middle" font-size="12" font-weight="bold">N</text>
        </g>
        <circle cx="193" cy="156" r="8"/><circle cx="193" cy="156" r="4" fill="currentColor"/>
      </g>
    </svg>`;
  }

  function engravings() {
    return `
      <g id="wa-bridge">
        <path d="M-30-6H30V6H-30ZM-30-3H30M-30 3H30"/>
        <path fill="currentColor" d="M-30-7H-26V7H-30ZM26-7H30V7H26Z"/>
      </g>
      <g id="wa-boat">
        <path d="M0-12Q7-6 4 11H-4Q-7-6 0-12Z"/>
        <path fill="currentColor" d="M-2-3H2V7H-2Z"/>
      </g>
      <g class="wa-engraving" id="wa-ship">
        <path d="M-54 9L-32 10V1H-22V-6H18V0H30V8L53 5 41 21H-43Z"/>
        <path d="M-37 10V-27M-37-26L-47-21-37-19M-50 9L-37-18-23 1M-37-18Q0 3 35-20L49 6M35 9V-27L47-23 35-21" fill="none"/>
        <path fill="currentColor" d="M-54 9Q-1 16 53 5L41 21H-43ZM-12-6L-14-23H-6L-4-6ZM5-6L3-23H11L13-6Z"/>
        <path d="M-32 1H30M-11-18H-6M6-18H11M-41 24H-20M-9 24H10M21 24H49"/>
        <path d="M-25 5H25" stroke-width="4" stroke-dasharray="4 3"/>
        <path d="M-40 15Q0 20 42 13" fill="none" stroke="#f8edcc" stroke-dasharray="2 5"/>
        <path d="M-9-26Q-11-31-22-29T-37-31M9-26Q7-31-1-30T-10-32" fill="none"/>
      </g>
      <g class="wa-engraving" id="wa-houses">
        <path d="M-50 23V-6L-37-17-24-6V-14L-8-27 8-14V-8L21-18 33-8V-1L44-10 53-1V23ZM-24-6V23M8-8V23M33-1V23"/>
        <path fill="currentColor" d="M-52-6L-37-20-32-16V-24H-28V-13L-24-10V-15L-8-30 6-19V-26H10V-13L21-21 34-10 42-16V-21H46V-13L56-1 44-10 33-1V-8L21-18 8-8V-14L-8-27-24-14V-6L-37-17Z"/>
        <path d="M-46 0H-27M-46 9H-27M-18-10H4M-18 0H4M-18 9H4M13-2H30M13 8H30M38 5H51" stroke-width="5" stroke-dasharray="4 4"/>
        <path fill="currentColor" d="M-41 23V14H-35V23M-11 23V13H-5V23M19 23V14H25V23M41 23V13H46V23"/>
        <path d="M-57 23H57M-46 26H47M-23-15H7M-22 4H6"/>
      </g>
      <g class="wa-engraving" id="wa-car">
        <path d="M-56-29H53M-24-29L9-13M-46-10H42L48-5H-51ZM-38-10L-32-16H29L35-10Z"/>
        <path d="M-46-5H43V18H-46ZM-37-5V18M34-5V18M-46 6H43M-35 9H32M-35 15H32"/>
        <path fill="currentColor" d="M-50 18H48V21H-50ZM-19-14H19V-11H-19Z"/>
        <path stroke-width="7" stroke-dasharray="6 3" d="M-34 1H32"/>
        <circle cx="-24" cy="21" r="5"/><circle cx="23" cy="21" r="5"/>
        <path d="M-56 26H54M-45 23H-32M33 23H45M-43-1V12M39-1V12M-30 12H28" stroke-width="1.7"/>
      </g>
      <g class="wa-engraving" id="wa-hall">
        <path d="M-45 19V-2H-25L-19-6H-13V-13H-10Q-9-24 0-26Q9-24 10-13H13V-6H19L25-2H45V19Z"/>
        <path d="M0-25V-35L10-32 0-30M-12-13H12M-6-13Q-6-23 0-26Q6-23 6-13M-44 1H44M-51 25H51M-48 22H48"/>
        <path fill="currentColor" d="M-27 0L0-12 27 0ZM-48-2L-42-7H-20L-26-2ZM48-2L42-7H20L26-2ZM-47 19H47V21H-47Z"/>
        <path stroke-width="4" stroke-dasharray="4 4" d="M-42 6H-28M-42 14H-28M30 6H43M30 14H43"/>
        <path stroke-width="15" stroke-dasharray="3 5" d="M-21 10H23"/>
        <circle cy="-5" r="2.7"/>
      </g>`;
  }

  return {mount};
})();
