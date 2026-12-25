// SALTLINE world data: one dry harbor, nine stranded ship-districts you can climb,
// seven lighthouses whose lighting turns the wind, and salt roads between them all.
// The sea left a century ago; the ships stayed and became the city.
export const WORLD = { w: 4600, h: 3200, name: "SALTLINE", subtitle: "the sea left, the ships stayed" };

// Nine ship-districts: each hull is a neighborhood with its own trade, banner color,
// deck houses, market stalls, crane and rigging you climb from the salt flats.
export const NINE_SHIP_DISTRICTS = [
  { id:1, name:"HULLMARKET",   trade:"salt, rope & hot pies", x:1480, y:1420, len:980, wid:330, rot:-0.32, hull:"#7a4a2b", deck:"#a97a4a", roof:"#c8553d", banner:"#ffd166", stalls:7, houses:6 },
  { id:2, name:"GULLSPIRE",    trade:"lookouts & bell-ringers", x:3050, y:980,  len:820, wid:290, rot:0.24,  hull:"#5d6e7e", deck:"#93a5b5", roof:"#e9c46a", banner:"#a8dadc", stalls:3, houses:5 },
  { id:3, name:"KEELWORKS",    trade:"skiffwrights & wheel-smiths", x:760, y:2380, len:900, wid:310, rot:0.5, hull:"#4e4a5a", deck:"#8d8577", roof:"#f4a261", banner:"#ffb4a2", stalls:4, houses:5 },
  { id:4, name:"BRINECHAPEL",  trade:"tide-priests & pearl divers", x:2380, y:620, len:760, wid:270, rot:-0.12, hull:"#31556b", deck:"#7fa3b8", roof:"#e76f51", banner:"#caf0f8", stalls:2, houses:4 },
  { id:5, name:"MASTGARDEN",   trade:"sailcloth orchards", x:3720, y:1900, len:940, wid:320, rot:-0.55, hull:"#5a6b3f", deck:"#9caf6d", roof:"#bc6c25", banner:"#d9ed92", stalls:5, houses:6 },
  { id:6, name:"ANCHORFALL",   trade:"anchor foundry & chain yards", x:1180, y:760, len:780, wid:280, rot:0.38, hull:"#6b3a3a", deck:"#a2675a", roof:"#606c38", banner:"#f2cc8f", stalls:3, houses:4 },
  { id:7, name:"PEARLROW",     trade:"pearl factors & map sellers", x:2680, y:2520, len:880, wid:300, rot:0.16, hull:"#7d5ba6", deck:"#b8a9d9", roof:"#ef476f", banner:"#ffd6ff", stalls:6, houses:5 },
  { id:8, name:"CRANEYARD",    trade:"dock cranes still lifting cargo", x:3980, y:760, len:720, wid:260, rot:0.62, hull:"#8a5a2b", deck:"#c19a5b", roof:"#2a9d8f", banner:"#ffe5b4", stalls:2, houses:3 },
  { id:9, name:"LASTBERTH",    trade:"the oldest hull, harbor bell", x:2050, y:1780, len:700, wid:260, rot:-0.72, hull:"#3d405b", deck:"#8187a8", roof:"#e07a5f", banner:"#f2cc8f", stalls:4, houses:4 },
];

// Seven lighthouses: lighting each one rotates the harbor wind by 51 degrees,
// opening a faster sail-skiff route across a different arm of the salt flats.
export const SEVEN_LIGHTHOUSES = [
  { id:1, name:"Gullspire Light",   x:3380, y:860,  district:2 },
  { id:2, name:"Brinechapel Light", x:2380, y:330,  district:4 },
  { id:3, name:"Anchorfall Light",  x:880,  y:520,  district:6 },
  { id:4, name:"Keelworks Light",   x:480,  y:2620, district:3 },
  { id:5, name:"Pearlrow Light",    x:2920, y:2780, district:7 },
  { id:6, name:"Mastgarden Light",  x:4020, y:2220, district:5 },
  { id:7, name:"Craneyard Light",   x:4280, y:520,  district:8 },
];

// Salt roads: raised causeways that stay dry when the ghost tide floods the flats.
// Route choice is the game: fast low road by skiff, safe high road on foot, or ride the tide.
export const SALT_ROADS = [
  [[2050,2050],[2050,1780],[1800,1560],[1480,1420]],
  [[2050,2050],[2380,1900],[2680,2300],[2680,2520]],
  [[2050,2050],[2500,1500],[3050,1100],[3260,760]],
  [[1480,1420],[1250,1050],[1180,760],[880,520]],
  [[1480,1420],[1100,1900],[760,2380],[480,2620]],
  [[2380,620],[2680,1100],[3050,980],[3720,1500],[3720,1900]],
  [[3720,1900],[4020,2220]],
  [[3050,980],[3600,820],[3980,760],[4280,520]],
  [[2380,620],[2380,330]],
  [[2680,2520],[2920,2780]],
  [[2050,1780],[2380,1100],[2380,620]],
  [[760,2380],[1600,2620],[2680,2520]],
];

export const HARBOR_BELL = { x: 2050, y: 2050, name: "Harbor Bell of Lastberth" };
export const SKIFF_DOCK = { x: 2210, y: 2140, name: "Keelworks skiff dock" };

// Harbor folk who live on the decks: talk to them for route lore, tide warnings
// and which lighthouse the wind favors next. Names, trades and one true sentence each.
export const HARBOR_FOLK = [
  { name:"Mara the rigger", x:1420, y:1360, color:"#c8553d", line:"Rigging's honest, friend. Climb any rope ladder — decks stay dry when the ghost tide comes." },
  { name:"Old Tam, bell-keeper", x:2080, y:2000, color:"#e9c46a", line:"Light all seven, then ring my bell. The harbor will remember the sea kindly." },
  { name:"Ivo the skiffwright", x:2240, y:2100, color:"#2a9d8f", line:"My skiff flies on salt and floats on ghost-water. Board her with E, mind the wind arrow." },
  { name:"Sister Brine", x:2360, y:600, color:"#caf0f8", line:"The tide is not water, child. It is the sea remembering. Walk high, or sail through it." },
  { name:"Pell, pearl factor", x:2640, y:2460, color:"#ef476f", line:"Thirty-six salt pearls glint on the flats. Sprinters get rich; the tide gets the rest." },
  { name:"Captain Yara (retired)", x:3020, y:940, color:"#a8dadc", line:"Gullspire first if the wind is west. Every lit light turns the wind — plan the next leg." },
  { name:"Fen the crane-master", x:3940, y:730, color:"#f4a261", line:"My cranes never stopped lifting. Cargo for ships that will never sail. Habit is a harbor too." },
  { name:"Wren, mast-gardener", x:3680, y:1840, color:"#d9ed92", line:"We grow sailcloth on the masts now. The orchard hums when the tide wall passes." },
];

// Deterministic scatter so every visit, screenshot and save sees the same harbor.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const SALT_PEARLS = (() => {
  const rnd = seededRandom(20261225);
  const pearls = [];
  for (let i = 0; i < 36; i++) {
    pearls.push({ id: i, x: 260 + rnd() * 4080, y: 240 + rnd() * 2720, taken: false });
  }
  return pearls;
})();

export const LANDMARKS = [
  { name:"the Tilted Cathedral Hull", x:1480, y:1180 },
  { name:"Anchorfall's fallen anchor", x:980, y:900 },
  { name:"the Crane That Never Sleeps", x:3980, y:620 },
  { name:"Mastgarden orchard sails", x:3720, y:1660 },
  { name:"Pearlrow counting houses", x:2680, y:2300 },
  { name:"the Harbor Bell", x:2050, y:2050 },
];

export function districtAt(x, y) {
  for (const d of NINE_SHIP_DISTRICTS) {
    const dx = x - d.x, dy = y - d.y;
    const c = Math.cos(-d.rot), s = Math.sin(-d.rot);
    const lx = dx * c - dy * s, ly = dx * s + dy * c;
    if (Math.abs(lx) < d.len / 2 && Math.abs(ly) < d.wid / 2) return d;
  }
  return null;
}

export function nearestLighthouse(x, y, lit) {
  let best = null, bestD = Infinity;
  for (const l of SEVEN_LIGHTHOUSES) {
    if (lit.has(l.id)) continue;
    const d = Math.hypot(l.x - x, l.y - y);
    if (d < bestD) { bestD = d; best = l; }
  }
  return best ? { light: best, dist: bestD } : null;
}
