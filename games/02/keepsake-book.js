/* The household register. Page order, bookmarks and filters live only in this view. */
(function(root) {
  "use strict";
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const fmt = n => n.toLocaleString('en-US');
  const icon = (name, size=17) => Art.icon(name, size);
  const types = {
    founding:['First entry','book'], resume:['Register reopened','book'], birth:['Birth','life'], succession:['Inheritance','life'],
    exile:['Exile','road'], return:['Return','town'], government:['Allegiance','flag'],
    famine:['Shortage','harvest'], war:['War','war'], peace:['Peace','peace'],
    trade:['Trade','trade'], invention:['Invention','tech'], cube:['The Cube','cube'],
    repair:['Repair','spark'], oath:['Promise','quill'], callback:['Outcome','quill'],
    choice:['Decision','quill'], decision:['Decision','quill'], gift:['Gift','spark']
  };
  const trials = new Set(['war','exile','famine']);
  const filters = [
    ['all','All pages', () => true],
    ['family','Family', m => ['founding','resume','birth','succession','government'].includes(m.type)],
    ['promises','Promises', m => ['oath','choice','decision','callback'].includes(m.type)],
    ['linked','Linked pages', (m, outcomes) => m.cause != null || outcomes.has(m.id)],
    ['trials','Trials & repairs', m => trials.has(m.type) || m.type === 'repair' || !!m.effects?.condition],
    ['travel','Journeys', m => m.type === 'exile' || m.type === 'return'],
    ['world','World events', m => m.event != null]
  ];

  // The cut on the frontispiece frames the actual object, including its current wear.
  function sprigs() {
    const bough = '<path d="M92 123Q28 119 23 61Q22 38 41 19M23 51Q19 40 14 35M27 81Q20 73 12 70M48 109Q37 107 29 99"/>'+
      '<path fill="currentColor" d="M34 28Q33 18 48 13Q45 23 34 28ZM25 42Q17 35 22 22Q29 32 25 42ZM24 50Q26 38 38 36Q35 45 24 50ZM23 62Q14 58 11 45Q22 51 23 62ZM24 70Q23 60 33 51Q34 62 24 70ZM30 89Q18 89 9 78Q23 79 30 89ZM37 99Q29 87 36 76Q42 86 37 99ZM55 113Q40 118 30 110Q45 108 55 113ZM59 115Q47 107 48 95Q58 98 59 115ZM75 121Q61 130 48 123Q63 119 75 121Z"/>'+
      '<circle cx="13" cy="33" r="2"/><circle cx="10" cy="69" r="2"/><circle cx="27" cy="98" r="2"/>';
    return '<svg class="kb-sprigs" aria-hidden="true" viewBox="0 0 184 136" fill="none" stroke="currentColor" stroke-width="1.1">'+
      '<circle cx="92" cy="59" r="52" stroke-dasharray="1 3"/><circle cx="92" cy="59" r="55" opacity=".5"/>'+
      bough+'<g transform="translate(184) scale(-1 1)">'+bough+'</g>'+
      '<path fill="currentColor" d="M92 117l6 6-6 6-6-6Z"/></svg>';
  }

  function mount(container, w, api) {
    const watch = w.watch, book = watch?.legacy;
    if (!book) { container.replaceChildren(); return; }
    const relic = book.heirloom;
    const live = new Set(book.memories.map(m => m.id));
    const pages = [...book.memories].reverse();
    const savedFirst = book.first && !live.has(book.first.id);
    if (savedFirst) pages.unshift(book.first);
    // The rolling tally includes the first page even though its copy survives.
    const missing = Math.max(0, (book.earlier || 0) - (savedFirst ? 1 : 0));
    if (!pages.length) { container.replaceChildren(); return; }
    const byId = new Map(pages.map(m => [m.id, m]));
    const outcomes = new Map();
    const chapters = [];
    for (const m of pages) {
      if (m.cause != null) {
        if (!outcomes.has(m.cause)) outcomes.set(m.cause, []);
        outcomes.get(m.cause).push(m);
      }
      const last = chapters.at(-1);
      if (!last || last[0].person !== m.person) chapters.push([m]);
      else last.push(m);
    }
    const keeper = m => m.personName || Sim.person(w, m.person)?.name || 'Unknown keeper';
    const place = id => id != null && w.sites[id] ? Sim.label(w,id) : 'Place unknown';
    const year = m => 'Year '+fmt(m.year);
    const groups = new Map(filters.map(([key,,matches]) => [key, pages.filter(m => matches(m,outcomes))]));
    let current = byId.get(api.selected) || pages.at(-1);
    let visible = pages;
    const options = filters.map(([key,label]) => {
      const count = groups.get(key).length;
      return count ? '<option value="'+key+'">'+esc(label)+' ('+count+')</option>' : '';
    }).join('');
    const contents = chapters.map(chapter => {
      const m = chapter[0];
      return '<optgroup label="Generation '+fmt(m.generation)+' · '+esc(keeper(m))+'">'+
        chapter.map(p => '<option value="'+p.id+'">'+year(p)+' · '+esc(p.title)+' · '+esc(place(p.site))+'</option>').join('')+
        '</optgroup>';
    }).join('');

    const today = 'Today · '+fmt(relic.condition)+'% intact'+(relic.repairs ?
      ' · '+fmt(relic.repairs)+(relic.repairs===1?' repair':' repairs') : '');
    // Keep the range and selects mounted while the reader turns pages. A fresh
    // inner root also drops all old handlers if the same container is reused.
    container.innerHTML = `
      <section class="kb-book" aria-label="Family journal">
        <nav class="kb-tools" aria-label="Register">
          <button type="button" class="kb-back" data-kb="back" aria-label="Back to House ${esc(watch.family)}">${icon('back')}<span>House ${esc(watch.family)}</span></button>
          ${pages.length > 1 ? `<label class="kb-select">
            <select class="kb-filter" aria-label="Filter memories">${options}</select>${icon('down',15)}
          </label>
          <label class="kb-select kb-contents">
            ${icon('book')}<span aria-hidden="true">Contents</span>
            <select class="kb-jump" aria-label="Contents, jump to any page by keeper and year">${contents}</select>${icon('down',15)}
          </label>` : ''}
        </nav>
        <div class="kb-cover">
          <div class="kb-front">
            <button type="button" class="kb-object" data-kb="heirloom">
              <span class="kb-plate" aria-hidden="true">${sprigs()}${RelicArt.draw(relic,116)}</span>
              <span class="kb-objectName">${esc(relic.name)}${icon('right',15)}</span>
              <span class="kb-origin">${esc(relic.material)} · ${esc(relic.originName)}</span>
              <span class="kb-today">${esc(today)}</span>
              <span class="kb-sr">Open heirloom chest</span>
            </button>
            <div class="kb-holder" role="group" aria-label="Jump between keepers">
              <button type="button" class="kb-prevKeeper" data-kb="prevKeeper">${icon('right',16)}</button>
              <div class="kb-signature"></div>
              <button type="button" class="kb-nextKeeper" data-kb="nextKeeper">${icon('right',16)}</button>
            </div>
          </div>
          <article class="kb-leaf" aria-label="Selected memory" tabindex="-1"></article>
        </div>
        ${pages.length > 1 ? `
        <nav class="kb-turn" aria-label="Browse memories">
          <button type="button" data-kb="older" aria-label="Previous page">${icon('right',20)}</button>
          <div class="kb-rail">
            <div class="kb-threads" aria-hidden="true"></div>
            <input class="kb-range" type="range" min="0" step="1" aria-label="Scrub through memories">
            <span class="kb-preview" aria-hidden="true" hidden></span>
          </div>
          <button type="button" data-kb="newer" aria-label="Next page">${icon('right',20)}</button>
          <button type="button" class="kb-first" data-kb="first"></button>
          <span class="kb-position"></span>
          <button type="button" class="kb-last" data-kb="last"></button>
        </nav>
        <div class="kb-key"></div>` :
          '<div class="kb-begin">'+icon('quill',18)+'<span>As the years pass, new keepers and family decisions will fill these pages.</span></div>'}
        <div class="kb-tallies"></div>
        <span class="kb-sr" role="status" aria-atomic="true"></span>
      </section>`;
    const el = container.firstElementChild;
    const get = selector => el.querySelector(selector);
    const filter = get('.kb-filter'), jump = get('.kb-jump'), range = get('.kb-range'), leaf = get('.kb-leaf');
    const status = get('[role="status"]'), preview = get('.kb-preview');

    function showKeeper() {
      const chapter = chapters.findIndex(c => c.includes(current));
      const name = esc(keeper(current));
      get('.kb-signature').innerHTML = '<span>Keeper · Gen. '+fmt(current.generation)+'</span>'+
        (Sim.person(w,current.person) ?
          '<button type="button" class="kb-name" data-kb="person" aria-label="Inspect '+name+'">'+name+'</button>' :
          '<span class="kb-name">'+name+'</span>');
      for (const [direction, offset] of [['prevKeeper', -1], ['nextKeeper', 1]]) {
        const button = get('.kb-'+direction);
        const to = chapters[chapter+offset]?.[0];
        button.hidden = chapters.length === 1;
        button.dataset.kbPage = to?.id ?? '';
        const label = (offset === -1 ? 'Previous' : 'Next')+' keeper'+
          (to ? ', '+keeper(to)+', '+year(to) : '');
        button.title = label;
        button.setAttribute('aria-label', label);
        available(button, !!to);
      }
    }

    function impact(m) {
      if (!m.effects) return '';
      const labels = {condition:'condition', coin:'coins', ties:'ties', grain:'grain', research:'research',
        standing:'relations'+(w.nations[m.neighbor] ? ' with '+w.nations[m.neighbor].name : '')};
      const amounts = Object.entries(labels).map(([field, label]) => {
        const n = m.effects[field];
        return n ? '<span class="'+(n>0?'kb-gain':'kb-loss')+'">'+
          (n>0 ? '+' : '−')+fmt(Math.abs(n))+' '+esc(field==='coin' && Math.abs(n)===1 ? 'coin' : label)+'</span>' : '';
      }).join('');
      return amounts ? '<div class="kb-impact">'+amounts+'</div>' : '';
    }

    // Only explicit memory references form the cause/effect arcs. A birth
    // and an inheritance can also cross-reference the very same person.
    function marginalia(m) {
      const link = (to, label, title=to.title) => {
        const earlier = to.id < m.id;
        return `<button type="button" class="kb-threadLink" data-kb="reference" data-kb-page="${to.id}">
          ${icon(earlier?'back':'arrow',18)}
          <span><small>${esc(label)} · ${year(to)}</small>${esc(title)}</span>
        </button>`;
      };
      const cause = byId.get(m.cause), next = outcomes.get(m.id);
      const dedication = m.type==='repair' && relic.dedication?.memory===m.id ? relic.dedication : null;
      let note = '';
      if (cause) note += link(cause, m.type==='repair' ? 'Dedicated to this memory' : 'It began here', m.causeLabel || cause.title);
      else if (m.causeYear != null) {
        const label = m.causeLabel || dedication?.title;
        note += '<div class="kb-note">'+icon('quill',15)+'<span>'+
          (label ? '“'+esc(label)+'”' : 'It began here')+
          ' · Year '+fmt(m.causeYear)+'. The original page is lost.</span></div>';
      }
      const pending = book.pledges?.find(q => q.memory === m.id);
      if (pending) note += '<div class="kb-note">'+icon('clock',16)+'An answer is due in year '+fmt(pending.due)+'.</div>';
      if (book.heirGift?.memory === m.id)
        note += '<button type="button" class="kb-threadLink" data-kb="heirloom">'+icon('quill',17)+'Still sealed in the chest'+icon('right',14)+'</button>';
      if (m.type==='birth') {
        const heir = pages.find(p => p.type==='succession' && p.person===m.child);
        if (heir) note += link(heir, 'This child inherits', keeper(heir));
      }
      if (m.type==='succession') {
        const birth = pages.find(p => p.type==='birth' && p.child===m.person);
        if (birth) note += link(birth, 'First named by '+(birth.parentName || keeper(birth)));
      }
      if (m.type==='founding') {
        const heir = pages.find(p => p.type==='succession' && p.previous===m.person);
        if (heir) note += link(heir, 'Passed on to '+keeper(heir));
        else if (missing && pages[1]) note += link(pages[1], 'The next surviving page');
      }
      // One old page can be chosen for many dedications. Keep its first
      // connection visible while leaving the other links within easy reach.
      if (next) {
        const links = next.map(to => {
          const gap = to.year-m.year;
          if (to.type==='repair') return link(to, 'Remembered in a repair');
          return link(to, gap ? fmt(gap)+(gap===1?' year':' years')+' later' : 'That same year');
        });
        if (!note || links.length===1) note += links.shift();
        if (links.length) note += '<details class="kb-more"><summary>'+links.length+' more linked '+
          (links.length===1?'page':'pages')+'</summary>'+links.join('')+'</details>';
      }
      return note;
    }

    function showPage() {
      const m = current;
      const [tag, symbol] = types[m.type] || ['Memory','book'];
      const lost = !live.has(m.id);
      const route = m.from!=null && m.from!==m.site ?
        esc(place(m.from))+'<span class="kb-sr"> to </span>'+icon('arrow',15) : '';
      const record = m.event != null && Sim.recordById(w,m.event);
      leaf.innerHTML = `
        <div class="kb-ribbon${trials.has(m.type) ? ' kb-rust' : ''}" aria-hidden="true">${icon(symbol,22)}</div>
        <div class="kb-date"><span>${year(m)}</span><span class="kb-tag">${tag}</span></div>
        <h3 class="kb-title">${esc(m.title)}</h3>
        <div class="kb-place">${icon('town',15)}${route}${esc(place(m.site))}</div>
        <p class="kb-text">${esc(m.text)}</p>
        ${impact(m)}${marginalia(m)}
        <div class="kb-links">
          ${lost ? '<span class="kb-note">The first page survives without a map pin.</span>' :
            '<button type="button" class="kb-map" data-kb="locate" aria-label="Show on map, '+esc(place(m.site))+'">'+icon('locate',18)+'Show on map</button>'}
          ${record ? '<button type="button" class="kb-record" data-kb="archive">'+icon('book',16)+'Public record</button>' : ''}
        </div>`;
    }

    // Page spacing, rather than elapsed time, keeps every entry reachable
    // even when a succession, a flight and a letter all fall in one year.
    function drawRail() {
      const last = visible.length-1;
      if (!range) return;
      get('.kb-turn').hidden = !last;
      if (!last) {
        get('.kb-key').innerHTML = '<button type="button" class="kb-reset" data-kb="reset">One matching page · Show all pages</button>';
        return;
      }
      range.max = last;
      get('.kb-threads').classList.toggle('kb-dense', visible.length>26);
      get('.kb-first').textContent = 'First · '+year(visible[0]);
      get('.kb-last').textContent = 'Latest · '+year(visible[last]);
      const marks = new Set();
      const ticks = visible.map((m,i) => {
        const chapter = i && m.person !== visible[i-1].person;
        const scar = trials.has(m.type) || m.effects?.condition < 0;
        const mend = m.type === 'repair' || m.effects?.condition > 0;
        const mark = chapter ? 'keeper' : scar ? 'scar' : mend ? 'mend' : 'dot';
        marks.add(mark);
        return '<i class="kb-tick kb-'+mark+'" style="left:'+(100*i/last)+'%"></i>';
      });
      const arcs = visible.map((m,i) => {
        if (m.cause == null) return '';
        const from = visible.indexOf(byId.get(m.cause));
        if (from<0 || from>=i) return '';
        marks.add('arc');
        return `<svg aria-hidden="true" class="kb-arch" data-kb-pair="${m.cause} ${m.id}"
          style="left:${100*from/last}%;width:${100*(i-from)/last}%;height:${Math.min(22,9+2*(i-from))}px"
          viewBox="0 0 100 30" preserveAspectRatio="none">
          <path d="M0 30C2 -6 98 -6 100 30" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"/>
        </svg>`;
      });
      get('.kb-threads').innerHTML = arcs.join('')+ticks.join('');
      get('.kb-key').innerHTML = [['keeper','New keeper'],['scar','Hardship or wear'],['mend','Repair'],['arc','Linked pages']]
        .filter(([mark]) => marks.has(mark))
        .map(([mark,label]) => '<span><i class="kb-'+mark+'" aria-hidden="true"></i>'+label+'</span>').join('');
    }

    function available(button, enabled) {
      button.setAttribute('aria-disabled', String(!enabled));
      button.tabIndex = enabled ? 0 : -1;
    }

    function select(m, announce=true) {
      if (!m) return;
      if (!visible.includes(m)) {
        filter.value = 'all';
        visible = pages;
        drawRail();
      }
      leaf.dataset.kbTurn = announce && current!==m ? (m.id>current.id?'forward':'back') : '';
      current = m;
      if (jump) jump.value = m.id;
      showKeeper();
      showPage();
      const description = year(m)+', '+m.title+', '+keeper(m)+', generation '+fmt(m.generation);
      if (range && visible.length > 1) {
        const index = visible.indexOf(m);
        range.value = index;
        const position = 'Page '+(index+1)+' of '+visible.length;
        range.setAttribute('aria-valuetext',position+', '+description);
        get('.kb-position').innerHTML = '<span>'+position+'</span><span class="kb-atYear">'+year(m)+'</span>';
        for (const key of ['first','older','last','newer']) {
          available(get('[data-kb="'+key+'"]'), ['first','older'].includes(key) ? index>0 : index<visible.length-1);
        }
        for (const arc of el.querySelectorAll('.kb-arch')) {
          arc.classList.toggle('kb-related',arc.dataset.kbPair.split(' ').includes(String(m.id)));
        }
      }
      if (announce) status.textContent = description;
    }

    function showTallies() {
      if (missing < 1) return;
      const totals = {...book.counts};
      for (const m of pages) if (totals[m.type]) totals[m.type]--;
      const details = Object.entries(totals).filter(([,n]) => n>0)
        .map(([type,n]) => esc(types[type]?.[0] || type)+' × '+fmt(n));
      get('.kb-tallies').innerHTML = `<details>
        <summary>${fmt(missing)} ${missing===1?'earlier entry survives':'earlier entries survive'} only as tallies</summary>
        <div>${details.join(' · ')}</div>
      </details>`;
    }

    function applyFilter(key) {
      visible = groups.get(key);
      filter.value = key;
      drawRail();
      // Stay on the same page when possible. Otherwise open the most
      // recent matching page up to this point in the family's history.
      select(visible.findLast(m => m.id <= current.id) || visible[0]);
    }

    // Let a mouse reader find a particular entry before turning to it. Touch
    // and keyboard readers move directly through the same range, one page at a time.
    if (range) {
      el.addEventListener('pointermove', e => {
        if (e.target !== range || e.pointerType !== 'mouse' || e.buttons) return;
        const rect = range.getBoundingClientRect();
        const half = parseFloat(getComputedStyle(range).getPropertyValue('--kb-half-pin')) || 11;
        const ratio = (e.clientX-rect.left-half) / Math.max(1,rect.width-half*2);
        const last = visible.length-1;
        const index = Math.round(Math.max(0,Math.min(1,ratio))*last);
        const m = visible[index];
        if (m === current) { preview.hidden = true; return; }
        if (!preview.hidden && preview.dataset.kbPage === String(m.id)) return;
        preview.dataset.kbPage = m.id;
        preview.style.setProperty('--kb-spot', (half+(rect.width-half*2)*index/last)+'px');
        preview.innerHTML = '<small>'+year(m)+' · '+esc(keeper(m))+'</small>'+esc(m.title);
        preview.hidden = false;
      });
      el.addEventListener('pointerout', e => { if (e.target === range) preview.hidden = true; });
      el.addEventListener('pointerdown', () => { preview.hidden = true; });
    }

    el.addEventListener('input', e => {
      if (e.target === range) select(visible[range.valueAsNumber],false);
    });
    el.addEventListener('change', e => {
      if (e.target === filter) applyFilter(filter.value);
      if (e.target === jump) select(byId.get(Number(jump.value)));
    });
    el.addEventListener('click', e => {
      const button = e.target.closest('button[data-kb]');
      if (!button || button.getAttribute('aria-disabled') === 'true') return;
      switch (button.dataset.kb) {
        case 'back': return api.back();
        case 'heirloom': return api.heirloom();
        case 'person': return api.inspectPerson(current.person);
        case 'archive': return api.archive(current.event);
        case 'locate': return api.locate(current.id);
        case 'first': return select(visible[0]);
        case 'last': return select(visible.at(-1));
        case 'older': return select(visible[visible.indexOf(current)-1]);
        case 'newer': return select(visible[visible.indexOf(current)+1]);
        case 'reset':
          applyFilter('all');
          filter.focus();
          break;
        case 'prevKeeper':
        case 'nextKeeper':
          return select(byId.get(Number(button.dataset.kbPage)));
        case 'reference':
          select(byId.get(Number(button.dataset.kbPage)));
          leaf.focus();
          break;
      }
    });
    el.addEventListener('keydown', e => {
      if (preview) preview.hidden = true;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
          e.target.closest('input,select,summary') || visible.length<2) return;
      const i = visible.indexOf(current);
      const index = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:visible.length-1}[e.key];
      if (index == null) return;
      e.preventDefault();
      const inLeaf = leaf.contains(e.target) || e.target.matches('.kb-name');
      select(visible[index]);
      if (inLeaf) leaf.focus();
    });

    drawRail();
    select(current,false);
    showTallies();
    // Keep arrow-key navigation local to the book from the moment it opens.
    get('.kb-back').focus({preventScroll:true});
  }

  root.FamilyBook = {mount};
})(globalThis);
