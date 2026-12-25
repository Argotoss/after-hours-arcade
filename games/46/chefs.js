window.chefArt = function(side, stage) {
  const onion = side === 1;
  const carrying = stage === 1 || stage === 2;
  const won = stage === 3;
  const ink = '#362535', paper = '#fffdf3', shade = '#ddddeb';
  const scarf = onion ? '#29c4b1' : '#a9db58';
  const fold = onion ? '#118681' : '#539649';

  const path = (d, fill = 'none', width = 4) =>
    `<path d="${d}" fill="${fill}" stroke-width="${width}"/>`;
  const paint = (d, fill) => path(d, fill, 0);
  const oval = (x, y, rx, ry, fill) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="none"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const star = (x, y, s) => group(`translate(${x} ${y}) scale(${s})`,
    path('M0-11Q2-2 9 0Q2 2 0 11Q-2 2-9 0Q-2-2 0-11Z', '#ffdf53', 3));

  const boot = (x, angle) => group(`translate(${x} 97) rotate(${angle})`,
    path('M0-7V12', 'none', 8) +
    path('M6 17Q4 21-14 19C-22 18-15 6-7 7Q5 5 6 12Z', '#694154') +
    paint('M-16 16Q-5 18 5 14L5 17Q-1 20-15 18Z', ink) +
    oval(-9, 11, 3.6, 1.6, '#ffc7a6'));
  const mitten = (x, y, angle) => group(`translate(${x} ${y}) rotate(${angle})`,
    path('M-6 7C-12 3-11-3-7-3C-9-9-4-12-1-8C1-13 7-10 6-5C12-5 11 2 7 6Q1 12-6 7Z', paper, 3.7) +
    paint('M-8 0Q-5 7 7 4Q0 11-6 5Z', shade));
  const arms = won ? 'M27 75Q12 69 13 48M93 75Q108 69 107 48'
    : carrying ? 'M27 72Q7 74 21 91M93 72Q113 74 99 91'
    : 'M29 72Q16 68 13 82M91 74Q106 76 107 58';
  const hands = won ? mitten(13, 46, -26) + mitten(107, 46, 26)
    : carrying ? mitten(23, 91, 62) + mitten(97, 91, -62)
    : mitten(13, 83, -132) + mitten(107, 56, 22);

  const bulb = onion
    ? path('M51 29C49 40 17 43 17 67C17 87 36 96 53 96L60 99L67 96C90 94 104 83 103 65C102 44 74 40 70 29Z', '#ffcf46', 4.5) +
      paint('M20 60Q18 89 63 88Q93 87 100 59C106 80 87 94 64 94L60 96L54 94Q14 91 20 60Z', '#efa135') +
      paint('M46 40Q22 65 40 86Q14 66 46 40M80 42Q106 64 82 85Q98 62 80 42', '#e9952f') +
      paint('M42 43Q25 51 24 65Q27 69 30 59Q33 51 42 43', '#fff4a8') +
      path('M35 42Q20 38 16 25Q29 23 37 35Q29 19 33 12Q46 21 43 38Z', '#96cf55', 3.4)
    : path('M59 38C39 27 16 39 16 62C14 84 35 98 57 96C81 100 105 86 104 62C104 39 81 29 59 38Z', '#ff6055', 4.5) +
      paint('M19 58C15 80 47 93 76 85Q97 80 101 57C106 82 84 98 57 93Q16 95 19 58Z', '#dc3948') +
      paint('M21 57Q23 44 36 42Q42 43 35 48Q30 49 26 58Q22 62 21 57', '#ffb28e') +
      oval(23, 64, 2.5, 2.8, '#ffb28e') +
      path('M55 35Q39 25 27 33L38 38L29 45Q40 46 48 41L52 48L59 39L72 42L66 34Z', '#86c948', 3.4);

  const hat = group(`rotate(${won ? -11 : -6} 60 34)`,
    path('M36 40L34 30C17 25 24 5 41 10C48 0 65 0 72 9C89 0 103 22 86 30L84 40Q60 36 36 40Z', paper, 4.4) +
    paint('M27 18Q30 27 41 26L39 18Q44 23 45 29L73 29Q79 26 81 18L80 26Q91 24 92 16Q94 25 84 28L82 37Q60 34 38 37L36 28Q27 26 27 18', shade) +
    paint('M38 31Q59 28 82 31L82 35Q61 32 38 36Z', paper) +
    path('M35 31Q58 27 85 31M44 29L42 23M75 29L78 22', 'none', 2.7));

  const eye = x => won
    ? path(`M${x - 7} 64q7-14 14-1`, 'none', 5)
    : oval(x, 61, 6, 8.2, ink) + oval(x - 1.6, 57.8, 2.25, 2.55, paper) +
      oval(x + 2.3, 64.7, 1.05, 1.05, paper);
  const cheek = x => oval(x, 72, 8, 4.7, onion ? '#ff975d' : '#ff9586') +
    paint(`M${x - 5} 73l3-4 1 1-2 4Zm6 0 3-4 1 1-2 4Z`, onion ? '#e76b43' : '#ed4950');
  const face = group(carrying ? 'translate(0 -2)' : 'translate(0 0)',
    cheek(32) + cheek(90) +
    path('M39 50q4-4 9-2M74 48q5-2 9 2', 'none', 3.1) +
    eye(44) + eye(78) +
    (won ? path('M50 69Q61 71 72 69C71 88 52 88 50 69Z', ink, 3) +
      paint('M54 77Q61 72 68 77Q61 86 54 77Z', '#ff8b89')
      : carrying ? path('M54 70q7 8 14-1', 'none', 3.8)
      : path('M53 69Q61 71 69 69C67 83 55 82 53 69Z', ink, 3) +
        paint('M56 75Q61 72 66 75Q61 81 56 75Z', '#ff9793')));

  const kerchief = path('M41 92Q32 86 13 97L24 99L22 107Q36 105 41 92Z', fold, 3.5) +
    path('M30 84Q60 99 91 83Q89 92 81 96Q59 105 36 96Z', scarf, 3.8) +
    path('M32 89Q36 86 43 91L41 99Q29 102 32 89Z', scarf, 3.2) +
    paint('M46 93Q63 98 84 90Q70 101 46 95', '#fff2a1');

  const slice = (x, y, tilt, ring) => group(`translate(${x} ${y}) rotate(${tilt})`,
    ring ? path('M-14 0a14 10 0 1 0 28 0a14 10 0 1 0-28 0Z', '#fff2be', 3.3) +
      oval(0, 0, 10.6, 7.2, '#e99d34') + oval(0, 0, 8.2, 5.2, paper) +
      oval(0, 0, 5.4, 3.2, '#f4b746')
      : path('M-14 0a14 10 0 1 0 28 0a14 10 0 1 0-28 0Z', '#ff5943', 3.3) +
        paint('M-10-4Q-4-8 0-3Q5-8 10-4L3 0L8 6Q0 9-8 6L-3 0Z', '#be3241') +
        oval(-6, -3, 2, 1.5, '#ffe090') + oval(6, -3, 2, 1.5, '#ffe090') +
        oval(0, 4, 1.6, 2, '#ffe090'));
  const food = stage === 1
    ? path('M21 88Q60 83 99 88L96 99Q62 105 24 99Z', '#d88644', 3.7) +
      path('M23 90Q59 95 97 90', 'none', 2.6) +
      slice(49, 85, -14, onion) + slice(71, 85, 13, onion)
    : stage === 2
      ? path('M20 90Q59 81 100 90Q96 108 60 106Q24 108 20 90Z', shade, 4) +
        path('M20 90C20 82 100 82 100 90C100 101 20 101 20 90Z', paper, 3) +
        path('M36 90Q28 78 43 81Q49 70 60 80Q71 70 76 80Q91 78 85 90Z', '#8ece4c', 3.1) +
        slice(51, 86, -10, false) + slice(70, 85, 13, true) +
        star(107, 34, 0.87) + star(12, 48, 0.66)
      : '';

  const cheers = won ? star(13, 19, 1) + star(104, 18, 1.1) +
    star(12, 97, 0.67) + star(106, 92, 0.78) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${
    group(onion ? 'translate(120 0) scale(-1 1)' : 'translate(0 0)',
      boot(45, won ? 34 : 0) + group('translate(120 0) scale(-1 1)', boot(45, won ? 34 : 0)) +
      path(arms, 'none', 7.5) + bulb + hat + face + kerchief + food + hands + cheers)
  }</svg>`;
};
