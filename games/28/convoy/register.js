/* Fragments kept with the passenger roll. Only the watch book supplies the dates. */
(() => {
  'use strict';
  const voices = {
    lark: {
      speaker: 'Kit, the postman’s son',
      waiting: ['Can you see my stocking from there?', 'Kit has one cold foot. He waves a red wool stocking from the chart house while his father ties the mail into a sail.'],
      aboard: ['Can we fly it from your mast?', 'Kit’s father dries the letters one by one. The red stocking goes up the halyard, still dripping.'],
      ashore: ['Look, Dad. They’re waving back!', 'All along the quay, the children of Greywake have pulled off a stocking. Kit answers with his own.'],
      lost: ['I can wave with my other arm.', 'The light on Lark goes out. Beside Kit’s name the signalman has drawn a little red stocking.'],
      unreached: ['I’ll keep waving till you get here.', 'The search ends before we can take Kit and his father off the mail packet. The letters stay in the sail.'],
      atSea: ['Dad, can they see it from the shore?', 'At the last watch Kit’s red stocking still flew above the cutter. His father had the mail ready to land.']
    },
    moth: {
      speaker: 'Nell, deckhand',
      waiting: ['I promised my boy a fish that keeps.', 'Nell has carved a haddock from the handle of a broken oar. It needs one more eye.'],
      aboard: ['Spare a button? Just a little one.', 'Nell sews a brass button to her wooden haddock. Now it can see on both sides.'],
      ashore: ['Hear that? He says it’s a whale.', 'Nell’s boy takes his wooden fish straight to the horse trough. The two of them sail it till dark.'],
      lost: ['I’ll cut his initials under the fin.', 'The trawler falls silent. At Greywake, Nell’s boy waits with a tin of blue paint for the fish she promised.'],
      unreached: ['Tell my boy I’ve made his fish.', 'We never got Nell off the trawler. She still had the little haddock in her oilskin pocket.'],
      atSea: ['It might beat us home, you know.', 'Nell tied a scrap of sail to the wooden fish and set it afloat. The book has no landing date for either of them.']
    },
    mercy: {
      speaker: 'Ada, ward nurse',
      waiting: ['The man in bed four says he can row.', 'By the light of her brass lamp, Ada shows the old pilot his two bandaged hands. He offers to steer.'],
      aboard: ['He’s asking for the racing page. Good sign.', 'Ada hangs her ward lamp over the pilot’s bunk and turns the pages for him.'],
      ashore: ['He slept through every last bell.', 'In Greywake hospital the old pilot wakes and takes the lamp from Ada. It’s her turn to sleep.'],
      lost: ['I’ve turned the wick up. Look again.', 'The last light on Mercy slips out of sight. The keeper leaves two beds made up for Ada and the pilot.'],
      unreached: ['I’ll put my lamp in the porthole.', 'We close the book with Ada and her patients still out beyond the last marker.'],
      atSea: ['Keep your eyes on me, old love.', 'When the search ended, Ada was still holding the lamp over the pilot’s bunk. Neither reached the ward at Greywake.']
    }
  };

  // A davit fitted after mooring does not lift anyone until the next arrival.
  function passage(orders, id) {
    let at = 'home', davits = false;
    for (const [i, {action}] of orders.entries()) {
      if (action === 'fit/davit') davits = true;
      if (action.startsWith('sail/')) at = action.slice(5);
      if (at === id && (action === 'rescue' || (davits && action === 'sail/'+id))) {
        const landing = orders.findIndex((o, j) => j > i && o.action === 'sail/home');
        return {lift:i+1, landed:landing+1, method:action === 'rescue' ? 'Taken off alongside' : 'Lifted by davits'};
      }
    }
  }

  function entry(s, id) {
    const {count, due} = window.Convoy.crews[id];
    const state = s.home.includes(id) ? 'ashore' : s.tow.includes(id) ? (s.ending ? 'atSea' : 'aboard') :
      s.lost.includes(id) ? 'lost' : s.ending ? 'unreached' : 'waiting';
    const trip = (state === 'ashore' || state === 'aboard' || state === 'atSea') && passage(s.orders || [],id);
    const status = {
      waiting: 'Waiting · lift by watch '+due,
      aboard: 'Aboard',
      ashore: 'Ashore at Greywake',
      lost: 'Signal lost · watch '+due,
      unreached: 'Waiting when search ended',
      atSea: 'Aboard when search ended'
    }[state];
    const [quote, story] = voices[id][state];
    const record = trip ? trip.method+' on watch '+trip.lift+
      (state === 'ashore' && trip.landed ? ' · Landed on watch '+trip.landed : '') : '';
    return `<details class="cv-leaf cv-leaf-${state}">
      <summary>
        <svg class="cv-keepsake" viewBox="0 0 88 72" width="88" height="72" aria-hidden="true" focusable="false"
          fill="none" stroke="#283e43" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${art[id]}</svg>
        <span class="cv-leaf-copy">
          <span class="cv-leaf-head"><span><b>${window.Convoy.port(id).name}</b> · ${count} people</span>
            <span class="cv-leaf-status">${status}</span></span>
          <i>“${quote}”</i>
        </span>
      </summary>
      <div class="cv-leaf-note">
        <b>${voices[id].speaker}</b>
        <p>${story}</p>
        ${record ? '<small>'+record+'</small>' : ''}
      </div>
    </details>`;
  }

  window.ConvoyRegister = s => `<section class="cv-register">
    <h3>Passenger register</h3>
    ${Object.keys(voices).map(id => entry(s,id)).join('')}
  </section>`;

  const art = {
    lark: `
      <path d="M12 61l37-1m-28 4 41-1m-17 4 13-1" stroke="#ad8e61" stroke-width="1.2"/>
      <g transform="rotate(-13 36 37)">
        <path fill="#d0a76a" d="M7 22l54-2 2 34-56 2z"/>
        <path fill="#f3d9a1" d="M6 19l54-1 1 34-55 1z"/>
        <path d="M7 52l23-21m10 3 19 16" stroke="#9e7547" stroke-width="1.3"/>
        <path fill="#fff0c8" d="M6 19l26 22q2 2 5-1l23-22z"/>
        <path d="M12 21l17 14m-20 9 2-2m-2 6 6-6" stroke="#c79b61" stroke-width="1.2"/>
        <path fill="#b4432c" d="M31 34l5-1 4 3-1 6-5 2-5-3v-4z"/>
        <path d="M32 38q2-4 5-1" stroke="#f4975b" stroke-width="1.4"/>
      </g>
      <path fill="#b43d2d" d="M53 12l20 5-7 25q4 8-3 12L43 64C29 70 23 54 34 49l13-6z"/>
      <path fill="#872e26" stroke="none" d="M69 20l-7 23q4 7-5 11L35 64q6 2 13-3l15-8q6-3 2-11l7-21z"/>
      <path fill="#ebc28b" d="M32 50q9 2 10 14c-11 5-18-8-10-14Zm34-9q-10 2-9 15l7-3q6-4 2-12Z"/>
      <path fill="#fff0c7" d="M51 6q12 1 25 7l-3 10-24-6z"/>
      <path d="M55 8l-2 8m7-7-2 8m7-7-2 8m7-6-2 7" stroke="#b48158" stroke-width="1.3"/>
      <path d="M51 24l17 5m-18 0 17 5" stroke="#ffd99b" stroke-width="2.3"/>
      <path d="M52 35l1 3 3-2m3 2 1 3 3-2M39 50l3 2 1-3m3-2 3 2 1-3" stroke="#f89462" stroke-width="1.3"/>`,
    moth: `
      <path d="M13 57q12 1 19-1m4 0 25-2M20 61l22-1m6-1 23-1" stroke="#ad8e61" stroke-width="1.2"/>
      <g transform="rotate(-12 44 36)">
        <path fill="#b37a3f" d="M24 26Q33 10 45 12l-2 10 10-4 4 10M32 48l19 9-1-11z"/>
        <path d="M32 23l8-8m-3 8 5-6m0 32 6 5" stroke="#68482f" stroke-width="1.3"/>
        <path fill="#dfa658" d="M6 35q17-23 45-10l13 7 15-11-3 15 4 14-16-9Q29 62 6 39l5-2z"/>
        <path fill="#618988" stroke="none" d="M8 34q17-20 43-8l13 7 13-10-2 8-11 6Q35 24 8 34Z"/>
        <path fill="#ffe2a8" stroke="none" d="M10 40q22 9 51 0-30 18-51 0Z"/>
        <path d="M24 26q7 9 0 18M34 34q10 2 17 8-10 2-17-4z" fill="#c18043"/>
        <path d="M34 31q9-1 24 5m-30 8 8-1m29-7 10-7m-8 9 7 1m-7 1 9 6m-47-19 4-2m2 3 5-2m1 3 5-1" stroke="#593f2b" stroke-width="1.25"/>
        <circle cx="18" cy="33" r="4.3" fill="#f4c769"/>
        <circle cx="18" cy="33" r="2" fill="#253b3e" stroke="none"/>
        <path d="M60 32l-1 10m4-8-1 7" stroke="#eac27a" stroke-width="2"/>
      </g>
      <path d="M60 30C50 17 60 8 71 9c16 2 12 16 6 16-9 0-5-11 3-10m-15-3c-6 2-8 7-5 12" stroke="#835932" stroke-width="1.6"/>`,
    mercy: `
      <path d="M16 65l53-1m-43 4h23m8-1h5" stroke="#ad8e61" stroke-width="1.3"/>
      <path d="M31 29C15 1 69-7 58 26" stroke-width="2.6"/>
      <path d="M32 20Q30 9 42 7" stroke="#b88b4a" stroke-width="1.4"/>
      <path d="M20 29l-7-4m6 13-11 1m12 7-6 5m54-22 8-5m-6 13 10-1m-11 9 8 5" stroke="#bd7733" stroke-width="2"/>
      <path fill="#587677" d="M34 25q-14 27 1 32h19q14-5 0-32Z"/>
      <path fill="#f6c260" d="M36 28q-12 25 0 26h16q12-1 0-26Z"/>
      <path fill="#fff1b1" stroke="none" d="M39 29h10q9 20-5 23-14-2-5-23Z"/>
      <path fill="#d75c2f" stroke="#983f28" stroke-width="1.3" d="M44 52c-9-3-1-10 0-16 0 6 10 12 0 16Z"/>
      <path fill="#fff1b1" stroke="none" d="M44 52q-3-2 0-7 4 6 0 7Z"/>
      <path fill="#36525a" d="M38 20l1-7h10l2 7 9 5-1 3H29l-1-3z"/>
      <path fill="#d29743" d="M36 19h16l8 6H28zM32 54h24l5 8-33 1z"/>
      <path fill="#f0be65" d="M36 12l16-1v4H36zM28 60l32-1 2 5H26z"/>
      <path d="M38 21l-4 3m9-3-2 3m7-3 2 3m-14 32-2 2m4-1h8M32 28l24 26m0-26L32 54" stroke-width="1.4"/>
      <path d="M30 27Q16 62 34 58m24-31q12 34-4 31" stroke-width="2.6"/>
      <path d="M36 31l-3 9m2 5 1 3" stroke="#fff9dc" stroke-width="2.1"/>`
  };
})();
