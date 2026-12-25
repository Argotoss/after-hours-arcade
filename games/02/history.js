/* A read-only folio. All indexes and navigation belong to this opening of the book. */
(function (root) {
  "use strict";

  const sections = {events: "Events", milestones: "Milestones", centuries: "Centuries", dynasties: "Dynasties"};
  const kinds = {t: "town", n: "nation", p: "person"};
  const encode = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"};
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => encode[c]);
  const number = value => Number(value).toLocaleString("en-US");
  const count = (n, one, many = one + "s") => number(n) + " " + (n === 1 ? one : many);
  const year = n => "Year " + number(n);
  const century = n => Math.floor((n - 1) / 100);
  const phrase = items => items.length < 2 ? items[0] : items.slice(0, -1).join(", ") + " and " + items.at(-1);
  const normalize = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, "").toLowerCase().trim();
  const byName = (a, b) => a[1].localeCompare(b[1]);
  const token = /\{([tnp])(\d+)\}/g;
  const arrow = '<svg class="hb-arrow" viewBox="0 0 26 12" aria-hidden="true"><path d="M1 6h23m-6-5 6 5-6 5M3 3l4 3-4 3"/></svg>';

  // A small engraved frontispiece, with the old town rising above the river.
  const townscape = `
    <svg class="hb-frontispiece" viewBox="0 0 288 88" aria-hidden="true" focusable="false">
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g stroke="#b37c3f" stroke-width=".85">
          <circle cx="181" cy="33" r="20" fill="#edce86" fill-opacity=".72"/>
          <path d="M181 9V2m6 8 2-6m4 8 3-5m2 9 5-5m-1 10 7-4m-5 10 9-2m-39-15-2-6m-4 9-4-6m-1 10-5-5m1 10-7-4m5 10-9-2"/>
          <path d="M122 22h28m-15-3h12m60 13h37m-30-3h22m-10-3h4m-28 9h30" opacity=".8"/>
        </g>
        <g stroke="#768777" stroke-width="1">
          <path fill="#dbe0c6" d="M17 59 42 46l6 1 11-7 11 4 24-19 18 12 13-7 20 15 13-3 19 9 23-10 21 9 12-4 27 12"/>
          <path d="m60 51 9-6 8 2 17-22-6 14 5-3 9 9-2-8 12 9m-45 3 19-9-9 10m35-13 9 7 4-14 3 10 7 5m71 1 16 6m-108-11 5 5"/>
          <path d="m49 48-5 5m13-9-6 8m10-8-7 9m10-8-4 6m44-14 6 6m14-3-3 6m12-6 6 7"/>
        </g>
        <g stroke="#365b4b" stroke-width="1.15">
          <path fill="#96a679" d="M3 69q18-6 32-6l12-5 11 1 16-6 36 2 42-11 26 7 25 6 27-1 16 6 29 5"/>
          <path fill="#f3e7c2" d="M85 58V46l8-6 9 6v11m3 0V43l9-8 9 8v14m-9-22 8 1 8 8h-8m3 13V38h13v20m-11-20V28h10v10m-9-10 4-17 5 17m-4-17V6"/>
          <path fill="#a9623b" d="M133 6q6 3 12 0l-2 4q-5 3-10 0M84 46l9-7 11 7zm20-3 10-9 9 9zm21-15 7-17 7 17z"/>
          <path fill="#f8ebc7" d="M138 57V37l8-5 9 6v19m-4 0V40l10-7 12 8v16m2 0V44l7-7 9 8v12m2 1V48l6-4 7 4v11"/>
          <path fill="#a66440" d="m137 38 9-7 10 7zm13 3 11-9 13 9zm24 4 8-9 11 9zm18 3 7-5 9 5z"/>
          <path fill="#f4e3b6" d="M69 62V51h6v-3h4v3h4v-3h4v4l60-1V40h4v3h4v-3h4v12l48 2v-3h4v3h5v9"/>
          <path fill="#52765b" d="M140 62v-4a5 5 0 0 1 10 0v4z"/>
          <path d="M129 31v4m4-4v4m-4 7v5m4-5v5m-24 0v2m6-2v2m-25 0v2m6-2v2m49-10v6m8-1v3m10-5v3m4-3v3m13 1v2m5-2v2M72 55l63-1m21 1 51 2M77 57v2m7-3v2m7-2v2m8-2v2m8-2v2m8-2v2m9-2v2m8-2v2m24-1v2m9-2v2m7-2v2m8-2v2m7-2v2"/>
          <path fill="#52775d" d="m39 65-10 1 5-9h-3l5-9-2 1 5-16 4 15-2-1 5 10h-3l5 8zm13-1 5-9h-3l6-11 4 11h-2l5 9zm170-2 7-11-3 1 6-14 5 13h-2l6 13zm19 3 5-7h-3l6-11 4 10h-2l6 9z"/>
          <path stroke="#b5bf87" d="M39 40v23m-3-8 3 3m3-8-3 3m193-8v15m-3-6 3 3"/>
          <path d="M8 70q57-14 112-9 24-4 66 0 55 0 95 8M20 73h56m119-6 66 4m-48 2h59m-127-9h46m-133 4h31"/>
          <path fill="#f7ebc7" d="m85 69 29 1-7 5H91zM99 68V50l-12 16zM102 57l9 10h-9z"/>
          <path d="M99 50v-3m-46 30h62m-37 3h54m12-9h30m-50 3h25m-39 9h26m31-4h39m-20-3h35m-75 9h25m-64-31-3 4m-33-36 5 3 6-5m-28 8 4 2 4-3m163-12 5 3 7-5"/>
        </g>
      </g>
    </svg>`;

  function monogram(family) {
    const sprig = `<path d="M49 90Q6 77 17 30" fill="none" stroke-width="1.3"/>
      <path d="M17 36Q10 26 22 17q2 11-5 19M16 48Q4 45 4 32q11 6 12 16m0 9q0-12 10-17-1 12-10 17m5 11Q9 66 7 52q12 6 14 16m7 9q-7-11 1-21 4 10-1 21m9 8q-13 1-20-11 13 2 20 11m6 2q-10-5-8-17 9 6 8 17"/>
      <circle cx="26" cy="30" r="2"/><circle cx="17" cy="28" r="1.7"/>`;
    return `<svg class="hb-seal" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#b98950">
        <ellipse cx="50" cy="44" rx="25" ry="33"/><ellipse cx="50" cy="44" rx="22.5" ry="30"/>
        <path d="M50 3l3 5-3 5-3-5zM42 8l-5-2m21 2 5-2M39 95l12-7 11 7"/>
      </g>
      <g stroke="#516441" fill="#91a071" stroke-width=".8">${sprig}<g transform="translate(100 0) scale(-1 1)">${sprig}</g></g>
      <text x="50" y="56" text-anchor="middle" fill="#235849" font-family="Georgia,serif" font-size="35">${esc(Array.from(family || "")[0])}</text>
    </svg>`;
  }

  function mount(container, world, options = {}) {
    const sim = root.Sim;
    const book = container.ownerDocument.createElement("div");
    book.className = "hb-book";
    const watch = world.watch;
    const people = Object.values(world.people);
    const person = id => sim.person(world, id);
    const nameOf = (kind, id) => kind === "town" ? world.sites[id]?.name :
      kind === "nation" ? world.nations[id]?.name : person(id)?.name;
    const missing = {person: "an unnamed figure", town: "a lost settlement", nation: "an earlier nation"};
    const typeName = type => sim.typeNames[type] || type;
    const range = index => {
      const first = index * 100 + 1, last = Math.min(world.year, first + 99);
      return first === last ? year(first) : "Years " + number(first) + "–" + number(last);
    };
    const byId = new Map(), effects = new Map(), actors = new Map(), searchIndex = new Map();
    const saved = new Set(world.milestones.map(e => e.id));
    const familyEvents = watch?.records || [];
    // A change of fortune can outlive the fuller household record. In that case
    // use only the people, places and nations explicitly named in the extract.
    const fortunes = (watch?.chronology || []).map(e => {
      const refs = Array.from(e.text.matchAll(token));
      const ids = kind => [...new Set(refs.filter(m => m[1] === kind).map(m => +m[2]))];
      return {...e, type: "life", sites: ids("t"), nations: ids("n"), cause: 0};
    });
    const watched = new Set([...familyEvents, ...fortunes].map(e => e.id));
    for (const e of [...fortunes, ...familyEvents, ...world.milestones, ...world.events]) byId.set(e.id, e);
    // The two numberings run in opposite directions. The household log also
    // tells us where to interleave a private moment with public events that year.
    const positions = new Map();
    let newer = (world.serial ?? Number.MAX_SAFE_INTEGER) + 1;
    for (const e of familyEvents) {
      if (e.id > 0) newer = e.id;
      else positions.set(e.id, newer - .5);
    }
    const position = e => positions.get(e.id) ?? Math.max(0, e.id);
    const newest = (a, b) => b.year - a.year || position(b) - position(a) || a.id - b.id;
    const entries = Array.from(byId.values()).sort(newest);
    const household = entries.filter(e => watched.has(e.id));
    const record = id => byId.get(id) || sim.recordById(world, id);
    function linkActor(id, p) {
      if (!p || !byId.has(id)) return;
      if (!actors.has(id)) actors.set(id, new Set());
      actors.get(id).add(p);
    }
    for (const p of people) for (const id of p.deeds) linkActor(id, p);
    for (const e of entries) {
      if (e.cause) {
        if (!effects.has(e.cause)) effects.set(e.cause, []);
        effects.get(e.cause).push(e);
      }
      const text = e.text.replace(token, (_, k, id) => {
        if (k === "p") linkActor(e.id, person(+id));
        return nameOf(kinds[k], +id) || "";
      });
      const terms = [e.title, text, e.type, typeName(e.type), year(e.year), e.year,
        ...e.sites.map(i => nameOf("town", i)), ...e.nations.map(i => nameOf("nation", i)),
        ...Array.from(actors.get(e.id) || [], p => p.name)];
      if (e.id < 0) terms.push("Family record");
      if (watched.has(e.id)) terms.push(watch.family);
      searchIndex.set(e.id, normalize(terms.join(" ")));
    }

    // Only the rolling event log is additional to the counts in the annals.
    // Saved copies of old entries are already represented in those totals.
    const periods = new Map();
    function period(index) {
      if (!periods.has(index)) periods.set(index, {index, counts: {}, total: 0, entries: []});
      return periods.get(index);
    }
    for (const a of world.annals) {
      Object.assign(period(a.index), {total: a.total, counts: {...a.counts}, headline: a.headline});
    }
    for (const e of world.events) {
      const c = period(century(e.year));
      c.total++;
      c.counts[e.type] = (c.counts[e.type] || 0) + 1;
    }
    for (const e of entries) period(century(e.year)).entries.push(e);
    const centuries = Array.from(periods.values()).sort((a, b) => b.index - a.index);

    // Names repeat, even in a single town. Only a founding id or an explicit
    // parent link can establish kinship across a gap in the register.
    const lines = new Map(), lineFor = new Map();
    for (const p of people) {
      let ancestor = p;
      while (p.line == null && person(ancestor.parent)?.id < ancestor.id) ancestor = person(ancestor.parent);
      const id = p.line ?? ancestor.id;
      if (!lines.has(id)) lines.set(id, {id, members: [], followed: watch?.line === id});
      lines.get(id).members.push(p);
      lineFor.set(p.id, lines.get(id));
    }
    for (const line of lines.values()) {
      line.members.sort((a, b) => a.generation - b.generation);
      const current = line.followed && line.members.find(p => p.id === watch.current);
      line.head = current || line.members.find(p => {
        const t = sim.town(world, p.site);
        return !p.died && t?.pop && (p.id === t.speaker || p.id === t.artisan);
      }) || line.members.find(p => !p.died) || line.members.at(-1);
      line.living = line.members.some(p => !p.died);
    }
    const register = Array.from(lines.values()).sort((a, b) =>
      Number(b.followed) - Number(a.followed) || Number(b.living) - Number(a.living) ||
      a.head.family.localeCompare(b.head.family) || a.id - b.id);

    const places = world.towns.filter(Boolean).map(t => [t.id, nameOf("town", t.id)]).sort(byName);
    const nations = world.nations.map(n => [n.id, n.name]).sort(byName);
    const topics = Object.entries(sim.typeNames).sort(byName);
    const years = centuries.filter(c => c.entries.length).map(c => [c.index, range(c.index)]);
    const orders = [["new", "Newest first"], ["old", "Oldest first"]];
    const pageSize = 12;
    const directory = (mode, fields = {}) => ({
      mode, query: "", town: "", nation: "", type: "", period: "", living: "",
      order: mode === "milestones" ? "old" : "new", page: 0, expanded: false, ...fields
    });
    let view = directory("events"), trail = [];

    function button(action, id, label, cls = "hb-action", extra = "") {
      return `<button type="button" class="${cls}" data-hb="${action}" data-hb-id="${esc(id)}" ${extra}>${label}</button>`;
    }
    function entity(kind, id) {
      const name = nameOf(kind, id);
      if (!name) return esc(missing[kind]);
      return button(kind, id, esc(name), "hb-link", `title="${options.inspect ? "Inspect" : "Read about"} ${esc(name)}"`);
    }
    const prose = e => esc(e.text).replace(token, (_, k, id) => entity(kinds[k], +id));
    const header = (kicker, title, art) => `<header class="hb-mast">
      <div><p class="hb-kicker">${kicker}</p><h2 class="hb-title" tabindex="-1">${esc(title)}</h2></div>${art}
    </header>`;
    function backBar() {
      if (!trail.length) return "";
      const prev = trail.at(-1).view.mode;
      const back = sections[prev] || (prev === "event" ? "Event" : "Family");
      return `<nav class="hb-back" aria-label="Return to earlier pages">
        ${button("back", "", arrow + " " + back, "hb-return")}
        ${trail.length > 1 ? button("index", "", "Back to " + sections[trail[0].view.mode].toLowerCase()) : ""}
      </nav>`;
    }
    function navigation() {
      return `<nav class="hb-tabs" aria-label="Archive sections">${Object.entries(sections).map(([key, label]) =>
        button("section", key, label, "hb-tab", view.mode === key ? 'aria-current="page"' : "")
      ).join("")}</nav>`;
    }
    function select(key, label, choices, first) {
      const items = first ? [["", first], ...choices] : choices;
      return `<select class="hb-select" data-hb-field="${key}" aria-label="${esc(label)}">${items.map(([id, name]) =>
        `<option value="${esc(id)}"${String(view[key]) === String(id) ? " selected" : ""}>${esc(name)}</option>`
      ).join("")}</select>`;
    }
    const activeFilters = () => ["town", "nation", "period"].filter(k => view[k] !== "").length;
    function filters() {
      const family = view.mode === "dynasties";
      const search = family ? "Search people or families" : "Search events, places or people";
      const towns = select("town", "Settlement", places, "All settlements");
      return `<div class="hb-tools">
        <div class="hb-fields">
          <input class="hb-query" type="search" data-hb-field="query" aria-label="${search}" placeholder="${search}" autocomplete="off" spellcheck="false" value="${esc(view.query)}">
          ${family ? towns + select("living", "Family status", [["yes", "Living"], ["no", "Past"]], "All families") :
            select("type", "Event subject", topics, "All subjects") +
            button("filters", "", "Filters" + (activeFilters() ? " · " + activeFilters() : ""), "hb-filter-toggle", `aria-expanded="${view.expanded}"`)}
        </div>
        ${family ? "" : `<div class="hb-extra" ${view.expanded ? "" : "hidden"}>${towns}
          ${select("nation", "Nation", nations, "All nations")}${select("period", "Century", years, "All years")}
        </div>`}
        <div class="hb-hits">
          <span class="hb-status" role="status" aria-live="polite" aria-atomic="true"></span>
          ${button("clear", "", "Clear filters", "hb-clear")}
          ${family ? "" : select("order", "Order events", orders)}
        </div>
      </div><div class="hb-results"></div>`;
    }

    function pagination(total, size) {
      const pages = Math.ceil(total / size);
      if (pages <= 1) return "";
      return `<nav class="hb-paging" aria-label="Pages">
        ${button("page", view.page - 1, arrow + " Previous", "hb-return", view.page === 0 ? "disabled" : "")}
        ${select("page", "Page", Array.from({length: pages}, (_, i) => [i, "Page " + (i + 1) + " of " + pages]))}
        ${button("page", view.page + 1, "Next " + arrow, "hb-next", view.page === pages - 1 ? "disabled" : "")}
      </nav>`;
    }
    function timeline(list, who) {
      return `<ol class="hb-timeline">${list.map((e, i) => {
        const same = list[i - 1]?.year === e.year;
        const subject = e.id < 0 ? "Family record" : esc(typeName(e.type));
        const age = who && e.year >= who.born && e.year <= (who.died || world.year) ? " · Age " + number(e.year - who.born) : "";
        return `<li class="hb-entry">
          <div class="hb-year" aria-hidden="true">${same ? "" : `<span>Year</span>${number(e.year)}`}</div>
          <div class="hb-entry-body">
            ${button("event", e.id, `<span class="hb-entry-name">${esc(e.title)}</span><span class="hb-subject">${subject}${age}</span>${arrow}`,
              "hb-read", `aria-label="Read ${esc(e.title)}, ${year(e.year)}, ${subject}${age}"`)}
            <p class="hb-copy">${prose(e)}</p>
          </div>
        </li>`;
      }).join("")}</ol>`;
    }
    function familyList(list) {
      return `<ul class="hb-register">${list.map(p => {
        const line = lineFor.get(p.id);
        const home = nameOf("town", p.site);
        return `<li>${button("family", p.id, `
          <span class="hb-initial" aria-hidden="true">${esc(p.family[0])}</span>
          <span><span class="hb-person-name">${esc(p.name)}</span>
            <span class="hb-caption">${esc(p.role)} · ${esc(home)} · Gen. ${number(p.generation)}</span>
            ${line.followed ? '<span class="hb-following">Following</span>' : !line.living ? '<span class="hb-past">Past family</span>' : ""}
          </span>${arrow}`, "hb-family-row")}</li>`;
      }).join("")}</ul>`;
    }
    function results() {
      const family = view.mode === "dynasties";
      const words = normalize(view.query).split(/\s+/).filter(Boolean);
      const match = text => words.every(w => text.includes(w));
      const filtered = words.length || activeFilters() || view.type || view.living;
      const hits = [];
      if (family) {
        for (const line of register) {
          if (view.living && line.living !== (view.living === "yes")) continue;
          const matches = p => (view.town === "" || p.site === +view.town || p.origin === +view.town) &&
            (!words.length || match(normalize([p.name, p.role, p.trait, nameOf("town", p.site), nameOf("town", p.origin)].join(" "))));
          const p = matches(line.head) ? line.head : line.members.find(matches);
          if (p) hits.push(p);
        }
      } else {
        for (const e of entries) {
          if (view.mode === "milestones" && !saved.has(e.id)) continue;
          if (view.type && e.type !== view.type) continue;
          if (view.town !== "" && !e.sites.includes(+view.town)) continue;
          if (view.nation !== "" && !e.nations.includes(+view.nation)) continue;
          if (view.period !== "" && century(e.year) !== +view.period) continue;
          if (match(searchIndex.get(e.id))) hits.push(e);
        }
        if (view.order === "old") hits.reverse();
      }
      const start = view.page * pageSize;
      const slice = hits.slice(start, start + pageSize);
      const label = family ? count(hits.length, "family", "families") :
        count(hits.length, view.mode === "milestones" ? "milestone" : world.annals.length ? "surviving account" : "event");
      book.querySelector(".hb-status").textContent = (hits.length > pageSize ?
        number(start + 1) + "–" + number(start + slice.length) + " of " : "") + label;
      book.querySelector(".hb-clear").hidden = !filtered;
      const more = book.querySelector(".hb-filter-toggle");
      if (more) more.textContent = "Filters" + (activeFilters() ? " · " + activeFilters() : "");
      const empty = family ? "No family matches this search" : "No matching accounts";
      const clue = family ? "Try a family name or a different settlement." :
        world.annals.length ? "Older events may survive only in the century totals." :
        "Try a wider search or return after more years have passed.";
      book.querySelector(".hb-results").innerHTML = hits.length ?
        (family ? familyList(slice) : timeline(slice)) + pagination(hits.length, pageSize) :
        `<div class="hb-empty"><h3>${empty}</h3><p>${clue}</p>
          ${!family && view.town !== "" ? button("local-families", view.town, "Find local families " + arrow) : ""}
          ${family ? "" : button("section", "centuries", "Browse centuries " + arrow)}
        </div>`;
    }

    function chapterList() {
      const earlier = world.ancient ? `<p class="hb-note">The earliest centuries share a single tally of ${count(world.ancient, "event")}. Some individual accounts still survive.</p>` : "";
      return `<ol class="hb-chapters">${centuries.map(c => {
        const list = c.entries;
        const main = list.find(e => e.id === world.cube?.id) || list.find(e => e.type === "era") ||
          list.find(e => e.type === "founding") || list.find(e => saved.has(e.id)) ||
          list.find(e => e.type === "life") || list[0];
        const privateCount = list.filter(e => e.id < 0).length;
        const tally = Object.entries(c.counts).sort((a, b) => b[1] - a[1]);
        const totals = tally.length ? `<details class="hb-tally" ${view.period === String(c.index) ? "open" : ""}><summary>${count(c.total, "public event")} by subject</summary><dl>
          ${tally.map(([type, n]) => `<div><dt>${esc(typeName(type))}</dt><dd>${number(n)}</dd></div>`).join("")}</dl></details>` : "";
        return `<li class="hb-chapter" data-hb-century="${esc(c.index)}">
          <div><h3 tabindex="-1">${range(c.index)}</h3>${totals}
            ${privateCount ? `<p class="hb-caption">${count(privateCount, "separate family record")}</p>` : ""}</div>
          <div>${main ? `${eventLink(main)}<p class="hb-copy">${prose(main)}</p>
            ${button("period", c.index, "Read " + count(list.length, "surviving account") + " " + arrow)}` :
            `<h4 class="hb-headline">${esc(c.headline)}</h4><p class="hb-note">Only a heading and the tallies remain for these years.</p>`}
          </div></li>`;
      }).join("")}</ol>${earlier || (!centuries.length ? '<p class="hb-note">The first entry will open the first century.</p>' : "")}`;
    }
    function directoryPage() {
      const age = sim.ERAS[world.era];
      const preface = view.mode === "milestones" && age ?
        `<p class="hb-preface"><strong>${esc(age[0])}</strong> ${esc(age[2])}</p>` : "";
      return header("World archive · " + year(world.year), "Annals of " + (world.seed || "the world"), townscape) +
        navigation() + preface + (view.mode === "centuries" ? chapterList() : filters());
    }
    function eventLink(e) {
      return button("event", e.id, `<span><span class="hb-caption">${year(e.year)} · ${e.id < 0 ? "Family record" : esc(typeName(e.type))}</span>
        <span class="hb-headline">${esc(e.title)}</span></span>${arrow}`, "hb-event-link");
    }
    function lostCause(e) {
      const index = century(parseInt(e.origin, 10));
      const link = periods.has(index) ? button("century", index, "See " + range(index) + " " + arrow) : "";
      return `<p class="hb-note">${e.origin ? esc(e.origin) + "<br>Only the date and title survive." : "The earlier account has been lost."}</p>` + link;
    }
    function causes(e) {
      const prior = [], seen = new Set([e.id]);
      let cursor = e;
      while (cursor.cause && !seen.has(cursor.cause)) {
        const previous = record(cursor.cause);
        if (!previous) break;
        prior.push(previous);
        seen.add(previous.id);
        cursor = previous;
      }
      const lost = cursor.cause && !seen.has(cursor.cause) ? lostCause(cursor) : "";
      if (!prior.length) return lost || '<p class="hb-note">No earlier event is cited in this account.</p>';
      return eventLink(prior[0]) + `<p class="hb-copy">${prose(prior[0])}</p>` +
        (prior.length > 1 ? `<details class="hb-more"><summary>${count(prior.length - 1, "earlier cause")}</summary>
          ${prior.slice(1).map(eventLink).join("")}${lost}</details>` : lost);
    }
    function aftermath(e) {
      const later = (effects.get(e.id) || []).slice().reverse();
      if (!later.length) return '<p class="hb-note">No later account names this event as a cause.</p>';
      if (later.length === 1) return eventLink(later[0]) + `<p class="hb-copy">${prose(later[0])}</p>`;
      return later.slice(0, 3).map(eventLink).join("") + (later.length > 3 ?
        `<details class="hb-more"><summary>${count(later.length - 3, "more consequence")}</summary>${later.slice(3).map(eventLink).join("")}</details>` : "");
    }
    function connections(e) {
      // Private entries have no causal links. Their neighbours give context
      // without claiming that a succession, flight or war caused another one.
      if (e.id < 0 && !e.cause && !effects.has(e.id)) {
        const i = household.findIndex(entry => entry.id === e.id);
        const before = household[i + 1], after = household[i - 1];
        const side = (title, entry) => entry ? `<section><h3>${title}</h3>${eventLink(entry)}</section>` : "";
        return before || after ? `<div class="hb-pair hb-causes">
          ${side("Earlier in the family history", before)}${side("Later in the family history", after)}</div>` : "";
      }
      return `<div class="hb-pair hb-causes">
        <section><h3>What led here</h3>${causes(e)}</section>
        <section><h3>What followed</h3>${aftermath(e)}</section>
      </div>`;
    }
    function missingPage(isPerson) {
      const lead = isPerson ? "A gap in the family register" : "A page lost to time";
      let related = "";
      if (isPerson) {
        const kin = view.id > 0 ? people.filter(p => p.parent === view.id || p.child === view.id) : [];
        if (kin.length) related = "<h3>Known relatives</h3>" + familyList(kin);
      } else {
        const later = effects.get(view.id) || [];
        const trace = later.find(e => e.origin);
        if (later.length) related = (trace ? lostCause(trace) : "") + "<h3>What followed</h3>" + later.map(eventLink).join("");
      }
      const text = isPerson ? "This person’s individual record no longer survives." : "The archive no longer holds the full account.";
      return header("World archive", lead, townscape) + `<p class="hb-lead">${text}</p>` + related +
        button("section", isPerson ? "dynasties" : "centuries", (isPerson ? "Browse dynasties" : "Browse centuries") + " " + arrow);
    }
    function eventPage() {
      const e = record(view.id);
      if (!e) return missingPage(false);
      const cast = Array.from(actors.get(e.id) || []);
      const title = year(e.year) + " · " + (e.id < 0 ? "Family record" : esc(typeName(e.type))) + (saved.has(e.id) ? " · Milestone" : "");
      const index = (label, kind, ids) => ids.length ?
        `<p><span class="hb-caption">${label}</span> ${ids.map(id => entity(kind, id)).join(", ")}</p>` : "";
      const peopleHere = cast.map(p => {
        const age = e.year - p.born;
        const when = age < 0 || p.died && e.year > p.died ? "" : " · Age " + number(age);
        return `<li><div>${entity("person", p.id)}<span class="hb-caption">Generation ${number(p.generation)}${when}</span></div>
          ${button("family", p.id, "Trace family " + arrow, "hb-action", `aria-label="Trace the family of ${esc(p.name)}"`)}</li>`;
      }).join("");
      const tracked = watched.has(e.id) && lines.get(watch.line)?.head;
      const privatePage=options.register && watch?.legacy?.memories.find(m=>m.event===e.id);
      return header(title, e.title, townscape) + `
        <p class="hb-lead">${prose(e)}</p>
        ${privatePage ? button("register", privatePage.id, "House " + esc(watch.family) + " · Read the family account " + arrow, "hb-action") : ""}
        ${connections(e)}
        ${peopleHere ? `<section class="hb-cast"><h3>People in the record</h3><ul>${peopleHere}</ul></section>` : ""}
        ${e.sites.length || e.nations.length || tracked ? `<div class="hb-references">
          ${index("Settlements", "town", e.sites)}${index("Nations", "nation", e.nations)}
          ${tracked ? button("family", tracked.id, "In the " + esc(watch.family) + " family history " + arrow) : ""}
        </div>` : ""}`;
    }

    function lifeStory(p) {
      const first = esc(p.first), home = entity("town", p.site);
      const birth = p.born < 1 ? count(1 - p.born, "year") + " before the first annal" : "in " + year(p.born);
      const born = p.origin != null && p.origin !== p.site ? entity("town", p.origin) : home;
      const parent = person(p.parent);
      const kin = parent ? ", the child of " + button("member", parent.id, esc(parent.name), "hb-link") : "";
      const moved = p.origin != null && p.origin !== p.site ? " Later, " + first + " made a home in " + home + "." : "";
      const age = (p.died || world.year) - p.born;
      const years = p.died ? "Died in " + year(p.died) + " at age " + number(age) : "Age " + number(age);
      return `<p class="hb-profile">${esc(p.trait)} ${esc(p.role.toLowerCase())} · ${years}</p>
        <p class="hb-copy">${first} was born in ${born} ${birth}${kin}.${moved}</p>`;
    }
    function lineage(p, line) {
      const members = line.members, selected = members.indexOf(p);
      const jump = members.length > 8 ? select("id", "Go to a generation", members.map(m =>
        [m.id, number(m.generation) + " · " + m.name])) : "";
      let last = -1;
      const rows = members.map((m, i) => {
        if (jump && i && i < members.length - 1 && Math.abs(i - selected) > 2 && m !== line.head) return "";
        const gap = m.generation - (members[last]?.generation || 0) - 1;
        const earlier = gap ? `<li class="hb-gap">${count(gap, "generation")} ${i - last > 1 ? "between" : "unrecorded"}</li>` : "";
        last = i;
        const current = line.followed && m.id === watch.current;
        const kin = m.id === p.parent ? "Parent" : m.id === p.child ? "Child" : m.generation === 1 ? "Founder" : m.role;
        const detail = `<span class="hb-generation" aria-label="Generation ${number(m.generation)}">${number(m.generation)}</span>
          <span><span class="hb-person-name">${esc(m.name)}</span>
          <span class="hb-caption">${esc(kin)} · ${m.died ? "Died in " + year(m.died) : "Age " + number(world.year - m.born)}</span>
          ${current ? '<span class="hb-following">' + (m.died ? "Last head" : "Current head") + "</span>" : ""}</span>`;
        return earlier + `<li class="${current ? "hb-current" : ""}">${m === p ?
          `<span class="hb-member" aria-current="true">${detail}</span>` : button("member", m.id, detail, "hb-member")}</li>`;
      }).join("");
      const tail = members.at(-1);
      const lost = tail.child && !person(tail.child) ? '<li class="hb-gap">The next name is lost.</li>' : "";
      return `<section class="hb-line"><h3>Family line</h3>${jump}<ol>${rows}${lost}</ol></section>`;
    }
    function personalEntries(p) {
      let list = entries.filter(e => actors.get(e.id)?.has(p)).reverse();
      const lost = p.deeds.filter(id => !byId.has(id)).length;
      let note = lost ? count(lost, "deed") + (lost === 1 ? " survives" : " survive") + " in the tallies alone." : "";
      if (!list.length) {
        list = entries.filter(e => e.year >= p.born && e.year <= (p.died || world.year) && e.sites.includes(p.site)).reverse();
        if (list.length) note += " These pages tell of " + esc(nameOf("town", p.site)) + " during " + esc(p.first) + "’s lifetime.";
        else note += " No surviving account names " + esc(p.first) + " in these years.";
      }
      return {list, note};
    }
    function familyHistory(line) {
      const head = line.head;
      const home = entity("town", head.site);
      const nation = watch.gov != null ? entity("nation", watch.gov) : "";
      let story = "";
      if (watch.standing === "In exile") story = "The family lives in exile in " + home + ".";
      else if (watch.standing === "Ruling house") story = esc(head.name) + " speaks for " + nation + " from " + home + ".";
      else if (nation) story = "The household lives in " + home + " under the banner of " + nation + ".";
      if (watch.changes) story += " Since " + year(watch.since) + ", the family has seen " +
        count(watch.changes, "change of rule", "changes of rule") + ".";
      if (view.story === "fortunes") {
        if (watch.governments?.length > 1) {
          const names = watch.governments.map(id => entity("nation", id));
          story = "Since " + year(watch.since) + ", the family has lived under the banners of " + phrase(names) + ".";
        }
        const times = [];
        if (watch.crowns) times.push(count(watch.crowns, "year") + " in power");
        if (watch.wars) times.push(count(watch.wars, "year") + " with the nation at war");
        if (watch.hunger) times.push(count(watch.hunger, "year") + " of hunger");
        if (times.length) story += " The household remembers " + phrase(times) + ".";
        if (watch.flights) story += " The family sought refuge " + (watch.flights === 1 ? "once" : count(watch.flights, "time")) + ".";
        const list = fortunes.slice().sort(newest);
        return {list, note: story, tools: ""};
      }
      if (watch.earlier) story += " The register groups " + count(watch.earlier, "earlier entry", "earlier entries") + " into a single tally.";
      if (!familyEvents.length) story += " The family’s next recorded event will appear here.";
      const list = familyEvents.filter(e => !view.type || e.type === view.type).sort(newest);
      if (view.order === "old") list.reverse();
      const subjects = topics.filter(([type]) => familyEvents.some(e => e.type === type));
      const tools = familyEvents.length > 6 ? `<div class="hb-family-filters">
        ${select("type", "Family event subject", subjects, "All subjects")}${select("order", "Order family events", orders)}
      </div>` : "";
      return {list, note: story, tools};
    }
    function familyPage() {
      const p = person(view.id);
      if (!p) return missingPage(true);
      const line = lineFor.get(p.id);
      const tracked = line.followed;
      const showFamily = tracked && view.story !== "life";
      const follow = tracked ? `<span class="hb-following">Following since ${year(watch.since)}</span>` :
        options.follow && line.living ? button("follow", p.id, "Follow family", "hb-follow") : "";
      const inspect = options.inspect ? button("person", p.id, "Inspect " + esc(p.first) + " " + arrow) : "";
      const keep = tracked && options.register && watch.legacy;
      const page = keep && keep.memories.find(m => m.person === p.id);
      const register = keep ? button("register", page?.id || 0, "Family register " + arrow, "hb-action") : "";
      const skip = tracked && line.members.length > 3 ? button("jump-story", "", "Read family history " + arrow, "hb-action hb-jump") : "";
      const mode = tracked ? `<div class="hb-lens" role="group" aria-label="Family stories">
        ${button("story", "family", "Family history", "hb-story", `aria-pressed="${view.story === "family"}"`)}
        ${fortunes.length ? button("story", "fortunes", "Fortunes", "hb-story", `aria-pressed="${view.story === "fortunes"}"`) : ""}
        ${button("story", "life", esc(p.first) + "’s life", "hb-story", `aria-pressed="${view.story === "life"}"`)}
      </div>` : `<h3>${esc(p.first)}’s life</h3>`;
      const {list, note, tools = ""} = showFamily ? familyHistory(line) : personalEntries(p);
      const start = view.page * 6;
      return header("The " + esc(p.family) + " family · Generation " + number(p.generation), p.name, monogram(p.family)) +
        lifeStory(p) + `<div class="hb-person-actions">${follow}${register}${inspect}${skip}</div>
        <div class="hb-pair hb-family-page">
          ${lineage(p, line)}
          <section class="hb-stories">${mode}
            ${note ? `<p class="hb-note">${note}</p>` : ""}${tools}
            ${list.length ? timeline(list.slice(start, start + 6), showFamily ? null : p) + pagination(list.length, 6) :
              button("town-history", p.site, "History of " + esc(nameOf("town", p.site)) + " " + arrow)}
          </section>
        </div>`;
    }

    // Keep only small navigation snapshots. Rebuilding the folio restores the
    // search, open disclosures, scroll position and control that opened a page.
    const controls = () => Array.from(book.querySelectorAll("[data-hb], [data-hb-field]"));
    const disclosures = () => Array.from(book.querySelectorAll("details"));
    function draw(previous, focus) {
      const content = view.mode === "event" ? eventPage() : view.mode === "family" ? familyPage() : directoryPage();
      book.innerHTML = `<div class="hb-page">${backBar()}${content}</div>`;
      if (book.querySelector(".hb-results")) results();
      if (previous?.open) disclosures().forEach((el, i) => { el.open = previous.open[i]; });
      const target = (previous && controls()[previous.focus]) || (focus && book.querySelector(focus)) || book.querySelector(".hb-title");
      target?.focus({preventScroll: true});
      container.scrollTop = previous?.top || 0;
      if (focus && target) {
        const offset = target.getBoundingClientRect().top - container.getBoundingClientRect().top;
        if (offset > container.clientHeight - target.offsetHeight - 20 || focus.startsWith(".hb-stories")) {
          container.scrollTop += offset - 18;
        }
      }
    }
    function enter(next, source, focus) {
      trail.push({view, top: container.scrollTop, focus: controls().indexOf(source), open: disclosures().map(el => el.open)});
      view = next;
      draw(null, focus);
    }
    function goBack(all) {
      const page = all ? trail[0] : trail.at(-1);
      if (!page) return;
      trail.length = all ? 0 : trail.length - 1;
      view = page.view;
      draw(page);
    }
    function changePage(page) {
      view.page = page;
      draw(null, view.mode === "family" ? ".hb-stories .hb-read" : ".hb-results button");
    }
    function openFamily(id, source, life = false) {
      enter({mode: "family", id, story: life ? "life" : "family", type: "", order: "new", page: 0}, source);
    }
    function openRecords(field, id, source) {
      enter(directory("events", {[field]: String(id), expanded: true}), source);
    }
    book.addEventListener("click", event => {
      const source = event.target.closest("button[data-hb]");
      if (!source || !book.contains(source) || source.disabled) return;
      const {hb: action, hbId: value} = source.dataset;
      const id = Number(value);
      switch (action) {
        case "section":
          trail = [];
          view = directory(value);
          draw(null, ".hb-tab[aria-current]");
          break;
        case "filters":
          view.expanded = !view.expanded;
          source.setAttribute("aria-expanded", String(view.expanded));
          book.querySelector(".hb-extra").hidden = !view.expanded;
          break;
        case "clear":
          view = directory(view.mode, {order: view.order, expanded: view.expanded});
          draw(null, ".hb-query");
          break;
        case "back": goBack(false); break;
        case "index": goBack(true); break;
        case "page": changePage(id); break;
        case "period": openRecords("period", id, source); break;
        case "century": enter(directory("centuries", {period: value}), source, `[data-hb-century="${id}"] h3`); break;
        case "local-families": enter(directory("dynasties", {town: value}), source); break;
        case "town-history": openRecords("town", id, source); break;
        case "event": enter({mode: "event", id}, source); break;
        case "family": openFamily(id, source); break;
        case "member": openFamily(id, source, id !== watch?.current); break;
        case "follow": options.follow?.(id); break;
        case "register": options.register?.(id); break;
        case "jump-story":
          view.story = "family";
          view.page = 0;
          draw(null, ".hb-stories .hb-story[aria-pressed=true]");
          break;
        case "story":
          view.story = value;
          view.page = 0;
          draw({top: container.scrollTop}, ".hb-story[aria-pressed=true]");
          break;
        case "person": case "town": case "nation":
          if (options.inspect) options.inspect(action, id);
          else if (action === "person") openFamily(id, source);
          else openRecords(action, id, source);
          break;
      }
    });
    book.addEventListener("input", event => {
      if (event.target.dataset.hbField !== "query") return;
      view.query = event.target.value;
      view.page = 0;
      results();
    });
    book.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.isComposing || event.target.dataset.hbField !== "query") return;
      event.preventDefault();
      book.querySelector(".hb-results button")?.focus();
    });
    book.addEventListener("change", event => {
      const field = event.target.dataset.hbField, value = event.target.value;
      if (!field || field === "query") return;
      if (field === "page") return changePage(+value);
      if (field === "id") return openFamily(+value, event.target, +value !== watch?.current);
      view[field] = value;
      view.page = 0;
      if (view.mode === "family") draw({top: container.scrollTop}, `.hb-family-filters [data-hb-field="${field}"]`);
      else results();
    });

    const town = options.town == null ? "" : String(options.town);
    const nation = options.nation == null ? "" : String(options.nation);
    view = options.person != null ? directory("dynasties", {town}) :
      directory("events", {town, nation, expanded: town !== "" || nation !== ""});
    container.replaceChildren(book);
    container.scrollTop = 0;
    if (options.person != null) openFamily(+options.person);
    else if (options.event != null) enter({mode: "event", id: +options.event});
    else draw();
  }

  root.HistoryBook = {mount};
})(window);
