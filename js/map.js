// Bygger kartorna: världskartan (hemmet) och vandringsvägen för en stig.
import { building, nature, padlock, snake } from "./art.js";

const W = 400;
const put = (kind, x, y, k = 1, ...args) => `<g transform="translate(${x} ${y}) scale(${k})">${nature[kind](...args)}</g>`;

const road = (d, dusk) => `<g fill="none" stroke-linecap="round">
  <path d="${d}" stroke="${dusk ? "#3f3a78" : "#58b98a"}" stroke-width="31"/>
  <path d="${d}" stroke="${dusk ? "#b9aef0" : "#fbe7bd"}" stroke-width="23"/>
  <path d="${d}" stroke="${dusk ? "#8f80dc" : "#e6c587"}" stroke-width="2.6" stroke-dasharray="1 11"/></g>`;

function fromHtml(html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  return t.content.firstElementChild;
}

function canvas(height, art, className = "") {
  const map = document.createElement("div");
  map.className = `map ${className}`;
  map.style.aspectRatio = `${W} / ${height}`;
  map.append(fromHtml(`<svg class="ground" viewBox="0 0 ${W} ${height}" aria-hidden="true">${art}</svg>`));
  return map;
}

function button(className, label, open, onclick) {
  const b = document.createElement("button");
  b.className = className;
  if (label) b.setAttribute("aria-label", label);
  b.disabled = !open;
  b.addEventListener("click", onclick);
  return b;
}

function span(className, content) {
  const s = document.createElement("span");
  s.className = className;
  s.textContent = content;
  return s;
}

// ---------- Världskartan ----------

// Basics ligger i mitten. Basstigarna grenar ut sig runt den, och de avancerade ligger på andra sidan vattnet.
const WORLD_HEIGHT = 1430;
const PLACES = {
  dict: [98, 150], rekursion: [302, 150],
  listor: [95, 440], funktioner: [305, 440],
  grund: [200, 660],
  for: [95, 865], while: [305, 865],
  bool: [200, 1045],
  fel: [200, 1315],
};
// Vägen fram till varje plats. Den ser stängd ut tills platsen är öppen.
const ROADS = {
  listor: "M200 660C200 550 95 570 95 440", funktioner: "M200 660C200 550 305 570 305 440",
  for: "M200 660C200 780 95 750 95 865", while: "M200 660C200 780 305 750 305 865", bool: "M200 660V1045",
  dict: "M95 440C95 340 98 260 98 150", rekursion: "M305 440C305 340 302 260 302 150",
  fel: "M305 865C350 990 350 1090 332 1180C318 1250 200 1220 200 1315",
};
// Smala gångvägar mellan stigar som har nytta av varandra.
const FOOTPATHS = ["M95 440C15 560 15 740 95 865", "M95 440C150 395 250 395 305 440", "M305 865C300 970 270 1010 200 1045"];

const closedRoad = (d) => `<g fill="none" stroke-linecap="round">
  <path d="${d}" stroke="#23315c" stroke-width="25" opacity=".17"/>
  <path d="${d}" stroke="#fff" stroke-width="4" stroke-dasharray="1 13" opacity=".6"/></g>`;

const bridge = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-24" y="-46" width="48" height="92" rx="8" fill="#a9744f"/>${[0, 1, 2, 3, 4].map((i) =>
  `<rect x="-20" y="${-41 + i * 17}" width="40" height="13" rx="3" fill="#d9a066"/>`).join("")}</g>`;

function worldArt(open) {
  const wave = (y, up) => `M0 ${y}q100-34 200 0t200 0V${up ? 0 : WORLD_HEIGHT}H0z`;
  const river = (y) => `<path d="M0 ${y - 32}q100-34 200 0t200 0v64q-100 34-200 0t-200 0z" fill="#62c4ee"/>
    <path d="M20 ${y - 14}q7-7 14 0t14 0M184 ${y + 6}q7-7 14 0t14 0M232 ${y - 12}q7-7 14 0t14 0M364 ${y + 4}q7-7 14 0t14 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  const at = (kind, spots, ...args) => spots.map(([x, y, k = 1]) => put(kind, x, y, k, ...args)).join("");
  const colors = ["#ff8fa3", "#ffd043", "#8fb4ff", "#fff"];
  const flowers = [[184, 505], [218, 512], [128, 610], [272, 622], [352, 560], [368, 572], [128, 735], [274, 742], [24, 905], [38, 917], [170, 850], [232, 838], [112, 985], [60, 1080], [76, 1092], [286, 1100], [172, 372], [230, 366]];
  const stars = [[24, 40], [190, 30], [208, 200], [380, 60], [30, 230], [370, 235], [200, 110], [150, 28], [30, 1250], [90, 1290], [330, 1290], [376, 1340], [60, 1390], [290, 1400], [140, 1400]];
  const dusk = (id) => ["dict", "rekursion", "fel"].includes(id);
  const roads = Object.entries(ROADS).sort(([x], [y]) => open.has(x) - open.has(y)); // Öppna vägar överst.
  return `
    <rect width="${W}" height="${WORLD_HEIGHT}" fill="#8fdcb0"/>
    <g fill="#a3e5bf"><ellipse cx="200" cy="665" rx="165" ry="120"/><ellipse cx="50" cy="450" rx="110" ry="60"/><ellipse cx="370" cy="470" rx="110" ry="70"/><ellipse cx="50" cy="930" rx="110" ry="60"/><ellipse cx="350" cy="980" rx="100" ry="70"/></g>
    <path d="${wave(290, true)}" fill="#6f63b8"/><path d="${wave(1180, false)}" fill="#6f63b8"/>
    <g fill="#7d71c6"><ellipse cx="90" cy="90" rx="120" ry="60"/><ellipse cx="350" cy="180" rx="100" ry="60"/><ellipse cx="200" cy="1340" rx="170" ry="70"/></g>
    <path d="M0 320q100-34 200 0t200 0v14q-100 34-200 0t-200 0z" fill="#fbe7bd"/><path d="M0 1136q100-34 200 0t200 0v14q-100 34-200 0t-200 0z" fill="#fbe7bd"/>
    ${river(290)}${river(1180)}
    <g fill="none" stroke-linecap="round">${FOOTPATHS.map((d) => `<path d="${d}" stroke="#7cc79d" stroke-width="13"/><path d="${d}" stroke="#d8efcb" stroke-width="8"/>`).join("")}</g>
    ${roads.map(([id, d]) => (open.has(id) ? road : closedRoad)(d, dusk(id))).join("")}
    ${bridge(97, 292)}${bridge(303, 292)}${bridge(333, 1176)}
    <g fill="#fff">${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3) * 0.6}" opacity=".85"/>`).join("")}</g>
    <path d="M206 58a17 17 0 1 0 12 27a14 14 0 0 1-12-27z" fill="#ffe588"/>
    ${at("crystal", [[24, 120, 0.9], [200, 250], [376, 130, 0.9], [22, 200, 0.7], [70, 1330, 1.1], [340, 1360, 1.1], [110, 1260, 0.8], [30, 1405, 0.9]])}
    ${at("tree", [[200, 165, 0.8], [378, 225, 0.8], [36, 1300, 0.9], [374, 1290, 0.9], [290, 1410, 0.9]], "#9c8cf0", "#8474dc")}
    ${at("tree", [[200, 490, 1], [70, 655, 0.9], [344, 655, 1.1], [376, 720, 0.8], [24, 400, 0.8], [378, 395, 0.8], [200, 375, 0.8], [30, 1000, 1], [94, 1060, 1.1], [380, 960, 0.8], [270, 1125, 0.8], [386, 1095, 0.8]])}
    ${at("bush", [[372, 620], [84, 715], [150, 960], [60, 1120], [250, 955, 0.9], [382, 1030, 0.8], [318, 720, 0.9]])}
    ${at("rock", [[312, 595, 0.8], [140, 1125, 0.9], [20, 1070, 0.8]])}
    ${put("cloud", 366, 512, 0.7)}${put("cloud", 34, 800, 0.7)}
    ${flowers.map(([x, y], i) => put("flower", x, y, 0.9, colors[i % 4])).join("")}`;
}

// places: { id, title, status, open, done, current, onclick }
export function worldMap(places) {
  const map = canvas(WORLD_HEIGHT, worldArt(new Set(places.filter((p) => p.open).map((p) => p.id))), "world");
  const list = document.createElement("ol");
  for (const p of places) {
    const [x, y] = PLACES[p.id];
    const li = document.createElement("li");
    li.style.left = `${(x / W) * 100}%`;
    li.style.top = `${(y / WORLD_HEIGHT) * 100}%`;
    const b = button(`place ${p.open ? "open" : "locked"} ${p.done ? "done" : ""}`, "", p.open, p.onclick);
    const house = span("house", "");
    house.innerHTML = building(p.id) + (p.current ? snake : "") + (p.open ? "" : padlock);
    b.append(house);
    if (p.current) li.className = "current";
    const tag = span("tag", "");
    tag.append(span("name", p.title), span("status", p.status));
    b.append(tag);
    li.append(b);
    list.append(li);
  }
  map.append(list);
  return map;
}

// ---------- Vandringsvägen ----------

const GROUNDS = {
  bool: ["#8fdcb0", "#a3e5bf"], while: ["#a5dd8f", "#b8e8a4"], for: ["#f3dc9b", "#f9e8b8"],
  listor: ["#9ad9c4", "#b1e6d5"], funktioner: ["#f6c9a8", "#fbdabf"], grund: ["#8fdcb0", "#a3e5bf"],
};

// stops: { title, state, look: done|next|locked, badge, open, onclick, note? } eller { sign }
export function trailMap(id, stops, { dusk = false } = {}) {
  const TOP = 95;
  let y = TOP;
  let left = true;
  const spots = stops.map((s) => {
    if (s.sign) {
      const spot = { ...s, y: y - 30 };
      y += 72;
      return spot;
    }
    const spot = { ...s, y, left, x: left ? 80 : 320 };
    left = !left;
    y += 150;
    return spot;
  });
  const nodes = spots.filter((s) => !s.sign);
  const goalY = y + 35;
  const height = goalY + 95;
  const route = [...nodes, { x: 200, y: goalY }];
  const d = route.map((n, i) => {
    if (!i) return `M${n.x} ${n.y}`;
    const p = route[i - 1];
    const mid = (p.y + n.y) / 2;
    return `C${p.x} ${mid} ${n.x} ${mid} ${n.x} ${n.y}`;
  }).join("");

  const [base, light] = dusk ? ["#6f63b8", "#7d71c6"] : GROUNDS[id] ?? GROUNDS.grund;
  const colors = ["#ff8fa3", "#ffd043", "#8fb4ff", "#fff"];
  const tall = dusk ? ["crystal", "tree"] : ["tree", "bush", "rock"];
  const treeColors = dusk ? ["#9c8cf0", "#8474dc"] : [];
  const scenery = nodes.map((n, i) => {
    const side = (x) => (n.left ? x : W - x);
    const kind = tall[i % tall.length];
    const other = tall[(i + 1) % tall.length];
    return put(kind, side(34), n.y + 112, 1, ...(kind === "tree" ? treeColors : []))
      + put(other, side(368), n.y + 62, 0.9, ...(other === "tree" ? treeColors : []))
      + (dusk ? `<g fill="#fff"><circle cx="${side(150)}" cy="${n.y - 52}" r="2"/><circle cx="${side(60)}" cy="${n.y + 60}" r="1.6"/><circle cx="${side(300)}" cy="${n.y + 62}" r="2.2"/></g>`
        : put("flower", side(62), n.y + 124, 0.9, colors[i % 4]) + put("flower", side(338), n.y + 72, 0.8, colors[(i + 1) % 4]));
  }).join("");
  const hills = nodes.map((n, i) => `<ellipse cx="${n.left ? 330 : 70}" cy="${n.y + 20}" rx="${120 + (i % 3) * 15}" ry="62" fill="${light}"/>`).join("");

  const map = canvas(height, `<rect width="${W}" height="${height}" fill="${base}"/>${hills}${road(d, dusk)}${scenery}`, `trail ${dusk ? "dusk" : ""}`);
  // Ormen står på nästa stopp, eller på det senast klarade om vägen är spärrad.
  const here = nodes.find((n) => n.look === "next") ?? nodes.findLast((n) => n.look === "done");
  const list = document.createElement("ol");
  for (const s of spots) {
    const li = document.createElement("li");
    li.style.top = `${(s.y / height) * 100}%`;
    if (s.sign) {
      li.className = "sign";
      const h2 = document.createElement("h2");
      h2.textContent = s.sign;
      li.append(h2);
    } else {
      li.className = `stop ${s.left ? "" : "right"} ${s.look}`;
      const key = button(`key ${s.look}`, `${s.title}. ${s.state}`, s.open, s.onclick);
      const cap = span("cap", s.look === "done" ? "✓" : s.badge);
      if (s.look === "locked") cap.innerHTML = padlock;
      key.append(cap);
      if (s === here) key.insertAdjacentHTML("beforeend", snake);
      const tag = document.createElement("div");
      tag.className = "tag";
      tag.append(span("name", s.title));
      if (s.look !== "locked") tag.append(span("status", s.state)); // Hänglåset visar att nivån är låst. Skärmläsare får det i knappens namn.
      if (s.note) tag.append(s.note);
      if (s.open) tag.addEventListener("click", s.onclick); // Större klickyta. Tangentbordet använder knappen.
      li.append(key, tag);
    }
    list.append(li);
  }
  map.append(list);
  const goal = document.createElement("div");
  goal.className = "goal";
  goal.style.top = `${(goalY / height) * 100}%`;
  goal.innerHTML = building(id);
  map.append(goal);
  return map;
}
