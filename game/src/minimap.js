// Map and route: the minimap always shows the nine ship-districts, seven lights,
// the moving ghost-tide line and your dotted route — the map matches the world,
// and pressing M opens the full harbor chart with every district named.
import { WORLD, NINE_SHIP_DISTRICTS, SEVEN_LIGHTHOUSES } from "./world-data.js";

export function drawMinimap(ctx, state, x, y, w, h) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  ctx.save();
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 14);
  ctx.fillStyle = "rgba(16,32,42,0.88)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.75)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); roundRect(ctx, x, y, w, h, 9); ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#274b5c"); grad.addColorStop(1, "#17303f");
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  // flooded ghost-water behind the tide line
  if (state.tide.phase !== "coming") {
    ctx.fillStyle = "rgba(94,234,255,0.34)";
    ctx.fillRect(x, y, Math.max(0, state.tide.floodX * sx), h);
    ctx.fillStyle = "#a5f3fc";
    ctx.fillRect(x + state.tide.wallX * sx - 2, y, 4, h);
  }
  for (const d of NINE_SHIP_DISTRICTS) {
    ctx.save();
    ctx.translate(x + d.x * sx, y + d.y * sy); ctx.rotate(d.rot);
    ctx.fillStyle = d.banner;
    ctx.beginPath(); ctx.ellipse(0, 0, d.len * sx / 2, Math.max(3, d.wid * sy / 2), 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  drawRoute(ctx, state, (wx, wy) => [x + wx * sx, y + wy * sy]);
  for (const l of SEVEN_LIGHTHOUSES) {
    const lit = state.quest.lit.has(l.id);
    ctx.fillStyle = lit ? "#ffd166" : "#e2e8f0";
    ctx.beginPath(); ctx.arc(x + l.x * sx, y + l.y * sy, lit ? 5 : 4, 0, Math.PI * 2); ctx.fill();
    if (lit) { ctx.strokeStyle = "rgba(255,209,102,0.8)"; ctx.beginPath(); ctx.arc(x + l.x * sx, y + l.y * sy, 9, 0, Math.PI * 2); ctx.stroke(); }
  }
  // player arrow
  ctx.save();
  ctx.translate(x + state.player.x * sx, y + state.player.y * sy);
  ctx.rotate(state.player.sailing ? state.skiff.angle : (state.player.dir > 0 ? 0 : Math.PI));
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.fillStyle = "rgba(16,32,42,0.75)"; roundRect(ctx, x + 6, y + 6, 172, 20, 8); ctx.fill();
  ctx.fillStyle = "#ffe9bd"; ctx.font = "700 11px Georgia,serif"; ctx.textAlign = "left";
  ctx.fillText("SALTLINE HARBOR CHART · M", x + 13, y + 20);
}

export function drawRoute(ctx, state, project) {
  if (!state.objective) return;
  const [x1, y1] = project(state.player.x, state.player.y);
  const [x2, y2] = project(state.objective.x, state.objective.y);
  ctx.save();
  ctx.strokeStyle = "rgba(255,209,102,0.98)"; ctx.lineWidth = 5;
  ctx.setLineDash([2, 9]); ctx.lineCap = "round";
  ctx.lineDashOffset = -(performance.now() / 60) % 11;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 26, x2, y2); ctx.stroke();
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Full harbor chart (M): every ship-district named, every lighthouse marked,
// salt roads drawn as causeways, ghost-tide line live, route to the next light.
export function drawFullMap(ctx, state, W, H) {
  ctx.save();
  ctx.fillStyle = "rgba(10,22,31,0.82)"; ctx.fillRect(0, 0, W, H);
  const mx = W * 0.07, my = H * 0.1, mw = W * 0.86, mh = H * 0.76;
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  roundRect(ctx, mx - 14, my - 44, mw + 28, mh + 86, 18);
  ctx.fillStyle = "#f3e2b8"; ctx.fill();
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#274b5c"; ctx.font = "700 30px Georgia,serif"; ctx.textAlign = "left";
  ctx.fillText("SALTLINE — dry harbor chart", mx, my - 12);
  ctx.font = "italic 16px Georgia,serif"; ctx.fillStyle = "#7a4a2b"; ctx.textAlign = "right";
  ctx.fillText("nine ship-districts · seven lighthouses · one ghost tide", mx + mw, my - 12);
  ctx.textAlign = "left";
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
  const grad = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
  grad.addColorStop(0, "#e8d5a8"); grad.addColorStop(0.55, "#dcc491"); grad.addColorStop(1, "#cbb27e");
  ctx.fillStyle = grad; ctx.fillRect(mx, my, mw, mh);
  if (state.tide.phase !== "coming") {
    ctx.fillStyle = "rgba(56,189,248,0.4)";
    ctx.fillRect(mx, my, Math.max(0, state.tide.floodX * sx), mh);
    ctx.fillStyle = "#0284c7"; ctx.fillRect(mx + state.tide.wallX * sx - 3, my, 6, mh);
    ctx.fillStyle = "#075985"; ctx.font = "700 15px Georgia,serif";
    ctx.fillText("GHOST TIDE →", mx + state.tide.wallX * sx + 10, my + 26);
  }
  ctx.strokeStyle = "rgba(122,74,43,0.65)"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const road of state.roads) {
    ctx.beginPath();
    road.forEach(([wx, wy], i) => i ? ctx.lineTo(mx + wx * sx, my + wy * sy) : ctx.moveTo(mx + wx * sx, my + wy * sy));
    ctx.stroke();
  }
  for (const d of NINE_SHIP_DISTRICTS) {
    ctx.save(); ctx.translate(mx + d.x * sx, my + d.y * sy); ctx.rotate(d.rot);
    const hl = d.len * sx / 2, hw = d.wid * sy / 2;
    ctx.fillStyle = d.hull; ctx.strokeStyle = "#3b2416"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-hl, -hw * 0.55); ctx.quadraticCurveTo(hl * 0.35, -hw, hl, 0);
    ctx.quadraticCurveTo(hl * 0.35, hw, -hl, hw * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = d.banner;
    ctx.beginPath();
    ctx.moveTo(-hl * 0.78, -hw * 0.38); ctx.quadraticCurveTo(hl * 0.25, -hw * 0.62, hl * 0.72, 0);
    ctx.quadraticCurveTo(hl * 0.25, hw * 0.62, -hl * 0.78, hw * 0.38); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#3b2416"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, hw * 0.3); ctx.lineTo(0, -hw * 2.1); ctx.stroke();
    ctx.fillStyle = "rgba(255,247,214,0.95)";
    ctx.beginPath(); ctx.moveTo(2, -hw * 2.05); ctx.quadraticCurveTo(hl * 0.42, -hw * 1.1, 3, -hw * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#17303f"; ctx.font = "700 17px Georgia,serif"; ctx.textAlign = "center";
    ctx.fillText(`${d.id}. ${d.name}`, mx + d.x * sx, my + d.y * sy - d.wid * sy / 2 - 8);
    ctx.font = "italic 12px Georgia,serif"; ctx.fillStyle = "#7a4a2b";
    ctx.fillText(d.trade, mx + d.x * sx, my + d.y * sy + d.wid * sy / 2 + 18);
  }
  drawRoute(ctx, state, (wx, wy) => [mx + wx * sx, my + wy * sy]);
  for (const l of SEVEN_LIGHTHOUSES) {
    const lit = state.quest.lit.has(l.id);
    const lx = mx + l.x * sx, ly = my + l.y * sy;
    ctx.fillStyle = lit ? "#f59e0b" : "#f8fafc";
    ctx.strokeStyle = "#17303f"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lx, ly, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#17303f"; ctx.font = "700 13px Georgia,serif"; ctx.textAlign = "center";
    ctx.fillText(lit ? "★" : "☆", lx, ly + 5);
    ctx.font = "700 12px Georgia,serif";
    ctx.fillText(l.name.replace(" Light", ""), lx, ly - 18);
  }
  ctx.save(); ctx.translate(mx + state.player.x * sx, my + state.player.y * sy);
  ctx.fillStyle = "#dc2626"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#7f1d1d"; ctx.font = "700 14px Georgia,serif"; ctx.textAlign = "left";
  ctx.fillText("YOU", 14, 5); ctx.restore();
  ctx.restore();
  ctx.fillStyle = "#274b5c"; ctx.font = "700 15px Georgia,serif"; ctx.textAlign = "left";
  ctx.fillText("★ lit lighthouse   ☆ dark lighthouse   — salt road (dry)   blue wash = ghost-water   dotted gold = your route        M / Esc close", mx, my + mh + 32);
  ctx.restore();
}
