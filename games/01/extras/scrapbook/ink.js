/* Cut paper and tiny seaside scenes. All coordinates in the scenes are pixels. */
const Ink = (() => {
  const K='#15142f', V='#353279', B='#4057c8', T='#45dfca', A='#8ef2dc',
    R='#ff426b', P='#ff8faf', Y='#ffdb42', O='#ff852e', W='#fff6d9', S='#acb7da';
  const svg=(v,s,px=false)=>`<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="${v}"${px?' shape-rendering="crispEdges"':''}>${s}</svg>`;
  const r=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`;
  const p=(d,c,stroke='none',sw=1)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const group=(s,move='',cl='')=>`<g transform="${move}" class="${cl}">${s}</g>`;
  const pos=(s,x,y,scale=1,cl='')=>group(s,`translate(${x} ${y}) scale(${scale})`,cl);
  const label=(x,y,t,size,c=K,anchor='middle',face='monospace')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${face}" font-weight="900" font-size="${size}" fill="${c}">${t}</text>`;
  const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  function random(seed){
    let u=seed;
    return n=>{u=(Math.imul(1664525,u)+1013904223)>>>0;return Math.floor(u*n/4294967296)};
  }
  function disk(x,y,rad,c){
    return times(2*rad+1,i=>{const w=Math.round(Math.sqrt(rad*rad-(i-rad)**2));return r(x-w,y+i-rad,2*w+1,1,c)});
  }
  const spark=(x,y,c=W)=>r(x,y-2,1,5,c)+r(x-2,y,5,1,c);
  const cloud=(x,y,c)=>pos(p('M0 5h4V3h5V1h4V0h6v2h4v2h6v2H0Z',c),x,y);
  const bird=(x,y,c)=>pos(p('M0 0h3v1h2v1h1V1h2V0h3v1H9v1H7v2H4V2H2V1H0Z',c),x,y);
  function wheel(x,y){
    return pos(p('M-3 0h6l6 28H5L0 5l-6 23h-4Z',V)+
      times(10,i=>group(r(0,-16,1,17,V)+r(-3,-18,6,4,K)+r(-2,-17,4,2,i%2?P:Y),'rotate('+i*36+')'))+
      circle(0,0,16,'none').replace('fill','stroke="'+K+'" stroke-width="1" fill')+
      disk(0,0,3,K)+disk(0,0,2,R)+r(-1,0,3,1,W),x,y);
  }
  function bay(mode=0){
    const q=random(491);
    const sky=[[T,A,'#c7f5cb','#ffe388',Y],[V,'#8854c9',P,'#ffa378',Y],[K,'#29266b','#4a4baf','#9263d4',P]][mode];
    let s=times(5,i=>r(0,[0,16,30,40,47][i],160,[16,14,10,7,10][i],sky[i]));
    s+=times(32,()=>r(q(160),q(44)+5,q(14)+1,1,sky[q(4)],'opacity=".34"'));
    if(mode===2){
      s+=times(42,i=>i%8?r(q(160),q(41),1,1,i%3?W:T):spark(q(160),q(39),Y));
      s+=disk(132,16,9,W)+disk(128,12,8,sky[0]);
    }else{
      s+=disk(mode?37:120,32,18,mode?Y:'#ffb635')+disk(mode?37:120,32,15,mode?'#ffcd58':Y);
      s+=cloud(5,14,W)+cloud(101,39,mode?P:W)+cloud(123,19,mode?P:W)+cloud(55,24,sky[2]);
      s+=bird(28,27,K)+bird(42,22,V)+bird(107,9,V);
    }
    s+=r(0,54,160,58,mode?V:B)+r(0,54,160,3,mode?R:T);
    s+=times(95,i=>r(q(160),57+q(54),2+q(12),1,i%7?mode?B:T:A));
    s+=times(18,i=>r([120,37,132][mode]+q(20)-10,54+3*i,1+q(10),1,i%3?Y:W));
    s+=times(17,i=>{let h=q(10)+1;return r(i*10,54-h,10,h,mode?'#373478':'#5979b0')+r(i*10+2,55-h,2,2,mode?Y:W)});
    s+=wheel(23,31)+p('M0 37h8v4h5v13H0ZM33 45h18v9H33Z',V)+r(0,50,62,4,K)+r(0,49,62,1,R);
    for(let i=0;i<6;i++)s+=r(3+i*11,54,3,12-i,K)+r(4+i*11,51,2,2,Y);
    s+=pos(p('M5 0h7v10h1v9h1v7h2v3H1v-3h2v-7h1v-9h1Z',W)+
         r(4,8,9,5,R)+r(3,19,11,4,R)+r(7,24,3,5,K)+r(3,4,11,2,K)+r(5,-2,7,6,K)+r(6,-1,5,4,Y)+
         p('M2-2v-1h2v-2h3v-2h3v2h3v2h2v1Z',K)+r(8,-12,1,7,K)+r(9,-12,6,3,R),139,29);
    s+=p('M130 58v-3h5v-2h8v-2h7v2h10v9h-34v-4Z',K);
    return s;
  }
  function boards(){
    let s=r(0,81,160,31,K)+r(0,82,160,30,'#bf5b63');
    [83,90,100].forEach((y,i)=>{
      s+=r(0,y,160,1,'#ffb27b')+r(0,y+5+i*2,160,1,K);
      s+=times(6,j=>r((j*37+i*10)%160,y+2,10,1,'#823d5b')+r((j*37+i*10+2)%160,y+3,4,1,Y));
    });
    return s;
  }
  // The feet are separate so the same bird can sit on the masthead.
  function gull(){
    return p('M4 35h9v3h15v-3h8v-4h5V18h2v-6h5V8h7V6h13v2h6v4h4v6h3v4h9v3h5v4h-3v3H79v6h-3v7h-3v8h-4v5h-5v4h-8v2H34v-2h-7v-4h-5v-5h-4v-5h-8v-4H6Z',K)+
      p('M11 40h21v-3h7v-4h5V18h2v-5h5v-2h6V9h11v2h5v4h3v7h2v9h-2v7h-3v6h-3v8h-4v4h-5v3h-7v2H33v-3h-6v-4h-4v-5h-4v-4h-8Z',W)+
      p('M13 40h20v-3h6v-4h8v4h7v4h3v6h-5v5h-7v3H34v-3H23v-5H11Z',S)+
      p('M5 35h8v3h11v4h6v4h6v3H25v-2H15v-3H9v-3H5Z',K)+
      p('M23 41h13v-3h8v3h-5v3H27Z',W)+r(47,45,5,2,V)+r(42,48,5,2,V)+
      p('M57 56h6v-3h5v-4h3v5h-4v4h-6v2H51v-2h6Z',S)+
      p('M76 23h7v1h7v2h3v2h-4v2H76Z',O)+r(76,24,10,2,Y)+r(79,28,12,1,K)+
      r(67,18,5,5,K)+r(68,18,2,2,W)+r(66,15,8,2,K)+r(64,27,7,2,P)+
      p('M36 29V15h2V9h4V5h5V2h7V0h13v2h6v3h5v6h-3V8h-6V6H55v2h-7v4h-3v5h-2v12Z',K)+
      p('M38 21v-6h2V9h4V6h5V4h5V3h12v1H54v2h-5v2h-4v3h-3v5h-2v5Z',R)+
      p('M38 21h5v-3h11v3h4v4h2v9h-3v4h-5v2H42v-2h-4v-4h-2v-9h2Z',K)+
      r(40,24,15,10,R)+r(43,21,9,16,R)+r(43,23,5,2,P)+r(41,25,2,5,P)+
      r(45,28,7,5,K)+r(47,26,3,9,K)+r(47,29,3,2,Y);
  }
  function shoe(which){
    if(which===0)return p('M1 1h7v8h5v3h5v3h4v5H0v-8h1Z',K)+r(3,1,3,9,O)+p('M3 11h7v3h6v2h4v2H2v-4h1Z',T)+r(5,13,3,2,A);
    return p('M1 0h7v5h4v3h6v2h3v6h-3v2H1v-2H0V8h1Z',K)+r(3,0,3,8,O)+
      p('M3 6h6v3h4v2h5v3H2V9h1Z',R)+r(6,7,4,1,W)+r(9,9,4,1,W)+r(2,14,17,1,Y)+
      times(2,j=>disk(5+11*j,19,3,K)+disk(5+11*j,19,2,T)+r(5+11*j,19,1,1,W));
  }
  function feet(which){
    if(which===2)return p('M6 1h29v8h4v5h5v-4h-2V7h5v2h2v8h-4v3h-8v-3h-4v-3h-4v8h-8v-3h-2v-6h-4v4h-3v4H2v-3H0v-8h4v5h3v-4h2V6H6Z',K)+
      p('M8 1h25v9h4v5h3v1h5v-5h2v5h-4v2h-5v-3h-4v-3h-7v8h-5v-3h-1v-6h-8v5h-3v3H3v-2h6v-5h2V4H8Z',P)+r(19,5,4,2,W)+r(23,13,2,2,R)+r(14,8,3,2,R);
    return pos(shoe(which),1,0)+pos(shoe(which),24,0);
  }
  function cassette(x,y){
    return pos(r(0,0,30,19,K)+r(1,1,28,16,R)+r(3,3,24,10,W)+r(5,5,20,6,K)+
      r(11,7,8,2,P)+disk(8,8,2,T)+disk(22,8,2,T)+r(8,8,1,1,K)+r(22,8,1,1,K)+r(7,15,16,2,V),x,y);
  }
  function poster(which){
    let s=bay()+boards()+r(52,98,57,3,K)+r(44,100,66,2,K);
    s+=pos(gull(),32,13);
    if(which<0){
      s+=p('M49 73l5-3 7 3 6-2 7 3 9-3 8 2 6-2 5 2 9-1-2 7 2 6-3 5 2 7-6 3-9-2-7 3-7-2-8 3-8-3-7 1-4-2-7 1 2-6-2-5 3-6Z',W,K,1);
      s+=label(79,94,'?',22,K);
    }else s+=pos(feet(which),62,76);
    if(which===1){
      s+=group(cassette(0,0),'translate(16 68) rotate(-17)')+spark(21,59,Y)+spark(14,85,W)+spark(48,57,W);
      s+=times(4,i=>r(25+i*5,91+i*3,27-i*4,1,i%2?Y:W));
    }
    if(which===0)s+=times(10,i=>r(46+(i*29)%80,87-(i*11)%19,2,3,T));
    if(which===2)s+=pos(bird(0,0,W),125,70,2)+r(72,52,5,2,P);
    return svg('0 0 160 112',s,true);
  }
  function piece(which){
    return svg('-4 -4 57 31',feet(which),true);
  }
  function octopus(x,y,scale,party=false){
    let s=p('M5 10V6h2V3h3V1h12v2h3v3h2v9h3v-4h3v7h-3v2h-5v-2h-3v4h-5v-5h-3v5H9v-4H6v2H1v-3h-2v-6h3v4h3Z',K)+
      p('M7 14V6h2V4h3V3h9v2h3v2h1v9h5v-2h1v3h-2v1h-3v-2h-6v4h-2v-5h-6v5h-2v-4H5v2H2v-2H1v-2h1v2h5Z',party?P:R)+
      r(10,8,3,4,K)+r(19,8,3,4,K)+r(10,8,1,1,W)+r(19,8,1,1,W)+r(15,13,2,1,K)+r(13,4,4,1,W);
    if(party) s+=r(8,7,16,2,K)+r(8,9,7,3,K)+r(17,9,7,3,K)+r(9,8,2,2,T)+r(18,8,2,2,T);
    return pos(s,x,y,scale);
  }
  function fish(x,y,c=Y){
    return pos(p('M0 1h2l4 4 3-3h7v1h3v2h2v4h-2v2h-3v1H9L6 9l-4 4H0Z',K)+
      p('M2 5l4 2 4-3h6v1h2v2h1v1h-3v2h-6L6 8l-4 2Z',c)+r(15,5,2,2,K)+r(10,5,2,2,W),x,y);
  }
  function music(x,y,c){
    return pos(r(1,0,9,2,c)+r(1,0,2,8,c)+r(8,0,2,7,c)+r(-1,7,4,3,c)+r(6,6,4,3,c),x,y);
  }
  function radio(station){
    let s=bay(1)+boards();
    const c=[T,Y,P][station]||W;
    s+=p('M110 46L145 6h3l-35 42Z',K)+p('M111 45L146 5h1l-35 41Z',S)+r(143,5,5,3,K);
    s+=p('M41 51V30h4v-3h69v3h4v21h-6V34H47v17Z',K)+r(45,28,69,2,S);
    s+=r(20,100,121,3,K)+r(29,98,14,4,K)+r(116,98,14,4,K)+
      times(6,i=>r(55+i*8,39,7,5,K)+r(56+i*8,40,5,2,i===3?R:W));
    if(station===0)s+=group(fish(52,16,Y)+fish(78,3,R)+fish(99,13,T),'rotate(-10 80 20)','bob');
    if(station===1)s+=group(octopus(57,9,1.35,true),'','bob');
    if(station===2)s+=pos(gull(),53,4,.63,'bob');
    s+=p('M20 43h119v3h3v50h-3v3H20v-3h-3V46h3Z',K)+r(20,46,119,50,S)+
      r(21,46,117,2,W)+r(21,94,117,2,V)+r(24,49,111,10,K)+r(26,51,107,6,'#26244d')+
      times(37,i=>r(26+i*3,52,1,i%3?2:4,i%2?P:c))+r([38,86,121][station]||28,50,2,8,R);
    for(let i of [43,116])s+=disk(i,77,16,K)+disk(i,77,14,V)+
      disk(i,77,12,K)+times(5,j=>r(i-9,71+j*3,19,1,V))+disk(i,77,7,c)+disk(i,77,5,K)+r(i-2,73,4,1,W);
    s+=r(62,62,35,13,K)+r(64,64,31,9,c)+label(79,71,['92.3','104.7','107.9'][station]||'--.-',8,K);
    s+=r(62,77,35,16,K)+r(64,79,31,11,B)+r(66,81,27,6,K)+disk(72,84,2,W)+disk(86,84,2,W)+r(76,84,7,1,Y);
    if(station!==-1)s+=group(music(6,37,c)+music(146,56,W)+spark(127,16,c),'','bob');
    return svg('0 0 160 112',s,true);
  }
  const glyphs=[
    p('M10 0h5v2h-4v3H9v5h2v2h3v2h5v-2h2v4h-3v2h-3v2H8v-2H5v-2H3v-3H1V7h2V4h2V2h5Z',Y),
    fish(0,3,T),
    p('M9 0h3v4h2v3h7v2h-2v2h-2v2h-2v3h2v4h-3v-2h-3v-1H9v1H7v2H4v-5h2v-2H4v-2H2V9H0V7h7V4h2Z',R)
  ];
  function symbol(i){
    return svg('-2 -2 25 24',glyphs[i],true);
  }
  function whale(x,y){
    return pos(p('M0 14h2v-4h4V6h6V3h9V1h44v2h8v3h6v4h10V7h5V3h3V0h11v4h-2v5h-4v5h-6v4h-6v4h-8v4h-9v4H59v2H16v-2H9v-3H5v-4H2v-4H0Z',K)+
      p('M3 15h2v-4h4V8h5V5h9V3h41v2h8v3h5v4h14V9h5V5h4V3h5v3h-4v5h-6v4h-7v4h-7v4h-9v4H58v2H17v-2h-6v-3H7v-4H3Z',T)+
      p('M3 19h8v2h11v-2h4v-2h3v5h-4v2h-8v2h36v-2h15v3H57v3H15v-2h-5v-2H7v-3H4Z',W)+
      r(5,18,16,2,K)+r(20,16,4,3,K)+r(23,15,2,2,K)+r(15,10,5,5,K)+r(15,10,2,2,W)+r(22,12,6,2,P)+
      p('M39 14h6v3h7v4h4v5H45v-2h-5v-3h-4v-5h3Z',K)+p('M40 16h4v3h6v3h4v2h-8v-2h-4v-3h-3Z',B)+
      r(56,7,8,2,A)+r(65,10,4,2,A)+r(23,6,9,2,A),x,y);
  }
  function bulbs(dip=7){
    let s='';
    for(let x=0;x<160;x++){
      const y=4+Math.round(dip*Math.abs(Math.sin(x*Math.PI/80)));
      s+=r(x,y,1,1,K);
      if(x%10===5)s+=r(x,y,1,3,K)+r(x-1,y+3,3,3,[Y,T,P,W][Math.floor(x/10)%4]);
    }
    return s;
  }
  const signs=[2,0,1];
  function pier(){
    let s=bay(2)+bulbs()+r(0,61,160,6,K)+r(0,63,160,1,'#c45b75')+
      times(7,i=>r(i*26+1,60,4,45,K)+r(i*26+2,59,2,5,W)+r(i*26+3,73,1,23,V))+
      p('M0 61l16-18 25-2 15 15 22 3 12-6 28-2 10 5 10-13 22-4v24Z',K);
    s+=whale(25,77);
    signs.forEach((g,i)=>{
      const x=27+53*i;
      s+=r(x-2,42,5,19,K)+r(x-15,28,31,28,K)+r(x-14,29,29,26,W)+r(x-12,31,25,22,K)+
      pos(glyphs[g],x-10,32);
    });
    s+=spark(19,74,Y)+spark(96,85,W)+spark(140,90,T)+r(0,108,160,4,B)+
      times(15,i=>r(i*13,106+i%4,8,2,i%2?T:W));
    return s;
  }
  const negative=()=>'<svg class="negative" aria-hidden="true" focusable="false"><defs><g id="print">'+pier()+'</g></defs></svg>';
  const strip=i=>svg((i*53)+' 0 '+(i===2?54:53)+' 112','<use href="#print"/>',true);
  function person(x,y,n){
    const skin=['#fc9e63','#9d523d','#f6c68b','#d77954','#ffddaa'][n%5];
    const shirt=[Y,T,P,R,W][n%5],hair=[R,K,Y,V,W,'#874e3f'][n%6];
    let s=r(2,3,10,9,K)+r(3,4,8,7,skin)+r(5,6,1,2,K)+r(9,6,1,2,K)+
      r(6,9,3,1,K)+r(1,1,11,4,hair)+r(1,4,3,4,hair)+r(3,0,7,1,hair)+
      r(2,12,10,9,K)+r(3,12,8,7,shirt)+r(6,14,2,2,K)+r(3,20,3,6,K)+r(9,19,3,5,K)+r(2,25,4,2,W)+r(9,23,5,2,W);
    if(n%2)s+=r(-1,12,4,4,shirt)+r(-3,9,3,5,skin)+r(-3,7,3,2,skin)+r(11,13,4,4,shirt)+r(14,15,4,3,skin);
    else s+=r(-2,14,5,3,skin)+r(-2,13,2,3,skin)+r(11,12,4,4,shirt)+r(14,8,3,6,skin)+r(15,6,3,2,skin);
    if(n%3===0)s+=r(3,5,9,1,K)+r(4,6,3,2,K)+r(8,6,3,2,K);
    if(n%3===1)s+=r(6,-3,3,6,P)+r(3,-1,8,2,P);
    if(n%3===2)s+=r(-1,3,4,5,hair)+r(10,1,4,5,hair);
    return pos(s,x,y,1,'dancer d'+n%3);
  }
  function disco(){
    return r(79,0,2,13,K)+disk(80,21,10,K)+disk(80,21,9,W)+
      times(5,i=>times(5,j=>Math.abs(i-2)+Math.abs(j-2)<4?r(71+j*4,11+i*4,3,3,[P,B,T,Y,W][(j+2*i)%5]):''))+
      spark(76,18,W)+spark(88,23,W);
  }
  function party(bits){
    let s=bay(2)+r(0,48,160,33,K)+r(0,49,160,2,V)+
      times(17,i=>r(10*i,53,8,11,i%2?V:B)+r(i*10+2,55,2,3,Y))+
      times(6,i=>times(13,j=>r(j*14-(i%2)*7,66+i*4,14,4,(i+j)%2?V:B)));
    if(bits&2){
      s+=group(p('M78 20L5 86h35ZM83 20l26 66h47ZM80 20L60 86h34Z',P)+p('M80 20L0 28v21ZM80 20L160 24v24Z',T),'','beams');
      const q=random(842);
      s+=times(48,i=>r(q(160),q(53),1+i%2,3,[R,T,Y,W][i%4]));
    }
    s+=bulbs(10)+disco()+p('M0 85h160v5H0Z',K);
    s+=person(29,44,0)+person(49,39,1)+person(99,42,2)+person(120,39,3);
    if(bits&1){
      s+=octopus(4,52,1,true)+r(7,70,26,10,K)+r(9,73,22,6,R)+disk(20,77,8,K)+disk(20,77,6,W)+pos(glyphs[2],16,73,.4)+music(6,38,Y);
    }else s+=pos(gull(),1,48,.32)+pos(feet(1),10,68,.32);
    s+=person(136,56,4)+person(40,55,5)+person(110,55,6);
    if(bits&4)s+=pos(person(0,0,7),69,43,1.55)+spark(67,50,W)+spark(97,61,Y);
    else s+=r(65,76,30,3,T)+r(68,79,24,1,T)+label(80,72,'YOU?',8,Y);
    s+=r(0,89,160,4,V)+group(pos(whale(0,0),12,84,1.21),'','float')+
      times(14,i=>r(i*13,108+i%4,9,2,i%2?B:A));
    if(bits===7)s+=group(music(49,23,Y)+music(108,20,T)+spark(101,39,W)+spark(43,38,W),'','bob');
    return svg('0 0 160 112',s,true);
  }
  function tape(back){
    const s=r(4,6,248,134,K)+r(0,0,248,134,K)+r(5,5,238,124,back?T:R)+
      p('M14 13l17 3 19-4 12 3 18-1 18 2 17-4 15 3 12-1 18 3 23-5 17 2 10-2 24 2v84H14Z',W)+
      r(14,18,220,4,back?R:Y)+r(14,54,220,5,back?Y:O)+
      r(44,63,160,30,K)+r(99,69,50,18,V)+r(107,73,35,10,S)+
      times(2,i=>circle(i?180:68,78,13,W)+circle(i?180:68,78,8,K)+circle(i?180:68,78,5,back?T:P))+
      p('M43 130l10-25h141l11 25Z',K)+r(62,113,124,12,V)+circle(76,119,5,W)+circle(172,119,5,W)+
      times(4,i=>circle(i%2?237:11,i>1?123:11,3,K))+
      label(124,46,back?'FM 104.7':'SIDE B  /  0:02',back?27:21,K);
    return svg('0 0 252 140',s);
  }
  // Individual block letters cut to a 40 × 52 grid.
  const letters={
    M:'M0 52V0h13l7 19L27 0h13v52H28V25l-8 19-8-19v27Z',
    I:'M0 0h40v52H0Z',
    S:'M0 0h40v16H27v-5H13v9h27v32H0V35h13v6h14V31H0Z',
    N:'M0 52V0h12l15 25V0h13v52H28L13 28v24Z',
    G:'M0 0h40v16H26v-5H14v30h12v-9h-6V21h20v31H0Z',
    Z:'M0 0h40v11L17 40h23v12H0V41l23-30H0Z',
    E:'M0 0h40v12H14v8h21v11H14v9h26v12H0Z'
  };
  function letter(c,x,y,w,h,ang,col){
    return group(p(letters[c],col),`translate(${x} ${y}) rotate(${ang} ${w/2} ${h/2}) scale(${w/40} ${h/52})`);
  }
  function burst(x,y,rad,n,c){
    return p(times(2*n,i=>{
      const a=i*Math.PI/n;
      const d=i%2?rad*.79:rad;
      return (i?'L':'M')+Math.round(x+Math.cos(a)*d)+' '+Math.round(y+Math.sin(a)*d);
    })+'Z',c,K,2.4);
  }
  function cover(){
    let s=r(0,0,440,554,W)+r(10,10,420,28,K)+
      label(220,30,'NO. 07   ✷   BELLWETHER BAY   ✷   AUG 2004',15,W);
    const sc=bay()+boards()+pos(gull(),12,24,1.12)+pos(feet(1),45.5,94,1.12)+
      music(125,57,Y)+music(21,27,W)+spark(108,20,W)+spark(30,48,W);
    s+=`<svg x="10" y="249" width="420" height="295" viewBox="0 0 160 112" preserveAspectRatio="none" shape-rendering="crispEdges">${sc}</svg>`;
    s+=group(r(-2,-24,92,32,R)+label(45,0,'THE',25,K,'middle','Arial, sans-serif'),'translate(37 142) rotate(-90)');
    const m=[['M',54,49,63,96,-1],['I',122,47,23,97,2],['S',151,48,53,98,-2],['S',209,48,52,96,1],['I',267,46,23,99,-1],['N',296,49,61,97,2],['G',364,47,62,99,-1]];
    m.forEach(a=>s+=letter(...a,K));
    const scraps=[['Z',10,151,115,131,-4,R,K],['I',127,153,70,130,4,K,W],
      ['N',197,150,119,135,-2,Y,K],['E',315,153,113,127,3,K,T]];
    scraps.forEach(([l,x,y,w,h,a,b,c])=>{
      let d=`M0 2L${w-3} 0l3 6-2 23 3 12-3 15 2 28-2 20 2 ${h-105}L1 ${h}l2-22-3-19 2-23-2-8 2-36Z`;
      s+=group(group(p(d,'#15142f77'),'translate(3 5)')+p(d,b)+
        letter(l,l==='I'?13:11,11,w-(l==='I'?26:22),h-22,0,c),
        `translate(${x} ${y}) rotate(${a} ${w/2} ${h/2})`);
    });
    s+=group(burst(0,0,61,14,Y)+label(0,-3,'PIER',23,K,'middle','Arial Black, Arial, sans-serif')+label(0,17,'SPECIAL!',16,K),'translate(365 334) rotate(13)');
    s+=group(r(0,0,88,50,W)+times(21,i=>r(i*3.8+5,4,1+i%3,28,K))+
      label(44,44,'0 280804 7',11,K),'translate(18 485) rotate(-3)');
    s+=group(r(0,0,114,31,K)+label(57,22,'50p / SWAP',16,W),'translate(310 510) rotate(-6)');
    return svg('0 0 440 554',s);
  }
  function stamp(){
    let s=r(0,0,92,106,W)+r(6,6,80,94,R)+r(9,9,74,88,K)+r(13,13,66,79,T);
    s+=circle(46,45,26,Y)+octopus(19,26,1.65,true)+r(13,77,66,15,K)+label(46,89,'BAY  •  1st',10,W);
    return svg('0 0 92 106',s);
  }
  function scraps(){
    const a=group(p('M1 0H107v71l-9-3-7 3-8-4-7 3-12-4-7 4-8-2-9 4-7-4-10 3-8-4-7 3L0 67Z',T,K,2)+
      pos(feet(1),12,9,1.8)+label(54,61,'LOST + FOUND',11,K),'translate(16 24) rotate(-10 54 35)');
    const b=group(p('M0 0h102l-1 6 3 8-3 10 2 6-3 7 3 5-2 5 2 7-3 8 2 6H0Z',Y,K,2)+
      pos(cassette(0,0),21,9,2.1),'translate(112 10) rotate(4 50 32)');
    const c=group(r(1,1,90,78,K)+r(8,7,74,63,V)+disk(58,26,12,Y)+disk(54,22,10,V)+
      spark(29,21,W)+spark(43,32,T)+r(8,44,74,26,B)+pos(whale(0,0),10,41,.63)+
      times(6,i=>r(2,7+i*11,4,5,W)+r(84,7+i*11,4,5,W)),'translate(217 15) rotate(9 45 39)');
    return svg('-4 -1 326 107',a+b+c);
  }
  function doodles(){
    const doodle=(d,x,y,a=0)=>group(p(d,'none','#a6cbff',3),`translate(${x} ${y}) rotate(${a})`);
    const star='M1 38l36-5L51 1l5 34 39 5-36 11 2 40-17-35L1 67l33-24Z';
    const waves='M0 0q20-25 40 0t40 0 40 0 40 0M0 15q20-25 40 0t40 0 40 0 40 0M0 30q20-25 40 0t40 0 40 0 40 0';
    const oval='M0 17C20-20 90-1 101 14S28 40 5 15 81 0 96 24';
    const line='M0 0C40 20 56 48 36 66S-4 50 17 42s22 43-12 73l20-8-19 9 2-20';
    return svg('0 0 1400 800',doodle(star,68,114,-17)+doodle(star,1260,610,8)+
      doodle(oval,1255,162,20)+doodle(waves,-26,651,-10)+doodle(waves,1274,354,11)+
      doodle(line,84,387,-3)+doodle(line,1214,30,125)+doodle(oval,183,734,5)+
      doodle(star,712,696,18)+doodle('M0 0l9 23 16-22 8 21 21-24 8 20 20-23',637,65,-8));
  }
  // Little prints hidden in the margins.
  function secret(page){
    let s=r(0,0,124,51,[T,Y,B,V,P][page]);
    if(page===0){
      s+=cloud(76,6,W)+cloud(6,23,A)+pos(gull(),4,3,.78);
      s+=r(71,23,25,5,K)+r(72,24,22,3,Y)+r(74,24,18,1,W);
      for(let j=0;j<5;j++)s+=group(r(0,0,4,19,K)+r(1,1,2,18,Y),'translate('+(91+5*j)+' '+(21-j%3*3)+') rotate('+(j-2)*7+')');
      s+=p('M88 30h10v2h9v-2h10l-3 19H91Z',K)+p('M90 32h6v2h13v-2h6l-3 15H93Z',R)+r(99,37,8,7,W)+spark(82,14,W);
    }else if(page===1){
      s+=r(0,43,124,8,V)+times(5,i=>r(2+i*27,47,19,1,W));
      s+=pos(gull(),24,0,.68)+times(2,i=>disk(46+i*18,41,6,K)+disk(46+i*18,41,3,S));
      s+=r(41,25,24,9,K)+times(3,i=>r(42+i*8,26,6,6,T)+r(45+i*8,28,2,3,V));
      s+=r(101,14,2,30,K)+r(89,6,25,13,K)+label(101,16,'BUS',10,W)+pos(person(0,0,1),88,23,.76);
      s+=r(12,33,23,2,R)+r(3,37,18,2,R)+r(18,42,10,1,R);
    }else if(page===2){
      s+=r(5,4,114,43,K)+r(7,6,110,39,V);
      for(let j=0;j<2;j++){
        const x=34+j*53;
        s+=disk(x,23,15,K)+disk(x,23,13,'#ec995b')+r(x-7,17,3,2,'#ac5d43')+r(x+5,13,2,2,O)+
          r(x-8,20,5,2,K)+r(x+3,20,5,2,K)+r(x-1,24,3,2,K)+r(x-11,23,4,2,P)+
          r(x-19,28,38,16,K)+r(x-17,30,34,13,j?T:R)+r(x-17,32,34,2,W)+label(x+18,18,'z',8,W)+label(x+23,11,'Z',10,Y);
      }
    }else if(page===3){
      s+=times(3,i=>pos(r(0,0,36,43,W)+r(2,2,32,34,K)+spark(7,6,Y)+
        disk(18,20,12,Y)+disk(12,16,10,K)+r(21,17,3,3,K)+
        (i===2?r(19,17,7,3,Y)+r(20,19,5,1,K)+r(21,20,3,1,K):r(22,17,1,1,W))+
        r(20,24,4,1,K)+r(24,22,1,2,K)+r(25,20,3,2,P)+r(11,38,14,2,R),4+40*i,4));
    }else{
      s+=cloud(14,6,W)+cloud(54,16,W)+disk(93,20,15,Y)+
        times(4,i=>times(8,j=>disk(j*18+i%2*9,37+i*6,10,[K,T,B,V][i])))+
        pos(fish(0,0,O),49,18,1.9)+r(58,12,16,6,K)+r(55,17,22,2,K)+r(58,15,16,1,R)+
        spark(36,21,W)+spark(101,32,W);
    }
    return svg('0 0 124 51',s,true);
  }
  return {cover,stamp,scraps,poster,piece,tape,radio,symbol,negative,strip,signs,party,doodles,secret};
})();
