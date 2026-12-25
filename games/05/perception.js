/* Reconstructions of alien perception. Only the reply interval and ark trajectory
   replay calendar events. The other instruments are imaginative field exhibits. */
(function(root){
  'use strict';
  function available(stage,events){
    if(stage==='unformed')return '';
    if(stage==='outpost')return 'Replay the crossing';
    if(events.some(e=>e.kind==='reply'))return 'Replay a thought';
    if(stage==='life')return 'Examine life';
    if(stage==='barren')return 'Study the terrain';
    return 'Explore perception';
  }
  const visions=[
    {
      title:'A mind made of reflections',control:'Open the mirrors',unit:'% of the coast',
      intro:'A reflection crosses the sea in pieces. Turn the islands toward one another.',
      lines:['Each shell remembers a single edge. The inhabitants can recognize a corner but have never seen a square.',
        'Two islands share the idea of inside. A third gives them a word for outside.',
        'The first thing the entire sea recognizes is its own eye. Every swimmer now remembers being the same child.']
    },
    {
      title:'A person in the overtones',control:'Bring the mouths into tune',unit:'% resonance',
      intro:'Two clay throats make a third voice. Separate the notes, then let them meet.',
      lines:['Listen to the two throats on their own. Neither knows the rest of the tune.',
        'A third tone appears in the beating between them. The third tone answers questions.',
        'The new voice inherits a share of both houses. It immediately buys a gong.']
    },
    {
      title:'The buoyancy of a word',control:'Reduce the pressure',unit:'% released',
      intro:'Each word is a bubble carried under the ice. Raise one to the surface.',
      lines:['At the bottom a word is small enough to swallow. This one means home.',
        'As the word rises it makes room for everything usually left unspoken.',
        'The word opens into a room. Everyone who heard it is already inside.']
    },
    {
      title:'The hour of the second body',control:'Lower the star',unit:'% of dusk',
      intro:'The day bodies stand perfectly still. Look at what happens to their shadows.',
      lines:['At noon the shadows are small, private things. No individual can travel.',
        'Stretched across the stone, two shadows touch. A name changes hands without a sound.',
        'At dusk the shadows walk away together. The bodies stay behind like the shed skins of a single enormous animal.']
    },
    {
      title:'Whose dream is this?',control:'Join the pressure cells',unit:'% of the storm',
      intro:'The local nervous system is a weather front. Put the sleeping districts in contact.',
      lines:['Each little storm dreams of a different street. There is no way to walk between them.',
        'The pressure equalizes. Someone on a street in the west smells rain that fell in the east.',
        'The whole sky wakes. For a moment it knows the name of every sleeper. Then it misses being a city.']
    },
    {
      title:'A memory you can taste',control:'Dissolve the outer crystals',unit:'% dissolved',
      intro:'The year is stored in layers of salt. Remove them in reverse order.',
      lines:['The newest layer tastes of a place nobody has visited yet. They store plans on the outside.',
        'A younger body is taking shape beneath the crust. Its first summer tastes sharply of metal.',
        'At the very center is a memory older than the body. The salt remembers the sea.']
    },
    {
      title:'Five centuries to say hello',control:'Years inside the reply',unit:' years',
      intro:'The carrier goes steady for five hundred years. Advance the recording one thought at a time.',
      lines:['Year zero. A foreign signal touches the receiver. The first generation has time to notice only that something has changed.',
        'Each generation passes a fraction of a vowel to the next. The grandparent and the grandchild are consecutive parts of the same mind.',
        'Five hundred years. A single thought has crossed every living body. The first word is in the present tense. “Now.”']
    },
    {
      title:'Home goes the other way',control:'Distance traveled',unit:'% of the voyage',
      intro:'An ark carries a planetarium. Its builders keep changing one light in the artificial sky.',
      lines:['The ship’s first stars are holes cut in a lightproof shell. The children know every one of them by touch.',
        'One hole is sewn smaller every year. It is the only moving piece of the universe they know.',
        'At landfall the last stitch goes in. When they open the hatch there is a new star behind them, exactly where the hole used to be.']
    },
    {
      title:'The seasonal animal',control:'Superimpose the seasons',unit:'% of an orbit',
      intro:'No single exposure shows the whole animal. Stack a year of life in one frame.',
      lines:['In spring there are only feeding mouths. By summer they will all be gone.',
        'The travelers that grow in summer never meet the mouths that fed them.',
        'The species has its organs in different months. Kill the winter and the following spring has no heart.']
    },
    {
      title:'An address without a sender',control:'Follow the spin',unit:'% of a rotation',
      intro:'A perfect interval keeps appearing in the spectrum. Test it against the rotation of the world.',
      lines:['The first interval is exact enough to set a clock by. The survey flags it for a second look.',
        'Each pulse coincides with the edge of a long fracture coming into view.',
        'It is sunlight caught in a mineral seam. The planet has been flashing the same beautiful false alarm since before there were eyes.']
    }
  ];
  const color=['#91f9df','#ffca8a','#98d5ff','#fa9f88','#d3acff','#eed5a9','#92f1dc','#b1caff','#b8e889','#eebc77'];
  const tau=Math.PI*2;
  const round=x=>Number(x.toFixed(2));
  function illustration(mode,t,seed) {
    const rng=Universe.random(seed+'-perception');
    const ink=color[mode],gold='#ffd59b';
    let body='';
    function line(x1,y1,x2,y2,c=ink,o=.65,width=1){
      body+=`<path d="M${round(x1)} ${round(y1)} L${round(x2)} ${round(y2)}" stroke="${c}" opacity="${o}" stroke-width="${width}"/>`;
    }
    function ball(x,y,r,c=ink,o=.9,solid=false){
      body+=`<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" ${solid?'fill':'stroke'}="${c}" opacity="${o}"/>`;
    }
    function curve(points,c=ink,o=.6,width=1){
      body+=`<path d="M${points.map(v=>v.map(round).join(' ')).join('L')}" stroke="${c}" opacity="${o}" stroke-width="${width}"/>`;
    }
    for(let i=0;i<78;i++)ball(490*rng(),187*rng(),.2+.65*rng(),'#bddcfc',rng()*.64,true);
    if(mode===0){
      const n=20;
      const coords=i=>[245+164*Math.cos(i*tau/n),94+71*Math.sin(i*tau/n)];
      for(let i=0;i<n;++i){
        const [x,y]=coords(i);
        const j=(i+8)%n,[xx,yy]=coords(j);
        line(x,y,xx,yy,ink,i<n*t?.76:.09);
        line(x,y,...coords(i+1),ink,.45);
        ball(x,y,i<n*t?3.5:2,ink,.96,true);
        if(t>.42)line(x,y,...coords(i-8),ink,t*.43);
      }
      ball(245,94,15+t*7,gold,t);ball(245,94,6,gold,t,true);
      if(t>.78)for(let i=0;i<48;i++){
        const d=i*tau/48;
        line(245+Math.cos(d)*10,94+Math.sin(d)*10,245+Math.cos(d)*20,94+Math.sin(d)*20,gold,t*.7);
      }
    } else if(mode===1||mode===6){
      const thought=mode===6;
      for(let k=0;k<23;++k){
        const a=k/22, freq=thought?4.7:6.4;
        const phase=rng()*tau*(1-t), dt=rng()*3;
        const points=[];
        for(let i=0;i<=125;i++){
          const x=i/125, envelope=Math.sin(Math.PI*x)**.8;
          const y=Math.sin((freq*x+(a-.5)*.8)*tau+phase)*Math.cos(x*7+a*1.9);
          const split=thought?Math.sin(7*x+1.5*a):Math.sin(11*x+a);
          const signal=y*(1-.45*t)+split*.58*t;
          points.push([18+x*454,94+(a-.5)*13+62*signal*envelope+dt]);
        }
        curve(points,k<12?ink:gold,.34+k*.014,k===11?1.7:.9);
      }
      if(thought) {
        const x=18+454*t;
        line(x,17,x,170,'#fff',.75);ball(x,94,5,'#fff',1,true);
        for(let i=0;i<=10;i++)line(18+45.4*i,168,18+45.4*i,174,ink,.5);
      }
    } else if(mode===2){
      const big=11+52*t;
      for(let i=0;i<64;i++) {
        const y=30+rng()*130,x=35+rng()*420;
        const r=(.65+rng()*3.5)*(1+t);
        if(Math.hypot(x-245,y-105+16*t)>big+r)ball(x,y,r,ink,.22+rng()*.57);
      }
      for(let i=0;i<9;i++){
        const f=.23+i*.097;
        ball(245,105-16*t,big*f,ink,.17+i*.068);
        ball(245+Math.sin(i*tau/9)*big*.67,105-16*t+Math.cos(i*tau/9)*big*.67,big*.25,gold,.78*t);
      }
      ball(245,105-16*t,4+t*8,gold,.86,true);
    } else if(mode===3||mode===9){
      const x=245+189*t,y=39+62*t;
      ball(x,y,17,gold,.93,true);ball(x,y,22,gold,.36);ball(x,y,29,gold,.22);
      for(let i=0;i<34;i++){
        const ax=18+i*13.8,ay=137+rng()*26;
        const d=9+30*rng();
        line(ax,ay,ax,ay-d,'#b3c3d6',.72,2);
        line(ax,ay,ax-(x-ax)*t*.55,ay+(ay-y)*t*.35,ink,.75,2);
        if(mode===9 && Math.abs(x-ax)<21)line(ax,ay-d,x+(x-ax)*.75,14,gold,.92,1.8);
        if(mode===3&&t>.6)line(ax,ay,245+139*Math.cos(tau*i/34),75+33*Math.sin(tau*i/34),gold,(t-.6)*1.7);
      }
      line(5,165,485,165,ink,.24);
    } else if(mode===4||mode===8){
      for(let j=0;j<7;j++){
        const a=j*tau/7, x=245+Math.cos(a)*161*(1-.79*t),y=94+Math.sin(a)*58*(1-.58*t);
        for(let k=0;k<7;k++){
          const points=[];
          for(let i=0;i<=52;i++){
            const f=i*tau/52;
            const r=(14+k*2.7)*(1+t*.67)*(1+.18*Math.cos(4*f+a*t*7+k*.43));
            points.push([x+r*Math.cos(f),y+r*Math.sin(f)]);
          }
          curve(points,mode===8&&j%2?gold:ink,.54-k*.033);
        }
        ball(x,y,3,gold,.96,true);
        line(x,y,245,94,ink,.16+t*.57);
      }
    } else if(mode===5){
      for(let j=0;j<31;j++){
        const r=10+j*2.52, theta=.18*j+t*.52;
        const pts=[];
        for(let i=0;i<=6;i++){
          const a=i/6*tau+theta;
          pts.push([245+1.67*r*Math.cos(a),94+r*Math.sin(a)]);
        }
        curve(pts,j%4?ink:'#a7efff',j>30-26*t?.055:.85-j*.012);
      }
      ball(245,94,4+4*t,'#9bffff',.97,true);
    } else {
      ball(55,94,19*(1-t)+4,gold,.98,true);ball(55,94,28*(1-t)+5,gold,.32);
      ball(434,94,4+23*t,ink,.9,true);ball(434,94,8+27*t,ink,.38);
      const xx=86+309*t, yy=94-43*Math.sin(Math.PI*t);
      for(let i=0;i<53;i++){
        const f=i/52;
        ball(86+309*f,94-43*Math.sin(Math.PI*f),1.2,f<t?gold:ink,.55,true);
      }
      body+=`<path d="M${xx-16} ${yy+9}l6 -9 -6 -9 31 9z" fill="#dbf9ff"/>`;
      for(let i=0;i<13;i++)line(xx-14-i*2.65,yy-5+rng()*10,xx-12,yy,'#ffb879',.42);
    }
    return `<svg viewBox="0 0 490 188" fill="none" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="${visions[mode].title}">${body}</svg>`;
  }
  function create(a,p){
    const {U,$,action:btn,fmt,escape}=a;
    let clockValue;
    function open(){
      const s=a.system(), stage=a.stage(s), events=a.eventsAt(s);
      if(!available(stage,events))return;
      const response=events.find(e=>e.kind==='reply');
      const mode=stage==='outpost'?7:response?6:stage==='life'?8:stage==='barren'?9:s.type;
      const thought=mode===6, travel=mode===7;
      const record=visions[mode], n=thought?500:100;
      const start=thought?s.heard.at:travel?s.colony.launch:0;
      const end=thought?s.reply:travel?s.colony.at:100;
      const who=thought?'The reply to '+response.peer:travel?'Ark from '+a.model.stars[s.colony.other].name:
        mode===8?'Living spectrum':mode===9?'Geology':s.civ;
      const explain=thought||travel?'This reconstruction uses the recorded source dates. Jump to the displayed year in Actual events.':
        'An interpretation of the visible record. Move the control to see what the instruments missed.';
      const culture=a.findCulture(s,events);
      p.modal('perception',icon('star')+' '+s.name+'  /  '+who,record.title,`
        <p class="intro">${record.intro}</p>
        <div class="specimen">
          <div id="specimen-art"></div>
          <div class="row-between"><label for="phase">${record.control}</label><output id="phase-label" class="mono accent"></output></div>
          <input type="range" min="0" max="${n}" value="0" step="1" id="phase">
          <div class="phase-marks">${[0,.5,1].map((x,i)=>btn('phase',thought?['First contact','250 years','Reply'][i]:travel?['Launch','Halfway','Landfall'][i]:['Start','Halfway','Reveal'][i],'text-button',Math.round(x*n))).join('')}</div>
        </div>
        <blockquote id="phase-line" aria-live="polite"></blockquote>
        ${culture&&thought?'<p class="field-reply">'+escape(culture.notes.reply)+'</p>':''}
        <p class="fine">${explain}</p>
        ${p.foot(btn('history',icon('history')+' Timeline','secondary')+(thought||travel?btn('phase-jump','Visit this year '+icon('arrow'),'primary'):btn('sample-life','Another world '+icon('arrow'),'primary')))}`);
      let prev=-1;
      function paint(){
        const v=Number($('phase').value),t=v/n;
        const step=(thought||travel)?(t===0?0:t<1?1:2):(t<.34?0:t<.88?1:2);
        clockValue=Math.round(start+(end-start)*t);
        $('phase-label').textContent=thought||travel?'yr '+fmt(clockValue):v+record.unit;
        $('phase').setAttribute('aria-valuetext',v+record.unit);
        $('specimen-art').innerHTML=illustration(mode,t,s.texture);
        if(step!==prev){
          $('phase-line').textContent=record.lines[step];
          if(prev>=0)a.cue(step===2?'lock':'select');
          prev=step;
        }
      }
      $('phase').oninput=paint;paint();
    }
    const handlers={
      perception:open,phase:v=>{ $('phase').value=v;$('phase').oninput(); },
      'phase-jump':()=>{p.close();a.go(clockValue,false,true);},
      'sample-life':()=>{
        const id=a.view.selected;
        for(let i=1;i<U.COUNT;i++){
          const target=a.model.stars[(id+i)%U.COUNT];
          if(a.stage(target)==='unformed'||target.type===a.system().type)continue;
          a.select(target.id,true);open();return;
        }
        p.close();a.toast('No other visible world types at this date.');
      }
    };
    return {handlers};
  }
  root.Perception={available,create};
})(globalThis);
