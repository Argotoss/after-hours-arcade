'use strict';
const Shootout=(()=>{
  const sides=['left','centre','right'];
  const numbers=[9,10,7,11,8,6,4,5,3,2,1];
  const last=p=>p.kicks[p.kicks.length-1];
  const shooting=p=>p.firstUs===(p.kicks.length%2===0);
  const round=p=>1+Math.floor(p.kicks.length/2);
  const cap=(x,min,max)=>Math.max(min,Math.min(max,x));
  const finishing=a=>a.rating+(a.fit-75)*.18+({F:7,M:3,D:0,G:-9}[a.role]||0)+Math.min(4,(a.goals||0)*.5);

  // Neither taking a penalty nor painting the ground advances the career RNG.
  function draw(p){
    p.seed=(Math.imul(p.seed,1664525)+1013904223)>>>0;
    return p.seed/4294967296;
  }
  function start(s,m){
    if(m.pens)return m.pens;
    const seed=(s.seed^Math.imul(m.opp+1,0x9e3779b1)^Math.imul(s.season,65537)^s.week)>>>0;
    const order=s.players.slice(0,11).map((_,i)=>i)
      .sort((a,b)=>finishing(s.players[b])-finishing(s.players[a]));
    const memory=s.rivals?.[m.opp]?.firstKick;
    const p=m.pens={seed,order,firstUs:m.atHome,us:0,them:0,done:false,kicks:[],memory};
    prepare(p);
    return p;
  }

  // Commit to an opponent move before the manager chooses. The read is a
  // tendency, not a guarantee. A repeated choice attracts the keeper's eye.
  function prepare(p){
    const us=shooting(p),history=p.kicks.filter(k=>k.us===us).slice(-2);
    const repeat=history.length===2&&history[0].shot===history[1].shot;
    let lean=Math.floor(draw(p)*3);
    if(us&&repeat)lean=history[0].shot;
    const studied=us&&!history.length&&[0,1,2].includes(p.memory);
    if(studied)lean=p.memory;
    const peak=44+Math.floor(draw(p)*13)+(us&&repeat?6:studied?9:0);
    const other=Math.round((100-peak)*(.36+draw(p)*.28));
    const odds=[];
    odds[lean]=peak;odds[(lean+1)%3]=other;odds[(lean+2)%3]=100-peak-other;
    const roll=draw(p)*100;
    p.turn={lean,odds,studied,repeat:us&&repeat,move:roll<odds[0]?0:roll<odds[0]+odds[1]?1:2};
  }

  // Through five each, count the replies still available to the trailing
  // side. From the sixth round onwards, always allow the answering kick.
  function ends(p,goal){
    const us=p.us+Number(shooting(p)&&goal),them=p.them+Number(!shooting(p)&&goal);
    const n=p.kicks.length+1;
    if(n>=10)return n%2===0&&us!==them;
    const ours=p.firstUs?Math.ceil(n/2):Math.floor(n/2);
    return us>them+5-(n-ours)||them>us+5-ours;
  }
  function act(s,action){
    const m=s.match,p=m?.pens;
    if(!p||p.done)return false;
    if(action==='pen-next'&&!p.turn){prepare(p);return true}
    const choice=sides.findIndex(side=>action==='pen-'+side);
    if(choice<0||!p.turn)return false;
    const us=shooting(p),n=round(p),index=us?p.order[(n-1)%p.order.length]:0;
    const shot=us?choice:p.turn.move,dive=us?p.turn.move:choice;
    const keeper=s.players[0],rival=s.ratings?.[m.opp]??55;
    const attack=us?finishing(s.players[index]):rival+6-(n-1)%numbers.length;
    const defence=us?rival:keeper.rating+(keeper.fit-80)*.14-(keeper.role==='G'?0:20);
    const pressure=ends(p,false)||ends(p,true);
    // The middle is a safer target, but a keeper who stands firm has the edge.
    const miss=cap((shot===1 ? .035 : .105)+(58-attack)*.0025+(pressure ? .03 : 0),.02,.23);
    const save=cap((shot===1 ? .83 : .61)+(defence-attack)*.008,.32,.94);
    const off=draw(p)<miss,stopped=draw(p)<save&&shot===dive;
    const result=off?(shot===1?'over':'wide'):stopped?'saved':'goal';
    const goal=result==='goal';
    p.done=ends(p,goal);
    if(goal)p[us?'us':'them']++;
    p.kicks.push({us,round:n,index,shot,dive,result,goal});
    p.turn=null;
    return true;
  }

  function stakes(p){
    if(ends(p,true))return shooting(p)?'Score to win':'Must save';
    if(ends(p,false))return shooting(p)?'Must score':'Save to win';
    return p.kicks.length%2?'Second kick':'First kick';
  }
  function taker(s,k){
    return k.us?s.players[k.index].name:'No. '+numbers[(k.round-1)%numbers.length];
  }
  function story(s,k){
    const name=taker(s,k),keeper=k.us?'The keeper':s.players[0].name;
    const side=sides[k.shot];
    if(k.result==='over')return name+' goes for power. It flies over the bar!';
    if(k.result==='wide')return name+' sends it just wide of the '+side+' post.';
    if(k.result==='saved')return k.dive===1?keeper+' stands tall and gathers it.':keeper+' springs '+side+' and palms it away!';
    if(k.shot===k.dive)return name+' hits it hard enough to beat the gloves!';
    if(k.shot===1)return name+' waits for the dive, then rolls it down the middle.';
    if(k.dive===1)return name+' finds the '+side+' corner. The keeper never moves.';
    return name+' sends the keeper the wrong way. In on the '+side+'!';
  }
  function scoreRow(m,p,us){
    const id=us?0:m.opp,team=p.kicks.filter(k=>k.us===us);
    const current=p.done?last(p).round:round(p);
    const start=Math.max(1,current-4);
    const dots=Array.from({length:5},(_,i)=>{
      const num=start+i,k=team[num-1],on=!p.done&&shooting(p)===us&&num===round(p);
      const goal=k?.result==='goal',state=k?goal?'hit':'miss':on?'now':'';
      const label='Kick '+num+' · '+(k?k.result:on?'next':p.done?'not needed':'to come');
      return `<span class="pen-dot ${state}" title="${label}" aria-label="${label}" role="img">${k?goal?'✓':'×':''}</span>`;
    }).join('');
    return `<div class="pen-team">${crest(id,48)}<div><b>${club(id)}</b><div class="pen-dots">${dots}</div></div></div>`;
  }
  function read(p){
    const t=p.turn,side=sides[t.lean];
    if(t.studied)return 'Their keeper remembers our first penalty last time. Watch the '+side+'.';
    if(t.repeat)return 'Twice in the same spot. Their keeper is wise to it.';
    if(shooting(p))return t.lean===1?'The keeper looks set to hold the middle.':'The keeper is leaning '+side+'.';
    return t.lean===1?'A short run-up. Watch the middle.':'The taker keeps glancing '+side+'.';
  }
  function nextLine(m,p){
    if(ends(p,true))return shooting(p)?'One clean strike wins it for Rookfield.':'If they score, the cup run ends here.';
    if(ends(p,false))return shooting(p)?'Rookfield have to score to stay in it.':'Keep this out and Rookfield win.';
    if(p.kicks.length===10)return 'Level after five each. Sudden death begins.';
    if(p.us===p.them)return 'All square. The noise behind the goal builds again.';
    return (p.us>p.them?'Rookfield':club(m.opp))+' lead by '+Math.abs(p.us-p.them)+'.';
  }
  function controls(s,m,p){
    const k=last(p);
    if(p.done){
      const win=p.us>p.them;
      return `<div class="pen-verdict">
        ${crest(win?0:m.opp,70)}
        <small>Full time · Penalties</small><h3>${win?'Rookfield win!':club(m.opp)+' win'}</h3>
        <p>${win?'The whole bench is racing towards the spot.':'The Rooks walk over to applaud their supporters.'}</p>
        ${btn('finish','Match report →','primary wide')}</div>`;
    }
    const us=shooting(p),n=round(p);
    if(!p.turn){
      const good=k.us===(k.result==='goal');
      const result={goal:'Goal!',saved:'Saved!',over:'Over the bar!',wide:'Wide!'}[k.result];
      return `<div class="pen-result">
        <small>Kick ${k.round} · ${club(k.us?0:m.opp)}</small>
        <h3 class="${good?'good':'bad'}">${result}</h3><p>${nextLine(m,p)}</p>
        <div class="pen-reveal"><span>Shot <b>${sides[k.shot]}</b></span><span>Keeper <b>${k.dive===1?'stayed':sides[k.dive]}</b></span></div>
        ${btn('pen-next',us?'Next kick · Shoot →':'Next kick · Defend →','primary wide')}</div>`;
    }
    const a=s.players[us?p.order[(n-1)%p.order.length]:0];
    const picks=sides.map((side,i)=>{
      const label=us?['Left','Centre','Right'][i]:['Dive left','Stay','Dive right'][i];
      const chance=p.turn.odds[i];
      return `<div class="pen-option"><div class="pen-odds${i===p.turn.lean?' likely':''}">
        ${chance}%<div><i style="width:${chance}%"></i></div></div>
        ${btn('pen-'+side,`<span aria-hidden="true">${['↙','●','↘'][i]}</span><b>${label}</b>`,'pen-pick')}</div>`;
    }).join('');
    return `<div class="pen-command">
      <div class="pen-turn"><small>${n>5?'Sudden death · '+(n-5):'Round '+n+' of 5'}</small><b>${stakes(p)}</b></div>
      <h3>${us?'Pick your spot':'Make the save'}</h3>
      <div class="pen-player">${face(a.face,a.age)}<div><b>${a.name}</b>
        <span>${us?Football.roles[a.role]:'In goal'} · ${a.rating} rating · ${Math.round(a.fit)}% fit</span></div></div>
      <p>${read(p)}</p>
      <div class="pen-hint">${us?'Predicted keeper position':'Predicted shot direction'}</div>
      <div class="pen-picks" role="group" aria-label="${us?'Choose your shot. Percentages show the keeper’s predicted move.':'Choose your save. Percentages show the predicted shot.'}">${picks}</div>
    </div>`;
  }
  function commentary(s,p){
    if(!p.turn)return story(s,last(p));
    if(!p.kicks.length)return 'Five kicks each, then sudden death. The home side goes first.';
    if(round(p)>5)return 'Both sides get a kick. Finish the round ahead to win.';
    return shooting(p)?'The middle is safer, unless the keeper stands firm.':'Pick a side as you face the net, or stay in the middle.';
  }
  function render(s,m){
    const p=m.pens,k=last(p),home=m.atHome?0:m.opp;
    const caption=p.turn?club(shooting(p)?0:m.opp)+' to shoot':'Kick '+k.round+' · '+club(k.us?0:m.opp);
    const history=p.kicks.slice().reverse().map(x=>`
      <div class="pen-entry"><span>${x.round}</span>${crest(x.us?0:m.opp,22)}<b>${taker(s,x)}</b>
      <span class="${x.result==='goal'?'good':'bad'}">${x.result}</span></div>`).join('');
    return `<div class="shootout">
      <div class="pen-meta"><b>${icon('trophy',17)} County Cup · Penalty shootout</b><span>${Football.grounds[home]} · ${m.us}–${m.them} after 90′</span></div>
      <div class="pen-grid">
        <section class="card pen-scene">
          <div class="pen-board">
            ${scoreRow(m,p,m.atHome)}
            <div class="pen-score"><small>Penalties</small><strong>${m.atHome?p.us:p.them} – ${m.atHome?p.them:p.us}</strong></div>
            ${scoreRow(m,p,!m.atHome)}
          </div>
          <canvas id="pen-pitch" width="420" height="210" role="img" aria-label="${p.turn?'View from the penalty spot':'Shot '+sides[k.shot]+', keeper '+sides[k.dive]}"></canvas>
          <div class="pen-caption"><small>${caption}</small><div>${commentary(s,p)}</div></div>
        </section>
        <aside class="pen-panel">
          <section class="card pen-decision" aria-live="polite" aria-atomic="true">${controls(s,m,p)}</section>
          <section class="card pen-log"><h2><span>${icon('ball',18)} Shootout log</span><small>${p.kicks.length} ${p.kicks.length===1?'kick':'kicks'}</small></h2>
          ${history?'<div class="pen-history">'+history+'</div>':'<p>The referee checks both nets. The terrace falls quiet.</p>'}</section>
        </aside>
      </div>
    </div>`;
  }

  function paint(s,m){
    const canvas=document.getElementById('pen-pitch');
    if(!canvas||!m?.pens)return;
    scene(canvas,s,m)(1);
  }
  // Reconstruct the penalty from the saved taker and dive. The terrace is drawn
  // once and reused for all frames, including a much later visit to the cabinet.
  function scene(canvas,s,m,snapshot=null){
    const p=m.pens,k=snapshot||(p.turn?null:last(p)),us=k?k.us:shooting(p);
    const n=k?k.round:round(p),index=k?k.index:p.order[(n-1)%p.order.length];
    const {c,box,line,poly,oval,glow,rnd}=Art.pen(canvas,420,210,1201+m.opp*17);
    const night='#172036',ink='#101a2b',cream='#fff5cd',white='#eff7e6',gold='#ffbf32';
    const away='#'+Football.clubs[m.opp][1],trim='#'+Football.clubs[m.opp][2];
    const sky=c.createLinearGradient(0,0,0,66);
    ((m.rain??s.rain)?['#293458','#646183','#af8391','#fdad80']:['#464477','#a36185','#f28c73','#ffd782'])
      .forEach((colour,i)=>sky.addColorStop(i/3,colour));
    box(0,0,420,75,sky);
    for(let i=0;i<60;i++){
      const x=rnd(420),y=rnd(40);
      box(x,y,5+rnd(28),1+rnd(2),i%3?'#ffc48636':'#311f4f24');
    }
    glow(270,33,45,'#ffb251a8');oval(270,33,10,10,'#ffdc8a');
    box(248,34,41,2,'#ee9879');box(257,29,30,1,'#ffb47b');
    for(let x=0;x<420;x+=13){
      const y=34+rnd(14);
      box(x,y,14,25,'#553b56');box(x+7,y-6,3,7,'#553b56');
      poly([x-1,y,x+6,y-6,x+14,y],'#553b56');
      if(rnd(2))box(x+3,y+1,3,3,'#ecad77');
    }
    for(const x of [133,141,154,165]){
      const y=12+rnd(8);line(x-2,y-1,x,y,night);line(x,y,x+2,y-1,night);
    }
    // Corrugated roofs, pylons and the scarf end.
    box(0,51,420,51,night);
    for(const sign of [-1,1]){
      const edge=210+sign*210,x=210+sign*174;
      poly([edge,26,edge-sign*110,43,edge-sign*110,54,edge,57],'#25233c');
      line(edge,25,edge-sign*110,42,'#e28a69',2);
      line(edge,28,edge-sign*110,45,night,5);
      for(let j=0;j<5;j++)box(edge-sign*(7+j*23),31+j*4,2,45,night);
      for(let i=0;i<5;i++){
        const y=19+i*7;
        line(x-4,y,x+4,y+7,night);line(x+4,y,x-4,y+7,night);
      }
      box(x-5,17,2,40,night);box(x+4,17,2,40,night);
      box(x-15,6,31,14,ink);box(x-17,20,35,2,night);
      for(let j=0;j<2;j++)for(let i=0;i<6;i++){
        box(x-14+i*5,7+j*6,4,5,'#ffb674');box(x-14+i*5,7+j*6,4,4,cream);
      }
      glow(x,13,39,'#ffe97ab5');glow(x,13,21,'#fffbdd8c');
    }
    for(let j=0;j<6;j++){
      const y=49+j*7;
      for(let i=0;i<72;i++){
        const x=i*6+rnd(3),h=y+rnd(3);
        const team=(x<210)===m.atHome?gold:away;
        const colour=[team,night,'#b95457','#48668a',team,'#d7c8aa',trim][rnd(7)];
        box(x,h,4,4,['#e7a672','#a5604a','#f7bd83','#704438'][rnd(4)]);
        box(x,h-1,4,2,rnd(4)?night:team);box(x-1,h+4,6,5,colour);
        if(!rnd(14)){
          box(x-3,h-2,10,2,team);box(x-3,h-1,1,7,colour);box(x+6,h-1,1,7,colour);
          box(x+2,h-2,2,2,ink);
        }
      }
      if(j===2)box(0,y+7,420,2,'#141a32');
    }
    box(0,89,420,14,ink);
    for(let i=0;i<12;i++){
      const x=i*35;
      box(x+1,90,33,10,[gold,'#62b9b6','#e89178','#d6dec9'][i%4]);
      for(let j=0;j<7;j++)box(x+4+j*4,92+rnd(2),2+rnd(2),5,'#203044ac');
    }
    // Foreshortened mowing stripes, six-yard box and the worn spot.
    box(0,103,420,107,'#397e59');
    for(let i=-6;i<6;i+=2){
      const x=210+29*i;
      poly([x,103,x+29,103,x+29+(i+1)*45,210,x+i*45,210],'#438d60');
    }
    box(0,103,420,10,'#14383e44');
    for(let i=0;i<1000;i++)box(rnd(420),104+rnd(108),rnd(3)+1,1,rnd(2)?'#1b454036':'#e6ef972f');
    line(0,125,419,125,'#deedbd',2);line(0,155,419,155,'#e1edbb',2);
    for(const x of [13,406])line(x,125,x<210?-25:445,155,'#e1edbb',2);
    for(let i=0;i<53;i++)box(185+rnd(50),177+rnd(14),2+rnd(5),1,'#b093545e');
    oval(210,184,9,2,white);
    // Recessed net with converging side panels. Shadow keeps the keeper legible.
    box(87,46,247,77,'#0c24325c');
    const net='#d2ede071';
    for(let x=100;x<=320;x+=10){
      line(x,52,x,113,net);line(x,52,210+Math.round((x-210)*1.13),43,net);
    }
    for(let y=53;y<=113;y+=6){
      line(100,y,320,y,net);
      const h=44+Math.round((y-53)*1.34);
      line(100,y,86,h,net);line(320,y,334,h,net);
    }
    for(const x of [85,332]){
      box(x,42,5,85,ink);box(x,42,4,84,'#afccc2');box(x,42,3,84,white);
      line(x+2,124,x===85?100:320,113,'#bbd8c3',2);
    }
    box(85,42,252,5,'#abc3bf');box(85,42,251,3,white);
    const skins=['#d79469','#9b5743','#e5a377','#af674b','#f2b989','#804534'];
    const hairs=['#693b32','#302839','#412d30','#ba6039','#9a522e'];
    const goalie=us?m.opp+24:snapshot?.face??s.players[0].face;
    const kit=us?'#c3a2f5':'#ff7160',shadow=us?'#79559b':'#b84348';
    const background=document.createElement('canvas');
    background.width=420;background.height=210;
    background.getContext('2d').drawImage(canvas,0,0);
    const rain=m.rain??s.rain;
    const drops=rain?Array.from({length:170},()=>[rnd(420),rnd(210)]):[];
    return time=>{
    c.drawImage(background,0,0);
    const run=k?Math.min(time/.39,1):0;
    const flight=k?cap((time-.39)/.44,0,1):0;
    const strike=!!k&&time>=.37;
    const reach=1-Math.pow(1-flight,2);
    const dive=k&&flight>.08?k.dive-1:0;
    function limb(x,y,a,b,w,colour){
      line(x-Math.floor(w/2),y-Math.floor(w/2),a-Math.floor(w/2),b-Math.floor(w/2),ink,w+1);
      line(x-Math.floor(w/2)+1,y-Math.floor(w/2)+1,a-Math.floor(w/2)+1,b-Math.floor(w/2)+1,colour,w-1);
    }
    function head(x,y){
      box(x-6,y-6,13,13,ink);box(x-5,y-5,11,11,skins[goalie%6]);
      box(x-5,y-6,11,4,hairs[goalie%5]);box(x-4,y-7,8,2,hairs[goalie%5]);
      for(const d of [-1,1])box(x+d*3-1,y,2,2,night);
      box(x-2,y+4,4,1,'#633b36');
    }
    function glove(x,y){
      box(x-4,y-3,9,7,night);box(x-3,y-2,7,5,white);box(x-3,y+2,7,1,'#98c4ba');
    }
    if(!dive){
      const lean=us&&!k&&p.turn?(p.turn.lean-1)*4:0,x=210+lean;
      oval(210,127,28,3,'#1435399e');
      for(const d of [-1,1]){
        limb(210+d*5,102,210+d*10,112,7,shadow);
        limb(210+d*10,112,210+d*13,123,6,kit);
        box(206+d*14,123,10,4,night);
        const hand=strike?210+d*6:x+d*25;
        limb(x+d*8,85,x+d*16,94,6,kit);
        limb(x+d*16,94,hand,strike?92:91,6,shadow);
        glove(hand,strike?92:91);
      }
      poly([x-10,81,x+10,81,220,105,201,105],ink);
      poly([x-9,82,x+9,82,218,101,202,101],kit);
      box(201,101,19,7,night);box(x-7,90,14,2,shadow);box(x+3,85,4,3,cream);
      head(x,75);
      if(strike){glove(x-6,92);glove(x+6,92)}
    }else{
      const X=d=>210+(d-65+65*reach)*dive;
      oval(X(49),124,44,4,'#14353988');
      for(const d of [-1,1]){
        limb(X(43),102,X(27),104+d*4,8,night);
        limb(X(27),104+d*4,X(12),99+d*10,6,kit);
        box(X(10)-3,96+d*10,6,9,ink);
        limb(X(59),93,X(78),86+d*5,7,kit);
        limb(X(78),86+d*5,X(94),83+d*4,6,shadow);
        glove(X(94),83+d*4);
      }
      limb(X(43),102,X(60),92,15,kit);
      limb(X(39),104,X(45),101,13,night);head(X(68),87);
    }
    // The taker is seen from behind. Keep shirt numbers and faces consistent
    // with the XI, even if a substitute is taking the decisive kick.
    const id=us?(snapshot?.face??s.players[index].face):20+m.opp+numbers[(n-1)%numbers.length],skin=skins[id%6],hair=hairs[id%5];
    const shirt=us?gold:away,shorts=us?night:trim;
    const x=Math.round(142+35*run),y=Math.round(201-14*run);
    oval(x+7,y,42,6,'#133d3e80');
    for(const d of [-1,1]){
      const stride=Math.round(7*Math.sin(run*Math.PI*3));
      const foot=strike&&d===1?x+31:x+d*(13+stride),fy=strike&&d===1?y-24:y-Math.max(0,stride*d);
      limb(x+d*7,y-30,x+d*10,y-19,10,skin);
      limb(x+d*10,y-19,foot,fy-4,9,white);
      box(foot-4,fy-4,12,5,ink);box(foot-3,fy,10,1,'#83979e');
      box(x+d*10-4,y-19,9,3,shirt);
      const elbow=x+d*(strike?24:19),hand=x+d*(strike?32:22);
      limb(x+d*13,y-59,elbow,y-45,11,shirt);
      limb(elbow,y-45,hand,y-(strike?49:33),7,skin);
    }
    box(x-15,y-42,31,15,ink);box(x-13,y-41,27,12,shorts);
    box(x-1,y-32,3,6,'#234941');
    poly([x-17,y-62,x-7,y-67,x+8,y-67,x+17,y-62,x+15,y-40,x-15,y-40],ink);
    poly([x-16,y-61,x-6,y-66,x+7,y-66,x+16,y-61,x+13,y-41,x-13,y-41],shirt);
    box(x-13,y-44,27,3,'#60234134');box(x-14,y-60,3,16,'#4124443b');
    box(x-5,y-67,11,4,skin);box(x-9,y-82,19,16,ink);box(x-10,y-76,21,8,skin);
    box(x-8,y-82,17,14,hair);box(x-6,y-84,13,3,hair);box(x-7,y-69,15,3,hair);
    if(id%3===0)box(x+3,y-86,6,5,hair);
    const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
    const num=String(us?index+1:numbers[(n-1)%numbers.length]);
    [...num].forEach((digit,i)=>{
      for(let row=0;row<5;row++)for(let col=0;col<3;col++){
        if(+digits[digit][row]&(4>>col))box(x+1-num.length*4+i*8+col*2,y-58+row*2,2,2,ink);
      }
    });
    let bx=210,by=178;
    if(flight){
      const side=k.shot-1,miss=k.result==='wide',saved=k.result==='saved';
      bx+=side*(miss?147:saved?96:108);
      by=k.result==='over'?27:saved?(side?83:92):k.shot===k.dive?58:104;
      for(let j=1;j<25*flight;j++){
        const t=j/25;
        const tx=210+(bx-210)*t,ty=178+(by-178)*t-Math.sin(t*Math.PI)*13;
        box(tx,ty,j>16?3:2,2,j>16?'#ffebaca1':'#fff4d860');
      }
      bx=Math.round(210+(bx-210)*flight);
      by=Math.round(178+(by-178)*flight-Math.sin(flight*Math.PI)*13);
      glow(bx,by,14,'#ffdc7290');
    }else oval(bx+1,by+6,10,2,'#152c30bc');
    const r=Math.round(7-2*flight);
    oval(bx,by,r,r,ink);oval(bx,by,r-1,r-1,white);
    box(bx-1,by-1,3,3,night);box(bx-r+1,by,2,3,night);
    box(bx+1,by-r+1,3,2,night);box(bx+2,by+r-4,2,2,night);
    for(const [x,base] of drops){
      const y=(base+time*125)%210;line(x,y,x-1,y+3,'#daefff50');
    }
    };
  }
  return {start,render,act,paint,scene,story};
})();
