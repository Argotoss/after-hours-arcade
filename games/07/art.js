'use strict'
function icon(el,n){
  const g=el.getContext('2d')
  g.clearRect(0,0,18,18)
  const paper=el.closest('.active')?'#ffd180':'#e1d6be'
  const r=(x,y,w,h,c=paper)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const art={
    food:['............','....aaaaaa..','..aabbbbbba.','.abbccbccbba','abbaccaccbba','abbbabbbabba','accbbbbbbbba','abbcccccccca','.aaaaaaaaaa.'],
    water:['.....b......','.....bb.....','....bbc.....','...bbccc....','..bbccccb...','.bbdcccccb..','.bdccccccb..','.bdcccccab..','.bcccccaab..','..bcaaaab...','...bbbbb....'],
    heat:['......c.....','.....cb.....','..c..cbb....','..bc.bbbb...','..bbbbaabc..','.cbbaaaabbc.','.bbbaadaabb.','.bbaaddaaab.','.cbaaddaaac.','..cbaaaabc..','...ccccc....'],
    power:['......aaa...','.....abba...','....abba....','...abba.....','..abbbbaaaa.','.aaaaaabba..','.....abba...','....abba....','....aba.....','...aba......','...a........'],
    scrap:['....aaa.....','....aba..aa.','.aabbbbaaba.','.abbbcbbba..','..abcddcba..','.abbddddbba.','.abcddddcba.','..abbccbbba.','.aabbbbbbaa.','.aa.aba..aa.','....aaa.....'],
    spirit:['.aaa...aaa..','abbbbabbbba.','abddbbbbcba.','abdbbbbccba.','abbbbbcccba.','.abbbcccba..','..abbccba...','...abcba....','....aba.....','.....a......']
  }
  if(art[n]){
    const p={food:['#c67a38','#f5b652','#ffe1a0'],water:['#326eaf','#5ca8ea','#81d7f0','#defbff'],heat:['#ffd05b','#ff8239','#df532e','#ffeb95'],power:['#ffb83f','#fff085'],scrap:['#8394a7','#bec5cf','#697687','#19202d'],spirit:['#d4555b','#fc7770','#eb5a5e','#ffb9ab']}[n]
    art[n].forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.')r(x+3,y+3,1,1,p[v.charCodeAt(0)-97])}))
    return
  }
  if(n==='menu'){for(let i=0;i<3;i++)r(2,3+5*i,14,2);return}
  if(n==='off'||n==='on'){
    r(1,7,4,5);for(let i=0;i<5;i++)r(i+4,7-i,1,5+i*2)
    if(n==='off')for(let i=0;i<5;i++){r(11+i,7+i,1,1);r(15-i,7+i,1,1)}
    else{r(11,7,2,5);r(15,5,1,9)}
    return
  }
  if(n==='Train'){r(1,4,16,10);r(2,15,4,2);r(12,15,4,2);for(let i=0;i<3;i++)r(3+i*5,6,3,5,'#232637');return}
  if(n==='Crew'){r(6,2,6,6);r(4,9,10,7);r(1,5,4,4);r(13,5,4,4);r(0,10,3,5);r(15,10,3,5);return}
  if(n==='Logbook'){r(3,2,13,14);r(5,2,1,14,'#413848');r(8,5,6,2,'#413848');return}
  if(n==='flag'){r(3,1,2,16,'#ffc86b');r(5,2,7,7,'#ffc86b');r(12,4,4,7,'#e7954d');return}
  // The navigation marks share the same 18-pixel grid as the provisions.
  const amber='#ffce78',ice='#d4edff'
  if(n==='sun'){
    r(6,5,6,8,amber);r(5,6,8,6,amber);r(7,6,3,2,'#fff1c6')
    for(const a of [1,14]){r(a,8,3,2,amber);r(8,a,2,3,amber)}
    for(const a of [3,13])for(const b of [3,13])r(a,b,2,2,amber)
  }
  if(n==='moon'){
    for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){
      if(x*x+y*y<=49&&(x-4)**2+(y+3)**2>37)r(x+9,y+8,1,1,'#ffe9b2')
    }
    r(12,4,5,1,ice);r(14,2,1,5,ice)
  }
  if(n==='temp'){
    for(let a=1;a<17;a++){r(8,a,2,1,ice);r(a,8,1,2,ice)}
    for(let a=3;a<15;a++){r(a,a,1,1,ice);r(a,17-a,1,1,ice)}
    for(const a of [3,13]){r(a,6,2,6,ice);r(6,a,6,2,ice)}
  }
  if(n==='help'){
    r(6,2,6,2);r(4,4,3,3);r(11,4,3,4);r(9,7,4,2);r(8,9,3,3);r(8,14,3,2)
  }
  if(n==='arrow'||n==='swap'){
    const c=n==='arrow'?'#36242a':amber
    if(n==='arrow'){
      r(1,8,15,3,c)
      for(let j=0;j<7;j++){r(8+j,2+j,3,2,c);r(8+j,15-j,3,2,c)}
    }else{
      r(2,5,13,2,c);r(3,11,13,2,c)
      for(let j=0;j<4;j++){r(11+j,2+j,2,2,c);r(5-j,14-j,2,2,c)}
    }
  }
  if(n==='Workshop'||n==='wrench'){
    for(let j=0;j<10;j++)r(2+j,13-j,3,3)
    r(9,3,3,6);r(11,1,3,3);r(10,6,6,3);r(14,4,3,3);r(3,14,1,1,'#212738')
  }
  if(n==='map'){
    for(let j=0;j<5;j++){
      r(1+j,5-Math.floor(j/2),1,12,amber)
      r(6+j,3+Math.floor(j/2),1,12,'#ba854d')
      r(11+j,5-Math.floor(j/2),1,12,amber)
    }
    for(const [x,y] of [[3,12],[4,10],[6,9],[8,10],[10,9],[12,7]])r(x,y,1,2,'#433341')
    r(12,5,3,3,'#894439')
  }
}
function portrait(el,i){
 const g=el.getContext('2d'),r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const skin=['#edaa72','#ffc285','#bc704d','#d08557','#e5a678','#f1b18d'][i],hair=['#633536','#b5532c','#462534','#2a2333','#a48b7d','#593344'][i],coat=people[i].color,ink='#2e2131'
 r(6,21,17,7,ink);r(3,24,23,5,ink);r(5,24,18,5,coat);r(8,21,12,6,coat);r(12,19,6,5,skin)
 r(6,5,16,15,hair);r(8,3,12,4,hair);r(10,8,12,11,skin);r(12,18,8,3,skin);r(8,13,3,4,skin)
 r(7,6,6,8,hair);r(11,6,9,4,hair);r(14,12,2,3,ink);r(20,12,2,3,ink);r(16,18,3,1,'#994e44');r(12,15,3,1,'#d78060')
 if(i===1||i===4){r(5,5,17,5,coat);r(8,3,12,3,coat);r(6,8,19,2,ink);r(13,5,3,2,'#ffd678')}
 if(i===0||i===3){r(3,4,7,7,hair);r(4,2,5,4,hair);r(5,8,6,2,coat)}
 if(i===0){r(4,5,1,4,'#afd366');r(2,4,3,2,'#80a059');r(5,3,3,2,'#c7e083');r(9,15,1,3,'#ffd978')}
 if(i===1){r(11,10,3,1,hair);r(8,10,3,2,hair);for(const x of [13,15,19,21])r(x,16,1,1,'#b56346')}
 if(i===2){
   r(4,5,4,12,hair);r(3,10,3,5,'#814137');r(7,3,5,4,hair)
   r(5,6,17,2,coat);r(4,8,5,3,'#a13e39');r(5,16,4,7,hair);r(9,16,2,3,'#ffd896')
   r(12,10,5,1,hair);r(19,10,3,1,hair)
 }
 if(i===3){r(3,3,2,4,coat);r(5,4,5,2,'#696b96');r(9,15,1,3,'#ffe095');r(8,17,3,2,'#ffb84f')}
 if(i===4){r(11,16,11,2,hair);r(12,19,8,3,hair);r(12,10,4,1,hair);r(19,10,3,1,hair);r(6,6,6,2,'#866555')}
 if(i===5){r(5,4,17,4,'#e4d4bc');r(15,3,2,6,'#a74638');r(13,5,6,2,'#a74638')
   for(const x of [12,19]){r(x,11,5,1,ink);r(x,15,5,1,ink);r(x,12,1,3,ink);r(x+4,12,1,3,ink);r(x+1,12,1,1,'#fff6d2')}
   r(16,12,4,1,ink)
 }
 r(8,21,12,2,i%2?'#94483a':'#ffe1a3');r(10,23,3,6,i%2?'#c96340':'#edb75d')
}
function drawScene(){Panorama()}
function crest(){
 const g=document.getElementById('emblem').getContext('2d')
 const r=(x,y,w,h,c='#ffc272')=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 for(let i=0;i<3;i++){r(i*4,7+i*5,18-i*4,3);r(39,7+i*5,18-i*4,3)}
 for(let y=-12;y<=12;y++){const d=Math.floor(Math.sqrt(144-y*y));r(28-d,15+y,2*d+1,1)}
 r(20,8,17,14,'#171b27');r(22,10,6,5);r(29,10,6,5);r(23,18,3,2);r(31,18,3,2)
 r(24,5,9,2,'#171b27');r(22,23,13,2,'#171b27')
}
crest()
