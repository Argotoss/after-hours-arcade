/* Small botanical studies for the tool tray. */
'use strict';
window.SunhouseUI=(()=>{
  const {icon}=Icons;
  const labels={call:'Trumpets',answer:'Bells',bass:'Roots',drum:'Seeds',flight:'Flight',erase:'Erase'};
  const tips={
    call:['Plant a trumpet. A bell answers in the next bar.','Replies','replies'],
    answer:['Drag a bell higher to change its reply. Edited bells keep their notes.','Replies','replies'],
    bass:['Tap an amber root to change its bass and chord. Drag up to climb.','Groove','tune'],
    drum:['Brush across the red seeds. Higher strokes play louder.','Groove','tune'],
    flight:['Draw a flight. Up opens the filter, right adds echo.','Wings','flight'],
    erase:['Sweep over a flower, root or seed to quiet it.','Clear','clear']
  };
  const art={
    call:'<path fill="none" stroke="#90d481" stroke-width="2.6" d="M12 43 Q23 35 25 21"/><path fill="#55bd88" d="M17 37Q8 35 6 25Q15 26 17 37M18 37Q24 28 34 31Q25 39 18 37"/><path fill="#c9344a" stroke="#ff8b67" d="M15 31Q21 23 19 13Q26 7 39 16Q40 26 30 27Q23 27 18 34Z"/><path fill="#ff8758" d="M18 16C12 8 19 5 24 6Q30-1 35 5Q44 3 43 12C51 19 43 25 36 23C29 32 22 23 18 16Z"/><ellipse cx="31" cy="14" rx="11" ry="7" transform="rotate(30 31 14)" fill="#b82747"/><path stroke="#ffda79" stroke-width="2" d="M26 17L35 11M27 17L36 16"/><circle cx="36" cy="10" r="2" fill="#fff492"/><circle cx="37" cy="16" r="2" fill="#fff6ad"/>',
    answer:'<path fill="none" stroke="#82dab7" stroke-width="2.5" d="M10 43C15 26 12 3 26 6Q33 6 33 14"/><path fill="#5bc088" d="M12 32Q4 27 5 16Q16 22 12 32M15 18Q20 5 27 11Q23 18 15 18"/><path fill="#52e4df" d="M30 11C18 17 30 27 17 31Q23 39 29 36Q35 41 39 35Q46 36 48 30C35 29 45 12 30 11Z"/><path fill="#4691d2" d="M30 12Q26 25 21 32Q32 37 40 31Q33 28 30 12"/><ellipse fill="#294590" cx="33" cy="33" rx="12" ry="3.5"/><path d="M32 29L34 38" stroke="#ffe2a1" stroke-width="2"/><circle cx="34" cy="38" r="2.6" fill="#fff9cd"/><path d="M35 14Q41 17 38 25" stroke="#e3ffea" fill="none" stroke-width="2"/>',
    bass:'<path fill="#62c07b" d="M24 37Q9 38 2 24Q17 22 24 37M27 37Q34 16 50 21Q43 39 27 37"/><path fill="#e39342" stroke="#ffe598" stroke-width="1.5" d="M26 4C24 10 5 12 12 29Q15 36 26 40Q46 33 41 18Q39 13 26 4"/><path fill="#ffc352" d="M26 4Q10 25 26 40Q42 22 26 4"/><path fill="#a45831" d="M26 5Q19 27 26 40Q12 21 26 5M27 5Q39 21 26 40Q32 24 27 5"/><ellipse cx="19" cy="15" rx="4" ry="2" transform="rotate(-45 19 15)" fill="#fff7bc"/>',
    drum:'<path d="M8 36Q33 23 37 4M23 27Q32 25 41 28" fill="none" stroke="#75ce8c" stroke-width="2"/><path fill="#48b589" d="M28 22Q14 18 15 6Q27 9 28 22M19 30Q11 20 2 22Q4 31 19 30M19 31Q29 28 35 38Q21 42 19 31"/><ellipse fill="#f35169" cx="34" cy="16" rx="7.5" ry="10" transform="rotate(28 34 16)"/><ellipse fill="#fe8859" cx="41" cy="30" rx="6" ry="8" transform="rotate(-21 41 30)"/><ellipse fill="#fd9c84" cx="15" cy="34" rx="7" ry="8"/><path stroke="#ffe8b1" stroke-width="3" stroke-linecap="round" d="M32 14l2-3M38 27l1-1M12 32l1-2"/>',
    flight:'<g stroke="#ffcf77" stroke-width="1.2"><path fill="#df7943" d="M26 21C9-6 -4 5 11 22Q4 32 14 35L15 41L26 28L37 41L38 35Q48 32 41 22C56 5 43-6 26 21"/><path fill="#ffdd70" d="M25 21Q20 10 9 10Q11 20 25 22M27 21Q33 10 43 10Q41 20 27 22M24 23Q12 22 14 31Q21 33 24 23M28 23Q40 22 38 31Q31 33 28 23"/><path stroke="#263746" fill="none" d="M10 15L22 20L13 19M42 15L30 20L39 19"/><path fill="#23273a" d="M26 14Q33 17 26 37Q19 17 26 14"/><path fill="none" d="M26 15L20 7M26 15L32 7"/></g><circle cx="16" cy="28" r="2.5" fill="#1e9aa0"/><circle cx="36" cy="28" r="2.5" fill="#1e9aa0"/>',
    erase:'<path fill="#9e7194" d="M7 25L27 5L46 20L27 39L18 39Q8 31 7 25"/><path fill="#ffaca7" d="M13 18L25 5Q28 1 32 5L45 16Q49 19 45 22L33 34Z"/><path fill="#fae8c1" d="M13 18L33 34L27 39H17L7 29Q4 26 7 24Z"/><path fill="none" stroke="#ffe2c6" stroke-width="2.5" d="M31 38h15M25 8l15 13"/>'
  };
  const picture=k=>`<svg aria-hidden="true" class="sun-art" viewBox="0 0 52 46">${art[k]}</svg>`;
  const topButton=(id,name,action,key='')=>`<button class="sun-btn" id="sun-${action}" data-sun-act="${action}" title="${name}${key?' ('+key+')':''}" aria-label="${name}">${icon(id)}</button>`;
  const range=(key,name,min=0,max=100)=>`<label class="sun-range"><span>${name}</span><input type="range" min="${min}" max="${max}" data-sun-range="${key}" aria-label="${name}"><output data-level="${key}"></output></label>`;
  const act=(action,label,glyph='',extra='')=>`<button class="action ${extra}" data-sun-act="${action}">${glyph?icon(glyph):''}${label}</button>`;
  function mount(root){
    root.innerHTML=`<canvas id="sun-land" aria-hidden="true"></canvas>
      <canvas id="sun-draw" role="application" aria-label="Sunhouse musical garden. Number keys choose a brush. Arrows move, Enter plants, Delete erases. Press question mark for help." tabindex="0"></canvas>
      <button id="sun-bloom" aria-label="Hold for a sun swell" aria-pressed="false" aria-keyshortcuts="B" title="Hold for a sun swell (B)"></button>
      <div class="sun-top">
        <div class="sun-brand"><button class="passage" id="to-vale" data-sun-act="valley" title="Return to the valley (Esc)" aria-label="Return to the valley">${icon('left')}<span>Valley</span></button>
        <h1>${icon('sun')}Sunhouse</h1></div>
        <button id="sun-title" data-sun-act="songs" aria-haspopup="dialog" title="Choose a Sunhouse composition">${icon('landscape')}<span></span>${icon('chevron')}</button>
        <span id="sun-now" aria-hidden="true"></span>
        <div class="sun-actions">
          ${topButton('undo','Undo','undo','⌘/Ctrl Z')}${topButton('redo','Redo','redo','⌘/Ctrl ⇧ Z')}
          <i class="rule"></i>${topButton('folder','Save and open','library','⌘/Ctrl S')}
          ${topButton('download','Export music or score','export') }
          ${topButton('expand','Listen with full scenery','listen','L')}
          ${topButton('help','Sunhouse help','help','?')}
        </div>
      </div>
      <div class="sun-foot">
        <div class="sun-hint"><span></span><button aria-haspopup="dialog"></button></div>
        <section class="sun-tray" aria-label="Sunhouse brushes and performance">
          <div class="sun-transport">
            <div class="sun-ring"><button id="sun-play" data-sun-act="play" aria-keyshortcuts="Space" title="Play or pause (Space)" aria-label="Play">${icon('play')}</button></div>
            <button id="sun-tune" data-sun-act="tune" aria-haspopup="dialog" title="Tempo, key and groove"><span>${icon('tempo')}<b></b></span><span>${icon('notes')}<b></b></span></button>
          </div>
          <div class="sun-tools" role="group" aria-label="Drawing tools">
            ${Object.entries(labels).map(([k,label],i)=>`<button data-brush="${k}" title="${label} (${i+1})" aria-keyshortcuts="${i+1}">${picture(k)}${label}</button>`).join('')}
          </div>
          <div class="sun-effects">${range('light','Sun') }${range('dew','Dew')}${range('energy','Pulse')}</div>
          <button id="sun-mix" data-sun-act="mixer" title="Mix and effects (M)" aria-haspopup="dialog">${icon('mixer')}<span>Mixer</span></button>
        </section>
      </div>
      <section id="sun-stage" hidden aria-label="Listen to the Sunhouse">
        <button data-sun-act="edit">${icon('left')}Edit</button>
        <div><strong></strong><span></span></div>
        <button data-sun-act="previous" title="Previous arrangement" aria-label="Previous arrangement">${icon('prev')}</button>
        <button data-sun-act="play" title="Play or pause" aria-label="Play">${icon('play')}</button>
        <button data-sun-act="next" title="Next arrangement" aria-label="Next arrangement">${icon('next')}</button>
      </section>
      <div id="sun-toast" role="status" hidden></div>
      <div id="sun-announce" class="sr" aria-live="polite"></div>
      <dialog id="sun-panel" aria-labelledby="sun-heading">
        <div class="panel-top">
          <h2 id="sun-heading"></h2>
          <button data-sun-act="play" aria-label="Play" title="Play or pause">${icon('play')}</button>
          <button data-sun-act="close" aria-label="Close" title="Close (Esc)">${icon('close')}</button>
        </div>
        <input id="sun-file" type="file" accept=".json,application/json" hidden>
        <div id="sun-content"></div>
        <div id="sun-message" role="status" hidden></div>
      </dialog>`;
  }
  return {mount,labels,tips,picture,range,act};
})();
