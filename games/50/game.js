'use strict';
const $=id=>document.getElementById(id);
const ink='#1c3041',cream='#fff0c1',names=['Pip','Clover','Bram'],species=['fox','rabbit','bear'],coats=['#23898a','#b54143','#526391'],fur=['#e77836','#fff0d3','#a4633c'];
const cases=[
{title:'The golden star',object:'star',place:'Tickets',x:170,t:14,who:1,clues:[['Ticket clerk',10,'I polished the star just before the parade. It was still here.'],['Drummer',18,'At the last beat, the stand was bare. Someone hurried away.']]},
{title:'The ruby heart',object:'heart',place:'Treats',x:790,t:32,who:2,clues:[['Baker',28,'I set the heart beneath the striped awning at Treats.'],['Acrobat',36,'When I came down, the ruby was gone. Check the right side.']]},
{title:'The silver moon',object:'moon',place:'Big Top',x:480,t:51,who:0,clues:[['Ringmaster',47,'The moon was outside the Big Top at the start of my bow.'],['Juggler',55,'By the last clap it had vanished. Two guests passed very close.']]}
];
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>';
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>';
function head(i){
const c=fur[i];
return '<g stroke="'+ink+'" stroke-width="2.6" stroke-linejoin="round">'+
[i===0?path('M-28 1L-30-34 -7-20H7L30-34 28 1 32 8 0 29-32 8Z',c):i===1?path('M-18-9Q-36-62-19-60Q-8-60-4-18L4-18Q8-60 19-60Q36-62 18-9',c):circle(-21,-18,12,c)+circle(21,-18,12,c),
i?'<ellipse rx="29" ry="25" fill="'+c+'"/>':'',
'<g stroke="none">'+(i===0?path('M-30 6Q-10 2 0 16Q10 2 30 6L0 27Z',cream):'<ellipse cy="10" rx="16" ry="12" fill="#ffe2b4"/>')+circle(-12,0,3.5,ink)+circle(12,0,3.5,ink)+circle(-19,7,4,'#ef9578')+circle(19,7,4,'#ef9578')+path('M-5 7Q0 3 5 7L0 13Z',ink)+'</g>'+path('M-5 14Q0 19 5 14','none')].join('')+'</g>';
}
function item(i){
return '<g stroke="'+ink+'" stroke-width="2.5" stroke-linejoin="round">'+[path('M0-23 7-8 23-6 11 5 14 21 0 13-14 21-11 5-23-6-7-8Z','#ffd22d'),path('M0 21Q-32-3-18-15Q-8-24 0-12Q10-24 18-15Q32-3 0 21','#e93451'),path('M10-21Q-8 2 17 15A22 22 0 1 1 10-21','#eafaff')][i]+circle(-8,-6,3,'white')+'</g>';
}
const routes=[
[[0,405],[10,355],[18,527],[28,820],[32,660],[36,580],[47,650],[51,480],[55,330],[60,183]],
[[0,61],[10,85],[14,170],[18,300],[28,420],[36,250],[47,390],[51,315],[55,458],[60,590]],
[[0,878],[10,650],[18,720],[28,930],[32,790],[36,760],[47,180],[51,125],[55,93],[60,45]]
];
function pos(i,t){
const a=routes[i],n=a.findIndex(p=>p[0]>=t);if(n<1)return a[0][1];let [x,y]=a[n-1],[u,v]=a[n];return y+(v-y)*(t-x)/(u-x)
}
let t=0,k=0,pick=-1,playing=false,solved=false,misses=0,sound=false,ctx;
function tone(f){if(!sound)return;ctx=ctx||new AudioContext();let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.value=.08;g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.32);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.35)}
const stamp=n=>(n<60?'00:'+String(Math.floor(n)).padStart(2,'0'):'01:00');
function draw(){
$('wheel').setAttribute('transform','rotate('+t*4+')');
document.querySelectorAll('.cab').forEach(el=>el.setAttribute('transform','rotate('+(-t*4)+')'));
$('evidence').innerHTML='';
$('clock').textContent=stamp(t);$('time').value=t;$('time').style.setProperty('--v',100*t/60+'%');
cases.forEach((c,i)=>{
for(let j=0;j<2;j++)$('leg'+i+j).setAttribute('transform','rotate('+(Math.sin(t*5+i)*21*(j?1:-1))+' 0 -29)');
$('item'+i).style.display=t>=c.t?'none':'';
$('actor'+i).setAttribute('transform','translate('+pos(i,t)+' '+[466,425,493][i]+')');
$('walk'+i).setAttribute('transform','translate(0 '+(-Math.abs(Math.sin(t*5+i))*5)+')');
let j=cases.findIndex(c=>c.who===i&&t>=c.t&&t<c.t+4);
let loot=$('loot'+i);if(loot.dataset.j!=j){loot.dataset.j=j;loot.innerHTML=j<0?'':group(28,-49,.85,item(j))}
});
document.querySelectorAll('.witness').forEach((el,i)=>el.classList.toggle('active',Math.abs(t-cases[k].clues[i][1])<.6))
}
function run(v){playing=v;$('play').textContent=v?'Ⅱ':'▶';if(v&&t>=60)t=0}
function seek(n){run(false);t=Math.max(0,Math.min(60,n));$('observation').textContent='';draw()}
function choose(i){
if(solved)return;pick=i;document.querySelectorAll('.suspect').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',i===j)});$('accuse').disabled=false;$('accuse').textContent='Accuse '+names[i];tone(390+i*70)
}
function start(){
let c=cases[k];solved=false;pick=-1;
$('caseNo').textContent='Case 0'+(k+1)+' / 03';$('progress').textContent='★'.repeat(k)+'☆'.repeat(3-k);
$('dossier').innerHTML='<h2>'+c.title+'</h2><p>A prize vanished from <b>'+c.place+'</b>. Find the thief in the crowd.</p>';
$('notes').innerHTML='<h3>Witness statements</h3>'+c.clues.map(([name,time,line],i)=>'<button class="witness"><span class="whom">'+name+'<span class="stamp">▶ '+stamp(time)+'</span></span>“'+line+'”</button>').join('');
document.querySelectorAll('.witness').forEach((b,i)=>b.onclick=()=>{seek(c.clues[i][1]);tone(520);$('hint').textContent='Compare both moments. Scrub between the red marks to catch the theft.'});
$('markers').innerHTML=c.clues.map(a=>'<b style="left:'+a[1]/.6+'%">▼</b>').join('');
$('suspects').innerHTML=names.map((n,i)=>'<button class="suspect" aria-pressed="false"><svg viewBox="-45 -60 90 91" aria-hidden="true">'+head(i)+'</svg>'+n+'</button>').join('');
document.querySelectorAll('.suspect').forEach((b,i)=>b.onclick=()=>choose(i));
$('select').hidden=false;$('verdict').innerHTML='';$('accuse').disabled=true;$('accuse').textContent='Choose a suspect';$('hint').textContent='Drag the timeline to rewind. Tap a witness to jump to their moment.';seek(k?cases[k-1].t+5:0)
}
$('accuse').onclick=()=>{
if(solved){if(k<2){k++;start()}else openModal(true);return}
let c=cases[k];if(pick<0)return;solved=pick===c.who;seek(c.t+.45);
$('verdict').className=solved?'good':'';
$('evidence').innerHTML=group(pos(c.who,t)+28,[466,425,493][c.who]-51,1,pen(4,circle(0,0,32,'none'),'#fffabe')+spark(26,-23,1.3));
if(solved){
tone(780);$('verdict').innerHTML='<strong>Case solved!</strong>'+names[pick]+' took the '+c.object+' at '+stamp(c.t)+'. See it in the '+species[pick]+'’s paw.';$('select').hidden=true;$('accuse').textContent=k===2?'Close the file →':'Next case →';$('progress').textContent='★'.repeat(k+1)+'☆'.repeat(2-k);
}else{misses++;tone(165);$('verdict').innerHTML='<strong>Look again.</strong>'+names[pick]+' was away from '+c.place+' at '+stamp(c.t)+'. Check the paw beside the empty stand.';$('accuse').disabled=true;$('accuse').textContent='Try another suspect'}
$('observation').textContent=stamp(c.t)+'  •  '+c.place+'  •  '+c.title;$('hint').textContent='Step back one second, then forward to see the prize move.'
};
$('play').onclick=()=>run(!playing);$('rewind').onclick=()=>seek(0);$('time').oninput=e=>seek(+e.target.value);
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫':'♪';$('sound').setAttribute('aria-pressed',sound);tone(550)};
function openModal(end){run(false);$('modalbody').innerHTML=end?'<h2>Fair and square!</h2><p>All three prizes recovered. You closed the case with '+misses+' mistaken accusation'+(misses===1?'':'s')+'.</p>':'<h2>How to play</h2><p>Watch the same minute through three cases. Tap each statement to jump to its time. Drag the playhead between them and watch the prize stands.</p><p>Choose an animal and make an accusation. A wrong guess reveals evidence. You can try again.</p><p>Space plays or pauses. Arrow keys move one second. Keys 1–3 select a suspect.</p>';$('dismiss').textContent=end?'Play again':'Back to the fair';$('dismiss').onclick=()=>{$('modal').close();if(end){k=misses=0;start()}};$('modal').showModal()}
$('help').onclick=()=>openModal(false);
document.onkeydown=e=>{if($('modal').open||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key===' '){e.preventDefault();run(!playing)}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(t+(e.key==='ArrowRight'?1:-1))}else if('123'.includes(e.key))choose(+e.key-1)};
let last=0;
function frame(now){if(playing){t=Math.min(60,t+Math.min(.1,(now-last)/1000));draw();if(t>=60)run(false)}last=now;requestAnimationFrame(frame)}
art();start();requestAnimationFrame(frame);
