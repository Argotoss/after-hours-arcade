/* One press of the key takes one return. Only the printed issue supplies votes. */
window.ElectionNight = (() => {
  'use strict';
  const number = n => n.toLocaleString('en-US');
  const votes = n => number(n) + (n === 1 ? ' vote' : ' votes');
  const wires = [
    ['8.17', 'A tug sounds twice in the fog. The tally goes up in chalk on the customs shed.'],
    ['8.46', 'A woman leans out with the figures. Six more windows repeat them down the court.'],
    ['9.12', 'The last car waits at the terminus while the conductor reads the count aloud.'],
    ['9.53', 'The clerk holds the sheet to the lamp. Even the men at the back take off their hats.']
  ];
  // The scene follows the story given the largest type, whether or not it backed the winner.
  const scenes = {
    dock: [
      'A stoker folds your lead into a paper boat. Reed fishes it out of the punch bowl and reads it to the room.',
      'A deckhand hands Vale your lead at the ferry stairs. The boat leaves without him while he reads it.'
    ],
    rook: [
      'Seven women carry your lead up the steps of City Hall. Reed pins it over the washstand in her new office.',
      'The first thing under Vale’s door is your lead, damp round the edges and signed by seven courts.'
    ],
    life: [
      'A conductor punches two holes in your lead. Reed takes it as her ticket home on the last car.',
      'On the last car home, Vale finds your lead pasted over his own campaign poster.'
    ],
    council: [
      'Reed cuts your lead out with the returning officer’s scissors. She leaves it on the mayor’s desk for Monday.',
      'Vale slips your lead inside his hat. His secretary spends the walk home trying to read it.'
    ],
    wire: [
      'Reed asks to borrow our wire. Her first telegram as mayor goes to the correspondent who filed your lead.',
      'Vale sends for the editor who set your lead. The messenger finds the whole night shift asleep on the bundles.'
    ]
  };
  const skyline = `<svg class="night-sky" viewBox="0 0 760 94" preserveAspectRatio="none" aria-hidden="true">
    <g fill="currentColor">
      <path d="M0 94V74h14v-8h8V53h5v13h9v12h17L71 67l17 10v7h6v-8h13V65h5v11h15v9h12l7-6 10 5v4h21V76h4v12h22l13-5 15 8h52v3zm760 0V73h-26V59h-6v15h-17l-15-10-19 13v6h-22V66h-6v13h-23l-13-8-16 11v4h-13v-9h-5v10h-20l-7-5-13 6h-24v3h-60v3z" opacity=".35"/>
      <path id="night-pole" d="M70 94l3-80h4l3 80zm-20-70h50v4H50zm4 13h42v3H54zM53 19h4v6h-4zm10 0h4v6h-4zm20 0h4v6h-4zm10 0h4v6h-4z"/>
      <use href="#night-pole" transform="translate(760 0) scale(-1 1)"/>
    </g>
    <g fill="none" stroke="currentColor" stroke-width="1.2">
      <path d="M0 13Q28 29 55 21Q162 74 260 40M0 24Q35 41 65 21Q152 83 255 47M0 38Q25 51 58 34Q146 93 231 63"/>
      <path d="M760 6Q731 25 705 21Q614 72 500 40M760 22Q728 36 694 21Q622 78 505 47M760 35Q733 46 703 34Q633 90 529 63"/>
      <path d="M54 26l21 24 21-24m568 0 21 24 21-24"/>
    </g>
  </svg>`;
  function verdict(count) {
    if (!count.margin) return 'A tie keeps Vale in office';
    return count.winner + ' wins by ' + votes(count.margin);
  }
  function comparison(actual, other) {
    if (!other.margin) return 'the vote would have been tied. Vale would have kept City Hall on the casting vote.';
    const same = other.winner === actual.winner;
    const change = other.margin - actual.margin;
    const difference = !same || !actual.margin ? '' : change
      ? ', a margin ' + votes(Math.abs(change)) + (change > 0 ? ' wider' : ' narrower')
      : ', the very same margin';
    return other.winner + (same && actual.margin ? ' would still have won by ' : ' would have won by ') + votes(other.margin) + difference + '.';
  }
  function finishReport(paper, issue, actual) {
    const [lead, , third] = issue.items;
    const scene = scenes[lead.key][actual.winner === 'Reed' ? 0 : 1];
    const alternate = issue.result.alternate;
    const other = alternate?.length === 4 ? Wards.tally(alternate) : null;
    const [time, dispatch] = wires[3];
    paper.innerHTML = `<div class="night-slug">Court Hill · ${time} p.m. · Final return</div>
      <h3 tabindex="-1"></h3>
      <p class="night-scene"></p>
      <div class="night-proof"><b></b><span></span></div>`;
    paper.querySelector('h3').textContent = verdict(actual);
    const call = !actual.margin ? 'The casting vote goes to the incumbent. ' :
      actual.margin <= 100 ? 'The clerk adds the columns a third time. ' : dispatch + ' ';
    paper.querySelector('.night-scene').textContent = call + scene;
    paper.querySelector('.night-proof b').textContent = 'Your lead · “' + lead.title + '”';
    const note = paper.querySelector('.night-proof span');
    if (other) {
      const flipped = other.winner !== actual.winner;
      note.textContent = (flipped ? 'Your layout decided City Hall. ' : '') +
        'Had you swapped the lead with “' + third.title + '” in third place, ' + comparison(actual, other);
      if (flipped) paper.classList.add('night-decisive');
    } else {
      note.textContent = 'Third · “' + third.title + '”';
    }
  }
  function mount(container, {issue, issues = [issue], counted=0, onCount, onFinish}) {
    const wards = issue.result.wards;
    container.innerHTML = `<section class="night-office">
      <header class="night-mast">${skyline}
        <div class="night-slug">Bellweather &ensp;·&ensp; 22 October 1898</div>
        <h2 id="modal-title">Election night</h2>
      </header>
      <div class="night-body">
        <div class="night-count">
          <div class="night-reed"><span>Clara Reed<small>Reform</small></span><strong>0</strong></div>
          <div class="night-fraction"><b>0 / 4</b> wards</div>
          <div class="night-vale"><span>Gideon Vale<small>Incumbent</small></span><strong>0</strong></div>
        </div>
        <div class="night-meter" aria-hidden="true"><div></div></div>
        <div class="night-standing">Polls closed · Awaiting the first return</div>
        <table class="night-roll" aria-label="Votes by ward">
          <thead><tr><th scope="col">Ward</th><th scope="col">Reed</th><th scope="col">Vale</th><th scope="col">Margin</th></tr></thead>
          <tbody></tbody>
        </table>
        <div class="night-paper"></div>
        <div class="night-sr" role="status" aria-atomic="true"></div>
      </div>
      <footer class="night-actions">
        <button type="button" class="night-next"></button>
        <button type="button" class="night-all">Show all returns</button>
      </footer>
    </section>`;
    const get = selector => container.querySelector(selector);
    const paper = get('.night-paper');
    const next = get('.night-next');
    const all = get('.night-all');
    const body = get('.night-roll tbody');
    const meter = get('.night-meter div');
    const finish = () => {
      all.remove();
      next.textContent = 'Season honours';
      next.onclick = () => {
        if (next.isConnected && !next.disabled) {
          next.disabled = true;
          onFinish();
        }
      };
    };
    // A season finished before ward returns were recorded has only a city poll.
    if (!wards?.length) {
      get('.night-count').remove();
      get('.night-meter').remove();
      get('.night-standing').remove();
      get('.night-roll').remove();
      paper.innerHTML = '<div class="night-slug">From the archive</div><h3></h3><p></p>';
      const poll = issue.result.poll;
      get('.night-paper h3').textContent = poll > 50 ? 'Reed takes City Hall' : 'Vale keeps City Hall';
      get('.night-paper p').textContent = 'Reed ' + poll + '% · Vale ' + (100 - poll) +
        '%. This edition predates the ward returns.';
      finish();
      next.focus({preventScroll:true});
      return;
    }
    const rows = wards.map((ward, i) => {
      const row = body.insertRow();
      row.innerHTML = `<th scope="row"><small aria-hidden="true">0${i + 1}</small><span></span></th>
        <td>—</td><td>—</td><td>Pending</td>`;
      row.querySelector('span').textContent = ward.name;
      return row;
    });
    let taken = 0;
    function waiting() {
      const ward = wards[taken];
      rows[taken].classList.add('night-ready');
      rows[taken].cells[3].textContent = 'On wire';
      next.textContent = 'Read ' + ward.name + ' return';
    }
    function receive(limit) {
      if (!next.isConnected || taken >= limit) return;
      const previous = taken;
      for (; taken < limit; taken++) {
        const row = rows[taken];
        const local = Wards.tally([wards[taken]]);
        row.className = 'night-received';
        row.cells[1].textContent = number(local.reed);
        row.cells[2].textContent = number(local.vale);
        row.cells[3].textContent = local.margin ? local.winner + ' +' + number(local.margin) : 'Tie';
        if (local.margin) row.cells[3].className = local.winner === 'Reed' ? 'night-reed' : 'night-vale';
      }
      const last = wards[taken - 1];
      onCount?.(taken);
      const totals = Wards.tally(wards.slice(0, taken));
      const complete = taken === wards.length;
      const standing = complete ? number(totals.voters) + ' votes cast · Final count'
        : totals.margin ? totals.winner + ' leads by ' + votes(totals.margin) : 'The count is tied';
      get('.night-reed strong').textContent = number(totals.reed);
      get('.night-vale strong').textContent = number(totals.vale);
      get('.night-fraction b').textContent = taken + ' / ' + wards.length;
      meter.parentElement.classList.add('night-counting');
      meter.style.width = 100 * totals.reed / totals.voters + '%';
      get('.night-standing').textContent = standing;
      if (complete) {
        finishReport(paper, issue, totals);
        finish();
        paper.querySelector('h3').focus({preventScroll:true});
      } else {
        const [time, text] = wires[taken - 1];
        const movement = last.swing ? Math.abs(last.swing).toFixed(1) + ' pts to ' +
          (last.swing > 0 ? 'Reed' : 'Vale') : 'No swing';
        paper.innerHTML = `<div class="night-slug"></div><p></p><div class="night-note"></div>`;
        paper.querySelector('.night-slug').textContent = last.name + ' · ' + time + ' p.m.';
        paper.querySelector('p').textContent = text;
        paper.querySelector('.night-note').textContent = number(last.readers) + ' copies sold · ' +
          last.turnout + '% turnout · ' + movement;
        waiting();
      }
      paper.scrollIntoView({block:'nearest'});
      const received = taken - previous > 1 ? 'All returns received.' :
        last.name + '. Reed ' + number(last.reed) + ', Vale ' + number(last.voters - last.reed) + '.';
      get('.night-sr').textContent = received + ' City total. Reed ' + number(totals.reed) +
        ', Vale ' + number(totals.vale) + '. ' + standing + '. ' +
        (complete ? verdict(totals) : paper.querySelector('p').textContent);
    }
    const copies = issues.reduce((sum, printed) => sum + printed.result.copies, 0);
    paper.innerHTML = `<div class="night-slug">The Post · Telegraph office</div>
      <p>The crowd outside has gone quiet. A brass key taps against its stop. The first figures are coming through.</p>
      <div class="night-note">${number(copies)} copies sold this season</div>`;
    waiting();
    next.onclick = () => receive(taken + 1);
    all.onclick = () => receive(wards.length);
    if(counted>0)receive(counted);
    if(taken<wards.length)next.focus({preventScroll:true});
  }
  return {mount};
})();
