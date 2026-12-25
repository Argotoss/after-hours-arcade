'use strict';

// Each plate uses solid shapes and cut lines. No document-wide paint servers or IDs.
window.ChamberPortrait = (() => {
  const ink = '#182d2b', paper = '#f6e8c7', ivory = '#fff5db';
  const path = (d, fill = ink) => `<path fill="${fill}" d="${d}"/>`;
  const line = (d, stroke = ink, width = 1) =>
    `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
  const rim = (d, fill, width = 1.8) =>
    `<path fill="${fill}" stroke="${ink}" stroke-width="${width}" d="${d}"/>`;
  const dot = (x, y, r, fill = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');

  // Tapered parallel graver marks, laid along a contour.
  function hatch(x, y, n, dx, dy, length, rise, color = ink, weight = .75) {
    const across = Math.abs(rise) > Math.abs(length) ? `h${weight}` : `v${weight}`;
    const cuts = repeat(n, i => {
      const t = 1 - .38 * Math.pow(2 * i / (n - 1) - 1, 2);
      return `M${+(dx*i).toFixed(1)} ${+(dy*i).toFixed(1)}l${+(length*t).toFixed(1)} ${+(rise*t).toFixed(1)}${across}Z`;
    });
    return group(`translate(${x} ${y})`, path(cuts, color));
  }

  function mix(a, b, amount) {
    return '#' + [1, 3, 5].map(i => {
      const channel = hex => parseInt(hex.slice(i, i + 2), 16);
      return Math.round(channel(a) * (1 - amount) + channel(b) * amount).toString(16).padStart(2, '0');
    }).join('');
  }

  // The same flecks stay put as the delegate changes expression.
  const flecks = line(repeat(105, i => `M${(i*67 + i*i*11)%112} ${(i*73 + i*i*7)%131}h${i%3 + .5}`), paper, .72);
  const ruling = repeat(44, i => `M0 ${i*3}h112`);
  const fibers = line(repeat(26, i => `M0 ${i*5+1}h112`), paper, .45);
  function stock(accent) {
    return path('M0 0H112V130H0Z', mix(paper, accent, .18))
      + line(ruling, mix(paper, accent, .44), .62) + fibers;
  }

  function engraver(mood, color, complexion) {
    const signed = mood === 'signed', blocked = mood === 'blocked';
    const accent = mix(color, '#a78c67', .16), cloth = mix(ink, accent, .47);
    const glint = mix(accent, paper, .55), skin = complexion;
    const shade = mix(skin, '#613d2b', .36), half = mix(skin, ink, .53);
    const light = mix(skin, ivory, .54), lip = mix(skin, '#8e3927', .62);

    // Both eyes are drawn from the bridge outward. Mirror the cut but keep the
    // gaze and the tiny reflection on the same side of both pupils.
    function eye(x, y, span, slant, gaze, brow, lift = 0) {
      const side = Math.sign(span);
      const pupil = (gaze + (blocked ? -1 : 0)) * side;
      const arch = signed ? 'M-6 -5Q1 -8 6 -5L8 -3Q2 -6 -5 -3Z'
        : blocked ? 'M-6 -3L6 -7L9 -6Q3 -5 -4 -1Z'
        : 'M-6 -6Q2 -10 6 -7L9 -4Q3 -7 -5 -4Z';
      const lower = signed ? .9 : blocked ? 1.2 : 2;
      const upper = blocked ? -1 : -2;
      return group(`translate(${x} ${y}) rotate(${slant}) scale(${span} 1)`,
        group(`translate(0 ${mood === 'open' ? -lift : 0}) scale(1 ${brow})`, path(arch))
        + path(`M-5.8 .6Q-.8 ${2*upper-.5} 6 -.6Q1 ${2*lower} -5.8 .6Z`, ivory)
        + group(`translate(${pupil} ${(upper+lower)/2}) scale(1 ${(lower-upper)/4})`,
          dot(0, 0, 2.15) + dot(-.65*side, -.65, .56, ivory))
        + path(`M-6 .8Q-1 ${2*upper-2.7} 5.7 -1.5L7.8 -2.2L6 .2Q.5 ${2*upper-1} -6 .8Z`)
        + line(`M-3.1 ${lower-.2}Q1 ${lower+1} 5 .3`, ink, .85)
        + (signed ? line('M5 1l4 1.5M4 3l2 1.8', half, .9)
          : line('M.5 4Q4 4 6 1.8', half, .8)));
    }

    function mouth(x, y, width, angle, fullness = 1) {
      const lips = signed
        ? path('M-11 -2L-3 -1.7L0 -1L3 -1.6L11 -2Q1 8 -11 -2Z', lip)
          + path('M-11.8 -3Q0 1.5 11.8 -3Q1 6 -11.8 -3Z')
          + path('M-7 -1Q0 .4 7 -1Q1 2.7 -7 -1Z', ivory)
          + line('M-11 -4l-1.6 2.7M11 -4l1.5 2.7', ink, 1.15)
        : blocked
          ? path('M-10 1.4Q-1 -3 10 1.4Q1 4 -10 1.4Z', lip)
            + path('M-11.5 2.9L-9 -.1L-2 -1L2 -.7L9 0L11.5 2.8Q0 .1 -11.5 2.9Z')
            + line('M-6 4Q0 2.9 5 4', half, 1.2)
          : path('M-10 0L-3 -2.6L0 -1.7L3 -2.4L10 -.3Q0 7 -10 0Z', lip)
            + path('M-11 -.9Q-4 -.9 0 -.3L11 -1L9 .6L0 1.2L-9 .7Z')
            + line('M-3 2.2h5', light, .9);
      return group(`translate(${x} ${y}) rotate(${angle}) scale(${width/22} ${fullness})`,
        lips + path('M-5 5Q0 6 5 4.7Q2 7.8 -5 5Z', half));
    }

    const frown = (x, y) => blocked
      ? group(`translate(${x} ${y})`, path('M-3 -6L-.7 0L-1.5 3ZM2 2L4 -6L3 1Z', half)) : '';
    const ear = (x, y, side) => group(`translate(${x} ${y}) scale(${side} 1)`,
      rim('M-2 2Q5 -5 7 3Q8 10 3 16Q0 18 -2 14Z', skin, 1.5)
      + path('M0 5Q5 -1 5 5L2 12L2 8L0 8L4 4Q3 3 0 5Z', half));
    const head = art => group(`rotate(${signed ? 2.5 : blocked ? -2 : 0} 56 83)`, art);
    return {accent, cloth, glint, skin, shade, half, light, eye, mouth, frown, ear, head};
  }

  // Vale — a sculpted wave, a single strand of pearls and a shawl lapel.
  function vale({accent, cloth, glint, skin, shade, half, light, eye, mouth, frown, ear, head}) {
    return path('M19 54C13 26 26 9 44 8Q62 1 74 13C93 16 92 48 89 60Q87 72 96 77Q93 86 79 87L83 90Q62 96 30 88Q19 89 13 79L19 78Q12 69 19 54Z')
      + path('M0 130L3 111Q7 102 37 94L40 78H71L75 94Q104 99 109 112L112 130Z')
      + rim('M40 69L69 74L72 94L81 98L58 132L31 98L39 93Z', skin)
      + path('M39 74L71 77L71 88L51 100L38 94Z', shade)
      + path('M40 74L69 80L53 94L39 89Z')
      + hatch(41, 90, 5, 1.1, 1.6, 12, 4, half, 1)
      + path('M29 97Q55 122 82 96L69 131H42Z', ivory)
      + path('M1 130L5 111Q9 104 31 98L45 130ZM110 130L106 111L82 98L68 130Z', cloth)
      + rim('M35 88L55 131H43L19 111L26 107L20 103ZM73 89L61 131H72L95 109L87 106L93 103Z', accent)
      + line('M34 93L50 128M75 95L65 128M7 111L3 128', glint, 1.5)
      + hatch(11, 111, 8, 1.9, 1.1, -6, 16, ink, 1.6)
      + repeat(11, i => dot(38 + i*3.5, 106 - .39*(i-5)**2, 1.9) + dot(38 + i*3.5, 105.6 - .39*(i-5)**2, 1.45, ivory))
      + head(ear(33, 49, -1)
        + rim('M31 38L42 22L67 19Q82 22 83 44L81 52L82 58L77 72L67 83Q63 87 55 85L42 78Q34 73 32 61L34 55Z', skin)
        + path('M31 41L42 26L71 23L80 38L68 30L42 41L39 50L43 59L51 61L43 66L48 76L59 85L44 79L35 70L32 60Z', shade)
        + path('M40 46L49 44L56 47L48 47L42 51ZM66 44L78 42L80 47L74 45L66 48Z', shade)
        + path('M43 56L55 54L50 60ZM68 54L79 52L73 59ZM54 35L67 30L74 38L56 39Z', light)
        + hatch(35, 57, 8, .7, 2.1, 7, 3, half)
        + eye(48, 51, -1.07, -2, .5, .92, 1.1) + eye(71, 49.5, .92, -5, .5, .95)
        + frown(60, 46)
        + path('M59 49L64 60L66 62L61 65L56 63L61 61Z', shade)
        + line('M61 52L64.8 61L63 62.5M56 62l1 1.6 2.5 .4M61 64l2 -1', ink, 1.2)
        + mouth(60.5, 71.4, 20, -4, 1.12)
        + path('M27 58C15 41 22 14 42 10C59 3 72 8 77 17Q90 26 84 52L80 39Q71 36 67 24Q57 37 37 42L35 57L31 49Z')
        + path('M23 41Q29 15 56 15Q37 19 31 33Q50 29 66 16Q50 35 23 41ZM69 17Q82 20 84 39Q79 27 69 17Z', cloth)
        + line('M24 33Q34 12 54 12M31 34Q54 28 62 18M40 37Q61 30 67 19M74 17Q84 22 86 35', glint, 1)
        + dot(30, 65, 3.6) + dot(30, 65, 2.6, paper) + dot(29.3, 64.2, 1.1, ivory)
        + dot(76.5, 60, .85));
  }

  // Bell — a low cloth cap, salt stubble and a ribbed dockside jersey.
  function bell({accent, cloth, glint, skin, shade, half, light, eye, mouth, frown, ear, head}) {
    return path('M0 130V108Q4 101 23 95L30 82L78 80L92 94Q106 96 112 106V130Z')
      + rim('M31 70H77L81 96Q59 114 33 100Z', shade)
      + path('M31 76L77 74L72 88L41 103L32 99Z')
      + rim('M24 90Q54 111 86 88L82 107L71 131H35L28 107Z', cloth, 2.5)
      + line('M29 96Q54 115 82 95M30 105Q54 124 80 103', glint, 1.4)
      + repeat(14, i => line(`M${32+i*3.5} ${108 - .23*(i-6.5)**2}l${(i-6.5)*.4} 7`, ink, 1.65))
      + path('M1 130V109L21 99L29 130ZM111 130V107L93 100L83 130Z', accent)
      + rim('M14 100L27 83L46 131H29L17 117L24 110L12 109ZM81 81L98 99L102 107L86 109L94 116L76 131H64Z', cloth, 2.4)
      + line('M26 90L41 129M83 88L68 129M5 111L14 107M100 104L109 108', glint, 1.6)
      + hatch(93, 112, 7, 2.4, .4, -7, 17, ink, 1.2)
      + dot(28, 119, 3) + dot(28, 119, 1.8, glint)
      + head(ear(28, 48, -1) + ear(82, 49, 1)
        + rim('M26 34L75 26L84 47L81 58L80 70L75 81L62 89L41 89L31 83L26 71L25 61L27 54L24 46Z', skin, 2.3)
        + path('M25 40L74 28L82 45L76 62L69 63L71 73L65 82L56 87L42 88L61 88L74 80L79 69L83 47L74 30L26 35Z', half)
        + path('M25 41L73 33L80 47L65 43L57 47L48 45L35 49L27 52ZM74 46L80 46L76 61L68 69L64 78L55 84L42 81L33 76L26 64L29 76L34 83L43 88L61 88L73 79L79 68L81 53Z', shade)
        + path('M27 58L41 55L36 62L29 63ZM55 57L68 55L61 63L54 61ZM40 77L54 78L50 81L42 80Z', light)
        + path('M68 35L85 33L83 52L80 54L77 64L73 62L75 48Z')
        + hatch(75, 43, 6, 1.1, 1, -2, 8, glint)
        + eye(37, 51, -.91, 4, -.35, 1.24) + eye(60.5, 51.5, 1.14, 2, -.35, 1.18, .7)
        + frown(48, 47)
        + path('M48 51L43 59L40 63L46 67L53 64L52 61L49 62Z', shade)
        + line('M45 53L40 62L41 64L45 65M48 65l3 -2 2 1M56 59L53 60M32 56l6 1M58 57l7 -1M68 52l5 -2M68 54l5 2', ink, 1.25)
        + path('M39 64L34 69L33 75L35 71ZM55 63L65 70L66 77L62 70Z', half)
        + hatch(28, 65, 6, .9, 2.4, 4, 3, half, 1.2)
        + hatch(77, 62, 8, -.9, 2.4, -6, 4, half, 1.2)
        + hatch(38, 82, 10, 2.7, .07, 1.5, 4.5, half, 1)
        + line('M32 65l1 2M29 62l1 2M35 78l1 2M39 80l.5 1M62 79l1 -2M69 64l2 -2M67 68l2 -2M57 81l1 -2', half, 1.2)
        + mouth(49, 73, 23.5, 1.5, .95)
        + rim('M13 38Q9 35 14 29Q23 14 40 10L50 8L72 12Q87 16 93 29L89 40L80 43L69 35L28 42Z', accent, 2.5)
        + path('M13 34Q22 27 47 25L71 26L58 17L80 24L89 34L88 39L78 42L67 35L31 41Z', cloth)
        + line('M18 29Q28 21 51 20L69 23M37 24Q43 15 50 10M53 10Q75 16 83 32', glint, 1.35)
        + hatch(29, 21, 7, 3, -.9, -8, 8, paper, .8)
        + path('M7 39Q27 28 59 29L78 35L69 39Q46 37 25 45L12 44Z')
        + path('M10 39Q38 28 67 34L40 35L20 41Z', glint)
        + line('M24 43L48 38L62 37', accent, 1.2));
  }

  // Merr — pale hair rolled under a printed kerchief, a wheat pin on wool.
  function merr({accent, cloth, glint, skin, shade, half, light, eye, mouth, frown, ear, head}) {
    return rim('M31 65Q11 63 13 77L20 83L7 101L28 95L30 110L42 83Z', accent)
      + path('M17 76L34 71L19 83L27 82L14 95L32 88L34 99L40 81Z', cloth)
      + line('M14 96L26 84M18 72Q24 78 35 75', glint, 1.5)
      + rim('M21 57Q16 32 31 18Q38 9 58 8L72 12Q90 20 92 50L90 74L81 92L28 89Z', accent, 2.2)
      + path('M23 51L30 67L25 77L34 87L78 91L90 70L87 41L74 43Z', cloth)
      + line('M23 53C21 9 75 -5 89 47M24 60Q31 20 54 21Q81 18 89 57', glint, 1.5)
      + repeat(15, i => {
        const a = i * Math.PI / 14;
        return dot((56 - 31*Math.cos(a)).toFixed(1), (48 - 31*Math.sin(a)).toFixed(1), 1.25, paper);
      })
      + path('M0 130L5 110Q11 101 37 93L39 75H72L76 93Q101 99 108 112L112 130Z')
      + rim('M39 71H72L73 95L58 114L37 96Z', skin)
      + path('M38 74L71 73L73 95L61 104L41 95L52 94Z', shade)
      + path('M39 74L70 78L68 93L47 91Z')
      + path('M2 130L7 112L31 98L48 130ZM110 130L104 111L80 99L63 130Z', cloth)
      + hatch(12, 111, 9, 2.2, -.8, -9, 22, glint, 1.3)
      + hatch(83, 106, 9, 2.5, 1, 7, 18, ink, 1.7)
      + rim('M35 90L56 110L42 116Q22 112 27 99ZM74 89L56 110L70 116Q93 111 85 98Z', paper)
      + line('M33 95L49 109M77 94L64 110M56 110V130', accent, 2.1)
      + dot(56, 117, 5) + dot(56, 117, 3.4, accent) + dot(55, 116, 1.1, ivory)
      + group('translate(81 119) rotate(29)', line('M0 9V-8', paper, 1.2)
        + repeat(3, i => path(`M0 ${4-i*4}q-5 -1 -5 -5q4 1 5 5q5 -1 5 -5q-4 1 -5 5`, paper)))
      + head(ear(30, 50, -1) + ear(82, 50, 1)
        + rim('M28 42L40 27L57 23L76 29L83 43L81 55L83 62L78 75L68 84L60 88H49Q37 84 32 74L28 63L30 53Z', skin, 2)
        + path('M29 43L41 31L65 26L77 31L82 43L79 54L81 61L77 74L65 84L54 87L68 73L67 66L73 60L71 51L73 44L62 35L51 32L37 41L31 54Z', shade)
        + path('M31 58L43 56L47 60L36 64ZM58 58L72 55L67 62L59 62ZM43 40L55 34L64 39Z', light)
        + line('M42 40Q53 37 63 40M47 36L57 35M32 50l4 2M31 54h4M72 51l5 -2M72 53l5 2M37 57l6 1M60 58l8 -1', half, .95)
        + hatch(79, 59, 7, -.7, 2.3, -7, 4, half, .95)
        + eye(42, 51.5, -.93, 2, -.45, .87) + eye(64.5, 51, 1.02, -2, -.45, .85, 1.2)
        + frown(53, 47)
        + path('M53 49L51 60L47 63L53 66L59 63L55 61Z', shade)
        + line('M51 54L48 61L48 63M47 64l4 1M54 65l3 -1.6 1.6 1M45 65Q39 68 39 74M60 65Q67 70 66 76M43 79l4 3M62 79l-3 3', ink, 1.1)
        + mouth(52.5, 73, 21, -1, .87)
        + path('M26 54Q19 37 35 27Q44 20 55 24Q72 18 83 36Q88 43 82 57L77 51L74 44L64 38L56 30Q51 38 41 39L34 43L30 55Z')
        + path('M26 45Q28 25 52 26L46 31L53 29Q49 36 37 37L29 46L34 36ZM57 26Q79 22 83 47L76 37L79 45L61 33Z', paper)
        + line('M29 39Q34 31 48 28M34 38L46 32M62 27Q75 29 80 38M61 30L73 38', half, 1.2)
        + dot(27, 66, 2.2, ink) + dot(84, 66, 2.2, ink)
        + dot(27, 66, 1.35, glint) + dot(84, 66, 1.35, glint));
  }

  // Kell — a long profile, brushed silver temples, pencil moustache and silk bow.
  function kell({accent, cloth, glint, skin, shade, half, light, eye, mouth, frown, ear, head}) {
    return path('M0 130L2 112Q4 105 13 102L36 91L40 74L72 72L75 89L100 101Q110 103 112 121V130Z')
      + rim('M38 66L70 70L73 97L56 108L36 94Z', shade)
      + path('M39 69L72 81L71 88L58 99L37 91Z')
      + path('M35 88L57 101L73 87L83 101L69 131H44L27 98Z', ivory)
      + path('M4 130L6 111L30 97L49 130ZM110 130L105 107L81 96L69 130Z', cloth)
      + repeat(6, i => line(`M${9+i*4} ${110-i*1.9}l-3 31M${82+i*4} ${99+i*1.9}l5 31`, glint, .75))
      + rim('M35 85L50 130H42L20 111L28 106L18 103ZM74 85L65 130H73L94 111L87 107L95 101Z', ink)
      + line('M32 91L45 128L24 110M77 91L69 128L90 111M34 88L41 95M47 98L56 108L68 95', glint, 1.3)
      + path('M80 121L86 114L89 117L95 112L100 119Z', paper)
      + line('M79 122L103 119', ink, 3)
      + rim('M55 103Q45 97 40 99L41 112L54 109H61L73 113L75 99L61 103Z', accent, 2.2)
      + path('M42 101L54 105L44 106L51 107L42 110ZM72 101L63 106L72 109L67 105Z', cloth)
      + rim('M54 102H61V110H54Z', accent, 1.4) + dot(57, 118, 1.4) + dot(57, 126, 1.4)
      + head(ear(33, 47, -1)
        + rim('M31 31L45 17L65 16Q80 18 82 37L80 49L83 56L80 65L78 78L69 87L57 87L42 78L34 68L32 56Z', skin, 2)
        + path('M32 38L42 26L49 36L40 45L46 55L39 63L47 76L57 85L42 77L34 68L32 55ZM42 46L49 40L57 44L54 47ZM68 43L77 39L80 44L72 45Z', shade)
        + path('M46 34L56 24L70 20L78 34L64 32L56 37ZM44 55L56 53L51 60L46 59ZM69 53L80 51L78 56L71 59ZM55 79L71 78L66 82H60Z', light)
        + hatch(35, 54, 9, .8, 2.5, 9, 5, half, 1.1)
        + line('M55 31L68 29M51 36L61 35L72 36M39 51l-4 1M45 55l5 1M72 54l5 -2', half, .9)
        + eye(48.5, 49.5, -1.08, -3, .65, .96, 1.6) + eye(71, 48, .82, -4, .65, .98)
        + frown(61, 43)
        + path('M61 46L60 57L56 62L59 65L67 64L69 61L65 58Z', shade)
        + path('M62 50L68 61L65 62Z', light)
        + line('M63 51L69 61L66 63M57 61L56 63L61 64M62 64l2 -1M53 63Q48 66 47 74M71 63L76 69', ink, 1.2)
        + mouth(62, 72.5, 21, -2, 1.05)
        + path('M61 66L61 68Q55 68 49 71L51 68L56 66ZM63 66Q72 64 75 70L64 68Z')
        + path('M30 50Q18 32 29 20Q35 13 41 13Q52 4 70 9Q85 12 83 26L81 31L75 21Q65 19 57 25L50 24Q47 27 44 31L38 34L39 45L36 57L33 56L32 49Z')
        + path('M29 27Q35 13 55 15Q71 9 79 19L68 16L53 21Q42 18 29 27Z', cloth)
        + path('M27 30L41 24L35 30L42 28L36 36L36 50L31 39L30 43Z', glint)
        + line('M29 34L36 29M31 39L36 34M34 44L35 39', ink, 1.15)
        + line('M32 23Q39 16 53 17L66 13M44 13Q57 8 68 11M59 21Q75 13 80 22', paper, .95));
  }

  // Arven — a high chignon, upswept spectacle frames and a starched collar.
  function arven({accent, cloth, glint, skin, shade, half, light, eye, mouth, frown, ear, head}) {
    return path('M0 130L5 110L12 104L34 96L41 81L71 80L77 94L104 106L109 113L112 130Z')
      + rim('M41 69H71L72 94L54 114L38 94Z', skin)
      + path('M42 77L71 69L71 92L54 106L60 91L47 88Z', shade)
      + path('M41 75L68 76L69 85L56 94L42 84Z')
      + hatch(69, 84, 6, 0, 2, -10, 7, half)
      + path('M5 130L11 110L35 98L45 130ZM110 130L103 109L76 97L64 130Z', cloth)
      + path('M6 130L11 111L30 105L20 115L35 130ZM106 130L99 111L86 104L94 114L75 130Z')
      + rim('M36 88L55 109L73 88L83 97L67 126L54 111L41 126L27 98Z', ivory, 2.2)
      + path('M29 97L41 116L52 109L43 121ZM78 97L67 117L58 109L66 122Z', glint)
      + line('M36 93L52 109M73 94L57 109M20 107L12 127M91 106L104 126', paper, 1)
      + rim('M53 109L61 111L67 131H40L48 111Z', accent)
      + path('M50 110L54 115L51 129L60 130L56 115L59 110Z')
      + dot(54, 110, 4.8) + dot(54, 110, 3.2, glint) + dot(53, 109, 1.4, ivory)
      + head(path('M32 62C20 54 19 24 34 17Q44 8 61 11C68 -2 89 6 90 18Q94 29 85 34Q90 56 77 71L67 78Z')
        + path('M62 15Q73 1 85 13L74 11L87 19L85 28Z', cloth)
        + line('M68 10Q83 5 88 22M74 14Q86 18 85 27', glint)
        + ear(78, 49, 1)
        + rim('M28 34L38 22L58 19L77 29L80 49L76 59L74 69L61 80L55 84H47L37 77L31 66L28 55L29 48Z', skin)
        + path('M30 43L36 24L61 23L76 28L79 48L74 56L74 68L58 81L51 82L63 70L66 63L59 58L71 52L68 39L52 29L37 37Z', shade)
        + path('M35 41L45 34L53 30L65 38ZM32 57L44 57L39 63ZM55 56L69 55L59 62ZM43 77L54 78L51 81Z', light)
        + hatch(74, 57, 7, -.75, 2.3, -6, 4, half, .85)
        + path('M27 48C16 26 34 11 52 12Q69 9 81 25Q90 42 79 53L76 58L73 44Q53 37 46 25Q42 35 31 39L30 48Z')
        + path('M25 35Q29 19 48 16L35 23L42 22L30 34ZM49 19Q71 11 82 35Q69 23 59 23Q72 31 78 39Q62 35 49 19Z', cloth)
        + line('M28 33Q34 25 42 22M47 20Q62 15 73 23M51 24Q63 35 75 37M56 22L73 32', glint, 1)
        + eye(40, 50, -.88, 3, -.55, 1, .6) + eye(62, 50.5, 1, -3, -.55, .91, 1.1)
        + frown(50, 45)
        + path('M51 51L48 58L45 63L50 65L56 63L53 60Z', shade)
        + line('M49 53L45 62L48 64M51 64l2 -1.5 2 .8', ink, 1.2)
        + mouth(50.5, 70.7, 18, 1, 1.16)
        + line('M29 46Q29 56 35 58Q47 61 49 49M54 49Q56 59 65 59Q73 59 75 46', ink, 1.9)
        + path('M25 43Q38 44 48 47L51 48L55 47Q66 44 79 43L78 48L75 50L73 47Q64 46 56 49L54 52L52 50L50 50L48 52L47 49Q38 46 31 47L30 51L26 48Z')
        + line('M77 46L83 49', ink, 2.1)
        + dot(28.3, 46, .95, ivory) + dot(75.6, 46, .95, ivory)
        + line('M32 48l-1 3M35 48l-2 5M58 48l-2 4', ivory, 1.1)
        + rim('M81 63L84 68L81 72L78 68Z', accent, 1.4));
  }

  // Yar — a close brush cut, a square jaw and a stiff service tunic.
  function yar({accent, cloth, glint, skin, shade, half, light, eye, mouth, frown, ear, head}) {
    return path('M0 130V105L9 99L30 92L33 71H79L82 92L104 99L112 104V130Z')
      + path('M2 130V106L34 96H78L110 106V130Z', cloth)
      + rim('M32 68H80V96L56 108L32 96Z', shade)
      + path('M31 70H81L78 88L58 103L33 88Z')
      + rim('M30 83L55 98V112L25 97ZM82 83L57 98V112L87 97Z', accent, 2.4)
      + line('M31 87L53 100M81 87L59 100', glint, 1.6)
      + path('M32 91L44 98L43 102L31 95ZM80 91L68 98L69 102L81 95Z', ink)
      + rim('M2 104L24 96L32 101L5 111ZM110 104L88 96L80 101L107 111Z', accent, 2.2)
      + line('M5 106L23 99M107 106L89 99', glint, 1.7)
      + dot(25, 101, 2) + dot(87, 101, 2)
      + path('M5 111L14 111L23 130H13ZM107 111L98 111L89 130H99ZM52 111H58V130H52Z')
      + hatch(25, 109, 9, 2, .5, 6, 18, ink, 1.4)
      + dot(56, 120, 4) + dot(56, 120, 2.4, glint)
      + rim('M70 115H92V121H70Z', paper, 1.6)
      + path('M74 116H79V120H74ZM83 116H91V120H83Z', accent)
      + line('M69 125H93', ink, 2)
      + head(ear(27, 47, -1) + ear(85, 47, 1)
        + rim('M26 30L34 17L54 13L75 15L86 29L84 46L86 59L82 77L70 88L63 91H48L41 88L30 78L26 61L28 50Z', skin, 2.3)
        + path('M27 29L39 26L33 40L30 50L37 60L34 66L41 80L48 88L35 80L29 69L27 57L29 48ZM68 24L82 30L85 42L82 50L85 59L81 76L69 87L60 90L68 81L71 73L65 67L71 60L77 56L75 42Z', shade)
        + path('M32 42L47 44L54 50L44 48L37 50ZM59 49L65 44L79 42L75 49L67 47ZM41 64L47 61L40 74L39 80ZM65 63L73 68L74 79L71 71Z', half)
        + path('M37 33L52 28L69 33L58 36ZM33 57L48 57L40 62ZM63 57L77 56L70 62ZM48 82L63 81L60 85H49Z', light)
        + line('M37 36L49 34H64L75 35M42 39L52 38L59 39L68 38M38 31L48 30M29 52l5 2M77 53l5 -2M38 57l5 1 4 -1M64 57l5 1 5 -2', half, 1.1)
        + hatch(83, 58, 9, -.6, 2.4, -7, 4, half, 1.15)
        + hatch(29, 61, 6, .7, 2.9, 6, 4, half, .9)
        + eye(43.5, 52, -1.05, 2, 0, 1.25) + eye(68, 52, 1.07, -2, 0, 1.25)
        + frown(56, 46)
        + path('M53 51L52 59L47 65L52 68L60 68L65 65L60 60L58 51L56 62L51 64Z', shade)
        + path('M56 52L54 61L52 64L58 63Z', light)
        + line('M52 56L51 61L47 64L48 66L52 66L54 67M59 55L60 61L64 64L64 66L60 66L58 67M56 68v2M46 66l-4 6M66 66l4 7M56 83l.6 2', ink, 1.25)
        + mouth(56, 75.5, 23, 0, .94)
        + path('M27 54L23 30L26 19L32 13L31 10L45 11L43 8L61 10L70 8L69 11L80 13L87 22L89 33L84 54L80 45L80 34L73 26L65 25L56 28L44 25L37 27L32 35L31 48Z')
        + path('M26 36L27 22L35 15L50 15L46 12L60 14L74 13L82 19L86 33L82 29L83 38L75 24L68 22L56 25L43 22L34 25L29 37L29 29Z', paper)
        + hatch(33, 17, 8, 2.9, -.3, 3.2, 7, half, 1.4)
        + hatch(58, 15, 7, 3, .3, -2, 7, half, 1.4)
        + line('M27 27L31 22M84 26L80 22M29 39L28 44M83 39L84 44', glint, 1.35));
  }

  const plates = {
    core:  [vale,  '#f0d2a4'],
    labor: [bell,  '#d9ac7e'],
    field: [merr,  '#e5c28c'],
    port:  [kell,  '#b97e52'],
    law:   [arven, '#efd5ac'],
    guard: [yar,   '#dfb38b']
  };
  return function ChamberPortrait(id, mood, color) {
    const [draw, complexion] = Object.prototype.hasOwnProperty.call(plates, id) ? plates[id] : plates.core;
    const hex = typeof color === 'string' && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color) ? color : '#52716a';
    const accent = hex.length === 4 ? hex.replace(/[\da-f]/gi, digit => digit + digit) : hex;
    const tools = engraver(mood, accent, complexion);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 112 130" aria-hidden="true" focusable="false" overflow="hidden" stroke="none" stroke-linecap="round" stroke-linejoin="round">'
      + stock(tools.accent) + draw(tools)
      + `<g opacity=".18">${flecks}</g></svg>`;
  };
})();
