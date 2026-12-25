"use strict";

const EmberSync = (() => {
  const end = 150, limit = 15;
  const aligned = state => state.pier === -11 && state.feed === -8;
  const stamp = t => [Math.floor(t / 60), t % 60].map(n => String(n).padStart(2, '0')).join(':');
  const percent = t => (100 * t / end) + '%';
  const chapterStarts = [
    [20,'Opening flashes'],[46,'Copper rain'],[61,'Return command'],
    [79,'End of the turn'],[95,'Last firework'],[100,'Wide camera'],[122,'Closing flash']
  ];
  const signed = t => (t < 0 ? '−' : t > 0 ? '+' : '') + Math.abs(t) + ' s';
  const bounds = (key, n) => Math.round(Math.max(key === 'cursor' ? 0 : -limit, Math.min(key === 'cursor' ? end : limit, n)));

  // Each source keeps its own original timestamps. Only their positions on the tape change.
  const tracks = [
    {key:'master', letter:'A', name:'Cockpit', marks:[
      [22, 'double', 'Two white flashes over Ember Bay.'],
      [48, 'burst', 'The first copper firework opens.'],
      [62, 'command', 'Remote camera receives a return command.', true],
      [64, 'tilt', 'Camera motion begins. Aircraft roll stays level.'],
      [82, 'tilt', 'Camera angle reads 112°.'],
      [83, 'black', 'Operator closes the feed shutter.', true],
      [97, 'burst', 'The final burst lights the bay.'],
      [101, 'wide', 'Operator selects the spare wide camera.', true],
      [124, 'single', 'One white flash over the bay.']
    ]},
    {key:'pier', letter:'B', name:'Pier', label:'Clock correction', marks:[
      [33, 'double', 'Two white flashes from the bay.'],
      [59, 'burst', 'First copper burst above the water.'],
      [75, 'level', 'Moonwake 51 passes with wings level.'],
      [108, 'burst', 'The last firework breaks over the pier.'],
      [112, 'level', 'The aircraft remains level over the bay.', true],
      [135, 'single', 'One white flash from the bay.']
    ]},
    {key:'feed', letter:'C', name:'Viewer', label:'Delay correction', marks:[
      [30, 'double', 'Two white flashes on screen.'],
      [56, 'burst', 'The first copper firework appears.'],
      [72, 'tilt', 'The horizon starts to rotate.'],
      [90, 'tilt', 'The horizon is tilted 112°.'],
      [91, 'black', 'The screen goes black.', true],
      [109, 'wide', 'A wider picture returns, horizon level.', true],
      [132, 'single', 'One white flash on screen.']
    ]}
  ];
  const symbols = {
    double:'M5 2v12 M11 2v12', single:'M8 2v12',
    burst:'M8 1v4m0 6v4M1 8h4m6 0h4M3 3l2.5 2.5m5 5L13 13M3 13l2.5-2.5m5-5L13 3',
    command:'M3 9h10V4M7 5L3 9l4 4', tilt:'M2 13L14 3', level:'M1 8h14M8 5v6',
    black:'M3 3h10v10H3zM4 12l8-8', wide:'M1 4h14v8H1zM4 8h8'
  };
  const shift = (track, state) => track.key === 'master' ? 0 : state[track.key];
  const markTitle = (track, mark, state) =>
    track.name + ' ' + stamp(mark[0]) + ' · ' + mark[2] +
    (track.key === 'master' ? '' : ' Tape ' + stamp(mark[0] + shift(track,state)) + '.');

  function rail(track, state) {
    const {key, letter, name, marks} = track;
    const offset = shift(track,state);
    return `<div class="es-row" data-source="${key}" role="group" aria-label="${name} marks">
      <span class="es-tag"><b>${letter}</b><span>${name}</span></span>
      <div class="es-line">
      ${key === 'feed' ? `<span class="es-outage" style="left:${percent(91 + offset)};width:${percent(109 - 91)}" aria-hidden="true"></span>` : ''}
      ${marks.map((mark,i) => {
        const [raw,kind,,low] = mark;
        const title = markTitle(track,mark,state);
        return `<button type="button" class="es-mark${low ? ' es-low' : ''}" data-mark="${i}" style="left:${percent(raw + offset)}"
          aria-pressed="${raw + offset === state.cursor}" aria-label="${title}" title="${title}">
          <span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${symbols[kind]}"/></svg></span>
        </button>`;
      }).join('')}
      </div>
    </div>`;
  }

  function clue(track, state) {
    const flash = track.marks[0][0] + shift(track,state);
    if (flash === 22) return 'Double and single match';
    return 'Double flash ' + (flash < 22 ? 'early' : 'late') + ' · ' + stamp(flash);
  }

  function control(track, state) {
    const {key,letter,name,label} = track;
    const value = state[key];
    return `<div class="es-adjust" data-source="${key}">
      <div class="es-label"><strong>${letter} · ${name}</strong> ${label}
        <span class="es-clue" data-match="${value + track.marks[0][0] === 22}">${clue(track,state)}</span>
      </div>
      <div class="es-trim">
        <button type="button" data-step="-1" aria-label="Move ${name} one second earlier" ${value === -limit ? 'disabled' : ''}>−</button>
        <input type="range" min="-${limit}" max="${limit}" step="1" value="${value}" data-range="${key}"
          aria-label="${name} time correction in seconds" aria-valuetext="${signed(value)}">
        <button type="button" data-step="1" aria-label="Move ${name} one second later" ${value === limit ? 'disabled' : ''}>+</button>
        <b class="es-offset">${signed(value)}</b>
      </div>
    </div>`;
  }

  function evidence(track, state) {
    const raw = state.cursor - shift(track,state);
    const nearest = track.marks.reduce((a,b) => Math.abs(a[0]-raw) <= Math.abs(b[0]-raw) ? a : b);
    const delta = nearest[0] - raw;
    const dark = track.key === 'feed' && raw > 91 && raw < 109;
    const status = dark ? 'Shutter interval' : !delta ? 'At ruler' :
      Math.abs(delta) + ' s ' + (delta < 0 ? 'before' : 'after') + ' ruler';
    return `<div class="es-card" data-source="${track.key}" data-hit="${!delta || dark}">
      <div><strong>${track.letter} · ${track.name}</strong><time>${stamp(dark ? raw : nearest[0])}</time></div>
      <small>${status}</small>
      <p>${dark ? 'The screen is still black. No picture to compare.' : nearest[2]}</p>
    </div>`;
  }

  function status(state) {
    if (aligned(state)) return 'All three tracks agree on both flashes. The pier clock ran 11 s fast. The broadcast arrived 8 s late. Compare the wings and the horizon.';
    return tracks.slice(1).map(track => track.name + ' · ' + clue(track,state)).join('. ');
  }

  function render(state) {
    return `<section class="ember-sync" aria-label="Compare the three recordings">
      <p class="es-intro"><b>Match the double flash (Ⅱ)</b> on B and C to cockpit tape A. Check the single flash (Ⅰ) near the end. Drag a B or C mark, use a slider or press ← →. <b>+ moves later.</b></p>
      <div class="es-deck">
        <div class="es-plot">
          <div class="es-scale" aria-hidden="true">${[0,30,60,90,120,150].map(t=>`<span>${stamp(t)}</span>`).join('')}</div>
          ${tracks.map(track => rail(track,state)).join('')}
          <span class="es-ruler" aria-hidden="true" style="left:${percent(state.cursor)}"></span>
        </div>
        <div class="es-scrub">
          <button type="button" data-jump="-1" aria-label="Previous cockpit mark">‹</button>
          <b class="es-time">${stamp(state.cursor)}</b>
          <input type="range" data-range="cursor" aria-label="Comparison ruler on cockpit tape" aria-valuetext="${stamp(state.cursor)}" min="0" max="${end}" step="1" value="${state.cursor}">
          <button type="button" data-jump="1" aria-label="Next cockpit mark">›</button>
          <button type="button" class="es-seek" aria-label="Go to cockpit tape at ${stamp(state.cursor)}">Go to tape ↗</button>
        </div>
      </div>
      <div class="es-controls">${tracks.slice(1).map(track=>control(track,state)).join('')}</div>
      <div class="es-projection">
        <div class="es-reels" role="group" aria-label="Silent three-film playback">
          <button type="button" class="es-play" aria-label="Play three films together" aria-pressed="false">Play reels</button>
          <button type="button" data-frame="-1" aria-label="Previous second">−1 s</button>
          <time class="es-readout">${stamp(state.cursor)}</time>
          <button type="button" data-frame="1" aria-label="Next second">+1 s</button>
          <select class="es-speed" aria-label="Film speed">
            ${[.5,1,2,4].map(rate=>`<option value="${rate}" ${rate===1?'selected':''}>${rate}×</option>`).join('')}
          </select>
          <select class="es-chapter" aria-label="Cue a scene on the three films">
            <option value="">Find a scene…</option>
            ${chapterStarts.map(([t,label])=>`<option value="${t}">${stamp(t)} · ${label}</option>`).join('')}
          </select>
        </div>
        <div class="es-contact"></div>
      </div>
      <div class="es-feedback" role="status" aria-atomic="true" data-ok="${aligned(state)}">${status(state)}</div>
      <p class="es-hint">Select a mark to compare the nearest entries. Cards show original times. The pier clock may be off. The viewer’s clock is accurate, but the broadcast can arrive late.</p>
      <div class="es-cards" aria-live="polite" aria-atomic="true">${tracks.map(track=>evidence(track,state)).join('')}</div>
    </section>`;
  }

  // There is only one sync desk. Stop its projector before a dialog is
  // replaced, even if the player leaves via a bookmark or report link.
  let release = null;
  function detach(){
    if(release)release();
    release=null;
  }
  function bind(root,state,callbacks) {
    const widget = root.matches?.('.ember-sync') ? root : root.querySelector('.ember-sync');
    if (!widget) return;
    detach();
    const controller = new AbortController();
    const listen = (element, type, fn) => element.addEventListener(type,fn,{signal:controller.signal});
    const find = selector => widget.querySelector(selector);
    const plot = find('.es-plot');
    const cards = find('.es-cards');
    const feedback = find('.es-feedback');
    const play = find('.es-play');
    const speed = find('.es-speed');
    const chapter = find('.es-chapter');
    let drag = null;
    let running = false, frame = 0, origin = 0, started = 0, painted = 0, rate = 1;

    function update(key, value, persist = true) {
      const next = bounds(key,value);
      if (state[key] === next) return;
      state[key] = next;
      const range = find(`[data-range="${key}"]`);
      range.value = next;
      range.setAttribute('aria-valuetext',key === 'cursor' ? stamp(next) : signed(next));
      if (key === 'cursor') {
        find('.es-ruler').style.left = percent(next);
        find('.es-time').textContent = stamp(next);
        find('.es-readout').textContent = stamp(next);
        find('.es-seek').setAttribute('aria-label','Go to cockpit tape at ' + stamp(next));
      } else {
        const track = tracks.find(t=>t.key === key);
        const box = find(`.es-adjust[data-source="${key}"]`);
        box.querySelector('.es-offset').textContent = signed(next);
        box.querySelector('.es-clue').textContent = clue(track,state);
        box.querySelector('.es-clue').dataset.match = next + track.marks[0][0] === 22;
        box.querySelector('[data-step="-1"]').disabled = next === -limit;
        box.querySelector('[data-step="1"]').disabled = next === limit;
        if (key === 'feed') find('.es-outage').style.left = percent(91 + next);
        feedback.dataset.ok = aligned(state);
        feedback.textContent = status(state);
      }
      for (const track of tracks) {
        const row = find(`.es-row[data-source="${track.key}"]`);
        row.querySelectorAll('.es-mark').forEach((btn,i)=>{
          const mark = track.marks[i];
          const position = mark[0] + shift(track,state);
          if (key === track.key) {
            btn.style.left = percent(position);
            btn.title = markTitle(track,mark,state);
            btn.setAttribute('aria-label',btn.title);
          }
          btn.setAttribute('aria-pressed',String(position === state.cursor));
        });
      }
      cards.innerHTML = tracks.map(track=>evidence(track,state)).join('');
      callbacks.preview?.();
      if (persist) callbacks.save();
    }

    function busy(value) {
      cards.setAttribute('aria-busy',String(value || running));
      feedback.setAttribute('aria-busy',String(value));
    }
    // Keep saved positions and marks on whole seconds. Only the picture
    // between ticks uses fractional time, so a mark always reopens exactly.
    function projector(now){
      if(!running)return;
      if(document.hidden||!widget.isConnected){pause();return;}
      const time = Math.min(end,origin+Math.max(0,now-started)*rate/1000);
      if(time>=end || now-painted>=80){
        painted=now;
        const second=Math.floor(time);
        if(state.cursor!==second)update('cursor',second,false);
        else callbacks.frame?.(time);
        if(time>=end){pause();return;}
      }
      frame=requestAnimationFrame(projector);
    }
    function pause(){
      if(!running)return;
      running=false;
      cancelAnimationFrame(frame);
      play.textContent='Play reels';
      play.setAttribute('aria-label','Play three films together');
      play.setAttribute('aria-pressed','false');
      busy(false);
      callbacks.frame?.(state.cursor);
      callbacks.save();
    }
    function start(){
      if(document.hidden||running)return;
      if(state.cursor===end)update('cursor',0,false);
      running=true;
      origin=state.cursor;started=performance.now();painted=0;
      play.textContent='Pause';
      play.setAttribute('aria-label','Pause three films');
      play.setAttribute('aria-pressed','true');
      busy(false);
      frame=requestAnimationFrame(projector);
    }
    release=()=>{pause();controller.abort();};
    listen(document,'visibilitychange',()=>{if(document.hidden)pause();});
    listen(window,'pagehide',pause);
    listen(play,'click',()=>running?pause():start());
    listen(speed,'change',()=>{
      if(running){
        const now=performance.now();
        origin+=Math.max(0,now-started)*rate/1000;
        started=now;
      }
      rate=Number(speed.value);
    });
    listen(chapter,'change',()=>{
      if(!chapter.value)return;
      pause();update('cursor',Number(chapter.value));
      chapter.value='';
    });
    listen(find('.es-contact'),'click',pause);
    listen(widget,'input',event=>{
      const key = event.target.dataset.range;
      if (!key) return;
      if (key === 'cursor')pause();
      busy(true);
      update(key,event.target.valueAsNumber,false);
    });
    listen(widget,'change',event=>{
      const key = event.target.dataset.range;
      if (!key) return;
      update(key,event.target.valueAsNumber,false);
      busy(false);
      callbacks.save();
    });
    listen(widget,'click',event=>{
      const button = event.target.closest('button');
      if (!button) return;
      const {step,jump,mark,frame} = button.dataset;
      if (frame || jump || mark !== undefined || button.matches('.es-seek')) pause();
      if (frame) {
        update('cursor',state.cursor+Number(frame));
      } else if (step) {
        const key = button.closest('[data-source]').dataset.source;
        update(key,state[key] + Number(step));
      } else if (jump) {
        const times = tracks[0].marks.map(m=>m[0]);
        update('cursor',jump === '1' ? times.find(t=>t>state.cursor) ?? end : times.reverse().find(t=>t<state.cursor) ?? 0);
      } else if (mark !== undefined) {
        const track = tracks.find(t=>t.key === button.closest('[data-source]').dataset.source);
        update('cursor',track.marks[mark][0] + shift(track,state));
      } else if (button.matches('.es-seek')) callbacks.seek(state.cursor);
    });
    listen(plot,'keydown',event=>{
      const button = event.target.closest('.es-mark');
      if (!button || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      const source = button.closest('[data-source]').dataset.source;
      const key = source === 'master' ? 'cursor' : source;
      if (key === 'cursor')pause();
      update(key,state[key] + (event.key === 'ArrowLeft' ? -1 : 1));
    });

    // Capture on the plot so the cue can move under a finger without losing the drag.
    listen(plot,'pointerdown',event=>{
      if (drag || !event.isPrimary || event.button !== 0 || event.target.closest('.es-tag')) return;
      const cue = event.target.closest('.es-mark');
      const source = cue?.closest('[data-source]').dataset.source;
      const key = !source || source === 'master' ? 'cursor' : source;
      if (key === 'cursor')pause();
      const rect = plot.getBoundingClientRect();
      if (!rect.width) return;
      drag = {id:event.pointerId,key,x:event.clientX,initial:state[key],rect,cue,moved:false};
      plot.setPointerCapture(event.pointerId);
      busy(true);
      // Wait for a tap or horizontal movement before changing a scrolling touch.
      if (!cue && event.pointerType !== 'touch') update('cursor',(event.clientX-rect.left)*end/rect.width,false);
    });
    listen(plot,'pointermove',event=>{
      if (drag?.id !== event.pointerId) return;
      const {x,key,initial,rect} = drag;
      if (!drag.moved && Math.abs(event.clientX-x) < 3) return;
      drag.moved = true;
      const value = key === 'cursor' ? (event.clientX-rect.left)*end/rect.width : initial + (event.clientX-x)*end/rect.width;
      update(key,value,false);
    });
    function finish(event) {
      if (drag?.id !== event.pointerId) return;
      const {cue,moved,key,initial,rect,x} = drag;
      drag = null;
      if (event.type !== 'pointerup') update(key,initial,false);
      else if (!cue && !moved) update('cursor',(x-rect.left)*end/rect.width,false);
      busy(false);
      if (cue && !moved && event.type === 'pointerup') cue.click();
      else if (state[key] !== initial) callbacks.save();
    }
    for (const type of ['pointerup','pointercancel','lostpointercapture']) listen(plot,type,finish);
  }

  return {render,bind,aligned,detach};
})();
