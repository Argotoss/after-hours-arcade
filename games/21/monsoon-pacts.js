/* Salt & Silk · Guild buyers at the far end of each monsoon passage. */
(() => {
  'use strict';

  // Each pair gives the standing order first, then the order due on the tide.
  const buyers = {
    bell: {
      iron:  ['Belfry Smiths','The old bell wears through a hinge each winter.',
              'Guild of Ringers','The election bell has lost its tongue. The vote waits for no one.'],
      salt:  ['Quay Coopers','A pinch of salt keeps the pickle barrels sweet.',
              'Ballot Fleet','The ballot boats need salt pork before they scatter to the islands.'],
      pearl: ['Seal Cutters','The clerks set a pearl in each new seal.',
              'Speaker’s Goldsmiths','The chain of office snapped on the stairs. The investiture is at noon.'],
      silk:  ['Tower Stitchers','The bell ropes need fresh silk where the ringers grip them.',
              'Embassy Guild','Six new flags must fly before the envoys step ashore.']
    },
    salt: {
      fruit: ['Saltpan Cooks','The pan crews save the peel for bitter marmalade.',
              'Mill Pilots','The pilots want fresh oranges aboard every boat on the spring tide.'],
      pearl: ['Millwrights’ Hall','Pearls mark high water on the guild’s brass gauges.',
              'White Wheel Guild','The mill race opens at dawn. The prize cups still lack their pearls.'],
      iron:  ['Sluice Smiths','The brine takes a tooth a week from the mill gears.',
              'Tide Mill Guild','The west gate hangs by one pin. Forge its twin before high water.']
    },
    jade: {
      spice: ['Loomhouse Cooks','The night shift eats pepper broth by the bolt racks.',
              'Crane Feast Guild','The wedding barges are in sight. The pepper jars are empty.'],
      pearl: ['Heron Weavers','Each bird on the bridal silk needs a pearl for an eye.',
              'Procession Guild','A hundred blind cranes lead the parade unless the pearls arrive.'],
      fruit: ['Silk Dyers','The dyers steep orange peel for their palest gold.',
              'Lantern Guild','The children float lanterns in orange skins on the first flood tide.']
    },
    cinder: {
      fruit: ['Furnace Cooks','The stokers trade a scoop of coal for an orange at shift’s end.',
              'Foundry Guild','The crews demand fresh oranges before they pour the great anchor.'],
      spice: ['Ash Quay Bakers','The smiths like a pepper crust on their black loaves.',
              'Iron Fleet Cooks','The fleet sails at dawn with a hold full of unseasoned beef.'],
      salt:  ['Quayside Curers','The smokehouses keep a bed of salt under every catch.',
              'Anchor Smiths','The quench troughs need fresh brine before the chains come out.']
    },
    rose: {
      silk: ['Terrace Weavers','Silk ties hold the tender pepper vines against the wind.',
             'Rose Veil Guild','The garden gates open at dusk. The bridal canopy is still bare.'],
      iron: ['Garden Smiths','The red soil eats the edges off our pruning hooks.',
             'Terrace Wardens','The upper cistern has cracked. Bring iron hoops before the rains.']
    },
    veil: {
      fruit: ['Reef Kitchens','The divers take candied peel out to the reef.',
              'Beacon Keepers','The night auction opens with a bowl of flaming orange punch.'],
      salt:  ['Divers’ Guild','The reef boats salt their catch in stone jars.',
              'Reef Packers','The silver shoal came early. Salt the catch before the sun finds it.'],
      silk:  ['Lampwrights','Silk shades soften the glare in the auction room.',
              'Night Brokers','Every bidder must wear a silk mask when the lighthouse goes dark.']
    }
  };

  window.MonsoonPacts = function(s,v,r){
    const {ports,prices}=window.Sea;
    const g=ports[r.from].export;
    const buy=prices(s,r.from,g).buy;
    const [supplier,order,courier,deadline]=buyers[r.to][g];
    const wanted=ports[r.to].need===g;
    // Only the rush buyer prices in storm delays. Both cover exposure to raids.
    const supply=35+Math.min(15,Math.round(r.raid/2))+(wanted?5:0);
    const rush=100+Math.min(40,Math.round((r.raid+r.risk)/2))+(wanted?10:0);
    return [
      {id:'supply',name:supplier,story:order,g,lots:1,bond:12+Math.ceil(buy/4),
        pay:buy+supply,favor:1,renown:0,grace:true},
      {id:'rush',name:courier,story:deadline,g,lots:2,bond:35+buy,
        pay:2*buy+rush,favor:1,renown:2,grace:false}
    ];
  };
})();
