/* Brass Tides · plates from the bathysphere's field guide */
(function () {
  'use strict';

  const plates = [
    ['Opaline Bell', 'Each gold fleck keeps glowing for one heartbeat after the bell contracts.', 240, 318, jelly],
    ['Giltfin Dart', 'A flash passes down the shoal just before every turn.', 152, 72, dart],
    ['Rose Nautilus', 'The newest chamber sings a low note as it fills with gas.', 212, 166, nautilus],
    ['Veilwing Ray', 'The stars on its wings brighten in pairs as it banks.', 330, 204, ray],
    ['Prism Squid', 'Ripples of colour run from the eyes to the tip of the mantle.', 278, 142, squid],
    ['Ribbon Regent', 'It tastes distant currents with the two red streamers on its brow.', 366, 148, regent],
    ['Vesper Angler', 'Its lure mimics the last faint glimmer of a sinking shell.', 238, 178, angler],
    ['Cathedral Whale', 'A single call sets every glass spire on its back humming.', 438, 232, whale]
  ];
  const gardens = [kelp, coral, lanterns, grass, sponges, plumes];
  const mint = '#b7fff1', ice = '#e6fff6', gold = '#ffdb83', ink = '#082337';

  // Compact drawing helpers. Each plate owns its paint servers, including guide copies.
  let serial = 0;
  function paint(id) {
    let defs = '', count = 0;
    function gradient(type, coords, stops) {
      const key = id + '-' + (++count);
      defs += '<' + type + ' id="' + key + '" ' + coords + '>' + stops.map((s, i) => {
        const [color, opacity, offset] = typeof s === 'string' ? [s] : s;
        const pos = offset == null ? i / (stops.length - 1) : offset;
        return '<stop offset="' + pos + '" stop-color="' + color + '"' +
          (opacity == null ? '' : ' stop-opacity="' + opacity + '"') + '/>';
      }).join('') + '</' + type + '>';
      return 'url(#' + key + ')';
    }
    return {
      linear: (stops, x = 0, y = 1) => gradient('linearGradient', 'x2="' + x + '" y2="' + y + '"', stops),
      radial: (stops, x = .5, y = .5, r = .5) => gradient('radialGradient', 'cx="' + x + '" cy="' + y + '" r="' + r + '"', stops),
      stamp: art => {
        const key = id + '-' + (++count);
        defs += '<g id="' + key + '">' + art + '</g>';
        return '<use href="#' + key + '"/>';
      },
      defs: () => defs
    };
  }
  const path = (d, fill, stroke, weight = 1, alpha = 1) =>
    '<path d="' + d + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + weight + '"' : '') +
    (alpha === 1 ? '' : ' opacity="' + alpha + '"') + '/>';
  const line = (d, color, weight, alpha) => path(d, 'none', color, weight, alpha);
  const oval = (x, y, rx, ry, fill, opacity = 1) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" opacity="' + opacity + '"/>';
  const dots = (points, color) => points.map(([x, y, r = 1]) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>').join('');
  const layer = (name, art) => '<g class="btfa-' + name + '">' + art + '</g>';
  const place = (transform, art) => '<g transform="' + transform + '">' + art + '</g>';
  const gleam = (x, y, size, color = ice) => place('translate(' + x + ' ' + y + ') scale(' + size + ')',
    path('M0 -1Q.06 -.08 .77 0Q.06 .08 0 1Q-.06 .08 -.77 0Q-.06 -.08 0 -1Z', color));
  function eye(x, y, size, color = gold) {
    return place('translate(' + x + ' ' + y + ') scale(' + size + ')',
      dots([[0, 0, 1.22]], ink) + dots([[0, 0, 1]], color) +
      dots([[-.12, -.04, .68]], '#041827') + dots([[-.43, -.4, .26], [.35, .18, .1]], ice));
  }

  function jelly(s) {
    const bell = s.radial([['#baffec', .96], ['#53f5df', .94, .29], ['#1bc1c9', .91, .54],
      ['#167ca3', .9, .8], ['#12395f', .95]], .38, .23, .79);
    const opal = s.linear([['#fffbd8', .78], ['#a8ffe1', .25], ['#37c4cb', .06], ['#c5cdff', .59]], .15);
    const skirt = s.linear(['#062a51', '#175780', '#43d4d7', '#99ffdd']);
    const silk = s.linear([['#9bffe3', .83], ['#4feadc', .71], ['#38b9d1', .54],
      ['#a395ed', .36], ['#7df6e5', .04]]);
    const thread = s.linear(['#68ece5', '#78ffdf', ['#61d6f1', .8], ['#baa7ff', .28]]);
    const fire = s.radial([['#fffad7', .94], ['#ffda7e', .48, .24], ['#ffbe61', 0]]);
    const light = s.radial([['#c3fff4', .87], ['#64ffe6', .42, .47], ['#32f1ef', 0]]);
    const dome = 'M18 96C19 62 45 26 81 15C110 5 146 11 171 26C196 41 212 64 218 92';
    const rim = 'C216 103 205 109 197 106Q190 119 175 114Q165 128 149 120Q134 134 117 123Q100 135 84 120Q68 128 57 115Q41 120 36 107Q23 110 18 96';
    const ribs = 'M101 15C65 26 36 61 36 107M105 15C79 33 53 70 57 115M109 15C91 41 80 91 84 120M112 15C115 43 114 87 117 123M116 15C139 42 149 91 149 120M121 16C161 40 177 88 175 114M126 16C177 35 199 73 197 106';
    const arms = s.stamp(path('M-9-6C-18 18 7 28-8 43C-27 60 4 72 0 85C-5 104-17 105-9 124Q-2 138-9 151C8 135-3 120 9 109C22 95 4 88 8 75C18 62 2 52 10 38C21 19 3 13 9-5Z', silk) +
      path('M-6 7C15 29-19 41 2 57S-1 88 1 101Q8 118-9 149Q0 130-6 119C-18 99 15 82-6 63S8 34-6 7Z', opal) +
      line('M-6 7C15 29-17 42 1 57S-1 88 1 101Q8 118-9 149', thread, 1.3, .92) +
      line('M5 5Q17 20 9 37M-8 48Q-17 56-5 68M9 85Q16 96 5 107M-9 109Q-14 120-7 130', mint, .85, .7) +
      dots([[7, 27, 1.6], [3, 32, .9], [-9, 55, 1.4], [6, 74, 1.4], [7, 99, 1.1], [-7, 119, .9]], '#ffda91'));
    const lace = line('M28 98C17 145 56 152 33 190S1 231 29 255M45 106C78 140 20 167 49 200S76 246 49 280M70 111C60 163 16 179 56 213S82 250 76 274M118 114C144 168 84 185 111 226S148 261 117 297M159 109C142 140 203 155 174 205S159 249 182 276M193 101C181 155 226 148 206 191S172 214 202 243', thread, 1.15, .81) +
      line('M34 95C26 150 56 149 34 202M57 99C36 146 97 158 54 220M110 109C91 164 129 186 96 215S87 274 98 291M175 110C179 163 211 155 191 199S179 238 195 249M207 94C227 165 188 148 212 205', '#77ece8', .76, .52);
    const strands = 'M36 107C61 140 23 162 55 194S54 241 33 267M84 118C75 162 38 181 79 218S84 277 72 297M117 117C91 165 155 178 130 224S136 276 116 307M149 120C177 182 113 201 161 241Q183 261 148 293M195 101C208 153 160 167 190 210Q213 242 173 262';
    const front = line(strands, thread, 1.85) +
      line('M38 115Q50 134 43 151M84 125Q77 145 68 158M131 221Q114 246 126 261M157 144Q161 160 148 182M183 190Q182 201 195 217', ice, 1.12, .91) +
      dots([[43, 149, 1.65], [47, 184, 1], [60, 200, 1.6], [46, 253, 1.5], [33, 267, 1.5], [69, 156, 2], [81, 220, 1.2], [91, 246, 1.8], [72, 297, 1.3], [128, 222, 2], [125, 267, 1.35], [157, 157, 1.3], [152, 178, 1.8], [164, 244, 1.7], [183, 199, 1.8], [193, 237, 1.2]], '#ffdf9a') +
      layer('cascade', line(strands, '#fff1aa', 3.25));
    const freckles = [[32, 84, 1.4], [36, 76, 2], [42, 72, .9], [43, 91, 1.3], [46, 98, 2.2],
      [51, 84], [54, 74, 1.4], [55, 56, 1.8], [61, 93, 1.8], [67, 102, 2.4], [70, 93],
      [75, 96, 1.2], [79, 83, 1.9], [85, 100, 1.1], [92, 96, 1.4], [98, 106, 2.5],
      [104, 100, .85], [111, 107, 1.38], [115, 91, 1.5], [123, 102, 1.4], [130, 97, 2.3],
      [134, 105, 1.35], [140, 99, .9], [142, 86, 1.6], [151, 92, 1.2], [157, 104, 2.4],
      [163, 99, 1.2], [165, 90, 1.65], [173, 95, 1], [179, 80, 1.1], [182, 91, 2.4],
      [187, 97, 1.2], [193, 85, 1.6], [190, 73, .9], [202, 89, 2], [207, 83, 1.2],
      [139, 34, 1.7], [146, 40, .9], [153, 43, 1.6], [156, 51, 1.1], [74, 52, 1.2], [68, 61, 1.8]];
    const sparks = [[36, 76], [67, 102], [98, 106], [130, 97], [157, 104], [182, 91], [202, 89]];
    const canopy =
      path('M19 94C41 126 192 127 217 91C211 136 29 150 19 94Z', skirt, '#7efee6', 1.4) +
      path(dome + rim + 'Z', bell, '#94ffec', 1.85) +
      path('M101 15C64 26 35 62 36 106Q21 110 19 96C23 56 58 20 101 15ZM109 15C84 43 80 91 84 120Q68 128 57 115C54 70 81 35 109 15ZM115 15C138 45 148 89 149 120Q134 134 117 123C116 79 116 48 115 15ZM124 16C174 33 198 73 197 106Q190 119 175 114C180 82 160 39 124 16Z', opal) +
      line(ribs, '#084c72', 3.2, .24) + line(ribs, '#d1fff1', 1.16, .69) +
      line('M25 92Q31 57 59 36M43 99Q43 70 66 44M64 106Q62 75 78 50M91 111Q87 72 98 44M123 109Q122 73 119 56M154 108Q154 66 137 41M181 102Q180 68 157 39M202 96Q199 69 189 58', mint, .78, .65) +
      path('M31 62C58 12 118-6 170 29C123 9 74 30 55 55Q36 77 31 62Z', opal) +
      line('M45 46Q64 23 92 19M101 17Q113 15 131 18M166 29Q195 47 204 70', ice, 2.2, .92) +
      line('M39 55L40 53M67 36Q77 29 85 28M186 61Q193 72 192 80', ice, 1.4, .83) +
      oval(112, 62, 46, 40, light, .5) +
      path('M112 66C91 58 99 35 111 37S128 55 112 66C123 42 147 55 140 68S120 81 112 66C134 76 125 94 113 94S94 74 112 66C100 85 80 76 84 62S103 48 112 66Z', '#cbfff4', '#e4fff5', 1.9, .48) +
      line('M112 63C107 58 99 43 111 42S118 57 112 63ZM117 66Q134 52 135 65T117 66ZM113 71Q127 88 114 89T113 71ZM106 66Q89 77 89 64T106 66Z', '#348c9d', 1.18, .54) +
      layer('bloom', oval(115, 63, 106, 65, light)) +
      oval(112, 66, 12, 12, fire, .85) + dots([[112, 66, 2.65]], '#fff8c6') +
      line('M218 92' + rim, '#71e6e2', 4.7, .53) + line('M218 92' + rim, ice, 1.5) +
      line('M28 93Q33 100 38 96Q45 109 57 104Q72 118 84 111Q100 125 117 114Q135 123 149 111Q165 117 176 104Q188 110 197 98Q204 102 211 94', '#97ffff', 1.1, .9) +
      layer('signal', sparks.map(([x, y]) => oval(x, y, 10, 10, fire)).join('')) +
      dots(freckles, '#ffe49a') + dots(sparks.map(([x, y]) => [x, y, 1.12]), '#fffcd5') +
      dots([[36, 107, 2.2], [57, 115, 2.4], [84, 120, 2.5], [117, 123, 3], [149, 120, 2.5], [175, 114, 2.4], [197, 106, 2.2]], ice) +
      layer('glint', gleam(67, 102, 6.8) + gleam(130, 97, 6) + gleam(182, 91, 5.5) + gleam(53, 40, 4.8) + gleam(112, 66, 9.5));
    return place('rotate(-8 118 108)',
      oval(118, 94, 119, 90, light, .23) +
      layer('stream', lace) +
      layer('ripple', place('translate(81 108) rotate(7) scale(.8 .9)', arms) +
        place('translate(150 107) rotate(-7) scale(-.91 .93)', arms)) +
      layer('stream', place('translate(118 108) rotate(4) scale(1.13 1.16)', arms)) +
      layer('ripple', front) + layer('bell', canopy));
  }

  function dart(s) {
    const flank = s.linear(['#4ad8ce', '#176389', '#6eeadc', '#fff1c1', '#3885a0']);
    const fin = s.linear(['#ffedab', '#edac4c', '#9d4c50'], .25);
    return layer('tail',
      path('M95 34Q118 31 146 6Q145 21 128 35Q143 47 145 65Q122 43 95 39Z', fin, '#ffdc85', 1.5) +
      line('M111 36Q130 30 142 14M113 37Q132 44 141 56', '#fff2a1', 1.4)) +
      path('M37 24Q59 7 92 6L77 14L86 16L74 26ZM53 50L83 65L74 49Z', fin, gold, 1.3) +
      path('M5 38C27 7 64 12 95 28Q107 34 119 33L118 39C95 38 68 64 38 56Q18 52 5 38Z', flank, '#85f8de', 1.55) +
      path('M8 37Q36 23 73 32Q97 38 115 36Q85 38 58 38Q24 34 8 37Z', ink) +
      line('M13 40Q35 36 58 40T107 37', ice, 2.4) +
      line('M41 25Q49 37 37 48', '#075571', 2) +
      path('M44 40L68 44Q56 54 44 40Z', '#f9c468') +
      eye(25, 33, 5.3) +
      dots([[54, 29, 1.9], [63, 30, 1.7], [72, 31, 1.6], [81, 33, 1.4]], gold) +
      layer('bloom', path('M5 38Q37 6 84 25L115 35Q51 17 5 38Z', '#a8fff3') +
        line('M31 39Q64 41 104 37', '#fff2a4', 4.2));
  }

  function nautilus(s) {
    const shell = s.radial(['#5f3053', '#dd6b77', '#ffe4ad', '#f28574', '#863e5e'], .53, .52, .55);
    const hood = s.linear(['#ffddac', '#de777e', '#894466', '#3c3b66']);
    const stripe = s.linear(['#993e58', '#ed8271', '#ffd791']);
    const pearl = s.radial([['#fffae7', 1], ['#ffbd91', .68], ['#ff616a', 0]]);
    const spiral = 'M77 113C49 68 81 12 134 10C201 7 226 92 179 128C142 158 89 128 96 85C101 52 138 37 159 60C179 83 154 112 133 97C120 88 130 69 143 77Q150 81 144 87';
    const seams = 'M67 83Q79 67 95 76M70 62Q85 48 102 63M79 42Q99 36 109 54M97 24Q119 23 121 48M120 13Q140 24 133 47M145 12Q161 32 148 51M169 21Q180 42 160 60M189 40Q190 61 167 72M200 65Q193 85 168 85M201 91Q189 109 163 99M191 115Q171 127 154 105M169 135Q148 139 142 108M147 141Q130 132 131 103M123 136Q111 120 122 95M106 119Q102 103 118 88';
    const shellArt =
      path('M75 113C48 70 80 12 134 10C202 6 227 91 180 129C149 153 94 141 75 113Z', shell, '#ffcd9b', 2.1) +
      path('M68 64Q82 42 104 64Q84 54 68 75ZM79 43Q98 31 111 55Q94 41 74 54ZM96 24Q120 19 123 49Q114 25 88 31ZM118 14Q141 23 134 48Q134 25 107 18ZM144 12Q165 30 149 53Q156 31 132 11ZM170 21Q183 43 158 62Q176 40 158 16ZM189 39Q196 64 165 73Q187 58 182 30ZM200 65Q197 90 166 87Q193 80 197 53ZM201 91Q190 114 163 99Q190 105 202 78ZM192 114Q172 133 153 105Q173 122 197 104ZM169 135Q147 142 142 108Q152 135 180 128ZM146 140Q126 134 131 103Q134 134 158 138Z', stripe, null, 0, .8) +
      line(seams, '#803254', 1.6, .79) + place('translate(2 1)', line(seams, '#ffeba9', 1.15, .81)) +
      line(spiral, '#572c52', 5.5, .61) + line(spiral, '#ffe4ac', 2.5) +
      line('M79 50Q99 15 137 16M184 39Q201 59 197 83M118 59Q141 43 159 65M148 95Q159 92 158 79', '#fff9ce', 2.1, .9) +
      layer('signal', oval(139, 84, 19, 19, pearl) + dots([[143, 85, 3.7], [102, 33, 1.9], [117, 26, 1.5], [130, 23, 1.4], [144, 23, 1.3], [159, 27, 1.2]], '#fff5c3')) +
      layer('bloom', oval(137, 83, 66, 66, pearl) + line(spiral, '#fff3be', 3));
    const feelers =
      path('M75 107C40 98 18 105 5 88C10 106 39 109 57 113C34 111 28 130 5 119C16 134 48 117 62 120C49 129 44 148 25 143C45 158 56 136 68 127C67 140 90 147 80 158C98 149 78 132 85 119Z', hood, '#ffb08c', 1.4) +
      line('M65 110C42 102 19 93 24 79Q27 72 33 79M58 115C45 112 24 130 15 137M74 120C70 143 47 156 39 151M81 121C82 140 104 136 99 149', '#ffa187', 1.85) +
      line('M47 109Q19 105 13 98M56 123Q39 144 33 142M66 114Q38 108 19 120', '#ffe6ad', 1.3) +
      dots([[5, 88, 1.65], [5, 119, 1.65], [25, 143, 1.55], [33, 79, 1.65], [80, 158, 1.4]], '#fff2b7');
    return shellArt + layer('reach', feelers) +
      path('M54 109Q59 85 83 80C98 80 101 106 118 124Q98 140 74 125Q59 120 54 109Z', hood, '#ffb383', 1.7) +
      path('M46 96C60 66 92 61 105 83Q99 105 123 124Q112 130 102 128Q83 81 46 96Z', hood, '#ffd39a', 2) +
      line('M54 91Q77 69 98 84M89 87Q92 107 108 122M76 86Q86 92 88 101M79 113Q86 119 91 119', '#ffe8ad', 1.6, .84) +
      dots([[59, 88, 1.45], [67, 83, 1.8], [75, 81, 1.95], [83, 81, 2.3], [92, 83, 1.55], [83, 108, 1.55], [86, 112, 1.2]], '#9a4160') +
      eye(68, 104, 7.2, '#aaffef') + layer('glint', gleam(143, 85, 8));
  }

  function ray(s) {
    const wing = s.linear(['#9ff6ec', '#408cb2', '#243967', '#112947'], .19);
    const belly = s.linear(['#499eb1', '#182f52', '#26677e', '#8af0dd']);
    const hem = s.linear(['#e4ffec', '#83e8f7', '#ae9ce8', '#5168af'], 1, 0);
    const beam = s.radial([['#d5fff3', .97], ['#5ef6fa', .44, .36], ['#5ac5ff', 0]]);
    // The two wings share their constellation but warp in opposite directions.
    const stars = [[55, 75, 2.2], [63, 70, 1.4], [71, 66, 1.9], [84, 59, 2.7], [96, 55, 1.3],
      [104, 46, 1.8], [117, 44, 2.6], [132, 32, 1.8], [141, 28, 1.1], [151, 23, 1.2],
      [88, 75, 1.1], [96, 70, 1.4], [107, 67, 2.5], [119, 59, 1.2], [132, 52, 1.5], [90, 83, 1.6]];
    const fin =
      path('M24 96C82 54 139 1 199 9C170 18 149 44 151 66Q153 83 201 99Q98 109 24 96Z', wing, '#80dfea', 1.6) +
      path('M25 96C88 47 146 0 199 9Q155 14 137 29Q88 60 79 72Q55 82 25 96Z', hem) +
      path('M198 9Q138 36 143 68Q145 90 186 96Q153 80 151 66Q147 34 198 9Z', '#96bbf2', null, 1, .53) +
      line('M41 93Q73 67 93 49M58 95Q99 68 126 32M76 95Q121 63 139 32M96 96Q124 80 138 52M112 95Q136 81 139 68M133 94L145 81M152 95L155 88', '#90e1eb', 1, .49) +
      line('M36 88Q77 56 105 39M122 29Q155 10 182 11', ice, 1.9, .88) +
      line('M54 75L84 59L107 67L117 44L132 32', '#75e9ef', .95, .6) +
      dots(stars, mint) + dots([[84, 59, 1.8], [117, 44, 1.6], [107, 67, 1.55]], gold) +
      layer('signal', oval(84, 59, 12, 12, beam) + oval(117, 44, 11, 11, beam)) +
      layer('bloom', line('M26 96C82 54 139 1 199 9', '#b4ffed', 4) + gleam(107, 67, 8) + gleam(132, 32, 5));
    const whip = path('M162 94C240 108 271 55 326 88C276 64 237 112 165 107Z', hem) +
      line('M166 99C226 114 280 60 314 87', '#66d5ed', 1.1) +
      dots([[259, 81, 1.5], [270, 78, 1.35], [281, 76, 1.2], [291, 75, 1.1], [326, 88, 1.45]], gold);
    return layer('whip', whip) +
      layer('wing', fin) + place('translate(0 204) scale(1 -1)', layer('wing', fin)) +
      path('M28 89Q77 64 118 81Q161 97 208 101Q161 108 118 123Q74 139 28 115Q16 101 28 89Z', belly, '#6dd3db', 1.8) +
      path('M47 93C13 90 8 70 17 66C1 64 4 91 22 99Q32 102 47 93ZM48 110C13 112 12 132 19 137C1 138 5 115 22 105Q34 101 48 110Z', hem, '#bbffed', 1.15) +
      line('M29 99Q75 83 115 92T182 101M29 105Q75 121 115 112T182 102', '#8cfbf4', 1.25, .79) +
      path('M60 102Q85 87 121 102Q85 118 60 102Z', '#19788f', '#3ec5d0', 1.4) +
      line('M74 102Q87 98 110 102Q87 106 74 102Z', mint, 1.5) +
      dots([[52, 102, 2.2], [125, 102, 2], [134, 102, 1.7], [142, 102, 1.4], [150, 102, 1.1]], gold) +
      eye(36, 90, 4.4) + eye(36, 114, 4.4) +
      layer('bloom', oval(84, 102, 72, 29, beam));
  }

  function squid(s) {
    const glass = s.linear(['#ffe4c1', '#ec9bbb', '#914d89', '#644682', '#9d83cb', '#ffbc97']);
    const fins = s.linear(['#f49e97', '#bb6f9d', '#754e8c', '#342f65']);
    const lights = s.linear(['#82fff3', '#efffcf', '#ffba8d', '#efe4ff'], 1, 0);
    const shine = s.radial([['#fffbdd', .92], ['#ffccaf', .5], ['#ffaac8', 0]]);
    const vane =
      path('M147 52C186 42 195 9 228 9Q220 29 266 65Q217 51 147 52Z', fins, '#ffb49a', 1.6) +
      line('M169 50Q200 40 222 13M185 50Q207 40 224 23M201 51L227 32M219 53L233 41M236 55L240 50', '#ffd6ae', 1.1, .72) +
      line('M190 32Q210 12 226 12', '#fff2c4', 2);
    const limbs =
      path('M107 53C73 58 45 12 18 42Q37 27 66 52Q37 47 9 62Q43 54 62 64C45 70 50 99 23 94Q44 108 60 81Q69 73 84 78Q42 117 15 110C42 127 72 88 93 91Q78 99 79 115Q84 102 110 86Z', glass, '#ffc3ad', 1.65) +
      line('M96 62Q59 62 35 42M85 68Q60 57 29 59M84 72Q64 68 55 83M94 82Q73 84 55 101', '#ffe6ad', 1.34) +
      dots([[54, 51, 1.5], [63, 54, 1.4], [71, 58, 1.4], [61, 72, 1.5], [52, 83, 1.3], [45, 91, 1.2], [63, 96, 1.75], [53, 102, 1.55], [43, 108, 1.4], [32, 111, 1.1]], '#fee3ab');
    return layer('reach',
      line('M101 61C53 48 68 5 22 17M91 87C66 100 76 139 28 130', '#e993ad', 2.4) +
      path('M35 17Q4 29 5 18Q6 10 35 17ZM39 130Q12 132 12 122Q16 117 39 130Z', '#f79897', '#ffd2ae', 1.3) +
      dots([[12, 18, 2.3], [19, 124, 2.4]], ice)) +
      layer('curl', limbs) + layer('wing', vane) +
      place('translate(0 142) scale(1 -1)', layer('wing', vane)) +
      path('M77 67Q86 39 127 47L143 68L129 95Q89 102 77 67Z', glass, '#ffcbab', 1.7) +
      path('M120 43C166 27 233 42 271 71C233 102 167 114 121 97Q143 69 120 43Z', glass, '#ffd4ac', 1.9) +
      path('M128 50C166 31 230 51 264 70Q210 53 139 61Z', '#fff4bd', null, 1, .42) +
      line('M122 44Q148 66 122 97M132 45Q155 69 132 98M140 47Q162 69 141 98', '#ffc3b5', 1.45) +
      line('M152 54L171 69L150 87M166 52L188 69L166 90M185 53L205 69L185 88M204 55L222 69L204 84M222 59L237 70L222 81M237 63L248 70L237 78', '#482c68', 3.2, .75) +
      line('M153 55L173 69L152 87M168 53L190 69L168 89M187 54L207 69L187 87M206 56L224 69L206 84M224 59L239 70L223 80', lights, 1.3, .8) +
      line('M151 44Q205 36 251 62M151 97Q191 103 233 86', '#ffe7b7', 1.6) +
      dots([[153, 69, 3.2], [171, 69, 3], [188, 69, 2.8], [205, 69, 2.6], [222, 69, 2.25], [237, 70, 2], [248, 70, 1.65], [258, 70, 1.3]], '#90fff3') +
      layer('signal', oval(171, 69, 18, 14, shine) + oval(205, 69, 16, 13, shine) + oval(237, 70, 12, 10, shine)) +
      line('M85 56Q100 40 117 56M89 83Q104 99 117 83', '#ffedcb', 1.4) +
      eye(102, 68, 11.6, '#7bffed') +
      layer('bloom', path('M127 43Q207 25 269 70Q208 43 139 61Z', lights) +
        line('M134 69Q182 71 262 70', '#e4ffeb', 2.5)) +
      layer('chase', gleam(152, 69, 7));
  }

  function regent(s) {
    const silk = s.linear(['#87ffe0', '#398da4', '#163d67', '#5bcfd0', '#ffe1a0']);
    const streamer = s.linear(['#ffdc82', '#f77c64', '#b13b5e', '#572b55']);
    const goldleaf = s.linear(['#fff9c6', '#eba851', '#ffe8a6'], 1, 0);
    const wave = 'M46 69C93 28 143 26 185 58S246 107 291 82';
    const scales = 'M71 58Q90 62 80 82M86 50Q104 57 96 76M104 44Q119 51 113 73M122 42Q134 55 128 72M139 43Q151 59 143 75M155 48Q168 61 156 81M170 54Q184 69 170 89M184 64Q196 78 184 99M198 75Q209 94 199 108M212 85Q219 103 215 115M228 93Q236 106 230 117M244 96Q251 108 246 118M259 96Q267 104 260 115M272 93Q278 99 275 110';
    const glow = s.radial([['#fffac5', .84], ['#ffdc69', 0]]);
    const tail =
      path('M266 93C321 82 309 11 360 36Q336 29 331 58Q344 48 362 64Q337 55 318 84Q304 108 267 113Z', streamer, '#ffb575', 1.5) +
      path('M258 95C321 80 312 31 355 36C324 40 336 95 264 115Z', silk, '#90fcdf', 1.55) +
      line('M265 104C312 93 317 67 334 47M325 67Q342 52 351 60M313 69Q325 42 339 33', goldleaf, 1.4) +
      dots([[290, 97, 1.65], [300, 91, 1.5], [310, 82, 1.4], [319, 70, 1.2]], ice);
    return layer('whip', tail) +
      path('M45 70C75 30 134 8 179 36L173 38Q206 50 216 72Q237 86 258 72L253 81Q267 83 283 70L281 87Q242 111 207 89L156 61Q102 47 45 70Z', streamer, '#ffab76', 1.45) +
      line('M74 52L81 35M86 47L94 30M100 43L109 26M116 40L125 23M133 41L141 25M149 45L159 29M164 49L175 36M179 58L190 46M193 69L203 56M207 80L214 70M222 88L227 78M237 94L241 80M251 94L254 82M266 91L270 81', '#ffdb95', 1.3, .76) +
      path(wave + 'Q287 94 294 103C245 135 206 115 165 88Q114 56 56 98L29 90Z', silk, '#9dffdc', 1.7) +
      line(scales, '#143a55', 2.35, .59) + place('translate(2 0)', line(scales, '#abffec', 1.05, .72)) +
      line('M50 81C102 39 143 43 181 73S247 121 291 93', goldleaf, 2.65) +
      line('M69 85Q122 52 168 84T230 114', ice, 1.35, .86) +
      layer('whip', path('M28 66Q48 21 93 14C126 8 139 22 164 8Q147 26 107 19C61 13 61 59 44 74Z', streamer, '#ffbf78', 1.45) +
        line('M35 70Q65 15 126 34M32 64C43 27 75 13 97 14M34 59Q58 8 113 6', '#ff9c77', 1.55) +
        dots([[113, 6, 2.1], [126, 34, 2], [165, 8, 2]], gold)) +
      path('M7 86Q20 54 48 56Q64 56 78 71L61 86Q36 113 7 86Z', silk, '#aaffdc', 1.75) +
      path('M49 85Q87 81 110 113Q81 100 83 125Q59 117 49 85Z', streamer, '#ffbc77', 1.55) +
      line('M55 89Q77 93 95 107M60 94L79 118M9 86Q21 91 33 87M51 64Q65 75 49 88', goldleaf, 1.5) +
      line('M28 93C44 135 75 109 98 137M39 92Q46 128 71 135', '#afffee', 1.5) +
      eye(31, 74, 6.5) + dots([[70, 70, 2.25], [92, 59, 2.1], [116, 55, 2], [141, 55, 2], [163, 63, 1.9], [183, 76, 1.8], [206, 93, 1.7], [230, 104, 1.7], [258, 106, 1.65], [98, 137, 1.85], [71, 135, 1.65]], ice) +
      layer('signal', oval(70, 70, 10, 10, glow) + oval(116, 55, 11, 11, glow) + oval(163, 63, 10, 10, glow)) +
      layer('bloom', line(wave, '#e1ffbf', 4.2) + gleam(70, 70, 6) + gleam(163, 63, 5));
  }

  function angler(s) {
    const coat = s.radial(['#366984', '#204161', '#172642', '#32224c'], .39, .39, .66);
    const cheek = s.linear(['#6dbdc5', '#294067', '#6f4675', '#ec8a87']);
    const fin = s.linear(['#ffaa83', '#bd5d70', '#6f3863', '#20264e'], .48);
    const bulb = s.radial(['#ffffdf', '#c4ffe7', '#36eada', '#1b9cc0'], .35, .31, .75);
    const aura = s.radial([['#e1fff7', 1], ['#56ffde', .56, .28], ['#2bffe3', 0]]);
    const lantern =
      line('M118 74C116 3 35-10 28 49', '#1a465a', 6.4) +
      line('M116 71C114 4 35-10 28 50', '#7fe6d7', 2.15) +
      line('M112 51C104 24 83 14 67 14', '#fbc382', 1.35) +
      layer('signal', oval(27, 57, 28, 28, aura)) + layer('bloom', oval(27, 57, 46, 46, aura)) +
      path('M28 43C41 50 42 66 28 70C12 68 12 51 28 43Z', bulb, '#d7fff1', 1.9) +
      line('M19 58Q19 50 26 48', ice, 2) + gleam(27, 57, 7.7) +
      dots([[25, 38, 1.55], [22, 33, 1.2], [31, 73, 1.5], [25, 78, 1.1]], mint);
    return layer('tail',
      path('M166 95C195 95 218 67 230 61L223 83L234 77L223 102L232 100L221 118L229 138Q205 137 167 114Z', fin, '#ff9988', 1.6) +
      line('M181 102L225 71M183 105L227 85M183 106L220 100M183 108L218 113M181 109L223 131', '#ffbd88', 1.3, .85)) +
      path('M78 77L104 29L108 50Q128 35 137 26L134 50L162 39L157 60L184 54L169 81L191 79L171 108ZM111 145Q142 173 174 164L163 148L186 151L165 118Z', fin, '#f39285', 1.65) +
      line('M94 65L103 41M114 66L132 35M132 71L156 46M150 80L176 61M139 137L163 159M155 132L175 146', '#ffbd88', 1.35) +
      layer('lure', lantern) +
      path('M32 104C49 56 104 35 145 65Q173 81 196 98L192 114Q169 116 150 139C115 177 51 161 20 130L42 117Z', coat, '#598da5', 2) +
      path('M30 105Q54 59 94 59Q77 79 94 95L135 75Q111 106 142 122Q119 155 79 151L41 136Z', cheek) +
      path('M26 96Q63 106 104 127Q66 150 14 133L26 124L33 127Z', '#180f29', '#e2757e', 2.4) +
      path('M28 98L38 102L35 120ZM42 103L52 107L46 118ZM56 109L65 113L61 124ZM69 115L78 119L76 127ZM22 134L29 111L30 136ZM37 137L44 121L45 138ZM52 138L59 125L60 137ZM67 136L72 126L75 135ZM80 133L83 126L87 131Z', '#ffe6b7') +
      path('M14 131Q54 148 105 126Q82 161 42 149Q23 143 14 131Z', cheek, '#ffa49a', 1.4) +
      line('M32 93Q50 64 79 68M34 99Q74 108 100 126M28 139Q56 150 87 136', '#ffbd93', 1.9) +
      line('M96 73Q83 90 104 111M104 72Q93 90 114 108M112 73Q102 92 123 104', '#111e37', 3.4) +
      line('M97 75Q88 91 104 107M105 75Q98 90 114 104M113 76Q108 91 123 100', '#fc8b82', 1.23) +
      layer('paddle', path('M116 112Q153 95 175 122L161 124L172 135L152 133L158 144Q131 139 116 112Z', fin, '#fb9e8d', 1.6) +
        line('M121 113L168 120M123 116L164 132M123 118L151 139', '#ffd098', 1.24)) +
      dots([[129, 83, 2.7], [141, 85, 2.6], [152, 89, 2.35], [162, 94, 2], [172, 99, 1.8], [182, 104, 1.4], [134, 95, 1.45], [146, 97, 1.25], [155, 101, 1.2], [81, 154, 1.8], [91, 153, 1.6], [101, 151, 1.4]], '#70ffda') +
      eye(67, 83, 10.1, '#ffc075') +
      layer('bloom', oval(67, 83, 24, 21, aura) + line('M129 83Q163 88 182 104', mint, 2.1));
  }

  function whale(s) {
    const back = s.linear(['#4bc4c8', '#245c82', '#132e54', '#163356', '#346089']);
    const throat = s.linear(['#236281', '#398da0', '#8ad7cb', '#4b82a2']);
    const fin = s.linear(['#15415c', '#224c74', '#3d6390', '#7775ac', '#aec4ea'], .2);
    const prism = s.linear([['#bafff2', .99], ['#57ebdd', .92], ['#3775a5', .85], '#193756']);
    const facet = s.linear(['#f8ffcf', '#87fbea', '#af92df']);
    const wake = s.radial([['#e1fff7', 1], ['#68ffdf', .56, .28], ['#51fcee', 0]]);
    const amber = s.radial([['#ffffc8', 1], ['#ffcc6d', .56], ['#ffc064', 0]]);
    const song = 'M63 101Q106 72 176 95T275 122Q299 124 330 121';
    const spire = s.stamp(path('M-11 0L-9-48L0-69L9-48L11 0Z', prism, '#94ffec', 1.65) +
      path('M0-69L9-48L0-42L-9-48ZM-9-48L0-42L-2-3L-9-14Z', facet, null, 0, .66) +
      line('M-9-48L0-42L9-48M0-42L0-13M-7-27L0-20L8-26', '#e4ffec', 1.1, .84));
    const choir = [[105, 74, .6, .35, -14], [120, 75, .68, .59, -9], [136, 76, .9, .46, -3],
      [150, 79, .84, .83, -5], [169, 80, 1.12, 1.04, 4], [186, 83, .8, .72, 10],
      [201, 88, .89, .6, 14], [220, 91, .78, .44, 18], [234, 95, .53, .34, 27]];
    const constellations = [[128, 104, 1.85], [145, 94, 2.45], [156, 108, 1.4], [172, 103, 1.6],
      [182, 113, 3.2], [196, 103, 1.55], [205, 119, 1.65], [223, 112, 2.8], [238, 120, 1.7],
      [252, 129, 1.55], [262, 122, 2.5], [277, 129, 1.5], [288, 120, 1.5], [299, 128, 1.6],
      [113, 92, 1.4], [124, 87, 1.3], [143, 111, 1.6], [166, 119, 1.45], [188, 127, 1.6],
      [212, 129, 1.85], [224, 135, 1.4], [237, 129, 1.6], [251, 139, 1.3], [321, 125, 1.7]];
    const flukes = path('M308 119Q352 108 361 76Q373 45 427 45Q399 63 394 86Q389 104 363 116C405 116 401 162 429 183Q375 181 355 149Q339 132 301 135Z', fin, '#76d9df', 2) +
      path('M325 119Q365 96 367 74Q392 50 424 46Q377 45 362 74Q353 106 325 119ZM348 138Q381 177 426 181Q382 163 369 140Z', '#78e1dd') +
      line('M354 109Q379 59 408 54M357 111Q378 82 398 65M364 110Q382 96 389 84M356 128Q380 134 398 161M362 139Q382 163 410 173M375 124Q393 135 397 150', '#abbfe8', 1.4, .76) +
      dots([[367, 88, 2.2], [375, 76, 2], [384, 68, 1.8], [395, 61, 1.5], [374, 151, 2.15], [384, 159, 1.95], [395, 165, 1.8]], gold);
    const jaw = 'M11 133C40 149 79 141 113 129Q124 126 134 131Q145 140 154 136';
    return layer('fluke', flukes) +
      path('M97 146Q109 192 183 211Q145 179 143 150Z', fin, '#32718b', 1.7) +
      choir.map(([x, y, w, h, r]) => place('translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + w + ' ' + h + ')', spire)).join('') +
      layer('signal', oval(174, 27, 35, 29, wake) + oval(145, 32, 19, 20, wake)) +
      path('M10 133C9 92 52 62 108 66Q166 65 212 80C251 92 303 123 353 110Q364 119 349 132C287 142 201 189 112 181Q46 178 16 147Q9 140 10 133Z', back, '#7be1dc', 2.1) +
      path('M12 128C19 83 63 65 124 69C76 73 38 94 35 128Q22 132 12 128Z', '#7fe0d9', null, 0, .29) +
      line('M33 95Q63 69 117 72T205 85Q241 96 267 107M24 109L28 103M289 114Q317 120 344 115', '#acffea', 1.7) +
      line(song, '#71d5db', 1.4, .68) +
      line('M128 104L145 94L156 108L182 113L196 103L205 119L223 112L238 120L262 122L277 129L299 128', '#7ccdd1', 1.1, .49) +
      path('M11 133Q36 147 82 137L120 128Q157 153 197 151Q224 153 273 151Q189 187 111 181Q27 174 11 133Z', throat, '#6dd9ce', 1.65) +
      line('M24 145Q42 159 88 164M39 147Q74 166 130 175M56 146Q115 172 157 175M72 143Q129 168 177 173M87 140Q139 163 197 170M101 136Q165 164 212 164M116 134Q175 163 231 160', '#1d536d', 2.4) +
      line('M42 145Q74 164 130 173M74 141Q130 166 177 171M102 134Q165 162 212 162', '#9dede0', 1.12) +
      line(jaw, '#092438', 4.3) + place('translate(0 3)', line(jaw, mint, 1.2, .78)) +
      line('M75 115Q88 91 113 109M84 120Q100 126 117 116', '#449fa5', 2.15) +
      eye(96, 111, 7.6) +
      dots(constellations, '#96ffeb') +
      dots([[145, 94, 2.25], [182, 113, 2.8], [223, 112, 2.45], [262, 122, 2.15]], gold) +
      layer('signal', oval(145, 94, 11, 11, amber) + oval(182, 113, 14, 14, amber) +
        oval(223, 112, 12, 12, amber) + oval(262, 122, 10, 10, amber)) +
      layer('paddle', path('M146 133C195 128 212 161 230 186Q244 208 269 219C223 224 174 194 146 133Z', fin, '#84e6de', 2.15) +
        path('M149 135Q186 203 262 218Q185 216 149 135Z', '#bbfff0') +
        line('M158 140Q199 157 213 189M161 145Q196 185 223 197M178 169Q206 202 252 216', '#83acd1', 1.5) +
        dots([[173, 152, 2.5], [182, 161, 2.25], [193, 172, 1.9], [206, 184, 1.75], [220, 196, 1.6], [234, 205, 1.35]], mint)) +
      layer('bloom', oval(166, 58, 89, 56, wake) + line(song, ice, 3.4) +
        gleam(182, 113, 9.5) + gleam(223, 112, 8.5) + gleam(262, 122, 7)) +
      layer('glint', gleam(174, 10, 8) + gleam(114, 35, 5) + gleam(211, 48, 5));
  }

  // All plants meet the seabed at (50, 150), independent of the direction of their fronds.
  function kelp(s) {
    const blade = s.linear(['#77e4b7', '#208c86', '#12546b', '#0c374a'], .18);
    const stem = s.linear(['#a8eac0', '#428e83', '#103342']);
    const leaf = s.stamp(path('M0 0C1-22 27-16 30-42C37-20 27-5 0 0Z', blade, '#418f86', 1.15) +
      line('M1-1Q24-16 29-35M17-15L24-17M21-21L22-26', '#9de5bc', 1.2, .65));
    const fronds = [[48, 143, -1.03, .78, -13], [45, 136, 1.18, .99, 11], [42, 114, -1.1, 1, -6],
      [46, 103, 1.19, 1.04, 9], [51, 85, -.99, 1, -10], [50, 72, .96, 1, 6],
      [46, 55, -.86, .86, -7], [45, 44, .75, .88, -9], [47, 33, -.54, .62, 16]];
    return line('M50 151C24 96 63 108 47 65Q39 43 51 18', stem, 4.3) +
      fronds.map(([x, y, w, h, r]) => place('translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + w + ' ' + h + ')', leaf)).join('') +
      line('M50 148Q32 119 51 82M47 64Q41 42 51 18', '#75baa0', 1.2) +
      layer('bloom', line('M5 76Q12 97 41 113M88 65Q77 90 47 102M15 49Q21 69 50 84M83 33Q76 56 51 71M38 4Q38 21 47 32M62 4Q63 21 46 43', '#b8ffd2', 1.6));
  }

  function coral(s) {
    const branch = s.linear(['#f8aa83', '#d26369', '#813956', '#392d4f']);
    const trunk = 'M50 150Q50 114 33 97T12 57M43 111Q61 94 58 65T66 31M37 101Q21 101 9 83M53 98Q82 87 85 61M55 81Q38 70 35 40M52 142Q63 115 83 105';
    const twigs = 'M15 74Q21 59 16 41M12 61L6 50M17 53Q25 44 24 30M29 94Q35 72 26 63L24 55M31 76Q30 66 40 61M14 89L6 76M24 99Q15 99 10 101M36 51Q24 38 33 23M35 42Q46 36 42 14M37 40Q35 27 39 21M43 65Q53 49 48 32M50 49L55 38M58 62Q69 53 67 40M60 52Q52 39 59 23M66 31L65 11M66 32Q76 25 74 14M58 78Q74 73 75 54M74 63L70 56M81 76Q93 73 94 55M85 62Q78 47 84 35M84 55L91 42M64 120Q71 103 67 93M78 108L89 91M83 105L94 99M31 116Q16 115 12 108M47 127L31 116';
    const tips = [[6, 50], [24, 30], [16, 41], [24, 55], [6, 76], [10, 101], [33, 23], [42, 14],
      [48, 32], [59, 23], [65, 11], [74, 14], [75, 54], [94, 55], [84, 35], [91, 42], [89, 91], [94, 99], [12, 108]];
    return line(trunk, branch, 6) + line(twigs, branch, 3.05) +
      path('M39 150Q49 134 39 110L48 119L56 97L51 125L64 115Q53 135 61 150Z', '#5b344f') +
      place('translate(-1 0)', line(trunk, '#fa9b77', 1.12, .66)) +
      line(twigs, '#ffb58d', .8, .68) +
      dots(tips.map(([x, y]) => [x, y, 1.84]), '#ffad82') +
      layer('bloom', line(twigs, '#ffd2a6', 1.7) + dots([[24, 30, 2.4], [42, 14, 2.4], [65, 11, 2.4], [84, 35, 2.4]], '#fff6b8'));
  }

  function lanterns(s) {
    const bloom = s.radial(['#ffe9bd', '#f7a9ac', '#a75996', '#473768'], .34, .31, .75);
    const glow = s.radial([['#ffb591', .86], ['#ec87b5', 0]]);
    const stalk = s.linear(['#d285b2', '#5e668c', '#214255']);
    const bell = s.stamp(path('M0 3Q-3-4-10-5Q-16-18 0-30Q16-18 10-5Q2-4 0 3Z', bloom, '#cb90b4', 1.25) +
      path('M-12-10Q-6-4-4-2L0-10L4-2Q9-6 12-10L6 3L0 6L-6 3Z', '#42647a', '#8a97aa', 1.2) +
      line('M-7-13Q-7-19-2-23M4-21Q8-16 7-11', '#ffe8c7', 1.35));
    const buds = [[49, 39, 1.02, -6], [28, 73, .85, -18], [68, 61, .83, 22], [83, 97, .73, 22], [16, 112, .68, -21], [52, 94, .86, 8]];
    return line('M50 151Q61 133 50 100T49 39M45 150Q26 132 28 73M54 149Q65 112 56 93T68 61M55 146Q68 118 83 97M45 147L16 112M48 143L52 94', stalk, 3.35) +
      path('M50 150Q32 116 38 94Q53 118 50 150ZM49 149Q60 119 77 118Q72 137 49 149ZM48 149Q29 133 18 135Q33 147 48 149Z', '#376880', '#778eb0', .95) +
      buds.map(([x, y, d, r]) => place('translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + d + ')', bell)).join('') +
      layer('signal', oval(46, 21, 21, 21, glow) + oval(72, 48, 16, 16, glow)) +
      layer('bloom', buds.map(([x, y, d]) => oval(x, y - 16 * d, 23 * d, 24 * d, glow)).join(''));
  }

  function grass(s) {
    const blades = s.linear(['#7edecd', '#27898e', '#145166', '#0c324a']);
    const tips = s.linear(['#b2edd4', '#61cbc2', '#276078', '#143348']);
    return path('M42 150C4 108 29 82 6 50C41 79 15 109 45 150ZM44 150C48 115 12 74 27 27C23 77 62 114 49 150ZM52 150C81 79 48 69 76 16C61 74 91 94 57 150ZM55 150C71 112 91 124 86 74Q106 112 60 150Z', blades) +
      layer('current', path('M49 150C24 87 61 56 40 6C75 57 28 90 53 150ZM49 150C73 83 44 75 60 34C56 83 80 114 54 150ZM43 150C28 130 25 82 16 77C33 83 31 130 50 150ZM52 150Q72 91 94 40Q88 83 60 150Z', tips) +
        line('M48 144C31 96 59 49 44 16M55 140Q66 121 60 80M58 145Q78 92 90 60', '#a5e9d8', .9, .61)) +
      path('M45 150Q34 116 8 107Q30 127 39 150ZM53 150Q64 114 85 95L58 150ZM53 150Q45 125 46 102Q49 118 59 150Z', blades) +
      layer('bloom', line('M40 6Q55 29 48 63M76 16Q63 40 69 78M27 27Q20 56 34 88M94 40L80 78M6 50Q18 61 21 86', '#b0ffdc', 2));
  }

  function sponges(s) {
    const sponge = s.linear(['#763d50', '#cc6f52', '#ea9d5a', '#ae574f', '#4b3450'], 1, .1);
    const rim = s.linear(['#8b4651', '#f2b56c', '#ffd795']);
    const tube = s.stamp(path('M-8 1Q-4-49-14-87L14-87Q6-42 9 1Z', sponge, '#af6652', 1.3) +
      line('M-10-79Q-6-51-5-24M-5-80Q-3-61-2-49M5-80Q2-51 6-25M10-80Q6-56 7-49', '#f6bf7d', 1.3, .71) +
      line('M-8-72Q-1-68 8-72M-7-61Q0-57 7-61M-6-45Q1-41 6-45', '#8c4851', 1.2) +
      oval(0, -87, 15, 7.5, rim) + oval(0, -88, 11.6, 4.9, '#4b2b48') +
      line('M-12-84Q0-78 12-84', '#ffe2a0', 1.4) +
      dots([[-4, -76, 1.6], [1, -65, 1.35], [5, -55, 1.4], [-1, -50, 1.2], [-3, -37, 1.45]], '#ffda8b'));
    return place('translate(50 150) rotate(-17) scale(.83 1.1)', tube) +
      place('translate(50 150) rotate(15) scale(.93 1.15)', tube) +
      place('translate(49 150) rotate(-3) scale(.94 1.45)', tube) +
      place('translate(47 150) rotate(-33) scale(.77 .67)', tube) +
      place('translate(55 150) rotate(25) scale(.91 .77)', tube) +
      place('translate(48 150) rotate(-9) scale(.94 .81)', tube) +
      layer('bloom', line('M32 26Q42 35 56 25M65 53Q70 62 84 58M15 61Q26 64 34 56M26 80Q36 88 47 76M74 85Q80 94 93 93M8 105Q17 104 22 95', '#ffe19f', 3));
  }

  function plumes(s) {
    const feather = s.linear(['#b6c4ff', '#7b8ad4', '#345e9a', '#134968']);
    const rib = s.linear(['#e4deff', '#7dcada', '#254a67']);
    const vane = s.stamp(path('M0-15Q-18-22-20-42Q-8-35 0-19Q7-36 19-43Q18-25 0-15ZM0-30Q-18-36-20-57Q-8-50 0-34Q7-51 20-58Q19-40 0-30ZM0-45Q-18-51-19-72Q-7-63 0-49Q8-66 20-73Q18-55 0-45ZM0-60Q-17-66-18-87Q-6-80 0-64Q8-81 19-88Q19-70 0-60ZM0-75Q-15-82-16-102Q-5-95 0-79Q7-96 16-103Q15-85 0-75ZM0-90Q-13-96-13-115Q-4-109 0-94Q6-110 14-116Q12-98 0-90ZM0-105Q-7-117 1-137Q8-117 0-105Z', feather, '#6099c3', .9) +
      path('M-1.6 0L-.62-128L.62-128L1.6 0Z', rib) +
      line('M-16-35L0-16L16-36M-16-50L0-31L16-51M-16-65L0-46L16-66M-15-79L0-61L16-81M-13-94L0-76L13-95M-10-107L0-91L11-108', '#9bd8e6', .95, .65));
    return place('translate(50 150) rotate(-19) scale(.77 .78)', vane) +
      place('translate(50 150) rotate(22) scale(.77 .72)', vane) +
      layer('current', place('translate(50 150) rotate(3)', vane)) +
      layer('bloom', line('M50 145L17 53M50 145L85 64M50 145L57 17', '#bbfff0', 2));
  }

  function render(draw, width, height, uid, plant) {
    const safe = String(uid == null ? '' : uid).replace(/[^a-zA-Z0-9-]/g, c => '_' + c.charCodeAt(0).toString(16) + '_');
    const s = paint('btfa-' + (++serial) + '-' + safe);
    const art = draw(s);
    // Offset neighbouring fish and stems without timers or per-frame script.
    const phase = -((serial * 197) % 521) / 100;
    return '<svg xmlns="http://www.w3.org/2000/svg" class="btfa-art btfa-' + draw.name +
      (plant ? ' btfa-plant' : ' btfa-animal') + '" viewBox="0 0 ' + width + ' ' + height +
      '" width="100%" height="100%" preserveAspectRatio="xMid' + (plant ? 'YMax' : 'YMid') +
      ' meet" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round" style="--btfa-phase:' +
      phase + 's"><defs>' + s.defs() + '</defs>' + layer(plant ? 'tide' : 'response', art) + '</svg>';
  }

  window.TidesFauna = {
    species: plates.map(([name, note, w, h]) => ({ name, note, ratio: w / h })),
    creature(index, uid) {
      const [, , w, h, draw] = plates[index] || plates[0];
      return render(draw, w, h, uid, false);
    },
    plant(index, uid) {
      return render(gardens[index % gardens.length] || gardens[0], 100, 150, uid, true);
    },
    plantCount: gardens.length
  };
}());
