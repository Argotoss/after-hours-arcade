/* The Glass Canary. Each plate owns its paint servers, including in side-by-side views. */
(() => {
  'use strict';
  let serial = 0;
  const ink = '#25192a', bronze = '#87401b', gold = '#ffcb57', light = '#fff6bc';
  const path = (d, fill, stroke = 'none', width = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const line = (d, stroke, width = 1) => path(d, 'none', stroke, width);
  const disk = (x, y, r, fill, stroke = 'none', width = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');

  const glint = (x, y, r) =>
    `<g transform="translate(${x} ${y}) scale(${r / 10})">` +
    path('M0 -13L2 -2L10 0L2 2L0 13L-2 2L-10 0L-2 -2Z', '#fffce1') + '</g>';

  function radiance(paint) {
    return `<g transform="translate(205 155) scale(1 .78)" fill="${gold}">
      <circle r="186" fill="${paint('glow')}"/>
      <g fill="none" stroke="${gold}" opacity=".46">
        <path d="M75 132A152 152 0 1 1 132 75M-146 0A146 146 0 1 1 146 0"/>
      </g>
      ${repeat(41, i => {
        const major = i % 4 === 0;
        const y = major ? 184 : i % 2 ? 157 : 171;
        return `<g transform="rotate(${6 * i - 120})" opacity="${major ? .72 : .34}">
          <path d="M-1.8 -64L0 -${y}L1.8 -64Z"/>
          ${major ? '<path d="M0 -173L-3 -165L0 -157L3 -165Z"/>' : ''}
        </g>`;
      })}
    </g>` + glint(77, 78, 6) + glint(351, 150, 7);
  }

  function tail(paint) {
    return path('M157 162L36 276L73 262L184 197Z', paint('glass'), gold, 2) +
      path('M36 276L119 203L74 252Z', '#ffed90') +
      path('M74 252L184 197L73 262Z', '#a53b15') +
      path('M74 252L122 198L160 186Z', '#f27814') +
      path('M144 163L21 254L60 249L173 190Z', paint('glass'), ink, 3) +
      path('M21 254L61 240L141 182L60 249Z', '#ffbb28', gold) +
      path('M60 249L141 182L173 190Z', '#b54813') +
      line('M32 250L140 185M63 247L133 209', light, 1.5) +
      path('M151 150L14 232L55 230L160 192Z', '#e87c17', gold, 2) +
      path('M14 232L64 210L151 150Z', light) +
      path('M19 231L64 210L122 193L54 229Z', '#ffd249') +
      path('M64 210L151 150L122 193Z', '#ffae12') +
      line('M54 229L64 210L92 197M74 222L84 204M93 215L107 194', bronze, 1.3);
  }

  function perch(paint, original) {
    const metal = paint('metal');
    const finial = path('M80 -6H98L115 0L98 6H80Z', metal, gold, 1.3) +
      path('M89 -9H94V9H89ZM80 -8H84V8H80Z', metal, bronze) +
      path('M94 0L100 -4L111 0Z', light);
    const claw = 'M-15 8Q-15 -1 -4 -1H9Q20 -1 16 11M-1 -1Q6 -1 4 11';
    const ring = original ? `<g transform="translate(241 247) rotate(-14)">` +
      path('M-12 -8Q0 -11 12 -8V8Q0 11 -12 8Z', paint('cobalt'), ink, 3) +
      line('M-12 -8Q0 -5 12 -8M-12 8Q0 11 12 8', light, 2.2) +
      path('M-8 -6L-3 -6L-6 7H-8Z', '#85dafa') +
      path('M4 -4L8 1L4 6L0 1Z', '#2454f8', '#8ccfff', 1.2) + '</g>' : '';
    return `<g transform="translate(226 271)">` +
      path('M-44 4L-33 13H-21L-15 21H-9L0 36L9 21H15L21 13H33L44 4Z', metal, gold, 1.3) +
      path('M-28 6L-14 11L0 33L14 11L28 6Z', ink, bronze, 1.5) +
      line('M-13 8L0 27L13 8M-6 7L0 18L6 7', gold, 2) +
      path('M-86 -6H86V6H-86Z', metal, bronze, 1.5) +
      line('M-82 -3H82', light, 1.4) +
      finial + `<g transform="scale(-1 1)">${finial}</g></g>` +
      path('M196 214L187 234L198 265H206L199 235L215 216ZM239 217L232 235L242 265H251L245 235L254 217Z', paint('glass'), gold, 2) +
      path('M187 234L199 235L205 263ZM232 235L245 235L250 263Z', '#d06517') +
      line('M191 234L202 264M237 235L246 264', light, 2.3) +
      ring +
      [201, 246].map(x => `<g transform="translate(${x} 264)">` +
        line(claw, ink, 7) + line(claw, gold, 4.5) +
        line('M-14 5Q-12 0 -7 0M0 0L3 3M10 0Q16 0 16 6', light, 2) + '</g>').join('');
  }

  function plumage(paint) {
    const body = 'M113 185Q142 143 182 128C207 117 221 103 229 74C235 49 251 35 273 33Q302 30 319 59L317 90Q302 103 305 132C310 168 295 199 265 217Q233 238 192 229Q151 221 113 185Z';
    return path(body, paint('glass'), ink, 5) +
      // The deep cuts in the belly refract back up into the bright breast.
      path('M113 185L169 157L192 229Q151 221 113 185Z', '#ae4219') +
      path('M138 193L174 182L192 229Z', '#df6113') +
      path('M192 229L174 182L226 213Z', '#ffbc23') +
      path('M192 229L226 213L265 217Q233 238 192 229Z', '#f28217') +
      path('M192 229L232 223L265 217Q233 238 192 229Z', '#ffe679') +
      path('M226 213L276 193L265 217Z', '#e64b10') +
      path('M265 217L276 193L301 166Q292 200 265 217Z', '#ffc31a') +
      path('M276 193L285 145L302 164Z', '#fff99c') +
      path('M285 145L305 132L302 164Z', '#ffd838') +
      path('M269 121L302 110L285 145Z', '#ffdc35') +
      path('M285 145L302 110L305 132Z', light) +
      path('M269 121L285 145L276 193L239 134Z', '#fc9a10') +
      path('M255 108L304 98L269 121Z', '#ed7813') +
      path('M182 128C207 117 221 103 229 74L236 101L216 130Z', '#ffe674') +
      path('M182 128L236 101L209 143Z', '#efa011') +
      path('M273 33Q302 30 319 59L291 44L257 54Z', light) +
      path('M229 74C235 49 251 35 273 33L257 54Z', '#ffffca') +
      path('M229 74L257 54L244 86Z', '#ffc125') +
      path('M257 54L291 44L244 86Z', '#ffe763') +
      path('M229 74L244 86L236 101Z', '#f28b10') +
      path('M244 86L266 71L284 80L254 108L236 101Z', '#fa9f0e') +
      path('M254 108L284 80L307 90L269 104Z', '#ffce30') +
      path('M284 80L315 76L307 90Z', '#fff27a') +
      line('M244 86L257 54L291 44M287 143L302 110M276 193L285 145M192 229L226 213', '#fff59c', 1.4) +
      path('M155 204L174 190L220 222L192 227Z M234 100L242 78L249 95Z', paint('hatch')) +
      line(body, '#ffdc6b', 2.3) +
      line('M211 109Q224 95 230 73C236 49 251 36 273 34Q290 32 301 41M304 129Q310 169 288 194', '#fffde2', 3.2);
  }

  function wing(paint) {
    // Overlapping primaries, with each vane split along a polished ridge.
    const edge = 'M226 121Q188 98 133 145L65 211Q145 214 197 187Z';
    return path(edge, '#943614', ink, 4) +
      path('M65 211L156 163L191 175Q145 214 65 211Z', '#d96313') +
      path('M65 211L155 164L134 191Z', '#ffce2a') +
      path('M65 211L134 191L159 191Q114 211 65 211Z', '#ff9d0c') +
      path('M85 210L133 195L150 196Z', paint('hatch')) +
      line('M66 211L134 191L163 181M133 191L149 191', light, 1.7) +
      path('M80 194L133 145L195 132C171 175 139 190 80 194Z', '#f99913', bronze, 2.5) +
      path('M80 194L133 145L153 148Z', '#ffe765') +
      path('M80 194L153 148L129 179Z', '#ffbc19') +
      path('M129 179L153 148L179 143L150 173Z', '#dd6214') +
      line('M81 194L153 148L175 143M99 192L134 176L152 152', light, 2) +
      path('M113 165Q179 89 226 121L180 136Q151 160 113 165Z', paint('glass'), bronze, 2) +
      path('M113 165Q174 99 207 115L164 133Z', '#fff195') +
      path('M113 165L164 133L177 133L147 155Z', '#ffbd16') +
      line('M115 164L164 133L189 126M99 180L89 194M115 180L105 190M126 176L117 187', '#fff5a0', 1.6) +
      line('M65 211Q120 215 174 196M112 165Q159 113 192 114', gold, 2.2);
  }

  function movement(paint, original) {
    const metal = paint('metal');
    function wheel(x, y, size, teeth, angle) {
      return `<g transform="translate(${x} ${y}) scale(${size}) rotate(${angle})">` +
        repeat(teeth, i => `<path transform="rotate(${i * 360 / teeth})"
          d="M-4.6 -29L-3.3 -36H3.3L4.6 -29Z" fill="${gold}"/>`) +
        disk(0, 0, 27.5, 'none', metal, 7.5) +
        disk(0, 0, 26, 'none', light, 1.25) +
        repeat(6, i => `<path transform="rotate(${60 * i})"
          d="M-4 -5L-2.2 -17L-5 -25H5L2.2 -17L4 -5Z" fill="${gold}"/>`) +
        disk(0, 0, 11, metal, bronze, 1.5) +
        disk(0, 0, 7.4, paint('ruby'), ink, 1.6) +
        disk(-2.2, -2.7, 2.2, '#fffade') + '</g>';
    }
    const caseEdge = 'M166 155A44 44 0 0 1 212 111' +
      (original ? 'L260 116C283 118 280 146 283 166' : 'Q243 112 277 164') +
      'Q296 200 260 207L204 199A44 44 0 0 1 166 155Z';
    return path(caseEdge, '#4d261f', bronze, 8) +
      path(caseEdge, paint('well'), metal, 5) +
      line(caseEdge, light, 1) +
      disk(210, 155, 39, 'none', '#9d5924', 1.4) +
      disk(210, 155, 18, 'none', bronze, 1.5) +
      disk(258, 181, 22.5, 'none', '#c98432', 1.3) +
      (original ?
        line('M224 118L259 122L277 152L274 162M239 164L253 139L264 130', gold, 2) +
        wheel(261, 139, .47, 10, 9) +
        path('M258 139L277 149L275 155L259 142Z', metal, bronze) +
        disk(275, 152, 3.4, paint('ruby'), light) : '') +
      wheel(210, 155, 1, 16, 5) + wheel(258, 181, .55, 10, 10) +
      path('M203 196L223 187L237 199Z', metal, bronze) +
      disk(222, 193, 3.5, ink, gold) + line('M221 194L223 192', light, 1.3) +
      `<g opacity=".17">` +
        path('M172 145Q181 116 207 116L234 125L183 166ZM229 178L252 142L261 151L233 185Z', '#fff7b2') +
      '</g>' + line('M169 146Q176 118 203 113', '#ffffce', 2.6);
  }

  function song(paint) {
    return path('M310 59L323 62L320 73L330 78L315 91L304 76Z', '#5a2418') +
      path('M309 60Q332 36 358 34L316 72Z', paint('metal'), gold, 2.2) +
      path('M309 60Q332 36 358 34L324 55Z', '#fff39a') +
      path('M316 72L324 55L354 37Z', '#c25815') +
      line('M315 70L357 34', light, 1.8) +
      path('M322 55Q324 51 331 50Q326 56 322 55Z', bronze) +
      path('M313 77L358 67Q343 86 315 91Z', paint('metal'), gold, 2) +
      path('M313 77L358 67L323 83Z', '#fff397') +
      path('M323 83L358 67Q337 85 315 91Z', '#da7216') +
      line('M314 78L358 67', light, 2.2) +
      path('M245 82Q268 48 292 49L312 60L300 78L276 78Z', '#df7918') +
      path('M252 78Q268 58 287 54L279 69Z', '#fff4a8') +
      path('M248 87Q274 91 286 77L298 80Q275 103 248 87Z', '#cf5c0d') +
      path('M252 93Q271 100 294 86Q270 107 252 93Z', '#fff08e') +
      line('M264 102Q283 98 296 88M273 106L294 96', light, 1.4) +
      disk(292, 66, 16.4, paint('metal'), bronze, 1.8) +
      disk(292, 66, 12.8, '#101327', '#fff098', 1.5) +
      path('M282 68Q288 77 301 69Q295 78 287 75Z', '#468980') +
      disk(296, 61.5, 4, '#fffce9') + disk(287, 68, 1.5, light) +
      path('M359 48L378 30L374 39ZM364 52L390 45L388 50ZM361 57L382 60L386 65Z', gold) +
      glint(256, 43, 9) + glint(160, 131, 7) + glint(293, 172, 8);
  }

  window.TrialCanary = function (original = false) {
    const id = 'trial-canary-' + (++serial) + '-';
    const paint = name => `url(#${id}${name})`;
    const cobalt = original ? `<linearGradient id="${id}cobalt">
      <stop stop-color="#0e259a"/><stop offset=".25" stop-color="#299dff"/>
      <stop offset=".46" stop-color="#135cff"/><stop offset=".84" stop-color="#152ab8"/>
      <stop offset="1" stop-color="#3d7dff"/>
    </linearGradient>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 400 320" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        ${cobalt}
        <pattern id="${id}hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <path d="M1 0V4" stroke="#81260e" stroke-width="1.25" opacity=".58"/>
        </pattern>
        <radialGradient id="${id}ruby" cx=".35" cy=".28" r=".75">
          <stop stop-color="#ffb16c"/><stop offset=".46" stop-color="#ee3b19"/>
          <stop offset=".81" stop-color="#9d1223"/><stop offset="1" stop-color="#ff5833"/>
        </radialGradient>
        <linearGradient id="${id}well" x2=".28" y2="1">
          <stop stop-color="#401628"/><stop offset=".58" stop-color="#10202b"/>
          <stop offset="1" stop-color="#872619"/>
        </linearGradient>
        <radialGradient id="${id}glow">
          <stop stop-color="#ffac29" stop-opacity=".42"/>
          <stop offset=".76" stop-color="#ffaa1a" stop-opacity=".1"/>
          <stop offset="1" stop-color="#ff9f14" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${id}glass" x2=".28" y2="1">
          <stop stop-color="#fffad5"/><stop offset=".29" stop-color="#ffe358"/>
          <stop offset=".64" stop-color="#ff9e14"/><stop offset=".87" stop-color="#c54b0d"/>
          <stop offset="1" stop-color="#ffcd5e"/>
        </linearGradient>
        <linearGradient id="${id}metal" x2="0" y2="1">
          <stop stop-color="#bc7126"/><stop offset=".24" stop-color="#fff7bf"/>
          <stop offset=".53" stop-color="#eaa634"/><stop offset=".81" stop-color="#8d481b"/>
          <stop offset="1" stop-color="#ffcf54"/>
        </linearGradient>
      </defs>` +
      radiance(paint) +
      tail(paint) +
      perch(paint, original) +
      plumage(paint) +
      wing(paint) +
      movement(paint, original) +
      song(paint) +
      '</svg>';
  };
})();
