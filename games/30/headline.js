/* Floodlight is a concert within the tour. Only JSON data goes in live.festival. */
(() => {
  'use strict';
  const tour = window.Tour;
  const lights = { wash: 'Amber wash', beam: 'Crossbeams', halo: 'Blue halo' };
  const cues = { count: 'Count in', blend: 'Blend', cut: 'Hard cut', chant: 'Crowd chant' };
  const positions = ['Opener', 'Second song', 'Closer', 'Encore'];
  const clip = n => Math.max(0, Math.min(100, n));
  const pointsFor = mood => Math.round((mood - 54) * .48);
  const followingFor = mood => mood >= 85 ? { fans: 75, scene: 5 } :
    mood >= 70 ? { fans: 35, scene: 2 } : mood < 40 ? { bond: -4, scene: -3 } : {};
  const onRecord = (s, id) => s.records.some(record => record.tracks.includes(id));
  const spareSongs = s => s.catalog.filter(id => !s.set.includes(id));
  const canEncore = (s, f) => f.log.length === 3 && f.mood >= 70 &&
    s.energy >= 8 && spareSongs(s).length > 0;
  const choicesFor = (s, f) => f.log.length === 3 ? spareSongs(s) : s.set.slice(f.log.length);

  function start(s, practice = false) {
    if (s.gig !== 8 || s.phase !== 'prep') return;
    const venue = tour.venue(s);
    const mood = 40 + Math.min(8, Math.floor(s.scene / 10)) + Math.floor(s.bond / 30);
    tour.start(s);
    s.live.festival = {
      venue, practice, mode: 'cue', startMood: mood, mood, log: [],
      selected: s.set[0], light: 'wash', transition: 'count',
      issueAt: 1 + Math.floor(s.seed / 11) % 2, repair: null, message: ''
    };
  }

  function rehearse(s, route = s.route) {
    // All spend, story choices, new fans and earnings go into this throwaway tour.
    const demo = JSON.parse(JSON.stringify(s));
    Object.assign(demo, { gig: 8, route, phase: 'prep', live: null, fans: Math.max(700, s.fans) });
    start(demo, true);
    return demo;
  }

  function nextCue(s, f) {
    f.mode = 'cue';
    f.selected = choicesFor(s, f)[0];
    f.transition = 'blend';
  }

  function playable(s, choice, requireEnergy) {
    const { cash = 0, energy = 0 } = choice.effects || {};
    return (cash >= 0 || s.cash + cash >= 0) && (!requireEnergy || s.energy + energy >= 0);
  }

  function playTrack(s, f) {
    const step = f.log.length;
    const id = f.selected, song = tour.songs[id];
    if (!choicesFor(s, f).includes(id) || (step === 3 && !canEncore(s, f))) return;
    if (step < 3) {
      // Swap only the unplayed tracks. The same three songs still cost the same energy.
      const index = s.set.indexOf(id);
      [s.set[step], s.set[index]] = [s.set[index], s.set[step]];
      const revised = tour.breakdown(s);
      for (const [label, value] of revised) {
        if (!['Opener', 'Dynamics', 'Big finish'].includes(label)) continue;
        const part = s.live.parts.find(pair => pair[0] === label);
        s.live.score += value - part[1];
        part[1] = value;
      }
    } else {
      tour.apply(s, { energy: -8, [song.lead]: 4 });
    }
    const last = f.log.at(-1), { light, transition } = f;
    const reaction = window.FloodlightCrowd.react({
      song, previous: last ? tour.songs[last.id] : null, mood: f.mood, route: s.route,
      step, light, transition, known: onRecord(s, id), energy: s.energy,
      trust: s.trust[song.lead], repeatLight: last?.light === light
    });
    const before = f.mood;
    f.mood = clip(before + reaction.delta);
    const delta = f.mood - before;
    if (delta !== reaction.delta) reaction.reasons.push(['Mood limit', delta - reaction.delta]);
    f.log.push({ id, light, transition, ...reaction, delta, mood: f.mood });
    if (step === 0) {
      // The player's opening cue takes the place of the ordinary first-song event.
      s.live.moves.push({ title: 'Opening cue', label: lights[light], result: reaction.feedback });
      s.live.step = 1;
    }
    f.message = '';
    f.mode = 'played';
  }

  function finish(s, f, index) {
    const { startMood, mood, log, repair } = f;
    const points = pointsFor(mood);
    const following = followingFor(mood);
    for (const [key, amount] of Object.entries(following)) {
      const before = s[key];
      tour.apply(s, { [key]: amount });
      following[key] = s[key] - before;
    }
    s.live.score += points;
    s.live.parts.push(['Festival crowd', points]);
    // Keep the normal final decision, settlement, unlocks, review and ending.
    tour.choose(s, index);
    const show = s.history.at(-1);
    show.set = log.map(track => track.id);
    show.closer = tour.songs[show.set.at(-1)].title;
    show.festival = { startMood, mood, points, log, repair, following };
    if (window.FloodlightReport) show.review = window.FloodlightReport.review(show);
  }

  function act(s, action, arg) {
    const f = s.live?.festival;
    if (s.phase !== 'live' || !f) return;
    const n = f.log.length, index = Number(arg);
    if (f.mode === 'cue') {
      if (action === 'track' && choicesFor(s, f).includes(index)) f.selected = index;
      if (action === 'light' && !f.lockedLight && Object.hasOwn(lights, arg)) f.light = arg;
      if (action === 'cue' && n && ['blend', 'cut', 'chant'].includes(arg)) f.transition = arg;
      if (action === 'play') playTrack(s, f);
      if (action === 'bow' && n === 3) {
        const last = f.log.at(-1);
        Object.assign(f, { mode: 'closing', selected: last.id, light: last.light, transition: last.transition });
      }
    } else if (f.mode === 'played') {
      if (action === 'encore' && canEncore(s, f)) nextCue(s, f);
      if (action !== 'next') return;
      if (n === f.issueAt && !f.repair) {
        f.issue = window.FloodlightFaults.incident({
          seed: s.seed, route: s.route, step: n - 1, mood: f.mood, song: tour.songs[f.selected],
          light: f.light, energy: s.energy, cash: s.cash, bond: s.bond, trust: s.trust
        });
        f.mode = 'fault';
      } else if (n === 1) nextCue(s, f);
      else f.mode = n === 2 ? 'story' : 'closing';
    } else if (f.mode === 'fault' && action === 'fix') {
      const choice = f.issue.choices[index];
      if (!choice || !playable(s, choice, true)) return;
      tour.apply(s, choice.effects);
      const before = f.mood;
      f.mood = clip(before + choice.mood);
      f.repair = { title: f.issue.title, label: choice.label, result: choice.result,
        after: n, mood: f.mood - before };
      if (f.issue.id === 'frozen-cue' && index === 2) f.lockedLight = true;
      f.message = choice.result;
      delete f.issue;
      if (n === 1) nextCue(s, f);
      else f.mode = 'story';
    } else if (['story', 'closing'].includes(f.mode) && action === 'choose') {
      const choice = tour.moment(s).choices[index];
      if (!choice || !playable(s, choice, false)) return;
      if (f.mode === 'closing') finish(s, f, index);
      else {
        tour.choose(s, index);
        f.message = choice.result;
        nextCue(s, f);
      }
    }
  }

  window.Floodlight = { start, rehearse, act, lights, cues, positions, pointsFor, followingFor,
    onRecord, choicesFor, canEncore, playable };
})();
