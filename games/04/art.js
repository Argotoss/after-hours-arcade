'use strict';
const paths={
  people:'M7 11a3.5 3.5 0 1 1 0-7 3.5 3.5 0 1 1 0 7ZM1 20v-1a6 6 0 0 1 12 0v1M14 4a3.5 3.5 0 1 1 0 7M16 13a6 6 0 0 1 6 6v1',
  bank:'M2 9h20L12 3 2 9ZM3 19h18M1 22h22M5 11v6m4.7-6v6m4.6-6v6m4.7-6v6',
  chart:'M2 20h20M4 17v-4m5 4v-7m5 7v-4m5 4V8M2 9l7-5 5 4 7-6m-5 0h5v5',
  flag:'M5 22V3m1 1c6-5 7 4 15 0v10c-7 4-9-5-15 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.1 9a3 3 0 1 1 4.5 2.6C12.4 12.4 12 13 12 14m0 3v.1',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  menu:'M3 5h18M3 12h18M3 19h18',
  arrow:'M4 12h16m-6-6 6 6-6 6',chev:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',
  expand:'M14 4h6v6M20 4l-7 7M4 14v6h6M4 20l7-7',
  book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  pen:'M4 20l2-7L17 2l5 5-11 11-7 2ZM6 13l5 5M15 4l5 5M3 22h18',
  case:'M8 7V4h8v3M2 7h20v14H2zM2 12q10 3 20 0M11 13v3h2v-3',
  coin:'M17 7c-2-4-10-3-10 1 0 5 10 2 10 7 0 4-8 5-10 1M12 3v18M23 12a11 11 0 1 1-22 0 11 11 0 1 1 22 0',
  clock:'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2ZM12 6v6l4 2',
  ballot:'M4 10H2v11h20V10h-2M6 14h12M6 6l8-5 5 8-8 5z',
  check:'M4 12l5 5L20 6',
  scroll:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h4',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-10 10 0 20 10-10 0-20Z',
  file:'M2 5h8l2 3h10v13H2zM3 11h18',back:'M20 12H4m6-6-6 6 6 6',
  news:'M5 3h17v17H5zM5 20q-3 0-3-3V8h3m4-1h9M9 11h4v5H9zm7 0h2m-2 4h2'
};
function icon(k,size=21){
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
}
function crest(){
  return `<svg class="crest" viewBox="0 0 80 80" fill="currentColor" aria-hidden="true">
  <path d="M40 11l2.4 5 5.6.7-4 4 .9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-4 5.6-.7Z"/>
  <g stroke="currentColor" fill="none" stroke-width="1.6"><path d="M17 15Q-7 57 50 70M63 15Q87 57 30 70"/></g>
  ${[-1,1].map(side=>`<g transform="translate(40 0) scale(${side} 1)">${Array.from({length:10},(_,i)=>`<g transform="translate(${7+22*Math.sin((10-i)*.205)} ${19+i*4.9}) rotate(${i*8-15})"><path d="M0 0Q-7-3-5-10Q1-6 0 0M1 0Q2-9 7-11Q8-4 1 0"/></g>`).join('')}</g>`).join('')}
  <path d="M23 32h34L40 25ZM24 34h32v3H24zM22 52h36v3H22zm-2 4h40v2H20z"/>
  ${[26,34,42,50].map(x=>`<path d="M${x} 38h4v13h-4z"/>`).join('')}</svg>`;
}
// Mid-century spot inks. Every impression is generated from the same small set of cuts.
const scene = (()=>{
  const cache={};
  return type=>{
  if(cache[type]) return cache[type];
  let seed=213;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const copies=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const p=(d,f,stroke='',w=1)=>'<path d="'+d+'" fill="'+f+'" '+(stroke?'stroke="'+stroke+'" stroke-width="'+w+'"':'')+'/>';
  const rect=(x,y,w,h,f)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'"/>';
  const round=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>';
  const group=(x,y,a,z,b)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+z+')">'+b+'</g>';
  const ink='#192f2c', deep='#23443e', blue='#5b7972', sky='#b2c2ad', cream='#f6e5bb', rust='#b34b2b', ochre='#ce8735', gold='#efb952';
  const windows=(n,x,y,w,h,gap,f)=>copies(n,i=>rect(x+i*gap,y,w,h,f));
  const clouds=copies(19,i=>{
    const x=Math.floor(rand()*600), y=9+Math.floor(rand()*65), w=25+Math.floor(rand()*110);
    return group(x,y,0,1,p('M0 0q12-3 22-2q8-11 22-4q10-2 14 3L'+w+' 0Z',cream));
  });
  const birds=copies(8,i=>group(304+Math.floor(rand()*112),17+Math.floor(rand()*45),Math.floor(rand()*30)-10,.48+rand()*.53,p('M-12 0Q-5-3 0 2Q5-5 13-4Q5-3 0 5Q-4 0-12 0',ink)));
  const hills=p('M0 87L53 79L110 70L155 76L209 63L241 73L280 65L293 69L320 56L334 64L360 54L386 61L421 47L481 69L528 55L600 60V180H0Z','#819487')+
    p('M0 95L83 79L140 92L221 77L249 82L316 72L374 80L465 66L530 76L600 65V180H0Z',blue)+
    p('M0 107Q74 73 175 97Q236 81 302 96Q424 74 481 92Q551 59 600 80V190H0Z',deep);
  const trees=(n,x,y,s)=>copies(n,i=>group(x+i*s*8,y+Math.round(rand()*5),0,s*(.6+rand()*.8),p('M-6 0Q-8-16 0-36Q7-18 6 0Z',ink)+p('M-5-2Q-4-21 0-31L-2-2Z',blue)));
  const lines=copies(50,i=>rect(0,i*4,600,.6,'#50321135'));
  const grain=copies(250,i=>rect(Math.floor(rand()*600),Math.floor(rand()*180),1+rand()*2,.75,'#39291048'));
  function stalk(x,y,angle,size,col,lit){
    return group(x,y,angle,size,
      p('M-2 40L-1-45H1L2 40Z',col)+
      p('M0 5Q-10-25-37-37Q-16-16 0 18M0 25Q9-6 29-20Q5-9 0 13',col)+
      copies(9,i=>group(0,-29-i*6,0,i>5?1-(i-5)*.11:1,
        p('M0 0Q-11-3-10-16Q-2-10 0 0M0-2Q0-12 10-19Q12-8 0-2Z',col)+
        p('M-1-2L-15-28M1-4L15-31','none',col,.9)+p('M-8-12L0-1L-5-5M9-15L1-3L5-12',lit)))+
      p('M0-75Q-6-87 0-97Q4-85 0-75M0-91V-114','none',col,1.3));
  }
  function silo(x,y,z){
    return group(x,y,0,z,rect(0,-55,23,55,cream)+rect(13,-55,10,55,blue)+
      windows(8,1,-55,.75,55,3,deep)+p('M-3-55L10-66L26-55Z',ink)+p('M0-56L10-65L14-56Z',rust)+
      copies(5,i=>rect(0,-54+i*11,23,1,deep))+rect(17,-55,4,55,ink));
  }
  function cottage(x,y,z){
    return group(x,y,0,z,rect(0,-20,41,20,cream)+rect(27,-20,14,20,blue)+p('M-4-19L5-32H34L46-19Z',rust)+p('M-4-19L6-32L14-19Z',ink)+rect(4,-12,6,12,ink)+windows(3,16,-14,4,7,9,ink)+rect(31,-35,3,10,deep));
  }
  const capitol=group(300,178,0,1.04,
    rect(-190,-56,380,54,cream)+rect(-185,-64,370,9,ink)+rect(-175,-69,350,4,deep)+
    copies(24,i=>rect(-178+i*15,-53,8,42,ink)+rect(-177+i*15,-33,6,4,cream))+
    rect(-56,-90,112,39,cream)+windows(14,-54,-88,5,29,8,ink)+
    p('M-53-92Q-48-136 0-143Q48-136 53-92Z',deep)+
    copies(14,i=>p('M0-143Q'+(i-6.5)*7.5+'-130 '+(i-6.5)*7.5+'-92','none',cream,1.8))+
    rect(-58,-95,116,6,ink)+rect(-62,-91,124,3,cream)+rect(-11,-150,22,12,ink)+
    windows(4,-9,-149,2,10,5,cream)+p('M-14-150L0-157L14-150Z',ink)+
    rect(-1,-172,2,20,ink)+p('M1-171q11-3 24 0v9q-10-3-24 0Z',rust)+
    rect(-86,-52,172,54,cream)+windows(12,-78,-53,9,46,13.4,ink)+windows(12,-76,-53,1,46,13.4,blue)+
    p('M-97-55L0-83L97-55Z',ink)+p('M-82-58L0-79L82-58Z',cream)+p('M-64-60L0-76L64-60Z',deep)+round(0,-67,6,cream)+
    copies(4,i=>rect(-98-6*i,-12+i*4,196+12*i,2,ink))
  );
  const field=p('M0 116Q120 97 261 107L600 88V180H0Z',gold)+
    p('M0 135Q120 83 293 119Q444 99 600 109V180H0Z',ochre)+
    p('M0 121Q131 111 253 125L600 103V180H0Z','#e7a03a')+
    copies(28,i=>{
      const x=i*31-105;
      return p('M'+x+' 182Q'+(x*.6+130)+' 134 345 119Q'+(x*.6+144)+' 136 '+(x+14)+' 182Z',i%3===0?deep:'#915328')+
      p('M'+(x+18)+' 181L345 119L'+(x+25)+' 181Z',gold);
    });
  const barn=trees(7,392,105,.85)+cottage(328,109,.72)+cottage(362,107,.55)+silo(441,105,.9)+silo(465,105,.9)+silo(489,105,.9)+
    rect(418,31,24,74,cream)+rect(432,31,10,74,deep)+windows(3,420,38,3,8,5,ink)+
    p('M414 32L423 22H441L446 32Z',ink)+rect(419,55,95,3,deep)+p('M438 37L517 54H504L438 42Z',ink)+
    cottage(396,107,1.06)+trees(5,532,99,1.2)+cottage(502,103,.8);
  const wheatFront=copies(14,i=>stalk(i*12-16,186+rand()*31,-32+rand()*52,.77+rand()*.85,i%3?ink:deep,gold))+
    stalk(95,154,-18,1.35,gold,ink)+stalk(128,179,15,1.15,cream,ink)+stalk(60,163,-23,1.3,ink,ochre)+stalk(175,206,27,1.25,ink,cream)+
    copies(9,i=>stalk(527+i*12,207+rand()*20,10+rand()*52,.6+rand()*.6,ink,gold));
  const water=rect(0,115,600,65,blue)+copies(83,i=>rect(Math.floor(rand()*600),116+Math.floor(rand()*65),rand()*58+4,rand()*2, i%3?ink:cream));
  const ship=group(325,142,0,1,p('M-138-29H138L114 0H-110Z',ink)+p('M-124-13H126L119-6H-118Z',rust)+
    rect(-67,-68,57,38,cream)+rect(-74,-71,69,5,ink)+windows(6,-63,-63,6,11,9,ink)+rect(-55,-86,14,15,deep)+rect(-55,-91,14,6,rust)+
    rect(36,-103,3,75,ink)+p('M-8-31L37-102L100-31M-83-33L-83-82L-120-32','none',ink,1.5)+rect(12,-47,74,18,ochre)+windows(10,15,-46,2,18,7,deep));
  const port=copies(4,i=>group(i*158+25,121,0,.8+rand()*.4,p('M-16 0L6-56L30 0H24L7-34L-8 0Z',ink)+
    p('M7-53L-42-68L-38-76L82-99L14-59Z','none',ink,3)+rect(-11,-64,29,17,rust)+rect(79,-98,1,53,ink)+rect(76,-46,8,6,ink)))+
    p('M0 122L0 77L30 66V77L66 66V77L100 66V77L137 66V123Z',deep)+windows(11,4,84,8,14,12,cream);
  const city=copies(12,i=>cottage(i*52-8,113,.75+rand()*.7))+trees(4,20,115,1.5)+trees(6,351,113,1.5)+
    p('M0 116H600V162H0Z',cream)+copies(7,i=>group(i*95,161,0,1,p('M0 0V-39H96V0H88Q82-61 7 0Z',deep)));
  let layer=type==='farm'?barn+field+wheatFront:type==='assembly'?trees(12,0,166,2)+trees(10,477,155,2)+capitol:type==='industry'?port+water+ship:type==='sea'?water+ship:city+group(0,36,0,1,water);
  const art=rect(0,0,600,180,sky)+round(239,71,55,'#d76f3c')+clouds+hills+birds+layer+lines+grain;
  return cache[type]=`<svg viewBox="0 0 600 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art}</svg>`;
  };
})();
