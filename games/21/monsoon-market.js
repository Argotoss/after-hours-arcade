/* Campaign market adjustments in percentage points, before the usual trade spread. */
(() => {
  'use strict';

  const weather = [
    { // Morning calm
      bell:   {fruit:[-12,'Orchard boats arrive together']},
      salt:   {salt:[-10,'Still shallows fill the salt pans']},
      jade:   {pearl:[10,'Weavers bid for the morning catch']},
      cinder: {fruit:[8,'Foundry crews buy fresh oranges']},
      rose:   {spice:[-8,'Gardeners ferry in fresh pepper'], salt:[9,'Picklers pack the harvest']},
      veil:   {pearl:[-14,'Divers work the glassy reefs']}
    },
    { // Rising wind
      bell:   {silk:[14,'Signal makers order storm flags']},
      salt:   {iron:[16,'Millers brace the sluice gates']},
      jade:   {silk:[-10,'Weavers clear the open quay']},
      cinder: {iron:[-8,'Foundries rush bars to the docks']},
      rose:   {salt:[13,'Packers lay in storm stores']},
      veil:   {pearl:[12,'Dive boats turn back'], spice:[10,'Crews stock the lighthouse']}
    },
    { // Black rain
      bell:   {fruit:[16,'Floods cut the orchard road'], silk:[-12,'The flag market closes']},
      salt:   {salt:[18,'Rain washes out the salt pans']},
      jade:   {pearl:[-15,'Ceremonial orders lapse'], silk:[14,'Dye yards cannot dry silk']},
      cinder: {fruit:[18,'Citrus boats are overdue']},
      rose:   {spice:[15,'Pepper terraces flood']},
      veil:   {pearl:[16,'Divers stay ashore'], spice:[-10,'The night auction is cancelled']}
    },
    { // Clearing skies
      bell:   {fruit:[-15,'Delayed orange barges unload'], silk:[12,'Torn flags need replacing']},
      salt:   {iron:[14,'Repairs begin at the mills']},
      jade:   {silk:[-12,'Drying racks empty at last'], pearl:[13,'Festival orders resume']},
      cinder: {iron:[10,'Shipyards bid for repair stock']},
      rose:   {spice:[-14,'Pepper caravans reach the quay']},
      veil:   {spice:[12,'The night auction reopens']}
    }
  ];
  const events = {
    delivery:[-20,'Guild delivery replenished stocks'],
    raid:[18,'Raiders took the cargo'],
    default:[22,'Broken guild pact left a shortage']
  };

  function quote(s,id,g,t=s.turn,phase){
    const shift=weather[phase]?.[id]?.[g];
    let percent=shift?.[0] ?? 0;
    const reasons=new Set(shift ? [shift[1]] : []);
    for(const shock of s.monsoon?.shocks || []){
      if(shock.id!==id || shock.g!==g || t<shock.start || t>shock.end)continue;
      const [points,reason]=events[shock.kind];
      percent+=points;
      reasons.add(reason+' ('+(shock.end-t+1)+(t===shock.end?' turn':' turns')+' left)');
    }
    percent=Math.max(-35,Math.min(35,percent));
    return {percent,reason:percent ? [...reasons].join(' · ') : ''};
  }

  function record(s,id,g,kind){
    if(!Object.hasOwn(events,kind) || !Object.hasOwn(window.Sea.ports,id) ||
       !Object.hasOwn(window.Sea.goods,g))return;
    if(s.turn>=window.Sea.maxTurn)return;
    const market=window.Monsoon.ledger(s);
    // Events resolve before the turn advances. Keep the current quote intact.
    const shocks=(market.shocks || []).filter(shock=>shock.end>=s.turn);
    shocks.push({id,g,kind,start:s.turn+1,end:Math.min(window.Sea.maxTurn,s.turn+2)});
    market.shocks=shocks.slice(-24);
  }

  window.MonsoonMarket={quote,record};
})();
