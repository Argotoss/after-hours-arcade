(() => {
  const cache = [];
  const path = (d, fill, stroke, width, opacity = 1) =>
    `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${width}"` : ''} opacity="${opacity}"/>`;
  const line = (d, color, width, opacity) => path(d, 'none', color, width, opacity);
  const dot = (x, y, r, color) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const glow = (d, color, lit) => lit
    ? line(d, color, 6.4, 0.16) + line(d, color, 3.8, 0.32)
    : line(d, color, 4, 0.13);

  // Stamp a ring of petals into one path per paint layer. Templates use
  // absolute M, L, Q and C commands with space-separated coordinate pairs.
  function ring(count, phase, width = 1, length = 1) {
    const axes = Array.from({ length: count }, (_, i) => {
      const a = (phase + 360 * i / count) * Math.PI / 180;
      return [Math.cos(a), Math.sin(a)];
    });
    const round = n => Math.round(n * 10) / 10;
    return d => axes.map(([c, s]) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => {
      x *= width;
      y *= length;
      return round(c * x - s * y) + ' ' + round(s * x + c * y);
    })).join('');
  }

  function starLily(lit) {
    const [rim, tip, petal, silk, shade, pollen] = lit
      ? ['#ff65c5', '#ffe4f6', '#e41b83', '#ff77ae', '#86105f', '#ffdc72']
      : ['#cb568f', '#ee99be', '#822454', '#b34876', '#47143e', '#e3a168'];
    const back = ring(3, 53, lit ? 1 : 0.77, lit ? 1 : 0.94);
    const front = ring(3, -7, lit ? 1 : 0.76, lit ? 1 : 0.93);
    const sepals = back('M0 2C-2 -6 -10 -11 -8 -21C-7 -28 -1 -31 -1 -36C3 -30 11 -26 9 -17C8 -10 3 -5 0 2Z');
    const petals = front('M0 2C-4 -5 -13 -11 -10 -21C-8 -28 -3 -29 2 -36.5C1 -30 12 -25 10 -16C9 -9 3 -5 0 2Z');
    const stamens = ring(6, 14, lit ? 1 : 0.86, lit ? 1 : 0.71);
    return glow(sepals + petals, rim, lit)
      + path(sepals, shade, rim, 1.9)
      + path(back('M-1 -33Q0 -26 -5 -19Q-7 -13 0 -5C1 -15 10 -21 -1 -33Z'), petal)
      + line(back('M-1 -32C4 -23 0 -21 0 -8M-5 -25Q-8 -19 -5 -15'), silk, 1.6)
      + line(back('M-1 -35Q2 -30 5 -27'), tip, 1.5)
      + path(petals, petal, rim, 2)
      + path(front('M1 -33C-1 -26 -12 -22 -7 -14Q-5 -10 0 -6C-4 -19 3 -22 1 -33Z'), silk)
      + path(front('M1 -4C-1 -15 8 -23 3 -30Q15 -17 1 -4Z'), shade)
      + path(front('M0 -3Q-6 -10 -6 -17Q-1 -12 0 -23Q1 -13 6 -17Q5 -10 0 -3Z'), silk)
      + line(front('M-8 -20Q-7 -26 1 -33M0 -7Q-2 -16 1 -25'), tip, 1.45)
      + line(front('M-4 -19L-4.4 -20M3 -15L3.4 -16M-2.5 -13L-3 -14'), shade, 1.9)
      + dot(0, 0, lit ? 7 : 5, shade)
      + line(stamens('M0 0Q-3 -6 0 -11'), pollen, 1.55)
      + path(stamens('M-2.6 -11Q-2 -14 2 -13Q3.5 -11 0 -10Q-2 -9 -2.6 -11Z'), pollen, shade, 0.85)
      + dot(0, 0, lit ? 3.5 : 2.8, lit ? '#fff7ce' : pollen);
  }

  function moonbell(lit) {
    const [rim, light, blue, pool, fold, pollen] = lit
      ? ['#48efff', '#e1ffff', '#0963b8', '#10c9e6', '#092358', '#fff3aa']
      : ['#45a9c5', '#9cdee3', '#164674', '#20809e', '#101f42', '#c4b989'];
    const hem = lit
      ? 'M-33 10Q-26 16 -18 11Q-14 8 -10 12Q0 21 10 12Q14 8 18 11Q26 16 33 10'
      : 'M-33 10Q-27 19 -18 16Q-14 14 -10 18Q0 25 10 18Q14 14 18 16Q27 19 33 10';
    const hood = hem + 'C23 3 24 -4 20 -13C16 -22 9 -26 0 -26C-9 -26 -16 -22 -20 -13C-24 -4 -23 3 -33 10Z';
    const mouth = 'M-33 10C-29 20 -18 25 -10 22Q0 29 10 22C18 25 29 20 33 10Q0 -7 -33 10Z';
    const y = lit ? 34 : 31;
    const skirt = lit ? 10 : 15;
    const rib = `M-2 -25C-13 -18 -7 -3 -16 ${skirt}C-12 -1 -22 -16 -2 -25Z`;
    const side = path('M-4 -24C-22 -18 -15 4 -30 10C-21 13 -17 5 -16 -3Q-15 -18 -4 -24Z', pool)
      + path(rib, rim)
      + line('M-11 -18Q-17 -12 -18 -4', light, 1.65)
      + line('M-22 4L-24 7', light, 1.8);
    return `<g transform="scale(${lit ? 1 : 0.81} 1)">`
      + line('M0 -22Q-3 -34 11 -35', blue, 5)
      + line('M0 -23Q-2 -33 11 -35', rim, 2.2)
      + glow(mouth + hood, rim, lit)
      + path(mouth, fold, rim, 1.8)
      + line('M-29 13Q-22 22 -11 20Q0 26 11 20Q22 22 29 13', blue, 2.6)
      + line(`M0 11V${y}M-6 10Q-6 22 -12 ${y - 6}M6 10Q6 22 12 ${y - 6}`, rim, 1.9)
      + dot(-12, y - 6, 2.7, light) + dot(12, y - 6, 2.7, light)
      + dot(0, y, 3.4, pool) + dot(0, y, 2.35, pollen)
      + path(hood, blue, rim, 2)
      + side + `<g transform="scale(-1 1)">${side}</g>`
      + path(`M0 -23C-8 -17 -6 -1 -13 ${skirt}Q0 ${skirt + 11} 13 ${skirt}C6 -1 8 -17 0 -23Z`, pool)
      + path('M0 -21Q-9 -10 -7 1Q0 12 7 1Q9 -10 0 -21Z', blue)
      + path('M2 -15C-10 -14 -9 3 1 2Q6 2 8 -4C0 1 -6 -9 2 -15ZM5 -12L6 -9L9 -8L6 -7L5 -4L4 -7L1 -8L4 -9Z', light)
      + line(hem, rim, 4, 0.55) + line(hem, light, 1.75)
      + path('M0 -27Q-9 -33 -17 -26Q-11 -27 -8 -22Q-3 -21 0 -25Q3 -21 8 -22Q11 -27 17 -26Q9 -33 0 -27Z', blue, rim, 1.55)
      + line('M-9 -26Q-4 -26 0 -24Q4 -26 9 -26', light, 1.3)
      + '</g>';
  }

  function sunDahlia(lit) {
    const [rim, light, amber, gold, fold, heart] = lit
      ? ['#ffbe32', '#fff6af', '#ed690d', '#ffcf24', '#b93606', '#82220c']
      : ['#dc9036', '#f4c778', '#904216', '#bd701f', '#67250e', '#451711'];
    const spoon = 'M0 -9C-4 -16 -10 -25 -6 -33Q-4 -36.5 0 -36.5Q5 -36.5 7 -32C10 -24 4 -16 0 -9Z';
    const cup = lit
      ? 'M-1 -13C-3 -21 -9 -29 -3 -34Q0 -36 4 -33C-2 -31 3 -23 -1 -13Z'
      : 'M0 -13C-2 -21 -7 -30 -3 -33Q1 -36 4 -31Q-1 -32 0 -13Z';
    const petals = (n, phase, w, h, base, face) => {
      const fan = ring(n, phase, w * (lit ? 1 : 0.82), h * (lit ? 1 : 0.93));
      const edge = fan(spoon);
      return (n === 12 ? glow(edge, rim, lit) : line(edge, fold, 3.8))
        + path(edge, base, rim, 1.65)
        + path(fan(cup), face)
        + path(fan('M0 -14Q5 -25 4 -31Q8 -24 0 -14Z'), fold, null, 0, 0.65)
        + line(fan('M-5 -29Q-5 -35 1 -35'), light, 1.5);
    };
    const beads = ring(8, 16, 1, lit ? 1 : 0.84);
    return petals(12, 0, 1, 1, amber, gold)
      + petals(10, 15, 0.94, 0.76, fold, gold)
      + petals(7, -6, 0.84, 0.53, amber, light)
      + dot(0, 0, lit ? 9 : 8, heart)
      + line(beads('M0 -5.7L0 -6.6'), gold, 3.2)
      + dot(0, 0, 3.8, rim)
      + path('M0 -5Q0 -1 5 0Q1 0 0 5Q0 1 -5 0Q-1 0 0 -5Z', light);
  }

  const species = [starLily, moonbell, sunDahlia];
  window.flora = function (type, lit) {
    const index = +type === 1 ? 1 : +type === 2 ? 2 : 0;
    const key = index + (lit ? 3 : 0);
    if (!cache[key]) {
      cache[key] = '<g transform="translate(50 50)" stroke-linejoin="round" stroke-linecap="round" stroke="none" fill="none">'
        + species[index](!!lit) + '</g>';
    }
    return cache[key];
  };
})();
