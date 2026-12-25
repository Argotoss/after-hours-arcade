'use strict';
const $=id=>document.getElementById(id);
const colors=['#ffb84e','#ff7585','#60e3cc'], names=['Honey','Rose','Mint'];
const species=[['Sunspun',0,0,'#ffb843','#934433'],['Peach Veil',0,1,'#ff9783','#9e385a'],['Dewdrop',0,2,'#9bde97','#297978'],['Rosethorn',1,1,'#ff677d','#802857'],['Dreamsilk',1,2,'#c7a0ff','#624896'],['Sea Glass',2,2,'#60e3cc','#1c6580']];
const dot=n=>'<span class="dot color'+n+'" style="--c:'+colors[n]+'" title="'+names[n]+'"></span>';
const svg=(v,s)=>'<svg aria-hidden="true" viewBox="'+v+'">'+s+'</svg>';
function lamp(n){
 const c=colors[n];
 return svg('0 0 60 96','<g fill="#ffc16c"><path d="M29 70h2l5 23H24z"/><rect x="17" y="6" width="26" height="70" rx="4" fill="#50304a" stroke="#ffc16c" stroke-width="2"/></g><rect x="5" y="12" width="50" height="57" rx="20" fill="'+c+'" style="filter:drop-shadow(0 0 7px '+c+'88)"/><ellipse cx="30" cy="41" rx="16" ry="28" fill="#fff5aa" opacity=".45"/><path stroke="#67253e" opacity=".4" fill="none" d="M10 19Q30 25 50 19M5 32Q30 38 55 32M5 46Q30 52 55 46M9 59Q30 65 51 59"/><path d="M30 27l9 14-9 13-9-13z" fill="#fff6bb"/>');
}
let turn,bag,slots,seen,coins,gifts,trades,used,last,over,scarce,phase;
let sound=true, audio;
function chime(notes){
 if(!sound||!window.AudioContext)return;
 try {
  audio=audio||new AudioContext();
  if(audio.state==='suspended')audio.resume();
  notes.forEach((f,i)=>{
   const at=audio.currentTime+i*.095,o=audio.createOscillator(),v=audio.createGain();
   o.type='sine';o.frequency.value=f;o.connect(v);v.connect(audio.destination);
   v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(.07,at+.013);
   v.gain.exponentialRampToValueAtTime(.0001,at+.55);o.start(at);o.stop(at+.58);
  });
 }catch{}
}
function celebrate(){
 const sparks=$('sparks');
 sparks.innerHTML=Array.from({length:24},(_,i)=>{
 const angle=i*Math.PI/12,r=55+Math.random()*95;
 return '<i style="--dx:'+Math.cos(angle)*r+'px;--dy:'+Math.sin(angle)*r+'px;animation-delay:'+Math.random()*.15+'s">✦</i>'
 }).join('');
}

const random=()=>Math.floor(Math.random()*3);
const sleeping=i=>turn<7&&((i+turn+phase)%6===1||(i+turn+phase)%6===0);
function start(){
 turn=1;bag=[3,2,2];slots=[];seen=new Set();coins=3;scarce=1+Math.floor(Math.random()*2);
 phase=Math.floor(Math.random()*6);
 gifts=[0,0,0,3-scarce,3-scarce,3-scarce];
 for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[gifts[i],gifts[j]]=[gifts[j],gifts[i]]}
 $('shortage').textContent='No '+names[scarce]+' deliveries tonight. Trade for extra.';last=null;over=false;market();draw();
}
function market(){
 const a=turn%3===1?0:turn%3===2?3-scarce:random();
 const b=turn%3===1?scarce:turn%3===2?0:(a+1+Math.floor(Math.random()*2))%3;
 trades=[[a,b,2],[b,3-a-b,1]];used=false;
}
function target(){return species.findIndex(s=>s[1]===Math.min(...slots)&&s[2]===Math.max(...slots))}
function hint(s){$('hint').textContent=s}
function draw(){
 $('bell').textContent='Bell '+turn+' of 7  ·  '+(turn===7?'Last call':'Before dawn');
 $('ticks').innerHTML=Array.from({length:7},(_,i)=>'<b class="'+(i>=turn-1?'on':'')+'"></b>').join('');
 $('gift').innerHTML=turn<7?'Next delivery '+dot(gifts[turn-1]):'Last bell';
 $('score').textContent=seen.size+' / 6';
 $('slots').innerHTML=[0,1].map((_,i)=>'<button data-remove="'+i+'" aria-label="'+(slots[i]!=null?'Remove '+names[slots[i]]:'Empty hook')+'">'+(slots[i]!=null?lamp(slots[i]):'<span>+</span>')+'</button>').join('');
 let t=slots.length===2?target():-1;
 const featured=species.findIndex((s,i)=>!sleeping(i)&&!seen.has(i)&&(slots.length===0||s.slice(1,3).includes(slots[0])));
 const visitor=t>=0?t:slots.length===0&&last!==null?last:featured>=0?featured:0;
 if($('visitor').dataset.moth!==String(visitor)){$('visitor').dataset.moth=visitor;$('visitor').innerHTML=moth(visitor)}
 $('visitor').classList.toggle('dim',t>=0&&(sleeping(t)||seen.has(t)));
 $('box').innerHTML=bag.map((qty,i)=>'<button data-add="'+i+'" '+(!qty||slots.length===2?'disabled':'')+'>'+lamp(i)+'<span>'+names[i]+' ×'+qty+'</span></button>').join('')+'<button id="call" class="primary" '+(t<0||sleeping(t)||seen.has(t)?'disabled':'')+'>Call moth ✦</button>';
 $('coins').textContent='◉ '+coins+' coins · 1 per trade';
 $('offers').innerHTML=trades.map(([a,b,q],i)=>'<button data-trade="'+i+'" '+(used||!coins||!bag[a]?'disabled':'')+' aria-label="Trade one '+names[a]+' for '+q+' '+names[b]+' with '+(i?'Mr. Hoot':'Miss Purr')+'">'+svg('-42 -44 84 87',merchant(i))+'<span class="deal"><span>'+(i?'Mr. Hoot':'Miss Purr')+'</span><span>'+dot(a)+' → '+dot(b)+' ×'+q+'</span></span></button>').join('');
 $('cards').innerHTML=species.map(([name,a,b],i)=>'<button class="'+(seen.has(i)?'found':sleeping(i)?'sleep':'')+'" data-pick="'+i+'"><span class="flag">'+(seen.has(i)?'✓':sleeping(i)?'Zzz':'')+'</span>'+moth(i)+'<span class="name">'+name+'</span><span>'+dot(a)+dot(b)+'</span></button>').join('');
 $('rest').textContent=turn===7?'Finish the night':turn>seen.size+1?'Rest again · Too late for all six':'Rest one bell · +1 of each color';
 if(t>=0)$('cards').children[t].classList.add('selected');
 species.forEach(([name,a,b],i)=>{
  const el=$('cards').children[i];
  el.setAttribute('aria-label',name+', '+names[a]+' plus '+names[b]+(seen.has(i)?', collected':sleeping(i)?', asleep':', hang pair'));
  el.title=el.getAttribute('aria-label');
 });
 hint(t>=0?species[t][0]+(seen.has(t)?' · Already collected':sleeping(t)?' · Asleep this bell':' · Ready to call!'):slots.length?'Choose another lantern. Tap to unhang.':'Hang two lanterns or tap a moth in your journal.');
}
function clearSlots(){slots.forEach(n=>bag[n]++);slots=[]}
function advance(t){
 if(t>=0){seen.add(t);last=t;slots=[];celebrate();chime([523,659,784,1047])}
 else{clearSlots();if(turn<7)bag=bag.map(x=>x+1);chime([392,330])}
 if(seen.size===6||turn===7){over=true;draw();show();return}
 bag[gifts[turn-1]]++;turn++;market();draw();
 hint(t>=0?species[t][0]+' joined your journal! Choose another pair.':'Rested · Each color gained one lantern.');
}
function show(){
 $('copy').innerHTML=over?'<h3>'+(seen.size===6?'A full field journal!':'Dawn breaks')+'</h3><p>You found '+seen.size+' of 6 moths in '+turn+' bells and saved '+coins+' coins.</p>':'<h3>Night market guide</h3><p>Collect six different moths in seven bells. Pick two lanterns from the box or tap a journal entry to hang its pair. Tap a hook to remove a lantern.</p><p><strong>Call moth</strong> spends the pair and advances one bell. Sleeping moths wake later. All are awake at the last bell.</p><p>The market never delivers '+names[scarce]+' tonight. An arrow points from the lantern you give to what you get. Spend a coin for one vendor swap per bell, or rest for one of each color plus the delivery.</p><p>1–3 choose colors · Enter calls · Backspace undoes · R rests · ? opens help</p>';
 if(over){
  $('copy').insertAdjacentHTML('afterbegin','<div class="finalArt">'+[...seen].map(i=>moth(i)).join('')+'</div>');
  $('copy').insertAdjacentHTML('beforeend','<p>'+(seen.size===6?(turn===6?'Perfect timing. You finished with a bell to spare!':'At the last bell, six pairs of wings shimmer in the morning light.'):'Still to find — '+species.filter((s,i)=>!seen.has(i)).map(s=>s[0]).join(', ')+'.')+'</p>');
 }
 $('close').textContent=over?'Play again':'Back to market';$('modal').showModal()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.id==='close'){$('modal').close();if(over)start();return}
 if(b.id==='sound'){sound=!sound;b.setAttribute('aria-pressed',String(sound));b.textContent=sound?'♫':'♩̸';if(sound)chime([523,784]);return}
 if(b.id==='help'){show();return}
 if(over)return;
 const d=b.dataset;
 if(d.add!=null){slots.push(+d.add);bag[d.add]--;chime([[440,554,659][d.add]])}
 else if(d.remove!=null){if(slots[d.remove]==null){hint('Pick a color from the lantern box below.');return}bag[slots.splice(+d.remove,1)[0]]++}
 else if(d.pick!=null){
 const i=+d.pick,[name,a,c]=species[i];
 if(seen.has(i)||sleeping(i)){hint(name+(seen.has(i)?' is already in your journal.':' is sleeping this bell.'));return}
 clearSlots();if(!bag[a]||!bag[c]||a===c&&bag[a]<2){draw();hint('Need '+names[a]+' + '+names[c]+'. Trade for more.');return}
 slots=[a,c];bag[a]--;bag[c]--;chime([[440,554,659][a],[440,554,659][c]]);
 }else if(d.trade!=null){const [a,c,q]=trades[d.trade];bag[a]--;bag[c]+=q;coins--;used=true;chime([880,1175]);draw();hint('Swapped one '+names[a]+' for '+q+' '+names[c]+'.');return}
 else if(b.id==='call'){advance(target());return}
 else if(b.id==='rest'){advance(-1);return}
 draw()
});
$('modal').oncancel=e=>{if(over)e.preventDefault()};
document.addEventListener('keydown',e=>{
 if($('modal').open||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
 const k=e.key.toLowerCase();
 const btn=/^[123]$/.test(k)?document.querySelector('[data-add="'+(k-1)+'"]'):k==='backspace'?$('slots').children[slots.length-1]:k==='r'?$('rest'):k==='?'?$('help'):k==='enter'&&document.activeElement===document.body?$('call'):null;
 if(btn){e.preventDefault();if(!btn.disabled){document.activeElement.blur();btn.click()}}
});
$('seal').innerHTML=moth(0);nightMarket();start();
