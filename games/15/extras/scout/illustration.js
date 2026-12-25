const ScoutArt = (() => {
  'use strict';
  function repeat(n,f){return Array.from({length:n},(_,i)=>f(i)).join('')}
  const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
  const move=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
  const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const rect=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
  const ink='#152535', milk='#fff2d6', gold='#ffc448';
  const svg=(w,h,body,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  const badge=svg(64,72,
    path('M3 4H61V37Q61 56 32 69Q3 56 3 37Z',gold)+
    path('M7 8H57V37Q57 54 32 64Q7 53 7 37Z',ink)+
    path('M9 10H55V36Q55 52 32 62Q9 51 9 36Z',gold)+
    path('M9 34L19 24L27 23L32 18L41 17L49 21L45 22L53 30L48 29L54 41L48 38L50 46L32 60L17 49L28 34L29 29L19 30Z',ink)+
    path('M28 22L37 22L34 26L30 25ZM15 31L20 26L27 26L24 28Z',gold)+dot(33,23,1,milk)+
    path('M28 43L36 32L32 43L43 34L39 42L31 50L34 44L25 51Z','#3c5264'),'badge');
  const skins=[['#ffcea8','#dc906c','#ab5642'],['#ebb28a','#cb7756','#974931'],['#ca8255','#a25539','#7a392a'],['#a96242','#823e31','#51292b'],['#854634','#683329','#42252b']];
  function face(i,rook=false){
    const p=Reports.players[i], [tone,hair,beard,shirt,trim]=p.looks;
    const [light,mid,dark]=skins[tone], kit=rook?gold:shirt, edge=rook?ink:trim;
    const cap=['#241f25','#805036','#211c22','#39252a','#211c20','#ac552c','#1c1c23','#6b3429','#29222b','#d99451'][hair];
    const hairdo=[
      'M23 45L20 28L24 16L32 13L38 8L61 8L75 14L80 26L76 45L71 32L68 24L35 25L29 32L28 45Z',
      'M22 48L19 25L26 15L17 16L37 6L53 8L49 3L73 11L81 24L78 45L72 42L69 25L61 21L31 29L28 44Z',
      'M21 45L18 26L28 12L49 7L72 12L81 29L77 46L71 43L69 25L50 29L30 24L28 45Z',
      'M22 46L20 25L26 14L45 9L63 12L75 18L79 32L76 47L72 40L68 28L60 23L48 26L36 23L30 29L27 46Z',
      'M21 50L16 34L22 15L32 14L47 4L66 8L77 17L84 34L78 50L72 40L68 24L62 31L53 22L42 31L45 23L29 32L26 50Z',
      'M22 46L19 24L25 15L24 9L36 12L43 3L58 9L71 7L80 22L78 46L72 41L69 28L59 24L44 31L29 26L27 45Z',
      'M23 45L21 23Q47 0 75 20L79 33L77 45L72 41L68 27Q50 22 32 27L27 43Z',
      'M21 45L18 26L27 17L23 10L45 7L65 10L70 6L78 18L83 31L76 46L71 41L67 26L47 34L51 28L29 29L26 46Z',
      'M21 48L19 26L26 13L44 9L74 17L81 26L78 46L73 44L69 29L49 26L30 28L27 44Z',
      'M20 45L18 21L25 12L33 13L44 5L67 9L79 22L77 45L72 41L70 29L58 24L41 33L43 27L29 32L27 46Z'
    ][hair];
    return svg(100,110,
      path('M0 110L3 95L10 89L34 80H66L90 89L97 95L100 110Z',kit)+
      path('M0 110L4 94L10 89L29 82L36 85L13 97L9 110ZM100 110L96 95L90 89L70 82L63 86L87 97L92 110Z',edge)+
      path('M27 83L34 78H66L73 83L67 92L50 104L33 92Z',edge)+
      path('M35 64H65L66 86L50 97L34 86Z',mid)+path('M35 69H65L65 80L46 90L35 83Z',dark)+
      path('M26 42L20 39L17 43L20 56L27 59L40 74H60L75 59L81 56L83 44L79 39L74 42Z',mid)+
      path('M24 28L35 17H67L76 29L73 57L68 67L56 77H44L31 68L26 58Z',light)+
      path('M68 23L76 30L73 58L68 68L57 77H45L31 68L27 59L43 69L56 70L66 61L63 54L69 49L68 42L59 39L58 35L70 36Z',mid)+
      path(hairdo,cap)+
      ([2,8,5].includes(hair)?repeat(11,k=>dot(23+k*5.35,20-8*Math.sin(k*.31)+(k%2)*2,hair===8?5:7+(k%3),cap)):'')+
      (hair===4?repeat(4,k=>path('M'+(21+k*4)+' 20l-5 28 3 11 4-17 4-20Z',cap)):'')+
      path('M28 39L34 35L45 37L46 40L35 39ZM54 39L64 35L71 38L71 40L64 39L54 42Z',cap)+
      path('M31 45L35 42L44 44L43 47L35 47ZM55 45L62 42L68 44L63 47L56 47Z',milk)+dot(38,44.7,2.4,ink)+dot(61,44.7,2.4,ink)+
      path('M49 42L45 55L50 57L55 55L49 54Z',mid)+path('M45 55L49 57L54 56L51 58L47 58Z',dark)+
      (beard===2?path('M26 48L33 58L41 62L46 60H55L62 62L68 58L74 48L72 64L65 74L55 80H44L32 72L27 62Z',cap):beard===1?path('M28 54L34 64L42 69L56 70L66 64L72 54L69 68L57 78H43L31 69Z',dark):'')+
      path('M40 62L49 63L60 '+(i%2?61:63)+'L54 66L45 66Z',beard===2?light:dark)+
      path('M30 81L37 88L48 96L43 100L29 92L24 86ZM70 81L63 88L52 96L57 100L71 92L76 86Z',kit)+
      path('M69 95H79V102L74 106L69 102Z',edge)+path('M16 95H27V98H16Z',milk),'portrait');
  }
  function landscape(scene){
    let n=69+scene*181;
    const rand=limit=>{n=(n*16807)%2147483647;return Math.floor(n/2147483647*limit)};
    const dusk=scene%3===2;
    const house=(x,y)=>move(x,y,1,
      rect(0,0,66,34,['#93605a','#885354','#695260','#ab7361'][rand(4)])+
      rect(12,-18,6,16,'#554759')+rect(11,-20,8,3,'#493f4f')+
      path('M-3 1L6 -11H60L69 1Z','#3b3e50')+rect(0,0,66,2,'#d19875')+
      repeat(6,k=>rect(k*10+4,6,6,10,rand(3)?'#423f52':'#f6c37c')+rect(k*10+6,6,1,10,'#805960')));
    let sky='<defs><linearGradient id="sunset" x2="0" y2="1"><stop stop-color="'+(dusk?'#737aa1':'#78abc8')+'"/><stop offset="1" stop-color="'+(dusk?'#ffad77':'#f9d5a5')+'"/></linearGradient><linearGradient id="grass" x2="0" y2="1"><stop stop-color="#418d63"/><stop offset="1" stop-color="#247254"/></linearGradient><pattern id="net" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H6V6" fill="none" stroke="#eaf3d9" stroke-width="1"/></pattern></defs>'+
      rect(0,0,800,124,'url(#sunset)')+dot(605,52,24,dusk?'#ffda88':'#fff0c0')+
      repeat(14,k=>move(rand(800),rand(60)+5,.4+rand(10)*.1,path('M0 3L19 1L31 -4L56 -4L69 0L90 2L58 4Z','#fff0d577')))+
      path('M0 60L60 52L125 57L250 41L348 55L450 58L545 49L683 63L760 49L800 51V110H0Z','#627887')+
      repeat(13,k=>house(k*65-15,68+rand(10)))+
      move(540,36,1,rect(0,0,22,56,'#665264')+path('M-3 0L6 -11L11 -31L15 -11L25 0Z','#354458')+dot(11,12,7,'#ffd592')+path('M10 6H12V12L16 15L15 16L10 13Z',ink))+
      repeat(22,k=>move(rand(800),81+rand(10),.5+rand(13)/10,dot(0,0,15,'#2e5050')+dot(8,-5,10,'#3a6055')+dot(-6,-9,9,'#496853')))+
      repeat(2,k=>move(76+k*638,14,1,
        rect(-2,0,4,91,'#354152')+rect(-18,-5,36,16,'#293749')+
        repeat(10,j=>rect(-16+j%5*7,-3+Math.floor(j/5)*7,5,5,'#fff6ca'))))+
      rect(0,91,800,29,'#253744')+rect(0,88,800,5,'#445764')+
      path('M200 86L221 64H492L517 86Z','#5a5055')+rect(201,83,316,28,'#243444')+rect(196,78,326,6,'#274052')+rect(196,78,326,2,'#db9473')+
      repeat(3,r=>repeat(114,k=>{
        const x=k*7+rand(4),y=r*7+91+rand(4);
        return dot(x,y,3,['#ddae85','#9a6651','#523832','#f6c08c'][rand(4)])+rect(x-3,y+3,7,9,[gold,'#2b424d','#c99862','#ab5541','#536788','#eee0bd','#28374d'][rand(7)]);
      }))+repeat(6,k=>rect(208+60*k,84,3,33,'#697078'))+rect(0,115,800,17,'#162f3d')+
      ['LANE TYRES','THE ROOKERY','BELL’S PIES','COUNTY CUP','WICK & SON','THE RAG TRADE','LOOM RADIO','ROOKFIELD'].map((s,k)=>rect(k*100+1,116,98,14,[gold,'#f4e9c9','#ad5544','#29415d'][k%4])+'<text x="'+(k*100+50)+'" y="126.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="9" letter-spacing=".7" fill="'+(k%4>1?milk:ink)+'">'+s+'</text>').join('');
    return sky+
      rect(0,132,800,300,'url(#grass)')+repeat(7,k=>path('M'+(k*126-30)+' 132h63l'+(k*35-105)+' 300h-81Z','#deffc310'))+
      repeat(580,()=>rect(rand(800),132+rand(300),rand(5)+1,1,rand(2)?'#092c261b':'#e5eec81c'))+
      '<g fill="none" stroke="#d7f0cc" stroke-width="2.4" opacity=".8"><path d="M0 149H671L793 413H0M92 149L-11 413M680 169H492L520 378H777M711 235H647L665 317H749M500 231C429 253 431 303 511 321M72 201C255 201 219 340 18 340"/><ellipse cx="588" cy="275" rx="4" ry="3" fill="#eefcd4"/></g>'+
      path('M706 222L739 210L778 284L753 316L736 305Z','#14383650')+
      path('M704 194L732 187L769 258L742 266ZM732 187L769 258L780 300L743 221ZM742 266L769 258L780 300L752 322Z','url(#net)')+
      '<path d="M715 244L704 194L742 266L752 322M704 194L732 187L769 258L742 266M769 258L780 300L752 322" fill="none" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>'+
      path('M671 149V124L655 129L671 134',gold);
  }
  // Coordinates use the bottom of each boot as the ground contact point.
  // Tracks contain time in seconds, ground x/y, then the optional ball height.
  const plays={
    chase:[[[305,218],[2,424,232],[4,566,245],[5,625,259],[7,614,300]],[[408,286],[2,490,274],[4,562,274],[5,598,274],[7,612,285]],[[420,289],[2,499,277],[4,579,274],[5,615,270],[5.35,633,264],[7,512,340]]],
    loose:[[[351,288],[2,405,281],[3,410,279],[5.4,472,266],[7,455,284]],[[541,214],[2,516,225],[4,490,254],[5,482,263],[7,387,223]],[[202,225],[2.5,413,282],[3,419,281],[4.4,489,261],[5,474,266],[7,375,227]]],
    split:[[[303,276],[2,365,271],[3.5,380,279],[7,448,301]],[[490,221],[3.5,445,238],[5,474,256],[7,539,257]],[[180,337],[2,367,273],[3.5,391,283],[4.7,505,263,7],[6,619,238],[7,648,227]]],
    beat:[[[385,238],[2.3,423,250],[5,487,252],[7,533,261]],[[330,286],[2,422,287],[5,545,301],[7,640,289]],[[338,290],[2,432,291],[3,508,301],[5,557,305],[7,651,292]]],
    hunt:[[[327,300],[2.4,421,276],[4.4,474,242],[5.6,523,237],[7,566,268]],[[479,279],[2,463,277],[3,459,280],[5,486,289],[7,519,290]],[[490,280],[2,454,282],[3.5,547,218],[4.5,535,222],[5.6,526,241],[7,575,271]]],
    steal:[[[424,339],[2,459,301],[3.3,508,271],[5,542,286],[7,608,257]],[[594,252],[2,544,269],[3.3,520,273],[5,510,266],[7,571,281]],[[582,255],[2,534,272],[3.3,510,276],[5,553,288],[7,620,259]]],
    release:[[[335,280],[2,370,296],[3.6,385,282],[5,424,270],[7,454,259]],[[413,323],[2,395,319],[4,384,294],[7,458,284]],[[203,251],[2,376,301],[3.6,395,281],[5,525,251,10],[6,619,238],[7,648,227]]],
    run:[[[248,348],[2,340,345],[4,454,355],[6,570,353],[7,626,335]],[[341,310],[2,373,322],[4,431,319],[6,519,329],[7,550,320]],[[259,350],[2,350,348],[3.3,443,358],[4,465,358],[6,584,356],[7,639,339]]],
    finish:[[[432,306],[2,479,294],[3.5,537,272],[5,602,270],[6,622,264],[7,633,255]],[[493,260],[2,514,257],[4,548,247],[5,574,248],[7,594,254]],[[334,351],[2,386,355],[3.5,510,314,8],[5,613,272],[5.55,679,278,22],[6,744,289,29],[6.4,753,293,8],[7,750,293]]],
    sprint:[[[297,239],[2,387,245],[4,518,251],[5.5,608,263],[7,651,271]],[[364,289],[2,396,286],[4,466,286],[7,565,282]],[[248,268],[2,300,262],[3,415,246,11],[4.5,556,254],[5.5,619,266],[6.5,737,261,17],[7,742,261]]],
    chip:[[[456,299],[2,516,294],[4,565,281],[5,579,275],[7,593,266]],[[425,248],[2,477,250],[4,530,253],[7,561,252]],[[368,357],[2,525,298],[4,576,286],[4.8,588,279],[5.6,653,278,68],[6.6,748,279,37],[7,755,279]]]
  };
  function position(track,t){
    let a=[0,...track[0]];
    for(let i=1;i<track.length;i++){
      const b=track[i];
      if(t<=b[0]){
        const v=Math.max(0,(t-a[0])/(b[0]-a[0]));
        return [1,2,3].map(j=>(a[j]||0)+((b[j]||0)-(a[j]||0))*v);
      }
      a=b;
    }
    return [a[1],a[2],a[3]||0];
  }
  function pitch(scene,player,type,match,opp='#f3e8cc'){
    const p=Reports.players[player], [lead,marker,ball]=plays[type];
    const kit=match?gold:p.looks[3], trim=match?ink:p.looks[4];
    const keeper=type==='chip'?[[707,278],[4.8,638,278],[6,654,271],[7,671,265]]:[[707,277],[3,689,270],[5,691,269],[6,699,256],[7,708,253]];
    const paths=[lead,marker,
      [[208,206],[3,236,215],[7,322,204]],
      [[304,365],[2,376,357],[5,422,348],[7,493,356]],
      [[522,205],[3.5,547,218],[4.5,545,222],[7,531,231]],
      [[467,230],[2,513,216],[6,613,233],[7,640,222]],
      [[186,313],[4,238,298],[7,321,312]],
      [[607,332],[4,577,339],[7,620,322]],
      [[127,268],[3,171,254],[7,241,222]],
      keeper,ball];
    if(type==='loose'||type==='release') paths[8]=[[194,227],[3,246,225],[7,325,245]];
    if(type==='split') paths[8]=[[172,335],[3,226,311],[7,325,296]];
    if(type==='finish'||type==='chip')paths[3]=[[329,351],[2,376,355],[7,477,342]];
    if(type==='sprint')paths[8]=[[237,268],[2,290,262],[7,422,272]];
    // Let the final pass run into the scoring shot in competitive highlights.
    // The scouting reels end with the movement the scout is studying.
    if(match&&type==='beat'){
      paths[10]=[...ball.slice(0,-1),[5.9,605,301],[6.65,748,275,26],[7,750,276,6]];
    }
    if(match&&type==='split'){
      paths[10]=[...ball.slice(0,-1),[6.15,626,239],[6.8,748,291,17],[7,750,291,7]];
    }
    if(match&&type==='hunt'){
      paths[5]=[[467,230],[2,513,216],[5,579,233],[6.25,627,258],[7,649,263]];
      paths[10]=[...ball.slice(0,-1),[6.25,635,261],[6.9,743,270,24],[7,747,270,19]];
    }
    const numbers=[p.no,7,5,8,2,11,6,3,4,1];
    let people='';
    for(let i=0;i<10;i++){
      const us=[0,2,3,5,8].includes(i), shirt=i===9?'#ff7856':us?kit:opp;
      const shorts=i===9?'#4a2831':us?trim:'#283752',skin=skins[i?(i+player)%5:p.looks[0]][0];
      const num=i&&numbers[i]===p.no?15:numbers[i];
      people+='<g data-person="'+i+'">'+
        '<ellipse cx="9" cy="0" rx="20" ry="5" fill="#0b302b55" transform="rotate(10)"/>'+
        (i===0?'<ellipse rx="25" ry="10" stroke="#fffde3" stroke-width="2.6" fill="#ffe34632"/><ellipse rx="29" ry="12.5" stroke="#ffca47" stroke-width="2" fill="none"/>'+
          path('M-8 -66L0 -55L8 -66Z',gold)+rect(-15,-84,30,19,ink)+'<text x="0" y="-70" font-family="Arial,sans-serif" font-size="15" font-weight="900" text-anchor="middle" fill="'+gold+'">#'+p.no+'</text>':'')+
        '<g class="limbs" stroke-linecap="round" fill="none" stroke-width="5.5"><path stroke="'+shirt+'"/><path stroke="'+shirt+'"/><path stroke="'+ink+'" stroke-width="5"/><path stroke="'+ink+'" stroke-width="5"/><path stroke="'+skin+'" stroke-width="5"/><path stroke="'+skin+'" stroke-width="5"/></g>'+
        path('M-9 -22L8 -22L10 -13L2 -12L0 -16L-2 -12L-10 -13Z',shorts)+
        path('M-8 -38L-14 -30L-10 -27L-8 -29L-9 -19L9 -19L8 -29L11 -27L14 -31L8 -38L3 -40H-4Z',shirt)+
        path('M-8 -38L-14 -30L-11 -29L-5 -37ZM8 -38L14 -31L12 -29L5 -37Z',shorts)+
        dot(0,-43,6.8,skin)+path('M-7 -43L-7 -48L-3 -51H4L7 -48L7 -43L4 -41L-4 -41Z',i%3===2?'#7b4e34':'#29232b')+
        '<text x="0" y="-24" text-anchor="middle" fill="'+(us&&(!match&&[2,3,11].includes(player))?'#fff':ink)+'" font-family="Arial,sans-serif" font-size="12" font-weight="900">'+num+'</text></g>';
    }
    const ballMarkup='<g data-person="10"><ellipse rx="7" ry="2.8" fill="#132d26aa"/><g class="football">'+dot(0,0,6.9,ink)+dot(0,0,5.9,'#fffae7')+path('M-2 -1L0 -3L3 -1L2 2L-1 2ZM-6 0L-4 2L-4 4L-6 2ZM1 6L2 4H4ZM2 -6L4 -3H6Z',ink)+'</g></g>';
    const html='<svg class="field" aria-hidden="true" viewBox="0 0 800 430" xmlns="http://www.w3.org/2000/svg">'+landscape(scene)+'<g class="fieldActors">'+people+ballMarkup+'</g></svg>';
    function bind(root){
      const actors=Array.from(root.querySelectorAll('[data-person]')), sphere=root.querySelector('.football');
      const limbs=actors.slice(0,10).map(a=>a.querySelector('.limbs').children);
      return function draw(t){
        const now=paths.map(tr=>position(tr,t));
        const [x,y,z]=now[10];
        for(let i=0;i<10;i++){
          const [px,py]=now[i], [before]=position(paths[i],Math.max(0,t-.04));
          const dir=px>=before?1:-1;
          const scale=(.68+(py-150)*.00165)*(i?1:1.13);
          const stride=Math.sin(t*(i?13:15)+i*4)*Math.min(11,Math.abs(px-before)*6+1);
          actors[i].setAttribute('transform','translate('+px+' '+py+') scale('+scale+')');
          for(let side=0;side<2;side++){
            const s=side?1:-1, dx=s*(4+stride*.78), dy=-2-Math.max(0,s*stride*.44);
            limbs[i][side].setAttribute('d','M'+(s*5)+' -15L'+dx+' '+dy);
            limbs[i][2+side].setAttribute('d','M'+dx+' '+dy+'h'+(dir*4));
            limbs[i][4+side].setAttribute('d','M'+s*11+' -30l'+(-s*stride*.74)+' '+(9-Math.abs(stride*.4)));
          }
        }
        actors[10].setAttribute('transform','translate('+x+' '+y+')');
        sphere.setAttribute('transform','translate(0 '+(-6-z)+') rotate('+(t*420)+')');
        const layer=actors[0].parentNode;
        const order=now.map((_,i)=>i).sort((a,b)=>now[a][1]+(a===10?22:0)-now[b][1]-(b===10?22:0));
        // Keep the tracked player and the ball legible in a crowded tackle.
        if(Math.abs(x-now[0][0])<35){
          order.push(order.splice(order.indexOf(0),1)[0]);
          order.push(order.splice(order.indexOf(10),1)[0]);
        }
        order.forEach((i,j)=>{if(layer.children[j]!==actors[i])layer.insertBefore(actors[i],layer.children[j]||null)});
      };
    }
    return {html,bind};
  }
  return {face,pitch,badge};
})();
