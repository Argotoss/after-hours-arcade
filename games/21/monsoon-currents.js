/* Salt & Silk · Weather engravings in the chart's 1000 × 760 coordinate space. */
(() => {
  'use strict';

  // Static plates change with the tide. Keep wind and rain out of the sea names.
  const ripple = `<path stroke="#225c62" d="M-39 3q11 2 21-1 7 3 18 2m5-5q10 3 19 0l11 1M-15 10h13m6-1h5"/>
    <path stroke="#f8f6cd" stroke-width="2" d="M-26 0l8-2 7 2M0 6h12m4 0h3"/>
    <path fill="#fff9d6" d="M3-16l1.5 7L10-7 4.5-6 3 1 1-6l-5-1 5-2Z"/>`;
  const gust = `<path stroke="#215761" stroke-width="1.6" d="M-63 7C-26 10-10-6 25-6c19 0 18-17 6-16-8 1-9 10-1 10
    M-40 11C-6 8 2-1 41-1q11 0 18-5M-31-1q11 0 28-6m-43 8h7M3 9q13-5 24-4c15 1 11 13 3 11-4-1-3-5-1-5"/>
    <path stroke="#f3f2d1" stroke-width="2" d="M-51 5C-21 4-2-9 23-9M-14 9Q9 1 26 2m6 0h10"/>`;
  const rain = `<path fill="#1e4656" fill-opacity=".52" d="M-77-3q15-9 30-7 13-13 34-8 20-16 45-3 15-2 26 8l24 2Q19 3-77-3Z"/>
    <path stroke="#183e50" stroke-width="1.7" d="M-75-3q17-9 30-6 10-12 33-8 17-17 42-4 18-2 30 9l21 1
    M-57 2Q3 3 67-6m-90-4q12-5 20-1 17-9 34-4M-32-4l59-3m9-1 12-1"/>
    <path stroke="#dfebd3" stroke-width="1.6" d="M-43-10q10-9 30-6 17-14 35-6M-6-4l35-2"/>
    <path stroke="#1b4658" stroke-width="1.5" d="M-45 7l-6 9m15-10-15 23m22-22-9 14m18-15-19 30m27-30-10 15m20-16-19 30M6 4l-9 14M15 3-4 32M23 2l-8 12M32 1 14 29M41 0 28 20M50-1 39 16M59-2l-6 9"/>
    <path stroke="#e2ead0" d="M-24 8l-11 17M3 4l-13 20M28 2 17 19M46 0l-7 11"/>`;
  const light = `<path fill="#fff3ba" fill-opacity=".32" d="M-24-15l-29 46 41-46ZM0-15l-20 58 33-58ZM20-15 9 23 30-15Z"/>
    <path stroke="#fff4c2" stroke-width="1.8" d="M-15-12l-23 37M2-8l-9 22M20-12 9 14M-50 30h18m5-2h10m9-4h14"/>
    <path stroke="#295961" stroke-width="1.4" d="M-62-13q16 0 22-6 9-9 25-3m11 0q11-10 24-3 6 4 15 3l18 2M-45-11l23-1m27-3 42-2"/>`;
  const place = (art,x,y,size,angle=0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${art}</g>`;
  const plates = [
    place(ripple,365,187,.86) + place(ripple,633,249,1) + place(ripple,420,519,.78),
    place(gust,366,191,.82,-9) + place(gust,609,248,1.08,-7) +
      place(gust,415,515,.88,-9) + place(gust,688,450,.72,-8),
    place(rain,365,182,.76) + place(rain,612,242,1.05) +
      place(rain,417,514,.86) + place(gust,694,448,.84,-15) + place(gust,909,390,.68,-12),
    place(light,366,184,.8) + place(gust,623,257,.74,4) +
      place(ripple,414,516,.94) + place(light,683,447,1)
  ];

  function current({d,reverse,active}) {
    // drawMap supplies one absolute M … Q … segment per lane.
    const coords = d.match(/[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi)?.map(Number);
    if (coords?.length !== 6 || !coords.every(Number.isFinite)) return '';
    const [ax,ay,cx,cy,bx,by] = coords;
    const ink = active ? '#074c45' : '#155568';
    const foam = active ? '#c8ffdc' : '#d3f5eb';

    // Straddle the midpoint storm icon. Offset along the normal so the selected
    // course can be painted over the lane without bisecting the arrowheads.
    function arrow(t) {
      const u = 1-t;
      const x = u*u*ax + 2*u*t*cx + t*t*bx;
      const y = u*u*ay + 2*u*t*cy + t*t*by;
      const dx = u*(cx-ax) + t*(bx-cx);
      const dy = u*(cy-ay) + t*(by-cy);
      const angle = Math.atan2(dy,dx)*180/Math.PI;
      return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) translate(0 -14) rotate(${reverse ? 180 : 0}) scale(${active ? 1.08 : .94})">
        <path stroke="${foam}" stroke-width="2.4" fill="${ink}" d="M-29 2Q-22 -3 -5 -2L-1 -2 -6 -10 17 0 -6 10 -1 2Q-18 0 -29 2Z"/>
        <path stroke="${ink}" stroke-width="1.6" d="M-25 6q7-3 15-1m-12-10 10-1"/>
        <path stroke="${foam}" stroke-width="1.4" d="M1 0h7"/>
      </g>`;
    }
    return `<g opacity="${active ? 1 : .84}">${arrow(.33)}${arrow(.67)}</g>`;
  }

  window.MonsoonCurrents = function(phase,routes) {
    return `<g pointer-events="none" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g opacity=".76">${plates[phase] || plates[0]}</g>${routes.map(current).join('')}
    </g>`;
  };
})();
