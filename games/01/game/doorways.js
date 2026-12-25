'use strict';

// Two adjoining views of Lantern Row. On a small screen the second view
// starts below the first, with the lighthouse just beyond the last gate.
function doorwayScene(action) {
  const hearing = action === 'door';
  const ink = '#322c49', cream = '#fff2cb', gold = '#ffcb73';
  const path = (fill, d) => `<path fill="${fill}" d="${d}"/>`;
  const box = (x, y, w, h, fill) => path(fill, `M${x} ${y}h${w}v${h}h-${w}z`);
  const at = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const svg = (width, art) =>
    `<svg viewBox="0 0 ${width} 88" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${art}</svg>`;
  const glint = (x, y) => at(x, y, path('#fff9c9', 'M0 -2h1v2h2v1H1v2H0V1h-2V0h2z'));
  const gull = (x, y) => at(x, y, path('#413d62', 'M0 0h3v1h2v1h1V1h2V0h3v1H9v1H7v1H4V2H2V1H0z'));

  function cloud(x, y) {
    return at(x, y,
      path('#fff0cb', 'M0 0v-2h6v-2h4v-3h4v-1h5v1h4v-3h3v-2h4v-1h7v1h4v2h3v4h6v2h5v2h7v2z') +
      path('#ffd2af', 'M0 0v-1h8v-2h5v-2h6v1h5v-3h4v-2h8v1h4v3h3v1h7v2h5v1h7v1z') +
      path('#d08ea5', 'M9 0v-1h9v-1h8v-2h5v-1h6v2h9v2h5v1zM24 2h30v1H24zM60 2h9v1h-9z'));
  }
  function sunset(east) {
    const bands = ['#558ab7', '#689fc2', '#8db7ce', '#b9becf', '#e1bdc7',
      '#f8b5a5', '#ffc397', '#ffd799', '#ffe6ad'];
    const sky = bands.map((color, i) => box(0, i * 5, 192, 5, color)).join('');
    const sun = at(48, 15,
      path('#ffd598', 'M-6 -11h12v2h3v3h2v12H9v3H6v2H-6V9h-3V6h-2V-6h2v-3h3z') +
      path('#fff2a8', 'M-4 -10h8v1h2v2h2v2h1v2h1v6H9v2H8v2H6v2H4v1H-4V9h-2V7h-2V5h-1V3h-1v-6h1v-2h1v-2h2v-2h2z') +
      path('#fffbd4', 'M-3 -8h6v1h2v1h1v1h1v2h1v6H7v2H6v1H5v1H3v1h-6V7h-2V6h-1V5h-1V3h-1v-6h1v-2h1v-1h1v-1h2z'));
    const westSky = sun + cloud(-19, 19) + cloud(70, 24) + cloud(156, 19) +
      path('#ffedc3', 'M21 19h22v1H21zM50 20h18v1H50zM6 22h25v1H6zM55 16h21v1H55zM147 13h16v1h-16z') +
      gull(76, 8) + gull(89, 5) + gull(97, 11) + glint(132, 7);
    const eastSky = cloud(-36, 19) + cloud(42, 19) + cloud(124, 26) +
      path('#ffedc3', 'M5 18h33v1H5zM94 21h26v1H94zM126 17h15v1h-15zM143 14h12v1h-12z') +
      gull(108, 6) + gull(121, 10) + gull(140, 5) + glint(41, 5);
    return sky + (east ? eastSky : westSky) +
      path('#8b7b99', 'M0 33h12v-2h6v-2h9v2h8v2h21v2h23v-3h10v-2h17v2h9v3h21v-2h7v-2h9v-2h11v2h13v2h16v10H0z') +
      path('#487081', 'M0 38h9v-2h12v3h32v-3h7v-2h7v-2h12v3h6v2h12v2h27v-3h21v-2h10v2h14v2h23v5H0z');
  }

  function beacon() {
    return at(176, 54,
      path(ink, 'M-1 -48h2v5h2v2h2v2h2v2H5v7h2v2H5v9h1v9h1v9h1v2H-8v-2h1v-9h1v-9h1v-9h-2v-2h2v-7h-2v-2h2v-2h2v-2h2z') +
      path('#ab88a0', 'M-4 -27h8v9h1v9h1V0H-6v-9h1v-9h1z') +
      path(cream, 'M-4 -27h5v27H-6v-9h1v-9h1z') +
      path('#983952', 'M-4 -24h8v5h-8zM-5 -13H5v5H-5z') +
      path('#ee6654', 'M-4 -24h5v5h-5zM-5 -13h6v5h-6zM-4 -39h2v-2h3v2h2v1h-7z') +
      path(ink, 'M-2 -6h3v6h-3zM-1 -17h2v3h-2zM-8 -33h16v1H-8zM-8 -32h1v3h-1zM7 -32h1v3H7z') +
      box(-4, -37, 8, 6, '#ff934d') + box(-4, -37, 5, 6, '#ffe585') +
      box(-1, -49, 2, 2, gold) + glint(-2, -35) +
      path('#364260', 'M-16 9V2h3v-3h5v-2H8v2h4v2h5v6h-4v3z') +
      path('#729462', 'M-16 3h3V0h6v-2H7v2h5v3h3v1H-4v2h-12z') +
      path('#b5b373', 'M-13 0h6v-2H7v1H-5v2h-8z') +
      path('#69637b', 'M-15 7h4V5h5v2h2v1h-11zM5 5h4V3h3v2h3v2H5z'));
  }
  function dinghy() {
    return at(174, 76,
      path(ink, 'M-1 -15h1v15h-1zM-11 -2h22v2H9v2H7v1H-7V2h-2V0h-2z') +
      path(cream, 'M-2 -13v10h-8v-1h2v-2h1v-2h2v-2h1v-2h1v-1zM1 -10v7h6v-2H5v-2H3v-2H2v-1z') +
      path('#ef6957', 'M0 -15h6v1H4v1H0zM-9 -1H9v1H7v1H-7V0h-2z') +
      path('#fea788', 'M-6 4H7v1H-6zM-3 6h6v1h-6z') +
      path('#b0e1cb', 'M-15 2h5v1h-5zM7 3h9v1H7zM0 8h7v1H0z'));
  }
  function waterfront(east) {
    const width = east ? 160 : 192;
    const sea = box(0, 42, 192, 46, '#7fc8bb') + box(0, 50, 192, 38, '#70b2b4') +
      box(0, 63, 192, 25, '#5598a5') + box(0, 74, 192, 14, '#4389a2') +
      box(0, 82, 192, 6, '#386583');
    // Break the ripples into short runs of pixels, with a warmer pool below the sun.
    const ripples = ['#85c6c1', '#78bfbb', '#3b718c', '#f1debb', '#5598a5'].map((color, k) =>
      path(color, repeat(19, i => {
        const x = (i * 43 + i * i * 3 + k * 29 + (east ? 7 : 0)) % 192;
        const y = 74 + ((i * 7 + k * 5 + i * i) % 13);
        return `M${x} ${y}h${2 + (i * 3 + k) % 8}v1H${x}z`;
      }))).join('');
    const light = east ? '' : path('#ffca8d', 'M41 76h15v1H41zM36 78h12v1H36zM48 80h14v1H48zM33 83h20v1H33zM46 86h15v1H46z') +
      path(cream, 'M48 78h5v1h-5zM37 81h10v1H37zM43 85h6v1h-6z') + glint(56, 83);
    const wall = box(0, 56, width, 18, '#343c51') + box(0, 56, width, 4, '#a97d77') +
      box(0, 60, width, 2, '#f4c38d') + box(0, 62, width, 1, '#625164') +
      repeat(width / 16, i => at(i * 16, 64,
        path(i % 3 ? '#626177' : '#736778', 'M0 0h15v3H0zM0 4h7v3H0zM8 4h8v3H8zM0 8h15v1H0z') +
        path('#94818a', 'M1 0h6v1H1zM9 4h5v1H9z'))) +
      repeat(width / 32, i => at(i * 32, 60,
        path('#342f46', 'M0 0h2v17H0zM30 0h2v17h-2zM3 15h4v1H3zM25 14h4v1h-4z') +
        path('#ad7768', 'M0 1h1v12H0zM30 1h1v13h-1z') +
        path('#e3b585', 'M0 0h2v1H0zM30 0h2v1h-2z') +
        path('#86cbbd', 'M0 17h5v1H0zM26 17h6v1h-6z')));
    const point = east ? path('#f7d8ac', 'M160 43h8v1h-8zM183 48h9v1h-9zM169 66h7v1h-7zM180 63h9v1h-9zM181 70h10v1h-10z') +
      beacon() + dinghy() : '';
    return svg(192, sunset(east) + sea + ripples + light + wall + point);
  }

  // The paint and the high pair in the middle follow the old survey photograph.
  // Eaves, roof, chimney, plaster, shaded side, tiles, front door, detail.
  const cottages = [
    [31, 'gable',   5, '#ffdc95', '#d98567', '#854d62', '#a6484d', 'a pair of boots'],
    [34, 'hip',    23, '#e9c2ad', '#bf7d7a', '#674863', '#844658', 'the postman’s bicycle'],
    [29, 'dormer',  5, '#ffefd1', '#dc9f8c', '#975362', '#397080', 'a letter in the box'],
    [32, 'peak',   23, '#f7cfad', '#d28772', '#564361', '#ab5349', 'a cat on the sill'],
    [27, 'gable',   4, '#eda37e', '#bc6461', '#72475c', '#864654', 'a string of pennants'],
    [28, 'dormer', 22, '#e9c2ad', '#bd7e7e', '#574361', '#a3454c', 'a notice by the door'],
    [33, 'hip',    23, '#ffdc95', '#da8b69', '#995767', '#456580', 'an aerial on the roof'],
    [29, 'gable',   5, '#ffefd1', '#dca48b', '#574561', '#247557', 'a green door'],
    [32, 'dormer', 23, '#eda37e', '#b86b62', '#75516a', '#783e4c', 'piano keys'],
    [34, 'hip',     4, '#f7cfad', '#d18e73', '#995662', '#a54348', 'two mugs on the sill'],
    [31, 'peak',   23, '#ffdc95', '#d78866', '#594565', '#7541a5', 'a purple door and climbing roses']
  ];

  function chimney(x, smoking) {
    const wisps = path('#ffedcd', 'M1 -3h3v-2h3v-2h5v-1H5v2H2v1H1zM14 -10h3v1h-3z');
    return at(x, -15,
      (smoking ? `<g opacity=".66">${wisps}</g>` : '') +
      path(ink, 'M-1 0h7v3H5v11H0V3h-1z') +
      path('#ab5861', 'M1 3h3v10H1z') +
      path('#f7ab79', 'M0 1h5v1H0zM1 3h1v9H1zM2 5h1v1H2zM2 9h2v1H2z'));
  }
  function sash(x, y, shutters = false, height = 7) {
    return at(x, y,
      (shutters ? path('#40706a', 'M-2 0h2v7h-2zM7 0h2v7H7z') : '') +
      box(0, 0, 7, height, ink) + box(-1, height + 1, 9, 1, ink) +
      box(1, 1, 5, height - 1, 'var(--dw-glass)') +
      path('var(--dw-shine)', 'M1 1h2v2H1zM4 1h1v1H4zM1 4h1v2H1z') +
      box(3, 1, 1, height - 1, ink) + box(1, 3, 5, 1, ink) +
      (height > 8 ? box(1, 7, 5, 1, ink) : '') +
      box(-1, height, 9, 1, cream));
  }
  function porthole(x, y) {
    return at(x, y,
      path(ink, 'M2 0h3v1h1v1h1v3H6v1H5v1H2V6H1V5H0V2h1V1h1z') +
      path('var(--dw-glass)', 'M2 1h3v1h1v3H5v1H2V5H1V2h1z') +
      path('var(--dw-shine)', 'M2 1h2v1H2zM1 2h1v2H1z'));
  }
  function roof(number, kind, plaster, tile) {
    const gable = kind === 'gable', dormer = kind === 'dormer';
    const rise = {gable: 14, peak: 13, hip: 9, dormer: 11}[kind];
    const ridge = {gable: 1, peak: 2, hip: 9, dormer: 7}[kind];
    // One-pixel courses keep both roof pitches stepped at every zoom level.
    const courses = draw => repeat(rise, i => {
      const left = Math.round(i * (16 - ridge) / (rise - 1));
      return draw(left, -i - 1, 32 - left * 2, i);
    });
    const silhouette = courses((x, y, w) => `M${x} ${y}h${w}v1H${x}z`);
    const slates = courses((x, y, w) => w > 4 ? `M${x + 2} ${y}h${w - 4}v1H${x + 2}z` : '');
    const boards = courses((x, y, w) => w > 9 ? `M${x + 4} ${y}h${w - 9}v1H${x + 4}z` : '');
    const shine = courses((x, y, w) => w > 3 ? `M${x + 1} ${y}h2v1H${x + 1}z` : '');
    const tiles = courses((x, y, w, i) => i % 3 === 1 && w > 10 ?
      repeat(Math.floor((w - 6) / 5), j => `M${x + 4 + j * 5} ${y}h3v1h-3z`) : '');
    let art = path(ink, silhouette) + path(tile, slates) +
      (gable ? path(plaster, boards) : `<g opacity=".45">${path('#d98079', tiles)}</g>`) +
      path('#ffbd86', shine) + box(0, 0, 32, 1, ink) + box(2, 1, 28, 1, '#a35f63');
    if (dormer) {
      art += path(ink, 'M10 -1v-7H9v-1h2v-2h2v-1h2v-2h2v2h2v1h2v2h2v1h-1v7z') +
        path(cream, 'M11 -1v-7h2v-2h2v-1h2v1h2v2h2v7z') + sash(12, -9);
    } else if (kind !== 'hip') {
      art += porthole(12, -9);
    }
    if (number === 3) {
      // Fish-shaped weather vane over the dormer.
      art += path(ink, 'M15 -22h1v9h-1zM10 -16v-2h1v-1h9v-1h2v5h-2v-1z') +
        path(gold, 'M11 -18h8v1h-8zM20 -19h1v3h-1z');
    } else if (number === 7) {
      art += path(ink, 'M7 -23h1v20H7zM1 -21h14v1H1zM3 -18h10v1H3zM5 -15h6v1H5z') +
        box(7, -24, 1, 2, '#ec655a');
    } else if (number === 10) {
      // A gull has claimed the warm end of the ridge.
      art += path(ink, 'M16 -9v-2h-2v-1h-2v-2h7v-2h4v4h-1v2h-2v1z') +
        path(cream, 'M14 -13h6v-2h2v3h-1v1h-4v-1h-3z') +
        box(21, -15, 1, 1, ink) + box(22, -14, 3, 1, gold);
    }
    return art;
  }

  function frontDoor(number, paint) {
    const arch = [3, 5, 8, 11].includes(number);
    const leaf = box(2, 1, 10, 16, paint) +
      path('#ffffff46', 'M2 1h1v15H2zM3 1h8v1H3zM4 15h2v1H4zM8 15h2v1H8z') +
      path('#23153866', 'M11 1h1v16h-1zM4 10h2v5H4zM8 10h2v5H8z') +
      box(3, 2, 8, 5, ink) + box(4, 3, 6, 3, 'var(--dw-glass)') +
      path('var(--dw-shine)', 'M4 3h2v2H4zM8 3h2v1H8z') +
      path(ink, 'M6 3h1v3H6zM5 8h5v1H5zM10 10h2v3h-2z') +
      path(gold, 'M5 7h4v1H5zM10 10h2v2h-2z') + box(10, 10, 1, 1, cream);
    return at(9, 41,
      box(0, 0, 14, 18, cream) +
      (arch ? path(ink, 'M1 1v-2h2v-2h2v-1h4v1h2v2h2v2z') +
        path('var(--dw-glass)', 'M3 0v-1h2v-1h4v1h2v1z') :
        path(ink, 'M-1 -1h16v2H-1z') + box(0, -1, 14, 1, cream)) +
      box(1, 0, 12, 18, ink) + (number === 11 ? `<g class="dwSticky">${leaf}</g>` : leaf) +
      box(-1, 17, 16, 1, cream) + box(-2, 18, 18, 1, ink));
  }

  function flowers(x, y, blossom) {
    return at(x, y,
      path('#31565b', 'M0 2h2V0h1v2h2V1h2V0h1v3h1v2H1V4H0z') +
      path('#74a366', 'M0 1h2v1H0zM3 2h2v1H3zM7 2h2v1H7z') +
      path(blossom, 'M1 0h2v2H1zM4 1h1v1H4zM6 0h2v2H6z') +
      path('#884458', 'M1 4h7v2H1z') + box(1, 4, 6, 1, '#eb865e'));
  }
  function bicycle() {
    const wheel = x => at(x, 2,
      path(ink, 'M1 0h5v1h1v5H6v1H1V6H0V1h1z') +
      path('#f2dabe', 'M2 1h3v1h1v3H5v1H2V5H1V2h1z') + box(2, 2, 3, 3, '#735568'));
    return at(1, 51, wheel(0) + wheel(10) +
      path('#c83948', 'M3 5h1V4h1V3h1V1h7v3h1v2h-1V5h-1V3h-1v1h-1v1H9v1H3z') +
      path(ink, 'M4 0h4v1H4zM12 -2h3v1h-2v2h-1zM7 4h2v2H7z') +
      box(14, 0, 3, 2, '#c88753'));
  }

  // Keep the little things people mention in their replies on their own steps.
  function belongings(number) {
    switch (number) {
      case 1:
        return repeat(2, i => at(1 + i * 5, 54 - i,
          path(ink, 'M0 0h3v3h2v3H0z') + path('#cb6644', 'M0 1h2v2h2v2H0z') +
          box(1, 2, 2, 1, cream))) + flowers(22, 50, '#ed565d');
      case 2:
        return bicycle();
      case 3:
        return at(23, 48, box(3, 4, 2, 7, ink) + box(0, 1, 7, 6, '#963a4e') +
          box(1, 2, 5, 1, ink) + box(1, -1, 5, 3, cream) + box(4, -1, 2, 1, '#d75a56'));
      case 4:
        return at(22, 44,
          path(ink, 'M0 7h1V5h1V4H1V0h1v1h3V0h1v4H5v1h1v1h2V3h1v4H7v1H0z') +
          path(gold, 'M2 2h1v1H2zM4 2h1v1H4z') + box(2, 4, 3, 1, '#ef7360'));
      case 5:
        return path(ink, 'M2 25h5v1h5v1h8v-1h5v-1h5v1h-4v1h-5v1H11v-1H6v-1H2z') +
          ['#dc3954', '#33775c', gold, '#2b7e67', '#ec635b'].map((color, i) =>
            at(4 + i * 5, 26 + Math.min(i, 4 - i), path(color, 'M0 0h4v2H3v2H1V2H0z'))).join('');
      case 6:
        return at(22, 43, box(0, 0, 8, 11, '#7b4858') + box(1, 1, 6, 9, cream) +
          path('#665770', 'M2 3h4v1H2zM2 5h3v1H2zM2 7h4v1H2z') + box(3, 0, 2, 2, '#e95c49'));
      case 7:
        return at(2, 49, box(0, 0, 8, 6, ink) + box(1, 1, 6, 4, '#e66b4b') +
          box(1, 1, 3, 3, '#594055') + box(5, 1, 2, 1, gold) + box(5, 3, 1, 1, cream));
      case 8:
        return flowers(1, 51, '#fff3af') + flowers(22, 51, '#f76c71') +
          path('#7199b0', 'M11 54h1v2h-1zM12 56h2v1h-2z');
      case 9:
        return box(8, 40, 16, 5, ink) + box(9, 41, 14, 3, cream) +
          path(ink, 'M10 41h1v2h-1zM12 41h1v2h-1zM16 41h1v2h-1zM18 41h1v2h-1zM20 41h1v2h-1z') +
          path(ink, 'M4 48h2v-5h5v2H7v5H4z');
      case 10:
        return at(21, 49, box(0, 4, 10, 1, ink) +
          path('#ec6951', 'M1 1h3v3H1zM0 1h1v2H0z') +
          path('#5b99ac', 'M6 1h3v3H6zM9 1h1v2H9z') +
          path(cream, 'M2 -1h1v1H2zM1 -3h1v2H1zM7 -2h1v2H7zM8 -3h1v1H8z'));
      case 11:
        return path('#316057', 'M28 58V47h-2v-7h2v-7h2v8h-2v5h2v12z') +
          [0, 1, 2, 3].map(i => at(25 - i % 2, 33 + i * 6,
            path('#488161', 'M0 3h3v2H1V4H0zM5 2h2v2H5z') +
            path('#c33255', 'M2 0h3v1h1v2H5v1H2z') + box(2, 0, 2, 2, '#ff8177'))).join('') +
          flowers(1, 51, '#e94766');
    }
  }

  function cottage(number) {
    const [eaves, kind, pot, plaster, shade, tile, paint, detail] = cottages[number - 1];
    const low = kind === 'hip';
    const garden = path('#305767', 'M0 57V42h2v-3h4v2h2v4h17v-6h2v-2h3v4h2v16z') +
      path('#679369', 'M0 48v-5h2v-3h2v5H3v3zM28 46v-7h2v3h2v3h-2v1z');
    const walls = box(2, eaves, 28, 59 - eaves, ink) + box(3, eaves, 26, 58 - eaves, plaster) +
      box(26, eaves, 3, 58 - eaves, shade) + box(3, eaves, 1, 57 - eaves, cream) +
      path(shade, 'M4 53h4v1H4zM5 55h2v1H5zM22 54h3v1h-3zM23 56h5v1h-5zM3 57h26v1H3z');
    const top = at(0, eaves,
      chimney(pot, [1, 5, 8, 10].includes(number)) + roof(number, kind, plaster, tile));
    const inset = eaves >= 31 ? 3 : 5;
    const upstairs = low ?
      box(10, 36, 12, 4, ink) + repeat(3, i => box(11 + i * 3, 37, 2, 2, 'var(--dw-glass)')) :
      sash(inset, eaves + 2, number === 8) + sash(25 - inset, eaves + 2, number === 8);
    const kitchen = x => low ? sash(x, 39, false, 12) : sash(x, 44);
    const downstairs = (number === 9 ? '' : kitchen(3)) + (number === 6 ? '' : kitchen(22)) +
      frontDoor(number, paint);
    const occupied = `<g class="dwLit">
      ${at(number === 3 ? 26 : 16, eaves - 21, path(ink, 'M-1 -4h3v3h3v3H2v3h-3V2h-3v-3h3z') + glint(0, 0))}
      ${path('#ffe897', 'M10 58h12v1H10zM8 60h16v1H8zM11 75h10v1H11zM8 78h8v1H8zM16 80h7v1h-7zM13 84h7v1h-7z')}
      ${glint(17, 78)}
    </g>`;
    const art = garden + walls + top + upstairs + downstairs + belongings(number) + occupied;
    const label = hearing ? 'Read the reply from' : 'Ring the bell at';
    return `<button type="button" class="dwHouse" data-act="${action}" data-val="${number}" aria-pressed="false" aria-label="${label} ${number} Lantern Row, ${detail}" aria-controls="${hearing ? 'doorsay' : 'tenant'}">${svg(32, art)}<span class="dwNumber">${number}</span></button>`;
  }

  const shore = east => `<span class="dwShore">${waterfront(east)}${repeat(east ? 5 : 6, i => cottage(i + (east ? 7 : 1)))}</span>`;
  return `<span class="dwScene" role="group" aria-label="Lantern Row at sunset"><span class="dwStreet">${shore(false)}${shore(true)}</span></span>`;
}
