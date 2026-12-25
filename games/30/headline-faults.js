(() => {
  'use strict';

  function fix(label, detail, result, effects, mood) {
    return { label, detail, result, effects, mood };
  }

  function incident({ seed, route, step, mood, song, light, bond, trust }) {
    // Each route gets two distinct faults per seed. Spending never rerolls the fault.
    const slot = ((seed >>> 0) + 2 * route + step) % 6;
    if (slot === 0) {
      const soft = song.style === 'Haze';
      return {
        id: 'pedal-power', title: 'Dead pedalboard',
        body: 'Every pedal goes dark at once. The amp still hums. The board’s power brick has quit.',
        choices: [
          fix('Rent a powered board', 'Use the opener’s rig and keep the fuzz.',
            'One stomp brings the whole wall of sound back.', { cash: -28, guitar: 4 }, 5),
          fix('Run the fuzz on battery', 'Strip the chain down to one pedal.',
            'The delay is gone, but the first chord has teeth.', { energy: -5, bond: 3 }, 2),
          fix('Plug straight into the amp', soft ? 'Let the quiet ending ring out clean.' : 'Go clean and lose the crunch.',
            soft ? 'A single clear note hangs over the room.' : 'The riff comes through a little thin.',
            { guitar: 2 }, soft ? 3 : -5)
        ]
      };
    }

    if (slot === 1) {
      const tight = bond >= 65;
      return {
        id: 'snare-head', title: 'A split snare',
        body: 'The last hit leaves a stick poking through the snare head. The backbeat turns to a papery flap.',
        choices: [
          fix('Hire the house snare', 'Swap in a tuned drum before the applause fades.',
            'That first sharp crack gets a cheer of its own.', { cash: -24, drums: 4 }, 4),
          fix('Fit the spare head', 'Tune it fast while the band holds a chord.',
            'The chord swells into a roll on fresh skin.', { energy: -7, drums: 5 }, 2),
          fix('Move the beat to the tom', tight ? 'The band can follow a deeper backbeat.' : 'A new beat could throw the band off.',
            tight ? 'Four heads nod together on the low thump.' : 'It takes two bars to find each other again.',
            { bond: 2 }, tight ? 1 : -6)
        ]
      };
    }

    if (slot === 2) {
      const singing = mood >= 55 || song.style === 'Hook';
      return {
        id: 'vocal-dropout', title: 'Half a voice',
        body: 'The wireless mic keeps dropping syllables. Its receiver flashes red even with a fresh battery.',
        choices: [
          fix('Hire a spare wireless', 'Take the crew’s spare mic on a clear channel.',
            'Every word lands, right down to the whispered ones.', { cash: -32, vox: 4 }, 5),
          fix('Run a wired mic', singing ? 'Let the crowd sing the hook while you lay cable.' : 'The room will hear the gap as you lay cable.',
            singing ? 'The new mic comes up under a choir.' : 'A few people drift away before the voice cuts back in.',
            { energy: -6, scene: 3 }, singing ? 4 : -2),
          fix('Take the backing mic', 'Keep the lead and drop the bassist’s harmony.',
            'The melody is clear. The high part goes missing.', { vox: 2 }, -4)
        ]
      };
    }

    if (slot === 3) {
      const look = { beam: 'a narrow beam', wash: 'a warm wash', halo: 'a pale halo' }[light];
      const covered = light === 'wash';
      return {
        id: 'frozen-cue', title: 'The lights stick',
        body: `The lighting desk has frozen on ${look}. The operator can’t call the next cue.`,
        choices: [
          fix('Hire the backup desk', 'Bring back the full show with a clean switch.',
            'The lights sweep the crowd and a sea of hands goes up.', { cash: -38, scene: 2 }, 6),
          fix('Cover a reboot', 'Lead a clap under the work lights.',
            'The crowd is still clapping when the lights sweep back.', { energy: -8, vox: 3 }, 3),
          fix('Hold the look', covered ? 'Keep the wash for the rest of the set. It covers the whole band.' : 'Keep this cue for the rest of the set. Lose the wide shots.',
            covered ? 'Warm light holds all four faces in view.' : 'The front row leans in. The sides can barely see.',
            { bond: 2 }, covered ? 1 : -5)
        ]
      };
    }

    if (slot === 4) {
      const ready = trust.bass >= 55;
      return {
        id: 'bass-feed', title: 'Bass on stage only',
        body: 'The bass cabinet shakes the riser, but the sound desk gets silence. The direct box is dead.',
        choices: [
          fix('Buy a spare direct box', 'Send a clean signal straight to the desk.',
            'The low end reaches the back wall again.', { cash: -30, bass: 4 }, 5),
          fix('Mic the cabinet', 'Find the sweet spot on the speaker grille.',
            'A little grit slips through with the bass. The floor moves.', { energy: -6, scene: 3 }, 3),
          fix('Use the amp’s line out', ready ? 'The bassist knows the level by heart.' : 'Start low to avoid a blast through the PA.',
            ready ? 'The meter jumps straight into the green.' : 'The first few notes get buried under the kick.',
            { bass: 2 }, ready ? 2 : -4)
        ]
      };
    }

    const cues = trust.drums >= 60 || bond >= 70;
    return {
      id: 'blown-monitor', title: 'A blown monitor',
      body: 'The singer’s floor speaker rattles, then dies. Out front the mix is fine. On stage all you hear is cymbals.',
      choices: [
        fix('Rent a spare monitor', 'Get the voice back above the kit.',
          'The singer hears every breath and nails the pickup.', { cash: -26, vox: 4 }, 4),
        fix('Share the guitar monitor', 'Shift the stands and mix in the lead vocal.',
          'Two players squeeze shoulder to shoulder and trade lines.', { energy: -5, bond: 4 }, 2),
        fix('Mute it and watch the sticks', cues ? 'The drummer can cue every entrance.' : 'The singer could miss the count.',
          cues ? 'One raised stick and the voice comes in right on time.' : 'The first line comes in a beat late.',
          { drums: 3 }, cues ? 1 : -6)
      ]
    };
  }

  window.FloodlightFaults = { incident };
})();
