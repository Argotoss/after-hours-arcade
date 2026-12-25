/* Ink plates shared by the table, reading glass and ballot. */
document.getElementById('plates').innerHTML = `
<defs>
 <pattern id="engrave" width="4" height="4" patternUnits="userSpaceOnUse">
  <path d="M-1 1 1-1m-1 5 4-4M3 5l2-2" stroke="#1b3737" stroke-width=".86" opacity=".6"/>
 </pattern>
 <pattern id="linen" width="4" height="5" patternUnits="userSpaceOnUse">
  <path d="M0 2h4" stroke="#233d3a" stroke-width=".8" opacity=".5"/>
 </pattern>
 <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse">
  <circle cx="2" cy="2" r=".7" fill="#243b36" opacity=".56"/>
 </pattern>
 <clipPath id="frame"><circle cx="60" cy="60" r="56"/></clipPath>
 <symbol id="seal" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="1.7"/>
  <circle cx="32" cy="32" r="26.5" fill="none" stroke="currentColor" stroke-dasharray="1 3" stroke-width="1.6"/>
  <g stroke="currentColor" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
   <path d="M26 41l3-17h6l3 17m-11-18h10v-6l-5-4-5 4zm0-6h10M17 16l6 3m-7 6 7-3m18-3 6-3m-6 6 7 3M14 42q5 4 9 0t9 0 9 0 9 0m-32 5q3 2 6 0 4-4 8 0t8 0q3-3 6 0"/>
   <path d="m28 30 8 2m-5-13h2" stroke-width="3"/>
  </g>
 </symbol>
 <symbol id="eye" viewBox="0 0 24 24"><g stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round"><circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></g></symbol>
 <symbol id="close" viewBox="0 0 24 24"><path d="m5 5 14 14m0-14L5 19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></symbol>
 <symbol id="book" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="restart" viewBox="0 0 24 24"><path d="M4 10a8.3 8.3 0 1 1 1 7M4 4v6h6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="quiet" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="sound" viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="next" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="undo" viewBox="0 0 24 24"><path d="M3 9h11a6 6 0 0 1 0 12h-2M9 3 3 9l6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="tick" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <symbol id="clock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></g></symbol>
 <symbol id="star" viewBox="0 0 24 24"><path fill="currentColor" d="m12 0 2.4 9.6L24 12l-9.6 2.4L12 24l-2.4-9.6L0 12l9.6-2.4Z"/></symbol>
 <symbol id="lock" viewBox="0 0 24 24"><path d="M5 10h14v11H5zm3 0V7a4 4 0 0 1 8 0v3m-4 4v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
 <!-- Ivo, retired net maker -->
 <symbol id="juror-0" viewBox="0 0 120 120">
  <g clip-path="url(#frame)" stroke="#163239" stroke-width="2.1" stroke-linejoin="round">
   <path fill="#d2af71" d="M0 0h120v120H0z"/><path fill="url(#linen)" stroke="none" d="M0 0h120v120H0z"/>
   <path fill="#23424a" d="M10 124q2-22 18-31l20-9h26l28 12 19 29Z"/>
   <path fill="#bb6645" d="M49 73v20l22 21 5-35Z"/>
   <path fill="#e5b789" d="M35 41q5-24 34-18 25 4 21 34l5 8-7 4q2 15-12 21L53 79 35 65Z"/>
   <path fill="#a96c52" stroke="none" d="m49 44 31-5 7 7-14 3-10 5 2 9-9 2-1 9-10-10Z"/>
   <path fill="#d7cdaf" d="m54 45-6 15-2 12-10-6-4-11-5-2 5-4-6-5 3-13 18 2Z"/>
   <path fill="#e5af7e" d="M49 66q-10 3-12-9t11-4"/>
   <path d="m41 56 4 5m20-8 9-3m7-1 7 1m-7 3 5 10-6 1" fill="none" stroke-linecap="round"/>
   <path d="M67 56h5m12-2h3m-31 7h3m-9 8 5-2" fill="none" stroke-width="2.7"/>
   <path d="M50 60q5 12 14 8l11-3 10 1 5 4 2 15-3-3-1 11-4-2-5 10-5-4-4 4-4-4-4 1-12-11-7-9-1-11 5 3Z" fill="#ece0bf"/>
   <path d="M58 76q7-11 19-9 9 0 14 8-7 1-14-3-11 6-19 4Z" fill="#eee7d0"/>
   <path d="M72 77q5 3 11 0m-31-5 4 9m2-2 8 11m-2-11 4 6m5 0 2 7m8-11-2 11m5-12-1 5M35 46l1 5" fill="none" stroke-width="1.3"/>
   <path d="M31 43q-11-4-8-13 3-8 21-12 15-6 35 1 17 4 11 14L52 47Z" fill="#21434c"/>
   <path d="M31 45q30-20 59-14l12 5q-10 9-34 7l-22 7Z" fill="#152e35"/>
   <path d="M32 36q22-10 47-11M30 30l8-5m6 11 3 6m6-10 3 6" stroke="#c5b88d" fill="none" stroke-width="1.7"/>
   <path d="M8 123q2-19 29-34l-2-9 15 5 19 31 5 6 3-16 7-11 9 3-2 7 24 19Z" fill="#28505a"/>
   <path d="m35 92 20 9-7 2 13 14m20-3 5-9m-71 6 17-11" stroke="#94a197" stroke-width="1.5" fill="none"/>
  </g>
  <circle cx="60" cy="60" r="56" fill="none" stroke="#18373b" stroke-width="2.6"/>
 </symbol>
 <!-- Etta, former night diver -->
 <symbol id="juror-1" viewBox="0 0 120 120">
  <g clip-path="url(#frame)" stroke="#1d3132" stroke-width="2.1" stroke-linejoin="round">
   <path fill="#93b3a5" d="M0 0h120v120H0z"/><path fill="url(#engrave)" stroke="none" d="M0 0h120v120H0z"/>
   <path fill="#182e33" d="M29 81q-11 4-9-12-10-5-1-20-4-11 9-13l53-6q17-1 16 11 12 1 7 16 9 10-3 18 8 14-13 13L67 99Z"/>
   <path fill="#a45337" d="M6 121q5-23 42-32l27-3q32 8 38 35Z"/>
   <path fill="#965a40" d="m46 69 1 20-10 6q12 19 24 19l23-18-11-12 1-19Z"/>
   <path fill="#bc7956" d="M34 38q-6 28 1 36 8 13 17 14 12 1 25-16 14-4 9-17-2-7-9-3L72 33Z"/>
   <path fill="#854830" stroke="none" d="m45 82 10 1 10-13 4-16-13-5-2-9 17-1 8 17-5 16-14 12-7 2Z"/>
   <path fill="#1c3437" d="M30 49q-8-11 2-16l32-9 16 8 4 16-7 8-4-9-10-6-3-5-9 6q-8 9-12 4Z"/>
   <path d="M34 57q3-4 9-2m10-1q6-3 11 1M48 57l-4 10 6 1m-9 6q9 5 15-2m-17-13h3m13 0 4-1m20 4 3-4" stroke-linecap="round" fill="none"/>
   <path d="M37 63h3m17 1 6-1m-6 3 3-1m-7 14h-5" fill="none" stroke-width="1.2"/>
   <path d="M24 39q6-25 34-25 29 0 39 27l-7 1Q63 20 31 43Z" fill="#cf5038"/>
   <path d="M28 34q33-23 61 2" stroke="#f2bc77" fill="none" stroke-width="3"/>
   <path fill="#b54230" d="M77 21Q73 8 90 8q5 7 2 16 14-6 19 2l-8 13-16-6Z"/>
   <path d="m98 30-10-3-4-10" fill="none"/>
   <path d="M79 67q-5 5-1 12t7-1q1-8-4-10" fill="none" stroke="#e6c37c" stroke-width="3"/>
   <path d="M26 59q-8-3-2-10m1 18q-2 6 6 8m55-29q9-4 10 5m-4 8q8 6 1 10m-3 3q5 7-3 11" fill="none" stroke="#7b7f66" stroke-width="1.35"/>
   <path d="M27 92q6-4 15-7 1 12 17 19l21-17 10 7-8 24-24 2Z" fill="#e7c68e"/>
   <path d="m36 93 20 17 23-11m-55 1 11 13m68-7-13 11" fill="none" stroke-width="1.6"/>
  </g>
  <circle cx="60" cy="60" r="56" fill="none" stroke="#18373b" stroke-width="2.6"/>
 </symbol>
 <!-- Ro, counter clerk -->
 <symbol id="juror-2" viewBox="0 0 120 120">
  <g clip-path="url(#frame)" stroke="#1b3236" stroke-width="2.1" stroke-linejoin="round">
   <path fill="#ce8764" d="M0 0h120v120H0z"/><path fill="url(#dots)" stroke="none" d="M0 0h120v120H0z"/>
   <path d="M9 123q9-27 30-32l21-7 23 5q27 3 34 36Z" fill="#263e3f"/>
   <path fill="#c28965" d="m47 70-3 27 15 17 18-23-8-25Z"/>
   <path fill="#eac18b" d="M30 42q0-26 29-26t32 22l-5 19-9 17-13 8-13 7q-13-3-16-14l-5-5-3-16Z"/>
   <path fill="#b07958" stroke="none" d="m46 86 8-5 9-11 6-19-20-7 7-7 20 7 6 15-11 17-18 11Z"/>
   <path fill="#263b3c" d="M27 56q-6-4-3-17-10 1-6-9 6-14 25-16Q52 4 74 13l16-1-3 8q12 5 8 18l7 3q-2 18-13 19l-7 16-4-20-5-2-7-18 3-5Q47 44 31 39Z"/>
   <path d="M29 31q9-7 28-10m-25 13q18-1 30-9m15 0q11 6 9 20M79 27l-1 12" fill="none" stroke="#b9ac82" stroke-width="1.6"/>
   <path fill="#dca777" d="M73 56q2-8 8-6 11 8-5 16"/>
   <g fill="#e8d596" fill-opacity=".4"><circle cx="34" cy="56" r="10"/><circle cx="59" cy="56" r="10"/></g>
   <path d="M44 56q2-3 5 0m20-1 8-3M44 59l-5 9 8 1m-7 6 15-1m-24-18 5 1m19 0h5M30 43l9 1m13 0 10-2m-17 38h5" fill="none" stroke-linecap="round"/>
   <path d="m51 88 8 15 13-22 8 10-13 31H50L39 96l5-12Z" fill="#f3daaa"/>
   <path d="m59 103-8 5 5 4-2 12h14l-8-13 7-6Z" fill="#b14a35"/>
   <path d="m26 98 18-12-1 17 11 18H33l-4-10 7-6Zm51-14 14 11-4 10 7 4-15 13H64l11-23Z" fill="#3c5956"/>
   <path d="M21 109h8m51-13-8 20m-36-14 4 11" stroke="#95a897" fill="none" stroke-width="1.3"/>
  </g><circle cx="60" cy="60" r="56" fill="none" stroke="#18373b" stroke-width="2.6"/>
 </symbol>
 <!-- Six exhibits, drawn at the same engraving scale -->
 <symbol id="ev-A" viewBox="0 0 220 116">
  <g stroke="#203835" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
   <path d="M39 98 150 82l42 6-125 21Z" fill="url(#engrave)" stroke="none"/>
   <g transform="rotate(-9 110 58)">
    <path d="M44 34h130v65H44Z" fill="#d6b179"/>
    <path d="M44 34 96 10l21 1 57 23-65 41Z" fill="#d1a96b"/>
    <path d="M47 36 94 13l21 1 55 21-60 37Z" fill="url(#engrave)" stroke="none"/>
    <path d="M60 66V11l99 4-1 53-52 8Z" fill="#fff1cd"/>
    <path d="M68 20q4-6 7 1t9-1q3-5 6 1m-21 7 45 2m9 0h27M69 35q18 5 36 0 21 5 42 2M68 42l46 1m4 0 20 1m-59 7 21 1m7 0h32" fill="none" stroke-width="1.15"/>
    <path d="m44 34 70 42 60-42v65H44Z" fill="#f0d7a4"/>
    <path d="m44 99 53-36q11-7 21 1l56 35Z" fill="#eed099"/>
    <path d="m46 94 43-30-45-24Zm76-30 47-24-2 52Z" fill="url(#linen)" stroke="none"/>
    <path d="M119 60q10 3 4 11 3 9-7 10-7 6-13 1-9 0-9-9-6-5 1-10 0-8 10-7 7-7 14 4Z" fill="#aa3b29"/>
    <circle cx="109" cy="69" r="9" stroke="#efa973" fill="none"/>
    <path d="m104 69 4 4 6-8" stroke="#ffda91" fill="none"/>
   </g>
   <path d="M25 67h9m-13 7h9m155-42 9-2m-7 7 13-1M38 31l-4-5" fill="none" stroke-width="1.2"/>
  </g>
 </symbol>
 <symbol id="ev-B" viewBox="0 0 220 116">
  <g stroke="#173437" stroke-linejoin="round" stroke-width="1.9">
   <path d="M15 99h170l18-11h-45l-45 3Z" stroke="none" fill="url(#engrave)"/>
   <path d="M44 87v8q52 14 112-2v-8Z" fill="#ad8150"/>
   <ellipse cx="100" cy="85" rx="56" ry="12" fill="#e0b766"/>
   <path d="M57 28v53c0 12 84 12 84 0V28Z" fill="#f5e1b4"/>
   <path d="M57 27v54q0 7 25 7l-2-59Zm61 4-3 57q26-2 26-9V31Z" stroke="none" fill="url(#engrave)"/>
   <path d="M57 42q47 11 84 0M57 54q47 11 84 0M57 66q47 11 84 0M57 76q47 11 84 0m-70 3V33m13 2v52m15-52v52m15-52v52m14-56v53" fill="none" stroke-width=".6"/>
   <path d="m58 44 10 3 4-2 7 4 11 1 2 20 20-1 1-19 12-1 3-3 2 2 11-3" stroke="#af3d28" fill="none" stroke-width="3"/>
   <path d="M50 23v7q52 16 98 0v-7Z" fill="#c99750"/>
   <ellipse cx="99" cy="24" rx="49" ry="10" fill="#e4ba70"/>
   <ellipse cx="99" cy="23" rx="27" ry="5" fill="url(#engrave)"/>
   <path d="M92 22V10l7-4 7 4v12q-7 4-14 0Z" fill="#daa653"/>
   <path d="M167 35v56h-11V35l4-9h4Z" fill="#c69958"/>
   <path d="m165 44-37 18-9 3 8-7 33-20Z" fill="#d0a45f"/>
   <circle cx="162" cy="41" r="5" fill="#27443e"/>
   <path d="M40 43h10m-19 6h16m-7 24h7m125-30 6-3m-5 9 14-1" fill="none" stroke-width="1.2"/>
  </g>
 </symbol>
 <symbol id="ev-C" viewBox="0 0 220 116">
  <g stroke="#173438" stroke-linejoin="round" stroke-width="1.8">
   <path d="M26 92 103 12h60l34 78Z" fill="url(#engrave)" opacity=".36" stroke="none"/>
   <path d="M14 91q12-5 24-1t22 0 21 0 22-1 21-1 22 0 22 0 24 3m-163 5h24m4 5h35m1-6h58m-4 8h33" fill="none" stroke-width="1.4"/>
   <path d="m47 75 28 3 12-12 42 11 34-7-25 19H68Z" fill="#24423f"/>
   <path d="M61 79q57 10 93-4" stroke="#f2d492" fill="none"/>
   <path d="M81 75V53h24v20l-8 3Z" fill="#eacc8b"/>
   <path d="M83 69h22m-26-16h30m-20 0V41m11 10V40" fill="none"/>
   <path d="M70 53q-8-18 1-28m54 35q17-11 16-32" stroke="#2b7569" stroke-dasharray="3 4" fill="none"/>
   <path d="M112 73V59l12-5 3 3-10 5-1 12Z" fill="#af5636"/>
   <g fill="#5aab78" stroke="#234a42">
    <path d="m72 5 3 10 10-3-5 9 9 5-12 1-3 11-4-10-11 4 6-10-9-5 11-1Z"/>
    <path d="m145 7 2 11 13-4-7 10 10 4-12 2-5 10-4-10-12 4 6-10-9-6 13-1Z"/>
   </g>
   <circle fill="#fce4a6" cx="73" cy="22" r="4"/><circle fill="#fce4a6" cx="145" cy="24" r="4"/>
   <path d="m49 31-7 4m15-25-6-5m39 9 6-4m28 24-5 3m41 6 8 6m-2-27 10-4" fill="none" stroke-width="1.3"/>
  </g>
 </symbol>
 <symbol id="ev-D" viewBox="0 0 220 116">
  <g stroke="#193939" stroke-width="1.9" stroke-linejoin="round" transform="rotate(-12 105 59)">
   <path fill="url(#engrave)" stroke="none" d="M28 84h165l-10 12H41Z"/>
   <path d="M29 24h164v23q-15 7-1 16v23H29V64q14-10 0-16Z" fill="#f5d490"/>
   <path d="M37 31h147v13q-13 11 0 24v11H37V66q11-11 0-21Z" fill="none" stroke-width="1.1"/>
   <path d="M150 24v64" stroke-dasharray="3 3" fill="none"/>
   <path d="M88 39h49m-49 5h50m-49 6h38m-38 9h26m-27 6h30m-29 5h24m44-33h17m-17 6h13m-13 6h10m-11 16h18m-18 5h18" fill="none" stroke-width="1.3"/>
   <circle cx="65" cy="55" r="16" fill="url(#linen)"/>
   <path d="M52 59h25l-4 6H57Zm13-5V42l-10 12Zm4-10v10h6Z" fill="#fff0bd"/>
   <g transform="rotate(22 133 74)" stroke="#aa3d2c">
    <circle cx="131" cy="70" r="20" fill="#f8d499" fill-opacity=".7" stroke-width="2.8"/><circle cx="131" cy="70" r="17" fill="none" stroke-dasharray="2 2"/>
    <path d="m121 69 8 8 13-16" stroke-width="4" fill="none"/>
   </g>
  </g>
 </symbol>
 <symbol id="ev-E" viewBox="0 0 220 116">
  <g fill="none" stroke="#173439" stroke-width="1.8" stroke-linejoin="round">
   <path d="M7 89h34m10 11h114m13-3h30m-91-6h72m-164 4h50m-14 11h47m24-1h17M16 79h18m142-3h23" stroke-width="1.2"/>
   <path d="M24 69q86 14 145 0l32-11-23 30q-47 9-130 1Z" fill="#274946"/>
   <path d="M40 77q83 12 148-5l-7 9q-60 13-132 3Z" fill="#d27a4c"/>
   <path d="M130 72V10m3 2q17 7 35-1l-6 8 7 4q-18 6-36 0Z" fill="#b74e34"/>
   <path d="m135 26 9 32h38Z" fill="#ecd49c"/>
   <path d="m135 27 24 31h22Z" fill="url(#engrave)" stroke="none"/>
   <path d="m129 15-85 58m86-53 53 49m-58 0V32l-25 26" stroke-width="1.5"/>
   <path d="M49 72q3-18 13-23 14-6 19 7 11-22 24-5 11-5 18 10l5 15q-41 4-79-4Z" fill="#e5c186"/>
   <path d="M54 71q5-17 12-19l-3 14 12-9 4 4-6 12 16-19 4 2 2 14 10-15 12 3 8 17Z" fill="url(#engrave)" stroke="none"/>
   <path d="M80 55q-6 9-3 20m28-23-3 23M65 72l2-8m45-4 7 10m35-6v8" stroke-width="1.3"/>
   <path d="m53 26 3 3 10-2m10-14 6 4 8-3"/>
  </g>
 </symbol>
 <symbol id="ev-F" viewBox="0 0 220 116">
  <g stroke="#1b3738" stroke-width="1.7" stroke-linejoin="round">
   <path d="m21 83 21-58q32-8 68 2 30-11 68-3l20 61-78 12-13 5-8-6Z" fill="#b65c39"/>
   <path d="m26 80 21-60q27-8 63 5 32-13 65-6l16 63q-51-6-84 12-19-12-81-14Z" fill="#f6e5bb"/>
   <path d="m27 77 19-54q5-3 9-1L44 72l54 11 12-57q5 6 5 8l2 42 55-6-1-50 17 59q-48-4-81 13Z" stroke="none" fill="url(#engrave)" opacity=".64"/>
   <path d="m110 25-3 69m-55-64q19-3 44 4m-46 6q13-4 49 5m-51 2 34 4m-34 3 45 7m-50 0q23 1 49 8m30-34q21-8 42-5m-42 11q11-5 36-4m-36 11 30-4m-30 11 44-5m-43 18q5-11 9-4t9-2" fill="none" stroke-width="1.25"/>
   <path d="m134 82 6 26 5-6 7 2-5-25Z" fill="#b23b26"/>
   <path d="m142 65 7-24q5-24 50-38l-8 15-15 10h8l-17 10 8 1q-11 10-24 13Z" fill="#698b80"/>
   <path d="M138 72q15-32 51-60m-30 30 12-4m-5-4 3-10m-12 20 1-10" fill="none"/>
  </g>
 </symbol>
</defs>`;
