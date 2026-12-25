/* Fictional readings from the five reference sites. The physical measurements
   below are calculated from each run, separately from these narrative fragments. */
(function(root){
  'use strict';
  const traces=[
    [
      ['The mirror tide','Every thirty-seven tides, a ring of mirrors turns toward the same empty patch of sky.',
        'From orbit the children look like separate swimmers. When they tilt their mirrors, a thought crosses the sea in pieces. Block one reflection and everyone forgets the same word. Today the word is “here.”',
        'The mirrors still carry messages between islands. Their last alignment blocks the sky.'],
      ['The last firing','A kiln wall holds a sequence of radio pulses, baked into the clay one firing at a time.',
        'A citizen is the note made by blowing across a thousand mouths of clay. The first stranger to sing on their frequency accidentally makes a citizen. It demands a room with no windows.',
        'The new citizen keeps singing through the clay long after the antennas fall quiet.'],
      ['Under the lid','Something under the ice knocks twice, waits for an answer, then knocks just once.',
        'Each air bell holds a diver’s next thought. The first noise from above is a perfect copy of the sound an unborn diver makes. They lower every transmitter and wait for it to hatch.',
        'Receiver power stays level. The transmitter alone is dismantled.'],
      ['Instructions for kites','An entire sky of aerials folded in the same second. The wind records survived.',
        'The houses are the adults. The creatures living inside are their dreams. When a stranger speaks in the high band, every house dreams the same guest. By morning the guest has a key.',
        'The houses cut the sky band and retain the weather network.'],
      ['An ordinary night','At dusk, five million windows dim in sequence. By morning, the streets are still warm.',
        'Their votes are panes of colored glass. A message arrives with no color, the exact shade of unanimous consent. They close the shutters before it can pass another law.',
        'The dimming circuit was wired to the receiver that admitted the colorless vote.']
    ],
    [
      ['Watermark','A perfect circle of foam has been repeating in the salt record of a shallow sea.',
        'Every tide carries a copy of the coastline’s mind. The wave that left for the far shore never came back. Its reflection is still in the glass at the top of the stairs.',
        'The seas boiled in one heating event. The carrier and coastal lighting failed together.'],
      ['The soft city','The observatory floor has flowed downhill. The last note of the city is trapped inside it.',
        'Inside the bell tower a little stream of metal has pooled in the shape of the square. The bell itself still hangs in the recording, halfway through the hour.',
        'A planet-wide thermal spike coincides with the final frame.'],
      ['Snow in the deep','An ancient layer of soot lies beneath a kilometer of perfectly transparent ice.',
        'The last sound on the hydrophone is rain. A world that kept its water under glass for three billion years knew open sky for six minutes.',
        'A sudden rupture erased the inhabited shelf. None of the stations restarted.'],
      ['The fall line','Downwind of each floating town, the listening array finds a thin bright streak.',
        'There is a number on every parcel of lift gas. They are meant to be recovered if a house comes down. The numbers are here, in order, at the bottom of the atmosphere.',
        'All altitude keeping failed within one rotation. A radiation peak precedes the fall.'],
      ['The red archive','In the final exposure, the night side is brighter than the day.',
        'The glass readers built a vault for voices and a vault for seeds. They never built one for shade. At noon, the mountain shut its eyes.',
        'The surface vitrified. No later industrial heat appears in the record.']
    ],
    [
      ['The blue spool','A spool of blue wire runs from a lighthouse to a trench in the ocean floor.',
        'On the first day the lighthouse told the ships where to sail. On the last day it told them where to plug in. They took the great mast down on a Tuesday.',
        'A seafloor cable replaced radio. The timetable predates any incoming signal.'],
      ['Room tone','Every public kiln contains a short sample of the same quiet room.',
        'A song is a child here. Its parents have spent three lifetimes building a floor that can hum all the way around the planet, so the child can travel without losing a note.',
        'Vibration carried the next generation of messages. No contact or impact preceded the switch.'],
      ['Ice postal service','There is a chain of narrow shafts through the ice. Each is just wide enough for a letter.',
        'The postal service will deliver a thought only while it is still alive. The couriers retire the radio. Every message it sent arrived on time, and dead of thirst.',
        'The radio era ended on the opening day of the pneumatic network.'],
      ['The beautiful obsolete','Fine silver antenna wire has been unspooled into enormous woven sails.',
        'The last radio tower is made into a wing. As it lifts away, an entire street remembers being a single airborne animal. The sensation lasts until the next corner.',
        'The retirement plan covers the transmitters and leaves every receiver in the schools.'],
      ['Borrowed light','The carrier has two neat bookends. Inside them is a century of maintenance notices.',
        'At the bottom of the ledger a clerk has drawn a little sun. The entire radio budget has moved to the column marked daylight.',
        'The network aged out. Energy use rose smoothly through the change.']
    ],
    [
      ['Breath of the tide','The ocean takes one long breath each season. The cycle has barely changed in eons.',
        'A raft of violet cells, the size of a continent, rolls over to face the day. Its ancestors did exactly this when the two moons were still one.',
        'Organic pigments are abundant. No tools, carriers or industrial exhaust appear in the spectrum.'],
      ['A city of pores','There are streets in the mineral crust, too narrow for anything larger than a cell.',
        'A salt crystal splits. One living thing becomes two. From orbit, a thousand generations of this look briefly like the plan of a city.',
        'The grid follows crystal boundaries, with no manufactured junctions.'],
      ['A slow alphabet','Every spring the underside of the ice grows a new row of pale green dots.',
        'We read the dots in both directions. We tried a hundred keys. The little scratches between the lines were the answer. Each dot was following a crack toward the light.',
        'The pattern tracks nutrient flow. The old ocean remains entirely microbial.'],
      ['Featherless','A violet cloud migrates each year from one band of the atmosphere to the next.',
        'Here life learned to fly before there was anything to land on. Each small traveler carries a drop of water and enough instructions to make another one.',
        'Gas exchange has a biological signature. There is no corresponding technology band.'],
      ['The first garden','A thin crescent of black rock has turned green around every hot spring.',
        'We measured the edge of the garden and came back a million years later. It had advanced the width of a hand. There was still room for another garden.',
        'An ancient, stable ecology has left no sign of radio technology.']
    ]
  ];
  const answers={
    rare:{name:'Rare intelligence',summary:'Most old biospheres never reach radio technology.',
      end:'The galaxy is full of living seas. Very few of them have ever looked up. In this survey the long wait is between a living cell and somebody who can ask a question.'},
    disaster:{name:'Catastrophe',summary:'Civilizations are destroyed while still on the air.',
      end:'The surviving worlds hear a sky full of unfinished sentences. Many civilizations learned to call out. The dangerous part was staying alive long enough to hear back.'},
    window:{name:'Brief radio windows',summary:'Radio falls out of use before two eras can overlap.',
      end:'A billion years can hold a great many voices without holding a conversation. The receivers were working. The callers kept missing one another.'},
    veil:{name:'Deliberate silence',summary:'Hearing a stranger prompts civilizations to hide.',
      end:'They heard one another. Oceans, kilns and cities that dream all learned to keep their voices close to home. A quiet sky can be crowded with listeners.'}
  };
  const names={
    birth:'Star and world form',life:'Biosphere detected',minds:'Toolmaking begins',radio:'First broadcast',
    heard:'Foreign signal received',reply:'Reply transmitted',contact:'Reply received',launch:'Ark launched',
    landing:'Outpost founded',confirm:'Landing confirmed',disaster:'Civilization lost',veil:'Voluntary shutdown',window:'Radio era ends'
  };
  const descriptions={
    birth:'A young star clears its disk. The survey world settles into orbit.',
    life:'Its atmosphere drifts out of chemical balance. Living things are at work.',
    minds:'Repeated geometric cuts appear in the mineral record.',
    radio:'A patterned carrier rises through the background for the first time.',
    heard:'First light from another transmitter reaches this civilization.',
    reply:'A cooperative listener answers the incoming carrier.',
    contact:'A responding civilization completes a two-way exchange.',
    launch:'A single ark departs for a sterile world within fuel range.',
    landing:'The ark establishes a permanent, radio-quiet settlement.',
    confirm:'The outpost’s first light reaches the parent system.',
    disaster:'A destructive event ends the transmitting civilization.',
    veil:'After receiving a foreign signal, the civilization takes its antennas offline.',
    window:'The civilization retires its radio technology at the end of its useful life.'
  };
  const voices=[
    'Their first broadcast is a weather report. It lasts until the rain stops.',
    'Every public message begins with a count of the moons visible that night.',
    'Their clocks remember the long eclipse. The calendar skips a day out of respect.',
    'A repeating chord opens the public archive. Anyone can add a note.',
    'They send the sky a list of everything that has flowered this year.',
    'The children practice counting by timing the return of a signal.',
    'Their maps are songs. Each coast has a different rhythm.',
    'The signal carries the sound of builders making a room large enough for an echo.'
  ];
  const field=[
    'Summer storms carry salt far inland. The beaches grow thinner by a grain each year.',
    'Rivers like rusted wire cross the plains. Some still flow for a few days each spring.',
    'Ice plates drift apart and lock again. The fractures are visible across the system.',
    'A long mountain range keeps one valley in permanent shadow.',
    'Long-lived storms circle the globe. From the upper clouds the horizon looks almost flat.',
    'Wind sifts loose crystals over the floor of a vanished sea.'
  ];
  function passage(s,stage,t,model,masked) {
    switch(stage){
      case 'unformed':return 'No starlight at this date. The marker shows a catalog position in the survey.';
      case 'barren':return field[s.type]+' No biosignature is visible.';
      case 'life':return field[s.type]+' The spectrum shows life, with no radio carrier.';
      case 'minds':return 'A regular lattice has appeared on the surface. There is a tool behind each mark, but no carrier yet.';
      case 'active':return voices[s.texture%voices.length];
      case 'outpost':return 'The settlers arrived from '+model.stars[s.colony.other].name+'. At dusk their lamps come on in the shape of the home star.';
      case 'ruins':return 'On the last recording, the carrier breaks mid-pulse. The streets are cold. Only the automatic clocks keep time.';
      case 'quiet':return masked?'The carrier has ended. A row of unmanned relays still follows the slow turning of the sky.':
        s.reason==='veil'?'After a voice arrived from '+model.stars[s.heard.other].name+', the transmitters went dark. The cities kept their lights.':
        'Radio gave way to a local network. At the old antenna field, the last shift planted a garden.';
    }
  }
  root.Stories={traces,answers,names,descriptions,passage};
})(globalThis);
