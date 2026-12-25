(() => {
  'use strict';
  const birds = [
    ['Crumpet','Bread inspector','Crumpet checks both pockets for toast.'],
    ['Velvet','Opera soloist','Velvet tunes up. Three car alarms join in.'],
    ['Fax','Office equipment','Fax makes a dial-up noise. We have a connection.']
  ];
  const bands = [
    ['Hold','+1 min','#36b9a2'],
    ['Early','−1 min','#ffac37'],
    ['Express','Now','#f57570']
  ];
  const times = ['23:59','00:00','00:01'];
  const name = id => birds[id-1]?.[0] || '';
  // Two bits apiece for carrier, band, and the two birds in flight.
  // A local reply only applies at its original time. Bit 13 opens the letter.
  function read(){
    const n = Court.get('pigeon'), t = Court.time();
    const ink = n>>4&3, form = n>>6&3;
    const bird = n&3, ready = bird && bird!==ink && bird!==form && !(ink && form);
    return {t, ink, form, bird:ready?bird:0, band:ready?n>>2&3:0,
      reply:(n>>8&3)===t?n>>10&7:0, open:!!(n&8192), won:Court.won('pigeon')};
  }
  function save(s,reply,focus='#kcPigeonReply'){
    Court.set('pigeon',s.bird | s.band<<2 | s.ink<<4 | s.form<<6 | s.t<<8 | reply<<10 | +s.open<<13);
    Court.refresh(focus);
  }
  actions.kcPigeonBird = v => {
    const s = read(), id = Number(v);
    if(!birds[id-1] || s.won || (s.ink && s.form) || id===s.ink || id===s.form)return;
    if(s.bird!==id)s.band=0;
    s.bird=id;
    save(s,1,`[data-act="kcPigeonBird"][data-val="${id}"]`);
  };
  actions.kcPigeonBand = v => {
    const s = read(), id = Number(v);
    if(!bands[id-1] || s.won || !s.bird)return;
    s.band=id;
    save(s,2,`[data-act="kcPigeonBand"][data-val="${id}"]`);
  };
  actions.kcPigeonSend = () => {
    const s = read();
    if(s.won || !s.bird || !s.band)return;
    if(s.t===1 || s.band===3)return save(s,3);
    if((s.t===0 && s.ink) || (s.t===2 && s.form))return;
    if(s.t===0 && s.band!==1 || s.t===2 && s.band!==2)return save(s,4);
    if(s.t===0)s.ink=s.bird;
    else s.form=s.bird;
    s.bird=s.band=0;
    save(s,5);
  };
  actions.kcPigeonSign = () => {
    const s = read();
    if(s.t!==1 || !s.ink || !s.form || s.won)return;
    s.bird=s.band=0;
    Court.win('pigeon');
    save(s,0);
  };
  actions.kcPigeonLetter = () => {
    const s = read();
    if(!s.won)return;
    s.open=!s.open;
    save(s,0,s.open?'#kcPigeonLetter':'[data-act="kcPigeonLetter"]');
  };

  const ink='#192f47', ivory='#fff8dc';
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/>`;
  const group=(x,y,inside,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${inside}</g>`;
  const gradient=(id,a,b)=>`<defs><linearGradient id="kcPigeon${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  const envelope=`<rect x="-14" y="-9" width="28" height="18" rx="1" fill="${ivory}"/>
    <path d="M-14 9L0-2 14 9M-14-9L0 2 14-9" fill="none" stroke="#98434b" stroke-width="1.5"/>${dot(0,1,2.4,'#c34345')}`;
  function emblem(){
    const wing=`<path d="M52 32Q29 36 4 9Q4 20 14 26L7 24Q10 35 23 37L15 37Q21 48 36 45L30 49Q41 55 54 46Z" fill="#80b7c8"/>
      <path d="M14 26L38 36M22 37L37 41M9 17Q21 29 40 33" stroke="#235372" fill="none"/>`;
    return `<svg viewBox="0 0 106 64" aria-hidden="true" stroke="${ink}" stroke-width="2.1" stroke-linejoin="round">
      ${wing}<g transform="translate(106) scale(-1 1)">${wing}</g>
      <circle cx="53" cy="33" r="26" fill="#bc4241"/><circle cx="53" cy="33" r="22" stroke="${ivory}" stroke-dasharray="3 2" fill="none"/>
      ${group(53,34,envelope,1.14)}<path d="M53 1L56 8 64 9 58 14 59 22 53 18 46 22 48 14 42 9 50 8Z" fill="#ffcc58" stroke-width="1.5"/></svg>`;
  }
  function portrait(id,band,away){
    const [sky,light,back,breast,wing,tip,neck]=[
      ['#f09567','#ffde8e','#6d8396','#e6e5d7','#9aaeb5','#364f69','#40a89b'],
      ['#c19ad7','#ffc5cd','#765283','#f8e6e4','#bf8ab1','#522e57','#db5379'],
      ['#65bad0','#bcf2dc','#42668a','#aecfd9','#7199ac','#263d61','#47b8bf']
    ][id-1];
    const tail=id===2?`<path d="M72 71Q18 19 13 40Q8 47 20 57Q2 54 9 68Q12 73 26 75Q7 82 22 90Q32 95 78 87Z" fill="#fff1df"/>
      <path d="M21 57L58 76M26 75L60 82M18 45Q22 52 30 55M18 66L29 69M27 86L38 84" stroke="#c987ac" fill="none"/>`:
      `<path d="M63 63L10 88Q8 94 22 94Q22 100 32 99L79 83Z" fill="${tip}"/><path d="M22 94L52 82M22 87L51 75" stroke="${wing}"/>`;
    const head=[
      `<path d="M99 23Q81 20 90 12Q93 21 107 17Q97 13 104 8Q105 13 116 17" fill="${back}"/>
        <path d="M132 45L145 44 153 52 145 59 133 53Z" fill="#d78a42"/><path d="M137 47L144 46 150 51 144 55 137 52Z" fill="#ffda87" stroke="none"/>
        ${dot(158,63,2,'#b67335')}${dot(152,69,1.4,'#b67335')}`,
      `<path d="M100 25Q63 16 77 9Q84 7 96 16Q83 1 101 5Q111 10 110 19" fill="${neck}"/>
        <path d="M111 34Q118 26 125 33M121 31L125 27M118 30L119 26" fill="none" stroke-width="2.5"/>
        <path d="M94 41q-12 0-7 12q9 7 10-6Z" fill="#ffe89a"/>${dot(91,49,3,ivory)}
        ${many(7,i=>dot(89+i*6,56+Math.sin(i/6*Math.PI)*9,3.3,ivory))}`,
      `<path d="M87 30Q89 8 114 11Q129 12 133 25L104 29Z" fill="#2c536f"/>
        <path d="M99 24L143 20Q142 29 99 30Z" fill="#709cad"/><path d="M106 14L110 14 110 19 106 19Z" fill="#ffd46a" stroke="none"/>
        <path d="M92 32L107 36M106 31H126V42Q119 49 108 43Z" fill="#bce2ef" fill-opacity=".29" stroke-width="3"/>
        <path d="M109 34L113 36" stroke="white"/><path d="M110 57L118 61 114 68 119 82 111 90 106 80 110 68 105 63Z" fill="#de5450"/>`
    ][id-1];
    const feathers=away?`<path fill="${wing}" d="M96 67Q74 16 21 8Q20 21 39 30L20 23Q21 38 41 45L25 43Q29 56 48 60L37 62Q50 84 87 81Z"/>
      <path d="M39 30L62 43M41 45L63 55M48 60L62 63" fill="none"/>`:
      `<path fill="${wing}" d="M98 68C99 40 58 46 44 64L24 82Q38 88 58 84Q49 93 79 87Q97 84 98 68Z"/>
      <path d="M34 79L53 64Q54 74 66 80L57 84M61 58Q67 72 78 76L72 82Q57 76 54 63Z" fill="${tip}" stroke="none"/>
      <path d="M60 59Q82 42 94 63Q81 56 71 65L67 61Z" fill="${breast}" stroke="none"/>
      <path d="M77 68q5 5 10 0M81 75q5 4 10-2M87 62l4 2" fill="none" stroke="${tip}" stroke-width="1.6"/>`;
    return `<svg viewBox="0 0 180 120" aria-hidden="true" stroke="${ink}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      ${gradient('Bird'+id,sky,light)}
      <path d="M0 0H180V120H0Z" fill="url(#kcPigeonBird${id})" stroke="none"/>
      ${dot(49,43,32,ivory)}${dot(49,43,29,light)}
      <path d="M-4 49H50Q48 42 35 43Q24 21 10 42Q3 36-4 39M139 82H184V60Q170 52 163 70Q145 67 139 82" fill="${ivory}" stroke="none" opacity=".8"/>
      <path d="M15 12V24M9 18H21M157 22V31M153 26H161" stroke="${ivory}" stroke-width="2"/>
      <path d="M-2 105Q85 115 182 105" stroke-width="4" fill="none"/>
      <g transform="translate(0 ${away?-9:0})">
        <path d="M78 93L77 108M70 111Q76 105 85 110M104 92L103 108M96 111Q102 105 111 110" stroke-width="5" fill="none"/>
        <path d="M78 93L77 108M70 111Q76 105 85 110M104 92L103 108M96 111Q102 105 111 110" stroke-width="2.5" stroke="#f08c63" fill="none"/>
        ${tail}
        <path fill="${back}" d="M47 72C56 51 87 57 89 37Q90 14 112 17Q134 18 133 40C130 54 150 74 122 90Q93 107 58 88Z"/>
        <path fill="${breast}" d="M72 77Q93 55 129 54Q138 67 128 81Q116 101 79 94Z" stroke="none"/>
        <path d="M88 43Q97 58 130 47L132 55Q117 66 103 58L104 64Q95 63 84 51Z" fill="${neck}" stroke="none"/>
        <path d="M92 47Q102 54 113 53M98 55L102 57M126 52L121 54" fill="none" stroke="${ivory}" stroke-width="1.6"/>
        ${feathers}
        <path d="M131 35L148 43 131 46 127 40Z" fill="#ffaf41"/><path d="M130 42L146 43" stroke-width="1.4"/>
        ${dot(114,37,8.5,ink)}${dot(114,37,6.6,'#ffc056')}${dot(115,37,4.6,ink)}${dot(117,35,1.8,'white')}
        ${dot(129,37,3,ivory)}${head}
        ${band?`<rect x="95" y="96" width="17" height="9" rx="2" fill="${bands[band-1][2]}" stroke-width="2"/><path d="M99 99V102" stroke="#fff"/>`:''}
        ${away?group(78,108,envelope,.87):''}
      </g></svg>`;
  }
  function whale(){
    return `<g stroke="#ffdf87" stroke-width="2" stroke-linejoin="round">
      <path d="M0 5C2-22 63-38 114-11Q151 10 172-5Q148-31 184-34Q179-24 184-15Q193-28 215-16Q198-1 178-1Q128 44 38 29Q4 24 0 5Z" fill="#ff9942"/>
      <path d="M1 7Q76 35 159 7Q100 43 33 27Q10 22 1 7Z" fill="#fff4af"/>
      <path d="M27-17Q14 6 29 24M53-23Q35 6 54 30M80-22Q62 4 81 31M108-14Q95 9 111 27M133-3Q127 10 140 18M3-1Q43-10 97-1T173-4" stroke="#d7633e" stroke-width="1.5" fill="none"/>
      <path d="M60 10Q66 35 99 40Q93 16 60 10Z" fill="#ff7a47"/>
      <path d="M2 9Q14 17 26 11M44-23Q41-36 29-34M46-24Q49-39 61-36" fill="none" stroke="#fffbc9"/>
      ${dot(19,1,4,ink)}${dot(18,0,1.4,ivory)}
      ${[20,45,115,148].map((x,i)=>group(x,[20,29,25,12][i],'<path d="M0 0V12"/><path d="M-3 12H3V20H-3Z" fill="#ff6850"/>')).join('')}
    </g>`;
  }
  function skyline(s){
    const t=s.t, parade=t===1, dark=t===2;
    const [top,bottom]=[['#234064','#d58e8c'],['#211749','#a94e76'],['#152c3e','#597078']][t];
    const label=['Strings of bulbs hang between the rooftops.',s.won&&s.open?'A small paper calf now flies alongside the whale.':'A glowing whale lantern flies above the tenants.','The company’s VACANT stamp covers the flats.'][t];
    const block=(x,y,n)=>group(x,y,`
      <path fill="${dark?'#1a2c39':['#362b4f','#2a3351','#56374e'][n%3]}" d="M0 0H107V110H0ZM8-10H31V0H8Z"/>
      <path stroke="${ink}" stroke-width="2" d="M82 0V-22M72-19H92M75-14H89M-3 0H110"/>
      ${many(12,i=>group(10+i%4*24,5+Math.floor(i/4)*19,`
        <path d="M0 0H13V17H0Z" fill="${dark?'#101e2c':parade||i%4!==n%4?['#ffcc6c','#ff9464','#fff4ac'][(i+n)%3]:'#65618b'}"/>
        <path d="M6 0V17M0 6H13" stroke="${ink}" stroke-width="1.4"/>
        ${!dark&&(i+n)%3===0?dot(9,10,2.4,ink)+'<path d="M6 17Q7 7 13 17Z" fill="#1a3049"/>':''}`))}
    `);
    const pigeon=(x,y,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-1:1} 1)" stroke="${ink}" stroke-width="1.7" stroke-linejoin="round">
      <path d="M-15 2Q-22-9-35-16Q-12-17 1-5Q14-19 20-7L28-5 20-3Q14 13-9 10L-31 16Z" fill="#90b1c2"/>
      <path d="M4 5Q-11 0-19-20Q-21-26-31-27Q-3-31 8-7" fill="#e1dfd3"/>
      ${dot(15,-7,2,ink)}${group(2,13,envelope,.7)}</g>`;
    return `<svg class="roostSky" viewBox="0 0 900 126" role="img" aria-label="${label}">
      ${gradient('Sky',top,bottom)}<path d="M0 0H900V126H0Z" fill="url(#kcPigeonSky)"/>
      ${many(83,i=>dot(i*67%898,(i*i*31+7)%96,i%4===0?1.5:0.85,ivory))}
      ${dot(739,36,23,dark?'#9ab4b8':ivory)}${dot(747,31,20,top)}
      ${many(28,i=>`<path d="M${i*34} 130v-${17+(i*57%26)}h36V130" fill="#2b2949" opacity=".8"/>`)}
      ${[[43,52],[196,61],[397,63],[597,61],[750,52]].map(([x,y],i)=>block(x,y,i)).join('')}
      <path d="M0 13Q144 82 316 19M593 15Q748 82 900 15" fill="none" stroke="${ink}" stroke-width="2.5"/>
      ${dark?'':many(26,i=>{const f=i%13/12;
        return group(i<13?288*f+28*f*f:593+310*f-3*f*f,i<13?13+138*f-132*f*f:15+134*f*(1-f),
          `<path d="M0 0V7" stroke="${ink}"/>${dot(0,8,4,['#ff9361','#ffe487','#8be7d4'][i%3])}`)} )}
      ${parade?`<path d="M244 114Q316 111 392 68M644 115Q568 112 495 67" stroke="#ffce91" fill="none"/>
          ${group(343,50,whale())}${s.open&&s.won?group(513,94,whale(),.36):''}`:
          dark?`<g transform="translate(453 58) rotate(-6)" fill="#f3b4a2" stroke="#f3b4a2">
            <rect x="-101" y="-30" width="202" height="60" fill="none" stroke-width="4"/>
            <text text-anchor="middle" y="13" font-size="42" font-weight="bold" font-family="monospace" letter-spacing="3">VACANT</text></g>`:
          `<path d="M275 105Q441-75 629 102" stroke="${ivory}" stroke-width="2" stroke-dasharray="6 6" fill="none"/>
           ${group(449,85,envelope,2.1)}`}
      ${s.ink?pigeon(308,38,false):''}${s.form?pigeon(585,39,true):''}
      <path d="M0 122H900" stroke="#111f32" stroke-width="8"/>
    </svg>`;
  }
  function roster(s){
    return birds.map(([title,job],i)=>{
      const id=i+1, on=s.bird===id, away=s.ink===id || s.form===id;
      const band=on?s.band:s.ink===id?1:s.form===id?2:0;
      const status=away?(s.won?'Delivered':s.t===1?'At the parade':'Flying to 00:00'):on?(band?bands[band-1][0]+' fitted':'Selected'):job;
      return `<button type="button" class="roostBird" data-act="kcPigeonBird" data-val="${id}" aria-pressed="${on}" aria-describedby="kcPigeonReply" ${away||s.won||(s.ink&&s.form)?'disabled':''}>
        ${portrait(id,band,away&&!s.won&&s.t!==1)}
        <strong>${on?'✓ ':''}${title}</strong><small>${status}</small></button>`;
    }).join('');
  }
  function fitting(s){
    return bands.map(([title,delta,c],i)=>`<button type="button" data-act="kcPigeonBand" data-val="${i+1}" aria-pressed="${s.band===i+1}" aria-describedby="kcPigeonReply" ${!s.bird?'disabled':''}>
      <i aria-hidden="true" style="--ring:${c}"></i><b>${title}</b><small>${delta}</small></button>`).join('');
  }
  function instruction(s){
    if(s.won)return 'All 60 flats signed. The club light is on!';
    if(s.ink && s.form)return s.t===1?'Both birds landed! Slip the carbon under the notice.':'Both birds are over the whale. Set the clock to 00:00.';
    if(s.t===0 && !s.ink || s.t===2 && !s.form)return `Send the ${s.t===0?'carbon paper':'vacancy notice'} to the parade at <b>00:00</b>.`;
    return !s.ink?'Set the clock to <b>23:59</b> for the carbon paper.':'Set the clock to <b>00:01</b> for the vacancy notice.';
  }
  function reply(s){
    if(s.won)return s.open?'The return address is your own roof.':'A third envelope falls out. The stamp is twenty years too new.';
    if(s.t===1 && s.ink && s.form)return `${name(s.ink)} and ${name(s.form)} sit on opposite ends of the same envelope.`;
    if(s.reply===1 && s.bird)return birds[s.bird-1][2];
    if(s.reply===2 && s.band)return [
      `${name(s.bird)} will circle for one minute before landing.`,
      `${name(s.bird)} will arrive a minute before takeoff.`,
      `${name(s.bird)} can cross the courtyard, but not the minute.`
    ][s.band-1];
    if(s.reply===3 && s.bird)return [
      'Crumpet returns with a breadstick twice the legal length.',
      'Velvet gets an encore. The envelope gets a standing ovation.',
      'Fax brings back a photocopy of a foot. It’s his.'
    ][s.bird-1]+' '+(s.t===1?'No outgoing post at the parade.':'Express stays in this minute.');
    if(s.reply===4)return s.t===0?'23:58. The post office is still a laundromat. Try a minute later than takeoff.':'00:02. The mail slot has been bricked up. Try a minute earlier than takeoff.';
    if(s.reply===5)return s.t===0?`${name(s.ink)} circles with the carbon. No crumbs until midnight.`:`${name(s.form)} has already landed. We haven’t let go yet.`;
    if(s.ink && s.form)return 'Two birds. Two envelopes. One minute in common.';
    if(s.t===1 && (s.ink||s.form))return `${name(s.ink||s.form)} is here. One more delivery!`;
    if(s.t===0 && s.ink || s.t===2 && s.form)return 'The envelope is in flight. Try the other minute.';
    if(s.band)return name(s.bird)+' is ready. Check the arrival time.';
    return s.bird?'Fit a leg band to set the arrival time.':'Pick a carrier. Each bird can take one envelope.';
  }
  function receipt(){
    const print=`<path d="M-5 4C-12-11 7-14 6 1M-3 6C-11-9 5-11 4 3L5 5M0 7Q-8-4 0-5Q3-5 2 2L3 7M0-2Q-1 0 1 4" stroke-width="1.25" fill="none" stroke-linecap="round"/>`;
    return `<svg class="roostPrints" viewBox="0 0 300 54" role="img" aria-label="Sixty blue thumbprints across the vacancy notice" stroke="#285480">
      ${many(60,i=>`<g transform="translate(${10+20*(i%15)} ${8+13*Math.floor(i/15)}) rotate(${(i*53)%65-32}) scale(.78)" opacity="${.62+(i*29%37)/100}">${print}</g>`)}
    </svg>`;
  }
  function letter(s){
    return `<section class="roostLetter" data-spoiler>
      ${act('kcPigeonLetter',s.open?'Fold letter':'✉ Open lost letter · 28 AUG 2024','','roostSend')}
      ${s.open?`<div id="kcPigeonLetter" tabindex="-1"><b>4B · KITE COURT &nbsp; / &nbsp; 28 AUG 2024</b>
      <p>Dear Mum,</p><p>I moved back into 4B today. Under twenty coats of paint, your blue thumbprint is still on the doorbell.</p>
      <p>Mine finally fits over it.</p><i>P.S. The whale’s had a calf.</i></div>`:''}</section>`;
  }
  function desk(s){
    const waiting = s.t===0?s.ink:s.t===2?s.form:0;
    const sign = s.t===1 && s.ink && s.form;
    const item = ['Carbon paper','Whale parade','Vacancy notice'][s.t];
    const eta = s.band?['23:58',...times,'00:02'][s.t+[0,1,-1,0][s.band]+1]:'';
    return `<section class="roostDesk">
      <h2><span>${times[s.t]}</span> ${s.won?'Proof of residence':item}</h2>
      <div id="kcPigeonTask" class="roostTask">${instruction(s)}</div>
      ${!s.won&&!sign&&!waiting?`<div class="roostFit">Fit a leg band</div><div class="roostBands" role="group" aria-label="Fit a leg band">${fitting(s)}</div>
      <button type="button" class="roostSend" data-act="kcPigeonSend" ${!s.bird||!s.band?'disabled':''}>${s.t===1?'Test flight':'Dispatch'}${s.bird?' '+name(s.bird):''}${eta?' → '+eta:''}</button>`:''}
      ${!s.won&&sign?act('kcPigeonSign','Collect 60 thumbprints','','roostSend'):''}
      ${s.won?receipt():''}
      <div id="kcPigeonReply" tabindex="-1" role="status" aria-describedby="kcPigeonTask">${reply(s)}</div>
      ${s.won?letter(s):''}
    </section>`;
  }
  function render(){
    const s=read();
    return `<article class="roost">
      <header>${emblem()}<div><small>KITE COURT &nbsp; ★ &nbsp; ROOFTOP MAIL</small><h1>Pigeon Club</h1></div>
        <span>BY AIR MAIL<br><i>PAR AVION</i></span></header>
      <div class="roostLine">${s.won?'The corporation counted zero. The pigeons counted sixty.':['Get the vacancy notice signed while all 60 flats are at the parade.','All 60 flats are flying the whale lantern!','The corporation just stamped all 60 flats VACANT.'][s.t]}</div>
      <div class="roostWork"><section class="roostCrew"><h2>${s.won?'Home roost':s.ink&&s.form?'Flight register':'Choose your carrier'}</h2>
        <div class="roostBirds" role="group" aria-label="Club pigeons">${roster(s)}</div>
        <div class="roostLog">${[s.ink,s.form].map((id,i)=>`<div><b>${id?'✓ ':'○ '}${i?'00:01':'23:59'}</b> ${i?'Vacancy notice':'Carbon paper'} <strong>${id?name(id):'Unsent'}</strong></div>`).join('')}</div>
      </section>${desk(s)}</div>
      ${skyline(s)}
      <footer>${L('kcHub','Kite Court')}<span>ROOST.KITECOURT.BAY</span>${L('kcLantern','Balcony lanterns')} →</footer>
    </article>`;
  }
  layouts.kcPigeon=(_,html)=>Court.bar()+html;
  page('kcPigeon','roost.kitecourt.bay/','Kite Court Pigeon Club · Rooftop Mail','kcPigeon',render,
    {tags:'carrier pigeon club leg band dispatch lost letter flying whale lantern parade midnight vacancy notice carbon paper'});
})();
