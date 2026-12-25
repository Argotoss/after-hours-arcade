'use strict';
// Five pictures of an ordinary morning, drawn on the back of a vacancy notice.
(() => {
  const {people,get,set,won,time,bar,refresh}=Court;
  const memories=[
    ['Paper moon','Light a lantern','A small child has worked out how to fold a waterproof whale. I take it into the bath to make sure. It drinks a lot of bathwater.',
      'we taught the baby whale to drink out of a cup. it still prefers the bath.'],
    ['Brass button','Order the lift','Halfway up, the doors open. I know everybody in here. Nobody knows who took out the button that said “please close.”',
      'we put a little bench at floor ½. it’s very popular with people who forget what they went upstairs for.'],
    ['Sugar packet','Set the table','Twenty years after the last order there’s still a spoon here with the handle bent to fit my hand. I didn’t know places remembered your hands.',
      'you can take my name off the bill for table zero. it’s paid now. we opened the doors and a whole street came in.'],
    ['Bent aerial','Turn on the TV','The diver on the box is older now. Still in a swimsuit. Still has to climb out of the soup on a spoon.',
      'this year the judge from flat 45 gave the dumpling an eleven. he said he was making up for last time.'],
    ['Blue feather','Open the loft','Someone has been hanging the old brass leg bands on the washing line. Every time there’s a little wind the whole family comes home.',
      'the blue thumbprint is still on the bell at 4B. we paint round it. would you tell mum?']
  ];
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const b=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const at=(x,y,inside)=>`<g transform="translate(${x} ${y})">${inside}</g>`;
  const p=(c,d)=>`<path fill="${c}" d="${d}"/>`;
  const ink='#323557',white='#fff4c9',jade='#297476',dark='#20415b',pink='#e46156';
  const gifts=['#faab48','#5799aa','#ea7556','#996d9c','#4bb5a0'];
  const has=i=>!!(get('mailed')&(1<<i));
  const selected=()=>get('gift');
  function emblem(i){
    const shapes=[
      b(-1,-12,2,23,ink)+b(-6,-8,12,16,ink)+b(-9,-5,18,10,ink)+b(-5,-6,10,12,pink)+b(-7,-4,14,8,'#ff9348')+b(-2,-5,4,10,white),
      b(-9,-8,18,16,ink)+b(-7,-10,14,20,ink)+b(-7,-7,14,14,'#daa542')+b(-4,-6,8,7,white)+b(-2,1,4,3,ink)+b(-5,3,10,2,ink),
      p(ink,'M-12-5 8-11 13 6-7 11Z')+p(white,'M-10-4 7-9 11 5-6 9Z')+p(pink,'M-8 0 8-4 9 0-7 4Z'),
      p(ink,'M-10-7H-7V-4H-4V-1H1V-4H4V-7H7V-10H11V-6H8V-3H5V0H2V10H-1V1H-5V-2H-8V-5H-10Z')+b(-7,8,14,3,ink)+b(-7,-8,3,3,pink),
      p(ink,'M-11 10V7H-8V4H-7V-2H-4V-5H-1V-8H6V-10H10V-2H8V2H5V5H-2V7H-6V10Z')+p('#62bad0','M-6 3V-1H-3V-4H0V-6H7V0H3V3Z')+p(white,'M-6 5-4 1 7-7 4-2Z')
    ];
    return shapes[i];
  }
  function card(i){return `<svg viewBox="-16 -16 32 32" shape-rendering="crispEdges" aria-hidden="true">${emblem(i)}</svg>`}
  function picture(){
    const t=time(),sent=get('mailed'),picked=selected();
    const skies=[
      ['#29285f','#5b4176','#8e547e','#c97782','#ee997f','#ffca97'],
      ['#547da5','#8298aa','#bda2a9','#eda7a1','#ffbc90','#ffe0ac'],
      ['#49a6c8','#6ebdd8','#96d5dc','#bce6da','#d8efd1','#fcf0be']
    ][t];
    let art=skies.map((color,i)=>b(0,i*16,400,17,color)).join('');
    const sx=95+t*20,sy=72-20*t;
    art+=at(sx,sy,p(white,'M-19-9H-16V-13H-13V-16H-8V-19H8V-16H13V-13H16V-9H19V9H16V13H13V16H8V19H-8V16H-13V13H-16V9H-19Z'));
    const cloud=(x,y)=>at(x,y,p('#fff4ca','M0 0h8v-3h10v-4h5v-6h7v-2h10v3h5v6h12v3h9v3z')+b(7,0,45,2,'#fcc69a')+b(53,3,29,1,white));
    art+=cloud(-6+6*t,27)+cloud(151+8*t,48)+cloud(306-9*t,22);
    art+=repeat(21,i=>b(i*20,79-i*7%26,22,37,'#82759a'));
    art+=repeat(35,i=>b(i*12,91-i*11%21,14,32,'#62577c'))+b(0,98,400,45,'#4e8ca1');
    const height=[69,53,78,59,68];
    const colors=['#dd755c','#f0b575','#db8a72','#bc737f','#de9863'];
    for(let i=0;i<5;i++){
      const tall=height[i],front=colors[i],active=picked===i,answered=has(i),x=11+i*77;
      const roof=b(-3,-4,77,5,ink)+b(-4,-6,78,3,white)+b(0,0,70,3,'#9b5365')+b(54,-13,9,7,'#994760')+b(53,-15,11,3,ink)+
        [b(11,-15,2,10,ink)+b(41,-15,2,10,ink)+b(12,-14,31,1,ink)+repeat(4,j=>b(16+j*7,-13,4,5,j%2?pink:white)),
         b(19,-23,27,19,ink)+b(21,-20,22,14,'#71a3a9')+b(25,-17,4,9,white)+b(33,-17,4,9,white),
         b(12,-23,38,16,ink)+b(14,-21,34,11,pink)+'<text x="31" y="-13" text-anchor="middle" fill="#ffffbf" font-size="8" font-family="monospace">24h</text>',
         b(24,-37,2,31,ink)+b(8,-30,34,2,ink)+b(16,-23,19,2,ink)+b(13,-33,1,9,ink)+b(35,-33,1,9,ink),
         b(11,-20,35,16,'#a04e53')+b(9,-23,40,4,ink)+repeat(3,j=>b(15+j*10,-17,5,7,dark))][i];
      const flats=repeat(12,j=>{
        const signal=Court.phone.connected(i*12+j+1);
        return at(5+16*(j%4),7+Math.floor(j/4)*15,
          b(0,0,11,12,'#974d57')+b(1,1,9,9,answered||signal||j%3===0?white:dark)+b(5,1,1,9,front)+b(-1,11,13,2,white)+
          (signal?b(2,7,7,4,jade)+b(4,4,2,4,ink):''));
      });
      art+=at(x,tall,b(0,0,70,138-tall,front)+b(65,0,5,138-tall,'#9a4f5c')+roof+flats+
        b(27,53,16,19,ink)+b(29,55,12,17,answered?jade:'#783f58')+b(38,63,2,1,white)+
        (active||answered?at(34,-23,b(-14,-14,28,28,ink)+b(-12,-12,24,24,active?'#fff1ad':'#f9c97f')+emblem(i)):''));
    }
    art+=b(0,134,400,3,white)+b(0,137,400,6,ink)+b(0,143,400,37,t===2?'#4b91a8':'#3e5b83');
    art+=repeat(200,i=>b((i*73+Math.floor(i/9))%400,144+i*17%35,3+i%11,1,[jade,'#7db7bf','#567e94',white,'#8dcad0'][i%5]));
    art+=repeat(15,i=>b(sx-13+(i*13)%26,144+i*2,8+i%6,1,white));
    art+=repeat(7,i=>at(13+i*51,131-i%2*4,
      b(-1,-10,2,16,ink)+b(-6,-18,12,12,jade)+b(-8,-15,16,7,jade)+b(-4,-20,8,5,'#72b273')+b(-6,-15,4,4,'#a2c567')));
    // The tiny whale becomes a hand-painted fleet once all the envelopes arrive.
    art+=repeat(sent===31?5:1,i=>at(247+i*22,24+(i*7)%17,p(ink,'M-9 0v-4h11v2h4v-3h4v3h-2v5H4v2H-5V3H-9z')+
      b(-8,-3,9,5,i?gifts[i]:white)+b(-6,-2,1,1,ink)+b(-3,4,1,9,ink)+b(-3,11,3,2,pink)));
    return `<svg class="kcDawn" viewBox="0 0 400 180" role="img" aria-label="An imagined 2024. The five blocks stand above the water at sunrise, each with a place for a letter." shape-rendering="crispEdges">${art}</svg>`;
  }
  Court.letter=()=>{
    const i=get('letter')-1;
    if(!memories[i])return '';
    return post('a window at Kite Court','Aug 28, 2024 · 12:02 am',
      `<p>${memories[i][3]}</p><p>p.s. i found your ${memories[i][0].toLowerCase()}.</p>
       <p>${L('kcLater','Return address · the reunion folder »')}</p>`,'kcLater','kcGuest');
  };
  actions.kcGift=v=>{
    set('gift',Number(v));refresh('[data-act="kcGift"][aria-pressed=true]');
  };
  actions.kcMail=()=>{
    const i=selected();
    if(!won(people[i][0]))return;
    set('mailed',get('mailed')|1<<i);set('letter',i+1);
    visit('guest');
  };
  function later(){
    const i=selected(),[gift,verb,text]=memories[i],[key,id,name]=people[i];
    return bar()+`<article class="kcEnvelope">
      <header><span>THE KITE COURT RESIDENTS INVITE YOU</span><h1>Same time in twenty years?</h1>
        <div>Saturday, 28 August 2004 &nbsp; / &nbsp; Picture enclosed for 2024</div></header>
      ${picture()}
      <div class="kcEnclosures" role="group" aria-label="Choose a keepsake">
        ${memories.map(([label],j)=>`<button data-act="kcGift" data-val="${j}" aria-pressed="${i===j}">${card(j)}<span>${has(j)?'✓ ':''}${label}</span></button>`).join('')}
      </div>
      <section class="kcFold" aria-live="polite">
        <div><h2>${verb}</h2><p>${text}</p>
          ${get('mailed')===31?'<p>Five letters, each with a different stamp. When we line them up on the windowsill, five paper whales take off.</p>':''}</div>
        <div class="kcAddress"><b>TO THE NEXT PERSON<br>IN MY FLAT</b><br>c/o ${L(id,name)}<br>Kite Court, Bellwether Bay
          ${won(key)?act('kcMail',has(i)?'Read this reply again »':'Enclose '+gift.toLowerCase()+' »'):
            `<p>${L(id,'Light this building to send the card »')}</p>`}</div>
      </section>
      <footer>“We drew you this picture so nobody can say we never expected you.” &nbsp; ${L('kcHub','Back to 2004')}</footer>
    </article>`;
  }
  page('kcLater','www.kitecourt.bay/later/','A reunion at Kite Court','kcLater',later,{unlisted:true});
})();
