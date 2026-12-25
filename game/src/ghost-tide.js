// The ghost tide: every four minutes a luminous wall of remembered sea sweeps the
// harbor west to east. Low salt flats flood with glowing ghost-water that slows and
// pushes a walker, floats a sail-skiff faster, and never reaches the ship decks.
// This one law rewrites every road, so route choice is a decision, not a corridor.
export const TIDE_CYCLE_SECONDS = 240;
export const TIDE_SWEEP_SECONDS = 70;

export function createGhostTide() {
  return { t: 52, phase: "coming", wallX: -600, floodX: -600 };
}

export function updateGhostTide(tide, dt, worldW) {
  tide.t += dt;
  const cycle = tide.t % TIDE_CYCLE_SECONDS;
  const sweepStart = TIDE_CYCLE_SECONDS - TIDE_SWEEP_SECONDS;
  if (cycle < sweepStart) {
    tide.phase = "coming";
    tide.wallX = -600;
    tide.floodX = -600;
    tide.secondsUntil = sweepStart - cycle;
  } else {
    const k = (cycle - sweepStart) / TIDE_SWEEP_SECONDS;
    tide.phase = k < 0.82 ? "sweeping" : "receding";
    tide.wallX = -300 + k * (worldW + 900);
    tide.floodX = tide.wallX - 260;
    tide.secondsUntil = 0;
  }
  tide.cycle = cycle;
  return tide;
}

// Ghost-water covers low ground behind the wall. Decks, roads and lighthouse
// plinths are raised and dry; the open flats are where the sea remembers itself.
export function isFlooded(tide, x, raised) {
  if (raised) return false;
  return tide.phase !== "coming" && x < tide.floodX && x > tide.floodX - 1900;
}

export function tideClockLabel(tide) {
  if (tide.phase === "sweeping") return "GHOST TIDE SWEEPING — decks dry, skiffs float";
  if (tide.phase === "receding") return "ghost tide receding — flats glistening";
  const s = Math.max(0, Math.ceil(tide.secondsUntil));
  return `ghost tide in ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

// Riding the tide: a skiff inside ghost-water gains speed and a gentle eastward
// push; a walker loses footing. Same wall, opposite gifts — pick your crossing.
export function tidePush(tide, x, raised, sailing) {
  if (!isFlooded(tide, x, raised)) return { vx: 0, speedMul: 1 };
  return sailing ? { vx: 55, speedMul: 1.35 } : { vx: 38, speedMul: 0.52 };
}

export function tideWarningLevel(tide) {
  if (tide.phase === "sweeping") return 2;
  if (tide.secondsUntil < 30) return 1;
  return 0;
}
