// One-color cuts on the back of the transit stock.
function engraving(subject) {
  const hatch = (x,y,n,dx,dy,w,h) => {
    let d='';
    for(let i=0;i<n;i++) d+='M'+(x+i*dx)+' '+(y+i*dy)+'l'+w+' '+h;
    return '<path stroke-width=".95" d="'+d+'"/>';
  };
  const waves='<path d="M17 65q8 6 16 0 8 6 16 0 8 6 16 0 8 6 16 0M22 71q6 4 11 0 8 5 16 0 8 5 16 0 5 4 11 0"/>';
  const prints={
    seal:'<circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="42" stroke-width="1"/>'+
      '<path d="M21 52h59l-9 10H30zM30 52V40h41v12M26 40h48M40 40v-8h22v8M46 32l-2-8h8l2 8M35 44v4m6-4v4m6-4v4m6-4v4m6-4v4m6-4v4M21 44v8m58-8v8"/>'+
      '<path fill="currentColor" d="M23 56h53l-5 5H30zM45 25h7v3h-7z"/>'+waves+
      '<path d="M24 33l8-6m34-1 8 6M39 80h20M34 19q16-8 32 0" stroke-width="1.2"/>',
    tin:'<path d="M13 46l53-20 21 9 2 37-54 18-21-10zM13 46l21 8 53-19M34 54l1 36M14 54l20 8 53-19M46 37l-1-11q0-5 5-7l10-4q5-1 6 5l1 8M50 35l-1-9 12-5 2 9"/>'+
      '<path d="M54 49l12-4v14l-11 4zM59 56l3-1M41 79l42-14M20 62l1 14 9 4"/>'+
      hatch(17,58,5,0,4,12,5)+hatch(72,52,4,3,-1,0,9)+hatch(23,81,4,3,1,1,-17),
    bread:'<path d="M9 49Q0 25 21 17q16-7 32 4 17 10 5 27Q43 69 9 49ZM14 43Q13 24 33 23M25 51q-5-17 18-24M43 49q-8-7 9-16"/>'+
      '<path fill="#f7e8c9" d="M33 78q-9-24 13-34 25-12 40 4t-4 30q-23 13-49 0Z"/>'+
      '<path d="M37 70q-1-14 16-21m-5 25q-2-19 18-24M62 75q-1-17 15-21M73 72q4-11 10-10"/>'+
      hatch(35,72,5,4,1,-2,5)+hatch(52,77,8,4,-.5,-2,6)+hatch(11,42,6,3,1,-2,6),
    cello:'<g transform="rotate(31 50 50)"><path d="M46 34q-20-10-19 5c0 12 14 12 2 23Q12 82 34 92q16 5 31 0 23-10 6-30C59 51 73 51 73 39Q74 24 54 34L53 9q0-7-4-7t-4 6Z"/>'+
      '<path d="M47 13v47h6V13zM46 39Q18 22 34 47t-3 21Q20 88 46 90M57 37q20-6 7 11-7 8 2 17 10 20-11 24M45 8h9M42 13h16M42 18h16M38 61h23M47 80l-3-15h11l-3 15zM49 28v53m3-53v53" stroke-width="1.4"/>'+
      hatch(30,72,5,2,2,6,6)+'</g>',
    pear:'<path d="M46 31C39 39 42 45 27 55 5 70 16 92 44 92Q77 90 76 69C75 59 64 54 61 39Q58 26 46 31Z"/>'+
      '<path d="M50 33Q59 14 74 9M58 20Q44 4 23 14Q33 34 56 24M27 16l29 6M46 18l-3 3m-7-6 5 6M64 54q19 28-14 33M56 42q-10 0-13 9M25 63q-7 9-1 16"/>'+
      hatch(30,76,6,4,1,6,6)+hatch(52,62,4,3,1,5,5)+hatch(52,48,3,3,1,2,3),
    tree:'<path d="M40 80q10-23 5-33L30 31l17 11 2-22 5 22 13-14-12 23q-2 17 6 29M31 49q-15 5-19-7-10-15 8-20 0-15 15-13Q52-5 63 10q16-3 18 13 19 9 4 22-4 8-16 5M14 58q7-8 14-1 8-6 11-2M61 55q6-5 11 0 6-3 11 2"/>'+
      '<path d="M17 32q1-8 11-9m4-5q6-5 10 0m18 2q6-3 11 2m4 10q8-1 7 7M51 53l2 20M46 67l3 5M11 81q8 5 16 0 8 5 16 0 8 5 16 0 8 5 16 0 8 5 16 0M24 89h20m10 0h24"/>'+
      '<g fill="currentColor"><circle cx="23" cy="39" r="2"/><circle cx="38" cy="24" r="2"/><circle cx="71" cy="40" r="2"/><circle cx="57" cy="27" r="2"/></g>'
  };
  return '<svg class="engraving" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1">'+prints[subject]+'</svg>';
}
