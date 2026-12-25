(function(){
"use strict";
const pi=Math.PI;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join("");
const star=(x,y,r=5)=>'<path transform="translate('+x+' '+y+') scale('+r/10+')" fill="currentColor" stroke="none" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10Z"/>';
const rays=(cx,cy,n,r1,r2)=>repeat(n,i=>'<path transform="translate('+cx+' '+cy+') rotate('+360*i/n+')" d="M0 '+r1+' V'+(r2-(i%2?7:0))+'"/>');
const svg=(vb,b)=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" viewBox="'+vb+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+b+'</svg>';
const messenger=svg("0 0 260 219",`
<defs>
 <linearGradient id="plumage" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#38504c"/><stop offset=".5" stop-color="#14282b"/><stop offset="1" stop-color="#091a1c"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fae8a4"/><stop offset="1" stop-color="#cba05b"/></radialGradient>
 <linearGradient id="bill"><stop stop-color="#b07d3f"/><stop offset=".4" stop-color="#f8d891"/><stop offset="1" stop-color="#ac6f3a"/></linearGradient>
</defs>
<g color="#dec27c" stroke="#d4ae69">
 <g opacity=".63" stroke-width=".75">${rays(133,94,64,69,85)}</g>
 <circle cx="133" cy="94" r="63" stroke-width=".7"/>
 <circle cx="133" cy="94" r="58" fill="url(#halo)"/>
 <g stroke="#826332" stroke-width=".5" opacity=".66">${repeat(29,i=>{let y=i*3.86-54;let dx=Math.sqrt(55*55-y*y);return '<path d="M'+(133-dx)+' '+(94+y)+'h'+2*dx+'"/>'})}</g>
 ${star(37,87,9)}${star(66,46,5)}${star(214,49,10)}${star(231,75,4)}${star(58,114,4)}${star(99,16,6)}${star(32,147,4)}${star(198,154,5)}
 <g stroke-width="1.2"><path d="M22 179q33-36 60-47l26-29 13 30-45 38-54 15 12-10-19 6z" fill="#102326"/>
 <path d="m27 178 54-29-44 30M41 175l36-10-29 11" stroke="#537069"/>
 <path d="M120 159l-4 23-11 5m12-5 8 5m17-26-2 21-7 6m7-6 10 5" stroke="#091517" stroke-width="7"/>
 <path d="M120 159l-4 23-11 5m12-5 8 5m17-26-2 21-7 6m7-6 10 5" stroke="#bc9555" stroke-width="2.5"/>
 <path fill="url(#plumage)" d="M77 149q-7-40 24-62l14-10q10-8 9-21-2-26 27-29 26-4 36 23l-5 14-13 6q-8 12-1 27 16 41-17 68l-3 9-7-4-10 4-7-5-8 3-10-9z"/>
 <path d="M149 76q-1 13 10 18l-3-7 11 12-2-12m-36-16q2 15 14 21l-4-11 12 16m-28-14q7 12 14 16m6-36q7 13 17 10m-15-41q-16 7-16 21m9-14-6 17m11-18-5 12m4 10 9 10m-5-14 8 7m-1-30q9-4 20 7m-23-3 13 1" stroke="#708079"/><path d="M158 92q17 42-11 65m13-54q6 23-4 40m-3-37q7 17 0 31m-4-26-1 18m13 13-10 17m-11-3-3 9m-8-10 2 11" stroke="#49635f"/>
 <path fill="#132529" d="M173 54l15-3q20 2 36 18-28-4-47-2l-9-5z"/>
 <path d="m176 54 12-3q20 2 36 18-21-9-48-9" fill="url(#bill)" stroke="#d5aa60"/>
 <path d="M186 56h5" stroke="#3b372d" stroke-width="2"/>
 <circle cx="164" cy="50" r="8" fill="#081719" stroke="#826e4b"/><circle cx="164" cy="50" r="5.6" fill="#edb24d" stroke="none"/><circle cx="165" cy="50" r="3.5" fill="#0a191a" stroke="none"/><circle cx="166" cy="48" r="1.6" fill="#fff9da" stroke="none"/>
 <path d="M151 50q8-11 22-6" stroke="#9eaa8c"/>
 <path d="M125 85q-35-9-50 37L43 163q-4 9 17 2l-3 6 16-6-3 6q33-5 58-31 34-41-3-55Z" fill="url(#plumage)"/>
 <g stroke="#658079" stroke-width="1.1">
 <path d="M47 164q34-18 50-42-9 24-37 43 29-8 52-43-5 19-38 46 32-16 47-44-1 17-28 37m9-4q21-14 31-37M75 132l-19 24M89 106q10-19 29-18"/>
 ${repeat(4,i=>'<path d="M'+(87+i*7)+' '+(111-i*4)+'q3 10 12 4 2 9 12 3 3 5 10 2"/>')}
 </g>
 <g transform="translate(202 65) rotate(-13)" stroke="#d8ae68">
  <path d="M0 0q-10 7 0 12 12-5 0-12m0 12v8" stroke-width="2"/>
  <rect x="-18" y="16" width="36" height="25" rx="1" fill="#edcf90"/>
  <path d="M-18 16 0 30 18 16M-18 41l14-14m22 14L4 27" stroke="#916039"/>
  <circle cy="29" r="4" fill="#a74326" stroke="#793918"/>
 </g></g>
 <g transform="translate(0 3)"><path d="m59 184 125 0 25 7-125 2z" fill="#b79052" stroke="#c6a066"/><rect x="70" y="190" width="129" height="15" rx="3" stroke="#533217" fill="#392f23"/><path d="M79 193h112v8H79Z" fill="#88704a" stroke="none"/><path d="M85 195h101M89 199h92" stroke="#d3ae6e" stroke-width=".8"/></g>
</g>`);
const watermark=svg("0 0 360 176",`
<g stroke="currentColor" stroke-width="1.3">
 <g transform="translate(180 88) scale(1.7 1)"><circle r="71" stroke-dasharray="1 4"/><circle r="67" stroke-width=".6"/><circle r="62" stroke-width=".5"/>${rays(0,0,90,68,82)}</g>
 <circle cx="180" cy="88" r="49"/><circle cx="180" cy="88" r="44" stroke-dasharray="1 4"/>
 <path d="M124 68q-37 4-95-24 13 23 83 36-38-2-66-15 17 24 65 26-24 3-39-1 12 14 41 13-12 5-23 4 11 10 27 5l14-14m-7-23q-39-4-84-24m86 34-55-8m54 20-30 0"/>
 <path d="M236 68q37 4 95-24-13 23-83 36 38-2 66-15-17 24-65 26 24 3 39-1-12 14-41 13 12 5 23 4-11 10-27 5l-14-14m7-23q39-4 84-24m-86 34 55-8m-54 20 30 0"/>
 <path d="M145 88Q180 48 215 88Q180 128 145 88Z" stroke-width="2.6"/><circle cx="180" cy="88" r="19"/><circle cx="180" cy="88" r="13" fill="currentColor"/><circle cx="185" cy="83" r="3.5" fill="#e1cd9e" stroke="none"/>
 <path d="M156 73q24-22 48 0m-48 30q24 22 48 0" stroke-width=".8"/>
 ${star(180,35,7)}${star(180,141,7)}${star(52,115,8)}${star(308,115,8)}${star(80,40,4)}${star(280,40,4)}
</g>`);
const cancellation=svg("0 0 178 90",`<g stroke="currentColor" stroke-width="1.7">
<g transform="rotate(-13 126 43)"><circle cx="126" cy="43" r="39"/><circle cx="126" cy="43" r="35"/><circle cx="126" cy="43" r="22.5" stroke-dasharray="1 3"/>
<path d="M95 34h62M95 53h62"/><g fill="currentColor" stroke="none" font-family="monospace" text-anchor="middle" font-weight="bold"><text x="126" y="48" font-size="12">00 : 01</text><text x="126" y="29" font-size="10">NIGHT</text><text x="126" y="66" font-size="10">POST</text></g></g>
${repeat(5,i=>'<path d="M4 '+(32+i*8)+'q12-9 26-2t26-2t29-2"/>')}</g>`);
document.getElementById("messenger").innerHTML=messenger;
document.getElementById("watermark").innerHTML=watermark;
document.getElementById("cancel").innerHTML=cancellation;
})();
