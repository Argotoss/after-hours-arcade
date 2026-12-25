'use strict';
// A postcard on the rail, a headline on Mill Street and the picture outside the
// ground all refer to the same stored match, even years after its players retire.
const CupStories=(()=>{
  function lead(t){
    const opp=club(t.opp);
    const venue=F.grounds[t.atHome?0:t.opp];
    const down=t.level-t.homeLevel;
    const context=down===2?'Two divisions separated them at kick-off. ':down===1?
      'One division separated them at kick-off. ':t.gap>=7?'The visitors to the betting shop all fancied '+opp+'. ':'';
    const name=t.hero||'The Rooks';
    const hero=t.hero?.split(' ').at(-1)||'Rookfield';
    const goal=t.clip;
    const title=t.champions?('Silver for the Rooks!'):t.upset&&t.pens?'Eleven yards to immortality':
      t.upset&&t.behind?opp+' let the little club off the hook':
      t.upset?(t.atHome?'Giant killers at the Lane':'The little end makes the bigger noise'):
      t.win&&t.behind?'Rooks turn it round':t.win&&goal?.min>=85?hero+' leaves it late':
      t.win&&t.pens?hero+' holds a nerve':t.win?'Rooks through to the '+Cup.names[t.round+1].toLowerCase():
      t.pens?'One kick from home':t.round===3?'Silver slips away':'A long walk off the pitch';
    const moment=t.spot?t.spot.caption:!t.pens&&goal?.us&&goal.goal?
      (goal.assist?goal.assist+' found '+goal.by+' in the '+ordinalMinute(goal.min)+' minute. ':'')+
      (goal.combo?'They have been trying that short corner on a patch of cinders behind the stand. It came off when it mattered.':
       goal.corner!=null?'The corner routine came straight off the training pitch.':
       goal.route==='wide'?'The ball came in from the wing. One end of the ground saw it go in before the other did.':
       goal.route==='direct'?'The ball went over the last defender. For a second there wasn’t a sound from the crowd.':
       'Three short passes undid a whole afternoon’s work on the tactics board.'):
      (t.pens?'It went all the way to penalties.':'The teams kept running until the lines had worn off the grass.');
    let last;
    if(t.champions)last='At the front of the bus, '+name+' held the cup out of the window. Every street asked for another lap.';
    else if(t.upset)last=t.atHome?'The tea hut has put tomorrow’s opening back an hour. Nobody wants to go home, least of all the '+t.crowd+' who can say they were there.':
      'The return coach stopped at every bridge. People were up there in their nightclothes, waving anything amber.';
    else if(t.win)last='The team bus has another pencilled date in its windscreen. The next tie is the '+Cup.names[t.round+1].toLowerCase()+'.';
    else if(t.round===3)last='They walked past the cup to collect their medals. Every hand along the barrier reached out to them.';
    else last='Long after the players had come off, a pocket of amber was still singing at '+venue+'.';
    return {title,story:context+moment,extra:last,line:'Rookfield '+Cup.score(t)+' '+opp,
      label:'County Cup · '+Cup.names[t.round]};
  }
  function ordinalMinute(n){
    return n+((n%100>=11&&n%100<=13)?'th':({1:'st',2:'nd',3:'rd'}[n%10]||'th'));
  }
  function voice(t){
    const age=t.season+7;
    const surname=t.hero?.split(' ').at(-1);
    if(age<=10){
      if(t.champions)return '“I can see the clock tower upside down in the cup.”';
      if(t.upset)return '“Dad said we’d need a miracle. I wrote '+(surname||'Rooks')+' on the back of my ticket instead.”';
      if(t.win)return '“I counted the goals on my gloves. Then I couldn’t clap.”';
      return '“I saved a bit of my scarf for their smallest fan. They were crying too.”';
    }
    if(age<=14)return t.win?'“I’ve done a drawing of '+(surname||'the team')+' for the front page. The printer’s out of yellow.”':
      '“I stuck the ticket in my book. Bad days get a page too.”';
    if(age<18)return t.win?'“I tried to stay sensible on the radio. You can hear me standing on the desk.”':
      '“The editor said to cut the last thirty seconds. I kept the singing.”';
    return t.win?'“We’ll try that on Sunday with the juniors. Half of them have already asked for that shirt.”':
      '“The little ones watched the team walk back to thank us. That’s the bit I’ll teach them.”';
  }
  function quote(t){
    return `<aside class="cup-quote">${face(73,t.season+7)}<div><small>Pip · Age ${t.season+7}</small><p>${voice(t)}</p></div></aside>`;
  }
  function postcard(t,i){
    if(!t)return '';
    const news=lead(t);
    return `<div class="cup-print">
      <div class="print-head"><b>Rookfield Gazette</b><span>Special edition · S${t.season}</span></div>
      <h3>${news.title}</h3><canvas data-postcard="${i}" role="img" aria-label="${t.win?'Supporters greet the team bus on Mill Street':'The team thank the travelling supporters'}"></canvas>
      <div class="print-score">${news.line} · ${F.grounds[t.atHome?0:t.opp]}</div>
      <p>${news.story} ${news.extra}</p>
      ${quote(t)}
    </div>`;
  }
  function draw(canvas,t,stitch){
    if(!t)return;
    const seed=17+t.season*50+t.opp*99+t.round*3;
    const {box,oval,line,poly,c,dot,rnd,glow}=Art.pen(canvas,384,132,seed);
    const night='#172437',amber='#ffbf37',cream='#ffe8b7',brick='#9a5142';
    const rival='#'+F.clubs[t.opp][1];
    const skies=t.win?['#57517f','#e78061','#ffc45c']:['#343959','#6c7188','#c8847c'];
    const sky=c.createLinearGradient(0,0,0,73);
    skies.forEach((v,i)=>sky.addColorStop(i/2,v));box(0,0,384,132,sky);
    oval(280,40,19,19,t.win?'#ffe9a7':'#ceaca0');
    for(let i=0;i<55;i++)box(rnd(384),rnd(54),6+rnd(45),1+rnd(2),'#fbcea231');
    for(let i=0;i<34;i++){
      const x=i*12,y=36+rnd(23);box(x,y,13,35,'#684559');
      box(x+3,y-6,3,9,'#684559');box(x+7,y+3,2,4,amber);
    }
    // Mill clock and rows of terraces lit up behind the coach.
    box(110,22,22,56,night);poly([106,23,121,5,136,23],night);box(120,1,2,9,night);
    box(113,24,16,45,brick);oval(121,32,7,7,cream);line(121,32,121,27,night);
    line(121,32,125,34,night);box(116,44,3,11,night);box(123,44,3,11,night);
    function house(x,w,y,shop){
      box(x,y,w,97-y,night);box(x+2,y+2,w-4,88-y,brick);
      box(x+w-14,y-11,6,13,night);box(x+w-16,y-12,10,3,night);
      poly([x-3,y+1,x+6,y-9,x+w-5,y-9,x+w+3,y+1],night);
      line(x+6,y-9,x+w-5,y-9,'#ed9161');
      for(let xx=x+5;xx<x+w-7;xx+=11){
        box(xx-1,y+5,9,14,night);box(xx,y+6,7,12,rnd(4)?'#f2a456':'#5b4359');
        box(xx+3,y+6,1,12,night);box(xx,y+9,7,1,night);
        if(!rnd(3)){box(xx-1,y+17,10,5,amber);box(xx-1,y+20,10,1,night)}
      }
      box(x+1,64,w-2,24,night);box(x+3,66,w-6,10,cream);
      c.fillStyle=night;c.font='bold 7px monospace';c.textAlign='center';c.fillText(shop,x+w/2,74,w-8);
      for(let i=x+3;i<x+w-5;i+=6)box(i,78,5,11,'#cc794c');
    }
    house(-7,60,21,'SUN INN');house(54,48,33,'CHIPPY');
    house(294,48,39,'POST');house(343,49,22,'BAKERY');
    for(let i=0;i<2;i++){
      const x=i?311:81;
      box(x,19,2,77,night);box(x-3,13,8,9,night);box(x-2,14,6,6,cream);
      glow(x,17,28,'#ffd6789e');
    }
    // Two swags of bunting, in the colours of both clubs.
    for(let i=0;i<40;i++){
      const x=10*i,dy=Math.round(Math.abs(Math.sin(i*.155))*17);
      line(x,2+dy,x+10,2+Math.round(Math.abs(Math.sin((i+1)*.155))*17),night);
      poly([x,3+dy,x+8,3+dy,x+3,10+dy],i%4===0?rival:i%2?amber:cream);
    }
    box(0,89,384,43,'#3e3648');box(0,94,384,1,'#a46b55');
    for(let i=0;i<120;i++)box(rnd(384),93+rnd(39),rnd(14)+1,1,'#ffb66238');
    const skin=['#f1ae72','#985f46','#edbc8c','#ab623a','#704337'];
    function fan(x,y,kit,up,big=0){
      const k=skin[rnd(skin.length)],r=big?4:3;
      oval(x,y+7+big,5+big,6+big,kit);box(x-r,y-r,2*r+1,2*r+1,k);
      box(x-r-1,y-r-1,2*r+3,3,rnd(5)?night:amber);dot(x+2,y,night);
      if(up){
        for(const sig of [-1,1]){
          line(x+sig*3,y+6,x+sig*7,y-5,kit,2);box(x+sig*7,y-6,2,2,k);
        }
        box(x-8,y-9,19,3,amber);box(x-5,y-9,3,3,night);box(x+5,y-9,3,3,night);
      }
    }
    for(let i=0;i<66;i++)fan(i*6,84+rnd(8),rnd(2)?night:amber,!!rnd(3));
    // Open-top bus, brass wheel hubs and a registration plate made from the score.
    oval(195,110,114,6,'#141c2c');
    for(const x of [126,257]){oval(x,103,10,11,night);oval(x,103,6,7,'#735358');oval(x,103,3,3,cream)}
    box(91,59,206,43,night);box(93,61,201,38,amber);box(97,76,192,15,night);
    for(let x=100;x<284;x+=16){box(x,78,13,11,'#4e5565');box(x,78,2,11,'#a08974')}
    box(93,93,202,4,'#a95831');box(96,96,10,3,cream);box(285,91,9,5,'#fb7357');
    box(92,53,205,4,night);
    for(let x=94;x<=293;x+=12)box(x,55,2,8,night);
    const text=t.champions?'COUNTY CUP WINNERS':t.upset?'GIANT KILLERS':t.win?'UP THE ROOKS':'THANK YOU, ROOKS';
    c.textAlign='center';c.fillStyle=night;c.font='bold 11px monospace';c.fillText(text,196,72);
    for(let i=0;i<12;i++){
      const x=103+i*16;if(Math.abs(x-191)<14)continue;
      fan(x,49-rnd(4),i===0?'#e26f63':amber,t.win&&i%3===0);
    }
    fan(191,43,amber,false,2);box(185,48,14,3,night);
    if(t.champions){
      line(185,48,181,31,amber,3);line(197,48,201,31,amber,3);
      box(183,22,18,3,cream);box(185,24,14,7,'#bbc7ca');box(188,30,8,2,'#efe5c5');
      box(190,31,4,4,cream);box(186,34,12,2,night);box(188,25,2,5,'#ffffff');
      line(183,24,182,30,cream,2);line(200,24,201,30,cream,2);
    }else{
      line(195,48,201,36,amber,3);box(201,35,3,3,cream);
      box(202,23,1,15,night);box(203,23,22,11,amber);box(203,27,22,3,night);
    }
    const score=t.pens?t.pens.join('-')+' P':t.us+'-'+t.them;
    box(178,93,28,8,cream);c.font='bold 7px monospace';c.fillStyle=night;c.fillText(score,192,100,26);
    for(let row=0;row<2;row++)for(let i=0;i<39;i++){
      const x=i*10+rnd(4),y=112+row*13+rnd(6);
      if(x>125&&x<255&&!row)continue;
      fan(x,y,[night,amber,brick,'#3e455d'][rnd(4)],t.win&&rnd(4)===1,1);
    }
    // As the seasons pass Pip leaves the milk crate behind.
    const child=t.season<6;
    if(child){box(62,115,14,11,night);box(63,116,12,4,'#b46639');box(63,121,12,3,brick)}
    fan(69,child?102:107,amber,true,child?0:1);
    if(stitch?.choice==='march'||stitch?.choice==='parade'){
      line(29,78,29,116,night,2);box(31,78,32,17,amber);box(31,84,32,5,night);
      box(28,78,1,35,cream);
    }
    if(stitch?.choice==='kids'){
      for(let i=0;i<4;i++)fan(142+15*i,114,amber,!!(i%2));
    }
    const confetti=t.win?(t.upset||t.champions?135:68):0;
    for(let i=0;i<confetti;i++)box(rnd(384),rnd(120),1+rnd(2),2,[rival,cream,amber][rnd(3)]);
    if(t.rain)for(let i=0;i<225;i++){
      const x=rnd(384),y=rnd(132);line(x,y,x-1,y+3,'#d7e8ee6b');
    }
  }
  function paint(){
    document.querySelectorAll('canvas[data-postcard]').forEach(canvas=>{
      const t=s.cupHistory[Number(canvas.dataset.postcard)];
      if(t)draw(canvas,t,s.cupTown.stitches[t.season+'-'+t.round]);
    });
  }
  return {lead,quote,postcard,paint};
})();

