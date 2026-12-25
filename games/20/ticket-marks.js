'use strict';
// A hand punch on the daytime bench leaves an impression in the small theatre.
window.TicketMarks=(()=>{
  const key='secondhand.ticket-marks.v1';
  const designs=[
    ['Compass','Twin stars'],['Gull','Quavers'],['Moon','Swallow']
  ];
  const drawings=[
    'M0-16L4-4L15 0L4 4L0 16L-4 4L-15 0L-4-4ZM0-11L-3 0H0V11L3 0H0Z',
    'M-6-15Q-5-3 5-2Q-5 0-6 12Q-7 0-17-2Q-7-3-6-15ZM9-5Q10 4 17 5Q10 6 9 15Q8 6 1 5Q8 4 9-5Z',
    'M-18-8Q-4-11 0-2Q7-13 18-12Q7-6 2 7L-5 12L-1 6Q-8-4-18-8Z',
    'M-7 4V-10L12-15V5C13 13 0 16 1 8Q1 3 9 3V-8L-4-5V8C-4 15-17 18-16 10Q-16 5-7 4Z',
    'M6-15A16 16 0 1 0 12 11Q-8 9 6-15ZM11-8Q12-2 17 0Q12 1 11 8Q10 1 5 0Q10-2 11-8Z',
    'M-16-11L-4-7L5-10L17-6L7-3L-2 14L-5 4L-15 8L-11 0L-17-2L-5-3ZM-3 0L-2 8L3-4Z'
  ];
  const initial=()=>[null,null,null];
  let marks=initial();
  try{
    const raw=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(raw)&&raw.length===3&&raw.every(n=>n===0||n===1||n===null))marks=raw;
  }catch{}
  function store(){
    try{localStorage.setItem(key,JSON.stringify(marks));return true}catch{return false}
  }
  function clear(i){
    if(i===null)marks=initial();else marks[i]=null;
    store();
  }
  const glyph=(j,i,color)=>P(drawings[j*2+i],color,'none',1,'fill-rule="evenodd"');
  const snapshot=mask=>marks.map((n,j)=>(mask&(1<<j))?n:null);
  function impression(j,i=marks[j]){
    if(i===null)return '';
    return '<svg class="ticket-mark" viewBox="-24 -24 48 48" role="img" aria-label="'+designs[j][i]+' ticket punch">'+
      C(0,0,20,'none','#50301844',1.8,'stroke-dasharray="1.5 2"')+
      G(.5,1.3,glyph(j,i,'#fffada'))+glyph(j,i,'#785733')+
      G(.3,.55,glyph(j,i,'#472e1e'))+'</svg>';
  }
  function die(j,i){
    const selected=marks[j]===i;
    const medallion=G(0,0,C(0,4,36,'#321a11','#140d06',1.8)+C(0,0,36,metal,'#4e2812',1.5)+
      C(0,0,32,'#563619','#f8df99',1.4)+C(0,0,28,selected?'#16433e':'#271d1c',rim,3.8)+
      many(28,k=>G(0,0,C(0,-24,1.1,'#e1ba76'),k*360/28))+
      G(1,2,glyph(j,i,'#100d0b'))+glyph(j,i,metal),-6,cast);
    return '<button class="slot night-slot" data-act="die'+i+'" aria-pressed="'+selected+'" title="Punch the ticket with '+designs[j][i].toLowerCase()+'">'+
      '<svg viewBox="-44 -44 88 88" aria-hidden="true">'+medallion+'</svg><span>'+designs[j][i]+'</span></button>';
  }
  function tray(j){
    document.querySelector('.tray-label').innerHTML='<i></i>Ticket punch<i></i>';
    $('slots').innerHTML=die(j,0)+die(j,1)+
      '<button class="slot night-slot" data-act="die2" aria-pressed="'+(marks[j]===null)+'" title="Leave this ticket plain">'+
      '<svg viewBox="-44 -44 88 88" aria-hidden="true">'+
      G(0,0,R(-26,-31,52,62,3,enamel,'#825424',1.6)+R(-21,-26,42,52,2,'none','#ab7148',1)+
        T(0,-8,12,'0'+(41+j),'#81472b','font-weight="bold"')+P('M-16 3H16M-16 9H16M-16 15H9','none','#92785a',1.6),9,cast)+'</svg><span>Plain</span></button>';
    $('stamp').innerHTML='Repaired'+impression(j);
  }
  function apply(j,n){
    const old=marks[j];
    marks[j]=n===2?null:n;
    const saved=store();
    tray(j);
    if(keyboard)findPunch(n)?.focus({preventScroll:true});
    const stamp=$('stamp');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      stamp.animate([{transform:'rotate(-6deg) scale(1.13)'},{transform:'rotate(-6deg) scale(.93)',offset:.45},{transform:'rotate(-6deg) scale(1)'}],{duration:240});
    cue('fasten',n);
    say(!saved?'Marked for this session. Storage is unavailable.':n===2?'The ticket is plain.':old===n?'The same mark, pressed a little deeper.':'The '+designs[j][n].toLowerCase()+' punch leaves a tiny brass shape in the tray.');
  }
  const findPunch=n=>document.querySelector('[data-act="die'+n+'"]');
  function inlay(mask){
    if(!marks.some((n,i)=>n!==null&&(mask&(1<<i))))return '';
    let art=R(464,472,119,36,15,'#163945',rim,2.4)+R(467,475,113,30,13,'none','#d5aa60');
    for(let i=0;i<3;i++){
      const n=marks[i],filled=n!==null&&(mask&(1<<i));
      art+=G(486+37*i,490,C(0,0,13,'#0e242e','#d2a15b',.9)+
        (filled?'<g transform="scale(.67)">'+glyph(i,n,metal)+'</g>':star(0,0,.49,'#996637')));
    }
    return hot('inlay','Inspect the three brass inlays',art,524,490,124,44);
  }
  function marked(mask){
    return marks.map((n,i)=>n!==null&&(mask&(1<<i))?designs[i][n].toLowerCase():null).filter(Boolean);
  }
  return {clear,apply,tray,inlay,impression,marked,snapshot};
})();
