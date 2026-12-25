'use strict';
const $=id=>document.getElementById(id);
const levels=[
  ['First drops',['R','RR'],[-2,2],0,1],
  ['Side shower',['L','LL'],[0,2],1,2],
  ['Sun coral',['Y','RL','RLR'],[-3,-1,3],3,2],
  ['Twin tides',['L','LY','RLL'],[-3,1,3],4,4],
  ['Cloud garden',['Y','RL','YRR','RLRL'],[-4,-2,2,4],4,5]
];
const crabArt=`<g stroke="#933f3c" stroke-width="2.6" stroke-linecap="round" fill="#ff694d">
<path d="M-12 1l-9-5m9 8-10 5m15-3-7 8M12 1l9-5m-9 8 10 5M7 6l7 8"/>
<path d="M-18-3q-12 0-8-13l5 5 4-6q7 9-1 14M18-3q12 0 8-13l-5 5-4-6q-7 9 1 14"/>
<ellipse cy="1" rx="16" ry="11"/><path d="M-4 3q4 5 8 0" fill="none"/></g>
<circle cx="-7" cy="-6" r="5" fill="white"/><circle cx="7" cy="-6" r="5" fill="white"/><circle cx="-6" cy="-6" r="2.6"/><circle cx="6" cy="-6" r="2.6"/>`;
const whale=`<g transform="translate(450 70)"><g class="swim">
<path fill="#257893" d="M64 9Q105 6 122-23Q90-21 91-50Q114-53 129-33Q145-55 168-49Q165-19 136-18Q125 29 62 37Z"/>
<path fill="#288da6" d="M-108-4C-107-68 5-65 53-30Q96 2 122-13Q114 41 13 48Q-111 58-108-4Z"/>
<path fill="#ffefca" d="M-106 4Q-72 26-35 14Q33 49 108 9Q83 52-13 50Q-94 49-106 4Z"/>
<path d="M-74 16q17 19 52 27M-58 15q18 17 53 23M-94 15q14 16 28 20" fill="none" stroke="#e4bf90" stroke-width="2.7" stroke-linecap="round"/>
<path fill="#21667f" d="M5 8Q28 19 51 9Q73 51 21 55Q30 34 5 8Z"/>
<path d="M-105 3Q-83 19-64 12" fill="none" stroke="#15435b" stroke-width="4" stroke-linecap="round"/>
<circle cx="-53" cy="-7" r="6" fill="#0b3950"/><circle cx="-55" cy="-9" r="2" fill="ivory"/><ellipse cx="-49" cy="5" rx="10" ry="4" fill="#f49686"/>
<path d="M-84-30Q-45-56 4-36" fill="none" stroke="#62cbd1" stroke-width="7" stroke-linecap="round"/>
<path fill="#fff9e3" d="M-67-40Q-71-52-54-53Q-44-78-21-66Q-6-57-10-49Q2-56 13-45Q19-36 32-32Q8-27-12-35Q-38-44-67-40Z"/>
<g fill="#8adbd5"><circle cx="68" cy="0" r="4"/><circle cx="57" cy="-9" r="3"/><circle cx="46" cy="0" r="5"/><circle cx="32" cy="-12" r="3"/>
<path d="M17-25Q18-15 26-15Q18-15 17-5Q16-15 8-15Q16-15 17-25Z"/></g>
</g></g>`;
const island=`<path fill="#296277" d="M-58 0Q-55 26-34 31L-16 52L-4 45L9 63L24 36Q53 31 58 0Z"/>
<path fill="#478c90" d="M-55 5L-28 15L-15 47L-34 27L-46 26ZM0 13L25 13L9 55Z"/>
<path d="M-51 9q6 45 14 12q5 38 11 2M29 16q4 33 11 5q6 12 12-9" fill="#349b84"/>
<path d="M-29 12L-7 38L-10 10M32 13L16 43L20 11" fill="#1e536c"/>
<ellipse rx="60" ry="21" fill="#248d87"/><ellipse cy="-5" rx="59" ry="19" fill="#8ad6a4"/>`;
function coral(dir,split){
 let twig=`<path d="M0 0Q5-20 23-25L38-27M19-24L27-43M9-15L7-34" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="12"/>`;
 return `<g stroke="${dir==='Y'?'#ffb13e':'#ff7167'}">${split||dir==='R'?twig:''}${split||dir==='L'?'<g transform="scale(-1 1)">'+twig+'</g>':''}</g>`;
}
let stage=0,nodes,crab,historySteps,won,placing,choices,goals,par;
const pearls=new Set();
let extra=0,previousPools=new Set();
function layout(){
 const w=[660,660,904,904,920][stage];
 extra=Math.max(0,Math.min(560,$('sea').clientHeight*w/$('sea').clientWidth-660));
 $('board').setAttribute('viewBox',[(900-w)/2,0,w,660+extra].join(' '));
}
function start(i){
 stage=i;const [,rows,targets,c,p]=levels[i];crab=c;par=p;goals=targets;historySteps=[];placing=false;won=false;
 nodes=rows.flatMap((s,r)=>[...s].map((dir,k)=>({r,x:2*k-r,dir})));
 choices=nodes.map((_,j)=>j).filter(j=>nodes[j].dir!=='Y');
 $('whale').innerHTML=whale;
 previousPools.clear();layout();
 render();
}
const X=x=>450+x*(stage===4?91:116),Y=r=>205+extra*.16+r*((355+extra*.84)/levels[stage][1].length);
function stream(a,b,c,d,active){
 const path=`M${a} ${b} C${a} ${b+48} ${c} ${d-72} ${c} ${d}`;
 return active?`<g fill="none" stroke-linecap="round"><path d="${path}" stroke="#289ac2" stroke-width="15"/><path d="${path}" stroke="#7eefff" stroke-width="10"/><path d="${path}" class="rain" stroke="white" stroke-width="4"/></g>`:`<path d="${path}" fill="none" stroke="#458998" stroke-dasharray="3 9" stroke-linecap="round" stroke-width="3" opacity=".58"/>`;
}
function burst(){
 return Array.from({length:14},(_,j)=>{
  const dx=(j*31)%120-60,dy=-42-(j*21)%58;
  return `<g transform="translate(${dx} ${dy})"><circle class="burst" style="--dx:${-dx}px;--dy:${-dy}px;animation-delay:${j*19}ms" r="${2+j%3}" fill="${['#fff2a1','#fff','#58e5ed','#ff9477'][j%4]}"/></g>`;
 }).join('');
}
const creatures=[
 `<path fill="#ff9546" d="M-12 0L-25-10L-24 10Z"/><ellipse rx="16" ry="10" fill="#ffb632"/><path d="M-5-9Q-10 0-5 9" fill="none" stroke="ivory" stroke-width="5"/><circle cx="9" cy="-2" r="2.5"/>`,
 `<path d="M-11 0q-9 12-15 3M-5 2q-3 15-10 11M5 2q3 15 10 11M11 0q9 12 15 3" fill="none" stroke="#b65da1" stroke-width="5" stroke-linecap="round"/><ellipse cy="-4" rx="14" ry="13" fill="#e781b7"/><circle cx="-6" cy="-4" r="2.5"/><circle cx="6" cy="-4" r="2.5"/><path d="M-2 0q2 3 4 0" fill="none" stroke="#79375c" stroke-width="2"/>`,
 `<path fill="#308981" d="M-7 0q-20-20-19-3l11 6q-8 15 10 4l10-4q14 15 12 1L11 0Z"/><ellipse cy="-4" rx="16" ry="12" fill="#6ba247" stroke="#fff1a7" stroke-width="2"/><path fill="#b9dd73" d="M-3-12L5-10L7-3L0 3L-8-4Z"/><circle cx="20" cy="-1" r="8" fill="#5dcc9f"/><circle cx="23" cy="-3" r="2.5"/>`,
 `<path d="M-12-3L-23-14L-25 11L-13 3Q4 19 21 0Q9-18-12-3" fill="#5b69bc"/><path d="M-6-7l5 14M2-8L8 5" stroke="#9cdcef" stroke-width="4"/><circle cx="12" cy="-2" r="2.5"/>`
];
function pool(x,alive){
 return `<g transform="translate(${X(x)} ${565+extra}) scale(1.32)">${island}
 <ellipse cy="-5" rx="49" ry="14" fill="${alive?'#0c9ebd':'#997d70'}" stroke="#ffedc5" stroke-width="4"/>
 ${alive?`<g class="${previousPools.has(x)?'':'bloom'}"><path fill="#71eff3" d="M-40-5Q0 11 39-6Q8 16-40-5"/>
 <g transform="translate(-41 -7) scale(.63)">${coral('L',true)}</g>
 <path fill="#127577" d="M30 4Q9-26 20-36Q34-25 34-7Q38-40 54-41Q59-22 41-4Q60-21 65-10L45 4Z"/>
 <g transform="translate(0 -20)"><g class="swim">${creatures[(goals.indexOf(x)+stage)%4]}</g></g>
 ${previousPools.has(x)?'':burst()}
 <circle cx="22" cy="-34" r="4" fill="none" stroke="white" stroke-width="2"/></g>`:'<path d="M0-22q-16 20 0 20q16 0 0-20" fill="#ffe5ae"/>'}</g>`;
}
function render(focus){
 let wet=new Set(['0,0']),flow=stream(450,95,450,Y(0)-15,true),art='';
 nodes.forEach(({x,r,dir},i)=>{
  let active=wet.has(r+','+x),split=i===crab||dir==='Y';
  for(const s of [-1,1]){
   const live=active&&(split||dir===(s===1?'R':'L'));
   if(live)wet.add((r+1)+','+(x+s));
   flow+=stream(X(x)+s*38,Y(r),X(x+s),Y(r+1)-10,live);
  }
  const button=dir==='Y'?'':`class="branch" data-i="${i}" role="button" tabindex="0" aria-label="Row ${r+1}, branch ${(x+r)/2+1}, ${split?'crab splits':dir==='L'?'left':'right'}, ${active?'wet':'dry'}"`;
  art+=`<g transform="translate(${X(x)} ${Y(r)})" ${button}><circle class="ring" cy="-9" r="67"/><g transform="scale(.89 .72)">${island}</g>
  <ellipse cy="-4" rx="42" ry="12" fill="${active?'#51e2ef':'#dec89f'}"/>
  ${coral(dir,split)}
  ${i===crab?'<g transform="translate(0 -22) scale(1.25)">'+crabArt+'</g>':`<circle cy="-4" r="18" fill="${split?'#eb9225':'#b84348'}" stroke="#fff4cc" stroke-width="3"/><g transform="translate(0 -4)" stroke="white" stroke-width="4" stroke-linecap="round" fill="none">${split?'<path d="M0 9V0L-8-8M0 0L8-8"/>':`<path transform="scale(${dir==='L'?-1:1} 1)" d="M-4-8L5 0L-4 8"/>`}</g>`}
  </g>`;
 });
 let count=0;
 for(const x of goals){
  let alive=wet.has(levels[stage][1].length+','+x);if(alive)count++;
  art+=pool(x,alive);
 }
 previousPools=new Set(goals.filter(x=>wet.has(levels[stage][1].length+','+x)));
 won=count===goals.length;
 if(won&&historySteps.length<=par)pearls.add(stage);
 const complete=won&&stage===levels.length-1;
 document.body.classList.toggle('complete',complete);
 $('title').textContent=complete?'Garden restored':levels[stage][0];
 $('number').textContent=complete?'All five reefs in bloom':'Reef '+(stage+1)+' / '+levels.length;
 const pod=complete?`<g transform="translate(50 95) scale(.43)">${whale}</g><g transform="translate(874 45) scale(-.46 .46)">${whale}</g>`:'';
 $('water').innerHTML=flow;
 $('reefs').innerHTML=pod+art;
 $('pearls').innerHTML=levels.map((_,j)=>`<i class="${pearls.has(j)?'earned':j===stage?'current':''}"></i>`).join('');
 $('pearls').setAttribute('aria-label',pearls.size+' of '+levels.length+' pearls collected');
 $('board').classList.toggle('pick',placing);
 $('progress').textContent=count+' / '+goals.length+' pools alive';
 $('score').textContent=historySteps.length+(historySteps.length===1?' move':' moves')+'  ·  Pearl ≤ '+par;
 $('undo').disabled=!historySteps.length&&!placing;
 $('crab').setAttribute('aria-pressed',String(placing));
 let final=stage===levels.length-1;
 $('crab').innerHTML=won?(final?'Play again ↻':'Next reef →'):`<svg viewBox="-30 -23 60 46">${crabArt}</svg>${placing?'Cancel':'Move crab'}`;
 $('tip').textContent=won?(final?'The sky garden is alive!  '+pearls.size+' / 5 pearls':(historySteps.length<=par?'Pearl earned!  ':'')+'Every pool is blooming!'):placing?'Choose a pink coral for the crab.':[
 'Turn the pink coral to fill both pools.',
 'Move the crab to split the rain at a new branch.',
 'Golden coral always sends rain both ways.',
 'Find a path through the golden coral.',
 'Give all four pools a drink at once.'
 ][stage];
 if(focus!=null)selectNode(focus);
}
function selectNode(i){document.querySelector('[data-i="'+i+'"]')?.focus({preventScroll:true})}
// Prefer a branch in the same row or column, then the closest diagonal.
function adjacent(i,key){
 if(isNaN(i))return choices[0];
 const horizontal=key==='arrowleft'||key==='arrowright';
 const sign=key==='arrowleft'||key==='arrowup'?-1:1;
 let best=Infinity,index=i;
 for(const j of choices){
  const dx=nodes[j].x-nodes[i].x,dy=nodes[j].r-nodes[i].r;
  const forward=(horizontal?dx:dy)*sign;
  if(forward<=0)continue;
  const distance=forward+Math.abs(horizontal?dy:dx)*1.6;
  if(distance<best){best=distance;index=j}
 }
 return index;
}
function act(i){
 if(won)return;
 const n=nodes[i];
 if(i===crab){placing=!placing;render(i);return}
 historySteps.push({dirs:nodes.map(n=>n.dir),crab});
 if(placing){crab=i;placing=false}else n.dir=n.dir==='L'?'R':'L';
 render(i);
 const branch=document.querySelector('[data-i="'+i+'"]');
 branch.classList.add('turned');
 if(won)$('crab').focus({preventScroll:true});
}
$('board').onclick=e=>{const el=e.target.closest('.branch');if(el)act(+el.dataset.i)};
$('crab').onclick=()=>{
 if(won){if(stage===levels.length-1)pearls.clear();start((stage+1)%levels.length);return}
 placing=!placing;render();
};
$('undo').onclick=()=>{
 if(placing){placing=false;render();return}
 const prev=historySteps.pop();if(!prev)return;
 crab=prev.crab;nodes.forEach((n,j)=>n.dir=prev.dirs[j]);render();
};
$('reset').onclick=()=>start(stage);
$('help').onclick=()=>$('guide').showModal();
$('close').onclick=()=>$('guide').close();
document.addEventListener('keydown',e=>{
 if($('guide').open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 const k=e.key.toLowerCase(),i=Number(document.activeElement.dataset.i);
 if(k.startsWith('arrow')){
  e.preventDefault();
  if(won)$('crab').focus();else selectNode(adjacent(i,k));
 }else if(!isNaN(i)&&(k==='enter'||k===' ')){e.preventDefault();act(i)}
 else if(k==='u')$('undo').click();
 else if(k==='r')$('reset').click();
 else if((k==='c'&&!won)||(k==='escape'&&placing)){
  placing=!placing;render(isNaN(i)?choices[0]:i);
 }
});
window.addEventListener('resize',()=>{
 const n=document.activeElement.dataset.i;
 layout();render(n);
});
start(0);
