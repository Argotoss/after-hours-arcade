// The Paper Giant — hand-drawn exhibits on transparent 196 × 132 plates.
(() => {
  'use strict';

  const ink = '#182227', coal = '#10181d', petrol = '#164852', jade = '#468085';
  const red = '#b62f22', vermilion = '#df4b2d', oxblood = '#79251f';
  const gold = '#e6ae51', bronze = '#905325', ivory = '#fff3ce', buff = '#e6c58d';
  const blue = '#164fa9', sky = '#6ab9ec';
  const roman = "Georgia, 'Times New Roman', serif";
  const gothic = "'Arial Narrow', 'Helvetica Neue', Arial, sans-serif";
  const mono = "'Courier New', Courier, monospace";

  const each = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  const round = n => +n.toFixed(2);
  const polar = (x, y, r, a) => `${round(x + r * Math.cos(a))} ${round(y + r * Math.sin(a))}`;
  const group = (transform, art, extra = '') => `<g transform="${transform}" ${extra}>${art}</g>`;
  const path = (d, fill, stroke = 'none', width = 1, extra = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
  const line = (d, stroke = ink, width = 1, extra) => path(d, 'none', stroke, width, extra);
  const wash = (d, color, alpha) => path(d, color, 'none', 0, `opacity="${alpha}"`);
  const oval = (x, y, rx, ry, fill, stroke = 'none', width = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const dot = (x, y, r, fill, stroke, width) => oval(x, y, r, r, fill, stroke, width);
  const box = (x, y, w, h, fill, stroke = 'none', width = 1, radius = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const type = (x, y, text, size, length, color = ink, family = gothic, weight = 800) =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-family="${family}" font-size="${size}" font-weight="${weight}" textLength="${length}" lengthAdjust="spacingAndGlyphs">${text}</text>`;
  const star = (x, y, r, fill, stroke, width) => path(each(10, i =>
    (i ? 'L' : 'M') + polar(x, y, i % 2 ? r * .42 : r, i * Math.PI / 5 - Math.PI / 2)) + 'Z', fill, stroke, width);
  const glint = (x, y, size, fill = ivory) => group(`translate(${x} ${y}) scale(${size})`,
    path('M0-1Q.07-.09.72 0Q.07.07 0 1Q-.08.08-.72 0Q-.08-.08 0-1Z', fill));
  const shade = (d, x = 3, y = 4) =>
    group(`translate(${x} ${y})`, wash(d, '#2e1b14', .22)) +
    group(`translate(${x * .45} ${y * .5})`, wash(d, '#211919', .3));

  // Keep the paint servers local even when a thumbnail and its enlargement coexist.
  let serial = 0;
  function workshop(detail) {
    const prefix = 'giant-plate-' + (++serial) + '-';
    const defs = [];
    function define(draw) {
      const id = prefix + defs.length;
      defs.push(draw(id));
      return `url(#${id})`;
    }
    const fade = (colors, vertical = false) => define(id =>
      `<linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">` +
      colors.map((color, i) => `<stop offset="${round(i / (colors.length - 1))}" stop-color="${color}"/>`).join('') +
      '</linearGradient>');
    const pattern = (w, h, marks) => define(id =>
      `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${marks}</pattern>`);
    const clip = (d, art) => {
      const ref = define(id => `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath>`);
      return `<g clip-path="${ref}">${art}</g>`;
    };
    const paint = {
      stock: () => fade(['#dbb477', '#ffe8b7', '#fff2cd', '#f9e3b2', '#e4be83']),
      brass: () => fade(['#794321', '#e7aa47', '#fff0a9', '#d09034', '#955224', '#f0bd60', '#794726']),
      lathe: () => fade(['#814627', '#f4bd63', '#fff3b2', '#df9d40', '#9d5929', '#63341f', '#dc9f44'], true),
      grain: () => pattern(18, 19,
        line('M1 3l.8-.2M7 1h.3M13 8l1 .2M15 3h.4M6 9h.4M3 13l1.5-.2M9 17l1-.3M16 15h.2M11 12h.2', '#5b301c', .55, 'opacity=".2"') +
        line('M1 6h1.2M3 18h.4M8 5h.2M10 10l.9-.3M5 15h.4M14 13h1M16 7h.3', '#fffde4', .6, 'opacity=".5"')),
      hatch: () => pattern(3, 3, line('M-1 1L1-1M0 3L3 0M2 4L4 2', ink, .45, 'opacity=".53"'))
    };
    const kit = { detail, defs, fade, clip, pattern };
    for (const [name, make] of Object.entries(paint)) {
      let value;
      Object.defineProperty(kit, name, { get: () => value || (value = make()) });
    }
    return kit;
  }

  function stud(k, x, y, r, angle = -35) {
    return dot(x + .4, y + .55, r + .35, coal) + dot(x, y, r, k.lathe, ink, .65) +
      group(`translate(${x} ${y}) rotate(${angle})`, line(`M${-.62 * r} 0H${.62 * r}`, ink, .65)) +
      dot(x - r * .39, y - r * .48, .17 * r, ivory);
  }

  function stamp(k, x, y, w, h, text, angle, color = red) {
    return group(`translate(${x} ${y}) rotate(${angle})`,
      box(-w / 2, -h / 2, w, h, 'none', color, 1.8, 1.2) +
      box(1.7 - w / 2, 1.7 - h / 2, w - 3.4, h - 3.4, 'none', color, .6) +
      type(0, h * .24, text, h * .69, w - 7, color, gothic, 900) +
      (k.detail ? each(23, i => line(`M${(i * 13.3) % w - w / 2} ${(i * 4.7) % h - h / 2}l${i % 3 + .4} -.45`, ivory, .53, 'opacity=".56"')) : ''),
      'opacity=".95"');
  }

  // The cover and the bill are printed on opposite sides of the centre fold.
  function programme(k) {
    const spread = 'M20 13L96 19 174 13 175 110 98 118 20 110Z';
    const cover = 'M20 12Q61 11 97 19L97 116Q65 108 20 109Z';
    const bill = 'M97 19Q126 11 173 12L173 109Q130 109 97 116Z';
    const fan = each(k.detail ? 30 : 20, i => {
      const a = i * Math.PI * 2 / (k.detail ? 30 : 20);
      return `M56 59L${polar(56, 59, 81, a)}L${polar(56, 59, 81, a + .055)}Z`;
    });
    return `<g transform="rotate(-5 98 66)">
      ${shade(spread)}
      ${path(spread, buff, ink, 1.8)}
      ${line('M20.7 109L97 116 174 109', bronze, 1)}
      ${path(cover, petrol, ink, 1.6)}
      ${k.clip(cover, wash(fan, '#82aa94', .29))}
      ${path('M23 15Q53 14 93 21V111Q58 105 23 106Z', 'none', gold, 1)}
      ${line('M25 25V17L34 17M82 21L91 23V31M25 96V104H34M81 107L91 109V101', ivory, .8)}
      ${group('matrix(1 .058 0 1 0 -2)', type(58, 31, 'M A G I C', 15, 59, gold, roman))}
      ${star(54, 61, 31, red, gold, 1.1)}
      ${glint(33, 41, 5)}${glint(83, 39, 3, gold)}${glint(31, 68, 3, gold)}
      ${dot(39, 36, 1.1, gold)}${star(77, 49, 5.2, ivory)}
      ${path('M26 96L31 81 44 73 35 65 51 68 64 66 74 63 67 73 77 79 86 99Z', vermilion, coal, 1.3)}
      ${path('M29 96L38 78 49 73 60 72 69 75 78 98Z', coal)}
      ${path('M46 69L59 73 63 68 55 94Z', ivory)}
      ${path('M34 79L48 71 50 86 41 80 46 79ZM56 92L64 72 69 77 65 79 68 81Z', petrol)}
      ${path('M48 54L50 67 57 73 64 68 64 63 68 62 64 57 64 50Z', ivory, coal, 1.2)}
      ${path('M47 54L50 65 53 64 53 57 57 54 64 54 63 51ZM56 57L63 55 62 58 60 57ZM54 62Q58 65 61 61Q65 64 68 63Q66 67 61 64Q56 67 54 62Z', coal)}
      ${path('M49 73L55 75 60 72 60 79 55 77 50 80Z', red, coal, .7)}
      ${group('rotate(-10 52 50)', `
        ${path('M42 52L40 36Q52 32 64 36L62 52Z', coal, gold, .8)}
        ${path('M44 37L43 47 48 47 50 36Z', petrol)}
        ${line('M42 47Q51 46 62 48', red, 3.5)}
        ${oval(52, 52, 19, 3.1, coal, gold, .65)}
        ${line('M39 51Q46 49 58 50', jade, .85)}
      `)}
      ${path('M69 94L72 78 77 77 79 84 78 96Z', coal, gold, .7)}
      ${line('M82 90L72 54', coal, 2.8)}
      ${line('M73.6 59L72 53', ivory, 2.3)}
      ${path('M72 80L68 76 68 69Q70 67 71 71L72 73 74 66Q76 65 76 69Q79 67 79 71Q82 71 80 75L77 80Z', ivory, coal, 1)}
      ${line('M75 70L74 74M78 71L77 75', bronze, .6)}
      ${path('M25 91Q57 87 90 95L90 106Q54 100 25 103Z', red, gold, .85)}
      ${group('rotate(3 58 98)', type(57, 101, 'CRANE  &amp;  PIKE', 8, 56, ivory, gothic))}
      ${path(bill, k.stock, ink, 1.4)}
      ${group('matrix(1 -.064 0 1 0 8.2)', `
        ${box(101, 19, 68.5, 87.6, 'none', red, .8)}
        ${line('M104 27H126M144 27H166M104 38H166M105 40H165M105 81H165', red, 1)}
        ${star(135, 25.8, 5.8, red)}${star(125, 25, 2.25, petrol)}${star(145, 25, 2.25, petrol)}
        ${type(135, 36, 'PROGRAMME', 9.7, 61, ink, roman)}
        ${type(135, 48, 'THE  DIVIDED  LADY', 6.7, 55, red)}
        ${path('M111 62L115 74H155L159 62Z', petrol, ink, 1.1)}
        ${path('M114 64H132V72H115ZM137 64H156L154 72H137Z', red, gold, .8)}
        ${star(124, 68, 3.4, ivory)}${star(146, 68, 3.4, ivory)}
        ${path('M111 63L107 62 105 65 107 69 113 69M158 65L164 63 165 61 166 66 158 69Z', ink)}
        ${line('M114 75H157M118 76L116 79M152 76L154 79', ink, 2)}
        ${group('translate(0 3.2) rotate(-11 134 58)', `
          ${path('M114 55L148 52V58' + each(11, () => 'l-1.5 2-1.5-2') + 'Z', '#90b2ad', ink, 1)}
          ${path('M148 51H156Q160 52 158 56L155 61H148ZM151 54V58H153L155 54Z', red, ink, .85, 'fill-rule="evenodd"')}
          ${line('M119 56L145 54', ivory, 1.1)}
        `)}
        ${type(135, 98, '9:17', 19.5, 39, red, roman, 900)}
        ${glint(110, 91, 4.5, petrol)}${glint(160, 91, 4.5, petrol)}
        ${line('M113 102H157M118 104H152', red, .7)}
      `)}
      ${wash('M86 17L97 19 108 16 101 89 109 113 97 116 89 114Z', '#492618', .15)}
      ${line('M98.2 20V114', ivory, .85)}
      ${k.detail ? line('M23 34L22 48M84 19L89 20M29 108H50M105 110L120 109M166 15L172 14', ivory, .6) +
        line('M97 35v7M97 90v7', coal, 1.5) + line('M97.3 35v6M97.3 90v6', '#aec5bd', .6) : ''}
      ${path(cover + bill, k.grain)}
    </g>`;
  }

  function certificate(k) {
    const sheet = 'M26 14L67 14.4 69 14 112 14.5 168 14 168 42 167 44 168 46 168 105 156 116 25 116 26 72 25 68Z';
    const amber = k.fade(['#af5724', '#faaf39', '#ffd277', '#cd7125'], true);
    const seal = each(56, i => (i ? 'L' : 'M') + polar(0, 0, i % 2 ? 19.8 : 22, i * Math.PI / 28)) + 'Z';
    const clip = 'M42 13V34Q42 40 37.5 40Q33 40 33 34V14Q33 7 39 7Q45 7 45 14V31';
    return `<g transform="rotate(5 98 66)">
      ${shade(sheet)}${path(sheet, k.stock, ink, 1.6)}
      ${path('M29 17H32V113H29Z', petrol)}
      ${line('M34 17H165V104L155 113H34ZM36 19H163V103L154 111H36Z', petrol, .65)}
      ${type(100, 28, 'I N S P E C T O R ’ S   C E R T I F I C A T E', 6.4, 97, petrol)}
      ${line('M43 32H156M43 47H156M47 49H152', petrol, .8)}
      ${type(100, 44, 'WET VARNISH', 14.7, 107, red, roman, 900)}
      ${path('M44 37l2 2-2 2-2-2ZM155 37l2 2-2 2-2-2Z', red)}
      ${box(42, 59, 75, 23, ivory, ink, 1)}
      ${box(67, 59.4, 49.5, 22.2, amber)}
      ${line('M42 64.8H117M42 70.5H117M42 76.3H117M49 59V65M58 65V70M51 71V76M61 76V82M82 59V65M104 59V65M89 65V70M74 71V76M99 71V76M87 76V82M111 76V82', bronze, .63)}
      ${k.detail ? line('M70 61q8-1 10 0M87 62q7-2 14 0M70 68q10 2 17 0M93 66.8q9 2 17 0M78 73q7-2 15 0t-12 1M71 80q7-2 11 0M91 79q5 1 11 0', bronze, .52) : ''}
      ${path('M74 60.2H80L71 81H68ZM99 60.2H110L99 81H89Z', ivory, 'none', 0, 'opacity=".32"')}
      ${line('M67 56V84M117 56V84', red, 1.65)}
      ${line('M67 54.9H117M68 55l4-2M68 55l4 2M116 55l-4-2M116 55l-4 2', ink, .73)}
      ${type(54, 91, 'DRY', 6.5, 17, petrol, mono)}
      ${type(92, 92, '2–6 m', 10.4, 33, red, mono)}
      ${line('M42 95H155M42 107H155M93 95V107', petrol, .72)}
      ${type(67, 104, '8:45 PM', 9.5, 39, ink, mono)}
      ${type(123, 104, '9:28 PM', 9.5, 39, ink, mono)}
      ${group('translate(139 71) rotate(-13)', `
        ${path('M-14 8L-19 20-10 18-6 23 1 12 7 25 12 20 21 24 13 6Z', red, oxblood, .9)}
        ${line('M-12 13L-16 18M12 14L18 21', gold, .7)}
        ${shade(seal, 1.5, 2)}${path(seal, amber, bronze, 1)}
        ${dot(0, 0, 18.9, 'none', ivory, .7)}
        ${dot(0, 0, 17.4, '#e99d34', oxblood, .9)}
        ${each(30, i => line('M' + polar(0, 0, 15.6, i * Math.PI / 15) + 'L' + polar(0, 0, 16.4, i * Math.PI / 15), oxblood, .66))}
        ${path('M-13 8L-9-3H9L13 8Z', '#ffcf68', bronze, .9)}
        ${line('M-6-3L-9 8M-2-3L-3 8M2-3L3 8M6-3L9 8M-10 1H-7M-8 5H-3M4 3H8M10 5H12', bronze, .85)}
        ${path('M0-14C-1-11-6-6-6-3A6 6 0 0 0 6-3C6-6 1-11 0-14Z', oxblood, '#ffdc7c', .9)}
        ${line('M-2-7Q-5-4-3-2', gold, 1.45)}
        ${star(0, 11.6, 2.45, oxblood)}${line('M-9 11H-4M4 11H9', oxblood, .85)}
      `)}
      ${path('M156 116L155 104 168 105Z', '#ce995a', bronze, .75)}
      ${path(sheet, k.grain)}
      <g transform="translate(0 3)">
        ${group('translate(1.2 1.3)', line(clip, bronze, 2.8, 'opacity=".35"'))}
        ${line(clip, ink, 3.2)}${line(clip, k.brass, 1.9)}
        ${line('M33.4 15V31M42 21V27M37 7.6Q40 6.5 42 8', ivory, .57)}
      </g>
    </g>`;
  }

  // The rolled blade runs back into the brass grip. Its spring shows through the slot.
  function knife(k) {
    const metal = k.fade(['#496575', '#c4e0db', '#fffcea', '#a8c3c0', '#71959d', '#2b505c', '#d2ded2'], true);
    const blade = 'M91 54H138Q163 54 190 63Q192 64 190 66C168 77 147 79 123 79L91 77Z';
    const handle = 'M11 54Q19 50 32 54Q48 57 74 53L85 54 86 79 72 79Q57 76 31 79Q20 83 11 78Z';
    const guard = 'M78 50L73 46Q68 46 68 41Q68 36 73 36Q77 36 78 39L78 42 83 45 88 46 93 42 96 44Q94 50 89 54L90 77Q93 84 100 85L104 83 107 85Q111 93 103 95Q93 96 84 87L78 83Z';
    const smear = 'M21 61L34 60 29 58 51 60 44 57 59 59 69 57 63 60 73 59 66 64 57 65 64 66 54 67 58 69 44 68 49 70 33 68 40 67 24 66 31 64 22 63Z';
    const slot = 'M104 60H133Q136 60 136 63Q136 66 133 66H104A3 3 0 0 1 104 60Z';
    return `<g transform="rotate(-31 98 66)">
      <g transform="translate(8 0) scale(.91 1)">
      ${shade(blade, 1, 5)}
      ${path(blade, metal, ink, 1.9)}
      ${path('M94 55H139Q168 56 189 64L150 61 131 57 94 58Z', '#e4eee1')}
      ${path('M96 70L155 70 189 64Q165 77 126 78L96 76Z', '#6d929a')}
      ${path('M96 75L140 76Q168 74 189 65Q162 81 96 76Z', ivory)}
      ${line('M98 69.5H154L185 64M142 58L176 62', ivory, .92)}
      ${path('M112 55H117L99 75H96ZM132 55L144 56 124 76 111 75ZM148 56L151 57 134 76H131Z', '#fffbe5', 'none', 0, 'opacity=".48"')}
      ${path(slot, '#23383a', ivory, 1)}
      ${line('M104 64L107 61.5 110 64.5 113 61.5 116 64.5 119 61.5 122 64.5 125 61.5 128 64.5 131 61.5 134 64', '#bad0c8', .97)}
      ${stud(k, 105, 63, 3.6)}
      ${line('M143 61L140 63.5 143 66M148 61L145 63.5 148 66', petrol, 1.4)}
      ${k.detail ? line('M153 63l3-1M155 66l8-2M105 73l11 .2M120 73h9M143 74l18-3M126 58l3-1M100 58h6', '#344f52', .52) +
        line('M99 71L131 71.8M158 60L168 61.6M146 57L149 57', ivory, .58) : ''}
      ${glint(154, 57, 6, '#fffcef')}
      </g>
      ${shade(handle + guard, 1, 5)}
      ${path(handle, k.lathe, ink, 1.9)}
      ${path('M13 57Q31 62 76 56L77 76Q47 71 14 76Z', '#bc7832', bronze, 1)}
      ${line('M16 58Q44 62 74 57M18 77Q42 71 74 76', '#ffe595', 1)}
      ${each(13, i => group(`translate(${22 + 4 * i} 0)`,
        line('M0 59L-3 74', '#774026', 1.5) + line('M1 59L-2 74', '#f8bf5c', .92)))}
      ${path(smear, '#0f3976', '#0d3a66', .65)}
      ${path('M22 62L34 62 31 60 52 62 47 60 66 60 57 62 61 63 47 65 52 67 29 65 35 64Z', '#185fca')}
      ${line('M30 63L45 64M38 61L52 63M56 61H61', sky, 1.1)}
      ${dot(61, 69, 1.15, blue)}${dot(30, 67, .78, blue)}${dot(66, 66, .72, blue)}
      ${k.detail ? line('M39 66H46M28 61H31M49 68L54 68.5M61 64L66 62M33 59H37M44 63L50 64', sky, .5) : ''}
      ${path('M9 55L16 51 21 54 21 78 16 81 9 78 6 71 6 62Z', k.lathe, ink, 1.5)}
      ${path('M12 54V79L9 77V56Z', bronze)}
      ${line('M17 53V79M20 55V77', ink, .8)}
      ${stud(k, 14, 66, 3.5, 27)}
      ${box(69, 53, 9.5, 26, k.lathe, ink, 1, 2)}
      ${line('M72 54V78M76 54V78', bronze, .92)}
      ${path(guard, k.brass, ink, 1.65)}
      ${path('M79 49L84 51 86 79 99 90 107 89Q107 96 98 94L79 83Z', k.hatch)}
      ${line('M72 39Q75 38 75 42L82 48 86 48M84 55V75M86 82Q95 90 100 89', ivory, 1.45)}
      ${path('M101 85L104 83 107 85 104 86 103 89Z', bronze, ink, .75)}
      ${dot(72.5, 41, 2, k.lathe, bronze, .8)}
      ${box(89, 52.5, 8, 26, k.lathe, ink, 1.15, 1.2)}
      ${line('M92 54V77M95 54V77', bronze, .85)}
      ${stud(k, 83.8, 66, 4.2)}
      ${glint(77, 43, 4.5)}
    </g>`;
  }

  // The cut line, the hinged card and the lamp study share a single profile.
  const profile = 'M-10 4L6 0 9 10 16 11 17 13 9 15 9 18 12 22 9 23 9 25 8 25 8 28 4 29 4 32 9 31 14 35 23 43 29 31 28 28 30 25 31 23 33 23 34 19 29 18 29 16 34 16 38 1Q42 8 40 17L45 18 44 20 39 20 38 26 39 28 37 32 34 34 29 48Q26 54 21 51L11 45 9 57 15 74 9 71 14 94 22 97 23 100 8 100 7 96-1 75-9 95-5 98-5 100-20 100-19 96-16 94-13 70-24 77-13 54-14 48-18 54-12 60-13 64-17 63-26 56-27 53-19 36-9 32-6 28-9 25-10 17-17 18-18 16-7 12Z';
  function thumbprint(k, x, y, angle) {
    return group(`translate(${x} ${y}) rotate(${angle})`,
      oval(0, 0, 6, 8, '#3376b9') +
      each(k.detail ? 7 : 4, i => {
        const r = 6 - i * (k.detail ? .83 : 1.4);
        return line(`M${-r} 2C${-r - .7} ${-r * 1.9} ${r + .7} ${-r * 1.9} ${r} 2q-1 3-.1 5`, '#0f377a', k.detail ? .5 : .73);
      }) + line('M-3 5Q0 1 4 3M-4 7Q0 3 3 5M-1 7L2 6', '#0f377a', .57),
      'opacity=".85"');
  }

  function cutout(k) {
    const pattern = 'M96 13L168 13 176 21 176 111 171 114 142 114 140 113 139 114 97 114 97 79 96 76Z';
    const peg = 'M43 69H50L52 112 62 113 65 116 65 120 30 120 30 116 33 113 41 112Z';
    const print = thumbprint(k, 9.5, 55, -18);
    return `
      <g transform="rotate(6 135 64)">
        ${shade(pattern)}${path(pattern, k.stock, ink, 1.5)}
        ${path('M168 13V22L176 21Z', '#d2a161', bronze, .9)}
        ${line('M100 16H164M100 110H172M103 20V93M171 26V93', bronze, .7)}
        ${line('M108 19V94M106 20H110M106 93H110', red, .8)}
        ${each(16, i => line(`M108 ${round(20 + i * 4.84)}h${i % 5 === 0 ? 3.6 : 1.7}`, red, .56))}
        ${group('translate(132 20) scale(.73)', `
          ${path(profile, '#bf935c', bronze, 1.1)}
          ${group('translate(1 1.2)', path(profile, k.hatch, ink, 1.25, 'stroke-dasharray="3 2"'))}
          ${line('M-18 16L16 11M-15 35L8 32M-7 56L9 57M29 30L34 33', red, 1.1)}
          ${each(3, i => path(`M${-11 + 12 * i} ${38 + i * 10}l4 4m0-4-4 4`, 'none', oxblood, .9))}
          ${k.clip('M-30-5H50V105H-30Z' + profile, print)}
        `)}
        ${group('rotate(-4 137 101)', `
          ${type(136, 100, 'I cut Pike.', 8.5, 38, ink, roman, 600)}
          ${type(136, 107, 'Pay me double.', 7.9, 52, ink, roman, 600)}
          ${line('M146 109L162 108', red, .88)}
        `, 'font-style="italic"')}
        ${path(pattern, k.grain)}
        ${line('M100 76L104 77 103 83M166 23L169 27', ivory, .7)}
      </g>
      ${shade(peg)}${path(peg, k.brass, ink, 1.6)}
      ${box(30, 114, 35, 7, k.lathe, ink, 1.2, 1.5)}
      ${line('M34 118H61', bronze, 1)}
      ${stud(k, 35, 117, 1.7)}${stud(k, 60, 117, 1.7)}
      <g transform="translate(48 9) rotate(-3 0 51)">
        ${shade(profile, 3.8, 3.3)}
        ${path(profile, coal, ivory, 2.6)}
        ${path(profile, coal, '#101518', 1.05)}
        ${path('M-9 5L-6 11-2 10-4 4ZM-17 16L8 10 14 12-10 15ZM-7 18L-6 22-4 23-5 17ZM-23 74L-13 56-11 60ZM-11 35L-2 52-12 42-9 41ZM4 34L8 37 5 38 7 40-2 52Z', '#39484b')}
        ${line('M-14 45L-11 40M-9 69L-2 60M-16 95L-11 95M13 95L15 96M32 23L37 24M35 16L38 4', '#718484', .75)}
        ${line('M30 17L43 19', gold, 1.25)}
        ${path('M38 5Q40 12 39 16L36 16Z', '#81a09f')}
        ${k.clip(profile, print)}
        ${k.detail ? k.clip(profile, path(profile, k.grain) + line('M-17 38L-23 52M-11 81L-10 89M9 85L12 93M25 47L31 35M-9 11L7 7M-8 9L6 5', '#6b7979', .45)) : ''}
        ${stud(k, -13.6, 38, 2.35)}${stud(k, 10.5, 37, 2.65)}
        ${stud(k, 24.7, 47.1, 2.55, 33)}${stud(k, -21.2, 53.6, 2, 33)}
        ${stud(k, -8.7, 75.5, 2.45, 80)}${stud(k, 6.4, 75.3, 2.45, 6)}
        ${stud(k, -2, 63.5, 3.4, 28)}
      </g>
      ${line('M21 10H12V46M12 76V109H22M10 15L12 10 14 15M10 104L12 109 14 104', red, 1.2)}
      ${group('rotate(-90 12 61)', type(12, 64.5, '40 cm', 9.5, 26, red, mono))}
    `;
  }

  function ticket(k) {
    // Both halves use the very same torn edge, offset and tilted after separation.
    const edge = [[0, 0], [1, 4], [-1, 7], [1, 13], [0, 17], [2, 19], [-1, 25], [0, 29],
      [-2, 32], [1, 39], [0, 44], [1, 50], [-2, 54], [0, 58], [-1, 63], [1, 67], [0, 74]];
    const tear = (x, reverse) => (reverse ? edge.slice().reverse() : edge).map(([dx, y]) => `L${x + dx} ${y}`).join('');
    const left = 'M7 0H93' + tear(95, false) + 'H7A7 7 0 0 0 0 67V43A6 6 0 0 0 0 31V7A7 7 0 0 0 7 0Z';
    const right = 'M0 0H54A7 7 0 0 0 61 7V31A6 6 0 0 0 61 43V67A7 7 0 0 0 54 74H0' + tear(0, true) + 'Z';
    const punch = (x, y) => `M${x - 3.1} ${y}a3.1 3.1 0 1 0 6.2 0a3.1 3.1 0 1 0-6.2 0Z`;
    const ring = (x, y, color) => dot(x, y, 4.8, 'none', color, .86) +
      line(`M${x - 3} ${y}a3.1 3.1 0 0 1 5.9-1.3`, oxblood, 1.2) +
      line(`M${x - 2.8} ${y + 1.3}a3.1 3.1 0 0 0 5.9-1.3`, ivory, .73);
    const stub = (d, x, fill) => {
      const cut = d + punch(x, 58);
      return `<g fill-rule="evenodd">${shade(cut, 2.4, 3.5)}${path(cut, fill, ink, 1.55)}${path(cut, k.grain)}</g>`;
    };
    return `
      <g transform="translate(12 31) rotate(-10 48 37)">
        ${stub(left, 15, k.fade(['#a32920', '#db4932', '#b73025']))}
        ${line('M89 4H10L4 10V28Q15 37 4 46V64L10 70H89M89 6H12L6 12V27M6 48V63L12 68H89', gold, .85)}
        ${line('M90 1V73', ivory, .9, 'stroke-dasharray="2 2.6"')}
        ${path('M10 27L16 21H82V48H16L10 43Z', ivory, oxblood, 1.15)}
        ${line('M14 28L18 24H80M14 42L18 46H80', red, .79)}
        ${type(48, 17, 'THE  MERIDIAN', 10.4, 59, ivory, roman)}
        ${star(13, 14, 3.5, gold)}${star(82, 14, 3.5, gold)}
        ${type(49, 43, 'BOX C', 24, 58, petrol, roman, 900)}
        ${ring(15, 58, gold)}${type(37, 58, 'ADMIT', 7.2, 24, ivory)}
        ${type(37, 65, 'O N E', 6.3, 18, gold)}
        ${group('translate(67 59) rotate(-4)', `
          ${oval(0, 0, 16.7, 8.2, '#f2cb89', oxblood, .75)}
          ${oval(0, 0, 15.5, 7, 'none', red, .7)}
          ${type(0, 3.5, '9:05', 10.6, 24, ink, mono)}
        `)}
        ${k.detail ? line('M24 50H74M10 19H85M85 22V47M22 54V64M51 54V64', gold, .5) : ''}
      </g>
      <g transform="translate(121 24) rotate(8 30 37)">
        ${stub(right, 46, k.stock)}
        ${line('M6 1V73', red, .86, 'stroke-dasharray="2 2.6"')}
        ${line('M8 4H51L57 10V29Q46 37 57 45V64L51 70H8M10 7H50L54 11V25M54 49V63L50 67H10', red, .97)}
        ${type(31, 16, 'MERIDIAN', 7, 35, petrol, roman)}
        ${path('M10 20H51L50 34H10Z', petrol)}
        ${type(30, 31.7, 'BOX C', 13.5, 35, ivory, roman)}
        ${type(30, 46, '9:05', 12.8, 32, red, mono)}
        ${line('M11 49H50M10 62H38', red, .7)}
        ${group('translate(11 54) skewX(-14)', line('M3 7L4 0Q12-2 8 2L4 3Q9 5 11 7M13-1L16 6Q22-5 22-2Q23 0 17 5Q15 7 19 6Q21 5 20 3Q17 4 21 5L24 3Q26 2 24 5Q22 7 23 6L28 3Q29 3 27 5Q26 7 29 6', petrol, .96))}
        ${ring(46, 58, red)}
        ${k.detail ? type(24, 66, 'R. VOSS', 4.3, 21, petrol, mono) : ''}
      </g>`;
  }

  // The sale plate has the little silver-thread boat. The two new lengths of silk do not.
  function panorama(k, original) {
    const field = 'M0 0H140V74H0Z';
    const rays = each(22, i => {
      const a = i * Math.PI / 11;
      return `M70 31L${polar(70, 31, 100, a)}L${polar(70, 31, 100, a + .135)}Z`;
    });
    const boat = (x, y, scale, silver = false) => group(`translate(${x} ${y}) scale(${scale})`, `
      ${path('M-8 0L8-1 5 2H-5Z', silver ? '#f5ffff' : ink, ink, .6)}
      ${path('M-1-11L-6-2H-1ZM.4-9V-2L5-2.5Z', silver ? '#d7e5df' : ivory, silver ? '#688794' : oxblood, .7)}
      ${line('M-.4-12V0', silver ? '#ffffff' : ink, .75)}
      ${line('M-4 3.4H5M-2 5H2', silver ? ivory : bronze, .55)}
      ${silver ? glint(1, -8, 3.7, '#fff') : ''}
    `);
    return k.clip(field, `
      ${path(field, '#eab467')}
      ${path(rays, '#ffe1a0')}
      ${dot(70, 31, 23.8, 'none', ivory, 1.65)}
      ${dot(70, 31, 21.3, '#d7472b', '#a53826', .95)}
      ${path('M0 25L10 19 13 22 23 14 45 34 52 29 66 40 77 45 97 25 106 31 119 19 127 26 140 14V54H0Z', '#67918a')}
      ${path('M0 36L24 25 38 38 48 32 58 38 64 36 81 44 91 34 105 38 129 25 140 31V53H0Z', petrol)}
      ${line('M6 17H19M11 14H31M103 10H115M94 12H105M85 22H101M35 21H53', ivory, 1.15)}
      ${line('M56 17q2-1 4 2q2-3 5-2M99 18q3-1 4 2q1-3 5-2M107 14q2-1 3 1q2-2 4-2', ink, .8)}
      ${path('M0 39V30H8V24H11V36H14V32H19V36H24V29H27V20L30 11 33 20V29H36V36H41V26H47V33H51V40H56V34H61V37H64V40H75V37H79V33H83V38H88V31H92V28Q96 17 100 28V31H103V39H107V35H111V30H117V34H120V20L122 16 124 20V31H127V35H130V29H135V24H138V33H140V48H0Z', '#1b3439')}
      ${path('M0 39L10 36 17 39 25 37 31 39 40 36 49 41 63 39 75 41 88 37 95 39 106 36 111 40 126 36 140 38V44H0Z', '#31595c')}
      ${line('M30 11V8M96 23V19M122 16V13', ink, .9)}
      ${k.detail ? line('M7 34H9M16 36H18M29 22V25M31 22V25M44 28V31M44 33V34M58 36V37M81 35V36M94 28V30M97 28V30M113 32H115M122 23V26M132 31H133M137 28V30', gold, .86) : ''}
      ${path('M0 45H140V74H0Z', jade)}
      ${path('M38 52L69 48 100 52 84 54 116 57 86 59 101 62 81 65 111 71 106 74H17L24 71 57 68 39 62 55 58 34 55 68 54Z', '#eab664')}
      ${path('M-2 43H142V52H140' + each(9, () => 'h-1c0-8-12-8-12 0h-2') + 'H-2Z', ink)}
      ${line('M0 43H140M0 41H140', gold, .8)}
      ${each(9, i => line(`M${6 + i * 15} 52q6-11 12 0`, '#d6a15f', .75))}
      ${line('M0 55H21M9 59H29M35 53H54M64 57H81M80 53H109M116 56H135M17 67H58M10 71H30M42 70H73M101 69H123M114 65H140M55 61H97M92 57H108', ivory, .93)}
      ${line('M45 55H76M48 59H64M78 64H89M70 69H97M31 72H62', red, 1.15)}
      ${k.detail ? each(27, i => line(`M${(i * 23) % 133} ${53 + i * 5 % 21}h${2 + i % 4}`, i % 3 ? petrol : ivory, .5)) : ''}
      ${boat(13, 62, .77)}${boat(32, 57, .48)}${boat(47, 65, 1.04)}
      ${boat(57, 56, .42)}${boat(88, 59, .66)}${boat(121, 59, .82)}
      ${original ? boat(76, 68, 1.04, true) : ''}
      ${path(field, k.grain)}
    `);
  }

  function catalogue(k) {
    const cover = 'M23 12L168 12 168 111 23 111Q20 110 20 106V17Q20 13 23 12Z';
    const book = 'M21 15L172 16 172 116 25 116Q20 115 20 111Z';
    return `<g transform="rotate(-5 98 66)">
      ${shade(book)}
      ${path(book, petrol, ink, 1.8)}
      ${path('M26 111L168 12 171 16V114H26Z', k.stock, ink, .9)}
      ${line('M29 112.6H169V16M28 115H170', bronze, .66)}
      ${path('M49 105H63V123L56 119 49 123Z', red, oxblood, 1)}
      ${path(cover, petrol, ink, 1.4)}
      ${path('M21 17Q21 12 25 12H33V111H24Q21 111 21 107Z', k.fade(['#782b23', '#db5e3b', '#a23228', '#69271f']), ink, 1)}
      ${line('M31 14V110M35 14V110M22 21H32M22 24H32M22 98H32M22 101H32', gold, .9)}
      ${box(37, 15, 128, 93, '#fae4b5', gold, .9)}
      ${box(39, 17, 124, 89, 'none', petrol, .85)}
      ${type(101, 28, 'AUCTION  CATALOGUE', 10.8, 105, petrol, roman)}
      ${line('M42 30H160M42 90H160', bronze, .75)}
      ${group('translate(42 32) scale(.843 .76)', panorama(k, true))}
      ${box(42, 32, 118, 56.3, 'none', ink, 1.1)}
      ${type(64, 102, 'LOT 17', 12.6, 40, red, roman, 900)}
      ${type(105.5, 99, 'NINE BRIDGES', 6.7, 32, ink, roman)}
      ${type(105.5, 104, 'P A I N T E D   S I L K', 4.2, 29, petrol)}
      ${line('M87 92V104', bronze, .7)}
      ${group('rotate(-10 144 91)', box(123, 80, 43, 21, '#f4d493', bronze, .7, 1.5) + stamp(k, 144.5, 90.5, 40, 18, 'SOLD', 0))}
      ${k.detail ? each(9, i => path(`M26.5 ${30 + i * 7}l2 2-2 2-2-2Z`, gold)) +
        line('M40 104V98M44 105H54M162 18V22M162 18H157M38 16H57M148 110H160', ivory, .64) : ''}
      ${path(cover, k.grain)}
    </g>`;
  }

  function freight(k) {
    const crate = 'M11 42L38 20 183 20 183 76 157 100 11 100Z';
    const docket = 'M25 42H110L110 103 100 113 24 113 24 95 25 93 24 91Z';
    const timber = k.fade(['#a25a2d', '#db944b', '#ebb666', '#bd7239'], true);
    const strap = k.fade(['#22373b', '#55716b', '#243e41', '#101c20']);
    const board = 'M0 2Q27-1 49 2T99 2L134 1M9 9Q32 6 48 9T98 10L126 8M2 13Q36 11 49 13T123 13';
    return `
      <g transform="rotate(-8 98 65)">
        ${shade(crate)}
        ${path(crate, timber, ink, 1.85)}
        ${path('M11 42L38 20H183L157 42Z', '#ecb665', ink, 1.2)}
        ${path('M157 42L183 20V76L157 100Z', '#985728', ink, 1.4)}
        ${line('M20 35H165M29 28H173M11 61H157L183 39M11 80H157L183 58', '#7a4525', 1)}
        ${line('M13 44H155M12 62H156M12 81H156M14 98H155M17 38H161M30 27H173', '#ffcf7e', 1.1)}
        ${each(3, i => group(`translate(14 ${45 + i * 19})`, line(board, '#8a4726', .66, 'opacity=".68"')))}
        ${k.detail ? line('M45 23Q87 26 132 23T171 24M34 32Q53 34 77 31T144 32M112 92Q127 88 146 92M113 85Q132 88 143 84M106 52Q121 48 144 51M159 56L179 39M160 71L177 57M160 93L176 77M163 48L179 34', bronze, .63) +
          oval(126, 91, 6, 1.6, 'none', bronze, .64) + oval(126, 91, 2, .54, bronze) : ''}
        ${each(2, i => group(`translate(${i ? 145 : 17} 0)`, `
          ${path('M0 100V42L27 20H36L9 42V100Z', strap, ink, 1)}
          ${path('M0 42L27 20H36L9 42Z', '#6f8980', ink, .7)}
          ${line('M2 97V43L29 21M6 42H8M1 43H8', '#95a699', .8)}
          ${stud(k, 4.5, 48, 2.1)}${stud(k, 4.5, 91, 2)}
        `))}
        ${path('M157 44L162 40 162 95 157 100Z', '#e4a351', ink, .93)}
        ${path('M164 47L178 34 178 71 164 84Z', '#b77638', '#60351e', 1)}
        ${line('M168 66V51L165 58M168 51L171 53M174 61V46L171 53M174 46L177 48M166 73L176 64', ink, 1.65)}
        ${type(126, 57, 'Nº', 10, 15, ink, roman)}
        ${type(126, 81, '17', 27, 30, ink, gothic, 900)}
        ${line('M112 84H141M114 45H140', ink, 1)}
        ${path(crate, k.grain)}
      </g>
      <g transform="translate(-6 0) rotate(7 67 75)">
        ${shade(docket)}
        ${group('translate(2 2) rotate(3 65 76)', path(docket, '#587d91', ink, 1.2))}
        ${path(docket, k.fade(['#88b6c4', '#d2e7df', '#b4d8da', '#83afc1']), ink, 1.3)}
        ${line('M29 46H106V103L99 109H29ZM31 59H103M31 61H103M31 70H103M31 78H103M31 105H98M45 61V78', '#28596d', .8)}
        ${type(70, 56, 'RIVER  DEPOT', 8.5, 59, petrol, roman)}
        ${type(38, 68, '17', 7.3, 10, ink, mono)}
        ${type(74, 68, 'NINE BRIDGES', 6.4, 47, petrol, mono)}
        ${type(38, 76, 'TO', 5.9, 9, petrol, mono)}
        ${type(73, 76, 'NORTHPORT', 6.5, 37, ink, mono)}
        ${stamp(k, 67, 91, 65, 20, '6:40 PM', -5, '#a93329')}
        ${path('M100 113L99 102 110 103Z', '#759db0', petrol, .73)}
        ${path(docket, k.grain)}
        ${k.detail ? each(8, i => dot(26.9, 51 + i * 7.9, .88, '#35596b', '#ddfbf6', .36)) +
          line('M104 79L105 88M33 106H71M31 47H52M65 45H98', ivory, .65) : ''}
        ${oval(35, 51, 5.5, 4.8, '#365768')}
        ${stud(k, 35, 50.2, 4.4, 13)}
      </g>`;
  }

  function cue(k) {
    const paper = 'M30 14H158L165 21 164 112 158 111 156 113 138 112 137 113 123 112 122 111 120 112 99 112 97 111 94 113 75 112 74 111 71 112 30 113Z';
    const mark = 'M44 50Q64 53 89 49L51 75Q61 51 65 36L79 76Q66 64 44 50Z';
    const pencil = 'M0 0L13-4 86-4 89-2 89 2 86 4 13 4Z';
    return `
      <g transform="rotate(-7 98 66)">
        ${shade(paper)}
        ${path(paper, k.stock, ink, 1.4)}
        ${line('M34 17H157M34 20V108M37 20V108M41 32H159M41 34H159M41 79H159M41 93H159', red, .7)}
        ${line('M91 35V79M41 107H159M102 95V107', '#947349', .77)}
        ${each(3, i => line(`M41 ${45 + i * 11}H159`, '#8a9e8d', .56))}
        ${path('M157 14L157 22 165 21Z', '#d2a266', bronze, .8)}
        ${type(75, 28, 'MERIDIAN', 10.1, 52, petrol, roman)}
        ${type(132, 28, 'CALL  DESK', 8, 41, red)}
        ${type(125, 44, 'G I A N T   C U E', 7.3, 48, ink)}
        ${type(125, 65, '9:17', 22, 46, ink, mono)}
        ${type(125, 75.5, 'F L Y   R A I L', 6.5, 37, petrol)}
        ${path(mark, 'none', ink, 2.45)}
        ${line('M44 51L85 49 52 73M54 68L64 39M68 45L80 74', petrol, .68)}
        ${path('M40 39L42 36 61 53 89 74 88 78 69 62ZM44 73L70 50 89 36 91 39 69 58 47 76Z', red)}
        ${line('M42 38L84 74M45 75L87 41M79 65L91 74M53 69L44 77', vermilion, 1.35)}
        ${group('rotate(-2 99 86)', `
          ${type(64, 90, '9:12', 10.5, 29, red, mono)}
          ${line('M85 81V91', red, 1.25)}
          ${path('M100 83Q95 80 93 86T99 89M103 90L109 82 109 90M105 87H110M113 90L115 82 119 90 121 82M131 83Q127 80 124 86T130 89M141 82L135 82 133 90 140 90M134 86L139 86M146 82L144 90 151 90', 'none', red, 1.82)}
          ${line('M90 92Q123 91 154 92', vermilion, .92)}
        `)}
        ${group('translate(45 96) skewX(-17)', `
          ${line('M0 10Q7 1 11-2L10 9M1 6L14 5M21 3C27-3 15-1 16 7Q16 12 23 7L24 4 24 8Q28 3 29 5M34 5Q33 3 30 6T34 5Q33 11 38 5L37 8Q42 2 42 6Q41 10 46 6Q50 2 45 4T53 7M14 11Q29 9 50 10', petrol, 1.12)}
          ${dot(13, 8.6, .9, petrol)}
        `)}
        ${group('translate(109 96) skewX(-12)', line('M1 2C16-5 18 10 0 9L5 2 4 8Q10 10 17 6Q19 3 16 4Q13 5 15 8Q19 10 23 4Q21 3 20 7Q21 10 25 7L29 0 26 9 33 4 29 6 35 9M9 10Q25 9 43 7', ink, 1.03))}
        ${k.detail ? line('M88 52L89 76M65 36L66 42M146 66L149 65M41 102H48M99 18H130M72 109H122', ivory, .64) +
          dot(45, 50, 1.8, ink) + dot(47, 47, .67, ink) + dot(109, 101, .8, ink) : ''}
        ${path(paper, k.grain)}
        ${line('M39 19L50 20', bronze, 2.2)}
        ${line('M39 18L50 19', ink, 1.87)}${line('M40 17.8L49 18.6', '#e0ead9', .87)}
      </g>
      <g transform="translate(93 109) rotate(8)">
        ${shade(pencil, 1, 2.7)}${path(pencil, red, ink, 1.05)}
        ${path('M13-3.6H85V-1.6H13Z', '#f97645')}${path('M13 1H85V3.5H13Z', oxblood)}
        ${path('M0 0L13-4 12-1 14 0 12 1 13 4Z', buff, bronze, .65)}
        ${path('M0 0L5-1.5 6 0 5 1.5Z', red)}
        ${box(78, -4, 5, 8, k.lathe, ink, .78)}
      </g>`;
  }

  function projection(k) {
    const beam = 'M53 46L127 10Q182 1 184 63Q184 132 128 118L53 64Z';
    const lamp = 'M13 40Q8 53 13 68L23 73H46L59 78V31L46 36H24Z';
    const stand = 'M15 111L30 105 33 78H42L44 105 59 111 61 117H13Z';
    const wire = 'M13 63C-1 81 31 85 19 95S1 112 22 113';
    const enamel = k.fade(['#273537', '#477e7c', '#214850', '#0b2129', '#28525a'], true);
    return `
      ${path(beam, k.fade(['#c18038', '#f1bf66', '#ffe6a1', '#fff1c1']), bronze, 1, 'opacity=".85"')}
      ${path('M55 49L126 11 113 40 56 53ZM54 56L141 80 126 86Z', ivory, 'none', 0, 'opacity=".45"')}
      ${oval(140, 64, 44.2, 55.8, '#ffe4a0', bronze, 1)}
      ${oval(140, 64, 41.5, 53.1, '#fff0be', gold, .86)}
      ${group('translate(132 19.5) scale(.89)', path(profile, coal, ink, .86) +
        (k.detail ? path(profile, k.grain) : ''))}
      ${k.detail ? line('M100 62L107 59M111 28L119 21M166 24L172 35M175 92L166 107', ivory, 1) +
        each(14, i => dot(69 + (11 * i) % 38, 43 + (17 * i) % 30, .35 + i % 3 * .2, ivory)) : ''}
      ${line('M84 67V99', ink, 3.8)}${line('M84 68V99', k.lathe, 2.1)}
      ${path('M76 99L79 96 89 96 92 99 92 103H76Z', k.lathe, ink, 1.1)}
      ${group('translate(83 42) scale(.32)', path(profile, coal, ivory, 2.4) +
        dot(11, 37, 4, gold) + dot(-2, 63, 4, gold))}
      ${line(wire, ink, 3.25)}${line(wire, jade, .85)}
      ${shade(stand, 2.4, 3.3)}
      ${path(stand, k.brass, ink, 1.6)}
      ${path('M14 112H60V117H14Z', enamel, ink, 1)}
      ${line('M19 111H54M32 105H42', ivory, .75)}
      ${box(28, 89, 18, 8, k.lathe, ink, 1.05, 2)}
      ${box(32, 97, 10, 7, petrol, ink, .86)}
      ${stud(k, 40, 93, 2.3)}
      ${path('M14 53H19L21 75Q21 79 27 79H46Q52 79 52 75V54H57V75Q57 84 47 84H26Q15 84 15 75Z', k.lathe, ink, 1.3)}
      ${path('M23 37V29Q23 26 26 26H41Q45 26 45 29V37H41V31H27V37Z', petrol, ink, 1.4)}
      ${path(lamp, enamel, ink, 1.8)}
      ${path('M46 37L58 32V77L46 72Z', k.lathe, ink, 1)}
      ${path('M14 41L20 39V71L14 68Z', k.lathe, ink, 1.1)}
      ${box(22, 36, 4.7, 37, k.lathe, ink, 1)}
      ${each(4, i => line(`M${30 + 4 * i} 41v8`, coal, 2.5) + line(`M${30 + 4 * i} 42v5`, red, 1.06))}
      ${line('M29 66H43M29 69H43', jade, 1.12)}
      ${dot(36, 56.5, 6.9, k.brass, ink, 1.45)}
      ${stud(k, 36, 56.5, 3.7)}
      ${oval(58.5, 54.5, 8, 23.8, k.lathe, ink, 1.6)}
      ${oval(59.3, 54.5, 5.7, 20.6, '#ffd470', bronze, .93)}
      ${oval(60.7, 54.5, 3.9, 17.7, '#fff7cd')}
      ${line('M55 37Q50 53 55 71M21 77L23 79M15 44V49', ivory, .86)}
      ${glint(64.5, 49, 7, '#fffadc')}${glint(72, 39, 3, ivory)}
    `;
  }

  function cord(d, width, twist = false) {
    return line(d, '#092d55', width + 1.15) + line(d, blue, width) +
      line(d, sky, width * .36, twist ? 'stroke-dasharray="2.25 1.25"' : '');
  }

  function seam(k) {
    const scene = panorama(k, false);
    const weave = k.pattern(2.2, 2.2,
      line('M0 .6H2.2M1.6 0V2.2', ivory, .42, 'opacity=".33"') +
      line('M0 1.7H2.2M.5 0V2.2', bronze, .36, 'opacity=".24"'));
    const fold = k.fade(['#65462a', '#fff0bd', '#764824', '#fdf4d0', '#fff4d9', '#673c27']);
    function panel(right) {
      const silk = right
        ? 'M104 15Q123 20 145 14Q165 10 180 18L178 36 182 54 179 78 185 102Q169 93 146 99Q125 105 107 99L105 78Z'
        : 'M11 20Q30 11 50 16Q71 22 92 15L91 56 88 99Q67 106 48 100Q28 94 13 103L16 73 12 51 15 38Z';
      const edge = right ? 'M104 15L112 16 115 101 107 99Z' : 'M84 17L92 15 88 99 80 101Z';
      const edgeX = right ? 108 : 88;
      const dir = right ? 1 : -1;
      return `
        ${shade(silk, 2.6, 4)}
        ${path(silk, buff, ink, 1.68)}
        ${k.clip(silk, group(`translate(${right ? 18 : 6} 9) scale(1.23 1.33)`, scene) +
          wash(silk, fold, .24) + (k.detail ? path(silk, weave) : ''))}
        ${path(silk, 'none', ink, 1.35)}
        ${line(right ? 'M112 18Q126 22 146 16T178 20M116 98Q127 102 146 96T182 99M177 22L175 37 179 54 177 78 182 98'
          : 'M14 22Q29 15 49 19T84 19M16 100Q30 92 47 97T80 98M17 25L18 37 15 50 19 75 16 98', ivory, 1.15)}
        ${path(edge, '#f9e9c2', bronze, .97)}
        ${each(k.detail ? 38 : 19, i => {
          const y = 18 + i * (k.detail ? 2.12 : 4.24);
          const x = edgeX + dir * (y - 18) * .043;
          return line(`M${round(x + 2.3 * dir)} ${round(y)}h${-4.9 * dir}q${-2.25 * dir} 1.25 0 2h${4.9 * dir}`, '#b78146', .56);
        })}
        ${each(7, i => {
          const x = edgeX + dir * i * .48, y = 26 + i * 10.6;
          return oval(x, y, 2.4, 2.75, '#b58c53', ivory, .8) + oval(x, y, 1.6, 1.95, ink);
        })}
        ${line(right ? 'M112 18L115 99' : 'M84 18L80 99', ivory, 1.12)}
      `;
    }
    const loops = 'M88 26C92 21 106 21 108 26C109 32 91 33 88 26M98 30C77 39 94 44 108.5 36.6Q99 28 87.5 36.6M98 40C78 48 90 55 109 47Q102 39 87 47M98 51C78 61 94 65 109.5 57.8Q100 51 86.5 57.8';
    const loose = 'M98 59C93 69 91 74 97 77C106 79 105 66 98 68C93 70 91 87 97 90C105 93 106 79 99 81C93 82 90 97 98 103C105 107 104 94 99 95C92 97 97 116 111 117C127 119 141 104 156 111Q163 114 171 112';
    return `
      ${panel(false)}${panel(true)}
      ${group('translate(1 1.2)', line(loops + loose, bronze, 3.4, 'opacity=".32"'))}
      ${cord(loops, 2.45)}${cord(loose, 2.45)}
      ${line('M169 112Q175 114 179 110M170 112Q174 111 177 107M170 112Q175 109 180 113', blue, .86)}
      ${k.detail ? line('M89 25Q96 22 103 24M94 61L102 60M95 74L97 76M97 104Q99 111 105 114M125 114Q140 106 150 110', ivory, .69) : ''}
    `;
  }

  function pulley(k, covered = false) {
    const bracket = 'M36 17L40 10H62L67 17 61 49 55 58H47L41 49Z';
    const base = 'M73 105L86 92H172L184 105V117H73Z';
    const arm = 'M114 97L151 38 160 43 131 103Z';
    const rope = 'M20 95V46A31 31 0 0 1 80 35L91.8 68.3A12 12 0 0 0 109 74.4L152 50';
    const wheel = (x, y, r) => group(`translate(${x} ${y}) scale(${r / 30})`, `
      ${dot(0, 0, 30, k.lathe, ink, 1.8)}
      ${dot(0, 0, 27.1, 'none', bronze, 1.5)}
      ${dot(0, 0, 24.7, k.brass, ink, 1.2)}
      ${dot(0, 0, 21, ink, '#784423', 1.45)}
      ${each(6, i => group(`rotate(${i * 60})`, `
        ${path('M-3-22L-2-9 2-9 3-22Z', k.brass, bronze, .6)}
        ${path('M4-19Q10-18 15-13L8-10 4-11Z', petrol)}
        ${line('M-2-21L-1-12', ivory, .7)}
      `))}
      ${dot(0, 0, 10.5, k.lathe, ink, 1.5)}
      ${dot(0, 0, 7.7, bronze, ivory, .76)}
      ${stud(k, 0, 0, 5.6)}
      ${line('M-26 0A26 26 0 0 1-10-24M3 23A23 23 0 0 0 22 7', ivory, 1.17)}
      ${k.detail ? each(24, i => line('M' + polar(0, 0, 25.8, i * Math.PI / 12) + 'L' + polar(0, 0, 27, i * Math.PI / 12), bronze, .75)) : ''}
    `);
    return `
      ${shade(bracket)}${path(bracket, k.brass, ink, 1.3)}
      ${box(33, 7, 36, 10, k.lathe, ink, 1.35, 2)}
      ${stud(k, 39, 12, 2.4, 15)}${stud(k, 63, 12, 2.4, -10)}
      ${shade(base)}${path(base, k.lathe, ink, 1.6)}
      ${path('M74 105L86 92H172L183 105Z', k.brass, ink, 1.1)}
      ${path('M78 108H179V114H78Z', petrol, ink, .8)}
      ${line('M83 103H174M86 96H170', ivory, .8)}
      ${path('M87 100L97 65Q103 52 110 64L115 100Z', k.brass, ink, 1.5)}
      ${path('M96 98L101 77H105L108 98Z', petrol, ink, .76)}
      ${path(arm, k.brass, ink, 1.7)}
      ${line('M127 90L148 55', ivory, 1.5)}
      ${group('translate(154 42) rotate(31)', `
        ${path('M-6 2Q-5-7-8-16Q-11-28 0-30Q11-28 8-16Q5-7 6 2Z', k.fade(['#661e18', '#c33023', '#f36737', '#b73124', '#711e18']), ink, 1.65)}
        ${line('M-5-18Q-7-24-2-26M-4-10L-3-7', '#ffbd79', 1.35)}
        ${box(-8, -4, 16, 8, k.lathe, ink, 1.25, 1.5)}
        ${line('M-7 1H7', bronze, .9)}
      `)}
      ${dot(122, 99, 14.5, k.brass, ink, 1.7)}
      ${dot(122, 99, 10.7, petrol, ink, .87)}
      ${stud(k, 122, 99, 7.6, 23)}
      ${stud(k, 83, 111, 2.35)}${stud(k, 174, 111, 2.35)}
      ${box(139, 95, 32, 9.5, '#ffdc93', bronze, .85, 1)}
      ${type(155, 102.5, covered ? 'III' : 'BOX C', 7.7, covered ? 12 : 25, ink, roman)}
      ${wheel(51, 46, 30)}${wheel(103, 64, 11.6)}
      ${group('translate(2 2)', line(rope, ink, 4.6, 'opacity=".28"'))}
      ${cord(rope, 3.65, true)}
      ${dot(151, 50, 5.25, k.brass, ink, 1.25)}${stud(k, 151, 50, 2.8)}
      ${path('M17 89H23L26 97 33 100 34 107H6L7 100 14 97Z', k.brass, ink, 1.3)}
      ${box(6, 100, 28, 8.5, k.lathe, ink, 1.15, 1.1)}
      ${stud(k, 20, 96, 2.7)}${stud(k, 10, 104, 1.9)}${stud(k, 30, 104, 1.9)}
      ${cord('M11 109Q8 116 13 122M29 109Q31 114 28 122', 3.55, true)}
      ${box(16, 85, 8, 6, k.lathe, ink, .96, 1)}
      ${glint(33, 26, 4.65)}${glint(154, 38, 4.2)}${glint(111, 95, 3.45)}
    `;
  }

  const plates = { A: programme, B: certificate, C: knife, D: cutout, E: ticket, F: catalogue, G: freight, H: cue, shadow: projection, silk: seam, rig: pulley, coveredRig: k => pulley(k, true) };
  window.giantPlate = (key, detail = false) => {
    if (!Object.prototype.hasOwnProperty.call(plates, key)) return '';
    const kit = workshop(detail);
    const art = plates[key](kit);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 196 132" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round" style="letter-spacing:normal;text-shadow:none;text-transform:none"><defs>${kit.defs.join('')}</defs>${art}</svg>`;
  };
})();
