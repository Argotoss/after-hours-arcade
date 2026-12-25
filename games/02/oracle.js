/* The visitor's illustrated register. Its twin history begins before placement. */
(function(root){
  "use strict";
  const {Sim,Timelines,Art,Geography}=root;
  const num=n=>n.toLocaleString('en-US');
  const icon=Art.icon;
  function plate(w) {
    const rng=Geography.random(w.seed+':monolith');
    let stars='',trees='',reeds='',people='',rays='';
    for(let i=0;i<210;i++){
      const x=Math.floor(rng()*780),y=Math.floor(rng()*103),r=rng()*1.08+.18;
      stars+='<circle cx="'+x+'" cy="'+y+'" r="'+r.toFixed(2)+'" fill="'+(i%2?'#ffe9a7':'#ffffff')+'" opacity="'+(.26+rng()*.7).toFixed(2)+'"/>';
    }
    for(let i=0;i<40;i++) rays+='<path d="M390 13l-1.6 23h3.2Z" fill="#ffe5ae" opacity=".58" transform="rotate('+i*9+' 390 71)"/>';
    for(let side of [-1,1]) {
      trees+='<g transform="translate('+ (side===1?0:780)+' 0) scale('+side+' 1)">';
      for(let i=0;i<63;i++){
        const x=Math.floor(rng()*320),y=Math.floor(110+rng()*27+15*x/320),s=(.25+rng()*1.1)*(1-x/468);
        trees+='<path transform="translate('+x+' '+y+') scale('+s.toFixed(2)+')" d="M-1 0V-10L-12 -9L-6 -19L-10 -18L-4 -28L-7 -26L0 -47L7 -25L5 -27L11 -17L6 -19L13 -9L1 -10V0Z" fill="'+(y<124?'#405260':'#1f353b')+'"/>';
      }
      trees+='</g>';
    }
    for(let i=0;i<6;i++) {
      const x=[275,294,329,452,480,500][i],s=.7+rng()*.55;
      people+='<g transform="translate('+x+' '+(140+rng()*5).toFixed(1)+') scale('+s.toFixed(2)+')">'+
      '<path d="M-5 0L-3 -17Q0 -22 3 -17L5 0ZM-3 -20Q-4 -25 0 -26Q4 -25 3 -20L0 -18Z" fill="#1c292f" stroke="#1b212a"/>'+
      '<path d="M-2 -18L0 -16L3 -18M1 -15L3 -3" fill="none" stroke="#d4ae7b"/></g>';
    }
    for(let i=0;i<160;i++) {
      const x=Math.floor(rng()*780),y=Math.floor(124+rng()*36);
      reeds+='<path d="M'+x+' '+y+'h'+(3+Math.floor(rng()*11))+'" stroke="#e4c893" stroke-width=".8" opacity=".38"/>';
    }
    return '<svg class="oraclePlate" aria-hidden="true" viewBox="0 0 780 165" preserveAspectRatio="xMidYMid slice">'+
      '<defs><linearGradient id="twilight" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#132534"/><stop offset=".48" stop-color="#515473"/><stop offset=".81" stop-color="#dda686"/></linearGradient>'+
      '<radialGradient id="halo"><stop stop-color="#fcf1d2"/><stop offset=".32" stop-color="#edaefd" stop-opacity=".85"/><stop offset="1" stop-color="#a97af3" stop-opacity="0"/></radialGradient></defs>'+
      '<path d="M0 0H780V165H0Z" fill="url(#twilight)"/>'+stars+
      '<circle cx="390" cy="73" r="141" fill="url(#halo)"/><circle cx="390" cy="71" r="50" fill="none" stroke="#f7cf9f" stroke-width=".7"/>'+rays+
      '<path d="M0 33L62 66L88 49L149 77L185 68L226 92L242 86L297 100L343 114L457 107L506 95L549 79L607 82L669 41L702 58L768 25L780 28V149H0Z" fill="#58536b"/>'+
      '<path d="M82 54L88 49L120 65L93 59L103 64ZM621 74L669 41L702 58L672 51L675 58L654 56Z" fill="#c6a9a7"/>'+
      '<path d="M0 69Q120 44 260 107Q391 126 486 111Q622 80 780 67V160H0Z" fill="#344751"/>'+trees+
      '<path d="M0 100Q170 130 285 120Q407 110 537 123L780 105V165H0Z" fill="#ac926f"/>'+
      '<path d="M0 98Q157 119 269 125L344 122L188 165H0ZM780 99L432 127L650 165H780Z" fill="#31403f"/>'+reeds+
      '<ellipse cx="390" cy="127" rx="41" ry="5" fill="#472753" opacity=".78"/><ellipse cx="390" cy="127" rx="55" ry="7" stroke="#e6c6df" fill="none"/>'+
      '<g stroke="#faddff" stroke-width="1.5" stroke-linejoin="round"><path d="M356 53L390 35L424 53L390 71Z" fill="#7c5c9d"/>'+
      '<path d="M356 53L390 71V110L356 92Z" fill="#38284c"/><path d="M424 53L390 71V110L424 92Z" fill="#151429"/>'+
      '<path d="M366 53L390 41L414 53L390 65ZM368 76L373 72L379 82L373 86ZM403 77L411 73M407 75V88" stroke="#f1bbff" fill="none" stroke-width="1"/></g>'+
      people+'<path d="M0 131Q145 145 220 165H0ZM780 125Q670 143 565 165H780Z" fill="#192e32"/><path d="M10 12H770V154H10Z" fill="none" stroke="#e7c393" stroke-width=".7" opacity=".74"/></svg>';
  }
  function button(action,label,cls='',attrs=''){
    return '<button class="'+cls+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
  }
  function influence(w,branch) {
    const relic=w.cube,t=w.towns[relic.site],cities=Sim.living(w);
    const count=f=>cities.filter(f).length;
    const faithOne=count(c=>c.faith===4), faithTwo=count(c=>c.faith===5);
    const aware=count(c=>c.echo>=8);
    const measures=[
      [aware,'villages reached','#81539f'],[faithOne,'Six Faces','#5e4188'],[faithTwo,'Open Hand','#9b477c']
    ].map(([value,label,c])=>'<div class="adherent"><strong>'+value+'</strong><span>'+label+'</span>'+
      '<span class="meter"><i style="width:'+100*value/cities.length+'%;background:'+c+'"></i></span></div>').join('');
    const laws={
      school:['Open a school','Let anyone study the Cube. Ideas move 65% faster by trade. Each nation that has heard the story gains research, and converts tend toward the Open Hand.'],
      temple:['Appoint keepers','Survey the fields for the Six Faces. Its villages grow 16% more grain. Traders spread the story more slowly and converts favor the temple.']
    };
    let choice='<div class="decree"><h3>Who should keep the Cube?</h3>';
    if(!relic.law && t.pop) {
      choice+='<p>Make one lasting decree, or leave the question to the people. Existing believers keep their faith.</p><div class="choiceRow">';
      for(const [id,[title,text]] of Object.entries(laws)) {
        choice+=button('edict','<b>'+icon(id==='school'?'book':'crown',19)+title+'</b><span>'+text+'</span>','decreeChoice','data-law="'+id+'"');
      }
      choice+='</div>';
    } else if(!relic.law) choice+='<p>The Cube stands in the ruins. If settlers return, their council can accept a decree.</p>';
    else choice='<div class="decree"><h3>'+ (relic.law==='school'?'The school is open':'The keepers hold the keys')+'</h3><p>'+laws[relic.law][1]+'</p>';
    return plate(w)+'<div class="oracleTop"><p>Placed in year '+num(relic.year)+' · '+(t.pop?'Held by '+w.nations[t.nation].name:'Surrounded by ruins')+
      '</p>'+button('revealCube',icon('locate',16)+'Find it','textBtn')+'</div>'+
      '<div class="measures">'+measures+'</div><p>Travel, migration and radio carry the story. At 36% influence a settlement converts. At 64% a converted capital can change the state faith.</p>'+
      '<div class="oracleLinks">'+button('cubeLayer',icon('layers',17)+'Map the influence','textBtn')+
      (branch?button('compare','See the world without it '+icon('arrow',17),'textBtn'):'')+'</div>'+choice+'</div>';
  }
  function chart(w,b){
    const data=Timelines.series(w,b), first=data[0],last=data.at(-1),heads=Timelines.heads(w,b);
    const span=last.year-first.year;
    const lo=Math.min(...data.flatMap(d=>[d.here.population,d.there.population]));
    const hi=Math.max(...data.flatMap(d=>[d.here.population,d.there.population]));
    const x=d=>span?18+(d.year-first.year)/span*645:341;
    const y=n=>hi===lo?70:123-(n-lo)/(hi-lo)*105;
    const track=k=>data.map(d=>x(d).toFixed(1)+','+y(d[k].population).toFixed(1)).join(' ');
    const delta=last.here.population-last.there.population;
    const extra=w.interventions-b.interventions-1;
    const story=span?'In year '+num(w.year)+', the world you shaped has '+(delta?num(Math.abs(delta))+(delta>0?' more':' fewer')+' people than its twin.':'the same population as its twin.'):
      'Time has just split. Play a few years, then return to see how the two histories differ.';
    const graph='<svg class="twinChart" viewBox="0 0 681 141" preserveAspectRatio="none" role="img" aria-label="Population in the two histories from year '+num(first.year)+' to '+num(last.year)+'">'+
      '<path d="M18 18H663M18 53H663M18 88H663M18 123H663" fill="none" stroke="#bca67b" stroke-dasharray="3 5"/>'+
      '<polyline points="'+track('there')+'" fill="none" stroke="#187768" stroke-width="3.5" stroke-linejoin="round"/>'+
      '<polyline points="'+track('here')+'" fill="none" stroke="#724495" stroke-width="3" stroke-linejoin="round"/>'+
      '<line id="twinRule" x1="0" x2="0" y1="6" y2="133" stroke="#876237" stroke-width="1.5"/>'+
      '<circle id="thenDot" r="5" fill="#187768" stroke="#fff7de" stroke-width="2"/><circle id="hereDot" r="5" fill="#724495" stroke="#fff7de" stroke-width="2"/></svg>';
    const descriptors=[
      ['Population',p=>num(p.population)],['Era',p=>Sim.ERAS[p.era][0].slice(7)],['Nations',p=>p.nations],
      ['Settlements',p=>p.towns],['Open routes',p=>p.routes],['Wars started',p=>num(p.wars-b.wars)],['People moved',p=>num(p.migration-b.movement)]
    ];
    const chartRows=descriptors.map(([label],i)=>'<tr><th scope="row">'+label+'</th><td id="here'+i+'"></td><td id="there'+i+'"></td></tr>').join('');
    const house=heads?'<h3>House '+heads.here.p.family+' today</h3><div class="twinFamily">'+
      [heads.here,heads.there].map(({p,t,n,rank},i)=>'<div><span class="kicker">'+(i?'Without the Cube':'Your history')+'</span><b>'+p.name+'</b><span>Generation '+p.generation+' · '+rank+' in '+Sim.label(w,t.id)+', '+n.name+'</span></div>').join('')+'</div>':'';
    const html='<p class="twinIntro">'+story+'</p><div class="chartHead"><b>Population</b><label for="timelineCursor">Year <span id="scrubYear"></span></label></div>'+
      graph+'<input id="timelineCursor" type="range" min="0" max="'+(data.length-1)+'" step="1" value="'+(data.length-1)+'" '+(data.length===1?'disabled':'')+'>'+
      '<div class="timeEnds"><span>Year '+num(first.year)+'</span><span>Year '+num(last.year)+'</span></div>'+
      '<table class="comparison"><thead><tr><th scope="col">At selected year</th><th scope="col">Your history</th><th scope="col">Without the Cube</th></tr></thead><tbody>'+chartRows+'</tbody></table>'+
      house+'<p class="underChart">The second world runs from the instant before placement, with no further powers. Your side includes the Cube'+
      (extra?' and '+num(extra)+' later intervention'+(extra===1?'':'s'):'')+'. The two histories can diverge through chance as well as policy. War and migration totals start at the split.'+
      (b.stride>1?' The chart samples every '+num(b.stride)+' years.':'')+'</p>';
    return {html,bind(node){
      const el=id=>node.querySelector('#'+id);
      const slider=el('timelineCursor');
      function draw(){
        const d=data[Number(slider.value)];
        el('scrubYear').textContent=num(d.year);
        slider.setAttribute('aria-valuetext','Year '+num(d.year));
        const xx=x(d);
        for(const attr of ['x1','x2']) el('twinRule').setAttribute(attr,xx);
        for(const [key,id] of [['here','hereDot'],['there','thenDot']]){
          el(id).setAttribute('cx',xx); el(id).setAttribute('cy',y(d[key].population));
          descriptors.forEach(([,fn],i)=>el(key+i).textContent=fn(d[key]));
        }
      }
      slider.addEventListener('input',draw);
      node.querySelector('.twinChart').addEventListener('click',ev=>{
        const rect=ev.currentTarget.getBoundingClientRect();
        const desired=first.year+span*((ev.clientX-rect.left)/rect.width*681-18)/645;
        slider.value=data.reduce((best,d,i)=>Math.abs(d.year-desired)<Math.abs(data[best].year-desired)?i:best,0);
        draw();
      });
      draw();
    }};
  }
  function page(w,b,tab,entry) {
    let html='<div class="tabs oracleTabs">'+button('echoes','Influence',tab==='influence'?'active':'')+
      (b?button('compare','Two histories',tab==='compare'?'active':''):'')+
      button('cubeStory','Legends',tab==='stories'?'active':'')+'</div>';
    if(tab==='compare'&&b) {
      const graph=chart(w,b);return {html:html+graph.html, bind:graph.bind};
    }
    if(tab==='stories'){
      const records=[...new Set([w.cube.id,w.cube.edict,...Object.values(w.cube.chapters||{})])].filter(Boolean)
        .map(id=>Sim.recordById(w,id)).filter(Boolean).sort((a,b)=>b.id-a.id);
      return {html:html+'<p>The oldest stories of the Cube are kept here, even when the ordinary annals are condensed.</p>'+
        '<div class="storyList">'+records.map(entry).join('')+'</div>'};
    }
    return {html:html+influence(w,b)};
  }
  root.Oracle={page};
})(globalThis);
