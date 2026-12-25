/* Original cut-paper illustrations. Everything, including the tiny portraits,
   is drawn locally. The miniature case covers use the same plates. */
const ink = '#231e39', cream = '#fff9e7';
const group = (transform, contents) => '<g transform="' + transform + '">' + contents + '</g>';
function sparkle(x,y,s,fill=cream) {
  return group('translate('+x+' '+y+') scale('+s+')','<path stroke-width="2.6" fill="'+fill+'" d="M0-17Q2-2 14 0Q2 2 0 17Q-2 2-14 0Q-2-2 0-17Z"/>');
}
function littleStar(x,y,s,fill='#ffdf59'){
  return group('translate('+x+' '+y+') scale('+s+')','<path fill="'+fill+'" stroke-width="3.5" d="M0-17 5-6 17-5 9 4 11 16 0 10-11 16-9 4-17-5-5-6Z"/>');
}
function city(y,wall,windows) {
  return Array.from({length:13},(_,i)=>{
    const h = [34,70,43,86,30,58,98,68,42,73,55,89,33][i];
    return group('translate('+(i*40-12)+' '+(y-h)+')','<path fill="'+wall+'" stroke-width="3" d="M0 130V0h42v130"/><path stroke="'+windows+'" stroke-linecap="butt" stroke-width="7" d="M10 10v10m11-10v10m10 4v10M11 40v10m12 0v9"/>');
  }).join('');
}
function moonPlate(){
  return `
    <rect width="480" height="315" fill="#5349c5" stroke="none"/>
    <path d="M0 123Q41 110 48 137Q88 112 108 163Q154 138 169 213H0M480 91Q448 78 429 115Q398 105 373 155Q324 153 319 211H480" fill="#a691f0" stroke-width="3"/>
    <path d="M0 161Q24 149 37 174Q83 158 95 194H0M480 135Q447 130 438 157Q396 149 386 197H480" fill="#d3bbfc" stroke-width="3"/>
    ${city(258,'#373477','#ffb977')}
    <g fill="#e7e0ff" stroke="none">
      <circle cx="23" cy="33" r="3"/><circle cx="112" cy="33" r="3"/><circle cx="61" cy="102" r="3"/><circle cx="428" cy="61" r="3"/><circle cx="373" cy="106" r="2.5"/><circle cx="298" cy="28" r="3"/><circle cx="157" cy="75" r="2.5"/>
    </g>
    ${sparkle(65,49,1.14)}${sparkle(127,101,.63)}${sparkle(453,32,.73)}
    <path d="M0 246H480V320H0Z" fill="#ff977f"/><path d="M0 268H480M0 304H480" stroke="#d85e69" stroke-width="2"/>
    <ellipse cx="243" cy="270" rx="191" ry="19" fill="#c45268" stroke="none"/>
    <path d="M144 253Q151 207 195 204L277 208Q318 216 329 260Q248 277 144 253Z" fill="#aebeff"/>
    <path d="M205 234L229 258 251 232" fill="#ffe17b"/>
    <path d="M130 157C101-13 352-40 340 145" stroke-width="21" fill="none"/>
    <path d="M130 157C101-13 352-40 340 145" stroke-width="11" stroke="#6fedd9" fill="none"/>
    <circle cx="234" cy="144" r="107" fill="#f3a342"/>
    <path fill="#ffe273" stroke="none" d="M133 132A101 101 0 0 1 314 83C332 158 302 214 230 223Q165 229 133 169Z"/>
    <circle cx="234" cy="144" r="107" fill="none"/>
    <g fill="#f5b04a" stroke="none">
      <ellipse cx="192" cy="82" rx="17" ry="12" transform="rotate(-28 192 82)"/><circle cx="215" cy="69" r="6"/><circle cx="285" cy="104" r="10"/><circle cx="270" cy="89" r="4"/><circle cx="195" cy="199" r="7"/><circle cx="210" cy="208" r="4"/>
    </g>
    <path d="M164 95Q176 70 200 65" stroke="#fff4b9" stroke-width="5" fill="none"/>
    <g fill="#fa9065" stroke="none"><ellipse cx="179" cy="163" rx="15" ry="8"/><ellipse cx="273" cy="163" rx="15" ry="8"/></g>
    <g fill="none" stroke-width="5">
      <path d="M174 116q10-8 22-4m46 3q10-6 21 3M176 136q12 13 27 1m32 0q13 13 27 0"/>
      <path d="M221 148l-5 8 8 1" stroke-width="3.5"/>
    </g>
    <ellipse cx="220" cy="178" rx="9" ry="11" fill="#703654" stroke-width="4"/>
    <path d="M214 183q6-7 12 0" fill="#ff9d8b" stroke-width="2.5"/>
    <g fill="#69e4d4"><rect x="114" y="115" width="36" height="71" rx="18" transform="rotate(-6 132 151)"/>
    <rect x="311" y="111" width="43" height="75" rx="20" transform="rotate(8 333 147)"/></g>
    <path d="M332 128l-5 33M129 132l2 31" stroke="#21848b" stroke-width="7"/>
    <path d="M332 179Q330 201 293 200L265 195" stroke-width="7" fill="none"/>
    <rect x="244" y="185" width="28" height="16" rx="8" fill="#575477" transform="rotate(8 258 193)"/>
    <path d="M349 151C410 139 372 215 362 186C353 155 419 157 413 201S369 229 381 206Q393 186 423 221L427 253" fill="none" stroke-width="5"/>
    ${littleStar(372,174,.67)}${littleStar(397,204,.69)}
    <g transform="translate(40 206) rotate(-5)">
      <path d="M60 14Q96 8 84 36Q79 47 60 43" fill="none" stroke-width="13"/><path d="M60 14Q96 8 84 36Q79 47 60 43" stroke="#fff4d5" fill="none" stroke-width="6"/>
      <path d="M0 0h66v42q0 17-18 17H18Q1 59 0 42Z" fill="#fff3cd"/><ellipse cx="33" cy="1" rx="33" ry="7" fill="#773950"/>
      ${littleStar(33,31,.85,'#ffb545')}
      <path d="M22-14q-10-10 0-18t-1-18M41-15q9-8 2-15" fill="none" stroke="#fff5e0" stroke-width="4"/>
    </g>
    <g transform="translate(321 227)">
      <path d="M0 36 17 2Q19-3 29-3H99Q107-3 109 4L125 36V54H0Z" fill="#978bef"/>
      <path d="M1 36H125V54H1Z" fill="#6c57bc"/><circle cx="95" cy="12" r="5" fill="#ff8258" stroke-width="3"/>
      <path d="M31 9h8m10 0h8m10 0h8M26 23h8m10 0h8m10 0h8" stroke-width="6"/>
      <path d="M16 45h28" stroke="#fff1ba" stroke-width="4"/>
    </g>
    <path fill="none" stroke="#fff8dc" stroke-width="7" d="m371 57 25-8-15 33 26-7m-54-43 13-5-6 18 13-4"/>
    <path d="M151 287h97l10 15H149Z" fill="#fff0a7" stroke-width="3"/><path d="M171 294h31m8 0h18" stroke-width="2.5"/>
  `;
}
function crabPlate(){
  const legs=[0,1,2].map(n=>group('translate('+(-n*4)+' '+(n*21)+')','<path d="M163 164 93 147Q77 145 57 197L100 167 144 191Z" fill="#f45650"/>')).join('');
  return `
    <rect width="480" height="315" fill="#ffce59" stroke="none"/>
    <g stroke="none" fill="#fff19d">${Array.from({length:14},(_,i)=>'<path d="M233 164 196-148H262Z" transform="rotate('+(i*360/14)+' 233 164)"/>').join('')}</g>
    <path d="M0 216Q164 204 480 221V315H0Z" fill="#79d6d5"/>
    <ellipse cx="223" cy="263" rx="192" ry="26" fill="#389ca7" stroke="none"/>
    ${legs}${group('translate(438 0) scale(-1 1)',legs)}
    <path d="M125 182Q60 178 73 111M302 157Q372 152 366 102" fill="none" stroke-width="33"/>
    <path d="M125 182Q60 178 73 111M302 157Q372 152 366 102" fill="none" stroke="#ff6956" stroke-width="22"/>
    <path fill="#ec4943" d="M75 132C8 141 0 52 54 28L70 79 105 37C149 78 123 126 75 132Z"/>
    <path fill="none" stroke="#ffb17a" stroke-width="9" d="M39 59q-17 32 10 51"/>
    <path d="M102 164C110 93 308 83 328 165Q338 227 276 238Q185 257 125 218Q99 200 102 164Z" fill="#e84447"/>
    <path d="M105 162Q143 99 255 118Q309 129 320 158C313 231 111 226 105 162Z" fill="#ff7258" stroke="none"/>
    <path d="M168 130 161 84m91 41 12-45" stroke-width="24"/><path d="M168 130 161 84m91 41 12-45" stroke="#f45547" stroke-width="14"/>
    ${[159,264].map((x,i)=>'<circle cx="'+x+'" cy="'+(80-i*5)+'" r="33" fill="#fff8dd"/><ellipse cx="'+(x+10)+'" cy="'+(84-i*5)+'" rx="11" ry="15" fill="'+ink+'"/><circle cx="'+(x+13)+'" cy="'+(78-i*5)+'" r="4" fill="white" stroke="none"/>').join('')}
    <path d="M141 32l33 4m68 0 33-10M191 163q23 23 45-4" fill="none" stroke-width="7"/>
    <path d="M138 166h23m101-7h23" stroke="#cc3c56" stroke-width="11"/>
    <g transform="rotate(7 285 257)"><path d="M167 219H395L427 296H130Z" fill="#fffae5"/>
      <path d="M182 237h93m-99 14h80m-86 21h88" stroke="#6399cf" stroke-width="3"/>
      <text x="179" y="268" font-family="monospace" font-size="17" font-weight="bold" fill="#34365e" stroke="none">⅓ cup</text>
      <ellipse cx="338" cy="260" rx="46" ry="25" fill="none" stroke="#ef5252" stroke-width="6"/>
      <path d="m315 259 17 10 29-20" stroke="#ef5252" stroke-width="7" fill="none"/>
    </g>
    <g transform="rotate(13 375 100)">
      <path d="M358 124V79Q315 31 375 26Q436 30 393 79V124Z" fill="#8b60c9"/>
      <path d="M354 46q7-11 23-10" stroke="#d4b8ff" fill="none" stroke-width="6"/>
      <rect x="319" y="121" width="112" height="32" rx="6" fill="#8151ae"/>
      <path d="M327 154h96v12h-96Z" fill="#e84550"/>
      <path d="M395 69Q418 26 438 66Q457 110 410 122Q374 122 355 96Q349 73 395 85Z" fill="#ff7659"/>
    </g>
    ${sparkle(451,194,.86)}${sparkle(32,222,.76)}${sparkle(210,69,.81)}
    <g transform="translate(38 258) rotate(-9)"><rect width="81" height="36" rx="8" fill="#7254af"/><rect x="8" y="7" width="65" height="21" rx="4" fill="#e64859" stroke-width="3"/></g>
  `;
}
function fishPlate(){
  return `
    <rect width="480" height="315" fill="#ff976f" stroke="none"/>
    <circle cx="327" cy="117" r="92" fill="#ffe382" stroke="none"/>
    <path d="M0 57Q31 54 41 40T96 40Q118 37 139 57ZM333 82Q357 51 378 62Q404 22 433 52Q449 46 480 78Z" fill="#ffdfbd" stroke-width="3"/>
    ${city(285,'#755887','#ffe6a3')}
    <rect y="268" width="480" height="47" fill="#45476f"/>
    <path d="M0 291H480" stroke-dasharray="46 33" stroke="#ffedbd" stroke-linecap="butt" stroke-width="6"/>
    <g transform="rotate(-7 247 170)">
    <path d="M146 153Q62 87 28 90L53 154 25 218Q106 223 149 184" fill="#17809b"/>
    <path d="M50 110l30 46-26 42 79-32Z" fill="#52d4bf" stroke="none"/>
    <path d="M176 104 167 47Q223 42 281 96L288 108Z" fill="#2590a7"/><path d="M189 59l18 37m9-28 15 28" stroke-width="3.5"/>
    <path d="M105 164Q110 103 192 99L309 89Q389 83 420 150Q445 215 352 227L190 231Q110 224 105 164Z" fill="#67e5c7"/>
    <path d="M115 189Q228 204 304 178Q360 166 410 197Q387 224 321 225L179 226Q130 219 115 189Z" fill="#fdf2c1" stroke="none"/>
    <path d="M295 94Q253 150 301 223" fill="none" stroke-width="4"/>
    ${[135,183,231].map((x,i)=>group('translate('+x+' '+(121-i*3)+')',`<rect width="39" height="49" rx="7" fill="#544a81" stroke-width="4"/><path d="M5 45q0-26 15-26t15 26Z" fill="${['#ffb1ae','#ffd166','#c0aaff'][i]}" stroke-width="3"/><circle cx="20" cy="33" r="2"/><circle cx="29" cy="33" r="2"/><path d="M7 17l8-8" stroke="white" stroke-width="3"/>`)).join('')}
    <path d="M289 167Q254 168 232 197Q278 208 302 184" fill="#2db5ad"/>
    <path d="M263 188l18-7" stroke-width="3"/>
    <circle cx="345" cy="142" r="38" fill="#fffcdd"/><circle cx="353" cy="143" r="24" fill="#292143"/>
    <path d="M361 131h-18l13 22" fill="none" stroke="white" stroke-width="5"/>
    <path d="M383 180q16 17 37-1" fill="none" stroke-width="6"/>
    <path d="M365 188h-19" stroke="#ff9982" stroke-width="9"/>
    ${[172,336].map(x=>group('translate('+x+' 225)','<circle r="30" fill="#373155"/><circle r="16" fill="#ffe5a7" stroke-width="4"/><circle r="6" fill="#c77862" stroke-width="3"/>')).join('')}
    <path d="M125 183h96" stroke="#e8524d" stroke-width="7"/>
    <rect x="224" y="71" width="81" height="29" rx="7" fill="#34365e"/>
    <text x="264" y="92" font-family="monospace" font-size="18" font-weight="bold" fill="#ffd367" stroke="none" text-anchor="middle" letter-spacing="3">PIER</text>
    </g>
    <g stroke-width="3" fill="#a8eee1"><circle cx="448" cy="97" r="12"/><circle cx="431" cy="69" r="6"/><circle cx="460" cy="53" r="4"/></g>
    ${sparkle(93,84,.87)}${sparkle(426,225,.81)}
    <path d="M440 266h16v13q18-1 18 10h-34Z" fill="#80df67" stroke-width="3"/>
  `;
}
function breadPlate(){
  return `
    <rect width="480" height="315" fill="#886acb" stroke="none"/>
    <path d="M0 0h480v206H0Z" fill="#a892ec" stroke="none"/>
    <path d="M0 32h480M0 86h480M0 147h480" stroke="#9070cf" stroke-width="2.5" stroke-dasharray="3 14"/>
    <rect x="273" y="-25" width="172" height="162" rx="14" fill="#fff3cd"/>
    <rect x="284" y="-23" width="150" height="148" rx="7" fill="#4945a8"/>
    <path d="M404 31Q365 35 393 68Q360 69 363 44Q371 16 404 31Z" fill="#ffe582" stroke-width="3"/>
    ${sparkle(315,38,.68)}${sparkle(410,82,.6)}
    <path d="M0 105Q17 74 53 89H344Q382 86 378 144V311H0Z" fill="#df7851"/>
    <path d="M0 114H358" stroke="#ffb772" stroke-width="8"/>
    <circle cx="23" cy="82" r="20" fill="#fcb46e"/>
    <path d="M16 220Q42 105 85 116L258 98Q312 97 330 212L291 265H55Z" fill="#ffefdb"/>
    <path d="M38 207q30 10 55-2m-30-63q24-2 36 14" stroke-width="3" fill="none"/>
    <g transform="rotate(-8 190 135)">
      <path d="M94 133C50 83 105 44 156 50Q189 20 237 42Q307 36 302 97Q299 123 280 128L281 216Q196 237 103 215Z" fill="#d47938"/>
      <path d="M103 122C77 76 129 59 159 64Q199 34 234 56Q289 53 287 98Q284 111 269 120L267 215H115Z" fill="#ffcc79" stroke="none"/>
      <path d="M130 81q-9 12-4 23m49-37q-11 13-7 27m50-30q-11 12-8 26" stroke="#b65c39" stroke-width="9" fill="none"/>
      <path d="M144 137q12 14 29 1m33 0q13 13 27 1m-56 24q11 13 22-1" fill="none" stroke-width="5"/>
      <path d="M130 157h17m85-1h17" stroke="#f08c62" stroke-width="12"/>
    </g>
    <path d="M0 221Q70 184 144 202Q204 171 266 169Q340 155 373 222L379 318H0Z" fill="#7f61cb"/>
    <path d="M16 230q42 27 45 83m13-99q52 26 58 99m10-102q53 33 60 102m0-122q60 33 73 122m-8-130q67 42 79 130" fill="none" stroke="#ccb1f9" stroke-width="28" stroke-linecap="butt"/>
    <path d="M-12 227Q61 175 142 191Q255 130 322 172Q377 202 379 249Q326 199 288 203Q233 194 157 235Q68 220-12 267Z" fill="#f6c3e2"/>
    <path d="M11 232Q63 199 149 212Q238 165 294 181" fill="none" stroke="#fff1d2" stroke-width="3" stroke-dasharray="7 7"/>
    <path d="M348 250H484V318H348Z" fill="#de765b"/><rect x="335" y="243" width="159" height="25" rx="5" fill="#ffb765"/>
    <path d="M370 226l-10 18m76-16 12 16m-48-85v-25m-13-1h28" stroke-width="7"/>
    <path d="M344 172Q353 121 388 146ZM417 144Q449 117 464 173Z" fill="#fc7460"/>
    <circle cx="403" cy="193" r="49" fill="#ff8970"/><circle cx="403" cy="193" r="38" fill="#fff7d5" stroke-width="4"/>
    <path d="M403 162v5m0 53v5m-32-32h5m54 0h5m-53 11 21-11 14-24" fill="none" stroke-width="4"/>
    <circle cx="403" cy="193" r="4" fill="#ff8465" stroke-width="3"/>
    <path d="M64 53h-24l20-22H37m41 4h16L79 18h15" stroke="#fff5bf" stroke-width="6" fill="none"/>
    ${sparkle(324,106,.88)}${sparkle(44,175,.6)}
  `;
}
function pigeon(x,y,s,body,chest,dir,judge){
  return group('translate('+x+' '+y+') scale('+(s*dir)+' '+s+')',`
    <path d="M-62 124Q-72 60-41 22C-73-67 57-75 44 18Q44 35 64 66Q87 98 67 143H-65Z" fill="${body}"/>
    <path d="M-40 24Q4 47 44 25L54 50Q14 81-52 48Z" fill="#46b49d" stroke-width="4"/>
    <path d="M-57 58Q-2 89 55 56Q93 145 26 149H-17Z" fill="${chest}" stroke="none"/>
    <path d="M-42 63Q-76 57-80 143L-46 130Q-15 119-42 63Z" fill="${body}" stroke-width="4"/>
    <path d="M-65 86l19 13m-22 4 15 10" stroke-width="5"/>
    <path d="M25 13 67 8 37-3Z" fill="#ffb84d" stroke-width="4"/>
    <circle cx="16" cy="-9" r="14" fill="#fff7d6" stroke-width="3.5"/>
    <circle cx="20" cy="-9" r="6" fill="${ink}" stroke-width="2"/>
    ${judge ? '<path d="M-27 56 1 80 32 56 42 73 22 107 2 88-15 109-40 76Z" fill="#fff5dd" stroke-width="4"/><path d="M-9-24l31 5" stroke-width="6"/><path d="M-37-35Q-57-52-30-58Q-22-77-7-61Q9-79 18-61Q40-62 35-39Z" fill="#ffdb6b" stroke-width="4"/>' : '<path d="M-21-46l-17-11m30 7-5-14" stroke-width="5"/>'}
  `);
}
function councilPlate(){
  return `
    <rect width="480" height="315" fill="#8fe0be" stroke="none"/>
    <circle cx="238" cy="137" r="119" fill="#f7e692" stroke-width="4"/>
    <circle cx="238" cy="137" r="105" fill="#ffeeb8" stroke="#e4a957" stroke-width="3" stroke-dasharray="4 9"/>
    ${[2,409].map(x=>group('translate('+x+' 0)','<path d="M7 0H63V221H7Z" fill="#f5d197"/><path d="M21 0V200M48 0V200" stroke="#c48462" stroke-width="7"/><path d="M0 0h72v24H0Zm0 192h72v23H0Z" fill="#fff0bd"/>')).join('')}
    <path d="M0 189Q100 163 240 179Q380 163 480 189V280H0Z" fill="#b35e46"/>
    ${pigeon(86,117,.85,'#7876a1','#c4bcda',1,false)}
    ${pigeon(395,115,.88,'#6a83a8','#b9d1e6',-1,false)}
    ${pigeon(232,101,1.08,'#505478','#a9afce',1,true)}
    <path d="M0 218H480V320H0Z" fill="#ab573a"/><rect x="-6" y="211" width="492" height="24" rx="3" fill="#ffb663"/>
    <path d="M0 291H480M19 258H115M370 258H461" stroke="#7b403f" stroke-width="4"/>
    <rect x="137" y="244" width="205" height="56" rx="7" fill="#f7cc63" stroke-width="4"/>
    <circle cx="152" cy="272" r="4" fill="#f7e7b0" stroke-width="3"/><circle cx="326" cy="272" r="4" fill="#f7e7b0" stroke-width="3"/>
    <path d="M173 272h35m63 0h35" stroke-width="3"/>
    ${littleStar(239,271,1.12,'#fffae1')}
    <g fill="#ff9d59" stroke-width="3">
      <path d="M173 207l7-10 7 11 9-9 9 10m-13 0 7-11 6 9 10-9 6 11M270 208l7-11 7 10 9-8 8 9"/>
    </g>
    <g transform="translate(356 185) rotate(-23)">
      <rect x="-75" y="-5" width="84" height="14" rx="5" fill="#c47a50" stroke-width="4"/>
      <rect x="-5" y="-24" width="34" height="52" rx="6" fill="#9e553f"/>
      <rect x="-8" y="-10" width="40" height="21" rx="3" fill="#ffd870" stroke-width="4"/>
    </g>
    ${sparkle(105,44,.8)}${sparkle(360,39,.88)}
  `;
}
const covers = [moonPlate,crabPlate,fishPlate,breadPlate,councilPlate].map(draw=>draw());
const coverDescriptions = [
  'A sleepy golden moon in a mint headset, with two stars caught in the telephone cord.',
  'A red crab wielding a giant rubber stamp over a pile of paperwork.',
  'A turquoise fish with wheels, lit windows and a mirrored seven in its eye, flying over a city.',
  'A loaf with three slashes asleep under a purple striped quilt beside an alarm clock.',
  'Three pigeons behind a wooden bench, the middle one with a spare foot. A gavel is ready.'
];
function plate(i,decorative=false){
  return '<svg class="plate" viewBox="0 0 480 315" '+(decorative?'aria-hidden="true"':'role="img" aria-label="'+coverDescriptions[i]+'"')+' xmlns="http://www.w3.org/2000/svg"><g stroke="'+ink+'" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round">'+covers[i]+'</g></svg>';
}
function portrait(name){
  const n=Array.from(name).reduce((a,c)=>(a*31+c.charCodeAt(0))%65521,0);
  const bg=['#ffbfaa','#b2e2f5','#ead0ff','#ffe08c','#b9edc3','#feaacc'][n%6];
  const face=['#ff9165','#8d86e9','#ffda65','#70d4bf','#ee86bd','#acd1f6'][Math.floor(n/7)%6];
  const shape=[
    'M7 41V11l10 8q7-3 14 0l11-8v30Z',
    'M5 42V31Q4 14 24 14t19 17v11ZM24 14V7',
    'M7 41Q2 21 15 18Q8 2 17 5l7 10Q31 1 36 6q4 4-4 12 11 2 10 23Z',
    'M6 42V29Q0 21 9 14q4-3 9 2Q24 14 30 16q8-8 12 2 3 6-1 10v14Z',
    'M5 41V20l8-10 10 7 11-8 9 11v21Z'
  ][Math.floor(n/13)%5];
  return `<svg class="portrait" viewBox="0 0 48 48" aria-hidden="true" style="background:${bg}"><g stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path fill="${face}" d="${shape}"/><path d="M16 25v4m15-4v4" stroke-width="4"/><path d="${n%2?'M20 33q4 5 8 0':'M21 34h6'}" fill="none"/><path d="M10 31h3m22 0h3" stroke="#fff4dd"/></g></svg>`;
}
function token(i){
  const item=[
    '<circle r="24" fill="#ffbf3f"/><circle r="17" fill="#ffe276" stroke-width="2"/><path d="M5-12Q-5 4 12 4Q-4 21-12 1Q-13-10 5-12Z" fill="#ee994b" stroke-width="2.5"/>',
    '<path d="M-24 8V-6Q-23-20-5-20T13-5V8H25V19H-15Q-24 19-24 8Z" fill="#ffc756"/><circle cx="-6" cy="-2" r="10" fill="#ff805f"/><path d="M4 10v4m8-4v4m8-4v4" stroke-width="2"/>',
    '<path d="M-14-5Q4-26 26 0Q5 22-14 6L-25 16V-16Z" fill="#61d6d3"/><circle cx="10" cy="-3" r="3" fill="#211c35" stroke="none"/><path d="M-9-3q4 4 0 8" stroke-width="2" fill="none"/>',
    '<path d="M-18-24l8 5 9-5 9 5 10-5v48l-9-5-10 5-9-5-8 5Z" fill="#fffbed"/><path d="M-10-10H9M-10-3H9M-10 7h6m7 0h7" stroke-width="2.5"/>',
    '<path d="M-22 6-17-11-3-18 17-11 22 10 4 19-14 17Z" fill="#ffb052"/><path d="M-16-10 0 0l16-10M0 0l4 18" stroke-width="2.4" fill="none"/><circle cx="22" cy="-19" r="4" fill="#ffee87" stroke-width="2"/>'
  ][i];
  return '<svg viewBox="-42 -42 84 84" class="token" aria-hidden="true"><g stroke="'+ink+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><circle r="38" fill="'+digCases[i].color+'"/><circle r="32" fill="none" stroke-width="1.75" stroke-dasharray="2 5"/><g transform="rotate(-12)">'+item+'</g></g></svg>';
}
