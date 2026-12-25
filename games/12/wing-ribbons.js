/* The back of each ribbon holds the drawing that first won it. */
(() => {
  'use strict';
  const {g,c,path,photo}=Art;
  const catalog=[
    ['double-act','Double act','glove',0,'Hand a ball from one kind of Oddity to another.'],
    ['carbon-copy','Carbon copy','copier',2,'Have a printed ball press a required switch.'],
    ['mixed-media','Mixed media','spring',6,'Pass a ball between an Oddity and a workshop mechanism.'],
    ['tea-break','Tea break','portal',9,'Send a ball from a teacup into a different kind of mechanism.'],
    ['tea-service','Full tea service','cups',0,'Use two separate pairs of cups on the same journey.'],
    ['shoestring','On a shoestring','parasol',1,'Finish below the part goal. One tall arc can do the work of two punches.'],
    ['scenic-route','Scenic route','bubble',0,'Win with a flight that skips a stretch of the official route.'],
    ['substitute','Surprise appointment','ball',2,'Make a different part do the job. A spare can replace a printing press.']
  ].map(([id,title,device,slot,tip])=>({id,title,device,slot,tip}));
  function insignia(device,earned){
    const tail=path('M-16 12-25 39-12 33-6 44 2 17 10 43 16 32 27 38 16 9Z',earned?'#f15b42':'#d6cdb8');
    let rim='';
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,r=i%2?25:29;
      rim+=(i?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2);
    }
    const art=type=>Office.oddTools.includes(type)?OddArt.draw(type):Art.part(Office.piece(type,0,0));
    const motif=device==='cups'?
      g('translate(-6 -5) scale(.31)',OddArt.draw('portal'))+g('translate(6 5) scale(.31)',OddArt.draw('portal',0,0,1)):
      g('translate(0 '+(device==='spring'||device==='parasol'?-5:0)+') rotate(-12) scale('+
        ({ball:.83,spring:.35,parasol:.32}[device]||.43)+')',art(device));
    const body=tail+path(rim+'Z',earned?'#ffc449':'#e0d4b8','stroke-width="2.2"')+
      c(0,0,21,'#fff8df','stroke-width="2"')+motif;
    return '<svg viewBox="-32 -32 64 79" aria-hidden="true">'+photo(body)+'</svg>';
  }
  function restore(raw,clean){
    const stored={};
    for(const {id} of catalog){
      const entry=raw?.[id];
      if(!entry||!Number.isInteger(entry.index)||!Number.isInteger(entry.score)||entry.score<0||entry.score>100)continue;
      const level=Office.levels[entry.index];
      if(!level?.wing||!Array.isArray(entry.build)||entry.build.length>40)continue;
      const build=clean(level,entry.build);
      if(build.length&&build.length===entry.build.length)stored[id]={index:entry.index,score:entry.score,build};
    }
    return stored;
  }
  function button(stored){
    const count=Object.keys(stored).length;
    return '<button id="open-ribbons">✦ Jury ribbons &nbsp; '+count+' / '+catalog.length+Art.icon('next')+'</button>';
  }
  function album(stored){
    return catalog.map(({id,title,tip,slot,device})=>{
      const record=stored[id],index=record?.index??(Office.wingStart+slot);
      const name=Office.levels[index].title;
      const action=record?'Retrieve · '+name+' · '+record.score+'/100':'Try '+name;
      return '<button class="ribbon'+(record?' earned':'')+'" data-ribbon="'+id+'">'+insignia(device,!!record)+
        '<span><b>'+title+'</b>'+tip+'<strong>'+action+'</strong></span></button>';
    }).join('');
  }
  globalThis.OddRibbons={catalog,restore,button,album};
})();
