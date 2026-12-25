(() => {
  'use strict';

  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const title = track => window.Tour.songs[track.id]?.title || 'Untitled';
  const quote = track => `“${title(track)}”`;
  const signed = n => (n > 0 ? '+' : '') + n;
  const number = n => String(n).padStart(2, '0');

  function dispatch(repair, log, featured) {
    if (!repair) return '';
    const track = log[repair.after - 1];
    const song = track === featured ? (repair.after === 1 ? 'the opener' : 'the second song') : quote(track);
    const good = repair.mood > 0;
    const column = {
      'Dead pedalboard': good
        ? `The pedals went dark after ${song}. The guitar had the last word.`
        : `The pedals went dark after ${song}, taking the bite out of the guitar with them.`,
      'A split snare': good
        ? `The last hit of ${song} cost the band a snare head. The backbeat survived the operation.`
        : `The snare split after ${song}. For two bars the band sounded like four separate bookings.`,
      'Half a voice': good
        ? `The mic started eating syllables after ${song}. We caught every word of the next verse.`
        : repair.label === 'Take the backing mic'
          ? `The lead came back after ${song}. We missed the high harmony it cost them.`
          : `The mic started eating syllables after ${song}. A few listeners slipped away in the gap.`,
      'The lights stick': good
        ? `The desk froze after ${song}. For once, the best seats in the house were down by the lighting crew.`
        : `The lights stuck after ${song}. From the wings it looked like a solo show.`,
      'Bass on stage only': good
        ? `We lost the bass after ${song}. The soles of our shoes told us exactly when it came back.`
        : `We lost the bass after ${song}. The kick drum got a brief, accidental solo.`,
      'A blown monitor': good
        ? `The floor monitor gave up after ${song}. You’d never have guessed it from the next vocal.`
        : `The monitor died after ${song} and the next line arrived a beat behind the band.`
    };
    return Object.hasOwn(column, repair.title) ? column[repair.title] : repair.result;
  }

  // The press column is plain text. The game escapes it when it renders a review.
  function review(show) {
    const { log, repair, startMood, mood } = show.festival;
    const encore = log.length === 4;
    const high = log.reduce((a, b) => b.delta > a.delta ? b : a);
    const low = log.reduce((a, b) => b.delta < a.delta ? b : a);
    const featured = show.grade === 'C' || show.grade === 'D' ? low : high;
    const last = quote(log.at(-1));
    const [headline, verdict] = {
      S: [encore ? 'We ran out of tape' : 'Give them the big type',
        `Two bars into ${quote(high)}, we crossed out tomorrow’s front page and wrote ${show.band} across the top.`],
      A: ['The notebook gives out',
        `We tried to jot down what ${show.band} did right on ${quote(high)}. The handwriting goes to pieces halfway through.`],
      B: ['Keep this side of the tape',
        `If you taped ${show.band}, wind back to ${quote(high)}. We’ve done it twice already.`],
      C: ['A set with a loose thread',
        `${show.band} could use another rehearsal on ${quote(low)}. We kept waiting for the parts to click into place.`],
      D: ['A long way from the rail',
        `Somewhere inside ${quote(low)} there’s a tune we’d cross the river for. Tonight ${show.band} made us dig for it.`]
    }[show.grade];
    const crowd = mood >= 90 ? 'we could feel the singing through the boards'
      : mood >= 70 ? 'even the stewards at the back were keeping time'
      : mood >= 55 ? 'a little dance floor had opened up around the mixing desk'
      : mood > startMood ? 'a few more heads had turned towards the stage'
      : mood >= 35 ? 'the front row was still doing most of the work'
      : 'we could hear the food stalls taking orders';
    const ending = featured === log.at(-1) ? (encore ? 'the encore' : 'the set')
      : encore ? `the encore, ${last}` : last;
    const finish = `By the end of ${ending}, ${crowd}.`;
    return {
      headline,
      body: [verdict, dispatch(repair, log, featured), finish].filter(Boolean).join(' '),
      byline: 'The River City Press · Floodlight'
    };
  }

  const mono = 'font:700 12px/1.35 var(--mono,monospace);letter-spacing:.04em;text-transform:uppercase';
  const spread = 'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:3px 8px';
  const cues = { count: 'Count-in', cut: 'Hard cut', blend: 'Blend', chant: 'Crowd chant' };
  const lights = { beam: 'Crossbeams', wash: 'Amber wash', halo: 'Blue halo' };

  function curve({ startMood, log, repair }) {
    const marks = [['In', startMood]];
    log.forEach((track, i) => {
      marks.push([i === 3 ? 'Enc' : number(i + 1), track.mood]);
      if (repair?.after === i + 1) {
        marks.push(['Fix', Math.min(100, Math.max(0, track.mood + repair.mood))]);
      }
    });
    // The points sit over the centres of the text columns at any panel width.
    const width = marks.length * 60;
    const points = marks.map(([, mood], i) => [30 + i * 60, 55 - Number(mood) * .48]);
    const line = points.map(pair => pair.join(',')).join(' ');
    const dots = points.map(([x, y], i) => marks[i][0] === 'Fix'
      ? `<path d="M${x} ${y - 6}l6 6-6 6-6-6z" fill="var(--fl-pop)"/>`
      : `<circle cx="${x}" cy="${y}" r="4" fill="var(--fl-stock)"/>`).join('');
    return `<svg aria-hidden="true" focusable="false" viewBox="0 0 ${width} 62" preserveAspectRatio="none"
        style="display:block;width:100%;height:54px">
      <path d="M0 7h${width}M0 31h${width}M0 55h${width}" stroke="currentColor" opacity=".3" stroke-dasharray="2 4"/>
      <polyline points="${line}" stroke="var(--fl-pop)" stroke-width="3" vector-effect="non-scaling-stroke" fill="none" stroke-linejoin="round"/>
      <g stroke="var(--fl-ink)" stroke-width="1.5">${dots}</g>
    </svg>
    <div style="display:grid;grid-template-columns:repeat(${marks.length},minmax(0,1fr));text-align:center;${mono}">
      ${marks.map(([label, mood]) => `<span style="color:${label === 'Fix' ? 'var(--fl-pop)' : 'inherit'}">${escape(label)}<br><b style="font-size:14px">${escape(mood)}</b></span>`).join('')}
    </div>`;
  }

  function setLine(track, i, repair) {
    const fix = repair?.after === i + 1 ? `
      <div style="margin:6px 0 2px;padding:6px 8px;border-left:4px solid var(--fl-ink);background:#0000000d;font-size:14px">
        <div style="${spread};${mono}"><b>Fix · ${escape(repair.title)}</b><span>${escape(signed(repair.mood))} mood</span></div>
        <strong>${escape(repair.label)}</strong> — ${escape(repair.result)}
      </div>` : '';
    return `<li style="padding:7px 0;border-top:1px dashed currentColor">
      <div style="display:grid;grid-template-columns:auto minmax(0,1fr);align-items:baseline;gap:8px">
        <span style="${mono}">${number(i + 1)}</span>
        <div style="${spread}">
          <strong style="font-size:16px;letter-spacing:-.02em">${i === 3 ? '<span style="' + mono + ';background:var(--fl-pop);padding:2px 4px">Encore</span> ' : ''}${escape(title(track))}</strong>
          <span style="${mono}">${escape(cues[track.transition])} · ${escape(lights[track.light])}</span>
        </div>
      </div>${fix}
    </li>`;
  }

  function ticket(show) {
    const festival = show.festival;
    if (!festival?.log?.length) return '';
    const palette = show.scene === 'coast' ? ['#ebf0ce', '#102127', '#ff713b']
      : show.scene === 'downtown' ? ['#f6dfd9', '#191626', '#ac80fe']
      : ['#f5e2c1', '#1a1820', '#d4f542'];
    const [stock, ink, pop] = palette;
    return `<section aria-label="Floodlight festival ticket" style="--fl-stock:${stock};--fl-ink:${ink};--fl-pop:${pop};
        margin:16px 0;max-width:100%;overflow-wrap:anywhere;line-height:1.35;color:${ink};background:${stock};border-top:5px solid ${pop};border-radius:3px">
      <div style="padding:10px 12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center">
        <div>
          <div style="${mono}">Floodlight · ${escape(show.date)}</div>
          <strong style="display:block;font-size:22px;letter-spacing:-.045em;line-height:1.12;margin:3px 0">${escape(show.band)}</strong>
          <div style="font-size:14px">${escape(show.district)} · ${escape(show.count)} in</div>
        </div>
        <strong style="background:${pop};border:2px solid currentColor;padding:4px 10px;font:900 28px/1 sans-serif;text-align:center;transform:rotate(5deg)">
          <span style="display:block;${mono}">Grade</span>${escape(show.grade)}
        </strong>
      </div>
      <div style="background:${ink};color:${stock};padding:8px 6px">
        <div style="${spread};${mono};margin:0 6px"><b>Crowd mood / 100</b><span>${escape(signed(festival.points))} pts</span></div>
        ${curve(festival)}
      </div>
      <ol role="list" aria-label="Set order, cues and lights" style="list-style:none;padding:0 12px 3px;margin:0">
        ${festival.log.map((track, i) => setLine(track, i, festival.repair)).join('')}
      </ol>
      <div aria-hidden="true" style="height:6px;background:repeating-linear-gradient(110deg,${ink} 0 3px,transparent 3px 6px,${ink} 6px 7px,transparent 7px 10px)"></div>
    </section>`;
  }

  window.FloodlightReport = { review, ticket };
})();
