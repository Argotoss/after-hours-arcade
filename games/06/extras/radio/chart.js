// Merrow Basin hydrographic sheet, with a second survey from before the rise.
const chart = (() => {
  const $ = id => document.getElementById(id);
  const ns = 'http://www.w3.org/2000/svg';
  function svg(parent, name, attributes) {
    const node = document.createElementNS(ns,name);
    for(const [key,value] of Object.entries(attributes)) node.setAttribute(key,value);
    parent.append(node);
    return node;
  }
  const path = (parent,d,stroke,width=1,fill='none',extra={}) =>
    svg(parent,'path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round',...extra});
  // A fixed seed keeps the streets and soundings aligned over repeat visits.
  let seed=807;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  const coast=$('coast'), history=$('history');
  const land = [
    'M-70 -50H427L393 9 372 14 352 39 320 49 308 65 295 70 282 91 267 101 260 111 239 114 229 106 209 108 202 103 184 105 170 93 151 94 143 106 147 115 131 128 112 131 94 148 72 147 60 163 39 164 30 180 8 182-33 216H-70Z',
    'M-30 215L17 212 37 215 54 205 73 215 71 225 83 234 76 252 96 265 106 288 121 304 152 307 169 321 195 320 214 338 243 352 255 400H-30Z',
    'M276 410L299 356 292 343 311 329 325 325 335 302 348 299 346 285 363 274 363 262 382 254 401 254 410 266 426 274 434 288 465 299 478 297 497 307 530 308 551 323 570 319 610 340 636 347 661 334 690 336 703 317 735 320 757 302 778 306 798 288 823 288 864 287V410Z',
    'M493 -45L516 9 527 19 546 26 555 43 576 46 590 69 623 62 635 70 646 90 656 87 670 95 690 90 705 102 729 100 732 111 744 112 750 129 768 135 787 159 816 167 844 194V-45Z',
    'M445 68L452 53 473 42 485 46 488 59 469 66 458 76Z',
    'M213 248L221 237 239 231 255 232 261 242 252 248 230 246 220 252Z',
    'M693 249L701 233 724 227 729 231 722 239 710 241 703 251Z'
  ];
  const banks=land.join(' ');
  for (const [width,color] of [[96,'#92c4b515'],[93,'#193f4d'],[56,'#73aba34d'],[54,'#214c56'],[33,'#87b6a48c'],[31,'#25555d'],[15,'#64978b'],[13,'#396764'],[3.5,'#14363f']]) {
    path(coast,banks,color,width);
  }
  path(coast,banks,'#86ac90',1.3,'#365955');
  path(coast,banks,'none',0,'url(#hatch)');
  function blocks(parent,d,id,angle,light,dark,old) {
    const clip=svg(parent,'clipPath',{id});
    path(clip,d,'none',0,'white');
    const streets=svg(parent,'g',{'clip-path':'url(#'+id+')'});
    const inner=svg(streets,'g',{transform:'rotate('+angle+' 400 180)'});
    let blocks='',houses='';
    for(let y=-160;y<540;y+=25){
      for(let x=-130;x<1000;x+=38){
        if(rand()<.21) continue;
        blocks+='M'+x+' '+y+'h32v19h-32z';
        for(let i=0;i<4;i++){
          if(rand()<.43) continue;
          const width=Math.floor(3+rand()*5);
          houses+='M'+(x+2+i*7)+' '+(y+2)+'h'+width+'v'+Math.floor(4+rand()*9)+'h-'+width+'z';
        }
      }
    }
    path(inner,blocks,light,old?1.15:.8,dark);
    path(inner,houses,'none',0,light);
    path(streets,'M-40 80Q125 54 255 90T472 45L613 9 890 120M-50 214L148 337 311 376 389 269Q510 382 692 371L835 292',dark,6);
    path(streets,'M-40 80Q125 54 255 90T472 45L613 9 890 120M-50 214L148 337 311 376 389 269Q510 382 692 371L835 292',light,1.1);
  }
  // Upper and lower banks were built on different grids.
  blocks(coast,land.slice(0,2).join(' '),'western-shore',-26,'#9bba9257','#284b4b99');
  blocks(coast,land.slice(2,4).join(' '),'eastern-shore',24,'#96b49566','#2a494998');
  for(const [x,y,a] of [[77,237,-84],[248,110,0],[391,255,180],[674,93,0],[130,119,37],[730,98,10],[356,279,130]]){
    const pier=svg(coast,'g',{transform:'translate('+x+' '+y+') rotate('+a+')'});
    path(pier,'M-5 -7H5V16H11V21H-11V16H-5Z','#193c40',1.2,'#90a586');
    path(pier,'M-3 -1H3M-3 3H3M-3 7H3M-3 11H3','#446863',1.2);
  }
  // Depth soundings on the current survey.
  for(const [x,y,d] of [[38,196,7],[148,166,19],[158,262,16],[282,202,18],[302,281,13],[351,115,23],[382,68,31],[432,164,29],[457,259,16],[503,100,21],[522,276,12],[585,266,16],[608,123,24],[668,303,9],[764,188,12],[750,266,7],[534,57,18]]){
    const label=svg(coast,'text',{x,y,fill:'#add3c190','font-family':'monospace','font-size':10,'font-style':'italic'});
    label.textContent=d;
  }
  const submerged='M277 78L323 62 355 86 417 79 447 99 476 104 499 129 538 119 586 127 597 158 638 168 659 191 671 224 649 240 627 230 593 250 566 240 550 246 492 222 473 232 431 222 416 174 378 156 339 197 309 182 316 147 286 110Z';
  path(history,submerged,'#f3bf72',1.5,'#c38b4636',{'stroke-dasharray':'5 3'});
  blocks(history,submerged,'old-streets',-24,'#f5cb8599','#76583747',true);
  path(history,'M245 110L328 174 402 137 455 151 487 173 535 149 598 208 628 194 654 129 673 92M493 217L535 149 549 111','#ffcd88',2.2);
  for(const [x,y] of [[497,140],[510,135],[523,130],[485,148],[499,154],[512,149],[525,144]]){
    svg(history,'circle',{cx:x,cy:y,r:3.3,fill:'#967c4e',stroke:'#ffdea3','stroke-width':1});
  }
  // Each leg has one cubic Bézier segment. Recorded time interpolates along its length.
  const stops = [
    {t:0,x:100,y:237,name:'South Stair',lower:true,fare:0},
    {t:8,x:251,y:132,name:'Cinder Mill',fare:1,curve:'C156 235 161 132'},
    {t:12,x:328,y:174,name:'Gate Three',sample:true,lower:true,curve:'C283 132 309 147'},
    {t:16,x:392,y:237,name:'West Lock',lower:true,fare:2,curve:'C347 201 358 227'},
    {t:24,x:526,y:182,name:'Orchard Row',sample:true,curve:'C455 256 470 181'},
    {t:34,x:626,y:198,name:'Bell Buoy',sample:true,lower:true,curve:'C564 182 598 214'},
    {t:40,x:674,y:112,name:'North Pier',fare:3,curve:'C658 180 670 153'}
  ];
  const legs=stops.slice(1).map((end,i)=>{
    const start=stops[i];
    const d='M'+start.x+' '+start.y+end.curve+' '+end.x+' '+end.y;
    path($('tracks'),d,'#0b2637b0',6.5);
    const trace=path($('tracks'),d,'#f8e6be',3,'none',{'stroke-dasharray':'8 6'});
    const passed=path($('tracks'),d,'#ff926b',4.2);
    const length=trace.getTotalLength();
    passed.style.strokeDasharray=length;
    return {start,end,length,trace,passed};
  });
  const clamp=n=>Math.min(1,Math.max(0,n));
  function position(t) {
    for(const leg of legs){
      const {start,end,length,trace,passed}=leg;
      const ratio=clamp((t-start.t)/(end.t-start.t));
      passed.style.strokeDashoffset=(1-ratio)*length;
      if(t<start.t || (t>=end.t && t!==40)) continue;
      const {x,y}=trace.getPointAtLength(length*ratio);
      const next=trace.getPointAtLength(Math.min(length,length*ratio+1));
      const last=trace.getPointAtLength(Math.max(0,length*ratio-1));
      const angle=Math.atan2(next.y-last.y,next.x-last.x)*180/Math.PI;
      $('vessel').setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')');
    }
  }
  // Time scale. Short red notches are landings, diamonds are microphone cues.
  const wave=$('trace');
  const lines=svg(wave,'g',{'stroke-linecap':'round'});
  let wavePath='';
  for(let i=0;i<=150;i++){
    const t=i/150*40;
    const distance=Math.min(...stops.map(s=>Math.abs(s.t-t)));
    const height=2+rand()*4+Math.max(0,1-distance/1.82)*(4+rand()*8);
    wavePath+='M'+i*4+' '+(23-height)+'v'+(height*2);
  }
  path(lines,wavePath,'#87afab',2.35);
  for(const stop of stops){
    const x=stop.t*15;
    if(stop.sample) continue;
    path(wave,'M'+x+' 1v39','#ffe2ab',1.8);
    path(wave,'M'+(x-3)+' 1h6v5h-6Z','none',0,'#ffe2ab');
  }
  const signals=svg(wave,'g',{opacity:0});
  for(const s of stops.filter(s=>s.sample)){
    const x=s.t*15;
    s.marker=svg(signals,'g',{});
    path(s.marker,'M'+x+' 7v34','#ffc578',2.4);
    path(s.marker,'M'+x+' 0l6 5-6 5-6-5Z','none',0,'#ffca82');
  }
  function layers(old,mic,solved){
    history.setAttribute('opacity',old?1:0);
    signals.setAttribute('opacity',mic||old||solved?1:0);
    // Keep the found landing on the private timeline after the survey is folded up.
    for (const s of stops) {
      if(s.marker) s.marker.setAttribute('opacity',mic||old||s.name==='Orchard Row'?1:0);
    }
  }
  return {stops,position,layers};
})();
