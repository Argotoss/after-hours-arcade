/* The drowned exchange. Each day has one frequency, even if yesterday went unanswered. */
(() => {
  'use strict';
  const band = ['exchange', 'lullaby', 'roll', 'ticket', 'seven', 'connection'];
  const frequency = day => 450 + 20 * day;

  function choice(id, label, effect, result) {
    const note = Object.entries(effect).map(([stock,n]) =>
      (n < 0 ? '−' : '+') + Math.abs(n) + ' ' + (stock === 'parts' && Math.abs(n) === 1 ? 'part' : stock)
    ).join(' · ');
    return {id, label, note, effect, result};
  }

  // Read only committed replies. A preview must never change the next transmission.
  function transmission(day, calls) {
    const heard = reply => calls.some(c => c.reply === reply);
    const id = band[day];
    switch (day) {
      case 0:
        return {id, title:'South Haven calling',
          body:'A spoon taps a china cup. Twice, then once. “South Haven exchange. Can you put me through to the last boat?” The village has been under water for thirty winters.',
          choices:[
            choice('lamp', 'Light the signal lamp', {coal:-1, spirit:1},
              'A kitchen window lights up under the ice. “Look for a little girl in a yellow coat.”'),
            choice('wire', 'Grapple the wire', {spirit:-1, parts:2},
              'We salvage two coils of copper. The tapping carries on through the bare hook.'),
            choice('float', 'Fire a flare', {parts:-1, coal:2},
              'In the red light we find a floating coal bin. A small yellow mitten is nailed to the lid.')
          ]};
      case 1:
        return {id, title:'The counting song',
          body:(heard('lamp') ? 'The girl in the yellow coat comes through.' :
            heard('wire') ? 'A child sings through the copper on deck.' :
            heard('float') ? 'The yellow mitten twitches in time to a child’s voice.' :
            'A child sings over the wireless from the last boat out of South Haven.') +
            ' “Five, six, se… se… seven.” Oars knock in their locks. “Tell Mum I got aboard.”',
          choices:[
            choice('wax', 'Cut a wax record', {parts:-1, spirit:2},
              'The cutter’s little horn plays her song back. Even the stoker joins in on eight.'),
            choice('galley', 'Ask what she can see', {coal:-1, food:3},
              '“Biscuits in a tin, tied to a spar.” Our searchlight finds the spar. The seal is good.'),
            choice('knock', 'Follow the knocking', {spirit:-1, hull:2},
              'The men go down in the freezing bilge. Between strokes they hear a loose plank and drive it home.')
          ]};
      case 2:
        return {id, title:'Eleven names',
          body:(heard('wax') ? 'Under the song on the wax we catch a second voice.' :
            heard('galley') ? 'The biscuit tin bears the stamp of the South Haven ferry.' :
            heard('knock') ? 'The oars fall still. A ferryman clears his throat.' :
            'A child sings as the last ferry out of South Haven calls in her passengers.') +
            ' A man reads eleven names, all grown folk. “No children carried.” A woman at the exchange begs him to count again.',
          choices:[
            choice('book', 'Call for the fare book', {coal:-1, parts:2},
              'The purser sends up a brassbound box on a line. We keep the fittings. Inside is a book swollen shut.'),
            choice('song', 'Relay the tune to shore', {food:-2, spirit:2},
              'Over a second supper we sing the counting song to Greywake. Someone ashore takes up the last bar.'),
            choice('bunker', 'Ask for the ferry berth', {hull:-1, coal:3},
              'An old mooring tears at our side. Under it lies a sack of steam coal and a scrap of yellow wool.')
          ]};
      case 3:
        return {id, title:'The small print',
          body:(heard('book') ? 'Steam from the kettle parts the pages of the fare book.' :
            heard('song') ? 'The singer at Greywake reads us the old ferry rules.' :
            heard('bunker') ? 'A fare ticket is sewn into the scrap of wool.' :
            'Greywake finds a ticket from the night South Haven went under.') +
            ' “Children under six travel free.” Eleven fares could mean twelve souls. A cook remembers a small hand in his pocket all the way home.',
          choices:[
            choice('cook', 'Share the cook’s recipe', {food:-2, spirit:2},
              'We make the yellow soup he fed the girl. She burnt her tongue and asked for more.'),
            choice('stove', 'Trade a stove grate', {parts:-1, food:4},
              'The cook points out his old provision buoy. We leave the grate in the net in place of four tins.'),
            choice('oakum', 'Take his caulking lesson', {coal:-2, hull:3},
              'We heat the pitch as he directs. For the first time in hours the pump stands quiet.')
          ]};
      case 4:
        return {id, title:'Seven',
          body:(heard('cook') ? '“I still burn my tongue on that soup,” says the Greywake baker.' :
            heard('song') ? 'The singer at Greywake calls again. She’s the village baker.' :
            'The baker calls from Greywake.') +
            ' “Five, six, se… se… seven.” The little girl on the last boat is thirty-five now. “Mum stayed at the exchange to call the boats in. Does she know I got away?”',
          choices:[
            choice('patch', 'Splice a private line', {parts:-1, spirit:2},
              'The baker hears her mother tapping a cup. She gets a cup of her own.'),
            choice('bread', 'Keep the baker talking', {coal:-1, food:4},
              'She gives us the combination to a pilot’s bread locker. She still knows the numbers by their tune.'),
            choice('dynamo', 'Strip the spare set', {spirit:-1, coal:2, parts:1},
              'The spare dynamo falls quiet. We bank its fire and save one last valve for the call.')
          ]};
      case 5:
        return {id, title:'The last connection',
          body:(heard('patch') ? 'Two spoons strike two cups, thirty winters apart.' :
            heard('dynamo') ? 'The last valve glows white. A spoon taps twice, then once.' :
            'A spoon taps twice, then once. The drowned exchange is calling.') +
            ' “Was my little girl aboard?” The girl, now the baker at Greywake, waits by the set. There is time for one last message.',
          choices:[
            choice('voices', 'Put her daughter through', {coal:-2, spirit:3},
              '“Mum, I got home.” A chair scrapes back. For the first time in thirty winters the operator leaves her desk.'),
            heard('wax')
              ? choice('record', 'Play the child’s record', {parts:-1, hull:2, spirit:1},
                '“Tell Mum I got aboard.” The needle lifts. A warm tide presses the sprung plates of our bow snug again.')
              : choice('cups', 'Send the taps back', {food:-1, spirit:1},
                'The baker pours tea for two. Twice, then once. “That’s my girl,” says the voice under the sea.'),
            choice('clear', 'Signal all accounted for', {spirit:-1, parts:2},
              'We send the ferry’s all-clear and reel in the cable. The baker holds the dead receiver to her ear.')
          ]};
    }
  }

  function current(s) {
    const day = Math.floor(s.turn / 3);
    if (s.ending || !band[day] || s.calls.some(c => c.id === band[day])) return null;
    return transmission(day, s.calls);
  }

  function epilogue(s) {
    const reply = id => s.calls.find(c => c.id === id)?.reply;
    switch (reply('connection')) {
      case 'voices': return 'At low tide the exchange window stands open. On the sill, where the sea has laid it, is a loaf still warm from the Greywake oven.';
      case 'record': return 'On the wax, after the child’s last word, a new voice says, “I know, love.” The baker plays it every morning before she lights the oven.';
      case 'cups': return 'At closing time the baker always sets out two cups. By morning both are empty.';
      case 'clear': return 'The line stays quiet. On the anniversary of the flood the baker takes the first loaf down to the sea and tells her mother the rest.';
    }
    if (reply('seven')) return 'The baker at Greywake takes the night watch on the wireless. Beside the key she keeps a spoon and a china cup.';
    if (reply('ticket')) return 'Someone adds a twelfth passenger to the old ferry roll. In place of a name they draw a small yellow coat.';
    if (reply('roll')) return 'In the harbour office the ferryman’s eleven names are pinned up. There is an empty line at the foot of the list.';
    if (reply('lullaby') === 'wax') return 'The wax record goes to the Greywake bakehouse. The woman at the oven knows exactly where the child will stumble.';
    if (reply('lullaby')) return 'The counting song catches on in Greywake. Even the children who have never seen the sea sing seven twice.';
    if (reply('exchange')) return 'In a locked room at Greywake the telephone rings twice, then once. The dial still says South Haven.';
    return 'All winter the drowned exchange calls for the last boat. Its number never enters the watch book.';
  }

  function dial(day, live, staged) {
    const x = 35 + 70 * day;
    const marks = Array.from({length:59}, (_,i) => {
      const px = 7 + i * 7;
      const height = i % 10 === 4 ? 14 : i % 5 === 4 ? 9 : 5;
      return `M${px} 80v${height}`;
    }).join('');
    const numbers = band.map((_,i) =>
      `<text x="${35 + 70*i}" y="108" fill="${i === day ? '#942e20' : '#283e42'}">${frequency(i)}</text>`
    ).join('');
    const lamp = !live ? '#607a79' : staged ? '#a7efba' : '#ffcc6d';
    return `<div class="cv-r-set" aria-hidden="true">
      <svg class="cv-r-speaker" viewBox="0 0 96 112">
        <circle cx="48" cy="56" r="44" fill="#162f39" stroke="#ba9963" stroke-width="2"/>
        <circle cx="48" cy="56" r="39" fill="#091e28" stroke="#071a23" stroke-width="3"/>
        <path d="M25 29h46M17 38h62M13 47h70M11 56h74M13 65h70M17 74h62M25 83h46" stroke="#385562" stroke-width="5" stroke-linecap="round"/>
        <path d="M25 27h46M17 36h62M13 45h70M11 54h74M13 63h70M17 72h62M25 81h46" stroke="#668487" stroke-linecap="round"/>
        <circle cx="48" cy="56" r="12" fill="#203a44" stroke="#bc965d"/>
        <path d="M41 56h3l2-4 3 8 2-4h4" stroke="#ebcc91" fill="none" stroke-width="1.6"/>
      </svg>
      <svg class="cv-r-glass" viewBox="0 0 420 114">
        <path d="M0 10Q104 25 218 11T420 17V0H0Z" fill="#385965" opacity=".6"/>
        <circle cx="323" cy="32" r="27" fill="#f3ce89" opacity=".24"/>
        <circle cx="323" cy="32" r="20" fill="#ffe1a0"/>
        <path d="M0 29l17-5 50 5 24-1 35 6H0ZM238 28l21-4 27 2 23 5h-71Zm68 13 31-4 27-9 56-4v17Z" fill="#d4d6bb" opacity=".52"/>
        <path d="M0 48l41-7 54 3 14-4 32 6 36-8 43 9 22-4 39 5 57-5 47-4 35 8V62H0Z" fill="#506c72"/>
        <path d="M0 55h420v25H0Z" fill="#214854"/>
        <path d="M0 58l30-13 22 13h8V42l14-25 13 25v14l23-8 16 11 19 1 14-7 20 9h12v5H0Z
          M251 64l19-9 14 7 11 1 12-9 15 6 22-3 25-11v-7h6v9l12 6 18-9 15 9v10Z" fill="#17303c"/>
        <path d="M74 25V9m-4 6h8M57 44l17-26 15 26M30 46l21 13m37-2 22-9 16 12m217-2 26-12" fill="none" stroke="#e9cb91" stroke-width="1.5"/>
        <path d="M70 52v-6a4 4 0 018 0v6ZM25 54h5v4h-5ZM108 55h6v4h-6Zm251 0h5v4h-5Zm11 0h5v4h-5Z" fill="${lamp}"/>
        <path d="M10 62h42m8 5h43m-77 5h46m20 1h21m18-10h74m-42 6h80m28-4h38m-3 6h16m19 2h41m-22-7h60" stroke="#8eb1ab" fill="none"/>
        <path d="M311 62h26m-19 3h12m-20 3h16m-7 4h16m-17 4h8M70 63h9m-7 7h5" stroke="#ffd790" fill="none"/>
        <path d="M182 60l9 6h45l8-6ZM202 54h24v7h-24ZM208 48h6v6h-6Z" fill="#0f2938"/>
        <path d="M223 57V34m-5 6h10m-37 19 32-19 17 20" fill="none" stroke="#122936" stroke-width="1.25"/>
        <path d="M203 56h5m2 0h5" stroke="#ffd289" stroke-width="2"/>
        <path d="M229 35q5 3 0 6m4-10q10 7 0 14m4-18q15 11 0 22" fill="none" stroke="${lamp}" stroke-width="1.6"/>
        <path d="M0 79h420v35H0Z" fill="#f5d894"/>
        <path d="${marks}" stroke="#3c4842" fill="none" stroke-width="1.3"/>
        <g text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="bold">${numbers}</g>
        <path d="M${x} 0v92" stroke="#fff1ce" stroke-width="4" opacity=".65"/>
        <path d="M${x} 0v92" stroke="#ad3922" stroke-width="2"/>
        <path d="M${x-6} 0h12l-6 10Zm0 80h12l-6 14Z" fill="#ad3922"/>
      </svg>
      <svg class="cv-r-knob" viewBox="0 0 96 112">
        <path d="M11 87a43 43 0 1174 0" fill="none" stroke="#d4bc8b" stroke-dasharray="1.8 5" stroke-width="5"/>
        <circle cx="48" cy="69" r="37" fill="#0b222c"/>
        <circle cx="48" cy="64" r="36" fill="#987548" stroke="#ffda91" stroke-width="2"/>
        <circle cx="48" cy="64" r="33" fill="#142d39" stroke="#0c202a" stroke-dasharray="2 2" stroke-width="5"/>
        <circle cx="48" cy="64" r="26" fill="#2c4852" stroke="#546866" stroke-width="2"/>
        <circle cx="48" cy="64" r="21" fill="none" stroke="#132e3b"/>
        <path d="M48 33v21" transform="rotate(${-110 + 44*day} 48 64)" stroke="#ffdf96" stroke-width="4" stroke-linecap="round"/>
        <circle cx="48" cy="8" r="6" fill="${lamp}" stroke="#091d25" stroke-width="2"/>
      </svg>
    </div>`;
  }

  function render(s, reply = '') {
    const watch = s.ending ? Math.max(0, s.turn - 1) : s.turn;
    const day = Math.min(band.length - 1, Math.floor(watch / 3));
    const call = current(s);
    const staged = call?.choices.find(c => c.id === reply);
    const until = (day + 1) * 3;
    const sent = s.calls.find(c => c.id === band[day]);
    const station = call || transmission(day, s.calls);
    const answer = station.choices.find(c => c.id === sent?.reply);
    const status = call ? `Through watch ${until}` : s.ending || day === band.length - 1 ?
      'End of transmission' : `Next call on watch ${until + 1}`;

    return `<section class="cv-radio" aria-label="Ship’s wireless">
      ${dial(day, !!call, !!staged)}
      <div class="cv-r-copy">
        <div class="cv-r-strip"><span>${frequency(day)} kHz · Call ${day+1} of ${band.length}</span><span>${status}</span></div>
        <h2>${station.title}</h2>
        <p>${station.body}</p>
        ${call ? `<div class="cv-r-choices" role="group" aria-label="Optional reply">
          ${call.choices.map(c =>
            `<button type="button" data-cv="reply" data-id="${c.id}" aria-pressed="${c.id === staged?.id}">
              <b>${c.label}</b><small>${c.note}</small>
            </button>`
          ).join('')}
        </div>
        <div class="cv-r-hint">${s.ashore ? 'You are listening from the harbour. Spend remaining supplies on a reply or let this call pass. Your rescue is complete.' :
          staged ? 'Reply ready. It will go out with your next order.' :
          'Reply with your next order or let the call pass. Answering takes no extra watch.'}</div>` :
        answer ? `<div class="cv-r-sent"><b>Sent · ${answer.label}</b><p>${answer.result}</p></div>` :
          `<p>${epilogue(s)}</p>`}
      </div>
    </section>`;
  }

  window.ConvoyRadio = {current, render, epilogue};
})();
