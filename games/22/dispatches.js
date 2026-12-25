window.Dispatches=(()=>{
const dock=[
['harbor','A Giant Steams Into Port','The S.S. Cormorant enters the bay under her own steam. Ten thousand line the wharf.','Three tugs made fast at daybreak. They need not have troubled. At the stroke of six the great black bow parted the mist and a boy on the breakwater took off his cap.','The harbour master raised his glass. From the afterdeck a little plume of white escaped beneath the rail, where no chimney ought to be.','A boiler joint split offshore. A fitter held it shut for the final mile.','The certificate omits a pressure test.','A Split Joint Below Deck','The engine room gets a night inspection.'],
['harbor','Mail Boat Misses the Tide','The first outward bag lies sealed on a bench at Number Six.','A hundred letters for the islands will spend another night in town. Only the ship’s cook has gone aboard.','Two clerks waited with the sacks until the milk cart came round again.','The engine crew have refused a double watch.','A relief crew was sent home unpaid yesterday.','Mail Crew Refuse Second Watch','Three relief hands sign on for Sunday.'],
['bridge','A Chain Across the Channel','Crews at the swing bridge demand a second signalman.','The bridge stopped half open at noon with a baker and his pony on the turning half. Both took it calmly.','From the bridge house one may see the west approach or the river, never both.','The signalman is alone for eleven hours.','Twice this month a warning was logged too late.','Signal House Left to One Man','A bell is put up at the blind approach.'],
['storm','Pilot Lost in a White Squall','A launch returns with one empty seat and a coat still buttoned.','The eastern light was lost for thirteen minutes. The steersman says the sea fell as flat as slate when the rain passed.','Search parties have been given lamps from the fish market.','A boatman saw a hand signal from the shoal.','A lamp man saw the same signal at six.','Search Turns to the Shoal','A search party finds the pilot alive under a sail.'],
['market','Fish Auction Moves Inland','The catch comes up the hill in barrows as repairs close the pier.','At dawn the smell reached the court before the first case was called. The judge ordered his window shut.','Ice costs more at the upper market and the smaller boats have begun to throw back their catch.','Sellers pay an extra toll at the upper gate.','Only the largest dealer has a waiver.','One Dealer Escapes the Ice Toll','The toll is suspended for small boats.'],
['harbor','Shipyard Offers Shares to Crew','A pound a month buys a voice aboard the Cormorant, say directors.','The offer was made between shifts so that men coming off could explain it to those going on.','A little crowd stood around the one man with reading spectacles.','Shares carry dividends but no votes.','The subscription form allows deductions even in sick weeks.','Crew Shares Carry No Votes','The subscription book is reopened on new terms.'],
['court','The Admiralty Takes Evidence','An inquiry opens over the summer repairs to the mail fleet.','The shipwright brought a length of pipe to the witness box. It had been painted twice, first green and then the colour of rust.','A hammer blow opened a seam the length of a pencil.','The replacement invoice describes new copper.','A scrap merchant sold the marked pipe as salvage.','Salvaged Pipe Billed as New','The yard makes a deposit against repairs.'],
['harbor','Last Sailing Before Winter','There is room on the packet for forty passengers or a winter’s coal.','The gangway is up but the lines are still ashore. On the dock a pile of luggage stands beside a smaller pile of fuel.','A schoolteacher has written the island children’s names in chalk on the sacks.','The coal is bound for the island school.','A second boat can take passengers at dawn.','A Second Crossing Saves the Coal','The school stays open all winter.']
];
const life=[
['tram','A Streetcar Without Horses','An electric car makes its first run from Market Square to the sea.','A chestnut mare watched from the cab rank as the new car went by. There was a shower of sparks at the corner and cheers from the roof seats.','The last tram leaves before the night shift ends.','Workers at the rope walk have offered to guarantee twelve fares.','A Midnight Car for the Rope Walk','The conductor hangs up a new timetable.'],
['theater','The Girl Who Sings in the Dark','A blown fuse at the Lyric gives the chorus its first soloist.','When the lights went out the orchestra stopped. One clear voice from the back row went on, right through the turn of the tune.','The singer is paid as a dresser.','A poster credits the absent star.','A Dresser Takes the High Note','Her own name goes over the door.'],
['market','Bread by the Short Loaf','A smaller tin appears on every baker’s shelf. The price remains a penny.','Customers laid yesterday’s crust beside the new bread. The difference was the length of a thumb.','The new loaf is two ounces lighter.','The mill quietly raised carriage fees.','Carriage Fee Eats Two Ounces','The mill agrees to publish its tariff.'],
['press','The Library Opens After Dark','A line of lamp flames now burns behind the long windows of Atlas Street.','A girl in an apron was first in. She took down a book on marine engines and stayed until closing.','Girls need a guarantor to borrow books.','The old charter makes no such demand.','Who May Borrow a Book?','The librarian tears up the extra forms.'],
['theater','The Great Escape at the Lyric','A magician vanishes while his assistant takes an unexpected bow.','The cabinet opened on an empty stage. From under the boards came the sound of vigorous knocking.','The assistant built the entire cabinet.','Her patent is three years old.','The Woman Behind the Cabinet','The inventor gets a share of the receipts.'],
['bridge','The Penny Walk Turns Fifty','A jubilee procession is planned for the iron footbridge.','The first child to cross it is now a grandmother. She will cut the ribbon with the same scissors used at its opening.','The original toll was temporary.','The last bridge bond was retired in July.','A Toll Past Its Time','The gate swings free on Sundays.'],
['market','An Orchard on the Roof','A row of small pear trees bears fruit above the cloth exchange.','The gardener hauls water up four flights in a kettle. Each pear hangs inside a little net of silk.','A school club planted the orchard.','The landlord has claimed the harvest.','School Trees on a Merchant’s Roof','A basket arrives in each classroom.'],
['theater','A Last Waltz at the Assembly','The hall closes at midnight. The band will play until the keys are called for.','Tickets sold out before the band had been engaged. By noon four old orchestras had volunteered.','The building is due for demolition.','A subscription could buy a year for the dancers.','One More Year for the Band','A jar by the door covers next month’s rent.']
];
const wire=[
['storm','The Lighthouse Goes Silent','Two keepers row out to investigate a blank sector in the beam.','Three vessels sounded their whistles at once. The answering light came from a cottage window.','The lamp is bright behind a loose shutter.','The shutter hinge was installed upside down.','A Hinge Blinds the Fleet','Fishing crews leave with a clear light.'],
['market','A Blue Stamp Worth a Fortune','Collectors descend on a tobacconist with a sheet of misprinted stamps.','A dealer offered a month’s rent for the blue imperfection. Before breakfast the pavement was thick with magnifying glasses.','The ink washes away with water.','A railway clerk spilled blue copying fluid.','The Great Blue Ink Mistake','The queue dissolves without a sale.'],
['tram','The Ghost of Station Road','A driver reports a floating light above the empty cutting.','Three drivers have crossed themselves at the bend. The fourth climbed the fence with a lantern.','A watchman flies a paper kite by night.','The tail carries a tiny signal lamp.','A Kite Haunts the Railway','The watchman has a paying audience.'],
['press','Extra! A Paper Printed in Red','An evening rival startles the city with a crimson edition.','The first sheet fetched twice its price on the tram. By the last stop every gentleman had a pink thumb.','The printer bought a barrel of surplus theatre paint.','The regular ink supplier is owed six months.','A Printer’s Bill Behind the Red','An ink merchant offers the rival terms.'],
['ballot','A Parrot Calls the Result','A green bird in the arcade names the winner of every race.','Men in bowlers gather around a cage. The proprietor accepts a penny before the bird will speak.','A boy whistles from inside a cupboard.','The bird knows exactly two names.','A Boy Behind the Oracle','The boy gets a job with the racing sheet.'],
['bridge','A Bicycle Crosses on a Wire','Hundreds hold their breath above the river.','An umbrella opened in the middle of the crossing. The rider tipped it left and continued to the opposite bank.','A second wire supports the pedals.','The rider built both cables from scrap steel.','How the River Rider Did It','Apprentices crowd a lesson in balance.'],
['court','The Clock Strikes Thirteen','A new hour surprises a room of sleeping jurors.','The clerk counted twice on his fingers and sent a note upstairs. Nobody on the bench was willing to adjourn until the matter was settled.','A tooth is missing from the striking wheel.','The caretaker requested repairs last spring.','One Lost Tooth Costs an Hour','The clockmaker brings a ladder.'],
['harbor','A Message in a Bottle','A corked green flask makes landfall at the foot of the quay.','A small boy found a scrap of music inside. The first notes were played at the fish auction on a tin whistle.','The tune belongs to a missing music box.','A ship’s carpenter tossed it overboard in June.','The Tune That Crossed the Bay','The whistling boy is invited aboard.']
];
const quayNotes=[
['Talk to the fitter','Examine the trial certificate','The yard hangs bunting. The fitter is told to turn his scorched cuff inside out.','A night crew is put on without pay while the directors search for our source.'],
['Find the off-duty fireman','Read the pay window ledger','The island postmistress pays for a private launch out of her housekeeping.','A crowd at the gate shouts “Lazy!” at the very men who offered to sail.'],
['Sit one watch on the bridge','Trace the signalman’s log','Curious visitors pay a penny to see the pony that stood still in mid-air.','The company docks the signalman a shift for speaking to a newspaper.'],
['Find the returning boatman','Question the eastern keeper','A ready-made memorial subscription nearly pays for a second launch. The fitters give the rest.','A single cutter puts out. The crew of the rescue boat are still waiting for orders.'],
['Walk the route with a porter','Find the gatekeeper’s waiver','Fishwives now shout their prices under the court windows. The judge adjourns before lunch.','The porters get the blame for high prices. Two have their barrows seized.'],
['Read a share certificate','Check the payroll agreement','Nine men subscribe. A tenth asks his daughter to read the small print at supper.','By noon the subscription queue has become a picket line.'],
['Ask for the copper invoice','Match the merchant’s stamp','A paper model of the pipe becomes a joke in the taprooms. The hearing adjourns.','The directors blame a missing clerk. His mother comes to the office with his last pay slip.'],
['Read the school requisition','Call on the relief skipper','Passengers sail at dusk. The island school borrows peat from the church.','A steamer is held back. Passengers spend the night on benches, wrapped in the Post.']
];
const townsfolk=[
['A conductor went along the car turning every passenger’s ticket upside down. The little brass punch was new to him, too.','Ride the last car','Ask at the rope walk','The company adds two cars at noon. Night workers still walk home in pairs.','The tram manager demands to see a list of the stranded workers.'],
['The audience bought all the programmes in the house in a vain attempt to put a name to the voice.','Open the wage envelope','Compare the playbills','The star accepts three bouquets for a song she never sang.','The dresser is offered a raise if she will remain behind the curtain.'],
['An old man offered this economy. A narrower slice would let him spread the butter farther.','Weigh a loaf','Inspect a mill invoice','An alderman orders two loaves and presses them together for the photographers.','The journeymen bakers take the abuse intended for the mill.'],
['The librarian issued a little square of green paper for each lamp. Readers pass it on when they leave.','Request a lending card','Read the founding charter','Every desk is taken. Three readers leave their books behind because they have no guarantor.','The librarian is summoned to a committee. The door remains shut for two nights.'],
['A carpenter in the pit identified the knock as a request for a narrow chisel. Assistance was sent.','Visit the scene shop','Search the patent register','The magician adds a second disappearance. His assistant is still paid by the hour.','The theatre sues for the cabinet. A stagehand hides it behind the painted Alps.'],
['The oldest tollman recalls taking eggs in lieu of pennies and no little trouble in getting them home.','Talk to a retired tollman','Read the bond register','A brass band plays the length of the bridge. Every member is charged a penny.','The keeper sleeps by the barriers after a crowd threatens to lift them.'],
['At the first hint of frost the exchange lends its velvet table covers to the enterprise.','Follow the watering rota','Ask for the fruit receipts','The exchange offers a single pear as a prize for good penmanship.','Two dozen children march on the exchange with their watering cans.'],
['The manager says the keys will go at twelve even if he must hand them to the new owners through a turning couple.','Meet the wrecking foreman','Price the unused lease','The musicians play a second last waltz, then a third. The doors are barred at dawn.','The dancers put up a barricade of music stands. The manager calls a solicitor.']
];
const telegrams=[
['The lamplighter has sent for a boy who can crawl through a space about the size of a bread basket.','Board the tender','Consult the fitting plan','Ships wait outside the roads. The cottage sells every candle in its cupboard.','The keeper faces dismissal for a fault he says he never made.'],
['A retired stationer insists the colour is closer to cornflower than to the blue of the ordinary issue.','Dampen a corner','Find the first buyer','A crowd buys the whole sheet. The first spots of rain fall before noon.','The tobacconist returns half the money. The rest has gone to the rent collector.'],
['The landlord of the nearest inn is now charging for the use of his upper windows.','Watch from the cutting','Examine the kite tail','A special excursion to the haunted cutting leaves at six.','The watchman is told to find a different way of amusing himself.'],
['A barber has kept one for his wall. He has no objection to an occasional splash of red.','Visit the paint store','Read the creditor’s letter','Three stationers order crimson paper. The rival borrows black ink for tomorrow.','The theatre demands a share in the profits for what it calls an excellent advertisement.'],
['The proprietor will return half the penny when the bird cannot be roused. There have been complaints of short measure.','Look behind the curtain','Offer a third name','The bird tips the same favourite all afternoon. The proprietor buys a second cage.','The audience demands the boy make a prediction in his own voice.'],
['The barge men put down their hooks for the crossing. One of them has since bought a bicycle.','Look beneath the pedals','Inspect the steel offcuts','A second crossing is announced. Seats on the riverbank sell by the yard.','A jeering crowd asks for the return of its pennies. The rider disables the rig.'],
['One juror says he will accept an hour’s additional pay as a reasonable settlement.','Climb the clock tower','Read the repair request','The court declares it was noon all along. Spectators stay for another performance.','The caretaker pays a fine until he can locate his copy of the requisition.'],
['Two old sailors at the auction gave quite different words to the tune. Neither version is fit for our family edition.','Play it for a repairer','Ask the carpenter','A music hall prints new words and sells the song outside the harbour gates.','The boy receives three competing claims for the scrap of paper.']
];
function make(row,notes,marine=false,prior=''){
 const [art,title,deck,opening,...tail]=row;
 const [first,second,alt,after]=tail.slice(-4);
 const [source,confirm,plain,risk]=notes.slice(-4);
 const body=[opening,marine?tail[0]:notes[0]];
 if(prior)body.push(prior);
 const option=(id,label,title,deck,requires,sales,trust,care,after,extra)=>({id,label,title,deck,requires,sales,trust,care,reform:0,after,body:extra?[...body,extra]:body});
 return {art,title,deck,body,tip:'Start here — '+source.toLowerCase()+'. For a second account, '+confirm.toLowerCase()+'.',checks:[{label:source,detail:first},{label:confirm,detail:second}],options:[
 option('report','File the scene',title,deck,[],marine?3:2,marine?0:1,0,plain),
 option('witness','Run the single-source scoop',alt,first,[0],5,-2,-1,risk,'Our correspondent has a single account of what occurred. '+first),
 option('proof','Print the full investigation',alt,first+' '+second,[0,1],1,4,3,after,first+' '+second)]};
}
function harbor(w,h){
 const coverage=h.filter(i=>i.choice!=='held');
 const record=coverage.filter(i=>i.choice==='proof').length;
 const fallout=h.at(-1)?.choice;
 const past=fallout==='proof'?'The watch house has pinned up our last report. '+dock[w-2].at(-1):
   fallout==='witness'?'The last edition still passes from hand to hand on the quay. '+quayNotes[w-2][3]:
   w>2&&!coverage.length?'This is the third time a deputation from the quay has climbed the stairs to our office. So far they have never seen their words in type.':'';
 const story=make(dock[w-1],quayNotes[w-1],true,past);
 if(record>=2){
   story.options[2].requires=[1];
   story.tip='Two published investigations have earned the crew’s confidence. They supplied a sworn statement. Only the second check is needed for the full story.';
   story.checks[1].detail+=' The crew’s statement corroborates it. '+story.checks[0].detail;
 }
 return story;
}
return {
 harbor,
 life:(w,h)=>make(life[w-1],townsfolk[w-1],false,h.filter(i=>i.choice==='proof').length>=2?'Our reporter’s invitation came from the Saturday reading club. A penny buys admission, and the Post is read aloud.':''),
 wire:(w,seed)=>{const index=(w-1+seed)%8;return make(wire[index],telegrams[index]);},
 ending:h=>{
   if(h.filter(i=>i.choice==='proof').length>=3)return 'A crew committee now signs the safety book alongside the captain. Our reporter keeps the first page in a frame.';
   if(h.every(i=>i.choice==='held'))return 'A rival paper opens a dockside office. By spring every stoker takes it and the Post is used to wrap the catch.';
   if(h.filter(i=>i.choice==='witness').length>=3)return 'The quay made us famous. The next man with a grievance, fearful for his job, sends his letter unsigned and by a long route.';
   return 'The directors still write the sailing book in private. On still mornings the stokers pass news through a porthole.';
 }
};
})();
