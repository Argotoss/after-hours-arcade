(function () {
  'use strict';

  var sequence = 0;
  var paper = '#eee2c3', ink = '#202e2c';
  var names = ['Crown', 'Quays', 'Fen', 'Ridge'];
  var positions = [[277, 78], [311, 180], [138, 182], [126, 78]];

  // Each shared boundary is surveyed once, then traversed in either direction.
  var north = '211,30 219,21 237,19 248,26 259,22 275,30 296,27 310,34 309,43 322,45 335,42 346,53 344,59 358,65 353,72 368,79 361,92 368,96 363,108 374,114 369,121 374,133';
  var east = '374,133 387,129 400,136 391,146 401,155 396,166 410,171 405,180 384,177 375,185 378,196 389,205 381,213 365,216 359,228 345,229 339,237 324,233 315,243 306,238 290,250 275,246 258,256 245,250 226,244';
  var south = '226,244 212,249 199,243 183,256 173,255 182,244 167,249 155,261 143,258 148,247 134,253 126,246 108,250 95,240 82,241 75,229 60,225 62,213 51,209 55,194 41,185 46,175 38,164 49,154 46,142';
  var west = '46,142 48,131 37,124 41,114 28,103 36,92 31,78 51,69 53,57 68,61 80,48 96,46 104,36 122,34 131,26 145,29 155,20 181,22 195,28 202,24 211,30';
  var pass = '211,30 202,47 210,53 201,68 208,89 199,95 201,112 214,119 221,140';
  var delta = '221,140 217,151 229,162 222,180 233,191 230,209 239,220 226,244';
  var upper = '46,142 70,138 85,143 101,137 114,138 130,128 148,132 159,130 177,137 197,134 210,141 221,140';
  var lower = '221,140 238,132 254,136 277,129 288,134 305,132 323,141 342,138 353,142 374,133';

  function reverse(line) { return line.split(' ').reverse().join(' '); }
  var districts = [
    [north, reverse(lower), reverse(pass)].join(' '),
    [east, reverse(delta), lower].join(' '),
    [south, upper, delta].join(' '),
    [west, pass, reverse(upper)].join(' ')
  ];
  var coast = [north, east, south, west].join(' ');

  function color(n) { return n >= 55 ? '#22685e' : n >= 45 ? '#c99a45' : '#ac412e'; }

  window.MorningMap = function (values, deltas, selected) {
    var id = 'veyra-atlas-' + (++sequence) + '-';
    function url(key) { return 'url(#' + id + key + ')'; }
    function stamp(key, x, y, scale) {
      return '<use href="#' + id + key + '" transform="translate(' + x + ' ' + y + ') scale(' + (scale || 1) + ')"/>';
    }
    function marks(key, points) {
      return points.map(function (p) { return stamp(key, p[0], p[1], p[2]); }).join('');
    }

    var art = [
      // The old capital and its radiating streets.
      '<path d="M216 53L239 61 251 35 277 42 289 33M226 112L243 119 250 112M315 52L329 65 348 59M311 112L327 103 344 115 358 98M328 122L353 108M338 123L360 112M349 128L365 119" opacity=".65"/>' +
      '<g transform="translate(277 53)" fill="' + paper + '" stroke-width="1.25"><path d="M-17 1H17V-2H14V-10H16L0-17 -16-10H-14V-2H-17Z"/><path d="M-6-15Q-6-24 0-24Q6-24 6-15M0-24V-28M-14-10H14M-14-2H14M-10-10V-2M-5-10V-2M0-10V-2M5-10V-2M10-10V-2"/></g>' +
      marks('town', [[229,60],[317,51],[345,116],[250,119],[333,81]]),
      // Docks, sheds, rail sidings and a pair of derricks.
      '<path d="M248 201L273 224 299 228 324 217 356 217 374 194M244 204L271 228 299 232 325 221 357 221M253 210L249 215M261 217L257 222M269 224L265 229M278 223L278 231M287 225L287 232M296 226L296 234M305 224L307 231M314 220L316 228" stroke-width="1.2"/>' +
      '<path fill="' + paper + '" d="M246 175V163L254 157V163L262 157V163L269 158V175ZM250 166H253V170H250ZM258 166H261V170H258Z" fill-rule="evenodd"/>' +
      marks('crane', [[352,164,.93],[373,165,1.15]]) +
      marks('town', [[248,199],[298,230],[336,219],[284,150]]),
      // Tidal channels cut through the reed beds.
      '<path d="M75 143Q56 162 78 179T69 218M66 159Q89 158 90 174M152 265Q158 230 186 230T211 204Q197 174 222 165M172 237Q137 228 128 238T103 241M185 230Q197 214 183 211M186 254Q202 231 233 231" stroke="' + paper + '" stroke-width="2.4"/>' +
      marks('reeds', [[61,169],[90,163],[119,154],[166,157],[190,169],[59,190],[85,217],[103,228],[142,222],[161,228],[194,242],[214,221],[213,187]]) +
      marks('town', [[78,180],[116,220],[192,228],[202,159]]),
      // The foothills, high pass and cultivated terraces.
      marks('peak', [[61,91,.85],[75,74],[90,64,.77],[102,60],[120,56,.85],[139,50,1.2],[160,46],[178,52,.73],[185,66],[53,106,.7],[70,111,.87]]) +
      '<path d="M66 123L98 113 116 122 90 135ZM74 125L101 115M80 128L106 118M85 131L111 120M149 116L179 106 192 115 162 127ZM155 119L183 109M160 122L187 112"/>' +
      marks('town', [[69,119],[163,60],[179,106],[132,117]])
    ];

    var roads = 'M69 119L92 106 132 117 179 106 201 112 229 102 250 119 281 110 317 115 345 116 359 144 336 156 284 150 248 166 248 199 269 218 298 230 336 219 367 194M132 117L137 141 113 154 78 180 91 206 116 220 157 215 192 228 211 211 248 199M163 60L189 55 203 64 229 60 249 48 277 53 317 51 333 81 345 116M250 119L246 148 248 166M202 159L220 170 248 166';
    var details =
      '<g fill="none" stroke="' + ink + '" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="' + roads + '" stroke-width="2.9" opacity=".62"/>' +
      '<path d="' + roads + '" stroke="' + paper + '" stroke-width="1.35" stroke-dasharray="4.5 2.4"/>' +
      '</g>';

    var defs = '<defs>' +
      '<pattern id="' + id + 'sea" width="36" height="15" patternUnits="userSpaceOnUse"><path d="M0 4H12M15 4H20M24 4H36M6 11H10M14 11H30" fill="none" stroke="' + ink + '" stroke-width=".58" opacity=".22"/></pattern>' +
      '<pattern id="' + id + 'dots" width="9" height="8" patternUnits="userSpaceOnUse"><g fill="' + ink + '" opacity=".44"><circle cx="1" cy="2" r=".72"/><circle cx="5" cy="6" r=".61"/></g><circle cx="6" cy="1" r=".44" fill="' + paper + '" opacity=".66"/></pattern>' +
      '<pattern id="' + id + 'hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V4" stroke="' + ink + '" stroke-width="1.1"/></pattern>' +
      '<g id="' + id + 'town" fill="' + paper + '"><circle r="3.1" stroke-width="1.2"/><circle r="1" stroke="none" fill="' + ink + '"/></g>' +
      '<g id="' + id + 'peak"><path d="M-12 0L-5-8 -3-7 0-15 5-6 7-7 13 0" fill="' + paper + '" fill-opacity=".52"/><path d="M0-15L0-8 -4-3 -1-4 -5 0M3-9L1-5 5-6M6-4L8-2M-6-5L-9-1"/></g>' +
      '<g id="' + id + 'reeds"><path d="M-7 0H6M-3 3H9M0-2L-2-9M1-2L4-7M-2-2L-6-6"/></g>' +
      '<g id="' + id + 'crane" stroke-width="1.4"><path d="M-6 0H6M-4 0L0-18 4 0M-7-10L13-16 0-18 -7-10ZM13-16V-6L11-5M-3-4L2-9"/></g>' +
      districts.map(function (points, i) {
        return '<clipPath id="' + id + 'clip' + i + '"><polygon points="' + points + '"/></clipPath>';
      }).join('') +
      '</defs>';

    function region(points, i) {
      var n = Number(values[i]), d = Number(deltas[i]), active = selected === i;
      var sign = d > 0 ? '+' : d < 0 ? '−' : '±';
      var tone = color(n), type = tone === '#c99a45' ? ink : paper;
      var label = names[i] + ', ' + n + '% approval, ' +
        (d === 0 ? 'unchanged' : (d > 0 ? 'up ' : 'down ') + Math.abs(d) + ' percentage point' + (Math.abs(d) === 1 ? '' : 's'));
      var offset = (String(n).length - 2) * 7 - (String(Math.abs(d)).length - 1) * 4;
      var flank = [44,41,29,39][i];
      return '<g data-region="' + i + '" role="button" tabindex="0" aria-pressed="' + active + '" aria-label="' + label + '" style="cursor:pointer;outline:none">' +
        '<title>' + label + '</title><polygon points="' + points + '" fill="' + tone + '" stroke="' + ink + '" stroke-width="2.2"/>' +
        '<g pointer-events="none" clip-path="' + url('clip' + i) + '">' +
        '<rect width="480" height="285" fill="' + url('dots') + '"/>' +
        '<polygon points="' + points + '" fill="none" stroke="' + url('hatch') + '" opacity=".65" stroke-width="18"/>' +
        details + '<g fill="none" stroke="' + ink + '" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' + art[i] + '</g>' +
        '<polygon class="rim" points="' + points + '" fill="none" stroke="' + paper + '" stroke-width="' + (active ? 9 : 6) + '" opacity="' + (active ? 1 : 0) + '"/>' +
        '<polygon points="' + points + '" fill="none" stroke="' + ink + '" stroke-width="2.4"/>' +
        '<g transform="translate(' + positions[i].join(' ') + ')" fill="' + type + '" stroke="' + tone + '" stroke-width="5" paint-order="stroke fill" font-weight="bold">' +
        '<text text-anchor="middle" font-size="18" letter-spacing="2">' + names[i].toUpperCase() + '</text>' +
        '<path d="M-' + flank + ' -6h-10M' + flank + ' -6h10" stroke="' + type + '" stroke-width="1.5"/>' +
        '<g transform="translate(' + offset + ' 29)"><text text-anchor="end" x="-4" font-size="30">' + n + '</text>' +
        '<text x="-3" y="-2" font-size="18">%</text><text x="20" y="-2" font-size="18">' + sign + Math.abs(d) + '</text></g>' +
        '</g></g></g>';
    }

    var shoreline = [15, 13, 9, 7.5, 4.5, 3].map(function (w, i) {
      return '<polygon points="' + coast + '" fill="none" stroke="' + (i % 2 ? paper : ink) + '" stroke-width="' + w + '" opacity="' + (i % 2 ? 1 : .55) + '"/>';
    }).join('');

    var rose = '<g transform="translate(424 56)" stroke="' + ink + '" fill="' + paper + '">' +
      '<circle r="23"/><circle r="20" fill="none" stroke-dasharray="1 3"/><circle r="14"/>' +
      '<text y="-28" text-anchor="middle" font-weight="bold" font-size="14" fill="' + ink + '" stroke="none">N</text>' +
      [45,135,225,315,0,90,180,270].map(function (a) {
        return '<g transform="rotate(' + a + ') scale(' + (a % 90 ? .59 : 1) + ')"><path d="M-5 0L0-27 5 0Z"/><path d="M0 0V-27L5 0Z" fill="' + ink + '"/></g>';
      }).join('') + '<circle r="3.5"/></g>';

    var ship = '<g transform="translate(43 256)" fill="' + paper + '" stroke="' + ink + '" stroke-width="1.15">' +
      '<path d="M-23-1L22-1 15 5H-17Z" fill="' + ink + '"/><path d="M-22-1L-27-5M-6 0V-30M8 0V-22M-6-27L-18-3H-7M8-21L21-4H9"/>' +
      '<path d="M-5-26Q9-19 5-6L-5-4ZM-6-30L4-28 -6-26Z"/><path d="M-3-21L-3-6M0-18V-7M3-14V-8M11-13L11-6M14-10V-6" stroke-width=".7"/>' +
      '<path d="M-25 7Q-21 4-17 7T-9 7T-1 7T7 7T15 7T23 7M-13 11H2M6 11H14" fill="none"/></g>';

    return '<svg xmlns="http://www.w3.org/2000/svg" id="' + id + 'map" width="100%" viewBox="0 0 480 285" role="group" aria-label="Veyra presidential approval by region" font-family="Georgia, Times New Roman, serif" stroke-linejoin="round" style="display:block">' +
      defs +
      '<style>#' + id + 'map [aria-pressed="false"]:hover .rim{opacity:.68}#' + id + 'map [data-region]:focus-visible .rim{opacity:1;stroke-width:12;stroke-dasharray:6 3}</style>' +
      '<rect width="480" height="285" fill="' + paper + '"/><rect x="8" y="8" width="464" height="269" fill="' + url('sea') + '"/>' +
      '<g fill="none" stroke="' + ink + '" opacity=".24" stroke-dasharray="5 3 1 3"><path d="M80 8V277M160 8V277M240 8V277M320 8V277M400 8V277M8 71H472M8 142H472M8 213H472"/></g>' +
      shoreline +
      '<g stroke="' + ink + '" fill="' + paper + '" stroke-width="1.25"><path d="M381 88L387 81 394 84 390 91 384 94ZM405 115L414 108 416 114 408 120ZM400 207L410 193 420 196 414 201 411 213 405 216ZM382 225L391 219 394 223 390 228ZM25 171L31 167 33 175 28 178Z"/></g>' +
      districts.map(region).join('') +
      '<g pointer-events="none" fill="' + ink + '">' +
      '<polyline points="' + upper + ' ' + lower + '" fill="none" stroke="' + paper + '" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M135 124L140 137M139 123L144 136M244 129L241 140M249 130L246 141M349 134L354 147M354 133L359 146" stroke="' + ink + '" stroke-width="1.9"/>' +
      '<path d="M397 158L408 154 407 151M395 163L414 158M390 179L388 189 397 190M381 202L397 198M366 95L379 100 380 97" fill="none" stroke="' + ink + '" stroke-width="2.2"/>' +
      rose + ship +
      '<text x="19" y="29" font-size="15" font-weight="bold" letter-spacing="2.5">VEYRA</text><path d="M19 34H86" stroke="' + ink + '"/>' +
      '<text transform="translate(446 161) rotate(90)" font-size="12" font-style="italic" text-anchor="middle" letter-spacing="3.4">Outer Sound</text>' +
      '<g transform="translate(353 254)" font-size="10" text-anchor="middle"><path d="M0 0H94V5H0Z" fill="' + paper + '" stroke="' + ink + '"/><path d="M0 0H23.5V5H0ZM47 0H70.5V5H47Z"/><text y="16">0</text><text x="47" y="16">10</text><text x="94" y="16">20 mi</text></g>' +
      '<g fill="none" stroke="' + ink + '"><rect x="3" y="3" width="474" height="279" stroke-width="2"/><rect x="7" y="7" width="466" height="271"/><path d="M8 5H472M8 280H472M5 8V277M475 8V277" stroke-width="3" stroke-dasharray="12 12"/></g>' +
      '</g></svg>';
  };
}());
