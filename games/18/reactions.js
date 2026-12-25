// The audience only sees the cut. Mara and Leo remember the rest of the night.
const Reactions = {
  write({ episode, cut, score, angle, target }) {
    const names = ['Mara', 'Leo', 'Cleo', 'Dev']
    const name = shot => names[shot.who]
    const spin = (scandal, honest, comic, mystery) => ({ scandal, honest, comic, mystery })[angle]
    const shorten = (text, max) => {
      const clean = text.trim().replace(/\s+/g, ' ')
      if (clean.length <= max) return clean
      return clean.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[,.:!?…]+$/, '') + '…'
    }
    const quote = shot => {
      const words = shot.line.match(/“([^”]+)”/)?.[1] || shot.line
      return '“' + shorten(words, 36) + '”'
    }
    const result = (headline, comments, mara, leo) => ({
      comments: comments.map(text => shorten(text, 115)),
      cast: [{ who: 0, text: shorten(mara, 115) }, { who: 1, text: shorten(leo, 115) }],
      headline: shorten(headline, 45)
    })
    if (!cut.length) return result('The Wedding That Missed the Cut', [
      'I blinked. Did anyone get married?', 'Even the sunset got cut.', 'I dressed up for this.'
    ], 'At least the dress is still a surprise.', 'Do we get the evening back?')

    const first = cut[0]
    const last = cut[cut.length - 1]
    const featured = cut.filter(shot => shot.who === target)
    const focus = featured.filter(shot => !shot.line).at(-1) || featured[0] || last
    const held = cut.reduce((best, shot) => shot.pause > best.pause ? shot : best, focus)
    const star = name(focus)
    const at = id => cut.findIndex(shot => shot.id === id)
    const has = id => at(id) >= 0
    const lineAt = pattern => cut.findIndex(shot => pattern.test(shot.line))

    function gesture(shot) {
      if (episode === 0) {
        const known = { 2: 'laugh', 3: 'side-eye', 5: 'silence', 7: 'raised glass' }
        if (known[shot.id]) return known[shot.id]
      }
      const byTitle = {
        'Spit take': 'spit take', 'Caught looking': 'side-eye', 'A cold stare': 'stare',
        'No comment': 'silence', 'A tiny smile': 'smile', 'Looking away': 'glance away',
        'Speechless': 'silence', 'Cheers': 'raised glass'
      }
      const byMood = {
        shock: 'startled look', guilt: 'uneasy look', laugh: 'laugh', side: 'side-eye',
        cool: 'half-smile', worry: 'worried look', toast: 'raised glass', anger: 'glare',
        soft: 'soft smile', deadpan: 'blank stare'
      }
      return byTitle[shot.title] || byMood[shot.mood] || 'look'
    }
    const describe = shot => shot.line ? quote(shot) : `${name(shot)}’s ${gesture(shot)}`

    // Find an actual edit between neighbors, favoring a reaction involving the chosen lead.
    const pairs = cut.slice(1).map((shot, i) => [cut[i], shot])
    const replies = pairs.filter(([a, b]) => a.line && !b.line)
    const involvesLead = pair => pair.some(shot => shot.who === target)
    const pair = replies.filter(([, b]) => b.who === target).at(-1)
      || replies.find(involvesLead) || replies[0] || pairs.find(involvesLead) || pairs[0]
    const repeat = cut.find((shot, i) => at(shot.id) < i)
    let replay
    if (repeat) {
      const count = cut.filter(shot => shot.id === repeat.id).length
      const times = count === 2 ? 'twice' : count + ' times'
      replay = `You showed me ${describe(repeat)} ${times}. ${spin('Fine, I suspect everybody.', 'I get why it mattered.', 'Funnier every time.', 'What am I missing?')}`
    } else if (!pair) {
      replay = first.line
        ? `Just ${quote(first)} and we’re out? I’m still leaning forward.`
        : `${describe(first)} carried an entire episode. Pay by the close-up.`
    } else {
      const [a, b] = pair
      const before = describe(a)
      const after = describe(b)
      if (a.line && !b.line) {
        const punchline = [
          spin('I’d be changing the seating chart.', 'I know that feeling.',
            'I just inhaled a breadstick.', 'I need to see the wide shot.'),
          spin('I’m taking that personally.', 'I get it now.',
            'I’ve replayed this four times.', 'What’s on the other camera?'),
          spin('Somebody get the car.', 'Pass me a napkin. I’m crying.',
            'There goes my champagne.', 'You can’t leave me like this.')
        ][episode]
        replay = `${before} Then ${after}${angle === 'mystery' ? '?' : '.'} ${punchline}`
      } else if (!a.line && !b.line) {
        replay = `${before} followed by ${after}. Entire group chats have said less.`
      } else if (!a.line) {
        replay = `${before} BEFORE ${name(b)} says ${after} is exactly why I watch this show.`
      } else if (a.who === b.who) {
        replay = `${name(a)} went from ${before} to ${after} in a single cut.`
      } else {
        replay = `${before} And then ${name(b)} with ${after} ${spin('Call a lawyer.', 'That felt real.', 'I’m on the floor.', 'Run that back.')}`
      }
    }

    const seconds = Math.round(held.pause * 100) / 100 + 's'
    const onScreen = held.line ? name(held) : describe(held)
    const sound = held.pause > 0 ? [
      {
        tension: `${seconds} on ${onScreen} with that ticking sound. I’m ready to testify.`,
        romance: `${seconds} on ${onScreen} with that flute and I’m picking out china.`,
        comedy: `That ${seconds} hold on ${onScreen}. Give the woodblock player a raise.`,
        none: `No music. Just ${seconds} on ${onScreen}. I stopped chewing so they couldn’t hear me.`
      }, {
        tension: `The bass keeps dropping for ${seconds} on ${onScreen}. Does anyone here have an alibi?`,
        romance: `It took ${seconds} on ${onScreen} and a little piano for me to forgive everyone.`,
        comedy: `${seconds} on ${onScreen} and the band’s got better timing than most best men.`,
        none: `I kept turning the volume up. Nope, just ${seconds} of dead air on ${onScreen}.`
      }, {
        tension: `That ${seconds} pause on ${onScreen} with the strings wound up that tight. I need a drink.`,
        romance: `Whoever held on ${onScreen} for ${seconds} over that music owes me waterproof mascara.`,
        comedy: `I held it together for ${seconds} on ${onScreen}. Then that woodblock got me.`,
        none: `No score, just ${seconds} on ${onScreen}. My fridge picked a hell of a time to start humming.`
      }
    ][episode][score] : {
      tension: `That bass line under ${onScreen} had me looking for a body in the coat check.`,
      romance: `Put those strings under ${onScreen} and even I’m catching feelings.`,
      comedy: `The band did ${name(held)} so dirty. Play it again.`,
      none: `No music to tell me how to feel about ${onScreen}. Rude. I have six feelings.`
    }[score]

    let headline = spin(`${star} Lands in the Hot Seat`, `A Moment With ${star}`,
      `${star} Steals the Show`, `What Is ${star} Holding Back?`)
    let take = spin(
      `I’d pay to see the look on ${star}’s face when this airs.`,
      `For a second I forgot there were cameras around ${star}.`,
      `I want ${star} at my wedding. Preferably with a microphone.`,
      `I’ve watched ${star} three times and changed sides twice.`
    )
    let mara, leo
    if (episode === 0) {
      const call = cut.findIndex(shot => shot.id === 0 || shot.id === 1)
      if (has(4) && call >= 0 && at(4) < call) {
        headline = spin('The Ex Is on Payroll', 'An Ex With a Catering Contract',
          'Something Old, Something Catered', 'Who Hired the Ex?')
        take = 'Knowing he’s catering before the drama starts is like getting the answer key with the menu.'
      } else if (has(4) && call >= 0) {
        headline = spin('The Ex Is Serving Dinner', 'Why the Ex Was Invited',
          'Would You Like an Ex With That?', 'The Guest List Has a Twist')
        take = spin('CATERING? I’d already kicked Leo out of a house I made up.',
          'Bless Cleo for explaining the catering before I picked a side.',
          'I was expecting a love triangle. We got a dinner service.',
          'Okay, he’s catering. I still want to know who else knew.')
      } else if (has(0) && has(1)) {
        headline = spin('Leo Called the Ex', 'Mara Asks, Leo Answers',
          'Dial E for Ex', 'Why Did Leo Make That Call?')
        take = at(0) < at(1)
          ? '“I called him, yes.” Leo, I put more emotion into canceling a dental appointment.'
          : 'We heard the confession before the question. I was picturing a much worse phone call.'
      } else if (has(0)) {
        headline = spin('An Ex on the Guest List', 'Mara Wants an Answer',
          'Plus One, Minus One Groom?', 'Who Invited the Ex?')
        take = 'Imagine doing a seating chart and having to add a column for romantic history.'
      } else if (has(8)) {
        headline = spin('Mara Draws the Line', 'Mara Asked for One Night',
          'One Night. Was That So Hard?', 'Who Was Mara Trying to Avoid?')
        take = '“One night” is a pretty small ask when it’s your own wedding.'
      } else if (has(6)) {
        headline = spin('Best Man, Worst Secret Keeper', 'Dev Gave His Word',
          'Dev and the Very Public Secret', 'Who Swore Dev to Secrecy?')
        take = 'Dev announcing a vow of secrecy to a camera crew is why I have trust issues.'
      }
      if (last.id === 9 && (angle === 'comic' || call < 0)) {
        headline = 'Till Deposit Do Us Part'
        take = 'Dev ending on the deposit. Finally, a wedding show about the real stakes.'
      }
      if (has(8)) {
        mara = 'I meant it when I said one night. I wanted to be the bride for five minutes.'
      } else if (has(7)) {
        mara = at(7) === 0
          ? 'Opening on my glass makes it look like I called this meeting.'
          : 'I raise one glass and apparently I approve of everything that came before it.'
      }
      if (has(1) && !has(4)) {
        leo = 'You kept “I called him” and cut the part where he’s the caterer. My phone is melting.'
      } else if (has(0) && has(5) && !has(1)) {
        leo = 'I did answer her. You’ve turned me into a still life.'
      } else if (has(1) && at(4) > at(1) + 1) {
        leo = 'Could we move “He’s catering” a little closer to “I called him” before my family sees this?'
      } else if (last.id === 9) {
        leo = 'Dev gets the last word and it’s about the deposit. Fair.'
      }
    } else if (episode === 1) {
      const week = lineAt(/give them a week/i)
      const villa = lineAt(/in my villa/i)
      const forever = lineAt(/deserve forever/i)
      const splice = lineAt(/cut the tape/i)
      if (week >= 0 && villa >= 0) {
        headline = spin('A Honeymoon Hiding in a Threat', 'The Missing Middle of the Toast',
          'A Week With a Very Good View', 'Who Left Out the Villa?')
        take = villa < week
          ? 'Hearing about the villa first saved me from writing a very angry paragraph.'
          : '“I give them a week” meant a free week in a VILLA? I owe somebody a handwritten apology.'
        mara = 'Thank you for keeping “in my villa.” Three words just saved me sixty phone calls.'
        if (forever > villa && villa > week) leo = 'A week, a villa, forever. That’s the toast I remember.'
      } else if (week >= 0) {
        headline = spin('Seven Days to Splitsville?', 'The Toast That Stopped at a Week',
          'A Marriage With a Sell-By Date', 'What Comes After “A Week”?')
        take = forever >= 0
          ? 'A week or forever? There’s a fairly important bit missing between those two estimates.'
          : '“I give them a week.” I’ve had the same bunch of supermarket flowers longer than that.'
        mara = 'You stopped at “a week” too. Please let the man finish his sentence.'
        if (forever >= 0) leo = 'There’s a whole holiday between “a week” and “forever.” You left it on the tape.'
      } else if (villa >= 0) {
        headline = spin('Who’s Paying for Paradise?', 'A Villa on the House',
          'Does the Villa Take Plus-Ones?', 'Whose Villa Is This?')
        take = 'I heard “villa” and “on the house.” My only remaining question is the check-in time.'
      } else if (splice >= 0) {
        headline = spin('Dev Confesses to Cutting the Tape', 'Why Dev Shortened the Tape',
          'Four Hours? Give Dev a Medal', 'What Did Dev Cut?')
        take = 'Four HOURS? Whatever Dev cut, I’d like to thank him on behalf of everyone with a bedtime.'
        leo = 'Dev volunteered to edit one wedding video. You’re giving him a whole career.'
      } else if (forever >= 0) {
        headline = 'The Promise of Forever'
        take = 'I’m tearing up at “they deserve forever” and I don’t even have the start of the sentence.'
      } else if (lineAt(/tape of my ex/i) >= 0) {
        headline = 'The Ex Is Back on Tape'
        take = 'The second someone brings out a tape of an ex, my chair gets six inches closer.'
      }
    } else if (episode === 2) {
      const cancel = lineAt(/calling it off/i)
      const special = lineAt(/TV special/i)
      const vow = lineAt(/off camera/i)
      const season = lineAt(/second season/i)
      if (cancel >= 0 && special >= 0) {
        headline = spin('Mara Pulls the Plug on Prime Time', 'The Wedding Is Still On',
          'Save the Date, Lose the Cameras', 'Is This the End of the Show?')
        take = special < cancel
          ? 'I already knew she meant the TV special and I STILL gasped at “I’m calling it off.”'
          : 'Between “I’m calling it off” and “the TV special” I aged enough to renew my own vows.'
        mara = 'You left in what I was calling off. My mother can take the shoes back out of the box.'
      } else if (cancel >= 0) {
        headline = spin('Mara Drops a Bomb at Dinner', 'Mara Draws the Line',
          'Can We Return the Napkins?', 'What Exactly Is Mara Calling Off?')
        take = '“I’m calling it off.” What’s “it”? I’m holding a blender and a gift receipt here.'
        mara = 'You cut the part where I say what I’m canceling. Now my mother wants to return her shoes.'
      } else if (special >= 0) {
        headline = 'The Cameras Lose Their Invitation'
        take = 'Mara drew the line at a TV special. Has anyone told the camera that’s still rolling?'
      } else if (vow >= 0) {
        headline = spin('Leo Wants the Cameras Gone', 'A Private Vow in Public',
          'For Better or for Prime Time', 'Will Leo Get His Private Life?')
        take = '“A life with you, off camera” might be the best vow anyone’s made on this show.'
      } else if (season >= 0) {
        headline = 'The Offer of a Second Season'
        take = 'A second season before the first dance? Whoever’s selling this show works fast.'
      }
      if (vow >= 0) leo = 'I asked for a private life on television. I did walk into that one.'
      if (/eat the cake/i.test(last.line)) {
        if (angle === 'comic') headline = 'Dev Asks the Only Question That Matters'
        take = vow >= 0
          ? 'Leo wants privacy. Dev wants cake. I support both men.'
          : 'Dev asking about the cake at the very end. Finally, my representative at this table.'
      }
    }

    // The couple can set the record straight about the reaction the editor used.
    const look = pair && !pair[1].line ? pair[1] : !focus.line ? focus : null
    if (look) {
      const why = look.context
      if (episode === 0 && look.id === 2) mara = 'Cleo was laughing at the waiter. Please give that man his screen credit.'
      if (/\bmoth\b/i.test(why)) mara = 'Dev was watching a moth circle a candle. He’s getting framed by an insect.'
      if (/ice bucket/i.test(why)) leo = 'I was waiting for the ice bucket. Apparently that’s my guilty face.'
      if (/water for gin/i.test(why)) leo = 'Dev thought there was gin in his water. Your timing makes that sip look lethal.'
      if (/clock above/i.test(why)) leo = 'Cleo was checking the clock. Please stop asking if she’d started a countdown.'
      if (/lens behind/i.test(why)) mara = 'That glare was for the camera in the flowers. It seems to have taken it personally.'
      if (/counts the glasses/i.test(why)) leo = 'I was counting glasses. You made it look like I was calculating our odds.'
      if (/sugar dog/i.test(why)) leo = 'Cleo was smiling at a tiny sugar dog on the cake. That detail feels important.'
      if (/another take/i.test(why)) leo = 'I looked over because the director wanted another take. I’d now like one too.'
      if (/microphone is on/i.test(why)) leo = 'Dev was checking his mic. I’ll tell him his silence came through beautifully.'
      if (/boom operator/i.test(why)) mara = 'That toast was for the boom operator. The man held his arms up all night.'
    }

    if (angle === 'scandal' && !focus.line) {
      headline = ({
        'side-eye': episode === 1 ? `${star} Can’t Hide That Look` : `${star}’s Side-Eye Says Too Much`,
        'glance away': `${star} Looks Away at the Worst Moment`,
        'laugh': `${star} Laughs at the Worst Moment`,
        'raised glass': `${star} Raises a Glass to Trouble`,
        'silence': `${star}’s Silence Speaks Volumes`,
        'spit take': `What Made ${star} Choke?`,
        'smile': `What’s So Funny, ${star}?`
      })[gesture(focus)] || `All Eyes on ${star} After That Look`
    }
    if (angle === 'comic' && !focus.line && focus.mood === 'laugh' && last.mood !== 'deadpan') {
      headline = gesture(focus) === 'spit take' ? `${star} Loses a Fight With a Drink`
        : gesture(focus) === 'smile' ? `${star} Can Barely Keep a Straight Face` : `${star} Gets the Last Laugh`
    }
    if (!featured.length) {
      take = `We end on ${name(last)} and never see ${names[target]}’s face? I want the other camera.`
    }
    function message(who) {
      const mine = cut.filter(shot => shot.who === who)
      if (!mine.length) return [
        ['I wore red to my own wedding and you still managed to miss me.',
          'I’ve just watched my own wedding as a guest. Strange feeling.'],
        ['I have a whole version of this story. Call me when you’re ready for it.',
          'If you’re wondering who’s just out of frame in a perfectly good suit, hi.'],
        ['Lovely finale. Who’s the bride?', 'I watched the finale with everyone else. Good seats, though.']
      ][episode][who]
      if (held.who === who && held.pause > 0) return who === 0
        ? `You left the camera on me for ${seconds}. I could feel everybody reading my mind.`
        : `My family has already turned that ${seconds} pause into a looping GIF.`
      const shot = mine.find(shot => !shot.line) || mine[0]
      if (!shot.line) return who === 0
        ? `You let my ${gesture(shot)} speak for me. ${spin('Do I get an appeal?', 'That felt right.', 'Do I get a writing credit?', 'What did you hear?')}`
        : `You gave my ${gesture(shot)} more attention than the suit. I had three fittings.`
      if (who === 0) return spin(
        `I said ${quote(shot)} and now everybody at dinner has a theory.`,
        `Thank you for keeping ${quote(shot)} in. That mattered to me.`,
        `I didn’t know ${quote(shot)} was my big comedy debut.`,
        `You made ${quote(shot)} sound like the first clue in a treasure hunt.`
      )
      return {
        tension: `I said ${quote(shot)} and the music put me on trial.`,
        romance: `The music makes ${quote(shot)} sound a lot smoother than it felt.`,
        comedy: `I was completely serious about ${quote(shot)} Glad the band enjoyed it.`,
        none: `Hearing myself say ${quote(shot)} with no music is a very personal experience.`
      }[score]
    }
    return result(headline, [take, replay, sound], mara || message(0), leo || message(1))
  }
}
