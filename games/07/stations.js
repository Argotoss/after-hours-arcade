'use strict';

// The six station plates follow the zero-based route order in world.js.
// Paint in logical pixels so every slope, reflection and light stays on the grid.
function drawStation(canvas, index) {
  const W = 288, H = 76
  const pixels = new Uint32Array(W * H)
  const ink = 0x121628, night = 0x20243c, iron = 0x363956, steel = 0x666988
  const amber = 0xff9a49, gold = 0xffcf73, lit = 0xfff1b3
  const [zenith, sky, horizon, high, low, ridge, ice, snow, sunX, sunY, radius] = [
    [0x504579,0xbf7192,0xffbd83,0xa36b87,0x64527b,0x403859,0x9090b6,0xffdfd4,62,29, 9],
    [0x373956,0x777795,0xe5b2a1,0x847b98,0x545875,0x39435e,0x8097ad,0xc0d1d8,213,34, 6],
    [0x776a99,0xe5a9ae,0xffdda9,0xc097ac,0x8c7c9f,0x505675,0x9caac5,0xffebdc,217,32, 9],
    [0x352d51,0xa44c68,0xff9254,0x9c515e,0x69435d,0x392f48,0x716075,0xd89886,74,37, 0],
    [0x111838,0x314973,0x93acc1,0x6379a0,0x414f78,0x283457,0x8198bf,0xc8dcec,67,16, 6],
    [0x6677ac,0xec99a1,0xffdb94,0xce8583,0x875f83,0x4a496f,0x858fb0,0xffe6c6,194,30,13]
  ][index]

  // Local seed keeps the weather and tiny surface details fixed on a redraw.
  let seed = 113 + 73 * index
  function rand(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.floor(seed * n / 4294967296)
  }
  function mix(a, b, t) {
    const s = 1 - t
    return ((s * (a >> 16) + t * (b >> 16)) << 16) |
      ((s * ((a >> 8) & 255) + t * ((b >> 8) & 255)) << 8) |
      (s * (a & 255) + t * (b & 255))
  }
  function dot(x, y, color) {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && x < W && y >= 0 && y < H) pixels[y * W + x] = color
  }
  function rect(x, y, w, h, color) {
    const l = Math.max(0, x), r = Math.min(W, x + w)
    if (r <= l) return
    for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
      pixels.fill(color, j * W + l, j * W + r)
  }
  function line(x, y, u, v, color) {
    const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1)
    for (let i = 0; i <= n; i++) dot(x + (u - x) * i / n, y + (v - y) * i / n, color)
  }
  function path(color, ...points) {
    for (let i = 2; i < points.length; i += 2)
      line(points[i-2], points[i-1], points[i], points[i+1], color)
  }
  function poly(color, ...points) {
    const ys = points.filter((_, i) => i % 2)
    const bottom = Math.min(H - 1, Math.max(...ys))
    for (let y = Math.max(0, Math.min(...ys)); y <= bottom; y++) {
      const xs = []
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const a = points[i+1], b = points[j+1]
        if ((a <= y) !== (b <= y)) xs.push(points[i] + (y-a) * (points[j]-points[i]) / (b-a))
      }
      xs.sort((a,b) => a-b)
      for (let i = 0; i < xs.length; i += 2) {
        const x = Math.ceil(xs[i])
        rect(x, y, Math.floor(xs[i+1]) - x + 1, 1, color)
      }
    }
  }
  function oval(x, y, w, h, color) {
    for (let j = -h; j <= h; j++) {
      const reach = Math.round(w * Math.sqrt(1 - (j * j) / (h * h)))
      rect(x - reach, y + j, 2 * reach + 1, 1, color)
    }
  }
  function glow(x, y, r, color, strength) {
    for (let j = Math.max(0,y-r); j <= Math.min(y+r,H-1); j++)
      for (let i = Math.max(0,x-r); i <= Math.min(x+r,W-1); i++) {
        const d = 1 - Math.hypot(i-x,j-y) / r
        const n = j*W+i
        if (d > 0) pixels[n] = mix(pixels[n],color,strength*d*d)
      }
  }
  function cable(x, y, u, v, sag, color) {
    for (let i = x; i <= u; i++) {
      const t = (i - x) / (u - x)
      dot(i,y + (v-y)*t + 4*sag*t*(1-t),color)
    }
  }
  function lamp(x, y, color = amber) {
    rect(x-2,y-2,5,6,ink)
    rect(x-1,y-1,3,4,color)
    rect(x,y-1,1,3,lit)
    glow(x,y,10,color,.55)
  }
  function pane(x, y, w, h, color = amber) {
    rect(x-1,y-1,w+2,h+2,ink)
    rect(x,y,w,h,color)
    rect(x,y+1,w,Math.max(1,h-3),mix(color,lit,.48))
    if (w >= 5) rect(x+(w>>1),y,1,h,night)
    if (h >= 6) rect(x,y+2,w,1,night)
    rect(x-1,y+h,w+2,1,ice)
    glow(x+(w>>1),y+(h>>1),w+3,color,.24)
  }
  function pine(x, y, h, color, frost) {
    const lean = index === 4 ? -Math.floor(h/7) : 0
    line(x,y,x+lean,y-h,color)
    for (let t = 2; t < h-1; t++) {
      const a = x + Math.round(lean * (1-t/h))
      const tier = (t + Math.abs(x)) % 5
      const w = Math.max(1,Math.floor(t*.225) + Math.floor(tier*.7)-1)
      const j = y-h+t
      rect(a-w,j,2*w+1,1,color)
      if (frost && t%4 === 1) {
        const n = Math.max(1,w-rand(3))
        line(a-w,j,a-w+n,j-Math.floor(n/3),frost)
        if (w > 4) line(a+1,j-1,a+w-1,j+1,frost)
      }
    }
  }
  function ridgeLine(heights, color, cap) {
    const span = W / (heights.length-1)
    let drift = 0
    for (let x = 0; x < W; x++) {
      const t = x/span, k = Math.floor(t), slope = heights[k+1]-heights[k]
      drift = Math.max(-2, Math.min(2, drift + rand(3)-1))
      const y = Math.round(heights[k]+slope*(t-k)+drift*.55) + rand(2)
      const litFace = (x < sunX) === (slope > 0)
      const face = cap && litFace ? mix(color,cap,.14) : color
      rect(x,y,1,H-y,face)
      if (cap && y < 34) {
        // Break the cap into irregular pockets of snow on the sunward slopes.
        const furrow = Math.sin(x*.48) + Math.sin(x*.92)*.55
        const depth = Math.max(0,Math.floor((32-y) * (litFace ? .39 : .12) + furrow) + rand(3)-1)
        const tone = mix(color,cap,litFace ? .6 : .24)
        rect(x,y,1,depth,tone)
        if (rand(3) && depth) dot(x,y,cap)
        if (depth > 3 && furrow > .5) dot(x,y+depth+1,tone)
      }
    }
  }
  function skyAndLand() {
    for (let y = 0; y < H; y++) {
      const t = Math.floor(y / 2) * 2
      const color = t < 21 ? mix(zenith,sky,t/21) : mix(sky,horizon,Math.min(1,(t-21)/16))
      rect(0,y,W,1,color)
    }
    if (index === 4) {
      // A thin curtain of green light over the pass.
      for (let x = 0; x < W; x++) {
        const end = Math.floor(9+7*Math.sin(x/36)+3*Math.sin(x/17))
        for (let y = 0; y <= end; y++) {
          const i = y*W+x
          pixels[i] = mix(pixels[i],0x57d4c7,.63*(y/(end+1))**2*(.68+rand(5)/12))
        }
      }
    }
    if (index === 0 || index === 4) {
      for (let i = 0; i < 53; i++) dot(rand(W),rand(15),rand(4) ? ice : lit)
    }
    glow(sunX,sunY,43,index === 4 ? 0x98cdea : 0xffae73,.5)
    if (radius && index !== 4) oval(sunX,sunY,radius,radius,lit)
    for (let i = 0; i < 30; i++) {
      const x = rand(W)-14, y = 3+rand(31), w = 5+rand(41)
      const c = mix(zenith,horizon,y/46)
      rect(x,y,w,1,c)
      if (w > 17) {
        rect(x+4,y-1,w-12,1,c)
        rect(x+9,y-2,Math.floor(w/4),1,c)
        rect(x+rand(7),y+1,w-7,1,mix(c,horizon,.46))
      }
    }
    if (index === 4) {
      for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
        if (x*x+y*y <= radius*radius && (x-2)**2+(y+2)**2 > 29) dot(sunX+x,sunY+y,snow)
      }
    }
    const peaks = [
      [19,12,25,35,28,31,34,29,26,34,24,16,27,19,10,20,15],
      [20,12,22,17,25,35,27,31,34,23,29,26,37,32,21,15,20],
      [15,25,14,24,19,29,25,35,31,23,28,34,36,31,21,26,12],
      [14,22,18,28,31,34,27,29,19,28,33,26,31,21,24,12,17],
      [20,13,26,19,32,25,17,27,34,27,18,9,24,20,29,14,10],
      [13,20,16,27,21,32,26,34,29,37,39,41,38,33,26,18,23]
    ][index]
    ridgeLine(peaks,high,mix(horizon,snow,.36))
    ridgeLine([22,30,39,32,43,35,41,index===5?44:32,38,25],low,ice)
    const trees = index === 5 ? [30,39,46,49,47,51,52,48,35] : [31,43,40,47,42,45,43,37,26]
    ridgeLine(trees,ridge)
    if (index !== 3 && index !== 5) {
      for (let i = 0; i < 145; i++) {
        const x = rand(W), k = Math.floor(x/36)
        const y = Math.round(trees[k]+(trees[k+1]-trees[k])*(x%36)/36)
        pine(x,y+3,4+rand(7),ridge)
      }
    }
  }
  function drifts(y) {
    rect(0,y,W,H-y,ice)
    for (let x = 0; x < W; x += 2) {
      const d = Math.round(1.7*Math.sin(x/16)+Math.sin(x/9))
      rect(x,y+d-2,2,4,snow)
    }
    for (let i = 0; i < 87; i++) {
      const x = rand(W), j = y+rand(H-y)
      rect(x,j,2+rand(13),1,rand(3) ? mix(ice,steel,.48) : mix(ice,snow,.48))
    }
  }
  function tracks(y) {
    rect(0,y,W,H-y,night)
    for (let x = -4; x < W+8; x += 11) {
      poly(iron,x,y,x+5,y,x+1,H,x-5,H)
      line(x,y,x-5,H,steel)
    }
    for (const j of [y+1,y+7]) {
      rect(0,j,W,3,ink)
      rect(0,j,W,1,ice)
      for (let i = 0; i < 14; i++) rect(rand(W),j-1,rand(12),1,snow)
    }
  }
  function snowflakes(count, wind) {
    for (let i = 0; i < count; i++) {
      const x = rand(W), y = rand(H), len = rand(wind+1)
      const c = mix(pixels[y*W+x],snow,(3+rand(6))/10)
      if (len) line(x,y,x-len,y+1,c)
      else dot(x,y,c)
    }
  }
  function telegraph(x, base, top, end, rise) {
    rect(x-1,top,3,base-top,ink)
    rect(x-6,top+3,13,2,ink)
    rect(x-4,top+8,9,1,ink)
    for (const a of [-5,0,5]) rect(x+a,top+1,1,3,iron)
    for (const a of [2,7]) {
      if (x < end) cable(x,top+a,end,top+rise+a,5,night)
      else cable(end,top+rise+a,x,top+a,5,night)
    }
  }

  function briarJunction() {
    // The empty platform sits between the old buffet and a signal still giving the all clear.
    for (const x of [0,8,24,39,49,60,220,231,237,251,264,280]) pine(x,58,14+rand(19),night,steel)
    drifts(57)
    rect(53,56,182,7,iron)
    for (let x = 56; x < 234; x += 8) rect(x,60,6,2,night)
    rect(48,56,191,2,snow)
    rect(48,58,191,1,ink)

    // Slate wings, chimneys and copper gutters.
    rect(76,37,106,19,0x6b4353)
    rect(155,37,27,19,0x51384b)
    for (let x = 78; x < 182; x += 8) rect(x,39,2,17,night)
    for (const x of [89,165]) {
      rect(x,23,6,13,iron)
      rect(x,24,2,11,0xa26766)
      rect(x,25,5,1,night)
      rect(x-1,22,8,2,night)
      rect(x-1,21,8,1,snow)
    }
    poly(night,69,39,85,27,171,27,189,39)
    poly(steel,73,36,85,27,171,27,184,36)
    poly(ice,73,35,85,26,171,26,181,35)
    poly(snow,73,35,85,26,171,26,175,29,100,29,93,33,86,32,82,35)
    for (const [x,y] of [[79,34],[89,31],[95,30],[99,34],[163,31],[173,33]]) {
      rect(x,y,4,1,steel)
      rect(x+2,y-1,3,1,ice)
    }
    for (let x = 74; x < 184; x += 4) rect(x,36,2,1+rand(4),ice)
    rect(70,38,119,2,ink)
    for (const x of [80,94,160,172]) pane(x,43,7,8)
    // Central clock gable.
    poly(0x865261,107,56,107,32,132,15,157,32,157,56)
    poly(0x493448,132,16,155,32,155,56,132,56)
    rect(109,35,46,3,night)
    for (const x of [108,114,124,139,149,154]) rect(x,35,2,21,night)
    path(night,109,33,132,17,155,33)
    path(night,111,35,126,25,126,35)
    path(night,153,35,138,25,138,35)
    rect(131,9,2,11,night)
    rect(129,12,6,1,night)
    line(132,10,132,5,night)
    path(night,126,6,137,6,135,5)
    dot(135,7,night)
    rect(127,5,2,3,night)
    poly(ink,99,36,132,11,165,36,159,38,132,19,105,38)
    poly(ice,98,35,132,10,166,35,160,35,132,15,104,35)
    path(snow,98,34,132,9,166,34)
    path(snow,101,33,132,10,164,34)
    for (const x of [102,104,106,158,161,163]) rect(x,35,1,1+rand(4),ice)
    for (let i = 1; i < 6; i++) {
      const y = 16+i*3
      rect(131-i*4,y,2,2,0xa26766)
      rect(132+i*4,y,2,2,0x714459)
    }
    oval(132,29,8,8,night)
    oval(132,29,6,6,0xc17b59)
    oval(132,29,5,5,lit)
    for (const [x,y] of [[132,25],[128,29],[136,29],[132,33]]) dot(x,y,0x9e5151)
    path(ink,129,27,132,29,134,26)
    glow(132,29,13,amber,.22)
    for (const x of [116,142]) pane(x,41,5,9)
    rect(125,40,15,16,ink)
    for (const x of [126,133]) {
      rect(x,42,6,14,0x754350)
      pane(x+1,43,4,6,gold)
      dot(x+2,51,gold)
    }
    rect(121,38,23,2,ink)
    rect(122,38,21,1,snow)
    rect(122,55,21,1,steel)
    // Wrought-iron shelter with a single suspended signal.
    for (const x of [67,185,217]) {
      rect(x,39,2,17,ink)
      path(ink,x-6,39,x,45,x+6,39)
      rect(x-1,53,4,3,ink)
    }
    for (const [x,w] of [[58,51],[156,71]]) {
      rect(x,37,w,3,night)
      rect(x+1,36,w-2,1,ice)
      rect(x+4,35,w-9,1,snow)
      for (let i = x+2; i < x+w-2; i += 5) rect(i,37,2,1+rand(3),ice)
    }
    line(203,39,200,43,ink)
    rect(196,42,9,10,ink)
    rect(195,43,11,2,ink)
    rect(197,41,7,1,steel)
    oval(200,47,3,3,0x119376)
    oval(200,47,2,2,0x64ffb7)
    glow(200,47,15,0x3fffb2,.41)
    rect(199,46,2,2,0xe1ffe1)
    rect(192,56,17,1,0xa0e7ce)
    // Bench, abandoned trunk, platform lamp and long pools of light.
    rect(76,50,16,2,0x613d49)
    rect(75,53,18,1,ink)
    for (const x of [77,90]) rect(x,51,1,5,ink)
    rect(175,51,7,5,0xa06349)
    path(ink,177,51,177,49,179,49,179,51)
    rect(176,51,1,5,night)
    rect(180,51,1,5,night)
    rect(175,52,7,1,0xd5905d)
    dot(178,53,lit)
    for (const x of [69,107,157]) {
      lamp(x,43)
      glow(x,55,10,amber,.28)
    }
    glow(132,54,18,amber,.38)
    tracks(65)
    for (let i = 0; i < 6; i++) rect(128-i*4,56+i%2,2,1,steel)
    for (const x of [68,104,133,156,200]) {
      const c = x === 200 ? 0x7ae1c2 : 0xe9a375
      glow(x,63,12,c,.23)
      rect(x-4,66,8,1,c)
    }
    // Briars have taken the fence beyond the last platform lamp.
    for (const x of [24,43,222,239,250]) {
      path(night,x,62,x+3,54,x+1,51,x+4,48)
      path(night,x+2,57,x+7,53,x+10,53)
      path(iron,x+4,54,x+6,49,x+5,45)
      rect(x+4,48,2,1,0xae4c59)
      dot(x+10,52,0xc65952)
    }
    telegraph(30,65,16,-2,-7)
    cable(30,18,89,25,5,night)
    telegraph(256,65,15,292,-6)
    cable(217,37,256,17,5,night)
    for (const [x,h] of [[3,51],[16,38],[270,39],[284,59]]) pine(x,67,h,ink,iron)
    snowflakes(77,0)
  }

  // Mirror the near shore into short, horizontally broken ribbons of colour.
  function water(y, shallows, deep) {
    for (let j = y; j < H; j++) {
      const t = (j-y)/(H-y)
      const base = mix(shallows,deep,t)
      for (let x = 0; x < W;) {
        const w = 2+rand(9)
        const offset = rand(5)-2
        for (let i = x; i < Math.min(W,x+w); i++) {
          const u = Math.max(0, Math.min(W-1,i+offset))
          const source = pixels[(2*y-j-1)*W+u]
          dot(i,j,mix(base,source,.51-.32*t))
        }
        x += w
      }
    }
    for (let i = 0; i < 155; i++) {
      const x = rand(W), j = y+rand(H-y)
      const c = mix(pixels[j*W+x],rand(3) ? deep : snow,.22+rand(3)*.07)
      rect(x,j,1+rand(8),1,c)
    }
  }
  function glints(x, y, color, spread) {
    for (let j = y; j < H; j++) {
      const dx = Math.floor(spread*(j-y)/(H-y))+2
      if (rand(4)) rect(x+rand(dx)-dx,j,1+rand(dx*2),1,mix(pixels[j*W+x],color,.4+rand(6)/10))
    }
  }
  function floe(x, y, w) {
    rect(x,y,w,2,steel)
    rect(x+1,y,w-2,1,ice)
    rect(x+Math.floor(w/4),y-1,Math.floor(w/2),1,snow)
  }
  function rookReservoir() {
    // A flooded viaduct disappears into mist and a snapped span.
    const pier = 0x42425e
    for (let x = -14; x < 84; x += 23) {
      rect(x,35,23,3,pier)
      rect(x,33,23,1,pier)
      for (let k = 0; k < 23; k += 5) rect(x+k,34,1,1,pier)
      rect(x,37,5,15,pier)
      poly(pier,x+4,44,x+4,37,x+11,37)
      poly(pier,x+16,37,x+23,37,x+23,44)
    }
    rect(232,37,56,3,pier)
    for (const x of [236,261,283]) {
      rect(x,39,5,13,pier)
      poly(pier,x-4,39,x+9,39,x+2,46)
    }
    path(pier,232,36,221,39,210,39)
    path(pier,274,38,274,27,263,18,259,21,259,30)
    path(pier,267,36,267,29,278,23,287,29)
    for (let x = 0; x < W; x++) {
      const y = 42 + Math.round(2*Math.cos(x/27))
      for (let d = 0; d < 8; d++) {
        const n = (y+d)*W+x
        pixels[n] = mix(pixels[n],snow,.03*d)
      }
    }
    for (let i = 0; i < 38; i++) {
      const x = rand(W), y = 31+rand(18)
      rect(x,y,6+rand(54),1,mix(pixels[y*W+x],snow,.24))
    }
    // Submerged booking hall and a broken cast-iron platform roof.
    rect(63,38,49,14,iron)
    poly(night,59,39,69,26,105,26,117,39)
    poly(steel,62,36,70,26,104,26,113,36)
    path(ice,60,37,69,26,104,26)
    for (let x = 72; x < 97; x += 5) line(x,27,x-4,36,iron)
    path(pier,59,39,56,35,55,29,50,27,50,33,45,38,44,44)
    rect(71,23,4,4,night)
    rect(70,23,6,1,ice)
    rect(64,39,2,13,night)
    for (const x of [67,78,89]) pane(x,41,6,8,x === 89 ? gold : steel)
    rect(68,47,87,6,night)
    rect(65,46,92,2,ice)
    for (let i = 0; i < 4; i++) {
      rect(94-i*4,47+i*2,44+i*4,2,iron)
      rect(94-i*4,47+i*2,44+i*4,1,ice)
    }
    for (const x of [101,132,174]) {
      rect(x,27,3,26,night)
      rect(x,32,1,17,steel)
      rect(x-1,43,5,3,ink)
      path(night,x-9,28,x+1,38,x+10,28)
      path(night,x-8,28,x+1,34,x+9,28)
    }
    poly(night,82,28,102,18,118,18,138,7,159,19,173,19,191,28)
    poly(0x68728c,89,25,103,19,119,19,138,9,157,20,172,20,184,25)
    for (let x = 99; x < 181; x += 6) {
      const top = Math.min(20,10+Math.floor(Math.abs(138-x)*.6))
      line(x,25,x+2,top,night)
      if (rand(3)) line(x+1,24,x+3,top,ice)
    }
    rect(83,26,109,3,ink)
    path(ice,83,26,103,17,118,17,138,6,159,18,173,18,191,26)
    for (const [x,y] of [[105,16],[115,16],[186,24]]) {
      rect(x,y-1,4,2,ink)
      rect(x+2,y-2,2,2,ink)
      dot(x+4,y-2,night)
      dot(x-1,y,ink)
    }
    poly(night,122,26,138,10,154,26)
    poly(iron,127,25,138,13,149,25)
    line(138,3,138,13,night)
    oval(138,20,4,4,night)
    oval(138,20,3,3,0x8997aa)
    path(ink,136,18,138,20,140,20)
    poly(night,157,20,162,20,159,24,166,26,154,26)
    path(ice,172,20,179,24,184,21,191,26)
    path(ink,95,28,94,32,97,36,96,39)
    path(iron,182,27,184,33,182,38,184,41)
    for (const x of [109,121]) {
      rect(x,29,1,5,night)
      lamp(x,35)
    }
    glow(114,41,17,amber,.24)
    // Individual rows on the departures board, and the painter tied to its frame.
    for (const x of [143,167]) rect(x,28,1,5,ink)
    rect(139,31,33,13,ink)
    rect(140,32,31,1,0xc18a6b)
    for (let j = 0; j < 3; j++) {
      const y = 35+j*3
      rect(142,y,4,1,gold)
      rect(149,y,5+rand(7),1,ice)
      rect(163,y,2,1,ice)
      rect(166,y,2,1,j===2 ? amber : ice)
    }
    path(ink,82,52,101,43,129,43,149,51)
    path(steel,82,51,101,42,129,42)
    for (const x of [88,95,137,144]) rect(x,47,1,6,ink)
    water(52,0x60718e,0x15213a)
    glints(110,52,amber,5)
    glints(121,52,gold,6)
    glints(90,52,gold,4)
    for (const x of [0,24,61,73,148,229,264,281]) floe(x,56+rand(17),7+rand(20))
    for (const x of [65,94,134,176,253]) {
      rect(x-6,53,12,1,ice)
      rect(x-10,55,4,1,0xa9b8cb)
    }
    cable(169,43,184,54,3,0xe0aa79)
    rect(168,42,3,2,0xb98466)
    oval(199,61,21,2,night)
    poly(ink,177,53,193,55,217,52,208,61,186,61)
    poly(0x90494a,179,54,195,56,215,53,208,59,186,59)
    path(0xf19a69,177,53,193,55,217,52)
    path(0xc57052,183,57,195,58,212,56)
    path(ink,184,54,188,51,202,51,211,53)
    for (const x of [189,200,207]) line(x,52,x+2,55,0xd78f66)
    line(202,48,189,60,0xe7b076)
    line(189,60,186,62,0x9a6d61)
    dot(182,54,lit)
    rect(188,63,18,1,0x884953)
    rect(201,65,9,1,0x684554)
    rect(174,61,9,1,ice)
    // Power lines and sedge just above the waterline.
    line(254,58,245,21,ink)
    line(255,58,246,21,ink)
    line(240,26,253,23,ink)
    cable(247,24,290,11,7,night)
    cable(247,27,290,14,7,night)
    path(night,242,26,224,42,219,51)
    for (const x of [9,16,33,261,267,282]) {
      for (let i = 0; i < 7; i++) line(x,76,x+rand(16)-8,61+rand(15),ink)
      oval(x,75,12,2,ink)
    }
    for (let i = 0; i < 104; i++) {
      const x = rand(W), y = rand(H)
      line(x,y,x-1,y+2+rand(3),mix(pixels[y*W+x],snow,.24))
    }
  }

  function orchardNine() {
    // The vines and branches have grown through the ribs of the conservatory.
    function branch(x,y,dx,dy,depth,color) {
      const u = x+dx, v = y+dy
      line(x,y,u,v,color)
      if (depth > 1) line(x+1,y,u+1,v,color)
      if (depth) {
        branch(u,v,Math.round(dx*.64)-2-rand(4),-2-rand(4),depth-1,color)
        branch(u,v,Math.round(dx*.64)+2+rand(4),-1-rand(4),depth-1,color)
      } else {
        const c = rand(4) ? ice : 0xe49862
        for (let i = 0; i < 6; i++) rect(u+rand(7)-3,v+rand(4)-2,1+rand(3),1,c)
        rect(u-1,v-2,3,1,snow)
      }
    }
    for (const x of [6,43,235,269]) {
      rect(x,33,2,25,ridge)
      branch(x,40,-6,-6,2,ridge)
      branch(x,39,7,-7,2,ridge)
    }
    drifts(55)
    for (const x of [26,39,50,59,228,240,251,264]) {
      // Rows of older trees, beyond the glass.
      path(iron,x,55,x+2,43,x-4,38,x-3,33)
      path(iron,x+1,48,x+6,42,x+5,37,x+9,33)
      path(steel,x+2,43,x+2,35,x+5,31)
      path(steel,x-4,38,x-9,35,x-10,32)
      rect(x-6,36,3,1,ice)
      rect(x+7,33,3,1,snow)
    }
    for (const x of [54,174]) {
      // Lower glass wings with broken panes and iron glazing bars.
      const peak = x+30
      poly(night,x,55,x,38,peak,23,x+60,38,x+60,55)
      poly(0x567389,x+2,37,peak,25,x+58,37)
      for (let i = 0; i < 7; i++) {
        const a = x+2+i*8
        rect(a,39,7,13,0x36606a)
        rect(a,39,7,4,0x729396)
        line(a+1,43,a+4,39,0xabc0b8)
        rect(a,45,7,1,iron)
        for (let j = 0; j < 5; j++) {
          const h = 2+rand(6)
          rect(a+rand(7),52-h,1,h,rand(3) ? night : 0x6a854e)
        }
        if (i%2 === 0) rect(a,50,5,2,0xe68c54)
      }
      for (let k = -24; k < 30; k += 6) {
        const top = 25+Math.floor(Math.abs(k)/2)
        line(peak+k,37,peak+k,top,night)
        if (k%12 === 0) line(peak+k+1,35,peak+k+1,top,ice)
      }
      path(snow,x-3,38,peak,22,x+62,38)
      path(ink,x-2,39,peak,23,x+61,39)
      rect(x-2,37,63,2,night)
      rect(x,37,61,1,ice)
      for (let k = -12; k <= 12; k += 12) {
        line(peak+k-4,35,peak+k-1,31,ice)
        line(peak+k-2,35,peak+k,32,0xc0d6cb)
      }
    }
    poly(night,206,39,214,39,214,49,209,46,206,48)
    path(ice,206,44,209,41,211,44,213,40)
    line(213,48,207,51,0xc47a53)
    for (const x of [61,76,197,225]) {
      rect(x,49,5,4,0xa2584b)
      rect(x-1,49,7,1,0xe68c54)
      path(0xa6b46a,x+2,48,x+1,46,x-1,45)
      path(0x77935d,x+2,48,x+3,45,x+5,44)
      dot(x-1,44,gold)
    }
    const glass = 0x558999, copper = 0x29414e
    poly(night,101,56,101,34,106,26,117,18,129,14,157,14,170,18,180,26,185,34,185,56)
    poly(glass,103,54,103,34,108,26,118,19,131,15,155,15,168,19,178,26,183,34,183,54)
    rect(103,35,80,17,0x376773)
    rect(103,44,80,9,0x214657)
    for (let x = 106; x < 181; x += 8) {
      const y = 16 + Math.floor((x-143)**2/86)
      line(x,y+7,x+5,y,0x91b3b6)
      line(x,y+4,x+3,y,0xc0cfd2)
      line(x,42,x+4,36,0x678e95)
      if (rand(3) === 0) poly(iron,x,36,x+6,36,x+4,39,x+5,43)
    }
    // A soft glow through the beds and the tops of the surviving vines.
    for (let i = 0; i < 37; i++) {
      const x = 106+rand(75)
      oval(x,48-rand(4),2+rand(3),1+rand(4),rand(2) ? 0x38594f : 0x69835d)
    }
    rect(104,48,78,4,0xca6e46)
    rect(104,49,78,2,gold)
    for (const x of [112,127,162,175]) glow(x,47,14,amber,.47)
    for (const k of [-40,-31,-21,-10,0,10,21,31,40]) {
      const x = 143+k
      path(copper,x,54,x,34,143+Math.round(.85*k),24,143+Math.round(.38*k),15)
      line(x+1,35,x+1,52,iron)
    }
    rect(101,33,85,2,copper)
    rect(101,33,85,1,ice)
    rect(103,43,80,1,copper)
    rect(101,52,85,3,night)
    path(snow,100,34,105,26,116,18,129,13,157,13,170,17,181,26,186,34)
    for (let i = 0; i < 5; i++) rect(105+rand(77),33,1,rand(5),ice)
    poly(night,113,28,119,19,123,24,128,20,131,31,124,27,120,31)
    poly(night,137,19,140,12,148,17,154,14,159,23,151,21,146,26,144,21)
    poly(night,169,32,175,25,178,31,182,32,174,37)
    // The main tree breaks the crown of the glass dome.
    poly(0x3e293c,136,54,141,42,139,32,143,24,145,16,148,17,147,29,145,34,148,45,154,54)
    path(0xb76a4a,148,18,146,29,144,34,147,45,152,53)
    path(0x7f4e4e,143,52,144,43,142,36,143,31)
    const bark = 0x3e2d41
    branch(143,32,-14,-8,2,bark)
    branch(145,27,12,-9,2,bark)
    branch(145,23,-6,-9,2,bark)
    branch(146,19,5,-9,1,bark)
    branch(119,49,1,-17,1,bark)
    branch(120,33,-7,-7,2,bark)
    branch(171,48,4,-15,2,bark)
    path(bark,142,40,136,35,134,30,128,26)
    path(bark,142,38,137,35,135,29,130,26)
    path(bark,147,40,157,34,161,26,169,22)
    path(bark,146,39,156,33,161,25,165,18,164,14)
    path(bark,141,25,133,19,129,12,120,9,117,6)
    path(bark,134,20,129,13,121,10,117,10,112,7)
    path(bark,146,23,154,15,164,12,170,7,181,6)
    path(bark,164,12,171,11,176,14,183,12)
    path(bark,166,10,169,6,168,3)
    path(snow,166,9,170,6,175,5)
    path(snow,131,13,121,8,117,8)
    for (const [x,y] of [[114,6],[123,8],[127,14],[142,5],[153,6],[172,5],[178,7],[181,12],[167,16],[126,24]]) {
      rect(x-2,y,6,2,0xbc6850)
      rect(x-1,y-1,4,2,0xe49156)
      rect(x-2,y-2,5,1,snow)
      rect(x+3,y-1,2,1,0xfcb85b)
      dot(x-3,y+1,0x85464c)
      dot(x+1,y+3,0xe09158)
    }
    path(0xcd845a,143,30,134,25,129,23,121,22)
    path(ice,146,25,156,17,166,15)
    for (const [x,y] of [[133,20],[151,16],[161,19],[109,28],[183,25]]) {
      rect(x,y-2,1,3,bark)
      rect(x-1,y,3,2,0xe57144)
      dot(x,y,lit)
    }
    // The numbered seed vault and long shadows across the frozen beds.
    rect(87,39,18,16,night)
    rect(90,41,12,14,0x446374)
    rect(91,42,10,13,0x253a4a)
    rect(86,38,20,2,snow)
    rect(94,44,4,5,gold)
    rect(95,45,2,2,night)
    rect(94,48,3,1,night)
    rect(97,48,1,2,gold)
    rect(94,50,3,1,gold)
    glow(96,47,9,amber,.32)
    lamp(106,45)
    for (const [x,w] of [[57,12],[99,8],[141,10],[174,6],[228,4],[252,6]]) {
      poly(0x656f99,x,55,x+w,55,x+w-50,74,x-59,74)
      line(x-39,69,x-68,71,steel)
    }
    path(bark,131,56,138,53,142,48,144,51,148,52,153,55,158,55)
    path(0xaf6b50,143,47,145,52,151,54)
    rect(126,55,10,1,snow)
    rect(151,56,11,1,snow)
    for (const x of [66,73,184,192]) {
      rect(x,50,8,6,night)
      rect(x+1,51,6,4,0x975750)
      line(x+1,51,x+6,54,0xd99065)
      rect(x,50,8,1,snow)
    }
    for (const x of [0,38,66,201,246,280]) {
      line(x-9,63,x+29,59,night)
      line(x-8,62,x+29,58,snow)
      for (const a of [x,x+19]) {
        rect(a,56,3,11,iron)
        rect(a-1,55,5,2,snow)
      }
    }
    for (const x of [0,11,271,283]) pine(x,76,37+rand(20),night,steel)
    for (const x of [0,29,70,111,193,248,283]) {
      oval(x,76,25,4,iron)
      oval(x-2,73,17,2,ice)
    }
    glow(215,33,34,0xffc28a,.38)
    snowflakes(137,2)
    for (let i = 0; i < 34; i++) {
      const x = rand(W), y = rand(H)
      rect(x,y,rand(3) ? 1 : 2,1,snow)
    }
  }

  function saintOrra() {
    const rust = 0x98504e, brass = 0xe17b50, soot = 0x312438
    // Dry lightning over the crane yard.
    for (const [x,y] of [[15,19],[43,26],[69,22],[187,15],[244,25],[275,13]]) {
      rect(x,y,7,48-y,ridge)
      rect(x-1,y,9,2,ridge)
      rect(x,y+5,7,3,low)
      for (let j = 4; j >= 0; j--) {
        const u = x-3-j*6, v = y-3-j*2
        oval(u,v,4+j*2,2+j,mix(low,zenith,.12*j))
        rect(u-5,v+2+j,5+j,1,mix(low,sky,.18))
      }
    }
    glow(215,15,27,0xffdbac,.4)
    path(0xeaaaa0,207,0,216,7,208,10,221,15,211,20,214,21,201,33)
    path(lit,208,0,217,7,209,10,222,15,212,20,215,21,202,33)
    path(0xffcc98,215,13,204,14,199,18,194,17,190,20)
    path(0xffcf98,220,16,229,19,226,20,233,24)
    glow(221,15,7,lit,.65)
    for (const [x,y] of [[38,23],[249,21]]) {
      path(night,x,35,x+5,y-8,x+9,36)
      path(night,x-14,y+3,x+5,y-8,x+23,y+2,x-14,y+3)
      rect(x-11,y+4,1,6,night)
      rect(x-13,y+9,4,2,night)
      rect(x+1,y-2,7,5,night)
      rect(x+3,y,4,1,amber)
    }
    function truss(x,y,n) {
      rect(x,y,n*8,1,ink)
      rect(x,y+5,n*8,2,ink)
      for (let i = 0; i < n; i++) {
        const a = x+i*8
        path(night,a,y,a+4,y+5,a+8,y)
      }
    }
    truss(0,35,12)
    truss(185,33,13)
    for (const x of [13,37,61,211,235,259,283]) {
      rect(x,39,3,23,night)
      path(night,x-5,40,x,46,x+7,40)
    }
    for (const [x,top,w] of [[84,16,10],[104,5,14],[128,11,11],[162,18,9]]) {
      poly(ink,x-2,45,x,top,x+w,top,x+w+3,45)
      rect(x+1,top+1,w-2,36-top,soot)
      rect(x+2,top+2,2,32-top,rust)
      for (let j = top+4; j < 31; j += 7) {
        rect(x,j,w,3,iron)
        rect(x+1,j,4,2,rust)
        rect(x-1,j+3,w+2,1,ink)
      }
      rect(x-1,top,w+3,3,ink)
      rect(x,top,w,1,brass)
      for (let j = top+4; j < 28; j += 3) rect(x+w-2,j,3,1,steel)
      line(x+w,top+3,x+w,28,iron)
      glow(x+3,top,7,amber,.35)
    }
    // Riveted pipework climbs the sawtooth roof.
    for (let i = 0; i < 5; i++) {
      const x = 70+i*26
      poly(ink,x,57,x,38,x+22,27,x+22,37,x+26,37,x+26,57)
      poly(rust,x+4,38,x+20,30,x+20,38)
      line(x+6,37,x+20,31,amber)
      for (let j = 0; j < 4; j++) {
        const a = x+2+j*6
        rect(a,40,4,14,soot)
        rect(a,42,4,4,0xb44c3f)
        if (rand(3)) rect(a,43,4,2,amber)
        rect(a,49,4,2,rust)
      }
    }
    for (const [x,y,z] of [[69,27,100],[113,21,148],[152,24,181],[194,39,220]]) {
      rect(x,y,5,54-y,ink)
      rect(x,y,z-x,5,ink)
      rect(z-3,y,5,54-y,ink)
      rect(x+1,y+1,z-x-1,2,iron)
      rect(x+1,y+1,2,51-y,rust)
      rect(z-2,y+2,2,50-y,iron)
      for (let a = x+5; a < z-4; a += 8) rect(a,y-1,2,7,night)
    }
    function gear(x,y,r,body,edge) {
      for (let i = 0; i < 12; i++) {
        const a = i*Math.PI/6, dx = Math.cos(a), dy = Math.sin(a)
        const u = Math.round(x+dx*(r+1)), v = Math.round(y+dy*(r+1))
        rect(u-2,v-2,5,5,body)
        rect(u-2,v-2,4,1,edge)
      }
      oval(x,y,r,r,edge)
      oval(x,y,r-1,r-1,body)
      oval(x,y,r-4,r-4,rust)
      oval(x,y,r-5,r-5,0x673c49)
      for (let i = 0; i < 6; i++) {
        const a = i*Math.PI/3
        const u = Math.round(x+Math.cos(a)*(r-3)), v = Math.round(y+Math.sin(a)*(r-3))
        line(x,y,u,v,body)
        line(x+1,y,u+1,v,body)
        line(x,y+1,u,v+1,body)
        dot(u,v,brass)
      }
      oval(x,y,4,4,edge)
      oval(x,y,3,3,body)
      rect(x-1,y-1,3,3,rust)
    }
    gear(178,41,15,ink,brass)
    gear(113,44,11,night,rust)
    // A white-hot furnace. One iron door stands open.
    oval(144,39,19,17,ink)
    rect(125,39,39,19,ink)
    oval(144,39,16,14,rust)
    rect(128,39,33,18,rust)
    oval(144,40,14,13,soot)
    rect(130,40,29,17,soot)
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI*i/10
      line(144+Math.round(15*Math.cos(a)),40-Math.round(14*Math.sin(a)),
           144+Math.round(18*Math.cos(a)),40-Math.round(16*Math.sin(a)),ink)
    }
    oval(144,42,10,10,0xf46234)
    rect(134,42,21,14,0xf46234)
    rect(136,44,17,12,amber)
    for (let i = 0; i < 17; i++) {
      const x = 136+i
      const y = 41+rand(11)
      poly(gold,x,56,x,y,x+3,56)
      rect(x,48+rand(7),1,7,lit)
    }
    rect(134,55,21,2,lit)
    poly(ink,153,36,166,31,166,58,153,55)
    poly(iron,155,37,164,34,164,55,155,53)
    path(brass,155,36,165,32,165,56)
    poly(soot,157,39,162,37,162,51,157,50)
    rect(154,36,1,19,brass)
    rect(160,44,5,2,night)
    rect(160,44,4,1,rust)
    for (const x of [128,131,159,162]) for (const y of [41,49,53]) dot(x,y,brass)
    rect(0,57,W,10,night)
    for (let i = 0; i < 90; i++) rect(rand(W),55+rand(12),rand(10),1,rand(2)?iron:soot)
    for (let i = 0; i < 22; i++) rect(127+rand(28),56+rand(8),2+rand(14),1,rand(3)?rust:amber)
    glow(143,49,30,0xff6123,.4)
    glow(144,51,13,lit,.55)
    for (const x of [47,197,225]) {
      for (const a of [x+6,x+22]) {
        oval(a,60,4,4,ink)
        oval(a,60,2,2,iron)
      }
      poly(ink,x,48,x+29,48,x+24,59,x+5,59)
      poly(iron,x+2,50,x+27,50,x+23,57,x+6,57)
      for (let j = 3; j < 23; j += 5) line(x+j,50,x+j+3,57,night)
      poly(ink,x,49,x+7,46,x+13,47,x+18,44,x+29,49)
      rect(x,48,29,1,brass)
    }
    tracks(65)
    for (const y of [66,72]) {
      rect(121,y,40,1,rust)
      rect(134,y,18,1,brass)
      rect(137,y,8,1,gold)
    }
    glow(144,63,22,0xff6026,.27)
    for (const x of [3,20,249,270,285]) {
      const h = rand(18)
      poly(ink,x-18,76,x-12,65-h,x-1,62-h,x+15,69-h,x+26,76)
      line(x-12,65-h,x-1,62-h,steel)
    }
    for (let i = 0; i < 108; i++) {
      const x = rand(W), y = rand(H)
      dot(x,y,rand(4) ? 0xa57981 : gold)
    }
    for (let i = 0; i < 36; i++) {
      const x = 124+rand(29), y = 16+rand(39)
      line(x,y,x+1,y-1,rand(4)?amber:lit)
    }
  }

  function radioLark() {
    // Stay wires lead from the two snow anchors up to the beacon.
    for (const x of [0,14,24,36,51,67,81,210,226,240,254,265,280]) {
      pine(x,58,14+rand(20),night,steel)
    }
    drifts(53)
    for (const x of [62,81,215,237]) {
      const start = x === 62 || x === 237 ? 12 : 26
      line(150,start,x,55,night)
      rect(x-2,53,5,3,night)
    }
    function mastLeg(y) { return 1+Math.floor((y-9)**2/180) }
    for (let y = 9; y <= 49; y += 7) {
      const w = mastLeg(y), bottom = mastLeg(y+7)
      line(150-w,y,150+bottom,y+7,night)
      line(150+w,y,150-bottom,y+7,iron)
      rect(149-w,y,w*2+3,2,ink)
      rect(149-w,y,w*2+3,1,steel)
      for (const dir of [-1,1]) {
        line(150+dir*w,y,150+dir*bottom,y+7,ink)
        line(151+dir*w,y,151+dir*bottom,y+7,iron)
      }
      line(149-w,y,149-bottom,y+7,steel)
      rect(149-w,y,2+w,1,ice)
    }
    for (const y of [15,27]) {
      rect(142,y,17,1,night)
      for (const x of [142,158]) {
        rect(x-1,y-2,2,5,night)
        rect(x-1,y-2,2,1,ice)
      }
    }
    rect(149,17,1,29,night)
    rect(151,17,1,29,steel)
    for (let i = 20; i < 48; i += 4) rect(149,i,3,1,iron)
    rect(142,31,17,3,night)
    rect(142,31,17,1,ice)
    rect(145,32,1,2,0xed665b)
    rect(155,32,1,2,0xed665b)
    rect(149,5,3,6,ink)
    rect(148,5,5,4,0xa1274c)
    rect(149,4,3,4,0xff3f46)
    dot(150,5,lit)
    glow(150,6,13,0xff3246,.62)
    rect(148,5,5,1,0xff675e)
    rect(150,4,1,3,0xff9f7e)
    dot(150,5,0xfff0ce)
    rect(137,53,27,3,steel)

    // The drift reaches the sill of the post office.
    rect(85,39,58,17,0x68465b)
    for (let y = 40; y < 55; y += 3) rect(86,y,57,1,0x442f46)
    poly(ink,75,42,92,28,127,28,148,42)
    poly(ice,76,40,92,27,127,27,147,40)
    poly(snow,76,40,92,27,127,27,138,34,132,34,123,31,104,34,97,33,90,38)
    for (let x = 81; x < 142; x += 3) rect(x,40,2,rand(5),ice)
    for (const [x,y] of [[85,38],[91,35],[96,36]]) {
      rect(x,y,5,1,steel)
      rect(x+1,y-1,4,1,ice)
    }
    rect(89,26,4,6,iron)
    rect(89,26,1,6,steel)
    rect(88,26,6,2,night)
    rect(88,25,6,1,snow)
    poly(night,105,56,105,37,120,23,136,37,136,56)
    poly(0x885149,108,55,108,37,120,26,133,37,133,55)
    poly(ink,100,39,120,20,141,39,137,40,120,26,105,40)
    poly(ice,100,38,120,19,141,38,136,38,120,24,104,38)
    path(snow,100,37,120,18,141,37)
    path(snow,102,36,120,19,140,37)
    rect(113,32,15,9,night)
    rect(115,33,11,6,gold)
    path(night,115,33,120,37,125,33)
    glow(120,35,10,gold,.3)
    rect(114,42,13,14,ink)
    rect(116,43,9,13,0x864949)
    pane(117,44,7,5,gold)
    dot(123,52,lit)
    pane(89,44,11,8)
    lamp(110,45)
    lamp(130,45)
    oval(95,57,20,4,ice)
    oval(97,55,16,2,snow)
    rect(111,55,20,2,iron)
    rect(109,57,24,2,night)
    rect(109,57,24,1,ice)
    rect(134,49,6,9,0xa83949)
    rect(134,50,6,1,ink)
    rect(135,52,4,2,0xffcb95)
    rect(139,53,3,4,0x58273e)
    rect(133,48,8,2,snow)
    rect(132,57,12,1,snow)
    glow(119,54,18,amber,.42)
    glow(95,51,13,amber,.24)

    // A receiving dish crouches in the lee of the tower.
    rect(173,43,6,14,night)
    path(ink,166,56,177,44,186,56)
    rect(164,55,25,2,iron)
    poly(night,169,28,195,46,192,49,183,50,175,47,170,41,168,34)
    poly(steel,170,30,193,46,189,48,181,47,174,43,170,38)
    path(iron,169,29,176,41,183,46,193,47)
    path(night,169,33,175,44,187,49)
    poly(ice,169,27,176,28,186,34,196,44,196,47,189,45,177,37,169,30)
    path(snow,169,27,176,28,188,35,195,42)
    path(0xdee6ec,172,30,181,36,187,41,193,44)
    path(night,172,30,195,26,193,43)
    line(182,37,195,26,iron)
    rect(193,24,5,4,ink)
    rect(194,24,4,1,snow)
    // Tattered wind cone, buried posts and streaks scoured across the drifts.
    rect(216,26,2,30,night)
    rect(215,25,4,2,ice)
    poly(0xc45652,215,28,215,34,198,29,198,27)
    poly(snow,210,28,210,32,206,31,206,28)
    poly(snow,202,28,202,30,200,30,200,28)
    rect(215,31,1,24,steel)
    for (const [x,y,w] of [[37,59,61],[175,65,56],[224,59,38],[258,68,60]]) {
      oval(x,y,w,5,ice)
      oval(x,y-2,w-4,2,snow)
    }
    for (const [x,y] of [[6,65],[42,70],[74,68],[165,69],[205,66],[255,63],[283,58]]) {
      rect(x-1,y-8,3,9,night)
      rect(x-2,y-9,5,2,snow)
    }
    cable(6,60,42,65,3,iron)
    cable(42,65,74,63,4,iron)
    cable(165,64,205,61,3,iron)
    cable(205,61,255,58,4,iron)
    cable(255,58,283,53,3,iron)
    for (let i = 0; i < 10; i++) {
      const x = 119-Math.round(i**1.6*.7)
      rect(x+(i%2)*3,59+i,2,1,steel)
    }
    for (const x of [45,195,237]) {
      const y = 61+Math.round(Math.sin(x)*4)
      rect(x-12,y,21,1,mix(snow,ice,.38))
      rect(x-17,y+2,37,1,mix(ice,steel,.17))
    }
    for (const x of [6,12,22,263,277,288]) pine(x,78,35+rand(21),ink,iron)
    for (const x of [12,46,100,189,224,274]) {
      oval(x,78,43,6,iron)
      oval(x-2,75,40,3,steel)
      rect(x-8,72,21,1,ice)
    }
    snowflakes(172,4)
    for (let i = 0; i < 42; i++) {
      const x = rand(W), y = rand(H)
      line(x,y,x-5-rand(6),y+1,mix(pixels[y*W+x],snow,.37))
    }
  }

  function terminus() {
    // The thaw has opened a channel between the headlands.
    for (const x of [5,13,27,35,44,54,59,72,81,231,242,248,255,266,277,285]) {
      const y = 44-Math.round(Math.abs(x-144)/18)+rand(6)
      const w = 5+rand(6)
      rect(x,y,w,47-y,ridge)
      poly(ridge,x-1,y,x+Math.floor(w/2),y-rand(6)-1,x+w+1,y)
      for (let a = x+1; a < x+w; a += 3) if (rand(3)) rect(a,y+2,1,2,gold)
    }
    rect(0,44,W,4,0x938398)
    for (let i = 0; i < 54; i++) rect(rand(W),44+rand(4),rand(11),1,rand(2) ? 0xf3b682 : low)
    for (const [x,y] of [[48,17],[60,13],[71,19],[208,9],[223,16],[231,12]]) {
      path(iron,x-3,y,x-1,y+1,x,y+2,x+2,y,x+4,y)
    }
    // A warm stone causeway carries the last twelve lights into town.
    rect(155,44,119,6,0x907c98)
    rect(178,45,46,3,0xcf8e82)
    rect(188,46,19,3,0xe8a575)
    rect(191,47,10,1,lit)
    rect(186,49,12,1,0xffbd83)
    rect(155,40,102,1,iron)
    for (let x = 155; x < 258; x += 17) {
      rect(x,41,17,3,night)
      rect(x,43,4,8,night)
      poly(night,x+3,48,x+3,43,x+8,43)
      poly(night,x+12,43,x+17,43,x+17,48)
      rect(x,41,17,1,0xb96c59)
      path(0x714759,x+3,49,x+3,47,x+7,43,x+12,43,x+16,47)
    }
    for (let i = 0; i < 12; i++) {
      const x = 165+i*8
      rect(x,37,1,5,ink)
      rect(x-1,35,3,4,night)
      rect(x,36,1,2,lit)
      glow(x,37,5,amber,.46)
    }
    // Turbine hall, copper pipes, and the old lighthouse over its east wall.
    poly(night,66,50,78,43,104,39,138,41,156,39,177,50)
    rect(78,36,62,12,0x9a5659)
    rect(82,34,20,14,0x613f54)
    poly(night,74,37,88,26,116,26,128,37)
    poly(0x43707b,76,35,88,26,116,26,126,35)
    path(snow,75,35,88,25,116,25,127,35)
    for (let x = 89; x < 104; x += 4) line(x,27,x-7,35,0x315062)
    rect(76,35,24,2,night)
    for (let x = 82; x < 105; x += 7) pane(x,38,4,6,gold)
    rect(97,23,4,10,iron)
    rect(96,22,6,2,night)
    rect(97,22,4,1,snow)
    poly(iron,98,49,98,29,117,16,137,29,137,49)
    poly(0xca7c60,100,47,100,30,117,19,134,30,134,47)
    poly(0x8e4f54,102,47,102,31,118,22,132,31,132,47)
    path(ink,94,31,117,15,140,31)
    path(snow,94,30,117,14,140,30)
    rect(112,22,10,4,night)
    rect(113,22,8,3,gold)
    rect(116,22,1,3,night)
    for (const x of [101,130]) {
      rect(x,30,3,17,night)
      rect(x+1,31,1,16,amber)
    }
    // A great radial wheel dipping into the spillway.
    oval(117,41,14,14,night)
    oval(117,41,12,12,0xd18d69)
    oval(117,41,11,11,0x283c53)
    for (let i = 0; i < 12; i++) {
      const a = i*Math.PI/6
      const x = Math.round(11*Math.cos(a)), y = Math.round(11*Math.sin(a))
      line(117,41,117+x,41+y,0xca865d)
      line(118,41,118+x,41+y,0x745363)
      dot(117+x,41+y,lit)
    }
    oval(117,41,4,4,night)
    oval(117,41,2,2,gold)
    dot(117,41,lit)
    glow(117,41,9,amber,.3)
    poly(ink,133,47,139,17,151,17,157,47)
    poly(0xffcc88,135,46,140,18,150,18,155,46)
    poly(0xb66b61,135,46,140,18,145,18,142,46)
    poly(0x884559,138,27,139,21,151,21,152,27)
    poly(0xe46645,144,27,145,21,151,21,152,27)
    path(0xffe6b7,151,27,154,44,154,45)
    for (const [x,y] of [[140,28],[139,36],[143,34],[151,37],[150,41],[146,23]]) {
      rect(x,y,2,1,0xd99061)
    }
    rect(138,26,15,1,0x963c41)
    rect(137,35,17,1,0xe29b66)
    rect(137,44,17,2,0x99545a)
    rect(145,30,4,6,night)
    rect(147,31,1,4,gold)
    rect(144,35,6,1,0x794352)
    rect(143,39,6,7,night)
    rect(144,40,4,5,gold)
    rect(134,17,23,3,night)
    rect(132,14,26,1,iron)
    for (let x = 133; x < 159; x += 4) rect(x,14,1,4,iron)
    rect(138,9,15,9,night)
    rect(140,10,11,6,gold)
    rect(142,10,7,6,lit)
    rect(144,2,2,6,iron)
    poly(ink,135,10,145,3,155,10)
    poly(0x3c6873,138,9,145,4,152,9)
    path(snow,145,4,153,9)
    rect(135,9,21,1,ink)
    for (const x of [142,148]) rect(x,10,1,6,iron)
    rect(140,12,11,1,0xa0694e)
    rect(144,10,3,6,lit)
    for (let i = 0; i < 40; i++) {
      const x = 153+i
      const h = Math.floor(i/15)
      for (let y = 12-h; y <= 13+h; y++) dot(x,y,mix(pixels[y*W+x],lit,(40-i)/120))
    }
    glow(145,13,18,amber,.55)
    glow(145,13,8,lit,.74)
    rect(144,11,3,3,0xfff9ce)
    rect(67,47,109,3,night)
    rect(74,47,96,1,0xba7961)
    for (let x = 73; x < 173; x += 7) {
      rect(x,48,4,2,iron)
      dot(x+3,48,0xb98573)
    }
    water(50,0x71879f,0x253651)
    glints(195,50,0xffbf78,19)
    for (let y = 50; y < 72; y += 2) {
      const x = 193+rand(7)-3
      rect(x,y,2+rand(5),1,y < 60 ? lit : gold)
    }
    glints(146,50,gold,7)
    for (const x of [165,181,213,229,245]) glints(x,50,0xf6a060,4)
    for (let i = 0; i < 52; i++) {
      const y = 48+rand(13)
      const x = 106+rand(18)-Math.floor((y-49)/2)
      rect(x,y,1+rand(6),1,rand(3) ? 0x80b9c9 : 0xe7ede0)
    }
    for (const x of [106,109,113,122,127]) {
      rect(x,47,1,5,0x93d8d1)
      rect(x-1,46,1,3,0x5087a4)
      dot(x+1,51,lit)
    }
    for (const x of [32,61,84,95,125,162,210,233,251,277]) floe(x,54+rand(17),8+rand(15))
    // The approach curves past the last signal box, out over the open sea.
    poly(night,0,45,68,45,85,49,50,54,0,70)
    poly(iron,0,47,79,47,58,50,0,62)
    path(ice,0,54,36,48,78,47)
    path(snow,0,60,49,49,80,48)
    for (let i = 0; i < 7; i++) line(i*8,54-i,i*8+3,59-i*2,ink)
    rect(46,27,2,24,ink)
    rect(42,28,10,2,ink)
    lamp(51,32)
    cable(-2,17,47,28,6,night)
    for (let i = 0; i < 30; i++) {
      const x = rand(76), y = 54+Math.floor(x/4)+rand(12)
      for (const u of [x,287-x]) {
        oval(u,y,7+rand(9),4,night)
        oval(u-1,y-3,6,2,iron)
        rect(u-2,y-5,6,1,ice)
      }
    }
    for (const x of [0,10,24,265,279,287]) pine(x,70,19+rand(22),ink,iron)
    for (const x of [26,39,259,269]) {
      rect(x,59,4,15,ink)
      rect(x,59,4,1,snow)
      rect(x,63,4,2,0xa16a58)
    }
    cable(26,63,39,63,3,ink)
    cable(259,63,269,63,3,ink)
    for (const x of [0,12,29,54,229,249,277]) oval(x,76,20,5,ink)
    // The first crocuses are opening in pockets of thawed earth.
    for (const [x,y] of [[11,66],[33,69],[48,67],[62,68],[233,69],[256,66],[269,68]]) {
      path(0x526557,x-4,69,x,73,x+3,68)
      line(x,73,x-1,y,0x7d995a)
      rect(x-2,y,2,2,0xffb05a)
      dot(x-2,y,lit)
      dot(x+3,68,0x9cae6d)
    }
  }

  skyAndLand()
  const stations = [briarJunction,rookReservoir,orchardNine,saintOrra,radioLark,terminus]
  stations[index]()

  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  const frame = ctx.createImageData(W,H)
  for (let i = 0; i < pixels.length; i++) {
    const color = pixels[i], p = i*4
    frame.data[p] = color >> 16
    frame.data[p+1] = (color >> 8) & 255
    frame.data[p+2] = color & 255
    frame.data[p+3] = 255
  }
  ctx.putImageData(frame,0,0)
}
