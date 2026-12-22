// Pylingos egen grafik: en liten kodvärld ritad i SVG. Allt står på y = 0 och är centrerat kring x = 0.

const INK = "#23315c";
const text = (x, y, size, fill, s, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" font-weight="700" ${extra}>${s}</text>`;
const shadow = (rx, y = 0) => `<ellipse cx="0" cy="${y}" rx="${rx}" ry="${rx / 5}" fill="#1b3a4b" opacity=".16"/>`;
const face = (x, y, gap = 7) =>
  `<g fill="${INK}"><circle cx="${x - gap}" cy="${y}" r="2.3"/><circle cx="${x + gap}" cy="${y}" r="2.3"/></g>
   <path d="M${x - 3.5} ${y + 3.5}q3.5 3.5 7 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
   <g fill="#ff9aa8" opacity=".75"><circle cx="${x - gap - 4.5}" cy="${y + 4}" r="2.4"/><circle cx="${x + gap + 4.5}" cy="${y + 4}" r="2.4"/></g>`;

// ---------- Natur ----------

export const nature = {
  tree: (c = "#3fae7c", d = "#2f9168") => `${shadow(20)}
    <rect x="-4" y="-18" width="8" height="19" rx="3" fill="#a9744f"/>
    <circle cx="-12" cy="-27" r="13" fill="${d}"/><circle cx="12" cy="-27" r="13" fill="${d}"/>
    <circle cx="0" cy="-37" r="17" fill="${c}"/><circle cx="0" cy="-25" r="14" fill="${c}"/>
    ${text(0, -26, 17, "#fff", "{ }", 'opacity=".9" letter-spacing="-3"')}`,
  bush: (c = "#58c08d") => `${shadow(17)}
    <circle cx="-9" cy="-7" r="9" fill="${c}"/><circle cx="9" cy="-7" r="9" fill="${c}"/><circle cx="0" cy="-11" r="11" fill="${c}"/>
    ${text(0, -6, 12, "#fff", "()", 'opacity=".9"')}`,
  flower: (c = "#ff8fa3") => `<path d="M0 0v-11" stroke="#2f9168" stroke-width="2.4" stroke-linecap="round"/>
    <g stroke="${c}" stroke-width="4.4" stroke-linecap="round"><path d="M0-20v12M-5.4-17l10.8 6M5.4-17l-10.8 6"/></g>
    <circle cx="0" cy="-14" r="2.5" fill="#fff3bf"/>`,
  rock: () => `${shadow(17)}<path d="M-16 0q-2-15 10-18q14-3 20 8q4 10-3 10z" fill="#b9c3d9"/><path d="M-9-13q5-4 11-3" stroke="#dfe5f2" stroke-width="3" fill="none" stroke-linecap="round"/>${face(1, -8, 5)}`,
  cloud: () => `<g opacity=".92"><circle cx="-17" cy="-9" r="11" fill="#fff"/><circle cx="17" cy="-9" r="11" fill="#fff"/><circle cx="0" cy="-15" r="15" fill="#fff"/><rect x="-26" y="-13" width="52" height="15" rx="7.5" fill="#fff"/></g>
    ${text(0, -6, 15, "#8fa6d8", "&lt;/&gt;")}`,
  crystal: () => `${shadow(15)}<path d="M-12 0l-3-17 7-9 7 9-1 17z" fill="#a99af5"/><path d="M0 0l-1-26 8-11 8 11-3 26z" fill="#c3b7ff"/><path d="M7-37v37h5l3-26z" fill="#9886ee"/>`,
};

// ---------- Figuren ----------

export const snake = `<svg class="snake" viewBox="-30 -52 60 56" aria-hidden="true">${shadow(22)}
  <ellipse cx="0" cy="-8" rx="21" ry="9" fill="#2f63d8"/><ellipse cx="0" cy="-16" rx="16" ry="8" fill="#4a7df0"/>
  <path d="M19-8q9-1 9-7" stroke="#2f63d8" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M0-16v-14" stroke="#4a7df0" stroke-width="13" stroke-linecap="round"/>
  <path d="M-9-23q9 6 18 0" stroke="#ffd043" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M7-21l5 9" stroke="#ffd043" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="0" cy="-37" rx="14" ry="12" fill="#5f8ff7"/>${face(0, -38, 6)}
  <path d="M0-30v4m0 0l-2.5 3m2.5-3l2.5 3" stroke="#ff6b81" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>`;

export const padlock = `<svg class="padlock" viewBox="0 0 30 34" aria-hidden="true"><path d="M8 16v-5a7 7 0 0 1 14 0v5" fill="none" stroke="#fff" stroke-width="7.5"/><path d="M8 16v-5a7 7 0 0 1 14 0v5" fill="none" stroke="${INK}" stroke-width="4"/>
  <rect x="2" y="14" width="26" height="19" rx="6" fill="#ffd043" stroke="#fff" stroke-width="2"/><circle cx="15" cy="22" r="2.6" fill="${INK}"/><path d="M15 23v5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></svg>`;

// ---------- En byggnad per stig ----------

const sign = (s, x = 0, y = -8, w = 34) =>
  `<rect x="${x - w / 2}" y="${y - 12}" width="${w}" height="16" rx="5" fill="${INK}"/>${text(x, y, 11, "#ffd043", s)}`;

const nestedHouse = (k) => `<g transform="scale(${k})"><rect x="-34" y="-44" width="68" height="44" rx="7" fill="#fff4e3"/>
  <path d="M-43-40L0-80 43-40z" fill="${{ 1: "#8b6cf0", 0.6: "#ff8fa3", 0.36: "#ffd043", 0.21: "#4a7df0" }[k]}" stroke-linejoin="round"/></g>`;

const buildings = {
  grund: `${shadow(48)}<rect x="-34" y="-46" width="68" height="46" rx="8" fill="#fff4e3"/>
    <path d="M-44-42Q0-92 44-42z" fill="#ff8a6b"/><rect x="18" y="-84" width="11" height="22" rx="3" fill="#d96a4e"/>
    ${face(0, -30, 10)}<path d="M-9 0v-12a9 9 0 0 1 18 0V0z" fill="#a9744f"/>${sign("&gt;&gt;&gt;", 0, -50, 36)}`,
  bool: `${shadow(34)}<path d="M-17 0l5-62h24l5 62z" fill="#fff"/><path d="M-15.5-18l1.7-20h27.6l1.7 20z" fill="#4a7df0"/>
    <rect x="-17" y="-68" width="34" height="8" rx="4" fill="${INK}"/><rect x="-11" y="-86" width="22" height="19" rx="4" fill="#ffe588"/>
    <path d="M-15-85Q0-104 15-85z" fill="#ff6b81"/><path class="glow" d="M11-82l34-9v26l-34-9z" fill="#ffe588" opacity=".6"/>
    ${face(0, -50, 6)}<rect x="-13" y="-15" width="26" height="12" rx="6" fill="#3fae7c"/><circle cx="7" cy="-9" r="4.5" fill="#fff"/>`,
  while: `${shadow(38)}<path d="M-24 0l7-56h34l7 56z" fill="#fff4e3"/><path d="M-21-54Q0-84 21-54z" fill="#4a7df0"/>
    ${face(0, -30, 7)}<path d="M-7 0v-9a7 7 0 0 1 14 0v9z" fill="#a9744f"/>
    <g transform="translate(0 -56)"><g class="spin">${[0, 90, 180, 270].map((a) =>
      `<g transform="rotate(${a})"><path d="M0 0v-40" stroke="#a9744f" stroke-width="3.5"/><rect x="1" y="-41" width="14" height="29" rx="3" fill="#ffd043"/><path d="M1-31h14M1-22h14" stroke="#e0ac12" stroke-width="1.5"/></g>`).join("")}</g><circle r="5" fill="${INK}"/></g>`,
  for: `${shadow(54)}<path d="M-56-3H56" stroke="#8a97b8" stroke-width="4" stroke-linecap="round"/>
    ${[[-39, "#ff8fa3", 0], [-10, "#ffd043", 1]].map(([x, c, n]) => `<rect x="${x - 13}" y="-32" width="26" height="22" rx="5" fill="${c}"/>${text(x, -16, 15, INK, n)}`).join("")}
    <path d="M6-10v-22h20v-16h26v32q0 6-6 6z" fill="#4a7df0"/><rect x="32" y="-43" width="15" height="12" rx="3" fill="#dcebff"/>
    <rect x="9" y="-44" width="9" height="13" rx="2" fill="${INK}"/><circle cx="13" cy="-55" r="6" fill="#fff"/><circle cx="21" cy="-65" r="8" fill="#fff"/>
    ${face(24, -22, 6)}${[-46, -32, -17, -3, 15, 30, 45].map((x) => `<circle cx="${x}" cy="-7" r="6" fill="${INK}"/><circle cx="${x}" cy="-7" r="2.2" fill="#c9d5ec"/>`).join("")}`,
  listor: `${shadow(48)}<rect x="-44" y="-72" width="88" height="72" rx="8" fill="#c98d5e"/>
    ${[[-28, -68, "#ff8fa3"], [0, -68, "#8fd6b4"], [28, -68, "#ffd043"], [-28, -36, "#8fb4ff"], [0, -36, "#fff4e3"], [28, -36, "#c3b7ff"]].map(([x, y, c]) => `<rect x="${x - 12}" y="${y}" width="24" height="29" rx="4" fill="#8a5a38"/><rect x="${x - 9}" y="${y + 9}" width="18" height="20" rx="4" fill="${c}"/>`).join("")}
    ${face(0, -18, 4)}<path d="M-50-70Q0-98 50-70z" fill="#3fae7c"/>${sign("[ ]", 0, -76, 32)}`,
  funktioner: `${shadow(50)}<rect x="-38" y="-50" width="76" height="50" rx="9" fill="#dcebff"/>
    <path d="M-38-46v-20l25 16v-16l25 16v-16l26 20z" fill="#ff8a6b"/><path d="M20-52v-28h13v36" fill="#8a97b8"/><circle cx="29" cy="-88" r="6" fill="#fff"/><circle cx="39" cy="-97" r="4.5" fill="#fff"/>
    ${sign("f(x)", 0, -33, 40)}${face(0, -19, 9)}
    <path d="M-56-17h18v11h-18z" fill="#8a97b8"/><circle cx="-54" cy="-24" r="6" fill="#ffd043"/><path d="M38-17h18v11H38z" fill="#8a97b8"/><path d="M48-33l2.5 5 5.5.8-4 4 1 5.5-5-2.6-5 2.6 1-5.5-4-4 5.5-.8z" fill="#ffd043"/>`,
  dict: `${shadow(48)}<rect x="-36" y="-48" width="72" height="48" rx="7" fill="#fff4e3"/>
    <path d="M0-52Q-24-70-50-56v-22Q-24-92 0-74 24-92 50-78v22Q24-70 0-52z" fill="#8b6cf0"/><path d="M0-58Q-22-74-43-63v-14Q-22-88 0-72 22-88 43-77v14Q22-74 0-58z" fill="#fff"/>
    <path d="M-34-72q14-6 27 3M-34-66q14-6 27 3M34-72q-14-6-27 3M34-66q-14-6-27 3" stroke="#b9c3d9" stroke-width="2" fill="none"/>
    ${face(0, -33, 9)}<path d="M-9 0v-11a9 9 0 0 1 18 0V0z" fill="#8b6cf0"/>${text(-24, -10, 14, "#8b6cf0", "a:")}${text(24, -10, 14, "#ff6b81", "1")}`,
  fel: `${shadow(46)}<path d="M-46 0Q-42-62 0-64 42-62 46 0z" fill="#ff6b81"/><path d="M0-64V0" stroke="${INK}" stroke-width="2.5"/>
    <g fill="${INK}"><circle cx="-24" cy="-32" r="6"/><circle cx="-29" cy="-11" r="5"/><circle cx="29" cy="-11" r="5"/></g>
    <g transform="rotate(-24 23 -34)"><rect x="8" y="-40" width="30" height="12" rx="6" fill="#ffe0b8"/><rect x="18" y="-40" width="10" height="12" fill="#f6c78f"/></g>
    <path d="M-10-72q-4-14-14-15M10-72q4-14 14-15" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-24" cy="-87" r="4" fill="${INK}"/><circle cx="24" cy="-87" r="4" fill="${INK}"/>
    <ellipse cx="0" cy="-62" rx="20" ry="15" fill="#fff4e3"/>${face(0, -64, 8)}`,
  rekursion: `${shadow(48)}<g>${nestedHouse(1)}${nestedHouse(0.6)}${nestedHouse(0.36)}${nestedHouse(0.21)}</g>${face(0, -60, 6)}`,
};

export const building = (id) => `<svg class="building" viewBox="-62 -106 124 114" aria-hidden="true">${buildings[id] ?? buildings.grund}</svg>`;
