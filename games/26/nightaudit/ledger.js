(() => {
  'use strict';

  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => entities[ch]);

  const crest = `<svg class="ml-crest" viewBox="0 0 100 44" fill="none" aria-hidden="true">
    <g stroke="currentColor" stroke-linecap="round">
      <path d="M25 29a25 25 0 0 1 50 0M29 27a21 21 0 0 1 42 0" stroke-dasharray="1 3"/>
      <path d="M19 29h7m-6-10 6 2m-1-11 5 4M36 3l2 4M81 29h-7m6-10-6 2m1-11-5 4M64 3l-2 4"/>
      <path d="M2 32q6-5 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0M20 37q6-5 12 0t12 0 12 0 12 0 12 0M38 42q6-5 12 0t12 0"/>
    </g>
    <path d="M49 8a11 11 0 1 0 12 15A12 12 0 0 1 49 8Zm9 1q0 6 5 6-5 0-5 6 0-6-5-6 5 0 5-6Z" fill="currentColor"/>
  </svg>`;
  const chain = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" aria-hidden="true">
    <path d="m9 8 4-4a5 5 0 0 1 7 7l-4 4M8 9l-4 4a5 5 0 0 0 7 7l4-4M8 16l8-8"/>
  </svg>`;

  function record(row, index, preview) {
    const { name, time, role, room, note, link } = row;
    const status = ['current', 'safe', 'lost'].includes(row.status) ? row.status : 'waiting';
    const current = status === 'current';
    const signed = status === 'safe' || status === 'lost';
    const destination = current ? preview : room;
    const tag = signed || current ? 'button' : 'div';
    const action = tag === 'button' ? `type="button" data-audit="record" data-value="${index}"` : '';
    const label = current ? (preview ? 'Draft' : 'At desk') : status;
    const number = destination === '∞' ? 'infinity' : destination === '12½' ? 'twelve and a half' : destination;
    const spoken = destination && destination !== 'Quay' ? `Room ${number}` : number;
    return `<${tag} class="ml-record ml-${status}" ${action}${current ? ' aria-current="step"' : ''}>
      <span class="ml-hour"><span class="ml-serial"><span class="ml-voice">Line </span>0${index + 1}</span>${escape(time)}</span>
      <span class="ml-identity">
        <span class="ml-name">${escape(name)}</span>
        <span class="ml-role">${escape(role)}</span>
      </span>
      <span class="ml-mark${current && preview ? ' ml-pencil' : ''}">
        <span class="ml-room${destination === 'Quay' ? ' ml-quay' : ''}" aria-hidden="true">${escape(destination)}</span>
        <span class="ml-label">${label}</span>
        ${spoken ? `<span class="ml-voice">${escape(spoken)}</span>` : ''}
      </span>
      ${note ? `<span class="ml-note">${escape(note)}</span>` : ''}
      ${link ? `<span class="ml-link">${chain}${escape(link)}</span>` : ''}
    </${tag}>`;
  }

  window.MoonLedger = function ({ rows, page = 0, preview = '' }) {
    function leaf(side) {
      const first = side * 3;
      return `<section class="ml-leaf ml-${side ? 'right' : 'left'}${side === page ? ' ml-selected' : ''}" aria-label="Folio ${side + 1}">
        <div class="ml-heading"><span>Night II</span>${crest}<span>Folio 0${side + 1}</span></div>
        <div class="ml-columns" aria-hidden="true"><span>Arrival</span><strong>Guest register</strong><span>Room</span></div>
        ${rows.slice(first, first + 3).map((row, i) => record(row, first + i, preview)).join('')}
        <div class="ml-imprint" aria-hidden="true">Moonlight Hotel</div>
      </section>`;
    }
    const current = rows.findIndex(row => row.status === 'current');
    return `<div class="ml-book" role="group" aria-label="Night II guest register">
      <div class="ml-turn" role="group" aria-label="Choose ledger page">
        ${[0, 1].map(side => `<button type="button" data-audit="leaf" data-value="${side}" aria-pressed="${side === page}">
          Folio 0${side + 1}${Math.floor(current / 3) === side ? '<span class="ml-now"><span class="ml-voice">, current guest</span></span>' : ''}
        </button>`).join('')}
      </div>
      <div class="ml-cover">
        <div class="ml-spread">${leaf(0)}${leaf(1)}</div>
        <div class="ml-binding" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="ml-brass" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      </div>
    </div>`;
  };
})();
