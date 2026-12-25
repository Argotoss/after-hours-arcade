'use strict';

const Mementos = (() => {
  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const wrap=(label,content)=>'<svg class="object-print" viewBox="0 0 640 164" role="img" aria-label="'+label+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg>';
  const type=(x,y,text,size=14,color='#2f3330',space=2)=>'<text fill="'+color+'" x="'+x+'" y="'+y+'" font-family="Menlo,monospace" font-size="'+size+'" letter-spacing="'+space+'">'+text+'</text>';
  const grad=(id,inks,vertical=false)=>'<linearGradient id="'+id+'" '+(vertical?'x2="0" y2="1"':'')+'>'+inks.map((ink,i)=>'<stop offset="'+i/(inks.length-1)+'" stop-color="'+ink+'"/>').join('')+'</linearGradient>';
  const f=(min,max,n)=>Number((min+(max-min)*n).toFixed(1));
  function cups(s) {
    const rand=randomStream(614);
    const mug=(x,y,flip=false,full=true)=>'<g transform="translate('+x+' '+y+')">'+
      '<ellipse rx="67" ry="12" cx="-9" cy="3" fill="#060d14" opacity=".8"/>'+
      '<g transform="scale('+(flip?-1:1)+' 1)">'+
      '<path d="M37 -48C90 -59 76 -3 37 -9" fill="none" stroke="#131d24" stroke-width="15"/>'+
      '<path d="M37 -48C90 -59 76 -3 37 -9" fill="none" stroke="url(#mr-silver)" stroke-width="10"/>'+
      '<path d="M-46 -60L-40 -5Q0 15 40 -5L46 -60" fill="url(#mr-enamel)" stroke="#1b2530" stroke-width="2"/>'+
      '<path d="M-43 -17Q1 2 43 -17" fill="none" stroke="#37465b" stroke-width="3"/>'+
      '<ellipse cy="-60" rx="47" ry="12" fill="#233042"/>'+
      '<ellipse cy="-61" rx="41" ry="8" fill="#b9ac96"/>'+
      (full?'<ellipse cy="-58" rx="38" ry="5.8" fill="#351e1c"/><path d="M-31 -57Q-26 -60 -14 -60M18 -56Q26 -56 32 -59" stroke="#bf8d54" stroke-width="1.5" fill="none"/>':'')+
      '<path d="M-31 -43L-28 -21M-26 -41L-24 -28" stroke="#fff5c9" stroke-width="2" opacity=".65"/>'+
      '<path d="M30 -44l6 1 -2 6 -4 -2 M-8 -50l7 -2 2 3 -5 3" fill="#344352"/>'+
      '<g transform="translate(0,-29)" stroke="#2f414d" fill="none"><path d="M-13 5L-5 -6L1 -1L5 -8L13 5Z" stroke-width="2"/><path d="M-4 -1l2 2 2 -1" stroke-width="2"/></g>'+
      (full?'<g fill="none" stroke="#bcdee1" stroke-linecap="round"><path d="M-12 -70C-37 -92 11 -92 -8 -125" stroke-width="4" opacity=".27"/><path d="M4 -75C28 -94 -1 -98 17 -120" stroke-width="2" opacity=".38"/><path d="M-8 -79C-18 -93 20 -101 1 -135" stroke-width="6" opacity=".12"/></g>':'')+
      '</g></g>';
    const sky=repeat(57,()=>'<circle cx="'+f(0,640,rand())+'" cy="'+f(0,83,rand())+'" r="'+f(.35,1.3,rand())+'" fill="#accbda" opacity="'+f(.28,.92,rand())+'"/>');
    const wood=repeat(42,()=>'<path d="M'+f(0,620,rand())+' '+f(101,162,rand())+'h'+f(11,170,rand())+'" stroke="#b28868" opacity="'+f(.07,.22,rand())+'" stroke-width="'+f(.5,2,rand())+'"/>');
    return wrap('The red flask on the window ledge, beside '+(s.cup?'two steaming mugs.':'one full mug and an empty one.'),
      '<defs>'+grad('mr-sky',['#071625','#33546e','#cca98a'],true)+
      grad('mr-silver',['#434e5e','#f5e6ca','#80898a','#303d4a','#6c7278'])+
      grad('mr-enamel',['#717b80','#f3e8d2','#ddd3bf','#8e8d82','#4c5260'])+
      grad('mr-red',['#4c2221','#d45037','#ac382e','#882e25','#421e20'])+
      grad('mr-table',['#584335','#32282a','#181922'],true)+'</defs>'+
      '<rect width="640" height="164" fill="url(#mr-sky)"/>'+sky+
      '<path d="M0 39L72 72L106 48L140 63L191 42L270 75L320 55L350 68L424 53L485 71L544 47L639 67V99H0" fill="#263d52"/>'+
      '<path d="M0 80L55 70L123 90L209 66L283 85L336 79L410 90L510 76L551 78L640 48V107H0" fill="#132432"/>'+
      repeat(45,()=>'<rect x="'+f(0,640,rand())+'" y="'+f(82,96,rand())+'" width="2.6" height="1.7" fill="#ffc16d"/>')+
      '<path d="M0 0H43V100H0 M582 0H640V100H582 M272 0H288V100H272 M0 93H640V104H0" fill="#0b1620"/>'+
      '<path d="M42 0V98H582V0 M287 0V98" fill="none" stroke="#738391" stroke-width="2"/>'+
      '<rect y="101" width="640" height="63" fill="url(#mr-table)"/>'+wood+
      '<path d="M0 104H640M0 153H640" stroke="#281f20" stroke-width="3"/>'+
      '<path d="M0 105H640M0 155H640" stroke="#a88065" opacity=".62"/>'+
      '<g transform="translate(143,123)"><ellipse rx="88" ry="13" fill="#0b0f15" opacity=".75"/>'+
      '<path d="M38 -79C78 -86 77 -14 42 -26" stroke="#291f21" fill="none" stroke-width="14"/>'+
      '<path d="M38 -79C78 -86 77 -14 42 -26" stroke="#984626" fill="none" stroke-width="6"/>'+
      '<path d="M-30 -119H28V-91L45 -78V-5Q0 16 -45 -5V-78L-30 -91Z" fill="url(#mr-red)" stroke="#37191b" stroke-width="2"/>'+
      '<path d="M-32 -121V-98Q0 -92 32 -98V-121M-45 -16Q0 -5 45 -16V-5Q0 8 -45 -5" fill="url(#mr-silver)"/>'+
      '<path d="M-32 -108Q0 -102 32 -108M-46 -73Q0 -63 46 -73" fill="none" stroke="#401d1a" stroke-width="3"/>'+
      '<path d="M-39 -66L-39 -26M-35 -60L-35 -49" stroke="#f8a77c" opacity=".62" stroke-width="2"/>'+
      '<path d="M24 -40Q12 -29 25 -17L41 -27Z" fill="#541c1c"/><path d="M24 -40Q13 -29 25 -17" fill="none" stroke="#da6e45" stroke-width="2"/>'+
      '<g transform="rotate(-6)"><rect x="-23" y="-58" width="45" height="24" rx="3" fill="#d7c693"/>'+type(-18,-41,'MR07',14,'#41352d',1)+'</g></g>'+
      mug(325,132,true,true)+mug(491,137,false,s.cup)+
      '<g transform="translate(38 136) rotate(-8)"><rect width="127" height="6" rx="2" fill="#daa357"/><path d="M127 0L142 3L127 6Z" fill="#ebd2b0"/><path d="M137 2L142 3L137 4" fill="#2d2b26"/></g>');
  }
  function ticket(s,back=false) {
    const person=s.partner==='mara'?'M. VENN':'I. BELL';
    const punches=[...s.call].map((c,i)=>c==='1'?'<rect x="'+(59+i*39)+'" y="106" width="26" height="11" rx="5.5"/>':'<circle cx="'+(72+i*39)+'" cy="111.5" r="6"/>').join('');
    const rand=randomStream(903);
    const teeth=repeat(13,i=>'<circle cx="18" cy="'+(22+i*10)+'" r="3.3"/><circle cx="622" cy="'+(22+i*10)+'" r="3.3"/>');
    const stamp='<g transform="translate(534,82) rotate(-18)" fill="none" stroke="#944332" stroke-width="2.3" opacity=".9"><circle r="48"/><circle r="43"/><path d="M-38 -14H38M-38 14H38"/>'+
      type(-33,6,'R I D G E',14,'#813a30',0)+type(-21,32,'M R 7',12,'#813a30',1)+
      '<path d="M-15 -19L-5 -32L0 -27L6 -34L17 -19Z"/></g>';
    const front=type(54,48,'LOWER MORROW FERRY',22,'#1b4e56',2.2)+type(54,75,'SINGLE CROSSING',15,'#52514b',2)+
      '<path d="M53 88H408" stroke="#796a4d" stroke-dasharray="3 4"/><g fill="#13212a">'+punches+'</g>'+type(264,117,person,21,'#2c3936',2)+stamp;
    const reverseFace=type(52,47,'SIGNALS FROM THE PIER',18,'#8e3f31',2)+
      type(52,78,'OUTBOUND',14)+type(52,116,'RETURN',14)+
      '<g stroke-linecap="round" stroke-width="10" stroke="#274d4f"><path d="M195 72H225M257 72h1M287 72h1 M195 110h1M225 110h1M257 110h30"/></g>'+
      '<path d="M457 99H591L569 117H474Z M476 78H565L580 97H470Z M500 56H543V78H500Z M524 46H531V56H524Z" fill="#244c52"/>'+
      repeat(5,i=>'<rect x="'+(484+i*16)+'" y="84" width="8" height="7" fill="#c6bf99"/>')+
      '<path d="M452 122H595M465 130H580" stroke="#57766d" stroke-width="2"/>';
    return wrap(back?'Reverse of a ferry ticket. Depart with long short short. Return with short short long.':'A ticket punched with your signature and issued to '+person+'.',
      '<defs>'+grad('ticket-stock',['#c7aa79','#e6d9af','#c8ae7e','#efe1bc','#bda36d'])+'</defs>'+
      '<rect width="640" height="164" fill="#101d22"/><g transform="rotate(-1 320 82)"><rect x="18" y="13" width="604" height="138" fill="url(#ticket-stock)"/>'+
      repeat(70,()=>'<path d="M'+f(21,596,rand())+' '+f(17,145,rand())+'l'+f(1,17,rand())+' .6" stroke="#7f755c" opacity=".27"/>')+
      '<path d="M33 25H608V139H33Z" stroke="#665d4d" fill="none" stroke-width="1.5"/><path d="M434 15V150" stroke-dasharray="4 5" stroke="#4c5449" stroke-width="1.4"/>'+
      '<g fill="#101d22">'+teeth+'<circle cx="434" cy="13" r="8"/><circle cx="434" cy="151" r="8"/></g>'+
      (back?reverseFace:front)+'</g>');
  }
  function bridge() {
    return wrap('An empty fuse socket. The key closes, but output stays at zero watts.',
      '<defs>'+grad('mr-box',['#29343b','#101922'],true)+grad('mr-brass',['#865f3a','#ebd6a5','#987c52','#5b4637'])+'</defs>'+
      '<rect width="640" height="164" fill="url(#mr-box)"/><rect x="14" y="14" width="612" height="136" rx="6" fill="none" stroke="#606d70" stroke-width="1.4"/>'+
      type(46,45,'TX  /  FUSE',15,'#c7c9bc')+type(421,45,'OUTPUT',15,'#c7c9bc')+
      '<g stroke="#c39b66" fill="none" stroke-width="3"><path d="M47 98H111M299 98H367V112H388"/><path d="M175 98H230" stroke="#ab6844" stroke-dasharray="4 6"/></g>'+
      '<g fill="#0b121a" stroke="#60676c" stroke-width="2"><rect x="94" y="63" width="221" height="68" rx="8"/><rect x="394" y="60" width="194" height="72" rx="6"/></g>'+
      '<path d="M154 98H256" stroke="#9e6843" stroke-width="2" stroke-dasharray="4 5"/>'+
      [110,256].map(x=>'<g transform="translate('+x+' 75)"><rect width="42" height="46" rx="2" fill="url(#mr-brass)"/><path d="M8 3H34V42H8Z" fill="#141d24"/><path d="M8 3H34V17H8ZM8 28H34V43H8Z" fill="url(#mr-brass)"/><path d="M11 7H31M11 32H31" stroke="#fae2ad" stroke-width="2"/></g>').join('')+
      type(171,81,'OPEN',14,'#f19570',3)+type(420,109,'0.00 W',34,'#f7b264',3)+
      [[28,28],[612,28],[28,136],[612,136]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="5" fill="#72818a"/><path d="M'+(x-3)+' '+(y+3)+'l6 -6" stroke="#202832" stroke-width="2"/>').join(''));
  }
  function ring(s) {
    const stains=[...s.call].map((c,i)=>'<ellipse cx="'+(23+i*18)+'" cy="'+(i%2?53:48)+'" rx="'+(c==='1'?7.2:3.6)+'" ry="3.5" transform="rotate(-8 '+(23+i*18)+' 51)" fill="#6e3720"/>').join('');
    return '<svg class="cup-ring" role="img" aria-label="The four marks on the saucer match your call sign." viewBox="0 0 100 100">'+
      '<circle cx="50" cy="50" r="49" fill="#c6c7b9"/><circle cx="50" cy="50" r="46" fill="#e7dec1" stroke="#667975" stroke-width="2"/>'+
      '<g fill="none" stroke="#873e1f"><circle cx="50" cy="50" r="36" opacity=".58" stroke-width="2.5" stroke-dasharray="14 2 72 4 5 1"/>'+
      '<ellipse cx="49" cy="51" rx="34" ry="37" opacity=".42"/><path d="M56 84Q39 91 23 73" stroke-width="3" opacity=".5"/></g>'+
      '<g fill="#754428" opacity=".74"><circle cx="83" cy="65" r="2"/><circle cx="69" cy="76" r="1.25"/><circle cx="28" cy="23" r="3"/></g>'+stains+'</svg>';
  }
  return {cups,ticket,bridge,ring};
})();
