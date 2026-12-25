'use strict';
// The parent owns taps, keyboard controls, persistence and all stage changes.
window.connectTheatreTouch = function ({state, act, notice}) {
  const work = document.getElementById('work'), slots = document.getElementById('slots');
  const dialog = document.getElementById('dialog');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const actions = {
    latch: /^catch[01]$/, doors: /^doors$/, drive: /^choose[01]$/, lens: /^choose[01]$/,
    sync: /^cam[012]$/, trial: /^seal$/, wind: /^wind$/, show: /^wind$/
  };
  const grips = '.after-hours #work :is([data-act^="catch"],[data-act="doors"],[data-act^="cam"],[data-act="seal"],[data-act="wind"])';
  const style = document.createElement('style');
  style.textContent = `
    ${grips},${grips}>.hot,.after-hours #slots button[data-act^="choose"] {
      touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none
    }
    .after-hours #work.theatre-pull,.after-hours #slots.theatre-pull {cursor:grabbing}
    #work .theatre-grip>.hot {stroke-opacity:0}
    #slots .theatre-grip svg {opacity:.22}
    #work .hot.theatre-socket {stroke:#ffdf91;stroke-width:3;stroke-opacity:1;stroke-dasharray:6 5}
    #work .hot.theatre-seated {stroke:#a7ffdf;stroke-width:4;stroke-dasharray:none;fill:#91efd32e;filter:drop-shadow(0 0 5px #84ffd9)}
    .theatre-part {position:fixed;pointer-events:none;z-index:15;overflow:visible;transform-origin:center;filter:drop-shadow(3px 6px 4px #150b05a6)}
    @media (pointer:coarse) and (max-width:560px) {
      .after-hours #work :is([data-act^="catch"],[data-act^="cam"]) circle.hot {r:56px}
      .after-hours #work [data-act="wind"] rect.hot {y:446px;height:108px}
    }`;
  document.head.append(style);

  const find = id => work.querySelector('[data-act="' + id + '"]');
  const middle = box => ({x:box.left + box.width / 2, y:box.top + box.height / 2});
  let drag = null, suppress = null;
  const live = d => !document.hidden && !dialog.open && state()?.step === d.step &&
    d.svg === work.firstElementChild && d.root.contains(d.source) && d.hot.isConnected;
  const changes = new MutationObserver(records => {
    if (drag && (!live(drag) || records.some(record => record.target === dialog))) clear();
  });

  // The door painting crosses the seam. Project two clipped views of the same
  // painting about its hinges, with the actual inspection scene underneath.
  function unfold(d) {
    d.panelWidth = 222 * d.svg.getScreenCTM().a;
    const layers = document.createElementNS(d.svg.namespaceURI, 'g');
    const inside = window.theatreMovement?.({...state(), step:'inspect'}, (id, label, art) => art) || '';
    layers.setAttribute('pointer-events', 'none');
    layers.setAttribute('aria-hidden', 'true');
    layers.innerHTML = `<defs>
      <g id="tt-panels"></g>
      <clipPath id="tt-left"><rect width="400" height="608"/></clipPath>
      <clipPath id="tt-right"><rect x="400" width="400" height="608"/></clipPath>
      <clipPath id="tt-inside"><rect x="178" y="130" width="444" height="318"/></clipPath>
    </defs>
    <g clip-path="url(#tt-inside)"><rect width="800" height="608" fill="#121b1c"/>${inside}
      <rect width="800" height="608" fill="#170d06" opacity=".29"/></g>
    <use href="#tt-panels" clip-path="url(#tt-left)"/>
    <use href="#tt-panels" clip-path="url(#tt-right)"/>`;
    const panels = layers.querySelector('#tt-panels');
    const [left, right] = layers.querySelectorAll(':scope > use');
    panels.append(...Array.from(d.source.children).filter(el => el !== d.hot && el.localName !== 'title'));
    d.source.insertBefore(layers, d.hot);
    d.fold = amount => {
      left.setAttribute('transform', `translate(${178 * amount} 0) scale(${1 - amount} 1)`);
      right.setAttribute('transform', `translate(${622 * amount} 0) scale(${1 - amount} 1)`);
    };
    d.restore = () => layers.replaceWith(...panels.children);
  }

  function lift(d) {
    const box = d.mini.getBoundingClientRect();
    const socket = d.hot.getBoundingClientRect();
    d.home = middle(box);
    d.offset = d.touch ? Math.min(23, socket.height * .32) : 0;
    // The gear spans the whole socket. The lens sits inside its brass bezel.
    d.scale = socket.width * (d.step === 'drive' ? 1.03 : .86) / Math.max(1, Math.min(box.width, box.height));
    d.part = d.mini.cloneNode(true);
    d.part.classList.add('theatre-part');
    d.part.setAttribute('aria-hidden', 'true');
    d.part.style.cssText = `left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px`;
    document.body.append(d.part);
    d.hot.classList.add('theatre-socket');
  }

  function carry(d, e) {
    // Test the pointer against the SVG socket, independently of the floating
    // miniature, pointer capture and the letterboxing of the work surface.
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(d.hot.getScreenCTM().inverse());
    d.hit = d.hot.isPointInFill(point);
    d.hot.classList.toggle('theatre-seated', d.hit);
    const at = d.hit ? middle(d.hot.getBoundingClientRect()) : {x:e.clientX, y:e.clientY - d.offset};
    d.part.style.transform = `translate(${at.x - d.home.x}px,${at.y - d.home.y}px) scale(${d.hit ? d.scale : 1.12})`;
  }

  // Keep the bezels and their north marks still. Only the pointers and axle
  // caps turn. A brass drive reverses the adjacent cam, steel follows it.
  function rotors(d) {
    const parts = [];
    function add(el, ratio = 1) {
      const base = el.getAttribute('transform');
      parts.push(deg => {
        if (deg) el.setAttribute('transform', `${base || ''} rotate(${ratio * deg})`);
        else if (base === null) el.removeAttribute('transform');
        else el.setAttribute('transform', base);
      });
    }
    if (d.step === 'sync') {
      const cam = (group, ratio) => {
        const dial = group?.querySelector('[data-cam-rotor]');
        if (dial) {
          dial.getAnimations?.().forEach(a=>a.cancel());
          add(dial, ratio);
        }
      };
      cam(d.source, 1);
      cam(find('cam' + (+d.id[3] + 1)), state().drive ? 1 : -1);
    } else {
      const handle = d.source.querySelector('g[filter="url(#tc-cast)"]');
      if (handle) add(handle);
    }
    d.rotate = deg => parts.forEach(turn => turn(deg));
    d.restore = () => d.rotate(0);
  }

  function angle(d, e) {
    const x = e.clientX - d.center.x, y = e.clientY - d.center.y;
    return Math.hypot(x, y) < d.radius * .26 ? null : Math.atan2(y, x) * 180 / Math.PI;
  }

  function wind() {
    act('wind');
    // The hand has already moved the key. Skip the tap-only winding animation.
    find('wind')?.querySelector('.tc-turn')?.getAnimations?.().forEach(a => {
      if (a.animationName === 'tc-click') a.finish();
    });
  }

  function turn(d, e, dx, dy) {
    const a = angle(d, e);
    if (a !== null && d.last !== null) d.arc += (a - d.last + 540) % 360 - 180;
    d.last = a;
    // A fingertip directly on the axle has no starting angle. Accept a short
    // straight stroke there, and use the real arc once it becomes measurable.
    if (Math.abs(d.arc) >= 36) d.hub = false;
    const stroke = (Math.abs(dx) > Math.abs(dy) ? dx : dy) * 90 / d.radius;
    const sweep = d.hub ? Math.max(-89, Math.min(89, stroke)) : d.arc;
    d.degrees = d.step === 'sync' ? sweep : Math.abs(sweep) - d.wound * 90;

    // Ratchet through successive quarter turns on one continuous stroke.
    // Hold the final click until release, when the stage changes to the show.
    while (d.step === 'wind' && d.degrees >= 90 && state().turns < 2) {
      const before = state().turns;
      wind();
      const next = state();
      if (next?.step !== 'wind' || next.turns !== before + 1) return clear();
      d.svg = work.firstElementChild;
      d.source = find('wind');
      d.hot = d.source?.querySelector('.hot');
      if (!d.hot) return clear();
      d.source.classList.add('theatre-grip');
      rotors(d);
      d.wound++;
      d.degrees -= 90;
    }
    d.rotate(Math.max(d.step === 'sync' ? -90 : 0, Math.min(90, d.degrees)));
  }

  function start(e) {
    const v = state();
    if (!v || drag || !e.isPrimary || e.button !== 0 || dialog.open || document.hidden) return;
    const source = e.target.closest('[data-act]'), id = source?.dataset.act;
    if (!actions[v.step]?.test(id)) return;
    const fit = v.step === 'drive' ? 'fitDrive' : v.step === 'lens' ? 'fitLens' : null;
    const mini = fit && source.querySelector('svg');
    const hot = (fit ? find(fit) : source)?.querySelector('.hot');
    if (!hot || (fit && !mini)) return;
    const box = hot.getBoundingClientRect(), svg = work.firstElementChild;
    const center = id === 'wind' ? new DOMPoint(400, 500).matrixTransform(svg.getScreenCTM()) : middle(box);
    const d = drag = {
      source, id, step:v.step, svg, fit, mini, hot, root:e.currentTarget,
      pointer:e.pointerId, touch:e.pointerType === 'touch', x:e.clientX, y:e.clientY,
      center, radius:Math.max(12, Math.min(box.width, box.height) / 2), arc:0, wound:0
    };
    d.last = angle(d, e);
    d.hub = d.last === null;
    changes.observe(work, {childList:true});
    changes.observe(slots, {childList:true});
    changes.observe(dialog, {attributes:true, attributeFilter:['open']});
  }

  function move(e) {
    const d = drag;
    if (!d || d.returning || e.pointerId !== d.pointer) return;
    if (!live(d)) return clear();
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.hypot(dx, dy) < (d.touch ? 7 : 5)) return;
      d.active = true;
      // Capture on a stable container only after a drag, so normal taps still
      // reach their original button and a winding redraw can't lose capture.
      if (e.type === 'pointermove') {
        // Window listeners still handle the stroke if capture is unavailable.
        try { d.root.setPointerCapture(d.pointer); } catch {}
      }
      d.root.classList.add('theatre-pull');
      d.source.classList.add('theatre-grip');
      if (d.fit) lift(d);
      else if (d.id === 'doors') unfold(d);
      else if (d.id === 'seal') {
        d.bar = d.source.querySelector('#tm-closure');
        d.restore = () => d.bar.removeAttribute('transform');
      }
      else rotors(d);
    }
    if (e.cancelable) e.preventDefault();
    if (d.fit) carry(d, e);
    else if (d.id === 'doors') {
      d.opening = Math.abs(dx) / d.panelWidth;
      d.fold(Math.min(.92, d.opening));
    } else if (d.id === 'seal') {
      d.travel = Math.max(0, Math.min(20, dy / d.svg.getScreenCTM().d));
      d.bar.setAttribute('transform', 'translate(0 '+d.travel+')');
    } else turn(d, e, dx, dy);
  }

  function clear() {
    const d = drag;
    if (!d) return;
    drag = null;
    changes.disconnect();
    if (!d.active) return;
    if (!d.returning) suppress = {pointer:d.pointer, time:performance.now()};
    d.returning?.cancel();
    d.part?.remove();
    d.restore?.();
    d.hot?.classList.remove('theatre-socket', 'theatre-seated');
    d.source?.classList.remove('theatre-grip');
    d.root.classList.remove('theatre-pull');
    if (d.root.hasPointerCapture?.(d.pointer)) d.root.releasePointerCapture(d.pointer);
  }

  function release(e) {
    const d = drag;
    // Escape or a modal may have ended the drag before the finger lifted.
    if (suppress?.pointer === e.pointerId) suppress.time = performance.now();
    if (!d || d.returning || e.pointerId !== d.pointer) return;
    move(e);
    if (drag !== d || !d.active) return clear();
    if (d.fit && !d.hit) {
      notice('Set the ' + (d.step === 'drive' ? 'wheel' : 'lens') + ' inside the dashed circle.');
      if (reduced.matches || !d.part.animate) return clear();
      suppress = {pointer:d.pointer, time:performance.now()};
      d.hot.classList.remove('theatre-socket');
      d.root.classList.remove('theatre-pull');
      d.returning = d.part.animate([{transform:d.part.style.transform}, {transform:'none'}],
        {duration:235, easing:'cubic-bezier(.22,.74,.28,1)'});
      d.returning.onfinish = d.returning.oncancel = () => { if (drag === d) clear(); };
      return;
    }
    clear();
    if (d.fit) {
      const index = +d.id[6];
      if (state().picked !== index) act(d.id);
      const v = state();
      if (v?.step === d.step && v.picked === index && find(d.fit)) act(d.fit);
    } else if (d.id === 'doors') {
      if (d.opening >= .16) act('doors',1,Math.min(.92,d.opening));
      else notice('Pull the painted doors out to either side.');
    } else if (d.id === 'seal') {
      if (d.travel >= 10) act('seal');
      else notice('Pull the brass bar down to close the panel.');
    } else if (d.id === 'wind') {
      if (d.degrees >= 42) wind();
      else if (!d.wound) notice('Give the key a quarter turn.');
    } else if (Math.abs(d.degrees) >= (d.step === 'latch' ? 22 : 36)) {
      act(d.id, Math.sign(d.degrees), Math.min(1,Math.abs(d.degrees)/90));
    } else notice(d.step === 'latch' ? 'Turn the catch a little farther.' : 'Give the cam a quarter turn.');
  }

  work.addEventListener('pointerdown', start);
  slots.addEventListener('pointerdown', start);
  window.addEventListener('pointermove', move, {passive:false});
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', e => { if (drag?.pointer === e.pointerId) clear(); });
  window.addEventListener('lostpointercapture', e => {
    if (drag?.pointer === e.pointerId && e.target === drag.root && !drag.returning) clear();
  });
  window.addEventListener('blur', clear);
  window.addEventListener('resize', clear);
  window.addEventListener('pagehide', clear);
  reduced.addEventListener?.('change', () => { if (reduced.matches && drag?.returning) clear(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });

  // Ignore only the compatibility click belonging to the completed stroke.
  // A new press, keyboard activation or day-bench click always passes through.
  window.addEventListener('pointerdown', () => {
    suppress = null;
    if (drag?.returning) clear();
  }, true);
  window.addEventListener('click', e => {
    if (!suppress || !e.detail || !state() || performance.now() - suppress.time > 500) return;
    if (e.pointerId > 0 && e.pointerId !== suppress.pointer) return;
    if (!work.contains(e.target) && !slots.contains(e.target)) return;
    suppress = null;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
};
