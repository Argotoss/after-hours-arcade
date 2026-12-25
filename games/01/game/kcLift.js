'use strict';
(()=>{
// Bits 0-1 park the car. Bits 2-3 keep both rubbings, 4 lights the bath,
// 5-7 remember an incorrect bell. A restored half-stop only exists at 00:00.
const state=()=>Court.get('lift')&255;
const floor=()=>((state()&3)===3&&Court.time()!==1?0:state()&3);
const keys=['G','1','R','½'], names=['Post room','Moon baths','Roof','The in-between'];
const bells=['Star','Fish','Moon','Kite'];
const mail=[0,1,3,2], survey=[3,2,0];
const erased=mail.find(i=>!survey.includes(i));
const draw=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const at=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const path=(c,d)=>`<path fill="${c}" d="${d}"/>`;
const line=(c,w,d)=>`<path stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" d="${d}"/>`;
const ink='#201d3d', gold='#ffc56a', ivory='#fff4c2';
const marks=['M0-12 3-4 12-4 5 2 7 11 0 6-7 11-5 2-12-4-3-4Z','M-12 0Q-5-12 6-3L12-8V8L6 3Q-5 12-12 0ZM-7-2v3h3v-3Z','M6-11A12 12 0 1 0 10 8Q-6 7 6-11','M0-12 10-4 0 11-10-4ZM-7-4 0-4 0-9ZM7-3H0V7Z'];
const badge=i=>`<svg viewBox="-14 -14 28 28" aria-hidden="true" fill-rule="evenodd">${path('currentColor',marks[i])}</svg>${bells[i]}`;
const ready=()=> (state()&12)===12;
function update(n,focus){
 Court.set('lift',n);
 Court.refresh(focus);
}
actions.kcLiftRide=v=>{
 const f=Number(v);
 if(![0,1,2,3].includes(f)||f===3&&Court.time()!==1)return;
 const focus=f!==3?`[data-act="kcLiftRide"][data-val="${f}"]`:
  ready()&&!Court.won('lift')?'[data-act="kcLiftBell"]':'#kcLiftResult';
 update((state()&28)|f,focus);
};
actions.kcLiftCopy=()=>{
 const f=floor();
 if(f!==Court.time()||![0,2].includes(f))return;
 update((state()&28)|f|(f===0?4:8),'#kcLiftResult');
};
actions.kcLiftGlow=()=>{
 if(floor()===1)update(state()^16,'[data-act="kcLiftGlow"]');
};
actions.kcLiftBell=v=>{
 if(floor()!==3||!ready()||Court.won('lift')||!['0','1','2','3'].includes(v))return;
 const correct=Number(v)===erased;
 if(correct)Court.win('lift');
 update((state()&31)|(correct?0:(Number(v)+1)<<5),correct?'#kcLiftResult':`[data-act="kcLiftBell"][data-val="${v}"]`);
};
// The cam uses the same paper patterns as the brass bell plate.
const paint=id=>'url(#kcLift'+id+')';
const gradient=(id,a,b,c)=>`<linearGradient id="kcLift${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const halo=(x,y,r)=>dot(x,y,r,paint('Halo'));
function spark(x,y,r){
 return at(x,y,r,`<path fill="${ivory}" d="M0-1 .18-.17 1 0 .18.17 0 1-.18.17-1 0-.18-.17Z"/>`);
}
const bunting=y=>at(0,y,1,draw(2,j=>at(j*250,0,1,
 line('#e9c88b',1.5,'M0 0Q125 62 250 0')+
 draw(11,i=>at(13+i*22,31-31*((i-5)/5.65)**2,1,`<g transform="rotate(${(5-i)*4})">${path(['#e66462',ivory,'#45babc',gold][(i+j)%4],'M-9 0H9L0 19Z')}</g>`)))));
function skyline(t,parade){
 return box(0,0,500,288,paint('Sky'))+
 draw(95,i=>dot((i*179+3)%500,(i*i*31+17*i)%175,(i%3)*.4+.5,i%2?ivory:'#87c7e4'))+
 draw(14,i=>spark((i*139+3)%500,5+(i*51+4)%143,2+i%4))+
 halo(364,63,92)+dot(364,63,33,ivory)+dot(373,55,30,'#524171')+
 line('#b96b91',4,'M-2 112h92m12 0h19M53 119h148M329 86h90m6 0h58M280 94h77M405 126h96')+
 draw(2,j=>draw(16,i=>{
  const y=141+j*37+((i*73+j*45)%51),c=j?'#25264a':'#574171';
  const windows=['','',''];
  for(let k=0;k<15;k++){
   const on=(i*7+k*3+j)%5<2&&(parade||t!==2);
   windows[on?1+k%2:0]+=`M${5+k%3*9} ${8+Math.floor(k/3)*14}h5v7h-5Z`;
  }
  return at(i*33-7,y,1,path(c,'M0 0h5v-6h2v-8h1v8h13v6h13v152H0Z')+
   windows.map((d,k)=>d?path(['#70608a','#f88a77',gold][k],d):'').join(''));
 }));
}
function whale(x,y,s){
 const red='#ac4846',salmon='#ff9363';
 const body='M1 43Q5 7 62 2C128-7 167 57 219 26Q203-5 225-15Q247-5 237 25Q260-3 282 9Q279 38 234 43C211 71 163 97 91 96Q-4 96 1 43Z';
 return at(x,y,s,`<g class="klWhale">
 ${halo(103,48,141)}
 ${line('#934037',5,body)+path(paint('Paper'),body)}
 ${path(ivory,'M1 51Q31 75 78 69Q157 53 198 65Q162 96 89 96Q9 95 1 51')}
 ${line('#ce7749',1.4,'M10 60Q36 89 87 85Q146 75 182 74M5 55Q30 79 82 78Q131 67 193 68M21 75Q42 95 95 92L166 82')}
 ${line('#cf623f',1.7,'M39 6Q10 32 23 60M67 2Q43 30 55 69M98 5Q77 36 90 67M130 16Q110 37 124 63M158 26Q146 41 156 62M183 32Q180 47 190 64M206 31Q206 48 216 55M221 27L225-9M237 33L277 10')}
 ${line('#fff2ad',3,'M9 29Q27 0 91 6M138 22Q178 41 210 31M224-8Q234 1 233 13M247 20Q260 8 272 10')}
 ${path(salmon,'M96 60Q123 48 168 84Q140 109 96 60Z')}
 ${line(red,2,'M95 60Q119 46 168 84Q139 108 95 60M108 62L154 84')}
 ${line(ink,2.4,'M1 48Q24 62 45 52')+dot(66,44,6,ink)+dot(64,42,2,ivory)}
 ${path('#fa845b','M55 56a10 4 0 1 0 20 0a10 4 0 1 0-20 0')}
 ${draw(8,i=>spark(89+i*15,23+(i*17)%29,3+i%3))}
 ${[39,82,132,195].map((a,i)=>at(a,[88,96,92,68][i],1,line(gold,1,'M0 0v15')+dot(0,16,3,ivory)+path('#ef6356','M0 18l-4 13 4-2 4 2Z'))).join('')}
 </g>`);
}
function cat(t){
 return at(246,218,1,
  line(ink,14,'M22 18Q71 34 66 8Q62-4 53 7')+dot(54,5,6,ivory)+
  path(ink,'M-26 27Q-42 9-30-13L-32-37-15-26Q-1-30 9-26L26-40 28-14Q45-6 39 27Z')+
  path('#d5766a','M-28-30-19-24-26-19ZM22-31 13-25 23-22Z')+
  path(ivory,'M-22 27Q-27 18-13 9Q-25 1-13-5L-6-15 0-6Q12-2 8 9L22 27Z')+
  (t===0?dot(-19,-8,4,gold)+dot(7,-8,4,gold)+dot(-20,-8,2,ink)+dot(6,-8,2,ink):line(ivory,2,'M-24-10q4 6 9 0M3-10q4 6 9 0'))+
  line(ink,1.4,'M-6 0q-2 5-6 1M-6 0q1 5 5 1')+path('#e5807f','M-10-4h8L-6 0Z')+
  line(ivory,1,'M-21 0l-20-4M-20 3l-22 4M12 0l22-6M11 3l23 3')+
  line('#c9444c',5,'M-24 10q20 8 42-1')+dot(-4,15,5,gold)+
  box(-29,21,19,10,ivory,5)+box(10,21,19,10,ivory,5));
}
function post(t){
 return skyline(t,false)+
  draw(2,j=>at(j*372,0,1,
   box(0,0,128,245,'#562d3a')+box(4,0,120,238,'#bc6e48')+
   draw(12,i=>at(9+i%2*56,12+Math.floor(i/2)*37,1,
    box(0,0,54,35,'#512942')+box(1,1,51,31,paint('Wood'))+box(3,3,47,1,'#ffb665')+
    box(6,7,40,7,ink)+((i+j)%3===1?path(ivory,'M10 13l1-15 28 5-1 10Z')+line('#e59b69',1,'M11-2 23 9 39 3'):'')+
    box(8,19,21,9,'#864535')+box(10,20,17,6,t===2&&i===5?'#b58a78':ivory)+dot(40,23,4,'#592d34')+dot(40,22,3,gold)))+
   box(0,231,128,12,'#713635')+box(0,232,128,3,gold)))+
  box(126,0,7,240,'#c98459')+box(367,0,7,240,'#c98459')+
  path('#442441','M130 100V0H370V100Q252-62 130 100')+
  line(gold,2,'M130 104Q252-58 370 104')+bunting(-7)+
  line('#f8c271',1,'M183 0v93M312 0v113')+whale(118,68,.95)+
  box(0,227,500,61,paint('Wood'))+box(0,245,500,43,'#5b3241')+box(0,249,500,3,'#e99858')+
  draw(10,i=>box(6+i*51,257,42,38,'#743b3b'))+
  draw(4,i=>at(28+i*5,237-i*6,1,box(0,0,84,6,ivory)+box(0,3,84,1,'#bf8867')+box(31,0,8,6,'#e57159')))+
  (t===0?at(130,223,1,`<g transform="rotate(-7)">${box(0,0,96,28,ivory)+draw(4,i=>at(12+23*i,14,.8,path(ink,marks[mail[i]])))}</g>`):'')+
  cat(t)+
  at(405,235,1,box(-35,-3,70,8,ink,4)+box(-31,-7,62,7,'#874935')+dot(0,-37,6,gold)+path(paint('Paper'),'M-29-8Q-28-33 0-33Q28-33 29-8Z')+spark(-13,-23,6));
}
function baths(t,lit){
 const glow=lit?'#fff1a8':'#83d8df',deep=lit?'#963c6c':'#1c5277';
 // Umbrellas of rice paper, eight curling cords on each one.
 const jelly=(x,y,s,k)=>at(x,y,s,`<g class="klJelly">
  ${line('#bcf7e6',1,'M0-156V-42')+dot(0,-44,5,deep)}
  ${lit?halo(0,-1,96):''}
  ${draw(8,i=>at(i*11-39,0,1,line(i%2?glow:lit?'#ffa878':'#67b6cf',i%3+1,`M0 0q-10 15 0 29t1 26q-8 12 -2 ${12+(i*11)%34}`)))}
  ${path(deep,'M-49 4C-51-60 49-60 49 4Q0 22-49 4')}
  ${path(lit?paint('Paper'):paint('Water'),'M-47 3C-49-58 49-58 47 3Q40 13 32 3Q24 14 16 3Q8 14 0 3Q-8 14-16 3Q-24 14-32 3Q-40 13-47 3')}
  ${line(glow,2,'M-45-8Q-37-38-9-40M-32 3Q-32-26-10-40M-16 3Q-16-30-5-40M0 3V-41M16 3Q16-30 5-40M32 3Q32-26 10-40')}
  ${draw(6,i=>dot(i*15-37,-5,2,ivory))}
  ${dot(-9,-16,3,ink)+dot(9,-16,3,ink)+line(ink,1.8,'M-3-13q3 4 6 0')+spark(-21,-28,5)}
  ${k?line(ink,2,'M40 1V103')+dot(40,103,7,'#df625c')+dot(38,101,2,ivory):''}
 </g>`);
 return box(0,0,500,288,lit?'#553462':'#1d415a')+
  draw(8,i=>at(i*68-22,0,1,box(0,0,64,178,lit?'#794260':'#205b76')+box(0,0,3,178,'#3b878d')+
    draw(6,j=>box(0,j*32,65,2,'#262d55'))))+
  draw(3,i=>at(28+i*158,41,1,dot(63,58,60,'#192944')+dot(63,58,54,'#729ca0')+dot(63,58,49,paint('Sky'))+
   dot(78,39,13,ivory)+dot(82,35,12,'#423665')+line('#628591',4,'M63 9v97M14 58h98')))+
  box(0,158,500,130,'#77c6bd')+box(0,162,500,126,paint('Water'))+
  draw(8,i=>box(0,165+i*i*2,500,2,'#387591'))+
  draw(14,i=>line('#387591',2,`M${i*40-10} 163l${(i-6)*39} 132`))+
  path('#163f67','M0 165H500V188L436 229H65L0 188Z')+
  path('#1d6687','M0 176H500V187L437 219H64L0 187Z')+
  line('#ffe5a7',4,'M0 186 65 227H436L500 186')+
  line('#deefe2',5,'M24 247v-72q0-24 19-16v33M62 266v-83q0-23 19-14v33M24 206l37 12M24 227l37 12')+
  jelly(71,73,.74,false)+jelly(426,75,.8,false)+jelly(346,116,.58,false)+jelly(165,119,.6,false)+jelly(248,89,1.24,true)+
  draw(23,i=>at(28+(i*119)%449,16+(i*53)%213,1,`<circle r="${3+i%5}" fill="none" stroke="#bcebe2"/>`+dot(-1,-2,1.4,ivory)))+
  at(380,233,.88,path('#ffae52','M-30-13Q-17-2 2-11Q-8-42 14-39Q34-36 25-16Q27 7 3 8Q-27 8-30-13')+dot(17,-29,3,ink)+path('#f56247','M23-29 40-25 23-19Z')+path('#ffdf6e','M-21-9 5-8Q-7 6-21-9'))+
  bunting(-16);
}
function roof(t){
 const ready=t===2;
 const socks=draw(5,i=>at(28+i*42,48+i*6,.88,`<g transform="rotate(${i%2?7:-9})">
  ${path(['#ef6864',ivory,'#59cec7',gold,'#fda5b0'][i],'M-10 0H10V36Q9 51-6 51H-20Q-34 40-19 35L-10 31Z')}
  ${box(-10,6,20,5,ink)+box(-9,-6,5,11,gold)}</g>`));
 return skyline(t,false)+
  box(0,210,500,78,'#483658')+draw(5,i=>box(0,214+i*i*5,500,2,'#221f42'))+
  draw(12,i=>box(6+i*45,145,5,73,ink))+box(0,141,500,7,ink)+box(0,140,500,2,'#db9472')+
  line(ink,4,'M0 44 251 81M228 23V215M213 28H245M203 38H254M242 88 296 220')+
  socks+
  at(32,207,.91,box(0,-28,122,28,'#77434e')+box(-6,-34,134,11,'#d5805a')+
    draw(8,i=>at(9+i*15,-34,1,path(i%3?'#3a917d':'#65c39a','M0 0Q-26-12-19-27Q-4-24 0 0Q-5-28 11-35Q20-13 0 0'))+dot(11+i*15,-60-(i*7)%29,7,i%2?gold:'#ea665d')))+
  line(ink,7,'M412 218Q498 239 420 252T220 233Q186 248 202 289')+
  box(261,195,192,60,'#252640')+box(265,200,184,47,'#89819a')+box(271,202,171,21,'#453f63')+
  box(283,209,59,3,'#151931')+dot(425,212,4,'#e27753')+
  box(274,59,163,139,ink,8)+box(278,63,155,128,'#aca8ae',5)+box(278,63,149,123,'#dcd3b9',5)+
  box(288,75,129,91,'#76727a',9)+box(293,80,119,81,'#142d35',8)+
  `<g font-family="monospace" text-anchor="middle" fill="#9df9b5"><text x="353" y="101" font-size="12">VACANCY SURVEY</text><text x="353" y="128" font-size="21" font-weight="bold">${ready?'VACANT':'POLLING'}</text><text x="353" y="147" font-size="12">${ready?'12 NAMES PURGED':'AUTO 00:01'}</text></g>`+
  draw(6,i=>box(293+7*i,173,4,8,'#928674'))+dot(404,176,4,ready?'#ed654c':'#48a76a')+
  box(240,219,140,32,ink,5)+box(241,215,136,30,'#d0c8b7',4)+box(250,220,117,6,ink)+
  (ready?at(256,224,1,path(ivory,'M0 0H102L100 35L110 48H9L-3 35Z')+
   draw(3,i=>at(20+i*30,19,.93,path(ink,marks[survey[i]])))+line('#a0876f',1,'M4 35h95')):'')+
  at(171,201,.65,box(-8,-44,9,83,ink)+dot(0,-48,19,ink)+dot(0,-48,15,ready?'#ff5257':gold)+halo(0,-48,38));
}
function parade(){
 const people=draw(12,i=>{
  const c=['#ff7b5c','#47ada9','#eeaf4e','#916093','#7083ae'][i%5];
  return at(17+i*42,244+(i*13)%28,.76+i%3*.13,
   path(ink,'M-23 45V16Q-23-8 0-5Q23-6 23 16V45Z')+
   dot(0,-4,17,ink)+dot(0,-6,15,['#eead78','#ac6758','#fbd4a8'][i%3])+
   path(ink,'M-16-4Q-20-26 0-24Q17-25 17-5Q5-5 0-15Q-5-8-16-4')+
   dot(-6,-5,2,ink)+dot(6,-5,2,ink)+line(ink,1.6,'M-4 0Q0 5 4 0')+
   line(c,7,'M-12 10l-18-22M10 10l18-26')+box(-16,9,32,34,c,7)+
   dot(-30,-12,4,gold)+dot(28,-16,4,gold)+
   (i%2?'':line(ivory,1,'M-30-13v-24')+halo(-30,-37,28)+dot(-30,-37,10,gold)+spark(-32,-40,4)));
 });
 return skyline(1,true)+
  draw(2,j=>at(j*416,0,1,box(0,0,84,255,'#3a2854')+draw(6,i=>at(7+i%2*37,23+Math.floor(i/2)*68,1,
   box(0,0,31,43,ink)+box(3,3,25,37,i%2?gold:'#ed8e66')+box(14,3,3,37,ink)+box(3,23,26,3,ink)))+
   draw(3,i=>box(0,66+i*69,85,6,'#a9626f'))))+
  bunting(-8)+line('#f8df99',1.4,'M93 280 150 151 321 278M238 283 308 142 449 274')+
  whale(80,60,1.26)+
  draw(48,i=>at(i*181%500,(i*i*73+11*i)%229,1,`<g transform="rotate(${i*113})">${box(0,0,3,7,[ivory,'#ff8368','#6edadd'][i%3])}</g>`))+
  people;
}
function scene(f,t,won,lit){
 const desc=['A paper whale floats over brass mailboxes.','Jellyfish lamps drift over a tiled pool.','A survey terminal overlooks the bay.','Two shut lift doors.','Neighbours fly a glowing whale between the towers.'];
 const view=f===3&&won?4:f;
 const defs=gradient('Sky','#171b48',t===1?'#594277':'#4c4682','#f78585')+
  gradient('Paper','#fff0a1','#ffbc52','#f47755')+gradient('Wood','#d28b52','#aa5440','#7e393a')+
  gradient('Water','#ade7d9','#4f9fae','#265b85')+
  '<radialGradient id="kcLiftHalo"><stop stop-color="#ffe486" stop-opacity=".65"/><stop offset="1" stop-color="#ff9047" stop-opacity="0"/></radialGradient>';
 const art=[()=>post(t),()=>baths(t,lit),()=>roof(t),()=>'',parade][view]();
 return `<svg viewBox="0 0 500 288" role="img" aria-label="${desc[view]}" fill-rule="evenodd"><defs>${defs}</defs>${art}</svg>`;
}
function message(f,t,won,lit){
 if(f===1)return [lit?'Every jelly has a tiny pull cord. One of them sneezes.':'The pool is empty. The ceiling is full of jellyfish.',act('kcLiftGlow',lit?'Lights out':'Pull a cord')];
 if(f===3){
  if(won)return ['<b>½ · The in-between.</b> Twelve neighbours cheer. “Mind the tail!” A light joins the parade.',L('kcDiner','Next · the diner »')];
  if(!ready())return ['The brass cover needs two paper slips. Check the route below.',''];
  const miss=(state()>>5)-1;
  return [miss>=0&&bells[miss]?`The ${bells[miss].toLowerCase()} still has a stop. Try the bell missing from the survey.`:'The panel slides back. Ring the bell the survey erased.',''];
 }
 const taken=state()&(f===0?4:8);
 if(taken){
  const clue=f===0?'Every door gets a parade invitation.':'“VACANT. 12 names purged.” The socks are still wet.';
  const next=won?'':ready()?'Try <b>?</b> at <b>00:00</b>.':f===0?'Check <b>R</b> at <b>00:01</b>.':'Check <b>G</b> at <b>23:59</b>.';
  return [`<b>✓ Copied.</b> ${clue} ${next}`,''];
 }
 if(f===0)return t===0?['A list of doorbells is tucked under the post cat.',act('kcLiftCopy','Copy mail run')]:['The cat ate the list. Try the post room at <b>23:59</b>.',''];
 return t===2?['The corporate vacancy survey has finished printing.',act('kcLiftCopy','Copy survey')]:['The vacancy survey prints up here at <b>00:01</b>.',''];
}
function render(){
 const f=floor(),t=Court.time(),won=Court.won('lift'),lit=!!(state()&16),open=f!==3||won;
 const [caption,control]=message(f,t,won,lit);
 const slip=(flag,where,list)=>`<div class="klSlip"><b>${where}</b>${state()&flag?list.map(i=>`<span>${badge(i)}</span>`).join(''):'<i>Visit to copy</i>'}</div>`;
 const buttons=[2,1,0,3].map(i=>{
  const label=i===3&&!won?'Blank key':names[i];
  return `<button type="button" data-act="kcLiftRide" data-val="${i}" aria-pressed="${f===i}" aria-describedby="kcLiftResult" ${i===3&&t!==1?'disabled':''}><b>${i===3&&!won?'?':keys[i]}</b><span>${i===3&&t!==1?'00:00 only':label}</span></button>`;
 }).join('');
 return `<article class="klCab">
 <header><h1><i aria-hidden="true">▲▼</i> Kite Court <em>Lift B</em></h1><small>UP/DOWN &nbsp;·&nbsp; CAM 04</small></header>
 <div class="klCar"><div class="klView${open?' klOpen':''}">${scene(f,t,won,lit)}<i></i><i></i>
 ${!open&&ready()?`<div class="klBells" role="group" aria-label="Ring the missing bell">${bells.map((_,i)=>`<button type="button" data-act="kcLiftBell" data-val="${i}" aria-describedby="kcLiftResult">${badge(i)}</button>`).join('')}</div>`:''}</div>
 <div class="klPanel" role="group" aria-label="Select floor"><strong>${f===3&&!won?'– –':keys[f]}</strong>${buttons}</div></div>
 <div class="klMessage"><div id="kcLiftResult" role="status" tabindex="-1">${caption}</div>${control}</div>
 <section class="klPaper"><h2>${won?'Found the lost stop!':'Find the lost stop'}</h2>
 ${slip(4,'23:59 · G · Mail run',mail)}${slip(8,'00:01 · R · Survey',survey)}
 <div>${won?'The survey dropped the fish. The lift remembers.':'Copy both lists. At <b>00:00</b>, press <b>?</b> and ring the missing bell.'}</div></section>
 <footer>${L('kcHub','« Kite Court')}<span>Residents’ lift cam · 2004</span>${L('kcDiner','Next · the diner »')}</footer></article>`;
}
layouts.kcLift=(_,html)=>Court.bar()+html;
page('kcLift','www.updown.bay/kite/','Kite Court · Lift B','kcLift',render,{tags:'elevator midnight missing floor flying whale lantern parade vacancy survey doorbell'});
})();
