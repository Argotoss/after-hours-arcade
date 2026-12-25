// The eastern islands. Each illustration shares the atlas's pen and paper.
(() => {
  const glint = (x, y, r = 5) => `<path transform="translate(${x} ${y}) scale(${r / 5})" fill="#ffbf4a" stroke-width="1.5" d="M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6Z"/>`;

  const bloom = (x, y, color, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})">
    <path fill="${color}" d="M-5-7C-6-19 6-19 5-7C15-14 21-1 9 2C19 10 7 19 1 8C-5 20-17 11-9 2C-21 1-17-13-5-7Z"/>
    <circle r="6" fill="#ffbf4a"/><path fill="#fff0c8" stroke-width="1.3" d="M1-5L-4 1H0L-1 5L4-1H1Z"/>
  </g>`;
  const reel = x => `<g transform="translate(${x} -48)">
    <circle r="15" fill="#797bc8"/><circle r="11.5"/>
    <g fill="#192f40" stroke="none">
      <circle r="2"/><circle cy="-7" r="3"/><circle cx="-7" r="3"/>
      <circle cy="7" r="3"/><circle cx="7" r="3"/>
    </g>
  </g>`;

  window.atlasEast = {
    // The Long Winter
    '28': `<g>
      <path fill="#ffbf4a" d="M2-51L43-64V-37L2-44Z"/>
      <path fill="none" stroke="#fff0c8" d="M15-49L37-55M23-47L38-46"/>
      <path fill="#42ac9b" d="M-31-34L-40-18H-36L-44-6H-18L-26-18H-22Z"/>
      <path d="M-31-35L-39-21L-34-22L-31-19L-28-23L-23-21Z"/>
      <path d="M-31-6V0M-8-58V-66"/>
      <circle cx="-8" cy="-66" r="2" fill="#ffbf4a"/>
      <path fill="#ed7351" d="M-22-53L-8-62L6-53Z"/>
      <path fill="#ffbf4a" d="M-17-53H1V-41H-17Z"/>
      <path fill="none" d="M-12-53V-41M-4-53V-41M-23-46V-40H7V-46M-23-45H7"/>
      <path d="M-23-41H7L3-36H-19Z"/>
      <path d="M-17-36H1L8 0H-24Z"/>
      <path fill="#ed7351" d="M-19-26L2-34L4-24L-21-16ZM-23-7L6-18L8-9L-17 0H-24Z"/>
      <path fill="#192f40" d="M-11-27V-30Q-8-34-5-30V-27ZM-12 0V-8A4 4 0 0 1-4-8V0Z"/>
      <path d="M-36 0Q-31-8-24-5Q-20-10-15 0ZM1 0Q5-11 13-7Q20-11 28 0Z"/>
      <path fill="none" stroke-width="1.6" d="M-31-56V-44M-36-53L-26-47M-36-47L-26-53M26-30V-20M22-27L30-23M22-23L30-27"/>
    </g>`,

    // The Infinite Library
    '29': `<g>
      <path fill="#797bc8" d="M-16-3L-23-33L14-42L24-4Z"/>
      <path fill="#42ac9b" d="M-22-35L-24-47L10-53L12-41Z"/>
      <path d="M-16-36L-18-46L10-51Q7-46 12-42Z"/>
      <path fill="#ed7351" d="M-18-38L23-34L22-24L-19-28Q-24-34-18-38Z"/>
      <path d="M-10-36L22-33Q19-29 21-26L-11-29Z"/>
      <path fill="#ffbf4a" d="M-28-24L16-29Q23-25 18-18L-26-13Z"/>
      <path d="M-26-23L9-27L10-19L-26-15Q-22-18-26-23Z"/>
      <path fill="#ed7351" stroke-width="1.6" d="M-19-20L-13-21L-12-10L-15-12L-18-9Z"/>
      <path fill="#192f40" d="M-6-4V-15A6 6 0 0 1 6-15V-4Z"/>
      ${glint(0,-15,3)}
      <path fill="#ed7351" d="M-36-12Q-17-16 0-7Q17-16 36-12L32-1Q13-4 0 2Q-13-4-32-1Z"/>
      <path d="M0-9Q-14-20-34-15L-30-5Q-14-8 0 0Q14-8 30-5L34-15Q14-20 0-9Z"/>
      <path fill="none" stroke-width="1.5" d="M0-9V0M-26-11Q-14-12-6-7M26-11Q14-12 6-7M-10-42L3-45M-4-32L12-30"/>
      <path fill="#ffbf4a" d="M-7-51Q-9-67 7-68Q9-55-7-51Z"/>
      <path d="M-9-48L2-61"/>
      ${glint(24,-53,7)}${glint(-33,-39,4)}
    </g>`,

    // Backstage
    '30': `<g>
      <path fill="none" d="M-21-4L-24 0M3-6L7 0M-27-12V-44M-33-4L-27-12L-21-4M-27-43V-49"/>
      <path fill="#ffbf4a" d="M-43-42Q-28-52-12-46Q-22-40-43-42Z"/>
      <path fill="#ed7351" d="M-21-38L-3-41L-1-28L-19-25Z"/>
      <path fill="#797bc8" d="M-10-31H0A15 15 0 0 1 0-1H-10Z"/>
      <circle cx="-10" cy="-16" r="16" fill="#ffbf4a"/>
      <circle cx="-10" cy="-16" r="12"/>
      <path fill="#ed7351" d="M-10-24L-8-19L-2-18L-6-14L-5-9L-10-12L-15-9L-14-15L-18-18L-12-19Z"/>
      <path fill="#ffbf4a" d="M14-22L31-55L31-60L39-66L43-62L38-53L35-52L20-19Z"/>
      <path fill="#ed7351" d="M16-32Q9-32 10-25Q11-21 6-18C-7-9 12 6 23-2Q30-6 26-15Q24-19 29-20Q36-24 29-30L22-25Q14-24 16-32Z"/>
      <path d="M18-27L31-55L36-53L23-24L18-15L13-17Z"/>
      <path fill="none" d="M10-12L18-8M25-41L30-39M28-47L33-45M31-60L28-61M40-57L43-56"/>
      <circle cx="21" cy="-12" r="1.5" fill="#ffbf4a"/>
      <path fill="#192f40" d="M-3-59V-62L10-65V-62ZM-3-51V-59M10-54V-62"/>
      <g fill="#192f40"><ellipse cx="-6" cy="-51" rx="4" ry="3"/><ellipse cx="7" cy="-54" rx="4" ry="3"/></g>
    </g>`,

    // Blackout Florist
    '31': `<g>
      <path fill="#42ac9b" d="M-2-17Q-30-10-35-27Q-15-30-2-17ZM7-15Q13-30 34-23Q25-10 7-15Z"/>
      <path fill="none" d="M-25-24L-7-17Q-10-34-25-40M0-15Q9-35 2-49M6-16Q14-34 25-38M9-16L25-21"/>
      <path fill="none" stroke-width="4" d="M13-6C18 3 35 1 35-10"/>
      <path fill="#ffbf4a" d="M30-15H40V-11A5 5 0 0 1 30-11Z"/>
      <path d="M32-15V-19M38-15V-19"/>
      <path fill="#797bc8" d="M-18-17H18L13 0H-13Z"/>
      <rect x="-21" y="-20" width="42" height="6" rx="2" fill="#ed7351"/>
      <path fill="#ffbf4a" d="M0-13L5-8L0-3L-5-8Z"/>
      ${bloom(-24,-40,'#ed7351',.84)}${bloom(26,-38,'#797bc8',.8)}${bloom(2,-50,'#fff0c8')}
      ${glint(24,-58)}${glint(-19,-60,3)}
    </g>`,

    // Backspin
    '32': `<g>
      <path fill="#797bc8" d="M-39-15L1-27L39-15V-8L2 2L-39-8Z"/>
      <path fill="#42ac9b" d="M-39-15L-3-26L39-15L2-4Z"/>
      <ellipse cx="0" cy="-14" rx="12" ry="5" fill="#192f40"/>
      <path fill="#ffbf4a" d="M-30-9L34-56L36-54L-26-5Z"/>
      <path fill="#ed7351" d="M-30-9L-11-23L-7-19L-26-5Z"/>
      <path fill="#ed7351" d="M-13-24Q-27-39-33-66L-18-54L-20-62L-5-49L-5-56Q20-38 10-25Z"/>
      <path fill="#ffbf4a" d="M-13-30L-25-55L-11-44L-12-52L6-35Z"/>
      <circle cx="0" cy="-31" r="15" fill="#192f40"/>
      <circle cx="4" cy="-33" r="8" fill="#fff0c8"/>
      <path fill="#ffbf4a" stroke-width="1.3" d="M4-39L6-35L10-34L7-31L8-27L4-29L0-27L1-31L-2-34L2-35Z"/>
      <path fill="none" stroke="#fff0c8" d="M-11-30Q-12-36-7-39"/>
      <path fill="none" d="M-35-46L-27-33M-35-35L-30-28M20-32C40-42 44-27 21-23" stroke-dasharray="3 4"/>
      ${glint(12,-57,6)}
    </g>`,

    // The Last Frame
    '33': `<g>
      <path fill="#ffbf4a" d="M21-30L43-46V-5L21-21Z"/>
      <path fill="none" stroke="#fff0c8" d="M27-26L39-31M30-23L40-20"/>
      <path fill="#192f40" d="M-15-16L-30 0H-24L-9-13L4 0H10L-5-16Z"/>
      <path fill="#797bc8" d="M5-30H17L24-36V-16L17-21H5Z"/>
      <rect x="-34" y="-37" width="46" height="24" rx="5" fill="#ed7351"/>
      <rect x="-28" y="-31" width="20" height="12" rx="2"/>
      <path fill="none" d="M-23-28V-22M-18-28V-22M-13-28V-22M-34-27H-41V-17H-45"/>
      <circle cx="2" cy="-25" r="5" fill="#ffbf4a"/>
      ${reel(-26)}${reel(5)}
      <path fill="none" d="M-26-63H5M-41-48V-37Q-41-31-34-31"/>
      ${glint(34,-53)}
    </g>`,

    // Pigeon Post
    '34': `<g>
      <path fill="none" d="M-15-16L-13-3L-20 0H-6M3-14L7-3L1 0H15"/>
      <path fill="#797bc8" d="M-6-33Q-18-57-10-66L10-43L9-30Z"/>
      <path d="M-16-29L-42-23L-33-17L-37-12L-11-15Z"/>
      <path fill="#ffbf4a" d="M25-46L40-39L24-37Z"/>
      <path fill="#797bc8" d="M-27-23Q-12-29 1-41C8-48 5-57 18-58C31-59 35-45 26-37C19-31 22-18 10-12Q-10-3-27-23Z"/>
      <path fill="#42ac9b" d="M1-41Q11-33 26-37L22-30Q11-26-4-36Z"/>
      <circle cx="21" cy="-49" r="4" fill="#ffbf4a"/>
      <circle cx="22" cy="-49" r="1.5" fill="#192f40"/>
      <path d="M-5-27C-6-43-26-57-42-55Q-40-48-34-44Q-42-42-32-36Q-33-29-21-26Q-11-21-5-27Z"/>
      <path fill="none" stroke-width="1.8" d="M-34-44Q-25-40-20-35M-32-36L-23-32"/>
      <path fill="none" stroke-width="6" d="M-2-36Q-1-24 13-21"/>
      <path fill="none" stroke="#ffbf4a" stroke-width="3" d="M-2-36Q-1-24 13-21"/>
      <g transform="rotate(-12 22 -17)">
        <rect x="7" y="-26" width="31" height="20" rx="2"/>
        <path d="M8-7L20-18H26L37-7M8-25L22-14L37-25"/>
        <circle cx="22" cy="-15" r="3.5" fill="#ed7351"/>
      </g>
      ${glint(-26,-62,4)}
    </g>`,

    // Microbe Café
    '35': `<g>
      <path fill="#ffbf4a" d="M-26-5Q-32-14-23-18Q-22-12-17-12L-11-23L-4-11Q2-13 3-20Q11-14 13-9Q19-17 19-20Q32-12 25-5Z"/>
      <rect x="-32" y="-6" width="64" height="6" rx="3" fill="#797bc8"/>
      <path fill="#ed7351" d="M17-26L39-41Q46-42 44-35L20-17Z"/>
      <path d="M-5-49L-11-60M6-49L13-60"/>
      <g fill="#ffbf4a"><circle cx="-12" cy="-62" r="4"/><circle cx="14" cy="-62" r="4"/></g>
      <path fill="#42ac9b" d="M-16-34C-25-60 19-64 17-37Q28-36 24-29Q21-26 15-30C12-17 5-32 1-27Q-7-19-9-30Q-21-23-23-29Q-26-36-16-34Z"/>
      <circle cx="0" cy="-43" r="9"/>
      <circle cx="2" cy="-42" r="4" fill="#192f40"/>
      <circle cx="3" cy="-44" r="1.5" stroke="none"/>
      <path fill="#192f40" d="M-35-23Q-31-10-19-10H11Q21-10 26-23Z"/>
      <ellipse cx="-4.5" cy="-23" rx="30.5" ry="5" fill="#ed7351"/>
      <path fill="#ffbf4a" d="M-25-22Q-24-30-14-26Q-5-32 0-25Q11-28 15-22Z"/>
      <path fill="none" d="M-33-31C-42-40-26-42-35-50M28-41Q36-45 31-52"/>
      <circle cx="-24" cy="-54" r="3" fill="#ed7351"/>
      ${glint(31,-61,4)}
    </g>`,

    // Moonpool
    '36': `<g>
      <path fill="#ffbf4a" d="M5-67C-27-66-36-30-16-14C2 1 32-9 34-35C15-9-16-34 5-67Z"/>
      <path fill="none" stroke-width="1.7" d="M-17-48Q-13-55-8-57M-20-42L-21-38"/>
      <path d="M-18-37Q-15-33-12-37" fill="none"/>
      <path fill="none" d="M-13-14V-5M-6-12V-3M18-13V-5M25-18V-8" stroke-dasharray="2 4"/>
      <path fill="#ed7351" d="M-32-11H27L18-1H-21Z"/>
      <path fill="#42ac9b" d="M-3-13V-43L-23-14Z"/>
      <path d="M1-14V-46Q8-28 22-16Z"/>
      <path fill="#ed7351" d="M1-46V-54L15-50Z"/>
      <path d="M-12-6H8M1-54V-11"/>
      <path fill="none" stroke="#42ac9b" stroke-width="3" d="M-41-3Q-36-9-31-3T-21-3M18-3Q23-9 28-3T38-3"/>
      ${glint(25,-53,7)}${glint(38,-42,3)}${glint(-35,-29,4)}
    </g>`,

    // Dead Letter Department
    '37': `<g>
      <path fill="#797bc8" d="M-19-33C-28-39-36-40-44-36Q-42-30-36-29Q-41-22-31-22Q-33-16-18-15ZM19-33C28-39 36-40 44-36Q42-30 36-29Q41-22 31-22Q33-16 18-15Z"/>
      <path d="M-36-29L-28-26M36-29L28-26M-31-22L-25-20M31-22L25-20"/>
      <path fill="#ed7351" d="M-21-5V-39A21 16 0 0 1 21-39V-5Z"/>
      <path fill="#ffbf4a" d="M-24-36H24V-40Q0-45-24-40ZM-24-6H24L27 0H-27Z"/>
      <rect x="-16" y="-32" width="32" height="7" rx="3" fill="#192f40"/>
      <g transform="rotate(-13 0 -43)">
        <rect x="-15" y="-62" width="30" height="20" rx="2"/>
        <path d="M-14-43L-4-52H4L14-43M-14-61L0-50L14-61"/>
        <circle cy="-51" r="3" fill="#42ac9b"/>
      </g>
      <path fill="#ffbf4a" d="M0-23Q13-18 5-10H-5Q-13-18 0-23Z"/>
      <path fill="#192f40" stroke-width="1.3" d="M-1-16A2.5 2.5 0 1 1 1-16L2-12H-2Z"/>
      <path fill="none" d="M-15-20V-11M15-20V-11"/>
      ${glint(30,-53,6)}${glint(-29,-46,3)}
    </g>`,

    // Kiln
    '38': `<g>
      <path fill="#ed7351" d="M-25-11Q-41-20-35-41Q-32-30-27-31Q-33-53-17-63Q-21-50-12-47Q-1-52 2-68Q16-60 13-39Q23-43 24-54Q41-39 30-28Q36-27 40-35Q42-17 24-11Z"/>
      <path fill="#ffbf4a" d="M-26-16Q-32-22-29-28L-22-25Q-26-36-19-41L-12-32L15-30L22-42Q29-33 24-24L32-26L27-15Z"/>
      <path fill="#797bc8" d="M-17-9H17L22 0H-22Z"/>
      <ellipse cy="-10" rx="34" ry="6" fill="#ffbf4a"/>
      <path d="M-13-51Q-7-42-15-37C-29-30-23-18-12-11Q0-8 12-11C23-18 29-30 15-37Q7-42 13-51Z"/>
      <path fill="#42ac9b" d="M-20-33Q0-27 20-33Q26-26 19-18Q0-13-19-18Q-26-26-20-33Z"/>
      <path fill="none" stroke="#ffbf4a" stroke-width="3" d="M-19-26L-13-21L-7-25L0-20L7-25L13-21L19-26"/>
      <path fill="#797bc8" d="M-14-52H14V-47Q0-44-14-47Z"/>
      <ellipse cy="-52" rx="14" ry="3" fill="#192f40"/>
      <path fill="none" stroke="#fff0c8" stroke-width="1.7" d="M-18-31L-19-29"/>
      <path fill="none" d="M-8-41Q0-39 8-41M-10-6H10"/>
    </g>`,

    // Tabletop Tempest
    '39': `<g>
      <path fill="#797bc8" d="M-33-50C-39-58-29-65-21-61C-17-69-2-69 2-60C12-62 17-52 9-48H-29Z"/>
      <path fill="#ffbf4a" d="M-20-53H-9L-16-43H-9L-26-28L-21-41H-28Z"/>
      <path d="M-32-43L-36-37M-8-42L-12-36M18-55L14-49M29-50L25-44"/>
      <path fill="#ed7351" d="M-36-5Q-1 0 34-5Q23 3 0 1Q-26 3-36-5Z"/>
      <path fill-rule="evenodd" d="M22-27C50-39 53-10 21-11ZM26-22L24-16C40-17 42-28 26-22Z"/>
      <path d="M-34-27Q-30-3-7-3H5Q25-5 29-27Z"/>
      <path fill="#797bc8" d="M-32-21Q-4-14 27-21L24-15Q-3-8-29-15Z"/>
      <ellipse cx="-2.5" cy="-27" rx="31.5" ry="6" fill="#42ac9b"/>
      <g transform="translate(0 -3) rotate(12 1 -29)">
        <path fill="#ffbf4a" d="M-15-30H17L10-24H-9Z"/>
        <path d="M0-30V-53L-13-33Z"/>
        <path fill="#ed7351" d="M3-50L15-33H3Z"/>
        <path d="M0-53V-59L10-56Z" fill="#ffbf4a"/>
      </g>
      <path fill="#42ac9b" d="M-34-28Q-23-23-16-31Q-11-24-2-26Q10-27 13-35Q19-43 30-37Q20-37 23-30Q26-26 31-28Q22-17-5-21Q-28-21-34-28Z"/>
      <path fill="none" stroke="#fff0c8" d="M-9-24Q5-20 15-29"/>
    </g>`,

    // Spare Shadows
    '40': `<g>
      <path fill="#ffbf4a" stroke="none" d="M-7-38L7-54L44-12L4-3Z"/>
      <path fill="none" stroke-width="6" d="M-26-6L-37-35L-17-60L-7-54"/>
      <path fill="none" stroke="#42ac9b" stroke-width="2.2" d="M-26-6L-37-35L-17-60L-7-54"/>
      <circle cx="-37" cy="-35" r="5" fill="#ffbf4a"/>
      <circle cx="-17" cy="-60" r="5" fill="#ed7351"/>
      <path fill="#42ac9b" d="M-43 0Q-42-8-27-8Q-12-8-11 0Z"/>
      <path fill="#ed7351" d="M-12-59L-7-63L-1-57L-7-52Z"/>
      <circle cx="1" cy="-45" r="7"/>
      <path fill="#ed7351" d="M-12-36Q-17-46-10-55Q-3-65 11-60Z"/>
      <path fill="none" d="M-14-35L12-62M7-38L11-34M11-45L16-44M0-35L1-31"/>
      <path fill="#797bc8" d="M7-17H12L10 0H5ZM25-17H30L35 0H30Z"/>
      <path fill="#ed7351" d="M23-20L26-41Q28-45 33-43Q37-42 36-38L32-16Z"/>
      <path d="M31-37L29-26"/>
      <rect x="1" y="-22" width="32" height="8" rx="4" fill="#ed7351"/>
      <path fill="#ffbf4a" d="M6-22Q2-31 10-31Q17-33 20-22Z"/>
      ${glint(22,-56,4)}
    </g>`,
  };
})();
