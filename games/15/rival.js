// Each club keeps its own notebook, shared between league and cup ties.
const Rival = (() => {
  'use strict';
  const routes = ['short','wide','direct'];
  const calls = {
    short:  {name:'Short',  swing:4, path:'M3 15 13 6 22 13 33 4', dots:[[13,6],[22,13]]},
    wide:   {name:'Wide',   swing:6, path:'M3 15 10 4 33 4', dots:[[10,4]]},
    direct: {name:'Direct', swing:8, path:'M3 15 33 4', dots:[]}
  };
  // The key is the passing route the opposition is trying to shut down.
  const plans = {
    short: {name:'High press', shape:'4-3-3', outlet:'direct', tip:'Go direct over their front three.',
      short:'Their high press rushes our short passes.',
      wide:'A switch takes the ball round the press.',
      direct:'One long ball beats the high press.'},
    wide: {name:'Wing trap', shape:'4-4-2', outlet:'short', tip:'Play short through the middle.',
      short:'Quick passes inside beat the wing trap.',
      wide:'They double up and shut down our winger.',
      direct:'We go long past their wide midfielders.'},
    direct: {name:'Low block', shape:'5-3-2', outlet:'wide', tip:'Use the wings to stretch their back five.',
      short:'We keep the ball in front of their back five.',
      wide:'Our wingers stretch their low block.',
      direct:'Their back five get under our long ball.'}
  };
  // Preferred shape, alternative, commitment and the tell visible from the bench.
  const styles = [
    ['wide','short',65,'Both wingers track back to double up.'],
    ['short','direct',75,'Their front three chase every back-pass.'],
    ['direct','wide',80,'A spare centre-half sweeps up long balls.'],
    ['wide','direct',70,'Their full-backs jump the first wide pass.'],
    ['short','wide',65,'A square pass sets off their press.'],
    ['direct','short',70,'They drop five onto the edge of the box.'],
    ['wide','short',80,'They pin wingers against the touchline.'],
    ['short','direct',60,'They rush the keeper at goal kicks.']
  ];
  const natural = s => ({'4-4-2':'wide','3-5-2':'short','4-3-3':'direct','5-3-2':'direct'})[s.shape] || 'wide';
  const signed = n => n<0 ? '−'+(-n) : n>0 ? '+'+n : '0';
  const tone = n => n>0 ? 'rv-gain' : n<0 ? 'rv-loss' : '';
  const valid = route => routes.includes(route);
  const notebook = (s,id) => s.rivals?.[id] || {};
  const history = list => Array.isArray(list) ? list.filter(valid) : [];
  const isRecord = value => value && typeof value==='object' && !Array.isArray(value);

  function ensure(s){
    if(!isRecord(s.rivals))s.rivals={};
    return s.rivals;
  }
  function kickoff(s,m){
    const books=ensure(s);
    if(!isRecord(books[m.opp]))books[m.opp]={};
    if(!isRecord(m.duel))m.duel={};
    const d=m.duel;
    if(!valid(d.call)){
      const choice=books[m.opp].opening;
      d.call=valid(choice)?choice:natural(s);
      delete books[m.opp].opening;
    }
    // Keep a private stream so opening the panel never spends a match roll.
    if(!Number.isInteger(d.seed))d.seed=(s.seed ^ Math.imul(m.opp+1,2654435761) ^ (m.cup?0x51c4:0))>>>0;
    return d;
  }
  function roll(d){
    d.seed=(Math.imul(d.seed,1664525)+1013904223)>>>0;
    return d.seed/4294967296;
  }

  // Look for repeated sequences as well as a favourite route. Only completed
  // calls count. Changing the selection cannot change the rival's forecast.
  function pattern(book,step){
    const tail=history(book.recent).slice(-6);
    const last=tail.at(-1);
    if(step>=2 && last && last===tail.at(-2)){
      return [last,85,'They’ve seen us go '+last+' twice running.'];
    }
    if(step && last){
      const after=history(book.after?.[last]).slice(-3);
      const next=after.at(-1);
      if(next && after.filter(x=>x===next).length>=2){
        return [next,75,'After '+last+', they expect us to go '+next+'.'];
      }
    }
    for(const route of routes){
      const count=tail.filter(x=>x===route).length;
      if(count>=4)return [route,75,'We went '+route+' on '+count+' of our last '+tail.length+' calls.'];
    }
  }
  // Use only the first-half log. Reopening the game or trying formations
  // on the board cannot retrospectively change the other manager's decision.
  function adjustment(s,m){
    if(m.step!==4&&m.step!==5)return null;
    const first=m.events?.slice(-4)||[];
    if(first.length!==4||first.some(e=>!e.shape||!Number.isInteger(e.tactic)))return null;
    const stance=[0,1,2].find(i=>first.filter(e=>e.tactic===i).length>=3);
    const shape=first[0].shape;
    let target,description,unchanged;
    if(stance===2){
      target='direct';unchanged=s.tactic===2;
      description='They’ve left a runner up against our attacking line. Ease off Attack to deny the break.';
    }else if(stance===0){
      target='short';unchanged=s.tactic===0;
      description='They’ve spotted how deep we sit. Move out of Defend to get past their press.';
    }else{
      target=natural({shape});unchanged=shape===s.shape;
      description='They’ve spent the break working out our '+shape+'. A different formation will wrong-foot them.';
    }
    return {target,description,bonus:unchanged?-3:3};
  }
  function interval(s,m){
    const shift=adjustment(s,m);
    if(!shift)return '';
    return `<aside class="rv-interval"><small>From their dugout</small>
      <p>${shift.description}</p><b class="${tone(shift.bonus)}">${signed(shift.bonus)} strength · ${m.step===4?'Next two highlights':'Next highlight'}</b>
      <span>Included in the call sheet below.</span></aside>`;
  }
  function read(s,m){
    const book=notebook(s,m.opp);
    const [base,cover,odds,tell]=styles[m.opp%styles.length];
    let guess=pattern(book,m.step);
    if(!m.step && valid(book.opener)){
      const competition=book.lastCup?'cup tie':'league game';
      const why=book.repeatOpener?'We opened '+book.opener+' in both of our last two meetings.':
        'We opened '+book.opener+' in our last '+competition+' against them.';
      guess=[book.opener,book.repeatOpener?90:70,why];
    }
    // On the second attack they drop into the shape they have rehearsed to
    // prevent the pass that cost them a goal in the previous meeting.
    if(m.step===1&&valid(book.scar)){
      guess=[book.scar,85,'They’ve studied the '+book.scar+' move that scored against them last time.'];
    }
    const shift=adjustment(s,m);
    if(m.step===4&&shift)guess=[shift.target,80,'They’re coming back out in a '+plans[shift.target].shape+'. '+plans[shift.target].tip];
    if(guess){
      const [target,confidence,why]=guess;
      const chance=target===base?Math.max(odds+5,confidence):confidence;
      return {target,other:target===base?cover:base,chance,why};
    }
    if(m.step>=6 && m.us!==m.them){
      const chasing=m.us>m.them;
      const target=chasing?'short':'direct';
      return {target,other:target===base?cover:base,chance:80,
        why:chasing?'They’re pushing up to chase the game.':'They’re sitting deep to protect their lead.'};
    }
    return {target:base,other:cover,chance:odds,why:tell};
  }
  function strength(s,route,target){
    const edge=route===target?-1:route===plans[target].outlet?1:0;
    return edge*calls[route].swing + (route===natural(s)?1:0);
  }
  function channel(s,route,side){
    if(route==='short')return 1;
    if(route==='direct')return side<.2?0:side>.8?2:1;
    // Prefer the fresher of the two outer midfielders, including substitutes.
    const [backs,mids]=(s.shape||'4-4-2').split('-').map(Number);
    const left=s.players?.[backs+1]?.fit??100;
    const right=s.players?.[backs+mids]?.fit??100;
    const bias=Math.max(-.3,Math.min(.3,(left-right)/100));
    return side<.5+bias?0:2;
  }
  function act(s,action){
    const route=routes.find(r=>action==='duel-'+r);
    const m=s.match;
    if(!route || !m || m.step>=8 || m.duel?.settled)return false;
    kickoff(s,m).call=route;
    return true;
  }

  function preview(s,m){
    const {target,chance}=read(s,m),route=m.duel?.call||natural(s);
    return {route,lane:channel(s,route,.499),rival:plans[target].name,chance,bonus:strength(s,route,target)+(adjustment(s,m)?.bonus||0)};
  }

  function resolve(s,m){
    const d=kickoff(s,m);
    if(d.last && (d.lastStep===m.step || d.settled || m.step>=8))return d.last;
    const {target,other,chance}=read(s,m);
    const against=roll(d)*100<chance?target:other;
    const plan=plans[against], route=d.call;
    const lane=channel(s,route,roll(d));
    const bonus=strength(s,route,against)+(adjustment(s,m)?.bonus||0);
    const book=s.rivals[m.opp];
    book.recent=[...history(book.recent),route].slice(-6);
    // An opener is never the continuation of the previous fixture's last move.
    if(m.step && d.lastStep===m.step-1 && valid(d.last?.route)){
      const from=d.last.route;
      if(!isRecord(book.after))book.after={};
      book.after[from]=[...history(book.after[from]),route].slice(-3);
    }
    if(!m.step)d.opener=route;
    d.lastStep=m.step;
    d.last={bonus,lane,route,text:plan[route],rival:plan.name};
    return d.last;
  }
  function settle(s,m){
    const d=kickoff(s,m);
    if(d.settled)return;
    const book=s.rivals[m.opp];
    book.meetings=(book.meetings||0)+1;
    book.lastCup=!!m.cup;
    const past=Array.isArray(book.meetingsLog)?book.meetingsLog:[];
    book.meetingsLog=[{season:s.season,week:s.week+1,home:m.atHome,cup:!!m.cup,round:m.round,
      us:m.us,them:m.them,pens:m.pens?[m.pens.us,m.pens.them]:null,opener:d.opener},...past].slice(0,5);
    book.lastSeason=s.season;
    book.score=[m.us,m.them];
    book.result=m.pens?Math.sign(m.pens.us-m.pens.them):Math.sign(m.us-m.them);
    const hurt=m.events?.find(e=>e.us&&e.goal&&e.corner==null&&valid(e.route));
    book.scar=hurt?.route||null;
    if(m.pens){
      const first=m.pens.kicks.find(k=>k.us);
      if(first)book.firstKick=first.shot;
    }
    book.repeatOpener=valid(d.opener) && book.opener===d.opener;
    if(valid(d.opener))book.opener=d.opener;
    else delete book.opener;
    d.settled=true;
  }

  function arrow(route){
    const {path,dots}=calls[route];
    const head=route==='wide'?'M28 0 33 4 28 8':route==='direct'?'M27 2 33 4 30 10':'M27 4 33 4 32 10';
    return `<svg width="35" height="18" viewBox="0 -1 36 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="${path} ${head}"/>${[[3,15],...dots].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.6" fill="currentColor"/>`).join('')}</svg>`;
  }
  function manager(s,id){
    const book=notebook(s,id);
    const names=['','May Frost','Vic Lees','Tom Gale','Lin Fox','Stan Bloom','Ada Foxley','Fern Bly',
      'Joss Ray','Mina West','Dot Archer','Mick Sage','Cam Banks','Hal Clay','Tess Keel','Oz Hill',
      'Lou Finn','Tia Lamb','Jan Shore','Art Bean','Nell York','Hugh Fair','Roz Beck','Sol Wood'];
    const name=names[id];
    const old=s.cupHistory?.findIndex(t=>t.opp===id)??-1;
    const past=old>=0?s.cupHistory[old]:null;
    const lines=[
      '“I can hear every word in that dugout. I’ll be listening.”',
      '“Give them a yard and it’s their sort of game. Don’t.”',
      '“I’ve had the lads defending crosses since Tuesday.”',
      '“Make them worry about our wingers for a change.”',
      '“Watch the first pass. That’s where you catch them.”',
      '“You’ll need a key to get through the middle.”',
      '“Last one back does the washing up. It works.”',
      '“One shout from me and all eleven move.”'
    ];
    const quote=past?.upset?'“I’ve still got the cutting from that night. It’s on the dressing-room door.”':
      past?.pens?'“Last time we were here I couldn’t look at the spot. We’ve done our homework.”':
      book.scar?'“That '+book.scar+' move got us once. Watch what happens the second time they come forward.”':
      book.opener?'“We know how they start. Last time it was '+book.opener+'.”':lines[id%lines.length];
    return `<section class="rv-manager">${face(102+id,49)}<div>
      <small>Opposition boss · ${name}</small><p>${quote}</p>
      ${past?.clip?btn('memory:'+old,'S'+past.season+' · Last cup meeting '+Cup.score(past)+' '+icon('play',12),'link'):''}
      </div></section>`;
  }
  function scout(s,oppId){
    const club=typeof Football==='undefined'?'Opposition':Football.clubs[oppId]?.[0];
    if(!club)return '';
    const {target,chance,why}=read(s,{opp:oppId,step:0});
    const plan=plans[target],chosen=notebook(s,oppId).opening;
    const text=valid(chosen)?'First call · '+calls[chosen].name:'Set your first call';
    return `<aside class="rival-scout" aria-label="Opposition report">
      ${arrow(plan.outlet)}<div><b>${club} · ${chance}% ${plan.name.toLowerCase()} (${plan.shape})</b>
      <span>${why} ${plan.tip}</span>${btn('notebook:'+oppId,text+' →','link')}</div></aside>`;
  }
  function report(s,id,focus){
    if(!Football.clubs[id]||!id||s.match||s.summary)return;
    const book=notebook(s,id);
    const route=valid(book.opening)?book.opening:natural(s);
    const {target,other,chance,why}=read(s,{opp:id,step:0});
    const options=[[target,chance],[other,100-chance]];
    const history=Array.isArray(book.meetingsLog)?book.meetingsLog:[];
    const record=history.length?history.map(t=>`<div class="note-result">
      <span>S${t.season} · ${t.cup?Cup.names[t.round]:'League'} ${t.home?'(H)':'(A)'}</span>
      <b>${Cup.score(t)}</b><span>${calls[t.opener]?.name||'—'}</span>
    </div>`).join(''):'<p>This is our first meeting on file.</p>';
    const reads=options.map(([key,p])=>`<p><b>${p}% ${plans[key].name}</b> · ${plans[key][route]} <strong class="${tone(strength(s,route,key))}">${signed(strength(s,route,key))}</strong></p>`).join('');
    const buttons=routes.map((r,i)=>`<button data-act="opening-${r}:${id}" aria-pressed="${r===route}">
      ${arrow(r)}<b>${i+1} · ${calls[r].name}</b></button>`).join('');
    dialog('Opposition report',`<div class="scout-notes">
      <div class="row">${crest(id,53)}<div><h3>${Football.clubs[id][0]}</h3>
        <span>${Football.leagues[Cup.level(s,id)]} · ${s.ratings[id]} strength</span></div></div>
      <p>${why} ${plans[target].tip}</p>
      <canvas id="scout-board" role="img" aria-label="${calls[route].name} passing against a ${plans[target].name.toLowerCase()}"></canvas>
      <div class="scout-pick" role="group" aria-label="Opening move for our next meeting">${buttons}</div>
      <div class="scout-reads">${reads}</div>
      <p class="scout-saved" role="status">${valid(book.opening)?calls[route].name+' set for the next meeting.':'Your formation favours '+calls[route].name.toLowerCase()+'. Choose a route to set the opener.'} You can still change it at kick-off.</p>
      <div class="scout-nav">${btn('opening-auto:'+id,'Use formation','link',!valid(book.opening))}${btn('close','Done','primary')}</div>
      ${manager(s,id)}
      <small>Last five · Score · Opening call</small>${record}
    </div>`);
    const call=preview(s,{opp:id,step:0,duel:{call:route}});
    const feeder=Football.provider(s.shape,route,call.lane,10);
    const e={...call,us:true,shape:s.shape,tactic:s.tactic,goal:true,min:1,kind:'drive',shooter:10,feeder};
    Pitch.create(document.getElementById('scout-board'),{opp:id,atHome:true,rain:s.rain,
      cup:tab==='Cup'||squadForCup,color:oppColour(id),faces:s.players.slice(0,11).map(p=>p.face)},e,true)(0);
    if(focus)modal.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  function prep(s,action,id,renderClub){
    if(action!=='notebook'&&!action.startsWith('opening-'))return false;
    if(!Football.clubs[id]||!id||s.match||s.summary)return true;
    if(action==='notebook'){report(s,id,false);return true}
    const choice=action.slice('opening-'.length),books=ensure(s);
    if(!isRecord(books[id]))books[id]={};
    if(valid(choice))books[id].opening=choice;
    else delete books[id].opening;
    const y=modal.scrollTop;
    renderClub();
    report(s,id,true);
    modal.scrollTop=y;
    return true;
  }
  function render(s,m){
    if(!m || m.step>=8)return '';
    const d=m.duel, call=valid(d?.call)?d.call:natural(s);
    const {target,other,chance,why}=read(s,m);
    const options=[[target,chance],[other,100-chance]];
    const previous=d?.last;
    const buttons=routes.map(route=>{
      const values=options.map(([key])=>strength(s,route,key)+(adjustment(s,m)?.bonus||0));
      const label=options.map(([key,p],i)=>p+'% '+plans[key].name+', '+signed(values[i])+' strength').join('. ');
      return `<button type="button" class="rv-call" data-act="duel-${route}" aria-pressed="${route===call}" aria-label="${calls[route].name}. ${label}">
        <span>${arrow(route)}${calls[route].name}</span>
        ${values.map(n=>`<b class="${tone(n)}">${signed(n)}</b>`).join('')}</button>`;
    }).join('');
    return `<section class="rival-duel" aria-label="Touchline play call">
      ${interval(s,m)}
      <div class="rv-head"><strong>Next call</strong><span>${s.shape} gives ${calls[natural(s)].name} +1</span></div>
      <div class="rv-tell">${why}</div>
      <div class="rv-grid" role="group" aria-label="Choose your route for the next highlight">
        <div class="rv-plans"><span>Their shape<br>Our strength</span>
          ${options.map(([key,p])=>`<div><b>${plans[key].name}</b><span>${p}% · ${plans[key].shape}</span></div>`).join('')}
        </div>${buttons}
      </div>
      ${previous?`<div class="rv-last"><b class="${tone(previous.bonus)}">${previous.corner?'Corner':'Last '+signed(previous.bonus)}</b><span>${previous.text}</span></div>`:''}
    </section>`;
  }
  return {ensure,kickoff,render,act,resolve,settle,scout,preview,manager,prep};
})();
if(typeof module!=='undefined')module.exports=Rival;
