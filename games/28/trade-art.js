/* The Long Winter · small cuts for the five trades */
(function () {
  'use strict';

  const ink = '#19333d', pearl = '#fff6db', flax = '#e9d8ae';
  const sea = '#287675', deep = '#164e56', spray = '#85beb0', silver = '#bfd6c6';
  const ochre = '#d38a39', gold = '#ffbf52', light = '#ffe494';
  const bark = '#733e2d', cedar = '#af5b33', rust = '#8b3429', red = '#d94732';

  const cut = (fill, d, w = 2.2, stroke = ink) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>';
  const wash = (fill, d) => '<path d="' + d + '" fill="' + fill + '"/>';
  const line = (d, w = 1.2, color = ink) => cut('none', d, w, color);
  const oval = (x, y, rx, ry, fill, w = 0, stroke = ink) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry +
    '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + w + '"/>';
  const glint = (x, y, size, color = ochre) =>
    '<g transform="translate(' + x + ' ' + y + ') scale(' + size + ')">' +
    wash(color, 'M0-8Q.9-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z') + '</g>';
  const print = (...marks) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 96" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">' +
    marks.join('') + '</svg>';
  const shade = line('M9 85l21-2m-11 5l28-2m-12 4l29-2m-8 4l22-2m-4 2l26-2m-7 2l17-2m-2-2l28-2m-14 3l19-2m-8-3l19-2', 1.25, '#8a7554');

  const food = print(
    // Flying spray and the short sea beneath the catch.
    wash(spray, 'M4 80Q20 78 22 65Q27 68 27 75L33 71L31 79Q57 69 67 83Q79 80 94 83Q110 67 125 77L121 69Q130 70 134 77Q142 72 140 65Q150 68 146 77L156 79Q140 87 107 84L70 88L37 83L9 85Z'),
    line('M4 80Q19 79 22 65Q27 68 27 75L33 71L32 78M101 79Q112 72 124 77L121 69Q130 70 134 77Q142 71 140 65Q149 69 146 77L155 79', 1.8),
    line('M12 85l14-2m3 0q16-10 33-1m6 3l15 1m5-4q12-1 15-6m6 8q18-6 28-2m4 0l11-1M23 89l16-1m5-3l19 2m4 4l21 1m10-4l14-2m8 2l13-2', 1.6, deep),
    line('M16 79l6-4m17 6l12-1m54 2l7-3m18-1l4 2m5-2l4-4', 1.6, pearl),
    cut(sea, 'M14 69Q5 65 8 60Q13 59 14 69ZM129 67Q124 61 128 60Q132 60 129 67Z', 1.35),
    glint(33, 14, .87), glint(132, 16, 1.1), glint(145, 24, .45, sea),
    // The three dorsal fins and paired fins of a cod.
    cut(sea, 'M42 26Q47 15 61 4L62 11L67 14L67 20M73 21Q84 11 95 11L94 18L99 22L98 31M103 35Q113 29 120 31L118 38L120 46'),
    line('M48 22l11-12m-5 11l7-8m-2 7l4-5m18 6l10-7m-6 9l8-6m-4 8l6-5m-2 7l3-3m13 13l8-4m-5 7l5-3m-2 6l3-2', 1.15),
    cut(ochre, 'M39 59Q37 69 31 73Q43 73 52 63M73 60Q80 73 99 71L98 58M100 58Q107 66 119 65L116 55', 1.9),
    line('M39 69l7-6m34 1l10 5m-4-7l10 6m-4-8l5 4m9-4l8 3'),
    // One silhouette from the forehead to the broad, striated tail.
    cut(sea, 'M15 38Q24 31 33 28Q56 12 78 20Q96 24 110 40Q118 48 124 47Q137 43 149 34L147 43L150 47L148 53L153 60L155 67Q139 65 124 58Q118 56 105 59Q88 63 77 65Q44 72 23 55L15 48L24 45L15 43Z', 2.65),
    wash(silver, 'M17 40Q31 32 42 39Q57 46 69 40Q82 33 97 41L117 52L125 52L122 56Q107 55 95 60Q50 76 24 54L18 48L27 45L17 43Z'),
    wash(pearl, 'M24 50Q40 60 55 59Q76 59 90 55L108 54Q84 63 65 65Q41 66 24 53Z'),
    wash(deep, 'M33 29Q54 14 77 21Q96 25 110 42L99 37L97 32L92 34L87 29L83 31L76 26L70 29L64 25L59 29L53 26L45 31L41 28Z'),
    line('M48 36Q76 26 98 41Q113 51 126 51', 1.85, light),
    line('M127 49l18-11m-14 12l14-7m-12 9l13-5m-13 7l12-2m-14 3l16 2m-20-1l23 7', 1.3),
    line('M129 51l12-5m-7 10l10 3M43 27l11-5m6-1l6-.7m5 .5l8 2', 1.1, spray),
    wash(ink, 'M50 30l4-2l2 3l-4 1ZM61 30l2-3l3 2l-1 2ZM71 29l3-1l2 3l-5 .3ZM83 33l3-2l3 4l-4-.4ZM95 37l4-1l2 4ZM54 40l3-3l2 2l-2 3ZM68 38l4-2l1 3l-3 2ZM79 39l3-2l2 4l-4 .2ZM90 42l3-2l2 3l-2 2ZM100 47l3-2l3 3l-4 1ZM76 47l3-3l2 3l-2 2Z'),
    line('M62 36l2 1m11-3l1 1m11 1l1 1m-4 6l1 1m-18 1l2-1m20 5l2-1m-9 4l2-1m-8 4l2-1m-5 5l2-1m-8 3l2-1m-11 2l2-1m-9 1l2-1m44-11l1 1m11-1l1 1', 1.5, deep),
    cut(sea, 'M46 47Q59 42 75 54Q61 57 56 55L59 59Q49 56 46 47Z', 1.8),
    line('M51 48l18 5m-17-2l10 3', 1.05, silver),
    line('M40 30Q53 49 37 58M39 40Q44 49 35 55M18 45l13-1l4 2M21 49l9-2m-5 9q-3 7 3 8', 1.9),
    line('M23 37l4-2m10-4l4 3m-9 17l-3 2m11 3l-1 3m5-5l-2 6m5-4l-1 5', 1),
    oval(32, 37, 5.2, 5.1, gold, 1.85), oval(32, 37, 3.05, 3.2, ink), oval(31, 35.9, 1, 1, pearl),
    // Hand line, eye and curved steel barb.
    line('M19 3Q9 12 11 19M9 17l5-1m-5 4l5-1', 1.55),
    oval(11.5, 23, 2.35, 2.5, flax, 1.7),
    line('M11 26C11 32 4 41 7 47Q12 56 20 46', 2.65),
    line('M10 31Q4 44 9 48', .9, pearl),
    wash(ink, 'M16 46L23 43L20 50L19 47Z')
  );

  const wood = print(
    shade,
    // Fir tips left in the snow.
    line('M46 88Q18 79 6 59M28 80L4 76M19 73L17 58', 2, deep),
    wash(sea, 'M12 69L4 65L13 66L10 57L16 68L16 54L20 65L23 58L21 72L8 70L18 76L5 73L11 77L3 80L19 79L11 83L25 81L16 87L32 83L39 87Z'),
    line('M8 62l12 12m-2-9l2 8M9 77l21 4m-10 3l7-3', 1, ink),
    // A round of pine, with bark running down to the roots.
    cut(cedar, 'M23 51L88 50L90 67L96 78L92 83Q79 90 61 88L53 90L38 86L31 87L20 83L23 67Z', 2.7),
    wash(bark, 'M23 53L38 58L36 79L42 86L32 84L27 85L22 82L26 71ZM54 61L67 60L65 69L67 78L63 88L55 87L57 75ZM77 57L88 53L89 68L93 78L80 85L81 72Z'),
    wash(ochre, 'M42 59L52 60L51 74L49 71L49 86L43 84L45 75ZM70 61L77 58L76 77L73 85L69 86L71 72ZM28 59L32 61L29 78Z'),
    line('M26 58l-1 12l-3 10m12-21l-2 14l1 7l-4 5m10-24l1 10l-2 9l2 5m6-22l1 11m6-12l-1 12l1 9m7-22l-1 9l3 6l-2 10m10-26l-2 12l1 8m7-21l-2 14l1 9m7-24l2 10l-1 8m4-17l2 11', 1.65),
    line('M29 63l-1 6m14-5l1 8m5 5l-1 6m9-14l-1 9m16-13l1-5m6 14l1-12', 1.1, gold),
    cut('#e6ad58', 'M22 51Q24 44 43 42Q64 39 80 44L88 48L89 53Q83 61 60 62L41 60Q21 57 22 51Z'),
    wash(flax, 'M26 50Q41 42 57 44L83 48L85 52Q74 58 59 59L56 55L50 58Q31 56 26 50Z'),
    line('M31 49q-8 5 17 8m-11-8q-8 4 9 5m17 4q15 0 18-6q1-4-10-4m3 2q6 4-10 5m-8 6l2-5l-9-3M80 56l-6-2M27 55l5-1'),
    // Hickory haft and a dark forged cheek, bright at the grind.
    cut(cedar, 'M51 19Q86 13 113 7L139 4Q146 3 147 8L149 14Q146 18 139 16Q124 14 104 20Q80 27 60 33Z', 2.6),
    wash(ochre, 'M60 19Q89 15 115 8L140 5L143 9Q128 9 106 15L62 26Z'),
    line('M66 21Q93 15 104 14M78 26Q108 16 127 14m-18-2l18-4m6-1l6 1m-6 4l10 1M71 17l3 10m-7-10l4 11', 1.15, bark),
    line('M79 16Q96 14 115 9m7-1l12-2', 1.15, light),
    cut(deep, 'M43 11L62 7L69 29Q58 35 65 54Q46 56 23 44Q38 33 42 23Z', 2.8),
    wash('#4c8286', 'M45 13L60 9L63 21L53 25L40 37L33 38Q44 28 45 13Z'),
    wash(ink, 'M42 25L65 19L67 27L57 34L56 45L48 43L52 32L39 34Z'),
    cut(silver, 'M23 44L32 36Q43 44 61 44L65 54Q44 55 23 44Z', 1.8),
    line('M27 44Q44 51 59 51m-15-34l15-5m-15 9l9-4', 1.55, pearl),
    line('M35 39l-5 5m8-3l-4 5m7-3l-3 4m6-3l-2 4m6-3l-2 4m6-3l-1 3m5-3l-1 4M43 26l12-4m-14 8l7-2m10 5l-2 7', 1.1),
    wash(ink, 'M35 51L48 52L57 51L64 53L73 51L68 55L56 56L47 54L43 55Z'),
    cut(gold, 'M69 51L80 40L84 42L76 49ZM72 35L77 28L79 32L76 36ZM18 39L7 32L10 28L20 36ZM93 35L99 29L101 33Z', 1.4),
    line('M20 31l-6-13m10 12l1-6m56 13l8-8m-2 10l8-2', 1.6),
    glint(30, 13, .98),
    // Two billets in front, a third tucked into the cleft.
    cut(bark, 'M78 67L115 48L135 56L138 70L101 88L79 84Z'),
    cut(ochre, 'M78 67L114 46L135 56L102 76L92 79Z', 1.7),
    line('M85 67l29-17m-21 20l22-12m-12 15l26-16M107 77l22-12m-21 16l17-10', 1.3, bark),
    cut('#efb961', 'M78 67L102 76L101 88Q89 92 76 82Z', 2),
    line('M81 71L81 80Q88 87 98 85M85 73L85 79Q91 83 97 82m-10 6l3-6l-2-4'),
    cut(cedar, 'M108 74L139 56L155 66L155 77L130 89L109 86Z', 2.3),
    cut(gold, 'M108 74L139 56L155 66L127 80Z', 1.7),
    cut(flax, 'M108 74L127 79L130 89Q118 93 106 85Z', 2),
    line('M110 78l-1 5q6 6 17 4m-13-8l1 3l6 2m4 6l-3-7m10-3l20-11m-20 15l14-6m-2 4l8-5M117 73l20-12m-12 14l20-11', 1.3, bark),
    cut(bark, 'M92 51L124 32L143 40L141 52L113 69L95 64Z', 2.35),
    cut('#e39644', 'M92 51L124 32L143 40L113 58Z', 1.7),
    cut('#f2c877', 'M92 51L113 58L113 69Q103 71 91 63Z', 2),
    line('M95 55l.3 6q6 6 15 5m-11-9l1 3l8 3m-6 4l2-5M99 51l20-11m-12 14l20-12m-12 15l24-14m-21 18l14-8m-10 10l17-11', 1.45),
    line('M113 45l10-6m5 1l5 1m-27 9l4-2m12 13l15-9m-3 30l15-8', 1.2, gold),
    glint(148, 32, .76, sea)
  );

  const oil = print(
    shade,
    // Radiating cuts, left unprinted around the lantern.
    glint(12, 31, 1.15), glint(104, 13, .97), glint(147, 33, .88),
    glint(10, 64, .69, sea), glint(155, 44, .42, sea),
    line('M23 13l-6-7m1 39L4 42m15 9L8 53m12 6l-4 3m2 12l-8 5m83-56l8-6m-2 14l9-4m-9 13l6-1m27-27l6-7m-1 13l8-4', 2, ochre),
    line('M19 38l-5-3m-2 14l-6-1m12 19l-4 5m78-57l3-6m3 25l12-3m29-10l4-1', 1.15, gold),
    // Tall wire bail, back stays and chimney.
    line('M29 52C13 26 29 4 57 4C83 3 100 19 89 51', 3.2),
    line('M24 28Q28 9 50 5M69 6Q89 12 91 29', .95, gold),
    cut(ochre, 'M24 77Q20 58 26 39Q28 31 43 26L45 33Q31 36 31 46L31 76ZM81 76L82 44Q82 35 71 33L73 26Q91 29 91 43Q96 63 90 76Z', 2.45),
    line('M26 69Q24 47 29 39L36 33M85 37Q90 50 87 68', 1.8, light),
    line('M23 54l7 1m-7 3l7 1m-7 3l7 1m54-15l7-1m-7 5l7-1m-7 5l7-1', 1),
    cut(gold, 'M51 18L51 13Q56 9 62 13L62 18M41 30L42 18Q54 15 71 18L73 30Z'),
    wash(cedar, 'M42 19L50 19L48 29L42 30ZM63 18L70 19L71 28L65 28Z'),
    line('M46 22v3m5-4v3m5-3v3m5-3v3m5-2v3', 2.7),
    line('M53 14l6-.3M46 18l13-.6', 1.25, pearl),
    // Amber glass, flame and wick.
    cut('#eda53c', 'M37 33C40 47 25 51 35 69Q53 82 76 70C89 54 74 47 77 33Z', 2.65),
    wash(light, 'M41 35C45 47 33 51 39 64Q51 72 69 66C79 60 68 45 71 36Z'),
    wash('#faca59', 'M37 37L74 35L74 42Q55 39 39 43ZM77 46Q84 61 74 68L67 69Q78 59 77 46Z'),
    wash('#e17026', 'M53 68C41 58 57 52 54 43Q63 48 61 55L65 51Q70 63 60 68Z'),
    wash('#fff8d6', 'M55 68Q49 63 55 57L58 52Q57 59 61 61Q63 66 58 68Z'),
    line('M43 42Q42 47 39 51m-1 4q-2 5 1 8m28-21l2 5m5 7l1 7', 2.75, pearl),
    line('M36 50l-2 6m5 10l5 4m34-15l.3 5m-3 5l-4 4', 1.1, cedar),
    cut(bark, 'M49 70L50 66L63 66L64 70Z', 1.6),
    cut(gold, 'M41 74Q41 69 56 69Q71 69 72 74Z', 1.8),
    // Wire guard encircles the globe.
    line('M31 40Q58 47 81 67M82 40Q58 47 33 67', 1.65),
    line('M32 43Q56 49 75 65M78 44Q61 47 40 64', .85, pearl),
    oval(56.7, 51.4, 2.4, 2.4, gold, 1.35),
    cut(ochre, 'M32 33Q38 25 55 26Q74 25 81 33L79 37Q54 33 34 37Z', 2.4),
    wash(gold, 'M36 32Q53 23 73 31Q56 29 36 34Z'),
    line('M37 34Q56 30 77 34M44 28l4 2m17-2l5 3', 1.15),
    line('M45 31Q53 28 59 29', 1.6, pearl),
    oval(28, 44, 4.3, 4.3, gold, 2), oval(28, 44, 1.8, 1.8, bark),
    oval(86, 44, 4.3, 4.3, gold, 2), oval(86, 44, 1.8, 1.8, bark),
    // Rolled brass foot.
    cut(ochre, 'M24 84L27 77Q29 73 41 72Q55 75 74 72Q86 73 89 77L92 85Q84 90 58 90Q33 90 24 86Z', 2.6),
    wash(cedar, 'M26 84L35 75L45 74L39 84L65 85L76 74L86 77L89 85Q57 91 26 84Z'),
    wash(gold, 'M39 82L44 75L69 76L65 83Z'),
    line('M27 81Q51 87 89 82M31 76Q50 81 86 77M34 79l-2 3m6-2l-1 3m43-3l1 3m3-4l1 3', 1.35),
    line('M42 81l14 1m-26 3l9 1m6 1l17 1m6-.5l9-1', 1.65, light),
    oval(72, 78, 4.3, 4.25, gold, 1.8), line('M70 80l4-4', 1.4),
    // Oil flask with cork, sea-glass shoulders and bound neck.
    '<g transform="rotate(5 125 76)">',
    cut(cedar, 'M114 31L112 20Q120 17 130 20L129 31Z', 2.1),
    line('M114 22l13-.5m-10 3v2m6-3l-1 2m5-2v2', 1.25),
    cut(sea, 'M111 27L132 27L132 33L129 35L130 45C133 51 144 50 146 63L146 82Q144 89 123 89Q102 90 99 84L99 63Q99 54 112 48L114 45L114 34L111 33Z', 2.55),
    wash(spray, 'M116 33L125 33L126 47Q127 51 136 54L139 60L103 62Q105 55 113 51Q118 49 116 33Z'),
    wash(silver, 'M117 35L121 34L121 46L112 54L107 56L115 48Z'),
    cut('#bd6b29', 'M104 60Q120 64 141 59L142 82Q123 89 103 82Z', 1.6),
    wash('#f1a738', 'M107 62Q121 65 134 62L134 80Q120 83 107 81Z'),
    wash(gold, 'M110 64L126 65L123 79L110 77Z'),
    line('M103 61Q118 57 141 60M108 84Q128 87 139 83m-2-9l2-7m-5 12l5-4m-9 6l7-3m-7-25l6 4m-7-12l-3-3', 1.15),
    line('M114 30h10m-15 26l5-4m-7 15l.2 9m5-10v4m-3 10l8 1m15-19l5-1', 1.85, pearl),
    line('M113 36l17 1m-17 3l17-1m-16-2q-9-5-8 1q2 5 9 1m-1 0l-7 8m7-8l-1 6', 3.1),
    line('M113 36l17 1m-17 3l17-1m-16-2q-9-5-8 1q2 5 9 1m-1 0l-7 8m7-8l-1 6', 1.35, flax),
    '</g>'
  );

  const hope = print(
    shade,
    // A folded wool muffler, under both cups.
    cut(deep, 'M12 72Q33 60 60 66L127 63Q144 65 146 75L138 84L105 86L62 89L19 83Z', 2.45),
    wash(sea, 'M15 72L43 66L81 69L132 65L144 73L100 82L58 83L19 79Z'),
    line('M24 69l7 15m10-17l5 18m10-18l9 20m63-22l11 14m-27-13l9 17', 4.2, spray),
    line('M15 75Q74 88 143 71M21 81Q90 93 141 77', 1.65, gold),
    line('M20 74L28 84m6-16l7 17m7-16l6 17m80-19l7 9m-19-9l9 15', 1.2),
    line('M137 83l5 5m-1-7l6 5m-4-7l7 4m-5-7l8 3m-7-6l9 3', 2.6),
    line('M140 84l4 4m-1-8l6 5m-4-8l7 4m-5-7l8 3', 1.1, sea),
    // Curling steam and flecks of reflected light.
    wash(sea, 'M41 30C27 19 52 17 42 5C59 15 35 21 41 30ZM55 25C47 17 66 13 55 3C72 12 53 18 55 25ZM96 36C82 26 111 19 95 5C117 16 92 25 96 36ZM110 33C106 23 125 23 117 11C132 23 113 24 110 33Z'),
    line('M36 21Q42 16 41 13m6-6q5 5 1 11m6 11q-5-4-3-8m40 8q-2-4 4-9m7-13q5 5 3 12m6 10q5-2 8-7', 1.05, deep),
    glint(21, 17, .99), glint(76, 19, .79, red), glint(135, 23, 1.12),
    glint(145, 33, .48, sea), glint(83, 9, .4, ochre),
    // Back cup and the opening in its curved enamel handle.
    cut(red, 'M27 37C18 29 3 33 4 46Q5 61 26 64L28 56Q11 54 11 44Q11 37 25 44Z', 2.35),
    line('M6 45Q6 35 17 36M11 55l5 4', 1.7, light),
    line('M15 40l6 1m-2 13l4 2M8 50l1 3', 1.25, rust),
    cut(red, 'M20 33L77 34L75 65Q74 74 51 75Q26 75 24 68Z', 2.65),
    wash(rust, 'M21 37L30 39L32 62Q37 69 61 67L62 38L76 35L73 68Q65 75 41 73L26 69Z'),
    wash('#f26542', 'M33 40L55 41L57 64Q43 67 34 62Z'),
    line('M25 66Q43 74 66 67M26 61l4 3m-5-8l4 3m-4-9l3 3m32-8l9-4m-9 8l11-5m-11 9l8-4m-8 9l6-4m-4 7l5-3', 1.2),
    line('M32 43l1 11m1 4v2m1 9l10 2m4 0l6-.3', 1.65, pearl),
    oval(48, 33, 29.6, 7.7, pearl, 2.4),
    oval(48, 33.6, 24.7, 4.85, flax, 1.45),
    wash(bark, 'M24 35Q43 28 72 35Q66 38 47 38Q32 38 24 35Z'),
    line('M30 35q8-2 14-1m6 1h7m7-1l4 1', 1.25, gold),
    // Fir sprig painted in cream on the back cup.
    wash(pearl, 'M46 44L39 52L43 51L36 58L43 56L38 62L46 60L47 65L49 65L49 60L57 62L51 56L57 58L50 51L54 52Z'),
    line('M44 56l3-3l1 6', .95, red),
    // A turn in the scarf exposes the other side of the check.
    line('M18 72L6 69m11 7L4 74m12 6L5 79m11 4L6 86m12 0l-9 5m13-3l-5 4', 3.2, ink),
    line('M16 73L5 71m11 6L5 76m13 4L6 81m12 3L8 88m13-2l-7 6', 1.3, spray),
    cut(sea, 'M13 69Q33 75 49 69Q61 65 75 70L82 86Q63 84 47 89Q31 93 16 87Z', 2.4),
    line('M24 74l4 14m12-15l4 14m12-17l5 14m10-14l5 13', 5.2, deep),
    line('M16 75Q30 81 49 75Q61 71 74 74M17 85Q30 90 49 84Q66 79 78 83', 2.9, spray),
    line('M19 72l4 16m12-15l4 16m12-18l5 15m10-17l5 15M16 81Q31 86 48 80Q62 75 76 79', 1.75, gold),
    line('M20 73l4 15m12-14l4 15m12-18l5 15m10-17l5 15M16 79Q31 84 48 78Q62 73 76 77', .95),
    // Near cup, slightly lower and larger.
    cut(red, 'M125 46C143 35 158 43 155 57Q151 73 127 75L126 67Q146 65 148 55Q150 46 128 54Z', 2.6),
    line('M133 45Q151 39 153 52m-2 7l-4 6', 1.9, pearl),
    line('M134 50Q150 44 150 54m-17 16q8-1 13-6', 1.5, rust),
    cut(red, 'M68 43L133 43L128 77Q126 84 101 85Q74 85 72 77Z', 2.7),
    wash(rust, 'M69 45L81 50L83 72Q96 80 114 74L120 48L132 45L127 76Q124 83 101 83Q79 83 74 77Z'),
    wash('#ec5937', 'M82 51L112 51L109 74Q98 78 84 73Z'),
    line('M74 76Q96 85 125 76M73 56l5 3m-4 2l5 3m-4 2l4 3m-3 1l4 3m40-20l9-4m-9 8l8-4m-9 9l8-5m-9 9l8-5m-8 10l8-5m-9 9l8-5', 1.3),
    line('M80 53l1 8m1 5l.5 4m1 8l9 2m6 1h5', 2.05, pearl),
    oval(100.4, 43, 33.4, 8.5, pearl, 2.5),
    oval(100.4, 43.8, 28.1, 5.45, flax, 1.55),
    wash(bark, 'M74 45Q91 37 127 45Q123 48 102 48.5Q83 48 74 45Z'),
    line('M82 45Q91 42 97 44m6 .5l8 .5m5-.5l3 .5', 1.45, gold),
    line('M100 55v19M91 59l18 11m-18 0l18-11m-12-3l3 3l3-3m-6 17l3-3l3 3m-12-10l4-1l-1-4m12 13l-1-4l4-1m-18 0l4 1l-1 4m12-13l-1 4l4 1', 1.85, pearl),
    oval(100, 64.5, 2.6, 2.6, pearl)
  );

  const workshop = print(
    shade,
    glint(13, 19, .98), glint(82, 9, .74), glint(151, 23, .95, sea),
    line('M9 33l-5-3m18-9l-3-7m8 3l-1-8m115 4l4-7m-1 35l8-5', 1.65, ochre),
    // A curled sheet of Prussian blue, the plan of the village light.
    cut('#326583', 'M10 40L125 10L145 70L32 92Q22 90 18 77Z', 2.45),
    wash('#447e95', 'M17 42L123 14L135 60L30 83Z'),
    wash('#234a62', 'M17 56L21 48L42 35L107 75L87 79L37 50L23 67ZM115 14L125 11L143 68L129 71ZM22 82L47 77L38 89L30 90Z'),
    line('M21 45L122 18M30 85L133 64M110 19l11 48m-71-32l11 43M68 28l10 46M30 70l91-20M34 75l92-20', .85, '#99c4c6'),
    line('M74 24l-4 6m5-4l34-9m-3 4l4-6M82 58l-3 5m5-2l34-8m-3 3l4-6', 1, silver),
    '<g transform="translate(95 39) rotate(-14)">',
    line('M-16 17h31M-9 17L-5-5H5L9 17M-8-5H8V-8H-8ZM-5-8V-14H5V-8M-7-14L0-19L7-14Z', 1.45, pearl),
    line('M0-19v-2m-2 8v4m4-4v4M-6 2H6M-7 9H7m-9 7v-4h4v4M0 5v2M-11 0v15m22-27v27m-26-26h7m16 0h8M-5-1l6-3M-6 6l9-4m-9 12l10-4', .95, silver),
    '</g>',
    line('M33 62l4 16l18-4l-3-14ZM37 65l11-3l2 9l-11 3Zm4-2l2 9m-6-3l12-3M61 70l9-2m-7 5l7-1m31-7l10-2m-4 4l11-2', 1.05, silver),
    // The top corner rolls forward. The paper's unprinted back is cream.
    cut('#d5c59f', 'M112 15Q113 5 124 5Q133 4 136 14L156 61Q158 70 147 73L135 75L118 23Q118 15 112 15Z', 2.5),
    wash(pearl, 'M116 11Q125 3 131 11L149 59L138 63L122 15Z'),
    wash('#9c937d', 'M113 15Q117 9 121 18L139 64L136 73L119 24Q118 15 113 15Z'),
    line('M123 11l9 23m2 6l6 17m-4-29l10 27m-19-40l4 9m-5 15l4-3m-2 7l4-3m-2 8l4-4m-2 8l3-3m-1 7l3-3', 1.1, '#786147'),
    cut('#3d748b', 'M135 74Q133 66 138 61Q147 55 154 60Q159 66 152 71Q146 75 135 74Z', 2.05),
    line('M137 70Q142 61 149 64Q152 68 144 69', 1.7, flax),
    line('M121 24l5 14m-7-19l1 2', 1.15, pearl),
    // Tapered ash handle. The red band sits below the metal socket.
    cut(cedar, 'M37 33L47 20Q69 36 83 43Q98 52 120 62L141 71Q146 74 142 82L138 87Q132 92 126 86L104 72Q76 51 63 47Z', 2.85),
    wash(ochre, 'M44 32L49 25Q72 41 86 47L136 72L130 82Q104 65 87 56L63 43Z'),
    wash('#edac54', 'M53 29Q83 48 110 60L132 71L130 75Q102 61 86 53L64 42L54 37Z'),
    line('M57 33Q74 45 90 51M55 39Q68 43 84 54L109 69M98 57Q115 65 124 73m-16-5l18 11m-32-17l6 3M131 69l-6 14m10-12l-6 13m8-11l-3 6', 1.15, bark),
    line('M70 41L91 52m10 5l16 8m16 4l6 4', 1.35, light),
    cut(red, 'M57 28L65 33L57 45L49 41Z', 1.65),
    line('M61 31l-8 12', 1.5, gold),
    oval(135, 80, 3.1, 3.4, bark, 1.65), oval(135, 80, 1.55, 1.65, flax),
    // Hammer cheek, bevels and the cleft of the claw.
    cut(deep, 'M12 41L23 34L29 32L29 25L40 10Q50 1 61 5Q71 7 79 14L61 11Q73 15 76 22L65 17L56 18L50 24L57 29L48 42L40 38L34 40L28 50L21 56Z', 2.8),
    wash('#507f87', 'M15 40L28 34L32 25L42 12Q50 6 58 8L57 12Q50 15 47 23L41 31L32 36L24 45Z'),
    wash(ink, 'M27 48L25 44L36 33L42 31L51 25L55 29L47 40L40 37L34 39Z'),
    cut('#759898', 'M41 10Q56 2 69 10L78 14L61 11Q71 15 76 22L65 17L55 18L47 28L39 26L34 21Z', 1.75),
    wash(ink, 'M49 15Q55 9 62 10L65 13L58 13L51 17Z'),
    line('M43 11Q52 5 62 9m-27 13l6 4m-9 1l8 5m-10 0l4 3m-11 1l5 5', 1.3, silver),
    line('M38 21l6-7m-3 9l8-9m-4 10l5-6m-2 11l3 2m-6 1l4 3m-7 0l3 2m-10-10l-2 3m3 0l-2 3', 1.12),
    cut('#577f83', 'M10 40L19 34L32 49L23 58L14 54L9 46Z', 2.35),
    cut(silver, 'M10 40L24 56L19 61L4 46Z', 2.35),
    line('M8 46l11 11m-5-16l5-4m-2 7l5-5m-3 8l5-5m-2 8l5-5m-2 8l4-4', 1.12),
    line('M7 45L19 57M43 11l5-2m-26 31l7 8', 1.15, pearl),
    // Two bright square nails and a curled shaving in the foreground.
    cut(silver, 'M46 85L68 62L66 59L69 57L77 64L74 67L71 65L51 83Z', 1.85),
    line('M49 83L69 63', 1.1, pearl),
    cut(silver, 'M60 87L84 71L83 67L86 66L92 75L89 77L86 74L65 86Z', 1.8),
    line('M65 85L85 72', 1.05, pearl),
    cut(ochre, 'M4 86Q3 78 12 78Q17 77 17 71Q16 66 12 68Q9 70 12 73L8 76Q2 72 7 65Q15 58 22 67Q28 79 13 83Q6 84 9 89Z', 1.85),
    line('M5 84Q6 81 13 80Q22 78 20 70M7 70l2-4l5-1', 1.35, light),
    glint(103, 85, .75, ochre)
  );

  const trades = { food, wood, oil, hope, workshop };
  window.tradeArt = function (id) {
    return Object.prototype.hasOwnProperty.call(trades, id) ? trades[id] : '';
  };
}());
