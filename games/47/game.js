(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const c = $('stage').getContext('2d', {alpha:false});
  const X = x => 200 + x * 80;
  const narrow = matchMedia('(max-width: 560px) and (orientation: portrait)');
  const Y = y => 321 + (y+1)*(narrow.matches ? 119 : 73);
  const inset = () => narrow.matches ? 64 : 0;
  const at = (items,x,y) => items.find(p => p.x === x && p.y === y);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = ['', '#ff526e', '#53f6a4', '#ffdc56', '#54b5ff', '#ed7dff', '#61f8ff', '#fff9e8'];
  const names = ['', 'red', 'green', 'gold', 'blue', 'violet', 'cyan', 'white'];
  // Each route lists a source, its bends, then a mixer or screen lens.
  // Routes starting at a mixer describe the output path through the same board.
  const reels = [
    {
      title:'Moon Ferry', guide:'Tap the silver mirror to turn the red beam up into the matching lens.',
      verse:'The last ferry carries the moon across the bay.',
      paths:[[1,[-1,3],[5,3],[5,-1]]], flipped:[0]
    },
    {
      title:'Clockwork Orchard', guide:'Light both lenses at once. Beams can cross without mixing.',
      verse:'At midnight, the orchard winds itself for spring.',
      paths:[[1,[-1,3],[7,3],[7,1],[3,1],[3,-1]], [4,[11,4],[5,4],[5,0],[9,0],[9,-1]]],
      flipped:[0,1,3,5]
    },
    {
      title:'The Glass Sea', guide:'Aim red and blue into the diamond. It sends violet light straight up.',
      verse:'A whale slips through the silver skin of the sea.',
      paths:[[1,[-1,3],[2,3],[2,1],[5,1]], [4,[11,4],[8,4],[8,1],[5,1]], [5,[5,1],[5,-1]]],
      prisms:[[5,1,5]], flipped:[0,1,3]
    },
    {
      title:'City of Kites', guide:'Mix green and blue for cyan. Turn the mixed beam toward its lens, too.',
      verse:'For one bright hour the rooftops learn to fly.',
      paths:[[2,[-1,4],[7,4],[7,2],[4,2]], [4,[11,3],[2,3],[2,2],[4,2]],
             [1,[10,5],[10,1],[8,1],[8,-1]], [6,[4,2],[4,0],[1,0],[1,-1]]],
      prisms:[[4,2,6]], flipped:[0,1,2,5,6,7], spares:[[6,0,true],[0,2,false]]
    },
    {
      title:'The Sleeping Mountain', guide:'Each diamond needs red. Add green for gold and blue for violet.',
      verse:'The mountain unfolds its wings in the morning sun.',
      paths:[[1,[-1,3],[1,3],[1,1],[3,1]], [2,[8,5],[8,4],[5,4],[5,1],[3,1]],
             [4,[11,4],[10,4],[10,2],[7,2]], [1,[6,5],[6,3],[7,3],[7,2]],
             [3,[3,1],[3,-1]], [5,[7,2],[7,0],[9,0],[9,-1]]],
      prisms:[[3,1,3],[7,2,5]], flipped:[0,1,2,4,5,6,8,9], spares:[[3,3,false],[1,0,true],[10,0,false]]
    },
    {
      title:'A Sky Full of Doors', guide:'Make violet in the lower diamond. Mix it with green in the upper one to make white.',
      verse:'When the screen goes dark, the last door stays open.',
      paths:[[1,[-1,4],[1,4],[1,3],[3,3]], [4,[11,4],[9,4],[9,3],[3,3]],
             [2,[5,5],[5,2],[10,2],[10,1],[7,1]], [5,[3,3],[3,1],[7,1]], [7,[7,1],[7,0],[4,0],[4,-1]]],
      prisms:[[3,3,5],[7,1,7]], flipped:[0,1,2,3,4,6,7,8,9],
      spares:[[1,1,true],[3,0,false],[9,0,true],[8,4,true],[2,2,false]]
    }
  ];
  const bg = document.createElement('canvas');
  bg.width=1200; bg.height=820;
  window.drawTheatre(bg.getContext('2d'));
  let n=0, board, history, completed=0, wonAt=null, showing=false, hint=null, audio, sound=true, lastFrame=-100;
  const tones = [261.63,293.66,329.63,392,440,523.25];

  function unlockAudio(){
    if(!sound) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if(Audio && !audio) audio = new Audio();
      if(audio && audio.state==='suspended') audio.resume().catch(()=>{});
    } catch { audio=null; }
  }
  function note(hz, delay=0, duration=.24, volume=.035, waveform='sine'){
    if(!sound || !audio) return;
    const start=audio.currentTime+delay, osc=audio.createOscillator(), amp=audio.createGain();
    osc.type=waveform; osc.frequency.value=hz;
    amp.gain.setValueAtTime(.0001,start);
    amp.gain.exponentialRampToValueAtTime(volume,start+.012);
    amp.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(amp);amp.connect(audio.destination);
    osc.start(start);osc.stop(start+duration+.01);
  }
  function fanfare(){
    const base=tones[n];
    const tune = n===5 ? [.5,.75,1,1.25,1.5,2,2.5,3] : [.5,1,1.25,1.5,2];
    tune.forEach((v,i)=>{note(base*v,.09+i*.16,1.65,.042);note(base*v*2,.1+i*.16,1,.009)});
    note(base*.5,.22,2.65,.032,'triangle');
  }
  function toggleSound(){
    sound=!sound;
    if(sound){unlockAudio();note(659)} else if(audio){ audio.close().catch(()=>{}); audio=null; }
    const label=(sound?'Mute':'Enable')+' sound';
    $('sound').querySelector('use').setAttribute('href',sound?'#volume':'#muted');
    $('sound').setAttribute('aria-label',label);$('sound').title=label+' (M)';
  }
  function progress(){
    $('reels').replaceChildren();
    $('reels').setAttribute('aria-label',(n+Number(wonAt!==null))+' of 6 reels restored');
    reels.forEach((r,i)=>{
      const pip=document.createElement('span');
      pip.className=i<n || (n===i && wonAt!==null) ? 'done' : i===n?'current':'';
      pip.title=r.title;$('reels').append(pip);
    });
  }
  function addMirror(x,y,answer,spare=false){
    const i=board.mirrors.length;
    const slash=reels[n].flipped.includes(i)?!answer:answer;
    const b=document.createElement('button');
    b.type='button';
    const m={x,y,answer,slash,spare,b,i,turned:-500,from:slash?-1:1,hit:0};
    b.onclick=()=>turn(m);
    $('controls').append(b); board.mirrors.push(m);
  }
  function setup(){
    const film=reels[n];
    wonAt=null;showing=false;hint=null;history=[];
    board={mirrors:[],sources:[],goals:[],mix:[],rays:[],tips:[],palette,X,Y};
    $('payoff').hidden=true;$('tools').hidden=false;$('tally').hidden=true;
    $('controls').replaceChildren();
    $('name').textContent=film.title;$('number').textContent='Reel 0'+(n+1)+' / 06';
    $('guide').textContent=film.guide;progress();
    for(const [x,y,color] of film.prisms||[]) board.mix.push({x,y,color});
    for(const [color,...path] of film.paths){
      const [x,y]=path[0];
      if(!at(board.mix,x,y)){
        board.sources.push({x,y,color,dx:Math.sign(path[1][0]-x),dy:Math.sign(path[1][1]-y)});
      }
      for(let i=1;i<path.length-1;i++){
        const [mx,my]=path[i],a=path[i-1],b=path[i+1];
        addMirror(mx,my,(b[0]-a[0])*(b[1]-a[1])<0);
      }
      const [gx,gy]=path[path.length-1];
      if(gy===-1) board.goals.push({x:gx,y:gy,color});
    }
    for(const [x,y,d] of film.spares||[]) addMirror(x,y,d,true);
    layout();
    trace();
  }
  function layout(){
    const canvas=c.canvas;
    const w=1200-2*inset(), h=Y(5)+61;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    for(const {b,x,y} of board.mirrors){
      b.style.left=(X(x)-inset())/w*100+'%';
      b.style.top=Y(y)/h*100+'%';
      b.style.width=(narrow.matches?80:75)/w*100+'%';
    }
    lastFrame=-100;
  }
  narrow.addEventListener('change',layout);
  function trace(){
    const {mix,goals,mirrors,sources}=board;
    const before=goals.map(g=>g.got===g.color);
    for(const p of [...mix,...goals]) p.got=0;
    for(const m of mirrors)m.hit=0;
    const paths=new Map();
    board.tips=[];
    // Follow each primary separately. Coincident paths after a prism add their RGB bits.
    for(const source of sources){
      let {x,y,dx,dy,color}=source, a=x,b=y;
      const seen=new Set();
      for(;;){
        const id=[x,y,dx,dy].join(',');
        if(seen.has(id))break;
        seen.add(id);
        x+=dx;y+=dy;
        const mirror=at(mirrors,x,y), prism=at(mix,x,y), goal=at(goals,x,y);
        const outside=x<0||x>10||y<0||y>4;
        if(!mirror&&!prism&&!outside) continue;
        const key=[a,b,x,y].join(',');
        if(paths.has(key)) paths.get(key).color|=color;
        else paths.set(key,{a,b,x,y,color});
        a=x;b=y;
        if(goal){goal.got|=color;break}
        if(outside){board.tips.push({x,y,color});break}
        if(prism){
          if(dy===1)break;
          prism.got|=color;dx=0;dy=-1;
        }else{
          mirror.hit|=color;
          [dx,dy]=mirror.slash?[-dy,-dx]:[dy,dx];
        }
      }
    }
    board.rays=[...paths.values()];
    for(const m of mirrors){
      const orientation=m.slash?'rising right':'falling right';
      m.b.setAttribute('aria-label','Turn mirror '+(m.i+1)+', row '+(m.y+1)+', column '+(m.x+1)+', '+orientation+(m.hit?', '+names[m.hit]+' beam':''));
    }
    $('undo').disabled=!history.length;
    if(goals.every(g=>g.got===g.color)){
      wonAt=performance.now();progress();fanfare();
      $('tools').hidden=true;$('tally').hidden=false;
      $('tally').textContent=history.length+(history.length===1?' turn':' turns');
      $('controls').replaceChildren();
      $('guide').textContent='The picture is coming to life…';
    }else{
      const partial=mix.find(p=>p.got && p.got!==p.color && (p.got&p.color)===p.got);
      const wrong=goals.find(g=>g.got && g.got!==g.color);
      const lit=goals.filter(g=>g.got===g.color).length;
      if(partial){
        const missing=partial.color & ~partial.got;
        $('guide').textContent='The diamond has '+names[partial.got]+'. Add '+names[missing]+' to make '+names[partial.color]+'.';
      }else if(wrong){
        $('guide').textContent='The '+names[wrong.color]+' lens is receiving '+names[wrong.got]+'. Try a different route.';
      }else if(lit){
        const unlit=goals.find(g=>g.got!==g.color);
        $('guide').textContent='One lens lit. Now bring '+names[unlit.color]+' to the other lens.';
      }
      if(goals.some((g,i)=>!before[i]&&g.got===g.color)){
        note(659,.06,.5);note(988,.18,.65,.025);
      }
    }
  }
  function turn(m,undo=false){
    if(wonAt!==null)return;
    unlockAudio();hint=null;
    m.from=m.slash?-1:1;m.slash=!m.slash;m.turned=performance.now();
    if(!undo)history.push(m);
    $('guide').textContent=reels[n].guide;
    note(undo?330:440,0,.065,.028,'triangle');note(undo?240:760,.042,.09,.019,'triangle');
    trace();
  }
  function undo(){if(wonAt===null&&history.length)turn(history.pop(),true)}
  function showHint(){
    if(wonAt!==null)return;
    const wrong=board.mirrors.filter(m=>!m.spare && m.slash!==m.answer);
    hint=wrong.find(m=>m.hit)||wrong[0];
    if(!hint)return;
    $('guide').textContent='Turn the glowing mirror '+(hint.answer?'so it rises to the right ( / ).':'so it falls to the right ( \\ ).');
    hint.b.focus({preventScroll:true});unlockAudio();note(784,0,.45,.025);
  }
  function reveal(){
    showing=true;
    const end=n===reels.length-1;
    $('now').textContent=end?'All six reels restored':'Reel 0'+(n+1)+' restored';
    $('caption').textContent=end?'The End':reels[n].title;
    $('verse').textContent=reels[n].verse;
    $('next').innerHTML=end?'Play again <span aria-hidden="true">↻</span>':'Next reel <span aria-hidden="true">→</span>';
    $('guide').textContent=end?'The last light is yours to keep.':'The film is awake. Stay for the picture or start the next reel.';
    if(end)$('tally').textContent=(completed+history.length)+' total turns';
    $('payoff').hidden=false;
    if(!$('instructions').open)$('next').focus({preventScroll:true});
  }
  function advance(){
    if(!showing)return;
    completed+=history.length;n=(n+1)%reels.length;if(n===0)completed=0;
    setup();unlockAudio();note(247,0,.13,.025,'triangle');note(370,.085,.24);
  }
  function reset(){
    if(wonAt!==null)return;
    setup();unlockAudio();note(370,0,.18);note(247,.08,.24);
  }
  function selectMirror(e){
    const all=board.mirrors,selected=all.find(m=>m.b===document.activeElement);
    const [dx,dy]={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    let best=null,score=Infinity;
    if(selected){
      for(const m of all){
        const x=m.x-selected.x,y=m.y-selected.y,d=x*dx+y*dy;
        if(d<=0)continue;
        const dist=d+Math.abs(x*dy-y*dx)*2.4;
        if(dist<score){score=dist;best=m}
      }
    }
    (best||selected||all[0]).b.focus({preventScroll:true});
  }
  $('hint').onclick=showHint;$('reset').onclick=reset;$('undo').onclick=undo;
  $('sound').onclick=toggleSound;$('next').onclick=advance;
  $('help').onclick=()=>$('instructions').showModal();
  $('instructions').onclick=e=>{if(e.target===$('instructions'))$('instructions').close()};
  document.addEventListener('keydown',e=>{
    if($('instructions').open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    const key=e.key.toLowerCase();
    if(key==='?')$('instructions').showModal();
    else if(key==='m')toggleSound();
    else if(wonAt===null){
      if(key==='r')reset();
      else if(key==='h')showHint();
      else if(key==='z')undo();
      else if(e.key.startsWith('Arrow')){e.preventDefault();selectMirror(e)}
      else if((key===' '||key==='enter')&&document.activeElement===document.body){
        e.preventDefault();const m=board.mirrors[0];m.b.focus({preventScroll:true});turn(m);
      }
    }
  });
  function draw(ms){
    requestAnimationFrame(draw);
    if(document.hidden||ms-lastFrame<(reduce.matches?65:31))return;
    lastFrame=ms;
    const age=wonAt===null?0:Math.max(0,ms-wonAt);
    const lit=wonAt===null?0:reduce.matches?1:Math.min(1,age/1350);
    const t=reduce.matches?4:ms/1000;
    c.setTransform(1,0,0,1,-inset(),0);
    if(narrow.matches){
      // Keep the film and seats in proportion while giving each touch target its own row.
      c.drawImage(bg,0,0,1200,330,0,0,1200,330);
      c.drawImage(bg,0,330,1200,435,0,330,1200,Y(5)+6-330);
      c.drawImage(bg,0,765,1200,55,0,Y(5)+6,1200,55);
    }else c.drawImage(bg,0,0);
    c.save();c.translate(150,34);c.beginPath();c.rect(0,0,900,270);c.clip();
    window.drawFilm(c,n,t,lit*lit*(3-2*lit));c.restore();
    window.drawOptics(c,board,t,ms,lit,hint,n,reduce.matches);
    if(wonAt!==null&&!showing&&age>(reduce.matches?150:950))reveal();
  }
  setup();requestAnimationFrame(draw);
})();
