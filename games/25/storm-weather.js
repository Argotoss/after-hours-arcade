// The watch clock drives every moving part, including rain and drifting sea mist.
(() => {
  'use strict';
  const lines = ['AC', 'BD', 'AD', 'BC'];
  const round = x => Math.round(x * 10) / 10;
  const at = (x, y, body, angle=0) =>
    `<g transform="translate(${round(x)} ${round(y)}) rotate(${round(angle)})">${body}</g>`;

  // Use the same tangent for the wet rail edges and the gates across them.
  function rail(line, distance) {
    const [from, to] = line;
    const p = Scene.point(from, to, distance);
    const q = Scene.point(from, to, distance + .2);
    return {...p, angle:Math.atan2(q.y - p.y, q.x - p.x)};
  }
  function edges(line, start, end, offset) {
    const count = Math.ceil((end - start) / 12);
    return [-offset, offset].map(side => {
      let d = '';
      for (let i=0; i<=count; i++) {
        const {x, y, angle} = rail(line, start + (end - start) * i / count);
        d += (i ? 'L' : 'M') + round(x - side * Math.sin(angle)) + ' ' + round(y + side * Math.cos(angle));
      }
      return d;
    }).join('');
  }

  // Two seamless sheets of streaks at different depths. The patterns stay put
  // inside their rectangles, so a frame only needs two translations.
  function rain(id, width, height, count, size, slant, opacity) {
    let seed = width;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    let d = '';
    for (let i=0; i<count; i++) {
      const length = Math.round(size * (.4 + .6 * random()));
      const x = Math.round(2 + random() * (width - 4 - length * slant));
      const y = Math.round(2 + random() * (height - 4 - length));
      d += `M${x} ${y}l${round(length * slant)} ${length}`;
    }
    return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${width}" height="${height}">
      <path d="${d}" fill="none" stroke="#dcf6ff" stroke-width="${size / 13}" stroke-linecap="round" opacity="${opacity}"/>
    </pattern>`;
  }

  function floodlights() {
    const tower = `
      <ellipse cx="3" cy="33" rx="15" ry="5" fill="#081e30" opacity=".6"/>
      <path d="M-9 32H9M0 32V0M-12 5H12" fill="none" stroke="#0c2537" stroke-width="6"/>
      <path d="M-1 29V6" stroke="#98adb1" stroke-width="2"/>
      <rect x="-18" y="-8" width="36" height="15" rx="3" fill="#364d58" stroke="#0b2031" stroke-width="3"/>
      <path d="M-14-1H-2M2-1H14" stroke="currentColor" stroke-width="8"/>
      <path d="M-19-9H19" stroke="#abb8ad" stroke-width="3"/>`;
    return `<g data-towers="">${at(387, 364, tower)}${at(813, 364, tower)}</g>
      <g data-beams="" fill="url(#squall-pool)">
        <ellipse cx="600" cy="380" rx="485" ry="244"/>
        ${[387, 813].map(x => `
          <ellipse cx="${x}" cy="363" rx="54" ry="38" fill="url(#squall-halo)"/>
          ${at(x, 363, `<g transform="scale(${x < 600 ? 1 : -1} 1)" fill="url(#squall-beam)">
            <path d="M0-5L278-161 278-39 0 3Z M0-4L278 71 278 191 0 4Z"/>
          </g>`)}`).join('')}
        <path d="${lines.map(line => edges(line, 0, 542, 9)).join('')}" fill="none"
          stroke="#fff4c9" stroke-width="2.3" opacity=".72"/>
      </g>`;
  }

  function atmosphere() {
    return `<defs>
      ${rain('squall-far', 337, 239, 18, 14, .45, .23)}
      ${rain('squall-near', 409, 281, 10, 23, .53, .35)}
      <radialGradient id="squall-mist">
        <stop stop-color="#b6dce5" stop-opacity=".24"/>
        <stop offset="1" stop-color="#93c6dc" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="squall-pool">
        <stop stop-color="#ffe9ad" stop-opacity=".19"/>
        <stop offset=".68" stop-color="#fff3c6" stop-opacity=".13"/>
        <stop offset="1" stop-color="#fff3c6" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="squall-halo">
        <stop stop-color="#fffde1" stop-opacity=".84"/>
        <stop offset=".35" stop-color="#ffebae" stop-opacity=".42"/>
        <stop offset="1" stop-color="#ffe593" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="squall-beam">
        <stop stop-color="#fff7c0" stop-opacity=".24"/>
        <stop offset="1" stop-color="#ffe9ac" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g data-mist="" fill="url(#squall-mist)">
      <ellipse cx="111" cy="104" rx="363" ry="82"/>
      <ellipse cx="658" cy="83" rx="330" ry="80"/>
      <ellipse cx="1160" cy="384" rx="307" ry="55"/>
      <ellipse cx="140" cy="418" rx="281" ry="53"/>
      <ellipse cx="609" cy="648" rx="391" ry="89"/>
      <ellipse cx="1078" cy="719" rx="364" ry="78"/>
    </g>
    ${floodlights()}
    <g data-rain="">
      <rect x="-1450" y="-1300" width="3650" height="3060" fill="url(#squall-far)"/>
      <rect x="-1450" y="-1300" width="3650" height="3060" fill="url(#squall-near)"/>
    </g>`;
  }

  let sky;
  function paintSky(group, time, lights) {
    // Scene.district empties both groups between watches, even on restart.
    if (sky?.group !== group || !group.hasChildNodes()) {
      group.innerHTML = atmosphere();
      sky = {group, rain:group.querySelector('[data-rain]'), mist:group.querySelector('[data-mist]')};
    }
    if (sky.lights !== lights) {
      sky.lights = lights;
      group.querySelector('[data-towers]').setAttribute('color', lights ? '#fffbd5' : '#829499');
      group.querySelector('[data-beams]').setAttribute('display', lights ? 'inline' : 'none');
      sky.mist.setAttribute('opacity', lights ? .32 : 1);
      sky.rain.setAttribute('opacity', lights ? .6 : 1);
    }
    if (sky.time === time) return;
    sky.time = time;
    const drift = (node, x, y) => node.setAttribute('transform', `translate(${round(x)} ${round(y)})`);
    drift(sky.mist, 78 * Math.sin(time / 15), 8 * Math.sin(time / 11));
    drift(sky.rain.firstElementChild, time * 54 % 337, time * 120 % 239);
    drift(sky.rain.lastElementChild, time * 101 % 409, time * 190 % 281);
  }

  function gate(line, distance) {
    const {x, y, angle} = rail(line, distance);
    return at(x, y, `
      <rect x="-7" y="-24" width="14" height="48" rx="2" fill="#fff5da" stroke="#241e2e" stroke-width="3"/>
      <path d="M-6-21H6V-14L-6-8Z M-6-2L6-8V1L-6 7Z M-6 13L6 7V16L-6 22Z" fill="#da302b"/>
    `, angle * 180 / Math.PI);
  }

  function marker(line, closed) {
    // Leave the diamond unmarked. A single diagonal can close independently.
    const diagonal = line === 'AD' || line === 'BC';
    const track = diagonal ? edges(line, 140, 231, 15) + edges(line, 311, 402, 15)
                           : edges(line, 140, 402, 15);
    const position = diagonal ? (line === 'AD' ? 179 : 363) : 271;
    const {x, y} = rail(line, position);
    const ink = closed ? '#fff9e2' : '#242634';
    const icon = closed
      ? '<path d="M-55-8l16 16M-55 8l16-16" fill="none" stroke="#fff9e2" stroke-linecap="round" stroke-width="5"/>'
      : '<path d="M-47-14l14 25h-28Z" fill="#242634"/><path d="M-47-5V3m0 2v3" stroke="#ffd163" stroke-width="3.5"/>';
    const badge = `
      <rect x="-69" y="-22" width="138" height="46" rx="11" fill="#0c1e30" opacity=".8"/>
      <rect x="-66" y="-21" width="132" height="41" rx="9" stroke="#fff3cd" stroke-width="2.5"
        fill="${closed ? '#b42830' : '#ffca50'}"/>
      ${icon}
      <path d="M18-13V12" stroke="${ink}" stroke-width="2" opacity=".5"/>
      <g text-anchor="middle" fill="${ink}" font-size="21" font-weight="850">
        <text x="-8" y="7">${line[0]}–${line[1]}</text>
        <text x="42" y="7" data-count="" style="font-variant-numeric:tabular-nums"></text>
      </g>`;
    return `<g data-line="${line}" data-state="${closed ? 'closed' : 'warning'}">
      <title></title>
      <path d="${track}" fill="none" stroke="${closed ? '#fff2d6' : '#262737'}" stroke-width="5"/>
      <path d="${track}" fill="none" stroke="${closed ? '#e42e2e' : '#ffc43e'}" stroke-width="5" stroke-dasharray="10 7"/>
      ${closed ? [166, 376].filter(d => Math.abs(d - position) > 80).map(d => gate(line, d)).join('') : ''}
      ${at(x, y, badge)}
    </g>`;
  }

  let markerStamp = '';
  function paintBarriers(group, now, closures) {
    const notices = new Map();
    for (const c of closures) {
      if (now < c.start - 8 || now >= c.end) continue;
      for (const line of c.line === 'X' ? ['AD', 'BC'] : [c.line]) {
        const previous = notices.get(line);
        if (!previous || c.start < previous.start) notices.set(line, c);
      }
    }
    if (!notices.size) {
      if (group.hasChildNodes()) group.replaceChildren();
      return;
    }
    const visible = lines.filter(line => notices.has(line));
    const closed = line => now >= notices.get(line).start;
    const stamp = visible.map(line => line + (closed(line) ? '!' : '?')).join('');
    if (!group.hasChildNodes() || markerStamp !== stamp) {
      group.innerHTML = visible.map(line => marker(line, closed(line))).join('');
      markerStamp = stamp;
    }
    visible.forEach((line, i) => {
      const c = notices.get(line);
      const seconds = Math.ceil((closed(line) ? c.end : c.start) - now);
      const node = group.children[i];
      const count = node.querySelector('[data-count]');
      const title = node.querySelector('title');
      const label = `${line[0]} to ${line[1]} both ways · ${c.reason} · ${closed(line) ? 'Opens' : 'Closes'} in ${seconds}s`;
      if (count.textContent !== seconds + 's') count.textContent = seconds + 's';
      if (title.textContent !== label) title.textContent = label;
    });
  }

  window.BreakwaterWeather = function({now, closures=[], lights=false, reduced=false}) {
    paintSky(document.getElementById('weather'), reduced ? 0 : now, lights);
    paintBarriers(document.getElementById('barriers'), now, closures);
  };
  // Only the three moving layers need updating between timetable paints.
  window.BreakwaterWeather.move = now => {
    if(sky?.group.hasChildNodes())paintSky(sky.group,now,sky.lights);
  };
})();
