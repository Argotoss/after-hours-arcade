/* The Meridian • Cue switchboard. The owner of the bench supplies and saves its state. */
(function () {
  "use strict";

  let active = null;
  let serial = 0;
  const detents = [154, 212, 270];
  const axle = [524, 664];
  const catches = [134, 345];
  const stops = [1, 3];
  const worn = [0, 2];
  const rows = [117, 241, 365];
  const stations = ["Paint loft", "Stage wings", "Private Box C"];
  const angles = ["vertical", "rising diagonal", "horizontal", "falling diagonal"];
  const positions = ["upper", "middle", "lower"];
  const traces = [
    "The paint loft’s cord ends in a brush of broken fibres.",
    "The wings line crosses behind the other cord and ends at a fixed stop.",
    "The bottom cord turns up over a brass wheel and reaches the centre pin."
  ];
  const lessons = [
    ["Open the service plate", "Turn both brass slots to join the pairs of white scratches. Tap to turn a catch, or drag its rim."],
    ["Refit the blue cord", "Slide both pulleys to their worn stops. Use the blue fibres and the length gauge, then hook the eye onto the yoke."],
    ["Trace the feed", "Rub or tap the three blackened runs to the left of the yoke. Follow the centre pin back to its lever."],
    ["Throw the control", "Follow the cord that reaches the centre pin. Pull its red handle down, or tap it. Watch both stage windows."],
    ["One pull, two effects", "Only the lever in private Box C pulls the hidden double yoke. The blue cord opens the false silk seam as the silhouette puppet rises on the 1 m rail."]
  ];
  const hints = [
    ["A scratch runs in from each side of the rim. Turn the dark slot until it continues that line.",
      "The upper slot should run from bottom left to top right. The lower slot should run from top left to bottom right."],
    ["Each track has one bright nick with blue thread caught in it. A matching length alone can still leave the route reversed.",
      "Put the left pulley at the very top and the right pulley at the bottom. Hook the free eye onto the upper arm."],
    ["The black grease hides three separate stretches of cord. Wipe from the top of the strip to the bottom.",
      "Clear every patch between the red handles and the brass yoke. Look for a frayed end, a stop and an unbroken run."],
    ["At the crossing, the vertical cord passes in front. Follow it down around the bottom wheel.",
      "The loft cord is broken. The wings cord is tied off. Pull the bottom handle, marked PRIVATE BOX C."]
  ];
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const valid = (n, high, fallback) => Number.isInteger(n) && n >= 0 && n <= high ? n : fallback;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const unlocked = s => s.catches.every((value, i) => value === stops[i]);
  const fitted = s => s.pulleys.every((value, i) => value === worn[i]);
  function phase(s) {
    if (!unlocked(s)) return 0;
    if (!s.seated) return 1;
    if (s.traced !== 7) return 2;
    return s.lever === 2 ? 4 : 3;
  }
  function restore(value) {
    const v = value && typeof value === "object" ? value : {};
    const s = {
      version: 1,
      catches: [3, 0].map((n, i) => valid(v.catches && v.catches[i], 3, n)),
      pulleys: [1, 1].map((n, i) => valid(v.pulleys && v.pulleys[i], 2, n)),
      seated: false, traced: 0, lever: -1, proved: false, hint: 0, missed: false
    };
    s.seated = unlocked(s) && fitted(s) && v.seated === true;
    s.missed = unlocked(s) && !fitted(s) && v.missed === true;
    if (s.seated) s.traced = valid(v.traced, 7, 0);
    if (s.traced === 7) s.lever = valid(v.lever, 2, -1);
    s.proved = s.lever === 2 && v.proved === true;
    if (phase(s) !== 4) s.hint = valid(v.hint, 2, 0);
    return s;
  }

  // The cord leaves each fixed sheave on an internal tangent, wraps under
  // the travelling sheave and rises to the next guide. Measure the arcs too.
  function loop(y) {
    const distance = Math.hypot(70, y - 104);
    const angle = Math.atan2(y - 104, 70) + Math.asin(39 / distance);
    return {
      angle, x: Math.sin(angle), y: Math.cos(angle),
      length: 2 * (Math.sqrt(distance * distance - 39 * 39) + 39 * angle)
    };
  }
  const run = pulleys => pulleys.reduce((sum, n) => sum + loop(detents[n]).length, 0);
  const originalLength = run(worn);
  function toPin(x, y = 156) {
    const distance = Math.hypot(454 - x, y - 104);
    const angle = Math.atan2(y - 104, 454 - x) + Math.asin(14 / distance);
    return { angle, length: Math.sqrt(distance * distance - 14 * 14) + 14 * angle };
  }
  // The loose eye falls vertically off the first guide. If the two loops
  // use up that tail, the eye retreats over the rim onto the first tangent.
  const tail = toPin(409).length - 14 * Math.PI / 2;
  function reeve(pulleys, seated, fired, hand) {
    const spare = originalLength - run(pulleys);
    let x = hand ? hand.x : fired ? 389 : 409;
    let y = hand ? hand.y : 156;
    let start = toPin(x, y).angle;
    let skipGuide = false;
    if (!seated && !hand) {
      const drop = tail + spare;
      const a = loop(detents[pulleys[0]]);
      const pastRim = -drop - 14 * (Math.PI / 2 + a.angle);
      if (drop >= 0) {
        start = Math.PI / 2;
        x = 440;
        y = 104 + drop;
      } else if (pastRim <= 0) {
        start = Math.PI / 2 + drop / 14;
        x = 454 - 14 * Math.sin(start);
        y = 104 - 14 * Math.cos(start);
      } else {
        skipGuide = true;
        x = 454 + 14 * a.x + pastRim * a.y;
        y = 104 - 14 * a.y + pastRim * a.x;
      }
    }
    let d = `M${x} ${y}`;
    if (!skipGuide) d += ` L${454 - 14 * Math.sin(start)} ${104 - 14 * Math.cos(start)}`;
    pulleys.forEach((value, i) => {
      const h = detents[value], cx = axle[i], a = loop(h);
      if (i !== 0 || !skipGuide) d += ` A14 14 0 0 1 ${cx - 70 + 14 * a.x} ${104 - 14 * a.y}`;
      d += ` L${cx - 25 * a.x} ${h + 25 * a.y}
        A25 25 0 0 0 ${cx + 25 * a.x} ${h + 25 * a.y}
        L${cx + 70 - 14 * a.x} ${104 - 14 * a.y}`;
    });
    return { d: d + " A14 14 0 0 1 734 90 H" + (fired ? 844 : 873), x, y, spare };
  }

  function makeArt(prefix) {
    const paint = name => `url(#${prefix}-${name})`;
    const use = (name, x, y, extra = "") => `<use href="#${prefix}-${name}" x="${x}" y="${y}" ${extra}/>`;
    const label = (x, y, text, size = 14, color = "#f4d899", space = 1.6) =>
      `<text aria-hidden="true" x="${x}" y="${y}" text-anchor="middle" fill="${color}" font-size="${size}" letter-spacing="${space}">${text}</text>`;
    const plaque = (x, y, w, text, size = 14) => `<g transform="translate(${x} ${y})">
      <rect x="${-w / 2}" y="-12" width="${w}" height="28" rx="4" fill="#060f12"/>
      <rect x="${-w / 2}" y="-13" width="${w}" height="26" rx="3" fill="${paint("ivory")}" stroke="#714923" stroke-width="1.5"/>
      <path d="M${8 - w / 2} -10h${w - 16}" stroke="#ffffe1"/>
      ${[-1, 1].map(sign => `<circle cx="${sign * (w / 2 - 7)}" cy="0" r="2" fill="#654724"/>`).join("")}
      ${label(0, 5, text, size, "#32261f", 0.9)}</g>`;
    const braid = (path, blue, attr = "") => `<g fill="none" stroke-linecap="round" stroke-linejoin="round" ${attr}>
      <path d="${path}" stroke="#050d10" stroke-opacity=".72" stroke-width="9" transform="translate(0 2)"/>
      <path d="${path}" stroke="${blue ? "#085796" : "#80552c"}" stroke-width="7.5"/>
      <path d="${path}" stroke="${blue ? "#50baf3" : "#e5bd76"}" stroke-width="5"/>
      <path d="${path}" stroke="${blue ? "#ceefff" : "#fff3c6"}" stroke-width="2.4" stroke-dasharray="1 5"/>
    </g>`;
    const gradient = (name, colors, direction = "vertical") => {
      const radial = direction === "radial";
      const tag = radial ? "radialGradient" : "linearGradient";
      const axis = radial ? 'cx=".35" cy=".24" r=".79"' : direction === "vertical" ? 'x2="0" y2="1"' :
        direction === "cross" ? 'x2="1" y2="1"' : 'x2="1" y2="0"';
      return `<${tag} id="${prefix}-${name}" ${axis}>${colors.map((color, i) =>
        `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join("")}</${tag}>`;
    };
    const wheel = `<g id="${prefix}-wheel">
      <circle cy="3" r="29" fill="#030b0e" opacity=".8"/>
      <circle r="27.5" fill="${paint("brass")}" stroke="#261c16" stroke-width="2"/>
      <circle r="23" fill="#251e1a" stroke="#ffe096"/>
      <circle r="19.5" fill="${paint("metal")}" stroke="#9e6125" stroke-width="2"/>
      ${repeat(6, i => `<path transform="rotate(${i * 60})" d="M-5-16 Q0-19 5-16 L3-9 Q0-11-3-9Z" fill="#1e2826" stroke="#805021"/>`)}
      <circle r="10.5" fill="${paint("brass")}" stroke="#55381c"/>
      ${use("screw", 0, 0)}
    </g>`;
    const defs = `<defs>
      ${gradient("panel", ["#376667", "#20494a", "#143738", "#112e31", "#192f30"], "cross")}
      ${gradient("enamel", ["#427273", "#234c4e", "#173637", "#112a2e"])}
      ${gradient("recess", ["#060f12", "#102227", "#1a3638"])}
      ${gradient("brass", ["#7a4827", "#e7ae54", "#fff1b7", "#ca893c", "#935520", "#ebba67"], "cross")}
      ${gradient("metal", ["#fae09b", "#d9a64c", "#9d602d", "#724322"])}
      ${gradient("bar", ["#86542d", "#ebc26b", "#fff0b0", "#cc8f3d", "#8b5021"], "side")}
      ${gradient("ivory", ["#fff8d8", "#f7e6bd", "#d9be8a"])}
      ${gradient("red", ["#ffc391", "#ec5d34", "#bd301b", "#762015", "#4d2019"], "radial")}
      ${gradient("silk", ["#c59156", "#f8dfa3", "#fff3c8", "#eac987", "#f7dd9f", "#fff0be", "#c99959"], "side")}
      ${gradient("lamp", ["#fff8cc", "#ffe29a", "#e9ab52", "#b96c2d"], "radial")}
      ${gradient("drape", ["#4c1b15", "#ab3922", "#db6536", "#872b19", "#ac4022", "#481912"], "side")}
      <pattern id="${prefix}-grain" patternUnits="userSpaceOnUse" width="57" height="43">
        ${repeat(28, i => `<path d="M${i * 13 % 57} ${(i * i * 7 + i) % 43}l${1 + i % 4} -1" stroke="${i % 3 ? "#ffedc5" : "#020b0e"}" opacity=".11" stroke-width=".8"/>`)}
      </pattern>
      <pattern id="${prefix}-cut" width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 7 7 0" stroke="#ecce8b" opacity=".15" stroke-width="1"/>
      </pattern>
      <clipPath id="${prefix}-cloth"><rect x="793" y="75" width="160" height="117" rx="3"/></clipPath>
      <clipPath id="${prefix}-theatre"><rect x="793" y="255" width="160" height="122" rx="3"/></clipPath>
      <g id="${prefix}-screw">
        <circle cy="1.2" r="6.8" fill="#121919"/><circle r="6" fill="${paint("brass")}" stroke="#5d411f"/>
        <path d="M-4 3 4-3" stroke="#37251b" stroke-width="2.1"/>
      </g>
      ${wheel}
      <g id="${prefix}-idler"><g transform="scale(.56)">${use("wheel", 0, 0)}</g></g>
    </defs>`;
    function panel() {
      return `<rect x="1" y="1" width="998" height="458" rx="15" fill="${paint("brass")}" stroke="#211910" stroke-width="2"/>
        <rect x="6" y="6" width="988" height="448" rx="11" fill="${paint("panel")}" stroke="#071d20" stroke-width="4"/>
        <rect x="12" y="12" width="976" height="436" rx="8" fill="${paint("grain")}" stroke="#88a39a" stroke-opacity=".52"/>
        <path d="M34 52H966 M34 424H966" stroke="#020f12" stroke-width="3"/>
        <path d="M34 54H966 M34 426H966" stroke="#e4bd70" opacity=".5"/>
        ${[25, 975].map(x => [25, 435].map(y => use("screw", x, y)).join("")).join("")}
        ${[[95,"CONTROLS"],[224,"FEED"],[362,"SERVICE"],[594,"BLUE LINE"],[873,"STAGE"]].map(([x, t]) => label(x, 39, t, 14)).join("")}
        ${[163, 280, 443, 762].map(x => `<path d="M${x} 23l7 10 -7 10 -7-10Z" fill="#d2a958"/>`).join("")}
        <path d="M764 62v352 M28 65v346 M972 65v346" stroke="#041b1f" stroke-opacity=".65" stroke-width="2"/>
        <path d="M766 62v352 M30 65v346 M974 65v346" stroke="#f8dfa8" stroke-opacity=".22"/>
        ${repeat(3, i => `<path d="M${429 - 8 * i} ${437 + 2 * i}h${142 + 16 * i}" stroke="#bb8f4d" stroke-width="1"/>`)}
        <path d="M489 438l11-6 11 6-11 6Z" fill="#d7a455" stroke="#0f2729"/> `;
    }

    function lever(y, i) {
      return `<g transform="translate(95 ${y})">
        <rect x="-58" y="-55" width="116" height="113" rx="7" fill="${paint("recess")}" stroke="#79918a" stroke-width="1.5"/>
        <rect x="-50" y="-24" width="100" height="77" rx="4" fill="${paint("enamel")}" stroke="#071416" stroke-width="2"/>
        ${plaque(0, -40, 120, stations[i].toUpperCase(), i === 2 ? 12 : 13)}
        <rect x="-10" y="-20" width="22" height="69" rx="9" fill="#070e11" stroke="#a57c40" stroke-width="2"/>
        ${repeat(6, j => `<path d="M-39 ${-12 + 10 * j}h${j % 5 ? 7 : 12}" stroke="#d3bd85" stroke-width="1.6"/>`)}
        <path d="M32 -8v29h-6l9 15 9-15h-6V-8Z" fill="#eac986" opacity=".8"/>
        <g class="gr-lever" data-gr-handle="${i}">
          <path d="M-6-4h14v19l-7 5-7-5Z" fill="${paint("bar")}" stroke="#211914" stroke-width="2"/>
          <rect x="-28" y="-18" width="58" height="32" rx="14" fill="#100f0e" opacity=".7"/>
          <rect x="-29" y="-21" width="58" height="31" rx="14" fill="${paint("red")}" stroke="#4b2014" stroke-width="2"/>
          <path d="M-19-14q11-5 30-2" fill="none" stroke="#ffd19e" stroke-width="3" stroke-linecap="round" opacity=".66"/>
          ${[-19, 19].map(x => `<path d="M${x} -19v27" stroke="#842715" stroke-opacity=".72" stroke-width="2"/>`).join("")}
        </g>
        <g data-gr="lever-${i}" class="gr-hit gr-pull" role="button">
          <rect class="gr-target" x="-60" y="-56" width="120" height="115" rx="7"/>
        </g>
      </g>`;
    }

    function feed() {
      return `<rect x="159" y="62" width="123" height="351" rx="6" fill="${paint("recess")}" stroke="#6b8277"/>
        <rect x="168" y="71" width="104" height="333" fill="${paint("cut")}"/>
        ${braid("M139 130H224l8 -3")}
        <g stroke="#f0c482" stroke-width="2.7" fill="none">
          <path d="M222 131l18 6m-15-9 12-6 6 1m-13 6 15 1m-14-4 4-9"/>
        </g>
        ${braid("M139 254H160Q172 254 180 266L242 348Q258 370 268 348Q272 335 259 332Q246 330 244 346")}
        <circle cx="257" cy="345" r="11" fill="${paint("metal")}" stroke="#120f0b" stroke-width="2"/>
        ${use("screw", 257, 345)}
        <path d="M238 336l12 15m-8-20 13 16m-10-19 14 16" stroke="#c09a5a" stroke-width="4"/>
        ${use("idler", 195, 364)}${use("idler", 223, 256)}
        ${braid("M139 378H195A14 14 0 0 0 209 364V256A14 14 0 0 1 223 242H339", false, 'class="gr-live-feed"')}
        ${rows.map(y => `<rect x="140" y="${y + 3}" width="13" height="20" rx="2" fill="${paint("bar")}" stroke="#482e1c"/>`).join("")}
        ${rows.map(lever).join("")}
        ${rows.map((y, i) => `<g class="gr-soot" data-gr-smudge="${i}" transform="translate(222 ${y})">
          <path fill="#101c1e" d="M-53-48L-33-55 12-52 48-57 55-32 48-8 56 26 45 52 13 57-12 53-51 57-56 26-51 2-57-25Z"/>
          ${repeat(20, k => `<path d="M${-49 + (k * 17) % 18} ${-45 + k * 5}q42 ${(k % 4) * 5 - 8} ${82 + k % 7} ${-9 + k % 10}" stroke="${k % 2 ? "#313e37" : "#090f11"}" stroke-width="${4 + k % 5}" stroke-linecap="round" fill="none" opacity=".52"/>`)}
          <g class="gr-wipe-mark" stroke="#fff1bc" fill="none" stroke-linecap="round">
            <path d="M-18 6l30-19M-9 11l28-18M2 14l16-10" stroke-width="4"/>
            <path d="M-19-22v14m-7-7h14m35 23v12m-6-6h12" stroke-width="2"/>
          </g>
          <g data-gr="wipe-${i}" class="gr-hit gr-rub" role="button">
            <rect class="gr-target" x="-57" y="-56" width="114" height="115" rx="5"/>
          </g>
        </g>`).join("")}`;
    }

    function yoke() {
      return `<rect x="280" y="61" width="162" height="353" rx="8" fill="${paint("recess")}" stroke="#091619" stroke-width="4"/>
        <rect x="284" y="65" width="154" height="345" rx="6" fill="${paint("cut")}" stroke="#859089"/>
        ${plaque(361, 90, 137, "DOUBLE YOKE", 13)}
        ${[156, 327].map(y => `<g transform="translate(0 ${y})">
          <rect x="301" y="-24" width="120" height="48" rx="7" fill="#060f12" stroke="#847557"/>
          <path d="M302-21h118M302 21h118" stroke="#e1b870" stroke-width="2"/>
          ${repeat(10, i => `<path d="M${310 + i * 11}-30v-6" stroke="#a99b73" stroke-width="2"/>`)}
        </g>`).join("")}
        ${braid("M277 242H348", false, 'class="gr-live-feed"')}
        <g class="gr-yoke">
          <path d="M411 156H353V327H411M353 242H325" stroke="#080f10" stroke-width="34" fill="none" stroke-linejoin="round" transform="translate(0 4)"/>
          <path d="M411 156H353V327H411M353 242H325" stroke="${paint("brass")}" stroke-width="29" fill="none" stroke-linejoin="round"/>
          <path d="M403 156H353V327H403M353 242H326" stroke="#502f17" stroke-width="12" fill="none" stroke-linejoin="round"/>
          <path d="M403 157H353V328H403M353 243H326" stroke="#bb873f" stroke-width="7" fill="none" stroke-linejoin="round"/>
          ${[156, 327].map(y => `<circle cx="409" cy="${y}" r="16" fill="${paint("metal")}" stroke="#241c13" stroke-width="2"/>
            <circle cx="409" cy="${y}" r="8" fill="#241f17" stroke="#f4d893" stroke-width="2"/>
            ${use("screw", 353, y)}`).join("")}
          <circle cx="325" cy="242" r="15" fill="${paint("bar")}" stroke="#291c11" stroke-width="2"/>
          ${use("screw", 325, 242)}
          <path d="M366 213l-11 13-11-13m22 58-11-13-11 13" fill="none" stroke="#efcf83" stroke-width="2"/>
        </g>
        <path d="M303 386h116m-116 5h116" stroke="#977547"/>
        <path d="M353 388l8-6 8 6-8 6Z" fill="#d8ab64"/>
        ${use("idler", 738, 313)}${use("idler", 766, 290)}
        ${braid("M409 327H738A14 14 0 0 0 752 313V290A14 14 0 0 1 766 276H810", false, 'class="gr-rail-line"')}
        <g class="gr-yoke"><circle cx="409" cy="327" r="7" fill="none" stroke="#fff1bc" stroke-width="4"/></g>
      `;
    }

    function cover() {
      return `<g class="gr-cover">
        <rect x="282" y="65" width="162" height="352" rx="9" fill="#050d10" opacity=".8"/>
        <rect x="279" y="60" width="162" height="353" rx="9" fill="${paint("metal")}" stroke="#24190f" stroke-width="2"/>
        <rect x="284" y="65" width="152" height="343" rx="6" fill="${paint("enamel")}" stroke="#e3b461" stroke-width="2"/>
        <rect x="290" y="71" width="140" height="331" rx="3" fill="${paint("grain")}" stroke="#d8bc79"/>
        <path d="M291 201h26l43 28 43-28h26M291 271h26l43-28 43 28h26" fill="none" stroke="#ba975f"/>
        ${repeat(3, i => `<path d="M${301 + 5 * i} ${210 + i * 5}h${27 - i * 5}l12 10M${419 - 5 * i} ${210 + i * 5}h${-27 + i * 5}l-12 10" fill="none" stroke="#dabc79" stroke-width="2"/>`)}
        <circle cx="360" cy="223" r="18" fill="#16292a" stroke="#efc775" stroke-width="2"/>
        <path d="M360 208l4 10 11 1-9 7 3 10-9-6-9 6 3-10-9-7 11-1Z" fill="#eab865"/>
        ${plaque(360, 257, 129, "INSPECTION", 14)}
        ${catches.map((y, i) => `<g transform="translate(360 ${y})">
          <circle r="49" fill="#112729" stroke="#9e803f" stroke-width="1.5"/>
          ${repeat(16, j => `<path transform="rotate(${j * 22.5})" d="M0-47v${j % 2 ? 5 : 8}" stroke="#ac8c55" stroke-width="2"/>`)}
          <g transform="rotate(${stops[i] * 45})">
            ${[0, 180].map(deg => `<g transform="rotate(${deg})">
              <path d="M-9-55H9L0-44Z" fill="#ee623b" stroke="#321e16"/>
              <path d="M1-54L-1-35M-4-48v9" stroke="#fff8d5" stroke-width="3.5"/>
            </g>`).join("")}
          </g>
          <circle cy="3" r="36" fill="#071013" stroke="#080f11" stroke-width="3"/>
          <circle r="35" fill="${paint("brass")}" stroke="#593319" stroke-width="2"/>
          <circle r="29" fill="${paint("metal")}" stroke="#ffe8aa" stroke-width="2"/>
          <g data-gr-slot="${i}">
            <path d="M-4-34h8v68h-8Z" fill="#191a17" stroke="#f5d992" stroke-width="1.2"/>
            <path d="M-3-31v62" stroke="#00090c" stroke-width="2.5"/>
          </g>
          <circle class="gr-aligned" data-gr-aligned="${i}" r="37" fill="none" stroke="#fcf1b6" stroke-width="4"/>
          <g class="gr-hit gr-turn" role="button" data-gr="catch-${i}">
            <circle class="gr-target" r="55"/>
          </g>
        </g>`).join("")}
      </g>`;
    }

    function tackle() {
      return `<path d="M460 66H728M470 71H718" stroke="#b48b4e" opacity=".8"/>
        ${axle.map((x, i) => `<g transform="translate(${x} 0)">
          <rect x="-14" y="123" width="28" height="178" rx="13" fill="${paint("metal")}" stroke="#12201e" stroke-width="2"/>
          <rect x="-8" y="128" width="16" height="168" rx="8" fill="#0b181b"/>
          ${detents.map((y, j) => `<g transform="translate(0 ${y})">
            <circle r="11" fill="#071719" stroke="#c28d50" stroke-width="2"/>
            <circle r="5" fill="#253b39"/>
            ${[-1, 1].map(sign => `<path transform="scale(${sign} 1)" d="M31-3h10v6H31l-4-3Z" fill="#0c2022" stroke="#7f9182"/>`).join("")}
            ${j === worn[i] ? `<g transform="scale(${i ? 1 : -1} 1)">
              <path d="M28-1l6-6 8 3 9-2-9 8-7 3Z" fill="#fff1bb"/>
              <path d="M34 1q14 6 17-11m-14 8q18 4 14 14m-15-9q9-2 12 4" fill="none" stroke="#70d8ff" stroke-width="2.6" stroke-linecap="round"/>
            </g>` : ""}
          </g>`).join("")}
          <g data-gr-wheel="${i}"><g class="gr-spoke">${use("wheel", 0, 0)}</g></g>
        </g>`).join("")}
        ${[454, 594, 734].map(x => `<g transform="translate(${x} 104)"><g class="gr-guide-wheel">${use("idler", 0, 0)}</g></g>`).join("")}
        <g transform="translate(594 381)">
          <rect x="-124" y="-31" width="248" height="63" rx="6" fill="${paint("bar")}" stroke="#051417" stroke-width="2"/>
          <rect x="-117" y="-25" width="234" height="50" rx="3" fill="${paint("ivory")}" stroke="#5d4628" stroke-width="2"/>
          <path d="M-104-8h208" stroke="#472c1a" stroke-width="1.8"/>
          ${repeat(25, i => `<path d="M${(i - 12) * 8.5}-8v-${i % 3 ? 5 : 11}" stroke="#61381f" stroke-width="1.6"/>`)}
          <path d="M0-24v20" stroke="#b63824" stroke-width="5"/>
          <path class="gr-needle" d="M-6-24H6L0-6Z" fill="#16282b"/>
          <text class="gr-reading" text-anchor="middle" y="16" font-size="16" fill="#3f2117" letter-spacing="1.2"></text>
        </g>`;
    }
    function adjusters() {
      return `${axle.map((x, i) => `<g class="gr-hit gr-track" data-gr="wheel-${i}" role="slider" aria-orientation="vertical" aria-valuemin="1" aria-valuemax="3">
          <rect class="gr-target" x="${x - 49}" y="119" width="98" height="186" rx="12"/>
          <path d="M${x - 9} 117l9-8 9 8m-18 186 9 8 9-8" fill="none" stroke="#ffe9ad" stroke-width="3.5"/>
        </g>`).join("")}
        <g class="gr-hit gr-hook" data-gr="hook" role="button">
          <circle class="gr-target" cx="422" cy="156" r="37"/>
          <path class="gr-hook-arrow" d="M433 128l-17 16m0-14v14h15" stroke="#fff6c1" stroke-width="4" fill="none"/>
        </g>`;
    }

    function stage() {
      const cloth = `<rect x="784" y="70" width="178" height="131" fill="${paint("silk")}"/>
        <path d="M784 122l24-17 8 4 16-15 33 32 19-17 11 10 26-21 41 22v49H784Z" fill="#81a090" opacity=".72"/>
        <circle cx="903" cy="97" r="12" fill="#ba4e2f" opacity=".88"/>
        <path d="M784 134q47-14 84 1t94-3v58H784Z" fill="#437777"/>
        <path d="M785 144Q875 109 961 144" fill="none" stroke="#803b22" stroke-width="5"/>
        ${repeat(9, i => {
          const x = 789 + 19 * i, y = 124 + Math.pow(i - 4, 2) * 0.94;
          return `<path d="M${x} ${y + 22}v-25l19 ${2 * i - 8}v23c0-23-19-23-19 2" fill="#b3512d"/>
            <path d="M${x + 1} ${y + 22}v-17q11-1 16 ${2 * i - 8}" stroke="#e7b266" fill="none" stroke-width="1.7"/>`;
        })}
        ${repeat(18, i => `<path d="M${794 + i * 29 % 144} ${153 + i * 13 % 28}q8-2 18-1" stroke="#f1ca82" fill="none" opacity=".7" stroke-width="1.5"/>`)}
        ${repeat(6, i => `<g transform="translate(${805 + i * 25} ${158 + i % 2 * 15})">
          <path d="M-8 0h16l-4 4h-9Z" fill="#462c20"/><path d="M-5-2h6v-8Z" fill="#fcdeb0"/></g>`)}
        <path d="M791 82H956M791 185H956" stroke="#994a27" stroke-width="3"/>
        <path d="M791 86H956M791 189H956" stroke="#f5ca79" stroke-width="2"/>`;
      const frame = y => `<rect x="781" y="${y}" width="184" height="146" rx="6" fill="${paint("metal")}" stroke="#111815" stroke-width="2"/>
        <rect x="787" y="${y + 7}" width="172" height="133" rx="3" fill="#100f10" stroke="#ffe4a0" stroke-width="2"/>
        ${[788, 958].map(x => use("screw", x, y + 7)).join("")}`;
      return `<defs>
        <g id="${prefix}-painting">${cloth}</g>
        <clipPath id="${prefix}-left"><rect x="783" y="70" width="90" height="130"/></clipPath>
        <clipPath id="${prefix}-right"><rect x="873" y="70" width="90" height="130"/></clipPath>
      </defs>
      ${frame(61)}
      <g clip-path="${paint("cloth")}">
        <rect x="790" y="70" width="170" height="127" fill="${paint("recess")}"/>
        ${["left", "right"].map((side, i) => `<g class="gr-cloth-${side}">
          <g clip-path="${paint(side)}">${use("painting", 0, 0)}</g>
          <path d="M${i ? 876 : 870} 75v118" stroke="#f6db9d" stroke-width="3" stroke-dasharray="3 2"/>
          <path d="M${i ? 875 : 871} 75v118" stroke="#4b301a" stroke-width="2" stroke-dasharray="2 7"/>
        </g>`).join("")}
        <path class="gr-stitches" d="M873 91${repeat(11, () => "q-9 4 0 9 9-5 0-9v9")}" stroke="#0a619b" stroke-width="2.9" fill="none"/>
      </g>
      ${plaque(873, 217, 158, "SILK SEAM", 14)}
      ${frame(242)}
      <g clip-path="${paint("theatre")}">
        <rect x="790" y="249" width="170" height="132" fill="${paint("lamp")}"/>
        ${repeat(11, i => `<path d="M867 330l-15-110h24Z" transform="rotate(${i * 360 / 11} 867 330)" fill="#fff0b2" opacity=".24"/>`)}
        <rect class="gr-shade" x="790" y="249" width="170" height="132" fill="#432b23" opacity=".48"/>
        <path d="M790 255h49Q810 302 809 324l8 60h-34ZM958 255h-47q22 38 26 69l-11 60h32Z" fill="${paint("drape")}"/>
        <path d="M788 319l23 5M956 319l-19 5" stroke="#f3c172" stroke-width="6"/>
        <g class="gr-puppet">
          <g fill="#11171a" stroke="#11171a" stroke-width="1.6" stroke-linejoin="round">
            <path d="M851 282l-4-14 20-5 2 15 8-1 1 3-33 8-2-3Z"/>
            <path d="M853 285l17-4 1 6 4 4-4 1-1 7-5 1v6l10 5-6 23 5 13-24-4-7 5 8-19-4-17 10-8v-8Z"/>
            <path d="M851 308l-13 18 9 12 4-4-6-9 11-9ZM852 337l-7 27 1 5h13l-6-6 9-23 8 24 1 5h14l-8-6-6-26Z"/>
            <g class="gr-knife">
              <path d="M869 307l14 7 11-19 7 4-13 24-19-7Z"/>
              <path d="M892 303l9-16 4 2-8 16ZM897 287l13 7 1-3-13-7ZM902 286l12-17q-1 13-7 20Z"/>
              <circle cx="884" cy="318" r="2.3" fill="#ebbb6b" stroke="none"/>
            </g>
          </g>
          <path d="M852 278l16-4M855 305l7 6 4-7" stroke="#dba85b" stroke-width="2" fill="none"/>
          <g fill="#e8b563">
            <circle cx="869" cy="311" r="2.5"/><circle cx="850" cy="313" r="2.5"/><circle cx="862" cy="339" r="2.4"/>
          </g>
          <rect x="841" y="369" width="48" height="6" fill="${paint("metal")}"/>
        </g>
        <path d="M791 375H957" stroke="#64371e" stroke-width="8"/>
        <path d="M791 373H957" stroke="#f8ce7c" stroke-width="3"/>
      </g>
      ${plaque(873, 399, 158, "1 m RAIL", 15)}`;
    }

    return `<svg class="gr-board" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 460" role="group" aria-describedby="${prefix}-guide" aria-label="Mechanical cue switchboard. Controls at left, service plate and pulleys in the middle, silk and rail at right.">
      ${defs}${panel()}${feed()}${yoke()}${tackle()}${stage()}
      ${braid("", true, 'class="gr-blue"')}
      <g class="gr-eye"><circle r="9" fill="none" stroke="#0a2234" stroke-width="7"/>
        <circle r="9" fill="none" stroke="#77d6ff" stroke-width="4.5"/><path d="M3-6l6 4" stroke="#fff1ba" stroke-width="6"/>
      </g>
      ${use("screw", 776, 89)}
      ${cover()}${adjusters()}
    </svg>`;
  }

  function layout(id) {
    return `<div class="gr-head">
      <button type="button" class="gr-back" data-gr-command="exit">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg>
        <span>Back</span>
      </button>
      <div class="gr-title">
        <span class="gr-overline">The Meridian &nbsp;·&nbsp; 1935</span>
        <h2 id="${id}-title">Cue switchboard</h2>
      </div>
      <button type="button" class="gr-zoom" data-gr-command="zoom" hidden>Whole board</button>
      <button type="button" class="gr-help" data-gr-command="hint" aria-expanded="false" aria-controls="${id}-clue">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm0 3h6m-5 3h4"/></svg>
        <span>Hint</span>
      </button>
    </div>
    <p class="gr-clue" id="${id}-clue" aria-live="polite" hidden></p>
    <div class="gr-work">
      <div class="gr-case">${makeArt(id)}</div>
    </div>
    <div class="gr-sheet">
      <div class="gr-step">
        <span class="gr-overline gr-number"></span>
        <div class="gr-progress" aria-hidden="true">${repeat(4, () => "<i></i>")}</div>
      </div>
      <div class="gr-copy" role="status" aria-atomic="true">
        <h3 class="gr-task"></h3>
        <p class="gr-guide" id="${id}-guide"></p>
        <p class="gr-feedback"></p>
      </div>
      <div class="gr-buttons">
        <button type="button" class="gr-again" data-gr-command="again" hidden>Replay pull</button>
        <button type="button" class="gr-action" data-gr-command="act" hidden></button>
      </div>
    </div>`;
  }

  function unmount() {
    if (active) {
      active.destroy();
      active = null;
    }
  }

  function mount(container, { value, onChange, onProve, onExit } = {}) {
    unmount();
    const id = "gr-rig-" + (++serial);
    const s = restore(value);
    const root = document.createElement("section");
    root.className = "gr-rig";
    root.setAttribute("aria-labelledby", id + "-title");
    root.innerHTML = layout(id);
    container.appendChild(root);
    const find = selector => root.querySelector(selector);
    const all = selector => Array.from(root.querySelectorAll(selector));
    const board = find(".gr-board");
    const mechanism = Object.fromEntries(all("[data-gr]").map(el => [el.dataset.gr, el]));
    const handles = all("[data-gr-handle]");
    const slots = all("[data-gr-slot]");
    const turns = s.catches.slice();
    const wheels = all("[data-gr-wheel]");
    const smudges = all("[data-gr-smudge]");
    const blue = all(".gr-blue path");
    const lower = all(".gr-rail-line path");
    const button = find(".gr-action");
    const help = find(".gr-help");
    const zoom = find(".gr-zoom");
    const feedback = find(".gr-feedback");
    let wide = false, previous = -1, drag = null, replay = 0, lastStroke = "";
    let disposed = false;

    function snapshot() {
      return { ...s, catches: s.catches.slice(), pulleys: s.pulleys.slice() };
    }
    function setControl(key, available, description) {
      const el = mechanism[key];
      el.classList.toggle("gr-enabled", available);
      el.setAttribute("aria-label", description);
      el.setAttribute("aria-hidden", String(!available));
      el.setAttribute("tabindex", available ? "0" : "-1");
    }
    function frame() {
      const width = root.clientWidth;
      const narrow = width < 735;
      zoom.hidden = !narrow;
      zoom.textContent = wide ? "Detail" : "Whole board";
      const p = phase(s);
      // Narrow views follow the active mechanism. The full diagram is always available.
      const span = Math.min(1000, Math.max([390, 510, 443, 443, 405][p], width * .98));
      const centre = [361, 532, 222, 222, 825][p];
      const rect = narrow && !wide ? [clamp(centre - span / 2, 0, 1000 - span), 12, span, 423] : [0, 0, 1000, 460];
      board.setAttribute("viewBox", rect.join(" "));
      board.style.aspectRatio = rect[2] + " / " + rect[3];
      root.classList.toggle("gr-detail", narrow && !wide);
    }
    function describeControls(p) {
      for (let i = 0; i < 2; i++) {
        const n = s.catches[i], pos = s.pulleys[i];
        setControl("catch-" + i, p === 0,
          `${i ? "Lower" : "Upper"} catch, ${angles[n]} slot. ${angles[stops[i]]} scratches. ${n === stops[i] ? "Aligned." : "Turn 45 degrees."}`);
        setControl("wheel-" + i, p === 1,
          `${i ? "Right" : "Left"} pulley. Blue fibres at the ${positions[worn[i]]} stop. Use up and down to move.`);
        mechanism["wheel-" + i].setAttribute("aria-valuenow", String(3 - pos));
        mechanism["wheel-" + i].setAttribute("aria-valuetext", positions[pos] + " stop");
      }
      setControl("hook", p === 1, "Hook the eye to the upper arm of the double yoke");
      rows.forEach((y, i) => {
        const cleared = !!(s.traced & (1 << i));
        smudges[i].classList.toggle("gr-clear", cleared);
        handles[i].classList.toggle("gr-down", s.lever === i);
        setControl("wipe-" + i, p === 2 && !cleared, "Wipe the " + positions[i] + " run");
        setControl("lever-" + i, p === 3, stations[i] + " lever. " + traces[i] + " Pull down.");
      });
    }
    function showLines(fired, hand) {
      const line = reeve(s.pulleys, s.seated, fired, hand);
      blue.forEach(el => el.setAttribute("d", line.d));
      lower.forEach(el => el.setAttribute("d", `M${fired ? 389 : 409} 327H738A14 14 0 0 0 752 313V290A14 14 0 0 1 766 276H810`));
      find(".gr-eye").setAttribute("transform", `translate(${line.x} ${line.y})`);
      return line.spare;
    }
    function showMechanism(p) {
      const fired = p === 4;
      const spare = showLines(fired && !root.classList.contains("gr-resetting"));
      slots.forEach((el, i) => {
        el.setAttribute("transform", `rotate(${turns[i] * 45})`);
        find(`[data-gr-aligned="${i}"]`).classList.toggle("gr-on", s.catches[i] === stops[i]);
      });
      wheels.forEach((el, i) => {
        const n = s.pulleys[i];
        el.setAttribute("transform", `translate(0 ${detents[n]}) rotate(${n * 77 * (i ? 1 : -1)})`);
      });
      const difference = Math.round(spare / 3.5) / 2;
      const reading = difference === 0 ? "LENGTH MATCH" : Math.abs(difference) + " cm " + (difference < 0 ? "SHORT" : "SPARE");
      find(".gr-reading").textContent = reading;
      find(".gr-needle").setAttribute("transform", `translate(${clamp(difference * 3, -102, 102)} 0)`);
      root.dataset.step = String(p);
      root.classList.toggle("gr-open", p > 0);
      root.classList.toggle("gr-fit", fitted(s));
      root.classList.toggle("gr-fired", fired);
      describeControls(p);
      return reading;
    }
    function update(message = "") {
      const p = phase(s), changed = previous !== p;
      const focus = document.activeElement;
      const viaKeys = root.contains(focus) && (focus.matches("[data-gr]") || focus === button);
      if (changed && previous !== -1) s.hint = 0;
      const reading = showMechanism(p);
      const count = s.catches.filter((n, i) => n === stops[i]).length;
      const cleared = rows.filter((_, i) => s.traced & (1 << i)).length;
      const details = [
        `${count} of 2 catches aligned.`,
        s.missed ? missedHook() : fitted(s) ? "Both scars line up. The eye reaches the upper pin." :
          reading === "LENGTH MATCH" ? "The length fits, but the pulleys miss the wear marks." :
            "Gauge · " + reading.toLowerCase() + ".",
        `${cleared} of 3 runs cleared.`,
        s.lever === -1 ? "The silk is closed. The figure rests below the rail." : traces[s.lever] + " The yoke stays still.",
        s.proved ? "Finding recorded." : "The board alone cannot tell you who was in the box."
      ];
      find(".gr-number").textContent = p === 4 ? "Result" : "Step " + (p + 1) + " / 4";
      all(".gr-progress i").forEach((el, i) => {
        el.classList.toggle("gr-done", i < p);
        el.classList.toggle("gr-current", i === p);
      });
      find(".gr-task").textContent = lessons[p][0];
      find(".gr-guide").textContent = lessons[p][1];
      feedback.textContent = message || details[p];
      help.hidden = p === 4;
      help.setAttribute("aria-expanded", String(s.hint !== 0));
      find(".gr-help span").textContent = ["Hint", "More help", "Hide hint"][s.hint];
      find(".gr-clue").hidden = s.hint === 0;
      find(".gr-clue").textContent = s.hint ? hints[p][s.hint - 1] : "";
      button.hidden = p !== 1 && p !== 4;
      button.textContent = p === 1 ? "Hook the eye" : s.proved ? "Leave study" : "Record finding";
      find(".gr-again").hidden = p !== 4;
      if (changed) frame();
      if (viaKeys && (changed || focus.getAttribute("aria-hidden") === "true")) {
        const next = p === 4 ? button : find(".gr-enabled:not(.gr-hook)");
        if (next) next.focus({ preventScroll: true });
      }
      previous = p;
    }
    function change(message) {
      update(message);
      if (typeof onChange === "function") onChange(snapshot());
    }
    function turn(i, pos) {
      if (phase(s) !== 0 || s.catches[i] === pos) return;
      const delta = pos - s.catches[i];
      turns[i] += delta === -3 ? 1 : delta === 3 ? -1 : delta;
      s.catches[i] = pos;
      change();
    }
    function moveWheel(i, pos) {
      if (phase(s) !== 1 || s.pulleys[i] === pos) return;
      s.pulleys[i] = pos;
      s.missed = false;
      change();
    }
    function missedHook() {
      const length = run(s.pulleys);
      if (length === originalLength) return "The cord reaches, but neither stop bears blue fibres here. Reverse the two pulley heights.";
      if (s.pulleys[0] === 1 && s.pulleys[1] === 1) return "A little slack remains. Look for one worn stop above a pulley and one below.";
      return length > originalLength ? "The eye falls short. Raise a pulley to free more cord." :
        "The cord hangs slack. Lower a pulley to take up the spare length.";
    }
    function seat() {
      if (phase(s) !== 1) return;
      if (!fitted(s)) {
        s.missed = true;
        change();
        return;
      }
      s.seated = true;
      change("The upper arm takes the blue cord. A second cord already runs from the lower arm to the rail.");
    }
    function wipe(i) {
      if (phase(s) !== 2 || s.traced & (1 << i)) return;
      s.traced |= 1 << i;
      change(s.traced === 7 ? "" : traces[i]);
    }
    function pull(i) {
      if (phase(s) !== 3) return;
      s.lever = i;
      change();
    }
    function command(key) {
      const p = phase(s);
      if (key === "exit" || (key === "act" && p === 4 && s.proved)) {
        if (typeof onExit === "function") onExit();
      } else if (key === "hint" && p < 4) {
        s.hint = (s.hint + 1) % 3;
        change();
      } else if (key === "zoom") {
        wide = !wide;
        frame();
      } else if (key === "again" && p === 4) {
        // Briefly reset the physical parts. The established finding stays saved.
        clearTimeout(replay);
        root.classList.add("gr-resetting");
        showLines(false);
        replay = window.setTimeout(completePull, 640);
      } else if (key === "act" && p === 1) {
        seat();
      } else if (key === "act" && p === 4 && !s.proved) {
        s.proved = true;
        change();
        if (typeof onProve === "function") onProve(snapshot());
      }
    }
    function completePull() {
      clearTimeout(replay);
      replay = 0;
      root.classList.remove("gr-resetting");
      showLines(true);
    }
    function onVisibilityChange() {
      if (document.hidden && replay) completePull();
    }
    function keypress(e) {
      const el = e.target.closest(".gr-enabled");
      if (!el || e.ctrlKey || e.metaKey || e.altKey) return;
      const [kind, index] = el.dataset.gr.split("-"), i = Number(index);
      const activate = e.key === "Enter" || e.key === " ";
      const dir = ["ArrowUp", "ArrowLeft"].includes(e.key) ? -1 :
        ["ArrowDown", "ArrowRight"].includes(e.key) ? 1 : 0;
      if (!(activate || dir || (kind === "wheel" && ["Home", "End"].includes(e.key)))) return;
      e.preventDefault();
      e.stopPropagation();
      if (activate && e.repeat) return;
      if (kind === "catch") turn(i, (s.catches[i] + (dir || 1) + 4) % 4);
      if (kind === "wheel") moveWheel(i, activate ? (s.pulleys[i] + 1) % 3 :
        e.key === "Home" ? 2 : e.key === "End" ? 0 : clamp(s.pulleys[i] + dir, 0, 2));
      if (kind === "hook" && activate) seat();
      if (kind === "wipe" && activate) wipe(i);
      if (kind === "lever" && (activate || e.key === "ArrowDown")) pull(i);
    }

    function coordinates(e) {
      const point = board.createSVGPoint();
      point.x = e.clientX;
      point.y = e.clientY;
      return point.matrixTransform(board.getScreenCTM().inverse());
    }
    const nearest = y => clamp(Math.round((y - detents[0]) / 58), 0, 2);
    function tap(key, point) {
      if (!mechanism[key].classList.contains("gr-enabled")) return;
      const [kind, index] = key.split("-"), i = Number(index);
      if (kind === "catch") turn(i, (s.catches[i] + 1) % 4);
      if (kind === "wheel") {
        const pos = point ? nearest(point.y) : s.pulleys[i];
        moveWheel(i, pos === s.pulleys[i] ? (pos + 1) % 3 : pos);
      }
      if (kind === "wipe") wipe(i);
      if (kind === "hook") seat();
      if (kind === "lever") pull(i);
    }
    function down(e) {
      const el = e.target.closest(".gr-enabled");
      if (!el || drag || e.button !== 0 || !e.isPrimary) return;
      const [kind, index] = el.dataset.gr.split("-");
      const i = Number(index);
      drag = { id: e.pointerId, key: el.dataset.gr, kind, i, start: coordinates(e), moved: false, last: i };
      lastStroke = el.dataset.gr;
      board.setPointerCapture(e.pointerId);
      board.classList.add("gr-dragging");
      if (kind === "wipe") wipe(i);
    }
    function move(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const point = coordinates(e);
      const { kind, i, start } = drag;
      if (!drag.moved && Math.hypot(point.x - start.x, point.y - start.y) < 5) return;
      drag.moved = true;
      if (kind === "catch" && Math.hypot(point.x - 360, point.y - catches[i]) > 12) {
        turn(i, (Math.round(Math.atan2(point.x - 360, catches[i] - point.y) * 4 / Math.PI) + 4) % 4);
      } else if (kind === "wheel") {
        moveWheel(i, nearest(point.y));
      } else if (kind === "lever") {
        handles[i].style.transform = `translateY(${clamp(point.y - start.y, 0, 37)}px)`;
      } else if (kind === "hook" && phase(s) === 1 && fitted(s)) {
        board.classList.add("gr-holding");
        showLines(false, { x: clamp(point.x, 403, 440), y: clamp(point.y, 149, 166) });
      } else if (kind === "wipe" && point.x >= 145 && point.x <= 294 && phase(s) === 2) {
        const n = clamp(Math.round((point.y - rows[0]) / 124), 0, 2);
        const from = Math.min(drag.last, n), to = Math.max(drag.last, n);
        drag.last = n;
        for (let j = from; j <= to; j++) wipe(j);
      }
    }
    function up(e) {
      if (!drag || drag.id !== e.pointerId) return;
      const done = drag;
      drag = null;
      board.classList.remove("gr-dragging", "gr-holding");
      if (done.kind === "lever") handles[done.i].style.removeProperty("transform");
      if (done.kind === "hook" && phase(s) === 1) showLines(false);
      if (e.type !== "pointerup") return;
      const point = coordinates(e);
      if (!done.moved) tap(done.key, point);
      else if (done.kind === "lever" && point.y - done.start.y >= 18) pull(done.i);
      else if (done.kind === "hook" && Math.hypot(point.x - 409, point.y - 156) < 28) seat();
    }
    function click(e) {
      const cmd = e.target.closest("[data-gr-command]");
      if (cmd) return command(cmd.dataset.grCommand);
      const el = e.target.closest(".gr-enabled");
      // Pointer gestures are completed on release. Assistive clicks can arrive alone.
      if (el && (!lastStroke || e.detail === 0)) tap(el.dataset.gr, e.detail ? coordinates(e) : null);
      lastStroke = "";
    }
    const events = [
      [root, "click", click], [root, "keydown", keypress], [document, "visibilitychange", onVisibilityChange],
      [board, "pointerdown", down], [board, "pointermove", move],
      [board, "pointerup", up], [board, "pointercancel", up], [board, "lostpointercapture", up]
    ];
    events.forEach(([target, type, fn]) => target.addEventListener(type, fn));
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      if (!disposed) frame();
    }) : null;
    if (observer) observer.observe(root);
    else window.addEventListener("resize", frame);
    active = {
      destroy() {
        disposed = true;
        clearTimeout(replay);
        if (observer) observer.disconnect();
        else window.removeEventListener("resize", frame);
        events.forEach(([target, type, fn]) => target.removeEventListener(type, fn));
        root.remove();
      }
    };
    update();
  }

  window.GiantRig = { mount, unmount };
})();
