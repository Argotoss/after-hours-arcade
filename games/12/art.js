/* Ink drawings, centered on the same pivots used by the physics engine. */
(() => {
  const N='#192f3b',cream='#fff5d9',white='#fffcf0',teal='#44b3a5',dark='#237c7b',red='#f15b42',gold='#ffc449',ochre='#dc862c',wood='#cb7438';
  const g=(t,body,attrs='')=>'<g transform="'+t+'" '+attrs+'>'+body+'</g>';
  const path=(d,f='none',attr='')=>'<path d="'+d+'" fill="'+f+'" '+attr+'/>';
  const thin=(d,f='none')=>path(d,f,'stroke-width="1.6"');
  const flat=(d,f)=>path(d,f,'stroke="none"');
  const c=(x,y,r,f,attr='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+attr+'/>';
  const rect=(x,y,w,h,r,f,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+attr+'/>';
  const label=(x,y,text,cls='script',fill=N)=>'<text class="'+cls+'" x="'+x+'" y="'+y+'" fill="'+fill+'" stroke="none">'+text+'</text>';
  const bolt=(x,y,r=4)=>c(x,y,r,cream,'stroke-width="2"')+thin('M'+(x-r*.47)+' '+(y+r*.4)+'l'+r*.94+' '+(-r*.8));
  const shine=(d,w=3)=>path(d,'none','stroke="'+white+'" stroke-width="'+w+'"');
  const photo=(body)=>'<g stroke="'+N+'" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</g>';
  const shadow=(x,y,w,h)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+N+'" opacity=".14" stroke="none"/>';
  function ramp(w) {
    const l=w/2;
    return g('translate('+(-l)+' 0)',
      rect(2,-3,w,16,4,N,'stroke="none" opacity=".17"')+
      rect(0,-8,w,17,3,'#f2a335')+flat('M3-6h'+(w-6)+'v6H3Z','#ffda67')+
      thin('M2 3H'+(w-2)+'M25 0h19m4 0h6m25 -3h32 M'+(w-35)+' -2h-19m-6 0h-4')+
      [0,w-19].map(x=>g('translate('+x+' 0)',rect(0,-9,19,19,3,teal,'stroke-width="2.5"')+bolt(9.5,0,4))).join('')+
      thin('M'+(w*.61)+' 5l4 -3m4 3l4 -3m4 3l4 -3'));
  }
  function belt(w) {
    const l=w/2-14;
    return rect(-w/2+2,-9,w,29,15,N,'stroke="none" opacity=".16"')+
      rect(-w/2,-14,w,28,14,dark)+rect(-w/2+4,-10,w-8,20,10,teal,'stroke-width="1.8"')+
      Array.from({length:Math.max(1,Math.floor(w/30)-1)},(_,i)=>g('translate('+((i-(Math.max(1,Math.floor(w/30)-1)-1)/2)*27)+' 0)',path('M-7 -6h7l7 6 -7 6h-7l7-6Z',cream,'stroke-width="1.5"'))).join('')+
      [-l,l].map(x=>g('translate('+x+' 0)','<g class="roller">'+c(0,0,10,gold,'stroke-width="2.5"')+bolt(0,0)+thin('M0-8v2M0 6v2M6 0h2M-6 0h-2')+'</g>')).join('')+
      path('M'+(-l+13)+' -12h'+Math.max(0,2*l-26)+'m0 24h-'+Math.max(0,2*l-26),'none','stroke-dasharray="2 7" stroke-width="3"');
  }
  function ball(isRed) {
    return c(0,0,17,isRed?red:'#9ab9bb')+
      flat('M-14 3Q0 21 15 -2C17 16 -9 24 -14 3',isRed?'#bc3b2a':'#5e7d86')+
      shine('M-11 -3Q-9 -10 -3 -11',4)+c(2,-11,1.7,white,'stroke="none"')+thin('M8 9l2 -3');
  }
  function bell(p) {
    const color=p.goal?gold:teal,low=p.goal?ochre:dark;
    return '<g class="dome">'+rect(-3,-25,6,9,2,low)+rect(-9,-27,18,6,3,color)+
      path('M-26 11Q-26 -17 0 -18Q26 -17 26 11Z',color)+
      flat('M7-15Q24 -10 24 9H12Q19 -4 7 -15',low)+shine('M-17 1Q-15 -7 -8 -9',4)+
      thin('M15 5l4 -5m-1 7l3 -4')+rect(-29,8,58,8,4,color)+
      rect(-25,16,50,5,2,low,'stroke-width="2"')+'</g>'+rect(-32,21,64,8,3,N)+shine('M-26 24h13',1.8)+
      (p.on?g('translate(0 -46)',c(0,0,13,dark)+path('M-6 0l4 4 8-9','none','stroke="white"')):'');
  }
  function part(p) {
    const w=Office.size(p).w;
    switch(p.type) {
      case 'ball':return ball(p.red);
      case 'ramp':return ramp(w);
      case 'belt':return belt(w);
      case 'bell':return bell(p);
      case 'spring':return rect(-34,36,68,9,3,'#638996')+bolt(-26,40,2.6)+bolt(26,40,2.6)+
        path('M-16 35L18 28 -18 21 18 14 -16 7','none','stroke-width="8"')+
        path('M-16 35L18 28 -18 21 18 14 -16 7','none','stroke="#a6c8c8" stroke-width="3"')+
        '<g class="pad">'+rect(-38,-8,76,16,5,red)+shine('M-31-3h28',2)+thin('M-33 3h66')+'</g>';
      case 'lever':return path('M-18 27L-6 1Q0-8 6 1L18 27Z',gold)+rect(-21,24,42,6,2,ochre)+
        rect(-w/2,-7,w,14,4,red)+shine('M-'+(w/2-6)+' -3h'+(w/2-20),2)+c(0,0,11,gold)+bolt(0,0,5);
      case 'fan':return path('M-23 -7h28l12 41h-43Z',dark)+rect(-30,30,51,7,3,teal)+rect(-29,-16,38,32,12,gold)+
        thin('M-22-6v10m5 -10v10m5 -10v10')+path('M4-31C-9-24 0 -6 9 -3Q-14 16 6 29Q23 31 16 0Q28 -29 4-31Z',red)+
        c(10,0,7,gold)+rect(18,-35,7,70,3,teal)+thin('M27 -23h9m-9 10h16M27 1h10M27 15h15');
      case 'switch':return rect(-34,6,68,14,3,'#66868b')+bolt(-25,13,3)+bolt(25,13,3)+
        rect(-17,p.on?1:-11,34,p.on?7:19,4,p.on?teal:red)+shine(p.on?'M-10 4h13':'M-10 -6h13',2.4);
      case 'gate':return rect(-w/2,-8,w,16,2,gold)+Array.from({length:Math.floor(w/20)},(_,i)=>flat('M'+(-w/2+2+i*20)+' 7l7-14h9l-7 14Z',N)).join('');
    }
  }
  function iconPart(type) {
    const p=Office.piece(type,0,0), box={
      ramp:'-118 -56 236 112',ball:'-29 -22 58 44',lever:'-108 -50 216 110',spring:'-53 -15 106 68',
      belt:'-107 -48 214 96',fan:'-49 -43 98 86',bell:'-46 -34 92 69',switch:'-48 -26 96 55',gate:'-105 -52 210 104'
    }[type];
    if(type==='ramp') p.w=157;
    if(type==='belt') p.w=156;
    if(type==='gate') p.w=146;
    return '<svg viewBox="'+box+'" aria-hidden="true">'+photo(g('rotate('+({ramp:-18,lever:-10,belt:-7,gate:-20}[type]||0)+')',part(type==='bell'?{...p,goal:true}:p)))+'</svg>';
  }
  function bedside(awake) {
    return g('translate(839 300)',
      shadow(99,133,156,9)+
      /* turned wooden bedside table */
      [-30,30].map(x=>g('translate('+x+' 0)',rect(-5,47,10,79,4,wood)+c(0,124,6,ochre))).join('')+
      rect(-39,36,78,40,5,wood)+rect(-32,43,64,25,4,'#e5a056','stroke-width="2"')+c(0,55,5,gold,'stroke-width="2"')+
      rect(-45,29,90,10,3,'#e6a14e')+thin('M-24 48h14M14 63h11')+
      /* headboard */
      path('M182 65V-57Q187-93 222 -80L232 68Z','#ba673b')+
      path('M191 31V-53Q197 -77 218-70V31Z','#e7a655','stroke-width="2"')+
      rect(218,-86,14,211,5,wood)+rect(216,-86,18,12,4,gold)+c(225,-94,11,gold)+shine('M220-96l2-3')+
      /* mattress and pillow */
      rect(55,32,163,39,12,cream)+thin('M70 56h143M71 60h142')+
      path('M123 36Q134 11 163 -22Q177-41 199 -35Q213-40 208-24Q217 3 202 31Q194 48 164 43Z',white)+
      thin('M195 -26q10-2 7 11m4 22l-5 8M196 17l-3 5')+
      '<g class="sleeper" transform="'+(awake?'translate(-25 -17) rotate(-17 150 0)':'')+'">'+
      /* drooping striped nightcap */
      path('M114-39Q103 -64 128-87Q159-113 196-90Q211-83 215-51Q198-65 182-62L172 -23Z',teal)+
      path('M127 -85Q148-85 163-66L175-56L187-63Q172-93 150-98Q133 -94 127-85Z',cream,'stroke-width="2"')+
      thin('M187 -86q14 6 17 20M197-77l-2 7')+c(213,-50,10,white)+
      /* face */
      path('M125-58C152-77 183-56 183-32Q191-18 180-4Q180 17 159 24L142 30Q126 26 117 17Q99 17 104 0Q94-14 113-23Q107-43 125-58Z','#ffc18c')+
      path('M178 -20q16-10 14 6t-16 8','#ffac75')+thin('M184-15q5-2 2 4')+
      path('M106 -40Q110-64 132-69Q167-77 187-38L181-28Q167-27 159-43Q137 -59 113-35Z',white)+
      thin('M121-53l-2-5m13 1l-1-6m12 6l1-6m10 11l2-6m7 13l4-5m3 13l5-4')+
      path('M161-29Q173-30 177-18L173-9L166-17L163-13Z',N)+
      (awake?c(130,-22,8,white)+c(128,-21,3,N)+c(150,-19,7,white)+c(147,-19,2,N):path('M121-21q4 6 10 1M142-18q4 6 10 1'))+
      path('M121-30q4-3 9-1M144-29l8 3')+
      flat('M144-7q13-8 16 1q-2 8-14 5Z','#f98e68')+
      (awake?c(126,14,7,N):path('M118 6q12 18 18 3Z',N))+
      path('M125-5Q115 -8 108 -3Q98 2 92 -5Q89 12 111 12Q123 12 127 4Q142 22 157 6Q160 3 157-1Q150 5 140-3Q135-7 125-5Z',N)+
      thin('M100 6l7 2m35-3l7 2')+
      path('M125-22Q110-30 103-19Q92 -2 117-2Q131 -4 125-22Z','#ff9b72')+shine('M108-17l3 -2',2)+
      '</g>'+
      /* quilt */
      path('M57 51Q41 35 64 18Q82 -14 112 4Q132 1 152 22Q165 43 152 75Q124 90 93 71L62 70Z',teal)+
      flat('M66 54Q104 55 113 31Q134 32 139 16Q162 39 150 73Q128 85 92 69H64Z','#218880')+
      thin('M60 32Q84 36 96 3M65 55Q108 55 119 7M94 69Q143 62 141 17M118 78Q145 72 153 54M69 14Q96 17 112 76M55 32Q81 39 87 69M98 2Q127 19 135 77')+
      path('M134 11Q146 5 156 14Q174 36 164 77Q153 83 145 77Q153 39 134 11Z',cream)+
      path('M125 14q-1-12 8-10q4-6 10-1q10-1 11 10l-2 9q-5 7-10 1q-5 4-9-2q-8 0-8-7Z','#ffc18c','stroke-width="2.4"')+thin('M132 20l-1-7m10 10l-2-8m9 8l-1-7')+
      /* frame */
      rect(49,78,175,16,3,wood)+thin('M58 84h41m7 0h16m42 5h43')+
      rect(48,17,15,109,5,wood)+c(55,10,12,gold)+shine('M49 8l3 -4')+rect(45,22,20,8,3,gold)+
      rect(46,111,19,12,4,ochre)+rect(216,112,18,12,4,ochre)+
      (awake?g('translate(117 -112)',label(0,0,'!','zzz',red)):
        '<g class="snore">'+g('rotate(-10 111 -99)',label(99,-96,'Z','zzz small'))+g('rotate(9 128 -122)',label(120,-122,'Z','zzz'))+g('rotate(-9 160 -143)',label(150,-148,'Z','zzz large'))+'</g>'));
  }
  const glyphs={
    play:'M6 3l14 9-14 9Z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
    undo:'M9 5L3 11l6 6M3 11h11a6 6 0 0 1 6 6v2',redo:'M15 5l6 6-6 6m6-6H10a6 6 0 0 0-6 6v2',
    reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',rewind:'M11 5l-9 7 9 7V5zM22 5l-9 7 9 7V5z',
    sound:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6l-6 6',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9q0-3 3-3c4 0 4 4 2 5l-2 2v1m0 3v.2',
    bulb:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM9 20h6m-5 2h4M10 9l2 2 2-2m-2 2v6',
    folder:'M2 18V5q0-2 2-2h6l3 3h7q2 0 2 2v2M2 20l3-10h18l-3 10H2z',
    sandbox:'M4 13h16l-2 8H6zM6 13l2-5 5-1 4 6m-4-6 3-5 3 2-2 3-2-1M3 13h18',
    close:'M5 5l14 14m0-14L5 19',remove:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7',
    right:'M21 5v6h-6m6 0a9 9 0 1 0-2 7',left:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
    plus:'M4 12h16M12 4v16',check:'M3 13l6 6L21 5',next:'M4 12h16m-7-7 7 7-7 7',
    down:'M6 9l6 6 6-6',copy:'M9 8h12v13H9zM15 8V3H3v13h6',drag:'M8 10V4a2 2 0 0 1 4 0v7m0-4a2 2 0 0 1 4 0v4m0-2a2 2 0 0 1 4 0v7l-4 6H9l-7-9c-1-3 2-4 3-2l3 3v-4'
  };
  function icon(name){
    return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause','rewind'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[name]+'"/></svg>';
  }
  function logo(){
    return '<svg viewBox="0 0 78 58" class="trademark" aria-hidden="true">'+photo(
      path('M27 14Q13 17 3 9Q1 19 12 23L6 22Q5 29 18 31L13 33Q17 41 30 36L40 25Z',cream)+
      thin('M10 19l11 4m-7 5l9 1')+
      g('rotate(19 42 27)',path('M32 40Q32 35 28 31C8 3 66 -8 58 24Q57 30 51 35L49 40Z',gold)+
      shine('M30 20q0-7 7-9',3)+path('M39 40l-5-17 7 4 6-5-4 18','none','stroke-width="2.5"')+
      rect(31,39,19,11,4,teal)+thin('M32 47l17-4')+path('M36 50q4 8 9 0Z',cream))+
      path('M58 10l5-6M66 18l9-2M65 27l6 4M19 5l3 3','none','stroke="'+gold+'" stroke-width="3"'))+'</svg>';
  }
  globalThis.Art={N,cream,white,teal,dark,red,gold,g,path,flat,c,rect,label,photo,shadow,part,iconPart,bedside,icon,logo};
})();
