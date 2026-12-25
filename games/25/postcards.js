/* Signal Yard · one souvenir for each campaign shift, in timetable order. */
(() => {
  'use strict';

  const paper = '#fff2ca', gold = '#ffcb62', red = '#d54730', ink = '#12383d';
  const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
  const line = (stroke, width, d) =>
    `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
  const disc = (fill, x, y, r) => `<circle fill="${fill}" cx="${x}" cy="${y}" r="${r}"/>`;
  const at = (x, y, scale, shape) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">${shape}</g>`;
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');

  // Two shades of paper flecks tile over the print without a noise filter.
  function card(index, title, caption, description, top, horizon, scene) {
    const id = 'pc' + index;
    const sheet = 'M0 0H360V160H0Z';
    const art = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 160" role="img" aria-label="${description}">
      <defs>
        <linearGradient id="${id}sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="104">
          <stop stop-color="${top}"/><stop offset="1" stop-color="${horizon}"/>
        </linearGradient>
        <pattern id="${id}paper" width="31" height="23" patternUnits="userSpaceOnUse">
          <path fill="#fff5da" opacity=".14" d="M1 4h3l-2 .6zM17 7h1v.8h-1zM23 18l4-.3-3 1zM6 13l1-1v1zM14 21h2v.6h-2z"/>
          <path fill="#352925" opacity=".1" d="M8 1h2l-1 1zM28 10l2-.5v.8zM13 16h3l-2 .7zM20 3h1v.7h-1zM2 19h2v.5H2z"/>
        </pattern>
      </defs>
      ${path('url(#' + id + 'sky)', sheet)}${scene}${path('url(#' + id + 'paper)', sheet)}
    </svg>`;
    return { title, caption, art };
  }

  const gulls = color => path(color,
    'M0 3Q6 1 11 5Q15 0 24 0Q15 2 11 8Q7 4 0 3M25 11Q29 9 32 12Q35 8 41 9Q36 10 32 14Q29 11 25 11');
  const pine = color => path(color,
    'M-1 0v-7l-11 2 7-10-5 2 7-11-4 2 5-10-3 2 5-15 5 15-3-2 6 11-5-3 7 11-5-2 7 10-11-2v7Z');
  const grove = (color, trees) => trees.map(([x, y, size]) => at(x, y, size, pine(color))).join('');
  const cottage = (wall, roof, side, panes) =>
    path(wall, 'M0 0v-10l7-7 7 7V0Z') +
    path(side, 'M14 0v-10h18V0Z') +
    path(roof, 'M-2-9l9-10h18l3 3v-6h3v10l3 3H13l-6-7-6 7Z') +
    path(panes, 'M3-7h3v4H3zM9-7h3v7H9zM17-7h3v4h-3zM24-7h3v4h-3z');

  // Side elevations use the running surface as their origin.
  function railcar(body, band, glass) {
    return path(ink, 'M0-3h69v2H0zM4-5h11v5H4zM53-5h11v5H53z') +
      path(body, 'M1-3v-10q0-4 5-4h52q5 0 8 5l3 6v3Z') +
      path(band, 'M1-14h63l4 7H1z') +
      path(ink, 'M1-14q0-4 5-4h52q4 0 6 4ZM10-18v-2h10v2zm27 0v-2h9v2z') +
      repeat(8, i => path(glass, `M${4 + i * 6.5}-13h5v5h-5z`)) +
      path(glass, 'M57-13h6l2 5h-8Z') +
      path(gold, 'M3-6h62v1H3zM65-7h3v3h-3z');
  }

  const seaford = card(0, 'Seaford at Seven',
    'The gulls know the sound of the ice van. They get to the quay before it does.',
    'A scarlet train rounds the headland above fishing boats and a striped lighthouse at sunrise.',
    '#ed8760', '#ffe49a',
    disc('#fff4bb', 222, 48, 34) +
    path('#ffd795', 'M0 22h50q8-10 20-6 16-18 37-1 12-2 18 5l38 3H0ZM150 42h35l26 2h-84ZM250 29l29-3q9-9 23-5 20-12 37 2l21-2v8Z') +
    path('#dc8060', 'M0 76l54-17 55 5 30-10 40 14 46 7 22-3 46-17 67 5v41H0Z') +
    path('#7b8072', 'M0 79l57-8 39 5 43-8 36 7 24 6h-8l-24 3H0ZM242 82l20-8 48-8 50-16v35Z') +
    path('#51b7ac', 'M0 81H360V160H0Z') +
    path('#ffe5a0', 'M183 82h80l-39 3 19 1-3 2-38 1 20-3-32-1ZM210 91h39l-23 2H197ZM183 97h55l-7 2-39 1ZM204 104l25-2 21 2-34 2ZM180 111l40-3 9 2-13 2ZM203 117h46l-17 3h-37ZM175 126l41-4 12 2-10 3Z') +
    path('#1e8686', 'M0 89l163-2-64 8 77-1-32 6-84 6 33 3 66-4-22 8 48-1-19 9 29 1-32 12 89-5 108-22v53H0ZM360 89l-88 1 31 4-50 6 51-2-28 4 84 1Z') +
    path('#28585b', 'M235 85l24-4 12-9 27-1 9-9 16-1 12-7 25-2v37l-67 3 14-4Z') +
    path('#e6ab60', 'M258 82l13-10 27-1 10-9 15-1-16 7-1 9-16-2-13 5Z') +
    at(301, 73, .85, cottage(paper, red, '#ba7446', ink)) +
    path(paper, 'M277 74l5-36h10l4 36Z') +
    path(red, 'M278 66l2-11h14l1 11ZM281 47l1-9h10l1 9Z') +
    path('#a95238', 'M289 39h3l4 35h-6Z') +
    path(ink, 'M278 38h18v3h-18zM281 37v-9l6-6 6 6v9h-2v-7h-8v7zM286 23v-5h2v5zM284 70v-6h3v6zM285 54v-4h2v4z') +
    path(gold, 'M283 30h8v6h-8Z') +
    path('#245154', 'M0 65l29-6 31 9 43 2 14 11 14 2 8 7 18 3-32 3-21 7-56 4-48 18Z') +
    path('#efb364', 'M0 78h103l14 3-13 7-4 10-9-13-11 13-27 4 10-15-47 11Z') +
    grove(ink, [[5, 72, 1.7], [25, 72, 1.3], [38, 74, .94], [56, 70, .75]]) +
    path(ink, 'M0 74h110v4H0Z') +
    at(-14, 74, .87, railcar(red, paper, ink)) +
    at(48, 74, .87, railcar(red, paper, ink)) +
    at(126, 28, .9, gulls(ink)) + at(247, 13, .52, gulls(ink)) +
    at(173, 60, .4, gulls(ink)) +
    path('#28585b', 'M136 104h33l-6 5h-22ZM151 103V76h1v27Z') +
    path(paper, 'M149 81v20h-13ZM154 87l10 14h-10Z') +
    path('#13565d', 'M198 141l59-8 58 2-5 4-38 2 11 2-61 4-28-2 26-2Z') +
    line(ink, 1.1, 'M214 126l40-66 32 64M254 64l-1 65') +
    path('#b7382c', 'M251 67l-33 53 33-5Z') +
    path('#f27641', 'M248 79l-15 38 18-2Z') +
    path(paper, 'M257 77l25 42-25-3Z') +
    path(ink, 'M207 122q32 8 87-1l-11 14q-35 6-61 0Z') +
    path(red, 'M216 129q39 5 74-3l-4 5q-35 7-65 2Z') +
    path(paper, 'M204 136l28 3-25 1-10-3ZM270 139l37-5-11 4ZM104 120l42-4-21 4ZM306 116l41-6-21 5Z') +
    path(ink, 'M0 98l27-7 12 7 8-2 23 23 26 1 18 14 18-1 21 16 24 3 16 8H0ZM315 160l14-17 7 1 12-15 12-2v33Z') +
    path('#43847b', 'M0 98l27-7 12 7-15-2-7 8ZM48 103l22 16 26 1 8 7-44-2ZM115 137l17-4 21 16-33-10Z') +
    path('#f2ae4e', 'M29 126l11 6-3-18 7 13 3-9 1 16 9-6-11 13ZM81 143l8 3-2-10 7 12 7-3-8 8Z')
  );

  const quarry = card(1, 'The Quarry Bell',
    'One bell calls the day gang to work. Three more answer from the walls of the cutting.',
    'A quarry cableway carries a bucket above a freight train between tiers of sunlit rock.',
    '#579a9f', '#f7d68c',
    path(paper, 'M0 29l90-6q20-29 48-10 24-3 39 9l42 3-72 4ZM197 48l27-3q8-7 21-4 20-18 39 0l44 3-63 4Z') +
    path('#c79357', 'M0 84l92-37 33 1 10-6 30 4 42 21 34-10 45 4 74-20v92H0Z') +
    path('#967250', 'M98 82l69-21 22 1 19 10 25-4 62-4-36 17-44 3-15 11-102 5Z') +
    path('#eab05c', 'M0 0h61l18 13 28 3 7 19 21 3 9 18 19 3 8 18 16 4 5 24-72 19L0 110Z') +
    path('#b45836', 'M11 0h50l18 13-20 1-8 8-2 9-19 5 56-3 15-12 13 14-24 5-6 10-16 4 24 6 42-8 4-12 7-2 9 18-22 6-12 13 61 2-43 7-15 17-68 1Z') +
    path('#ffcf78', 'M64 16h43l4 9-15-6ZM108 37l27 1-6 17-4-12-18 7 6-9ZM125 61l38-2 8 18-15-13-8 7 1-7ZM141 83l46-2 5 24-14-17-12 10 4-11Z') +
    path('#693f35', 'M0 0h24l12 15-4 16 17 2 7 16-7 6 20 1 8 15 9 1 5 9 22 3-9 23-25 8L0 121Z') +
    path('#ce7341', 'M12 2l12-2 12 15-4 16-11-8ZM25 35l24-2 7 16-22-9-7 7ZM50 60l19-4 8 15-11-9-8 7ZM77 81l36 3-9 23-6-16Z') +
    path('#295054', 'M0 63l37-1 16 18-23-8 31 15 32 3 19 17 23 6 10 21L0 160ZM180 142l46-43 44-6 16-21 19 1 20-26 35-5v118Z') +
    path('#af6339', 'M239 100l31-7 16-21 19 1 20-26 35-5-12 16-21-3-5 21-18 11-18-1-6 15Z') +
    line(ink, 1.6, 'M-5 13Q163 79 296 11L370 28M-4 17Q162 84 296 15L370 32') +
    path(ink, 'M265 89l24-76h9l22 76h-7l-20-64-21 64ZM281 11h24v6h-24zM282 41h24v4h-24zM275 65h38v4h-38z') +
    line(ink, 2.4, 'M283 42l22 23-34 21M302 42l-24 23 36 22') +
    disc(ink, 293, 10, 7) + disc('#e9bb60', 293, 10, 3) +
    path(ink, 'M186 43h14v4h-14zM191 46h3v8l11 6-1 3-12-7-10 7-2-2 11-7zM178 59h29l-4 13h-21Z') +
    path(red, 'M180 61h24l-3 8h-18Z') + path(gold, 'M180 61h24l-1 2h-22Z') +
    path(paper, 'M216 81q-4-7-13-5-9-5-19-2-12-9-22-5-15-7-27 0 10 5 22 3 8 7 22 5 11 5 19 2Z') +
    path('#efa85a', 'M92 141l54-18 105-13-25 14-41 8 4 6 21 2-34 8-1 12H91Z') +
    path(ink, 'M0 106h321v6H0ZM106 110h6v45h-6zm48 0h6v50h-6zm48 0h6v50h-6zm48 0h6v45h-6z') +
    repeat(3, i => at(109 + 48 * i, 111, 1, line(ink, 3, 'M0 0l48 42M48 0 0 42'))) +
    line('#eea049', 1.6, 'M35 107h243') +
    repeat(4, i => at(61 + i * 31, 106, 1,
      path(ink, 'M0-15h4l4-4 7 2 4-3 5 5h5L25-4H4ZM2-5h26v2H2Z') +
      path('#ab4931', 'M2-13h25l-3 8H5Z') +
      path('#efa85a', 'M2-13h25v2H3ZM7-10h2v4H7zm12 0h2v4h-2z') +
      disc(ink, 7, -2.5, 2.5) + disc(ink, 22, -2.5, 2.5))) +
    path(ink, 'M182 103V88h-2v-3h19v3h-2v3h16v-8h-2v-3h10v3h-2v8h4v9h4v3Z') +
    path(gold, 'M185 89h8v6h-8zm15 4h17v2h-17z') +
    repeat(3, i => disc(ink, 190 + i * 12, 102, 4)) +
    path(ink, 'M0 107l42 3 34 8 8 14 24 5 16 13 34 10H0ZM360 73l-22 9-4 18-37-4-29 20-9 13-22 4-26 27H360Z') +
    path('#b45836', 'M0 121l42-11 34 8 8 14-28-12-8 5ZM260 129l37-33 37 4-28 4-23 14 5-8ZM240 136l23-6-5 9-34 10Z')
  );

  const snow = '#fff6db', spruce = '#0c4045';
  const pinewood = card(2, 'Post for Pinewood',
    'By the time the morning post gets through, the fox has crossed the line twice.',
    'A red mail train passes through snowbound firs above a fox on the riverbank.',
    '#69b4c3', '#ffe6ad',
    disc(snow, 112, 36, 25) +
    path('#99c9c6', 'M28 80L99 37l27 17 42-38 19 18 12-6 68 45v28H28Z') +
    path(snow, 'M73 53l26-16 27 17-28-8-7 8 2-7ZM124 56l44-40 19 18 12-6 34 23-32-14-2 7-14-3-18-15-9 20-2-9Z') +
    path('#4c9597', 'M0 35l71 25 61 11 67-22 55 11 54-22 52 3v80H0Z') +
    grove('#4c9597', [[63, 66, .7], [74, 66, .48], [93, 70, .5], [119, 77, .44],
      [149, 73, .5], [161, 67, .57], [195, 59, .64], [221, 64, .5], [238, 66, .62]]) +
    path('#c0dfd4', 'M0 72Q117 91 206 57L160 79l-42 9 121-4 121-21v84H0Z') +
    grove('#20676b', [[44, 106, 1.8], [66, 104, 1.22], [83, 106, .9], [104, 106, .7],
      [172, 103, 1.02], [192, 106, 1.34], [212, 107, .92], [230, 107, 1.65],
      [252, 107, 2.2], [278, 107, 1.65], [297, 107, 2.25], [337, 107, 2.6]]) +
    path(snow, 'M0 99q64 12 135 9t117-10l108 3v59H0Z') +
    path('#90c8c9', 'M0 113h257l-139 10 55 3-81 5 38 3-73 18 153-5 77-6 73-25v44H0Z') +
    path(spruce, 'M5 108h285v4H5Z') +
    at(23, 108, 1.35, railcar('#97372c', gold, spruce)) +
    at(119, 108, 1.35, railcar(red, paper, spruce)) +
    path('#ae3828', 'M126 86h37v18h-37Z') +
    path(gold, 'M128 88h33v2h-33zm0 12h33v1h-33zM135 92h12v6h-12Z') +
    path(spruce, 'M135 92l6 3 6-3-6 5Z') +
    path(snow, 'M201 105q9-10 14-4 11-2 12 4 9-1 14 4h-28l-27-1Z') +
    grove(spruce, [[-7, 136, 3.9], [38, 133, 2.82], [66, 129, 1.87],
      [274, 128, 2.19], [303, 123, 3.55], [338, 127, 2.87], [355, 139, 4.12]]) +
    path('#97caca', 'M20 68l18-29 12 20-12-10ZM17 95l20-20 18 19-17-10ZM55 93l11-19 9 17-9-9ZM280 50l23-34 22 35-22-20ZM271 77l33-32 19 28-23-15ZM318 72l20-31 16 28-19-13Z') +
    path(snow, 'M0 126q58-10 105 3l-44 9q100 10 161-4t138-10v36H0Z') +
    path('#90c8c9', 'M0 138l61-1-40 7 47 4-68 5ZM154 152l99-15 58-3-52 8 31 1-65 3ZM360 148l-68 8 68-1Z') +
    path('#ce4925', 'M253 136l-13-5 5-2-1-8 6 6 5-4v7q14-3 20 2 9 5 20-5-3 14-20 11l-2 4h-3l1-6-12 1-2 6h-3Z') +
    path(spruce, 'M244 121l4 4-3 1ZM241 130l3 2-4-1ZM254 140h3v3h-3zm16-1h4l-1 3h-3Z') +
    path(snow, 'M286 132l10-6-5 9ZM245 133l9 2 2 4Z') +
    disc(spruce, 248, 130, 1) +
    path('#69aab7', 'M281 144l5-1-2 2ZM290 147l5-1-2 2ZM301 146l5-1-2 2ZM311 149l6-1-3 2ZM322 148l5-1-2 2Z') +
    path(spruce, 'M0 145l27-5 31 13 73 7H0ZM309 160l26-7 12-10 13-1v18Z')
  );

  const tile = '#b94329', shadow = '#276764', straw = '#eab95b';
  const millbrook = card(3, 'Millbrook Market',
    'When the mill wheel gets going, even the strawberries on the nearest stall get a wash.',
    'Striped market awnings, a watermill and a passing train crowd the sunny banks of Millbrook.',
    '#349eaf', '#f9e4a0',
    path(paper, 'M0 23h21q6-10 18-8 13-20 35-1 19-3 30 9l42 3H0ZM166 39l29-4q12-14 28-7 15-24 42-12 12 4 14 13l47 6Z') +
    path('#73a369', 'M0 43q70-11 134 14 94-36 226-17v68H0Z') +
    path('#ddce60', 'M0 48q70 12 150 12l-74 8-24 15L0 81ZM149 64l90-19 69-2-73 9-24 14Z') +
    path(shadow, 'M0 60l16-9 16 5 11-4 23 14 47 4 65-10 43 2v38H0Z') +
    at(13, 69, 1.05, cottage(paper, tile, straw, ink)) +
    at(51, 72, .82, cottage(paper, tile, straw, ink)) +
    at(109, 67, .96, cottage(paper, tile, straw, ink)) +
    path(paper, 'M86 69V43h13v26Z') + path(tile, 'M83 44l9-29 10 29Z') +
    path(ink, 'M89 47h2v7h-2zm5 0h2v7h-2Z') +
    at(127, 16, .6, gulls(ink)) +
    path(ink, 'M149 74V38h3v36ZM146 40h8v6h-8Z') +
    path(red, 'M154 41l20-10 2 5-22 9Z') +
    path(paper, 'M167 34l3-1 2 5-3 1Z') +
    path('#48b3a5', 'M0 93h360v67H0Z') +
    path(shadow, 'M0 74h222v40h-21q0-30-28-30t-29 30h-11q0-30-29-30t-29 30H0Z') +
    path(straw, 'M0 76h215v4H0ZM136 113q0-27-21-30 20-1 24 16 4-16 26-16-19 6-21 30Z') +
    at(0, 74, .82, railcar(red, paper, ink)) +
    at(58, 74, .82, railcar(red, paper, ink)) +
    path('#137975', 'M0 105l104 5-28 6 81-3-11 7 55-4-14 11 39-2-24 11-47 10 63 2 47-8 95-5v25H0Z') +
    path(paper, 'M173 102h149v20H173ZM195 98V53l39-29 35 31v43Z') +
    path('#da994d', 'M261 55h71v55h-71zM199 55l35-27 28 27v7l-30-23Z') +
    path(tile, 'M187 58l46-39h77l30 39h-82l-25-30-37 30ZM285 28V12h11v18Z') +
    path(ink, 'M200 60h62v4h-62zm29-14h8v10h-8zM219 68h24v34h-24zM197 81h65v4h-65zM264 58h74v5h-74Z') +
    repeat(3, i => path(ink, `M${271 + 20 * i} 68h10v15h-10z`)) +
    path('#9fdcca', 'M159 100h49l-3 14 8 7-24 6-12-6-22 1 7-10Z') +
    path(paper, 'M156 101h40l-3 9-4-5-5 13-7-15-4 11-3-9-10 10ZM195 122l16-6 13 5 15-4 8 8h-51l-21 6Z') +
    at(231, 95, 1,
      '<circle r="26" fill="none" stroke="#573e2e" stroke-width="7"/>' +
      '<circle r="29" fill="none" stroke="#a8542d" stroke-width="2"/>' +
      repeat(12, i => `<path transform="rotate(${i * 30})" fill="#573e2e" d="M-1.6 0v-31h4V0Z"/>`) +
      disc(straw, 0, 0, 6) + disc(ink, 0, 0, 3)) +
    path(ink, 'M258 117l102-18v61H209l50-24ZM0 100l65 5 35 30 42 13 39 12H0Z') +
    path('#28765c', 'M360 0h-34q-16 4-17 17 10 8 20 5-2 12 13 14-13 9 2 16-5 9 16 15Z') +
    path('#95af51', 'M315 0q-14 3-11 13l8-5-2 9 16-7-1 7 14-7-6 18 12-5-3 11 18-11V0Z') +
    path('#ffd7aa', 'M313 8l5-3 4 5-6 3ZM327 3l6 1-3 6-5-3ZM341 15l4-3 6 4-5 5ZM345 35l8-4 5 4-4 5Z') +
    repeat(2, i => at(i ? 275 : -12, i ? 102 : 89, i ? 1.06 : 1.28,
      path(ink, 'M7 10h4v45H7zm64 0h4v45h-4zM7 36h68v15H7Z') +
      repeat(8, j => path(j % 2 ? paper : red, `M${9 + 8 * j} 0h8l${j * 2 - 6} 16v4q-5 5-10 0v-4Z`)) +
      path(straw, 'M7 37h67v3H7ZM18 30h18l-3 7H21zm26 0h18l-3 7H47Z') +
      repeat(7, j => disc(j < 4 ? red : gold, 21 + j * 6, 30 - j % 2 * 2, 3)))) +
    path(paper, 'M112 125l36 1-22 2ZM126 136l49-3-21 4ZM180 145l38-5-20 5ZM93 120l20-2-9 3ZM242 123l21-10-12 10ZM257 125l19-5-13 7Z') +
    disc(paper, 269, 110, 1.8) + disc(paper, 274, 114, 1.2) + disc(paper, 279, 111, 1)
  );

  const coal = '#112d34', brass = '#efaa39', malachite = '#167166';
  const drivingWheel = (x, y, size) => at(x, y, size,
    disc(coal, 0, 0, 20) + disc('#e4b26b', 0, 0, 18) + disc('#9f3427', 0, 0, 16.5) +
    disc(coal, 0, 0, 14) +
    repeat(10, i => `<path transform="rotate(${i * 36})" fill="#be4630" d="M-1.6 0v-15h3V0Z"/>`) +
    disc('#a33525', 0, 0, 6) + disc(gold, 0, 0, 3));

  const rally = card(4, 'Sunday in Brass',
    'Somebody has polished the brass dome so well you can count the clouds in it.',
    'A green steam locomotive with scarlet driving wheels thunders past two spectators on a summer afternoon.',
    '#117e96', '#9dd2bb',
    path('#bbdcc1', 'M0 21q17-14 40-3 28-23 51 3 23-10 42 5 15-15 33-5l31-2 23-6 7 3q-10 12-36 11-11 9-27 4-24 13-38 4-29 12-49 0-24 14-50 1L0 40Z') +
    path(paper, 'M0 0h126q21 0 24 11 15-9 31-2 10-4 22 3l20 1-18 6q-18-3-24 2-17-4-31 6-14-10-29-3-25-10-46 6-15-9-33-4-18-12-42 2ZM266 47l25-5q10-12 25-8 9-19 29-12l15 5v18Z') +
    path('#93aa52', 'M0 88l34-14 100 8 103-8 32-13 25 8 66-15v106H0Z') +
    path('#efcb66', 'M250 85l110-21v32L288 96ZM0 103l360 1v56H0Z') +
    grove('#23685a', [[300, 103, .96], [318, 105, 1.12], [332, 106, .79], [346, 103, 1.37], [359, 103, 1.58]]) +
    at(270, 15, .95, gulls(coal)) +
    path('#a45332', 'M0 104l285 18 75 29v9H0Z') +
    path(coal, 'M0 105l277 14 83 41H214L0 111ZM0 116l55 8-11 5-27-6ZM76 133l25-5 53 10-29 8ZM169 152l36-9 76 17H204Z') +
    path('#eeba6b', 'M0 106l300 47 10 5L0 108Z') +
    // The coach sides converge towards the left edge.
    path(coal, 'M0 73l89-18 11 4v56L0 105Z') +
    path('#a63525', 'M0 79l88-16v42L0 99Z') +
    path(paper, 'M0 81l86-15v24L0 92Z') +
    repeat(8, i => path(coal, `M${i * 11} ${82 - i * 1.8}l8-1v${9 + i * 1.5}h-8Z`)) +
    path(coal, 'M27 67l54-12v53l-54-4Z') +
    path(malachite, 'M31 70l47-10v42l-47-2Z') +
    path(brass, 'M34 73l41-9v2l-41 9ZM34 95l41 2v2l-41-2Z') +
    path(coal, 'M73 50l53-13 36 7v57l56-3 27 30-42 11-99-19-24-11V56l-7 1Z') +
    path(malachite, 'M83 56l44-11v53l-44-2Z') +
    path(brass, 'M76 51l51-12 17 2-68 14ZM87 60l36-9v26l-36 3Z') +
    path(coal, 'M89 62l13-3v17l-13 2ZM105 58l16-4v21l-16 1Z') +
    path('#77ada0', 'M90 63l11-3-11 12ZM106 60l13-4-13 15Z') +
    path(brass, 'M98 84h17v6H98ZM157 50v-7l4-2v-8a13 13 0 0 1 26 0v6l4 2v7Z') +
    path('#b65b29', 'M178 21q9 3 9 12v6l4 2-34 4 4-4 17-2Z') +
    path(paper, 'M163 35q-1-12 12-12l-5 5-2 7ZM159 42l22-2-17 3Z') +
    path(coal, 'M206 47l6-9V21l-5-4v-6h31v6l-5 4v19l5 4Z') +
    path(brass, 'M207 13h31v4h-31Z') +
    path('#418677', 'M214 21h5v17h-5Z') +
    path(coal, 'M126 51l104-13q36-1 45 38l-8 36-49 15-91-28Z') +
    path(malachite, 'M129 53l98-12q-23 22-14 61l-84-7Z') +
    path('#59a990', 'M131 57l87-11-8 10-79 9Z') +
    path('#0e4b45', 'M130 80l80-3 5 26-85-7Z') +
    path(brass, 'M142 51l5-1q-9 19-1 47h-5q-8-27 1-46ZM181 46l6-1q-15 21-4 55h-6q-11-32 4-54Z') +
    path(coal, 'M77 95l139 8 7 12-146-12Z') +
    path(red, 'M79 98l137 8 2 4-139-9Z') +
    path(brass, 'M118 74l90-6v2l-90 6Z') +
    drivingWheel(82, 109, .55) + drivingWheel(110, 111, .7) +
    drivingWheel(144, 114, .86) + drivingWheel(184, 118, 1) +
    line('#d79751', 5, 'M80 109L110 111 144 114 184 118 209 110') +
    line(paper, 1.5, 'M80 107L110 109 144 112 184 116 209 108') +
    disc(coal, 238, 78, 40) + disc('#52756a', 238, 78, 36) +
    disc(coal, 239, 80, 35) + disc(brass, 241, 80, 28) +
    disc('#1c4d48', 241, 80, 26) +
    path(coal, 'M221 95q21 7 42-26 8 18-11 32-20 11-31-6Z') +
    disc(coal, 241, 80, 10) + disc(brass, 241, 80, 6) +
    path(brass, 'M239 64h4v33h-4zM225 78h32v4h-32z') +
    disc(coal, 240, 46, 10) + disc(brass, 240, 46, 7) + disc(paper, 241, 45, 5) +
    path(coal, 'M201 115l78-6 3 23-75 11Z') +
    path(red, 'M201 115l78-6v19l-74 11Z') +
    path('#ff9450', 'M201 115l78-6v3l-77 7Z') +
    disc(coal, 220, 129, 10) + disc(coal, 273, 122, 9) +
    path('#689487', 'M211 128q2-12 14-6l-8 1ZM265 120q4-10 13-3l-7-1Z') +
    path(coal, 'M242 121h12v8h-3v11l-5 4-6-4v-5l5 2 1-9h-4Z') +
    path(paper, 'M2 122q26-7 41 2 20-6 29 5 22-3 32 10 24-3 29 9l38 12H0Z') +
    path(coal, 'M286 160l9-15 9-3-9-13 3-2 14 12 9 6 1 15ZM328 160l-2-29-10-16 4-2 12 11 11-1 10-12 5 1-10 21 5 27Z') +
    disc(coal, 312, 135, 6) + disc(coal, 337, 115, 8) +
    path(red, 'M325 112l5-2 2-5h11l3 5 4 2ZM297 127l-12-19 17 4-8 4 5 10Z')
  );

  const plum = '#382f40', dusk = '#965047', amber = '#ffae48';
  const supper = card(5, 'The Supper Train',
    'A basket on each arm, the guard brings the smell of hot pastry all the way to Quarry.',
    'A guard carries two baskets under the platform clock as a train draws in at sunset.',
    '#d25448', '#ffce67',
    disc('#fff09a', 192, 68, 34) +
    path('#ffae60', 'M100 48l69-4 28 4ZM206 26l41-4 113-2v7ZM223 57l99-9 38 6ZM117 64l75-3-27 4Z') +
    path('#d57743', 'M0 76l77-21 56 13 47 19 46-8 48-23 86-17v71H0Z') +
    path(dusk, 'M0 67l35-10 52 16 32-3 48 21 19 1 58-10 40-25 76-5v65H0Z') +
    path(plum, 'M200 100l1-37h3l1 37ZM198 62h9v7h-9zM194 99h15v3h-15Z') +
    path('#bf3826', 'M206 65l24-10 2 6-26 8Z') +
    path(paper, 'M222 58l4-1 2 6-4 1Z') +
    path(plum, 'M108 101V77h-7l21-17h21l17 14h-5v27ZM171 98l8-17 7 17Z') +
    path(amber, 'M116 78h36v12h-36Z') +
    line(plum, 2, 'M123 78v12m7-12v12m7-12v12m7-12v12') +
    path(plum, 'M0 99h360v61H0Z') +
    path('#b75d42', 'M0 101h181l51 59H0Z') +
    path(amber, 'M51 112l129-11-47 10 40 1-78 10-95 1ZM45 155l133-43 6 4-65 33ZM185 101l5 1 64 58h-14ZM200 102l8 1 125 57h-20Z') +
    path('#f7cd77', 'M0 106l179-6 6 2-185 9ZM176 101h7l55 59h-13Z') +
    path(plum, 'M0 0h192l-32 13-15 1-9 11L0 52ZM9 34h15v100H9ZM136 19h6v92h-6Z') +
    line(plum, 4, 'M16 82l44-45M16 74l6-29 32-7M140 47l-28-20M139 49l18-36M72 31v24') +
    path(dusk, 'M0 9L162 6 0 23ZM0 35l132-18L0 41ZM21 74l3-4v57h-3Z') +
    disc(plum, 72, 60, 21) + disc('#ffdd8b', 72, 60, 17) +
    line(plum, 2, 'M72 45v3m0 24v3M57 60h3m24 0h3M72 69V60l10-6') +
    disc(plum, 72, 60, 2.4) +
    path('#713743', 'M211 111l36-18 113-56v123h-12Z') +
    path(plum, 'M234 113V79q0-18 20-20l36-2 70-35v133l-73-25Z') +
    path('#c44134', 'M238 112V80q0-14 15-15l37-2q13 6 13 21v43ZM307 81q0-9-4-19l57-26v108l-53-16Z') +
    path('#ffd077', 'M238 81h65v20l-65-5ZM307 81l53-18v40l-53-2Z') +
    path(plum, 'M243 83h22v11l-22-1ZM269 83h27v13l-27-2ZM311 82l10-3v20h-10ZM325 78l13-4v25h-13ZM343 73l17-6v32h-17Z') +
    path(amber, 'M320 84v13h-7ZM336 81v16h-9ZM358 75v22h-13Z') +
    path(plum, 'M238 108l65 12v10l-65-15ZM307 118l53 12v12l-53-15Z') +
    path('#f79346', 'M247 104l-66 13 3 6 71-15ZM287 110l-88 20 9 11 83-26Z') +
    disc(paper, 247, 104, 3.5) + disc(paper, 289, 111, 4.5) +
    path(plum, 'M0 160l98-24 23 1-56 23ZM94 140l9-26-1-17-11 17-3-3 9-22 10-4 10 4 12 21-4 3-12-15 1 16 6 22h-6l-8-18-6 22Z') +
    disc(plum, 107, 81, 6) +
    path(plum, 'M98 77l12-3 5 2-2 4h-13Z') +
    path('#eb8a40', 'M99 79l16-2v2l-15 2ZM106 88h5l-3 7Z') +
    repeat(2, i => at(i ? 127 : 89, i ? 111 : 112, 1,
      line(plum, 1.8, 'M-7 6q7-15 14 0') +
      path(plum, 'M-10 5h20L7 16H-8Z') +
      path('#e58b3d', 'M-9 7H8v2H-9ZM-6 11H7l-1 2H-6Z')))
  );

  const night = '#101e38', rose = '#fc7562', ice = '#95ddd0';
  const stars = path(paper,
    'M21 21h1v1h-1zM57 12h1v1h-1zM83 29h1v1h-1zM126 17h1v1h-1zM145 42h1v1h-1zM100 8h1v1h-1zM171 29h1v1h-1zM210 12h1v1h-1zM230 30h1v1h-1zM269 13h1v1h-1zM314 23h1v1h-1zM347 7h1v1h-1zM303 51h1v1h-1zM35 41h1v1h-1zM39 7l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM116 36l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM193 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM331 34l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z');

  // The bulbs follow the same hanging curve as the cable.
  const festoon = (x, y, size) => at(x, y, size,
    line(night, 1, 'M0 0Q35 34 70 0') +
    repeat(11, i => disc(i % 3 === 0 ? rose : paper, 7 * i, .68 * i * (10 - i) + 1, 1.35)));

  const pier = card(6, 'After the Curtain',
    'Halfway home from Seaford, someone in the last carriage is still humming the tune.',
    'Under a crescent moon, the lit domes of the pier theatre reflect in the sea behind a passing train.',
    '#20234e', '#91709a',
    stars +
    path(paper, 'M72 12a20 20 0 1 0 19 27A18 18 0 0 1 72 12Z') +
    path('#ae7793', 'M0 57l33-5q13-8 29 1l41 3-42 2ZM100 64l42-3 36 4ZM264 46l73-5 23 3v3Z') +
    path('#493869', 'M0 66l30-4 20 3 24 6 55 5 41-5 60 2 65-10 34-4 31-9v44H0Z') +
    path('#255679', 'M0 79h360v81H0Z') +
    path('#8386ac', 'M0 80h162l-44 3 16 3-39 1 4 3-33 2-38-2 17-5ZM221 92l139-9v13l-62 7-35-1Z') +
    path(ice, 'M47 80h51l-35 3ZM62 86h26l-18 2ZM51 91l27-2 5 2-20 1ZM69 95h24l-27 2ZM22 98l38-2-26 4ZM59 102l26-1-21 4Z') +
    path(night, 'M0 74l18-1 5-7 12 1 8 9 23 1v3H0ZM21 67V50h6v17ZM17 51l7-7 6 7Z') +
    path(gold, 'M22 51h4v4h-4ZM10 73h4v2h-4ZM31 70h4v3h-4Z') +
    path('#463e74', 'M80 96h280v32l-111 2-24-9-66-2-55-8Z') +
    path(rose, 'M140 99l83 1-17 3-59-1ZM181 105l51-2-10 4-28 1ZM134 107l36-1-5 3-31 1ZM247 112l96-7-10 4-68 5ZM203 116l16-5 18 1-13 3Z') +
    path(gold, 'M87 95l36-1-24 3ZM120 99l13-1 21 3-29 1ZM156 103l24 1-9 2h-20ZM189 109l37-1-27 4ZM244 103l36-3-6 4ZM291 98l49-2-27 4Z') +
    repeat(9, i => at(103 + i * 31, 86, 1,
      path(night, 'M0 0h4v15H0ZM4 1l12 12L27 1h3L16 16Z'))) +
    path(night, 'M91 83h269v7H91ZM99 59h2v26h-2zm61-9h2v36h-2zm144 0h2v35h-2zm48 4h2v31h-2Z') +
    festoon(100, 59, .87) + festoon(304, 53, .7) +
    path(night, 'M150 83V58h15q0-12 13-16V31h2v11q13 4 13 16h9V42q2-9 12-15 14-7 16-14l2-8 2 8q2 7 16 14 10 6 12 15v16h9q0-12 13-16V31h2v11q13 4 13 16h14v25Z') +
    path('#91416a', 'M205 40q3-8 13-12l14-10q-12 13-11 22ZM234 19q13 10 19 13l5 8h-12ZM166 57q3-9 12-12l-3 12ZM273 57q3-9 12-12l-3 12Z') +
    path(rose, 'M154 59h155v3H154ZM200 42h64v3h-64ZM202 49h60v3h-60ZM148 81h167v3H148Z') +
    path(gold, 'M210 39l7-9-3 9ZM229 38l3-14 3 14ZM246 30l8 9h-5ZM178 33l12 2-12 4ZM285 33l12 2-12 4Z') +
    repeat(11, i => path(i % 2 ? rose : gold, `M${158 + i * 14} 79v-9a5 5 0 0 1 10 0v9Z`)) +
    path(night, 'M211 83V65l21-13 21 13v18Z') +
    path(paper, 'M207 64l25-14 25 14-25-10ZM218 80V67h7v13zm10 0V64h8v16zm11 0V67h7v13Z') +
    repeat(24, i => disc(paper, 152 + i * 7, 86, .95)) +
    path(night, 'M0 123l360-1v38H0Z') +
    at(-48, 123, 1.17, railcar('#97374b', '#fc7559', paper)) +
    at(35, 123, 1.17, railcar('#97374b', '#fc7559', paper)) +
    at(118, 123, 1.17, railcar('#97374b', '#fc7559', paper)) +
    path('#564673', 'M0 126h360v4H0ZM0 141l161-8 199-1v4L0 151Z') +
    path(night, 'M0 137l360 1v22H0ZM313 143V35h4v108ZM309 36l-3-15 9-7 9 7-3 15Z') +
    path(gold, 'M309 23h12l-2 10h-8Z') +
    path(night, 'M241 144l5-25-2-11 6-7 7 1 6 13-3 3-4-8-1 9 8 25ZM269 144l1-20-4-18 3-9h11l5 19-4 2-3-11 3 37Z') +
    disc(night, 252, 98, 5) + disc(night, 274, 92, 5) +
    path(night, 'M243 96l6-3 4-6 6 7 3 2ZM267 90h3v-8h8v8h4v2h-15Z') +
    path(rose, 'M249 102l6 1-8 13-3-3ZM270 98h8l-3 5Z') +
    path(gold, 'M244 96l7-4 8 3-8-1ZM266 90h16v1h-16ZM269 97l-3 13-1-6ZM255 104l6 9-5-4Z')
  );

  const deep = '#0c2639', jade = '#10888a';
  const firework = (x, y, scale, color) => at(x, y, scale,
    repeat(12, i => `<g transform="rotate(${i * 30})">` +
      path(color, i % 2 ? 'M0-6q1-12 5-18L2-13Z' : 'M0-4q0-13 4-26l-1 14Z') +
      disc(i % 2 ? color : paper, 5, i % 2 ? -27 : -32, 1) + '</g>') +
    disc(paper, 0, 0, 2));
  const packet = card(7, 'The Midnight Packet',
    'Two whistles meet over the water. By morning the letters will be on the other side.',
    'Fireworks light the estuary as the midnight mail crosses a viaduct and a packet steamer sets out to sea.',
    '#0e2243', '#158588',
    stars +
    path('#1e737d', 'M112 87L199 0h17l-57 83ZM191 76l50-76h9l-39 79ZM264 74l67-74h20l-75 79Z') +
    disc('#69bbab', 262, 54, 45) +
    disc('#bde6c8', 262, 54, 41) +
    disc('#ffe9a7', 262, 54, 37) +
    path('#8ad4be', 'M188 49l55-4 28 3ZM274 35l34-3 25 3ZM267 59l67 1-24 3Z') +
    firework(72, 32, .91, gold) + firework(136, 25, .6, rose) +
    firework(173, 47, .39, ice) +
    path('#285774', 'M0 78l60-18 38 6 31-6 35 6 35-5 42 17 42-4 26-11 51-18v50H0Z') +
    path(deep, 'M0 86l70-12 42-4 37 10 36-8 30 9 23 2 20 6 17-4 16 1 18-10 20-2 31-11v49H0Z') +
    at(153, 85, .56, cottage('#428584', deep, deep, gold)) +
    at(172, 82, .64, cottage('#428584', deep, deep, gold)) +
    at(194, 87, .74, cottage('#428584', deep, deep, gold)) +
    path(paper, 'M317 77l3-24h6l3 24Z') +
    path(rose, 'M318 70l1-7h8l1 7Z') +
    path(deep, 'M317 53v-2h1v-6l5-5 5 5v6h1v2Z') +
    path(gold, 'M320 46h6v5h-6Z') +
    path('#24707b', 'M0 89h360v71H0Z') +
    path(jade, 'M0 110l172-16 101-3-46 6 133-3v66H0Z') +
    path('#f5d992', 'M215 89h96l-40 4-42-1ZM233 95l52-1-7 3-57 1ZM250 101l51-2-13 4-28 1ZM221 108l48-3 26 1-16 4ZM233 116l63-5-7 4-29 3ZM252 122l32-2 14 3-54 2ZM213 130l47-3 17 1-10 3ZM249 134l47-3-19 6-45 2ZM221 145l53-5 32 2-21 3ZM247 152l32-5 12 3-27 5Z') +
    path('#17526a', 'M146 103l64-3-20 5-39 4 30 2-52 8 101-9-38 10 26 2-83 9-73-9ZM244 119l-18-5 85-6 37 5-46 1-3 4ZM306 130l54-12v42H261l72-22-43 4Z') +
    // The packet passes in front of the moon, beyond the last arch.
    path('#366279', 'M282 79q17-13 29-8 13-8 21-4 14-5 28 0v6q-20-4-39 1-16-3-34 7Z') +
    path(deep, 'M235 93l84-2-13 16-53 2ZM259 91V63h2v28ZM301 91V67h2v24ZM279 84l-2-13h9l2 13Z') +
    path(red, 'M278 74h8l1 5h-8ZM249 104l61-2-3 4-54 2Z') +
    path(paper, 'M253 93v-7h15v-5h26v5h13v6Z') +
    path(deep, 'M251 85h57v2h-57ZM269 81v-2h25v2Z') +
    line(deep, .85, 'M240 94l20-29 19 17M291 82l11-12 15 24') +
    repeat(10, i => disc(gold, 254 + i * 5.5, 98, 1.05)) +
    repeat(8, i => path(deep, `M${259 + i * 6} 88h3v3h-3Z`)) +
    path(ice, 'M235 103l20 7 32-1-43 5-22-5 17 1ZM305 107l55-6-24 6 24 1-47 4Z') +
    path(deep, 'M217 86l14-4 6 4 9 1-5 5-12 1-4 5-11-3Z') +
    path('#358989', 'M215 96l7 1-8 1ZM195 110h20l-5 2h-11ZM157 115h20l-4 2h-13ZM107 120h26l-18 2Z') +
    path('#d7dc98', 'M201 77l25-5-1 10Z') +
    path(deep, 'M0 75l223 12v8q-13-1-13 13v1h-7q0-16-15-16t-16 21h-9q0-23-20-24t-21 29h-12q0-30-25-31t-27 39H43q0-44-31-45L0 84Z') +
    path('#2d5961', 'M2 80q44 0 46 41l-7 6q0-39-39-43ZM63 98q11-19 31-10-19-2-27 12l-6 27h-4ZM132 92q10-8 23 1-12-5-22 3l-8 23h-5ZM179 95q10-7 15-2-16 0-19 21h-5Z') +
    path(gold, 'M0 76l223 11v1L0 78Z') +
    '<g transform="translate(-19 76) rotate(2.85) scale(.83)">' +
      at(0, 0, 1, railcar('#b93236', '#f6724d', paper)) +
      at(71, 0, 1, railcar('#b93236', '#f6724d', paper)) +
      at(142, 0, 1, railcar('#b93236', '#f6724d', paper)) +
      path(deep, 'M213-3v-18h-2v-3h20v7h19v-8h-2v-4h13v4h-3v8h5v9h4v5Z') +
      path(red, 'M213-8h54v4h-54Z') +
      path(gold, 'M216-20h9v7h-9ZM232-16h18v2h-18Z') +
      repeat(4, i => disc(deep, 219 + i * 12, -3, 3.5)) +
    '</g>' +
    path('#92c7b7', 'M192 60q-6-8-16-5-5-8-17-7-10-8-21-3-18-8-29-1-17-4-28 5 21-2 37 5 17-5 32 0 7 5 16 3 14-1 26 3Z') +
    path(paper, 'M188 57q-21-3-25-8-7-3-14-1-10-10-22-5l11 1 10 6 16 2Z') +
    disc(paper, 201, 77, 2.2) +
    path(ice, 'M81 131l86-8-48 9ZM126 144l75-8-42 10ZM182 155l62-8-26 7Z') +
    path(deep, 'M0 109l45 2 16 10 28 2 19 10 32 6 15 11 38 10H0ZM304 160l26-16 14-1 16-14v31Z') +
    grove(deep, [[6, 125, 1.8], [23, 130, 1.16], [68, 139, .83], [96, 142, .6],
      [334, 157, .64], [350, 155, .92], [359, 147, 1.16]]) +
    path('#2d5961', 'M0 142l63-14 26 3 16 7-42-5ZM67 152l42-10 46 8-47-2Z')
  );

  window.YARD_CARDS = [seaford, quarry, pinewood, millbrook, rally, supper, pier, packet];
})();
