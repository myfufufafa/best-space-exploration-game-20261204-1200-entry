// Route planning: distance, fuel, days, slingshot bends, belt and flare hazards.
// A route is a decision the player can read before paying for it — the whole
// game lives in this preview.
import { BELT, HIDDEN_WORLD, MISSION, SUN, WORLDS } from './config.js';
import { worldById } from './world.js';

function dist(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Closest approach of point p to segment a-b, in pixels. */
function pointSegmentDistance(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function pointInBelt(p) {
  const nx = (p.x - BELT.x) / BELT.rx;
  const ny = (p.y - BELT.y) / BELT.ry;
  return nx * nx + ny * ny <= 1;
}

/** Does the straight route cross the asteroid belt? Sampled, not guessed. */
function crossesBelt(a, b) {
  for (let t = 0; t <= 1.0001; t += 0.05) {
    if (pointInBelt({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })) return true;
  }
  return false;
}

/**
 * Plan a route from `from` to `to` over `worlds` (all charted worlds).
 * Returns null when there is nothing to plan (same world).
 * Slingshot: when the straight line bends within slingshotRadius of a third
 * world, the next leg costs `discount` less fuel but one extra day — gravity
 * pays. The discount grows with every beacon fragment found, so a discovery
 * changes the price of every route after it.
 */
export function planRoute(from, to, worlds, discount = MISSION.slingshotDiscount) {
  if (from.id === to.id) return null;
  const d = dist(from, to);
  let slingshot = null;
  for (const w of worlds) {
    if (w.id === from.id || w.id === to.id) continue;
    if (pointSegmentDistance(w, from, to) <= MISSION.slingshotRadius) {
      slingshot = w;
      break;
    }
  }
  const baseFuel = Math.max(1, Math.ceil(d * MISSION.fuelPerPx));
  const fuel = slingshot ? Math.max(1, Math.round(baseFuel * (1 - discount))) : baseFuel;
  const days = 1 + Math.floor(d * MISSION.daysPerPx) + (slingshot ? 1 : 0);
  const belt = crossesBelt(from, to);
  const flare = pointSegmentDistance(SUN, from, to) <= SUN.hazardRadius;
  // The flight path bends toward the slingshot world so the bend is visible.
  let ctrl = null;
  if (slingshot) {
    ctrl = {
      x: (from.x + to.x) / 2 + (slingshot.x - (from.x + to.x) / 2) * 0.55,
      y: (from.y + to.y) / 2 + (slingshot.y - (from.y + to.y) / 2) * 0.55,
    };
  }
  return { toId: to.id, fuel, days, baseFuel, discount, slingshotId: slingshot ? slingshot.id : null, belt, flare, ctrl };
}

/** Point on the flight path at t in [0,1]: quadratic bezier when bending, else straight. */
export function pathPoint(from, to, ctrl, t) {
  if (!ctrl) return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
  const u = 1 - t;
  return {
    x: u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
    y: u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y,
  };
}

/** Heading (radians) of the path at t, so the ship points where it flies. */
export function pathAngle(from, to, ctrl, t) {
  const p0 = pathPoint(from, to, ctrl, Math.max(0, t - 0.02));
  const p1 = pathPoint(from, to, ctrl, Math.min(1, t + 0.02));
  return Math.atan2(p1.y - p0.y, p1.x - p0.x);
}

/** Flight time in seconds: long enough to feel the drift, short enough to stay fun. */
export function flightDuration(from, to) {
  return Math.min(2.2, 0.9 + dist(from, to) / 600);
}

/** Re-plan the route for the currently selected world. */
export function refreshRoute(world) {
  const from = worldById(world, world.currentId);
  const to = worldById(world, world.selectedId);
  if (!from || !to || from.id === to.id) {
    world.route = null;
    return;
  }
  const worlds = world.hiddenRevealed ? [...WORLDS, HIDDEN_WORLD] : WORLDS;
  // Beacon sync: every fragment found makes every later slingshot cheaper.
  const discount = MISSION.slingshotDiscount + MISSION.slingshotBonusPerFragment * world.fragments;
  world.route = planRoute(from, to, worlds, discount);
}

/** Launch along the planned route. Pays fuel up front; the ship flies after. */
export function launchFlight(world, payRouteFn) {
  if (!world.route || world.flight || world.scan) return false;
  if (!payRouteFn(world, world.route)) return false;
  const from = worldById(world, world.currentId);
  const to = worldById(world, world.route.toId);
  world.flight = {
    t: 0,
    dur: flightDuration(from, to),
    from: { x: from.x, y: from.y },
    to: { x: to.x, y: to.y },
    ctrl: world.route.ctrl,
    toId: to.id,
    route: world.route,
  };
  return true;
}

/**
 * Advance a flight. Returns 'arrived' the moment the ship lands, else null.
 * Arrival is where the mission actually moves: days spent, hazards paid,
 * the world marked visited, and the end conditions checked.
 */
export function updateFlight(world, dt, hooks) {
  if (!world.flight) return null;
  world.flight.t += dt;
  if (world.flight.t < world.flight.dur) return null;
  const f = world.flight;
  world.flight = null;
  const to = worldById(world, f.toId);
  world.currentId = f.toId;
  world.selectedId = f.toId;
  world.visited.add(f.toId);
  hooks.spendDays(world, f.route);
  const hits = hooks.applyHazards(world, f.route);
  hooks.addLog(world, `DAY ${String(world.day).padStart(2, '0')} — Arrived ${to.name}${f.route.slingshotId ? ` (slingshot via ${hooks.slingshotName(world, f.route.slingshotId)})` : ''}.${hits.length ? ` ${hits.join(', ')}.` : ''}`);
  world.route = null;
  hooks.checkEnd(world);
  return 'arrived';
}

/** Cycle selection to the next charted world (arrow keys). */
export function nextWorldId(world, dir) {
  const list = world.hiddenRevealed
    ? [...WORLDS.map((w) => w.id), 'veyl-null']
    : WORLDS.map((w) => w.id);
  const i = list.indexOf(world.selectedId);
  const n = list[(i + dir + list.length) % list.length];
  return n;
}

export { worldById };
