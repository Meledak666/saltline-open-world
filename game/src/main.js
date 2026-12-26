// SALTLINE main loop: input, camera, interactions and the quest chain wiring.
// Cross on foot or by sail-skiff, climb nine ship-districts, light seven
// lighthouses to turn the wind, and out-route the ghost tide. Offline, no assets.
import { WORLD, NINE_SHIP_DISTRICTS, SEVEN_LIGHTHOUSES, HARBOR_FOLK, SALT_PEARLS, HARBOR_BELL, SKIFF_DOCK, districtAt, nearestLighthouse } from "./world-data.js";
import { createGhostTide, updateGhostTide, isFlooded, tidePush } from "./ghost-tide.js";
import { createPlayer, createSkiff, updatePlayerOnFoot, updateSkiffSailing, clamp, distance } from "./player.js";
import { createQuestState, lightLighthouse, ringHarborBell, saveProgress } from "./quests.js";
import { drawWorld } from "./render-world.js";
import { drawHud } from "./render-hud.js";
import { startHarborAudio, setWindLevel, ringBell, pearlChime, riggingCreak, harborBellFinale } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let W = innerWidth, H = innerHeight;

function resize() {
  const dpr = Math.min(1.25, devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resize); resize();

const state = {
  player: createPlayer(2050, 2160),
  skiff: createSkiff(SKIFF_DOCK.x, SKIFF_DOCK.y),
  tide: createGhostTide(),
  quest: createQuestState(),
  camera: { x: 2050, y: 2050, zoom: 0.78 },
  cameraLock: false,
  input: { up: false, down: false, left: false, right: false, sprint: false },
  prompt: "", objective: null, next: null, heading: -Math.PI / 2,
  mapOpen: false, titleOpen: true, paused: false, hudMinimal: false,
};
window.__SALTLINE__ = state;

const KEYMAP = {
  KeyW: "up", ArrowUp: "up", KeyS: "down", ArrowDown: "down",
  KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right",
  ShiftLeft: "sprint", ShiftRight: "sprint",
};
addEventListener("keydown", (e) => {
  startHarborAudio();
  if (KEYMAP[e.code]) { state.input[KEYMAP[e.code]] = true; state.cameraLock = false; e.preventDefault(); }
  if (e.code === "Enter" && state.titleOpen) state.titleOpen = false;
  if (e.code === "KeyM") state.mapOpen = !state.mapOpen;
  if (e.code === "KeyH") state.hudMinimal = !state.hudMinimal;
  if (e.code === "Escape") { if (state.mapOpen) state.mapOpen = false; else state.paused = !state.paused; }
  if (e.code === "KeyP") state.paused = !state.paused;
  if (e.code === "KeyR") restartHarbor();
  if (e.code === "KeyE" && !e.repeat) interact();
});
addEventListener("keyup", (e) => { if (KEYMAP[e.code]) state.input[KEYMAP[e.code]] = false; });
canvas.addEventListener("click", () => { startHarborAudio(); state.titleOpen = false; });
canvas.addEventListener("wheel", (e) => {
  state.camera.zoom = clamp(state.camera.zoom * (e.deltaY < 0 ? 1.09 : 0.92), 0.42, 1.18);
}, { passive: true });

function restartHarbor() {
  state.player = createPlayer(2050, 2160);
  state.skiff = createSkiff(SKIFF_DOCK.x, SKIFF_DOCK.y);
  state.tide = createGhostTide();
  state.quest = createQuestState();
  for (const p of SALT_PEARLS) p.taken = false;
  state.titleOpen = false; state.paused = false; state.mapOpen = false;
}

function currentObjective() {
  if (state.quest.lit.size >= 7 && !state.quest.finished) {
    state.next = null;
    return { x: HARBOR_BELL.x, y: HARBOR_BELL.y, name: HARBOR_BELL.name };
  }
  state.next = nearestLighthouse(state.player.x, state.player.y, state.quest.lit);
  return state.next ? { x: state.next.light.x, y: state.next.light.y, name: state.next.light.name } : null;
}

// One interact key, nearest honest action first: light, bell, board, talk, climb.
function nearestAction() {
  const p = state.player;
  if (p.sailing) return { kind: "ashore", label: "E — step ashore from the skiff" };
  for (const l of SEVEN_LIGHTHOUSES) {
    if (!state.quest.lit.has(l.id) && distance(p, l) < 165)
      return { kind: "light", light: l, label: `E — light ${l.name} (${state.quest.lit.size + 1} of 7)` };
  }
  if (distance(p, HARBOR_BELL) < 185)
    return { kind: "bell", label: state.quest.lit.size >= 7 ? "E — RING THE HARBOR BELL" : `Harbor Bell — light ${7 - state.quest.lit.size} more lighthouse(s) first` };
  if (distance(p, state.skiff) < 165)
    return { kind: "board", label: "E — board the sail-skiff (fast on salt, floats on ghost-water)" };
  const district = districtAt(p.x, p.y);
  if (district && p.elevation < 10) return { kind: "climb", district, label: `E — climb the rigging to ${district.name} deck (dry above the tide)` };
  for (const n of HARBOR_FOLK) {
    if (distance(p, n) < 145) return { kind: "talk", folk: n, label: `E — talk to ${n.name}` };
  }
  if (p.onDeck) return { kind: "descend", label: `E — climb down from ${p.onDeck.name}` };
  return null;
}

function interact() {
  if (state.titleOpen) { state.titleOpen = false; return; }
  const action = nearestAction();
  if (!action) return;
  const p = state.player, now = performance.now();
  if (action.kind === "light" && lightLighthouse(state.quest, action.light, now)) {
    ringBell(520 + state.quest.lit.size * 70, 2);
    saveProgress(state.quest, p);
  } else if (action.kind === "bell") {
    if (ringHarborBell(state.quest, now)) harborBellFinale();
    else { state.quest.message = "Old Tam shakes his head: seven lights first, then the bell."; state.quest.messageUntil = now + 3600; }
  } else if (action.kind === "board") {
    p.sailing = true; p.onDeck = null; p.targetElevation = 0; state.skiff.docked = false;
    state.quest.dialogue = null;
  } else if (action.kind === "ashore") {
    p.sailing = false; state.skiff.speed = 0; state.skiff.docked = true;
    p.x += 70; p.y += 46;
  } else if (action.kind === "talk") {
    state.quest.dialogue = { name: action.folk.name, line: action.folk.line };
  } else if (action.kind === "climb") {
    p.onDeck = action.district; p.targetElevation = 52; riggingCreak();
    state.quest.message = `${action.district.name} deck — ${action.district.trade}. Dry above the ghost tide.`;
    state.quest.messageUntil = now + 3800;
  } else if (action.kind === "descend") {
    p.onDeck = null; p.targetElevation = 0; riggingCreak();
  }
}

function update(dt) {
  updateGhostTide(state.tide, dt, WORLD.w);
  const p = state.player;
  const district = districtAt(p.x, p.y);
  if (!p.sailing && p.elevation > 10 && district) p.onDeck = district;
  if (!p.sailing && p.elevation > 10 && !district) { p.onDeck = null; p.targetElevation = 0; }
  const raised = p.elevation > 10 || !!district;
  const push = tidePush(state.tide, p.x, raised, p.sailing);
  if (p.sailing) {
    updateSkiffSailing(p, state.skiff, state.input, dt, WORLD, state.quest.windAngle, push.speedMul);
    p.x = clamp(p.x + push.vx * dt, 60, WORLD.w - 60);
    state.skiff.x = p.x;
  } else {
    updatePlayerOnFoot(p, state.input, dt, WORLD, push.speedMul);
    p.x = clamp(p.x + push.vx * dt, 60, WORLD.w - 60);
    if (isFlooded(state.tide, p.x, raised) && Math.random() < dt * 0.7) {
      state.quest.message = "Ghost-water pulls at your boots — climb a deck, take a salt road, or sail it.";
      state.quest.messageUntil = performance.now() + 3000;
    }
  }
  if (p.moving) state.heading = p.sailing ? state.skiff.angle : Math.atan2(p.vy, p.vx);
  for (const pearl of SALT_PEARLS) {
    if (!pearl.taken && distance(p, pearl) < 52) {
      pearl.taken = true; state.quest.pearls++; pearlChime();
      state.quest.message = `Salt pearl ${state.quest.pearls} of 36 — Pell at Pearlrow pays in stories.`;
      state.quest.messageUntil = performance.now() + 2600;
      saveProgress(state.quest, p);
    }
  }
  state.objective = currentObjective();
  const action = nearestAction();
  state.prompt = action ? action.label : "";
  if (!state.cameraLock) {
    const lookX = p.x + (p.sailing ? Math.cos(state.skiff.angle) * 190 : p.vx * 0.32);
    const lookY = p.y + (p.sailing ? Math.sin(state.skiff.angle) * 130 : p.vy * 0.32);
    state.camera.x += (clamp(lookX, 520, WORLD.w - 520) - state.camera.x) * Math.min(1, dt * 3.4);
    state.camera.y += (clamp(lookY, 420, WORLD.h - 420) - state.camera.y) * Math.min(1, dt * 3.4);
  }
  setWindLevel(state.tide.phase === "sweeping" ? 1 : state.player.sailing ? 0.55 : 0.22);
}

// Screenshot states (?shot=cover|deck|skiff|map): real game states reached by
// play — same renderer, same HUD — posed so the harbor reads in one frame.
function applyShotMode() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  state.titleOpen = false; state.cameraLock = true; state.hudMinimal = true;
  if (shot === "cover") {
    // One punch: Hullmarket's hull fills the frame, the ghost tide floods in
    // from the left under its ladder, the skiff floats on that water, and the
    // runner stands big on the dry deck above it all.
    state.player.x = 1680; state.player.y = 1520; state.player.dir = -1;
    state.player.elevation = 52; state.player.targetElevation = 52;
    state.player.onDeck = NINE_SHIP_DISTRICTS[0];
    state.skiff.x = 920; state.skiff.y = 1700; state.skiff.angle = -0.45; state.skiff.sailFull = 1;
    state.skiff.speed = 420;
    state.quest.lit = new Set([3, 4, 5, 1]); state.quest.pearls = 9;
    state.tide.t = 191;
    state.camera = { x: 1580, y: 1340, zoom: 0.85 };
  } else if (shot === "deck") {
    // Mid-climb on Hullmarket's rope ladder, deck town and Mara above.
    state.player.x = 1394; state.player.y = 1659; state.player.elevation = 30; state.player.targetElevation = 52;
    state.player.onDeck = NINE_SHIP_DISTRICTS[0];
    state.skiff.x = 1900; state.skiff.y = 1900;
    state.quest.lit = new Set([3, 4]); state.quest.pearls = 11;
    state.quest.dialogue = { name: HARBOR_FOLK[0].name, line: HARBOR_FOLK[0].line };
    state.tide.t = 118;
    state.camera = { x: 1500, y: 1480, zoom: 0.95 };
  } else if (shot === "skiff") {
    // Full sail on ghost-water, Gullspire's lit beam and hull behind.
    state.player.sailing = true;
    state.skiff.x = 2500; state.skiff.y = 1550; state.skiff.angle = -0.5;
    state.skiff.speed = 640; state.skiff.sailFull = 1;
    state.player.x = 2500; state.player.y = 1544;
    state.quest.lit = new Set([3, 4, 1]); state.quest.pearls = 14;
    state.quest.windAngle = -0.5;
    state.tide.t = 214;
    state.camera = { x: 2750, y: 1300, zoom: 0.82 };
  } else if (shot === "map") {
    state.player.x = 2480; state.player.y = 1580;
    state.skiff.x = 2630; state.skiff.y = 1710;
    state.quest.lit = new Set([3, 4, 5, 1]); state.quest.pearls = 14;
    state.tide.t = 204;
    state.camera = { x: 2400, y: 1350, zoom: 0.48 };
    state.mapOpen = true;
  }
  updateGhostTide(state.tide, 0, WORLD.w);
  state.objective = currentObjective();
}
applyShotMode();

let last = performance.now(), lastRender = 0;
function frame(now) {
  // 30 fps render cap: the harbor is painted, not twitchy, and a capped loop
  // keeps low-power laptops cool while physics and animation stay time-based.
  if (now - lastRender < 33) { requestAnimationFrame(frame); return; }
  lastRender = now;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused && !state.titleOpen && !state.mapOpen) update(dt);
  else { state.objective = currentObjective(); }
  drawWorld(ctx, state, W, H);
  drawHud(ctx, state, W, H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
