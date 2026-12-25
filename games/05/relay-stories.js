/* What one sense becomes in another body. Each line is a report from
   the receiving site. It belongs to the peer's light cone. */
(function(root){
  'use strict';
  const traces={
    unlit:{
      reef:'The vacancy reached Nacre at high water. The Tidewrights keep it in a shell that is always one drop short of full.',
      tides:'A patch of ice on Orra has stopped reflecting the sun. Under it a bell is learning to ring by swallowing sound.',
      kites:'The kite houses have sewn a hole in the sky. Each time it passes over a sleeping flock, one dream travels north.',
      glass:'The pane at noon abstains by casting no shadow. For the first time the Assembly has a way to count those who stayed at home.',
      salt:'A black grain grew in the brine. A daughter put it on her tongue and tasted the exact instant before she was missed.'
    },
    reef:{
      unlit:'A thousand iron lamps go out in a line. Each dark pool passes its darkness to the next. The Unlit have invented a tide.',
      tides:'The water in the little air bell remembers a shoreline. The youngest swimmers arrive there a day before the shore exists.',
      kites:'Five drops stay aloft between the wings. When the third one falls the whole flock remembers how it feels to have feet.',
      glass:'A drop hangs between two panes. It votes once on the way down and again, for the other side, in the reflection.',
      salt:'The first drop cut a channel through the floor of a nursery. The children found an old sea on the other side of themselves.'
    },
    tides:{
      unlit:'At the far end of an iron street the lamps go dark in reverse order. A lost child can follow the gap all the way home.',
      reef:'Five small wakes reach the beach. The Tidewrights leave a channel open until the boat that made them is finally built.',
      kites:'Rain is rising from the mouths of the sleepers. A high flock takes the weather apart to see which drop began the storm.',
      glass:'The tally arrives before the vote. For one long afternoon the Assembly interviews everyone who might still change their mind.',
      salt:'A crystal tastes of farewell on the first lick. The salt folk plant it very carefully, hoping to work their way back to hello.'
    },
    kites:{
      unlit:'A shadow stretches between two iron ridges without touching the ground. The Unlit have given it a name that means both rope and sibling.',
      reef:'There is wind inside the shells now. Pull the thread at one ear and a distant tongue knows which way the weather turned.',
      tides:'Two strings reach the bell from opposite ends of the nursery. In every future the hatchlings play the strings before they learn to swim.',
      glass:'One pane turns in the draft from another. After three ballots the Assembly agrees that the air between them deserves a seat.',
      salt:'A salt flake opens two wings in the rain. The parent follows it for a whole season without having to say goodbye.'
    },
    glass:{
      unlit:'Two dark rooms have voted to share a wall. It stays lit, a thin bright argument that keeps the rooms from becoming one.',
      reef:'The tide leaves a transparent film over one shell. A thought can look through at its neighbor and still refuse to be poured.',
      tides:'Two contradictory futures are visible in the ice. The shoal leaves them both there. A diver can choose by tilting her head.',
      kites:'A thin prism hangs in the nerve between Dawn and Dusk. It lets both wings be the first to see the sun.',
      salt:'A pane no thicker than a meal divides the brine. On one side a daughter remembers leaving. On the other she has always been here.'
    },
    salt:{
      unlit:'A white seam in the iron melts one letter at a time. The Unlit discover a silence that nobody has to keep.',
      reef:'Every mouth on Nacre wakes with the same unfamiliar taste. To keep it, they must pass the drop around without drinking.',
      tides:'The bell has a soft white clapper. A splash erases the last note. The shoal goes on listening to the part it has yet to play.',
      kites:'The first rain makes one wing forget its weight. The other wing spends a year teaching it to land without telling it why.',
      glass:'A single grain props the third pane ajar. The Assembly can close the vote whenever it likes. It has voted to wait for rain.'
    }
  };
  const nights={
    unlit:['One lamp burns on the horizon. Two dark shapes take turns coming home to it.','One pair of hands keeps all the rooms bright. The empty street is perfectly safe to cross.'],
    reef:['There is a new tide with no moon to account for it. It returns whenever the shells are poured in the old order.','The empty shells have filled with rain. An inland self sleeps there through every change of tide.'],
    tides:['The bell has rung for the last time. For the Aftershoal this means that the story can finally begin.','The elders close the ice above the nursery. Below it a first memory waits patiently for an ending.'],
    kites:['Seen from orbit the great animal is a single blue mark, except at the edges where a second sky is beginning.','A small seam in the weather never opens. Beneath it the flocks can molt without being seen.'],
    glass:['A spare chair waits in front of every window. At sunset the reflection sits down first.','At dusk the panes turn flat to the street. The meeting continues edge on, a whole city inside a line.'],
    salt:['A white path crosses the flat and disappears at the water. In a dry year you can still follow it out to sea.','A buried crystal is still warm. A mouthful of rain would tell the whole story. The rain goes around.']
  };
  function bridge(e){return traces[e.key][e.peerKey];}
  function epilogue(events){
    if(events.length!==3||!events.every(e=>e.home))return '';
    const e=events[2],body=nights[e.key][e.kind==='shelter'?1:0];
    const note=e.kind==='fracture'?' Two versions of this record survive. Neither will sign the other.':
      e.kind==='link'&&e.connected?' A copy reached '+e.peer.name+'.':e.kind==='voice'?' The beacon repeats it once a year until its material wears out.':'';
    return body+note;
  }
  root.RelayStories={bridge,epilogue};
})(globalThis);
