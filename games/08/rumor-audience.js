// Reconstruct each seat from the same open ledger that drives the counts.
// Seats are permanent within a case. No extra reader records go into a save.
(() => {
  'use strict';
  const {SIZE}=RumorEngine;
  const labels=['Unaware','Believes','Clear'];
  const names=[
    ['lily','raft','ripple','rush','duck','beetle','brook','snail','moss','reed'],
    ['dial','static','velvet','orbit','neon','glow','vinyl','flame','tape','bass'],
    ['ticket','key','mitten','satchel','parcel','stamp','tag','pocket','button','zip'],
    ['pickle','ginger','spoon','basil','waffle','salt','fizz','bun','carrot','soda']
  ];
  const ends=['_radio','_club','_log','_hour','_line','_tide'];
  const handle=(circle,seat)=>'@'+names[circle][seat%10]+ends[Math.floor(seat/10)];
  function follow(frames,scenario){
    // Use the same fixed priority list in both runs. Two equal histories
    // always assign the same readers, even after reloading or rewinding.
    const roll=Cast.circles.map((_,i)=>{
      const offset=World.hash(scenario.seed+'|'+scenario.witness+'|'+i)%SIZE;
      return Array.from({length:SIZE},(_,j)=>(offset+j*37)%SIZE);
    });
    const result=[];
    for(const f of frames){
      const last=result.at(-1);
      const round=f.groups.map((g,i)=>{
        const seats=last?last[i].slice():Array(SIZE).fill(null);
        function assign(state,count,via,from=i){
          if(!count)return;
          const previous=state===2&&via!=='shield'?1:0;
          for(const seat of roll[i]){
            if((seats[seat]?.state??0)!==previous)continue;
            seats[seat]={state,via,from,turn:f.turn};
            if(!--count)break;
          }
        }
        if(!last)assign(1,g.believers,'opening',scenario.circle);
        else {
          assign(2,g.lost-g.checked,f.action==='quote'&&f.target===i?'denial':'source');
          assign(2,g.checked,'desk');
          assign(2,g.protected,'shield');
          // Quoted previews arrive first. Local copies and incoming shares
          // only occupy seats that haven't seen either version yet.
          assign(1,g.quoted,'quote',f.target);
          assign(1,g.local,'local');
          for(const hop of f.hops)if(hop.to===i&&hop.via==='share')assign(1,hop.count,'share',hop.from);
        }
        return seats;
      });
      result.push(round);
    }
    return result;
  }
  function history(audience,i,seat) {
    return audience.flatMap((round,t)=>{
      const visit=round[i][seat];
      return visit&&visit.turn===t?[visit]:[];
    });
  }
  function eventText(visit,i) {
    if(!visit)return 'Hasn’t seen a copy or a correction.';
    const from=Cast.circles[visit.from];
    switch(visit.via){
      case 'opening':return visit.from===i?'Saw the first version here.':'Had a copy when the investigation opened.';
      case 'denial':return 'Read the whole correction and changed their mind.';
      case 'quote':return 'Only the headline of the correction from '+from+' arrived.';
      case 'source':return 'Checked the pinned original and changed their mind.';
      case 'shield':return 'Read the pinned original before encountering the rumor.';
      case 'desk':return 'Checked the records during the returns window.';
      case 'local':return 'Picked up a repost inside '+from+'.';
      case 'share':return 'Received a repost from '+from+'.';
    }
  }
  globalThis.RumorAudience={follow,history,labels,handle,eventText};
})();
