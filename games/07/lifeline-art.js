'use strict'

// One still per rescue decision. All coordinates, including lights and
// reflections, land on the same pixel grid as the two little engines.
function drawLifeline(canvas, stop, lane, survivors, linked) {
  const W = 320, H = 88
  const ridge = lane === 'ridge', basin = lane === 'basin'
  const stranded = stop === 0 && !linked
  const rail = ridge ? 62 : basin ? (stranded ? 73 : 76) : 68
  const pixels = new Uint32Array(W * H)
  const ink = 0x101427, midnight = 0x20243d, girder = 0x383c58, steel = 0x737993
  const copper = 0xbc6442, gold = 0xffb956, cream = 0xffefb4, white = 0xffffe8
  const [zenith, dusk, dawn, peaks, shade, frost, snow, sea, sunX, sunY, radius] = [
    [0x252050,0x985389,0xffac71,0xab6885,0x584166,0x9489b0,0xffddd0,0x435078,156,27,10],
    [0x323061,0x786a9b,0xffbb88,0x847098,0x504974,0x8eabc7,0xe5e2e8,0x3e6081,112,31, 8],
    [0x393876,0xc086ad,0xffdaa4,0xa48ab4,0x525786,0x93b1cf,0xffeedf,0x4c7299,150,22,10],
    [0x351e46,0xa33f59,0xff9744,0xb8524e,0x633350,0xaf707b,0xffbd83,0x613552,126,29,12],
    [0x121334,0x424375,0xa6a6c5,0x737ca5,0x3a426d,0x829ac0,0xdbeaf4,0x324764,102,17, 7],
    [0x503b79,0xd7748d,0xffdb8b,0xbc7182,0x644d74,0x92a6b8,0xffefcc,0x426781,144,26,14]
  ][stop]

  // Keep the landscape stable as windows light up and the engines couple.
  let seed = 7521 + 1009 * stop
  function random(n) {
    seed = Math.imul(1664525, seed) + 1013904223 >>> 0
    return Math.floor(seed * n / 4294967296)
  }
  function mix(a, b, t) {
    const s = 1 - t
    return ((s * (a >> 16) + t * (b >> 16)) << 16) |
      ((s * (a >> 8 & 255) + t * (b >> 8 & 255)) << 8) |
      (s * (a & 255) + t * (b & 255))
  }
  function dot(x, y, color) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && x < W && y >= 0 && y < H) pixels[y * W + x] = color
  }
  function rect(x, y, w, h, color) {
    const left = Math.max(0, Math.round(x)), right = Math.min(W, Math.round(x + w))
    if (right <= left) return
    const end = Math.min(H, Math.round(y + h))
    for (let j = Math.max(0, Math.round(y)); j < end; j++)
      pixels.fill(color, W * j + left, W * j + right)
  }
  function line(x, y, u, v, color) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y))))
    for (let i = 0; i <= n; i++) dot(x + (u - x) * i / n, y + (v - y) * i / n, color)
  }
  function path(color, ...points) {
    for (let i = 2; i < points.length; i += 2)
      line(points[i-2], points[i-1], points[i], points[i+1], color)
  }
  function shape(color, ...points) {
    const ys = points.filter((_, i) => i % 2)
    const end = Math.min(H, Math.ceil(Math.max(...ys)))
    for (let y = Math.max(0, Math.ceil(Math.min(...ys))); y < end; y++) {
      const xs = []
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const a = points[i+1], b = points[j+1]
        if ((a <= y) !== (b <= y)) xs.push(points[i] + (points[j] - points[i]) * (y - a) / (b - a))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i < xs.length; i += 2) {
        const start = Math.ceil(xs[i])
        rect(start, y, Math.floor(xs[i+1]) - start + 1, 1, color)
      }
    }
  }
  function oval(x, y, w, h, color, dome = false) {
    for (let j = -h; j <= (dome ? 0 : h); j++) {
      const a = Math.round(w * Math.sqrt(1 - j * j / (h * h)))
      rect(x - a, y + j, 2 * a + 1, 1, color)
    }
  }
  function glow(x, y, r, color, strength) {
    for (let j = Math.max(0, y - r); j <= Math.min(y + r, H - 1); j++)
      for (let i = Math.max(0, x - r); i <= Math.min(x + r, W - 1); i++) {
        const falloff = 1 - Math.hypot(i - x, j - y) / r
        const k = j * W + i
        if (falloff > 0) pixels[k] = mix(pixels[k], color, strength * falloff * falloff)
      }
  }
  function light(x, y, color = gold, r = 6) {
    glow(x, y, r, color, .86)
    rect(x-1, y, 3, 1, color)
    dot(x, y, white)
  }
  function beam(x, y, length, drop, spread, color) {
    const steps = Math.abs(length)
    for (let i = 0; i < steps; i++) {
      const t = i/steps, half = 1 + Math.round(t*spread)
      const center = (y + Math.round(drop*t))*W + x + Math.sign(length)*i
      for (let j = -half; j <= half; j++) {
        const k = center + j*W
        pixels[k] = mix(pixels[k], color, (1-t) * (j === 0 ? .8 : .41))
      }
    }
  }
  function gulls(x, y) {
    for (const [a, b] of [[0,0],[10,4],[22,3],[30,-2],[42,1]])
      path(shade, x+a-3,y+b-1, x+a,y+b+1, x+a+2,y+b-1, x+a+4,y+b-1)
  }
  function wire(x, y, u, v, sag, color) {
    for (let i = x; i <= u; i++) {
      const t = (i - x) / (u - x)
      dot(i, y + t * (v - y) + 4 * t * (1 - t) * sag, color)
    }
  }
  function pine(x, base, height, color, ice) {
    const top = base - height
    rect(x, top, 1, height, color)
    for (let i = 2; i < height - 1; i++) {
      const reach = Math.floor(i * .22 + (i % 5) * .55) - 1
      rect(x - reach, top + i, 2 * reach + 1, 1, color)
      if (ice && i % 5 === 3 && reach > 0) {
        line(x - reach, top + i, x - 1, top + i - 1, ice)
        if (reach > 3) dot(x + reach - 1, top + i, ice)
      }
    }
  }
  function sky() {
    for (let y = 0; y < H; y++) {
      const h = Math.min(42, y - y % 2)
      const color = h < 22 ? mix(zenith, dusk, h / 22) : mix(dusk, dawn, (h - 22) / 20)
      rect(0, y, W, 1, basin ? mix(color, 0x314e79, .13) : color)
    }
    if (stop === 4) {
      for (let x = 0; x < 240; x++) {
        const hem = Math.round(11 + 5 * Math.sin(x/22) + 3 * Math.sin(x/13))
        const intensity = .29 + random(11) * .021
        for (let y = 0; y <= hem; y++) {
          const k = y * W + x
          pixels[k] = mix(pixels[k], 0x58ecce, intensity * (y/hem) ** 2)
        }
      }
    }
    for (let i = 0; i < 53; i++) {
      const x = random(W), y = random(16)
      dot(x, y, i % 3 ? frost : cream)
      if (i % 19 === 2) {
        rect(x, y-1, 1, 3, snow)
        rect(x-1, y, 3, 1, snow)
        dot(x, y, white)
      }
    }
    glow(sunX, sunY, 42, stop === 4 ? 0x94d8f8 : 0xffb04c, .7)
    oval(sunX, sunY, radius, radius, stop === 4 ? snow : cream)
    if (stop !== 4) {
      for (let j = 1; j < radius; j += 3) {
        const half = Math.floor(Math.sqrt(radius * radius - j * j))
        rect(sunX - half, sunY + j, 2 * half + 1, 1, mix(cream, dawn, .6))
      }
    }
    for (let i = 0; i < 21; i++) {
      const x = random(346) - 27, y = 3 + random(30), w = 12 + random(40)
      if (Math.abs(x + w/2 - sunX) < radius + 8 && y < sunY + 3) continue
      const c = mix(zenith, dusk, Math.min(1, y/32))
      rect(x, y, w, 1, c)
      rect(x+4, y-1, w-10, 1, c)
      rect(x+7, y-2, Math.floor(w/4), 1, c)
      rect(x+6, y+1, w-9, 1, mix(c, dawn, .43))
    }
    // Two ridgelines with long, sun-facing facets and broken snow caps.
    const skyline = [
      [18,25,17,26,21,32,28,37,42,36,26,30,19,24,17,27,18],
      [27,18,31,26,35,39,41,38,44,36,30,36,33,38,25,33,22],
      [21,29,14,24,10,26,32,34,37,23,29,17,27,14,21,29,15],
      [29,20,29,26,34,32,40,41,34,38,33,28,31,24,30,21,26],
      [24,14,29,19,30,33,24,30,19,28,14,25,20,13,28,21,17],
      [18,23,19,28,34,39,42,44,43,38,40,31,37,26,36,29,26]
    ][stop]
    for (let layer = 0; layer < 2; layer++) {
      const base = layer ? shade : peaks
      let noise = 0
      for (let x = 0; x < W; x++) {
        const u = layer ? W - 1 - x : x
        const k = Math.floor(u / 20), slope = skyline[k+1] - skyline[k]
        noise = Math.max(-3, Math.min(3, noise + random(3) - 1))
        const y = Math.round(skyline[k] + slope * (u % 20) / 20 + .56 * noise + 11 * layer)
        const facing = (sunX > x) === (layer ? slope < 0 : slope > 0)
        rect(x, y, 1, H - y, facing ? mix(base, dawn, .14) : base)
        if (y < 32 && stop !== 3) {
          const depth = Math.round((32-y) * (facing ? .47 : .17) + Math.sin(x/2) + random(3))
          rect(x, y, 1, depth, mix(base, snow, facing ? .66 : .31))
          if (facing && random(4)) dot(x, y, snow)
        }
        if (layer && y < 47 && random(4) === 0) pine(x, y+3, 4+random(7), shade)
      }
    }
  }
  function water(top) {
    // Read the painted shoreline back upside down in short, displaced strips.
    for (let y = top; y < H; y++) {
      const depth = y - top
      const color = mix(sea, midnight, depth / (H-top))
      const sourceY = Math.max(0, top - 1 - depth)
      for (let x = 0; x < W;) {
        const w = 2 + random(10), offset = random(7) - 3
        for (let i = x; i < x+w && i < W; i++) {
          const q = Math.max(0, Math.min(W-1, i + offset))
          pixels[y*W+i] = mix(color, pixels[sourceY*W+q], .42 - .006 * depth)
        }
        x += w
      }
      for (let i = 0; i < 9; i++) rect(random(W), y, random(9)+1, 1, mix(color, frost, .36))
      if (random(5)) {
        const a = 1 + Math.floor(depth/4)
        rect(sunX-a+random(2*a)-8, y, 5+random(13), 1, mix(color, dawn, .65))
      }
    }
    rect(0, top, W, 1, frost)
  }
  function ravine() {
    water(60)
    for (const x of [17, 40, 64, 87, 108, 252, 280, 308]) {
      const y = Math.round(49 - Math.abs(157 - x) * .14)
      pine(x, y+5, 11+random(16), midnight, frost)
    }
    shape(midnight, 0,25, 30,32, 63,32, 88,42, 112,44, 131,55, 144,88, 0,88)
    shape(midnight, 320,22, 303,28, 284,28, 271,38, 250,42, 242,52, 225,61, 214,88, 320,88)
    shape(girder, 284,29, 270,55, 260,69, 254,43, 272,38)
    shape(girder, 304,28, 289,64, 282,56, 289,39)
    path(snow, 241,53, 250,42, 272,38, 284,28, 303,28, 320,22)
    path(snow, 0,25, 30,32, 63,32, 88,42, 112,44, 131,55)
    // The linesman's hut sits perched on the opposite rock shelf.
    rect(31, 24, 21, 9, girder)
    rect(33, 17, 3, 7, ink)
    shape(ink, 27,25, 34,18, 50,18, 56,25)
    path(snow, 28,24, 34,18, 50,18, 55,23)
    for (const x of [33,40,47]) {
      rect(x, 26, 4, 5, ink)
      rect(x+1, 27, 2, 3, gold)
    }
    glow(41, 28, 13, gold, .34)
    wire(-1, 7, 57, 14, 6, midnight)
    wire(57, 14, 91, 29, 4, midnight)
    for (const [x, y] of [[57,14],[91,29]]) {
      rect(x-1, y-2, 2, 22, ink)
      rect(x-4, y, 9, 1, ink)
      rect(x-3, y-1, 7, 1, frost)
    }
    for (const [x, y] of [[19,37],[59,36],[284,43],[296,34],[310,29]]) {
      shape(girder, x,y, x+8,y-2, x+3,y+10, x-6,y+16)
      path(frost, x-3,y+5, x,y, x+8,y-2)
    }
    // The old stone railway on the far wall of the gorge.
    rect(106, 45, 136, 4, shade)
    rect(106, 44, 136, 1, frost)
    for (let x = 110; x <= 232; x += 24) {
      rect(x, 49, 5, 26, shade)
      rect(x, 49, 1, 24, peaks)
      for (let j = 0; j < 6; j++) rect(x-6+j, 49+j, 17-2*j, 1, shade)
    }
    for (let i = 0; i < 9; i++) {
      const x = 168+i
      rect(x, 49, 1, 26+random(7), i%3 ? 0x7d93ba : frost)
      rect(x, 49+random(18), 1, 2+random(6), snow)
      rect(x-3, 75+random(5), 7, 1, frost)
    }
    if (stranded) {
      // The distress flare curls up from the disabled cab.
      for (let i = 0; i < 45; i++) {
        const x = 218 + Math.round(i * i / 73), y = 12 + i
        rect(x, y, 2, 1, mix(0xff784e, peaks, i / 44))
        if (i % 2) dot(x + random(9) - 4, y, gold)
      }
      glow(218, 12, 31, 0xff303c, .92)
      glow(218, 12, 14, 0xffaf46, .96)
      rect(212, 12, 13, 1, gold)
      rect(218, 6, 1, 13, gold)
      oval(218, 12, 2, 2, white)
    }
  }
  function lighthouse() {
    // Beam, watch room, striped masonry and the half-submerged keeper's house.
    beam(241, 17, -179, 6, 10, cream)
    gulls(126, 14)
    shape(midnight, 205,55, 225,46, 247,44, 270,47, 300,55)
    shape(ink, 235,20, 248,20, 254,51, 229,51)
    for (let y = 22; y <= 49; y++) {
      const half = 5 + Math.floor((y-22)/6)
      const stripe = y >= 29 && y < 36 || y >= 44
      rect(241-half, y, 2*half+1, 1, stripe ? 0xc13e3b : 0xf3d7b6)
      rect(243, y, half-1, 1, stripe ? 0x8c3342 : 0xb19ca5)
      rect(240-half, y, 1, 1, ink)
    }
    for (const y of [25, 32, 39, 46]) {
      rect(238, y, 3, 4, ink)
      rect(239, y, 1, 3, gold)
    }
    rect(232, 20, 20, 3, ink)
    rect(233, 20, 18, 1, copper)
    rect(235, 13, 13, 7, ink)
    rect(236, 14, 11, 5, gold)
    shape(ink, 232,14, 241,7, 250,14)
    shape(0xbe4b39, 234,13, 241,8, 244,13)
    rect(241, 4, 1, 6, ink)
    dot(241, 4, gold)
    for (const x of [232, 235, 247, 250]) rect(x, 17, 1, 4, ink)
    rect(232, 17, 19, 1, ink)
    glow(241, 17, 17, gold, .88)
    rect(239, 14, 4, 5, cream)
    light(240, 16, white, 8)
    rect(262, 42, 29, 14, girder)
    rect(282, 34, 4, 7, ink)
    shape(ink, 257,44, 265,35, 285,35, 295,44)
    shape(0xb84639, 260,43, 266,36, 284,36, 290,43)
    path(snow, 258,42, 265,35, 285,35, 292,42)
    for (const x of [265, 273, 283]) {
      rect(x, 45, 5, 6, ink)
      rect(x+1, 46, 3, 4, gold)
      rect(x+2, 46, 1, 4, copper)
    }
    // Only the rigging of a wreck still clears the water.
    line(173, 54, 166, 29, midnight)
    line(160, 37, 177, 32, midnight)
    path(shade, 150,53, 166,30, 190,53)
    shape(copper, 167,30, 158,31, 168,33)
    water(51)
    for (let i = 0; i < 19; i++)
      rect(232+random(15), 52+random(24), 1+random(7), 1, i % 3 ? copper : gold)
    for (const [x, y] of [[136,55],[174,58],[215,52],[254,57],[269,52],[282,59],[306,53]]) {
      path(snow, x,y, x+5,y, x+7,y-2, x+11,y, x+16,y)
      rect(x+4, y+1, 8, 1, frost)
    }
    shape(ink, 192,56, 216,56, 211,61, 198,61)
    rect(194, 56, 22, 1, copper)
    line(208, 54, 198, 62, gold)
    light(211, 54)
  }
  function viaduct() {
    water(57)
    for (let x = 8; x < W; x += 38) {
      const y = 62+random(9)
      shape(frost, x,y, x+19,y-2, x+27,y, x+22,y+3, x+4,y+3)
      path(snow, x,y, x+19,y-2, x+27,y)
      path(sea, x+7,y-1, x+13,y+1, x+10,y+3)
    }
    // Long cut-stone arcade with ice hanging in the arch spandrels.
    rect(0, 37, W, 5, girder)
    rect(0, 36, W, 2, snow)
    for (let x = -6; x < W+10; x += 32) {
      rect(x-3, 41, 7, 23, girder)
      rect(x-3, 44, 2, 17, steel)
      rect(x-5, 60, 11, 3, midnight)
      rect(x-6, 44, 13, 2, midnight)
      for (let i = 0; i < 13; i++) {
        const h = 12 - Math.round(Math.sqrt(144 - (12-i)**2))
        for (const side of [-1, 1]) {
          const a = x + side * (i+3)
          rect(a, 41, 1, h+1, girder)
          dot(a, 40+h, frost)
          if (random(3) === 1) rect(a, 42+h, 1, 1+random(5), snow)
        }
      }
      rect(x, 32, 1, 4, midnight)
    }
    rect(0, 32, W, 1, midnight)
    for (let x = 2; x < W; x += 5) rect(x, 33, 1, 3, girder)
    // Lift pylons and twin haul ropes. The gondola hangs at x=214.
    for (const x of [58, 293]) {
      const top = x === 58 ? 8 : 3
      line(x-6, 36, x-2, top, midnight)
      line(x+6, 36, x+2, top, midnight)
      for (let j = top+2; j < 31; j += 7) {
        line(x-3, j, x+4, j+7, midnight)
        line(x+3, j, x-4, j+7, midnight)
      }
      rect(x-7, top, 15, 2, ink)
      rect(x-7, top-1, 15, 1, snow)
    }
    for (const y of [0, 2]) {
      wire(-1, 2+y, 58, 8+y, 3, midnight)
      wire(58, 8+y, 293, 3+y, 8, midnight)
      wire(293, 3+y, 320, 1+y, 1, midnight)
    }
    rect(209, 12, 11, 3, ink)
    path(ink, 211,14, 214,18, 217,14)
    rect(213, 15, 2, 5, ink)
    rect(202, 19, 25, 11, ink)
    rect(204, 18, 21, 14, ink)
    rect(203, 20, 23, 9, 0xe64935)
    rect(205, 29, 19, 2, 0x922f41)
    rect(204, 18, 21, 1, snow)
    rect(204, 26, 21, 1, cream)
    for (const x of [205, 210, 215, 220]) {
      rect(x, 21, 4, 4, ink)
      rect(x+1, 21, 3, 3, gold)
      dot(x+2, 22, white)
    }
    light(214, 28, gold, 4)
  }
  function works() {
    for (let x = 0; x < W; x += 12) {
      const y = 37 + random(11)
      rect(x, y, 14, 55-y, shade)
      rect(x+3, y-3, 6, 4, shade)
      if (random(2)) rect(x+3, y+3, 4, 1, gold)
    }
    for (const x of [39, 55, 163, 303]) {
      const y = 12 + random(13)
      rect(x, y, 5, 49-y, midnight)
      rect(x-1, y, 7, 2, girder)
      for (let j = y+4; j < 38; j += 7) rect(x, j, 5, 3, copper)
      light(x+2, y-1, 0xff5523, 4)
    }
    // Quartered rings of oxidised concrete, ribs exposed along the fracture.
    for (const [x, top, width] of [[199,22,15], [253,10,20]]) {
      const height = 55 - top
      for (let j = 0; j < height; j++) {
        const d = j / height
        const half = Math.round(width * (.67 + 1.56 * (d-.36)**2))
        const y = top+j
        const notch = j < 10 ? Math.round((10-j)*.8) : 0
        rect(x-half-1, y, half*2+3-notch, 1, midnight)
        rect(x-half, y, half*2+1-notch, 1, j % 8 ? 0xc44e30 : 0x89343a)
        rect(x-half, y, Math.ceil(half*.56), 1, j % 8 ? 0xf8883e : copper)
        rect(x+1, y, half-notch, 1, 0x803244)
        rect(x+Math.floor(half*.52), y, Math.ceil(half*.48)-notch, 1, shade)
        for (let k = -3; k <= 2; k++) {
          const u = Math.round(k*half/4)
          if (u < half-notch) dot(x+u, y, k < -1 ? 0xff9d50 : 0x8f3941)
        }
      }
      rect(x-width+1, top-1, width+6, 3, midnight)
      rect(x-width+2, top-1, width+4, 1, 0xff9556)
      path(ink, x+3,top, x-2,top+9, x+3,top+11, x,top+17, x+4,top+21, x+2,top+27)
      path(midnight, x+1,top+10, x+7,top+8, x+10,top+5)
      for (let i = 0; i < 4; i++) rect(x+4+i*2, top+random(4), 1, 5+i*2, midnight)
      for (let i = -2; i <= 2; i++) rect(x+i*7-2, 48, 5, 7, ink)
    }
    // The buckled conveyor is still dropping sparks onto the intake.
    path(midnight, 273,29, 295,38, 311,32, 322,32)
    path(midnight, 273,33, 295,42, 311,36, 322,36)
    for (let i = 0; i < 4; i++)
      path(ink, 274+i*5,30+i*2, 276+i*5,34+i*2, 279+i*5,32+i*2)
    glow(293, 43, 16, 0xff5322, .85)
    for (let i = 0; i < 22; i++) dot(288+random(11), 38+random(15), i%2 ? gold : cream)
    for (let x = 116; x < 318; x += 22) {
      rect(x, 44, 3, 11, ink)
      line(x, 44, x+10, 49, ink)
      line(x+10, 49, x+22, 44, ink)
    }
    rect(112, 43, 208, 2, midnight)
    rect(112, 43, 208, 1, copper)
    rect(112, 49, 208, 2, ink)
    water(54)
    for (let i = 0; i < 32; i++) rect(173+random(118), 54+random(16), 1+random(8), 1, copper)
  }
  function tunnel() {
    water(58)
    for (let x = 0; x < 205; x += 5) pine(x, 56+random(7), 10+random(18), midnight, frost)
    shape(girder, 169,88, 187,51, 208,39, 224,17, 251,9, 260,0, 320,0, 320,88)
    shape(shade, 209,40, 231,19, 256,15, 230,49, 174,85)
    shape(frost, 185,57, 213,30, 224,16, 252,8, 259,0, 283,0, 260,19, 238,22, 219,39)
    shape(snow, 176,65, 211,31, 224,16, 251,8, 259,0, 271,0, 257,12, 229,20, 209,46)
    shape(midnight, 262,25, 286,0, 320,0, 320,73, 291,48, 278,13)
    shape(frost, 289,0, 320,0, 320,25, 311,11, 290,7, 274,21)
    for (const [x, y] of [[270,10], [251,17], [233,26], [213,38]]) {
      line(x, y, x+21, y-6, midnight)
      line(x, y+3, x+21, y-3, midnight)
      for (let i = 0; i < 5; i++) line(x+i*5, y+4-i, x-2+i*5, y-2-i, midnight)
    }
    // Wind tears the powder off the leading edge of the slide.
    for (let i = 0; i < 17; i++) {
      const x = 210-i*2, y = 40+i + random(5)
      oval(x, y, 4+random(5), 2+random(3), i%3 ? frost : snow)
      rect(x-12, y-3, 6+random(7), 1, snow)
    }
    const center = 249, y = rail-12
    // Concentric stonework gives the portal depth, with lights fading inside.
    for (const [r, color] of [[25,midnight],[23,steel],[21,girder],[18,ink],[15,0x090d1c]]) {
      oval(center, y, r, r, color, true)
      rect(center-r, y, 2*r+1, rail-y, color)
    }
    for (let i = 0; i <= 12; i++) {
      const a = i * Math.PI/12
      line(center+Math.cos(a)*19, y-Math.sin(a)*19, center+Math.cos(a)*23, y-Math.sin(a)*23, midnight)
    }
    for (let i = -20; i < 21; i++) {
      const h = Math.round(Math.sqrt(625-i*i))
      rect(center+i, y-h-2, 1, 3+random(3), snow)
      if (random(5) === 0) rect(center+i, y-h+1, 1, 4+random(6), frost)
    }
    for (const side of [-1,1]) {
      const x = center+side*21
      rect(x-3, y, 7, 12, ink)
      for (let j = 0; j < 3; j++) line(x-2, y+3+j*4, x+2, y+j*4, gold)
      light(x, y-4, gold, 9)
      light(center+side*12, rail-10, copper, 5)
      dot(center+side*7, rail-8, gold)
      line(center+side*16, rail-1, center+side*5, rail-6, steel)
    }
    for (let x = 282; x < W; x += 7) pine(x, rail, 21+random(23), midnight, frost)
  }
  function harbor() {
    gulls(91, 10)
    for (const [x, y] of [[39,22],[78,27],[300,20]]) {
      rect(x-2, y, 5, 53-y, shade)
      path(midnight, x-13,y+4, x,y-6, x+30,y+1, x-13,y+4)
      rect(x-12, y+3, 9, 4, midnight)
      rect(x+21, y+2, 1, 11, midnight)
      rect(x+20, y+12, 3, 2, midnight)
      dot(x, y-6, gold)
    }
    // A tug sailing in under the dam.
    shape(midnight, 120,46, 160,46, 153,52, 127,52)
    rect(127, 41, 18, 6, girder)
    rect(131, 36, 5, 6, midnight)
    rect(137, 38, 9, 5, midnight)
    rect(138, 39, 6, 2, gold)
    rect(149, 30, 1, 16, midnight)
    shape(0xd34936, 149,30, 139,32, 149,34)
    rect(123, 46, 36, 1, copper)
    rect(177, 35, 143, 20, girder)
    for (let x = 180; x < W; x += 16) {
      rect(x, 39, 12, 16, midnight)
      rect(x, 39, 12, 2, copper)
      rect(x+2, 43, 8, 11, 0x6799ab)
      rect(x+3, 43, 2, 11, snow)
      rect(x+8, 44, 1, 10, frost)
      light(x+5, 36, gold, 4)
    }
    rect(172, 33, 148, 2, midnight)
    rect(172, 32, 148, 1, snow)
    for (const x of [210, 278]) {
      oval(x, 23, 10, 8, midnight)
      oval(x, 23, 8, 7, 0x41808b)
      rect(x-10, 22, 21, 12, midnight)
      rect(x-11, 21, 23, 2, copper)
      rect(x, 11, 1, 5, midnight)
      dot(x, 11, gold)
      for (let i = x-7; i <= x+7; i += 4) rect(i, 25, 2, 5, gold)
    }
    for (const [x, u] of [[163,210],[278,311]]) {
      rect(x, 10, 1, 23, midnight)
      rect(u, 10, 1, 23, midnight)
      wire(x, 10, u, 10, 6, midnight)
      for (let i = x+4; i < u-2; i += 6) {
        const t = (i-x)/(u-x), y = 11 + Math.round(24*t*(1-t))
        shape((i-x)%12 === 4 ? cream : 0xe94e3d, i-2,y, i+2,y, i-1,y+4)
      }
    }
    // The impeller is exposed in the circular central generator hall.
    const x = 244, y = 32
    oval(x, y, 22, 22, midnight)
    rect(x-22, y, 45, 23, midnight)
    for (const [r, color] of [[20,0xb05a3d],[18,0xed9b55],[17,girder],[15,ink],[13,0x28536b]])
      oval(x, y, r, r, color)
    for (let i = 0; i < 8; i++) {
      const a = i*Math.PI/4
      const blade = [a, a+.33, a+.69]
      shape(0x74c1bc, x,y,
        x+Math.cos(blade[0])*13,y+Math.sin(blade[0])*13,
        x+Math.cos(blade[1])*13,y+Math.sin(blade[1])*13,
        x+Math.cos(blade[2])*7,y+Math.sin(blade[2])*7)
      dot(x+Math.cos(a)*19, y+Math.sin(a)*19, cream)
    }
    oval(x, y, 5, 5, midnight)
    oval(x, y, 3, 3, copper)
    light(x, y, gold, 9)
    water(53)
    for (let i = 0; i < 35; i++) rect(177+random(142), 53+random(6), 2+random(8), 1, snow)
  }

  function track(left, right, y) {
    const span = right - left
    if (basin) {
      rect(left, y+2, span, 5, midnight)
      for (let x = left; x < right; x += 8) {
        rect(x, y+6, 6, 1+random(4), girder)
        rect(x+1, y+6, 4, 1, frost)
      }
    } else {
      for (let x = left; x+12 <= right; x += 24) {
        const end = Math.min(x+24, right)
        line(x, y+6, end, y+22, ink)
        line(x, y+7, end, y+23, ink)
        line(x, y+22, end, y+6, ink)
        line(x, y+23, end, y+7, ink)
        rect(x, y+5, 3, 27, ink)
        rect(x+1, y+6, 1, 18, girder)
        rect(x, y+20, end-x, 2, midnight)
      }
    }
    rect(left, y, span, 6, ink)
    rect(left, y, span, 1, snow)
    rect(left, y+3, span, 2, girder)
    for (let x = left+1; x < right-3; x += 6) {
      rect(x, y+1, 4, 2, 0x72505a)
      dot(x+1, y+1, copper)
      dot(x+2, y+4, steel)
    }
  }
  function coach(x, first) {
    const y = rail-16
    rect(x-2, y+11, 33, 2, ink)
    rect(x, y, 29, 14, ink)
    rect(x+1, y+1, 27, 11, 0x405264)
    rect(x+2, y-1, 25, 2, ink)
    rect(x+3, y-2, 22, 1, snow)
    rect(x+1, y+2, 27, 1, 0x83989c)
    rect(x+1, y+9, 27, 1, copper)
    for (const u of [4, 8, 20, 24]) {
      oval(x+u, rail-2, 2, 2, ink)
      dot(x+u, rail-2, steel)
    }
    // Eighteen compartments. The first rescue lights the window nearest the cab.
    for (let i = 0; i < 6; i++) {
      const a = x+23-i*4, occupied = survivors > first+i
      rect(a-1, y+3, 5, 6, ink)
      rect(a, y+4, 3, 4, occupied ? gold : 0x48677f)
      rect(a, y+4, 3, 1, occupied ? cream : 0x7592a7)
      if (occupied) {
        glow(a+1, y+5, 5, gold, .32)
        dot(a+1, y+6, midnight)
        rect(a, y+7, 2, 1, midnight)
        rect(a, y+9, 3, 1, gold)
      }
    }
  }
  function engine(x, y, relief, running) {
    const body = relief ? 0xd93d31 : 0x265765
    const trim = relief ? 0xffead1 : 0x75bbc1
    const dark = relief ? 0x812d41 : 0x15344a
    if (running) {
      // Narrow bands of backlit steam fade into the mountains behind the cab.
      for (let i = relief ? 6 : 9; i >= 0; i--) {
        const a = x+33-i*5
        const b = y-24-Math.round(Math.sqrt(i)*(relief ? 2.8 : 3.2)+Math.sin(i)*2)
        const h = 2+Math.floor(i/3)
        for (let j = -h; j <= h; j++) {
          const reach = Math.round((h+2)*Math.sqrt(1-j*j/(h*h)))
          const color = j < 0 ? snow : steel
          for (let k = -reach; k <= reach; k++) {
            const p = (b+j)*W + a+k
            pixels[p] = mix(pixels[p], color, .86-i*.071)
          }
        }
      }
    }
    rect(x-3, y-5, 49, 2, ink)
    rect(x+1, y-20, 15, 16, ink)
    rect(x+2, y-19, 13, 13, body)
    rect(x, y-21, 17, 3, ink)
    rect(x+2, y-22, 13, 1, snow)
    rect(x+1, y-19, 15, 1, trim)
    rect(x+3, y-17, 11, 7, ink)
    for (const a of [x+4, x+9]) {
      rect(a, y-16, 4, 5, running ? gold : copper)
      rect(a, y-16, 4, 2, running ? cream : gold)
    }
    if (running) {
      rect(x+10, y-14, 2, 2, midnight)
      rect(x+9, y-12, 3, 1, dark)
    }
    rect(x+3, y-9, 12, 2, trim)
    rect(x+15, y-14, 25, 10, ink)
    rect(x+16, y-13, 22, 7, body)
    rect(x+16, y-13, 22, 2, trim)
    rect(x+16, y-8, 22, 2, dark)
    rect(x+18, y-17, 6, 4, ink)
    rect(x+19, y-18, 4, 3, copper)
    rect(x+19, y-18, 4, 1, gold)
    for (const a of [17, 32, 36]) {
      rect(x+a, y-14, 2, 9, ink)
      rect(x+a, y-13, 1, 8, copper)
    }
    rect(x+32, y-21, 5, 8, ink)
    rect(x+31, y-22, 7, 3, ink)
    rect(x+31, y-21, 7, 1, copper)
    rect(x+33, y-19, 1, 5, steel)
    rect(x, y-6, 42, 3, ink)
    rect(x+1, y-6, 40, 1, relief ? cream : gold)
    for (const a of [5, 11, 19, 26, 33]) {
      const r = a < 15 ? 2 : 3
      oval(x+a, y-3, r, r, ink)
      oval(x+a, y-3, r-1, r-1, relief ? copper : steel)
      dot(x+a, y-3, ink)
    }
    rect(x+19, y-2, 15, 1, trim)
    for (const a of [19,26,33]) dot(x+a, y-2, gold)
    shape(ink, x+37,y-6, x+41,y-6, x+46,y, x+37,y)
    line(x+40, y-5, x+44, y-1, copper)
    if (relief) {
      // Enamel number plate. The seven is drawn by hand so it never needs a font.
      rect(x+22, y-15, 9, 10, ink)
      rect(x+23, y-14, 7, 8, 0xb2272c)
      rect(x+24, y-13, 5, 1, white)
      path(white, x+28,y-12, x+26,y-10, x+25,y-8)
      dot(x+26, y-9, white)
    }
    oval(x+40, y-10, 3, 3, ink)
    oval(x+40, y-10, 2, 2, running ? gold : 0xf5493e)
    light(x+41, y-10, running ? gold : 0xff5938, running && !relief ? 12 : 7)
  }
  function signal(x, y, clear) {
    rect(x-1, y-24, 3, 24, ink)
    rect(x, y-18, 1, 16, steel)
    rect(x-3, y-26, 7, 11, ink)
    rect(x-2, y-27, 5, 1, snow)
    rect(x-2, y-24, 5, 8, midnight)
    rect(x-4, y-1, 9, 2, ink)
    for (const j of [4,8,12]) rect(x-1, y-j, 3, 2, cream)
    oval(x, y-23, 1, 1, clear ? girder : 0xff4332)
    oval(x, y-18, 1, 1, clear ? 0x60ffe3 : girder)
    light(x, y-(clear ? 18 : 23), clear ? 0x42ffcd : 0xff4633, 10)
  }

  sky()
  const places = [ravine, lighthouse, viaduct, works, tunnel, harbor]
  places[stop]()
  if (ridge) {
    for (const x of [12, 309]) {
      const base = stranded && x === 309 ? 80 : rail
      rect(x-1, 24, 3, base-24, midnight)
      rect(x-5, 26, 11, 2, ink)
      rect(x-5, 25, 11, 1, snow)
      for (const a of [-4,4]) rect(x+a, 23, 1, 3, frost)
    }
    wire(-3, 21, 12, 25, 1, midnight)
    wire(309, 25, 322, 20, 1, midnight)
  }
  const lead = linked ? 143 : 92
  beam(lead+41, rail-10, stranded ? 39 : 57, 3, 5, cream)
  if (stranded) {
    track(0, 153, rail)
    track(205, W, 80)
    path(ink, 150,rail+2, 165,rail+7, 169,rail+15)
    path(steel, 153,rail, 166,rail+5, 169,rail+13)
    line(205, 80, 190, 85, steel)
    engine(231, 80, true, false)
    signal(212, 80, false)
    // A guard waving a lamp on the broken lower span.
    rect(223, 72, 4, 8, ink)
    rect(222, 73, 6, 4, copper)
    rect(223, 69, 4, 4, ink)
    rect(223, 70, 2, 2, cream)
    rect(222, 69, 5, 1, 0xee5032)
    line(223, 74, 219, 70, gold)
    rect(218, 66, 3, 5, ink)
    light(219, 68, 0xff8832, 7)
  } else {
    track(0, W, rail)
    if (stop !== 4) signal(299, rail, linked)
  }
  for (let i = 0; i < 3; i++) coach(61-i*31, i*6)
  if (linked) {
    engine(92, rail, true, true)
    rect(137, rail-5, 6, 2, copper)
    rect(138, rail-5, 4, 1, gold)
  }
  engine(lead, rail, false, true)
  if (ridge) {
    for (const x of [1, 21, 286, 302, 318]) pine(x, 91, 13+random(15), ink, steel)
  } else if (basin) {
    // Warm shafts of light caught between the sleepers and the near shore.
    for (const x of [lead+41, linked ? 133 : 96, 299]) {
      for (let y = rail+6; y < H; y++)
        rect(x-4+random(7), y, 1+random(5), 1, y%2 ? copper : gold)
    }
    for (let i = 0; i < 46; i++) {
      const x = random(W), y = 81 + random(8)
      rect(x, y, 3+random(12), 1, i % 3 ? frost : snow)
    }
  } else if (stranded) {
    signal(146, rail, false)
  }
  // A fixed last pass of windblown snow, ash or spray, independent of rescues.
  seed = 321 + stop
  const count = stop === 4 ? 142 : stop === 5 ? 18 : ridge ? 74 : 47
  for (let i = 0; i < count; i++) {
    const x = random(W), y = random(H)
    if (y >= rail-22 && y < rail && x < lead+47) continue
    if (stranded && y >= 58 && y < 80 && x >= 219 && x <= 277) continue
    if (stop === 4 && i%4 === 0) line(x, y, x-3, y+1, snow)
    else if (basin && stop === 1) line(x, y, x-1, y+2, frost)
    else dot(x, y, stop === 3 && i % 3 === 0 ? gold : i % 4 ? frost : snow)
  }
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const frame = ctx.createImageData(W, H)
  for (let i = 0; i < pixels.length; i++) {
    const c = pixels[i], j = i*4
    frame.data[j] = c >> 16
    frame.data[j+1] = c >> 8 & 255
    frame.data[j+2] = c & 255
    frame.data[j+3] = 255
  }
  ctx.putImageData(frame, 0, 0)
}
