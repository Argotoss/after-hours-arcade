'use strict';
const $=id=>document.getElementById(id);
const colors=['#68fce1','#ffe58c','#ceb4ff','#ff9cae'], shapes=['drop','spark','moon','shell'],names=['Drop','Star','Moon','Shell'];
const calls=[[0,1],[1,3,2],[0,2,1,2],[3,1,0,1,3],[0,1,2,3,2,0]];
const icon=i=>'<svg aria-hidden="true"><use href="#'+shapes[i]+'"/></svg>';
let round=0,pos=0,mode='echo',muted=false,ctx,bus,epoch=0,wonAt=0,flashAt=0,glow=0;
const pads=shapes.map((_,i)=>{
 const pad=document.createElement('button');
 pad.className='pad';pad.style.color=colors[i];pad.innerHTML=icon(i)+'<span>'+(i+1)+'</span>';
 pad.setAttribute('aria-label',names[i]+', key '+(i+1));pad.onclick=()=>hit(i);$('pads').append(pad);return pad;
});
function audioStart(){
 try{
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=muted?0:.65;bus.connect(ctx.destination)}
 if(ctx.state==='suspended')ctx.resume();
 }catch(e){}
}
function voice(freq,end,time,len,vol,kind='sine'){
 if(!bus||muted)return;
 const o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+time;
 o.type=kind;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len*.6);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(vol,t+Math.min(.13,len*.12));gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(gain);gain.connect(bus);o.start(t);o.stop(t+len+.01);
}
function sing(i,whale=false){
 const f=[293.665,369.994,440,587.33][i];
 voice(f*.99,f,0,1.8,.33);voice(f*2,f*2,0,1,.082);voice(f*3,f*3,0,.7,.035);
 voice(f*.5,f*.5,.23,2,.084);
 if(whale)voice(f*.37,f*.5,0,2.1,.23,'triangle');
}
function after(ms,fn){const n=epoch;setTimeout(()=>{if(n===epoch)fn()},ms)}
function light(i,ms){
 flashAt=performance.now();glow=i;
 const pad=pads[i];pad.classList.add('lit');clearTimeout(pad.off);pad.off=setTimeout(()=>pad.classList.remove('lit'),ms);
}
function show(){
 $('progress').textContent='Call '+(round+1)+' / '+calls.length;
 $('score').innerHTML=calls[round].map((i,j)=>'<div aria-label="'+names[i]+'" class="note '+(j<pos?'done':j===pos&&mode==='echo'?'next':'')+'" style="color:'+colors[i]+'">'+icon(i)+'</div>').join('');
 $('listen').disabled=mode!=='echo';
}
function promptEcho(){
 mode='echo';show();$('guide').textContent=round?'Your turn · Echo the call':'Tap the matching pads from left to right';
}
function listen(){
 if(mode!=='echo')return;
 audioStart();epoch++;pos=0;mode='listen';show();$('guide').textContent='Watch the whale’s song…';
 calls[round].forEach((i,j)=>after(j*665,()=>{
 sing(i,true);light(i,430);const n=$('score').children[j];n.classList.add('sing');after(450,()=>n.classList.remove('sing'));
 }));
 after(calls[round].length*665,promptEcho);
}
function hit(i){
 if(mode!=='echo')return;
 audioStart();
 if(i!==calls[round][pos]){
 const p=pads[i];p.classList.add('wrong');after(300,()=>p.classList.remove('wrong'));
 voice(154,123,0,.4,.12);$('guide').textContent='Try the '+names[calls[round][pos]].toLowerCase()+' next';return;
 }
 light(i,290);sing(i);pos++;show();
 if(pos<calls[round].length){$('guide').textContent='Keep going…';return}
 mode='travel';$('listen').disabled=true;$('guide').textContent=round===4?'A familiar voice!':'Beautiful! A little closer…';
 voice(146.83,220,.15,2.5,.23);
 after(1200,()=>{
 if(round===4){
 mode='won';wonAt=performance.now();$('play').hidden=true;$('end').hidden=false;$('progress').textContent='Together';$('intro').querySelector('p').textContent='';
 [0,1,2,3,2,1,0].forEach((i,j)=>after(j*450,()=>sing(i,true)));return;
 }
 round++;pos=0;mode='echo';listen();
 });
}
$('listen').onclick=listen;
$('sound').onclick=()=>{
 muted=!muted;audioStart();if(bus)bus.gain.setTargetAtTime(muted?0:.65,ctx.currentTime,.025);
 $('sound').innerHTML='<svg><use href="#'+(muted?'silent':'speaker')+'"/></svg>';
 $('sound').setAttribute('aria-label',muted?'Enable music':'Mute music');if(!muted)sing(0);
};
$('again').onclick=()=>{
 epoch++;wonAt=0;round=0;pos=0;mode='echo';$('end').hidden=true;$('play').hidden=false;$('intro').querySelector('p').textContent='Echo the whales to guide the calf home.';promptEcho();listen();
};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 const k=Number(e.key)-1;
 if(k>=0&&k<4){e.preventDefault();hit(k)}
 if(e.key.toLowerCase()==='r')listen();
});
promptEcho();
