'use strict';
// A programme photograph uses the actual match squad. Its names, faces, ages
// and contributions are a snapshot. Only the "today" line reads the live squad.
const TeamPhoto=(()=>{
  const W=476,H=218;
  const shirts=['#f3b532','#d79422','#ffda5c'],night='#142139',paper='#fff2d6';
  const skins=['#d79469','#9b5743','#e5a377','#af674b','#f2b989','#804534'];
  function snapshot(s,m){
    const changes=m.changes||[];
    return m.played.map((id,i)=>{
      const p=s.players.find(player=>player.id===id);
      const on=changes.find(x=>x.on===id),off=changes.find(x=>x.off===id);
      const goals=m.events.filter(e=>e.us&&e.goal&&e.by===p.name).map(e=>e.min).reverse();
      const assists=m.events.filter(e=>e.us&&e.goal&&e.assist===p.name).length;
      const kicks=m.pens?.kicks.filter(k=>k.us&&k.goal&&s.players[k.index]?.id===id).length||0;
      const saves=m.pens&&s.players[0]?.id===id?m.pens.kicks.filter(k=>!k.us&&k.result==='saved').length:0;
      return {id,name:p.name,face:p.face,age:p.age,role:p.role,rating:p.rating,
        starter:i<11,on:on?.min??(i<11?0:null),off:off?.min??null,goals,assists,kicks,saves};
    });
  }
  function places(t){
    const rear=Math.ceil(t.photo.length/2);
    return t.photo.map((p,i)=>{
      const back=i<rear,index=back?i:i-rear,count=back?rear:t.photo.length-rear;
      const space=back?53:55;
      const x=Math.round(W/2+(index-(count-1)/2)*space);
      const y=back?72+(p.face%5)-2:124+(p.face%3)-1;
      return {x,y,back};
    });
  }
  function terrace(p,t){
    const {box,oval,line,glow,c,rnd,poly}=p;
    const accent='#'+F.clubs[t.opp][1];
    const sky=c.createLinearGradient(0,0,0,120);
    const colours=t.rain?['#172138','#3f5076','#979bac']:['#1b2045','#735576','#ee9462'];
    colours.forEach((v,i)=>sky.addColorStop(i/2,v));
    box(0,0,W,H,sky);
    for(let i=0;i<75;i++)box(rnd(W),rnd(61),2+rnd(41),1+rnd(2),i%3?'#dda5841c':'#100f362d');
    for(let i=0;i<34;i++){
      const x=i*15,y=50+rnd(17);
      box(x,y,16,56,'#332940');box(x+6,y-6,4,8,'#332940');
      poly([x-1,y,x+7,y-7,x+16,y],'#332940');
      if(!rnd(3))box(x+3,y+1,3,4,'#e6985a');
    }
    for(const x of [30,446]){
      for(let j=25;j<79;j+=7){
        line(x-4,j,x+4,j+7,night);line(x+4,j,x-4,j+7,night);
      }
      box(x-5,20,2,61,night);box(x+4,20,2,61,night);
      box(x-20,7,41,20,night);
      for(let i=0;i<7;i++)for(let j=0;j<3;j++){
        box(x-17+i*5,9+j*5,4,4,'#ffb566');box(x-17+i*5,9+j*5,4,3,paper);
      }
      glow(x,17,50,'#ffe293b7');
    }
    box(0,72,W,64,night);
    for(let row=0;row<8;row++){
      for(let j=0;j<96;j++){
        const x=5*j+rnd(3),y=72+row*6+rnd(3);
        box(x,y,3,3,skins[rnd(skins.length)]);
        box(x-1,y+3,5,4,[night,'#51405c',accent,shirts[0],shirts[0],'#aa5459'][rnd(6)]);
        if(!rnd(12))box(x-3,y-1,9,2,shirts[2]);
      }
    }
    for(let i=0;i<10;i++)box(i*53,71,3,49,night);
    poly([0,61,65,57,88,62,388,62,418,56,476,62,476,69,0,69],night);
    for(let i=0;i<W;i+=9)box(i,63,5,3,'#574453');
    const words=(text,x,y,colour,size=9,max=256)=>{
      c.font='900 '+size+'px monospace';c.textAlign='center';c.fillStyle=colour;c.fillText(text,x,y,max);
    };
    box(99,16,278,33,'#161c30');box(101,18,274,29,shirts[0]);box(103,20,270,25,night);
    const headline=t.champions?'COUNTY CUP WINNERS':t.upset?'GIANT KILLERS':F.grounds[t.atHome?0:t.opp].toUpperCase();
    words(headline,238,32,paper,12);
    words('ROOKFIELD  '+Cup.score(t)+'  '+club(t.opp).toUpperCase(),238,42,shirts[2],8);
    for(const side of [0,1]){
      const x=side?395:81;
      box(x,17,2,47,night);box(x+1,18,1,39,paper);
      for(let j=0;j<25;j++){
        const y=22+Math.round(Math.sin(j*.32)*1.5);
        box(x+(side?2+j:-1-j),y,1,13,side?accent:shirts[0]);
        box(x+(side?2+j:-1-j),y+5,1,3,night);
      }
    }
    box(0,117,W,18,'#111f2e');box(0,118,W,2,'#ac9475');
    for(let i=1;i<478;i+=32)box(i,121,31,9,i%3?shirts[0]:accent);
    box(0,134,W,84,'#397457');
    for(let i=0;i<12;i+=2){
      const x=i*40;
      poly([x,134,x+40,134,x+40+(x-190)*.17,H,x+(x-238)*.17,H],'#44825c');
    }
    for(let i=0;i<1150;i++)box(rnd(W),134+rnd(84),1+rnd(4),1,rnd(2)?'#2a4d422e':'#fde09921');
    if(t.rain)for(let i=0;i<295;i++){
      const x=rnd(W),y=rnd(H);line(x,y,x-1,y+4,'#d7e8ee5b');
    }
    if(t.win)for(let i=0;i<150;i++){
      const x=rnd(W),y=rnd(H);
      if(y<55&&x>94&&x<383)continue;
      box(x,y,1+rnd(3),1+rnd(2),[accent,...shirts,paper][rnd(5)]);
    }
  }
  function portrait(p,t,player,i,place,head){
    const {box,oval,poly,line,c}=p;
    const {x,y,back}=place;
    const skin=skins[player.face%skins.length],hero=t.heroId===player.id;
    const [main,shadow,lit]=player.role==='G'?['#e66558','#bb434e','#fd9972']:!player.starter?
      ['#314a66','#25334e','#57819c']:shirts;
    const knee=y+(back?61:47),foot=y+(back?86:64);
    oval(x,foot+2,24,4,'#18262d8c');
    for(const d of [-1,1]){
      const kx=x+d*(back?9:15);
      line(x+d*5-4,y+43,kx-4,knee,skin,9);
      line(kx-4,knee+6,kx-4,foot-5,paper,9);
      box(kx-4,knee+5,9,3,main);
      box(kx-5,foot-1,12,5,night);box(kx-4,foot,8,1,'#707282');
      line(x+d*11-4,y+16,x+d*18-4,y+26,main,9);
      line(x+d*18-3,y+28,kx-3,back?y+42:knee,skin,7);
      box(kx-3,back?y+44:knee+1,6,6,skin);
    }
    box(x-13,y+35,27,13,night);box(x-1,y+43,3,7,'#2e3b4e');
    poly([x-16,y+13,x-8,y+8,x+9,y+8,x+17,y+14,x+12,y+38,x-12,y+38],night);
    poly([x-15,y+14,x-7,y+9,x+8,y+9,x+16,y+14,x+11,y+37,x-11,y+37],main);
    box(x-11,y+33,23,4,shadow);box(x-10,y+13,3,19,lit);
    box(x-4,y+8,9,7,skin);box(x-3,y+14,7,2,night);
    box(x+5,y+17,5,6,night);box(x+6,y+18,3,3,paper);
    if(hero){
      box(x-18,y+20,8,4,paper);box(x-18,y+21,8,2,'#ce4941');
    }
    c.fillStyle=player.starter?night:paper;
    c.font='900 9px monospace';c.textAlign='center';c.fillText(String(i+1),x,y+30);
    Art.face(head,player.face,player.age,true);
    c.drawImage(head,4,2,24,24,x-12,y-12,24,24);
  }
  function draw(canvas,t,layout){
    const p=Art.pen(canvas,W,H,t.opp*31+t.season*109+t.round);
    const {box,oval,line,c}=p;
    terrace(p,t);
    const head=document.createElement('canvas');
    t.photo.forEach((player,i)=>portrait(p,t,player,i,layout[i],head));
    // The match ball sits on a folded scarf. A win in the final earns silver.
    box(148,200,179,9,night);box(148,201,179,5,shirts[0]);
    for(let i=0;i<10;i++)box(150+19*i,200,5,9,night);
    for(let i=0;i<4;i++){box(143,201+i*2,5,1,paper);box(327,201+i*2,5,1,paper)}
    if(t.champions){
      for(const d of [-1,1]){
        line(238+d*10,170,238+d*17,170,paper,3);
        line(238+d*17,170,238+d*16,180,'#b1b8c5',3);
        line(238+d*17,180,238+d*6,186,paper,2);
      }
      box(226,168,26,4,paper);box(228,172,22,10,'#b7c3d6');box(230,181,18,5,paper);
      box(232,173,3,10,paper);box(235,185,8,11,'#899cac');box(238,186,3,9,paper);
      box(226,195,26,6,night);box(228,196,22,2,'#ffbe35');
    }else{
      oval(238,194,10,10,night);oval(238,194,9,9,paper);
      box(235,191,6,6,night);box(237,185,4,2,night);box(228,194,3,3,night);box(244,192,3,3,night);
      box(240,200,4,2,night);
    }
    c.textAlign='left';c.fillStyle=paper;c.font='bold 8px monospace';c.fillText('S'+t.season+'  W'+t.week,9,209);
    c.textAlign='right';c.fillText(t.initialShape||'RFC',467,209);
  }

  function person(t,i){
    const player=t.photo[i],now=s.players.find(p=>p.id===player.id);
    const match=[F.roles[player.role],player.age+' years old',player.rating+' rating'];
    const notes=[player.starter?'Started':player.on===null?'Substitute':'On '+player.on+'′'];
    if(player.off!==null)notes.push('Off '+player.off+'′');
    if(player.goals.length)notes.push('Scored '+player.goals.join('′, ')+'′');
    if(player.assists)notes.push(player.assists+(player.assists===1?' assist':' assists'));
    if(player.kicks)notes.push(player.kicks+' shootout goal'+(player.kicks===1?'':'s'));
    if(player.saves)notes.push(player.saves+' penalties saved');
    if(t.heroId===player.id&&t.win)notes.push('Player of the night');
    const today=now?'Still a Rook · '+now.apps+' appearances · '+now.goals+' goals':'Left the club · '+player.name.split(' ').at(-1)+' stays in the photograph.';
    return `<div><small>No. ${i+1} · ${match.join(' · ')}</small><h3>${player.name}</h3>
      <p>${notes.join(' · ')}</p><p class="photo-today">${today}</p></div>`;
  }
  function select(index,focus=false){
    const frame=$('team-frame');
    if(!frame)return;
    const t=s.cupHistory[Number(frame.dataset.tie)];
    if(!t?.photo?.[index])return;
    frame.dataset.person=index;
    frame.querySelectorAll('button').forEach((el,i)=>{
      el.setAttribute('aria-pressed',String(i===index));
      el.tabIndex=i===index?0:-1;
      if(focus&&i===index)el.focus({preventScroll:true});
    });
    $('photo-person').innerHTML=person(t,index);
  }
  function move(direction){
    const frame=$('team-frame');
    if(!frame)return;
    const n=frame.querySelectorAll('button').length;
    select((Number(frame.dataset.person)+direction+n)%n,true);
  }
  function open(index){
    const t=s.cupHistory[index];
    if(!t?.photo?.length)return;
    const layout=places(t);
    const star=Math.max(0,t.photo.findIndex(p=>p.id===t.heroId));
    const label='Season '+t.season+' · '+Cup.names[t.round]+' · '+F.grounds[t.atHome?0:t.opp];
    dialog('The team photograph',`<section class="team-sheet">
      <small>${label}</small>
      <h3>Rookfield ${Cup.score(t)} ${club(t.opp)}</h3>
      <div id="team-frame" data-tie="${index}" role="group" aria-label="Select a player using the arrow keys">
        <canvas id="photo-print" role="img" aria-label="The Rookfield squad on the pitch after the match"></canvas>
        ${layout.map(({x,y},i)=>`<button class="photo-pick" data-act="portrait:${i}" aria-label="${t.photo[i].name}" title="${t.photo[i].name}" aria-controls="photo-person"
          style="left:${x/W*100}%;top:${(y+10)/H*100}%"></button>`).join('')}
      </div>
      <p class="photo-hint">Pick a shirt or use ← and → to meet the players.</p>
      <div class="photo-browse">${btn('photo-prev','←','photo-arrow')}<div role="status" id="photo-person"></div>${btn('photo-next','→','photo-arrow')}</div>
      <details class="photo-list"><summary>Team sheet · ${t.photo.length} players</summary>
      ${t.photo.map((p,i)=>`<button data-act="portrait:${i}"><span>${i+1}. ${p.name}</span><b>${p.starter?'XI':'Sub'} · ${F.roles[p.role]}</b></button>`).join('')}</details>
    </section>`);
    draw($('photo-print'),t,layout);
    select(star,true);
  }
  function act(action,index){
    if(action==='photo')open(index);
    else if(action==='portrait')select(index,true);
    else if(action==='photo-prev')move(-1);
    else if(action==='photo-next')move(1);
    else return false;
    return true;
  }
  return {snapshot,act,move};
})();

