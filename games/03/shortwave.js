'use strict';

const Shortwave = (() => {
  // The map follows the walk uphill, regardless of the order of recording.
  const stops = [
    {
      id:'pier', place:'The pier',
      body:'One long, two short. A little girl whistles back at the ferry. “Mum? It’s dark. I thought you’d be here.”',
      clue:'The map says “Wren · narrow · gain 50” in pencil. The W has an extra dip.'
    },
    {
      id:'gate', place:'The cattle grid',
      body:'Two milk trucks rattle over the grid, six seconds apart. In the gap a woman says, “I can’t leave the dish. Can I walk you up by radio?”',
      clue:'“Count the short pulses (●) at the last three stops. One digit in each box.”'
    },
    {
      id:'lamp', place:'The road lamp', box:1,
      body:'The lamp clicks on. “In autumn you get eleven extra minutes of light.” “What if I need twelve?”'
    },
    {
      id:'fox', place:'The wood', box:2,
      body:'A collar ticks in the wood by the dormitory. “Mum, it’s the fox that slept in the dish motor. He’s walking me home too.”'
    },
    {
      id:'flask', place:'The radio room', box:3,
      body:'The dent in the red flask pops out as it cools. You hear “I’m here, Mum” twice, once on the radio and once through the door.'
    }
  ];

  // The lamp, collar and flask carry three, four and one short pulses.
  const channel = {
    field:'Wren', at:341, min:38, max:62, filter:'narrow', code:'100100',
    name:'Manual override', note:'One long, two short. The call comes up from the road and the ridge answers in kind.'
  };
  const visible = s => stops.every(stop => Station.has(s,stop.id));

  function entry(s,id) {
    if(id==='spare') return {
      heading:'The walk home · Years later',
      body:'“I’m too slow for eleven minutes now.” This time the daughter is at the dish. “Take all night, Mum. I’ve got my thumb on the switch.”',
      clue:'A latch lifts. Both women are laughing into the same microphone.'
    };
    const index = stops.findIndex(stop => stop.id===id);
    if(index<0) return null;
    const {place,body,box,clue} = stops[index];
    return {
      heading:(index+1)+' of '+stops.length+' · '+place,
      body,
      clue:clue || 'Box '+box+' on the map · '+Station.symbol(Station.codes(s,id))
    };
  }

  function summary(s) {
    const missing = stops.filter(stop => !Station.has(s,stop.id));
    const heading = 'The walk home · '+(stops.length-missing.length)+' of '+stops.length+' stops';
    if(missing.length) {
      const {id,place} = missing[0];
      const {field,at} = Station.channels[id];
      return {
        heading,
        body:'The road lamp stayed on 26 minutes past its cutoff. Someone pinned a child’s map of the hill to the fault report.',
        clue:place+' · Record the small peak on '+field+' · '+Station.frequency(at)+' MHz · gain 50'
      };
    }
    if(!Station.has(s,'spare')) return {
      heading,
      body:'Count the short pulses (●) on the lamp, fox and flask tapes, in that order. Each count gives one digit.',
      clue:'Wren · 1420.□□□ MHz · narrow · gain 50'
    };
    return {
      heading:'The walk home · All 6 tapes',
      body:'The repair slip says “Working as intended.” The W has the same extra dip as the one on the child’s map.',
      clue:'Replay “'+channel.name+'” · '+channel.field+' · '+Station.frequency(channel.at)+' MHz'
    };
  }

  return { channel, entry, summary, visible };
})();
