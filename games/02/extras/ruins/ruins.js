(() => {
  "use strict";
  const {icon, crest, portrait, mark, fragment} = window.RuinsArt;
  const {sheet, landmark, sunset} = window.Delta;
  const byId = id => document.getElementById(id);
  const work = byId("work"), nav = byId("chapters"), dialog = byId("dialog");
  const modal = byId("modal-body"), live = byId("announce");
  const storageKey = "godsim.ilyr.excavation.v1";

  const eras = [
    {title:"First court", tool:"Reed punch", trace:"hollow circles", note:"The hollow end of a river reed leaves a ring of raised clay."},
    {title:"Twin banks", tool:"Flint point", trace:"deep V cuts", note:"A chipped stone tip makes a pair of cuts that meet at the base."},
    {title:"Last bells", tool:"Bronze comb", trace:"sets of three slashes", note:"Three teeth on a single bronze handle rake parallel lines."}
  ];
  const sites = [
    {
      id:"sava", name:"Sava", place:"Sun Court", x:22, y:24, depth:"1.8 m", era:0,
      find:"Foundation tile", field:"A floor of yellow bricks lies under the sand. One rings hollow under the brush.",
      quote:"I set the first stone of the court. Oren hung our bell where even the far bank could hear it.",
      evidence:"A flood line stains the tile. Two later floors were laid neatly over it.",
      clue:"Set the court’s first stone. Oren hung the bell."
    },
    {
      id:"naro", name:"Naro", place:"Clay Kilns", x:76, y:21, depth:"1.1 m", era:1,
      find:"A naming bowl", field:"Two small bowls lie nested in a cold kiln. The inner one holds a scatter of blue scales.",
      quote:"Sister, I made a bowl for each of our children. A fish for my little one. For yours, a crescent moon.",
      evidence:"A tiny fish and a crescent flank a single maker’s mark. The two bowls were fired together.",
      clue:"Gave the fish to his child and the moon to his sister’s."
    },
    {
      id:"tali", name:"Tali", place:"Twin Wells", x:33, y:50, depth:"1.3 m", era:1,
      find:"Well cap", field:"The ropes have worn two grooves through a stone lip. A clay stopper is wedged between them.",
      quote:"My brother Naro came three floods after me. For his first drink I carried water across the river in my hands.",
      evidence:"Arrowheads lie under a repaired lip. Years of rope wear cross the repair.",
      clue:"Carried water for her brother Naro, born three floods later."
    },
    {
      id:"oren", name:"Oren", place:"Bell Tower", x:69, y:48, depth:"2.2 m", era:0,
      find:"Casting mould", field:"A swallow’s nest fills the empty belfry. Far below it, ash has preserved the shape of the first bell.",
      quote:"When I married the first keeper, I cast one bell from two cups. We swore our children would hear it every dawn.",
      evidence:"The bell’s rim was cast with a heron in flight. Its first code called the river watch.",
      clue:"Married the first keeper and cast a bell from two cups."
    },
    {
      id:"kiri", name:"Kiri", place:"Reed Quay", x:21, y:77, depth:"0.5 m", era:2,
      find:"Ferry tally", field:"Among the mooring stones, a fish-shaped weight keeps a thin stack of clay tallies from drifting away.",
      quote:"They knew me by the fish on my coat. My cousin Vesh and I ferried the bell down to the common landing.",
      evidence:"The tally records a new bell code. One stroke for each of twelve wards, one voice apiece in council.",
      clue:"Wore the fish and carried the bell with cousin Vesh."
    },
    {
      id:"vesh", name:"Vesh", place:"Salt Gate", x:69, y:78, depth:"0.4 m", era:2,
      find:"Goldsmith’s press", field:"A salt crust hides a workbench at the gate. Flakes of gold shine around a crescent seal.",
      quote:"Mother drew a moon on my door so I would always find my way back. I put the same moon on the last sheet of gold.",
      evidence:"Twelve ward seals fit the press together. Their edges trace the old heron crown, hammer mark for hammer mark.",
      clue:"Wore the crescent moon that marked the door at home."
    }
  ].map((site,n)=>({...site,n}));
  const roles = [
    {title:"First keeper", id:"sava", hint:"Who laid the first stone? The first keeper’s spouse also left a seal."},
    {title:"Keeper’s spouse", id:"oren", hint:"The person who cast the bell describes a marriage to the first keeper."},
    {title:"Elder child", id:"tali", hint:"The older sibling carried water across the river for a newborn brother."},
    {title:"Younger child", id:"naro", hint:"The younger sibling is the brother named on the well cap."},
    {title:"Elder’s child", id:"vesh", hint:"The elder sibling is the sister. Which emblem did the potter put on her child’s bowl?"},
    {title:"Younger’s child", id:"kiri", hint:"The potter marked his own child’s bowl with a fish. Who wore that sign?"}
  ];
  const theories = [
    {name:"A flight upriver", text:"A great flood drove the family out of Ilyr.", reply:"The court was rebuilt above the flood line. Look for an explanation in the last generation."},
    {name:"A council of wards", text:"The family gave its authority to the twelve wards.", reply:""},
    {name:"A foreign conquest", text:"An invading army took the city and its crown.", reply:"The well stayed in use long after the arrows were buried. The last two seals describe what followed."}
  ];
  const stages = [["map","Dig sites"],["tree","Family tree"],["fate","Fate"]];
  const roman = ["I","II","III"];
  const numbered = n => String(n+1).padStart(2,"0");
  const entry = id => sites.find(s=>s.id===id);
  const initial = () => ({
    page:"map", site:0, dug:[], known:[], slots:Array(6).fill(null), role:0,
    verified:false, exhibits:[], theory:null, done:false
  });
  const here = () => sites[state.site];
  const known = id => state.known.includes(id);
  const isCorrect = (id,i) => roles[i].id===id;
  const count = () => state.known.length;
  const placed = () => state.slots.filter(Boolean).length;
  const nextSite = () => {
    for(let i=1;i<=sites.length;i++) {
      const s = sites[(state.site+i)%sites.length];
      if(!known(s.id)) return s.n;
    }
    return state.site;
  };
  const button = (act, label, cls="", attrs="") =>
    `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
  const small = (act, label, name, attrs="") =>
    button(act, icon(name)+label, "link", attrs);
  const mainButton = (act, label, name="arrow", attrs="") =>
    button(act, `<span>${label}</span>${icon(name)}`, "primary", attrs);

  let saves = true;
  function restore() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if(!data) return initial();
      const validSet = (list,pool) => Array.isArray(list) && list.length===new Set(list).size && list.every(v=>pool.includes(v));
      const ids = sites.map(s=>s.id);
      if(!validSet(data.dug, ids) || !validSet(data.known,data.dug) ||
        !Array.isArray(data.slots) || data.slots.length!==6 ||
        !validSet(data.slots.filter(v=>v!==null),data.known) ||
        !Number.isInteger(data.site) || !sites[data.site] ||
        !Number.isInteger(data.role) || !roles[data.role] ||
        !validSet(data.exhibits,ids) || data.exhibits.length>2 ||
        ![null,0,1,2].includes(data.theory) ||
        !["map","tree","fate","ending"].includes(data.page)) return initial();
      const verified = !!data.verified && data.slots.every(isCorrect);
      const done = verified && !!data.done && data.theory===1 && ["kiri","vesh"].every(id=>data.exhibits.includes(id));
      return {...initial(), site:data.site, role:data.role, slots:data.slots, known:data.known,
        dug:data.dug, exhibits:data.exhibits, theory:data.theory, verified, done,
        page:data.page==="ending"&&!done || data.page==="fate"&&!verified ? "map" : data.page};
    } catch { saves = false; return initial(); }
  }
  let state = restore();
  let checked = false, hint = false, error = "", previous = [];
  let brush = null;
  let mapDrawing = "";
  let lastFocus = null;
  function save() {
    try { localStorage.setItem(storageKey,JSON.stringify(state)); }
    catch { saves = false; }
  }
  function say(message) {
    live.textContent = "";
    if(message) live.textContent = message;
  }
  function focusOn(selector, position = "nearest") {
    const target = typeof selector === "string" ? document.querySelector(selector) : selector;
    if(!target) return;
    target.focus({preventScroll:true});
    const box = target.getBoundingClientRect();
    if(position==="start" || box.top<0 || box.bottom>window.innerHeight) {
      target.scrollIntoView({block:position, behavior:"instant"});
    }
  }
  const compact = () => window.matchMedia("(max-width: 800px)").matches;
  function showPanel() {
    const panel = byId("record");
    if(!panel) return;
    focusOn("#record h2");
    if(compact()) panel.scrollIntoView({block:"start",behavior:"instant"});
  }
  function clearReply() {
    error = "";
    hint = false;
  }
  function header() {
    const current = state.page==="ending" ? "fate" : state.page;
    nav.innerHTML = stages.map(([key,title])=>{
      const score = key==="map" ? count() : key==="tree" ? placed() : null;
      const complete = key==="map" ? count()===6 : key==="tree" ? state.verified : state.done;
      const status = complete ? icon("check") : score!==null ? score+"/6" : !state.verified ? icon("lock") : "";
      const summary = complete ? "complete" : score!==null ? score+" of 6" : state.verified ? "available" : "confirm the family tree to unlock";
      return button("page",`${icon(key)}<span>${title}</span>${status ? `<b>${status}</b>` : ""}`,
        "chapter"+(complete?" complete":""),`data-key="${key}" aria-label="${title}, ${summary}" ${key===current?'aria-current="page"':""}`);
    }).join("");
  }
  function message() {
    return error ? `<p class="feedback" role="alert">${icon("info")}<span>${error}</span></p>` : "";
  }
  function render() {
    brush = null;
    header();
    const page = state.page;
    work.className = "workspace " + page;
    if(page==="map") {
      if(!mapDrawing) mapDrawing = sheet();
      if(!byId("delta")) work.innerHTML = `
        <section id="delta" aria-label="Excavation map of the Ilyr Delta">
          ${mapDrawing}
          <div class="map-title"><i></i><div>The Ilyr Delta</div><i></i></div>
          <div id="markers" role="group" aria-label="Six excavation sites"></div>
        </section><aside id="record" class="paper" aria-labelledby="record-heading"></aside>`;
      byId("markers").innerHTML = sites.map(s=>{
        const found = known(s.id), current = here()===s;
        return button("site", `${landmark(s.n)}<span class="place-tag"><b>${found ? icon("check") : numbered(s.n)}</b><span>${s.place}</span></span>`,
          "site"+(found?" found":""),
          `data-n="${s.n}" aria-pressed="${current}" aria-label="Site ${s.n+1}, ${s.place}, ${found ? s.name+" identified" : state.dug.includes(s.id) ? "ready to date" : "unexcavated"}" style="left:${s.x}%;top:${s.y}%"`);
      }).join("");
      byId("record").innerHTML = fieldRecord();
    } else if(page==="tree") {
      work.innerHTML = treeBoard()+treeNotes();
    } else if(page==="fate") {
      work.innerHTML = evidenceBoard()+theoryNotes();
    } else {
      work.innerHTML = epilogue();
    }
    save();
  }

  function tray() {
    return `<section class="tray" aria-label="Recovered seals">
      <div class="row"><h3>Portrait seals</h3><span>${count()} of 6</span></div>
      <div class="tray-list">${sites.map(s=>button("site",
        `<span class="medal">${known(s.id) ? portrait(s.id) : numbered(s.n)}</span><span>${known(s.id) ? s.name : ""}</span>`,
        "token", `data-n="${s.n}" aria-label="${s.place}, ${known(s.id)?s.name:"unidentified seal"}" aria-pressed="${s===here()}"`)).join("")}</div>
    </section>`;
  }

  function fieldRecord() {
    const s = here(), covered = !state.dug.includes(s.id), found = known(s.id);
    const era = eras[s.era];
    let interior = "";
    if(found) {
      interior = `
        <div class="identified">
          ${portrait(s.id)}
          <div><span class="eyebrow">${roman[s.era]} · ${era.title}</span><h3>${s.name}</h3>
          <span class="trace">${mark(s.era)}${era.tool}</span></div>
        </div>
        <blockquote>“${s.quote}”</blockquote>
        <section class="find-note"><h3>${s.find}</h3><p>${s.evidence}</p></section>
        <div class="row record-links">${small("inspect","Examine find","eye",`data-id="${s.id}"`)}${count()===6 ? small("help","Field guide","book") : small("page","Family tree","tree",'data-key="tree"')}</div>
        ${count()===6 ? mainButton("page",state.verified?"View the family tree":"Rebuild the family tree","tree",'data-key="tree"') :
          mainButton("next","Next site · "+sites[nextSite()].place)}`;
    } else if(covered) {
      interior = `
        <p class="lead">${count()===0 && !state.dug.length && s.n===0 ? "The royal list of Ilyr ends in a blank. Six buried seals may explain what became of the House of the Heron." : s.field}</p>
        ${button("brush", fragment(s,true)+`<span class="brush-hint">${icon("brush")} Tap or sweep</span>`, "bench buried", 'aria-label="Brush the sand off the buried fragment"')}
        ${mainButton("brush","Brush away sand","brush")}
        <p class="aside-tip">${count()===0 && !state.dug.length ? "Start here or choose another ruin on the map." : "Sweep the sand with a finger or use the brush button."}</p>`;
    } else {
      interior = `
        <div class="bench">${fragment(s,false)}</div>
        <div class="row question"><h3>Which tool cut the lower rim?</h3>${small("hint", "Hint","hint",`aria-expanded="${hint}"`)}</div>
        <p class="body-small">Match the marks to date this ${s.find.toLowerCase().replace(/^a /,"")}.</p>
        <span class="visually-hidden">The rim shows ${era.trace}.</span>
        <div class="tools">${eras.map((e,i)=>button("tool",`${mark(i)}<strong>${e.tool}</strong><span>Era ${roman[i]}</span>`,"tool",`data-n="${i}" aria-label="${e.tool}, era ${roman[i]}, ${e.trace}"`)).join("")}</div>
        <div id="reply">${message()}${hint ? `<p class="hint">Look just below the portrait. The pattern repeats in ${era.trace}.</p>` : ""}</div>`;
    }
    return `<div class="record-top">
      <div class="row"><span class="eyebrow">Site ${numbered(s.n)} <span class="muted">/ 06</span></span>
      <span class="depth">${found ? icon("check")+" Identified" : "Depth · "+s.depth}</span></div>
      <h2 tabindex="-1" id="record-heading">${s.place}</h2></div>
      ${interior}${tray()}
      <div class="mobile-back">${small("mapTop","Return to map","back")}</div>`;
  }

  function selectSite(n) {
    if(!sites[n]) return;
    state.page = "map";
    state.site = n;
    clearReply();
    render();
    showPanel();
    say(here().place + (known(here().id) ? ". Portrait of "+here().name : ". Selected."));
  }
  function uncover() {
    const s = here();
    if(state.dug.includes(s.id)) return;
    state.dug.push(s.id);
    clearReply();
    render();
    showPanel();
    say("Uncovered a "+s.find.toLowerCase().replace(/^a /,"")+". The rim shows "+eras[s.era].trace+". Choose its tool.");
  }
  function dateFind(i) {
    const s = here();
    if(known(s.id) || !state.dug.includes(s.id)) return;
    if(s.era!==i) {
      error = eras[i].note+" Compare the other cuts on the rim.";
      render();
      focusOn(`[data-act="tool"][data-n="${i}"]`);
      return;
    }
    state.known.push(s.id);
    clearReply();
    render();
    showPanel();
    say(s.name + " identified. " + count() + " of six seals recovered.");
  }

  function treeBoard() {
    const gen = ["The founders","Their children","The grandchildren"];
    return `<section class="folio" aria-labelledby="tree-title">
      <div class="section-title"><span class="eyebrow">Genealogy · Ilyr</span>
      <h2 tabindex="-1" id="tree-title">House of the Heron</h2>
      <p>${state.verified ? "Three generations reunited. Select a seal to read its inscription." : "Select a position, then choose a portrait from the field notes."}</p></div>
      <div class="lineage${state.verified?" solved":""}">
      ${gen.map((title,i)=>`<div class="generation">
        <div class="era-label"><span>${roman[i]} · ${title}</span></div>
        <div class="pair">${[2*i,2*i+1].map(n=>{
          const role = roles[n], id=state.slots[n], s=entry(id), result=checked || state.verified;
          const verdict = !result?"":isCorrect(id,n)?"right":"wrong";
          return button("role", `<span class="roundel">${s ? portrait(id): icon("plus")}${verdict ? `<i>${icon(verdict==="right"?"check":"close")}</i>`:""}</span>
            <span class="role-title">${role.title}</span><strong>${s?s.name:"Unplaced"}</strong>`,
            "role "+verdict+(id?" filled":""),
            `data-n="${n}" aria-pressed="${!state.verified && state.role===n}" aria-label="${role.title}, ${s?s.name:"unplaced"}${verdict ? ", "+(verdict==="right"?"correct":"review this position") : ""}"`);
        }).join("")}</div></div>`).join("")}</div>
      <div class="folio-bottom">${state.verified ? icon("check")+" Lineage confirmed" : count()===6 ? "Six seals recovered · "+placed()+" placed" : small("next","Find the remaining seals","map")}</div>
    </section>`;
  }
  function treeNotes() {
    if(state.verified) return `<aside class="paper resolution" id="record" aria-labelledby="record-heading">
      <div class="big-seal">${crest}</div>
      <span class="eyebrow">Lineage confirmed</span><h2 tabindex="-1" id="record-heading">Two cousins</h2>
      <p>The last names on the royal list belonged to Vesh and Kiri. Matching comb marks tie their seals to the same era, on opposite banks of the river.</p>
      <p>One cousin worked in gold. The other kept a ferry. What became of the family’s power?</p>
      ${mainButton("page", state.done ? "Read the ending" : "Examine the evidence","arrow",'data-key="fate"')}
      ${small("page","Return to the dig","map",'data-key="map"')}</aside>`;
    const r = state.role, role = roles[r];
    return `<aside class="paper tree-notes" id="record" aria-labelledby="record-heading">
      <div class="row"><span class="eyebrow">Position ${numbered(r)} / 06</span>${small("hint","Hint","hint",`aria-expanded="${hint}"`)}</div>
      <h2 tabindex="-1" id="record-heading">${role.title}</h2>
      ${message()}${hint ? `<p class="hint">${role.hint}</p>` : ""}
      ${count() ? '<p class="body-small">Choose a seal to place it. The eye opens its full inscription.</p>' : '<p class="lead">Excavate a site and identify its tool marks to bring a portrait into your notes.</p>'}
      <div class="choices">${sites.filter(s=>known(s.id)).map(s=>{
        const pos = state.slots.indexOf(s.id);
        return `<div class="choice${pos===r?" assigned":""}">${button("place",`
          ${portrait(s.id)}<span><span class="name-line"><b>${s.name}</b> <small>${pos===-1?"Era "+roman[s.era]:roles[pos].title}</small></span><span class="clue">${s.clue}</span></span>`,
          "pick",`data-id="${s.id}" aria-pressed="${pos===r}"`)}
          ${button("inspect",icon("eye"),"peek",`data-id="${s.id}" aria-label="Read ${s.name}’s seal"`)}</div>`;
      }).join("")}</div>
      <div class="row editing">
        ${small("undo","Undo","undo",previous.length?"":"disabled")}
        ${small("remove","Clear position","close",state.slots[r]?"":"disabled")}
      </div>
      ${count()<6?mainButton("next","Continue digging · "+count()+"/6","map"):mainButton("check","Check family tree · "+placed()+"/6","check")}
      <div class="mobile-back">${small("boardTop","View the tree","back")}</div>
    </aside>`;
  }
  function setRole(n) {
    if(state.verified) { inspect(state.slots[n]); return; }
    state.role=n;
    clearReply();
    render();
    showPanel();
    say("Choose a seal for "+roles[n].title+".");
  }
  function assign(id) {
    if(state.verified || (id && !known(id))) return;
    const r = state.role, slots = state.slots;
    if(id===slots[r]) return;
    previous.push({slots:slots.slice(),role:r});
    if(previous.length>40) previous.shift();
    const existing = id ? slots.indexOf(id) : -1;
    if(existing!==-1) slots[existing]=slots[r];
    slots[r]=id;
    const free = slots.findIndex((v,i)=>!v && i>r);
    if(id && placed()<6) state.role= free===-1 ? slots.indexOf(null) : free;
    checked=false;
    clearReply();
    render();
    if(placed()===6) focusOn('[data-act="check"]');
    else showPanel();
    say((id ? entry(id).name+" placed as " : "Cleared ")+roles[r].title+". "+(placed()===6?"All six portraits placed. Check the family tree.":"Selected "+roles[state.role].title+"."));
  }
  function checkTree() {
    clearReply();
    if(placed()<6) {
      state.role = state.slots.indexOf(null);
      error = "Choose a portrait for each position. "+(6-placed())+" still open.";
    } else {
      checked=true;
      const first=state.slots.findIndex((id,i)=>!isCorrect(id,i));
      if(first===-1) {
        state.verified=true;
        previous=[];
        say("Lineage confirmed. The final evidence is ready.");
      } else {
        state.role=first;
        const correct = state.slots.filter(isCorrect).length;
        error=correct+" of six positions match. Review the "+roles[first].title.toLowerCase()+". Choosing an occupied seal swaps the two positions.";
      }
    }
    render();
    showPanel();
  }

  function evidenceBoard() {
    return `<section class="folio evidence" aria-labelledby="case-title">
      <div class="section-title"><span class="eyebrow">The final inquiry</span>
      <h2 id="case-title" tabindex="-1">Where did the power go?</h2>
      <p>Select the two finds that explain the fate of the crown and the bell.</p></div>
      <div class="exhibits">${sites.map(s=>{
        const active=state.exhibits.includes(s.id);
        return button("exhibit",
          `<span class="exhibit-head">${portrait(s.id)}<span><small>${s.name} · Era ${roman[s.era]}</small><b>${s.find}</b></span><i>${icon(active?"check":"plus")}</i></span>
          <span class="fact">${s.evidence}</span>`, "exhibit", `data-id="${s.id}" aria-pressed="${active}" ${state.done?"disabled":""}`);
      }).join("")}</div>
      <div class="folio-bottom">${state.exhibits.length} of 2 finds selected</div>
    </section>`;
  }
  function theoryNotes() {
    return `<aside class="paper theory" id="record" aria-labelledby="record-heading">
      <div class="row"><span class="eyebrow">Field report</span>${state.done?"":small("hint","Hint","hint",`aria-expanded="${hint}"`)}</div>
      <h2 id="record-heading" tabindex="-1">The last entry</h2>
      <p class="lead">Why did the keepers stop adding names to the royal list?</p>
      ${hint ? '<p class="hint">Read the bronze comb seals together. Who took possession of the crown’s gold? Who could speak when the bell rang?</p>' : ""}
      <div class="theories">${theories.map((t,i)=>button("theory",`<i></i><span><b>${t.name}</b><span>${t.text}</span></span>`,"theory-choice",`data-n="${i}" aria-pressed="${state.theory===i}" ${state.done?"disabled":""}`)).join("")}</div>
      ${message()}
      <div class="evidence-tally">${state.exhibits.length ? state.exhibits.map(id=>entry(id).find).join(" · ") : "Choose two finds from the evidence."}</div>
      ${mainButton("report",state.done?"Read the ending":"Complete the report","arrow")}
      <div class="mobile-back">${small("boardTop","View the evidence","back")}</div>
    </aside>`;
  }
  function submitReport() {
    if(state.exhibits.length!==2) error="Select two finds to support your account.";
    else if(state.theory===null) error="Choose an explanation for the blank royal list.";
    else if(state.theory!==1) error=theories[state.theory].reply;
    else if(!state.exhibits.includes("vesh")) error="Your account needs a find that traces the metal of the crown.";
    else if(!state.exhibits.includes("kiri")) error="Find the new bell code. It tells us who had a voice.";
    else {
      state.done=true;
      go("ending");
      return;
    }
    render();
    focusOn('[data-act="report"]');
  }
  function epilogue() {
    return `<article class="paper epilogue">
      ${sunset()}
      <div class="story">
        <div class="eyebrow">Excavation complete · House of the Heron</div>
        <h2 id="ending-title" tabindex="-1">The twelve voices</h2>
        <p>On the last morning of the dynasty, Vesh laid the crown on a salt block and hammered it flat. By noon it had become twelve thin seals, one for each ward of Ilyr.</p>
        <p>At dusk, Kiri brought the old bell across the water. A child ran up to the landing and asked how many times it would ring for the new keeper.</p>
        <p class="last-line">“Twelve,” said Kiri, and put the rope in the child’s hands.</p>
        <div class="ending-seals">${roles.map(role=>button("inspect",portrait(role.id)+`<span>${entry(role.id).name}</span>`,"",`data-id="${role.id}" aria-label="Read ${entry(role.id).name}’s seal"`)).join("")}</div>
        <div class="ending-actions">${small("review","View evidence","book")}${small("page","Family tree","tree",'data-key="tree"')}${small("reset","Dig again","reset")}</div>
      </div></article>`;
  }

  function openDialog(content) {
    if(!dialog.open) lastFocus=document.activeElement;
    modal.innerHTML=content;
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector(".dismiss").focus({preventScroll:true});
  }
  function dismiss() {
    if(dialog.open) dialog.close();
  }
  function inspect(id) {
    const s=entry(id);
    if(!s || !known(id)) return;
    openDialog(`<div class="eyebrow">Site ${numbered(s.n)} · ${s.place}</div><h2 id="modal-heading">${s.name}</h2>
      <div class="bench">${fragment(s,false)}</div>
      <div class="row object-label"><b>${s.find}</b><span>${eras[s.era].tool} · ${roman[s.era]}</span></div>
      <blockquote>“${s.quote}”</blockquote><p>${s.evidence}</p>
      ${mainButton("dismiss","Return to notes","back")}`);
  }
  function guide() {
    openDialog(`<div class="eyebrow">Expedition to Ilyr</div><h2 id="modal-heading">Field guide</h2>
      <p>Six royal faces survive in the ruins of the delta. Recover their names, restore three generations and explain the end of their rule.</p>
      <h3>1 · Date the fragments</h3><p>Choose any ruin. Tap or sweep the sand away. Compare the repeating cuts below the portrait to the tool samples.</p>
      <div class="tool-guide">${eras.map((e,i)=>`<div>${mark(i)}<span><b>${roman[i]} · ${e.tool}</b><small>${e.note}</small></span></div>`).join("")}</div>
      <h3>2 · Restore the family tree</h3><p>Each tool belongs to one generation. Select a position, then a portrait. Choosing a seal that is already placed moves it or swaps two people. The eye opens the original find.</p>
      <h3>3 · Account for the missing crown</h3><p>Choose two supporting finds and a conclusion. You can revise any answer without penalty.</p>
      <h3>Keyboard</h3><p>Tab moves between controls. Enter or Space selects. On the map, 1–6 selects a site. M opens the map, T the tree, V the verdict and ? this guide. Escape closes a window.</p>
      <p class="save-note">${saves?"This browser keeps your progress locally when storage is available. Restart clears this dig.":"Local saving is unavailable in this browser. Progress lasts until you close or reload the page."}</p>
      ${mainButton("dismiss","Back to the expedition","back")}`);
  }
  function confirmReset() {
    openDialog(`<div class="eyebrow">New expedition</div><h2 id="modal-heading">Start the dig again?</h2>
      <p>This clears your finds, family tree and report. The same six sites will be ready to excavate again.</p>
      <div class="confirm">${button("dismiss","Keep playing","secondary")}${mainButton("restart","Restart","reset")}</div>`);
  }

  function go(page) {
    if(page==="fate" && !state.verified) {
      const ready=count()===6;
      openDialog(`<div class="eyebrow">Final inquiry</div><h2 id="modal-heading">Follow the family first</h2>
        <p>${ready?"Place all six portraits and check the family tree to open the final evidence.":"Identify the six seals and confirm the family tree to learn what happened to the dynasty."}</p>
        ${ready?mainButton("page","Open family tree","tree",'data-key="tree"'):mainButton("next","Return to the dig","map")}`);
      return;
    }
    if(page==="fate" && state.done) page="ending";
    if(page==="review") page="fate";
    state.page=page;
    clearReply();
    render();
    window.scrollTo(0,0);
    focusOn(page==="map" ? ".site[aria-pressed=true]" : page==="tree" ? "#tree-title" : page==="fate" ? "#case-title" : "#ending-title");
  }

  document.addEventListener("click", event=>{
    const b=event.target.closest("[data-act]");
    if(!b || b.disabled) return;
    const {act,key,id}=b.dataset, n=Number(b.dataset.n);
    if(dialog.open && ["next","page","restart"].includes(act)) {
      lastFocus=null;
      dismiss();
    }
    switch(act) {
      case "page": go(key); break;
      case "help": guide(); break;
      case "reset": confirmReset(); break;
      case "dismiss": dismiss(); break;
      case "restart":
        state=initial(); previous=[]; checked=false;
        go("map"); say("Expedition restarted."); break;
      case "site": selectSite(n); break;
      case "next": selectSite(nextSite()); break;
      case "brush": uncover(); break;
      case "tool": dateFind(n); break;
      case "hint":
        hint=!hint; error=""; render();
        focusOn('[data-act="hint"]');
        if(hint) say(document.querySelector(".hint")?.textContent);
        break;
      case "inspect": inspect(id); break;
      case "role": setRole(n); break;
      case "place": assign(id); break;
      case "remove": assign(null); break;
      case "undo": {
        const last=previous.pop();
        if(!last || state.verified) break;
        state.slots=last.slots; state.role=last.role; checked=false;
        clearReply(); render(); showPanel(); say("Last placement undone."); break;
      }
      case "check": checkTree(); break;
      case "exhibit": {
        if(state.done) break;
        const list=state.exhibits;
        if(list.includes(id)) list.splice(list.indexOf(id),1);
        else { if(list.length===2) list.shift(); list.push(id); }
        error=""; render(); focusOn(`[data-act="exhibit"][data-id="${id}"]`);
        say(list.length+" of two finds selected. "+list.map(v=>entry(v).find).join(" and ")); break;
      }
      case "theory":
        if(state.done) break;
        state.theory=n; error=""; render();
        focusOn(`[data-act="theory"][data-n="${n}"]`); break;
      case "report": submitReport(); break;
      case "review": go("review"); break;
      case "mapTop": case "boardTop":
        window.scrollTo(0,0);
        focusOn(state.page==="map"?".site[aria-pressed=true]":state.page==="tree"?"#tree-title":"#case-title"); break;
    }
  });
  dialog.addEventListener("close",()=>{
    if(lastFocus?.isConnected) lastFocus.focus({preventScroll:true});
    lastFocus=null;
  });
  dialog.addEventListener("click",e=>{
    if(e.target!==dialog) return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dismiss();
  });
  document.addEventListener("keydown",event=>{
    if(event.altKey || event.metaKey || event.ctrlKey || event.repeat || dialog.open) return;
    const k=event.key.toLowerCase();
    if(k==="?") guide();
    else if(k==="m") go("map");
    else if(k==="t") go("tree");
    else if(k==="v") go("fate");
    else if(state.page==="map" && /^[1-6]$/.test(k)) selectSite(Number(k)-1);
    else return;
    event.preventDefault();
  });

  // Direct manipulation is optional. The same button handles taps and keyboard activation.
  function sweep(e) {
    if(!brush || e.pointerId!==brush.pointer) return;
    const rect=brush.node.querySelector(".fragment").getBoundingClientRect();
    const index=Math.max(0,Math.min(4,Math.floor((e.clientY-rect.top)/rect.height*5)));
    if(brush.last!==undefined && index!==brush.last) brush.moved=true;
    for(let i=Math.min(index,brush.last??index);i<=Math.max(index,brush.last??index);i++) {
      brush.node.querySelector(`[data-bank="${i}"]`)?.classList.add("swept");
    }
    brush.last=index;
  }
  work.addEventListener("pointerdown",e=>{
    const node=e.target.closest(".buried");
    if(!node || e.button!==0 || !e.isPrimary) return;
    brush={node, pointer:e.pointerId};
    node.classList.add("sweeping");
    node.setPointerCapture(e.pointerId);
    sweep(e);
  });
  work.addEventListener("pointermove",sweep);
  work.addEventListener("pointercancel",()=>{
    brush?.node.classList.remove("sweeping");
    brush=null;
  });
  work.addEventListener("pointerup",e=>{
    if(!brush || e.pointerId!==brush.pointer) return;
    const {node,moved}=brush;
    brush=null;
    node.classList.remove("sweeping");
    // Some touch browsers suppress a click at the end of a drag.
    if(moved) uncover();
  });

  byId("crest").innerHTML=crest;
  document.querySelectorAll("[data-icon]").forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
  render();
})();
