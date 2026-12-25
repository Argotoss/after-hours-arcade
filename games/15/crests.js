// The Away End · club badges, in Football.clubs order.
const Crests = (() => {
  'use strict';

  const cream = '#fff4d9', white = '#fffdf1', gold = '#ffcb45';
  const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
  const line = (stroke, width, d) => `<path fill="none" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`;
  const disc = (fill, cx, cy, r) => `<circle fill="${fill}" cx="${cx}" cy="${cy}" r="${r}"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const at = (x, y, art, scale = 1) => group(`translate(${x} ${y}) scale(${scale})`, art);
  const pair = art => art + group('translate(100 0) scale(-1 1)', art);
  const around = (n, art) => Array.from({length: n}, (_, i) => group(`rotate(${i * 360 / n})`, art)).join('');
  const star = (c, x, y, r) => at(x, y, path(c, 'M0 -10 3 -3 10 0 3 3 0 10 -3 3 -10 0 -3 -3Z'), r / 10);

  // The keyline is painted last, so badges need no clip paths or document IDs.
  const stepped = 'M10 10H24V8H37V6H63V8H76V10H90V49L88 60 83 69 74 79 62 87 50 94 38 87 26 79 17 69 12 60 10 49Z';
  const classic = 'M10 9H90V48L87 61 80 72 69 82 50 94 31 82 20 72 13 61 10 48Z';
  const peak = 'M10 15L25 13 50 6 75 13 90 15V48L87 61 80 72 69 82 50 94 31 82 20 72 13 61 10 48Z';
  const domed = 'M9 29L15 19 29 10 42 6H58L71 10 85 19 91 29V51L88 63 81 74 70 84 58 91 50 94 42 91 30 84 19 74 12 63 9 51Z';
  const cut = 'M10 20L21 8H79L90 20V55L85 67 72 80 50 94 28 80 15 67 10 55Z';
  const scalloped = 'M9 9L29 14 50 6 71 14 91 9V47L87 62 80 73 66 84 50 94 34 84 20 73 13 62 9 47Z';
  const shield = (shape, field, trim, art) =>
    line(cream, 10, shape) + path(field, shape) + art + line(trim, 4.5, shape);

  function football(x, y, size, ink) {
    return at(x, y,
      disc(ink, 0, 0, 13) + disc(white, 0, 0, 11) +
      around(5, path(ink, 'M-5 -10 0 -7.5 5 -10 0 -12Z M-0.75 -9H0.75V-4H-0.75Z')) +
      path(ink, 'M0 -5 4.8 -1.6 3 4H-3L-4.8 -1.6Z'), size / 13);
  }

  const designs = [
    // Rookfield FC · a rook in profile, with the lettering cut on the same grid.
    (p, d) => shield(stepped, p, d,
      path('#ffc437', 'M10 23H50V93L38 87 26 79 17 69 12 60 10 49Z') +
      path(d, 'M10 10H24V8H37V6H63V8H76V10H90V24H10Z') +
      pair(path(gold, 'M16 14H27V16H16ZM20 18H27V20H20Z')) +
      path(cream, 'M31 10H41V12H43V17H40L44 22H39L36 18H35V22H31ZM35 13V15H39V13Z M46 10H57V13H50V15H56V18H50V22H46Z M61 10H70V13H63V19H70V22H61V20H59V12H61Z') +
      path('#ffde72', 'M10 24H90V26H10Z') +
      // Long bill, swept crown and a broken edge of neck feathers.
      path(d, 'M15 55 18 47 24 42 34 39 40 33 48 29 55 28H63L70 31H76L72 34 79 40 83 47 77 44 83 54 84 61 77 56 80 64 72 73 62 80 50 88 37 81 26 72 32 64 39 57 42 50 35 52H24Z') +
      path('#304660', 'M44 34 50 31H62L67 33 55 34 49 36Z M56 44 65 41 74 46 65 45 77 54 67 51 71 56 60 49Z M39 58 49 51 43 60 46 59 34 69 36 63 30 68Z') +
      path('#ffc437', 'M17 53 24 47 37 46 42 44 38 48 25 49Z M31 60 44 54 34 64 39 63 27 72 23 67Z') +
      path(gold, 'M37 34 47 37 58 34 54 40 49 42 44 41Z') +
      path(white, 'M43 37 53 36 51 40H46Z') + disc(d, 48, 38, 1.8) +
      path(p, 'M82 58 69 51 74 58 66 55 78 65 77 60 84 63Z') +
      pair(path(gold, 'M28 71 37 74 38 77 31 74Z')) +
      football(50, 73, 13, d)),

    // Millbrook AFC · waterwheel at Lock End.
    (p, d) => shield(peak, p, d,
      path(d, 'M22 21H29V34H22Z') +
      path(white, 'M17 38 38 21 60 38V64H17Z') +
      path(d, 'M13 37 38 16 64 37 60 42 38 24 17 42Z M34 32H42V39H34Z M23 43H31V51H23Z M23 55H32V63H23Z') +
      at(60, 48, disc(d, 0, 0, 21) + disc(white, 0, 0, 16.5) +
        around(8, path(d, 'M-3.5 -23H3.5V-19H-3.5Z M-1.8 -18H1.8V0H-1.8Z')) +
        disc(d, 0, 0, 7) + disc(p, 0, 0, 3)) +
      path(d, 'M12 56 25 60 37 56 50 60 63 56 75 60 88 56 87 61 80 72 69 82 50 94 31 82 20 72 13 61Z') +
      path(white, 'M14 61 25 65 37 61 50 65 63 61 75 65 86 61 82 68 75 70 63 66 50 70 37 66 25 70 18 68Z') +
      path(p, 'M22 73 25 74 37 70 50 74 63 70 75 74 78 73 71 78 63 76 50 80 37 76 29 78Z') +
      path(white, 'M40 81 50 84 60 81 50 88Z')),

    // Ashford Vale · fox mask.
    (p, d) => shield(classic, d, p,
      star(gold, 50, 20, 6) +
      path(cream, 'M16 16 41 31H59L84 16 78 43 84 54 67 66 50 82 33 66 16 54 22 43Z') +
      pair(path(d, 'M22 24 37 33 27 42Z')) +
      path(p, 'M23 44 38 30H62L77 44 60 56 50 73 40 56Z') +
      pair(path(d, 'M25 42 43 48 46 56 35 53Z') + path(white, 'M34 48 41 50 42 53Z')) +
      path(cream, 'M50 39 54 50 50 62 46 50Z') +
      path(d, 'M42 68 46 65H54L58 68 50 76Z')),

    // Briar Athletic · a hart in the thicket.
    (p, d) => shield(scalloped, d, p,
      pair(path(cream, 'M16 18 22 27 28 30 26 19 32 23 34 34 39 38 39 26 44 31 45 46 39 48 32 39 20 33 15 25Z')) +
      path(p, 'M18 42 32 44 38 49 43 42H57L62 49 68 44 82 42 74 53 65 57 60 68 57 78 50 83 43 78 40 68 35 57 26 53Z') +
      pair(path(d, 'M25 46 33 49 35 53Z M37 51 45 55 45 61 40 58Z')) +
      path(cream, 'M46 46H54L50 64Z') +
      path(d, 'M44 72H56L54 77H46Z')),

    // Eastmere · swan and evening star.
    (p, d) => shield(domed, d, p,
      star(cream, 65, 24, 8) + star(p, 78, 35, 4) +
      path(cream, 'M15 43 30 48 42 47 54 50 61 56 58 50 38 37 34 31 35 24 41 18H51L58 22 60 29 54 32 50 27H45L44 31 60 41 71 50 75 58 73 65 62 71H36L26 64Z') +
      path(gold, 'M58 25 70 31 59 32 54 30Z') + disc(d, 52, 23.5, 2) +
      path(p, 'M16 36 31 42 46 43 59 54 60 60 52 65 35 62 25 54Z') +
      path(d, 'M19 44 41 52 53 53 42 56 31 53Z M26 55 50 61 38 62 28 60Z') +
      path(p, 'M26 73H74L68 77H32Z M38 81H62L55 85H45Z')),

    // Foundry Town · furnace and anvil.
    (p, d) => shield(cut, d, p,
      path(p, 'M37 45 32 36 36 25 40 31 48 22 49 12 60 22 62 33 68 27 67 39 62 45Z') +
      path(cream, 'M43 45 42 39 51 28 57 39 55 45Z') +
      pair(path(gold, 'M20 28 30 37 23 35Z M25 17 32 25 28 24Z')) +
      path(cream, 'M15 47H82V54H74L69 60H60L57 64 60 71H67V77H33V71H40L43 64 40 60H32L21 55Z') +
      path(p, 'M33 53H75L69 59H59L54 65H47L42 57H33Z M38 71H62V74H38Z')),

    // Kingswell · a three-point coronet above the well.
    (p, d) => shield(peak, d, p,
      pair(disc(gold, 20, 33, 4)) + disc(gold, 50, 20, 4) +
      path(p, 'M18 34 36 44 50 20 64 44 82 34 73 58H27Z M27 62H73V68H27Z') +
      path(d, 'M43 47 50 36 57 47 50 55Z') +
      path(gold, 'M47 47 50 42 53 47 50 51Z') +
      pair(path(d, 'M27 44 36 49 33 54Z')) +
      path(p, 'M30 74 39 71 50 75 61 71 70 74 65 78 61 77 50 81 39 77 35 78Z')),

    // Port Albion · a stock anchor between two stars.
    (p, d) => shield(classic, p, d,
      path(cream, 'M40 10H60V86L50 92 40 86Z') +
      pair(star(white, 24, 26, 7)) +
      disc(d, 50, 27, 11) + disc(cream, 50, 27, 5) +
      path(d, 'M46 35H54V42H68V49H54V70L66 64 70 58 64 56 82 49 79 67 75 63 70 70 50 83 30 70 25 63 21 67 18 49 36 56 30 58 34 64 46 70V49H32V42H46Z')),

    // Thornbury · five-petalled heraldic rose.
    (p, d) => shield(domed, d, p,
      at(50, 47,
        around(5, path(cream, 'M0 -3 13 -26 21 -29 21 -20Z')) +
        around(5, path(p, 'M0 -6 -11 -13 -14 -23 -8 -31 0 -29 8 -31 14 -23 11 -13Z') +
          path(cream, 'M-9 -21 -7 -25 0 -22 7 -25 9 -21 0 -17Z')) +
        disc(d, 0, 0, 13) + disc(gold, 0, 0, 9) +
        around(5, disc(d, 0, -5, 1.5))) +
      star(cream, 50, 82, 4)),

    // Saltwick City · sun reflected in the salt pans.
    (p, d) => shield(domed, d, p,
      at(50, 49, around(12, path(p, 'M-3 -23 -1 -36H1L3 -23Z')) +
        disc(p, 0, 0, 18) + path(white, 'M-16 -2 -12 -11 -5 -16H5L-6 -12 -12 -6Z')) +
      path(d, 'M9 49H91V51L88 63 81 74 70 84 58 91 50 94 42 91 30 84 19 74 12 63 9 51Z') +
      path(cream, 'M14 48H86V52H14Z M18 57H37L30 61H20Z M63 57H82L80 61H70Z') +
      path(p, 'M40 56H60L65 60H35Z M28 65H72L67 69H33Z M38 74H62L56 79H44Z')),

    // Heather Rovers · thistle with serrated leaves.
    (p, d) => shield(cut, p, d,
      path(d, 'M31 38 28 24 36 28 36 18 44 23 50 13 56 23 64 18 64 28 72 24 69 38 62 49 53 53V80L50 84 47 80V53L38 49Z') +
      path(cream, 'M35 32 42 36 41 26 48 33 50 21 52 33 59 26 58 36 65 32 61 39H39Z') +
      pair(path(d, 'M48 78 36 74 37 69 26 68 29 63 21 60 23 54 15 45 29 48 32 54 36 50 42 60Z') +
        path(p, 'M25 54 39 63 43 70Z') + path(p, 'M36 40 47 43 49 49 42 46Z'))),

    // Crosshill · saltire and football.
    (p, d) => shield(classic, d, p,
      pair(path(cream, 'M10 9H28L84 66 79 73 68 82 10 29Z') +
        path(p, 'M10 9H21L81 69 73 77 10 21Z')) +
      football(50, 47, 23, d)),

    // West Docks · the gantry at Crane Yard.
    (p, d) => shield(stepped, p, d,
      disc(cream, 55, 42, 22) +
      path(d, 'M18 65 24 34H16V26H24V17H37L41 26H77L85 34H38L44 65H36L31 40 26 65Z') +
      path(p, 'M28 21H34V26H28Z M41 29H53L47 32Z M57 29H69L63 32Z') +
      path(d, 'M57 33H60V46H69V33H72V46H77V61H52V46H57Z') +
      path(gold, 'M55 49H59V58H55Z M62 49H67V58H62Z M70 49H74V58H70Z') +
      path(d, 'M15 64H85L80 70H20Z M24 73H76L64 82 50 91 36 82Z') +
      path(cream, 'M31 74 41 77 50 74 59 77 69 74 62 80 59 81 50 78 41 81 38 80Z')),

    // Dale County · ram with two curled horns.
    (p, d) => shield(peak, p, d,
      pair(path(d, 'M46 35 42 24 32 18H22L15 25 13 39 18 50 27 54 36 49 37 39 32 34H25L24 42 29 39 31 44 26 46 21 41V32L25 27H32L38 37Z')) +
      path(d, 'M31 37 40 28H60L69 37 65 51 60 58 59 71 50 81 41 71 40 58 35 51Z') +
      path(white, 'M37 39 44 33H56L63 39 60 49 55 54 54 65H46L45 54 40 49Z') +
      pair(path(d, 'M36 42 47 46 46 52 40 48Z')) +
      path(p, 'M44 68 50 71 56 68 50 75Z M46 35H54L50 45Z')),

    // Canal Athletic · a narrowboat passing under the towpath bridge.
    (p, d) => shield(stepped, p, d,
      star(white, 50, 19, 7) +
      pair(path(d, 'M16 40V26H20V23H25V26H29V36Z')) +
      path(d, 'M11 38 25 34 41 31H59L75 34 89 38V52L85 63H76L73 53 65 46 57 43H43L35 46 27 53 24 63H15L11 52Z') +
      path(cream, 'M12 38 25 34 41 31H59L75 34 88 38V42L74 38 59 35H41L26 38 12 42Z') +
      path(d, 'M38 60V51H55V48H59V60H72L64 68H36L28 60Z') +
      path(cream, 'M42 54H47V58H42Z M50 54H55V58H50Z M28 71H72L67 75H33Z') +
      path(d, 'M36 78H64L50 87Z')),

    // Redwick · the four sails of the Red Mill.
    (p, d) => shield(classic, d, p,
      path(p, 'M28 75 40 39 50 32 60 39 72 75Z') +
      path(d, 'M45 75V65L50 62 55 65V75Z') +
      at(50, 43, group('rotate(35)', around(4,
        path(cream, 'M-2 0V-33H11V-10H2V0Z') +
        path(p, 'M3 -30H8V-26H3Z M3 -23H8V-19H3Z M3 -16H8V-13H3Z')))) +
      disc(d, 50, 43, 8) + disc(cream, 50, 43, 4) +
      path(cream, 'M31 76H69L62 80H38Z')),

    // Brasshaven · a cast bell.
    (p, d) => shield(cut, d, p,
      disc(p, 50, 23, 9) + disc(d, 50, 23, 4) + disc(p, 50, 71, 8) +
      path(p, 'M23 62V58L29 52 32 35 38 27 45 23H55L62 27 68 35 71 52 77 58V62Z') +
      path('#ed9742', 'M50 24 61 29 66 38 68 53 73 58H56L59 52 58 34Z') +
      path(cream, 'M33 53 36 37 42 30H46L41 39 39 53Z M23 65H77V69H23Z') +
      pair(path(gold, 'M16 33 25 40 17 38Z M16 46 25 44 17 51Z M24 23 30 33 23 28Z'))),

    // Linton Park · a broad, branching oak.
    (p, d) => shield(scalloped, p, d,
      path(d, 'M15 40 20 34V30L27 24H36L42 18H58L64 24H73L80 30V34L85 40V50L78 57H65L55 65V71L68 78H32L45 71V65L35 57H22L15 50Z') +
      pair(path(p, 'M19 48H30L26 39 38 50 45 53 42 36 48 45V62L34 53H24Z') +
        path(cream, 'M24 33 30 28H37L32 33Z')) +
      path(cream, 'M39 79H61L55 83H45Z M41 25 45 21H55L59 25Z')),

    // Fleet Wanderers · a two-sailed cutter.
    (p, d) => shield(domed, d, p,
      path(p, 'M46 16H50V58H46Z M22 53 43 26V53Z') +
      path(cream, 'M53 22 68 34 80 53H53Z M18 57H83L78 62H22Z') +
      path(p, 'M54 26 65 37 71 50H65Z M22 62H78L68 71H34Z') +
      path(gold, 'M46 14 29 18 46 23Z') +
      path(d, 'M32 63H39V66H35Z M43 63H50V66H43Z M54 63H61V66H54Z M65 63H72L69 66H65Z') +
      path(cream, 'M26 73 36 76 43 73 52 76 61 73 69 76 76 73 70 80 61 78 52 81 43 78 36 81Z')),

    // Saltgate · chained portcullis.
    (p, d) => shield(stepped, p, d,
      pair(line(d, 3.5, 'M28 35 22 26 27 18 34 24 30 31 M37 35 33 29 37 22 43 28 40 35')) +
      path(d, 'M20 32H80V41H20Z M21 47H79V53H21Z M29 59H71V65H29Z M25 40H32V63L28 70 25 63Z M36 40H43V71L39 78 36 71Z M46 40H54V77L50 84 46 77Z M57 40H64V71L61 78 57 71Z M68 40H75V63L72 70 68 63Z') +
      pair(disc(cream, 28, 36, 2.5) + disc(cream, 39, 36, 2.5)) +
      disc(cream, 50, 36, 2.5) + star(d, 50, 18, 5)),

    // High Tor · three snow-capped summits.
    (p, d) => shield(peak, p, d,
      disc(white, 68, 28, 10) +
      path(d, 'M12 55 29 32 38 42 50 19 62 42 73 33 88 55 87 61 80 72 69 82 50 94 31 82 20 72 13 61Z') +
      path(white, 'M50 19 63 44 55 40 51 47 45 40 37 44Z M29 32 38 42 30 40 27 45 23 40Z M73 33 80 44 74 42 69 46 65 41Z') +
      path(p, 'M32 65 45 45 41 60 51 52 45 65Z M64 47 78 63 66 58 58 61Z M28 69H72L65 74H35Z M40 79H60L50 85Z')),

    // Castle North · three battlemented towers on the green.
    (p, d) => shield(scalloped, d, p,
      path(p, 'M48 13H52V32H48Z M52 14 68 19 52 23Z M19 62H81L75 71 50 86 25 71Z') +
      path(cream, 'M17 33H23V38H28V33H34V43L31 46V51H39V38L36 35V26H43V31H47V26H53V31H57V26H64V35L61 38V51H69V46L66 43V33H72V38H77V33H83V43L80 46V66H20V46L17 43Z') +
      path(d, 'M24 48H28V56H24Z M72 48H76V56H72Z M47 39H53V47H47Z M43 66V57L47 53H53L57 57V66Z') +
      path(d, 'M33 71H67L50 81Z')),

    // Beacon United · a striped lighthouse and twin beams.
    (p, d) => shield(domed, d, p,
      pair(path(cream, 'M12 27 39 35V40L12 48Z')) +
      path(p, 'M47 13H53V20L65 28H35L47 20Z M36 44H64V49H60L67 72H33L40 49H36Z') +
      path(d, 'M40 49H60L62 55 37 62 39 54 54 49Z M36 65 63 58 65 65 40 72H33Z') +
      path(gold, 'M43 31H57V41H43Z') + path(white, 'M47 31H51V41H47Z') +
      path(cream, 'M25 73H75L68 78H32Z M38 82H62L50 88Z')),

    // Glasshouse FC · cut glass, with light catching the crown.
    (p, d) => shield(cut, d, p,
      star(white, 50, 18, 6) + pair(star(p, 24, 21, 4)) +
      path(p, 'M16 41 29 28H71L84 41 50 79Z') +
      path(cream, 'M16 41 29 28 36 41Z M36 41 50 28 64 41Z M64 41 71 28 84 41Z') +
      path('#3995b9', 'M16 41H36L50 79Z M50 79 64 41H84Z') +
      path(white, 'M36 41H44L50 73Z') +
      line(d, 2.5, 'M16 41H84 M29 28 36 41 50 28 64 41 71 28 M36 41 50 79 64 41'))
  ];

  const badges = Football.clubs.map(([name, primary, dark], id) => {
    const art = designs[id]('#' + primary, '#' + dark);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100" role="img" aria-label="${name} crest" focusable="false" stroke="none" stroke-linejoin="bevel"><title>${name} crest</title>${art}</svg>`;
  });

  return {svg: id => badges[id] ?? ''};
})();
