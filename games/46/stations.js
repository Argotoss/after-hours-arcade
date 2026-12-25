// Mirror Kitchen · small, self-contained prints for the two counters.
window.stationArt = function (kind, side) {
  const right = +side === 1;
  const ink = '#362535';
  const enamel = right ? '#22afa4' : '#ee5945';
  const shade = right ? '#12716f' : '#ac3540';
  const cream = '#fff5d6';
  let art;

  switch (kind) {
    case 'C':
      art = `
        <g transform="rotate(-6 50 54)">
          <path fill="#b86439" d="M7 35Q7 24 18 24H81Q92 24 92 35V80Q92 90 81 90H18Q7 90 7 80Z"/>
          <path fill="#efb765" d="M7 31Q7 20 18 20H80Q92 20 92 31V71Q92 81 81 81H18Q7 81 7 71Z"/>
          <path stroke="#ffdf91" stroke-width="4" d="M13 34Q13 26 20 26H43"/>
          <path stroke="#bc743f" stroke-width="2.5" d="M19 33H29M74 39H85M15 74H25M31 74H35"/>
          ${right ? `
            <path fill="#55a94a" d="M27 51Q49 55 68 49C86 44 91 66 75 72Q55 80 26 76Z"/>
            <path fill="#237055" stroke="none" d="M29 67Q63 70 82 59Q82 68 71 71Q51 77 29 74Z"/>
            <path stroke="#bce368" stroke-width="4" d="M39 59Q55 60 70 55"/>
            <ellipse fill="#d9ed92" cx="27" cy="63.5" rx="11" ry="12.5"/>
            <path stroke="#83af45" stroke-width="3" d="M27 57V60M21 66L24 65M31 65L33 67"/>
          ` : `
            <path fill="#70b846" d="M59 64Q66 45 74 47Q80 48 75 56Q86 50 87 58Q88 63 77 65Q86 71 79 75Q73 78 59 64Z"/>
            <path fill="#ff8828" d="M17 59Q38 54 56 53Q67 52 67 65Q67 80 54 77L17 66Q10 63 17 59Z"/>
            <path stroke="#ffcb58" stroke-width="4" d="M25 62L44 59"/>
            <path stroke="#b64a27" stroke-width="3" d="M39 70L41 65M51 55L50 61M55 75L56 70"/>
          `}
        </g>
        <g transform="translate(57 26) rotate(-26)">
          <path fill="#a2c4cd" d="M-48 -3H6V15H-22Q-42 14 -48 -3Z"/>
          <path fill="${cream}" stroke="none" d="M-44 -1H2V7H-32Q-39 6 -44 -1Z"/>
          <path fill="${enamel}" d="M0 -5L32 -7Q40 -7 40 0Q40 8 32 7L0 6Z"/>
          <path stroke="${cream}" stroke-width="4.5" d="M10 0h.1M30 0h.1"/>
        </g>`;
      break;

    case 'P':
      art = `
        <ellipse fill="#98b9c9" cx="55" cy="53" rx="41" ry="40"/>
        <ellipse fill="${cream}" cx="55" cy="48" rx="41" ry="40"/>
        <ellipse stroke="#3476aa" stroke-width="6" cx="55" cy="48" rx="34.5" ry="33.5"/>
        <ellipse fill="#fffbed" stroke="#5288a4" stroke-width="2.5" cx="55" cy="48" rx="26" ry="25"/>
        <path fill="#d5e4de" stroke="none" d="M33 59C23 36 51 13 73 32C53 24 30 40 33 59Z"/>
        <path stroke="#fff" stroke-width="3" d="M35 21Q41 16 48 16M80 71L76 74"/>
        <g transform="rotate(-7 17 50)" stroke-width="3.7">
          <path fill="#b4d2d7" stroke-width="3.3" d="M8 10Q11 3 14 10V28H15V9Q18 1 21 9V28H22V10Q25 3 28 10V32Q28 39 20 42V61H14V42Q8 39 8 32Z"/>
          <path fill="${enamel}" d="M12 52Q17 50 22 52L24 83Q24 92 17 92Q10 92 10 83Z"/>
          <path stroke="${cream}" stroke-width="3.5" d="M16 59L15 71M17 84h.1"/>
        </g>`;
      break;

    case 'S':
      art = `
        <path fill="${shade}" d="M5 78Q5 68 50 68T95 78V85C95 99 5 99 5 85Z"/>
        <path fill="${enamel}" d="M5 78C5 64 95 64 95 78C95 91 5 91 5 78Z"/>
        <path fill="#cc782c" d="M45 15H55V32H45Z"/>
        <path fill="#ffcf4a" d="M37 14C37 4 63 4 63 14C63 22 37 22 37 14Z"/>
        <path fill="#f3a332" d="M10 66Q50 56 90 66V73C90 84 10 84 10 73Z"/>
        <path fill="#ffd34c" d="M11 68Q16 65 17 56C19 14 81 14 83 56Q84 65 89 68Q50 78 11 68Z"/>
        <path fill="#e88a27" stroke="none" d="M65 32Q80 40 81 57L85 67Q59 73 27 69Q76 63 65 32Z"/>
        <path stroke="#fff5ad" stroke-width="7" d="M28 52Q30 41 41 37"/>
        <path stroke="#fff5ad" stroke-width="4" d="M27 60h.1M44 13L49 12"/>
        <path d="M7 35L17 38M14 17L24 27M76 27L86 17M83 38L93 35"/>
      `;
      break;

    case '#':
      art = `
        <path fill="${ink}" d="M12 87H27V96H12ZM73 87H88V96H73Z"/>
        <path fill="#a8bfc7" d="M4 55L12 36H88L96 55V85Q96 91 90 91H10Q4 91 4 85Z"/>
        <path fill="#e3e9df" d="M4 55L12 36H88L96 55Q96 60 90 60H10Q4 60 4 55Z"/>
        <path stroke="#72879a" stroke-width="5" d="M10 85H89"/>
        <path stroke="#f9f4dc" stroke-width="3" d="M10 65H32M37 65H41"/>
        <circle fill="${enamel}" cx="20" cy="74" r="7.5"/>
        <circle fill="${enamel}" cx="80" cy="74" r="7.5"/>
        <path d="M20 68V73M80 68V73M37 72H63M37 79H63"/>
        <ellipse fill="${ink}" cx="50" cy="49" rx="32" ry="6"/>
        <path fill="${ink}" d="M25 28L10 26Q5 26 8 32L26 37ZM75 28L90 26Q95 26 92 32L74 37Z"/>
        <path fill="${enamel}" d="M22 22H78L76 41Q75 51 65 51H35Q25 51 24 41Z"/>
        <path fill="${shade}" stroke="none" d="M67 25H76L74 41Q73 49 64 49H36Q31 49 29 45H55Q67 45 67 25Z"/>
        <path stroke="${cream}" stroke-width="4.5" d="M32 31L33 38"/>
        <path fill="${ink}" d="M45 14Q37 4 50 4T55 14Z"/>
        <path fill="#c1d9d9" d="M19 22Q23 19 26 16Q32 11 50 11T74 16Q77 19 81 22Q82 25 77 25H23Q18 25 19 22Z"/>
        <path stroke="${cream}" stroke-width="3.5" d="M32 19Q37 16 47 16"/>
      `;
      break;

    case 'B':
      art = `
        <path fill="#ffbe30" d="M16 47Q24 39 43 43Q68 35 82 44Q98 46 91 59C104 69 92 81 79 79C72 94 52 94 42 86C29 95 14 86 17 77C-3 76 1 61 12 59Q8 53 16 47Z"/>
        <path fill="#ffe45c" stroke="none" d="M8 67Q8 62 19 61L72 45Q96 46 87 60Q99 73 76 74Q68 88 43 80Q22 90 22 72Q10 73 8 67Z"/>
        <path fill="#ffcc47" d="M18 34L80 30L81 53Q81 58 76 60L52 74Q47 77 41 74L22 63Q18 61 18 56Z"/>
        <path fill="#ffeb7a" stroke="none" d="M20 36L45 48V73L24 62Q20 60 20 55Z"/>
        <path fill="#fff5a4" d="M21 30L48 16Q54 13 60 16L78 26Q84 30 78 34L69 39Q65 41 65 47Q65 56 59 56Q54 56 54 49Q54 46 50 49Q46 51 41 49L21 38Q15 34 21 30Z"/>
        <path stroke="#fffdec" stroke-width="5" d="M31 32L49 23M27 51V56M29 80L34 81M83 69L87 67"/>
        <path stroke-width="7.5" d="M7 26L26 16M11 13L19 9M84 89L94 83"/>
        <path stroke="${enamel}" stroke-width="3.5" d="M7 26L26 16M11 13L19 9M84 89L94 83"/>
      `;
      break;

    default:
      return '';
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" style="display:block" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
};
