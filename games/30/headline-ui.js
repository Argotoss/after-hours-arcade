/* Shared controls for the real tour finale and its risk-free dress rehearsal. */
(() => {
  'use strict';
  const F = window.Floodlight, T = window.Tour;
  const sign = n => (n > 0 ? '+' : '') + n;
  const lampStyles = { wash: 'Hook', beam: 'Grit', halo: 'Haze' };
  const button = (action, text, cls = 'outline', disabled = false) =>
    btn('flood:' + action, text, cls, '', disabled);
  const go = (action, text) => button(action, esc(text) + ic('arrow'), 'primary');
  const select = (action, selected, title, caption, cls = '') =>
    `<button type="button" class="fl-pick ${cls}" data-action="flood:${action}" aria-pressed="${selected}"><b>${esc(title)}</b><span>${esc(caption)}</span></button>`;

  function invite() {
    return button('rehearse', `${ic('star')}<span><b>Floodlight Festival</b>
      <span>Rehearse a headline set · No tour costs</span></span>${ic('arrow')}`, 'fl-invite');
  }

  function rehearsalStages(s) {
    const choices = T.ids.map((_, route) => {
      const v = T.venue(s, route, 8);
      return select('stage:' + route, s.route === route, v.district.split(' · ')[0], v.style);
    }).join('');
    return `<div class="fl-grid fl-stages" role="group" aria-label="Rehearsal stage">${choices}</div>`;
  }

  function recap(show) {
    if (!show.festival) return '';
    const support = fx(show.festival.following || {});
    return (support ? `<div class="fl-reward"><small>Crowd impact</small><span>${support}</span></div>` : '') +
      window.FloodlightReport.ticket(show);
  }

  function desk(s, f) {
    const step = f.log.length, song = T.songs[f.selected], last = f.log.at(-1);
    const prev = last && T.songs[last.id];
    const hint = [f.venue.brief, 'Shift the power by two levels to change the pace.',
      'Finish at power 4 or higher. Match or beat the last song’s power.',
      'Spend 8 energy on a fourth song. Its writer gains 4 trust.'][step];
    const tracks = F.choicesFor(s, f).map(id => {
      const t = T.songs[id];
      return select('track:' + id, id === f.selected, t.title,
        `${t.style} · ${t.bpm} BPM · Power ${t.power}${F.onRecord(s, id) ? ' · Recorded' : ''}`);
    }).join('');
    const lamps = Object.entries(F.lights).map(([id, name]) =>
      select('light:' + id, id === f.light, name, lampStyles[id] + (last?.light === id ? ' · Repeat' : ''), 'fl-' + id)).join('');
    let transition = '';
    if (prev) {
      const bpm = Math.abs(prev.bpm - song.bpm), gap = Math.abs(prev.power - song.power);
      const handoffs = { blend: '≤25 BPM apart', cut: '2+ power gap', chant: 'Hook or record' };
      transition = `<div class="fl-label"><b>From ${esc(prev.title)}</b><span>${bpm} BPM apart · ${gap} power gap</span></div>
        <div class="fl-grid">${Object.entries(handoffs).map(([id, text]) =>
          select('cue:' + id, id === f.transition, F.cues[id], text)).join('')}</div>`;
    }
    return `<small>${step === 3 ? 'One more song' : 'Cue ' + nn(step + 1) + ' / 03'} · ${f.venue.style} crowd</small>
      <h2 id="fl-prompt">${positionsTitle(step)}</h2><p>${esc(hint)}</p>
      <div class="fl-songs">${tracks}</div>${transition}
      ${f.lockedLight ? `<div class="fl-label"><b>${F.lights[f.light]}</b><span>Desk frozen · Lighting locked</span></div>` :
        `<div class="fl-label"><b>Lighting</b><span>Match the style · Vary the look</span></div>
        <div class="fl-grid">${lamps}</div>`}
      ${go('play', (step ? 'Play ' : 'Count in · ') + song.title)}
      ${step === 3 ? button('bow', 'Skip the encore', 'fl-back') : ''}`;
  }

  function positionsTitle(step) {
    return ['Pick the opener', 'Cue the next song', 'Bring it home', 'Choose an encore'][step];
  }

  function response(s, f) {
    const n = f.log.length, track = f.log.at(-1), t = T.songs[track.id];
    const technical = n === f.issueAt && !f.repair;
    const next = technical ? 'Check the equipment' :
      n === 1 ? 'Cue the next song' : n === 2 ? 'Hear the band out' : 'Close the show';
    const extra = n === 3 && F.canEncore(s, f);
    return `<small>${F.positions[n - 1]} · ${t.bpm} BPM</small>
      <h2 id="fl-prompt">${esc(t.title)}</h2><b class="fl-delta ${track.delta < 0 ? 'fl-loss' : ''}">${sign(track.delta)} crowd mood</b>
      <p>${esc(track.feedback)}</p>
      <div class="fl-reasons">${track.reasons.map(([label, amount]) =>
        `<span class="${amount < 0 ? 'fl-loss' : ''}">${esc(label)} ${sign(amount)}</span>`).join('')}</div>
      ${technical ? '<p class="fl-alert">A red light comes on at the sound desk.</p>' : ''}
      ${extra ? go('encore', 'Play an encore · −8 energy') + button('next', 'Close the show', 'fl-back') :
        (n === 3 ? '<p>Encores need 70 mood, 8 energy and a spare song.</p>' : '') + go('next', next)}`;
  }

  function decisions(s, f) {
    const issue = f.mode === 'fault', moment = issue ? f.issue : T.moment(s);
    const caption = issue ? 'Equipment failure' : f.mode === 'story' ? 'Band decision' : 'Final bow';
    return `<small class="${issue ? 'fl-alert' : ''}">${caption}</small>
      <h2 id="fl-prompt">${esc(moment.title)}</h2><p>${esc(moment.body)}</p>${moment.choices.map((choice, i) => {
        const disabled = !F.playable(s, choice, issue);
        const mood = issue ? `<em class="${choice.mood < 0 ? 'negative' : ''}">${sign(choice.mood)} mood</em>` : '';
        return button((issue ? 'fix:' : 'choose:') + i, `<b>${esc(choice.label)}</b><span>${esc(choice.detail)}</span>
          <div>${fx(choice.effects || {})} ${mood}${disabled ? ' · Unavailable' : ''}</div>`, 'choice', disabled);
      }).join('')}`;
  }

  function screen(s) {
    if (s.phase === 'review') {
      const show = s.history.at(-1);
      return `<section class="fl-demo-review panel" tabindex="-1"><small>Rehearsal complete · Your tour is unchanged</small>
        ${reviewContent(show)}${go('leave', 'Return to the tour')}${button('rehearse', 'Rehearse again', 'fl-back')}</section>`;
    }
    const f = s.live.festival, n = f.log.length, last = f.log.at(-1);
    const mood = window.FloodlightCrowd.describe(f.mood);
    const picking = f.mode === 'cue', step = picking ? n : n - 1;
    const frozen = f.issue?.id === 'frozen-cue' || f.lockedLight;
    const stage = window.FloodlightStage({
      route: s.route, mood: f.mood, light: f.issue && !frozen ? 'dark' : f.light, fault: f.issue?.id, frozen,
      bpm: T.songs[f.selected].bpm, step, encore: step === 3, band: s.band
    });
    const running = f.log.map((song, i) => `<li><small>${nn(i + 1)}</small><b>${esc(T.songs[song.id].title)}</b>
      <span>${F.cues[song.transition]} · ${F.lights[song.light]}</span><b>${sign(song.delta)}</b></li>`).join('');
    const preview = f.mode === 'cue' && n ? 'Up next' : !n ? 'Soundcheck' : f.mode === 'fault' ? 'Hold' : 'Live';
    const projected = Math.min(100, Math.max(0, s.live.score + F.pointsFor(f.mood)));
    const support = fx(F.followingFor(f.mood));
    return `${f.practice ? `<div class="fl-trial"><div><small>Headline rehearsal · Tour unchanged</small><h1>${esc(s.band)}</h1>
      <b>$${s.cash} · ${s.energy}% energy · ${s.bond}% chemistry</b></div>${button('leave', 'Exit rehearsal')}</div>` : ''}
      ${f.practice && !n ? rehearsalStages(s) : ''}
      <div class="fl-show"><div class="fl-left">
        <section class="fl-stage"><div class="fl-bill"><b>Floodlight</b><small>${esc(f.venue.district)}</small></div>
          ${stage}<div class="fl-now"><small>${preview}</small><b>${esc(T.songs[f.selected].title)}</b>
          <span>${T.songs[f.selected].bpm} BPM</span>
          ${btn('sound',ic(sound?'sound':'quiet'),'mini',sound?'Mute the show':'Turn on show audio')}</div></section>
        <section class="fl-crowd" aria-live="polite">
          <div class="spread"><b>${esc(mood.label)} · ${f.mood}/100</b><small>Encore at 70</small></div>
          <div class="fl-meter" role="meter" aria-label="Crowd mood" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${f.mood}">${meter(f.mood)}</div>
          <p>${esc(mood.detail)} <b>${sign(F.pointsFor(f.mood))} show pts</b></p>
          <div class="fl-projection"><small>Score so far · ${projected} / ${f.venue.goal} target</small>
            ${support ? `<span>${support}</span>` : '<span>Reach 70 mood for more fans</span>'}</div>
          ${f.message ? `<p class="fl-message">${esc(f.message)}</p>` : ''}
        </section>${last ? `<ol class="fl-running">${running}</ol>` : ''}
      </div>
      <section class="fl-controls panel" tabindex="-1" aria-labelledby="fl-prompt">
        ${picking ? desk(s, f) : f.mode === 'played' ? response(s, f) : decisions(s, f)}
      </section></div>`;
  }

  // Keep the current track running through desk changes. The audio scheduler can
  // then carry the outgoing song into the next cue on its own beat clock.
  let playingTrack;
  function sync(s, enabled, volume) {
    const f = s?.live?.festival, current = f?.log.at(-1);
    const sound = window.FloodlightSound;
    if (!enabled || document.hidden || !current) {
      sound.stop();
      playingTrack = undefined;
      return;
    }
    if (current === playingTrack) {
      sound.setFault(f.issue?.id);
      return;
    }
    const prev = f.log.at(-2);
    const ok = sound.play({
      song: T.songs[current.id], previous: prev ? T.songs[prev.id] : null,
      transition: current.transition, light: current.light,
      fault: f.issue?.id, route: s.route, step: f.log.length - 1, mood: f.mood, volume
    });
    if (ok) playingTrack = current;
  }

  window.FloodlightUI = { invite, screen, sync, recap };
})();
