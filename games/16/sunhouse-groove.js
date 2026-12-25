/* Sunhouse accompaniment. The playhead can enter on any eighth, including
   during an offline pre-roll. All phrasing comes from the score and position. */
'use strict';
window.SunhouseGroove = (() => {
  const major = [0, 2, 4, 7, 9];
  const minor = [0, 3, 5, 7, 10];

  // Two builds separated by a breakdown, a suspended penultimate turn and
  // a return to the opening hook. Lift also controls the density of ornaments.
  const arc = [
    {lift:.50, bass:1,   pad:.95, kit:.94, space:0, turns:[]},
    {lift:.66, bass:1,   pad:1,   kit:1,   space:0, turns:[3]},
    {lift:.86, bass:1,   pad:1,   kit:1,   space:0, turns:[3,7]},
    {lift:.12, bass:.82, pad:1,   kit:.55, space:6, turns:[]},
    {lift:.77, bass:1,   pad:.92, kit:1,   space:0, turns:[7]},
    {lift:1,   bass:1,   pad:1,   kit:1,   space:0, turns:[1,3,5,7]},
    {lift:.24, bass:.87, pad:1,   kit:.66, space:4, turns:[7]},
    {lift:.60, bass:1,   pad:.95, kit:.96, space:0, turns:[3]}
  ];

  // Sixteenths, pitch role, gate in sixteenths, accent. Each answer retains
  // the head of the riff. R = root, F = fifth, L = lower neighbour,
  // O = octave bounce, P = pickup into the following bar.
  const riffs = [
    [
      [[0,'R',3.6,1], [5,'F',.72,.66], [6,'R',2.6,.89], [10,'L',1.45,.74], [13,'R',1.65,.84]],
      [[0,'R',4,1],   [5,'F',.72,.66], [6,'R',1.7,.89], [9,'R',2.55,.79],  [14,'P',1.3,.74]]
    ],
    [
      [[0,'R',2.35,1], [3,'R',1.4,.74], [6,'F',1.6,.86],  [9,'L',.78,.65], [11,'R',2.2,.9]],
      [[0,'R',2.35,1], [3,'R',1.4,.74], [6,'F',1.15,.85], [8,'R',2.3,.94], [12,'L',.9,.7], [15,'P',.68,.64]]
    ],
    [
      [[0,'R',6.8,1], [9,'F',1.7,.65], [12,'R',2.9,.81]],
      [[0,'R',6.8,1], [9,'L',3.1,.75], [14,'P',1.4,.57]]
    ],
    [
      [[0,'R',1.5,1], [2,'O',1.2,.8], [5,'R',.7,.7], [6,'F',1.45,.88], [8,'R',1.6,.95], [10,'O',1.25,.78], [14,'L',1.5,.83]],
      [[0,'R',1.5,1], [2,'O',1.2,.8], [5,'R',.7,.7], [6,'F',1.45,.88], [8,'R',1.6,.95], [11,'F',1.2,.76], [13,'R',.74,.72], [14,'P',1.35,.84]]
    ]
  ];

  // Substitute just the last two beats of selected answers. The shorter
  // steps here make room for the returning downbeat and the next lead call.
  const endings = [
    [[9,'L',1.3,.75], [11,'O',1.65,.81], [14,'P',1.3,.74]],
    [[8,'R',1.7,.89], [11,'L',.86,.72], [13,'O',.82,.81], [15,'P',.68,.68]],
    [[10,'F',1.96,.71], [13,'P',1.96,.65]],
    [[8,'R',1.65,.93], [10,'F',1.3,.83], [12,'R',1.25,.88], [14,'O',.74,.72], [15,'P',.66,.68]]
  ];

  // Centre the roots on G1..F#2. Only the ornaments reach E1 or A2.
  const lowRoot = pitch => 31 + (pitch - 31) % 12;
  const inBass = pitch => pitch > 45 ? pitch - 12 : pitch < 28 ? pitch + 12 : pitch;
  function neighbour(scale, degree, pitch, direction) {
    const index = degree + direction;
    const interval = scale[(index + 5) % 5] + 12 * Math.floor(index / 5) - scale[degree];
    return inBass(pitch + interval);
  }

  function bassPitch(s, bar, role) {
    const scale = s.minor ? minor : major;
    const degree = s.bass[bar];
    const root = lowRoot(s.root + scale[degree]);
    if (role === 'R') return root;
    if (role === 'L') return neighbour(scale, degree, root, -1);
    if (role === 'P') {
      const next = s.bass[(bar + 1) % 8];
      if (next == null) return null;
      const target = lowRoot(s.root + scale[next]);
      const approach = neighbour(scale, next, target, target < root ? 1 : -1);
      return approach === root ? target : approach;
    }
    if (role === 'O' && root <= 33) return root + 12;
    if (role === 'O' && root >= 40) return root - 12;
    // The pentatonic minor v has no fifth in the scale. Answer with its third.
    return inBass(root + (degree === (s.minor ? 3 : 2) ? 3 : 7));
  }

  // Three closely voiced variations per bass degree, written relative to the
  // minor tonic. The major pentatonic uses the same tones starting one row on.
  // In D minor the opening progression is Dm7, C6/9, G9 (no third), Am11.
  const voicings = [
    [[-9,-5,-2,0], [-9,-2,0,7], [-9,-5,0,5]],
    [[-9,-5,-2,5], [-5,-2,0,3], [-9,-2,5,7]],
    [[-7,-2,0,3],  [-9,-5,0,5], [-7,-2,3,7]],
    [[-5,-2,0,5],  [-7,-2,0,7], [-5,0,5,10]],
    [[-7,-2,0,7],  [-7,-2,3,7], [-5,0,5,10]]
  ];
  const colour = [
    [0,0,1,0, 2,1,1,1], [0,0,1,1, 1,2,0,0],
    [2,1,0,0, 1,2,2,1], [1,0,1,2, 1,0,1,0],
    [0,0,1,0, 2,1,0,2], [1,2,2,1, 2,1,2,2],
    [2,1,0,1, 0,0,1,0], [0,0,1,0, 2,1,1,0]
  ];
  function chordNotes(s, bar, pass, change) {
    const tonic = s.minor ? s.root : s.root - 3;
    const centre = tonic < 56 ? tonic + 12 : tonic;
    const row = (s.bass[bar] + (s.minor ? 0 : 1)) % 5;
    const shape = (colour[pass][bar] + change) % 3;
    return voicings[row][shape].map(interval => centre + interval);
  }

  // Onset, gate, accent, voicing change. Let the sustained chords breathe
  // for a beat before the next downbeat, especially under a busy lead.
  const sustained = [[0,13.8,.78,0]];
  const pads = [
    [[0,9.7,.78,0], [11,3.8,.56,1]],
    [[2,3.5,.75,0], [7,2.4,.53,0], [11,3.6,.64,1]],
    [[0,14.9,.8,0]],
    [[2,2.1,.71,0], [6,1.3,.58,0], [10,2.1,.72,1], [14,1.2,.53,1]]
  ];

  // The shuffle bends the inner sixteenths more than the eighths. Anchor
  // every quarter exactly, then put bass and pads just behind the drums.
  const swing = [.043,.145,.024,.016];
  const sway = [.032,.068,.018,.009];
  function pocket(style, slot) {
    return (slot & 1 ? .5 + swing[style] : 0) + (slot & 2 ? sway[style] : 0);
  }

  function harmony(out, s, bar, beat, pass, tick, lift) {
    const {style, energy} = s;
    const section = arc[pass];
    const quiet = bar < section.space;
    const answer = bar % 2;
    const turn = lift > .4 && section.turns.includes(bar);
    const riff = turn && beat >= 4 ? endings[style] : riffs[quiet ? 2 : style][answer];
    const bassLevel = (.73 + .24 * energy) * section.bass;
    for (const [slot, role, gate, accent] of riff) {
      if ((slot >> 1) !== beat) continue;
      if (lift < .32 && accent < .75 && role !== 'P') continue;
      // Bring the octave forward at the end of each four-bar phrase.
      const bounce = role === 'F' && !turn && (bar % 4 === 3 || (bar >= 4 && lift > .66));
      const midi = bassPitch(s, bar, bounce ? 'O' : role);
      if (midi == null) continue;
      const delay = pocket(style, slot) + .022;
      out.push({type:'bass', midi, delay:delay * tick,
        length:Math.min(gate / 2, 7.96 - beat - delay) * tick,
        velocity:accent * bassLevel, pan:0});
    }

    const long = quiet || lift < .27 || (style === 0 && (!answer || lift < .51));
    for (const [slot, gate, accent, change] of long ? sustained : pads[style]) {
      if ((slot >> 1) !== beat) continue;
      if (lift < .51 && accent < .6) continue;
      const notes = chordNotes(s, bar, pass, change);
      const delay = pocket(style, slot) + (style === 3 ? .032 : .083);
      out.push({type:'chord', midi:notes[0], notes, delay:delay * tick,
        length:Math.min(gate / 2, 7.95 - beat - delay) * tick,
        velocity:accent * (.72 + .23 * energy) * section.pad,
        pan:(answer ? .12 : -.12) + (change ? .055 : 0)});
    }
  }

  // Every painted eighth has a voice, even in the half-time arrangement.
  // Capitals are accents. The second line of each groove plays between them
  // on selected sixteenths as the arrangement opens up.
  const grooves = [
    {main:['KhRkHkRH','KhRkKhRs'], inner:['...s..h.','..s.r..k']},
    {main:['KHRSksRH','KhRkSHRk'], inner:['.k.h.r.s','.s.hkh.r']},
    {main:['KshHRshs','KhskRshH'], inner:['.......s','.....h..']},
    {main:['KHKHKhKH','KHKHKHKH'], inner:['..h..s.h','s.h..rh.']}
  ];
  // Voice, drum note, gate in eighths, accent, stereo position, pocket.
  const hits = {
    K:['kick',36,.95,1,0,0],      k:['kick',36,.73,.77,0,.006],
    R:['rim',37,.47,.8,-.09,.042], r:['rim',37,.28,.36,-.09,.052],
    H:['hat',46,.54,.49,.21,.01],  h:['hat',42,.18,.35,.17,.014],
    S:['seed',70,.35,.51,-.31,.03],s:['seed',70,.21,.29,-.27,.022]
  };
  function percussion(out, s, bar, beat, pass, tick, lift) {
    const level = s.drums[(bar % 2) * 8 + beat];
    if (!level) return;
    const {style, energy} = s;
    const section = arc[pass];
    const groove = grooves[style];
    const answer = bar % 2;
    const strength = Math.pow(level, .75) * (.68 + .32 * energy) * section.kit;
    function hit(code, late, volume) {
      const [drum, midi, gate, accent, pan, offset] = hits[code];
      const delay = pocket(style, beat * 2 + late) + offset;
      out.push({type:'drum', drum, midi, delay:delay * tick, length:gate * tick,
        velocity:strength * accent * volume, pan:late ? -pan : pan});
    }

    const quiet = bar < section.space;
    const main = (quiet ? grooves[2] : groove).main[answer][beat];
    // In the breakdown the pulse moves to half time. The original accents
    // reappear towards the end to lead the ear back to the full groove.
    const whisper = (quiet || style === 2) && beat % 4 !== 0;
    hit(main, 0, whisper ? .56 + .25 * lift : 1);
    if (quiet) return;
    if (style === 3 && beat % 4 === 2) hit('R', 0, .85);
    if (style === 0 && beat % 2 && main === 'k' && lift > .36) hit('h', 0, .88);
    if (style === 1 && beat === 4 && lift > .48) hit('h', 0, .74);

    const inner = groove.inner[answer][beat];
    const fill = bar % 4 === 3 && beat >= 6 && lift > .59;
    if (fill && style !== 2) {
      hit(beat === 6 ? 'r' : 'S', 1, beat === 6 ? .86 : .74);
    } else if (inner !== '.' && lift > (inner === 'k' ? .34 : .49)) {
      hit(inner, 1, .52 + .42 * lift);
    } else if (style !== 2 && lift > .7 && bar >= 4 && beat === 1) {
      hit('h', 1, .7);
    }
  }

  function events(s, step, pass = 0) {
    const bar = Math.floor(step / 8);
    const beat = step % 8;
    const tick = 30 / s.bpm;
    const lift = .55 * arc[pass].lift + .45 * s.energy;
    const out = [];
    if (s.bass[bar] != null) harmony(out, s, bar, beat, pass, tick, lift);
    percussion(out, s, bar, beat, pass, tick, lift);
    return out.sort((a, b) => a.delay - b.delay);
  }

  return {events};
})();
