'use strict';

window.ChamberPress = (() => {
  // The chamber awards votes separately, up to the number of uncommitted seats.
  const strategies = [
    {
      id:'open', ...Chamber.media.open,
      post:'From the gallery we can finally see which hands go up.',
      star:'With every pencil poised above them, deputies stop talking freely.'
    },
    {
      id:'embargo', ...Chamber.media.embargo,
      post:'The palace asked us to hold the story. Whose name did it want kept out?',
      star:'Once the reporters left, the whips pulled their chairs together.'
    },
    {
      id:'radio', ...Chamber.media.radio,
      post:'The mills shut off their belts to hear the President over the wireless.',
      star:'The President had the microphone. The other benches had to listen.'
    }
  ];
  const labels = {press:'Press trust', house:'Parliament', workers:'Workers'};
  const strategy = id => strategies.find(item => item.id === id);
  const effects = id => ({...strategy(id)?.effects});

  // A defeated price bill leaves a different record from a price ceiling in force.
  const breadFiles = {
    0: {
      lead:'The grain train left in darkness. Someone on the platform signed for every sack.',
      reply:'The reserves went out by night train. The emergency, we are told, went with them.',
      source:'the grain dispatch', record:'the railway ledger'
    },
    1: {
      lead:'The first Veyran wheat came ashore by hand. The dock office kept the landing slip.',
      reply:'Three shiploads bought from Veyra, and now the palace asks us to pay for a sitting.',
      source:'the wheat landing', record:'the ship’s manifest'
    },
    2: {
      lead:'Ten copper a loaf, chalked on every shutter. Who carried the price order to the bakers?',
      reply:'The House fixed the price of bread. Try finding a loaf at that price this morning.',
      source:'the price ceiling vote', record:'the ten-copper order'
    },
    '-1': {
      lead:'The bread bill fell. The clerk who struck it out still has the division list.',
      reply:'The House could hardly agree on a loaf. Now it proposes to decide its own fate.',
      source:'the lost bread vote', record:'the defeated bill'
    }
  };


  // Each pair is two reporters looking at the same concession, filed while
  // the signatures are still drying. These also survive in the minutes.
  const floorCopy = {
    'deal/labor/0':[
      ['On the quay, a second count', 'The dockers brought their own tally sheet. For once the press bench will have company.'],
      ['Who watches the watchers?', 'The men who can shut Lume have just been given the seats nearest the clerk. The merchants stood up and left.']
    ],
    'deal/labor/1':[
      ['The night shift signs on', 'There is a lamp burning in the pay office for the first time since the frost. Men on the late launch can see it from the water.'],
      ['Four billion after dark', 'At this price for one night, the Treasury will be praying that dawn comes early.']
    ],
    'deal/field/0':[
      ['Seed for the valley', 'The sack a farmer emptied onto the table has been refilled. So have the seats on the rural benches.'],
      ['Who will pay the seed bill?', 'The valley has a guarantee. A Treasury clerk has gone back to the office for a fresh book.']
    ],
    'deal/field/1':[
      ['The queue changes ends', 'The first flour lorry has turned inland. In Bellor the bakers are rubbing out the delivery hour.'],
      ['Bread where the wheat grew', 'The valley stood last in line through the frost. Tonight it has the votes to change that.']
    ],
    'deal/port/0':[
      ['One key to every warehouse', 'No other importer will be allowed to bid. The gallery would like to know when the auction was held.'],
      ['Ships can sail again', 'Every wholesaler on the quay now knows who will honor a cargo receipt in the morning.']
    ],
    'deal/port/1':[
      ['The ledger is open', 'A cashier read out the first three names on the import register. One of them is on the wall behind the Speaker.'],
      ['Private accounts, public audience', 'Our correspondent counted two competitors taking down the price of every sack.']
    ],
    'deal/law/0':[
      ['An auditor at the palace', 'At the foot of the stairs the chief accountant asked for the visitor book. The porter tried to give him a pen.'],
      ['Palace offers up its books', 'Interior has begun to remove cabinets from the corridor. We are told that the carpets need cleaning.']
    ],
    'deal/law/1':[
      ['A judge for the small hours', 'The librarian has found the judge a desk and a lamp. The first case is already at the door.'],
      ['A court on credit', 'The judge is independent. The four billion needed to pay for the court comes from the party to the case.']
    ],
    'deal/guard/0':[
      ['We write from the stairs', 'Two guards are inspecting our pencils. The gentleman with the warrant has declined to let us inspect his.'],
      ['Quiet in the gallery', 'After an hour of shouting from above, the clerk can hear the roll being called.']
    ],
    'deal/guard/1':[
      ['The sentries hand back the keys', 'The last guard asked the porter to hold his place in the tram queue. The doors are open.'],
      ['An empty post', 'One garrison truck is already halfway to barracks. Our wire from the strait has gone unanswered.']
    ]
  };
  const votes = n => n === 1 ? 'one vote' : n + ' votes';
  const text = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

  // Each pair goes to print together. Only the caller can declare a final result.
  function reports({yes, threshold, evidence, outcome, actions, media, absent, lastEvent, disputed}, file) {
    const gap = threshold - yes;
    switch (outcome) {
      case 'restored':
        return [
          ['Dissolution void', `The witness from ${file.source} proved the House was already sitting when the writ arrived. ${yes} backed the challenge.`],
          ['A correction', 'We printed the seal in good faith. The clerk’s minutes now oblige us to withdraw the order on our front page.']
        ];
      case 'accord':
        return [
          ['The House is back', `By ${votes(yes)}, the benches have agreed to restore Parliament. The porter has unlocked the public entrance.`],
          ['A costly accord', `${yes} names on the settlement put the House back in business. We shall print the price of each promise as it falls due.`]
        ];
      case 'truce':
        return [
          ['Thirty days for the House', `A truce backed by ${votes(yes)} keeps Parliament sitting. A coat on every bench marks the spot for tomorrow.`],
          ['A stay of execution', 'Only a temporary truce. The dissolution order goes back into its envelope, with the seal still on it.']
        ];
      case 'dissolved':
        return [
          ['Parliament dissolved', `The count stopped at ${yes}. ${evidence ? 'Even the bread witness could not save the sitting.' : 'The clerk closed the roll and took the bell away.'}`],
          ['The seal stands', 'A caretaker committee has recalled the deputies. This time the palace must knock before it enters.']
        ];
      case 'decree':
        return [
          ['A signature ends debate', `The President kept Parliament sitting by decree. With ${yes} in favor, the guards locked the deputies inside.`],
          ['Palace takes command', 'One order at last. Across the street the Post has sent a blank front page down to the presses.']
        ];
    }

    if (lastEvent?.startsWith('proof/')&&!evidence) {
      return [
        ['Exhibit struck from the record', 'The clerk has drawn a red line through the proffered exhibit. The witness is still on the steps.'],
        ['Another slip of paper', disputed ? 'We have had to stop the press to pull a claim the palace could not prove. The correction will run above the fold.' : 'The palace would do well to read its own files before it opens them to the public.']
      ];
    }
    if (absent) {
      return [
        [`${absent} leave the presidential bench`, `The missing deputies have left their coats in the lobby. With ${yes} now in favor, the whip has gone out to speak to them.`],
        ['An empty row at the front', `The President has won over the opposition and lost ${absent} votes at home. A witness from ${file.source} might recover them.`]
      ];
    }
    if (Object.hasOwn(floorCopy,lastEvent)) {
      const [[lead,first],[reply,second]]=floorCopy[lastEvent];
      const prospect=yes>=threshold?(evidence?'The witness now has a majority.':'An accord can pass.'):
        yes>=51?'A truce is possible.':votes(51-yes)+' still needed for a majority.';
      return [[lead,first+' '+yes+' now in favor.'],[reply,second+' '+prospect]];
    }
    if(lastEvent?.startsWith('drop/')){
      const name=Chamber.member(lastEvent.split('/')[1]).name;
      return [
        ['The clerk draws a line', `The ${name} pledge is struck from the minutes. The clerk counts ${yes} supporters on the remaining benches.`],
        ['An eraser for every promise', 'The palace has recovered its bargaining power. It cannot get back the time it took to make the offer.']
      ];
    }
    if(lastEvent?.startsWith('rule/')){
      return [
        ['The front bench fills again', 'The Speaker has put the settlement on the record. A few coats have come back in from the lobby.'],
        ['The price of return', `There are ${yes} now on the government side. The concession to its own deputies will stand whatever happens at the vote.`]
      ];
    }
    if (evidence) {
      return [
        [yes >= 51 ? 'A majority can void the order' : 'A witness comes forward',
          `A witness from ${file.source} puts the writ after the opening bell. ${yes >= 51 ? `With ${yes} in favor, the House can prove it invalid.` : `The challenge needs ${votes(51 - yes)} more.`}`],
        [yes >= 51 ? 'The seal on trial' : 'A clock against a seal',
          yes >= 51 ? 'The majority trusts a witness. We ask the clerk to print the minutes before we retract a word.' : `We have seen ${file.record}. Will 51 deputies stake their seats on one account?`]
      ];
    }
    if (gap <= 0) {
      return [
        ['Accord in reach', `${yes} deputies stand ready to restore Parliament. The clerk has laid a clean sheet across the disputed order.`],
        ['Who will sign first?', `The whips have their ${threshold}. Until the settlement is made, we stand by the dissolution.`]
      ];
    }
    if (!actions && !media) {
      return [
        ['The clerk calls the roll', file.lead],
        ['The seal sends them home', file.reply]
      ];
    }
    if (yes >= 51) {
      return [
        [gap === 1 ? 'One short of an accord' : 'A truce within reach',
          `${yes} votes can hold the benches for now. A witness from ${file.source} could turn that majority into a challenge.`],
        ['A majority buys time', `The House still needs ${votes(gap)} for an accord. A truce would leave the order hanging over every seat.`]
      ];
    }
    return [
      [yes === 50 ? 'One more for a truce' : `${yes} rally to the House`,
        `The whips need ${votes(51 - yes)} more to hold the floor. A lead survives in ${file.record}.`],
      [yes === 50 ? 'Half a House is no majority' : 'Dissolution still stands',
        `The clerk counts ${yes}. Even a bare majority could only stay the order without a witness. An accord takes ${threshold}.`]
    ];
  }

  function clipping(rival, date, order, [headline, copy], comment) {
    const name = rival ? 'The Orra Star' : 'The Bellor Post';
    return `<article class="cp-cut ${rival ? 'cp-star' : 'cp-post'}" aria-label="${name}">
      <div class="cp-name">${rival ? '<span aria-hidden="true">★</span> ' : ''}${name}</div>
      <div class="cp-folio"><span>${date}</span><span>${rival ? 3 : 5} copper</span></div>
      <div class="cp-order">${order}</div>
      <h3 class="cp-title">${text(headline)}</h3>
      <p class="cp-copy">${text(copy)}</p>
      ${comment ? `<p class="cp-comment">${text(comment)}</p>` : ''}
    </article>`;
  }

  function interventions({left, seats, absent}) {
    if(left===0)return '<p class="cp-guide">The last meeting is over. Call the vote to release the final editions.</p>';
    return `<div class="cp-intervene" role="group" aria-label="Choose one press intervention">
      <div class="cp-guide"><strong>Choose once</strong> Costs one meeting. Only uncommitted seats can switch.</div>
      <div class="cp-options">${strategies.map(item => {
        const gain=Math.min(item.votes,100-seats-absent);
        const changes = Object.entries(item.effects).map(([key, n]) =>
          `<span>${labels[key]} <b>${n > 0 ? '+' : '−'}${Math.abs(n)}</b></span>`).join('');
        return `<button type="button" class="cp-action" data-media="${item.id}">
          <strong>${item.label}</strong><span class="cp-gain">+${gain} ${gain===1?'vote':'votes'}</span>
          <span class="cp-changes">${changes}</span>
        </button>`;
      }).join('')}</div>
    </div>`;
  }

  function wire({yes, blocs, actions, last}) {
    const holdout = blocs.reduce((best, bloc) => {
      const remaining = bloc.id==='core'?0:bloc.seats-bloc.support-(bloc.swing||0);
      return remaining > best.remaining ? {name:bloc.name, remaining} : best;
    }, {remaining:0});
    const news = last ? `Latest · ${last}` : `Morning edition · ${actions + 1}`;
    return `<div class="cp-wire">
      <span>${text(news)}</span>
      <span><b>${text(yes)} in favor</b>${holdout.remaining ? ` · Largest holdout · ${text(holdout.name)} (${text(holdout.remaining)})` : ''}</span>
    </div>`;
  }

  function render(ctx) {
    const date = ['Spring','Summer','Autumn','Winter'][ctx.turn % 4] + ' ' + (1961 + Math.floor(ctx.turn / 4));
    const [post, star] = reports(ctx, breadFiles[ctx.bread] || breadFiles[-1]);
    const media = strategy(ctx.media);
    return `<section class="cp-press" aria-label="The rival morning papers">
      <style>${styles}</style>
      <div class="cp-sheets">
        ${clipping(false, date, ctx.outcome === 'decree' ? 'Page two' : ctx.outcome ? 'Final edition' : '“Parliament shall sit”', post, media?.post)}
        ${clipping(true, date, ctx.outcome ? 'Final edition' : '“Parliament is dissolved”', star, media?.star)}
      </div>
      ${ctx.outcome ? '' : wire(ctx)}
      ${ctx.media || ctx.outcome || ctx.readOnly ? '' : interventions(ctx)}
    </section>`;
  }

  const styles = `
    .cp-press {
      --cp-ink:#173b36; --cp-rust:#923824; --cp-rule:#a99268; --cp-paper:#f6ecd2;
      --cp-sans:"Helvetica Neue",Arial,sans-serif;
      container:cp-press / inline-size; width:100%; min-width:0;
      color:var(--cp-ink); font:16px/1.35 Georgia,"Times New Roman",serif;
      text-align:left; overflow-wrap:anywhere;
    }
    .cp-press * { box-sizing:border-box }
    .cp-press .cp-sheets,.cp-press .cp-options {
      display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:clamp(9px,2cqi,18px);
    }
    .cp-press .cp-cut {
      --cp-print:var(--cp-ink); min-width:0; margin:0; padding:clamp(9px,2cqi,17px);
      display:flex; flex-direction:column; border:1px solid #977b4f80;
      background:linear-gradient(112deg,#fff9e885,transparent 58%,#ab743115),
        radial-gradient(#5238150c .7px,transparent .9px) 0 0/3px 3px,var(--cp-paper);
      box-shadow:0 2px 0 #c6b28a,0 4px 5px #34190422;
    }
    .cp-press .cp-star { --cp-print:var(--cp-rust); --cp-paper:#f3e2be }
    .cp-press .cp-name {
      font:900 clamp(21px,5.6cqi,40px)/1.1 "Times New Roman",serif; color:var(--cp-print);
      text-align:center; letter-spacing:-.06em; border-top:3px solid; padding:4px 0;
    }
    .cp-press .cp-star .cp-name {
      font:bold clamp(16px,4.1cqi,30px)/1.1 var(--cp-sans); letter-spacing:-.045em;
      text-transform:uppercase; color:var(--cp-paper); background:var(--cp-print);
      border-color:var(--cp-print); padding:clamp(6.7px,.825cqi + 4px,9.5px) 0;
    }
    .cp-press .cp-folio,.cp-press .cp-wire {
      display:flex; align-items:baseline; flex-wrap:wrap; justify-content:space-between; gap:3px 6px;
      border-top:1px solid; border-bottom:3px double; padding:4px 0;
      font:bold clamp(10px,2.1cqi,12px)/1.2 "Courier New",monospace;
    }
    .cp-press .cp-order {
      padding:7px 0 5px; text-align:center; font:bold italic clamp(14px,3.3cqi,19px)/1.15 Georgia,serif;
      color:var(--cp-print); border-bottom:1px solid var(--cp-rule); text-wrap:balance;
    }
    .cp-press .cp-title {
      font:bold clamp(20px,4.7cqi,32px)/1.03 Georgia,serif; letter-spacing:-.035em;
      text-wrap:balance; margin:9px 0 5px; color:var(--cp-print);
    }
    .cp-press .cp-copy,.cp-press .cp-comment {
      font:clamp(14px,2.8cqi,17px)/1.34 Georgia,serif; margin:0; text-wrap:pretty;
    }
    .cp-press .cp-copy { flex:1 }
    .cp-press .cp-comment {
      font-style:italic; color:var(--cp-print); border-top:1px dashed var(--cp-rule); margin-top:8px; padding-top:6px;
    }
    .cp-press .cp-wire {
      margin-top:10px; padding:6px 0; border-top:0; border-color:var(--cp-rule);
      font:13px/1.3 var(--cp-sans);
    }
    .cp-press .cp-wire b,.cp-press .cp-guide strong { color:var(--cp-rust) }
    .cp-press .cp-guide { margin:11px 0 7px; font:13px/1.35 var(--cp-sans) }
    .cp-press .cp-guide strong { margin-right:5px; text-transform:uppercase; letter-spacing:.06em; font-size:12px }
    .cp-press .cp-options { grid-template-columns:repeat(3,minmax(0,1fr)); gap:clamp(6px,1.3cqi,12px) }
    .cp-press .cp-action {
      cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:5px;
      background:#fff8e4a6; border:1px solid var(--cp-ink); border-bottom-width:3px; border-radius:2px;
      text-align:center; color:var(--cp-ink); padding:9px 4px; font:clamp(15px,3cqi,18px)/1.1 Georgia,serif;
    }
    .cp-press .cp-action * { pointer-events:none }
    .cp-press .cp-action strong { flex:1; text-wrap:balance }
    .cp-press .cp-gain { color:var(--cp-rust); font:bold 14px/1.2 "Courier New",monospace }
    .cp-press .cp-changes {
      display:flex; flex-wrap:wrap; gap:2px 9px; justify-content:center;
      border-top:1px solid #a9926880; width:95%; padding-top:5px; font:13px/1.25 var(--cp-sans);
    }
    .cp-press .cp-changes span { white-space:nowrap }
    .cp-press .cp-action:is(:hover,:focus-visible) { background:var(--cp-ink); color:#fff9e4 }
    .cp-press .cp-action:is(:hover,:focus-visible) .cp-gain { color:#ffda99 }
    .cp-press .cp-action:focus-visible { outline:3px solid var(--cp-rust); outline-offset:2px }
    @container cp-press (max-width:375px) {
      .cp-press .cp-sheets,.cp-press .cp-options { grid-template-columns:1fr }
      .cp-press .cp-name { font-size:28px }
      .cp-press .cp-star .cp-name { font-size:21px }
      .cp-press .cp-action { display:grid; grid-template-columns:1fr auto; text-align:left; padding:9px }
      .cp-press .cp-changes { grid-column:1/-1; justify-content:start; width:100% }
    }`;

  function editions(ctx){
    const [post,star]=reports(ctx,breadFiles[ctx.bread]||breadFiles[-1]);
    return {post,star};
  }
  return {render, effects, editions};
})();
