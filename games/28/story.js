(function () {
  'use strict';

  const people = {
    mara: {
      name: 'Mara Venn',
      role: 'Boatwright',
      bio: 'Fits a plank by ear. Keeps a little red shoe on the shelf with her planes, the toe stuffed with curled shavings.'
    },
    nell: {
      name: 'Nell Rusk',
      role: 'Cook',
      bio: 'Has fed half the crews on this coast. When her daughter Kit goes up to the lantern, Nell counts the steps aloud until she hears the latch.'
    },
    ivo: {
      name: 'Ivo Reed',
      role: 'Bellman',
      bio: 'Kept the light before you. Can still get a tune out of a wet rope. Has gone through three pairs of spectacles reading the same sea book.'
    },
    kit: {
      name: 'Kit Rusk',
      role: 'Signal hand',
      bio: 'Nell’s daughter. Draws charts on the backs of flour bills and has lately begun to put soundings in the gravy.'
    },
    sol: {
      name: 'Sol Marr',
      role: 'Deck boy',
      bio: 'Came off the mail cutter Siskin with a length of blue cord round his wrist. Knows eleven knots and the names of all the gulls he has fed.'
    },
    edda: {
      name: 'Edda Moss',
      role: 'Post runner',
      bio: 'Carries the winter mail between the islands. Can sew a boot with cold hands. Hums a different tune for each village on her round.'
    }
  };

  const initial = ['mara', 'nell', 'ivo', 'kit'];
  const has = (s, id) => s.people.includes(id);
  const scene = (from, title, body, choices) => ({ from, title, body, choices });
  const choice = (label, hint, effect, result) => ({ label, hint, effect, result });

  // A signal sent on the third morning commits us to the next three nights.
  function keptLight(s) {
    return s.flags.crossing === 'light' && s.lit - s.flags.firstWatch >= 3;
  }

  function promises(s) {
    const f = s.flags;
    const open = [];
    if (f.crossing === 'light' && !f.crossingDone && s.day <= 5) {
      open.push(s.lit - f.firstWatch < s.day - 3
        ? 'A promised light went out. Watch for the post runner on day 6.'
        : 'Keep the beacon lit on nights 3, 4 and 5 for the crossing.');
    }
    if (f.rubbingOwed && !f.packet) {
      open.push(f.rubbing === 'name' || f.rubbing === 'both'
        ? 'On day 10, enclose the rubbing you made for Bess.'
        : 'Make and enclose a rubbing of Elsie Finn’s name for Bess by day 10.');
    }
    if (f.kitBerth && !f.boat && has(s, 'kit')) open.push('Give Kit the skiff on day 13, when the survey ship calls.');
    if (f.witness && !f.returnFiled) open.push('Sign the account of the Plover with Ivo on day 14.');
    return open;
  }

  function firstDay(s) {
    if (!has(s, 'kit')) {
      return scene('Harbour book', 'The last berth',
        'Fourteen days to first thaw, if the old reckoning holds. On the thirteenth the survey ship Petrel will stand off the red buoy for one tide.\n\nThere is just one sound skiff in the shed. With a single grown person aboard, the sea comes within a hand of her rim.',
        [
          choice('Take stock of the shed', 'Put an hour into the stores.', { hours: -1, wood: 1, oil: 1 }, 'A dry crate, and a flask still sealed with pitch.'),
          choice('Leave the skiff ready', 'Keep the tide free for whoever needs it.', {}, 'You turn her over and set her bow to the doors.')
        ]);
    }

    return scene('Kit Rusk', 'A letter read thin',
      'Kit has had the letter a month. You can see her thumb through the paper. The survey ship Petrel will take her on to draw the coast, if she can get out to the red buoy on day thirteen. One tide before first thaw.\n\nOur little skiff will carry one.\n\n“Will you say it’s mine, Keeper? I want to be able to go to sleep and still have it be true in the morning.”',
      [
        choice('Promise Kit the skiff', 'Give your word about day 13.', { hope: 1, flags: { kitBerth: true } },
          'She writes YES in a square of her tide book. Then she closes it, opens it and looks again.'),
        choice('Help her draw a chart', 'Prepare for the berth. Leave the boat undecided.', { hours: -1, hope: 1, flags: { kitChart: true } },
          'You sound the well and the salt pool with a button on a string. At the foot of the sheet she writes, “Survey of home, made by two hands.”'),
        choice('Keep the boat unpromised', 'Save the decision for the tide.', {},
          '“Fair,” she says. She stays a little longer, folding the letter small enough for the pocket inside her cuff.')
      ]);
  }

  function secondDay(s) {
    const saw = s.lit > 0
      ? 'He says he fixed on our light last night and has been paddling towards it ever since.'
      : 'The boy says he followed the sound of the bell. Once, in the dark, he followed his own echo back.';
    return scene('The west glass', 'Eleven knots',
      'The mail cutter Siskin has opened her belly on the Long Teeth. Most of her company have reached the stone refuge on the far side of the ice. One boy is adrift on the hatch cover.\n\nThrough the glass you see him tie a knot in a blue cord, pick it loose, tie another. The flood will take him back past the refuge door. There are hands out there with a line.',
      [
        choice('Take the long rope out', 'Bring the boy home with his little sea chest.', { hours: -2, food: 1, hope: 1, join: 'sol', flags: { solRescue: 'rope' } },
          'Halfway in, he makes you stop for a tin of biscuits caught in the lashings. His name is Sol Marr. ' + saw),
        choice('Throw him the cork belt', 'Burn a flare to show him where to swim.', { oil: -1, join: 'sol', flags: { solRescue: 'belt' } },
          'Sol Marr, he says into the towel. You have to bend close to hear the second word. ' + saw),
        choice('Signal the refuge crew', 'Let the flood carry him back to the cutter’s people.', { flags: { solRescue: 'refuge' } },
          'Their line lands across his knees. Two men lift him through the doorway. For a while you can still see the hatch cover going on without him.')
      ]);
  }

  function thirdDay(s) {
    return scene('Flags from the refuge', 'Three low moons',
      'A woman in a yellow coat spells out POST RUNNER. CAN CROSS. Then, after a pause, TIRED OF SAILORS. The others have flour and a stove enough to wait for thaw.\n\nThree shelves of ice lie between us. One can be crossed at each low moon, with a fisherman’s hut at the end of it. From down there all the huts look alike. She needs a bearing that will hold for three nights.',
      [
        choice('Signal three nights of light', 'Promise the beacon on nights 3, 4 and 5.', { flags: { crossing: 'light', firstWatch: s.lit } },
          'She takes off the coat to answer with it. For a moment there is a small yellow sun on the ice.'),
        choice('Lay out the black pennants', 'Spend daylight marking a route she can follow at dusk.', { hours: -2, flags: { crossing: 'trail' } },
          'You walk the high bank, driving a black flag over each good descent. She dips her own flag as you pass above her.'),
        choice('Ask her to wait for thaw', 'The runner will stay with the crew.', { flags: { crossing: 'wait' } },
          'She gives the signal for UNDERSTOOD. Then, very slowly and quite unnecessarily, she spells out the word COLD.')
      ]);
  }

  function fourthDay(s) {
    const nell = has(s, 'nell');
    const who = nell ? 'Nell Rusk' : 'The kitchen';
    const start = nell
      ? 'Nell has made a pudding in the shape of the island. A currant for the tower, a clove for the wreck of the Plover. She sets the knife across the middle of the village.'
      : 'In the cold safe sits a pudding in the shape of the island. A currant for the tower, a clove for the wreck of the Plover. A knife lies across the middle of the village.';
    const hunger = s.hungry > 0 ? ' This year, after a night on empty stomachs, the blue plate looks very large.' : '';
    const canCache = s.flags.crossing === 'light' || s.flags.crossing === 'trail';
    const choices = [
      choice('Eat Greywake warm', 'Spend an extra ration on a feast.', { food: -1, hope: 2, flags: { pudding: 'feast' } },
        has(s, 'sol') ? 'Sol asks for the Long Teeth. He bites them clean off and looks very pleased with himself.' : 'The tower goes down in one bite. There is a little lake of butter where the chapel stood.'),
      choice('Cut it into travelling slices', 'Put a ration by for later.', { food: 1, flags: { pudding: 'slices' } },
        'You lay the headlands side by side in waxed cloth. The kitchen smells of cloves all afternoon.')
    ];
    if (canCache) {
      choices.splice(1, 0, choice('Carry some to the last hut', 'Help the post runner through the final crossing.', { hours: -1, food: -1, flags: { pudding: 'hut' } },
        'You leave the whole south end under a bowl outside the door, with a spoon, a dry stocking and a note telling her how to turn the stiff little latch.'));
    }
    return scene(who, 'A mouthful of home',
      start + '\n\nEvery year on this date, twenty-seven years now, somebody makes this pudding. Every year the first portion goes on a blue plate under the names of the lost.' + hunger, choices);
  }

  function fifthDay() {
    return scene('Bess Finn, Ropewalk Lane', 'One penny enclosed',
      'A cork mail drum comes ashore. Only the letter on top will peel away. It is addressed to you.\n\n“Keeper, would you take a charcoal rubbing of my sister’s name on the Plover board? Elsie Finn. Eight years old. Both front teeth missing. Our father has gone blind. He says if you press hard enough he’ll be able to read it with his fingers.”\n\nThe penny has left a green moon on the page.',
      [
        choice('Promise Bess the rubbing', 'Give your word to have it ready on day 10.', { hope: 1, flags: { rubbingOwed: true } },
          'You write “I will” in the space beside the moon and pin the letter above the place where you eat.'),
        choice('Dry the whole drum of mail', 'Give the rest of the post a chance, too.', { wood: -1, hope: 1, flags: { postSaved: true } },
          'A clothesline of small concerns. A borrowed saddle. A cough. Somebody desperate for a cutting of white geranium. Bess’s request dries at the end.'),
        choice('Put the drum in the cold', 'Keep the letters frozen. Leave the request open.', {},
          'You slip Bess’s letter between the leaves of the wreck book. The page falls open at the Plover without any help.')
      ]);
  }

  function sixthDay(s) {
    const f = s.flags;
    const warm = f.pudding === 'hut';
    const kept = keptLight(s);
    const failed = f.crossing === 'light' && !kept;
    const ready = kept || f.crossing === 'trail';
    const mail = f.postSaved
      ? 'You show her the lines of drying post. She stands among the letters, touching each one as if counting a flock.'
      : 'She asks after the mail before she will let you take her boots off.';
    if (!ready && !failed) {
      return scene('The Long Teeth', 'The yellow coat',
        'On the sixth morning the ice folds up like linen between the last two huts. The post runner is still safe at the refuge. She has hung her yellow coat on the chimney to dry.\n\nThe broken shelf brings us a little of the Siskin. A broken oar, a strongbox and a quantity of oranges, bright as new money.',
        [
          choice('Fish out the strongbox', 'Salvage the cutter’s lamp stores.', { hours: -1, oil: 2, flags: { crossingDone: 'wait' } },
            'The lock has torn away. Inside, two flasks knock together in a nest of somebody’s best linen.'),
          choice('Gather the oranges', 'Take what comes within reach.', { food: 1, hope: 1, flags: { crossingDone: 'wait' } },
            'The fruit is frozen solid. A quarter melts in your cheek for the better part of an hour.'),
          choice('Save the oar', 'Put its dry length to use at the stove.', { wood: 2, flags: { crossingDone: 'wait' } },
            'The paint comes off in great white curls. Underneath, in a child’s hand, is a very good drawing of a pig.')
        ]);
    }

    const arrival = failed
      ? 'The light failed her on the crossing. She lost a tide doubling back. By morning the ice is lifting and the yellow coat is stranded on the ledge below the last hut. The woman inside it is still waving.'
      : (kept ? 'Three nights, three lights. Just before dawn the post runner steps out of the last hut, walking straight up the long yellow road we made on the water.' : 'At dusk the black pennants led the post runner to the last hut. This morning she is at the foot of our cliff, carrying all three flags neatly folded.');
    const extra = warm
      ? ' She found the pudding. There is strength enough in her now to haul on a line.'
      : ' There is no strength left in her hands.';
    const cost = (failed ? 2 : 1) - (warm ? 1 : 0);
    const rescue = { join: 'edda', flags: { crossingDone: failed ? 'missed' : 'safe' } };
    if (!failed) rescue.hope = kept ? 2 : 1;
    if (cost) rescue.hours = -cost;
    return scene('Below the landing', 'The yellow coat',
      arrival + extra + '\n\n“Edda Moss,” she calls up. “Post for Greywake.” She has one letter left, tucked inside her cap.',
      [
        choice('Go down and bring Edda in', warm ? 'The food you left makes the climb easier.' : 'Take her weight on the steep path.', rescue,
          'The letter in her cap is her own, to a man on the far side of the world. “I like to have something to deliver.” ' + mail),
        choice('Lower the coal basket', 'Burn spare timber to free the frozen winch.', { wood: failed ? -2 : -1, hope: kept ? 1 : 0, join: 'edda', flags: { crossingDone: failed ? 'missed' : 'safe' } },
          'Halfway up she puts out both arms and circles like a tern. ' + mail),
        choice('Show her the upper shelter', 'Leave its stores for her to wait out the ice.', { flags: { crossingDone: failed ? 'stranded' : 'shelter' } },
          'The path along the ledge is level. At evening she hangs the yellow coat in the window where you can see it from the light.')
      ]);
  }

  function seventhDay(s) {
    const why = s.flags.rubbingOwed
      ? 'You take the Plover board down to keep your word to Bess.'
      : 'You lift the Plover board to see how deep the letters go.';
    return scene('The boathouse', 'On the other side',
      why + '\n\nOn the face, eight names under ALL HANDS LOST. On the back, three names and a row of little pencil strokes. You put the board on end against the doorpost.\n\nElsie Finn, eight. Elsie in her stockings, nine. Elsie cheating, ten. Then a long jump and the words Eleven today.\n\nThree of the drowned children kept growing for years.',
      [
        choice('Rub the name alone', 'Give her father the deep, clear letters he asked for.', { hours: -1, flags: { rubbing: 'name' } },
          'You work the paper into each groove with the back of a spoon. Even with your eyes shut you can tell the two Ns apart.'),
        choice('Take both sides of her story', 'Copy Elsie’s name and all her height marks.', { hours: -2, flags: { rubbing: 'both' } },
          'At the very top, in a different hand, is one last stroke. “In my good shoes.” You fit it in at the edge.'),
        choice('Put the board back for now', 'Keep the discovery to yourself. The rubbing can wait.', { flags: { rubbing: 'none' } },
          'You set the nail in its old hole. It goes home under the pressure of one finger.')
      ]);
  }

  function eighthDay(s) {
    const here = has(s, 'ivo');
    const voice = here
      ? 'Ivo turns the wreck book round. Under the false return he has kept a true one, signed the very same day.'
      : 'In the wreck book, a private letter from Ivo. Inside it, a second return for the Plover, signed the same day as the first.';
    const confession = '“Five we buried. The other three had been sold to the salt works till they turned twenty-one. The agent came with three little iron collars in a sack. I told him eight were lost.”';
    const names = '“Jo Bell took the name Nell Rusk. Elsie chose Mara, after a boat. The third is a grandfather in the south. I’ll let him tell you his own name.”';
    return scene(here ? 'Ivo Reed' : 'A folded account', 'Five graves',
      voice + '\n\n' + confession + '\n\n' + names + '\n\n“I counted three children saved. I never thought to count the fathers.”\n\nHe asks you to send the second return ashore at thaw. Just the count, with the children’s names left out.',
      [
        choice('Promise to sign with Ivo', 'Give your word to file his account on day 14.', { hope: 1, flags: { witness: true } },
          'You rule a line beside his signature. The pen catches on the old salt in the paper.'),
        choice('Find the sale papers', 'Look for proof of what the agent came to collect.', { hours: -1, flags: { proof: true } },
          'Three contracts in a wrapper of oiled silk. Against “Cost of passage” each child has been charged for the chain.'),
        choice('Keep the account folded', 'Leave the decision until the final return.', {},
          'The book closes over it. For the first time you notice how often this one page has been folded and opened.')
      ]);
  }

  function ninthDay(s) {
    if (has(s, 'sol')) {
      const paper = s.flags.solRescue === 'rope'
        ? 'At the bottom of Sol’s sea chest, under the biscuit crumbs, is a bill for his passage.'
        : 'Sol unpicks the lining of his cap and pulls out a wet square of print.';
      const by = has(s, 'nell')
        ? 'Nell passes a thumb under the cord round his wrist. “It used to be red,” she says. “In my time.”'
        : 'On the cover of the old salt works book a blue cord has been stitched in place of a clasp.';
      return scene('Sol Marr', 'The name to use',
        paper + ' The Siskin was taking him to the salt works. His passage, his boots and the bread he ate aboard have all been added to his debt.\n\n' + by + '\n\n“I’d like my brother to know I got here. He works the ferry at Dunlin. I’d like the works to have considerable trouble finding out.”',
        [
          choice('Send word by the ferry cook', 'Arrange a private message and leave Sol off the public roll.', { hours: -1, hope: 1, flags: { solEntry: 'brother' } },
            'You prick the message through the margin of a tide sheet. Sol adds the drawing of a gull his brother will know.'),
          choice('Enter him as island crew', 'Put him under the keeper’s protection in the public book.', { flags: { solEntry: 'crew' } },
            'He writes his own name where the crew sign for wages. You advance him the green penny from Bess’s letter. He bites it.'),
          choice('Leave his line empty', 'Keep him out of the book. His brother will have to wait.', { flags: { solEntry: 'hidden' } },
            'He watches the ink dry on either side of the space. Later you find a neat blue knot tied round the pen.')
        ]);
    }

    const here = has(s, 'edda');
    return scene(here ? 'Edda Moss' : 'The mail drum', 'The return address',
      (here ? 'Edda knows the blue string round the crew list. “Salt works post. They pay double if you bring it back signed.”' : 'There is a crew list under the false bottom of the mail drum. Blue string for the salt works. Double postage for a signed return.') +
      '\n\nBeside the name Sol Marr, a drawing of the boy you watched go through the refuge door. The paper asks whether he was among the saved. There is a second address in pencil. “My brother, at Dunlin ferry.”',
      [
        choice('Write to the ferry instead', 'Send the brother what you know.', { hours: -1, hope: 1, flags: { solEntry: 'ferry' } },
          'You describe the good catch the men made with their rope. You leave out your guess at the height of the sea.'),
        choice('Return the list unanswered', 'Give the salt works no help in tracing the boy.', { flags: { solEntry: 'blank' } },
          'The paper goes back into its sleeve. The string makes a good tie for the book.'),
        choice('Warn the refuge by flag', 'Give the boy time to make his own plans.', { hours: -1, flags: { solEntry: 'warned' } },
          'The answer comes in a child’s uneven hand. Understood. Then a long pause. Then THANK YOU, with the flags the wrong way round.')
      ]);
  }

  function tenthDay(s) {
    const f = s.flags;
    const here = has(s, 'mara');
    const prepared = f.rubbing === 'name' || f.rubbing === 'both';
    const growth = f.rubbing === 'both';
    const owes = f.rubbingOwed;
    const opening = here
      ? 'Mara sets the little red shoe on your desk. “Bess kept the other one. From the time I turned twenty-one I wrote to the old house every spring. Every letter came back.” She strokes the address. “Ropewalk Lane. I used to go past it every day.”'
      : 'In a little red shoe on the shelf there is a letter addressed to Bess. A slip for you says, “She kept the other shoe when they took me.”';
    const note = '“Dear Bess. I can roll my tongue now. You said I’d never do it.”\n\nShe has signed it Elsie, then Mara, then drawn a clumsy heart round both. You may send the shoe or her own marks from the board with it.';
    const line = owes ? '\n\nYour written promise is still pinned over the table.' : '';
    const putIn = prepared ? {} : { hours: -1 };
    const choices = [
      choice(growth ? 'Enclose both rubbings' : prepared ? 'Enclose the raised letters' : 'Make the rubbing now',
        growth ? 'Give Bess the missing years as well as the name.' : 'Send the name with Mara’s private letter.',
        { ...putIn, hope: 1, flags: { packet: growth ? 'growth' : 'name' } },
        growth ? 'To keep the long strip flat, you roll it round the handle of a spoon. A child’s entire growing fits between the bowl and your thumb.' : 'You slide stiff card behind the paper so the two Ns will stand up to the journey.'),
      choice('Wrap the shoe with the letter', 'Send something her father once held. Omit the rubbing.', { hope: owes ? -1 : 1, flags: { packet: 'shoe' } },
        'A little sand spills out when you turn the shoe over. You tip it into the parcel too.' + (owes ? ' You cross out the words “I will.”' : '')),
      choice('Send just her own words', owes ? 'Let the promise go. Send Mara’s letter alone.' : 'Seal the family letter alone.', { flags: { packet: 'letter' } },
        'The envelope weighs so little you have to put a cup on it to keep it on the desk.' + (owes ? ' The promise to Bess goes unkept.' : ''))
    ];
    return scene(here ? 'Mara Venn' : 'The little red shoe', 'Dear Bess', opening + '\n\n' + note + line, choices);
  }

  function eleventhDay(s) {
    const mara = has(s, 'mara');
    const kit = has(s, 'kit');
    const opening = mara && kit
      ? 'Mara and Kit have spent the morning trying to sink the skiff. Two sacks of sand for two passengers. The sea comes in through the rowlocks. They bail her out and try it with the sacks sitting closer together.'
      : 'Two sacks of sand in the skiff bring the sea in through the rowlocks. You bail her out, sit the sacks closer together and try again. The result is the same.';
    const request = mara
      ? '“Petrel puts in at Ropewalk Lane,” Mara says. “My father is very old. I’d like him to have one good look at me with his hands.”'
      : 'Petrel puts in at Ropewalk Lane. Whoever rows out could carry the family packet the whole way there.';
    const promise = kit && s.flags.kitBerth ? '\n\nKit slides a thumb over the square marked YES in her tide book.' : '';
    return scene('High water', 'Two sacks of sand', opening + '\n\n' + request + promise,
      [
        choice('Fit a high washboard', 'Shelter the rower. Make room for a second parcel.', { hours: -1, wood: -1, hope: 1, flags: { skiff: 'board' } },
          'With one sack aboard, the little boat rides the chop like a duck. You paint a new waterline a hand higher up.'),
        choice('Oil the old sea coat', 'Give the rower some warmth for the passage.', { oil: -1, hope: 1, flags: { skiff: 'coat' } },
          'You work the oil into the seams with both thumbs. The coat can stand by itself when you have done.'),
        choice('Leave her as she is', 'One person can cross. Expect a wet journey.', { flags: { skiff: 'bare' } },
          'You take the second sack up the beach. The sea is good at arithmetic.')
      ]);
  }

  function twelfthDay(s) {
    const f = s.flags;
    const kit = has(s, 'kit');
    const mara = has(s, 'mara');
    let body;
    if (kit && mara) {
      body = 'Two parcels outside your door. Kit has made up a little book of soundings for the survey master, in case she stays. Mara has carved a pear from scrap wood for her father, in case she does.\n\nThere is a wormhole in the pear. Somebody has taken a great deal of trouble to carve the worm.';
    } else {
      body = 'Tomorrow the red buoy will have a ship beside it. On the desk lie a little book of local soundings and a wooden pear addressed to Bess’s father. Somebody has taken a great deal of trouble to carve the worm.';
    }
    const board = f.skiff === 'board';
    const tailor = has(s, 'edda');
    const spare = board || tailor;
    const mail = board ? 'The new washboard gives you a second dry pocket.' : 'Edda has sewn a second dry pocket under the seat.';
    body += spare ? '\n\n' + mail + ' You can take both parcels if you leave the island post for thaw.' :
      '\n\nThere is one dry pocket under the seat. Anything left here must wait for thaw.';
    const choices = [
      choice(spare ? 'Pack the book and the post' : 'Pack the book of soundings',
        'Let the survey master see the work even if its maker stays.', { flags: { cargo: 'chart', carryPost: spare } },
        f.kitChart ? 'The first page is your survey of home, down to the last half inch of water in the well.' : 'The shallow places are coloured with a wash of onion skin. The ink is barely dry.'),
      choice(spare ? 'Pack the pear and the post' : 'Pack the wooden pear',
        'Send the family packet and a gift on the first boat.', { flags: { cargo: 'pear', carryPost: spare } },
        'The pear lies in a nest of shavings with the little packet for Ropewalk Lane. The worm seems to be smiling.'),
      choice(spare ? 'Stow both parcels' : 'Sew a second dry pocket',
        spare ? 'The island post will wait for thaw.' : 'Find space for both parcels.',
        spare ? { flags: { cargo: 'both' } } : { hours: -1, flags: { cargo: 'both' } },
        board ? 'The pear fits so exactly you wonder if the worm has been at work in the night.' :
          tailor ? 'Edda shows you the stitch she uses on her boots. It holds a spoonful of water without losing a drop.' :
            'You test the seam with a spoonful of water. A bright bead hangs there, then rolls back inside.')
    ];
    return scene('Under the keeper’s door', 'The wooden pear', body, choices);
  }

  function thirteenthDay(s) {
    const f = s.flags;
    const kit = has(s, 'kit');
    const mara = has(s, 'mara');
    const pledged = f.kitBerth && kit;
    const sea = f.skiff === 'board' ? 'The washboard turns the first wave back in a fan of white.' :
      f.skiff === 'coat' ? 'The old sea coat shines like a seal’s back.' : 'The first cupful of sea comes aboard before the boat is clear of the steps.';
    const opening = 'Petrel at the buoy, a ladder down her side. The ebb runs out for another twenty minutes. After that the skiff would be swept past her and out to sea. One place, one passage.';
    let hands;
    if (kit && mara) {
      hands = 'Kit holds the boat steady for Mara. Mara holds it steady for Kit. Neither looks at you.';
    } else if (kit) {
      hands = 'Kit is on the bottom step with her letter rolled inside her cuff.';
    } else if (mara) {
      hands = 'Mara has dressed in her good shoes. She stands on the bottom step, holding the painter.';
    } else {
      hands = 'The little boat knocks against the bottom step. A space under the seat is packed with mail.';
    }
    const choices = [];
    if (kit) {
      choices.push(choice('Give Kit the skiff', pledged ? 'Keep your word. Let her take the survey berth.' : 'Let her take the survey berth.',
        { leave: 'kit', hope: 1, flags: { boat: 'kit' } },
        (has(s, 'nell') ? 'Nell counts each stroke of the oars. At forty she loses her place and begins again. ' : '') +
        sea + ' From the ladder, Kit signals ON BOARD, then corrects her spelling.'));
    }
    if (mara) {
      choices.push(choice('Give Mara the skiff', pledged ? 'Break your word to Kit so Mara can go home.' : 'Let her go to Bess and her father.',
        { leave: 'mara', hope: pledged ? -2 : 1, flags: { boat: 'mara' } },
        sea + ' Mara climbs the ladder in her good shoes.' + (pledged ? ' Kit tears the little square out of her tide book and puts it into your hand.' : kit ? ' Kit stays on the step until the ladder goes up.' : '')));
    }
    if (has(s, 'edda')) {
      hands += ' Edda has her postbag slung, ready either way.';
      choices.push(choice('Give Edda the skiff', pledged ? 'Break your word to Kit to send the post runner.' : 'Send the post runner and her letters ahead of thaw.',
        { leave: 'edda', hope: pledged ? -1 : 1, flags: { boat: 'edda' } },
        sea + ' Edda hauls the mail up the ladder first. She goes up after it, quick as a cat.'));
    }
    if (has(s, 'sol')) {
      hands += ' Sol asks whether the ferry at Dunlin will still be running.';
      choices.push(choice('Give Sol the skiff', pledged ? 'Break your word to Kit to send Sol home.' : 'Give the boy passage to Dunlin ferry.',
        { leave: 'sol', hope: pledged ? -1 : 1, flags: { boat: 'sol' } },
        sea + ' Sol makes the painter fast to the ladder with a knot he can untie from the top. The deckhands cheer.'));
    }
    if (!choices.length) {
      choices.push(choice('Float out the post', 'Signal Petrel to catch the cork drum on the ebb.',
        { oil: -1, flags: { boat: 'none', postLine: true } },
        'The flame catches in the lantern. A little answering wink from the ship, and a boat hook reaches out to snare the drum.'));
    }
    choices.push(choice('Let the tide go by', pledged ? 'Keep everyone here and break your word to Kit.' : 'Keep everyone here. The post will wait for thaw.',
      { hope: pledged ? -2 : (kit || mara ? -1 : 0), flags: { boat: 'none' } },
      'The sail fills. The ladder comes up like a stocking being pulled on.' + (pledged ? ' Kit tears the square marked YES out of her tide book and puts it in her pocket.' : ' You drag the skiff above the reach of the tide.')));
    return scene('The red buoy', 'One place', opening + '\n\n' + hands +
      (pledged ? '\n\nOn the first morning you promised Kit this boat.' : ''), choices);
  }

  function lastDay(s) {
    const f = s.flags;
    const source = f.proof
      ? 'Beside it lie the three sale papers. With a knife you could cut the children’s names out and leave the agent’s signature on every one.'
      : 'The agent’s seal is on the old receipts. There is still time to find the sale papers and cut away the children’s names.';
    const word = f.witness ? '\n\nYou promised to put your name beside Ivo’s and send his account ashore.' : '';
    return scene('The winter return', 'In the keeper’s hand',
      'A drop falls on the desk. Then another. For the first time in a fortnight the snow on the lantern roof is melting.\n\nThe harbour office wants the winter return. Beneath it lies Ivo’s account of the Plover. Five buried. Three brought up on Greywake. ' + source + word,
      [
        choice('Sign and send the count', 'File Ivo’s account with no children named.', { hope: f.witness ? 1 : 0, flags: { returnFiled: 'count' } },
          'Two signatures at the foot of the page, twenty-seven years apart. The ink in the first has gone the colour of tea.'),
        choice('Send the contracts with it', 'Sign with Ivo and give the harbour office evidence.', { hours: f.proof ? -1 : -2, hope: 1, flags: { returnFiled: 'contracts' } },
          'You hold the papers up to the lantern glass. Through three neat windows where the names used to be you can see the sea.'),
        choice('Keep the account on Greywake', 'Leave the public record alone. Keep the truth here.', { hope: f.witness ? -1 : 0, flags: { returnFiled: 'island' } },
          'You slip the folded sheet behind the Plover board.' + (f.witness ? ' The line you ruled for your name is still empty.' : '') + ' It lies against the height of a child of ten.')
      ]);
  }

  const days = [
    firstDay, secondDay, thirdDay, fourthDay, fifthDay, sixthDay, seventhDay,
    eighthDay, ninthDay, tenthDay, eleventhDay, twelfthDay, thirteenthDay, lastDay
  ];

  function letter(s) {
    return days[s.day - 1](s);
  }

  function packetSailed(f) {
    return (f.postLine || (f.boat && f.boat !== 'none')) && (f.cargo === 'pear' || f.cargo === 'both');
  }

  function familyNews(f) {
    if (f.boat === 'mara') {
      const gift = packetSailed(f) ? ' He finds the worm in the pear straight away.' : '';
      return 'At Ropewalk Lane, Mara’s father holds her face for a long time. “Well,” he says at last. “Those two teeth came through.” Mara laughs so hard he has to let go.' + gift;
    }
    const when = packetSailed(f)
      ? 'The first thing back from Ropewalk Lane is a note from Bess.'
      : 'In early summer a note comes from Bess.';
    const news = {
      growth: '“Father made me pin the paper to the pantry door. Three times a day he runs his finger up it to see how tall she is.”',
      name: '“He read every letter with his hands. Now he wants her to come and write the new name on his palm.”',
      shoe: '“They still fit together. I put them under his chair and he sits there with his feet on either side of hers.”',
      letter: '“Tell her I’ve been trying all morning and I can’t roll mine any more.”'
    };
    return news[f.packet] ? when + ' ' + news[f.packet] : '';
  }

  function boatNews(s) {
    const f = s.flags;
    const stayed = has(s, 'kit');
    const book = f.cargo === 'chart' || f.cargo === 'both';
    if (f.boat === 'kit') {
      return f.kitChart
        ? 'Kit’s first printed chart has a tiny circle in the middle of Greywake. If you have good eyes you can read the depth of the well.'
        : 'Kit sends back a drawing of the island from offshore. The kitchen window is absurdly large. You could sail a ship through it.';
    }
    if (f.boat === 'mara' || f.boat === 'edda' || f.boat === 'sol') {
      const rower = f.boat === 'edda' ? 'Edda’s post goes through before the roads open.' :
        f.boat === 'sol' ? 'Sol reaches the ferry in time to help his brother put the seats back in.' : '';
      const kit = book
        ? 'The survey master sends a list of shoals for Kit to sound from home, with a fee for each one.'
        : 'Kit watches for another survey ship all that spring.';
      return [rower, stayed ? kit : '', f.kitBerth && stayed ? 'She asks you for nothing on trust again.' : ''].filter(Boolean).join(' ');
    }
    if (f.boat === 'none' && stayed) {
      return f.kitBerth ? 'Kit pins the square marked YES above her desk. When the paper fades she goes over it in ink.' :
        'Kit takes the skiff out on the first calm morning. By supper she has found a reef the survey master missed.';
    }
    return '';
  }

  function islandNews(s) {
    const f = s.flags;
    const lines = [];
    if (f.returnFiled === 'contracts') {
      lines.push('The harbour clerk returns the contracts with a question in the margin. “Have you any more like these?” A month later the same question comes from six other lights.');
    } else if (f.returnFiled === 'count') {
      lines.push('A new line appears in the harbour book. “Three saved. Names withheld at the request of the keepers.” Someone has underlined saved.');
    } else if (f.returnFiled === 'island') {
      lines.push('The harbour book still says eight lost. On Greywake the board hangs from two hooks now, so a child can turn it round.');
    }
    if (f.solEntry === 'brother' || f.solEntry === 'ferry') {
      lines.push('A tide sheet comes back from Dunlin with two gulls drawn on it, wing to wing.');
    } else if (f.solEntry === 'crew' && has(s, 'sol')) {
      lines.push('Sol buys a blue coat with his first month’s pay. This time the boots are his own.');
    } else if (f.solEntry === 'hidden' && has(s, 'sol')) {
      lines.push('Sol’s place in the book stays white. He writes to his brother when he is ready.');
    } else if (f.solEntry === 'blank') {
      lines.push('The salt works send back the list twice. Both times you leave the line empty.');
    } else if (f.solEntry === 'warned') {
      lines.push('The refuge sends a final, gloriously crooked THANK YOU before the flags come down.');
    }
    if (f.carryPost && (f.postLine || (f.boat && f.boat !== 'none'))) {
      lines.push(f.postSaved ? 'A cutting of white geranium arrives on the relief boat, the first answer to the post you sent ahead.' :
        'All along the coast the letters from Greywake arrive before the first news of thaw.');
    } else if (has(s, 'edda')) {
      lines.push(f.postSaved ? 'Edda delivers every letter, even the one about the geranium.' :
        'Edda walks the first sack of thaw post up the beach, singing a tune you have never heard her use before.');
    } else if (f.crossingDone === 'stranded' || f.crossingDone === 'shelter') {
      lines.push('A woman in a yellow coat is first down from the upper shelter.');
    }
    return lines.join(' ');
  }

  function ending(s) {
    const f = s.flags;
    if (!s.won) {
      const hardship = s.hungry > 0 && s.cold > 0 ? 'The last few entries are almost all about the stove and the weight of bread.' :
        s.cold > 0 ? 'There are little brown scorch marks where you held the book close to the stove to thaw the ink.' :
        s.hungry > 0 ? 'Someone has worked out the weight of a crust to three places in the margin.' :
        'The last date is in your hand. The next line is ruled and ready.';
      const trace = f.returnFiled === 'island' ? 'Behind the board there is a folded sheet, pressed flat against the mark of a child of ten.' :
        f.returnFiled ? 'In the outgoing bag there is an account of three children who lived, with your name at the foot.' :
        packetSailed(f) ? 'At Ropewalk Lane a woman opens an envelope to find two names with a heart drawn round both.' :
        f.packet ? 'In a sealed envelope a woman has signed two names and drawn a heart round both.' :
        f.rubbing ? 'The names on the Plover board are still legible. So are the pencil marks on the back.' :
        has(s, 'sol') ? 'A blue cord runs through the spine of the book, tied in a knot no one on the relief boat can undo.' :
        f.kitBerth ? 'A slip of paper falls out of the tide book. One word in a little square. YES.' :
        'In the kitchen the cups stand upside down on a cloth, ready for somebody to set the table.';
      const gone = f.boat && f.boat !== 'none' ? 'The Petrel’s book records one passenger taken safely off Greywake. ' + people[f.boat].name + '.' : '';
      return {
        title: 'The unwritten line',
        body: ['Greywake falls quiet before the thaw. When the relief boat gets through, they find the winter book open on your desk. ' + hardship, gone, trace].filter(Boolean).join('\n\n')
      };
    }

    const morning = s.lit === 14
      ? 'At first thaw the ice parts down the long reflection of the tower. Fourteen nights of light. For a little while this morning there are two.'
      : s.lit === 0
        ? 'The relief boat finds Greywake by the sound of the bell. You hear an answering stroke from the water, then the low grind of a keel on shingle.'
        : 'At first thaw the ice goes out in pieces no bigger than plates. The relief boat comes in with its lamp still burning in broad daylight.';
    const cost = s.hungry > 0 && s.cold > 0 ? ' The first bread is eaten standing round the galley stove.' :
      s.hungry > 0 ? ' It takes a few days to stop counting the slices at breakfast.' :
      s.cold > 0 ? ' All morning people stand with their backs to the galley stove.' : '';
    const title = f.boat === 'sol' ? 'The ferry at Dunlin' :
      f.boat === 'edda' ? 'Before the roads open' :
      f.boat === 'mara' ? 'In her good shoes' :
      f.boat === 'kit' ? 'A survey of home' :
      f.returnFiled === 'island' ? 'The other side' :
      f.returnFiled === 'contracts' ? 'Six other lights' : 'Three saved';
    return {
      title,
      body: [morning + cost, islandNews(s), boatNews(s), familyNews(f)].filter(Boolean).join('\n\n')
    };
  }

  window.WINTER_STORY = { people, initial, letter, ending, promises };
}());
