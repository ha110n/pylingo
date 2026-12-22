// Bygger kartorna: världskartan (hemmet) och vandringsvägen för en stig.
import { building, nature, snake } from "./art.js";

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

const WORLD_HEIGHT = 1560;
const PLACES = {
  grund: [200, 115], bool: [102, 330], while: [298, 405], for: [102, 570], listor: [298, 645], funktioner: [200, 850],
  dict: [104, 1130], fel: [296, 1215], rekursion: [170, 1420],
};

function worldArt() {
  const link = (a, b) => {
    const [[x1, y1], [x2, y2]] = [PLACES[a], PLACES[b]];
    const mid = (y1 + y2) / 2;
    return `M${x1} ${y1}C${x1} ${mid} ${x2} ${mid} ${x2} ${y2}`;
  };
  const p = [["#ff8fa3"], ["#ffd043"], ["#8fb4ff"], ["#fff"]];
  const flowers = [[40, 215], [58, 226], [352, 250], [366, 262], [200, 330], [212, 345], [28, 455], [376, 520], [196, 560], [208, 573], [26, 700], [44, 712], [372, 780], [60, 900], [352, 905], [338, 916]];
  return `
    <rect width="${W}" height="${WORLD_HEIGHT}" fill="#8fdcb0"/>
    <g fill="#a3e5bf"><ellipse cx="60" cy="170" rx="120" ry="60"/><ellipse cx="350" cy="330" rx="120" ry="70"/><ellipse cx="40" cy="520" rx="110" ry="70"/><ellipse cx="350" cy="730" rx="130" ry="80"/><ellipse cx="90" cy="860" rx="120" ry="60"/></g>
    <path d="M0 985q100-34 200 0t200 0V${WORLD_HEIGHT}H0z" fill="#6f63b8"/>
    <g fill="#7d71c6"><ellipse cx="330" cy="1110" rx="110" ry="50"/><ellipse cx="50" cy="1290" rx="110" ry="70"/><ellipse cx="350" cy="1440" rx="110" ry="80"/></g>
    <path d="M0 968q100-34 200 0t200 0v56q-100 34-200 0t-200 0z" fill="#62c4ee"/>
    <path d="M0 960q100-34 200 0t200 0v10q-100 34-200 0t-200 0z" fill="#fbe7bd"/>
    <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M40 992q7-7 14 0t14 0M108 1004q7-7 14 0t14 0M284 1008q7-7 14 0t14 0M340 994q7-7 14 0t14 0"/></g>
    ${road(link("grund", "bool"))}${road(link("grund", "while"))}${road(link("bool", "for"))}${road(link("while", "listor"))}
    ${road(link("for", "funktioner"))}${road(link("listor", "funktioner"))}
    ${road("M200 1040C200 1090 104 1060 104 1130", true)}${road(link("dict", "fel"), true)}${road(link("fel", "rekursion"), true)}
    ${road("M200 850V955")}
    <g><rect x="176" y="950" width="48" height="100" rx="8" fill="#a9744f"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="180" y="${955 + i * 15.5}" width="40" height="12" rx="3" fill="#d9a066"/>`).join("")}</g>
    <g fill="#fff">${[[30, 1080], [370, 1070], [210, 1130], [22, 1240], [200, 1290], [380, 1330], [60, 1400], [300, 1370], [40, 1510], [330, 1530], [250, 1520]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3) * 0.6}" opacity=".8"/>`).join("")}</g>
    ${put("cloud", 66, 60, 1.1)}${put("cloud", 345, 92, 0.9)}
    ${[[30, 190, 1], [368, 205, 1.1], [205, 300, 0.9], [370, 300, 0.8], [22, 400, 0.9], [200, 490, 1], [30, 640, 0.8], [200, 700, 0.9], [374, 860, 1.1], [30, 830, 1], [300, 925, 0.8], [90, 930, 0.9]].map(([x, y, k]) => put("tree", x, y, k)).join("")}
    ${[[60, 200], [340, 222], [186, 420], [376, 415], [26, 560], [212, 640], [60, 780], [340, 850]].map(([x, y]) => put("bush", x, y)).join("")}
    ${[[225, 505], [345, 790], [60, 945]].map(([x, y]) => put("rock", x, y, 0.9)).join("")}
    ${flowers.map(([x, y], i) => put("flower", x, y, 0.9, ...p[i % 4])).join("")}
    ${[[368, 1100, 1], [30, 1060, 0.9], [200, 1215, 0.9], [26, 1330, 1.1], [372, 1370, 1], [60, 1490, 1], [330, 1500, 1.2], [205, 1100, 0.7]].map(([x, y, k]) => put("crystal", x, y, k)).join("")}
    ${[[340, 1090, 0.9], [36, 1215, 1], [376, 1470, 0.9], [22, 1450, 0.8]].map(([x, y, k]) => put("tree", x, y, k, "#9c8cf0", "#8474dc")).join("")}`;
}

// places: { id, title, status, open, done, current, onclick }
export function worldMap(places) {
  const map = canvas(WORLD_HEIGHT, worldArt(), "world");
  const list = document.createElement("ol");
  for (const p of places) {
    const [x, y] = PLACES[p.id];
    const li = document.createElement("li");
    li.style.left = `${(x / W) * 100}%`;
    li.style.top = `${(y / WORLD_HEIGHT) * 100}%`;
    const b = button(`place ${p.open ? "open" : "locked"} ${p.done ? "done" : ""}`, "", p.open, p.onclick);
    const house = span("house", "");
    house.innerHTML = building(p.id) + (p.current ? snake : "");
    b.append(house);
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
      key.append(span("cap", s.look === "done" ? "✓" : s.badge));
      if (s === here) key.insertAdjacentHTML("beforeend", snake);
      const tag = document.createElement("div");
      tag.className = "tag";
      tag.append(span("name", s.title), span("status", s.state));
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
