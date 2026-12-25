// The Living Index • four doorways in the long gallery
(() => {
  'use strict';

  const ink = '#061b24', night = '#102c34', deep = '#19454b', jade = '#37756e';
  const patina = '#7eb49b', stone = '#b6a476', bronze = '#88653e', ochre = '#d69445';
  const gold = '#f6c469', ivory = '#ffedbc', flame = '#fffbd9', red = '#c65334';

  const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const path = (d, fill, stroke = 'none', w = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d, stroke = ink, w = 1) => path(d, 'none', stroke, w);
  const circle = (x, y, r, fill, stroke = 'none', w = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const at = (x, y, body) => group(`translate(${x} ${y})`, body);
  const pair = body => body + group('scale(-1 1)', body);
  const star = (x, y, r, color = ivory) => at(x, y, group(`scale(${r / 10})`,
    path('M0-10L1.8-2 8 0 1.8 2 0 10-1.8 2-8 0-1.8-2Z', color)));

  // Each view is drawn in the same doorway, with its spring line at y = 72.
  const arch = r => `M-${r} 135V72a${r} ${r} 0 0 1 ${r * 2} 0V135`;
  const gates = [100, 300, 500, 700];
  let impression = 0;

  // The shelves between bays continue past both cut edges of the plate.
  function bookcase(halo) {
    const cloth = ['#33615e', '#894f38', '#ab8552', '#457e76', '#244649'];
    const spines = cloth.map(() => []);
    let tooling = '';
    const shelves = many(5, row => {
      const y = 62 + 16 * row;
      for (let side = 0; side < 2; side++) {
        const x = side ? 3 : -37;
        const seed = side + row * 2;
        let offset = 0;
        for (let j = 0; offset < 32; j++) {
          const w = Math.min(34 - offset, 4 + (j + seed) % 3);
          const h = 8 + (j * 3 + seed * 2) % 6;
          const lean = j === 1 && seed % 2 ? 3 : 0;
          const left = x + offset;
          spines[(j * 2 + seed) % cloth.length].push(`M${left} ${y}l${lean} -${h}h${w - 1}l-${lean} ${h}Z`);
          if (w >= 4 && !lean) tooling += `M${left + 1} ${y - h + 2}h${w - 3}M${left + 1} ${y - 2}h${w - 3}`;
          offset += w + lean;
        }
      }
      return at(0, y, path('M-40 0H40V3H-40Z', '#614734', ink) + line('M-39 0H39', stone));
    });
    const lancet = (x, y, glass) => at(x, y,
      path('M-5 0V-13a5 5 0 0 1 10 0V0Z', glass, ink, 2) +
      line('M0-17V0M-5-9H5M-5-4H5M-4-14L0-10 4-14', night, 1.2) +
      line('M-7 0V-13a7 7 0 0 1 14 0V0', stone));
    return path('M-42 135V48a42 42 0 0 1 84 0V135Z', ink, deep, 5) +
      line('M-38 47a38 38 0 0 1 76 0M-34 47a34 34 0 0 1 68 0', jade, 1.4) +
      pair(line('M0 10L9 20M24 17L9 20 9 44M33 30L26 28V44', deep, 2)) +
      lancet(-17, 44, '#4d8c84') + lancet(17, 44, '#4d8c84') +
      halo(0, 33, 27) + lancet(0, 38, gold) + star(0, 17, 3.6, gold) +
      line('M-39 46H39M-39 128H39M0 48V127', bronze, 4) +
      line('M-39 45H39M-39 127H39M-1 48V127', stone) +
      cloth.map((color, i) => path(spines[i].join(''), color)).join('') +
      line(tooling, '#c19c62', .85) + shelves +
      line('M-40 131H40M-40 134H40', deep, 2);
  }

  function surround() {
    const pillar = path('M46 69H61V135H46Z', bronze, ink, 2) +
      path('M49 75H58V130H49Z', stone, ink, 1.5) +
      line('M51 78V126M56 78V126', bronze, 1.7) + line('M53 79V125', ivory, 1.2) +
      path('M44 67H63V71H61L58 77H49L46 71H44ZM48 127H59V130H62V135H45V130H48Z', ochre, ink, 1.5) +
      line('M45 68H62M47 131H60', ivory, 1.4) +
      line('M46 71H61M49 74H58M48 130H59', ink, 1.2);
    return path('M-100 0H100V5Q59 8 59 47V135H-59V47Q-59 8-100 5Z', deep) +
      pair(line('M0 4H100M0 12H76M22 21H66M36 31H61M50 41H59M27 4V12M56 4V12M42 12V21M55 21V31', night, 1.6) +
        line('M96 4Q61 6 59 43Q46 10 9 5M72 4Q60 8 55 25', jade, 1.6) +
        path('M58 10Q57 16 53 18Q51 11 58 10Z', stone)) +
      path(arch(61) + 'Z', ink, jade, 1.5) +
      line('M-58 72a58 58 0 0 1 116 0', bronze, 2) +
      line('M-52 72a52 52 0 0 1 104 0', stone, 9.5) +
      line('M-55 72a55 55 0 0 1 110 0', ivory, 1.3) +
      line('M-49 72a49 49 0 0 1 98 0', bronze, 2.2) +
      many(16, i => group(`rotate(${(i - 7.5) * 11.25} 0 72)`,
        line('M0 14V25', ink, 1.5) + line('M3 17L1 21M5 19L3 22', bronze, .9))) +
      line(arch(45), jade, 2.5) + pair(pillar) +
      path('M-9 10L0 6 9 10 5 25 0 28-5 25Z', night, ochre, 1.6);
  }

  function floor() {
    return path('M0 135H800V164H0Z', '#0b222a') +
      line('M0 135H800M0 142H800M0 152H800M0 162H800', '#38605a', 1.3) +
      gates.map(x => at(x, 0, pair(
        line('M19 136L33 164M50 136L75 164M78 136L100 154', deep, 1.5) +
        path('M82 157L92 154 100 157 91 160Z', jade) +
        line('M2 149H35M47 149H61M11 157H23M30 159H58M80 139H98', jade, .9)))).join('');
  }

  function steps() {
    return many(3, i => {
      const r = 43 + 5 * i;
      return at(0, 135 + 4 * i,
        path(`M-${r} 0H${r}l4 2v3H-${r + 4}V2Z`, '#526a5c', ink, 1.2) +
        line(`M-${r + 2} 1H${r + 2}`, stone, 1.5) +
        pair(line(`M${18 + 2 * i} 1v3M${r - 5} 2h7`, ink)));
    });
  }

  function ladder() {
    const rails = 'M-14 145L5 69M0 145L19 69';
    const rungs = many(9, i => `M${-12 + i * 2} ${137 - i * 8}h14`);
    return line(rails + rungs, ink, 5.2) + line(rungs, ochre, 2.3) +
      line(rails, stone, 2.8) + line('M-15 145h3M-1 145h3', gold, 2.5) +
      circle(5, 68, 2, ochre, ink) + circle(19, 68, 2, ochre, ink);
  }

  function pendant(halo) {
    return at(400, 68,
      line('M0-23V-10', ink, 3) + line('M0-23V-10', stone) +
      halo(0, 0, 31) + circle(0, -11, 2.5, 'none', ink, 1.5) +
      path('M-8-6L0-10 8-6 6 6 0 10-6 6Z', ochre, ink, 1.8) +
      path('M-6-5H6L4 5H-4Z', flame) +
      line('M-8-6H8M-6 6H6M-3-5L-2 5M3-5L2 5', bronze, 1.2) +
      circle(0, 11, 1.8, gold, ink) + star(-12, 4, 3) + star(11, -7, 2.6));
  }

  function doors() {
    const hinge = path('M43-4H35L32-2H23L18 0 23 2H32L35 4H43Z', ink, bronze, 1.2) +
      circle(36, 0, 1.6, stone) + circle(25, 0, 1.1, ochre);
    return path('M-43 29H43V136H-43Z', '#12383d') +
      pair(line('M7 31V135M15 31V135M23 31V135M31 31V135M39 31V135', ink, 1.7) +
        line('M9 34V134M25 35V134M33 35V134', '#2e5451', .9) +
        path('M6 69H36V128H6Z', night, ink, 3) +
        line('M9 90V124H33V79M29 81V113H18', '#416361', 1.2) +
        path('M24 84L29 98 24 111 19 98Z', deep, bronze, 1.2) +
        star(24, 98, 4, stone) + at(0, 74, hinge) + at(0, 119, hinge)) +
      path('M-34 70a34 34 0 0 1 68 0Z', night, ink, 3) +
      line('M-31 69a31 31 0 0 1 62 0', bronze, 1.6) +
      many(11, i => group(`rotate(${(i - 5) * 15} 0 69)`,
        path('M0 39L2 46 0 59-2 46Z', i % 2 ? jade : bronze) +
        line('M0 43V58', i % 2 ? patina : ochre, 1.1))) +
      path('M-11 69a11 11 0 0 1 22 0Z', deep, stone, 1.3) +
      line('M-42 68H42M0 31V135', ink, 3) + line('M2 32V133M-42 66H42', bronze) +
      path('M-7 93H7L5 112 0 117-5 112Z', ochre, ink, 2) +
      circle(0, 106, 2.7, ink) + path('M0 105L2 112H-2Z', ink) +
      circle(0, 85, 16, bronze, ink, 2) + circle(0, 85, 13, night, gold, 1.7);
  }

  const seals = [
    path('M-10 3C-3 3-4-7 3-7Q10-6 7 0Q5-5 2-1Q0 3 8 3Q-2 9-10 3Z', patina) +
      line('M-8 6Q-4 4 0 6T8 6M-8 0Q-4-8 1-8', ivory, 1.8),
    path('M-10 3C-12-2-7-4-5-3C-5-10 5-10 5-3C11-5 12 4 7 4H-7Z', ivory) +
      line('M-6 7H3M-3 1H8', ochre, 1.4),
    path('M-3-3Q0-8 3-3C3 0 7 0 7 4C7 11-7 11-7 4Q-7 1-3-3Z', gold) +
      path('M0-5Q-7-4-7-9Q-1-9 0-5Z', patina) + line('M0-4Q0-6 4-9M-4 2V4', ivory, 1.5),
    group('rotate(45)', star(0, 0, 9, ochre)) + star(0, 0, 11) + circle(0, 0, 2, gold)
  ];

  function reader(halo) {
    // The hem, the book and the lantern cross the sill into the foreground.
    return at(-40, 151,
      path('M-25 1Q-22-3 0-3T32 1Q12 6-25 1Z', ink) +
      path('M-5-12L0-10-4-1-11 0ZM2-12H7L9-3 14-1V1H4Z', ink, bronze) +
      path('M1-31C-13-30-9-12-20-6Q-13-5-9-7Q-12-3-15-2Q-2-1 6-7L5-24Z', red, ink, 2) +
      path('M-5-23Q-6-10-14-6L-7-8-9-5Q-2-6 0-12Z', '#832f29') +
      line('M-7-23Q-9-13-16-7M-2-21Q-2-9-6-6', ochre, 1.5) +
      path('M-8-31Q-10-41-1-42Q6-43 7-35L9-32 6-31Q6-26 0-27Z', gold, ink, 1.8) +
      path('M-10-30Q-8-42-2-43Q5-44 7-38Q-3-39 1-30Z', red, ink, 1.6) +
      line('M-6-37Q-2-43 4-40M-8-29L3-27', gold, 1.6) + circle(5, -34, 1, ink) +
      path('M-4-25L3-26 8-20 13-21 12-16 5-15-1-18Z', jade, ink, 1.6) +
      path('M2-27Q8-27 12-23Q15-27 22-27L19-19 12-16 5-20Z', ivory, ink, 1.6) +
      line('M12-23V-17M6-24L10-22M15-22L19-24', bronze, 1.1) +
      circle(9, -18, 2.2, gold, ink) +
      halo(25, -10, 32) + circle(25, -18, 3.2, 'none', ink, 1.6) +
      path('M19-14L25-18 31-14 29-4H21Z', gold, ink, 1.8) +
      path('M21-13H29L27-5H23Z', flame) + line('M19-14H31M20-3H30', ink, 2) +
      star(35, -20, 3.7, flame));
  }

  function tide() {
    return path('M-44 27H44V137H-44Z', '#175864') +
      circle(10, 59, 21, 'none', patina) + circle(10, 59, 18, gold) + circle(10, 59, 15, ivory) +
      line('M-39 62H-9M-21 58H-5M21 65H41M16 68H31M-17 72H5M-2 75H35M31 79H43', patina, 1.6) +
      star(-13, 47, 4) + star(-25, 55, 2.4) +
      line('M-3 54Q2 53 4 57Q5 52 11 51M10 60Q13 59 15 62Q16 59 20 58', ink, 1.8) +
      path('M-45 85Q-34 82-21 85T6 85T31 85L45 82V137H-45Z', jade, ink, 1.5) +
      line('M-3 85H28M3 88H22M7 92H15M33 87H44', gold, 1.6) +
      path('M-44 97C-33 86-27 68-11 71Q2 72 0 89Q-5 80-12 87C-23 108 14 114 44 91V138H-44Z', deep, ink, 1.7) +
      path('M-45 93C-31 86-32 73-16 70Q-5 68 0 77L-4 76Q3 81 0 90L-6 85-6 90Q-9 85-15 93L-12 85-18 87-13 81Q-20 78-25 86L-25 81-33 93-33 88-44 100Z', ivory) +
      line('M-43 106Q-33 101-26 90M-40 116Q-30 111-22 94Q-19 106-11 108M-30 115Q-24 110-23 104Q-11 117 6 113', patina, 2) +
      circle(-24, 68, 1.6, ivory) + circle(-31, 74, 1.3, ivory) + circle(-5, 93, 1.8, ivory) +
      line('M14 101V74', ink, 1.8) + path('M14 75L3 77 14 80Z', red, ink) +
      path('M12 80L-1 97 12 95ZM16 78Q20 88 30 96L16 94Z', ivory, ink, 1.3) +
      path('M-5 97L14 100 34 96 25 105H4Z', ivory, ink, 1.8) +
      path('M-3 98L14 101 4 104ZM14 101L31 98 25 104Z', ochre) +
      line('M5 104L14 100 24 104', bronze, 1.3) +
      path('M-44 121Q-28 109-8 118Q12 123 26 107Q33 100 44 103V137H-44Z', '#236a6c', ink, 1.6) +
      line('M-40 121Q-30 114-18 118T2 121Q15 120 25 110T43 104M-34 128Q-23 124-16 127T7 129M14 126Q25 124 35 115', patina, 1.7) +
      line('M-7 104Q1 102 8 105T24 104M15 111L22 108M27 109Q34 102 44 104M-12 120H-5', ivory, 2);
  }

  function sky() {
    const cloud = path('M-21 6Q-18 0-13 1Q-11-6-4-4C-2-14 11-13 12-4Q20-5 22 2L33 6Z', ivory, jade, 1.2) +
      line('M-11 3H13M4 0H19', '#b8c5a1', 1.3);
    return path('M-45 25H45V137H-45Z', '#60aaa6') +
      circle(-10, 72, 30, '#a3cdb3') + circle(-10, 72, 25, ivory) +
      at(36, 61, cloud) + at(-39, 78, cloud) +
      line('M-36 88H-21M-42 91H-14M22 71H36M31 68H42M2 42H14', ivory, 1.5) +
      line('M-30 60Q-25 59-23 63Q-21 58-16 58M-19 53Q-16 52-14 55Q-12 51-9 51', ink, 1.8) +
      path('M-45 113Q-34 104-24 109Q-21 100-9 104Q3 93 13 102Q24 92 32 97L46 90V137H-45Z', '#afcfb3') +
      path('M-27 88L-19 100-15 98-7 110-4 106 3 119 11 99 14 105 27 88Z', deep, ink, 1.7) +
      path('M-22 89L-15 97-15 92-8 106-9 92-3 99-2 93 3 111 4 92Z', patina) +
      line('M-17 90V113M-14 95V120M17 92V112M20 93V104', ivory, 1.7) +
      path('M-15 87V64H0V53H12V70H19V88Z', gold, ink, 2) +
      path('M6 57H12V84H6ZM-8 66H-3V85H-8Z', ochre) +
      path('M-19 66L-9 53-2 65ZM-5 58Q2 52 5 41Q9 52 16 58ZM9 72L15 63 22 72Z', deep, ink, 1.5) +
      line('M5 43V34', ink, 1.7) + path('M5 39Q8 31 19 36L15 38 11 37 12 39Q9 41 5 39Z', red, ink) +
      line('M2 62V67M8 62V67M-11 71V76M-6 71V76M15 76V81', ink, 2.7) +
      path('M-2 88V78a4 4 0 0 1 8 0V88Z', ink) +
      path('M-29 89Q-24 80-20 84Q-15 78-10 85L9 85Q16 80 20 83Q25 80 29 89Z', jade, ink, 1.6) +
      line('M-24 88H26M-1 57H12M-16 65H-5', gold, 1.6) +
      at(-32, 121, cloud) + at(26, 119, cloud) +
      path('M-45 127Q-31 116-21 127Q-10 120-6 126Q6 117 18 127Q26 120 45 124V137H-45Z', ivory) +
      line('M-29 130H-14M-4 128H10M18 132H35', patina, 1.5);
  }

  function orchard() {
    const grove = [[-38, 101, 10], [-23, 106, 7], [15, 105, 6], [30, 104, 8], [41, 96, 11]];
    const pears = [[-28, 74], [-20, 57], [-11, 69], [-4, 48], [5, 59], [19, 54], [18, 74], [31, 68], [4, 80]];
    return path('M-45 26H45V137H-45Z', '#efa556') +
      circle(0, 76, 39, '#ffdb82') + circle(0, 76, 34, ivory) +
      path('M-45 94Q-17 84 2 103Q21 94 45 87V138H-45Z', patina) +
      grove.map(([x, y, r]) => circle(x, y - 10, r, jade, deep, 1.3) +
        at(x, y, line('M0 4V-12M-4-10L0-6 4-10', deep, 1.8))).join('') +
      path('M-46 105Q-28 97-4 108Q29 107 45 100V137H-46Z', jade) +
      path('M1 108C39 112 31 118 16 122Q4 128 30 136H-6Q-10 125 11 120T1 108Z', gold) +
      path('M-41 136V117Q-28 107-16 111Q6 110 16 116Q3 118-2 122Q-13 126-13 136ZM46 110Q36 116 25 122Q16 127 45 132Z', deep) +
      path('M-33 82Q-45 73-36 63Q-37 52-27 53Q-24 41-14 43Q-4 31 8 41Q21 37 25 49Q35 48 36 59Q46 66 36 77Q35 86 23 84Q14 91 5 84Q-7 91-17 84Q-29 91-33 82Z', deep, ink, 1.7) +
      path('M-37 66Q-34 56-23 56Q-22 44-12 47Q-3 35 6 45Q14 40 22 51Q32 51 35 63L24 59Q19 67 11 63Q6 70 0 64Q-7 60-16 65Q-21 62-26 69Z', jade) +
      path('M-21 116Q-8 108-9 96Q-10 88-26 82L-32 71-22 79-14 81-18 65-10 79-4 84-7 63 0 73 9 54 4 78 22 63 15 79 30 74 25 82Q4 85 1 98Q0 109 13 114L-2 112-8 117-6 111Z', '#87422a', ink, 1.8) +
      line('M-16 113Q-1 104-9 88L-18 82M-4 108Q-1 98-5 89M-2 88L2 78M3 88L14 81', ochre, 1.8) +
      pears.map(([x, y]) => at(x, y,
        path('M0-4Q-6-3-7-8Q-1-8 0-4ZM0-4Q1-9 6-7Q6-4 0-4Z', patina, ink) +
        path('M-2-3Q0-7 2-3C2-1 5 0 5 2C5 8-5 8-5 2Q-5 0-2-3Z', gold, ink, 1.3) +
        circle(-1.5, 1, 1.5, flame))).join('') +
      line('M-37 125L-35 119-33 125M-26 123L-28 117M-21 130L-18 123M35 128L38 120M29 122L34 118', patina, 1.7) +
      star(-22, 98, 4) + star(12, 97, 3.5) + star(26, 90, 2.7) + star(-31, 114, 3.3, gold);
  }

  function stars() {
    const lights = [[-30, 62], [-17, 44], [1, 38], [15, 49], [27, 48], [33, 72],
      [-35, 83], [-17, 95], [-30, 109], [-9, 109], [33, 113], [24, 126], [7, 121]];
    const planet = group('rotate(-23 -10 67)',
      circle(-10, 67, 14, gold, ink, 1.5) +
      path('M-23 65Q-4 77 3 62Q3 82-13 81Q-22 78-23 65Z', ochre) +
      line('M-20 59Q-11 65 0 60M-21 62Q-13 67-8 65', ivory, 1.5) +
      path('M-23 63C-53 65-28 79 9 71Q26 65 3 63L4 66Q20 68-10 70Q-38 69-24 66Z', ivory, ink, 1.3));
    return path('M-45 26H45V137H-45Z', '#0a2137') +
      path('M-45 77Q-17 104 45 42V82Q17 74-8 101T-45 118Z', '#16495b') +
      line('M-44 97Q-20 103 11 76T45 59M-44 104Q-22 109 9 82T43 65M-3 104Q22 77 43 84', '#347473', 1.3) +
      line('M-30 62L-17 44 1 38 15 49 27 48 33 72M-35 83L-17 95-30 109H-9M33 113L24 126 7 121', '#639997', 1.1) +
      line(many(43, i => `M${(i * 37) % 79 - 39} ${36 + (i * 23) % 97}h.3`), patina, 1.5) +
      lights.map(([x, y], i) => i % 3 ? circle(x, y, 1.7, gold) : star(x, y, 4.5)).join('') +
      planet +
      path('M-20 54L-15 47Q-13 44-10 45Q-7 39-4 45L0 47-5 48Q-6 54-13 51Z', ink, patina, 1.1) +
      circle(-7, 45, 1, gold) + line('M-11 51V54M-8 51V54', ochre, 1.2) +
      many(8, i => at(12 - i * 4, 99 + i * 5,
        path(`M-${4 + i} 0h${8 + i * 2}v5H-${4 + i}Z`, jade, ink) +
        line(`M-${4 + i} 0h${8 + i * 2}`, ivory, 1.7))) +
      at(14, 86, circle(0, 0, 13, 'none', ochre) +
        group('rotate(45)', star(0, 0, 17, gold)) + star(0, 0, 22, gold) + star(0, 0, 13, flame)) +
      star(16, 59, 5) + star(-7, 87, 4) + star(-32, 127, 6, gold);
  }

  const scenes = [tide, sky, orchard, stars];

  window.StackGallery = (opened, active) => {
    const id = `living-index-${++impression}-`;
    const ref = name => `url(#${id}${name})`;
    const use = name => `<use href="#${id}${name}"/>`;
    const halo = (x, y, r) => circle(x, y, r, ref('light'));

    function doorway(i) {
      const open = opened.includes(i);
      const here = active === i;
      const view = open ? scenes[i]() : use('doors') + at(0, 85, seals[i]);
      return at(gates[i], 0,
        use('surround') +
        `<g clip-path="${ref('opening')}">${view}</g>` +
        line(arch(42), open ? ivory : bronze, 1.6) +
        (here ? line(arch(60), gold, 2.8) + halo(0, 18, 30) : '') +
        star(0, 18, 7, here ? flame : stone) +
        (open ? path('M-42 135H42L77 164H-77Z', ref('spill')) : '') +
        use('steps') +
        (here ? reader(halo) : ''));
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 164" aria-hidden="true" focusable="false"
      pointer-events="none" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <defs>
        <clipPath id="${id}opening"><path fill="white" d="${arch(42)}Z"/></clipPath>
        <radialGradient id="${id}light">
          <stop stop-color="#ffe691" stop-opacity=".85"/><stop offset=".37" stop-color="#ffb342" stop-opacity=".42"/>
          <stop offset="1" stop-color="#f6a836" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="${id}spill" x2="0" y2="1">
          <stop stop-color="${gold}" stop-opacity=".48"/><stop offset="1" stop-color="${gold}" stop-opacity="0"/>
        </linearGradient>
        <g id="${id}case">${bookcase(halo)}</g>
        <g id="${id}surround">${surround()}</g>
        <g id="${id}doors">${doors()}</g>
        <g id="${id}steps">${steps()}</g>
      </defs>
      ${path('M0 0H800V164H0Z', night)}
      ${many(5, i => group(`translate(${i * 200} 0) scale(${i % 2 ? -1 : 1} 1)`, use('case')))}
      ${pendant(halo)}
      ${floor()}
      ${many(4, doorway)}
      ${at(185, 0, ladder())}
      ${group('translate(615 0) scale(-1 1)', ladder())}
    </svg>`;
  };
})();
