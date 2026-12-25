"use strict";
const $=id=>document.getElementById(id);
const moves=['Advance','Retreat','Strike','Parry','Feint','Sidestep'];
const tips=['Forward 1','Back 1','Reach 2','Return strike','Beat parry','Dodge & close'];
const paths=['M4 16h23m-9-9 9 9-9 9','M28 16H5m9-9-9 9 9 9','M7 25 24 8M12 20 24 4l5-1-1 6-16 11M5 16l11 11M4 28l3-3','M16 3 28 8v7q0 8-12 14Q4 23 4 15V8ZM16 4v23','M5 27 25 7M17 7h8v8M6 6l3 3m4 4 2 2m4 4 2 2m4 4 2 2','M4 23Q15-9 27 21M19 18l9 5 1-10M9 28h14'];
const icon=i=>'<svg aria-hidden="true" class="icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
const rivals=[
 ['Briar Hare','#846355',[[0,2,3],[3,4,2],[2,2,3]]],
 ['Moss Badger','#475455',[[0,3,2],[4,2,1],[5,4,3],[2,3,2]]],
 ['Dusk Owl','#674675',[[0,4,2],[3,2,4],[5,2,2],[4,3,2]]]
];
let chapter,turn,x,y,hp,ehp,plan,intent,busy=false,sound=true,ctx;
function tone(f){
 if(!sound)return;
 try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();let o=ctx.createOscillator(),v=ctx.createGain();o.connect(v);v.connect(ctx.destination);o.frequency.value=f;v.gain.value=.075;v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);o.start();o.stop(ctx.currentTime+.26)}catch{}
}
let lastArena='';
function draw(){
 const hearts=(n,total)=>'♥'.repeat(n)+'<i>'+'♥'.repeat(total-n)+'</i>';
 $('hp').innerHTML=hearts(hp,4);$('ehp').innerHTML=hearts(ehp,3+chapter);
 const tall=window.innerWidth<=720,key=chapter+'-'+tall;
 if(key!==lastArena){$('art').innerHTML=arena(chapter,tall);lastArena=key}
 $('foxPos').style.transform='translate('+(122+126*x)+'px,274px)';
 $('rivalPos').style.transform='translate('+(122+126*y)+'px,274px)';
 for(let i=0;i<7;i++)$('tile'+i).setAttribute('fill',i===x?'#236058':i===y?'#a9422f':'#ffdf95');
}
window.addEventListener('resize',draw);
function slots(arr,active){
 return [0,1,2].map(i=>'<div class="slot '+(arr[i]==null?'empty':'')+(active===i?' active':'')+'">'+(arr[i]==null?i+1:icon(arr[i])+moves[arr[i]])+'</div>').join('');
}
function ui(active=-1){
 $('their').innerHTML=slots(intent,active);$('mine').innerHTML=slots(plan,busy?active:plan.length);
 $('go').disabled=busy||plan.length!==3;$('undo').disabled=busy||!plan.length;
 for(let b of $('choices').children)b.disabled=busy||plan.length===3;
 $('round').textContent='Round '+turn+' · Gap '+(y-x);
 draw();
}
function prepare(){
 plan=[];busy=false;intent=rivals[chapter][2][(turn-1)%rivals[chapter][2].length].slice();
 if(y-x>3)intent[0]=0;
 $('hint').textContent=chapter===0&&turn===1?'Hare closes in, strikes, then guards. Try Advance → Parry → Feint.':'Read each beat. Strike within 2 spaces, parry a strike, feint a parry.';
 ui();
}
function start(c){
 chapter=c;turn=1;x=1;y=5;hp=4;ehp=3+c;
 $('foe').textContent=rivals[c][0];$('intent').textContent=rivals[c][0].split(' ')[1]+'’s plan';
 $('chapters').textContent='Chapter '+['I','II','III'][c]+' / III';
 prepare();
}
function select(i){
 if(busy||plan.length===3)return;
 tone(320+i*43);plan.push(i);ui();
 if(plan.length===3)$('hint').textContent='Ready! Press Duel to play your three beats.';
}
function undo(){
 if(busy||!plan.length)return;
 plan.pop();tone(250);$('hint').textContent='Choose your next move.';ui();
}
function beat(a,b){
 let dx=a===1?-1:a===0||a===5?1:0,dy=b===1?1:b===0||b===5?-1:0;
 let X=Math.max(0,x+dx),Y=Math.min(6,y+dy);
 if(X<Y){x=X;y=Y}
 else if(X===Y&&y-x===2){if(turn%2)x=X;else y=Y}
 if(y-x>2)return 'Out of reach';
 let hit=(m,n)=>m===2&&n!==3&&n!==5||m===3&&n===2||m===4&&n===3;
 let good=hit(a,b),bad=hit(b,a);
 if(good)ehp--;if(bad)hp--;
 if(good&&bad)return 'Blades cross!';
 if(good||bad)return (good?'You':'Rival')+['','',' strike!',' parry!',' feint!'][good?a:b];
 return a===5||b===5?'Sidestep':a===4||b===4?'A bluff':'En garde!';
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function play(){
 if(busy||plan.length<3)return;
 busy=true;
 for(let i=0;i<3;i++){
 ui(i);$('hint').textContent='Beat '+(i+1)+' · '+moves[plan[i]]+' against '+moves[intent[i]];
 await wait(340);
 let h=hp,e=ehp;
 for(const [id,m] of [['fox',plan[i]],['opponent',intent[i]]])$(id).setAttribute('class','move'+m);
 $('flash').textContent=beat(plan[i],intent[i]);tone(hp<h?135:ehp<e?720:290);ui(i);
 if(hp<h)$('fox').classList.add('hurt');if(ehp<e)$('opponent').classList.add('hurt');
 await wait(810);$('fox').removeAttribute('class');$('opponent').removeAttribute('class');$('flash').textContent='';
 if(!hp||!ehp)break;
 }
 if(!hp||!ehp){
 let win=hp>0,final=chapter===2;
 page(win?final?'The tale is yours!':'Chapter complete':ehp?'Defeated':'A draw',win?final?'Three rivals bow. The woodland crown belongs to Red Fox.':rivals[chapter][0]+' bows. Your next rival is '+rivals[chapter+1][0]+'.':'Your rival offers a rematch. Try timing a parry to their strike.',win?final?'Play again':'Next chapter':'Retry chapter',()=>start(win?(chapter+1)%3:chapter));
 }else{turn++;prepare()}
}
function page(title,body,label,action){
 $('page').innerHTML='<h2>'+title+'</h2><p>'+body+'</p>';$('next').textContent=label;
 $('next').onclick=()=>{$('modal').close();action?.()};$('modal').showModal()
}
$('modal').oncancel=e=>{if(busy)e.preventDefault()};
$('choices').innerHTML=moves.map((m,i)=>'<button><kbd>'+(i+1)+'</kbd>'+icon(i)+m+'<small>'+tips[i]+'</small></button>').join('');
Array.from($('choices').children).forEach((b,i)=>b.onclick=()=>select(i));
$('go').onclick=play;$('undo').onclick=undo;
$('sound').textContent='♫';$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'♫':'×';tone(440)};
$('help').onclick=()=>{if(!busy)page('How to duel','Match three moves to the rival’s plan from left to right. Both fencers move before attacks land.<br><br>Strike within 2 spaces for one heart. Parry returns a strike. Feint beats a parry. Sidestep dodges and advances.<br><br>Choose with 1–6, undo with Backspace, duel with Enter. Win three chapters!','Got it')};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||$('modal').open||busy)return;
 if(/^[1-6]$/.test(e.key))select(+e.key-1);
 else if(e.key==='Backspace'){e.preventDefault();undo()}
 else if(e.key==='Enter'&&plan.length===3){e.preventDefault();play()}
});
start(0);
