// Rendering the dry harbor at golden hour: cracked salt flats, raised causeways,
// nine tilted hull-districts with deck towns, a luminous ghost-tide wall, and
// lighthouse beams — flat-shaded, high contrast, readable at contact-sheet size.
import { WORLD, NINE_SHIP_DISTRICTS, SEVEN_LIGHTHOUSES, SALT_ROADS, HARBOR_FOLK, SALT_PEARLS, seededRandom } from "./world-data.js";

export function makeProjector(state, W, H) {
  const z = state.camera.zoom;
  return (wx, wy, elev = 0) => [
    W / 2 + (wx - state.camera.x) * z,
    H / 2 + (wy - state.camera.y) * z * 0.88 - elev * z,
  ];
}

export function drawWorld(ctx, state, W, H) {
  const P = makeProjector(state, W, H);
  const z = state.camera.zoom;
  drawSaltFlats(ctx, state, W, H, P);
  drawGhostWater(ctx, state, W, H, P);
  drawSaltRoads(ctx, state, P, z);
  drawPearls(ctx, state, P, z);
  const sorted = [...NINE_SHIP_DISTRICTS].sort((a, b) => a.y - b.y);
  for (const d of sorted) drawShipDistrict(ctx, state, d, P, z);
  for (const l of SEVEN_LIGHTHOUSES) drawLighthouse(ctx, state, l, P, z);
  drawHarborBell(ctx, state, P, z);
  const actors = [
    ...HARBOR_FOLK.map((n) => ({ y: n.y, draw: () => drawHarborFolk(ctx, state, n, P, z) })),
    { y: state.skiff.y + 4, draw: () => drawSailSkiff(ctx, state, P, z) },
    { y: state.player.y + 8, draw: () => { if (!state.player.sailing) drawRunner(ctx, state, P, z); } },
  ].sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();
  drawGhostTideWall(ctx, state, W, H, P);
  drawObjectiveMarker(ctx, state, P, z);
  drawGoldenHour(ctx, W, H);
}

let cachedGround = null, cachedGolden = null;
function drawSaltFlats(ctx, state, W, H, P) {
  if (!cachedGround || cachedGround.h !== H) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#f4e7c8"); grad.addColorStop(0.45, "#ecd9ae"); grad.addColorStop(1, "#dec08c");
    cachedGround = { h: H, grad };
  }
  ctx.fillStyle = cachedGround.grad; ctx.fillRect(0, 0, W, H);
  // distant horizon: far stranded hulls and the low sun, landmarks pulling you north
  const horizonY = Math.max(-140, H / 2 + (0 - state.camera.y) * state.camera.zoom * 0.88 - 60);
  if (horizonY > -130) {
    const sky = ctx.createLinearGradient(0, 0, 0, Math.max(1, horizonY + 130));
    sky.addColorStop(0, "#2b4a63"); sky.addColorStop(0.55, "#d97742"); sky.addColorStop(1, "#f6c177");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizonY + 130);
    ctx.fillStyle = "rgba(255,236,180,0.95)";
    ctx.beginPath(); ctx.arc(W * 0.78, Math.max(46, horizonY + 30), 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(23,48,63,0.85)";
    for (const [fx, fh] of [[0.08, 90], [0.3, 130], [0.55, 80], [0.92, 115]]) {
      const bx = W * fx, by = horizonY + 128;
      ctx.beginPath(); ctx.moveTo(bx - 90, by); ctx.lineTo(bx + 95, by); ctx.lineTo(bx + 55, by - 26); ctx.lineTo(bx - 55, by - 26); ctx.closePath(); ctx.fill();
      ctx.fillRect(bx - 3, by - fh, 6, fh - 20);
      ctx.beginPath(); ctx.moveTo(bx + 4, by - fh); ctx.lineTo(bx + 52, by - 34); ctx.lineTo(bx + 4, by - 34); ctx.closePath(); ctx.fill();
    }
  }
  // cracked salt polygons, deterministic per tile so the flats feel surveyed, not noise
  const tile = 340;
  const x0 = Math.floor((state.camera.x - W / (2 * state.camera.zoom) - tile) / tile) * tile;
  const x1 = state.camera.x + W / (2 * state.camera.zoom) + tile;
  const y0 = Math.floor((state.camera.y - H / (2 * state.camera.zoom) - tile) / tile) * tile;
  const y1 = state.camera.y + H / (2 * state.camera.zoom) + tile;
  for (let tx = x0; tx < x1; tx += tile) {
    for (let ty = y0; ty < y1; ty += tile) {
      const rnd = seededRandom((tx * 73856093) ^ (ty * 19349663) ^ 20261225);
      const [cx, cy] = P(tx + tile / 2, ty + tile / 2);
      const r = tile * state.camera.zoom * (0.42 + rnd() * 0.2);
      ctx.fillStyle = rnd() > 0.5 ? "rgba(255,244,214,0.20)" : "rgba(146,96,44,0.13)";
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + rnd() * 0.5;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 0.62;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(122,74,43,0.17)"; ctx.lineWidth = 1.4; ctx.stroke();
      if (rnd() > 0.55) { // salt sparkle
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        const sx = cx + (rnd() - 0.5) * r, sy = cy + (rnd() - 0.5) * r * 0.6;
        ctx.fillRect(sx - 1, sy - 5, 2, 10); ctx.fillRect(sx - 5, sy - 1, 10, 2);
      }
    }
  }
  // world edge: the old shoreline cliffs
  ctx.strokeStyle = "rgba(62,39,35,0.8)"; ctx.lineWidth = 10;
  const [ex1, ey1] = P(0, 0), [ex2, ey2] = P(WORLD.w, WORLD.h);
  ctx.strokeRect(ex1, ey1, ex2 - ex1, ey2 - ey1);
}

function drawGhostWater(ctx, state, W, H, P) {
  if (state.tide.phase === "coming") return;
  const [fx] = P(state.tide.floodX, state.camera.y);
  const [bx] = P(state.tide.floodX - 1900, state.camera.y);
  const grad = ctx.createLinearGradient(bx, 0, fx, 0);
  grad.addColorStop(0, "rgba(8,74,140,0)");
  grad.addColorStop(0.55, "rgba(3,90,160,0.62)");
  grad.addColorStop(1, "rgba(6,140,200,0.82)");
  ctx.fillStyle = grad;
  ctx.fillRect(Math.max(0, bx), 0, Math.min(W, fx) - Math.max(0, bx), H);
  ctx.strokeStyle = "rgba(207,250,254,0.5)"; ctx.lineWidth = 2;
  const t = performance.now() / 700;
  for (let i = 0; i < 26; i++) {
    const yy = ((i * 173 + t * 40) % (H + 80)) - 40;
    const xx = bx + ((i * 331) % Math.max(60, fx - bx));
    if (xx < 0 || xx > W) continue;
    ctx.beginPath(); ctx.arc(xx, yy, 16 + (i % 4) * 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
}

function drawSaltRoads(ctx, state, P, z) {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const road of SALT_ROADS) {
    const xs = road.map((p) => p[0]), ys = road.map((p) => p[1]);
    const view = 1500 / z;
    if (Math.max(...xs) < state.camera.x - view || Math.min(...xs) > state.camera.x + view ||
        Math.max(...ys) < state.camera.y - view || Math.min(...ys) > state.camera.y + view) continue;
    for (const [width, color] of [[64, "rgba(90,58,32,0.55)"], [50, "#b98a52"], [38, "#d9b078"]]) {
      ctx.strokeStyle = color; ctx.lineWidth = width * z;
      ctx.beginPath();
      road.forEach(([wx, wy], i) => { const [px, py] = P(wx, wy); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,240,200,0.75)"; ctx.lineWidth = Math.max(2, 5 * z);
    ctx.setLineDash([16 * z, 22 * z]);
    ctx.beginPath();
    road.forEach(([wx, wy], i) => { const [px, py] = P(wx, wy); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  // route to objective: bright dotted gold over the world itself
  if (state.objective) {
    const [x1, y1] = P(state.player.x, state.player.y, state.player.elevation);
    const [x2, y2] = P(state.objective.x, state.objective.y, 60);
    ctx.setLineDash([2, 15]); ctx.lineCap = "round";
    ctx.lineDashOffset = -(performance.now() / 55) % 17;
    for (const [width, color] of [[11, "rgba(120,53,15,0.55)"], [6, "rgba(255,209,102,0.98)"]]) {
      ctx.strokeStyle = color; ctx.lineWidth = Math.max(3, width * z);
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 90 * z, x2, y2); ctx.stroke();
    }
    ctx.setLineDash([]);
  }
}

function drawPearls(ctx, state, P, z) {
  for (const pearl of SALT_PEARLS) {
    if (pearl.taken) continue;
    const [px, py] = P(pearl.x, pearl.y);
    if (px < -30 || py < -30 || px > innerWidth + 30 || py > innerHeight + 30) continue;
    const bob = Math.sin(performance.now() / 420 + pearl.id) * 4 * z;
    ctx.fillStyle = "rgba(255,209,102,0.35)";
    ctx.beginPath(); ctx.arc(px, py + bob, 15 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff7d6"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px, py + bob, 7 * z, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

// One stranded hull = one district: tilted hull, deck town, market awnings,
// mast and sail, dock crane, glowing portholes and its name painted on the bow.
function drawShipDistrict(ctx, state, d, P, z) {
  const [cx, cy] = P(d.x, d.y);
  const L = d.len * z, Wd = d.wid * z;
  if (cx < -L || cy < -L || cx > innerWidth + L || cy > innerHeight + L) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(d.rot);
  // long golden-hour shadow
  ctx.fillStyle = "rgba(62,39,35,0.34)";
  ctx.beginPath(); ctx.ellipse(L * 0.1, Wd * 0.42, L * 0.54, Wd * 0.34, 0.06, 0, Math.PI * 2); ctx.fill();
  // hull: pointed bow, squared stern, raised rim
  const hullPath = () => {
    ctx.beginPath();
    ctx.moveTo(-L / 2, -Wd * 0.34);
    ctx.quadraticCurveTo(-L * 0.1, -Wd * 0.58, L * 0.34, -Wd * 0.4);
    ctx.quadraticCurveTo(L * 0.56, -Wd * 0.12, L / 2, Wd * 0.08);
    ctx.quadraticCurveTo(L * 0.3, Wd * 0.46, -L * 0.12, Wd * 0.52);
    ctx.quadraticCurveTo(-L * 0.44, Wd * 0.5, -L / 2, Wd * 0.3);
    ctx.closePath();
  };
  // hull side wall below the deck line: elevation you can see, not a flat oval
  ctx.save(); ctx.translate(0, 40 * z); hullPath();
  ctx.fillStyle = "rgba(43,28,18,0.92)"; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(0, 22 * z); hullPath();
  ctx.fillStyle = d.hull; ctx.fill(); ctx.restore();
  hullPath(); ctx.fillStyle = d.hull; ctx.fill();
  ctx.strokeStyle = "rgba(30,20,16,0.85)"; ctx.lineWidth = Math.max(2, 6 * z); ctx.stroke();
  // raised prow and stern castle: a stranded ship, not an island
  ctx.fillStyle = d.hull; ctx.strokeStyle = "rgba(30,20,16,0.85)"; ctx.lineWidth = Math.max(2, 4 * z);
  ctx.beginPath(); ctx.moveTo(L * 0.34, -Wd * 0.34); ctx.lineTo(L * 0.58, -Wd * 0.52); ctx.lineTo(L * 0.5, Wd * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f3e2b8";
  ctx.fillRect(-L * 0.5, -Wd * 0.62, L * 0.17, Wd * 0.62);
  ctx.strokeRect(-L * 0.5, -Wd * 0.62, L * 0.17, Wd * 0.62);
  ctx.fillStyle = d.roof;
  ctx.beginPath(); ctx.moveTo(-L * 0.53, -Wd * 0.6); ctx.lineTo(-L * 0.415, -Wd * 0.92); ctx.lineTo(-L * 0.3, -Wd * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(-L * 0.465, -Wd * 0.48, L * 0.035, Wd * 0.16);
  ctx.fillRect(-L * 0.405, -Wd * 0.48, L * 0.035, Wd * 0.16);
  ctx.fillRect(-L * 0.465, -Wd * 0.22, L * 0.035, Wd * 0.16);
  // hull planking + portholes with lamplight
  ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = Math.max(1, 3 * z);
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(-L * 0.42, i * Wd * 0.11); ctx.lineTo(L * 0.42, i * Wd * 0.11 + Wd * 0.04); ctx.stroke(); }
  for (let i = 0; i < 9; i++) {
    const px = -L * 0.4 + i * L * 0.1, py = Wd * 0.33;
    ctx.fillStyle = i % 3 ? "#ffd166" : "#a5f3fc";
    ctx.beginPath(); ctx.arc(px, py, Math.max(2.5, 7 * z), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2b1c12"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  // deck
  ctx.save(); ctx.translate(0, -16 * z); ctx.scale(0.9, 0.78); hullPath(); ctx.fillStyle = d.deck; ctx.fill(); ctx.restore();
  ctx.strokeStyle = "rgba(255,240,200,0.5)"; ctx.lineWidth = Math.max(1.5, 4 * z);
  ctx.save(); ctx.translate(0, -16 * z); ctx.scale(0.9, 0.78); hullPath(); ctx.stroke(); ctx.restore();
  // deck houses with lit windows
  const rnd = seededRandom(d.id * 977 + 13);
  for (let i = 0; i < d.houses; i++) {
    const hx = -L * 0.36 + (i / Math.max(1, d.houses - 1)) * L * 0.66 + (rnd() - 0.5) * 30 * z;
    const hy = -Wd * 0.16 + (rnd() - 0.5) * Wd * 0.3;
    const hw = (64 + rnd() * 46) * z, hh = (48 + rnd() * 30) * z;
    ctx.fillStyle = "rgba(62,39,35,0.35)"; ctx.fillRect(hx - hw / 2 + 8 * z, hy - hh / 2 + 10 * z, hw, hh);
    ctx.fillStyle = i % 2 ? "#f3e2b8" : "#e8d5a8"; ctx.fillRect(hx - hw / 2, hy - hh / 2, hw, hh);
    ctx.fillStyle = d.roof;
    ctx.beginPath(); ctx.moveTo(hx - hw * 0.62, hy - hh * 0.32); ctx.lineTo(hx, hy - hh * 0.95); ctx.lineTo(hx + hw * 0.62, hy - hh * 0.32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(hx - hw * 0.28, hy - hh * 0.08, hw * 0.18, hh * 0.26);
    ctx.fillRect(hx + hw * 0.12, hy - hh * 0.08, hw * 0.18, hh * 0.26);
  }
  // market stalls: striped awnings along the deck edge
  for (let i = 0; i < d.stalls; i++) {
    const sx = -L * 0.38 + (i / Math.max(1, d.stalls - 1 || 1)) * L * 0.72;
    const sy = Wd * 0.24;
    const sw = 58 * z, sh = 34 * z;
    ctx.fillStyle = "#7a4a2b"; ctx.fillRect(sx - sw / 2, sy, sw, sh * 0.7);
    for (let s = 0; s < 5; s++) {
      ctx.fillStyle = s % 2 ? "#fff7d6" : d.roof;
      ctx.beginPath();
      ctx.moveTo(sx - sw / 2 + s * sw / 5, sy + 4 * z);
      ctx.lineTo(sx - sw / 2 + (s + 0.5) * sw / 5, sy - sh * 0.55);
      ctx.lineTo(sx - sw / 2 + (s + 1) * sw / 5, sy + 4 * z);
      ctx.closePath(); ctx.fill();
    }
  }
  // mast, sail, rigging — the ladder you climb
  const mastX = L * 0.08, mastTop = -Wd * 2.05;
  ctx.strokeStyle = "rgba(43,28,18,0.75)"; ctx.lineWidth = Math.max(1.2, 2.4 * z);
  for (const [rx, ry] of [[-L * 0.44, Wd * 0.2], [L * 0.46, Wd * 0.05], [-L * 0.2, Wd * 0.42], [L * 0.34, Wd * 0.4]]) {
    ctx.beginPath(); ctx.moveTo(mastX, mastTop + 20 * z); ctx.lineTo(rx, ry); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,247,214,0.94)";
  ctx.beginPath(); ctx.moveTo(mastX + 6 * z, mastTop + 26 * z);
  ctx.quadraticCurveTo(mastX + L * 0.32, mastTop + Wd * 0.95, mastX + 8 * z, -Wd * 0.18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(122,74,43,0.8)"; ctx.lineWidth = Math.max(1.5, 3 * z); ctx.stroke();
  ctx.fillStyle = d.banner;
  ctx.beginPath(); ctx.moveTo(mastX, mastTop); ctx.lineTo(mastX + 74 * z, mastTop + 17 * z); ctx.lineTo(mastX, mastTop + 34 * z); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = Math.max(3, 9 * z); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(mastX, Wd * 0.1); ctx.lineTo(mastX, mastTop); ctx.stroke();
  // dock crane still lifting a crate
  if (d.id === 8 || d.id === 1 || d.id === 6) {
    const crx = -L * 0.34, cry = -Wd * 0.3, crh = Wd * 1.15;
    ctx.strokeStyle = "#374151"; ctx.lineWidth = Math.max(3, 8 * z);
    ctx.beginPath(); ctx.moveTo(crx, cry); ctx.lineTo(crx, cry - crh); ctx.lineTo(crx + L * 0.3, cry - crh * 0.92); ctx.stroke();
    ctx.lineWidth = Math.max(1.5, 3 * z);
    ctx.beginPath(); ctx.moveTo(crx + L * 0.26, cry - crh * 0.93); ctx.lineTo(crx + L * 0.26, cry - crh * 0.45); ctx.stroke();
    ctx.fillStyle = "#b45309"; ctx.fillRect(crx + L * 0.26 - 24 * z, cry - crh * 0.45, 48 * z, 40 * z);
    ctx.strokeStyle = "#78350f"; ctx.strokeRect(crx + L * 0.26 - 24 * z, cry - crh * 0.45, 48 * z, 40 * z);
  }
  // rope ladder from salt to deck: the climb, visible in the photograph
  const ladX = -L * 0.16, ladTop = Wd * 0.3, ladBot = Wd * 0.95;
  ctx.strokeStyle = "#fff7d6"; ctx.lineWidth = Math.max(2, 4.5 * z); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ladX - 17 * z, ladTop); ctx.lineTo(ladX - 24 * z, ladBot);
  ctx.moveTo(ladX + 17 * z, ladTop); ctx.lineTo(ladX + 24 * z, ladBot); ctx.stroke();
  ctx.strokeStyle = "#7a4a2b"; ctx.lineWidth = Math.max(2, 5 * z);
  for (let i = 0; i <= 6; i++) {
    const yy = ladTop + (ladBot - ladTop) * (i / 6);
    const spread = (17 + i * 1.2) * z;
    ctx.beginPath(); ctx.moveTo(ladX - spread, yy); ctx.lineTo(ladX + spread, yy); ctx.stroke();
  }
  // district name painted on the hull — landmarks must read at a glance
  ctx.fillStyle = d.banner;
  ctx.font = `700 ${Math.max(15, 44 * z)}px Georgia,serif`;
  ctx.textAlign = "center";
  ctx.strokeStyle = "rgba(20,14,10,0.85)"; ctx.lineWidth = Math.max(2, 6 * z);
  const label = `${d.id} · ${d.name}`;
  ctx.strokeText(label, -L * 0.05, Wd * 0.44);
  ctx.fillText(label, -L * 0.05, Wd * 0.44);
  ctx.restore();
}

function drawLighthouse(ctx, state, l, P, z) {
  const [x, y] = P(l.x, l.y);
  if (x < -260 || y < -340 || x > innerWidth + 260 || y > innerHeight + 200) return;
  const lit = state.quest.lit.has(l.id);
  const h = 250 * z, w = 58 * z;
  ctx.fillStyle = "rgba(62,39,35,0.35)";
  ctx.beginPath(); ctx.ellipse(x + 40 * z, y + 16 * z, 95 * z, 26 * z, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8d8577";
  ctx.beginPath(); ctx.ellipse(x, y + 8 * z, 82 * z, 30 * z, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const yy = y - (h / 5) * i, ww = w * (1 - i * 0.11);
    ctx.fillStyle = i % 2 ? "#f8fafc" : "#c0392b";
    ctx.beginPath();
    ctx.moveTo(x - ww / 2, yy); ctx.lineTo(x + ww / 2, yy);
    ctx.lineTo(x + ww * 0.44, yy - h / 5); ctx.lineTo(x - ww * 0.44, yy - h / 5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(30,20,16,0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
  }
  const lampY = y - h - 18 * z;
  if (lit) {
    const a = performance.now() / 2600 + l.id * 1.7;
    const grad = ctx.createRadialGradient(x, lampY, 4, x, lampY, 340 * z);
    grad.addColorStop(0, "rgba(255,209,102,0.55)"); grad.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, lampY, 340 * z, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,236,170,0.5)";
    ctx.beginPath(); ctx.moveTo(x, lampY);
    ctx.lineTo(x + Math.cos(a) * 620 * z, lampY + Math.sin(a) * 150 * z - 46 * z);
    ctx.lineTo(x + Math.cos(a) * 620 * z, lampY + Math.sin(a) * 150 * z + 46 * z);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#17303f"; ctx.fillRect(x - 30 * z, lampY - 16 * z, 60 * z, 14 * z);
  ctx.fillStyle = lit ? "#ffd166" : "#94a3b8";
  ctx.beginPath(); ctx.arc(x, lampY + 8 * z, 17 * z, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#17303f"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath(); ctx.moveTo(x - 34 * z, lampY - 16 * z); ctx.lineTo(x, lampY - 52 * z); ctx.lineTo(x + 34 * z, lampY - 16 * z); ctx.closePath(); ctx.fill();
  ctx.font = `700 ${Math.max(12, 25 * z)}px Georgia,serif`; ctx.textAlign = "center";
  ctx.strokeStyle = "rgba(20,14,10,0.85)"; ctx.lineWidth = 4;
  ctx.strokeText(l.name.toUpperCase(), x, y + 52 * z);
  ctx.fillStyle = lit ? "#ffd166" : "#fff7d6";
  ctx.fillText(l.name.toUpperCase(), x, y + 52 * z);
}

function drawHarborBell(ctx, state, P, z) {
  const [x, y] = P(2050, 2050);
  if (x < -200 || y < -300 || x > innerWidth + 200 || y > innerHeight + 200) return;
  ctx.fillStyle = "rgba(62,39,35,0.35)";
  ctx.beginPath(); ctx.ellipse(x + 26 * z, y + 14 * z, 80 * z, 22 * z, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = Math.max(4, 13 * z); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 62 * z, y); ctx.lineTo(x - 40 * z, y - 190 * z);
  ctx.moveTo(x + 62 * z, y); ctx.lineTo(x + 40 * z, y - 190 * z);
  ctx.moveTo(x - 72 * z, y - 190 * z); ctx.lineTo(x + 72 * z, y - 190 * z); ctx.stroke();
  const swing = Math.sin(performance.now() / 900) * (state.quest.lit.size >= 7 ? 0.24 : 0.05);
  ctx.save(); ctx.translate(x, y - 190 * z); ctx.rotate(swing);
  ctx.fillStyle = "#d4a017"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-16 * z, 0); ctx.quadraticCurveTo(-44 * z, 62 * z, -52 * z, 92 * z);
  ctx.lineTo(52 * z, 92 * z); ctx.quadraticCurveTo(44 * z, 62 * z, 16 * z, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#92400e"; ctx.beginPath(); ctx.arc(0, 100 * z, 13 * z, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.font = `700 ${Math.max(12, 24 * z)}px Georgia,serif`; ctx.textAlign = "center";
  ctx.strokeStyle = "rgba(20,14,10,0.85)"; ctx.lineWidth = 4;
  ctx.strokeText("HARBOR BELL", x, y + 44 * z);
  ctx.fillStyle = "#ffe9bd"; ctx.fillText("HARBOR BELL", x, y + 44 * z);
}

function drawHarborFolk(ctx, state, n, P, z) {
  const [x, y] = P(n.x, n.y, 46);
  if (x < -60 || y < -90 || x > innerWidth + 60 || y > innerHeight + 60) return;
  const bob = Math.sin(performance.now() / 560 + n.x) * 2.4 * z;
  drawFigure(ctx, x, y + bob, z * 0.92, n.color, "#f2c99a", 1, 0, false);
  if (Math.hypot(state.player.x - n.x, state.player.y - n.y) < 215) {
    ctx.font = `700 ${Math.max(11, 20 * z)}px Georgia,serif`; ctx.textAlign = "center";
    ctx.strokeStyle = "rgba(20,14,10,0.85)"; ctx.lineWidth = 3.6;
    ctx.strokeText(n.name, x, y - 92 * z);
    ctx.fillStyle = "#fff7d6"; ctx.fillText(n.name, x, y - 92 * z);
  }
}

// The runner and townsfolk: hat, coat, scarf, swinging arms, honest shadow.
export function drawFigure(ctx, x, y, s, coat, skin, dir, walkPhase, isPlayer) {
  ctx.fillStyle = "rgba(62,39,35,0.4)";
  ctx.beginPath(); ctx.ellipse(x + 12 * s, y + 4 * s, 26 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
  const swing = Math.sin(walkPhase) * 13 * s;
  ctx.strokeStyle = "#2f3e46"; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y - 34 * s); ctx.lineTo(x - 10 * s + swing, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - 34 * s); ctx.lineTo(x + 10 * s - swing, y); ctx.stroke();
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 19 * s, y - 78 * s); ctx.lineTo(x + 19 * s, y - 78 * s);
  ctx.lineTo(x + 24 * s, y - 28 * s); ctx.lineTo(x - 24 * s, y - 28 * s);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(20,14,10,0.6)"; ctx.lineWidth = 2 * s; ctx.stroke();
  ctx.strokeStyle = coat; ctx.lineWidth = 10 * s;
  ctx.beginPath(); ctx.moveTo(x - 16 * s, y - 70 * s); ctx.lineTo(x - 26 * s - swing * 0.7, y - 38 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 16 * s, y - 70 * s); ctx.lineTo(x + 26 * s + swing * 0.7, y - 38 * s); ctx.stroke();
  if (isPlayer) { // red scarf streaming behind the runner
    ctx.fillStyle = "#dc2626";
    ctx.beginPath(); ctx.moveTo(x - dir * 8 * s, y - 84 * s);
    ctx.quadraticCurveTo(x - dir * 46 * s, y - 78 * s + Math.sin(walkPhase * 0.7) * 5 * s, x - dir * 58 * s, y - 62 * s);
    ctx.quadraticCurveTo(x - dir * 30 * s, y - 66 * s, x - dir * 6 * s, y - 70 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y - 94 * s, 16 * s, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isPlayer ? "#17303f" : "#7a4a2b";
  ctx.beginPath(); ctx.ellipse(x, y - 106 * s, 24 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 13 * s, y - 124 * s, 26 * s, 18 * s);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(x - 13 * s, y - 110 * s, 26 * s, 5 * s);
}

function drawRunner(ctx, state, P, z) {
  const p = state.player;
  const [x, y] = P(p.x, p.y, p.elevation);
  const bob = p.moving ? Math.abs(Math.sin(p.walkPhase)) * 5 * z : 0;
  // elevation ring: on a deck you are visibly above the flats and dry
  if (p.elevation > 8) {
    ctx.strokeStyle = "rgba(255,209,102,0.65)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(x, y + 6 * z, 40 * z, 12 * z, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawFigure(ctx, x, y - bob, z * 1.38, "#0f766e", "#f2c99a", p.dir, p.walkPhase, true);
}

// The sail-skiff: wheeled boat for the salt flats, full sail with the wind,
// salt spray at speed, and it floats faster inside the ghost-water.
function drawSailSkiff(ctx, state, P, z) {
  const s = state.skiff;
  const [x, y] = P(s.x, s.y, 6);
  if (x < -320 || y < -420 || x > innerWidth + 320 || y > innerHeight + 220) return;
  ctx.save(); ctx.translate(x, y);
  const flip = Math.cos(s.angle) >= 0 ? 1 : -1;
  ctx.scale(flip, 1);
  ctx.rotate(Math.sin(s.angle) * 0.16 * flip);
  ctx.fillStyle = "rgba(62,39,35,0.38)";
  ctx.beginPath(); ctx.ellipse(18 * z, 30 * z, 118 * z, 24 * z, 0, 0, Math.PI * 2); ctx.fill();
  if (Math.abs(s.speed) > 190) { // salt spray / ghost-water wake
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = Math.max(2, 4 * z); ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-96 * z, (8 + i * 6) * z);
      ctx.lineTo((-150 - i * 22) * z, (16 + i * 9) * z); ctx.stroke();
    }
  }
  // wheels first, then hull
  for (const wx of [-58, 58]) {
    ctx.fillStyle = "#374151"; ctx.beginPath(); ctx.arc(wx * z, 26 * z, 21 * z, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d9b078"; ctx.lineWidth = Math.max(2, 4 * z);
    ctx.beginPath(); ctx.arc(wx * z, 26 * z, 12 * z, 0, Math.PI * 2); ctx.stroke();
    const a = performance.now() / 90 + wx;
    ctx.beginPath(); ctx.moveTo(wx * z, 26 * z); ctx.lineTo(wx * z + Math.cos(a) * 18 * z, 26 * z + Math.sin(a) * 18 * z); ctx.stroke();
  }
  ctx.fillStyle = "#8a4b2a"; ctx.strokeStyle = "#3b2416"; ctx.lineWidth = Math.max(2, 4 * z);
  ctx.beginPath();
  ctx.moveTo(-104 * z, -8 * z); ctx.quadraticCurveTo(0, 34 * z, 108 * z, -16 * z);
  ctx.lineTo(88 * z, -34 * z); ctx.lineTo(-84 * z, -34 * z); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#c8553d"; ctx.fillRect(-84 * z, -42 * z, 172 * z, 12 * z);
  ctx.fillStyle = "#ffd166"; ctx.font = `700 ${Math.max(11, 19 * z)}px Georgia,serif`; ctx.textAlign = "center";
  ctx.fillText("SALTLINE SKIFF", 0, 8 * z);
  // mast and the big cream sail, bellied by wind
  const belly = (34 + 58 * s.sailFull) * z;
  ctx.fillStyle = "rgba(255,247,214,0.97)"; ctx.strokeStyle = "#7a4a2b"; ctx.lineWidth = Math.max(2, 3.4 * z);
  ctx.beginPath(); ctx.moveTo(4 * z, -238 * z);
  ctx.quadraticCurveTo((44 * z + belly), -140 * z, 10 * z, -44 * z);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#0f766e";
  ctx.beginPath(); ctx.moveTo(6 * z, -238 * z); ctx.lineTo(66 * z, -218 * z); ctx.lineTo(6 * z, -198 * z); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = Math.max(3, 7 * z); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -30 * z); ctx.lineTo(0, -244 * z); ctx.stroke();
  ctx.strokeStyle = "rgba(74,47,29,0.8)"; ctx.lineWidth = Math.max(1.4, 2.6 * z);
  ctx.beginPath(); ctx.moveTo(0, -238 * z); ctx.lineTo(96 * z, -30 * z);
  ctx.moveTo(0, -238 * z); ctx.lineTo(-92 * z, -30 * z); ctx.stroke();
  if (state.player.sailing) {
    ctx.restore();
    drawFigure(ctx, x - 26 * z * flip, y - 26 * z, z * 0.98, "#0f766e", "#f2c99a", flip, state.player.walkPhase, true);
    return;
  }
  ctx.restore();
}

// The wall itself: a diagonal curtain of remembered sea, foam crest, light
// through it. This is the photograph the whole harbor is judged by.
function drawGhostTideWall(ctx, state, W, H, P) {
  if (state.tide.phase === "coming") return;
  const [topX] = P(state.tide.wallX + 420, state.camera.y);
  const [botX] = P(state.tide.wallX - 420, state.camera.y);
  if (botX < -500 || topX > W + 500) return;
  const grad = ctx.createLinearGradient(botX - 190, 0, topX + 60, 0);
  grad.addColorStop(0, "rgba(14,116,144,0)");
  grad.addColorStop(0.45, "rgba(2,105,161,0.55)");
  grad.addColorStop(0.8, "rgba(14,165,233,0.72)");
  grad.addColorStop(1, "rgba(236,254,255,0.9)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(botX - 220, H); ctx.lineTo(topX - 220, 0); ctx.lineTo(topX + 26, 0); ctx.lineTo(botX + 26, H);
  ctx.closePath(); ctx.fill();
  // foam crest and falling spray along the leading edge
  const t = performance.now() / 480;
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  for (let i = 0; i < 64; i++) {
    const k = i / 63;
    const ex = topX + (botX - topX) * k + Math.sin(t + i * 1.7) * 16;
    const ey = k * H + Math.cos(t * 1.3 + i) * 8;
    const r = 4 + ((i * 37) % 10);
    ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(207,250,254,0.85)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(topX + 10, -10); ctx.lineTo(botX + 10, H + 10); ctx.stroke();
  // falling streaks inside the curtain: a wall of water, no label needed
  ctx.strokeStyle = "rgba(224,242,254,0.4)"; ctx.lineWidth = 3;
  for (let i = 0; i < 22; i++) {
    const k = i / 21;
    const ex = topX + (botX - topX) * k - 34 - (i % 4) * 30;
    const ey = k * H + Math.sin(t * 1.6 + i * 2.3) * 26;
    ctx.beginPath(); ctx.moveTo(ex, ey - 64); ctx.lineTo(ex - 18, ey + 64); ctx.stroke();
  }
}

function drawObjectiveMarker(ctx, state, P, z) {
  if (!state.objective) return;
  const [x, y] = P(state.objective.x, state.objective.y, 292);
  const bob = Math.sin(performance.now() / 380) * 10;
  ctx.save(); ctx.translate(x, y + bob);
  ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#78350f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(-19, 0); ctx.lineTo(0, -30); ctx.lineTo(19, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#78350f"; ctx.font = "700 22px Georgia,serif"; ctx.textAlign = "center";
  ctx.fillText("!", 0, 8);
  ctx.restore();
  void z;
}

function drawGoldenHour(ctx, W, H) {
  if (!cachedGolden || cachedGolden.w !== W || cachedGolden.h !== H) {
    const off = document.createElement("canvas");
    off.width = W; off.height = H;
    const o = off.getContext("2d");
    const sun = o.createRadialGradient(W * 0.84, -H * 0.12, 40, W * 0.84, -H * 0.12, H * 1.05);
    sun.addColorStop(0, "rgba(255,190,90,0.34)"); sun.addColorStop(0.5, "rgba(255,150,70,0.10)"); sun.addColorStop(1, "rgba(255,150,70,0)");
    o.fillStyle = sun; o.fillRect(0, 0, W, H);
    const vig = o.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.98);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(23,32,42,0.38)");
    o.fillStyle = vig; o.fillRect(0, 0, W, H);
    cachedGolden = { w: W, h: H, canvas: off };
  }
  ctx.drawImage(cachedGolden.canvas, 0, 0, W, H);
  // drifting salt motes / gulls for air
  ctx.strokeStyle = "rgba(23,48,63,0.75)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  const t = performance.now() / 900;
  for (let i = 0; i < 7; i++) {
    const gx = ((i * 271 + t * 46) % (W + 160)) - 80;
    const gy = 54 + (i * 67) % 170 + Math.sin(t * 2 + i) * 9;
    const flap = Math.sin(t * 6 + i * 2) * 6;
    ctx.beginPath(); ctx.moveTo(gx - 15, gy + flap); ctx.quadraticCurveTo(gx, gy - 7, gx + 2, gy);
    ctx.quadraticCurveTo(gx + 8, gy - 7, gx + 19, gy + flap); ctx.stroke();
  }
}
