/* The chamber owns the negotiations and the save. This file only reads the dossier. */
(() => {
  'use strict';

  const files = {
    0: {
      document: 'Reserve release · R–18', title: 'Grain by night train',
      record: 'Same signal · Rail 21:42 / House 21:50',
      witness: 'Railway telegraphist',
      words: 'I checked both clocks that night. Same gap as on the grain order. My log runs on railway time.',
      question: 'The writ arrived at 22:06 by the House clock. Which rail entry proves Parliament was sitting then?',
      exhibits: [
        {label:'22:06 · Rail time', line:'House voting', rejected:'That was 22:14 in the House, eight minutes after service.'},
        {label:'21:58 · Rail time', line:'House voting', proof:'The telegraphist logged a vote at 21:58 railway time. The House clock was eight minutes ahead, so Parliament was voting at 22:06 when the writ arrived.'},
        {label:'21:58 · Rail time', line:'Grain train cleared', rejected:'The time fits, but the rail clearance says nothing about a vote.'}
      ]
    },
    1: {
      document: 'Veyran wheat · V–32', title: 'Three shiploads prepaid',
      record: 'First packet seal 731 · One per ship',
      witness: 'Customs clerk at Lume',
      words: 'I sealed the manifests in ship order, skipping no numbers. I carried the writ inside the third packet.',
      question: 'The House opened at 21:45. Which receipt proves the writ reached the chamber after the opening bell?',
      exhibits: [
        {label:'Seal 733 · 21:40', line:'Left customs', rejected:'This records departure from the quay. The clerk needs the delivery time.'},
        {label:'Seal 732 · 21:54', line:'House received', rejected:'Seal 732 belongs to the second ship. Its packet held no writ.'},
        {label:'Seal 733 · 21:52', line:'House received', proof:'The clerk numbered the packets 731, 732 and 733. The third carried the writ. Its receipt puts delivery at 21:52, seven minutes into the sitting.'}
      ]
    },
    2: {
      document: 'Bread statute · P–10', title: 'Ten copper a loaf',
      record: 'House press · Original price stamp',
      witness: 'House printer',
      words: 'I chipped the zero stamping this price. I used the same die to mark the hour when the writ came in.',
      question: 'The House opened at 21:00. Which impression proves the original writ arrived after the bell?',
      exhibits: [
        {label:'21:08 · Receipt', line:'Original writ', cut:'lower right', proof:'The printer recognizes the gap at the foot of the zero. It authenticates the 21:08 receipt on the original writ, eight minutes after the House opened.'},
        {label:'21:04 · Receipt', line:'Original writ', cut:'upper right', rejected:'The gap is at the top. The price die broke at the foot of the zero.'},
        {label:'21:09 · Receipt', line:'Press reprint', cut:'lower right', rejected:'The gap dates the reprint. The original could still have arrived earlier.'}
      ]
    },
    '-1': {
      document: 'Bread price bill · B–6', title: 'Price ceiling defeated',
      record: 'Division roll 24 · Two carbons',
      witness: 'Tally clerk',
      words: 'I sent the first carbon to the papers. On the back of the one I kept, I logged the delivery of the writ.',
      question: 'Parliament sat from 21:00 to 22:00. Which slip can the clerk swear to as proof of service during that hour?',
      exhibits: [
        {label:'Roll 24 · Copy 1', line:'Back · 21:08', rejected:'The first carbon went to the press. The clerk wrote on the other one.'},
        {label:'Roll 24 · Copy 2', line:'Back · 21:16', proof:'The tally clerk kept the second carbon of roll 24. Its reverse records service at 21:16, after the opening bell and before adjournment.'},
        {label:'Roll 42 · Copy 2', line:'Back · 21:24', rejected:'The digits are reversed. Roll 42 belongs to a different bill.'}
      ]
    }
  };
  const answer = bread => files[bread].exhibits.findIndex(item => item.proof);

  // A cut in the same piece of type appears in both the statute and the exhibits.
  function zero(cut) {
    return `<g${cut === 'upper right' ? ' transform="translate(0 60) scale(1 -1)"' : ''}>
      <path fill-rule="evenodd" d="M20 0C5 0 0 11 0 30S5 60 20 60 40 49 40 30 35 0 20 0ZM20 10C27 10 28 17 28 30S27 50 20 50 12 43 12 30 13 10 20 10Z"/>
      <path fill="#f8ebca" d="M23 41l19 5-9 12-10-12Z"/>
    </g>`;
  }

  // Four small two-colour printer's blocks, set at the head of the original papers.
  const blocks = {
    0: `<circle cx="87" cy="31" r="23" fill="#c4623e"/>
      <path fill="#789186" d="M0 39l25-13 25 7 28-15 42 17v25H0Z"/>
      <path d="M0 62l120 1v5H0zm5-5h32v3H5zm-4-7h34v3H1zm7-7h30v3H8zM21 19h2v21h-2zm-6 3h14v2H15z"/>
      <path d="M44 21h22v4h-2v15h18v-9h-3v-4h13v4h-3v9h7v13h6v4h-3l9 5H43v-9h-5V28h6Z"/>
      <path fill="#f8ebca" d="M45 29h6v10h-6zm9 0h6v10h-6zm-12 17h51v2H42Z"/>
      <path fill="#f8ebca" d="M83 24q-6-4-14-4T48 13Q41 9 31 12 39 2 56 7q9-4 19 3 12 2 12 14Z"/>
      <g fill="#173b36" stroke="#f8ebca" stroke-width="2"><circle cx="52" cy="57" r="7"/><circle cx="70" cy="56" r="9"/><circle cx="90" cy="57" r="6"/></g>
      <path stroke="#f8ebca" stroke-width="2" d="M50 55l20 3 21-4"/>`,
    1: `<circle cx="33" cy="26" r="21" fill="#c4623e"/>
      <path d="M0 47l17-5 21 3 26-9 27 5 29-8v39H0Z" fill="#789186"/>
      <path d="M8 37h46V27h13V14h9v12h14v10h22L99 55H22Zm28-23h2v24h-2zm-6 4h15v2H30Z"/>
      <path d="M68 14h8v6h-8zM39 13V6l13 3-13 4M23 50h79l-6 7H29Z" fill="#bf5335"/>
      <path d="M58 31h6m4 0h6m4 0h6M19 41h84M9 59h42m8 1h53M0 65h24m8 0h37m7 0h22" fill="none" stroke="#f8ebca" stroke-width="2"/>
      <path stroke="#173b36" stroke-width="1.5" fill="none" d="M14 37l23-18 17 18m37-24q5-2 8 2 3-5 9-5"/>`,
    2: `<path d="M6 4h108v64H6z" fill="#f8ebca" stroke="#a3452d" stroke-width="2"/>
      <path d="M16 20L34 9h8v45h8v8H19v-8h10V24l-13 6Z"/>
      <g transform="translate(55 8) scale(.9)">${zero('lower right')}</g>
      <g fill="#a3452d"><circle cx="101" cy="24" r="7"/><path d="M95 37h12v3H95zm0 6h12v3H95zm0 6h12v3H95Z"/></g>`,
    '-1': `<path fill="#789186" d="M14 12h92v56H14z"/>
      <path d="M18 5h83v57H18z" stroke="#173b36" stroke-width="2" fill="#f8ebca"/>
      <path d="M24 13h71m-71 6h71M59 19v37M25 43h70M25 55h70" stroke="#173b36" fill="none"/>
      <path stroke="#173b36" stroke-width="2.5" d="M30 25v12m6-12v12m6-12v12m6-12v12m-21-1 24-10m16-1v12m6-12v12m6-12v12m6-12v12m-21-1 24-10"/>
      <path d="M7 56L109 12 13 62M10 15l103 40-7 3Z" fill="#af422b"/>`
  };

  function original(bread) {
    const alt = bread === 2 ? 'role="img" aria-label="Price stamp 10. The zero has a gap at the lower right."' : 'aria-hidden="true"';
    return `<svg class="ce-block" viewBox="0 0 120 72" fill="#173b36" ${alt}>
      <path fill="#f8ebca" d="M0 0h120v72H0z"/>${blocks[bread]}
    </svg>`;
  }

  function impression(cut) {
    return `<svg class="ce-type" viewBox="0 0 56 70" fill="currentColor" role="img" aria-label="Zero with a gap at the ${cut}">
      <path fill="#f8ebca" d="M0 0h56v70H0z"/><g transform="translate(8 5)">${zero(cut)}</g>
    </svg>`;
  }

  const style = `<style>
    .ce-proof{--ce-ink:#173b36;--ce-rust:#923820;--ce-rule:#b7a17a;container-type:inline-size;min-width:0;width:100%;text-align:left;color:var(--ce-ink);font:16px/1.35 Georgia,"Times New Roman",serif}
    .ce-proof *{box-sizing:border-box}
    .ce-proof .ce-paper{display:grid;grid-template-columns:clamp(78px,24%,146px) 1fr;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--ce-rule);border-top:3px double var(--ce-ink);background:linear-gradient(98deg,#efdfb9,#fff6dc 61%,#f2e3bf);box-shadow:0 2px 0 #c4ae83,0 4px 5px #56381918}
    .ce-proof .ce-block{display:block;width:100%;height:auto;border:1px solid #977b52}
    .ce-proof .ce-tag{display:block;font:700 11px/1.3 "Helvetica Neue",Arial,sans-serif;letter-spacing:.11em;text-transform:uppercase;color:var(--ce-rust)}
    .ce-proof .ce-title{display:block;margin:3px 0 5px;font:700 21px/1.06 Georgia,serif;letter-spacing:-.025em}
    .ce-proof .ce-record{display:block;font:700 14px/1.3 "Courier New",monospace;font-variant-numeric:tabular-nums}
    .ce-proof .ce-quote{margin:15px 0 10px;padding-left:12px;border-left:3px solid var(--ce-rust);font-style:italic}
    .ce-proof .ce-quote .ce-tag{margin-bottom:3px}
    .ce-proof .ce-question{margin:10px 0 8px;font:700 16px/1.35 Georgia,serif}
    .ce-proof .ce-cost{margin:0 0 10px;font:600 13px/1.4 "Helvetica Neue",Arial,sans-serif;color:#70412d}
    .ce-proof .ce-choices{display:grid;gap:8px}
    .ce-proof .ce-item{display:flex;align-items:center;gap:11px;width:100%;min-height:60px;padding:9px 11px;background:linear-gradient(100deg,#f3e5c4,#fff7e2 65%);border:1px solid #99825f;border-radius:2px;box-shadow:0 2px 0 #654b2329;color:var(--ce-ink);text-align:left;cursor:pointer}
    .ce-proof .ce-item *{pointer-events:none}
    .ce-proof .ce-num{display:grid;place-items:center;flex:none;width:31px;height:32px;border:3px double currentColor;font:bold 17px/1 "Courier New",monospace;color:var(--ce-rust)}
    .ce-proof .ce-item strong{display:block;font:700 17px/1.18 Georgia,serif}
    .ce-proof .ce-line{display:block;margin-top:3px;font:600 14px/1.2 "Courier New",monospace}
    .ce-proof .ce-type{display:block;width:38px;height:auto;margin-left:auto;border:1px solid var(--ce-rule);color:var(--ce-ink)}
    .ce-proof .ce-item:enabled:is(:hover,:focus-visible){background:var(--ce-ink);color:#fff7e2;border-color:var(--ce-ink)}
    .ce-proof .ce-item:enabled:is(:hover,:focus-visible) .ce-num{color:#f3ce88}
    .ce-proof .ce-item:focus-visible{outline:3px solid #b45b2e;outline-offset:2px}
    .ce-proof .ce-item:disabled{opacity:1;cursor:default;box-shadow:none;background:#d7c6a334;border-color:var(--ce-rule);color:#5d574a}
    .ce-proof .ce-item.ce-accepted{background:#e2ead4;border:2px solid var(--ce-ink);color:var(--ce-ink)}
    .ce-proof .ce-item.ce-accepted .ce-num{background:var(--ce-ink);color:#fff7e2}
    .ce-proof .ce-reason{display:block;margin-top:5px;color:var(--ce-rust);font:600 13px/1.3 "Helvetica Neue",Arial,sans-serif}
    .ce-proof .ce-ruling{margin:14px 0 10px;padding:12px 14px;border:3px double var(--ce-ink);background:#e4e9d3}
    .ce-proof .ce-ruling .ce-tag{margin-bottom:5px;color:var(--ce-ink)}
    .ce-proof .ce-ruling strong{display:block;margin-top:5px}
    @container (min-width:610px){
      .ce-proof .ce-choices{grid-template-columns:repeat(3,minmax(0,1fr))}
      .ce-proof .ce-item{align-items:flex-start;flex-wrap:wrap;align-content:flex-start;gap:8px}
      .ce-proof .ce-item .ce-copy{order:1;width:100%;padding-top:8px;border-top:1px dashed var(--ce-rule)}
      .ce-proof .ce-type{width:34px}
      .ce-proof .ce-title{font-size:25px}
    }
    @container (max-width:380px){
      .ce-proof .ce-paper{gap:9px;padding:9px}
      .ce-proof .ce-title{font-size:19px}
      .ce-proof .ce-record{font-size:13px}
    }
  </style>`;

  function render({bread, attempts = [], evidence = false, left, procedure, disputed}) {
    const file = files[bread], correct = answer(bread);
    const choices = file.exhibits.map((item, index) => {
      const tried = attempts.includes(index);
      const accepted = evidence && index === correct;
      const rejection = tried && item.rejected
        ? `<span class="ce-reason">Rejected · ${item.rejected}</span>` : '';
      return `<button type="button" class="ce-item${accepted ? ' ce-accepted' : ''}" data-exhibit="${index}"${evidence || tried || left === 0 ? ' disabled' : ''}>
        <span class="ce-num">${index + 1}</span>
        <span class="ce-copy"><strong>${item.label}</strong><span class="ce-line">${item.line}</span>${rejection}</span>
        ${item.cut ? impression(item.cut) : ''}
      </button>`;
    }).join('');
    return `<section class="ce-proof" aria-label="Witness evidence">${style}
      <div class="ce-paper">
        ${original(bread)}
        <div><span class="ce-tag">${file.document}</span><strong class="ce-title">${file.title}</strong><span class="ce-record">${file.record}</span></div>
      </div>
      <div class="ce-quote"><span class="ce-tag">${file.witness}</span>“${file.words}”</div>
      ${procedure>=3?'<p class="ce-cost">An exhibit the clerk rejects costs 2 points of press trust.'+(disputed?' Retractions so far · −'+(2*disputed)+'.':'')+'</p>':''}
      ${evidence ? `<div class="ce-ruling" role="status">
        <span class="ce-tag">Exhibit ${correct + 1} admitted · ${file.witness}</span>
        ${file.exhibits[correct].proof}
        <strong>A sitting House cannot be dissolved. With this testimony, 51 votes can void the writ. An accord takes 67.</strong>
      </div>` : `<p class="ce-question">${file.question}</p>
        <p class="ce-cost">${left === 0 ? 'No meetings remain. Call the vote.' :
          'Each exhibit costs 1 of 6 meetings, even if rejected. ' + (attempts.length ? 'Try an unused exhibit.' : 'Choose one.')}</p>`}
      <div class="ce-choices" role="group" aria-label="Witness exhibits">${choices}</div>
    </section>`;
  }

  const api = {render, answer};
  if (typeof window !== 'undefined') window.ChamberEvidence = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
