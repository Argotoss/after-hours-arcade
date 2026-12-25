(function () {
  'use strict';

  let sequence = 0;

  window.WakeMap = function (root, api) {
    const id = 'wc-nautical-' + (++sequence);
    const el = document.createElement('div');
    el.className = 'wc-map';
    const start = [58, 210], slip = [748, 210];
    const points = Array.from({ length: 12 }, (_, i) =>
      [184 + Math.floor(i / 3) * 144, 100 + (i % 3) * 110]);
    const channel = [1, 5, 9, 11];
    const water = new Set([1, 4, 5, 9, 11]);
    let finished = !!api.solved;
    const route = finished ? channel.slice() : [];
    let old = false, hint = 0, error = 0, timer = null, disposed = false, showingTip = false;
    const svg = (body, extra = '') => '<svg viewBox="0 0 800 420" aria-hidden="true" focusable="false" ' + extra + '>' + body + '</svg>';
    const icon = body => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
    const pos = ([x, y]) => 'left:' + x / 8 + '%;top:' + y / 4.2 + '%';
    const moon = icon('<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/><path d="M17 3v6m-3-3h6"/>');
    const sun = icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>');
    const undo = icon('<path d="m9 4-6 6 6 6M3 10h11a6 6 0 0 1 0 12" transform="translate(0,-1)"/>');
    const bulb = icon('<path d="M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8ZM10 21h4"/>');
    const boat = '<g stroke="#122e43" stroke-width="2.4" stroke-linejoin="round"><path fill="#f76643" d="M-25-3h50l-9 12h-32Z"/><path fill="#fff3cd" d="M-19-3v-14h28l7 14Z"/><path fill="#285470" d="M-14-13h6v6h-6zm11 0h7v6h-7z"/><path d="M-20-17H9M-6-17v-13" fill="none"/><path fill="#ffb448" d="M-6-30h-13l4 4-4 4h13Z"/><path d="M-27 9q6 5 13 0 7 5 14 0 7 5 14 0 6 5 12 0" fill="none" stroke="#e1fff2" stroke-width="3"/></g>';

    el.innerHTML = `
      <div class="wm-top">
        <div class="wm-layers" role="group" aria-label="Chart year">
          <button type="button" data-year="2087">${moon}<span>2087<small>Merrow Basin</small></span></button>
          <button type="button" data-year="2004">${sun}<span>2004<small>Bellwether Bay</small></span></button>
        </div>
        <div class="wm-progress"><span></span><i aria-hidden="true"></i></div>
      </div>
      <div class="wm-chart" role="group" aria-label="Buoy chart. Choose one buoy per column from left to right.">
        ${svg(drawChart(id), 'class="wm-art" preserveAspectRatio="none"')}
        <div class="wm-band" aria-hidden="true"></div>
        ${svg('<path class="wm-track-shadow"/><path class="wm-track"/>', 'class="wm-course" preserveAspectRatio="none"')}
        ${points.map((p, i) => '<button type="button" class="wm-buoy" data-buoy="' + (i + 1) + '" style="' + pos(p) + '"><span>' + (i + 1) + '</span></button>').join('')}
        <button type="button" class="wm-lamp" style="${pos(slip)}" aria-label="Dock at the lamp on Slip 04"><span>Slip 04</span></button>
        <div class="wm-ferry" aria-hidden="true"><svg viewBox="-32 -33 64 50">${boat}</svg></div>
      </div>
      <div class="wm-bottom">
        <div class="wm-caption" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="wm-actions">
          <button type="button" data-action="undo">${undo}Undo</button>
          <button type="button" data-action="hint">${bulb}Hint</button>
        </div>
      </div>`;
    root.appendChild(el);
    const find = sel => el.querySelector(sel);
    const buoys = Array.from(el.querySelectorAll('.wm-buoy'));
    const years = Array.from(el.querySelectorAll('[data-year]'));
    const lamp = find('.wm-lamp');
    const back = find('[data-action="undo"]');
    const help = find('[data-action="hint"]');
    const caption = find('.wm-caption');
    const last = () => route[route.length - 1];
    const row = n => (n - 1) % 3;
    const reachable = n => Math.abs(row(n) - (route.length ? row(last()) : 1)) <= 1;
    const active = n => Math.floor((n - 1) / 3) === route.length;
    const tone = (hz, duration = .1) => api.tone(hz, duration);

    function instruction() {
      if (finished) return 'Iona’s route to Slip 04 is charted. Switch years to compare the shores.';
      if (route.length === 4) return 'The channel is clear. Tap the lamp at Slip 04 to dock.';
      if (last() === 4) return 'A dead end. The only open buoy is two rows down. Undo and take the other fork.';
      if (old) return 'Stay in blue water. Move one column right, straight or diagonally.';
      return 'Find open water on the 2004 chart. Pick a gold buoy straight or diagonally right.';
    }
    function render(message) {
      const count = route.length;
      el.classList.toggle('wm-old', old);
      el.classList.toggle('wm-finished', finished);
      years.forEach(b => b.setAttribute('aria-pressed', String((b.dataset.year === '2004') === old)));
      find('.wm-progress span').textContent = finished ? 'Docked' : count + ' / 4 buoys';
      find('.wm-progress i').innerHTML = [0, 1, 2, 3].map(i => '<b class="' + (i < count ? 'wm-full' : '') + '"></b>').join('');
      const band = find('.wm-band');
      band.hidden = count === 4;
      if (count < 4) band.style.left = points[count * 3][0] / 8 + '%';
      buoys.forEach((b, i) => {
        const n = i + 1;
        b.disabled = !active(n) || finished;
        b.classList.toggle('wm-past', route.includes(n));
        b.classList.toggle('wm-hint', hint === n);
        b.classList.toggle('wm-error', error === n);
        const info = old ? (water.has(n) ? ', open water' : ', dry land') : '';
        b.setAttribute('aria-label', 'Buoy ' + n + ', ' + ['top', 'middle', 'bottom'][row(n)] + ' row' + info + (route.includes(n) ? ', plotted' : ''));
      });
      const waypoints = [start, ...route.map(n => points[n - 1])];
      if (finished) waypoints.push(slip);
      const path = 'M' + waypoints.map(p => p.join(' ')).join(' L');
      el.querySelectorAll('.wm-course path').forEach(p => p.setAttribute('d', path));
      find('.wm-ferry').style.cssText = pos(finished ? [711, 232] : waypoints[waypoints.length - 1]);
      lamp.disabled = count !== 4 || finished;
      back.disabled = !count || finished;
      help.disabled = finished;
      caption.textContent = message || instruction();
      caption.classList.toggle('wm-caution', !!error || last() === 4);
    }
    function focusNext() {
      const next = count => buoys[count * 3 + (count ? row(last()) : 1)];
      (route.length === 4 ? lamp : next(route.length)).focus({ preventScroll: true });
    }
    function act(event) {
      const b = event.target.closest('button');
      if (!b || b.disabled || disposed) return;
      const keyboard = event.detail === 0;
      if (showingTip && b !== help) {
        showingTip = false;
        api.hint('');
      }
      error = hint = 0;
      if (b.dataset.year) {
        old = b.dataset.year === '2004';
        tone(old ? 392 : 523, .07);
        render();
        return;
      }
      if (finished) return;
      if (b === back) {
        route.pop();
        tone(294);
        render();
        if (keyboard) focusNext();
      } else if (b === help) {
        old = true;
        hint = last() === 4 ? 0 : channel[route.length] || 0;
        const tip = last() === 4 ? 'Undo buoy 4, then choose 5. It lines up with the southern channel.' :
          hint ? 'Choose buoy ' + hint + ' in the ' + ['top', 'middle', 'bottom'][row(hint)] + ' row. It sits in the old channel.' :
          'Select the glowing lamp on the right to dock at Slip 04.';
        render();
        showingTip = true;
        api.hint(tip);
        if (keyboard) (last() === 4 ? back : hint ? buoys[hint - 1] : lamp).focus({ preventScroll: true });
      } else if (b === lamp) {
        finished = true;
        render('Iona is home at Slip 04.');
        tone(784, .34);
        timer = window.setTimeout(() => { if (!disposed) api.done(); }, 520);
      } else if (b.dataset.buoy) {
        const n = Number(b.dataset.buoy);
        if (!active(n)) return;
        if (!reachable(n) || !water.has(n)) {
          error = n;
          tone(146, .18);
          render(!reachable(n) ? (last() === 4 ? instruction() : 'Too sharp a turn. Move at most one row up or down.') :
            old ? 'Buoy ' + n + ' is on dry land here. Look for blue water.' :
            'Rooftops below buoy ' + n + '. Switch to 2004 to see the old shoreline.');
          return;
        }
        route.push(n);
        tone([392, 494, 587, 659][route.length - 1], .17);
        render();
        if (keyboard) focusNext();
      }
    }
    function navigate(event) {
      const b = event.target.closest('.wm-buoy');
      if (!b || b.disabled || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const nextRow = (row(+b.dataset.buoy) + (event.key === 'ArrowUp' ? 2 : 1)) % 3;
      buoys[route.length * 3 + nextRow].focus({ preventScroll: true });
    }
    el.addEventListener('click', act);
    el.addEventListener('keydown', navigate);
    render();
    return function cleanup() {
      disposed = true;
      window.clearTimeout(timer);
      el.removeEventListener('click', act);
      el.removeEventListener('keydown', navigate);
      el.remove();
    };
  };

  function drawChart(id) {
    const url = name => 'url(#' + id + '-' + name + ')';
    const group = (x, y, scale, content) =>
      `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
    const scatter = (list, shape) => list.map(([x, y, s]) => group(x, y, s, shape)).join('');
    const north = 'M-65 -65H865V84L773 79Q735 62 706 86L679 120 634 128 624 144 595 143 586 161 558 169 533 202 515 244 490 256 474 269 447 258 424 221 396 196 389 158 365 123 371 89 358 48 324 41 288 55 245 37 210 52 178 46 125 71 107 102 73 112 57 142-65 150Z';
    const south = 'M-65 475V281L39 273 71 261 92 212 116 199 126 176 163 158 193 161 211 184 237 188 269 219 274 245 323 269 355 273 377 301 401 318 430 363 463 376 501 366 534 327 556 298 583 293 605 265 629 261 658 282 716 270 753 296 865 287V475Z';
    const isles = 'M-65 -65H112L109 26 91 61 66 64 58 86 29 104-65 108Z M371 -65H865V60L752 45 723 50 694 33 634 49 612 77 592 75 568 99 542 91 535 128 499 138 486 154 460 136 447 108 419 92 407 48 370 34Z M-65 475V354L39 326 62 295 91 307 122 287 146 292 160 273 204 276 237 318 253 313 281 361 319 364 374 440V475Z M538 475L557 403 580 380 639 369 673 343 721 353 758 326 865 336V475Z';
    const rocks = 'M706 223L725 196 760 194 777 206 817 185V237L778 232 759 244 728 241Z';
    function coast(d) {
      return `<g stroke-linejoin="round" fill="none">
        <path d="${d}" stroke="var(--line)" stroke-width="1.5" transform="translate(0 19)" opacity=".36" stroke-dasharray="7 5"/>
        <path d="${d}" stroke="var(--shoal)" stroke-width="31" opacity=".46"/>
        <path d="${d}" stroke="var(--shore)" stroke-width="12" opacity=".32"/>
        <path d="${d}" stroke="var(--shore)" stroke-width="4" fill="var(--cliff)" transform="translate(0 5)"/>
        <path d="${d}" stroke="var(--ink)" stroke-width="2" fill="var(--land)"/>
        <path d="${d}" fill="${url('grass')}"/></g>`;
    }
    const pine = `<path d="M-2 2h5v-15h-5z" fill="var(--ink)"/><path d="M0-36-10-15h4l-7 11h25L6-15h4Z" fill="var(--pine)" stroke="var(--ink)" stroke-width="1.5"/><path d="M0-33-8-16h4l-6 10h10Z" fill="var(--leaf)"/>`;
    const house = `<g stroke="var(--ink)" stroke-width="1.7" stroke-linejoin="round">
      <path d="M-19-20 1-15 1 4-19-1Z" fill="var(--shade)"/>
      <path d="M1 4V-15L10-27 21-19V-1Z" fill="var(--wall)"/>
      <path d="M-23-20-11-32 11-27 0-14Z" fill="var(--tile)"/>
      <path d="M0-14 11-27 24-19" fill="none" stroke-width="3"/>
      <path d="M-12-27v-9h5v6M7 2v-11h7V1" fill="var(--ink)"/>
      <path d="M-15-14v6l5 1v-6Zm9 2v6l4 1v-6ZM9-20h4v5H9Z" fill="#ffdb7c" stroke-width="1"/>
    </g>`;
    const steeple = `<g stroke="var(--ink)" stroke-width="2" stroke-linejoin="round">
      <path d="M-13 0v-47L0-56 14-47V0" fill="var(--wall)"/>
      <path d="M-13 0v-47L0-56V0" fill="var(--shade)" stroke="none"/>
      <path d="M-17-46 0-85 17-46 0-51Z" fill="var(--tile-dark)"/>
      <path d="M0-85 17-46 0-51Z" fill="var(--tile)"/>
      <path d="M0-85v-10m-5 5h10M-5-3v-14a5 5 0 0 1 10 0V0" fill="var(--ink)"/>
      <circle cy="-36" r="7" fill="#ffe2a0"/><path d="M0-41v5l4 2" fill="none"/></g>`;
    const wreck = `<path d="M-33 3h62M-19 9H8" stroke="var(--line)" stroke-width="2" opacity=".75"/>
      <path d="M-22 0-9-13 11-10 22 0Z" fill="#406375" stroke="var(--ink)" stroke-width="2"/>
      <path d="M-10-13 12-10 3 0H-23Z" fill="#a1706c" stroke="var(--ink)" stroke-width="2"/>
      <path d="M-11-10v-10h5v7" fill="#527181" stroke="var(--ink)" stroke-width="2"/>`;
    const evergreens = [[18,73,1.3],[39,64,.85],[58,50,1.1],[79,39,1],[9,44,.92],[415,35,.95],[434,50,1.2],[459,38,1.3],[545,63,.87],[562,52,1.2],[588,51,1.1],[684,28,.94],[703,34,1.05],[747,24,.7],[778,38,.96],[110,354,.95],[129,350,1.4],[146,343,.9],[162,371,1.2],[224,346,.9],[242,365,1.2],[252,391,1.3],[278,404,1],[306,396,.7],[584,414,1.05],[605,409,.85],[718,391,1.1],[736,387,1.4],[762,372,1.03],[787,387,1.2]];
    const cottages = [[153,49,.78],[256,33,.88],[314,32,.72],[445,164,.8],[510,191,.9],[435,198,.88],[486,245,.82],[547,127,.77],[652,110,.78],[676,93,.7],[128,230,.93],[159,250,.87],[208,235,1.08],[239,249,.79],[284,295,.9],[365,345,1.1],[344,365,.65],[411,387,.81],[580,346,.97],[647,331,.91],[689,326,.72],[732,311,.8]];
    const lamp = `<g transform="translate(748 209)" stroke="#17334b" stroke-width="2.4" stroke-linejoin="round">
      <circle cy="-39" r="67" fill="${url('glow')}" stroke="none"/>
      <path d="M0-39-114-67-88-23Z" fill="#ffde88" opacity=".27" stroke="none"/>
      <path d="M-23 13h46l-4-7h-38Z" fill="#866455"/>
      <path d="M-16 6-10-29H10L16 6Z" fill="#fff1cd"/>
      <path d="M-13-12 11-23 13-12-15 1Z" stroke="none" fill="#ee694d"/>
      <path d="M-14-29h28v-5h-28Z" fill="#42627a"/>
      <path d="M-9-34v-15H9v15Z" fill="#ffcf57"/>
      <path d="M-13-49 0-59 13-49ZM0-59v-7" fill="#f2734b"/>
      <circle cy="-41" r="5" stroke="none" fill="#fffde1"/>
      <path d="M-3 6V0a3 3 0 0 1 6 0v6" fill="#18435c"/>
    </g>`;
    return `<defs>
      <linearGradient id="${id}-depth" x2=".22" y2="1"><stop stop-color="var(--sea-edge)"/><stop offset=".55" stop-color="var(--sea)"/><stop offset="1" stop-color="var(--sea-edge)"/></linearGradient>
      <radialGradient id="${id}-glow"><stop stop-color="#fffab4" stop-opacity=".85"/><stop offset=".42" stop-color="#ffbf52" stop-opacity=".35"/><stop offset="1" stop-color="#ffad3d" stop-opacity="0"/></radialGradient>
      <pattern id="${id}-waves" width="93" height="57" patternUnits="userSpaceOnUse" stroke="var(--line)" stroke-linecap="round" fill="none">
        <path d="M11 16q5 4 10 0 5 4 10 0m-16 6h6M50 46q5 4 10 0 5 4 10 0m-5-18h9M82 6h7M1 36h5" opacity=".45" stroke-width="1.4"/></pattern>
      <pattern id="${id}-grass" width="35" height="29" patternUnits="userSpaceOnUse"><path d="m8 7 3 3 2-4m12 16 2-3m-6 4-1-2" stroke="var(--ink)" fill="none" opacity=".22" stroke-width="1.5"/></pattern>
    </defs>
    <rect width="800" height="420" fill="${url('depth')}"/>
    <rect width="800" height="420" fill="${url('waves')}"/>
    <g class="wm-night">${coast(isles)}
      <g fill="none" stroke="var(--line)" stroke-dasharray="4 8" opacity=".27" stroke-width="2"><path d="${north} ${south}"/></g>
      ${scatter([[143,236,.82],[220,249,1],[306,297,.82],[432,200,.79],[513,184,.83],[651,113,.83],[575,338,.83],[650,325,.7]],wreck)}
    </g>
    <g class="wm-day">${coast(north + ' ' + south)}
      <path d="M-5 397Q100 386 103 300T171 197L351 322 419 426M344-7Q425 53 478 164L502 213M466 142Q586 53 731 37M566 421 645 291 812 353" stroke="var(--road)" fill="none" stroke-width="8" opacity=".85"/>
      ${scatter(cottages, house)}
    </g>
    ${coast(rocks)}
    ${scatter(evergreens,pine)}
    ${scatter([[52,86,.74],[445,86,.78],[547,86,.8],[476,63,.7],[181,289,.85],[207,301,.72],[92,325,.87],[51,363,.82],[208,383,1.12],[675,384,.84],[644,405,.75]],house)}
    ${group(514,116,1.05,steeple)}
    <g fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round">
      <path d="M16 233H62M21 221v16m13-16v16m14-16v16m14-16v16" stroke-width="5"/><path d="M13 227H65" stroke="#df9e6d" stroke-width="8"/>
      <path d="M14 218v16m25-16v16m25-16v16"/>
    </g>
    ${lamp}
    <g fill="var(--paper)" font-family="system-ui,sans-serif" text-anchor="middle" font-weight="700" font-size="15" letter-spacing="2">
      <rect x="17" y="136" width="81" height="25" rx="5" fill="#172f47"/><text x="58" y="154">IONA</text>
      <g transform="translate(67 358)" stroke="var(--ink)" stroke-width="1.6">
        <circle r="28" fill="var(--paper)" fill-opacity=".72"/>
        <path d="M0-24 5-5 24 0 5 5 0 24-5 5-24 0-5-5Z" fill="var(--paper)"/>
        <path d="M0-24 5-5 0 0-5-5Z" fill="var(--tile)"/><path d="M0 24 5 5 0 0-5 5Z" fill="var(--ink)"/>
        <text y="-34" stroke="none" fill="var(--paper)" paint-order="stroke">N</text>
      </g>
    </g>
    <path d="M0 25H800M0 395H800M24 0V420M776 0V420" stroke="var(--line)" opacity=".19" stroke-width="1" fill="none"/>`;
  }
})();
