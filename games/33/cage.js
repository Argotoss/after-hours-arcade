/* The aviary at Saint-Orme. One drawing per exposure. */
window.drawCage = (() => {
  let serial=0;
  const ink='#161f22',deep='#27363a',brown='#805030',brass='#c79349',gold='#efd193',ivory='#ffefd0',red='#c73e25';
  const seq=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
  const path=(d,fill=ink,stroke='none',w=1,other='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${other}/>`;
  const pen=(d,stroke=ink,w=1,other='')=>path(d,'none',stroke,w,other);
  const circle=(x,y,r,fill=ink,stroke='none',s=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${s}"/>`;
  const group=(t,s)=>`<g transform="${t}">${s}</g>`;
  function skyline(y,scale,col,seed){
    let x=-50,s='';
    for(let k=0;x<1010;k++){
      const n=(k*119+seed*89)%79,w=Math.floor((n%44+42)*scale),h=(15+n%61)*scale;
      const roof=(k+seed)%4;
      s+=group(`translate(${x} ${y-h})`,
        path(`M-1 0L${roof===0?w*.5:-1} ${-12-n%20} ${w} 0v220H-1Z`,col)+
        (k%3?path(`M${w*.65} -6v-32h${9*scale}v41z`,col):'')+
        seq(3,j=>seq(3,l=>(n+j*17+l*37)%7<3?path(`M${w*(l+1)/4-2} ${(j*21+8)*scale}h${5*scale}v${10*scale}h${-5*scale}Z`,j===2?'#9e8965':'#e6bb77','none',1,'opacity=".72"'):'')));
      x+=w-1;
    }return s;
  }
  function clouds(x,y,s,c){
    return group(`translate(${x} ${y}) scale(${s})`,path('M-110 8Q-89-6-52-4Q-33-34 2-23Q49-68 86-27Q135-36 158-9Q228-13 258 2L152 4 238 8 51 9 67 5Z',c)+pen('M-31 16h184m26-3h48m-166 7h65',c,2));
  }
  function bird(i){
    const flight=i>=3;
    const pos=['305 279','318 273','341 262','532 236','738 183'][i];
    const face=['-5','-14','-4','-11','-13'][i];
    const wing=i===3?'M-5-3Q-46-105-108-109L-89-76-101-82-78-47-94-54Q-57-5-18 17Z':
      i===4?'M-5-4Q-98 17-92 83L-68 70-76 85-46 70-49 83Q-6 55 5 17Z':'M0-15Q-33-33-68 12L-48 12-55 22Q-27 31 7 11Z';
    return group(`translate(${pos}) rotate(${face}) scale(.97)`,
      (!flight?pen('M-20 19l-7 22-13 2m13-2 7 3M5 22l-5 18-13 2m13-2 8 4',ink,3.8):'')+
      path('M-21 1L-101 26-86 30-102 40-30 27Z','#8c291f',ink,3)+
      path('M-62 10Q-38-2-26-12Q4-18 8-37L3-51 26-44Q47-46 53-18L70-10 48-5Q35 21 9 29Q-26 39-62 10Z',red,ink,3.8)+
      path('M5-50Q22-53 34-41L20-40Z','#ff7541')+
      path('M-26 26Q8 38 29 10Q31 32 4 33Z','#f3ab59')+
      path('M13-22Q24-37 47-27L51-8 42-11 30 4 18-3Z',ink)+
      path('M47-20L70-11 49-6Z','#f9bc56',ink,2.7)+circle(35,-21,5.7,ivory)+circle(36,-21,3.5,ink)+circle(37,-22,1.3,ivory)+
      path(wing,'#9b251c',ink,3.2)+
      (flight?pen(i===3?'M-82-84Q-50-76-19-18M-78-65Q-45-49-33-24M-65-43l18 13':'M-61 61Q-33 42-21 18M-47 60l17-19M-28 55l18-24','#e65228',4):
        pen('M-48 5Q-16-16-2-6M-39 13Q-16 0 0 1M-30 18Q-1 13 3 6','#d64625',4))+
      pen('M-80 29l22-8m-14 10 17-6M-5-13l9-4m-5 10 12-8','#601e17',1.8));
  }
  function cage(i, metal, doorAt){
    const darkBar=(d,w=5)=>pen(d,ink,w+3)+pen(d,metal,w)+pen(d,'#f3c679',.8);
    const open=i>=doorAt;
    const rib=seq(7,k=>{
      const x=171+46*k, bend=318+(x-318)*.57;
      return pen(`M${x} 386V212Q${x} 79 309 84Q${bend} 94 ${x} 213`,'#594634',4,'opacity=".62"');
    });
    const leg=x=>group(`translate(${x} 413)`,path('M-16 0L-18 20Q-11 27 3 21L13 1Z',ink)+pen('M-13 6l-2 12 9 2',gold,2));
    const finial=pen('M311-8V40',ink,5)+seq(4,k=>`<ellipse cx="311" cy="${1+k*12}" rx="${k%2?3:6}" ry="8" fill="none" stroke="${k%2?ink:brown}" stroke-width="3"/>`)+
      circle(311,60,18,'none',ink,7)+circle(311,60,18,'none',brass,2)+
      path('M299 67L296 78 271 86 272 94H350L347 86 327 78 323 67Z',metal,ink,4)+pen('M280 86H341M301 76H321',gold,2);
    const frame=darkBar('M159 388V220Q159 92 311 87Q462 91 462 220V388',8)+
      seq(5,k=>{
        const x=199+56*k;
        return darkBar(`M${x} 196Q${x} 99 312 87`,2.5);
      })+darkBar('M157 197Q310 205 465 197M157 213Q310 220 465 213',5)+
      seq(13,k=>group(`translate(${162+k*24.5} ${205+Math.sin(k/12*Math.PI)*5})`,path('M-5 0L0-7 6 0 0 7Z',metal,ink,1.5)))+
      seq(5,k=>darkBar(`M${164+k*42} 217V385`,2.8));
    const bottom=leg(200)+leg(424)+path('M145 380Q310 397 477 380L471 399 459 403 453 416Q304 428 164 416L158 402 149 398Z',metal,ink,5)+
      pen('M153 395Q310 409 469 395M171 411Q315 422 447 410',ink,4)+pen('M157 391Q311 404 464 390',gold,2)+
      seq(25,k=>circle(166+k*12,404+6*Math.sin(k/24*Math.PI),2.3,k%2?ink:gold));
    const door=group(`translate(459 217) scale(${open ? .94 : -1} 1)`,
      path('M0 0H122V156H0Z','none',ink,12)+path('M0 0H122V156H0Z','none',metal,6)+
      seq(3,k=>darkBar('M'+(29+k*32)+' 1v153',2.8))+
      path('M112 49h17v44h-17z',brass,ink,3)+
      group(`translate(122 70) rotate(${open?-57:0})`,path('M-9-6H32L39 0 31 7H-9Z',gold,ink,3)+circle(0,0,3.8,ink))+
      circle(0,19,7,metal,ink,3)+circle(0,135,7,metal,ink,3));
    return finial+rib+pen('M159 318L432 315',ink,8)+pen('M161 316L430 313',brass,3)+
      frame+bottom+door+(open?pen('M586 243l16-18M592 253l24-4M584 234l5-18',ivory,3):'')+bird(i);
  }
  function weathervane(){
    return group('translate(830 218)',path('M-54 180V93L-65 89Q-19 57-10 5L0-12 9 7Q28 63 58 86L48 92 54 199Z',deep)+path('M-33 86Q-4 35 0 4L-3 85Z','#426064')+
      pen('M0 8V-48M-32-37H27',ink,3)+path('M-38-37L-21-46V-28ZM19-36L34-44V-30Z',ink)+circle(0,-17,5,ink)+
      pen('M-48 90H48M-50 97H52M-45 165H50',ink,4)+
      seq(3,k=>group(`translate(${k*30-30} 104)`,path('M-10 42V8Q-4-10 10 8V42Z',ink)+path('M-7 8Q0-4 2 9L0 39H-7Z','#e7ba75'))));
  }
  function drape(){
    return path('M0-12H213Q164 64 132 147Q107 210 66 242Q121 267 133 499H0Z','#512e2c',ink,7)+
      path('M0-10H154Q115 121 77 165Q97 97 88 60Q36 218 49 223Q91 267 61 512H0Z','#271f21')+
      path('M31 221Q78 49 54-3H0V490L37 477Q58 299 31 221Z',ink)+
      pen('M166 5Q127 145 38 231M122-12Q113 63 82 122M41 254Q114 359 77 480M71 269Q113 339 116 452','#9c5037',4)+
      pen('M205-3Q118 189 69 227M76 250Q132 303 131 487',brass,4)+
      path('M0 210Q43 228 80 218L73 250Q36 260-6 233Z',brass,ink,5)+
      pen('M0 218Q45 238 76 225M0 228Q35 248 74 238',ink,3)+
      pen('M74 241Q131 260 111 314',brass,5)+circle(110,313,10,brass,ink,4)+
      path('M105 318Q94 330 97 368L124 361Q128 335 115 320Z',brass,ink,4)+pen('M108 327l-4 34m9-35 5 31',brown,2);
  }
  return function(i,doorAt=2){
    const uid='avi'+(++serial),url=s=>'url(#'+uid+s+')';
    const gradient=(id,colors,attr='x1="0" x2="0" y1="0" y2="1"')=>`<linearGradient id="${uid+id}" ${attr}>${colors.map((c,k)=>`<stop offset="${k/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const sky=gradient('sky',['#233c44','#5f8888','#b5b69a','#f7d49a','#dfa36e']);
    const metal=gradient('gold',['#7e492a','#dbad69','#f9d998','#bc8044','#754128'],'x2="1" y2=".23"');
    const sy=298-i*55,sx=676;
    return `<defs>${sky+metal}<radialGradient id="${uid}halo"><stop stop-color="#f9da8d" stop-opacity=".85"/><stop offset="1" stop-color="#ffe2a1" stop-opacity="0"/></radialGradient></defs>
    <g stroke-linecap="round" stroke-linejoin="round">`+
      path('M0 0H960V500H0Z',url('sky'))+
      circle(sx,sy,183,url('halo'))+
      seq(68,k=>circle((k*173+3)%954,(k*k*53+23)%245,k%6===0?1.7:.8,'#efd6a1'))+
      seq(8,k=>group(`translate(${(k*195+55)%950} ${(k*53+35)%222})`,path('M-6 0L-1-1 0-9 1-1 6 0 1 1 0 9-1 1Z',ivory)))+
      clouds(851-7*i,99,.71,'#91a7a0')+clouds(327+4*i,128,.72,'#90a69e')+
      circle(sx,sy,52,'#fbe5ab',ivory,2.4)+circle(sx,sy,59,'none','#e3c587',1)+
      circle(sx-21,sy-7,14,'#f0d89d')+circle(sx-5,sy-25,5,'#edd094')+circle(sx+18,sy+23,9,'#f2d89e')+
      clouds(502+7*i,320,.63,'#e1c897')+clouds(784-9*i,282,.58,'#cad0b2')+
      skyline(386,.71,'#697d75',37)+weathervane()+skyline(437,.97,'#34484a',81)+
      pen('M405 265Q605 449 831 302M560 349Q751 437 939 273',deep,2.4)+
      path('M0 434H960V500H0Z',ink)+path('M0 434L960 429V449L0 463Z','#956340')+
      pen('M0 431L960 428M0 461L960 448M0 472L960 459',brass,3)+
      seq(48,j=>pen(`M${(j*57)%920} ${436+(j*151)%11}l${7+j%39} -1`,j%2?brown:ink,1.5))+
      path('M903 0H960V444H885L893 434 893 404 915 397Z',ink)+pen('M900 4L912 401M925 4V390M896 409H939',brass,3)+
      path('M0 0H937V48Q803-13 558 11Q321 33 0 53Z',ink)+
      cage(i,url('gold'),doorAt)+drape()+
      (i>=doorAt?group(`translate(${490+(i-2)*56} ${345+12*i}) rotate(${i*40})`,path('M0-31Q-23-23-4 13L0 21Q19-5 3-27L0-14Z',red,ink,1.5)+pen('M-1-19L0 32',ink,2)):'')+
      '</g>';
  };
})();
