(() => {
  const ink = '#192f40', cream = '#fff0c8', coral = '#ed7351';
  const gold = '#ffbf4a', teal = '#42ac9b', violet = '#797bc8';
  const glint = (x, y, r = 5) =>
    `<path transform="translate(${x} ${y}) scale(${r / 5})" fill="${gold}" stroke-width="1.6" d="M0-6Q.6-.7 5 0Q.6.7 0 6Q-.6.7-5 0Q-.6-.7 0-6Z"/>`;
  const dots = (xs, y, r, color) =>
    xs.map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`).join('');

  window.atlasWest = {
    // Internet 2004
    '01': `<g>
      <path fill="${gold}" d="M-19-13v-11h29v11l9 4h-46Z"/>
      <path fill="${coral}" d="M-29-53l15-6h36q6 0 6 6v26q0 4-4 6l-12 5Z"/>
      <rect x="-33" y="-54" width="50" height="39" rx="6"/>
      <path fill="${teal}" d="M-26-47q18-3 36 0 3 12 0 23-18 2-36 0-3-11 0-23Z"/>
      <circle cx="-9" cy="-36" r="10" fill="${gold}"/>
      <path fill="none" stroke-width="1.5" d="M-19-36H1m-10-10q-10 10 0 20 10-10 0-20ZM21-48l4-2m-4 6 4-2m-4 6 4-2"/>
      <path d="M-3-36l2 17 4-4 4 7 4-3-4-7h6Z"/>
      <path d="M-25-10h39l6 10h-54Z"/>
      <path stroke-width="1.6" d="M-24-7h1m4 0h1m4 0h1m4 0h1m4 0h1m4 0h1m4 0h1m4 0h1M-19-4H5"/>
      <path fill="none" d="M28-28q15 5 6 12t-3 9"/>
      <path fill="${violet}" d="M26-3q-2-9 5-9t7 9q-5 5-12 0Z"/>
      ${glint(-36,-58,4)}${glint(37,-44)}
    </g>`,

    // Godsim
    '02': `<g>
      <circle cx="-20" cy="-47" r="10" fill="${gold}"/>
      <path fill="none" d="M-20-62v-5m-11 9-4-4m0 15h-6m32-11 4-4m-3 15h5"/>
      <path fill="${teal}" d="M-33-2q-14-4-5-23l5-12q14 27 5 35ZM30-3q-12-5-5-25l6-15q18 37 4 40Z"/>
      <path d="M-9-1v-35h21v35Z"/>
      <path fill="${coral}" d="M-14-35 2-59l15 24Z"/>
      <path d="M2-55v-12"/>
      <path fill="${gold}" d="M2-67l14 4-14 4Z"/>
      <circle cx="2" cy="-28" r="4" fill="${gold}"/>
      <path fill="${coral}" d="M27-16h10V0H27Z"/>
      <path d="M2-30v2l2 1M-32 0v-15l11-12 11 12V0Zm39 0v-17l10-12 12 12V0Z"/>
      <path fill="${coral}" d="M-36-14l15-18h11l10 18h-10l-11-11-10 11Z"/>
      <path fill="${gold}" d="M3-16l14-17h11l11 17H28L17-27 7-16Z"/>
      <path fill="${ink}" d="M-25 0v-8a4 4 0 0 1 8 0v8ZM-3 0v-10a4 4 0 0 1 8 0V0Z"/>
      <path fill="${teal}" d="M14-15h7v7h-7Z"/>
      <path d="M33-11v5"/>
    </g>`,

    // Ghost Signal
    '03': `<g>
      <path fill="${violet}" d="M-26 0l13-27H0L13 0ZM-15 0l9-15L2 0Z" fill-rule="evenodd"/>
      <rect x="-29" y="-5" width="45" height="6" rx="2"/>
      <circle cx="-7" cy="-24" r="8" fill="${gold}"/>
      <path fill="${coral}" d="M-33-56C-42-21-9-6 15-24Z"/>
      <path fill="none" stroke="${cream}" stroke-width="1.8" d="M-29-39q2 8 10 13"/>
      <path d="M-33-56C-27-64 22-34 15-24S-40-47-33-56Z"/>
      <path fill="none" d="M-26-43 5-56 2-26m-12-14L5-56"/>
      <circle cx="5" cy="-56" r="4" fill="${gold}"/>
      <path fill="none" d="M12-59q5 1 5 6m-3-12q9 2 9 11"/>
      <path d="M22-24q-2-20 9-20 9 0 9 11l2 12-6-3-4 5-4-5-6 3Z"/>
      <path stroke-width="3" d="M28-35v3m6-3v3"/>
      ${glint(-13,-61,4)}${glint(27,-9,4)}${glint(-37,-16,3)}
    </g>`,

    // The President
    '04': `<g>
      <path d="M0-46v-21"/>
      <path fill="${coral}" d="M0-66c8-6 12 4 22-1l-4 6 4 5c-10 5-14-5-22 0Z"/>
      <path fill="${gold}" d="M-5-45v-7H5v7Z"/>
      <path fill="${teal}" d="M-20-28a20 20 0 0 1 40 0Z"/>
      <path fill="none" stroke-width="1.6" d="M-10-28Q-9-45 0-48q9 3 10 20M0-47v13"/>
      <path d="M-34-4v-19h68v19Z"/>
      <path fill="${violet}" d="M-37-22l5-7h64l5 7Z"/>
      <path fill="${ink}" d="M-20-20h40v17h-40Z"/>
      ${[-20,-9,3,14].map(x => `<path d="M${x}-21h6v17h-6Z"/>`).join('')}
      <path fill="${coral}" d="M-25-20 0-35l25 15Z"/>
      <circle cy="-26" r="3" fill="${gold}"/>
      <path d="M-29-16v6m58-6v6M-25-5h50l4 5h-58Z"/>
    </g>`,

    // The Great Filter
    '05': `<g>
      <path fill="${gold}" d="M-27-58h5v53h-5Zm49 0h5v53h-5Z"/>
      <path fill="${ink}" d="M-20-57h40C20-38 4-36 4-30s16 8 16 26h-40C-20-22-4-24-4-30s-16-8-16-27Z"/>
      <circle cx="-1" cy="-46" r="9" fill="${coral}"/>
      <path fill="none" stroke="${cream}" stroke-width="2" d="M-10-46c-15 11 33-4 18-5"/>
      <path fill="${teal}" d="M-19-6Q-10-8-1-18 6-10 19-6Z"/>
      <g stroke="${cream}" stroke-width="1.8">
        <path d="M-15-52h.5m26 0h.5M-6-38h.5M-10-14h.5m19 2h.5"/>
      </g>
      <path stroke="${gold}" stroke-dasharray="1 4" d="M0-33v14"/>
      <rect x="-31" y="-63" width="62" height="7" rx="3" fill="${violet}"/>
      <rect x="-31" y="-6" width="62" height="7" rx="3" fill="${violet}"/>
      ${glint(-37,-39,6)}${glint(37,-24)}${glint(35,-46,3)}
    </g>`,

    // OS 2087
    '06': `<g>
      <path fill="${violet}" d="M-9-17 8-20l8 13-16 6-16-6Z"/>
      <path fill="${teal}" d="M-25-7 0-13 25-7v4L0 2l-25-5Z"/>
      <ellipse cy="-7" rx="10" ry="3" fill="${gold}"/>
      <path fill="${ink}" d="M-29-47 8-63l24 7v36L-7-10l-22-8Z"/>
      <path fill="${violet}" d="M-29-47 8-63l24 7-39 15Z"/>
      <path fill="${teal}" d="M-7-41 32-56v36L-7-10Z"/>
      <g transform="translate(-1 -37) skewY(-19)">
        <rect width="26" height="20" rx="2"/>
        <path fill="${coral}" d="M0 0h26v5H0Z"/>
        <circle cx="9" cy="10" r="3" fill="${gold}"/>
        <path fill="${violet}" d="M3 19a6 5 0 0 1 12 0Z"/>
        <path d="M18 10h4m-4 4h3"/>
      </g>
      <path stroke="${cream}" d="M-24-38l11 3m-11 3 11 3"/>
      <circle cx="-19" cy="-23" r="3" fill="${coral}"/>
      ${glint(-19,-59)}${glint(38,-13,4)}
    </g>`,

    // The Last Train
    '07': `<g>
      <path d="M-26-45c-10-3-7-13 1-13 2-10 15-12 21-5 9-5 15 1 14 7 11 1 10 9 10 9H1q-7 0-10-5-9-1-12 7Z"/>
      <path fill="none" stroke-width="1.5" d="M-22-56q4-7 11-4M2-55q1 4 6 4"/>
      <path fill="${teal}" d="M-7-15v-22h7v-8h8v8h6v22Zm32 0v-21h11v21Z"/>
      <path d="M4-41v3m0 6v3m27-2v4"/>
      <path fill="${coral}" d="M9-12v-24h19v24Z"/>
      <path fill="${gold}" d="M5-35l13-10 14 10Zm9 5h9v9h-9Z"/>
      <path fill="${ink}" d="M-27-24v-10l-4-8h17l-4 8v10Z"/>
      <path fill="${teal}" d="M-29-11v-10q0-6 6-6H9v16Z"/>
      <path fill="${coral}" d="M-33-14h71v6h-71l-9 7h15Z"/>
      <path d="M-12-26v11M0-26v11"/>
      <circle cx="-30" cy="-22" r="5" fill="${gold}"/>
      ${dots([-19,-4,25],-6,6,ink)}
      <circle cx="10" cy="-8" r="9" fill="${gold}"/>
      <path stroke="${cream}" stroke-width="3" d="M-19-6h15L10-9"/>
      <circle cx="10" cy="-9" r="2" fill="${coral}"/>
    </g>`,

    // Dead Internet
    '08': `<g>
      <path fill="none" stroke-width="4" d="M-9-13C-17 10-39-1-36-17M8-12C12 5 38 3 35-12"/>
      <path fill="${gold}" d="M-41-23h10v6q-5 5-10 0Zm71 4h10v8H30Z"/>
      <path d="M-39-27v4m6-4v4m66 0v4m4-4v4"/>
      <path d="M0-46v-13"/>
      <circle cy="-61" r="5" fill="${coral}"/>
      <rect x="-32" y="-39" width="64" height="17" rx="6" fill="${violet}"/>
      <path fill="${teal}" d="M-26-41q0-9 10-9h32q10 0 10 9v20q0 8-10 8H5L-9-2v-11h-7q-10 0-10-8Z"/>
      <path d="M-11-25c-12-5-7-21 11-21s23 16 11 21v6h-22Z"/>
      ${dots([-7,7],-34,4,ink)}
      <path d="M-4-19v-4m8 4v-4m-5-4 1-2 1 2"/>
      <path fill="none" d="M-33-52l-6-4m15 1-3-7m59 9 6-5m-14 3 2-7"/>
    </g>`,

    // The Company
    '09': `<g>
      <path fill="${violet}" d="M-7-5v-45l22-8 15 7v46Z"/>
      <path fill="${teal}" d="M15-58v53H-7v-45Z"/>
      <path d="M6-55v-9h10v6m-5-6v-4"/>
      <path fill="none" stroke="${cream}" stroke-width="2.6" d="M-2-45l12-4m-12 11 12-4m-12 11 12-4m-12 11 12-4m10-19 5 2m-5 5 5 2m-5 5 5 2m-5 5 5 2"/>
      <path fill="${gold}" d="M6 0v-17l17-8 15 7V0Z"/>
      <path d="M-35 0v-21l20-13 22 13V0Z"/>
      <path fill="${coral}" d="M-41-20l26-19 28 19-4 5-24-16-22 16Z"/>
      <path fill="${ink}" d="M-29 0v-16H0V0Z"/>
      <path fill="${teal}" d="M-24-3v-10h13v10Z"/>
      <path stroke="${cream}" d="M-22-9l2 1-2 1m5 0h2"/>
      <path d="M-27-2H-4m19-8h16m-16-5h16M9-26l14-6 18 10-3 5-15-8-10 5Z"/>
      ${glint(-24,-51,5)}${glint(36,-46,3)}
    </g>`,

    // Everything
    '10': `<g>
      <path fill="${coral}" d="M4-24 13-32 39-9Q45-3 38 1q-4 3-8-1Z"/>
      <path fill="${gold}" d="M8-17 20-29l6 6-12 12Z"/>
      <circle cx="-7" cy="-36" r="27" fill="${gold}"/>
      <circle cx="-7" cy="-36" r="22" fill="${ink}"/>
      <g transform="translate(-7 -36) rotate(-30)">
        <circle r="10" fill="${teal}"/>
        <path fill="${gold}" d="M-7-8q5 5 4 9l5 4-2 5Q-16 7-7-8ZM4-9l-2 5 7 3Q9-6 4-9Z"/>
        <g fill="none" stroke="${cream}" stroke-width="1.5">
          <ellipse rx="19" ry="6"/>
          <ellipse rx="19" ry="6" transform="rotate(90)"/>
        </g>
        <circle cx="18" cy="-2" r="3.5" fill="${coral}"/>
        <circle cx="-4" cy="-15" r="3" fill="${gold}"/>
      </g>
      <path fill="none" stroke="${cream}" stroke-width="3" d="M-29-47q4-8 13-12"/>
      ${glint(26,-56,6)}${glint(36,-39,3)}${glint(-33,-9,4)}
    </g>`,

    // The Ninth Thief
    '11': `<g>
      <path fill="${gold}" d="M24-65a13 13 0 1 0 15 18Q20-44 24-65Z"/>
      ${glint(-29,-54,5)}${glint(36,-58,3)}
      ${[-1,1].map(side => `<g transform="scale(${side} 1)">
        <path fill="${violet}" d="M12-11q0-9 5-11C5-37 25-53 34-36q6 8-2 15 6 3 6 10Z"/>
        <path fill="${ink}" d="M16-31h19q-1 12-10 6-10 6-9-6Z"/>
        <path stroke="${cream}" stroke-width="2.8" d="M21-28h.5m7 0h.5"/>
      </g>`).join('')}
      <path fill="${ink}" d="M-21-7q0-23 21-23T21-7Z"/>
      <path fill="none" stroke="${cream}" stroke-width="3" d="M-15-22h30m-34 7h38"/>
      <path d="M-17-40a17 16 0 1 1 34 0c0 25-34 25-34 0Z"/>
      <path fill="${coral}" d="M-17-43q-1-16 13-16l-2-6q20 3 23 22Z"/>
      <rect x="-19" y="-48" width="38" height="7" rx="3" fill="${coral}"/>
      <path fill="${ink}" d="M-17-41h34Q17-25 0-33q-17 8-17-8Z"/>
      <path stroke="${cream}" stroke-width="3.5" d="M-9-37h2m10 0h2"/>
      <path fill="none" d="M0-29q4 1 6-1"/>
      <path fill="${teal}" d="M-39-11h78v11h-78Z"/>
      <path d="M-39-6h78m-63-5v5m-8 0v6m52-11v5m9 0v6"/>
      ${dots([-15,15],-12,5,gold)}
      <path fill="${coral}" d="M-11-15l5-6H6l5 6L0-3Z"/>
      <path fill="none" stroke-width="1.5" d="M-11-15h22m-14-6-2 6 5 12 5-12-2-6"/>
    </g>`,

    // Bad Patent Office
    '12': `<g>
      <path fill="none" stroke-width="4" d="M11-17h13q11 0 11-12v-10M-19-17q-16 1-16-12v-5"/>
      <path fill="${teal}" d="M-42-40h14l-4 9h-6Z"/>
      <path fill="${gold}" d="M-37-41c-1-4-7-6-4-12 3-7 14-6 14 2 0 5-5 7-5 10Z"/>
      <path fill="none" stroke-width="1.6" d="M-35-42v-6l-2-2m2 2 2-2M-34-62v-4m9 9 4-4"/>
      <path fill="${violet}" d="M-15-15v-24H8v24Z"/>
      <path fill="none" stroke-width="3" d="M-5-39l-8-4 16-4-16-4 16-4-8-4"/>
      <path fill="${gold}" d="M-18-61q0-5 14-5T10-61l-1 4h-26Z"/>
      <path fill="${coral}" d="M-25-3v-20l35-5 11 8v17Z"/>
      <circle cx="-10" cy="-17" r="13" fill="${gold}"/>
      <circle cx="-10" cy="-17" r="8"/>
      <path d="M-10-17l5-4m-10 4h-1m6-5v-1"/>
      <path fill="${teal}" d="M20-45q5-7 11 2-8-16 2-22 8 6 3 19 3-10 9-6 1 10-10 11-10 5-15-4Z"/>
      <circle cx="34" cy="-43" r="4" fill="${gold}"/>
      <path d="M6-16h9m-9 5h9"/>
      <rect x="-30" y="-6" width="56" height="7" rx="3" fill="${teal}"/>
      ${dots([-23,19],-2.5,1.3,cream)}
    </g>`,

    // Objection
    '13': `<g>
      <path fill="${gold}" d="M-7-8l4-45 3-12 4 12L8-8Z"/>
      <path fill="none" d="M-40-26l11-23 11 23m33-7 11-23 11 23"/>
      <path fill="${gold}" d="M-43-26h28c-2 15-26 15-28 0Zm55-7h28c-2 15-26 15-28 0Z"/>
      <path fill="${teal}" d="M-32-53l61-8 2 6-62 8Z"/>
      <circle cy="-54" r="6" fill="${coral}"/>
      <path fill="${violet}" d="M-14-5l6-8H9l6 8Z"/>
      <rect x="-16" y="-6" width="34" height="6" rx="2" fill="${violet}"/>
      <path fill="${coral}" d="M-28 0v-6q0-5 5-5h22q5 0 5 5v6Z"/>
      <path d="M-28-5H4"/>
      <g transform="translate(-10 -22) rotate(24)">
        <path fill="${gold}" d="M6-3h40q7 3 0 7H6Z"/>
        <path fill="${coral}" d="M-9-13H9v26H-9Z"/>
        <path fill="${gold}" d="M-9-4H9v8H-9Z"/>
        <rect x="-12" y="-16" width="24" height="6" rx="2" fill="${teal}"/>
        <rect x="-12" y="10" width="24" height="6" rx="2" fill="${teal}"/>
      </g>
    </g>`,
  };
})();
