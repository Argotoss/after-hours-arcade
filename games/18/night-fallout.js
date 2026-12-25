// The audience gets the broadcast. The four people in it still have each other’s numbers.
const NightFallout = (() => {
  const names = ['Mara', 'Leo', 'Cleo', 'Dev']
  const message = (who, text) => ({ who, text })
  const shot = (who, mood, line) => ({ who, mood, line })
  const limit = value => Math.max(0, Math.min(100, Math.round(value)))
  const spreading = r => r.heat >= 70
  const credible = r => !r.misquotes && (r.evidence === 3 || (r.evidence === 2 && !r.splice))
  const cutaway = r => r.covers?.find(x => x.hidesJump) || r.covers?.at(-1)
  const protests = {
    blink: 'I was looking in the lift mirror. My tie was crooked for two entire courses.',
    smile: 'I laughed because the ice swan lost its head. I heard what you put over it.',
    stare: 'My veil was in the pool. You made it look like I wanted somebody dead.',
    nod: 'I was saying yes to a mushroom tart. Apparently that makes me a witness.'
  }
  const confrontations = {
    blink: [shot(0,'side','That look in the lift. What were you thinking?'),shot(1,'worry','Which end of a bow tie is meant to be longer.')],
    smile: [shot(3,'side','I remember that laugh. The swan.'),shot(2,'anger','Will you tell the people who put it under that sentence?')],
    stare: [shot(2,'guilt','You looked right through me.'),shot(0,'soft','I was watching thirty feet of lace sink.')],
    nod: [shot(1,'anger','Dev. You nodded.'),shot(3,'deadpan','At a waiter. Twenty minutes before you got there.')]
  }

  // Every row follows the same three relationships: Mara/Leo, Mara/Cleo, Cleo/Dev.
  const opening = {
    price: {
      bonds: [29, 18, 53],
      headline: 'Did five thousand buy a kiss?',
      take: 'I heard the number. I heard what came before it. I’m still waiting to hear the question.',
      messages: [
        message(2, 'I said those things six minutes apart. I went outside. I changed my shoes.'),
        message(3, 'I’ve got both questions on the other channel. Shall we play them?')
      ]
    },
    expose: {
      bonds: [78, 32, 52],
      headline: 'Production bought the walk to 409',
      take: 'I want to see the person on the other end of Cleo’s check.',
      messages: [
        message(0, 'She fixed my bracelet between takes. I remember that now.'),
        message(2, 'I took the money. Leo didn’t even know there was a second take.')
      ]
    },
    fabricate: {
      bonds: [35, 29, 59],
      headline: 'One groom, one key, the wrong woman',
      take: 'Imagine finding out about your husband at the same time as the rest of us.',
      messages: [
        message(0, 'I’ve typed “how long” six times. I can’t hit send.'),
        message(1, 'There’s a mic stand in 409. Please show her what I was doing there.')
      ]
    },
    clear: {
      bonds: [84, 74, 58],
      headline: 'Leo gets his alibi',
      take: 'I just deleted a very long comment about Leo.',
      messages: [
        message(1, 'Mara called. First thing she asked was if I’d eaten.'),
        message(3, 'Good. Now ask why I’ve got three different times for that walk.')
      ]
    },
    doubt: {
      bonds: [56, 49, 64],
      headline: 'What happened in Room 409?',
      take: 'Half my couch is on Leo’s side. We’ve had to pause dinner.',
      messages: [
        message(0, 'I keep trying to remember who came back to the table first.'),
        message(3, 'I’ve got the times on my camera. Give me ten minutes with the original.')
      ]
    }
  }

  function airBonds(r) {
    const music = {
      tension: [-6, -5, -2],
      romance: ['fabricate','price'].includes(r.angle) ? [-8, -7, 0] : [5, 1, -2],
      comedy: [-3, -6, 3],
      none: [1, 2, 3]
    }[r.score]
    const proof = r.angle === 'expose' ? [4, -3, 2] : [3, 2, 1]
    const pressure = 2 + r.heat / 10
    const distortion = Math.min(4, r.misquotes) * 3 + (r.splice ? 2 : 0)
    const pairs = [[0, 1], [0, 2], [2, 3]]
    return opening[r.angle].bonds.map((value, i) => {
      const blamed = pairs[i].includes(r.blamed)
      const last = pairs[i].includes(r.last)
      return limit(value + music[i] + proof[i] * r.evidence
        - (blamed ? pressure : 0) - (last ? pressure / 3 : 0)
        - (blamed || last ? distortion : distortion / 3))
    })
  }

  function first(r) {
    const start = opening[r.angle]
    const last = names[r.last]
    const music = {
      tension: {
        price: 'The bass hit and I checked my own bank balance.',
        expose: 'That bass is the sound of a producer updating their résumé.',
        fabricate: 'That bass had me changing the locks on a house I don’t own.',
        clear: 'I believe Leo. Whoever’s playing bass has doubts.',
        doubt: 'Every time that bass hits I think somebody’s turning the key.'
      },
      romance: {
        price: 'That piano is trying to talk me into finding a price tag romantic.',
        expose: 'All that soft piano for a business transaction. I’m crying.',
        fabricate: 'Why am I swooning over the wrong couple? Turn that piano off.',
        clear: 'Three notes on that piano and I’m back on the dance floor.',
        doubt: 'The piano says honeymoon. My group chat says get a lawyer.'
      },
      comedy: {
        price: 'We’re putting a jaunty tune under a bride getting an itemized bill?',
        expose: 'They paid for a farce and the band delivered.',
        fabricate: 'Are we really giving the worst night of Mara’s life a punchline?',
        clear: 'That little plinky tune is me tiptoeing out of my accusations.',
        doubt: 'Either someone’s cheating or we’re about to see a very small dog.'
      },
      none: {
        price: 'Six of us in this room and you could hear the ice melting.',
        expose: 'No score. Just the sound of a whole crew holding its breath.',
        fabricate: 'That silence is exactly what my kitchen sounds like right now.',
        clear: 'No music telling me when to forgive him. Got there myself.',
        doubt: 'I turned it up so high the next ad took a year off my life.'
      }
    }[r.score][r.angle]
    const target = names[r.blamed]
    const overlay = cutaway(r)
    const replay = overlay ? 'I kept rewinding “'+overlay.phrase+'” to see '+names[overlay.face]+'’s face.'
      : r.misquotes > 1 ? 'Is anyone on this show allowed to finish a sentence?'
      : r.misquotes === 1 ? `Can I hear the rest of that sentence before we all go after ${target}?`
      : r.splice ? `Before I pick a side, can I see the long version with ${target}?`
      : r.cuts >= 6 ? `I counted ${r.cuts} shots. Can we stay on ${target} for a second?`
      : spreading(r) ? `My aunt just sent me a frame-by-frame breakdown of ${target}.`
      : r.cuts <= 1 ? 'That’s it? I was still getting my glasses.'
      : r.blamed === r.last ? `You end on ${target} and expect me to sleep?`
      : `Everybody’s looking at ${target}. Why end on ${last}?`
    const messages = start.messages.map(item => ({ ...item }))
    if (r.lie && r.angle === 'fabricate') {
      messages[1] = message(2, 'I said “I never kissed Leo.” Four words. Which one took up too much space?')
    } else if (r.misquotes && r.blamed === 1 && r.angle !== 'price') {
      messages[r.angle === 'clear' ? 0 : 1] = message(1, 'The secret was a song. Good luck surprising her now.')
    } else if (r.misquotes && r.blamed === 3) {
      messages[1] = message(3, 'Three times means the walk. I can give you the exact times.')
    }
    if (overlay) messages.push(message(overlay.face,protests[overlay.source]))
    const comments = [start.take,music,replay]
    if (r.reprise) {
      const {angle,target} = r.reprise
      const name = names[target]
      comments.push({
        scandal:'Last time I saw that dinner shot I went after '+name+'. I’m waiting for the rest this time.',
        honest:'That was the dinner where they let '+name+' finish. Give everyone that long tonight.',
        comic:'I had that shot of the dinner saved as a joke. It lands differently after midnight.',
        mystery:'You left me hanging with '+name+' once already. I’m staying through the credits.'
      }[angle])
    }
    return {
      headline: r.angle === 'clear' && !r.evidence ? 'Cleo’s denial wins the room' : start.headline,
      comments,
      messages,
      bonds: airBonds(r),
      choices: followups[r.angle].map(({ id, label, hint }) => ({
        id, label, hint: typeof hint === 'function' ? hint(r) : hint
      }))
    }
  }

  const followups = {
    price: [
      {
        id: 'questions', label: 'Play both questions',
        hint: 'Put the interviewer on air. The audience will hear where you joined two answers.'
      }, {
        id: 'refund', label: 'Film Cleo returning the money',
        hint: 'The bank transfer is real. Viewers may take it as a confession.'
      }, {
        id: 'gag', label: 'Hand the tape to Dev',
        hint: 'Let the best man build his own cut. Nobody gets to see it first.'
      }
    ],
    expose: [
      {
        id: 'timecodes', label: 'Credit Dev on the footage',
        hint: 'Put all three walks on the clock. Cleo will know who handed them over.'
      }, {
        id: 'one-take', label: 'Give Cleo one uncut take',
        hint: 'Let her explain the money. She gets to decide whose names to say.'
      }, {
        id: 'buyer', label: 'Print the producer’s order',
        hint: r => credible(r)
          ? 'Your footage backs the order. You can shield the crew names.'
          : 'Black out the crew names. Will viewers trust another edit?'
      }
    ],
    fabricate: [
      {
        id: 'correction', label: 'Replace the episode',
        hint: r => spreading(r)
          ? 'Own the false cut in public. Copies are already everywhere.'
          : 'Admit the false cut while there’s still time to catch most copies.'
      }, {
        id: 'master', label: 'Send Mara the master',
        hint: 'She gets the truth in private. The affair cut stays up.'
      }, {
        id: 'teaser', label: 'Sell the reunion on a question',
        hint: 'Promise an answer on air. Give the rumor three more nights.'
      }
    ],
    clear: [
      {
        id: 'payment', label: 'Reopen the payment trail',
        hint: 'Put the full invoice on air before Mara gets a private look.'
      }, {
        id: 'single', label: 'Release the full song',
        hint: 'Give Leo a public alibi. Everyone gets a copy of Mara’s gift.'
      }, {
        id: 'silence', label: 'Give back the recording',
        hint: 'Keep their song private. Leave Dev alone with the extra takes.'
      }
    ],
    doubt: [
      {
        id: 'sync', label: 'Sync the hall and the booth',
        hint: 'Let two clocks clear Leo. The cameras can’t tell you who paid.'
      }, {
        id: 'mara', label: 'Give Mara final cut',
        hint: r => r.misquotes || r.blamed === 0
          ? 'She wants every word restored, even if it costs Cleo.'
          : 'She sees every frame. She can also protect her oldest friend.'
      }, {
        id: 'hold', label: 'Hold the story for 48 hours',
        hint: r => spreading(r)
          ? 'Give them time to talk. Guests are already offering their own clips.'
          : 'Give them time to talk. You may lose the next interview.'
      }
    ]
  }

  function later(r, choiceId) {
    const choices = followups[r.angle]
    const choice = choices.find(item => item.id === choiceId) || choices[0]
    const before = airBonds(r)
    const viral = spreading(r)
    const trusted = credible(r)
    const overlay = cutaway(r)
    const result = (delta, headline, body, messages, scene, ending) => {
      // Giving someone the unedited tape lets them spot the borrowed look.
      // Leaving it uncorrected deepens the rift most for the person on screen.
      const restored = ['correction','one-take','master','mara','sync','questions','gag'].includes(choice.id)
      const change = restored ? 4 : overlay?.hidesJump ? -9 : -5
      const pairs = [[0,1],[0,2],[2,3]]
      return {
        headline, body,
        bonds: before.map((value, i) => limit(value + delta[i] + (overlay && pairs[i].includes(overlay.face) ? change : 0))),
        messages, scene:overlay ? [...confrontations[overlay.source],...scene] : scene, ending
      }
    }

    switch (choice.id) {
      case 'questions':
        return result([46, 37, 17],
          'Six missing minutes',
          'The questions run before breakfast. By the second evening people are posting their own answers cut together. Your network pulls the promo. The bride keeps the tape.',
          [message(2, 'She watched the bit where I went outside. I was calling her.'),
            message(0, 'I found the missed call. I was looking for a key.')],
          [shot(3,'deadpan','First question. Did you kiss the groom?'),
            shot(2,'anger','I never kissed Leo.'),
            shot(3,'worry','Second question. What was the fee for the walk?'),
            shot(2,'guilt','Five thousand.'),
            shot(0,'side','Now ask what they paid the editor.')],
          'The third question')
      case 'refund':
        return result([5, -12, -23],
          'The receipt goes further than the correction',
          'By Friday the transfer has been cropped to one line. The memo saying “staged entrance” is below the fold. Cleo puts her phone in a drawer and goes back to work.',
          [message(1, 'She gave back every penny. They’re still running the ad.'),
            message(2, 'I want to know what it costs to get my sentence back.')],
          [shot(0,'worry','Why return it if nothing happened?'),
            shot(2,'anger','Because you wouldn’t take my calls.'),
            shot(0,'guilt','I thought it was the bank.'),
            shot(2,'soft','It was me. From work.')],
          'Below the fold')
      case 'gag':
        return result([34, 24, 35],
          'The best man leaves the lens cap on',
          'Dev runs the sound over six minutes of black. On night three the hotel plays it to a full ballroom. Cleo and Mara sit in the back where nobody can see their faces.',
          [message(3, 'Nobody told me I could make television with the camera off.'),
            message(0, 'We held hands in the dark. I’m telling you because you couldn’t see.')],
          [shot(1,'worry','What were we meant to look at?'),
            shot(3,'deadpan','Each other, ideally.'),
            shot(2,'laugh','He actually made us do it.'),
            shot(0,'soft','First time all week.')],
          'Six minutes of black')
      case 'timecodes':
        return result([14, 5, viral ? -32 : -19],
          'Three walks in a single frame',
          'By day three, production admits ordering the retakes. Dev’s name is on every replay. Cleo crosses it off her birthday list.',
          [message(3, 'She asked me to bring my camera to her birthday. Then she uninvited me.'),
            message(1, 'Mara finally asked to hear the song.')],
          [shot(2, 'side', 'You could’ve told me it was going out.'),
            shot(3, 'worry', 'Would you have picked up?'),
            shot(2, 'guilt', 'The first time? Probably not.'),
            viral ? shot(3, 'anger', 'You picked up when they called.')
              : shot(3, 'deadpan', 'I’d have tried three times.')],
          'The missing invitation')
      case 'one-take':
        return result([9, trusted ? 32 : 18, 12],
          'Cleo leaves the red light on',
          'On night two, Cleo names the producer and the price in three rehearsed minutes. Then she sees Mara in the doorway and keeps talking.',
          [message(2, 'I had the speech on my palm. By the end it was blue soup.'),
            message(0, trusted ? 'I told her to come over. No speech this time.' : 'I played the end again. I’m still thinking.')],
          [shot(2, 'guilt', 'Five thousand for three walks. I said yes.'),
            shot(0, 'anger', 'You fixed my bracelet in the middle.'),
            shot(2, 'soft', 'Your hands were shaking.'),
            shot(0, 'worry', 'I thought yours were shaking for me.')],
          'The fourth minute')
      case 'buyer':
        return result(trusted ? [8, 12, 24] : [3, -6, 18],
          trusted ? 'The order came from upstairs' : 'What’s under the black bars?',
          trusted
            ? 'The signed order matches your footage. Three days later the crew refuses a pickup shot. Cleo and Dev sign the same letter.'
            : 'Three days of guessing at the redactions put the crew back under suspicion. Cleo and Dev release a joint statement to protect them.',
          [message(3, 'First time Cleo and I have agreed on a sentence all week.'),
            message(0, 'I’d like to know when exactly I became a line item.')],
          [shot(0, 'side', 'Read the last line, Dev.'),
            shot(3, 'deadpan', '“Don’t tell the groom.”'),
            shot(0, 'anger', 'Where’s “Don’t tell the bride”?'),
            shot(2, 'guilt', 'They didn’t have to tell me that.')],
          'The unwritten line')
      case 'correction':
        return result([viral ? 29 : 43, 16, 8],
          viral ? 'The correction comes in second' : 'The door opens on a studio',
          viral
            ? 'The replacement clears Leo by breakfast. Three days later, the old affair clip still comes up first when Mara searches her name.'
            : 'By day three, most copies link back to your correction. The full take shows Leo asking the engineer how to sing through a smile.',
          [message(1, 'My dad sent the new link to everyone. Including the dentist.'),
            message(0, 'I believe him. Now I have to tell him what I believed the first night.')],
          [shot(0, 'worry', 'I took my ring off to watch it.'),
            shot(1, 'shock', 'The first cut?'),
            shot(0, 'guilt', 'The correction. In case it got worse.'),
            shot(1, 'soft', 'Can I put it back on?'),
            viral ? shot(0, 'worry', 'Can we do that off camera?')
              : shot(0, 'laugh', 'You remember which hand this time?')],
          viral ? 'Two versions of a marriage' : 'A second proposal')
      case 'master':
        return result([49, r.blamed === 2 ? -6 : 7, -13],
          'A screening for one',
          'Mara watches the master twice. By the third night Leo is home, the affair clip is still up and Dev is asking Cleo to go public.',
          [message(0, 'He came in a bar early and cracked up. That’s the take I kept.'),
            message(2, r.blamed === 2 ? 'They’ve got each other. I’ve still got strangers at my door.' : 'Leo’s been cleared in exactly one house.')],
          [shot(3, 'anger', 'Show them the file, Mara.'),
            shot(0, 'side', 'There’s a part in there just for me.'),
            shot(2, 'worry', 'Can we show them ten seconds?'),
            shot(1, 'soft', 'Take the bit before I sing.')],
          'Private screening')
      case 'teaser':
        return result([viral ? -13 : -5, -14, 19],
          'The guests rewrite the reunion',
          'For three nights the trailer cuts out at the door. On the fourth, Cleo and Dev bring their own cue cards. The host never gets a question in.',
          [message(3, 'I’ve written the times big enough for the back row.'),
            message(0, 'I spent three days trying to read lips through a door.')],
          [shot(3, 'deadpan', 'Card one. It was a recording room.'),
            shot(2, 'guilt', 'Card two. They paid me for three walks.'),
            shot(1, 'anger', 'Where’s the card that says I didn’t know?'),
            shot(0, 'worry', 'I could’ve used that one three days ago.')],
          'Three nights too late')
      case 'payment':
        return result([4, -36, 11],
          'Three takes on one receipt',
          'Two days after Leo’s name is cleared, you air the invoice beside all three takes. Mara circles “staged entrance” until the paper tears.',
          [message(3, 'Cleo thanked me for showing what they bought. Then she asked me to call Mara.'),
            message(2, 'I should have told her before the number came up.')],
          [shot(0, 'shock', 'They paid you five thousand?'),
            shot(2, 'guilt', 'For the whole thing. All three walks.'),
            shot(0, 'side', 'How much did you ask for?'),
            shot(2, 'worry', 'I didn’t. That was their first offer.')],
          'The first offer')
      case 'single':
        return result([viral ? -22 : -10, 4, -12],
          'Everybody knows their first dance',
          r.score === 'comedy'
            ? 'By day three the band’s punchline has become a dance step. Strangers are doing it to Leo’s demo, right over his dedication to Mara.'
            : viral
              ? 'By day three, strangers are walking down the aisle to Leo’s demo. One couple even mouths his dedication to Mara.'
              : 'The demo settles what Leo did in 409. Three days later Mara hears his dedication for the first time in a stranger’s wedding video.',
          [message(1, 'I left her a little message after the last chord. You left it in.'),
            message(3, 'A song explains Leo. I’ve still got three walks to explain.')],
          [shot(0, 'side', 'A stranger sent me the dedication.'),
            shot(1, 'worry', 'What did you say?'),
            shot(0, 'deadpan', '“Thanks. I’ve been waiting for that.”'),
            shot(1, 'soft', 'Can I try it again, just for us?')],
          'Everybody’s song')
      case 'silence':
        return result([13, -11, -21],
          'The only copy goes home',
          'Two nights later they play it on a kitchen speaker. The next morning Dev sends Cleo three stills from the hall and asks her to pick the real one.',
          [message(0, 'We danced between the fridge and the sink.'),
            message(3, 'She read my message at 8. It’s midnight.')],
          [shot(3, 'side', 'Which one do I put in the wedding album?'),
            shot(2, 'worry', 'Can’t you leave out the hall?'),
            shot(3, 'deadpan', 'I can. Can you tell her why?'),
            shot(2, 'guilt', 'Yes. Leave the camera here.')],
          'A blank page in the album')
      case 'sync':
        return result([30, -10, r.blamed === 3 ? 9 : -8],
          'The lift bell gives it away',
          'On day two, the lift chimes in both recordings. Viewers follow Leo straight from the hall to the mic. By day four every question is about Cleo.',
          [message(1, 'That’s me missing the high note. Best alibi I’ve ever had.'),
            message(2, 'The person who called “again” is just outside the frame.')],
          [shot(0, 'shock', 'That’s the lift on the recording?'),
            shot(1, 'laugh', 'Only thing in tune on the first take.'),
            shot(0, 'side', 'Cleo, who waved you back?'),
            shot(2, 'side', 'The man in your earpiece.')],
          'Just outside the frame')
      case 'mara':
        if (r.misquotes || r.blamed === 0) {
          return result([17, -14, 14],
            'Mara lets the camera run',
            'For three days Mara refuses to trim a word. Her cut ends with the director’s order to keep Leo in the dark. Cleo calls it an ambush.',
            [message(0, 'You showed me how much damage you can do with a pair of scissors.'),
              message(3, 'Cleo and I listened to the whole thing in the car. We missed our exit.')],
            [shot(2, 'anger', 'You could’ve warned me.'),
              shot(0, 'side', 'Before I put you on TV?'),
              shot(2, 'guilt', 'Oh.'),
              shot(0, 'soft', 'Yeah. That took me three days too.')],
            'The long version')
        }
        return result([24, 21, -16],
          'Mara keeps eleven seconds',
          'It takes Mara three days to choose a single shot. Leo is alone at the mic. She leaves out the payment and tells Cleo she has until dinner to explain.',
          [message(0, 'I’ve heard her side. Now I want to hear it without the producer in the room.'),
            message(3, 'I lugged two cameras up four flights for eleven seconds.')],
          [shot(2, 'worry', 'Why did you cut the rest?'),
            shot(0, 'soft', 'You stood up for me at the wedding.'),
            shot(2, 'guilt', 'Mara, I took the money.'),
            shot(0, 'side', 'I know. Dinner’s at seven.')],
          'A table for two')
      case 'hold':
        return viral
          ? result([8, -15, 16],
            'Someone beats you to the door',
            'Thirty hours into the hold, a guest posts a hallway clip. Cleo and Dev spend the next two days matching her steps to his camera clock.',
            [message(2, 'Dev came over with a laptop and two forks. I’d forgotten to eat.'),
              message(1, 'The guest was in the hall. I was inside recording. Guess which bit is online.')],
            [shot(3, 'deadpan', 'That’s the third walk.'),
              shot(0, 'shock', 'There were three?'),
              shot(2, 'guilt', 'They paid me to do it again.'),
              shot(0, 'anger', 'You had two days to call me.')],
            'The borrowed exclusive')
          : result([23, 16, 18],
            'Four people beat the deadline',
            'On the second evening they order room service and watch the takes together. By morning all four have declined a reshoot.',
            [message(0, 'We heard the song. Then Cleo told us what they paid her.'),
              message(2, 'Mara made me pick up the tab. Fair.')],
            [shot(3, 'deadpan', 'They wanted us to go back to 409.'),
              shot(1, 'side', 'For the light, apparently.'),
              shot(2, 'laugh', 'I told them my rate had gone up.'),
              shot(0, 'soft', 'Then we took the stairs.')],
            'Room service for four')
    }
  }

  return { first, later }
})()
