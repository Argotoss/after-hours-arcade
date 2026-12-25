/* Five small engraved plates in the archive. Articles on the shelf describe
   what a site held, while the measurements below a plate supply the evidence. */
(function(root){
  'use strict';
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const path=d=>'<path d="'+d+'"/>';
  const move=(x,y,angle,art)=>`<g transform="translate(${x} ${y}) rotate(${angle})">${art}</g>`;
  function site(id) {
    switch(id) {
      case 0:
        return loop(10,i=>path(`M25 ${30+i*4} Q67 ${8+i*5} 105 ${35+i*4} T185 ${35+i*4} T265 ${35+i*4} T345 ${35+i*4}`))+
          '<ellipse cx="185" cy="40" rx="90" ry="28"/>'+
          loop(15,i=>{const a=i/15*Math.PI*2;return move(185+90*Math.cos(a),40+28*Math.sin(a),12+48*Math.cos(a),
            '<rect x="-3.5" y="-7" width="7" height="14" rx="1" fill="#172334" stroke="#ffe0a2"/>'+path('M-3.5 -1L2 -6'));})+
          '<g stroke="#b3f3e5">'+circle(185,32,14)+circle(185,32,10)+path('M185 10V54M164 32H206')+'</g>';
      case 1:
        return loop(23,i=>{const y=9+Math.abs(11-i)*1.8;
          return move(16+i*15.3,y,0,path(`M-6 34 V6 Q0 -5 6 6 V34 Z M-3 32 V9 Q0 3 3 9 V32`)+circle(0,14+i%3*3,1.2));
        })+'<g stroke="#ade9da">'+loop(4,j=>path('M10 60'+loop(12,i=>` q7 ${(j+1)*(i%3+1)} 14 0t14 0`)))+'</g>';
      case 2:
        return loop(8,i=>path(`M10 ${6+i*2} l46 4 22 -6 21 3 53 5 44 -6 44 5 68 -8 51 9`))+
          loop(15,i=>{const r=4+(i*7%12);return move(18+i*24,25+r+i%3*4,0,
            circle(0,0,r)+path(`M${-r*.7} -1 Q${-r*.65} ${-r*.8} 0 ${-r*.75}`)+
            path(`M0 ${r} q-5 5 0 11 t0 9`));})+
          '<g stroke="#b0ebff">'+circle(186,47,19)+circle(186,47,23)+'</g>';
      case 3:
        return loop(5,i=>path(`M10 ${26+i*7} C75 ${75-i*6} 104 ${9+i*3} 184 ${43-i*6} S318 ${16+i*9} 360 ${32+i*5}`))+
          loop(9,i=>{const s=8+(7*i%10);return move(25+i*40,27+Math.sin(i*2.7)*11,-13+(i%4)*8,
            path(`M0 ${-s}L${s} 0 0 ${s*1.35} ${-s} 0Z M${-s} 0 H${s} M0 ${-s}V${s*1.35}q-11 7 0 14`)+circle(0,s*1.35+14,2));});
      default:
        return loop(35,i=>{
          const x=12+i*10,h=(i*17%19)+12+14*Math.sin(i/35*Math.PI);
          return `<g opacity="${.55+.45*(i%4)/3}">${path(`M${x} 66 l-4 ${-h} 6 -14 5 15 3 ${h-1}Z M${x+2} ${52-h}V66`)}</g>`;
        })+'<g stroke="#a9eee0">'+path('M0 39H142l27 -19 20 34 19 -29 25 14H370')+'</g>';
    }
  }
  root.sitePlate=id=>`<svg class="archive-plate" viewBox="0 0 370 81" aria-hidden="true" fill="none" stroke="#e9b879" stroke-width=".92" stroke-linecap="round" stroke-linejoin="round">${site(id)}</svg>`;
})(globalThis);
