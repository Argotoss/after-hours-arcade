(() => {
  'use strict';

  const ink = '#102f39', deep = '#0c2332', cream = '#fff1c8', light = '#fff9e4';
  const gold = '#edb753', glint = '#ffe598', jade = '#219785';
  const path = (d, fill = ink, stroke = 'none', w = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const draw = (d, fill, w = 1.65, edge = ink) => path(d, fill, edge, w);
  const line = (d, stroke = ink, w = 1) => path(d, 'none', stroke, w);
  const oval = (cx, cy, rx, ry, fill, stroke = 'none', w = 1) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const dot = (x, y, r, fill, edge, w) => oval(x, y, r, r, fill, edge, w);
  const turn = (t, content) => `<g transform="${t}">${content}</g>`;
  const star = (x, y, r, color = light) =>
    turn(`translate(${x} ${y}) scale(${r})`, path('M0-1Q.1-.12.8 0Q.1.12 0 1Q-.1.12-.8 0Q-.1-.12 0-1Z', color));
  const stops = colors => colors.map((color, i) =>
    `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('');
  const gradient = (id, colors, x = 1, y = 1) =>
    `<linearGradient id="${id}" x2="${x}" y2="${y}">${stops(colors)}</linearGradient>`;
  const svg = (defs, content) =>
    `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="presentation" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${content}</svg>`;

  // The brass rim is struck twice, with a ring of fine marks between the lips.
  function portrait(id, prefix) {
    const ref = name => `url(#${prefix}-${name})`;
    const brass = ref('brass'), coat = ref('coat'), face = ref('skin');
    let paintBust = ada, skin = ['#cd7550', '#f4af75', '#ffdaa0', '#e39260'];
    if (id === 'orin') {
      paintBust = orin;
      skin = ['#a25238', '#d08052', '#efb67a', '#c86b46'];
    } else if (id === 'lin') {
      paintBust = lin;
      skin = ['#d58758', '#f1b77f', '#ffe1a9', '#ec9c6b'];
    } else if (id === 'noor') {
      paintBust = noor;
      skin = ['#703b32', '#a65437', '#d78a51', '#9e5139'];
    }
    const defs =
      gradient(prefix + '-brass', ['#995326', '#ffde7d', '#cf8335', '#ffea96', '#a96229'], .45) +
      gradient(prefix + '-sky', ['#5bb1a4', '#b4ddc1', '#fff0bd'], .15) +
      gradient(prefix + '-coat', ['#326078', '#183e54', '#102639'], .25) +
      gradient(prefix + '-skin', skin, 1, .2) +
      `<clipPath id="${prefix}-round"><circle cx="50" cy="50" r="44.7"/></clipPath>`;
    const sky =
      dot(50, 50, 45, ref('sky')) + dot(77, 45, 16, '#fff0bc') +
      path('M1 43H17L27 45H4ZM68 34H89L99 36H75ZM72 55L82 53H99V55Z', light) +
      line('M3 51H21M6 54H25M72 59H96M76 62H98M5 57H18M75 26H94M11 28H23', '#fcf2ce', 1.1) +
      path('M0 64L9 62L15 63L32 60L69 65L82 62L89 63L97 60V100H0Z', '#428e8e') +
      line('M8 67H25M74 68H88M78 71H92M15 70H23', '#cce0bc', 1.1) +
      path('M75 46Q78 45 80 46.5Q81 43.5 86 43Q82 44.4 80.4 48Q78.2 46.4 75 46ZM83 51Q85 49.6 87 50Q89 47 92 48Q89 48.6 87.6 51.3Q85 50.7 83 51Z');
    const reverse = id === 'lin' || id === 'orin';
    const scene = sky + paintBust(face, coat, brass);
    const rim =
      dot(50, 50, 48.7, brass, ink, 1.8) +
      dot(50, 50, 47.4, 'none', '#ffedac', .65) +
      '<circle cx="50" cy="50" r="46.4" fill="none" stroke="#80461f" stroke-width="1.15" stroke-dasharray=".35 2.08"/>' +
      dot(50, 50, 45.1, 'none', ink, 1.35);
    const studs = [0, 90, 180, 270].map(a => turn(`rotate(${a} 50 50)`,
      draw('M45.6 3.9L50 1.1L54.4 3.9L50 6.7Z', brass, .85) + dot(50, 3.9, 1.1, ink) + dot(49.7, 3.5, .42, cream)
    )).join('');
    return svg(defs, rim + `<g clip-path="${ref('round')}">${reverse ? turn('translate(100 0) scale(-1 1)', scene) : scene}</g>` + studs);
  }

  function hoop(x, y, brass) {
    return oval(x, y, 3.15, 4.65, 'none', ink, 2.6) +
      oval(x, y, 3.15, 4.65, 'none', brass, 1.48) +
      line(`M${x - 3} ${y - 1}q-.6 3 1.7 5`, glint, .68);
  }

  function ada(face, coat, brass) {
    const hair = '#783523', copper = '#b8552c', curl = '#ed9654';
    const mane =
      draw('M34 29Q56 19 69 29Q75 34 71 43Q69 53 77 55Q74 55 72 54Q73 61 66 67L71 73L25 84Q10 79 15 69Q6 67 5 59Q10 65 17 61Q7 60 6 50Q11 55 16 51Q10 48 11 41Q17 47 24 41Z', hair, 2) +
      path('M25 42Q22 57 10 55Q16 59 21 55Q18 63 10 64Q23 68 26 58Q27 65 18 70Q28 69 34 59L44 43Z', '#43252a') +
      path('M32 36Q21 60 10 51Q23 55 24 42ZM28 52Q23 69 10 63Q22 64 28 52ZM32 57Q31 70 19 73Q25 70 32 57Z', copper) +
      line('M25 42Q15 52 10 43M27 43Q21 55 15 54M24 55Q21 61 14 62M28 61Q26 68 21 69M22 75Q18 78 13 74M73 49Q77 57 81 51', curl, .94) +
      line('M27 42C16 50 10 44 7 39M20 57Q11 59 7 53M18 69Q11 76 5 66M25 68C20 80 11 77 10 71', ink, 1.15);
    const jacket =
      draw('M33 66L19 72L8 89L19 101H93L89 85Q84 76 66 70L66 62L55 70Z', coat, 2) +
      draw('M36 57L33 71L51 84L60 74L58 61Z', '#ce7951') +
      path('M38 60L58 64L57 75L48 71Z', '#843f34') +
      draw('M37 74L59 73L69 91L65 100H40Z', cream) +
      line('M55 82L58 91L58 99M60 86L64 95M45 87L51 95', '#bd8b5a', 1.1) +
      draw('M14 71L33 62L38 75L50 96L28 83L30 78L23 80Z', '#21485b') +
      draw('M61 72L67 62L79 73L71 75L76 81L64 95L67 81Z', coat) +
      line('M18 71L32 65L37 78L45 90M68 66L75 72M73 81L67 89M19 84L31 92', brass, 1.8) +
      line('M20 74L31 69M25 76L32 73M22 86L28 87M71 79L68 83M76 85L82 80', '#759299', .9) +
      dot(34, 84, 2.45, brass, ink, 1) + dot(33.3, 83.3, .72, cream) +
      draw('M30 64Q42 73 57 72L63 69L64 76L55 83Q42 84 34 76Z', '#dd452b') +
      path('M34 70Q45 77 57 74L52 80L40 78ZM60 76L63 73L60 79L57 80Z', '#892a25') +
      draw('M51 80Q49 87 38 92Q46 91 48 96L57 84L66 95L63 83L58 78Z', '#c73522', 1.35) +
      draw('M48 77L54 75L60 78L58 84L52 86L48 83Z', '#f0542e', 1.3) +
      line('M35 69Q40 73 47 74M51 78L55 77L57 79M52 86L46 91M60 84L62 89', '#ff9660', 1.2);
    const head =
      draw('M34 32Q55 21 66 29Q70 32 69.7 39L69 44Q71 49 68.5 54L65.5 62Q63 68 57 69.7Q51 70 43 64.5L37 58Q31 59 29 53Q27 45 33 46Z', face, 1.75) +
      path('M35 33L63 27L68 31L69 37L61 34Q54 35 47 39L39 49Q40 60 53 68Q45 66 37 57L33 48Z', '#c97248') +
      path('M38 47L44 41L44 46L41 49L44 54L41 54ZM55 43Q59 45 56 50L60 54L55 53L54 49ZM61 39L69 38L69 42L64 41Z', '#da8653') +
      path('M42 50Q48 47 55 50L50 54L44 53ZM65 49L69 47L67 54L64 55Z', '#ec9866') +
      path('M46 47Q51 48 55 46L54 48L47 49ZM58 42L61 50L59 51L57.8 49ZM63 55L59 56L56 55ZM55 63L60 63L59 65L56 65Z', '#ffe2ac') +
      path('M40 43Q45 36 53 39L56 41.5L53 42Q46 39 40 43ZM60 40Q65 35 69 39Q65 38 61 42Z', '#52282a') +
      path('M43.2 45.1Q49 41.1 55 45.2Q49 49 43.2 45.1ZM61.8 44Q65 40.3 68.5 43.1Q66.2 46.4 61.8 44Z', light) +
      dot(50.7, 45, 2.14, '#246461', ink, .72) + dot(51, 45, 1.2, deep) +
      dot(65.4, 43.45, 1.72, '#246461', ink, .67) + dot(65.6, 43.45, 1, deep) +
      path('M41 43.6L44 44Q49 40.8 55.8 45.4Q49.6 43.1 44.4 46ZM61 44.1Q64.2 39.9 68.5 42L69.5 41L68 44Q66 41.7 61 44.1Z') +
      dot(50.1, 44.2, .67, light) + dot(65, 42.8, .55, light) +
      line('M45 46.5Q48 48 51 47.2M63.5 45.1L66 45M59.8 43.5Q60.5 47.4 64 50.7Q64.3 52 62.4 52.8M55.2 52.4Q55.5 53.8 57.5 53.6M58 54Q59.7 52.6 61.2 53.5', '#773b32', .97) +
      path('M50 58.2Q54 59 57 57.2L59 58L61 57L64 58Q61 63 56 61.5Z', '#b23228') +
      path('M49.5 57.1Q53 59.6 58 58.7L64.4 57.8Q59 61.1 52.5 59.4Z', '#55262b') +
      line('M56 60.7L59.5 60.5', '#ffb183', .93) +
      line('M43 52L45 51M45 53L47 52M47 54L49 53M44 58L47 61M45 61L48 63M49 65L52 66', '#a7563b', .64) +
      dot(46.4, 50.4, .58, '#914026') + dot(49.3, 51.2, .48, '#914026') + dot(52, 50.1, .36, '#914026');
    const locks =
      draw('M34 48Q28 43 29 51Q31 59 37 57', '#e79263', 1.35) +
      line('M32 53Q30 46 35 50L34 53L36 54', '#8d4232', 1.12) +
      draw('M23 39Q32 29 55 28Q49 38 40 41Q35 45 38 51Q33 49 32 44Q29 46 27 52Q24 57 20 57Q26 52 23 39Z', hair, 1.25) +
      path('M26 41L47 31Q43 38 34 39L28 46ZM36 47Q34 43 40 39Q46 37 48 34Q42 42 39 42Z', copper) +
      line('M26 45Q28 38 40 36M29 47L31 42M36 43Q38 40 43 38', curl, .93) +
      line('M42 40Q36 43 40 50Q41 52 40 54M29 49Q30 63 23 64', '#44242a', 1.1) +
      hoop(34.5, 60.4, brass) + dot(34.5, 56.4, 1.45, glint, ink, .73);
    const hat =
      draw('M18 34L22 24L29 16Q38 8 50 9Q60 8 68 19L72 25L40 37Z', coat, 1.95) +
      path('M25 29Q29 12 48 11L38 15L33 25Z', '#477181') +
      line('M30 22Q35 14 45 13M37 17L33 23M40 16L36 22M43 15L40 20', '#789292', .84) +
      draw('M22 25Q45 27 61 16L65 21L30 34L20 30Z', '#bd3829', 1.23) +
      draw('M9 29Q25 35 42 27Q62 14 73 13L88 16Q80 20 77 30L73 36Q59 29 47 34Q29 44 20 42Q12 39 9 29Z', coat, 2.1) +
      path('M16 35Q32 37 46 29Q64 17 76 18L68 24L51 29L30 39L21 40Z', '#2d5264') +
      path('M44 34Q59 25 75 29L73 35Q58 29 44 34Z', deep) +
      line('M12 31Q27 37 43 28Q62 15 73 15L83 16.8Q78 20 75 29L73 33', brass, 2.05) +
      line('M15 34Q20 36 25 36M47 27Q60 19 69 18M75 23L72 29M72 23L69 28M69 24L66 27M65 25L63 27M20 39L27 39', '#88a3a0', .77) +
      oval(33, 33.2, 5.25, 5.85, deep, ink, 1.1) +
      draw('M33 25.8L34.7 30.6L39 29L36.5 33L40.1 35.1L35 35.2L34.2 40L31.5 36.1L27 38L29.5 33.7L26 31L31 31Z', brass, .83) +
      dot(33, 33, 2.32, '#0f787a', ink, .9) + dot(32.4, 32, .83, light);
    return mane + jacket + head + locks + hat;
  }

  function orin(face, coat, brass) {
    const ash = '#789292', silver = '#d7dcc3', beard = '#f1e7c9', umber = '#7e4031';
    const oilskin =
      draw('M4 94L10 76L22 69L25 56L39 60L64 58L78 64L77 71Q88 74 94 90L72 102L30 101Z', '#a04c2c', 2.2) +
      path('M7 91L22 73L23 80L39 96ZM76 74L91 81L83 89L72 85Z', '#68392e') +
      draw('M32 65L63 57L78 75L68 95L45 100Z', coat) +
      draw('M20 56L36 60L49 98L31 90L32 83L24 83L27 74Z', '#d0803d', 1.8) +
      draw('M68 58L80 60L77 73L84 77L68 93L65 86Z', '#ca7036', 1.8) +
      line('M24 60L30 73L28 80L35 80L34 88L41 92M77 63L75 71M80 77L70 87', gold, 1.75) +
      line('M15 76L21 73M17 79L23 75M19 81L23 78M30 64L33 69M32 64L35 69M37 84L42 89M74 78L77 75', '#643d32', 1.12) +
      dot(29, 75, 2.2, brass, ink, 1.1) + dot(28.3, 74.4, .55, light);
    const weather =
      draw('M21 31L61 25L67 32L72 39L70 44L74 50L69 65L39 65L29 55L23 49Z', face, 2) +
      path('M27 33L60 27L66 33Q51 31 43 38L39 47L44 55L37 56L30 48Z', '#a85839') +
      path('M39 43Q47 37 56 41L57 47L49 46L41 50ZM61 39L70 37L70 44L65 43Z', umber) +
      path('M43 50L52 47L56 52L49 54ZM66 45L70 44L72 49L69 52Z', '#b95a3c') +
      line('M40 36Q48 32 54 34L58 33M47 36L55 35L58 36M61 33L65 32M60 35L63 34M57 37L59 41M39 44L43 44M40 47L44 46', umber, .86) +
      line('M45 32L52 31M47 37L55 36M43 51L47 50M67 46L69 45', '#ffcf88', 1.08) +
      draw('M38 43Q42 36 51 37L56 39L55 42L47 40L42 41L39 44Z', silver, 1.15) +
      draw('M61 38Q68 33 72 38L70 40Q67 38 62 41Z', beard, 1.18) +
      path('M43 44Q48 41 55 44Q50 48 43 44ZM63 42Q67 39 70 42L69 43Q65 44 63 42Z', cream) +
      dot(50.5, 43.9, 1.9, '#347e89', deep, .75) + dot(50.7, 44, 1.18, ink) +
      dot(66.9, 42, 1.46, '#347e89', deep, .8) + dot(67, 42, .94, ink) +
      line('M42 44Q49 40.2 55.8 44M63 41.9Q67 39.1 70.4 41.5', ink, 1.48) +
      dot(50, 43.4, .54, light) + dot(66.4, 41.6, .48, light) +
      line('M45 46Q50 49 54 46M46 48L51 49M65 45L68 44M43 40L47 38M46 40L49 39', '#653e32', .81) +
      draw('M59 40Q60 44 56 48Q53 49 54 52Q55 54 58 54L62 55L68 53Q70 51 67 49L63 42', '#dd8252', 1.15, umber) +
      path('M56 50Q59 51 66 49Q70 52 64 54L60 54L56 53Z', '#b85536') +
      line('M61 43L63 48L65 49M56 50L57 49', '#ffcc8d', 1.3) +
      path('M54 52Q55 50 59 53L56 53ZM64 53Q67 50 68 52Z');
    const whiskers =
      draw('M20 28Q15 35 20 40L16 39L19 45Q14 45 14 51L19 49Q15 56 19 61L23 57Q21 65 29 69L28 64L35 68L38 51L34 43L39 34Z', ash, 1.85) +
      path('M20 34Q18 41 26 41L20 43L28 44L20 51L30 48L33 38L36 32Z', silver) +
      line('M24 40Q22 38 23 35M27 39L26 35M30 40L31 35M22 51L20 56M24 52L24 60M26 57L27 63', '#465f66', 1.1) +
      draw('M34 46Q29 39 25 45Q22 49 29 55Q33 58 36 54', '#d08256', 1.35) +
      line('M27 49Q26 43 31 47L33 50L30 51L33 54', umber, 1.23) +
      draw('M34 41L38 44L42 51Q46 55 51 53L67 52L71 49Q75 53 73 58L76 56L74 63L75 67L71 66Q73 75 66 81L66 77Q62 84 54 88L55 84L47 85L47 81Q38 81 33 72L37 72Q29 68 29 59L34 62Q31 53 34 41Z', silver, 1.88) +
      path('M35 48L39 56L39 52L46 58L45 63L49 71L44 67L50 78L54 80L54 73L59 83L49 83L49 79Q41 79 38 73L44 75L36 66L41 68L34 59Z', ash) +
      path('M48 61Q60 55 70 61L68 70L66 68L65 76L63 74L60 80L57 69L55 73L52 66Z', beard) +
      path('M47 60Q57 54 68 59L64 62L59 63Z', deep) +
      path('M55 60Q60 58 66 59L63 60Z', '#c47051') +
      draw('M60 55Q55 50 49 53Q44 56 40 56L44 59L40 61Q48 65 55 60L60 57Q66 62 73 60L71 58L75 58Q70 52 65 53Z', beard, 1.3) +
      line('M45 60Q52 59 56 55M51 60L56 57M64 55L70 58M56 65Q59 63 64 64M51 65L54 70M48 67L52 74M44 70L47 75M54 77L57 81M61 71L61 77M67 65L66 71M71 63L69 69M36 53L38 59M35 63L38 66M40 74L44 77', '#415b60', .94) +
      line('M40 60L45 67M49 73L51 76M56 71L59 79M64 68L63 72M69 62L68 66', light, 1.12);
    const cap =
      draw('M17 31Q10 19 27 14Q41 4 56 10Q66 12 70 23L67 28L22 36Z', coat, 2) +
      path('M16 26Q19 16 31 15L22 21L41 13L55 11L43 16L26 23Z', '#406779') +
      line('M21 21L29 17M25 21L35 16M38 14L46 12M46 14L52 12M54 14L59 16', '#80a1a0', .86) +
      draw('M17 27Q39 15 64 17Q71 18 73 27L70 31Q49 26 22 38L16 36Z', '#173649', 1.84) +
      path('M18 28Q42 16 65 19L69 23Q44 21 18 33Z', '#386173') +
      line('M18 34Q42 23 71 27', '#bf5231', 2.55) +
      line('M21 27L23 32M25 25L27 30M29 24L31 29M33 23L35 28M37 22L39 27M41 21L43 26M45 20L47 25M49 20L50 24M53 19L54 24M57 19L58 24M61 19L62 24M65 20L66 24', '#091f32', 1.13) +
      line('M21 35Q39 26 64 28', gold, .8) +
      dot(29, 30, 4.7, brass, ink, 1.2) + dot(29, 30, 3.2, coat, ink, .76) +
      line('M28.5 28L29.6 32M26.9 30.8Q29.4 33.6 31.4 29.8M27.3 29.8L30.7 29', glint, .85);
    return oilskin + weather + whiskers + cap;
  }

  function lin(face, coat, brass) {
    const black = '#122636', sheen = '#325565', moss = '#0c635f', mint = '#66ceb0';
    const hair =
      draw('M30 28Q17 14 31 8Q46 1 54 18L50 25Z', black, 2) +
      path('M25 19Q24 11 35 9L40 9Q29 11 30 18L35 11L33 18Z', sheen) +
      line('M27 21Q24 14 32 11M32 17Q35 10 41 10M40 11Q46 11 49 17', '#718683', .8) +
      draw('M24 24Q33 15 47 15L53 20L34 31Z', jade, 1.5) +
      line('M27 23Q36 17 45 17', mint, 1.75) +
      draw('M26 27Q16 24 11 29Q20 26 20 34Q14 39 5 31L8 40Q20 47 28 33L31 28Z', jade, 1.55) +
      draw('M27 25C21 29 21 43 14 44Q6 45 3 39Q10 56 23 48L30 33Z', moss, 1.42) +
      line('M7 36Q16 43 22 35M11 46Q21 50 24 37', mint, 1.4) +
      draw('M23 31C27 17 45 14 54 17Q75 20 71 42L67 61Q65 67 72 73L59 83L26 78Q18 76 16 70L23 71Q14 65 21 52Q25 47 23 31Z', black, 1.95) +
      path('M22 68Q17 64 24 50Q29 40 26 34L33 37Q26 57 22 68ZM29 68Q25 58 33 49L34 57Z', sheen) +
      line('M26 43C15 56 11 61 19 67M24 60Q18 69 28 72M67 52Q72 58 70 64Q72 67 76 67', ink, 1.15);
    const brocade =
      draw('M4 98L12 80Q16 75 29 71L41 63L63 63L71 72Q83 75 93 86L92 102Z', moss, 2) +
      path('M13 82L29 73L38 78L23 91L14 95ZM73 74Q83 75 90 86L82 89L73 84Z', jade) +
      draw('M38 52Q41 67 33 70L40 82L55 91L64 80L57 62Z', face, 1.6) +
      path('M39 59L57 64L58 76Q44 71 39 59Z', '#b56847') +
      draw('M30 65L39 63Q44 75 58 82L63 95L52 95L31 75Z', cream, 1.4) +
      draw('M30 65Q37 78 54 88L60 99H44L25 76Z', jade, 1.4) +
      draw('M62 64L68 70L61 86L48 98L43 94Q60 82 62 64Z', cream, 1.4) +
      draw('M68 67Q66 82 43 98L60 99Q74 88 74 75Z', '#1b9280', 1.68) +
      line('M30 69Q35 80 50 88M70 72Q66 86 48 97M26 74L21 80L23 84L17 86M76 78L82 82L79 85', brass, 1.5) +
      line('M28 72Q34 83 46 89M71 76Q68 86 55 95M15 81L21 77M18 88L26 85M22 90L29 86M76 81L77 86', mint, .92) +
      draw('M34 79L38 80L40 84L36 85L33 83Z', brass, .91) +
      dot(36.5, 82.4, 1.28, moss) + dot(65, 87, 2, brass, ink, .91) +
      line('M24 78Q33 79 42 94M32 87L29 90M32 87L35 91', gold, .8);
    const head =
      draw('M31 38L44 25L56 22Q68 25 69 41L68 46Q71 52 67 58Q65 65 58 70Q55 72 51 70Q42 66 36 59L34 55L29 54L28 46Z', face, 1.68) +
      path('M32 42L47 28L56 23L67 32L59 29L52 32L42 42L39 49Q40 62 53 70Q43 67 36 58Z', '#d48558') +
      path('M42 44Q48 40 55 44L56 48L53 46L45 47ZM61 43L68 40L68 45L65 44L63 46Z', '#d79764') +
      path('M40 52Q48 48 55 52L50 56L44 56ZM64 52L69 49L67 55L64 56Z', '#eea073') +
      path('M46 48L53 48L50 49L46 49ZM58 44L60 45L61 51L59 52ZM55 56L59 55L61 56L58 57ZM54 64L60 64L57 66Z', '#ffe8b6') +
      path('M40 41Q46 36 54 40L56 42Q52 42 49 40Q45 39 40 41ZM60 41Q65 36 68 39Q66 39 63 41L60 42Z', '#352532') +
      path('M43 45.3Q49 42 55.8 46.5Q50 49 43 45.3ZM62 45.5Q65 41.5 68.5 43.8Q66.5 46.8 62 45.5Z', cream) +
      dot(51, 45.85, 1.92, '#64342a', ink, .78) + dot(51.5, 45.6, 1.23, deep) +
      dot(65.5, 44.65, 1.56, '#64342a', ink, .63) + dot(65.7, 44.6, 1.06, deep) +
      path('M40.5 43Q43.5 44.6 46 43.8Q51 42 56.4 47Q51 44.2 46.6 45.5L44.8 46.3ZM61.5 46Q64 41.4 68 42.6L69.5 41.4L68 44.6Q65 43 61.5 46Z', deep) +
      dot(50.4, 45.2, .64, light) + dot(65.1, 44.2, .5, light) +
      line('M45.6 46.8Q48.3 48 51 47.8M63 46.2L65 46.2M59.7 46L62.7 52Q63 53.1 61.4 53.5M55.2 53Q55 54 56.8 54M58 54Q59.3 53.4 60.2 54.2', '#8d4735', .85) +
      path('M50 58.2Q53.3 59 56.2 57.8L58 58.6L60.2 57.8L63 58.8Q58.8 65 53.7 61.2Z', '#c34130') +
      path('M49.7 57.5Q54 59.8 57 59.1Q60 59.8 63.4 58.2Q60 61.2 53.8 59.9Z', '#5a2930') +
      line('M55.5 61.3L58.6 61.6', '#ffd4a2', .99) +
      line('M43 53L45 52M45 54L47 53M47 55L49 54M43 61L46 63M47 65L50 67', '#b96b4a', .63) +
      dot(44.3, 50.3, .7, '#71402e') +
      draw('M35 48Q28 42 29 51Q31 58 36 57', '#efad75', 1.23) +
      line('M32 52Q30 46 34 50L34 53L35 54', '#995236', 1.09);
    const pins =
      draw('M25 41Q23 19 47 17Q65 15 71 33L70 41L66 34L58 27Q55 26 50 32Q45 38 36 40L35 50L31 45Z', black, 1.44) +
      path('M27 36Q31 20 50 19L37 25L33 31L44 23L53 21Q46 31 27 36ZM57 20Q67 24 68 31L63 26L64 30Z', sheen) +
      line('M31 31Q35 23 47 20M35 32Q43 28 47 24M34 35Q43 33 49 27M61 23L66 28', '#668689', .85) +
      path('M55 23Q51 34 40 41Q35 45 40 57Q31 46 37 39Z', black) +
      line('M42 38Q35 46 40 51M63 28Q69 35 67 39M28 45Q24 54 28 59', ink, .91) +
      line('M17 29L45 15', ink, 2.85) + line('M17 29L45 15', brass, 1.55) +
      dot(17.5, 28.5, 2.8, gold, ink, 1.05) +
      draw('M28 26Q19 27 22 21Q23 18 28 23Q29 16 33 19Q36 21 30 25Q36 24 35 28Q33 32 29 27Q28 34 24 31Q21 28 28 26Z', jade, 1.14) +
      dot(28.3, 25.2, 2.35, brass, ink, .84) + dot(27.7, 24.7, .67, light) +
      dot(34, 56.6, 1.72, brass, ink, .92) + line('M34 58L34 61', gold, 1.72) +
      draw('M34 59Q39 65 34 67Q29 65 34 59Z', jade, 1.16) +
      line('M33.6 61.9L33 64', '#b3edd0', 1.1);
    return hair + brocade + head + pins;
  }

  function noor(face, coat, brass) {
    const black = '#171f2d', plum = '#593344', cinnamon = '#73382e', honey = '#b67434';
    const robes =
      draw('M28 34Q18 47 21 59L13 74L28 82L42 56Z', '#d09043', 1.65) +
      path('M25 42Q21 60 17 70L24 66L30 47Z', '#f7ce79') +
      line('M24 50L23 63M21 57L18 68', honey, 1.05) +
      draw('M6 97L12 78Q17 72 26 70L28 62L60 57L71 65L86 74L96 95L72 100L22 101Z', plum, 2) +
      path('M13 78L23 72L37 92L19 91L22 85ZM72 72L87 77L91 91L77 91Z', '#834051') +
      draw('M26 66L38 61L64 57L73 72L61 99L46 99Z', coat) +
      draw('M24 64L32 60Q36 73 58 95L51 100Q33 87 24 64Z', brass, 1.4) +
      draw('M68 61L76 65L75 76L65 97L56 98L66 74Z', brass, 1.4) +
      line('M28 64Q34 78 54 97M72 66L71 75L60 97', plum, 2.8) +
      line('M28 64Q34 78 54 97M72 66L71 75L60 97', glint, .69) +
      path('M19 75Q24 70 27 77Q28 82 23 81Q20 78 25 78Q22 73 19 75ZM29 82Q36 83 34 88L31 90L28 86Q32 86 31 88Q34 85 29 82ZM77 73Q76 78 81 79Q84 80 82 76Q81 75 80 77Q78 76 81 73Z', gold) +
      line('M18 77L24 85L32 92M26 74L31 81M78 83L84 81M76 86L81 84', '#ddb564', 1.24) +
      draw('M54 88L60 82L66 87L60 94Z', brass, 1.3) +
      dot(60, 87.6, 2.64, '#12736d', ink, .89) + dot(59.3, 86.9, .88, light);
    const head =
      draw('M31 34L56 25L67 29L70 36L69 43Q72 49 70 56L66 64L55 70L37 61L29 50Z', face, 1.82) +
      path('M31 36L57 29L67 31L68 36L61 35L47 38L39 49L45 56L46 60L34 56Z', '#87422e') +
      path('M41 43Q48 37 57 42L55 46L49 45L43 48ZM61 43L63 39L69 38L69 42L65 43Z', cinnamon) +
      path('M42 49L50 47L54 49L49 52L44 52ZM65 47L70 45L69 50L66 51Z', '#d9824c') +
      path('M45 47L51 46L48 48ZM58 39L60 38L62 47L60 49ZM65 46L69 44L68 46Z', '#efb56e') +
      path('M39 42Q42 36 51 37L57 39.5L55 42Q46 38 39 42ZM61 39L66 35Q70 35 71 38L67 37.7L62 42Z', black) +
      path('M43.5 44Q49 40.2 55.8 44Q50 47.8 43.5 44ZM62.8 43Q66 39 69.8 41.5Q67.5 45 62.8 43Z', cream) +
      dot(51, 43.7, 2.03, '#754229', deep, .88) + dot(51.5, 43.8, 1.2, black) +
      dot(66.7, 42, 1.68, '#754229', deep, .82) + dot(67, 42, 1.05, black) +
      line('M42 44Q48 39.8 56 44M62.3 43Q66.7 38.8 70 41.5', black, 1.54) +
      dot(50.6, 43.1, .63, light) + dot(66.4, 41.4, .55, light) +
      line('M44 46Q48 48 53 46M64 45L68 44M41 45L38 46M43 47L41 49M54 37L56 38M58 37L59 40M46 51L48 50M48 52L50 51', '#64332d', .88) +
      path('M57 43L59 48L56 50L61 53L64 52L66 50L63 47L61 42L61 49L59 50Z', '#aa5237') +
      line('M61 42L63 47L66 50Q65 52 63 52M55 50Q54 52 57 52L59 53', '#582c29', 1.15) +
      path('M55 51Q56 49 60 52L57 52ZM62 52Q64 49.5 65 51Z', black) +
      line('M60 46L61 49L63 50M47 48L49 48', '#f3ac63', 1.07) +
      draw('M35 46Q28 39 26 47Q26 57 35 57', '#b25d3a', 1.3) +
      line('M29 51Q27 44 31 47L33 51L30 52L32 54', cinnamon, 1.28) +
      hoop(30.5, 58.2, brass);
    const beard =
      draw('M24 36Q21 41 25 46L26 43L31 45L34 48L35 58Q34 62 38 65L37 62Q40 72 48 74L46 71Q51 78 57 77L60 80L64 77Q71 77 71 69L73 70Q76 63 71 54L70 48L67 54L58 57L49 55Q43 56 40 49L38 38Z', black, 1.85) +
      path('M35 43L38 48L41 57L41 53L46 60L43 59L46 65L40 61L42 65Q37 62 36 56ZM45 64L51 66L51 64L56 70L53 69L58 75L50 71ZM66 65L69 61L69 68L64 74Z', '#334351') +
      path('M48 58Q58 54 68 57Q66 64 58 64Z', '#934432') +
      path('M49 57Q59 59 68 56Q64 61 55 60Z', deep) +
      path('M51 57L65 57Q60 60 55 59Z', cream) +
      draw('M59 54Q55 51 50 54Q45 57 42 54Q43 62 53 58L60 56Q71 60 73 53Q70 55 66 53Q63 52 59 54Z', black, 1.05) +
      line('M44 57Q48 58 52 55L56 54M64 54L68 56M36 51L38 56M40 57L43 60M40 63L45 68M45 62L49 65M48 69L54 73M54 67L58 71M57 66L61 67M61 72L61 76M65 70L64 74M69 62L68 67M71 59L72 64', '#617074', .8) +
      line('M57 61L62 61', '#e28857', .97);
    const wrap =
      draw('M19 35Q16 30 20 24Q22 17 29 16Q38 6 54 8Q69 8 73 19Q80 25 72 35L68 34Q53 30 36 44L26 41Z', '#dda14c', 2.05) +
      path('M21 24Q25 16 34 16Q46 6 60 11Q46 10 40 18L57 13Q39 23 21 24ZM25 29L29 37L47 30L64 18Z', '#ffe294') +
      path('M20 31L34 36L33 41L24 39ZM40 17Q48 10 61 12L47 14ZM59 29L71 21L73 32Z', honey) +
      draw('M20 25Q42 22 58 13Q66 9 72 17Q46 20 26 38Q21 35 20 25Z', '#f5cb78', 1.29) +
      path('M21 26Q42 25 62 14Q46 25 23 31Z', cream) +
      draw('M25 38Q39 39 60 23L72 16L74 21Q78 26 71 34Q57 29 38 45Q30 44 25 38Z', '#f1b85d', 1.43) +
      path('M28 39Q47 37 72 19L73 23Q44 41 31 42Z', cream) +
      line('M23 23L35 19M30 16L39 14M34 14L44 10M24 32Q39 28 51 22M43 37Q64 27 72 24M61 32L72 28M66 32L71 30M29 38L37 41M33 37L40 40', honey, 1.02) +
      draw('M28 16Q34 14 42 20L52 29L43 34Q39 27 28 23Z', '#8d3440', 1.36) +
      line('M30 17Q39 18 49 30M31 22L37 25L43 32', gold, 1.18) +
      draw('M45 25L49 28L54 28L54 34L49 39L43 38L39 32Z', brass, 1.25) +
      oval(47, 32, 4.1, 4.8, '#862834', ink, .95) +
      path('M47 28L50 31L47 34L44 32Z', '#ee5a34') + dot(46, 30, .98, cream) +
      dot(45.4, 39.2, 1.8, glint, ink, .9);
    return robes + head + beard + wrap;
  }

  // Each manifest entry carries its own paint definitions so it can travel alone.
  function cargo(id, prefix) {
    let defs = '';
    const shade = (name, colors, x, y) => {
      const key = prefix + '-' + name;
      defs += gradient(key, colors, x, y);
      return 'url(#' + key + ')';
    };
    const brass = shade('metal', ['#fff0ab', '#edb640', '#a86022', '#ffcf60'], .28);
    let item;
    switch (id) {
      case 'fruit': item = oranges(shade, brass); break;
      case 'secret': item = ledger(shade, brass); break;
      case 'salt': item = salt(shade); break;
      case 'silk': item = silk(shade, brass); break;
      case 'iron': item = iron(shade, brass); break;
      case 'spice': item = spice(shade, brass); break;
      case 'pearl': {
        const key = prefix + '-nacre';
        defs += `<radialGradient id="${key}" cx=".37" cy=".29" r=".75">${stops(['#ffffff', '#fff8d8', '#f4cfb0', '#99c4bd', '#4e808c', '#fdf6cf'])}</radialGradient>`;
        item = pearl(shade, 'url(#' + key + ')');
        break;
      }
      case 'letter':
      default: item = letter(shade, brass);
    }
    return svg(defs, item);
  }

  const shadow = (x, y, rx, ry) =>
    `<g opacity=".17">${oval(x, y, rx, ry, ink)}</g>`;

  function letter(shade, brass) {
    const paper = shade('paper', ['#ffedbc', '#fff5d5', '#e7ac5e'], .65);
    const wax = shade('wax', ['#ff7041', '#e63120', '#94162a'], .4);
    const stain = '#b4773d', red = '#811e25';
    const fold =
      draw('M7 25L10 22L89 21L93 24L94 78L91 81L10 82L7 79Z', '#bc8144', 2.9) +
      draw('M7 24L9 22L90 21L92 23L92 75L89 78L9 78L7 76Z', paper, 2.05) +
      path('M9 29L47 53L8 73ZM91 27L58 52L91 72Z', '#eec47c') +
      path('M10 31L37 50L10 70L32 51ZM90 30L63 51L89 70L68 51Z', '#ce9550') +
      draw('M8 76L42 47L60 46L91 75L89 78L10 78Z', paper, 1.53) +
      line('M13 74L39 53M67 56L87 74H72M19 75H35M56 77H65', stain, 1.18) +
      path('M8 29L43 62Q52 68 61 61L92 28L91 24L9 24Z', '#b77b45') +
      draw('M7 24L10 21L89 20L92 23L57 56Q51 62 45 57Z', paper, 2.25) +
      line('M12 24L47 54Q51 57 55 54L87 24M16 25L81 24', '#c08b42', 1.18) +
      line('M14 23L55 22M60 22H72M18 29L34 43M62 50L85 28', light, 1.5) +
      line('M10 35L15 40M10 40L14 44M10 45L12 47M85 65L90 70M87 61L90 64M73 73L79 73M22 72L30 66M27 72L31 69', stain, 1.05) +
      path('M10 77L23 77L15 79ZM78 22L83 22L80 24Z', '#89572f');
    const seal =
      draw('M41 57L36 73L43 70L46 75L51 60L59 76L62 70L69 72L61 56Z', '#bd2322', 1.78) +
      line('M44 62L41 69M59 60L63 68', '#ff7541', 1.33) +
      path('M37 53Q38 41 52 41Q68 42 69 57Q68 72 50 71Q37 69 37 53Z', '#824428') +
      draw('M36 51Q33 46 40 43Q40 38 46 39Q51 34 56 39Q63 37 64 44Q70 46 67 52Q71 58 64 61Q63 68 57 66Q52 70 48 66Q41 69 40 63Q33 61 36 56Q33 53 36 51Z', wax, 2.22) +
      dot(51.5, 52.3, 11.6, red, '#ff7242', 1.4) +
      dot(51.5, 53.1, 10.1, '#cf2b24', '#711926', 1.28) +
      path('M51 43L53.3 49.5L59 47L56 52L61 54L54 55L53 62L50 56L44 59L47 54L42 51L49 50Z', red) +
      draw('M51 42L53.3 48.6L58 46.7L55 51L60 53L53.6 54L52 61L49.5 55L44 57L47 52.5L42 50L49 49.3Z', brass, .9, red) +
      dot(51.3, 52, 2.27, red) + dot(50.7, 51.4, .94, '#ffcd69') +
      line('M38 49Q40 44 43 44M45 42L49 40M59 41L61 43M37.5 55L39 59', '#ff9c65', 1.54);
    return shadow(51, 82, 36, 4.7) + turn('rotate(-10 50 50)', fold + seal);
  }

  function leaf(x, y, angle, scale = 1) {
    return turn(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      draw('M0 0Q-3-15 19-17Q17 2 0 0Z', '#21775b', 1.98) +
      path('M0 0Q0-13 17-16L7-6Z', '#8eb84e') +
      line('M-3 3L13-12M6-5L6-9M9-8L13-8', '#164f49', 1.1));
  }

  function oranges(shade, brass) {
    const rind = shade('rind', ['#ffec7a', '#ffb522', '#ed6815', '#b33e1e'], .56);
    const wood = shade('pine', ['#f9c46b', '#d6853c', '#a95429'], .18);
    const dark = '#783f29';
    const orange = (x, y, r, a) => turn(`translate(${x} ${y}) rotate(${a}) scale(${r / 14})`,
      draw('M-14 0Q-13-13-3-13Q5-16 12-8Q18 3 9 11Q-1 18-11 9Q-14 6-14 0Z', rind, 2.08) +
      path('M-12 0Q-11-8-4-10L-6-7L-9-5Z', '#fff39c') +
      path('M-5-11L-3-12L-4-14L0-12L4-14L3-11L6-10L1-10L-1-8L-2-10Z', '#42672e') +
      line('M-1-11L-2-15', '#684721', 1.7) +
      line('M5 10L8 8M9 6L11 3M9 1L10 0', '#a7421d', 1.13) +
      dot(-8, -2, 1.1, '#fff0a0') + dot(-5, -4, .7, cream) +
      dot(5, 6, .9, '#b9501b') + dot(2, 8, .74, '#b9501b') + dot(7, 3, .65, dark));
    const harvest =
      draw('M6 45L39 31L95 40L89 64L13 66Z', dark, 2.48) +
      leaf(35, 31, -70, 1.16) + leaf(44, 27, -10, 1.05) +
      orange(31, 31, 14, -29) + orange(71, 31, 13.7, 27) + orange(51, 25, 15, 5) +
      leaf(70, 29, -7, 1.18) + leaf(31, 31, -116, 1.09) +
      orange(18.5, 44, 12.7, -16) + orange(81, 43, 12.5, 12) +
      orange(60.5, 44, 16, -12) + orange(38, 44.3, 15.1, 18) +
      leaf(42, 32, -98, .85) + leaf(61, 34, 28, .85);
    const crate =
      draw('M6 45L62 55L95 42L91 79L62 92L10 81Z', '#613928', 2.85) +
      draw('M7 46L62 55L62 71L8 61Z', wood, 1.75) +
      draw('M9 64L62 74V91L10 81Z', wood, 1.75) +
      draw('M62 55L94 43L93 59L62 71ZM62 74L92 62L90 78L62 91Z', '#b9652d', 1.76) +
      line('M9 48L60 57M11 66L60 76M64 57L92 46M64 76L89 66', '#ffe290', 1.53) +
      line('M15 54L27 56Q38 54 46 59L56 61M23 58L39 61M14 71L33 75M24 76L40 80L55 82M70 60L87 53M74 63L83 59M68 81L87 72M72 84L83 79', '#8e4525', 1.07) +
      draw('M7 45L16 47L20 83L10 81ZM54 54L63 55L63 92L54 90Z', '#e6a14e', 1.85) +
      draw('M63 55L70 52L69 88L63 92ZM88 45L95 42L91 79L84 82Z', '#99512c', 1.62) +
      line('M9 47L12 78M56 56L56 87M65 57L65 86M89 47L86 79', '#ffd17a', 1.3) +
      draw('M28 66L36 59L45 69L37 78Z', brass, 1.39) +
      dot(36.5, 68.3, 4.14, '#e5621f', dark, 1.24) +
      path('M36 65Q30 64 32 62Q36 61 36 65ZM36 65Q37 61 41 64Z', ink) +
      [[12, 52], [15, 77], [59, 61], [59, 85], [66.5, 61], [66, 83], [91, 49], [88, 75]]
        .map(([x, y]) => dot(x, y, 1.47, ink) + dot(x - .4, y - .5, .47, cream)).join('');
    return shadow(52, 86, 38, 5.7) + harvest + crate;
  }

  function ledger(shade, brass) {
    const blue = shade('calf', ['#286380', '#173d62', '#132844', '#081b33'], .76);
    const paper = shade('vellum', ['#9a5832', '#ffedb4', '#d99949'], .12);
    const volume =
      draw('M7 32Q6 24 13 22L65 7L89 67Q92 72 87 76L34 93Q24 96 21 86Z', deep, 2.85) +
      draw('M26 78L84 59L88 73L32 90Q22 90 26 78Z', paper, 1.94) +
      line('M32 81L83 65M31 85L57 77M36 86L80 72M69 72L84 68', '#a06535', 1.1) +
      line('M30 82L45 78M41 83L64 76', light, 1.4) +
      draw('M48 78L58 75L62 89L56 87L52 93Z', '#cb3c28', 1.52) +
      draw('M7 31Q6 24 13 21L64 6Q67 5 69 9L86 58Q88 62 84 63L31 79Q22 81 23 87Z', blue, 2.7) +
      draw('M7 33Q4 24 14 21L20 20L37 77Q21 79 23 87Z', '#214c6d', 1.74) +
      path('M10 26L14 24L28 77L25 79Z', '#497d93') +
      line('M19 24L34 74M22 23L37 73M25 25L63 13L78 57L40 69Z', '#b18542', 1.35) +
      line('M28 27L62 17L74 55L42 65Z', '#eac46d', 1) +
      draw('M8 32L22 28L24 35L10 39ZM18 64L32 59L34 66L20 71Z', brass, 1.67) +
      line('M10 34L20 31M20 66L30 62', glint, 1.5) +
      path('M51 11L66 7L71 22L66 20L63 14L56 15ZM70 66L85 61L82 48L78 53L79 58L72 61ZM31 26L40 23L38 27L34 28L33 32Z', brass) +
      dot(64, 11, 1.53, ink) + dot(81, 59, 1.42, ink) +
      turn('translate(45 42) rotate(-17)',
        dot(0, 0, 10.1, 'none', '#b88e49', 1.22) +
        path('M0-15L2-4L7-7L4-2L12 0L4 2L8 7L2 4L0 15L-2 4L-8 7L-4 2L-12 0L-4-2L-7-7L-2-4Z', gold) +
        dot(0, 0, 3.2, '#1d4564', glint, 1.14) + dot(-.8, -.7, 1.08, glint));
    const lock =
      draw('M80 34L85 48L68 54Q61 55 59 48L58 43Q57 39 62 38Z', '#995026', 2.2) +
      line('M78 37L65 40M82 46L67 51', '#eea553', 1.52) +
      turn('translate(64 42) rotate(-17)',
        line('M-7 0V-9C-7-19 7-19 7-9V0', deep, 7.1) +
        line('M-7 0V-9C-7-19 7-19 7-9V0', brass, 3.85) +
        line('M-8-7Q-9-15-2-16', light, 1.13) +
        draw('M-11-6L-7-8H7L11-6V7L7 11H-7L-11 7Z', brass, 2.16) +
        line('M-9 4V-5L-6-6H6M-6 8H5L8 5', glint, 1.45) +
        dot(0, -.5, 3.29, deep) + path('M-1.2 0L-2.7 6H2.7L1.2 0Z', deep) +
        dot(-7, 1, 1.13, '#845128') + dot(7, 1, 1.13, '#845128'));
    const key = turn('translate(84 67) rotate(-35)',
      draw('M-41-2.8H-4V2.8H-28V8H-33V5H-36V8H-41Z', brass, 2.15) +
      line('M-39-1L-10-1', glint, 1.5) +
      draw('M-13-4H-9V4H-13Z', gold, 1.14) +
      dot(0, 0, 10.2, brass, ink, 2.16) + dot(0, 0, 5.3, deep, '#97541e', 1.28) +
      line('M-7-3Q-4-9 2-8M6 4L8 1', light, 1.6));
    return shadow(51, 88, 34, 5.1) + volume + lock + key;
  }

  function salt(shade) {
    const canvas = shade('flax', ['#f9d895', '#e0ae66', '#a06037', '#78442c'], .93, .38);
    const snow = shade('halite', ['#ffffff', '#fff9dc', '#a7ccca'], .26);
    const twine = '#7b472c', sea = '#287a78';
    const sack =
      draw('M18 37L19 49Q8 62 10 77L7 83L13 86Q30 94 58 89L72 83L69 76Q74 67 66 53L63 39Z', canvas, 2.67) +
      path('M13 78Q12 67 21 56L20 72L25 85L17 82L21 82ZM27 52L37 54L30 64L28 75Z', '#f8ce81') +
      path('M42 49L63 41L66 51L57 49L61 59L53 54L56 72L50 71ZM13 84L27 85L45 82L48 87L30 89Z', '#90502d') +
      line('M18 43Q41 55 64 43M17 49Q38 61 65 49', sea, 2.23) +
      line('M21 57L16 65M25 58L22 69M13 75L18 80M28 86L37 86M42 82L36 85M61 54L65 62M49 58L53 64M51 55L55 60M22 77L25 81M23 76L26 79', twine, 1.23) +
      draw('M35 55L48 68L36 81L23 68Z', sea, 1.55, '#653c2d') +
      path('M26 68L34 60L37 65L40 63L46 69H27ZM29 71Q33 69 36 71Q39 73 43 70Q41 75 36 73Q32 71 29 73Z', cream) +
      oval(41, 36, 27, 12, '#7b4127', ink, 2.31);
    const mound =
      draw('M15 35L20 28L25 27L27 21L33 20L36 14L42 15L46 11L51 14L53 20L60 23L62 28L68 36L55 43L27 44Z', snow, 2.12) +
      path('M44 15L49 16L51 23L57 24L55 28L60 30L65 35L58 37L55 33L49 34L47 28L52 27L46 21ZM22 32L28 28L31 32L35 30L39 35L27 34Z', '#a1c9c4') +
      line('M30 25L34 22L38 25M36 19L41 17L43 21M40 30L44 27L46 30M53 31L55 29M24 33L25 35M58 25L59 27', '#679094', 1.28) +
      draw('M14 32Q36 44 66 32Q72 31 69 40Q65 45 47 47Q28 49 14 41Q10 36 14 32Z', canvas, 2.25) +
      line('M16 35Q36 45 65 35', '#ffedb0', 2.26) +
      line('M18 40L23 42M26 40L28 44M31 41L33 45M36 42L38 46M48 42L50 45M53 41L55 44M58 40L60 43M63 38L65 41', twine, 1.04);
    const crystal = (x, y, angle, scale) => turn(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      draw('M-5-3L1-6L6-3V4L0 7L-5 4Z', snow, 1.69) +
      path('M0 0L6-3V4L0 7Z', '#83afb0') +
      line('M-5-3L0 0L6-3M0 0V6', '#65888a', .9));
    const spill =
      draw('M45 87L50 80L55 79L57 74L63 72L67 65L72 65L76 70L82 72L84 78L89 80L93 87Q71 95 45 87Z', snow, 2.12) +
      path('M48 86L59 83L67 86L73 82L84 85L88 82L91 87L67 90Z', '#a5cdcb') +
      crystal(72, 68, 11, 1.12) + crystal(61, 75, -21, .94) +
      crystal(77, 80, 14, .89) + crystal(90, 75, -14, .63) +
      crystal(51, 90, 17, .56) + crystal(86, 90, 16, .58) +
      line('M56 84L58 82M64 83L67 81L69 84M81 86L83 85', '#426b71', 1.37) +
      star(42, 24, 4.65) + star(70, 65, 4.2);
    return shadow(49, 88, 43, 5.8) + sack + mound + spill;
  }

  function silk(shade, brass) {
    const satin = shade('satin', ['#103c49', '#198776', '#6ce3b9', '#1bb69d', '#086364', '#163b4b'], .36);
    const fold = shade('fold', ['#0a515b', '#229783', '#90e1b5', '#1bb398', '#116466'], 1, .32);
    const cut = shade('cut', ['#89e7bc', '#117a73', '#0c404c'], .57);
    const mint = '#a5f2c7', ocean = '#074452';
    const lotus = (x, y, a, scale) => turn(`translate(${x} ${y}) rotate(${a}) scale(${scale})`,
      path('M0-9Q6-4 0 3Q-6-4 0-9ZM-9-4Q-4-4-1 4Q-8 3-9-4ZM9-4Q8 3 1 4Q4-4 9-4ZM-10 3Q-4 3 0 6Q-7 9-10 3ZM10 3Q7 9 0 6Q4 3 10 3Z', gold) +
      dot(0, 4, 1.7, glint));
    const fringe = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => {
      const x = 33 + i * 6.1, y = 81 + Math.sin(i * .6) * 3 - i * .81;
      return turn(`translate(${x} ${y}) rotate(${i * 3 - 10})`,
        line('M0 0L0 6', ink, 2.85) +
        draw('M0 3Q2 4 2.1 10L-2 10Q-2 5 0 3Z', brass, 1.17) +
        dot(0, 3, 1.38, glint, ink, .72));
    }).join('');
    const drape =
      draw('M19 54L78 34Q82 51 77 57Q77 62 94 67L91 75L60 79L26 84Q14 78 19 54Z', ocean, 2.42) +
      fringe +
      draw('M25 57L80 36Q70 58 94 67L92 75Q78 71 63 78Q48 88 27 82Q17 73 25 57Z', fold, 2.23) +
      path('M29 70L70 45Q60 57 42 65Q59 62 76 54Q72 64 58 69L38 78L47 69Z', '#0a6266') +
      path('M40 77Q56 74 75 58L80 62Q65 67 58 74ZM79 55L89 66L83 67Z', '#6edcb5') +
      line('M27 72Q43 79 60 70Q74 63 91 67M28 80Q47 85 61 76Q77 69 92 73', gold, 1.9) +
      line('M29 76L36 80L40 77L45 81L49 77L55 78L59 73L64 74L67 69L74 71L77 67L82 70L87 67L91 71', glint, 1.23) +
      line('M52 65Q68 60 75 51M75 54Q77 60 82 62', ocean, 1.42);
    const bolt =
      draw('M16 29L66 8C79 3 89 13 92 26Q96 44 82 49L33 70Z', satin, 2.76) +
      path('M25 31L66 13Q75 8 83 15Q77 14 67 19L27 37ZM42 56L87 36L84 41L41 61Z', '#57d8ae') +
      path('M42 60Q48 62 57 56L90 39Q88 46 79 47L36 67Z', '#084353') +
      line('M31 30L65 15M43 32L73 19M60 52L80 43', mint, 1.26) +
      draw('M56 12L64 9Q85 12 82 49L73 53Q79 23 56 12Z', ocean, 1.26) +
      line('M57 13Q79 23 73 52M63 10Q85 16 81 49', brass, 2.19) +
      line('M63 13L69 14L68 18L74 19L73 24L78 27L76 32L80 35L77 39L79 44L76 49', glint, 1.38) +
      lotus(55, 35, -23, 1.13) + lotus(42, 43, -23, .6) + lotus(67, 29, -23, .57) +
      line('M44 50Q47 44 55 42Q64 40 71 33', gold, 1.38) +
      draw('M26 25L33 22Q51 28 51 62L42 66Q45 40 26 25Z', brass, 1.28) +
      line('M30 24Q49 36 47 63', '#945924', 1.65) +
      line('M33 25Q45 32 48 50', glint, 1.25);
    const end = turn('translate(25 49) rotate(-23)',
      oval(0, 0, 17.9, 22.55, cut, ink, 2.53) +
      oval(0, 0, 15.5, 20.25, 'none', glint, 1.39) +
      path('M-3-16Q10-18 12-1Q13 11 3 15Q-10 18-12 3Q-14-11-3-16Z', '#188b7e') +
      line('M-5 18C-17 11-16-15-4-16C9-21 17 2 7 11C0 19-9 10-9 0C-9-14 6-14 6 0C6 8-4 8-4 0', ocean, 2.16) +
      line('M-11 6Q-15-5-8-12M-4-14Q4-17 9-6M-6 2Q-8-7-2-8M-1 11Q5 13 8 6', mint, 1.47) +
      oval(0, -.2, 3.64, 5.2, '#c98740', ink, 1.58) + oval(0, 0, 1.96, 3.3, deep));
    return shadow(51, 85, 36, 5) + drape + bolt + end;
  }

  function iron(shade, brass) {
    const steel = shade('steel', ['#718f9e', '#e7e8d1', '#fff9dc', '#91b5bd', '#d2e0d3'], 1, .19);
    const side = shade('side', ['#142f40', '#537686', '#305062', '#729699', '#1a3b50'], 1, .32);
    const heel = shade('heel', ['#b2ced0', '#789499', '#45616f'], .45);
    const bar = (x, y, mark) => turn(`translate(${x} ${y})`,
      draw('M-11 0L-6-13L29-26L49-21L55-6L17 10Z', side, 2.66) +
      draw('M-6-13L29-26L49-21L13-7Z', steel, 1.6) +
      draw('M-11 0L-6-13L13-7L17 10Z', heel, 1.7) +
      path('M-6-12L-7-2L-10 0ZM-4-12L11-7L8-5L-5-9ZM14-6L48-19L45-15L20-5L17 4Z', '#d3ded0') +
      path('M18 7L53-7L52-11L46-10L45-8L28-3L26-1L19 0ZM-7 0L5 2L8 4L13 5L14 8Z', '#1c3e50') +
      path('M4-15L29-24L34-23L12-15L20-16L13-12ZM28-14L42-20L46-20L37-16Z', '#fffde1') +
      line('M-5-13L12-8L47-21M15-5L17 5', light, 1.4) +
      line('M-7-4L-6-2M-4-4L-3-1M9-2L11 3M11-4L13 1M21-4L26-6M28-8L35-11M43-12L46-13M48-15L51-9M44-13L46-10M38-10L41-6', ink, 1.02) +
      line('M21 1L28-2M31-3L39-6M46-8L51-10', '#98b7ba', .94) +
      draw('M-2-6L3-6L7-1L3 2Z', mark ? brass : '#5a737a', 1.3) +
      path('M0-5L3-4L5-1L3 0Z', ink));
    return shadow(51, 81, 43, 7) + turn('translate(0 -10) scale(1 1.15)',
      bar(15, 66, false) + bar(40, 77, false) + bar(28, 51, true) +
      star(56, 25.8, 5.9) + star(42, 43.8, 3.5));
  }

  function spice(shade, brass) {
    const cloth = shade('weave', ['#fce197', '#efb15a', '#b56939', '#84432e'], .94, .36);
    const bark = shade('bark', ['#823825', '#d97535', '#f69144', '#8d3826'], 1, .06);
    const fire = shade('pepper', ['#ff7b32', '#ee3620', '#b11420', '#771e27'], .81, .39);
    const bay = '#448345', wine = '#8d2a27';
    const stick = (x, y, angle, scale) => turn(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      draw('M-8 0L-8 34Q-3 40 8 34L8 0Z', bark, 2.06) +
      path('M-7 1L-4 3L-5 32L-7 34ZM5 4L6 4L7 29L4 33ZM0 8L2 17L0 28Z', '#8c3928') +
      line('M-3 6V22M0 29L-1 35M2 5L3 15', '#ffa966', 1.22) +
      oval(0, 0, 8.15, 5.94, '#e58a47', ink, 2.02) +
      line('M5 4Q-4 6-5 1Q-6-4 1-3Q6-3 5 1Q4 4 0 2Q-2 2-1 0L2 0', '#6c2d25', 1.86) +
      line('M-6-1Q-4-5 2-4', '#ffcc79', 1.15));
    const sack =
      draw('M13 44L18 55Q17 61 12 68L11 77L7 83L18 85Q36 94 61 86L70 79L64 57L67 41Z', cloth, 2.67) +
      path('M16 78Q16 68 23 62L20 75L24 83L17 81ZM27 60L34 63L31 73L27 80ZM51 59Q57 64 54 74L49 79Z', '#ffc86e') +
      path('M24 59L26 65L21 75L22 67L14 76L18 67ZM37 59L53 59L48 62L39 62L35 70ZM23 82Q40 88 58 76L55 87L32 88Z', '#914827') +
      oval(40, 43, 28, 12, '#7b3626', ink, 2.35) +
      line('M15 42Q28 30 55 35L65 40', '#efb45e', 3.8) +
      line('M19 54Q40 64 62 54M18 57Q42 68 64 56', wine, 2.35) +
      line('M20 55Q38 64 57 57', gold, 1.15) +
      line('M14 79L19 82M18 76L21 80M28 66L25 75M28 79L25 82M42 84L34 86M40 82L36 83M47 64L49 69M50 63L52 67', '#884529', 1.09) +
      draw('M32 63L36 68L43 66L41 72L46 76L39 77L37 83L33 78L27 80L29 74L24 71L31 70Z', wine, 1.1) +
      dot(35, 73.1, 3.41, brass, ink, 1.06);
    const cinnamon =
      leaf(52, 38, -7, 1.25) + stick(50, 16, 11, 1.04) + stick(33, 12, -13, 1.04) +
      stick(16, 22, -28, 1.05) +
      draw('M14 43L20 38L29 39L33 35L42 34L47 37L52 33L60 37L66 43Q47 56 14 43Z', '#e26a20', 1.66) +
      path('M17 43L24 39L28 42L35 37L42 36L40 40L46 40L50 44L28 46Z', '#ffb62e') +
      line('M29 43L31 42M35 39L37 39M41 43L43 42M51 38L54 37M49 41L52 41', '#9d3420', 1.4) +
      draw('M13 39Q34 51 62 41L67 39Q70 46 63 50Q47 59 24 53Q10 51 13 39Z', cloth, 2.04) +
      line('M16 43Q33 52 59 45', '#ffe8a6', 2.18) +
      line('M17 47L20 51M22 48L25 52M28 50L30 53M34 51L36 54M41 52L42 54M46 51L48 53M51 50L53 52M56 48L58 50', '#a76437', 1.12);
    const chilies =
      draw('M65 36C73 31 83 36 85 48Q88 71 96 76Q82 76 74 61Q60 47 65 36Z', fire, 2.38) +
      path('M73 40Q82 40 82 54L85 64Q78 58 77 51Q77 46 73 40Z', '#ff6333') +
      line('M78 42Q81 45 81 50M86 63L89 69', '#ffb968', 1.61) +
      draw('M64 37L70 34Q75 31 73 25L77 22Q82 29 74 35L80 39L73 39L70 45L67 40L62 43Z', bay, 1.7) +
      draw('M57 47Q64 41 73 48Q79 55 72 69Q64 88 36 91Q49 82 51 66Q51 54 57 47Z', fire, 2.57) +
      path('M55 64Q56 52 63 52Q67 54 61 68Q57 79 46 85Q54 75 55 64Z', '#ff5a2a') +
      path('M68 57Q71 69 55 82Q68 77 73 61L72 53Z', '#9c1a21') +
      line('M56 64Q57 58 60 56M55 69L53 74M47 83L51 80', '#ffbc80', 1.78) +
      draw('M54 52L57 45L64 43Q66 37 61 32L64 29Q72 32 69 44Q76 45 77 54L70 50L66 56L63 50L58 54L60 50Z', bay, 1.98) +
      line('M64 33Q69 37 66 44L62 47M75 26L75 30', '#9ec94f', 1.62);
    return shadow(51, 86, 39, 5.2) + sack + cinnamon + chilies +
      dot(74, 84, 2.38, '#b74b21', ink, 1.21) + dot(82, 81, 1.73, '#7c3927', ink, 1.17) +
      dot(81, 88, 2.55, '#e47823', ink, 1.29) + dot(80.4, 87.4, .79, glint);
  }

  function pearl(shade, nacre) {
    const stone = shade('shell', ['#629b97', '#315565', '#143348', '#40646d'], .25);
    const lining = shade('lining', ['#fff0c3', '#f7be96', '#c98879', '#487d88'], .03);
    const lip = shade('lip', ['#feebc2', '#b1e2d0', '#f5cbac', '#d78972'], .35);
    const coral = '#a86053', tide = '#275368';
    const crown =
      draw('M28 64Q23 56 16 48Q9 40 14 34Q10 25 21 21Q22 12 34 14Q41 4 50 9Q61 4 68 14Q79 13 81 22Q93 27 87 36Q91 45 82 51L73 65Z', stone, 2.7) +
      draw('M29 60L17 44L18 36Q13 30 24 24Q25 16 35 18Q41 9 50 13Q61 8 66 18Q77 17 78 25Q87 28 83 37Q87 41 78 49L69 63Z', lip, 1.75) +
      path('M31 58Q9 33 26 29Q24 20 37 21Q42 14 49 18Q57 13 64 20Q74 19 75 28Q86 30 77 46L67 59Z', lining) +
      path('M45 55Q25 25 26 22Q26 38 38 49ZM48 55L36 17Q35 33 43 49ZM50 56L50 13L46 25ZM54 53L65 16Q65 33 57 47ZM61 55Q74 36 78 24Q77 40 67 52ZM30 51L18 35L31 43ZM68 50L83 36L76 49Z', '#fce4b7') +
      line('M22 24Q27 39 38 48M34 15Q34 29 41 41M50 11L48 28M66 16Q65 26 60 35M79 24Q76 35 67 45M84 36L76 43M16 35L26 44', coral, 1.45) +
      line('M23 27L27 32M30 21Q29 25 34 31M41 16L42 25M54 16L53 23M70 20L68 28M78 32L73 41', light, 1.6) +
      line('M16 27L19 25M23 18L28 16M38 12L43 10M57 10L63 12M70 16L76 19M83 26L86 29', '#92c9b9', 1.15);
    const bowl =
      draw('M9 55Q16 48 30 49L70 47Q90 50 95 60L90 74L83 77Q80 85 68 85Q61 93 51 91Q40 94 32 86Q20 87 17 78Q7 74 6 65Z', stone, 2.74) +
      path('M12 69L23 73L30 83L22 80ZM28 76L44 77L49 89L38 85ZM53 78L67 75L62 86L54 90ZM74 74L87 70L80 79L70 83Z', '#639799') +
      line('M15 72L20 76M22 74L26 79M30 78L34 84M35 79L41 87M43 81L47 88M54 82L52 89M60 81L57 87M65 79L63 84M72 77L68 83M79 75L76 80M86 72L82 76', tide, 1.42) +
      draw('M7 56Q9 50 23 47Q39 44 53 47Q81 43 91 53Q99 59 90 67Q89 73 77 74Q71 80 61 78Q52 84 41 79Q28 81 22 75Q12 75 11 68Q2 64 7 56Z', lip, 2.36) +
      path('M12 59Q13 49 37 49L68 50Q85 49 90 58Q87 69 74 67Q65 76 54 73Q43 78 32 71Q17 72 12 59Z', lining) +
      path('M14 60Q20 53 34 53L69 53Q83 53 89 60L80 63L77 61L67 68L55 66L47 71L33 66L25 67Z', '#44737b') +
      oval(50, 63, 27, 8.6, '#183d4b') +
      line('M10 58Q11 54 19 52M13 65Q17 69 25 69M25 73L31 75M70 74L75 71M83 69L89 65M84 54L90 57', light, 2.25) +
      line('M13 62L19 64M23 69L28 70M76 67L83 64M85 62L88 60M32 74L40 76M61 75L68 73', coral, 1.15);
    const jewel =
      dot(50.6, 51.2, 22.75, nacre, ink, 2.57) +
      path('M31 53Q34 69 54 70Q42 74 34 63ZM66 38Q75 53 64 63Q70 52 66 38Z', '#ffedca') +
      path('M34 43Q38 32 50 32Q39 37 38 44Z', '#ffffff') +
      path('M37 59Q46 65 59 60Q48 70 37 59Z', '#fff4da') +
      oval(43, 41, 5.42, 4.82, '#ffffff') + dot(36.8, 48, 1.87, '#ffffff') +
      line('M55 33Q62 35 65 40M48 71Q58 72 64 65', light, 1.53) +
      line('M57 66L60 65M61 63L64 61M64 58L66 56', '#759d9d', 1) +
      star(34, 36, 8.45, '#ffffff') + star(70, 53, 5.74) + star(76, 43, 3.4);
    return shadow(51, 88, 32, 5) + crown + bowl + jewel;
  }
  window.SilkArt = { portrait, cargo };
})();
