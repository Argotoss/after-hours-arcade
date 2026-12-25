// Six intaglio plates. All measurements are in the same 100 by 120 paper space.
(function () {
  'use strict';

  const paper = '#faefd3';
  const rust = '#903a28';
  const petrol = '#12494b';
  const titles = [
    'Crescent over the sea', 'The key in the archway', 'A bird in flight',
    'The sunken house', 'The solitary window', 'A hand holding a star'
  ];
  const plates = [];
  let serial = 0;
  const round = n => Math.round(n * 100) / 100;
  const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
  const point = (x, y, radius, angle) =>
    round(x + radius * Math.cos(angle)) + ' ' + round(y + radius * Math.sin(angle));
  const tau = Math.PI * 2;
  const group = (transform, art) => '<g transform="' + transform + '">' + art + '</g>';
  const mirror = art => art + group('translate(100 0) scale(-1 1)', art);

  // The cut edge is part of the silhouette, so the holes let the backing show through.
  function perforations() {
    let d = 'M1 1';
    for (const [dx, dy, length, count] of [[1, 0, 98, 19], [0, 1, 118, 23],
      [-1, 0, 98, 19], [0, -1, 118, 23]]) {
      const step = length / count;
      const r = 1.67;
      const move = n => 'l' + round(dx * n) + ' ' + round(dy * n);
      d += move(step / 2 - r);
      for (let i = 0; i < count; i++) {
        d += 'a' + r + ' ' + r + ' 0 0 0 ' + (dx * r * 2) + ' ' + (dy * r * 2);
        d += move(i === count - 1 ? step / 2 - r : step - 2 * r);
      }
    }
    return d + 'Z';
  }

  const edge = perforations();
  const field = 'M20 12.5H80Q80 20.5 88.5 20.5V87.8Q80 88 80 96H20Q20 88 11.5 87.8V20.5Q20 20.5 20 12.5Z';

  // Lettering is drawn on the plate and stays the same on systems without serif fonts.
  const postes = 'M27 109V101H30.1C34.5 101 34.5 105.6 30 105.6H27M26 101H28M26 109H28.7' +
    'M38.3 100.9C33.9 100.9 33.9 109.1 38.3 109.1S42.7 100.9 38.3 100.9Z' +
    'M48.8 103V101.4C44.8 99.4 41.3 103.1 46.5 104.8S48.5 110.6 43.9 108.4V106.9' +
    'M51.3 102.8V101H57.3V102.8M54.3 101V109M53 109H55.6' +
    'M65.1 102.7V101H59.3M60.3 101V109M59.3 109H65.1V107.2M60.3 104.9H63.8M63.8 104V105.8' +
    'M73.3 103V101.4C69.3 99.4 65.8 103.1 71 104.8S73 110.6 68.4 108.4V106.9';
  const values = [
    'M-2.1-2.5L.5-4V4M-2 4H2.6',
    'M-2.5-1.8C-2.3-5.3 2.8-4.9 2.5-1.8Q2.4-.2-2.6 3.9H2.7V2.3',
    'M-2.5-2.7C-1.3-5.1 2.4-4.4 2.3-2.1Q2.2-.3-.8-.1C3.9-.5 3.4 4.2-.1 4.1Q-2.2 4.1-2.7 2.3',
    'M1.5 4V-4L-3.1 1.3H3.2M0 4H2.8',
    'M2.2-3.9H-2L-2.4-.1C1.5-2.3 4.5 1.7 1.1 3.8Q-1.5 4.8-2.7 2.5',
    'M2.1-3.6C-1.2-5.3-3.1-1.2-2.5 2C-1.8 5.5 2.9 4.1 2.5 1C2.2-1.4-1.1-1.8-2.4.4'
  ];

  function engrave(n) {
    const ink = [petrol, rust, rust, petrol, rust, petrol][n];
    const fill = (d, color = ink, opacity = 1) => '<path fill="' + color + '"' +
      (opacity === 1 ? '' : ' opacity="' + opacity + '"') + ' d="' + d + '"/>';
    const stroke = (d, width = 0.65, color = ink, opacity = 1) =>
      '<path fill="none" stroke="' + color + '" stroke-width="' + width +
      '" opacity="' + opacity + '" d="' + d + '"/>';
    const shape = (d, color = paper, width = 1, outline = ink) =>
      '<path fill="' + color + '" stroke="' + outline + '" stroke-width="' + width + '" d="' + d + '"/>';
    const circle = (x, y, r, color = ink) =>
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>';
    const ring = (x, y, r, width = 0.6, color = ink) =>
      '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="' + color +
      '" stroke-width="' + width + '"/>';
    const spark = (x, y, r, color = paper) => group('translate(' + x + ' ' + y + ') scale(' + r + ')',
      fill('M0-1Q.08-.15.72 0Q.08.12 0 1Q-.08.12-.72 0Q-.08-.15 0-1Z', color));
    const stars = (points, color = paper) => points.map(([x, y, r]) =>
      r < 1 ? circle(x, y, r, color) : spark(x, y, r, color)).join('');
    const rays = (x, y, start, end, count, color, width, opacity) => stroke(repeat(count, i => {
      const a = i * tau / count;
      return 'M' + point(x, y, start + (i % 3) * 1.4, a) + 'L' + point(x, y, end - (i % 2) * 4, a);
    }), width, color, opacity);
    const rules = (y, count, spacing, color, opacity) => stroke(repeat(count, i =>
      'M10 ' + round(y + spacing * i) + 'H90'), 0.45, color, opacity);

    function moon() {
      const reflection = repeat(11, i => {
        const x = 47 + Math.sin(i * 2.6) * 3.5;
        const w = 3.8 + i * 0.83 + Math.cos(i * 1.3) * 2;
        const y = 66 + i * 2.68;
        return 'M' + round(x - w) + ' ' + round(y) + 'l' + round(w * 0.8) + ' -.9 2 .55 ' +
          round(w * 1.2) + ' -.2 -2.6 1.2 -5 .1 -2.3 .55Z';
      });
      return fill(field) + rules(14, 24, 2.1, paper, 0.24) +
        rays(61.5, 32, 5, 15, 16, paper, 0.5, 0.72) +
        stars([[61.5,32,8],[76,23,2.4],[81,38,0.8],[73,44,0.6],[69,18,0.65],
          [21,29,3.8],[17,45,0.8],[27,19,0.8],[35,17,1.7],[19,37,0.55],
          [54,43,0.85],[77,50,2.5],[84,30,0.55],[51,26,0.6],[30,57,1.8]]) +
        fill('M56 16C39 12.6 24.5 24 24.5 40C24.5 56.2 41 66.3 55 61.8Q68.3 57.8 71.3 44.3C63 53.5 48 50.2 43.6 39.5C39.5 29.2 45.5 20.5 56 16Z', paper) +
        stroke('M48.5 17.4C21 20.8 20.4 55.8 44 60M40 21Q26 29 30.2 45M32.1 48Q37 58 51 58.2M46 20Q35 30 41.8 43.2Q49 54.5 63 51.6M50 55Q59 56.5 65.7 50', 0.7) +
        stroke(repeat(9, i => 'M' + (32 + i * 1.65) + ' ' + round(47.6 + Math.sin(i * 0.2) * 8) + 'l2.8 2'), 0.48) +
        stroke('M11 53H20Q23 50 26 54L30 55H13M11 57H25L32 59H11M89 54H78L72 56H89M89 58H74Q71 57 69 60H60M11 62H32M69 62H89', 0.75, paper) +
        stroke('M11 64.5H89', 1.25, paper) +
        stroke(repeat(12, i => {
          const x = 1 + (i * 7) % 12;
          return 'M' + x + ' ' + round(66.3 + i * 2.7) + 'q4-1.7 8-.4t8-.1t8 .1t8-.1t8 .1t8-.1t8 .1t8-.1t8 .1t8-.1t8 .1';
        }), 0.78, paper, 0.9) + fill(reflection, paper) +
        fill('M10 60L17 61L20 65L26 66L30 69L10 70ZM90 61L80 63L75 66L68 68L90 69ZM10 81L16 78L23 80L25 84L32 86L39 94L52 98H10ZM90 82L82 81L71 88L66 89L56 98H90Z') +
        stroke('M12 82L17 80L21 82M14 85L19 83L26 87M22 89L29 90L32 94M89 84H82L76 88M84 87L78 91L69 93M72 94L85 92', 0.78, paper);
    }

    function key() {
      const arch = r => 'M' + (50-r) + ' 85V46A' + r + ' ' + r + ' 0 0 1 ' + (50+r) + ' 46V85';
      const pillars = shape('M16 45H28V49H26V78H28V82H29V86H15V82H16V78H18V49H16Z') +
        stroke('M16 47H28M18 49H26M18 51H26M20 52V76M22 52V76M24 52V76M18 78H26M17 80H27M16 82H28M15 84H29', 0.8) +
        fill('M24.7 51H26V78H24.7ZM16 48H28V49H16ZM16 81H28V82H16Z');
      return rules(13, 45, 1.8, ink, 0.55) + shape(arch(33) + 'Z', paper, 1.5) +
        stroke(arch(31) + arch(25) + arch(23.7), 0.85) +
        stroke(repeat(17, i => 'M' + point(50,46,25,Math.PI + i * tau / 32) +
          'L' + point(50,46,31,Math.PI + i * tau / 32)), 0.95) +
        stroke(repeat(32, i => 'M' + point(50,46,27,Math.PI + i * tau / 64) +
          'L' + point(50,46,30.7,Math.PI + i * tau / 64)), 0.42) +
        shape('M45.5 13H54.5L53 23H47Z', paper, 1.25) + fill('M48 15L50 20L52 15Z') +
        fill(arch(22.8) + 'Z') + rays(50,43,15,22,32,paper,0.6,0.8) +
        stars([[34,63,2],[66,55,2.5],[36,74,0.8],[61,64,0.65],[42,58,0.55],[68,76,0.6]]) +
        mirror(pillars) +
        repeat(4, i => {
          const x = 28 - 4.3 * i;
          const y = 85 + i * 3.25;
          return shape('M' + x + ' ' + y + 'H' + (100-x) + 'l4.3 3.25H' + (x-4.3) + 'Z', paper, 0.9) +
            stroke('M' + x + ' ' + (y + 1.9) + 'H' + (100-x), 0.65);
        }) +
        fill('M47 51H53V69H64V80H60V76H57V80H53V82H47Z', paper) +
        circle(50,42,12.7,paper) + ring(50,42,10.7,0.8) +
        fill('M50 33.5C54 33.5 54 37 53.1 39C59 37 60.8 46.7 53 45C55 52 45 52 47 45C39.2 46.7 41 37 46.9 39C46 37 46 33.5 50 33.5Z') +
        circle(50,41.9,1.75,paper) +
        shape('M44.7 53.4H55.3V56.5H44.7ZM45.5 57H54.5V59H45.5Z', paper, 0.75) +
        stroke('M51.4 60V80M49.2 61V72M54 71H62V73H57V74.5H54M48.4 78H50', 0.85);
    }

    function bird() {
      const wing = fill('M46 49C38 37 30 28 13.6 21Q14.3 30 23 37Q18 35.6 12 30.7Q12.7 41 23 46Q18 45 13 41.5Q14 51 26 55Q20 54 16.8 52Q20 61 32 62Q28 63.4 24 62Q30 69 44 66L49 59Z') +
        stroke('M16.8 25Q23.8 34 33 38M17.5 30Q24 38 34 41M16 36Q21 43 31.7 45M17 40Q22 45 32 48M17.5 47Q24 52 33.5 52M22 56Q28 59.4 36.5 57.8M29 63Q35 64.5 41 61', 0.95, paper) +
        stroke('M31.8 35Q33 40 37 43Q33 42 30 40Q31 45 37 46Q33 47 30 45Q32 50 38.5 50Q35 52 32 50.5Q34 55 40.4 54Q37 56 34 55Q38 59 43.5 57M36.7 39Q38 44 42 46M37.5 45Q39 48 42.6 49M39 50Q40 52 43 52.6', 0.8, paper);
      const wind = stroke('M10 71H16Q18 67 23 71Q25 70 28 73H13M10 76H31M13 78H24M10 83H18Q21 79 25 83L31 85H10M11 88H26M12 90H30M19 93H25', 0.85);
      return rays(50,43,21,68,64,ink,0.53,0.68) +
        circle(50,43,20.5,paper) + ring(50,43,20.6,1.25) + ring(50,43,18.3) +
        stars([[50,22,6],[38,27,1.9],[62,27,1.9],[25,21,1.5],[75,21,1.5]],ink) +
        mirror(wind) + mirror(wing) +
        fill('M45 59Q46.4 73 31 92Q42 88 50 76Q58 88 69 92Q53.6 73 55 59Z') +
        mirror(stroke('M47.7 67Q46 79 37 87M49 70Q48 78 43 82', 0.95, paper)) +
        fill('M43.2 47Q44 35.3 48 34.5Q54 32.8 57.4 38L64 41L56.5 42.4Q54.2 43 56 48C60 58 54 65.3 50 70C43 63 40 54.2 43.2 47Z') +
        fill('M45.3 41Q49.5 45.8 55 42Q52 47 54.5 51Q49.5 49.5 45.5 52Q43.5 46.5 45.3 41Z', paper) +
        circle(52.6,38.2,1.4,paper) + circle(52.9,38.2,0.62) +
        stroke('M57 40.4L61 40.9M46.8 38Q48.2 35.7 51 36.1M44.5 53Q47 56 50 53Q52 55.8 55.1 53M45.7 57Q47.4 59.6 49.8 57Q52 59.8 54 57M47 60.9Q50 64.2 53 60.9M49 65L50 66L51 65', 0.9, paper) +
        stars([[50,88,4.7],[42,91,0.8],[58,91,0.8]],ink);
    }

    function house() {
      const fish = fill('M0 0Q3.5-3.1 7 0L9.6-2V2L7 .4Q3.5 3.1 0 0Z', paper) + circle(2.2,-0.2,0.4);
      const frond = fill('M0 0C-9-9 4-17-4-28C8-19-3-13 1-7C1-16 7-14 6-24C12-15 2-12 3-4Q5-9 11-10Q6-7 5 0Z', paper) +
        stroke('M.8-1Q-2-8 0-13M3-3Q2-9 5-13', 0.6);
      const cottage = shape('M24 59L41 40L57 59V83H24Z',paper,1.3) +
        stroke(repeat(10, i => 'M25 ' + (60 + i * 2.4) + 'h31'), 0.5, ink, 0.7) +
        shape('M57 59L76 54V78L57 83Z',paper,1.4) +
        stroke(repeat(9, i => 'M' + (58 + 2*i) + ' ' + (59 - i*0.52) + 'v22'), 0.94) +
        shape('M56 42V31H62V42M55 30H63V33H55Z',paper,1.15) +
        stroke('M59 34V40M61 34V40') +
        shape('M20 60L40.5 36L61 34L80 54L56 61L40.5 42L24 61Z',ink,1,paper) +
        stroke('M41 38L57.5 57.8L77 53M44 40L62 37M46 43L65 40M49 46L68 42.6M51.6 49L71 45.4M54 52L74 48M56 55L76 50.6',0.75,paper) +
        circle(41,53.8,4.3) + ring(41,53.8,3.55,0.65,paper) +
        stroke('M41 50.5V57M37.7 53.8H44.2',0.8,paper) +
        shape('M28 64H37V73H28ZM42 63H53V83H42ZM62 63L71 60.6V70L62 72.3Z', ink, 1.15, paper) +
        stroke('M32.5 64V73M28 68.5H37M66.5 62V71M62 67.7L71 65.3M44 81V65H51',0.85,paper) +
        circle(50.5,73,0.8,paper);
      return fill(field) + rules(24,30,2.4,paper,0.16) +
        fill('M10 11H90V21Q77 17 64 22T37 22T10 22Z',paper) +
        stroke('M12 16Q20 14 29 16T50 16T72 16T91 16M14 19Q22 17 30 19T48 19M55 19Q72 14 90 18',0.82) +
        stroke('M10 25Q22 21 37 25T65 24T90 24M16 26H26M36 28H50M62 26H78',0.85,paper) +
        fill('M33 21L39 22L17 68ZM48 24L54 23L30 59ZM61 22L64 22L42 61ZM75 19L80 20L65 50Z',paper,0.15) +
        group('translate(17 33)', fish) + group('translate(34 29) scale(.7)', fish) +
        group('translate(85 37) scale(-1 1)', fish) + group('translate(78 32) scale(-.64 .64)', fish) +
        ring(28,44,2,0.7,paper) + ring(31,39,1,0.68,paper) + ring(67,30,1.5,0.7,paper) +
        group('rotate(8 50 65)',cottage) +
        group('translate(16 88) scale(.92 1.25)',frond) +
        group('translate(84 90) scale(-1.04 1.45)',frond) +
        group('translate(70 91) scale(-.72 .67)',frond) +
        shape('M9 85Q21 76 41 82T76 86Q83 81 91 83V99H9Z',ink,1.3,paper) +
        stroke('M14 86Q21 81 36 83M20 87Q42 84 54 89T85 87M27 89Q40 88 47 91M37 92L51 94M57 92Q68 95 82 90',0.75,paper) +
        stars([[23,85,0.9],[29,85,0.55],[33,91,0.85],[59,90,0.7],[65,91,0.6],[77,86,0.8]]);
    }

    function windowPlate() {
      const shutter = shape('M31 31L17.5 24V64L31 68Z',paper,1.6) +
        fill('M20 28L28.7 32.5V47L20 43.4ZM20 46L28.7 49.5V65L20 62Z') +
        stroke(repeat(6,i => 'M20.5 ' + (30.4 + i*2.2) + 'l7.8 3.6M20.5 ' +
          (48.5 + i*2.35) + 'l7.8 2.9'),0.65,paper) +
        stroke('M29 37H33M29 60H33',1.8);
      const hills = fill('M8 78L18 76L22 78L28 75L39 83L45 82L58 89L66 82L72 83L81 74L91 79V99H8Z') +
        stroke('M11 80L18 78L31 84M23 79L29 78L41 85M13 84L17 82L26 86M21 88L34 89L45 94M26 92L39 94M85 78L81 76L75 83M88 81L83 79L78 85M87 83L74 89M69 86L59 92M68 90L61 95M80 89L68 94',0.85,paper) +
        shape('M11 89L28 82L38 89L48 88L57 91L70 84L78 86L91 81V98H11Z', ink, 1, paper) +
        stroke('M17 89L28 84L32 88M23 89L28 87L31 91M29 93L36 91L42 94M63 91L70 86L75 87M68 92L73 89M72 93L85 87',0.8,paper);
      return rules(14,32,1.9,ink,0.4) +
        mirror(shape('M9 73Q12 69 17 70Q20 64 26 70L39 74H9Z',paper,0.75) +
          stroke('M11 72H24M14 68H18M17 22H30M23 19H37',0.7)) + hills +
        mirror(shutter) + shape('M31 27H69V69H31Z',paper,1.6) +
        fill('M35 30H65V65H35Z') +
        stars([[42,38.8,5.9],[39,33,0.75],[46,44,0.8],[60,37,2.4],[55,42,0.85],
          [62,32,0.6],[45,55,1.8],[38,58,0.7],[56.5,55,3.7],[61,60,0.9],[53,63,0.55]]) +
        stroke('M36 62L41 60L44 61L47 59M52 60L55 61L62 57L64 58',0.7,paper) +
        stroke('M50 29V66M34 47H66',2.8,paper) +
        stroke('M33 29V66M67 29V66M50 30V65M35 47H65',0.63) +
        shape('M26 23H74L71 27H29ZM28 67H72V70H69V72H31V70H28Z',paper,1.35) +
        stroke('M29 25H71M31 69.5H69M34 72L37 74H63L66 72',0.8) +
        fill('M31 23Q39 22 42 18Q44 16 46 20L50 14L54 20Q56 16 58 18Q61 22 69 23Z') +
        circle(50,20.5,1.35,paper) + stars([[50,80,4.2],[43,78,0.8],[58,78,0.9],[50,86,0.8]],ink);
    }

    function hand() {
      const star = 'M48 17.7L52.8 30.1L66.5 30.9L56 39.4L59.5 52.3L48 45L36.5 52.3L40 39.4L29.5 30.9L43.2 30.1Z';
      const fingers = 'M20 99L31.5 77Q33 74 31.7 68C30.6 61 26.4 58.6 25.2 53.6L22.4 44.6C22 41.5 25.6 40.3 28.1 43.3Q30.4 45.7 31.3 50L37.5 56Q40.6 58 44.7 55.8L53 50L60.3 43.4L65 35.8C67.5 32.2 71.4 34 70.7 37.2Q68.3 45.2 60.8 53L69.5 46.5L75.1 41.2C78 38.8 81.1 41.4 79.5 44.6L72.1 54.4L65.5 59.4L74.4 54.2L79.8 49.6C82.9 47.8 85.4 50.6 83 53.5L74.7 62L66 67L77.5 62C81.2 60.8 82.4 64.9 78.9 67L68.6 73L58 79.8Q52 82 48 88L42 98Z';
      return fill(field) + rays(48,36,19,45,54,paper,0.52,0.65) +
        stars([[20,33,3.5],[30,22,2],[60,17,0.8],[73,22,3.3],[81,31,0.85],[15,53,0.75],
          [18,67,3],[25,74,0.85],[67,84,3.6],[78,79,1.6],[74,90,0.9],[58,89,0.7]]) +
        shape(fingers,paper,1.25) +
        stroke('M23.8 44Q26 42 28.1 49L26.3 50.6M27 53L30 51M29 55.5L31.5 53.4M35 58Q42 60.2 45.5 68Q47 72 44 77M36.5 62Q43 65 43 71M34 65Q39 68 39.4 72M35 76Q37.6 78 39.6 77M61 52.5Q57 54.5 53 59M65.7 59L56.5 65M66.5 66.7L60.4 70.3M60.4 48L63 50M63.7 44.4L66 46M68 50.6L70.4 53.4M72 47.5L74 49.4M72.5 57.5L74.5 60.1M71 66.1L72.2 68.2M50.1 60.5Q53.3 65 48 73M54.4 65Q56 67 54.5 70.2M59 72Q55 76 49.6 77.5M40 81L35.8 88M44 80L39.5 90',0.82) +
        stroke('M24 47L26 52M27 54L31 60L35 70L35 74M30.5 57L35 63M32.7 59L36.7 62M34 75L29 84M35.8 77L32 84M39.5 80L35.5 86M48 81L54 77M53 80L60 75M59 76L66 72M62 49L66 43L68 37M64 54L70 49M60 62L64 59M64 64L69 61M69 70L76 66M51 56L56 53',0.52) +
        shape('M16 99L26.5 81.5L50 92L47 99Z',paper,1.25) +
        stroke('M26 84.4L48 94.2M22 89L42 98',1.3) +
        stroke(repeat(9,i => 'M' + (26+2.35*i) + ' ' + round(85.1+1.05*i) + 'l-2 3.2'),0.85) +
        shape(star,paper,1.15) +
        fill('M48 21L48 36.5L44.3 31ZM63 32L48 36.5L52.5 31.5ZM57.6 49.5L48 36.5L54.7 39ZM38.5 49.5L48 36.5V43.5ZM33 32L48 36.5L41.4 39Z') +
        circle(48,36.5,2.2,paper) + circle(48,36.5,1);
    }

    function frame() {
      const rosette = ring(13,13.8,5.3,0.65,paper) + ring(13,13.8,4.1,0.4,paper) +
        group('rotate(45 13 13.8)',spark(13,13.8,3.9)) + spark(13,13.8,3.9) + circle(13,13.8,1);
      const braid = stroke(repeat(12,i => 'M9 ' + round(21+5.4*i) + 'q-2.7 2.7 0 5.4q2.7-2.7 0-5.4Z'),0.55,paper) +
        repeat(12,i => circle(9,round(23.7+5.4*i),0.52,paper));
      const crown = stroke('M20 9H43M20 10.8H40M43 10.8L47 9M24 98H43M24 112H44',0.6,paper) +
        fill('M21 9.9L26 8.3L31 9.9L26 11.5ZM34 9.9L38 8.3L42 9.9L38 11.5Z',paper) +
        circle(26,9.9,0.8) + circle(38,9.9,0.8);
      const medallion = ring(15,102,9.2,0.75,paper) +
        repeat(24,i => {
          const a = i*tau/24;
          return circle(round(15 + 8.15*Math.cos(a)),round(102 + 8.15*Math.sin(a)),0.48,paper);
        }) + circle(15,102,7.15,paper) + ring(15,102,6.35,0.56);
      return stroke('M5.2 5.2H94.8V114.8H5.2Z',1.05) +
        stroke(field,1.1,paper) +
        mirror(rosette + braid + crown + medallion) +
        group('translate(15 102)',stroke(values[n],1.45)) +
        group('translate(85 102)',stroke(values[n],1.45)) +
        stroke(postes,1.23,paper) +
        fill('M43 9.7L50 6.8L57 9.7L50 12.6Z',paper) + circle(50,9.7,1.85) +
        circle(50,9.7,0.72,paper) +
        stroke('M44 98H56M45 112H55',0.55,paper) +
        stars([[50,98,1.65],[50,112,1.6],[20,91,2.4],[80,91,2.4]]);
    }

    return {
      base: shape(edge,paper,0.48,ink) + fill('M6.6 6.6H93.4V113.4H6.6Z') + fill(field,paper),
      scene: [moon, key, bird, house, windowPlate, hand][n](),
      frame: frame()
    };
  }

  // Reuse the engraved paths, but give each impression its own document-wide clip reference.
  window.postageArt = function postageArt(index) {
    const n = Number.isInteger(index) && index >= 0 && index < titles.length ? index : 0;
    if (!plates[n]) plates[n] = engrave(n);
    const plate = plates[n];
    const id = 'engraved-postage-' + (++serial);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 120" role="img" aria-label="' +
      titles[n] + '" stroke="none" stroke-linecap="round" stroke-linejoin="round">' +
      '<defs><clipPath id="' + id + '"><path d="' + field + '"/></clipPath></defs>' +
      '<g opacity=".95">' + plate.base +
      '<g clip-path="url(#' + id + ')">' + plate.scene + '</g>' + plate.frame + '</g></svg>';
  };
})();
