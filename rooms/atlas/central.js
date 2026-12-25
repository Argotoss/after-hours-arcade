// The central islands. Each vignette shares the map's ink and baseline.
(() => {
  const cream = '#fff0c8', coral = '#ed7351', gold = '#ffbf4a',
    teal = '#42ac9b', ink = '#192f40', violet = '#797bc8';
  const path = (d, fill = cream) => `<path fill="${fill}" d="${d}"/>`;
  const line = d => path(d, 'none');
  const disc = (x, y, r, fill = cream) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const box = (x, y, w, h, fill = cream, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const glint = (x, y, size = 1) => group(`translate(${x} ${y}) scale(${size})`,
    path('M0-7 Q1-1 5 0 Q1 1 0 7 Q-1 1-5 0 Q-1-1 0-7Z', gold));

  const floodlight = (x, y, angle) => group(`translate(${x} ${y}) rotate(${angle})`,
    line('M-3 29V4 M3 29V4 M-3 6L3 12-3 18 3 24') +
    box(-10, -6, 20, 12, ink, 2) +
    repeat(3, i => disc(i * 6 - 6, 0, 3.2, gold)));
  const bloom = (x, y, color) => group(`translate(${x} ${y})`,
    path('M0-7C5-15 12-7 7-2C17 1 11 11 4 7C3 16-8 13-6 6C-16 7-14-4-7-4C-9-11-3-13 0-7Z', color) +
    disc(0, 0, 4, gold) + line('M-1 0h2'));
  const wheel = (x, y, r) => disc(x, y, r, ink) + disc(x, y, r - 2, coral) + disc(x, y, 2, gold);

  window.atlasCentral = {
    // The Away End
    '15': `<g>
      ${floodlight(-28, -45, -12)}${floodlight(28, -45, 12)}
      ${line('M-5-31V-65')}${path('M-5-65Q3-69 11-63L19-63 13-58 17-52Q9-51 4-55L-5-55Z', coral)}
      ${path('M-40-26Q-1-50 40-26L33-8Q3 6-33-8Z', coral)}
      ${path('M-40-26Q0-49 40-26Q0 1-40-26Z')}
      ${path('M-30-26Q0-42 30-26Q0-8-30-26Z', teal)}
      ${line('M0-34V-18 M-19-23V-31H-10V-27 M10-27V-31H19V-23')}
      ${path('M-38-21Q0 3 38-21L36-15Q0 9-36-15Z', gold)}
      ${line('M-29-20L-26-6 M-19-16L-17-4 M29-20L26-6 M19-16L17-4')}
      ${disc(0, -11, 13)}${path('M0-17L6-13 4-7H-4L-6-13Z', ink)}
      ${line('M0-17V-23 M-6-13L-12-15 M6-13L12-15 M-4-7L-8-2 M4-7L8-2')}
    </g>`,

    // Sound Garden
    '16': `<g>
      ${line('M-13-5Q-39-22-29-36 M10-5Q29-12 30-30 M-3-6Q13-30-2-45')}
      ${path('M-22-13Q-40-11-42-25Q-26-26-22-13 M15-10Q28-26 41-15Q34-4 15-10 M-8-18Q-22-19-22-30Q-10-30-8-18Z', teal)}
      ${bloom(-30, -37, coral)}${bloom(30, -30, violet)}
      ${path('M-3-17C16-24 0-36-11-37L11-61C9-49 29-20 1-13Z', gold)}
      ${path('M-13-35Q-20-35-16-46Q-21-56-9-57Q-5-68 3-62Q17-67 13-56Q7-41-13-35Z', coral)}
      ${path('M-12-40Q-11-53 8-58Q4-46-12-40Z', gold)}
      ${line('M-7-44L1-51 M25-44V-58L38-62V-49 M25-54L38-58')}
      ${disc(21.5, -44, 3.5, ink)}${disc(34.5, -49, 3.5, ink)}
      ${path('M-17-12H17L13 0H-13Z', coral)}${box(-20, -17, 40, 6, gold, 2)}
      ${line('M-9-8L-7-3 M0-8V-3 M9-8L7-3')}
    </g>`,

    // Black Box
    '17': `<g>
      <path d="M-15-17C-49-14-48-45-32-37S-37-15-39-33Q-40-44-31-50" fill="none" stroke-dasharray="3 5"/>
      ${group('translate(2 -46) rotate(-17)',
        path('M-8-2L-21-21H-11L11-4Z', teal) +
        path('M-35-2L-40-14H-33L-23-6H23Q34-6 39 1Q37 7 20 7H-18L-35 2Z') +
        path('M-33-6L-36-12H-33L-25-6Z', coral) +
        path('M-10 2L-22 17H-11L12 2Z', teal) +
        path('M24-6L31-5 36-1H25Z', ink) +
        line('M-16-2V0 M-9-2V0 M-2-2V0 M5-2V0 M12-2V0'))}
      ${path('M-22-16L-12-23H23L14-16Z', gold)}
      ${path('M14-16L23-23V-7L14 0Z', coral)}
      ${box(-22, -16, 36, 16, coral, 2)}
      ${path('M-18-16H-13V0H-18Z M5-16H10V0H5Z')}
      ${line('M-10-8H-7L-5-13-2-4 0-8H2 M18-14V-10 M28-18Q34-14 28-10 M33-22Q44-14 33-6')}
    </g>`,

    // The Cut
    '18': `<g>
      ${line('M-25-10L-30 0H-23L-18-8 M18-8L23 0H30L25-10')}
      ${box(-36, -44, 72, 39, coral, 6)}
      ${box(-31, -39, 49, 29, ink, 7)}
      ${path('M-25-32Q-16-37-7-32V-15Q-22-12-25-32Z', gold)}
      ${path('M-7-32Q2-27 12-33Q10-17-7-15Z', teal)}
      ${line('M-21-28L-17-27 M-13-27H-11 M-18-23Q-15-18-11-22 M-3-26L0-27 M5-27L7-28 M-3-20Q0-25 4-22')}
      ${disc(27, -32, 5)}${line('M27-32L30-35 M23-21H31 M23-17H31 M23-13H31')}
      ${group('translate(-31 -44) rotate(-13)',
        box(0, -10, 61, 10, ink, 2) +
        repeat(4, i => group(`translate(${i * 14 + 2} 0)`, path('M0 0L6-10H13L7 0Z'))))}
      ${disc(-30, -45, 4, gold)}${line('M34-52L42-57 M36-46H44 M28-57L30-65')}
    </g>`,

    // Impossible Property
    '19': `<g>
      ${path('M-32-37L-14-55 13-65 33-46 33-20 13-11-32-23Z', violet)}
      ${path('M-14-55L13-65 33-46 8-36Z', coral)}
      ${line('M-4-55L12-61 M4-51L17-56 M10-47L21-51')}
      ${path('M8-36L33-46V-20L8-10Z', teal)}
      ${path('M-29-38L-14-55 5-37V-7L-29 0Z')}
      ${path('M-38-31L-15-60 13-38 7-32-14-49-32-26Z', coral)}
      ${disc(-13, -36, 5, gold)}${line('M-13-41V-31 M-18-36H-8')}
      ${path('M-24-1V-19Q-19-28-13-21V-4Z', ink)}
      <circle cx="-16" cy="-13" r="1.5" fill="${gold}" stroke="none"/>
      ${path('M-13-4V-10H-7V-16H-1V-22H5V-28L24-35V-28L18-26V-20L12-18V-12L6-10V-4L-13 2Z', gold)}
      ${line('M-13-4L6-10 M-7-10L12-17 M-1-16L18-23 M5-22L24-29')}
      ${path('M33-46L40-30 30-10 17-20 22-23 29-19 35-31 29-44Z', coral)}
      ${path('M29-36L20-32V-44L29-47Z')}${line('M20-38L29-41 M24-45V-34')}
      ${path('M-13-4L6-10 20-6 2 2-13 2Z')}
    </g>`,

    // Secondhand
    '20': `<g>
      ${group('translate(-5 -26) rotate(-16)',
        disc(0, -33, 7, gold) + disc(0, -33, 3) + box(-6, -29, 12, 6, coral, 1) +
        disc(0, 0, 26, gold) + disc(0, 0, 21) +
        repeat(12, i => group(`rotate(${i * 30})`, line(i % 3 ? 'M0-18V-17' : 'M0-18V-14'))) +
        path('M-12-8L0-2 12-12 3 1 0 3Z', ink) + line('M-3-3L8 13') + disc(0, 0, 3, coral))}
      ${path('M9-8L26-33C21-43 30-50 37-48L31-40 36-36 43-43Q48-31 33-28L18-3Q11 4 7-2Z', teal)}
      ${disc(13, -5, 2)}${line('M18-13L27-26')}
      ${glint(-36, -50)}${glint(18, -56, .8)}
    </g>`,

    // Salt & Silk
    '21': `<g>
      ${line('M-8-12V-67 M19-13V-54 M-40-21L-8-60 39-22')}
      ${path('M-8-67Q-18-62-29-66L-23-61-27-56Q-15-54-8-60Z', coral)}
      ${path('M-8-58Q-27-49-33-27Q-20-32-8-25Z')}
      ${path('M-8-50Q-21-46-27-39Q-18-42-8-40Z', teal)}
      ${path('M-5-60Q17-48 12-24Q6-29-5-25Z', coral)}
      ${path('M-5-51Q5-49 10-44L12-36Q6-40-5-39Z')}
      ${path('M19-50Q22-35 16-23L36-28Z', gold)}
      ${path('M19-54H36L30-48H19Z', teal)}
      ${box(-25, -24, 12, 12, gold)}${line('M-25-24L-13-12 M-25-12L-13-24')}
      ${box(-12, -21, 17, 9, violet, 4)}${box(6, -22, 12, 11, teal)}
      ${path('M-41-22Q-7-10 42-24L27-5Q3 3-27-3Z', teal)}
      ${path('M-41-22Q-5-13 42-24L37-17Q-1-8-37-16Z', gold)}
      ${repeat(5, i => disc(-22 + 11 * i, [-9, -8, -8, -8, -10][i], 2.4))}
      ${path('M28-19L40-30 43-27 35-17Z', coral)}
    </g>`,

    // Paper Empire
    '22': `<g>
      ${group('translate(-4 -32) rotate(-10)',
        path('M-32-25H18V-16H29V25Q29 29 24 29H-27Q-32 29-32 24Z', gold) +
        path('M-32-25H19V22Q19 29 25 29H-26Q-32 29-32 22Z') +
        line('M24-11V21 M-27-20H14 M-27-10H14 M-27 12H-10 M-27 17H-14 M-27 22H-9') +
        path('M-27-17H-12L-15-13H-27Z M-7-17H14V-13H-7Z', ink) +
        box(-27, -6, 22, 14, teal) + disc(-11, -1, 2.5, gold) +
        path('M-27 8L-19-2-14 4-10 2-5 8Z') + line('M0-5H13 M0 0H11 M0 5H13'))}
      ${path('M11-43L6-54 25-51 43-63 35-44 24-37 18-40 9-35Z', coral)}
      ${path('M6-54L24-46 43-63 25-53Z')}
      ${line('M24-46V-38 M14-32L18-36 M24-30L27-34')}
      ${box(4, -26, 15, 8, gold, 2)}${box(-8, -22, 44, 23, teal, 4)}
      ${box(25, -18, 7, 5)}${disc(10, -11, 10)}${disc(10, -11, 6, ink)}
      <circle cx="8" cy="-13" r="2" fill="${cream}" stroke="none"/>
      ${glint(37, -31, .75)}
    </g>`,

    // The Auction
    '23': `<g>
      ${group('translate(-19 -31) rotate(-12)',
        box(-16, -18, 39, 33, gold, 2) + box(-12, -14, 31, 25, coral) +
        path('M-12-14H-7L19 6V11H14L-12-9Z M-12 11V6L14-14H19V-9L-7 11Z', gold))}
      ${group('translate(17 -47) rotate(29)',
        box(-3, -2, 6, 40, gold, 3) + box(-13, -9, 26, 18, coral, 3) +
        box(-16, -12, 6, 24, gold, 2) + box(10, -12, 6, 24, gold, 2) +
        line('M-6-4H5') + box(-5, 23, 10, 17, coral, 3))}
      ${line('M35-44L42-47 M36-38L44-36 M32-33L37-27')}
      ${box(-17, -34, 19, 13, ink, 5)}${box(-13, -30, 11, 9, cream, 2)}
      ${box(-32, -26, 66, 26, teal, 5)}${line('M-32-16H34')}
      ${box(-25, -26, 7, 26, gold, 1)}${box(20, -26, 7, 26, gold, 1)}
      ${box(-6, -20, 12, 10, gold, 2)}${line('M0-16V-14')}
      ${group('translate(10 -27) rotate(-24)',
        path('M0-2L7 3V19H-7V3Z') + disc(0, 3, 1, ink) + path('M0 7L4 11 0 15-4 11Z', coral))}
    </g>`,

    // Brass Tides
    '24': `<g>
      ${disc(-36, -44, 4)}${disc(-26, -54, 2.5)}${disc(-39, -61, 2)}
      ${path('M-8-34V-53H-19V-60H-5Q0-60 0-55V-34Z', gold)}
      ${box(-22, -62, 6, 11, coral, 2)}
      ${path('M-19-29L-16-41Q-5-45 5-41L9-30Z', teal)}
      ${line('M-11-37H0 M15-34V-48')}${disc(15, -49, 3.5, coral)}
      ${path('M19-24L31-38 36-36 32-21 36-8 31-6 18-17Z', coral)}
      ${path('M39-21Q30-36 40-35Q46-35 40-21Q49-7 39-8Q33-10 39-21Z', teal)}
      ${box(28, -24, 14, 6, gold, 3)}
      ${path('M-25-10L-30-2H-19L-12-9 M9-9L14-2H23L19-12Z', teal)}
      ${path('M-20-35C-46-34-46-5-20-5H6Q20-5 33-21Q20-35 6-35Z', gold)}
      ${path('M-35-11Q-29-5-20-5H6Q16-5 25-13Q5-9-35-11Z', coral)}
      ${repeat(3, i => group(`translate(${-23 + 17 * i} -22)`,
        disc(0, 0, 7) + disc(0, 0, 4.5, teal) +
        '<path d="M-2-1L0-3" stroke="#fff0c8" stroke-width="1.5"/>'))}
      ${line('M-40-27L-44-31 M-41-21H-45 M-40-15L-44-12')}
      ${glint(30, -53, .9)}
    </g>`,

    // Signal Yard
    '25': `<g>
      ${box(30, -39, 5, 38, gold)}
      ${box(23, -55, 19, 32, ink, 9)}
      ${disc(32.5, -46, 6, coral)}${disc(32.5, -32, 6, teal)}
      ${line('M26-1H39 M28-18H37 M28-13H37')}
      ${path('M-27-46C-40-54-29-64-21-60C-17-69-5-69-2-62C4-67 13-65 13-58C26-55 16-45 7-50Q0-43-9-49Q-20-50-22-44Z')}
      ${path('M-31-23L-33-36-37-41H-16L-20-36-22-23Z', coral)}
      ${box(-35, -41, 17, 5, gold, 1)}
      ${box(-16, -35, 10, 14, gold, 5)}
      ${box(-36, -29, 43, 19, teal, 8)}
      ${line('M-26-29V-12 M-21-29V-12 M-12-29V-12')}
      ${path('M-4-39H18V-14H-4Z', coral)}
      ${path('M-9-38Q-9-43-4-43H18Q22-43 22-38Z', gold)}
      ${box(1, -34, 12, 12, ink, 2)}${path('M4-31H10L4-25Z')}
      ${disc(-36, -22, 5, gold)}
      ${path('M-36-16H21V-10H-32L-44-3Z', coral)}
      ${wheel(-26, -7, 7)}${wheel(-10, -9, 9)}${wheel(10, -10, 10)}
      ${path('M-12-11L10-13 12-9-10-7Z')}
    </g>`,

    // Moonlight Hotel
    '26': `<g>
      ${path('M-23-66C-45-67-47-40-29-38Q-17-36-13-48C-26-43-33-57-23-66Z', gold)}
      ${glint(31, -54)}${glint(-10, -62, .65)}${glint(42, -41, .5)}
      ${path('M-35 0V-30H-25V-42H-15V-50H15V-42H25V-30H35V0Z', violet)}
      ${path('M-14 0V-48H-9V-54H-4L0-65 4-54H9V-48H14V0Z')}
      ${path('M-12-44L0-51 12-44V-38L0-45-12-38Z', gold)}
      ${repeat(2, i => group(`scale(${i ? -1 : 1} 1)`,
        line('M15-38H25 M26-26H35') +
        repeat(3, j => box(18, -33 + j * 10, 5, 6, j === i ? ink : gold, 1)) +
        repeat(2, j => box(28, -22 + j * 10, 4, 6, gold, 1))))}
      ${repeat(3, i => box(-8 + 6 * i, i === 1 ? -39 : -35, 4, i === 1 ? 17 : 13, teal, 2))}
      ${path('M-9 0V-14H9V0Z', ink)}
      ${path('M-13-18H13L19-11H-19Z', coral)}
      ${path('M-4-18H4L9-11H-9Z', gold)}
      <path d="M0-10V-2" stroke="${gold}"/>
      ${box(-15, -3, 30, 4, cream, 1)}
    </g>`,

    // Tiny Foundry
    '27': `<g>
      ${path('M-28-55C-36-58-32-66-25-64Q-19-70-11-64Q1-69 7-60Q18-61 16-54Q10-48 2-53Q-4-49-12-55Q-22-58-26-52Z')}
      ${path('M-35-15L-32-48H-21L-18-15Z', coral)}
      ${box(-34, -50, 15, 6, gold, 1)}
      ${path('M-33-38H-20L-19-31H-34Z')}
      ${path('M-38 0V-24L-16-37V-25L5-37V-25L26-37V0Z', teal)}
      ${path('M-38-24L-16-37V-31L-38-18Z M-16-25L5-37V-31L-16-19Z M5-25L26-37V-31L5-19Z')}
      ${box(-33, -16, 29, 16, ink, 2)}
      ${path('M-26-2Q-32-9-24-12L-23-8-17-16Q-9-10-13-2Z', coral)}
      ${path('M-23-2L-18-9-16-2Z', gold)}
      ${group('translate(18 -18) rotate(10)',
        path('M-4-21H4L5-16 8-14 14-18 19-12 15-7 16-4 22-3V4L16 5 14 9 18 14 12 19 7 15 4 16 3 21H-4L-5 16-9 14-14 18-19 12-15 7-16 4-22 3V-4L-16-5-14-9-18-14-12-19-7-15-4-16Z', gold) +
        disc(0, 0, 11, coral) + disc(0, 0, 5) +
        repeat(4, i => group(`rotate(${i * 90})`, line('M0-10V-6'))))}
      ${glint(34, -45)}${glint(22, -57, .6)}
    </g>`,
  };
})();
