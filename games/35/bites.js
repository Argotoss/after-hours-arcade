(function () {
  'use strict';

  const ink = '#17243f';

  function path(d, fill, stroke, width) {
    const edge = stroke ? ` stroke="${stroke}" stroke-width="${width}"` : '';
    return `<path d="${d}" fill="${fill}"${edge}/>`;
  }

  function line(d, width, color = ink) {
    return path(d, 'none', color, width);
  }

  function oval(x, y, rx, ry, fill) {
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  }

  function eye(x, y, mini) {
    return mini
      ? oval(x, y, 6.2, 7.6, ink)
      : oval(x, y, 5.6, 7.2, ink) + oval(x - 1.5, y - 2.8, 2, 2.1, '#fff');
  }

  function cheeks(x, y, radius, color, mini) {
    const blush = cx => oval(cx, y, radius, mini ? 4.7 : 4.1, color) +
      (mini ? '' : line(`M${cx - 1.7} ${y - 1.2}l-1.3 2.3m4.5-2.3-1.3 2.3`, 1.7, '#ffd9d4'));
    return blush(x) + blush(100 - x);
  }

  // Paint the edge last so each crescent of shade meets the same clean contour.
  function body(shape, color, shading, mini) {
    return path(shape, color) + shading + line(shape, mini ? 6.3 : 5);
  }

  function pip(mini) {
    const base = 'C96 83 77 96 50 96C23 96 4 83 4 59';
    const shape = 'M4 59C4 33 24 15 50 15S96 33 96 59' + base + 'Z';
    const shade = path('M4 59C9 79 29 87 51 86C80 85 97 63 84 31Q96 43 96 59' + base + 'Z', '#e64471') +
      (mini ? '' :
        path('M10 55C11 34 30 20 49 20Q71 20 81 37C59 25 26 29 10 55Z', '#ff9dad') +
        line('M63 89Q76 86 82 79', 3.3, '#ff92ab'));
    const crown = 'M48 15Q40 7 29 12Q31 22 42 23Q44 28 50 30Q56 28 58 23Q69 23 72 12Q64 9 57 14Q59 8 55 4Q48 5 48 15Z';

    return body(shape, '#ff7895', shade, mini) +
      path(crown, '#80e58a', ink, mini ? 5.4 : 4.2) +
      (mini ? '' :
        line('M36 15Q40 15 43 18M52 11L53 9', 2.7, '#ddffa3') +
        oval(16, 51, 2.7, 2.8, '#fff1ed') +
        line('M41 38l1 2M58 37l-1 2M74 36l-1 2', 2.8, '#ffd8bf')) +
      line('M19 41Q22 34 29 31', mini ? 6.5 : 6, '#fff8ef') +
      cheeks(23, 65, 7.2, '#f4496d', mini) +
      eye(33, 54, mini) + eye(67, 54, mini) +
      path('M39 62Q39 60 42 60Q50 62 58 60Q61 60 61 62C60 79 40 79 39 62Z', ink) +
      (mini ? '' : path('M43 68Q50 63 57 68Q50 77 43 68Z', '#ff94a0'));
  }

  function sol(mini) {
    const lower = 'L82 80C84 92 76 98 65 92L53 85Q50 83 47 85L35 92C24 98 16 92 18 80';
    const right = 'C96 30 100 39 92 48L80 60Q78 62 79 66';
    const shape = 'M50 4C58 4 62 15 67 25Q68 27 71 27L85 29' + right + lower +
      'L21 66Q22 62 20 60L8 48C0 39 4 30 15 29L29 27Q32 27 33 25C38 15 42 4 50 4Z';
    const shade = path('M85 29' + right + lower +
      'C24 89 36 77 46 75Q51 73 58 77C71 85 77 84 72 65C68 51 93 47 85 29Z', '#f39b33') +
      (mini ? '' :
        path('M11 41Q9 34 18 33L31 31Q36 31 39 23Q47 1 55 13L62 28Q51 19 45 32Q39 42 28 40Q17 38 11 41Z', '#ffe789') +
        line('M69 87Q76 91 76 83', 3, '#ffda70') +
        line('M44 21Q46 15 49 14', 4.7, '#fffbe3') +
        oval(30, 36, 2.4, 2.4, '#fffbe3'));

    return body(shape, '#ffcf59', shade, mini) +
      line('M14 39Q16 36 23 36', mini ? 6 : 5.4, '#fffef3') +
      cheeks(30.5, 60, 5.2, '#ff8866', mini) +
      eye(34.5, 49.5, mini) +
      line('M70 45Q64 46 60 51Q66 50 70 53', mini ? 5.8 : 4.6) +
      (mini ? '' : path('M47 62C47 73 59 74 58 59Q53 63 47 62Z', '#ff7885', ink, 3.2)) +
      line('M40 57C44 65 55 65 60 57', mini ? 5.6 : 4.1);
  }

  function dew(mini) {
    const base = 'C95 82 76 96 50 96C24 96 5 82 5 60';
    const shape = 'M68 4C73 3 76 6 73 11C64 25 95 34 95 60' + base + 'C5 36 36 11 68 4Z';
    const shade = path('M5 60C10 79 32 87 53 85C80 82 93 61 80 32Q95 46 95 60' + base + 'Z', '#21bcae') +
      (mini ? '' :
        path('M11 55C14 35 44 14 68 9Q61 16 65 25C46 24 27 34 11 55Z', '#a5f8dc') +
        line('M59 90Q74 88 82 78', 3.4, '#6bf2d4') +
        oval(16.5, 50.5, 2.9, 3, '#effff7') +
        oval(44, 21, 2.6, 2.3, '#effff7'));

    return body(shape, '#70edce', shade, mini) +
      line('M21 41Q26 33 35 27', mini ? 7 : 6.6, '#f5fff7') +
      cheeks(23, 65, 7.4, '#ff919a', mini) +
      line('M25 55Q32 41 39 55M61 55Q68 41 75 55', mini ? 6.4 : 5.1) +
      line('M37 63C38 71 48 71 50 63C52 71 62 71 63 63', mini ? 5.5 : 4.3);
  }

  function svg(content) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 100 100" ' +
      'aria-hidden="true" focusable="false" stroke="none" stroke-linecap="round" stroke-linejoin="round">' +
      content + '</svg>';
  }

  const bites = [pip, sol, dew].map(draw => [svg(draw(false)), svg(draw(true))]);
  window.drawBite = function (kind, mini) {
    return bites[kind][mini ? 1 : 0];
  };
})();
