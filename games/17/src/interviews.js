'use strict';

const INTERVIEWS = {
  echo: {
    witnesses: [
      {
        role: 'Station operator', place: 'Alder signal hut',
        quote: 'Three bells. I could count them over the kettle. They’d have heard all three up there too.',
        time: 64,
        challenge: 'Did all three bells reach the cockpit?',
        reference: 'r6', verdict: 'contradicts',
        comparison: 'The cockpit tape catches two short chimes. The hut speaker tells us what Alder sent, but it can’t tell us which signal the aircraft picked up.',
        followup: 'I made half the town listen to that speaker.',
        proof: 0
      },
      {
        role: 'Captain', place: 'Kestrel’s left seat',
        quote: 'I’d just put my thumb over the cinema on the map. We were still pointing east when the guide asked for left.',
        time: 70,
        challenge: 'Did the guide call for the turn before the nose moved?',
        reference: 'e5', verdict: 'supports',
        comparison: 'The guide asks for a turn from 088° to 042°. The nose follows, and the track recorded on the ground confirms the turn.',
        followup: 'I remember being pleased with how neatly we took it.',
        proof: 1
      },
      {
        role: 'Mast painter', place: 'Needle Ridge scaffold',
        quote: 'I paint that mast in fifty-foot sections. I’d say they cleared the saddle by more than one section and less than two.',
        time: 169,
        challenge: 'Was the gap between fifty and a hundred feet?',
        reference: 'e10', verdict: 'supports',
        comparison: 'The survey puts the plane at 7,180 feet and the saddle at 7,100. That leaves 80 feet, just over a section and a half.',
        followup: 'I left a red handprint on the ladder.',
        proof: 2
      }
    ],
    dispatch: 'The cinema sent a film tin back to Port Luma on the morning mail. Eight ticket stubs from the second showing were threaded onto a loop of red string.',
    artifact: 'Eight stubs on red string'
  },
  frost: {
    witnesses: [
      {
        role: 'Nursery hand', place: 'Greyhaven potting shed',
        quote: 'I sewed a quilt for the spare crate. It had no heater, and those buds had waited nine winters. I wasn’t trusting them to newspaper.',
        time: 41,
        challenge: 'Did the spare crate travel without a heater?',
        reference: 'e3', verdict: 'contradicts',
        comparison: 'One cold sensor starts both bed heaters at once. They draw 12 kW apiece, taking demand from 33 to 57 kW.',
        followup: 'I cut a little hole for the cord. I thought it was for a thermometer.',
        proof: 0
      },
      {
        role: 'Weather observer', place: 'Eider lookout',
        quote: 'I drew a little lightning bolt in the margin. I figured that white flash was when their reserve started to go.',
        time: 90,
        challenge: 'Did the flash start the drain?',
        reference: 'e7', verdict: 'contradicts',
        comparison: 'The camera places the flash in a distant snow squall. No strike registered, and the reserve had already been falling for 49 seconds.',
        followup: 'I’ve never rubbed a hole in a page before.',
        proof: 1
      },
      {
        role: 'Botanist', place: 'Between the orchid beds',
        quote: 'The lights went out and I lost my place on the page. I could still feel both engines humming through the floor.',
        time: 117,
        challenge: 'Did both engines keep running in the dark?',
        reference: 'e8', verdict: 'supports',
        comparison: 'At 10% reserve, Keeper cuts power to the lights. The same record shows both engines still running.',
        followup: 'I wrote one time on top of another. Tilt the page and you can read both.',
        proof: 2
      }
    ],
    dispatch: 'The botanist sent Eider Light a photograph of all five blooms. Hold it to a lamp and you can see five pinholes, four together and one apart.',
    artifact: 'Orchid print with five pinholes'
  },
  swell: {
    witnesses: [
      {
        role: 'Dock fitter', place: 'Brass Island slip',
        quote: 'I signed for a closed latch. The little red flag was showing when I left the hold. I’ll put my mark to that much again.',
        time: 15,
        challenge: 'Did the latch show closed before departure?',
        reference: 'e1', verdict: 'supports',
        comparison: 'The dock photograph shows the red flag in the closed position. Just beneath it, a fine crack runs across the metal.',
        followup: 'I wish I’d seen that picture this big.',
        proof: 0
      },
      {
        role: 'First officer', place: 'Skipper’s right seat',
        quote: 'I had a whole sea in my side window. I’d swear we were deep into that right roll before the cradle hit the stop.',
        time: 66,
        challenge: 'Had the steep roll begun when the cradle hit the stop?',
        reference: 'e6', verdict: 'contradicts',
        comparison: 'The cradle reaches the right stop at +116 cm. Four seconds pass before the bank turns steep. The first officer remembers those events in reverse.',
        followup: 'I still hear that bell in my sleep. I always hear it last.',
        proof: 1
      },
      {
        role: 'Loadmaster', place: 'Beside the winch',
        quote: 'I could feel the slope easing under my boots with every turn of the handle. I was still winding when we started to come level.',
        time: 82,
        challenge: 'Did the bank ease while the winch was pulling?',
        reference: 'e8', verdict: 'supports',
        comparison: 'The winch draws the cradle back along the rail. The bank decreases as the weight moves toward the middle, just as the loadmaster felt it.',
        followup: 'I had to peel my fingers off that handle one at a time.',
        proof: 2
      }
    ],
    dispatch: 'At the first dawn ringing, the crew pressed a sheet of brown paper against the chain in the harbor office. Each of them rubbed one link in charcoal.',
    artifact: 'Charcoal rubbing of three links'
  }
};
