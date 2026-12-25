(function () {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI, tilt = .195;
  const colors = ['#39796f', '#385b84', '#c77b32', '#eee0be'];
  const width = 1024, mask = width - 1, surfaces = new WeakMap();
  const tone = new Uint8ClampedArray(1024);
  for (let i = 0; i < tone.length; ++i) {
    tone[i] = i < 215 ? i : 255 - 40 * Math.exp((215 - i) / 40);
  }
  const pigments = [
    [57, 121, 111], [56, 91, 132], [199, 123, 50], [238, 224, 190],
    [201, 119, 78]
  ];
  const minerals = [
    [143, 225, 190], [139, 186, 228], [255, 207, 105], [254, 248, 229],
    [239, 171, 106]
  ];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const byte = x => Math.min(255, Math.max(0, x)) | 0;
  const pack = (r, g, b, shine) => byte(r) | byte(g) << 8 | byte(b) << 16 | byte(shine) << 24;
  function tint(pixel, target, amount) {
    const k = 1 - amount;
    return pack((pixel & 255) * k + target[0] * amount,
      (pixel >> 8 & 255) * k + target[1] * amount,
      (pixel >> 16 & 255) * k + target[2] * amount, pixel >>> 24);
  }
  function generator(seed) {
    let s = ((seed || 0) * 4294967296 | 0) ^ 0x7f4a7c15;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) | 0;
      return (s >>> 0) / 4294967296;
    };
  }

  // All pigment and relief live on one seamless, unrolled circumference.
  // Changing the profile never requires re-making the glaze.
  function noise(field, rows, across, down, strength, random) {
    const grid = new Float32Array(across * (down + 1));
    for (let i = 0; i < grid.length; ++i) grid[i] = (random() * 2 - 1) * strength;
    const line = new Float32Array(across + 1);
    for (let y = 0; y < rows; ++y) {
      const v = y / rows * down, j = Math.floor(v) * across;
      let f = v - Math.floor(v);
      f *= f * (3 - 2 * f);
      for (let k = 0; k < across; ++k)
        line[k] = grid[j + k] * (1 - f) + grid[j + across + k] * f;
      line[across] = line[0];
      for (let x = 0; x < width; ++x) {
        const u = x * across / width, i = u | 0;
        let w = u - i;
        w *= w * (3 - 2 * w);
        field[y * width + x] += line[i] + w * (line[i + 1] - line[i]);
      }
    }
  }
  function pourLine(rows, flow, random) {
    const line = new Float32Array(width);
    const a = random() * TAU, b = random() * TAU;
    for (let x = 0; x < width; ++x) {
      const u = TAU * x / width;
      line[x] = .263 + .039 * Math.cos(3 * u + a) + .018 * Math.sin(7 * u + b)
        + .011 * Math.cos(13 * u - b) + .006 * Math.sin(27 * u + a);
    }
    // Surface tension leaves a round bead at the end of each run.
    for (let n = 0; n < 27; ++n) {
      const center = Math.floor((n + random()) * width / 27);
      const radius = 4 + random() * 13, depth = (.018 + random() ** 2 * .135) * flow;
      for (let j = -36; j <= 36; ++j) {
        const q = j / radius;
        line[(center + j) & mask] += depth / (1 + q * q * (1 + 1.8 * q * q));
      }
    }
    for (let i = 0; i < width; ++i) line[i] *= rows;
    return line;
  }
  function crystals(pixels, rows, line, base, rim, heat, random, reaction) {
    const count = [96, 235, 380][heat] * [.85, 1.4, .72, 2.45][reaction];
    const radiusScale = [1, 1.8, .9, .55][reaction];
    for (let n = 0; n < count; ++n) {
      const x = random() * width | 0;
      const y = Math.floor(n % 3 ? random() * rows * .95 : line[x] + (random() - .5) * 48);
      const r = 1.4 + random() ** 3 * (4 + 2.8 * heat) * radiusScale;
      const color = n % 6 ? minerals[y < line[x] ? rim : base] : [255, 217, 143];
      const angle = random() * TAU, size = Math.ceil(r);
      for (let j = -size; j <= size; ++j) {
        if (y + j < 1 || y + j >= rows - 3) continue;
        for (let i = -size; i <= size; ++i) {
          const d = Math.sqrt(i * i + j * j) / r;
          if (d >= 1) continue;
          const petal = Math.cos(Math.atan2(j, i) * 7 + angle);
          const k = (y + j) * width + ((x + i) & mask);
          const strength = (.26 + .15 * petal + .3 * random()) * (1 - d);
          pixels[k] = tint(pixels[k], color, strength);
        }
      }
    }
  }
  function material(p, h, base, rim, heat) {
    const rows = Math.ceil(h * 1.25), size = width * rows, raw = base === 4;
    const fired = !!p.fired, melted = fired && !raw, layered = base !== rim;
    const random = generator(p.seed), pixels = new Uint32Array(size);
    const character = clamp(Math.floor(p.seed * 4), 0, 3);
    const flow = [.8, 1.17, 1.65][heat] * [1.32, .94, 1.05, .91][character];
    const field = new Float32Array(size), line = pourLine(rows, melted ? flow : .56, random);
    noise(field, rows, 17, 7, .66, random);
    noise(field, rows, 58, melted ? 9 : 31, .48, random);
    noise(field, rows, 181, melted ? 33 : 137, .32, random);
    if (melted) noise(field, rows, 357, 92, .27, random);
    const fireDepth = melted ? [.96, .91, .84][heat] : fired ? [.95, .85, .72][heat] : 1;
    const bloomStrength = [.14, .26, .37][heat];
    const haze = character === 2 ? .35 : .1;
    const phase = random() * TAU, grain = raw ? 12 : melted ? 5 : 8;
    const ripple = new Float32Array(width);
    for (let x = 0; x < width; ++x) {
      const u = x * TAU / width;
      ripple[x] = .68 * Math.sin(2 * u + phase) + .27 * Math.cos(5 * u - phase);
    }
    const ridges = new Float32Array(rows * 4 + 40);
    for (let i = 0; i < ridges.length; ++i) {
      const v = (i - 20) * .25 * h / rows;
      const t = v * .94 + Math.sin(v * .107) * 1.25 + .23 * Math.sin(v * .49);
      ridges[i] = (Math.sin(t) + .38 * Math.sin(t * 2 + .75) + .29 * Math.sin(v * 2.38))
        * (.76 + .21 * Math.cos(v * .29) + .25 * Math.sin(v * .071));
    }
    const relief = raw ? 8.7 : melted ? 2.4 : 4.4;
    for (let y = 0, index = 0; y < rows; ++y) {
      const t = y / rows, drift = Math.sin(t * 17 + phase);
      const heel = clamp((t - .954) * 22, 0, 1);
      for (let x = 0; x < width; ++x, ++index) {
        const n = field[index], grit = random() + random() - 1;
        const ridge = ridges[(y * 4 + 20 + 4 * (ripple[x] * drift + .21 * n)) | 0];
        const delta = line[x] - y + n * (melted ? 5 : 1.8) + grit * .85;
        const id = delta > 0 ? rim : base, pigment = pigments[id], bloom = minerals[id];
        const cloud = melted ? Math.max(0, n + haze) ** 2 * bloomStrength : 0;
        let strength = fireDepth + n * (melted ? .112 : .047) - .24 * heel;
        let fleck = grit * grain + ridge * relief;
        let sheen = 128 + ridge * 19 + grit * 38 + n * 29;
        let reaction = Math.min(.69, cloud);
        if (layered) {
          const d = Math.abs(delta);
          if (d < 21) {
            const bead = 1 / (1 + (delta - 2.8) ** 2 * .52);
            strength -= .34 / (1 + (delta + .9) ** 2 * .37);
            sheen += 87 * bead;
            fleck += (melted ? 29 : 16) * bead;
            reaction += (melted ? .49 : .12) * (1 - d / 21) * (.8 + .45 * n);
          }
        } else if (melted && Math.abs(delta) < 70) {
          reaction += .15 * (1 - Math.abs(delta) / 70) * Math.max(0, n + .66);
        }
        const mineral = random();
        if (mineral < (raw ? .007 : .0035)) {
          strength *= .48 + random() * .28;
          sheen *= .45;
        } else if (mineral > .995) fleck += 22 + random() * (melted ? 73 : 29);
        const k = Math.min(.86, reaction), v = strength * (1 - k);
        pixels[index] = pack(pigment[0] * v + bloom[0] * k + fleck,
          pigment[1] * v + bloom[1] * k + fleck,
          pigment[2] * v + bloom[2] * k + fleck, sheen);
      }
    }
    if (melted) crystals(pixels, rows, line, base, rim, heat, random, character);
    // Iron flecks and pinholes break up the even grain of the wheel-thrown wall.
    const pits = raw ? 690 : melted ? 265 : 380;
    const iron = [47, 22, 16], quartz = [251, 219, 167];
    for (let i = 0; i < pits; ++i) {
      const x = 1 + (random() * (width - 2) | 0);
      const y = 1 + (random() * (rows - 2) | 0);
      const k = y * width + x, strength = .21 + .6 * random();
      pixels[k] = tint(pixels[k], iron, strength);
      pixels[k + 1] = tint(pixels[k + 1], iron, strength * .61);
      pixels[k - width] = tint(pixels[k - width], iron, strength * .28);
      pixels[k + width] = tint(pixels[k + width], quartz, strength * .47);
    }
    return { pixels, rows };
  }
  function ramp(g, stops) {
    for (const [t, color] of stops) g.addColorStop(t, color);
    return g;
  }
  function oval(c, y, r, d, fill) {
    c.beginPath();
    c.ellipse(0, y, r, d, 0, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  }
  function profile(p, t) {
    const n = clamp(t * 60, 0, 60), i = Math.min(59, Math.floor(n));
    return p.r[i] + (p.r[i + 1] - p.r[i]) * (n - i);
  }
  function edge(c, p, h) {
    c.beginPath();
    c.moveTo(p.r[0], 0);
    for (let i = 1; i <= 60; ++i) c.lineTo(p.r[i], i * h / 60);
    c.ellipse(0, h, p.r[60], p.r[60] * tilt, 0, 0, PI);
    for (let i = 59; i >= 0; --i) c.lineTo(-p.r[i], i * h / 60);
    c.closePath();
  }
  function arc(c, y, r, d, start, end, color, thickness) {
    c.beginPath();
    c.ellipse(0, y, r, d, 0, start, end);
    c.strokeStyle = color;
    c.lineWidth = thickness;
    c.stroke();
  }
  function foot(c, p, h, glazed) {
    const r = p.r[60] * .957, d = r * tilt, drop = 7.3;
    c.save();
    c.beginPath();
    c.moveTo(r, h - 7);
    c.lineTo(r, h + drop);
    c.ellipse(0, h + drop, r, d, 0, 0, PI);
    c.lineTo(-r, h - 7);
    c.closePath();
    c.fillStyle = ramp(c.createLinearGradient(-r, 0, r, 0), [
      [0, '#563124'], [.16, glazed ? '#a26540' : '#9a5237'],
      [.32, glazed ? '#c08b61' : '#b86948'], [.58, '#80432d'],
      [.9, '#44271f'], [1, '#744733']
    ]);
    c.fill();
    c.clip();
    arc(c, h + drop, r, d, 0, PI, '#24171194', 3.8);
    arc(c, h + drop - 2.8, r, d, 0, PI, '#ffd8a951', 1.1);
    arc(c, h + 1, r, d, 0, PI, '#311712a6', 3.8);
    c.restore();
  }
  function mouth(c, p, color, glazed, a) {
    const r = p.r[0], d = r * tilt, thickness = clamp(r * .092, 6, 13);
    const inner = r - thickness, depth = d - Math.max(3.6, thickness * .47);
    const glossy = glazed && p.fired;
    c.save();
    c.lineCap = 'round';
    const rimLight = ramp(c.createLinearGradient(-r, 0, r, 0), [
      [0, '#ffd59f5c'], [.08, '#fff6db93'], [.23, '#ffefc963'],
      [.49, '#fff5db35'], [.73, '#56261921'], [.925, '#2316227c'], [1, '#ffe8c163']
    ]);
    oval(c, .7, r + .7, d + 1.45, color);
    oval(c, .7, r + .7, d + 1.45, rimLight);
    arc(c, 1, r - .3, d, 0, PI, '#36161358', 2);
    arc(c, 0, r - 1.5, d - 1, 0, PI, '#fff8db61', 1.45);
    arc(c, 0, r - .7, d, PI, TAU, '#ffe8c678', 1.35);
    arc(c, 0, inner + 1.1, depth + .4, PI, TAU, '#391e1954', 2.75);

    // Compress the radial falloff with the opening, so that the back wall
    // catches warm light and the far side of the cavity disappears into shade.
    c.save();
    c.beginPath();
    c.ellipse(0, 0, inner, depth, 0, 0, TAU);
    c.clip();
    c.fillStyle = color;
    c.fillRect(-inner, -depth, inner * 2, depth * 2);
    c.save();
    c.scale(1, depth / inner);
    const well = c.createRadialGradient(-inner * .33, inner * .87, .1,
      -inner * .33, inner * .87, inner * 2.1);
    c.fillStyle = ramp(well, [
      [0, '#130b0aff'], [.4, '#170c0bf4'], [.66, '#251311db'],
      [.83, '#2c17128f'], [.91, '#3f1e1640'], [1, '#23111061']
    ]);
    c.fillRect(-inner, -inner, 2 * inner, 2 * inner);
    c.restore();
    const innerLight = ramp(c.createLinearGradient(-inner, 0, inner, 0), [
      [0, '#1b0c0aa3'], [.38, '#0f08071a'], [.76, '#ffe1af16'], [1, '#0f090863']
    ]);
    c.fillStyle = innerLight;
    c.fillRect(-inner, -depth, inner * 2, depth * 2);
    for (let i = 1; i < 6; ++i) {
      arc(c, i * 3.7, inner, depth, PI, TAU, i % 2 ? '#f5c39715' : '#18090625', .9);
    }
    arc(c, 0, inner, depth, PI, TAU, '#1b0b0a79', 2.5);
    arc(c, 0, inner, depth, 0, PI, '#0e0807a3', 2.8);
    if (glazed) arc(c, 2, inner - 1, depth - 1, 5.11, 5.53, glossy ? '#ffeac889' : '#ffeac844', 1.5);
    c.restore();

    arc(c, 0, inner + 1.1, depth + .55, 0, PI, '#ffe2b552', 1.2);
    arc(c, 0, r - 3.1, d - 1.8, 1.84, 2.54, glossy ? '#fff9e6de' : '#fff1cc79', glossy ? 2.65 : 1.7);
    arc(c, 0, r - 2, d - .65, 3.55, 4.4, glossy ? '#fff5dfbe' : '#ffe9bb77', 1.6);
    arc(c, 0, r - 1.3, d - 1.25, .16, .51, glossy ? '#ffe4add9' : '#ffeac150', 1.8);
    if (glossy) {
      arc(c, 0, r - 3.7, d - 1.8, 1.936, 2.021, '#fffdf5', 3.2);
      arc(c, 0, r - 3, d - 1, 2.075, 2.14, '#fffdf5', 2.2);
    }
    const random = generator(p.seed);
    for (let i = 0; i < 45; ++i) {
      const u = random() * TAU - a, f = random() * .76 + .13;
      const radius = r - f * thickness, minor = d + .5 - (d - depth) * f;
      arc(c, 0, radius, minor, u, u + .003 + random() * .016,
        i % 3 ? '#512a1c42' : '#ffebbe72', .6 + random() * .75);
    }
    c.restore();
  }
  function engrave(atlas, cuts, h, fired, previous) {
    if (!cuts.length) return atlas.pixels;
    const { rows } = atlas, scale = rows / h;
    const pixels = previous && previous !== atlas.pixels && previous.length === atlas.pixels.length
      ? previous : new Uint32Array(atlas.pixels.length);
    pixels.set(atlas.pixels);
    const dark = fired ? [15, 16, 20] : [44, 21, 14];
    const light = fired ? [255, 246, 202] : [255, 223, 172];
    function incision(x, center, radius, depth) {
      const start = Math.max(0, Math.floor((center - radius * 1.65) * scale));
      const end = Math.min(rows - 1, Math.ceil((center + radius * 2.1) * scale));
      for (let y = start; y <= end; ++y) {
        const k = y * width + x, d = (y / scale - center) / radius;
        const valley = clamp(1.31 - Math.abs(d + .14), 0, 1);
        const lip = Math.max(0, 1 - Math.abs(d - 1.06) * 1.32);
        const upper = Math.max(0, 1 - Math.abs(d + 1.28) * 2.8);
        const col = tint(pixels[k], dark, depth * valley * .86);
        const value = tint(col, light, depth * (.67 * lip + .2 * upper));
        pixels[k] = (value & 0xffffff) | (byte((value >>> 24) * (1 - .86 * valley) + lip * 102) << 24);
      }
    }
    for (const cut of cuts) {
      const y = cut.y * h;
      for (let x = 0; x < width; ++x) {
        const u = x / width, phase = u * TAU;
        if (cut.m === 1) {
          const wave = Math.sin(phase * 10), slope = Math.cos(phase * 10);
          incision(x, y + 12 * wave, 3.12 + slope * slope, 1);
          incision(x, y + 8.7 + 11 * wave, 1.23 + slope * slope * .6, .84);
        } else if (cut.m === 2) {
          const s = Math.abs((u * 16 % 1) * 2 - 1);
          const arch = Math.sqrt(1 - s);
          incision(x, y + 12 - 31 * arch, 2.7 + s ** 4 * 3.35, 1);
          incision(x, y + 12 + 3.5 * (1 - s * s), 2.25, .92);
          if (s < .58) incision(x, y + 12 - 18 * Math.sqrt(1 - s / .58), 1.48 + s, .73);
        } else {
          incision(x, y - 6, 1.3, .7);
          incision(x, y + 1, 3.65, 1);
        }
      }
    }
    return pixels;
  }
  function lobe(x) {
    const d = 1 + x * x;
    return 1 / (d * d);
  }
  // Keep the lathe's screen coordinates and the fixed studio light separate
  // from the rotating clay. Only a profile edit changes the surface normals.
  function geometry(p, h, rows, polish, old, scale) {
    const extent = Math.max(222, ...p.r) + 2;
    const w = Math.ceil(extent * scale) * 2, height = Math.ceil((h + extent * tilt) * scale) + 2;
    const count = w * height;
    let mesh = old;
    if (!mesh || mesh.w !== w || mesh.height !== height || mesh.scale !== scale) {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: false });
      mesh = {
        canvas, ctx, scale, w, height, image: ctx.createImageData(w, height),
        uv: new Uint32Array(count), fraction: new Uint8Array(count),
        light: new Float32Array(count), shine: new Float32Array(count),
        spans: new Uint16Array(height)
      };
    }
    const { uv, fraction, light, shine, spans } = mesh;
    mesh.reach = 0;
    for (let row = 0; row < height; ++row) {
      const y = (row + .5) / scale, t = Math.min(1, y / h), r = profile(p, t);
      const low = Math.max(0, t - .035), high = Math.min(1, t + .035);
      const slope = (profile(p, high) - profile(p, low)) / ((high - low) * h);
      const length = 1 / Math.sqrt(1 + slope * slope), ny = slope * length;
      const face = lobe((ny - .23) * 1.75), shoulder = lobe((ny - .49) * 3);
      const reach = Math.min(w / 2, Math.ceil(r * scale) + 3);
      spans[row] = reach;
      mesh.reach = Math.max(mesh.reach, reach);
      const center = row * w + w / 2;
      for (let x = -reach; x < reach; ++x) {
        const i = center + x, u = clamp((x + .5) / (scale * r), -1, 1);
        const z = Math.sqrt(1 - u * u), v = Math.max(0, y - z * r * tilt);
        const latitude = Math.min(rows - 1.001, v / h * rows);
        const longitude = .5 + Math.asin(u) / TAU;
        uv[i] = ((latitude | 0) * width << 8) + (longitude * width * 256 | 0);
        fraction[i] = (latitude - (latitude | 0)) * 256;

        const nx = u * length, nz = z * length, ht = v / h;
        const sun = Math.max(0, .13 - .63 * nx + .61 * nz + .5 * ny);
        const ambient = .417 + .093 * nz + .084 * ny;
        const grazing = 1 - .29 * (1 - z) ** 3;
        const underLip = 1 - .22 * lobe((v - 1.5) / 5.3);
        light[i] = (ambient + .655 * sun) * grazing * underLip;

        const windowX = u + .414 - ny * .115 + .07 * (ht - .4);
        const windowY = .16 + .84 * lobe((ht - .34) / .4);
        const soft = (14 + polish * 37) * lobe(windowX / .32) * (.22 + .78 * face);
        const strip = 111 * lobe(windowX / .084) + 54 * lobe((windowX + .133) / .032);
        const specular = (strip * windowY * face + 69 * shoulder * lobe((u + .23) / .42)) * polish;
        const edgeLight = (18 + 43 * polish) * lobe((u - .916) / .099)
          * (.35 + .65 * lobe((ht - .58) / .4)) + (8 + 22 * polish) * lobe((u + .963) / .066);
        shine[i] = (soft + specular + edgeLight) * underLip / 128;
      }
    }
    return mesh;
  }
  // Interpolate red/blue and green/gloss in pairs. A fractional turn should
  // move even the smallest flecks continuously across the silhouette.
  function mix(a, b, f) {
    const k = 256 - f;
    return ((((a & 0xff00ff) * k + (b & 0xff00ff) * f) >>> 8) & 0xff00ff) |
      ((((a >>> 8) & 0xff00ff) * k + ((b >>> 8) & 0xff00ff) * f) & 0xff00ff00);
  }
  function turn(mesh, pixels, rotation) {
    const { uv, fraction, spans, light, shine, image, w, height } = mesh;
    const data = image.data;
    for (let row = 0; row < height; ++row) {
      const mid = row * w + w / 2, end = mid + spans[row];
      for (let i = mid - spans[row]; i < end; ++i) {
        const xy = uv[i], x = xy + rotation, f = x & 255;
        const first = (xy >>> 8) & ~mask;
        const j = first + ((x >>> 8) & mask), k = first + (((x >>> 8) + 1) & mask);
        const top = mix(pixels[j], pixels[k], f);
        const bottom = mix(pixels[j + width], pixels[k + width], f);
        const color = mix(top, bottom, fraction[i]);
        const diffuse = light[i], specular = shine[i] * (color >>> 24), dest = i << 2;
        data[dest] = tone[((color & 255) * diffuse + specular + .5) | 0];
        data[dest + 1] = tone[(((color >> 8) & 255) * diffuse + specular * .955 + .5) | 0];
        data[dest + 2] = tone[(((color >> 16) & 255) * diffuse + specular * .85 + .5) | 0];
        data[dest + 3] = 255;
      }
    }
    mesh.ctx.putImageData(image, 0, 0, w / 2 - mesh.reach, 0, mesh.reach * 2, height);
  }
  function surface(p, h, a, base, rim, scale) {
    const heat = p.heat === 0 || p.heat === 2 ? p.heat : 1;
    let cache = surfaces.get(p);
    if (!cache) {
      cache = {};
      surfaces.set(p, cache);
    }
    const polish = base === 4 ? .088 : p.fired ? [.61, .98, 1.23][heat] : .39;
    const materialKey = [h, p.seed, base, rim, !!p.fired, heat].join('/');
    const profileKey = [h, polish, scale, ...p.r].join('/');
    const cuts = p.cuts || [], cutKey = cuts.map(cut => cut.m + '/' + cut.y).join(',');
    if (materialKey !== cache.materialKey) {
      cache.atlas = material(p, h, base, rim, heat);
      cache.materialKey = materialKey;
      cache.cutKey = null;
    }
    if (cutKey !== cache.cutKey) {
      cache.pixels = engrave(cache.atlas, cuts, h, p.fired, cache.pixels);
      cache.cutKey = cutKey;
      cache.rotation = null;
    }
    if (profileKey !== cache.profileKey) {
      cache.mesh = geometry(p, h, cache.atlas.rows, polish, cache.mesh, scale);
      cache.profileKey = profileKey;
      cache.rotation = null;
    }
    const rotation = Math.round(a / TAU * width * 256) & (width * 256 - 1);
    if (rotation !== cache.rotation) {
      turn(cache.mesh, cache.pixels, rotation);
      cache.rotation = rotation;
    }
    return cache.mesh;
  }
  window.paintCeramic = function paintCeramic(c, p, a = 0) {
    const h = p.h || 386, glazes = p.glazes || [];
    const base = glazes[0] == null ? 4 : glazes[0], rim = glazes[1] == null ? base : glazes[1];
    const transform = c.getTransform && c.getTransform();
    const scale = transform ? clamp(Math.ceil(Math.hypot(transform.a, transform.b) * 5) / 5, .8, 1.2) : 1;
    const mesh = surface(p, h, a, base, rim, scale);
    c.save();
    c.translate(400, 584 - h);
    foot(c, p, h, base !== 4);
    c.save();
    edge(c, p, h);
    c.clip();
    c.drawImage(mesh.canvas, -mesh.w / (2 * mesh.scale), 0, mesh.w / mesh.scale, mesh.height / mesh.scale);
    arc(c, h, p.r[60], p.r[60] * tilt, 0, PI, '#27110d73', 2.6);
    c.restore();
    mouth(c, p, colors[rim] || '#c9774e', base !== 4, a);
    c.restore();
  };
}());
