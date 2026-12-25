/* Each regular only reacts to auctions they attended. Reconstruct their
   memories from the ledger so a reload can never apply an adjustment twice. */
(() => {
  'use strict';
  // Keep the last completed Saturday, never a cancelled or half-played run.
  function remember(s) {
    const records=Object.values(s.records);
    return {
      showing:s.show?.choice||'',
      returns:records.filter(r=>r.fate==='home').length,
      repaired:records.filter(r=>r.restored).length,
      calls:s.rounds.filter(r=>r.eye?.right).length,
      jumps:s.rounds.filter(r=>r.jump).length
    };
  }
  function welcome(past,id) {
    if(!past)return null;
    const note=(effect,words)=>({effect,words,lot:null});
    if(id==='gus'){
      if(past.showing==='private')return note(-40,'“I found another copper stitch in the toe of his other boot. Saved you a seat.”');
      if(past.showing==='benefit')return note(-20,'“We ran out of tickets. I punched stars in their bus fares instead.”');
      if(past.returns>=3)return note(-20,'“I’m still delivering those parcels for you. Good work, that.”');
      if(past.jumps>=2)return note(20,'“I’ve seen that high paddle of yours. I put a bit more by this time.”');
      return note(0,'“Well, there’s a face I know. Tide’s coming in.”');
    }
    if(id==='vera'){
      if(past.calls>=4)return note(20,'“Even my appraiser asked after you. I’ve brought extra cash.”');
      if(past.returns>=3)return note(-20,'“I still have a roll of parcel paper set aside for you.”');
      return note(0,'“Same place at the rail. I had a feeling you’d be back.”');
    }
    if(past.repaired>=2)return note(-20,'“I’ve a whole shelf of jobs for you at the cinema if you’re free later.”');
    if(past.showing)return note(-20,'“I kept the lamp. I thought we might need it again.”');
    if(past.jumps>=2)return note(20,'“I walked here this week. That’s two more fares in the kitty.”');
    return note(0,'“Another Saturday. Same leaky roof.”');
  }
  function recall(s, lots, id) {
    const seen = [];
    for (const index of s.order.slice(0, s.day)) {
      const lot = lots[index], r = s.rounds[index], seat = lot.rivals.indexOf(id);
      if (seat < 0 || !r.result) continue;
      const records = lot.keys.map(k => s.records[k]).filter(Boolean);
      seen.push({
        no:lot.no, jump:r.jumped?.includes(id) ?? r.jump,
        won:r.result==='won', helped:!!r.fee && seat===r.leader,
        copy:!!r.copy, returned:records.some(o => o.fate==='home'),
        mended:records.some(o => o.restored),
        profit:r.sales > r.paid && r.result==='won',
        plates:!!r.machine?.solved
      });
    }
    const last = seen.at(-1);
    if (!last) return welcome(s.previous,id);
    const memory = (effect, words, event=last) => ({effect, words, lot:event.no});
    if (id==='gus') {
      if (last.returned) return memory(-40, '“You could have taken the money. I saw where you put the address.”');
      if (last.plates) return memory(-20, '“You got that catch open. I’d like to see what else you can do.”');
      if (last.helped) return memory(-20, '“My back’s still thanking you for that crate.”');
      if (last.jump) return memory(40, '“That big flash of money took me in once. This time I brought the boat fund.”');
      if (last.won) return memory(20, '“You got the better of me at that door. I’ve still got my money.”');
      return memory(0, '“You knew when to put your paddle down. Good sense at a sale.”');
    }
    if (id==='vera') {
      if (last.profit) return memory(40, '“I priced what you walked away with. I left money on the table.”');
      if (last.copy) return memory(-20, '“Just the writing again, is it? I can save my good purse.”');
      if (last.helped) return memory(-40, '“A van would have cost me twice what I paid you. I owe you one.”');
      if (last.jump) return memory(20, '“I remember that raise. I’ve been to the bank since then.”');
      if (last.returned) return memory(-20, '“I saw the parcels go out. You aren’t stocking another shop, then.”');
      return memory(0, '“I’ve still got the price of that last lot pencilled in here.”');
    }
    if (last.mended) return memory(-40, '“I saw that repair up close. I’d trust you with the Palace projector.”');
    if (last.returned || last.copy) return memory(-20, '“You kept their story. I want to see the rest of it.”');
    if (last.helped) return memory(-20, '“You took the heavy end all the way up the stairs. My turn.”');
    if (last.jump) return memory(40, '“I had the whole bus ride to think about that last jump. I’ll stay in longer.”');
    if (last.won) return memory(20, '“I missed out last time. Tonight’s takings are still in my pocket.”');
    return memory(0, '“You and me at another door. I’m still counting the bus fare.”');
  }

  window.AuctionRegulars = { recall, remember };
})();
