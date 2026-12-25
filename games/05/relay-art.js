/* Cutaway seals for the listening sea. The three outer facets keep the count
   of received exchanges. The same miniature accompanies each signed reply. */
(function(root){
  'use strict';
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const colors={reef:'#8ce6d6',unlit:'#ffd085',tides:'#a3ddff',kites:'#fea783',glass:'#cbb5fc',salt:'#ffbed2'};
  const base={reef:'#103c42',unlit:'#5b301f',tides:'#193953',kites:'#492b46',glass:'#332a58',salt:'#562e51'};
  const figures={
    unlit:()=>`<g stroke="#ffc18a" stroke-width="1" opacity=".8">${repeat(13,j=>`<path d="M-39 ${6*j-36}h78" stroke-dasharray="1 1 4 2" transform="rotate(-20)"/>`)}</g>
      <circle r="19" cx="4" cy="-2" fill="#020919" stroke="#fff1bc" stroke-width="1.5"/>
      <circle r="23" cx="4" cy="-2" fill="none" stroke="#ffc067" stroke-dasharray="1 3" stroke-width="2"/>
      <path d="M-21-26Q-1-18-15 0T-31 31" fill="none" stroke="#ffe0a6"/>
      <circle r="8" cx="-20" cy="12" fill="#010915" stroke="#ffa35c"/>`,
    reef:()=>`<g fill="none" stroke="#a2ffe4">${repeat(26,i=>`<path d="M-2 2Q2 -${18+i*.5} ${15+i*.74} -4Q${20+i*.65} 7 -2 2" transform="rotate(${i*14})" opacity=".51"/>`)}</g>
      <circle r="9" fill="#123d49" stroke="#fddaa2"/><circle cx="-2" cy="-2" r="4" fill="#fff1c7"/>`,
    tides:()=>`<path d="M-42-32H42V-16L20-10L10-16L-3-7L-19-12L-33-4Z" fill="#90d5fd" opacity=".56"/>
      <path d="M-32-5L-19-12L-3-7L10-16L20-10L35-15" stroke="#edffff" fill="none"/>
      <g transform="translate(-2 9)" fill="none" stroke="#9fe7fb">${repeat(8,i=>`<ellipse rx="${8+i*4}" ry="${7+i*2}" stroke-dasharray="4 1 19 1" opacity="${1-i*.104}"/>`)}</g>
      <path d="M-3-20Q5-3-2 9" fill="none" stroke="#c3fcff"/><circle cx="-2" cy="9" r="5" fill="#fff8d5"/>`,
    kites:()=>`<g stroke="#f5a0ad" fill="none" opacity=".56">${repeat(9,i=>`<path d="M-38 ${30-i*5} Q-8 ${-7-i*4} 45 ${14-i*5}"/>`)}</g>
      ${['#fdb67c','#8ee9dc'].map((col,i)=>`<g transform="translate(${i?14:-13} ${i?-11:5}) rotate(${i?-24:16})" stroke="${col}">
       <path fill="${col}" fill-opacity=".72" d="M-17-1Q-9-3 0-13Q5-4 17-2L1 8Z"/>
       <path d="M0-12Q7 7-5 15T4 40 M2 6Q-8 12 4 27" fill="none"/></g>`).join('')}`,
    glass:()=>`<g transform="rotate(-14)">${['#8df3f2','#e1b5fa','#ffc581'].map((c,i)=>`<g transform="rotate(${60*i})" opacity=".9"><path d="M-14-26H13L18 22L-13 27Z" fill="${c}" stroke="${c}" fill-opacity=".25"/><path d="M-14-26L18 22M13-26L-13 27" fill="none" stroke="${c}" opacity=".58"/></g>`).join('')}</g>
      <path d="M-8 0Q0-8 8 0Q0 8-8 0Z" fill="#142339" stroke="#fff9ee"/><circle r="2" fill="#fff4b8"/>`,
    salt:()=>`<g stroke="#ffdada" stroke-width=".75">${[[-17,-10,11],[19,3,11],[-12,16,12],[4,-5,18]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) scale(${r/16}) rotate(${i*18-33})">
      <path fill="#f3a5bd" d="M0-19L16-9V9L0 19L-16 9V-9Z"/><path d="M0 0L16-9V9L0 19Z" fill="#713e75"/>
      <path fill="#ffe1ce" d="M0-19L16-9L0 0L-16-9Z"/><path fill="none" d="M-11-6V6L-5 10V-3Z M6 2V8L11 5V-2Z"/></g>`).join('')}</g>`
  };
  let uid=0;
  function seal(key,count=0){
    const id='seal-'+(++uid),color=colors[key];
    return `<svg class="relay-seal" viewBox="-48 -48 96 96" aria-hidden="true">
      <defs><clipPath id="${id}"><circle r="33"/></clipPath></defs>
      <circle r="43" fill="#09121f" stroke="${color}" stroke-opacity=".46" stroke-dasharray="1 3"/>
      <circle r="33" fill="${base[key]}" stroke="${color}" stroke-opacity=".66"/>
      <g clip-path="url(#${id})">${figures[key]()}</g>
      <g stroke="${color}" fill="none">${repeat(3,i=>`<path d="M-12 37Q0 41 12 37" transform="rotate(${(i-1)*42})" stroke-width="${i<count?3:1}" opacity="${i<count?1:.4}"/>`)}</g>
    </svg>`;
  }
  root.RelayArt={seal,colors};
})(globalThis);
