/* Kiln • A little studio for three commissions. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const wheel = $('wheel'), ctx = wheel.getContext('2d');
  const studio = $('studio'), gallery = $('gallery');
  const quietMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const stages = ['Shape', 'Carve', 'Glaze', 'Fire'];
  const patterns = ['Ring', 'Wave', 'Petal'];
  const pigments = ['Jade', 'Indigo', 'Honey', 'Pearl'];
  const swatches = ['#367b70', '#425e8e', '#c07a31', '#ece1c7'];
  const heats = ['Low', 'Medium', 'High'];
  const jobs = [
    {title:'Tide jar', h:389, profile:[109,93,163,195,181,137,89], blank:[119,111,125,147,146,126,91], mark:1, glazes:[0], note:'A soft, round belly with a narrow neck.'},
    {title:'Harvest bowl', h:254, profile:[215,209,196,177,150,112,71], blank:[133,140,145,145,134,119,82], mark:0, glazes:[2], note:'A broad open rim tapering to a small foot.'},
    {title:'Moon vase', h:415, profile:[81,65,84,135,166,135,77], blank:[125,117,129,148,147,126,90], mark:2, glazes:[1,3], note:'A slender neck with pearl over deep indigo.'},
    {title:'Bramble urn', h:378, profile:[139,111,157,175,164,117,85], blank:[112,103,116,129,121,99,81], mark:2, glazes:[3], note:'A full shoulder with a gently flared mouth.'},
    {title:'Rain cup', h:310, profile:[159,153,151,154,144,122,97], blank:[101,104,121,140,149,127,83], mark:1, glazes:[1], note:'Straight sides and a generous, open lip.'},
    {title:'Amber bud', h:402, profile:[73,66,100,159,184,147,85], blank:[121,114,126,139,143,127,93], mark:0, glazes:[2,0], note:'A narrow bud vase with jade over honey.'}
  ];
  const clamp = (n,l,h) => Math.max(l, Math.min(n,h));
  const clone = obj => JSON.parse(JSON.stringify(obj));
  const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const button = (cmd,label,css='',attrib='') => '<button data-do="'+cmd+'" class="'+css+'" '+attrib+'>'+label+'</button>';
  const profile = points => Array.from({length:61},(_,i) => {
    const n=Math.min(5,Math.floor(i/10)),t=i/10-n;
    const a=points[Math.max(0,n-1)],b=points[n],c=points[n+1],d=points[Math.min(n+2,6)];
    return b+0.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
  });
  const sound = (name,amount) => window.kilnSound?.play(name,amount);
  const buzz = ms => { if(navigator.vibrate && window.kilnSound?.enabled())navigator.vibrate(ms) };
  const key = 'kiln:small-studio:2';
  let shelf=[],edition=0,job,pot,target,step,phase,tool,brush,history,hover,drag,keyboard;
  let spin=.35,view,elapsed=0,lastTime=0,startedAt=0,fireTime=2500,toastTimer,selected=-1;
  let fitNow=0,detailDrag=null;
  try {
    const s=JSON.parse(localStorage.getItem(key));
    if(s && Array.isArray(s.shelf) && s.shelf.length<=3 &&
      s.shelf.every(p=>p && Array.isArray(p.r) && p.r.length===61 && Array.isArray(p.cuts) && Array.isArray(p.glazes) && jobs[p.jobIndex])){
      shelf=s.shelf;edition=s.edition===1?1:0
    }
  } catch {}
  function persist(){
    try{localStorage.setItem(key,JSON.stringify({shelf,edition}))}
    catch {toast('This shelf will last for this visit.')}
  }
  function toast(msg){
    $('toast').textContent=msg;$('toast').classList.add('visible');
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2200)
  }
  function begin(){
    const jobIndex=edition*3+shelf.length;
    job=jobs[jobIndex];target=profile(job.profile);
    pot={r:profile(job.blank),h:job.h,cuts:[],glazes:[],seed:Math.random(),heat:1,jobIndex,fired:false};
    step=0;tool=0;brush=0;phase='work';keyboard=false;drag=hover=null;
    history=[[],[],[],[]];spin=.31;fitNow=fit();
    $('toast').classList.remove('visible');
    ui()
  }
  function fit(){
    let delta=0;
    for(let i=0;i<61;i++)delta+=Math.abs(pot.r[i]-target[i]);
    return Math.max(0,Math.round(100-delta/61*1.85))
  }
  function meets(i) {
    if(i===0)return fitNow>=75;
    if(i===1)return pot.cuts.some(c=>c.m===job.mark);
    if(i===2)return job.glazes.length===2 ? job.glazes.every((g,n)=>g===pot.glazes[n]) : pot.glazes.includes(job.glazes[0]);
    return true
  }
  function remember(){
    const stack=history[step];
    if(stack.length>=40) stack.shift();
    stack.push(clone([pot.r,pot.cuts,pot.glazes,pot.heat][step]));
    $('undo').disabled=false
  }
  function changeBack(reset){
    if(phase!=='work')return;
    if(!reset&&!history[step].length)return;
    const field=['r','cuts','glazes','heat'][step];
    if(reset){remember();pot[field]=[profile(job.blank),[],[],1][step]}
    else pot[field]=history[step].pop();
    fitNow=fit();sound('tap');ui()
  }
  function go(to){
    if(phase!=='work')return;
    for(let i=0;i<to;i++)if(!meets(i)){
      if(i!==step){step=i;ui()}
      toast(['Match at least 75% of the outline.','Add a '+patterns[job.mark].toLowerCase()+' band.',job.glazes.length===2?'Apply '+pigments[job.glazes[0]]+' first, then '+pigments[job.glazes[1]]+'.':'Add a coat of '+pigments[job.glazes[0]]+'.'][i]);
      return
    }
    if(to===4){fire();return}
    step=to;drag=hover=null;keyboard=false;
    sound('tap');ui()
  }
  function patIcon(m){
    const paths=['M2 14H62M2 20H62','M2 17Q9.5 0 17 17T32 17T47 17T62 17','M2 22Q2 6 12 6Q22 6 22 22Q22 6 32 6Q42 6 42 22Q42 6 52 6Q62 6 62 22'];
    return '<svg class="pattern" viewBox="0 0 64 30" aria-hidden="true"><path d="'+paths[m]+'"/></svg>'
  }
  function thumbnail(j){
    const arr=profile(j.profile),k=65/400,x=46,y=84-j.h*k,r=arr[0]*k;
    let d='M'+(x-r)+' '+y;
    for(let i=0;i<=60;i+=2)d+='L'+(x-arr[i]*k)+' '+(y+i*j.h*k/60);
    d+='q'+arr[60]*k+' 5 '+arr[60]*k*2+' 0';
    for(let i=60;i>=0;i-=2)d+='L'+(x+arr[i]*k)+' '+(y+i*j.h*k/60);
    return '<svg class="drawing" viewBox="0 0 92 100" aria-hidden="true"><path d="M4 86H88M12 90H78" stroke-dasharray="2 3" opacity=".6"/><path d="'+d+'Z" fill="#ecdbc1"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="3" fill="#f3ead6"/><path d="M46 9V92" stroke-dasharray="3 4" opacity=".65"/><g transform="translate(46 0) scale(.8 1) translate(-46 0)"><path d="'+d+'" stroke-dasharray="2 3" opacity=".32"/></g></svg>'
  }
  function brief(){
    const n=(pot.jobIndex%3)+1;
    const glaze=job.glazes.map(i=>pigments[i]).join(' + ');
    $('brief').innerHTML='<div class="order"><div><small>Commission 0'+n+' <span>/ 03</span></small><h1>'+job.title+'</h1><p>'+job.note+'</p></div>'+thumbnail(job)+'</div><div class="requirements">'+
      ['75% shape',patterns[job.mark],glaze].map((s,i)=>'<span id="need'+i+'" class="'+(meets(i)?'done':'')+'">'+icon('check')+s+'</span>').join('')+'</div>';
  }
  function navigation(){
    $('count').textContent=shelf.length+'/3';
    $('steps').innerHTML=stages.map((s,i)=>button('step'+i,'<b>'+(i<step?icon('check'):i+1)+'</b><span>'+s+'</span>',step===i?'active':i<step?'past':'',(i>step||phase!=='work'?'disabled ':'')+'aria-label="'+s+'" '+(step===i?'aria-current="step"':''))).join('');
  }
  function shapeMeter(){
    const meter=$('match');
    if(!meter)return;
    meter.textContent=fitNow+'%';$('fill').style.width=fitNow+'%';
    meter.setAttribute('role','meter');
    meter.setAttribute('aria-label','Profile match. Target 75 percent');
    meter.setAttribute('aria-valuemin','0');
    meter.setAttribute('aria-valuemax','100');
    meter.setAttribute('aria-valuenow',String(fitNow));
    $('meter').classList.toggle('met',meets(0));$('need0').classList.toggle('done',meets(0));
    $('forward')?.classList.toggle('ready',meets(0))
  }
  function selectOption(i,chosen,label){
    return button('pick'+i,label,chosen?'chosen':'','aria-pressed="'+chosen+'"')
  }
  function renderTools(){
    const head=(title,desc)=>'<h2>'+title+'</h2><p>'+desc+'</p>';
    let html='';
    if(!step){
      html=head('Shape the clay','Drag either edge in or out to follow the dotted outline.')+
        '<div id="meter"><div><strong>Profile match</strong><b id="match"></b></div><div class="track"><i id="fill"></i><em></em></div><label>Target 75%</label></div>'+
        '<div class="toolLabel">Tool width</div><div class="options widths">'+
        ['Broad','Fine'].map((s,i)=>selectOption(i,brush===i,'<svg viewBox="0 0 28 24" aria-hidden="true"><rect x="'+(i?10:4)+'" y="5" width="'+(i?8:20)+'" height="14" rx="'+(i?4:7)+'" fill="currentColor" stroke="none"/></svg>'+s)).join('')+'</div>';
    }else if(step===1){
      html=head('Carve a pattern','Choose a cut, then touch the clay to add a band. Slide it up or down.')+
        '<div class="options marks">'+patterns.map((m,i)=>selectOption(i,tool===i,patIcon(i)+m)).join('')+'</div>'+
        '<div class="subline">'+pot.cuts.length+' of 7 bands <span>'+(meets(1)?'Requested cut added':'Requested · '+patterns[job.mark])+'</span></div>';
    }else if(step===2){
      html=head('Layer the glazes','Choose a body color, then pour a second glaze over the rim. Tap a color again to remove it.')+
        '<div class="options pigments">'+pigments.map((g,i)=>{
          const index=pot.glazes.indexOf(i);
          return selectOption(i,index>=0,'<i class="swatch" style="--pigment:'+swatches[i]+'">'+(index>=0?'<b>'+(index+1)+'</b>':'')+'</i>'+g)
        }).join('')+'</div><div class="recipe">'+
        ['Body','Rim'].map((s,i)=>'<div><span>'+s+'</span><strong>'+(pigments[pot.glazes[i]] || (i?'Optional':'Choose a glaze'))+'</strong></div>').join('')+'</div>';
    }else{
      html=head('Set the heat','Heat changes the glaze flow. Every firing leaves its own mineral marks.')+
        '<div class="options marks">'+heats.map((s,i)=>selectOption(i,pot.heat===i,'<div class="flames">'+icon('flame').repeat(i+1)+'</div>'+s)).join('')+
        '</div><div class="note">'+['Low heat preserves a soft, quiet surface.','Medium heat brings out a balanced sheen.','High heat encourages deeper color and runs.'][pot.heat]+'</div>'
    }
    $('tools').innerHTML=html;
  }
  function ui(){
    navigation();brief();
    $('wheelTools').hidden=phase!=='work';
    $('undo').disabled=!history[step].length;
    $('shelfBtn').disabled=phase==='firing';
    $('reset').disabled=phase!=='work';
    studio.dataset.phase=phase;
    wheel.style.cursor=phase!=='work'?'grab':['ew-resize','crosshair','grab','grab'][step];
    if(phase!=='work')return;
    renderTools();
    $('status').textContent=['Wheel spinning','Carving wheel','Glaze table','Kiln ready'][step];
    $('hint').innerHTML=icon(step===1?'next':'drag')+['Drag the clay to shape it','Touch the clay to cut a band','Drag to turn your piece','Drag to inspect your piece'][step];
    $('actions').innerHTML=(step?button('back',icon('back'),'back','aria-label="Go back"'):'')+
      button('next',step===3?icon('flame')+'Light the kiln':'Continue to '+['carving','glazing','firing'][step]+icon('next'),'primary'+(meets(step)?' ready':''),'id="forward"');
    shapeMeter()
  }
  function pick(i){
    if(phase!=='work')return;
    if(step===0){brush=i;sound('tap')}
    if(step===1){tool=i;sound('tap')}
    if(step===2){
      remember();
      const g=pot.glazes;
      if(g.includes(i))g.splice(g.indexOf(i),1);
      else {if(g.length===2)g.pop();g.push(i)}
      sound('glaze',.25+i*.18)
    }
    if(step===3&&pot.heat!==i){remember();pot.heat=i;sound('tap',.2+.25*i)}
    ui()
  }
  function applyClay(t,r,pressure=1){
    const was=meets(0), spread=brush===0 ? .139 : .055;
    const radius=clamp(r,46,222);
    for(let i=0;i<61;i++){
      const d=(i/60-t)/spread;
      const weight=Math.exp(-d*d*.68)*.78*pressure;
      pot.r[i]+=(radius-pot.r[i])*weight
    }
    const a=pot.r.slice();
    for(let i=1;i<60;i++)pot.r[i]=(a[i-1]+6*a[i]+a[i+1])/8;
    fitNow=fit();shapeMeter();
    if(!was&&meets(0)){sound('match');buzz(16)}
  }
  function cutBand(t){
    if(pot.cuts.length===7){toast('Seven bands fit. Undo a cut to make room.');return false}
    remember();pot.cuts.push({y:clamp(t,.07,.9),m:tool});sound('cut',t);buzz(10);ui();return true
  }
  function position(e){
    const b=wheel.getBoundingClientRect();
    const x=(e.clientX-b.left-view.x)/view.s-400;
    const y=(e.clientY-b.top-view.y)/view.s;
    const t=(y-(584-pot.h))/pot.h;
    return {x,t,y}
  }
  function start(e){
    if(!view||drag||phase==='firing'||e.button>0)return;
    const pos=position(e),t=clamp(pos.t,0,1),onWheel=phase==='work'&&step<2;
    if(onWheel&&(pos.t<-.14||pos.t>1.12||Math.abs(pos.x)>267))return;
    if(onWheel&&step===1&&(!cutBand(t)))return;
    if(onWheel&&step===0)remember();
    wheel.setPointerCapture(e.pointerId);keyboard=false;
    drag={id:e.pointerId,x:pos.x,t,spin:!onWheel,side:pos.x<0?-1:1,edge:Math.abs(pos.x)<38,initial:pot.r[Math.round(t*60)],r:Math.abs(pos.x),lastX:pos.x};
    if(drag.spin)wheel.style.cursor='grabbing';
    else move(e)
  }
  function move(e){
    if(!view||phase==='firing')return;
    if(drag&&drag.id!==e.pointerId)return;
    const pos=position(e);keyboard=false;
    hover=pos.t>=-.1&&pos.t<=1.1&&Math.abs(pos.x)<260?{t:clamp(pos.t,0,1),x:pos.x}:null;
    if(!drag)return;
    if(drag.spin){
      spin+=(pos.x-drag.lastX)/155;drag.lastX=pos.x;return
    }
    const t=clamp(pos.t,0,1);
    if(!step){
      const r=drag.edge?drag.initial+(pos.x-drag.x)*drag.side:Math.max(46,pos.x*drag.side);
      const n=clamp(Math.ceil(Math.abs(drag.t-t)*22),1,10);
      for(let i=1;i<=n;i++)applyClay(drag.t+(t-drag.t)*i/n,drag.r+(r-drag.r)*i/n);
      drag.r=r;drag.t=t;
      window.kilnSound?.rub(clamp(Math.abs(pos.x-drag.lastX)/28+.22,.15,1));
      drag.lastX=pos.x
    }else{
      pot.cuts[pot.cuts.length-1].y=clamp(t,.07,.9);
      window.kilnSound?.rub(.24)
    }
  }
  function release(e){
    if(!drag||drag.id!==e.pointerId)return;
    if(drag.spin)wheel.style.cursor='grab';
    if(e.pointerType!=='mouse')hover=null;
    drag=null
  }
  wheel.addEventListener('pointerdown',start);
  wheel.addEventListener('pointermove',move);
  wheel.addEventListener('pointerup',release);
  wheel.addEventListener('pointercancel',release);
  wheel.addEventListener('lostpointercapture',release);
  wheel.addEventListener('pointerleave',()=>{if(!drag)hover=null});
  wheel.addEventListener('keydown',e=>{
    if(phase==='firing'||drag)return;
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return;
    e.preventDefault();keyboard=true;
    if(!hover)hover={t:.5,x:1};
    const dir=e.key==='ArrowRight'?1:-1;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){hover.t=clamp(hover.t+(e.key==='ArrowUp'?-.05:.05),0,1);return}
    if(e.key==='Enter'||e.key===' '){if(step===1&&phase==='work')cutBand(hover.t);return}
    if(phase!=='work'||step>=2){spin+=dir*.13;return}
    if(step===0){
      if(!e.repeat)remember();
      applyClay(hover.t,pot.r[Math.round(hover.t*60)]+dir*(e.shiftKey?17:7));
    }else{tool=(tool+dir+3)%3;ui()}
  });
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'&&!gallery.open&&phase==='work'&&!drag){e.preventDefault();changeBack(false)}
  });
  function guide(c){
    const top=584-pot.h;
    c.save();
    c.lineJoin='round';c.lineCap='round';
    if(step===0){
      for(const side of [-1,1]){
        c.beginPath();
        target.forEach((v,i)=>c.lineTo(400+side*v,top+pot.h*i/60));
        c.strokeStyle='rgba(41,36,23,.32)';c.lineWidth=4;c.setLineDash([4,8]);c.stroke();
        c.strokeStyle=meets(0)?'#d8f3b2':'#fff4cf';c.lineWidth=2.4;c.stroke();
        c.setLineDash([]);
        for(const i of [0,60]){
          c.beginPath();c.arc(400+side*target[i],top+pot.h*i/60,3,0,7);c.fillStyle='#ffebbb';c.fill()
        }
      }
      const t=hover?.t??.45, i=Math.round(t*60), y=top+t*pot.h;
      if(hover||(!history[0].length&&!meets(0))){
        for(const side of [-1,1]){
          const x=400+side*pot.r[i];
          if(hover){
            c.strokeStyle='#fffdedc9';c.lineWidth=3.3;
            c.beginPath();
            const radius=brush===0?7:3;
            for(let j=Math.max(0,i-radius);j<=Math.min(60,i+radius);j++)c.lineTo(400+side*pot.r[j],top+j/60*pot.h);
            c.stroke()
          }
          c.fillStyle=drag?'#fff5cf':'#f9efd8';
          c.shadowBlur=6;c.shadowColor='#3921156e';c.beginPath();c.arc(x,y,hover?9:17,0,7);c.fill();c.shadowBlur=0;
          c.strokeStyle='#7d4930';c.lineWidth=1.8;c.beginPath();
          if(hover){c.arc(x,y,4,0,7)}
          else {
            c.moveTo(x-9,y);c.lineTo(x+9,y);
            for(const sign of [-1,1]){c.moveTo(x+4*sign,y-5);c.lineTo(x+9*sign,y);c.lineTo(x+4*sign,y+5)}
          }
          c.stroke()
        }
      }
    }else if(step===1&&hover&&!drag){
      const t=clamp(hover.t,.07,.90),y=top+t*pot.h;
      c.beginPath();c.ellipse(400,y,pot.r[Math.round(t*60)],17,0,0,Math.PI);
      c.setLineDash([4,5]);c.strokeStyle='#fff7d9de';c.lineWidth=2.1;c.stroke()
    }
    c.restore()
  }
  function resize(){
    const w=wheel.clientWidth,h=wheel.clientHeight,d=Math.min(window.devicePixelRatio||1.0,2);
    const s=Math.min(w/670,h/760);
    if(!s)return;
    wheel.width=Math.round(w*d);wheel.height=Math.round(h*d);
    view={x:(w-800*s)/2,y:(h-760*s)/2,s,d,w,h}
  }
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(wheel);
  window.addEventListener('resize',resize);
  function paint(time){
    requestAnimationFrame(paint);
    if(!view||document.hidden)return;
    if(time-lastTime<(drag?11:30)&&phase!=='firing')return;
    const dt=Math.min(.09,(time-lastTime)/1000);
    lastTime=time;
    if(gallery.open){
      if(selected>=0&&!quietMotion.matches&&!detailDrag){spin+=dt*.32;paintDetail()}
      return
    }
    const {w,h,x,y,s,d}=view;
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    ctx.translate(x,y);ctx.scale(s,s);
    if(!quietMotion.matches){
      elapsed+=dt;
      if(!drag?.spin)spin+=dt*(phase==='firing' ? 1.5 : step<2 ? .37 : .23)
    }
    drawStudio(ctx,elapsed*.36);drawWheel(ctx,pot,spin,s*d);
    const fireProgress=clamp((time-startedAt)/fireTime,0,1);
    if(phase==='firing'&&fireProgress>=.48)pot.fired=true;
    paintCeramic(ctx,pot,spin);
    if(phase==='work'&&step<2)guide(ctx);
    if(phase==='firing'){
      drawFire(ctx,fireProgress);
      if(fireProgress>=1)reveal()
    }
  }
  function nameOf(p){
    const mixtures=[
      ['River jade','Tidal pool','Olive grove','Sea foam'],
      ['Ocean moss','Deep indigo','Midnight sun','Moon frost'],
      ['Fern amber','Burnt dusk','Wild honey','Oat milk'],
      ['Pale lichen','Ink wash','Gold mist','Shell white']
    ];
    return mixtures[p.glazes[0]][p.glazes[1]??p.glazes[0]]
  }
  function finishOf(p){
    return ['Satin','Silk','Gloss'][p.heat]+' · '+['Drift','Bloom','Haze','Fleck'][Math.min(3,Math.floor(p.seed*4))]
  }
  function reactionOf(p){
    return [
      p.glazes.length>1?'The rim glaze flowed into long, rounded trails.':'Subtle bands of color drifted across the clay.',
      'Minerals opened into small, star-shaped crystals.',
      'A pale mineral haze softened the color.',
      'Fine crystalline flecks caught the light.'
    ][Math.min(3,Math.floor(p.seed*4))]
  }
  function fire(){
    phase='firing';hover=drag=null;startedAt=performance.now();fireTime=quietMotion.matches?950:2500;
    pot.match=fitNow;ui();sound('fire');
    $('hint').textContent='';$('status').textContent='Firing';
    $('tools').innerHTML='<div class="heatup">'+icon('flame')+'<h2>In the kiln…</h2><p>The glaze is melting into the clay.</p><div class="track"><i style="animation-duration:'+fireTime+'ms"></i></div></div>';
    $('actions').innerHTML=''
  }
  function reveal(){
    pot.fired=true;phase='reveal';ui();sound('reveal');buzz(25);
    $('hint').innerHTML=icon('drag')+'Drag to turn your piece';$('status').textContent='Kiln opened';
    $('tools').innerHTML='<small class="seal">'+icon('check')+'Commission complete</small><h2>'+nameOf(pot)+'</h2><p>'+reactionOf(pot)+'</p>'+
      '<div class="recipe"><div><span>Finish</span><strong>'+finishOf(pot)+'</strong></div><div><span>Profile</span><strong>'+pot.match+'% match</strong></div></div>'+
      button('remake',icon('undo')+'Rework this design','subtle');
    $('actions').innerHTML=button('keep',icon('shelf')+'Place on shelf','primary ready')
  }
  function keep(){
    if(phase!=='reveal'||shelf.length>=3)return;
    shelf.push(clone(pot));persist();sound(shelf.length===3?'win':'keep');
    if(shelf.length<3){begin();toast('Saved to your shelf · '+shelf.length+' of 3');return}
    finished();showShelf()
  }
  function finished(){
    phase='won';step=3;hover=drag=null;pot=shelf[2];job=jobs[pot.jobIndex];fitNow=pot.match;
    history=[[],[],[],[]];ui();$('status').textContent='Collection complete';
    $('hint').innerHTML=icon('drag')+'Drag to turn your piece';
    $('tools').innerHTML='<small class="seal">'+icon('check')+'All commissions complete</small><h2>A full shelf</h2><p>Your three pieces are ready to display. Open the shelf to inspect each one or start another collection.</p>';
    $('actions').innerHTML=button('shelf',icon('shelf')+'View collection','primary ready')
  }
  function showShelf(){
    if(phase==='firing')return;
    selected=-1;detailDrag=null;
    const won=shelf.length===3,score=won?Math.round(shelf.reduce((s,p)=>s+p.match,0)/3):0;
    $('collection').innerHTML=button('close',icon('close'),'close','aria-label="Close shelf"')+
      '<small>Collection · '+shelf.length+' / 3</small><h1 id="galleryTitle">'+(won?'A full shelf':'Your shelf')+'</h1>'+
      '<p>'+(won?'All three commissions complete. Average profile match '+score+'%. Select a piece to move it.':shelf.length>1?'Select a piece to inspect or move it.':shelf.length?'Select a piece to inspect its finish.':'Fire your first commission to fill this shelf.')+'</p>'+
      '<div class="shelf">'+[0,1,2].map(i=>{
        const p=shelf[i],j=jobs[edition*3+i];
        return p?button('detail'+i,'<canvas id="piece'+i+'" width="480" height="510"></canvas><strong>'+jobs[p.jobIndex].title+'</strong><span>'+nameOf(p)+'</span>','piece'):'<div class="empty piece"><div>'+thumbnail(j)+'</div><strong>'+j.title+'</strong><span>Open space</span></div>'
      }).join('')+'</div><div class="shelfActions">'+button('close',won?'Back to studio':'Keep making','backTo')+(won?button('new','New commissions '+icon('next'),'primary ready'):'')+'</div>';
    shelf.forEach((p,i)=>{
      const c=$('piece'+i).getContext('2d');
      c.translate(-160,-116);paintCeramic(c,p,.2)
    });
    if(!gallery.open)gallery.showModal()
  }
  function detail(i){
    const p=shelf[i];if(!p)return;
    selected=i;detailDrag=null;
    const arrange=shelf.length>1?'<div class="arrange">'+
      button('moveLeft',icon('back'),'','aria-label="Move piece left" '+(i===0?'disabled':''))+
      '<span>Slot '+(i+1)+' of '+shelf.length+'</span>'+
      button('moveRight',icon('next'),'','aria-label="Move piece right" '+(i===shelf.length-1?'disabled':''))+'</div>':'';
    $('collection').innerHTML=button('close',icon('close'),'close','aria-label="Close shelf"')+
      '<div class="detail"><div><canvas width="540" height="540" id="detailCanvas" tabindex="0" aria-label="Drag or use arrow keys to rotate pottery"></canvas><p class="turnHint">Drag to turn</p></div><div><small>Fired piece</small><h1 id="galleryTitle">'+jobs[p.jobIndex].title+'</h1><h2>'+nameOf(p)+'</h2><p>'+finishOf(p)+'<br>'+p.glazes.map(g=>pigments[g]).join(' + ')+' · '+heats[p.heat]+' heat<br>'+p.match+'% profile match</p>'+arrange+button('shelf',icon('back')+'Back to shelf','backTo')+'</div></div>';
    const canvas=$('detailCanvas');
    canvas.onpointerdown=e=>{
      if(detailDrag)return;
      canvas.setPointerCapture(e.pointerId);detailDrag={x:e.clientX,id:e.pointerId}
    };
    canvas.onpointermove=e=>{
      if(!detailDrag||detailDrag.id!==e.pointerId)return;
      spin+=(e.clientX-detailDrag.x)*4/canvas.clientWidth;
      detailDrag.x=e.clientX;paintDetail()
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>detailDrag=null;
    canvas.onkeydown=e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();spin+=e.key==='ArrowLeft'?-.17:.17;paintDetail()
      }
    };
    paintDetail()
  }
  function movePiece(delta){
    const to=selected+delta;
    if(selected<0||to<0||to>=shelf.length)return;
    [shelf[to],shelf[selected]]=[shelf[selected],shelf[to]];
    persist();sound('tap');detail(to)
  }
  function paintDetail(){
    const a=$('detailCanvas');if(!a||selected<0)return;
    const c=a.getContext('2d');c.clearRect(0,0,a.width,a.height);
    c.save();c.translate(-130,-100);paintCeramic(c,shelf[selected],spin);c.restore()
  }
  function askReplay(){
    $('collection').innerHTML='<small>Next collection</small><h1 id="galleryTitle">Clear the shelf?</h1><p>Three new commissions will replace this collection.</p><div class="shelfActions">'+button('shelf','Keep this shelf','backTo')+button('replay','Start again '+icon('next'),'primary ready')+'</div>'
  }
  function updateSound(){
    const enabled=window.kilnSound?.enabled(),b=$('sound');
    b.hidden=!window.kilnSound;b.innerHTML=icon(enabled?'vol':'mute');
    b.title=enabled?'Mute studio sounds':'Enable studio sounds';
    b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(enabled))
  }
  $('sound').onclick=()=>{window.kilnSound?.toggle();updateSound();sound('tap')};
  $('undo').onclick=()=>{if(!drag)changeBack(false)};
  $('reset').onclick=()=>{if(!drag)changeBack(true)};
  $('shelfBtn').onclick=()=>{if(!drag)showShelf()};
  gallery.addEventListener('close',()=>{selected=-1;detailDrag=null});
  gallery.addEventListener('click',e=>{if(e.target===gallery){const b=gallery.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)gallery.close()}});
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-do]');
    if(!b||b.disabled||drag)return;
    const cmd=b.dataset.do;
    if(cmd.startsWith('step'))go(+cmd.slice(4));
    if(cmd.startsWith('pick'))pick(+cmd.slice(4));
    if(cmd.startsWith('detail'))detail(+cmd.slice(6));
    if(cmd==='back')go(step-1);
    if(cmd==='next')go(step+1);
    if(cmd==='keep')keep();
    if(cmd==='remake'&&phase==='reveal'){
      phase='work';pot.fired=false;pot.seed=Math.random();go(0)
    }
    if(cmd==='shelf')showShelf();
    if(cmd==='moveLeft')movePiece(-1);
    if(cmd==='moveRight')movePiece(1);
    if(cmd==='close')gallery.close();
    if(cmd==='new')askReplay();
    if(cmd==='replay'){gallery.close();shelf=[];edition=1-edition;persist();begin()}
    if(e.detail===0&&!gallery.open){
      const next=document.querySelector('[data-do="'+cmd+'"]:not(:disabled)')||$('forward');
      if(next)next.focus({preventScroll:true})
    }
  });
  updateSound();resize();
  if(shelf.length===3)finished();else begin();
  requestAnimationFrame(paint)
})();
