(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const icon = window.dldIcon;
  const routes = ["moon", "key", "wing"];
  const letters = [
    {
      title: "First delivery",
      text: "Lift the letter to the light. Fold each half until the words join. Stamp the route on the last line.",
      clue: "Leave this where the sea steps ashore.",
      words: ["SIL|VER", "PI|ER", "MO|ON"],
      reply: "A brass button rolls out, still wet with salt water. Your coat is missing one.",
      actions: ["u.", ".u"], depth: 1
    },
    {
      title: "Two loose folds",
      text: "Each fold moves one column up. The top piece wraps around to the bottom. Look for three whole words.",
      clue: "There’s a garden behind the wall. Find the way in.",
      words: ["HID|DEN", "GA|TE", "K|EY"],
      reply: "Somewhere a lock turns. From the other side comes the tune you used to hum.",
      actions: ["u.", ".u"], depth: 3
    },
    {
      title: "A linked crease",
      text: "The right fold pulls the left column down with it. Set the right half first, then finish the left.",
      clue: "Set my paper bird free where the clouds begin.",
      words: ["CLO|UD", "RO|OF", "WI|NG"],
      reply: "The bird circles your desk. You remember making it at six, from a page of your atlas.",
      actions: ["u.", "du"], depth: 4
    },
    {
      title: "The high tide",
      text: "Four lines this time. The left fold lifts both halves together. The right fold lowers only its own side.",
      clue: "The roses in our street still bloom below the waterline.",
      words: ["DRO|WNED", "RO|SE", "CO|URT", "MO|ON"],
      reply: "A petal sticks to your cuff. That was your street, before the water took it.",
      actions: ["uu", ".d"], depth: 5
    },
    {
      title: "A turned corner",
      text: "The left fold lifts its column and swaps the top two scraps on the right. The right fold lifts its own column.",
      clue: "Count nine windows. I keep a light in the highest one.",
      words: ["NI|NE", "AT|TIC", "WIN|DOW", "WI|NG"],
      reply: "In the lit window, a child wears your coat. One button is missing. The child waves.",
      actions: ["us", ".u"], depth: 6
    },
    {
      title: "The double knot",
      text: "Either fold lifts its own column and swaps the top pair on the other side. Follow the little marks by the rows.",
      clue: "To the one still sorting letters after everybody’s gone.",
      words: ["LA|ST", "SOR|TING", "DE|SK", "K|EY"],
      reply: "In your own six-year-old handwriting, a question. “Dear grown-up me, did we ever get to go home?”",
      actions: ["us", "su"], depth: 8
    }
  ];
  let index = 0, order, words, paths, lit = false, delivered = false;
  let sound = true, preview = false, pressed = null;
  let folds = 0, hints = 0, mistakes = 0, minimum = 0, shifts = 0;
  let best = Infinity;
  let alignedBefore = false, hintAt = null;
  const history = [];
  const lastStarts = [];
  const pad = x => String(x).padStart(2, "0");
  const letter = () => letters[index];
  const play = name => {
    if (!sound || !window.dldPlay) return;
    try { window.dldPlay(name); } catch (_) { sound = false; }
  };
  const keyOf = state => state.map(side => side.join("")).join("/");
  const isReady = () => paths.get(keyOf(order)).distance === 0;
  const route = () => words[words.length - 1].join("").toLowerCase();
  const currentLight = () => lit || preview;
  const symbols = { u: "↑", d: "↓", s: "⇅", ".": "·" };

  // Inverse folds build a shortest route home for every reachable arrangement.
  // This also keeps every deal solvable even when the two folds interact.
  function move(state, side, inverse = false) {
    return state.map((half, j) => {
      const action = letter().actions[side][j];
      const out = half.slice();
      if (action === "s") [out[0], out[1]] = [out[1], out[0]];
      if (action === "u" || action === "d") {
        if ((action === "u") !== inverse) out.push(out.shift());
        else out.unshift(out.pop());
      }
      return out;
    });
  }
  function deal() {
    const row = words.map((_, n) => n);
    const home = [row, row.slice()];
    const pool = [home];
    const table = new Map([[keyOf(home), { distance: 0, side: -1 }]]);
    const depth = letter().depth;
    for (let i = 0; i < pool.length; i++) {
      const state = pool[i], distance = table.get(keyOf(state)).distance;
      for (let side = 0; side < 2; side++) {
        const previous = move(state, side, true);
        const key = keyOf(previous);
        if (!table.has(key)) {
          table.set(key, {distance: distance + 1, side});
          pool.push(previous);
        }
      }
    }
    paths = table;
    let candidates = pool.filter(s => table.get(keyOf(s)).distance === depth);
    if (!candidates.length) candidates = pool.slice(-1);
    if (candidates.length > 1) candidates = candidates.filter(s => keyOf(s) !== lastStarts[index]);
    order = index === 0 && !shifts ? move(home, 0, true) : candidates[Math.floor(Math.random() * candidates.length)];
    lastStarts[index] = keyOf(order);
    minimum += paths.get(keyOf(order)).distance;
  }

  function say(message, heading = "At the desk", mode = "") {
    $("note").textContent = message;
    $("label").textContent = heading;
    $("signal").innerHTML = icon(mode === "done" ? "tick" : mode === "hint" ? "light" : "letter");
    document.querySelector("footer").className = mode;
  }
  function instruction() {
    if (delivered) return;
    if (!currentLight()) {
      say(index ? letter().text : "Tap Hold to light to reveal the invisible ink.", index ? letter().title : "First delivery");
    } else if (isReady()) {
      say("The bottom line reads “" + route().toUpperCase() + "”. Press its postmark to send the letter.", "Address aligned", "ready");
    } else {
      const allJoined = order[0].every((v, j) => v === order[1][j]);
      const message = allJoined ? "The words match. Move the route to the last line." :
        index < 2 ? "Fold the scraps into whole words. A tick marks each line in its proper place." : letter().text;
      say(message, letter().title);
    }
  }
  function drawProgress() {
    $("count").textContent = "Letter " + pad(index + 1) + " / " + pad(letters.length);
    $("queue").innerHTML = letters.map((_, j) =>
      '<i class="' + (j < index || (delivered && j === index) ? "sent" : j === index ? "now" : "") + '">' + icon("letter") + '</i>').join("");
  }
  function animate(element, name) {
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
  }
  function clearHint() {
    ["a", "b", "light"].forEach(id => $(id).classList.remove("tip"));
    document.querySelectorAll(".stamp").forEach(el => el.classList.remove("tip"));
  }
  function updateInk() {
    const on = currentLight();
    const ready = isReady();
    $("undo").hidden = !history.length || delivered || !on;
    $("paper").classList.toggle("lit", on);
    $("paper").classList.toggle("matched", ready && on);
    $("box").classList.toggle("on", on);
    document.body.classList.toggle("illuminated", on);
    $("light").setAttribute("aria-pressed", String(on));
    $("light").querySelector("span").textContent = lit ? "Lower letter" : preview ? "Peeking…" : "Hold to light";
    $("legend").textContent = delivered ? "Postmark accepted" : lit ? "Tap or swipe a half · Dots mark matches" : "Tap to lock the lamp on · Hold to peek";
    $("readout").textContent = delivered ? "Forwarded" : !on ? "Invisible ink" : ready ? "Address aligned" : "Delivery address";
    const rows = order[0].map((v, j) => words[v][0] + words[order[1][j]][1]);
    $("spoken").textContent = on ? "Address from top to bottom. " + rows.join(", ") + (ready ? ". Aligned." : ".") : "Address hidden.";
    if (ready && !alignedBefore && on && !delivered) play("align");
    alignedBefore = ready;
    instruction();
  }
  function renderRows() {
    ["left", "right"].forEach((id, side) => {
      $(id).innerHTML = order[side].map((target, row) => {
        const correct = order[0][row] === row && order[1][row] === row;
        return '<span class="' + (correct ? "complete " : "") + (row === words.length - 1 ? "route" : "") + '">' + words[target][side] + '</span>';
      }).join("");
    });
    document.querySelector(".registrations").innerHTML = words.map((_, i) => {
      let ok = order[0][i] === i && order[1][i] === i;
      const marks = order.map(half => '<i class="' + (half[i] === i ? "fits" : "") + '"></i>').join("");
      return '<div class="' + (ok ? "correct" : "") + '"><span>' + (i === words.length-1 ? "Route" : pad(i+1)) + '</span><b>' + (ok ? "✓" : marks) + '</b></div>';
    }).join("");
  }
  function fold(side) {
    if (delivered) return;
    if (!currentLight()) {
      play("hint");
      say("Lift the letter first so you can see which scraps move.", "Hidden ink", "hint");
      animate($("light"), "nudge");
      return;
    }
    clearHint();
    play(side === 0 ? "left" : "right");
    folds++;
    history.push({ order, side });
    order = move(order, side);
    renderRows();
    letter().actions[side].split("").forEach((action, j) => {
      if (action !== ".") animate($(j ? "right" : "left"), "turn");
    });
    updateInk();
  }
  function undo() {
    if (delivered || !currentLight() || !history.length) return;
    clearHint();
    const last = history.pop();
    order = last.order;
    play(last.side ? "left" : "right");
    renderRows();
    letter().actions[last.side].split("").forEach((action, side) => {
      if (action !== ".") animate($(side ? "right" : "left"), "turn");
    });
    updateInk();
  }
  function lamp(on) {
    if (delivered) return;
    clearHint();
    lit = on;
    preview = false;
    play(on ? "lamp" : "off");
    updateInk();
  }
  function hint() {
    if (delivered) return;
    clearHint();
    play("hint");
    if (!currentLight()) {
      $("light").classList.add("tip");
      say("Tap Hold to light once. The lamp stays on while you work.", "A note from the raven", "hint");
      return;
    }
    if (isReady()) {
      $("stamp-" + route()).classList.add("tip");
      say("Choose the " + route().toUpperCase() + " stamp to send this letter.", "A note from the raven", "hint");
      return;
    }
    const key = keyOf(order);
    if (hintAt !== key) hints++;
    hintAt = key;
    const path = paths.get(key);
    const hintSide = path.side;
    $(hintSide ? "b" : "a").classList.add("tip");
    say("Fold " + (hintSide ? "right" : "left") + " next. " + (path.distance === 1 ? "That’s the last crease." : "You can finish in " + path.distance + " folds, including this one."), "A note from the raven", "hint");
  }
  function stamp(name) {
    if (delivered) return;
    clearHint();
    const handle = $("stamp-" + name);
    animate(handle, "press");
    if (!currentLight() || !isReady() || name !== route()) {
      play("miss");
      animate($("paper"), "shake");
      $("returned").textContent = !currentLight() ? "Unlit" : !isReady() ? "Illegible" : "Wrong route";
      animate($("returned"), "blot");
      mistakes++;
      say(!currentLight() ? "The ink is still invisible. Hold the envelope to the light." :
        !isReady() ? "Finish the address first. Each line needs a tick." :
        "That postmark doesn’t match the last line. Try again.", "Returned to desk", "error");
      return;
    }
    delivered = true;
    $("returned").className = "";
    lit = true;
    preview = false;
    play("stamp");
    $("imprint").innerHTML = '<div class="seal ' + name + '"><small>DELIVERED</small>' + icon(name) + '<small>✦ ' + name.toUpperCase() + ' ✦</small></div>';
    $("paper").classList.add("delivered");
    $("imprint").classList.remove("in");
    animate($("imprint"), "in");
    drawProgress();
    updateInk();
    say(letter().reply, "Delivered · " + pad(index + 1) + " / 06", "done");
    $("next").innerHTML = index === letters.length - 1 ? "Open the letter <span>→</span>" : "Next letter <span>→</span>";
    $("next").hidden = false;
    $("mobileHint").hidden = true;
    setControls(true);
    $("next").focus({preventScroll:true});
    const edge = $("next").getBoundingClientRect().bottom;
    if (edge > window.innerHeight - 8) {
      $("next").scrollIntoView({block:"nearest",behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    }
  }
  function setControls(disabled) {
    document.querySelectorAll(".tools button,.stamp,#hint,#mobileHint").forEach(button => {button.disabled = disabled;});
  }
  function startLetter() {
    lit = delivered = preview = alignedBefore = false;
    pressed = hintAt = null;
    history.length = 0;
    clearHint();
    setControls(false);
    const data = letter();
    words = data.words.map(s => s.split("|"));
    deal();
    $("paper").className = words.length === 4 ? "four" : "";
    $("paper").style.setProperty("--rows", words.length);
    $("serial").textContent = "Dead letter   № " + String(3710 + index);
    $("clue").textContent = "“" + data.clue + "”";
    $("postage").innerHTML = window.postageArt ? window.postageArt(index) : icon(route());
    $("crease").textContent = data.words.length + " lines · " + pad(index+1);
    $("method").textContent = data.title;
    $("methodText").textContent = data.text;
    $("diagram").innerHTML = data.actions.map((pair, j) => '<div><small>' + (j ? "Right" : "Left") + '</small><span>' + symbols[pair[0]] + ' ⁝ ' + symbols[pair[1]] + '</span></div>').join("");
    $("imprint").innerHTML = "";
    $("imprint").className = "";
    $("returned").className = "";
    $("next").hidden = true;
    $("mobileHint").hidden = false;
    drawProgress();
    renderRows();
    updateInk();
    animate($("box"), "arrive");
  }
  function finish() {
    const extra = folds - minimum;
    const perfect = extra === 0 && !mistakes && !hints;
    const rank = perfect ? "Master sorter" : !mistakes && !hints ? "Night expert" : "Night clerk";
    const first = best === Infinity;
    const record = folds < best;
    best = Math.min(best, folds);
    $("award").innerHTML = icon(perfect ? "wing" : "crest") + "<span>" + rank + "</span>";
    $("personalBest").textContent = first ? "Shift 01 · " + minimum + " folds possible" :
      "Shift " + pad(shifts+1) + " · " + (record ? "New best" : "Best this session") + " · " + best + " folds";
    $("results").innerHTML = [[folds, "Folds"], [hints, "Hints"], [mistakes, "Misprints"]].map(pair => '<div><strong>' + pad(pair[0]) + '</strong><span>' + pair[1] + '</span></div>').join("") + '<p>' + (perfect ? "A perfect shift. Every crease in its place." : "Six delivered · " + extra + (extra === 1 ? " extra fold" : " extra folds")) + '</p>';
    $("endText").textContent = "You write “Yes” on the back. A little hand slips into yours. You leave the desk together, humming the rest of the tune.";
    if (!$("ending").open) {
      if ($("ending").showModal) $("ending").showModal();
      else $("ending").setAttribute("open", "");
    }
    play("win");
  }
  function advance() {
    if (!delivered) return;
    if (index === letters.length - 1) {finish(); return;}
    index++;
    play("paper");
    startLetter();
    if (window.scrollY > 0) window.scrollTo({top:0,behavior:"instant"});
  }
  function replay() {
    if ($("ending").close) $("ending").close();
    else $("ending").removeAttribute("open");
    shifts++;
    index = folds = mistakes = hints = minimum = 0;
    play("paper");
    startLetter();
    if (window.scrollY > 0) window.scrollTo({top:0,behavior:"instant"});
  }
  document.querySelector(".motes").innerHTML = Array.from({length: 24}, (_,i) =>
    '<i style="--x:' + ((i*37+7)%104-2) + '%;--y:' + ((i*17+2)%99) + '%;--drift:' + (i%2 ? 3 : -3) + 'em;--wait:-' + (i*1.74%7) + 's"></i>').join("");
  document.querySelectorAll("[data-icon]").forEach(el => {el.innerHTML = icon(el.dataset.icon);});
  routes.forEach((name, j) => {
    const button = document.createElement("button");
    button.className = "stamp " + name;
    button.id = "stamp-" + name;
    button.setAttribute("aria-label", "Stamp " + name);
    button.setAttribute("aria-keyshortcuts", String(j+1));
    button.innerHTML = '<span class="handle"><i>' + icon(name) + '</i></span><span class="plate">' + name + '</span>';
    button.onclick = () => stamp(name);
    $("stamps").appendChild(button);
  });
  $("a").onclick = () => fold(0);
  $("b").onclick = () => fold(1);
  // The crease follows the finger. Vertical movement is left to the page.
  let drag = null;
  const glass = $("glass");
  glass.addEventListener("pointerdown", event => {
    if (delivered || !event.isPrimary || event.button !== 0) return;
    const rect = glass.getBoundingClientRect();
    const side = event.clientX < rect.left + rect.width / 2 ? 0 : 1;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY,
      side, width: rect.width, target: $(side ? "right" : "left") };
    glass.setPointerCapture(event.pointerId);
  });
  glass.addEventListener("pointermove", event => {
    if (!drag || drag.id !== event.pointerId || !currentLight() || delivered) return;
    const dx = Math.abs(event.clientX - drag.x);
    if (dx < 6) return;
    const tilt = Math.min(60, dx / drag.width * 145) * (drag.side ? -1 : 1);
    drag.target.classList.remove("turn");
    drag.target.style.setProperty("--tilt", tilt + "deg");
    drag.target.classList.add("dragging");
  });
  function dropFold(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const {x, y, side, target} = drag;
    drag = null;
    target.classList.remove("dragging");
    target.style.removeProperty("--tilt");
    if (event.type !== "pointerup" || delivered) return;
    const dx = Math.abs(event.clientX - x), dy = Math.abs(event.clientY - y);
    if (dy > 16 && dy > dx) return;
    if (currentLight()) fold(side);
    else lamp(true);
  }
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => glass.addEventListener(type, dropFold));
  $("hint").onclick = $("mobileHint").onclick = hint;
  $("undo").onclick = undo;
  $("next").onclick = advance;
  $("again").onclick = replay;
  $("sound").onclick = () => {
    sound = !sound;
    $("sound").setAttribute("aria-pressed", String(sound));
    $("sound").title = sound ? "Mute sound" : "Enable sound";
    $("sound").setAttribute("aria-label", $("sound").title);
    $("sound").innerHTML = icon(sound ? "sound" : "mute");
    play("hint");
  };
  // A short tap latches the lamp. Holding it permits a quick look through the paper.
  $("light").onpointerdown = e => {
    if (delivered || e.button !== 0 || !e.isPrimary) return;
    pressed = {at: performance.now(), wasOn: lit, id: e.pointerId};
    $("light").setPointerCapture(e.pointerId);
    if (!lit) {
      preview = true;
      play("lamp");
      clearHint();
      updateInk();
    }
  };
  function releaseLight(event) {
    if (!pressed || pressed.id !== event.pointerId) return;
    const hold = pressed;
    pressed = null;
    if (delivered) return;
    if (event.type === "pointercancel" || event.type === "lostpointercapture") {
      preview = false;
      lit = hold.wasOn;
    } else if (hold.wasOn || performance.now() - hold.at > 440) {
      lit = preview = false;
      play("off");
    } else {
      lit = true;
      preview = false;
    }
    updateInk();
  }
  $("light").onpointerup = $("light").onpointercancel = $("light").onlostpointercapture = releaseLight;
  $("light").onclick = e => { if (e.detail === 0) lamp(!lit); };
  $("light").oncontextmenu = e => e.preventDefault();
  document.addEventListener("keydown", event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat || $("ending").open) return;
    const key = event.key.toLowerCase();
    if (key === "escape" && currentLight() && !delivered) {lamp(false);return;}
    if (delivered) {
      if (key === "enter" && event.target !== $("sound")) {event.preventDefault();advance();}
      return;
    }
    const commands = {arrowleft: () => fold(0), arrowright: () => fold(1), h: hint, z: undo, l: () => lamp(!lit),
      "1": () => stamp("moon"), "2": () => stamp("key"), "3": () => stamp("wing")};
    if (Object.prototype.hasOwnProperty.call(commands, key)) {
      event.preventDefault();
      commands[key]();
    }
  });
  startLetter();
})();
