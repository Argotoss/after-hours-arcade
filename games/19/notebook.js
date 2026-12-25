/* Observations are earned by looking at the architecture. A missed one
   remains available on the return walk. Neither the route nor the ending
   depends on completion of the sketchbook. */
(() => {
  'use strict';
  const order='AHGBCDEF';
  const roomLeaf=s=>s.room==='I'?'H':s.room;
  function discover(s) {
    const id=roomLeaf(s);
    if(!IP.folio||s.notes.includes(id))return '';
    const facing=(x,y,z,limit)=>{
      const dir=IP.basis(IP.game.camera(s,true),1).front;
      const to=IP.unit(IP.sub([x,y,z],IP.game.camera(s,true).pos));
      return IP.dot(dir,to)>limit;
    };
    let found=false;
    switch(s.room) {
      case 'A':found=s.looped;break;
      case 'B':found=s.z>7.23&&Math.abs(s.x)<2.78&&facing(0,1.86,7.035,.76);break;
      case 'C':found=s.pitch>.58&&Math.abs(s.z+3.25)<8&&facing(.42,9.5,-3.25,.84);break;
      case 'D':found=s.risen;break;
      case 'E':found=IP.atelier.aligned(s);break;
      case 'F':found=s.pitch>.265&&facing(0,6.36,8.48,.84);break;
      case 'G':found=s.z>5.1&&facing(0,2.4,0,.91);break;
      case 'I':found=IP.silver.highWater(s.room,s)&&s.pitch>.34&&facing(0,6.1,6,.83);break;
    }
    if(!found)return '';
    s.notes+=id;
    return id;
  }
  function leaf(s,k) {
    const record=IP.folio[k],got=s.notes.includes(k);
    const body=k==='D'&&s.down?'A coin from my pocket hit the floor by my shoe. Another one landed just beside it. There was a fresh heel mark in the dust overhead.':record.body;
    const contents=got?record.svg+'<p class="observation">'+body+'</p>':
      '<p class="hint">'+record.clue+'</p>';
    const spots=Array.from(order,id=>{
      const active=id===k?' aria-current="page"':'';
      const [number,name]=IP.guide.rooms[id];
      return '<button data-do="leaf-'+id+'" class="'+(s.notes.includes(id)?'inked':'')+'"'+active+' aria-label="'+name+(s.notes.includes(id)?', recorded':'')+'">'+number+'</button>';
    }).join('');
    return {title:got?record.title:IP.guide.rooms[k][1],
      html:contents+'<div class="tabs">'+spots+'</div><div class="foot"><button class="link" data-do="plan">Folding plan</button><span>'+s.notes.length+' / '+order.length+' recorded</span></div><div class="actions"><button class="main" data-do="resume">Return to the gallery</button></div>'};
  }
  IP.notebook={discover,leaf,order,roomLeaf};
})();
