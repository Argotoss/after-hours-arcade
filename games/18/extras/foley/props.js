/* Each prop has a voice, a silent caption and a different audience reading. */
const Props = (() => {
  const ink = '#292339';
  const lines = '<path d="M13 18 7 11m14 4-2-9m-8 21-7-2" stroke-width="2.6" fill="none"/>';
  const items = [
    ['Rubber duck','QUACK!','Comedy','#ffe3aa','I knew that duck was involved.',
      `<path d="M43 40C18 40 14 29 9 30q-5 41 43 41 43-1 35-27-1-3-7-6Q93 5 61 5 35 6 43 40" fill="#ffcc34"/>
      <path d="M12 43q21 32 74 9-4 17-34 17Q21 70 12 43" fill="#f3a229" stroke="none"/>
      <path d="M36 41q15 9 30 4-6 28-37 7l-6-10Z" fill="#ffdf53" stroke-width="2.6"/>
      <path d="M75 26q14 2 21-3 7 10-10 15l-12-2Z" fill="#fc7541"/>
      <circle cx="67" cy="21" r="4" fill="${ink}"/><circle cx="68" cy="20" r="1.3" fill="white" stroke="none"/>
      <path d="M49 22q2-9 10-10" fill="none" stroke="#fff4ab" stroke-width="5"/><ellipse cx="62" cy="31" rx="6" ry="3" fill="#f89960" stroke="none"/>`],
    ['Celery','KRRK!','Horror','#c5ead1','Those were bones. Definitely bones.',
      `<g transform="rotate(32 54 41)">
        <path d="M37 9q-5-14-18-6-14 3-5 16-2 12 17 10L47 42l9-21Q55 4 43 2Z" fill="#56ad65"/>
        <path d="M57 18Q71-7 85 1q14 4 6 15 1 11-22 11l-9 16-12-9Z" fill="#64bf72"/>
        <path d="m22 20 17-3q9 15 13 24l12-24 13 4-13 30-3 19-24 1Q42 47 22 20" fill="#c6df73"/>
        <path d="M45 10q8-11 20-3L54 61h-7Z" fill="#a4d75f"/>
        <path d="M32 23q11 13 14 37m9-47-5 29m18-18-8 22" fill="none" stroke="#5d9d4c" stroke-width="2.5"/>
        <path d="m39 60 23-3 2 14-29 1Z" fill="#fff3ac"/>
      </g>${lines}`],
    ['Tea cups','CLINK!','Romance','#ffd2cd','Oh! They kept a cup for two.',
      `<g transform="translate(-2 -2) rotate(-17 37 40)"><path d="M52 27q24-9 14 11-4 6-14 7" fill="none" stroke-width="7"/>
      <path d="M10 23q2 38 29 35 19-2 18-35" fill="#f9f2d4"/><ellipse cx="33" cy="23" rx="24" ry="6" fill="#f19d76"/>
      <path d="M14 37q21 9 41 0" fill="none" stroke="#3b8f91" stroke-width="5"/></g>
      <g transform="rotate(14 70 56)"><path d="M82 42q22-6 12 11-2 4-12 6" fill="none" stroke-width="6"/>
      <path d="M38 40Q41 71 60 70q22 1 25-30" fill="#74c9ca"/><ellipse cx="61.5" cy="40" rx="24" ry="6" fill="#ffefbc"/>
      <path d="M46 51q16 5 33-1" stroke="#fefbde" fill="none" stroke-width="3"/><path d="M59 57q-7-5-7 1l8 6q14-10 5-9z" fill="#f37a6c" stroke-width="1.5"/></g>
      <path d="M51 12 47 4m12 6 4-7m4 14 8-4"/>`],
    ['Bike pump','FWOOSH!','Sci-fi','#b9dee9','The airlock! Shut the airlock!',
      `<path d="M41 62q35 13 44 1 19-24-9-33Q59 26 81 14" stroke-width="5" fill="none"/>
      <path d="M75 11 89 6l3 8-14 4Z" fill="#8589ac"/>
      <g transform="rotate(17 42 39)"><path d="M38 13h8v23h-8Z" fill="#fbf4df"/>
      <path d="M25 5h34q9 5 0 10H25q-7-5 0-10" fill="#e55446"/>
      <path d="M31 27h22v39H31Z" fill="#dd6954"/><path d="M36 31v27" stroke="#ffb169" stroke-width="4"/>
      <path d="M29 24h26v7H29ZM22 63h40l4 9H18Z" fill="#8785a3"/>
      <path d="M42 35 35 46h8l-3 10 10-14h-8l4-7Z" fill="#ffeb83" stroke="none"/></g>`],
    ['Coil spring','BOING!','Comedy','#dacef0','That floor has excellent bounce.',
      `<ellipse cx="52" cy="66" rx="28" ry="6" fill="#927fbc" stroke="none"/>
      <g transform="rotate(-16 50 38)">
      <defs><path id="coil-KEY" d="M29 8C92 0 87 28 51 24S19 12 53 13S92 39 52 37 15 25 49 26 89 52 49 51 14 38 48 39 91 65 50 64 18 53 45 53 83 63 65 69" fill="none"/></defs>
      <use href="#coil-KEY" stroke-width="8"/>
      <use href="#coil-KEY" stroke="#e6f5f9" stroke-width="3.5"/></g>
      <path d="M79 15 88 8m-4 16 11-2M16 43l-9 4m13 5-6 9" stroke-width="2.5"/>`],
    ['Wet glove','SQUELCH','Horror','#ffd6ac','Something damp is getting closer.',
      `<g transform="rotate(23 53 38)"><path d="M31 64q6-19-9-28Q9 23 16 19q5-4 18 8L31 8q0-9 9-4l5 22V4q4-8 10-1v22l5-19q6-7 10 1l-5 22 7-14q9-5 9 5-3 19-12 24-6 4-5 22Z" fill="#76b7ab"/>
      <path d="M35 28q9 3 12 13m-7 8h20m-20 5h21" stroke="#336d79" stroke-width="2.7" fill="none"/>
      <path d="M28 58h40v11H28Z" fill="#fdcf5e"/></g>
      <path d="M75 47q-13 15-1 16 9 0 1-16m13-10q-8 13 1 11 6-1-1-11" fill="#61bacc" stroke-width="2.5"/>`],
    ['Glass harp','TING…','Romance','#cde9ed','I think I just fell in love.',
      `<path d="M14 11h49q8 35-20 35v18l13 3v4H20l1-4 13-3V46Q6 44 14 11Z" fill="#e8fafa"/>
      <path d="M16 25q17 7 44 0-1 17-20 17-21 0-24-17" fill="#83d8c6" stroke="none"/>
      <ellipse cx="38.5" cy="12" rx="24.5" ry="5" fill="#afcee3"/>
      <path d="M21 21q0 11 7 14" stroke="#fff" stroke-width="5" fill="none"/>
      <path d="m62 44 31-23 4 7-34 24" fill="#ed9364"/><circle cx="61" cy="49" r="10" fill="#ef775b"/>
      <path d="M77 3q1 11 10 12-10 2-10 12-2-10-10-12 8-1 10-12Z" fill="#ffe483" stroke-width="2"/>`],
    ['Tin lid','ZAAANG','Sci-fi','#ffdfab','That’s no moon. It’s a saucepan.',
      `<g transform="rotate(-21 52 40)"><ellipse cx="51" cy="47" rx="44" ry="16" fill="#747792"/>
      <path d="M8 46q3-24 42-25 34-1 45 25-45 21-87 0Z" fill="#a2c2d3"/>
      <path d="M22 38q12-11 28-11m-20 19 18 3" fill="none" stroke="white" stroke-width="4"/>
      <path d="M40 23q-15-16 7-16h9q17 1 6 16-11 4-22 0" fill="#ea6851"/>
      <path d="M10 44q42 16 83 0" fill="none" stroke="#65758d"/></g>
      <path d="M20 24 10 16m17 1-2-9m56 51 9 6m-15-1 2 8" stroke-width="2.8"/>`],
    ['Ketchup','PFFT!','Comedy','#f8c7bd','That was the last of the ketchup.',
      `<g transform="rotate(32 50 40)">
      <path d="M39 18h23l2 11q9 3 9 17v18q-3 10-23 10T28 64V43q0-11 9-14Z" fill="#ed5542"/>
      <path d="M39 20h23V11H39ZM44 10l3-10h7l4 10Z" fill="#fbd25e"/>
      <path d="M32 39q19 1 37 0v22q-17 8-37 0Z" fill="#ffefc4"/>
      <circle cx="50" cy="52" r="8" fill="#ef6745" stroke-width="2"/>
      <path d="m44 45 7 4 6-5" fill="#64aa66" stroke-width="2"/>
      <path d="M34 33l5-4" stroke="white" stroke-width="3"/></g>
      <path d="M76 11q4-11 12-7 0 7-12 7m7 5q16-5 13 3-4 5-13-3" fill="#ff6047" stroke-width="2"/>`],
    ['Rusty saw','SKREEE','Horror','#cdd8f2','Nobody go into the woodshop.',
      `<g transform="rotate(-29 51 37)"><path d="M25 15h73v20l-8 8-3-7-7 9-3-7-6 10-4-7-6 9-5-6-5 9-6-6-7 8-12-5Z" fill="#99afbe"/>
      <path d="M40 22h48" stroke="#f8f3da" stroke-width="4"/>
      <path d="M42 32q11-10 19-2L48 41Z" stroke="none" fill="#ba6c4a"/>
      <path d="M8 14h25v42H8q-8-20 0-42m6 11v22h9V25Z" fill-rule="evenodd" fill="#de8256"/>
      <circle cx="29" cy="20" r="1.5" fill="${ink}"/></g>`],
    ['Music box','TRA-LA!','Romance','#ffdfca','They remembered our song!',
      `<path d="M21 38 7 14 57 3l20 22Z" fill="#ef917a"/>
      <path d="M26 32 15 17l41-9 12 14Z" fill="#fbd66c"/>
      <path d="M19 36 70 22l20 13-56 13Z" fill="#803e54"/>
      <path d="M19 36 35 47l55-12-1 23-54 15-16-12Z" fill="#ec786d"/>
      <path d="M35 47v25m22-27 4 11 10-3-3-10" fill="#ffe079"/>
      <path d="M46 35V19l12-4v12" fill="none" stroke-width="4"/><ellipse cx="42" cy="34" rx="5" ry="3" fill="#322539"/>
      <ellipse cx="55" cy="27" rx="5" ry="3" fill="#322539"/>
      <path d="M89 47h8V30m-2-2h6" stroke-width="4" fill="none"/>`],
    ['Hair dryer','VRRRM','Sci-fi','#c5e8d7','Three, two, one… lift-off!',
      `<g transform="rotate(-16 49 38)"><path d="M26 43v23q4 5 19 1l2-30" fill="#f08272"/>
      <path d="M13 15q13-12 38-1l33 4v23l-35 3q-24 13-37 0-12-13 1-29" fill="#5bc4ba"/>
      <circle cx="29" cy="29" r="16" fill="#46647a"/>
      <path d="M20 24h18m-20 6h22m-19 6h16" stroke="#e0e9ce" stroke-width="3"/>
      <path d="M77 17h10v26H77Z" fill="#ffdc72"/>
      <path d="M36 68q5 14 20 4t28-4M94 21l8-5m-8 13h9m-9 7 8 4" fill="none"/>
      <path d="M38 51v5" stroke="#fbe8ae"/></g>`]
  ].map(([name,word,genre,tone,quip,art])=>({name,word,genre,tone,quip,art}));
  let serial=0;
  function draw(index) {
    return `<svg viewBox="0 -3 106 82" aria-hidden="true"><ellipse cx="53" cy="69" rx="35" ry="5" fill="#291629" opacity=".13"/>
      <g stroke="${ink}" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round">${items[index].art.replaceAll('KEY',String(++serial))}</g></svg>`;
  }
  return {items,draw};
})();

/* Each cue plays a short synthesized gesture. Nothing is fetched or recorded. */
const AudioDesk = (() => {
  let ctx, bus, buffer, enabled=false;
  function stop() {
    if (!ctx || !bus) return;
    const t=ctx.currentTime;
    bus.gain.cancelScheduledValues(t);
    bus.gain.setTargetAtTime(.0001,t,.009);
    const old=bus;
    setTimeout(()=>old.disconnect(),80);
    bus=null;
  }
  function on() {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if (!Audio) return false;
    try {
      if (!ctx) {
        ctx=new Audio();
        buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2),ctx.sampleRate);
        const data=buffer.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      }
      if(ctx.state==='suspended') ctx.resume().catch(()=>{});
      return enabled=true;
    } catch {return false}
  }
  function off(){enabled=false;stop()}
  function play(index,slot) {
    if (!enabled || index==null) return;
    stop();
    bus=ctx.createGain(); bus.gain.value=.42; bus.connect(ctx.destination);
    const start=ctx.currentTime+.008;
    const times=[[0,.48,.96,1.44],[0,.47,.94],[0],[0]][slot];
    const factor=[.88,1.07,.75,1.2][slot];
    times.forEach((offset,k)=>{
      const p=factor*(k%2?1.12:1), stretch=slot===2?1.48:slot===3?1.18:.74;
      function voice(type,a,b,length,volume,delay=0,attack=.014) {
        const t=start+offset+delay*stretch, end=t+length*stretch;
        const g=ctx.createGain();
        g.gain.setValueAtTime(.0001,t);
        g.gain.exponentialRampToValueAtTime(volume,Math.min(end-.005,t+attack));
        g.gain.exponentialRampToValueAtTime(.0001,end);
        g.connect(bus);
        let source, freq;
        if(type==='noise') {
          source=ctx.createBufferSource(); source.buffer=buffer;
          const f=ctx.createBiquadFilter();f.type='bandpass';f.Q.value=1.5;
          freq=f.frequency; source.connect(f);f.connect(g);
        } else {
          source=ctx.createOscillator();source.type=type;
          freq=source.frequency;source.connect(g);
        }
        freq.setValueAtTime(a*p,t);freq.exponentialRampToValueAtTime(b*p,end);
        source.start(t);source.stop(end+.01);
      }
      const v=voice;
      switch(index) {
        case 0:v('square',540,225,.28,.22);v('sawtooth',800,514,.23,.15,.045);v('noise',1400,800,.15,.2);break;
        case 1:for(let j=0;j<7;j++)v('noise',3500-j*330,310,.09,.75,j*.031,.002);v('triangle',154,52,.24,.55);break;
        case 2:[925,1388,1851].forEach((a,j)=>v('sine',a,a*.995,.66-j*.1,.28/(1+j),j*.018,.003));v('sine',1211,1205,.41,.13,.14);break;
        case 3:v('noise',330,2740,.77,.94,0,.12);v('sine',240,1250,.52,.2);v('noise',3900,330,.3,.65,.31);break;
        case 4:v('triangle',120,740,.2,.57);v('triangle',720,165,.55,.49,.15);v('sine',305,450,.4,.31,.35);break;
        case 5:v('noise',330,2000,.56,.63);for(let j=0;j<5;j++)v('sine',115+j*42,60,.13,.58,j*.072);break;
        case 6:[660,1320,1980].forEach((a,j)=>v('sine',a,a,1.3,.32/(j+1),.01,.026));break;
        case 7:[220,336,458,828,992].forEach((a,j)=>v('sine',a,a*.82,1.34,.33/(j+1),.001,.005));v('noise',3500,410,.34,.6);break;
        case 8:v('sawtooth',130,55,.52,.41);v('noise',610,120,.45,.88);v('square',77,41,.16,.29,.12);break;
        case 9:v('sawtooth',318,1100,.95,.16,0,.13);v('triangle',650,141,.83,.3,.18);v('noise',2700,1340,1.1,.37);break;
        case 10:[523,659,784,1047].forEach((a,j)=>v('sine',a,a,.48,.32,j*.14));break;
        case 11:v('noise',780,3100,1.05,.99,0,.18);v('sawtooth',128,240,.98,.18,0,.18);v('triangle',344,127,.56,.25,.49);break;
      }
    });
  }
  return {on,off,stop,play};
})();
