/* Each signal translates the same sky into a different sensory vocabulary. */
window.Senses = (() => {
  'use strict';
  const {sin, cos, PI, hypot} = Math, TAU = 2 * PI;
  const words = {
    choir: {
      lens: 'Third Bell hears a chord in every star.',
      tags: ['Unison', 'Roar', 'Rest', 'Refrain', 'Discord', 'Silence'],
      listen: '“Your star is the little pause between my brothers. What sound lives in that pause?”',
      probe: '“There is a beat inside the pause. It has no mouth. Let me teach it mine.”',
      known: '“Little beat, you are inside me now. Send the voice that made you.”',
      call: '“So many mouths at once. I can hear the sea behind your words.”',
      returned: '“I called for you and heard myself. Come back with something I can hold.”',
      safe: '“When your star breaks, I will remember which of these breaths is yours.”'
    },
    kiln: {
      lens: 'Ember Seven tastes the sky as heat.',
      tags: ['Steam', 'Mouth', 'Frost', 'Ash', 'Smoke', 'Morsel'],
      listen: '“The little sun has begun to ripen. Even its night side is warm.”',
      probe: '“A cold pip has landed in the soft part of my tongue.”',
      known: '“I have tasted your machines. What sweetness is locked inside your star?”',
      call: '“A smell of fire. A whole summer in the shape of one small cry.”',
      returned: '“I took the heat of your first word. Ring me in to dinner again.”',
      safe: '“You did call twice. I will leave your little sun enough for spring.”'
    },
    lacuna: {
      lens: 'Lacuna reads the gaps between stars.',
      tags: ['Veil', 'Tear', 'Inside', 'After', 'Blade', 'Outside'],
      listen: '“Where you see stars, we see the holes they have burned in our house.”',
      probe: '“Your vessel is trailing a shadow. May we keep it?”',
      known: '“We kept the shadow. Now we know the shape of the door you need.”',
      call: '“A knock. We will count two empty years before we open.”',
      returned: '“The gap closed around your noise. Knock once. Be absent. Be absent.”',
      safe: '“We kept your two empty years. You can live inside them forever.”'
    },
    archive: {
      lens: 'The Keeper sorts stars into memories.',
      tags: ['Song 14', 'Fire 2', 'Missing', 'Vault', 'Cut 70', 'Unsaved'],
      listen: '“Your rain has a peculiar way of landing on iron. May we keep that?”',
      probe: '“In one chamber the little machine arrives. In the next it always has.”',
      known: '“The copy of your machine misses its mother. We did not know it could.”',
      call: '“Hold very still. We can only keep you as you are at this instant.”',
      returned: '“We hear your rain again.”',
      safe: '“The two of you asked us the same question. Which of us is real?”'
    },
    thorn: {
      lens: 'The gardener sees trails, buds and cuts.',
      tags: ['Bud', 'Fruit', 'Scar', 'Rot', 'Root', 'Dormant'],
      listen: '“A star has grown a world. A world has grown a light. A light must be cut.”',
      probe: '“A seed smaller than the edge of my blade. Be still.”',
      known: '“The seed went home. If I follow its mother’s voice, what will I find?”',
      call: '“The little branch has offered itself.”',
      returned: '“You left a trail and then you took it back. How lovely.”',
      safe: '“We have left our youngest seed in your care.”'
    }
  };
  function read(v, s) {
    const n = s.notes[v.id], w = words[v.id], tags = [...w.tags];
    const flights = s.flights.filter(f => f.id === v.id), call = flights.find(f => f.type === 'reveal');
    const offer = s.offers.includes(v.id);
    let voice = !n.scans && !n.sample && !n.calls && !flights.length ? v.impression :
      offer ? w.safe : call ? w.call : flights.length ? w.probe : n.calls && !n.sample ? w.returned : n.sample ? w.known : w.listen;
    if (v.id === 'choir') tags[5] = offer ? 'Family' : n.sample ? 'Heartbeat' : n.calls ? 'Noise' : 'Silence';
    if (v.id === 'kiln') tags[5] = offer ? 'Winter' : n.calls ? 'Feast' : 'Morsel';
    if (v.id === 'lacuna') {
      tags[5] = offer ? 'Inside' : 'Outside';
      if (call) {
        const first = s.orders[call.launch + 1], second = s.orders[call.launch + 2];
        if (first && first.type !== 'hide' || second && second.type !== 'hide') {
          voice = '“A noise in the doorway. It will close before you reach it.”'; tags[5] = 'Sealed';
        } else if (second) { voice = '“Two empty years. There is enough space for a world here.”'; tags[5] = 'Open'; }
        else if (first) { voice = '“One year of quiet. One more, little star.”'; tags[5] = 'Ajar'; }
      }
    }
    if (v.id === 'archive') tags[5] = offer ? 'Copied' : call ? 'Indexing' : 'Unsaved';
    if (v.id === 'thorn') {
      tags[5] = s.trace > 2 ? 'Target' : s.trace ? 'Faint' : 'Dormant';
      if (s.hunt) voice = s.trace > 2 ? '“I follow the bright vein back to its heart. I can see you.”' : '“The vein has gone dark. Where is the little branch?”';
    }
    return {voice, tags, lens:w.lens};
  }
  function draw(canvas, v, points, trace) {
    canvas.width = 1680; canvas.height = 1080;
    const c = canvas.getContext('2d');
    c.scale(1.2, 1.2); c.translate(200, 150);
    let n = 123456;
    const rng = () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
    function curve(fn, steps, alpha, width, tint = v.color) {
      c.beginPath();
      for (let j = 0; j <= steps; j++) c.lineTo(...fn(j / steps));
      c.globalAlpha = alpha; c.lineWidth = width; c.strokeStyle = tint; c.stroke();
    }
    function aura(x,y,r,color,a) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color); g.addColorStop(1, color+'00');
      c.globalAlpha = a; c.fillStyle = g; c.fillRect(x-r,y-r,r*2,r*2);
    }
    c.globalCompositeOperation = 'lighter';
    if (v.id === 'choir') {
      // Interference fringes represent the intervals between voices.
      for (let j = -34; j < 42; j++) {
        const m = j * 7.5;
        curve(t => {
          const x = t * 1440 - 220, u = (x - 480) / 104;
          return [x, 273 + m * .79 - x * .014 + 95 * sin(u + m / 51) * cos(u * .4) + 37 * sin(2 * u - m / 53)];
        }, 280, .06 + .21 * (1 - Math.abs(j) / 44), j % 4 ? .74 : 1.6);
      }
    } else if (v.id === 'lacuna') {
      for (let j = 0; j < 85; j++) {
        curve(t => [t * 1420 - 210, 261 + 182 * sin(3 * PI * t + j * .047) * cos(4 * PI * t) + j * 1.7], 230, .12, .91);
      }
    } else if (v.id === 'archive') {
      for (let j = 0; j < 126; j++) {
        const r = 95 + j * 3.5, a = rng() * TAU, length = .24 + rng() * 2.4;
        curve(t => [480 + r * cos(a + t * length), 295 + r * .8 * sin(a + t * length)], 96, .14 + rng() * .28, j % 7 ? .75 : 3.1);
      }
    } else if (v.id === 'thorn') {
      for (let i = 0; i < 145; i++) {
        const a = i * TAU / 145, r = 130 + rng() * 518, length = .015 + .04 * rng();
        curve(t => {
          const dist = t === .5 ? 41 + rng() * 90 : r;
          return [480 + dist * cos(a + t * length), 295 + dist * .84 * sin(a + t * length)];
        }, 2, .08 + rng() * .24, rng() + .42);
      }
    }
    points.forEach(({x,y}, i) => {
      const heat = i === 5 ? .66 + trace / 5 : .6 + rng();
      if (v.id === 'kiln') {
        aura(x,y,203 * heat,'#d65525',.25);
        aura(x,y,118 * heat,'#ffb943',.36);
        for (let j = 1; j <= 27; j++) {
          const r = j * 6.5 * heat;
          curve(t => {
            const a = t * TAU, d = r * (1 + sin(a * 3 + i) * .17 + sin(a * 7 + r / 85) * .062);
            return [x + cos(a) * d, y + sin(a) * d * .8];
          }, 120, .25, j % 4 ? .65 : 1.6);
        }
      } else {
        const r = (i === 5 ? 73 + trace * 5 : 46) * heat;
        if (v.id === 'lacuna') {
          c.globalCompositeOperation = 'source-over';
          aura(x, y, r * 2.25, '#020207', 1);
          c.globalAlpha = 1; c.fillStyle = '#01040b'; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
          c.globalCompositeOperation = 'lighter';
        } else aura(x,y,149,v.color,.15);
        for (let j = 1; j < 22; j++) {
          const d = v.id === 'lacuna' ? r + j ** 1.4 : 12 + j * 5;
          curve(t => {
            const a = t * TAU, p = d * (v.id === 'choir' ? 1 + .058 * cos(14 * a + j / 3) : 1);
            return [x + cos(a) * p, y + sin(a) * p];
          }, v.id === 'thorn' ? 5 : 126, .37 - j * .014, j % 4 ? .64 : 1.28);
        }
      }
    });
  }
  return {draw, read};
})();
