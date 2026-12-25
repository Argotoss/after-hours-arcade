/* Three small screen prints. All paths are local to the SVG, including the paper grain. */
function runMotif(mood) {
  const pine = '#132e2b', paper = '#fff1d2';
  const sky = mood === 'rush' ? '#ff744f' : mood === 'puzzle' ? '#ffcd67' : '#a8d7b4';
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const cut = (d, fill = pine) => `<path fill="${fill}" d="${d}"/>`;
  const line = (d, stroke = pine, width = 1.5) =>
    `<path fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" d="${d}"/>`;
  const disc = (x, y, r, fill = paper) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const star = (x, y, size, fill = paper) =>
    `<g transform="translate(${x} ${y}) scale(${size / 10})">` +
    cut('M0-12Q1-2 9 0Q1 1 0 12Q-1 1-9 0Q-1-2 0-12Z', fill) + '</g>';
  const tint = (opacity, body) => `<g opacity="${opacity}">${body}</g>`;
  // Staggered rows of dots fade toward one edge of the printed shadow.
  const screen = (x, y, cols, rows, color) => tint(.44, repeat(rows, row => {
    const diameter = (.6 + 1.3 * row / rows).toFixed(2);
    return `<path d="M${x + (row % 2) * 1.5} ${y + row * 3}h${cols * 3 - 1}" ` +
      `stroke="${color}" stroke-width="${diameter}" stroke-dasharray=".01 2.99" stroke-linecap="round"/>`;
  }));

  // Use two single paths for the flecks, with the same registration on every redraw.
  let seed = 801;
  const rand = limit => ((seed = (seed * 16807) % 2147483647) % limit);
  const flecks = color => tint(0.19, cut(repeat(340, () =>
    `M${rand(2400) / 10} ${rand(1400) / 10}l${(rand(10) + 3) / 10} -.2-.2 .${rand(5) + 4}h-.5Z`), color));

  function coast() {
    return (
      disc(73, 51, 32) +
      screen(51, 57, 14, 5, sky) +
      tint(.28, cut('M43 40h21l-4 2H43zM70 68h36v2H67zM49 73h43l-3 2H51z', sky)) +
      star(22, 23, 5) + star(105, 13, 3, pine) + star(189, 26, 7) + star(214, 47, 3, pine) +
      disc(42, 13, 1.2) + disc(120, 32, 1.3) + disc(204, 14, 1.4) +
      cut('M-3 39l26-1 6 2h13l8 2H-3zM174 51l37-2 7 2 25-1v4h-63z', paper) +
      cut('M51 46q7 0 10 3 2-5 11-7-8 4-10 11-5-5-11-7zM75 36q5 0 7 2 3-4 9-4-6 2-9 7-2-3-7-5z') +
      // Headlands and a little lighthouse.
      tint(.35, cut('M-2 64l33 5 35 13 14 1 16 6H-2zM164 90l23-9 11-2 21-14 23-5v31z')) +
      cut('M0 56l10 5 8 10 15 1 6 7 15 4 9 7H0zM188 90l13-6 8-1 12-10 19-4v24z') +
      cut('M23 74l3-20h7l3 22zM24 55v-3h11v3zM25 47l4-4 5 4z') +
      cut('M26 48h7v4h-7zM28 56h2l-1 14h-3z', paper) +
      line('M26 48v4m7-4v4M29.5 43v-3', pine, 1.2) +
      // The two edges of the swell cross just below the keel.
      cut('M0 89h240v51H0z', paper) +
      cut('M0 91h240v5Q188 91 146 99T45 97Q17 94 0 99Z', sky) +
      cut('M0 99Q33 90 81 101T173 101Q210 90 240 95V140H0Z') +
      cut('M0 112q25-9 56-3t60 2q-29 7-59 2t-57 2zM155 118q37-15 85-12v5q-32-3-85 7zM23 131q38-14 84-5t79-1q-33 13-84 5t-79 1z', sky) +
      line('M45 94h22m8 0h19M53 98h29m-19 4h16m-28 4h21m3 0h9m-19 10h10m-16 5h24m-66-1h12m158-17h13m7 17h27m-125-3h13m60 17h21', paper, 1.7) +
      // Curved sail panels taper into the masthead.
      cut('M142 20Q131 60 94 88Q114 84 142 90Z') +
      cut('M137 39Q127 67 106 81L137 72Z', paper) +
      cut('M149 30Q181 57 185 87L149 91Z') +
      cut('M150 35Q164 52 166 75L150 82Z', paper) +
      cut('M149 85l24-10 1 3-25 9z', sky) +
      line('M145 17v81', pine, 2.4) +
      cut('M145 17q-9-5-23 0l6 3-5 5q12-5 22-1z') +
      cut('M89 93Q137 99 191 91L175 105H106Z') +
      cut('M98 97Q138 101 183 95l-4 3q-39 6-76 2zM86 105q38 5 108-2-36 10-108 2z', paper)
    );
  }

  function labyrinth() {
    // One continuous run of treads, with the second flight suspended upside down.
    const flight = cut('M0 64V48' + 'h8v-6'.repeat(8) + 'h20v16L20 64Z') +
      repeat(8, i => {
        const x = i * 8, y = 48 - i * 6;
        return cut(`M${x} ${y}l-14-6h8l14 6z`, paper) +
          cut(`M${x} ${y}l-14-6v6l14 6z`, sky) +
          line(`M${x} ${y}l-14-6`, pine, .9);
      }) + cut('M64 0L50-6h20l14 6Z', paper);
    return (
      star(22, 38, 6, pine) + star(67, 16, 5) + star(174, 28, 4, pine) +
      star(208, 96, 7) + star(185, 87, 3, pine) + star(13, 69, 3) +
      disc(38, 18, 1.8) + disc(186, 15, 2) + disc(59, 64, 1.5, pine) +
      tint(.35, line('M-5 116h50m-28 7h52m116-14h57m-44 6h44M8 58h30m161 20h60', pine, 1)) +
      '<g transform="translate(226 13) rotate(180) translate(0 -64)">' + flight + '</g>' +
      // Stone arch with a midnight opening and a stepped shadow.
      cut('M77 106V52a39 39 0 0 1 61-32Q168 36 168 60v54l-14 8z') +
      cut('M77 106V51a39 39 0 0 1 78 0v55z', paper) +
      screen(157, 55, 3, 14, sky) +
      cut('M88 105V52a28 28 0 0 1 56 0v53z') +
      line('M82 89V52a34 34 0 0 1 68 0v35', sky, 1.4) +
      cut('M73 105l14-7h57l25 12v30H73z') +
      cut('M6 140l67-35h33l-41 35zM137 101h31l72 39h-42z', paper) +
      cut('M163 110h12l57 30h-12zM18 140l58-30h12l-54 30z') +
      '<g transform="translate(17 70)">' + flight + '</g>' +
      // The stair at the threshold widens toward the viewer.
      cut('M107 74h18l61 66H46Z', paper) +
      repeat(8, i => {
        const y = 76 + 3 * i + .68 * i * i, half = 9 + .94 * (y - 74);
        const rise = 1.6 + i * .85;
        return cut(`M${116 - half} ${y}h${half * 2}l${rise} ${rise}H${116 - half - rise}Z`);
      }) +
      cut('M88 55Q115 26 144 55Q116 82 88 55Z', paper) +
      disc(116, 55, 12, sky) + disc(116, 55, 8, pine) + star(119, 52, 4) +
      line('M116 31v6m-11-3 2 5m18 0 2-5m-29 7 3 3m30 0 3-3', paper, 1.8) +
      // A matched pair of levitating stones.
      disc(46, 45, 10, pine) + cut('M38 51A10 10 0 0 1 52 37Q51 49 38 51Z', paper) +
      disc(181, 101, 9, pine) + cut('M174 107A9 9 0 0 1 187 94Q186 105 174 107Z', paper) +
      cut('M169 115l18-1 8 4h-18Z')
    );
  }

  function comet() {
    return (
      // Cold stars, a distant planet and its thin edge-on rings.
      star(27, 31, 8) + star(52, 15, 3, pine) + star(75, 38, 4) +
      star(215, 21, 5, pine) + star(227, 70, 7) + star(135, 120, 6, pine) +
      star(113, 130, 3) + disc(9, 55, 1.8, pine) + disc(41, 47, 1.6) +
      disc(186, 12, 1.4) + disc(214, 51, 1.9) + disc(159, 102, 1.6, pine) +
      '<g transform="rotate(-21 200 112)">' +
        disc(200, 112, 14, pine) +
        cut('M187 116a14 14 0 0 1 24-13q-16-2-24 13Z', paper) +
        cut('M186 110Q200 114 214 110v7q-14 4-28 0Z', sky) +
        cut('M186 108C167 111 173 114 200 114S233 111 214 108C246 111 234 117 200 117S154 111 186 108Z', paper) +
      '</g>' +
      '<g transform="translate(154 54) rotate(-26)">' +
        // Isolated slivers echo the angle of the large streak.
        cut('M-196-38l90-4-15 4zM-106-34l79-5-26 5zM-128 36l108 3-81 1zM-92 46l44 1-66 3z', paper) +
        cut('M-186-30l94-4-24 4zM-73-45l50-2-12 2zM-123 32l42 1-64 2zM-71 43l55-1-26 3z') +
        cut('M37-9l32-2-27 5zM42 4l51 3-47 1zM32 20l22 10-26-6zM22-31l15-12-10 15z', paper) +
        // The tail is cut from three nested, uneven shapes. Its tips bleed off the ticket.
        cut('M-223-9L-91-21l-25-5 75-1-14-5L-2-35C20-36 37-21 37 0S19 37-3 35L-85 28l26-4-117-6 28-5-85-7 121-9z') +
        cut('M-188-12L-70-17l-15-5 60 2Q-8-32 10-25C33-15 31 16 11 25Q-1 30-28 23l-81-4 30-5-96-9 102-4-24-5z', paper) +
        screen(-89, -17, 18, 3, sky) +
        cut('M-129-9l98-3Q-9-24 4-17C25-8 19 18-3 19l-59-5 22-4-67-4 60-7z', sky) +
        cut('M-63-4l33-1-8-3 36-4 1 24-40-4 16-3-60-3z') +
        disc(0, 0, 16, pine) +
        cut('M-33 0Q-5-3-4-6L0-21Q2-3 6-3L20 0Q4 2 3 6L0 21Q-2 4-6 3Z', paper) +
        cut('M-182 1l48-4-14 3zM-108 9l42-3-23 4zM-92-11l20 1-26 2z', pine) +
        line('M-38-30l14-1m-20 58 26 3', sky, 1.4) +
      '</g>'
    );
  }

  const scene = mood === 'rush' ? comet() : mood === 'puzzle' ? labyrinth() : coast();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice" overflow="hidden" aria-hidden="true" focusable="false">` +
    `<rect width="240" height="140" fill="${sky}"/>` + scene + flecks(pine) + flecks(paper) + '</svg>';
}
