'use strict';

const Afterlight = (() => {
  const steps = [
    {
      objective:'Use the chart compass.',
      hint:'Start at the centre of the rings. North is up and east is right. Only the five named stars count.'
    },
    {
      objective:'Match the coordinates.',
      hint:'Use the arrows below the chart to change fields. Watch the hours and minutes just under the field name.'
    },
    {objective:'Compare the field names.'}
  ];

  const routes = [
    [
      {
        signal:{field:'Lark', at:842, min:25, max:55, filter:'wide', code:'00110'},
        message:'A damp admission ticket is pinned to a star northwest of centre on a pocket sky chart.',
        clue:'Look between N and W on the chart. The pin goes through the only named star in the upper left quarter.',
        title:'Admit one',
        body:'Rain rattles on the dome. The guide starts to count out refunds. A boy folds her fingers back over the coins. “Could you show us where the stars would be?”'
      },
      {
        signal:{field:'Heron', at:421, min:58, max:82, filter:'narrow', code:'00011'},
        message:'Two rows of holes in a ticket stub. Seven in the row marked h, twenty-eight in the row marked m.',
        clue:'Each hole counts as one. Look for 07ʰ 28ᵐ to the left of the slash below the chart.',
        title:'Paper sky',
        body:'A ticket punch bites through black paper, once for each star on the chart. The guide passes both down the row. “Now put in one light you’d like to see from up here.”'
      },
      {
        signal:{field:'Rook', at:176, min:18, max:42, filter:'wide', code:'0110'},
        message:'The punch took out two letters side by side in a field name. A note says “Same letter twice.”',
        clue:'In a name four letters long, the two middle letters match.',
        hint:'Imagine laying the stub over each name. Both holes would fit neatly over a pair of round letters.',
        title:'One moving star',
        body:'They wrap the paper round a lamp. A loose flap stirs and one low star wobbles along the dome. “That’s Dad,” the boy says. “That’s just how his bike light goes.”'
      }
    ],
    [
      {
        signal:{field:'Heron', at:528, min:42, max:78, filter:'narrow', code:'11001'},
        message:'A seed packet holds a tiny sky chart. A brown thumbprint covers the star south and east of centre.',
        clue:'Follow the rim from E down to S. Look for the named star in that lower right quarter.',
        title:'First frost',
        body:'A spoon scrapes potting soil into a cracked mug. Beside the first frost date in the ridge log someone has drawn a tomato, life size. Up here that’s an ambitious drawing.'
      },
      {
        signal:{field:'Kite', at:694, min:16, max:44, filter:'wide', code:'01001'},
        message:'Someone cut tally marks into a wooden plant label. Nineteen for hours and six for minutes.',
        clue:'Read the tallies as 19ʰ 06ᵐ. Match both numbers in the first half of a field’s coordinates.',
        title:'A new duty',
        body:'A paintbrush strokes the first yellow flower. No insects have found the windowsill, so the watch rota has a new column. At each change of shift somebody signs in as the bee.'
      },
      {
        signal:{field:'Wren', at:876, min:63, max:87, filter:'narrow', code:'00010001'},
        message:'Four letters on the seed envelope. A water stain has spared only the final N.',
        clue:'Two field names end in N. Cross off the one with five letters.',
        hint:'Heron ends in N, but there’s only room for three letters before the N on the envelope.',
        title:'Eight portions',
        body:'The cook cuts the one ripe tomato into eight. Seven forks tap the same saucer. The last wedge goes under an upturned cup with a note. “For the bee on nights.”'
      }
    ],
    [
      {
        signal:{field:'Kite', at:135, min:30, max:60, filter:'wide', code:'10001'},
        message:'A brass sky chart. Run a finger southwest from the hub, past three rings, to a raised star.',
        clue:'Look between W and S, in the lower left. Skip the star tucked inside the smallest ring.',
        title:'A special order',
        body:'A letter unfolds in the machine shop. The old sky guide misses the ridge. “Send me the winter sky,” he writes. “Something I can read with my fingers.”'
      },
      {
        signal:{field:'Lark', at:378, min:52, max:78, filter:'narrow', code:'10110'},
        message:'A pair of brass stamps in a tray. The one in the hours slot reads 20. The minutes stamp reads 43.',
        clue:'Fit the stamps together in order. The first pair of numbers under the field name should read 20ʰ 43ᵐ.',
        title:'Pin by pin',
        body:'The apprentice calls out coordinates. With each tap a star rises out of the brass. For the bright ones the machinist takes the pearl heads off her best hatpins.'
      },
      {
        signal:{field:'Heron', at:633, min:20, max:40, filter:'wide', code:'11011'},
        message:'A switch is marked OFF at one end. The other end gives the last two letters of a field name.',
        clue:'Which field name ends with the two letters that would switch the work light on?',
        hint:'Read just the last two letters of each name. You want the pair ON.',
        title:'The winter tour',
        body:'Tissue paper crackles. A fingertip traces the brass and comes to rest on a pearl. Chairs scrape closer all round the room. “Can everyone hear me? We’ll start in the north.”'
      }
    ],
    [
      {
        signal:{field:'Wren', at:534, min:55, max:85, filter:'narrow', code:'0011'},
        message:'On the porter’s chart a chess piece left a felt circle round the star northeast of the hub.',
        clue:'Look above the centre and to the right. Only one named star lies between N and E.',
        title:'White to move',
        body:'A pawn slides forward. Twelve hours later a black pawn answers. The two porters have never met. Each leaves a slip of paper with the latest move for the next shift.'
      },
      {
        signal:{field:'Rook', at:711, min:24, max:46, filter:'wide', code:'1100'},
        message:'A move written in hours and minutes. Twenty-three and twelve. A little castle in the margin.',
        clue:'Choose the field with 23ʰ 12ᵐ under its name. The castle is a second clue if you play chess.',
        title:'Mate in one',
        body:'The day porter lifts a rook. She could win now. She puts it down again and turns the last move over. On the back, in small, careful writing, “How did your exam go?”'
      },
      {
        signal:{field:'Kite', at:563, min:48, max:72, filter:'narrow', code:'001100'},
        message:'Under the board, a final pencil mark. “My field shares exactly two letters with KING.”',
        clue:'Find a name containing two different letters from K, I, N and G. They can be anywhere in the name.',
        hint:'Three field names contain K. Only one of those also has a second letter from KING.',
        title:'The early bus',
        body:'She takes the early bus. For the first time two cups share the desk. “I passed,” she says. “You could have beaten me last week.” “I know,” he says. “I wanted to hear how you did.”'
      }
    ]
  ];

  // The receiver decides when to listen. A paused route can still be read.
  const current = s => routes[s.route][s.survey];

  function channel(s) {
    const find = current(s);
    return find ? {...find.signal, name:find.title} : null;
  }

  function brief(s) {
    const find = current(s);
    if(!find) return {
      message:'All three Afterlight signals are in. The rest of the morning is yours.',
      objective:'Try another Afterlight route whenever you like.',
      clue:'Each route tells a different story in three signals.'
    };
    const {message,clue,signal} = find;
    const objective = steps[s.survey].objective+' Record the tall peak with the '+signal.filter+' filter.';
    return {message,objective,clue};
  }

  function reward(s) {
    const find = current(s);
    return find ? {title:find.title, body:find.body} : null;
  }

  function hint(s,level) {
    const c = channel(s);
    if(!c) return brief(s).objective;
    if(level===1) return current(s).hint || steps[s.survey].hint;
    if(level===2) return 'Select '+c.field+' and tune to the tall peak. Use the '+c.filter+' filter and watch the gain prompt.';
    const gain = Math.round((c.min+c.max)/2);
    return 'On '+c.field+', tune to '+Station.frequency(c.at)+' MHz. Use the '+c.filter+' filter, set gain to '+gain+' and press Record.';
  }

  return {channel,brief,reward,hint};
})();
