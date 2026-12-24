const $ = id => document.getElementById(id);
const svg = $("tree");
const styles = { classic:["#1f7a3d","#27924a"], snowy:["#5d8f86","#dceff0"], pink:["#c94f7c","#f28fb1"], gold:["#a87b12","#e0b13a"], white:["#a9bccb","#cfdde8"], blue:["#2b3f8f","#4560c0"] };
const colours = { Red:"#e11d2e", Gold:"#e9b429", Blue:"#2563eb", Green:"#16a34a", Silver:"#cbd5e1", Purple:"#8b3fd9", Pink:"#ec4899", Orange:"#f97316" };
const rainbow = Object.values(colours);
const palettes = { multi:["#ff4d4d","#ffd54a","#4ade80","#4cc9f0"] };
const choice = (label, type, c, mode) => ({ label, type, c, mode });
const sections = {
  "Ornaments": [choice("Rainbow mix","ornament","rainbow"), ...Object.entries(colours).map(([n, c]) => choice(n,"ornament",c)), choice("Custom","ornament","custom")],
  "Classics": [choice("Candy cane","cane","#d62839"), choice("Mint cane","cane","#16a34a"), choice("Bell","bell","#e9b429"), choice("Star","star","#ffd54a"), choice("Bow","ribbon","#e11d2e"), choice("Snowflake","snowflake","#fff"), choice("Heart","heart","#e11d2e")],
  "Santa & snow friends": [choice("Santa","santa","#d62839"), choice("Angel","angel","#fff"), choice("Turtledove","dove","#fff"), choice("Sock","sock","#d62839")],
  "Presents": ["Red","Green","Blue","Gold","Purple"].map(n => choice(n,"gift",colours[n])),
  "Lights": [choice("Multicolour","string","#ff4d4d","multi"), choice("Same colour","string","custom","chosen"), choice("Single bulb","light","custom")],
  "Tree": Object.entries({ classic:"Classic green", snowy:"Snowy", pink:"Candy pink", gold:"Golden", white:"White frost", blue:"Midnight blue" }).map(([k, n]) => choice(n,"tree",styles[k][1],k))
};
let selected = sections.Ornaments[1], treeStyle = "classic", custom = "#00c2c7", turn = 0;
let items = [], lightsOn = true, start = null, past = [], drag = null;
const save = () => past.push(JSON.stringify(items));
const colourOf = ch => ch.c === "rainbow" ? rainbow[turn++ % rainbow.length] : ch.c === "custom" ? custom : ch.c;

function preview(ch) {
  if (ch.type === "tree") return `<polygon points="0,-18 18,16 -18,16" fill="${ch.c}"/>`;
  const c = ch.c === "rainbow" ? "url(#rb)" : ch.c === "custom" ? custom : ch.c;
  const item = ch.type === "string" ? { type:"string", x:-18, y:-10, dx:36, dy:0, c, mode:ch.mode } : { type:ch.type, x:0, y:0, c };
  const defs = ch.c === "rainbow" ? `<defs><linearGradient id="rb"><stop stop-color="#e11d2e"/><stop offset=".5" stop-color="#e9b429"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>` : "";
  return defs + shape(item, "p").replace("data-i", "data-p");
}

function showSection(name) {
  start = null;
  [...$("tabs").children].forEach(b => b.classList.toggle("active", b.textContent === name));
  $("choices").innerHTML = "";
  for (const ch of sections[name]) {
    const b = document.createElement("button");
    b.innerHTML = `<svg viewBox="-22 -22 44 44">${preview(ch)}</svg>${ch.label}`;
    b.className = (ch.type === "tree" ? ch.mode === treeStyle : ch === selected) ? "active" : "";
    b.onclick = () => {
      if (ch.type === "tree") treeStyle = ch.mode; else selected = ch;
      showSection(name);
    };
    $("choices").appendChild(b);
  }
  if (sections[name].some(ch => ch.c === "custom")) {
    const label = document.createElement("label");
    label.innerHTML = `<input type="color" value="${custom}">Pick colour`;
    label.firstChild.onchange = e => {
      custom = e.target.value;
      if (selected.c !== "custom") selected = sections[name].find(ch => ch.c === "custom");
      showSection(name);
    };
    $("choices").appendChild(label);
  }
  draw();
}

function shape({type, x, y, c, dx, dy, mode}, i) {
  const art = {
    heart: `<path d="M0 13C-22-2-10-18 0-6C10-18 22-2 0 13Z" fill="${c}"/>`,
    santa: `<circle r="9" fill="#ffe0c2"/><path d="M-11 0Q-10 20 0 18Q10 20 11 0Q0 8-11 0Z" fill="#fff"/><path d="M-10-6Q0-24 14-8L9-6Z" fill="${c}"/><rect x="-11" y="-9" width="22" height="5" rx="2" fill="#fff"/><circle cx="14" cy="-8" r="3" fill="#fff"/><circle cx="-3" r="1.3"/><circle cx="3" r="1.3"/>`,
    sock: `<path d="M-6-14H6V4L16 9Q18 17 9 16L-6 10Z" fill="${c}"/><rect x="-8" y="-17" width="16" height="7" rx="2" fill="#fff"/>`,
    snowflake: `<circle r="14" fill="transparent"/><path d="M0-14V14M-12-7L12 7M-12 7L12-7M-4-12L0-8L4-12M-4 12L0 8L4 12" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
    ornament: `<circle r="11" fill="${c}"/><rect x="-3" y="-15" width="6" height="5" fill="#ddd"/><circle cx="-4" cy="-4" r="3" fill="#fff8"/>`,
    star: `<polygon points="0,-16 4,-5 15,-5 6,3 9,14 0,7 -9,14 -6,3 -15,-5 -4,-5" fill="${c}"/>`,
    bell: `<path d="M-12 9Q-7 5-7-3Q-7-13 0-13Q7-13 7-3Q7 5 12 9Z" fill="${c}"/><circle cy="12" r="4" fill="${c}"/>`,
    ribbon: `<path d="M0 0L-15-9V9ZM0 0L15-9V9ZM0 0L-9 17L-3 15ZM0 0L9 17L3 15Z" fill="${c}"/><circle r="4" fill="#fff"/>`,
    gift: `<rect x="-14" y="-10" width="28" height="24" fill="${c}"/><rect x="-3" y="-10" width="6" height="24" fill="#ffd54a"/><path d="M0-10Q-13-23-10-10ZM0-10Q13-23 10-10Z" fill="#ffd54a"/>`,
    cane: `<path d="M5 18V-7A7 7 0 0 0-9-7V-3" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M5 18V-7A7 7 0 0 0-9-7V-3" fill="none" stroke="${c}" stroke-width="6" stroke-dasharray="5 5"/>`,
    dove: `<path d="M-18 2L-9 0Q-4-2-2-4L-8-17Q4-13 6-3Q8-9 13-7L18-4L13-3Q11 8 0 8Q-8 8-18 2Z" fill="#fff"/><circle cx="12" cy="-4" r="1.2" fill="#333"/>`,
    angel: `<path d="M-3-4Q-20-14-17 6Q-9 5-3 2ZM3-4Q20-14 17 6Q9 5 3 2Z" fill="#eef4ff"/><path d="M0-6L11 17H-11Z" fill="#fff"/><circle cy="-9" r="5" fill="#ffe0c2"/><ellipse cy="-17" rx="6" ry="2" fill="none" stroke="#ffd54a" stroke-width="2"/>`,
    light: `<circle r="6" fill="${lightsOn ? c : "#555"}" class="light ${lightsOn ? "on" : ""}"/>`
  };
  if (type === "string") {
    art.string = `<path d="M0 0Q${dx / 2} ${dy / 2 + 30} ${dx} ${dy}" fill="none" stroke="#222" stroke-width="2"/>`;
    const count = Math.max(2, Math.round(Math.hypot(dx, dy) / 28));
    for (let n = 0; n <= count; n++) {
      const t = n / count;
      art.string += `<circle cx="${dx * t}" cy="${dy * t + 60 * t * (1 - t)}" r="5" fill="${lightsOn ? (palettes[mode]?.[n % palettes[mode].length] || c) : "#555"}" class="light ${lightsOn ? "on" : ""}" style="animation-delay:${(n % 4) / 4}s"/>`;
    }
  }
  return `<g data-i="${i}" transform="translate(${x} ${y})">${art[type]}</g>`;
}

function draw() {
  const [dark, light] = styles[treeStyle];
  svg.innerHTML = `
    <rect x="175" y="380" width="50" height="60" fill="#7a4a21"/>
    <polygon points="200,170 370,395 30,395" fill="${dark}"/>
    <polygon points="200,100 335,300 65,300" fill="${light}"/>
    <polygon points="200,35 295,200 105,200" fill="${dark}"/>
    ${items.map(shape).join("")}
    ${start ? `<circle cx="${start.x}" cy="${start.y}" r="6" fill="none" stroke="#fff" stroke-width="2"/>` : ""}`;
}

const point = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());

svg.onpointerdown = e => {
  const hit = e.target.closest("g[data-i]");
  drag = { from:point(e), i:hit ? Number(hit.dataset.i) : null, onTree:e.target.tagName === "polygon", moved:false };
  if (hit) drag.orig = { ...items[drag.i] };
  svg.setPointerCapture(e.pointerId);
};

svg.onpointermove = e => {
  if (!drag || drag.i === null) return;
  const p = point(e), mx = p.x - drag.from.x, my = p.y - drag.from.y;
  if (!drag.moved && Math.hypot(mx, my) < 6) return;
  if (!drag.moved) save();
  drag.moved = true;
  items[drag.i].x = drag.orig.x + mx;
  items[drag.i].y = drag.orig.y + my;
  draw();
};

svg.onpointerup = () => {
  if (!drag) return;
  const { from:p, i, onTree, moved } = drag;
  drag = null;
  if (moved) return;
    if (i !== null && !start) {
    save();
    items.splice(i, 1);
  } else if (selected.type === "string") {
    if (!start) start = { x:p.x, y:p.y };
    else {
      save();
      items.push({ type:"string", x:start.x, y:start.y, dx:p.x - start.x, dy:p.y - start.y, c:colourOf(selected), mode:selected.mode });
      start = null;
    }
  } else if (onTree || selected.type === "gift") {
    save();
    items.push({ type:selected.type, x:p.x, y:p.y, c:colourOf(selected) });
  }
  draw();
};
svg.onpointercancel = () => drag = null;

$("lights").onclick = () => { lightsOn = !lightsOn; $("lights").textContent = "Lights: " + (lightsOn ? "On" : "Off"); draw(); };
$("undo").onclick = () => { if (past.length) items = JSON.parse(past.pop()); start = null; draw(); };
$("clear").onclick = () => { save(); items = []; start = null; draw(); };

$("random").onclick = () => {
  const all = Object.values(sections).flat().filter(ch => !["tree","string"].includes(ch.type));
  save();
  start = null;
  items = [];
  for (let n = 0; n < 35; n++) {
    const ch = all[Math.floor(Math.random() * all.length)];
    const gift = ch.type === "gift";
    const y = gift ? 425 : 90 + Math.random() * 290;
    const half = gift ? 170 : (y - 35) * 0.4;
    items.push({ type:ch.type, x:200 + (Math.random() * 2 - 1) * half, y, c:colourOf(ch) });
  }
  items.push({ type:"star", x:200, y:35, c:"#ffd54a" });
  draw();
};

for (let n = 0; n < 40; n++) {
  const f = document.createElement("span");
  f.className = "flake";
  f.textContent = "❄";
  f.style.left = Math.random() * 100 + "vw";
  f.style.animationDuration = 6 + Math.random() * 8 + "s";
  f.style.animationDelay = -Math.random() * 10 + "s";
  document.body.appendChild(f);
}
$("snow").onclick = () => {
  const flakes = [...document.querySelectorAll(".flake")];
  const show = flakes[0].hidden;
  flakes.forEach(f => f.hidden = !show);
  $("snow").textContent = "Snow: " + (show ? "On" : "Off");
};

$("save").onclick = () => {
  const copy = svg.cloneNode(true);
  copy.setAttribute("width", 800);
  copy.setAttribute("height", 920);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800; canvas.height = 920;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#102c52";
    ctx.fillRect(0, 0, 800, 920);
    ctx.drawImage(img, 0, 0);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "my-christmas-tree.png";
    link.click();
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
};

for (const name of Object.keys(sections)) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = () => showSection(name);
  $("tabs").appendChild(b);
}
showSection("Ornaments");