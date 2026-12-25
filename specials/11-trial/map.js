(() => {
  'use strict';
  const W=window.TrialWorld,E=window.TrialEngine,C=window.TrialCourt;
  const svg=document.getElementById('map');
  const P=window.TrialPieces||{
    defs:()=>'',
    actor:k=>'<circle cx="40" cy="38" r="20" fill="'+({player:'#ff5f58',echo:'#65ffe7',guard:'#ffb445'}[k])+'"/>',
    prop:k=>'<rect x="17" y="12" width="46" height="42" fill="#ecb15c"/>'
  };
  const labels={e:'EXIT',p:'PLATE',m:'DAWN',u:'DUSK',j:'CANARY',g:'IRIS',b:'BELL',c:'CAMERA',d:'CHUTE',l:'LEDGER'};
  const g=(p,content)=>'<g transform="translate('+80*p.x+' '+80*p.y+')">'+content+'</g>';
  const grid=(p)=>p.x*80+40+','+(p.y*80+40);
  let squares='',lastProps='';
  for(let y=0;y<W.rooms.length;y++) for(let x=0;x<W.rooms[y].length;x++){
    const k=W.key(x,y); if(k==='#') continue;
    const title=W.places[k]?.name||C.square({x,y});
    squares+=g({x,y},'<rect class="tile" data-x="'+x+'" data-y="'+y+'" x="1" y="1" width="78" height="78" rx="4"><title>'+title+'</title></rect>');
  }
  W.exhibits.forEach((p,i)=>{
    squares+=g(p,'<g class="plaque" data-plaque="'+i+'"><circle cx="66" cy="65" r="8" fill="#16293a" stroke="#f8d993"/><text x="66" y="69" fill="#fbe7b4" text-anchor="middle" font-family="Georgia" font-size="12" font-style="italic">i</text><rect class="tile" x="1" y="1" width="78" height="78" rx="4"><title>Inspect '+p.name+'</title></rect></g>');
  });
  svg.innerHTML=(window.TrialGallery?.()||'')+P.defs()+
    '<g id="lighting"></g><g id="furnishings"></g><g id="trail"></g><g id="pawns"></g><g id="path"></g><g id="hot">'+squares+'</g>';
  const layer=id=>svg.querySelector('#'+id);
  function paint(f,frames,goal,replay,source) {
    const lead=f.crew.length-1, me=f.crew[lead];
    let lit='';
    if(f.freeze<=f.t) lit+='<path d="M642 3H877V237H642Z" stroke="#9cdfff" stroke-dasharray="7 6" stroke-width="2" fill="#bce5ff" fill-opacity="'+(source==='film'?'.25':'.045')+'" stroke-opacity=".6"/>';
    const beam=f.beam?'#ff5257':'#86f3e5';
    lit+='<path d="M515 243V317M525 243V317" stroke="'+beam+'" opacity=".22" stroke-width="7"/><path d="M520 243V317" stroke="'+beam+'" stroke-width="3" '+(f.beam?'':'stroke-dasharray="3 7" opacity=".55"')+'/>';
    f.eyes.forEach((p,i)=>{
      lit+=g(p,'<rect x="1" y="1" width="78" height="78" stroke="#ffc46d" stroke-opacity=".65" fill="#ffb238" fill-opacity="'+(source==='eyes'?'.34':(.30-i*.036))+'"/>');
    });
    layer('lighting').innerHTML=lit;
    let props='';
    const propKey=[f.gate,f.lift!==null,f.carrier,f.stashAt,f.freeze>f.t,f.bell>f.t,f.seal,f.swap,f.ledger,goal].join('/');
    if(lastProps!==propKey) {
      for(const [k,l] of Object.entries(labels)) {
        const center=W.at(k), current=k===goal;
        const text=k==='g'&&f.gate?'OPEN':k==='j'&&f.lift!==null?'STAND':l;
        const color=current?'#f8da83':k==='e'?'#86f5c5':'#fbefd7';
        const under=current?'<circle class="target" cx="40" cy="35" r="32" fill="#fcbd49" fill-opacity=".08" stroke="#ffda79" stroke-width="2.7" stroke-dasharray="6 4"/>':'';
        const width=text.length*8.9+12;
        props+=g(center,under+P.prop(k,f)+'<rect x="'+(40-width/2)+'" y="62" width="'+width+'" height="17" rx="3" fill="#050e1d" fill-opacity=".9"/><text x="40" y="75" text-anchor="middle" fill="'+color+'" class="mapTag">'+text+'</text>');
      }
      if(f.stashAt!==null) props+=g(W.exhibits[4],'<use href="#piece-bird" transform="translate(22 3) scale(.5)"/><use href="#piece-spark" transform="translate(49 10)"/>');
      layer('furnishings').innerHTML=props;
      lastProps=propKey;
    }
    const segment=frames.slice(replay?0:Math.max(0,f.t-5),f.t+1);
    const tracks=replay?f.crew:[me];
    layer('trail').innerHTML=tracks.map(p=>{
      const route=segment.map((s,i)=> (i===0||s.events.some(e=>e.kind==='portrait'&&e.id===p.id)?'M':'L')+grid(s.crew[p.id])).join(' ');
      const live=p.id===lead;
      return '<path d="'+route+'" fill="none" stroke="'+(live?'#ffebba':'#64f8db')+'" stroke-width="'+(live?3.5:2.8)+'" stroke-dasharray="'+(live?'2 9':'6 8')+'" stroke-linecap="round" opacity="'+(live?'.88':'.64')+'"/>';
    }).join('');
    const people=[f.guard,...f.crew], group=layer('pawns');
    if(group.children.length!==people.length) group.innerHTML=people.map(()=>'<g class="pawn"></g>').join('');
    people.forEach((p,i)=>{
      const kind=i===0?'guard':i===people.length-1?'player':'echo';
      const cell=people.filter(a=>W.same(p,a));
      const n=cell.length,shift=(cell.indexOf(p)-(n-1)/2)*Math.min(26,54/(n-1||1));
      const icon=group.children[i], carry=i!==0&&f.carrier===p.id;
      const sign=kind==='guard'?'<path d="M-7 0L0 -10L7 0Z" fill="#ffce71" stroke="#25132a" stroke-width="1.5" transform="translate('+(40+31*p.dx)+' '+(34+30*p.dy)+') rotate('+(Math.atan2(p.dy,p.dx)*180/Math.PI+90)+')"/>':
        '<circle cx="61" cy="13" r="10" stroke="#09182e" stroke-width="2" fill="'+(kind==='echo'?'#6ae5d1':'#ffe6a6')+'"/><text x="61" y="18" class="number" text-anchor="middle">'+(p.id+1)+'</text>';
      const appearance=[kind,carry,p.id,p.dx,p.dy,n>1].join('-');
      if(icon.dataset.appearance!==appearance) {
        icon.innerHTML='<g transform="'+(n>1?'translate(6 6) scale(.85)':'translate(0 0)')+'">'+P.actor(kind,carry)+sign+'</g>';
        icon.dataset.appearance=appearance;
      }
      const jump=icon.dataset.prevX!==undefined&&Math.abs(+icon.dataset.prevX-p.x)+Math.abs(+icon.dataset.prevY-p.y)>1;
      icon.style.transitionDuration=jump?'0s':'';
      icon.dataset.prevX=p.x;icon.dataset.prevY=p.y;
      icon.style.transform='translate('+(p.x*80+shift)+'px,'+(p.y*80)+'px)';
    });
    svg.setAttribute('aria-label','Museum. Your thief is on '+C.square(me)+'. '+(f.gate?'Iris open.':'Iris closed.')+' Porter at '+C.square(f.guard)+'.');
    layer('path').innerHTML='';
  }
  function preview(f,to) {
    const me={...f.crew[f.crew.length-1]}, route=to&&E.path(f,me,to,true);
    let path='';
    if(route?.length) {
      let d='M'+grid(me);
      for(const a of route) {
        const [dx,dy]=W.turns[a];me.x+=dx;me.y+=dy;d+='L'+grid(me);
      }
      path='<path d="'+d+'" stroke="#faefbd" stroke-width="3.5" fill="none" opacity=".88" stroke-dasharray="5 6"/><circle cx="'+(to.x*80+40)+'" cy="'+(to.y*80+40)+'" r="8" fill="#fbda8d" stroke="#192e3c" stroke-width="2"/>';
    }
    layer('path').innerHTML=path;
  }
  // The lens only sees the upper east gallery. During a film loop this crop
  // comes from the last real negative, while the map still shows the live room.
  function exhibit(frames,t,source) {
    const f=frames[t], guard=f.guard;
    let view='0 0 100 100', content='';
    if(source==='film') {
      const shot=frames[f.negative];
      view='640 0 240 240';
      content='<rect x="640" width="240" height="240" fill="#435a68"/>'+
        '<rect x="640" width="240" height="240" fill="url(#gal-tiles)"/>'+
        g(W.at('j'),P.prop('j',shot))+
        g(shot.guard,P.actor('guard',false))+
        shot.crew.map(p=>g(p,P.actor('player',p.id===shot.carrier))).join('')+
        '<path d="M651 48V11H688M832 11H869V48M869 192V229H832M688 229H651V192" fill="none" stroke="#fff3cd" stroke-width="4"/>';
    } else if(source==='eyes') {
      const angle=Math.atan2(guard.dy,guard.dx)*180/Math.PI+90;
      content='<circle cx="50" cy="50" r="44" stroke="#967856" stroke-width="2" fill="#132730"/>'+
        '<circle cx="50" cy="50" r="36" stroke="#987e54" stroke-width="4" stroke-dasharray="1 6" fill="none"/>'+
        '<path d="M50 50L33 13Q50 4 67 13Z" fill="#ffbe5377" transform="rotate('+angle+' 50 50)"/>'+
        '<path d="M50 13L43 50L50 44L57 50Z" fill="#ffcc72" transform="rotate('+angle+' 50 50)"/>'+
        '<circle cx="50" cy="50" r="5" fill="#fab560"/>';
    } else if(source==='floor') {
      const cells=W.rooms.map((row,y)=>row.split('').map((k,x)=>'<rect x="'+(4+x*8.45)+'" y="'+(20+y*8.45)+'" width="7" height="7" fill="'+(k==='#'?'#0c1826':'#38576a')+'"/>').join('')).join('');
      content=cells+f.crew.map(p=>'<circle cx="'+(7.5+p.x*8.45)+'" cy="'+(23.5+p.y*8.45)+'" r="4.3" fill="'+(p.id===f.crew.length-1?'#ffcd79':'#68e1cc')+'"/>').join('');
    } else {
      const load=f.lift===null||f.swap?620:0;
      content='<path d="M9 65A41 41 0 0 1 91 65" fill="none" stroke="#d3ba7f" stroke-width="6" stroke-dasharray="2 4"/>'+
        '<path d="M50 65L14 64" stroke="#ff8f71" stroke-width="3" transform="rotate('+(load/2000*180)+' 50 65)"/>'+
        '<circle cx="50" cy="65" r="5" fill="#ffe5ae"/><text x="50" y="87" text-anchor="middle" fill="#ffdfa1" font-size="15" font-family="monospace">'+load+' g</text>';
    }
    return '<svg class="scan scan-'+source+'" viewBox="'+view+'" aria-hidden="true" overflow="hidden">'+content+'</svg>';
  }
  window.TrialMap={paint,preview,exhibit};
})();
