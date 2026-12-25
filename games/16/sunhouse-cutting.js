/* A cutting works from a copy of the valley score. It never writes to the
   valley or its library. The result is a normal, independent Sunhouse score. */
'use strict';
window.SunhouseCutting=(()=>{
  const S=SunhouseScore;
  const numberOf=a=>a.filter(v=>v!==null).length;
  const styles={dusk:0,aurora:1,rain:2,sunset:3};
  function suggest(v){
    return v.weather==='Rain'?2:styles[v.palette]??0;
  }

  // Fold a two-bar phrase into one four-flower line. Pair every member of
  // the smaller set in time order, minimizing total squared displacement.
  // This keeps two close notes distinct instead of overwriting one of them.
  function fit(notes,slots){
    const dense=notes.length>slots.length;
    const short=dense?slots:notes,long=dense?notes:slots;
    let row=Array(long.length+1).fill({cost:0,pairs:[]});
    for(const a of short){
      const next=[null];
      for(let j=1;j<=long.length;j++){
        const prev=row[j-1],b=long[j-1];
        const n=dense?b:a,slot=dense?a:b;
        let best=next[j-1];
        if(prev){
          const cost=prev.cost+(n.step-slot.step)**2+(n.step%4===0?0:.2);
          if(!best||cost<best.cost)best={cost,pairs:[...prev.pairs,[n,slot.i]]};
        }
        next[j]=best;
      }
      row=next;
    }
    return row[long.length].pairs;
  }

  function grow(v,style=suggest(v)){
    const s=S.blank(S.preset(style));
    s.name=v.name.replace(/[\u0000-\u001f]/g,' ').trim().slice(0,42)+' · Dawn';
    s.root=Score.keys[v.key];s.minor=v.key.endsWith('minor');
    s.bpm=v.tempo;s.evolve=v.evolve;
    if(v.weather==='Rain')s.dew=.68;
    if(v.weather==='Breeze')s.flutter=.55;
    const carry=k=>Score.audible(v,k)&&v.tracks[k].volume>0;
    const notes=v.notes.filter(n=>carry(n.type)).sort((a,b)=>a.step-b.step);
    for(const [instrument,target] of [['firefly','call'],['glass','answer']]){
      for(let group=0;group<4;group++){
        const line=notes.filter(n=>n.type===instrument&&(n.step>>4)===group);
        const slots=[0,1,2,3].map(j=>{
          const i=group*4+j;
          return {i,step:group*16+2*(S.onset(s,target,i)%8)};
        });
        for(const [n,i] of fit(line,slots))S.plant(s,target,i,Math.round(n.y*9));
      }
    }
    // Follow the first train lantern of each bar. Where there isn't one,
    // borrow the low note of the flower chord nearest the downbeat.
    for(let i=0;i<8;i++){
      const bar=notes.filter(n=>Math.floor(n.step/8)===i);
      const n=bar.find(n=>n.type==='train')||bar.find(n=>n.type==='flower');
      if(!n)continue;
      const pitchClass=Score.tones(v,n)[0]%12;
      s.bass[i]=[0,1,2,3,4].find(d=>S.pitch(s,d)%12===pitchClass)??0;
    }
    for(const n of notes){
      if(n.type!=='flower')continue;
      const x=.5-.39*Math.cos(Math.PI*n.step/32);
      SunhouseFlight.paint(s.path,n.step,x,.18+.78*n.y);
    }
    // Collapse four repetitions into a two-bar dynamic pattern. Spaces in
    // the hills still matter and a crest above .58 keeps its brushed offbeat.
    if(carry('hill')){
      for(let i=0;i<16;i++){
        let sum=0;
        for(let group=0;group<4;group++){
          const y=v.hills[8*group+(i>>1)];
          if(y!==null&&(i%2===0||y>.58))sum+=(.33+y*.67)*(i%2?.68:1);
        }
        s.drums[i]=Math.round(sum*25)/100;
      }
    }
    const calls=numberOf(s.call),bells=numberOf(s.answer),anchors=s.pinned.filter(Boolean).length;
    const roots=numberOf(s.bass),seeds=s.drums.filter(Boolean).length,turns=numberOf(s.path);
    return {score:S.validate(s),calls,bells,anchors,roots,seeds,turns,empty:!(calls+bells+roots+seeds+turns)};
  }
  return {suggest,grow};
})();
