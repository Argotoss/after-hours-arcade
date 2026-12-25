/* Each order has a public face and, sometimes, a longer life in the files. */
function policy(s) {
  const c = (label,detail,effects,headline,result,votes,later) =>
    ({label,detail,effects,headline,result,...(votes==null?{}:{votes}),...(later?{later}:{})});
  const due = (after,text,effects) => ({after,text,effects});
  switch (s.turn) {
    case 0: return {
      title:'The Price of Bread', art:'farm',
      body:'On your fourth morning in office, the price of a loaf doubles. A late frost has ruined the southern wheat crop. Outside the palace, a queue for bread stretches past the iron gates.',
      choices:[
        c('Open the national grain reserves','Move grain by night train. The mills can start by dawn, but a second bad harvest would find the silos empty.',
          {cash:-4, families:8, workers:5, growers:-5, inflation:-.8, finance:-5},
          'Bread trains roll before dawn','At six, a baker on Palace Street turns the CLOSED sign around. The queue applauds. Southern farmers watch the price board fall.',null,
          due(2,'With little seed grain left, the south buys abroad at harvest prices.',{cash:-3, inflation:.4,growers:-2})),
        c('Buy emergency wheat from Veyra','Pay our rival in advance for three shiploads. It buys goodwill across the strait and undercuts the southern farms.',
          {cash:-7,families:6,traders:5,foreign:9,growers:-7,tension:-9,inflation:-.5},
          'Foreign flour fills the capital','The first Veyran ship is unloaded by hand. Bakers save the printed sacks. Farmers hang them upside down at the provincial exchange.',null,
          due(1,'Veyran carriers offer Orsenan merchants a return cargo at half tariff.',{growth:.4,traders:3})),
        c('Put a ceiling on bread prices','Ask Parliament to freeze the price of a loaf. Millers say they cannot meet payroll at the old rate.',
          {families:9,workers:7,interior:8,finance:-8,traders:-8,inflation:-1.1,house:-3},
          'A loaf for ten copper, by law','Children chalk the legal price on shop shutters. In the back rooms of the mills, a second set of books is opened.',2,
          due(2,'Millers sell after hours. The official loaf is cheap, but hard to find.',{families:-6,traders:-3,inflation:1.3,press:-4}))
      ]
    };
    case 1:return {
      title:'When the Cranes Stop',art:'industry',
      body:(s.picks[0]===1?'The last wheat ship is still tied to the quay. ':'')+'At Lume, a snapped cable has killed two riggers. The shipyard gates are chained shut. The night shift wants a safety board and a seat on it.',
      choices:[
        c('Give the crews a binding safety vote','Create a national inspection board with elected riggers. Exporters fear stoppages at every port.',
          {workers:10,families:3,traders:-7,cash:-3,growth:-.3,interior:10,house:-2},
          'Riggers take seats at the table','The two empty chairs at the first meeting are for the dead. It takes the board an hour to call its first vote.',-4,
          due(2,'Accidents at Lume fall by half. Insurance premiums follow.',{growth:.6,traders:5,workers:2})),
        c('Buy new hoists with public funds','Replace suspect equipment without changing the charter. The owners keep control of the yard.',
          {cash:-8,growth:.5,traders:6,workers:4,finance:-9,press:-2},
          'The public buys a private crane','A ferry brings the new motors. Someone has stencilled a small crown on each one, in case the owners forget who paid.',null,
          due(1,'The new hoists clear a month of back orders in twelve days.',{cash:3,growth:.3})),
        c('Order the port back to work','Requisition the docks for thirty days. Trade resumes immediately. The crews will remember who held the keys.',
          {cash:3,workers:-13,traders:8,families:-4,growth:.6,press:-6,interior:-12,house:3},
          'Docks reopen under guard','Engines start at seven. As each shift passes the guards, it leaves two minutes of silence on the clock.',null,
          due(2,'An unofficial go-slow spreads from the docks to the freight depots.',{growth:-.8,inflation:.6,workers:-4}))
      ]
    };
    case 4:return {
      title:'A Line Through the Hills',art:'industry',
      body:s.picks[1]===2?'The dockworkers will unload rail steel only for a public line. Meanwhile a landslip has cut six hill towns off from Bellor. The old mail coach is taking passengers again.':'The mountain railway is down to one sound bridge. A delegation from six hill towns brings you a timetable from the year the trains ran on time.',
      choices:[
        c('Build a public mountain railway','Borrow steel and put the hill towns to work. A long build will tie up the treasury.',
          {cash:-11,workers:8,growers:7,families:3,inflation:.5,finance:-10,house:-3},
          'Six towns get a line of their own','Each mayor has been given a ceremonial shovel. The tunnel crews ask when the real ones arrive.',-7,
          due(3,'The mountain line opens. An orchard can reach Lume in a single day.',{growth:1.1,cash:5,growers:5,traders:6})),
        c('License a private freight route','An export syndicate pays for the line if it can set fares. Passenger service is left out of the contract.',
          {cash:5,traders:10,workers:-6,growers:-4,families:-5,finance:11,growth:.5},
          'Freight wins the race for the hills','At the last stop a stationmaster folds away the passenger timetable. It has not been replaced.',1,
          due(2,'Exclusive freight tolls push the price of mountain fruit beyond most kitchens.',{inflation:.6,families:-4})),
        c('Repair the bridge and run buses','Keep the towns connected while postponing a new line. The gradient will be hard on engines.',
          {cash:-4,families:5,growers:3,workers:-3,interior:5,growth:-.2},
          'First bus clears the high pass','A conductor punches the old railway tickets. At the summit everyone gets out to help the engine over.',null,
          due(2,'Every bus needs a new clutch. The depot calls on its state guarantee.',{cash:-3}))
      ]
    };
    case 5:return {
      title:'The Orra Breaks',art:'city',
      body:'River water is on the second step of the courthouse. The chief engineer can save the city by opening a spillway into the farms. The first train of evacuees is already full.',
      choices:[
        c('Open the spillway and pay the farms','Flood the fields to keep Bellor dry. Payments arrive now, long before the water will recede.',
          {cash:-8,growers:-9,families:7,traders:6,inflation:.6,interior:-4},
          'A city saved, a valley submerged','Bellor wakes to dry streets. Downriver, fence posts stick out of a lake that has no name.',null,
          due(2,'Silt from the flooded Orra gives the valley its richest harvest in years.',{growers:8,inflation:-.9,growth:.4})),
        c('Evacuate the old city by ferry','Keep the sluice shut. Spare the food supply, give up the warehouses and requisition every boat.',
          {cash:-4,traders:-9,growers:8,workers:5,interior:7,growth:-.6},
          'Ferries berth on Palace Street','A barber rows his customers out in order of appointment. All night long, oil drums from the warehouses bump against the bridge.',null,
          due(1,'The merchants rebuild on higher ground. Apprentices find steady work.',{growth:.4,workers:4,cash:-2})),
        c('Call for Veyran pump crews','Allow foreign engineers into the capital. The opposition calls it an inspection of our defenses.',
          {cash:-3,tension:-13,foreign:12,house:-6,press:3,families:4,traders:3},
          'Two flags on the flood wall','The engineers cannot agree on a word for gasket. By midnight they have agreed on a way to make one.',-5,
          due(2,'Veyra sends its invoice for the pumps, including a steep night rate.',{cash:-5,foreign:-3}))
      ]
    };
    case 8:return {
      title:'The Last Coal Train',art:'industry',
      body:s.tension>54?'Veyra has denied our fuel ships passage. There are nine days of coal left in Bellor. The state power station can light the streets or run the mills.':'The last mountain coal seam has closed. The state power station has nine days of fuel. In the capital the clocks lose a minute at every brownout.',
      choices:[
        c('Convert the mills to river power','Finance a turbine at each surviving mill. Towns wait a season for steady current.',
          {cash:-10,growth:-.5,workers:7,growers:-5,traders:-4,finance:-8},
          'A river enlisted to turn the mills','The first turbine arrives in parts. The mill hands assemble it on the floor, tracing instructions with greasy fingers.',-6,
          due(2,'The turbines feed power back to the towns, ending blackouts and fuel imports.',{growth:1.4,inflation:-1,workers:5,families:6,cash:4})),
        c('Trade fishing rights for fuel','A year of Veyran coal for a strip of the fishing banks. Only the crews at Lume stand to lose their livelihood.',
          {cash:-3,tension:-10,workers:-8,growth:.8,foreign:6,traders:7,house:-5,inflation:-.4},
          'Coal for cod in strait accord','Coal dust falls over the fish market. For the first time in living memory the price of ice is lower than the price of bait.',null,
          due(2,'Displaced crews petition the capital for winter relief.',{cash:-4,workers:-3})),
        c('Ration power after dusk','Keep the mills running in daylight. Ask households to give up their evenings.',
          {cash:4,workers:4,families:-10,traders:-4,finance:8,growth:-.2,press:-4},
          'Bellor goes dark at six','The theatre moves its evening performance to noon. The ticket seller is the only one with a lamp.',null,
          due(1,'Shopkeepers petition for compensation for the lost evening trade.',{house:-4,traders:-4}))
      ]
    };
    case 9:return {
      title:'A Desk for Every Child',art:'city',
      body:'A school inspector has counted forty-seven children in a room built for twenty. In the hill towns, pupils born after the last census are still waiting for a place.',
      choices:[
        c('Build classrooms in every district','Pass a public works bill and hire a permanent teaching corps. The first pay packets fall due before the vote.',
          {cash:-10,families:10,workers:5,growers:4,finance:-9,inflation:.4},
          'Every district promised a school','There is no schoolhouse yet, but already a child has carved her initials in the foundation stone.',-9,
          due(2,'A new teaching corps collects its first pay packets and opens thirty schools.',{cash:-4,families:4,growth:.3})),
        c('Run two shifts in existing schools','Admit everyone this year on shorter days. Teachers will work late for a modest allowance.',
          {cash:-4,families:5,workers:-5,growers:5,interior:-5,house:2},
          'Two bells for a single school','The morning children pass the afternoon children in the lane. Some pass across the same dog-eared books.'),
        c('Let employers sponsor apprentices','Pay a small credit to firms that teach older pupils a trade. Village schools must keep waiting.',
          {cash:-2,growth:.7,traders:9,workers:2,growers:-9,families:-4,finance:6},
          'School lets out at the factory','A lathe takes the place of a blackboard. On the first day the pupils learn to measure the width of a hair.',2)
      ]
    };
    case 11:return {
      title:'The Final Broadcast',art:'assembly',
      body:'The polls open at dawn. Across the studio table, challenger Nera Voss folds her notes. The last three minutes on the national frequency are yours. The red light comes on.',
      choices:[
        c('Read the accounts in full','Publish every entry, including off-budget borrowing. A surplus speaks well of you. A deficit will be harder to explain.',
          {press:8,finance:6,traders:s.cash>=0?6:-7,families:s.cash>=0?2:-5,workers:-2},
          'The ledger goes on air','The announcer has to turn the last page for you. In cafés across the country, listeners do the sums on napkins.'),
        c('Promise a winter fuel dividend','Send one last payment to households before the polls open. Newspapers are already calling it an election gift.',
          {cash:-9,workers:6,families:8,growers:3,traders:-5,press:-10,finance:-8,inflation:.7},
          'A payment on the eve of the poll','The post offices open at midnight. Two queues form down the block, one for the money and one for the ballot.'),
        c('Give the microphone to the provinces','Take unscreened calls from the hill towns and the farmers. Past grievances will return on air.',
          {growers:s.growers>=45?9:-6,press:5,families:3,workers:2,traders:-5,interior:5},
          'For three minutes the hills speak','A long silence, a click, then the thin voice of a woman asking when a train will stop in her village. You use the rest of the time to listen.')
      ]
    };
    default:return (typeof require==='function' && typeof module!=='undefined' ? require('./crises.js') : crisis)(s);
  }
}
if (typeof module!=='undefined') module.exports=policy;
