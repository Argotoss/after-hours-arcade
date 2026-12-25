/* The household workshop owns a dry fit only. The caller records the final
   repair, its mark and the link back to the page chosen by the keeper. */
(function (root) {
  "use strict";

  const capacity = 4;
  const interval = 5;
  const fittings = {
    cleat:  {name:'Brass cleat', source:'From the smith', cost:2, purse:'coin', strength:8},
    stitch: {name:'Wire stitch', source:'Neighbors help', cost:3, purse:'ties', strength:5}
  };
  const joints = {
    key:'the neck below the leaf', seal:'the base of the stamp', bowl:'the lip above the sparrow',
    spindle:'the wood beside the whorl', compass:'the rim around the glass', bell:'the foot of the handle',
    tablet:'the edge of the tablet', lamp:'the curve of the handle'
  };
  // The cut on the dedication plate belongs to the event on the chosen page.
  const emblems = {
    founding:['a seedling','M0 10V-2M0 3Q-11 3-11-7Q-2-7 0 3M0-1Q1-11 10-11Q10-2 0-1M-7 10Q0 7 7 10'],
    birth:['a star','M0-12L2-3L11 0L2 3L0 12L-2 3L-11 0L-2-3ZM-8-8L-6-6M6 6L8 8M8-8L6-6M-6 6L-8 8'],
    succession:['a crown','M-8 5L-11-7L-4-2L0-10L4-2L11-7L8 5ZM-7 9H7M0-2V1'],
    exile:['a swallow','M-11-6Q-5-7 0-1Q2-9 12-10L6-2L11-2L5 2L0 4L-8 11L-5 4L-12 5L-5 0Z'],
    return:['an open door','M-10 10H10M-8 9V-3A8 8 0 0 1 8-3V9M-4 9V-3L4-6V6L-4 9M-1 1V2'],
    famine:['a sheaf','M-2 11Q2 3 2-7M1 6Q-7 6-7 0Q-1 0 1 6M2 1Q-6 0-6-6Q1-5 2 1M2 2Q3-5 10-5Q9 2 2 2M0 7Q5 1 10 2Q7 8 0 7M2-5Q-4-9 2-12Q7-9 2-5'],
    war:['a shield','M0-11Q4-8 10-8L8 3Q6 8 0 11Q-6 8-8 3L-10-8Q-4-8 0-11ZM0-7V7M-6-3H6'],
    peace:['an olive branch','M-8 10Q3 2 7-8M-5 7Q-12 2-8-4Q-4 0-5 7M-1 3Q3-2 10 2Q6 6-1 3M1 0Q-4-6 0-10Q4-6 1 0M5-5Q6-11 11-11Q11-6 5-5'],
    trade:['a sail','M-11 4H11L6 9H-6ZM-1 4V-11L-9 0H-1M3-7L9 0H3Z'],
    cube:['a cube','M0-11L10-5V5L0 11L-10 5V-5ZM-10-5L0 1L10-5M0 1V11M-5-8L5-2'],
    invention:['a sun','M-6 0A6 6 0 1 1 6 0A6 6 0 1 1-6 0M-11 0H-9M9 0H11M0-11V-9M0 9V11M6 6L8 8M-6-6L-8-8M6-6L8-8M-6 6L-8 8'],
    oath:['a looped knot','M-2 3L-5 6A5 5 0 0 1-12-1L-7-6A5 5 0 0 1 0 1M2-3L5-6A5 5 0 0 1 12 1L7 6A5 5 0 0 1 0-1M-5 3L5-3'],
    callback:['an hourglass','M-9-10H9M-9 10H9M-7-10Q-7-4-1 0Q-7 4-7 10M7-10Q7-4 1 0Q7 4 7 10M-4-6H4M-4 7L0 4L4 7'],
    government:['a pair of scales','M-10-6H10M0-10V10M-6 10H6M-7-6L-11 3H-3ZM7-6L3 3H11ZM-11 3Q-7 8-3 3M3 3Q7 8 11 3'],
    gift:['a ribbon','M-4 1L-9 11L-3 9L0 12L4 1M4 1L9 11L4 9L1 11M-6-4A6 6 0 1 1 6-4A6 6 0 1 1-6-4Z'],
    repair:['a butterfly','M0-2Q-4-10-11-8Q-11 0-6 1Q-11 5-8 9Q-3 9 0 3Q3 9 8 9Q11 5 6 1Q11 0 11-8Q4-10 0-2M0-2V6M-3-9L0-5L3-9'],
    page:['a quill','M-10 11L6-5M-6 7Q-8-9 10-11Q11-6 9-2L4-1L7 1Q3 6-6 7']
  };
  const own = (map, key) => Object.prototype.hasOwnProperty.call(map, key);
  const emblem = page => own(emblems, page?.type) ? emblems[page.type] : emblems.page;
  const joint = h => own(joints, h.kind) ? joints[h.kind] : 'the worn edge';
  const bounded = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
  const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => entities[c]);

  function read(w) {
    const l = w?.watch?.legacy, h = l?.heirloom;
    if (!h || h.id == null || !Number.isSafeInteger(w.year) ||
        !bounded(l.coin, 99) || !bounded(l.ties, 100) || !bounded(h.condition, 100) ||
        (l.lastRepair != null && !Number.isSafeInteger(l.lastRepair))) return null;
    const pages = Array.isArray(l.memories) ? l.memories.filter(m => Number.isSafeInteger(m?.id)) : [];
    const until = l.lastRepair == null ? null : l.lastRepair + interval;
    return {h:{...h}, pages, year:w.year, until, coin:l.coin, ties:l.ties, condition:h.condition};
  }

  // Only an ordered list of actual fittings can be submitted. Reprice each
  // one against the live purse and stop as soon as the piece is whole.
  function quote(s, pieces) {
    if (!s || (s.until != null && s.year < s.until) || s.condition === 100 ||
        !Array.isArray(pieces) || pieces.length > capacity) return null;
    const changes = {coin:0, ties:0, condition:0};
    for (const key of pieces) {
      if (typeof key !== 'string' || !own(fittings, key)) return null;
      const {cost, purse, strength} = fittings[key];
      const need = 100 - s.condition - changes.condition;
      if (need <= 0 || s[purse] + changes[purse] < cost) return null;
      changes[purse] -= cost;
      changes.condition += Math.min(strength, need);
    }
    return changes;
  }

  // Request = {heirloom: item.id, year, pieces: ['cleat', 'stitch', ...],
  //            memory: page.id}. A book without pages permits memory:null.
  function plan(w, request) {
    const s = read(w);
    if (!s || !request || request.heirloom !== s.h.id || request.year !== s.year) return null;
    const {pieces, memory} = request;
    const changes = quote(s, pieces);
    if (!changes || !changes.condition) return null;
    const page = s.pages.find(m => m.id === memory);
    if (!page && (s.pages.length || memory !== null)) return null;
    const cleats = pieces.filter(key => key === 'cleat').length;
    const stitches = pieces.length - cleats;
    const count = (n, one, many) => n === 1 ? 'one ' + one : n + ' ' + many;
    const materials = [
      cleats && count(cleats, 'brass cleat', 'brass cleats'),
      stitches && count(stitches, 'wire stitch', 'wire stitches')
    ].filter(Boolean).join(' and ');
    const method = cleats && stitches ? 'Cleats & wire' : cleats ? 'Brass cleats' : 'Wire stitches';
    const name = s.h.name || 'The heirloom';
    const title = page ? name + ' bears ' + emblem(page)[0] : name + ' is mended';
    const hands = cleats && stitches ? 'The smith and the neighbors fit' :
      cleats ? 'The smith sets' : 'The neighbors pull';
    const text = hands + ' ' + materials + (cleats ? ' across ' : ' tight across ') + joint(s.h) + '.' +
      (page ? ' They engrave ' + emblem(page)[0] + ' on the repair to honor “' +
        page.title + '” from year ' + page.year + '.' : '');
    return {title, text, changes, memory, method};
  }

  // A pair of dividers and a graver flank the actual miniature. These SVGs
  // have no document-wide IDs, even when two books share the same screen.
  function drawing(view, cls, art) {
    return `<svg class="cvb-${cls}" viewBox="${view}" fill="none" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true" focusable="false">${art}</svg>`;
  }

  function tools() {
    return `<g stroke="#281e17" stroke-width="1.7" transform="translate(35 37) rotate(5)">
      <path d="M-3 0V-16L0-21L3-16V0Z" fill="#d7a24e"/>
      <path d="M-22 49Q0 57 22 49L22 54Q0 62-22 54Z" fill="#d2a15b"/>
      <path d="M-1 0L-7 6L-19 73L-19 105L-11 73L5 7ZM2 0L-3 7L13 73L22 105L20 73L8 6Z" fill="#bc843e"/>
      <path d="M-19 73L-19 105L-11 73ZM13 73L22 105L20 73Z" fill="#b9c9bd"/>
      <path d="M-2 9L-15 70M5 10L17 69M-2-15H2M-2-11H2" stroke="#ffe29a" stroke-width="1.8"/>
      <circle r="10" fill="#e1ae55"/><circle r="6" fill="#875330"/>
      <path d="M-2 2L2-2" stroke="#ffecb7" stroke-width="2"/>
      <path d="M-7 53H7M-2 50V56M3 50V56" stroke="#5b3e26"/>
    </g>
    <g stroke="#251e17" stroke-width="1.8" transform="translate(278 85) rotate(12)">
      <path d="M-4-7V49L0 68L4 49V-7Z" fill="#9ea7a0"/>
      <path d="M-2 3V46L0 57" stroke="#f8f6cd"/><path d="M2 5V45" stroke="#52605a"/>
      <path d="M-6-4Q-4-20-10-35Q-18-59 0-63Q18-59 10-35Q4-20 6-4Z" fill="#9c4930"/>
      <path d="M-6-39Q-12-52-3-58M-4-33L-3-23" stroke="#e29353" stroke-width="3"/>
      <path d="M5-51Q9-46 4-33L2-20V-10" stroke="#72331d" stroke-width="2.5"/>
      <path d="M-8-12H8V0H-8ZM-12-46Q0-43 12-46L12-41Q0-38-12-41Z" fill="#dca24a"/>
      <path d="M-5-10V-3M-8-44H-3" stroke="#ffe8a6" stroke-width="2"/>
      <path d="M-7-5H7" stroke="#83512c" stroke-width="1.3"/>
    </g>`;
  }

  function portrait(item) {
    const ticks = Array.from({length:60}, (_, i) =>
      `<path transform="rotate(${i * 6})" d="M0-83V-${i % 5 ? 81 : 78}"/>`).join('');
    return drawing('0 0 310 180', 'portrait', `
      <g transform="translate(155 90)">
        <circle cy="3" r="87" fill="#122422" opacity=".56"/>
        <circle r="86" stroke="#cda969" stroke-width="1.3" fill="#2a473c"/>
        <g stroke="#f2d496" stroke-width="1.05">${ticks}</g>
        <circle r="75.5" stroke="#9d6d36" stroke-width="3.5" fill="#efdbab"/>
        <circle r="75" stroke="#fff1bc" stroke-width="1.8"/>
        <circle r="70.5" stroke="#a57c43" stroke-dasharray="1 4"/>
        <path d="M-65 0H65M0-65V65" stroke="#b48a54" stroke-width=".8" opacity=".4"/>
      </g>
      <g class="cvb-tools">${tools()}</g>
      <g transform="translate(86 21)">${root.RelicArt.draw(item, 138)}</g>`);
  }

  function hardware(key) {
    if (key === 'cleat') return `
      <path d="M-20-11L0-6L20-11V14L0 9L-20 14Z" fill="#8a5129" stroke="#493321" stroke-width="1.8"/>
      <path d="M-20-13L0-8L20-13V10L0 5L-20 10Z" fill="#dea043" stroke="#4e351d" stroke-width="1.8"/>
      <path d="M-18 6V-10L0-5L18-10" stroke="#ffeaa1" stroke-width="2.2"/>
      <path d="M-8 5L0 2L15 6M16-3V4" stroke="#b1702a" stroke-width="1.8"/>
      <g fill="#855121" stroke="#60391f" stroke-width="1.2"><circle cx="-12" cy="-1" r="3.5"/><circle cx="12" cy="-1" r="3.5"/></g>
      <path d="M-14-1L-12-3M10-1L12-3" stroke="#fff1b0" stroke-width="2"/>
      <path d="M0-4L3-1L0 2L-3-1Z" fill="#fbe8a1" stroke="#7b4a1f"/>`;
    const wire = 'M-14 8Q-4 8 12-9M-14-8Q4-5 13 9M-12 11Q-2 10 14-7M-12-11Q6-7 15 7';
    return `<g fill="#523a2a" stroke="#e1ae6d" stroke-width="1.5">
      <circle cx="-14" cy="-9" r="5.2"/><circle cx="14" cy="-9" r="5.2"/>
      <circle cx="-14" cy="9" r="5.2"/><circle cx="14" cy="9" r="5.2"/></g>
      <path d="${wire}" stroke="#512e1d" stroke-width="4.8"/>
      <path d="${wire}" stroke="#c57643" stroke-width="2.8"/>
      <path d="${wire}" stroke="#ffd296" stroke-width="1.1" transform="translate(0 -.65)"/>
      <path d="M-3-4L1 4M0-5L4 3" stroke="#5c3022" stroke-width="4.4"/>
      <path d="M-3-4L1 4M0-5L4 3" stroke="#f3a862" stroke-width="2.4"/>`;
  }

  // The chosen motif hangs from the last fitting. Keep the larger impression
  // on the page too, so the detail remains legible on a small screen.
  function engraving(page, piece) {
    const wire = piece === 'cleat' ? 'M15-1Q20 11 30 9' : 'M16 11Q21 17 30 9';
    return `<path d="${wire}" stroke="#553222" stroke-width="3.5"/>
      <path d="${wire}" stroke="#ffd277" stroke-width="1.7"/>
      <g transform="translate(33 10)">
        <circle cy="1" r="13" fill="#9b5b26" stroke="#57321b" stroke-width="1.6"/>
        <circle r="11.6" fill="#fedb8b" stroke="#72401c" stroke-width="1.3"/>
        <path d="${emblem(page)[1]}" transform="scale(.74)" stroke="#62391f" stroke-width="2.4"/>
      </g>`;
  }

  // A close view of the joint, with the fittings laid out in placement order.
  function seam(pieces, whole, page) {
    const y = [32, 25, 30, 21, 29, 24, 34, 27, 30, 25, 32, 24, 31, 26, 34, 25, 29];
    const split = y.map((v, i) => (i ? 'L' : 'M') + (10 + i * 24) + ' ' + v).join('');
    let metal = '';
    for (let i = 0; i < capacity; i++) {
      const x = 58 + i * 96;
      const mount = pieces[i]
        ? `<g transform="rotate(${[7,-6,5,-4][i]}) scale(1.23)">${hardware(pieces[i])}</g>`
        : whole ? '' : '<path d="M-6-13H6M-6 13H6" stroke="#7e5b34" stroke-width="1.6" opacity=".6"/>';
      const plate = page && i === pieces.length - 1 ? engraving(page, pieces[i]) : '';
      metal += `<g transform="translate(${x} 28)">${mount}${plate}</g>`;
    }
    const ticks = Array.from({length:49}, (_, i) =>
      `<path d="M${10 + i * 8} 1v${i % 6 ? 3 : 7}"/>`).join('');
    return drawing('0 0 404 56', 'seam', `
      <g stroke="#846238" stroke-width="1" opacity=".7">${ticks}</g>
      <path d="${split}" stroke="#fffae0" stroke-width="4" transform="translate(0 1.8)"/>
      <path d="${split}" stroke="#5f4028" stroke-width="${whole ? 5 : 2.4}"/>
      ${whole ? `<path d="${split}" stroke="#efb743" stroke-width="3"/>` : ''}
      <path d="M82 21L75 15H65M154 34L149 41L156 48M274 24L279 15L289 13M346 34L355 43L366 40"
        stroke="${whole ? '#b97927' : '#745233'}" stroke-width="1.5"/>
      ${metal}`);
  }

  function stamp(page) {
    const path = emblem(page)[1];
    return drawing('0 0 64 72', 'stamp', `
      <path d="M14 30H50V70L32 60L14 70Z" fill="#285347" stroke="#4b3923" stroke-width="1.7"/>
      <path d="M18 45V63L32 55L46 63V45" stroke="#d3b674" stroke-width="1.5"/>
      <circle cx="32" cy="32" r="28" fill="#9b5b26" stroke="#624021" stroke-width="2"/>
      <circle cx="32" cy="29" r="27" fill="#dda14f" stroke="#674222" stroke-width="1.8"/>
      <circle cx="32" cy="29" r="23.8" stroke="#ffedac" stroke-width="2.4" stroke-dasharray="1 4"/>
      <circle cx="32" cy="29" r="20" fill="#f3cf80" stroke="#965b25" stroke-width="1.7"/>
      <g transform="translate(32 29) scale(1.32)">
        <path d="${path}" stroke="#ffebaf" stroke-width="2.2" transform="translate(.5 1)"/>
        <path d="${path}" stroke="#6b3b20" stroke-width="1.85"/>
      </g>`);
  }

  function closure(s) {
    if (!s) return ['No heirloom at the bench', 'Choose a household with an heirloom to begin.'];
    const wait = s.until != null && s.until > s.year ? s.until - s.year : 0;
    const when = wait ? `The next repair can start in year ${s.until} (${wait} more year${wait === 1 ? '' : 's'}).` : '';
    if (s.condition === 100) return ['The heirloom is whole', 'No repair is needed at full condition. ' + when];
    if (wait) return ['The last join is setting',
      `The family works on the heirloom once every ${interval} years. ${when}`];
    if (!quote(s, ['cleat']) && !quote(s, ['stitch'])) return ['The family needs supplies',
      `Come back with ${fittings.cleat.cost} coin for a brass cleat or ${fittings.stitch.cost} ties to ask a neighbor for a wire stitch.`];
    return null;
  }

  function display(s, closed) {
    const h = s.h;
    const note = [h.material, h.originName].filter(Boolean).map(esc).join(' · ');
    return `<div class="cvb-case">
      <div class="cvb-caption"><strong>${esc(h.name)}</strong><span>${note}</span></div>
      <div class="cvb-art">${portrait(h)}</div>
      ${closed ? `<div class="cvb-as-is">Condition ${s.condition}%</div>` :
        `<div class="cvb-compare" role="group" aria-label="Compare heirloom condition">
          <button type="button" class="cvb-before" aria-pressed="true">Now ${s.condition}%</button>
          <button type="button" class="cvb-after" aria-pressed="false" disabled>Preview</button>
        </div>`}
    </div>`;
  }

  function fittingRow(key) {
    const {name, source} = fittings[key];
    return `<div class="cvb-fitting cvb-${key}">
      ${drawing('-27 -23 54 46', 'part', hardware(key))}
      <div class="cvb-kind"><strong>${name}</strong>
        <span class="cvb-yield"></span>
      </div>
      <div class="cvb-steps" role="group" aria-label="${name}. ${source}">
        <button type="button" class="cvb-less" aria-label="Remove ${name.toLowerCase()}">−</button>
        <span class="cvb-count">0</span>
        <button type="button" class="cvb-more" aria-label="Add ${name.toLowerCase()}">+</button>
      </div>
    </div>`;
  }

  function dedication(pages) {
    if (!pages.length) return '<div class="cvb-no-page">The register has no pages yet. This repair will have no dedication.</div>';
    const label = m => `Year ${m.year} · ${m.title}${m.personName ? ' · ' + m.personName : ''}`;
    const choice = pages.length === 1
      ? `<strong class="cvb-only">${esc(label(pages[0]))}</strong>`
      : `<select class="cvb-choose" aria-label="Page to honor">${pages.map(m =>
          `<option value="${m.id}">${esc(label(m))}</option>`).join('')}</select>`;
    return `<section class="cvb-dedication" aria-label="Dedication">
      <div class="cvb-imprint"></div>
      <div class="cvb-choice">
        <span class="cvb-eyebrow">Page to honor</span>${choice}
        <span class="cvb-inscription" aria-live="polite"></span>
      </div>
      <div class="cvb-excerpt"></div>
    </section>`;
  }

  function ledger(s, changes) {
    return ['condition','coin','ties'].map(key => {
      const n = changes?.[key] || 0, unit = key === 'condition' ? '%' : '';
      const change = n ? `<span class="cvb-arrow" aria-hidden="true">→</span>
        <span class="cvb-sr">to </span><strong>${s[key] + n}${unit}</strong>` : '';
      const delta = n ? `<b class="${n > 0 ? 'cvb-up' : 'cvb-down'}">${n > 0 ? '+' : '−'}${Math.abs(n)}</b>` : '';
      return `<div><span class="cvb-eyebrow">${key} ${delta}</span>
        <span class="cvb-numbers">${s[key]}${unit}${change}</span></div>`;
    }).join('');
  }

  function work(s) {
    return `<div class="cvb-work">
      <div class="cvb-heading">
        <h3>Fit the join</h3><span class="cvb-limit"></span>
      </div>
      <div class="cvb-site">Mend ${esc(joint(s.h))}.</div>
      <div class="cvb-tray"></div>
      ${fittingRow('cleat')}${fittingRow('stitch')}
      <div class="cvb-hint"></div>
    </div>`;
  }

  function mount(container, w, api) {
    show(container, w, api, false);
  }

  function show(container, w, api, refreshed) {
    const s = read(w), closed = closure(s);
    // Replace our own subtree (including its listeners) on each visit.
    container.innerHTML = `<section class="cvb-bench" aria-label="Heirloom conservation">
      ${refreshed ? '<div class="cvb-alert" role="alert" tabindex="-1">The household changed. Please review the new figures before mending.</div>' : ''}
      <div class="cvb-top">
        ${s ? display(s, closed) : ''}
        ${closed ? `<div class="cvb-closed"><h3>${esc(closed[0])}</h3>
            <p>${esc(closed[1])}</p>${s?.h.detail ? `<div class="cvb-detail">${esc(s.h.detail)}</div>` : ''}
          </div>` : work(s)}
      </div>
      ${closed ? '' : dedication(s.pages)}
      ${s ? `<div class="cvb-ledger" aria-live="polite" aria-atomic="true">${ledger(s)}</div>` : ''}
      <div class="cvb-foot">
        <button class="cvb-back" type="button"><span aria-hidden="true">←</span> Back</button>
        ${closed ? '' : `<div class="cvb-terms"><strong class="cvb-charge"></strong><br> Next repair from year ${s.year + interval}.</div>
          <button class="cvb-mend" type="button" disabled>${s.pages.length ? 'Mend &amp; engrave' : 'Mend heirloom'}</button>`}
      </div>
    </section>`;
    const bench = container.firstElementChild;
    const find = name => bench.querySelector('.cvb-' + name);
    find('back').addEventListener('click', () => api.back());
    if (refreshed) find('alert').focus();
    if (closed) return;

    const pieces = [], choose = find('choose'), before = find('before'), after = find('after');
    const finish = find('mend'), original = find('art').innerHTML;
    // Keep the page IDs shown in this visit, even if a new page enters the book.
    const pages = s.pages.map(m => ({...m}));
    let page = pages[0] || null, fitted = original;

    function selectPage() {
      if (!page) return;
      find('imprint').innerHTML = stamp(page);
      find('inscription').textContent = 'Engrave ' + emblem(page)[0] + ' on the join.';
      find('excerpt').textContent = page.text || page.title;
    }
    if (choose) choose.addEventListener('change', () => {
      page = pages[choose.selectedIndex];
      selectPage();
      find('tray').innerHTML = seam(pieces, s.condition + quote(s, pieces).condition === 100, page);
    });
    selectPage();

    function compare(preview) {
      before.setAttribute('aria-pressed', String(!preview));
      after.setAttribute('aria-pressed', String(preview));
      find('art').innerHTML = preview ? fitted : original;
    }
    before.addEventListener('click', () => compare(false));
    after.addEventListener('click', () => compare(true));

    function update() {
      const changes = quote(s, pieces);
      const need = 100 - s.condition - changes.condition;
      const full = need === 0;
      const used = pieces.length;
      const room = capacity - used;
      const canAdd = key => !!quote(s, [...pieces, key]);
      for (const [key, spec] of Object.entries(fittings)) {
        const row = find(key);
        const count = pieces.filter(k => k === key).length;
        const short = spec.cost - (s[spec.purse] + changes[spec.purse]);
        const price = `${spec.cost} ${spec.purse}`;
        const next = `+${Math.min(spec.strength, need)} ${used ? 'next' : 'condition'}`;
        const summary = count ? `${spec.cost * count} ${spec.purse} total` : price + ' each';
        row.querySelector('.cvb-count').textContent = String(count);
        row.querySelector('.cvb-yield').textContent = full || !room || (short > 0 && count) ? summary :
          short > 0 ? `${price} · ${short} short` : `${price} · ${next}`;
        // A stepper stays focusable at either end for keyboard users.
        row.querySelector('.cvb-less').setAttribute('aria-disabled', String(!count));
        row.querySelector('.cvb-more').setAttribute('aria-disabled', String(!canAdd(key)));
      }
      find('limit').textContent = `${used} of ${capacity} fitted`;
      find('tray').innerHTML = seam(pieces, full, page);
      find('hint').textContent = full ? 'This will restore full condition. Use − to change the mix.'
        : !room ? 'All four places are filled. Remove one to change the mix.'
        : !canAdd('cleat') && !canAdd('stitch') ? 'The family can afford no more fittings.'
        : need < fittings.cleat.strength ? `Only ${need} point${need === 1 ? '' : 's'} left to restore. Fittings still cost full price.`
        : !used ? 'Use + to try a fitting. Nothing is spent until you mend.'
        : 'Mix the two fittings or use − to lift one out.';
      find('ledger').innerHTML = ledger(s, changes);
      const charges = ['coin','ties'].filter(k => changes[k]).map(k => -changes[k] + ' ' + k);
      find('charge').textContent = used ? 'Permanent repair for ' + charges.join(' and ') + '.'
        : 'Mending leaves a permanent mark.';
      after.disabled = finish.disabled = !used;
      after.textContent = used ? `Preview ${s.condition + changes.condition}%` : 'Preview';
      fitted = used ? portrait({...s.h, condition:s.condition + changes.condition,
        repairs:(s.h.repairs || 0) + 1}) : original;
      compare(!!used);
    }

    for (const key of Object.keys(fittings)) {
      const row = find(key);
      row.querySelector('.cvb-more').addEventListener('click', () => {
        if (!quote(s, [...pieces, key])) return;
        pieces.push(key);
        update();
      });
      row.querySelector('.cvb-less').addEventListener('click', () => {
        const i = pieces.lastIndexOf(key);
        if (i < 0) return;
        pieces.splice(i, 1);
        update();
      });
    }
    finish.addEventListener('click', () => {
      const request = {heirloom:s.h.id, year:s.year, pieces:pieces.slice(), memory:page?.id ?? null};
      const current = read(w);
      if (!current || current.coin !== s.coin || current.ties !== s.ties ||
          current.condition !== s.condition || !plan(w, request)) {
        show(container, w, api, true);
        return;
      }
      finish.disabled = true;
      api.finish(request);
    });
    update();
  }

  root.Workshop = {mount, plan};
})(globalThis);
