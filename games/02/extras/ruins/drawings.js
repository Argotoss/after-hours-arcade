/* The engravings in the notebook. All marks use the same masters as the finds. */
window.RuinsArt = (() => {
  "use strict";

  function svg(box, contents, className = "") {
    return `<svg class="${className}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${contents}</svg>`;
  }
  const glyphs = {
    book: '<path d="M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1Zm0 0v14M5 9q2-1 4 0M15 9q2-1 4 0"/>',
    reset: '<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    map: '<path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15m6-12v15"/>',
    tree: '<rect x="9" y="2" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/>',
    fate: '<path d="M3 6l4 4 5-7 5 7 4-4-2 12H5ZM5 15h14M6 21h12"/>',
    arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
    check: '<path d="m4 12 5 5L20 6" stroke-width="2.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2"/>',
    brush: '<path d="m10 11 8-8q2-2 3 0 1 1-1 3l-7 8M9 10l5 5-3 3-5-5Z"/><path d="M6 13q-1 4-4 5 6 6 9 0m-5 2 2-2"/>',
    pin: '<path d="M12 22S4.5 14 4.5 9A7.5 7.5 0 0 1 19.5 9C19.5 14 12 22 12 22Z"/><circle cx="12" cy="9" r="2.8"/>',
    hint: '<path d="M8 16c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7ZM9 19h6m-5 3h4"/>',
    eye: '<path d="M2 12q10-14 20 0-10 14-20 0Z"/><circle cx="12" cy="12" r="3.5"/>',
    undo: '<path d="M4 10h10q7 0 7 6t-7 5M10 4l-6 6 6 6"/>',
    note: '<path d="M5 3h14v18H5ZM9 3v18m3-13h4m-4 4h4m-4 4h2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>'
  };
  function icon(name) {
    return svg("0 0 24 24", `<g stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">${glyphs[name] || ""}</g>`, "icon");
  }

  const heron = `<path fill="none" d="M30 33l-4 14h10m-3-14 2 11 9 1" stroke="#f4d28c" stroke-width="1.5"/>
    <path d="M4 31q9-10 21-7 11 4 15 0 2-2-4-7Q25 6 40 7l13 4-14 1q-5 0 3 6 10 9-5 14-10 4-19 0l-10 4 4-5Z" fill="#ffefc3" stroke="#1b3736" stroke-width="1"/>
    <circle cx="40" cy="9.5" r="1" fill="#182e30"/>
    <path d="M30 28Q18 19 6 14q-1 5 6 10L1 22q6 10 19 9M6 29l13-1M11 21l8 5" fill="#72aaa0" stroke="#1e3c3b" stroke-width="1.2"/>`;
  const crest = svg("0 0 58 58", `<circle cx="29" cy="29" r="27" stroke="#d4ab65" fill="none"/><circle cx="29" cy="28" r="21" fill="#d38843"/>
    <path d="M9 24h40M8 28h42M9 32h40M12 36h34" stroke="#ffd484" opacity=".65"/>
    <path d="M8 33h42q-3 17-21 17T8 33Z" fill="#215458"/><g transform="translate(2 2)">${heron}</g>`);

  // Profile seals have six different silhouettes, hair ornaments and woven collars.
  const persons = {
    sava: ["#ce743c", "#8e412a", "#213e3b", "#e7ae4c", "#d9a95e", "#8c3d2e", "#dfb365"],
    oren: ["#a95831", "#71351f", "#573122", "#6eaba1", "#e4c47d", "#226660", "#9ab9a4"],
    tali: ["#de8f55", "#a24a2d", "#372f29", "#ebd08a", "#eaae5d", "#1c6864", "#76b4aa"],
    naro: ["#b9643e", "#75331f", "#213d3c", "#f0ac51", "#ddd2a0", "#90402b", "#e8ac62"],
    kiri: ["#a95735", "#733b29", "#2c3936", "#f8d48d", "#cfb884", "#195b57", "#88babc"],
    vesh: ["#d48248", "#924827", "#4d3021", "#d9923d", "#ecd493", "#234748", "#db9758"]
  };
  function seal(id, stamp = false) {
    let [skin, shade, ink, gold, linen, robe, sky] = persons[id];
    if (stamp) [skin, shade, ink, gold, linen, robe, sky] = ["#dca465", "#a76038", "#623c27", "#f5cd88", "#ebba75", "#945030", "#b16b3f"];
    const ring = Array.from({length: 32}, (_, i) =>
      `<path d="M50 4v${i % 4 ? 2 : 4}" transform="rotate(${i * 11.25} 50 50)"/>`).join("");
    const cap = {
      sava: `<path d="M25 42 21 21l11 6 5-14 8 10 9-12 5 13 12-4-4 16Z" fill="${gold}"/><path d="M25 39q19-15 43-7l-2 6q-23-5-40 8Z" fill="${robe}"/><circle cx="52" cy="30" r="4" fill="${linen}"/><path d="m30 30 2 5m10-11 1 7m18-4-2 5" fill="none"/>`,
      oren: `<path d="M22 42Q28 9 60 22q8 3 10 13l-6 4Q48 32 22 51Z" fill="${robe}"/><path d="M22 42q22-18 46-11l1 5Q47 31 22 47Z" fill="${linen}"/><path d="m31 29 11 3m-3-8 12 6m-3-8 12 8" stroke="${gold}" fill="none"/>`,
      tali: `<path d="M24 39Q13 24 27 19q13-4 17 10" fill="${ink}"/><path d="M22 37Q41 21 67 34L64 39Q47 31 24 43Z" fill="${gold}"/><path d="M28 34 22 17l8 2 3 11 4-15 6 6-10 14" fill="${linen}"/><circle cx="31" cy="34" r="4" fill="${robe}"/>`,
      naro: `<path d="M24 37Q21 23 38 24q14-14 29 6l2 7Q48 31 24 45Z" fill="${linen}"/><path d="M23 39q22-17 45-6v5Q48 31 24 46Z" fill="${robe}"/><path d="M30 27q9 0 16 6m-4-10 12 7m-2-8 8 8" fill="none"/>`,
      kiri: `<path d="M25 42Q17 15 44 19q17-4 22 14l-2 4Q47 25 25 42Z" fill="${robe}"/><path d="m22 36 4 9Q47 32 66 40l2-6Q50 25 22 36Z" fill="${gold}"/><path d="m47 23 9 5-8 3-9-3Zm-8 5-6-4v8Z" fill="${linen}"/><circle cx="50" cy="27.5" r="1" fill="${ink}"/>`,
      vesh: `<path d="M24 43Q14 23 35 21q21-8 30 12L37 40l-5 16Z" fill="${ink}"/><path d="M23 38Q48 18 67 35L65 40Q44 27 25 44Z" fill="${gold}"/><path d="M47 13a9 9 0 1 0 10 12Q46 27 47 13Z" fill="${linen}"/>`
    }[id];
    const hair = {
      sava: `<path d="M29 36 19 70l14 3 10-26" fill="${ink}"/><path d="M24 69 33 43m0 26 6-17" stroke="${gold}" fill="none"/>`,
      oren: `<path d="M39 52q11 13 26 8l-1 7-9 10-8-4Z" fill="${ink}"/><path d="m50 64 6 10m0-10 3 6" stroke="${gold}"/>`,
      tali: `<path d="M28 32Q8 52 24 75l9-10Q21 53 35 39" fill="${ink}"/><path d="m22 46 8 3m-9 3 8 3m-7 3 8 3" stroke="${gold}"/>`,
      naro: `<path d="M42 53q8 10 22 8l-3 6-10 2Z" fill="${ink}"/><path d="M49 61l7 5" stroke="${gold}"/>`,
      kiri: `<path d="M29 39Q15 48 22 74l7-1 5-26Z" fill="${ink}"/><path d="m22 52 8 2m-9 5 8 2m-8 4 8 2" stroke="${gold}"/>`,
      vesh: `<path d="M28 38q-8 16-9 26l14 5 5-24Z" fill="${ink}"/><path d="M30 43q-2 16-7 20m11-18-5 19" fill="none" stroke="${gold}"/>`
    }[id];
    const flip = ["oren", "naro", "kiri"].includes(id);
    return `<g stroke-linejoin="round" stroke-linecap="round" stroke="${ink}" stroke-width="1.6">
      <circle cx="50" cy="50" r="48.5" fill="${gold}"/><g stroke-width="1.4">${ring}</g>
      <circle cx="50" cy="50" r="41.5" fill="${sky}"/><circle cx="50" cy="50" r="38" fill="none" stroke="${linen}" stroke-width="1"/>
      <g transform="${flip ? "translate(100 0) scale(-1 1)" : "translate(0 0)"}">
        <path d="M36 51 35 66 21 77Q48 104 79 78L57 68 55 58Z" fill="${skin}"/>
        <path d="M39 50q11 11 16 10v10L40 61Z" fill="${shade}" stroke="none"/>
        <path d="M33 59Q21 46 32 32q10-13 28-4l6 14-1 4 7 9-6 1-1 4-2 5q-15 0-23-8" fill="${skin}"/>
        <path d="M64 37Q48 28 44 44l-6 3-2 14q-21-3-10-24 14-24 38 0Z" fill="${ink}"/>
        <path d="M42 48q-7-7-8 1 0 8 7 6M50 43q7-4 12 0m-12 3 11 1-6 2ZM61 59l5 1" fill="none"/>
        <path d="m55 50 6-1-2 4-7 2Z" fill="${shade}" stroke="none"/>
        <circle cx="58" cy="47" r="1.7" fill="${ink}" stroke="none"/>
        ${hair}${cap}
        <circle cx="38" cy="55" r="2.8" fill="${gold}"/><path d="M38 57l-3 5 3 4 3-4Z" fill="${linen}"/>
        <path d="M34 65q11 11 23 3l22 10Q52 106 21 78Z" fill="${robe}"/>
        <path d="M34 65q13 10 23 3l7 3q-14 15-35-1Z" fill="${gold}"/>
        <path d="M27 74q22 18 42 0M38 78l-4 5m27-5 5 5m-17-2 1 7" fill="none" stroke="${linen}" stroke-width="2.3"/>
      </g></g>`;
  }

  function portrait(id) {
    return svg("0 0 100 100", seal(id), "portrait");
  }

  const cuts = [
    '<circle cx="0" cy="0" r="5.6"/>',
    '<path d="m-6-5 6 11 6-11"/>',
    '<path d="M-5-5-7 5M1-5-1 5M7-5 5 5"/>'
  ];
  function cutsRow(era, count, gap) {
    return Array.from({length:count}, (_,i) =>
      `<g transform="translate(${(i-(count-1)/2)*gap} 0)">${cuts[era]}</g>`).join("");
  }
  function mark(era) {
    return svg("0 0 68 22", `<g transform="translate(34 11)" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round">${cutsRow(era,3,22)}</g>`, "mark");
  }

  const shards = [
    "M88 34 142 16 168 20 210 12 264 31 258 52 280 72 271 119 257 128 262 152 225 191 148 196 89 173 72 133 84 100 70 70Z",
    "M85 40 133 19 202 12 255 40 272 90 255 115 277 151 226 183 197 190 185 183 148 200 104 178 98 155 79 145 79 100 65 84Z",
    "M76 45 131 15 191 11 244 21 279 68 257 91 261 153 240 184 159 195 94 171 78 135 84 101 63 72Z",
    "M95 32 140 24 193 9 258 44 271 103 252 126 260 155 223 181 174 194 123 187 90 152 75 118 91 88 71 65Z",
    "M75 50 151 10 207 21 232 17 271 61 260 89 280 116 257 167 208 192 127 183 89 162 95 137 74 105Z",
    "M95 38 162 13 189 16 202 10 256 35 262 80 275 106 249 158 235 186 172 195 113 192 82 149 76 101 93 76Z"
  ];

  function fragment(site, covered) {
    const path = shards[site.n];
    let specks = "";
    for (let i=0;i<110;i++) {
      const x = 97 + (i*37.51)%151, y = 41 + ((i*53.79)%124);
      specks += `<circle cx="${x}" cy="${y}" r="${i%5*.33+.3}" fill="${i%3 ? "#673c2b" : "#ffd98e"}" opacity=".28"/>`;
    }
    const cut = cutsRow(site.era, 5, 24);
    let sand = "";
    if (covered) {
      // Overlapping banks let a finger reveal the surface a little at a time.
      for (let i=0;i<5;i++) {
        const y = 12+i*37, x = i%2 ? -7 : 6;
        let dots = "";
        for(let j=0;j<93;j++) {
          const u = 55+(j*67.1 + i*11)%238, v=y+9+(j*13.9)%36;
          dots += `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${.6+(j%4)*.36}" fill="${["#ffde91","#ab6935","#ba7642"][j%3]}" opacity=".7"/>`;
        }
        sand += `<g class="bank" data-bank="${i}" transform="translate(${x} 0)">
          <path d="M29 ${y+28}q23-19 60-19t76 1 81-3 76 16l-35 33-80 3-60-6-68 5Z" fill="#754828" opacity=".5"/>
          <path d="M28 ${y+25}q30-32 89-23t88 2 72 0l46 14-37 33-81 2-57-7-68 9Z" fill="${["#d69a54","#dca45e","#d99b53","#dea75f","#e2ad65"][i]}"/>
          <path d="M48 ${y+20}q29-22 81-14t96-1 68 8M61 ${y+24}q29-17 59-12" fill="none" stroke="#f8d388" stroke-width="2" opacity=".75"/>${dots}</g>`;
      }
      // The wind has bared part of the face. The dating cuts remain buried.
      const gap = "M95 70Q101 48 124 48L139 33Q163 19 183 27L208 24 226 37 232 54 246 62 237 88Q240 99 222 103L201 119 181 116 171 129 148 124 122 131 127 111 106 103 110 92Z";
      sand = `<defs><mask id="wind" maskUnits="userSpaceOnUse" x="0" y="0" width="350" height="220">
        <rect width="350" height="220" fill="white"/><path d="${gap}" fill="black"/>
        <path d="${gap}" fill="none" stroke="#888" stroke-width="5" stroke-dasharray="3 2 6 1"/>
      </mask></defs><g mask="url(#wind)">${sand}</g>
      <g class="hand-brush" transform="translate(255 122) rotate(44)">
        <path d="M-5-25Q-3-41-6-88Q0-102 6-88Q3-35 5-25Z" fill="#94452c" stroke="#503124" stroke-width="2"/>
        <path d="M-3-32 -4-88" stroke="#f2a55c" stroke-width="2"/>
        <path d="M-12-30H12L16-12H-16Z" fill="#4a8f83" stroke="#263b35" stroke-width="2"/>
        <path d="M-13-25H13M-15-16H15" stroke="#efc071" stroke-width="3"/>
        <path d="M-15-12H15L22 15 13 19 11 15 8 21 0 23-5 19-9 22-20 15Z" fill="#ffe4a3" stroke="#764926" stroke-width="2"/>
        <path d="M-12-10-16 13M-8-10-10 15M-3-9-5 17M2-8 3 19M7-10 9 12M11-8 16 15" stroke="#bf8048" stroke-width="2"/>
      </g>`;
    }
    return svg("0 0 350 220", `
      <g stroke="#c8e4c6" stroke-width="1" fill="none" opacity=".34">
        <path d="M14 32V13h19m284 0h19v19M14 188v19h19m284 0h19v-19"/>
        <path d="M24 67v87m0-85h8m-8 14h5m-5 14h5m-5 14h8m-8 14h5m-5 14h5m-5 14h8"/>
      </g>
      <ellipse cx="176" cy="191" rx="119" ry="15" fill="#102c2d" opacity=".4"/>
      <g stroke-linejoin="round">
        <path d="${path}" transform="translate(5 10)" fill="#542f21" stroke="#2b3229" stroke-width="3"/>
        <path d="${path}" transform="translate(2 6)" fill="#99532f" stroke="#6b3b26" stroke-width="3"/>
        <path d="${path}" fill="#d78a50" stroke="#f5bf75" stroke-width="3"/>
        <path d="${path}" transform="translate(17 10) scale(.9)" fill="#bb6d3e" stroke="#84472f" stroke-width="2"/>
        <path d="M99 117 86 103l19-11-8-17 16-19m128 59 12-14-14-15 9-14-9-13" stroke="#f0b970" stroke-width="4" fill="none"/>
        <g transform="translate(117 25) scale(1.16)">${seal(site.id,true)}</g>
        <path d="M106 143Q175 139 244 143l-8 28H112Z" fill="#e0a267" stroke="#864829" stroke-width="2"/>
        <g fill="none" stroke-width="3.4" stroke-linecap="round" transform="translate(175 157)">
          <g stroke="#ffe0a2" transform="translate(0 2)">${cut}</g><g stroke="#53351f">${cut}</g>
        </g>
        <path d="M137 187l7-8-6-5m111-128-12 6 2 9-12 9M90 73l11 6 5-8 10 7" fill="none" stroke="#76402b" stroke-width="2"/>
        ${specks}
      </g>${sand}`, "fragment");
  }

  return {svg, icon, crest, heron, portrait, mark, fragment};
})();
