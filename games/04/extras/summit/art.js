const portraits = [
`<circle cx="50" cy="50" r="50" fill="#dcad66"/>
<path d="M16 88Q15 67 22 47 12 30 28 17 42 3 65 15 84 19 77 48L89 92" fill="#2a3b3f"/>
<path d="M10 100Q12 78 39 71L61 70Q90 76 94 100" fill="#9d4031"/>
<path d="M36 58V75L53 88 64 74 61 47" fill="#ac694a"/>
<path d="M33 28Q33 40 29 42L25 40Q19 40 25 51L32 54Q40 69 55 69L64 65Q74 55 72 28L53 19Z" fill="#cf8a60"/>
<path d="M55 43 61 53 54 54M38 40Q43 37 50 40M60 39Q65 36 70 39M50 59Q57 61 62 58M36 50l6 3M67 49l-4 3" fill="none"/>
<path d="M38 44h10m13 0h8M45 44v2m20-2v2" stroke-width="2.7"/>
<path d="M23 39Q19 19 41 13 65 5 78 32 60 32 51 24 46 35 23 39" fill="#394246"/>
<path d="M28 34Q45 30 49 17M53 16Q59 27 73 27M31 28l10-7" fill="none" stroke="#ded3b6" stroke-width="3"/>
<circle cx="28" cy="56" r="4" fill="#ffdb80"/><path d="M20 78 32 67 54 90 66 66 81 76 67 100H40Z" fill="#f3e7c2"/><path d="M25 86 41 99M81 86 70 99" stroke="#f3be67" stroke-width="4"/>`,
`<circle cx="50" cy="50" r="50" fill="#98b9ad"/>
<path d="M8 100Q11 75 37 70V55L66 54V70Q88 76 94 100" fill="#254451"/>
<path d="M37 53V74L48 88 63 72V51" fill="#bd835a"/>
<path d="M68 33 65 52Q64 64 45 70 29 66 26 49L28 25 61 22Z" fill="#e1ae79"/>
<path d="M27 33Q17 33 21 24 17 16 32 17 33 6 46 11 56 5 65 14 79 15 75 28 81 32 71 49L60 43 57 29 47 34 40 30Z" fill="#643c2f"/>
<path d="M62 43Q72 35 71 46L65 54H60Q57 66 45 71L35 68 27 57 26 50Q36 58 43 54 51 52 55 56Z" fill="#794532"/>
<path d="M33 58q7 5 14 0" stroke="#f6d2a4" fill="none"/><path d="M39 43 35 51 41 52M29 40l6-1m10 1 9-2" fill="none"/>
<path d="M30 43h5m10 0h7" stroke-width="2.8"/><path d="M27 76 36 67 48 85 66 67 77 76 54 100H42Z" fill="#e3c269"/><path d="M19 93 29 83 40 99m36-15 9 10" fill="none" stroke="#699499" stroke-width="4"/>`,
`<circle cx="50" cy="50" r="50" fill="#d99374"/>
<path d="M22 51Q13 42 21 27 21 14 38 14 45 5 58 10 70 7 76 24 86 30 80 46L75 63 26 69Z" fill="#252d32"/>
<path d="M8 100Q8 76 37 72L62 70Q89 76 94 100" fill="#467364"/>
<path d="M37 54 35 75 52 89 65 74 59 49" fill="#744135"/>
<path d="M30 32 27 45Q19 40 24 52L31 55Q36 68 52 71 67 67 70 54L73 31 51 21Z" fill="#95573f"/>
<path d="M53 44 58 53 51 54M37 41l10-2m13 0 8 1" fill="none"/><path d="M38 45h8m14 0h7" stroke-width="2.8"/>
<path d="M46 59Q52 64 61 58" fill="#ffe1c1"/>
<path d="M22 41Q40 39 48 27 64 35 76 31L71 21Q47 5 27 27Z" fill="#242d30"/>
<path d="M21 36Q32 17 50 20 61 21 76 29L78 21Q55 3 32 17L21 23Z" fill="#f1c25f"/><path d="M26 26 30 30 35 21 41 24 46 17 53 21 60 17 65 24" fill="none" stroke="#a64e32"/>
<path d="M28 54q-10 12 0 13 9-2 0-13M72 51q-8 12 0 13 9-3 0-13" fill="none" stroke="#ffce6a" stroke-width="3"/>
<path d="M22 78 33 69Q48 92 65 69L77 78Q51 111 22 78Z" fill="#fff0cb"/><circle cx="50" cy="91" r="6" fill="#dba641"/>`
];
function portrait(i) {
 return `<svg class="portrait" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#292f30" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${portraits[i]}</g></svg>`;
}
const marks = {
 wave:'<path d="M3 9Q9 1 15 9T27 9M3 16Q9 8 15 16T27 16M3 23Q9 15 15 23T27 23"/>',
 gift:'<path d="M3 12H27V17H3ZM6 17V27H24V17M15 12V27M15 11Q2 12 6 5T15 11Q29 12 24 5T15 11Z"/>',
 map:'<path d="M3 7 11 3 19 7 27 3V23L19 27 11 23 3 27ZM11 3V23M19 7V27"/>',
 story:'<path d="M4 5H12Q15 5 15 9V26Q14 23 10 23H4ZM26 5H18Q15 5 15 9V26Q16 23 20 23H26Z"/>',
 arrow:'<path d="M4 15H26M18 7 26 15 18 23"/>',
 back:'<path d="M26 15H4M12 7 4 15 12 23"/>',
 quill:'<path d="M3 27 21 9M7 23Q5 13 12 8L27 3 23 16 16 17 20 20Q16 24 7 23Z"/>',
 check:'<path d="M5 15 12 22 25 8"/>',
 help:'<circle cx="15" cy="15" r="12"/><path d="M11 11a4 4 0 1 1 6 3.5Q15 16 15 18M15 22v.3"/>',
 close:'<path d="M6 6 24 24M6 24 24 6"/>'
};
function icon(name) {
 return `<svg class="icon" aria-hidden="true" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${marks[name]}</svg>`;
}

// Small studies from the envoys’ dispatch boxes.
const gifts = [
 '<path d="M5 25 12 18M6 17 13 24" stroke-width="4"/><path d="M10 17 17 9 18 13 23 11 14 21Z" fill="#efe9ca"/><path d="M20 6 28 2 25 9 23 8 20 10Z" fill="#fff3cd"/>',
 '<path d="M6 27V4"/><path d="M6 5C14 0 17 10 26 5V18C17 23 15 13 6 18Z" fill="#b84831"/><circle cx="6" cy="3" r="1.5"/>',
 '<path d="M11 26 3 12Q2 5 9 6 12 0 17 5 23 2 24 9 30 11 26 16L19 26Z" fill="#ecc88a"/><path d="M15 22 9 8M16 20 17 6M18 22 23 11"/><circle cx="15" cy="21" r="4" fill="#bb563b"/>',
 '<path d="M12 18 25 3 28 6 15 21Z" fill="#d2a261"/><path d="M3 17Q1 28 12 27 19 26 18 18Z" fill="#daaa61"/><ellipse cx="10.5" cy="17" rx="7.5" ry="3" fill="#fff4cc"/>',
 '<path d="M19 11Q29 7 27 15 26 19 20 19"/><path d="M3 9 7 24Q13 27 19 24L23 9Z" fill="#76a396"/><ellipse cx="13" cy="9" rx="10" ry="4" fill="#f1ca7e"/><path d="M10 15 13 21" stroke="#fff4cd"/>',
 '<path d="M4 20 19 3 27 10 12 27Z" fill="#c9954d"/><path d="m8 16 4 4m-1-8 4 4m0-8 4 4"/><circle cx="21" cy="9" r="1.3"/>',
 '<path d="M3 20Q2 14 12 14L18 8 26 10 27 22H4Z" fill="#c89861"/><path d="M4 19H26M12 14l6 5"/><path d="M8 16 12 13 16 16 13 19Z" fill="#b1452f"/>',
 '<path d="M3 10 22 3 25 14 7 21Z" fill="#d9b670"/><path d="M4 13H27V25H4Z" fill="#f4d599"/><path d="M20 14V24M8 17H16M8 21H13" stroke-dasharray="2 2"/>',
 '<path d="M6 26Q3 18 13 14T20 4M10 27Q7 21 16 17T24 4" stroke-width="3"/><path d="M6 21 10 23M9 17 14 19M16 13 20 15M20 9 24 11M6 25 2 27M8 26 6 29"/>'
];
function gift(i){
 return `<svg class="icon" aria-hidden="true" viewBox="0 0 30 30" stroke="#82512c" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" fill="none">${gifts[i]}</svg>`;
}
