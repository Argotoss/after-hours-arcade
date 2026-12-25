(() => {
  'use strict';

  const tastes = ['Grit', 'Haze', 'Hook'];
  const lights = { Hook: 'wash', Grit: 'beam', Haze: 'halo' };

  function describe(mood) {
    if (mood >= 90) return { label: 'Deafening', detail: 'The crowd is louder than the amps.' };
    if (mood >= 70) return { label: 'Won over', detail: 'Even the back row knows when to jump.' };
    if (mood >= 55) return { label: 'Moving', detail: 'A ripple of shoulders reaches the bar.' };
    if (mood >= 40) return { label: 'Curious', detail: 'Arms folded, feet tapping.' };
    if (mood >= 25) return { label: 'Restless', detail: 'Conversations creep into the quiet parts.' };
    return { label: 'Drifting', detail: 'There’s more room at the rail than at the door.' };
  }

  function cue(transition, step, song, previous, gap, known) {
    if (transition === 'count' && step === 0) {
      return ['Count-in', 2, 'The front row shouts “four” in time with the sticks.'];
    }
    if (transition === 'blend') {
      if (!previous || Math.abs(song.bpm - previous.bpm) > 25) {
        return ['Tempo clash', -3, 'Half the room keeps clapping at the old tempo.'];
      }
      return ['Smooth blend', 4, 'Their feet never miss a beat between songs.'];
    }
    if (transition === 'cut') {
      if (gap < 2) return ['Flat cut', -3, 'A few hands go up in the gap, then drop.'];
      return ['Sharp cut', 4, song.power > previous.power
        ? 'The first hit lifts a row of boots off the floor.'
        : 'The roar dies away until you can hear the strings buzz.'];
    }
    if (transition === 'chant') {
      if (known) return ['Singalong', 4, 'They sing the first line before you reach the mic.'];
      if (song.style === 'Hook') return ['Singalong', 4, 'By the second chorus the words belong to the room.'];
      return ['Lost chant', -3, 'One brave voice at the rail takes the whole reply.'];
    }
    return ['Broken flow', -3, 'The clapping trails off while they wait for the beat.'];
  }

  function react({ song, previous, mood, route, step, light, transition, known, energy, trust, repeatLight }) {
    const reasons = [];
    const add = (label, points) => reasons.push([label, points]);
    const gap = previous ? Math.abs(song.power - previous.power) : 0;
    const lit = light === lights[song.style];

    add('Live sound', 2);
    if (song.style === tastes[route]) add('Local taste', 3);
    if (known) add('On record', 1);

    if (step === 0) {
      const fits = [song.power >= 4, song.power <= 2, song.style === 'Hook'][route];
      if (fits) add(['Hard opener', 'Gentle opener', 'Opening hook'][route], 3);
      else add('Missed the brief', -2);
    } else if (step === 1 && gap >= 2) {
      add('Change of pace', 2);
    } else if (step === 2) {
      if (song.power >= 4 && (!previous || song.power >= previous.power)) add('Big finish', 3);
      else add('Soft finish', -2);
    } else if (step === 3) {
      if (mood >= 70) add('Encore cheers', 2);
      else add('Scattered calls', -2);
    }

    if (lit) add({ wash: 'Warm wash', beam: 'Sharp beams', halo: 'Hazy glow' }[light], 4);
    else add('Clashing light', -2);
    if (repeatLight) add('Repeated lights', -3);

    const [label, points, response] = cue(transition, step, song, previous, gap, known);
    add(label, points);

    if (energy < 25) add('Running on fumes', -4);
    else if (energy < 40) add('Tired legs', -2);
    else if (energy >= 70) add('Fresh legs', 1);
    if (trust < 30) add('Missed cues', -2);
    else if (trust >= 70) add('Tight cues', 1);

    const delta = reasons.reduce((sum, [, points]) => sum + points, 0);
    let feedback = response;
    if (delta <= 0 && energy < 25) feedback = 'The front row is pushing the beat faster than you can play it.';
    else if (delta <= 0 && repeatLight) feedback = 'The same lights sweep over a few more turned backs.';
    else if (delta <= 0 && points > 0) feedback = 'A thin rattle of applause gives way to bar talk.';
    else if (delta >= 10 && step === 3) feedback = 'They’re still singing as the house lights come up.';
    else if (delta >= 10 && step === 2 && mood + delta >= 70) feedback = 'The last chord disappears under a chant of “one more!”';
    else if (delta >= 10 && step === 0 && lit) {
      feedback = {
        wash: 'The amber wash catches a sea of grins.',
        beam: 'Fists punch through the beams on the first beat.',
        halo: 'The room falls quiet as the halo blooms around the mic.'
      }[light];
    }
    return { delta, feedback, reasons };
  }

  window.FloodlightCrowd = { react, describe };
})();
