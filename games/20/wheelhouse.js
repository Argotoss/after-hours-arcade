'use strict';
// A passenger's-eye view through the three panes of the model wheelhouse.
window.Wheelhouse=(()=>{
  const ink='#1c1c24',light='#fff1ba',sea='#2c6973';
  const stroke=(d,c=ink,w=1.6,a='')=>P(d,'none',c,w,'stroke-linejoin="round" stroke-linecap="round" '+a);
  const gold='url(#wh-gold)',wood='url(#wh-oak)';
  const rivet=(x,y)=>C(x,y,4.7,ink)+C(x-.2,y-.5,3.8,gold)+stroke('M'+(x-1.6)+' '+(y+1)+'l3-3','#44230d',1.3);
  const pair=art=>art+'<g transform="translate(650 0) scale(-1 1)">'+art+'</g>';
  const vertical='x1="0" x2="0" y1="0" y2="100%"';
  function paint(north){
    return '<defs>'+
      gradient('wh-gold','7d3e21 dfa951 fde8a6 a56534 713516 efa85e',vertical)+
      gradient('wh-oak','321820 742e1c ad5a2c 703624 391f1c',vertical)+
      gradient('wh-sky',north?'0d1b3d 164967 388482 92e7b5':'1b2b4a 724765 e67650 f8bd75',vertical)+
      gradient('wh-sea',north?'3d8793 194860 122337':'bd6e59 4e5077 182936',vertical)+
      '<radialGradient id="wh-glow"><stop stop-color="#fffad5"/><stop offset=".26" stop-color="#ffd673" stop-opacity=".85"/><stop offset="1" stop-color="#ff9950" stop-opacity="0"/></radialGradient>'+
      '<clipPath id="wh-border"><rect x="4" y="4" width="642" height="288" rx="13"/></clipPath>'+
      '</defs>';
  }
  function landscape(s){
    const rand=seed(658),north=s.lens;
    const aurora=P('M-16 80C92 16 201 104 318 58S482 54 674 12V-10H-16Z','#7ff7c829')+
      P('M-10 91C92 41 212 126 316 64S552 53 671 32C498 71 443 34 325 80S82 60-10 91Z','#baffe553');
    const horizon=R(0,0,650,160,0,'url(#wh-sky)')+
      (north?aurora:P('M6 105Q66 86 110 99Q129 79 174 103H230M380 97Q420 80 436 90T526 84L551 92Z','#ffd99963'))+
      many(75,()=>C(Math.floor(rand()*645),Math.floor(rand()*90+10),rand()+.32,light))+
      C(92,75,38,'url(#wh-glow)')+P('M97 53A23 23 0 1 0 111 92A27 27 0 0 1 97 53Z',light)+
      star(273,52,(s.memories&1) ? .8 : .45,light)+star(302,42,(s.memories&1) ? .6 : .3,light)+
      P('M-5 138L30 99L79 124L121 102L152 113L199 90L270 121L309 115L367 99L407 124L446 88L529 134L572 97L672 141V181H-5Z',north?'#27516a':'#80485a')+
      P('M-18 134Q54 93 86 137Q144 99 178 126Q240 80 276 136Q339 108 403 127Q484 106 529 132Q570 95 681 124V170H-18Z','#283044');
    const houses=many(32,i=>{
      const h=Math.round(12+rand()*22);
      return G(i*21-5,156-h,
        P('M0 0L10-10L22 0V'+h+'H0Z',i%3?'#1f2636':'#342636',ink)+
        R(4,4,4,7,0,i%3?'#ec9e53':'#261d29')+R(13,5,4,6,0,i%4?'#513238':'#efd786'));
    });
    const tower=G(133,143,
      P('M-12 8L-5-49H5L12 8Z','#f0deb2',ink,2)+P('M-7-32L7-38L8-28L-9-22Z','#a84234')+
      R(-7,-59,14,12,1,light,ink,2)+P('M-10-59L0-69L10-59Z',ink)+
      stroke('M-10-48H10M0-70V-74',ink,2)+C(0,-54,21,'url(#wh-glow)')+
      P('M2-55L233-77L231-38Z','#fff2ab24'));
    const shop=G(321,140,
      R(-45,-37,90,54,1,'#b76737',ink,3)+R(-37,-34,74,50,1,'#1c4747',ink,2)+
      R(-37,-34,74,14,1,'#823428',ink,1.3)+T(0,-23,10,'SECONDHAND',light,'font-weight="bold" letter-spacing=".25"')+
      P('M-54-36L0-70L55-36L45-31H-45Z','#432935',ink,2)+
      P('M-43-42L0-68L42-42L0-60Z','#cb6636')+
      C(0,-47,8,gold,ink,1.4)+stroke('M-3-50L0-47L4-51',ink,1.4)+
      R(-32,-16,42,26,1,'#faaf52',ink,2)+R(15,-17,17,33,1,'#712b22',ink,2)+R(18,-14,11,14,1,'#f3a448')+
      stroke('M-11-15V10M-31-5H10M-29 5L-24-2L-19 6M-3 5L2-2L5 0',ink,2.1)+C(-21,-2,15,'url(#wh-glow)')+
      '<g class="wh-answer">'+C(-20,-2,75,'url(#wh-glow)')+star(-20,-2,2.1,light)+'</g>');
    const harbor=R(0,156,650,119,0,'url(#wh-sea)')+
      many(75,()=>stroke('M'+Math.round(rand()*649)+' '+Math.round(160+rand()*72)+'h'+Math.round(rand()*20+4),'#d0ebe748',1+rand()))+
      [94,133,298,328,443].map(x=>many(7,i=>stroke('M'+Math.round(x+rand()*18-14)+' '+(158+i*4)+'h'+Math.round(4+rand()*13),'#ffd978ad',1.6))).join('')+
      '<g class="wh-answer">'+many(7,i=>stroke('M'+(281+i%3*8)+' '+(161+i*5)+'h'+(40-i*3),light,3))+'</g>';
    return horizon+houses+tower+shop+harbor;
  }
  function wheel(){
    const spoke=G(0,0,R(-5,-87,10,69,4,wood,ink,1.6)+R(-9,-113,18,35,7,wood,ink,2)+
      stroke('M-5-107V-93','#f0a36d',1.6)+R(-10,-94,20,7,1,gold,ink,1.5));
    const rim=C(0,0,76,'none',ink,23)+C(0,0,76,'none','#783622',18)+
      C(0,0,81,'none','#cf6d39',3)+C(0,0,71,'none','#b98549',1.3);
    return G(169,299,'<g class="wh-wheel">'+many(8,i=>G(0,0,spoke,45*i+13))+rim+
      many(8,i=>G(0,0,rivet(0,-76),45*i+13))+C(0,0,28,gold,ink,3)+C(0,0,19,'#123240',ink,1.5)+
      star(0,0,1.2,light)+'</g>',0,cast);
  }
  function frame(s){
    const post=G(191,0,P('M-7-10H7L25 229L8 241Z',wood,ink,3)+stroke('M1 0L17 215','#e19346',2.8)+
      stroke('M5 0L21 215','#582c1b',2)+rivet(5,63)+rivet(15,192));
    const glass=P('M14 31H175L19 121ZM210 32H315L221 95ZM468 32H579L462 87Z','#fff4c813')+
      P('M12 135L174 44L148 69L13 147Z','#fffbee0f');
    const compass=G(362,256,
      C(0,0,43,wood,ink,3)+C(0,0,38,gold,ink,1.8)+C(0,0,32,'#f0d7a2',ink,2)+
      many(24,i=>G(0,0,stroke('M0-29V-'+(i%3?26:23),'#70462d',1.4),i*15))+
      G(0,0,P('M-5 0L0-21L5 0Z','#ad3b24',ink)+P('M-5 0L0 21L5 0Z',sea,ink),s.drive?33:-22)+
      C(0,0,4,gold,ink,1.5));
    return glass+pair(post)+R(0,0,650,30,4,wood,ink,3)+R(0,22,650,7,2,gold,ink,1.4)+
      many(12,i=>rivet(22+i*55,12))+pair(R(0,24,17,212,1,wood,ink,3)+stroke('M13 28V220','#efae65',2))+
      R(0,220,650,93,0,wood,ink,3)+R(0,221,650,10,2,gold,ink,2)+R(0,235,650,48,3,'#244443',ink,2.2)+
      R(4,239,642,40,2,'none','#c99a5c',1.3)+many(10,i=>rivet(i*66+28,226))+
      compass+wheel()+G(508,259,R(-77,-15,154,30,4,gold,ink,1.5)+rivet(-66,0)+rivet(66,0)+
        T(0,5,15,'S T A R L I N G','#452413','font-weight="bold"'));
  }
  function cord(){
    const barrel=G(535,26,
      R(-27,-15,54,22,5,gold,ink,2.2)+rivet(-19,-5)+rivet(19,-5)+
      R(-11,-9,22,30,4,wood,ink,2)+R(-15,8,30,13,3,gold,ink,2));
    const rope=stroke('M535-48V122',ink,9)+stroke('M535-48V122','#d7af71',6)+
      many(27,i=>stroke('M532 '+(i*6-40)+'l6 3','#8a6334',1.2));
    const pull=G(535,130,
      C(0,9,23,'none',ink,14)+C(0,9,23,'none',gold,9)+
      R(-38,-15,76,23,10,'#963522',ink,2.4)+
      R(-32,-11,64,5,2,'#e56d3a')+R(-11,-22,22,37,5,gold,ink,1.7)+
      rivet(0,-3)+stroke('M-5 29Q4 32 12 27',light,1.8),0,cast);
    return '<g id="wh-control" role="button" tabindex="0" aria-label="Pull the whistle cord">'+
      '<g id="wh-line">'+rope+pull+'</g>'+barrel+
      stroke('M525 179L535 189L545 179M535 171V189',light,3.2)+
      '<rect class="hot" x="478" y="44" width="114" height="157" rx="24"/></g>';
  }
  function art(s){
    return '<svg class="wheelhouse" viewBox="0 0 650 296" aria-label="At the wheel of Starling, facing the shop across the water">'+
      paint(s.lens)+'<g clip-path="url(#wh-border)">'+landscape(s)+frame(s)+cord()+
      R(3,3,644,290,13,'url(#patina)',ink,5).replace('<rect','<rect pointer-events="none"')+'</g>'+
      R(3,3,644,290,13,'none','#874c2a',4)+'</svg>';
  }
  function connect(signal){
    const svg=document.querySelector('.wheelhouse'),handle=$('wh-control'),line=$('wh-line');
    const reveal=()=>{
      svg.classList.remove('calling');
      void svg.getBoundingClientRect();
      svg.classList.add('calling');
      signal();
    };
    let drag;
    const at=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).y;
    function release(){
      const d=drag;drag=null;
      if(d&&handle.hasPointerCapture(d.pointer))handle.releasePointerCapture(d.pointer);
      line.removeAttribute('transform');
      line.classList.remove('drawing');
    }
    handle.addEventListener('pointerdown',e=>{
      if(drag||!e.isPrimary||e.button)return;
      drag={y:at(e),pointer:e.pointerId};
      handle.setPointerCapture(drag.pointer);
      line.classList.add('drawing');
    });
    handle.addEventListener('pointermove',e=>{
      if(drag?.pointer===e.pointerId){
        drag.dy=at(e)-drag.y;
        line.setAttribute('transform','translate(0 '+Math.min(49,Math.max(0,drag.dy))+')');
      }
    });
    handle.addEventListener('pointerup',e=>{
      if(drag?.pointer!==e.pointerId)return;
      const valid=drag.dy==null||Math.abs(drag.dy)<8||drag.dy>15;
      release();
      if(valid)reveal();
    });
    handle.addEventListener('pointercancel',release);
    handle.addEventListener('lostpointercapture',release);
    handle.addEventListener('keydown',e=>{
      if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)reveal()}
    });
    handle.addEventListener('click',e=>{if(!e.detail&&e.pointerType==null)reveal()});
    $('soundWhistle').onclick=reveal;
  }
  return {art,connect};
})();
