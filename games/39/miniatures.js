// Tabletop Tempest — small painted pieces in board coordinates.
(() => {
  "use strict";

  const ink = "#16283e", gold = "#e6a439", lightGold = "#ffe585";
  const path = d => new Path2D(d);
  const paint = (c, p, color, edge, width = 1) => {
    if (color) {
      c.fillStyle = color;
      c.fill(p);
    }
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke(p);
    }
  };
  function wash(c, x, y, X, Y, ...colors) {
    const g = c.createLinearGradient(x, y, X, Y);
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s));
    return g;
  }
  function oval(c, x, y, rx, ry, color, stroke, w = 1, start = 0, end = Math.PI * 2) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, start, end);
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }
  const gleam = path("M0 -1 Q.1 -.14 .77 0 Q.1 .11 0 1 Q-.1 .11 -.77 0 Q-.1 -.14 0 -1Z");
  function star(c, x, y, r, color, border) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    paint(c, gleam, color, border, .85 / r);
    c.restore();
  }

  // The gold rail, strakes and transom follow the same pointed sheer line.
  const keel = path("M-24 -7C-12 -12 11 -12 28 0C18 10 -4 15 -23 9Q-26 3 -24 -7Z");
  const deck = path("M-23.7 -7.6C-11 -12.6 12 -11.7 28 -.3C12 10.1 -10 12.3 -23.6 7.3Q-25.3 0 -23.7 -7.6Z");
  const planks = path("M-24 -5L22 -5M-24 -2L25 -2M-24 1H27M-24 4H23M-24 7H14M-17 1V4M15 -2V1M8 4V7");
  const grainLines = path("M-11 7.7Q-5 7 3 7.5M4 5.2Q8 5.9 13 5M8 3Q13 2.4 18.5 2.7M-19 -6.5L-9 -7M13.5 -4L18 -3.4");
  const rail = path("M-22.1 -6.5C-10 -10.6 10 -10.6 24.8 -.4C10 8 -8 10.4 -22 6Q-23.4 0 -22.1 -6.5Z");
  const cockpit = path("M-20.4 -4.7Q-12 -7.4 -3 -5L-2 5Q-11 7.5 -20.4 4.7Q-21.7 0 -20.4 -4.7Z");
  const seat = path("M-17.8 -5.8L-14.4 -6.2L-14.1 6.1L-17.5 5.7Z");
  const side = path("M-22.4 8.3Q-4 14.2 16.8 5.5Q-3.1 15.3 -22.2 9.2Z");
  const railLight = path("M-22.3 -6.9Q-14 -9.7 -7 -9.45M-22.6 5.9Q-23.5 1 -22.7 -4.7M-9.2 8.7Q4.2 9 15.6 4.7");
  const tiller = path("M-23 0L-13 1.8");
  const mast = path("M3 2.3L2.5 -24");
  const sprit = path("M17 0L29 -.3");
  const stays = path("M-22 -4L2.65 -18.5L26.5 -.3");

  // Local origin is the sail head. Shearing around the luff lets the clew
  // travel with the helm while both attachments stay on the spar.
  const main = path("M-.7 0C-6 3.2 -16.7 5.7 -23 20Q-11.8 24.8 -.6 18.3Q-1.9 9 -.7 0Z");
  const boom = path("M-23.8 20.2L.5 18.2");
  const mainShade = path("M-23 20Q-11.5 21.3 -5.4 15Q-2.6 10.5 -.7 0L1 21L-20 25Z");
  const mainLight = path("M-21.1 17.9Q-13.5 5.9 -2.2 2.1Q-9 10 -21.1 17.9Z");
  const mainHem = path("M-24.5 16.5Q-12.5 22 -1 15.8L1 20L-12 25L-25 21Z");
  const seams = path("M-19.8 13.9Q-11.6 17.8 -.8 12.6M-12.3 6.5Q-7.8 9.2 -1.1 6.6");
  const mainThread = path("M-21.8 18.5Q-12.3 22.8 -2.1 17.7M-2.4 2Q-3.3 9.7 -2.1 15.6");
  const jib = path("M4.6 -14.8Q15.3 -10.4 23.3 -.5Q14.3 4.8 5.2 1.6Q7.1 -5.1 4.6 -14.8Z");
  const jibFold = path("M4.6 -14.8Q11.4 -3.4 22 -.6Q14 4.3 5.2 1.6Q7.1 -5.1 4.6 -14.8Z");
  const jibHem = path("M5.5 -.9Q13 1.5 21.6 -1.8L23.3 -.5Q14.3 4.8 5.2 1.6Z");
  const jibSeam = path("M6 -6.2Q11 -3 18.8 -5.1");
  const jibLight = path("M6.5 -12.7Q15 -8.7 20.8 -2.2Q13 -6.4 6.5 -12.7Z");

  window.paintSkiff = function paintSkiff(ctx, b, ai, t) {
    const c = ctx;
    const trim = b.trim || 0, speed = (b.v || 0) / 180;
    const hit = Math.max(0, b.hit || 0) * 2;
    const phase = 7.1 * t + speed * .7 + (ai ? 2 : 0);
    const flutter = Math.sin(phase), wind = b.fast ? 1 : speed;
    const edging = ai ? "#ffd485" : gold;
    const silk = ai ? "#ed4531" : "#057de5";
    const spar = ai ? "#994027" : "#9c5825";
    c.save();
    c.lineJoin = c.lineCap = "round";
    c.translate(b.x + hit * Math.sin(56 * t), b.y + hit * Math.cos(47 * t));
    c.save();
    c.translate(1.7, 3.4);
    c.rotate(b.a);
    paint(c, keel, "rgba(12,28,47,.26)", "rgba(16,26,52,.11)", 3);
    c.restore();
    c.rotate(b.a);
    paint(c, keel, ai ? "#9a3426" : "#184674", ink, 2);
    paint(c, side, lightGold);
    paint(c, deck, wash(c, 0, -10, 0, 10, "#e29c48", "#fff1bd", "#d58239"), ink, 1.55);
    c.save();
    c.clip(rail);
    paint(c, planks, null, "rgba(116,58,27,.44)", .62);
    paint(c, grainLines, null, "#ffecab", .73);
    paint(c, cockpit, "#713c2c", "#442732", 1.2);
    paint(c, seat, "#f5bd68", "#492b2b", .9);
    paint(c, tiller, null, ink, 2.1);
    paint(c, tiller, null, "#cc7833", .97);
    c.translate(4, -12.7);
    c.transform(1, -.28 * trim, 0, 1, 0, 0);
    paint(c, main, "rgba(42,32,51,.31)");
    c.restore();
    paint(c, rail, null, "#884d29", 1.25);
    paint(c, rail, null, hit > .2 ? "#fffbe9" : lightGold, .72);
    paint(c, railLight, null, "#fff3c8", .92);
    oval(c, -22.95, 0, 1.31, 1.31, gold, ink, .84);
    oval(c, -22.95, -.34, .6, .5, "#fff4bf");
    paint(c, sprit, null, ink, 2.8);
    paint(c, sprit, null, gold, 1.25);
    paint(c, stays, null, "rgba(29,35,48,.85)", .86);
    paint(c, mast, null, ink, 3.4);
    paint(c, mast, null, "#cc7833", 1.8);
    paint(c, mast, null, lightGold, .64);

    // A small staysail leaves the tip of the bow and its gold cap exposed.
    paint(c, jib, ai
      ? wash(c, 10, -12, 12, 3, "#ff9360", "#ee462b", "#bb2324")
      : wash(c, 10, -12, 12, 3, "#fffefa", "#fff4d9", "#d8c5a5"));
    paint(c, jibFold, ai ? "#a926294d" : "#a6979b44");
    paint(c, jibLight, ai ? "#ffb783a8" : "#ffffffec");
    paint(c, jibHem, edging);
    paint(c, jibSeam, null, ai ? "#89212b88" : "#a3774677", .65);
    paint(c, jib, null, ink, 1.42);

    c.save();
    const unfurl = b.sail || 1;
    c.translate(2.4, -16.3 + (1 - unfurl) * 18);
    c.scale(1, unfurl);
    c.transform(1 - .05 * Math.abs(trim), -.29 * trim + flutter * .025, 0, 1, 0, 0);
    paint(c, boom, null, ink, 2.65);
    paint(c, boom, null, spar, 1.25);
    paint(c, main, ai
      ? wash(c, -14, 5, -6, 22, "#ff9660", "#f4492e", "#c42122")
      : wash(c, -12, 5, -6, 22, "#fffdee", "#fff9e7", "#e7cda5"));
    c.save();
    c.clip(main);
    paint(c, mainLight, ai ? "#ffb47c9c" : "#ffffff");
    paint(c, mainShade, ai ? "#8f133049" : "#92747433");
    paint(c, seams, null, ai ? "#8d1d2888" : "#af866e88", .7);
    paint(c, mainHem, edging);
    paint(c, mainThread, null, "#fff8d5d9", .74);
    c.restore();
    paint(c, main, null, ink, 1.6);
    star(c, -8.7, 11.6, 4.35, ai ? "#fff6cb" : "#1078be", ai ? "#a52123" : "#164067");
    oval(c, -8.7, 11.6, .88, .88, lightGold);
    c.restore();

    // Swallowtail, with a folded fly and a brass masthead.
    c.save();
    c.translate(2.4, -23.6);
    c.scale(1 + .12 * wind, 1);
    const wave = flutter * (1.25 - .4 * wind);
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-5.3, -2.7, -9.1, 1.5, -17.2, -1.1 + wave);
    c.lineTo(-13.1, 3.1 + wave);
    c.lineTo(-17.7, 6.8 + wave);
    c.bezierCurveTo(-10.2, 9.3 + wave, -6.6, 4.2, 0, 6.6);
    c.closePath();
    c.fillStyle = wash(c, 0, 0, -16, 5, ai ? "#ff8254" : "#4ddfff", silk, ai ? "#ac1528" : "#0345b3");
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 1.46;
    c.stroke();
    c.beginPath();
    c.moveTo(-1.6, .8);
    c.quadraticCurveTo(-5.6, -.55, -12.7, 1.1 + wave * .6);
    c.strokeStyle = "#fff4cda6";
    c.lineWidth = .84;
    c.stroke();
    star(c, -5.6, 3.06, 2.55, "#fffddf");
    oval(c, 0, -.45, 1.8, 1.8, lightGold, ink, 1);
    c.restore();
    if (b.fast || hit > 0) {
      star(c, 25, -.4, 2.65 + .9 * flutter + hit, "#fffcdc");
    }
    c.restore();
  };

  const cube = path("M-19.7 -8.3Q-19.8 -10 -17.9 -10.8L-12.5 -13.4L-11.2 -13.5L-9.7 -14.8L-2 -18.6Q-.2 -19.5 1.9 -18.6L10.8 -14.4L12.1 -13.3L13.5 -13.2L18.1 -10.9Q20 -10.1 19.8 -8L19.4 -3.2L19.8 -1.8L19 7.1Q19 9.3 17.3 10.2L10.5 13.7L8.7 14L7.8 15.4L1.8 18.6Q.1 19.8 -2.1 18.6L-17.7 10.2Q-19.4 9.2 -19.2 7.1L-19.6 2.7L-19.2 1.4Z");
  const rightFace = path("M0 .6L20.4 -9.8L20 11L0 21Z");
  const top = path("M-20.1 -9.4L-.2 -19.9L20.4 -9.6L1.4 .3Q0 1 -1.5 .4Z");
  const facets = path("M-19.4 3L-11.4 12.7L-6.1 13.1L.1 19.5L-19.5 11ZM1 17.9L10.3 9.1L14.2 8.2L19.6 1.6L19.5 11Z");
  const frosting = path("M-17.4 -8.9L-1.2 -.1Q.1 .4 1.7 -.3L17.8 -8.7M-.2 1.1L-.1 15.8M-18.1 -6.3L-17.7 2");
  const crust = path("M-19.4 -8.4L-.2 1.8L19.3 -8.5M1.1 1.8L.9 16.8");
  const glint = path("M-14 -10.7L-1.4 -16.9Q0 -17.6 1.6 -16.8L8 -13.8");
  const chips = path("M-15.5 -6.6L-13.2 -6.9L-12.8 -5.3L-14.5 -4.7ZM-5.8 -.9L-3.5 -2.1L-2.7 -.2L-4.1 .7ZM4.3 -.5L6.9 -3.5L8.2 -2.2L6.2 -.3ZM14 -5.6L15.6 -7.7L17 -6.5L15.4 -4.7ZM13.6 8.7L14.9 6.3L16.3 7L15.7 8.4Z");

  // Pre-paint scattered facets as reusable paths. Their positions stay fixed
  // on the faces, even as the pieces bob independently.
  function crystals(seed) {
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    const groups = [new Path2D(), new Path2D(), new Path2D()];
    for (let face = 0; face < 3; face++) {
      for (let i = 0; i < 32; i++) {
        const u = .07 + .86 * rand(), v = .07 + .86 * rand();
        const x = face === 0 ? 18 * (u + v - 1) : face === 1 ? -19 + 18 * u : .7 + 18 * u;
        const y = face === 0 ? -9 + 8.8 * (v - u) : (face === 1 ? -8 + 9.6 * u : 1 - 9.6 * u) + 16 * v;
        const r = .31 + .92 * rand() ** 2;
        const p = groups[i % 3];
        p.moveTo(x - r, y);
        p.lineTo(x + r * .18, y - .78 * r);
        p.lineTo(x + r, y + .14 * r);
        p.lineTo(x - .24 * r, y + r);
        p.closePath();
      }
    }
    return groups;
  }
  const grains = [crystals(187), crystals(829), crystals(521)];
  window.paintSugar = function paintSugar(ctx, x, y, index, t) {
    const c = ctx, phase = index * 2.39996, bob = Math.sin(2.28 * t + phase);
    const ripple = Math.sin(1.94 * t + phase);
    c.save();
    c.translate(x, y);
    c.lineJoin = c.lineCap = "round";
    oval(c, 1.6, 11.5, 21.8, 9.5, "rgba(19,33,66,.19)");
    oval(c, 1, 11, 18, 8.2, "rgba(19,33,66,.24)");
    oval(c, 0, 10, 25.5 + ripple * 1.8, 10 + ripple, null, "#befff7a1", 1.25, 2, 3.78);
    oval(c, 0, 10, 24 - ripple, 10.2, null, "#fffbdbbf", 1.2, -.51, .95);
    oval(c, -1, 11, 27 + ripple, 12, null, "#bffdf080", .92, .96, 1.86);
    c.save();
    c.translate(0, -1.3 + 1.45 * bob);
    c.rotate(.071 * Math.sin(phase) + .032 * ripple);
    paint(c, cube, wash(c, -6, -6, -12, 16, "#fffff2", "#fcf4e3", "#b4e1df"));
    c.save();
    c.clip(cube);
    paint(c, rightFace, wash(c, 9, -8, 13, 17, "#e2f5ff", "#c8d6ed", "#94b6d2"));
    paint(c, facets, "#78a2c83d");
    paint(c, top, wash(c, 2, -18, 2, 0, "#fffbdf", "#ffffff", "#fffef8"));
    paint(c, crust, null, "#6a80ac63", .95);
    paint(c, frosting, null, "#fffff7", 1.64);
    paint(c, chips, "#fffef3", "#cadae691", .5);
    paint(c, glint, null, "#ffffff", 2);
    const grain = grains[Math.abs(index) % 3];
    paint(c, grain[0], "#7897be55");
    paint(c, grain[1], "#edbf7f52");
    paint(c, grain[2], "#ffffffeb");
    c.restore();
    paint(c, cube, null, "#253550", 1.72);
    star(c, -10.6, -13.9, 3.65 + 1.25 * Math.sin(t * 3.9 + phase), "#fff", "#fff9c9");
    star(c, 12.8, .2, 2.56 - 1.2 * ripple, "#ffffff");
    c.restore();
    oval(c, -.2, 9.5, 21.5, 8.6 + bob, null, "#eefff8c7", 1.15, 2.22, 2.82);
    oval(c, 0, 10.6, 20.7, 8 + bob, null, "#bdfbf0bd", 1.1, .34, .82);
    c.restore();
  };
})();
