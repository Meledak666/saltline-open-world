// The harbor-runner: crosses on foot with a weighted stride, sprints on stamina,
// climbs rigging to the dry decks, and boards the sail-skiff for the fast flats.
// Two ways across every arm of the harbor is the first rule of the open world.
export function createPlayer(x, y) {
  return {
    x, y, vx: 0, vy: 0, dir: 1, walkPhase: 0, moving: false,
    elevation: 0, targetElevation: 0, onDeck: null,
    stamina: 100, sailing: false, speedNow: 0,
  };
}

export function createSkiff(x, y) {
  return { x, y, angle: -0.4, speed: 0, sailFull: 0, docked: true };
}

const WALK_SPEED = 265;
const SPRINT_SPEED = 430;

export function updatePlayerOnFoot(p, input, dt, world, speedMul) {
  const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  const len = Math.hypot(ax, ay) || 1;
  const sprinting = input.sprint && p.stamina > 1 && (ax || ay);
  const top = (sprinting ? SPRINT_SPEED : WALK_SPEED) * speedMul;
  const accel = 1500;
  p.vx += ((ax / len) * (ax || ay ? top : 0) - p.vx) * Math.min(1, dt * (ax || ay ? 7 : 9));
  p.vy += ((ay / len) * (ax || ay ? top : 0) - p.vy) * Math.min(1, dt * (ax || ay ? 7 : 9));
  if (Math.abs(p.vx) > 4) p.dir = Math.sign(p.vx);
  p.x = clamp(p.x + p.vx * dt, 60, world.w - 60);
  p.y = clamp(p.y + p.vy * dt, 60, world.h - 60);
  p.speedNow = Math.hypot(p.vx, p.vy);
  p.moving = p.speedNow > 24;
  if (p.moving) p.walkPhase += dt * p.speedNow * 0.045;
  p.stamina = clamp(p.stamina + (sprinting ? -26 : 15) * dt, 0, 100);
  p.elevation += (p.targetElevation - p.elevation) * Math.min(1, dt * 3.2);
  void accel;
  return p;
}

// Sailing the salt: the skiff steers like a boat, accelerates with the wind at its
// back, wallows against it, and cannot climb a hull — disembark and use the rigging.
export function updateSkiffSailing(p, skiff, input, dt, world, windAngle, speedMul) {
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  skiff.angle += steer * dt * (0.9 + Math.min(0.7, skiff.speed / 500));
  const windDot = Math.cos(skiff.angle - windAngle);
  const thrust = input.up ? 1 : input.down ? -0.45 : 0.25;
  const topSpeed = (430 + 260 * Math.max(0, windDot)) * speedMul;
  skiff.speed += (thrust * topSpeed - skiff.speed) * Math.min(1, dt * 1.15);
  skiff.sailFull += ((0.45 + 0.55 * Math.max(0, windDot)) - skiff.sailFull) * Math.min(1, dt * 2);
  skiff.x = clamp(skiff.x + Math.cos(skiff.angle) * skiff.speed * dt, 70, world.w - 70);
  skiff.y = clamp(skiff.y + Math.sin(skiff.angle) * skiff.speed * dt * 0.86, 70, world.h - 70);
  p.x = skiff.x; p.y = skiff.y - 6;
  p.dir = Math.cos(skiff.angle) >= 0 ? 1 : -1;
  p.speedNow = Math.abs(skiff.speed);
  p.moving = p.speedNow > 20;
  p.stamina = clamp(p.stamina + 10 * dt, 0, 100);
  return skiff;
}

export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
export function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
