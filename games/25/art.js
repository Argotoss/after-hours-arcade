/* Signal Yard · miniature railway illustrations. Install defs once in the scene SVG. */
(function () {
  'use strict';

  const ink = '#253f3c', iron = '#355552', teal = '#27746e', jade = '#49958a';
  const linen = '#fff2ce', cream = '#f6dfad', ochre = '#edaf39', brass = '#ffc85a';
  const red = '#db5135', brick = '#a73b2d', blue = '#347cb1', navy = '#235178';
  const white = '#fff9e6', wood = '#ae6940', dark = '#1c3536';

  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const at = (xs, fn) => xs.map(fn).join('');
  const paint = (fill, width, stroke) => ' fill="' + fill + '"' +
    (width ? ' stroke="' + stroke + '" stroke-width="' + width + '"' : ' stroke="none"');
  const path = (d, fill = 'none', w = 1.2, s = ink) =>
    '<path d="' + d + '"' + paint(fill, w, s) + '/>';
  const line = (d, s = ink, w = 1) => path(d, 'none', w, s);
  const rect = (x, y, w, h, fill, r = 0, sw = 1.1, s = ink) =>
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
    '" rx="' + r + '"' + paint(fill, sw, s) + '/>';
  const oval = (x, y, rx, ry, fill, w = 1, s = ink) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + paint(fill, w, s) + '/>';
  const dot = (x, y, r, fill, w = 1, s = ink) => oval(x, y, r, r, fill, w, s);
  const group = (tx, art) => '<g transform="' + tx + '">' + art + '</g>';
  const move = (x, y, art) => group('translate(' + x + ' ' + y + ')', art);
  const fade = (opacity, art) => '<g opacity="' + opacity + '">' + art + '</g>';
  const shade = d => fade(0.23, path(d, '#163932', 0));
  const footprint = (x, y, w, h) => fade(0.23, oval(x, y, w, h, '#143a32', 0));
  const wrap = (art, w = 0, h = 0) =>
    '<g stroke-linecap="round" stroke-linejoin="round">' +
    (w || h ? move(-w / 2, -h / 2, art) : art) + '</g>';
  const url = id => 'url(#ya-' + id + ')';
  const grad = (id, stops, horizontal = false) =>
    '<linearGradient id="ya-' + id + '" x1="0%" y1="0%" ' +
    (horizontal ? 'x2="100%" y2="0%">' : 'x2="0%" y2="100%">') +
    stops.map(([offset, color]) => '<stop offset="' + offset + '%" stop-color="' + color + '"/>').join('') +
    '</linearGradient>';

  const defs = [
    grad('glass', [[0, '#193c43'], [58, '#306068'], [100, '#6d9994']]),
    grad('porcelain', [[0, '#fffbe8'], [48, '#f9edcd'], [100, '#c6c6ab']]),
    grad('slate', [[0, '#54817a'], [57, '#3a6662'], [100, '#2b5050']]),
    grad('tile', [[0, '#f58a50'], [60, '#dd5c39'], [100, '#b8442c']]),
    grad('tin', [[0, '#8fc0ae'], [48, '#5e9d8f'], [100, '#30746e']]),
    grad('boiler', [[0, '#243f42'], [29, '#69807a'], [52, '#365053'], [100, '#192f34']]),
    grad('tank', [[0, '#a35532'], [25, '#e89952'], [50, '#d38143'], [85, '#984628'], [100, '#733626']], true),
    grad('stone', [[0, '#c9aa7d'], [28, '#fff1cc'], [58, '#f2d5a5'], [100, '#b49369']], true),
    '<pattern id="ya-tiles" width="7" height="4" patternUnits="userSpaceOnUse" patternTransform="skewX(-19)">' +
      line('M0 0H7M3.5 0V4', '#932f25', .55) + line('M0 1H7M4.3 1V3', '#ffbc77', .6) + '</pattern>',
    '<pattern id="ya-masonry" width="12" height="6" patternUnits="userSpaceOnUse">' +
      line('M0 0H12M0 3H12M3 0V3M9 3V6', '#ffd69e', .55) + '</pattern>'
  ].join('');

  // Running gear is shared so wheels and coupling pins meet across a consist.
  const wheel = (x, r = 3.9, color = iron) => move(x, 13.2 - r,
    dot(0, 0, r, dark, 1.1) + dot(0, 0, r - 1, color, .65, '#91a59a') +
    dot(0, 0, r * .34, cream, .65));
  function chassis(half, bogie, steam = false) {
    return shade('M' + (-half - 2) + ' 8h' + (half * 2 + 3) + 'l2.4 5-6 2h-' + (half * 2 - 7) + 'Z') +
      rect(-half - 2.85, 5, half * 2 + 5.7, 3.2, iron, 1) +
      rect(-half + 1, 4, half * 2 - 2, 6, dark, 1) +
      (steam ? '' : rect(-8, 8, 16, 3.8, iron, .9) + line('M-5 10H4', '#80988a', .8) +
        at([-bogie, bogie], x => wheel(x - 4.1) + wheel(x + 4.1) +
          rect(x - 4.7, 8.5, 9.4, 1.8, '#5c7470', .75, .7))) +
      rect(-half, 5.5, half * 2, 2.4, iron, .7);
  }
  const pane = (x, y, w, h, trim = ink) =>
    rect(x, y, w, h, url('glass'), 1, .95, trim) +
    line('M' + (x + 1) + ' ' + (y + h - 1.15) + 'l' + Math.min(w * .47, h - 2) +
      ' -' + (h - 2.3), '#88bdba', .78);
  const vent = (x, y, w, h) => move(x, y,
    rect(0, 0, w, h, '#789088', 1, .8) +
    many(Math.floor((w - 2) / 2), i => line('M' + (2 + 2 * i) + ' 1.1l-1 ' + (h - 2.2), dark, .7)));
  const headlight = (x, y) => dot(x, y, 1.85, brass, .9) + dot(x - .35, y - .38, .92, white, 0);
  const roofHatch = (x, y) => move(x, y, oval(0, 0, 2.65, 1.65, '#869f92', .8) +
    oval(0, -.5, 2.05, 1.1, linen, .55));
  const local = wrap(
    chassis(34.4, 21.3) +
    path('M-34-4Q-34-11-28-13H22Q31-13 34-6L35 4Q35 8 30 8H-31Q-34 8-34 5Z', red, 1.45) +
    path('M-33.3-5H22L31-9Q34-7 34.2-3L34.4 1 23 3H-33.3Z', linen, 0) +
    path('M23-4L31-9Q34-7 34.2-4L34.6 4Q34.5 7 30 7.3H23Z', '#a42e24', 0) +
    path('M-34-4Q-34-13-26-14H21Q29-14 32-9L24-4Z', url('porcelain'), 1.35) +
    line('M-30-6H23L29-9', white, 1.25) +
    line('M-31-4H23L31-8', red, 1.6) +
    vent(-20, -12, 12, 5.4) + roofHatch(2, -9.2) + roofHatch(14, -9.2) +
    at([-29, -20.6, -12.2, -3.8], x => pane(x, -2.6, 6.3, 4.3)) +
    rect(5, -2.8, 6.6, 9.2, '#c8412b', .8, .9) + pane(6.05, -1.95, 4.4, 4) +
    pane(14.1, -2.6, 7.2, 4.4) +
    path('M23.8-2.7L31.5-7Q33.4-5.3 33.4-2L33.6-.6 24 1.5Z', url('glass'), 1) +
    line('M29-5.3L29.6.1', linen, .85) + line('M25.3-2.4L27.4-3.5', '#a1cdcb', .9) +
    line('M-32 4.6H3M13 4.6H22L28 5.6 34 2', brass, 1.15) +
    headlight(25.1, 4.4) + headlight(32.4, 2.65) +
    rect(26.7, 6.45, 6.2, 1.8, dark, .65, .75) +
    rect(-33.8, 1.6, 2.3, 2.8, brass, .55, .8)
  );

  const express = wrap(
    chassis(34.6, 20.8) +
    path('M-35-5L-31-12Q-29-14-23-14H11Q22-14 29-8L36 .3Q38 5 32 7L22 8H-35Z', blue, 1.45) +
    path('M-35-5L-31-12Q-29-14-23-14H11Q19-14 24-11L15-5Z', '#70b4d2', 1) +
    path('M-33-6L-29-11H12L18-10 13-6Z', url('porcelain'), .85) +
    vent(-24, -10.5, 11.5, 4.2) + line('M-6-9H11', white, 1.1) +
    path('M-34-3.6H13L16 2H-34Z', navy, 0) +
    at([-30, -20.8, -11.6, -2.4], x => pane(x, -3.1, 7.15, 4.35, '#152f40')) +
    path('M8-3.3H13L15.3 1.4H8Z', url('glass'), 1) +
    path('M15-4.9L23-11Q27-10 32-4L34-.2 24 2.2 18 .4Z', '#163744', 1.15) +
    path('M17.3-4.5L23.5-9.2 29-5.7 22-2Z', '#5a92a0', 0) +
    line('M19-4.2L24-8M25.2.9L31-1.6', '#a4d5da', .95) +
    path('M-34 2.55H14Q21 2.5 26 4.6Q31 5.4 36 1.2L35.8 4.1Q32 8 19 7H-34Z', linen, 0) +
    path('M-34 5H8L19 7H-34Z', '#5da3be', 0) +
    line('M-34 2.75H13Q19 2.75 24 4.4', brass, 1) +
    path('M27 3.45L33.3.8 34.7 1.9 31.7 4.1Z', white, .85) +
    line('M-33 7.4H22Q30 7.6 34 6', navy, 1.3)
  );

  const freight = wrap(
    chassis(34.2, 22.6) +
    rect(-34, 3.2, 68, 4.8, '#b95c25', .8, 1.2) +
    path('M-33 4V-4L-28-9H20L31-6 34-1V5Z', ochre, 1.25) +
    path('M-14-3L-9-9H24L30-5 25-2Z', '#f8cc62', 1) +
    path('M25-2L30-5 33-1V4L25 5Z', '#ae5725', .9) +
    at([-7, 5.5, 17.5], x => oval(x, -5.7, 4.3, 2.2, iron, .9) +
      oval(x, -5.7, 2.25, 1.1, '#72918b', .7)) +
    rect(-12, -1.6, 24.5, 5.15, '#544c38', .75, .8) +
    many(10, i => line('M' + (-10.5 + i * 2.25) + ' -.4v3', '#d99942', .95)) +
    path('M-30-5L-26-13H-11L-8-6V5H-30Z', ochre, 1.2) +
    path('M-13-6L-8-11-6-7V4L-13 5Z', '#b86c2e', 1) +
    path('M-32-6L-27-15H-8L-5-11-12-5Z', url('slate'), 1.3) +
    line('M-28-7L-25-13H-10', '#8eaea1', 1) +
    pane(-28, -4.25, 5.8, 5.25) + pane(-20.4, -4.25, 5.8, 5.25) +
    path('M-12-4L-8-8-7-5-7-.6-12 1Z', url('glass'), .9) +
    rect(-25.8, 2.6, 8, 1.35, linen, .4, 0) +
    line('M-33 5.3H33', brass, 1.35) +
    line('M14 4V-.2H24V4M19 0V4', iron, .95) +
    line('M16 7L18 5M21 7L23 5M26 7L28 5M31 7L33 5', dark, 1.55) +
    headlight(28.2, .5) + headlight(32.4, -.4)
  );

  const mailMark = (x, y) => move(x, y,
    rect(-4.6, -2.8, 9.2, 5.6, linen, .55, .75) +
    line('M-4-2L0 .8 4-2', '#b04a32', .9));
  const mail = wrap(
    chassis(34.2, 21.5) +
    path('M-34 7V-4L-30-12H9L19-9 23-5 31-4 35 1V7Z', teal, 1.35) +
    path('M-34-4L-30-13H11L18-9 13-4Z', url('tin'), 1.15) +
    line('M-30-6H9M-29-11H9', '#b3d0b1', .85) +
    roofHatch(-21, -8.7) + vent(-12, -11.7, 11.5, 5.4) +
    rect(-31, -2.7, 16.8, 8.35, jade, .55, .95) +
    line('M-22.6-2V5M-29.5 1H-15.5', iron, .8) +
    pane(-29.5, -1.65, 5.3, 3.2) + pane(-21.2, -1.65, 5.4, 3.2) +
    mailMark(-6.5, 1.5) +
    path('M3 5V-5L7-12H17L22-6V5Z', linen, 1.1) +
    path('M1-5L6-14H18L22-10 16-5Z', url('slate'), 1.15) +
    pane(5, -3.6, 8.5, 5.3) +
    path('M16-3.6L20.8-8 22-4.5V-.7L16 1.5Z', url('glass'), .95) +
    path('M16 2L22-3 31-4 35 0V7H16Z', teal, 1.15) +
    path('M16 2L22-3 31-4 34-.5 29 2Z', jade, .8) +
    line('M-33 4.8H15L20 3.5H33', brass, 1.55) +
    line('M-33 7H34', '#123f3d', 1.45) + headlight(31, 2) +
    line('M19 6V3M23 6V3M27 6V3', dark, .95)
  );

  const steam = wrap(
    chassis(34.1, 20, true) +
    wheel(-27, 4.2) + wheel(27.5, 4) +
    at([-14.7, -.7, 13.3], x => move(x, 7.45,
      dot(0, 0, 6.1, dark, 1) + dot(0, 0, 5.1, brick, .75, '#b7bda0') +
      many(4, i => group('rotate(' + (i * 45) + ')', line('M0-4.6V4.6', '#f27b47', .88))) +
      dot(0, 0, 1.85, brass, .8))) +
    line('M-15 9H13L21 5', dark, 2.9) + line('M-15 9H13L21 5', cream, 1.45) +
    at([-15, -1, 13], x => dot(x, 9, 1.1, '#798780', .55)) +
    path('M-34 4V-7L-28-12H-13L-9-6V4Z', '#314c47', 1.25) +
    path('M-35-6Q-34-13-29-14H-13Q-8-14-7-10L-12-6Z', url('boiler'), 1.3) +
    line('M-32-7H-14L-10-10', '#9daf9a', .95) +
    pane(-31, -4.6, 7, 6.05, '#e8b458') + pane(-21.8, -4.6, 6.8, 6.05, '#e8b458') +
    path('M-12 3V-6Q-11-10-6-10H23Q30-10 30-3Q30 3 24 3Z', url('boiler'), 1.35) +
    at([-6, 6.4, 17.3], x => move(x, 0,
      path('M-1 2Q-4-4 0-9H2Q-2-4 1 2Z', '#ce9347', .65))) +
    oval(25.6, -3.3, 5.6, 6.6, dark, 1.1) + oval(26.6, -3.3, 4.15, 5.4, '#46605b', .9) +
    dot(27.5, -3.3, 2.1, '#d99b40', .8) +
    path('M-2-8V-11Q-2-14 1-14Q4-14 4-11V-8Z', '#ad683a', 1) +
    oval(1, -11.5, 2.75, 1.55, brass, .7) +
    path('M15-8L14-12H22L21-8Q18-6 15-8Z', dark, 1) +
    oval(18, -12.6, 5.1, 2.2, '#876044', .95) + oval(18, -13.1, 3.7, 1.35, dark, .65) +
    line('M-33 3.2H32', red, 2.05) + line('M-33 2.15H22', '#ffcc75', .8) +
    path('M31 4L37 10H31Z', brick, 1) + headlight(31.3, -.35)
  );

  function passengerCoach(body, band, roof, accent, vintage) {
    return wrap(
      chassis(26.5, 16.9) +
      rect(-27, -5, 54, 12.5, body, 1.65, 1.3) +
      path('M-27-4L-23-12H22L27-5V2.6H-27Z', band, 1.05) +
      path('M-27-4Q-27-10-21-12.4H20Q26-12 27-7L24-4Z', roof, 1.2) +
      line('M-23-6H22L24-8', vintage ? '#819a8d' : '#fdf9dd', .95) +
      (vintage
        ? path('M-20-8L-17-13H17L20-10 18-8Z', url('slate'), .95) +
          many(8, i => rect(-16.5 + 4.2 * i, -11.2, 2.9, 1.6, '#bac7a3', .25, 0))
        : at([-14, 0, 14], x => roofHatch(x, -8.65))) +
      at([-24.9, 20.25], x => rect(x, -3.1, 4.65, 9.7, body, .6, .9) +
        pane(x + .7, -2.35, 3.25, 4.6) + dot(x + 3.15, 3.7, .52, brass, 0)) +
      many(6, i => move(-18.7 + 6.42 * i, 0,
        pane(0, -2.75, 4.95, 4.65, vintage ? '#ae7934' : ink) +
        (vintage ? rect(0, 3.85, 4.95, 1.8, '#28574c', .45, .55, '#b88f52') : ''))) +
      line('M-26 3.1H26', accent, 1.05) +
      line('M-25 6.8H25', dark, .8) +
      at([-25.8, 25.8], x => dot(x, 4.7, .8, '#ffb64f', .5))
    );
  }
  const freightCoach = wrap(
    chassis(26.5, 16.9) +
    path('M-27-5L-22-12H27V2L22 7H-27Z', '#99532e', 1.2) +
    path('M-26-4L-21-11H26L22-4Z', '#613e2a', .9) +
    // Banded timber with visible end grain.
    at([[-20, -8, 23], [3, -9, 20], [-17, -11, 19], [1, -6.5, 21]], ([x, y, w]) =>
      move(x, y, rect(0, -2.5, w, 5, '#ab6136', 1.7, .9) +
        line('M2-1.1h' + (w - 4), '#f3b35a', 1.12) +
        oval(w, 0, 2.15, 2.45, '#f2c276', .8) + dot(w + .2, .15, .81, wood, 0))) +
    at([-14, 11], x => line('M' + (x + 3) + '-13l-4 10', iron, 2.1)) +
    rect(-27, -4.7, 50.1, 11.6, ochre, .45, 1.1) +
    path('M23-4.7L27-10V2L23 7Z', '#bc6925', .9) +
    line('M-26-.7H22M-26 3H22', '#b86b2a', .75) +
    line('M-25-3.1H21', '#ffdf86', .9) +
    at([-25, -13.6, -2.2, 9.2, 20.6], x => rect(x, -4.6, 1.85, 11.4, '#a35f33', .25, .75) +
      dot(x + .9, 4.6, .45, cream, 0)) +
    line('M-22 5L-15-3M-10-3L-4 5M1 5L8-3M12-3L19 5', '#884a28', 1.25)
  );
  const mailCoach = wrap(
    chassis(26.5, 16.9) +
    rect(-27, -5, 54, 12.4, teal, 1.5, 1.2) +
    path('M-27-4Q-27-10-21-12.5H22Q27-11 27-8L24-4Z', url('tin'), 1.25) +
    line('M-23-6.1H22M-20-10.9H21', '#b5cdae', .9) +
    roofHatch(-16, -8.4) + vent(-5.4, -11.3, 10.8, 5.3) + roofHatch(16, -8.4) +
    line('M-26 4.8H26', brass, 1.35) +
    at([-24, 8], x => move(x, 0,
      rect(0, -3.5, 16, 10.5, jade, .55, .9) + line('M8-3V6M1 3.1H15', iron, .9) +
      pane(1.5, -2.4, 5, 3.9) + pane(9.5, -2.4, 5, 3.9) +
      line('M6.4 4.5V5.3M9.6 4.5V5.3', brass, .95))) + mailMark(0, .35)
  );
  const engines = { local, express, freight, mail, steam };
  const coaches = {
    local: passengerCoach(red, linen, url('porcelain'), brass, false),
    express: passengerCoach(blue, navy, url('porcelain'), white, false),
    steam: passengerCoach('#305b4b', '#e4b66e', url('boiler'), '#f4c968', true),
    freight: freightCoach, mail: mailCoach
  };

  // Architecture. The front eaves stay parallel to the rails. Side walls recede
  // up and right, and the sun catches the left bevel of every roof and sill.
  const tilePlane = d => path(d, url('tile'), 1.35) + fade(.47, path(d, url('tiles'), 0));
  const brickPlane = d => path(d, '#b95f42', 1.25) + fade(.52, path(d, url('masonry'), 0));
  function chimney(x, y, scale = 1) {
    return group('translate(' + x + ' ' + y + ') scale(' + scale + ')',
      path('M0 3H8L12 0V15L8 19 0 17Z', '#c7603d', 1.1) +
      path('M8 3L12 0V15L8 19Z', '#843c2e', .8) +
      line('M1 9H7M1 14H7M4 10V13', '#eda470', .8) +
      path('M-1 2L3-1H13V3L9 6H-1Z', '#98462e', 1) +
      path('M-1 2L3-1H13L9 2Z', '#ffd49a', .75) +
      line('M3 1H8', dark, 1.25));
  }
  function dial(x, y, radius) {
    return group('translate(' + x + ' ' + y + ') scale(' + (radius / 10) + ')',
      dot(0, .65, 10.7, iron, 1.4) + dot(0, 0, 10, brass, .9) +
      dot(0, 0, 8.7, white, .9) +
      many(12, i => group('rotate(' + (30 * i) + ')',
        line(i % 3 === 0 ? 'M0-7.5V-5.8' : 'M0-7.45V-6.9', ink, i % 3 === 0 ? 1.1 : .86))) +
      line('M-4-2.8L0 0 4.6-4.1', ink, 1.45) +
      line('M-.55-1.1L2 5.4', red, .73) + dot(0, 0, 1.05, red, .45));
  }
  function arch(x, y, w, h, color = url('glass')) {
    const radius = w / 2;
    const opening = 'M0 ' + h + 'V' + radius + 'a' + radius + ' ' + radius + ' 0 0 1 ' + w +
      ' 0V' + h + 'Z';
    return move(x, y, path(opening, color, 3.45, linen) + path(opening, color, 1.05) +
      line('M.6 ' + radius + 'H' + (w - .6) + 'M' + radius + ' .75V' + h, cream, .95) +
      line('M1.5 ' + (h - 3) + 'l' + (radius - 2.5) + ' -' + (radius + 1), '#79a7a4', .75) +
      rect(-1.5, h - .4, w + 3, 2.35, linen, .25, .8));
  }
  const pot = (x, y) => move(x, y,
    oval(1, 1.4, 5.2, 1.35, '#86683f', 0) +
    path('M-3.5-4H3.5L2 1H-2Z', '#b44f2d', .8) +
    rect(-4, -5, 8, 1.9, '#e58a4d', .4, .75) +
    path('M-3-5Q-7-8-4-9L-1-8Q-1-13 2-10L2-7Q6-10 5-6L3-5Z', '#578048', .9) +
    dot(-3, -8, 1.6, red, .4) + dot(1, -10, 1.4, brass, .4) + dot(3, -7, 1.45, '#f25f3b', .4));

  function stationCanopy(x, y, width) {
    return move(x, y,
      shade('M2 5H' + (width + 6) + 'V28H8Z') +
      at([4, width * .5, width - 3], n => move(n, 0,
        path('M-2 34H2L1.3 14 7 11 7 9H-6V11L-1.3 14Z', teal, .95) +
        line('M-5 12Q0 14 0 20Q0 14 6 12', iron, 1.15) +
        rect(-2.2, 29.8, 4.4, 4.2, iron, .5, .85) +
        line('M-1.4 29.5H1.5M-.45 17V27', '#a8cfb2', .73))) +
      path('M0 10L8 0H' + (width + 8) + 'L' + width + ' 10Z', url('tin'), 1.2) +
      many(10, i => line('M' + (2 + i * (width - 1) / 10) + ' 9.5l7-9', '#295e58', .85) +
        line('M' + (3.3 + i * (width - 1) / 10) + ' 9l6.3-8', '#95c2a8', .75)) +
      rect(0, 9.4, width, 3.3, '#205953', .4, 1.1) +
      line('M1 10.6H' + (width - 1), brass, .85) +
      path('M' + width + ' 9.5l8-9.5v3.2l-8 9.5Z', '#194843', .8));
  }

  const station = wrap(
    shade('M6 88L23 104H203L228 82 214 48 32 48Z') +
    path('M7 83H199L215 65V73L199 91H7Z', '#ab906c', 1.15) +
    path('M10 45H198V85H10Z', '#eac791', 1.35) +
    path('M198 45L213 28V67L198 85Z', '#b0885f', 1.25) +
    path('M201 57L205 52V70L201 75ZM208 49L211 45V63L208 67Z', url('glass'), .9) +
    line('M8 83H198L213 65', linen, 2.9) +
    line('M10 80H198', '#a56441', 2) +
    at([15, 35, 55, 144, 164, 184], x => arch(x, 55, 10.5, 23)) +
    at([10, 30, 50, 70, 139, 159, 179, 194], x => move(x, 0,
      rect(0, 50, 3.9, 34, '#f9e3b2', .25, .65, '#b28050') +
      rect(-.6, 78.9, 5.1, 4.9, '#fee8bc', .25, .65, '#a47b57'))) +
    path('M9 49H199V57H9Z', '#a87348', 0) +
    line('M9 54H198', linen, 1.75) +
    path('M6 47L199 46 217 27V33L199 54H6Z', iron, 1.35) +
    path('M3 50L22 28 37 19H187L217 28 198 50Z', '#bb4c30', 1.35) +
    tilePlane('M3 50L37 19H187L198 50Z') +
    path('M187 19L217 28 198 50Z', '#9d402b', 1.25) +
    line('M190 22L211 29M191 26L208 32M194 32L205 36M196 37L202 40', '#d97545', .8) +
    line('M6 49L37 19H187L215 28', '#ffab64', 1.6) +
    line('M5 51H199L216 31', '#1d4241', 1.8) +
    line('M6 49.4H197', '#ffc177', 1.1) +
    chimney(36, 11, .94) + chimney(177, 10, .96) +
    at([58, 158], x => move(x, 0,
      shade('M-12 44H14L21 48H-8Z') +
      path('M-10 44V35L0 27 10 35V44Z', cream, 1) +
      path('M10 35L17 30V36L10 44Z', '#ac754c', .9) +
      path('M-12 36L0 25 7 23 19 31 11 36 0 29Z', url('slate'), 1.15) +
      line('M-11 36L0 27 11 36', linen, 1) +
      pane(-5.2, 34.6, 10.4, 8.3) + line('M0 35V42', cream, 1))) +
    stationCanopy(5, 60, 72) + stationCanopy(141, 60, 62) +
    // Projecting clock pavilion and a deep, glazed entrance.
    shade('M80 89L90 102H143L154 90 141 56Z') +
    path('M133 34L149 26V83L133 96Z', '#bb8659', 1.2) +
    path('M139 55L145 50V77L139 82Z', url('glass'), .95) +
    line('M140 64L145 60M142 54V79', cream, .85) +
    path('M80 96V36L108 10 136 36V96Z', '#f9dfac', 1.35) +
    rect(80.5, 51, 55, 5.4, '#bc7344', 0, .7) +
    rect(79, 49.5, 58, 3.35, linen, .5, 1.05) +
    at([81.2, 128], x => move(x, 0,
      rect(0, 37, 6.8, 57, '#ffedc5', 0, .85, '#a16843') +
      many(7, i => line('M.4 ' + (56 + i * 5.3) + 'h5.7', '#c99367', .65)) +
      rect(-1.2, 49, 9, 4.4, linen, .45, .85) +
      rect(-1, 87.6, 9, 7.3, '#cba77a', .5, .9))) +
    path('M94 94V70A14 14 0 0 1 122 70V94Z', iron, 3.4, '#b48459') +
    path('M94 94V70A14 14 0 0 1 122 70V94Z', url('glass'), 1.15) +
    path('M96.5 68.5Q98 58.2 108 58.2Q118 58.2 119.5 68.5Z', '#e7ad55', .85) +
    line('M108 68.5V58M108 68.5L101 61M108 68.5L115 61', iron, 1) +
    rect(95, 69, 26, 24.7, '#21534d', .5, 1.05) +
    at([97, 109.7], x => pane(x, 71, 8.9, 13.2, '#caa66d') +
      rect(x, 86.8, 8.9, 4.65, '#396e60', .5, .85)) +
    line('M108 70V93', brass, .85) +
    dot(105.4, 83, 1.05, brass, .5) + dot(110.3, 83, 1.05, brass, .5) +
    path('M91 93H125L130 99H86Z', '#c8b393', 1.05) +
    line('M89 96H127', white, 1.4) +
    path('M75 36L108 5 122 1 155 26 140 38 108 11 78 40Z', url('slate'), 1.5) +
    path('M108 6L122 1 155 26 141 34Z', url('tin'), 1.2) +
    line('M115 5L146 30M123 4L151 26', '#a3c6a9', 1) +
    line('M77 37L108 9 139 37', ink, 4.8) +
    line('M77 36L108 8 139 36', linen, 2) +
    line('M89 35L108 17 127 35', '#c48453', 1.2) +
    dial(108, 34.2, 11.6) + pot(86.7, 96) + pot(130, 96),
    230, 108
  );

  const tower = wrap(
    shade('M8 68L23 77H79L87 69 73 42 17 45Z') +
    path('M12 41H61V71H12Z', '#c25836', 1.15) +
    path('M61 41L72 30V60L61 71Z', '#843c2f', 1.15) +
    many(5, i => line('M13 ' + (48 + i * 4.2) + 'H60', '#8f432c', .8)) +
    rect(11, 67, 51, 5, '#ab9575', .45, 1.1) +
    at([16, 44], x => move(x, 0, rect(0, 51, 11, 11.6, cream, .6, .95) +
      pane(1.5, 52.3, 8, 8.8) + line('M5.5 52.7V60.8M1.8 56.8H9.2', linen, .8))) +
    rect(30, 50.2, 10.2, 18.8, iron, .3, 1) +
    rect(31.5, 52.4, 7.1, 6.4, url('glass'), .25, .6, linen) +
    dot(37.8, 62.4, .75, brass, 0) +
    path('M8 22H64V46H8Z', linen, 1.2) +
    path('M64 22L74 13V36L64 46Z', '#c59e6c', 1.15) +
    rect(9.4, 25.2, 53.1, 14.5, '#44625b', .6, 1) +
    many(6, i => move(10.3 + i * 8.65, 26.4,
      rect(0, 0, 7.8, 11.95, url('glass'), .5, .82, linen) +
      line('M1 7.4L5.5 1', '#79a9a9', .85))) +
    line('M10 30.8H62', linen, .88) +
    line('M39 37L37 33M43 37L45 33M48 37L47 33', brass, 1.05) +
    path('M66 25L72 19V34L66 40Z', url('glass'), 1.05) +
    line('M69 23V36M66 29L72 23', cream, .9) +
    path('M5 45H65L76 35V39L65 50H5Z', '#825134', 1.1) +
    rect(4.5, 44.6, 61.2, 3.8, '#d38b4a', .35, 1.05) +
    line('M5 45.7H65L75 36.2', '#ffd17c', 1) +
    at([9, 23, 49], x => move(x, 0, path('M0 49L6 55 6 49Z', iron, .9))) +
    line('M7 44V39.5H57V44M20 40V44M33 40V44M46 40V44', iron, 1.05) +
    path('M57 47H67L84 71H73Z', '#9c6a43', 1.15) +
    many(7, i => move(57.5 + i * 2.45, 47.3 + i * 3.45,
      rect(0, 0, 10.4, 2.35, '#dba567', .3, .75))) +
    line('M57 47V39L74 63V71M65.5 59V51M67 46V39L83.5 62V70M75.3 57V51', iron, 1.35) +
    line('M57 39L74 63M67 39L83.5 62', cream, .65) +
    path('M3 25H66L79 14V19L66 29H3Z', dark, 1.1) +
    path('M2 25L22 7H56L79 14 66 25Z', url('slate'), 1.35) +
    path('M56 7L79 14 66 25Z', '#254d50', 1.1) +
    many(6, i => line('M' + (24 + i * 5.7) + ' 8L' + (10 + i * 10) + ' 24', '#72978b', .8)) +
    line('M5 23L22 7H56L77 14', '#98b7a3', 1.1) +
    line('M3 26H66L78 16', brass, 1.2) +
    chimney(21, 2, .79),
    88, 79
  );

  const louver = (x, y, w, h) => move(x, y,
    rect(0, 0, w, h, dark, .9, 1.2, cream) +
    many(3, i => line('M1.5 ' + (1.5 + 2.2 * i) + 'h' + (w - 3), '#688379', .8)));
  function shedRoof(x) {
    return move(x, 0,
      path('M0 20L19 3 47 20 28 39Z', url('slate'), 1.35) +
      many(5, i => line('M' + (4 + 3.5 * i) + ' ' + (18 - i * 3.2) +
        'l25 16', '#839c8c', .8)) +
      path('M7 18L17 9 36 21 26 31Z', '#abc6b2', 1.45) +
      path('M9 18L17.4 11 33.6 21.3 26 28.8Z', '#609594', .7) +
      line('M14 20L21 14M19 24L26 17M24 27L30 20', iron, .95) +
      line('M12 17L16.6 13M21 21.8L25 18.9', '#ecf0cf', 1.2) +
      line('M0 20L19 3 46 20', '#b0bba0', 1.2));
  }
  const shed = wrap(
    shade('M5 75L18 83H119L136 70 132 46 22 49Z') +
    path('M106 36L129 17V59L106 79Z', '#88402c', 1.3) +
    path('M112 39L129 24V52L112 67Z', '#a65335', .8) +
    at([113, 121], x => move(x, x === 113 ? 40 : 33,
      path('M0 0L6-5V10L0 15Z', url('glass'), 1) +
      line('M3-2V12M.4 6L5.5 1.5', '#d2ba92', .8))) +
    path('M107 74L130 54V60L107 80Z', '#605c4b', .9) +
    path('M4 36L25 18 51 3 79 21 99 3 130 19 108 39Z', '#244649', 1.1) +
    shedRoof(29) + shedRoof(81) +
    brickPlane('M4 37L29 19 55 36 81 19 108 37V78H4Z') +
    rect(4.2, 73.2, 104.1, 5.3, '#947a60', .3, .95) +
    line('M4.6 40H107', '#f3bd81', 1.65) +
    at([4, 54, 104], x => move(x, 0,
      rect(0, 38.6, 4.8, 37, '#a24930', .2, .85) +
      rect(-.6, 38.1, 6.1, 3.6, '#edc58e', .2, .8) +
      rect(-.6, 70.7, 6.1, 7, '#c19c72', .2, .8))) +
    at([29.4, 81.5], x => move(x, 0,
      louver(-6, 28.6, 12, 7.3) +
      path('M-19 77V50Q-18 42 0 42Q18 42 19 50V77Z', dark, 3.2, '#f2c084') +
      path('M-19 77V50Q-18 42 0 42Q18 42 19 50V77Z', dark, 1.1))) +
    path('M11.5 76V51Q12 44 29.5 44Q46 44 47 51V76Z', '#2b645f', 1) +
    many(9, i => line('M' + (14 + i * 3.9) + ' 51V75', '#194946', .78)) +
    at([13.4, 30.7], x => move(x, 0,
      rect(0, 50, 14.6, 8.65, '#86ac9b', .3, .85) +
      many(3, i => pane(.65 + i * 4.65, 50.75, 4, 7)) +
      line('M1.3 73L13.5 61M1.3 61L13.5 73', '#82a491', 1.45))) +
    line('M29.4 44V76', dark, 1.4) +
    line('M27.2 62V65M31.8 62V65', brass, 1.15) +
    path('M64 76L72 67H99V76Z', '#766850', .85) +
    path('M63.5 51L72 47V67L63.5 76Z', '#3f5248', .75) +
    line('M70 75L77 67M88 75L92 67', '#b7a57f', 1.2) +
    rect(77, 59, 20, 2.9, '#b5713a', .35, .9) +
    line('M79 62V67M95 62V67', '#85634d', 1.65) +
    rect(86, 54.8, 7.7, 4.1, red, .7, .85) +
    line('M88 54.5V53H91V54.5M82 45V49', '#9c9b7d', .9) +
    oval(82, 50, 3.7, 1.7, brass, .85) + oval(82, 50.5, 2, .9, white, 0) +
    fade(.13, path('M80 51H84L90 67H73Z', '#ffd682', 0)) +
    line('M63 53V74M100 53V74', ochre, 1.65) +
    line('M2 38L29 18 55 36 81 18 110 37', ink, 4.3) +
    line('M2 37L29 17 55 35 81 17 110 36', cream, 1.45) +
    line('M82 17L100 2 129 19', '#7ea490', 1.15) +
    line('M110 36L129 19', iron, 3.2),
    137, 85
  );

  const cottage = wrap(
    shade('M8 52L19 59H60L72 48 62 29 22 33Z') +
    path('M7 25H53V53H7Z', '#f7dca1', 1.2) +
    path('M53 25L66 13V41L53 53Z', '#b48a5c', 1.2) +
    path('M56 30L63 24V35L56 41Z', url('glass'), 1.1) +
    line('M56.5 34L62.5 29M59.5 27V37', cream, .8) +
    path('M6 48H53L66 36V42L53 54H6Z', '#a38462', 1) +
    rect(6.5, 28.5, 46, 3.6, '#ba804c', .25, 0) +
    rect(12.5, 32, 13.5, 12, linen, .55, .9) +
    pane(14, 33, 10.5, 10) +
    line('M19.2 33.5V42M14.4 37.6H24', linen, .9) +
    at([8.3, 26.4], x => move(x, 0,
      rect(0, 32, 3.65, 12.5, teal, .3, .7) +
      line('M.5 34H3M.5 42H3', '#7eb39a', .8))) +
    rect(12, 43.8, 15, 2.9, wood, .55, .9) +
    path('M13 44Q11 39 15 41Q17 38 20 41Q24 39 26 44Z', '#59834a', .65) +
    at([14.5, 19.3, 23.8], x => dot(x, 41.5, 1.46, red, .45)) +
    rect(33.8, 30, 13.5, 22.8, linen, .5, .95) +
    rect(35.4, 31.7, 10.2, 20.6, teal, .5, .85) +
    pane(37, 33.5, 7, 8, cream) + line('M40.5 34V41M37.5 37.5H43.5', cream, .8) +
    rect(37.1, 45, 6.8, 5, '#377e6d', .55, .7) + dot(43.6, 43, .9, brass, .4) +
    path('M33.5 52H47L50 56H30Z', '#d2bd95', .95) +
    path('M3 26H54L69 13V17L54 30H3Z', iron, 1.15) +
    tilePlane('M2 27L21 8H55L56 27Z') +
    path('M55 8L69.5 13 56 27Z', '#a04329', 1.1) +
    line('M3 26L21 8H55L68.5 13', '#ffb165', 1.25) +
    line('M3 27.2H56L69 14', dark, 1.7) +
    chimney(44, 2, .79) +
    path('M11 26V19L20 11 29 19V26Z', linen, 1.05) +
    path('M29 19L36 14 29 26Z', '#a85531', .75) +
    path('M8 19L20 9 27 7 37 14 30 20 20 12Z', url('slate'), 1.05) +
    pane(16.1, 17.4, 7.8, 7.8) + line('M20 18V25', cream, .9) +
    pot(53.8, 52),
    73, 60
  );

  const water = wrap(
    footprint(26, 64.5, 21, 5.7) +
    at([14, 33], x => line('M' + x + ' 34V60', dark, 3.1)) +
    line('M11 38L34 64M32 38L9 64M10 51H34', dark, 3.3) +
    line('M11 38L34 64M32 38L9 64M10 51H34', '#966143', 1.6) +
    at([8, 31], x => move(x, 0,
      rect(-.7, 35, 4.1, 31.8, '#854d34', .45, 1.1) +
      line('M.15 37V63', '#c5884e', .85) +
      rect(-1.7, 63.5, 6.3, 4, '#a9987a', .55, .95))) +
    dot(21.3, 51, 1.75, '#b78251', .8) +
    path('M5 31Q22 38 39 31V36Q22 43 5 36Z', iron, 1.2) +
    path('M6 13Q22 19 38 13V32Q22 40 6 32Z', url('tank'), 1.15) +
    at([8.4, 12, 16.7, 22, 27.3, 32, 35.6], x => move(x, 0,
      line('M0 16V' + (36 - Math.pow((x - 22) / 8.5, 2)), '#773f2a', .75))) +
    at([17.1, 28.8], y => move(0, y,
      path('M5.5 0Q22 6.9 38.5 0V2.6Q22 9.5 5.5 2.6Z', iron, .9) +
      line('M7.5 1Q22 6.5 36.5 1', '#839888', .63))) +
    path('M3 13Q22 4 41 13V16Q22 23 3 16Z', '#254643', 1.2) +
    path('M3 13Q9 8 22 3Q35 8 41 13Q22 21 3 13Z', url('tin'), 1.25) +
    line('M7 13L22 4 13 15M22 4V16M22 4L32 14M22 4L38 13', '#29615c', .8) +
    line('M8 12L21 4', '#b9d1ad', 1) + dot(22, 3, 1.8, brass, .9) +
    line('M35 32V44Q35 47 39 47H43V53', ink, 4.35) +
    line('M35 32V44Q35 47 39 47H43V53', '#85a796', 2.1) +
    rect(40.65, 51.5, 4.8, 2.7, brass, .5, .9) +
    line('M3.3 20V64M8 20V64', iron, 1.35) +
    many(9, i => line('M3.3 ' + (22 + i * 4.8) + 'H8', iron, 1.05)),
    48, 72
  );

  const kiosk = wrap(
    shade('M4 31L10 37H36L43 31 37 14 12 17Z') +
    path('M5 10H33L40 6V27L33 34H5Z', '#25645e', 1.15) +
    path('M33 12L40 6V27L33 34Z', '#194b48', .9) +
    rect(7, 12, 24.3, 13.7, dark, .55, .95) +
    line('M9 21H29', wood, 1.3) +
    at([10, 14, 18, 22, 26], (x, i) => rect(x, 16, 2.8, 4.65, [ochre, linen, red, '#7db19d', cream][i], .4, .45)) +
    rect(7.5, 26, 23, 6.2, '#4f9780', .4, .8) +
    line('M10 29.1H27.7', '#93b591', .8) +
    rect(3.9, 23.7, 30.1, 2.7, '#c78342', .5, .95) +
    at([7, 12.3, 18], (x, i) => rect(x, 20.5, 4.7, 3.4, [cream, '#ef7d4b', '#ede1ad'][i], .25, .6)) +
    path('M24 24L25 20H29L30 24Z', '#e7b257', .75) +
    path('M3 10L10 2H36L42 6 34.5 12Z', url('tin'), 1.15) +
    line('M7 8L11 3H35', '#bdd4b2', .85) +
    path('M2 15L7 9H37L32 15Z', linen, .95) +
    many(7, i => move(2 + i * 4.3, 0,
      path('M0 15L5 9H9.3L4.3 15V16Q2.15 19 0 16Z', i % 2 ? white : red, .55))) +
    line('M2 15H32.1L37.1 9', '#673c2e', .7),
    44, 38
  );

  function sail(angle) {
    return group('rotate(' + angle + ')',
      path('M0-12L5-12 9-39H0Z', '#ffedbf', 1.15) +
      path('M.8-34H7.6L8.3-38.4H.8Z', red, 0) +
      line('M1-16H5M1-22H6M1-28H7M1-34H8M3-12L5-38', '#b3844c', .7) +
      line('M0 0V-40', ink, 2.8) + line('M-.35-3V-39', '#a76536', 1.35));
  }
  const mill = wrap(
    footprint(48, 83, 39.5, 6.8) +
    path('M16 79L26 28H59L69 79Q42 91 16 79Z', url('stone'), 1.35) +
    path('M16 77Q43 88 69 77V81Q43 92 16 81Z', '#aa7750', 1) +
    line('M22 68l6 1M56 74l6-1M55 71l3-.5M28 42l5 1M51 47l5-1M29 73l3 .35',
      '#c09665', 1.45) +
    path('M35 85V72A7 7 0 0 1 49 72V85Q42 87 35 85Z', iron, 2.55, linen) +
    path('M35 85V72A7 7 0 0 1 49 72V85Q42 87 35 85Z', '#387264', 1.05) +
    line('M42 66V85M36.5 73H47.5M36.5 82H47.5', ink, 1) +
    dot(44.4, 77.5, 1.05, brass, .5) +
    arch(36.8, 41.5, 10.3, 11) +
    path('M56 42L60 40 62 50 58 52Z', url('glass'), .9) +
    line('M57 46L61 44', linen, .75) +
    path('M18 57L28 67 22 58M68 57L59 67 63 58', '#7b5136', 1.25) +
    path('M13 54Q42 62 72 54V58Q42 67 13 58Z', '#a86739', 1.1) +
    line('M14 55Q42 63 71 55', '#efbe74', .95) +
    line('M14 54V48Q42 56 71 48V54M22 50V56M30 51V57M42 52V58M54 51V57M63 50V56', iron, 1.15) +
    path('M21 27Q25 12 41 9Q57 11 64 27V31Q42 38 21 31Z', url('tile'), 1.35) +
    path('M41 10Q54 18 53 31L64 28Q57 12 41 10Z', '#ae432a', .8) +
    line('M24 26Q42 32 61 26M30 19Q43 23 55 18M41 10Q32 17 31 27', '#ffb369', .95) +
    line('M21 29Q42 36 64 29', iron, 2.6) +
    path('M31 33V27L42 18 53 27V34Z', cream, 1) +
    line('M29 28L42 17 55 28', iron, 2.25) +
    path('M40 11V4H44V11Z', wood, 1) + dot(42, 4, 2.3, brass, 1) +
    // A trace of the sail shadows falls on the limewashed tower.
    shade('M45 39L52 51 49 52 42 39 33 55 30 55 40 37 29 31 30 28Z') +
    move(42, 37, at([29, 119, 209, 299], sail) +
      dot(0, 0, 5.8, '#674833', 1.25) + dot(0, 0, 4.3, '#d16335', .95) +
      dot(0, 0, 2, brass, .75) + dot(-.65, -.65, .65, white, 0)) +
    at([[61, 82], [69, 84]], ([x, y]) => move(x, y,
      path('M-3.5 0Q-5-5-1.6-8L-2.6-10H2.6L1.7-8Q5-5 3.8 0Z', '#d2ad71', .95) +
      line('M-1.8-7.8H1.8M-2-2L-2.6-4', '#826042', .8))),
    90, 92
  );
  const buildings = { station, tower, shed, cottage, water, kiosk, mill };

  // Platform miniatures. Hats and shoulders are deliberately visible from above.
  const skin = '#efb77d';
  function caseWithHandle(x, y, color) {
    return move(x, y,
      path('M2 1V-1.4H5V1', 'none', 1) +
      rect(0, 0, 7.5, 6, color, 1.1, .95) +
      line('M1.8.6V5.3M5.7.6V5.3', '#793d2b', .8) + rect(3, .7, 1.5, 1.2, brass, .15, 0));
  }
  const passenger = wrap(
    footprint(14.8, 22.2, 9.4, 2.6) +
    path('M8 16L7 22H10L11 17M13 17L15 22H17L16 16', '#aa7852', 1.05) +
    oval(8.7, 22, 2.4, 1.25, dark, .7) + oval(16.6, 22.1, 2, 1.16, dark, .7) +
    path('M8.2 9Q5.5 10 5 15L7.6 16 9 13Q9 15 6 19Q12.4 21.8 17.6 18.2L15.6 13 18.5 15 20 13 15 9Z', teal, 1.05) +
    path('M9.6 11L11 13 9.5 18 13 18.5 12.2 12.4Z', '#62aaa0', 0) +
    line('M9 14.4H15.9', '#673c27', 1.15) + dot(13.5, 14.4, .75, brass, 0) +
    caseWithHandle(16.3, 15, '#c55633') +
    dot(18.9, 14, 1.38, skin, .7) + dot(6.3, 16, 1.2, skin, .7) +
    path('M10 10L6 8.5 3 10.7 7.6 11.6 12 10.6Z', red, .7) +
    oval(12, 8, 3.8, 3.7, '#78432a', .9) +
    path('M12.4 6.8H15.7L16.6 9.6 14 11.3 11.6 10Z', skin, .65) +
    dot(15, 8.7, .45, ink, 0) +
    oval(12.2, 6.1, 5.9, 2.9, '#eab34e', .95) +
    oval(12.1, 5.2, 3.75, 2.6, '#ffe09a', .85) +
    line('M8.6 6Q12 8.2 15.4 6', red, 1.1) + dot(9, 6.5, 1.25, '#dc523b', .45),
    28, 28
  );
  const porter = wrap(
    footprint(14, 22.7, 10.7, 2.5) +
    path('M11 16L8.4 21.8 11 22.7 14.8 18 17 22 20 20.8 17.4 14Z', navy, 1.15) +
    oval(9, 22.2, 2.5, 1.35, dark, .75) + oval(18.5, 21.9, 2.5, 1.3, dark, .75) +
    path('M10 9L5.5 13.8 7.8 16 10.5 13.5 9.7 17.2Q13.7 18.7 18 16.8L17.6 13.8 21.5 12.4 21 10.4 16.5 9Z', blue, 1.05) +
    line('M10.7 15.9L17.5 15.2M12.4 10L13.3 16', dark, .95) +
    dot(14.5, 12.8, .67, brass, 0) + dot(14.6, 14.5, .6, brass, 0) +
    caseWithHandle(3, 16.5, '#ab703e') + dot(6.65, 15, 1.32, skin, .75) +
    line('M21.3 15V4.8', wood, 1.15) +
    path('M21.5 5Q24 6 26 4.5V9Q23 10 21.5 9Z', red, .8) + dot(21.3, 11.5, 1.34, skin, .7) +
    oval(13.6, 7.65, 3.85, 3.8, '#b97647', .95) +
    path('M11.5 8Q13 10.9 16.2 9.1L14.2 11Q12 11 11.5 8Z', '#553e2d', .45) +
    dot(15.6, 8.1, .5, ink, 0) +
    oval(14.9, 6.45, 4.2, 1.6, dark, .65) +
    path('M9 5Q12.8 1.3 17.4 4L17.3 6.1Q13.4 7.6 9.5 6.3Z', navy, .95) +
    oval(13.2, 4.35, 4.75, 2.15, blue, .9) + dot(15.5, 5.6, .9, brass, .5),
    28, 28
  );

  const dog = wrap(
    footprint(14.3, 20.8, 10.4, 2.45) +
    path('M7.8 13Q3.5 13 3.2 9.2Q2 6.7 1.4 9.8Q1 15.4 7.6 16Z', '#de843b', .95) +
    path('M9.6 14L11 19 13 19.3 13 21H9.4L7.8 16M16 14L18.6 19H21V20.6H17.2L14 17', '#ae602e', 1) +
    path('M5.2 16.3Q4.8 11 10 11.6L15 12 18.6 9 21.3 13 18 17 16.7 20.7 18 21 18 22.2H14.5L14.2 17.4 10.2 17 7.3 21.6H4.4V20L6 19.7Z', linen, 1.1) +
    path('M5.7 16Q5.4 12.2 9 12L12.1 12.2Q13 16 9 16.7L7.2 19.2Z', '#ce7737', 0) +
    path('M14.4 12L17.6 16.2 19.2 14.8 16.4 10.8Z', red, .7) +
    path('M16.4 11Q16.5 6.6 21 6.8Q23 6.9 23.5 9.8L26.5 10 26 12.5Q24 14.7 20.2 13.6Z', linen, 1) +
    path('M17.5 8Q15.6 8.6 15.5 11Q15.5 13.9 18 13L20 9.5 19 7Z', '#8e492c', .8) +
    path('M18.5 7.7Q19.4 4.2 22.5 5.2L22 7.5Z', '#b86b34', .8) +
    dot(21.9, 9.3, .72, dark, 0) + dot(25.8, 10.5, 1.03, dark, .4) +
    path('M22.8 13.6Q24 17.6 25.3 13.2Z', '#f0826a', .65),
    28, 28
  );

  function cycleFrame(color) {
    return footprint(14.7, 23.4, 12.65, 1.9) +
      at([6.2, 21.3], x => move(x, 18.5,
        dot(0, 0, 5, 'none', 1.45) + dot(0, 0, 4.2, 'none', .55, linen) +
        line('M-3.1-3.1L3.1 3.1M3.1-3.1L-3.1 3.1M0-4V4', '#60827a', .47) +
        dot(0, 0, .95, iron, .45))) +
      line('M6.2 18.5L10.7 11.5 13.2 19 6.2 18.5M13.2 19L19.3 11 10.7 12M21.3 18.5L18.7 9',
        ink, 2) +
      line('M6.2 18.5L10.7 11.5 13.2 19 6.2 18.5M13.2 19L19.3 11 10.7 12M21.3 18.5L18.7 9',
        color, .95) +
      line('M18.7 9L21.5 8.5M10.8 11.7L10 9.9', iron, 1.15) +
      path('M7.5 9.4Q8 8.4 12.4 9.5L11.8 10.7H8Z', '#8c4c30', .85) +
      dot(13.2, 19, 1.75, '#9dafa1', .85) + line('M13.2 19L15 20.7H16', ink, 1);
  }
  const bicycle = wrap(
    move(0, -2.35,
      cycleFrame(red) +
      path('M20.2 9L26.1 8.3 25.3 12.2 21.4 12.5Z', '#d2a05c', .85) +
      line('M21.1 10.4L25.4 10M23.3 9V12', '#855935', .6) +
      line('M2.5 12.5H8.9L6.2 18.3M13.2 19L11.9 22.8', iron, .95)),
    28, 28
  );
  const cyclist = wrap(
    cycleFrame(ochre) +
    path('M11 9.5L15 13.1 12.5 18.6H10.1L11.6 14.6 8.2 11Q7.5 9.6 11 9.5Z', navy, 1.05) +
    path('M9.4 10.1L12.2 6 16.8 5.7 18.6 8 21.1 8.6 20.2 10.3 16.2 9.6 14.5 8.3 12.5 11Z', '#ed6938', .95) +
    line('M11.5 8.2L14.4 9.4', linen, 1.2) +
    path('M9 10.2Q9 12.5 14.5 13.9L15.3 19.4 17.6 19.4 17.4 12.5 12.5 10Z', blue, 1) +
    line('M15.9 19.9H18.1M10 18H12.8', dark, 1.5) +
    path('M13.8 5.4L5 3.4 7.2 5.1 4.2 6.1 12 7Z', '#b83129', .7) +
    dot(20.3, 9.5, 1.25, skin, .7) +
    oval(15.8, 5.3, 3.25, 3.05, skin, .85) +
    path('M12.6 5.7Q11.1 2.7 14.5 1.4Q18 0 19.2 4.1L16 4.2 14.9 6.6Z', teal, .95) +
    line('M14.9 4.4L19.7 4.1', linen, .7) + dot(17.7, 5.5, .47, ink, 0),
    28, 28
  );

  const bench = wrap(
    shade('M2 19L8 24H24L27 19 19 14Z') +
    at([4, 20.4], x => move(x, 0,
      line('M2 15L5 21M1.5 15L-1 22M2 16L3.4 7', ink, 2.05) +
      line('M1.5 16L-.7 21', jade, .85))) +
    at([5.4, 9.25], y => move(0, y,
      rect(4.5, 0, 21.1, 3.35, '#c8793f', .65, .95) +
      line('M5.6.95H24.6', '#f5bb6e', .78) +
      dot(7.4, 1.8, .53, iron, 0) + dot(23.3, 1.8, .53, iron, 0))) +
    path('M1 17.8L5.1 12.6H25.4L21.9 17.8V20H1Z', '#9c4d2e', 1.05) +
    path('M1 17.5L5.1 12.6H25.4L21.9 17.5Z', '#e4a462', .85) +
    line('M3.3 15.2H23M2 17H21.7', '#914926', .8) +
    at([2.35, 21.9], x => move(x, 0,
      line('M0 17V14Q0 11.7 3 11V13', ink, 1.75) +
      line('M0 15Q0 12 3 11', jade, .75))),
    28, 28
  );
  function parcel(x, y, w, h, face, side, top) {
    return move(x, y,
      path('M0 0H' + w + 'V' + h + 'H0Z', face, .95) +
      path('M0 0L3-3H' + (w + 3) + 'L' + w + ' 0Z', top, .85) +
      path('M' + w + ' 0l3-3v' + h + 'l-3 3Z', side, .85) +
      line('M1 1L' + (w - 1) + ' ' + (h - 1) + 'M' + (w - 1) + ' 1L1 ' + (h - 1), '#89532e', .95) +
      line('M1 .9H' + (w - 1), '#ffdf91', .65));
  }
  const crate = (x, y, w, h) => parcel(x, y, w, h, '#df9c50', '#a16a38', '#f8c87a');
  const crates = wrap(
    shade('M1 21L6 25H23L27 21 23 14H7Z') +
    crate(10.3, 10.3, 11, 9.7) + crate(1.7, 13.4, 9.8, 9) +
    crate(13, 14.5, 10.2, 8.3) + crate(9, 6.6, 9.6, 7.8),
    28, 28
  );
  const cart = wrap(
    footprint(14.7, 22.4, 12.5, 2.5) +
    line('M21 18L25 9H26.7', ink, 2.25) + line('M21 18L25 9H26.7', '#df9247', .95) +
    dot(18.5, 18, 3.2, dark, .9) +
    path('M1 18L5 14H24L21 18V20H1Z', '#c78242', 1.05) +
    line('M2 18H20L23 15', brass, .9) +
    crate(3.2, 10, 9.8, 7.8) + caseWithHandle(13.6, 11.7, brick) +
    rect(6.7, 5.2, 12.7, 5.1, '#367e75', 1.3, .95) +
    line('M9.8 5.7V9.8M16.2 5.7V9.8', '#eab95f', .95) +
    line('M11 5V3.9H15V5', dark, .95) +
    at([5.8, 17.8], x => move(x, 21,
      dot(0, 0, 3.5, iron, 1.05) + dot(0, 0, 2.35, '#a97c4b', .75) +
      dot(0, 0, 1, brass, .6))),
    28, 28
  );

  function post(x, y, h) {
    return move(x, y, footprint(2, h + 1, 6.8, 1.7) +
      rect(-1.35, 0, 2.7, h, iron, .7, 1.05) +
      line('M-.55 1V' + (h - 4.5), '#80a58e', .75) +
      move(0, h, path('M-3 0L-2-7H2L3 0Z', teal, 1) +
        rect(-3.9, -1.6, 7.8, 2.8, iron, .65, .95) +
        rect(-2.4, -8.2, 4.8, 2.05, brass, .6, .8)));
  }
  const lamp = wrap(
    post(10, 14, 25) +
    path('M5 8H15L13 16H7Z', '#ffd877', 1.2) +
    path('M6.4 9H10V14.6H8Z', white, 0) +
    line('M10 8V15M5.8 11H14.2', iron, .75) +
    path('M3.7 7.8Q7 6.7 8.5 3H11.5Q13.5 6.6 16.3 7.8Z', teal, 1.1) +
    line('M5 8.05H15', dark, 1.35) + dot(10, 2.7, 1.45, brass, .8) +
    rect(6.6, 15.5, 6.8, 2, teal, .55, .9) +
    path('M4 20Q6 23.6 10 18Q14 23.6 16 20', 'none', 1.1),
    20, 43
  );
  const clock = wrap(
    post(12, 19, 22) +
    path('M4.6 19Q8.5 20.6 10 26H14Q15 20.6 19.4 19Z', teal, 1.05) +
    line('M9 25H15', brass, 1.3) +
    dot(12, 2.6, 1.65, brass, .9) + dial(12, 12.1, 9.3),
    24, 45
  );
  const life = { passenger, porter, dog, cyclist, bench, cart, crates, lamp, bicycle, clock };

  // Keep the geometry immutable and reuse the same strings during animation.
  const lookup = library => kind => Object.prototype.hasOwnProperty.call(library, kind) ? library[kind] : '';
  window.YARD_ART = {
    defs,
    train: lookup(engines),
    coach: lookup(coaches),
    building: lookup(buildings),
    life: lookup(life)
  };
})();
