(() => {
  'use strict';
  const times = ['23:59','00:00','00:01'];
  const foods = ['Hotcake','Egg','Pickle','Cherry','Ice cream'];
  const orders = [
    {name:'Dot', apt:'4B', title:'Daybreak', recipe:'124', tip:1,
     ask:'Hotcake first, then a sunny egg. Cherry on top!',
     thanks:'Dot pockets the sunrise. “That’s my reading light sorted.”'},
    {name:'Pip', apt:'2A', title:'Cold front', recipe:'352', tip:5,
     ask:'Ice cream between a pickle and an egg. Egg on top.',
     thanks:'Pip’s spoon freezes midair. All the ceiling fans stop.'},
    {name:'Lou', apt:'7C', title:'Upside down', recipe:'451', tip:4,
     ask:'A hotcake lid on an upside-down sundae. Cherry under the ice cream!',
     thanks:'Lou flips the plate. The sundae stays up there.'}
  ];
  const bill = {name:'Table 0', title:'The usual', recipe:orders.map(o=>o.tip).join(''),
    ask:'Stack the three tips, earliest first. Ring at midnight.'};
  const each = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const svg = (box,body,label='') => `<svg viewBox="${box}" ${label?`role="img" aria-label="${esc(label)}"`:'aria-hidden="true"'} stroke="#48273a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const at = (x,y,s,body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const name = i => foods[i-1];
  const layers = stack => [...stack].map(name).join(' → ');
  const completed = (s,i) => !!(s.done & (1<<i));
  // Three served flags, a three-digit stack, ticket override and its clock,
  // then the most recent response. An override expires when the clock moves.
  function read() {
    const n = Court.get('diner'), time = Court.time(), done = n & 7;
    const digits = String((n >> 3) & 1023);
    const stack = /^[1-5]{1,3}$/.test(digits) ? digits : '';
    const override = (n >> 13) & 7;
    const same = ((n >> 16) & 3) === time;
    const active = same && override && override<=4 ? override-1 : done===7 ? 3 : time;
    return {time,done,stack,active,response:same ? (n >> 18) & 15 : 0,won:Court.won('diner')};
  }
  function save(s,focus) {
    Court.set('diner',s.done | (+s.stack << 3) | ((s.active+1) << 13) | (s.time << 16) | (s.response << 18));
    Court.refresh(focus);
  }
  actions.kcDinerTicket = v => {
    const s = read();
    if (!/^[0-3]$/.test(v)) return;
    s.active=+v; s.response=0;
    save(s,`[data-act="kcDinerTicket"][data-val="${v}"]`);
  };
  actions.kcDinerAdd = v => {
    const s=read();
    if (!/^[1-5]$/.test(v)) return;
    if (s.stack.length===3) s.response=1;
    else {s.stack+=v; s.response=0}
    save(s,`[data-act="kcDinerAdd"][data-val="${v}"]`);
  };
  actions.kcDinerUndo = () => {
    const s=read();
    s.stack=s.stack.slice(0,-1); s.response=0;
    save(s,'[data-act="kcDinerUndo"]');
  };
  actions.kcDinerServe = () => {
    const s=read(), i=s.active, order=orders[i]||bill;
    if (s.won) {
      s.response=s.stack ? 10+(+s.stack.slice(-1)) : 9;
      s.stack='';
    } else if (i===3 && s.done!==7) s.response=2;
    else if (completed(s,i)) s.response=3;
    else if (s.time!==(i===3?1:i)) s.response=4;
    else if (s.stack.length!==3) s.response=5;
    else if (s.stack!==order.recipe) s.response=6;
    else if (i===3) {
      s.stack=''; s.response=9;
      Court.win('diner');
    } else {
      s.done|=1<<i; s.stack=''; s.response=7;
      if (s.done===7) {s.active=3; s.response=8}
    }
    save(s,'[data-act="kcDinerServe"]');
  };
  function message(s) {
    const i=s.active, order=orders[i]||bill, time=times[i===3?1:i];
    const off=`Use ${time} on the Court clock above. Your plate travels with you.`;
    const next=orders.findIndex((o,j)=>!completed(s,j));
    const move=next<0?'Pick the paid receipt.':`Next stop: ${times[next]} on the Court clock.`;
    const mismatch=[...order.recipe].findIndex((d,j)=>d!==s.stack[j]);
    const wrong=mismatch<0?'Ready to serve.':[...s.stack].sort().join('')===[...order.recipe].sort().join('') ?
      'Right ingredients! The '+name(order.recipe[mismatch]).toLowerCase()+' belongs in the '+['bottom','middle','top'][mismatch]+' layer.' :
      'Check the '+['bottom','middle','top'][mismatch]+' layer. Try '+name(order.recipe[mismatch]).toLowerCase()+'.';
    const responses = [
      '', 'Three layers max. Undo the top one or ring the bell.',
      'Still waiting on tips. Feed the neighbors first.',move,off,
      'Still hungry! Stack three layers, starting at the bottom.',wrong,
      (orders[i]?.thanks||'')+' '+move,
      orders[s.time].thanks+' The old register spits out a second copy.',
      'DING! Every window lights up. The whales swallow the stack, plate and all.',
      '', 'The smallest whale wears it like a beret.', 'A second sun rises over the laundromat.',
      'The lead whale puckers. It whistles the ferry in.', 'A pod of red balloons breaks loose!',
      'Snow falls up. Everyone sticks out a tongue.'
    ];
    if (responses[s.response]) return responses[s.response];
    if (s.won) return 'On the house! Make any stack for the parade and ring the bell.';
    if (i===3 && s.done!==7) return 'This printed a year early. The seats are warm. Each neighbor leaves a tip.';
    if (completed(s,i)) return order.thanks+' '+move;
    return s.time!==(i===3?1:i) ? off : s.stack.length===3?'Three high! Ring to serve, or undo the last layer.':'Tap ingredients from the bottom up, then ring to serve.';
  }

  // Every drawing shares the same serving surface, so even the stranger
  // combinations can be plated in the order the cook chose.
  const drawings = [
    `<path fill="#ba602c" d="M-67-6Q-75 18-21 22Q29 28 62 12Q70 8 67-6"/>
      <path d="M-61 1Q-41 19 24 15L59 7" fill="none" stroke="#ffba57" stroke-width="5"/>
      <ellipse cy="-6" rx="68" ry="21" fill="#ffca65"/>
      <ellipse cy="-7" rx="58" ry="16" fill="#ed903b" stroke="none"/>
      <path fill="#ac4020" stroke="#903b26" d="M-47-10Q-34-20-13-16Q14-23 32-14Q58-14 48-5Q44-2 49 1Q55 3 50 12V17Q46 25 42 17V9Q31 5 17 10Q11 11 11 19Q9 30 3 24L2 13Q-6 7-14 12L-17 19Q-20 23-25 18L-27 6Q-29 1-43 1Q-55 1-47-10Z"/>
      <path fill="none" stroke="#ffab46" stroke-width="3" d="M-42-10Q-38-14-26-12M-20 5V13M22-12Q35-14 41-9M5 10V18"/>
      <path fill="#ffcc3e" d="M-21-19L10-24L22-16V-9L-8-3L-21-11Z"/>
      <path fill="#fff492" d="M-21-19L10-25L22-16L-8-10Z"/>
      <path d="M-15-18L5-22M-56-6L-51-4" stroke="#ffffdb" stroke-width="3"/>`,
    `<path d="M-65 3Q-69-8-51-11Q-42-26-22-21Q-13-28 1-23Q20-31 34-17Q55-17 56-8Q74-3 62 6Q60 18 39 15Q30 25 14 19Q-6 26-21 16Q-41 20-47 13Q-62 15-65 3Z" fill="#ffb04e"/>
      <path fill="#fff6d8" d="M-63-2Q-61-11-46-11Q-41-22-22-20Q-11-25 0-22Q21-29 31-16Q48-18 54-7Q71-3 58 6Q50 14 34 10Q25 21 9 14Q-7 19-18 12Q-38 15-44 8Q-59 9-63-2Z"/>
      <path fill="#fff" stroke="none" d="M-57-2Q-46-6-44-13Q-32-21-14-15L20-19Q42-16 46-8Q67-1 48 5Q30 0 23 10L-32 5Z"/>
      <ellipse cx="-2" cy="-2" rx="28" ry="12" fill="#f3c078" stroke="none"/>
      <path d="M-26-4C-26-36 17-44 24-11C29 8-20 12-26-4Z" fill="#ff8818"/>
      <ellipse cx="-3" cy="-14" rx="20" ry="14" fill="#ffcf24" stroke="none"/>
      <path d="M-16-16Q-13-23-4-23" stroke="#fff9bd" stroke-width="6" fill="none"/>
      <circle cx="4" cy="-19" r="2" fill="#fff" stroke="none"/>
      <path stroke="#905340" d="M-44 1h2M38 5h1M33-5l2 1M-30-13h1"/>`,
    `<g transform="rotate(-6)">
      <path d="M-64-4V9Q-53 23-13 22Q47 27 64 6V-7Z" fill="#348357"/>
      ${each(10,j=>`<path d="M${j*12-55} 4l-1 ${j===0||j===9?7:12}" stroke="#175048" stroke-width="4"/>`)}
      <ellipse cy="-6" rx="65" ry="21" fill="#83c63b"/>
      <ellipse cy="-6" rx="56" ry="16" fill="#d3ed71" stroke="#528336"/>
      <path fill="none" stroke="#a3d34c" stroke-width="8" d="M-42-5Q-17-20 23-11T-8 2"/>
      ${each(9,j=>`<ellipse cx="${Math.round(36*Math.cos(j*.7))}" cy="${Math.round(9*Math.sin(j*.7))-6}" rx="5" ry="2.4" fill="#fffaac" stroke="#6b962b" stroke-width="1"/>`)}
      <path d="M-52-16l12-3M-34-20l5-1M17 10L29 8" stroke="#faffd6" stroke-width="3.5"/>
    </g>`,
    `<path d="M-18-11Q-6-22 4-42Q9-26 19-10" fill="none" stroke-width="5"/>
      <path d="M3-40Q-11-57-32-43Q-16-28 3-40" fill="#5cbd65"/>
      <path d="M3-40Q-11-45-24-43" fill="none" stroke="#156157"/>
      ${[-18,17].map((x,j)=>at(x,j?2:-4,1,`
        <path d="M0-15C-28-25-30 17-5 20C21 29 34-17 9-17Z" fill="#ab1741"/>
        <path d="M0-13Q-24-19-19 4Q-8 19 10 8Q25-12 9-15Z" stroke="none" fill="#fd3446"/>
        <path stroke="#ffbda0" stroke-width="6" fill="none" d="M-13 0Q-13-8-7-8"/>
        <circle cx="-6" cy="5" r="2" stroke="none" fill="#fff"/>
        <path d="M-4-12q4 3 9-1" fill="none"/>`)).join('')}`,
    `<path d="M-38-7C-42-55 39-66 39-6Q55 4 41 12Q33 15 26 10Q19 27 5 14Q-1 21-14 13Q-27 23-31 11Q-46 17-47 4Q-46-3-38-7" fill="#de6286"/>
      <path fill="#ffadc2" stroke="none" d="M-36 0Q-38-40-6-43Q21-49 32-21Q27 0 11 1Q-9-5-16 6Q-28-1-36 7Q-47 7-36 0Z"/>
      <path fill="none" stroke="#ffe2cf" stroke-width="6" d="M-29-17Q-21-39-5-36M-36 2l7-1"/>
      ${each(11,j=>`<path d="M${(j*23%49)-24} ${(j*17%28)-26}l${j%2?4:-4} 3" stroke="${['#9b2958','#156d7a','#fff694'][j%3]}" stroke-width="3.8"/>`)}
      <path d="M-12 5Q-8-4 3 1M36-1Q33-6 26-4" fill="none" stroke="#af3961"/>`
  ];
  const food = i => drawings[i-1];
  function plate(s) {
    return svg('0 0 264 155',`
      <ellipse cx="132" cy="127" rx="112" ry="24" fill="#633748" opacity=".34" stroke="none"/>
      <ellipse cx="132" cy="119" rx="110" ry="26" fill="#a5d6cd"/>
      <ellipse cx="132" cy="114" rx="112" ry="26" fill="#fff5ce"/>
      <ellipse cx="132" cy="114" rx="97" ry="20" fill="none" stroke="#339790"/>
      <ellipse cx="132" cy="116" rx="80" ry="16" stroke="none" fill="#e9cca8"/>
      ${!s.stack?`<g opacity=".65" stroke="#995446" fill="none">
        <path d="M99 117Q104 99 128 111T157 112L150 106L159 108L166 104L163 113Q138 135 99 117Z"/>
        <circle cx="112" cy="114" r="2" fill="#995446"/><path d="M122 108q0-9 5-7M122 108q-3-10-8-7"/>
      </g>`:`<g stroke="#fff9ac" stroke-width="4" fill="none">
        <path d="M37 67v19M29 77h16M218 43v14M211 50h14M199 22v8M195 26h8"/>
      </g>`}
      ${[...s.stack].map((d,j)=>at(132,109-j*27,1,
        j===s.stack.length-1?`<g class="kdDrop">${food(d)}</g>`:food(d))).join('')}
    `,s.stack?'Plate, bottom to top: '+layers(s.stack):'Empty plate');
  }
  function rail(s) {
    return orders.map((o,i)=>`<button type="button" class="kdSlip" data-act="kcDinerTicket" data-val="${i}" aria-pressed="${s.active===i}" ${s.active===i?'aria-describedby="kcDinerOrder kcDinerReply"':''}>
      <small>${times[i]} · ${o.apt}</small><strong>${o.name}</strong>
      <span>${completed(s,i)?'<b>✓ Tip: '+name(o.tip)+'</b>':o.title}</span></button>`).join('')+
      `<button type="button" class="kdSlip kdBill" data-act="kcDinerTicket" data-val="3" aria-pressed="${s.active===3}" ${s.active===3?'aria-describedby="kcDinerOrder kcDinerReply"':''}>
      <small>28 AUG 2005</small><strong>0 guests</strong><span>PAID · 00:00</span></button>`;
  }
  function resident(i,s) {
    const happy=completed(s,i), looking=i===s.active, skin=['#cd774f','#fbb68a','#935649'][i];
    const coat=['#e95154','#42bba9','#feb340'][i];
    const hair=[
      `<circle cx="-24" cy="-27" r="15" fill="#ffefdc"/>
       <path fill="#f2d6c6" d="M-34-1C-44-44 37-54 32-1Q24 6 20-6Q-1-8-7-21Q-12-10-25-7Z"/>
       <path d="M-28-19Q-20-32-3-31M1-30Q9-19 18-21" fill="none" stroke="#fff9cd" stroke-width="4"/>`,
      `<path fill="#542f46" d="M-31 13Q-40-21-19-27H28L30 17L21-5L8-1L11-13L-4-4L-20-6Z"/>
       <path fill="#90dbd3" d="M-34-12Q-28-48 12-38Q29-34 34-15L20-10Z"/>
       <path d="M-34-12Q11-26 46-12L27-5Q3-16-34-8Z" fill="#ef6758"/>
       <path d="M-6-34v12M-11-28h10" stroke="#397e85" stroke-width="4"/>`,
      `<path fill="#32263e" d="M-32 10Q-47-1-36-14Q-39-29-24-29Q-17-46-2-36Q15-49 23-34Q45-32 37-13Q45 0 29 9L25-10Q15-5 8-14Q-4-5-14-14L-25-9Z"/>
       <path d="M-27-19q2-9 10-7M-9-24q5-7 11 0M15-28q8-2 10 5" fill="none" stroke="#89506a"/>`
    ];
    return `<g transform="rotate(${happy?i===1?8:-6:0})">
      <path d="M-46 67Q-40 24-10 23H12Q42 29 47 67Z" fill="${coat}"/>
      <path d="M-24 30L-10 47L0 33L11 46L24 30" fill="#fff3cd"/>
      <circle cy="53" r="3" fill="#fff2b0"/>
      <circle cx="-30" cy="7" r="8" fill="${skin}"/><circle cx="30" cy="7" r="8" fill="${skin}"/>
      <rect x="-30" y="-28" width="60" height="62" rx="26" fill="${skin}"/>
      ${hair[i]}
      ${i===0?'<g fill="#ffe4ae"><circle cx="-12" cy="4" r="11"/><circle cx="13" cy="4" r="11"/><path d="M-1 3H2"/></g>':''}
      ${[-12,13].map(x=>at(x,4,1,happy?
        '<path d="M-5 1Q0-6 5 1" stroke-width="3" fill="none"/>':
        '<ellipse rx="2.5" ry="4.3" fill="#361f3c" stroke="none"/>')).join('')}
      <path d="M-22 16l6 1M22 16l-6 1" stroke="#ee785e" stroke-width="4"/>
      ${happy?'<path d="M-10 16H10Q4 36-10 16Z" fill="#ff876e"/>':
        looking?'<ellipse cy="19" rx="5" ry="6" fill="#6c3140"/>':
        '<path d="M-7 17Q0 24 7 17" fill="none"/>'}
      ${happy?at(33,-38,.9,'<path d="M0 10Q-20-3-10-10Q-5-13 0-7Q5-15 12-9Q19-1 0 10" fill="#ff5c6e" stroke="#ffd99b"/>'):''}
      ${looking && !happy?'<path d="M31-33l6-14M39-28l14-9M43-21l14-1" stroke="#fff097" stroke-width="4"/>':''}
    </g>`;
  }
  function whale(color,cap) {
    return `<g class="kdFly">
      <path fill="${color}" d="M-98 5C-104-30-63-47-13-34C16-28 55 3 82-21Q80-43 50-47Q82-61 95-38Q106-62 137-53Q103-41 100-16C76 42-91 70-98 5Z"/>
      <path d="M-95 11Q-65 33-38 13Q9 32 73 4C29 42-74 62-95 11Z" fill="#fff5c3"/>
      ${each(6,j=>`<path d="M${j*13-65} 23l8 ${j===0?6:11}" stroke="#c68e86" stroke-width="1.6"/>`)}
      <path fill="${color}" d="M-13 5Q24 18 42 46Q-4 43-18 17"/>
      <path fill="none" d="M-83-15Q-69-30-45-29M-32-29L-22-27" stroke="#c0fff3" stroke-width="5"/>
      <circle cx="-51" cy="-3" r="5" fill="#241f3d"/><circle cx="-52" cy="-5" r="1.6" stroke="none" fill="#fff"/>
      <ellipse cx="-38" cy="6" rx="9" ry="4" fill="#ed8980" stroke="none"/>
      <path fill="none" d="M-40 8L-35 16M-84 7L-79 9"/>
      <path d="M-17-35Q-8-66 16-53M-17-35Q-19-60-42-53M-17-35V-65" fill="none" stroke="#bafbf2" stroke-width="3.5"/>
      ${cap?at(-48,-34,.48,food(1)):''}
    </g>`;
  }
  function windowArt(s) {
    const t=s.time, parade=t===1||s.won, live=s.won;
    const lights=['#ffdc84','#8de5cc','#ff937b','#e495b0'];
    const sky=['#4b4276','#252355','#245575'][t];
    const neighbors=orders.map((o,i)=>`${o.name}${completed(s,i)?' is beaming':' is waiting'}`).join(', ');
    const detail=parade?'Flying whales float past the diner.':'The apartments glow across the courtyard.';
    return `<div class="kdWindow">${svg('0 0 840 144',`
      <rect width="840" height="144" fill="${sky}"/>
      <circle cx="${610-t*38}" cy="32" r="22" fill="#ffebb0" stroke="#eec376"/>
      <g stroke="none">${each(58,j=>`<circle cx="${(j*83+21)%840}" cy="${(j*j*17+9)%91}" r="${j%3===0?1.8:1}" fill="#ffe4ac"/>`)}
      ${each(15,j=>{
        const roof=32+(j*37)%57;
        return at(j*58,roof,1,`<path d="M11 0V-12H22V0H56V130H0V0Z" fill="${j%2?'#191e42':'#302849'}"/>
          ${each(12,k=>`<rect x="${6+k%3*17}" y="${6+Math.floor(k/3)*17}" width="10" height="11" fill="${(k*j+j+t)%5===1&&!live?'#443e60':lights[(k+j+t)%4]}"/>`)}`);
      })}</g>
      ${parade?`<g>${at(443,65,.93,whale('#4db5c2',false))}
        ${at(294,44,.4,whale('#a588d7',s.response===11))}
        ${at(582,89,.46,whale('#f68178',false))}</g>`:
        `<path d="M229 7Q439 91 650 7" fill="none" stroke="#d7a984"/>
          ${each(14,j=>at(240+30*j,12+36*Math.sin(j*Math.PI/13),1,`<path d="M-10 0L1 20L11 0Z" fill="${lights[j%4]}"/>`))}`}
      ${live?`<g stroke-width="3">${each(44,j=>`<path class="kdSpark" d="M${(j*97)%840} ${j*21%127}l${j%2?-4:4} 5" stroke="${lights[j%4]}"/>`)}</g>`:''}
      ${s.response===12?'<circle cx="368" cy="23" r="19" fill="#ffaf30" stroke="#fffaab" stroke-width="5"/>':''}
      ${s.response===14?each(6,j=>at(293+j*50,26+(j%3)*16,1,'<path d="M0 9q6 8 0 19" fill="none" stroke="#fff6c1"/><ellipse rx="9" ry="12" fill="#ff5061"/>')):''}
      ${s.response===15?each(45,j=>`<circle cx="${j*67%840}" cy="${j*47%144}" r="3" stroke="none" fill="#fff"/>`):''}
      <path d="M215 0V123M649 0V123" stroke="#4d2839" stroke-width="14"/>
      <path d="M212 0V123M646 0V123" stroke="#d88964" stroke-width="4"/>
      <path d="M0 71H203V126H0M642 71H840V126H642" fill="#bb3f4e"/>
      <path d="M0 78H200M650 78H840" stroke="#f98972" stroke-width="5"/>
      ${[61,159,734].map((x,i)=>at(x,i===1?76:65,i===1 ? .83 : 1,resident(i,s))).join('')}
      <rect y="120" width="840" height="24" fill="#e9976b"/>
      <path d="M0 125H840" stroke="#ffda91" stroke-width="3"/>
      ${[104,193,785].map((x,i)=>at(x,112,.93,`
        ${completed(s,i)?at(-6,4,.37,food(orders[i].tip)):`
        <path d="M9-4Q28-6 19 6L10 9" stroke="#fff1bc" stroke-width="6" fill="none"/>
        <path fill="#fff6d2" d="M-15-9H13V7Q10 19-9 13Q-15 9-15-9"/>
        <ellipse cy="-9" cx="-1" rx="14" ry="4" fill="#85402d"/>
        <path d="M-4-18Q-12-25-4-33M4-15Q-2-23 5-28" stroke="#fffade" fill="none"/>`}
      `)).join('')}
      ${[257,618].map(x=>at(x,0,1,`<path d="M0 0V12" stroke-width="4"/><circle cy="23" r="11" fill="#ffe78c"/>
        <path d="M-24 24Q-17 8-6 8V5H6V8Q20 11 24 24Z" fill="#ce5156"/>`)).join('')}
    `,neighbors+'. '+detail)}</div>`;
  }
  function diner() {
    const s=read(), order=orders[s.active]||bill;
    const control=(...args)=>act(...args).replace('<button ','<button aria-describedby="kcDinerStack kcDinerReply" ');
    const bell=svg('0 0 58 45',`<path d="M28 8V13M22 6H34" stroke-width="5"/>
      <path d="M8 33Q10 11 28 11Q46 10 50 33" fill="#ffb332"/>
      <path d="M15 27Q17 18 25 17" stroke="#fffacb" stroke-width="4" fill="none"/>
      <rect x="3" y="33" width="52" height="8" rx="3" fill="#83d8c6"/>
      <path d="M5 10l6 5M48 13l6-6" stroke="#fffaab" stroke-width="4"/>`);
    return `<div class="kdShop">
      <header><span>★ OPEN<br>24 HRS</span><h1>Second Helping</h1><span>KITE COURT<br>DINER ★</span></header>
      ${windowArt(s)}
      <div class="kdRail" role="group" aria-label="Order tickets">${rail(s)}</div>
      <div class="kdOrder" id="kcDinerOrder"><strong>${s.won?'Whale parade':order.name+' · '+order.title}</strong>
        <span>${s.won?'Midnight special for the whole block!':s.active===3 && s.done!==7?'Paid in full. One year from tonight. The cashier was you.':order.ask}</span></div>
      <div class="kdWork">
        <div class="kdPlate">${plate(s)}<div id="kcDinerStack">${layers(s.stack)||'Your plate'}</div></div>
        <div class="kdPrep"><div class="kdBins">${foods.map((f,i)=>control('kcDinerAdd',
          svg('-77 -55 154 86',food(i+1))+f,i+1,'kdBin')).join('')}</div>
          <div class="kdTools">${control('kcDinerUndo','↶ Undo')}${control('kcDinerServe',bell+'Ring to serve!')}</div>
        </div>
      </div>
      <div class="kdTalk" id="kcDinerReply" role="status">${message(s)}</div>
      <footer>${L('kcHub','Kite Court')} &nbsp; ◆ &nbsp; ${s.won?'Diner light on':'Night shift · '+orders.filter((o,i)=>completed(s,i)).length+'/3'} &nbsp; ◆ &nbsp; ${L('kcPirate','Roof TV')} →</footer>
    </div>`;
  }
  layouts.kcDiner = (_,html) => Court.bar()+html;
  page('kcDiner','www.secondhelping.bay/','Second Helping • 24 Hour Diner','kcDiner',diner,
    {tags:'Kite Court midnight order rail flying whale parade diner serve neighbors receipt paid 0 guests'});
})();
