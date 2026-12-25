/* A Tidewright has no fixed body. Move a finite stock of seawater around
   five spiral shells. Each released bead is the next shell's first-person memory. */
(function(root){
  'use strict';
  const names=['Eye','Tongue','Root','Oar','Ear'];
  const coords=[[110,98],[232,68],[356,59],[464,119],[326,177]];
  const starts=[5,0,2,1,2];
  const colors=['#ffc28f','#f9d091','#b7f4d0','#86e6f4','#c7b5fb'];
  const outcomes=[
    {
      voice:['One full breath','Every shell is wet. The whole body can address the sky.',
        'For a moment all five shores tasted a single breakfast. It was rain. We have taught the tide to say it aloud.'],
      shelter:['Make a sleeping room','One shell is dry. It can shelter a dream without having to share it.',
        'We have put the memory of walking here. The sea must never find out how much we loved the shore.'],
      fracture:['Let the shores part','Two dry shells or more. Separate shores will wake as separate people.',
        'We heard a footstep leave the water. Three of us swear it was ours. Two have gone to look.'],
      link:['Spill into a second sea','At least five drops of memory in one chamber can overflow into a neighboring sea.',
        'A faraway shore has begun to remember our childhood. We sent it the smell of the sand after dark.']
    },
    {
      voice:['Teach the mouth to swim','Tongue and Oar can each carry a word. The tide will speak as it moves.',
        'One wave crossed the entire planet without losing a syllable. We are still washing up at the end of our sentence.'],
      shelter:['Fold the oldest tide','Root holds at least four drops. A small inland sea can keep an earlier self alive.',
        'We drained the old sea into a shell that will fit inside a mouth. It keeps asking for a second sunrise.'],
      fracture:['Wake the two hungers','Neither Oar nor Tongue can remember the other. The body will divide to feed them.',
        'One of us eats distance. One of us eats names. We will meet when the map is empty.'],
      link:['Lend the eye an ear','Eye and Ear both hold at least two drops. The next shore can borrow a sense.',
        'At first your stars tasted like gravel. We lent another mind our ear and it heard a waterfall.']
    },
    {
      voice:['Send the unbroken name','No empty shells. The whole name can be cast into the open sea.',
        'The name takes a year to sing. We began it before the last wave fell. Someone else is finishing.'],
      shelter:['Keep the dry name','The marked shell is dry. Its name will survive the next flood in a pocket of air.',
        'The sleep is small enough to wear on one finger. Even in the next ocean we will know where to look.'],
      fracture:['Carry it in pieces','Too many shores are sleeping. Two different bodies must complete the crossing.',
        'We came ashore on two planets. Each thinks it is the one who stayed home.'],
      link:['Pack the name in a pearl','The marked shell holds at least four memories. A neighbor can take the name whole.',
        'Someone took the pearl between their teeth. Across all that darkness we can still feel the pressure.']
    }
  ];
  function release(pools,i,dir,kept){
    const amount=pools[i]-kept, next=pools.slice();
    next[i]=kept;
    for(let n=1;n<=amount;n++)next[(i+dir*n+25)%5]++;
    return next;
  }
  function reading(pools,round,mark){
    const dry=pools.filter(n=>!n).length;
    if(round===0)return !dry?'voice':dry>=2?'fracture':Math.max(...pools)>=5?'link':'shelter';
    if(round===1)return pools[2]>=4?'shelter':pools[0]>=2&&pools[4]>=2?'link':
      pools[1]>=2&&pools[3]>=2?'voice':'fracture';
    return pools[mark]>=4?'link':!pools[mark]?'shelter':!dry?'voice':'fracture';
  }
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function drawSea(){
    const rng=Universe.random('the low tide beneath the eye');
    const strata=repeat(27,i=>{
      const y=95+i*5.7,x=54+Math.sin(i*.27)*33;
      return `<path d="M-25 ${y} Q${x} ${y-54} 146 ${y-6} T360 ${y+4} T614 ${y-44}" opacity="${.045+.08*rng()}"/>`;
    });
    const dust=repeat(92,()=>`<circle cx="${Math.round(560*rng())}" cy="${Math.round(240*rng())}" r="${(.15+1.35*rng()).toFixed(2)}" opacity="${.12+.55*rng()}"/>`);
    return `<svg class="reef-sea" viewBox="0 0 560 240" aria-hidden="true">
      <g fill="#bef0eb">${dust}</g><g stroke="#74e9ee" fill="none">${strata}</g>
      <path d="M110 98Q160 64 232 68T356 59Q443 56 464 119Q407 191 326 177Q188 180 110 98Z" stroke="#aadcdc" stroke-width="2" opacity=".55" fill="none" stroke-dasharray="2 7"/>
    </svg>`;
  }
  function shell(i,n,marked){
    const ribs=repeat(32,j=>{
      const r=5+31*j/32, t=j*.326;
      return `<path transform="rotate(${(t*180/Math.PI).toFixed(1)})" d="M${r} 0 q${r*.2} 7 ${r*.1} ${r*.38}l${-r*.4} 0Z" fill-opacity="${.1+.44*j/32}" stroke-width=".58"/>`;
    });
    const beads=repeat(n,j=>{
      const t=2*Math.PI*j/n-Math.PI/2;
      return `<circle cx="${(41*Math.cos(t)).toFixed(2)}" cy="${(41*Math.sin(t)).toFixed(2)}" r="3.1" fill="currentColor" stroke="#0a2931" stroke-width="1"/>`;
    });
    return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="38" fill="#07212c" stroke="currentColor" stroke-opacity=".5"/>
      <g transform="rotate(${i*49})" fill="currentColor" stroke="currentColor">${ribs}</g>${beads}
      ${marked?'<circle r="48" stroke="currentColor" fill="none" stroke-width="1.5" stroke-dasharray="4 2"/>':''}
      <circle r="15" fill="#09202c" stroke="currentColor" stroke-width="1.1"/>
      <text fill="white" text-anchor="middle" y="6" font-size="18">${n}</text></svg>`;
  }
  function mount(host,api){
    const {round,network,state}=api;
    const valid=Array.isArray(state.pools)&&state.pools.length===5&&state.pools.every(n=>Number.isInteger(n)&&n>=0)&&
      state.pools.reduce((n,x)=>n+x,0)===10;
    const initial=valid?state.pools.slice():starts.slice();
    const dir=round===1?-1:1, history=[initial],kept=api.echo?1:0;
    const mark=(initial.indexOf(Math.max(...initial))+1+network.links)%5;
    const maxMoves=3+(network.shelters>0?1:0);
    const task=[
      'A word has fallen out of their mouth. Wet every shell to make a beacon, or leave one empty to give them a private thought.',
      'The tide turns back. Give Root four drops for an inland refuge, or give Eye and Ear two each to lend a sense to another world.',
      `The last tide wants a name. The pearl has rolled ${network.links} steps with the peer currents. Put four drops in ${names[mark]} to entrust it to a neighbor, or leave it dry to keep it safe.`
    ][round];
    host.innerHTML=`<section class="reef-port">
      <h3>${['Borrow a mouth','A tide runs backwards','The last low water'][round]}</h3>
      <p>${task}</p>
      <div class="reef-bowl">${drawSea()}
        ${coords.map(([x,y],i)=>`<button type="button" class="reef-shell" style="left:${x/5.6}%;top:${y/2.4}%;--pearl:${colors[i]}"><span></span><b>${names[i]}</b></button>`).join('')}
      </div>
      <p class="reef-guide">${kept?api.echo.from+' keeps one drop at home in each pour. Choose a shell with at least two drops. Pass the rest':'Pick a shell to pour all its drops'}, one per shell, ${dir>0?'clockwise from Eye to Tongue':'backwards from Tongue to Eye'}. ${network.shelters?'A refuge buys you a fourth pour.':''}</p>
      <div class="reef-tools"><span class="mono"></span><button type="button" class="text-button">Undo pour</button></div>
      <div class="reef-note" role="status" aria-atomic="true"></div>
      <button type="button" class="primary reef-send full"></button>
    </section>`;
    const shells=[...host.querySelectorAll('.reef-shell')], undo=host.querySelector('.reef-tools button');
    const submit=host.querySelector('.reef-send'), note=host.querySelector('.reef-note');
    let answer;
    function refresh(){
      const pools=history.at(-1), moves=history.length-1, kind=reading(pools,round,mark);
      const [choice,detail,message]=outcomes[round][kind];
      const wait=122+round*410+Math.max(...pools)*110+network.fractures*93;
      answer={choice,message:kept?message+' We saved a drop for '+api.echo.from+'. No two shores remember the same rain.':message,
        kind,wait,state:kept?{pools,anchored:true}:{pools}};
      shells.forEach((b,i)=>{
        const marked=round===2&&mark===i;
        b.firstElementChild.innerHTML=shell(i,pools[i],marked);
        b.setAttribute('aria-label',names[i]+(marked?', marked':'')+', '+pools[i]+' drops. Pour into '+names[(i+dir+5)%5]+' and onward');
        b.disabled=pools[i]<=kept||moves>=maxMoves;
        b.classList.toggle('reef-dry',!pools[i]);
      });
      undo.disabled=!moves;
      host.querySelector('.reef-tools span').textContent=(maxMoves-moves)+' pours left · 10 drops';
      note.innerHTML=`<strong>${choice}</strong><p>${detail}</p><small>${Chorus.names[kind]} · ${(api.delay*2+wait).toLocaleString('en-US')} yr to reply</small>`;
      submit.textContent=moves?'Seal this tide':'Pour once to begin';
      submit.disabled=!moves;
    }
    shells.forEach((b,i)=>b.onclick=()=>{
      history.push(release(history.at(-1),i,dir,kept));refresh();
      if(b.disabled&&b.matches(':focus-visible'))undo.focus();
    });
    undo.onclick=()=>{history.pop();refresh();};
    submit.onclick=()=>{submit.disabled=true;api.send(answer);};
    refresh();
  }
  root.MindPorts.reef={title:'The Borrowed Body',intro:'On Nacre, a person lasts as long as the water stays in five shells. Each drop holds a memory.',mount};
})(globalThis);
