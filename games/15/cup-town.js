'use strict';
// Cup results own the scores. The supporters keep just the embroidery and their decisions.
const CupTown=(()=>{
  const marches=[
    ['Start the scarf march',160,'The first scarves are tied to the railings outside the station.'],
    ['Hire the brass band',220,'The band knows one tune. By the bridge, the whole town knows it too.'],
    ['Light the route',300,'Every window on the way to the Lane glows amber.']
  ];
  const key=t=>t.season+'-'+t.round;
  const turnout=level=>level*5;
  function ensure(s){
    const town=s.cupTown??={};
    town.stitches??={};
    town.level??=0;
    town.recruits??=0;
    return town;
  }

  function settle(s,tie){
    const latest=s.cupHistory?.[0];
    if(!tie||!latest||latest.season!==s.season||key(tie)!==key(latest))return false;
    const town=ensure(s),id=key(latest);
    if(town.stitches[id])return false;
    const extra=turnout(town.level);
    town.stitches[id]={heroId:s.players.find(p=>p.name===latest.hero)?.id??null,extra};
    delete town.display;
    if(!town.manualFlag&&(tie.champions||tie.upset||!town.flying&&tie.win))town.flying=id;
    if(extra){
      s.fans+=extra;
      town.recruits+=extra;
    }
    return true;
  }

  // An offer lasts until the next tie or season. Rebuild it on click so that sales,
  // league recovery and spending between the report and the hub are respected.
  function choices(s,t,town){
    const stitch=town.stitches[key(t)];
    if(!stitch||stitch.choice||s.match||t.season!==s.season||
       (s.summary&&(!s.summary.tie||key(s.summary.tie)!==key(t))))return [];
    const list=[],big=t.champions?2:t.upset?1:0;
    const hero=s.players.find(p=>p.id===stitch.heroId);
    const morale=n=>Football.clamp(s.morale+n,20,100)-s.morale;
    if(t.win&&t.hero){
      const develops=hero&&hero.rating<hero.potential;
      list.push({id:'parade',name:hero?'Give '+t.hero+' a parade':'Sing for '+t.hero,icon:'shirt',hero,
        fans:develops?5:14,morale:morale(3+big),players:develops?[hero]:[],xp:25+big*5,
        note:!hero?'The player has moved on. The song is still going.':
          t.upset?'The bus turns the corner. A bedsheet hangs from the bakery window. “'+t.hero+', giant killer!”':
          t.champions?t.hero+' holds the cup high enough for the back row to see.':
          'The bus crawls down the high street. Even the driver is chanting '+t.hero.split(' ').pop()+'’s name.'});
    }else{
      const tired=s.players.filter(p=>p.fit<100);
      list.push({id:'rally',name:'Rally the dressing room',icon:'heart',morale:morale(7),
        fans:tired.length?4:10,tired,
        note:t.rain?'The players come out to a sea of dripping scarves. Nobody went home.':
          'The supporters wait outside, singing until the last player comes out.'});
    }
    const juniors=s.players.filter(p=>p.age<23&&p.rating<p.potential);
    list.push({id:'kids',name:t.champions?'Take the cup to school':'Run a kids’ kickabout',icon:'ball',
      fans:(juniors.length?9:18)+big*3,players:juniors,xp:10+big*2,
      note:t.champions?'The cup goes round assembly. Nobody wants to give it back.':
        t.hero?'Every kid in the playground wants to be '+t.hero+'.':'Two jumpers for posts and a queue all the way to the gate.'});
    const march=marches[town.level];
    if(march)list.push({id:'march',name:march[0],icon:'fans',cost:march[1],fans:16+big*5,
      next:turnout(town.level+1),note:march[2]});
    return list;
  }
  function effects(o,awarded=false){
    const parts=[];
    if(o.cost)parts.push('−£'+o.cost);
    if(o.morale)parts.push('+'+o.morale+' morale');
    if(o.tired?.length){
      const gain=o.tired.reduce((n,p)=>n+Math.min(8,100-p.fit),0);
      const who=o.tired.length===1?o.tired[0].name:o.tired.length+' players';
      parts.push(awarded?'+'+Number(gain.toFixed(1))+' total fitness for '+who:'Up to +8 fitness for '+who);
    }
    if(o.players?.length){
      parts.push('+'+o.xp+' XP '+(o.players.length===1?'for '+o.players[0].name:'each for '+o.players.length+' developing U23s'));
      const ready=o.players.filter(p=>p.xp+o.xp>=100&&p.rating<p.potential);
      if(awarded&&ready.length)parts.push((ready.length===1?ready[0].name:ready.length+' players')+' +1 rating');
    }
    parts.push('+'+o.fans+' fans'+(o.next?' now':''));
    if(o.next)parts.push((awarded?'March grew':'March grows')+' to +'+o.next+' fans per future cup tie');
    return parts.join(' · ');
  }
  function act(s,action){
    const history=s.cupHistory;
    if(!history?.length||typeof action!=='string'||!action.startsWith('town-'))return false;
    const town=ensure(s);
    if(action==='town-flag'){
      const chosen=history[shown(history,town)];
      if(!chosen||s.match||s.summary)return false;
      town.flying=town.flying===key(chosen)?null:key(chosen);
      town.manualFlag=true;
      return true;
    }
    if(action==='town-older'||action==='town-newer'){
      const target=history[shown(history,town)+(action==='town-older'?1:-1)];
      if(!target)return false;
      town.display=key(target);
      return true;
    }
    const t=history[0],id=key(t);
    const o=choices(s,t,town).find(item=>action==='town-'+item.id+'-'+id);
    if(!o||(o.cost&&s.money<o.cost))return false;
    const receipt=effects(o,true);
    Object.assign(town.stitches[id],{choice:o.id,name:o.name,note:o.note,receipt});
    if(o.cost){
      Football.cash(s,-o.cost,o.name);
      town.level++;
      town.recruits+=o.fans;
    }
    s.fans+=o.fans;
    if(o.morale)s.morale+=o.morale;
    for(const p of o.players||[])Football.develop(p,o.xp);
    for(const p of o.tired||[])p.fit=Football.clamp(p.fit+8);
    Football.record(s,o.name,'County Cup · '+Football.clubs[t.opp][0]+' · '+receipt);
    return true;
  }

  // Paired club colours, a hand-drawn match emblem and a stitched score. A little
  // enamel pin goes on the point of the pennant when the town marks the occasion.
  const motifs={
    rook:`<path fill="#fff1bc" d="M-23 5Q-11 0-5-11Q3-20 12-10L22-6 12-4Q10 10-5 10l-12 6 3-7-8 2 5-6Z"/>
      <path fill="#203549" d="M-17 6Q-4-8 6-5L0 2-6 5-2 0Z"/><circle cx="7" cy="-9" r="1.8" fill="#16293a"/>
      <path stroke="#ffbe30" stroke-width="3" d="M1 9l2 5m4-7 3 6M-5 15h18"/> `,
    giants:`<path fill="#ffbf31" d="m-23-8 10 5 5-8 6 9-4 9-12 3zm46 0-10 5-4-8-4 9-7 11 20 1z"/>
      <path stroke="#ffe597" stroke-width="3" d="m-18 15 10-3m6 2 19 1"/>
      <path fill="#fffbdf" d="M1-21h11L1-7h7L-8 12l5-14h-6Z"/> `,
    cup:`<path fill="none" stroke="#f8c459" stroke-width="3" d="M-11-12h-9q0 17 16 17m15-17h9Q20 5 4 5"/>
      <path fill="#ffbf38" d="M-13-16h26q0 19-10 22v6l7 3v3h-20v-3l7-3V6q-10-3-10-22"/>
      <path fill="#fff8d8" d="M-13-16h26v3h-26zm4 5h4q0 10 4 14-7-1-8-14zm0 26h12v2H-9z"/> `,
    scarf:`<g transform="rotate(-16)"><path fill="#efab25" d="M-17-12h34v11h-9v17H-2V-1h-3v20h-10V-1h-2Z"/>
      <path fill="#fff2c7" d="M-17-12h4v11h-4zm10 0h4v11h-4zm10 0h4v11H3zm10 0h4v11h-4zM-15 5h10v4h-10zm13-1H8v4H-2z"/>
      <path d="M-14 16h8m5-3h8" stroke="#fff1bc" stroke-width="8" stroke-dasharray="2 1"/></g>`,
    pens:`<path fill="none" stroke="#fbe8b6" stroke-width="3" d="M-21 7v-20h42V7"/>
      <path fill="none" stroke="#b8d2db" opacity=".6" d="M-14-12V7m7-19V7m7-19V7m7-19V7m7-19V7M-20-6h40M-20 0h40M-20 6h40"/>
      <circle r="10" cy="8" stroke="#132636" stroke-width="2" fill="#ffcc46"/>
      <path fill="#132636" d="m0 3 5 4-2 5h-6l-2-5Z"/><path stroke="#132636" d="M0 4v-6m4 9 5-2M-4 7l-5-2m6 7-3 5m9-5 3 5"/>`
  };
  const pins={
    march:'M-5 5V-5l10 3-10 3',parade:'M0-5 2-1 6-1 3 2 4 6 0 3-4 6-3 2-6-1-2-1Z',
    kids:'M0 5-5 0Q-7-7 0-4Q7-7 5 0Z',rally:'M-5 3 0-3 5 3'
  };
  function pennant(t,stitch){
    const [,thread,trim]=Football.clubs[t?.opp??0];
    const motif=!t?'rook':t.champions?'cup':t.upset?'giants':t.pens?'pens':t.win?'rook':'scarf';
    const pin=pins[stitch?.choice];
    const score=!t?'RFC':t.pens?t.pens.join('–')+' P':t.us+'–'+t.them;
    return `<svg class="ct-cloth" viewBox="0 0 120 148" aria-hidden="true">
      <path d="M10 27 60 6l50 21" stroke="#d7a148" stroke-width="2" fill="none"/>
      <circle cx="60" cy="6" r="4" fill="#ffda74"/><circle cx="59" cy="5" r="1.5" fill="#fff4cc"/>
      <path fill="#fbdb90" d="M13 25h94v83l-47 37-47-37Z"/>
      <path fill="#f3ac29" d="M16 25h44v116l-44-35Z"/>
      <path fill="#${thread}" d="M60 25h44v81l-44 35Z"/>
      <path fill="#${trim}" d="M96 25h5v80l-41 32v-6l36-28Z"/>
      <path fill="#14273a" d="M26 26h68v75l-34 27-34-27Z"/>
      <path fill="none" stroke="#fff3c8" stroke-dasharray="2 3" stroke-width="1.3" d="M19 30v74l41 32 41-32V30M30 33h60v65l-30 24-30-24Z"/>
      <path stroke="#f9d27f" stroke-width="4" d="M6 25h108"/><path stroke="#75482c" stroke-width="2" d="M7 28h106"/>
      <path stroke="#ffce49" stroke-width="8" stroke-linecap="round" d="M6 25h1m106 0h1"/>
      <path d="M20 22v7m9-7v7m62-7v7m9-7v7" stroke="#fef0bf" stroke-width="5"/>
      ${t?.rain?'<path stroke="#8ac4d7" stroke-width="1.5" d="m36 40-3 6m10-6-3 6m41-6-3 6m10-6-3 6m-49 26-3 6m54-6-3 6"/>':''}
      <g transform="translate(60 60)">${motifs[motif]}</g>
      <path fill="#ab6732" d="M13 88h94l-5 8 5 8H13l5-8Z"/><path fill="#ffeac1" d="M22 84h76v20H22Z"/>
      <text x="60" y="100" text-anchor="middle" fill="#152538" font-family="monospace" font-size="${score.length>5?13:17}" font-weight="bold">${score}</text>
      ${pin?`<circle cx="60" cy="117" r="9" fill="#ffc141" stroke="#fff2c0" stroke-width="2"/>
        <path transform="translate(60 117)" d="${pin}" fill="${stitch.choice==='rally'?'none':'#152538'}" stroke="#152538" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>`:''}
    </svg>`;
  }

  function title(t){
    if(t.champions)return 'The cup comes home';
    if(t.upset)return 'The giants tumble';
    if(t.pens)return t.win?'Nerves of steel':'Shoot-out heartbreak';
    if(!t.win)return t.round===3?'Silver medallists':'Scarves held high';
    if(t.clip?.goal&&t.clip.us&&t.clip.min>=85)return 'A late winner';
    return t.atHome?'Roar of the Lane':'Singing all the way home';
  }
  function moment(t){
    if(!t.hero)return Football.grounds[t.atHome?0:t.opp]+' · '+t.crowd+' in the stands';
    if(t.win&&t.pens)return 'Shoot-out hero · '+t.hero;
    const scored=t.clip?.us&&t.clip.goal&&t.clip.by===t.hero;
    return (t.win?'Player of the night':'On the scoresheet')+' · '+t.hero+(scored?' '+t.clip.min+'′':'');
  }
  function keepsake(t,town){
    if(!t)return `<div class="ct-spot">${pennant()}<div>
      <h3>A pennant for every tie</h3><p>Win or lose, the supporters stitch both clubs’ colours together. Mark the night with the team or start a scarf march that brings new fans every season.</p>
    </div></div>`;
    const stitch=town.stitches[key(t)];
    return `<div class="ct-spot">${pennant(t,stitch)}<div>
      <small>S${t.season} · ${Cup.names[t.round]} · ${t.atHome?'Home':'Away'}</small>
      <h3>${title(t)}</h3>
      <b>Rookfield ${Cup.score(t)} ${club(t.opp)}</b>
      <p>${moment(t)}</p>
      ${stitch?.extra?`<strong>The march brought ${stitch.extra} new fans.</strong>`:''}
    </div></div>`+(stitch?.choice?`<div class="ct-receipt" role="status"><b>${stitch.name}</b>
      <p>${stitch.note}</p><strong>${stitch.receipt}</strong></div>`:'');
  }
  function tradition(town){
    if(!town.level)return '';
    return `<div class="ct-march"><span class="ct-progress" aria-hidden="true">${marches.map((_,i)=>`<i class="${town.level>i?'ct-lit':''}"></i>`).join('')}</span>
      <div><b>Scarf march · ${town.level}/3</b><span>+${turnout(town.level)} fans every cup tie, all seasons · ${town.recruits} gained so far</span></div></div>`;
  }
  function render(s){
    const town=ensure(s),history=s.cupHistory||[],t=history[0];
    const offers=t?choices(s,t,town):[];
    return `<section class="card cup-town"><h2>The pennant rail <small>${history.length} sewn</small></h2>
      ${keepsake(t,town)}
      ${offers.length?`<div class="ct-offers"><div class="ct-invite"><b>Mark the night</b>
        <span>Optional · Pick one before ${t.win&&!t.champions?'the next tie or ':''}season’s end</span></div>
        ${offers.map(o=>{
          const short=o.cost&&s.money<o.cost;
          return btn('town-'+o.id+'-'+key(t),
            (o.hero?face(o.hero.face,o.hero.age):icon(o.icon,23))+
            `<span><b>${o.name}</b><span>${effects(o)}${short?' · '+money(o.cost-s.money)+' short':''}</span></span>`,
            'ct-choice',short);
        }).join('')}</div>`:''}
      ${tradition(town)}</section>`;
  }
  const shown=(history,town)=>Math.max(0,history.findIndex(t=>key(t)===town.display));
  function select(s,index){
    const target=s.cupHistory?.[index];
    if(!target||s.match||s.summary)return false;
    ensure(s).display=key(target);
    return true;
  }
  function cabinet(s){
    const town=ensure(s),history=s.cupHistory||[],i=shown(history,town);
    return `<section class="card cup-town ct-cabinet"><h2>Cup pennants <small>${history.length?history.length-i+' of '+history.length:'Collection'}</small></h2>
      ${history.length>2?`<label class="pennant-index">Jump to a tie
        <select id="pennant-index">${history.map((t,j)=>`<option value="${j}" ${j===i?'selected':''}>S${t.season} · ${Cup.names[t.round]} · ${club(t.opp)} ${Cup.score(t)}${t.champions?' · Winners':t.upset?' · Upset':''}</option>`).join('')}</select>
      </label>`:''}
      ${keepsake(history[i],town)}
      ${history[i]?`<div class="ct-flag">${btn('town-flag',town.flying===key(history[i])?'Lower the flag at the Lane':'Fly this flag at the Lane','wide')}
        <p>${flagLine(s,history[i])}</p></div>`:''}
      ${history[i]?.clip||history[i]?.spot?`<div class="keepsake-actions">
        ${btn('memory:'+i,icon('play',14)+' Match film')}
        ${history[i].photo?btn('photo:'+i,icon('photo',17)+' Team photo'):''}</div>`:''}
      ${history.length>1?`<div class="ct-switch">${btn('town-older','← Older','',i===history.length-1)+btn('town-newer','Newer →','',i===0)}</div>`:''}
      ${history[i]?CupStories.postcard(history[i],i):''}
      ${tradition(town)}</section>`;
  }
  function flying(s){
    const value=s.cupTown?.flying;
    return value?s.cupHistory?.find(t=>key(t)===value):null;
  }
  function flagHero(s,t){
    const id=t?.heroId??s.cupTown?.stitches?.[t&&key(t)]?.heroId;
    return t?.win&&id?s.players.find(p=>p.id===id):null;
  }
  function flagLine(s,t){
    const hero=flagHero(s,t);
    return hero?'With this flag flying, '+hero.name+' gives +2 strength for the first two highlights at home in the league while on the pitch.':
      'A reminder of this night for everyone coming through the gate.';
  }
  function boost(s,m){
    if(!m.atHome||m.cup||m.step>=2)return 0;
    const hero=flagHero(s,flying(s));
    return hero&&s.players.slice(0,11).includes(hero)?2:0;
  }
  return {ensure,settle,render,act,cabinet,flying,flagLine,boost,select};
})();
