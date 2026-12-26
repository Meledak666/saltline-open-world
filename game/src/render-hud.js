// HUD that proves the open world in one frame: title, task tracker with the
// tide clock, compass, wind, pearls, stamina, minimap with route, and prompts.
import { drawMinimap, drawFullMap, roundRect } from "./minimap.js";
import { tideClockLabel } from "./ghost-tide.js";
import { questTrackerText, windCompassLabel } from "./quests.js";
import { SALT_ROADS } from "./world-data.js";

export function drawHud(ctx, state, W, H) {
  if (state.mapOpen) { drawFullMap(ctx, { ...state, roads: SALT_ROADS }, W, H); return; }
  // Minimal HUD (H toggles): one thin caption bar, the harbor fills the frame.
  if (state.hudMinimal) { drawMinimalHud(ctx, state, W, H); return; }
  // One slim top bar: the world is the picture, the HUD is a caption.
  panel(ctx, 12, 10, W - 24, 54);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166"; ctx.font = "700 30px Georgia,serif";
  ctx.fillText("SALTLINE", 28, 47);
  ctx.fillStyle = "#a8dadc"; ctx.font = "italic 13px Georgia,serif";
  ctx.fillText("the sea left, the ships stayed", 30, 60);
  ctx.fillStyle = "#fff7d6"; ctx.font = "700 18px Georgia,serif";
  ctx.fillText(`⚑ ${questTrackerText(state.quest, state.next)}`, 218, 45);
  const warn = state.tide.phase !== "coming" || state.tide.secondsUntil < 30;
  ctx.fillStyle = warn ? "#7dd3fc" : "#f2cc8f"; ctx.font = "700 16px Georgia,serif";
  ctx.fillText(`🌊 ${tideClockLabel(state.tide)}`, 218, 60);
  ctx.textAlign = "right"; ctx.fillStyle = "#fff7d6"; ctx.font = "700 18px Georgia,serif";
  ctx.fillText(`★ ${state.quest.lit.size}/7   ◉ ${state.quest.pearls}/36   ➤ wind ${windCompassLabel(state.quest.windAngle)}`, W - 28, 45);
  // controls as shadowed text, no panel eating the world
  ctx.textAlign = "left";
  ctx.shadowColor = "rgba(10,22,31,0.9)"; ctx.shadowBlur = 6;
  ctx.fillStyle = "#ffffff"; ctx.font = "700 15px Georgia,serif";
  ctx.fillText(state.player.sailing
    ? "SAILING · W sail · A/D steer · S brake · E step ashore · M chart"
    : "WASD walk · Shift sprint · E interact · M chart · wheel zoom", 20, H - 42);
  ctx.fillStyle = "#ffe9bd"; ctx.font = "italic 14.5px Georgia,serif";
  ctx.fillText(state.player.onDeck
    ? `On deck: ${state.player.onDeck.name} — dry above the ghost tide`
    : "Cross on foot or by sail-skiff · decks and salt roads stay dry", 20, H - 20);
  ctx.shadowBlur = 0;
  const bw = 190;
  ctx.fillStyle = "rgba(16,32,42,0.65)"; roundRect(ctx, 20, H - 68, bw, 8, 4); ctx.fill();
  ctx.fillStyle = state.player.sailing ? "#7dd3fc" : "#ffd166";
  const frac = state.player.sailing ? Math.min(1, Math.abs(state.skiff.speed) / 700) : state.player.stamina / 100;
  roundRect(ctx, 20, H - 68, bw * frac, 8, 4); ctx.fill();
  ctx.fillStyle = "#fff7d6"; ctx.font = "700 13px Georgia,serif";
  ctx.shadowColor = "rgba(10,22,31,0.9)"; ctx.shadowBlur = 5;
  ctx.fillText(state.player.sailing ? `${Math.round(Math.abs(state.skiff.speed) / 12)} knots` : "stamina", 218, H - 60);
  ctx.shadowBlur = 0;
  drawCompass(ctx, state, W);
  drawMinimap(ctx, state, W - 262, H - 186, 244, 168);
  if (state.prompt && !state.quest.dialogue) drawPrompt(ctx, state.prompt, W, H);
  if (state.quest.message && performance.now() < state.quest.messageUntil) drawToast(ctx, state.quest.message, W);
  if (state.quest.dialogue) drawDialogue(ctx, state.quest.dialogue, W, H);
  if (state.titleOpen) drawTitle(ctx, W, H);
  if (state.quest.finished) drawVictory(ctx, state, W, H);
  if (state.paused) drawPaused(ctx, W, H);
}

// The one-line caption: name, current task, lights — nothing else eats the
// photograph. Prompts and dialogue still appear; H brings the full HUD back.
function drawMinimalHud(ctx, state, W, H) {
  panel(ctx, 12, 10, W - 24, 42);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166"; ctx.font = "700 26px Georgia,serif";
  ctx.fillText("SALTLINE", 28, 40);
  ctx.fillStyle = "#fff7d6"; ctx.font = "700 17px Georgia,serif";
  ctx.fillText(`⚑ ${questTrackerText(state.quest, state.next)}`, 200, 38);
  ctx.textAlign = "right";
  ctx.fillText(`★ ${state.quest.lit.size}/7   ◉ ${state.quest.pearls}/36`, W - 28, 38);
  if (state.quest.dialogue) drawDialogue(ctx, state.quest.dialogue, W, H);
  if (state.titleOpen) drawTitle(ctx, W, H);
  if (state.quest.finished) drawVictory(ctx, state, W, H);
  if (state.paused) drawPaused(ctx, W, H);
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = "rgba(16,32,42,0.82)"; ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.65)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

function drawCompass(ctx, state, W) {
  const cx = W * 0.56, y = innerHeight - 34, w = 300;
  ctx.shadowColor = "rgba(10,22,31,0.95)"; ctx.shadowBlur = 7;
  const dirs = [["N", -Math.PI / 2], ["NE", -Math.PI / 4], ["E", 0], ["SE", Math.PI / 4], ["S", Math.PI / 2], ["SW", 3 * Math.PI / 4], ["W", Math.PI], ["NW", -3 * Math.PI / 4]];
  ctx.textAlign = "center"; ctx.font = "700 17px Georgia,serif";
  for (const [label, ang] of dirs) {
    let rel = ang - state.heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    if (Math.abs(rel) > 1.25) continue;
    ctx.fillStyle = label === "N" ? "#ffd166" : "#e8f4f8";
    ctx.fillText(label, cx + rel * 145, y + 8);
  }
  if (state.objective) {
    let rel = Math.atan2(state.objective.y - state.player.y, state.objective.x - state.player.x) - state.heading;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    ctx.fillStyle = "#ffd166";
    const ox = cx + Math.max(-175, Math.min(175, rel * 145));
    ctx.beginPath(); ctx.moveTo(ox, y + 16); ctx.lineTo(ox - 8, y + 2); ctx.lineTo(ox + 8, y + 2); ctx.closePath(); ctx.fill();
  }
}

function drawPrompt(ctx, prompt, W, H) {
  ctx.font = "700 21px Georgia,serif";
  const w = ctx.measureText(prompt).width + 56;
  panel(ctx, W / 2 - w / 2, H - 168, w, 50);
  ctx.fillStyle = "#fff7d6"; ctx.textAlign = "center";
  ctx.fillText(prompt, W / 2, H - 136);
}

function drawToast(ctx, message, W) {
  ctx.font = "700 22px Georgia,serif";
  const w = Math.min(W - 80, ctx.measureText(message).width + 64);
  panel(ctx, W / 2 - w / 2, 76, w, 54);
  ctx.fillStyle = "#ffd166"; ctx.textAlign = "center";
  ctx.fillText(message, W / 2, 111);
}

function drawDialogue(ctx, dialogue, W, H) {
  panel(ctx, 140, H - 150, 620, 78);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd166"; ctx.font = "700 19px Georgia,serif";
  ctx.fillText(dialogue.name, 166, H - 120);
  ctx.fillStyle = "#fff7d6"; ctx.font = "italic 17px Georgia,serif";
  wrapText(ctx, `“${dialogue.line}”`, 166, H - 96, 568, 21);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW) { ctx.fillText(line, x, yy); line = ""; yy += lineH; }
    line += word + " ";
  }
  ctx.fillText(line, x, yy);
}

function drawTitle(ctx, W, H) {
  ctx.fillStyle = "rgba(10,22,31,0.55)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 470, H / 2 - 252, 940, 504);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.font = "700 92px Georgia,serif";
  ctx.fillText("SALTLINE", W / 2, H / 2 - 128);
  ctx.fillStyle = "#a8dadc"; ctx.font = "italic 30px Georgia,serif";
  ctx.fillText("the sea left, the ships stayed", W / 2, H / 2 - 82);
  ctx.fillStyle = "#fff7d6"; ctx.font = "21px Georgia,serif";
  const lines = [
    "Cross a dry harbor city of nine stranded ship-districts.",
    "Walk the salt roads, climb the rigging, or sail a wheeled skiff.",
    "Light seven lighthouses — each one turns the wind —",
    "and stay ahead of the ghost tide that rewrites every road.",
    "",
    "WASD walk · Shift sprint · E interact · M chart · H minimal HUD · wheel zoom",
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, H / 2 - 26 + i * 34));
  ctx.fillStyle = "#ffd166"; ctx.font = "700 28px Georgia,serif";
  ctx.fillText("Press Enter or click to enter the harbor", W / 2, H / 2 + 202);
}

function drawVictory(ctx, state, W, H) {
  panel(ctx, W / 2 - 440, H / 2 - 190, 880, 380);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.font = "700 58px Georgia,serif";
  ctx.fillText("SEVEN LIGHTS BURNING", W / 2, H / 2 - 92);
  ctx.fillStyle = "#fff7d6"; ctx.font = "24px Georgia,serif";
  ctx.fillText("The Harbor Bell rings over nine ship-districts,", W / 2, H / 2 - 34);
  ctx.fillText("and the ghost tide goes home gently.", W / 2, H / 2 + 2);
  ctx.font = "700 26px Georgia,serif"; ctx.fillStyle = "#a8dadc";
  ctx.fillText(`Time ${state.quest.finishSeconds}s · Salt pearls ${state.quest.pearls} / 36`, W / 2, H / 2 + 62);
  ctx.fillStyle = "#ffd166"; ctx.font = "700 24px Georgia,serif";
  ctx.fillText("Press R to run the harbor again", W / 2, H / 2 + 124);
}

function drawPaused(ctx, W, H) {
  ctx.fillStyle = "rgba(10,22,31,0.6)"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#ffd166"; ctx.font = "700 54px Georgia,serif"; ctx.textAlign = "center";
  ctx.fillText("PAUSED", W / 2, H / 2);
  ctx.fillStyle = "#fff7d6"; ctx.font = "22px Georgia,serif";
  ctx.fillText("Esc or P to resume · R restart · M harbor chart", W / 2, H / 2 + 48);
}
